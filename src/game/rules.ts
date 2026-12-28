/**
 * Pure game logic, multi-domain wildlife catalog, weapon upgrade systems,
 * ecosystem food-chain & mating rules, and state calculations for
 * Wild Atlas: Ocean to Cosmos.
 */

export type BehaviorPolicy = 'evader' | 'kiter_hazard' | 'charger_predator';
export type WeaponType = 'harpoon' | 'net_gun' | 'tranq_rifle';

export interface WeaponSpec {
  id: WeaponType;
  nameKo: string;
  descKo: string;
  keyHint: string;
  damageMultiplier: number;
  rangeMultiplier: number;
  guaranteedThreeStar: boolean;
  maxAmmo: number; // -1 for unlimited harpoon
  color: string;
}

export const WEAPON_CATALOG: Record<WeaponType, WeaponSpec> = {
  harpoon: {
    id: 'harpoon',
    nameKo: '강철 작살총',
    descKo: '탄약 제한 없는 기본 작살. 중형 어종까지 꿰어 당깁니다.',
    keyHint: '1',
    damageMultiplier: 1.0,
    rangeMultiplier: 1.0,
    guaranteedThreeStar: false,
    maxAmmo: -1,
    color: '#fbbf24',
  },
  net_gun: {
    id: 'net_gun',
    nameKo: '3연발 네트건',
    descKo: '포획망을 발사해 상처 없이 ★3성 최고급 횟감으로 생포합니다.',
    keyHint: '2',
    damageMultiplier: 1.15,
    rangeMultiplier: 0.95,
    guaranteedThreeStar: true,
    maxAmmo: 5,
    color: '#38bdf8',
  },
  tranq_rifle: {
    id: 'tranq_rifle',
    nameKo: '수중 수면 라이플',
    descKo: '장거리 고화력 마취탄으로 심해 다랑어·상어·대왕오징어를 제압합니다.',
    keyHint: '3',
    damageMultiplier: 1.85,
    rangeMultiplier: 1.45,
    guaranteedThreeStar: true,
    maxAmmo: 6,
    color: '#a855f7',
  },
};

export const MAX_WEAPON_UPGRADE_LEVEL = 6;

export interface WeaponUpgradeTierSpec {
  level: number;
  nameKo: string;
  landNameKo: string;
  skyNameKo: string;
  badgeColor: string;
  tipColor: string;
  trailColor: string;
  damageMultiplier: number;
  rangeMultiplier: number;
  speedMultiplier: number;
  projectileScale: number;
}

export const WEAPON_UPGRADE_TIERS: readonly WeaponUpgradeTierSpec[] = [
  {
    level: 1,
    nameKo: '강철 작살총',
    landNameKo: '지상 사냥총',
    skyNameKo: '상공 기관포',
    badgeColor: '#fbbf24',
    tipColor: '#fbbf24',
    trailColor: '#cbd5e1',
    damageMultiplier: 1.0,
    rangeMultiplier: 1.0,
    speedMultiplier: 1.0,
    projectileScale: 1.0,
  },
  {
    level: 2,
    nameKo: '강화 티타늄 작살',
    landNameKo: '티타늄 사냥 라이플',
    skyNameKo: '티타늄 고속 기관포',
    badgeColor: '#38bdf8',
    tipColor: '#38bdf8',
    trailColor: '#7dd3fc',
    damageMultiplier: 1.35,
    rangeMultiplier: 1.15,
    speedMultiplier: 1.12,
    projectileScale: 1.14,
  },
  {
    level: 3,
    nameKo: '전격 플라즈마 작살',
    landNameKo: '전격 레일건',
    skyNameKo: '전격 플라즈마포',
    badgeColor: '#818cf8',
    tipColor: '#a5b4fc',
    trailColor: '#6366f1',
    damageMultiplier: 1.75,
    rangeMultiplier: 1.3,
    speedMultiplier: 1.24,
    projectileScale: 1.28,
  },
  {
    level: 4,
    nameKo: '용암 화염 작살',
    landNameKo: '용암 화염 캐논',
    skyNameKo: '화염 애프터버너포',
    badgeColor: '#fb923c',
    tipColor: '#f97316',
    trailColor: '#fde047',
    damageMultiplier: 2.25,
    rangeMultiplier: 1.45,
    speedMultiplier: 1.34,
    projectileScale: 1.42,
  },
  {
    level: 5,
    nameKo: '레비아탄 광선 작살',
    landNameKo: '레비아탄 펄스 캐논',
    skyNameKo: '성운 광선포',
    badgeColor: '#34d399',
    tipColor: '#10b981',
    trailColor: '#6ee7b7',
    damageMultiplier: 2.85,
    rangeMultiplier: 1.6,
    speedMultiplier: 1.44,
    projectileScale: 1.56,
  },
  {
    level: 6,
    nameKo: '초신성 오메가 캐논',
    landNameKo: '초신성 오메가 라이플',
    skyNameKo: '초신성 오메가 포격기',
    badgeColor: '#f472b6',
    tipColor: '#facc15',
    trailColor: '#f472b6',
    damageMultiplier: 3.6,
    rangeMultiplier: 1.75,
    speedMultiplier: 1.55,
    projectileScale: 1.72,
  },
] as const;

export function getWeaponUpgradeTier(level: number): WeaponUpgradeTierSpec {
  const clamped = Math.max(1, Math.min(MAX_WEAPON_UPGRADE_LEVEL, Math.floor(level || 1)));
  return WEAPON_UPGRADE_TIERS[clamped - 1];
}

export interface WeaponCratePickupOutcome {
  upgraded: boolean;
  prevLevel: number;
  nextLevel: number;
  tierSpec: WeaponUpgradeTierSpec;
  ammoBonus: number;
  bonusGold: number;
  headlineKo: string;
  detailKo: string;
}

export function resolveWeaponCratePickup(
  currentLevel: number,
  domain: 'ocean' | 'land' | 'sky' = 'ocean'
): WeaponCratePickupOutcome {
  const prevLevel = Math.max(1, Math.min(MAX_WEAPON_UPGRADE_LEVEL, Math.floor(currentLevel || 1)));
  const getTierDomainName = (tier: WeaponUpgradeTierSpec) =>
    domain === 'land' ? tier.landNameKo : domain === 'sky' ? tier.skyNameKo : tier.nameKo;

  if (prevLevel >= MAX_WEAPON_UPGRADE_LEVEL) {
    const maxTier = getWeaponUpgradeTier(MAX_WEAPON_UPGRADE_LEVEL);
    const tierName = getTierDomainName(maxTier);
    return {
      upgraded: false,
      prevLevel,
      nextLevel: MAX_WEAPON_UPGRADE_LEVEL,
      tierSpec: maxTier,
      ammoBonus: 5,
      bonusGold: 150,
      headlineKo: `무기 MAX 오버차지! [${tierName}]`,
      detailKo: `최고 단계 Lv.${MAX_WEAPON_UPGRADE_LEVEL} 유지 · 특수탄 +5 & 보너스 +150G 획득!`,
    };
  }

  const nextLevel = prevLevel + 1;
  const nextTier = getWeaponUpgradeTier(nextLevel);
  const tierName = getTierDomainName(nextTier);
  const atkPct = Math.round((nextTier.damageMultiplier - 1) * 100);
  const rangePct = Math.round((nextTier.rangeMultiplier - 1) * 100);

  return {
    upgraded: true,
    prevLevel,
    nextLevel,
    tierSpec: nextTier,
    ammoBonus: 3,
    bonusGold: 0,
    headlineKo: `무기 Lv.${nextLevel} 업그레이드! [${tierName}]`,
    detailKo: `공격력 +${atkPct}% · 사거리 +${rangePct}% · 특수탄 +3 지급!`,
  };
}

export interface FishSpecies {
  id: string;
  nameKo: string;
  nameEn: string;
  tier: 1 | 2 | 3;
  isBoss?: boolean;
  minDepth: number;
  maxDepth: number;
  weightKg: number;
  maxHp: number;
  speed: number;
  bountyGold: number;
  specimenNoteKo: string;
  policy: BehaviorPolicy;
  damageToPlayer: number;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  radius: number;
}

