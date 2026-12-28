/**
 * Complete Animal Encyclopedia ("동물도감책") catalog, chapter taxonomy,
 * biological descriptions, habitats, ecological rivalries, and pure filter helpers
 * covering every single animal appearing across Earth's Oceans, Land, Sky, and Alien Planets.
 */

import {
  EARTH_LAND_ZONES,
  EARTH_LAND_ZONE_ORDER,
  EARTH_SEA_ZONE_ORDER,
  EarthLandZoneId,
  EarthSeaZoneId,
  FISH_CATALOG,
  FishSpecies,
  InventoryItem,
  OCEAN_REGIONS,
  PLANET_CATALOG,
  PlanetId,
  RegionEnvironmentDomain,
  areSpeciesNaturalRivals,
  getOceanRegionProfile,
  getPlanetDomainEcosystemRoster,
  getPlanetProfile,
  getRegionalEcosystemSpawnerRoster,
  getSpeciesAggressionProfile,
  getSpeciesSignatureAttack,
  isWhaleSpecies,
} from './rules';

export type EncyclopediaChapterId =
  | 'all'
  | 'ocean_fish'
  | 'whales'
  | 'monsters_wonders'
  | 'land'
  | 'sky'
  | 'alien';

export interface EncyclopediaChapterMeta {
  id: EncyclopediaChapterId;
  labelKo: string;
  shortLabelKo: string;
  subtitleKo: string;
}

export const ENCYCLOPEDIA_CHAPTERS: EncyclopediaChapterMeta[] = [
  {
    id: 'all',
    labelKo: '전체 동물',
    shortLabelKo: '전체',
    subtitleKo: '지구 바다·육지·하늘부터 외계 행성까지 등장하는 모든 생물',
  },
  {
    id: 'ocean_fish',
    labelKo: '바다 어류·산호초',
    shortLabelKo: '바다 어류',
    subtitleKo: '열대 산호초 물고기, 고속 회유어, 상어·가오리·갑각류',
  },
  {
    id: 'whales',
    labelKo: '초대형 고래·해양동물',
    shortLabelKo: '고래·해양',
    subtitleKo: '대왕고래·향유고래·혹등고래·돌고래·북극곰·황제펭귄·바다거북',
  },
  {
    id: 'monsters_wonders',
    labelKo: '괴물 물고기·신기한 생물',
    shortLabelKo: '괴물·신기',
    subtitleKo: '초대형 대왕오징어, 고대 괴물고기, 심해 희귀 발광 생물',
  },
  {
    id: 'land',
    labelKo: '육지 야생동물',
    shortLabelKo: '육지 동물',
    subtitleKo: '사바나 초원, 사하라 사막, 설산 산악, 북극·남극 육지 동물',
  },
  {
    id: 'sky',
    labelKo: '하늘 조류',
    shortLabelKo: '하늘 조류',
    subtitleKo: '성층권과 해안 상공을 누비는 맹금류와 바닷새',
  },
  {
    id: 'alien',
    labelKo: '외계 행성 생물',
    shortLabelKo: '외계 생물',
    subtitleKo: '화성·유로파·타이탄·케플러 등 우주 외계 행성의 신비한 생명체',
  },
];

export interface EncyclopediaEntry {
  bookNumber: number;
  folioCode: string;
  species: FishSpecies;
  chapterId: Exclude<EncyclopediaChapterId, 'all'>;
  chapterLabelKo: string;
  habitatDomainLabelKo: string;
  habitatLocationsKo: string[];
  depthOrAltitudeLabelKo: string;
  sizeGradeKo: string;
  rarityLabelKo: string;
  temperamentLabelKo: string;
  signatureAttackTitleKo: string;
  signatureAttackDescKo: string;
  summaryKo: string;
  funFactKo: string;
  rivalNamesKo: string[];
  backdropTheme: 'shallow_sea' | 'deep_sea' | 'polar_sea' | 'savanna' | 'desert' | 'alpine' | 'sky' | 'alien';
}

const WHALE_AND_MARINE_MAMMAL_IDS = new Set<string>([
  'blue_whale',
  'sperm_whale',
  'humpback_whale',
  'bowhead_whale',
  'gray_whale',
  'orca_whale',
  'minke_whale',
  'narwhal_whale',
  'beluga_whale',
  'whale_shark',
  'basking_shark',
  'spinner_dolphin',
  'bottlenose_dolphin',
  'polar_bear',
  'emperor_penguin',
  'sea_turtle',
  'antarctic_leopard_seal',
  'sea_otter',
  'walrus_arctic',
  'dugong_manatee',
  'harbor_seal',
  'marine_iguana',
  'elephant_seal',
  'california_sea_lion',
  'false_killer_whale',
  'megamouth_shark',
]);

const MONSTER_AND_WONDER_IDS = new Set<string>([
  'giant_squid',
  'kraken_octopus_monster',
  'dunkleosteus_monster',
  'volcanic_hydra_fish',
  'abyssal_gulper_eel',
  'fangtooth_viperfish',
  'megalodon',
  'mosasaurus',
  'coelacanth',
  'goblin_shark',
  'giant_oarfish',
  'leafy_seadragon',
  'barreleye_ghostfish',
  'sea_angel_clione',
  'vampire_phantom_squid',
  'sunfish_mola',
  'golden_seahorse',
  'rainbow_fish',
  'anglerfish',
  'blobfish_deep',
  'blue_glaucus_slug',
  'mantis_shrimp',
  'chambered_nautilus',
  'blue_ringed_octopus',
  'horseshoe_crab',
  'frilled_shark',
  'dumbo_octopus_real',
  'japanese_spider_crab',
  'sea_bunny_slug',
  'man_o_war_jelly',
  'pygmy_seahorse',
  'ribbon_eel',
  'frogfish_angler',
]);

const LAND_SPECIES_IDS = new Set<string>([
  'african_lion',
  'african_elephant',
  'savanna_zebra',
  'reticulated_giraffe',
  'white_rhino',
  'spotted_cheetah',
  'dromedary_camel',
  'fennec_fox',
  'emperor_scorpion',
  'egyptian_cobra',
  'scimitar_oryx',
  'desert_ostrich',
  'hallasan_boar',
  'baekdusan_tiger',
  'alpine_ibex',
  'arctic_fox',
  'arctic_reindeer',
]);

const SKY_SPECIES_IDS = new Set<string>([
  'golden_eagle',
  'peregrine_falcon',
  'greater_flamingo',
  'wandering_albatross',
  'pelican_sky',
  'condor_vulture',
]);

const ALIEN_SPECIES_IDS = new Set<string>([
  'mars_alien',
  'alien_abyss_leviathan',
  'alien_plasma_jelly',
  'alien_crystal_nautilus',
  'alien_crawler_beast',
  'alien_spore_stag',
  'alien_sky_manta',
  'alien_void_phoenix',
]);

interface SpeciesLoreOverride {
  summaryKo: string;
  funFactKo: string;
}

