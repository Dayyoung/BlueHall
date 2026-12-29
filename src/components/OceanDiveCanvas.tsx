import React, { useEffect, useRef, useState } from 'react';
import {
  Language,
  getLocalizedEarthSeaZone,
  getLocalizedPlanetName,
  getLocalizedWeaponTierName,
  getTranslations,
} from '../game/i18n';
import {
  drawDetailedFishSprite,
  drawDiverSprite,
  drawFloraGrimaceFace,
  drawSafariHunterSprite,
  drawSkyAirplaneSprite,
  drawSpaceshipSprite,
} from '../game/pixelArt';
import { preloadCreatureSprites } from '../game/creatureSprites';
import { SettingsHamburgerMenu } from './SettingsHamburgerMenu';
import {
  AtmosphereLayerId,
  BoatFishingBobberState,
  CULTURAL_RELIC_NAMES,
  EARTH_LAND_ZONES,
  EARTH_LAND_ZONE_ORDER,
  EARTH_SEA_ZONE_ORDER,
  ECOSYSTEM_COURTSHIP_DURATION_SEC,
  ECOSYSTEM_COURTSHIP_RANGE_PX,
  ECOSYSTEM_HUNGER_COOLDOWN_SEC,
  ECOSYSTEM_LOVE_COOLDOWN_SEC,
  ECOSYSTEM_MAX_POPULATION,
  ECOSYSTEM_PREDATION_DURATION_SEC,
  ECOSYSTEM_PREDATION_RANGE_PX,
  EarthLandZoneId,
  EarthSeaZoneId,
  FISHING_BOBBER_FORCED_ASCENT_SEC,
  FISHING_BOBBER_MAX_DESCEND_SEC,
  FISH_CATALOG,
  FishSpecies,
  FishingBobberPhase,
  GearStats,
  InventoryItem,
  LAND_HORIZON_Y,
  LAND_WORLD_HEIGHT,
  MAX_WEAPON_UPGRADE_LEVEL,
  NaturalBehaviorMode,
  OceanRegionId,
  PLANET_CATALOG,
  PlanetId,
  RIVAL_BRAWL_COOLDOWN_SEC,
  RIVAL_BRAWL_DURATION_SEC,
  RIVAL_BRAWL_ENGAGE_RANGE_PX,
  RegionEnvironmentDomain,
  RegionalCoralKind,
  SKY_EXTENDED_WORLD_HEIGHT,
  SKY_GROUND_SURFACE_Y,
  SKY_LANDING_TRIGGER_Y,
  SKY_STRATOSPHERE_TOP_Y,
  SKY_TROPOSPHERE_TOP_Y,
  SPACE_BREAKTHROUGH_Y,
  SeabedForageKind,
  SkyCraftMode,
  WEAPON_CATALOG,
  WeaponType,
  applyOxygenDamage,
  areSpeciesNaturalRivals,
  calculateDepthMeters,
  calculateOxygenDrainPerSecond,
  calculateTotalCargoWeight,
  canDiverSneakPastCreature,
  canPlayerCancelFishingBobber,
  canPredatorEatPrey,
  canSpeciesMateInLove,
  checkTriggeredDepthMilestone,
  classifyNaturalEncounter,
  computeCameraTargetPoint,
  computeCreatureVerticalBandPx,
  computeDiverKinematicPose,
  computeJoystickVectorWithCardinalAssist,
  computePhysiqueScaledMaxHp,
  computeUnifiedDiveMovement,
  getAtmosphereLayerLabelKo,
  getDepthZoneName,
  getOceanRegionProfile,
  getPickupRespawnDuration,
  getPlanetDomainEcosystemRoster,
  getPlanetProfile,
  getRegionalFloraRoster,
  getSpeciesAggressionProfile,
  getSpeciesSignatureAttack,
  getWeaponUpgradeTier,
  isWhaleSpecies,
  resolveAtmosphereLayerByY,
  resolveFishHitOutcome,
  resolveForageHarvest,
  resolvePredationBiteOutcome,
  resolveWeaponCratePickup,
  resolveWhalePoopCollectOutcome,
  rollDepthMilestoneEvent,
  selectAutoHarpoonTarget,
  stepBoatFishingBobber,
  stepBoatVoyageAndAutoBoard,
  stepDiverCrispVelocity,
  stepHorizontalZoneTransition,
  stepJuvenileGrowth,
  stepPickupRespawn,
  stepSkyAtmosphereAndSpaceTransition,
  stepWhalePoopTimer,
  switchDomainOnPlanet,
} from '../game/rules';
import { resolveSpeciesHuntDestination } from '../game/encyclopedia';
import { sound } from '../game/sound';

interface OceanDiveCanvasProps {
  appState: 'title' | 'playing' | 'paused' | 'gameover';
  day: number;
  gold: number;
  gearStats: GearStats;
  weaponLevel: number;
  inventory: InventoryItem[];
  muted: boolean;
  huntJumpRequest?: { speciesId: string; nonce: number } | null;
  onCatchFish: (speciesId: string, stars: 1 | 2 | 3) => void;
  onCollectGold: (amount: number) => void;
  onUpgradeWeapon: (nextLevel: number) => void;
  onUpdateMaxDepth: (depthMeters: number) => void;
  onOpenEncyclopedia: () => void;
  onOpenFishingMinigame?: () => void;
  onOxygenDepleted: () => void;
  onTogglePause: () => void;
  onToggleMute: () => void;
  onChangeLanguage: (next: Language) => void;
  onRestart: () => void;
  lang: Language;
}

interface ActiveFish {
  uid: number;
  species: FishSpecies;
  x: number;
  y: number;
  vx: number;
  vy: number;
  hp: number;
  maxHp: number;
  facing: 1 | -1;
  phaseOffset: number;
  hitFlashTimer: number;
  grimaceTimer: number;
  koTimer: number;
  netted: boolean;
  aiState: 'patrol' | 'windup' | 'attack' | 'cooldown';
  aiTimer: number;
  lockAngle: number;
  provoked?: boolean;
  isMilestoneRareEvent?: boolean;
  milestoneMeters?: number;
  minDepthY?: number;
  maxDepthY?: number;
  isRegionalSignature?: boolean;
  rivalTargetUid?: number | null;
  rivalBrawlTimer?: number;
  rivalBrawlCooldown?: number;
  whalePoopTimer?: number;
  natureMode?: NaturalBehaviorMode;
  naturePartnerUid?: number | null;
  natureBehaviorTimer?: number;
  natureBiteCooldown?: number;
  hungerCooldown?: number;
  loveCooldown?: number;
  growthScale?: number;
  isJuvenile?: boolean;
  isBornOffspring?: boolean;
  eatenByPredator?: boolean;
}

interface NatureCallout {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
}

interface EnemyProjectile {
  uid: number;
  kind: 'spine' | 'ink_glob';
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  life: number;
  maxLife: number;
  damage: number;
  color: string;
}

interface InkCloudHazard {
  uid: number;
  x: number;
  y: number;
  radius: number;
  life: number;
  maxLife: number;
}

interface AttackShockwave {
  x: number;
  y: number;
  kind: 'whale_slam' | 'shark_bite' | 'puffer_burst';
  angle: number;
  life: number;
  maxLife: number;
  maxRadius: number;
  color: string;
}

interface SeabedForageNode {
  uid: number;
  kind: SeabedForageKind;
  x: number;
  y: number;
  collected: boolean;
  respawnTimer: number;
  phaseOffset: number;
  relicIndex: number;
}

interface SeabedTerrace {
  x: number;
  y: number;
  width: number;
  height: number;
  biome: 'sand_shelf' | 'basalt_ledge' | 'coral_arch';
}

interface BenthicHazard {
  uid: number;
  kind: 'venom_anemone' | 'spiny_urchin_hazard' | 'fire_coral';
  x: number;
  y: number;
  radius: number;
  phase: number;
  stingDamage: number;
}

interface UnderwaterPickup {
  uid: number;
  kind:
    | 'o2_capsule'
    | 'pearl_chest'
    | 'weapon_crate'
    | 'sunken_treasure_chest'
    | 'oxygen_refill_node'
    | 'whale_poop';
  x: number;
  y: number;
  collected: boolean;
  respawnTimer: number;
  bobOffset: number;
  milestoneMeters?: number;
  goldReward?: number;
  nodeDurationTimer?: number;
  whaleNameKo?: string;
}

interface PooledParticle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const WORLD_WIDTH = 2000;
const WORLD_HEIGHT = 4640; // ~320m deep ocean across 4 stratified depth zones!
const SURFACE_Y = 120;
const MAX_PARTICLES = 240;