export const FISH_CATALOG: FishSpecies[] = [
  // === ZONE 1: 표층 산호초 지대 (SUNLIGHT: 0m ~ 60m) ===
  {
    id: 'clownfish',
    nameKo: '흰동가리',
    nameEn: 'Clownfish',
    tier: 1,
    minDepth: 5,
    maxDepth: 48,
    weightKg: 1.2,
    maxHp: 22,
    speed: 95,
    bountyGold: 55,
    specimenNoteKo: '흰동가리 자연 생태 표본',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#f97316',
    secondaryColor: '#ffffff',
    accentColor: '#0f172a',
    radius: 16,
  },
  {
    id: 'bluetang',
    nameKo: '파랑탱',
    nameEn: 'Blue Tang',
    tier: 1,
    minDepth: 8,
    maxDepth: 56,
    weightKg: 1.6,
    maxHp: 26,
    speed: 110,
    bountyGold: 70,
    specimenNoteKo: '파랑탱 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#2563eb',
    secondaryColor: '#facc15',
    accentColor: '#0f172a',
    radius: 17,
  },
  {
    id: 'rainbow_fish',
    nameKo: '무지개 물고기',
    nameEn: 'Prismatic Rainbow Fish',
    tier: 2,
    minDepth: 10,
    maxDepth: 75,
    weightKg: 2.4,
    maxHp: 42,
    speed: 115,
    bountyGold: 320,
    specimenNoteKo: '무지개 물고기 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#ec4899',
    secondaryColor: '#38bdf8',
    accentColor: '#facc15',
    radius: 22,
  },
  {
    id: 'golden_goldfish',
    nameKo: '황금금붕어',
    nameEn: 'Imperial Golden Goldfish',
    tier: 2,
    minDepth: 14,
    maxDepth: 95,
    weightKg: 2.8,
    maxHp: 48,
    speed: 106,
    bountyGold: 380,
    specimenNoteKo: '황금금붕어 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#facc15',
    secondaryColor: '#fef08a',
    accentColor: '#d97706',
    radius: 23,
  },
  {
    id: 'pufferfish',
    nameKo: '가시복어',
    nameEn: 'Spiny Porcupine Pufferfish',
    tier: 2,
    minDepth: 12,
    maxDepth: 88,
    weightKg: 2.2,
    maxHp: 40,
    speed: 84,
    bountyGold: 280,
    specimenNoteKo: '가시복어 자연 생태 표본',

    policy: 'kiter_hazard',
    damageToPlayer: 11,
    primaryColor: '#eab308',
    secondaryColor: '#fef9c3',
    accentColor: '#713f12',
    radius: 21,
  },
  {
    id: 'reef_squid',
    nameKo: '화살오징어',
    nameEn: 'Jet-Ink Reef Squid',
    tier: 2,
    minDepth: 16,
    maxDepth: 105,
    weightKg: 2.5,
    maxHp: 42,
    speed: 114,
    bountyGold: 270,
    specimenNoteKo: '화살오징어 자연 생태 표본',

    policy: 'kiter_hazard',
    damageToPlayer: 10,
    primaryColor: '#fb7185',
    secondaryColor: '#ffe4e6',
    accentColor: '#31102f',
    radius: 22,
  },
  {
    id: 'stingray',
    nameKo: '노랑가오리',
    nameEn: 'Blue-Spotted Stingray',
    tier: 2,
    minDepth: 18,
    maxDepth: 68,
    weightKg: 4.2,
    maxHp: 52,
    speed: 112,
    bountyGold: 265,
    specimenNoteKo: '노랑가오리 자연 생태 표본',

    policy: 'kiter_hazard',
    damageToPlayer: 10,
    primaryColor: '#d97706',
    secondaryColor: '#fde68a',
    accentColor: '#38bdf8',
    radius: 28,
  },
  {
    id: 'yellowfin_tuna',
    nameKo: '황다랑어',
    nameEn: 'Yellowfin Tuna',
    tier: 2,
    minDepth: 26,
    maxDepth: 78,
    weightKg: 5.5,
    maxHp: 50,
    speed: 145,
    bountyGold: 240,
    specimenNoteKo: '황다랑어 대양 회유 표본',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#1d4ed8',
    secondaryColor: '#fbbf24',
    accentColor: '#e2e8f0',
    radius: 26,
  },
  {
    id: 'sea_turtle',
    nameKo: '푸른바다거북',
    nameEn: 'Emerald Sea Turtle',
    tier: 2,
    minDepth: 15,
    maxDepth: 110,
    weightKg: 4.8,
    maxHp: 54,
    speed: 98,
    bountyGold: 295,
    specimenNoteKo: '푸른바다거북 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#15803d',
    secondaryColor: '#fde047',
    accentColor: '#fef08a',
    radius: 26,
  },

  // === ZONE 2: 중층 켈프 & 상어 해협 (TWILIGHT: 60m ~ 140m) ===
  {
    id: 'sea_urchin_jelly',
    nameKo: '발광 해파리',
    nameEn: 'Luminous Box Jelly',
    tier: 2,
    minDepth: 55,
    maxDepth: 122,
    weightKg: 2.0,
    maxHp: 38,
    speed: 68,
    bountyGold: 140,
    specimenNoteKo: '발광 해파리 자연 생태 표본',

    policy: 'kiter_hazard',
    damageToPlayer: 10,
    primaryColor: '#c084fc',
    secondaryColor: '#38bdf8',
    accentColor: '#f472b6',
    radius: 20,
  },
  {
    id: 'lionfish',
    nameKo: '쏠배감펭',
    nameEn: 'Red Lionfish',
    tier: 2,
    minDepth: 64,
    maxDepth: 135,
    weightKg: 2.8,
    maxHp: 46,
    speed: 84,
    bountyGold: 175,
    specimenNoteKo: '쏠배감펭 자연 생태 표본',

    policy: 'kiter_hazard',
    damageToPlayer: 12,
    primaryColor: '#ef4444',
    secondaryColor: '#fef08a',
    accentColor: '#7f1d1d',
    radius: 21,
  },
  {
    id: 'sawshark',
    nameKo: '톱상어',
    nameEn: 'Longnose Sawshark',
    tier: 2,
    minDepth: 70,
    maxDepth: 142,
    weightKg: 5.2,
    maxHp: 64,
    speed: 130,
    bountyGold: 310,
    specimenNoteKo: '톱상어 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 12,
    primaryColor: '#d97706',
    secondaryColor: '#fef3c7',
    accentColor: '#78350f',
    radius: 29,
  },
  {
    id: 'manta_ray',
    nameKo: '대형 만타가오리',
    nameEn: 'Giant Oceanic Manta Ray',
    tier: 3,
    minDepth: 76,
    maxDepth: 152,
    weightKg: 8.6,
    maxHp: 68,
    speed: 104,
    bountyGold: 460,
    specimenNoteKo: '대형 만타가오리 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#1e293b',
    secondaryColor: '#f8fafc',
    accentColor: '#38bdf8',
    radius: 40,
  },
  {
    id: 'hammerhead_shark',
    nameKo: '귀상어(망치상어)',
    nameEn: 'Great Hammerhead Shark',
    tier: 3,
    minDepth: 84,
    maxDepth: 162,
    weightKg: 7.2,
    maxHp: 66,
    speed: 138,
    bountyGold: 420,
    specimenNoteKo: '귀상어(망치상어) 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 14,
    primaryColor: '#475569',
    secondaryColor: '#e2e8f0',
    accentColor: '#facc15',
    radius: 35,
  },

  // === ZONE 3: 심해 고래 회랑 & 빙하 해류 (MIDNIGHT: 140m ~ 230m) ===
  {
    id: 'barracuda',
    nameKo: '창꼬치',
    nameEn: 'Giant Barracuda',
    tier: 3,
    minDepth: 136,
    maxDepth: 205,
    weightKg: 5.4,
    maxHp: 58,
    speed: 158,
    bountyGold: 360,
    specimenNoteKo: '창꼬치 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 14,
    primaryColor: '#94a3b8',
    secondaryColor: '#38bdf8',
    accentColor: '#dc2626',
    radius: 27,
  },
  {
    id: 'narwhal_whale',
    nameKo: '일각고래',
    nameEn: 'Arctic Tusk Narwhal',
    tier: 3,
    minDepth: 145,
    maxDepth: 222,
    weightKg: 5.8,
    maxHp: 68,
    speed: 120,
    bountyGold: 480,
    specimenNoteKo: '일각고래 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 15,
    primaryColor: '#0284c7',
    secondaryColor: '#bae6fd',
    accentColor: '#fef08a',
    radius: 64,
  },
  {
    id: 'whale_shark',
    nameKo: '고래상어',
    nameEn: 'Starry Whale Shark',
    tier: 3,
    minDepth: 155,
    maxDepth: 235,
    weightKg: 9.2,
    maxHp: 84,
    speed: 86,
    bountyGold: 560,
    specimenNoteKo: '고래상어 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 15,
    primaryColor: '#0f766e',
    secondaryColor: '#ccfbf1',
    accentColor: '#fde047',
    radius: 78,
  },
  {
    id: 'reef_shark',
    nameKo: '청상아리',
    nameEn: 'Lethal Shortfin Mako Shark',
    tier: 3,
    minDepth: 115,
    maxDepth: 245,
    weightKg: 7.8,
    maxHp: 76,
    speed: 162,
    bountyGold: 540,
    specimenNoteKo: '청상아리 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 34,
    primaryColor: '#1e3a8a',
    secondaryColor: '#e2e8f0',
    accentColor: '#f43f5e',
    radius: 36,
  },
  {
    id: 'great_white_shark',
    nameKo: '백상아리',
    nameEn: 'Apex Great White Shark',
    tier: 3,
    minDepth: 95,
    maxDepth: 240,
    weightKg: 9.4,
    maxHp: 88,
    speed: 158,
    bountyGold: 660,
    specimenNoteKo: '백상아리 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 40,
    primaryColor: '#334155',
    secondaryColor: '#f8fafc',
    accentColor: '#dc2626',
    radius: 41,
  },
  {
    id: 'goblin_shark',
    nameKo: '마귀상어',
    nameEn: 'Abyssal Goblin Shark (Mitsukurina owstoni)',
    tier: 3,
    minDepth: 92,
    maxDepth: 296,
    weightKg: 8.6,
    maxHp: 84,
    speed: 152,
    bountyGold: 640,
    specimenNoteKo: '마귀상어 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 38,
    primaryColor: '#db2777',
    secondaryColor: '#fbcfe8',
    accentColor: '#f43f5e',
    radius: 38,
  },
  {
    id: 'thresher_long_shark',
    nameKo: '긴상어 (환도상어)',
    nameEn: 'Pelagic Long-Tail Thresher Shark',
    tier: 3,
    minDepth: 55,
    maxDepth: 245,
    weightKg: 8.8,
    maxHp: 82,
    speed: 162,
    bountyGold: 660,
    specimenNoteKo: '긴상어 (환도상어) 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 35,
    primaryColor: '#2563eb',
    secondaryColor: '#bae6fd',
    accentColor: '#38bdf8',
    radius: 38,
  },
  {
    id: 'megalodon',
    nameKo: '메갈로돈',
    nameEn: 'Prehistoric Colossal Megalodon',
    tier: 3,
    minDepth: 118,
    maxDepth: 308,
    weightKg: 12.8,
    maxHp: 116,
    speed: 150,
    bountyGold: 880,
    specimenNoteKo: '메갈로돈 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 50,
    primaryColor: '#78350f',
    secondaryColor: '#fef3c7',
    accentColor: '#ef4444',
    radius: 48,
  },
  {
    id: 'mosasaurus',
    nameKo: '바다고대공룡 모사사우루스',
    nameEn: 'Ancient Marine Dinosaur Mosasaurus',
    tier: 3,
    minDepth: 122,
    maxDepth: 318,
    weightKg: 14.2,
    maxHp: 128,
    speed: 154,
    bountyGold: 980,
    specimenNoteKo: '바다고대공룡 모사사우루스 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 56,
    primaryColor: '#065f46',
    secondaryColor: '#a7f3d0',
    accentColor: '#f59e0b',
    radius: 52,
  },

  {
    id: 'coelacanth',
    nameKo: '전설의 실러캔스',
    nameEn: 'Ancient Living Fossil Coelacanth',
    tier: 3,
    minDepth: 115,
    maxDepth: 275,
    weightKg: 6.4,
    maxHp: 62,
    speed: 96,
    bountyGold: 540,
    specimenNoteKo: '전설의 실러캔스 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#0f766e',
    secondaryColor: '#38bdf8',
    accentColor: '#facc15',
    radius: 30,
  },

  // === ZONE 4: 초심해 에메랄드 해구 · 보스 수역 (ABYSS: 125m ~ 320m) ===
  {
    id: 'orca_whale',
    nameKo: '범고래',
    nameEn: 'Apex Killer Whale (Orca)',
    tier: 3,
    minDepth: 125,
    maxDepth: 298,
    weightKg: 9.6,
    maxHp: 88,
    speed: 144,
    bountyGold: 680,
    specimenNoteKo: '범고래 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 18,
    primaryColor: '#0f172a',
    secondaryColor: '#f8fafc',
    accentColor: '#38bdf8',
    radius: 74,
  },
  {
    id: 'humpback_whale',
    nameKo: '혹등고래',
    nameEn: 'Majestic Humpback Whale',
    tier: 3,
    minDepth: 165,
    maxDepth: 312,
    weightKg: 10.5,
    maxHp: 94,
    speed: 88,
    bountyGold: 750,
    specimenNoteKo: '혹등고래 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 17,
    primaryColor: '#1e293b',
    secondaryColor: '#e0f2fe',
    accentColor: '#38bdf8',
    radius: 94,
  },
  {
    id: 'giant_squid',
    nameKo: '심해 대왕오징어',
    nameEn: 'Abyssal Giant Squid',
    tier: 3,
    isBoss: true,
    minDepth: 128,
    maxDepth: 318,
    weightKg: 11.5,
    maxHp: 112,
    speed: 124,
    bountyGold: 920,
    specimenNoteKo: '심해 대왕오징어 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 20,
    primaryColor: '#e11d48',
    secondaryColor: '#fda4af',
    accentColor: '#fef08a',
    radius: 92,
  },
  {
    id: 'kraken_octopus_monster',
    nameKo: '대왕문어괴물 (심해 크라켄)',
    nameEn: 'Abyssal Giant Octopus Monster',
    tier: 3,
    isBoss: true,
    minDepth: 65,
    maxDepth: 318,
    weightKg: 13.8,
    maxHp: 122,
    speed: 132,
    bountyGold: 960,
    specimenNoteKo: '대왕문어괴물 (심해 크라켄) 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 46,
    primaryColor: '#9f1239',
    secondaryColor: '#f43f5e',
    accentColor: '#facc15',
    radius: 78,
  },
  // === 해녀 해저 채집 생물 (대왕조개 & 황금성게) ===
  {
    id: 'giant_clam_meat',
    nameKo: '해녀 채집 대왕조개',
    nameEn: 'Haenyeo Giant Clam Scallop',
    tier: 1,
    minDepth: 6,
    maxDepth: 180,
    weightKg: 1.4,
    maxHp: 20,
    speed: 0,
    bountyGold: 165,
    specimenNoteKo: '해녀 채집 대왕조개 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#38bdf8',
    secondaryColor: '#f472b6',
    accentColor: '#fef08a',
    radius: 18,
  },
  {
    id: 'golden_sea_urchin',
    nameKo: '해녀 채집 황금성게',
    nameEn: 'Haenyeo Sea Urchin Uni',
    tier: 2,
    minDepth: 10,
    maxDepth: 220,
    weightKg: 1.2,
    maxHp: 24,
    speed: 0,
    bountyGold: 230,
    specimenNoteKo: '해녀 채집 황금성게 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#7e22ce',
    secondaryColor: '#f59e0b',
    accentColor: '#fde047',
    radius: 16,
  },
  // === 2D·3D 완전 동기화 해양 생물 (황금해마 · 대왕문어 · 붉은대게) ===
  {
    id: 'golden_seahorse',
    nameKo: '황금 왕관해마',
    nameEn: 'Golden Crowned Seahorse',
    tier: 1,
    minDepth: 8,
    maxDepth: 55,
    weightKg: 0.9,
    maxHp: 20,
    speed: 62,
    bountyGold: 175,
    specimenNoteKo: '황금 왕관해마 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#facc15',
    secondaryColor: '#f59e0b',
    accentColor: '#fef08a',
    radius: 18,
  },
  {
    id: 'giant_octopus',
    nameKo: '산호초 대왕문어',
    nameEn: 'Giant Reef Octopus',
    tier: 2,
    minDepth: 48,
    maxDepth: 135,
    weightKg: 4.8,
    maxHp: 56,
    speed: 82,
    bountyGold: 360,
    specimenNoteKo: '산호초 대왕문어 자연 생태 표본',

    policy: 'kiter_hazard',
    damageToPlayer: 12,
    primaryColor: '#e11d48',
    secondaryColor: '#fda4af',
    accentColor: '#fef2f2',
    radius: 28,
  },
  {
    id: 'red_king_crab',
    nameKo: '심해 붉은대게',
    nameEn: 'Deep Red King Crab',
    tier: 2,
    minDepth: 52,
    maxDepth: 145,
    weightKg: 4.2,
    maxHp: 52,
    speed: 68,
    bountyGold: 340,
    specimenNoteKo: '심해 붉은대게 자연 생태 표본',

    policy: 'kiter_hazard',
    damageToPlayer: 11,
    primaryColor: '#dc2626',
    secondaryColor: '#fef08a',
    accentColor: '#fca5a5',
    radius: 26,
  },
  // === 5대양 항해 특산 해양생물 (북극곰 · 벨루가 · 남극 황제펭귄 · 하와이 돌고래 · 마이애미 돛새치) ===
  {
    id: 'polar_bear',
    nameKo: '북극곰',
    nameEn: 'Arctic Swimming Polar Bear',
    tier: 3,
    minDepth: 2,
    maxDepth: 68,
    weightKg: 11.2,
    maxHp: 96,
    speed: 118,
    bountyGold: 780,
    specimenNoteKo: '북극곰 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 28,
    primaryColor: '#f8fafc',
    secondaryColor: '#e2e8f0',
    accentColor: '#38bdf8',
    radius: 40,
  },
  {
    id: 'beluga_whale',
    nameKo: '북극 벨루가 흰고래',
    nameEn: 'Arctic Beluga White Whale',
    tier: 2,
    minDepth: 8,
    maxDepth: 145,
    weightKg: 7.8,
    maxHp: 68,
    speed: 112,
    bountyGold: 540,
    specimenNoteKo: '북극 벨루가 흰고래 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#f1f5f9',
    secondaryColor: '#bae6fd',
    accentColor: '#38bdf8',
    radius: 62,
  },
  {
    id: 'emperor_penguin',
    nameKo: '남극 황제펭귄',
    nameEn: 'Antarctic Diving Emperor Penguin',
    tier: 2,
    minDepth: 2,
    maxDepth: 82,
    weightKg: 4.2,
    maxHp: 46,
    speed: 148,
    bountyGold: 460,
    specimenNoteKo: '남극 황제펭귄 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#0f172a',
    secondaryColor: '#f8fafc',
    accentColor: '#facc15',
    radius: 24,
  },
  {
    id: 'spinner_dolphin',
    nameKo: '하와이 스피너 돌고래',
    nameEn: 'Hawaii Aloha Spinner Dolphin',
    tier: 2,
    minDepth: 4,
    maxDepth: 105,
    weightKg: 6.4,
    maxHp: 58,
    speed: 156,
    bountyGold: 510,
    specimenNoteKo: '하와이 스피너 돌고래 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#0284c7',
    secondaryColor: '#e0f2fe',
    accentColor: '#f472b6',
    radius: 30,
  },
  {
    id: 'miami_sailfish',
    nameKo: '돛새치',
    nameEn: 'Atlantic & Indo-Pacific Sailfish',
    tier: 2,
    minDepth: 6,
    maxDepth: 135,
    weightKg: 7.2,
    maxHp: 64,
    speed: 172,
    bountyGold: 580,
    specimenNoteKo: '돛새치 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 18,
    primaryColor: '#1d4ed8',
    secondaryColor: '#38bdf8',
    accentColor: '#f43f5e',
    radius: 32,
  },
  // === 신규 추가: 황새치 · 향유고래 · 귀신고래 · 북극해고래 · 대왕고래 · 밍크고래 & 다양한 해양 어종 ===
  {
    id: 'swordfish',
    nameKo: '황새치',
    nameEn: 'Broadbill Swordfish (Xiphias gladius)',
    tier: 2,
    minDepth: 10,
    maxDepth: 165,
    weightKg: 8.2,
    maxHp: 68,
    speed: 174,
    bountyGold: 620,
    specimenNoteKo: '황새치 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 20,
    primaryColor: '#1e40af',
    secondaryColor: '#e2e8f0',
    accentColor: '#38bdf8',
    radius: 34,
  },
  {
    id: 'sperm_whale',
    nameKo: '향유고래',
    nameEn: 'Abyssal Giant Sperm Whale (Physeter macrocephalus)',
    tier: 3,
    minDepth: 35,
    maxDepth: 315,
    weightKg: 13.5,
    maxHp: 108,
    speed: 106,
    bountyGold: 860,
    specimenNoteKo: '향유고래 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 22,
    primaryColor: '#334155',
    secondaryColor: '#94a3b8',
    accentColor: '#38bdf8',
    radius: 96,
  },
  {
    id: 'gray_whale',
    nameKo: '귀신고래',
    nameEn: 'Korean Gray Whale (Eschrichtius robustus)',
    tier: 3,
    minDepth: 12,
    maxDepth: 225,
    weightKg: 11.4,
    maxHp: 94,
    speed: 98,
    bountyGold: 760,
    specimenNoteKo: '귀신고래 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 15,
    primaryColor: '#475569',
    secondaryColor: '#cbd5e1',
    accentColor: '#fef08a',
    radius: 86,
  },
  {
    id: 'bowhead_whale',
    nameKo: '북극해고래',
    nameEn: 'Arctic Bowhead Whale (Balaena mysticetus)',
    tier: 3,
    minDepth: 8,
    maxDepth: 210,
    weightKg: 12.6,
    maxHp: 102,
    speed: 92,
    bountyGold: 820,
    specimenNoteKo: '북극해고래 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 16,
    primaryColor: '#0f172a',
    secondaryColor: '#f8fafc',
    accentColor: '#7dd3fc',
    radius: 90,
  },
  {
    id: 'blue_whale',
    nameKo: '대왕고래 (흰긴수염고래)',
    nameEn: 'Antarctic Blue Whale (Balaenoptera musculus)',
    tier: 3,
    minDepth: 22,
    maxDepth: 295,
    weightKg: 14.8,
    maxHp: 115,
    speed: 102,
    bountyGold: 910,
    specimenNoteKo: '대왕고래 (흰긴수염고래) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 16,
    primaryColor: '#1d4ed8',
    secondaryColor: '#93c5fd',
    accentColor: '#e0f2fe',
    radius: 108,
  },
  {
    id: 'minke_whale',
    nameKo: '밍크고래',
    nameEn: 'Pacific Minke Whale (Balaenoptera acutorostrata)',
    tier: 2,
    minDepth: 10,
    maxDepth: 165,
    weightKg: 8.4,
    maxHp: 72,
    speed: 128,
    bountyGold: 640,
    specimenNoteKo: '밍크고래 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#1e293b',
    secondaryColor: '#f1f5f9',
    accentColor: '#38bdf8',
    radius: 68,
  },
  {
    id: 'bluefin_tuna',
    nameKo: '참다랑어 (참치)',
    nameEn: 'Pacific Bluefin Tuna (Thunnus orientalis)',
    tier: 2,
    minDepth: 14,
    maxDepth: 145,
    weightKg: 7.4,
    maxHp: 62,
    speed: 158,
    bountyGold: 520,
    specimenNoteKo: '참다랑어 대양 최상위 표본',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#0f172a',
    secondaryColor: '#94a3b8',
    accentColor: '#facc15',
    radius: 30,
  },
  {
    id: 'sunfish_mola',
    nameKo: '개복치',
    nameEn: 'Giant Ocean Sunfish (Mola mola)',
    tier: 2,
    minDepth: 8,
    maxDepth: 155,
    weightKg: 9.0,
    maxHp: 60,
    speed: 74,
    bountyGold: 490,
    specimenNoteKo: '개복치 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#64748b',
    secondaryColor: '#e2e8f0',
    accentColor: '#38bdf8',
    radius: 35,
  },
  {
    id: 'giant_oarfish',
    nameKo: '산갈치',
    nameEn: 'Abyssal King of Herrings Oarfish (Regalecus glesne)',
    tier: 3,
    minDepth: 42,
    maxDepth: 265,
    weightKg: 7.8,
    maxHp: 66,
    speed: 112,
    bountyGold: 590,
    specimenNoteKo: '산갈치 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#cbd5e1',
    secondaryColor: '#f8fafc',
    accentColor: '#ef4444',
    radius: 34,
  },
  {
    id: 'napoleon_wrasse',
    nameKo: '나폴레옹피쉬',
    nameEn: 'Humphead Napoleon Wrasse (Cheilinus undulatus)',
    tier: 2,
    minDepth: 8,
    maxDepth: 95,
    weightKg: 6.2,
    maxHp: 56,
    speed: 98,
    bountyGold: 450,
    specimenNoteKo: '나폴레옹피쉬 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#0d9488',
    secondaryColor: '#2dd4bf',
    accentColor: '#facc15',
    radius: 29,
  },
  {
    id: 'flying_fish',
    nameKo: '날치',
    nameEn: 'Gliding Tropical Flying Fish (Exocoetidae)',
    tier: 1,
    minDepth: 4,
    maxDepth: 52,
    weightKg: 1.5,
    maxHp: 28,
    speed: 162,
    bountyGold: 210,
    specimenNoteKo: '날치 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#0284c7',
    secondaryColor: '#e0f2fe',
    accentColor: '#38bdf8',
    radius: 20,
  },
  // === 남아프리카 사바나 육지동물 (사자 · 코끼리 · 얼룩말 · 기린 · 코뿔소 · 치타) ===
  {
    id: 'african_lion',
    nameKo: '사자',
    nameEn: 'South African Savanna Lion (Panthera leo)',
    tier: 3,
    minDepth: 6,
    maxDepth: 290,
    weightKg: 11.2,
    maxHp: 92,
    speed: 146,
    bountyGold: 680,
    specimenNoteKo: '사자 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 24,
    primaryColor: '#d97706',
    secondaryColor: '#78350f',
    accentColor: '#fef08a',
    radius: 38,
  },
  {
    id: 'african_elephant',
    nameKo: '아프리카코끼리',
    nameEn: 'African Bush Elephant (Loxodonta africana)',
    tier: 3,
    minDepth: 15,
    maxDepth: 310,
    weightKg: 14.5,
    maxHp: 118,
    speed: 96,
    bountyGold: 790,
    specimenNoteKo: '아프리카코끼리 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 26,
    primaryColor: '#64748b',
    secondaryColor: '#cbd5e1',
    accentColor: '#fef9c3',
    radius: 48,
  },
  {
    id: 'savanna_zebra',
    nameKo: '얼룩말',
    nameEn: 'Plains Zebra (Equus quagga)',
    tier: 2,
    minDepth: 4,
    maxDepth: 180,
    weightKg: 5.8,
    maxHp: 52,
    speed: 148,
    bountyGold: 290,
    specimenNoteKo: '얼룩말 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#f8fafc',
    secondaryColor: '#0f172a',
    accentColor: '#38bdf8',
    radius: 28,
  },
  {
    id: 'reticulated_giraffe',
    nameKo: '기린',
    nameEn: 'Savanna Giraffe (Giraffa camelopardalis)',
    tier: 2,
    minDepth: 8,
    maxDepth: 220,
    weightKg: 8.6,
    maxHp: 68,
    speed: 112,
    bountyGold: 420,
    specimenNoteKo: '기린 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#f59e0b',
    secondaryColor: '#92400e',
    accentColor: '#fef08a',
    radius: 36,
  },
  {
    id: 'white_rhino',
    nameKo: '코뿔소',
    nameEn: 'Southern White Rhinoceros (Ceratotherium simum)',
    tier: 3,
    minDepth: 20,
    maxDepth: 295,
    weightKg: 12.4,
    maxHp: 104,
    speed: 132,
    bountyGold: 640,
    specimenNoteKo: '코뿔소 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 25,
    primaryColor: '#475569',
    secondaryColor: '#94a3b8',
    accentColor: '#facc15',
    radius: 42,
  },
  {
    id: 'spotted_cheetah',
    nameKo: '치타',
    nameEn: 'Savanna Sprinter Cheetah (Acinonyx jubatus)',
    tier: 2,
    minDepth: 6,
    maxDepth: 210,
    weightKg: 6.4,
    maxHp: 58,
    speed: 182,
    bountyGold: 460,
    specimenNoteKo: '치타 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 18,
    primaryColor: '#fbbf24',
    secondaryColor: '#1e293b',
    accentColor: '#fef08a',
    radius: 30,
  },
  // === 북아프리카 사하라 사막 육지동물 (낙타 · 사막여우 · 대왕전갈 · 이집트코브라 · 오릭스 · 타조) ===
  {
    id: 'dromedary_camel',
    nameKo: '낙타',
    nameEn: 'North African Sahara Dromedary Camel',
    tier: 2,
    minDepth: 6,
    maxDepth: 230,
    weightKg: 8.2,
    maxHp: 72,
    speed: 104,
    bountyGold: 380,
    specimenNoteKo: '낙타 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#d97706',
    secondaryColor: '#fde68a',
    accentColor: '#ef4444',
    radius: 36,
  },
  {
    id: 'fennec_fox',
    nameKo: '사막여우',
    nameEn: 'Sahara Desert Fennec Fox (Vulpes zerda)',
    tier: 1,
    minDepth: 4,
    maxDepth: 150,
    weightKg: 2.2,
    maxHp: 34,
    speed: 154,
    bountyGold: 220,
    specimenNoteKo: '사막여우 사하라 야생 관찰기록',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#fde68a',
    secondaryColor: '#f59e0b',
    accentColor: '#1e293b',
    radius: 22,
  },
  {
    id: 'emperor_scorpion',
    nameKo: '대왕전갈',
    nameEn: 'North African Giant Desert Scorpion',
    tier: 2,
    minDepth: 18,
    maxDepth: 295,
    weightKg: 3.6,
    maxHp: 56,
    speed: 118,
    bountyGold: 340,
    specimenNoteKo: '대왕전갈 자연 생태 표본',

    policy: 'kiter_hazard',
    damageToPlayer: 19,
    primaryColor: '#78350f',
    secondaryColor: '#f59e0b',
    accentColor: '#a855f7',
    radius: 26,
  },
  {
    id: 'egyptian_cobra',
    nameKo: '이집트코브라',
    nameEn: 'Pharaoh Egyptian Hooded Cobra (Naja haje)',
    tier: 2,
    minDepth: 24,
    maxDepth: 305,
    weightKg: 4.4,
    maxHp: 62,
    speed: 138,
    bountyGold: 410,
    specimenNoteKo: '이집트코브라 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 22,
    primaryColor: '#b45309',
    secondaryColor: '#fef08a',
    accentColor: '#ef4444',
    radius: 28,
  },
  {
    id: 'scimitar_oryx',
    nameKo: '오릭스 영양',
    nameEn: 'Sahara Scimitar-Horned Oryx',
    tier: 2,
    minDepth: 8,
    maxDepth: 240,
    weightKg: 6.8,
    maxHp: 60,
    speed: 144,
    bountyGold: 350,
    specimenNoteKo: '오릭스 영양 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#f8fafc',
    secondaryColor: '#9a3412',
    accentColor: '#0f172a',
    radius: 31,
  },
  {
    id: 'desert_ostrich',
    nameKo: '타조',
    nameEn: 'North African Red-Necked Ostrich',
    tier: 2,
    minDepth: 5,
    maxDepth: 210,
    weightKg: 6.2,
    maxHp: 54,
    speed: 168,
    bountyGold: 330,
    specimenNoteKo: '사하라 타조 고속 주행 관찰기록',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#1e293b',
    secondaryColor: '#f8fafc',
    accentColor: '#fb7185',
    radius: 30,
  },
  // === 우주기지 상공 조류 생물 & 화성 외계인 (검독수리 · 송골매 · 홍학 · 알바트로스 · 펠리컨 · 콘도르 · 화성 외계인) ===
  {
    id: 'golden_eagle',
    nameKo: '검독수리',
    nameEn: 'Stratosphere Apex Golden Eagle (Aquila chrysaetos)',
    tier: 3,
    minDepth: 12,
    maxDepth: 285,
    weightKg: 6.8,
    maxHp: 78,
    speed: 168,
    bountyGold: 580,
    specimenNoteKo: '검독수리 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 20,
    primaryColor: '#78350f',
    secondaryColor: '#f59e0b',
    accentColor: '#fef08a',
    radius: 34,
  },
  {
    id: 'peregrine_falcon',
    nameKo: '송골매',
    nameEn: 'Supersonic Peregrine Falcon (Falco peregrinus)',
    tier: 2,
    minDepth: 8,
    maxDepth: 240,
    weightKg: 4.2,
    maxHp: 56,
    speed: 188,
    bountyGold: 430,
    specimenNoteKo: '송골매 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 16,
    primaryColor: '#334155',
    secondaryColor: '#e2e8f0',
    accentColor: '#facc15',
    radius: 26,
  },
  {
    id: 'greater_flamingo',
    nameKo: '홍학 (플라밍고)',
    nameEn: 'Sky Flock Greater Flamingo (Phoenicopterus roseus)',
    tier: 1,
    minDepth: 4,
    maxDepth: 165,
    weightKg: 3.4,
    maxHp: 40,
    speed: 126,
    bountyGold: 260,
    specimenNoteKo: '홍학 (플라밍고) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#f43f5e',
    secondaryColor: '#fda4af',
    accentColor: '#0f172a',
    radius: 27,
  },
  {
    id: 'wandering_albatross',
    nameKo: '신천옹 (알바트로스)',
    nameEn: 'Giant Wingspan Wandering Albatross',
    tier: 2,
    minDepth: 6,
    maxDepth: 225,
    weightKg: 5.6,
    maxHp: 58,
    speed: 138,
    bountyGold: 390,
    specimenNoteKo: '신천옹 (알바트로스) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#f8fafc',
    secondaryColor: '#334155',
    accentColor: '#fbbf24',
    radius: 33,
  },
  {
    id: 'pelican_sky',
    nameKo: '펠리컨',
    nameEn: 'Aerospace Coast Great White Pelican',
    tier: 1,
    minDepth: 4,
    maxDepth: 155,
    weightKg: 4.5,
    maxHp: 44,
    speed: 118,
    bountyGold: 250,
    specimenNoteKo: '펠리컨 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#f1f5f9',
    secondaryColor: '#facc15',
    accentColor: '#fb923c',
    radius: 28,
  },
  {
    id: 'condor_vulture',
    nameKo: '안데스콘도르',
    nameEn: 'High-Altitude Giant Condor (Vultur gryphus)',
    tier: 3,
    minDepth: 20,
    maxDepth: 305,
    weightKg: 8.4,
    maxHp: 84,
    speed: 142,
    bountyGold: 540,
    specimenNoteKo: '안데스콘도르 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 21,
    primaryColor: '#1e293b',
    secondaryColor: '#f8fafc',
    accentColor: '#fb7185',
    radius: 36,
  },
  {
    id: 'mars_alien',
    nameKo: '화성 외계인 (코스믹 사절)',
    nameEn: 'Martian Cosmic Alien Ambassador',
    tier: 3,
    isBoss: true,
    minDepth: 40,
    maxDepth: 315,
    weightKg: 9.5,
    maxHp: 96,
    speed: 152,
    bountyGold: 1250,
    specimenNoteKo: '화성 외계인 (코스믹 사절) 자연 생태 표본',

    policy: 'kiter_hazard',
    damageToPlayer: 15,
    primaryColor: '#10b981',
    secondaryColor: '#38bdf8',
    accentColor: '#c084fc',
    radius: 36,
  },
  // ============================================================================
  // KOREA MULTI-BIOME NATIVE SPECIES (동해 바다 명태 · 한라산 흑멧돼지 · 백두산 호랑이)
  // ============================================================================
  {
    id: 'east_sea_pollock',
    nameKo: '동해 생태 (명태)',
    nameEn: 'Korean East Sea Fresh Pollock (Gadus chalcogrammus)',
    tier: 1,
    minDepth: 5,
    maxDepth: 180,
    weightKg: 2.2,
    maxHp: 34,
    speed: 112,
    bountyGold: 195,
    specimenNoteKo: '동해 생태 (명태) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#64748b',
    secondaryColor: '#e2e8f0',
    accentColor: '#38bdf8',
    radius: 22,
  },
  {
    id: 'hallasan_boar',
    nameKo: '제주 한라산 흑멧돼지',
    nameEn: 'Jeju Hallasan Wild Black Boar (Sus scrofa)',
    tier: 2,
    minDepth: 8,
    maxDepth: 250,
    weightKg: 14.5,
    maxHp: 78,
    speed: 146,
    bountyGold: 440,
    specimenNoteKo: '제주 한라산 흑멧돼지 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 18,
    primaryColor: '#292524',
    secondaryColor: '#57534e',
    accentColor: '#fef3c7',
    radius: 30,
  },
  {
    id: 'baekdusan_tiger',
    nameKo: '설산 호랑이 (산악 맹수)',
    nameEn: 'Alpine Mountain Tiger (Panthera tigris altaica)',
    tier: 3,
    isBoss: true,
    minDepth: 12,
    maxDepth: 310,
    weightKg: 24.0,
    maxHp: 132,
    speed: 168,
    bountyGold: 920,
    specimenNoteKo: '설산 호랑이 (산악 맹수) 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 28,
    primaryColor: '#ea580c',
    secondaryColor: '#fef9c3',
    accentColor: '#0f172a',
    radius: 36,
  },
  {
    id: 'alpine_ibex',
    nameKo: '산악 산양 (아이벡스)',
    nameEn: 'High-Peak Horned Alpine Ibex',
    tier: 2,
    minDepth: 6,
    maxDepth: 260,
    weightKg: 8.5,
    maxHp: 58,
    speed: 152,
    bountyGold: 360,
    specimenNoteKo: '산악 산양 (아이벡스) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#78716c',
    secondaryColor: '#e7e5e4',
    accentColor: '#d6d3d1',
    radius: 28,
  },
  {
    id: 'arctic_fox',
    nameKo: '북극여우',
    nameEn: 'Tundra White Arctic Fox (Vulpes lagopus)',
    tier: 1,
    minDepth: 4,
    maxDepth: 220,
    weightKg: 3.6,
    maxHp: 42,
    speed: 158,
    bountyGold: 280,
    specimenNoteKo: '북극여우 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#f8fafc',
    secondaryColor: '#cbd5e1',
    accentColor: '#38bdf8',
    radius: 23,
  },
  {
    id: 'arctic_reindeer',
    nameKo: '북극 순록 (카리부)',
    nameEn: 'Arctic Tundra Antlered Reindeer',
    tier: 2,
    minDepth: 8,
    maxDepth: 280,
    weightKg: 12.0,
    maxHp: 68,
    speed: 144,
    bountyGold: 410,
    specimenNoteKo: '북극 순록 (카리부) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#854d0e',
    secondaryColor: '#fef3c7',
    accentColor: '#fde047',
    radius: 32,
  },
  {
    id: 'antarctic_leopard_seal',
    nameKo: '남극 표범물범',
    nameEn: 'Antarctic Glacier Leopard Seal (Hydrurga leptonyx)',
    tier: 3,
    minDepth: 10,
    maxDepth: 295,
    weightKg: 18.0,
    maxHp: 98,
    speed: 156,
    bountyGold: 640,
    specimenNoteKo: '남극 표범물범 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 22,
    primaryColor: '#475569',
    secondaryColor: '#cbd5e1',
    accentColor: '#38bdf8',
    radius: 34,
  },
  // ============================================================================
  // ALIEN PLANET NATIVE SPECIES (외계행성 전용 바다 · 땅 · 하늘 외계생물)
  // ============================================================================
  {
    id: 'alien_abyss_leviathan',
    nameKo: '외계 심해 레비아탄',
    nameEn: 'Exoplanet Abyssal Bioluminescent Leviathan',
    tier: 3,
    isBoss: true,
    minDepth: 28,
    maxDepth: 312,
    weightKg: 26.0,
    maxHp: 138,
    speed: 162,
    bountyGold: 1380,
    specimenNoteKo: '외계 심해 레비아탄 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 26,
    primaryColor: '#7c3aed',
    secondaryColor: '#22d3ee',
    accentColor: '#f43f5e',
    radius: 72,
  },
  {
    id: 'alien_plasma_jelly',
    nameKo: '외계 플라즈마 해파리',
    nameEn: 'Exoplanet Neon Plasma Medusoid',
    tier: 2,
    minDepth: 5,
    maxDepth: 260,
    weightKg: 4.8,
    maxHp: 56,
    speed: 118,
    bountyGold: 590,
    specimenNoteKo: '외계 플라즈마 해파리 발광 표본',
    policy: 'kiter_hazard',
    damageToPlayer: 15,
    primaryColor: '#06b6d4',
    secondaryColor: '#e879f9',
    accentColor: '#fde047',
    radius: 27,
  },
  {
    id: 'alien_crystal_nautilus',
    nameKo: '외계 수정 앵무조개',
    nameEn: 'Exoplanet Crystalline Spiral Nautilus',
    tier: 1,
    minDepth: 4,
    maxDepth: 220,
    weightKg: 3.4,
    maxHp: 44,
    speed: 126,
    bountyGold: 460,
    specimenNoteKo: '외계 수정 앵무조개 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#14b8a6',
    secondaryColor: '#a78bfa',
    accentColor: '#fef08a',
    radius: 23,
  },
  {
    id: 'alien_crawler_beast',
    nameKo: '외계 육지 크롤러 괴수',
    nameEn: 'Exoplanet Armored Six-Legged Crawler',
    tier: 3,
    minDepth: 12,
    maxDepth: 305,
    weightKg: 19.5,
    maxHp: 112,
    speed: 160,
    bountyGold: 1120,
    specimenNoteKo: '외계 육지 크롤러 괴수 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 24,
    primaryColor: '#dc2626',
    secondaryColor: '#fb923c',
    accentColor: '#4ade80',
    radius: 34,
  },
  {
    id: 'alien_spore_stag',
    nameKo: '외계 발광 포자사슴',
    nameEn: 'Exoplanet Crystal-Antlered Spore Stag',
    tier: 2,
    minDepth: 5,
    maxDepth: 255,
    weightKg: 8.2,
    maxHp: 58,
    speed: 148,
    bountyGold: 680,
    specimenNoteKo: '외계 발광 포자사슴 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#10b981',
    secondaryColor: '#67e8f9',
    accentColor: '#f472b6',
    radius: 29,
  },
  {
    id: 'alien_sky_manta',
    nameKo: '외계 창공 네뷸라 가오리',
    nameEn: 'Exoplanet Atmospheric Nebula Sky-Manta',
    tier: 2,
    minDepth: 5,
    maxDepth: 280,
    weightKg: 7.4,
    maxHp: 64,
    speed: 146,
    bountyGold: 740,
    specimenNoteKo: '외계 창공 네뷸라 가오리 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#38bdf8',
    secondaryColor: '#c084fc',
    accentColor: '#fde047',
    radius: 33,
  },
  {
    id: 'alien_void_phoenix',
    nameKo: '외계 성운 불사조',
    nameEn: 'Exoplanet Cosmic Void Raptor-Phoenix',
    tier: 3,
    isBoss: true,
    minDepth: 18,
    maxDepth: 310,
    weightKg: 11.5,
    maxHp: 108,
    speed: 178,
    bountyGold: 1290,
    specimenNoteKo: '외계 성운 불사조 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 24,
    primaryColor: '#f43f5e',
    secondaryColor: '#c084fc',
    accentColor: '#fef08a',
    radius: 36,
  },
  // ============================================================================
  // MONSTER FISH & EXTRAORDINARY WONDER CREATURES (괴물 물고기 & 신기한 심해/해양 생물)
  // ============================================================================
  {
    id: 'abyssal_gulper_eel',
    nameKo: '심해 펠리컨 괴물장어',
    nameEn: 'Abyssal Pelican Gulper Eel Monster',
    tier: 3,
    minDepth: 95,
    maxDepth: 312,
    weightKg: 11.8,
    maxHp: 104,
    speed: 146,
    bountyGold: 880,
    specimenNoteKo: '심해 펠리컨 괴물장어 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 28,
    primaryColor: '#312e81',
    secondaryColor: '#c084fc',
    accentColor: '#f43f5e',
    radius: 56,
  },
  {
    id: 'dunkleosteus_monster',
    nameKo: '고대 괴물갑주어 둔클레오스테우스',
    nameEn: 'Prehistoric Armored Monster Fish Dunkleosteus',
    tier: 3,
    isBoss: true,
    minDepth: 145,
    maxDepth: 315,
    weightKg: 15.2,
    maxHp: 132,
    speed: 148,
    bountyGold: 1080,
    specimenNoteKo: '고대 괴물갑주어 둔클레오스테우스 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 34,
    primaryColor: '#44403c',
    secondaryColor: '#f59e0b',
    accentColor: '#ef4444',
    radius: 68,
  },
  {
    id: 'fangtooth_viperfish',
    nameKo: '심해 송곳니 괴물고기 (바이퍼피쉬)',
    nameEn: 'Abyssal Saber-Fang Viperfish Monster',
    tier: 2,
    minDepth: 42,
    maxDepth: 255,
    weightKg: 7.4,
    maxHp: 78,
    speed: 158,
    bountyGold: 690,
    specimenNoteKo: '심해 송곳니 괴물고기 (바이퍼피쉬) 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 22,
    primaryColor: '#1e293b',
    secondaryColor: '#38bdf8',
    accentColor: '#a3e635',
    radius: 42,
  },
  {
    id: 'volcanic_hydra_fish',
    nameKo: '심해 쌍두 용고기 (하이드라 피쉬)',
    nameEn: 'Abyssal Twin-Headed Volcanic Hydra Fish',
    tier: 3,
    isBoss: true,
    minDepth: 175,
    maxDepth: 316,
    weightKg: 14.6,
    maxHp: 128,
    speed: 152,
    bountyGold: 1180,
    specimenNoteKo: '심해 쌍두 용고기 (하이드라 피쉬) 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 32,
    primaryColor: '#7f1d1d',
    secondaryColor: '#fb923c',
    accentColor: '#22d3ee',
    radius: 64,
  },
  {
    id: 'leafy_seadragon',
    nameKo: '나뭇잎 해룡 (리피 시드래곤)',
    nameEn: 'Ornate Leafy Seadragon (Phycodurus eques)',
    tier: 2,
    minDepth: 6,
    maxDepth: 96,
    weightKg: 3.2,
    maxHp: 52,
    speed: 114,
    bountyGold: 540,
    specimenNoteKo: '나뭇잎 해룡 (리피 시드래곤) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#10b981',
    secondaryColor: '#facc15',
    accentColor: '#34d399',
    radius: 38,
  },
  {
    id: 'barreleye_ghostfish',
    nameKo: '투명머리 데메니기스 (배럴아이)',
    nameEn: 'Transparent-Skull Barreleye Ghostfish',
    tier: 2,
    minDepth: 42,
    maxDepth: 230,
    weightKg: 4.1,
    maxHp: 56,
    speed: 108,
    bountyGold: 660,
    specimenNoteKo: '투명머리 데메니기스 (배럴아이) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#1e3a8a',
    secondaryColor: '#67e8f9',
    accentColor: '#4ade80',
    radius: 36,
  },
  {
    id: 'sea_angel_clione',
    nameKo: '유빙의 바다천사 (클리오네)',
    nameEn: 'Bioluminescent Winged Sea Angel (Clione)',
    tier: 2,
    minDepth: 5,
    maxDepth: 125,
    weightKg: 2.6,
    maxHp: 48,
    speed: 122,
    bountyGold: 590,
    specimenNoteKo: '바다천사 클리오네 빙하 부유 표본',
    policy: 'kiter_hazard',
    damageToPlayer: 14,
    primaryColor: '#bae6fd',
    secondaryColor: '#f43f5e',
    accentColor: '#fde047',
    radius: 34,
  },
  {
    id: 'vampire_phantom_squid',
    nameKo: '심해 흡혈 유령오징어 (뱀파이어 오징어)',
    nameEn: 'Bioluminescent Abyssal Vampire Squid',
    tier: 3,
    minDepth: 105,
    maxDepth: 302,
    weightKg: 8.6,
    maxHp: 88,
    speed: 132,
    bountyGold: 840,
    specimenNoteKo: '심해 흡혈 유령오징어 (뱀파이어 오징어) 자연 생태 표본',

    policy: 'kiter_hazard',
    damageToPlayer: 24,
    primaryColor: '#881337',
    secondaryColor: '#38bdf8',
    accentColor: '#c084fc',
    radius: 52,
  },
  // === REAL-WORLD MARINE BIODIVERSITY EXPANSION (34 REAL OCEAN SPECIES ACROSS ALL MARINE PHYLA) ===
  {
    id: 'moorish_idol',
    nameKo: '깃대돔 (무어리시 아이돌)',
    nameEn: 'Moorish Idol',
    tier: 1,
    minDepth: 3,
    maxDepth: 55,
    weightKg: 1.4,
    maxHp: 28,
    speed: 112,
    bountyGold: 95,
    specimenNoteKo: '깃대돔 (무어리시 아이돌) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#f8fafc',
    secondaryColor: '#0f172a',
    accentColor: '#facc15',
    radius: 21,
  },
  {
    id: 'mandarinfish',
    nameKo: '만다린피쉬 (청황문절)',
    nameEn: 'Mandarinfish',
    tier: 1,
    minDepth: 4,
    maxDepth: 48,
    weightKg: 0.9,
    maxHp: 24,
    speed: 96,
    bountyGold: 135,
    specimenNoteKo: '만다린피쉬 비단 무늬 관상어',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#0284c7',
    secondaryColor: '#f97316',
    accentColor: '#22c55e',
    radius: 17,
  },
  {
    id: 'emperor_angelfish',
    nameKo: '황제엔젤피쉬 (황제청줄돔)',
    nameEn: 'Emperor Angelfish',
    tier: 1,
    minDepth: 6,
    maxDepth: 68,
    weightKg: 2.2,
    maxHp: 38,
    speed: 105,
    bountyGold: 150,
    specimenNoteKo: '황제엔젤피쉬 (황제청줄돔) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#1d4ed8',
    secondaryColor: '#facc15',
    accentColor: '#38bdf8',
    radius: 23,
  },
  {
    id: 'parrotfish_rainbow',
    nameKo: '무지개 비늘돔 (패럿피쉬)',
    nameEn: 'Rainbow Parrotfish',
    tier: 1,
    minDepth: 5,
    maxDepth: 62,
    weightKg: 3.4,
    maxHp: 44,
    speed: 108,
    bountyGold: 140,
    specimenNoteKo: '무지개 비늘돔 (패럿피쉬) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#14b8a6',
    secondaryColor: '#ec4899',
    accentColor: '#facc15',
    radius: 24,
  },
  {
    id: 'boxfish_yellow',
    nameKo: '노랑 거북복 (박스피쉬)',
    nameEn: 'Yellow Boxfish',
    tier: 1,
    minDepth: 4,
    maxDepth: 58,
    weightKg: 1.8,
    maxHp: 36,
    speed: 88,
    bountyGold: 120,
    specimenNoteKo: '노랑 거북복 산호 표본',
    policy: 'kiter_hazard',
    damageToPlayer: 10,
    primaryColor: '#facc15',
    secondaryColor: '#0f172a',
    accentColor: '#fef08a',
    radius: 19,
  },
  {
    id: 'moray_eel',
    nameKo: '초록 곰치 (그린 모레이)',
    nameEn: 'Green Moray Eel',
    tier: 2,
    minDepth: 16,
    maxDepth: 130,
    weightKg: 9.2,
    maxHp: 74,
    speed: 124,
    bountyGold: 270,
    specimenNoteKo: '초록 곰치 (그린 모레이) 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 16,
    primaryColor: '#4d7c0f',
    secondaryColor: '#a3e635',
    accentColor: '#fef08a',
    radius: 30,
  },
  {
    id: 'atlantic_salmon',
    nameKo: '대서양 연어 (아틀란틱 살몬)',
    nameEn: 'Atlantic Salmon',
    tier: 1,
    minDepth: 4,
    maxDepth: 75,
    weightKg: 4.5,
    maxHp: 46,
    speed: 136,
    bountyGold: 130,
    specimenNoteKo: '대서양 연어 (아틀란틱 살몬) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#64748b',
    secondaryColor: '#cbd5e1',
    accentColor: '#fb7185',
    radius: 23,
  },
  {
    id: 'yellowtail_amberjack',
    nameKo: '대방어 (잿방어)',
    nameEn: 'Yellowtail Amberjack',
    tier: 2,
    minDepth: 18,
    maxDepth: 110,
    weightKg: 8.4,
    maxHp: 64,
    speed: 146,
    bountyGold: 220,
    specimenNoteKo: '대방어 (잿방어) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#1e3a8a',
    secondaryColor: '#f8fafc',
    accentColor: '#facc15',
    radius: 27,
  },
  {
    id: 'flounder_halibut',
    nameKo: '광어 (넙치)',
    nameEn: 'Olive Flounder',
    tier: 1,
    minDepth: 12,
    maxDepth: 95,
    weightKg: 3.8,
    maxHp: 44,
    speed: 92,
    bountyGold: 145,
    specimenNoteKo: '광어 (넙치) 자연 생태 표본',

    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#854d0e',
    secondaryColor: '#d6d3d1',
    accentColor: '#fde68a',
    radius: 25,
  },
  {
    id: 'red_snapper',
    nameKo: '참돔 (레드 시브림)',
    nameEn: 'Red Sea Bream',
    tier: 1,
    minDepth: 10,
    maxDepth: 88,
    weightKg: 3.6,
    maxHp: 45,
    speed: 118,
    bountyGold: 165,
    specimenNoteKo: '참돔 연안 암초 자연 표본',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#e11d48',
    secondaryColor: '#fda4af',
    accentColor: '#38bdf8',
    radius: 24,
  },
  {
    id: 'stonefish_reef',
    nameKo: '스톤피쉬 (돌고기)',
    nameEn: 'Reef Stonefish',
    tier: 2,
    minDepth: 18,
    maxDepth: 120,
    weightKg: 3.1,
    maxHp: 62,
    speed: 68,
    bountyGold: 240,
    specimenNoteKo: '스톤피쉬 독가시 표본',
    policy: 'kiter_hazard',
    damageToPlayer: 20,
    primaryColor: '#57534e',
    secondaryColor: '#a8a29e',
    accentColor: '#ea580c',
    radius: 24,
  },
  {
    id: 'garden_eel',
    nameKo: '정원장어 (가든일)',
    nameEn: 'Spotted Garden Eel',
    tier: 1,
    minDepth: 8,
    maxDepth: 60,
    weightKg: 0.7,
    maxHp: 22,
    speed: 86,
    bountyGold: 110,
    specimenNoteKo: '정원장어 모래정원 표본',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#e2e8f0',
    secondaryColor: '#334155',
    accentColor: '#fbbf24',
    radius: 20,
  },
  {
    id: 'tiger_shark',
    nameKo: '뱀상어 (타이거 샤크)',
    nameEn: 'Tiger Shark',
    tier: 3,
    minDepth: 45,
    maxDepth: 210,
    weightKg: 18.5,
    maxHp: 94,
    speed: 148,
    bountyGold: 520,
    specimenNoteKo: '뱀상어 대양 포식자 표본',
    policy: 'charger_predator',
    damageToPlayer: 24,
    primaryColor: '#475569',
    secondaryColor: '#cbd5e1',
    accentColor: '#1e293b',
    radius: 39,
  },
  {
    id: 'basking_shark',
    nameKo: '돌묵상어 (배스킹 샤크)',
    nameEn: 'Basking Shark',
    tier: 3,
    minDepth: 35,
    maxDepth: 190,
    weightKg: 32.0,
    maxHp: 118,
    speed: 84,
    bountyGold: 680,
    specimenNoteKo: '돌묵상어 초대형 여과상어 표본',
    policy: 'evader',
    damageToPlayer: 12,
    primaryColor: '#334155',
    secondaryColor: '#94a3b8',
    accentColor: '#fda4af',
    radius: 74,
  },
  {
    id: 'leopard_shark',
    nameKo: '표범상어 (레오파드 샤크)',
    nameEn: 'Leopard Shark',
    tier: 2,
    minDepth: 15,
    maxDepth: 115,
    weightKg: 9.8,
    maxHp: 72,
    speed: 134,
    bountyGold: 280,
    specimenNoteKo: '표범상어 점박이 지느러미 표본',
    policy: 'charger_predator',
    damageToPlayer: 14,
    primaryColor: '#a16207',
    secondaryColor: '#fef3c7',
    accentColor: '#292524',
    radius: 31,
  },
  {
    id: 'spotted_eagle_ray',
    nameKo: '매가오리 (얼룩매가오리)',
    nameEn: 'Spotted Eagle Ray',
    tier: 2,
    minDepth: 12,
    maxDepth: 120,
    weightKg: 11.4,
    maxHp: 74,
    speed: 128,
    bountyGold: 310,
    specimenNoteKo: '얼룩매가오리 백점 날개 표본',
    policy: 'evader',
    damageToPlayer: 10,
    primaryColor: '#1e293b',
    secondaryColor: '#f8fafc',
    accentColor: '#38bdf8',
    radius: 35,
  },
  {
    id: 'torpedo_electric_ray',
    nameKo: '전기가오리 (시비레가오리)',
    nameEn: 'Torpedo Electric Ray',
    tier: 2,
    minDepth: 28,
    maxDepth: 165,
    weightKg: 7.2,
    maxHp: 68,
    speed: 96,
    bountyGold: 295,
    specimenNoteKo: '전기가오리 생체발전 표본',
    policy: 'kiter_hazard',
    damageToPlayer: 18,
    primaryColor: '#78350f',
    secondaryColor: '#fde68a',
    accentColor: '#38bdf8',
    radius: 30,
  },
  {
    id: 'cuttlefish_reef',
    nameKo: '갑오징어 (커틀피쉬)',
    nameEn: 'Reef Cuttlefish',
    tier: 2,
    minDepth: 10,
    maxDepth: 95,
    weightKg: 3.4,
    maxHp: 52,
    speed: 104,
    bountyGold: 215,
    specimenNoteKo: '갑오징어 (커틀피쉬) 자연 생태 표본',

    policy: 'kiter_hazard',
    damageToPlayer: 12,
    primaryColor: '#7c2d12',
    secondaryColor: '#fbbf24',
    accentColor: '#38bdf8',
    radius: 25,
  },
  {
    id: 'chambered_nautilus',
    nameKo: '앵무조개 (노틸러스)',
    nameEn: 'Chambered Nautilus',
    tier: 2,
    minDepth: 55,
    maxDepth: 225,
    weightKg: 2.8,
    maxHp: 58,
    speed: 78,
    bountyGold: 360,
    specimenNoteKo: '살아있는 화석 앵무조개 표본',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#fef3c7',
    secondaryColor: '#b45309',
    accentColor: '#f59e0b',
    radius: 26,
  },
  {
    id: 'blue_ringed_octopus',
    nameKo: '파란고리문어 (블루링 옥토퍼스)',
    nameEn: 'Blue-Ringed Octopus',
    tier: 2,
    minDepth: 8,
    maxDepth: 85,
    weightKg: 1.5,
    maxHp: 46,
    speed: 112,
    bountyGold: 330,
    specimenNoteKo: '파란고리문어 발광 고리 표본',
    policy: 'kiter_hazard',
    damageToPlayer: 22,
    primaryColor: '#eab308',
    secondaryColor: '#0284c7',
    accentColor: '#38bdf8',
    radius: 22,
  },
  {
    id: 'american_lobster',
    nameKo: '바닷가재 (대서양 랍스터)',
    nameEn: 'American Lobster',
    tier: 2,
    minDepth: 16,
    maxDepth: 135,
    weightKg: 4.8,
    maxHp: 64,
    speed: 82,
    bountyGold: 340,
    specimenNoteKo: '바닷가재 (대서양 랍스터) 자연 생태 표본',

    policy: 'charger_predator',
    damageToPlayer: 12,
    primaryColor: '#b91c1c',
    secondaryColor: '#f97316',
    accentColor: '#fde047',
    radius: 27,
  },
  {
    id: 'mantis_shrimp',
    nameKo: '갯가재 (공작 맨티스 쉬림프)',
    nameEn: 'Peacock Mantis Shrimp',
    tier: 2,
    minDepth: 10,
    maxDepth: 90,
    weightKg: 1.9,
    maxHp: 54,
    speed: 126,
    bountyGold: 310,
    specimenNoteKo: '공작 갯가재 무지개 펀치 표본',
    policy: 'charger_predator',
    damageToPlayer: 18,
    primaryColor: '#059669',
    secondaryColor: '#f43f5e',
    accentColor: '#38bdf8',
    radius: 24,
  },
  {
    id: 'horseshoe_crab',
    nameKo: '투구게 (말굽게)',
    nameEn: 'Horseshoe Crab',
    tier: 2,
    minDepth: 14,
    maxDepth: 110,
    weightKg: 3.9,
    maxHp: 68,
    speed: 64,
    bountyGold: 280,
    specimenNoteKo: '고대 살아있는 화석 투구게 표본',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#78716c',
    secondaryColor: '#a8a29e',
    accentColor: '#38bdf8',
    radius: 28,
  },
  {
    id: 'crown_sea_star',
    nameKo: '불가사리 (왕관 불가사리)',
    nameEn: 'Crown Sea Star',
    tier: 1,
    minDepth: 6,
    maxDepth: 75,
    weightKg: 1.6,
    maxHp: 42,
    speed: 52,
    bountyGold: 125,
    specimenNoteKo: '붉은 왕관 불가사리 표본',
    policy: 'kiter_hazard',
    damageToPlayer: 10,
    primaryColor: '#ea580c',
    secondaryColor: '#fbbf24',
    accentColor: '#fef08a',
    radius: 23,
  },
  {
    id: 'blue_glaucus_slug',
    nameKo: '푸른갯민숭달팽이 (블루 드래곤)',
    nameEn: 'Blue Glaucus Sea Slug',
    tier: 2,
    minDepth: 2,
    maxDepth: 55,
    weightKg: 0.8,
    maxHp: 38,
    speed: 98,
    bountyGold: 410,
    specimenNoteKo: '푸른 바다용 글라우쿠스 표본',
    policy: 'kiter_hazard',
    damageToPlayer: 16,
    primaryColor: '#0284c7',
    secondaryColor: '#e0f2fe',
    accentColor: '#1e3a8a',
    radius: 22,
  },
  {
    id: 'moon_jellyfish_real',
    nameKo: '보름달물해파리 (문 젤리피쉬)',
    nameEn: 'Moon Jellyfish',
    tier: 1,
    minDepth: 5,
    maxDepth: 95,
    weightKg: 1.4,
    maxHp: 34,
    speed: 62,
    bountyGold: 130,
    specimenNoteKo: '보름달물해파리 영롱 젤리 표본',
    policy: 'kiter_hazard',
    damageToPlayer: 10,
    primaryColor: '#e0f2fe',
    secondaryColor: '#c084fc',
    accentColor: '#f472b6',
    radius: 25,
  },
  {
    id: 'sea_otter',
    nameKo: '해달 (씨 오터)',
    nameEn: 'Sea Otter',
    tier: 2,
    minDepth: 3,
    maxDepth: 48,
    weightKg: 11.5,
    maxHp: 70,
    speed: 118,
    bountyGold: 360,
    specimenNoteKo: '조개 품은 귀여운 해달 관찰기록',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#78350f',
    secondaryColor: '#d6c1a3',
    accentColor: '#fbbf24',
    radius: 29,
  },
  {
    id: 'walrus_arctic',
    nameKo: '바다코끼리 (월러스)',
    nameEn: 'Arctic Walrus',
    tier: 3,
    minDepth: 6,
    maxDepth: 85,
    weightKg: 26.0,
    maxHp: 112,
    speed: 96,
    bountyGold: 540,
    specimenNoteKo: '북극 상아 바다코끼리 관찰기록',
    policy: 'charger_predator',
    damageToPlayer: 20,
    primaryColor: '#92400e',
    secondaryColor: '#d6d3d1',
    accentColor: '#fef9c3',
    radius: 44,
  },
  {
    id: 'dugong_manatee',
    nameKo: '듀공 (바다소)',
    nameEn: 'Dugong',
    tier: 2,
    minDepth: 6,
    maxDepth: 65,
    weightKg: 21.0,
    maxHp: 96,
    speed: 88,
    bountyGold: 440,
    specimenNoteKo: '온순한 인어 전설 듀공 관찰기록',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#64748b',
    secondaryColor: '#cbd5e1',
    accentColor: '#94a3b8',
    radius: 40,
  },
  {
    id: 'bottlenose_dolphin',
    nameKo: '큰돌고래 (병코돌고래)',
    nameEn: 'Bottlenose Dolphin',
    tier: 2,
    minDepth: 4,
    maxDepth: 85,
    weightKg: 14.0,
    maxHp: 78,
    speed: 158,
    bountyGold: 390,
    specimenNoteKo: '큰돌고래 초음파 유영 관찰기록',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#3b82f6',
    secondaryColor: '#e2e8f0',
    accentColor: '#93c5fd',
    radius: 36,
  },
  {
    id: 'harbor_seal',
    nameKo: '점박이물범 (하버 씰)',
    nameEn: 'Spotted Harbor Seal',
    tier: 2,
    minDepth: 4,
    maxDepth: 75,
    weightKg: 12.5,
    maxHp: 72,
    speed: 124,
    bountyGold: 340,
    specimenNoteKo: '점박이물범 연안 관찰기록',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#94a3b8',
    secondaryColor: '#f1f5f9',
    accentColor: '#334155',
    radius: 32,
  },
  {
    id: 'marine_iguana',
    nameKo: '갈라파고스 바다이구아나',
    nameEn: 'Galapagos Marine Iguana',
    tier: 2,
    minDepth: 5,
    maxDepth: 62,
    weightKg: 5.2,
    maxHp: 60,
    speed: 114,
    bountyGold: 350,
    specimenNoteKo: '갈라파고스 바다이구아나 관찰기록',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#1e293b',
    secondaryColor: '#475569',
    accentColor: '#84cc16',
    radius: 28,
  },
  {
    id: 'anglerfish',
    nameKo: '심해 초롱아귀 (앵글러피쉬)',
    nameEn: 'Deep-Sea Anglerfish',
    tier: 3,
    minDepth: 150,
    maxDepth: 310,
    weightKg: 10.5,
    maxHp: 92,
    speed: 98,
    bountyGold: 560,
    specimenNoteKo: '심해 초롱아귀 발광 초롱 표본',
    policy: 'charger_predator',
    damageToPlayer: 22,
    primaryColor: '#312e81',
    secondaryColor: '#1e1b4b',
    accentColor: '#38bdf8',
    radius: 35,
  },
  {
    id: 'blobfish_deep',
    nameKo: '블롭피쉬 (심해 블롭피쉬)',
    nameEn: 'Deep-Sea Blobfish',
    tier: 2,
    minDepth: 145,
    maxDepth: 305,
    weightKg: 4.4,
    maxHp: 58,
    speed: 62,
    bountyGold: 480,
    specimenNoteKo: '심해 블롭피쉬 젤리 표본',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#fda4af',
    secondaryColor: '#ffe4e6',
    accentColor: '#be123c',
    radius: 29,
  },
  // === 추가 실존 해양동물 20종 (대형 외양 포식자 · 화려한 산호초 · 희귀 심해 경이 생물) ===
  {
    id: 'oceanic_whitetip_shark',
    nameKo: '장완흉상어 (화이트팁 상어)',
    nameEn: 'Oceanic Whitetip Shark (Carcharhinus longimanus)',
    tier: 3,
    minDepth: 45,
    maxDepth: 185,
    weightKg: 13.8,
    maxHp: 102,
    speed: 146,
    bountyGold: 540,
    specimenNoteKo: '장완흉상어 대양 포식자 표본',
    policy: 'charger_predator',
    damageToPlayer: 24,
    primaryColor: '#78716c',
    secondaryColor: '#f8fafc',
    accentColor: '#fef9c3',
    radius: 42,
  },
  {
    id: 'mako_shark',
    nameKo: '청상아리 (쇼트핀 마코)',
    nameEn: 'Shortfin Mako Shark (Isurus oxyrinchus)',
    tier: 3,
    minDepth: 35,
    maxDepth: 195,
    weightKg: 13.2,
    maxHp: 96,
    speed: 188,
    bountyGold: 560,
    specimenNoteKo: '청상아리 초고속 코발트 표본',
    policy: 'charger_predator',
    damageToPlayer: 24,
    primaryColor: '#1d4ed8',
    secondaryColor: '#f8fafc',
    accentColor: '#38bdf8',
    radius: 40,
  },
  {
    id: 'blue_marlin',
    nameKo: '청새치 (블루 마린)',
    nameEn: 'Atlantic Blue Marlin (Makaira nigricans)',
    tier: 3,
    minDepth: 8,
    maxDepth: 155,
    weightKg: 12.6,
    maxHp: 94,
    speed: 184,
    bountyGold: 610,
    specimenNoteKo: '청새치 네온 코발트 창어 표본',
    policy: 'charger_predator',
    damageToPlayer: 20,
    primaryColor: '#1e3a8a',
    secondaryColor: '#e2e8f0',
    accentColor: '#22d3ee',
    radius: 38,
  },
  {
    id: 'elephant_seal',
    nameKo: '남방코끼리물범',
    nameEn: 'Southern Elephant Seal (Mirounga leonina)',
    tier: 3,
    minDepth: 5,
    maxDepth: 115,
    weightKg: 16.5,
    maxHp: 114,
    speed: 102,
    bountyGold: 550,
    specimenNoteKo: '남방코끼리물범 빙하 거수 관찰기록',
    policy: 'charger_predator',
    damageToPlayer: 22,
    primaryColor: '#57534e',
    secondaryColor: '#a8a29e',
    accentColor: '#d6d3d1',
    radius: 46,
  },
  {
    id: 'california_sea_lion',
    nameKo: '바다사자 (씨 라이온)',
    nameEn: 'California Sea Lion (Zalophus californianus)',
    tier: 2,
    minDepth: 4,
    maxDepth: 82,
    weightKg: 11.4,
    maxHp: 74,
    speed: 144,
    bountyGold: 360,
    specimenNoteKo: '바다사자 연안 곡예 관찰기록',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#92400e',
    secondaryColor: '#d97706',
    accentColor: '#fef3c7',
    radius: 34,
  },
  {
    id: 'false_killer_whale',
    nameKo: '흑범고래 (거짓범고래)',
    nameEn: 'False Killer Whale (Pseudorca crassidens)',
    tier: 3,
    minDepth: 28,
    maxDepth: 175,
    weightKg: 14.2,
    maxHp: 104,
    speed: 152,
    bountyGold: 660,
    specimenNoteKo: '흑범고래 칠흑 대양 포식자 기록',
    policy: 'charger_predator',
    damageToPlayer: 22,
    primaryColor: '#0f172a',
    secondaryColor: '#334155',
    accentColor: '#94a3b8',
    radius: 54,
  },
  {
    id: 'ribbon_eel',
    nameKo: '리본장어 (블루 리본일)',
    nameEn: 'Blue Ribbon Eel (Rhinomuraena quaesita)',
    tier: 2,
    minDepth: 5,
    maxDepth: 68,
    weightKg: 2.2,
    maxHp: 46,
    speed: 132,
    bountyGold: 320,
    specimenNoteKo: '리본장어 사파이어 황금 리본 표본',
    policy: 'charger_predator',
    damageToPlayer: 12,
    primaryColor: '#2563eb',
    secondaryColor: '#facc15',
    accentColor: '#38bdf8',
    radius: 26,
  },
  {
    id: 'butterflyfish_copperband',
    nameKo: '구리띠 나비고기',
    nameEn: 'Copperband Butterflyfish (Chelmon rostratus)',
    tier: 1,
    minDepth: 4,
    maxDepth: 48,
    weightKg: 1.4,
    maxHp: 34,
    speed: 112,
    bountyGold: 220,
    specimenNoteKo: '구리띠 나비고기 산호초 표본',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#f8fafc',
    secondaryColor: '#ea580c',
    accentColor: '#0f172a',
    radius: 23,
  },
  {
    id: 'regal_triggerfish',
    nameKo: '피카소 쥐치 (트리거피쉬)',
    nameEn: 'Picasso Triggerfish (Rhinecanthus aculeatus)',
    tier: 2,
    minDepth: 5,
    maxDepth: 62,
    weightKg: 2.8,
    maxHp: 50,
    speed: 118,
    bountyGold: 270,
    specimenNoteKo: '피카소 쥐치 기하학 산호 표본',
    policy: 'charger_predator',
    damageToPlayer: 14,
    primaryColor: '#fef3c7',
    secondaryColor: '#1e3a8a',
    accentColor: '#f97316',
    radius: 25,
  },
  {
    id: 'frogfish_angler',
    nameKo: '씬벵이 (프로그피쉬)',
    nameEn: 'Painted Frogfish (Antennarius pictus)',
    tier: 2,
    minDepth: 12,
    maxDepth: 88,
    weightKg: 2.6,
    maxHp: 54,
    speed: 74,
    bountyGold: 310,
    specimenNoteKo: '씬벵이 주홍 매복 낚시꾼 표본',
    policy: 'charger_predator',
    damageToPlayer: 15,
    primaryColor: '#ea580c',
    secondaryColor: '#facc15',
    accentColor: '#dc2626',
    radius: 26,
  },
  {
    id: 'porcupinefish_spiny',
    nameKo: '가시복 (포큐파인피쉬)',
    nameEn: 'Spot-fin Porcupinefish (Diodon hystrix)',
    tier: 2,
    minDepth: 6,
    maxDepth: 74,
    weightKg: 3.9,
    maxHp: 58,
    speed: 92,
    bountyGold: 290,
    specimenNoteKo: '가시복 360도 가시 방패 표본',
    policy: 'kiter_hazard',
    damageToPlayer: 16,
    primaryColor: '#d4b483',
    secondaryColor: '#fef9c3',
    accentColor: '#1e293b',
    radius: 28,
  },
  {
    id: 'trumpetfish_reef',
    nameKo: '대롱주둥이 (트럼펫피쉬)',
    nameEn: 'Atlantic Trumpetfish (Aulostomus maculatus)',
    tier: 1,
    minDepth: 5,
    maxDepth: 56,
    weightKg: 2.4,
    maxHp: 42,
    speed: 126,
    bountyGold: 240,
    specimenNoteKo: '대롱주둥이 황금 나팔어 표본',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#eab308',
    secondaryColor: '#0d9488',
    accentColor: '#fef08a',
    radius: 25,
  },
  {
    id: 'frilled_shark',
    nameKo: '주름상어 (프릴드 샤크)',
    nameEn: 'Deep-Sea Frilled Shark (Chlamydoselachus anguineus)',
    tier: 3,
    minDepth: 155,
    maxDepth: 312,
    weightKg: 11.6,
    maxHp: 98,
    speed: 118,
    bountyGold: 620,
    specimenNoteKo: '주름상어 태고 심해 화석 표본',
    policy: 'charger_predator',
    damageToPlayer: 24,
    primaryColor: '#44403c',
    secondaryColor: '#78716c',
    accentColor: '#dc2626',
    radius: 40,
  },
  {
    id: 'dumbo_octopus_real',
    nameKo: '덤보문어 (심해 귀문어)',
    nameEn: 'Abyssal Dumbo Octopus (Grimpoteuthis)',
    tier: 3,
    minDepth: 165,
    maxDepth: 312,
    weightKg: 3.6,
    maxHp: 56,
    speed: 96,
    bountyGold: 520,
    specimenNoteKo: '덤보문어 심해 천사귀 관찰기록',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#fb7185',
    secondaryColor: '#fbcfe8',
    accentColor: '#a855f7',
    radius: 28,
  },
  {
    id: 'japanese_spider_crab',
    nameKo: '키다리게 (일본 거미게)',
    nameEn: 'Giant Japanese Spider Crab (Macrocheira kaempferi)',
    tier: 3,
    minDepth: 95,
    maxDepth: 260,
    weightKg: 13.4,
    maxHp: 96,
    speed: 78,
    bountyGold: 590,
    specimenNoteKo: '키다리게 초대형 심해 갑각 표본',
    policy: 'charger_predator',
    damageToPlayer: 18,
    primaryColor: '#ea580c',
    secondaryColor: '#fef3c7',
    accentColor: '#991b1b',
    radius: 42,
  },
  {
    id: 'bigfin_reef_squid',
    nameKo: '무늬오징어 (빅핀 오징어)',
    nameEn: 'Bigfin Reef Squid (Sepioteuthis lessoniana)',
    tier: 2,
    minDepth: 12,
    maxDepth: 98,
    weightKg: 3.4,
    maxHp: 52,
    speed: 146,
    bountyGold: 340,
    specimenNoteKo: '무늬오징어 보석 에메랄드 표본',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#06b6d4',
    secondaryColor: '#a855f7',
    accentColor: '#22d3ee',
    radius: 28,
  },
  {
    id: 'sea_bunny_slug',
    nameKo: '바다토끼 (갯민숭달팽이)',
    nameEn: 'Sea Bunny Nudibranch (Jorunna parva)',
    tier: 2,
    minDepth: 4,
    maxDepth: 52,
    weightKg: 0.9,
    maxHp: 34,
    speed: 68,
    bountyGold: 330,
    specimenNoteKo: '바다토끼 순백 솜털 표본',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#f8fafc',
    secondaryColor: '#e2e8f0',
    accentColor: '#0f172a',
    radius: 21,
  },
  {
    id: 'man_o_war_jelly',
    nameKo: '고깔해파리 (군함해파리)',
    nameEn: "Portuguese Man o' War (Physalia physalis)",
    tier: 2,
    minDepth: 4,
    maxDepth: 72,
    weightKg: 2.5,
    maxHp: 52,
    speed: 72,
    bountyGold: 360,
    specimenNoteKo: '고깔해파리 보랏빛 돛단배 표본',
    policy: 'kiter_hazard',
    damageToPlayer: 20,
    primaryColor: '#8b5cf6',
    secondaryColor: '#38bdf8',
    accentColor: '#f472b6',
    radius: 30,
  },
  {
    id: 'megamouth_shark',
    nameKo: '메가마우스 상어',
    nameEn: 'Megamouth Shark (Megachasma pelagios)',
    tier: 3,
    minDepth: 145,
    maxDepth: 305,
    weightKg: 15.8,
    maxHp: 112,
    speed: 88,
    bountyGold: 710,
    specimenNoteKo: '메가마우스 상어 심해 발광 입술 기록',
    policy: 'evader',
    damageToPlayer: 14,
    primaryColor: '#1e293b',
    secondaryColor: '#cbd5e1',
    accentColor: '#e0f2fe',
    radius: 62,
  },
  {
    id: 'pygmy_seahorse',
    nameKo: '피그미 해마 (산호 해마)',
    nameEn: "Bargibant's Pygmy Seahorse (Hippocampus bargibanti)",
    tier: 2,
    minDepth: 5,
    maxDepth: 54,
    weightKg: 0.7,
    maxHp: 30,
    speed: 74,
    bountyGold: 350,
    specimenNoteKo: '피그미 해마 루비 산호 보석 표본',
    policy: 'evader',
    damageToPlayer: 0,
    primaryColor: '#f472b6',
    secondaryColor: '#fbcfe8',
    accentColor: '#e11d48',
    radius: 20,
  },
];

