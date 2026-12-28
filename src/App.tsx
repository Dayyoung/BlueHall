import { useCallback, useEffect, useState } from 'react';
import { AnimalEncyclopediaBook } from './components/AnimalEncyclopediaBook';
import { FishingMinigameView, FishingRunReward } from './components/FishingMinigameView';
import { OceanDiveCanvas } from './components/OceanDiveCanvas';
import {
  RunSummarySnapshot,
  StatusModalOverlay,
  TitleScreenOverlay,
} from './components/TitleAndModals';
import {
  GearLevels,
  InventoryItem,
  MAX_WEAPON_UPGRADE_LEVEL,
  getGearStats,
  rescueCargoRetention,
} from './game/rules';
import { sound } from './game/sound';
import {
  Language,
  getTranslations,
  loadSavedLanguage,
  saveLanguage,
} from './game/i18n';

type AppState = 'title' | 'playing' | 'paused' | 'gameover';

const INITIAL_GEAR: GearLevels = {
  oxygenTank: 1,
  harpoonGun: 1,
  divingSuit: 1,
  cargoBox: 1,
};

const INITIAL_INVENTORY: InventoryItem[] = [
  { speciesId: 'clownfish', count: 2, stars: 3 },
  { speciesId: 'bluetang', count: 1, stars: 2 },
];

