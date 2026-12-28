import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FISH_CATALOG,
  WEAPON_CATALOG,
  getGearStats,
  calculateDepthMeters,
  getDepthZoneName,
  calculateOxygenDrainPerSecond,
  calculateTotalCargoWeight,
  canCarryFish,
  applyOxygenDamage,
  rescueCargoRetention,
  computeDiverKinematicPose,
  selectAutoHarpoonTarget,
  getPickupRespawnDuration,
  stepPickupRespawn,
  checkTriggeredDepthMilestone,
  rollDepthMilestoneEvent,
  resolveFishHitOutcome,
  getSpeciesSignatureAttack,
  stepAutoHuntState,
  resolveForageHarvest,
  getCreature3DArchetype,
  getSpeciesAggressionProfile,
  getDepthZone3DProfile,
  computeUnifiedDiveMovement,
  project2DWorldTo3DScene,
  compute3DOceanVerticalLayout,
  clampFpsLookAngles,
  computeFps3DMovementVector,
  FPS_MAX_PITCH_RAD,
  OCEAN_REGIONS,
  getOceanRegionProfile,
  getRegionalEcosystemSpawnerRoster,
  getRegionalFloraRoster,
  resolveOceanRegionByBoatX,
  stepBoatVoyageAndAutoBoard,
  BoatFishingBobberState,
  stepBoatFishingBobber,
  computeCameraTargetPoint,
  computeJoystickVectorWithCardinalAssist,
  stepDiverCrispVelocity,
  areSpeciesNaturalRivals,
  canDiverSneakPastCreature,
  isWhaleSpecies,
  stepWhalePoopTimer,
  resolveWhalePoopCollectOutcome,
  isAfricanLandRegion,
  isSpaceBaseRegion,
  createInitialSpaceRocketState,
  stepSpaceRocketVoyage,
  getRegionalWeaponLabel,
  LAND_HORIZON_Y,
  SKY_RUNWAY_GROUND_Y,
  computeCreatureVerticalBandPx,
  computeRegionHudReadout,
  getMarsAlienEncounterRoster,
  getRegionEnvironmentDomain,
  getRegionPlayfieldBounds,
  ECOSYSTEM_MAX_POPULATION,
  getSpeciesTrophicRole,
  canPredatorEatPrey,
  canSpeciesMateInLove,
  classifyNaturalEncounter,
  resolvePredationBiteOutcome,
  stepJuvenileGrowth,
  FISHING_BOBBER_MAX_DESCEND_SEC,
  FISHING_BOBBER_FORCED_ASCENT_SEC,
  canPlayerCancelFishingBobber,
  PLANET_CATALOG,
  EARTH_SEA_ZONE_ORDER,
  EARTH_LAND_ZONE_ORDER,
  EARTH_LAND_ZONES,
  stepHorizontalZoneTransition,
  resolveAtmosphereLayerByY,
  stepSkyAtmosphereAndSpaceTransition,
  switchDomainOnPlanet,
  getPlanetDomainEcosystemRoster,
  SPACE_BREAKTHROUGH_Y,
  SKY_LANDING_TRIGGER_Y,
  MAX_WEAPON_UPGRADE_LEVEL,
  WEAPON_UPGRADE_TIERS,
  getWeaponUpgradeTier,
  resolveWeaponCratePickup,
} from './rules.ts';

test('FISH_CATALOG has at least 3 distinct movement/behavior policies, diverse sharks/whales, and an Abyssal Boss', () => {
  const policies = new Set(FISH_CATALOG.map((f) => f.policy));
  assert.equal(policies.has('evader'), true);
  assert.equal(policies.has('kiter_hazard'), true);
  assert.equal(policies.has('charger_predator'), true);
  assert.equal(policies.size >= 3, true);
  const boss = FISH_CATALOG.find((f) => f.isBoss);
  assert.equal(boss?.id, 'giant_squid');

  const ids = new Set(FISH_CATALOG.map((f) => f.id));
  assert.equal(ids.has('rainbow_fish'), true);
  assert.equal(ids.has('golden_goldfish'), true);
  assert.equal(ids.has('pufferfish'), true);
  assert.equal(ids.has('reef_squid'), true);
  assert.equal(ids.has('giant_clam_meat'), true);
  assert.equal(ids.has('golden_sea_urchin'), true);
  assert.equal(ids.has('hammerhead_shark'), true);
  assert.equal(ids.has('stingray'), true);
  assert.equal(ids.has('manta_ray'), true);
  assert.equal(ids.has('sawshark'), true);
  assert.equal(ids.has('reef_shark'), true);
  assert.equal(ids.has('whale_shark'), true);
  assert.equal(ids.has('humpback_whale'), true);
  assert.equal(ids.has('orca_whale'), true);
  assert.equal(ids.has('narwhal_whale'), true);

  const hammerhead = FISH_CATALOG.find((f) => f.id === 'hammerhead_shark');
  assert.equal(hammerhead?.nameKo.includes('귀상어'), true);
  const rainbowFish = FISH_CATALOG.find((f) => f.id === 'rainbow_fish');
  assert.equal(rainbowFish?.nameKo, '무지개 물고기');
  const goldenGoldfish = FISH_CATALOG.find((f) => f.id === 'golden_goldfish');
  assert.equal(goldenGoldfish?.nameKo, '황금금붕어');
});

test('WEAPON_CATALOG defines harpoon, net_gun, and tranq_rifle with distinct roles', () => {
  assert.equal(WEAPON_CATALOG.harpoon.maxAmmo, -1);
  assert.equal(WEAPON_CATALOG.net_gun.guaranteedThreeStar, true);
  assert.equal(
    WEAPON_CATALOG.tranq_rifle.damageMultiplier > WEAPON_CATALOG.harpoon.damageMultiplier,
    true
  );
});


test('getGearStats scales oxygen, harpoon damage, safe depth, and cargo weight', () => {
  const lv1 = getGearStats({ oxygenTank: 1, harpoonGun: 1, divingSuit: 1, cargoBox: 1 });
  const lv3 = getGearStats({ oxygenTank: 3, harpoonGun: 3, divingSuit: 3, cargoBox: 3 });

  assert.equal(lv1.maxOxygen, 100);
  assert.equal(lv3.maxOxygen, 170);
  assert.equal(lv3.harpoonDamage > lv1.harpoonDamage, true);
  assert.equal(lv3.safeDepthMeters > lv1.safeDepthMeters, true);
  assert.equal(lv3.maxCargoKg > lv1.maxCargoKg, true);
});


test('calculateDepthMeters and getDepthZoneName map 4 deep ocean zones (0-320m) and progression hints accurately', () => {
  assert.equal(calculateDepthMeters(120, 120), 0);
  const shallow = calculateDepthMeters(400, 120);
  assert.equal(shallow, 20);
  assert.equal(getDepthZoneName(shallow).code, 'SUNLIGHT');
  assert.equal(getDepthZoneName(90).code, 'TWILIGHT');
  assert.equal(getDepthZoneName(180).code, 'MIDNIGHT');
  assert.equal(getDepthZoneName(260).code, 'ABYSS');

  // Verify species are stratified across depth bands for progression achievement
  const clown = FISH_CATALOG.find((f) => f.id === 'clownfish')!;
  const hammerhead = FISH_CATALOG.find((f) => f.id === 'hammerhead_shark')!;
  const whaleShark = FISH_CATALOG.find((f) => f.id === 'whale_shark')!;
  const humpback = FISH_CATALOG.find((f) => f.id === 'humpback_whale')!;
  assert.equal(clown.minDepth < hammerhead.minDepth, true);
  assert.equal(hammerhead.minDepth < whaleShark.minDepth, true);
  assert.equal(whaleShark.minDepth < humpback.minDepth, true);
});

test('calculateOxygenDrainPerSecond is gentle/forgiving and increases modestly with over-depth pressure and boosting', () => {
  const normal = calculateOxygenDrainPerSecond(40, 90, false);
  const boosting = calculateOxygenDrainPerSecond(40, 90, true);
  const deepOverPressure = calculateOxygenDrainPerSecond(160, 90, false);

  assert.equal(normal <= 0.65, true);
  assert.equal(boosting > normal, true);
  assert.equal(deepOverPressure > normal, true);
});

test('calculateTotalCargoWeight and canCarryFish enforce weight limits', () => {
  const weight = calculateTotalCargoWeight([
    { speciesId: 'clownfish', count: 2 },
    { speciesId: 'yellowfin_tuna', count: 1 },
  ]);
  assert.equal(weight, 7.9);
  assert.equal(canCarryFish(15, 18, 2.0), true);
  assert.equal(canCarryFish(19, 18, 5.5), false);
});


test('applyOxygenDamage respects suit damage reduction and never drops below 0', () => {
  const afterHit = applyOxygenDamage(50, 20, 0.2);
  assert.equal(afterHit, 34);
  assert.equal(applyOxygenDamage(10, 40, 0), 0);
});

test('rescueCargoRetention keeps only 1 item on oxygen depletion rescue', () => {
  const kept = rescueCargoRetention([
    { speciesId: 'clownfish', count: 3 },
    { speciesId: 'reef_shark', count: 1 },
  ]);
  assert.equal(kept.length, 1);
  assert.equal(kept[0].speciesId, 'clownfish');
  assert.equal(kept[0].count, 1);
});


test('computeDiverKinematicPose rotates diver smoothly across East, West, North, South, and Idle', () => {
  const idle = computeDiverKinematicPose(0, 0, 0.14, 1, 0.1);
  assert.equal(idle.compassDir, 'IDLE');
  assert.equal(idle.swimIntensity, 0);

  const east = computeDiverKinematicPose(180, 0, 0.14, 1, 0.5);
  assert.equal(east.facing, 1);
  assert.equal(east.compassDir, 'E');
  assert.equal(east.tiltRad > 1.0, true); // Prone horizontal pitch

  const west = computeDiverKinematicPose(-180, 0, 1.2, 1, 0.5);
  assert.equal(west.facing, -1);
  assert.equal(west.compassDir, 'W');

  const south = computeDiverKinematicPose(0, 180, 1.2, 1, 0.5);
  assert.equal(south.compassDir, 'S');
  assert.equal(south.tiltRad > east.tiltRad, true); // Head-first downward dive pitch

  const north = computeDiverKinematicPose(0, -180, 1.2, 1, 0.5);
  assert.equal(north.compassDir, 'N');
  assert.equal(north.tiltRad < east.tiltRad, true); // Head-up ascending pitch
});

test('selectAutoHarpoonTarget selects nearest active fish in range and ignores KO or out-of-range fish', () => {
  const target = selectAutoHarpoonTarget({
    diverX: 500,
    diverY: 300,
    maxRange: 200,
    candidates: [
      { uid: 1, x: 560, y: 300, koTimer: 1.5, radius: 16 }, // KO -> ignored
      { uid: 2, x: 640, y: 300, koTimer: 0, radius: 18 }, // 140px away -> valid
      { uid: 3, x: 580, y: 300, koTimer: 0, radius: 16 }, // 80px away -> closest valid!
      { uid: 4, x: 950, y: 300, koTimer: 0, radius: 30 }, // 450px away -> out of range
    ],
  });

  assert.notEqual(target, null);
  assert.equal(target?.uid, 3);
  assert.equal(Math.abs((target?.angle ?? 99) - 0) < 0.01, true);
});

