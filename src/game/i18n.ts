import {
  EarthLandZoneId,
  EarthSeaZoneId,
  FishSpecies,
  PlanetId,
  RegionEnvironmentDomain,
  WeaponUpgradeTierSpec,
} from './rules';

export type Language = 'ko' | 'en';

const LANG_STORAGE_KEY = 'bluehole_lang';

export function loadSavedLanguage(): Language {
  if (typeof window === 'undefined') return 'ko';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'ko') return saved;
  } catch {
    // ignore storage access issues
  }
  return 'ko';
}

export function saveLanguage(lang: Language): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang);
  } catch {
    // ignore storage access issues
  }
}

export interface UiTranslations {
  appTitle: string;
  titleEmblemMain: string;
  titleEmblemAria: string;
  titleEmblemSub: string;
  titleTopWhisper: string;
  bestGoldLabel: string;
  titleDesc: (speciesCount: number) => string;
  btnStartExpedition: string;
  btnDeepFishing: string;
  btnDeepFishingShort: string;
  btnEncyclopedia: string;
  controlsHint: string;

  // Settings Hamburger Menu
  settingsBtn: string;
  settingsMenuTitle: string;
  menuSound: string;
  menuSoundOn: string;
  menuSoundOff: string;
  menuPause: string;
  menuResume: string;
  menuRestart: string;
  menuLanguage: string;
  langKorean: string;
  langEnglish: string;

  // Pause & GameOver Modals
  pauseEyebrow: string;
  pauseTitle: string;
  pauseDesc: string;
  btnResume: string;
  btnRestartFull: string;
  btnReturnTitle: string;
  victoryEyebrow: string;
  rescueEyebrow: string;
  victoryTitle: string;
  rescueTitle: string;
  victoryDesc: string;
  rescueDesc: string;
  statGold: string;
  statMaxDepth: string;
  statDiscovered: string;
  btnPlayAgain: string;
  btnTryAgain: string;
  btnTitleShort: string;

  // Gameplay HUD
  domainSea: string;
  domainLand: string;
  domainSky: string;
  moveToSuffix: string;
  btnBoardBoat: string;
  btnDiveIn: string;
  btnBoost: string;
  btnFireHarpoon: string;
  btnFireRifle: string;
  btnFireCannon: string;
  btnFirePlasma: string;
  btnCastBobber: string;
  forcedAscentLabel: (sec: number) => string;
  reelBobberLabel: (depth: number, sec: number) => string;
  wepNetGun: string;
  wepTranqRifle: string;
  wepLandNet: string;
  wepLandTranq: string;
  wepSkyNet: string;
  wepSkyTranq: string;
  wepSpaceshipPlasma: string;
  wepAlienPrefix: string;
  crateBadgeUpgrade: (fromLv: number, toLv: number) => string;
  crateBadgeMax: string;

  // Encyclopedia
  bookTitle: string;
  bookSubtitle: (discovered: number, total: number) => string;
  bookSearchPlaceholder: string;
  bookClose: string;
  bookJumpToHunt: string;
  bookCaughtBadge: (count: number) => string;
  bookUndiscovered: string;
  bookHabitatLabel: string;
  bookDepthLabel: string;
  bookHealthLabel: string;
  bookRewardLabel: string;
  bookFactLabel: string;
  bookNoResults: string;
  bookChapters: Record<'all' | 'sea' | 'land' | 'sky' | 'alien', string>;

  // Deep-Sea Fishing Minigame
  fishingTitle: string;
  fishingSubtitle: string;
  fishingStartBtn: string;
  fishingRetryBtn: string;
  fishingExitBtn: string;
  fishingDepthLabel: string;
  fishingScoreLabel: string;
  fishingComboLabel: string;
  fishingHitsLabel: string;
  fishingResultTitle: string;
  fishingMaxDepthLabel: string;
  fishingCaughtLabel: string;
  fishingGoldEarnedLabel: string;
  fishingHintReady: string;
}

