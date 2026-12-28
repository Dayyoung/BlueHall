import React, { useEffect, useRef, useState } from 'react';
import { Language, getTranslations } from '../game/i18n';

interface SettingsHamburgerMenuProps {
  lang: Language;
  muted: boolean;
  isPaused?: boolean;
  showPause?: boolean;
  showRestart?: boolean;
  onToggleMute: () => void;
  onTogglePause?: () => void;
  onRestart?: () => void;
  onChangeLanguage: (next: Language) => void;
}

export const SettingsHamburgerMenu: React.FC<SettingsHamburgerMenuProps> = ({
  lang,
  muted,
  isPaused = false,
  showPause = true,
  showRestart = true,
  onToggleMute,
  onTogglePause,
  onRestart,
  onChangeLanguage,
}) => {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const t = getTranslations(lang);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative pointer-events-auto">
      <button
        type="button"
        data-testid="settings-menu-btn"
        aria-label={t.settingsBtn}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.currentTarget.blur();
          setOpen((prev) => !prev);
        }}
        className={`min-h-[34px] sm:min-h-[36px] px-2.5 sm:px-3 py-1 rounded-xl border flex items-center gap-1.5 font-display font-extrabold text-[11px] sm:text-xs transition-colors cursor-pointer whitespace-nowrap shadow ${
          open
            ? 'bg-[#0f3557] border-[#fbbf24] text-[#fef08a]'
            : 'bg-[#06182a]/90 hover:bg-[#0c2b47] border-[#38bdf8]/40 text-white'
        }`}
      >
        <svg
          viewBox="0 0 24 24"
          className="w-4 h-4 shrink-0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          aria-hidden="true"
        >
          {open ? (
            <path d="M6 6L18 18M18 6L6 18" />
          ) : (
            <>
              <path d="M4 7h16" />
              <path d="M4 12h16" />
              <path d="M4 17h16" />
            </>
          )}
        </svg>
        <span className="hidden sm:inline">{t.settingsBtn}</span>
      </button>

      {open && (
        <div
          data-testid="settings-menu-panel"
          role="menu"
          aria-label={t.settingsMenuTitle}
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-60 rounded-2xl border border-[#38bdf8]/45 p-2.5 shadow-[0_14px_36px_rgba(0,0,0,0.75)] flex flex-col gap-1.5"
          style={{ backgroundColor: 'rgba(4, 17, 29, 0.97)' }}
        >
          <div className="px-2 pt-0.5 pb-1.5 border-b border-white/10 flex items-center justify-between">
            <span className="text-[11px] font-display font-extrabold tracking-wide text-[#94b8d7] uppercase">
              {t.settingsMenuTitle}
            </span>
            <span className="text-[10px] font-mono text-[#38bdf8]">☰</span>
          </div>

          {/* 1. Sound Toggle */}
          <button
            type="button"
            role="menuitem"
            data-testid="menu-sound-toggle"
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleMute();
            }}
            className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#082036] hover:bg-[#0f3152] border border-white/10 flex items-center justify-between text-xs font-display font-bold text-white cursor-pointer transition-colors"
          >
            <span className="flex items-center gap-2">
              <svg
                viewBox="0 0 24 24"
                className="w-4 h-4 text-[#38bdf8]"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                {muted ? (
                  <path d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6" />
                ) : (
                  <path d="M11 5L6 9H2v6h4l5 4V5zM19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07" />
                )}
              </svg>
              <span>{t.menuSound}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-extrabold ${
                  muted
                    ? 'bg-[#7f1d1d] text-[#fecaca]'
                    : 'bg-[#065f46] text-[#a7f3d0]'
                }`}
              >
                {muted ? t.menuSoundOff : t.menuSoundOn}
              </span>
              <span className="text-[10px] font-mono text-[#64748b]">[M]</span>
            </span>
          </button>

          {/* 2. Pause / Resume */}
          {showPause && onTogglePause && (
            <button
              type="button"
              role="menuitem"
              data-testid="menu-pause-toggle"
              onClick={(e) => {
                e.currentTarget.blur();
                setOpen(false);
                onTogglePause();
              }}
              className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#082036] hover:bg-[#0f3152] border border-white/10 flex items-center justify-between text-xs font-display font-bold text-white cursor-pointer transition-colors"
            >
              <span className="flex items-center gap-2">
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 text-[#fbbf24]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  {isPaused ? (
                    <path d="M8 5v14l11-7z" />
                  ) : (
                    <>
                      <rect x="6" y="4" width="4" height="16" rx="1" />
                      <rect x="14" y="4" width="4" height="16" rx="1" />
                    </>
                  )}
                </svg>
                <span>{isPaused ? t.menuResume : t.menuPause}</span>
              </span>
              <span className="text-[10px] font-mono text-[#64748b]">[P]</span>
            </button>
          )}

          {/* 3. Restart / Refresh */}
          {showRestart && onRestart && (
            <button
              type="button"
              role="menuitem"
              data-testid="menu-restart-btn"
              onClick={(e) => {
                e.currentTarget.blur();
                setOpen(false);
                onRestart();
              }}
              className="w-full min-h-[38px] px-2.5 py-1.5 rounded-xl bg-[#082036] hover:bg-[#0f3152] border border-white/10 flex items-center justify-between text-xs font-display font-bold text-white cursor-pointer transition-colors"
            >
              <span className="flex items-center gap-2">
                <svg
                  viewBox="0 0 24 24"
                  className="w-4 h-4 text-[#34d399]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  aria-hidden="true"
                >
                  <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                </svg>
                <span>{t.menuRestart}</span>
              </span>
              <span className="text-[10px] font-mono text-[#64748b]">[R]</span>
            </button>
          )}

          {/* 4. Language Selector (한국어 / English) */}
          <div className="mt-0.5 pt-2 border-t border-white/10 px-1">
            <div className="flex items-center justify-between mb-1.5 px-1">
              <span className="text-[11px] font-display font-bold text-[#94b8d7] flex items-center gap-1.5">
                <svg
                  viewBox="0 0 24 24"
                  className="w-3.5 h-3.5 text-[#38bdf8]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="12" r="9" />
                  <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                </svg>
                <span>{t.menuLanguage}</span>
              </span>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                role="menuitemradio"
                aria-checked={lang === 'ko'}
                data-testid="lang-ko-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onChangeLanguage('ko');
                }}
                className={`min-h-[34px] rounded-xl text-xs font-display font-extrabold border transition-colors cursor-pointer ${
                  lang === 'ko'
                    ? 'bg-[#f59e0b] text-[#04111d] border-[#fde68a]'
                    : 'bg-[#082036] hover:bg-[#0f3152] text-[#cbd5e1] border-white/10'
                }`}
              >
                {t.langKorean}
              </button>
              <button
                type="button"
                role="menuitemradio"
                aria-checked={lang === 'en'}
                data-testid="lang-en-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onChangeLanguage('en');
                }}
                className={`min-h-[34px] rounded-xl text-xs font-display font-extrabold border transition-colors cursor-pointer ${
                  lang === 'en'
                    ? 'bg-[#f59e0b] text-[#04111d] border-[#fde68a]'
                    : 'bg-[#082036] hover:bg-[#0f3152] text-[#cbd5e1] border-white/10'
                }`}
              >
                {t.langEnglish}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