export interface GearLevels {
  oxygenTank: number; // Lv 1..5 -> max O2
  harpoonGun: number; // Lv 1..5 -> harpoon damage & range
  divingSuit: number; // Lv 1..5 -> max depth pressure & defense
  cargoBox: number;   // Lv 1..5 -> max weight capacity kg
}

export interface GearStats {
  maxOxygen: number;
  harpoonDamage: number;
  harpoonRange: number;
  safeDepthMeters: number;
  damageReduction: number;
  maxCargoKg: number;
}

export interface InventoryItem {
  speciesId: string;
  count: number;
  stars?: 1 | 2 | 3;
}


export function getGearStats(levels: GearLevels): GearStats {
  return {
    maxOxygen: 100 + (levels.oxygenTank - 1) * 35,
    harpoonDamage: 24 + (levels.harpoonGun - 1) * 14,
    harpoonRange: 195 + (levels.harpoonGun - 1) * 30,
    safeDepthMeters: 90 + (levels.divingSuit - 1) * 35,
    damageReduction: Math.min(0.45, (levels.divingSuit - 1) * 0.1),
    maxCargoKg: 18 + (levels.cargoBox - 1) * 12,
  };
}


export function calculateDepthMeters(worldY: number, surfaceY = 120): number {
  const raw = Math.max(0, (worldY - surfaceY) / 14);
  return Math.round(raw);
}

export function getDepthZoneName(depthMeters: number): {
  nameKo: string;
  code: string;
  pressureMultiplier: number;
  nextMilestoneMeters: number | null;
  milestoneHintKo: string;
} {
  if (depthMeters < 60) {
    return {
      nameKo: '표층 산호초 지대 (0-60m)',
      code: 'SUNLIGHT',
      pressureMultiplier: 1.0,
      nextMilestoneMeters: 60,
      milestoneHintKo: '60m 진입 시: 귀상어·만타가오리·톱상어 출현',
    };
  }
  if (depthMeters < 140) {
    return {
      nameKo: '중층 켈프 & 상어 해협 (60-140m)',
      code: 'TWILIGHT',
      pressureMultiplier: 1.15,
      nextMilestoneMeters: 140,
      milestoneHintKo: '140m 진입 시: 고래상어·일각고래·청상아리 출현',
    };
  }
  if (depthMeters < 230) {
    return {
      nameKo: '심해 고래 회랑 (140-230m)',
      code: 'MIDNIGHT',
      pressureMultiplier: 1.3,
      nextMilestoneMeters: 230,
      milestoneHintKo: '230m 진입 시: 혹등고래·범고래·대왕오징어 보스 출현',
    };
  }
  return {
    nameKo: '초심해 에메랄드 해구 (230-320m)',
    code: 'ABYSS',
    pressureMultiplier: 1.5,
    nextMilestoneMeters: null,
    milestoneHintKo: '최심부 도달! 혹등고래·범고래·대왕오징어 서식지',
  };
}

export function calculateOxygenDrainPerSecond(
  depthMeters: number,
  safeDepthMeters: number,
  isBoosting: boolean
): number {
  const baseDrain = 0.55;
  const overDepth = Math.max(0, depthMeters - safeDepthMeters);
  const pressurePenalty = overDepth > 0 ? 1 + Math.min(0.65, overDepth / 120) : 1;
  const boostFactor = isBoosting ? 1.35 : 1.0;
  return Number((baseDrain * pressurePenalty * boostFactor).toFixed(2));
}

export function calculateTotalCargoWeight(inventory: InventoryItem[]): number {
  let total = 0;
  for (const item of inventory) {
    const species = FISH_CATALOG.find((f) => f.id === item.speciesId);
    if (species && item.count > 0) {
      total += species.weightKg * item.count;
    }
  }
  return Number(total.toFixed(1));
}

export function canCarryFish(
  currentWeightKg: number,
  maxCargoKg: number,
  fishWeightKg: number
): boolean {
  return currentWeightKg + fishWeightKg <= maxCargoKg * 1.15 + 0.001;
}


export function applyOxygenDamage(
  currentOxygen: number,
  rawDamage: number,
  damageReduction: number
): number {
  const effectiveDamage = Math.max(1, Math.round(rawDamage * (1 - damageReduction)));
  return Math.max(0, currentOxygen - effectiveDamage);
}

export function rescueCargoRetention(inventory: InventoryItem[]): InventoryItem[] {
  const nonEmpty = inventory.filter((i) => i.count > 0);
  if (nonEmpty.length === 0) return [];
  return [{ ...nonEmpty[0], count: 1 }];
}


export interface DiverKinematicPose {
  facing: 1 | -1;
  tiltRad: number;
  swimIntensity: number; // 0 (idle treading) .. 1 (full swim)
  headingDeg: number; // 0..360 compass heading
  compassDir: 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' | 'IDLE';
}

/**
 * Computes smooth 360-degree scuba diver body pitch (tiltRad), facing direction,
 * swimming intensity, and 8-way compass direction from velocity (vx, vy).
 * In local diver space (after ctx.scale(facing, 1)):
 *   tiltRad = 0      -> upright (head pointing North/Up)
 *   tiltRad ≈ 1.28   -> horizontal prone scuba posture (swimming East/West)
 *   tiltRad ≈ 2.65   -> head-first vertical dive posture (swimming South/Down)
 *   tiltRad ≈ 0.22   -> ascending posture (swimming North/Up)
 */
export function computeDiverKinematicPose(
  vx: number,
  vy: number,
  prevTiltRad: number,
  prevFacing: 1 | -1,
  dt: number,
  inputX?: number
): DiverKinematicPose {
  const speed = Math.hypot(vx, vy);
  const swimIntensity = Math.max(0, Math.min(1, speed / 130));

  let facing: 1 | -1 = prevFacing;
  if (inputX !== undefined) {
    if (Math.abs(inputX) > 0.04) {
      facing = inputX > 0 ? 1 : -1;
    }
  } else if (Math.abs(vx) > 14 && Math.abs(vx) > Math.abs(vy) * 0.25) {
    facing = vx > 0 ? 1 : -1;
  }

  let targetTiltRad = 0.14; // Gentle relaxed forward lean when treading water
  if (speed > 10) {
    const forwardX = Math.abs(vx);
    // velAngle in [-PI/2 (North/Up), 0 (East/West), +PI/2 (South/Down)]
    const velAngle = Math.atan2(vy, forwardX);
    const activeSwimTilt = 1.28 + velAngle * 0.88;
    targetTiltRad = 0.14 * (1 - swimIntensity) + activeSwimTilt * swimIntensity;
  }

  // If facing just flipped Left <-> Right, reset tilt baseline toward horizontal prone so diver never flips upside-down
  const effectivePrevTilt = facing !== prevFacing ? 1.15 : prevTiltRad;
  const blend = Math.min(1, dt * 20);
  const tiltRad = effectivePrevTilt + (targetTiltRad - effectivePrevTilt) * blend;

  if (speed <= 10) {
    return {
      facing,
      tiltRad,
      swimIntensity,
      headingDeg: 0,
      compassDir: 'IDLE',
    };
  }

  // Convert screen velocity (vx, vy where +y is South/Down) to compass degrees (0=N, 90=E, 180=S, 270=W)
  const rawDeg = (Math.atan2(vx, -vy) * 180) / Math.PI;
  const headingDeg = Math.round((rawDeg + 360) % 360);

  const dirs: Array<'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW'> = [
    'N',
    'NE',
    'E',
    'SE',
    'S',
    'SW',
    'W',
    'NW',
  ];
  const sector = Math.round(headingDeg / 45) % 8;

  return {
    facing,
    tiltRad,
    swimIntensity,
    headingDeg,
    compassDir: dirs[sector],
  };
}

export interface JoystickVectorResult {
  moveX: number;
  moveY: number;
  magnitude: number;
  octant: 'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW' | 'IDLE';
}

/**
 * Computes a clean, error-free directional vector `(moveX, moveY)` from a virtual joystick displacement `(dx, dy)`:
 * - Applies a small center deadzone (`deadzonePx`).
 * - Snaps within ±18° of the 4 cardinal directions (Up/Down/Left/Right) to pure `(0, -1)`, `(0, 1)`, `(-1, 0)`, `(1, 0)`
 *   so pressing Up/Down never drifts sideways or flips Left/Right facing, and pressing Left/Right never sinks or rises!
 * - Smoothly supports 45° diagonal swimming (`NW`, `NE`, `SW`, `SE`) between cardinal snap zones.
 */
export function computeJoystickVectorWithCardinalAssist(
  dx: number,
  dy: number,
  maxRadius: number,
  deadzonePx = 5
): JoystickVectorResult {
  const dist = Math.hypot(dx, dy);
  if (dist <= deadzonePx || maxRadius <= 0) {
    return { moveX: 0, moveY: 0, magnitude: 0, octant: 'IDLE' };
  }

  let nx = dx / dist;
  let ny = dy / dist;

  // Cardinal Axis Snap Assist (±18 degrees around Up, Down, Left, Right):
  // sin(18°) ≈ 0.31 -> if |nx| < 0.32, user is pushing Up or Down; if |ny| < 0.32, user is pushing Left or Right!
  if (Math.abs(nx) < 0.32) {
    nx = 0;
    ny = ny > 0 ? 1 : -1;
  } else if (Math.abs(ny) < 0.32) {
    ny = 0;
    nx = nx > 0 ? 1 : -1;
  } else {
    const norm = Math.hypot(nx, ny) || 1;
    nx /= norm;
    ny /= norm;
  }

  // Responsive magnitude curve: once outside the deadzone, give immediate 0.65..1.0 authority
  const rawRatio = Math.min(1, (dist - deadzonePx) / Math.max(12, maxRadius - deadzonePx));
  const mag = 0.65 + rawRatio * 0.35;

  const moveX = Number((nx * mag).toFixed(4));
  const moveY = Number((ny * mag).toFixed(4));

  const rawDeg = (Math.atan2(moveX, -moveY) * 180) / Math.PI;
  const headingDeg = Math.round((rawDeg + 360) % 360);
  const dirs: Array<'N' | 'NE' | 'E' | 'SE' | 'S' | 'SW' | 'W' | 'NW'> = [
    'N',
    'NE',
    'E',
    'SE',
    'S',
    'SW',
    'W',
    'NW',
  ];
  const octant = dirs[Math.round(headingDeg / 45) % 8];

  return {
    moveX,
    moveY,
    magnitude: mag,
    octant,
  };
}

/**
 * Steps diver velocity `(vx, vy)` with instant direction reversal and fast axis braking
 * so changing directions (Up <-> Down, Left <-> Right, or orthogonal turns) has zero drift or lag.
 */
export function stepDiverCrispVelocity(params: {
  prevVx: number;
  prevVy: number;
  inputX: number;
  inputY: number;
  maxHorizontalSpeed: number;
  maxVerticalSpeed: number;
  dt: number;
}): { vx: number; vy: number } {
  const { prevVx, prevVy, inputX, inputY, maxHorizontalSpeed, maxVerticalSpeed, dt } = params;
  const clampedDt = Math.max(0, Math.min(0.1, dt));

  let vx = prevVx;
  if (Math.abs(inputX) < 0.04) {
    vx = prevVx * Math.max(0, 1 - clampedDt * 28);
    if (Math.abs(vx) < 12) vx = 0;
  } else if (inputX * prevVx < -1) {
    // Instant horizontal direction reversal (Left <-> Right) without waiting for old velocity to decay
    vx = inputX * maxHorizontalSpeed * 0.85;
  } else {
    vx = prevVx + (inputX * maxHorizontalSpeed - prevVx) * Math.min(1, clampedDt * 20);
  }

  let vy = prevVy;
  if (Math.abs(inputY) < 0.04) {
    vy = prevVy * Math.max(0, 1 - clampedDt * 28);
    if (Math.abs(vy) < 12) vy = 0;
  } else if (inputY * prevVy < -1) {
    // Instant vertical direction reversal (Up <-> Down) without waiting for old velocity to decay
    vy = inputY * maxVerticalSpeed * 0.85;
  } else {
    vy = prevVy + (inputY * maxVerticalSpeed - prevVy) * Math.min(1, clampedDt * 20);
  }

  return { vx, vy };
}

export interface AutoHarpoonCandidate {
  uid: number;
  x: number;
  y: number;
  koTimer: number;
  radius: number;
}

/**
 * Selects the closest active fish within harpoon/weapon range when the diver stops moving.
 */
export function selectAutoHarpoonTarget(params: {
  diverX: number;
  diverY: number;
  maxRange: number;
  candidates: AutoHarpoonCandidate[];
}): { uid: number; angle: number; distance: number } | null {
  const { diverX, diverY, maxRange, candidates } = params;
  let bestCandidate: AutoHarpoonCandidate | null = null;
  let bestDist = Infinity;

  for (const c of candidates) {
    if (c.koTimer > 0) continue;
    const dist = Math.hypot(c.x - diverX, c.y - diverY);
    const effectiveLimit = maxRange + c.radius + 55;
    if (dist <= effectiveLimit && dist < bestDist) {
      bestDist = dist;
      bestCandidate = c;
    }
  }

  if (!bestCandidate) return null;

  return {
    uid: bestCandidate.uid,
    angle: Math.atan2(bestCandidate.y - diverY, bestCandidate.x - diverX),
    distance: bestDist,
  };
}

/**
 * Returns the respawn cooldown in seconds for underwater pickups.
 * O2 capsules respawn rapidly (5.5s) so divers have a steady supply of oxygen.
 */
export function getPickupRespawnDuration(
  kind: 'o2_capsule' | 'pearl_chest' | 'weapon_crate'
): number {
  if (kind === 'o2_capsule') return 5.5;
  if (kind === 'weapon_crate') return 12.0;
  return 15.0;
}

/**
 * Advances a collected pickup's respawn timer and reactivates it when the timer reaches 0.
 */
export function stepPickupRespawn(
  collected: boolean,
  respawnTimer: number,
  dt: number
): { collected: boolean; respawnTimer: number; justRespawned: boolean } {
  if (!collected) {
    return { collected: false, respawnTimer: 0, justRespawned: false };
  }
  const nextTimer = Math.max(0, respawnTimer - Math.max(0, dt));
  if (nextTimer <= 0) {
    return { collected: false, respawnTimer: 0, justRespawned: true };
  }
  return { collected: true, respawnTimer: nextTimer, justRespawned: false };
}

export const DEPTH_MILESTONE_THRESHOLDS = [30, 60, 140, 230] as const;

export type DepthMilestoneEventKind =
  | 'sunken_treasure_chest'
  | 'oxygen_refill_node'
  | 'rare_deep_sea_fish';

export interface DepthMilestoneEventSpec {
  milestoneMeters: number;
  kind: DepthMilestoneEventKind;
  titleKo: string;
  descriptionKo: string;
  bonusGold: number;
  treasureChestGold: number;
  oxygenNodeDurationSec: number;
  rareSpeciesId: string;
}

/**
 * Checks whether the diver has just reached a new depth milestone threshold (30m, 60m, 140m, 230m)
 * that has not yet been triggered during the current dive.
 */
export function checkTriggeredDepthMilestone(
  currentDepthMeters: number,
  unlockedMilestones: ReadonlySet<number>
): number | null {
  for (const threshold of DEPTH_MILESTONE_THRESHOLDS) {
    if (currentDepthMeters >= threshold && !unlockedMilestones.has(threshold)) {
      return threshold;
    }
  }
  return null;
}

/**
 * Rolls a unique random event that triggers exclusively upon reaching a specific depth milestone.
 * - rngValue in [0, 0.34): Sunken Ancient Treasure Chest ('sunken_treasure_chest')
 * - rngValue in [0.34, 0.67): Temporary Hydrothermal Oxygen Refill Node ('oxygen_refill_node')
 * - rngValue in [0.67, 1.0]: Rare Deep-Sea Fish Encounter ('rare_deep_sea_fish' - Ancient Coelacanth)
 */
export function rollDepthMilestoneEvent(
  milestoneMeters: number,
  rngValue: number
): DepthMilestoneEventSpec {
  const clampedRng = Math.max(0, Math.min(0.9999, rngValue));
  const bonusGold =
    milestoneMeters >= 230
      ? 220
      : milestoneMeters >= 140
      ? 120
      : milestoneMeters >= 60
      ? 65
      : 40;

  if (clampedRng < 0.34) {
    const treasureChestGold =
      milestoneMeters >= 230
        ? 360
        : milestoneMeters >= 140
        ? 260
        : milestoneMeters >= 60
        ? 190
        : 140;
    return {
      milestoneMeters,
      kind: 'sunken_treasure_chest',
      titleKo: `[${milestoneMeters}m 돌발 이벤트] 고대 가도 침몰 보물상자 출현!`,
      descriptionKo: `수심 ${milestoneMeters}m 돌파 보상 (+${bonusGold}G) · 다이버 근처에 황금 침몰 보물상자(+${treasureChestGold}G & 특수 탄약)가 생성되었습니다!`,
      bonusGold,
      treasureChestGold,
      oxygenNodeDurationSec: 0,
      rareSpeciesId: 'coelacanth',
    };
  }

  if (clampedRng < 0.67) {
    const oxygenNodeDurationSec = milestoneMeters >= 140 ? 35 : 28;
    return {
      milestoneMeters,
      kind: 'oxygen_refill_node',
      titleKo: `[${milestoneMeters}m 돌발 이벤트] 임시 열수구 산소 충전 노드 활성화!`,
      descriptionKo: `수심 ${milestoneMeters}m 돌파 보상 (+${bonusGold}G) · ${oxygenNodeDurationSec}초간 유지되는 대용량 산소 충전 스테이션(접근 시 O2 100% 완충)이 생성되었습니다!`,
      bonusGold,
      treasureChestGold: 0,
      oxygenNodeDurationSec,
      rareSpeciesId: 'coelacanth',
    };
  }

  return {
    milestoneMeters,
    kind: 'rare_deep_sea_fish',
    titleKo: `[${milestoneMeters}m 돌발 이벤트] 전설의 심해 희귀종 '실러캔스' 출현!`,
    descriptionKo: `수심 ${milestoneMeters}m 돌파 보상 (+${bonusGold}G) · 살아있는 화석 '전설의 실러캔스'(도감 희귀 보상 540G)가 다이버 전방에 출현했습니다!`,
    bonusGold,
    treasureChestGold: 0,
    oxygenNodeDurationSec: 0,
    rareSpeciesId: 'coelacanth',
  };
}

/**
 * Resolves a weapon hit on a fish and guarantees that ANY fish (including large sharks,
 * whales, rays, and bosses) ALWAYS dies and is harvested when its HP reaches <= 0,
 * even if the diver's standard cargo net is full (using Salvage Drone extraction).
 */
export function resolveFishHitOutcome(params: {
  currentHp: number;
  damage: number;
  speciesTier: 1 | 2 | 3;
  weaponType: WeaponType;
  currentCargoWeightKg: number;
  maxCargoKg: number;
  fishWeightKg: number;
}): {
  nextHp: number;
  defeated: boolean;
  harvestMode: 'none' | 'net_capture' | 'salvage_drone';
  koDurationSec: number;
} {
  const {
    currentHp,
    damage,
    speciesTier,
    weaponType,
    currentCargoWeightKg,
    maxCargoKg,
    fishWeightKg,
  } = params;

  const isInstantNet = weaponType === 'net_gun' && speciesTier <= 2;
  const rawNextHp = isInstantNet ? 0 : currentHp - Math.max(1, damage);
  const nextHp = Math.max(0, rawNextHp);

  if (nextHp > 0) {
    return {
      nextHp,
      defeated: false,
      harvestMode: 'none',
      koDurationSec: 0,
    };
  }

  // Fish HP reached 0 -> ALWAYS defeated and removed via KO animation!
  const fitsInNet = canCarryFish(currentCargoWeightKg, maxCargoKg, fishWeightKg);
  const harvestMode =
    fitsInNet && speciesTier < 3 ? 'net_capture' : 'salvage_drone';

  return {
    nextHp: 0,
    defeated: true,
    harvestMode,
    koDurationSec: 0.36,
  };
}

/**
 * Computes physique-scaled combat Max HP so creatures require progressively more attacks
 * according to their physical build (body radius, weight, tier, and boss status) instead of
 * all dying in 3-4 hits.
 * - Small fish (r<=18): ~75-115 HP (~3-5 hits at Lv1 harpoon 24 dmg)
 * - Medium fish (r 20..30): ~130-260 HP (~6-11 hits)
 * - Large predators/land beasts (r 31..46): ~290-465 HP (~12-20 hits)
 * - Giant creatures (r 47..74): ~490-760 HP (~21-32 hits)
 * - Colossal whales & giant squid (r>=75): ~850-1150 HP (~36-48 hits)
 */
export function computePhysiqueScaledMaxHp(species: FishSpecies): number {
  const r = Math.max(10, species.radius);
  const radiusScore = Math.pow(r, 1.38) * 1.28;
  const weightScore = Math.min(220, Math.pow(Math.max(1, species.weightKg), 0.55) * 19);
  const tierBonus = (species.tier - 1) * 40;
  const bossBonus = species.isBoss ? 150 : 0;
  const raw = Math.max(species.maxHp * 2.2, 18 + radiusScore + weightScore + tierBonus + bossBonus);
  return Math.round(raw / 5) * 5;
}


export type SignatureAttackKind =
  | 'puffer_omni_spikes'   // 복어/쏠배감펭: 몸통 팽창 후 360도 사방 가시 발사!
  | 'squid_ink_blast'      // 오징어/대왕오징어: 먹물 탄환 & 시야 차단 먹물 구름 분사!
  | 'whale_body_slam'      // 고래/고래상어: 거대 수압 차징 후 몸통 박치기 & 충격파!
  | 'shark_jaw_bite'       // 상어/창꼬치: 아가미 확장 후 이빨 클로즈업 베어물기(CHOMP)!
  | 'electric_venom_pulse' // 가오리/해파리: 생체 전격·독침 파동 방출!
  | 'none';

export interface SignatureAttackProfile {
  kind: SignatureAttackKind;
  windupLabelKo: string;
  attackLabelKo: string;
  radialSpikeCount: number;
  spawnsInkCloud: boolean;
  knockbackForce: number;
  lungeSpeedMultiplier: number;
}

/**
 * Returns the distinct species-specific attack pattern:
 * - Pufferfish / Lionfish -> 'puffer_omni_spikes' (360-degree radial needle barrage)
 * - Squid / Giant Squid -> 'squid_ink_blast' (high-speed ink jet + blinding dark ink cloud)
 * - Whales / Whale Shark -> 'whale_body_slam' (colossal body slam + hydrodynamic shockwave)
 * - Sharks / Barracuda -> 'shark_jaw_bite' (serrated jaw snap bite lunge)
 * - Stingray / Jellyfish -> 'electric_venom_pulse' (bio-electric / venom ring discharge)
 */