const KO_TRANSLATIONS: UiTranslations = {
  appTitle: '블루홀 : 대탐험 & 동물도감 (Blue Hole: Grand Expedition & Atlas)',
  titleEmblemMain: '블루홀 : 대탐험 & 동물도감',
  titleEmblemAria: '블루홀: 대탐험 & 동물도감 타이틀 엠블럼',
  titleEmblemSub: 'OCEAN · LAND · SKY · COSMOS ATLAS',
  titleTopWhisper: 'EARTH & COSMOS WILDLIFE EXPEDITION',
  bestGoldLabel: '최고 골드',
  titleDesc: (n) =>
    `바다 심해와 육지 초원, 하늘 대기권을 넘어 외계 행성까지 탐험하며 초대형 고래와 괴물 물고기, 전설의 생물 ${n}종을 만나고 동물도감책에 기록하세요.`,
  btnStartExpedition: '대탐험 시작하기',
  btnDeepFishing: '🎣 심해 낚시 미니게임',
  btnDeepFishingShort: '🎣 심해 낚시',
  btnEncyclopedia: '📖 동물도감책',
  controlsHint: 'WASD / 방향키 이동 · 마우스 클릭 / Space 사냥 · E 동물도감책 열기 · P 일시정지',

  settingsBtn: '설정',
  settingsMenuTitle: '게임 설정',
  menuSound: '소리',
  menuSoundOn: '켜짐',
  menuSoundOff: '꺼짐',
  menuPause: '일시정지',
  menuResume: '계속하기',
  menuRestart: '새로고침',
  menuLanguage: '언어 설정',
  langKorean: '한국어',
  langEnglish: 'English',

  pauseEyebrow: 'EXPEDITION PAUSED',
  pauseTitle: '탐사 일시정지',
  pauseDesc: '산소 밸브와 탐험 기록이 안전하게 고정되었습니다.',
  btnResume: '탐사 계속하기 (Resume)',
  btnRestartFull: '처음부터 다시 시작 (Restart)',
  btnReturnTitle: '타이틀 화면으로 (Title)',
  victoryEyebrow: 'GRAND EXPEDITION COMPLETE',
  rescueEyebrow: 'OXYGEN DEPLETED · EMERGENCY RESCUE',
  victoryTitle: '전설의 대탐험가 달성!',
  rescueTitle: '산소 고갈 긴급 구조',
  victoryDesc:
    '바다와 육지, 하늘과 외계 행성의 수많은 생물을 관찰하고 위대한 동물도감을 완성했습니다!',
  rescueDesc:
    '수압과 산소 한계로 구조선에 인양되었습니다. 호흡을 가다듬고 다시 탐험에 나서세요.',
  statGold: '누적 골드',
  statMaxDepth: '최대 잠수 수심',
  statDiscovered: '도감 포획 종',
  btnPlayAgain: '새 탐험 출발하기 (Play Again)',
  btnTryAgain: '장비 정비 후 재탐험 (Try Again)',
  btnTitleShort: '타이틀 화면으로',

  domainSea: '바다',
  domainLand: '땅',
  domainSky: '하늘',
  moveToSuffix: '이동',
  btnBoardBoat: '🚤 보트 탑승',
  btnDiveIn: '🤿 바다 입수',
  btnBoost: '가속 [Shift]',
  btnFireHarpoon: '🔱 작살 발사 [Space]',
  btnFireRifle: '🔫 사냥 발사 [Space]',
  btnFireCannon: '✈️ 기관포 발사 [Space]',
  btnFirePlasma: '🛸 플라즈마 발사 [Space]',
  btnCastBobber: '🎣 낚시찌 내리기 [Space]',
  forcedAscentLabel: (sec) => `⬆️ 강제 인양 중 (${sec}s)`,
  reelBobberLabel: (depth, sec) => `🎣 낚시찌 올리기 (${depth}m · ${sec}s)`,
  wepNetGun: '3연발 네트건',
  wepTranqRifle: '수중 수면 라이플',
  wepLandNet: '지상 포획망',
  wepLandTranq: '지상 마취총',
  wepSkyNet: '상공 포획망',
  wepSkyTranq: '상공 마취탄',
  wepSpaceshipPlasma: '우주선 플라즈마포',
  wepAlienPrefix: '외계 ',
  crateBadgeUpgrade: (fromLv, toLv) => `⚔️ 무기상자 (Lv.${fromLv}→${toLv})`,
  crateBadgeMax: '⚔️ 무기상자 (MAX 보급)',

  bookTitle: '지구·우주 대탐험 동물도감책',
  bookSubtitle: (d, t) => `발견 및 포획 기록: ${d} / ${t}종`,
  bookSearchPlaceholder: '생물 이름 검색 (예: 고래, 상어, 외계)...',
  bookClose: '닫기 [ESC]',
  bookJumpToHunt: '🎯 바로 이동 · 사냥하기',
  bookCaughtBadge: (c) => `포획 ${c}회`,
  bookUndiscovered: '미발견 · 서식지 탐색 필요',
  bookHabitatLabel: '주요 서식지',
  bookDepthLabel: '출현 수심 / 고도',
  bookHealthLabel: '체격 내구도',
  bookRewardLabel: '탐사 보상',
  bookFactLabel: '생태 관찰 노트',
  bookNoResults: '조건에 일치하는 생물이 없습니다.',
  bookChapters: {
    all: '전체 생물',
    sea: '바다 생물',
    land: '육지 동물',
    sky: '하늘 생물',
    alien: '외계 생물',
  },

  fishingTitle: '무한 심해 낚시 챌린지',
  fishingSubtitle: '좌우로 피해 무한 심해로 잠강하고, 3회 충돌 후 상승하며 물고기를 연달아 낚아 올리세요!',
  fishingStartBtn: '🎣 낚시 시작 (심해 잠강)',
  fishingRetryBtn: '🎣 다시 도전하기',
  fishingExitBtn: '탐험으로 돌아가기',
  fishingDepthLabel: '현재 수심',
  fishingScoreLabel: '점수',
  fishingComboLabel: '콤보',
  fishingHitsLabel: '충돌 내구',
  fishingResultTitle: '수면 인양 완료! 낚시 정산',
  fishingMaxDepthLabel: '최대 도달 수심',
  fishingCaughtLabel: '포획 생물 수',
  fishingGoldEarnedLabel: '획득 보너스 골드',
  fishingHintReady: 'A / D 또는 ← / → · 마우스 드래그로 낚시바늘 조종',
};

