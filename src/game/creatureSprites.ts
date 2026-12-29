/**
 * Runtime loader & Canvas2D renderer for Nano Banana 3 transparent PNG creature sprites.
 * Falls back gracefully to procedural Canvas2D rendering while loading or for unmapped species.
 */

import { FishSpecies } from './rules';

export interface CreatureSpriteConfig {
  /** Relative path under /public/assets/creatures/ */
  fileName: string;
  /** Target bounding width multiplier relative to species.radius (default ~3.15) */
  spanW?: number;
  /** Target bounding height multiplier relative to species.radius (default ~2.35) */
  spanH?: number;
  /** Vertical center offset multiplier relative to species.radius */
  offsetYRatio?: number;
}

/**
 * Manifest of species with generated Nano Banana 3 transparent PNG sprites.
 * Pilot phase: 5 representative species across reef, pelagic predator, colossal whale, deep-sea, and savanna land.
 */
export const CREATURE_SPRITE_MANIFEST: Record<string, CreatureSpriteConfig> = {
  abyssal_gulper_eel: { fileName: 'abyssal_gulper_eel.png' },
  african_elephant: { fileName: 'african_elephant.png' },
  african_lion: { fileName: 'african_lion.png', spanW: 3.0, spanH: 2.3, offsetYRatio: -0.06 },
  alien_abyss_leviathan: { fileName: 'alien_abyss_leviathan.png' },
  alien_crawler_beast: { fileName: 'alien_crawler_beast.png' },
  alien_crystal_nautilus: { fileName: 'alien_crystal_nautilus.png' },
  alien_plasma_jelly: { fileName: 'alien_plasma_jelly.png' },
  alien_sky_manta: { fileName: 'alien_sky_manta.png' },
  alien_spore_stag: { fileName: 'alien_spore_stag.png' },
  alien_void_phoenix: { fileName: 'alien_void_phoenix.png' },
  alpine_ibex: { fileName: 'alpine_ibex.png' },
  american_lobster: { fileName: 'american_lobster.png' },
  anglerfish: { fileName: 'anglerfish.png', spanW: 3.05, spanH: 2.25 },
  antarctic_leopard_seal: { fileName: 'antarctic_leopard_seal.png' },
  arctic_fox: { fileName: 'arctic_fox.png' },
  arctic_reindeer: { fileName: 'arctic_reindeer.png' },
  atlantic_salmon: { fileName: 'atlantic_salmon.png' },
  baekdusan_tiger: { fileName: 'baekdusan_tiger.png' },
  barracuda: { fileName: 'barracuda.png' },
  barreleye_ghostfish: { fileName: 'barreleye_ghostfish.png' },
  basking_shark: { fileName: 'basking_shark.png' },
  beluga_whale: { fileName: 'beluga_whale.png' },
  bigfin_reef_squid: { fileName: 'bigfin_reef_squid.png' },
  blobfish_deep: { fileName: 'blobfish_deep.png' },
  blue_glaucus_slug: { fileName: 'blue_glaucus_slug.png' },
  blue_marlin: { fileName: 'blue_marlin.png' },
  blue_ringed_octopus: { fileName: 'blue_ringed_octopus.png' },
  blue_whale: { fileName: 'blue_whale.png' },
  bluefin_tuna: { fileName: 'bluefin_tuna.png' },
  bluetang: { fileName: 'bluetang.png' },
  bottlenose_dolphin: { fileName: 'bottlenose_dolphin.png' },
  bowhead_whale: { fileName: 'bowhead_whale.png' },
  boxfish_yellow: { fileName: 'boxfish_yellow.png' },
  butterflyfish_copperband: { fileName: 'butterflyfish_copperband.png' },
  california_sea_lion: { fileName: 'california_sea_lion.png' },
  chambered_nautilus: { fileName: 'chambered_nautilus.png' },
  clownfish: { fileName: 'clownfish.png', spanW: 3.05, spanH: 2.25 },
  coelacanth: { fileName: 'coelacanth.png' },
  condor_vulture: { fileName: 'condor_vulture.png' },
  crown_sea_star: { fileName: 'crown_sea_star.png' },
  cuttlefish_reef: { fileName: 'cuttlefish_reef.png' },
  desert_ostrich: { fileName: 'desert_ostrich.png' },
  dromedary_camel: { fileName: 'dromedary_camel.png' },
  dugong_manatee: { fileName: 'dugong_manatee.png' },
  dumbo_octopus_real: { fileName: 'dumbo_octopus_real.png' },
  dunkleosteus_monster: { fileName: 'dunkleosteus_monster.png' },
  east_sea_pollock: { fileName: 'east_sea_pollock.png' },
  egyptian_cobra: { fileName: 'egyptian_cobra.png' },
  elephant_seal: { fileName: 'elephant_seal.png' },
  emperor_angelfish: { fileName: 'emperor_angelfish.png' },
  emperor_penguin: { fileName: 'emperor_penguin.png' },
  emperor_scorpion: { fileName: 'emperor_scorpion.png' },
  false_killer_whale: { fileName: 'false_killer_whale.png' },
  fangtooth_viperfish: { fileName: 'fangtooth_viperfish.png' },
  fennec_fox: { fileName: 'fennec_fox.png' },
  flounder_halibut: { fileName: 'flounder_halibut.png' },
  flying_fish: { fileName: 'flying_fish.png' },
  frilled_shark: { fileName: 'frilled_shark.png' },
  frogfish_angler: { fileName: 'frogfish_angler.png' },
  garden_eel: { fileName: 'garden_eel.png' },
  giant_clam_meat: { fileName: 'giant_clam_meat.png' },
  giant_oarfish: { fileName: 'giant_oarfish.png' },
  giant_octopus: { fileName: 'giant_octopus.png' },
  giant_squid: { fileName: 'giant_squid.png' },
  goblin_shark: { fileName: 'goblin_shark.png' },
  golden_eagle: { fileName: 'golden_eagle.png' },
  golden_goldfish: { fileName: 'golden_goldfish.png' },
  golden_sea_urchin: { fileName: 'golden_sea_urchin.png' },
  golden_seahorse: { fileName: 'golden_seahorse.png' },
  gray_whale: { fileName: 'gray_whale.png' },
  great_white_shark: { fileName: 'great_white_shark.png', spanW: 3.25, spanH: 2.2 },
  greater_flamingo: { fileName: 'greater_flamingo.png' },
  hallasan_boar: { fileName: 'hallasan_boar.png' },
  hammerhead_shark: { fileName: 'hammerhead_shark.png' },
  harbor_seal: { fileName: 'harbor_seal.png' },
  horseshoe_crab: { fileName: 'horseshoe_crab.png' },
  humpback_whale: { fileName: 'humpback_whale.png', spanW: 3.2, spanH: 2.25 },
  japanese_spider_crab: { fileName: 'japanese_spider_crab.png' },
  kraken_octopus_monster: { fileName: 'kraken_octopus_monster.png' },
  leafy_seadragon: { fileName: 'leafy_seadragon.png' },
  leopard_shark: { fileName: 'leopard_shark.png' },
  lionfish: { fileName: 'lionfish.png' },
  mako_shark: { fileName: 'mako_shark.png' },
  man_o_war_jelly: { fileName: 'man_o_war_jelly.png' },
  mandarinfish: { fileName: 'mandarinfish.png' },
  manta_ray: { fileName: 'manta_ray.png' },
  mantis_shrimp: { fileName: 'mantis_shrimp.png' },
  marine_iguana: { fileName: 'marine_iguana.png' },
  mars_alien: { fileName: 'mars_alien.png' },
  megalodon: { fileName: 'megalodon.png' },
  megamouth_shark: { fileName: 'megamouth_shark.png' },
  miami_sailfish: { fileName: 'miami_sailfish.png' },
  minke_whale: { fileName: 'minke_whale.png' },
  moon_jellyfish_real: { fileName: 'moon_jellyfish_real.png' },
  moorish_idol: { fileName: 'moorish_idol.png' },
  moray_eel: { fileName: 'moray_eel.png' },
  mosasaurus: { fileName: 'mosasaurus.png' },
  napoleon_wrasse: { fileName: 'napoleon_wrasse.png' },
  narwhal_whale: { fileName: 'narwhal_whale.png' },
  oceanic_whitetip_shark: { fileName: 'oceanic_whitetip_shark.png' },
  orca_whale: { fileName: 'orca_whale.png' },
  parrotfish_rainbow: { fileName: 'parrotfish_rainbow.png' },
  pelican_sky: { fileName: 'pelican_sky.png' },
  peregrine_falcon: { fileName: 'peregrine_falcon.png' },
  polar_bear: { fileName: 'polar_bear.png' },
  porcupinefish_spiny: { fileName: 'porcupinefish_spiny.png' },
  pufferfish: { fileName: 'pufferfish.png' },
  pygmy_seahorse: { fileName: 'pygmy_seahorse.png' },
  rainbow_fish: { fileName: 'rainbow_fish.png' },
  red_king_crab: { fileName: 'red_king_crab.png' },
  red_snapper: { fileName: 'red_snapper.png' },
  reef_shark: { fileName: 'reef_shark.png' },
  reef_squid: { fileName: 'reef_squid.png' },
  regal_triggerfish: { fileName: 'regal_triggerfish.png' },
  reticulated_giraffe: { fileName: 'reticulated_giraffe.png' },
  ribbon_eel: { fileName: 'ribbon_eel.png' },
  savanna_zebra: { fileName: 'savanna_zebra.png' },
  sawshark: { fileName: 'sawshark.png' },
  scimitar_oryx: { fileName: 'scimitar_oryx.png' },
  sea_angel_clione: { fileName: 'sea_angel_clione.png' },
  sea_bunny_slug: { fileName: 'sea_bunny_slug.png' },
  sea_otter: { fileName: 'sea_otter.png' },
  sea_turtle: { fileName: 'sea_turtle.png' },
  sea_urchin_jelly: { fileName: 'sea_urchin_jelly.png' },
  sperm_whale: { fileName: 'sperm_whale.png' },
  spinner_dolphin: { fileName: 'spinner_dolphin.png' },
  spotted_cheetah: { fileName: 'spotted_cheetah.png' },
  spotted_eagle_ray: { fileName: 'spotted_eagle_ray.png' },
  stingray: { fileName: 'stingray.png' },
  stonefish_reef: { fileName: 'stonefish_reef.png' },
  sunfish_mola: { fileName: 'sunfish_mola.png' },
  swordfish: { fileName: 'swordfish.png' },
  thresher_long_shark: { fileName: 'thresher_long_shark.png' },
  tiger_shark: { fileName: 'tiger_shark.png' },
  torpedo_electric_ray: { fileName: 'torpedo_electric_ray.png' },
  trumpetfish_reef: { fileName: 'trumpetfish_reef.png' },
  vampire_phantom_squid: { fileName: 'vampire_phantom_squid.png' },
  volcanic_hydra_fish: { fileName: 'volcanic_hydra_fish.png' },
  walrus_arctic: { fileName: 'walrus_arctic.png' },
  wandering_albatross: { fileName: 'wandering_albatross.png' },
  whale_shark: { fileName: 'whale_shark.png' },
  white_rhino: { fileName: 'white_rhino.png' },
  yellowfin_tuna: { fileName: 'yellowfin_tuna.png' },
  yellowtail_amberjack: { fileName: 'yellowtail_amberjack.png' },
};