export function getSpeciesSignatureAttack(speciesId: string): SignatureAttackProfile {
  if (
    speciesId === 'pufferfish' ||
    speciesId === 'lionfish' ||
    speciesId === 'emperor_scorpion' ||
    speciesId === 'boxfish_yellow' ||
    speciesId === 'stonefish_reef' ||
    speciesId === 'crown_sea_star' ||
    speciesId === 'porcupinefish_spiny' ||
    speciesId === 'regal_triggerfish'
  ) {
    return {
      kind: 'puffer_omni_spikes',
      windupLabelKo:
        speciesId === 'emperor_scorpion'
          ? '⚠️ 황제전갈 독침 장전 중!'
          : speciesId === 'porcupinefish_spiny'
          ? '⚠️ 가시복 360° 바늘 가시 팽창 중!'
          : '⚠️ 가시·독침 방어 준비!',
      attackLabelKo:
        speciesId === 'emperor_scorpion'
          ? '🦂 황제전갈 360° 맹독침 난사!'
          : speciesId === 'porcupinefish_spiny'
          ? '🐡 가시복 전방위 바늘 가시 폭발!'
          : '💥 360° 사방 가시 발사!',
      radialSpikeCount: speciesId === 'pufferfish' || speciesId === 'porcupinefish_spiny' ? 10 : 8,
      spawnsInkCloud: false,
      knockbackForce: 190,
      lungeSpeedMultiplier: 1.0,
    };
  }

  if (
    speciesId === 'reef_squid' ||
    speciesId === 'giant_squid' ||
    speciesId === 'giant_octopus' ||
    speciesId === 'kraken_octopus_monster' ||
    speciesId === 'vampire_phantom_squid' ||
    speciesId === 'cuttlefish_reef' ||
    speciesId === 'bigfin_reef_squid' ||
    speciesId === 'dumbo_octopus_real'
  ) {
    return {
      kind: 'squid_ink_blast',
      windupLabelKo:
        speciesId === 'kraken_octopus_monster'
          ? '☠️ 대왕문어괴물 심해 먹물 폭풍 & 촉수 휘감기 준비!'
          : speciesId === 'vampire_phantom_squid'
          ? '🧛 흡혈 유령오징어 발광 망토 먹물 폭풍 준비!'
          : '⚠️ 먹물 농축 중!',
      attackLabelKo:
        speciesId === 'kraken_octopus_monster'
          ? '🐙 대왕문어괴물 암흑 먹물 폭발 & 8촉수 덮치기!'
          : speciesId === 'vampire_phantom_squid'
          ? '🧛 흡혈 유령오징어 푸른 발광 먹물 폭풍!'
          : '🦑 암흑 먹물 구름 분사!',
      radialSpikeCount: 0,
      spawnsInkCloud: true,
      knockbackForce: speciesId === 'kraken_octopus_monster' ? 360 : 240,
      lungeSpeedMultiplier:
        speciesId === 'kraken_octopus_monster'
          ? 2.85
          : speciesId === 'giant_squid'
          ? 2.4
          : speciesId === 'vampire_phantom_squid'
          ? 2.15
          : 1.7,
    };
  }

  if (speciesId === 'volcanic_hydra_fish') {
    return {
      kind: 'whale_body_slam',
      windupLabelKo: '🐉 쌍두 용고기 심해 화염 파동 돌진 준비!',
      attackLabelKo: '🔥 심해 쌍두 용고기 화염 파동 덮치기!',
      radialSpikeCount: 0,
      spawnsInkCloud: false,
      knockbackForce: 340,
      lungeSpeedMultiplier: 2.55,
    };
  }

  if (
    speciesId.includes('whale') ||
    speciesId === 'orca_whale' ||
    speciesId === 'humpback_whale' ||
    speciesId === 'narwhal_whale' ||
    speciesId === 'sperm_whale' ||
    speciesId === 'gray_whale' ||
    speciesId === 'bowhead_whale' ||
    speciesId === 'blue_whale' ||
    speciesId === 'minke_whale' ||
    speciesId === 'false_killer_whale' ||
    speciesId === 'walrus_arctic' ||
    speciesId === 'elephant_seal' ||
    speciesId === 'basking_shark' ||
    speciesId === 'megamouth_shark' ||
    speciesId === 'white_rhino' ||
    speciesId === 'african_elephant'
  ) {
    return {
      kind: 'whale_body_slam',
      windupLabelKo:
        speciesId === 'white_rhino'
          ? '⚠️ 흰코뿔소 뿔 돌진 준비!'
          : speciesId === 'african_elephant'
          ? '⚠️ 아프리카코끼리 대지 짓밟기 돌진 준비!'
          : speciesId === 'walrus_arctic'
          ? '⚠️ 바다코끼리 상아 빙하 박치기 준비!'
          : speciesId === 'elephant_seal'
          ? '⚠️ 남방코끼리물범 거대 빙하 몸통 돌진 준비!'
          : speciesId === 'basking_shark' || speciesId === 'megamouth_shark'
          ? '⚠️ 초대형 여과상어 거대 입 파동 돌진 준비!'
          : speciesId === 'sperm_whale'
          ? '⚠️ 향유고래 심해 초음파 충격 & 거대 두부 돌진 준비!'
          : '⚠️ 거대 고래 몸통 박치기 준비!',
      attackLabelKo:
        speciesId === 'white_rhino'
          ? '🦏 흰코뿔소 괴력 뿔 박치기!'
          : speciesId === 'african_elephant'
          ? '🐘 아프리카코끼리 상아 괴력 돌진!'
          : speciesId === 'walrus_arctic'
          ? '🦭 바다코끼리 쌍상아 빙하 박치기!'
          : speciesId === 'elephant_seal'
          ? '🦭 남방코끼리물범 4톤 거구 박치기!'
          : speciesId === 'basking_shark' || speciesId === 'megamouth_shark'
          ? '🦈 초대형 심해상어 거대 체구 파동 돌진!'
          : speciesId === 'sperm_whale'
          ? '🐋 향유고래 초음파 박치기 돌진!'
          : '🐋 거대 고래 몸통 박치기!',
      radialSpikeCount: 0,
      spawnsInkCloud: false,
      knockbackForce: 360,
      lungeSpeedMultiplier: 2.55,
    };
  }

  if (
    speciesId.includes('shark') ||
    speciesId === 'barracuda' ||
    speciesId === 'swordfish' ||
    speciesId === 'miami_sailfish' ||
    speciesId === 'blue_marlin' ||
    speciesId === 'moray_eel' ||
    speciesId === 'ribbon_eel' ||
    speciesId === 'frogfish_angler' ||
    speciesId === 'anglerfish' ||
    speciesId === 'american_lobster' ||
    speciesId === 'japanese_spider_crab' ||
    speciesId === 'mantis_shrimp' ||
    speciesId === 'megalodon' ||
    speciesId === 'mosasaurus' ||
    speciesId === 'african_lion' ||
    speciesId === 'baekdusan_tiger' ||
    speciesId === 'hallasan_boar' ||
    speciesId === 'spotted_cheetah' ||
    speciesId === 'egyptian_cobra' ||
    speciesId === 'polar_bear' ||
    speciesId === 'antarctic_leopard_seal' ||
    speciesId === 'golden_eagle' ||
    speciesId === 'peregrine_falcon' ||
    speciesId === 'condor_vulture' ||
    speciesId === 'alien_abyss_leviathan' ||
    speciesId === 'alien_crawler_beast' ||
    speciesId === 'alien_void_phoenix' ||
    speciesId === 'abyssal_gulper_eel' ||
    speciesId === 'dunkleosteus_monster' ||
    speciesId === 'fangtooth_viperfish'
  ) {
    const isLethal =
      speciesId === 'reef_shark' ||
      speciesId === 'great_white_shark' ||
      speciesId === 'tiger_shark' ||
      speciesId === 'oceanic_whitetip_shark' ||
      speciesId === 'mako_shark' ||
      speciesId === 'frilled_shark' ||
      speciesId === 'goblin_shark' ||
      speciesId === 'thresher_long_shark' ||
      speciesId === 'megalodon' ||
      speciesId === 'mosasaurus' ||
      speciesId === 'african_lion' ||
      speciesId === 'baekdusan_tiger' ||
      speciesId === 'spotted_cheetah' ||
      speciesId === 'egyptian_cobra' ||
      speciesId === 'polar_bear' ||
      speciesId === 'antarctic_leopard_seal' ||
      speciesId === 'golden_eagle' ||
      speciesId === 'alien_abyss_leviathan' ||
      speciesId === 'alien_crawler_beast' ||
      speciesId === 'alien_void_phoenix';
    return {
      kind: 'shark_jaw_bite',
      windupLabelKo:
        speciesId === 'alien_abyss_leviathan'
          ? '☠️ 외계 심해 레비아탄 아공간 포식 조준!'
          : speciesId === 'alien_crawler_beast'
          ? '☠️ 외계 크롤러 괴수 집게발 급습 조준!'
          : speciesId === 'alien_void_phoenix'
          ? '☠️ 외계 성운 불사조 초신성 급강하 조준!'
          : speciesId === 'antarctic_leopard_seal'
          ? '☠️ 남극 표범물범 빙하 송곳니 급습 조준!'
          : speciesId === 'baekdusan_tiger'
          ? '☠️ 설산 호랑이 산군의 포효 & 급습 조준!'
          : speciesId === 'hallasan_boar'
          ? '⚠️ 산악 흑멧돼지 어금니 저돌 돌진 준비!'
          : speciesId === 'african_lion'
          ? '☠️ 사자 제왕의 포효 & 덮치기 조준!'
          : speciesId === 'spotted_cheetah'
          ? '☠️ 치타 초고속 질주 급습 조준!'
          : speciesId === 'egyptian_cobra'
          ? '☠️ 이집트코브라 맹독 송곳니 조준!'
          : speciesId === 'polar_bear'
          ? '☠️ 북극곰 설원 맹수 덮치기 조준!'
          : speciesId === 'golden_eagle' ||
            speciesId === 'peregrine_falcon' ||
            speciesId === 'condor_vulture'
          ? '⚠️ 맹금류 상공 급강하 발톱 조준!'
          : speciesId === 'blue_marlin'
          ? '🗡️ 청새치 초고속 코발트 창찌르기 조준!'
          : speciesId === 'frilled_shark'
          ? '☠️ 주름상어 태고의 삼지창 송곳니 돌진 조준!'
          : speciesId === 'mako_shark'
          ? '☠️ 청상아리 시속 70km 어뢰 돌진 조준!'
          : speciesId === 'moray_eel' || speciesId === 'ribbon_eel'
          ? '⚠️ 곰치 이중턱 매복 급습 조준!'
          : speciesId === 'frogfish_angler'
          ? '⚠️ 씬벵이 초고속 진공 흡입 매복!'
          : speciesId === 'anglerfish'
          ? '⚠️ 심해 초롱아귀 발광 미끼 유인 & 포식!'
          : speciesId === 'mantis_shrimp'
          ? '⚠️ 공작 갯가재 음속 펀치 충전 중!'
          : speciesId === 'american_lobster' || speciesId === 'japanese_spider_crab'
          ? '⚠️ 초대형 갑각류 대왕 집게발 강타 준비!'
          : speciesId === 'mosasaurus'
          ? '☠️ 고대공룡 치명적 아가미 포효!'
          : speciesId === 'megalodon'
          ? '☠️ 메갈로돈 치명적 심해 아귀 조준!'
          : speciesId === 'goblin_shark'
          ? '☠️ 마귀상어 투사턱(슬링샷 턱) 돌출 조준!'
          : speciesId === 'thresher_long_shark'
          ? '☠️ 긴상어 초장거리 채찍꼬리 후려치기 조준!'
          : isLethal
          ? '☠️ 치명적 상어 급습 조준!'
          : '⚠️ 상어 베어물기 조준!',
      attackLabelKo:
        speciesId === 'alien_abyss_leviathan'
          ? '👾 외계 레비아탄 심연의 플라즈마 아귀 포식!'
          : speciesId === 'alien_crawler_beast'
          ? '👾 외계 크롤러 괴수 중력파 집게 강타!'
          : speciesId === 'alien_void_phoenix'
          ? '🐦‍🔥 외계 성운 불사조 성운 화염 급강하!'
          : speciesId === 'antarctic_leopard_seal'
          ? '🦭 남극 표범물범 맹렬한 송곳니 급습!'
          : speciesId === 'baekdusan_tiger'
          ? '🐯 설산 호랑이 맹렬한 앞발·송곳니 덮치기!'
          : speciesId === 'hallasan_boar'
          ? '🐗 산악 흑멧돼지 맹렬한 어금니 박치기!'
          : speciesId === 'african_lion'
          ? '🦁 사자 맹렬한 발톱·송곳니 덮치기!'
          : speciesId === 'spotted_cheetah'
          ? '🐆 치타 초고속 급습 물어뜯기!'
          : speciesId === 'egyptian_cobra'
          ? '🐍 이집트코브라 치명적 독니 급습!'
          : speciesId === 'polar_bear'
          ? '🐻‍❄️ 북극곰 괴력 앞발 후려치기!'
          : speciesId === 'golden_eagle' ||
            speciesId === 'peregrine_falcon' ||
            speciesId === 'condor_vulture'
          ? '🦅 맹금류 초고속 급강하 발톱 타격!'
          : speciesId === 'blue_marlin' || speciesId === 'swordfish' || speciesId === 'miami_sailfish'
          ? '🗡️ 새치 초고속 창주둥이 찌르기!'
          : speciesId === 'frilled_shark'
          ? '🦈 주름상어 태고의 300개 송곳니 덮치기!'
          : speciesId === 'mako_shark'
          ? '🦈 청상아리 초고속 어뢰 베어물기!'
          : speciesId === 'moray_eel' || speciesId === 'ribbon_eel'
          ? '🐍 곰치 이중턱 번개 물어뜯기!'
          : speciesId === 'frogfish_angler'
          ? '🎣 씬벵이 0.006초 진공 포식!'
          : speciesId === 'anglerfish'
          ? '🏮 심해 초롱아귀 바늘 송곳니 포식!'
          : speciesId === 'mantis_shrimp'
          ? '🥊 공작 갯가재 충격파 음속 펀치!'
          : speciesId === 'american_lobster' || speciesId === 'japanese_spider_crab'
          ? '🦀 대왕 집게발 분쇄 강타!'
          : speciesId === 'mosasaurus'
          ? '🦖 바다고대공룡 치명적 파쇄 물어뜯기!'
          : speciesId === 'megalodon'
          ? '🦈 메갈로돈 태고의 치명적 베어물기!'
          : speciesId === 'goblin_shark'
          ? '🦈 마귀상어 초고속 투사턱 물어뜯기!'
          : speciesId === 'thresher_long_shark'
          ? '🦈 긴상어 채찍꼬리 강타 & 베어물기!'
          : '🦈 맹렬한 이빨 베어물기!',
      radialSpikeCount: 0,
      spawnsInkCloud: false,
      knockbackForce: isLethal ? 360 : 275,
      lungeSpeedMultiplier: isLethal ? 3.1 : 2.75,
    };
  }

  if (
    speciesId === 'stingray' ||
    speciesId === 'spotted_eagle_ray' ||
    speciesId === 'torpedo_electric_ray' ||
    speciesId === 'sea_urchin_jelly' ||
    speciesId === 'moon_jellyfish_real' ||
    speciesId === 'man_o_war_jelly' ||
    speciesId === 'blue_ringed_octopus' ||
    speciesId === 'blue_glaucus_slug' ||
    speciesId === 'alien_plasma_jelly' ||
    speciesId === 'mars_alien' ||
    speciesId === 'red_king_crab'
  ) {
    return {
      kind: 'electric_venom_pulse',
      windupLabelKo:
        speciesId === 'mars_alien' || speciesId === 'alien_plasma_jelly'
          ? '⚠️ 외계 플라즈마 파동 충전!'
          : speciesId === 'torpedo_electric_ray'
          ? '⚡ 전기가오리 고전압 생체전류 충전!'
          : speciesId === 'man_o_war_jelly'
          ? '⚠️ 고깔해파리 맹독 촉수 그물 전개!'
          : speciesId === 'blue_ringed_octopus'
          ? '⚠️ 파란고리문어 네온 경고 고리 점멸!'
          : '⚠️ 독침·전격 방전 준비!',
      attackLabelKo:
        speciesId === 'mars_alien' || speciesId === 'alien_plasma_jelly'
          ? '👽 외계 코스믹 플라즈마 방출!'
          : speciesId === 'torpedo_electric_ray'
          ? '⚡ 전기가오리 220V 생체 전격 방출!'
          : speciesId === 'man_o_war_jelly'
          ? '🪼 고깔해파리 전기빛 자포 촉수 방출!'
          : speciesId === 'blue_ringed_octopus'
          ? '🐙 파란고리문어 맹독 네온 파동!'
          : '⚡ 생체 독침 파동 방출!',
      radialSpikeCount: 0,
      spawnsInkCloud: false,
      knockbackForce: 200,
      lungeSpeedMultiplier: 1.25,
    };
  }

  return {
    kind: 'none',
    windupLabelKo: '',
    attackLabelKo: '',
    radialSpikeCount: 0,
    spawnsInkCloud: false,
    knockbackForce: 0,
    lungeSpeedMultiplier: 1.0,
  };
}

export const AUTO_HUNT_IDLE_THRESHOLD_SEC = 10.0;

/**
 * Tracks player input inactivity and activates Auto-Hunt Mode after 10 seconds of no manual input.
 * Immediately cancels Auto-Hunt Mode (`active: false`, `idleSeconds: 0`) the instant the player moves.
 */
export function stepAutoHuntState(params: {
  prevIdleSeconds: number;
  prevActive: boolean;
  hasPlayerMovementInput: boolean;
  dt: number;
  keepActiveOnMove?: boolean;
}): {
  idleSeconds: number;
  active: boolean;
  justActivated: boolean;
  justCancelled: boolean;
} {
  const {
    prevIdleSeconds,
    prevActive,
    hasPlayerMovementInput,
    dt,
    keepActiveOnMove = false,
  } = params;
  if (hasPlayerMovementInput) {
    if (keepActiveOnMove && prevActive) {
      return {
        idleSeconds: prevIdleSeconds,
        active: true,
        justActivated: false,
        justCancelled: false,
      };
    }
    return {
      idleSeconds: 0,
      active: false,
      justActivated: false,
      justCancelled: prevActive,
    };
  }

  const nextIdle = prevIdleSeconds + Math.max(0, dt);
  const nextActive = prevActive || nextIdle >= AUTO_HUNT_IDLE_THRESHOLD_SEC;
  return {
    idleSeconds: nextIdle,
    active: nextActive,
    justActivated: !prevActive && nextActive,
    justCancelled: false,
  };
}

export type AggressionCategory = 'passive_defense' | 'aggressive' | 'lethal_apex';

export interface SpeciesAggressionProfile {
  category: AggressionCategory;
  attacksUnprovoked: boolean;
  retaliatesWhenHit: boolean;
  aggroRangePx: number;
  cooldownSec: number;
  isLethalApex: boolean;
  dangerBadgeKo: string | null;
}

/**
 * Classifies marine species into:
 * 1. 'passive_defense' (Default majority of sea life): Never attacks first! Peaceful patrol/evasion,
 *    and only triggers passive self-defense if hit by the diver's weapon or bumped directly.
 * 2. 'aggressive' (Pufferfish, Sawshark, Hammerhead Shark, Barracuda, Orca): Territorial predators
 *    that attack when approached closely.
 * 3. 'lethal_apex' (Shortfin Mako / 청상아리, Great White / 백상아리, Megalodon / 메갈로돈, Mosasaurus / 바다고대공룡):
 *    Deadly apex predators with long aggro range, fast lunges, and massive oxygen damage.
 */
export function getSpeciesAggressionProfile(speciesId: string): SpeciesAggressionProfile {
  if (
    speciesId === 'reef_shark' ||
    speciesId === 'great_white_shark' ||
    speciesId === 'goblin_shark' ||
    speciesId === 'thresher_long_shark' ||
    speciesId === 'kraken_octopus_monster' ||
    speciesId === 'megalodon' ||
    speciesId === 'mosasaurus' ||
    speciesId === 'african_lion' ||
    speciesId === 'baekdusan_tiger' ||
    speciesId === 'spotted_cheetah' ||
    speciesId === 'egyptian_cobra' ||
    speciesId === 'polar_bear' ||
    speciesId === 'antarctic_leopard_seal' ||
    speciesId === 'golden_eagle' ||
    speciesId === 'alien_abyss_leviathan' ||
    speciesId === 'alien_crawler_beast' ||
    speciesId === 'alien_void_phoenix'
  ) {
    return {
      category: 'lethal_apex',
      attacksUnprovoked: true,
      retaliatesWhenHit: true,
      aggroRangePx: 305,
      cooldownSec: 2.1,
      isLethalApex: true,
      dangerBadgeKo: '☠️ 치명적 위험',
    };
  }

  if (
    speciesId === 'pufferfish' ||
    speciesId === 'sawshark' ||
    speciesId === 'hammerhead_shark' ||
    speciesId === 'barracuda' ||
    speciesId === 'orca_whale' ||
    speciesId === 'white_rhino' ||
    speciesId === 'hallasan_boar' ||
    speciesId === 'african_elephant' ||
    speciesId === 'emperor_scorpion' ||
    speciesId === 'peregrine_falcon' ||
    speciesId === 'condor_vulture' ||
    speciesId === 'swordfish' ||
    speciesId === 'miami_sailfish' ||
    speciesId === 'sperm_whale' ||
    speciesId === 'red_king_crab' ||
    speciesId === 'alien_plasma_jelly' ||
    speciesId === 'mars_alien' ||
    speciesId === 'abyssal_gulper_eel' ||
    speciesId === 'dunkleosteus_monster' ||
    speciesId === 'fangtooth_viperfish' ||
    speciesId === 'volcanic_hydra_fish' ||
    speciesId === 'vampire_phantom_squid'
  ) {
    return {
      category: 'aggressive',
      attacksUnprovoked: true,
      retaliatesWhenHit: true,
      aggroRangePx: speciesId === 'pufferfish' ? 145 : 220,
      cooldownSec: 3.1,
      isLethalApex: false,
      dangerBadgeKo: '⚡ 선공 주의',
    };
  }

  // Gentle filter whales, squids, rays, jellyfish, lionfish, and herbivores use passive self-defense only!
  const hasDefensiveCounter =
    speciesId === 'reef_squid' ||
    speciesId === 'giant_squid' ||
    speciesId === 'giant_octopus' ||
    speciesId === 'stingray' ||
    speciesId === 'sea_urchin_jelly' ||
    speciesId === 'sea_angel_clione' ||
    speciesId === 'lionfish' ||
    speciesId === 'narwhal_whale' ||
    speciesId === 'whale_shark' ||
    speciesId === 'humpback_whale' ||
    speciesId === 'gray_whale' ||
    speciesId === 'bowhead_whale' ||
    speciesId === 'blue_whale' ||
    speciesId === 'minke_whale' ||
    speciesId === 'mars_alien';

  return {
    category: 'passive_defense',
    attacksUnprovoked: false,
    retaliatesWhenHit: hasDefensiveCounter,
    aggroRangePx: 0,
    cooldownSec: 4.2,
    isLethalApex: false,
    dangerBadgeKo: null,
  };
}

export type SeabedForageKind =
  | 'giant_clam'       // 대왕조개 (채집 시 관자 획득 + 확률적 영롱한 흑진주/황금진주 대박 발견!)
  | 'spiny_urchin'     // 해저 가시성게 (채집 시 해녀 자연산 황금성게 표본 + 골드 획득)
  | 'ancient_shipwreck'// 침몰 고대 난파선 (탐사 시 금화 보물상자 + 산소 & 특수탄약 보급)
  | 'cultural_relic';  // 해저 문화재 (고려청자 매병 · 금동향로 · 신안 해저 보물 발굴)

export interface ForageHarvestOutcome {
  kind: SeabedForageKind;
  titleKo: string;
  descriptionKo: string;
  goldEarned: number;
  pearlDiscovered: boolean;
  speciesRewardId: string | null;
  oxygenBonus: number;
  ammoBonus: number;
  relicNameKo: string | null;
  respawnSec: number;
}

export const CULTURAL_RELIC_NAMES: readonly string[] = [
  '고려청자 상감운학문 매병',
  '신안 해저 금동용두보검',
  '고대 해상왕국 황금 인장',
  '청자 참외모양 정병',
  '신라 금동 해룡 향로',
  '조선 백자 청화운룡문 항아리',
];

/**
 * Resolves a Haenyeo seabed foraging or marine archaeology interaction:
 * - 'giant_clam': Always grants 'giant_clam_meat' marine specimen (+45G); if rngValue < 0.42 (42% chance),
 *   discovers a luminous natural pearl ('pearlDiscovered: true', +160G extra)!
 * - 'spiny_urchin': Grants 'golden_sea_urchin' marine specimen (+65G).
 * - 'ancient_shipwreck': Explores a sunken wooden galleon/merchant ship (+220G + depthBonus, +35 O2, +2 special ammo).
 * - 'cultural_relic': Excavates a national-treasure seabed cultural artifact (+280G + depthBonus).
 */
export function resolveForageHarvest(params: {
  kind: SeabedForageKind;
  depthMeters: number;
  rngValue: number;
  relicIndex?: number;
}): ForageHarvestOutcome {
  const { kind, depthMeters, rngValue, relicIndex = 0 } = params;
  const clampedRng = Math.max(0, Math.min(0.9999, rngValue));
  const depthBonus = Math.round(Math.max(0, depthMeters) * 0.45);

  if (kind === 'giant_clam') {
    const pearlDiscovered = clampedRng < 0.42;
    const goldEarned = (pearlDiscovered ? 205 : 45) + Math.round(depthBonus * 0.5);
    return {
      kind,
      titleKo: pearlDiscovered
        ? '🦪✨ 대왕조개 속 영롱한 천연 흑진주 발견!'
        : '🦪 해녀 대왕조개 채집 성공!',
      descriptionKo: pearlDiscovered
        ? `대왕조개 희귀 표본 채집 + 천연 오로라 흑진주 대박 발견! (+${goldEarned}G)`
        : `대왕조개 자연 표본 1점 채집 완료! (+${goldEarned}G)`,
      goldEarned,
      pearlDiscovered,
      speciesRewardId: 'giant_clam_meat',
      oxygenBonus: 10,
      ammoBonus: 0,
      relicNameKo: null,
      respawnSec: 11.0,
    };
  }

  if (kind === 'spiny_urchin') {
    const goldEarned = 65 + Math.round(depthBonus * 0.6);
    return {
      kind,
      titleKo: '🟣 해녀 자연산 황금성게 채집!',
      descriptionKo: `가시 암초 사이에서 자연산 황금성게 표본 채집 완료! (+${goldEarned}G)`,
      goldEarned,
      pearlDiscovered: false,
      speciesRewardId: 'golden_sea_urchin',
      oxygenBonus: 8,
      ammoBonus: 0,
      relicNameKo: null,
      respawnSec: 12.0,
    };
  }

  if (kind === 'ancient_shipwreck') {
    const goldEarned = 220 + depthBonus;
    return {
      kind,
      titleKo: '🚢 침몰 난파선 선실 보물 수색 완료!',
      descriptionKo: `고대 난파선 선체 내부에서 금화 상자(+${goldEarned}G), 비상 산소(+35 O2), 특수 탄약(+2)을 인양했습니다!`,
      goldEarned,
      pearlDiscovered: false,
      speciesRewardId: null,
      oxygenBonus: 35,
      ammoBonus: 2,
      relicNameKo: null,
      respawnSec: 22.0,
    };
  }

  const relicNameKo =
    CULTURAL_RELIC_NAMES[Math.abs(relicIndex) % CULTURAL_RELIC_NAMES.length];
  const goldEarned = 280 + depthBonus;
  return {
    kind: 'cultural_relic',
    titleKo: `🏺 국가유산 해저 문화재 발굴! [${relicNameKo}]`,
    descriptionKo: `해저 지형 퇴적층에서 진귀한 문화재 '${relicNameKo}' 인양! 문화재 감정 보상 +${goldEarned}G 획득!`,
    goldEarned,
    pearlDiscovered: false,
    speciesRewardId: null,
    oxygenBonus: 18,
    ammoBonus: 1,
    relicNameKo,
    respawnSec: 18.0,
  };
}

export type Creature3DArchetype =
  | 'jellyfish'
  | 'squid'
  | 'manta_ray'
  | 'sea_turtle'
  | 'puffer'
  | 'shark'
  | 'whale'
  | 'mosasaurus'
  | 'seahorse'
  | 'octopus'
  | 'crab'
  | 'polar_bear'
  | 'penguin'
  | 'reef_fish';

/**
 * Maps a marine species ID to its distinct 3D anatomical archetype for the Three.js 1st-Person POV.
 */
export function getCreature3DArchetype(
  speciesId: string | null | undefined
): Creature3DArchetype {
  if (!speciesId) return 'manta_ray';
  if (speciesId === 'polar_bear') return 'polar_bear';
  if (speciesId === 'emperor_penguin') return 'penguin';
  if (speciesId === 'mosasaurus') return 'mosasaurus';
  if (speciesId === 'golden_seahorse') return 'seahorse';
  if (speciesId === 'giant_octopus' || speciesId === 'kraken_octopus_monster') return 'octopus';
  if (speciesId === 'red_king_crab') return 'crab';
  if (speciesId === 'sea_urchin_jelly') return 'jellyfish';
  if (speciesId === 'reef_squid' || speciesId === 'giant_squid') return 'squid';
  if (speciesId === 'manta_ray' || speciesId === 'stingray') return 'manta_ray';
  if (speciesId === 'sea_turtle') return 'sea_turtle';
  if (
    speciesId === 'pufferfish' ||
    speciesId === 'lionfish' ||
    speciesId === 'golden_sea_urchin' ||
    speciesId === 'sunfish_mola'
  ) {
    return 'puffer';
  }
  if (
    speciesId === 'orca_whale' ||
    speciesId === 'humpback_whale' ||
    speciesId === 'narwhal_whale' ||
    speciesId === 'beluga_whale' ||
    speciesId === 'sperm_whale' ||
    speciesId === 'gray_whale' ||
    speciesId === 'bowhead_whale' ||
    speciesId === 'blue_whale' ||
    speciesId === 'minke_whale' ||
    speciesId === 'spinner_dolphin' ||
    speciesId === 'whale_shark'
  ) {
    return 'whale';
  }
  if (
    speciesId === 'hammerhead_shark' ||
    speciesId === 'sawshark' ||
    speciesId === 'reef_shark' ||
    speciesId === 'great_white_shark' ||
    speciesId === 'goblin_shark' ||
    speciesId === 'thresher_long_shark' ||
    speciesId === 'miami_sailfish' ||
    speciesId === 'swordfish' ||
    speciesId === 'giant_oarfish' ||
    speciesId === 'megalodon' ||
    speciesId === 'barracuda'
  ) {
    return 'shark';
  }
  return 'reef_fish';
}

export type DepthZone3D = 'shallow_reef' | 'twilight_canyon' | 'abyssal_trench';

export interface DepthZone3DProfile {
  zone: DepthZone3D;
  zoneNameKo: string;
  depthRangeLabel: string;
  ecosystemLabelKo: string;
  heroCycleArchetypes: Creature3DArchetype[];
  visibleActorIds: string[];
  visibleLandmarkIds: string[];
  sunbeamOpacity: number;
  ambientIntensity: number;
  waterHue: number;
  waterSaturation: number;
  waterLightness: number;
  fogDensity: number;
}

/**
 * Differentiates 3D ocean atmosphere, swimming creatures, and seabed landmarks by depth
 * so shallow, twilight canyon, and deep abyssal trench zones each showcase distinct marine life.
 */
export function getDepthZone3DProfile(depthMeters: number): DepthZone3DProfile {
  const d = Math.max(0, depthMeters);
  if (d < 50) {
    return {
      zone: 'shallow_reef',
      zoneNameKo: '표층 산호초 해역',
      depthRangeLabel: '0~49m',
      ecosystemLabelKo: '해파리 · 바다거북 · 황금해마 · 가시복어 · 대왕조개',
      heroCycleArchetypes: ['sea_turtle', 'jellyfish', 'puffer', 'reef_fish'],
      visibleActorIds: [
        'box_jellyfish',
        'rose_jellyfish',
        'green_turtle',
        'spiny_puffer',
        'shallow_reef_fish',
      ],
      visibleLandmarkIds: ['seahorse', 'shallow_clams'],
      sunbeamOpacity: 0.085,
      ambientIntensity: 1.55,
      waterHue: 0.54,
      waterSaturation: 0.82,
      waterLightness: 0.24,
      fogDensity: 0.013,
    };
  }

  if (d < 115) {
    return {
      zone: 'twilight_canyon',
      zoneNameKo: '중층 수중협곡 해역',
      depthRangeLabel: '50~114m',
      ecosystemLabelKo: '긴상어 · 대왕문어괴물 · 만타가오리 · 대왕문어 · 귀상어 · 마귀상어',
      heroCycleArchetypes: ['manta_ray', 'shark', 'octopus', 'squid', 'sea_turtle'],
      visibleActorIds: [
        'manta_ray',
        'spotted_stingray',
        'hammerhead_shark',
        'mako_shark',
        'thresher_long_shark_actor',
        'kraken_octopus_boss',
        'canyon_squid',
      ],
      visibleLandmarkIds: ['octopus', 'king_crab', 'mid_celadon_clams'],
      sunbeamOpacity: 0.038,
      ambientIntensity: 1.15,
      waterHue: 0.58,
      waterSaturation: 0.78,
      waterLightness: 0.14,
      fogDensity: 0.018,
    };
  }

  return {
    zone: 'abyssal_trench',
    zoneNameKo: '심해 고대해구 해역',
    depthRangeLabel: '115m+',
    ecosystemLabelKo: '대왕문어괴물 · 긴상어 · 모사사우루스 · 메갈로돈 · 마귀상어 · 백상아리',
    heroCycleArchetypes: ['mosasaurus', 'octopus', 'shark', 'whale', 'squid'],
    visibleActorIds: [
      'mosasaurus_boss',
      'megalodon_apex',
      'goblin_shark_apex',
      'thresher_long_shark_actor',
      'kraken_octopus_boss',
      'great_white_apex',
      'orca_narwhal_whale',
      'abyssal_giant_squid',
    ],
    visibleLandmarkIds: ['shipwreck', 'deep_abyssal_relics'],
    sunbeamOpacity: 0.01,
    ambientIntensity: 0.85,
    waterHue: 0.62,
    waterSaturation: 0.84,
    waterLightness: 0.07,
    fogDensity: 0.023,
  };
}

export interface UnifiedDiveMovementParams {
  keyLeft: boolean;
  keyRight: boolean;
  keyUp: boolean;
  keyDown: boolean;
  stickMoveX: number;
  stickMoveY: number;
  touch3DMoveX?: number;
  touch3DMoveY?: number;
}

export interface UnifiedDiveMovementResult {
  inputX: number; // -1 (Left) .. +1 (Right): Lateral movement (좌우 이동)
  inputY: number; // -1 (Up/Shallower) .. +1 (Down/Deeper): Vertical depth movement (상하 수심 이동)
  magnitude: number;
  hasManualInput: boolean;
}

/**
 * Unifies 2D and 3D directional input:
 * - Left / Right keys (ArrowLeft/KeyA, ArrowRight/KeyD), virtual stick X, and 3D touch X control lateral movement (`inputX`).
 * - Up / Down keys (ArrowUp/KeyW, ArrowDown/KeyS), virtual stick Y, and 3D touch Y control vertical depth movement (`inputY`).
 */
export function computeUnifiedDiveMovement(
  params: UnifiedDiveMovementParams
): UnifiedDiveMovementResult {
  let rawX = params.stickMoveX + (params.touch3DMoveX ?? 0);
  let rawY = params.stickMoveY + (params.touch3DMoveY ?? 0);

  if (params.keyLeft) rawX -= 1;
  if (params.keyRight) rawX += 1;
  if (params.keyUp) rawY -= 1;
  if (params.keyDown) rawY += 1;

  let mag = Math.hypot(rawX, rawY);
  if (mag > 1) {
    rawX /= mag;
    rawY /= mag;
    mag = 1;
  }

  return {
    inputX: rawX,
    inputY: rawY,
    magnitude: mag,
    hasManualInput: mag > 0.06,
  };
}