const EN_TRANSLATIONS: UiTranslations = {
  appTitle: 'Blue Hole: Grand Expedition & Atlas',
  titleEmblemMain: 'BLUE HOLE : GRAND ATLAS',
  titleEmblemAria: 'Blue Hole: Grand Expedition & Atlas Title Emblem',
  titleEmblemSub: 'OCEAN · LAND · SKY · COSMOS ATLAS',
  titleTopWhisper: 'EARTH & COSMOS WILDLIFE EXPEDITION',
  bestGoldLabel: 'BEST GOLD',
  titleDesc: (n) =>
    `Explore deep oceans, wild plains, high skies, and alien planets to encounter colossal whales, monster fish, and ${n} extraordinary species for your illustrated Wildlife Atlas.`,
  btnStartExpedition: 'Start Expedition',
  btnDeepFishing: '🎣 Deep-Sea Fishing',
  btnDeepFishingShort: '🎣 Fishing',
  btnEncyclopedia: '📖 Wildlife Atlas',
  controlsHint: 'WASD / Arrows Move · Click / Space Hunt · E Open Atlas · P Pause',

  settingsBtn: 'Settings',
  settingsMenuTitle: 'Settings',
  menuSound: 'Sound',
  menuSoundOn: 'ON',
  menuSoundOff: 'OFF',
  menuPause: 'Pause',
  menuResume: 'Resume',
  menuRestart: 'Restart',
  menuLanguage: 'Language',
  langKorean: '한국어',
  langEnglish: 'English',

  pauseEyebrow: 'EXPEDITION PAUSED',
  pauseTitle: 'Expedition Paused',
  pauseDesc: 'Oxygen valves and field atlas logs are safely locked.',
  btnResume: 'Resume Expedition',
  btnRestartFull: 'Restart From Beginning',
  btnReturnTitle: 'Return to Title',
  victoryEyebrow: 'GRAND EXPEDITION COMPLETE',
  rescueEyebrow: 'OXYGEN DEPLETED · EMERGENCY RESCUE',
  victoryTitle: 'Legendary Explorer!',
  rescueTitle: 'Emergency Oxygen Rescue',
  victoryDesc:
    'You explored Earth and distant exoplanets and completed a legendary wildlife atlas!',
  rescueDesc:
    'You were rescued to the surface due to oxygen limits. Regroup and dive back in!',
  statGold: 'Total Gold',
  statMaxDepth: 'Max Depth',
  statDiscovered: 'Atlas Species',
  btnPlayAgain: 'Play Again',
  btnTryAgain: 'Try Again',
  btnTitleShort: 'Title Screen',

  domainSea: 'Sea',
  domainLand: 'Land',
  domainSky: 'Sky',
  moveToSuffix: 'Domain',
  btnBoardBoat: '🚤 Board Boat',
  btnDiveIn: '🤿 Dive In',
  btnBoost: 'Boost [Shift]',
  btnFireHarpoon: '🔱 Fire Harpoon [Space]',
  btnFireRifle: '🔫 Fire Rifle [Space]',
  btnFireCannon: '✈️ Fire Cannon [Space]',
  btnFirePlasma: '🛸 Fire Plasma [Space]',
  btnCastBobber: '🎣 Drop Line [Space]',
  forcedAscentLabel: (sec) => `⬆️ Forced Reel-In (${sec}s)`,
  reelBobberLabel: (depth, sec) => `🎣 Reel Up (${depth}m · ${sec}s)`,
  wepNetGun: 'Triple Net Gun',
  wepTranqRifle: 'Tranq Rifle',
  wepLandNet: 'Field Net Gun',
  wepLandTranq: 'Field Tranq Rifle',
  wepSkyNet: 'Sky Net Launcher',
  wepSkyTranq: 'Sky Tranq Dart',
  wepSpaceshipPlasma: 'Starship Plasma Cannon',
  wepAlienPrefix: 'Exo ',
  crateBadgeUpgrade: (fromLv, toLv) => `⚔️ Weapon Crate (Lv.${fromLv}→${toLv})`,
  crateBadgeMax: '⚔️ Weapon Crate (MAX Supply)',

  bookTitle: 'Earth & Cosmos Wildlife Atlas',
  bookSubtitle: (d, t) => `Discovered & Logged: ${d} / ${t} Species`,
  bookSearchPlaceholder: 'Search species (e.g. whale, shark, alien)...',
  bookClose: 'Close [ESC]',
  bookJumpToHunt: '🎯 Jump & Hunt Now',
  bookCaughtBadge: (c) => `Caught ×${c}`,
  bookUndiscovered: 'Undiscovered · Explore Habitat',
  bookHabitatLabel: 'Primary Habitat',
  bookDepthLabel: 'Depth / Altitude Band',
  bookHealthLabel: 'Physique HP',
  bookRewardLabel: 'Bounty Reward',
  bookFactLabel: 'Field Naturalist Note',
  bookNoResults: 'No matching species found.',
  bookChapters: {
    all: 'All Species',
    sea: 'Marine',
    land: 'Terrestrial',
    sky: 'Aerial',
    alien: 'Exoplanet',
  },

  fishingTitle: 'Endless Deep-Sea Fishing',
  fishingSubtitle: 'Dodge creatures as your hook plunges infinitely deep — after 3 hits, reel up and chain-catch fish on the ascent!',
  fishingStartBtn: '🎣 Cast Hook (Plunge Deep)',
  fishingRetryBtn: '🎣 Cast Again',
  fishingExitBtn: 'Back to Expedition',
  fishingDepthLabel: 'Depth',
  fishingScoreLabel: 'Score',
  fishingComboLabel: 'Combo',
  fishingHitsLabel: 'Hook Integrity',
  fishingResultTitle: 'Surface Reached! Catch Summary',
  fishingMaxDepthLabel: 'Max Depth Reached',
  fishingCaughtLabel: 'Fish Caught',
  fishingGoldEarnedLabel: 'Bonus Gold',
  fishingHintReady: 'Use A / D, Arrow Keys, or Drag to steer hook',
};