interface CachedSpriteEntry {
  img: HTMLImageElement;
  status: 'loading' | 'loaded' | 'error';
  flashCanvas?: HTMLCanvasElement | null;
  listeners: Set<() => void>;
}

const spriteCache = new Map<string, CachedSpriteEntry>();

function getOrStartSpriteEntry(speciesId: string): CachedSpriteEntry | null {
  if (typeof window === 'undefined' || typeof Image === 'undefined') {
    return null;
  }
  const spec = CREATURE_SPRITE_MANIFEST[speciesId];
  if (!spec) {
    return null;
  }

  let entry = spriteCache.get(speciesId);
  if (entry) {
    return entry;
  }

  const img = new Image();
  img.decoding = 'async';
  entry = {
    img,
    status: 'loading',
    flashCanvas: undefined,
    listeners: new Set(),
  };
  spriteCache.set(speciesId, entry);

  img.onload = () => {
    entry!.status = img.naturalWidth > 0 ? 'loaded' : 'error';
    const cbs = Array.from(entry!.listeners);
    entry!.listeners.clear();
    for (const cb of cbs) {
      try {
        cb();
      } catch {
        // Ignore subscriber cleanup races
      }
    }
  };
  img.onerror = () => {
    entry!.status = 'error';
    entry!.listeners.clear();
  };
  img.src = `/assets/creatures/${spec.fileName}?v=2`;

  return entry;
}