export interface SyncedFish3D {
  uid: number;
  speciesId: string;
  nameKo: string;
  archetype: Creature3DArchetype;
  primaryColor: string;
  secondaryColor: string;
  radius: number;
  relX: number; // f.x - diver.x in 2D world pixels (- = Left, + = Right)
  relY: number; // f.y - diver.y in 2D world pixels (- = Above/Shallower, + = Below/Deeper)
  facing: 1 | -1;
  hp?: number;
  maxHp?: number;
  hitFlash?: boolean;
  isFlashing?: boolean;
  aiState?: string;
  isTarget?: boolean;
}

export interface SyncedForageNode3D {
  uid: number;
  kind: SeabedForageKind;
  relX: number; // fn.x - diver.x in 2D world pixels
  relY: number; // fn.y - diver.y in 2D world pixels
}

export interface Projected3DCoords {
  x: number;
  y: number;
  z: number;
  sceneX: number;
  sceneY: number;
  sceneZ: number;
}

/**
 * Projects a 2D relative offset `(relX, relY)` from the diver into 3D camera frustum coordinates
 * so that 2D and 3D screens stay 100% synchronized in position, depth, and relative direction.
 * - `relX < 0` (Left in 2D) -> `x < 0` (Left in 3D)
 * - `relX > 0` (Right in 2D) -> `x > 0` (Right in 3D)
 * - `relY < 0` (Above/Shallower in 2D) -> `y > 3.8` (Upper in 3D)
 * - `relY > 0` (Below/Deeper in 2D) -> `y < 3.8` (Lower in 3D)
 */
export function project2DWorldTo3DScene(relX: number, relY: number): Projected3DCoords {
  const x = Math.max(-6.8, Math.min(6.8, relX / 42));
  const y = Math.max(0.6, Math.min(7.4, 3.8 - relY / 48));
  const dist2D = Math.hypot(relX, relY);
  const z = Math.max(-3.8, Math.min(4.8, 4.8 - dist2D / 75));
  return { x, y, z, sceneX: x, sceneY: y, sceneZ: z };
}

export interface Ocean3DVerticalLayout {
  surfaceVisible: boolean;
  surfaceY: number;
  boatVisible: boolean;
  forageTerracesVisible: boolean;
  seabedFloorVisible: boolean;
  seabedFloorY: number;
  kelpVisible: boolean;
}

/**
 * Computes the vertical 3D environment layout by depth (`depthMeters`) so that:
 * - At 0m ~ 5m (surface): The ocean floor and benthic shelves are NEVER visible (`seabedFloorVisible = false`,
 *   `forageTerracesVisible = false`). Instead, the shimmering water surface and dive boat hull/ladder are visible overhead
 *   with deep open blue water below.
 * - At 6m ~ 54m (shallow/upper reef): Individual 2D-synced floating coral/rock terraces (`forageTerracesVisible = true`)
 *   appear at their relative 2D positions in open water, while the continuous ocean floor remains hidden (`seabedFloorVisible = false`).
 * - At 55m+ (twilight canyon & abyssal trench): The deep seabed floor gradually rises from y = -14.0 up to y = -1.8.
 */
export function compute3DOceanVerticalLayout(depthMeters: number): Ocean3DVerticalLayout {
  const d = Math.max(0, depthMeters);
  const surfaceVisible = d <= 24;
  const surfaceY = 4.5 + d * 0.36;
  const boatVisible = d <= 16;
  const forageTerracesVisible = d >= 6;
  const seabedFloorVisible = d >= 55;
  const floorProgress = Math.min(1, Math.max(0, (d - 55) / 65));
  const seabedFloorY = seabedFloorVisible ? -14.0 + floorProgress * 12.2 : -50.0;
  const kelpVisible = d >= 14 && d < 115;

  return {
    surfaceVisible,
    surfaceY,
    boatVisible,
    forageTerracesVisible,
    seabedFloorVisible,
    seabedFloorY,
    kelpVisible,
  };
}

export interface FpsLookAngles {
  yaw: number;   // Horizontal look angle in radians (-PI .. +PI, 0 = straight ahead -Z)
  pitch: number; // Vertical look angle in radians (clamped to [-MAX_PITCH, +MAX_PITCH], + = look up, - = look down)
}

export const FPS_MAX_PITCH_RAD = 1.22; // ~70 degrees up/down clamp

/**
 * Updates and clamps 1st-person FPS camera Yaw (360° horizontal look) and Pitch (±70° vertical look)
 * from mouse look or mobile touch-drag deltas.
 */
export function clampFpsLookAngles(
  currentYaw: number,
  currentPitch: number,
  deltaYaw: number,
  deltaPitch: number
): FpsLookAngles {
  let nextYaw = currentYaw + deltaYaw;
  // Normalize yaw into [-PI, PI]
  while (nextYaw > Math.PI) nextYaw -= Math.PI * 2;
  while (nextYaw < -Math.PI) nextYaw += Math.PI * 2;

  const nextPitch = Math.max(
    -FPS_MAX_PITCH_RAD,
    Math.min(FPS_MAX_PITCH_RAD, currentPitch + deltaPitch)
  );

  return {
    yaw: nextYaw,
    pitch: nextPitch,
  };
}

export interface Fps3DMovementParams {
  forwardInput: number;       // +1 = W / Up / Stick Up (Forward), -1 = S / Down / Stick Down (Backward)
  strafeInput: number;        // +1 = D / Right / Stick Right (Strafe Right), -1 = A / Left / Stick Left (Strafe Left)
  verticalClimbInput: number; // -1 = Ascend (Shallower), +1 = Descend (Deeper) from dedicated vertical buttons
  yaw: number;                // FPS camera yaw in radians
  pitch: number;              // FPS camera pitch in radians (+ = looking up, - = looking down)
}

export interface Fps3DMovementResult {
  inputX: number;         // Synchronized 2D/3D horizontal velocity factor (-1 .. +1)
  inputY: number;         // Synchronized 2D/3D vertical depth velocity factor (-1 = shallower, +1 = deeper)
  forward3DDelta: number; // Forward displacement along camera look vector in 3D space
  strafe3DDelta: number;  // Lateral strafe displacement in 3D space
  magnitude: number;
  hasManualInput: boolean;
}

/**
 * Computes FPS-style 3D movement for both PC (WASD + Mouse Look) and Mobile (Left Stick + Touch Look):
 * - Strafing (`A`/`D` or Left Stick X) moves Left/Right perpendicular to the camera heading.
 * - Moving Forward/Backward (`W`/`S` or Left Stick Y) moves strictly along the 3D camera's look vector:
 *   - When looking level (`|pitch| <= 0.04`), pressing `W`/`S` moves purely forward/backward at the current depth (`inputY = 0`).
 *   - When looking DOWN with the mouse (`pitch < -0.04`) and pressing `W` (`forwardInput > 0`), the diver swims downward (`inputY > 0`, deeper).
 *   - When looking UP with the mouse (`pitch > +0.04`) and pressing `W` (`forwardInput > 0`), the diver swims upward (`inputY < 0`, shallower).
 */
export function computeFps3DMovementVector(
  params: Fps3DMovementParams
): Fps3DMovementResult {
  const { forwardInput, strafeInput, verticalClimbInput, yaw, pitch } = params;

  const cosPitch = Math.cos(pitch);
  // Horizontal world movement combines camera-relative strafe + forward heading projection
  const forwardHoriz = -Math.sin(yaw) * cosPitch * forwardInput;
  const strafeHoriz = Math.cos(yaw) * strafeInput;
  let rawX = strafeHoriz + forwardHoriz;

  // Vertical depth movement (+rawY = deeper, -rawY = shallower):
  // Strictly proportional to camera pitch (`-Math.sin(pitch) * forwardInput`) so W/S never changes depth when pitch is 0!
  const pitchDrivenDepth =
    Math.abs(pitch) > 0.04 ? -Math.sin(pitch) * forwardInput : 0;

  let rawY = pitchDrivenDepth + verticalClimbInput;

  rawX = Math.max(-1, Math.min(1, rawX));
  rawY = Math.max(-1, Math.min(1, rawY));

  const forward3DDelta = forwardInput * cosPitch;
  const strafe3DDelta = strafeInput;
  const mag = Math.min(
    1,
    Math.hypot(rawX, rawY, forward3DDelta, strafe3DDelta)
  );

  return {
    inputX: rawX,
    inputY: rawY,
    forward3DDelta,
    strafe3DDelta,
    magnitude: mag,
    hasManualInput:
      Math.hypot(forwardInput, strafeInput, verticalClimbInput) > 0.06,
  };
}

// ============================================================================
// WORLD OCEAN REGIONS & BOAT AUTO-BOARDING / LEFT-RIGHT VOYAGE SYSTEM
// (배 근처 자동 탑승 + 좌우 항해로 북극/남극/하와이/마이애미/에메랄드 해구 이동 및 지역별 동식물 생태계)
// ============================================================================

export type OceanRegionId =
  | 'arctic'
  | 'antarctic'
  | 'coral_trench'
  | 'hawaii'
  | 'miami'
  | 'south_africa'
  | 'north_africa'
  | 'space_base';

export interface OceanRegionProfile {
  id: OceanRegionId;
  nameKo: string;
  shortNameKo: string;
  subtitleKo: string;
  badgeEmoji: string;
  skyTopColor: string;
  waterTopColor: string;
  waterSurfaceColor: string;
  waterMidColor: string;
  waterDeepColor: string;
  kelpColor: string;
  kelpColors: string[];
  coralColors: string[];
  surfaceAnimalsKo: string[];
  floraDescriptionKo: string;
  featuredSpeciesIds: string[];
  boatZoneMinX: number;
  boatZoneMaxX: number;
  boatCenterX: number;
}

export const OCEAN_REGIONS: readonly OceanRegionProfile[] = [
  {
    id: 'arctic',
    nameKo: '북극 빙하해역 (Arctic)',
    shortNameKo: '북극',
    subtitleKo: '북극해고래 · 북극곰 · 벨루가 · 일각고래 · 귀신고래 · 향유고래',
    badgeEmoji: '🐻‍❄️',
    skyTopColor: '#a5f3fc',
    waterTopColor: '#06b6d4',
    waterSurfaceColor: '#06b6d4',
    waterMidColor: '#0e7490',
    waterDeepColor: '#083344',
    kelpColor: '#67e8f9',
    kelpColors: ['#67e8f9', '#22d3ee', '#a5f3fc'],
    coralColors: ['#e0f2fe', '#7dd3fc', '#38bdf8'],
    surfaceAnimalsKo: ['북극곰 (빙산 서식 & 수중 유영)', '북극해고래 · 벨루가 흰고래', '일각고래 · 귀신고래 · 향유고래'],
    floraDescriptionKo: '북극 유빙·빙산 & 차가운 에메랄드 빙하 해초 숲',
    featuredSpeciesIds: [
      'polar_bear',
      'bowhead_whale',
      'beluga_whale',
      'narwhal_whale',
      'gray_whale',
      'sperm_whale',
      'orca_whale',
      'sea_angel_clione',
      'barreleye_ghostfish',
      'abyssal_gulper_eel',
      'volcanic_hydra_fish',
      'giant_squid',
      'kraken_octopus_monster',
    ],
    boatZoneMinX: 120,
    boatZoneMaxX: 500,
    boatCenterX: 320,
  },
  {
    id: 'antarctic',
    nameKo: '남극 빙산해역 (Antarctica)',
    shortNameKo: '남극',
    subtitleKo: '황제펭귄 · 초대형 대왕고래 · 클리오네 · 둔클레오스테우스 · 초대형 대왕오징어',
    badgeEmoji: '🐧',
    skyTopColor: '#bae6fd',
    waterTopColor: '#0284c7',
    waterSurfaceColor: '#0284c7',
    waterMidColor: '#1d4ed8',
    waterDeepColor: '#0f172a',
    kelpColor: '#93c5fd',
    kelpColors: ['#93c5fd', '#60a5fa', '#38bdf8'],
    coralColors: ['#f8fafc', '#bfdbfe', '#818cf8'],
    surfaceAnimalsKo: ['남극 황제펭귄 · 바다천사 클리오네', '초대형 대왕고래 · 혹등고래 · 범고래', '둔클레오스테우스 · 초대형 대왕오징어'],
    floraDescriptionKo: '남극 거대 빙붕·유빙 & 남극 결정 산호 군락',
    featuredSpeciesIds: [
      'emperor_penguin',
      'sea_angel_clione',
      'blue_whale',
      'minke_whale',
      'sperm_whale',
      'gray_whale',
      'orca_whale',
      'humpback_whale',
      'vampire_phantom_squid',
      'dunkleosteus_monster',
      'volcanic_hydra_fish',
      'giant_squid',
      'kraken_octopus_monster',
    ],
    boatZoneMinX: 500,
    boatZoneMaxX: 840,
    boatCenterX: 660,
  },
  {
    id: 'coral_trench',
    nameKo: '에메랄드 해구 (Emerald Trench)',
    shortNameKo: '에메랄드 해구',
    subtitleKo: '나뭇잎 해룡 · 투명머리 배럴아이 · 초대형 고래·대왕오징어 · 심해 괴물고기',
    badgeEmoji: '🌊',
    skyTopColor: '#7dd3fc',
    waterTopColor: '#0284c7',
    waterSurfaceColor: '#0284c7',
    waterMidColor: '#0369a1',
    waterDeepColor: '#041628',
    kelpColor: '#10b981',
    kelpColors: ['#10b981', '#059669', '#0d9488'],
    coralColors: ['#fb7185', '#c084fc', '#f59e0b', '#2dd4bf'],
    surfaceAnimalsKo: ['나뭇잎 해룡 · 바다천사 클리오네 · 황새치', '초대형 고래 · 투명머리 배럴아이 · 바이퍼피쉬', '둔클레오스테우스 · 쌍두 용고기 · 초대형 대왕오징어'],
    floraDescriptionKo: '열대 산호초 군락 & 해저 켈프 해초 숲',
    featuredSpeciesIds: [
      'leafy_seadragon',
      'sea_angel_clione',
      'barreleye_ghostfish',
      'fangtooth_viperfish',
      'abyssal_gulper_eel',
      'vampire_phantom_squid',
      'dunkleosteus_monster',
      'volcanic_hydra_fish',
      'swordfish',
      'miami_sailfish',
      'sperm_whale',
      'gray_whale',
      'bowhead_whale',
      'minke_whale',
      'giant_squid',
      'kraken_octopus_monster',
    ],
    boatZoneMinX: 840,
    boatZoneMaxX: 1160,
    boatCenterX: 1000,
  },
  {
    id: 'hawaii',
    nameKo: '하와이 화산산호해 (Hawaii)',
    shortNameKo: '하와이',
    subtitleKo: '스피너 돌고래 · 나뭇잎 해룡 · 초대형 혹등고래 · 둔클레오스테우스 · 쌍두 용고기',
    badgeEmoji: '🌺',
    skyTopColor: '#fde68a',
    waterTopColor: '#14b8a6',
    waterSurfaceColor: '#14b8a6',
    waterMidColor: '#0d9488',
    waterDeepColor: '#064e3b',
    kelpColor: '#34d399',
    kelpColors: ['#34d399', '#10b981', '#84cc16'],
    coralColors: ['#f43f5e', '#fb923c', '#facc15', '#ec4899'],
    surfaceAnimalsKo: ['하와이 스피너 돌고래 · 나뭇잎 해룡', '초대형 혹등고래 · 귀신고래 · 고래상어', '둔클레오스테우스 · 쌍두 용고기 · 대왕오징어'],
    floraDescriptionKo: '하와이 화산섬 야자수 해변 & 붉은 히비스커스 산호초',
    featuredSpeciesIds: [
      'spinner_dolphin',
      'sea_turtle',
      'leafy_seadragon',
      'flying_fish',
      'napoleon_wrasse',
      'barreleye_ghostfish',
      'fangtooth_viperfish',
      'abyssal_gulper_eel',
      'dunkleosteus_monster',
      'volcanic_hydra_fish',
      'swordfish',
      'humpback_whale',
      'gray_whale',
      'sperm_whale',
      'whale_shark',
      'giant_squid',
    ],
    boatZoneMinX: 1160,
    boatZoneMaxX: 1520,
    boatCenterX: 1340,
  },
  {
    id: 'miami',
    nameKo: '마이애미 에메랄드해 (Miami)',
    shortNameKo: '마이애미',
    subtitleKo: '돛새치 · 나뭇잎 해룡 · 바이퍼피쉬 · 흡혈 유령오징어 · 초대형 고래 & 괴물고기',
    badgeEmoji: '🌴',
    skyTopColor: '#fbcfe8',
    waterTopColor: '#06b6d4',
    waterSurfaceColor: '#06b6d4',
    waterMidColor: '#0284c7',
    waterDeepColor: '#1e1b4b',
    kelpColor: '#2dd4bf',
    kelpColors: ['#2dd4bf', '#f59e0b', '#10b981'],
    coralColors: ['#f472b6', '#fbbf24', '#38bdf8', '#a855f7'],
    surfaceAnimalsKo: ['나뭇잎 해룡 · 돛새치 · 황새치 · 날치', '바이퍼피쉬 · 흡혈 유령오징어 · 초대형 향유고래', '펠리컨 괴물장어 · 둔클레오스테우스 · 쌍두 용고기'],
    floraDescriptionKo: '마이애미 네온 야자수 해변 & 황금 부채산호 숲',
    featuredSpeciesIds: [
      'miami_sailfish',
      'swordfish',
      'barracuda',
      'bluefin_tuna',
      'leafy_seadragon',
      'fangtooth_viperfish',
      'vampire_phantom_squid',
      'abyssal_gulper_eel',
      'dunkleosteus_monster',
      'volcanic_hydra_fish',
      'minke_whale',
      'sperm_whale',
      'giant_squid',
      'great_white_shark',
    ],
    boatZoneMinX: 1520,
    boatZoneMaxX: 1680,
    boatCenterX: 1680,
  },
  {
    id: 'south_africa',
    nameKo: '남아프리카 사바나 초원 (South Africa)',
    shortNameKo: '남아프리카',
    subtitleKo: '사자 · 아프리카코끼리 · 얼룩말 · 기린 · 코뿔소 · 치타 (총기 육지동물 사냥)',
    badgeEmoji: '🦁',
    skyTopColor: '#fef08a',
    waterTopColor: '#eab308',
    waterSurfaceColor: '#ca8a04',
    waterMidColor: '#a16207',
    waterDeepColor: '#422006',
    kelpColor: '#65a30d',
    kelpColors: ['#65a30d', '#84cc16', '#ca8a04'],
    coralColors: ['#f59e0b', '#84cc16', '#d97706', '#78350f'],
    surfaceAnimalsKo: ['사자 · 치타 · 코뿔소 (사바나 맹수)', '아프리카코끼리 · 기린 · 얼룩말', '사파리 대구경 사냥총 육지사냥'],
    floraDescriptionKo: '남아프리카 세렝게티 아카시아 나무 & 황금 사바나 초원',
    featuredSpeciesIds: [
      'african_lion',
      'african_elephant',
      'savanna_zebra',
      'reticulated_giraffe',
      'white_rhino',
      'spotted_cheetah',
    ],
    boatZoneMinX: 1680,
    boatZoneMaxX: 1765,
    boatCenterX: 1735,
  },
  {
    id: 'north_africa',
    nameKo: '북아프리카 사하라 사막 (North Africa)',
    shortNameKo: '북아프리카',
    subtitleKo: '낙타 · 사막여우 · 대왕전갈 · 이집트코브라 · 오릭스 · 타조 (총기 육지사냥)',
    badgeEmoji: '🐪',
    skyTopColor: '#fed7aa',
    waterTopColor: '#f59e0b',
    waterSurfaceColor: '#d97706',
    waterMidColor: '#b45309',
    waterDeepColor: '#451a03',
    kelpColor: '#eab308',
    kelpColors: ['#eab308', '#f59e0b', '#22c55e'],
    coralColors: ['#fbbf24', '#f97316', '#a855f7', '#10b981'],
    surfaceAnimalsKo: ['사하라 단봉낙타 · 사막여우 · 타조', '대왕전갈 · 이집트코브라 · 오릭스 영양', '피라미드 오아시스 총기 육지사냥'],
    floraDescriptionKo: '북아프리카 피라미드 모래언덕 & 사막 오아시스 야자수·선인장',
    featuredSpeciesIds: [
      'dromedary_camel',
      'fennec_fox',
      'emperor_scorpion',
      'egyptian_cobra',
      'scimitar_oryx',
      'desert_ostrich',
    ],
    boatZoneMinX: 1765,
    boatZoneMaxX: 1815,
    boatCenterX: 1790,
  },
  {
    id: 'space_base',
    nameKo: '우주기지 항공우주센터 (Space Base)',
    shortNameKo: '우주기지',
    subtitleKo: '비행기 조류 사냥(독수리·송골매·홍학·알바트로스) & 로켓 대기권 돌파·달·행성·화성 외계인 조우!',
    badgeEmoji: '🚀',
    skyTopColor: '#38bdf8',
    waterTopColor: '#1e3a8a',
    waterSurfaceColor: '#1d4ed8',
    waterMidColor: '#1e1b4b',
    waterDeepColor: '#020617',
    kelpColor: '#38bdf8',
    kelpColors: ['#38bdf8', '#818cf8', '#c084fc'],
    coralColors: ['#38bdf8', '#c084fc', '#f43f5e', '#facc15'],
    surfaceAnimalsKo: ['✈️ 비행기 탑승: 검독수리·송골매·홍학·알바트로스 조류 사냥', '🚀 로켓 탑승: 대기권 돌파 → 달(Moon) → 행성 → 화성(Mars) 여행', '👽 화성 도착 시 외계인 사절단과 조우!'],
    floraDescriptionKo: '우주기지 활주로·로켓 발사대 & 성층권 구름·화성 크리스탈',
    featuredSpeciesIds: [
      'golden_eagle',
      'peregrine_falcon',
      'greater_flamingo',
      'wandering_albatross',
      'pelican_sky',
      'condor_vulture',
      'mars_alien',
    ],
    boatZoneMinX: 1815,
    boatZoneMaxX: 2000,
    boatCenterX: 1840,
  },
];

export function getOceanRegionProfile(regionId: OceanRegionId): OceanRegionProfile {
  return OCEAN_REGIONS.find((r) => r.id === regionId) ?? OCEAN_REGIONS[2];
}

export function resolveOceanRegionByBoatX(boatX: number): OceanRegionId {
  for (const reg of OCEAN_REGIONS) {
    if (boatX >= reg.boatZoneMinX && boatX <= reg.boatZoneMaxX) {
      return reg.id;
    }
  }
  return boatX < 500 ? 'arctic' : boatX > 1815 ? 'space_base' : 'coral_trench';
}

export interface RegionalSpeciesSpawnSpec {
  speciesId: string;
  count: number;
  minDepthMeters: number;
  maxDepthMeters: number;
  isSignatureSurfaceOrUpper: boolean;
}

/**
 * Returns the exclusive regional marine ecosystem spawn roster for a given ocean region
 * (`arctic`, `antarctic`, `coral_trench`, `hawaii`, `miami`).
 * When the player travels to a new region, the ocean's creature population is replaced
 * with that region's native wildlife across shallow (4~52m), mid (45~145m), and deep (115~310m) zones.
 */
export const ECOSYSTEM_POPULATION_SCALE = 0.5;

/**
 * Reduces a regional spawner roster's creature counts by ~50% ("하늘/땅/바다 동식물 개체수 50%로 줄여줘")
 * while guaranteeing every featured species in the roster still spawns at least once and all 5 depth/altitude zones stay populated.
 */
export function scaleSpawnerRosterByHalf(
  specs: RegionalSpeciesSpawnSpec[],
  protectedSpeciesIds: readonly string[] = []
): RegionalSpeciesSpawnSpec[] {
  const originalTotal = specs.reduce((sum, s) => sum + s.count, 0);
  const targetTotal = Math.max(1, Math.round(originalTotal * ECOSYSTEM_POPULATION_SCALE));
  const protectedSet = new Set(protectedSpeciesIds);

  const getZoneBucket = (s: RegionalSpeciesSpawnSpec): number => {
    if (s.minDepthMeters >= 235) return 4;
    if (s.minDepthMeters >= 160) return 3;
    if (s.minDepthMeters >= 88) return 2;
    if (s.minDepthMeters >= 35) return 1;
    return 0;
  };

  const scaled = specs.map((s) => ({
    ...s,
    count: s.count >= 2 ? Math.max(1, Math.floor(s.count * 0.5)) : 1,
  }));

  const getZoneTotal = (z: number) =>
    scaled.reduce((sum, s) => (getZoneBucket(s) === z ? sum + s.count : sum), 0);

  const getSpeciesTotal = (id: string) =>
    scaled.reduce((sum, s) => (s.speciesId === id ? sum + s.count : sum), 0);

  let currentTotal = scaled.reduce((sum, s) => sum + s.count, 0);

  // Pass 1: Trim multi-count or duplicate-species entries from zones that still have > 4 creatures
  for (let pass = 0; pass < 3 && currentTotal > targetTotal; pass++) {
    for (let i = 0; i < scaled.length && currentTotal > targetTotal; i++) {
      const item = scaled[i];
      if (item.count <= 0) continue;
      const z = getZoneBucket(item);
      if (getZoneTotal(z) <= 4) continue;

      if (pass === 0 && item.count > 1) {
        item.count -= 1;
        currentTotal -= 1;
      } else if (pass === 1 && getSpeciesTotal(item.speciesId) > 1) {
        item.count -= 1;
        currentTotal -= 1;
      } else if (pass === 2 && !protectedSet.has(item.speciesId)) {
        item.count -= 1;
        currentTotal -= 1;
      }
    }
  }

  return scaled.filter((s) => s.count > 0);
}