const SPECIES_LORE: Record<string, SpeciesLoreOverride> = {
  clownfish: {
    summaryKo:
      '말미잘 촉수 사이를 보금자리 삼아 살아가는 주황빛 산호초 물고기입니다. 몸의 선명한 흰 띠와 검은 테두리 덕분에 맑은 표층 해역에서 한눈에 알아볼 수 있습니다.',
    funFactKo: '피부의 특수 점액 덕분에 독이 있는 말미잘 속에서도 안전하게 숨어 천적을 피합니다.',
  },
  bluetang: {
    summaryKo:
      '깊은 코발트블루 몸통과 샛노란 꼬리지느러미가 인상적인 산호초 회유어입니다. 무리를 지어 산호 틈의 해조류를 뜯어 먹으며 산호초 생태계를 깨끗하게 유지합니다.',
    funFactKo: '꼬리 자루 양옆에 날카로운 칼날 같은 가시가 숨겨져 있어 위험할 때 방어용으로 세웁니다.',
  },
  rainbow_fish: {
    summaryKo:
      '햇빛이 닿는 각도에 따라 비늘이 일곱 빛깔 무지개처럼 반짝이는 신비로운 희귀 어종입니다. 맑은 열대 라군과 에메랄드 해구 표층을 우아하게 유영합니다.',
    funFactKo: '특유의 무지개빛 비늘은 수중에서 포식자의 시야를 교란하는 광학 위장 역할을 합니다.',
  },
  golden_goldfish: {
    summaryKo:
      '황금빛 지느러미가 비단처럼 흩날리는 전설의 관상어입니다. 온순하지만 놀라면 재빠르게 산호 그늘로 숨어드는 민첩한 수영 실력을 지녔습니다.',
    funFactKo: '탐험가들 사이에서는 황금금붕어를 만나면 그날의 대탐험에 행운이 따른다는 이야기가 전해집니다.',
  },
  pufferfish: {
    summaryKo:
      '평소에는 둥글고 귀여운 모습이지만 위협을 느끼면 바닷물을 들이마셔 몸을 풍선처럼 부풀리고 날카로운 가시를 세우는 방어형 물고기입니다.',
    funFactKo: '가시를 부풀릴 때는 가까이 다가가면 다칠 수 있으므로 거리를 유지하며 관찰하는 것이 안전합니다.',
  },
  reef_squid: {
    summaryKo:
      '투명한 몸빛을 시시각각 바꾸며 제트 추진으로 빠르게 이동하는 산호초 오징어입니다. 위험이 닥치면 짙은 먹물을 뿜어 시야를 가리고 도주합니다.',
    funFactKo: '피부의 색소포를 0.2초 만에 조절해 동료들과 빛 신호로 대화할 수 있습니다.',
  },
  stingray: {
    summaryKo:
      '푸른 점무늬가 수놓인 납작한 원반형 몸통으로 모래 바닥 위를 미끄러지듯 헤엄치는 가오리입니다. 긴 꼬리 끝에는 방어용 독침이 숨어 있습니다.',
    funFactKo: '모래 속에 숨은 조개와 갑각류의 미세한 전기 신호를 감지해 정확히 찾아냅니다.',
  },
  yellowfin_tuna: {
    summaryKo:
      '선명한 노란빛 등지느러미와 유선형 근육질 몸통을 지닌 원양의 쾌속 수영 선수입니다. 중상층 해역을 시속 수십 km로 가로지릅니다.',
    funFactKo: '잠시도 멈추지 않고 헤엄쳐야 아가미로 산소를 충분히 공급받을 수 있는 진정한 대양의 마라토너입니다.',
  },
  sea_turtle: {
    summaryKo:
      '에메랄드빛 등갑과 넓은 앞지느러미로 태평양과 에메랄드 해구을 느긋하게 유영하는 해양 파충류입니다. 해초와 해파리를 즐겨 먹으며 바다 생태계의 균형을 지킵니다.',
    funFactKo: '지구 자기장을 감지하는 능력이 있어 수천 km를 여행한 뒤에도 자신이 태어난 해변을 정확히 찾아옵니다.',
  },
  sea_urchin_jelly: {
    summaryKo:
      '어두운 중층 수역에서 청록빛 생물발광을 내뿜으며 떠다니는 상자해파리입니다. 긴 촉수에 닿으면 강한 전기·독 자극을 받게 됩니다.',
    funFactKo: '뇌가 없는데도 24개의 눈을 가지고 있어 장애물과 먹이의 움직임을 또렷하게 인식합니다.',
  },
  lionfish: {
    summaryKo:
      '화려한 붉은 줄무늬와 부채처럼 펼친 긴 지느러미를 뽐내는 산호초의 매복 사냥꾼입니다. 아름다운 겉모습 뒤에 날카로운 독가시를 숨기고 있습니다.',
    funFactKo: '가슴지느러미를 크게 펼쳐 작은 물고기를 바위 구석으로 몰아넣은 뒤 단숨에 삼켜버립니다.',
  },
  sawshark: {
    summaryKo:
      '긴 주둥이 양옆으로 톱날 같은 이빨이 촘촘히 박힌 독특한 심해 상어입니다. 주둥이를 좌우로 휘둘러 모래 바닥의 먹이를 기절시킵니다.',
    funFactKo: '주둥이 아래에 달린 두 가닥의 수염은 어두운 해저에서도 먹이의 진동을 감지하는 정밀 센서입니다.',
  },
  manta_ray: {
    summaryKo:
      '거대한 날개 같은 가슴지느러미를 천천히 펄럭이며 바닷속을 비행하듯 헤엄치는 초대형 가오리입니다. 웅장한 크기와 달리 플랑크톤만 먹는 온순한 거인입니다.',
    funFactKo: '어류 중 몸집 대비 뇌의 크기가 가장 커서 거울 속 자기 모습을 알아볼 정도로 영리합니다.',
  },
  hammerhead_shark: {
    summaryKo:
      '망치처럼 양옆으로 넓게 펼쳐진 머리가 특징인 중층 해역의 사냥꾼입니다. 머리를 좌우로 흔들며 360도에 가까운 넓은 시야로 먹이를 추적합니다.',
    funFactKo: '넓은 머리 전체가 금속 탐지기처럼 전기장을 감지해 모래 아래 숨은 가오리까지 찾아냅니다.',
  },
  barracuda: {
    summaryKo:
      '은빛 화살처럼 가늘고 긴 몸통과 날카로운 송곳니를 지닌 고속 매복 포식자입니다. 순식간에 가속해 산호초의 작은 물고기 떼를 덮칩니다.',
    funFactKo: '반짝이는 금속이나 빛 반사에 강하게 반응하는 습성이 있어 다이버의 장비를 유심히 살피곤 합니다.',
  },
  narwhal_whale: {
    summaryKo:
      '북극 빙하 바다를 유영하는 신비로운 고래로, 수컷의 윗니가 길고 나선형으로 자라 마치 바다의 유니콘 같은 뿔을 지녔습니다.',
    funFactKo: '최대 3m에 달하는 나선형 엄니에는 천만 개 이상의 신경 말단이 있어 바닷물의 온도와 염도를 감지합니다.',
  },
  whale_shark: {
    summaryKo:
      '밤하늘의 별빛처럼 흰 점무늬가 가득한 세상에서 가장 큰 물고기입니다. 초대형 몸집을 자랑하지만 성격이 온순해 작은 플랑크톤과 크릴을 걸러 먹습니다.',
    funFactKo: '등의 별빛 점무늬 배열은 사람의 지문처럼 개체마다 모두 달라 연구자들이 개체를 구분하는 기준이 됩니다.',
  },
  reef_shark: {
    summaryKo:
      '유선형 몸매와 강력한 꼬리 근육으로 상어 중 가장 빠른 돌진 속도를 자랑하는 청상아리입니다. 중심해 외양을 순찰하며 먹이를 맹렬히 추격합니다.',
    funFactKo: '몸속 체온을 주변 바닷물보다 높게 유지할 수 있어 차가운 심해에서도 폭발적인 순발력을 발휘합니다.',
  },
  great_white_shark: {
    summaryKo:
      '삼각형 등지느러미와 압도적인 턱 힘을 지닌 지구 바다의 대표적인 최상위 포식자입니다. 범고래와 영역을 두고 치열한 라이벌전을 벌이기도 합니다.',
    funFactKo: '이빨이 여러 줄로 배열되어 있어 사냥 중 이빨이 빠져도 뒤쪽에서 새 이빨이 끊임없이 올라옵니다.',
  },
  goblin_shark: {
    summaryKo:
      '길게 튀어나온 주걱 모양의 코와 분홍빛 피부를 지닌 살아있는 화석 심해 상어입니다. 사냥할 때 턱이 앞으로 튕겨 나오며 먹이를 낚아챕니다.',
    funFactKo: '약 1억 2천만 년 전 백악기 시절의 모습을 거의 그대로 간직한 희귀 심해종입니다.',
  },
  thresher_long_shark: {
    summaryKo:
      '몸길이만큼이나 길고 유려한 채찍 모양의 꼬리지느러미를 지닌 환도상어입니다. 거대한 꼬리를 채찍처럼 휘둘러 충격파로 물고기 떼를 기절시킵니다.',
    funFactKo: '꼬리를 휘두르는 순간 물속에 순간적인 진공 거품이 터질 만큼 강력한 위력을 자랑합니다.',
  },
  megalodon: {
    summaryKo:
      '초심해 해구에서 깨어난 전설의 고대 초대형 상어입니다. 버스보다 긴 거대한 몸집과 손바닥만 한 톱니 이빨로 심해 생태계의 정점에 군림합니다.',
    funFactKo: '고대 지질 시대 바다를 지배했던 최강의 포식자로, 초심해에서도 모사사우루스·대왕오징어와 맞섭니다.',
  },
  mosasaurus: {
    summaryKo:
      '백악기 바다를 호령하던 초대형 해양 파충류 괴수입니다. 악어처럼 강력한 이중 턱과 거대한 지느러미로 심해 해구를 질주합니다.',
    funFactKo: '입천장 안쪽에도 두 번째 이빨 줄이 있어 한 번 문 먹이는 절대 빠져나가지 못합니다.',
  },
  coelacanth: {
    summaryKo:
      '4억 년 전 고생대의 모습을 간직한 푸른 비늘의 ‘살아있는 화석’입니다. 지느러미가 네 다리처럼 튼튼하게 발달해 심해 바위 틈을 천천히 헤엄칩니다.',
    funFactKo: '멸종된 줄 알았다가 20세기에 다시 발견되어 전 세계 해양 생물학계를 뒤흔든 전설의 심해어입니다.',
  },
  orca_whale: {
    summaryKo:
      '선명한 흑백 무늬와 우뚝 솟은 등지느러미를 지닌 ‘바다의 제왕’ 범고래입니다. 뛰어난 지능과 폭발적인 힘으로 백상아리조차 긴장시키는 최상위 포식자입니다.',
    funFactKo: '무리마다 고유한 울음소리 사투리를 가지고 있으며 정교한 협동 사냥 전술을 구사합니다.',
  },
  humpback_whale: {
    summaryKo:
      '거대한 날개 같은 긴 가슴지느러미를 펼치고 대양을 누비는 초대형 혹등고래입니다. 깊고 아름다운 노래를 부르며 수면 위로 솟구치는 장관을 연출합니다.',
    funFactKo: '거품 그물(버블넷)을 만들어 물고기 떼를 한곳에 모은 뒤 거대한 입으로 한꺼번에 사냥합니다.',
  },
  giant_squid: {
    summaryKo:
      '초심해 암흑 해구에 서식하는 초대형 두족류 보스입니다. 접시만 한 거대한 발광 눈과 톱니 흡반이 달린 두 가닥의 긴 촉수로 먹이를 휘감으며 향유고래와 숙명의 대결을 펼칩니다.',
    funFactKo: '지구 생물 중 가장 큰 눈을 지녀 칠흑 같은 심해 300m에서도 미세한 생물발광을 포착합니다.',
  },
  kraken_octopus_monster: {
    summaryKo:
      '전설 속 바다 괴물 크라켄을 연상시키는 초심해 대왕문어 괴수입니다. 여덟 개의 거대한 발광 촉수로 거센 소용돌이와 짙은 먹물 폭풍을 일으킵니다.',
    funFactKo: '심장 3개와 9개의 뇌 신경망을 가져 여덟 다리가 각자 독립적으로 움직이며 주변을 감시합니다.',
  },
  giant_clam_meat: {
    summaryKo:
      '산호초 바닥에 단단히 자리 잡고 화려한 물결무늬 외투막을 펼치는 대왕조개입니다. 때때로 안에서 영롱한 심해 진주가 자라납니다.',
    funFactKo: '외투막 속 공생 조류가 햇빛으로 광합성을 해 조개에게 영양분을 공급합니다.',
  },
  golden_sea_urchin: {
    summaryKo:
      '암반 틈에 붙어 해조류를 먹고 사는 황금빛 성게입니다. 사방으로 뻗은 촘촘한 가시로 포식자로부터 스스로를 지킵니다.',
    funFactKo: '가시 사이에 수많은 투명한 관족이 숨어 있어 바위 벽면을 천천히 기어오를 수 있습니다.',
  },
  golden_seahorse: {
    summaryKo:
      '머리 위에 작은 왕관 모양 돌기가 솟아 있는 신비로운 황금빛 해마입니다. 산호초 사이를 직립 자세로 둥실둥실 떠다니며 꼬리로 해초를 감고 휴식합니다.',
    funFactKo: '수컷 배에 육아낭이 있어 알을 품고 새끼를 낳는 자연계에서 아주 드문 생물입니다.',
  },
  giant_octopus: {
    summaryKo:
      '암초와 동굴을 자유자재로 누비는 영리한 대왕문어입니다. 주변 바위와 똑같은 색과 질감으로 순식간에 변신해 몸을 숨깁니다.',
    funFactKo: '부리만 통과할 수 있으면 자기 몸보다 훨씬 좁은 바위 틈도 유연하게 빠져나갑니다.',
  },
  red_king_crab: {
    summaryKo:
      '단단한 붉은 갑각과 긴 다리로 차가운 심해 바닥을 성큼성큼 걸어 다니는 대형 갑각류입니다. 강력한 집게발로 조개껍데기를 손쉽게 부숩니다.',
    funFactKo: '다리가 8개처럼 보이지만 마지막 한 쌍이 등껍질 안쪽에 접혀 아가미를 청소하는 데 쓰입니다.',
  },
  polar_bear: {
    summaryKo:
      '북극 빙하 바다를 당당하게 헤엄치는 최강의 극지 맹수입니다. 두꺼운 흰 털과 지방층 덕분에 영하의 얼음물 속에서도 지치지 않고 사냥합니다.',
    funFactKo: '흰색으로 보이는 털은 사실 속이 빈 투명한 관 모양이며, 그 아래 피부는 열을 흡수하기 위해 검은색입니다.',
  },
  beluga_whale: {
    summaryKo:
      '순백의 피부와 동그랗고 사랑스러운 이마(멜론)를 지닌 북극해의 흰고래입니다. 다양한 음색의 휘파람 소리를 내어 ‘바다의 카나리아’로 불립니다.',
    funFactKo: '다른 고래들과 달리 목뼈가 유연해 고개를 좌우와 위아래로 자유롭게 돌릴 수 있습니다.',
  },
  emperor_penguin: {
    summaryKo:
      '남극 얼음 바다를 어뢰처럼 날렵하게 잠수해 헤엄치는 세계 최대 크기의 펭귄입니다. 선명한 노란 목 무늬와 턱시도 깃털이 돋보입니다.',
    funFactKo: '숨을 한 번 참고 20분 이상 잠수해 수심 500m 아래까지 내려갈 수 있는 최고의 잠수부입니다.',
  },
  spinner_dolphin: {
    summaryKo:
      '하와이 맑은 바다에서 공중으로 뛰어올라 팽이처럼 빙글빙글 회전하는 쾌활한 돌고래입니다. 무리를 지어 보트 옆을 나란히 달리길 좋아합니다.',
    funFactKo: '한 번 점프할 때 공중에서 최대 7바퀴까지 회전하며 동료들에게 자신의 위치를 알립니다.',
  },
  miami_sailfish: {
    summaryKo:
      '거대한 돛처럼 펼쳐지는 푸른 등지느러미와 긴 창 모양 주둥이를 지닌 바다에서 가장 빠른 물고기입니다. 사냥할 때 등지느러미를 세워 물고기 떼를 가둡니다.',
    funFactKo: '순간 속도가 시속 110km에 달하며 흥분하면 몸 옆면에 네온빛 푸른 줄무늬가 번쩍입니다.',
  },
  swordfish: {
    summaryKo:
      '검처럼 길고 납작한 주둥이를 지닌 외양의 대형 포식어입니다. 거대한 눈과 강력한 추진력으로 중심해까지 오르내리며 오징어와 다랑어를 사냥합니다.',
    funFactKo: '눈과 뇌 주변에 특수 발열 기관이 있어 차가운 심해에서도 시력과 반응 속도가 떨어지지 않습니다.',
  },
  sperm_whale: {
    summaryKo:
      '거대한 사각형 머리를 지닌 초대형 이빨고래이자 초심해의 절대 강자입니다. 수심 300m 이상 잠수해 대왕오징어와 치열한 혈투를 벌입니다.',
    funFactKo: '지구 생물 중 가장 큰 뇌를 가졌으며, 강력한 초음파 딸깍 소리로 칠흑 같은 심해를 스캔합니다.',
  },
  gray_whale: {
    summaryKo:
      '따개비 무늬가 고풍스럽게 새겨진 회색 몸통의 초대형 귀신고래입니다. 얕은 연안부터 깊은 대양까지 수만 km를 회유하는 강인한 여행자입니다.',
    funFactKo: '해저 바닥을 옆으로 스치며 모래 속 갑각류를 수염판으로 걸러 먹는 독특한 사냥법을 씁니다.',
  },
  bowhead_whale: {
    summaryKo:
      '활처럼 굽은 거대한 턱과 하얀 턱끝 무늬를 지닌 북극해의 초대형 고래입니다. 두꺼운 얼음층을 머리로 들이받아 깨고 숨구멍을 열어냅니다.',
    funFactKo: '포유류 중 가장 긴 수명을 자랑해 200년 넘게 살아가는 개체도 발견되었습니다.',
  },
  blue_whale: {
    summaryKo:
      '지구 역사상 존재했던 모든 동물을 통틀어 가장 거대한 초대형 흰긴수염고래입니다. 압도적인 크기와 웅장한 저주파 울음소리로 남극과 대양을 압도합니다.',
    funFactKo: '심장 크기만 소형 자동차만 하며, 혀 하나의 무게가 성인 코끼리 한 마리와 맞먹습니다.',
  },
  minke_whale: {
    summaryKo:
      '가슴지느러미의 선명한 흰 띠와 날렵한 유선형 몸매를 지닌 연안·외양의 대형 수염고래입니다. 호기심이 많아 배 근처까지 다가와 모습을 드러내곤 합니다.',
    funFactKo: '수염고래 중 비교적 날렵해 재빠른 방향 전환으로 멸치와 크릴 떼를 추격합니다.',
  },
  bluefin_tuna: {
    summaryKo:
      '검푸른 등과 은빛 배가 조화를 이루는 ‘바다의 다이아몬드’ 참다랑어입니다. 엄청난 근육량과 지구력으로 태평양을 횡단하는 대표 회유어입니다.',
    funFactKo: '시속 70km 이상의 고속으로 헤엄칠 때 등지느러미를 홈 속으로 접어 물의 저항을 줄입니다.',
  },
  sunfish_mola: {
    summaryKo:
      '꼬리지느러미 없이 거대한 둥근 쟁반처럼 생긴 독특한 초대형 어류 개복치입니다. 수면 근처에 옆으로 누워 햇볕을 쬐며 기생충을 털어내는 습성이 있습니다.',
    funFactKo: '한 번에 최대 3억 개의 알을 낳아 척추동물 중 가장 많은 알을 산란하는 기록을 가지고 있습니다.',
  },
  giant_oarfish: {
    summaryKo:
      '은빛 리본처럼 길게 뻗은 몸과 붉은 왕관 모양의 등지느러미가 신비로운 전설의 심해어 산갈치입니다. 옛 선원들이 ‘바다뱀(용왕의 사자)’으로 여겼던 주인공입니다.',
    funFactKo: '몸길이가 10m 이상 자라기도 하며 심해에서는 머리를 위로 세운 채 수직으로 떠서 먹이를 기다립니다.',
  },
  napoleon_wrasse: {
    summaryKo:
      '이마가 나폴레옹의 모자처럼 둥글게 솟아 있고 청록빛 기하학 무늬가 화려한 산호초의 거대 어류입니다. 독이 있는 불가사리와 성게까지 먹어치웁니다.',
    funFactKo: '산호초를 파괴하는 가시왕관불가사리의 천적이어서 산호초 생태계를 지키는 수호자 역할을 합니다.',
  },
  flying_fish: {
    summaryKo:
      '날개처럼 넓게 펼쳐지는 가슴지느러미로 수면 위를 수십 미터씩 활공하는 표층의 곡예사입니다. 참치나 돛새치가 쫓아오면 물 밖으로 날아올라 위기를 벗어납니다.',
    funFactKo: '꼬리지느러미를 1초에 50번 이상 흔들어 가속한 뒤 수면 위로 도약해 200m 가까이 날아갈 수 있습니다.',
  },
  african_lion: {
    summaryKo:
      '황금빛 갈기와 우렁찬 포효로 남아프리카 사바나 초원을 호령하는 ‘동물의 왕’ 사자입니다. 초원의 최상위 포식자로서 먹잇감과 침입자를 맹렬히 추적합니다.',
    funFactKo: '사자의 포효 소리는 고요한 밤 사바나 초원에서 최대 8km 밖까지 울려 퍼집니다.',
  },
  african_elephant: {
    summaryKo:
      '육상 동물 중 가장 거대한 몸집과 긴 코, 웅장한 상아를 지닌 사바나의 지배자입니다. 큰 귀를 펄럭여 체온을 식히며 무리를 지어 초원을 행진합니다.',
    funFactKo: '코에만 4만 개 이상의 근육이 있어 거대한 나무를 쓰러뜨리는 힘과 작은 열매를 집는 섬세함을 모두 갖췄습니다.',
  },
  savanna_zebra: {
    summaryKo:
      '개체마다 고유한 흑백 줄무늬를 지닌 사바나의 초식동물입니다. 무리를 지어 달릴 때 줄무늬가 어지럽게 겹쳐 포식자의 시선을 교란합니다.',
    funFactKo: '사자와 치타의 추격을 따돌리기 위해 지그재그로 빠르게 달리고 강력한 뒷발차기로 반격하기도 합니다.',
  },
  reticulated_giraffe: {
    summaryKo:
      '지구에서 가장 키가 큰 육지 동물로, 그물 모양의 갈색 무늬와 긴 목을 이용해 아카시아 나무 꼭대기의 여린 잎을 먹습니다.',
    funFactKo: '긴 목 때문에 높은 곳에서 천적을 미리 발견할 수 있어 사바나 초원의 살아있는 망루 역할을 합니다.',
  },
  white_rhino: {
    summaryKo:
      '갑옷처럼 두꺼운 피부와 묵직한 두 개의 뿔을 지닌 초원의 중장갑 거수입니다. 온순해 보이지만 영역이 침범당하면 전차처럼 돌진합니다.',
    funFactKo: '코뿔소의 뿔은 뼈가 아니라 사람의 손톱과 같은 케라틴 섬유가 촘촘히 뭉쳐 만들어진 구조입니다.',
  },
  spotted_cheetah: {
    summaryKo:
      '유연한 척추와 검은 점무늬, 눈 아래 눈물 자국 무늬를 지닌 지구 육상 최속의 스프린터입니다. 3초 만에 시속 100km에 도달합니다.',
    funFactKo: '얼굴의 검은 눈물선 무늬는 사바나의 강렬한 햇빛 반사를 흡수해 사냥 시 시야를 선명하게 해줍니다.',
  },
  dromedary_camel: {
    summaryKo:
      '북아프리카 사하라 사막의 모래 폭풍을 견디며 묵묵히 걸어가는 ‘사막의 배’ 단봉낙타입니다. 등의 혹에는 물이 아니라 에너지원인 지방이 저장되어 있습니다.',
    funFactKo: '두 겹의 긴 속눈썹과 여닫을 수 있는 콧구멍 덕분에 거센 모래바람 속에서도 시야와 호흡을 지킵니다.',
  },
  fennec_fox: {
    summaryKo:
      '얼굴보다 커 보이는 쫑긋한 큰 귀가 매력적인 사하라 사막의 작은 여우입니다. 밤이 되면 모래 언덕을 누비며 곤충과 작은 먹이를 찾아냅니다.',
    funFactKo: '거대한 귀는 모래 밑 작은 벌레의 움직임을 들을 뿐 아니라 뜨거운 체열을 바깥으로 식히는 라디에이터 역할을 합니다.',
  },
  emperor_scorpion: {
    summaryKo:
      '칠흑 같은 외골격과 강력한 집게, 머리 위로 치켜든 맹독 꼬리침을 지닌 사막의 거대 전갈입니다. 사막 암석 틈에 숨어 있다가 순식간에 기습합니다.',
    funFactKo: '자외선(UV) 빛을 받으면 등껍질 전체가 신비로운 청록색 형광빛으로 빛나는 특징이 있습니다.',
  },
  egyptian_cobra: {
    summaryKo:
      '목 주변의 후드를 넓게 펼치고 고개를 세워 위협하는 사하라의 전설적인 독사입니다. 고대 파라오의 왕관 장식으로도 상징되던 신비로운 포식자입니다.',
    funFactKo: '위험을 감지하면 몸 앞쪽을 수직으로 세워 몸집을 훨씬 커 보이게 만드는 후드 위협 자세를 취합니다.',
  },
  scimitar_oryx: {
    summaryKo:
      '초승달처럼 우아하게 뒤로 휘어진 긴 쌍뿔을 지닌 사막의 대형 영양입니다. 뜨거운 사하라에서도 극소량의 수분만으로 버틸 수 있는 강인한 생명력을 지녔습니다.',
    funFactKo: '체온이 45도 가까이 올라가도 견딜 수 있는 특수 혈관 냉각 구조로 사막 한낮의 열기를 이겨냅니다.',
  },
  desert_ostrich: {
    summaryKo:
      '날지 못하지만 튼튼한 두 다리로 시속 70km까지 질주하는 세계 최대 크기의 새입니다. 긴 목과 큰 눈으로 사막 지평선 너머의 위험을 감지합니다.',
    funFactKo: '타조의 눈은 지름 5cm로 육상 척추동물 중 가장 크며, 강력한 발차기는 사자도 경계할 만큼 위력적입니다.',
  },
  golden_eagle: {
    summaryKo:
      '황금빛 뒷목 깃털과 강철 같은 발톱으로 고고도 상공을 제패하는 하늘의 제왕 검독수리입니다. 넓은 날개로 상승기류를 타며 먹이를 정밀하게 노립니다.',
    funFactKo: '사람보다 최대 8배 뛰어난 시력을 지녀 수 km 상공에서도 지상의 작은 움직임을 포착합니다.',
  },
  peregrine_falcon: {
    summaryKo:
      '날개를 접고 수직 급강하할 때 시속 320km를 돌파하는 지구상 모든 동물 중 가장 빠른 사냥꾼 송골매입니다. 창공의 전투기처럼 먹이를 낚아챕니다.',
    funFactKo: '초고속 급강하 중에도 숨을 쉴 수 있도록 콧구멍 속에 제트엔진 흡입구와 같은 원뿔형 뼈 구조가 있습니다.',
  },
  greater_flamingo: {
    summaryKo:
      '화사한 산호빛 분홍 깃털과 가늘고 긴 다리로 하늘을 우아하게 비행하는 홍학입니다. 무리를 지어 석호와 해안 상공을 장관처럼 수놓습니다.',
    funFactKo: '태어날 때는 회색 깃털이지만 카로티노이드가 풍부한 새우와 조류를 먹으면서 아름다운 분홍빛으로 물듭니다.',
  },
  wandering_albatross: {
    summaryKo:
      '날개 길이가 3.5m에 달하는 현존 조류 중 가장 넓은 날개를 지닌 창공의 글라이더입니다. 날갯짓 거의 없이 바다 바람을 타고 지구를 한 바퀴 돕니다.',
    funFactKo: '해풍의 속도 차이를 이용하는 ‘역동적 활공’ 기술로 몇 달 동안 땅에 내려오지 않고 비행할 수 있습니다.',
  },
  pelican_sky: {
    summaryKo:
      '커다란 주머니가 달린 긴 부리로 해안 상공을 낮게 비행하다 물고기를 한꺼번에 퍼 올리는 바닷새입니다. 유쾌하고 넉넉한 실루엣이 인상적입니다.',
    funFactKo: '부리 아래의 신축성 있는 주머니는 물 10리터 이상을 담을 수 있으며 물만 빼고 물고기만 삼킵니다.',
  },
  condor_vulture: {
    summaryKo:
      '성층권 가까운 초고고도 상승기류를 타고 웅장하게 활공하는 초대형 맹금류 안데스콘도르입니다. 검은 날개와 하얀 목도리 깃털이 위엄을 더합니다.',
    funFactKo: '날개 끝 깃털이 손가락처럼 벌어져 있어 거친 고산 기류 속에서도 흔들림 없이 안정적으로 비행합니다.',
  },
  mars_alien: {
    summaryKo:
      '우주 대기권을 돌파해 도달한 외계 행성과 화성에서 조우하게 되는 신비로운 외계 지성체입니다. 빛나는 우주 사절의 아우라와 플라즈마 광선을 구사합니다.',
    funFactKo: '지구 탐험가에게 호기심과 경계심을 동시에 보이며, 행성 간 생태계의 비밀을 간직한 존재입니다.',
  },
  east_sea_pollock: {
    summaryKo:
      '차가운 한류가 흐르는 바다를 무리 지어 헤엄치는 은빛 명태(생태)입니다. 날렵한 몸매와 뚜렷한 옆줄 무늬가 특징인 대표적인 한류성 어류입니다.',
    funFactKo: '상태와 건조 방식에 따라 생태·동태·황태·노가리 등 수십 가지 이름으로 불릴 만큼 친숙한 물고기입니다.',
  },
  hallasan_boar: {
    summaryKo:
      '울창한 산악 숲과 화산 오름을 누비는 튼튼한 검은 털의 야생 멧돼지입니다. 날카로운 송곳니와 탄탄한 체격으로 산악 지대를 거침없이 돌파합니다.',
    funFactKo: '뛰어난 후각으로 땅속 깊이 묻힌 뿌리와 열매까지 정확히 찾아내는 산림의 개척자입니다.',
  },
  baekdusan_tiger: {
    summaryKo:
      '눈 덮인 산악 지대와 바위 절벽을 지배하는 웅장한 설산 호랑이입니다. 선명한 검은 줄무늬와 압도적인 도약력으로 산악 생태계의 정점에 군림합니다.',
    funFactKo: '두꺼운 겨울 털과 넓은 발바닥 덕분에 깊은 눈밭에서도 소리 없이 사냥감에 다가갈 수 있습니다.',
  },
  alpine_ibex: {
    summaryKo:
      '뒤로 길게 휘어진 마디진 쌍뿔을 자랑하는 고산 절벽의 산양입니다. 거의 수직에 가까운 바위 절벽도 미끄러지지 않고 성큼성큼 뛰어오릅니다.',
    funFactKo: '탄력 있는 고무 같은 발굽 바깥 테두리 덕분에 동전 크기만 한 바위 틈에도 발을 딛고 설 수 있습니다.',
  },
  arctic_fox: {
    summaryKo:
      '눈보라가 휘몰아치는 북극 설원에 완벽하게 녹아드는 순백의 털을 가진 북극여우입니다. 복슬복슬한 꼬리를 담요처럼 말고 추위를 이겨냅니다.',
    funFactKo: '영하 50도의 혹한에서도 얼어붙지 않도록 발바닥까지 빽빽한 털이 자라 있습니다.',
  },
  arctic_reindeer: {
    summaryKo:
      '나뭇가지처럼 웅장하게 뻗은 뿔을 달고 북극 툰드라 설원을 대이동하는 순록입니다. 암컷과 수컷 모두 멋진 뿔을 기르는 유일한 사슴과 동물입니다.',
    funFactKo: '겨울이 되면 눈 색깔이 황금빛에서 푸른빛으로 변해 어두운 극야 속에서도 자외선과 포식자를 감지합니다.',
  },
  antarctic_leopard_seal: {
    summaryKo:
      '표범 같은 점무늬와 날렵한 턱을 지닌 남극 빙하 지대의 최상위 해양 포식자입니다. 얼음 위와 바닷속 모두에서 황제펭귄을 노리는 민첩한 사냥꾼입니다.',
    funFactKo: '크릴을 걸러 먹을 수 있는 세 갈래 어금니와 큰 먹이를 잡는 송곳니를 모두 갖춘 만능 포식자입니다.',
  },
  alien_abyss_leviathan: {
    summaryKo:
      '외계 행성의 심해 바다를 지배하는 초대형 생물발광 레비아탄입니다. 네온 시안과 보라빛 에너지 맥동이 몸 전체를 따라 흐르며 심해 전체를 밝힙니다.',
    funFactKo: '외계 해저의 높은 수압과 방사선 에너지를 양분으로 삼아 지구 고래에 맞먹는 크기로 진화했습니다.',
  },
  alien_plasma_jelly: {
    summaryKo:
      '외계 바다에서 순수한 플라즈마 전하를 띠며 유영하는 네온 해파리입니다. 투명한 우산 아래로 번개 같은 촉수가 춤추며 다가오는 물체를 감전시킵니다.',
    funFactKo: '촉수에서 발생하는 미세한 플라즈마 방전은 외계 바다의 어둠 속에서 아름다운 오로라 물결을 만듭니다.',
  },
  alien_crystal_nautilus: {
    summaryKo:
      '반짝이는 크리스탈 껍질 속에 나선형 보석 방을 품고 있는 외계 앵무조개입니다. 외계 행성의 광물 바다에서 빛을 굴절시키며 평화롭게 헤엄칩니다.',
    funFactKo: '껍질 내부의 가스 압력을 미세하게 조절해 어떤 외계 중력에서도 정확히 원하는 수심에 떠 있습니다.',
  },
  alien_crawler_beast: {
    summaryKo:
      '단단한 외골격 갑피와 여섯 개의 강력한 다리로 외계 행성의 암석 지대를 질주하는 괴수입니다. 붉은 감각 기관으로 탐험가를 추적합니다.',
    funFactKo: '중력이 다른 여러 행성 지형에서도 여섯 다리의 흡착 발톱으로 절벽과 분화구를 자유롭게 이동합니다.',
  },
  alien_spore_stag: {
    summaryKo:
      '머리 위에 수정처럼 빛나는 발광 포자 뿔을 피워 올린 신비로운 외계 초식동물입니다. 발걸음을 옮길 때마다 은은한 별빛 포자가 공기 중에 흩날립니다.',
    funFactKo: '뿔에서 퍼지는 발광 포자는 척박한 외계 토양에 새로운 외계 식물을 싹틔우는 역할을 합니다.',
  },
  alien_sky_manta: {
    summaryKo:
      '외계 행성의 짙은 성운 대기를 바닷속처럼 유영하는 거대한 하늘 가오리입니다. 오로라빛 날개막이 대기 전류를 타고 우아하게 물결칩니다.',
    funFactKo: '대기 중 부유하는 미세 이온 입자를 흡수해 날개에 부력을 만들어 평생 땅에 닿지 않고 살아갑니다.',
  },
  alien_void_phoenix: {
    summaryKo:
      '외계 행성 상층 대기권에서 성운 불꽃을 휘감고 비상하는 전설의 우주 불사조 보스입니다. 눈부신 플라즈마 날갯짓으로 하늘 전체를 수놓습니다.',
    funFactKo: '우주 방사선 폭풍이 몰아칠수록 깃털의 성운 불꽃이 더욱 강렬하게 타오른다고 전해집니다.',
  },
  abyssal_gulper_eel: {
    summaryKo:
      '몸통의 절반을 차지할 만큼 거대한 펠리컨 주머니 턱을 지닌 기괴한 심해 괴물장어입니다. 턱을 180도 가까이 벌려 자신보다 큰 먹이도 통째로 삼킵니다.',
    funFactKo: '채찍처럼 긴 꼬리 끝에서 붉고 푸른 발광 빛을 반짝여 어둠 속 먹이를 입 앞까지 유인합니다.',
  },
  dunkleosteus_monster: {
    summaryKo:
      '3억 6천만 년 전 고생대 데본기 바다를 지배했던 전설의 고대 괴물갑주어입니다. 뼈로 된 강철 갑옷 두개골과 가위처럼 맞물리는 칼날 턱을 지녔습니다.',
    funFactKo: '이빨 대신 턱뼈 자체가 날카로운 칼날로 진화해, 입을 다물 때마다 스스로 칼날이 더 예리하게 갈립니다.',
  },
  fangtooth_viperfish: {
    summaryKo:
      '입을 닫아도 밖으로 삐져나올 만큼 길고 투명한 바늘 송곳니를 지닌 심해 괴물고기입니다. 머리 위의 긴 발광 낚싯대로 먹이를 유혹한 뒤 맹렬히 덮칩니다.',
    funFactKo: '길고 뾰족한 송곳니가 먹이를 감옥 창살처럼 가두어 한 번 물면 절대 도망치지 못하게 막습니다.',
  },
  volcanic_hydra_fish: {
    summaryKo:
      '초심해 화산 열수구에서 태어난 두 개의 머리를 지닌 전설의 심해 괴물 용고기입니다. 용암처럼 붉게 타오르는 지느러미와 쌍두의 합동 공격으로 심해를 지배합니다.',
    funFactKo: '뜨거운 해저 화산 열수구 근처의 유황 에너지를 흡수해 두 머리가 번갈아 가며 초고온 열파를 뿜습니다.',
  },
  leafy_seadragon: {
    summaryKo:
      '온몸에 진짜 해초 나뭇잎처럼 하늘거리는 장식 지느러미가 돋아난 환상적인 해룡입니다. 해초 숲 사이를 천천히 떠다니면 식물과 구별할 수 없을 정도입니다.',
    funFactKo: '나뭇잎 모양 장식은 헤엄치는 데 쓰지 않고 오로지 위장용이며, 등과 목의 투명한 작은 지느러미로 우아하게 추진합니다.',
  },
  barreleye_ghostfish: {
    summaryKo:
      '머리 전체가 수정 구슬처럼 투명해 두개골 안쪽의 초록빛 원통형 두 눈이 훤히 들여다보이는 신기한 심해어 데메니기스입니다.',
    funFactKo: '투명한 머리 속 초록 눈을 위쪽으로 회전시켜 머리 위를 지나가는 해파리의 그림자를 감시합니다.',
  },
  sea_angel_clione: {
    summaryKo:
      '유리처럼 투명한 몸통에 한 쌍의 천사 날개를 팔랑이며 차가운 바다를 유영하는 신비로운 ‘바다의 천사’ 클리오네입니다. 몸 중앙에서 붉은 하트빛 기관이 빛납니다.',
    funFactKo: '평소엔 천사처럼 우아하지만 사냥 순간에는 머리에서 여섯 개의 촉수가 펼쳐지는 반전 매력을 지녔습니다.',
  },
  vampire_phantom_squid: {
    summaryKo:
      '진홍빛 벨벳 망토 같은 지느러미 막과 푸른 발광 눈을 지닌 심해의 신비로운 흡혈오징어입니다. 위험하면 망토를 뒤집어 가시 돋친 구 모양으로 변신합니다.',
    funFactKo: '이름은 흡혈오징어지만 피를 빨지 않고 심해에 눈처럼 떨어지는 유기물 ‘바다 눈’을 먹고 사는 온순한 고대 두족류입니다.',
  },
  // === 신규 실존 해양생물 34종 도감 설명 ===
  moorish_idol: {
    summaryKo:
      '등지느러미가 긴 흰 깃발처럼 우아하게 흩날리는 열대 산호초의 상징 깃대돔입니다. 선명한 흑백과 황금색 줄무늬 덕분에 산호초에서 단연 돋보입니다.',
    funFactKo: '길게 늘어진 등지느러미 깃발은 나이가 들수록 더욱 우아하게 자라며, 산호 틈의 해면을 먹는 데 특화된 뾰족한 주둥이를 지녔습니다.',
  },
  mandarinfish: {
    summaryKo:
      '네온 블루, 주황, 에메랄드빛 미로 무늬가 온몸에 수놓아진 세상에서 가장 화려한 산호초 물고기 만다린피쉬입니다. 비늘 대신 특수한 푸른 색소 세포를 지녔습니다.',
    funFactKo: '피부에서 독특한 냄새가 나는 보호 점액을 분비해 천적이 쉽게 다가오지 못합니다.',
  },
  emperor_angelfish: {
    summaryKo:
      '짙은 코발트블루 바탕에 찬란한 황금빛 세로줄과 푸른 테두리의 검은 가면 무늬를 두른 산호초의 귀족 황제엔젤피쉬입니다.',
    funFactKo: '어린 치어 시절에는 동심원 모양의 하얀 소용돌이 무늬를 띠다가 성어가 되면서 완전히 다른 황금 줄무늬로 변신합니다.',
  },
  parrotfish_rainbow: {
    summaryKo:
      '앵무새 부리처럼 단단하게 융합된 이빨과 에메랄드·장밋빛 비늘을 지닌 무지개 비늘돔입니다. 죽은 산호를 갉아먹어 고운 흰 모래를 만들어냅니다.',
    funFactKo: '열대 해변의 새하얀 백사장 모래 중 상당 부분이 비늘돔이 산호를 소화하고 배출한 산호 모래로 이루어져 있습니다.',
  },
  boxfish_yellow: {
    summaryKo:
      '네모난 상자처럼 단단한 골판 갑옷과 샛노란 물방울무늬를 지닌 귀여운 노랑 거북복입니다. 작은 지느러미를 헬리콥터처럼 파닥이며 제자리에서도 회전합니다.',
    funFactKo: '극도로 위협을 느끼면 피부에서 오스트라시톡신이라는 방어 물질을 내뿜어 주변 포식자를 쫓아냅니다.',
  },
  moray_eel: {
    summaryKo:
      '에메랄드빛 근육질 몸체로 산호초 동굴에 숨어 있다가 번개처럼 덮치는 초록 곰치입니다. 날카로운 유리 같은 이빨과 강인한 턱을 지녔습니다.',
    funFactKo: '입 안쪽 목구멍에 먹이를 안으로 끌어당기는 두 번째 턱(인두턱)이 숨어 있어 한 번 문 먹이는 절대 놓치지 않습니다.',
  },
  atlantic_salmon: {
    summaryKo:
      '은빛 강철 비늘과 탄탄한 유선형 근육으로 북대서양과 차가운 한류를 가로지르는 대서양 연어입니다. 바다에서 자란 뒤 자신이 태어난 강으로 돌아오는 위대한 회유어입니다.',
    funFactKo: '지구 자기장과 모천의 미세한 냄새를 기억해 수천 km 떨어진 바다에서도 정확히 고향 강어귀를 찾아옵니다.',
  },
  yellowtail_amberjack: {
    summaryKo:
      '등은 짙은 청색, 옆면에는 선명한 황금색 줄무늬가 뻗어 있는 고속 회유어 대방어입니다. 무리를 지어 고속으로 먹잇감을 몰아 사냥합니다.',
    funFactKo: '겨울철 차가운 해류를 타고 회유하며 몸에 풍부한 영양을 비축하는 대양의 강인한 수영 선수입니다.',
  },
  flounder_halibut: {
    summaryKo:
      '납작한 타원형 몸통과 모래바닥을 완벽히 모방하는 위장 무늬를 지닌 저서 어류 광어(넙치)입니다. 해저에 납작 엎드려 있다가 지나가는 먹이를 순식간에 덮칩니다.',
    funFactKo: '치어 때는 일반 물고기처럼 양옆에 눈이 있지만 성장하면서 한쪽 눈이 반대편으로 이동해 두 눈이 모두 위쪽을 향하게 됩니다.',
  },
  red_snapper: {
    summaryKo:
      '화사한 선홍빛 비늘 위에 청록색 반점이 별처럼 반짝이는 ‘바다의 여왕’ 참돔입니다. 단단한 턱으로 게와 새우, 조개류까지 거뜬히 부숴 먹습니다.',
    funFactKo: '수명이 20~40년에 달할 만큼 장수하는 어종으로, 예로부터 바다의 귀한 복을 상징하는 물고기로 사랑받았습니다.',
  },
  stonefish_reef: {
    summaryKo:
      '이끼 낀 울퉁불퉁한 바위와 구별이 불가능할 정도로 완벽한 위장 능력을 지닌 스톤피쉬입니다. 등지느러미에 강력한 13개의 독가시를 숨기고 있습니다.',
    funFactKo: '먹이가 눈앞을 스칠 때 0.015초 만에 입을 벌려 바닷물째 빨아들이는 번개 같은 매복 사냥꾼입니다.',
  },
  garden_eel: {
    summaryKo:
      '모래 바닥에서 가느다란 몸을 S자로 흔들며 바닷물 속 플랑크톤을 잡아먹는 사랑스러운 정원장어입니다. 커다란 눈으로 주변을 두리번거립니다.',
    funFactKo: '수십 마리가 모여 모래 위에서 해초처럼 흔들리는 모습이 마치 바닷속 정원 같아 정원장어라는 이름이 붙었습니다.',
  },
  tiger_shark: {
    summaryKo:
      '회청색 몸통에 호랑이처럼 선명한 어두운 세로 줄무늬가 새겨진 대형 포식자 뱀상어입니다. 열대와 아열대 해역을 넓게 순찰하며 거북이와 어류를 사냥합니다.',
    funFactKo: '톱니 모양의 단단한 곡선형 이빨을 지녀 바다거북의 단단한 등껍질까지 깨물 수 있는 강력한 악력을 자랑합니다.',
  },
  basking_shark: {
    summaryKo:
      '고래상어 다음으로 세상에서 두 번째로 큰 초대형 상어 돌묵상어입니다. 거대한 입을 활짝 벌린 채 천천히 헤엄치며 바닷물 속 플랑크톤만 걸러 먹는 온순한 거인입니다.',
    funFactKo: '한 시간에 올림픽 수영장 1개 분량에 맞먹는 약 2,000톤의 바닷물을 아가미로 여과해 먹이를 모읍니다.',
  },
  leopard_shark: {
    summaryKo:
      '모래빛 황금 피부 위에 표범 같은 어두운 안장 무늬와 반점이 수놓아진 아름다운 연안 상어입니다. 해초 숲과 모래톱을 우아하게 누빕니다.',
    funFactKo: '성격이 매우 온순하고 사교적이어서 따뜻한 연안 해역에서는 여러 마리가 무리를 지어 휴식하는 모습을 볼 수 있습니다.',
  },
  spotted_eagle_ray: {
    summaryKo:
      '짙은 남색 날개 위에 눈꽃 같은 하얀 고리 무늬가 가득 수놓아진 우아한 매가오리입니다. 기다란 채찍 꼬리를 끌며 바닷속을 새처럼 날아다닙니다.',
    funFactKo: '때때로 수면 위로 높이 뛰어올라 공중 도약을 선보이며, 단단한 판 모양 이빨로 조개와 소라를 깨 먹습니다.',
  },
  torpedo_electric_ray: {
    summaryKo:
      '둥근 원반형 몸통 양옆에 강력한 생체 발전 기관을 품고 있는 전기가오리입니다. 먹이나 천적이 접근하면 최대 220볼트의 전격을 방출해 기절시킵니다.',
    funFactKo: '근육 세포가 배터리처럼 직렬로 배열된 특수 전기 기관을 진화시켜 고대부터 ‘바다의 번개’로 불렸습니다.',
  },
  cuttlefish_reef: {
    summaryKo:
      '몸 가장자리의 물결치는 지느러미와 시시각각 얼룩말처럼 빛의 파동을 흘려보내는 마법 같은 피부의 소유자 갑오징어입니다.',
    funFactKo: 'W자 모양의 독특한 동공으로 편광까지 감지하며, 피부 색소포로 최면을 거는 듯한 줄무늬 파동을 만들어 먹이를 홀립니다.',
  },
  chambered_nautilus: {
    summaryKo:
      '약 5억 년 전 고생대의 모습을 간직한 진줏빛 황금 나선 껍질의 ‘살아있는 화석’ 앵무조개입니다. 약 90개의 가느다란 촉수로 심해 사면을 유영합니다.',
    funFactKo: '껍질 안쪽이 수십 개의 작은 방으로 나뉘어 있으며, 각 방의 기체와 액체 비율을 조절해 잠수함처럼 자유롭게 부력을 제어합니다.',
  },
  blue_ringed_octopus: {
    summaryKo:
      '평소에는 황금빛 모래색이지만 위협을 느끼면 온몸에 눈부신 네온 파란 고리 무늬를 번쩍이며 경고하는 파란고리문어입니다.',
    funFactKo: '몸집은 작지만 복어 독과 같은 강력한 테트로도톡신을 지니고 있어 화려한 푸른 고리가 곧 절대 건드리지 말라는 경고 신호입니다.',
  },
  american_lobster: {
    summaryKo:
      '단단한 진홍빛 마디 갑옷과 거대한 비대칭 집게발을 지닌 대서양 바닷가재(랍스터)입니다. 차가운 암초 바닥을 긴 더듬이로 탐색하며 걸어 다닙니다.',
    funFactKo: '양쪽 집게발의 역할이 달라 한쪽은 조개를 부수는 묵직한 분쇄용, 다른 한쪽은 살을 자르는 날카로운 가위용으로 분화되어 있습니다.',
  },
  mantis_shrimp: {
    summaryKo:
      '무지개빛 에메랄드 갑옷과 공작 같은 화려한 꼬리를 자랑하는 바다의 복서 공작 갯가재(맨티스 쉬림프)입니다. 앞발 망치로 총알 같은 속도의 펀치를 날립니다.',
    funFactKo: '펀치를 휘두르는 순간 바닷물이 순간적으로 끓어오르며 빛과 충격파(캐비테이션)가 터질 만큼 경이로운 파괴력을 지녔으며, 16종류의 색 수용체로 세상을 봅니다.',
  },
  horseshoe_crab: {
    summaryKo:
      '청동 투구 같은 말굽 모양 등껍질과 긴 꼬리 창을 지닌 4억 5천만 년 역사의 살아있는 화석 투구게입니다. 게라는 이름과 달리 거미와 전갈에 더 가까운 절지동물입니다.',
    funFactKo: '투구게의 혈액은 구리 성분 덕분에 신비로운 푸른색을 띠며, 의학계에서 세균 독소를 검출하는 데 귀중하게 활용됩니다.',
  },
  crown_sea_star: {
    summaryKo:
      '다섯 개의 입체적인 팔과 선명한 주홍·호박빛 돌기를 뽐내는 산호초의 불가사리입니다. 팔 아래 수많은 관족으로 암초와 산호 위를 천천히 기어 다닙니다.',
    funFactKo: '팔 하나가 손상되어도 천천히 새 팔을 다시 재생해내는 놀라운 회복력을 가지고 있습니다.',
  },
  blue_glaucus_slug: {
    summaryKo:
      '사파이어 블루와 은빛 날개 같은 여섯 쌍의 깃털 돌기를 펼치고 대양 표층을 떠다니는 ‘푸른 바다용’ 푸른갯민숭달팽이입니다.',
    funFactKo: '고깔해파리를 잡아먹은 뒤 그 독침 세포를 자신의 날개 끝에 그대로 저장해 천적으로부터 스스로를 지키는 놀라운 생존 전략을 씁니다.',
  },
  moon_jellyfish_real: {
    summaryKo:
      '반투명한 유백색 우산 속에 분홍빛 네잎클로버 모양의 생식선이 은은하게 비치는 아름다운 보름달물해파리입니다.',
    funFactKo: '우산을 리듬감 있게 오므렸다 펴며 전 세계 바다를 떠다니며, 햇빛을 받으면 유리공예처럼 영롱한 무지갯빛을 발합니다.',
  },
  sea_otter: {
    summaryKo:
      '북태평양과 차가운 연안 바다에 배를 하늘로 대고 둥실 떠서 좋아하는 조개를 배 위에 올려놓고 깨 먹는 사랑스러운 해달입니다.',
    funFactKo: '잠을 잘 때 파도에 떠내려가지 않도록 다시마 줄기를 몸에 감거나 동료와 두 손을 꼭 맞잡고 자는 습성이 있습니다.',
  },
  walrus_arctic: {
    summaryKo:
      '풍성한 콧수염과 길게 뻗은 한 쌍의 상아를 자랑하는 북극 빙하 바다의 거구 바다코끼리입니다. 두꺼운 지방층으로 얼음 바다의 추위를 이겨냅니다.',
    funFactKo: '최대 1m 가까이 자라는 상아는 빙하 위로 몸을 끌어올리는 아이스 픽이자 천적 북극곰을 견제하는 강력한 무기입니다.',
  },
  dugong_manatee: {
    summaryKo:
      '부드러운 콧수염 주둥이로 얕은 바다의 해초 밭을 느긋하게 풀 뜯듯 헤엄치는 온순한 ‘바다의 인어’ 듀공입니다. 고래처럼 갈라진 꼬리지느러미를 지녔습니다.',
    funFactKo: '옛 항해사들이 바다 위로 고개를 내밀어 숨 쉬는 듀공의 모습을 보고 인어 전설을 탄생시켰다고 전해집니다.',
  },
  bottlenose_dolphin: {
    summaryKo:
      '유선형의 매끈한 회청색 몸매와 미소 짓는 듯한 입매, 뛰어난 지능을 지닌 전 세계 바다의 대표 친구 큰돌고래입니다.',
    funFactKo: '각 개체가 이름처럼 고유한 시그니처 휘파람 소리를 만들어 동료들을 부르며, 초음파 반향정위로 바닷속 지형을 입체적으로 파악합니다.',
  },
  harbor_seal: {
    summaryKo:
      '동그랗고 맑은 눈망울과 회백색 몸에 찍힌 귀여운 점무늬가 매력적인 점박이물범입니다. 차가운 극지 해안과 암초 주변을 민첩하게 유영합니다.',
    funFactKo: '민감한 수염으로 수십 미터 앞을 지나간 물고기가 남긴 미세한 물결 흔적까지 정확히 추적해 사냥합니다.',
  },
  marine_iguana: {
    summaryKo:
      '화산 현무암처럼 검은 비늘과 뾰족한 등갈기를 지닌 지구상 유일하게 바다에 잠수해 해조류를 뜯어 먹는 갈라파고스 바다이구아나입니다.',
    funFactKo: '바닷속에서 삼킨 여분의 소금을 코 주변 특수 염분샘으로 재채기하듯 뿜어내기 때문에 머리 위에 하얀 소금 왕관이 얹히곤 합니다.',
  },
  anglerfish: {
    summaryKo:
      '칠흑 같은 심해에서 머리 위 낚싯대 끝에 청록빛 생물발광 초롱을 달아 먹이를 유인하는 심해의 대표 포식자 초롱아귀입니다.',
    funFactKo: '발광 초롱 속에는 스스로 빛을 내는 공생 발광 박테리아가 살고 있으며, 신축성 있는 위장 덕분에 자기 몸보다 큰 먹이도 삼킬 수 있습니다.',
  },
  blobfish_deep: {
    summaryKo:
      '수심 200m 아래 고압의 심해 바닥 근처를 부레 없이 둥실 떠다니는 말랑말랑한 분홍빛 심해어 블롭피쉬입니다.',
    funFactKo: '바닷물보다 살짝 밀도가 낮은 젤라틴질 근육 덕분에 에너지를 거의 쓰지 않고도 심해 바닥 위를 떠다니며 먹이를 기다립니다.',
  },
  // === 추가 실존 해양생물 20종 도감 설명 ===
  oceanic_whitetip_shark: {
    summaryKo:
      '넓은 노처럼 둥글고 거대한 가슴·등지느러미 끝마다 눈처럼 하얀 무늬가 새겨진 대양의 방랑 포식자 장완흉상어입니다. 망망대해를 끝없이 순찰하며 먹이를 추적합니다.',
    funFactKo: '거대한 날개 같은 가슴지느러미 덕분에 꼬리를 거의 흔들지 않고도 글라이더처럼 에너지를 아끼며 대양을 횡단합니다.',
  },
  mako_shark: {
    summaryKo:
      '메탈릭한 사파이어블루 등과 유선형 어뢰 몸매, 초승달 꼬리를 지닌 현존 상어 중 가장 빠른 청상아리입니다. 폭발적인 가속력으로 다랑어와 청새치를 추격합니다.',
    funFactKo: '순간 시속 70km를 돌파하며 수면 위 6m 높이까지 공중 도약할 수 있는 바다의 전투기 같은 포식자입니다.',
  },
  blue_marlin: {
    summaryKo:
      '길고 날카로운 창 모양 주둥이와 코발트블루 옆면에 번쩍이는 네온 청색 줄무늬를 자랑하는 대양의 제왕 청새치입니다. 웅장한 등지느러미를 세우고 초고속으로 돌진합니다.',
    funFactKo: '길고 튼튼한 주둥이를 검처럼 좌우로 휘둘러 고속으로 헤엄치는 물고기 떼를 단숨에 기절시킨 뒤 사냥합니다.',
  },
  elephant_seal: {
    summaryKo:
      '코끼리 코처럼 길게 늘어진 주둥이와 육중한 체격을 지닌 남극 바다의 초대형 기각류 남방코끼리물범입니다. 영하의 심해까지 거침없이 잠수해 대왕오징어를 사냥합니다.',
    funFactKo: '체중이 최대 4톤에 달하며 한 번 숨을 참고 2시간 가까이 수심 1,500m 아래 심해까지 잠수하는 경이로운 잠수 기록을 보유했습니다.',
  },
  california_sea_lion: {
    summaryKo:
      '황금빛 갈색 털과 작은 귓바퀴, 날개처럼 긴 앞지느러미를 지닌 영리하고 날렵한 바다사자입니다. 바닷속에서 곡예처럼 유연하게 회전하며 물고기 떼를 쫓습니다.',
    funFactKo: '귀가 없는 물범과 달리 바깥으로 드러난 작은 귓바퀴가 있으며, 긴 앞지느러미로 새가 날듯 바닷속을 쾌속 추진합니다.',
  },
  false_killer_whale: {
    summaryKo:
      '칠흑 같은 흑요석 빛깔의 날렵한 유선형 몸통과 우아한 낫 모양 등지느러미를 지닌 흑범고래입니다. 범고래와 이름이 비슷하지만 훨씬 날씬하고 재빠른 외양 포식자입니다.',
    funFactKo: '사교성이 뛰어나 큰돌고래 무리와 우정을 나누며 함께 헤엄치거나 잡은 참치를 동료와 나눠 먹는 모습이 관찰됩니다.',
  },
  ribbon_eel: {
    summaryKo:
      '눈부신 일렉트릭 사파이어 블루 몸통 위에 찬란한 황금빛 등지느러미와 꽃잎처럼 펼쳐진 황금 콧구멍을 지닌 환상적인 리본장어입니다. 비단 리본처럼 우아하게 물결칩니다.',
    funFactKo: '어릴 때는 검은색, 자라면 화려한 파랑·노랑, 완전히 성숙하면 눈부신 황금빛으로 평생 세 번이나 몸빛이 변신합니다.',
  },
  butterflyfish_copperband: {
    summaryKo:
      '진줏빛 하얀 원반 몸통에 구릿빛 주황 세로띠가 선명하게 둘러진 우아한 구리띠 나비고기입니다. 핀셋처럼 가늘고 긴 주둥이로 산호 틈의 먹이를 정교하게 쪼아 먹습니다.',
    funFactKo: '꼬리 쪽 등지느러미에 진짜 눈처럼 보이는 크고 검은 가짜 눈무늬(안상반)가 있어 포식자의 공격 방향을 헷갈리게 만듭니다.',
  },
  regal_triggerfish: {
    summaryKo:
      '추상화가 피카소의 명화를 옮겨놓은 듯 파랑·노랑·검정·주황의 기하학적 무늬가 어우러진 피카소 쥐치입니다. 위험할 때는 등 위 방아쇠 가시를 꼿꼿이 세웁니다.',
    funFactKo: '산호 바위 틈에 들어가 첫 번째 등가시를 세우고 두 번째 가시로 자물쇠처럼 잠가두면 포식자가 절대 꺼내지 못합니다.',
  },
  frogfish_angler: {
    summaryKo:
      '울퉁불퉁한 해면 산호와 똑같이 위장한 선홍빛 몸통에 발처럼 걷는 가슴지느러미를 지닌 씬벵이(프로그피쉬)입니다. 이마 위 낚싯대 끝에 분홍 벌레 모양 미끼를 흔들어 사냥합니다.',
    funFactKo: '먹이가 미끼 앞에 다가오면 눈 깜짝할 사이인 0.006초 만에 입을 12배로 확장해 진공청소기처럼 먹이를 빨아들입니다.',
  },
  porcupinefish_spiny: {
    summaryKo:
      '커다랗고 맑은 에메랄드빛 눈망울을 지닌 귀여운 가시복입니다. 평소에는 가시가 몸에 착 누워 있지만 위협을 받으면 몸을 부풀리며 날카로운 상아빛 가시를 사방으로 곤두세웁니다.',
    funFactKo: '단단하게 하나로 합쳐진 앵무새 부리 같은 이빨로 성게와 소라의 단단한 껍데기를 아삭아삭 깨 먹습니다.',
  },
  trumpetfish_reef: {
    summaryKo:
      '나팔처럼 길게 뻗은 황금빛 대롱 주둥이와 가늘고 긴 몸통을 지닌 산호초의 은신 사냥꾼 대롱주둥이(트럼펫피쉬)입니다. 종종 물구나무선 채 해초인 척 위장합니다.',
    funFactKo: '거대한 초식 물고기 옆에 그림자처럼 바짝 붙어 헤엄치다가 먹이 코앞에서 순식간에 튀어나와 빨아들이는 영리한 사냥술을 씁니다.',
  },
  frilled_shark: {
    summaryKo:
      '8천만 년 전 백악기의 모습을 그대로 간직한 뱀장어 모양의 살아있는 화석 심해 상어 주름상어입니다. 목을 감싼 여섯 쌍의 붉은 레이스 주름 아가미가 신비로운 위엄을 뽐냅니다.',
    funFactKo: '입속에 삼지창 모양의 날카로운 바늘 이빨 약 300개가 25줄로 배열되어 있어 심해 오징어를 뱀처럼 휘어지며 단숨에 덮칩니다.',
  },
  dumbo_octopus_real: {
    summaryKo:
      '복숭아빛 반투명한 머리 양옆에 아기 코끼리 귀 같은 둥근 지느러미를 팔랑이며 심해를 날아다니는 세상에서 가장 사랑스러운 심해 문어 덤보문어입니다.',
    funFactKo: '수심 3,000~4,000m 초심해에 살아 포식자가 거의 없기 때문에 먹물 주머니가 퇴화했으며, 귀 지느러미로 우아하게 헤엄칩니다.',
  },
  japanese_spider_crab: {
    summaryKo:
      '다리를 펼치면 최대 3.8m에 달하는 지구상 가장 거대한 절지동물 키다리게(일본 거미게)입니다. 주홍빛과 상아빛 마디가 번갈아 나타나는 긴 다리로 심해 바닥을 성큼성큼 누빕니다.',
    funFactKo: '위장 실력이 뛰어나 해면과 해조류를 자기 등껍질 위에 직접 붙여 움직이는 산호 바위처럼 변신하며 100년 가까이 장수합니다.',
  },
  bigfin_reef_squid: {
    summaryKo:
      '몸통 전체를 감싸는 넓고 반투명한 날개 지느러미를 물결치듯 움직이며 에메랄드·보라빛 무지개 파동을 빛내는 아름다운 무늬오징어(빅핀 오징어)입니다.',
    funFactKo: '오징어 중에서도 지능과 시력이 매우 뛰어나며, 빛의 각도에 따라 보석처럼 반짝이는 거대한 청록빛 눈망울이 특징입니다.',
  },
  sea_bunny_slug: {
    summaryKo:
      '새하얀 솜털 같은 돌기에 검은 점무늬가 콕콕 박혀 있고, 머리 위 쫑긋 선 까만 토끼 귀와 엉덩이 꽃송이 꼬리가 매력 만점인 ‘바다의 토끼’ 갯민숭달팽이입니다.',
    funFactKo: '토끼 귀처럼 보이는 까만 기관(촉각)은 바닷물 속 미세한 화학 신호와 먹이 해면의 냄새를 감지하는 초정밀 센서입니다.',
  },
  man_o_war_jelly: {
    summaryKo:
      '분홍·보라·하늘빛 영롱한 돛 모양 부낭을 수면 위로 띄우고 아래로 전기 푸른빛 촉수를 드리우며 바람을 타고 항해하는 신비로운 고깔해파리(군함해파리)입니다.',
    funFactKo: '사실 한 마리의 동물이 아니라 부낭·촉수·소화·번식을 각각 담당하는 수많은 개체가 하나로 합쳐진 경이로운 군체 생물입니다.',
  },
  megamouth_shark: {
    summaryKo:
      '전 세계에서 극소수만 목격된 전설의 심해 초대형 상어 메가마우스 상어입니다. 거대하고 둥근 코와 동굴처럼 넓은 입으로 심해의 크릴과 플랑크톤을 빨아들입니다.',
    funFactKo: '윗입술 안쪽에 은빛으로 반짝이는 발광 반사띠가 있어 칠흑 같은 심해 어둠 속으로 크릴 떼를 유혹하는 신비로운 능력을 지녔습니다.',
  },
  pygmy_seahorse: {
    summaryKo:
      '부채산호 가지 위에 몸을 숨기고 살아가는 분홍빛 보석 같은 초소형 피그미 해마입니다. 온몸에 산호 폴립과 똑같이 생긴 루비빛 돌기가 돋아나 완벽하게 위장합니다.',
    funFactKo: '너무 작고 위장술이 완벽해서 1969년 수족관 연구원이 부채산호를 현미경으로 관찰하다가 우연히 세상에 처음 발견되었습니다.',
  },
};

