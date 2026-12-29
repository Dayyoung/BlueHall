import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FISHING_MAX_DESCENT_COLLISIONS,
  FISHING_PLAYFIELD_HEIGHT,
  FISHING_PLAYFIELD_WIDTH,
  FishingCaughtRecord,
  FishingMinigamePhase,
  FishingMinigameState,
  createInitialFishingState,
  startFishingPlunge,
  stepFishingMinigame,
} from '../game/fishingMinigame';
import { drawDetailedFishSprite } from '../game/pixelArt';
import { preloadCreatureSprites } from '../game/creatureSprites';
import { sound } from '../game/sound';
import { Language, getTranslations } from '../game/i18n';

export interface FishingRunReward {
  score: number;
  maxDepthMeters: number;
  maxCombo: number;
  goldReward: number;
  caughtSpeciesIds: string[];
}

interface FishingMinigameViewProps {
  lang?: Language;
  onClose: () => void;
  onCompleteRun: (reward: FishingRunReward) => void;
}

interface HudSnapshot {
  phase: FishingMinigamePhase;
  depthMeters: number;
  maxDepthMeters: number;
  hitsTaken: number;
  maxHits: number;
  score: number;
  combo: number;
  maxCombo: number;
  caughtCount: number;
  goldReward: number;
  depthZoneNameKo: string;
  caughtChain: FishingCaughtRecord[];
}

function getOceanGradientColors(depthMeters: number): [string, string] {
  if (depthMeters < 55) return ['#0ea5e9', '#0369a1'];
  if (depthMeters < 150) return ['#0369a1', '#0c4a6e'];
  if (depthMeters < 280) return ['#0c4a6e', '#082f49'];
  if (depthMeters < 480) return ['#082f49', '#051529'];
  if (depthMeters < 750) return ['#091229', '#1e0b2b'];
  return ['#0b0617', '#2a0819'];
}