test('O2 capsules respawn rapidly via getPickupRespawnDuration and stepPickupRespawn', () => {
  const o2Duration = getPickupRespawnDuration('o2_capsule');
  const chestDuration = getPickupRespawnDuration('pearl_chest');
  assert.equal(o2Duration <= 6, true);
  assert.equal(o2Duration < chestDuration, true);

  const mid = stepPickupRespawn(true, o2Duration, 2.5);
  assert.equal(mid.collected, true);
  assert.equal(mid.justRespawned, false);

  const done = stepPickupRespawn(mid.collected, mid.respawnTimer, 4.0);
  assert.equal(done.collected, false);
  assert.equal(done.respawnTimer, 0);
  assert.equal(done.justRespawned, true);
});

test('checkTriggeredDepthMilestone and rollDepthMilestoneEvent trigger unique random events only at depth milestones', () => {
  const unlocked = new Set<number>();
  // Below 30m -> no milestone triggered
  assert.equal(checkTriggeredDepthMilestone(18, unlocked), null);

  // Reaching 30m -> triggers 30m milestone once
  assert.equal(checkTriggeredDepthMilestone(31, unlocked), 30);
  unlocked.add(30);
  assert.equal(checkTriggeredDepthMilestone(45, unlocked), null);

  // Reaching 60m -> triggers 60m milestone
  assert.equal(checkTriggeredDepthMilestone(62, unlocked), 60);
  unlocked.add(60);

  // Verify all 3 unique random event outcomes (sunken treasure chest, temporary oxygen refill node, rare deep-sea fish)
  const chestEvent = rollDepthMilestoneEvent(60, 0.15);
  assert.equal(chestEvent.kind, 'sunken_treasure_chest');
  assert.equal(chestEvent.treasureChestGold > 0, true);

  const o2NodeEvent = rollDepthMilestoneEvent(140, 0.5);
  assert.equal(o2NodeEvent.kind, 'oxygen_refill_node');
  assert.equal(o2NodeEvent.oxygenNodeDurationSec >= 25, true);

  const rareFishEvent = rollDepthMilestoneEvent(230, 0.85);
  assert.equal(rareFishEvent.kind, 'rare_deep_sea_fish');
  assert.equal(rareFishEvent.rareSpeciesId, 'coelacanth');
  assert.equal(
    FISH_CATALOG.some((f) => f.id === rareFishEvent.rareSpeciesId),
    true
  );
});

test('resolveFishHitOutcome guarantees large fish ALWAYS die and get harvested when HP reaches 0 even if cargo net is full', () => {
  // Even when currentCargoWeightKg (17.5kg) + fishWeightKg (9.6kg Orca) exceeds maxCargoKg (18kg),
  // reducing HP to <= 0 MUST mark defeated=true and trigger salvage_drone harvest!
  const outcome = resolveFishHitOutcome({
    currentHp: 20,
    damage: 28,
    speciesTier: 3,
    weaponType: 'harpoon',
    currentCargoWeightKg: 17.5,
    maxCargoKg: 18,
    fishWeightKg: 9.6,
  });

  assert.equal(outcome.nextHp, 0);
  assert.equal(outcome.defeated, true);
  assert.equal(outcome.harvestMode, 'salvage_drone');
  assert.equal(outcome.koDurationSec > 0, true);
});

test('getSpeciesSignatureAttack maps pufferfish, squid, whale, and shark to distinct signature attack patterns', () => {
  const puffer = getSpeciesSignatureAttack('pufferfish');
  assert.equal(puffer.kind, 'puffer_omni_spikes');
  assert.equal(puffer.radialSpikeCount >= 8, true);

  const squid = getSpeciesSignatureAttack('giant_squid');
  assert.equal(squid.kind, 'squid_ink_blast');
  assert.equal(squid.spawnsInkCloud, true);

  const whale = getSpeciesSignatureAttack('humpback_whale');
  assert.equal(whale.kind, 'whale_body_slam');
  assert.equal(whale.knockbackForce >= 300, true);

  const shark = getSpeciesSignatureAttack('hammerhead_shark');
  assert.equal(shark.kind, 'shark_jaw_bite');
});

test('stepAutoHuntState activates Auto-Hunt Mode after 10s of no movement and cancels immediately when moving', () => {
  const waiting = stepAutoHuntState({
    prevIdleSeconds: 4.0,
    prevActive: false,
    hasPlayerMovementInput: false,
    dt: 3.0,
  });
  assert.equal(waiting.idleSeconds, 7.0);
  assert.equal(waiting.active, false);

  const activated = stepAutoHuntState({
    prevIdleSeconds: waiting.idleSeconds,
    prevActive: waiting.active,
    hasPlayerMovementInput: false,
    dt: 3.2,
  });
  assert.equal(activated.active, true);
  assert.equal(activated.justActivated, true);

  const cancelled = stepAutoHuntState({
    prevIdleSeconds: activated.idleSeconds,
    prevActive: activated.active,
    hasPlayerMovementInput: true,
    dt: 0.016,
  });
  assert.equal(cancelled.active, false);
  assert.equal(cancelled.idleSeconds, 0);
  assert.equal(cancelled.justCancelled, true);
});

test('resolveForageHarvest supports Haenyeo clam & pearl discovery, sea urchin, shipwreck, and cultural relic excavation', () => {
  const clamWithPearl = resolveForageHarvest({
    kind: 'giant_clam',
    depthMeters: 40,
    rngValue: 0.1, // < 0.42 triggers natural pearl discovery!
  });
  assert.equal(clamWithPearl.pearlDiscovered, true);
  assert.equal(clamWithPearl.speciesRewardId, 'giant_clam_meat');
  assert.equal(clamWithPearl.goldEarned >= 150, true);

  const urchin = resolveForageHarvest({
    kind: 'spiny_urchin',
    depthMeters: 25,
    rngValue: 0.5,
  });
  assert.equal(urchin.speciesRewardId, 'golden_sea_urchin');

  const wreck = resolveForageHarvest({
    kind: 'ancient_shipwreck',
    depthMeters: 110,
    rngValue: 0.5,
  });
  assert.equal(wreck.ammoBonus >= 2, true);
  assert.equal(wreck.goldEarned >= 200, true);

  const relic = resolveForageHarvest({
    kind: 'cultural_relic',
    depthMeters: 90,
    rngValue: 0.5,
    relicIndex: 0,
  });
  assert.equal(relic.titleKo.includes('문화재'), true);
  assert.equal(relic.goldEarned >= 240, true);
});

test('getCreature3DArchetype maps marine species to 8 distinct 3D creature archetypes (jellyfish, squid, manta_ray, sea_turtle, puffer, shark, whale, reef_fish)', () => {
  assert.equal(getCreature3DArchetype('sea_urchin_jelly'), 'jellyfish');
  assert.equal(getCreature3DArchetype('reef_squid'), 'squid');
  assert.equal(getCreature3DArchetype('giant_squid'), 'squid');
  assert.equal(getCreature3DArchetype('manta_ray'), 'manta_ray');
  assert.equal(getCreature3DArchetype('stingray'), 'manta_ray');
  assert.equal(getCreature3DArchetype('sea_turtle'), 'sea_turtle');
  assert.equal(getCreature3DArchetype('pufferfish'), 'puffer');
  assert.equal(getCreature3DArchetype('lionfish'), 'puffer');
  assert.equal(getCreature3DArchetype('hammerhead_shark'), 'shark');
  assert.equal(getCreature3DArchetype('orca_whale'), 'whale');
  assert.equal(getCreature3DArchetype('humpback_whale'), 'whale');
  assert.equal(getCreature3DArchetype('mosasaurus'), 'mosasaurus');
  assert.equal(getCreature3DArchetype('rainbow_fish'), 'reef_fish');
});

test('getSpeciesAggressionProfile classifies most creatures as passive_defense, territorial ones as aggressive, and mako/great white/megalodon/mosasaurus as lethal_apex', () => {
  // Passive defense creatures do not attack unprovoked (aggroRangePx === 0)
  const humpback = getSpeciesAggressionProfile('humpback_whale');
  assert.equal(humpback.category, 'passive_defense');
  assert.equal(humpback.aggroRangePx, 0);

  const squid = getSpeciesAggressionProfile('reef_squid');
  assert.equal(squid.category, 'passive_defense');
  assert.equal(squid.retaliatesWhenHit, true);

  // Territorial aggressive creatures (pufferfish, sawshark, hammerhead_shark, orca_whale)
  assert.equal(getSpeciesAggressionProfile('pufferfish').category, 'aggressive');
  assert.equal(getSpeciesAggressionProfile('sawshark').category, 'aggressive');
  assert.equal(getSpeciesAggressionProfile('hammerhead_shark').category, 'aggressive');
  assert.equal(getSpeciesAggressionProfile('orca_whale').category, 'aggressive');

  // Lethal apex predators (청상아리, 백상아리, 마귀상어, 긴상어, 대왕문어괴물, 메갈로돈, 바다고대공룡 모사사우루스)
  assert.equal(getSpeciesAggressionProfile('reef_shark').category, 'lethal_apex');
  assert.equal(getSpeciesAggressionProfile('great_white_shark').category, 'lethal_apex');
  assert.equal(getSpeciesAggressionProfile('goblin_shark').category, 'lethal_apex');
  assert.equal(getSpeciesAggressionProfile('thresher_long_shark').category, 'lethal_apex');
  assert.equal(getSpeciesAggressionProfile('kraken_octopus_monster').category, 'lethal_apex');
  assert.equal(getSpeciesAggressionProfile('megalodon').category, 'lethal_apex');
  assert.equal(getSpeciesAggressionProfile('mosasaurus').category, 'lethal_apex');

  const goblinSpec = FISH_CATALOG.find((f) => f.id === 'goblin_shark');
  assert.equal(goblinSpec?.nameKo, '마귀상어');
  assert.equal(getCreature3DArchetype('goblin_shark'), 'shark');
  assert.equal(getSpeciesSignatureAttack('goblin_shark').kind, 'shark_jaw_bite');

  const thresherSpec = FISH_CATALOG.find((f) => f.id === 'thresher_long_shark');
  assert.equal(thresherSpec?.nameKo.includes('긴상어'), true);
  assert.equal(getCreature3DArchetype('thresher_long_shark'), 'shark');
  assert.equal(getSpeciesSignatureAttack('thresher_long_shark').kind, 'shark_jaw_bite');

  const krakenSpec = FISH_CATALOG.find((f) => f.id === 'kraken_octopus_monster');
  assert.equal(krakenSpec?.nameKo.includes('대왕문어괴물'), true);
  assert.equal(krakenSpec?.isBoss, true);
  assert.equal(getCreature3DArchetype('kraken_octopus_monster'), 'octopus');
  assert.equal(getSpeciesSignatureAttack('kraken_octopus_monster').kind, 'squid_ink_blast');
  assert.equal(getSpeciesSignatureAttack('kraken_octopus_monster').spawnsInkCloud, true);

  const mosaSpec = FISH_CATALOG.find((f) => f.id === 'mosasaurus');
  const megaSpec = FISH_CATALOG.find((f) => f.id === 'megalodon');
  assert.equal((mosaSpec?.damageToPlayer ?? 0) >= 50, true);
  assert.equal((megaSpec?.damageToPlayer ?? 0) >= 45, true);
});

