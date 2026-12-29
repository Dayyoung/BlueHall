import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ENCYCLOPEDIA_CHAPTERS,
  EncyclopediaChapterId,
  EncyclopediaEntry,
  buildCaughtSpeciesStatsMap,
  filterEncyclopediaEntries,
  getAllEncyclopediaEntries,
  getEncyclopediaChapterCounts,
  resolveSpeciesHuntDestination,
} from '../game/encyclopedia';
import { drawDetailedFishSprite } from '../game/pixelArt';
import { preloadCreatureSprites, subscribeCreatureSpriteLoad } from '../game/creatureSprites';
import { FishSpecies, InventoryItem, computePhysiqueScaledMaxHp } from '../game/rules';
import { Language, getTranslations } from '../game/i18n';

interface AnimalEncyclopediaBookProps {
  lang?: Language;
  inventory: InventoryItem[];
  onClose: () => void;
  onJumpToHuntSpecies: (speciesId: string) => void;
  initialSpeciesId?: string | null;
}

const BACKDROP_PALETTES: Record<
  EncyclopediaEntry['backdropTheme'],
  { top: string; mid: string; bottom: string; accent: string }
> = {
  shallow_sea: {
    top: '#0c4a6e',
    mid: '#0369a1',
    bottom: '#082f49',
    accent: 'rgba(186, 230, 253, 0.25)',
  },
  deep_sea: {
    top: '#0b1830',
    mid: '#13264a',
    bottom: '#050b16',
    accent: 'rgba(56, 189, 248, 0.22)',
  },
  polar_sea: {
    top: '#164e63',
    mid: '#0e7490',
    bottom: '#083344',
    accent: 'rgba(224, 242, 254, 0.3)',
  },
  savanna: {
    top: '#78350f',
    mid: '#a16207',
    bottom: '#451a03',
    accent: 'rgba(254, 240, 138, 0.24)',
  },
  desert: {
    top: '#9a3412',
    mid: '#c2410c',
    bottom: '#431407',
    accent: 'rgba(253, 186, 116, 0.25)',
  },
  alpine: {
    top: '#1e3a5f',
    mid: '#334155',
    bottom: '#0f172a',
    accent: 'rgba(226, 232, 240, 0.25)',
  },
  sky: {
    top: '#1d4ed8',
    mid: '#0284c7',
    bottom: '#0c4a6e',
    accent: 'rgba(224, 242, 254, 0.35)',
  },
  alien: {
    top: '#2e1065',
    mid: '#4c1d95',
    bottom: '#0f0728',
    accent: 'rgba(192, 132, 252, 0.32)',
  },
};

function computeSpecimenFitScale(species: FishSpecies, width: number, height: number): number {
  // Visual bounding span of drawDetailedFishSprite is approximately ~3.1x radius horizontally and ~2.2x vertically.
  // Colossal whales/giant squids (r=62..108) and long creatures (oarfish, gulper eel, hydra) need slightly tighter framing.
  const isVeryLong =
    species.id === 'giant_oarfish' ||
    species.id === 'giant_squid' ||
    species.id === 'abyssal_gulper_eel' ||
    species.id === 'thresher_long_shark' ||
    species.id === 'volcanic_hydra_fish' ||
    species.id === 'mosasaurus' ||
    species.id === 'miami_sailfish' ||
    species.id === 'swordfish';

  const effRadius = Math.max(species.radius, 18);
  const horizFactor = isVeryLong ? 4.4 : species.radius >= 60 ? 3.85 : 3.55;
  const vertFactor = species.id === 'reticulated_giraffe' || species.id === 'emperor_penguin' ? 3.6 : 2.75;

  const scaleX = (width * 0.86) / (effRadius * horizFactor);
  const scaleY = (height * 0.8) / (effRadius * vertFactor);
  return Math.max(0.28, Math.min(2.15, Math.min(scaleX, scaleY)));
}

function paintSpecimenFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  species: FishSpecies,
  backdropTheme: EncyclopediaEntry['backdropTheme'],
  phaseOffset: number
) {
  const palette = BACKDROP_PALETTES[backdropTheme];
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  grad.addColorStop(0, palette.top);
  grad.addColorStop(0.55, palette.mid);
  grad.addColorStop(1, palette.bottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient rays / atmosphere
  ctx.save();
  const radial = ctx.createRadialGradient(
    width * 0.5,
    height * 0.45,
    width * 0.04,
    width * 0.5,
    height * 0.48,
    width * 0.62
  );
  radial.addColorStop(0, palette.accent);
  radial.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, width, height);

  // Delicate naturalist specimen plate corner crosshairs
  ctx.strokeStyle = 'rgba(255, 250, 240, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(8.5, 8.5, width - 17, height - 17);
  ctx.restore();

  // Draw the live Canvas2D creature centered and neatly fitted
  ctx.save();
  const scale = computeSpecimenFitScale(species, width, height);
  const floatY = Math.sin(phaseOffset * 1.4) * (height * 0.018);
  ctx.translate(width * 0.5, height * 0.52 + floatY);
  ctx.scale(scale, scale);
  drawDetailedFishSprite(ctx, species, phaseOffset, false, 'patrol');
  ctx.restore();
}

const CreatureSpecimenCanvas: React.FC<{
  species: FishSpecies;
  backdropTheme: EncyclopediaEntry['backdropTheme'];
  width: number;
  height: number;
  animated?: boolean;
  className?: string;
}> = ({ species, backdropTheme, width, height, animated = false, className }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    if (!animated) {
      const renderStatic = () => {
        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        paintSpecimenFrame(ctx, width, height, species, backdropTheme, 0.85);
        ctx.restore();
      };
      renderStatic();
      return subscribeCreatureSpriteLoad(species.id, renderStatic);
    }

    let rafId = 0;
    let startTime = performance.now();

    const tick = (now: number) => {
      const elapsedSec = (now - startTime) * 0.001;
      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintSpecimenFrame(ctx, width, height, species, backdropTheme, elapsedSec * 1.65);
      ctx.restore();
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [species, backdropTheme, width, height, animated]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: '100%', height: 'auto', aspectRatio: `${width} / ${height}` }}
      className={className}
      aria-hidden="true"
    />
  );
};