export function getTranslations(lang: Language): UiTranslations {
  return lang === 'en' ? EN_TRANSLATIONS : KO_TRANSLATIONS;
}

const EN_WEAPON_TIER_NAMES: Record<number, { ocean: string; land: string; sky: string }> = {
  1: { ocean: 'Steel Harpoon', land: 'Hunting Rifle', sky: 'Twin Autocannon' },
  2: { ocean: 'Titanium Harpoon', land: 'Reinforced Marksman', sky: 'Titanium Vulcan' },
  3: { ocean: 'Volt Plasma Harpoon', land: 'Electro Rail Rifle', sky: 'Storm Plasma Gun' },
  4: { ocean: 'Magma Flame Harpoon', land: 'Magma Heat Rifle', sky: 'Solar Flare Cannon' },
  5: { ocean: 'Leviathan Ray Harpoon', land: 'Hyper Beam Rifle', sky: 'Nova Laser Cannon' },
  6: { ocean: 'Supernova Omega Cannon', land: 'Omega Hyper Rifle', sky: 'Supernova Omega Ray' },
};

export function getLocalizedWeaponTierName(
  tier: WeaponUpgradeTierSpec,
  domain: RegionEnvironmentDomain,
  lang: Language
): string {
  if (lang === 'ko') {
    return domain === 'land' ? tier.landNameKo : domain === 'sky' ? tier.skyNameKo : tier.nameKo;
  }
  const entry = EN_WEAPON_TIER_NAMES[tier.level] ?? EN_WEAPON_TIER_NAMES[1];
  return domain === 'land' ? entry.land : domain === 'sky' ? entry.sky : entry.ocean;
}