function getWhiteFlashCanvas(entry: CachedSpriteEntry): HTMLCanvasElement | null {
  if (entry.flashCanvas !== undefined) {
    return entry.flashCanvas;
  }
  if (typeof document === 'undefined' || entry.status !== 'loaded') {
    return null;
  }
  try {
    const w = entry.img.naturalWidth;
    const h = entry.img.naturalHeight;
    if (!w || !h) {
      entry.flashCanvas = null;
      return null;
    }
    const offscreen = document.createElement('canvas');
    offscreen.width = w;
    offscreen.height = h;
    const octx = offscreen.getContext('2d');
    if (!octx) {
      entry.flashCanvas = null;
      return null;
    }
    octx.drawImage(entry.img, 0, 0, w, h);
    octx.globalCompositeOperation = 'source-atop';
    octx.fillStyle = '#ffffff';
    octx.fillRect(0, 0, w, h);
    entry.flashCanvas = offscreen;
    return offscreen;
  } catch {
    entry.flashCanvas = null;
    return null;
  }
}

const PRIORITY_PRELOAD_IDS = [
  'clownfish',
  'bluetang',
  'rainbow_fish',
  'golden_goldfish',
  'pufferfish',
  'reef_squid',
  'stingray',
  'yellowfin_tuna',
  'sea_turtle',
  'sea_urchin_jelly',
  'lionfish',
  'great_white_shark',
  'humpback_whale',
  'minke_whale',
  'anglerfish',
  'leafy_seadragon',
  'sea_angel_clione',
  'moon_jellyfish_real',
];

