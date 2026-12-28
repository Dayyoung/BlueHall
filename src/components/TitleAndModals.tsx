import React from 'react';
import { Language, getTranslations } from '../game/i18n';
import { FISH_CATALOG } from '../game/rules';
import { SettingsHamburgerMenu } from './SettingsHamburgerMenu';

export interface RunSummarySnapshot {
  outcome: 'victory' | 'rescue';
  day: number;
  gold: number;
  bestGold: number;
  maxDepthReached: number;
  totalFishCaught: number;
  discoveredSpeciesCount: number;
}

interface TitleScreenProps {
  lang: Language;
  muted: boolean;
  onToggleMute: () => void;
  onChangeLanguage: (next: Language) => void;
  onStartGame: () => void;
  onOpenEncyclopedia?: () => void;
  onOpenFishingMinigame?: () => void;
  bestGold: number;
}

export const TitleScreenOverlay: React.FC<TitleScreenProps> = ({
  lang,
  muted,
  onToggleMute,
  onChangeLanguage,
  onStartGame,
  onOpenEncyclopedia,
  onOpenFishingMinigame,
  bestGold,
}) => {
  const t = getTranslations(lang);

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col justify-between p-6 md:p-12 pointer-events-none"
      style={{
        background:
          'radial-gradient(circle at 50% 35%, rgba(4, 24, 44, 0.25) 0%, rgba(2, 10, 20, 0.82) 100%)',
      }}
    >
      {/* Top negative-space status whisper + Settings Hamburger Menu */}
      <div className="flex items-center justify-between gap-3 text-xs text-[#94b8d7] font-mono-num">
        <span>{t.titleTopWhisper}</span>
        <div className="flex items-center gap-3">
          {bestGold > 0 && (
            <span className="hidden sm:inline">
              {t.bestGoldLabel}: {Math.round(bestGold)}G
            </span>
          )}
          <SettingsHamburgerMenu
            lang={lang}
            muted={muted}
            showPause={false}
            showRestart={false}
            onToggleMute={onToggleMute}
            onChangeLanguage={onChangeLanguage}
          />
        </div>
      </div>

      {/* Center focal monument: Custom Inline SVG Title Emblem + Primary Start CTA */}
      <div className="my-auto mx-auto max-w-xl w-full flex flex-col items-center text-center pointer-events-auto">
        <svg
          viewBox="0 0 520 175"
          className="w-full max-w-[460px] h-auto drop-shadow-[0_10px_24px_rgba(0,0,0,0.85)]"
          role="img"
          aria-label={t.titleEmblemAria}
        >
          <defs>
            <linearGradient id="brassRim" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="50%" stopColor="#f59e0b" />
              <stop offset="100%" stopColor="#b45309" />
            </linearGradient>
            <linearGradient id="deepSeaFill" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0c2d48" />
              <stop offset="100%" stopColor="#041220" />
            </linearGradient>
          </defs>

          {/* Nautical Brass Explorer Crest */}
          <path
            d="M45 36 L475 36 L495 88 L475 140 L45 140 L25 88 Z"
            fill="url(#deepSeaFill)"
            stroke="url(#brassRim)"
            strokeWidth="4"
          />
          <path
            d="M54 44 L466 44 L483 88 L466 132 L54 132 L37 88 Z"
            fill="none"
            stroke="#38bdf8"
            strokeOpacity="0.35"
            strokeWidth="1.5"
          />

          {/* Top Emblem Badge: Compass & Diver Helmet */}
          <circle cx="260" cy="28" r="22" fill="#071e33" stroke="url(#brassRim)" strokeWidth="3" />
          <circle cx="260" cy="28" r="11" fill="#0ea5e9" fillOpacity="0.35" stroke="#fde68a" strokeWidth="2" />
          <path d="M253 28 H267 M260 21 V35" stroke="#fde68a" strokeWidth="1.8" />

          {/* Main Display Title Lettering */}
          <text
            x="260"
            y="84"
            textAnchor="middle"
            fill="#f8fafc"
            fontFamily="Outfit, Plus Jakarta Sans, Noto Sans KR, sans-serif"
            fontWeight="800"
            fontSize={lang === 'en' ? '24' : '27'}
            letterSpacing="0.8"
          >
            {t.titleEmblemMain}
          </text>
          <text
            x="260"
            y="114"
            textAnchor="middle"
            fill="#fbbf24"
            fontFamily="Outfit, Plus Jakarta Sans, Noto Sans KR, sans-serif"
            fontWeight="700"
            fontSize="13"
            letterSpacing="3.2"
          >
            {t.titleEmblemSub}
          </text>

          {/* Left & Right Explorer Arrows */}
          <path d="M40 88 L56 81 L52 88 L56 95 Z" fill="#f59e0b" />
          <path d="M480 88 L464 81 L468 88 L464 95 Z" fill="#f59e0b" />
        </svg>

        <p className="mt-3 text-sm md:text-base text-[#cbd5e1] max-w-md font-medium">
          {t.titleDesc(FISH_CATALOG.length)}
        </p>

        <div className="mt-7 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto justify-center">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onStartGame();
            }}
            className="w-full sm:w-auto min-h-[52px] px-9 py-3.5 rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-[0.98] text-[#04111d] font-display font-extrabold text-lg tracking-wide shadow-[0_6px_20px_rgba(245,158,11,0.4)] transition-transform cursor-pointer whitespace-nowrap"
          >
            {t.btnStartExpedition}
          </button>

          {onOpenFishingMinigame && (
            <button
              type="button"
              data-testid="title-open-fishing-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenFishingMinigame();
              }}
              className="w-full sm:w-auto min-h-[52px] px-6 py-3.5 rounded-xl bg-[#0ea5e9] hover:bg-[#38bdf8] active:scale-[0.98] text-[#04111d] font-display font-extrabold text-base tracking-wide shadow-lg transition-transform cursor-pointer whitespace-nowrap"
            >
              {t.btnDeepFishing}
            </button>
          )}

          {onOpenEncyclopedia && (
            <button
              type="button"
              data-testid="title-open-encyclopedia-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenEncyclopedia();
              }}
              className="w-full sm:w-auto min-h-[52px] px-6 py-3.5 rounded-xl bg-[#0c2d48]/90 hover:bg-[#144266] active:scale-[0.98] border-2 border-[#fbbf24]/70 text-[#fde68a] font-display font-extrabold text-base tracking-wide shadow-lg transition-transform cursor-pointer whitespace-nowrap"
            >
              {t.btnEncyclopedia}
            </button>
          )}
        </div>
      </div>

      {/* Single flat borderless inline control hint in bottom safe margin */}
      <div className="text-center text-xs md:text-sm text-[#94b8d7] tracking-wide">
        {t.controlsHint}
      </div>
    </div>
  );
};