export const OceanDiveCanvas: React.FC<OceanDiveCanvasProps> = ({
  appState,
  day,
  gold,
  gearStats,
  weaponLevel,
  inventory,
  muted,
  lang,
  huntJumpRequest,
  onCatchFish,
  onCollectGold,
  onUpgradeWeapon,
  onUpdateMaxDepth,
  onOpenEncyclopedia,
  onOpenFishingMinigame,
  onOxygenDepleted,
  onTogglePause,
  onToggleMute,
  onChangeLanguage,
  onRestart,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const t = getTranslations(lang);

  const [selectedWeapon, setSelectedWeapon] = useState<WeaponType>('harpoon');
  const [ammoCounts, setAmmoCounts] = useState<{ net_gun: number; tranq_rifle: number }>({
    net_gun: 4,
    tranq_rifle: 5,
  });
  const [currentPlanetUI, setCurrentPlanetUI] = useState<PlanetId>('earth');
  const [activeDomainUI, setActiveDomainUI] = useState<RegionEnvironmentDomain>('ocean');
  const [zoneBadgeUI, setZoneBadgeUI] = useState<string>('🌊 블루홀');
  const [skyCraftModeUI, setSkyCraftModeUI] = useState<SkyCraftMode>('sky_suit_or_plane');
  const [isAboardBoatUI, setIsAboardBoatUI] = useState<boolean>(false);
  const [isBoatFishingUI, setIsBoatFishingUI] = useState<boolean>(false);
  const [bobberDepthUI, setBobberDepthUI] = useState<number>(0);
  const [bobberTimerUI, setBobberTimerUI] = useState<{
    phase: FishingBobberPhase;
    secLeft: number;
  }>({ phase: 'idle', secLeft: FISHING_BOBBER_MAX_DESCEND_SEC });

  // High-frequency HUD DOM refs to avoid 60Hz React setState
  const o2LabelRef = useRef<HTMLSpanElement | null>(null);
  const o2ValueRef = useRef<HTMLSpanElement | null>(null);
  const o2BarRef = useRef<HTMLDivElement | null>(null);
  const o2GhostBarRef = useRef<HTMLDivElement | null>(null);
  const depthValueRef = useRef<HTMLSpanElement | null>(null);
  const zoneLabelRef = useRef<HTMLSpanElement | null>(null);
  const milestoneHintRef = useRef<HTMLDivElement | null>(null);
  const poseBadgeRef = useRef<HTMLSpanElement | null>(null);
  const autoHarpoonBadgeRef = useRef<HTMLDivElement | null>(null);
  const forageSummaryRef = useRef<HTMLDivElement | null>(null);
  const stickKnobRef = useRef<HTMLDivElement | null>(null);
  const toastRef = useRef<HTMLDivElement | null>(null);
  const catchCardRef = useRef<HTMLDivElement | null>(null);
  const lowO2VignetteRef = useRef<HTMLDivElement | null>(null);
  const inkBlindOverlayRef = useRef<HTMLDivElement | null>(null);

  const weaponStateRef = useRef<{
    selectedWeapon: WeaponType;
    ammoCounts: { net_gun: number; tranq_rifle: number };
  }>({
    selectedWeapon,
    ammoCounts,
  });

  useEffect(() => {
    weaponStateRef.current = { selectedWeapon, ammoCounts };
  }, [selectedWeapon, ammoCounts]);

  const propsRef = useRef({
    appState,
    day,
    gold,
    gearStats,
    weaponLevel,
    inventory,
    lang,
    onCatchFish,
    onCollectGold,
    onUpgradeWeapon,
    onUpdateMaxDepth,
    onOpenEncyclopedia,
    onOxygenDepleted,
    onTogglePause,
  });

  useEffect(() => {
    propsRef.current = {
      appState,
      day,
      gold,
      gearStats,
      weaponLevel,
      inventory,
      lang,
      onCatchFish,
      onCollectGold,
      onUpgradeWeapon,
      onUpdateMaxDepth,
      onOpenEncyclopedia,
      onOxygenDepleted,
      onTogglePause,
    };
  }, [
    appState,
    day,
    gold,
    gearStats,
    weaponLevel,
    inventory,
    lang,
    onCatchFish,
    onCollectGold,
    onUpgradeWeapon,
    onUpdateMaxDepth,
    onOpenEncyclopedia,
    onOxygenDepleted,
    onTogglePause,
  ]);

  const actionTriggerRef = useRef<{
    moveX: number;
    moveY: number;
    fireHarpoonRequested: boolean;
    boostHeld: boolean;
    stickDragging: boolean;
    boardBoatRequested: boolean;
    disembarkBoatRequested: boolean;
    toggleBoatFishingRequested: boolean;
    selectDomainRequested: RegionEnvironmentDomain | null;
    huntJumpSpeciesId: string | null;
    activeStickPointerId: number | null;
  }>({
    moveX: 0,
    moveY: 0,
    fireHarpoonRequested: false,
    boostHeld: false,
    stickDragging: false,
    boardBoatRequested: false,
    disembarkBoatRequested: false,
    toggleBoatFishingRequested: false,
    selectDomainRequested: null,
    huntJumpSpeciesId: null,
    activeStickPointerId: null,
  });

  useEffect(() => {
    if (huntJumpRequest?.speciesId) {
      actionTriggerRef.current.huntJumpSpeciesId = huntJumpRequest.speciesId;
    }
  }, [huntJumpRequest]);

  const totalWeightKg = calculateTotalCargoWeight(inventory);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isHeadless =
      typeof navigator !== 'undefined' &&
      (navigator.webdriver || /HeadlessChrome/i.test(navigator.userAgent));

    let viewW = window.innerWidth;
    let viewH = window.innerHeight;
    let canvasRect = canvas.getBoundingClientRect();

    const updateCanvasSize = () => {
      viewW = window.innerWidth;
      viewH = window.innerHeight;
      const dpr = isHeadless ? 1 : Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(viewW * dpr));
      canvas.height = Math.max(1, Math.floor(viewH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      canvasRect = canvas.getBoundingClientRect();
    };
    updateCanvasSize();
    preloadCreatureSprites();

    const resizeObserver = new ResizeObserver(() => {
      updateCanvasSize();
    });
    resizeObserver.observe(canvas);

    // Pre-allocate Zero-GC Particle Ring Buffer
    const particlePool: PooledParticle[] = Array.from({ length: MAX_PARTICLES }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 1,
      size: 3,
      color: '#38bdf8',
    }));
    let particleCursor = 0;

    const spawnParticles = (
      x: number,
      y: number,
      count: number,
      color: string,
      speedMin: number,
      speedMax: number,
      size = 3.5
    ) => {
      for (let i = 0; i < count; i++) {
        const p = particlePool[particleCursor];
        particleCursor = (particleCursor + 1) % MAX_PARTICLES;
        const angle = Math.random() * Math.PI * 2;
        const spd = speedMin + Math.random() * (speedMax - speedMin);
        p.active = true;
        p.x = x;
        p.y = y;
        p.vx = Math.cos(angle) * spd;
        p.vy = Math.sin(angle) * spd;
        p.life = 0;
        p.maxLife = 0.28 + Math.random() * 0.35;
        p.size = size;
        p.color = color;
      }
    };

    const diver = {
      x: WORLD_WIDTH * 0.5,
      y: SURFACE_Y + 95,
      vx: 0,
      vy: 0,
      facing: 1 as 1 | -1,
      tiltRad: 0.14,
      swimIntensity: 0,
      compassDir: 'IDLE' as 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' | 'IDLE',
      headingDeg: 0,
      aimAngle: 0,
      oxygen: propsRef.current.gearStats.maxOxygen,
      ghostOxygen: propsRef.current.gearStats.maxOxygen,
      scaleX: 1,
      scaleY: 1,
      swimCycle: 0,
      hurtFlash: 0,
      invulnTimer: 0,
      outOfCombatTimer: 5,
      bubbleTimer: 0,
      finBubbleTimer: 0,
      inkBlindTimer: 0,
    };

    const harpoon = {
      state: 'idle' as 'idle' | 'extending' | 'impaled' | 'retracting',
      weaponFired: 'harpoon' as WeaponType,
      x: diver.x,
      y: diver.y,
      vx: 0,
      vy: 0,
      angle: 0,
      distTraveled: 0,
      stateTimer: 0,
      caughtFishUid: -1,
    };

    let fishes: ActiveFish[] = [];
    let pickups: UnderwaterPickup[] = [];
    let forageNodes: SeabedForageNode[] = [];
    let seabedTerraces: SeabedTerrace[] = [];
    let benthicHazards: BenthicHazard[] = [];
    let enemyProjectiles: EnemyProjectile[] = [];
    let inkClouds: InkCloudHazard[] = [];
    let attackShockwaves: AttackShockwave[] = [];
    let natureCallouts: NatureCallout[] = [];
    let totalDevouredCount = 0;
    let totalBirthCount = 0;
    let nextUid = 1;
    let maxDepthRecorded = 0;
    const unlockedDepthMilestones = new Set<number>();
    let hitstopTimer = 0;
    let cameraTrauma = 0;
    let camX = diver.x - viewW * 0.5;
    let camY = diver.y - viewH * 0.5;
    let tourTime = 0;
    let toastTimer = 0;
    let catchCardTimer = 0;

    const forageStats = {
      clams: 0,
      pearls: 0,
      urchins: 0,
      shipwrecks: 0,
      relics: 0,
    };

    const syncForageHud = () => {
      if (forageSummaryRef.current) {
        forageSummaryRef.current.textContent = `🦪${forageStats.clams} ✨${forageStats.pearls} 🟣${forageStats.urchins} ⚓${forageStats.shipwrecks} 🏺${forageStats.relics}`;
      }
    };

    const showBannerToast = (msg: string) => {
      if (toastRef.current) {
        toastRef.current.textContent = msg;
        toastRef.current.style.opacity = '1';
        toastTimer = 1.6;
      }
    };

    const showCatchCard = (species: FishSpecies, stars: 1 | 2 | 3) => {
      if (catchCardRef.current) {
        const starStr = stars === 3 ? '★★★' : stars === 2 ? '★★' : '★';
        catchCardRef.current.textContent = `${starStr} ${species.nameKo} +${species.bountyGold}G`;
        catchCardRef.current.style.opacity = '1';
        catchCardRef.current.style.transform = 'translateY(0px)';
        catchCardTimer = 1.25;
      }
    };

    // Unified Planetary + 3-Domain (`바다` · `땅` · `하늘`) Simulation State
    let currentPlanetId: PlanetId = 'earth';
    let activeDomain: RegionEnvironmentDomain = 'ocean';
    let earthSeaZone: EarthSeaZoneId = 'coral_trench';
    let earthLandZone: EarthLandZoneId = 'south_africa';
    let alienZoneIndex = 0;
    let atmosphereLayer: AtmosphereLayerId = 'troposphere';
    let skyCraftMode: SkyCraftMode = 'sky_suit_or_plane';
    let planetEntryCooldownSec = 0;

    let boatX = WORLD_WIDTH * 0.5;
    let isAboardBoat = false;
    let hasLeftInitialBoatZone = false;
    let boatBoardCooldown = 1.5;
    let fishingBobber: BoatFishingBobberState = {
      active: false,
      x: boatX,
      y: SURFACE_Y + 24,
      vx: 0,
      vy: 0,
      depthMeters: 0,
      biteCooldownSec: 0,
      lastHookedSpeciesNameKo: null,
      phase: 'idle',
      descendRemainingSec: FISHING_BOBBER_MAX_DESCEND_SEC,
      forcedAscentRemainingSec: 0,
      retractStartY: SURFACE_Y + 24,
    };
    let lastBobberDepthUISync = -1;
    let lastBobberSecUISync = -1;
    let lastBobberPhaseUISync: FishingBobberPhase = 'idle';
    let arrivalSafeGraceTimer = 4.5;

    let coralStructures: Array<{
      x: number;
      y: number;
      kind: RegionalCoralKind;
      color: string;
      radius: number;
      grimaceTimer?: number;
    }> = [];
    let kelps: Array<{
      x: number;
      baseY: number;
      height: number;
      hue: string;
      grimaceTimer?: number;
    }> = [];

    const getActivePlayfieldBounds = (domain: RegionEnvironmentDomain) => {
      if (domain === 'land') {
        return {
          domain: 'land' as const,
          minPlayerY: LAND_HORIZON_Y + 38,
          maxPlayerY: LAND_WORLD_HEIGHT - 70,
          defaultSpawnY: 520,
          worldRenderHeight: LAND_WORLD_HEIGHT,
          horizonOrGroundY: LAND_HORIZON_Y,
        };
      }
      if (domain === 'sky') {
        return {
          domain: 'sky' as const,
          minPlayerY: 95,
          maxPlayerY: SKY_GROUND_SURFACE_Y - 35,
          defaultSpawnY: 2560,
          worldRenderHeight: SKY_EXTENDED_WORLD_HEIGHT,
          horizonOrGroundY: SKY_GROUND_SURFACE_Y,
        };
      }
      return {
        domain: 'ocean' as const,
        minPlayerY: SURFACE_Y - 10,
        maxPlayerY: WORLD_HEIGHT - 80,
        defaultSpawnY: SURFACE_Y + 95,
        worldRenderHeight: WORLD_HEIGHT,
        horizonOrGroundY: SURFACE_Y,
      };
    };

    const getCurrentZoneBadgeLabelKo = (): string => {
      const planet = getPlanetProfile(currentPlanetId);
      if (activeDomain === 'ocean') {
        if (currentPlanetId === 'earth') {
          return getLocalizedEarthSeaZone(earthSeaZone, 'ko');
        }
        return `🌊 ${planet.seaZoneNamesKo[alienZoneIndex % 2]}`;
      }
      if (activeDomain === 'land') {
        if (currentPlanetId === 'earth') {
          const landProf = EARTH_LAND_ZONES[earthLandZone];
          return `${landProf.badgeEmoji} ${landProf.shortNameKo}`;
        }
        return `🪐 ${planet.landZoneNamesKo[alienZoneIndex % 2]}`;
      }
      if (atmosphereLayer === 'outer_space') {
        return '🛸 우주 궤도 (행성 이동)';
      }
      const layerShort =
        atmosphereLayer === 'mesosphere'
          ? '상층 열권'
          : atmosphereLayer === 'stratosphere'
          ? '중층 성층권'
          : '저층 대류권';
      return `${skyCraftMode === 'spaceship' ? '🛸' : '✈️'} ${layerShort}`;
    };

    const syncNavigationHudState = () => {
      setCurrentPlanetUI(currentPlanetId);
      setActiveDomainUI(activeDomain);
      setZoneBadgeUI(getCurrentZoneBadgeLabelKo());
      setSkyCraftModeUI(skyCraftMode);
    };

    const populateCurrentEcosystem = (centerX: number) => {
      fishes = [];
      pickups = [];
      forageNodes = [];
      seabedTerraces = [];
      benthicHazards = [];
      enemyProjectiles = [];
      inkClouds = [];
      attackShockwaves = [];
      harpoon.state = 'idle';
      arrivalSafeGraceTimer = 4.5;

      const planetIndex = Math.max(0, PLANET_CATALOG.findIndex((p) => p.id === currentPlanetId));
      const zoneIdx =
        activeDomain === 'ocean'
          ? EARTH_SEA_ZONE_ORDER.indexOf(earthSeaZone)
          : activeDomain === 'land'
          ? EARTH_LAND_ZONE_ORDER.indexOf(earthLandZone)
          : 2;
      const seedBase = (planetIndex + 1) * 7 + Math.max(1, zoneIdx + 1) + alienZoneIndex * 3;
      const seedOffset = seedBase * 137;

      // 50% Flora Roster in Ocean (`getRegionalFloraRoster` already scaled by 50%)
      if (activeDomain === 'ocean') {
        const baseRegionForFlora: OceanRegionId =
          currentPlanetId === 'earth'
            ? earthSeaZone
            : alienZoneIndex % 2 === 0
            ? 'hawaii'
            : 'arctic';
        const regionalFlora = getRegionalFloraRoster(baseRegionForFlora, SURFACE_Y);
        if (currentPlanetId !== 'earth') {
          const pProf = getPlanetProfile(currentPlanetId);
          coralStructures = regionalFlora.corals.map((c, idx) => ({
            ...c,
            color: idx % 2 === 0 ? pProf.surfaceTint : '#e879f9',
          }));
          kelps = regionalFlora.kelps.map((k) => ({
            ...k,
            hue: pProf.surfaceTint,
          }));
        } else {
          coralStructures = regionalFlora.corals;
          kelps = regionalFlora.kelps;
        }
      } else {
        coralStructures = [];
        kelps = [];
      }

      // If currently in Outer Space (`atmosphereLayer === 'outer_space'`), no atmospheric creatures spawn in vacuum
      const roster =
        activeDomain === 'sky' && atmosphereLayer === 'outer_space'
          ? []
          : getPlanetDomainEcosystemRoster({
              planetId: currentPlanetId,
              domain: activeDomain,
              earthSeaZone,
              earthLandZone,
              alienZoneIndex,
            });
      let seq = 0;

      for (const spec of roster) {
        const sp = FISH_CATALOG.find((item) => item.id === spec.speciesId);
        if (!sp || spec.count <= 0) continue;

        let minY = 260;
        let maxY = 1600;
        if (activeDomain === 'ocean') {
          const band = computeCreatureVerticalBandPx(
            'coral_trench',
            spec.minDepthMeters,
            spec.maxDepthMeters,
            SURFACE_Y,
            WORLD_HEIGHT
          );
          minY = band.minY;
          maxY = band.maxY;
        } else if (activeDomain === 'land') {
          const band = computeCreatureVerticalBandPx(
            'south_africa',
            spec.minDepthMeters,
            spec.maxDepthMeters,
            SURFACE_Y,
            WORLD_HEIGHT
          );
          minY = band.minY;
          maxY = band.maxY;
        } else {
          // Extended Sky Atmosphere (`1160 .. 2880` across Mesosphere, Stratosphere, and Troposphere!)
          const clampedMinM = Math.max(4, Math.min(312, spec.minDepthMeters));
          const clampedMaxM = Math.max(clampedMinM + 10, Math.min(312, spec.maxDepthMeters));
          maxY = Math.round(2880 - (clampedMinM / 312) * 1700);
          minY = Math.round(2880 - (clampedMaxM / 312) * 1700);
          minY = Math.max(SPACE_BREAKTHROUGH_Y + 75, minY);
          maxY = Math.min(SKY_LANDING_TRIGGER_Y - 55, Math.max(minY + 90, maxY));
        }
        const depthSpan = Math.max(70, maxY - minY);

        for (let c = 0; c < spec.count; c++) {
          seq++;
          const frac = (c + 0.5) / spec.count;
          const side = (seq + c) % 2 === 0 ? 1 : -1;
          const minSafeOffset = sp.policy === 'evader' ? 65 : 390;
          let rawX =
            c === 0
              ? centerX + side * (minSafeOffset + ((seq * 73 + seedOffset) % 310))
              : centerX + side * (minSafeOffset + 85 + c * 135 + ((seq * 97 + seedOffset) % 330));
          if (rawX < 165 || rawX > WORLD_WIDTH - 165) {
            rawX = centerX - side * (minSafeOffset + 95 + ((seq * 61 + seedOffset) % 340));
          }
          const spawnX = Math.max(165, Math.min(WORLD_WIDTH - 165, rawX));

          const jitterY =
            ((((seq * 53 + c * 89 + seedOffset) % 100) / 100) - 0.5) *
            Math.min(64, depthSpan * 0.22);
          const rawY = minY + frac * depthSpan + jitterY;
          const spawnY = Math.max(minY + 8, Math.min(maxY - 8, rawY));

          const scaledMaxHp = computePhysiqueScaledMaxHp(sp);
          fishes.push({
            uid: nextUid++,
            species: sp,
            x: spawnX,
            y: spawnY,
            vx: -side * sp.speed * 0.65,
            vy: 0,
            hp: scaledMaxHp,
            maxHp: scaledMaxHp,
            facing: -side as 1 | -1,
            phaseOffset: seq * 0.95,
            hitFlashTimer: 0,
            grimaceTimer: 0,
            koTimer: 0,
            netted: false,
            aiState: 'patrol',
            aiTimer: 0,
            lockAngle: 0,
            minDepthY: minY,
            maxDepthY: maxY,
            isRegionalSignature: spec.isSignatureSurfaceOrUpper,
            rivalTargetUid: null,
            rivalBrawlTimer: 0,
            rivalBrawlCooldown: (seq % 3) * 0.35,
            whalePoopTimer: isWhaleSpecies(sp.id) ? 2.6 + (seq % 4) * 1.6 : 0,
            natureMode: 'none',
            naturePartnerUid: null,
            natureBehaviorTimer: 0,
            natureBiteCooldown: 0,
            hungerCooldown: (seq % 3) * 0.65,
            loveCooldown: (seq % 4) * 0.85,
            growthScale: 1.0,
            isJuvenile: false,
            isBornOffspring: false,
            eatenByPredator: false,
          });
        }
      }
      natureCallouts = [];

      // Seed lively natural ecosystem interactions (1 courtship love pair, 1 predator-prey hunt, 1 rival fight)
      let seededFight = 0;
      let seededLove = 0;
      let seededHunt = 0;
      const seedBounds = getActivePlayfieldBounds(activeDomain);
      for (let i = 0; i < fishes.length; i++) {
        const a = fishes[i];
        if (a.rivalTargetUid || (a.natureMode && a.natureMode !== 'none')) continue;
        for (let j = i + 1; j < fishes.length; j++) {
          const b = fishes[j];
          if (b.rivalTargetUid || (b.natureMode && b.natureMode !== 'none')) continue;
          const distAB = Math.hypot(a.x - b.x, a.y - b.y);

          if (
            seededLove < 1 &&
            a.species.id === b.species.id &&
            Math.abs(a.x - centerX) <= 440 &&
            canSpeciesMateInLove({
              speciesAId: a.species.id,
              speciesBId: b.species.id,
              currentPopulation: fishes.length,
            })
          ) {
            b.x = Math.max(165, Math.min(WORLD_WIDTH - 165, a.x + 48));
            b.y = Math.max(
              seedBounds.minPlayerY + 20,
              Math.min(seedBounds.maxPlayerY - 20, a.y + 10)
            );
            a.natureMode = 'courting_love';
            a.naturePartnerUid = b.uid;
            a.natureBehaviorTimer = ECOSYSTEM_COURTSHIP_DURATION_SEC;
            b.natureMode = 'courting_love';
            b.naturePartnerUid = a.uid;
            b.natureBehaviorTimer = ECOSYSTEM_COURTSHIP_DURATION_SEC;
            seededLove++;
            break;
          }

          if (
            seededHunt < 1 &&
            distAB <= ECOSYSTEM_PREDATION_RANGE_PX * 1.25 &&
            canPredatorEatPrey(a.species.id, b.species.id)
          ) {
            b.x = Math.max(165, Math.min(WORLD_WIDTH - 165, a.x + (b.x >= a.x ? 120 : -120)));
            b.y = Math.max(
              seedBounds.minPlayerY + 20,
              Math.min(seedBounds.maxPlayerY - 20, a.y + 18)
            );
            a.natureMode = 'hunting_prey';
            a.naturePartnerUid = b.uid;
            a.natureBehaviorTimer = ECOSYSTEM_PREDATION_DURATION_SEC;
            b.natureMode = 'fleeing_predator';
            b.naturePartnerUid = a.uid;
            b.natureBehaviorTimer = ECOSYSTEM_PREDATION_DURATION_SEC;
            seededHunt++;
            break;
          }

          if (
            seededFight < 1 &&
            areSpeciesNaturalRivals(a.species.id, b.species.id) &&
            !canPredatorEatPrey(a.species.id, b.species.id) &&
            !canPredatorEatPrey(b.species.id, a.species.id) &&
            distAB <= RIVAL_BRAWL_ENGAGE_RANGE_PX * 1.15
          ) {
            a.rivalTargetUid = b.uid;
            a.rivalBrawlTimer = RIVAL_BRAWL_DURATION_SEC;
            a.natureMode = 'fighting';
            b.rivalTargetUid = a.uid;
            b.rivalBrawlTimer = RIVAL_BRAWL_DURATION_SEC;
            b.natureMode = 'fighting';
            seededFight++;
            break;
          }
        }
      }

      if (activeDomain !== 'ocean') {
        if (activeDomain === 'sky' && atmosphereLayer === 'outer_space') {
          return;
        }
        // Guaranteed prominent Weapon Upgrade Crates + Supply Chest on Land & Sky
        const pBounds = getActivePlayfieldBounds(activeDomain);
        const minCrateY =
          activeDomain === 'sky' ? SPACE_BREAKTHROUGH_Y + 120 : pBounds.minPlayerY + 80;
        const maxCrateY =
          activeDomain === 'sky' ? SKY_LANDING_TRIGGER_Y - 120 : pBounds.maxPlayerY - 80;
        const spanY = Math.max(200, maxCrateY - minCrateY);
        const landSkyCrateSpecs: Array<{ kind: 'weapon_crate' | 'pearl_chest'; x: number; y: number }> = [
          {
            kind: 'weapon_crate',
            x: Math.max(240, Math.min(WORLD_WIDTH - 240, centerX + 215)),
            y:
              activeDomain === 'land'
                ? Math.min(maxCrateY, minCrateY + 135)
                : Math.round(minCrateY + spanY * 0.62),
          },
          {
            kind: 'weapon_crate',
            x: 280 + ((431 + seedOffset) % (WORLD_WIDTH - 560)),
            y: minCrateY + Math.round(spanY * 0.35),
          },
          {
            kind: 'pearl_chest',
            x: 280 + ((862 + seedOffset) % (WORLD_WIDTH - 560)),
            y: minCrateY + Math.round(spanY * 0.78),
          },
        ];
        landSkyCrateSpecs.forEach((spec, i) => {
          pickups.push({
            uid: nextUid++,
            kind: spec.kind,
            x: spec.x,
            y: spec.y,
            collected: false,
            respawnTimer: 0,
            bobOffset: i * 1.1,
          });
        });
        return;
      }

      // 50% Reduced Seabed Terraces & Benthic Flora/Fauna (5 shelves across the 320m ocean instead of 10!)
      const forageKindsOrder: SeabedForageKind[] = [
        'giant_clam',
        'spiny_urchin',
        'cultural_relic',
        'ancient_shipwreck',
        'giant_clam',
      ];
      const biomes: Array<'sand_shelf' | 'basalt_ledge' | 'coral_arch'> =
        earthSeaZone === 'arctic' || earthSeaZone === 'antarctic'
          ? ['basalt_ledge', 'sand_shelf', 'basalt_ledge']
          : ['sand_shelf', 'coral_arch', 'basalt_ledge'];

      for (let t = 0; t < 5; t++) {
        const side = (t + seedOffset) % 2 === 0 ? -1 : 1;
        const shelfX =
          t < 1
            ? Math.max(240, Math.min(WORLD_WIDTH - 240, centerX + side * 240))
            : 260 + (((t * 389) + seedOffset) % (WORLD_WIDTH - 520));
        const shelfY = SURFACE_Y + 320 + t * 760;
        const shelfW = 155 + ((t + seedOffset) % 3) * 26;
        seabedTerraces.push({
          x: shelfX - shelfW * 0.5,
          y: Math.min(WORLD_HEIGHT - 90, shelfY),
          width: shelfW,
          height: 26,
          biome: biomes[t % biomes.length],
        });

        const fKind = forageKindsOrder[(t + seedBase) % forageKindsOrder.length];
        forageNodes.push({
          uid: nextUid++,
          kind: fKind,
          x: shelfX - 18,
          y: Math.min(WORLD_HEIGHT - 105, shelfY - 14),
          collected: false,
          respawnTimer: 0,
          phaseOffset: t * 0.9,
          relicIndex: t + seedBase,
        });

        if (t % 2 === 1) {
          const hKinds: Array<'venom_anemone' | 'spiny_urchin_hazard' | 'fire_coral'> = [
            'venom_anemone',
            'spiny_urchin_hazard',
            'fire_coral',
          ];
          benthicHazards.push({
            uid: nextUid++,
            kind: hKinds[(t + seedBase) % 3],
            x: shelfX + (side > 0 ? 48 : -48),
            y: Math.min(WORLD_HEIGHT - 105, shelfY - 12),
            radius: 24,
            phase: t * 1.3,
            stingDamage: 11,
          });
        }
      }

      // 50% Reduced O2 Capsules (6 across the region instead of 12) + 3 Crates
      for (let i = 0; i < 6; i++) {
        const side = i % 2 === 0 ? 1 : -1;
        const spawnX =
          i < 1
            ? Math.max(220, Math.min(WORLD_WIDTH - 220, centerX + side * 180))
            : 240 + (((i * 347) + seedOffset) % (WORLD_WIDTH - 480));
        const spawnY = SURFACE_Y + 240 + i * 650;
        pickups.push({
          uid: nextUid++,
          kind: 'o2_capsule',
          x: spawnX,
          y: Math.min(WORLD_HEIGHT - 130, spawnY),
          collected: false,
          respawnTimer: 0,
          bobOffset: i * 0.7,
        });
      }

      // Dedicated Glowing Weapon Upgrade Crates (Upper Reef, Mid Twilight, Deep Trench) + Pearl Chest
      const oceanCrateLayout: Array<{ kind: 'weapon_crate' | 'pearl_chest'; x: number; y: number }> = [
        {
          kind: 'weapon_crate',
          x: Math.max(240, Math.min(WORLD_WIDTH - 240, centerX + 205)),
          y: SURFACE_Y + 122,
        },
        {
          kind: 'weapon_crate',
          x: 280 + ((499 + seedOffset) % (WORLD_WIDTH - 560)),
          y: SURFACE_Y + 1140,
        },
        {
          kind: 'weapon_crate',
          x: 280 + ((998 + seedOffset) % (WORLD_WIDTH - 560)),
          y: SURFACE_Y + 2340,
        },
        {
          kind: 'pearl_chest',
          x: 280 + ((733 + seedOffset) % (WORLD_WIDTH - 560)),
          y: SURFACE_Y + 640,
        },
      ];
      oceanCrateLayout.forEach((spec, i) => {
        pickups.push({
          uid: nextUid++,
          kind: spec.kind,
          x: spec.x,
          y: spec.y,
          collected: false,
          respawnTimer: 0,
          bobOffset: i * 1.1,
        });
      });
    };

    const populateOceanWorld = () => {
      maxDepthRecorded = 0;
      unlockedDepthMilestones.clear();
      currentPlanetId = 'earth';
      activeDomain = 'ocean';
      earthSeaZone = 'coral_trench';
      earthLandZone = 'south_africa';
      alienZoneIndex = 0;
      atmosphereLayer = 'troposphere';
      skyCraftMode = 'sky_suit_or_plane';
      planetEntryCooldownSec = 0;

      boatX = WORLD_WIDTH * 0.5;
      isAboardBoat = false;
      hasLeftInitialBoatZone = false;
      boatBoardCooldown = 1.5;
      fishingBobber = {
        active: false,
        x: boatX,
        y: SURFACE_Y + 24,
        vx: 0,
        vy: 0,
        depthMeters: 0,
        biteCooldownSec: 0,
        lastHookedSpeciesNameKo: null,
        phase: 'idle',
        descendRemainingSec: FISHING_BOBBER_MAX_DESCEND_SEC,
        forcedAscentRemainingSec: 0,
        retractStartY: SURFACE_Y + 24,
      };
      setIsAboardBoatUI(false);
      setIsBoatFishingUI(false);
      setBobberDepthUI(0);
      setBobberTimerUI({ phase: 'idle', secLeft: FISHING_BOBBER_MAX_DESCEND_SEC });
      syncNavigationHudState();

      diver.x = WORLD_WIDTH * 0.5;
      diver.y = SURFACE_Y + 95;
      diver.vx = 0;
      diver.vy = 0;
      diver.tiltRad = 0.14;
      diver.swimIntensity = 0;
      diver.compassDir = 'IDLE';
      diver.headingDeg = 0;
      diver.oxygen = propsRef.current.gearStats.maxOxygen;
      diver.ghostOxygen = propsRef.current.gearStats.maxOxygen;
      diver.hurtFlash = 0;
      diver.invulnTimer = 0;
      diver.inkBlindTimer = 0;
      harpoon.state = 'idle';

      populateCurrentEcosystem(boatX);
      syncForageHud();
    };

    populateOceanWorld();

    // Unified Input Hub
    const keysHeld = new Set<string>();
    const keysJustPressed = new Set<string>();
    let pointerWorldX = diver.x + 120;
    let pointerWorldY = diver.y;
    let hasPointerMoved = false;

    const screenToWorld = (clientX: number, clientY: number) => {
      canvasRect = canvas.getBoundingClientRect();
      const relX = clientX - canvasRect.left;
      const relY = clientY - canvasRect.top;
      return {
        wx: camX + relX,
        wy: camY + relY,
      };
    };

    const launchWeapon = (targetAngle?: number) => {
      if (harpoon.state !== 'idle') return;

      let activeWep = weaponStateRef.current.selectedWeapon;
      const curAmmo = weaponStateRef.current.ammoCounts;

      // Fallback to unlimited harpoon if special ammo is empty
      if (activeWep === 'net_gun' && curAmmo.net_gun <= 0) {
        activeWep = 'harpoon';
        setSelectedWeapon('harpoon');
      } else if (activeWep === 'tranq_rifle' && curAmmo.tranq_rifle <= 0) {
        activeWep = 'harpoon';
        setSelectedWeapon('harpoon');
      }

      if (activeWep === 'net_gun') {
        setAmmoCounts((prev) => ({ ...prev, net_gun: Math.max(0, prev.net_gun - 1) }));
      } else if (activeWep === 'tranq_rifle') {
        setAmmoCounts((prev) => ({ ...prev, tranq_rifle: Math.max(0, prev.tranq_rifle - 1) }));
      }

      let fireAngle = targetAngle;
      const wepSpec = WEAPON_CATALOG[activeWep];
      const tierSpec = getWeaponUpgradeTier(propsRef.current.weaponLevel);
      const maxRange = 195 * tierSpec.rangeMultiplier * wepSpec.rangeMultiplier;

      if (fireAngle === undefined) {
        let bestFish: ActiveFish | null = null;
        let bestDist = maxRange + 85;
        for (const f of fishes) {
          if (f.koTimer > 0) continue;
          const d = Math.hypot(f.x - diver.x, f.y - diver.y);
          if (d < bestDist) {
            bestDist = d;
            bestFish = f;
          }
        }
        if (bestFish) {
          fireAngle = Math.atan2(bestFish.y - diver.y, bestFish.x - diver.x);
        } else if (hasPointerMoved) {
          fireAngle = Math.atan2(pointerWorldY - diver.y, pointerWorldX - diver.x);
        } else {
          fireAngle = diver.facing === 1 ? 0 : Math.PI;
        }
      }

      diver.aimAngle = fireAngle;
      const isManuallySteeringHoriz =
        Math.abs(actionTriggerRef.current.moveX) > 0.04 ||
        keysHeld.has('KeyA') ||
        keysHeld.has('KeyD') ||
        keysHeld.has('ArrowLeft') ||
        keysHeld.has('ArrowRight');
      if (!isManuallySteeringHoriz) {
        diver.facing = Math.cos(fireAngle) >= 0 ? 1 : -1;
      }
      diver.scaleX = 1.2;
      diver.scaleY = 0.84;

      harpoon.state = 'extending';
      harpoon.weaponFired = activeWep;
      harpoon.x = diver.x + Math.cos(fireAngle) * 20;
      harpoon.y = diver.y + Math.sin(fireAngle) * 20;
      const isGunRegion = activeDomain !== 'ocean';
      const baseProjSpeed = isGunRegion
        ? 1380
        : activeWep === 'tranq_rifle'
        ? 920
        : 760;
      const projSpeed = baseProjSpeed * tierSpec.speedMultiplier;
      harpoon.vx = Math.cos(fireAngle) * projSpeed;
      harpoon.vy = Math.sin(fireAngle) * projSpeed;
      harpoon.angle = fireAngle;
      harpoon.distTraveled = 0;
      harpoon.stateTimer = 0;
      harpoon.caughtFishUid = -1;

      sound.playHarpoonShoot();
      spawnParticles(
        harpoon.x,
        harpoon.y,
        isGunRegion ? 14 : propsRef.current.weaponLevel >= 3 ? 10 : 6,
        skyCraftMode === 'spaceship'
          ? '#22d3ee'
          : propsRef.current.weaponLevel >= 2
          ? tierSpec.tipColor
          : isGunRegion
          ? '#fef08a'
          : wepSpec.color,
        isGunRegion ? 90 : 50,
        isGunRegion ? 240 : 155,
        isGunRegion ? 4.2 : 3.2
      );
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (propsRef.current.appState !== 'playing') return;
      if (!keysHeld.has(e.code)) {
        keysJustPressed.add(e.code);
      }
      keysHeld.add(e.code);
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysHeld.delete(e.code);
    };

    const clearInputs = () => {
      keysHeld.clear();
      keysJustPressed.clear();
      actionTriggerRef.current.moveX = 0;
      actionTriggerRef.current.moveY = 0;
      actionTriggerRef.current.stickDragging = false;
      actionTriggerRef.current.activeStickPointerId = null;
      actionTriggerRef.current.boostHeld = false;
    };

    let pointerLastMovedAt = -10;
    let hasMovedSinceStop = false;
    let autoFireCooldown = 0;
    let currentAutoTargetUid: number | null = null;

    const onPointerMove = (e: PointerEvent) => {
      if (propsRef.current.appState !== 'playing') return;
      if (e.pointerType !== 'mouse' || actionTriggerRef.current.stickDragging) return;
      const { wx, wy } = screenToWorld(e.clientX, e.clientY);
      pointerWorldX = wx;
      pointerWorldY = wy;
      hasPointerMoved = true;
      pointerLastMovedAt = performance.now();
    };

    const onCanvasPointerDown = (e: PointerEvent) => {
      if (propsRef.current.appState !== 'playing') return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (actionTriggerRef.current.stickDragging) return;
      const { wx, wy } = screenToWorld(e.clientX, e.clientY);
      pointerWorldX = wx;
      pointerWorldY = wy;
      hasPointerMoved = true;

      // If clicking/tapping directly on the boat near the surface in Sea domain, board the boat immediately!
      if (
        activeDomain === 'ocean' &&
        Math.abs(wx - boatX) <= 130 &&
        Math.abs(wy - SURFACE_Y) <= 75 &&
        diver.y <= SURFACE_Y + 220
      ) {
        actionTriggerRef.current.boardBoatRequested = true;
        return;
      }

      if (!isAboardBoat) {
        const angle = Math.atan2(wy - diver.y, wx - diver.x);
        launchWeapon(angle);
      }
    };

    const onCanvasPointerUp = () => {
      // No-op: movement is strictly controlled by the virtual joystick and keyboard
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onCanvasPointerDown);
    canvas.addEventListener('pointerup', onCanvasPointerUp);
    canvas.addEventListener('pointercancel', onCanvasPointerUp);

    let lastTime = performance.now();
    let rafId = 0;
    let headlessTimerId = 0;
    const visitedAlienPlanets = new Set<PlanetId>();

    const scheduleNextFrame = () => {
      if (isHeadless) {
        headlessTimerId = window.setTimeout(() => {
          rafId = requestAnimationFrame(tick);
        }, 42);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    const tick = (now: number) => {

      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

      const currentAppState = propsRef.current.appState;

      if (cameraTrauma > 0) {
        cameraTrauma = Math.max(0, cameraTrauma - dt * 1.8);
      }
      if (hitstopTimer > 0) {
        hitstopTimer = Math.max(0, hitstopTimer - dt);
      }
      if (toastTimer > 0) {
        toastTimer = Math.max(0, toastTimer - dt);
        if (toastTimer <= 0 && toastRef.current) {
          toastRef.current.style.opacity = '0';
        }
      }
      if (catchCardTimer > 0) {
        catchCardTimer = Math.max(0, catchCardTimer - dt);
        if (catchCardTimer <= 0 && catchCardRef.current) {
          catchCardRef.current.style.opacity = '0';
          catchCardRef.current.style.transform = 'translateY(8px)';
        }
      }

      // 1. TITLE SCREEN CAMERA TOUR
      if (currentAppState === 'title') {
        tourTime += dt;
        const targetCamX = WORLD_WIDTH * 0.5 - viewW * 0.5 + Math.sin(tourTime * 0.35) * 230;
        const targetCamY = SURFACE_Y + 230 + Math.sin(tourTime * 0.25) * 165 - viewH * 0.35;
        camX += (targetCamX - camX) * 0.05;
        camY += (targetCamY - camY) * 0.05;
      }

      // 2. ACTIVE GAMEPLAY SIMULATION
      const simDt = currentAppState === 'playing' && hitstopTimer <= 0 ? dt : 0;

      if (currentAppState === 'playing') {
        if (keysJustPressed.has('Digit1')) setSelectedWeapon('harpoon');
        if (keysJustPressed.has('Digit2')) setSelectedWeapon('net_gun');
        if (keysJustPressed.has('Digit3')) setSelectedWeapon('tranq_rifle');

        if (
          keysJustPressed.has('Space') ||
          keysJustPressed.has('KeyF') ||
          actionTriggerRef.current.fireHarpoonRequested
        ) {
          actionTriggerRef.current.fireHarpoonRequested = false;
          if (isAboardBoat) {
            actionTriggerRef.current.toggleBoatFishingRequested = true;
          } else {
            launchWeapon();
          }
        }
        if (keysJustPressed.has('KeyE')) {
          propsRef.current.onOpenEncyclopedia();
        }
        if (keysJustPressed.has('KeyP') || keysJustPressed.has('Escape')) {
          propsRef.current.onTogglePause();
        }
        keysJustPressed.clear();

        const keyLeftHeld = keysHeld.has('KeyA') || keysHeld.has('ArrowLeft');
        const keyRightHeld = keysHeld.has('KeyD') || keysHeld.has('ArrowRight');
        const keyUpHeld = keysHeld.has('KeyW') || keysHeld.has('ArrowUp');
        const keyDownHeld = keysHeld.has('KeyS') || keysHeld.has('ArrowDown');

        const unifiedInput = computeUnifiedDiveMovement({
          keyLeft: keyLeftHeld,
          keyRight: keyRightHeld,
          keyUp: keyUpHeld,
          keyDown: keyDownHeld,
          stickMoveX: actionTriggerRef.current.moveX,
          stickMoveY: actionTriggerRef.current.moveY,
        });
        const inputX = unifiedInput.inputX;
        const inputY = unifiedInput.inputY;
        const mag = unifiedInput.magnitude;
        const hasManualMove = unifiedInput.hasManualInput || actionTriggerRef.current.stickDragging;

        // Handle Top Simplified 3-Icon Bar (`🌊 바다` · `🌿 땅` · `☁️ 하늘`)
        // Preserves `currentPlanetId` (including Alien Planets!) and lands cleanly when pressing `🌿 땅`!
        if (actionTriggerRef.current.selectDomainRequested) {
          const targetDomain = actionTriggerRef.current.selectDomainRequested;
          actionTriggerRef.current.selectDomainRequested = null;

          const switched = switchDomainOnPlanet({
            currentPlanetId,
            currentDomain: activeDomain,
            targetDomain,
            surfaceY: SURFACE_Y,
          });

          currentPlanetId = switched.planetId;
          activeDomain = switched.domain;
          atmosphereLayer = switched.atmosphereLayer;
          skyCraftMode = switched.craftMode;
          isAboardBoat = false;
          setIsAboardBoatUI(false);
          if (fishingBobber.active) {
            fishingBobber.active = false;
            fishingBobber.phase = 'idle';
            setIsBoatFishingUI(false);
            setBobberTimerUI({ phase: 'idle', secLeft: FISHING_BOBBER_MAX_DESCEND_SEC });
          }

          boatX = WORLD_WIDTH * 0.5;
          boatBoardCooldown = 1.8;
          diver.x = switched.spawnX;
          diver.y = switched.spawnY;
          diver.vx = 0;
          diver.vy = 0;
          diver.oxygen = propsRef.current.gearStats.maxOxygen;

          populateCurrentEcosystem(diver.x);
          syncNavigationHudState();

          const targetBounds = getActivePlayfieldBounds(activeDomain);
          const focusPos = computeCameraTargetPoint({
            diverX: diver.x,
            diverY: diver.y,
            fishingBobberActive: false,
            fishingBobberX: diver.x,
            fishingBobberY: diver.y,
            viewW,
            viewH,
            worldWidth: WORLD_WIDTH,
            worldHeight: targetBounds.worldRenderHeight,
          });
          camX = focusPos.targetCamX;
          camY = focusPos.targetCamY;

          const planetProf = getPlanetProfile(currentPlanetId);
          if (activeDomain === 'land') {
            showBannerToast(
              switched.justLanded
                ? `🛬 [${planetProf.nameKo}] 지상으로 착륙 완료! 좌/우 끝으로 이동하면 지형이 변경됩니다!`
                : `🌿 [${planetProf.nameKo} · ${getCurrentZoneBadgeLabelKo()}] 지상 착륙! 좌/우 이동 시 초원·산악·북극·남극 변경!`
            );
          } else if (activeDomain === 'sky') {
            showBannerToast(
              `☁️ [${planetProf.nameKo}] 하늘 출격! 위아래로 대기권을 변경하고 최상층 돌파 시 우주선으로 변신합니다!`
            );
          } else {
            showBannerToast(
              `🌊 [${planetProf.nameKo} · ${getCurrentZoneBadgeLabelKo()}] 바다 입수! 좌/우 끝으로 이동하면 해역이 변경됩니다!`
            );
          }
        }

        // Handle Encyclopedia "바로 이동해서 사냥하기" Instant Habitat Teleport!
        if (actionTriggerRef.current.huntJumpSpeciesId) {
          const targetSpeciesId = actionTriggerRef.current.huntJumpSpeciesId;
          actionTriggerRef.current.huntJumpSpeciesId = null;

          const dest = resolveSpeciesHuntDestination(targetSpeciesId);
          currentPlanetId = dest.planetId;
          activeDomain = dest.domain;
          earthSeaZone = dest.earthSeaZone;
          earthLandZone = dest.earthLandZone;
          atmosphereLayer =
            dest.domain === 'sky'
              ? dest.targetDepthMeters >= 150
                ? 'stratosphere'
                : 'troposphere'
              : 'troposphere';
          skyCraftMode = 'sky_suit_or_plane';

          isAboardBoat = false;
          hasLeftInitialBoatZone = true;
          setIsAboardBoatUI(false);
          if (fishingBobber.active) {
            fishingBobber.active = false;
            fishingBobber.phase = 'idle';
            setIsBoatFishingUI(false);
            setBobberTimerUI({ phase: 'idle', secLeft: FISHING_BOBBER_MAX_DESCEND_SEC });
          }

          let spawnY = SURFACE_Y + 120;
          if (activeDomain === 'ocean') {
            const band = computeCreatureVerticalBandPx(
              'coral_trench',
              dest.targetDepthMeters,
              dest.targetDepthMeters + 8,
              SURFACE_Y,
              WORLD_HEIGHT
            );
            spawnY = Math.max(SURFACE_Y + 95, Math.min(WORLD_HEIGHT - 160, band.minY));
          } else if (activeDomain === 'land') {
            const band = computeCreatureVerticalBandPx(
              'south_africa',
              dest.targetDepthMeters,
              dest.targetDepthMeters + 8,
              SURFACE_Y,
              WORLD_HEIGHT
            );
            spawnY = Math.max(LAND_HORIZON_Y + 80, Math.min(LAND_WORLD_HEIGHT - 120, band.minY));
          } else {
            spawnY = Math.max(
              SPACE_BREAKTHROUGH_Y + 110,
              Math.min(
                SKY_LANDING_TRIGGER_Y - 120,
                Math.round(2880 - (dest.targetDepthMeters / 312) * 1700)
              )
            );
          }

          boatX = WORLD_WIDTH * 0.5;
          boatBoardCooldown = 2.4;
          diver.x = WORLD_WIDTH * 0.5;
          diver.y = spawnY;
          diver.vx = 0;
          diver.vy = 0;
          diver.facing = 1;
          diver.aimAngle = 0;
          diver.oxygen = propsRef.current.gearStats.maxOxygen;
          diver.invulnTimer = 2.2;

          populateCurrentEcosystem(diver.x);
          syncNavigationHudState();

          // Guarantee the selected animal is visibly right ahead of the player ready to hunt!
          const targetSpec = FISH_CATALOG.find((item) => item.id === dest.speciesId);
          if (targetSpec) {
            const targetOffsetX = Math.max(210, Math.min(340, targetSpec.radius + 145));
            const targetX = Math.min(WORLD_WIDTH - 160, diver.x + targetOffsetX);
            const targetY = diver.y;
            const existingTarget = fishes.find((f) => f.species.id === targetSpec.id && f.koTimer <= 0);
            if (existingTarget) {
              existingTarget.x = targetX;
              existingTarget.y = targetY;
              existingTarget.vx = -targetSpec.speed * 0.45;
              existingTarget.vy = 0;
              existingTarget.facing = -1;
              existingTarget.aiState = 'patrol';
              existingTarget.aiTimer = 0;
              existingTarget.rivalTargetUid = null;
              existingTarget.natureMode = 'none';
              existingTarget.minDepthY = Math.min(existingTarget.minDepthY ?? targetY, targetY - 120);
              existingTarget.maxDepthY = Math.max(existingTarget.maxDepthY ?? targetY, targetY + 120);
            } else {
              const targetMaxHp = computePhysiqueScaledMaxHp(targetSpec);
              fishes.unshift({
                uid: nextUid++,
                species: targetSpec,
                x: targetX,
                y: targetY,
                vx: -targetSpec.speed * 0.45,
                vy: 0,
                hp: targetMaxHp,
                maxHp: targetMaxHp,
                facing: -1,
                phaseOffset: 0.4,
                hitFlashTimer: 0,
                grimaceTimer: 0,
                koTimer: 0,
                netted: false,
                aiState: 'patrol',
                aiTimer: 0,
                lockAngle: 0,
                minDepthY: Math.max(180, targetY - 150),
                maxDepthY: targetY + 150,
                isRegionalSignature: true,
                rivalTargetUid: null,
                rivalBrawlTimer: 0,
                rivalBrawlCooldown: 1.5,
                whalePoopTimer: isWhaleSpecies(targetSpec.id) ? 4.5 : 0,
                natureMode: 'none',
                naturePartnerUid: null,
                natureBehaviorTimer: 0,
                natureBiteCooldown: 0,
                hungerCooldown: 2.0,
                loveCooldown: 3.0,
                growthScale: 1.0,
                isJuvenile: false,
                isBornOffspring: false,
                eatenByPredator: false,
              });
            }
          }

          const targetBounds = getActivePlayfieldBounds(activeDomain);
          const focusPos = computeCameraTargetPoint({
            diverX: diver.x,
            diverY: diver.y,
            fishingBobberActive: false,
            fishingBobberX: diver.x,
            fishingBobberY: diver.y,
            viewW,
            viewH,
            worldWidth: WORLD_WIDTH,
            worldHeight: targetBounds.worldRenderHeight,
          });
          camX = focusPos.targetCamX;
          camY = focusPos.targetCamY;

          showBannerToast(
            `🎯 [${dest.speciesNameKo}] 서식지(${dest.destinationLabelKo})로 바로 이동! 지금 사냥을 시작하세요!`
          );
        }

        const isBoosting =
          (keysHeld.has('ShiftLeft') ||
            keysHeld.has('ShiftRight') ||
            actionTriggerRef.current.boostHeld) &&
          mag > 0.08;

        const cargoWeight = calculateTotalCargoWeight(propsRef.current.inventory);
        const overburdenFactor =
          cargoWeight > propsRef.current.gearStats.maxCargoKg ? 0.68 : 1.0;
        const maxHorizontalSpeed = (isBoosting ? 310 : 235) * overburdenFactor;
        const maxVerticalDepthSpeed = (isBoosting ? 390 : 305) * overburdenFactor;

        if (activeDomain === 'ocean') {
          if (actionTriggerRef.current.boardBoatRequested) {
            actionTriggerRef.current.boardBoatRequested = false;
            isAboardBoat = true;
            hasLeftInitialBoatZone = true;
            boatBoardCooldown = 0;
            diver.x = boatX;
            diver.y = SURFACE_Y - 12;
            diver.vx = 0;
            diver.vy = 0;
            diver.oxygen = propsRef.current.gearStats.maxOxygen;
            setIsAboardBoatUI(true);
            showBannerToast(
              `🚤 보트 탑승! [🎣 낚시찌 내리기 (최대 20초)] 또는 좌/우 끝으로 항해해 해역을 변경하세요!`
            );
          }

          if (actionTriggerRef.current.toggleBoatFishingRequested) {
            actionTriggerRef.current.toggleBoatFishingRequested = false;
            if (!isAboardBoat) {
              isAboardBoat = true;
              hasLeftInitialBoatZone = true;
              boatBoardCooldown = 0;
              diver.x = boatX;
              diver.y = SURFACE_Y - 12;
              diver.vx = 0;
              diver.vy = 0;
              setIsAboardBoatUI(true);
            }
            if (!fishingBobber.active) {
              fishingBobber = {
                active: true,
                x: boatX,
                y: SURFACE_Y + 42,
                vx: 0,
                vy: 165,
                depthMeters: 3,
                biteCooldownSec: 0.35,
                lastHookedSpeciesNameKo: null,
                phase: 'descending',
                descendRemainingSec: FISHING_BOBBER_MAX_DESCEND_SEC,
                forcedAscentRemainingSec: 0,
                retractStartY: SURFACE_Y + 42,
              };
              lastBobberPhaseUISync = 'descending';
              lastBobberSecUISync = FISHING_BOBBER_MAX_DESCEND_SEC;
              setIsBoatFishingUI(true);
              setBobberDepthUI(3);
              setBobberTimerUI({
                phase: 'descending',
                secLeft: FISHING_BOBBER_MAX_DESCEND_SEC,
              });
              sound.playHarpoonShoot();
              showBannerToast(
                `🎣 낚시찌 하강 시작! (최대 ${FISHING_BOBBER_MAX_DESCEND_SEC}초 제한 · 시간 종료 시 ${FISHING_BOBBER_FORCED_ASCENT_SEC}초간 강제 인양)`
              );
            } else if (!canPlayerCancelFishingBobber(fishingBobber)) {
              const remSec = Math.max(1, Math.ceil(fishingBobber.forcedAscentRemainingSec ?? 1));
              showBannerToast(
                `⏳ 20초 시간 초과! 강제 인양 중(${remSec}초 남음)에는 낚시찌를 조작·취소할 수 없습니다!`
              );
            } else {
              fishingBobber.active = false;
              fishingBobber.phase = 'idle';
              lastBobberPhaseUISync = 'idle';
              setIsBoatFishingUI(false);
              setBobberDepthUI(0);
              setBobberTimerUI({ phase: 'idle', secLeft: FISHING_BOBBER_MAX_DESCEND_SEC });
              sound.playPickup();
              showBannerToast('🚤 낚시찌를 보트 위로 회수했습니다!');
            }
          }

          const wantDiveDownNow =
            actionTriggerRef.current.disembarkBoatRequested ||
            (!fishingBobber.active && (keyDownHeld || inputY > 0.22));
          actionTriggerRef.current.disembarkBoatRequested = false;

          const boatStep = stepBoatVoyageAndAutoBoard({
            isAboardBoat,
            hasLeftInitialBoatZone,
            boardCooldownSec: boatBoardCooldown,
            boatX,
            diverX: diver.x,
            diverY: diver.y,
            surfaceY: SURFACE_Y,
            worldWidth: WORLD_WIDTH,
            moveX: 0,
            moveY: fishingBobber.active ? 0 : inputY,
            wantDiveDown: wantDiveDownNow,
            dt: simDt,
            currentRegion: earthSeaZone,
          });

          isAboardBoat = boatStep.isAboardBoat;
          hasLeftInitialBoatZone = boatStep.hasLeftInitialBoatZone;
          boatBoardCooldown = boatStep.boardCooldownSec;

          if (boatStep.justBoarded) {
            diver.x = boatX;
            diver.y = SURFACE_Y - 12;
            diver.vx = 0;
            diver.vy = 0;
            diver.oxygen = propsRef.current.gearStats.maxOxygen;
            setIsAboardBoatUI(true);
            showBannerToast('🚤 보트 자동 탑승! [🎣 낚시찌 내리기 (20초)] 또는 좌/우 해역 항해 가능!');
          } else if (boatStep.justDisembarked) {
            fishingBobber.active = false;
            fishingBobber.phase = 'idle';
            setIsBoatFishingUI(false);
            setBobberDepthUI(0);
            setBobberTimerUI({ phase: 'idle', secLeft: FISHING_BOBBER_MAX_DESCEND_SEC });
            diver.x = boatX;
            diver.y = boatStep.diverY;
            diver.vx = 0;
            diver.vy = 140;
            setIsAboardBoatUI(false);
            showBannerToast(`🤿 [${getCurrentZoneBadgeLabelKo()}] 바다 입수!`);
          }
        } else {
          actionTriggerRef.current.boardBoatRequested = false;
          actionTriggerRef.current.toggleBoatFishingRequested = false;
          actionTriggerRef.current.disembarkBoatRequested = false;
        }

        // Player / Boat / Spaceship / Bobber Movement + Boundary Transitions
        if (activeDomain === 'ocean' && isAboardBoat) {
          if (!fishingBobber.active) {
            boatX = Math.max(82, Math.min(WORLD_WIDTH - 82, boatX + inputX * 360 * simDt));
          }
          diver.x = boatX;
          diver.y = SURFACE_Y - 12;
          diver.vx = fishingBobber.active ? 0 : inputX * 360;
          diver.vy = 0;
          diver.oxygen = propsRef.current.gearStats.maxOxygen;
          if (Math.abs(inputX) > 0.04) {
            diver.facing = inputX > 0 ? 1 : -1;
          }

          if (fishingBobber.active) {
            const prevPhase = fishingBobber.phase ?? 'descending';
            fishingBobber = stepBoatFishingBobber({
              prevState: fishingBobber,
              isAboardBoat,
              boatX,
              surfaceY: SURFACE_Y,
              worldWidth: WORLD_WIDTH,
              worldHeight: WORLD_HEIGHT,
              inputX,
              inputY,
              isBoosting,
              dt: simDt,
            });

            if (!fishingBobber.active) {
              // Completed 10-second mandatory forced ascent!
              lastBobberPhaseUISync = 'idle';
              lastBobberDepthUISync = 0;
              setIsBoatFishingUI(false);
              setBobberDepthUI(0);
              setBobberTimerUI({ phase: 'idle', secLeft: FISHING_BOBBER_MAX_DESCEND_SEC });
              sound.playPickup();
              showBannerToast('🚤 10초 강제 인양 완료! 다시 낚시찌를 내릴 수 있습니다.');
            } else {
              const curPhase = fishingBobber.phase ?? 'descending';
              if (prevPhase === 'descending' && curPhase === 'forced_ascending') {
                sound.playWarningTelegraph();
                showBannerToast(
                  `⏰ 낚시찌 ${FISHING_BOBBER_MAX_DESCEND_SEC}초 제한시간 만료! ${FISHING_BOBBER_FORCED_ASCENT_SEC}초 동안 강제로 올라옵니다!`
                );
              }
              const dispSec =
                curPhase === 'forced_ascending'
                  ? Math.max(1, Math.ceil(fishingBobber.forcedAscentRemainingSec ?? 1))
                  : Math.max(1, Math.ceil(fishingBobber.descendRemainingSec ?? 1));
              if (curPhase !== lastBobberPhaseUISync || dispSec !== lastBobberSecUISync) {
                lastBobberPhaseUISync = curPhase;
                lastBobberSecUISync = dispSec;
                setBobberTimerUI({ phase: curPhase, secLeft: dispSec });
              }
              if (fishingBobber.depthMeters !== lastBobberDepthUISync) {
                lastBobberDepthUISync = fishingBobber.depthMeters;
                setBobberDepthUI(fishingBobber.depthMeters);
              }
            }
          }
        } else {
          if (fishingBobber.active) {
            fishingBobber.active = false;
            fishingBobber.phase = 'idle';
            setIsBoatFishingUI(false);
            setBobberTimerUI({ phase: 'idle', secLeft: FISHING_BOBBER_MAX_DESCEND_SEC });
          }
          const activeBounds = getActivePlayfieldBounds(activeDomain);
          const speedBoostMult =
            activeDomain === 'sky'
              ? skyCraftMode === 'spaceship'
                ? 1.65
                : 1.38
              : activeDomain === 'land'
              ? 1.28
              : 1.0;
          const vertBoostMult =
            activeDomain === 'sky'
              ? skyCraftMode === 'spaceship'
                ? 1.48
                : 1.32
              : activeDomain === 'land'
              ? 0.85
              : 1.05;
          const crispVel = stepDiverCrispVelocity({
            prevVx: diver.vx,
            prevVy: diver.vy,
            inputX,
            inputY,
            maxHorizontalSpeed: maxHorizontalSpeed * speedBoostMult,
            maxVerticalSpeed: maxVerticalDepthSpeed * vertBoostMult,
            dt: simDt,
          });
          diver.vx = crispVel.vx;
          diver.vy = crispVel.vy;

          diver.x = Math.max(82, Math.min(WORLD_WIDTH - 82, diver.x + diver.vx * simDt));
          diver.y = Math.max(
            activeBounds.minPlayerY,
            Math.min(activeBounds.maxPlayerY, diver.y + diver.vy * simDt)
          );
        }

        // RULE 1: Sea Left/Right Horizontal Zone Transition (`바다 좌우 이동하면 해역변경`, swimming OR on boat!)
        if (activeDomain === 'ocean' && !fishingBobber.active) {
          const checkX = isAboardBoat ? boatX : diver.x;
          if (currentPlanetId === 'earth') {
            const seaTrans = stepHorizontalZoneTransition({
              orderedZones: EARTH_SEA_ZONE_ORDER,
              currentZone: earthSeaZone,
              playerX: checkX,
              moveX: inputX,
              worldWidth: WORLD_WIDTH,
            });
            if (seaTrans.zoneChanged) {
              earthSeaZone = seaTrans.nextZone;
              diver.x = seaTrans.nextPlayerX;
              boatX = isAboardBoat ? seaTrans.nextPlayerX : WORLD_WIDTH * 0.5;
              populateCurrentEcosystem(diver.x);
              syncNavigationHudState();
              const seaProf = getOceanRegionProfile(earthSeaZone);
              camX = Math.max(0, Math.min(WORLD_WIDTH - viewW, diver.x - viewW * 0.5));
              sound.playPickup();
              showBannerToast(
                `🌊 ${seaProf.badgeEmoji} [${seaProf.nameKo}] 해역 변경 완료! (${seaProf.subtitleKo})`
              );
            }
          } else {
            const alienSeaTrans = stepHorizontalZoneTransition({
              orderedZones: ['0', '1'] as const,
              currentZone: String(alienZoneIndex % 2) as '0' | '1',
              playerX: checkX,
              moveX: inputX,
              worldWidth: WORLD_WIDTH,
            });
            if (alienSeaTrans.zoneChanged) {
              alienZoneIndex = Number(alienSeaTrans.nextZone);
              diver.x = alienSeaTrans.nextPlayerX;
              boatX = isAboardBoat ? alienSeaTrans.nextPlayerX : WORLD_WIDTH * 0.5;
              populateCurrentEcosystem(diver.x);
              syncNavigationHudState();
              const pProf = getPlanetProfile(currentPlanetId);
              camX = Math.max(0, Math.min(WORLD_WIDTH - viewW, diver.x - viewW * 0.5));
              sound.playPickup();
              showBannerToast(
                `🌊 ${pProf.badgeEmoji} [${pProf.seaZoneNamesKo[alienZoneIndex]}] 외계 해역 변경!`
              );
            }
          }
        }

        // RULE 2: Land Left/Right Horizontal Zone Transition (`땅 좌우 이동하면 초원변경 / 산악지대 / 남극 / 북극 땅`)
        if (activeDomain === 'land') {
          if (currentPlanetId === 'earth') {
            const landTrans = stepHorizontalZoneTransition({
              orderedZones: EARTH_LAND_ZONE_ORDER,
              currentZone: earthLandZone,
              playerX: diver.x,
              moveX: inputX,
              worldWidth: WORLD_WIDTH,
            });
            if (landTrans.zoneChanged) {
              earthLandZone = landTrans.nextZone;
              diver.x = landTrans.nextPlayerX;
              populateCurrentEcosystem(diver.x);
              syncNavigationHudState();
              const landProf = EARTH_LAND_ZONES[earthLandZone];
              camX = Math.max(0, Math.min(WORLD_WIDTH - viewW, diver.x - viewW * 0.5));
              sound.playPickup();
              showBannerToast(
                `${landProf.badgeEmoji} [${landProf.nameKo}] 지역 이동! (${landProf.subtitleKo})`
              );
            }
          } else {
            const alienLandTrans = stepHorizontalZoneTransition({
              orderedZones: ['0', '1'] as const,
              currentZone: String(alienZoneIndex % 2) as '0' | '1',
              playerX: diver.x,
              moveX: inputX,
              worldWidth: WORLD_WIDTH,
            });
            if (alienLandTrans.zoneChanged) {
              alienZoneIndex = Number(alienLandTrans.nextZone);
              diver.x = alienLandTrans.nextPlayerX;
              populateCurrentEcosystem(diver.x);
              syncNavigationHudState();
              const pProf = getPlanetProfile(currentPlanetId);
              camX = Math.max(0, Math.min(WORLD_WIDTH - viewW, diver.x - viewW * 0.5));
              sound.playPickup();
              showBannerToast(
                `🪐 ${pProf.badgeEmoji} [${pProf.landZoneNamesKo[alienZoneIndex]}] 외계 대륙 이동!`
              );
            }
          }
        }

        // RULE 3: Sky Vertical Atmosphere Layers -> Spaceship Breakthrough -> Surrounding Planets -> Planet Entry -> Landing on Ground
        if (activeDomain === 'sky') {
          const prevAtmoLayer = atmosphereLayer;
          const skyStep = stepSkyAtmosphereAndSpaceTransition({
            currentPlanetId,
            prevAtmosphereLayer: atmosphereLayer,
            prevCraftMode: skyCraftMode,
            playerX: diver.x,
            playerY: diver.y,
            moveY: inputY,
            planetEntryCooldownSec,
            dt: simDt,
          });
          planetEntryCooldownSec = skyStep.nextPlanetEntryCooldownSec;

          if (skyStep.landedOnGround) {
            activeDomain = 'land';
            atmosphereLayer = 'troposphere';
            skyCraftMode = 'sky_suit_or_plane';
            diver.x = skyStep.nextPlayerX;
            diver.y = skyStep.nextPlayerY;
            diver.vx = 0;
            diver.vy = 0;
            populateCurrentEcosystem(diver.x);
            syncNavigationHudState();
            const landBounds = getActivePlayfieldBounds('land');
            const focusPos = computeCameraTargetPoint({
              diverX: diver.x,
              diverY: diver.y,
              fishingBobberActive: false,
              fishingBobberX: diver.x,
              fishingBobberY: diver.y,
              viewW,
              viewH,
              worldWidth: WORLD_WIDTH,
              worldHeight: landBounds.worldRenderHeight,
            });
            camX = focusPos.targetCamX;
            camY = focusPos.targetCamY;
            const pProf = getPlanetProfile(currentPlanetId);
            sound.playPickup();
            showBannerToast(
              `🛬 대기권 착륙 완료! [${pProf.nameKo} · ${getCurrentZoneBadgeLabelKo()}] 지상으로 이동했습니다!`
            );
          } else if (skyStep.enteredPlanetAtmosphere !== null) {
            currentPlanetId = skyStep.enteredPlanetAtmosphere;
            activeDomain = 'sky';
            atmosphereLayer = skyStep.nextAtmosphereLayer;
            skyCraftMode = skyStep.nextCraftMode;
            diver.x = skyStep.nextPlayerX;
            diver.y = skyStep.nextPlayerY;
            diver.vx = 0;
            diver.vy = 40;
            diver.oxygen = propsRef.current.gearStats.maxOxygen;
            populateCurrentEcosystem(diver.x);
            syncNavigationHudState();
            const skyBounds = getActivePlayfieldBounds('sky');
            const focusPos = computeCameraTargetPoint({
              diverX: diver.x,
              diverY: diver.y,
              fishingBobberActive: false,
              fishingBobberX: diver.x,
              fishingBobberY: diver.y,
              viewW,
              viewH,
              worldWidth: WORLD_WIDTH,
              worldHeight: skyBounds.worldRenderHeight,
            });
            camX = focusPos.targetCamX;
            camY = focusPos.targetCamY;
            const enteredPlanet = getPlanetProfile(currentPlanetId);
            sound.playPickup();
            if (enteredPlanet.isAlienPlanet && !visitedAlienPlanets.has(currentPlanetId)) {
              visitedAlienPlanets.add(currentPlanetId);
              propsRef.current.onCollectGold(800);
              showBannerToast(
                `🪐 ${enteredPlanet.badgeEmoji} [${enteredPlanet.nameKo}] 대기권 입장 성공! 외계 행성 최초 탐사 보너스 +800G! 아래로 내려가면 착륙합니다!`
              );
            } else {
              showBannerToast(
                `🪐 ${enteredPlanet.badgeEmoji} [${enteredPlanet.nameKo}] 대기권 입장! 상공 생물을 사냥하거나 아래로 내려가 착륙하세요!`
              );
            }
          } else if (skyStep.justBrokeAtmosphereToSpace) {
            atmosphereLayer = 'outer_space';
            skyCraftMode = 'spaceship';
            diver.x = skyStep.nextPlayerX;
            diver.y = skyStep.nextPlayerY;
            diver.oxygen = propsRef.current.gearStats.maxOxygen;
            populateCurrentEcosystem(diver.x);
            syncNavigationHudState();
            sound.playHarpoonShoot();
            showBannerToast(
              '🛸 대기권 돌파! 우주선으로 변경 완료! 우주 공간의 주변 행성(지구·화성·아쿠아리스·제노비아)으로 이동해 입장하세요!'
            );
          } else if (skyStep.nextAtmosphereLayer !== prevAtmoLayer) {
            const returningFromSpace = prevAtmoLayer === 'outer_space';
            atmosphereLayer = skyStep.nextAtmosphereLayer;
            skyCraftMode = skyStep.nextCraftMode;
            if (returningFromSpace) {
              populateCurrentEcosystem(diver.x);
            }
            syncNavigationHudState();
            showBannerToast(getAtmosphereLayerLabelKo(atmosphereLayer, currentPlanetId));
          }
        }

        const activeWepSpec = WEAPON_CATALOG[weaponStateRef.current.selectedWeapon];
        const activeTierSpec = getWeaponUpgradeTier(propsRef.current.weaponLevel);
        const currentMaxRange =
          195 * activeTierSpec.rangeMultiplier * activeWepSpec.rangeMultiplier;

        // Compute 360-degree directional kinematic pose with deterministic inputX facing
        const pose = computeDiverKinematicPose(
          diver.vx,
          diver.vy,
          diver.tiltRad,
          diver.facing,
          simDt,
          inputX
        );
        diver.facing = pose.facing;
        diver.tiltRad = pose.tiltRad;
        diver.swimIntensity = pose.swimIntensity;
        diver.compassDir = pose.compassDir;
        diver.headingDeg = pose.headingDeg;

        const speedNow = Math.hypot(diver.vx, diver.vy);
        diver.swimCycle += (2.85 + speedNow * (isBoosting ? 0.095 : 0.072)) * simDt;

        if (mag > 0.05) {
          diver.aimAngle = Math.atan2(
            inputY,
            Math.abs(inputX) > 0.04 ? inputX : diver.facing * 0.15
          );
        } else if (now - pointerLastMovedAt < 400 && !hasManualMove) {
          diver.aimAngle = Math.atan2(pointerWorldY - diver.y, pointerWorldX - diver.x);
        }

        // AUTO-HARPOON ON STOP WHEN CREATURE NEARBY
        if (autoFireCooldown > 0) {
          autoFireCooldown = Math.max(0, autoFireCooldown - simDt);
        }
        if (hasManualMove) {
          hasMovedSinceStop = true;
        }

        const autoTarget = selectAutoHarpoonTarget({
          diverX: diver.x,
          diverY: diver.y,
          maxRange: currentMaxRange * (activeDomain !== 'ocean' ? 1.35 : 1.0),
          candidates: fishes.map((f) => ({
            uid: f.uid,
            x: f.x,
            y: f.y,
            koTimer: f.koTimer,
            radius: f.species.radius,
          })),
        });

        currentAutoTargetUid = autoTarget ? autoTarget.uid : null;
        const lockedFishObj = autoTarget
          ? fishes.find((f) => f.uid === autoTarget.uid) ?? null
          : null;

        if (!hasManualMove && !isAboardBoat && hasMovedSinceStop) {
          if (autoTarget && lockedFishObj) {
            diver.aimAngle = autoTarget.angle;
            diver.facing = Math.cos(autoTarget.angle) >= 0 ? 1 : -1;
            if (harpoon.state === 'idle' && autoFireCooldown <= 0) {
              launchWeapon(autoTarget.angle);
              autoFireCooldown = Math.max(0.11, 0.22 - (propsRef.current.weaponLevel - 1) * 0.02);
            }
          } else if (speedNow < 22) {
            hasMovedSinceStop = false;
          }
        }

        if (autoHarpoonBadgeRef.current) {
          autoHarpoonBadgeRef.current.textContent = lockedFishObj
            ? `🎯 자동조준: ${lockedFishObj.species.nameKo}`
            : '🎯 정지 시 자동 사격 ON';
        }

        if (poseBadgeRef.current) {
          poseBadgeRef.current.textContent =
            diver.compassDir === 'IDLE'
              ? '360° 대기'
              : `${diver.compassDir} (${diver.headingDeg}°)`;
        }
        if (stickKnobRef.current) {
          const knobX = Math.round(inputX * 36);
          const knobY = Math.round(inputY * 36);
          stickKnobRef.current.style.transform = `translate(${knobX}px, ${knobY}px)`;
        }

        if (activeDomain === 'ocean') {
          if (speedNow > 32) {
            diver.finBubbleTimer += simDt * (isBoosting ? 2.1 : 1.0);
            if (diver.finBubbleTimer >= 0.11) {
              diver.finBubbleTimer = 0;
              const moveRad = Math.atan2(diver.vy, diver.vx);
              const finX = diver.x - Math.cos(moveRad) * 24 + (Math.random() - 0.5) * 8;
              const finY = diver.y - Math.sin(moveRad) * 24 + (Math.random() - 0.5) * 8;
              spawnParticles(
                finX,
                finY,
                isBoosting ? 2 : 1,
                isBoosting ? 'rgba(56, 189, 248, 0.82)' : 'rgba(186, 230, 253, 0.65)',
                15,
                45,
                isBoosting ? 3.0 : 2.2
              );
            }
          }

          diver.bubbleTimer += simDt;
          if (diver.bubbleTimer >= 0.42) {
            diver.bubbleTimer = 0;
            const headWorldX = diver.x + Math.sin(diver.tiltRad) * diver.facing * 16;
            const headWorldY = diver.y - Math.cos(diver.tiltRad) * 16;
            spawnParticles(
              headWorldX,
              headWorldY,
              1,
              'rgba(224, 242, 254, 0.78)',
              12,
              28,
              2.6
            );
          }
        } else if (activeDomain === 'land' && speedNow > 30) {
          diver.finBubbleTimer += simDt * (isBoosting ? 2.2 : 1.1);
          if (diver.finBubbleTimer >= 0.12) {
            diver.finBubbleTimer = 0;
            const isSnow =
              currentPlanetId === 'earth' &&
              (earthLandZone === 'arctic_land' || earthLandZone === 'antarctic_land');
            spawnParticles(
              diver.x - diver.facing * 10,
              diver.y + 20,
              isBoosting ? 3 : 1,
              isSnow
                ? 'rgba(226, 232, 240, 0.75)'
                : currentPlanetId !== 'earth'
                ? 'rgba(192, 132, 252, 0.55)'
                : 'rgba(217, 119, 6, 0.5)',
              10,
              32,
              isBoosting ? 3.4 : 2.4
            );
          }
        } else if (activeDomain === 'sky' && speedNow > 25) {
          diver.finBubbleTimer += simDt * (isBoosting ? 2.4 : 1.3);
          if (diver.finBubbleTimer >= 0.1) {
            diver.finBubbleTimer = 0;
            spawnParticles(
              diver.x - diver.facing * 42,
              diver.y + 3,
              isBoosting ? 2 : 1,
              skyCraftMode === 'spaceship'
                ? 'rgba(34, 211, 238, 0.85)'
                : 'rgba(248, 250, 252, 0.7)',
              8,
              26,
              2.6
            );
          }
        }

        diver.scaleX += (1 - diver.scaleX) * Math.min(1, dt * 10);
        diver.scaleY += (1 - diver.scaleY) * Math.min(1, dt * 10);

        if (diver.hurtFlash > 0) diver.hurtFlash = Math.max(0, diver.hurtFlash - dt);
        if (diver.invulnTimer > 0) diver.invulnTimer = Math.max(0, diver.invulnTimer - dt);
        if (diver.inkBlindTimer > 0) {
          diver.inkBlindTimer = Math.max(0, diver.inkBlindTimer - dt);
        }
        if (inkBlindOverlayRef.current) {
          inkBlindOverlayRef.current.style.opacity =
            diver.inkBlindTimer > 0 ? Math.min(0.78, diver.inkBlindTimer * 0.45).toFixed(2) : '0';
        }

        const drainsOxygenByDepth = activeDomain === 'ocean';
        const depthM = fishingBobber.active
          ? fishingBobber.depthMeters
          : calculateDepthMeters(diver.y, SURFACE_Y);
        if (drainsOxygenByDepth && depthM > maxDepthRecorded) {
          maxDepthRecorded = depthM;
          propsRef.current.onUpdateMaxDepth(depthM);
        }

        // Depth Milestone Random Events in Ocean
        const triggeredMilestone = drainsOxygenByDepth
          ? checkTriggeredDepthMilestone(depthM, unlockedDepthMilestones)
          : null;
        if (triggeredMilestone !== null) {
          unlockedDepthMilestones.add(triggeredMilestone);
          const eventSpec = rollDepthMilestoneEvent(triggeredMilestone, Math.random());
          propsRef.current.onCollectGold(eventSpec.bonusGold);
          sound.playPickup();

          const spawnEventX = Math.max(
            220,
            Math.min(WORLD_WIDTH - 220, diver.x + diver.facing * 95)
          );
          const spawnEventY = Math.min(WORLD_HEIGHT - 140, diver.y + 28);

          if (eventSpec.kind === 'sunken_treasure_chest') {
            pickups.push({
              uid: nextUid++,
              kind: 'sunken_treasure_chest',
              x: spawnEventX,
              y: spawnEventY,
              collected: false,
              respawnTimer: 0,
              bobOffset: triggeredMilestone * 0.3,
              milestoneMeters: triggeredMilestone,
              goldReward: eventSpec.treasureChestGold,
            });
            spawnParticles(spawnEventX, spawnEventY, 22, '#facc15', 45, 165, 4.5);
          } else if (eventSpec.kind === 'oxygen_refill_node') {
            pickups.push({
              uid: nextUid++,
              kind: 'oxygen_refill_node',
              x: spawnEventX,
              y: spawnEventY,
              collected: false,
              respawnTimer: 0,
              bobOffset: triggeredMilestone * 0.4,
              milestoneMeters: triggeredMilestone,
              nodeDurationTimer: eventSpec.oxygenNodeDurationSec,
            });
            spawnParticles(spawnEventX, spawnEventY, 22, '#38bdf8', 45, 165, 4.5);
          } else {
            const rareSpecies =
              FISH_CATALOG.find((sp) => sp.id === eventSpec.rareSpeciesId) ??
              FISH_CATALOG.find((sp) => sp.id === 'coelacanth')!;
            const rareMaxHp = computePhysiqueScaledMaxHp(rareSpecies);
            fishes.push({
              uid: nextUid++,
              species: rareSpecies,
              x: spawnEventX,
              y: spawnEventY,
              vx: -diver.facing * rareSpecies.speed * 0.55,
              vy: 0,
              hp: rareMaxHp,
              maxHp: rareMaxHp,
              facing: (-diver.facing) as 1 | -1,
              phaseOffset: triggeredMilestone * 0.5,
              hitFlashTimer: 0,
              grimaceTimer: 0,
              koTimer: 0,
              netted: false,
              aiState: 'patrol',
              aiTimer: 0,
              lockAngle: 0,
              isMilestoneRareEvent: true,
              milestoneMeters: triggeredMilestone,
            });
            spawnParticles(spawnEventX, spawnEventY, 24, '#2dd4bf', 50, 170, 4.5);
          }

          showBannerToast(`🎲 ${eventSpec.titleKo} — ${eventSpec.descriptionKo}`);
          if (milestoneHintRef.current) {
            milestoneHintRef.current.textContent = `🎲 ${eventSpec.titleKo}`;
          }
        }

        if (!drainsOxygenByDepth) {
          if (diver.hurtFlash > 0) {
            diver.outOfCombatTimer = 0;
          } else {
            diver.outOfCombatTimer = (diver.outOfCombatTimer ?? 0) + simDt;
            if (diver.outOfCombatTimer >= 3.2) {
              diver.oxygen = Math.min(
                propsRef.current.gearStats.maxOxygen,
                diver.oxygen + simDt * 2.8
              );
            }
          }
        } else if (depthM <= 4) {
          diver.oxygen = Math.min(
            propsRef.current.gearStats.maxOxygen,
            diver.oxygen + simDt * 24
          );
        } else {
          const drain = calculateOxygenDrainPerSecond(
            depthM,
            propsRef.current.gearStats.safeDepthMeters,
            isBoosting
          );
          diver.oxygen = Math.max(0, diver.oxygen - drain * simDt);
        }

        if (diver.ghostOxygen > diver.oxygen) {
          diver.ghostOxygen = Math.max(diver.oxygen, diver.ghostOxygen - dt * 22);
        } else {
          diver.ghostOxygen = diver.oxygen;
        }

        if (diver.oxygen <= 0) {
          sound.playDefeat();
          propsRef.current.onOxygenDepleted();
          return;
        }

        const maxO2 = propsRef.current.gearStats.maxOxygen;
        const o2Pct = Math.max(0, Math.min(100, (diver.oxygen / maxO2) * 100));
        const ghostPct = Math.max(0, Math.min(100, (diver.ghostOxygen / maxO2) * 100));
        const gaugePrefix =
          activeDomain === 'ocean' ? 'O2' : activeDomain === 'land' ? 'HP' : '기체';
        const skyAltMeters = Math.max(0, Math.round((SKY_GROUND_SURFACE_Y - diver.y) * 1.6));
        const locationBadgeText =
          activeDomain === 'ocean'
            ? `${depthM}m`
            : activeDomain === 'land'
            ? getCurrentZoneBadgeLabelKo()
            : atmosphereLayer === 'outer_space'
            ? `우주 ${skyAltMeters}km`
            : `고도 ${skyAltMeters}m`;

        if (o2LabelRef.current) {
          o2LabelRef.current.textContent = gaugePrefix;
        }
        if (o2ValueRef.current) {
          o2ValueRef.current.textContent = `${Math.round(diver.oxygen)}`;
        }
        if (o2BarRef.current) {
          o2BarRef.current.style.transform = `scaleX(${(o2Pct / 100).toFixed(3)})`;
          o2BarRef.current.style.backgroundColor =
            o2Pct < 25 ? '#f43f5e' : o2Pct < 50 ? '#f59e0b' : drainsOxygenByDepth ? '#38bdf8' : '#22c55e';
        }
        if (o2GhostBarRef.current) {
          o2GhostBarRef.current.style.transform = `scaleX(${(ghostPct / 100).toFixed(3)})`;
        }
        if (lowO2VignetteRef.current) {
          lowO2VignetteRef.current.style.opacity = o2Pct < 28 ? '1' : '0';
        }
        if (depthValueRef.current) {
          depthValueRef.current.textContent = locationBadgeText;
        }
        const zone = getDepthZoneName(depthM);
        if (zoneLabelRef.current) {
          zoneLabelRef.current.textContent = zone.nameKo;
        }
        if (milestoneHintRef.current && unlockedDepthMilestones.size === 0) {
          milestoneHintRef.current.textContent = `해녀 채집(조개·진주·성게·난파선·문화재) & ${zone.milestoneHintKo}`;
        }

        // Haenyeo Seabed Foraging Nodes
        const harvestForageNode = (fn: SeabedForageNode) => {
          if (fn.collected) return;
          const outcome = resolveForageHarvest({
            kind: fn.kind,
            depthMeters: depthM,
            rngValue: Math.random(),
            relicIndex: fn.relicIndex,
          });
          fn.collected = true;
          fn.respawnTimer = outcome.respawnSec;
          propsRef.current.onCollectGold(outcome.goldEarned);
          diver.oxygen = Math.min(maxO2, diver.oxygen + outcome.oxygenBonus);
          if (outcome.ammoBonus > 0) {
            setAmmoCounts((prev) => ({
              net_gun: prev.net_gun + outcome.ammoBonus,
              tranq_rifle: prev.tranq_rifle + outcome.ammoBonus,
            }));
          }
          if (outcome.speciesRewardId) {
            propsRef.current.onCatchFish(outcome.speciesRewardId, 3);
            const spObj = FISH_CATALOG.find((s) => s.id === outcome.speciesRewardId);
            if (spObj) {
              showCatchCard(spObj, 3);
            }
          }
          if (fn.kind === 'giant_clam') {
            forageStats.clams++;
            if (outcome.pearlDiscovered) forageStats.pearls++;
          } else if (fn.kind === 'spiny_urchin') {
            forageStats.urchins++;
          } else if (fn.kind === 'ancient_shipwreck') {
            forageStats.shipwrecks++;
          } else if (fn.kind === 'cultural_relic') {
            forageStats.relics++;
          }
          syncForageHud();
          sound.playPickup();
          spawnParticles(
            fn.x,
            fn.y,
            outcome.pearlDiscovered ? 28 : 18,
            outcome.pearlDiscovered
              ? '#fef08a'
              : fn.kind === 'cultural_relic'
              ? '#5eead4'
              : '#38bdf8',
            55,
            195,
            4.5
          );
          showBannerToast(`${outcome.titleKo} — ${outcome.descriptionKo}`);
        };

        for (const fn of forageNodes) {
          if (fn.collected) {
            fn.respawnTimer = Math.max(0, fn.respawnTimer - simDt);
            if (fn.respawnTimer <= 0) {
              fn.collected = false;
              spawnParticles(fn.x, fn.y, 8, '#5eead4', 20, 80, 3);
            }
            continue;
          }
          const distToDiver = Math.hypot(fn.x - diver.x, fn.y - diver.y);
          const triggerRadius = fn.kind === 'ancient_shipwreck' ? 74 : 56;
          if (distToDiver <= triggerRadius) {
            harvestForageNode(fn);
          }
        }

        // Benthic Marine Flora & Fauna Hazards
        for (const bh of benthicHazards) {
          bh.phase += simDt * 3.0;
          if (diver.invulnTimer <= 0) {
            const distH = Math.hypot(diver.x - bh.x, diver.y - bh.y);
            if (distH < bh.radius + 14) {
              diver.oxygen = applyOxygenDamage(
                diver.oxygen,
                bh.stingDamage,
                propsRef.current.gearStats.damageReduction
              );
              const pushAng = Math.atan2(diver.y - bh.y, diver.x - bh.x);
              diver.vx += Math.cos(pushAng) * 195;
              diver.vy += Math.sin(pushAng) * 195;
              diver.hurtFlash = 0.22;
              diver.invulnTimer = 0.95;
              cameraTrauma = Math.min(1, cameraTrauma + 0.45);
              sound.playPlayerHurt();
              spawnParticles(diver.x, diver.y, 16, '#e879f9', 60, 180, 4);
              showBannerToast('⚠️ 해저 독성 동식물(맹독 말미잘·불산호) 접촉! 지형을 피해 유영하세요!');
            }
          }
        }

        // Pickup Respawn Timer + Milestone Event Pickups + Collisions
        for (const item of pickups) {
          if (item.kind === 'sunken_treasure_chest') {
            if (item.collected) continue;
            const dist = Math.hypot(item.x - diver.x, item.y - diver.y);
            if (dist < 62) {
              item.collected = true;
              const chestGold = item.goldReward ?? 180;
              propsRef.current.onCollectGold(chestGold);
              setAmmoCounts((prev) => ({
                net_gun: prev.net_gun + 2,
                tranq_rifle: prev.tranq_rifle + 2,
              }));
              sound.playPickup();
              spawnParticles(item.x, item.y, 26, '#facc15', 65, 195, 5);
              showBannerToast(
                `👑 [${item.milestoneMeters ?? 30}m 침몰 보물상자 개봉!] +${chestGold}G 골드 & 특수 탄약 +2 획득!`
              );
            }
            continue;
          }

          if (item.kind === 'oxygen_refill_node') {
            if (item.collected) continue;
            item.nodeDurationTimer = Math.max(0, (item.nodeDurationTimer ?? 28) - simDt);
            if (item.nodeDurationTimer <= 0) {
              item.collected = true;
              continue;
            }
            const dist = Math.hypot(item.x - diver.x, item.y - diver.y);
            if (dist < 140) {
              diver.oxygen = Math.min(maxO2, diver.oxygen + simDt * 36);
            }
            if (dist < 62) {
              item.collected = true;
              diver.oxygen = maxO2;
              propsRef.current.onCollectGold(60);
              sound.playPickup();
              spawnParticles(item.x, item.y, 24, '#38bdf8', 60, 190, 4.8);
              showBannerToast(
                `🫧 [${item.milestoneMeters ?? 30}m 산소 충전 노드 가동!] 산소 100% 즉시 완충 & 탐사 보너스 +60G!`
              );
            }
            continue;
          }

          if (item.kind === 'whale_poop') {
            if (item.collected) continue;
            item.y = Math.min(WORLD_HEIGHT - 125, item.y + 14 * simDt);
            const dist = Math.hypot(item.x - diver.x, item.y - diver.y);
            if (dist < 58) {
              item.collected = true;
              const poopOutcome = resolveWhalePoopCollectOutcome(
                calculateDepthMeters(item.y, SURFACE_Y),
                item.whaleNameKo ?? '대형 고래'
              );
              propsRef.current.onCollectGold(poopOutcome.goldEarned);
              diver.oxygen = Math.min(maxO2, diver.oxygen + poopOutcome.oxygenBonus);
              sound.playPickup();
              spawnParticles(item.x, item.y, 24, '#f59e0b', 55, 185, 4.5);
              showBannerToast(`${poopOutcome.titleKo} — ${poopOutcome.descriptionKo}`);
            }
            continue;
          }

          if (item.collected) {
            const stepped = stepPickupRespawn(item.collected, item.respawnTimer, simDt);
            item.collected = stepped.collected;
            item.respawnTimer = stepped.respawnTimer;
            if (stepped.justRespawned) {
              spawnParticles(item.x, item.y, 8, '#38bdf8', 25, 95, 3);
            }
            continue;
          }
          const dist = Math.hypot(item.x - diver.x, item.y - diver.y);
          if (dist < 54) {
            item.collected = true;
            item.respawnTimer = getPickupRespawnDuration(item.kind);
            sound.playPickup();
            if (item.kind === 'o2_capsule') {
              diver.oxygen = Math.min(maxO2, diver.oxygen + 65);
              spawnParticles(item.x, item.y, 16, '#38bdf8', 50, 160, 4);
              showBannerToast('산소통 캡슐 획득! (+65 O2 · 5.5초 후 재생성)');
            } else if (item.kind === 'weapon_crate') {
              const upgradeOutcome = resolveWeaponCratePickup(
                propsRef.current.weaponLevel,
                activeDomain
              );
              if (upgradeOutcome.upgraded) {
                propsRef.current.weaponLevel = upgradeOutcome.nextLevel;
                propsRef.current.onUpgradeWeapon(upgradeOutcome.nextLevel);
              }
              if (upgradeOutcome.bonusGold > 0) {
                propsRef.current.onCollectGold(upgradeOutcome.bonusGold);
              }
              setAmmoCounts((prev) => ({
                net_gun: prev.net_gun + upgradeOutcome.ammoBonus,
                tranq_rifle: prev.tranq_rifle + upgradeOutcome.ammoBonus,
              }));
              if (activeDomain !== 'ocean') {
                diver.oxygen = Math.min(maxO2, diver.oxygen + 30);
              }
              sound.playWeaponUpgrade();
              cameraTrauma = Math.min(1, cameraTrauma + 0.32);
              attackShockwaves.push({
                x: item.x,
                y: item.y,
                kind: 'puffer_burst',
                angle: 0,
                life: 0,
                maxLife: 0.48,
                maxRadius: 82,
                color: upgradeOutcome.tierSpec.badgeColor,
              });
              spawnParticles(
                item.x,
                item.y,
                30,
                upgradeOutcome.tierSpec.badgeColor,
                70,
                225,
                4.8
              );
              spawnParticles(diver.x, diver.y, 16, '#fef08a', 50, 170, 3.8);
              natureCallouts.push({
                x: diver.x,
                y: diver.y - 36,
                text: `⚔️ ${upgradeOutcome.headlineKo}`,
                color: upgradeOutcome.tierSpec.badgeColor,
                life: 0,
                maxLife: 2.1,
              });
              showBannerToast(
                `⚔️ ${upgradeOutcome.headlineKo} — ${upgradeOutcome.detailKo}`
              );
            } else {
              propsRef.current.onCollectGold(90);
              if (activeDomain !== 'ocean') {
                diver.oxygen = Math.min(maxO2, diver.oxygen + 20);
              }
              spawnParticles(item.x, item.y, 16, '#fbbf24', 60, 180, 4.5);
              showBannerToast(
                activeDomain === 'ocean'
                  ? '황금 진주상자 발견! (+90G)'
                  : '야생 탐사 황금 보급상자 발견! (+90G & +20 회복)'
              );
            }
          }
        }

        // Harpoon / Net Gun / Tranq Rifle / Firearm / Spaceship Plasma Projectile State Machine
        if (harpoon.state === 'extending') {
          const stepX = harpoon.vx * simDt;
          const stepY = harpoon.vy * simDt;
          harpoon.x += stepX;
          harpoon.y += stepY;
          harpoon.distTraveled += Math.hypot(stepX, stepY);

          const wepSpec = WEAPON_CATALOG[harpoon.weaponFired];

          for (const fn of forageNodes) {
            if (fn.collected) continue;
            if (Math.hypot(fn.x - harpoon.x, fn.y - harpoon.y) <= 36) {
              harvestForageNode(fn);
              harpoon.state = 'retracting';
              break;
            }
          }

          // Trigger grimacing reaction on underwater flora (corals & swaying kelp) when struck by weapon projectiles!
          if (activeDomain === 'ocean') {
            for (const c of coralStructures) {
              const cd = Math.hypot(c.x - harpoon.x, c.y - c.radius * 0.3 - harpoon.y);
              if (cd <= c.radius + 26 && (c.grimaceTimer ?? 0) < 0.35) {
                c.grimaceTimer = 1.25;
                spawnParticles(c.x, c.y - c.radius * 0.35, 8, c.color, 30, 110, 3.0);
              }
            }
            for (const k of kelps) {
              if (
                Math.abs(k.x - harpoon.x) <= 34 &&
                harpoon.y >= k.baseY - k.height - 16 &&
                harpoon.y <= k.baseY + 12 &&
                (k.grimaceTimer ?? 0) < 0.35
              ) {
                k.grimaceTimer = 1.25;
                spawnParticles(k.x, Math.max(k.baseY - k.height, harpoon.y), 8, k.hue, 28, 105, 3.0);
              }
            }
          }

          if (harpoon.state === 'extending') {
            for (const f of fishes) {
              if (f.koTimer > 0) continue;
              const d = Math.hypot(f.x - harpoon.x, f.y - harpoon.y);
              const hitRadius =
                harpoon.weaponFired === 'net_gun'
                  ? f.species.radius + 26
                  : f.species.radius + 15;

              if (d <= hitRadius) {
                const hitTierSpec = getWeaponUpgradeTier(propsRef.current.weaponLevel);
                const dmg = Math.round(
                  24 * hitTierSpec.damageMultiplier * wepSpec.damageMultiplier
                );
                const curWeight = calculateTotalCargoWeight(propsRef.current.inventory);
                const hitOutcome = resolveFishHitOutcome({
                  currentHp: f.hp,
                  damage: dmg,
                  speciesTier: f.species.tier,
                  weaponType: harpoon.weaponFired,
                  currentCargoWeightKg: curWeight,
                  maxCargoKg: propsRef.current.gearStats.maxCargoKg,
                  fishWeightKg: f.species.weightKg,
                });

                f.hp = hitOutcome.nextHp;
                f.hitFlashTimer = 0.12;
                f.grimaceTimer = 1.15;
                f.provoked = true;
                f.vx += Math.cos(harpoon.angle) * 130;
                f.vy += Math.sin(harpoon.angle) * 130;

                if (harpoon.weaponFired === 'net_gun' && f.species.tier <= 2) {
                  f.netted = true;
                }

                if (hitOutcome.defeated) {
                  const stars: 1 | 2 | 3 = wepSpec.guaranteedThreeStar ? 3 : 2;
                  f.koTimer = hitOutcome.koDurationSec;
                  harpoon.state = 'impaled';
                  harpoon.caughtFishUid = f.uid;
                  harpoon.stateTimer = 0.24;
                  hitstopTimer = 0.06;
                  cameraTrauma = Math.min(1, cameraTrauma + 0.45);
                  sound.playFishCatch();
                  spawnParticles(f.x, f.y, 24, hitTierSpec.tipColor, 70, 220, 4.5);
                  propsRef.current.onCatchFish(f.species.id, stars);
                  showCatchCard(f.species, stars);
                  if (hitOutcome.harvestMode === 'salvage_drone') {
                    showBannerToast(
                      `🚁 인양 드론 포획 성공! [${f.species.nameKo} ${f.species.weightKg}kg] 동물도감책 기록 완료!`
                    );
                  }
                } else {
                  const isGunHit = activeDomain !== 'ocean';
                  harpoon.state = isGunHit ? 'idle' : 'retracting';
                  hitstopTimer = 0.04;
                  cameraTrauma = Math.min(1, cameraTrauma + 0.25);
                  sound.playHarpoonHit();
                  spawnParticles(
                    f.x,
                    f.y,
                    propsRef.current.weaponLevel >= 3 ? 16 : 12,
                    propsRef.current.weaponLevel >= 2 ? hitTierSpec.tipColor : '#ffffff',
                    50,
                    185,
                    3.8
                  );
                  if (propsRef.current.weaponLevel >= 4) {
                    attackShockwaves.push({
                      x: f.x,
                      y: f.y,
                      kind: 'puffer_burst',
                      angle: 0,
                      life: 0,
                      maxLife: 0.26,
                      maxRadius: 34 + propsRef.current.weaponLevel * 6,
                      color: hitTierSpec.badgeColor,
                    });
                  }
                }
                break;
              }
            }
          }

          const isGunRange = activeDomain !== 'ocean';
          const rangeTierSpec = getWeaponUpgradeTier(propsRef.current.weaponLevel);
          const maxR =
            195 *
            rangeTierSpec.rangeMultiplier *
            wepSpec.rangeMultiplier *
            (isGunRange ? 1.55 : 1.0);
          if (harpoon.state === 'extending' && harpoon.distTraveled >= maxR) {
            harpoon.state = isGunRange ? 'idle' : 'retracting';
          }
        } else if (harpoon.state === 'impaled') {
          harpoon.stateTimer -= simDt;
          const caught = fishes.find((f) => f.uid === harpoon.caughtFishUid);
          if (caught) {
            caught.x += (diver.x - caught.x) * Math.min(1, simDt * 14);
            caught.y += (diver.y - caught.y) * Math.min(1, simDt * 14);
            harpoon.x = caught.x;
            harpoon.y = caught.y;
          }
          if (harpoon.stateTimer <= 0) {
            harpoon.state = 'idle';
          }
        } else if (harpoon.state === 'retracting') {
          const dx = diver.x - harpoon.x;
          const dy = diver.y - harpoon.y;
          const d = Math.hypot(dx, dy);
          if (d < 28) {
            harpoon.state = 'idle';
          } else {
            const retSpeed = 900;
            harpoon.x += (dx / d) * retSpeed * simDt;
            harpoon.y += (dy / d) * retSpeed * simDt;
          }
        }

        // Boat Fishing Bobber Lure & Hook Bite Detection (ACTIVE ONLY DURING 20s DESCENDING WINDOW — disabled during 10s forced ascent!)
        if (
          fishingBobber.active &&
          isAboardBoat &&
          fishingBobber.phase !== 'forced_ascending'
        ) {
          const hookX = fishingBobber.x;
          const hookY = fishingBobber.y + 22;

          for (const fn of forageNodes) {
            if (fn.collected) continue;
            if (Math.hypot(fn.x - hookX, fn.y - hookY) <= 44) {
              harvestForageNode(fn);
              break;
            }
          }

          for (const item of pickups) {
            if (item.collected || item.kind !== 'whale_poop') continue;
            if (Math.hypot(item.x - hookX, item.y - hookY) <= 46) {
              item.collected = true;
              const poopOutcome = resolveWhalePoopCollectOutcome(
                calculateDepthMeters(item.y, SURFACE_Y),
                item.whaleNameKo ?? '대형 고래'
              );
              propsRef.current.onCollectGold(poopOutcome.goldEarned);
              sound.playPickup();
              spawnParticles(item.x, item.y, 24, '#f59e0b', 55, 185, 4.5);
              showBannerToast(`🎣 ${poopOutcome.titleKo} — ${poopOutcome.descriptionKo}`);
              break;
            }
          }

          for (const f of fishes) {
            if (f.koTimer > 0) continue;
            const dHook = Math.hypot(f.x - hookX, f.y - hookY);
            if (dHook < 210) {
              const lureAng = Math.atan2(hookY - f.y, hookX - f.x);
              f.vx += Math.cos(lureAng) * f.species.speed * 1.35 * simDt;
              f.vy += Math.sin(lureAng) * f.species.speed * 1.35 * simDt;
              f.facing = Math.cos(lureAng) >= 0 ? 1 : -1;
            }
            if (dHook <= f.species.radius + 32 && fishingBobber.biteCooldownSec <= 0) {
              f.koTimer = 0.26;
              fishingBobber.biteCooldownSec = 0.75;
              fishingBobber.lastHookedSpeciesNameKo = f.species.nameKo;
              hitstopTimer = 0.04;
              cameraTrauma = Math.min(1, cameraTrauma + 0.35);
              sound.playFishCatch();
              spawnParticles(hookX, hookY, 22, '#facc15', 65, 200, 4.5);
              propsRef.current.onCatchFish(f.species.id, 3);
              showCatchCard(f.species, 3);
              showBannerToast(
                `🎣 보트 낚시 입질 성공! [★★★ ${f.species.nameKo}] 포획! (수심 ${fishingBobber.depthMeters}m)`
              );
              break;
            }
          }
        }

        const camBounds = getActivePlayfieldBounds(activeDomain);
        const camTarget = computeCameraTargetPoint({
          diverX: diver.x,
          diverY: diver.y,
          fishingBobberActive: fishingBobber.active,
          fishingBobberX: fishingBobber.x,
          fishingBobberY: fishingBobber.y,
          viewW,
          viewH,
          worldWidth: WORLD_WIDTH,
          worldHeight: camBounds.worldRenderHeight,
        });
        const camLerp = fishingBobber.active ? Math.min(1, dt * 12) : Math.min(1, dt * 8);
        camX += (camTarget.targetCamX - camX) * camLerp;
        camY += (camTarget.targetCamY - camY) * camLerp;
      }

      // 3. FISH & PREDATOR AI POLICIES + SIGNATURE ATTACK PATTERNS
      const worldDt = currentAppState === 'title' ? dt : simDt;
      if (worldDt > 0) {
        if (currentAppState === 'playing' && arrivalSafeGraceTimer > 0) {
          arrivalSafeGraceTimer = Math.max(0, arrivalSafeGraceTimer - worldDt);
        }
        const playBounds = getActivePlayfieldBounds(activeDomain);
        let activeAttackers = 0;
        let activeFightsCount = 0;
        let activeHuntsCount = 0;
        let activeLovesCount = 0;
        for (const f of fishes) {
          if (f.aiState === 'windup' || f.aiState === 'attack') {
            activeAttackers++;
          }
          if (f.rivalTargetUid && (f.rivalBrawlTimer ?? 0) > 0) {
            activeFightsCount++;
          }
          if (f.natureMode === 'hunting_prey') {
            activeHuntsCount++;
          }
          if (f.natureMode === 'courting_love') {
            activeLovesCount++;
          }
        }

        const pendingNewborns: ActiveFish[] = [];

        // Step floating nature callouts ("🍼 새끼 탄생!", "🍖 포식 완료!")
        for (let ci = natureCallouts.length - 1; ci >= 0; ci--) {
          const nc = natureCallouts[ci];
          nc.life += worldDt;
          nc.y -= worldDt * 18;
          if (nc.life >= nc.maxLife) {
            natureCallouts.splice(ci, 1);
          }
        }

        // Step flora grimace timers (corals & kelp)
        for (const c of coralStructures) {
          if ((c.grimaceTimer ?? 0) > 0) {
            c.grimaceTimer = Math.max(0, (c.grimaceTimer ?? 0) - dt);
          }
        }
        for (const k of kelps) {
          if ((k.grimaceTimer ?? 0) > 0) {
            k.grimaceTimer = Math.max(0, (k.grimaceTimer ?? 0) - dt);
          }
        }

        for (let i = fishes.length - 1; i >= 0; i--) {
          const f = fishes[i];
          if (f.hitFlashTimer > 0) f.hitFlashTimer = Math.max(0, f.hitFlashTimer - dt);
          if (f.grimaceTimer > 0) f.grimaceTimer = Math.max(0, f.grimaceTimer - dt);

          // Failsafe: Only award catch to player if defeated by the player (NOT devoured by a wild predator!)
          if (f.hp <= 0 && f.koTimer <= 0 && !f.eatenByPredator) {
            f.koTimer = 0.32;
            propsRef.current.onCatchFish(f.species.id, 2);
            showCatchCard(f.species, 2);
          }

          if (f.koTimer > 0) {
            f.koTimer -= worldDt;
            if (f.koTimer <= 0) {
              if (f.isMilestoneRareEvent || (f.eatenByPredator && f.isBornOffspring)) {
                fishes.splice(i, 1);
              } else {
                // Respawn a fresh wild animal of the same regional species at an outer habitat boundary
                const respawnSide = Math.random() < 0.5 ? -1 : 1;
                const bandMinY = f.minDepthY ?? SURFACE_Y + f.species.minDepth * 14;
                const bandMaxY =
                  f.maxDepthY ??
                  Math.min(WORLD_HEIGHT - 120, SURFACE_Y + f.species.maxDepth * 14);
                const rawRespawnX = diver.x + respawnSide * (360 + Math.random() * 320);
                const respawnMaxHp = computePhysiqueScaledMaxHp(f.species);
                f.uid = nextUid++;
                f.x = Math.max(165, Math.min(WORLD_WIDTH - 165, rawRespawnX));
                f.y = bandMinY + Math.random() * Math.max(60, bandMaxY - bandMinY);
                f.vx = -respawnSide * f.species.speed * 0.65;
                f.vy = 0;
                f.hp = respawnMaxHp;
                f.maxHp = respawnMaxHp;
                f.facing = (-respawnSide) as 1 | -1;
                f.hitFlashTimer = 0;
                f.grimaceTimer = 0;
                f.koTimer = 0;
                f.netted = false;
                f.provoked = false;
                f.aiState = 'patrol';
                f.aiTimer = 0;
                f.rivalTargetUid = null;
                f.rivalBrawlTimer = 0;
                f.natureMode = 'none';
                f.naturePartnerUid = null;
                f.natureBehaviorTimer = 0;
                f.eatenByPredator = false;
                f.growthScale = 1.0;
                f.isJuvenile = false;
              }
            }
            continue;
          }

          // Step natural juvenile growth (0.58x baby -> 1.0x adult) & cooldown timers
          if (f.isJuvenile) {
            const grown = stepJuvenileGrowth(f.growthScale ?? 0.58, true, worldDt);
            f.growthScale = grown.growthScale;
            f.isJuvenile = grown.isJuvenile;
          }
          if ((f.hungerCooldown ?? 0) > 0) {
            f.hungerCooldown = Math.max(0, (f.hungerCooldown ?? 0) - worldDt);
          }
          if ((f.loveCooldown ?? 0) > 0) {
            f.loveCooldown = Math.max(0, (f.loveCooldown ?? 0) - worldDt);
          }
          if ((f.natureBiteCooldown ?? 0) > 0) {
            f.natureBiteCooldown = Math.max(0, (f.natureBiteCooldown ?? 0) - worldDt);
          }

          f.phaseOffset += worldDt * 3.2;
          const distToDiver = Math.hypot(diver.x - f.x, diver.y - f.y);
          const sigAttack = getSpeciesSignatureAttack(f.species.id);
          const aggro = getSpeciesAggressionProfile(f.species.id);

          // A. WHALE POOP / GOLDEN AMBERGRIS PERIODIC EMISSION ("고래똥도 가끔 나오게 해줘")
          if (isWhaleSpecies(f.species.id)) {
            const steppedPoop = stepWhalePoopTimer(
              f.whalePoopTimer ?? 7.5,
              worldDt,
              9.5 + (f.uid % 5) * 1.4
            );
            f.whalePoopTimer = steppedPoop.nextTimerSec;
            if (steppedPoop.shouldSpawnPoop) {
              const activePoopCount = pickups.filter(
                (p) => p.kind === 'whale_poop' && !p.collected
              ).length;
              if (activePoopCount < 6) {
                const tailX = Math.max(
                  165,
                  Math.min(WORLD_WIDTH - 165, f.x - f.facing * (f.species.radius * 0.9))
                );
                const tailY = Math.max(SURFACE_Y + 45, Math.min(WORLD_HEIGHT - 125, f.y + 8));
                pickups.push({
                  uid: nextUid++,
                  kind: 'whale_poop',
                  x: tailX,
                  y: tailY,
                  collected: false,
                  respawnTimer: 0,
                  bobOffset: f.uid * 0.7,
                  whaleNameKo: f.species.nameKo,
                });
                spawnParticles(tailX, tailY, 14, '#d97706', 25, 85, 3.8);
              }
            }
          }

          // B. LAWS OF NATURE ECOSYSTEM ENGINE:
          //    1) Love & Offspring Birth ('courting_love' 💕 -> '🍼 새끼 탄생!')
          //    2) Food-Chain Predation & Eating ('hunting_prey' 🍖 & 'fleeing_predator' 💨)
          //    3) Rival Territorial Combat ('fighting' ⚔️)
          //    Note: If the protagonist shoots/provokes an animal (`f.provoked`), it immediately breaks off nature mode to retaliate!
          if (f.provoked) {
            f.natureMode = 'none';
            f.naturePartnerUid = null;
            f.natureBehaviorTimer = 0;
            f.rivalTargetUid = null;
            f.rivalBrawlTimer = 0;
          }

          if ((f.rivalBrawlCooldown ?? 0) > 0) {
            f.rivalBrawlCooldown = Math.max(0, (f.rivalBrawlCooldown ?? 0) - worldDt);
          }

          // B1. Active Love / Courtship Dance & Baby Offspring Birth ("사랑도 하고")
          if (
            f.natureMode === 'courting_love' &&
            f.naturePartnerUid &&
            (f.natureBehaviorTimer ?? 0) > 0
          ) {
            const mate = fishes.find(
              (other) =>
                other.uid === f.naturePartnerUid &&
                other.koTimer <= 0 &&
                !other.eatenByPredator
            );
            const distMate = mate ? Math.hypot(mate.x - f.x, mate.y - f.y) : Infinity;
            if (mate && distMate <= ECOSYSTEM_COURTSHIP_RANGE_PX * 1.5) {
              f.natureBehaviorTimer = Math.max(0, (f.natureBehaviorTimer ?? 0) - worldDt);
              const midX = (f.x + mate.x) * 0.5;
              const midY = (f.y + mate.y) * 0.5;
              const orbitSign = f.uid < mate.uid ? 1 : -1;
              const orbitR = f.species.radius * 0.85 + 10;
              const targetX = midX + Math.cos(f.phaseOffset * 1.15) * orbitR * orbitSign;
              const targetY = midY + Math.sin(f.phaseOffset * 1.15) * (orbitR * 0.55);
              f.vx += ((targetX - f.x) * 3.5 - f.vx) * Math.min(1, worldDt * 6);
              f.vy += ((targetY - f.y) * 3.5 - f.vy) * Math.min(1, worldDt * 6);
              f.facing = mate.x >= f.x ? 1 : -1;

              if (f.uid < mate.uid && Math.random() < 0.22) {
                spawnParticles(midX, midY - 12, 2, '#f472b6', 18, 52, 3.2);
              }

              if ((f.natureBehaviorTimer ?? 0) <= 0) {
                // Courtship complete -> Give birth to a cute miniature juvenile!
                if (
                  f.uid < mate.uid &&
                  fishes.length + pendingNewborns.length < ECOSYSTEM_MAX_POPULATION
                ) {
                  const minBY = f.minDepthY ?? SURFACE_Y + f.species.minDepth * 14;
                  const maxBY =
                    f.maxDepthY ??
                    Math.min(WORLD_HEIGHT - 90, SURFACE_Y + f.species.maxDepth * 14);
                  const babyY = Math.max(minBY + 10, Math.min(maxBY - 10, midY + 12));
                  const babyMaxHp = Math.max(40, Math.ceil(computePhysiqueScaledMaxHp(f.species) * 0.65));
                  pendingNewborns.push({
                    uid: nextUid++,
                    species: f.species,
                    x: Math.max(165, Math.min(WORLD_WIDTH - 165, midX)),
                    y: babyY,
                    vx: (Math.random() < 0.5 ? 1 : -1) * f.species.speed * 0.65,
                    vy: 0,
                    hp: babyMaxHp,
                    maxHp: babyMaxHp,
                    facing: f.facing,
                    phaseOffset: f.phaseOffset + 0.5,
                    hitFlashTimer: 0,
                    grimaceTimer: 0,
                    koTimer: 0,
                    netted: false,
                    aiState: 'patrol',
                    aiTimer: 0,
                    lockAngle: 0,
                    minDepthY: minBY,
                    maxDepthY: maxBY,
                    isRegionalSignature: false,
                    rivalTargetUid: null,
                    rivalBrawlTimer: 0,
                    rivalBrawlCooldown: 4.0,
                    whalePoopTimer: isWhaleSpecies(f.species.id) ? 9.0 : 0,
                    natureMode: 'none',
                    naturePartnerUid: null,
                    natureBehaviorTimer: 0,
                    hungerCooldown: 6.0,
                    loveCooldown: ECOSYSTEM_LOVE_COOLDOWN_SEC,
                    growthScale: 0.58,
                    isJuvenile: true,
                    isBornOffspring: true,
                    eatenByPredator: false,
                  });
                  totalBirthCount++;
                  spawnParticles(midX, babyY, 16, '#f472b6', 35, 130, 4.0);
                  natureCallouts.push({
                    x: midX,
                    y: babyY - 22,
                    text: `🍼 새끼 ${f.species.nameKo} 탄생!`,
                    color: '#fbcfe8',
                    life: 0,
                    maxLife: 2.1,
                  });
                }
                f.natureMode = 'none';
                f.naturePartnerUid = null;
                f.loveCooldown = ECOSYSTEM_LOVE_COOLDOWN_SEC;
                mate.natureMode = 'none';
                mate.naturePartnerUid = null;
                mate.natureBehaviorTimer = 0;
                mate.loveCooldown = ECOSYSTEM_LOVE_COOLDOWN_SEC;
              } else {
                f.x += f.vx * worldDt;
                f.y += f.vy * worldDt;
                f.x = Math.max(140, Math.min(WORLD_WIDTH - 140, f.x));
                f.y = Math.max(
                  playBounds.minPlayerY + 12,
                  Math.min(playBounds.maxPlayerY - 12, f.y)
                );
                continue;
              }
            } else {
              f.natureMode = 'none';
              f.naturePartnerUid = null;
              f.natureBehaviorTimer = 0;
            }
          }

          // B2. Active Food-Chain Predation Chase & Devouring ("잡아먹기도 하고")
          if (
            f.natureMode === 'hunting_prey' &&
            f.naturePartnerUid &&
            (f.natureBehaviorTimer ?? 0) > 0
          ) {
            const prey = fishes.find(
              (other) =>
                other.uid === f.naturePartnerUid &&
                other.koTimer <= 0 &&
                !other.eatenByPredator
            );
            const distPrey = prey ? Math.hypot(prey.x - f.x, prey.y - f.y) : Infinity;
            if (prey && distPrey <= ECOSYSTEM_PREDATION_RANGE_PX * 1.8) {
              f.natureBehaviorTimer = Math.max(0, (f.natureBehaviorTimer ?? 0) - worldDt);
              const angToPrey = Math.atan2(prey.y - f.y, prey.x - f.x);
              const chaseSpd = Math.max(f.species.speed * 1.55, prey.species.speed * 1.32);
              f.vx += (Math.cos(angToPrey) * chaseSpd - f.vx) * Math.min(1, worldDt * 7.5);
              f.vy += (Math.sin(angToPrey) * chaseSpd - f.vy) * Math.min(1, worldDt * 7.5);
              f.facing = Math.cos(angToPrey) >= 0 ? 1 : -1;

              const biteReach =
                f.species.radius * (f.growthScale ?? 1) +
                prey.species.radius * (prey.growthScale ?? 1) +
                24;
              if (distPrey <= biteReach && (f.natureBiteCooldown ?? 0) <= 0) {
                f.natureBiteCooldown = 0.55;
                const biteRes = resolvePredationBiteOutcome({
                  predatorMaxHp: f.maxHp,
                  predatorHp: f.hp,
                  predatorGrowthScale: f.growthScale ?? 1.0,
                  preyMaxHp: prey.maxHp,
                  preyHp: prey.hp,
                });
                prey.hp = biteRes.nextPreyHp;
                prey.hitFlashTimer = 0.16;
                prey.grimaceTimer = 0.65;
                prey.vx += Math.cos(angToPrey) * 95;
                prey.vy += Math.sin(angToPrey) * 75;
                spawnParticles(prey.x, prey.y, 10, '#ef4444', 45, 160, 3.6);
                attackShockwaves.push({
                  x: prey.x,
                  y: prey.y,
                  kind: 'shark_bite',
                  angle: angToPrey,
                  life: 0,
                  maxLife: 0.3,
                  maxRadius: Math.max(24, f.species.radius * 1.2),
                  color: '#ef4444',
                });

                if (biteRes.preyDevoured) {
                  // Predator devours the prey completely!
                  prey.eatenByPredator = true;
                  prey.koTimer = 6.5;
                  prey.natureMode = 'none';
                  prey.naturePartnerUid = null;
                  f.hp = biteRes.nextPredatorHp;
                  f.growthScale = biteRes.nextPredatorGrowthScale;
                  f.natureMode = 'none';
                  f.naturePartnerUid = null;
                  f.natureBehaviorTimer = 0;
                  f.hungerCooldown = ECOSYSTEM_HUNGER_COOLDOWN_SEC;
                  totalDevouredCount++;
                  spawnParticles(prey.x, prey.y, 20, '#f97316', 55, 190, 4.4);
                  natureCallouts.push({
                    x: f.x,
                    y: f.y - f.species.radius - 18,
                    text: `🍖 ${f.species.nameKo}, ${prey.species.nameKo} 포식!`,
                    color: '#fed7aa',
                    life: 0,
                    maxLife: 2.2,
                  });
                  if (Math.hypot(f.x - diver.x, f.y - diver.y) < 460) {
                    showBannerToast(
                      `🍖 약육강식: ${f.species.nameKo}이(가) ${prey.species.nameKo}을(를) 사냥해 잡아먹었습니다!`
                    );
                  }
                }
              }

              if ((f.natureBehaviorTimer ?? 0) <= 0) {
                f.natureMode = 'none';
                f.naturePartnerUid = null;
                f.hungerCooldown = 3.5;
              } else if (f.natureMode === 'hunting_prey') {
                f.x += f.vx * worldDt;
                f.y += f.vy * worldDt;
                f.x = Math.max(140, Math.min(WORLD_WIDTH - 140, f.x));
                f.y = Math.max(
                  playBounds.minPlayerY + 12,
                  Math.min(playBounds.maxPlayerY - 12, f.y)
                );
                continue;
              }
            } else {
              f.natureMode = 'none';
              f.naturePartnerUid = null;
              f.natureBehaviorTimer = 0;
            }
          }

          // B3. Prey Fleeing Natural Predator ("천적에게서 필사적 도주")
          if (
            f.natureMode === 'fleeing_predator' &&
            f.naturePartnerUid &&
            (f.natureBehaviorTimer ?? 0) > 0
          ) {
            const chaser = fishes.find(
              (other) =>
                other.uid === f.naturePartnerUid &&
                other.koTimer <= 0 &&
                other.natureMode === 'hunting_prey'
            );
            if (chaser && Math.hypot(chaser.x - f.x, chaser.y - f.y) <= ECOSYSTEM_PREDATION_RANGE_PX * 1.65) {
              f.natureBehaviorTimer = Math.max(0, (f.natureBehaviorTimer ?? 0) - worldDt);
              const fleeAng = Math.atan2(f.y - chaser.y, f.x - chaser.x);
              const fleeSpd = f.species.speed * 0.92;
              f.vx += (Math.cos(fleeAng) * fleeSpd - f.vx) * Math.min(1, worldDt * 6);
              f.vy +=
                (Math.sin(fleeAng) * fleeSpd + Math.sin(f.phaseOffset * 2.2) * 28 - f.vy) *
                Math.min(1, worldDt * 6);
              f.x += f.vx * worldDt;
              f.y += f.vy * worldDt;
              f.x = Math.max(140, Math.min(WORLD_WIDTH - 140, f.x));
              f.y = Math.max(
                playBounds.minPlayerY + 16,
                Math.min(playBounds.maxPlayerY - 16, f.y)
              );
              if (Math.abs(f.vx) > 6) f.facing = f.vx >= 0 ? 1 : -1;
              continue;
            } else {
              f.natureMode = 'none';
              f.naturePartnerUid = null;
              f.natureBehaviorTimer = 0;
            }
          }

          // B4. Territorial Rival Brawl ("서로 싸우기도 하고")
          if (f.rivalTargetUid && (f.rivalBrawlTimer ?? 0) > 0) {
            const rival = fishes.find(
              (other) =>
                other.uid === f.rivalTargetUid &&
                other.koTimer <= 0 &&
                !other.eatenByPredator
            );
            const distToRival = rival ? Math.hypot(rival.x - f.x, rival.y - f.y) : Infinity;

            if (rival && distToRival <= RIVAL_BRAWL_ENGAGE_RANGE_PX * 1.55) {
              f.rivalBrawlTimer = Math.max(0, (f.rivalBrawlTimer ?? 0) - worldDt);
              f.natureMode = 'fighting';
              f.aiState = 'patrol';
              f.provoked = false;

              const angToRival = Math.atan2(rival.y - f.y, rival.x - f.x);
              const clashDist = f.species.radius + rival.species.radius + 14;

              if (distToRival > clashDist) {
                const lungeSpd = f.species.speed * 1.15;
                f.vx += (Math.cos(angToRival) * lungeSpd - f.vx) * Math.min(1, worldDt * 6);
                f.vy += (Math.sin(angToRival) * lungeSpd - f.vy) * Math.min(1, worldDt * 6);
              } else {
                // Clash impact between natural rivals!
                f.vx = -Math.cos(angToRival) * f.species.speed * 0.95;
                f.vy = -Math.sin(angToRival) * f.species.speed * 0.75 + Math.sin(f.phaseOffset) * 28;
                rival.hitFlashTimer = Math.max(rival.hitFlashTimer, 0.08);
                rival.grimaceTimer = Math.max(rival.grimaceTimer, 0.55);
                const minFloorHp = Math.max(12, Math.ceil(rival.maxHp * 0.25));
                if (rival.hp > minFloorHp && Math.random() < 0.3) {
                  rival.hp = Math.max(minFloorHp, rival.hp - Math.max(3, Math.round(rival.maxHp * 0.03)));
                }
                if (f.uid < rival.uid && Math.random() < 0.35) {
                  const midX = (f.x + rival.x) * 0.5;
                  const midY = (f.y + rival.y) * 0.5;
                  spawnParticles(midX, midY, 6, '#fbbf24', 45, 145, 3.2);
                  attackShockwaves.push({
                    x: midX,
                    y: midY,
                    kind: 'shark_bite',
                    angle: angToRival,
                    life: 0,
                    maxLife: 0.28,
                    maxRadius: Math.max(f.species.radius, rival.species.radius) * 1.25,
                    color: '#f59e0b',
                  });
                }
              }

              if ((f.rivalBrawlTimer ?? 0) <= 0) {
                f.rivalTargetUid = null;
                f.natureMode = 'none';
                f.rivalBrawlCooldown = RIVAL_BRAWL_COOLDOWN_SEC;
              } else {
                f.x += f.vx * worldDt;
                f.y += f.vy * worldDt;
                const minY = f.minDepthY ?? SURFACE_Y + f.species.minDepth * 14;
                const maxY =
                  f.maxDepthY ??
                  Math.min(WORLD_HEIGHT - 90, SURFACE_Y + f.species.maxDepth * 14);
                f.x = Math.max(140, Math.min(WORLD_WIDTH - 140, f.x));
                f.y = Math.max(minY, Math.min(maxY, f.y));
                f.facing = Math.cos(angToRival) >= 0 ? 1 : -1;
                continue;
              }
            } else {
              f.rivalTargetUid = null;
              f.rivalBrawlTimer = 0;
              f.natureMode = 'none';
              f.rivalBrawlCooldown = RIVAL_BRAWL_COOLDOWN_SEC;
            }
          } else if (
            f.aiState === 'patrol' &&
            !(
              currentAppState === 'playing' &&
              aggro.attacksUnprovoked &&
              distToDiver < aggro.aggroRangePx * 0.95 &&
              activeAttackers < 3
            )
          ) {
            // B5. Discover new natural wildlife encounters when protagonist is not right in aggro jaws!
            for (let j = 0; j < fishes.length; j++) {
              const other = fishes[j];
              if (
                other.uid === f.uid ||
                other.koTimer > 0 ||
                other.eatenByPredator ||
                other.aiState !== 'patrol' ||
                canDiverSneakPastCreature(other)
              ) {
                continue;
              }
              const distOther = Math.hypot(other.x - f.x, other.y - f.y);
              if (distOther > ECOSYSTEM_PREDATION_RANGE_PX) continue;

              const encounter = classifyNaturalEncounter({
                actorId: f.species.id,
                otherId: other.species.id,
                actorIsJuvenile: Boolean(f.isJuvenile),
                otherIsJuvenile: Boolean(other.isJuvenile),
                actorHungry: (f.hungerCooldown ?? 0) <= 0,
                actorReadyForLove: (f.loveCooldown ?? 0) <= 0,
                otherReadyForLove: (other.loveCooldown ?? 0) <= 0,
                currentPopulation: fishes.length + pendingNewborns.length,
              });

              if (
                encounter === 'courting_love' &&
                activeLovesCount < 6 &&
                distOther <= ECOSYSTEM_COURTSHIP_RANGE_PX
              ) {
                f.natureMode = 'courting_love';
                f.naturePartnerUid = other.uid;
                f.natureBehaviorTimer = ECOSYSTEM_COURTSHIP_DURATION_SEC;
                other.natureMode = 'courting_love';
                other.naturePartnerUid = f.uid;
                other.natureBehaviorTimer = ECOSYSTEM_COURTSHIP_DURATION_SEC;
                activeLovesCount += 2;
                break;
              }

              if (
                encounter === 'hunting_prey' &&
                activeHuntsCount < 4 &&
                distOther <= ECOSYSTEM_PREDATION_RANGE_PX
              ) {
                f.natureMode = 'hunting_prey';
                f.naturePartnerUid = other.uid;
                f.natureBehaviorTimer = ECOSYSTEM_PREDATION_DURATION_SEC;
                other.natureMode = 'fleeing_predator';
                other.naturePartnerUid = f.uid;
                other.natureBehaviorTimer = ECOSYSTEM_PREDATION_DURATION_SEC;
                activeHuntsCount++;
                break;
              }

              if (
                encounter === 'fighting' &&
                activeFightsCount < 6 &&
                (f.rivalBrawlCooldown ?? 0) <= 0 &&
                distOther <= RIVAL_BRAWL_ENGAGE_RANGE_PX
              ) {
                f.rivalTargetUid = other.uid;
                f.rivalBrawlTimer = RIVAL_BRAWL_DURATION_SEC;
                f.natureMode = 'fighting';
                other.rivalTargetUid = f.uid;
                other.rivalBrawlTimer = RIVAL_BRAWL_DURATION_SEC;
                other.natureMode = 'fighting';
                activeFightsCount += 2;
                break;
              }
            }
          }

          if (f.species.policy === 'evader') {
            // Small/medium fish are gently attracted toward nearby nutrient-rich whale poop if diver isn't chasing them
            let attractedToPoop = false;
            if (distToDiver >= 155) {
              for (const p of pickups) {
                if (!p.collected && p.kind === 'whale_poop') {
                  const dPoop = Math.hypot(p.x - f.x, p.y - f.y);
                  if (dPoop > 28 && dPoop < 210) {
                    const angP = Math.atan2(p.y - f.y, p.x - f.x);
                    f.vx += (Math.cos(angP) * f.species.speed * 0.85 - f.vx) * worldDt * 3;
                    f.vy += (Math.sin(angP) * f.species.speed * 0.65 - f.vy) * worldDt * 3;
                    attractedToPoop = true;
                    break;
                  }
                }
              }
            }
            if (!attractedToPoop && currentAppState === 'playing' && distToDiver < 145) {
              const fleeAngle = Math.atan2(f.y - diver.y, f.x - diver.x);
              f.vx += (Math.cos(fleeAngle) * f.species.speed * 1.45 - f.vx) * worldDt * 5;
              f.vy += (Math.sin(fleeAngle) * f.species.speed * 1.1 - f.vy) * worldDt * 5;
            } else if (!attractedToPoop) {
              const patrolVx = f.facing * f.species.speed * 0.75;
              const waveVy = Math.sin(f.phaseOffset) * 28;
              f.vx += (patrolVx - f.vx) * worldDt * 3;
              f.vy += (waveVy - f.vy) * worldDt * 3;
            }
          } else if (f.species.policy === 'kiter_hazard') {
            if (f.aiState === 'patrol') {
              f.vx = Math.cos(f.phaseOffset * 0.6) * f.species.speed * 0.6;
              f.vy = Math.sin(f.phaseOffset) * f.species.speed * 0.55;
              // Passive creatures (squid, stingray, jellyfish, lionfish) only defend when provoked!
              // Aggressive pufferfish attacks within aggroRangePx.
              const shouldTriggerKiterAttack =
                aggro.category === 'passive_defense'
                  ? Boolean(f.provoked && aggro.retaliatesWhenHit && distToDiver < 260)
                  : (Boolean(f.provoked) || arrivalSafeGraceTimer <= 0) &&
                    distToDiver < aggro.aggroRangePx &&
                    activeAttackers < 2;

              if (currentAppState === 'playing' && shouldTriggerKiterAttack) {
                f.provoked = false;
                f.aiState = 'windup';
                f.aiTimer = 0.52;
                f.lockAngle = Math.atan2(diver.y - f.y, diver.x - f.x);
                activeAttackers++;
                sound.playWarningTelegraph();
              }
            } else if (f.aiState === 'windup') {
              f.vx *= 0.82;
              f.vy *= 0.82;
              f.aiTimer -= worldDt;
              if (f.aiTimer <= 0) {
                f.aiState = 'attack';
                f.aiTimer = 0.35;

                // SIGNATURE PATTERN 1: Pufferfish / Lionfish -> 360° Radial Needle Spikes (`puffer_omni_spikes`)
                if (sigAttack.kind === 'puffer_omni_spikes') {
                  const spikeCount = sigAttack.radialSpikeCount || 10;
                  for (let s = 0; s < spikeCount; s++) {
                    const sAng = (s / spikeCount) * Math.PI * 2;
                    enemyProjectiles.push({
                      uid: nextUid++,
                      kind: 'spine',
                      x: f.x + Math.cos(sAng) * (f.species.radius * 0.8),
                      y: f.y + Math.sin(sAng) * (f.species.radius * 0.8),
                      vx: Math.cos(sAng) * 290,
                      vy: Math.sin(sAng) * 290,
                      angle: sAng,
                      life: 0,
                      maxLife: 0.85,
                      damage: f.species.damageToPlayer,
                      color: f.species.id === 'pufferfish' ? '#fde047' : '#fb7185',
                    });
                  }
                  attackShockwaves.push({
                    x: f.x,
                    y: f.y,
                    kind: 'puffer_burst',
                    angle: 0,
                    life: 0,
                    maxLife: 0.38,
                    maxRadius: 115,
                    color: '#facc15',
                  });
                  spawnParticles(f.x, f.y, 18, '#fef08a', 80, 220, 3.8);
                } else if (sigAttack.kind === 'squid_ink_blast') {
                  // SIGNATURE PATTERN 2: Squid -> Blinding Ink Cloud + Jet Escape (`squid_ink_blast`)
                  for (let k = -2; k <= 2; k++) {
                    const inkAng = f.lockAngle + k * 0.18;
                    enemyProjectiles.push({
                      uid: nextUid++,
                      kind: 'ink_glob',
                      x: f.x,
                      y: f.y,
                      vx: Math.cos(inkAng) * 265,
                      vy: Math.sin(inkAng) * 265,
                      angle: inkAng,
                      life: 0,
                      maxLife: 0.9,
                      damage: f.species.damageToPlayer,
                      color: '#1e1b4b',
                    });
                  }
                  inkClouds.push({
                    uid: nextUid++,
                    x: f.x + Math.cos(f.lockAngle) * 36,
                    y: f.y + Math.sin(f.lockAngle) * 36,
                    radius: 95,
                    life: 0,
                    maxLife: 4.2,
                  });
                  // Squid jet-propels backward while spraying ink!
                  f.vx = -Math.cos(f.lockAngle) * f.species.speed * 1.85;
                  f.vy = -Math.sin(f.lockAngle) * f.species.speed * 1.85;
                  spawnParticles(f.x, f.y, 22, '#312e81', 60, 190, 5);
                } else if (distToDiver < 135 && diver.invulnTimer <= 0) {
                  diver.oxygen = applyOxygenDamage(
                    diver.oxygen,
                    f.species.damageToPlayer,
                    propsRef.current.gearStats.damageReduction
                  );
                  diver.hurtFlash = 0.22;
                  diver.invulnTimer = 0.9;
                  hitstopTimer = 0.06;
                  cameraTrauma = 0.65;
                  sound.playPlayerHurt();
                  spawnParticles(diver.x, diver.y, 18, '#f43f5e', 70, 210, 4);
                }
              }
            } else if (f.aiState === 'attack') {
              f.aiTimer -= worldDt;
              if (f.aiTimer <= 0) {
                f.aiState = 'cooldown';
                f.aiTimer = aggro.cooldownSec;
              }
            } else if (f.aiState === 'cooldown') {
              f.aiTimer -= worldDt;
              const kiteAngle = Math.atan2(f.y - diver.y, f.x - diver.x);
              f.vx = Math.cos(kiteAngle) * f.species.speed * 0.8;
              f.vy = Math.sin(kiteAngle) * f.species.speed * 0.8;
              if (f.aiTimer <= 0) {
                f.aiState = 'patrol';
              }
            }
          } else if (f.species.policy === 'charger_predator') {
            if (f.aiState === 'patrol') {
              const patrolVx = f.facing * f.species.speed * 0.7;
              f.vx += (patrolVx - f.vx) * worldDt * 3;
              f.vy += (Math.sin(f.phaseOffset * 0.7) * 20 - f.vy) * worldDt * 3;

              // Passive cetaceans/giants (humpback_whale, whale_shark, narwhal_whale, giant_squid)
              // swim peacefully unless provoked! Aggressive (sawshark, hammerhead, barracuda, orca)
              // and Lethal Apex (reef_shark, great_white_shark, megalodon, mosasaurus) hunt actively!
              const maxSimulChargers = 2;
              const shouldTriggerCharger =
                aggro.category === 'passive_defense'
                  ? Boolean(f.provoked && aggro.retaliatesWhenHit && distToDiver < 320)
                  : (Boolean(f.provoked) || arrivalSafeGraceTimer <= 0) &&
                    distToDiver < aggro.aggroRangePx &&
                    activeAttackers < maxSimulChargers;

              if (currentAppState === 'playing' && shouldTriggerCharger) {
                f.provoked = false;
                f.aiState = 'windup';
                f.aiTimer = aggro.category === 'lethal_apex' ? 0.48 : 0.62;
                f.lockAngle = Math.atan2(diver.y - f.y, diver.x - f.x);
                f.facing = Math.cos(f.lockAngle) >= 0 ? 1 : -1;
                activeAttackers++;
                sound.playWarningTelegraph();
              }
            } else if (f.aiState === 'windup') {
              f.vx = -Math.cos(f.lockAngle) * 35;
              f.vy = -Math.sin(f.lockAngle) * 35;
              f.aiTimer -= worldDt;
              if (f.aiTimer <= 0) {
                f.aiState = 'attack';
                f.aiTimer = 0.56;
                const lungeMult = sigAttack.lungeSpeedMultiplier || 2.25;
                f.vx = Math.cos(f.lockAngle) * f.species.speed * lungeMult;
                f.vy = Math.sin(f.lockAngle) * f.species.speed * lungeMult;

                // SIGNATURE PATTERN 3: Whale Body Slam Shockwave (`whale_body_slam`)
                if (sigAttack.kind === 'whale_body_slam') {
                  attackShockwaves.push({
                    x: f.x,
                    y: f.y,
                    kind: 'whale_slam',
                    angle: f.lockAngle,
                    life: 0,
                    maxLife: 0.55,
                    maxRadius: f.species.radius * 3.2,
                    color: '#38bdf8',
                  });
                  spawnParticles(f.x, f.y, 24, '#7dd3fc', 90, 240, 4.5);
                } else if (sigAttack.kind === 'shark_jaw_bite') {
                  // SIGNATURE PATTERN 4: Shark Serrated Jaw Bite Slash (`shark_jaw_bite`)
                  attackShockwaves.push({
                    x: f.x + Math.cos(f.lockAngle) * f.species.radius * 0.9,
                    y: f.y + Math.sin(f.lockAngle) * f.species.radius * 0.9,
                    kind: 'shark_bite',
                    angle: f.lockAngle,
                    life: 0,
                    maxLife: 0.42,
                    maxRadius: f.species.radius * 1.6,
                    color: '#f43f5e',
                  });
                } else if (sigAttack.kind === 'squid_ink_blast') {
                  // Boss Giant Squid Ink Cloud + Tentacle Lunge
                  inkClouds.push({
                    uid: nextUid++,
                    x: f.x,
                    y: f.y,
                    radius: 135,
                    life: 0,
                    maxLife: 4.8,
                  });
                }
              }
            } else if (f.aiState === 'attack') {
              f.aiTimer -= worldDt;
              // Slight tracking during lunge so wild beasts genuinely hit stationary/slow protagonists unless dodged!
              const curAngToDiver = Math.atan2(diver.y - f.y, diver.x - f.x);
              const lungeSpd = f.species.speed * (sigAttack.lungeSpeedMultiplier || 2.35);
              f.vx += (Math.cos(curAngToDiver) * lungeSpd - f.vx) * Math.min(1, worldDt * 3.8);
              f.vy += (Math.sin(curAngToDiver) * lungeSpd - f.vy) * Math.min(1, worldDt * 3.8);
              const scaledR = f.species.radius * (f.growthScale ?? 1);
              const hitDist =
                scaledR >= 60
                  ? scaledR * 0.72 + 26
                  : sigAttack.kind === 'whale_body_slam'
                  ? scaledR + 36
                  : scaledR + 28;
              if (
                currentAppState === 'playing' &&
                distToDiver < hitDist &&
                diver.invulnTimer <= 0
              ) {
                diver.oxygen = applyOxygenDamage(
                  diver.oxygen,
                  f.species.damageToPlayer,
                  propsRef.current.gearStats.damageReduction
                );
                const kb = sigAttack.knockbackForce || 250;
                diver.vx += Math.cos(f.lockAngle) * kb;
                diver.vy += Math.sin(f.lockAngle) * kb;
                diver.hurtFlash = 0.28;
                diver.outOfCombatTimer = 0;
                diver.invulnTimer = 1.25;
                hitstopTimer = 0.07;
                cameraTrauma = 0.85;
                sound.playPlayerHurt();
                spawnParticles(diver.x, diver.y, 22, '#f43f5e', 90, 250, 4.5);
                if (sigAttack.attackLabelKo) {
                  showBannerToast(`${sigAttack.attackLabelKo} (${f.species.nameKo})`);
                }
              }
              if (f.aiTimer <= 0) {
                f.aiState = 'cooldown';
                f.aiTimer = aggro.cooldownSec;
              }
            } else if (f.aiState === 'cooldown') {
              f.vx *= 0.94;
              f.vy *= 0.94;
              f.aiTimer -= worldDt;
              if (f.aiTimer <= 0) {
                f.aiState = 'patrol';
              }
            }
          }

          f.x += f.vx * worldDt;
          f.y += f.vy * worldDt;

          // Allow charging/attacking beasts to cross zone boundaries across the full playfield so their attacks reach the protagonist!
          const minY =
            f.aiState === 'attack' || f.aiState === 'windup'
              ? playBounds.minPlayerY + 12
              : f.minDepthY ?? SURFACE_Y + f.species.minDepth * 14;
          const maxY =
            f.aiState === 'attack' || f.aiState === 'windup'
              ? playBounds.maxPlayerY - 12
              : f.maxDepthY ?? Math.min(WORLD_HEIGHT - 90, SURFACE_Y + f.species.maxDepth * 14);
          if (f.x < 140) {
            f.x = 140;
            f.vx = Math.abs(f.vx);
            f.facing = 1;
          } else if (f.x > WORLD_WIDTH - 140) {
            f.x = WORLD_WIDTH - 140;
            f.vx = -Math.abs(f.vx);
            f.facing = -1;
          }
          if (f.y < minY) {
            f.y = minY;
            f.vy = Math.abs(f.vy);
          } else if (f.y > maxY) {
            f.y = maxY;
            f.vy = -Math.abs(f.vy);
          }

          if (Math.abs(f.vx) > 8 && f.aiState !== 'windup') {
            f.facing = f.vx > 0 ? 1 : -1;
          }
        }

        if (pendingNewborns.length > 0) {
          fishes.push(...pendingNewborns);
        }

        // Step Enemy Signature Projectiles (Pufferfish 360° Spines & Squid Ink Globs)
        for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
          const ep = enemyProjectiles[i];
          ep.life += worldDt;
          if (ep.life >= ep.maxLife) {
            enemyProjectiles.splice(i, 1);
            continue;
          }
          ep.x += ep.vx * worldDt;
          ep.y += ep.vy * worldDt;

          if (currentAppState === 'playing' && diver.invulnTimer <= 0) {
            const distP = Math.hypot(ep.x - diver.x, ep.y - diver.y);
            if (distP < 22) {
              diver.oxygen = applyOxygenDamage(
                diver.oxygen,
                ep.damage,
                propsRef.current.gearStats.damageReduction
              );
              diver.hurtFlash = 0.22;
              diver.invulnTimer = 0.85;
              cameraTrauma = Math.min(1, cameraTrauma + 0.5);
              sound.playPlayerHurt();
              if (ep.kind === 'ink_glob') {
                diver.inkBlindTimer = 2.6;
                showBannerToast('🦑 오징어 먹물 탄환 피격! 시야가 먹물로 가려집니다!');
              } else {
                showBannerToast('🐡 복어 전방위 독가시 피격! 가시 탄막을 회피하세요!');
              }
              spawnParticles(diver.x, diver.y, 14, ep.color, 50, 170, 3.8);
              enemyProjectiles.splice(i, 1);
            }
          }
        }

        // Step Squid Ink Clouds
        for (let i = inkClouds.length - 1; i >= 0; i--) {
          const ic = inkClouds[i];
          ic.life += worldDt;
          if (ic.life >= ic.maxLife) {
            inkClouds.splice(i, 1);
            continue;
          }
          if (currentAppState === 'playing') {
            const distC = Math.hypot(ic.x - diver.x, ic.y - diver.y);
            if (distC < ic.radius) {
              diver.inkBlindTimer = Math.max(diver.inkBlindTimer, 1.4);
            }
          }
        }

        // Step Signature Attack Shockwaves (Whale Body Slam / Shark Jaw Bite / Puffer Burst)
        for (let i = attackShockwaves.length - 1; i >= 0; i--) {
          const sw = attackShockwaves[i];
          sw.life += worldDt;
          if (sw.life >= sw.maxLife) {
            attackShockwaves.splice(i, 1);
          }
        }
      }

      // 4. UPDATE POOLED PARTICLES
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = particlePool[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy -= 18 * dt;
      }

      // 5. RENDER 2D WORLD: SEA (EARTH & ALIEN) · LAND (SAVANNA/DESERT/MOUNTAIN/ARCTIC/ANTARCTIC & ALIEN) · SKY & OUTER SPACE PLANETS
      ctx.save();
      const shakeMag = cameraTrauma * cameraTrauma * 12;
      const shakeX = shakeMag > 0.1 ? (Math.random() * 2 - 1) * shakeMag : 0;
      const shakeY = shakeMag > 0.1 ? (Math.random() * 2 - 1) * shakeMag : 0;

      const renderDomain = activeDomain;
      const planetProf = getPlanetProfile(currentPlanetId);
      const activeRegionProfile = getOceanRegionProfile(
        currentPlanetId === 'earth'
          ? earthSeaZone
          : alienZoneIndex % 2 === 0
          ? 'hawaii'
          : 'arctic'
      );

      if (renderDomain === 'land') {
        const isAlienLand = currentPlanetId !== 'earth';
        const landProf = EARTH_LAND_ZONES[earthLandZone];
        const isDesert = !isAlienLand && earthLandZone === 'north_africa';
        const isPolarLand =
          !isAlienLand && (earthLandZone === 'arctic_land' || earthLandZone === 'antarctic_land');
        const isMountainLand = !isAlienLand && earthLandZone === 'mountain_zone';

        // Screen-space Sky + Ground Base Fill
        const skyScreenH = Math.max(0, LAND_HORIZON_Y - camY);
        if (skyScreenH > 0) {
          const skyGrad = ctx.createLinearGradient(0, -camY, 0, LAND_HORIZON_Y - camY);
          if (isAlienLand) {
            skyGrad.addColorStop(0, planetProf.skyTopColor);
            skyGrad.addColorStop(0.55, planetProf.skyMidColor);
            skyGrad.addColorStop(1, planetProf.landSkyColor);
          } else {
            skyGrad.addColorStop(0, landProf.skyTopColor);
            skyGrad.addColorStop(1, landProf.skyHorizonColor);
          }
          ctx.fillStyle = skyGrad;
          ctx.fillRect(0, 0, viewW, Math.min(viewH, skyScreenH + 2));
        }

        const groundGrad = ctx.createLinearGradient(
          0,
          LAND_HORIZON_Y - camY,
          0,
          LAND_WORLD_HEIGHT - camY
        );
        if (isAlienLand) {
          groundGrad.addColorStop(0, planetProf.landGroundTopColor);
          groundGrad.addColorStop(0.55, planetProf.surfaceTint);
          groundGrad.addColorStop(1, planetProf.landGroundBottomColor);
        } else {
          groundGrad.addColorStop(0, landProf.groundTopColor);
          groundGrad.addColorStop(0.45, landProf.groundMidColor);
          groundGrad.addColorStop(1, landProf.groundDeepColor);
        }
        ctx.fillStyle = groundGrad;
        ctx.fillRect(0, Math.max(0, skyScreenH), viewW, viewH);

        ctx.translate(-camX + shakeX, -camY + shakeY);

        // Celestial Body in Sky (Alien Twin Moons/Rings or Earth Sun)
        const sunX = WORLD_WIDTH * 0.64;
        const sunY = 92;
        if (isAlienLand) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
          ctx.beginPath();
          ctx.arc(sunX, sunY, 72, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = planetProf.landSkyColor;
          ctx.beginPath();
          ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = planetProf.ringColor ?? 'rgba(255,255,255,0.5)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(sunX, sunY, 82, 16, -0.25, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          ctx.fillStyle = isPolarLand ? 'rgba(224, 242, 254, 0.45)' : 'rgba(253, 224, 71, 0.35)';
          ctx.beginPath();
          ctx.arc(sunX, sunY, 64, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = isPolarLand ? '#f0f9ff' : '#fef9c3';
          ctx.beginPath();
          ctx.arc(sunX, sunY, 38, 0, Math.PI * 2);
          ctx.fill();
        }

        // Horizon Silhouettes per Biome
        if (isAlienLand) {
          // Alien Crystal Spires & Volcanic Calderas
          for (let sp = 0; sp < 8; sp++) {
            const sx = 160 + sp * 235;
            const sh = 74 + (sp % 3) * 32;
            ctx.fillStyle = planetProf.landGroundBottomColor;
            ctx.strokeStyle = planetProf.landSkyColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(sx - 44, LAND_HORIZON_Y);
            ctx.lineTo(sx, LAND_HORIZON_Y - sh);
            ctx.lineTo(sx + 44, LAND_HORIZON_Y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        } else if (isDesert) {
          // Sahara Pyramids
          const pyrCenters = [420, 980, 1540];
          for (let pi = 0; pi < pyrCenters.length; pi++) {
            const px = pyrCenters[pi];
            const ph = pi === 1 ? 115 : 88;
            const pw = pi === 1 ? 150 : 116;
            ctx.fillStyle = '#f59e0b';
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(px - pw * 0.5, LAND_HORIZON_Y);
            ctx.lineTo(px, LAND_HORIZON_Y - ph);
            ctx.lineTo(px + pw * 0.5, LAND_HORIZON_Y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
        } else if (isMountainLand) {
          // Towering Snow-Capped Granite Mountain Peaks (`산악지대`)
          const peaks = [
            { x: 240, w: 280, h: 155 },
            { x: 640, w: 340, h: 185 },
            { x: 1060, w: 380, h: 205 },
            { x: 1480, w: 330, h: 175 },
            { x: 1820, w: 270, h: 150 },
          ];
          for (const pk of peaks) {
            ctx.fillStyle = '#475569';
            ctx.strokeStyle = '#1e293b';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(pk.x - pk.w * 0.5, LAND_HORIZON_Y);
            ctx.lineTo(pk.x, LAND_HORIZON_Y - pk.h);
            ctx.lineTo(pk.x + pk.w * 0.5, LAND_HORIZON_Y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            // Snow cap
            ctx.fillStyle = '#f8fafc';
            ctx.beginPath();
            ctx.moveTo(pk.x - pk.w * 0.19, LAND_HORIZON_Y - pk.h * 0.62);
            ctx.lineTo(pk.x, LAND_HORIZON_Y - pk.h);
            ctx.lineTo(pk.x + pk.w * 0.19, LAND_HORIZON_Y - pk.h * 0.62);
            ctx.lineTo(pk.x + pk.w * 0.06, LAND_HORIZON_Y - pk.h * 0.54);
            ctx.lineTo(pk.x - pk.w * 0.07, LAND_HORIZON_Y - pk.h * 0.56);
            ctx.closePath();
            ctx.fill();
          }
        } else if (isPolarLand) {
          // Arctic Glaciers / Antarctic Tabular Ice Cliffs
          for (let ic = 0; ic < 7; ic++) {
            const ix = 160 + ic * 275;
            ctx.fillStyle = earthLandZone === 'arctic_land' ? '#e0f2fe' : '#dbeafe';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            if (earthLandZone === 'antarctic_land') {
              ctx.roundRect(ix - 95, LAND_HORIZON_Y - 76, 190, 76, 8);
            } else {
              ctx.moveTo(ix - 95, LAND_HORIZON_Y);
              ctx.lineTo(ix - 35, LAND_HORIZON_Y - 96);
              ctx.lineTo(ix + 25, LAND_HORIZON_Y - 64);
              ctx.lineTo(ix + 95, LAND_HORIZON_Y);
              ctx.closePath();
            }
            ctx.fill();
            ctx.stroke();
          }
        } else {
          // Savanna Escarpment
          ctx.fillStyle = 'rgba(120, 53, 15, 0.48)';
          ctx.beginPath();
          ctx.moveTo(0, LAND_HORIZON_Y);
          ctx.lineTo(220, LAND_HORIZON_Y - 72);
          ctx.lineTo(540, LAND_HORIZON_Y - 76);
          ctx.lineTo(740, LAND_HORIZON_Y - 26);
          ctx.lineTo(1080, LAND_HORIZON_Y - 92);
          ctx.lineTo(1420, LAND_HORIZON_Y - 88);
          ctx.lineTo(1710, LAND_HORIZON_Y - 34);
          ctx.lineTo(WORLD_WIDTH, LAND_HORIZON_Y - 68);
          ctx.lineTo(WORLD_WIDTH, LAND_HORIZON_Y);
          ctx.closePath();
          ctx.fill();
        }

        // Horizon Line Ridge
        ctx.strokeStyle = isAlienLand
          ? planetProf.landSkyColor
          : isPolarLand
          ? '#7dd3fc'
          : isMountainLand
          ? '#334155'
          : isDesert
          ? '#b45309'
          : '#365314';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, LAND_HORIZON_Y);
        ctx.lineTo(WORLD_WIDTH, LAND_HORIZON_Y);
        ctx.stroke();

        // Watering Holes / Frozen Ponds / Alien Craters
        const oasisSpots = [
          { x: 520, y: 780, rx: 98, ry: 38 },
          { x: 1460, y: 1180, rx: 112, ry: 44 },
        ];
        for (const oa of oasisSpots) {
          ctx.fillStyle = isAlienLand
            ? planetProf.landGroundBottomColor
            : isPolarLand
            ? '#e2e8f0'
            : isMountainLand
            ? '#57534e'
            : isDesert
            ? '#fde68a'
            : '#a16207';
          ctx.beginPath();
          ctx.ellipse(oa.x, oa.y, oa.rx + 12, oa.ry + 8, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = isAlienLand
            ? planetProf.surfaceTint
            : isPolarLand
            ? '#bae6fd'
            : '#0284c7';
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(oa.x, oa.y, oa.rx, oa.ry, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Reduced 50% Ground Flora Details (13 props instead of 26!)
        for (let g = 0; g < 13; g++) {
          const gx = 160 + ((g * 383) % (WORLD_WIDTH - 320));
          const gy =
            LAND_HORIZON_Y + 75 + ((g * 257) % (LAND_WORLD_HEIGHT - LAND_HORIZON_Y - 170));
          if (gx < camX - 120 || gx > camX + viewW + 120 || gy < camY - 120 || gy > camY + viewH + 120) {
            continue;
          }
          if (isAlienLand) {
            // Alien Glowing Crystal & Spore Flora
            ctx.fillStyle = planetProf.landSkyColor;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(gx - 10, gy + 4);
            ctx.lineTo(gx, gy - 32);
            ctx.lineTo(gx + 10, gy + 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (isPolarLand) {
            // Snow Drift Mound & Ice Crystal
            ctx.fillStyle = '#ffffff';
            ctx.strokeStyle = '#7dd3fc';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(gx, gy, 32, 11, 0, Math.PI, 0);
            ctx.fill();
            ctx.stroke();
          } else if (isMountainLand) {
            // Alpine Conifer Pine & Granite Boulder
            ctx.fillStyle = '#64748b';
            ctx.beginPath();
            ctx.ellipse(gx - 22, gy + 4, 18, 10, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#451a03';
            ctx.fillRect(gx - 3, gy - 14, 6, 16);
            ctx.fillStyle = '#14532d';
            for (let tier = 0; tier < 3; tier++) {
              const ty = gy - 12 - tier * 13;
              const tw = 22 - tier * 5;
              ctx.beginPath();
              ctx.moveTo(gx - tw, ty);
              ctx.lineTo(gx, ty - 18);
              ctx.lineTo(gx + tw, ty);
              ctx.closePath();
              ctx.fill();
            }
          } else if (isDesert) {
            ctx.strokeStyle = 'rgba(254, 243, 199, 0.55)';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(gx - 46, gy + 6);
            ctx.quadraticCurveTo(gx, gy - 10, gx + 46, gy + 6);
            ctx.stroke();
            if (g % 3 === 0) {
              ctx.strokeStyle = '#78350f';
              ctx.lineWidth = 5;
              ctx.beginPath();
              ctx.moveTo(gx, gy + 2);
              ctx.quadraticCurveTo(gx + 8, gy - 26, gx + 12, gy - 48);
              ctx.stroke();
              ctx.strokeStyle = '#15803d';
              ctx.lineWidth = 3.2;
              for (let fr = -2; fr <= 2; fr++) {
                ctx.beginPath();
                ctx.moveTo(gx + 12, gy - 48);
                ctx.quadraticCurveTo(gx + 12 + fr * 11, gy - 58, gx + 12 + fr * 19, gy - 41);
                ctx.stroke();
              }
            }
          } else {
            // Savanna Grass & Acacia
            ctx.strokeStyle = g % 2 === 0 ? '#fde047' : '#bef264';
            ctx.lineWidth = 2.2;
            for (let b = -2; b <= 2; b++) {
              ctx.beginPath();
              ctx.moveTo(gx + b * 4, gy);
              ctx.lineTo(gx + b * 6, gy - 11);
              ctx.stroke();
            }
            if (g % 3 === 0) {
              ctx.strokeStyle = '#451a03';
              ctx.lineWidth = 5.5;
              ctx.beginPath();
              ctx.moveTo(gx, gy + 3);
              ctx.lineTo(gx - 2, gy - 44);
              ctx.stroke();
              ctx.fillStyle = '#3f6212';
              ctx.beginPath();
              ctx.ellipse(gx - 2, gy - 48, 48, 10, 0, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }

        // Left & Right Horizontal Land Transition Signposts (`땅 좌우 이동하면 초원/산악/남극/북극 변경`)
        const curLandIdx = EARTH_LAND_ZONE_ORDER.indexOf(earthLandZone);
        const leftLandLabel = isAlienLand
          ? planetProf.landZoneNamesKo[(alienZoneIndex + 1) % 2]
          : EARTH_LAND_ZONES[
              EARTH_LAND_ZONE_ORDER[
                (curLandIdx - 1 + EARTH_LAND_ZONE_ORDER.length) % EARTH_LAND_ZONE_ORDER.length
              ]
            ].shortNameKo;
        const rightLandLabel = isAlienLand
          ? planetProf.landZoneNamesKo[(alienZoneIndex + 1) % 2]
          : EARTH_LAND_ZONES[
              EARTH_LAND_ZONE_ORDER[(curLandIdx + 1) % EARTH_LAND_ZONE_ORDER.length]
            ].shortNameKo;

        const signY = Math.max(LAND_HORIZON_Y + 95, Math.min(LAND_WORLD_HEIGHT - 120, diver.y));
        ctx.save();
        ctx.font = 'bold 11px "Noto Sans KR", sans-serif';
        ctx.fillStyle = 'rgba(4, 17, 29, 0.86)';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.6;
        // Left Signpost
        ctx.beginPath();
        ctx.roundRect(16, signY - 14, 152, 26, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.textAlign = 'left';
        ctx.fillText(`◀ 좌측: ${leftLandLabel}`, 26, signY + 3);
        // Right Signpost
        ctx.fillStyle = 'rgba(4, 17, 29, 0.86)';
        ctx.beginPath();
        ctx.roundRect(WORLD_WIDTH - 168, signY - 14, 152, 26, 7);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.textAlign = 'right';
        ctx.fillText(`우측: ${rightLandLabel} ▶`, WORLD_WIDTH - 26, signY + 3);
        ctx.restore();
      } else if (renderDomain === 'sky') {
        // CONTINUOUS VERTICAL SKY-TO-OUTER-SPACE ARENA (y: 0..1080 Outer Space -> 1080..3020 Atmosphere -> 3020 Ground Landing)
        const fullSkyGrad = ctx.createLinearGradient(
          0,
          -camY,
          0,
          SKY_EXTENDED_WORLD_HEIGHT - camY
        );
        fullSkyGrad.addColorStop(0, '#020617');
        fullSkyGrad.addColorStop(0.28, '#090d24');
        fullSkyGrad.addColorStop(0.34, '#1e1b4b'); // y ~ 1080 Atmosphere Breakthrough!
        fullSkyGrad.addColorStop(0.52, planetProf.skyTopColor);
        fullSkyGrad.addColorStop(0.76, planetProf.skyMidColor);
        fullSkyGrad.addColorStop(
          0.94,
          planetProf.isAlienPlanet ? planetProf.landSkyColor : '#bae6fd'
        );
        fullSkyGrad.addColorStop(1, '#0f172a');
        ctx.fillStyle = fullSkyGrad;
        ctx.fillRect(0, 0, viewW, viewH);

        ctx.translate(-camX + shakeX, -camY + shakeY);

        // 1) OUTER SPACE ZONE (`y < SPACE_BREAKTHROUGH_Y = 1080`): Starfield, Moon, & All Surrounding Planets!
        if (camY < SPACE_BREAKTHROUGH_Y + 260) {
          // Twinkling Cosmic Stars
          for (let st = 0; st < 85; st++) {
            const sx = 45 + ((st * 251) % (WORLD_WIDTH - 90));
            const sy = 35 + ((st * 139) % (SPACE_BREAKTHROUGH_Y - 60));
            const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(now * 0.003 + st));
            ctx.fillStyle = st % 5 === 0 ? `rgba(165, 243, 252, ${twinkle})` : `rgba(255, 255, 255, ${twinkle})`;
            const sz = st % 4 === 0 ? 2.6 : 1.6;
            ctx.fillRect(sx, sy, sz, sz);
          }

          // Scenic Earth's Moon (`🌕 달`)
          ctx.save();
          ctx.translate(605, 245);
          ctx.fillStyle = '#e2e8f0';
          ctx.strokeStyle = '#94a3b8';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 38, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#cbd5e1';
          ctx.beginPath();
          ctx.arc(-12, -8, 8, 0, Math.PI * 2);
          ctx.arc(11, 10, 10, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#cbd5e1';
          ctx.font = 'bold 10px "Noto Sans KR", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🌕 달 (Moon)', 0, 54);
          ctx.restore();

          // Render ALL Surrounding Planets in `PLANET_CATALOG` (`대기권 돌파하면 주변 행성들 표시` & `행성 입장하면 대기권입장`)
          for (const pl of PLANET_CATALOG) {
            ctx.save();
            ctx.translate(pl.spaceX, pl.spaceY);

            // Entry Orbit Ring & Atmospheric Glow
            const orbitPulse = 1 + Math.sin(now * 0.004 + pl.spaceX * 0.01) * 0.04;
            const auraGrad = ctx.createRadialGradient(
              0,
              0,
              pl.spaceRadius * 0.75,
              0,
              0,
              pl.spaceRadius * 1.55
            );
            auraGrad.addColorStop(0, pl.surfaceTint);
            auraGrad.addColorStop(1, 'rgba(2, 6, 23, 0)');
            ctx.globalAlpha = 0.42;
            ctx.fillStyle = auraGrad;
            ctx.beginPath();
            ctx.arc(0, 0, pl.spaceRadius * 1.55, 0, Math.PI * 2);
            ctx.fill();
            ctx.globalAlpha = 1;

            ctx.strokeStyle = pl.id === currentPlanetId ? '#38bdf8' : '#fef08a';
            ctx.lineWidth = 1.8;
            ctx.setLineDash([7, 6]);
            ctx.beginPath();
            ctx.arc(0, 0, (pl.spaceRadius + 20) * orbitPulse, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);

            // Planetary Sphere
            const sphereGrad = ctx.createRadialGradient(
              -pl.spaceRadius * 0.3,
              -pl.spaceRadius * 0.3,
              pl.spaceRadius * 0.15,
              0,
              0,
              pl.spaceRadius
            );
            sphereGrad.addColorStop(0, pl.landSkyColor);
            sphereGrad.addColorStop(0.55, pl.surfaceTint);
            sphereGrad.addColorStop(1, pl.seaDeepColor);
            ctx.fillStyle = sphereGrad;
            ctx.strokeStyle = '#f8fafc';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.arc(0, 0, pl.spaceRadius, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            // Surface Continents / Bands Detail
            if (pl.id === 'earth') {
              ctx.fillStyle = 'rgba(34, 197, 94, 0.75)';
              ctx.beginPath();
              ctx.ellipse(-22, -16, 28, 16, -0.3, 0, Math.PI * 2);
              ctx.ellipse(24, 18, 24, 15, 0.4, 0, Math.PI * 2);
              ctx.fill();
            } else if (pl.id === 'mars') {
              ctx.fillStyle = 'rgba(124, 45, 18, 0.55)';
              ctx.beginPath();
              ctx.arc(-20, -10, 15, 0, Math.PI * 2);
              ctx.arc(18, 16, 19, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
              ctx.lineWidth = 4;
              ctx.beginPath();
              ctx.arc(0, 0, pl.spaceRadius * 0.62, -0.4, Math.PI + 0.4);
              ctx.stroke();
            }

            // Planetary Ring if present
            if (pl.ringColor) {
              ctx.strokeStyle = pl.ringColor;
              ctx.lineWidth = 7;
              ctx.beginPath();
              ctx.ellipse(0, 0, pl.spaceRadius * 1.48, pl.spaceRadius * 0.32, -0.22, 0, Math.PI * 2);
              ctx.stroke();
            }

            // Planet Name & Entry Prompt Badge
            const labelText = `${pl.badgeEmoji} ${pl.nameKo}`;
            const subText =
              pl.id === currentPlanetId && planetEntryCooldownSec > 0
                ? '현재 출발 행성'
                : '🛸 접근 시 대기권 입장!';
            ctx.font = 'bold 12px "Noto Sans KR", sans-serif';
            const badgeW = Math.max(156, ctx.measureText(labelText).width + 26);
            ctx.fillStyle = 'rgba(4, 17, 29, 0.9)';
            ctx.strokeStyle = pl.isAlienPlanet ? '#fbbf24' : '#38bdf8';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.roundRect(-badgeW * 0.5, pl.spaceRadius + 14, badgeW, 36, 8);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#ffffff';
            ctx.textAlign = 'center';
            ctx.fillText(labelText, 0, pl.spaceRadius + 30);
            ctx.fillStyle = pl.isAlienPlanet ? '#fde047' : '#7dd3fc';
            ctx.font = 'bold 10px "Noto Sans KR", sans-serif';
            ctx.fillText(subText, 0, pl.spaceRadius + 44);

            ctx.restore();
          }
        }

        // 2) ATMOSPHERE LAYER DIVIDERS (`상하 이동하면 대기권 변경` · `대기권 돌파선` · `착륙선`)
        const skyLayerLines = [
          {
            y: SPACE_BREAKTHROUGH_Y,
            color: '#22d3ee',
            label: '🛸 대기권 돌파선 (위로 돌파 시 우주선 변신 & 주변 행성 표시!)',
          },
          {
            y: SKY_STRATOSPHERE_TOP_Y,
            color: '#a78bfa',
            label: `🌌 상층 열권 ▲ / ▼ 중층 성층권 (${planetProf.skyNameKo})`,
          },
          {
            y: SKY_TROPOSPHERE_TOP_Y,
            color: '#fef08a',
            label: `☁️ 중층 성층권 ▲ / ▼ 저층 대류권 (${planetProf.skyNameKo})`,
          },
          {
            y: SKY_LANDING_TRIGGER_Y,
            color: '#4ade80',
            label: `🛬 대기권 착륙선 (아래로 내려가면 ${planetProf.badgeEmoji} 땅으로 착륙!)`,
          },
        ];
        for (const sl of skyLayerLines) {
          if (sl.y < camY - 60 || sl.y > camY + viewH + 60) continue;
          ctx.save();
          ctx.strokeStyle = sl.color;
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = 2;
          ctx.setLineDash([12, 10]);
          ctx.beginPath();
          ctx.moveTo(60, sl.y);
          ctx.lineTo(WORLD_WIDTH - 60, sl.y);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 0.94;
          ctx.font = 'bold 11px "Noto Sans KR", sans-serif';
          const lw = ctx.measureText(sl.label).width + 24;
          const lx = Math.max(70, Math.min(WORLD_WIDTH - lw - 70, camX + viewW * 0.5 - lw * 0.5));
          ctx.fillStyle = 'rgba(4, 17, 29, 0.88)';
          ctx.strokeStyle = sl.color;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(lx, sl.y - 12, lw, 22, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = sl.color;
          ctx.textAlign = 'center';
          ctx.fillText(sl.label, lx + lw * 0.5, sl.y + 3);
          ctx.restore();
        }

        // 3) Reduced 50% Atmospheric Clouds (11 clouds across Stratosphere & Troposphere)
        for (let cl = 0; cl < 11; cl++) {
          const drift =
            ((now * (0.018 + (cl % 3) * 0.008) + cl * 290) % (WORLD_WIDTH + 320)) - 160;
          const cy = SKY_STRATOSPHERE_TOP_Y - 80 + ((cl * 163) % 1280);
          if (cy < camY - 120 || cy > camY + viewH + 120) continue;
          const scale = 0.85 + (cl % 3) * 0.22;
          ctx.save();
          ctx.translate(drift, cy);
          ctx.scale(scale, scale);
          ctx.fillStyle = planetProf.isAlienPlanet
            ? 'rgba(255, 255, 255, 0.34)'
            : 'rgba(255, 255, 255, 0.82)';
          ctx.beginPath();
          ctx.arc(-34, 6, 22, 0, Math.PI * 2);
          ctx.arc(-8, -6, 30, 0, Math.PI * 2);
          ctx.arc(24, -2, 26, 0, Math.PI * 2);
          ctx.arc(46, 8, 19, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 4) PLANETARY LANDING SURFACE AT BOTTOM (`y = SKY_GROUND_SURFACE_Y = 3020`)
        if (camY + viewH > SKY_GROUND_SURFACE_Y - 120) {
          ctx.fillStyle = planetProf.isAlienPlanet ? planetProf.landGroundTopColor : '#15803d';
          ctx.fillRect(
            0,
            SKY_GROUND_SURFACE_Y,
            WORLD_WIDTH,
            SKY_EXTENDED_WORLD_HEIGHT - SKY_GROUND_SURFACE_Y
          );
          ctx.fillStyle = '#334155';
          ctx.fillRect(140, SKY_GROUND_SURFACE_Y + 8, WORLD_WIDTH - 280, 48);
          ctx.fillStyle = '#facc15';
          for (let rx = 190; rx < WORLD_WIDTH - 220; rx += 76) {
            ctx.fillRect(rx, SKY_GROUND_SURFACE_Y + 29, 38, 5);
          }
        }
      } else {
        // SEA DOMAIN: Earth Ocean Zones OR Alien Bioluminescent Seas!
        const oceanGrad = ctx.createLinearGradient(0, -camY, 0, WORLD_HEIGHT - camY);
        if (currentPlanetId !== 'earth') {
          oceanGrad.addColorStop(0, planetProf.skyMidColor);
          oceanGrad.addColorStop(0.035, planetProf.seaTopColor);
          oceanGrad.addColorStop(0.32, planetProf.surfaceTint);
          oceanGrad.addColorStop(0.68, planetProf.seaDeepColor);
          oceanGrad.addColorStop(1, '#020617');
        } else {
          oceanGrad.addColorStop(0, activeRegionProfile.skyTopColor);
          oceanGrad.addColorStop(0.035, activeRegionProfile.waterTopColor);
          oceanGrad.addColorStop(0.24, activeRegionProfile.waterMidColor);
          oceanGrad.addColorStop(0.55, activeRegionProfile.waterDeepColor);
          oceanGrad.addColorStop(0.82, '#041628');
          oceanGrad.addColorStop(1, '#020813');
        }
        ctx.fillStyle = oceanGrad;
        ctx.fillRect(0, 0, viewW, viewH);

        ctx.translate(-camX + shakeX, -camY + shakeY);

        // Parallax Background Seamount Silhouettes
        ctx.fillStyle =
          currentPlanetId !== 'earth' ? 'rgba(30, 27, 75, 0.55)' : 'rgba(7, 36, 62, 0.55)';
        ctx.beginPath();
        ctx.moveTo(0, SURFACE_Y + 450);
        ctx.lineTo(350, SURFACE_Y + 210);
        ctx.lineTo(760, SURFACE_Y + 420);
        ctx.lineTo(1240, SURFACE_Y + 190);
        ctx.lineTo(1680, SURFACE_Y + 380);
        ctx.lineTo(WORLD_WIDTH, SURFACE_Y + 240);
        ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
        ctx.lineTo(0, WORLD_HEIGHT);
        ctx.closePath();
        ctx.fill();

        // Sunbeams / Volumetric Caustic Rays
        ctx.save();
        for (let r = 0; r < 8; r++) {
          const rayX = 200 + r * 230 + Math.sin(now * 0.0006 + r) * 35;
          const rayGrad = ctx.createLinearGradient(rayX, SURFACE_Y, rayX + 90, SURFACE_Y + 860);
          rayGrad.addColorStop(
            0,
            currentPlanetId !== 'earth'
              ? 'rgba(232, 121, 249, 0.2)'
              : 'rgba(186, 230, 253, 0.22)'
          );
          rayGrad.addColorStop(1, 'rgba(186, 230, 253, 0)');
          ctx.fillStyle = rayGrad;
          ctx.beginPath();
          ctx.moveTo(rayX - 38, SURFACE_Y);
          ctx.lineTo(rayX + 48, SURFACE_Y);
          ctx.lineTo(rayX + 170, SURFACE_Y + 860);
          ctx.lineTo(rayX - 85, SURFACE_Y + 860);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();

        // Left & Right Ocean Boundary Reef Walls
        ctx.fillStyle = currentPlanetId !== 'earth' ? '#1e1b4b' : '#0f2942';
        ctx.strokeStyle = '#04111d';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, SURFACE_Y);
        for (let y = SURFACE_Y; y <= WORLD_HEIGHT; y += 140) {
          const ledgeX = 68 + Math.sin(y * 0.015) * 24;
          ctx.lineTo(ledgeX, y);
        }
        ctx.lineTo(0, WORLD_HEIGHT);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(WORLD_WIDTH, SURFACE_Y);
        for (let y = SURFACE_Y; y <= WORLD_HEIGHT; y += 140) {
          const ledgeX = WORLD_WIDTH - 68 - Math.cos(y * 0.015) * 24;
          ctx.lineTo(ledgeX, y);
        }
        ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Left & Right Horizontal Sea Zone Transition Signposts (`바다 좌우 이동하면 해역변경`)
        if (!fishingBobber.active) {
          const curSeaIdx = EARTH_SEA_ZONE_ORDER.indexOf(earthSeaZone);
          const leftSeaLabel =
            currentPlanetId !== 'earth'
              ? planetProf.seaZoneNamesKo[(alienZoneIndex + 1) % 2]
              : getOceanRegionProfile(
                  EARTH_SEA_ZONE_ORDER[
                    (curSeaIdx - 1 + EARTH_SEA_ZONE_ORDER.length) % EARTH_SEA_ZONE_ORDER.length
                  ]
                ).shortNameKo;
          const rightSeaLabel =
            currentPlanetId !== 'earth'
              ? planetProf.seaZoneNamesKo[(alienZoneIndex + 1) % 2]
              : getOceanRegionProfile(
                  EARTH_SEA_ZONE_ORDER[(curSeaIdx + 1) % EARTH_SEA_ZONE_ORDER.length]
                ).shortNameKo;
          const seaSignY = Math.max(SURFACE_Y + 60, Math.min(WORLD_HEIGHT - 160, diver.y));
          ctx.save();
          ctx.font = 'bold 11px "Noto Sans KR", sans-serif';
          ctx.fillStyle = 'rgba(4, 17, 29, 0.85)';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(14, seaSignY - 13, 148, 24, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#bae6fd';
          ctx.textAlign = 'left';
          ctx.fillText(`◀ 해역: ${leftSeaLabel}`, 22, seaSignY + 3);

          ctx.fillStyle = 'rgba(4, 17, 29, 0.85)';
          ctx.beginPath();
          ctx.roundRect(WORLD_WIDTH - 162, seaSignY - 13, 148, 24, 6);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#bae6fd';
          ctx.textAlign = 'right';
          ctx.fillText(`해역: ${rightSeaLabel} ▶`, WORLD_WIDTH - 22, seaSignY + 3);
          ctx.restore();
        }

        // Stepped Seabed Terraces
        for (const st of seabedTerraces) {
          if (
            st.x + st.width < camX - 100 ||
            st.x > camX + viewW + 100 ||
            st.y + st.height < camY - 100 ||
            st.y > camY + viewH + 100
          ) {
            continue;
          }
          ctx.save();
          ctx.translate(st.x, st.y);
          if (st.biome === 'sand_shelf') {
            const sandGrad = ctx.createLinearGradient(0, 0, 0, st.height);
            sandGrad.addColorStop(0, 'rgba(217, 185, 130, 0.78)');
            sandGrad.addColorStop(0.35, 'rgba(71, 85, 105, 0.88)');
            sandGrad.addColorStop(1, 'rgba(15, 23, 42, 0.94)');
            ctx.fillStyle = sandGrad;
            ctx.strokeStyle = '#fbbf24';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.roundRect(0, 0, st.width, st.height, 12);
            ctx.fill();
            ctx.stroke();
          } else if (st.biome === 'coral_arch') {
            ctx.fillStyle = 'rgba(30, 41, 59, 0.9)';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(0, st.height);
            ctx.quadraticCurveTo(st.width * 0.5, -14, st.width, st.height);
            ctx.lineTo(st.width * 0.82, st.height);
            ctx.quadraticCurveTo(st.width * 0.5, st.height * 0.35, st.width * 0.18, st.height);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillStyle = 'rgba(15, 35, 56, 0.92)';
            ctx.strokeStyle = '#64748b';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(12, 0);
            ctx.lineTo(st.width - 14, 4);
            ctx.lineTo(st.width, st.height);
            ctx.lineTo(0, st.height);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }

        // Stratified Depth Zone Milestone Divider Lines
        const depthMilestones = [
          { meters: 30, color: '#a855f7' },
          { meters: 60, color: '#38bdf8' },
          { meters: 140, color: '#fbbf24' },
          { meters: 230, color: '#f43f5e' },
        ];
        for (const m of depthMilestones) {
          const lineY = SURFACE_Y + m.meters * 14;
          if (lineY < camY - 60 || lineY > camY + viewH + 60) continue;
          ctx.save();
          ctx.strokeStyle = m.color;
          ctx.lineWidth = 1.2;
          ctx.globalAlpha = 0.32;
          ctx.setLineDash([8, 10]);
          ctx.beginPath();
          ctx.moveTo(110, lineY);
          ctx.lineTo(WORLD_WIDTH - 110, lineY);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 0.78;
          ctx.fillStyle = 'rgba(4, 17, 29, 0.8)';
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';
          ctx.beginPath();
          ctx.roundRect(camX + 12, lineY - 9, 42, 18, 4);
          ctx.fill();
          ctx.fillStyle = m.color;
          ctx.fillText(`${m.meters}m`, camX + 18, lineY + 3);
          ctx.restore();
        }

        // 50% Reduced Coral Reefs & Regional Flora
        for (let cIdx = 0; cIdx < coralStructures.length; cIdx++) {
          const c = coralStructures[cIdx];
          if (
            c.x < camX - 80 ||
            c.x > camX + viewW + 80 ||
            c.y < camY - 80 ||
            c.y > camY + viewH + 80
          ) {
            continue;
          }
          ctx.save();
          const cGrimace = c.grimaceTimer ?? 0;
          if (cGrimace > 0) {
            const ci = Math.min(1, cGrimace / 0.6);
            ctx.translate(c.x + Math.sin(cGrimace * 58) * 3.5 * ci, c.y);
            ctx.scale(1 + 0.1 * ci, 1 - 0.1 * ci);
          } else {
            ctx.translate(c.x, c.y);
          }
          ctx.fillStyle = c.color;
          ctx.strokeStyle = '#04111d';
          ctx.lineWidth = 2;
          if (c.kind === 'ice_crystal') {
            ctx.strokeStyle = '#e0f2fe';
            ctx.beginPath();
            ctx.moveTo(0, -c.radius * 1.35);
            ctx.lineTo(c.radius * 0.65, -c.radius * 0.4);
            ctx.lineTo(c.radius * 0.45, c.radius * 0.2);
            ctx.lineTo(-c.radius * 0.45, c.radius * 0.2);
            ctx.lineTo(-c.radius * 0.65, -c.radius * 0.4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (c.kind === 'frost_spire') {
            for (let s = -1; s <= 1; s++) {
              ctx.beginPath();
              ctx.moveTo(s * 9 - 6, 4);
              ctx.lineTo(s * 11, -c.radius * (1.4 - Math.abs(s) * 0.3));
              ctx.lineTo(s * 9 + 6, 4);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
            }
          } else if (c.kind === 'hibiscus_coral') {
            for (let petal = 0; petal < 5; petal++) {
              const ang = (petal / 5) * Math.PI * 2;
              ctx.beginPath();
              ctx.ellipse(
                Math.cos(ang) * c.radius * 0.45,
                -8 + Math.sin(ang) * c.radius * 0.35,
                c.radius * 0.45,
                c.radius * 0.28,
                ang,
                0,
                Math.PI * 2
              );
              ctx.fill();
              ctx.stroke();
            }
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.arc(0, -8, 4.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (c.kind === 'sea_fan') {
            ctx.strokeStyle = c.color;
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, -c.radius * 0.4, c.radius * 0.95, Math.PI * 1.1, Math.PI * 1.9);
            ctx.stroke();
            for (let f = -3; f <= 3; f++) {
              ctx.beginPath();
              ctx.moveTo(0, 4);
              ctx.lineTo(f * 8, -c.radius * 1.25);
              ctx.stroke();
            }
          } else if (c.kind === 'brain_coral') {
            ctx.beginPath();
            ctx.arc(0, 0, c.radius, Math.PI, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (c.kind === 'staghorn') {
            for (let b = -2; b <= 2; b++) {
              ctx.strokeStyle = c.color;
              ctx.lineWidth = 5;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(b * 11, -c.radius * 1.2);
              ctx.stroke();
            }
          } else {
            ctx.beginPath();
            ctx.ellipse(0, 0, c.radius * 0.9, c.radius * 0.45, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          if (cGrimace > 0) {
            drawFloraGrimaceFace(ctx, 0, -c.radius * 0.48, Math.max(0.85, c.radius / 26), cGrimace);
          }
          ctx.restore();
        }

        // Benthic Flora & Fauna Hazards
        for (const bh of benthicHazards) {
          if (
            bh.x < camX - 90 ||
            bh.x > camX + viewW + 90 ||
            bh.y < camY - 90 ||
            bh.y > camY + viewH + 90
          ) {
            continue;
          }
          ctx.save();
          ctx.translate(bh.x, bh.y);
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
          ctx.lineWidth = 1.4;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, bh.radius + 6, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);

          if (bh.kind === 'venom_anemone') {
            ctx.fillStyle = '#701a75';
            ctx.beginPath();
            ctx.roundRect(-14, 2, 28, 14, 6);
            ctx.fill();
            ctx.strokeStyle = '#e879f9';
            ctx.lineWidth = 3.2;
            ctx.lineCap = 'round';
            for (let t = -4; t <= 4; t++) {
              const sway = Math.sin(bh.phase + t * 0.7) * 6;
              ctx.beginPath();
              ctx.moveTo(t * 3, 4);
              ctx.quadraticCurveTo(t * 4.5 + sway, -10, t * 5.2 + sway * 1.3, -bh.radius * 0.95);
              ctx.stroke();
              ctx.fillStyle = '#fef08a';
              ctx.beginPath();
              ctx.arc(t * 5.2 + sway * 1.3, -bh.radius * 0.95, 2.2, 0, Math.PI * 2);
              ctx.fill();
            }
          } else if (bh.kind === 'fire_coral') {
            ctx.strokeStyle = '#fb923c';
            ctx.lineWidth = 4.5;
            ctx.lineCap = 'round';
            for (let b = -3; b <= 3; b++) {
              ctx.beginPath();
              ctx.moveTo(b * 4, 8);
              ctx.lineTo(b * 7, -bh.radius * 0.85);
              ctx.stroke();
            }
          } else {
            ctx.fillStyle = '#3b0764';
            ctx.beginPath();
            ctx.arc(0, 0, bh.radius * 0.55, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 2;
            for (let s = 0; s < 12; s++) {
              const a = (s / 12) * Math.PI * 2 + bh.phase * 0.1;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(a) * bh.radius, Math.sin(a) * bh.radius);
              ctx.stroke();
            }
          }
          ctx.restore();
        }

        // Haenyeo Seabed Foraging & Salvage Nodes
        for (const fn of forageNodes) {
          if (
            fn.x < camX - 130 ||
            fn.x > camX + viewW + 130 ||
            fn.y < camY - 130 ||
            fn.y > camY + viewH + 130
          ) {
            continue;
          }
          if (fn.collected) continue;

          const bob = Math.sin(now * 0.004 + fn.phaseOffset) * 3;
          ctx.save();
          ctx.translate(fn.x, fn.y + bob);

          if (fn.kind === 'giant_clam') {
            ctx.fillStyle = 'rgba(244, 114, 182, 0.16)';
            ctx.beginPath();
            ctx.arc(0, 0, 28, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#475569';
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(0, 6, 22, 11, 0, 0, Math.PI);
            ctx.fill();
            ctx.stroke();

            const openAngle = -0.35 + Math.sin(now * 0.003 + fn.uid) * 0.08;
            ctx.save();
            ctx.rotate(openAngle);
            ctx.fillStyle = '#64748b';
            ctx.beginPath();
            ctx.ellipse(0, -5, 22, 11, 0, Math.PI, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();

            ctx.fillStyle = '#ec4899';
            ctx.beginPath();
            ctx.ellipse(0, 3, 16, 5, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#fef9c3';
            ctx.shadowColor = '#fde047';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(0, 1, 6.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          } else if (fn.kind === 'spiny_urchin') {
            ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
            ctx.beginPath();
            ctx.arc(0, 0, 24, 0, Math.PI * 2);
            ctx.fill();

            ctx.strokeStyle = '#facc15';
            ctx.lineWidth = 2;
            for (let s = 0; s < 14; s++) {
              const a = (s / 14) * Math.PI * 2;
              ctx.beginPath();
              ctx.moveTo(0, 0);
              ctx.lineTo(Math.cos(a) * 19, Math.sin(a) * 19);
              ctx.stroke();
            }
            ctx.fillStyle = '#3b0764';
            ctx.beginPath();
            ctx.arc(0, 0, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#f59e0b';
            ctx.beginPath();
            ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
            ctx.fill();
          } else if (fn.kind === 'ancient_shipwreck') {
            ctx.fillStyle = 'rgba(245, 158, 11, 0.14)';
            ctx.beginPath();
            ctx.ellipse(0, 0, 56, 32, 0, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = '#451a03';
            ctx.strokeStyle = '#92400e';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(-46, -8);
            ctx.lineTo(44, -14);
            ctx.lineTo(36, 16);
            ctx.lineTo(-38, 16);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();

            ctx.strokeStyle = '#78350f';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(-6, 14);
            ctx.lineTo(-14, -36);
            ctx.stroke();

            for (let p = -1; p <= 1; p++) {
              ctx.fillStyle = '#fbbf24';
              ctx.beginPath();
              ctx.arc(p * 16, 2, 4.5, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            const pulse = 1 + Math.sin(now * 0.007 + fn.uid) * 0.1;
            ctx.fillStyle = 'rgba(45, 212, 191, 0.2)';
            ctx.strokeStyle = '#5eead4';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 28 * pulse, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = '#2dd4bf';
            ctx.strokeStyle = '#ccfbf1';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(-6, -16);
            ctx.lineTo(6, -16);
            ctx.quadraticCurveTo(3, -10, 12, -3);
            ctx.quadraticCurveTo(14, 9, 7, 16);
            ctx.lineTo(-7, 16);
            ctx.quadraticCurveTo(-14, 9, -12, -3);
            ctx.quadraticCurveTo(-3, -10, -6, -16);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          }

          if (Math.hypot(fn.x - diver.x, fn.y - diver.y) < 105 && currentAppState === 'playing') {
            const shortTag =
              fn.kind === 'giant_clam'
                ? '대왕조개'
                : fn.kind === 'spiny_urchin'
                ? '황금성게'
                : fn.kind === 'ancient_shipwreck'
                ? '난파선'
                : '문화재';
            ctx.fillStyle = '#fef08a';
            ctx.font = 'bold 9px "Noto Sans KR", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(shortTag, 0, -24);
          }

          ctx.restore();
        }

        // Surface Water Foam & Sea Landmarks
        ctx.fillStyle = 'rgba(224, 242, 254, 0.72)';
        ctx.fillRect(0, SURFACE_Y - 4, WORLD_WIDTH, 6);

        const landmarkAnchors = [
          activeRegionProfile.boatCenterX - 240,
          activeRegionProfile.boatCenterX + 240,
        ];

        for (let aIdx = 0; aIdx < landmarkAnchors.length; aIdx++) {
          const anchorX = Math.max(220, Math.min(WORLD_WIDTH - 220, landmarkAnchors[aIdx]));
          ctx.save();
          ctx.translate(anchorX, SURFACE_Y);

          if (currentPlanetId !== 'earth') {
            // Alien Ocean Crystal Islet Spire
            ctx.fillStyle = planetProf.landGroundBottomColor;
            ctx.strokeStyle = planetProf.landSkyColor;
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(-88, 4);
            ctx.lineTo(-26, -54);
            ctx.lineTo(12, -26);
            ctx.lineTo(44, -62);
            ctx.lineTo(92, 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (earthSeaZone === 'arctic') {
            ctx.fillStyle = '#e0f2fe';
            ctx.strokeStyle = '#bae6fd';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.moveTo(-130, 4);
            ctx.lineTo(-95, -52);
            ctx.lineTo(-45, -28);
            ctx.lineTo(-10, -68);
            ctx.lineTo(42, -32);
            ctx.lineTo(95, -44);
            ctx.lineTo(135, 4);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (earthSeaZone === 'antarctic') {
            ctx.fillStyle = '#f0f9ff';
            ctx.strokeStyle = '#7dd3fc';
            ctx.lineWidth = 2.5;
            ctx.beginPath();
            ctx.roundRect(-125, -26, 250, 30, 8);
            ctx.fill();
            ctx.stroke();
          } else if (earthSeaZone === 'hawaii') {
            ctx.fillStyle = '#78350f';
            ctx.beginPath();
            ctx.moveTo(-115, 4);
            ctx.lineTo(-55, -54);
            ctx.lineTo(-15, -54);
            ctx.lineTo(45, 4);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.ellipse(20, 0, 95, 10, 0, Math.PI, Math.PI * 2);
            ctx.fill();
          } else if (earthSeaZone === 'miami') {
            ctx.fillStyle = '#fef08a';
            ctx.beginPath();
            ctx.ellipse(0, 2, 115, 12, 0, Math.PI, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = '#fde68a';
            ctx.beginPath();
            ctx.ellipse(0, 2, 95, 10, 0, Math.PI, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fb7185';
            ctx.beginPath();
            ctx.arc(-28, -4, 14, Math.PI, 0);
            ctx.fill();
            ctx.fillStyle = '#2dd4bf';
            ctx.beginPath();
            ctx.arc(24, -4, 12, Math.PI, 0);
            ctx.fill();
          }
          ctx.restore();
        }

        // Expedition Dive Boat
        ctx.save();
        ctx.translate(boatX, SURFACE_Y - 6);
        ctx.strokeStyle = isAboardBoat ? 'rgba(45, 212, 191, 0.85)' : 'rgba(251, 191, 36, 0.55)';
        ctx.lineWidth = isAboardBoat ? 3 : 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(0, 48, 110, 0, Math.PI);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = '#cbd5e1';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-55, 10);
        ctx.lineTo(-55, 48);
        ctx.moveTo(-41, 10);
        ctx.lineTo(-41, 48);
        for (let step = 18; step <= 42; step += 8) {
          ctx.moveTo(-55, step);
          ctx.lineTo(-41, step);
        }
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-96, -20);
        ctx.lineTo(96, -20);
        ctx.lineTo(76, 12);
        ctx.lineTo(-76, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-84, -8, 168, 6);

        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-44, -48, 64, 28);
        ctx.strokeRect(-44, -48, 64, 28);
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-34, -42, 22, 14);
        ctx.fillRect(-4, -42, 16, 14);

        if (isAboardBoat) {
          ctx.strokeStyle = '#fbbf24';
          ctx.lineWidth = 3.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(28, -22);
          ctx.quadraticCurveTo(56, -52, 82, fishingBobber.active ? -34 : -46);
          ctx.stroke();
        }

        ctx.fillStyle = isAboardBoat ? 'rgba(13, 148, 136, 0.94)' : 'rgba(4, 17, 29, 0.88)';
        ctx.beginPath();
        ctx.roundRect(-165, 16, 330, 22, 6);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 11px "Noto Sans KR", sans-serif';
        ctx.textAlign = 'center';
        const isEnCanvas = propsRef.current.lang === 'en';
        ctx.fillText(
          isAboardBoat
            ? fishingBobber.active
              ? fishingBobber.phase === 'forced_ascending'
                ? isEnCanvas
                  ? `⬆️ Time Up! Forced Reel-In (${Math.ceil(fishingBobber.forcedAscentRemainingSec ?? 0)}s)`
                  : `⬆️ 시간 만료! 10초 강제 인양 중 (${Math.ceil(fishingBobber.forcedAscentRemainingSec ?? 0)}s)`
                : isEnCanvas
                  ? `🎣 Fishing (${fishingBobber.depthMeters}m · ${Math.ceil(fishingBobber.descendRemainingSec ?? FISHING_BOBBER_MAX_DESCEND_SEC)}s left)`
                  : `🎣 선상 낚시 중 (${fishingBobber.depthMeters}m · 남은시간 ${Math.ceil(fishingBobber.descendRemainingSec ?? FISHING_BOBBER_MAX_DESCEND_SEC)}s)`
              : isEnCanvas
                ? '🚤 Aboard Boat! [🎣 Cast Line] · ◀/▶ Sail · ▼ Dive'
                : '🚤 보트 탑승 중! [🎣 낚시찌(20초)] · ◀/▶ 해역 이동 · ▼ 입수'
            : isEnCanvas
              ? '🚤 Swim to Boat to Board · Move Left/Right to Change Sea'
              : '🚤 수면 보트 접근 시 자동 탑승 · 좌우 끝 이동 시 해역 변경',
          0,
          31
        );
        ctx.restore();

        // Boat Fishing Bobber (`낚시찌`: 20s Max Descent + 10s Mandatory Forced Ascent!)
        if (fishingBobber.active && isAboardBoat) {
          const rodTipWorldX = boatX + 82;
          const rodTipWorldY = SURFACE_Y - 40;
          const isForcedUp = fishingBobber.phase === 'forced_ascending';
          const bobberBob = isForcedUp ? 0 : Math.sin(now * 0.008) * 3.5;
          const bx = fishingBobber.x;
          const by = fishingBobber.y + bobberBob;

          ctx.save();
          ctx.strokeStyle = isForcedUp ? 'rgba(248, 113, 113, 0.95)' : 'rgba(224, 242, 254, 0.88)';
          ctx.lineWidth = isForcedUp ? 2.8 : 2.2;
          ctx.beginPath();
          ctx.moveTo(rodTipWorldX, rodTipWorldY);
          ctx.lineTo(bx, by - 18);
          ctx.stroke();

          ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bx, by + 14);
          ctx.lineTo(bx, by + 28);
          ctx.stroke();

          const ripplePulse = 1 + Math.sin(now * 0.012) * 0.14;
          ctx.fillStyle = isForcedUp ? 'rgba(239, 68, 68, 0.18)' : 'rgba(56, 189, 248, 0.14)';
          ctx.strokeStyle = isForcedUp ? 'rgba(248, 113, 113, 0.88)' : 'rgba(250, 204, 21, 0.72)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.arc(bx, by, 38 * ripplePulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          ctx.translate(bx, by);
          ctx.fillStyle = '#facc15';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.roundRect(-2.5, -24, 5, 12, 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ef4444';
          ctx.beginPath();
          ctx.arc(0, 0, 13, Math.PI, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, 13, 0, Math.PI);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#fbbf24';
          ctx.fillRect(-13, -2, 26, 4);

          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.moveTo(0, 16);
          ctx.lineTo(0, 27);
          ctx.arc(5, 27, 5, Math.PI, 0.15, true);
          ctx.stroke();

          ctx.fillStyle = '#fb7185';
          ctx.beginPath();
          ctx.arc(7, 25, 4, 0, Math.PI * 2);
          ctx.fill();

          // Live 20s Descent / 10s Forced Ascent Timer Badge + Progress Bar above Bobber!
          const remSec = isForcedUp
            ? Math.max(0, fishingBobber.forcedAscentRemainingSec ?? 0)
            : Math.max(0, fishingBobber.descendRemainingSec ?? FISHING_BOBBER_MAX_DESCEND_SEC);
          const ratio = isForcedUp
            ? Math.min(1, remSec / FISHING_BOBBER_FORCED_ASCENT_SEC)
            : Math.min(1, remSec / FISHING_BOBBER_MAX_DESCEND_SEC);
          ctx.fillStyle = isForcedUp ? 'rgba(127, 29, 29, 0.94)' : 'rgba(4, 17, 29, 0.9)';
          ctx.strokeStyle = isForcedUp ? '#f87171' : '#fbbf24';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(-104, -56, 208, 28, 7);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isForcedUp ? '#fecaca' : '#fef08a';
          ctx.font = 'bold 10.5px "Noto Sans KR", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(
            isForcedUp
              ? `⬆️ 시간초과! 강제 인양 중 (${Math.ceil(remSec)}s)`
              : `🎣 수심 ${fishingBobber.depthMeters}m · 남은시간 ${Math.ceil(remSec)}s`,
            0,
            -40
          );

          // Timer Bar inside Badge
          ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
          ctx.fillRect(-92, -34, 184, 4);
          ctx.fillStyle = isForcedUp ? '#ef4444' : remSec <= 5 ? '#fb923c' : '#2dd4bf';
          ctx.fillRect(-92, -34, 184 * ratio, 4);

          ctx.restore();
        }

      // Swaying Kelp Forest & Regional Seaweed Flora (Initialized per Region!)
      for (const k of kelps) {
        if (k.x < camX - 100 || k.x > camX + viewW + 100) continue;
        const kGrimace = k.grimaceTimer ?? 0;
        const painShake = kGrimace > 0 ? Math.sin(kGrimace * 62) * 8 : 0;
        ctx.strokeStyle = k.hue;
        ctx.lineWidth = 8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(k.x, k.baseY);
        const sway = Math.sin(now * 0.002 + k.x * 0.02) * 22 + painShake;
        ctx.quadraticCurveTo(
          k.x + sway,
          k.baseY - k.height * 0.5,
          k.x + sway * 0.6,
          k.baseY - k.height
        );
        ctx.stroke();
        if (kGrimace > 0) {
          drawFloraGrimaceFace(ctx, k.x + sway * 0.55, k.baseY - k.height * 0.62, 1.0, kGrimace);
        }
      }
      }

      // Render Pickups (O2 Capsules in Ocean; Parachute Supply Crates in Sky; Ground Supply Crates in Africa)
      for (const item of pickups) {
        if (
          item.x < camX - 100 ||
          item.x > camX + viewW + 100 ||
          item.y < camY - 100 ||
          item.y > camY + viewH + 100
        ) {
          continue;
        }
        if (item.collected) {
          if (item.kind === 'o2_capsule') {
            ctx.save();
            ctx.translate(item.x, item.y);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.arc(0, 0, 20, 0, Math.PI * 2);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#7dd3fc';
            ctx.font = 'bold 9px "JetBrains Mono", "Noto Sans KR", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`O2 ${Math.ceil(item.respawnTimer)}s`, 0, 3);
            ctx.restore();
          }
          continue;
        }
        const bobY = item.y + Math.sin(now * 0.004 + item.bobOffset) * 6;
        ctx.save();
        ctx.translate(item.x, bobY);
        if (item.kind === 'o2_capsule') {
          // Glowing Cyan Aura Ring
          ctx.fillStyle = 'rgba(56, 189, 248, 0.18)';
          ctx.strokeStyle = 'rgba(125, 211, 252, 0.65)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.arc(0, 0, 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Valve Neck
          ctx.fillStyle = '#94a3b8';
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2;
          ctx.fillRect(-5, -23, 10, 6);
          ctx.strokeRect(-5, -23, 10, 6);

          // Pressurized O2 Cylinder Body
          ctx.fillStyle = '#0284c7';
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.roundRect(-13, -17, 26, 34, 9);
          ctx.fill();
          ctx.stroke();

          // Yellow Hazard Band
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-11, -9, 22, 5);

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px "JetBrains Mono", "Noto Sans KR", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('O2', 0, 7);
        } else if (item.kind === 'sunken_treasure_chest') {
          // Radiant Golden Milestone Event Beacon Pillar & Sunken Treasure Chest
          const pulse = 1 + Math.sin(now * 0.008) * 0.1;
          ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.arc(0, 0, 34 * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Ornate Sunken Gold Chest Body
          ctx.fillStyle = '#92400e';
          ctx.strokeStyle = '#facc15';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.roundRect(-22, -16, 44, 32, 6);
          ctx.fill();
          ctx.stroke();

          // Gold Trim Bands & Glowing Ruby Lock
          ctx.fillStyle = '#facc15';
          ctx.fillRect(-22, -3, 44, 5);
          ctx.fillRect(-12, -16, 4, 32);
          ctx.fillRect(8, -16, 4, 32);
          ctx.fillStyle = '#f43f5e';
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.fill();

          // Floating Event Badge
          ctx.fillStyle = 'rgba(4, 17, 29, 0.9)';
          ctx.beginPath();
          ctx.roundRect(-68, -42, 136, 18, 5);
          ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 10px "Noto Sans KR", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`★ ${item.milestoneMeters ?? 30}m 이벤트: 침몰 보물상자`, 0, -29);
        } else if (item.kind === 'oxygen_refill_node') {
          // Temporary Hydrothermal Oxygen Refill Station with Aura Ring & Timer
          const pulse = 1 + Math.sin(now * 0.009) * 0.08;
          ctx.fillStyle = 'rgba(56, 189, 248, 0.15)';
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, 48 * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          // Hydrothermal O2 Core Generator
          ctx.fillStyle = '#0369a1';
          ctx.strokeStyle = '#7dd3fc';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          ctx.arc(0, 0, 22, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#e0f2fe';
          ctx.font = 'bold 10px "JetBrains Mono", "Noto Sans KR", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('O2 MAX', 0, -1);
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 9px "JetBrains Mono", monospace';
          ctx.fillText(`${Math.ceil(item.nodeDurationTimer ?? 0)}s`, 0, 11);

          // Floating Event Badge
          ctx.fillStyle = 'rgba(4, 17, 29, 0.9)';
          ctx.beginPath();
          ctx.roundRect(-72, -44, 144, 18, 5);
          ctx.fill();
          ctx.fillStyle = '#38bdf8';
          ctx.font = 'bold 10px "Noto Sans KR", sans-serif';
          ctx.fillText(`★ ${item.milestoneMeters ?? 30}m 이벤트: 산소 충전 노드`, 0, -31);
        } else if (item.kind === 'whale_poop') {
          // Floating Whale Poop / Golden Ambergris Plume (고래똥 · 황금 용연향)
          const pulse = 1 + Math.sin(now * 0.007 + item.bobOffset) * 0.12;
          ctx.fillStyle = 'rgba(217, 119, 6, 0.22)';
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.78)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          // 3-Tier Coiled Whale Poop / Golden Ambergris Silhouette
          ctx.fillStyle = '#92400e';
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(0, 8, 15, 6.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#b45309';
          ctx.beginPath();
          ctx.ellipse(0, 1, 11.5, 5.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = '#d97706';
          ctx.beginPath();
          ctx.moveTo(-6.5, -3);
          ctx.quadraticCurveTo(0, -16, 4, -9);
          ctx.quadraticCurveTo(7.5, -3, 0, -2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          // Golden Ambergris Sparkle Flecks
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(-5, 6, 2, 0, Math.PI * 2);
          ctx.arc(4, 1, 1.8, 0, Math.PI * 2);
          ctx.fill();

          // Compact Floating Label
          ctx.fillStyle = 'rgba(4, 17, 29, 0.86)';
          ctx.beginPath();
          ctx.roundRect(-56, -34, 112, 16, 4);
          ctx.fill();
          ctx.fillStyle = '#fde047';
          ctx.font = 'bold 9.5px "Noto Sans KR", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('💩 고래똥 (용연향)', 0, -22);
        } else if (item.kind === 'weapon_crate') {
          const curLvl = propsRef.current.weaponLevel;
          const nextLvl = Math.min(MAX_WEAPON_UPGRADE_LEVEL, curLvl + 1);
          const nextTier = getWeaponUpgradeTier(nextLvl);
          const pulse = 1 + Math.sin(now * 0.008 + item.bobOffset) * 0.1;

          // Pulsing tactical upgrade aura ring so weapon crates pop immediately
          ctx.fillStyle = 'rgba(250, 204, 21, 0.16)';
          ctx.strokeStyle = nextTier.badgeColor;
          ctx.lineWidth = 2.2;
          ctx.setLineDash([6, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, 30 * pulse, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.setLineDash([]);

          if (renderDomain === 'sky') {
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-16, -14);
            ctx.lineTo(-24, -36);
            ctx.moveTo(16, -14);
            ctx.lineTo(24, -36);
            ctx.stroke();
            ctx.fillStyle = '#ef4444';
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, -34, 25, Math.PI, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (renderDomain === 'land') {
            ctx.fillStyle = 'rgba(28, 25, 23, 0.38)';
            ctx.beginPath();
            ctx.ellipse(0, 17, 25, 6.5, 0, 0, Math.PI * 2);
            ctx.fill();
          }

          // Volumetric Armored Alloy Weapon Crate Body
          const crateGrad = ctx.createLinearGradient(0, -16, 0, 16);
          crateGrad.addColorStop(0, '#475569');
          crateGrad.addColorStop(0.42, '#1e293b');
          crateGrad.addColorStop(1, '#0f172a');
          ctx.fillStyle = crateGrad;
          ctx.strokeStyle = nextTier.badgeColor;
          ctx.lineWidth = 2.6;
          ctx.beginPath();
          ctx.roundRect(-22, -16, 44, 32, 6);
          ctx.fill();
          ctx.stroke();

          // Reinforced corner steel clasps & glowing lid seam
          ctx.fillStyle = '#f59e0b';
          ctx.fillRect(-21, -6, 42, 4);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(-17, -15, 6, 30);
          ctx.fillRect(11, -15, 6, 30);

          // Glowing weapon power core + upward upgrade chevron emblem
          ctx.fillStyle = nextTier.badgeColor;
          ctx.beginPath();
          ctx.arc(0, 2, 8.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(-4, 4);
          ctx.lineTo(0, -2.5);
          ctx.lineTo(4, 4);
          ctx.moveTo(0, -2.5);
          ctx.lineTo(0, 6);
          ctx.stroke();

          // Crisp Floating Localized Upgrade Badge
          const trCanvas = getTranslations(propsRef.current.lang);
          const badgeText =
            curLvl >= MAX_WEAPON_UPGRADE_LEVEL
              ? trCanvas.crateBadgeMax
              : trCanvas.crateBadgeUpgrade(curLvl, nextLvl);
          const badgeW = propsRef.current.lang === 'en' ? 156 : 128;
          ctx.fillStyle = 'rgba(4, 17, 29, 0.92)';
          ctx.strokeStyle = nextTier.badgeColor;
          ctx.lineWidth = 1.3;
          ctx.beginPath();
          ctx.roundRect(-badgeW / 2, -40, badgeW, 19, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.font = 'bold 10px "Noto Sans KR", "Plus Jakarta Sans", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(badgeText, 0, -27);
        } else {
          if (renderDomain === 'sky') {
            ctx.strokeStyle = '#e2e8f0';
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.moveTo(-12, -10);
            ctx.lineTo(-20, -28);
            ctx.moveTo(12, -10);
            ctx.lineTo(20, -28);
            ctx.stroke();
            ctx.fillStyle = '#f59e0b';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, -26, 20, Math.PI, 0);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          } else if (renderDomain === 'land') {
            ctx.fillStyle = 'rgba(28, 25, 23, 0.35)';
            ctx.beginPath();
            ctx.ellipse(0, 13, 20, 5.5, 0, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = '#b45309';
          ctx.strokeStyle = '#fde68a';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(-16, -12, 32, 24, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fbbf24';
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Render Detailed Fishes, Land Wildlife, Sky Birds & Laws of Nature Interactions
      let brawlBadgesDrawn = 0;
      let loveBadgesDrawn = 0;
      let huntBadgesDrawn = 0;
      for (const f of fishes) {
        if (f.eatenByPredator && f.koTimer > 0) {
          continue;
        }
        if (
          f.x < camX - 180 ||
          f.x > camX + viewW + 180 ||
          f.y < camY - 180 ||
          f.y > camY + viewH + 180
        ) {
          continue;
        }

        const gScale = f.growthScale ?? 1.0;

        ctx.save();
        ctx.translate(f.x, f.y);

        // Species-Specific Signature Telegraph Rendering when Attacking Protagonist!
        const sig = getSpeciesSignatureAttack(f.species.id);
        if (f.aiState === 'windup') {
          if (sig.kind === 'puffer_omni_spikes') {
            ctx.strokeStyle = 'rgba(250, 204, 21, 0.9)';
            ctx.lineWidth = 2.5;
            const ringR = f.species.radius * 1.4 + (1 - f.aiTimer) * 45;
            ctx.beginPath();
            ctx.arc(0, 0, ringR, 0, Math.PI * 2);
            ctx.stroke();
          } else if (sig.kind === 'squid_ink_blast') {
            ctx.strokeStyle = 'rgba(99, 102, 241, 0.9)';
            ctx.lineWidth = 2.5;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(f.lockAngle) * 180, Math.sin(f.lockAngle) * 180);
            ctx.stroke();
            ctx.setLineDash([]);
          } else if (sig.kind === 'whale_body_slam') {
            ctx.strokeStyle = 'rgba(251, 146, 60, 0.92)';
            ctx.lineWidth = 4;
            ctx.setLineDash([8, 6]);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(f.lockAngle) * 310, Math.sin(f.lockAngle) * 310);
            ctx.stroke();
            ctx.setLineDash([]);
          } else if (f.species.policy === 'kiter_hazard') {
            ctx.strokeStyle = 'rgba(244, 63, 94, 0.85)';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(0, 0, 125 * (1 - f.aiTimer), 0, Math.PI * 2);
            ctx.stroke();
          } else if (f.species.policy === 'charger_predator') {
            ctx.strokeStyle = 'rgba(244, 63, 94, 0.92)';
            ctx.lineWidth = 2.8;
            ctx.setLineDash([6, 6]);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(Math.cos(f.lockAngle) * 260, Math.sin(f.lockAngle) * 260);
            ctx.stroke();
            ctx.setLineDash([]);
          }
        } else if (f.aiState === 'attack' && f.species.policy === 'kiter_hazard') {
          ctx.fillStyle = 'rgba(192, 132, 252, 0.22)';
          ctx.strokeStyle = '#e879f9';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, 115, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }

        // Terrestrial Ground Shadow beneath Land Wildlife & Alien Ground Creatures
        if (renderDomain === 'land') {
          ctx.fillStyle = 'rgba(28, 25, 23, 0.34)';
          ctx.beginPath();
          ctx.ellipse(
            0,
            f.species.radius * gScale * 0.72 + 5,
            f.species.radius * gScale * 0.92,
            Math.max(4.5, f.species.radius * gScale * 0.26),
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }

        ctx.scale(f.facing * gScale, gScale);
        const isFlashing = f.hitFlashTimer > 0 || f.aiState === 'windup';
        drawDetailedFishSprite(ctx, f.species, f.phaseOffset, isFlashing, f.aiState, f.grimaceTimer);

        // Netted Mesh Overlay when caught by Net Gun
        if (f.netted) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, f.species.radius * 1.15, 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.restore();

        // 1) Render Love / Courtship Hearts ("사랑도 하고 💕")
        if (f.natureMode === 'courting_love' && f.naturePartnerUid) {
          const mate = fishes.find(
            (other) => other.uid === f.naturePartnerUid && other.koTimer <= 0 && !other.eatenByPredator
          );
          if (mate && f.uid < mate.uid) {
            const midX = (f.x + mate.x) * 0.5;
            const midY = (f.y + mate.y) * 0.5;
            const heartBob = Math.sin(now * 0.006 + f.uid) * 6;
            ctx.save();
            ctx.strokeStyle = 'rgba(244, 114, 182, 0.75)';
            ctx.lineWidth = 2;
            ctx.setLineDash([4, 4]);
            ctx.beginPath();
            ctx.moveTo(f.x, f.y);
            ctx.lineTo(mate.x, mate.y);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.font = '15px "Noto Sans KR", sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('💕', midX, midY - 14 + heartBob);

            if (loveBadgesDrawn < 1 && Math.hypot(midX - diver.x, midY - diver.y) < 560) {
              loveBadgesDrawn++;
              const loveText = `💕 ${f.species.nameKo} 사랑·짝짓기 중!`;
              ctx.font = 'bold 9.5px "Noto Sans KR", sans-serif';
              const lw = ctx.measureText(loveText).width + 12;
              ctx.fillStyle = 'rgba(131, 24, 67, 0.88)';
              ctx.strokeStyle = '#f472b6';
              ctx.lineWidth = 1.3;
              ctx.beginPath();
              ctx.roundRect(midX - lw * 0.5, midY - 38, lw, 15, 4);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#fce7f3';
              ctx.fillText(loveText, midX, midY - 27);
            }
            ctx.restore();
          }
        }

        // 2) Render Food-Chain Predation Pursuit Line ("잡아먹기도 하고 🍖")
        if (f.natureMode === 'hunting_prey' && f.naturePartnerUid) {
          const prey = fishes.find(
            (other) => other.uid === f.naturePartnerUid && other.koTimer <= 0 && !other.eatenByPredator
          );
          if (prey) {
            ctx.save();
            ctx.strokeStyle = 'rgba(239, 68, 68, 0.82)';
            ctx.lineWidth = 2;
            ctx.setLineDash([6, 4]);
            ctx.beginPath();
            ctx.moveTo(f.x, f.y);
            ctx.lineTo(prey.x, prey.y);
            ctx.stroke();
            ctx.setLineDash([]);

            const midX = (f.x + prey.x) * 0.5;
            const midY = (f.y + prey.y) * 0.5 - 20;
            if (huntBadgesDrawn < 1 && Math.hypot(midX - diver.x, midY - diver.y) < 560) {
              huntBadgesDrawn++;
              const huntText = `🍖 약육강식: ${f.species.nameKo} → ${prey.species.nameKo} 사냥!`;
              ctx.font = 'bold 9.5px "Noto Sans KR", sans-serif';
              ctx.textAlign = 'center';
              const hw = ctx.measureText(huntText).width + 12;
              ctx.fillStyle = 'rgba(127, 29, 29, 0.9)';
              ctx.strokeStyle = '#f87171';
              ctx.lineWidth = 1.3;
              ctx.beginPath();
              ctx.roundRect(midX - hw * 0.5, midY - 11, hw, 15, 4);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#fecaca';
              ctx.fillText(huntText, midX, midY);
            }
            ctx.restore();
          }
        }

        // 3) Render Rival Brawl Clash Line ("서로 싸우기도 하고 ⚔️")
        if (f.rivalTargetUid && (f.rivalBrawlTimer ?? 0) > 0) {
          const rival = fishes.find(
            (other) => other.uid === f.rivalTargetUid && other.koTimer <= 0 && !other.eatenByPredator
          );
          if (rival && f.uid < rival.uid) {
            ctx.save();
            ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
            ctx.lineWidth = 2.2;
            ctx.setLineDash([5, 4]);
            ctx.beginPath();
            ctx.moveTo(f.x, f.y);
            ctx.lineTo(rival.x, rival.y);
            ctx.stroke();
            ctx.setLineDash([]);

            const midX = (f.x + rival.x) * 0.5;
            const midY = (f.y + rival.y) * 0.5 - 24;
            if (brawlBadgesDrawn < 1 && Math.hypot(midX - diver.x, midY - diver.y) < 520) {
              brawlBadgesDrawn++;
              const brawlText = `⚔️ 영역 싸움 중! (${f.species.nameKo} vs ${rival.species.nameKo})`;
              ctx.font = 'bold 9.5px "Noto Sans KR", sans-serif';
              ctx.textAlign = 'center';
              const bw = ctx.measureText(brawlText).width + 12;
              ctx.fillStyle = 'rgba(124, 45, 18, 0.9)';
              ctx.strokeStyle = '#fbbf24';
              ctx.lineWidth = 1.4;
              ctx.beginPath();
              ctx.roundRect(midX - bw * 0.5, midY - 11, bw, 15, 4);
              ctx.fill();
              ctx.stroke();
              ctx.fillStyle = '#fef08a';
              ctx.fillText(brawlText, midX, midY);
            }
            ctx.restore();
          }
        }

        // Show compact label for regional signature wildlife, newborn babies, locked-on target, or charging predators attacking protagonist
        const distFromDiver = Math.hypot(f.x - diver.x, f.y - diver.y);
        const showCompactTag =
          f.koTimer <= 0 &&
          (Boolean(f.isMilestoneRareEvent) ||
            Boolean(f.species.isBoss) ||
            Boolean(f.isJuvenile && distFromDiver < 380) ||
            Boolean(f.isRegionalSignature && distFromDiver < 340) ||
            f.uid === currentAutoTargetUid ||
            f.aiState === 'windup' ||
            f.aiState === 'attack');
        if (showCompactTag) {
          ctx.save();
          ctx.font = 'bold 9.5px "Noto Sans KR", sans-serif';
          ctx.textAlign = 'center';
          const visualHalfHeight =
            f.species.radius >= 60
              ? f.species.radius * gScale * 0.72
              : f.species.radius * gScale;
          const tagY = f.y - visualHalfHeight - (f.hp < f.maxHp ? 21 : 9);
          const isEnTag = propsRef.current.lang === 'en';
          const spLabel = isEnTag ? f.species.nameEn : f.species.nameKo;
          const badgeText =
            f.aiState === 'windup' || f.aiState === 'attack'
              ? isEnTag
                ? `⚠️ ${spLabel} Attack!`
                : `⚠️ ${spLabel} 공격!`
              : f.isJuvenile
              ? isEnTag
                ? `🍼 Baby ${spLabel}`
                : `🍼 새끼 ${spLabel}`
              : f.rivalTargetUid && (f.rivalBrawlTimer ?? 0) > 0
              ? `⚔️ ${spLabel}`
              : spLabel;
          ctx.fillStyle =
            f.aiState === 'windup' || f.aiState === 'attack'
              ? 'rgba(127, 29, 29, 0.9)'
              : 'rgba(4, 17, 29, 0.72)';
          const textW = ctx.measureText(badgeText).width + 10;
          ctx.beginPath();
          ctx.roundRect(f.x - textW * 0.5, tagY - 10, textW, 13, 3);
          ctx.fill();
          ctx.fillStyle =
            f.aiState === 'windup' || f.aiState === 'attack'
              ? '#fecdd3'
              : f.isJuvenile
              ? '#fbcfe8'
              : '#fef08a';
          ctx.fillText(badgeText, f.x, tagY);
          ctx.restore();
        }

        // Draw subtle Auto-Harpoon Lock-On Ring around closest fish in range (no text)
        if (f.uid === currentAutoTargetUid && f.koTimer <= 0 && currentAppState === 'playing') {
          ctx.save();
          ctx.translate(f.x, f.y);
          const pulse = 1 + Math.sin(now * 0.01) * 0.08;
          const lockR = (f.species.radius * gScale + 9) * pulse;
          ctx.strokeStyle = 'rgba(251, 191, 36, 0.8)';
          ctx.lineWidth = 1.8;
          ctx.setLineDash([5, 4]);
          ctx.beginPath();
          ctx.arc(0, 0, lockR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.restore();
        }

        // Physique-Scaled HP Bar when damaged (wider bar for larger creatures with exact HP numeral)
        if (f.hp < f.maxHp && f.koTimer <= 0) {
          const r = f.species.radius * gScale;
          const barW = Math.min(96, Math.max(46, Math.round(r * 1.45)));
          const hpRatio = Math.max(0, Math.min(1, f.hp / Math.max(1, f.maxHp)));
          const barY = f.y - (r >= 60 ? r * 0.74 : r) - 16;
          ctx.fillStyle = 'rgba(4, 17, 29, 0.9)';
          ctx.fillRect(f.x - barW * 0.5, barY, barW, 8);
          ctx.fillStyle = hpRatio > 0.4 ? '#fbbf24' : '#f43f5e';
          ctx.fillRect(f.x - barW * 0.5 + 1, barY + 1, (barW - 2) * hpRatio, 6);
        }
      }

      // Render Floating Laws of Nature Event Callouts ("🍼 새끼 탄생!", "🍖 포식!")
      for (const nc of natureCallouts) {
        const alpha = Math.max(0, 1 - nc.life / nc.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = 'bold 10.5px "Noto Sans KR", sans-serif';
        ctx.textAlign = 'center';
        const nw = ctx.measureText(nc.text).width + 14;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.strokeStyle = nc.color;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.roundRect(nc.x - nw * 0.5, nc.y - 12, nw, 17, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = nc.color;
        ctx.fillText(nc.text, nc.x, nc.y);
        ctx.restore();
      }

      // Render Signature Attack Shockwaves (Whale Body Slam, Shark Jaw Bite, Puffer Spike Burst)
      for (const sw of attackShockwaves) {
        const progress = Math.min(1, sw.life / sw.maxLife);
        const curR = sw.maxRadius * progress;
        ctx.save();
        ctx.translate(sw.x, sw.y);
        ctx.globalAlpha = Math.max(0, 1 - progress);
        if (sw.kind === 'whale_slam') {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 6 * (1 - progress * 0.5);
          ctx.beginPath();
          ctx.arc(0, 0, curR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(0, 0, curR * 0.72, 0, Math.PI * 2);
          ctx.stroke();
        } else if (sw.kind === 'shark_bite') {
          ctx.rotate(sw.angle);
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 5;
          // Upper & lower crimson serrated jaw slash arcs
          ctx.beginPath();
          ctx.arc(0, -10, curR * 0.65, -0.8, 0.8);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(0, 10, curR * 0.65, -0.8, 0.8);
          ctx.stroke();
        } else {
          ctx.strokeStyle = sw.color;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(0, 0, curR, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Render Enemy Projectiles (Pufferfish Radial Spines & Squid Ink Globs)
      for (const ep of enemyProjectiles) {
        ctx.save();
        ctx.translate(ep.x, ep.y);
        ctx.rotate(ep.angle);
        if (ep.kind === 'spine') {
          ctx.fillStyle = ep.color;
          ctx.strokeStyle = '#713f12';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(12, 0);
          ctx.lineTo(-8, -4.2);
          ctx.lineTo(-5, 0);
          ctx.lineTo(-8, 4.2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#6366f1';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.ellipse(0, 0, 9, 6, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      // Render Blinding Squid Ink Clouds
      for (const ic of inkClouds) {
        const fade = Math.max(0, 1 - ic.life / ic.maxLife);
        ctx.save();
        ctx.translate(ic.x, ic.y);
        const inkGrad = ctx.createRadialGradient(0, 0, 10, 0, 0, ic.radius);
        inkGrad.addColorStop(0, `rgba(15, 23, 42, ${(0.88 * fade).toFixed(2)})`);
        inkGrad.addColorStop(0.65, `rgba(30, 27, 75, ${(0.65 * fade).toFixed(2)})`);
        inkGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = inkGrad;
        ctx.beginPath();
        ctx.arc(0, 0, ic.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Render Harpoon / Net / Tranq / Safari Rifle / Airplane Cannon / Spaceship Plasma Projectile & Protagonist
      const isFirearmMode = renderDomain !== 'ocean';
      const isLaserMode =
        currentPlanetId !== 'earth' || (renderDomain === 'sky' && skyCraftMode === 'spaceship');

      if (currentAppState !== 'title') {
        const renderTier = getWeaponUpgradeTier(propsRef.current.weaponLevel);
        const projScale = renderTier.projectileScale;
        if (harpoon.state !== 'idle') {
          const wepColor =
            harpoon.weaponFired === 'harpoon'
              ? renderTier.tipColor
              : WEAPON_CATALOG[harpoon.weaponFired].color;
          if (isFirearmMode) {
            ctx.save();
            ctx.strokeStyle = isLaserMode
              ? 'rgba(34, 211, 238, 0.94)'
              : propsRef.current.weaponLevel >= 2
              ? renderTier.trailColor
              : 'rgba(250, 204, 21, 0.9)';
            ctx.lineWidth = 3.5 * projScale;
            ctx.beginPath();
            ctx.moveTo(
              harpoon.x - Math.cos(harpoon.angle) * (44 * projScale),
              harpoon.y - Math.sin(harpoon.angle) * (44 * projScale)
            );
            ctx.lineTo(harpoon.x, harpoon.y);
            ctx.stroke();

            ctx.translate(harpoon.x, harpoon.y);
            ctx.rotate(harpoon.angle);
            ctx.scale(projScale, projScale);
            if (propsRef.current.weaponLevel >= 3) {
              ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
              ctx.beginPath();
              ctx.ellipse(0, 0, 17, 8, 0, 0, Math.PI * 2);
              ctx.fill();
            }
            ctx.fillStyle = isLaserMode ? '#67e8f9' : renderTier.tipColor;
            ctx.strokeStyle = isLaserMode ? '#0891b2' : '#0f172a';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            ctx.ellipse(0, 0, 12, 4.5, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          } else {
            // Glowing tether line scaling with weapon upgrade level
            if (propsRef.current.weaponLevel >= 3) {
              ctx.save();
              ctx.strokeStyle = renderTier.trailColor;
              ctx.globalAlpha = 0.36;
              ctx.lineWidth = 6 * projScale;
              ctx.beginPath();
              ctx.moveTo(diver.x, diver.y);
              ctx.lineTo(harpoon.x, harpoon.y);
              ctx.stroke();
              ctx.restore();
            }
            ctx.strokeStyle =
              harpoon.weaponFired === 'net_gun' ? '#38bdf8' : renderTier.trailColor;
            ctx.lineWidth = 2.5 + (propsRef.current.weaponLevel - 1) * 0.45;
            ctx.beginPath();
            ctx.moveTo(diver.x, diver.y);
            ctx.lineTo(harpoon.x, harpoon.y);
            ctx.stroke();

            ctx.save();
            ctx.translate(harpoon.x, harpoon.y);
            ctx.rotate(harpoon.angle);
            ctx.scale(projScale, projScale);
            if (propsRef.current.weaponLevel >= 2 && harpoon.weaponFired !== 'net_gun') {
              ctx.fillStyle = renderTier.badgeColor;
              ctx.globalAlpha = 0.28;
              ctx.beginPath();
              ctx.ellipse(2, 0, 21, 11, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.globalAlpha = 1;
            }
            ctx.fillStyle = wepColor;
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2;
            if (harpoon.weaponFired === 'net_gun') {
              ctx.beginPath();
              ctx.arc(0, 0, 14, 0, Math.PI * 2);
              ctx.stroke();
            } else {
              ctx.beginPath();
              ctx.moveTo(16, 0);
              ctx.lineTo(-10, -7);
              ctx.lineTo(-6, 0);
              ctx.lineTo(-10, 7);
              ctx.closePath();
              ctx.fill();
              ctx.stroke();
              if (propsRef.current.weaponLevel >= 2) {
                // Energized inner core spear tip
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.moveTo(12, 0);
                ctx.lineTo(-3, -3);
                ctx.lineTo(-1, 0);
                ctx.lineTo(-3, 3);
                ctx.closePath();
                ctx.fill();
              }
            }
            ctx.restore();
          }
        } else if (currentAppState === 'playing') {
          const activeColor = isLaserMode
            ? '#22d3ee'
            : propsRef.current.weaponLevel >= 2
            ? renderTier.badgeColor
            : isFirearmMode
            ? '#facc15'
            : WEAPON_CATALOG[weaponStateRef.current.selectedWeapon].color;
          ctx.strokeStyle = activeColor;
          ctx.globalAlpha = isFirearmMode ? 0.55 : 0.42;
          ctx.lineWidth = isFirearmMode ? 2.2 : 1.8 + (propsRef.current.weaponLevel - 1) * 0.2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.moveTo(diver.x, diver.y);
          ctx.lineTo(
            diver.x + Math.cos(diver.aimAngle) * (isFirearmMode ? 210 : 135 * renderTier.rangeMultiplier),
            diver.y + Math.sin(diver.aimAngle) * (isFirearmMode ? 210 : 135 * renderTier.rangeMultiplier)
          );
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.globalAlpha = 1;
        }

        const isBoostingNow =
          keysHeld.has('ShiftLeft') ||
          keysHeld.has('ShiftRight') ||
          actionTriggerRef.current.boostHeld;

        if (renderDomain === 'land') {
          drawSafariHunterSprite(ctx, {
            x: diver.x,
            y: diver.y,
            facing: diver.facing,
            aimAngle: diver.aimAngle,
            vx: diver.vx,
            vy: diver.vy,
            walkCycle: diver.swimCycle,
            hurtFlash: diver.hurtFlash,
            isBoosting: isBoostingNow,
            isDesert: currentPlanetId === 'earth' && earthLandZone === 'north_africa',
          });
        } else if (renderDomain === 'sky') {
          if (skyCraftMode === 'spaceship') {
            drawSpaceshipSprite(ctx, {
              x: diver.x,
              y: diver.y,
              facing: diver.facing,
              vx: diver.vx,
              vy: diver.vy,
              nowMs: now,
              hurtFlash: diver.hurtFlash,
              isBoosting: isBoostingNow,
            });
          } else {
            drawSkyAirplaneSprite(ctx, {
              x: diver.x,
              y: diver.y,
              facing: diver.facing,
              vx: diver.vx,
              vy: diver.vy,
              nowMs: now,
              hurtFlash: diver.hurtFlash,
              isBoosting: isBoostingNow,
            });
          }
        } else {
          drawDiverSprite(ctx, {
            x: diver.x,
            y: diver.y,
            facing: diver.facing,
            tiltRad: diver.tiltRad,
            swimIntensity: diver.swimIntensity,
            aimAngle: diver.aimAngle,
            vx: diver.vx,
            vy: diver.vy,
            scaleX: diver.scaleX,
            scaleY: diver.scaleY,
            swimCycle: diver.swimCycle,
            hurtFlash: diver.hurtFlash,
            isBoosting: isBoostingNow,
            weapon: weaponStateRef.current.selectedWeapon,
            depthMeters: calculateDepthMeters(diver.y, SURFACE_Y),
          });
        }
      }

      // Render Pooled Particles
      for (let i = 0; i < MAX_PARTICLES; i++) {
        const p = particlePool[i];
        if (!p.active) continue;
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      ctx.restore();

      // Screen-Space Offscreen Planet Radar Pointers when flying Spaceship in Outer Space!
      if (renderDomain === 'sky' && atmosphereLayer === 'outer_space') {
        ctx.save();
        for (const pl of PLANET_CATALOG) {
          const sx = pl.spaceX - camX;
          const sy = pl.spaceY - camY;
          if (sx >= 60 && sx <= viewW - 60 && sy >= 60 && sy <= viewH - 60) {
            continue;
          }
          const clampedX = Math.max(76, Math.min(viewW - 76, sx));
          const clampedY = Math.max(92, Math.min(viewH - 110, sy));
          const distM = Math.round(Math.hypot(pl.spaceX - diver.x, pl.spaceY - diver.y));
          ctx.fillStyle = 'rgba(4, 17, 29, 0.9)';
          ctx.strokeStyle = pl.isAlienPlanet ? '#fbbf24' : '#38bdf8';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.roundRect(clampedX - 68, clampedY - 14, 136, 26, 7);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.font = 'bold 10.5px "Noto Sans KR", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(
            `${sx < 60 ? '◀' : sx > viewW - 60 ? '▶' : '▲'} ${pl.badgeEmoji} ${pl.nameKo.split(' ')[0]} (${distM}m)`,
            clampedX,
            clampedY + 3
          );
        }
        ctx.restore();
      }

      scheduleNextFrame();
    };

    const renderGameToText = () => {
      const pProf = getPlanetProfile(currentPlanetId);
      return JSON.stringify({
        planetId: currentPlanetId,
        planetNameKo: pProf.nameKo,
        isAlienPlanet: pProf.isAlienPlanet,
        domain: activeDomain,
        zoneBadge: getCurrentZoneBadgeLabelKo(),
        earthSeaZone,
        earthLandZone,
        alienZoneIndex,
        atmosphereLayer,
        atmosphereLayerLabelKo: getAtmosphereLayerLabelKo(atmosphereLayer, currentPlanetId),
        skyCraftMode,
        showSurroundingPlanets: activeDomain === 'sky' && atmosphereLayer === 'outer_space',
        surroundingPlanets:
          activeDomain === 'sky' && atmosphereLayer === 'outer_space'
            ? PLANET_CATALOG.map((p) => ({
                id: p.id,
                nameKo: p.nameKo,
                spaceX: p.spaceX,
                spaceY: p.spaceY,
              }))
            : [],
        coralCount: coralStructures.length,
        kelpCount: kelps.length,
        diverX: Math.round(diver.x),
        diverY: Math.round(diver.y),
        depthMeters: fishingBobber.active
          ? fishingBobber.depthMeters
          : calculateDepthMeters(diver.y, SURFACE_Y),
        isAboardBoat,
        isBoatFishing: fishingBobber.active,
        fishingBobberPhase: fishingBobber.phase ?? 'idle',
        fishingDescendRemainingSec: Number((fishingBobber.descendRemainingSec ?? 0).toFixed(1)),
        fishingForcedAscentRemainingSec: Number(
          (fishingBobber.forcedAscentRemainingSec ?? 0).toFixed(1)
        ),
        fishingBobberX: Math.round(fishingBobber.x),
        fishingBobberY: Math.round(fishingBobber.y),
        fishingBobberDepthMeters: fishingBobber.depthMeters,
        camX: Math.round(camX),
        camY: Math.round(camY),
        boatX: Math.round(boatX),
        playerHpOrO2: Math.round(diver.oxygen),
        totalFishes: fishes.filter((f) => !(f.eatenByPredator && f.koTimer > 0)).length,
        ecosystemCounts: {
          fighting: fishes.filter((f) => f.rivalTargetUid && (f.rivalBrawlTimer ?? 0) > 0).length,
          huntingPrey: fishes.filter((f) => f.natureMode === 'hunting_prey').length,
          fleeingPredator: fishes.filter((f) => f.natureMode === 'fleeing_predator').length,
          courtingLove: fishes.filter((f) => f.natureMode === 'courting_love').length,
          juveniles: fishes.filter((f) => Boolean(f.isJuvenile)).length,
          attackingPlayer: fishes.filter(
            (f) => f.aiState === 'windup' || f.aiState === 'attack'
          ).length,
          totalDevoured: totalDevouredCount,
          totalBirths: totalBirthCount,
        },
        grimacingAnimalsCount: fishes.filter((f) => f.grimaceTimer > 0).length,
        grimacingFloraCount:
          coralStructures.filter((c) => (c.grimaceTimer ?? 0) > 0).length +
          kelps.filter((k) => (k.grimaceTimer ?? 0) > 0).length,
        nearestFishCombatSample: fishes
          .filter((f) => f.koTimer <= 0 && !f.eatenByPredator)
          .sort((a, b) => Math.hypot(a.x - diver.x, a.y - diver.y) - Math.hypot(b.x - diver.x, b.y - diver.y))
          .slice(0, 4)
          .map((f) => ({
            id: f.species.id,
            nameKo: f.species.nameKo,
            radius: f.species.radius,
            hp: Math.round(f.hp),
            maxHp: Math.round(f.maxHp),
            grimaceTimer: Number(f.grimaceTimer.toFixed(2)),
          })),
        activeSpeciesIds: Array.from(new Set(fishes.map((f) => f.species.id))),
        activeSpeciesNamesKo: Array.from(new Set(fishes.map((f) => f.species.nameKo))),
      });
    };
    (window as unknown as Record<string, unknown>).render_game_to_text = renderGameToText;

    scheduleNextFrame();

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(headlessTimerId);
      resizeObserver.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearInputs);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onCanvasPointerDown);
      canvas.removeEventListener('pointerup', onCanvasPointerUp);
      canvas.removeEventListener('pointercancel', onCanvasPointerUp);
    };
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        data-testid="ocean-dive-canvas"
        className="block w-full h-full cursor-crosshair"
      />



      {/* Squid Ink Screen Blind Vignette */}
      <div
        ref={inkBlindOverlayRef}
        className="fixed inset-0 pointer-events-none transition-opacity duration-200 opacity-0 z-15"
        style={{
          background:
            'radial-gradient(circle at center, rgba(15, 23, 42, 0.55) 20%, rgba(9, 13, 28, 0.94) 85%)',
        }}
      />

      <div
        ref={lowO2VignetteRef}
        className="fixed inset-0 pointer-events-none transition-opacity duration-300 opacity-0"
        style={{
          background:
            'radial-gradient(circle at center, transparent 55%, rgba(244, 63, 94, 0.42) 100%)',
        }}
      />

      {appState !== 'title' && (
        <div className="fixed inset-0 pointer-events-none z-20 flex flex-col justify-between p-2.5 md:p-3.5">
          {/* Top Row: Responsive Compact Corner Clusters (Never overflows mobile viewports) */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 w-full">
            {/* Top-Left Cluster: Ultra-Compact Scuba Gauge + Haenyeo Icons */}
            <div
              className="pointer-events-auto flex items-center gap-1.5 sm:gap-2.5 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl border border-[#38bdf8]/35 shadow-md max-w-full"
              style={{ backgroundColor: 'rgba(6, 24, 42, 0.82)' }}
            >
              <div className="flex items-center gap-1 sm:gap-1.5">
                <span ref={o2LabelRef} className="text-[10px] font-bold text-[#7dd3fc]">
                  O2
                </span>
                <span
                  ref={o2ValueRef}
                  data-testid="hud-oxygen"
                  className="text-xs sm:text-lg font-extrabold hud-numeral text-white"
                >
                  {Math.round(gearStats.maxOxygen)}
                </span>
                <div className="relative w-8 sm:w-20 h-1.5 rounded-full bg-[#030b14] overflow-hidden border border-white/15">
                  <div
                    ref={o2GhostBarRef}
                    className="absolute inset-0 bg-[#fbbf24]/60 origin-left transition-transform duration-150"
                    style={{ transform: 'scaleX(1)' }}
                  />
                  <div
                    ref={o2BarRef}
                    className="absolute inset-0 bg-[#38bdf8] origin-left"
                    style={{ transform: 'scaleX(1)' }}
                  />
                </div>
              </div>

              <div className="pl-1.5 sm:pl-2 border-l border-white/15 flex items-baseline gap-1">
                <span
                  ref={depthValueRef}
                  data-testid="hud-depth"
                  className="text-xs sm:text-lg font-extrabold hud-numeral text-[#38bdf8]"
                >
                  0m
                </span>
                <span ref={zoneLabelRef} className="sr-only">
                  표층 산호초 지대 (0-60m)
                </span>
                <span
                  ref={milestoneHintRef}
                  data-testid="hud-depth-milestone"
                  className="sr-only"
                >
                  해녀 채집(조개·진주·성게·난파선·문화재) & 60m 귀상어
                </span>
              </div>

              <div className="pl-1.5 sm:pl-2 border-l border-white/15 flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-sm font-extrabold hud-numeral">
                <span data-testid="hud-cargo" className="text-white whitespace-nowrap">
                  {Math.round(totalWeightKg)}/{Math.round(gearStats.maxCargoKg)}kg
                </span>
                <span data-testid="hud-gold" className="text-[#fbbf24] whitespace-nowrap">
                  {Math.round(gold)}G
                </span>
              </div>

              <span
                ref={forageSummaryRef}
                data-testid="hud-forage-summary"
                className={
                  activeDomainUI === 'ocean'
                    ? 'hidden lg:inline pl-2 border-l border-white/15 font-mono-num text-[11px] font-bold text-[#ccfbf1] whitespace-nowrap'
                    : 'hidden'
                }
              >
                🦪0 ✨0 🟣0 ⚓0 🏺0
              </span>
            </div>

            {/* Top-Right Cluster: Fishing + Encyclopedia + Settings Hamburger Menu */}
            <div className="pointer-events-auto flex items-center justify-end gap-1 sm:gap-1.5 ml-auto">
              {onOpenFishingMinigame && (
                <button
                  type="button"
                  data-testid="open-fishing-minigame-btn"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onOpenFishingMinigame();
                  }}
                  className="min-h-[34px] sm:min-h-[36px] px-2 sm:px-3 py-1 rounded-xl bg-[#0ea5e9] hover:bg-[#38bdf8] active:scale-[0.98] text-[#04111d] font-display font-extrabold text-[11px] sm:text-xs shadow cursor-pointer whitespace-nowrap"
                >
                  {t.btnDeepFishingShort}
                </button>
              )}

              <button
                type="button"
                data-testid="open-encyclopedia-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenEncyclopedia();
                }}
                className="min-h-[34px] sm:min-h-[36px] px-2 sm:px-3 py-1 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-[0.98] text-[#04111d] font-display font-extrabold text-[11px] sm:text-xs shadow cursor-pointer whitespace-nowrap"
              >
                {t.btnEncyclopedia}
                <span className="hidden sm:inline"> [E]</span>
              </button>

              <SettingsHamburgerMenu
                lang={lang}
                muted={muted}
                isPaused={appState === 'paused'}
                showPause={true}
                showRestart={true}
                onToggleMute={onToggleMute}
                onTogglePause={onTogglePause}
                onRestart={onRestart}
                onChangeLanguage={onChangeLanguage}
              />
            </div>
          </div>

          {/* Simplified 3-Icon Domain Bar (`🌊 바다` · `🌿 땅` · `☁️ 하늘`) + Current Planet/Zone Badge */}
          <div
            data-testid="domain-selector-bar"
            className="pointer-events-auto self-center flex flex-wrap items-center justify-center gap-1.5 px-2.5 py-1 rounded-xl border border-[#38bdf8]/40 bg-[#04111d]/88 shadow-lg mt-0.5"
          >
            <span
              data-testid="current-planet-zone-badge"
              className="px-2 py-0.5 rounded-lg bg-[#082036] border border-[#38bdf8]/35 text-[10px] sm:text-xs font-display font-extrabold text-[#fef08a] whitespace-nowrap"
            >
              {getPlanetProfile(currentPlanetUI).badgeEmoji}{' '}
              {getLocalizedPlanetName(currentPlanetUI, lang)} ·{' '}
              {lang === 'en' && zoneBadgeUI.includes('블루홀')
                ? getLocalizedEarthSeaZone('coral_trench', 'en')
                : lang === 'en' && zoneBadgeUI.includes('에메랄드')
                ? getLocalizedEarthSeaZone('coral_trench', 'en')
                : zoneBadgeUI}
            </span>

            {(
              [
                { id: 'ocean' as const, icon: '🌊', label: t.domainSea },
                { id: 'land' as const, icon: '🌿', label: t.domainLand },
                { id: 'sky' as const, icon: '☁️', label: t.domainSky },
              ] as const
            ).map((dom) => {
              const active = activeDomainUI === dom.id;
              return (
                <button
                  key={dom.id}
                  type="button"
                  data-testid={`domain-btn-${dom.id}`}
                  aria-label={`${dom.label} ${t.moveToSuffix}`}
                  aria-pressed={active}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    actionTriggerRef.current.selectDomainRequested = dom.id;
                  }}
                  className={`min-h-[30px] px-2.5 py-0.5 rounded-lg text-xs font-display font-extrabold transition-all cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                    active
                      ? 'bg-[#2dd4bf] text-[#04111d] border border-white shadow-[0_0_8px_rgba(45,212,191,0.55)]'
                      : 'bg-[#082036]/90 hover:bg-[#0f3152] text-[#bae6fd] border border-[#38bdf8]/30'
                  }`}
                >
                  <span>{dom.icon}</span>
                  <span>{dom.label}</span>
                </button>
              );
            })}

            {activeDomainUI === 'ocean' &&
              (isAboardBoatUI ? (
                <>
                  <button
                    type="button"
                    data-testid="boat-fishing-btn"
                    onClick={(e) => {
                      e.currentTarget.blur();
                      if (onOpenFishingMinigame) {
                        onOpenFishingMinigame();
                      } else {
                        actionTriggerRef.current.toggleBoatFishingRequested = true;
                      }
                    }}
                    className="ml-0.5 px-2.5 py-0.5 rounded-lg font-display font-extrabold text-[10px] sm:text-[11px] whitespace-nowrap shadow transition-all bg-[#fbbf24] hover:bg-[#fde047] text-[#04111d] border border-white cursor-pointer"
                  >
                    {t.btnDeepFishing}
                  </button>
                  <button
                    type="button"
                    data-testid="disembark-boat-btn"
                    disabled={bobberTimerUI.phase === 'forced_ascending'}
                    onClick={(e) => {
                      e.currentTarget.blur();
                      if (bobberTimerUI.phase === 'forced_ascending') return;
                      actionTriggerRef.current.disembarkBoatRequested = true;
                    }}
                    className={`ml-0.5 px-2 py-0.5 rounded-lg font-display font-extrabold text-[10px] sm:text-[11px] whitespace-nowrap ${
                      bobberTimerUI.phase === 'forced_ascending'
                        ? 'bg-[#334155] text-[#94a3b8] cursor-not-allowed'
                        : 'bg-[#38bdf8] hover:bg-[#7dd3fc] text-[#04111d] cursor-pointer'
                    }`}
                  >
                    {t.btnDiveIn}
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  data-testid="board-boat-btn"
                  onClick={(e) => {
                    e.currentTarget.blur();
                    actionTriggerRef.current.boardBoatRequested = true;
                  }}
                  className="ml-0.5 px-2 py-0.5 rounded-lg bg-[#0d9488] hover:bg-[#14b8a6] text-white font-display font-extrabold text-[10px] sm:text-[11px] cursor-pointer whitespace-nowrap"
                >
                  {t.btnBoardBoat}
                </button>
              ))}
          </div>

          {/* Subtle Top-Center Catch & Toast Pill */}
          <div className="flex flex-col items-center gap-1 pointer-events-none mt-0.5 mb-auto">
            <div
              ref={catchCardRef}
              className="px-2.5 py-0.5 rounded-lg bg-[#06182a]/80 border border-[#fbbf24]/70 text-[#fef08a] text-[11px] font-display font-bold transition-all duration-150 opacity-0 translate-y-1"
            />
            <div
              ref={toastRef}
              className="px-2.5 py-0.5 rounded-lg bg-[#04111d]/75 border border-[#38bdf8]/40 text-[#e0f2fe] text-[11px] font-medium transition-opacity duration-150 opacity-0"
            />
          </div>

          {/* Bottom Thumb-Zone Touch & Weapon Dock */}
          <div className="grid grid-cols-3 items-end gap-1.5 sm:gap-3 w-full">
            {/* Left Cluster: Weapon Upgrade Tier Strip + Compact Weapon Switcher */}
            <div className="pointer-events-auto justify-self-start flex flex-col items-start gap-1.5">
              {(() => {
                const uiTier = getWeaponUpgradeTier(weaponLevel);
                const uiTierName = getLocalizedWeaponTierName(uiTier, activeDomainUI, lang);
                const uiAtkPower = Math.round(24 * uiTier.damageMultiplier);
                return (
                  <>
                    <div
                      data-testid="hud-weapon-level"
                      data-weapon-level={uiTier.level}
                      className="flex items-center gap-2 px-2.5 py-1 rounded-xl border"
                      style={{
                        backgroundColor: 'rgba(6, 24, 42, 0.84)',
                        borderColor: `${uiTier.badgeColor}88`,
                      }}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="w-4 h-4 shrink-0"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M4 20L19 5M19 5H13M19 5V11"
                          stroke={uiTier.badgeColor}
                          strokeWidth="2.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                        <path
                          d="M6 12L12 18"
                          stroke="#e2e8f0"
                          strokeWidth="2"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span
                        className="text-[11px] font-mono font-extrabold tracking-tight"
                        style={{ color: uiTier.badgeColor }}
                      >
                        Lv.{uiTier.level}
                        {uiTier.level >= MAX_WEAPON_UPGRADE_LEVEL ? ' MAX' : ''}
                      </span>
                      <span className="text-[11px] font-display font-bold text-white whitespace-nowrap">
                        {uiTierName}
                      </span>
                      <span className="hidden sm:inline text-[10px] font-mono font-bold text-[#94b8d7] tabular-nums">
                        ATK {uiAtkPower}
                      </span>
                      <div className="hidden sm:flex items-center gap-0.5 ml-0.5" aria-hidden="true">
                        {Array.from({ length: MAX_WEAPON_UPGRADE_LEVEL }).map((_, idx) => (
                          <span
                            key={idx}
                            className="w-2 h-2 rounded-[2px]"
                            style={{
                              backgroundColor:
                                idx < uiTier.level
                                  ? uiTier.badgeColor
                                  : 'rgba(148, 163, 184, 0.28)',
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <div
                      className="hidden md:flex items-center gap-1 p-1 rounded-xl border border-[#38bdf8]/30"
                      style={{ backgroundColor: 'rgba(6, 24, 42, 0.76)' }}
                    >
                      {(['harpoon', 'net_gun', 'tranq_rifle'] as WeaponType[]).map((wepKey) => {
                        const spec = WEAPON_CATALOG[wepKey];
                        const isSelected = selectedWeapon === wepKey;
                        const displayName =
                          activeDomainUI === 'land'
                            ? wepKey === 'harpoon'
                              ? currentPlanetUI !== 'earth'
                                ? `${t.wepAlienPrefix}${uiTierName}`
                                : uiTierName
                              : wepKey === 'net_gun'
                              ? t.wepLandNet
                              : t.wepLandTranq
                            : activeDomainUI === 'sky'
                            ? wepKey === 'harpoon'
                              ? skyCraftModeUI === 'spaceship'
                                ? t.wepSpaceshipPlasma
                                : uiTierName
                              : wepKey === 'net_gun'
                              ? t.wepSkyNet
                              : t.wepSkyTranq
                            : wepKey === 'harpoon'
                            ? uiTierName
                            : wepKey === 'net_gun'
                            ? t.wepNetGun
                            : t.wepTranqRifle;
                        const stockText =
                          wepKey === 'harpoon'
                            ? '∞'
                            : wepKey === 'net_gun'
                            ? `${ammoCounts.net_gun}`
                            : `${ammoCounts.tranq_rifle}`;

                        return (
                          <button
                            key={wepKey}
                            type="button"
                            onClick={(e) => {
                              e.currentTarget.blur();
                              setSelectedWeapon(wepKey);
                            }}
                            className={`px-2.5 py-1 rounded-lg text-left transition-colors cursor-pointer whitespace-nowrap ${
                              isSelected
                                ? 'bg-[#0f2d4a] border border-[#fbbf24] text-white'
                                : 'bg-transparent text-[#94b8d7] hover:text-white'
                            }`}
                          >
                            <div className="text-[11px] font-display font-bold">
                              [{spec.keyHint}] {displayName}{' '}
                              <span className="text-[#fbbf24]">{stockText}</span>
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      data-testid="mobile-encyclopedia-btn"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        onOpenEncyclopedia();
                      }}
                      className="md:hidden min-h-[40px] px-2.5 py-1.5 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-95 text-[#04111d] font-display font-extrabold text-[11px] shadow-[0_4px_12px_rgba(245,158,11,0.4)] cursor-pointer whitespace-nowrap"
                    >
                      {t.btnEncyclopedia}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.currentTarget.blur();
                        const order: WeaponType[] = ['harpoon', 'net_gun', 'tranq_rifle'];
                        const next = order[(order.indexOf(selectedWeapon) + 1) % order.length];
                        setSelectedWeapon(next);
                      }}
                      className="md:hidden min-h-[38px] px-2.5 py-1 rounded-xl bg-[#092238]/85 border border-[#fbbf24]/50 text-[#fde68a] font-display font-bold text-[11px] cursor-pointer whitespace-nowrap"
                    >
                      Lv.{uiTier.level}{' '}
                      {activeDomainUI === 'ocean'
                        ? selectedWeapon === 'harpoon'
                          ? uiTierName
                          : selectedWeapon === 'net_gun'
                          ? t.wepNetGun
                          : t.wepTranqRifle
                        : activeDomainUI === 'land'
                        ? selectedWeapon === 'harpoon'
                          ? `🔫 ${uiTierName}`
                          : selectedWeapon === 'net_gun'
                          ? `🕸️ ${t.wepLandNet}`
                          : `💉 ${t.wepLandTranq}`
                        : skyCraftModeUI === 'spaceship'
                        ? `🛸 ${t.wepSpaceshipPlasma}`
                        : `✈️ ${uiTierName}`}
                    </button>
                  </>
                );
              })()}
            </div>

            {/* Center Cluster: Large, Ultra-Transparent 360° & 4-Way Cardinal-Assisted Analog Dive Stick */}
            <div
              data-testid="centered-movement-dock"
              className="pointer-events-auto justify-self-center flex flex-col items-center p-0.5 rounded-full"
              style={{ backgroundColor: 'rgba(4, 17, 29, 0.08)' }}
            >
              <span
                ref={poseBadgeRef}
                data-testid="hud-diver-pose"
                className="sr-only"
              >
                360° 호버링 대기
              </span>

              <span
                ref={autoHarpoonBadgeRef}
                data-testid="hud-auto-harpoon"
                className="sr-only"
              >
                🎯 정지 시 자동 작살 ON
              </span>

              <div
                data-testid="dive-joystick-360"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  try {
                    e.currentTarget.setPointerCapture(e.pointerId);
                  } catch {
                    // ignore pointer capture error on synthetic events
                  }
                  const rect = e.currentTarget.getBoundingClientRect();
                  const cx = rect.left + rect.width * 0.5;
                  const cy = rect.top + rect.height * 0.5;
                  const dx = e.clientX - cx;
                  const dy = e.clientY - cy;
                  const maxR = Math.max(24, rect.width * 0.38);
                  const vec = computeJoystickVectorWithCardinalAssist(dx, dy, maxR, 4);
                  actionTriggerRef.current.activeStickPointerId = e.pointerId;
                  actionTriggerRef.current.stickDragging = true;
                  actionTriggerRef.current.moveX = vec.moveX;
                  actionTriggerRef.current.moveY = vec.moveY;
                }}
                onPointerMove={(e) => {
                  e.stopPropagation();
                  if (!actionTriggerRef.current.stickDragging) return;
                  if (
                    actionTriggerRef.current.activeStickPointerId !== null &&
                    e.pointerId !== actionTriggerRef.current.activeStickPointerId
                  ) {
                    return;
                  }
                  const rect = e.currentTarget.getBoundingClientRect();
                  const cx = rect.left + rect.width * 0.5;
                  const cy = rect.top + rect.height * 0.5;
                  const dx = e.clientX - cx;
                  const dy = e.clientY - cy;
                  const maxR = Math.max(24, rect.width * 0.38);
                  const vec = computeJoystickVectorWithCardinalAssist(dx, dy, maxR, 4);
                  actionTriggerRef.current.moveX = vec.moveX;
                  actionTriggerRef.current.moveY = vec.moveY;
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  if (
                    actionTriggerRef.current.activeStickPointerId !== null &&
                    e.pointerId !== actionTriggerRef.current.activeStickPointerId
                  ) {
                    return;
                  }
                  try {
                    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                      e.currentTarget.releasePointerCapture(e.pointerId);
                    }
                  } catch {
                    // ignore
                  }
                  actionTriggerRef.current.activeStickPointerId = null;
                  actionTriggerRef.current.stickDragging = false;
                  actionTriggerRef.current.moveX = 0;
                  actionTriggerRef.current.moveY = 0;
                }}
                onPointerCancel={(e) => {
                  e.stopPropagation();
                  if (
                    actionTriggerRef.current.activeStickPointerId !== null &&
                    e.pointerId !== actionTriggerRef.current.activeStickPointerId
                  ) {
                    return;
                  }
                  actionTriggerRef.current.activeStickPointerId = null;
                  actionTriggerRef.current.stickDragging = false;
                  actionTriggerRef.current.moveX = 0;
                  actionTriggerRef.current.moveY = 0;
                }}
                style={{
                  backgroundColor: 'rgba(4, 17, 29, 0.16)',
                  borderColor: 'rgba(56, 189, 248, 0.28)',
                }}
                className="relative w-[136px] h-[136px] sm:w-[154px] sm:h-[154px] grid grid-cols-3 gap-1 items-center justify-items-center rounded-full border p-2 touch-none cursor-grab active:cursor-grabbing select-none"
              >
                {/* Subtle translucent crosshair lines inside the large transparent joystick */}
                <div className="pointer-events-none absolute inset-x-3 top-1/2 h-px bg-white/15" />
                <div className="pointer-events-none absolute inset-y-3 left-1/2 w-px bg-white/15" />

                {/* Pointer-events-none directional compass guides so thumb dragging never breaks! */}
                <span className="pointer-events-none text-[#7dd3fc]/45 text-[11px] font-bold">↖</span>
                <span className="pointer-events-none text-white/65 text-xs sm:text-sm font-extrabold">▲</span>
                <span className="pointer-events-none text-[#7dd3fc]/45 text-[11px] font-bold">↗</span>
                <span className="pointer-events-none text-white/65 text-xs sm:text-sm font-extrabold">◀</span>
                {/* Center 360° Translucent Thumb Stick Knob */}
                <div
                  style={{ backgroundColor: 'rgba(8, 32, 54, 0.22)' }}
                  className="pointer-events-none w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-[#38bdf8]/30 flex items-center justify-center"
                >
                  <div
                    ref={stickKnobRef}
                    style={{ backgroundColor: 'rgba(56, 189, 248, 0.36)' }}
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-white/55 shadow-[0_0_10px_rgba(56,189,248,0.45)] transition-transform duration-75 pointer-events-none"
                  />
                </div>
                <span className="pointer-events-none text-white/65 text-xs sm:text-sm font-extrabold">▶</span>
                <span className="pointer-events-none text-[#7dd3fc]/45 text-[11px] font-bold">↙</span>
                <span className="pointer-events-none text-white/65 text-xs sm:text-sm font-extrabold">▼</span>
                <span className="pointer-events-none text-[#7dd3fc]/45 text-[11px] font-bold">↘</span>
              </div>
            </div>

            {/* Right Action Cluster: Boost + Fire */}
            <div className="pointer-events-auto justify-self-end flex flex-col items-end gap-1.5">
              <button
                type="button"
                onPointerDown={() => {
                  actionTriggerRef.current.boostHeld = true;
                }}
                onPointerUp={() => {
                  actionTriggerRef.current.boostHeld = false;
                }}
                onPointerLeave={() => {
                  actionTriggerRef.current.boostHeld = false;
                }}
                className="min-h-[40px] sm:min-h-[44px] px-2.5 sm:px-3 py-1.5 rounded-xl bg-[#0c2d48] hover:bg-[#144266] active:scale-95 border border-[#38bdf8]/40 text-[#7dd3fc] font-display font-bold text-[11px] sm:text-xs cursor-pointer whitespace-nowrap"
              >
                {t.btnBoost}
              </button>

              <button
                type="button"
                data-testid={
                  activeDomainUI === 'ocean' && isAboardBoatUI
                    ? 'boat-fishing-action-btn'
                    : 'fire-harpoon-btn'
                }
                disabled={
                  activeDomainUI === 'ocean' &&
                  isAboardBoatUI &&
                  bobberTimerUI.phase === 'forced_ascending'
                }
                onClick={(e) => {
                  e.currentTarget.blur();
                  if (activeDomainUI === 'ocean' && isAboardBoatUI) {
                    if (bobberTimerUI.phase === 'forced_ascending') return;
                    actionTriggerRef.current.toggleBoatFishingRequested = true;
                  } else {
                    actionTriggerRef.current.fireHarpoonRequested = true;
                  }
                }}
                className={`min-h-[44px] sm:min-h-[54px] px-2.5 sm:px-6 py-2 rounded-2xl font-display font-extrabold text-[11px] sm:text-base shadow-[0_6px_18px_rgba(245,158,11,0.45)] whitespace-nowrap ${
                  activeDomainUI === 'ocean' &&
                  isAboardBoatUI &&
                  bobberTimerUI.phase === 'forced_ascending'
                    ? 'bg-[#991b1b] text-[#fecaca] border border-[#f87171] cursor-not-allowed'
                    : activeDomainUI === 'ocean' && isAboardBoatUI && isBoatFishingUI
                    ? 'bg-[#ef4444] hover:bg-[#f87171] text-white border border-white cursor-pointer'
                    : 'bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-95 text-[#04111d] cursor-pointer'
                }`}
              >
                {activeDomainUI === 'ocean' && isAboardBoatUI
                  ? bobberTimerUI.phase === 'forced_ascending'
                    ? t.forcedAscentLabel(Math.ceil(bobberTimerUI.secLeft))
                    : isBoatFishingUI
                    ? t.reelBobberLabel(bobberDepthUI, Math.ceil(bobberTimerUI.secLeft))
                    : t.btnCastBobber
                  : activeDomainUI === 'land'
                  ? t.btnFireRifle
                  : activeDomainUI === 'sky'
                  ? skyCraftModeUI === 'spaceship'
                    ? t.btnFirePlasma
                    : t.btnFireCannon
                  : t.btnFireHarpoon}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