export function classifyEncyclopediaChapter(
  speciesId: string
): Exclude<EncyclopediaChapterId, 'all'> {
  if (ALIEN_SPECIES_IDS.has(speciesId)) return 'alien';
  if (SKY_SPECIES_IDS.has(speciesId)) return 'sky';
  if (LAND_SPECIES_IDS.has(speciesId)) return 'land';
  if (MONSTER_AND_WONDER_IDS.has(speciesId)) return 'monsters_wonders';
  if (WHALE_AND_MARINE_MAMMAL_IDS.has(speciesId) || isWhaleSpecies(speciesId)) return 'whales';
  return 'ocean_fish';
}

function getBackdropTheme(
  speciesId: string,
  chapterId: Exclude<EncyclopediaChapterId, 'all'>,
  minDepth: number
): EncyclopediaEntry['backdropTheme'] {
  if (chapterId === 'alien') return 'alien';
  if (chapterId === 'sky') return 'sky';
  if (chapterId === 'land') {
    if (
      speciesId === 'dromedary_camel' ||
      speciesId === 'fennec_fox' ||
      speciesId === 'emperor_scorpion' ||
      speciesId === 'egyptian_cobra' ||
      speciesId === 'scimitar_oryx' ||
      speciesId === 'desert_ostrich'
    ) {
      return 'desert';
    }
    if (
      speciesId === 'hallasan_boar' ||
      speciesId === 'baekdusan_tiger' ||
      speciesId === 'alpine_ibex' ||
      speciesId === 'arctic_fox' ||
      speciesId === 'arctic_reindeer'
    ) {
      return 'alpine';
    }
    return 'savanna';
  }
  if (
    speciesId === 'polar_bear' ||
    speciesId === 'beluga_whale' ||
    speciesId === 'bowhead_whale' ||
    speciesId === 'narwhal_whale' ||
    speciesId === 'emperor_penguin' ||
    speciesId === 'antarctic_leopard_seal' ||
    speciesId === 'sea_angel_clione' ||
    speciesId === 'walrus_arctic' ||
    speciesId === 'sea_otter' ||
    speciesId === 'harbor_seal' ||
    speciesId === 'basking_shark' ||
    speciesId === 'atlantic_salmon' ||
    speciesId === 'elephant_seal' ||
    speciesId === 'california_sea_lion' ||
    speciesId === 'false_killer_whale' ||
    speciesId === 'japanese_spider_crab'
  ) {
    return 'polar_sea';
  }
  if (chapterId === 'monsters_wonders' || minDepth >= 90) return 'deep_sea';
  return 'shallow_sea';
}