/**
 * Preloads priority creature sprite PNGs into browser image cache without flooding HTTP connections.
 * Remaining species load automatically on-demand when drawn.
 */
export function preloadCreatureSprites(speciesIds?: string[]): void {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return;
  const targets = speciesIds ?? PRIORITY_PRELOAD_IDS;
  for (const id of targets) {
    getOrStartSpriteEntry(id);
  }
}

/**
 * Subscribes a one-shot callback for when a species PNG sprite finishes loading.
 * Useful for static Canvas2D specimen cards that render once on mount.
 */
export function subscribeCreatureSpriteLoad(speciesId: string, onLoad: () => void): () => void {
  const entry = getOrStartSpriteEntry(speciesId);
  if (!entry || entry.status !== 'loading') {
    return () => {};
  }
  entry.listeners.add(onLoad);
  return () => {
    entry.listeners.delete(onLoad);
  };
}

/**
 * Draws the Nano Banana 3 transparent PNG sprite for `species` centered at (0, 0) facing right (+X).
 * Returns true if the PNG sprite was loaded and drawn; returns false if unavailable/loading so
 * the caller can fall back to procedural Canvas2D rendering.
 */
export function drawCreatureSpriteImage(
  ctx: CanvasRenderingContext2D,
  species: FishSpecies,
  phaseOffset: number,
  isFlashing: boolean,
  aiState: 'patrol' | 'windup' | 'attack' | 'cooldown' = 'patrol'
): boolean {
  const spec = CREATURE_SPRITE_MANIFEST[species.id];
  if (!spec) return false;

  const entry = getOrStartSpriteEntry(species.id);
  if (!entry || entry.status !== 'loaded' || !entry.img.naturalWidth || !entry.img.naturalHeight) {
    return false;
  }

  const r = species.radius;
  const boxW = r * (spec.spanW ?? 3.15);
  const boxH = r * (spec.spanH ?? 2.35);
  const natW = entry.img.naturalWidth;
  const natH = entry.img.naturalHeight;
  const fitScale = Math.min(boxW / natW, boxH / natH);
  const drawW = natW * fitScale;
  const drawH = natH * fitScale;
  const offsetY = r * (spec.offsetYRatio ?? 0);

  // Subtle alive swimming / breathing oscillation
  const swimTilt = Math.sin(phaseOffset * 2.15) * 0.032;
  const breatheX = 1 + Math.sin(phaseOffset * 3.05) * 0.018;
  const breatheY = 1 - Math.sin(phaseOffset * 3.05) * 0.018;

  ctx.save();
  ctx.translate(0, offsetY);
  ctx.rotate(swimTilt);
  ctx.scale(breatheX, breatheY);
  ctx.drawImage(entry.img, -drawW * 0.5, -drawH * 0.5, drawW, drawH);

  if (isFlashing) {
    const flash = getWhiteFlashCanvas(entry);
    if (flash) {
      ctx.save();
      ctx.globalAlpha = aiState === 'windup' ? 0.62 : 0.86;
      ctx.drawImage(flash, -drawW * 0.5, -drawH * 0.5, drawW, drawH);
      ctx.restore();
    }
  }

  ctx.restore();
  return true;
}