export function getLocalizedPlanetName(planetId: PlanetId, lang: Language): string {
  if (lang === 'ko') {
    if (planetId === 'mars') return '화성';
    if (planetId === 'aquaris') return '아쿠아리스';
    if (planetId === 'xenovia') return '제노비아';
    return '지구';
  }
  if (planetId === 'mars') return 'Mars';
  if (planetId === 'aquaris') return 'Aquaris';
  if (planetId === 'xenovia') return 'Xenovia';
  return 'Earth';
}

export function getLocalizedEarthSeaZone(zone: EarthSeaZoneId, lang: Language): string {
  if (lang === 'ko') {
    switch (zone) {
      case 'arctic': return '❄️ 북극해';
      case 'antarctic': return '🧊 남극해';
      case 'coral_trench': return '🌊 블루홀';
      case 'hawaii': return '🌺 하와이';
      case 'miami': return '🌴 마이애미';
    }
  }
  switch (zone) {
    case 'arctic': return '❄️ Arctic Sea';
    case 'antarctic': return '🧊 Antarctic Sea';
    case 'coral_trench': return '🌊 Blue Hole';
    case 'hawaii': return '🌺 Hawaii';
    case 'miami': return '🌴 Miami';
  }
}

export function getLocalizedEarthLandZone(zone: EarthLandZoneId, lang: Language): string {
  if (lang === 'ko') {
    switch (zone) {
      case 'arctic_land': return '❄️ 북극 툰드라';
      case 'mountain_zone': return '⛰️ 산악지대';
      case 'south_africa': return '🦁 사바나 초원';
      case 'north_africa': return '🐪 사하라 사막';
      case 'antarctic_land': return '🐧 남극 빙원';
    }
  }
  switch (zone) {
    case 'arctic_land': return '❄️ Arctic Tundra';
    case 'mountain_zone': return '⛰️ Mountain Peaks';
    case 'south_africa': return '🦁 Savanna Plains';
    case 'north_africa': return '🐪 Sahara Desert';
    case 'antarctic_land': return '🐧 Antarctic Ice';
  }
}

export function getLocalizedSpeciesName(species: FishSpecies, lang: Language): string {
  return lang === 'en' ? species.nameEn : species.nameKo;
}
