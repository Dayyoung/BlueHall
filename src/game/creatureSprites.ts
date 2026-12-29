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
  abyssal_gulper_eel: { fileName: 'abyssal_gulper_eel.webp' },
  african_elephant: { fileName: 'african_elephant.webp' },
  african_lion: { fileName: 'african_lion.webp', spanW: 3.0, spanH: 2.3, offsetYRatio: -0.06 },
  alien_abyss_leviathan: { fileName: 'alien_abyss_leviathan.webp' },
  alien_crawler_beast: { fileName: 'alien_crawler_beast.webp' },
  alien_crystal_nautilus: { fileName: 'alien_crystal_nautilus.webp' },
  alien_plasma_jelly: { fileName: 'alien_plasma_jelly.webp' },
  alien_sky_manta: { fileName: 'alien_sky_manta.webp' },
  alien_spore_stag: { fileName: 'alien_spore_stag.webp' },
  alien_void_phoenix: { fileName: 'alien_void_phoenix.webp' },
  alpine_ibex: { fileName: 'alpine_ibex.webp' },
  american_lobster: { fileName: 'american_lobster.webp' },
  anglerfish: { fileName: 'anglerfish.webp', spanW: 3.05, spanH: 2.25 },
  antarctic_leopard_seal: { fileName: 'antarctic_leopard_seal.webp' },
  arctic_fox: { fileName: 'arctic_fox.webp' },
  arctic_reindeer: { fileName: 'arctic_reindeer.webp' },
  atlantic_salmon: { fileName: 'atlantic_salmon.webp' },
  baekdusan_tiger: { fileName: 'baekdusan_tiger.webp' },
  barracuda: { fileName: 'barracuda.webp' },
  barreleye_ghostfish: { fileName: 'barreleye_ghostfish.webp' },
  basking_shark: { fileName: 'basking_shark.webp' },
  beluga_whale: { fileName: 'beluga_whale.webp' },
  bigfin_reef_squid: { fileName: 'bigfin_reef_squid.webp' },
  blobfish_deep: { fileName: 'blobfish_deep.webp' },
  blue_glaucus_slug: { fileName: 'blue_glaucus_slug.webp' },
  blue_marlin: { fileName: 'blue_marlin.webp' },
  blue_ringed_octopus: { fileName: 'blue_ringed_octopus.webp' },
  blue_whale: { fileName: 'blue_whale.webp' },
  bluefin_tuna: { fileName: 'bluefin_tuna.webp' },
  bluetang: { fileName: 'bluetang.webp' },
  bottlenose_dolphin: { fileName: 'bottlenose_dolphin.webp' },
  bowhead_whale: { fileName: 'bowhead_whale.webp' },
  boxfish_yellow: { fileName: 'boxfish_yellow.webp' },
  butterflyfish_copperband: { fileName: 'butterflyfish_copperband.webp' },
  california_sea_lion: { fileName: 'california_sea_lion.webp' },
  chambered_nautilus: { fileName: 'chambered_nautilus.webp' },
  clownfish: { fileName: 'clownfish.webp', spanW: 3.05, spanH: 2.25 },
  coelacanth: { fileName: 'coelacanth.webp' },
  condor_vulture: { fileName: 'condor_vulture.webp' },
  crown_sea_star: { fileName: 'crown_sea_star.webp' },
  cuttlefish_reef: { fileName: 'cuttlefish_reef.webp' },
  desert_ostrich: { fileName: 'desert_ostrich.webp' },
  dromedary_camel: { fileName: 'dromedary_camel.webp' },
  dugong_manatee: { fileName: 'dugong_manatee.webp' },
  dumbo_octopus_real: { fileName: 'dumbo_octopus_real.webp' },
  dunkleosteus_monster: { fileName: 'dunkleosteus_monster.webp' },
  east_sea_pollock: { fileName: 'east_sea_pollock.webp' },
  egyptian_cobra: { fileName: 'egyptian_cobra.webp' },
  elephant_seal: { fileName: 'elephant_seal.webp' },
  emperor_angelfish: { fileName: 'emperor_angelfish.webp' },
  emperor_penguin: { fileName: 'emperor_penguin.webp' },
  emperor_scorpion: { fileName: 'emperor_scorpion.webp' },
  false_killer_whale: { fileName: 'false_killer_whale.webp' },
  fangtooth_viperfish: { fileName: 'fangtooth_viperfish.webp' },
  fennec_fox: { fileName: 'fennec_fox.webp' },
  flounder_halibut: { fileName: 'flounder_halibut.webp' },
  flying_fish: { fileName: 'flying_fish.webp' },
  frilled_shark: { fileName: 'frilled_shark.webp' },
  frogfish_angler: { fileName: 'frogfish_angler.webp' },
  garden_eel: { fileName: 'garden_eel.webp' },
  giant_clam_meat: { fileName: 'giant_clam_meat.webp' },
  giant_oarfish: { fileName: 'giant_oarfish.webp' },
  giant_octopus: { fileName: 'giant_octopus.webp' },
  giant_squid: { fileName: 'giant_squid.webp' },
  goblin_shark: { fileName: 'goblin_shark.webp' },
  golden_eagle: { fileName: 'golden_eagle.webp' },
  golden_goldfish: { fileName: 'golden_goldfish.webp' },
  golden_sea_urchin: { fileName: 'golden_sea_urchin.webp' },
  golden_seahorse: { fileName: 'golden_seahorse.webp' },
  gray_whale: { fileName: 'gray_whale.webp' },
  great_white_shark: { fileName: 'great_white_shark.webp', spanW: 3.25, spanH: 2.2 },
  greater_flamingo: { fileName: 'greater_flamingo.webp' },
  hallasan_boar: { fileName: 'hallasan_boar.webp' },
  hammerhead_shark: { fileName: 'hammerhead_shark.webp' },
  harbor_seal: { fileName: 'harbor_seal.webp' },
  horseshoe_crab: { fileName: 'horseshoe_crab.webp' },
  humpback_whale: { fileName: 'humpback_whale.webp', spanW: 3.2, spanH: 2.25 },
  japanese_spider_crab: { fileName: 'japanese_spider_crab.webp' },
  kraken_octopus_monster: { fileName: 'kraken_octopus_monster.webp' },
  leafy_seadragon: { fileName: 'leafy_seadragon.webp' },
  leopard_shark: { fileName: 'leopard_shark.webp' },
  lionfish: { fileName: 'lionfish.webp' },
  mako_shark: { fileName: 'mako_shark.webp' },
  man_o_war_jelly: { fileName: 'man_o_war_jelly.webp' },
  mandarinfish: { fileName: 'mandarinfish.webp' },
  manta_ray: { fileName: 'manta_ray.webp' },
  mantis_shrimp: { fileName: 'mantis_shrimp.webp' },
  marine_iguana: { fileName: 'marine_iguana.webp' },
  mars_alien: { fileName: 'mars_alien.webp' },
  megalodon: { fileName: 'megalodon.webp' },
  megamouth_shark: { fileName: 'megamouth_shark.webp' },
  miami_sailfish: { fileName: 'miami_sailfish.webp' },
  minke_whale: { fileName: 'minke_whale.webp' },
  moon_jellyfish_real: { fileName: 'moon_jellyfish_real.webp' },
  moorish_idol: { fileName: 'moorish_idol.webp' },
  moray_eel: { fileName: 'moray_eel.webp' },
  mosasaurus: { fileName: 'mosasaurus.webp' },
  napoleon_wrasse: { fileName: 'napoleon_wrasse.webp' },
  narwhal_whale: { fileName: 'narwhal_whale.webp' },
  oceanic_whitetip_shark: { fileName: 'oceanic_whitetip_shark.webp' },
  orca_whale: { fileName: 'orca_whale.webp' },
  parrotfish_rainbow: { fileName: 'parrotfish_rainbow.webp' },
  pelican_sky: { fileName: 'pelican_sky.webp' },
  peregrine_falcon: { fileName: 'peregrine_falcon.webp' },
  polar_bear: { fileName: 'polar_bear.webp' },
  porcupinefish_spiny: { fileName: 'porcupinefish_spiny.webp' },
  pufferfish: { fileName: 'pufferfish.webp' },
  pygmy_seahorse: { fileName: 'pygmy_seahorse.webp' },
  rainbow_fish: { fileName: 'rainbow_fish.webp' },
  red_king_crab: { fileName: 'red_king_crab.webp' },
  red_snapper: { fileName: 'red_snapper.webp' },
  reef_shark: { fileName: 'reef_shark.webp' },
  reef_squid: { fileName: 'reef_squid.webp' },
  regal_triggerfish: { fileName: 'regal_triggerfish.webp' },
  reticulated_giraffe: { fileName: 'reticulated_giraffe.webp' },
  ribbon_eel: { fileName: 'ribbon_eel.webp' },
  savanna_zebra: { fileName: 'savanna_zebra.webp' },
  sawshark: { fileName: 'sawshark.webp' },
  scimitar_oryx: { fileName: 'scimitar_oryx.webp' },
  sea_angel_clione: { fileName: 'sea_angel_clione.webp' },
  sea_bunny_slug: { fileName: 'sea_bunny_slug.webp' },
  sea_otter: { fileName: 'sea_otter.webp' },
  sea_turtle: { fileName: 'sea_turtle.webp' },
  sea_urchin_jelly: { fileName: 'sea_urchin_jelly.webp' },
  sperm_whale: { fileName: 'sperm_whale.webp' },
  spinner_dolphin: { fileName: 'spinner_dolphin.webp' },
  spotted_cheetah: { fileName: 'spotted_cheetah.webp' },
  spotted_eagle_ray: { fileName: 'spotted_eagle_ray.webp' },
  stingray: { fileName: 'stingray.webp' },
  stonefish_reef: { fileName: 'stonefish_reef.webp' },
  sunfish_mola: { fileName: 'sunfish_mola.webp' },
  swordfish: { fileName: 'swordfish.webp' },
  thresher_long_shark: { fileName: 'thresher_long_shark.webp' },
  tiger_shark: { fileName: 'tiger_shark.webp' },
  torpedo_electric_ray: { fileName: 'torpedo_electric_ray.webp' },
  trumpetfish_reef: { fileName: 'trumpetfish_reef.webp' },
  vampire_phantom_squid: { fileName: 'vampire_phantom_squid.webp' },
  volcanic_hydra_fish: { fileName: 'volcanic_hydra_fish.webp' },
  walrus_arctic: { fileName: 'walrus_arctic.webp' },
  wandering_albatross: { fileName: 'wandering_albatross.webp' },
  whale_shark: { fileName: 'whale_shark.webp' },
  white_rhino: { fileName: 'white_rhino.webp' },
  yellowfin_tuna: { fileName: 'yellowfin_tuna.webp' },
  yellowtail_amberjack: { fileName: 'yellowtail_amberjack.webp' },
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
  const baseUrl = ((import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/').replace(/\/?$/, '/');
  img.src = `${baseUrl}assets/creatures/${spec.fileName}?v=3`;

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