function getBaseRegionalEcosystemSpawnerRoster(
  regionId: OceanRegionId
): RegionalSpeciesSpawnSpec[] {
  switch (regionId) {
    case 'arctic':
      return [
        // [Zone 1: 표층·빙하 연안 4~42m] 북극곰 · 벨루가 · 바다코끼리 · 해달 · 바다사자 · 점박이물범 · 바다천사 클리오네 · 대서양 연어
        { speciesId: 'polar_bear', count: 2, minDepthMeters: 5, maxDepthMeters: 32, isSignatureSurfaceOrUpper: true },
        { speciesId: 'beluga_whale', count: 2, minDepthMeters: 8, maxDepthMeters: 42, isSignatureSurfaceOrUpper: true },
        { speciesId: 'walrus_arctic', count: 1, minDepthMeters: 8, maxDepthMeters: 40, isSignatureSurfaceOrUpper: true },
        { speciesId: 'sea_otter', count: 1, minDepthMeters: 4, maxDepthMeters: 30, isSignatureSurfaceOrUpper: true },
        { speciesId: 'california_sea_lion', count: 1, minDepthMeters: 5, maxDepthMeters: 34, isSignatureSurfaceOrUpper: true },
        { speciesId: 'harbor_seal', count: 1, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'sea_angel_clione', count: 2, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'atlantic_salmon', count: 2, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },

        // [Zone 2: 중상층 외양 38~95m] 북극해고래 · 일각고래 · 귀신고래 · 돌묵상어 · 광어 · 투명머리 배럴아이 · 참다랑어
        { speciesId: 'bowhead_whale', count: 2, minDepthMeters: 38, maxDepthMeters: 88, isSignatureSurfaceOrUpper: false },
        { speciesId: 'narwhal_whale', count: 2, minDepthMeters: 42, maxDepthMeters: 92, isSignatureSurfaceOrUpper: false },
        { speciesId: 'gray_whale', count: 1, minDepthMeters: 45, maxDepthMeters: 95, isSignatureSurfaceOrUpper: false },
        { speciesId: 'basking_shark', count: 2, minDepthMeters: 40, maxDepthMeters: 90, isSignatureSurfaceOrUpper: false },
        { speciesId: 'flounder_halibut', count: 2, minDepthMeters: 42, maxDepthMeters: 88, isSignatureSurfaceOrUpper: false },
        { speciesId: 'barreleye_ghostfish', count: 1, minDepthMeters: 42, maxDepthMeters: 90, isSignatureSurfaceOrUpper: false },
        { speciesId: 'bluefin_tuna', count: 2, minDepthMeters: 44, maxDepthMeters: 94, isSignatureSurfaceOrUpper: false },

        // [Zone 3: 중층 해구 사면 90~168m] 밍크고래 · 범고래 · 키다리게 · 바닷가재 · 붉은대게 · 펠리컨 괴물장어 · 개복치
        { speciesId: 'minke_whale', count: 2, minDepthMeters: 92, maxDepthMeters: 158, isSignatureSurfaceOrUpper: false },
        { speciesId: 'orca_whale', count: 1, minDepthMeters: 96, maxDepthMeters: 162, isSignatureSurfaceOrUpper: false },
        { speciesId: 'japanese_spider_crab', count: 2, minDepthMeters: 95, maxDepthMeters: 165, isSignatureSurfaceOrUpper: false },
        { speciesId: 'american_lobster', count: 1, minDepthMeters: 92, maxDepthMeters: 155, isSignatureSurfaceOrUpper: false },
        { speciesId: 'red_king_crab', count: 1, minDepthMeters: 95, maxDepthMeters: 165, isSignatureSurfaceOrUpper: false },
        { speciesId: 'abyssal_gulper_eel', count: 2, minDepthMeters: 96, maxDepthMeters: 164, isSignatureSurfaceOrUpper: false },
        { speciesId: 'sunfish_mola', count: 1, minDepthMeters: 90, maxDepthMeters: 155, isSignatureSurfaceOrUpper: false },

        // [Zone 4: 심해 박명층 162~242m] 초대형 향유고래 · 메가마우스 상어 · 블롭피쉬 · 초롱아귀 · 고대 괴물갑주어 · 산갈치 · 실러캔스
        { speciesId: 'sperm_whale', count: 2, minDepthMeters: 165, maxDepthMeters: 238, isSignatureSurfaceOrUpper: false },
        { speciesId: 'megamouth_shark', count: 1, minDepthMeters: 166, maxDepthMeters: 238, isSignatureSurfaceOrUpper: false },
        { speciesId: 'blobfish_deep', count: 1, minDepthMeters: 166, maxDepthMeters: 238, isSignatureSurfaceOrUpper: false },
        { speciesId: 'anglerfish', count: 2, minDepthMeters: 172, maxDepthMeters: 242, isSignatureSurfaceOrUpper: false },
        { speciesId: 'dunkleosteus_monster', count: 1, minDepthMeters: 168, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },
        { speciesId: 'giant_oarfish', count: 2, minDepthMeters: 162, maxDepthMeters: 235, isSignatureSurfaceOrUpper: false },
        { speciesId: 'coelacanth', count: 1, minDepthMeters: 168, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },

        // [Zone 5: 초심해 해구 바닥 235~312m] 초대형 대왕오징어 · 덤보문어 · 쌍두 용고기 · 대왕문어 괴물 · 흡혈 유령오징어 · 초롱아귀
        { speciesId: 'giant_squid', count: 2, minDepthMeters: 238, maxDepthMeters: 308, isSignatureSurfaceOrUpper: false },
        { speciesId: 'dumbo_octopus_real', count: 2, minDepthMeters: 238, maxDepthMeters: 306, isSignatureSurfaceOrUpper: false },
        { speciesId: 'volcanic_hydra_fish', count: 2, minDepthMeters: 242, maxDepthMeters: 310, isSignatureSurfaceOrUpper: false },
        { speciesId: 'kraken_octopus_monster', count: 1, minDepthMeters: 248, maxDepthMeters: 312, isSignatureSurfaceOrUpper: false },
        { speciesId: 'vampire_phantom_squid', count: 1, minDepthMeters: 238, maxDepthMeters: 304, isSignatureSurfaceOrUpper: false },
        { speciesId: 'anglerfish', count: 1, minDepthMeters: 240, maxDepthMeters: 306, isSignatureSurfaceOrUpper: false },
      ];
    case 'antarctic':
      return [
        // [Zone 1: 표층·빙붕 연안 4~42m] 남극 황제펭귄 · 남방코끼리물범 · 바다천사 클리오네 · 점박이물범 · 보름달물해파리 · 대서양 연어
        { speciesId: 'emperor_penguin', count: 2, minDepthMeters: 5, maxDepthMeters: 36, isSignatureSurfaceOrUpper: true },
        { speciesId: 'elephant_seal', count: 2, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'sea_angel_clione', count: 2, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'harbor_seal', count: 1, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'moon_jellyfish_real', count: 2, minDepthMeters: 5, maxDepthMeters: 36, isSignatureSurfaceOrUpper: true },
        { speciesId: 'atlantic_salmon', count: 2, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },

        // [Zone 2: 중상층 외양 38~95m] 밍크고래 · 범고래 · 흑범고래 · 귀신고래 · 돌묵상어 · 바이퍼피쉬 · 참다랑어 · 황새치
        { speciesId: 'minke_whale', count: 2, minDepthMeters: 38, maxDepthMeters: 88, isSignatureSurfaceOrUpper: false },
        { speciesId: 'orca_whale', count: 2, minDepthMeters: 42, maxDepthMeters: 92, isSignatureSurfaceOrUpper: false },
        { speciesId: 'false_killer_whale', count: 1, minDepthMeters: 42, maxDepthMeters: 92, isSignatureSurfaceOrUpper: false },
        { speciesId: 'gray_whale', count: 1, minDepthMeters: 44, maxDepthMeters: 94, isSignatureSurfaceOrUpper: false },
        { speciesId: 'basking_shark', count: 2, minDepthMeters: 42, maxDepthMeters: 92, isSignatureSurfaceOrUpper: false },
        { speciesId: 'fangtooth_viperfish', count: 1, minDepthMeters: 46, maxDepthMeters: 94, isSignatureSurfaceOrUpper: false },
        { speciesId: 'bluefin_tuna', count: 2, minDepthMeters: 40, maxDepthMeters: 90, isSignatureSurfaceOrUpper: false },
        { speciesId: 'swordfish', count: 1, minDepthMeters: 45, maxDepthMeters: 94, isSignatureSurfaceOrUpper: false },

        // [Zone 3: 중층 해구 사면 90~168m] 초대형 대왕고래 · 혹등고래 · 흡혈 유령오징어 · 앵무조개 · 개복치 · 붉은대게
        { speciesId: 'blue_whale', count: 2, minDepthMeters: 94, maxDepthMeters: 165, isSignatureSurfaceOrUpper: false },
        { speciesId: 'humpback_whale', count: 2, minDepthMeters: 90, maxDepthMeters: 158, isSignatureSurfaceOrUpper: false },
        { speciesId: 'vampire_phantom_squid', count: 2, minDepthMeters: 98, maxDepthMeters: 164, isSignatureSurfaceOrUpper: false },
        { speciesId: 'chambered_nautilus', count: 2, minDepthMeters: 95, maxDepthMeters: 162, isSignatureSurfaceOrUpper: false },
        { speciesId: 'sunfish_mola', count: 1, minDepthMeters: 92, maxDepthMeters: 155, isSignatureSurfaceOrUpper: false },
        { speciesId: 'red_king_crab', count: 1, minDepthMeters: 96, maxDepthMeters: 166, isSignatureSurfaceOrUpper: false },

        // [Zone 4: 심해 박명층 162~242m] 초대형 향유고래 · 주름상어 · 블롭피쉬 · 초롱아귀 · 고대 괴물갑주어 · 산갈치 · 실러캔스
        { speciesId: 'sperm_whale', count: 2, minDepthMeters: 164, maxDepthMeters: 238, isSignatureSurfaceOrUpper: false },
        { speciesId: 'frilled_shark', count: 2, minDepthMeters: 168, maxDepthMeters: 242, isSignatureSurfaceOrUpper: false },
        { speciesId: 'blobfish_deep', count: 1, minDepthMeters: 168, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },
        { speciesId: 'anglerfish', count: 1, minDepthMeters: 172, maxDepthMeters: 242, isSignatureSurfaceOrUpper: false },
        { speciesId: 'dunkleosteus_monster', count: 1, minDepthMeters: 168, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },
        { speciesId: 'giant_oarfish', count: 2, minDepthMeters: 162, maxDepthMeters: 236, isSignatureSurfaceOrUpper: false },
        { speciesId: 'coelacanth', count: 1, minDepthMeters: 168, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },

        // [Zone 5: 초심해 해구 바닥 235~312m] 초대형 대왕오징어 · 덤보문어 · 쌍두 용고기 · 대왕문어 괴물 · 모사사우루스 · 마귀상어
        { speciesId: 'giant_squid', count: 2, minDepthMeters: 238, maxDepthMeters: 308, isSignatureSurfaceOrUpper: false },
        { speciesId: 'dumbo_octopus_real', count: 1, minDepthMeters: 240, maxDepthMeters: 306, isSignatureSurfaceOrUpper: false },
        { speciesId: 'volcanic_hydra_fish', count: 2, minDepthMeters: 242, maxDepthMeters: 310, isSignatureSurfaceOrUpper: false },
        { speciesId: 'kraken_octopus_monster', count: 1, minDepthMeters: 246, maxDepthMeters: 310, isSignatureSurfaceOrUpper: false },
        { speciesId: 'mosasaurus', count: 2, minDepthMeters: 255, maxDepthMeters: 312, isSignatureSurfaceOrUpper: false },
        { speciesId: 'goblin_shark', count: 1, minDepthMeters: 242, maxDepthMeters: 306, isSignatureSurfaceOrUpper: false },
      ];
    case 'hawaii':
      return [
        // [Zone 1: 표층·산호초 라군 4~42m] 스피너 돌고래 · 바다거북 · 깃대돔 · 리본장어 · 구리띠 나비고기 · 피카소 쥐치 · 피그미 해마 · 만다린피쉬 · 무지개 비늘돔 · 바다이구아나 · 푸른갯민숭달팽이 · 날치
        { speciesId: 'spinner_dolphin', count: 2, minDepthMeters: 5, maxDepthMeters: 36, isSignatureSurfaceOrUpper: true },
        { speciesId: 'sea_turtle', count: 2, minDepthMeters: 7, maxDepthMeters: 40, isSignatureSurfaceOrUpper: true },
        { speciesId: 'moorish_idol', count: 1, minDepthMeters: 5, maxDepthMeters: 36, isSignatureSurfaceOrUpper: true },
        { speciesId: 'ribbon_eel', count: 1, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'butterflyfish_copperband', count: 1, minDepthMeters: 5, maxDepthMeters: 34, isSignatureSurfaceOrUpper: true },
        { speciesId: 'regal_triggerfish', count: 1, minDepthMeters: 6, maxDepthMeters: 36, isSignatureSurfaceOrUpper: true },
        { speciesId: 'pygmy_seahorse', count: 1, minDepthMeters: 5, maxDepthMeters: 34, isSignatureSurfaceOrUpper: true },
        { speciesId: 'mandarinfish', count: 1, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'parrotfish_rainbow', count: 1, minDepthMeters: 5, maxDepthMeters: 36, isSignatureSurfaceOrUpper: true },
        { speciesId: 'marine_iguana', count: 1, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'blue_glaucus_slug', count: 1, minDepthMeters: 4, maxDepthMeters: 32, isSignatureSurfaceOrUpper: true },
        { speciesId: 'flying_fish', count: 1, minDepthMeters: 4, maxDepthMeters: 30, isSignatureSurfaceOrUpper: true },

        // [Zone 2: 중상층 화산 암초·외양 38~95m] 나폴레옹피쉬 · 씬벵이 · 무늬오징어 · 황제엔젤피쉬 · 곰치 · 매가오리 · 갑오징어 · 파란고리문어 · 공작 갯가재 · 귀신고래
        { speciesId: 'napoleon_wrasse', count: 2, minDepthMeters: 38, maxDepthMeters: 84, isSignatureSurfaceOrUpper: false },
        { speciesId: 'frogfish_angler', count: 1, minDepthMeters: 40, maxDepthMeters: 82, isSignatureSurfaceOrUpper: false },
        { speciesId: 'bigfin_reef_squid', count: 1, minDepthMeters: 40, maxDepthMeters: 86, isSignatureSurfaceOrUpper: false },
        { speciesId: 'emperor_angelfish', count: 1, minDepthMeters: 38, maxDepthMeters: 80, isSignatureSurfaceOrUpper: false },
        { speciesId: 'moray_eel', count: 1, minDepthMeters: 42, maxDepthMeters: 92, isSignatureSurfaceOrUpper: false },
        { speciesId: 'spotted_eagle_ray', count: 1, minDepthMeters: 40, maxDepthMeters: 88, isSignatureSurfaceOrUpper: false },
        { speciesId: 'cuttlefish_reef', count: 1, minDepthMeters: 40, maxDepthMeters: 86, isSignatureSurfaceOrUpper: false },
        { speciesId: 'blue_ringed_octopus', count: 1, minDepthMeters: 42, maxDepthMeters: 84, isSignatureSurfaceOrUpper: false },
        { speciesId: 'mantis_shrimp', count: 1, minDepthMeters: 40, maxDepthMeters: 82, isSignatureSurfaceOrUpper: false },
        { speciesId: 'gray_whale', count: 1, minDepthMeters: 48, maxDepthMeters: 94, isSignatureSurfaceOrUpper: false },

        // [Zone 3: 중층 대양 사면 90~168m] 만타가오리 · 초대형 혹등고래 · 고래상어 · 장완흉상어 · 뱀상어 · 앵무조개 · 스톤피쉬
        { speciesId: 'manta_ray', count: 2, minDepthMeters: 90, maxDepthMeters: 154, isSignatureSurfaceOrUpper: false },
        { speciesId: 'humpback_whale', count: 2, minDepthMeters: 96, maxDepthMeters: 164, isSignatureSurfaceOrUpper: false },
        { speciesId: 'whale_shark', count: 1, minDepthMeters: 100, maxDepthMeters: 168, isSignatureSurfaceOrUpper: false },
        { speciesId: 'oceanic_whitetip_shark', count: 2, minDepthMeters: 94, maxDepthMeters: 164, isSignatureSurfaceOrUpper: false },
        { speciesId: 'tiger_shark', count: 1, minDepthMeters: 94, maxDepthMeters: 162, isSignatureSurfaceOrUpper: false },
        { speciesId: 'chambered_nautilus', count: 2, minDepthMeters: 98, maxDepthMeters: 166, isSignatureSurfaceOrUpper: false },
        { speciesId: 'stonefish_reef', count: 1, minDepthMeters: 92, maxDepthMeters: 148, isSignatureSurfaceOrUpper: false },

        // [Zone 4: 심해 박명층 162~242m] 초대형 향유고래 · 초롱아귀 · 고대 괴물갑주어 · 산갈치 · 실러캔스
        { speciesId: 'sperm_whale', count: 2, minDepthMeters: 165, maxDepthMeters: 238, isSignatureSurfaceOrUpper: false },
        { speciesId: 'anglerfish', count: 2, minDepthMeters: 172, maxDepthMeters: 242, isSignatureSurfaceOrUpper: false },
        { speciesId: 'dunkleosteus_monster', count: 1, minDepthMeters: 168, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },
        { speciesId: 'giant_oarfish', count: 2, minDepthMeters: 162, maxDepthMeters: 236, isSignatureSurfaceOrUpper: false },
        { speciesId: 'coelacanth', count: 1, minDepthMeters: 168, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },

        // [Zone 5: 초심해 화산 해구 235~312m] 초대형 대왕오징어 · 쌍두 용고기 · 대왕문어 괴물 · 메갈로돈 · 블롭피쉬
        { speciesId: 'giant_squid', count: 2, minDepthMeters: 238, maxDepthMeters: 308, isSignatureSurfaceOrUpper: false },
        { speciesId: 'volcanic_hydra_fish', count: 2, minDepthMeters: 242, maxDepthMeters: 310, isSignatureSurfaceOrUpper: false },
        { speciesId: 'kraken_octopus_monster', count: 1, minDepthMeters: 248, maxDepthMeters: 312, isSignatureSurfaceOrUpper: false },
        { speciesId: 'megalodon', count: 1, minDepthMeters: 252, maxDepthMeters: 312, isSignatureSurfaceOrUpper: false },
        { speciesId: 'blobfish_deep', count: 2, minDepthMeters: 240, maxDepthMeters: 306, isSignatureSurfaceOrUpper: false },
      ];
    case 'miami':
      return [
        // [Zone 1: 표층·에메랄드 연안 4~42m] 큰돌고래 · 돛새치 · 청새치 · 고깔해파리 · 가시복 · 대롱주둥이 · 듀공 · 날치 · 노랑 거북복 · 정원장어 · 불가사리
        { speciesId: 'bottlenose_dolphin', count: 1, minDepthMeters: 5, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'miami_sailfish', count: 2, minDepthMeters: 6, maxDepthMeters: 42, isSignatureSurfaceOrUpper: true },
        { speciesId: 'blue_marlin', count: 2, minDepthMeters: 8, maxDepthMeters: 42, isSignatureSurfaceOrUpper: true },
        { speciesId: 'man_o_war_jelly', count: 1, minDepthMeters: 4, maxDepthMeters: 32, isSignatureSurfaceOrUpper: true },
        { speciesId: 'porcupinefish_spiny', count: 1, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'trumpetfish_reef', count: 1, minDepthMeters: 5, maxDepthMeters: 36, isSignatureSurfaceOrUpper: true },
        { speciesId: 'dugong_manatee', count: 1, minDepthMeters: 6, maxDepthMeters: 40, isSignatureSurfaceOrUpper: true },
        { speciesId: 'flying_fish', count: 1, minDepthMeters: 4, maxDepthMeters: 28, isSignatureSurfaceOrUpper: true },
        { speciesId: 'boxfish_yellow', count: 1, minDepthMeters: 5, maxDepthMeters: 36, isSignatureSurfaceOrUpper: true },
        { speciesId: 'garden_eel', count: 1, minDepthMeters: 8, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'crown_sea_star', count: 1, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },

        // [Zone 2: 중상층 멕시코만류 외양 38~95m] 황새치 · 바라쿠다 · 참다랑어 · 대방어 · 참돔 · 표범상어 · 투구게
        { speciesId: 'swordfish', count: 2, minDepthMeters: 38, maxDepthMeters: 92, isSignatureSurfaceOrUpper: false },
        { speciesId: 'barracuda', count: 2, minDepthMeters: 40, maxDepthMeters: 88, isSignatureSurfaceOrUpper: false },
        { speciesId: 'bluefin_tuna', count: 2, minDepthMeters: 42, maxDepthMeters: 90, isSignatureSurfaceOrUpper: false },
        { speciesId: 'yellowtail_amberjack', count: 1, minDepthMeters: 38, maxDepthMeters: 84, isSignatureSurfaceOrUpper: false },
        { speciesId: 'red_snapper', count: 1, minDepthMeters: 38, maxDepthMeters: 86, isSignatureSurfaceOrUpper: false },
        { speciesId: 'leopard_shark', count: 2, minDepthMeters: 42, maxDepthMeters: 92, isSignatureSurfaceOrUpper: false },
        { speciesId: 'horseshoe_crab', count: 1, minDepthMeters: 44, maxDepthMeters: 90, isSignatureSurfaceOrUpper: false },

        // [Zone 3: 중층 대서양 사면 90~168m] 청상아리 · 뱀상어 · 귀상어 · 개복치 · 밍크고래 · 매가오리 · 만타가오리 · 펠리컨 괴물장어
        { speciesId: 'mako_shark', count: 2, minDepthMeters: 92, maxDepthMeters: 162, isSignatureSurfaceOrUpper: false },
        { speciesId: 'tiger_shark', count: 1, minDepthMeters: 92, maxDepthMeters: 162, isSignatureSurfaceOrUpper: false },
        { speciesId: 'hammerhead_shark', count: 2, minDepthMeters: 92, maxDepthMeters: 160, isSignatureSurfaceOrUpper: false },
        { speciesId: 'sunfish_mola', count: 1, minDepthMeters: 90, maxDepthMeters: 156, isSignatureSurfaceOrUpper: false },
        { speciesId: 'minke_whale', count: 1, minDepthMeters: 94, maxDepthMeters: 162, isSignatureSurfaceOrUpper: false },
        { speciesId: 'spotted_eagle_ray', count: 1, minDepthMeters: 90, maxDepthMeters: 148, isSignatureSurfaceOrUpper: false },
        { speciesId: 'manta_ray', count: 1, minDepthMeters: 90, maxDepthMeters: 152, isSignatureSurfaceOrUpper: false },
        { speciesId: 'abyssal_gulper_eel', count: 2, minDepthMeters: 96, maxDepthMeters: 164, isSignatureSurfaceOrUpper: false },

        // [Zone 4: 심해 박명층 162~242m] 초대형 향유고래 · 백상아리 · 초롱아귀 · 고대 괴물갑주어 · 산갈치 · 실러캔스
        { speciesId: 'sperm_whale', count: 2, minDepthMeters: 164, maxDepthMeters: 238, isSignatureSurfaceOrUpper: false },
        { speciesId: 'great_white_shark', count: 1, minDepthMeters: 166, maxDepthMeters: 235, isSignatureSurfaceOrUpper: false },
        { speciesId: 'anglerfish', count: 2, minDepthMeters: 172, maxDepthMeters: 242, isSignatureSurfaceOrUpper: false },
        { speciesId: 'dunkleosteus_monster', count: 1, minDepthMeters: 168, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },
        { speciesId: 'giant_oarfish', count: 2, minDepthMeters: 162, maxDepthMeters: 236, isSignatureSurfaceOrUpper: false },
        { speciesId: 'coelacanth', count: 1, minDepthMeters: 168, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },

        // [Zone 5: 초심해 대서양 해구 235~312m] 초대형 대왕오징어 · 쌍두 용고기 · 대왕문어 괴물 · 메갈로돈 · 흡혈 유령오징어
        { speciesId: 'giant_squid', count: 2, minDepthMeters: 238, maxDepthMeters: 308, isSignatureSurfaceOrUpper: false },
        { speciesId: 'volcanic_hydra_fish', count: 2, minDepthMeters: 242, maxDepthMeters: 310, isSignatureSurfaceOrUpper: false },
        { speciesId: 'kraken_octopus_monster', count: 1, minDepthMeters: 248, maxDepthMeters: 312, isSignatureSurfaceOrUpper: false },
        { speciesId: 'megalodon', count: 1, minDepthMeters: 254, maxDepthMeters: 312, isSignatureSurfaceOrUpper: false },
        { speciesId: 'vampire_phantom_squid', count: 2, minDepthMeters: 240, maxDepthMeters: 306, isSignatureSurfaceOrUpper: false },
      ];
    case 'coral_trench':
    default:
      return [
        // [Zone 1: 표층·산호초 라군 4~42m] 바다토끼 · 리본장어 · 깃대돔 · 만다린피쉬 · 황제엔젤피쉬 · 흰동가리 · 파랑탱 · 큰돌고래 · 밍크고래 · 나뭇잎 해룡 · 보름달물해파리
        { speciesId: 'sea_bunny_slug', count: 1, minDepthMeters: 5, maxDepthMeters: 34, isSignatureSurfaceOrUpper: true },
        { speciesId: 'ribbon_eel', count: 1, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'moorish_idol', count: 1, minDepthMeters: 5, maxDepthMeters: 34, isSignatureSurfaceOrUpper: true },
        { speciesId: 'mandarinfish', count: 1, minDepthMeters: 6, maxDepthMeters: 36, isSignatureSurfaceOrUpper: true },
        { speciesId: 'emperor_angelfish', count: 1, minDepthMeters: 8, maxDepthMeters: 40, isSignatureSurfaceOrUpper: true },
        { speciesId: 'clownfish', count: 1, minDepthMeters: 5, maxDepthMeters: 34, isSignatureSurfaceOrUpper: true },
        { speciesId: 'bluetang', count: 2, minDepthMeters: 6, maxDepthMeters: 36, isSignatureSurfaceOrUpper: true },
        { speciesId: 'bottlenose_dolphin', count: 1, minDepthMeters: 8, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'minke_whale', count: 2, minDepthMeters: 12, maxDepthMeters: 42, isSignatureSurfaceOrUpper: true },
        { speciesId: 'leafy_seadragon', count: 1, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'sea_angel_clione', count: 1, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'moon_jellyfish_real', count: 1, minDepthMeters: 6, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },

        // [Zone 2: 중상층 에메랄드 해구 외양 38~95m] 무늬오징어 · 참돔 · 광어 · 갑오징어 · 곰치 · 황새치 · 참다랑어 · 투명머리 배럴아이 · 바이퍼피쉬 · 귀신고래 · 북극해고래
        { speciesId: 'bigfin_reef_squid', count: 1, minDepthMeters: 38, maxDepthMeters: 86, isSignatureSurfaceOrUpper: false },
        { speciesId: 'red_snapper', count: 1, minDepthMeters: 38, maxDepthMeters: 82, isSignatureSurfaceOrUpper: false },
        { speciesId: 'flounder_halibut', count: 1, minDepthMeters: 40, maxDepthMeters: 86, isSignatureSurfaceOrUpper: false },
        { speciesId: 'cuttlefish_reef', count: 1, minDepthMeters: 40, maxDepthMeters: 88, isSignatureSurfaceOrUpper: false },
        { speciesId: 'moray_eel', count: 1, minDepthMeters: 42, maxDepthMeters: 90, isSignatureSurfaceOrUpper: false },
        { speciesId: 'swordfish', count: 1, minDepthMeters: 38, maxDepthMeters: 90, isSignatureSurfaceOrUpper: false },
        { speciesId: 'bluefin_tuna', count: 2, minDepthMeters: 40, maxDepthMeters: 92, isSignatureSurfaceOrUpper: false },
        { speciesId: 'barreleye_ghostfish', count: 1, minDepthMeters: 40, maxDepthMeters: 88, isSignatureSurfaceOrUpper: false },
        { speciesId: 'fangtooth_viperfish', count: 1, minDepthMeters: 44, maxDepthMeters: 92, isSignatureSurfaceOrUpper: false },
        { speciesId: 'gray_whale', count: 1, minDepthMeters: 46, maxDepthMeters: 95, isSignatureSurfaceOrUpper: false },
        { speciesId: 'bowhead_whale', count: 1, minDepthMeters: 48, maxDepthMeters: 95, isSignatureSurfaceOrUpper: false },

        // [Zone 3: 중층 에메랄드 해구 사면 90~168m] 키다리게 · 뱀상어 · 전기가오리 · 앵무조개 · 개복치 · 혹등고래 · 만타가오리 · 귀상어 · 펠리컨 괴물장어
        { speciesId: 'japanese_spider_crab', count: 1, minDepthMeters: 96, maxDepthMeters: 164, isSignatureSurfaceOrUpper: false },
        { speciesId: 'tiger_shark', count: 1, minDepthMeters: 94, maxDepthMeters: 162, isSignatureSurfaceOrUpper: false },
        { speciesId: 'torpedo_electric_ray', count: 1, minDepthMeters: 92, maxDepthMeters: 158, isSignatureSurfaceOrUpper: false },
        { speciesId: 'chambered_nautilus', count: 1, minDepthMeters: 96, maxDepthMeters: 164, isSignatureSurfaceOrUpper: false },
        { speciesId: 'sunfish_mola', count: 1, minDepthMeters: 90, maxDepthMeters: 156, isSignatureSurfaceOrUpper: false },
        { speciesId: 'humpback_whale', count: 2, minDepthMeters: 94, maxDepthMeters: 164, isSignatureSurfaceOrUpper: false },
        { speciesId: 'manta_ray', count: 1, minDepthMeters: 90, maxDepthMeters: 152, isSignatureSurfaceOrUpper: false },
        { speciesId: 'hammerhead_shark', count: 1, minDepthMeters: 96, maxDepthMeters: 164, isSignatureSurfaceOrUpper: false },
        { speciesId: 'abyssal_gulper_eel', count: 1, minDepthMeters: 96, maxDepthMeters: 164, isSignatureSurfaceOrUpper: false },

        // [Zone 4: 심해 박명층 162~242m] 초대형 향유고래 · 메가마우스 상어 · 주름상어 · 초롱아귀 · 고대 괴물갑주어 · 산갈치 · 실러캔스
        { speciesId: 'sperm_whale', count: 2, minDepthMeters: 164, maxDepthMeters: 238, isSignatureSurfaceOrUpper: false },
        { speciesId: 'megamouth_shark', count: 1, minDepthMeters: 166, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },
        { speciesId: 'frilled_shark', count: 1, minDepthMeters: 170, maxDepthMeters: 242, isSignatureSurfaceOrUpper: false },
        { speciesId: 'anglerfish', count: 2, minDepthMeters: 172, maxDepthMeters: 242, isSignatureSurfaceOrUpper: false },
        { speciesId: 'dunkleosteus_monster', count: 2, minDepthMeters: 168, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },
        { speciesId: 'giant_oarfish', count: 2, minDepthMeters: 162, maxDepthMeters: 236, isSignatureSurfaceOrUpper: false },
        { speciesId: 'coelacanth', count: 1, minDepthMeters: 168, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },

        // [Zone 5: 초심해 해구 바닥 235~312m] 초대형 대왕오징어 · 심해 쌍두 용고기 · 대왕문어 괴물 · 심해 산갈치 · 초롱아귀
        { speciesId: 'giant_squid', count: 2, minDepthMeters: 238, maxDepthMeters: 308, isSignatureSurfaceOrUpper: false },
        { speciesId: 'volcanic_hydra_fish', count: 2, minDepthMeters: 242, maxDepthMeters: 310, isSignatureSurfaceOrUpper: false },
        { speciesId: 'kraken_octopus_monster', count: 1, minDepthMeters: 248, maxDepthMeters: 312, isSignatureSurfaceOrUpper: false },
        { speciesId: 'giant_oarfish', count: 2, minDepthMeters: 236, maxDepthMeters: 298, isSignatureSurfaceOrUpper: false },
        { speciesId: 'vampire_phantom_squid', count: 2, minDepthMeters: 240, maxDepthMeters: 306, isSignatureSurfaceOrUpper: false },
      ];
    case 'south_africa':
      return [
        // [Zone 1: 사바나 초원 북부 4~42m] 얼룩말 · 기린 · 치타 · 사자 (총 11마리 - 바다동물 없이 100% 육지동물!)
        { speciesId: 'savanna_zebra', count: 4, minDepthMeters: 5, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'reticulated_giraffe', count: 3, minDepthMeters: 6, maxDepthMeters: 40, isSignatureSurfaceOrUpper: true },
        { speciesId: 'spotted_cheetah', count: 2, minDepthMeters: 8, maxDepthMeters: 42, isSignatureSurfaceOrUpper: true },
        { speciesId: 'african_lion', count: 2, minDepthMeters: 10, maxDepthMeters: 42, isSignatureSurfaceOrUpper: true },

        // [Zone 2: 아카시아 수풀 지대 38~95m] 얼룩말 · 기린 · 치타 · 사자 · 코뿔소 · 아프리카코끼리 (총 11마리)
        { speciesId: 'savanna_zebra', count: 3, minDepthMeters: 38, maxDepthMeters: 88, isSignatureSurfaceOrUpper: false },
        { speciesId: 'reticulated_giraffe', count: 2, minDepthMeters: 40, maxDepthMeters: 90, isSignatureSurfaceOrUpper: false },
        { speciesId: 'spotted_cheetah', count: 2, minDepthMeters: 42, maxDepthMeters: 92, isSignatureSurfaceOrUpper: false },
        { speciesId: 'african_lion', count: 2, minDepthMeters: 44, maxDepthMeters: 94, isSignatureSurfaceOrUpper: false },
        { speciesId: 'white_rhino', count: 1, minDepthMeters: 46, maxDepthMeters: 92, isSignatureSurfaceOrUpper: false },
        { speciesId: 'african_elephant', count: 1, minDepthMeters: 48, maxDepthMeters: 95, isSignatureSurfaceOrUpper: false },

        // [Zone 3: 세렝게티 대평원 90~168m] 사자 · 코뿔소 · 아프리카코끼리 · 기린 · 얼룩말 · 치타 (총 10마리)
        { speciesId: 'african_lion', count: 2, minDepthMeters: 92, maxDepthMeters: 162, isSignatureSurfaceOrUpper: false },
        { speciesId: 'white_rhino', count: 2, minDepthMeters: 94, maxDepthMeters: 164, isSignatureSurfaceOrUpper: false },
        { speciesId: 'african_elephant', count: 2, minDepthMeters: 96, maxDepthMeters: 166, isSignatureSurfaceOrUpper: false },
        { speciesId: 'reticulated_giraffe', count: 2, minDepthMeters: 90, maxDepthMeters: 158, isSignatureSurfaceOrUpper: false },
        { speciesId: 'savanna_zebra', count: 1, minDepthMeters: 92, maxDepthMeters: 155, isSignatureSurfaceOrUpper: false },
        { speciesId: 'spotted_cheetah', count: 1, minDepthMeters: 95, maxDepthMeters: 160, isSignatureSurfaceOrUpper: false },

        // [Zone 4: 바오밥 협곡 지대 162~242m] 아프리카코끼리 · 코뿔소 · 사자 · 치타 · 기린 (총 9마리)
        { speciesId: 'african_elephant', count: 2, minDepthMeters: 164, maxDepthMeters: 238, isSignatureSurfaceOrUpper: false },
        { speciesId: 'white_rhino', count: 2, minDepthMeters: 166, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },
        { speciesId: 'african_lion', count: 2, minDepthMeters: 162, maxDepthMeters: 236, isSignatureSurfaceOrUpper: false },
        { speciesId: 'spotted_cheetah', count: 2, minDepthMeters: 168, maxDepthMeters: 235, isSignatureSurfaceOrUpper: false },
        { speciesId: 'reticulated_giraffe', count: 1, minDepthMeters: 165, maxDepthMeters: 232, isSignatureSurfaceOrUpper: false },

        // [Zone 5: 야생 보호구 심층 고원 235~312m] 아프리카코끼리 · 사자 · 코뿔소 · 치타 (총 8마리)
        { speciesId: 'african_elephant', count: 2, minDepthMeters: 238, maxDepthMeters: 308, isSignatureSurfaceOrUpper: false },
        { speciesId: 'african_lion', count: 3, minDepthMeters: 240, maxDepthMeters: 310, isSignatureSurfaceOrUpper: false },
        { speciesId: 'white_rhino', count: 2, minDepthMeters: 242, maxDepthMeters: 308, isSignatureSurfaceOrUpper: false },
        { speciesId: 'spotted_cheetah', count: 1, minDepthMeters: 236, maxDepthMeters: 298, isSignatureSurfaceOrUpper: false },
      ];
    case 'north_africa':
      return [
        // [Zone 1: 사하라 오아시스 초입 4~42m] 사막여우 · 낙타 · 타조 · 오릭스 영양 (총 11마리 - 바다동물 없이 100% 육지동물!)
        { speciesId: 'fennec_fox', count: 4, minDepthMeters: 5, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'dromedary_camel', count: 3, minDepthMeters: 6, maxDepthMeters: 40, isSignatureSurfaceOrUpper: true },
        { speciesId: 'desert_ostrich', count: 2, minDepthMeters: 8, maxDepthMeters: 42, isSignatureSurfaceOrUpper: true },
        { speciesId: 'scimitar_oryx', count: 2, minDepthMeters: 10, maxDepthMeters: 42, isSignatureSurfaceOrUpper: true },

        // [Zone 2: 피라미드 모래언덕 38~95m] 낙타 · 오릭스 · 타조 · 대왕전갈 · 이집트코브라 · 사막여우 (총 11마리)
        { speciesId: 'dromedary_camel', count: 2, minDepthMeters: 38, maxDepthMeters: 88, isSignatureSurfaceOrUpper: false },
        { speciesId: 'scimitar_oryx', count: 2, minDepthMeters: 40, maxDepthMeters: 90, isSignatureSurfaceOrUpper: false },
        { speciesId: 'desert_ostrich', count: 2, minDepthMeters: 42, maxDepthMeters: 92, isSignatureSurfaceOrUpper: false },
        { speciesId: 'emperor_scorpion', count: 2, minDepthMeters: 44, maxDepthMeters: 94, isSignatureSurfaceOrUpper: false },
        { speciesId: 'egyptian_cobra', count: 2, minDepthMeters: 46, maxDepthMeters: 94, isSignatureSurfaceOrUpper: false },
        { speciesId: 'fennec_fox', count: 1, minDepthMeters: 38, maxDepthMeters: 84, isSignatureSurfaceOrUpper: false },

        // [Zone 3: 열사의 대사구 지대 90~168m] 대왕전갈 · 이집트코브라 · 낙타 · 오릭스 · 타조 (총 10마리)
        { speciesId: 'emperor_scorpion', count: 3, minDepthMeters: 92, maxDepthMeters: 162, isSignatureSurfaceOrUpper: false },
        { speciesId: 'egyptian_cobra', count: 2, minDepthMeters: 94, maxDepthMeters: 164, isSignatureSurfaceOrUpper: false },
        { speciesId: 'dromedary_camel', count: 2, minDepthMeters: 90, maxDepthMeters: 158, isSignatureSurfaceOrUpper: false },
        { speciesId: 'scimitar_oryx', count: 2, minDepthMeters: 95, maxDepthMeters: 165, isSignatureSurfaceOrUpper: false },
        { speciesId: 'desert_ostrich', count: 1, minDepthMeters: 92, maxDepthMeters: 155, isSignatureSurfaceOrUpper: false },

        // [Zone 4: 고대 파라오 협곡 162~242m] 이집트코브라 · 대왕전갈 · 오릭스 · 낙타 · 타조 (총 9마리)
        { speciesId: 'egyptian_cobra', count: 3, minDepthMeters: 164, maxDepthMeters: 238, isSignatureSurfaceOrUpper: false },
        { speciesId: 'emperor_scorpion', count: 2, minDepthMeters: 166, maxDepthMeters: 240, isSignatureSurfaceOrUpper: false },
        { speciesId: 'scimitar_oryx', count: 2, minDepthMeters: 162, maxDepthMeters: 235, isSignatureSurfaceOrUpper: false },
        { speciesId: 'dromedary_camel', count: 1, minDepthMeters: 168, maxDepthMeters: 236, isSignatureSurfaceOrUpper: false },
        { speciesId: 'desert_ostrich', count: 1, minDepthMeters: 165, maxDepthMeters: 232, isSignatureSurfaceOrUpper: false },

        // [Zone 5: 사하라 심층 신기루 분지 235~312m] 이집트코브라 · 대왕전갈 · 오릭스 · 낙타 (총 8마리)
        { speciesId: 'egyptian_cobra', count: 3, minDepthMeters: 238, maxDepthMeters: 308, isSignatureSurfaceOrUpper: false },
        { speciesId: 'emperor_scorpion', count: 3, minDepthMeters: 240, maxDepthMeters: 310, isSignatureSurfaceOrUpper: false },
        { speciesId: 'scimitar_oryx', count: 1, minDepthMeters: 236, maxDepthMeters: 298, isSignatureSurfaceOrUpper: false },
        { speciesId: 'dromedary_camel', count: 1, minDepthMeters: 242, maxDepthMeters: 305, isSignatureSurfaceOrUpper: false },
      ];
    case 'space_base':
      return [
        // [Zone 1: 우주기지 활주로 상공 저고도] 홍학(플라밍고) · 펠리컨 · 알바트로스 · 송골매 (100% 하늘 조류 생물 사냥!)
        { speciesId: 'greater_flamingo', count: 4, minDepthMeters: 5, maxDepthMeters: 38, isSignatureSurfaceOrUpper: true },
        { speciesId: 'pelican_sky', count: 3, minDepthMeters: 6, maxDepthMeters: 40, isSignatureSurfaceOrUpper: true },
        { speciesId: 'wandering_albatross', count: 2, minDepthMeters: 8, maxDepthMeters: 42, isSignatureSurfaceOrUpper: true },
        { speciesId: 'peregrine_falcon', count: 2, minDepthMeters: 10, maxDepthMeters: 42, isSignatureSurfaceOrUpper: true },

        // [Zone 2: 중고도 적운 구름층] 알바트로스 · 송골매 · 검독수리 · 홍학 · 펠리컨 (총 11마리)
        { speciesId: 'wandering_albatross', count: 3, minDepthMeters: 38, maxDepthMeters: 88, isSignatureSurfaceOrUpper: false },
        { speciesId: 'peregrine_falcon', count: 3, minDepthMeters: 40, maxDepthMeters: 92, isSignatureSurfaceOrUpper: false },
        { speciesId: 'golden_eagle', count: 2, minDepthMeters: 42, maxDepthMeters: 94, isSignatureSurfaceOrUpper: false },
        { speciesId: 'greater_flamingo', count: 2, minDepthMeters: 38, maxDepthMeters: 84, isSignatureSurfaceOrUpper: false },
        { speciesId: 'pelican_sky', count: 1, minDepthMeters: 40, maxDepthMeters: 86, isSignatureSurfaceOrUpper: false },

        // [Zone 3: 고고도 창공 제트기류] 검독수리 · 안데스콘도르 · 송골매 · 알바트로스 (총 10마리)
        { speciesId: 'golden_eagle', count: 3, minDepthMeters: 92, maxDepthMeters: 162, isSignatureSurfaceOrUpper: false },
        { speciesId: 'condor_vulture', count: 3, minDepthMeters: 94, maxDepthMeters: 165, isSignatureSurfaceOrUpper: false },
        { speciesId: 'peregrine_falcon', count: 2, minDepthMeters: 90, maxDepthMeters: 158, isSignatureSurfaceOrUpper: false },
        { speciesId: 'wandering_albatross', count: 2, minDepthMeters: 92, maxDepthMeters: 160, isSignatureSurfaceOrUpper: false },

        // [Zone 4: 상공 고고도 상승기류] 안데스콘도르 · 검독수리 · 송골매 · 알바트로스 (총 9마리)
        { speciesId: 'condor_vulture', count: 3, minDepthMeters: 164, maxDepthMeters: 238, isSignatureSurfaceOrUpper: false },
        { speciesId: 'golden_eagle', count: 3, minDepthMeters: 162, maxDepthMeters: 236, isSignatureSurfaceOrUpper: false },
        { speciesId: 'peregrine_falcon', count: 2, minDepthMeters: 166, maxDepthMeters: 235, isSignatureSurfaceOrUpper: false },
        { speciesId: 'wandering_albatross', count: 1, minDepthMeters: 170, maxDepthMeters: 238, isSignatureSurfaceOrUpper: false },

        // [Zone 5: 성층권 최상공 창공] 안데스콘도르 · 검독수리 · 송골매 (총 8마리)
        { speciesId: 'condor_vulture', count: 3, minDepthMeters: 238, maxDepthMeters: 308, isSignatureSurfaceOrUpper: true },
        { speciesId: 'golden_eagle', count: 3, minDepthMeters: 236, maxDepthMeters: 306, isSignatureSurfaceOrUpper: true },
        { speciesId: 'peregrine_falcon', count: 2, minDepthMeters: 240, maxDepthMeters: 308, isSignatureSurfaceOrUpper: false },
      ];
  }
}

export function getRegionalEcosystemSpawnerRoster(
  regionId: OceanRegionId
): RegionalSpeciesSpawnSpec[] {
  const profile = getOceanRegionProfile(regionId);
  return scaleSpawnerRosterByHalf(
    getBaseRegionalEcosystemSpawnerRoster(regionId),
    profile.featuredSpeciesIds
  );
}

export type RegionalCoralKind =
  | 'ice_crystal'
  | 'frost_spire'
  | 'brain_coral'
  | 'staghorn'
  | 'anemone'
  | 'hibiscus_coral'
  | 'sea_fan';

export interface RegionalFloraState {
  regionId: OceanRegionId;
  floraNameKo: string;
  corals: Array<{
    x: number;
    y: number;
    kind: RegionalCoralKind;
    color: string;
    radius: number;
  }>;
  kelps: Array<{
    x: number;
    baseY: number;
    height: number;
    hue: string;
  }>;
}

/**
 * Generates a freshly initialized set of regional marine/terrestrial flora (reduced by 50%: 9 corals, 8 kelps)
 * whenever the player moves to a different region.
 */
export function getRegionalFloraRoster(
  regionId: OceanRegionId,
  surfaceY = 120
): RegionalFloraState {
  const profile = getOceanRegionProfile(regionId);

  const coralKindsByRegion: Record<OceanRegionId, RegionalCoralKind[]> = {
    arctic: ['ice_crystal', 'frost_spire', 'ice_crystal'],
    antarctic: ['frost_spire', 'ice_crystal', 'frost_spire'],
    coral_trench: ['brain_coral', 'staghorn', 'anemone'],
    hawaii: ['hibiscus_coral', 'staghorn', 'hibiscus_coral'],
    miami: ['sea_fan', 'staghorn', 'sea_fan'],
    south_africa: ['staghorn', 'brain_coral', 'staghorn'],
    north_africa: ['sea_fan', 'anemone', 'sea_fan'],
    space_base: ['ice_crystal', 'frost_spire', 'hibiscus_coral'],
  };

  const kinds = coralKindsByRegion[regionId] ?? coralKindsByRegion.coral_trench;
  const seedOffset =
    regionId === 'arctic'
      ? 17
      : regionId === 'antarctic'
      ? 43
      : regionId === 'hawaii'
      ? 71
      : regionId === 'miami'
      ? 97
      : regionId === 'south_africa'
      ? 113
      : regionId === 'north_africa'
      ? 131
      : regionId === 'space_base'
      ? 157
      : 0;

  // 50% reduced flora count: 9 corals (was 18), 8 kelps (was 16)
  const corals = Array.from({ length: 9 }, (_, i) => {
    const x = 180 + (((i * 2 + seedOffset) * 211) % 1640);
    const y = surfaceY + 180 + (i % 9) * 380;
    return {
      x,
      y,
      kind: kinds[i % kinds.length],
      color: profile.coralColors[i % profile.coralColors.length] ?? '#38bdf8',
      radius: 22 + (i % 4) * 6,
    };
  });

  const kelps = Array.from({ length: 8 }, (_, i) => {
    const x = 160 + (((i * 2 * 97 + seedOffset * 23) % 24) * 70);
    const baseY = surfaceY + 190 + (i % 8) * 390;
    const height =
      regionId === 'arctic' || regionId === 'antarctic'
        ? 75 + (i % 3) * 28
        : 95 + (i % 4) * 36;
    const hue = profile.kelpColors[i % profile.kelpColors.length] ?? profile.kelpColor;
    return {
      x,
      baseY,
      height,
      hue,
    };
  });

  return {
    regionId,
    floraNameKo: profile.floraDescriptionKo,
    corals,
    kelps,
  };
}