export const AnimalEncyclopediaBook: React.FC<AnimalEncyclopediaBookProps> = ({
  lang = 'ko',
  inventory,
  onClose,
  onJumpToHuntSpecies,
  initialSpeciesId = null,
}) => {
  useEffect(() => {
    preloadCreatureSprites();
  }, []);

  const t = getTranslations(lang);
  const allEntries = useMemo(() => getAllEncyclopediaEntries(), []);
  const chapterCounts = useMemo(() => getEncyclopediaChapterCounts(allEntries), [allEntries]);
  const caughtStatsMap = useMemo(() => buildCaughtSpeciesStatsMap(inventory), [inventory]);
  const caughtIds = useMemo(() => new Set(caughtStatsMap.keys()), [caughtStatsMap]);

  const [activeChapter, setActiveChapter] = useState<EncyclopediaChapterId>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [onlyCaught, setOnlyCaught] = useState<boolean>(false);
  const [selectedSpeciesId, setSelectedSpeciesId] = useState<string | null>(initialSpeciesId);

  const filteredEntries = useMemo(
    () =>
      filterEncyclopediaEntries(allEntries, {
        chapterId: activeChapter,
        query: searchQuery,
        onlyCaught,
        caughtIds,
      }),
    [allEntries, activeChapter, searchQuery, onlyCaught, caughtIds]
  );

  const selectedIndex = useMemo(() => {
    if (!selectedSpeciesId) return -1;
    const inFiltered = filteredEntries.findIndex((e) => e.species.id === selectedSpeciesId);
    if (inFiltered >= 0) return inFiltered;
    return -1;
  }, [filteredEntries, selectedSpeciesId]);

  const selectedEntry = useMemo(() => {
    if (!selectedSpeciesId) return null;
    return allEntries.find((e) => e.species.id === selectedSpeciesId) ?? null;
  }, [allEntries, selectedSpeciesId]);

  // Keyboard navigation inside the book: Esc goes back to grid or closes book, Left/Right flips detail pages
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        if (e.code === 'Escape') {
          (e.target as HTMLElement).blur();
        }
        return;
      }

      if (e.code === 'Escape') {
        e.preventDefault();
        if (selectedSpeciesId) {
          setSelectedSpeciesId(null);
        } else {
          onClose();
        }
      } else if (selectedSpeciesId && filteredEntries.length > 1) {
        const curIdx = filteredEntries.findIndex((item) => item.species.id === selectedSpeciesId);
        if (curIdx < 0) return;
        if (e.code === 'ArrowRight') {
          e.preventDefault();
          const next = filteredEntries[(curIdx + 1) % filteredEntries.length];
          setSelectedSpeciesId(next.species.id);
        } else if (e.code === 'ArrowLeft') {
          e.preventDefault();
          const prev =
            filteredEntries[(curIdx - 1 + filteredEntries.length) % filteredEntries.length];
          setSelectedSpeciesId(prev.species.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedSpeciesId, filteredEntries, onClose]);

  const handleFlipPage = (delta: -1 | 1) => {
    if (!selectedSpeciesId) return;
    const list = filteredEntries.length > 0 ? filteredEntries : allEntries;
    const idx = list.findIndex((e) => e.species.id === selectedSpeciesId);
    const baseIdx = idx >= 0 ? idx : 0;
    const nextIdx = (baseIdx + delta + list.length) % list.length;
    setSelectedSpeciesId(list[nextIdx].species.id);
  };

  const selectedCaughtInfo = selectedEntry
    ? caughtStatsMap.get(selectedEntry.species.id)
    : undefined;

  const selectedHuntDestination = useMemo(
    () => (selectedEntry ? resolveSpeciesHuntDestination(selectedEntry.species.id) : null),
    [selectedEntry]
  );

  return (
    <div
      data-testid="animal-encyclopedia-book"
      role="dialog"
      aria-modal="true"
      aria-label="대탐험 동물도감책"
      className="fixed inset-0 z-40 flex items-center justify-center p-2 sm:p-4 md:p-6 bg-[#04111d]/95 overflow-hidden select-text"
    >
      {/* Hardcover Book Outer Binding Frame */}
      <div className="relative w-full max-w-[1340px] h-full max-h-[880px] rounded-2xl bg-[#0e2236] border-2 border-[#b48a3e]/70 shadow-[0_24px_60px_rgba(0,0,0,0.75)] p-2 sm:p-3 flex flex-col">
        {/* Inner Archival Parchment Book Surface */}
        <div className="flex-1 min-h-0 rounded-xl bg-[#f7f3e8] text-[#172332] border border-[#d6ccb4] flex flex-col overflow-hidden">
          {/* Book Header Bar */}
          <header className="shrink-0 px-4 sm:px-6 py-3.5 bg-[#efe9da] border-b border-[#d6ccb4] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-baseline gap-3 min-w-0">
              <h1 className="font-display text-lg sm:text-2xl font-extrabold tracking-tight text-[#0f1f30] whitespace-nowrap">
                {t.bookTitle}
              </h1>
              <div className="hidden sm:flex items-center gap-2 text-xs text-[#546273] font-medium whitespace-nowrap">
                <span className="font-mono-num">
                  {t.bookSubtitle(caughtIds.size, allEntries.length)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {selectedEntry && (
                <button
                  type="button"
                  data-testid="encyclopedia-back-to-list-btn"
                  onClick={() => setSelectedSpeciesId(null)}
                  className="min-h-[40px] px-4 py-2 rounded-lg bg-[#e2d8c2] hover:bg-[#d6c9ae] text-[#172332] font-semibold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
                >
                  {lang === 'en' ? '← Back to Index' : '← 도감 목록으로'}
                </button>
              )}

              <button
                type="button"
                data-testid="encyclopedia-close-btn"
                onClick={onClose}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-[#0f2942] hover:bg-[#173c5e] text-[#f8fafc] font-display font-bold text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                {t.fishingExitBtn}
              </button>
            </div>
          </header>

          {/* ================================================================ */}
          {/* VIEW A: DETAILED TWO-PAGE OPEN BOOK SPREAD ("자세히 보기")        */}
          {/* ================================================================ */}
          {selectedEntry ? (
            <div
              data-testid="encyclopedia-detail-view"
              className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-[#d6ccb4]"
            >
              {/* LEFT BOOK PAGE: Specimen Illustration Plate & Page Flipper */}
              <section className="p-5 sm:p-7 flex flex-col justify-between bg-[#fbf8f0]">
                <div>
                  {/* Quiet Folio Metadata Line (Zero-Pill) */}
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5a6675] font-medium">
                    <span className="font-mono-num font-bold text-[#8c6223]">
                      {selectedEntry.folioCode} / {String(allEntries.length).padStart(3, '0')}
                    </span>
                    <div className="flex items-center gap-2">
                      <span>{selectedEntry.chapterLabelKo}</span>
                      <span aria-hidden="true">·</span>
                      <span>{selectedEntry.rarityLabelKo}</span>
                    </div>
                  </div>

                  {/* Large Live Animated Specimen Illustration Plate */}
                  <div className="mt-4 rounded-xl overflow-hidden border border-[#c8bca2] shadow-sm bg-[#071829]">
                    <CreatureSpecimenCanvas
                      species={selectedEntry.species}
                      backdropTheme={selectedEntry.backdropTheme}
                      width={560}
                      height={330}
                      animated={true}
                    />
                  </div>

                  {/* Specimen Title & Binomial Subtitle */}
                  <div className="mt-5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2
                        data-testid="encyclopedia-detail-name"
                        className="font-display text-2xl sm:text-3xl font-extrabold text-[#0f1f30] tracking-tight"
                      >
                        {lang === 'en' ? selectedEntry.species.nameEn : selectedEntry.species.nameKo}
                      </h2>
                      {selectedCaughtInfo ? (
                        <span className="font-mono-num text-xs font-bold text-[#0f766e]">
                          {t.bookCaughtBadge(selectedCaughtInfo.count)} (
                          {'★'.repeat(selectedCaughtInfo.maxStars)})
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-[#64748b]">
                          {t.bookUndiscovered}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm italic text-[#526071]">
                      {lang === 'en' ? selectedEntry.species.nameKo : selectedEntry.species.nameEn}
                    </p>
                    <p className="mt-2 text-xs text-[#64748b]">
                      {selectedEntry.habitatDomainLabelKo} · {selectedEntry.sizeGradeKo} ·{' '}
                      {selectedEntry.temperamentLabelKo}
                    </p>

                    {/* Primary Action: Teleport directly to this animal's habitat to hunt */}
                    {selectedHuntDestination && (
                      <div className="mt-4">
                        <button
                          type="button"
                          data-testid="encyclopedia-hunt-jump-btn"
                          onClick={(e) => {
                            e.currentTarget.blur();
                            onJumpToHuntSpecies(selectedEntry.species.id);
                          }}
                          className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-[#d97706] hover:bg-[#b45309] active:scale-[0.99] text-[#fffdf7] font-display font-extrabold text-sm sm:text-base shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                        >
                          <span>{t.bookJumpToHunt}</span>
                          <span className="text-xs font-medium opacity-90 truncate">
                            ({selectedHuntDestination.destinationLabelKo})
                          </span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Page Turn Controls */}
                <div className="mt-6 pt-4 border-t border-[#e2d8c2] flex items-center justify-between gap-3">
                  <button
                    type="button"
                    data-testid="encyclopedia-prev-btn"
                    onClick={() => handleFlipPage(-1)}
                    className="min-h-[42px] px-4 py-2 rounded-lg bg-[#efe9da] hover:bg-[#e3dac4] text-[#172332] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {lang === 'en' ? '← Prev' : '← 이전 동물'}
                  </button>

                  <span className="font-mono-num text-xs text-[#64748b]">
                    {selectedIndex >= 0
                      ? `${selectedIndex + 1} / ${filteredEntries.length}`
                      : `${selectedEntry.bookNumber} / ${allEntries.length}`}
                  </span>

                  <button
                    type="button"
                    data-testid="encyclopedia-next-btn"
                    onClick={() => handleFlipPage(1)}
                    className="min-h-[42px] px-4 py-2 rounded-lg bg-[#efe9da] hover:bg-[#e3dac4] text-[#172332] font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    다음 동물 →
                  </button>
                </div>
              </section>

              {/* RIGHT BOOK PAGE: Detailed Field Dossier & Ecological Specs */}
              <section className="p-5 sm:p-7 bg-[#f6f2e6] flex flex-col gap-5">
                {/* 1. 생물 소개 */}
                <div>
                  <h3 className="text-xs font-bold tracking-wider text-[#8c6223]">
                    01. 생물 소개
                  </h3>
                  <p
                    data-testid="encyclopedia-detail-summary"
                    className="mt-2 text-[15px] leading-relaxed text-[#1e293b] font-normal"
                  >
                    {selectedEntry.summaryKo}
                  </p>
                </div>

                {/* 2. 생태 관찰 노트 */}
                <div className="rounded-xl bg-[#ede6d4] border border-[#d6ccb4] p-4">
                  <h3 className="text-xs font-bold tracking-wider text-[#7c5319]">
                    02. 생태 관찰 노트
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#243447]">
                    {selectedEntry.funFactKo}
                  </p>
                </div>

                {/* 3. 서식지 & 행동 특성 */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1 border-t border-[#dfd5be]">
                  <div>
                    <h3 className="text-xs font-bold tracking-wider text-[#8c6223]">
                      03. 주요 서식지
                    </h3>
                    <p className="mt-1.5 text-sm font-semibold text-[#172332]">
                      {selectedEntry.habitatLocationsKo.join(' · ')}
                    </p>
                    <p className="mt-1 text-xs text-[#546273] font-mono-num">
                      {selectedEntry.depthOrAltitudeLabelKo}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-xs font-bold tracking-wider text-[#8c6223]">
                      04. 고유 행동 · 필살 기술
                    </h3>
                    <p className="mt-1.5 text-sm font-semibold text-[#172332]">
                      {selectedEntry.signatureAttackTitleKo}
                    </p>
                    <p className="mt-1 text-xs text-[#546273]">
                      {selectedEntry.temperamentLabelKo} · {selectedEntry.signatureAttackDescKo}
                    </p>
                  </div>
                </div>

                {/* 4. 천적 및 라이벌 관계 */}
                <div className="pt-3 border-t border-[#dfd5be]">
                  <h3 className="text-xs font-bold tracking-wider text-[#8c6223]">
                    05. 자연의 법칙 · 주요 천적 및 라이벌
                  </h3>
                  <p className="mt-1.5 text-sm text-[#243447]">
                    {selectedEntry.rivalNamesKo.length > 0
                      ? `${selectedEntry.rivalNamesKo.join(', ')} 등과 영역·생존 경쟁을 펼칩니다.`
                      : '특정 숙적 없이 서식지의 먹이사슬과 자연 법칙에 따라 자유롭게 살아갑니다.'}
                  </p>
                </div>

                {/* 5. 핵심 제원 (Tabular Numerals Grid) */}
                <div className="pt-3 border-t border-[#dfd5be]">
                  <h3 className="text-xs font-bold tracking-wider text-[#8c6223]">
                    06. 개체 핵심 제원
                  </h3>
                  <dl className="mt-2.5 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    <div className="rounded-lg bg-[#fbf8f0] border border-[#ddd3bc] px-3 py-2.5">
                      <dt className="text-[11px] text-[#64748b]">체력 (HP)</dt>
                      <dd className="mt-0.5 font-mono-num text-base font-bold text-[#0f1f30]">
                        {computePhysiqueScaledMaxHp(selectedEntry.species)}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-[#fbf8f0] border border-[#ddd3bc] px-3 py-2.5">
                      <dt className="text-[11px] text-[#64748b]">평균 체중</dt>
                      <dd className="mt-0.5 font-mono-num text-base font-bold text-[#0f1f30]">
                        {selectedEntry.species.weightKg} kg
                      </dd>
                    </div>
                    <div className="rounded-lg bg-[#fbf8f0] border border-[#ddd3bc] px-3 py-2.5">
                      <dt className="text-[11px] text-[#64748b]">이동 속도</dt>
                      <dd className="mt-0.5 font-mono-num text-base font-bold text-[#0f1f30]">
                        {Math.round(selectedEntry.species.speed)}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-[#fbf8f0] border border-[#ddd3bc] px-3 py-2.5">
                      <dt className="text-[11px] text-[#64748b]">공격력</dt>
                      <dd className="mt-0.5 font-mono-num text-base font-bold text-[#0f1f30]">
                        {selectedEntry.species.damageToPlayer > 0
                          ? `${Math.round(selectedEntry.species.damageToPlayer)} DMG`
                          : '비공격 (온순)'}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-[#fbf8f0] border border-[#ddd3bc] px-3 py-2.5">
                      <dt className="text-[11px] text-[#64748b]">체격 크기 지수</dt>
                      <dd className="mt-0.5 font-mono-num text-base font-bold text-[#0f1f30]">
                        R {selectedEntry.species.radius}
                      </dd>
                    </div>
                    <div className="rounded-lg bg-[#fbf8f0] border border-[#ddd3bc] px-3 py-2.5">
                      <dt className="text-[11px] text-[#64748b]">희귀 등급</dt>
                      <dd className="mt-0.5 text-sm font-bold text-[#8c6223]">
                        {selectedEntry.rarityLabelKo}
                      </dd>
                    </div>
                  </dl>
                </div>
              </section>
            </div>
          ) : (
            /* ================================================================ */
            /* VIEW B: ENCYCLOPEDIA CHAPTERS & ALL-ANIMALS SPECIMEN GRID         */
            /* ================================================================ */
            <div className="flex-1 min-h-0 flex flex-col">
              {/* Chapter Filter Tabs + Search Toolbar */}
              <div className="shrink-0 px-4 sm:px-6 py-3 bg-[#f3ede0] border-b border-[#dcd2bb] flex flex-col gap-3">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                  {/* Chapter Segmented Tabs */}
                  <div
                    role="tablist"
                    aria-label="동물도감 분류 챕터"
                    className="flex items-center gap-1 overflow-x-auto pb-0.5"
                  >
                    {ENCYCLOPEDIA_CHAPTERS.map((chapter) => {
                      const active = activeChapter === chapter.id;
                      const count = chapterCounts[chapter.id];
                      return (
                        <button
                          key={chapter.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          data-testid={`encyclopedia-tab-${chapter.id}`}
                          onClick={() => setActiveChapter(chapter.id)}
                          className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            active
                              ? 'bg-[#0f2942] text-[#f8fafc]'
                              : 'bg-[#e7dfcc] text-[#334155] hover:bg-[#dcd2bb] hover:text-[#0f1f30]'
                          }`}
                        >
                          {lang === 'en' ? chapter.id.toUpperCase() : chapter.shortLabelKo}{' '}
                          <span className="font-mono-num opacity-80">{count}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Search Input + Caught-Only Toggle */}
                  <div className="flex items-center gap-2 shrink-0">
                    <label className="relative flex-1 md:w-60">
                      <span className="sr-only">{t.bookSearchPlaceholder}</span>
                      <input
                        type="search"
                        data-testid="encyclopedia-search-input"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder={t.bookSearchPlaceholder}
                        className="w-full min-h-[38px] px-3 py-1.5 rounded-lg bg-[#fbf8f0] border border-[#cabfa5] text-sm text-[#0f1f30] placeholder:text-[#7c8794] focus:outline-none focus:border-[#0f2942]"
                      />
                    </label>
                    <button
                      type="button"
                      data-testid="encyclopedia-caught-filter-btn"
                      aria-pressed={onlyCaught}
                      onClick={() => setOnlyCaught((prev) => !prev)}
                      className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                        onlyCaught
                          ? 'bg-[#0f766e] text-white border-[#0f766e]'
                          : 'bg-[#fbf8f0] text-[#334155] border-[#cabfa5] hover:bg-[#efe9da]'
                      }`}
                    >
                      {lang === 'en' ? 'Caught Only' : '포획한 동물만'}
                    </button>
                  </div>
                </div>

                {/* Quiet Chapter Descriptor & Match Count */}
                <div className="flex items-center justify-between gap-2 text-xs text-[#546273]">
                  <span className="truncate">
                    {ENCYCLOPEDIA_CHAPTERS.find((c) => c.id === activeChapter)?.subtitleKo}
                  </span>
                  <span
                    data-testid="encyclopedia-result-count"
                    className="font-mono-num font-semibold text-[#0f1f30] whitespace-nowrap shrink-0"
                  >
                    {lang === 'en'
                      ? `Showing ${filteredEntries.length} species · Click card for details`
                      : `표시 중 ${filteredEntries.length}종 · 카드를 클릭하면 자세히 보기`}
                  </span>
                </div>
              </div>

              {/* Scrollable Specimen Cards Grid */}
              <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6">
                {filteredEntries.length === 0 ? (
                  <div className="h-full min-h-[240px] flex flex-col items-center justify-center text-center py-12">
                    <p className="text-base font-display font-bold text-[#172332]">
                      조건에 맞는 동물을 찾지 못했습니다.
                    </p>
                    <p className="mt-1 text-sm text-[#64748b]">
                      검색어를 지우거나 다른 분류 탭을 선택해 전체 {allEntries.length}종을 확인해보세요.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveChapter('all');
                        setSearchQuery('');
                        setOnlyCaught(false);
                      }}
                      className="mt-4 min-h-[40px] px-4 py-2 rounded-lg bg-[#0f2942] hover:bg-[#173c5e] text-white font-semibold text-sm cursor-pointer"
                    >
                      필터 초기화
                    </button>
                  </div>
                ) : (
                  <div
                    data-testid="encyclopedia-grid"
                    className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4"
                  >
                    {filteredEntries.map((entry) => {
                      const caught = caughtStatsMap.get(entry.species.id);
                      return (
                        <button
                          key={entry.species.id}
                          type="button"
                          data-testid={`encyclopedia-card-${entry.species.id}`}
                          aria-label={`${entry.species.nameKo} 자세히 보기`}
                          onClick={() => setSelectedSpeciesId(entry.species.id)}
                          className="group text-left rounded-xl bg-[#fbf8f0] hover:bg-[#ffffff] border border-[#d6ccb4] hover:border-[#8c6223] p-3 flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-md cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0f2942]"
                        >
                          {/* Specimen Illustration Plate */}
                          <div className="w-full rounded-lg overflow-hidden border border-[#d2c7ae] bg-[#071829]">
                            <CreatureSpecimenCanvas
                              species={entry.species}
                              backdropTheme={entry.backdropTheme}
                              width={300}
                              height={165}
                              animated={false}
                            />
                          </div>

                          {/* Quiet Metadata Line (Zero-Pill) */}
                          <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#64748b]">
                            <span className="font-mono-num font-bold text-[#8c6223]">
                              {entry.folioCode}
                            </span>
                            <span className="truncate">
                              {entry.habitatDomainLabelKo}
                              {entry.species.isBoss ? ' · 보스급' : ''}
                              {caught ? ` · 포획 ${caught.count}` : ''}
                            </span>
                          </div>

                          {/* Animal Title & Secondary Name */}
                          <h2 className="mt-1 font-display text-base font-extrabold text-[#0f1f30] group-hover:text-[#0c4a6e] transition-colors line-clamp-1">
                            {lang === 'en' ? entry.species.nameEn : entry.species.nameKo}
                          </h2>
                          <p className="text-[11px] italic text-[#64748b] line-clamp-1">
                            {lang === 'en' ? entry.species.nameKo : entry.species.nameEn}
                          </p>

                          {/* 2-Line Introduction Preview */}
                          <p className="mt-2 text-xs leading-relaxed text-[#334155] line-clamp-2 flex-1">
                            {entry.summaryKo}
                          </p>

                          {/* Clean Footer Affordance */}
                          <div className="mt-2.5 pt-2 border-t border-[#e8dfc9] flex items-center justify-between text-[11px] font-semibold">
                            <span className="text-[#546273] truncate">
                              {entry.habitatLocationsKo.slice(0, 2).join(' · ')}
                            </span>
                            <span className="text-[#0c4a6e] group-hover:translate-x-0.5 transition-transform whitespace-nowrap shrink-0 ml-2">
                              {lang === 'en' ? 'Details →' : '자세히 보기 →'}
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