test('stepAutoHuntState keeps 3D mode active during manual movement when keepActiveOnMove is true', () => {
  const s = stepAutoHuntState({
    prevIdleSeconds: 10,
    prevActive: true,
    hasPlayerMovementInput: true,
    dt: 0.1,
    keepActiveOnMove: true,
  });
  assert.equal(s.active, true);
  assert.equal(s.justCancelled, false);
});

test('getDepthZone3DProfile differentiates 3D marine creatures and seabed landmarks across shallow, twilight canyon, and abyssal trench depths', () => {
  const shallow = getDepthZone3DProfile(20);
  const mid = getDepthZone3DProfile(80);
  const deep = getDepthZone3DProfile(150);

  assert.equal(shallow.zone, 'shallow_reef');
  assert.equal(mid.zone, 'twilight_canyon');
  assert.equal(deep.zone, 'abyssal_trench');

  // Shallow has jellyfish, sea turtle, puffer, seahorse
  assert.equal(shallow.visibleActorIds.includes('box_jellyfish'), true);
  assert.equal(shallow.visibleLandmarkIds.includes('seahorse'), true);
  assert.equal(shallow.visibleActorIds.includes('mosasaurus_boss'), false);

  // Mid has manta ray, hammerhead shark, octopus, king crab
  assert.equal(mid.visibleActorIds.includes('manta_ray'), true);
  assert.equal(mid.visibleLandmarkIds.includes('octopus'), true);
  assert.equal(mid.visibleLandmarkIds.includes('king_crab'), true);
  assert.equal(mid.visibleActorIds.includes('box_jellyfish'), false);

  // Deep has mosasaurus, megalodon, great white shark, orca/narwhal, giant squid, shipwreck
  assert.equal(deep.visibleActorIds.includes('mosasaurus_boss'), true);
  assert.equal(deep.visibleActorIds.includes('megalodon_apex'), true);
  assert.equal(deep.visibleLandmarkIds.includes('shipwreck'), true);
  assert.equal(deep.visibleLandmarkIds.includes('seahorse'), false);
});

test('computeUnifiedDiveMovement unifies Left/Right horizontal movement and Up/Down depth movement across 2D keyboard and 3D touch controls', () => {
  const downMove = computeUnifiedDiveMovement({
    keyLeft: false,
    keyRight: false,
    keyUp: false,
    keyDown: true,
    stickMoveX: 0,
    stickMoveY: 0,
    touch3DMoveX: 0,
    touch3DMoveY: 0,
  });
  assert.equal(downMove.inputX, 0);
  assert.equal(downMove.inputY, 1);
  assert.equal(downMove.hasManualInput, true);

  const touchUpLeft = computeUnifiedDiveMovement({
    keyLeft: false,
    keyRight: false,
    keyUp: false,
    keyDown: false,
    stickMoveX: 0,
    stickMoveY: 0,
    touch3DMoveX: -0.6,
    touch3DMoveY: -0.8,
  });
  assert.equal(touchUpLeft.inputX < 0, true);
  assert.equal(touchUpLeft.inputY < 0, true);
  assert.equal(touchUpLeft.hasManualInput, true);
});

test('project2DWorldTo3DScene maps relative 2D world offsets (relX, relY) deterministically to 3D scene coordinates and preserves 2D-3D species parity', () => {
  assert.equal(getCreature3DArchetype('golden_seahorse'), 'seahorse');
  assert.equal(getCreature3DArchetype('giant_octopus'), 'octopus');
  assert.equal(getCreature3DArchetype('red_king_crab'), 'crab');

  const centerProj = project2DWorldTo3DScene(0, 0);
  assert.equal(centerProj.sceneX, 0);
  assert.equal(centerProj.sceneY, 3.8);
  assert.equal(centerProj.sceneZ, 4.8);

  const leftShallow = project2DWorldTo3DScene(-200, -100);
  const rightDeep = project2DWorldTo3DScene(200, 100);
  assert.equal(leftShallow.sceneX < 0, true);
  assert.equal(rightDeep.sceneX > 0, true);
  assert.equal(leftShallow.sceneY > rightDeep.sceneY, true);
});

test('compute3DOceanVerticalLayout hides the seabed floor at 0m surface and reveals the water surface and boat hull', () => {
  const surface0m = compute3DOceanVerticalLayout(0);
  assert.equal(surface0m.seabedFloorVisible, false);
  assert.equal(surface0m.forageTerracesVisible, false);
  assert.equal(surface0m.kelpVisible, false);
  assert.equal(surface0m.surfaceVisible, true);
  assert.equal(surface0m.boatVisible, true);

  const shallow20m = compute3DOceanVerticalLayout(20);
  assert.equal(shallow20m.seabedFloorVisible, false);
  assert.equal(shallow20m.forageTerracesVisible, true);
  assert.equal(shallow20m.kelpVisible, true);

  const deep150m = compute3DOceanVerticalLayout(150);
  assert.equal(deep150m.seabedFloorVisible, true);
  assert.equal(deep150m.surfaceVisible, false);
  assert.equal(deep150m.boatVisible, false);
});

test('clampFpsLookAngles clamps vertical pitch to [-FPS_MAX_PITCH_RAD, +FPS_MAX_PITCH_RAD] and wraps horizontal yaw', () => {
  const clampedUp = clampFpsLookAngles(0, 1.0, 0.25, 0.9);
  assert.equal(clampedUp.pitch, FPS_MAX_PITCH_RAD);
  assert.equal(Math.abs(clampedUp.yaw - 0.25) < 1e-6, true);

  const clampedDown = clampFpsLookAngles(0, -1.0, -0.4, -0.8);
  assert.equal(clampedDown.pitch, -FPS_MAX_PITCH_RAD);
  assert.equal(Math.abs(clampedDown.yaw - -0.4) < 1e-6, true);

  const wrappedYaw = clampFpsLookAngles(Math.PI - 0.1, 0, 0.3, 0);
  assert.equal(wrappedYaw.yaw < 0, true);
});

test('computeFps3DMovementVector calculates camera-relative FPS forward/strafe and pitch-directed depth movement without changing depth on level pitch', () => {
  // Pressing W (forwardInput = +1) or S (forwardInput = -1) while looking straight ahead (pitch = 0) does NOT change depth (inputY === 0)
  const forwardLevel = computeFps3DMovementVector({
    forwardInput: 1,
    strafeInput: 0,
    verticalClimbInput: 0,
    yaw: 0,
    pitch: 0,
  });
  assert.equal(forwardLevel.inputY, 0);
  assert.equal(forwardLevel.forward3DDelta, 1);
  assert.equal(forwardLevel.hasManualInput, true);

  const backwardLevel = computeFps3DMovementVector({
    forwardInput: -1,
    strafeInput: 0,
    verticalClimbInput: 0,
    yaw: 0,
    pitch: 0,
  });
  assert.equal(backwardLevel.inputY, 0);
  assert.equal(backwardLevel.forward3DDelta, -1);

  // Strafe right when facing forward (yaw = 0)
  const strafeRight = computeFps3DMovementVector({
    forwardInput: 0,
    strafeInput: 1,
    verticalClimbInput: 0,
    yaw: 0,
    pitch: 0,
  });
  assert.equal(strafeRight.inputX > 0.9, true);
  assert.equal(strafeRight.inputY, 0);
  assert.equal(strafeRight.hasManualInput, true);

  // Looking down (pitch = -0.7) and pressing W (forwardInput = +1) dives deeper (inputY > 0)
  const diveByPitch = computeFps3DMovementVector({
    forwardInput: 1,
    strafeInput: 0,
    verticalClimbInput: 0,
    yaw: 0,
    pitch: -0.7,
  });
  assert.equal(diveByPitch.inputY > 0.5, true);
  assert.equal(diveByPitch.hasManualInput, true);

  // Looking up (pitch = +0.7) and pressing W (forwardInput = +1) ascends shallower (inputY < 0)
  const ascendByPitch = computeFps3DMovementVector({
    forwardInput: 1,
    strafeInput: 0,
    verticalClimbInput: 0,
    yaw: 0,
    pitch: 0.7,
  });
  assert.equal(ascendByPitch.inputY < -0.5, true);
});

test('OCEAN_REGIONS and regional species cover Arctic (polar_bear, beluga_whale), Antarctic (emperor_penguin), Emerald Trench, Hawaii (spinner_dolphin), Miami (miami_sailfish), South Africa, North Africa, and Space Base', () => {
  const regionIds = OCEAN_REGIONS.map((r) => r.id);
  assert.deepEqual(regionIds, [
    'arctic',
    'antarctic',
    'coral_trench',
    'hawaii',
    'miami',
    'south_africa',
    'north_africa',
    'space_base',
  ]);

  const arctic = getOceanRegionProfile('arctic');
  assert.equal(arctic.featuredSpeciesIds.includes('polar_bear'), true);
  assert.equal(arctic.featuredSpeciesIds.includes('beluga_whale'), true);

  const antarctic = getOceanRegionProfile('antarctic');
  assert.equal(antarctic.featuredSpeciesIds.includes('emperor_penguin'), true);

  const hawaii = getOceanRegionProfile('hawaii');
  assert.equal(hawaii.featuredSpeciesIds.includes('spinner_dolphin'), true);

  const miami = getOceanRegionProfile('miami');
  assert.equal(miami.featuredSpeciesIds.includes('miami_sailfish'), true);

  assert.equal(resolveOceanRegionByBoatX(320), 'arctic');
  assert.equal(resolveOceanRegionByBoatX(660), 'antarctic');
  assert.equal(resolveOceanRegionByBoatX(1000), 'coral_trench');
  assert.equal(resolveOceanRegionByBoatX(1340), 'hawaii');
  assert.equal(resolveOceanRegionByBoatX(1680), 'miami');
});