interface StatusModalProps {
  lang: Language;
  mode: 'paused' | 'gameover';
  snapshot: RunSummarySnapshot | null;
  onResume: () => void;
  onRestart: () => void;
  onReturnTitle: () => void;
}

export const StatusModalOverlay: React.FC<StatusModalProps> = ({
  lang,
  mode,
  snapshot,
  onResume,
  onRestart,
  onReturnTitle,
}) => {
  const t = getTranslations(lang);

  if (mode === 'paused') {
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto"
        style={{ backgroundColor: 'rgba(2, 9, 18, 0.82)' }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="pause-modal-title"
      >
        <div className="w-full max-w-md rounded-2xl bg-[#081d31] border-2 border-[#38bdf8]/40 p-6 shadow-2xl text-center">
          <p className="text-xs font-mono-num uppercase tracking-widest text-[#38bdf8]">
            {t.pauseEyebrow}
          </p>
          <h2 id="pause-modal-title" className="mt-1 text-2xl font-display font-bold text-white">
            {t.pauseTitle}
          </h2>
          <p className="mt-2 text-sm text-[#94b8d7]">{t.pauseDesc}</p>

          <div className="mt-6 flex flex-col gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onResume();
              }}
              className="min-h-[48px] w-full rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#04111d] font-bold text-base transition-transform active:scale-[0.98] cursor-pointer"
            >
              {t.btnResume}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onRestart();
              }}
              className="min-h-[48px] w-full rounded-xl bg-[#0f2d4a] hover:bg-[#163d63] text-white font-semibold text-sm border border-[#38bdf8]/30 transition-colors cursor-pointer"
            >
              {t.btnRestartFull}
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onReturnTitle();
              }}
              className="min-h-[44px] w-full rounded-xl bg-transparent hover:bg-white/5 text-[#94b8d7] font-medium text-sm transition-colors cursor-pointer"
            >
              {t.btnReturnTitle}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isVictory = snapshot?.outcome === 'victory';

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-4 pointer-events-auto"
      style={{ backgroundColor: 'rgba(2, 9, 18, 0.86)' }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="gameover-modal-title"
    >
      <div
        className={`w-full max-w-md rounded-2xl bg-[#081d31] border-2 p-6 shadow-2xl text-center ${
          isVictory ? 'border-[#f59e0b]' : 'border-[#f43f5e]'
        }`}
      >
        <p
          className={`text-xs font-mono-num uppercase tracking-widest ${
            isVictory ? 'text-[#fbbf24]' : 'text-[#fb7185]'
          }`}
        >
          {isVictory ? t.victoryEyebrow : t.rescueEyebrow}
        </p>
        <h2 id="gameover-modal-title" className="mt-1 text-2xl font-display font-extrabold text-white">
          {isVictory ? t.victoryTitle : t.rescueTitle}
        </h2>
        <p className="mt-2 text-sm text-[#cbd5e1]">
          {isVictory ? t.victoryDesc : t.rescueDesc}
        </p>

        {/* 3 Tabular-Nums Stat Tiles */}
        <div className="mt-5 grid grid-cols-3 gap-2.5 text-center">
          <div className="rounded-xl bg-[#04111d] p-3 border border-white/10">
            <div className="text-[11px] text-[#94b8d7]">{t.statGold}</div>
            <div className="mt-1 text-lg font-mono-num font-bold text-[#fbbf24]">
              {Math.round(snapshot?.gold ?? 0)}G
            </div>
          </div>
          <div className="rounded-xl bg-[#04111d] p-3 border border-white/10">
            <div className="text-[11px] text-[#94b8d7]">{t.statMaxDepth}</div>
            <div className="mt-1 text-lg font-mono-num font-bold text-[#38bdf8]">
              {Math.round(snapshot?.maxDepthReached ?? 0)}m
            </div>
          </div>
          <div className="rounded-xl bg-[#04111d] p-3 border border-white/10">
            <div className="text-[11px] text-[#94b8d7]">{t.statDiscovered}</div>
            <div className="mt-1 text-lg font-mono-num font-bold text-[#34d399]">
              {Math.round(snapshot?.discoveredSpeciesCount ?? 0)} / {FISH_CATALOG.length}
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onRestart();
            }}
            className="min-h-[50px] w-full rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#04111d] font-display font-extrabold text-base transition-transform active:scale-[0.98] cursor-pointer"
          >
            {isVictory ? t.btnPlayAgain : t.btnTryAgain}
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onReturnTitle();
            }}
            className="min-h-[44px] w-full rounded-xl bg-transparent hover:bg-white/5 text-[#94b8d7] font-medium text-sm transition-colors cursor-pointer"
          >
            {t.btnTitleShort}
          </button>
        </div>
      </div>
    </div>
  );
};
