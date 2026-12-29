# 의도서: BlueHall 동물 스프라이트 나노바나나 3 교체

## 1. 결과물 (Outcome)
BlueHall 게임(`FISH_CATALOG` 등록 동물 전 종, 144종 이상)의 단순한 Canvas2D 도형 그래픽(`drawDetailedFishSprite`)을, Google Flow(`https://flow.google.com`)의 **나노바나나 3(Nano Banana 3)**로 생성한 고디테일 **2.5D 게임 일러스트 투명 PNG 스프라이트**로 교체하여 아래 3개 영역에 모두 적용합니다.
- 인게임 필드 ([OceanDiveCanvas.tsx](file:///Users/dayyoung/project/bluehall/src/components/OceanDiveCanvas.tsx))
- 낚시 미니게임 ([FishingMinigameView.tsx](file:///Users/dayyoung/project/bluehall/src/components/FishingMinigameView.tsx))
- 동물도감책 ([AnimalEncyclopediaBook.tsx](file:///Users/dayyoung/project/bluehall/src/components/AnimalEncyclopediaBook.tsx))

## 2. 대상 (User)
- BlueHall 플레이어 (개발·테스트 중인 사용자 본인 포함)

## 3. 목표 (Why)
- 바다·육지·하늘·외계 행성에 등장하는 144종 이상의 동물이 현재 Canvas2D 도형 기반 렌더링에 머물러 단순해 보이는 문제를 해결하고, 게임 전반의 시각적 완성도와 몰입감을 높입니다.

## 4. 완료 기준 (Success)
1. **3~5종 파일럿 선검증**: 대표 생물군(예: 바다 어류, 고래, 심해 괴물, 육지/외계 생물) 3~5종을 먼저 나노바나나 3로 생성·배경 투명화(누끼) 후 인게임·낚시·도감책에 적용하여 화풍·비율·방향성 승인을 받습니다.
2. **전 종 1:1 개별 생성 및 적용**: 승인된 화풍으로 `FISH_CATALOG` 전 종을 1종당 1장씩 개별 생성(우측을 바라보는 측면 횡스크롤 시점, 배경 투명화 PNG)하여 정적 에셋으로 저장 및 매핑합니다.
3. **인게임 동작 무결성**: 스프라이트 좌우 반전, 크기 비율 보정, 피격 점멸/표정 연출 등 기존 플레이 감각이 깨지지 않고 정상 동작하며, 이미지 미로드 시에만 기존 Canvas2D(`drawDetailedFishSprite`)가 폴백으로 동작합니다.

## 5. 제약 조건 (Constraint)
- **엔진 고정**: 브라우저로 Google Flow(`https://flow.google.com`)에 로그인한 뒤 **100% 나노바나나 3**로만 생성합니다. (내장 `image-generator` 등 타 생성 엔진 혼합 금지)
- **중단 원칙**: Flow 크레딧 소진이나 생성 제한·로그인 차단 발생 시 임의로 대체하지 않고 즉시 중단 후 사용자에게 보고합니다.
- **화풍·시점 통일**: 다이버·산호초 배경과 어우러지는 고디테일 2.5D 게임 일러스트풍, 오른쪽을 바라보는 측면 시점으로 통일합니다.

## 6. 하지 않을 것 (Out of scope)
- 다이버, 탐험가, 항공기, 우주선, 산호초, 지형, UI 배경 그래픽 교체
- 크레딧 절약을 위한 4~9종 그리드 시트 묶음 생성 후 자동 분할(크롭)
- 기존 게임 밸런스, 스폰 규칙, 낚시 판정, 도감 텍스트/분류 데이터 구조 변경
- 타 이미지 생성 모델/엔진으로의 무단 폴백 생성
