import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FISHING_MAX_DESCENT_COLLISIONS,
  FISHING_PLAYFIELD_WIDTH,
  FISHING_ZOOM_TARGET,
  computeFishingFishPoints,
  createInitialFishingState,
  getFishingPoolForDepth,
  startFishingPlunge,
  stepFishingMinigame,
} from './fishingMinigame';
import { resolveSpeciesHuntDestination } from './encyclopedia';
import { FISH_CATALOG, computePhysiqueScaledMaxHp, getGearStats } from './rules';

function makeDeterministicRng(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

test('computePhysiqueScaledMaxHp scales combat hits cleanly by creature physique', () => {
  const lv1Dmg = getGearStats({ oxygenTank: 1, harpoonGun: 1, divingSuit: 1, cargoBox: 1 }).harpoonDamage;
  const byId = (id: string) => {
    const sp = FISH_CATALOG.find((item) => item.id === id);
    assert.ok(sp, `Expected species ${id} in catalog`);
    return sp;
  };

  const clownHp = computePhysiqueScaledMaxHp(byId('clownfish'));
  const tunaHp = computePhysiqueScaledMaxHp(byId('yellowfin_tuna'));
  const sharkHp = computePhysiqueScaledMaxHp(byId('great_white_shark'));
  const monsterHp = computePhysiqueScaledMaxHp(byId('dunkleosteus_monster'));
  const whaleHp = computePhysiqueScaledMaxHp(byId('blue_whale'));
  const squidHp = computePhysiqueScaledMaxHp(byId('giant_squid'));

  assert.ok(clownHp < tunaHp, `clownHp (${clownHp}) < tunaHp (${tunaHp})`);
  assert.ok(tunaHp < sharkHp, `tunaHp (${tunaHp}) < sharkHp (${sharkHp})`);
  assert.ok(sharkHp < monsterHp, `sharkHp (${sharkHp}) < monsterHp (${monsterHp})`);
  assert.ok(monsterHp < whaleHp, `monsterHp (${monsterHp}) < whaleHp (${whaleHp})`);

  // Medium, large, and colossal creatures require substantially more than 3-4 hits!
  assert.ok(Math.ceil(tunaHp / lv1Dmg) >= 7, 'Medium tuna should require >=7 Lv1 hits');
  assert.ok(Math.ceil(sharkHp / lv1Dmg) >= 12, 'Large shark should require >=12 Lv1 hits');
  assert.ok(Math.ceil(whaleHp / lv1Dmg) >= 35, 'Colossal blue whale should require >=35 Lv1 hits');
  assert.ok(Math.ceil(squidHp / lv1Dmg) >= 35, 'Colossal giant squid should require >=35 Lv1 hits');
});

test('Fishing minigame zooms in cleanly then automatically descends infinitely with aquatic ocean creatures only', () => {
  for (const depth of [10, 90, 220, 420, 950]) {
    const pool = getFishingPoolForDepth(depth);
    assert.ok(pool.length >= 6, `Depth ${depth}m should have >=6 aquatic species`);
    for (const sp of pool) {
      assert.equal(
        resolveSpeciesHuntDestination(sp.id).domain,
        'ocean',
        `Expected ocean species at ${depth}m, found non-ocean species ${sp.id}`
      );
    }
  }

  const rng = makeDeterministicRng(7);
  let state = startFishingPlunge(createInitialFishingState());
  assert.equal(state.phase, 'zoom_in');
  assert.equal(state.cameraZoom, 1.0);

  // Step through zoom-in phase (~0.8s)
  for (let i = 0; i < 20; i++) {
    state = stepFishingMinigame(state, 0.04, {}, rng).state;
  }
  assert.equal(state.phase, 'descending');
  assert.ok(state.cameraZoom >= FISHING_ZOOM_TARGET - 0.05, 'Camera should zoom in when fishing starts');
  assert.ok(state.fishes.length >= 3, 'Creatures should spawn immediately from left/right');

  // Descend deeply without hitting fish (teleport lure away from fish each step to verify infinite depth!)
  for (let i = 0; i < 450; i++) {
    const safeX = i % 2 === 0 ? 48 : FISHING_PLAYFIELD_WIDTH - 48;
    // Clear fish directly on top of lure to verify depth climbs infinitely past 400m+
    state.fishes = state.fishes.filter((f) => Math.hypot(f.x - state.lureX, f.y - state.lureY) > 90);
    state = stepFishingMinigame(state, 0.04, { pointerTargetX: safeX }, rng).state;
  }
  assert.equal(state.phase, 'descending');
  assert.ok(state.depthMeters > 450, `Expected infinite descent beyond 450m, got ${state.depthMeters}m`);
  assert.ok(getFishingPoolForDepth(state.depthMeters).length > 0);
});

test('3 collisions during descent trigger ascent, grimacing creatures, chain catching, and surface score results', () => {
  const rng = makeDeterministicRng(99);
  let state = startFishingPlunge(createInitialFishingState());

  // Complete zoom_in
  for (let i = 0; i < 20; i++) {
    state = stepFishingMinigame(state, 0.04, {}, rng).state;
  }
  assert.equal(state.phase, 'descending');

  // Descend for 2s to accumulate real depth
  for (let i = 0; i < 50; i++) {
    state.fishes = [];
    state = stepFishingMinigame(state, 0.04, {}, rng).state;
  }
  const depthBeforeHits = state.depthMeters;
  assert.ok(depthBeforeHits >= 45);

  // Force 3 controlled collisions sequentially (waiting out invulnerability between hits 1 and 2)
  const sampleSpecies = FISH_CATALOG.find((s) => s.id === 'yellowfin_tuna')!;
  for (let hitNum = 1; hitNum <= FISHING_MAX_DESCENT_COLLISIONS; hitNum++) {
    state.invulnTimer = 0;
    state.fishes.push({
      uid: state.nextUid++,
      species: sampleSpecies,
      x: state.lureX,
      y: state.lureY,
      vx: 100,
      vy: 0,
      facing: 1,
      phaseOffset: 0,
      grimaceTimer: 0,
      bumped: false,
      caught: false,
      renderScale: 0.9,
    });
    const res = stepFishingMinigame(state, 0.016, {}, rng);
    state = res.state;
    assert.equal(res.events.bumpedFish, true);
    assert.equal(state.hitsTaken, hitNum);
    if (hitNum < 3) {
      assert.equal(state.phase, 'descending');
      const bumpedFish = state.fishes.find((f) => f.bumped);
      assert.ok(bumpedFish && bumpedFish.grimaceTimer > 0, 'Bumped creature should grimace');
    } else {
      assert.equal(res.events.switchedToAscent, true);
      assert.equal(state.phase, 'ascending');
    }
  }

  // During ascent, inject 3 fish onto the hook path to verify continuous chain catching & combo scoring
  let totalCaughtEvents = 0;
  for (let c = 0; c < 3; c++) {
    state.fishes.push({
      uid: state.nextUid++,
      species: sampleSpecies,
      x: state.lureX,
      y: state.lureY,
      vx: 80,
      vy: 0,
      facing: 1,
      phaseOffset: 0,
      grimaceTimer: 0,
      bumped: false,
      caught: false,
      renderScale: 0.9,
    });
    const res = stepFishingMinigame(state, 0.016, {}, rng);
    state = res.state;
    totalCaughtEvents += res.events.caughtFishCount;
  }
  assert.ok(totalCaughtEvents >= 3, 'Should continuously catch fish during ascent');
  assert.ok(state.combo >= 3, `Expected chain combo >= 3, got ${state.combo}`);
  assert.ok(state.caughtChain.length >= 3, 'Caught fish should accumulate on the hook chain');
  assert.ok(state.caughtChain[0].grimaceTimer > 0, 'Caught fish should grimace');
  assert.ok(
    computeFishingFishPoints(sampleSpecies, 120, 3) >
      computeFishingFishPoints(sampleSpecies, 120, 1),
    'Higher chain combo must award higher score'
  );

  // Ascend all the way to surface (0m) -> transitions cleanly to `results` with finalized score & gold!
  let reachedSurface = false;
  for (let i = 0; i < 600; i++) {
    const res = stepFishingMinigame(state, 0.04, {}, rng);
    state = res.state;
    if (res.events.reachedSurface) {
      reachedSurface = true;
      break;
    }
  }
  assert.equal(reachedSurface, true, 'Ascending hook should reach surface cleanly');
  assert.equal(state.phase, 'results');
  assert.equal(state.depthMeters, 0);
  assert.ok(state.score > 0, 'Final score must be positive');
  assert.ok(state.goldReward > 0, 'Gold reward must be positive');
});
