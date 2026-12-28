/**
 * Pure, deterministic state machine for the dedicated Infinite Deep-Sea Fishing Minigame.
 *
 * Core loop:
 * 1. `ready` -> Player starts fishing.
 * 2. `zoom_in` -> Smooth camera zoom-in (`1.0 -> 1.38`) as the weighted luminous lure plunges into the sea.
 * 3. `descending` -> Automatic, infinite deep-sea descent (`depthMeters` climbs forever without cap).
 *    Marine creatures swim in from left and right edges. Player steers left/right to dodge.
 *    Each collision increments `hitsTaken` (`1 -> 2 -> 3`) and triggers a grimace on the bumped creature.
 *    Upon the 3rd collision (`hitsTaken >= 3`), the hook reverses into `ascending`.
 * 4. `ascending` -> Rapid ascent toward `0m`. Marine creatures enter from left/right; steering into
 *    them catches fish continuously in a chain combo (`combo`, `score`, `caughtChain`), with each
 *    hooked fish grimacing on the line!
 * 5. `results` -> Upon reaching surface (`depthMeters <= 0`), final score, max depth, combo,
 *    and gold reward are finalized and displayed.
 */

import { resolveSpeciesHuntDestination } from './encyclopedia';
import { FISH_CATALOG, FishSpecies } from './rules';

export type FishingMinigamePhase =
  | 'ready'
  | 'zoom_in'
  | 'descending'
  | 'ascending'
  | 'results';

export const FISHING_MAX_DESCENT_COLLISIONS = 3;
export const FISHING_PLAYFIELD_WIDTH = 760;
export const FISHING_PLAYFIELD_HEIGHT = 560;
export const FISHING_LURE_Y_DESCENT = 240;
export const FISHING_LURE_Y_ASCENT = 300;
export const FISHING_ZOOM_IN_DURATION_SEC = 0.55;
export const FISHING_ZOOM_TARGET = 1.38;

export interface FishingMinigameFish {
  uid: number;
  species: FishSpecies;
  /** X position in playfield coordinates (`0 .. FISHING_PLAYFIELD_WIDTH`) */
  x: number;
  /** Y position in playfield coordinates (`0 .. FISHING_PLAYFIELD_HEIGHT`) */
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  phaseOffset: number;
  grimaceTimer: number;
  bumped: boolean;
  caught: boolean;
  /** Visual scale clamp so colossal whales remain readable inside the zoomed fishing shaft */
  renderScale: number;
}

export interface FishingCaughtRecord {
  uid: number;
  species: FishSpecies;
  points: number;
  comboAtCatch: number;
  depthAtCatch: number;
  grimaceTimer: number;
}