test('stepBoatVoyageAndAutoBoard auto-boards when approaching the boat, steers left/right across ocean regions, and disembarks when diving down', () => {
  const surfaceY = 120;
  const worldWidth = 2000;

  // 1) Diver leaves initial boat spawn depth
  const afterDive = stepBoatVoyageAndAutoBoard({
    isAboardBoat: false,
    hasLeftInitialBoatZone: false,
    boatX: 1000,
    diverX: 1000,
    diverY: surfaceY + 120,
    surfaceY,
    worldWidth,
    moveX: 0,
    moveY: 1,
    wantDiveDown: true,
    dt: 0.1,
  });
  assert.equal(afterDive.hasLeftInitialBoatZone, true);
  assert.equal(afterDive.isAboardBoat, false);

  // 2) Diver swims back up near the boat -> automatically boards the boat!
  const boarded = stepBoatVoyageAndAutoBoard({
    isAboardBoat: false,
    hasLeftInitialBoatZone: true,
    boatX: 1000,
    diverX: 1040,
    diverY: surfaceY + 35,
    surfaceY,
    worldWidth,
    moveX: 0,
    moveY: -0.5,
    wantDiveDown: false,
    dt: 0.1,
  });
  assert.equal(boarded.isAboardBoat, true);
  assert.equal(boarded.justBoarded, true);
  assert.equal(boarded.diverX, 1000);

  // 3) Steer boat Left toward Arctic (moveX = -1)
  const sailedLeft = stepBoatVoyageAndAutoBoard({
    isAboardBoat: true,
    hasLeftInitialBoatZone: true,
    boatX: 520,
    diverX: 520,
    diverY: surfaceY - 12,
    surfaceY,
    worldWidth,
    moveX: -1,
    moveY: 0,
    wantDiveDown: false,
    dt: 1.0,
  });
  assert.equal(sailedLeft.isAboardBoat, true);
  assert.equal(sailedLeft.boatX < 500, true);
  assert.equal(sailedLeft.regionId, 'arctic');

  // 4) Press Down to disembark into the Arctic Ocean
  const disembarked = stepBoatVoyageAndAutoBoard({
    isAboardBoat: true,
    hasLeftInitialBoatZone: true,
    boatX: sailedLeft.boatX,
    diverX: sailedLeft.diverX,
    diverY: sailedLeft.diverY,
    surfaceY,
    worldWidth,
    moveX: 0,
    moveY: 1,
    wantDiveDown: true,
    dt: 0.1,
  });
  assert.equal(disembarked.isAboardBoat, false);
  assert.equal(disembarked.justDisembarked, true);
  assert.equal(disembarked.diverY > surfaceY + 50, true);
});

test('computeJoystickVectorWithCardinalAssist snaps slight off-axis drag to clean Up/Down/Left/Right and preserves diagonals', () => {
  const upSnap = computeJoystickVectorWithCardinalAssist(8, -50, 56, 6);
  assert.equal(upSnap.moveX, 0);
  assert.equal(upSnap.moveY < -0.8, true);
  assert.equal(upSnap.octant, 'N');

  const downSnap = computeJoystickVectorWithCardinalAssist(-7, 52, 56, 6);
  assert.equal(downSnap.moveX, 0);
  assert.equal(downSnap.moveY > 0.85, true);
  assert.equal(downSnap.octant, 'S');

  const leftSnap = computeJoystickVectorWithCardinalAssist(-54, 9, 56, 6);
  assert.equal(leftSnap.moveX < -0.9, true);
  assert.equal(leftSnap.moveY, 0);
  assert.equal(leftSnap.octant, 'W');

  const rightSnap = computeJoystickVectorWithCardinalAssist(54, -9, 56, 6);
  assert.equal(rightSnap.moveX > 0.9, true);
  assert.equal(rightSnap.moveY, 0);
  assert.equal(rightSnap.octant, 'E');

  const diagUpRight = computeJoystickVectorWithCardinalAssist(40, -40, 56, 6);
  assert.equal(diagUpRight.moveX > 0.5, true);
  assert.equal(diagUpRight.moveY < -0.5, true);
  assert.equal(diagUpRight.octant, 'NE');
});

test('stepDiverCrispVelocity and computeDiverKinematicPose reverse direction immediately without drift or facing errors', () => {
  // 1) Moving right at +220, player reverses stick to Left (-1) -> velocity flips negative on the very first step
  const reversedHoriz = stepDiverCrispVelocity({
    prevVx: 220,
    prevVy: 0,
    inputX: -1,
    inputY: 0,
    maxHorizontalSpeed: 240,
    maxVerticalSpeed: 192,
    dt: 0.016,
  });
  assert.equal(reversedHoriz.vx < -180, true);
  assert.equal(reversedHoriz.vy, 0);

  // 2) Moving down at +180, player reverses stick to Up (-1) -> vertical velocity flips upward immediately
  const reversedVert = stepDiverCrispVelocity({
    prevVx: 0,
    prevVy: 180,
    inputX: 0,
    inputY: -1,
    maxHorizontalSpeed: 240,
    maxVerticalSpeed: 192,
    dt: 0.016,
  });
  assert.equal(reversedVert.vy < -150, true);
  assert.equal(reversedVert.vx, 0);

  // 3) Pure vertical input (inputX = 0) never flips horizontal facing even if slight negative vx exists
  const posePureUp = computeDiverKinematicPose(-15, -180, 1.15, 1, 0.016, 0);
  assert.equal(posePureUp.facing, 1);

  // 4) Explicit left input (inputX = -1) flips facing to -1 immediately
  const poseTurnLeft = computeDiverKinematicPose(50, 0, 1.15, 1, 0.016, -1);
  assert.equal(poseTurnLeft.facing, -1);
});

test('getRegionalEcosystemSpawnerRoster provides exclusive native animal rosters per ocean region and maps polar bear/penguin to 3D rigs', () => {
  const arcticIds = new Set(getRegionalEcosystemSpawnerRoster('arctic').map((s) => s.speciesId));
  assert.equal(arcticIds.has('polar_bear'), true);
  assert.equal(arcticIds.has('beluga_whale'), true);
  assert.equal(arcticIds.has('narwhal_whale'), true);
  assert.equal(arcticIds.has('clownfish'), false);
  assert.equal(arcticIds.has('emperor_penguin'), false);

  const antarcticIds = new Set(getRegionalEcosystemSpawnerRoster('antarctic').map((s) => s.speciesId));
  assert.equal(antarcticIds.has('emperor_penguin'), true);
  assert.equal(antarcticIds.has('orca_whale'), true);
  assert.equal(antarcticIds.has('polar_bear'), false);
  assert.equal(antarcticIds.has('clownfish'), false);

  const hawaiiIds = new Set(getRegionalEcosystemSpawnerRoster('hawaii').map((s) => s.speciesId));
  assert.equal(hawaiiIds.has('spinner_dolphin'), true);
  assert.equal(hawaiiIds.has('sea_turtle'), true);
  assert.equal(hawaiiIds.has('manta_ray'), true);
  assert.equal(hawaiiIds.has('polar_bear'), false);

  const miamiIds = new Set(getRegionalEcosystemSpawnerRoster('miami').map((s) => s.speciesId));
  assert.equal(miamiIds.has('miami_sailfish'), true);
  assert.equal(miamiIds.has('hammerhead_shark'), true);
  assert.equal(miamiIds.has('barracuda'), true);
  assert.equal(miamiIds.has('emperor_penguin'), false);

  assert.equal(getCreature3DArchetype('polar_bear'), 'polar_bear');
  assert.equal(getCreature3DArchetype('emperor_penguin'), 'penguin');

  // Verify 50% reduced marine wildlife population per region (~22 to 32 creatures total across 5 depth zones)
  for (const reg of ['arctic', 'antarctic', 'coral_trench', 'hawaii', 'miami'] as const) {
    const totalCount = getRegionalEcosystemSpawnerRoster(reg).reduce(
      (sum, item) => sum + item.count,
      0
    );
    assert.equal(totalCount >= 22 && totalCount <= 32, true);
  }
});

test('getRegionalFloraRoster resets and initializes distinct flora (corals, ice crystals, sea fans, kelps) per ocean region', () => {
  const arcticFlora = getRegionalFloraRoster('arctic', 120);
  const hawaiiFlora = getRegionalFloraRoster('hawaii', 120);
  const miamiFlora = getRegionalFloraRoster('miami', 120);

  assert.equal(arcticFlora.corals.some((c) => c.kind === 'ice_crystal'), true);
  assert.equal(hawaiiFlora.corals.some((c) => c.kind === 'hibiscus_coral'), true);
  assert.equal(miamiFlora.corals.some((c) => c.kind === 'sea_fan'), true);
  assert.equal(arcticFlora.kelps[0].hue !== hawaiiFlora.kelps[0].hue, true);
});

test('stepBoatFishingBobber lowers bobber into the sea and computeCameraTargetPoint centers camera on the bobber', () => {
  let bobber: BoatFishingBobberState = {
    active: true,
    x: 1000,
    y: 162,
    vx: 0,
    vy: 165,
    depthMeters: 3,
    biteCooldownSec: 0,
    lastHookedSpeciesNameKo: null,
  };

  for (let i = 0; i < 20; i++) {
    bobber = stepBoatFishingBobber({
      prevState: bobber,
      isAboardBoat: true,
      boatX: 1000,
      surfaceY: 120,
      worldWidth: 2000,
      worldHeight: 4640,
      inputX: 0,
      inputY: 0,
      dt: 0.05,
    });
  }

  // Bobber descended significantly below the boat while diver remained at surfaceY - 12 (108)
  assert.equal(bobber.active, true);
  assert.equal(bobber.y > 300, true);
  assert.equal(bobber.depthMeters >= 12, true);

  // Camera target centers on the lowered bobber instead of the diver at the surface
  const camWhenFishing = computeCameraTargetPoint({
    diverX: 1000,
    diverY: 108,
    fishingBobberActive: true,
    fishingBobberX: bobber.x,
    fishingBobberY: 960,
    viewW: 1280,
    viewH: 720,
    worldWidth: 2000,
    worldHeight: 4640,
  });
  assert.equal(camWhenFishing.focusY, 960);
  assert.equal(camWhenFishing.targetCamY, 960 - 360);

  const camWhenNotFishing = computeCameraTargetPoint({
    diverX: 1000,
    diverY: 108,
    fishingBobberActive: false,
    fishingBobberX: bobber.x,
    fishingBobberY: 960,
    viewW: 1280,
    viewH: 720,
    worldWidth: 2000,
    worldHeight: 4640,
  });
  assert.equal(camWhenNotFishing.focusY, 108);
  assert.equal(camWhenNotFishing.targetCamY, 0);
});