export interface BoatAutoBoardAndVoyageParams {
  isAboardBoat: boolean;
  hasLeftInitialBoatZone?: boolean;
  hasLeftInitialSpawn?: boolean;
  boardCooldownSec?: number;
  diverX: number;
  diverY: number;
  boatX: number;
  surfaceY: number;
  worldWidth: number;
  moveX?: number;
  moveY?: number;
  inputX?: number;
  inputY?: number;
  wantDiveDown?: boolean;
  dt: number;
  currentRegion?: OceanRegionId;
}

export interface BoatAutoBoardAndVoyageResult {
  isAboardBoat: boolean;
  hasLeftInitialBoatZone: boolean;
  hasLeftInitialSpawn: boolean;
  boardCooldownSec: number;
  justBoarded: boolean;
  justDisembarked: boolean;
  boatX: number;
  diverX: number;
  diverY: number;
  regionId: OceanRegionId;
  currentRegion: OceanRegionId;
  regionChanged: boolean;
}

/**
 * Pure testable logic for:
 * 1. Automatically boarding the boat when the diver swims up to the boat at the surface (`|diverX - boatX| <= 110` and `diverY <= surfaceY + 42`)
 *    once the diver has left the initial spawn depth (`hasLeftInitialBoatZone`) and `boardCooldownSec <= 0`.
 * 2. Steering the boat Left/Right (`effMoveX`) across the ocean surface to travel between Arctic, Antarctic, Emerald Trench, Hawaii, and Miami.
 * 3. Disembarking back into the ocean when pressing Down (`wantDiveDown || effMoveY > 0.22`) with a 2.0s cooldown so the diver is never sucked back onto the boat.
 * 4. Swimming (`!isAboardBoat`) NEVER changes the ocean region (`regionId` stays `prevRegion`). Only steering the boat or pressing a region button changes the ocean region.
 */
export function stepBoatVoyageAndAutoBoard(
  params: BoatAutoBoardAndVoyageParams
): BoatAutoBoardAndVoyageResult {
  const {
    isAboardBoat,
    diverX,
    diverY,
    boatX,
    surfaceY,
    worldWidth,
    dt,
  } = params;

  const prevLeftZone = Boolean(
    params.hasLeftInitialBoatZone ?? params.hasLeftInitialSpawn ?? false
  );
  const nextCooldown = Math.max(0, (params.boardCooldownSec ?? 0) - Math.max(0, dt));
  const effMoveX = params.moveX ?? params.inputX ?? 0;
  const effMoveY = params.moveY ?? params.inputY ?? 0;
  const wantDiveDown = Boolean(params.wantDiveDown || effMoveY > 0.22);
  const prevRegion = params.currentRegion ?? resolveOceanRegionByBoatX(boatX);

  const nextHasLeftSpawn =
    prevLeftZone || diverY > surfaceY + 115 || Math.abs(diverX - boatX) > 140;

  if (!isAboardBoat) {
    const horizDist = Math.abs(diverX - boatX);
    const nearBoatSurface =
      horizDist <= 110 && diverY <= surfaceY + 42 && effMoveY <= 0.05;

    if (nearBoatSurface && nextHasLeftSpawn && nextCooldown <= 0) {
      return {
        isAboardBoat: true,
        hasLeftInitialBoatZone: true,
        hasLeftInitialSpawn: true,
        boardCooldownSec: 0,
        justBoarded: true,
        justDisembarked: false,
        boatX,
        diverX: boatX,
        diverY: surfaceY - 12,
        regionId: prevRegion,
        currentRegion: prevRegion,
        regionChanged: false,
      };
    }

    // Swimming never changes the ocean region!
    return {
      isAboardBoat: false,
      hasLeftInitialBoatZone: nextHasLeftSpawn,
      hasLeftInitialSpawn: nextHasLeftSpawn,
      boardCooldownSec: nextCooldown,
      justBoarded: false,
      justDisembarked: false,
      boatX,
      diverX,
      diverY,
      regionId: prevRegion,
      currentRegion: prevRegion,
      regionChanged: false,
    };
  }

  // While aboard the boat:
  // If pressing Down (wantDiveDown || effMoveY > 0.22), disembark and dive into the current ocean with a 2.0s re-board cooldown!
  if (wantDiveDown) {
    return {
      isAboardBoat: false,
      hasLeftInitialBoatZone: false,
      hasLeftInitialSpawn: false,
      boardCooldownSec: 2.0,
      justBoarded: false,
      justDisembarked: true,
      boatX,
      diverX: boatX,
      diverY: surfaceY + 110,
      regionId: prevRegion,
      currentRegion: prevRegion,
      regionChanged: false,
    };
  }

  // Steer boat Left/Right across the ocean surface
  const boatSpeed = 480;
  const nextBoatX = Math.max(
    160,
    Math.min(worldWidth - 160, boatX + effMoveX * boatSpeed * Math.max(0, dt))
  );
  const nextRegion = resolveOceanRegionByBoatX(nextBoatX);

  return {
    isAboardBoat: true,
    hasLeftInitialBoatZone: true,
    hasLeftInitialSpawn: true,
    boardCooldownSec: 0,
    justBoarded: false,
    justDisembarked: false,
    boatX: nextBoatX,
    diverX: nextBoatX,
    diverY: surfaceY - 12,
    regionId: nextRegion,
    currentRegion: nextRegion,
    regionChanged: nextRegion !== prevRegion,
  };
}

// ============================================================================
// BOAT FISHING BOBBER (낚시찌) & CAMERA FOLLOW SYSTEM
// (배 탑승 시 낚시 버튼으로 바다 아래로 낚시찌 하강 및 찌 중심 카메라 이동)
// ============================================================================

export const FISHING_BOBBER_MAX_DESCEND_SEC = 20;
export const FISHING_BOBBER_FORCED_ASCENT_SEC = 10;

export type FishingBobberPhase = 'idle' | 'descending' | 'forced_ascending';

export interface BoatFishingBobberState {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  depthMeters: number;
  biteCooldownSec: number;
  lastHookedSpeciesNameKo: string | null;
  phase?: FishingBobberPhase;
  descendRemainingSec?: number;
  forcedAscentRemainingSec?: number;
  retractStartY?: number;
}

export interface StepBoatFishingBobberParams {
  prevState: BoatFishingBobberState;
  isAboardBoat: boolean;
  boatX: number;
  surfaceY: number;
  worldWidth: number;
  worldHeight: number;
  inputX: number;
  inputY: number;
  isBoosting?: boolean;
  dt: number;
}

export function canPlayerCancelFishingBobber(bobber: BoatFishingBobberState): boolean {
  return bobber.phase !== 'forced_ascending';
}

/**
 * Pure state step for the Boat Fishing Bobber (낚시찌):
 * - Can only descend/fish for `FISHING_BOBBER_MAX_DESCEND_SEC` (20 seconds).
 * - Once 20 seconds expire, enters `'forced_ascending'` and forcibly reels back up to the boat over
 *   `FISHING_BOBBER_FORCED_ASCENT_SEC` (10 seconds), ignoring downward input until fully retrieved!
 */
export function stepBoatFishingBobber(
  params: StepBoatFishingBobberParams
): BoatFishingBobberState {
  const {
    prevState,
    isAboardBoat,
    boatX,
    surfaceY,
    worldWidth,
    worldHeight,
    inputX,
    inputY,
    isBoosting = false,
    dt,
  } = params;

  if (!isAboardBoat || !prevState.active) {
    return {
      active: false,
      x: boatX,
      y: surfaceY + 24,
      vx: 0,
      vy: 0,
      depthMeters: 0,
      biteCooldownSec: 0,
      lastHookedSpeciesNameKo: null,
      phase: 'idle',
      descendRemainingSec: FISHING_BOBBER_MAX_DESCEND_SEC,
      forcedAscentRemainingSec: 0,
      retractStartY: surfaceY + 24,
    };
  }

  const clampedDt = Math.max(0, Math.min(0.25, dt));
  const minY = surfaceY + 24;
  const maxY = worldHeight - 105;
  const biteCooldownSec = Math.max(0, prevState.biteCooldownSec - clampedDt);

  const currentPhase: FishingBobberPhase =
    prevState.phase && prevState.phase !== 'idle' ? prevState.phase : 'descending';

  // Phase 2: Mandatory 10-second Forced Ascent ("시간다되면 강제로 10초동안 올라오게 해줘")
  if (currentPhase === 'forced_ascending') {
    const prevForcedRem =
      prevState.forcedAscentRemainingSec ?? FISHING_BOBBER_FORCED_ASCENT_SEC;
    const nextForcedRem = Math.max(0, prevForcedRem - clampedDt);

    if (nextForcedRem <= 0) {
      return {
        active: false,
        x: boatX,
        y: minY,
        vx: 0,
        vy: 0,
        depthMeters: 0,
        biteCooldownSec: 0,
        lastHookedSpeciesNameKo: prevState.lastHookedSpeciesNameKo,
        phase: 'idle',
        descendRemainingSec: FISHING_BOBBER_MAX_DESCEND_SEC,
        forcedAscentRemainingSec: 0,
        retractStartY: minY,
      };
    }

    const startY = Math.max(minY, prevState.retractStartY ?? prevState.y);
    const progress =
      1 - nextForcedRem / FISHING_BOBBER_FORCED_ASCENT_SEC; // 0 -> 1 over exactly 10s
    const nextY = Math.max(minY, startY + (minY - startY) * progress);
    const nextX = prevState.x + (boatX - prevState.x) * Math.min(1, clampedDt * 2.5);
    const vy = clampedDt > 0 ? (nextY - prevState.y) / clampedDt : -150;

    return {
      active: true,
      x: nextX,
      y: nextY,
      vx: 0,
      vy,
      depthMeters: calculateDepthMeters(nextY, surfaceY),
      biteCooldownSec,
      lastHookedSpeciesNameKo: prevState.lastHookedSpeciesNameKo,
      phase: 'forced_ascending',
      descendRemainingSec: 0,
      forcedAscentRemainingSec: nextForcedRem,
      retractStartY: startY,
    };
  }

  // Phase 1: Active 20-second Descent ("20초동안만 내려갈 수 있게해줘")
  const prevDescendRem =
    prevState.descendRemainingSec ?? FISHING_BOBBER_MAX_DESCEND_SEC;
  const nextDescendRem = Math.max(0, prevDescendRem - clampedDt);

  const boostMult = isBoosting ? 1.45 : 1.0;
  const maxHorizSpeed = 240 * boostMult;
  const maxVertSpeed = 310 * boostMult;
  const defaultSinkSpeed = 165 * boostMult;

  const targetVx = Math.abs(inputX) > 0.04 ? inputX * maxHorizSpeed : 0;
  const targetVy =
    Math.abs(inputY) > 0.06 ? inputY * maxVertSpeed : defaultSinkSpeed;

  const nextVx =
    Math.abs(inputX) > 0.04
      ? prevState.vx + (targetVx - prevState.vx) * Math.min(1, clampedDt * 16)
      : prevState.vx * Math.max(0, 1 - clampedDt * 18);
  const nextVy =
    prevState.vy + (targetVy - prevState.vy) * Math.min(1, clampedDt * 16);

  const minX = Math.max(150, boatX - 580);
  const maxX = Math.min(worldWidth - 150, boatX + 580);

  const nextX = Math.max(minX, Math.min(maxX, prevState.x + nextVx * clampedDt));
  const nextY = Math.max(minY, Math.min(maxY, prevState.y + nextVy * clampedDt));
  const depthMeters = calculateDepthMeters(nextY, surfaceY);

  // If 20s descent time just ran out, transition immediately into 10s forced ascent!
  if (nextDescendRem <= 0) {
    return {
      active: true,
      x: nextX,
      y: nextY,
      vx: 0,
      vy: -Math.max(40, (nextY - minY) / FISHING_BOBBER_FORCED_ASCENT_SEC),
      depthMeters,
      biteCooldownSec,
      lastHookedSpeciesNameKo: prevState.lastHookedSpeciesNameKo,
      phase: 'forced_ascending',
      descendRemainingSec: 0,
      forcedAscentRemainingSec: FISHING_BOBBER_FORCED_ASCENT_SEC,
      retractStartY: nextY,
    };
  }

  return {
    active: true,
    x: nextX,
    y: nextY,
    vx: nextVx,
    vy: nextVy,
    depthMeters,
    biteCooldownSec,
    lastHookedSpeciesNameKo: prevState.lastHookedSpeciesNameKo,
    phase: 'descending',
    descendRemainingSec: nextDescendRem,
    forcedAscentRemainingSec: 0,
    retractStartY: nextY,
  };
}

export interface CameraTargetPointParams {
  diverX: number;
  diverY: number;
  fishingBobberActive: boolean;
  fishingBobberX: number;
  fishingBobberY: number;
  viewW: number;
  viewH: number;
  worldWidth: number;
  worldHeight: number;
}

export interface CameraTargetPointResult {
  focusX: number;
  focusY: number;
  targetCamX: number;
  targetCamY: number;
}

/**
 * Computes the camera's focus point and clamped top-left viewport coordinates (`targetCamX`, `targetCamY`).
 * When the boat fishing bobber is lowered (`fishingBobberActive === true`), the camera centers on the bobber
 * (`fishingBobberX`, `fishingBobberY`) instead of the diver/boat.
 */
export function computeCameraTargetPoint(
  params: CameraTargetPointParams
): CameraTargetPointResult {
  const {
    diverX,
    diverY,
    fishingBobberActive,
    fishingBobberX,
    fishingBobberY,
    viewW,
    viewH,
    worldWidth,
    worldHeight,
  } = params;

  const focusX = fishingBobberActive ? fishingBobberX : diverX;
  const focusY = fishingBobberActive ? fishingBobberY : diverY;
  const verticalAnchor = fishingBobberActive ? 0.5 : 0.45;

  const maxCamX = Math.max(0, worldWidth - viewW);
  const maxCamY = Math.max(0, worldHeight - viewH);

  const targetCamX = Math.max(0, Math.min(maxCamX, focusX - viewW * 0.5));
  const targetCamY = Math.max(
    0,
    Math.min(maxCamY, focusY - viewH * verticalAnchor)
  );

  return {
    focusX,
    focusY,
    targetCamX,
    targetCamY,
  };
}

// ============================================================================
// NATURAL ENEMY / RIVAL PREDATOR BRAWL & DIVER SNEAK-PAST SYSTEM
// ("천적 물고기들끼리는 서로 싸우고, 그래서 몰래 어부가 지나갈 수 있게 해주고")
// & WHALE POOP / GOLDEN AMBERGRIS SYSTEM ("고래똥도 가끔 나오게 해줘")
// ============================================================================

export const RIVAL_BRAWL_ENGAGE_RANGE_PX = 310;
export const RIVAL_BRAWL_DURATION_SEC = 4.6;
export const RIVAL_BRAWL_COOLDOWN_SEC = 2.2;

const BRAWL_PRIMARY_PREDATOR_IDS = new Set<string>([
  'white_tip_reef_shark',
  'hammerhead_shark',
  'thresher_long_shark',
  'mako_shark',
  'great_white_shark',
  'goblin_shark',
  'megalodon',
  'mosasaurus',
  'swordfish',
  'miami_sailfish',
  'barracuda',
  'sperm_whale',
  'orca_whale',
  'narwhal_whale',
  'giant_squid',
  'kraken_octopus_monster',
  'anglerfish',
  'polar_bear',
  'pufferfish',
  'lionfish',
  'african_lion',
  'white_rhino',
  'spotted_cheetah',
  'egyptian_cobra',
  'emperor_scorpion',
  'golden_eagle',
  'peregrine_falcon',
  'condor_vulture',
  'baekdusan_tiger',
  'hallasan_boar',
  'antarctic_leopard_seal',
  'alien_abyss_leviathan',
  'alien_crawler_beast',
  'alien_void_phoenix',
  'alien_plasma_jelly',
  'abyssal_gulper_eel',
  'dunkleosteus_monster',
  'fangtooth_viperfish',
  'volcanic_hydra_fish',
  'vampire_phantom_squid',
]);

const BRAWL_CAPABLE_SPECIES_IDS = new Set<string>([
  ...BRAWL_PRIMARY_PREDATOR_IDS,
  'reef_shark',
  'sawshark',
  'bluefin_tuna',
  'yellowtail_amberjack',
  'bowhead_whale',
  'gray_whale',
  'minke_whale',
  'humpback_whale',
  'blue_whale',
  'reef_squid',
  'red_king_crab',
  'african_elephant',
  'wandering_albatross',
  'pelican_sky',
  'mars_alien',
  'alpine_ibex',
  'arctic_reindeer',
  'alien_spore_stag',
  'alien_sky_manta',
]);

/**
 * Returns true if two marine species are natural enemies / territorial rivals
 * that will fight each other when they encounter one another in the ocean.
 */
export function areSpeciesNaturalRivals(
  speciesAId: string,
  speciesBId: string
): boolean {
  if (!speciesAId || !speciesBId || speciesAId === speciesBId) {
    return false;
  }
  const aCapable = BRAWL_CAPABLE_SPECIES_IDS.has(speciesAId);
  const bCapable = BRAWL_CAPABLE_SPECIES_IDS.has(speciesBId);
  if (!aCapable || !bCapable) {
    return false;
  }
  return (
    BRAWL_PRIMARY_PREDATOR_IDS.has(speciesAId) ||
    BRAWL_PRIMARY_PREDATOR_IDS.has(speciesBId)
  );
}

/**
 * Returns true when a creature is currently occupied with a natural wildlife interaction
 * (territorial fight, hunting prey, or mating courtship), allowing the player to sneak past!
 */
export function canDiverSneakPastCreature(params: {
  rivalTargetUid?: number | null;
  rivalBrawlTimer?: number;
  naturePartnerUid?: number | null;
  natureBehaviorTimer?: number;
}): boolean {
  const inRivalBrawl = Boolean(
    params.rivalTargetUid &&
      params.rivalTargetUid > 0 &&
      (params.rivalBrawlTimer ?? 0) > 0
  );
  const inNatureAct = Boolean(
    params.naturePartnerUid &&
      params.naturePartnerUid > 0 &&
      (params.natureBehaviorTimer ?? 0) > 0
  );
  return inRivalBrawl || inNatureAct;
}

const WHALE_SPECIES_IDS = new Set<string>([
  'beluga_whale',
  'narwhal_whale',
  'bowhead_whale',
  'gray_whale',
  'minke_whale',
  'humpback_whale',
  'orca_whale',
  'sperm_whale',
  'blue_whale',
]);

/**
 * Returns true if the given species is a whale that periodically produces
 * nutrient-rich whale poop / golden ambergris (`고래똥 / 황금 용연향`).
 */
export function isWhaleSpecies(speciesId: string): boolean {
  return WHALE_SPECIES_IDS.has(speciesId);
}

/**
 * Steps a whale's periodic poop timer (`고래똥 타이머`).
 * When `prevTimerSec - dt <= 0`, triggers a whale poop drop and resets the timer.
 */
export function stepWhalePoopTimer(
  prevTimerSec: number,
  dt: number,
  nextIntervalSec = 11.0
): { nextTimerSec: number; shouldSpawnPoop: boolean } {
  const remaining = prevTimerSec - Math.max(0, dt);
  if (remaining <= 0) {
    return {
      nextTimerSec: Math.max(4.0, nextIntervalSec),
      shouldSpawnPoop: true,
    };
  }
  return {
    nextTimerSec: remaining,
    shouldSpawnPoop: false,
  };
}

export interface WhalePoopCollectOutcome {
  goldEarned: number;
  oxygenBonus: number;
  titleKo: string;
  descriptionKo: string;
}

/**
 * Resolves the reward when the diver or fishing hook collects floating Whale Poop / Ambergris (`고래똥 · 용연향`).
 */
export function resolveWhalePoopCollectOutcome(
  depthMeters: number,
  whaleNameKo = '대형 고래'
): WhalePoopCollectOutcome {
  const clampedDepth = Math.max(0, Math.min(320, depthMeters));
  const goldEarned = 240 + Math.round(clampedDepth * 1.15);
  const oxygenBonus = 38;
  return {
    goldEarned,
    oxygenBonus,
    titleKo: `💩 귀한 고래똥(황금 용연향) 발견! [${whaleNameKo}]`,
    descriptionKo: `바다의 로또 용연향 채집! +${goldEarned}G 골드 & +${oxygenBonus} O2 산소 회복!`,
  };
}

// ============================================================================
// AFRICA LAND SAFARI HUNTING & SPACE BASE AIRPLANE / ROCKET MARS VOYAGE SYSTEM
// ("남아프리카 북아프리카 우주기지 지역 추가 · 아프리카 육지동물 총기 사냥 · 우주기지 비행기 조류 사냥 · 로켓 대기권 돌파 → 달 → 행성 → 화성 외계인 조우")
// ============================================================================

export type SpaceBaseVehicleMode = 'none' | 'airplane' | 'rocket';

export type RocketVoyageStage =
  | 'ground'
  | 'earth_launch'
  | 'atmosphere_break'
  | 'moon_flyby'
  | 'planetary_cruise'
  | 'mars_arrival';

export interface SpaceRocketVoyageState {
  active: boolean;
  altitudeKm: number; // 0 km (Earth Space Base) -> 1000 km (Mars Landing!)
  stage: RocketVoyageStage;
  stageTitleKo: string;
  stageSubtitleKo: string;
  marsArrived: boolean;
  alienEncountered: boolean;
  alienGreetingKo: string | null;
}

export function isAfricanLandRegion(regionId: OceanRegionId): boolean {
  return regionId === 'south_africa' || regionId === 'north_africa';
}

export function isSpaceBaseRegion(regionId: OceanRegionId): boolean {
  return regionId === 'space_base';
}

export function createInitialSpaceRocketState(): SpaceRocketVoyageState {
  return {
    active: false,
    altitudeKm: 0,
    stage: 'ground',
    stageTitleKo: '🚀 우주기지 발사대 대기 중',
    stageSubtitleKo: '로켓에 탑승하면 지구 대기권을 뚫고 달과 행성을 지나 화성으로 날아갑니다!',
    marsArrived: false,
    alienEncountered: false,
    alienGreetingKo: null,
  };
}

/**
 * Steps the Space Base Rocket voyage from Earth (0 km) -> Atmosphere Break (220 km) ->
 * Moon Flyby (450 km) -> Solar System Planets (700 km) -> Mars Landing & Alien Encounter (1000 km).
 */
export function stepSpaceRocketVoyage(
  prevState: SpaceRocketVoyageState,
  dt: number,
  isBoosting = false
): SpaceRocketVoyageState {
  if (!prevState.active) {
    return prevState;
  }

  const clampedDt = Math.max(0, Math.min(0.25, dt));
  const climbRateKmPerSec = isBoosting ? 360 : 240;
  const nextAlt = Math.min(1000, prevState.altitudeKm + climbRateKmPerSec * clampedDt);

  if (nextAlt >= 980) {
    return {
      active: true,
      altitudeKm: 1000,
      stage: 'mars_arrival',
      stageTitleKo: '🔴 화성(Mars) 착륙 성공! 👽 화성 외계인과 조우!',
      stageSubtitleKo:
        '지구 대기권 돌파 → 달(Moon) → 태양계 행성들을 지나 붉은 행성 화성에 도착했습니다!',
      marsArrived: true,
      alienEncountered: true,
      alienGreetingKo:
        '👽 화성 외계인: "삐리삐리! 지구에서 온 사냥꾼 환영한다! 화성 특산 코스믹 보물과 은하 유물를 선물하마!"',
    };
  }

  if (nextAlt >= 680) {
    return {
      active: true,
      altitudeKm: nextAlt,
      stage: 'planetary_cruise',
      stageTitleKo: `🪐 태양계 행성 지대 통과 중! (고도 ${Math.round(nextAlt)}km / 화성까지 ${Math.max(1, 1000 - Math.round(nextAlt))}km)`,
      stageSubtitleKo: '금성·목성·토성의 황금 고리를 지나 화성(Mars) 궤도로 진입하고 있습니다!',
      marsArrived: false,
      alienEncountered: false,
      alienGreetingKo: null,
    };
  }

  if (nextAlt >= 440) {
    return {
      active: true,
      altitudeKm: nextAlt,
      stage: 'moon_flyby',
      stageTitleKo: `🌕 달(Moon) 궤도 경유 중! (고도 ${Math.round(nextAlt)}km)`,
      stageSubtitleKo: '지구 밖 달의 크레이터 궤도를 스쳐 지나 행성 간 우주 항로로 나아갑니다!',
      marsArrived: false,
      alienEncountered: false,
      alienGreetingKo: null,
    };
  }

  if (nextAlt >= 210) {
    return {
      active: true,
      altitudeKm: nextAlt,
      stage: 'atmosphere_break',
      stageTitleKo: `🌏 대기권 돌파! 우주 궤도 진입 (고도 ${Math.round(nextAlt)}km)`,
      stageSubtitleKo: '지구의 푸른 대기권을 뚫고 무중력 우주 공간으로 치솟았습니다! 다음 목적지: 달(Moon)',
      marsArrived: false,
      alienEncountered: false,
      alienGreetingKo: null,
    };
  }

  return {
    active: true,
    altitudeKm: nextAlt,
    stage: 'earth_launch',
    stageTitleKo: `🚀 로켓 점화! 성층권 수직 상승 중 (고도 ${Math.round(nextAlt)}km)`,
    stageSubtitleKo: '우주기지 발사대에서 점화하여 구름과 성층권을 뚫고 하늘 높이 올라갑니다!',
    marsArrived: false,
    alienEncountered: false,
    alienGreetingKo: null,
  };
}

export function getRegionalWeaponLabel(
  regionId: OceanRegionId,
  spaceVehicleMode: SpaceBaseVehicleMode,
  selectedWeapon: WeaponType
): {
  buttonLabelKo: string;
  weaponBadgeKo: string;
  isFirearmMode: boolean;
} {
  if (isAfricanLandRegion(regionId)) {
    return {
      buttonLabelKo: '🔫 사냥총 발사 [Space]',
      weaponBadgeKo: '사파리 대구경 사냥총 ∞',
      isFirearmMode: true,
    };
  }
  if (isSpaceBaseRegion(regionId)) {
    if (spaceVehicleMode === 'airplane') {
      return {
        buttonLabelKo: '✈️ 기관포 조류사냥 [Space]',
        weaponBadgeKo: '비행기 조류 사냥 기관포 ∞',
        isFirearmMode: true,
      };
    }
    if (spaceVehicleMode === 'rocket') {
      return {
        buttonLabelKo: '🚀 로켓 부스터/교신 [Space]',
        weaponBadgeKo: '화성 탐사 로켓 플라즈마 ∞',
        isFirearmMode: true,
      };
    }
    return {
      buttonLabelKo: '🔫 대공 라이플 발사 [Space]',
      weaponBadgeKo: '우주기지 조류 사냥총 ∞',
      isFirearmMode: true,
    };
  }
  return {
    buttonLabelKo: '작살 발사 [Space]',
    weaponBadgeKo: WEAPON_CATALOG[selectedWeapon].nameKo,
    isFirearmMode: false,
  };
}

export type RegionEnvironmentDomain = 'ocean' | 'land' | 'sky';

export const LAND_HORIZON_Y = 230;
export const LAND_WORLD_HEIGHT = 1760;
export const SKY_RUNWAY_GROUND_Y = 1660;
export const SKY_WORLD_HEIGHT = 1780;

/**
 * Classifies each region into its true physical hunting domain:
 * - `'ocean'` (`arctic`, `antarctic`, `coral_trench`, `hawaii`, `miami`): Underwater Scuba Diving & Boat Fishing
 * - `'land'` (`south_africa`, `north_africa`): Terrestrial Ground Safari / Sahara Desert Rifle Hunting (지상 사냥)
 * - `'sky'` (`space_base`): High-Altitude Airborne Sky Bird Hunting & Space Rocket Mars Voyage (상공 조류 사냥 & 우주 항해)
 */
export function getRegionEnvironmentDomain(regionId: OceanRegionId): RegionEnvironmentDomain {
  if (isAfricanLandRegion(regionId)) {
    return 'land';
  }
  if (isSpaceBaseRegion(regionId)) {
    return 'sky';
  }
  return 'ocean';
}

export interface RegionPlayfieldBounds {
  domain: RegionEnvironmentDomain;
  minPlayerY: number;
  maxPlayerY: number;
  defaultSpawnY: number;
  worldRenderHeight: number;
  horizonOrGroundY: number;
}

/**
 * Computes the playable Y arena bounds, default spawn Y, and camera world height for each domain:
 * - `'land'` (Africa): Walkable ground plains from `LAND_HORIZON_Y + 38` (`268`) to `1690`, spawning on the ground at `520`.
 * - `'sky'` (Space Base): Open sky ABOVE `SKY_RUNWAY_GROUND_Y` (`1660`), flying freely between `145` (high stratosphere) and `1595` (above runway), spawning airborne at `920` (~1,036m altitude).
 * - `'ocean'`: Underwater column from `surfaceY - 10` down to `oceanWorldHeight - 80`.
 */
export function getRegionPlayfieldBounds(
  regionId: OceanRegionId,
  surfaceY = 120,
  oceanWorldHeight = 4640
): RegionPlayfieldBounds {
  const domain = getRegionEnvironmentDomain(regionId);
  if (domain === 'land') {
    return {
      domain: 'land',
      minPlayerY: LAND_HORIZON_Y + 38,
      maxPlayerY: LAND_WORLD_HEIGHT - 70,
      defaultSpawnY: 520,
      worldRenderHeight: LAND_WORLD_HEIGHT,
      horizonOrGroundY: LAND_HORIZON_Y,
    };
  }
  if (domain === 'sky') {
    return {
      domain: 'sky',
      minPlayerY: 145,
      maxPlayerY: SKY_RUNWAY_GROUND_Y - 65,
      defaultSpawnY: 920,
      worldRenderHeight: SKY_WORLD_HEIGHT,
      horizonOrGroundY: SKY_RUNWAY_GROUND_Y,
    };
  }
  return {
    domain: 'ocean',
    minPlayerY: surfaceY - 10,
    maxPlayerY: oceanWorldHeight - 80,
    defaultSpawnY: surfaceY + 95,
    worldRenderHeight: oceanWorldHeight,
    horizonOrGroundY: surfaceY,
  };
}

/**
 * Maps a spawner spec's `[minDepthMeters, maxDepthMeters]` (`0..312`) into actual Y world pixel coordinates:
 * - `'ocean'`: Deepens downward below `surfaceY` (`surfaceY + m * 14`).
 * - `'land'` (Africa Ground): Spreads animals across the walkable savanna/desert plains (`280 .. 1650`).
 * - `'sky'` (Space Base Sky): Inverted sky altitude! Zone 1 (`5..42`) flies in lower sky (`1240..1555`) above the Space Base runway,
 *   while Zone 5 apex raptors (`236..308`) soar in the high-altitude upper sky (`165..485`)!
 */
export function computeCreatureVerticalBandPx(
  regionId: OceanRegionId,
  minDepthMeters: number,
  maxDepthMeters: number,
  surfaceY = 120,
  oceanWorldHeight = 4640
): { minY: number; maxY: number } {
  const domain = getRegionEnvironmentDomain(regionId);
  if (domain === 'land') {
    const groundTop = LAND_HORIZON_Y + 50; // 280
    const groundBottom = LAND_WORLD_HEIGHT - 110; // 1650
    const span = groundBottom - groundTop;
    const minY = Math.round(groundTop + (Math.max(0, minDepthMeters) / 312) * span);
    const maxY = Math.max(
      minY + 75,
      Math.round(groundTop + (Math.min(312, maxDepthMeters) / 312) * span)
    );
    return { minY, maxY: Math.min(groundBottom, maxY) };
  }
  if (domain === 'sky') {
    const skyTop = 165;
    const skyBottom = SKY_RUNWAY_GROUND_Y - 95; // 1565
    const span = skyBottom - skyTop;
    // Higher zone numbers = higher sky altitude = smaller Y coordinate!
    const highY = Math.round(skyBottom - (Math.min(312, maxDepthMeters) / 312) * span);
    const lowY = Math.round(skyBottom - (Math.max(0, minDepthMeters) / 312) * span);
    const minY = Math.max(skyTop, Math.min(highY, lowY - 75));
    const maxY = Math.min(skyBottom, Math.max(lowY, minY + 75));
    return { minY, maxY };
  }
  const minY = surfaceY + minDepthMeters * 14;
  const maxY = Math.min(oceanWorldHeight - 110, surfaceY + maxDepthMeters * 14);
  return { minY, maxY: Math.max(minY + 70, maxY) };
}

/**
 * Returns the exclusive Martian Alien delegation spawned when the Space Rocket lands on Mars (`mars_arrival`).
 */
export function getMarsAlienEncounterRoster(): RegionalSpeciesSpawnSpec[] {
  return [
    { speciesId: 'mars_alien', count: 6, minDepthMeters: 25, maxDepthMeters: 120, isSignatureSurfaceOrUpper: true },
    { speciesId: 'mars_alien', count: 6, minDepthMeters: 125, maxDepthMeters: 240, isSignatureSurfaceOrUpper: true },
  ];
}

export interface RegionHudReadout {
  gaugePrefix: string;
  locationBadgeText: string;
  drainsOxygenByDepth: boolean;
  altitudeOrDistanceMeters: number;
}

/**
 * Computes domain-accurate HUD readouts so terrestrial ground hunting shows `'HP'` & `'지상 사바나 / 사막'`,
 * airborne sky hunting shows `'기체'` & `'상공 Xm'` (increasing upward), and ocean diving shows `'O2'` & `'Xm'`.
 */
export function computeRegionHudReadout(params: {
  regionId: OceanRegionId;
  playerY: number;
  surfaceY: number;
  fishingBobberActive: boolean;
  fishingBobberDepthMeters: number;
  spaceVehicleMode: SpaceBaseVehicleMode;
  rocketState: SpaceRocketVoyageState;
}): RegionHudReadout {
  const {
    regionId,
    playerY,
    surfaceY,
    fishingBobberActive,
    fishingBobberDepthMeters,
    spaceVehicleMode,
    rocketState,
  } = params;
  const domain = getRegionEnvironmentDomain(regionId);

  if (domain === 'land') {
    const distM = Math.max(0, Math.round((playerY - LAND_HORIZON_Y) * 0.35));
    return {
      gaugePrefix: 'HP',
      locationBadgeText:
        regionId === 'south_africa' ? `지상 ${distM}m` : `사막 ${distM}m`,
      drainsOxygenByDepth: false,
      altitudeOrDistanceMeters: distM,
    };
  }

  if (domain === 'sky') {
    if (spaceVehicleMode === 'rocket' && rocketState.active) {
      const km = Math.round(rocketState.altitudeKm);
      return {
        gaugePrefix: '기체',
        locationBadgeText: rocketState.marsArrived ? '🔴 화성 지상' : `우주 ${km}km`,
        drainsOxygenByDepth: false,
        altitudeOrDistanceMeters: km * 1000,
      };
    }
    const skyAltMeters = Math.max(50, Math.round((SKY_RUNWAY_GROUND_Y - playerY) * 1.4));
    return {
      gaugePrefix: '기체',
      locationBadgeText: `상공 ${skyAltMeters}m`,
      drainsOxygenByDepth: false,
      altitudeOrDistanceMeters: skyAltMeters,
    };
  }

  const depthM = fishingBobberActive
    ? fishingBobberDepthMeters
    : calculateDepthMeters(playerY, surfaceY);
  return {
    gaugePrefix: 'O2',
    locationBadgeText: `${depthM}m`,
    drainsOxygenByDepth: true,
    altitudeOrDistanceMeters: depthM,
  };
}

// ============================================================================
// LAWS OF NATURE WILDLIFE ECOSYSTEM SYSTEM
// ("동물들이 서로 싸우기도하고 사랑도 하고 잡아먹기도하고 자연의 법칙대로 행동하게 해줘. 주인공을 공격도 하고")
// ============================================================================

export type TrophicRole = 'herbivore_prey' | 'mesopredator' | 'apex_predator';

export type NaturalBehaviorMode =
  | 'none'
  | 'fighting'
  | 'hunting_prey'
  | 'fleeing_predator'
  | 'courting_love';