export interface FishingPopupText {
  uid: number;
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

export interface FishingMinigameState {
  phase: FishingMinigamePhase;
  phaseTimer: number;
  cameraZoom: number;
  depthMeters: number;
  maxDepthMeters: number;
  lureX: number;
  lureVx: number;
  lureY: number;
  hitsTaken: number;
  maxHits: number;
  invulnTimer: number;
  shakeTimer: number;
  score: number;
  combo: number;
  maxCombo: number;
  goldReward: number;
  spawnTimer: number;
  nextUid: number;
  fishes: FishingMinigameFish[];
  caughtChain: FishingCaughtRecord[];
  popups: FishingPopupText[];
  depthZoneNameKo: string;
}

const OCEAN_ONLY_SPECIES: FishSpecies[] = FISH_CATALOG.filter(
  (sp) => resolveSpeciesHuntDestination(sp.id).domain === 'ocean'
);

/**
 * Returns the depth-tier label for infinite deep-sea fishing (continues infinitely beyond 1000m+).
 */
export function getFishingDepthZoneKo(depthMeters: number): string {
  if (depthMeters < 60) return '햇살 산호 표층';
  if (depthMeters < 150) return '에메랄드 중층 해역';
  if (depthMeters < 280) return '심해 황혼 지대';
  if (depthMeters < 480) return '암흑 해구 · 괴물 영역';
  if (depthMeters < 750) return '열수 화산 심연';
  return `무한 초심해 ${Math.floor(depthMeters / 100) * 100}m+`;
}

/**
 * Returns aquatic species appropriate for any infinite depth (0m -> infinity).
 */
export function getFishingPoolForDepth(depthMeters: number): FishSpecies[] {
  const safePool = OCEAN_ONLY_SPECIES.length > 0 ? OCEAN_ONLY_SPECIES : FISH_CATALOG;

  if (depthMeters < 60) {
    const shallow = safePool.filter((sp) => sp.minDepth <= 35 && sp.radius <= 36);
    return shallow.length > 0 ? shallow : safePool;
  }
  if (depthMeters < 160) {
    const mid = safePool.filter((sp) => sp.maxDepth >= 40 && sp.minDepth <= 150);
    return mid.length > 0 ? mid : safePool;
  }
  if (depthMeters < 320) {
    const deep = safePool.filter((sp) => sp.maxDepth >= 130 || sp.tier >= 2);
    return deep.length > 0 ? deep : safePool;
  }
  // Infinite Abyssal & Monster depths (320m .. infinity): whales, giant squid, monster fish, abyssal alien fish!
  const abyss = safePool.filter(
    (sp) =>
      sp.maxDepth >= 190 ||
      sp.tier === 3 ||
      sp.isBoss ||
      sp.id.includes('monster') ||
      sp.id.includes('whale') ||
      sp.id.includes('squid') ||
      sp.id.includes('europa_') ||
      sp.id.includes('titan_')
  );
  return abyss.length > 0 ? abyss : safePool;
}

/**
 * Computes score points for catching a fish during ascent, scaling with species value,
 * depth captured, and active continuous chain combo.
 */
export function computeFishingFishPoints(
  species: FishSpecies,
  depthMeters: number,
  combo: number
): number {
  const base = Math.max(40, Math.round(species.bountyGold * 2.4 + species.radius * 3));
  const depthMultiplier = 1 + Math.min(3.5, Math.max(0, depthMeters) / 140);
  const comboMultiplier = 1 + Math.max(0, combo - 1) * 0.25;
  return Math.round((base * depthMultiplier * comboMultiplier) / 10) * 10;
}

export function createInitialFishingState(): FishingMinigameState {
  return {
    phase: 'ready',
    phaseTimer: 0,
    cameraZoom: 1.0,
    depthMeters: 0,
    maxDepthMeters: 0,
    lureX: FISHING_PLAYFIELD_WIDTH * 0.5,
    lureVx: 0,
    lureY: FISHING_LURE_Y_DESCENT,
    hitsTaken: 0,
    maxHits: FISHING_MAX_DESCENT_COLLISIONS,
    invulnTimer: 0,
    shakeTimer: 0,
    score: 0,
    combo: 0,
    maxCombo: 0,
    goldReward: 0,
    spawnTimer: 0.25,
    nextUid: 1,
    fishes: [],
    caughtChain: [],
    popups: [],
    depthZoneNameKo: getFishingDepthZoneKo(0),
  };
}

/**
 * Starts the fishing plunge with smooth camera zoom-in (`ready`/`results` -> `zoom_in`).
 */
export function startFishingPlunge(prev?: FishingMinigameState): FishingMinigameState {
  const fresh = createInitialFishingState();
  return {
    ...fresh,
    phase: 'zoom_in',
    phaseTimer: 0,
    cameraZoom: 1.0,
    nextUid: (prev?.nextUid ?? 1) + 10,
  };
}

function spawnSideFish(
  state: FishingMinigameState,
  rng: () => number,
  mode: 'descending' | 'ascending'
): FishingMinigameFish {
  const pool = getFishingPoolForDepth(state.depthMeters);
  const species = pool[Math.floor(rng() * pool.length) % pool.length];
  const fromLeft = rng() < 0.5;
  const facing: 1 | -1 = fromLeft ? 1 : -1;
  // Clamp huge whales/giant squid so they look grand yet dodgeable inside the zoomed tunnel
  const renderScale =
    species.radius >= 80
      ? 0.44
      : species.radius >= 55
      ? 0.58
      : species.radius >= 38
      ? 0.78
      : 0.96;
  const effRadius = Math.max(14, species.radius * renderScale);

  // Spawn from left & right sides entering across the zoomed-in corridor so creatures visibly cross the center shaft!
  const x = fromLeft
    ? 60 + rng() * 210
    : FISHING_PLAYFIELD_WIDTH - 60 - rng() * 210;
  const y =
    mode === 'descending'
      ? FISHING_PLAYFIELD_HEIGHT + effRadius + 8 + rng() * 55
      : -effRadius - 8 - rng() * 55;

  const baseHorizontalSpeed =
    mode === 'descending'
      ? 125 + Math.min(95, state.depthMeters * 0.15) + rng() * 95
      : 115 + rng() * 90;

  return {
    uid: state.nextUid++,
    species,
    x,
    y,
    vx: facing * baseHorizontalSpeed,
    vy: 0,
    facing,
    phaseOffset: rng() * Math.PI * 2,
    grimaceTimer: 0,
    bumped: false,
    caught: false,
    renderScale,
  };
}

export interface FishingStepInput {
  /** Horizontal directional steer in `[-1, 1]` (keyboard A/D/Arrows) */
  steerDir?: number;
  /** Optional target X in playfield coordinates (`0 .. FISHING_PLAYFIELD_WIDTH`) from mouse/touch */
  pointerTargetX?: number | null;
}

export interface FishingStepEvents {
  bumpedFish: boolean;
  switchedToAscent: boolean;
  caughtFishCount: number;
  reachedSurface: boolean;
}

/**
 * Advances the fishing minigame simulation by `dt` seconds.
 * Pure & deterministic when supplied with a custom `rng`.
 */
export function stepFishingMinigame(
  state: FishingMinigameState,
  dt: number,
  input: FishingStepInput = {},
  rng: () => number = Math.random
): { state: FishingMinigameState; events: FishingStepEvents } {
  const safeDt = Math.max(0, Math.min(0.05, dt));
  const events: FishingStepEvents = {
    bumpedFish: false,
    switchedToAscent: false,
    caughtFishCount: 0,
    reachedSurface: false,
  };

  if (state.phase === 'ready' || state.phase === 'results') {
    return { state, events };
  }

  const next: FishingMinigameState = {
    ...state,
    fishes: state.fishes.map((f) => ({ ...f })),
    caughtChain: state.caughtChain.map((c) => ({ ...c })),
    popups: state.popups.map((p) => ({ ...p })),
  };

  next.phaseTimer += safeDt;
  if (next.invulnTimer > 0) next.invulnTimer = Math.max(0, next.invulnTimer - safeDt);
  if (next.shakeTimer > 0) next.shakeTimer = Math.max(0, next.shakeTimer - safeDt);

  // Tick caught fish grimace animations on the hook chain
  for (const c of next.caughtChain) {
    if (c.grimaceTimer > 0) c.grimaceTimer = Math.max(0, c.grimaceTimer - safeDt);
  }

  // Tick floating popups
  for (let i = next.popups.length - 1; i >= 0; i--) {
    next.popups[i].life += safeDt;
    next.popups[i].y -= safeDt * 52;
    if (next.popups[i].life >= next.popups[i].maxLife) {
      next.popups.splice(i, 1);
    }
  }

  // 1. ZOOM-IN PLUNGE PHASE (`1.0x -> 1.38x`)
  if (next.phase === 'zoom_in') {
    const t = Math.min(1, next.phaseTimer / FISHING_ZOOM_IN_DURATION_SEC);
    const eased = 1 - Math.pow(1 - t, 3);
    next.cameraZoom = 1.0 + (FISHING_ZOOM_TARGET - 1.0) * eased;
    next.depthMeters = Number((eased * 8).toFixed(1));
    next.maxDepthMeters = Math.max(next.maxDepthMeters, next.depthMeters);
    next.depthZoneNameKo = getFishingDepthZoneKo(next.depthMeters);

    if (t >= 1) {
      next.phase = 'descending';
      next.phaseTimer = 0;
      next.cameraZoom = FISHING_ZOOM_TARGET;
      next.spawnTimer = 0.08;
      // Pre-seed 3 creatures swimming in from left & right right away so action starts immediately!
      for (let k = 0; k < 3; k++) {
        const seeded = spawnSideFish(next, rng, 'descending');
        seeded.y = FISHING_LURE_Y_DESCENT + 150 + k * 95;
        seeded.x = k % 2 === 0 ? 70 + rng() * 140 : FISHING_PLAYFIELD_WIDTH - 70 - rng() * 140;
        seeded.facing = k % 2 === 0 ? 1 : -1;
        seeded.vx = seeded.facing * (120 + rng() * 70);
        next.fishes.push(seeded);
      }
    }
    return { state: next, events };
  }

  // Horizontal Lure Steering (smooth pointer tracking OR crisp keyboard steering)
  const marginX = 48;
  const steerSpeed = 430;
  if (typeof input.pointerTargetX === 'number' && Number.isFinite(input.pointerTargetX)) {
    const clampedTarget = Math.max(marginX, Math.min(FISHING_PLAYFIELD_WIDTH - marginX, input.pointerTargetX));
    const dx = clampedTarget - next.lureX;
    const maxStep = steerSpeed * 1.45 * safeDt;
    const step = Math.max(-maxStep, Math.min(maxStep, dx));
    next.lureX += step;
    next.lureVx = safeDt > 0 ? step / safeDt : 0;
  } else {
    const dir = Math.max(-1, Math.min(1, input.steerDir ?? 0));
    next.lureVx = dir * steerSpeed;
    next.lureX = Math.max(
      marginX,
      Math.min(FISHING_PLAYFIELD_WIDTH - marginX, next.lureX + next.lureVx * safeDt)
    );
  }

  // 2. INFINITE AUTOMATIC DESCENT PHASE (`hitsTaken < 3`)
  if (next.phase === 'descending') {
    next.cameraZoom += (FISHING_ZOOM_TARGET - next.cameraZoom) * Math.min(1, safeDt * 6);
    next.lureY += (FISHING_LURE_Y_DESCENT - next.lureY) * Math.min(1, safeDt * 6);

    // Infinite depth descent speed accelerates smoothly with depth (no depth ceiling!)
    const descentMetersPerSec = 26 + Math.min(44, next.depthMeters * 0.085);
    next.depthMeters += descentMetersPerSec * safeDt;
    next.maxDepthMeters = Math.max(next.maxDepthMeters, next.depthMeters);
    next.depthZoneNameKo = getFishingDepthZoneKo(next.depthMeters);

    // Keep visual vertical scroll brisk yet readable so side-entering creatures cross right through the center shaft!
    const scrollPxPerSec = Math.min(340, 210 + next.depthMeters * 0.35);

    // Spawn creatures continuously from left & right
    next.spawnTimer -= safeDt;
    if (next.spawnTimer <= 0) {
      next.fishes.push(spawnSideFish(next, rng, 'descending'));
      if (rng() < 0.42) {
        next.fishes.push(spawnSideFish(next, rng, 'descending'));
      }
      const cadence = Math.max(0.24, 0.42 - Math.min(0.14, next.depthMeters * 0.0005));
      next.spawnTimer = cadence * (0.75 + rng() * 0.45);
    }

    // Move fishes upward relative to descending lure & across horizontally
    for (let i = next.fishes.length - 1; i >= 0; i--) {
      const f = next.fishes[i];
      f.phaseOffset += safeDt * 4.5;
      if (f.grimaceTimer > 0) f.grimaceTimer = Math.max(0, f.grimaceTimer - safeDt);
      f.x += f.vx * safeDt;
      f.y -= scrollPxPerSec * safeDt;

      // Remove offscreen fish
      if (
        f.y < -150 ||
        f.x < -220 ||
        f.x > FISHING_PLAYFIELD_WIDTH + 220
      ) {
        next.fishes.splice(i, 1);
        continue;
      }

      // Collision check against the descending lure
      if (!f.bumped && next.invulnTimer <= 0) {
        const hitR = Math.min(44, Math.max(18, f.species.radius * f.renderScale * 0.85)) + 16;
        const dist = Math.hypot(f.x - next.lureX, f.y - next.lureY);
        if (dist <= hitR) {
          f.bumped = true;
          f.grimaceTimer = 0.75;
          f.vx = (f.x >= next.lureX ? 1 : -1) * Math.max(210, Math.abs(f.vx) * 1.4);
          next.hitsTaken += 1;
          next.shakeTimer = 0.28;
          events.bumpedFish = true;

          if (next.hitsTaken >= next.maxHits) {
            // 3rd collision -> immediately switch to High-Speed Ascent & Chain Catching!
            next.phase = 'ascending';
            next.phaseTimer = 0;
            next.invulnTimer = 0;
            next.spawnTimer = 0.06;
            events.switchedToAscent = true;
            next.popups.push({
              uid: next.nextUid++,
              x: next.lureX,
              y: next.lureY - 26,
              text: '⬆️ 3회 충돌! 상승 시작 — 연달아 잡으세요!',
              color: '#38bdf8',
              life: 0,
              maxLife: 1.5,
            });
            // Pre-seed catchable fish above the ascending hook so chain catching begins immediately!
            for (let k = 0; k < 4; k++) {
              const catchable = spawnSideFish(next, rng, 'ascending');
              catchable.y = 40 + k * 56;
              catchable.x = k % 2 === 0 ? 120 + rng() * 180 : FISHING_PLAYFIELD_WIDTH - 120 - rng() * 180;
              catchable.facing = k % 2 === 0 ? 1 : -1;
              catchable.vx = catchable.facing * (95 + rng() * 65);
              next.fishes.push(catchable);
            }
            break;
          } else {
            next.invulnTimer = 0.65;
            next.popups.push({
              uid: next.nextUid++,
              x: next.lureX,
              y: next.lureY - 22,
              text: `💥 충돌 ${next.hitsTaken}/${next.maxHits}!`,
              color: '#fb7185',
              life: 0,
              maxLife: 1.0,
            });
          }
        }
      }
    }

    return { state: next, events };
  }

  // 3. HIGH-SPEED ASCENT & CONTINUOUS CHAIN CATCHING PHASE (`depthMeters -> 0`)
  if (next.phase === 'ascending') {
    next.cameraZoom += (1.28 - next.cameraZoom) * Math.min(1, safeDt * 4);
    next.lureY += (FISHING_LURE_Y_ASCENT - next.lureY) * Math.min(1, safeDt * 6);

    // Ascent speed scales with maxDepth so both shallow (60m) and ultra-deep (600m+) runs feel brisk & fun
    const ascentMetersPerSec = Math.max(30, Math.min(95, next.maxDepthMeters / 7.5));
    next.depthMeters = Math.max(0, next.depthMeters - ascentMetersPerSec * safeDt);
    next.depthZoneNameKo = getFishingDepthZoneKo(next.depthMeters);

    const scrollPxPerSec = Math.min(340, 235 + ascentMetersPerSec * 1.15);

    // Spawn abundant schools from left & right above the ascending hook for satisfying chain catches
    next.spawnTimer -= safeDt;
    if (next.spawnTimer <= 0 && next.depthMeters > 4) {
      next.fishes.push(spawnSideFish(next, rng, 'ascending'));
      if (rng() < 0.55) {
        // Frequent pairs from left & right for juicy continuous chain catches!
        next.fishes.push(spawnSideFish(next, rng, 'ascending'));
      }
      next.spawnTimer = 0.22 + rng() * 0.16;
    }

    for (let i = next.fishes.length - 1; i >= 0; i--) {
      const f = next.fishes[i];
      f.phaseOffset += safeDt * 5.2;
      if (f.grimaceTimer > 0) f.grimaceTimer = Math.max(0, f.grimaceTimer - safeDt);
      f.x += f.vx * safeDt;
      f.y += scrollPxPerSec * safeDt;

      if (
        f.y > FISHING_PLAYFIELD_HEIGHT + 160 ||
        f.x < -220 ||
        f.x > FISHING_PLAYFIELD_WIDTH + 220
      ) {
        next.fishes.splice(i, 1);
        continue;
      }

      // Generous catching hitbox on the ascending hook!
      const catchR = Math.min(56, Math.max(22, f.species.radius * f.renderScale)) + 26;
      const dist = Math.hypot(f.x - next.lureX, f.y - next.lureY);
      if (!f.caught && dist <= catchR) {
        f.caught = true;
        next.combo += 1;
        next.maxCombo = Math.max(next.maxCombo, next.combo);
        const pts = computeFishingFishPoints(f.species, next.depthMeters, next.combo);
        next.score += pts;
        next.shakeTimer = Math.max(next.shakeTimer, 0.12);
        events.caughtFishCount += 1;

        next.caughtChain.push({
          uid: f.uid,
          species: f.species,
          points: pts,
          comboAtCatch: next.combo,
          depthAtCatch: Math.round(next.depthMeters),
          grimaceTimer: 0.9,
        });

        const popupStaggerY = (next.popups.length % 3) * 26;
        next.popups.push({
          uid: next.nextUid++,
          x: next.lureX,
          y: next.lureY - 26 - popupStaggerY,
          text: `+${pts}점 · ${next.combo}연속 ${f.species.nameKo}!`,
          color: next.combo >= 5 ? '#fde047' : '#34d399',
          life: 0,
          maxLife: 1.15,
        });

        next.fishes.splice(i, 1);
      }
    }

    // Reached Surface (`0m`) -> Finalize Score & Transition to Results!
    if (next.depthMeters <= 0) {
      next.depthMeters = 0;
      next.phase = 'results';
      next.phaseTimer = 0;
      next.cameraZoom = 1.0;
      // Depth milestone bonus added into final score
      const depthBonus = Math.round(next.maxDepthMeters * 5);
      next.score += depthBonus;
      next.goldReward = Math.max(
        15,
        Math.round(next.score * 0.08 + next.caughtChain.length * 12)
      );
      events.reachedSurface = true;
    }

    return { state: next, events };
  }

  return { state: next, events };
}