// 37. Diverse Whales, Billfish & Fishes (황새치, 돛새치, 향유고래, 귀신고래, 북극해고래 외 다양한 고래·물고기)
test('37. FISH_CATALOG and regional spawners include Swordfish, Sailfish, Sperm Whale, Gray Whale, Bowhead Whale, and diverse whales and fishes', () => {
  const catalogIds = new Set(FISH_CATALOG.map((s) => s.id));

  // Explicitly requested billfish & whales
  assert.equal(catalogIds.has('swordfish'), true, '황새치 (Swordfish) should exist');
  assert.equal(catalogIds.has('miami_sailfish'), true, '돛새치 (Sailfish) should exist');
  assert.equal(catalogIds.has('sperm_whale'), true, '향유고래 (Sperm Whale) should exist');
  assert.equal(catalogIds.has('gray_whale'), true, '귀신고래 (Gray Whale) should exist');
  assert.equal(catalogIds.has('bowhead_whale'), true, '북극해고래 (Bowhead Whale) should exist');

  // Additional diverse whales & fishes
  assert.equal(catalogIds.has('blue_whale'), true, '대왕고래 (Blue Whale) should exist');
  assert.equal(catalogIds.has('minke_whale'), true, '밍크고래 (Minke Whale) should exist');
  assert.equal(catalogIds.has('bluefin_tuna'), true, '참다랑어 (Bluefin Tuna) should exist');
  assert.equal(catalogIds.has('sunfish_mola'), true, '개복치 (Ocean Sunfish) should exist');
  assert.equal(catalogIds.has('giant_oarfish'), true, '산갈치 (Giant Oarfish) should exist');
  assert.equal(catalogIds.has('napoleon_wrasse'), true, '나폴레옹피쉬 (Napoleon Wrasse) should exist');
  assert.equal(catalogIds.has('flying_fish'), true, '날치 (Flying Fish) should exist');

  // 3D Archetypes & Signature Attacks
  assert.equal(getCreature3DArchetype('sperm_whale'), 'whale');
  assert.equal(getCreature3DArchetype('gray_whale'), 'whale');
  assert.equal(getCreature3DArchetype('bowhead_whale'), 'whale');
  assert.equal(getCreature3DArchetype('blue_whale'), 'whale');
  assert.equal(getCreature3DArchetype('minke_whale'), 'whale');
  assert.equal(getCreature3DArchetype('swordfish'), 'shark');
  assert.equal(getCreature3DArchetype('miami_sailfish'), 'shark');

  const spermAttack = getSpeciesSignatureAttack('sperm_whale');
  assert.equal(spermAttack.kind, 'whale_body_slam');

  const swordAttack = getSpeciesSignatureAttack('swordfish');
  assert.equal(swordAttack.kind, 'shark_jaw_bite');

  // Verify regional spawners contain the new whales and fishes
  const arcticSpecies = new Set(getRegionalEcosystemSpawnerRoster('arctic').map((r) => r.speciesId));
  assert.equal(arcticSpecies.has('bowhead_whale'), true);
  assert.equal(arcticSpecies.has('gray_whale'), true);

  const antarcticSpecies = new Set(getRegionalEcosystemSpawnerRoster('antarctic').map((r) => r.speciesId));
  assert.equal(antarcticSpecies.has('blue_whale'), true);
  assert.equal(antarcticSpecies.has('minke_whale'), true);
  assert.equal(antarcticSpecies.has('sperm_whale'), true);

  const coralTrenchSpecies = new Set(getRegionalEcosystemSpawnerRoster('coral_trench').map((r) => r.speciesId));
  assert.equal(coralTrenchSpecies.has('swordfish'), true);
  assert.equal(coralTrenchSpecies.has('sperm_whale'), true);
  assert.equal(coralTrenchSpecies.has('sunfish_mola'), true);
  assert.equal(coralTrenchSpecies.has('giant_oarfish'), true);

  const hawaiiSpecies = new Set(getRegionalEcosystemSpawnerRoster('hawaii').map((r) => r.speciesId));
  assert.equal(hawaiiSpecies.has('gray_whale'), true);
  assert.equal(hawaiiSpecies.has('napoleon_wrasse'), true);
  assert.equal(hawaiiSpecies.has('flying_fish'), true);

  const miamiSpecies = new Set(getRegionalEcosystemSpawnerRoster('miami').map((r) => r.speciesId));
  assert.equal(miamiSpecies.has('miami_sailfish'), true);
  assert.equal(miamiSpecies.has('swordfish'), true);
  assert.equal(miamiSpecies.has('bluefin_tuna'), true);
});

// 38. Habitat Depth Zones Distribution (표층~초심해 5단계 서식지 고른 배치) & Swimming Region Lock (수영으로는 바다 변경 불가)
test('38. getRegionalEcosystemSpawnerRoster distributes creatures evenly across all 5 depth zones down to 312m and stepBoatVoyageAndAutoBoard prevents region change while swimming', () => {
  for (const reg of ['arctic', 'antarctic', 'coral_trench', 'hawaii', 'miami'] as const) {
    const roster = getRegionalEcosystemSpawnerRoster(reg);

    // Count creatures living in each of the 5 habitat depth zones:
    const shallowCount = roster
      .filter((s) => s.minDepthMeters <= 15 && s.maxDepthMeters <= 45)
      .reduce((sum, s) => sum + s.count, 0);
    const upperMidCount = roster
      .filter((s) => s.minDepthMeters >= 35 && s.maxDepthMeters <= 98)
      .reduce((sum, s) => sum + s.count, 0);
    const midCount = roster
      .filter((s) => s.minDepthMeters >= 88 && s.maxDepthMeters <= 170)
      .reduce((sum, s) => sum + s.count, 0);
    const deepCount = roster
      .filter((s) => s.minDepthMeters >= 160 && s.maxDepthMeters <= 245)
      .reduce((sum, s) => sum + s.count, 0);
    const abyssalCount = roster
      .filter((s) => s.minDepthMeters >= 235 && s.maxDepthMeters >= 295)
      .reduce((sum, s) => sum + s.count, 0);

    assert.equal(shallowCount >= 3, true, `${reg} shallow zone (4~42m) should stay populated at 50% scale`);
    assert.equal(upperMidCount >= 3, true, `${reg} upper-mid zone (38~95m) should stay populated at 50% scale`);
    assert.equal(midCount >= 3, true, `${reg} mid zone (90~168m) should stay populated at 50% scale`);
    assert.equal(deepCount >= 2, true, `${reg} deep zone (162~242m) should stay populated at 50% scale`);
    assert.equal(abyssalCount >= 3, true, `${reg} abyssal zone (235~312m) should stay populated at 50% scale`);
  }

  // Swimming horizontally into another region's X coordinate (e.g. diverX = 320 in Arctic X range while in coral_trench) MUST NOT change the ocean region!
  const swimAcrossBoundary = stepBoatVoyageAndAutoBoard({
    isAboardBoat: false,
    hasLeftInitialBoatZone: true,
    boardCooldownSec: 0,
    boatX: 1000,
    diverX: 320, // Arctic X coordinate, but player is swimming underwater!
    diverY: 600,
    surfaceY: 120,
    worldWidth: 2200,
    moveX: -1,
    moveY: 0,
    dt: 0.1,
    currentRegion: 'coral_trench',
  });
  assert.equal(swimAcrossBoundary.isAboardBoat, false);
  assert.equal(swimAcrossBoundary.regionId, 'coral_trench');
  assert.equal(swimAcrossBoundary.regionChanged, false);
});

// 39. Natural Rival Brawls (천적 물고기 싸움 & 몰래 지나가기) & Whale Poop / Ambergris (고래똥 출현 및 획득)
test('39. areSpeciesNaturalRivals, canDiverSneakPastCreature, isWhaleSpecies, stepWhalePoopTimer, and resolveWhalePoopCollectOutcome work accurately', () => {
  // Natural rival checks
  assert.equal(areSpeciesNaturalRivals('sperm_whale', 'giant_squid'), true);
  assert.equal(areSpeciesNaturalRivals('orca_whale', 'great_white_shark'), true);
  assert.equal(areSpeciesNaturalRivals('swordfish', 'mako_shark'), true);
  assert.equal(areSpeciesNaturalRivals('white_tip_reef_shark', 'barracuda'), true);
  // Same species or friendly species do not fight each other
  assert.equal(areSpeciesNaturalRivals('barracuda', 'barracuda'), false);
  assert.equal(areSpeciesNaturalRivals('clownfish', 'blue_tang'), false);

  // Diver sneak-past check: only true when rivalTargetUid is set (> 0) and rivalBrawlTimer > 0
  assert.equal(
    canDiverSneakPastCreature({ rivalTargetUid: 123, rivalBrawlTimer: 3.2 }),
    true
  );
  assert.equal(
    canDiverSneakPastCreature({ rivalTargetUid: null, rivalBrawlTimer: 3.2 }),
    false
  );
  assert.equal(
    canDiverSneakPastCreature({ rivalTargetUid: 123, rivalBrawlTimer: 0 }),
    false
  );

  // Whale species check
  assert.equal(isWhaleSpecies('sperm_whale'), true);
  assert.equal(isWhaleSpecies('blue_whale'), true);
  assert.equal(isWhaleSpecies('humpback_whale'), true);
  assert.equal(isWhaleSpecies('gray_whale'), true);
  assert.equal(isWhaleSpecies('bowhead_whale'), true);
  assert.equal(isWhaleSpecies('minke_whale'), true);
  assert.equal(isWhaleSpecies('great_white_shark'), false);

  // Whale poop timer step
  const stepNotReady = stepWhalePoopTimer(5.0, 1.5, 14.0);
  assert.equal(stepNotReady.shouldSpawnPoop, false);
  assert.equal(Math.abs(stepNotReady.nextTimerSec - 3.5) < 1e-6, true);

  const stepReady = stepWhalePoopTimer(0.4, 0.6, 14.0);
  assert.equal(stepReady.shouldSpawnPoop, true);
  assert.equal(stepReady.nextTimerSec, 14.0);

  // Whale poop / ambergris collection reward
  const poopOutcome = resolveWhalePoopCollectOutcome(80, '향유고래');
  assert.equal(poopOutcome.goldEarned >= 240, true);
  assert.equal(poopOutcome.oxygenBonus, 38);
  assert.equal(poopOutcome.titleKo.includes('고래똥'), true);
});

// 40. South Africa, North Africa Land Rifle Hunting & Space Base Airplane Bird Hunting + Rocket Mars Alien Encounter
test('40. South Africa and North Africa spawn exclusively land animals with rifle hunting, and Space Base supports Airplane bird hunting and Rocket Mars voyage with Alien encounter', () => {
  assert.equal(isAfricanLandRegion('south_africa'), true);
  assert.equal(isAfricanLandRegion('north_africa'), true);
  assert.equal(isAfricanLandRegion('coral_trench'), false);
  assert.equal(isSpaceBaseRegion('space_base'), true);
  assert.equal(isSpaceBaseRegion('south_africa'), false);

  // South Africa native land animals (Lion, Elephant, Zebra, Giraffe, Rhino, Cheetah)
  const saIds = new Set(getRegionalEcosystemSpawnerRoster('south_africa').map((s) => s.speciesId));
  assert.equal(saIds.has('african_lion'), true);
  assert.equal(saIds.has('african_elephant'), true);
  assert.equal(saIds.has('savanna_zebra'), true);
  assert.equal(saIds.has('reticulated_giraffe'), true);
  assert.equal(saIds.has('white_rhino'), true);
  assert.equal(saIds.has('spotted_cheetah'), true);
  assert.equal(saIds.has('clownfish'), false);

  // North Africa native desert land animals (Camel, Fennec Fox, Scorpion, Cobra, Oryx, Ostrich)
  const naIds = new Set(getRegionalEcosystemSpawnerRoster('north_africa').map((s) => s.speciesId));
  assert.equal(naIds.has('dromedary_camel'), true);
  assert.equal(naIds.has('fennec_fox'), true);
  assert.equal(naIds.has('emperor_scorpion'), true);
  assert.equal(naIds.has('egyptian_cobra'), true);
  assert.equal(naIds.has('scimitar_oryx'), true);
  assert.equal(naIds.has('desert_ostrich'), true);
  assert.equal(naIds.has('polar_bear'), false);

  // Space Base native avian birds (Golden Eagle, Peregrine Falcon, Flamingo, Albatross, Pelican, Condor)
  const sbIds = new Set(getRegionalEcosystemSpawnerRoster('space_base').map((s) => s.speciesId));
  assert.equal(sbIds.has('golden_eagle'), true);
  assert.equal(sbIds.has('peregrine_falcon'), true);
  assert.equal(sbIds.has('greater_flamingo'), true);
  assert.equal(sbIds.has('wandering_albatross'), true);
  assert.equal(sbIds.has('pelican_sky'), true);
  assert.equal(sbIds.has('condor_vulture'), true);

  // Weapon labels switch to Rifle in Africa, Airplane Cannon in Airplane Mode, and Rocket Booster/Laser on Rocket
  assert.equal(
    getRegionalWeaponLabel('south_africa', 'none', 'harpoon').buttonLabelKo.includes('사냥총'),
    true
  );
  assert.equal(
    getRegionalWeaponLabel('space_base', 'airplane', 'harpoon').buttonLabelKo.includes('기관포'),
    true
  );
  assert.equal(
    getRegionalWeaponLabel('space_base', 'rocket', 'harpoon').buttonLabelKo.includes('로켓'),
    true
  );

  // Step Rocket Space Voyage from Earth Launch -> Atmosphere Break -> Moon Flyby -> Planetary Cruise -> Mars Arrival & Alien Encounter
  let rocket = createInitialSpaceRocketState();
  rocket = { ...rocket, active: true, stage: 'earth_launch' };
  assert.equal(rocket.stage, 'earth_launch');

  // Step until altitude >= 210 km -> atmosphere_break
  for (let i = 0; i < 5; i++) rocket = stepSpaceRocketVoyage(rocket, 0.2, false);
  assert.equal(rocket.stage, 'atmosphere_break');

  // Step until altitude >= 440 km -> moon_flyby
  for (let i = 0; i < 5; i++) rocket = stepSpaceRocketVoyage(rocket, 0.2, false);
  assert.equal(rocket.stage, 'moon_flyby');
  assert.equal(rocket.stageTitleKo.includes('달'), true);

  // Step until altitude >= 680 km -> planetary_cruise
  for (let i = 0; i < 5; i++) rocket = stepSpaceRocketVoyage(rocket, 0.2, false);
  assert.equal(rocket.stage, 'planetary_cruise');

  // Step until altitude >= 980 km -> mars_arrival & alienEncountered
  for (let i = 0; i < 8; i++) rocket = stepSpaceRocketVoyage(rocket, 0.2, false);
  assert.equal(rocket.stage, 'mars_arrival');
  assert.equal(rocket.marsArrived, true);
  assert.equal(rocket.alienEncountered, true);
  assert.equal(Boolean(rocket.alienGreetingKo?.includes('외계인')), true);
});