export default function App() {
  const isAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [appState, setAppState] = useState<AppState>(() => {
    const initial: AppState = isAutostart ? 'playing' : 'title';
    if (typeof document !== 'undefined') {
      document.body.dataset.state = initial;
      document.body.dataset.phase = 'dive';
    }
    return initial;
  });

  const [isEncyclopediaOpen, setIsEncyclopediaOpen] = useState<boolean>(false);
  const [isFishingMinigameOpen, setIsFishingMinigameOpen] = useState<boolean>(false);
  const [huntJumpRequest, setHuntJumpRequest] = useState<{
    speciesId: string;
    nonce: number;
  } | null>(null);
  const [diveSessionKey, setDiveSessionKey] = useState<number>(1);
  const [day, setDay] = useState<number>(1);
  const [gold, setGold] = useState<number>(180);
  const [bestGold, setBestGold] = useState<number>(180);
  const [maxDepthReached, setMaxDepthReached] = useState<number>(12);
  const [totalFishCaught, setTotalFishCaught] = useState<number>(3);
  const [gearLevels, setGearLevels] = useState<GearLevels>(INITIAL_GEAR);
  const [inventory, setInventory] = useState<InventoryItem[]>(INITIAL_INVENTORY);
  const [muted, setMuted] = useState<boolean>(false);
  const [lang, setLang] = useState<Language>(() => loadSavedLanguage());
  const [runSnapshot, setRunSnapshot] = useState<RunSummarySnapshot | null>(null);

  const syncBodyState = useCallback((nextState: AppState) => {
    if (typeof document !== 'undefined') {
      document.body.dataset.state = nextState;
    }
    setAppState(nextState);
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.body.dataset.state = appState;
      document.body.dataset.phase = isFishingMinigameOpen
        ? 'fishing_minigame'
        : isEncyclopediaOpen
        ? 'encyclopedia'
        : 'dive';
      document.documentElement.lang = lang;
      document.title = getTranslations(lang).appTitle;
    }
  }, [appState, isEncyclopediaOpen, isFishingMinigameOpen, lang]);

  const handleChangeLanguage = useCallback((nextLang: Language) => {
    setLang(nextLang);
    saveLanguage(nextLang);
  }, []);

  const handleStartFromTitle = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setIsEncyclopediaOpen(false);
    setIsFishingMinigameOpen(false);
    syncBodyState('playing');
  }, [syncBodyState]);

  const handleFullRestart = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setDay(1);
    setGold(180);
    setMaxDepthReached(12);
    setTotalFishCaught(3);
    setGearLevels(INITIAL_GEAR);
    setInventory(INITIAL_INVENTORY);
    setRunSnapshot(null);
    setIsEncyclopediaOpen(false);
    setIsFishingMinigameOpen(false);
    setDiveSessionKey((k) => k + 1);
    syncBodyState('playing');
  }, [syncBodyState]);

  const handleReturnTitle = useCallback(() => {
    setIsEncyclopediaOpen(false);
    setIsFishingMinigameOpen(false);
    setDiveSessionKey((k) => k + 1);
    syncBodyState('title');
  }, [syncBodyState]);

  const handleOpenEncyclopedia = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    sound.playPickup();
    setIsFishingMinigameOpen(false);
    setIsEncyclopediaOpen(true);
  }, []);

  const handleCloseEncyclopedia = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setIsEncyclopediaOpen(false);
  }, []);

  const handleOpenFishingMinigame = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    sound.playPickup();
    setIsEncyclopediaOpen(false);
    setIsFishingMinigameOpen(true);
  }, []);

  const handleCloseFishingMinigame = useCallback(() => {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setIsFishingMinigameOpen(false);
  }, []);

  const handleJumpToHuntSpecies = useCallback(
    (speciesId: string) => {
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
      sound.playPickup();
      setIsEncyclopediaOpen(false);
      setIsFishingMinigameOpen(false);
      syncBodyState('playing');
      setHuntJumpRequest({ speciesId, nonce: Date.now() + Math.random() });
    },
    [syncBodyState]
  );

  // Keyboard shortcuts (Title start, Mute, Pause resume)
  useEffect(() => {
    const onWindowKeyDown = (e: KeyboardEvent) => {
      if (isEncyclopediaOpen || isFishingMinigameOpen) {
        if (
          e.code === 'KeyM' &&
          !(e.target instanceof HTMLInputElement) &&
          !(e.target instanceof HTMLTextAreaElement)
        ) {
          setMuted((prev) => {
            const next = !prev;
            sound.muted = next;
            return next;
          });
        }
        return;
      }

      if (appState === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
        e.preventDefault();
        handleStartFromTitle();
      } else if (e.code === 'KeyM') {
        setMuted((prev) => {
          const next = !prev;
          sound.muted = next;
          return next;
        });
      } else if (
        appState === 'paused' &&
        (e.code === 'Escape' || e.code === 'KeyP')
      ) {
        e.preventDefault();
        syncBodyState('playing');
      }
    };
    window.addEventListener('keydown', onWindowKeyDown);
    return () => window.removeEventListener('keydown', onWindowKeyDown);
  }, [appState, isEncyclopediaOpen, isFishingMinigameOpen, handleStartFromTitle, syncBodyState]);

  const handleCatchFish = useCallback((speciesId: string, stars: 1 | 2 | 3 = 3) => {
    setTotalFishCaught((c) => c + 1);
    setInventory((prev) => {
      const exists = prev.find((item) => item.speciesId === speciesId);
      if (exists) {
        return prev.map((item) =>
          item.speciesId === speciesId
            ? {
                ...item,
                count: item.count + 1,
                stars: Math.max(item.stars ?? 2, stars) as 1 | 2 | 3,
              }
            : item
        );
      }
      return [...prev, { speciesId, count: 1, stars }];
    });
  }, []);

  const handleCollectGold = useCallback((amount: number) => {
    setGold((g) => {
      const next = g + amount;
      setBestGold((b) => Math.max(b, next));
      return next;
    });
  }, []);

  const handleUpdateMaxDepth = useCallback((depthMeters: number) => {
    setMaxDepthReached((prev) => Math.max(prev, depthMeters));
  }, []);

  const handleUpgradeWeapon = useCallback((nextLevel: number) => {
    const clamped = Math.max(1, Math.min(MAX_WEAPON_UPGRADE_LEVEL, Math.floor(nextLevel)));
    setGearLevels((prev) =>
      clamped > prev.harpoonGun ? { ...prev, harpoonGun: clamped } : prev
    );
  }, []);

  const handleCompleteFishingMinigameRun = useCallback((reward: FishingRunReward) => {
    if (reward.goldReward > 0) {
      setGold((g) => {
        const next = g + reward.goldReward;
        setBestGold((b) => Math.max(b, next));
        return next;
      });
    }
    if (reward.maxDepthMeters > 0) {
      setMaxDepthReached((prev) => Math.max(prev, reward.maxDepthMeters));
    }
    if (reward.caughtSpeciesIds.length > 0) {
      setTotalFishCaught((c) => c + reward.caughtSpeciesIds.length);
      setInventory((prev) => {
        const counts = new Map<string, InventoryItem>();
        for (const item of prev) {
          counts.set(item.speciesId, { ...item });
        }
        for (const spId of reward.caughtSpeciesIds) {
          const existing = counts.get(spId);
          if (existing) {
            existing.count += 1;
            existing.stars = Math.max(existing.stars ?? 2, 3) as 1 | 2 | 3;
          } else {
            counts.set(spId, { speciesId: spId, count: 1, stars: 3 });
          }
        }
        return Array.from(counts.values());
      });
    }
  }, []);

  const handleOxygenDepleted = useCallback(() => {
    const retained = rescueCargoRetention(inventory);
    setInventory(retained);
    setIsEncyclopediaOpen(false);
    setIsFishingMinigameOpen(false);
    setRunSnapshot({
      outcome: 'rescue',
      day,
      gold,
      bestGold: Math.max(bestGold, gold),
      maxDepthReached,
      totalFishCaught,
      discoveredSpeciesCount: inventory.filter((i) => i.count > 0).length,
    });
    syncBodyState('gameover');
  }, [inventory, day, gold, bestGold, maxDepthReached, totalFishCaught, syncBodyState]);

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      sound.muted = next;
      return next;
    });
  }, []);

  const handleTogglePause = useCallback(() => {
    if (isEncyclopediaOpen || isFishingMinigameOpen) return;
    setAppState((prev) => {
      const next = prev === 'paused' ? 'playing' : 'paused';
      if (typeof document !== 'undefined') {
        document.body.dataset.state = next;
      }
      return next;
    });
  }, [isEncyclopediaOpen, isFishingMinigameOpen]);

  const gearStats = getGearStats(gearLevels);
  const isModalOverlayOpen = isEncyclopediaOpen || isFishingMinigameOpen;
  const canvasSimState: AppState = isModalOverlayOpen && appState === 'playing' ? 'paused' : appState;

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#04111d]">
      {/* Live Exploration Simulation (Ocean / Land / Sky / Exoplanets) */}
      <OceanDiveCanvas
        key={diveSessionKey}
        appState={canvasSimState}
        day={day}
        gold={gold}
        gearStats={gearStats}
        weaponLevel={gearLevels.harpoonGun}
        inventory={inventory}
        muted={muted}
        lang={lang}
        huntJumpRequest={huntJumpRequest}
        onCatchFish={handleCatchFish}
        onCollectGold={handleCollectGold}
        onUpgradeWeapon={handleUpgradeWeapon}
        onUpdateMaxDepth={handleUpdateMaxDepth}
        onOpenEncyclopedia={handleOpenEncyclopedia}
        onOpenFishingMinigame={handleOpenFishingMinigame}
        onOxygenDepleted={handleOxygenDepleted}
        onTogglePause={handleTogglePause}
        onToggleMute={handleToggleMute}
        onChangeLanguage={handleChangeLanguage}
        onRestart={handleFullRestart}
      />

      {/* Dedicated Infinite Deep-Sea Fishing Minigame */}
      {isFishingMinigameOpen && (
        <FishingMinigameView
          lang={lang}
          onClose={handleCloseFishingMinigame}
          onCompleteRun={handleCompleteFishingMinigameRun}
        />
      )}

      {/* Illustrated Hardcover Animal Encyclopedia Book */}
      {isEncyclopediaOpen && (
        <AnimalEncyclopediaBook
          lang={lang}
          inventory={inventory}
          onClose={handleCloseEncyclopedia}
          onJumpToHuntSpecies={handleJumpToHuntSpecies}
        />
      )}

      {/* Title Screen Overlay */}
      {appState === 'title' && !isModalOverlayOpen && (
        <TitleScreenOverlay
          lang={lang}
          muted={muted}
          onToggleMute={handleToggleMute}
          onChangeLanguage={handleChangeLanguage}
          onStartGame={handleStartFromTitle}
          onOpenEncyclopedia={handleOpenEncyclopedia}
          onOpenFishingMinigame={handleOpenFishingMinigame}
          bestGold={bestGold}
        />
      )}

      {/* Pause & Rescue Modals */}
      {(appState === 'paused' || appState === 'gameover') && !isModalOverlayOpen && (
        <StatusModalOverlay
          lang={lang}
          mode={appState}
          snapshot={runSnapshot}
          onResume={() => syncBodyState('playing')}
          onRestart={handleFullRestart}
          onReturnTitle={handleReturnTitle}
        />
      )}
    </main>
  );
}