export const FishingMinigameView: React.FC<FishingMinigameViewProps> = ({
  lang = 'ko',
  onClose,
  onCompleteRun,
}) => {
  const t = getTranslations(lang);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<FishingMinigameState>(createInitialFishingState());
  const keysRef = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const pointerTargetXRef = useRef<number | null>(null);
  const rewardedRunRef = useRef<boolean>(false);
  const onCompleteRunRef = useRef(onCompleteRun);
  onCompleteRunRef.current = onCompleteRun;

  const [hud, setHud] = useState<HudSnapshot>(() => {
    const s = simRef.current;
    return {
      phase: s.phase,
      depthMeters: 0,
      maxDepthMeters: 0,
      hitsTaken: 0,
      maxHits: FISHING_MAX_DESCENT_COLLISIONS,
      score: 0,
      combo: 0,
      maxCombo: 0,
      caughtCount: 0,
      goldReward: 0,
      depthZoneNameKo: s.depthZoneNameKo,
      caughtChain: [],
    };
  });

  const handleStartPlunge = () => {
    rewardedRunRef.current = false;
    simRef.current = startFishingPlunge(simRef.current);
    sound.playPickup();
    setHud((prev) => ({
      ...prev,
      phase: 'zoom_in',
      depthMeters: 0,
      maxDepthMeters: 0,
      hitsTaken: 0,
      score: 0,
      combo: 0,
      maxCombo: 0,
      caughtCount: 0,
      goldReward: 0,
      caughtChain: [],
    }));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        keysRef.current.left = true;
        pointerTargetXRef.current = null;
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        keysRef.current.right = true;
        pointerTargetXRef.current = null;
      } else if (
        (e.code === 'Space' || e.code === 'Enter') &&
        (simRef.current.phase === 'ready' || simRef.current.phase === 'results')
      ) {
        e.preventDefault();
        handleStartPlunge();
      } else if (e.code === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'ArrowLeft' || e.code === 'KeyA') keysRef.current.left = false;
      if (e.code === 'ArrowRight' || e.code === 'KeyD') keysRef.current.right = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onClose]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    preloadCreatureSprites();

    let rafId = 0;
    let lastTs = performance.now();
    let uiSyncAccum = 0;

    // Expose deterministic inspection hook for automated testing
    (window as unknown as Record<string, unknown>).render_fishing_minigame_to_text = () => {
      const s = simRef.current;
      return JSON.stringify({
        phase: s.phase,
        cameraZoom: Number(s.cameraZoom.toFixed(2)),
        depthMeters: Math.round(s.depthMeters),
        maxDepthMeters: Math.round(s.maxDepthMeters),
        hitsTaken: s.hitsTaken,
        maxHits: s.maxHits,
        lureX: Math.round(s.lureX),
        score: s.score,
        combo: s.combo,
        maxCombo: s.maxCombo,
        caughtCount: s.caughtChain.length,
        goldReward: s.goldReward,
        activeFishCount: s.fishes.length,
        grimacingFishCount:
          s.fishes.filter((f) => f.grimaceTimer > 0).length +
          s.caughtChain.filter((c) => c.grimaceTimer > 0).length,
      });
    };

    const syncHudNow = (s: FishingMinigameState) => {
      setHud({
        phase: s.phase,
        depthMeters: Math.round(s.depthMeters),
        maxDepthMeters: Math.round(s.maxDepthMeters),
        hitsTaken: s.hitsTaken,
        maxHits: s.maxHits,
        score: s.score,
        combo: s.combo,
        maxCombo: s.maxCombo,
        caughtCount: s.caughtChain.length,
        goldReward: s.goldReward,
        depthZoneNameKo: s.depthZoneNameKo,
        caughtChain: s.phase === 'results' ? [...s.caughtChain] : [],
      });
    };

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;

      const steerDir = (keysRef.current.right ? 1 : 0) - (keysRef.current.left ? 1 : 0);
      const { state: nextState, events } = stepFishingMinigame(simRef.current, dt, {
        steerDir,
        pointerTargetX: pointerTargetXRef.current,
      });
      simRef.current = nextState;

      if (events.bumpedFish) {
        sound.playHarpoonHit();
      }
      if (events.switchedToAscent) {
        sound.playPickup();
      }
      if (events.caughtFishCount > 0) {
        sound.playFishCatch();
      }
      if (events.reachedSurface && !rewardedRunRef.current) {
        rewardedRunRef.current = true;
        sound.playPickup();
        onCompleteRunRef.current({
          score: nextState.score,
          maxDepthMeters: Math.round(nextState.maxDepthMeters),
          maxCombo: nextState.maxCombo,
          goldReward: nextState.goldReward,
          caughtSpeciesIds: nextState.caughtChain.map((c) => c.species.id),
        });
        syncHudNow(nextState);
      }

      uiSyncAccum += dt;
      if (
        uiSyncAccum >= 0.08 ||
        events.bumpedFish ||
        events.switchedToAscent ||
        events.caughtFishCount > 0 ||
        events.reachedSurface
      ) {
        uiSyncAccum = 0;
        syncHudNow(nextState);
      }

      // Fit canvas cleanly to viewport DPR
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cssW = canvas.clientWidth || window.innerWidth;
      const cssH = canvas.clientHeight || window.innerHeight;
      if (canvas.width !== Math.floor(cssW * dpr) || canvas.height !== Math.floor(cssH * dpr)) {
        canvas.width = Math.floor(cssW * dpr);
        canvas.height = Math.floor(cssH * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Dynamic Infinite Depth Backdrop Gradient
      const [topCol, botCol] = getOceanGradientColors(nextState.depthMeters);
      const bgGrad = ctx.createLinearGradient(0, 0, 0, cssH);
      bgGrad.addColorStop(0, topCol);
      bgGrad.addColorStop(1, botCol);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, cssW, cssH);

      // Subtle vertical sunbeams near surface (< 160m)
      if (nextState.depthMeters < 180) {
        const sunAlpha = Math.max(0, 1 - nextState.depthMeters / 180) * 0.16;
        ctx.fillStyle = `rgba(186, 230, 253, ${sunAlpha.toFixed(3)})`;
        for (let b = 0; b < 5; b++) {
          const bx = cssW * (0.14 + b * 0.18) + Math.sin(now * 0.0008 + b) * 28;
          ctx.beginPath();
          ctx.moveTo(bx - 30, 0);
          ctx.lineTo(bx + 30, 0);
          ctx.lineTo(bx + 90, cssH);
          ctx.lineTo(bx - 60, cssH);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Compute responsive scale from virtual playfield (760x560) to viewport + smooth Zoom-In camera!
      const baseScale = Math.min(cssW / FISHING_PLAYFIELD_WIDTH, cssH / FISHING_PLAYFIELD_HEIGHT);
      const zoom = nextState.cameraZoom;
      const effScale = baseScale * zoom;

      const shakeX =
        nextState.shakeTimer > 0
          ? (Math.sin(now * 0.08) * 10 * (nextState.shakeTimer / 0.28))
          : 0;
      const shakeY =
        nextState.shakeTimer > 0
          ? (Math.cos(now * 0.09) * 8 * (nextState.shakeTimer / 0.28))
          : 0;

      // Focus camera smoothly toward the lure as zoom increases!
      const focusNormX =
        FISHING_PLAYFIELD_WIDTH * 0.5 +
        (nextState.lureX - FISHING_PLAYFIELD_WIDTH * 0.5) * Math.max(0, (zoom - 1) * 0.72);
      const focusNormY =
        FISHING_PLAYFIELD_HEIGHT * 0.5 +
        (nextState.lureY - FISHING_PLAYFIELD_HEIGHT * 0.5) * Math.max(0, (zoom - 1) * 0.65);

      ctx.save();
      ctx.translate(cssW * 0.5 + shakeX, cssH * 0.5 + shakeY);
      ctx.scale(effScale, effScale);
      ctx.translate(-focusNormX, -focusNormY);

      // Vertical Shaft Boundary Guides
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.14)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 10]);
      ctx.beginPath();
      ctx.moveTo(22, -40);
      ctx.lineTo(22, FISHING_PLAYFIELD_HEIGHT + 40);
      ctx.moveTo(FISHING_PLAYFIELD_WIDTH - 22, -40);
      ctx.lineTo(FISHING_PLAYFIELD_WIDTH - 22, FISHING_PLAYFIELD_HEIGHT + 40);
      ctx.stroke();
      ctx.setLineDash([]);

      // Scrolling Depth Marker Lines every 25m (shows true infinite motion!)
      const firstMark = Math.floor(Math.max(0, nextState.depthMeters - 30) / 25) * 25;
      for (let m = firstMark; m <= nextState.depthMeters + 55; m += 25) {
        if (m <= 0) continue;
        const relY = nextState.lureY + (m - nextState.depthMeters) * 12.5;
        if (relY < -60 || relY > FISHING_PLAYFIELD_HEIGHT + 60) continue;
        ctx.strokeStyle = 'rgba(148, 184, 215, 0.22)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(26, relY);
        ctx.lineTo(FISHING_PLAYFIELD_WIDTH - 26, relY);
        ctx.stroke();

        ctx.fillStyle = 'rgba(186, 230, 253, 0.65)';
        ctx.font = 'bold 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`${m}m`, 32, relY - 5);
      }

      // Ambient drifting bubbles / abyssal embers
      const particleColor =
        nextState.depthMeters >= 450 ? 'rgba(251, 146, 60, 0.35)' : 'rgba(186, 230, 253, 0.35)';
      ctx.fillStyle = particleColor;
      for (let i = 0; i < 24; i++) {
        const bx = ((i * 97 + Math.sin(now * 0.001 + i) * 30) % (FISHING_PLAYFIELD_WIDTH - 60)) + 30;
        const rawBy =
          ((i * 113 - nextState.depthMeters * 11.5) % (FISHING_PLAYFIELD_HEIGHT + 120) +
            FISHING_PLAYFIELD_HEIGHT +
            120) %
            (FISHING_PLAYFIELD_HEIGHT + 120) -
          60;
        ctx.beginPath();
        ctx.arc(bx, rawBy, 2 + (i % 3) * 1.4, 0, Math.PI * 2);
        ctx.fill();
      }

      // Surface Water Line & Fishing Boat Silhouette when near surface (< 26m)
      if (nextState.depthMeters < 26) {
        const surfY = nextState.lureY - nextState.depthMeters * 12.5;
        ctx.fillStyle = 'rgba(125, 211, 252, 0.28)';
        ctx.fillRect(-160, surfY - 220, FISHING_PLAYFIELD_WIDTH + 320, 220);
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-160, surfY);
        ctx.lineTo(FISHING_PLAYFIELD_WIDTH + 160, surfY);
        ctx.stroke();

        // Boat hull silhouette above surface
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(FISHING_PLAYFIELD_WIDTH * 0.5 - 64, surfY - 24);
        ctx.lineTo(FISHING_PLAYFIELD_WIDTH * 0.5 + 64, surfY - 24);
        ctx.lineTo(FISHING_PLAYFIELD_WIDTH * 0.5 + 46, surfY + 2);
        ctx.lineTo(FISHING_PLAYFIELD_WIDTH * 0.5 - 46, surfY + 2);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      // 2. Render Swimming Marine Creatures Entering from Left & Right
      for (const f of nextState.fishes) {
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.scale(f.facing * f.renderScale, f.renderScale);
        drawDetailedFishSprite(
          ctx,
          f.species,
          f.phaseOffset,
          f.grimaceTimer > 0.52,
          'patrol',
          f.grimaceTimer
        );
        ctx.restore();
      }

      // 3. Fishing Line from Surface to Lure
      ctx.strokeStyle = nextState.phase === 'ascending' ? '#38bdf8' : '#e2e8f0';
      ctx.lineWidth = nextState.phase === 'ascending' ? 3 : 2.2;
      ctx.beginPath();
      ctx.moveTo(FISHING_PLAYFIELD_WIDTH * 0.5, -160);
      ctx.quadraticCurveTo(
        (FISHING_PLAYFIELD_WIDTH * 0.5 + nextState.lureX) * 0.5,
        nextState.lureY * 0.45,
        nextState.lureX,
        nextState.lureY - 12
      );
      ctx.stroke();

      // 4. Caught Fish Dangling in a Thrilling Chain Underneath the Ascending Hook!
      if (nextState.caughtChain.length > 0) {
        const visibleTail = nextState.caughtChain.slice(-10);
        for (let idx = 0; idx < visibleTail.length; idx++) {
          const rec = visibleTail[idx];
          const hangAngle = Math.sin(now * 0.012 + idx * 1.1) * 0.25;
          const ox = Math.sin(idx * 1.45) * 16 + hangAngle * 14;
          const oy = 24 + idx * 16;
          const miniScale = Math.min(0.68, Math.max(0.28, 17 / Math.max(14, rec.species.radius)));
          ctx.save();
          ctx.translate(nextState.lureX + ox, nextState.lureY + oy);
          ctx.rotate(Math.PI * 0.42 + hangAngle);
          ctx.scale(miniScale, miniScale);
          drawDetailedFishSprite(
            ctx,
            rec.species,
            now * 0.01 + idx,
            false,
            'patrol',
            Math.max(0.25, rec.grimaceTimer)
          );
          ctx.restore();
        }
      }

      // 5. Weighted Luminous Fishing Hook & Aura
      const blinkSkip =
        nextState.invulnTimer > 0 && Math.floor(nextState.invulnTimer * 18) % 2 === 0;
      if (!blinkSkip) {
        ctx.save();
        ctx.translate(nextState.lureX, nextState.lureY);

        // Glow ring (cyan-gold magnet aura during Ascent, crisp amber during Descent)
        const auraR = nextState.phase === 'ascending' ? 34 : 24;
        const auraGrad = ctx.createRadialGradient(0, 0, 4, 0, 0, auraR);
        if (nextState.phase === 'ascending') {
          auraGrad.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
          auraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        } else {
          auraGrad.addColorStop(0, 'rgba(251, 191, 36, 0.48)');
          auraGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        }
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(0, 0, auraR, 0, Math.PI * 2);
        ctx.fill();

        // Weighted Sinker Bobber Body
        ctx.fillStyle = nextState.phase === 'ascending' ? '#38bdf8' : '#ef4444';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(0, -6, 10, Math.PI, 0);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, -6, 10, 0, Math.PI * 2);
        ctx.fillStyle = nextState.phase === 'ascending' ? '#0284c7' : '#ef4444';
        ctx.fill();
        ctx.stroke();

        // White lower half of fishing bobber
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(0, -6, 9, 0, Math.PI);
        ctx.fill();

        // Steel J-Hook underneath
        ctx.strokeStyle = '#fde68a';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 4);
        ctx.lineTo(0, 18);
        ctx.arc(-6, 18, 6, 0, Math.PI * 0.9);
        ctx.stroke();

        ctx.restore();
      }

      // 6. Floating Score / Combo / Collision Popups
      for (const pop of nextState.popups) {
        const alpha = Math.max(0, 1 - pop.life / pop.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font = '800 14px "Outfit", "Noto Sans KR", sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(2, 6, 23, 0.9)';
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }

      ctx.restore();
      ctx.restore();

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      cancelAnimationFrame(rafId);
      delete (window as unknown as Record<string, unknown>).render_fishing_minigame_to_text;
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0) return;
    const normX = (e.clientX - rect.left) / rect.width;
    pointerTargetXRef.current = normX * FISHING_PLAYFIELD_WIDTH;
  };

  const caughtBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { speciesId: string; nameKo: string; count: number; totalPoints: number }
    >();
    for (const rec of hud.caughtChain) {
      const existing = map.get(rec.species.id);
      if (existing) {
        existing.count += 1;
        existing.totalPoints += rec.points;
      } else {
        map.set(rec.species.id, {
          speciesId: rec.species.id,
          nameKo: rec.species.nameKo,
          count: 1,
          totalPoints: rec.points,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => b.totalPoints - a.totalPoints);
  }, [hud.caughtChain]);

  return (
    <div
      data-testid="fishing-minigame-overlay"
      className="fixed inset-0 z-40 flex flex-col bg-[#031326] select-none overflow-hidden"
    >
      {/* Full-Viewport Interactive Canvas */}
      <canvas
        ref={canvasRef}
        data-testid="fishing-minigame-canvas"
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
        className="w-full h-full block touch-none cursor-ew-resize"
      />

      {/* Crisp Top HUD Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-2 p-3 sm:p-4">
        <div className="flex items-center gap-2 sm:gap-3 rounded-xl bg-[#04111d]/88 border border-[#38bdf8]/40 px-3.5 py-2 shadow-xl">
          <div>
            <div className="text-[10px] font-bold tracking-wider uppercase text-[#7dd3fc]">
              {hud.depthZoneNameKo}
            </div>
            <div
              data-testid="fishing-depth-readout"
              className="text-lg sm:text-xl font-mono-num font-extrabold text-white leading-tight"
            >
              {hud.depthMeters}m
            </div>
          </div>

          <div className="h-7 w-px bg-white/15" />

          {hud.phase === 'ascending' ? (
            <div>
              <div className="text-[10px] font-bold text-[#34d399]">
                {lang === 'en' ? '⬆️ ASCENDING CHAIN CATCH' : '⬆️ 상승 연속 포획'}
              </div>
              <div
                data-testid="fishing-combo-readout"
                className="text-base sm:text-lg font-mono-num font-extrabold text-[#fde047] leading-tight"
              >
                {lang === 'en'
                  ? `${hud.caughtCount} caught · ${hud.score.toLocaleString()} pts`
                  : `${hud.caughtCount}마리 · ${hud.score.toLocaleString()}점`}
              </div>
            </div>
          ) : (
            <div>
              <div className="text-[10px] font-bold text-[#fbbf24]">{t.fishingHitsLabel}</div>
              <div
                data-testid="fishing-hits-readout"
                className="flex items-center gap-1 mt-0.5 text-sm font-mono-num font-extrabold"
              >
                {[0, 1, 2].map((idx) => (
                  <span
                    key={idx}
                    className={`inline-block w-4 h-4 rounded-full border ${
                      idx < hud.hitsTaken
                        ? 'bg-[#f43f5e] border-[#fecdd3] shadow-[0_0_8px_rgba(244,63,94,0.8)]'
                        : 'bg-[#0c2d48] border-[#38bdf8]/50'
                    }`}
                  />
                ))}
                <span className="ml-1 text-white">
                  {hud.hitsTaken}/{hud.maxHits}
                </span>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          data-testid="fishing-close-btn"
          onClick={(e) => {
            e.currentTarget.blur();
            onClose();
          }}
          className="pointer-events-auto min-h-[38px] px-3.5 py-1.5 rounded-xl bg-[#04111d]/88 hover:bg-[#0c2b47] border border-white/25 text-white font-display font-bold text-xs sm:text-sm cursor-pointer shadow-lg"
        >
          ✕ {t.fishingExitBtn}
        </button>
      </div>

      {/* Bottom Live Phase Cue during Play */}
      {(hud.phase === 'zoom_in' || hud.phase === 'descending' || hud.phase === 'ascending') && (
        <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex justify-center px-4">
          <div className="rounded-xl bg-[#04111d]/85 border border-[#38bdf8]/35 px-4 py-2 text-xs sm:text-sm font-display font-bold text-[#e0f2fe] shadow-lg text-center">
            {hud.phase === 'descending'
              ? lang === 'en'
                ? 'Steer with Mouse / ← → to dodge creatures as you plunge deeper! (3 hits = auto-ascent)'
                : '마우스 / ← → 이동으로 수중생물을 피해 무한 심해로 내려가세요! (3회 충돌 시 자동 상승)'
              : hud.phase === 'ascending'
              ? lang === 'en'
                ? '⬆️ High-speed reel-in! Sweep left & right to chain-catch fish!'
                : '⬆️ 고속 인양 중! 좌우로 움직여 물고기를 연달아 낚아 올리세요!'
              : lang === 'en'
              ? '🎣 Plunging into the abyss...'
              : '🎣 심해로 입수 중...'}
          </div>
        </div>
      )}

      {/* Ready Launch Overlay */}
      {hud.phase === 'ready' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020b18]/65">
          <div className="w-full max-w-md rounded-2xl bg-[#071b2e]/95 border-2 border-[#38bdf8]/55 p-6 text-center shadow-2xl">
            <div className="text-xs font-mono-num uppercase tracking-widest text-[#38bdf8]">
              INFINITE ABYSS FISHING MINIGAME
            </div>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-display font-extrabold text-white">
              🎣 {t.fishingTitle}
            </h2>
            <p className="mt-3 text-sm text-[#cbd5e1] leading-relaxed">{t.fishingSubtitle}</p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                data-testid="fishing-start-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleStartPlunge();
                }}
                className="min-h-[52px] w-full rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] active:scale-[0.98] text-[#04111d] font-display font-extrabold text-lg shadow-[0_6px_20px_rgba(245,158,11,0.4)] cursor-pointer"
              >
                {t.fishingStartBtn}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onClose();
                }}
                className="min-h-[42px] w-full rounded-xl bg-white/5 hover:bg-white/10 text-[#94b8d7] font-semibold text-sm cursor-pointer"
              >
                {t.fishingExitBtn}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Surface Arrival Score Summary Modal (`results`) */}
      {hud.phase === 'results' && (
        <div
          data-testid="fishing-results-modal"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#020b18]/80"
        >
          <div className="w-full max-w-lg rounded-2xl bg-[#071b2e] border-2 border-[#fbbf24] p-6 shadow-2xl text-center">
            <div className="text-xs font-mono-num uppercase tracking-widest text-[#fbbf24]">
              SURFACE ARRIVAL · FISHING SCORE
            </div>
            <h2 className="mt-1 text-2xl sm:text-3xl font-display font-extrabold text-white">
              {t.fishingResultTitle}
            </h2>

            <div className="mt-4 rounded-xl bg-[#04111d] border border-[#fbbf24]/45 py-4 px-4">
              <div className="text-xs font-bold text-[#94b8d7]">{t.fishingScoreLabel}</div>
              <div
                data-testid="fishing-final-score"
                className="mt-1 text-4xl font-mono-num font-extrabold text-[#fde047]"
              >
                {hud.score.toLocaleString()} {lang === 'en' ? 'pts' : '점'}
              </div>
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2 text-center">
              <div className="rounded-xl bg-[#04111d] border border-white/10 p-2.5">
                <div className="text-[10px] text-[#94b8d7]">{t.fishingMaxDepthLabel}</div>
                <div className="mt-0.5 text-base font-mono-num font-extrabold text-[#38bdf8]">
                  {hud.maxDepthMeters}m
                </div>
              </div>
              <div className="rounded-xl bg-[#04111d] border border-white/10 p-2.5">
                <div className="text-[10px] text-[#94b8d7]">{t.fishingCaughtLabel}</div>
                <div className="mt-0.5 text-base font-mono-num font-extrabold text-[#34d399]">
                  {hud.caughtCount}
                </div>
              </div>
              <div className="rounded-xl bg-[#04111d] border border-white/10 p-2.5">
                <div className="text-[10px] text-[#94b8d7]">{t.fishingComboLabel}</div>
                <div className="mt-0.5 text-base font-mono-num font-extrabold text-[#f472b6]">
                  ×{hud.maxCombo}
                </div>
              </div>
              <div className="rounded-xl bg-[#04111d] border border-white/10 p-2.5">
                <div className="text-[10px] text-[#94b8d7]">{t.fishingGoldEarnedLabel}</div>
                <div className="mt-0.5 text-base font-mono-num font-extrabold text-[#fbbf24]">
                  +{hud.goldReward}G
                </div>
              </div>
            </div>

            {caughtBreakdown.length > 0 && (
              <div className="mt-4 max-h-36 overflow-y-auto rounded-xl bg-[#04111d]/90 border border-white/10 p-3 text-left">
                <div className="text-[11px] font-bold text-[#94b8d7] mb-1.5">
                  {lang === 'en'
                    ? `Species Caught (${caughtBreakdown.length} logged to Atlas)`
                    : `인양 포획 생물 (${caughtBreakdown.length}종 · 도감 자동 등록)`}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {caughtBreakdown.map((item) => (
                    <span
                      key={item.speciesId}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#0c2d48] border border-[#38bdf8]/35 px-2 py-1 text-xs font-bold text-[#e0f2fe]"
                    >
                      <span>{item.nameKo}</span>
                      <span className="font-mono-num text-[#fde047]">×{item.count}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                data-testid="fishing-play-again-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  handleStartPlunge();
                }}
                className="flex-1 min-h-[48px] rounded-xl bg-[#f59e0b] hover:bg-[#fbbf24] text-[#04111d] font-display font-extrabold text-base cursor-pointer"
              >
                {t.fishingRetryBtn}
              </button>
              <button
                type="button"
                data-testid="fishing-return-explore-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onClose();
                }}
                className="flex-1 min-h-[48px] rounded-xl bg-[#0c2d48] hover:bg-[#144266] border border-[#38bdf8]/40 text-white font-display font-bold text-sm cursor-pointer"
              >
                {t.fishingExitBtn}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