function getSizeGradeKo(radius: number): string {
  if (radius >= 75) return '초대형 거수 (Colossal)';
  if (radius >= 48) return '대형 거대종 (Giant)';
  if (radius >= 28) return '중대형종 (Large)';
  return '소중형종 (Compact)';
}

function getRarityLabelKo(species: FishSpecies): string {
  if (species.isBoss) return '전설 보스급';
  if (species.tier === 3) return '희귀 3등급';
  if (species.tier === 2) return '고급 2등급';
  return '일반 1등급';
}

const PREFERRED_OCEAN_ZONE_BY_SPECIES: Record<string, EarthSeaZoneId> = {
  polar_bear: 'arctic',
  beluga_whale: 'arctic',
  narwhal_whale: 'arctic',
  bowhead_whale: 'arctic',
  walrus_arctic: 'arctic',
  sea_otter: 'arctic',
  harbor_seal: 'arctic',
  basking_shark: 'arctic',
  atlantic_salmon: 'arctic',
  american_lobster: 'arctic',
  blue_whale: 'antarctic',
  emperor_penguin: 'antarctic',
  mosasaurus: 'antarctic',
  orca_whale: 'antarctic',
  moon_jellyfish_real: 'antarctic',
  blobfish_deep: 'antarctic',
  spinner_dolphin: 'hawaii',
  napoleon_wrasse: 'hawaii',
  whale_shark: 'hawaii',
  sea_turtle: 'hawaii',
  moorish_idol: 'hawaii',
  mandarinfish: 'hawaii',
  emperor_angelfish: 'hawaii',
  parrotfish_rainbow: 'hawaii',
  moray_eel: 'hawaii',
  marine_iguana: 'hawaii',
  blue_glaucus_slug: 'hawaii',
  blue_ringed_octopus: 'hawaii',
  mantis_shrimp: 'hawaii',
  cuttlefish_reef: 'hawaii',
  stonefish_reef: 'hawaii',
  chambered_nautilus: 'hawaii',
  miami_sailfish: 'miami',
  megalodon: 'miami',
  great_white_shark: 'miami',
  bottlenose_dolphin: 'miami',
  dugong_manatee: 'miami',
  boxfish_yellow: 'miami',
  garden_eel: 'miami',
  crown_sea_star: 'miami',
  yellowtail_amberjack: 'miami',
  red_snapper: 'miami',
  leopard_shark: 'miami',
  horseshoe_crab: 'miami',
  torpedo_electric_ray: 'miami',
  spotted_eagle_ray: 'miami',
  tiger_shark: 'miami',
  flounder_halibut: 'coral_trench',
  anglerfish: 'coral_trench',
  // Newly added 20 iconic real marine species
  oceanic_whitetip_shark: 'miami',
  mako_shark: 'miami',
  blue_marlin: 'miami',
  elephant_seal: 'antarctic',
  california_sea_lion: 'arctic',
  false_killer_whale: 'antarctic',
  ribbon_eel: 'hawaii',
  butterflyfish_copperband: 'hawaii',
  regal_triggerfish: 'hawaii',
  frogfish_angler: 'coral_trench',
  porcupinefish_spiny: 'miami',
  trumpetfish_reef: 'hawaii',
  frilled_shark: 'coral_trench',
  dumbo_octopus_real: 'antarctic',
  japanese_spider_crab: 'arctic',
  bigfin_reef_squid: 'hawaii',
  sea_bunny_slug: 'coral_trench',
  man_o_war_jelly: 'miami',
  megamouth_shark: 'coral_trench',
  pygmy_seahorse: 'hawaii',
};