// 41. Terrestrial Ground Hunting in Africa vs Airborne Sky Hunting in Space Base vs Underwater Ocean Diving
test('41. Africa uses terrestrial ground domain (no underwater O2 drain), Space Base uses airborne sky domain above runway with 100% birds on Earth and Mars aliens on Mars', () => {
  assert.equal(getRegionEnvironmentDomain('south_africa'), 'land');
  assert.equal(getRegionEnvironmentDomain('north_africa'), 'land');
  assert.equal(getRegionEnvironmentDomain('space_base'), 'sky');
  assert.equal(getRegionEnvironmentDomain('coral_trench'), 'ocean');
  assert.equal(getRegionEnvironmentDomain('arctic'), 'ocean');

  // Africa Ground playfield stays strictly below LAND_HORIZON_Y on walkable plains
  const landBounds = getRegionPlayfieldBounds('south_africa', 120, 4640);
  assert.equal(landBounds.domain, 'land');
  assert.equal(landBounds.minPlayerY > LAND_HORIZON_Y, true);
  assert.equal(landBounds.defaultSpawnY > LAND_HORIZON_Y, true);

  // Space Base Sky playfield stays strictly ABOVE SKY_RUNWAY_GROUND_Y in open sky
  const skyBounds = getRegionPlayfieldBounds('space_base', 120, 4640);
  assert.equal(skyBounds.domain, 'sky');
  assert.equal(skyBounds.maxPlayerY < SKY_RUNWAY_GROUND_Y, true);
  assert.equal(skyBounds.defaultSpawnY < SKY_RUNWAY_GROUND_Y, true);

  // Space Base Earth sky spawns 100% avian birds (mars_alien reserved for Mars surface!)
  const earthSkyIds = new Set(
    getRegionalEcosystemSpawnerRoster('space_base').map((s) => s.speciesId)
  );
  assert.equal(earthSkyIds.has('mars_alien'), false);
  assert.equal(earthSkyIds.has('golden_eagle'), true);
  const marsRoster = getMarsAlienEncounterRoster();
  assert.equal(marsRoster.every((s) => s.speciesId === 'mars_alien'), true);

  // Sky vertical bands invert altitude: apex raptors (240..308) soar HIGHER (smaller Y) than low-altitude birds (8..45)
  const lowBirdBand = computeCreatureVerticalBandPx('space_base', 8, 45);
  const highEagleBand = computeCreatureVerticalBandPx('space_base', 240, 308);
  assert.equal(highEagleBand.minY < lowBirdBand.minY, true);
  assert.equal(lowBirdBand.maxY < SKY_RUNWAY_GROUND_Y, true);

  // HUD readouts: Africa shows HP & 지상/사막 without water O2 drain; Space Base shows 기체 & 상공 Xm
  const initRocket = createInitialSpaceRocketState();
  const saHud = computeRegionHudReadout({
    regionId: 'south_africa',
    playerY: 520,
    surfaceY: 120,
    fishingBobberActive: false,
    fishingBobberDepthMeters: 0,
    spaceVehicleMode: 'none',
    rocketState: initRocket,
  });
  assert.equal(saHud.gaugePrefix, 'HP');
  assert.equal(saHud.drainsOxygenByDepth, false);
  assert.equal(saHud.locationBadgeText.startsWith('지상 '), true);

  const skyHud = computeRegionHudReadout({
    regionId: 'space_base',
    playerY: 920,
    surfaceY: 120,
    fishingBobberActive: false,
    fishingBobberDepthMeters: 0,
    spaceVehicleMode: 'airplane',
    rocketState: initRocket,
  });
  assert.equal(skyHud.gaugePrefix, '기체');
  assert.equal(skyHud.drainsOxygenByDepth, false);
  assert.equal(skyHud.locationBadgeText.startsWith('상공 '), true);
});

// 42. Laws of Nature Wildlife Ecosystem (Fighting, Courtship/Love, Predation/Eating, Juvenile Growth) & Wild Animal Protagonist Attacks
test('42. Animals fight rivals, court mates to birth juveniles, hunt and eat natural prey in the food chain, and attack the protagonist across ocean, land, and sky', () => {
  // Trophic food chain roles
  assert.equal(getSpeciesTrophicRole('african_lion'), 'apex_predator');
  assert.equal(getSpeciesTrophicRole('golden_eagle'), 'apex_predator');
  assert.equal(getSpeciesTrophicRole('great_white_shark'), 'apex_predator');
  assert.equal(getSpeciesTrophicRole('white_rhino'), 'mesopredator');
  assert.equal(getSpeciesTrophicRole('savanna_zebra'), 'herbivore_prey');
  assert.equal(getSpeciesTrophicRole('clownfish'), 'herbivore_prey');
  assert.equal(getSpeciesTrophicRole('greater_flamingo'), 'herbivore_prey');

  // Predation rules: predators eat smaller natural prey, never cannibalize same species, and do not swallow armored titans
  assert.equal(canPredatorEatPrey('african_lion', 'savanna_zebra'), true);
  assert.equal(canPredatorEatPrey('african_lion', 'reticulated_giraffe'), true);
  assert.equal(canPredatorEatPrey('african_lion', 'african_lion'), false);
  assert.equal(canPredatorEatPrey('african_lion', 'african_elephant'), false);
  assert.equal(canPredatorEatPrey('white_rhino', 'savanna_zebra'), false);
  assert.equal(canPredatorEatPrey('egyptian_cobra', 'fennec_fox'), true);
  assert.equal(canPredatorEatPrey('great_white_shark', 'clownfish'), true);
  assert.equal(canPredatorEatPrey('golden_eagle', 'greater_flamingo'), true);
  assert.equal(canPredatorEatPrey('savanna_zebra', 'african_lion'), false);

  // Love / courtship rules: same-species adults mate until ECOSYSTEM_MAX_POPULATION
  assert.equal(
    canSpeciesMateInLove({
      speciesAId: 'savanna_zebra',
      speciesBId: 'savanna_zebra',
      isAJuvenile: false,
      isBJuvenile: false,
      currentPopulation: 24,
    }),
    true
  );
  assert.equal(
    canSpeciesMateInLove({
      speciesAId: 'savanna_zebra',
      speciesBId: 'savanna_zebra',
      isAJuvenile: true,
      isBJuvenile: false,
      currentPopulation: 24,
    }),
    false
  );
  assert.equal(
    canSpeciesMateInLove({
      speciesAId: 'savanna_zebra',
      speciesBId: 'savanna_zebra',
      currentPopulation: ECOSYSTEM_MAX_POPULATION,
    }),
    false
  );

  // Natural encounter classification: Love, Predation, Fleeing, and Territorial Fighting
  assert.equal(
    classifyNaturalEncounter({
      actorId: 'african_lion',
      otherId: 'african_lion',
      actorReadyForLove: true,
      otherReadyForLove: true,
    }),
    'courting_love'
  );
  assert.equal(
    classifyNaturalEncounter({
      actorId: 'african_lion',
      otherId: 'savanna_zebra',
      actorHungry: true,
    }),
    'hunting_prey'
  );
  assert.equal(
    classifyNaturalEncounter({
      actorId: 'savanna_zebra',
      otherId: 'african_lion',
    }),
    'fleeing_predator'
  );
  assert.equal(
    classifyNaturalEncounter({
      actorId: 'african_lion',
      otherId: 'white_rhino',
      actorHungry: true,
    }),
    'fighting'
  );

  // Predation bite & devour outcome heals predator and grows its body scale
  const bite1 = resolvePredationBiteOutcome({
    predatorMaxHp: 120,
    predatorHp: 80,
    predatorGrowthScale: 1.0,
    preyMaxHp: 40,
    preyHp: 40,
  });
  assert.equal(bite1.preyDevoured, false);
  assert.equal(bite1.nextPreyHp > 0 && bite1.nextPreyHp < 40, true);

  const bite2 = resolvePredationBiteOutcome({
    predatorMaxHp: 120,
    predatorHp: 80,
    predatorGrowthScale: 1.0,
    preyMaxHp: 40,
    preyHp: bite1.nextPreyHp,
  });
  assert.equal(bite2.nextPreyHp <= 2 || bite2.preyDevoured, true);
  const devour = resolvePredationBiteOutcome({
    predatorMaxHp: 120,
    predatorHp: 80,
    predatorGrowthScale: 1.0,
    preyMaxHp: 40,
    preyHp: 10,
  });
  assert.equal(devour.preyDevoured, true);
  assert.equal(devour.nextPredatorHp > 80, true);
  assert.equal(devour.nextPredatorGrowthScale > 1.0, true);

  // Juvenile growth matures cleanly to 1.0 adult
  const stepBaby = stepJuvenileGrowth(0.58, true, 2.0);
  assert.equal(stepBaby.isJuvenile, true);
  assert.equal(stepBaby.growthScale > 0.58 && stepBaby.growthScale < 1.0, true);
  const stepAdult = stepJuvenileGrowth(0.95, true, 3.0);
  assert.equal(stepAdult.isJuvenile, false);
  assert.equal(stepAdult.justMatured, true);
  assert.equal(stepAdult.growthScale, 1.0);

  // Protagonist attacks across all domains (Africa land predators, Arctic polar bear, Space Base raptors, Ocean sharks)
  assert.equal(getSpeciesAggressionProfile('african_lion').attacksUnprovoked, true);
  assert.equal(getSpeciesAggressionProfile('spotted_cheetah').attacksUnprovoked, true);
  assert.equal(getSpeciesAggressionProfile('egyptian_cobra').attacksUnprovoked, true);
  assert.equal(getSpeciesAggressionProfile('white_rhino').attacksUnprovoked, true);
  assert.equal(getSpeciesAggressionProfile('african_elephant').attacksUnprovoked, true);
  assert.equal(getSpeciesAggressionProfile('emperor_scorpion').attacksUnprovoked, true);
  assert.equal(getSpeciesAggressionProfile('polar_bear').attacksUnprovoked, true);
  assert.equal(getSpeciesAggressionProfile('golden_eagle').attacksUnprovoked, true);
  assert.equal(getSpeciesAggressionProfile('peregrine_falcon').attacksUnprovoked, true);
  assert.equal(getSpeciesSignatureAttack('african_lion').attackLabelKo.includes('사자'), true);
  assert.equal(getSpeciesSignatureAttack('white_rhino').attackLabelKo.includes('코뿔소'), true);
  assert.equal(getSpeciesSignatureAttack('golden_eagle').attackLabelKo.includes('맹금류'), true);
});