export const ECOSYSTEM_PREDATION_RANGE_PX = 345;
export const ECOSYSTEM_COURTSHIP_RANGE_PX = 280;
export const ECOSYSTEM_COURTSHIP_DURATION_SEC = 2.8;
export const ECOSYSTEM_PREDATION_DURATION_SEC = 6.2;
export const ECOSYSTEM_HUNGER_COOLDOWN_SEC = 8.0;
export const ECOSYSTEM_LOVE_COOLDOWN_SEC = 10.5;
export const ECOSYSTEM_MAX_POPULATION = 32;

const APEX_PREDATOR_SPECIES_IDS = new Set<string>([
  'reef_shark',
  'mako_shark',
  'great_white_shark',
  'goblin_shark',
  'thresher_long_shark',
  'megalodon',
  'mosasaurus',
  'orca_whale',
  'sperm_whale',
  'kraken_octopus_monster',
  'polar_bear',
  'antarctic_leopard_seal',
  'baekdusan_tiger',
  'african_lion',
  'spotted_cheetah',
  'egyptian_cobra',
  'golden_eagle',
  'peregrine_falcon',
  'condor_vulture',
  'alien_abyss_leviathan',
  'alien_crawler_beast',
  'alien_void_phoenix',
  'dunkleosteus_monster',
  'volcanic_hydra_fish',
  'abyssal_gulper_eel',
]);

const MESOPREDATOR_SPECIES_IDS = new Set<string>([
  'sawshark',
  'hammerhead_shark',
  'barracuda',
  'swordfish',
  'miami_sailfish',
  'narwhal_whale',
  'giant_squid',
  'giant_octopus',
  'red_king_crab',
  'pufferfish',
  'lionfish',
  'reef_squid',
  'stingray',
  'sea_urchin_jelly',
  'yellowfin_tuna',
  'bluefin_tuna',
  'white_rhino',
  'hallasan_boar',
  'african_elephant',
  'emperor_scorpion',
  'pelican_sky',
  'wandering_albatross',
  'mars_alien',
  'alien_plasma_jelly',
  'fangtooth_viperfish',
  'vampire_phantom_squid',
  'sea_angel_clione',
]);

const UNEDIBLE_COLOSSAL_SPECIES_IDS = new Set<string>([
  'white_rhino',
  'african_elephant',
  'whale_shark',
  'humpback_whale',
  'sperm_whale',
  'gray_whale',
  'bowhead_whale',
  'blue_whale',
  'minke_whale',
  'orca_whale',
  'megalodon',
  'mosasaurus',
  'kraken_octopus_monster',
  'giant_squid',
  'dunkleosteus_monster',
  'volcanic_hydra_fish',
]);

/**
 * Returns the ecological food-chain tier of any creature across ocean, land, and sky.
 */
export function getSpeciesTrophicRole(speciesId: string): TrophicRole {
  if (APEX_PREDATOR_SPECIES_IDS.has(speciesId)) {
    return 'apex_predator';
  }
  if (MESOPREDATOR_SPECIES_IDS.has(speciesId)) {
    return 'mesopredator';
  }
  return 'herbivore_prey';
}

/**
 * Determines whether `predatorId` naturally hunts and eats `preyId` in the food chain:
 * - Same species never cannibalize each other (they court/mate instead).
 * - Colossal armored giants (elephants, rhinos, great whales, bosses) are fought as territorial rivals, not swallowed as prey.
 * - Apex predators hunt `herbivore_prey` and smaller `mesopredator` species (`preyRadius <= predatorRadius * 1.18`).
 * - Carnivorous mesopredators (excluding herbivorous armored rhinos/elephants) hunt smaller `herbivore_prey` (`preyRadius <= predatorRadius * 0.92`).
 */
export function canPredatorEatPrey(predatorId: string, preyId: string): boolean {
  if (!predatorId || !preyId || predatorId === preyId) {
    return false;
  }
  if (UNEDIBLE_COLOSSAL_SPECIES_IDS.has(preyId)) {
    return false;
  }
  // Herbivorous land titans (rhino, elephant) fight rivals for territory but do not eat meat!
  if (predatorId === 'white_rhino' || predatorId === 'african_elephant') {
    return false;
  }

  const predRole = getSpeciesTrophicRole(predatorId);
  const preyRole = getSpeciesTrophicRole(preyId);
  if (predRole === 'herbivore_prey') {
    return false;
  }

  const predSpec = FISH_CATALOG.find((s) => s.id === predatorId);
  const preySpec = FISH_CATALOG.find((s) => s.id === preyId);
  const predR = predSpec?.radius ?? 26;
  const preyR = preySpec?.radius ?? 18;

  if (predRole === 'apex_predator') {
    if (preyRole === 'herbivore_prey') {
      return preyR <= predR * 1.25;
    }
    if (preyRole === 'mesopredator') {
      return preyR <= predR * 0.95;
    }
    return false;
  }

  // Mesopredator hunting smaller herbivore/prey fish or small desert creatures
  if (predRole === 'mesopredator' && preyRole === 'herbivore_prey') {
    return preyR <= predR * 0.92;
  }

  return false;
}

/**
 * Determines whether two creatures of the same species can engage in courtship love (`💕 사랑·구애`)
 * and produce a baby juvenile (`🍼 새끼 탄생`).
 */
export function canSpeciesMateInLove(params: {
  speciesAId: string;
  speciesBId: string;
  isAJuvenile?: boolean;
  isBJuvenile?: boolean;
  currentPopulation?: number;
  maxPopulation?: number;
}): boolean {
  const {
    speciesAId,
    speciesBId,
    isAJuvenile = false,
    isBJuvenile = false,
    currentPopulation = 20,
    maxPopulation = ECOSYSTEM_MAX_POPULATION,
  } = params;
  if (!speciesAId || speciesAId !== speciesBId) {
    return false;
  }
  if (isAJuvenile || isBJuvenile) {
    return false;
  }
  return currentPopulation < maxPopulation;
}

/**
 * Classifies how `actorId` naturally reacts upon encountering `otherId`:
 * 1. `'courting_love'`: Same species adults ready to fall in love & produce offspring (`💕`).
 * 2. `'hunting_prey'`: Hungry predator stalking & devouring natural prey (`🍖`).
 * 3. `'fleeing_predator'`: Prey fleeing a natural predator (`💨`).
 * 4. `'fighting'`: Rival predators or territorial titans clashing (`⚔️`).
 * 5. `'none'`: Peaceful coexistence.
 */
export function classifyNaturalEncounter(params: {
  actorId: string;
  otherId: string;
  actorIsJuvenile?: boolean;
  otherIsJuvenile?: boolean;
  actorHungry?: boolean;
  actorReadyForLove?: boolean;
  otherReadyForLove?: boolean;
  currentPopulation?: number;
}): NaturalBehaviorMode {
  const {
    actorId,
    otherId,
    actorIsJuvenile = false,
    otherIsJuvenile = false,
    actorHungry = true,
    actorReadyForLove = true,
    otherReadyForLove = true,
    currentPopulation = 20,
  } = params;

  if (
    actorReadyForLove &&
    otherReadyForLove &&
    canSpeciesMateInLove({
      speciesAId: actorId,
      speciesBId: otherId,
      isAJuvenile: actorIsJuvenile,
      isBJuvenile: otherIsJuvenile,
      currentPopulation,
    })
  ) {
    return 'courting_love';
  }

  if (actorHungry && canPredatorEatPrey(actorId, otherId)) {
    return 'hunting_prey';
  }

  if (canPredatorEatPrey(otherId, actorId)) {
    return 'fleeing_predator';
  }

  if (areSpeciesNaturalRivals(actorId, otherId)) {
    return 'fighting';
  }

  return 'none';
}

export interface PredationBiteOutcome {
  biteDamage: number;
  nextPreyHp: number;
  preyDevoured: boolean;
  nextPredatorHp: number;
  nextPredatorGrowthScale: number;
}

/**
 * Resolves a predator's bite against a hunted prey animal.
 * When `nextPreyHp <= 0`, `preyDevoured` is `true` — the prey is eaten, healing the predator
 * and slightly increasing its body scale (`growthScale` up to `1.25x`).
 */
export function resolvePredationBiteOutcome(params: {
  predatorMaxHp: number;
  predatorHp: number;
  predatorGrowthScale?: number;
  preyMaxHp: number;
  preyHp: number;
}): PredationBiteOutcome {
  const {
    predatorMaxHp,
    predatorHp,
    predatorGrowthScale = 1.0,
    preyMaxHp,
    preyHp,
  } = params;

  const biteDamage = Math.max(10, Math.ceil(preyMaxHp * 0.48));
  const nextPreyHp = Math.max(0, preyHp - biteDamage);
  const preyDevoured = nextPreyHp <= 0;

  const healAmount = preyDevoured ? Math.ceil(predatorMaxHp * 0.4) : 0;
  const nextPredatorHp = Math.min(predatorMaxHp, predatorHp + healAmount);
  const nextPredatorGrowthScale = preyDevoured
    ? Math.min(1.25, predatorGrowthScale + 0.08)
    : predatorGrowthScale;

  return {
    biteDamage,
    nextPreyHp,
    preyDevoured,
    nextPredatorHp,
    nextPredatorGrowthScale,
  };
}

/**
 * Steps a newborn juvenile creature's natural growth (`0.58` -> `1.0` adult scale).
 */
export function stepJuvenileGrowth(
  prevGrowthScale: number,
  isJuvenile: boolean,
  dt: number
): { growthScale: number; isJuvenile: boolean; justMatured: boolean } {
  if (!isJuvenile) {
    return {
      growthScale: prevGrowthScale > 0 ? prevGrowthScale : 1.0,
      isJuvenile: false,
      justMatured: false,
    };
  }
  const nextScale = Math.min(1.0, Math.max(0.55, prevGrowthScale) + Math.max(0, dt) * 0.035);
  const matured = nextScale >= 0.999;
  return {
    growthScale: matured ? 1.0 : nextScale,
    isJuvenile: !matured,
    justMatured: matured,
  };
}

// ============================================================================
// UNIFIED 3-DOMAIN (바다 · 땅 · 하늘) + HORIZONTAL BIOME TRANSITION +
// ATMOSPHERE / SPACESHIP BREAKTHROUGH / MULTI-PLANET ECOSYSTEM SYSTEM
// ============================================================================

export type PlanetId = 'earth' | 'mars' | 'aquaris' | 'xenovia';

export type EarthSeaZoneId = 'arctic' | 'antarctic' | 'coral_trench' | 'hawaii' | 'miami';

export type EarthLandZoneId =
  | 'arctic_land'
  | 'mountain_zone'
  | 'south_africa'
  | 'north_africa'
  | 'antarctic_land';

export type AtmosphereLayerId =
  | 'troposphere'
  | 'stratosphere'
  | 'mesosphere'
  | 'outer_space';

export type SkyCraftMode = 'sky_suit_or_plane' | 'spaceship';

export interface PlanetProfile {
  id: PlanetId;
  nameKo: string;
  badgeEmoji: string;
  isAlienPlanet: boolean;
  spaceX: number;
  spaceY: number;
  spaceRadius: number;
  ringColor: string | null;
  surfaceTint: string;
  skyTopColor: string;
  skyMidColor: string;
  seaTopColor: string;
  seaDeepColor: string;
  landSkyColor: string;
  landGroundTopColor: string;
  landGroundBottomColor: string;
  seaZoneNamesKo: [string, string];
  landZoneNamesKo: [string, string];
  skyNameKo: string;
}

export const PLANET_CATALOG: readonly PlanetProfile[] = [
  {
    id: 'earth',
    nameKo: '지구 (Earth)',
    badgeEmoji: '🌍',
    isAlienPlanet: false,
    spaceX: 360,
    spaceY: 560,
    spaceRadius: 88,
    ringColor: null,
    surfaceTint: '#38bdf8',
    skyTopColor: '#0284c7',
    skyMidColor: '#38bdf8',
    seaTopColor: '#0284c7',
    seaDeepColor: '#041628',
    landSkyColor: '#fef08a',
    landGroundTopColor: '#eab308',
    landGroundBottomColor: '#713f12',
    seaZoneNamesKo: ['에메랄드 해구', '태평양 산호해'],
    landZoneNamesKo: ['사바나 초원', '고산 산악지대'],
    skyNameKo: '지구 대기권',
  },
  {
    id: 'mars',
    nameKo: '화성 (Mars)',
    badgeEmoji: '🔴',
    isAlienPlanet: true,
    spaceX: 850,
    spaceY: 470,
    spaceRadius: 76,
    ringColor: 'rgba(251, 146, 60, 0.45)',
    surfaceTint: '#ea580c',
    skyTopColor: '#451a03',
    skyMidColor: '#9a3412',
    seaTopColor: '#7c2d12',
    seaDeepColor: '#1c1917',
    landSkyColor: '#fdba74',
    landGroundTopColor: '#c2410c',
    landGroundBottomColor: '#431407',
    seaZoneNamesKo: ['화성 적색 지하해', '화성 열수 용암해'],
    landZoneNamesKo: ['화성 올림푸스 분지', '화성 붉은 협곡 평원'],
    skyNameKo: '화성 붉은 대기권',
  },
  {
    id: 'aquaris',
    nameKo: '아쿠아리스 (외계 해양행성)',
    badgeEmoji: '🔵',
    isAlienPlanet: true,
    spaceX: 1310,
    spaceY: 580,
    spaceRadius: 84,
    ringColor: 'rgba(34, 211, 238, 0.55)',
    surfaceTint: '#06b6d4',
    skyTopColor: '#083344',
    skyMidColor: '#0e7490',
    seaTopColor: '#06b6d4',
    seaDeepColor: '#020617',
    landSkyColor: '#67e8f9',
    landGroundTopColor: '#0d9488',
    landGroundBottomColor: '#134e4a',
    seaZoneNamesKo: ['아쿠아리스 발광 산호해', '아쿠아리스 심연 해구'],
    landZoneNamesKo: ['아쿠아리스 산호 대륙', '아쿠아리스 크리스탈 군도'],
    skyNameKo: '아쿠아리스 네온 대기권',
  },
  {
    id: 'xenovia',
    nameKo: '제노비아 (외계 성운행성)',
    badgeEmoji: '🟣',
    isAlienPlanet: true,
    spaceX: 1710,
    spaceY: 440,
    spaceRadius: 82,
    ringColor: 'rgba(192, 132, 252, 0.6)',
    surfaceTint: '#a855f7',
    skyTopColor: '#2e1065',
    skyMidColor: '#6b21a8',
    seaTopColor: '#7e22ce',
    seaDeepColor: '#0f0728',
    landSkyColor: '#e9d5ff',
    landGroundTopColor: '#6d28d9',
    landGroundBottomColor: '#2e1065',
    seaZoneNamesKo: ['제노비아 보라 수정해', '제노비아 성운 소용돌이해'],
    landZoneNamesKo: ['제노비아 포자 정글', '제노비아 수정 고원'],
    skyNameKo: '제노비아 오로라 대기권',
  },
];

export function getPlanetProfile(planetId: PlanetId): PlanetProfile {
  return PLANET_CATALOG.find((p) => p.id === planetId) ?? PLANET_CATALOG[0];
}

export const EARTH_SEA_ZONE_ORDER: readonly EarthSeaZoneId[] = [
  'arctic',
  'antarctic',
  'coral_trench',
  'hawaii',
  'miami',
];

export interface EarthLandZoneProfile {
  id: EarthLandZoneId;
  nameKo: string;
  shortNameKo: string;
  badgeEmoji: string;
  skyTopColor: string;
  skyHorizonColor: string;
  groundTopColor: string;
  groundMidColor: string;
  groundDeepColor: string;
  subtitleKo: string;
}

export const EARTH_LAND_ZONE_ORDER: readonly EarthLandZoneId[] = [
  'arctic_land',
  'mountain_zone',
  'south_africa',
  'north_africa',
  'antarctic_land',
];

export const EARTH_LAND_ZONES: Record<EarthLandZoneId, EarthLandZoneProfile> = {
  arctic_land: {
    id: 'arctic_land',
    nameKo: '북극 땅 (북극 설원·툰드라)',
    shortNameKo: '북극 땅',
    badgeEmoji: '❄️',
    skyTopColor: '#bae6fd',
    skyHorizonColor: '#e0f2fe',
    groundTopColor: '#f1f5f9',
    groundMidColor: '#cbd5e1',
    groundDeepColor: '#64748b',
    subtitleKo: '북극곰 · 북극여우 · 북극 순록 설원 지상 사냥',
  },
  mountain_zone: {
    id: 'mountain_zone',
    nameKo: '산악지대 (고산 바위능선)',
    shortNameKo: '산악지대',
    badgeEmoji: '🏔️',
    skyTopColor: '#93c5fd',
    skyHorizonColor: '#dbeafe',
    groundTopColor: '#4d7c0f',
    groundMidColor: '#57534e',
    groundDeepColor: '#292524',
    subtitleKo: '설산 호랑이 · 야생 흑멧돼지 · 고산 산양 · 검독수리 사냥',
  },
  south_africa: {
    id: 'south_africa',
    nameKo: '사바나 초원 (아프리카 대초원)',
    shortNameKo: '사바나 초원',
    badgeEmoji: '🌿',
    skyTopColor: '#fef08a',
    skyHorizonColor: '#fde047',
    groundTopColor: '#eab308',
    groundMidColor: '#ca8a04',
    groundDeepColor: '#713f12',
    subtitleKo: '사자 · 코끼리 · 기린 · 얼룩말 · 코뿔소 · 치타 초원 사냥',
  },
  north_africa: {
    id: 'north_africa',
    nameKo: '사하라 초원·사막 (오아시스 사구)',
    shortNameKo: '사하라 사막',
    badgeEmoji: '🏜️',
    skyTopColor: '#fed7aa',
    skyHorizonColor: '#fdba74',
    groundTopColor: '#f59e0b',
    groundMidColor: '#d97706',
    groundDeepColor: '#78350f',
    subtitleKo: '낙타 · 사막여우 · 대왕전갈 · 코브라 · 오릭스 · 타조 사냥',
  },
  antarctic_land: {
    id: 'antarctic_land',
    nameKo: '남극 땅 (남극 대륙 빙원)',
    shortNameKo: '남극 땅',
    badgeEmoji: '🧊',
    skyTopColor: '#93c5fd',
    skyHorizonColor: '#e0f2fe',
    groundTopColor: '#e2e8f0',
    groundMidColor: '#93c5fd',
    groundDeepColor: '#1e3a8a',
    subtitleKo: '황제펭귄 · 남극 표범물범 · 신천옹 남극 대륙 사냥',
  },
};

export const HORIZONTAL_ZONE_EDGE_MARGIN_PX = 95;

/**
 * Steps Left/Right horizontal zone transitions in Sea (`바다 좌우 이동하면 해역변경`) or Land (`땅 좌우 이동하면 초원/산악/남극/북극 변경`).
 * When crossing the left edge (`playerX <= 95`) or right edge (`playerX >= worldWidth - 95`),
 * wraps the player cleanly onto the opposite side of the newly entered zone!
 */
export function stepHorizontalZoneTransition<T extends string>(params: {
  orderedZones: readonly T[];
  currentZone: T;
  playerX: number;
  moveX: number;
  worldWidth: number;
}): {
  nextZone: T;
  nextPlayerX: number;
  zoneChanged: boolean;
  direction: -1 | 0 | 1;
} {
  const { orderedZones, currentZone, playerX, moveX, worldWidth } = params;
  const idx = Math.max(0, orderedZones.indexOf(currentZone));

  if (playerX <= HORIZONTAL_ZONE_EDGE_MARGIN_PX && moveX < -0.05) {
    const nextIdx = (idx - 1 + orderedZones.length) % orderedZones.length;
    return {
      nextZone: orderedZones[nextIdx],
      nextPlayerX: worldWidth - HORIZONTAL_ZONE_EDGE_MARGIN_PX - 65,
      zoneChanged: true,
      direction: -1,
    };
  }

  if (playerX >= worldWidth - HORIZONTAL_ZONE_EDGE_MARGIN_PX && moveX > 0.05) {
    const nextIdx = (idx + 1) % orderedZones.length;
    return {
      nextZone: orderedZones[nextIdx],
      nextPlayerX: HORIZONTAL_ZONE_EDGE_MARGIN_PX + 65,
      zoneChanged: true,
      direction: 1,
    };
  }

  return {
    nextZone: currentZone,
    nextPlayerX: playerX,
    zoneChanged: false,
    direction: 0,
  };
}

// Sky + Multi-Layer Atmosphere + Outer Space constants
export const SKY_EXTENDED_WORLD_HEIGHT = 3200;
export const SKY_GROUND_SURFACE_Y = 3020;
export const SKY_LANDING_TRIGGER_Y = 2945;
export const SKY_TROPOSPHERE_TOP_Y = 2320;
export const SKY_STRATOSPHERE_TOP_Y = 1680;
export const SPACE_BREAKTHROUGH_Y = 1080;

export function resolveAtmosphereLayerByY(playerY: number): AtmosphereLayerId {
  if (playerY < SPACE_BREAKTHROUGH_Y) {
    return 'outer_space';
  }
  if (playerY < SKY_STRATOSPHERE_TOP_Y) {
    return 'mesosphere';
  }
  if (playerY < SKY_TROPOSPHERE_TOP_Y) {
    return 'stratosphere';
  }
  return 'troposphere';
}

export function getAtmosphereLayerLabelKo(
  layer: AtmosphereLayerId,
  planetId: PlanetId = 'earth'
): string {
  const planet = getPlanetProfile(planetId);
  switch (layer) {
    case 'outer_space':
      return '🌌 우주 궤도 (대기권 돌파 · 행성 항해)';
    case 'mesosphere':
      return `🌠 ${planet.badgeEmoji} 상층 대기권 (열권·중간권)`;
    case 'stratosphere':
      return `✈️ ${planet.badgeEmoji} 중층 대기권 (성층권)`;
    case 'troposphere':
    default:
      return `☁️ ${planet.badgeEmoji} 저층 대기권 (대류권 · 착륙 가능)`;
  }
}

export interface SkyAndSpaceStepResult {
  nextPlanetId: PlanetId;
  nextDomain: RegionEnvironmentDomain;
  nextAtmosphereLayer: AtmosphereLayerId;
  nextCraftMode: SkyCraftMode;
  showSurroundingPlanets: boolean;
  justBrokeAtmosphereToSpace: boolean;
  enteredPlanetAtmosphere: PlanetId | null;
  landedOnGround: boolean;
  nextPlayerX: number;
  nextPlayerY: number;
  nextPlanetEntryCooldownSec: number;
}

/**
 * Pure state machine governing Sky & Outer Space rules:
 * 1. `하늘 상하 이동하면 대기권 변경`: Moving vertically updates `troposphere` <-> `stratosphere` <-> `mesosphere` <-> `outer_space`.
 * 2. `대기권 돌파하면 우주선으로 변경` & `주변 행성들 표시`: Crossing `playerY < SPACE_BREAKTHROUGH_Y` transforms craft into `'spaceship'` and displays surrounding planets.
 * 3. `행성 입장하면 대기권입장`: Flying the spaceship into any planet in `PLANET_CATALOG` enters that planet's upper atmosphere (`y = 1360`, `domain = 'sky'`).
 * 4. `대기권 착륙하면 땅으로 이동`: Descending in the atmosphere to `playerY >= SKY_LANDING_TRIGGER_Y` lands on `currentPlanetId`'s Land (`domain = 'land'`).
 */
export function stepSkyAtmosphereAndSpaceTransition(params: {
  currentPlanetId: PlanetId;
  prevAtmosphereLayer: AtmosphereLayerId;
  prevCraftMode: SkyCraftMode;
  playerX: number;
  playerY: number;
  moveY: number;
  planetEntryCooldownSec: number;
  dt: number;
}): SkyAndSpaceStepResult {
  const {
    currentPlanetId,
    prevAtmosphereLayer,
    prevCraftMode,
    playerX,
    playerY,
    moveY,
    planetEntryCooldownSec,
    dt,
  } = params;

  const nextCooldown = Math.max(0, planetEntryCooldownSec - Math.max(0, dt));
  const nextLayer = resolveAtmosphereLayerByY(playerY);

  // Rule: Descending to the bottom of the atmosphere lands on the planet's ground (`대기권 착륙하면 땅으로 이동`)
  if (playerY >= SKY_LANDING_TRIGGER_Y && moveY >= -0.05) {
    return {
      nextPlanetId: currentPlanetId,
      nextDomain: 'land',
      nextAtmosphereLayer: 'troposphere',
      nextCraftMode: 'sky_suit_or_plane',
      showSurroundingPlanets: false,
      justBrokeAtmosphereToSpace: false,
      enteredPlanetAtmosphere: null,
      landedOnGround: true,
      nextPlayerX: playerX,
      nextPlayerY: 520,
      nextPlanetEntryCooldownSec: nextCooldown,
    };
  }

  // Rule: Breaking through the atmosphere (`y < SPACE_BREAKTHROUGH_Y`) switches to Spaceship & shows surrounding planets!
  if (nextLayer === 'outer_space') {
    const justBroke = prevAtmosphereLayer !== 'outer_space' || prevCraftMode !== 'spaceship';

    // Check if spaceship flies into a planet (`행성 입장하면 대기권입장`)
    if (nextCooldown <= 0) {
      for (const planet of PLANET_CATALOG) {
        // If we just broke out of currentPlanetId, require cooldown or flying into another planet unless re-approaching
        const dist = Math.hypot(playerX - planet.spaceX, playerY - planet.spaceY);
        if (dist <= planet.spaceRadius + 30) {
          return {
            nextPlanetId: planet.id,
            nextDomain: 'sky',
            nextAtmosphereLayer: 'mesosphere',
            nextCraftMode: 'sky_suit_or_plane',
            showSurroundingPlanets: false,
            justBrokeAtmosphereToSpace: false,
            enteredPlanetAtmosphere: planet.id,
            landedOnGround: false,
            nextPlayerX: 1000,
            nextPlayerY: 1380,
            nextPlanetEntryCooldownSec: 2.2,
          };
        }
      }
    }

    // If just broke through atmosphere, offset spawn away from current planet's core if overlapping so player sees space & chooses a planet!
    let adjustedX = playerX;
    let adjustedY = playerY;
    let appliedCooldown = nextCooldown;
    if (justBroke) {
      appliedCooldown = Math.max(appliedCooldown, 1.8);
      const originPlanet = getPlanetProfile(currentPlanetId);
      const distOrigin = Math.hypot(adjustedX - originPlanet.spaceX, adjustedY - originPlanet.spaceY);
      if (distOrigin < originPlanet.spaceRadius + 55) {
        adjustedX = Math.min(1840, Math.max(160, originPlanet.spaceX + originPlanet.spaceRadius + 75));
      }
      adjustedY = Math.min(SPACE_BREAKTHROUGH_Y - 60, adjustedY);
    }

    return {
      nextPlanetId: currentPlanetId,
      nextDomain: 'sky',
      nextAtmosphereLayer: 'outer_space',
      nextCraftMode: 'spaceship',
      showSurroundingPlanets: true,
      justBrokeAtmosphereToSpace: justBroke,
      enteredPlanetAtmosphere: null,
      landedOnGround: false,
      nextPlayerX: adjustedX,
      nextPlayerY: adjustedY,
      nextPlanetEntryCooldownSec: appliedCooldown,
    };
  }

  // Inside planet atmosphere (`troposphere` | `stratosphere` | `mesosphere`)
  return {
    nextPlanetId: currentPlanetId,
    nextDomain: 'sky',
    nextAtmosphereLayer: nextLayer,
    nextCraftMode: 'sky_suit_or_plane',
    showSurroundingPlanets: false,
    justBrokeAtmosphereToSpace: false,
    enteredPlanetAtmosphere: null,
    landedOnGround: false,
    nextPlayerX: playerX,
    nextPlayerY: playerY,
    nextPlanetEntryCooldownSec: nextCooldown,
  };
}

/**
 * Handles clicking the top 3 simplified Domain Icons (`🌊 바다` / `🌿 땅` / `☁️ 하늘`):
 * - Preserves `currentPlanetId` (`외계행성에서 바다/땅/하늘 아이콘 누르면 해당 행성에서 이동`)!
 * - Clicking `땅` (`'land'`) lands on the planet's surface (`땅으로 이동하면 착륙`)!
 */
export function switchDomainOnPlanet(params: {
  currentPlanetId: PlanetId;
  currentDomain: RegionEnvironmentDomain;
  targetDomain: RegionEnvironmentDomain;
  surfaceY?: number;
}): {
  planetId: PlanetId;
  domain: RegionEnvironmentDomain;
  spawnX: number;
  spawnY: number;
  justLanded: boolean;
  craftMode: SkyCraftMode;
  atmosphereLayer: AtmosphereLayerId;
} {
  const { currentPlanetId, currentDomain, targetDomain, surfaceY = 120 } = params;
  if (targetDomain === 'land') {
    return {
      planetId: currentPlanetId,
      domain: 'land',
      spawnX: 1000,
      spawnY: 520,
      justLanded: currentDomain === 'sky',
      craftMode: 'sky_suit_or_plane',
      atmosphereLayer: 'troposphere',
    };
  }
  if (targetDomain === 'sky') {
    return {
      planetId: currentPlanetId,
      domain: 'sky',
      spawnX: 1000,
      spawnY: 2560, // Troposphere lower sky above ground
      justLanded: false,
      craftMode: 'sky_suit_or_plane',
      atmosphereLayer: 'troposphere',
    };
  }
  return {
    planetId: currentPlanetId,
    domain: 'ocean',
    spawnX: 1000,
    spawnY: surfaceY + 95,
    justLanded: false,
    craftMode: 'sky_suit_or_plane',
    atmosphereLayer: 'troposphere',
  };
}

/**
 * Returns the 50%-scaled wildlife ecosystem roster for any `(planetId, domain, zone)` combination:
 * - On Earth: uses native Sea (`arctic`..`miami`), Land (`arctic_land`, `mountain_zone`, `south_africa`, `north_africa`, `antarctic_land`), and Sky rosters.
 * - On Alien Planets (`mars`, `aquaris`, `xenovia`): spawns dedicated Alien Sea, Alien Land, and Alien Sky creatures (`외계행성에는 해당 바다/땅/하늘 외계생물 존재`).
 */
export function getPlanetDomainEcosystemRoster(params: {
  planetId: PlanetId;
  domain: RegionEnvironmentDomain;
  earthSeaZone?: EarthSeaZoneId;
  earthLandZone?: EarthLandZoneId;
  alienZoneIndex?: number;
}): RegionalSpeciesSpawnSpec[] {
  const {
    planetId,
    domain,
    earthSeaZone = 'coral_trench',
    earthLandZone = 'south_africa',
    alienZoneIndex = 0,
  } = params;

  if (planetId !== 'earth') {
    if (domain === 'ocean') {
      const alt = alienZoneIndex % 2 === 1;
      return [
        { speciesId: 'alien_crystal_nautilus', count: alt ? 4 : 5, minDepthMeters: 6, maxDepthMeters: 65, isSignatureSurfaceOrUpper: true },
        { speciesId: 'alien_plasma_jelly', count: alt ? 5 : 4, minDepthMeters: 35, maxDepthMeters: 155, isSignatureSurfaceOrUpper: true },
        { speciesId: 'alien_crystal_nautilus', count: 3, minDepthMeters: 95, maxDepthMeters: 210, isSignatureSurfaceOrUpper: false },
        { speciesId: 'alien_plasma_jelly', count: 4, minDepthMeters: 150, maxDepthMeters: 265, isSignatureSurfaceOrUpper: false },
        { speciesId: 'alien_abyss_leviathan', count: alt ? 4 : 3, minDepthMeters: 115, maxDepthMeters: 305, isSignatureSurfaceOrUpper: false },
        { speciesId: 'mars_alien', count: 2, minDepthMeters: 180, maxDepthMeters: 295, isSignatureSurfaceOrUpper: false },
      ];
    }
    if (domain === 'land') {
      const alt = alienZoneIndex % 2 === 1;
      return [
        { speciesId: 'alien_spore_stag', count: alt ? 5 : 6, minDepthMeters: 8, maxDepthMeters: 95, isSignatureSurfaceOrUpper: true },
        { speciesId: 'mars_alien', count: 4, minDepthMeters: 25, maxDepthMeters: 165, isSignatureSurfaceOrUpper: true },
        { speciesId: 'alien_crawler_beast', count: alt ? 5 : 4, minDepthMeters: 55, maxDepthMeters: 235, isSignatureSurfaceOrUpper: false },
        { speciesId: 'alien_spore_stag', count: 3, minDepthMeters: 140, maxDepthMeters: 285, isSignatureSurfaceOrUpper: false },
        { speciesId: 'mars_alien', count: 3, minDepthMeters: 175, maxDepthMeters: 305, isSignatureSurfaceOrUpper: false },
      ];
    }
    // Alien Sky (`domain === 'sky'`)
    return [
      { speciesId: 'alien_sky_manta', count: 6, minDepthMeters: 8, maxDepthMeters: 115, isSignatureSurfaceOrUpper: true },
      { speciesId: 'alien_sky_manta', count: 5, minDepthMeters: 95, maxDepthMeters: 215, isSignatureSurfaceOrUpper: false },
      { speciesId: 'alien_void_phoenix', count: 4, minDepthMeters: 85, maxDepthMeters: 245, isSignatureSurfaceOrUpper: true },
      { speciesId: 'alien_void_phoenix', count: 4, minDepthMeters: 195, maxDepthMeters: 308, isSignatureSurfaceOrUpper: true },
      { speciesId: 'mars_alien', count: 2, minDepthMeters: 160, maxDepthMeters: 290, isSignatureSurfaceOrUpper: false },
    ];
  }

  // Earth (`planetId === 'earth'`)
  if (domain === 'ocean') {
    return getRegionalEcosystemSpawnerRoster(earthSeaZone);
  }

  if (domain === 'sky') {
    return getRegionalEcosystemSpawnerRoster('space_base');
  }

  // Earth Land (`domain === 'land'`)
  if (earthLandZone === 'south_africa' || earthLandZone === 'north_africa') {
    return getRegionalEcosystemSpawnerRoster(earthLandZone);
  }

  if (earthLandZone === 'mountain_zone') {
    return [
      { speciesId: 'alpine_ibex', count: 5, minDepthMeters: 6, maxDepthMeters: 85, isSignatureSurfaceOrUpper: true },
      { speciesId: 'hallasan_boar', count: 5, minDepthMeters: 18, maxDepthMeters: 145, isSignatureSurfaceOrUpper: true },
      { speciesId: 'baekdusan_tiger', count: 3, minDepthMeters: 45, maxDepthMeters: 215, isSignatureSurfaceOrUpper: true },
      { speciesId: 'golden_eagle', count: 3, minDepthMeters: 30, maxDepthMeters: 185, isSignatureSurfaceOrUpper: false },
      { speciesId: 'alpine_ibex', count: 3, minDepthMeters: 145, maxDepthMeters: 275, isSignatureSurfaceOrUpper: false },
      { speciesId: 'baekdusan_tiger', count: 3, minDepthMeters: 175, maxDepthMeters: 305, isSignatureSurfaceOrUpper: false },
    ];
  }

  if (earthLandZone === 'arctic_land') {
    return [
      { speciesId: 'arctic_fox', count: 6, minDepthMeters: 6, maxDepthMeters: 95, isSignatureSurfaceOrUpper: true },
      { speciesId: 'arctic_reindeer', count: 5, minDepthMeters: 15, maxDepthMeters: 160, isSignatureSurfaceOrUpper: true },
      { speciesId: 'polar_bear', count: 4, minDepthMeters: 35, maxDepthMeters: 215, isSignatureSurfaceOrUpper: true },
      { speciesId: 'arctic_reindeer', count: 4, minDepthMeters: 145, maxDepthMeters: 280, isSignatureSurfaceOrUpper: false },
      { speciesId: 'polar_bear', count: 3, minDepthMeters: 175, maxDepthMeters: 305, isSignatureSurfaceOrUpper: false },
    ];
  }

  // `antarctic_land`
  return [
    { speciesId: 'emperor_penguin', count: 7, minDepthMeters: 6, maxDepthMeters: 115, isSignatureSurfaceOrUpper: true },
    { speciesId: 'wandering_albatross', count: 4, minDepthMeters: 18, maxDepthMeters: 155, isSignatureSurfaceOrUpper: true },
    { speciesId: 'antarctic_leopard_seal', count: 4, minDepthMeters: 45, maxDepthMeters: 220, isSignatureSurfaceOrUpper: true },
    { speciesId: 'emperor_penguin', count: 4, minDepthMeters: 140, maxDepthMeters: 285, isSignatureSurfaceOrUpper: false },
    { speciesId: 'antarctic_leopard_seal', count: 3, minDepthMeters: 175, maxDepthMeters: 305, isSignatureSurfaceOrUpper: false },
  ];
}