function buildHabitatMap(): Map<string, string[]> {
  const map = new Map<string, string[]>();
  const add = (speciesId: string, loc: string) => {
    const arr = map.get(speciesId) ?? [];
    if (!arr.includes(loc)) arr.push(loc);
    map.set(speciesId, arr);
  };

  for (const region of OCEAN_REGIONS) {
    const roster = getRegionalEcosystemSpawnerRoster(region.id);
    for (const spec of roster) {
      add(spec.speciesId, region.shortNameKo);
    }
    for (const id of region.featuredSpeciesIds) {
      add(id, region.shortNameKo);
    }
  }

  for (const [speciesId, seaZone] of Object.entries(PREFERRED_OCEAN_ZONE_BY_SPECIES)) {
    const profile = getOceanRegionProfile(seaZone);
    add(speciesId, profile.shortNameKo);
  }

  for (const landId of EARTH_LAND_ZONE_ORDER) {
    const landProfile = EARTH_LAND_ZONES[landId];
    const roster = getPlanetDomainEcosystemRoster({
      planetId: 'earth',
      domain: 'land',
      earthLandZone: landId,
    });
    for (const spec of roster) {
      add(spec.speciesId, landProfile.shortNameKo);
    }
  }

  for (const planet of PLANET_CATALOG) {
    if (!planet.isAlienPlanet) continue;
    const planetShort = planet.nameKo.split(' ')[0];
    for (const domain of ['ocean', 'land', 'sky'] as const) {
      const domainKo = domain === 'ocean' ? '바다' : domain === 'land' ? '지상' : '상공';
      const roster = getPlanetDomainEcosystemRoster({
        planetId: planet.id,
        domain,
      });
      for (const spec of roster) {
        add(spec.speciesId, `${planetShort} ${domainKo}`);
      }
    }
  }

  return map;
}