// 43. 50% Flora & Fauna Reduction across Sky, Land, and Sea
test('43. Sky, Land, and Sea flora and fauna counts are reduced by 50%', () => {
  assert.equal(ECOSYSTEM_MAX_POPULATION, 32);
  const flora = getRegionalFloraRoster('coral_trench', 120);
  assert.equal(flora.corals.length, 9);
  assert.equal(flora.kelps.length, 8);

  for (const reg of ['arctic', 'coral_trench', 'south_africa', 'north_africa', 'space_base'] as const) {
    const count = getRegionalEcosystemSpawnerRoster(reg).reduce((sum, s) => sum + s.count, 0);
    assert.equal(count >= 20 && count <= 31, true, `${reg} count=${count} should be ~50% (20..31)`);
  }
});

// 44. Horizontal Sea & Land Zone Transitions + Mountain, Arctic Land, Antarctic Land Biomes
test('44. Moving left/right in Sea changes ocean zones and moving left/right on Land changes Savanna, Sahara, Mountain, Arctic Land, and Antarctic Land', () => {
  assert.deepEqual(EARTH_LAND_ZONE_ORDER, [
    'arctic_land',
    'mountain_zone',
    'south_africa',
    'north_africa',
    'antarctic_land',
  ]);
  assert.equal(Boolean(EARTH_LAND_ZONES.mountain_zone), true);
  assert.equal(Boolean(EARTH_LAND_ZONES.arctic_land), true);
  assert.equal(Boolean(EARTH_LAND_ZONES.antarctic_land), true);

  // Sea right boundary transition: coral_trench -> hawaii
  const seaRight = stepHorizontalZoneTransition({
    orderedZones: EARTH_SEA_ZONE_ORDER,
    currentZone: 'coral_trench',
    playerX: 1940,
    moveX: 1,
    worldWidth: 2000,
  });
  assert.equal(seaRight.zoneChanged, true);
  assert.equal(seaRight.nextZone, 'hawaii');
  assert.equal(seaRight.nextPlayerX < 300, true);

  // Land left boundary transition: south_africa -> mountain_zone -> arctic_land
  const landLeft1 = stepHorizontalZoneTransition({
    orderedZones: EARTH_LAND_ZONE_ORDER,
    currentZone: 'south_africa',
    playerX: 60,
    moveX: -1,
    worldWidth: 2000,
  });
  assert.equal(landLeft1.zoneChanged, true);
  assert.equal(landLeft1.nextZone, 'mountain_zone');
  assert.equal(landLeft1.nextPlayerX > 1700, true);

  // Mountain, Arctic Land, Antarctic Land spawn native terrestrial wildlife
  const mtnIds = new Set(
    getPlanetDomainEcosystemRoster({
      planetId: 'earth',
      domain: 'land',
      earthLandZone: 'mountain_zone',
    }).map((s) => s.speciesId)
  );
  assert.equal(mtnIds.has('baekdusan_tiger'), true);
  assert.equal(mtnIds.has('hallasan_boar'), true);
  assert.equal(mtnIds.has('alpine_ibex'), true);

  const arcticLandIds = new Set(
    getPlanetDomainEcosystemRoster({
      planetId: 'earth',
      domain: 'land',
      earthLandZone: 'arctic_land',
    }).map((s) => s.speciesId)
  );
  assert.equal(arcticLandIds.has('polar_bear'), true);
  assert.equal(arcticLandIds.has('arctic_fox'), true);
  assert.equal(arcticLandIds.has('arctic_reindeer'), true);

  const antarcticLandIds = new Set(
    getPlanetDomainEcosystemRoster({
      planetId: 'earth',
      domain: 'land',
      earthLandZone: 'antarctic_land',
    }).map((s) => s.speciesId)
  );
  assert.equal(antarcticLandIds.has('emperor_penguin'), true);
  assert.equal(antarcticLandIds.has('antarctic_leopard_seal'), true);
});

// 45. Sky Atmosphere Layers, Breakthrough to Spaceship + Nearby Planets, Planet Entry, Landing, & Alien Planet Sea/Land/Sky
test('45. Sky vertical movement changes atmosphere layers, breakthrough transforms to Spaceship and shows planets, entering a planet enters its atmosphere, landing switches to Land, and Alien Planets keep planet context on Sea/Land/Sky with alien wildlife', () => {
  assert.equal(resolveAtmosphereLayerByY(2600), 'troposphere');
  assert.equal(resolveAtmosphereLayerByY(1950), 'stratosphere');
  assert.equal(resolveAtmosphereLayerByY(1350), 'mesosphere');
  assert.equal(resolveAtmosphereLayerByY(800), 'outer_space');

  // 1) Breaking above SPACE_BREAKTHROUGH_Y switches craft to 'spaceship' and shows surrounding planets
  const brokeToSpace = stepSkyAtmosphereAndSpaceTransition({
    currentPlanetId: 'earth',
    prevAtmosphereLayer: 'mesosphere',
    prevCraftMode: 'sky_suit_or_plane',
    playerX: 1000,
    playerY: SPACE_BREAKTHROUGH_Y - 40,
    moveY: -1,
    planetEntryCooldownSec: 0,
    dt: 0.1,
  });
  assert.equal(brokeToSpace.nextAtmosphereLayer, 'outer_space');
  assert.equal(brokeToSpace.nextCraftMode, 'spaceship');
  assert.equal(brokeToSpace.showSurroundingPlanets, true);
  assert.equal(brokeToSpace.justBrokeAtmosphereToSpace, true);
  assert.equal(PLANET_CATALOG.length >= 4, true);

  // 2) Flying spaceship into Aquaris enters Aquaris's atmosphere ('sky')
  const aquaris = PLANET_CATALOG.find((p) => p.id === 'aquaris')!;
  const enteredAquaris = stepSkyAtmosphereAndSpaceTransition({
    currentPlanetId: 'earth',
    prevAtmosphereLayer: 'outer_space',
    prevCraftMode: 'spaceship',
    playerX: aquaris.spaceX,
    playerY: aquaris.spaceY,
    moveY: 0,
    planetEntryCooldownSec: 0,
    dt: 0.1,
  });
  assert.equal(enteredAquaris.enteredPlanetAtmosphere, 'aquaris');
  assert.equal(enteredAquaris.nextPlanetId, 'aquaris');
  assert.equal(enteredAquaris.nextDomain, 'sky');
  assert.equal(enteredAquaris.nextCraftMode, 'sky_suit_or_plane');

  // 3) Descending to bottom of Aquaris atmosphere lands on Aquaris Land
  const landedAquaris = stepSkyAtmosphereAndSpaceTransition({
    currentPlanetId: 'aquaris',
    prevAtmosphereLayer: 'troposphere',
    prevCraftMode: 'sky_suit_or_plane',
    playerX: 1000,
    playerY: SKY_LANDING_TRIGGER_Y + 10,
    moveY: 1,
    planetEntryCooldownSec: 0,
    dt: 0.1,
  });
  assert.equal(landedAquaris.landedOnGround, true);
  assert.equal(landedAquaris.nextDomain, 'land');
  assert.equal(landedAquaris.nextPlanetId, 'aquaris');

  // 4) Pressing Sea / Land / Sky icons on an alien planet moves within THAT alien planet and spawns Alien Sea / Land / Sky creatures
  const toAlienSea = switchDomainOnPlanet({
    currentPlanetId: 'aquaris',
    currentDomain: 'land',
    targetDomain: 'ocean',
  });
  assert.equal(toAlienSea.planetId, 'aquaris');
  assert.equal(toAlienSea.domain, 'ocean');

  const toAlienLand = switchDomainOnPlanet({
    currentPlanetId: 'aquaris',
    currentDomain: 'sky',
    targetDomain: 'land',
  });
  assert.equal(toAlienLand.planetId, 'aquaris');
  assert.equal(toAlienLand.domain, 'land');
  assert.equal(toAlienLand.justLanded, true);

  const alienSeaIds = new Set(
    getPlanetDomainEcosystemRoster({ planetId: 'aquaris', domain: 'ocean' }).map((s) => s.speciesId)
  );
  const alienLandIds = new Set(
    getPlanetDomainEcosystemRoster({ planetId: 'aquaris', domain: 'land' }).map((s) => s.speciesId)
  );
  const alienSkyIds = new Set(
    getPlanetDomainEcosystemRoster({ planetId: 'aquaris', domain: 'sky' }).map((s) => s.speciesId)
  );
  assert.equal(alienSeaIds.has('alien_abyss_leviathan'), true);
  assert.equal(alienSeaIds.has('alien_plasma_jelly'), true);
  assert.equal(alienLandIds.has('alien_crawler_beast'), true);
  assert.equal(alienLandIds.has('alien_spore_stag'), true);
  assert.equal(alienSkyIds.has('alien_sky_manta'), true);
  assert.equal(alienSkyIds.has('alien_void_phoenix'), true);
});