const CACHED_ENTRIES: EncyclopediaEntry[] = (() => {
  const habitatMap = buildHabitatMap();
  const chapterLabelById = new Map<string, string>(
    ENCYCLOPEDIA_CHAPTERS.map((c) => [c.id, c.labelKo])
  );

  return FISH_CATALOG.map((species, idx) => {
    const chapterId = classifyEncyclopediaChapter(species.id);
    const sigAttack = getSpeciesSignatureAttack(species.id);
    const aggression = getSpeciesAggressionProfile(species.id);
    const lore = SPECIES_LORE[species.id];

    const habitatLocations = habitatMap.get(species.id) ?? [];
    const fallbackHabitat =
      chapterId === 'alien'
        ? ['외계 행성 전역']
        : chapterId === 'sky'
        ? ['우주기지 상공']
        : chapterId === 'land'
        ? ['지구 야생 대륙']
        : ['에메랄드 해구 · 전 해역'];
    const finalLocations = habitatLocations.length > 0 ? habitatLocations : fallbackHabitat;

    const habitatDomainLabelKo =
      chapterId === 'alien'
        ? '외계 행성계'
        : chapterId === 'sky'
        ? '하늘 · 대기권'
        : chapterId === 'land'
        ? '육지 · 대륙'
        : '바다 · 해양';

    const depthOrAltitudeLabelKo =
      chapterId === 'sky'
        ? `상공 고도 ${species.minDepth}m ~ ${species.maxDepth}m`
        : chapterId === 'land'
        ? `서식 구역 ${species.minDepth}m ~ ${species.maxDepth}m`
        : `서식 수심 ${species.minDepth}m ~ ${species.maxDepth}m`;

    const temperamentLabelKo =
      aggression.category === 'lethal_apex'
        ? '최상위 공격 포식자'
        : aggression.category === 'aggressive'
        ? '영역 방어형 강자'
        : '온순 · 회피 성향';

    const rivalCandidates = FISH_CATALOG.filter(
      (other) => other.id !== species.id && areSpeciesNaturalRivals(species.id, other.id)
    ).sort((a, b) => {
      const scoreA = (a.isBoss ? 1000 : 0) + a.radius * 3 + a.tier * 25;
      const scoreB = (b.isBoss ? 1000 : 0) + b.radius * 3 + b.tier * 25;
      return scoreB - scoreA;
    });
    const rivalNamesKo = rivalCandidates.slice(0, 4).map((other) => other.nameKo);

    const rawAttackTitle = (sigAttack.attackLabelKo ?? '').replace(/^[^\p{L}\p{N}가-힣]+/u, '').trim();
    const rawWindupDesc = (sigAttack.windupLabelKo ?? '').replace(/^[^\p{L}\p{N}가-힣]+/u, '').trim();
    const cleanAttackTitle =
      rawAttackTitle.length >= 2 ? rawAttackTitle : '민첩한 회피 유영';
    const cleanWindupDesc =
      rawWindupDesc.length >= 2 ? rawWindupDesc : '위협을 감지하면 재빠르게 방향을 바꿔 달아납니다';

    const defaultSummary = `${species.nameKo}(${species.nameEn})은(는) ${finalLocations.slice(0, 3).join(', ')} 일대에서 서식하는 ${chapterLabelById.get(chapterId) ?? '야생 생물'}입니다. 평균 체중 ${species.weightKg}kg의 체격을 지니고 있으며 고유 행동 패턴으로 생태계의 균형을 이룹니다.`;
    const defaultFunFact = `특유 기술 '${cleanAttackTitle}'을(를) 구사하며, 서식 구간(${depthOrAltitudeLabelKo})에서 관찰할 수 있습니다.`;

    const bookNumber = idx + 1;
    const folioCode = `No.${String(bookNumber).padStart(3, '0')}`;

    return {
      bookNumber,
      folioCode,
      species,
      chapterId,
      chapterLabelKo: chapterLabelById.get(chapterId) ?? '전체 동물',
      habitatDomainLabelKo,
      habitatLocationsKo: finalLocations,
      depthOrAltitudeLabelKo,
      sizeGradeKo: getSizeGradeKo(species.radius),
      rarityLabelKo: getRarityLabelKo(species),
      temperamentLabelKo,
      signatureAttackTitleKo: cleanAttackTitle,
      signatureAttackDescKo: cleanWindupDesc,
      summaryKo: lore ? lore.summaryKo : defaultSummary,
      funFactKo: lore ? lore.funFactKo : defaultFunFact,
      rivalNamesKo,
      backdropTheme: getBackdropTheme(species.id, chapterId, species.minDepth),
    };
  });
})();

export function getAllEncyclopediaEntries(): EncyclopediaEntry[] {
  return CACHED_ENTRIES;
}

export function getEncyclopediaEntryById(speciesId: string): EncyclopediaEntry | undefined {
  return CACHED_ENTRIES.find((entry) => entry.species.id === speciesId);
}

export interface EncyclopediaFilterOptions {
  chapterId: EncyclopediaChapterId;
  query: string;
  onlyCaught?: boolean;
  caughtIds?: ReadonlySet<string>;
}

export function filterEncyclopediaEntries(
  entries: readonly EncyclopediaEntry[],
  options: EncyclopediaFilterOptions
): EncyclopediaEntry[] {
  const normalizedQuery = options.query.trim().toLowerCase();
  return entries.filter((entry) => {
    if (options.chapterId !== 'all' && entry.chapterId !== options.chapterId) {
      return false;
    }
    if (options.onlyCaught && options.caughtIds && !options.caughtIds.has(entry.species.id)) {
      return false;
    }
    if (normalizedQuery.length > 0) {
      const hay = [
        entry.species.nameKo,
        entry.species.nameEn,
        entry.species.id,
        entry.chapterLabelKo,
        entry.habitatDomainLabelKo,
        ...entry.habitatLocationsKo,
        entry.summaryKo,
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });
}

export function getEncyclopediaChapterCounts(
  entries: readonly EncyclopediaEntry[]
): Record<EncyclopediaChapterId, number> {
  const counts: Record<EncyclopediaChapterId, number> = {
    all: entries.length,
    ocean_fish: 0,
    whales: 0,
    monsters_wonders: 0,
    land: 0,
    sky: 0,
    alien: 0,
  };
  for (const entry of entries) {
    counts[entry.chapterId] += 1;
  }
  return counts;
}

export function buildCaughtSpeciesStatsMap(
  inventory: readonly InventoryItem[]
): Map<string, { count: number; maxStars: 1 | 2 | 3 }> {
  const map = new Map<string, { count: number; maxStars: 1 | 2 | 3 }>();
  for (const item of inventory) {
    if (item.count <= 0) continue;
    const prev = map.get(item.speciesId);
    const stars = item.stars ?? 2;
    if (prev) {
      map.set(item.speciesId, {
        count: prev.count + item.count,
        maxStars: Math.max(prev.maxStars, stars) as 1 | 2 | 3,
      });
    } else {
      map.set(item.speciesId, { count: item.count, maxStars: stars });
    }
  }
  return map;
}

export interface SpeciesHuntDestination {
  speciesId: string;
  speciesNameKo: string;
  planetId: PlanetId;
  domain: RegionEnvironmentDomain;
  earthSeaZone: EarthSeaZoneId;
  earthLandZone: EarthLandZoneId;
  targetDepthMeters: number;
  destinationLabelKo: string;
}

const PREFERRED_ALIEN_HUNT_BY_SPECIES: Record<
  string,
  { planetId: PlanetId; domain: RegionEnvironmentDomain; depthMeters: number }
> = {
  mars_alien: { planetId: 'mars', domain: 'land', depthMeters: 95 },
  alien_crawler_beast: { planetId: 'mars', domain: 'land', depthMeters: 120 },
  alien_spore_stag: { planetId: 'xenovia', domain: 'land', depthMeters: 75 },
  alien_abyss_leviathan: { planetId: 'aquaris', domain: 'ocean', depthMeters: 185 },
  alien_plasma_jelly: { planetId: 'aquaris', domain: 'ocean', depthMeters: 95 },
  alien_crystal_nautilus: { planetId: 'aquaris', domain: 'ocean', depthMeters: 45 },
  alien_sky_manta: { planetId: 'xenovia', domain: 'sky', depthMeters: 85 },
  alien_void_phoenix: { planetId: 'xenovia', domain: 'sky', depthMeters: 175 },
};

/**
 * Resolves the exact habitat destination (planet, domain, sea/land zone, depth/altitude)
 * for any of the 90 species so clicking "바로 이동" in the Animal Encyclopedia Book
 * teleports the player straight into that animal's territory ready to hunt!
 */
export function resolveSpeciesHuntDestination(speciesId: string): SpeciesHuntDestination {
  const species = FISH_CATALOG.find((f) => f.id === speciesId) ?? FISH_CATALOG[0];
  const chapter = classifyEncyclopediaChapter(species.id);

  // 1. Alien Planet Creatures
  if (chapter === 'alien') {
    const pref = PREFERRED_ALIEN_HUNT_BY_SPECIES[species.id] ?? {
      planetId: 'mars' as PlanetId,
      domain: 'land' as RegionEnvironmentDomain,
      depthMeters: 95,
    };
    const planetProf = getPlanetProfile(pref.planetId);
    const planetShort = planetProf.nameKo.split(' ')[0];
    const domainKo =
      pref.domain === 'ocean' ? '외계 바다' : pref.domain === 'land' ? '외계 지상' : '외계 상공';
    return {
      speciesId: species.id,
      speciesNameKo: species.nameKo,
      planetId: pref.planetId,
      domain: pref.domain,
      earthSeaZone: 'coral_trench',
      earthLandZone: 'south_africa',
      targetDepthMeters: pref.depthMeters,
      destinationLabelKo: `${planetShort} ${domainKo}`,
    };
  }

  // 2. Earth Sky Birds
  if (chapter === 'sky') {
    const midAlt = Math.max(
      18,
      Math.min(255, Math.round((species.minDepth + species.maxDepth) * 0.45))
    );
    return {
      speciesId: species.id,
      speciesNameKo: species.nameKo,
      planetId: 'earth',
      domain: 'sky',
      earthSeaZone: 'coral_trench',
      earthLandZone: 'south_africa',
      targetDepthMeters: midAlt,
      destinationLabelKo: `지구 상공 (${midAlt}m)`,
    };
  }

  // 3. Earth Land Animals (plus Antarctic Leopard Seal on Antarctic Land)
  if (chapter === 'land' || species.id === 'antarctic_leopard_seal') {
    let matchedLandZone: EarthLandZoneId = 'south_africa';
    let targetMeters = 75;
    for (const landId of EARTH_LAND_ZONE_ORDER) {
      const roster = getPlanetDomainEcosystemRoster({
        planetId: 'earth',
        domain: 'land',
        earthLandZone: landId,
      });
      const hit = roster.find((spec) => spec.speciesId === species.id);
      if (hit) {
        matchedLandZone = landId;
        targetMeters = Math.round((hit.minDepthMeters + hit.maxDepthMeters) * 0.5);
        break;
      }
    }
    const landProfile = EARTH_LAND_ZONES[matchedLandZone];
    return {
      speciesId: species.id,
      speciesNameKo: species.nameKo,
      planetId: 'earth',
      domain: 'land',
      earthSeaZone: 'coral_trench',
      earthLandZone: matchedLandZone,
      targetDepthMeters: Math.max(25, Math.min(240, targetMeters)),
      destinationLabelKo: `${landProfile.shortNameKo} 지상`,
    };
  }

  // 4. Earth Ocean Creatures (Fishes, Whales, Monsters, Wonders)
  let matchedSeaZone: EarthSeaZoneId =
    PREFERRED_OCEAN_ZONE_BY_SPECIES[species.id] ?? 'coral_trench';
  let matchedMinDepth = species.minDepth;
  let matchedMaxDepth = species.maxDepth;

  const searchOrder: EarthSeaZoneId[] = [
    matchedSeaZone,
    'coral_trench',
    ...EARTH_SEA_ZONE_ORDER.filter((z) => z !== matchedSeaZone && z !== 'coral_trench'),
  ];

  for (const seaId of searchOrder) {
    const roster = getRegionalEcosystemSpawnerRoster(seaId);
    const hit = roster.find((spec) => spec.speciesId === species.id);
    if (hit) {
      matchedSeaZone = seaId;
      matchedMinDepth = hit.minDepthMeters;
      matchedMaxDepth = hit.maxDepthMeters;
      break;
    }
  }

  const targetDepth = Math.max(
    14,
    Math.min(285, Math.round((matchedMinDepth + matchedMaxDepth) * 0.5))
  );
  const regionProfile = getOceanRegionProfile(matchedSeaZone);
  return {
    speciesId: species.id,
    speciesNameKo: species.nameKo,
    planetId: 'earth',
    domain: 'ocean',
    earthSeaZone: matchedSeaZone,
    earthLandZone: 'south_africa',
    targetDepthMeters: targetDepth,
    destinationLabelKo: `${regionProfile.shortNameKo} 해역 (${targetDepth}m)`,
  };
}