// 46. Fishing Bobber 20s Max Descent + 10s Mandatory Forced Ascent
test('46. Boat fishing bobber can only descend for 20 seconds, then forcibly ascends for 10 seconds while blocking manual cancel', () => {
  assert.equal(FISHING_BOBBER_MAX_DESCEND_SEC, 20);
  assert.equal(FISHING_BOBBER_FORCED_ASCENT_SEC, 10);

  let bobber: BoatFishingBobberState = {
    active: true,
    x: 1000,
    y: 150,
    vx: 0,
    vy: 165,
    depthMeters: 2,
    biteCooldownSec: 0,
    lastHookedSpeciesNameKo: null,
    phase: 'descending',
    descendRemainingSec: 20,
    forcedAscentRemainingSec: 0,
  };

  // Step 10 seconds (50 * 0.2s): still descending, ~10s remaining
  for (let i = 0; i < 50; i++) {
    bobber = stepBoatFishingBobber({
      prevState: bobber,
      isAboardBoat: true,
      boatX: 1000,
      surfaceY: 120,
      worldWidth: 2000,
      worldHeight: 4640,
      inputX: 0,
      inputY: 1,
      dt: 0.2,
    });
  }
  assert.equal(bobber.phase, 'descending');
  assert.equal(Math.abs((bobber.descendRemainingSec ?? 0) - 10) < 0.25, true);
  assert.equal(canPlayerCancelFishingBobber(bobber), true);

  // Step another 10.2 seconds (51 * 0.2s): crosses 20s limit -> enters forced_ascending for 10s!
  for (let i = 0; i < 51; i++) {
    bobber = stepBoatFishingBobber({
      prevState: bobber,
      isAboardBoat: true,
      boatX: 1000,
      surfaceY: 120,
      worldWidth: 2000,
      worldHeight: 4640,
      inputX: 0,
      inputY: 1, // Even holding DOWN, bobber is forced upward!
      dt: 0.2,
    });
  }
  assert.equal(bobber.active, true);
  assert.equal(bobber.phase, 'forced_ascending');
  assert.equal(canPlayerCancelFishingBobber(bobber), false);
  const yAtForcedStart = bobber.y;

  // Step 5 seconds into forced ascent: bobber rises despite holding DOWN (`inputY: 1`)
  for (let i = 0; i < 25; i++) {
    bobber = stepBoatFishingBobber({
      prevState: bobber,
      isAboardBoat: true,
      boatX: 1000,
      surfaceY: 120,
      worldWidth: 2000,
      worldHeight: 4640,
      inputX: 0,
      inputY: 1,
      dt: 0.2,
    });
  }
  assert.equal(bobber.phase, 'forced_ascending');
  assert.equal(bobber.y < yAtForcedStart, true);

  // Step remaining 5.2 seconds: finishes 10s forced ascent and deactivates cleanly back on boat
  for (let i = 0; i < 26; i++) {
    bobber = stepBoatFishingBobber({
      prevState: bobber,
      isAboardBoat: true,
      boatX: 1000,
      surfaceY: 120,
      worldWidth: 2000,
      worldHeight: 4640,
      inputX: 0,
      inputY: 1,
      dt: 0.2,
    });
  }
  assert.equal(bobber.active, false);
  assert.equal(bobber.phase, 'idle');
});

// 47. Colossal Giant Squid & Whales + Monster Fish & Extraordinary Wonder Creatures
test('47. Giant Squid and all Whales are much larger (colossal radii) and 8 new Monster Fish & Extraordinary Creatures exist and spawn across ocean zones', () => {
  const getRadius = (id: string) => {
    const sp = FISH_CATALOG.find((f) => f.id === id);
    assert.ok(sp, `Missing species ${id}`);
    return sp.radius;
  };

  // Colossal Giant Squid & Whales (significantly larger than regular fish ~16-36px)
  assert.equal(getRadius('giant_squid') >= 88, true, 'Giant Squid should be colossal (>=88)');
  assert.equal(getRadius('blue_whale') >= 100, true, 'Blue Whale should be colossal (>=100)');
  assert.equal(getRadius('sperm_whale') >= 90, true, 'Sperm Whale should be colossal (>=90)');
  assert.equal(getRadius('humpback_whale') >= 90, true, 'Humpback Whale should be colossal (>=90)');
  assert.equal(getRadius('bowhead_whale') >= 85, true, 'Bowhead Whale should be colossal (>=85)');
  assert.equal(getRadius('gray_whale') >= 80, true, 'Gray Whale should be colossal (>=80)');
  assert.equal(getRadius('whale_shark') >= 74, true, 'Whale Shark should be colossal (>=74)');
  assert.equal(getRadius('orca_whale') >= 70, true, 'Orca Whale should be colossal (>=70)');
  assert.equal(getRadius('minke_whale') >= 64, true, 'Minke Whale should be colossal (>=64)');
  assert.equal(getRadius('narwhal_whale') >= 60, true, 'Narwhal should be colossal (>=60)');
  assert.equal(getRadius('beluga_whale') >= 60, true, 'Beluga Whale should be colossal (>=60)');

  // 4 Monster Fish + 4 Extraordinary Wonder Creatures
  const newSpeciesIds = [
    'abyssal_gulper_eel',
    'dunkleosteus_monster',
    'fangtooth_viperfish',
    'volcanic_hydra_fish',
    'leafy_seadragon',
    'barreleye_ghostfish',
    'sea_angel_clione',
    'vampire_phantom_squid',
  ] as const;

  for (const id of newSpeciesIds) {
    const sp = FISH_CATALOG.find((f) => f.id === id);
    assert.ok(sp, `New species ${id} must exist in FISH_CATALOG`);
    assert.equal(sp.nameKo.length > 0, true);
    assert.equal(sp.specimenNoteKo.length > 0, true);
  }

  // Monster fish signature attacks & aggression
  assert.equal(getSpeciesAggressionProfile('dunkleosteus_monster').attacksUnprovoked, true);
  assert.equal(getSpeciesAggressionProfile('abyssal_gulper_eel').attacksUnprovoked, true);
  assert.equal(getSpeciesAggressionProfile('volcanic_hydra_fish').attacksUnprovoked, true);
  assert.equal(getSpeciesSignatureAttack('vampire_phantom_squid').kind, 'squid_ink_blast');
  assert.equal(getSpeciesSignatureAttack('volcanic_hydra_fish').kind, 'whale_body_slam');
  assert.equal(areSpeciesNaturalRivals('dunkleosteus_monster', 'sperm_whale'), true);

  // Emerald Trench spawns all 8 new species + colossal whales + giant squid within 50% population cap
  const coralTrenchRoster = getRegionalEcosystemSpawnerRoster('coral_trench');
  const coralTrenchIds = new Set(coralTrenchRoster.map((s) => s.speciesId));
  for (const id of newSpeciesIds) {
    assert.equal(coralTrenchIds.has(id), true, `coral_trench should spawn ${id}`);
  }
  assert.equal(coralTrenchIds.has('giant_squid'), true);
  assert.equal(coralTrenchIds.has('sperm_whale'), true);
  assert.equal(coralTrenchIds.has('minke_whale'), true);
});

// 48. Weapon Crate & 6-Tier Weapon Upgrade System (무기상자 획득 시 무기 업그레이드)
test('48. WEAPON_UPGRADE_TIERS scales damage/range/speed/visuals across Lv.1~Lv.6 and resolveWeaponCratePickup upgrades weapon or grants MAX overcharge', () => {
  assert.equal(MAX_WEAPON_UPGRADE_LEVEL, 6);
  assert.equal(WEAPON_UPGRADE_TIERS.length, MAX_WEAPON_UPGRADE_LEVEL);

  for (let lv = 2; lv <= MAX_WEAPON_UPGRADE_LEVEL; lv++) {
    const prev = getWeaponUpgradeTier(lv - 1);
    const curr = getWeaponUpgradeTier(lv);
    assert.equal(curr.level, lv);
    assert.equal(curr.damageMultiplier > prev.damageMultiplier, true, `Lv.${lv} damage must increase`);
    assert.equal(curr.rangeMultiplier > prev.rangeMultiplier, true, `Lv.${lv} range must increase`);
    assert.equal(curr.speedMultiplier > prev.speedMultiplier, true, `Lv.${lv} speed must increase`);
    assert.equal(curr.projectileScale > prev.projectileScale, true, `Lv.${lv} scale must increase`);
    assert.equal(curr.nameKo.length > 0, true);
    assert.equal(curr.landNameKo.length > 0, true);
    assert.equal(curr.skyNameKo.length > 0, true);
  }

  // Clamping out-of-range levels
  assert.equal(getWeaponUpgradeTier(0).level, 1);
  assert.equal(getWeaponUpgradeTier(99).level, MAX_WEAPON_UPGRADE_LEVEL);

  // Sequential crate pickups upgrade Lv.1 -> Lv.2 -> ... -> Lv.6
  let curLevel = 1;
  for (let step = 1; step < MAX_WEAPON_UPGRADE_LEVEL; step++) {
    const pickup = resolveWeaponCratePickup(curLevel, 'ocean');
    assert.equal(pickup.upgraded, true);
    assert.equal(pickup.prevLevel, curLevel);
    assert.equal(pickup.nextLevel, curLevel + 1);
    assert.equal(pickup.ammoBonus, 3);
    assert.equal(pickup.bonusGold, 0);
    assert.equal(pickup.headlineKo.includes(`Lv.${curLevel + 1}`), true);
    assert.equal(pickup.headlineKo.includes(pickup.tierSpec.nameKo), true);
    assert.equal(pickup.detailKo.includes('공격력'), true);
    curLevel = pickup.nextLevel;
  }
  assert.equal(curLevel, MAX_WEAPON_UPGRADE_LEVEL);

  // Picking up a crate at MAX level grants overcharge ammo + gold bonus without exceeding MAX
  const maxPickup = resolveWeaponCratePickup(MAX_WEAPON_UPGRADE_LEVEL, 'ocean');
  assert.equal(maxPickup.upgraded, false);
  assert.equal(maxPickup.nextLevel, MAX_WEAPON_UPGRADE_LEVEL);
  assert.equal(maxPickup.ammoBonus, 5);
  assert.equal(maxPickup.bonusGold, 150);

  // Domain-specific weapon names on Land & Sky
  const landUpgrade = resolveWeaponCratePickup(1, 'land');
  assert.equal(landUpgrade.upgraded, true);
  assert.equal(landUpgrade.headlineKo.includes(landUpgrade.tierSpec.landNameKo), true);

  const skyUpgrade = resolveWeaponCratePickup(2, 'sky');
  assert.equal(skyUpgrade.upgraded, true);
  assert.equal(skyUpgrade.headlineKo.includes(skyUpgrade.tierSpec.skyNameKo), true);
});

// 49. Open-Source Cleanliness Check (원본 IP 흔적 제거 검증)
test('49. FISH_CATALOG and OCEAN_REGIONS contain zero third-party sushi/restaurant/Dave-the-Diver IP traces', () => {
  const forbidden = /(dave|bancho|cooksta|marinca|blue.?hole|블루홀|스시|초밥|반초|데이브|쿡스타|마린카|와사비|오마카세)/i;
  for (const sp of FISH_CATALOG) {
    assert.equal(sp.bountyGold > 0, true, `${sp.id} bountyGold must be > 0`);
    assert.equal(sp.specimenNoteKo.length > 0, true, `${sp.id} specimenNoteKo must be non-empty`);
    assert.equal(forbidden.test(sp.nameKo), false, `Forbidden IP term in ${sp.id}.nameKo`);
    assert.equal(forbidden.test(sp.nameEn), false, `Forbidden IP term in ${sp.id}.nameEn`);
    assert.equal(forbidden.test(sp.specimenNoteKo), false, `Forbidden IP term in ${sp.id}.specimenNoteKo: ${sp.specimenNoteKo}`);
  }
  for (const reg of OCEAN_REGIONS) {
    assert.equal(forbidden.test(reg.id), false, `Forbidden IP term in region id ${reg.id}`);
    assert.equal(forbidden.test(reg.nameKo), false, `Forbidden IP term in region nameKo ${reg.nameKo}`);
    assert.equal(forbidden.test(reg.shortNameKo), false, `Forbidden IP term in region shortNameKo ${reg.shortNameKo}`);
  }
});
