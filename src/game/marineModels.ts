/**
 * Studio-Grade Volumetric 2.5D Canvas2D Marine Creature Modeling Engine.
 *
 * Replaces flat single-color silhouettes with multi-stop cylindrical body shading,
 * countershading, wet top-lit specular sheen, translucent rayed fins, anatomical
 * gill slits / opercula / ventral throat pleats / overlapping scales, glossy
 * multi-layered marine eyes with dual catchlights, and articulated swimming motion.
 *
 * Covers ALL 34 newly added real-world marine species across every major marine
 * taxonomic group PLUS volumetric remodels of the 31 most prominent existing ocean
 * species (whales, sharks, rays, tunas, turtles, cephalopods, polar & reef icons).
 */

import { FishSpecies } from './rules';
import {
  EXTRA_REAL_MARINE_SPECIES_IDS,
  drawExtendedRealMarineModel,
} from './marineModelsExtended';

export { EXTRA_REAL_MARINE_SPECIES_IDS };

export const NEW_REAL_MARINE_SPECIES_IDS = [
  // Reef & Coral Fish (6)
  'moorish_idol',
  'mandarinfish',
  'emperor_angelfish',
  'parrotfish_rainbow',
  'boxfish_yellow',
  'moray_eel',
  // Coastal, Pelagic & Benthic Fish (6)
  'atlantic_salmon',
  'yellowtail_amberjack',
  'flounder_halibut',
  'red_snapper',
  'stonefish_reef',
  'garden_eel',
  // Sharks & Rays (5)
  'tiger_shark',
  'basking_shark',
  'leopard_shark',
  'spotted_eagle_ray',
  'torpedo_electric_ray',
  // Cephalopods, Crustaceans, Chelicerates, Echinoderms, Cnidarians & Pelagic Mollusks (9)
  'cuttlefish_reef',
  'chambered_nautilus',
  'blue_ringed_octopus',
  'american_lobster',
  'mantis_shrimp',
  'horseshoe_crab',
  'crown_sea_star',
  'blue_glaucus_slug',
  'moon_jellyfish_real',
  // Marine Mammals & Reptiles (6)
  'sea_otter',
  'walrus_arctic',
  'dugong_manatee',
  'bottlenose_dolphin',
  'harbor_seal',
  'marine_iguana',
  // Real Deep-Sea Icons (2)
  'anglerfish',
  'blobfish_deep',
] as const;

export const REMODELED_EXISTING_MARINE_IDS = [
  // Whales (9)
  'blue_whale',
  'minke_whale',
  'humpback_whale',
  'sperm_whale',
  'orca_whale',
  'beluga_whale',
  'narwhal_whale',
  'gray_whale',
  'bowhead_whale',
  // Classic Sharks & Rays (7)
  'great_white_shark',
  'megalodon',
  'hammerhead_shark',
  'whale_shark',
  'reef_shark',
  'stingray',
  'manta_ray',
  // Pelagic, Reef & Iconic Sea Life (15)
  'clownfish',
  'bluetang',
  'yellowfin_tuna',
  'bluefin_tuna',
  'barracuda',
  'sunfish_mola',
  'sea_turtle',
  'giant_squid',
  'giant_octopus',
  'emperor_penguin',
  'spinner_dolphin',
  'leafy_seadragon',
  'sea_angel_clione',
  'barreleye_ghostfish',
  'vampire_phantom_squid',
] as const;

export const UPGRADED_MARINE_MODEL_IDS: ReadonlySet<string> = new Set<string>([
  ...NEW_REAL_MARINE_SPECIES_IDS,
  ...EXTRA_REAL_MARINE_SPECIES_IDS,
  ...REMODELED_EXISTING_MARINE_IDS,
]);

// ============================================================================
// VOLUMETRIC SHADING & ANATOMY PRIMITIVES
// ============================================================================

function makeBodyGrad(
  ctx: CanvasRenderingContext2D,
  topY: number,
  botY: number,
  dorsal: string,
  mid: string,
  belly: string,
  isFlashing: boolean,
  rimBounce = 'rgba(186, 230, 253, 0.35)'
): CanvasGradient | string {
  if (isFlashing) return '#ffffff';
  const g = ctx.createLinearGradient(0, topY, 0, botY);
  g.addColorStop(0, dorsal);
  g.addColorStop(0.28, mid);
  g.addColorStop(0.72, belly);
  g.addColorStop(1, rimBounce);
  return g;
}

function makeRichBodyGrad(
  ctx: CanvasRenderingContext2D,
  topY: number,
  botY: number,
  stops: Array<[number, string]>,
  isFlashing: boolean
): CanvasGradient | string {
  if (isFlashing) return '#ffffff';
  const g = ctx.createLinearGradient(0, topY, 0, botY);
  for (const [offset, color] of stops) {
    g.addColorStop(offset, color);
  }
  return g;
}

function drawWetSpecularSheen(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rot = -0.08,
  alpha = 0.28
): void {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  const g = ctx.createLinearGradient(0, -ry, 0, ry);
  g.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
  g.addColorStop(0.55, `rgba(224, 242, 254, ${alpha * 0.4})`);
  g.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, Math.max(1, rx), Math.max(1, ry), 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRayedFin(
  ctx: CanvasRenderingContext2D,
  pathFn: () => void,
  baseColor: string,
  tipColor: string,
  gradX0: number,
  gradY0: number,
  gradX1: number,
  gradY1: number,
  rayOriginX: number,
  rayOriginY: number,
  rayTips: Array<[number, number]>,
  isFlashing: boolean,
  strokeColor = 'rgba(15, 23, 42, 0.72)',
  lineWidth = 1.4
): void {
  ctx.save();
  if (isFlashing) {
    ctx.fillStyle = '#ffffff';
  } else {
    const g = ctx.createLinearGradient(gradX0, gradY0, gradX1, gradY1);
    g.addColorStop(0, baseColor);
    g.addColorStop(1, tipColor);
    ctx.fillStyle = g;
  }
  pathFn();
  ctx.fill();

  if (!isFlashing && rayTips.length > 0) {
    ctx.save();
    pathFn();
    ctx.clip();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
    ctx.lineWidth = Math.max(0.75, lineWidth * 0.55);
    ctx.beginPath();
    for (const [tx, ty] of rayTips) {
      ctx.moveTo(rayOriginX, rayOriginY);
      ctx.lineTo(tx, ty);
    }
    ctx.stroke();
    ctx.restore();
  }

  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = lineWidth;
  pathFn();
  ctx.stroke();
  ctx.restore();
}

function drawGlossyMarineEye(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  irisColor = '#facc15',
  isAngry = false,
  pupilColor = '#020617'
): void {
  const rad = Math.max(1.8, radius);
  ctx.save();
  // Soft recessed eye socket shadow
  ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
  ctx.beginPath();
  ctx.arc(x, y + rad * 0.08, rad * 1.28, 0, Math.PI * 2);
  ctx.fill();

  // Sclera / iris radial gradient
  const ig = ctx.createRadialGradient(x - rad * 0.25, y - rad * 0.25, rad * 0.1, x, y, rad);
  ig.addColorStop(0, '#ffffff');
  ig.addColorStop(0.45, irisColor);
  ig.addColorStop(1, '#0f172a');
  ctx.fillStyle = ig;
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.fill();

  // Crisp pupil
  ctx.fillStyle = pupilColor;
  ctx.beginPath();
  ctx.arc(x + rad * 0.12, y, rad * 0.56, 0, Math.PI * 2);
  ctx.fill();

  // Dual wet specular catchlights
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - rad * 0.22, y - rad * 0.28, Math.max(0.8, rad * 0.28), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(224, 242, 254, 0.75)';
  ctx.beginPath();
  ctx.arc(x + rad * 0.24, y + rad * 0.24, Math.max(0.5, rad * 0.13), 0, Math.PI * 2);
  ctx.fill();

  if (isAngry) {
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = Math.max(1.2, rad * 0.32);
    ctx.beginPath();
    ctx.moveTo(x - rad * 1.1, y - rad * 1.05);
    ctx.lineTo(x + rad * 0.95, y - rad * 0.35);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGillSlits(
  ctx: CanvasRenderingContext2D,
  startX: number,
  y: number,
  height: number,
  count: number,
  spacing: number,
  color = 'rgba(15, 23, 42, 0.55)'
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.1, height * 0.11);
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const gx = startX - i * spacing;
    const h = height * (1 - i * 0.08);
    ctx.beginPath();
    ctx.moveTo(gx, y - h * 0.5);
    ctx.quadraticCurveTo(gx - h * 0.18, y, gx, y + h * 0.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawOperculumArc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  h: number,
  color = 'rgba(15, 23, 42, 0.45)'
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(1.1, h * 0.08);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + h * 0.15, y - h * 0.5);
  ctx.quadraticCurveTo(x - h * 0.28, y, x + h * 0.12, y + h * 0.48);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
  ctx.lineWidth = Math.max(0.8, h * 0.045);
  ctx.beginPath();
  ctx.moveTo(x + h * 0.22, y - h * 0.46);
  ctx.quadraticCurveTo(x - h * 0.18, y, x + h * 0.19, y + h * 0.44);
  ctx.stroke();
  ctx.restore();
}

function drawScaleMesh(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  stroke = 'rgba(255, 255, 255, 0.22)',
  step = 6.5
): void {
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 0.85;
  const cols = Math.max(3, Math.floor((rx * 1.7) / step));
  const rows = Math.max(2, Math.floor((ry * 1.5) / (step * 0.82)));
  const startX = cx - rx * 0.78;
  const startY = cy - ry * 0.62;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const sx = startX + col * step + (row % 2) * (step * 0.5);
      const sy = startY + row * (step * 0.8);
      ctx.beginPath();
      ctx.arc(sx, sy, step * 0.45, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawVentralPleats(
  ctx: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  yTop: number,
  yBot: number,
  lines: number,
  color = 'rgba(15, 23, 42, 0.34)'
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.9, (yBot - yTop) * 0.08);
  for (let i = 0; i < lines; i++) {
    const t = i / Math.max(1, lines - 1);
    const y = yTop + (yBot - yTop) * t;
    ctx.beginPath();
    ctx.moveTo(x0, y - (1 - t) * 2);
    ctx.quadraticCurveTo((x0 + x1) * 0.5, y + 2.5, x1, y - 1.5);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLateralLine(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  cx: number,
  cy: number,
  x1: number,
  y1: number,
  color = 'rgba(255, 255, 255, 0.32)'
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.05;
  ctx.setLineDash([2.5, 2.2]);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
  ctx.restore();
}

// ============================================================================
// REUSABLE STREAMLINED SHARK, WHALE & PELAGIC ARCHETYPES
// ============================================================================

interface WhaleModelConfig {
  dorsal: string;
  mid: string;
  belly: string;
  flukeColor: string;
  eyeIris: string;
  hasPleats?: boolean;
  squareHead?: boolean;
  longPectoral?: boolean;
  orcaPatches?: boolean;
  belugaMelon?: boolean;
  narwhalTusk?: boolean;
  grayBarnacles?: boolean;
  bowheadChin?: boolean;
  minkeBand?: boolean;
}

function drawVolumetricWhale(
  ctx: CanvasRenderingContext2D,
  r: number,
  wag: number,
  finFlutter: number,
  isFlashing: boolean,
  isAngry: boolean,
  cfg: WhaleModelConfig
): void {
  ctx.save();
  const bodyLen = r * 1.42;
  const bodyH = r * 0.44;
  const tailY = wag * (r * 0.045);

  // 1. Sculpted Tail Fluke (horizontal crescent fluke with depth shading)
  ctx.save();
  ctx.fillStyle = isFlashing
    ? '#ffffff'
    : makeRichBodyGrad(
        ctx,
        -r * 0.48 + tailY,
        r * 0.48 + tailY,
        [
          [0, cfg.dorsal],
          [0.5, cfg.flukeColor],
          [1, cfg.dorsal],
        ],
        false
      );
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.72)';
  ctx.lineWidth = Math.max(1.6, r * 0.022);
  ctx.beginPath();
  ctx.moveTo(-bodyLen * 0.78, tailY * 0.35);
  ctx.quadraticCurveTo(-bodyLen * 1.12, -r * 0.44 + tailY, -bodyLen * 1.24, -r * 0.36 + tailY);
  ctx.quadraticCurveTo(-bodyLen * 1.06, tailY * 0.75, -bodyLen * 0.98, tailY * 0.85);
  ctx.quadraticCurveTo(-bodyLen * 1.06, tailY * 0.95, -bodyLen * 1.24, r * 0.38 + tailY);
  ctx.quadraticCurveTo(-bodyLen * 1.12, r * 0.44 + tailY, -bodyLen * 0.78, r * 0.08 + tailY * 0.35);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. Dorsal Fin (species-specific: towering orca dorsal vs small ridge on blue/bowhead)
  if (!cfg.belugaMelon && !cfg.narwhalTusk && !cfg.bowheadChin) {
    const dorsalH = cfg.orcaPatches ? r * 0.66 : cfg.squareHead ? r * 0.14 : r * 0.24;
    const dorsalX = cfg.orcaPatches ? -r * 0.08 : -r * 0.56;
    ctx.fillStyle = isFlashing ? '#ffffff' : cfg.dorsal;
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.72)';
    ctx.lineWidth = Math.max(1.5, r * 0.022);
    ctx.beginPath();
    ctx.moveTo(dorsalX + r * 0.24, -bodyH * 0.76);
    ctx.quadraticCurveTo(
      dorsalX + r * 0.04,
      -bodyH * 0.82 - dorsalH,
      dorsalX - r * 0.22,
      -bodyH * 0.76 - dorsalH * 0.85
    );
    ctx.quadraticCurveTo(dorsalX - r * 0.14, -bodyH * 0.75, dorsalX - r * 0.26, -bodyH * 0.64);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // 3. Main Volumetric Whale Hull
  const hullPath = () => {
    ctx.beginPath();
    if (cfg.squareHead) {
      // Sperm whale iconic massive rectangular spermaceti brow
      ctx.moveTo(bodyLen * 0.96, -bodyH * 0.62);
      ctx.quadraticCurveTo(bodyLen * 1.04, -bodyH * 0.1, bodyLen * 0.94, bodyH * 0.44);
      ctx.lineTo(bodyLen * 0.44, bodyH * 0.5);
      ctx.quadraticCurveTo(bodyLen * 0.15, bodyH * 0.95, -bodyLen * 0.32, bodyH * 0.62);
      ctx.quadraticCurveTo(-bodyLen * 0.72, bodyH * 0.34, -bodyLen * 0.92, tailY * 0.42 + r * 0.08);
      ctx.lineTo(-bodyLen * 0.92, tailY * 0.42 - r * 0.08);
      ctx.quadraticCurveTo(-bodyLen * 0.55, -bodyH * 0.55, 0, -bodyH * 0.9);
      ctx.quadraticCurveTo(bodyLen * 0.62, -bodyH * 0.94, bodyLen * 0.96, -bodyH * 0.62);
    } else if (cfg.belugaMelon) {
      // Beluga whale rounded forehead melon & gentle smile
      ctx.moveTo(bodyLen * 0.92, bodyH * 0.18);
      ctx.quadraticCurveTo(bodyLen * 0.88, -bodyH * 0.75, bodyLen * 0.45, -bodyH * 0.9);
      ctx.quadraticCurveTo(-bodyLen * 0.18, -bodyH * 0.96, -bodyLen * 0.88, tailY * 0.4 - r * 0.07);
      ctx.lineTo(-bodyLen * 0.88, tailY * 0.4 + r * 0.07);
      ctx.quadraticCurveTo(-bodyLen * 0.2, bodyH * 0.95, bodyLen * 0.55, bodyH * 0.72);
      ctx.quadraticCurveTo(bodyLen * 0.94, bodyH * 0.55, bodyLen * 0.98, bodyH * 0.28);
    } else if (cfg.bowheadChin) {
      // Bowhead whale arched jaw & deep stocky silhouette
      ctx.moveTo(bodyLen * 0.98, bodyH * 0.08);
      ctx.quadraticCurveTo(bodyLen * 0.78, -bodyH * 1.05, bodyLen * 0.18, -bodyH * 0.98);
      ctx.quadraticCurveTo(-bodyLen * 0.42, -bodyH * 0.84, -bodyLen * 0.9, tailY * 0.4 - r * 0.08);
      ctx.lineTo(-bodyLen * 0.9, tailY * 0.4 + r * 0.08);
      ctx.quadraticCurveTo(-bodyLen * 0.35, bodyH * 0.94, bodyLen * 0.38, bodyH * 0.96);
      ctx.quadraticCurveTo(bodyLen * 0.94, bodyH * 0.82, bodyLen * 0.98, bodyH * 0.08);
    } else {
      // Sleek Balaenoptera / Orca / Narwhal hull
      ctx.moveTo(bodyLen * 0.98, bodyH * 0.08);
      ctx.quadraticCurveTo(bodyLen * 0.74, -bodyH * 0.86, bodyLen * 0.08, -bodyH * 0.94);
      ctx.quadraticCurveTo(-bodyLen * 0.46, -bodyH * 0.82, -bodyLen * 0.92, tailY * 0.4 - r * 0.07);
      ctx.lineTo(-bodyLen * 0.92, tailY * 0.4 + r * 0.07);
      ctx.quadraticCurveTo(-bodyLen * 0.4, bodyH * 0.78, bodyLen * 0.22, bodyH * 0.92);
      ctx.quadraticCurveTo(bodyLen * 0.76, bodyH * 0.84, bodyLen * 0.98, bodyH * 0.08);
    }
    ctx.closePath();
  };

  ctx.fillStyle = makeRichBodyGrad(
    ctx,
    -bodyH,
    bodyH,
    [
      [0, cfg.dorsal],
      [0.42, cfg.mid],
      [0.78, cfg.belly],
      [1, 'rgba(224, 242, 254, 0.85)'],
    ],
    isFlashing
  );
  hullPath();
  ctx.fill();

  // Clip anatomical details strictly inside the whale body
  if (!isFlashing) {
    ctx.save();
    hullPath();
    ctx.clip();

    // Orca iconic snow-white eye patch, saddle patch & belly sweep
    if (cfg.orcaPatches) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(bodyLen * 0.56, -bodyH * 0.16, r * 0.24, r * 0.095, -0.18, 0, Math.PI * 2);
      ctx.fill();
      // White ventral flank wave
      ctx.beginPath();
      ctx.moveTo(bodyLen * 0.96, bodyH * 0.24);
      ctx.quadraticCurveTo(bodyLen * 0.2, bodyH * 0.42, -bodyLen * 0.05, bodyH * 0.14);
      ctx.quadraticCurveTo(-bodyLen * 0.34, bodyH * 0.46, -bodyLen * 0.62, bodyH * 0.75);
      ctx.lineTo(bodyLen * 0.96, bodyH * 1.1);
      ctx.closePath();
      ctx.fill();
      // Subtle grey saddle behind dorsal
      ctx.fillStyle = 'rgba(148, 163, 184, 0.46)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, -bodyH * 0.55, r * 0.26, r * 0.12, 0.22, 0, Math.PI * 2);
      ctx.fill();
    }

    // Blue whale mottled pelagic light patches
    if (cfg.hasPleats) {
      drawVentralPleats(
        ctx,
        bodyLen * 0.82,
        -bodyLen * 0.05,
        bodyH * 0.22,
        bodyH * 0.88,
        7,
        'rgba(15, 23, 42, 0.32)'
      );
      if (!cfg.minkeBand && !cfg.longPectoral) {
        ctx.fillStyle = 'rgba(191, 219, 254, 0.24)';
        for (let i = 0; i < 8; i++) {
          ctx.beginPath();
          ctx.ellipse(
            bodyLen * (0.45 - i * 0.14),
            -bodyH * 0.35 + (i % 3) * bodyH * 0.18,
            r * 0.14,
            r * 0.06,
            -0.25,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
    }

    // Bowhead white chin patch
    if (cfg.bowheadChin) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(bodyLen * 0.74, bodyH * 0.54, r * 0.32, r * 0.18, -0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gray whale barnacle clusters & mottled skin
    if (cfg.grayBarnacles) {
      ctx.fillStyle = 'rgba(241, 245, 249, 0.55)';
      const pts: Array<[number, number, number]> = [
        [0.58, -0.32, 0.07],
        [0.42, -0.15, 0.055],
        [0.18, -0.45, 0.08],
        [-0.08, -0.22, 0.06],
        [-0.36, -0.35, 0.065],
        [0.64, 0.1, 0.05],
      ];
      for (const [px, py, sr] of pts) {
        ctx.beginPath();
        ctx.arc(bodyLen * px, bodyH * py, r * sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.5)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    }

    // Narwhal dorsal dark mottling
    if (cfg.narwhalTusk) {
      ctx.fillStyle = 'rgba(30, 41, 59, 0.38)';
      for (let i = 0; i < 10; i++) {
        ctx.beginPath();
        ctx.ellipse(
          bodyLen * (0.45 - i * 0.12),
          -bodyH * 0.42 + (i % 2) * bodyH * 0.24,
          r * 0.08,
          r * 0.045,
          0.1,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }

    // Sperm whale colossal textured jaw wrinkles
    if (cfg.squareHead) {
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.35)';
      ctx.lineWidth = Math.max(1.2, r * 0.018);
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(bodyLen * (0.28 - i * 0.16), -bodyH * 0.5);
        ctx.quadraticCurveTo(
          bodyLen * (0.22 - i * 0.16),
          0,
          bodyLen * (0.3 - i * 0.16),
          bodyH * 0.45
        );
        ctx.stroke();
      }
    }

    // Wet underwater dorsal highlight
    drawWetSpecularSheen(ctx, bodyLen * 0.08, -bodyH * 0.52, bodyLen * 0.62, bodyH * 0.22, -0.05, 0.26);
    ctx.restore();
  }

  // Crisp hull outline
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.72)';
  ctx.lineWidth = Math.max(1.6, r * 0.022);
  hullPath();
  ctx.stroke();

  // Narwhal spiraled ivory tusk
  if (cfg.narwhalTusk) {
    ctx.save();
    const tuskG = ctx.createLinearGradient(bodyLen * 0.9, -4, bodyLen * 2.05, 4);
    tuskG.addColorStop(0, '#fef9c3');
    tuskG.addColorStop(0.6, '#fde68a');
    tuskG.addColorStop(1, '#ffffff');
    ctx.fillStyle = isFlashing ? '#ffffff' : tuskG;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(bodyLen * 0.88, -r * 0.065);
    ctx.lineTo(bodyLen * 2.04, -r * 0.012);
    ctx.lineTo(bodyLen * 0.88, r * 0.055);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Spiral grooves
    if (!isFlashing) {
      ctx.strokeStyle = 'rgba(146, 64, 14, 0.45)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 8; i++) {
        const tx = bodyLen * (0.98 + i * 0.12);
        ctx.beginPath();
        ctx.moveTo(tx, -r * 0.045 * (1 - i * 0.09));
        ctx.lineTo(tx + r * 0.06, r * 0.045 * (1 - i * 0.09));
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Mouth line (or gaping sperm whale lower jaw with white teeth)
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.72)';
  ctx.lineWidth = Math.max(1.6, r * 0.022);
  ctx.beginPath();
  if (cfg.squareHead) {
    ctx.moveTo(bodyLen * 0.9, bodyH * 0.44);
    ctx.lineTo(bodyLen * 0.44, bodyH * 0.5);
  } else if (cfg.bowheadChin) {
    ctx.moveTo(bodyLen * 0.96, bodyH * 0.14);
    ctx.quadraticCurveTo(bodyLen * 0.62, -bodyH * 0.16, bodyLen * 0.34, bodyH * 0.46);
  } else {
    ctx.moveTo(bodyLen * 0.96, bodyH * 0.12);
    ctx.quadraticCurveTo(bodyLen * 0.68, bodyH * 0.32, bodyLen * 0.44, bodyH * 0.24);
  }
  ctx.stroke();

  // Sculpted Pectoral Flipper (Humpback has signature ultra-long knobbled wing flipper!)
  ctx.save();
  const pecLen = cfg.longPectoral ? r * 0.96 : r * 0.48;
  const pecW = cfg.longPectoral ? r * 0.24 : r * 0.2;
  const pecSwing = finFlutter * (r * 0.024);
  ctx.fillStyle = isFlashing
    ? '#ffffff'
    : cfg.longPectoral
    ? '#e2e8f0'
    : cfg.dorsal;
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.72)';
  ctx.lineWidth = Math.max(1.5, r * 0.02);
  ctx.beginPath();
  ctx.moveTo(bodyLen * 0.32, bodyH * 0.36);
  ctx.quadraticCurveTo(
    bodyLen * 0.06,
    bodyH * 0.92 + pecLen * 0.65 + pecSwing,
    bodyLen * 0.02 - pecLen * 0.36,
    bodyH * 0.56 + pecLen * 0.78 + pecSwing
  );
  ctx.quadraticCurveTo(
    bodyLen * 0.14 - pecW * 0.2,
    bodyH * 0.62 + pecLen * 0.25,
    bodyLen * 0.12,
    bodyH * 0.32
  );
  ctx.closePath();
  ctx.fill();
  // Minke whale signature crisp white diagonal flipper stripe
  if (cfg.minkeBand && !isFlashing) {
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = Math.max(3, r * 0.065);
    ctx.beginPath();
    ctx.moveTo(bodyLen * 0.18, bodyH * 0.52);
    ctx.lineTo(bodyLen * 0.08, bodyH * 0.74 + pecSwing * 0.4);
    ctx.stroke();
  }
  ctx.stroke();
  ctx.restore();

  // Glossy Marine Eye
  const eyeX = cfg.squareHead ? bodyLen * 0.44 : bodyLen * 0.66;
  const eyeY = cfg.squareHead ? bodyH * 0.18 : bodyH * 0.02;
  drawGlossyMarineEye(ctx, eyeX, eyeY, Math.max(3.2, r * 0.062), cfg.eyeIris, isAngry);

  ctx.restore();
}

interface SharkModelConfig {
  dorsal: string;
  mid: string;
  belly: string;
  eyeIris: string;
  stripes?: 'tiger' | 'leopard' | 'whale_spots' | 'none';
  hammerhead?: boolean;
  baskingMouth?: boolean;
  megaTeeth?: boolean;
}

function drawVolumetricShark(
  ctx: CanvasRenderingContext2D,
  r: number,
  wag: number,
  finFlutter: number,
  isFlashing: boolean,
  isAngry: boolean,
  cfg: SharkModelConfig
): void {
  ctx.save();
  const len = r * 1.38;
  const h = r * 0.44;
  const tailWag = wag * (r * 0.055);

  // 1. Asymmetric Heterocercal Shark Tail (longer upper lobe + notch)
  drawRayedFin(
    ctx,
    () => {
      ctx.beginPath();
      ctx.moveTo(-len * 0.72, tailWag * 0.25 - r * 0.08);
      ctx.quadraticCurveTo(-len * 1.08, -r * 0.62 + tailWag, -len * 1.24, -r * 0.66 + tailWag);
      ctx.quadraticCurveTo(-len * 1.02, -r * 0.1 + tailWag * 0.6, -len * 0.92, tailWag * 0.55);
      ctx.quadraticCurveTo(-len * 1.06, r * 0.36 + tailWag * 0.8, -len * 1.12, r * 0.46 + tailWag * 0.85);
      ctx.quadraticCurveTo(-len * 0.9, r * 0.24 + tailWag * 0.35, -len * 0.72, tailWag * 0.25 + r * 0.08);
      ctx.closePath();
    },
    cfg.dorsal,
    cfg.mid,
    -len * 0.75,
    -r * 0.5,
    -len * 1.2,
    r * 0.4,
    -len * 0.76,
    tailWag * 0.25,
    [
      [-len * 1.16, -r * 0.54 + tailWag],
      [-len * 1.04, -r * 0.25 + tailWag * 0.75],
      [-len * 1.04, r * 0.32 + tailWag * 0.78],
    ],
    isFlashing,
    'rgba(2, 6, 23, 0.75)',
    Math.max(1.5, r * 0.028)
  );

  // 2. Iconic Swept First Dorsal Fin + Small Second Dorsal
  drawRayedFin(
    ctx,
    () => {
      ctx.beginPath();
      ctx.moveTo(len * 0.22, -h * 0.72);
      ctx.quadraticCurveTo(len * 0.02, -h * 1.92, -len * 0.14, -h * 1.78);
      ctx.quadraticCurveTo(-len * 0.04, -h * 1.02, -len * 0.18, -h * 0.66);
      ctx.closePath();
    },
    cfg.dorsal,
    cfg.mid,
    0,
    -h * 1.8,
    0,
    -h * 0.65,
    0,
    -h * 0.72,
    [
      [-len * 0.06, -h * 1.62],
      [-len * 0.02, -h * 1.32],
    ],
    isFlashing,
    'rgba(2, 6, 23, 0.72)',
    Math.max(1.5, r * 0.028)
  );

  // Small second dorsal + pelvic fin
  ctx.fillStyle = isFlashing ? '#ffffff' : cfg.dorsal;
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.72)';
  ctx.lineWidth = Math.max(1.2, r * 0.024);
  ctx.beginPath();
  ctx.moveTo(-len * 0.36, -h * 0.45);
  ctx.lineTo(-len * 0.52, -h * 0.82);
  ctx.lineTo(-len * 0.58, -h * 0.34);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(-len * 0.16, h * 0.58);
  ctx.lineTo(-len * 0.36, h * 0.96);
  ctx.lineTo(-len * 0.34, h * 0.48);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. Hydrodynamic Fusiform Shark Body
  const bodyPath = () => {
    ctx.beginPath();
    if (cfg.baskingMouth) {
      // Basking shark cavernous conical filter mouth
      ctx.moveTo(len * 0.96, -h * 0.25);
      ctx.quadraticCurveTo(len * 0.54, -h * 0.96, -len * 0.08, -h * 0.88);
      ctx.quadraticCurveTo(-len * 0.54, -h * 0.62, -len * 0.86, tailWag * 0.28 - r * 0.08);
      ctx.lineTo(-len * 0.86, tailWag * 0.28 + r * 0.08);
      ctx.quadraticCurveTo(-len * 0.45, h * 0.62, len * 0.25, h * 0.84);
      ctx.quadraticCurveTo(len * 0.74, h * 0.92, len * 0.92, h * 0.56);
      ctx.quadraticCurveTo(len * 0.66, h * 0.18, len * 0.96, -h * 0.25);
    } else {
      ctx.moveTo(len * 1.02, -h * 0.04);
      ctx.quadraticCurveTo(len * 0.64, -h * 0.88, -len * 0.04, -h * 0.88);
      ctx.quadraticCurveTo(-len * 0.52, -h * 0.62, -len * 0.86, tailWag * 0.28 - r * 0.08);
      ctx.lineTo(-len * 0.86, tailWag * 0.28 + r * 0.08);
      ctx.quadraticCurveTo(-len * 0.45, h * 0.58, len * 0.22, h * 0.84);
      ctx.quadraticCurveTo(len * 0.74, h * 0.76, len * 1.02, -h * 0.04);
    }
    ctx.closePath();
  };

  ctx.fillStyle = makeRichBodyGrad(
    ctx,
    -h * 0.92,
    h * 0.9,
    [
      [0, cfg.dorsal],
      [0.45, cfg.mid],
      [0.62, cfg.belly],
      [1, '#f8fafc'],
    ],
    isFlashing
  );
  bodyPath();
  ctx.fill();

  // Species markings clipped inside shark body
  if (!isFlashing) {
    ctx.save();
    bodyPath();
    ctx.clip();

    if (cfg.stripes === 'tiger') {
      // Bold dark vertical tiger shark saddle stripes
      ctx.fillStyle = 'rgba(15, 23, 42, 0.58)';
      for (let i = 0; i < 9; i++) {
        const sx = len * (0.42 - i * 0.13);
        ctx.beginPath();
        ctx.moveTo(sx + r * 0.05, -h);
        ctx.quadraticCurveTo(sx - r * 0.04, -h * 0.12, sx + r * 0.02, h * 0.24);
        ctx.lineTo(sx - r * 0.06, h * 0.16);
        ctx.quadraticCurveTo(sx - r * 0.1, -h * 0.2, sx - r * 0.04, -h);
        ctx.closePath();
        ctx.fill();
      }
    } else if (cfg.stripes === 'leopard') {
      // Warm leopard shark saddles & dark spots
      ctx.fillStyle = 'rgba(41, 37, 36, 0.72)';
      for (let i = 0; i < 6; i++) {
        const sx = len * (0.48 - i * 0.21);
        ctx.beginPath();
        ctx.ellipse(sx, -h * 0.54, r * 0.13, h * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx - r * 0.1, -h * 0.05 + (i % 2) * h * 0.16, r * 0.065, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cfg.stripes === 'whale_spots') {
      // Whale shark iconic checkerboard white lines & celestial dots
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.34)';
      ctx.lineWidth = Math.max(1, r * 0.022);
      for (let i = 0; i < 8; i++) {
        const sx = len * (0.55 - i * 0.16);
        ctx.beginPath();
        ctx.moveTo(sx, -h * 0.9);
        ctx.lineTo(sx - r * 0.08, h * 0.3);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(240, 249, 255, 0.85)';
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 10; col++) {
          ctx.beginPath();
          ctx.arc(
            len * (0.64 - col * 0.135) + (row % 2) * r * 0.05,
            -h * 0.62 + row * h * 0.34,
            Math.max(1.5, r * 0.032),
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }
    }

    drawWetSpecularSheen(ctx, len * 0.08, -h * 0.48, len * 0.58, h * 0.2, -0.06, 0.26);
    ctx.restore();
  }

  // Crisp silhouette outline
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.78)';
  ctx.lineWidth = Math.max(1.6, r * 0.03);
  bodyPath();
  ctx.stroke();

  // Basking shark cavernous interior gill-raker cavity OR fierce shark jaws & teeth
  if (cfg.baskingMouth && !isFlashing) {
    ctx.fillStyle = '#450a0a';
    ctx.beginPath();
    ctx.moveTo(len * 0.92, -h * 0.18);
    ctx.quadraticCurveTo(len * 0.68, h * 0.16, len * 0.88, h * 0.5);
    ctx.quadraticCurveTo(len * 0.54, h * 0.38, len * 0.52, -h * 0.04);
    ctx.closePath();
    ctx.fill();
    // Creamy white gill raker arches inside gaping mouth
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = Math.max(1.2, r * 0.02);
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(len * (0.66 - i * 0.045), h * 0.16, h * 0.28, -0.9, 0.9);
      ctx.stroke();
    }
  } else {
    const jawOpen = isAngry || cfg.megaTeeth ? h * 0.26 : h * 0.12;
    ctx.fillStyle = '#7f1d1d';
    ctx.beginPath();
    ctx.moveTo(len * 0.82, h * 0.22);
    ctx.quadraticCurveTo(len * 0.56, h * 0.24, len * 0.4, h * 0.32);
    ctx.quadraticCurveTo(len * 0.6, h * 0.32 + jawOpen, len * 0.82, h * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = Math.max(1.2, r * 0.022);
    ctx.stroke();

    // Serrated white shark teeth
    if (!isFlashing && cfg.stripes !== 'whale_spots') {
      ctx.fillStyle = '#f8fafc';
      const teeth = cfg.megaTeeth ? 7 : 5;
      for (let i = 0; i < teeth; i++) {
        const tx = len * (0.76 - i * 0.052);
        const tw = r * (cfg.megaTeeth ? 0.055 : 0.036);
        const th = r * (cfg.megaTeeth ? 0.11 : 0.068);
        ctx.beginPath();
        ctx.moveTo(tx, h * 0.24);
        ctx.lineTo(tx - tw, h * 0.24 + th);
        ctx.lineTo(tx - tw * 2, h * 0.24);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  // 5 Shark Gill Slits (extra long & deep on Basking Shark!)
  drawGillSlits(
    ctx,
    len * 0.34,
    h * 0.08,
    cfg.baskingMouth ? h * 1.1 : h * 0.56,
    5,
    r * 0.062,
    'rgba(15, 23, 42, 0.65)'
  );

  // Swept Pectoral Fin
  drawRayedFin(
    ctx,
    () => {
      ctx.beginPath();
      ctx.moveTo(len * 0.28, h * 0.38);
      ctx.quadraticCurveTo(len * 0.04, h * 1.25 + finFlutter, -len * 0.22, h * 1.38 + finFlutter);
      ctx.quadraticCurveTo(-len * 0.02, h * 0.86, -len * 0.04, h * 0.42);
      ctx.closePath();
    },
    cfg.dorsal,
    cfg.mid,
    len * 0.2,
    h * 0.4,
    -len * 0.15,
    h * 1.35,
    len * 0.16,
    h * 0.42,
    [
      [-len * 0.12, h * 1.22 + finFlutter],
      [0, h * 1.04 + finFlutter * 0.7],
    ],
    isFlashing,
    'rgba(2, 6, 23, 0.75)',
    Math.max(1.4, r * 0.026)
  );

  // Hammerhead cephalofoil T-bar head extension
  if (cfg.hammerhead) {
    ctx.fillStyle = isFlashing ? '#ffffff' : cfg.dorsal;
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.78)';
    ctx.lineWidth = Math.max(1.5, r * 0.028);
    ctx.beginPath();
    ctx.roundRect(len * 0.76, -h * 0.82, r * 0.28, h * 1.64, r * 0.12);
    ctx.fill();
    ctx.stroke();
    drawGlossyMarineEye(ctx, len * 0.92, -h * 0.72, Math.max(2.6, r * 0.085), cfg.eyeIris, isAngry);
    drawGlossyMarineEye(ctx, len * 0.92, h * 0.72, Math.max(2.6, r * 0.085), cfg.eyeIris, isAngry);
  } else {
    drawGlossyMarineEye(ctx, len * 0.68, -h * 0.12, Math.max(2.6, r * 0.082), cfg.eyeIris, isAngry);
  }

  ctx.restore();
}

// ============================================================================
// MAIN DISPATCHER — ALL 65 VOLUMETRIC MARINE MODELS
// ============================================================================

export function drawRealMarineModel(
  ctx: CanvasRenderingContext2D,
  species: FishSpecies,
  phaseOffset: number,
  isFlashing: boolean,
  aiState: 'patrol' | 'windup' | 'attack' | 'cooldown' = 'patrol'
): boolean {
  const id = species.id;
  if (!UPGRADED_MARINE_MODEL_IDS.has(id)) return false;

  if (drawExtendedRealMarineModel(ctx, species, phaseOffset, isFlashing, aiState)) {
    return true;
  }

  const r = species.radius;
  const wag = Math.sin(phaseOffset * 2.6) * 4.2;
  const finFlutter = Math.cos(phaseOffset * 3.8) * 3.0;
  const isAngry = aiState === 'windup' || aiState === 'attack';

  // --------------------------------------------------------------------------
  // A. REEF & CORAL FISH (NEW 6 + REMODELED CLOWNFISH & BLUE TANG)
  // --------------------------------------------------------------------------
  if (id === 'moorish_idol') {
    // 깃대돔: Dramatic discoid body, ultra-long flowing white dorsal pennant, bold black/gold/white bands
    ctx.save();
    // Long flowing white dorsal streamer
    const wave1 = Math.sin(phaseOffset * 3.2) * r * 0.25;
    const wave2 = Math.cos(phaseOffset * 2.8) * r * 0.35;
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#f8fafc';
    ctx.lineWidth = Math.max(2.2, r * 0.14);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.15, -r * 0.74);
    ctx.bezierCurveTo(-r * 0.35, -r * 1.48 + wave1, -r * 1.18, -r * 1.38 + wave2, -r * 1.95, -r * 0.82 - wave1);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.lineWidth = 1.1;
    ctx.stroke();

    // Black crescent tail
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.74, -r * 0.12);
        ctx.lineTo(-r * 1.38, -r * 0.55 + wag * 0.6);
        ctx.quadraticCurveTo(-r * 1.12, wag * 0.5, -r * 1.38, r * 0.55 + wag * 0.6);
        ctx.lineTo(-r * 0.74, r * 0.12);
        ctx.closePath();
      },
      '#0f172a',
      '#334155',
      -r * 0.74,
      0,
      -r * 1.38,
      0,
      -r * 0.78,
      0,
      [
        [-r * 1.28, -r * 0.42 + wag * 0.5],
        [-r * 1.15, wag * 0.5],
        [-r * 1.28, r * 0.42 + wag * 0.5],
      ],
      isFlashing
    );

    // Tall diamond-discoid Moorish Idol body with protruding tubular snout
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.18, r * 0.08);
      ctx.quadraticCurveTo(r * 0.78, -r * 0.14, r * 0.52, -r * 0.56);
      ctx.quadraticCurveTo(r * 0.15, -r * 0.96, -r * 0.42, -r * 0.72);
      ctx.quadraticCurveTo(-r * 0.86, -r * 0.36, -r * 0.84, 0);
      ctx.quadraticCurveTo(-r * 0.86, r * 0.42, -r * 0.38, r * 0.82);
      ctx.quadraticCurveTo(r * 0.18, r * 0.96, r * 0.62, r * 0.44);
      ctx.quadraticCurveTo(r * 0.84, r * 0.24, r * 1.18, r * 0.08);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.9,
      r * 0.9,
      [
        [0, '#ffffff'],
        [0.5, '#fef9c3'],
        [1, '#fde047'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // Broad vertical jet-black bands
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(r * 0.14, -r, r * 0.38, r * 2);
      ctx.fillRect(-r * 0.74, -r, r * 0.44, r * 2);
      // Warm orange saddle on snout
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.ellipse(r * 0.84, -r * 0.02, r * 0.2, r * 0.11, -0.2, 0, Math.PI * 2);
      ctx.fill();
      // Gold rear highlight
      ctx.fillStyle = 'rgba(250, 204, 21, 0.72)';
      ctx.fillRect(-r * 0.28, -r, r * 0.22, r * 2);
      drawWetSpecularSheen(ctx, 0, -r * 0.46, r * 0.56, r * 0.22, -0.1, 0.28);
      ctx.restore();
    }
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.8;
    bodyPath();
    ctx.stroke();

    drawGlossyMarineEye(ctx, r * 0.4, -r * 0.18, r * 0.16, '#facc15', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'mandarinfish') {
    // 만다린피쉬: Psychedelic neon-blue, tangerine-orange & emerald-green swirling maze + ornate fan fins
    ctx.save();
    // Ornate translucent fan tail
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.82, -r * 0.16);
        ctx.quadraticCurveTo(-r * 1.44, -r * 0.64 + wag * 0.7, -r * 1.56, wag * 0.75);
        ctx.quadraticCurveTo(-r * 1.44, r * 0.64 + wag * 0.7, -r * 0.82, r * 0.16);
        ctx.closePath();
      },
      '#f97316',
      '#2563eb',
      -r * 0.82,
      0,
      -r * 1.56,
      0,
      -r * 0.85,
      0,
      [
        [-r * 1.42, -r * 0.42 + wag * 0.6],
        [-r * 1.48, wag * 0.7],
        [-r * 1.42, r * 0.42 + wag * 0.6],
      ],
      isFlashing
    );
    // Spiky ornate anterior + flowing posterior dorsal fin
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(r * 0.42, -r * 0.42);
        ctx.quadraticCurveTo(r * 0.22, -r * 1.18, -r * 0.08, -r * 0.56);
        ctx.quadraticCurveTo(-r * 0.44, -r * 1.02, -r * 0.76, -r * 0.32);
        ctx.closePath();
      },
      '#06b6d4',
      '#fb923c',
      0,
      -r * 1.1,
      0,
      -r * 0.35,
      r * 0.1,
      -r * 0.46,
      [
        [r * 0.24, -r * 1.04],
        [-r * 0.36, -r * 0.88],
      ],
      isFlashing
    );

    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.04, r * 0.06);
      ctx.quadraticCurveTo(r * 0.76, -r * 0.56, 0, -r * 0.54);
      ctx.quadraticCurveTo(-r * 0.72, -r * 0.46, -r * 0.92, 0);
      ctx.quadraticCurveTo(-r * 0.72, r * 0.48, 0, r * 0.54);
      ctx.quadraticCurveTo(r * 0.74, r * 0.52, r * 1.04, r * 0.06);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.56,
      r * 0.56,
      [
        [0, '#ea580c'],
        [0.48, '#fb923c'],
        [1, '#facc15'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // Psychedelic electric-cyan & royal-blue swirling stripes bordered in ink
      const ribbons = [
        [r * 0.55, -r * 0.55, r * 0.22, 0, r * 0.45, r * 0.55],
        [r * 0.08, -r * 0.55, -r * 0.14, 0.1 * r, r * 0.02, r * 0.55],
        [-r * 0.38, -r * 0.55, -r * 0.56, -0.05 * r, -r * 0.42, r * 0.55],
      ];
      for (const [x1, y1, cx, cy, x2, y2] of ribbons) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = r * 0.24;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(cx, cy, x2, y2);
        ctx.stroke();
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = r * 0.14;
        ctx.stroke();
      }
      // Emerald cheek flash
      ctx.fillStyle = 'rgba(16, 185, 129, 0.75)';
      ctx.beginPath();
      ctx.ellipse(r * 0.62, r * 0.14, r * 0.22, r * 0.12, -0.3, 0, Math.PI * 2);
      ctx.fill();
      drawWetSpecularSheen(ctx, r * 0.06, -r * 0.28, r * 0.64, r * 0.16, -0.06, 0.32);
      ctx.restore();
    }
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.6;
    bodyPath();
    ctx.stroke();

    // Iridescent pectoral fan
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.ellipse(r * 0.14, r * 0.3, r * 0.28, r * 0.16, 0.35 + finFlutter * 0.05, 0, Math.PI * 2);
      },
      'rgba(56, 189, 248, 0.85)',
      'rgba(249, 115, 22, 0.55)',
      r * 0.14,
      r * 0.16,
      r * 0.14,
      r * 0.45,
      r * 0.22,
      r * 0.24,
      [
        [0, r * 0.4],
        [r * 0.28, r * 0.42],
      ],
      isFlashing
    );
    drawGlossyMarineEye(ctx, r * 0.66, -r * 0.16, r * 0.19, '#ef4444', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'emperor_angelfish') {
    // 황제엔젤피쉬: Royal cobalt-blue oval with glowing gold horizontal pinstripes & electric-cyan rimmed dark eye mask
    ctx.save();
    // Golden fan tail
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.78, -r * 0.24);
        ctx.quadraticCurveTo(-r * 1.32, -r * 0.52 + wag * 0.6, -r * 1.36, wag * 0.65);
        ctx.quadraticCurveTo(-r * 1.32, r * 0.52 + wag * 0.6, -r * 0.78, r * 0.24);
        ctx.closePath();
      },
      '#f59e0b',
      '#fef08a',
      -r * 0.78,
      0,
      -r * 1.36,
      0,
      -r * 0.8,
      0,
      [
        [-r * 1.26, -r * 0.32 + wag * 0.5],
        [-r * 1.3, wag * 0.6],
        [-r * 1.26, r * 0.32 + wag * 0.5],
      ],
      isFlashing
    );

    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.02, r * 0.04);
      ctx.quadraticCurveTo(r * 0.76, -r * 0.78, -r * 0.16, -r * 0.86);
      ctx.quadraticCurveTo(-r * 0.96, -r * 0.8, -r * 0.92, 0);
      ctx.quadraticCurveTo(-r * 0.96, r * 0.82, -r * 0.16, r * 0.86);
      ctx.quadraticCurveTo(r * 0.74, r * 0.76, r * 1.02, r * 0.04);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.86,
      r * 0.86,
      [
        [0, '#1e3a8a'],
        [0.45, '#1d4ed8'],
        [1, '#0f172a'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // Diagonal golden pinstripes sweeping across royal blue flanks
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = Math.max(1.8, r * 0.085);
      for (let i = -4; i <= 4; i++) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.95, i * r * 0.19 - r * 0.15);
        ctx.quadraticCurveTo(-r * 0.15, i * r * 0.18, r * 0.35, i * r * 0.21 + r * 0.14);
        ctx.stroke();
      }
      // Royal dark vertical operculum band & eye mask rimmed with neon sky-blue
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(r * 0.3, -r, r * 0.34, r * 2);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(r * 0.3, -r);
      ctx.lineTo(r * 0.3, r);
      ctx.moveTo(r * 0.64, -r);
      ctx.lineTo(r * 0.64, r);
      ctx.stroke();
      // Pale silver-white snout
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(r * 0.65, -r * 0.45, r * 0.42, r * 0.9);
      drawWetSpecularSheen(ctx, -r * 0.05, -r * 0.48, r * 0.68, r * 0.2, -0.08, 0.26);
      ctx.restore();
    }
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.8;
    bodyPath();
    ctx.stroke();

    drawGlossyMarineEye(ctx, r * 0.52, -r * 0.22, r * 0.15, '#38bdf8', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'parrotfish_rainbow') {
    // 무지개 비늘돔: Iridescent emerald-turquoise & magenta-rose scales, fused parrot beak, crescent tail
    ctx.save();
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.88, -r * 0.18);
        ctx.lineTo(-r * 1.56, -r * 0.62 + wag * 0.65);
        ctx.quadraticCurveTo(-r * 1.24, wag * 0.55, -r * 1.56, r * 0.62 + wag * 0.65);
        ctx.lineTo(-r * 0.88, r * 0.18);
        ctx.closePath();
      },
      '#ec4899',
      '#2dd4bf',
      -r * 0.88,
      -r * 0.5,
      -r * 1.5,
      r * 0.5,
      -r * 0.9,
      0,
      [
        [-r * 1.45, -r * 0.46 + wag * 0.55],
        [-r * 1.28, wag * 0.55],
        [-r * 1.45, r * 0.46 + wag * 0.55],
      ],
      isFlashing
    );

    // Long continuous iridescent dorsal & anal fins
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(r * 0.52, -r * 0.48);
        ctx.quadraticCurveTo(-r * 0.15, -r * 0.86, -r * 0.78, -r * 0.42);
        ctx.lineTo(-r * 0.74, -r * 0.26);
        ctx.lineTo(r * 0.5, -r * 0.32);
        ctx.closePath();
      },
      '#f43f5e',
      '#38bdf8',
      0,
      -r * 0.85,
      0,
      -r * 0.3,
      0,
      -r * 0.4,
      [
        [r * 0.25, -r * 0.72],
        [-r * 0.15, -r * 0.78],
        [-r * 0.55, -r * 0.64],
      ],
      isFlashing
    );

    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.12, r * 0.02);
      ctx.quadraticCurveTo(r * 0.86, -r * 0.56, 0.1 * r, -r * 0.56);
      ctx.quadraticCurveTo(-r * 0.68, -r * 0.52, -r * 0.96, 0);
      ctx.quadraticCurveTo(-r * 0.68, r * 0.52, 0.12 * r, r * 0.56);
      ctx.quadraticCurveTo(r * 0.86, r * 0.54, r * 1.12, r * 0.02);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.58,
      r * 0.58,
      [
        [0, '#0d9488'],
        [0.36, '#2dd4bf'],
        [0.72, '#f472b6'],
        [1, '#fde047'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      drawScaleMesh(ctx, -r * 0.05, 0, r * 0.82, r * 0.46, 'rgba(244, 63, 94, 0.35)', Math.max(5.5, r * 0.24));
      // Fused white-mint parrot beak
      ctx.fillStyle = '#ccfbf1';
      ctx.strokeStyle = '#0f766e';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(r * 1.14, r * 0.02);
      ctx.quadraticCurveTo(r * 0.96, -r * 0.14, r * 0.86, r * 0.04);
      ctx.quadraticCurveTo(r * 0.98, r * 0.18, r * 1.14, r * 0.02);
      ctx.fill();
      ctx.stroke();
      drawOperculumArc(ctx, r * 0.42, r * 0.04, r * 0.64, 'rgba(244, 63, 94, 0.55)');
      drawWetSpecularSheen(ctx, r * 0.08, -r * 0.3, r * 0.68, r * 0.16, -0.05, 0.3);
      ctx.restore();
    }
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.7;
    bodyPath();
    ctx.stroke();

    drawGlossyMarineEye(ctx, r * 0.68, -r * 0.16, r * 0.15, '#fde047', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'boxfish_yellow') {
    // 노랑 거북복: Sculpted faceted golden cube carapace, dark ringed polka dots, puckered lips, fluttering mini fins
    ctx.save();
    // Small translucent golden rudder tail
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.78, -r * 0.14);
        ctx.quadraticCurveTo(-r * 1.32, -r * 0.42 + wag * 0.7, -r * 1.38, wag * 0.75);
        ctx.quadraticCurveTo(-r * 1.32, r * 0.42 + wag * 0.7, -r * 0.78, r * 0.14);
        ctx.closePath();
      },
      'rgba(250, 204, 21, 0.9)',
      'rgba(254, 240, 138, 0.55)',
      -r * 0.8,
      0,
      -r * 1.38,
      0,
      -r * 0.82,
      0,
      [
        [-r * 1.28, -r * 0.25 + wag * 0.6],
        [-r * 1.32, wag * 0.7],
        [-r * 1.28, r * 0.25 + wag * 0.6],
      ],
      isFlashing
    );

    // Sculpted boxy carapace
    const boxPath = () => {
      ctx.beginPath();
      ctx.roundRect(-r * 0.84, -r * 0.62, r * 1.74, r * 1.24, [r * 0.34, r * 0.44, r * 0.36, r * 0.3]);
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.62,
      r * 0.62,
      [
        [0, '#f59e0b'],
        [0.35, '#facc15'],
        [0.78, '#fef08a'],
        [1, '#ca8a04'],
      ],
      isFlashing
    );
    boxPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      boxPath();
      ctx.clip();
      // Subtle 3D cube carapace bevel ridge
      ctx.strokeStyle = 'rgba(161, 98, 7, 0.38)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.78, -r * 0.36);
      ctx.lineTo(r * 0.78, -r * 0.36);
      ctx.moveTo(-r * 0.78, r * 0.36);
      ctx.lineTo(r * 0.78, r * 0.36);
      ctx.stroke();
      // Signature polka-dot ocelli spots
      const dots: Array<[number, number, number]> = [
        [0.24, -0.34, 0.09],
        [-0.14, -0.28, 0.1],
        [-0.5, -0.26, 0.085],
        [0.05, 0.08, 0.095],
        [-0.36, 0.14, 0.1],
        [-0.62, 0.26, 0.08],
        [0.34, 0.32, 0.085],
      ];
      for (const [dx, dy, dr] of dots) {
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.arc(r * dx, r * dy, r * dr, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(r * dx, r * dy, r * dr * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
      drawWetSpecularSheen(ctx, 0, -r * 0.42, r * 0.68, r * 0.14, 0, 0.34);
      ctx.restore();
    }
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.8;
    boxPath();
    ctx.stroke();

    // Cute puckered lips
    ctx.fillStyle = isFlashing ? '#ffffff' : '#ea580c';
    ctx.beginPath();
    ctx.ellipse(r * 0.94, r * 0.12, r * 0.12, r * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fluttering translucent miniature pectoral & dorsal fins
    ctx.fillStyle = 'rgba(254, 240, 138, 0.75)';
    ctx.beginPath();
    ctx.ellipse(r * 0.18, r * 0.14 + finFlutter * 0.35, r * 0.22, r * 0.11, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawGlossyMarineEye(ctx, r * 0.56, -r * 0.2, r * 0.17, '#fef08a', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'moray_eel') {
    // 초록 곰치: Muscular undulating emerald-lime ribbon body, high dorsal fin ridge, menacing open fanged jaws
    ctx.save();
    const s1 = Math.sin(phaseOffset * 3.1) * r * 0.22;
    const s2 = Math.cos(phaseOffset * 3.1) * r * 0.28;
    // Continuous dorsal crest ridge along undulating spine
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#84cc16';
    ctx.lineWidth = r * 0.44;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.82, -r * 0.12);
    ctx.bezierCurveTo(r * 0.1, -r * 0.44 + s1, -r * 0.62, r * 0.36 + s2, -r * 1.56, -r * 0.14 - s1);
    ctx.stroke();

    // Main muscular cylindrical emerald body
    const eelGrad = makeRichBodyGrad(
      ctx,
      -r * 0.45,
      r * 0.45,
      [
        [0, '#166534'],
        [0.45, '#4d7c0f'],
        [0.82, '#a3e635'],
        [1, '#fef08a'],
      ],
      isFlashing
    );
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.78)';
    ctx.lineWidth = r * 0.64;
    ctx.beginPath();
    ctx.moveTo(r * 0.88, -r * 0.02);
    ctx.bezierCurveTo(r * 0.15, -r * 0.24 + s1, -r * 0.55, r * 0.48 + s2, -r * 1.58, r * 0.04 - s1);
    ctx.stroke();

    ctx.strokeStyle = eelGrad;
    ctx.lineWidth = r * 0.52;
    ctx.stroke();

    // Specular wet mucus highlight along eel spine
    if (!isFlashing) {
      ctx.strokeStyle = 'rgba(254, 249, 195, 0.36)';
      ctx.lineWidth = r * 0.12;
      ctx.beginPath();
      ctx.moveTo(r * 0.8, -r * 0.12);
      ctx.bezierCurveTo(r * 0.15, -r * 0.34 + s1, -r * 0.55, r * 0.36 + s2, -r * 1.44, -r * 0.04 - s1);
      ctx.stroke();
    }

    // Sculpted Moray Head with open fanged jaws
    ctx.fillStyle = isFlashing ? '#ffffff' : '#3f6212';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.8;
    // Upper jaw
    ctx.beginPath();
    ctx.moveTo(r * 0.64, -r * 0.28);
    ctx.quadraticCurveTo(r * 1.15, -r * 0.36, r * 1.48, -r * 0.12);
    ctx.lineTo(r * 0.88, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lower jaw hinged open
    const jawDrop = isAngry ? r * 0.34 : r * 0.22;
    ctx.beginPath();
    ctx.moveTo(r * 0.64, r * 0.22);
    ctx.lineTo(r * 1.42, jawDrop);
    ctx.lineTo(r * 0.86, r * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Crimson throat & needle glass teeth
    if (!isFlashing) {
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.moveTo(r * 0.85, 0);
      ctx.lineTo(r * 1.38, -r * 0.08);
      ctx.lineTo(r * 1.34, jawDrop * 0.85);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      for (let i = 0; i < 4; i++) {
        const tx = r * (0.98 + i * 0.11);
        ctx.beginPath();
        ctx.moveTo(tx, -r * 0.08);
        ctx.lineTo(tx - r * 0.03, r * 0.07);
        ctx.lineTo(tx - r * 0.06, -r * 0.08);
        ctx.fill();
      }
    }
    drawGlossyMarineEye(ctx, r * 0.96, -r * 0.16, r * 0.14, '#fde047', isAngry);
    ctx.restore();
    return true;
  }

  // --------------------------------------------------------------------------
  // B. COASTAL, PELAGIC & BENTHIC FISH (NEW 6)
  // --------------------------------------------------------------------------
  if (id === 'atlantic_salmon' || id === 'yellowtail_amberjack' || id === 'red_snapper') {
    // High-craft volumetric bony fish anatomy with species-distinct coloration, adipose/forked fins & scale shimmer
    ctx.save();
    const isSalmon = id === 'atlantic_salmon';
    const isAmber = id === 'yellowtail_amberjack';
    const dorsal = isSalmon ? '#334155' : isAmber ? '#1e40af' : '#be123c';
    const mid = isSalmon ? '#94a3b8' : isAmber ? '#93c5fd' : '#fb7185';
    const belly = isSalmon ? '#f1f5f9' : isAmber ? '#f8fafc' : '#ffe4e6';
    const tailCol = isAmber ? '#facc15' : isSalmon ? '#475569' : '#e11d48';

    // Deep forked caudal fin
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.92, -r * 0.12);
        ctx.lineTo(-r * 1.58, -r * 0.56 + wag * 0.7);
        ctx.quadraticCurveTo(-r * 1.26, wag * 0.5, -r * 1.58, r * 0.56 + wag * 0.7);
        ctx.lineTo(-r * 0.92, r * 0.12);
        ctx.closePath();
      },
      tailCol,
      isAmber ? '#fef08a' : mid,
      -r * 0.92,
      0,
      -r * 1.56,
      0,
      -r * 0.94,
      0,
      [
        [-r * 1.48, -r * 0.44 + wag * 0.6],
        [-r * 1.32, wag * 0.5],
        [-r * 1.48, r * 0.44 + wag * 0.6],
      ],
      isFlashing
    );

    // Dorsal + Adipose fin (salmon) / second dorsal
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(r * 0.36, -r * 0.42);
        ctx.quadraticCurveTo(r * 0.06, -r * 0.88, -r * 0.34, -r * 0.72);
        ctx.lineTo(-r * 0.54, -r * 0.36);
        ctx.closePath();
      },
      dorsal,
      tailCol,
      0,
      -r * 0.86,
      0,
      -r * 0.38,
      0,
      -r * 0.42,
      [
        [r * 0.16, -r * 0.76],
        [-r * 0.14, -r * 0.74],
        [-r * 0.36, -r * 0.62],
      ],
      isFlashing
    );
    if (isSalmon) {
      // Iconic salmon fleshy adipose fin near tail
      ctx.fillStyle = isFlashing ? '#ffffff' : '#64748b';
      ctx.beginPath();
      ctx.ellipse(-r * 0.68, -r * 0.3, r * 0.11, r * 0.08, -0.4, 0, Math.PI * 2);
      ctx.fill();
    }

    const bodyH = isAmber ? r * 0.42 : isSalmon ? r * 0.4 : r * 0.54;
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.16, r * 0.02);
      ctx.quadraticCurveTo(r * 0.76, -bodyH * 1.12, -r * 0.04, -bodyH * 1.04);
      ctx.quadraticCurveTo(-r * 0.68, -bodyH * 0.74, -r * 1.0, 0);
      ctx.quadraticCurveTo(-r * 0.68, bodyH * 0.74, 0.04 * r, bodyH * 1.02);
      ctx.quadraticCurveTo(r * 0.78, bodyH * 0.96, r * 1.16, r * 0.02);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -bodyH,
      bodyH,
      [
        [0, dorsal],
        [0.38, mid],
        [0.75, belly],
        [1, '#ffffff'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      drawScaleMesh(ctx, -r * 0.06, 0, r * 0.85, bodyH * 0.84, 'rgba(255, 255, 255, 0.26)', Math.max(5.5, r * 0.22));
      if (isSalmon) {
        // Rose spawning lateral flush + X-shaped dark back speckles
        const rose = ctx.createLinearGradient(-r * 0.8, 0, r * 0.7, 0);
        rose.addColorStop(0, 'rgba(251, 113, 133, 0.15)');
        rose.addColorStop(0.5, 'rgba(244, 63, 94, 0.34)');
        rose.addColorStop(1, 'rgba(251, 113, 133, 0.1)');
        ctx.fillStyle = rose;
        ctx.fillRect(-r, -bodyH * 0.25, r * 2, bodyH * 0.45);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
        for (let i = 0; i < 10; i++) {
          ctx.beginPath();
          ctx.arc(r * (0.48 - i * 0.13), -bodyH * 0.52 + (i % 3) * bodyH * 0.14, 1.5, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (isAmber) {
        // Signature bright golden-yellow lateral racing stripe of Yellowtail Amberjack
        const stripe = ctx.createLinearGradient(-r * 0.9, 0, r * 1.0, 0);
        stripe.addColorStop(0, '#facc15');
        stripe.addColorStop(0.6, '#fde047');
        stripe.addColorStop(1, '#f59e0b');
        ctx.fillStyle = stripe;
        ctx.beginPath();
        ctx.moveTo(r * 0.84, -bodyH * 0.08);
        ctx.quadraticCurveTo(0, -bodyH * 0.16, -r * 0.96, -bodyH * 0.02);
        ctx.lineTo(-r * 0.96, bodyH * 0.14);
        ctx.quadraticCurveTo(0, bodyH * 0.06, r * 0.84, bodyH * 0.08);
        ctx.closePath();
        ctx.fill();
      } else {
        // Red Snapper (참돔) iridescent turquoise blue dorsal dots
        ctx.fillStyle = '#38bdf8';
        for (let i = 0; i < 9; i++) {
          ctx.beginPath();
          ctx.arc(r * (0.42 - i * 0.12), -bodyH * 0.42 + (i % 2) * bodyH * 0.2, 1.7, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawLateralLine(ctx, r * 0.42, -bodyH * 0.1, 0, -bodyH * 0.22, -r * 0.84, 0);
      drawOperculumArc(ctx, r * 0.48, 0, bodyH * 1.1);
      drawWetSpecularSheen(ctx, r * 0.05, -bodyH * 0.56, r * 0.72, bodyH * 0.22, -0.04, 0.3);
      ctx.restore();
    }
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.76)';
    ctx.lineWidth = 1.6;
    bodyPath();
    ctx.stroke();

    // Pectoral fin
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(r * 0.42, bodyH * 0.28);
        ctx.quadraticCurveTo(r * 0.14, bodyH * 0.72 + finFlutter * 0.4, -r * 0.08, bodyH * 0.52 + finFlutter * 0.4);
        ctx.quadraticCurveTo(r * 0.16, bodyH * 0.24, r * 0.42, bodyH * 0.28);
        ctx.closePath();
      },
      'rgba(241, 245, 249, 0.82)',
      'rgba(148, 163, 184, 0.35)',
      r * 0.42,
      bodyH * 0.28,
      -r * 0.08,
      bodyH * 0.65,
      r * 0.4,
      bodyH * 0.3,
      [[0, bodyH * 0.55 + finFlutter * 0.3]],
      isFlashing
    );
    drawGlossyMarineEye(ctx, r * 0.74, -bodyH * 0.18, Math.max(2.6, r * 0.14), isAmber ? '#fde047' : '#f8fafc', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'flounder_halibut') {
    // 광어/넙치: Flat benthic oval camouflaged in mottled seabed sand, rippling skirt fin & BOTH eyes on upper side
    ctx.save();
    const ripple = Math.sin(phaseOffset * 4.0) * r * 0.08;
    // Translucent rippling outer dorsal/anal skirt fin wrapping entire oval
    ctx.fillStyle = isFlashing ? '#ffffff' : 'rgba(214, 211, 209, 0.72)';
    ctx.strokeStyle = '#57534e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(r * 1.18, 0);
    for (let a = 0; a <= Math.PI * 2; a += 0.26) {
      const rr = 1 + Math.sin(a * 8 + phaseOffset * 4) * 0.06;
      ctx.lineTo(Math.cos(a) * r * 1.18 * rr, Math.sin(a) * r * 0.84 * rr + ripple * Math.sin(a));
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small fan tail
    ctx.fillStyle = isFlashing ? '#ffffff' : '#a8a29e';
    ctx.beginPath();
    ctx.moveTo(-r * 1.05, -r * 0.16);
    ctx.lineTo(-r * 1.48, -r * 0.36 + wag * 0.4);
    ctx.lineTo(-r * 1.48, r * 0.36 + wag * 0.4);
    ctx.lineTo(-r * 1.05, r * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Flat camouflaged main body
    const flatPath = () => {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.02, r * 0.66, 0, 0, Math.PI * 2);
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.66,
      r * 0.66,
      [
        [0, '#78716c'],
        [0.45, '#a8a29e'],
        [0.85, '#d6d3d1'],
        [1, '#78716c'],
      ],
      isFlashing
    );
    flatPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      flatPath();
      ctx.clip();
      // Organic seabed pebble camouflage ocelli
      const spots: Array<[number, number, number, string]> = [
        [0.2, -0.24, 0.16, '#57534e'],
        [-0.3, 0.18, 0.18, '#44403c'],
        [-0.1, -0.05, 0.13, '#fef3c7'],
        [-0.55, -0.2, 0.14, '#57534e'],
        [0.42, 0.24, 0.12, '#44403c'],
        [0.02, 0.36, 0.11, '#d6d3d1'],
        [-0.62, 0.22, 0.1, '#fef3c7'],
      ];
      for (const [sx, sy, sr, sc] of spots) {
        ctx.fillStyle = sc;
        ctx.globalAlpha = 0.62;
        ctx.beginPath();
        ctx.arc(r * sx, r * sy, r * sr, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      drawLateralLine(ctx, r * 0.56, 0, 0, -r * 0.14, -r * 0.88, 0, 'rgba(41, 37, 36, 0.45)');
      drawWetSpecularSheen(ctx, 0, -r * 0.22, r * 0.68, r * 0.22, 0, 0.22);
      ctx.restore();
    }
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 1.6;
    flatPath();
    ctx.stroke();

    // Signature asymmetrical flounder feature: BOTH bulging eyes perched on the upper right side!
    drawGlossyMarineEye(ctx, r * 0.64, -r * 0.2, r * 0.13, '#fde047', isAngry);
    drawGlossyMarineEye(ctx, r * 0.72, r * 0.04, r * 0.13, '#fde047', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'stonefish_reef') {
    // 스톤피쉬: Craggy warty rock-camouflaged ambush body with 13 venomous dorsal spines & grumpy upturned mouth
    ctx.save();
    // Venomous needle dorsal spines
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#dc2626';
    ctx.lineWidth = Math.max(2, r * 0.09);
    ctx.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const sx = r * (0.45 - i * 0.18);
      const sy = -r * 0.5;
      ctx.beginPath();
      ctx.moveTo(sx, sy + r * 0.12);
      ctx.lineTo(sx - r * 0.06, sy - r * 0.34 - (i % 2) * r * 0.1);
      ctx.stroke();
    }
    // Stubby mottled tail
    ctx.fillStyle = isFlashing ? '#ffffff' : '#57534e';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, -r * 0.2);
    ctx.lineTo(-r * 1.26, -r * 0.36 + wag * 0.4);
    ctx.lineTo(-r * 1.26, r * 0.36 + wag * 0.4);
    ctx.lineTo(-r * 0.78, r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Craggy lumpy boulder-like stonefish silhouette
    const rockPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.02, -r * 0.06);
      ctx.quadraticCurveTo(r * 0.85, -r * 0.62, r * 0.36, -r * 0.56);
      ctx.quadraticCurveTo(-r * 0.08, -r * 0.74, -r * 0.54, -r * 0.54);
      ctx.quadraticCurveTo(-r * 0.96, -r * 0.38, -r * 0.92, 0.1 * r);
      ctx.quadraticCurveTo(-r * 0.76, r * 0.66, 0, r * 0.68);
      ctx.quadraticCurveTo(r * 0.76, r * 0.64, r * 1.02, -r * 0.06);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.68,
      r * 0.68,
      [
        [0, '#44403c'],
        [0.42, '#78716c'],
        [0.78, '#9a3412'],
        [1, '#292524'],
      ],
      isFlashing
    );
    rockPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      rockPath();
      ctx.clip();
      // Mossy algae & coral encrustation bumps
      ctx.fillStyle = 'rgba(101, 163, 13, 0.55)';
      ctx.beginPath();
      ctx.arc(-r * 0.18, -r * 0.26, r * 0.22, 0, Math.PI * 2);
      ctx.arc(r * 0.22, r * 0.14, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(234, 88, 12, 0.45)';
      ctx.beginPath();
      ctx.arc(-r * 0.48, r * 0.12, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 1.9;
    rockPath();
    ctx.stroke();

    // Grumpy upturned ambush mouth
    ctx.strokeStyle = '#0c0a09';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(r * 0.98, -r * 0.04);
    ctx.quadraticCurveTo(r * 0.76, r * 0.08, r * 0.66, r * 0.34);
    ctx.stroke();

    drawGlossyMarineEye(ctx, r * 0.66, -r * 0.24, r * 0.13, '#f97316', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'garden_eel') {
    // 정원장어: Slender swaying S-curved spotted ribbon eel with adorable big bright eyes
    ctx.save();
    const sway = Math.sin(phaseOffset * 2.8) * r * 0.28;
    const eelPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 0.88, -r * 0.36);
      ctx.bezierCurveTo(r * 0.22, -r * 0.44 + sway, -r * 0.22, r * 0.36 - sway, -r * 1.18, r * 0.48 + sway * 0.6);
    };
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = r * 0.44;
    eelPath();
    ctx.stroke();
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#fef3c7';
    ctx.lineWidth = r * 0.35;
    eelPath();
    ctx.stroke();
    if (!isFlashing) {
      // Classic spotted garden eel dots & dark gill patch
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = r * 0.16;
      ctx.setLineDash([2.5, 5.5]);
      eelPath();
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Rounded curious head + big golden eyes
    ctx.fillStyle = isFlashing ? '#ffffff' : '#fde68a';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(r * 0.96, -r * 0.34, r * 0.28, r * 0.22, 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawGlossyMarineEye(ctx, r * 1.02, -r * 0.4, r * 0.14, '#fbbf24', isAngry);
    ctx.restore();
    return true;
  }

  // --------------------------------------------------------------------------
  // C. SHARKS & RAYS (NEW 5 + REMODELED CLASSIC SHARKS & RAYS)
  // --------------------------------------------------------------------------
  if (id === 'tiger_shark') {
    drawVolumetricShark(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#334155',
      mid: '#64748b',
      belly: '#e2e8f0',
      eyeIris: '#f59e0b',
      stripes: 'tiger',
    });
    return true;
  }
  if (id === 'basking_shark') {
    drawVolumetricShark(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#1e293b',
      mid: '#475569',
      belly: '#cbd5e1',
      eyeIris: '#94a3b8',
      baskingMouth: true,
    });
    return true;
  }
  if (id === 'leopard_shark') {
    drawVolumetricShark(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#a16207',
      mid: '#d4b483',
      belly: '#fef9c3',
      eyeIris: '#fde047',
      stripes: 'leopard',
    });
    return true;
  }
  if (id === 'great_white_shark') {
    drawVolumetricShark(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#1e293b',
      mid: '#475569',
      belly: '#f8fafc',
      eyeIris: '#0f172a',
      megaTeeth: true,
    });
    return true;
  }
  if (id === 'megalodon') {
    drawVolumetricShark(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#0f172a',
      mid: '#334155',
      belly: '#cbd5e1',
      eyeIris: '#ef4444',
      megaTeeth: true,
    });
    return true;
  }
  if (id === 'hammerhead_shark') {
    drawVolumetricShark(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#334155',
      mid: '#64748b',
      belly: '#e2e8f0',
      eyeIris: '#facc15',
      hammerhead: true,
    });
    return true;
  }
  if (id === 'whale_shark') {
    drawVolumetricShark(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#0f172a',
      mid: '#1e3a8a',
      belly: '#e0f2fe',
      eyeIris: '#bae6fd',
      stripes: 'whale_spots',
    });
    return true;
  }
  if (id === 'reef_shark') {
    drawVolumetricShark(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#0c4a6e',
      mid: '#0284c7',
      belly: '#f0f9ff',
      eyeIris: '#38bdf8',
    });
    return true;
  }

  if (id === 'spotted_eagle_ray' || id === 'manta_ray' || id === 'stingray' || id === 'torpedo_electric_ray') {
    // High-craft volumetric Batoid rays (Spotted Eagle Ray, Giant Manta, Blue-Spotted Stingray, Torpedo Electric Ray)
    ctx.save();
    const isEagle = id === 'spotted_eagle_ray';
    const isManta = id === 'manta_ray';
    const isTorpedo = id === 'torpedo_electric_ray';
    const flap = Math.sin(phaseOffset * 2.8) * r * (isTorpedo ? 0.1 : 0.24);

    // Long whip tail (or thick muscular tail for torpedo ray)
    ctx.strokeStyle = isFlashing ? '#ffffff' : isEagle ? '#1e1b4b' : isManta ? '#0f172a' : '#334155';
    ctx.lineWidth = isTorpedo ? Math.max(4, r * 0.22) : Math.max(2, r * 0.08);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, 0);
    ctx.bezierCurveTo(
      -r * 1.35,
      wag * 0.9,
      -r * 1.85,
      -wag * 1.1,
      -r * (isEagle ? 2.45 : isTorpedo ? 1.55 : 2.05),
      wag * 0.8
    );
    ctx.stroke();

    // Sculpted wing disc
    const wingPath = () => {
      ctx.beginPath();
      if (isTorpedo) {
        // Rounded discoid electric torpedo ray body
        ctx.ellipse(r * 0.08, 0, r * 0.96, r * 0.86 + flap * 0.3, 0, 0, Math.PI * 2);
      } else {
        // Swept graceful kite/diamond batoid wings
        const span = isManta ? r * 1.32 : isEagle ? r * 1.16 : r * 0.96;
        ctx.moveTo(r * (isEagle ? 1.08 : 0.86), 0);
        ctx.quadraticCurveTo(r * 0.35, -span * 0.78 - flap, -r * 0.16, -span - flap);
        ctx.quadraticCurveTo(-r * 0.56, -span * 0.45 - flap * 0.4, -r * 0.86, 0);
        ctx.quadraticCurveTo(-r * 0.56, span * 0.45 + flap * 0.4, -r * 0.16, span + flap);
        ctx.quadraticCurveTo(r * 0.35, span * 0.78 + flap, r * (isEagle ? 1.08 : 0.86), 0);
        ctx.closePath();
      }
    };

    const dorsal = isEagle ? '#1e1b4b' : isManta ? '#0f172a' : isTorpedo ? '#3b2f2f' : '#0369a1';
    const mid = isEagle ? '#312e81' : isManta ? '#334155' : isTorpedo ? '#78716c' : '#0ea5e9';
    const rim = isEagle ? '#6366f1' : isManta ? '#94a3b8' : isTorpedo ? '#a8a29e' : '#38bdf8';
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r,
      r,
      [
        [0, rim],
        [0.35, mid],
        [0.5, dorsal],
        [0.85, mid],
        [1, rim],
      ],
      isFlashing
    );
    wingPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      wingPath();
      ctx.clip();
      if (isEagle) {
        // Iconic crisp white rings & ocelli across indigo wings
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.88)';
        ctx.lineWidth = Math.max(1.2, r * 0.045);
        for (let i = -3; i <= 3; i++) {
          for (let j = -2; j <= 2; j++) {
            const sx = j * r * 0.28 - Math.abs(i) * r * 0.08;
            const sy = i * r * 0.28;
            ctx.beginPath();
            ctx.arc(sx, sy, r * 0.075, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      } else if (isManta) {
        // Manta ray iconic pale chevron shoulder markings
        ctx.fillStyle = 'rgba(226, 232, 240, 0.5)';
        ctx.beginPath();
        ctx.moveTo(r * 0.56, -r * 0.14);
        ctx.quadraticCurveTo(r * 0.25, -r * 0.62, -r * 0.06, -r * 0.54);
        ctx.quadraticCurveTo(r * 0.16, -r * 0.26, r * 0.56, -r * 0.14);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(r * 0.56, r * 0.14);
        ctx.quadraticCurveTo(r * 0.25, r * 0.62, -r * 0.06, r * 0.54);
        ctx.quadraticCurveTo(r * 0.16, r * 0.26, r * 0.56, r * 0.14);
        ctx.fill();
      } else if (isTorpedo) {
        // Marbled electric organ lobes + pulsing neon-cyan bioelectric crackle
        ctx.fillStyle = 'rgba(56, 189, 248, 0.25)';
        ctx.beginPath();
        ctx.ellipse(r * 0.22, -r * 0.34, r * 0.34, r * 0.22, -0.3, 0, Math.PI * 2);
        ctx.ellipse(r * 0.22, r * 0.34, r * 0.34, r * 0.22, 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isAngry ? '#22d3ee' : 'rgba(56, 189, 248, 0.72)';
        ctx.lineWidth = 1.6;
        const pulse = Math.sin(phaseOffset * 9) * 3;
        ctx.beginPath();
        ctx.moveTo(r * 0.4, -r * 0.4);
        ctx.lineTo(r * 0.15, -r * 0.25 + pulse);
        ctx.lineTo(-r * 0.1, -r * 0.42);
        ctx.moveTo(r * 0.4, r * 0.4);
        ctx.lineTo(r * 0.15, r * 0.25 - pulse);
        ctx.lineTo(-r * 0.1, r * 0.42);
        ctx.stroke();
      } else {
        // Blue-spotted reef stingray glowing neon-blue ocelli
        ctx.fillStyle = '#38bdf8';
        for (let i = -2; i <= 2; i++) {
          for (let j = -2; j <= 1; j++) {
            ctx.beginPath();
            ctx.arc(j * r * 0.28 + r * 0.1, i * r * 0.26, r * 0.085, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      drawWetSpecularSheen(ctx, r * 0.14, 0, r * 0.58, r * 0.28, 0, 0.22);
      ctx.restore();
    }

    ctx.strokeStyle = 'rgba(2, 6, 23, 0.78)';
    ctx.lineWidth = 1.8;
    wingPath();
    ctx.stroke();

    // Manta cephalic horn lobes
    if (isManta) {
      ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
      ctx.beginPath();
      ctx.moveTo(r * 0.78, -r * 0.24);
      ctx.quadraticCurveTo(r * 1.18, -r * 0.36, r * 1.15, -r * 0.12);
      ctx.lineTo(r * 0.84, -r * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(r * 0.78, r * 0.24);
      ctx.quadraticCurveTo(r * 1.18, r * 0.36, r * 1.15, r * 0.12);
      ctx.lineTo(r * 0.84, r * 0.08);
      ctx.closePath();
      ctx.fill();
    }

    drawGlossyMarineEye(ctx, r * 0.56, -r * 0.2, Math.max(2.4, r * 0.085), '#fde047', isAngry);
    drawGlossyMarineEye(ctx, r * 0.56, r * 0.2, Math.max(2.4, r * 0.085), '#fde047', isAngry);
    ctx.restore();
    return true;
  }

  // --------------------------------------------------------------------------
  // D. CEPHALOPODS, CRUSTACEANS, CHELICERATES, ECHINODERMS, CNIDARIANS & MOLLUSKS (NEW 9 + REMODELED)
  // --------------------------------------------------------------------------
  if (id === 'cuttlefish_reef') {
    // 갑오징어: Shimmering zebra-wave mantle, undulating lateral skirt fin, iconic W-pupil, bunched feeding arms
    ctx.save();
    // Undulating translucent lateral skirt fin
    ctx.fillStyle = isFlashing ? '#ffffff' : 'rgba(254, 240, 138, 0.65)';
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-r * 1.16, 0);
    for (let x = -1.16; x <= 0.45; x += 0.16) {
      const yOff = -r * 0.58 - Math.sin(x * 7 + phaseOffset * 6) * r * 0.1;
      ctx.lineTo(r * x, yOff);
    }
    for (let x = 0.45; x >= -1.16; x -= 0.16) {
      const yOff = r * 0.58 + Math.sin(x * 7 + phaseOffset * 6) * r * 0.1;
      ctx.lineTo(r * x, yOff);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bunched forward arms
    for (let i = -2; i <= 2; i++) {
      ctx.strokeStyle = isFlashing ? '#ffffff' : '#92400e';
      ctx.lineWidth = Math.max(2.4, r * 0.13);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(r * 0.62, i * r * 0.11);
      ctx.quadraticCurveTo(
        r * 1.05,
        i * r * 0.18 + Math.sin(phaseOffset * 5 + i) * 3,
        r * 1.32,
        i * r * 0.14
      );
      ctx.stroke();
    }

    // Broad volumetric cuttlefish mantle
    const mantlePath = () => {
      ctx.beginPath();
      ctx.ellipse(-r * 0.22, 0, r * 0.92, r * 0.54, 0, 0, Math.PI * 2);
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.55,
      r * 0.55,
      [
        [0, '#451a03'],
        [0.4, '#b45309'],
        [0.75, '#f59e0b'],
        [1, '#fef3c7'],
      ],
      isFlashing
    );
    mantlePath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      mantlePath();
      ctx.clip();
      // Traveling chromatophore zebra light waves
      const waveShift = (phaseOffset * 24) % (r * 0.42);
      ctx.strokeStyle = 'rgba(254, 249, 195, 0.68)';
      ctx.lineWidth = Math.max(2.2, r * 0.11);
      for (let i = -4; i <= 4; i++) {
        const x = i * r * 0.32 + waveShift - r * 0.2;
        ctx.beginPath();
        ctx.moveTo(x, -r * 0.6);
        ctx.quadraticCurveTo(x - r * 0.14, 0, x, r * 0.6);
        ctx.stroke();
      }
      drawWetSpecularSheen(ctx, -r * 0.22, -r * 0.24, r * 0.62, r * 0.16, 0, 0.28);
      ctx.restore();
    }
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 1.6;
    mantlePath();
    ctx.stroke();

    // Signature golden cuttlefish eye with W-shaped pupil
    drawGlossyMarineEye(ctx, r * 0.52, -r * 0.18, r * 0.17, '#fef08a', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'chambered_nautilus') {
    // 앵무조개: Pearlescent Fibonacci logarithmic spiral shell with flame-orange stripes & hood + delicate tentacle crown
    ctx.save();
    // Crown of delicate cirri tentacles extending forward
    for (let i = -4; i <= 4; i++) {
      ctx.strokeStyle = isFlashing ? '#ffffff' : i % 2 === 0 ? '#fed7aa' : '#fdba74';
      ctx.lineWidth = Math.max(1.5, r * 0.065);
      ctx.lineCap = 'round';
      const tw = Math.sin(phaseOffset * 4.5 + i * 0.8) * 4;
      ctx.beginPath();
      ctx.moveTo(r * 0.42, r * 0.12 + i * r * 0.075);
      ctx.quadraticCurveTo(r * 0.96, r * 0.18 + i * r * 0.11 + tw, r * 1.38, r * 0.24 + i * r * 0.12 - tw * 0.6);
      ctx.stroke();
    }

    // Pearlescent spiral shell
    const shellPath = () => {
      ctx.beginPath();
      ctx.arc(-r * 0.1, -r * 0.04, r * 0.86, 0, Math.PI * 2);
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.9,
      r * 0.84,
      [
        [0, '#fff7ed'],
        [0.45, '#ffedd5'],
        [0.85, '#fed7aa'],
        [1, '#c2410c'],
      ],
      isFlashing
    );
    shellPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      shellPath();
      ctx.clip();
      // Tiger-flame brown/rust radial stripes radiating from umbilicus
      ctx.strokeStyle = '#9a3412';
      ctx.lineWidth = Math.max(2.6, r * 0.13);
      for (let i = 0; i < 11; i++) {
        const ang = -Math.PI * 0.95 + i * 0.42;
        ctx.beginPath();
        ctx.moveTo(-r * 0.08, 0);
        ctx.quadraticCurveTo(
          -r * 0.08 + Math.cos(ang + 0.25) * r * 0.48,
          Math.sin(ang + 0.25) * r * 0.48,
          -r * 0.08 + Math.cos(ang) * r * 0.94,
          Math.sin(ang) * r * 0.94
        );
        ctx.stroke();
      }
      // Logarithmic Fibonacci golden spiral groove
      ctx.strokeStyle = '#431407';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      for (let t = 0; t <= Math.PI * 3.8; t += 0.16) {
        const rad = r * 0.05 * Math.exp(0.24 * t);
        const sx = -r * 0.08 + Math.cos(t) * rad;
        const sy = -r * 0.02 + Math.sin(t) * rad;
        if (t === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
      drawWetSpecularSheen(ctx, -r * 0.28, -r * 0.42, r * 0.42, r * 0.22, -0.45, 0.38);
      ctx.restore();
    }
    ctx.strokeStyle = '#431407';
    ctx.lineWidth = 1.9;
    shellPath();
    ctx.stroke();

    // Fleshy protective hood & primitive pinhole eye
    ctx.fillStyle = isFlashing ? '#ffffff' : '#ea580c';
    ctx.beginPath();
    ctx.ellipse(r * 0.54, -r * 0.24, r * 0.36, r * 0.2, 0.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawGlossyMarineEye(ctx, r * 0.56, r * 0.06, r * 0.16, '#fef3c7', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'blue_ringed_octopus' || id === 'giant_octopus') {
    // 파란고리문어 & 대왕문어: Volumetric domed mantle + 8 sinuous sucker-lined arms + neon-blue warning rings
    ctx.save();
    const isBlueRing = id === 'blue_ringed_octopus';
    const pulse = 0.55 + 0.45 * Math.sin(phaseOffset * (isAngry ? 11 : 5));

    // 8 sinuous sucker-lined tentacles
    for (let i = 0; i < 8; i++) {
      const spread = (i - 3.5) * 0.27;
      const sway = Math.sin(phaseOffset * 3.4 + i * 0.85) * r * 0.22;
      const startX = r * 0.12;
      const startY = spread * r * 0.5;
      const endX = r * (isBlueRing ? 1.28 : 1.52) - Math.abs(spread) * r * 0.38;
      const endY = spread * r * 1.15 + sway;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = Math.max(4, r * 0.22);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(r * 0.72, startY + sway * 0.8, endX, endY);
      ctx.stroke();
      ctx.strokeStyle = isFlashing ? '#ffffff' : isBlueRing ? '#eab308' : '#b91c1c';
      ctx.lineWidth = Math.max(2.6, r * 0.16);
      ctx.stroke();
      // Pale sucker pads along arms
      if (!isFlashing) {
        ctx.fillStyle = isBlueRing ? '#fef9c3' : '#fecaca';
        for (let s = 1; s <= 4; s++) {
          const t = s / 5;
          const sx = startX + (endX - startX) * t;
          const sy = startY + (endY - startY) * t + sway * 0.25;
          ctx.beginPath();
          ctx.arc(sx, sy + r * 0.05, Math.max(1.2, r * 0.045), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Domed bulbous cephalopod mantle
    const headPath = () => {
      ctx.beginPath();
      ctx.ellipse(-r * 0.34, -r * 0.14, r * 0.72, r * 0.56, -0.25, 0, Math.PI * 2);
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.72,
      r * 0.45,
      isBlueRing
        ? [
            [0, '#a16207'],
            [0.45, '#eab308'],
            [1, '#fef08a'],
          ]
        : [
            [0, '#7f1d1d'],
            [0.45, '#dc2626'],
            [1, '#fca5a5'],
          ],
      isFlashing
    );
    headPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      headPath();
      ctx.clip();
      if (isBlueRing) {
        // Flashing iridescent electric-cyan rings with dark halos!
        const rings: Array<[number, number, number]> = [
          [-0.64, -0.34, 0.14],
          [-0.28, -0.44, 0.13],
          [-0.5, 0.06, 0.13],
          [-0.1, -0.1, 0.14],
          [-0.76, -0.02, 0.11],
        ];
        for (const [rx, ry, rr] of rings) {
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(r * rx, r * ry, r * rr * 1.25, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = `rgba(34, 211, 238, ${0.55 + pulse * 0.45})`;
          ctx.lineWidth = Math.max(1.8, r * 0.065);
          ctx.beginPath();
          ctx.arc(r * rx, r * ry, r * rr * 0.85, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        // Giant octopus mottled crimson skin texture
        ctx.fillStyle = 'rgba(254, 202, 202, 0.28)';
        for (let i = 0; i < 6; i++) {
          ctx.beginPath();
          ctx.arc(-r * (0.1 + i * 0.14), -r * 0.25 + (i % 2) * r * 0.22, r * 0.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawWetSpecularSheen(ctx, -r * 0.42, -r * 0.4, r * 0.42, r * 0.18, -0.3, 0.3);
      ctx.restore();
    }
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    headPath();
    ctx.stroke();

    drawGlossyMarineEye(ctx, r * 0.24, -r * 0.2, Math.max(2.6, r * 0.15), isBlueRing ? '#38bdf8' : '#fef08a', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'american_lobster' || id === 'mantis_shrimp') {
    // 바닷가재(랍스터) & 공작 갯가재(맨티스 쉬림프): Articulated segmented armored carapace, long sweeping antennae & claws/punchers
    ctx.save();
    const isMantis = id === 'mantis_shrimp';
    const snap = Math.sin(phaseOffset * (isAngry ? 10 : 3.6)) * 0.22;

    // Sweeping whip antennae
    ctx.strokeStyle = isFlashing ? '#ffffff' : isMantis ? '#fb7185' : '#ef4444';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(r * 0.88, -r * 0.12);
    ctx.quadraticCurveTo(r * 1.48, -r * 0.62, r * 1.85, -r * 0.42 + wag * 0.5);
    ctx.moveTo(r * 0.88, r * 0.08);
    ctx.quadraticCurveTo(r * 1.46, r * 0.42, r * 1.82, r * 0.26 - wag * 0.5);
    ctx.stroke();

    // Articulated walking legs
    ctx.strokeStyle = isFlashing ? '#ffffff' : isMantis ? '#f97316' : '#991b1b';
    ctx.lineWidth = Math.max(1.8, r * 0.075);
    for (let i = 0; i < 4; i++) {
      const lx = r * (0.45 - i * 0.22);
      const legWave = Math.sin(phaseOffset * 5 + i) * 3;
      ctx.beginPath();
      ctx.moveTo(lx, r * 0.22);
      ctx.lineTo(lx - r * 0.1, r * 0.64 + legWave);
      ctx.lineTo(lx + r * 0.06, r * 0.84 + legWave);
      ctx.stroke();
    }

    // Fan telson tail
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.92, -r * 0.12);
        ctx.quadraticCurveTo(-r * 1.48, -r * 0.46 + wag * 0.6, -r * 1.54, wag * 0.65);
        ctx.quadraticCurveTo(-r * 1.48, r * 0.46 + wag * 0.6, -r * 0.92, r * 0.12);
        ctx.closePath();
      },
      isMantis ? '#2563eb' : '#991b1b',
      isMantis ? '#f43f5e' : '#f97316',
      -r * 0.92,
      0,
      -r * 1.54,
      0,
      -r * 0.94,
      0,
      [
        [-r * 1.44, -r * 0.3 + wag * 0.5],
        [-r * 1.46, wag * 0.6],
        [-r * 1.44, r * 0.3 + wag * 0.5],
      ],
      isFlashing
    );

    // 5 Segmented Armored Plates (Abdomen + Cephalothorax)
    for (let seg = 4; seg >= 0; seg--) {
      const sx = -r * 0.8 + seg * r * 0.32;
      const rx = seg === 4 ? r * 0.52 : r * 0.28;
      const ry = seg === 4 ? r * 0.42 : r * (0.28 + seg * 0.035);
      ctx.fillStyle = makeRichBodyGrad(
        ctx,
        -ry,
        ry,
        isMantis
          ? [
              [0, '#047857'],
              [0.35, '#10b981'],
              [0.72, '#06b6d4'],
              [1, '#f97316'],
            ]
          : [
              [0, '#7f1d1d'],
              [0.42, '#dc2626'],
              [0.82, '#f97316'],
              [1, '#fed7aa'],
            ],
        isFlashing
      );
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(sx, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!isFlashing) {
        drawWetSpecularSheen(ctx, sx, -ry * 0.45, rx * 0.65, ry * 0.24, 0, 0.32);
      }
    }

    // Massive Asymmetric Crusher Claw (Lobster) OR Rainbow Raptorial Club Punchers (Mantis Shrimp)
    if (isMantis) {
      ctx.fillStyle = isFlashing ? '#ffffff' : '#ec4899';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(r * 0.92, r * 0.24, r * 0.34, r * 0.2, -0.3 + snap, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Stalked iridescent compound eyes
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(r * 0.78, -r * 0.22);
      ctx.lineTo(r * 0.96, -r * 0.46);
      ctx.stroke();
      drawGlossyMarineEye(ctx, r * 0.98, -r * 0.48, r * 0.16, '#22d3ee', isAngry);
    } else {
      ctx.save();
      ctx.translate(r * 0.84, r * 0.08);
      ctx.rotate(snap);
      ctx.fillStyle = isFlashing ? '#ffffff' : '#dc2626';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.7;
      // Upper heavy crusher pincer
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(r * 0.38, -r * 0.38, r * 0.76, -r * 0.12);
      ctx.lineTo(r * 0.32, r * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Lower pincer blade
      ctx.beginPath();
      ctx.moveTo(0, r * 0.06);
      ctx.quadraticCurveTo(r * 0.36, r * 0.36, r * 0.72, r * 0.16);
      ctx.lineTo(r * 0.28, r * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      drawGlossyMarineEye(ctx, r * 0.78, -r * 0.22, r * 0.12, '#0f172a', isAngry);
    }
    ctx.restore();
    return true;
  }

  if (id === 'horseshoe_crab') {
    // 투구게: Sculpted domed bronze prosoma helmet, hinged opisthosoma with marginal spines, long spear telson tail
    ctx.save();
    // Long rigid telson tail spine
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#78350f';
    ctx.lineWidth = Math.max(2.6, r * 0.12);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.66, 0);
    ctx.lineTo(-r * 1.82, wag * 0.4);
    ctx.stroke();

    // Hinged spiny opisthosoma abdomen
    ctx.fillStyle = isFlashing ? '#ffffff' : '#92400e';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-r * 0.08, -r * 0.56);
    ctx.lineTo(-r * 0.78, -r * 0.34);
    ctx.lineTo(-r * 0.88, 0);
    ctx.lineTo(-r * 0.78, r * 0.34);
    ctx.lineTo(-r * 0.08, r * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Iconic U-shaped bronze horseshoe helmet (prosoma)
    const helmPath = () => {
      ctx.beginPath();
      ctx.arc(r * 0.16, 0, r * 0.88, -Math.PI * 0.62, Math.PI * 0.62);
      ctx.lineTo(-r * 0.18, r * 0.56);
      ctx.quadraticCurveTo(r * 0.08, 0, -r * 0.18, -r * 0.56);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.88,
      r * 0.88,
      [
        [0, '#78350f'],
        [0.36, '#b45309'],
        [0.64, '#d97706'],
        [1, '#451a03'],
      ],
      isFlashing
    );
    helmPath();
    ctx.fill();
    if (!isFlashing) {
      ctx.save();
      helmPath();
      ctx.clip();
      // Raised central dorsal carapace keel
      ctx.strokeStyle = 'rgba(254, 243, 199, 0.35)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(r * 0.72, 0);
      ctx.lineTo(-r * 0.08, 0);
      ctx.stroke();
      drawWetSpecularSheen(ctx, r * 0.42, -r * 0.32, r * 0.42, r * 0.18, -0.35, 0.34);
      ctx.restore();
    }
    ctx.strokeStyle = '#292524';
    ctx.lineWidth = 1.9;
    helmPath();
    ctx.stroke();

    drawGlossyMarineEye(ctx, r * 0.42, -r * 0.38, r * 0.1, '#fde68a', isAngry);
    drawGlossyMarineEye(ctx, r * 0.42, r * 0.38, r * 0.1, '#fde68a', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'crown_sea_star') {
    // 불가사리: Volumetric sculpted 5-arm scarlet-amber starfish with textured spines & central boss
    ctx.save();
    ctx.rotate(Math.sin(phaseOffset * 1.4) * 0.12);
    const starPath = () => {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const rad = i % 2 === 0 ? r * 1.15 : r * 0.46;
        const x = Math.cos(ang) * rad;
        const y = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    };
    const sg = ctx.createRadialGradient(-r * 0.15, -r * 0.15, r * 0.08, 0, 0, r * 1.15);
    sg.addColorStop(0, '#fef08a');
    sg.addColorStop(0.32, '#f97316');
    sg.addColorStop(0.75, '#dc2626');
    sg.addColorStop(1, '#7f1d1d');
    ctx.fillStyle = isFlashing ? '#ffffff' : sg;
    starPath();
    ctx.fill();
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Raised calcareous bead rows along each of the 5 arms
    if (!isFlashing) {
      ctx.fillStyle = '#fef3c7';
      for (let arm = 0; arm < 5; arm++) {
        const ang = (arm * Math.PI * 2) / 5 - Math.PI / 2;
        for (let d = 1; d <= 4; d++) {
          const dist = r * (0.18 + d * 0.2);
          ctx.beginPath();
          ctx.arc(Math.cos(ang) * dist, Math.sin(ang) * dist, Math.max(1.3, r * (0.085 - d * 0.012)), 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.restore();
    return true;
  }

  if (id === 'blue_glaucus_slug') {
    // 푸른갯민숭달팽이 (블루 드래곤): Iridescent sapphire-silver pelagic nudibranch with 3 pairs of feathered cerata wings
    ctx.save();
    const flutter = Math.sin(phaseOffset * 4.2) * r * 0.14;
    // 3 pairs of radiating feathered sapphire cerata wings
    const wingPairs: Array<[number, number, number]> = [
      [0.36, 0.95, 5],
      [-0.12, 0.78, 4],
      [-0.58, 0.56, 3],
    ];
    for (const [wx, span, feathers] of wingPairs) {
      for (const side of [-1, 1]) {
        for (let f = 0; f < feathers; f++) {
          const t = (f / Math.max(1, feathers - 1)) - 0.5;
          ctx.strokeStyle = isFlashing ? '#ffffff' : f % 2 === 0 ? '#1d4ed8' : '#38bdf8';
          ctx.lineWidth = Math.max(2, r * 0.1);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(r * wx, side * r * 0.14);
          ctx.quadraticCurveTo(
            r * (wx - 0.12 + t * 0.22),
            side * r * (span * 0.62) + side * flutter,
            r * (wx - 0.24 + t * 0.45),
            side * r * span + side * flutter
          );
          ctx.stroke();
        }
      }
    }
    // Tapering metallic silver-cobalt dragon body
    const slugPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.05, 0);
      ctx.quadraticCurveTo(r * 0.52, -r * 0.34, -r * 0.18, -r * 0.24);
      ctx.quadraticCurveTo(-r * 0.88, -r * 0.12, -r * 1.38, wag * 0.45);
      ctx.quadraticCurveTo(-r * 0.88, r * 0.12, -r * 0.18, r * 0.24);
      ctx.quadraticCurveTo(r * 0.52, r * 0.34, r * 1.05, 0);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.32,
      r * 0.32,
      [
        [0, '#1e3a8a'],
        [0.3, '#e0f2fe'],
        [0.5, '#ffffff'],
        [0.7, '#38bdf8'],
        [1, '#1e3a8a'],
      ],
      isFlashing
    );
    slugPath();
    ctx.fill();
    ctx.strokeStyle = '#1e3a8a';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
    return true;
  }

  if (id === 'moon_jellyfish_real') {
    // 보름달물해파리: Opalescent translucent dome bell + 4 luminous pink-violet horseshoe clover gonads + delicate silk ribbons
    ctx.save();
    const pulse = Math.sin(phaseOffset * 2.8);
    const bellW = r * (0.94 + pulse * 0.08);
    const bellH = r * (0.64 - pulse * 0.06);

    // Delicate translucent trailing oral arms & marginal fringe
    for (let i = -4; i <= 4; i++) {
      const tx = i * r * 0.17;
      const sway = Math.sin(phaseOffset * 3.2 + i * 0.7) * r * 0.18;
      ctx.strokeStyle = isFlashing
        ? '#ffffff'
        : Math.abs(i) <= 1
        ? 'rgba(244, 114, 182, 0.62)'
        : 'rgba(224, 242, 254, 0.48)';
      ctx.lineWidth = Math.abs(i) <= 1 ? Math.max(2.2, r * 0.1) : 1.1;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(tx, r * 0.1);
      ctx.bezierCurveTo(
        tx + sway,
        r * 0.65,
        tx - sway,
        r * 1.05,
        tx + sway * 0.6,
        r * (Math.abs(i) <= 1 ? 1.48 : 1.18)
      );
      ctx.stroke();
    }

    // Translucent opalescent dome bell
    const bellGrad = ctx.createRadialGradient(-r * 0.18, -r * 0.38, r * 0.1, 0, -r * 0.1, bellW);
    bellGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    bellGrad.addColorStop(0.55, 'rgba(186, 230, 253, 0.65)');
    bellGrad.addColorStop(1, 'rgba(129, 140, 248, 0.45)');
    ctx.fillStyle = isFlashing ? '#ffffff' : bellGrad;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-bellW, r * 0.14);
    ctx.bezierCurveTo(-bellW * 1.02, -bellH * 1.25, bellW * 1.02, -bellH * 1.25, bellW, r * 0.14);
    ctx.quadraticCurveTo(0, r * 0.28, -bellW, r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Signature 4 glowing pink-violet clover horseshoe rings inside bell!
    if (!isFlashing) {
      ctx.strokeStyle = '#f472b6';
      ctx.lineWidth = Math.max(2, r * 0.085);
      const offsets: Array<[number, number]> = [
        [-0.22, -0.26],
        [0.22, -0.26],
        [-0.14, -0.06],
        [0.14, -0.06],
      ];
      for (const [ox, oy] of offsets) {
        ctx.beginPath();
        ctx.arc(r * ox, r * oy, r * 0.13, 0.25, Math.PI * 1.85);
        ctx.stroke();
      }
      drawWetSpecularSheen(ctx, -r * 0.24, -r * 0.36, r * 0.36, r * 0.12, -0.32, 0.45);
    }
    ctx.restore();
    return true;
  }

  // --------------------------------------------------------------------------
  // E. MARINE MAMMALS & REPTILES (NEW 6 + REMODELED WHALES, DOLPHIN, TURTLE, PENGUIN)
  // --------------------------------------------------------------------------
  if (id === 'sea_otter') {
    // 해달: Plush chestnut-brown sea otter floating playfully with creamy whiskered face & cradling a pearlescent clam shell!
    ctx.save();
    // Rudder tail
    ctx.fillStyle = isFlashing ? '#ffffff' : '#57361e';
    ctx.strokeStyle = '#27170d';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, r * 0.08);
    ctx.quadraticCurveTo(-r * 1.38, r * 0.22 + wag * 0.4, -r * 1.48, -r * 0.02 + wag * 0.5);
    ctx.quadraticCurveTo(-r * 1.15, -r * 0.24, -r * 0.72, -r * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Plush rounded otter body
    const bodyPath = () => {
      ctx.beginPath();
      ctx.ellipse(-r * 0.06, r * 0.08, r * 0.88, r * 0.46, 0, 0, Math.PI * 2);
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.42,
      r * 0.56,
      [
        [0, '#451a03'],
        [0.45, '#78350f'],
        [0.85, '#92400e'],
        [1, '#b45309'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();
    ctx.strokeStyle = '#27170d';
    ctx.lineWidth = 1.7;
    ctx.stroke();

    // Fluffy creamy-tan otter head & cute rounded ears
    ctx.fillStyle = isFlashing ? '#ffffff' : '#d6b48a';
    ctx.beginPath();
    ctx.arc(r * 0.72, -r * 0.14, r * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isFlashing ? '#ffffff' : '#78350f';
    ctx.beginPath();
    ctx.arc(r * 0.54, -r * 0.44, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dark button nose & white whiskers
    if (!isFlashing) {
      ctx.fillStyle = '#1c1917';
      ctx.beginPath();
      ctx.ellipse(r * 1.0, -r * 0.1, r * 0.09, r * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.1;
      for (let w = -1; w <= 1; w++) {
        ctx.beginPath();
        ctx.moveTo(r * 0.94, -r * 0.04 + w * 2.5);
        ctx.lineTo(r * 1.24, -r * 0.02 + w * 5.5);
        ctx.stroke();
      }
    }

    // Pearlescent scallop clam shell cradled affectionately against otter chest with little brown paws!
    if (!isFlashing) {
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(r * 0.24, r * 0.36, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Little paws holding the shell
      ctx.fillStyle = '#451a03';
      ctx.beginPath();
      ctx.ellipse(r * 0.42, r * 0.36, r * 0.12, r * 0.09, -0.3, 0, Math.PI * 2);
      ctx.ellipse(r * 0.06, r * 0.36, r * 0.12, r * 0.09, 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    drawGlossyMarineEye(ctx, r * 0.82, -r * 0.22, r * 0.11, '#1c1917', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'walrus_arctic') {
    // 바다코끼리: Massive wrinkled cinnamon-brown Arctic pinniped with bushy bristled mustache & twin long ivory tusks!
    ctx.save();
    // Broad hind flippers
    ctx.fillStyle = isFlashing ? '#ffffff' : '#573624';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-r * 0.88, -r * 0.08);
    ctx.lineTo(-r * 1.38, -r * 0.38 + wag * 0.45);
    ctx.lineTo(-r * 1.28, wag * 0.4);
    ctx.lineTo(-r * 1.38, r * 0.38 + wag * 0.45);
    ctx.lineTo(-r * 0.88, r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bulky heavy blubber hull
    const hullPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 0.94, -r * 0.2);
      ctx.quadraticCurveTo(r * 0.55, -r * 0.72, -r * 0.16, -r * 0.64);
      ctx.quadraticCurveTo(-r * 0.88, -r * 0.48, -r * 0.96, 0.05 * r);
      ctx.quadraticCurveTo(-r * 0.84, r * 0.56, r * 0.08, r * 0.64);
      ctx.quadraticCurveTo(r * 0.82, r * 0.6, r * 0.94, -r * 0.2);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.68,
      r * 0.64,
      [
        [0, '#573624'],
        [0.45, '#8c5a3c'],
        [0.85, '#b07b5c'],
        [1, '#573624'],
      ],
      isFlashing
    );
    hullPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      hullPath();
      ctx.clip();
      // Thick neck skin folds
      ctx.strokeStyle = 'rgba(28, 25, 23, 0.36)';
      ctx.lineWidth = 2.0;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.arc(r * (0.46 - i * 0.16), 0, r * 0.44, -0.7, 0.8);
        ctx.stroke();
      }
      drawWetSpecularSheen(ctx, 0, -r * 0.38, r * 0.62, r * 0.18, -0.05, 0.24);
      ctx.restore();
    }
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 1.9;
    hullPath();
    ctx.stroke();

    // Twin iconic long ivory tusks!
    ctx.fillStyle = isFlashing ? '#ffffff' : '#fefce8';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.6;
    for (const dx of [0, -r * 0.16]) {
      ctx.beginPath();
      ctx.moveTo(r * 0.86 + dx, r * 0.16);
      ctx.quadraticCurveTo(r * 0.96 + dx, r * 0.64, r * 0.82 + dx, r * 0.98);
      ctx.quadraticCurveTo(r * 0.72 + dx, r * 0.56, r * 0.74 + dx, r * 0.16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Bushy bristled walrus snout/mustache cushion
    ctx.fillStyle = isFlashing ? '#ffffff' : '#d6b48a';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(r * 0.88, r * 0.08, r * 0.26, r * 0.22, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Broad front pectoral flipper
    ctx.fillStyle = isFlashing ? '#ffffff' : '#6c422c';
    ctx.beginPath();
    ctx.ellipse(r * 0.22, r * 0.46 + finFlutter * 0.4, r * 0.34, r * 0.16, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawGlossyMarineEye(ctx, r * 0.72, -r * 0.22, Math.max(2.6, r * 0.095), '#fde68a', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'dugong_manatee' || id === 'harbor_seal') {
    // 듀공 (sea cow with notched fluke & gentle whiskered snout) & 점박이물범 (spotted harbor seal)
    ctx.save();
    const isDugong = id === 'dugong_manatee';
    // Tail fluke (notched whale-like fluke for Dugong, twin flippers for Seal)
    ctx.fillStyle = isFlashing ? '#ffffff' : isDugong ? '#64748b' : '#475569';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(-r * 0.86, 0);
    ctx.quadraticCurveTo(-r * 1.38, -r * 0.46 + wag * 0.6, -r * 1.46, -r * 0.34 + wag * 0.6);
    ctx.lineTo(-r * 1.18, wag * 0.4);
    ctx.lineTo(-r * 1.46, r * 0.34 + wag * 0.6);
    ctx.quadraticCurveTo(-r * 1.38, r * 0.46 + wag * 0.6, -r * 0.86, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.06, isDugong ? r * 0.12 : -r * 0.04);
      ctx.quadraticCurveTo(r * 0.76, -r * 0.56, 0, -r * 0.58);
      ctx.quadraticCurveTo(-r * 0.76, -r * 0.48, -r * 0.98, 0);
      ctx.quadraticCurveTo(-r * 0.76, r * 0.52, 0.04 * r, r * 0.58);
      ctx.quadraticCurveTo(r * 0.78, r * 0.58, r * 1.06, isDugong ? r * 0.12 : -r * 0.04);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.58,
      r * 0.58,
      isDugong
        ? [
            [0, '#475569'],
            [0.45, '#94a3b8'],
            [0.85, '#cbd5e1'],
            [1, '#e2e8f0'],
          ]
        : [
            [0, '#334155'],
            [0.45, '#94a3b8'],
            [0.85, '#e2e8f0'],
            [1, '#f8fafc'],
          ],
      isFlashing
    );
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      if (!isDugong) {
        // Adorable spotted harbor seal ring spots
        ctx.fillStyle = 'rgba(15, 23, 42, 0.56)';
        const spots: Array<[number, number, number]> = [
          [0.24, -0.26, 0.08],
          [-0.08, -0.32, 0.09],
          [-0.42, -0.22, 0.085],
          [0.06, 0.08, 0.075],
          [-0.28, 0.12, 0.09],
          [-0.64, -0.02, 0.07],
        ];
        for (const [sx, sy, sr] of spots) {
          ctx.beginPath();
          ctx.arc(r * sx, r * sy, r * sr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      drawWetSpecularSheen(ctx, 0, -r * 0.34, r * 0.64, r * 0.16, -0.05, 0.28);
      ctx.restore();
    }
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.7;
    bodyPath();
    ctx.stroke();

    // Pectoral flipper
    ctx.fillStyle = isFlashing ? '#ffffff' : '#64748b';
    ctx.beginPath();
    ctx.ellipse(r * 0.24, r * 0.42 + finFlutter * 0.35, r * 0.32, r * 0.14, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Whiskers
    if (!isFlashing) {
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.85)';
      ctx.lineWidth = 1.1;
      for (let w = -1; w <= 1; w++) {
        ctx.beginPath();
        ctx.moveTo(r * 0.92, r * 0.14 + w * 2.5);
        ctx.lineTo(r * 1.24, r * 0.18 + w * 5);
        ctx.stroke();
      }
    }
    drawGlossyMarineEye(ctx, r * 0.68, -r * 0.16, Math.max(2.6, r * 0.13), '#0f172a', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'bottlenose_dolphin' || id === 'spinner_dolphin') {
    // 큰돌고래 & 스피너 돌고래: Sleek glossy hydrodynamic dolphin with curved falcate dorsal & smiling rostrum
    ctx.save();
    const isSpinner = id === 'spinner_dolphin';
    const tailY = wag * 0.9;
    // Horizontal crescent fluke
    ctx.fillStyle = isFlashing ? '#ffffff' : '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.92, tailY * 0.3);
    ctx.quadraticCurveTo(-r * 1.46, -r * 0.44 + tailY, -r * 1.54, -r * 0.34 + tailY);
    ctx.lineTo(-r * 1.24, tailY * 0.7);
    ctx.lineTo(-r * 1.54, r * 0.36 + tailY);
    ctx.quadraticCurveTo(-r * 1.46, r * 0.44 + tailY, -r * 0.92, tailY * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Curved falcate dorsal fin
    ctx.fillStyle = isFlashing ? '#ffffff' : isSpinner ? '#1e3a8a' : '#334155';
    ctx.beginPath();
    ctx.moveTo(r * 0.16, -r * 0.42);
    ctx.quadraticCurveTo(-r * 0.04, -r * 1.04, -r * 0.32, -r * 0.92);
    ctx.quadraticCurveTo(-r * 0.16, -r * 0.56, -r * 0.28, -r * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sleek dolphin hull with distinct melon & bottle beak rostrum
    const hullPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.38, r * 0.08);
      ctx.quadraticCurveTo(r * 1.04, -r * 0.02, r * 0.86, -r * 0.34);
      ctx.quadraticCurveTo(r * 0.35, -r * 0.62, -r * 0.32, -r * 0.44);
      ctx.quadraticCurveTo(-r * 0.82, -r * 0.22, -r * 1.04, tailY * 0.32 - 3);
      ctx.lineTo(-r * 1.04, tailY * 0.32 + 3);
      ctx.quadraticCurveTo(-r * 0.68, r * 0.34, r * 0.24, r * 0.46);
      ctx.quadraticCurveTo(r * 0.86, r * 0.44, r * 1.38, r * 0.16);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.58,
      r * 0.5,
      isSpinner
        ? [
            [0, '#1e3a8a'],
            [0.42, '#64748b'],
            [0.72, '#e2e8f0'],
            [1, '#ffffff'],
          ]
        : [
            [0, '#334155'],
            [0.45, '#64748b'],
            [0.78, '#cbd5e1'],
            [1, '#f8fafc'],
          ],
      isFlashing
    );
    hullPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      hullPath();
      ctx.clip();
      drawWetSpecularSheen(ctx, r * 0.08, -r * 0.34, r * 0.72, r * 0.14, -0.06, 0.34);
      ctx.restore();
    }
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    hullPath();
    ctx.stroke();

    // Smiling mouth line
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(r * 1.35, r * 0.12);
    ctx.quadraticCurveTo(r * 1.02, r * 0.2, r * 0.82, r * 0.12);
    ctx.stroke();

    // Pectoral flipper
    ctx.fillStyle = isFlashing ? '#ffffff' : '#475569';
    ctx.beginPath();
    ctx.moveTo(r * 0.38, r * 0.28);
    ctx.quadraticCurveTo(r * 0.12, r * 0.78 + finFlutter * 0.4, -r * 0.1, r * 0.74 + finFlutter * 0.4);
    ctx.quadraticCurveTo(r * 0.12, r * 0.42, r * 0.16, r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    drawGlossyMarineEye(ctx, r * 0.76, -r * 0.06, Math.max(2.5, r * 0.1), '#0f172a', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'marine_iguana') {
    // 갈라파고스 바다이구아나: Basalt-black swimming reptile with pale dorsal spike crest & undulating flattened rudder tail
    ctx.save();
    const s1 = Math.sin(phaseOffset * 3.5) * r * 0.24;
    // Undulating laterally flattened swimming tail
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = r * 0.34;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.42, r * 0.02);
    ctx.bezierCurveTo(-r * 0.95, s1, -r * 1.35, -s1, -r * 1.88, s1 * 0.7);
    ctx.stroke();
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#27272a';
    ctx.lineWidth = r * 0.24;
    ctx.stroke();

    // Spiky dorsal crest along back
    if (!isFlashing) {
      ctx.fillStyle = '#a1a1aa';
      for (let i = 0; i < 8; i++) {
        const sx = r * (0.64 - i * 0.18);
        ctx.beginPath();
        ctx.moveTo(sx + r * 0.06, -r * 0.3);
        ctx.lineTo(sx, -r * 0.62);
        ctx.lineTo(sx - r * 0.06, -r * 0.3);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Sculpted basalt reptilian torso & blunt salt-crusted snout
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.06, -r * 0.08);
      ctx.quadraticCurveTo(r * 0.74, -r * 0.44, 0, -r * 0.38);
      ctx.quadraticCurveTo(-r * 0.62, -r * 0.3, -r * 0.76, 0);
      ctx.quadraticCurveTo(-r * 0.56, r * 0.36, 0.18 * r, r * 0.4);
      ctx.quadraticCurveTo(r * 0.84, r * 0.36, r * 1.06, -r * 0.08);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.42,
      r * 0.42,
      [
        [0, '#18181b'],
        [0.45, '#3f3f46'],
        [0.82, '#52525b'],
        [1, '#27272a'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();
    if (!isFlashing) {
      // White salt-gland crown on forehead
      ctx.fillStyle = 'rgba(228, 228, 231, 0.72)';
      ctx.beginPath();
      ctx.ellipse(r * 0.82, -r * 0.22, r * 0.18, r * 0.09, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 1.7;
    bodyPath();
    ctx.stroke();

    // Tucked clawed limbs for streamlined swimming
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#27272a';
    ctx.lineWidth = Math.max(3, r * 0.15);
    ctx.beginPath();
    ctx.moveTo(r * 0.42, r * 0.24);
    ctx.lineTo(r * 0.08, r * 0.54 + finFlutter * 0.3);
    ctx.moveTo(-r * 0.24, r * 0.24);
    ctx.lineTo(-r * 0.58, r * 0.52 - finFlutter * 0.3);
    ctx.stroke();
    drawGlossyMarineEye(ctx, r * 0.78, -r * 0.12, r * 0.12, '#f59e0b', isAngry);
    ctx.restore();
    return true;
  }

  // --------------------------------------------------------------------------
  // F. REAL DEEP-SEA ICONS (NEW 2: ANGLERFISH & BLOBFISH)
  // --------------------------------------------------------------------------
  if (id === 'anglerfish') {
    // 심해 초롱아귀: Bulbous midnight-indigo abyssal predator, arched illicium with glowing cyan esca lantern, glass fangs
    ctx.save();
    // Glowing bioluminescent esca fishing lure dangling ahead of jaws!
    const lureBob = Math.sin(phaseOffset * 3.8) * r * 0.1;
    const lureX = r * 1.24;
    const lureY = -r * 0.44 + lureBob;
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#94a3b8';
    ctx.lineWidth = Math.max(1.8, r * 0.07);
    ctx.beginPath();
    ctx.moveTo(r * 0.46, -r * 0.58);
    ctx.bezierCurveTo(r * 0.76, -r * 1.18, r * 1.32, -r * 0.96, lureX, lureY);
    ctx.stroke();
    if (!isFlashing) {
      const glow = ctx.createRadialGradient(lureX, lureY, 1, lureX, lureY, r * 0.55);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(0.28, '#22d3ee');
      glow.addColorStop(0.65, 'rgba(34, 211, 238, 0.28)');
      glow.addColorStop(1, 'rgba(34, 211, 238, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lureX, lureY, r * 0.55, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(lureX, lureY, Math.max(3, r * 0.14), 0, Math.PI * 2);
      ctx.fill();
    }

    // Translucent ragged deep-sea tail
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.78, -r * 0.18);
        ctx.lineTo(-r * 1.36, -r * 0.48 + wag * 0.6);
        ctx.lineTo(-r * 1.26, wag * 0.5);
        ctx.lineTo(-r * 1.36, r * 0.48 + wag * 0.6);
        ctx.lineTo(-r * 0.78, r * 0.18);
        ctx.closePath();
      },
      'rgba(51, 65, 85, 0.85)',
      'rgba(148, 163, 184, 0.45)',
      -r * 0.78,
      0,
      -r * 1.36,
      0,
      -r * 0.8,
      0,
      [
        [-r * 1.28, -r * 0.34 + wag * 0.5],
        [-r * 1.24, wag * 0.5],
        [-r * 1.28, r * 0.34 + wag * 0.5],
      ],
      isFlashing
    );

    // Bulbous globular body with huge underslung jaw
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 0.98, r * 0.34);
      ctx.quadraticCurveTo(r * 0.96, -r * 0.64, 0.1 * r, -r * 0.74);
      ctx.quadraticCurveTo(-r * 0.82, -r * 0.66, -r * 0.92, 0);
      ctx.quadraticCurveTo(-r * 0.76, r * 0.76, r * 0.14, r * 0.82);
      ctx.quadraticCurveTo(r * 0.84, r * 0.78, r * 0.98, r * 0.34);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.76,
      r * 0.82,
      [
        [0, '#0f172a'],
        [0.45, '#1e1b4b'],
        [0.85, '#312e81'],
        [1, '#020617'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Cavernous glowing maw lined with curved translucent needle fangs
    if (!isFlashing) {
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.moveTo(r * 0.96, -r * 0.14);
      ctx.quadraticCurveTo(r * 0.44, r * 0.08, r * 0.36, r * 0.42);
      ctx.quadraticCurveTo(r * 0.68, r * 0.56, r * 0.96, r * 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(241, 245, 249, 0.95)';
      for (let i = 0; i < 5; i++) {
        const fx = r * (0.48 + i * 0.11);
        // Upper fangs
        ctx.beginPath();
        ctx.moveTo(fx, -r * 0.04 + i * 0.01 * r);
        ctx.lineTo(fx - r * 0.03, r * 0.24);
        ctx.lineTo(fx + r * 0.04, r * 0.02);
        ctx.fill();
        // Lower fangs curving up
        ctx.beginPath();
        ctx.moveTo(fx, r * 0.44);
        ctx.lineTo(fx + r * 0.04, r * 0.14);
        ctx.lineTo(fx + r * 0.07, r * 0.42);
        ctx.fill();
      }
      drawWetSpecularSheen(ctx, -r * 0.1, -r * 0.46, r * 0.54, r * 0.16, -0.1, 0.2);
    }
    drawGlossyMarineEye(ctx, r * 0.56, -r * 0.28, r * 0.14, '#22d3ee', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'blobfish_deep') {
    // 블롭피쉬: Soft gelatinous rose-pink deep-sea fish with iconic droopy frown & bulbous teardrop nose
    ctx.save();
    // Soft translucent ribbon tail
    ctx.fillStyle = isFlashing ? '#ffffff' : 'rgba(251, 207, 232, 0.78)';
    ctx.strokeStyle = '#9d174d';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-r * 0.72, -r * 0.2);
    ctx.quadraticCurveTo(-r * 1.42, -r * 0.34 + wag * 0.6, -r * 1.52, wag * 0.65);
    ctx.quadraticCurveTo(-r * 1.42, r * 0.34 + wag * 0.6, -r * 0.72, r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft bulbous gelatinous blobfish body
    const blobPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 0.96, r * 0.06);
      ctx.quadraticCurveTo(r * 0.92, -r * 0.68, 0.08 * r, -r * 0.66);
      ctx.quadraticCurveTo(-r * 0.74, -r * 0.52, -r * 0.92, 0);
      ctx.quadraticCurveTo(-r * 0.76, r * 0.52, 0.06 * r, r * 0.64);
      ctx.quadraticCurveTo(r * 0.88, r * 0.68, r * 0.96, r * 0.06);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.68,
      r * 0.68,
      [
        [0, '#f472b6'],
        [0.42, '#fbcfe8'],
        [0.82, '#fce7f3'],
        [1, '#db2777'],
      ],
      isFlashing
    );
    blobPath();
    ctx.fill();
    if (!isFlashing) {
      drawWetSpecularSheen(ctx, r * 0.08, -r * 0.36, r * 0.58, r * 0.18, -0.06, 0.36);
    }
    ctx.strokeStyle = '#9d174d';
    ctx.lineWidth = 1.6;
    blobPath();
    ctx.stroke();

    // Iconic bulbous droopy nose & melancholy frown
    ctx.fillStyle = isFlashing ? '#ffffff' : '#f9a8d4';
    ctx.beginPath();
    ctx.ellipse(r * 0.78, r * 0.06, r * 0.24, r * 0.18, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#831843';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(r * 0.96, r * 0.36);
    ctx.quadraticCurveTo(r * 0.72, r * 0.18, r * 0.44, r * 0.36);
    ctx.stroke();

    drawGlossyMarineEye(ctx, r * 0.56, -r * 0.18, r * 0.12, '#0f172a', isAngry);
    ctx.restore();
    return true;
  }

  // --------------------------------------------------------------------------
  // G. REMODELED EXISTING WHALES (9)
  // --------------------------------------------------------------------------
  if (id === 'blue_whale') {
    drawVolumetricWhale(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#1e3a8a',
      mid: '#2563eb',
      belly: '#93c5fd',
      flukeColor: '#1d4ed8',
      eyeIris: '#bae6fd',
      hasPleats: true,
    });
    return true;
  }
  if (id === 'minke_whale') {
    drawVolumetricWhale(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#0f172a',
      mid: '#334155',
      belly: '#e2e8f0',
      flukeColor: '#1e293b',
      eyeIris: '#7dd3fc',
      hasPleats: true,
      minkeBand: true,
    });
    return true;
  }
  if (id === 'humpback_whale') {
    drawVolumetricWhale(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#0f172a',
      mid: '#1e293b',
      belly: '#cbd5e1',
      flukeColor: '#334155',
      eyeIris: '#93c5fd',
      hasPleats: true,
      longPectoral: true,
    });
    return true;
  }
  if (id === 'sperm_whale') {
    drawVolumetricWhale(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#1e293b',
      mid: '#475569',
      belly: '#94a3b8',
      flukeColor: '#334155',
      eyeIris: '#38bdf8',
      squareHead: true,
    });
    return true;
  }
  if (id === 'orca_whale') {
    drawVolumetricWhale(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#020617',
      mid: '#0f172a',
      belly: '#0f172a',
      flukeColor: '#020617',
      eyeIris: '#38bdf8',
      orcaPatches: true,
    });
    return true;
  }
  if (id === 'beluga_whale') {
    drawVolumetricWhale(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#cbd5e1',
      mid: '#f1f5f9',
      belly: '#ffffff',
      flukeColor: '#e2e8f0',
      eyeIris: '#0f172a',
      belugaMelon: true,
    });
    return true;
  }
  if (id === 'narwhal_whale') {
    drawVolumetricWhale(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#475569',
      mid: '#94a3b8',
      belly: '#f8fafc',
      flukeColor: '#64748b',
      eyeIris: '#0f172a',
      narwhalTusk: true,
    });
    return true;
  }
  if (id === 'gray_whale') {
    drawVolumetricWhale(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#334155',
      mid: '#64748b',
      belly: '#cbd5e1',
      flukeColor: '#475569',
      eyeIris: '#fef08a',
      grayBarnacles: true,
    });
    return true;
  }
  if (id === 'bowhead_whale') {
    drawVolumetricWhale(ctx, r, wag, finFlutter, isFlashing, isAngry, {
      dorsal: '#020617',
      mid: '#1e293b',
      belly: '#334155',
      flukeColor: '#0f172a',
      eyeIris: '#7dd3fc',
      bowheadChin: true,
    });
    return true;
  }

  // --------------------------------------------------------------------------
  // H. REMODELED ICONIC EXISTING MARINE SPECIES (REEF, PELAGIC, TURTLE, SQUID, POLAR, WONDERS)
  // --------------------------------------------------------------------------
  if (id === 'clownfish') {
    // Volumetric Ocellaris Clownfish with lush orange shading, iridescent pearly white bands & black-trimmed rayed fins
    ctx.save();
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.82, -r * 0.16);
        ctx.quadraticCurveTo(-r * 1.48, -r * 0.64 + wag * 0.65, -r * 1.56, wag * 0.72);
        ctx.quadraticCurveTo(-r * 1.48, r * 0.64 + wag * 0.65, -r * 0.82, r * 0.16);
        ctx.closePath();
      },
      '#ea580c',
      '#fb923c',
      -r * 0.82,
      0,
      -r * 1.56,
      0,
      -r * 0.85,
      0,
      [
        [-r * 1.42, -r * 0.36 + wag * 0.55],
        [-r * 1.48, wag * 0.65],
        [-r * 1.42, r * 0.36 + wag * 0.55],
      ],
      isFlashing,
      '#020617',
      2.3
    );
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(r * 0.42, -r * 0.46);
        ctx.quadraticCurveTo(r * 0.12, -r * 0.96, -r * 0.18, -r * 0.54);
        ctx.quadraticCurveTo(-r * 0.48, -r * 1.0, -r * 0.78, -r * 0.34);
        ctx.closePath();
      },
      '#ea580c',
      '#fdba74',
      0,
      -r * 0.95,
      0,
      -r * 0.38,
      0,
      -r * 0.46,
      [
        [r * 0.14, -r * 0.82],
        [-r * 0.46, -r * 0.84],
      ],
      isFlashing,
      '#020617',
      2.2
    );

    const bodyPath = () => {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 1.0, r * 0.58, 0, 0, Math.PI * 2);
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.58,
      r * 0.58,
      [
        [0, '#c2410c'],
        [0.42, '#f97316'],
        [0.82, '#fb923c'],
        [1, '#fed7aa'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // 3 crisp pearly white bands with jet-black borders
      for (const [bx, bw] of [
        [r * 0.46, r * 0.22],
        [-r * 0.04, r * 0.26],
        [-r * 0.62, r * 0.16],
      ]) {
        ctx.fillStyle = '#020617';
        ctx.fillRect(bx - bw * 0.66, -r, bw * 1.32, r * 2);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(bx - bw * 0.46, -r, bw * 0.92, r * 2);
      }
      drawWetSpecularSheen(ctx, 0, -r * 0.34, r * 0.74, r * 0.16, 0, 0.34);
      ctx.restore();
    }
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.9;
    bodyPath();
    ctx.stroke();

    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.ellipse(r * 0.12, r * 0.24, r * 0.28, r * 0.17, 0.3 + finFlutter * 0.05, 0, Math.PI * 2);
      },
      '#f97316',
      '#fed7aa',
      r * 0.12,
      r * 0.1,
      r * 0.12,
      r * 0.4,
      r * 0.24,
      r * 0.2,
      [[0, r * 0.34]],
      isFlashing,
      '#020617',
      2.0
    );
    drawGlossyMarineEye(ctx, r * 0.64, -r * 0.14, r * 0.16, '#fb923c', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'bluetang') {
    // Volumetric Regal Blue Tang with deep sapphire body, jet-black palette swoosh & golden triangular tail
    ctx.save();
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, -r * 0.14);
        ctx.lineTo(-r * 1.46, -r * 0.56 + wag * 0.65);
        ctx.quadraticCurveTo(-r * 1.28, wag * 0.6, -r * 1.46, r * 0.56 + wag * 0.65);
        ctx.lineTo(-r * 0.72, r * 0.14);
        ctx.closePath();
      },
      '#facc15',
      '#fef08a',
      -r * 0.72,
      0,
      -r * 1.46,
      0,
      -r * 0.75,
      0,
      [
        [-r * 1.38, -r * 0.4 + wag * 0.55],
        [-r * 1.32, wag * 0.6],
        [-r * 1.38, r * 0.4 + wag * 0.55],
      ],
      isFlashing,
      '#020617',
      1.8
    );

    const bodyPath = () => {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.98, r * 0.64, 0, 0, Math.PI * 2);
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.64,
      r * 0.64,
      [
        [0, '#1e3a8a'],
        [0.45, '#2563eb'],
        [0.85, '#3b82f6'],
        [1, '#1d4ed8'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // Signature black artist's palette mark
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(r * 0.58, -r * 0.22);
      ctx.quadraticCurveTo(-r * 0.12, -r * 0.58, -r * 0.94, -r * 0.16);
      ctx.lineTo(-r * 0.94, r * 0.16);
      ctx.quadraticCurveTo(-r * 0.16, r * 0.36, r * 0.2, 0);
      ctx.quadraticCurveTo(r * 0.02, -r * 0.24, r * 0.58, -r * 0.22);
      ctx.closePath();
      ctx.fill();
      // Yellow tail scalpel wedge
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.moveTo(-r * 0.46, 0);
      ctx.lineTo(-r * 1.05, -r * 0.24);
      ctx.lineTo(-r * 1.05, r * 0.24);
      ctx.closePath();
      ctx.fill();
      drawWetSpecularSheen(ctx, 0, -r * 0.38, r * 0.7, r * 0.16, 0, 0.3);
      ctx.restore();
    }
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.8;
    bodyPath();
    ctx.stroke();
    drawGlossyMarineEye(ctx, r * 0.62, -r * 0.14, r * 0.15, '#fde047', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'yellowfin_tuna' || id === 'bluefin_tuna' || id === 'barracuda') {
    // High-speed pelagic torpedoes with metallic indigo-silver shading, sickle fins, finlets & forked lunate tail
    ctx.save();
    const isYellowfin = id === 'yellowfin_tuna';
    const isCuda = id === 'barracuda';
    const len = isCuda ? r * 1.48 : r * 1.18;
    const h = isCuda ? r * 0.32 : r * 0.52;

    // Lunate sickle tail
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-len * 0.88, -r * 0.08);
        ctx.lineTo(-len * 1.38, -r * 0.62 + wag * 0.7);
        ctx.quadraticCurveTo(-len * 1.08, wag * 0.5, -len * 1.38, r * 0.62 + wag * 0.7);
        ctx.lineTo(-len * 0.88, r * 0.08);
        ctx.closePath();
      },
      isYellowfin ? '#eab308' : '#1e3a8a',
      isYellowfin ? '#fef08a' : '#64748b',
      -len * 0.88,
      0,
      -len * 1.38,
      0,
      -len * 0.9,
      0,
      [
        [-len * 1.3, -r * 0.48 + wag * 0.6],
        [-len * 1.3, r * 0.48 + wag * 0.6],
      ],
      isFlashing
    );

    // Swept sickle dorsal & anal fins + yellow finlets for tuna
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(len * 0.14, -h * 0.85);
        ctx.quadraticCurveTo(-len * 0.12, -h * (isYellowfin ? 2.15 : 1.55), -len * 0.32, -h * (isYellowfin ? 1.95 : 1.38));
        ctx.quadraticCurveTo(-len * 0.1, -h * 1.12, -len * 0.22, -h * 0.78);
        ctx.closePath();
      },
      isYellowfin ? '#facc15' : '#1e293b',
      isYellowfin ? '#fef08a' : '#64748b',
      0,
      -h * 1.8,
      0,
      -h * 0.8,
      -len * 0.06,
      -h * 0.85,
      [[-len * 0.2, -h * 1.5]],
      isFlashing
    );
    if (!isCuda && !isFlashing) {
      ctx.fillStyle = '#facc15';
      for (let i = 0; i < 5; i++) {
        const fx = -len * (0.34 + i * 0.1);
        ctx.beginPath();
        ctx.moveTo(fx, -h * (0.64 - i * 0.09));
        ctx.lineTo(fx - 3, -h * (0.86 - i * 0.09));
        ctx.lineTo(fx - 5, -h * (0.6 - i * 0.09));
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(fx, h * (0.6 - i * 0.09));
        ctx.lineTo(fx - 3, h * (0.82 - i * 0.09));
        ctx.lineTo(fx - 5, h * (0.56 - i * 0.09));
        ctx.fill();
      }
    }

    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(len * 1.02, 0);
      ctx.quadraticCurveTo(len * 0.54, -h * 1.12, -len * 0.18, -h * 0.94);
      ctx.quadraticCurveTo(-len * 0.68, -h * 0.52, -len * 0.94, 0);
      ctx.quadraticCurveTo(-len * 0.68, h * 0.52, -len * 0.18, h * 0.94);
      ctx.quadraticCurveTo(len * 0.54, h * 1.12, len * 1.02, 0);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -h,
      h,
      isCuda
        ? [
            [0, '#334155'],
            [0.36, '#94a3b8'],
            [0.65, '#e2e8f0'],
            [1, '#f8fafc'],
          ]
        : [
            [0, '#0f172a'],
            [0.34, '#1d4ed8'],
            [0.62, '#cbd5e1'],
            [1, '#ffffff'],
          ],
      isFlashing
    );
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      if (isCuda) {
        // Barracuda dark vertical chevron bars
        ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
        for (let i = 0; i < 10; i++) {
          ctx.fillRect(len * (0.48 - i * 0.12), -h, 3.5, h * 0.95);
        }
      } else if (isYellowfin) {
        // Golden iridescent lateral sheen band
        ctx.fillStyle = 'rgba(250, 204, 21, 0.48)';
        ctx.fillRect(-len, -h * 0.14, len * 2, h * 0.24);
      }
      drawOperculumArc(ctx, len * 0.46, 0, h * 1.05);
      drawWetSpecularSheen(ctx, len * 0.08, -h * 0.46, len * 0.66, h * 0.18, -0.04, 0.34);
      ctx.restore();
    }
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    bodyPath();
    ctx.stroke();
    drawGlossyMarineEye(ctx, len * 0.7, -h * 0.16, Math.max(2.6, r * 0.12), '#fde047', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'sunfish_mola') {
    // Volumetric Giant Ocean Sunfish (Mola mola) with towering dorsal/anal paddles & scalloped clavus
    ctx.save();
    const finSwing = Math.sin(phaseOffset * 2.4) * r * 0.16;
    // Tall dorsal & ventral rudder paddles
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.1, -r * 0.8);
        ctx.quadraticCurveTo(-r * 0.36, -r * 1.72 + finSwing, -r * 0.56, -r * 1.62 + finSwing);
        ctx.quadraticCurveTo(-r * 0.52, -r * 1.02, -r * 0.64, -r * 0.68);
        ctx.closePath();
      },
      '#475569',
      '#94a3b8',
      -r * 0.3,
      -r * 1.65,
      -r * 0.3,
      -r * 0.72,
      -r * 0.35,
      -r * 0.76,
      [[-r * 0.45, -r * 1.52 + finSwing]],
      isFlashing
    );
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.1, r * 0.8);
        ctx.quadraticCurveTo(-r * 0.36, r * 1.72 - finSwing, -r * 0.56, r * 1.62 - finSwing);
        ctx.quadraticCurveTo(-r * 0.52, r * 1.02, -r * 0.64, r * 0.68);
        ctx.closePath();
      },
      '#475569',
      '#cbd5e1',
      -r * 0.3,
      r * 1.65,
      -r * 0.3,
      r * 0.72,
      -r * 0.35,
      r * 0.76,
      [[-r * 0.45, r * 1.52 - finSwing]],
      isFlashing
    );

    // Tall discoid body with scalloped rear clavus
    const discPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 0.96, 0);
      ctx.quadraticCurveTo(r * 0.78, -r * 0.92, -r * 0.2, -r * 0.94);
      ctx.quadraticCurveTo(-r * 0.88, -r * 0.82, -r * 0.94, -r * 0.32);
      ctx.quadraticCurveTo(-r * 1.06, 0, -r * 0.94, r * 0.32);
      ctx.quadraticCurveTo(-r * 0.88, r * 0.82, -r * 0.2, r * 0.94);
      ctx.quadraticCurveTo(r * 0.78, r * 0.92, r * 0.96, 0);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.94,
      r * 0.94,
      [
        [0, '#334155'],
        [0.42, '#64748b'],
        [0.78, '#cbd5e1'],
        [1, '#f8fafc'],
      ],
      isFlashing
    );
    discPath();
    ctx.fill();
    if (!isFlashing) {
      drawWetSpecularSheen(ctx, r * 0.08, -r * 0.44, r * 0.56, r * 0.24, -0.1, 0.3);
    }
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.9;
    discPath();
    ctx.stroke();
    // Tiny cute puckered mola mouth
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(r * 0.95, r * 0.04, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    drawGlossyMarineEye(ctx, r * 0.52, -r * 0.16, r * 0.14, '#e0f2fe', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'sea_turtle') {
    // Volumetric Green Sea Turtle with hexagonal mosaic scutes & sweeping wing flippers
    ctx.save();
    const strokeFlap = Math.sin(phaseOffset * 2.5) * r * 0.26;
    // Back flipper
    ctx.fillStyle = isFlashing ? '#ffffff' : '#166534';
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(-r * 0.9, r * 0.28, r * 0.34, r * 0.14, 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sweeping front wing flipper
    ctx.fillStyle = isFlashing ? '#ffffff' : '#15803d';
    ctx.beginPath();
    ctx.moveTo(r * 0.38, r * 0.22);
    ctx.quadraticCurveTo(r * 0.12, r * 0.98 + strokeFlap, -r * 0.34, r * 1.06 + strokeFlap);
    ctx.quadraticCurveTo(-r * 0.02, r * 0.58, r * 0.04, r * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head & neck
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.28,
      r * 0.28,
      [
        [0, '#166534'],
        [0.5, '#4ade80'],
        [1, '#fef08a'],
      ],
      isFlashing
    );
    ctx.beginPath();
    ctx.ellipse(r * 0.94, -r * 0.04, r * 0.36, r * 0.24, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Domed emerald carapace shell with hexagonal amber-green mosaic scutes
    const shellPath = () => {
      ctx.beginPath();
      ctx.ellipse(-r * 0.08, -r * 0.06, r * 0.88, r * 0.56, -0.05, 0, Math.PI * 2);
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.62,
      r * 0.52,
      [
        [0, '#064e3b'],
        [0.4, '#047857'],
        [0.82, '#10b981'],
        [1, '#fde68a'],
      ],
      isFlashing
    );
    shellPath();
    ctx.fill();
    if (!isFlashing) {
      ctx.save();
      shellPath();
      ctx.clip();
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.58)';
      ctx.lineWidth = 1.6;
      for (const [sx, sy, sr] of [
        [-0.08, -0.14, 0.26],
        [-0.5, -0.08, 0.22],
        [0.34, -0.1, 0.22],
        [-0.24, 0.22, 0.2],
        [0.18, 0.22, 0.2],
      ]) {
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3;
          const px = r * sx + Math.cos(a) * r * sr;
          const py = r * sy + Math.sin(a) * r * sr * 0.78;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      }
      drawWetSpecularSheen(ctx, -r * 0.08, -r * 0.34, r * 0.58, r * 0.16, -0.05, 0.3);
      ctx.restore();
    }
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 1.9;
    shellPath();
    ctx.stroke();
    drawGlossyMarineEye(ctx, r * 1.06, -r * 0.1, r * 0.11, '#fde047', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'giant_squid' || id === 'vampire_phantom_squid') {
    // Colossal Abyssal Giant Squid & Vampire Squid with sculpted torpedo mantle, arrow fins, glowing plate-sized eye & whipping sucker tentacles!
    ctx.save();
    const isVamp = id === 'vampire_phantom_squid';
    // 2 ultra-long club-tipped feeding tentacles + 8 writhing arms
    for (let i = 0; i < (isVamp ? 8 : 10); i++) {
      const isClub = !isVamp && (i === 0 || i === 9);
      const spread = (i - (isVamp ? 3.5 : 4.5)) * 0.2;
      const sway = Math.sin(phaseOffset * 3.4 + i * 0.75) * r * (isClub ? 0.34 : 0.2);
      const reach = isClub ? r * 2.15 : r * 1.38;
      ctx.strokeStyle = isFlashing ? '#ffffff' : isVamp ? '#7f1d1d' : '#991b1b';
      ctx.lineWidth = Math.max(2.4, r * (isClub ? 0.08 : 0.095));
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(r * 0.36, spread * r * 0.55);
      ctx.bezierCurveTo(
        r * 0.85,
        spread * r * 0.9 + sway,
        r * (0.85 + (reach - r * 0.85) * 0.5),
        spread * r * 1.15 - sway,
        reach,
        spread * r * 0.9 + sway * 0.7
      );
      ctx.stroke();
      if (isClub && !isFlashing) {
        ctx.fillStyle = '#fca5a5';
        ctx.beginPath();
        ctx.ellipse(reach, spread * r * 0.9 + sway * 0.7, r * 0.16, r * 0.08, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Arrow-shaped posterior mantle fins
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.82, 0);
        ctx.quadraticCurveTo(-r * 1.24, -r * 0.68, -r * 1.56, 0);
        ctx.quadraticCurveTo(-r * 1.24, r * 0.68, -r * 0.82, 0);
        ctx.closePath();
      },
      isVamp ? '#991b1b' : '#b91c1c',
      isVamp ? '#f43f5e' : '#f87171',
      -r * 0.82,
      0,
      -r * 1.56,
      0,
      -r * 0.92,
      0,
      [
        [-r * 1.3, -r * 0.42],
        [-r * 1.3, r * 0.42],
      ],
      isFlashing
    );

    // Sculpted crimson torpedo mantle
    const mantlePath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 0.42, -r * 0.36);
      ctx.quadraticCurveTo(-r * 0.42, -r * 0.58, -r * 1.52, 0);
      ctx.quadraticCurveTo(-r * 0.42, r * 0.58, r * 0.42, r * 0.36);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.54,
      r * 0.54,
      isVamp
        ? [
            [0, '#450a0a'],
            [0.45, '#991b1b'],
            [0.85, '#dc2626'],
            [1, '#450a0a'],
          ]
        : [
            [0, '#7f1d1d'],
            [0.4, '#dc2626'],
            [0.78, '#f87171'],
            [1, '#fecaca'],
          ],
      isFlashing
    );
    mantlePath();
    ctx.fill();
    if (!isFlashing) {
      drawWetSpecularSheen(ctx, -r * 0.42, -r * 0.24, r * 0.64, r * 0.14, -0.08, 0.32);
    }
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = Math.max(1.8, r * 0.025);
    mantlePath();
    ctx.stroke();

    // Glowing dinner-plate abyssal eye
    drawGlossyMarineEye(ctx, r * 0.36, -r * 0.08, Math.max(3.6, r * 0.16), isVamp ? '#38bdf8' : '#fef08a', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'emperor_penguin') {
    // Volumetric swimming Emperor Penguin with glossy tuxedo plumage & golden ear-neck glow
    ctx.save();
    const hullPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.15, 0);
      ctx.quadraticCurveTo(r * 0.65, -r * 0.56, -r * 0.18, -r * 0.52);
      ctx.quadraticCurveTo(-r * 0.86, -r * 0.36, -r * 1.12, 0);
      ctx.quadraticCurveTo(-r * 0.86, r * 0.42, 0, r * 0.54);
      ctx.quadraticCurveTo(r * 0.72, r * 0.48, r * 1.15, 0);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.54,
      r * 0.54,
      [
        [0, '#020617'],
        [0.44, '#0f172a'],
        [0.54, '#f8fafc'],
        [1, '#e2e8f0'],
      ],
      isFlashing
    );
    hullPath();
    ctx.fill();
    if (!isFlashing) {
      ctx.save();
      hullPath();
      ctx.clip();
      // Iconic golden-amber Emperor Penguin neck patch
      const neckG = ctx.createRadialGradient(r * 0.64, -r * 0.04, 1, r * 0.64, -r * 0.04, r * 0.32);
      neckG.addColorStop(0, '#facc15');
      neckG.addColorStop(0.6, '#fb923c');
      neckG.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = neckG;
      ctx.beginPath();
      ctx.arc(r * 0.64, -r * 0.04, r * 0.32, 0, Math.PI * 2);
      ctx.fill();
      drawWetSpecularSheen(ctx, 0, -r * 0.32, r * 0.64, r * 0.14, -0.06, 0.3);
      ctx.restore();
    }
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.7;
    hullPath();
    ctx.stroke();

    // Sleek beak & wing flipper
    ctx.fillStyle = isFlashing ? '#ffffff' : '#f97316';
    ctx.beginPath();
    ctx.moveTo(r * 1.06, -r * 0.08);
    ctx.lineTo(r * 1.44, r * 0.04);
    ctx.lineTo(r * 1.06, r * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
    ctx.beginPath();
    ctx.ellipse(r * 0.06, r * 0.34 + finFlutter * 0.4, r * 0.48, r * 0.14, 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawGlossyMarineEye(ctx, r * 0.82, -r * 0.14, r * 0.11, '#f8fafc', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'leafy_seadragon') {
    // Volumetric Leafy Seadragon with luminous golden-emerald frond appendages
    ctx.save();
    const sway = Math.sin(phaseOffset * 3.0) * r * 0.14;
    // Ornate floating kelp-leaf fronds
    if (!isFlashing) {
      ctx.fillStyle = 'rgba(52, 211, 153, 0.84)';
      ctx.strokeStyle = '#065f46';
      ctx.lineWidth = 1.2;
      for (const [lx, ly, ang, sc] of [
        [0.42, -0.52, -0.6, 1.0],
        [-0.08, -0.62, -0.2, 1.15],
        [-0.56, -0.44, 0.4, 0.95],
        [0.14, 0.56, 0.5, 1.0],
        [-0.44, 0.52, -0.4, 0.95],
      ]) {
        ctx.save();
        ctx.translate(r * lx, r * ly + sway * (lx > 0 ? 0.5 : -0.6));
        ctx.rotate(ang + sway * 0.02);
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.34 * sc, r * 0.14 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
    // Delicate arched seahorse/dragon spine
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = r * 0.34;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 1.18, -r * 0.18);
    ctx.bezierCurveTo(r * 0.45, -r * 0.36, -r * 0.28, r * 0.32, -r * 1.24, r * 0.12 + sway);
    ctx.stroke();
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#fbbf24';
    ctx.lineWidth = r * 0.24;
    ctx.stroke();
    drawGlossyMarineEye(ctx, r * 0.72, -r * 0.22, r * 0.12, '#34d399', isAngry);
    ctx.restore();
    return true;
  }

  if (id === 'sea_angel_clione') {
    // Volumetric translucent Sea Angel (Clione) with fluttering angel wings & glowing ruby visceral heart
    ctx.save();
    const wingFlap = Math.sin(phaseOffset * 5.2) * r * 0.26;
    // Twin translucent angel wings (parapodia)
    for (const side of [-1, 1]) {
      ctx.fillStyle = isFlashing ? '#ffffff' : 'rgba(186, 230, 253, 0.72)';
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.95)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(r * 0.22, side * r * 0.18);
      ctx.quadraticCurveTo(r * 0.12, side * r * 1.15 + side * wingFlap, -r * 0.32, side * r * 0.88 + side * wingFlap);
      ctx.quadraticCurveTo(-r * 0.08, side * r * 0.42, -r * 0.16, side * r * 0.18);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Crystal-clear glowing teardrop body
    const bodyG = ctx.createRadialGradient(r * 0.1, 0, r * 0.08, 0, 0, r * 1.1);
    bodyG.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
    bodyG.addColorStop(0.55, 'rgba(125, 211, 252, 0.62)');
    bodyG.addColorStop(1, 'rgba(56, 189, 248, 0.35)');
    ctx.fillStyle = isFlashing ? '#ffffff' : bodyG;
    ctx.beginPath();
    ctx.moveTo(r * 0.88, 0);
    ctx.quadraticCurveTo(r * 0.65, -r * 0.42, -r * 0.1, -r * 0.32);
    ctx.quadraticCurveTo(-r * 0.76, -r * 0.18, -r * 1.18, 0);
    ctx.quadraticCurveTo(-r * 0.76, r * 0.18, -r * 0.1, r * 0.32);
    ctx.quadraticCurveTo(r * 0.65, r * 0.42, r * 0.88, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Luminous ruby-rose internal organ heart
    if (!isFlashing) {
      const heartG = ctx.createRadialGradient(r * 0.05, 0, 1, r * 0.05, 0, r * 0.34);
      heartG.addColorStop(0, '#fda4af');
      heartG.addColorStop(0.55, '#f43f5e');
      heartG.addColorStop(1, 'rgba(244, 63, 94, 0)');
      ctx.fillStyle = heartG;
      ctx.beginPath();
      ctx.arc(r * 0.05, 0, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return true;
  }

  if (id === 'barreleye_ghostfish') {
    // Volumetric Barreleye Fish (Macropinna microstoma) with crystal-clear dome cranium & emerald upward-looking tubular eyes
    ctx.save();
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.82, -r * 0.14);
        ctx.lineTo(-r * 1.44, -r * 0.54 + wag * 0.65);
        ctx.lineTo(-r * 1.24, wag * 0.55);
        ctx.lineTo(-r * 1.44, r * 0.54 + wag * 0.65);
        ctx.lineTo(-r * 0.82, r * 0.14);
        ctx.closePath();
      },
      'rgba(100, 116, 139, 0.8)',
      'rgba(186, 230, 253, 0.45)',
      -r * 0.82,
      0,
      -r * 1.44,
      0,
      -r * 0.84,
      0,
      [
        [-r * 1.34, -r * 0.38 + wag * 0.55],
        [-r * 1.34, r * 0.38 + wag * 0.55],
      ],
      isFlashing
    );
    // Dark obsidian deep-sea posterior body
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.54,
      r * 0.54,
      [
        [0, '#0f172a'],
        [0.5, '#334155'],
        [1, '#020617'],
      ],
      isFlashing
    );
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(-r * 0.16, r * 0.04, r * 0.84, r * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Crystal-transparent fluid-filled glass dome forehead
    const domeG = ctx.createRadialGradient(r * 0.54, -r * 0.24, r * 0.06, r * 0.52, -r * 0.06, r * 0.54);
    domeG.addColorStop(0, 'rgba(255, 255, 255, 0.72)');
    domeG.addColorStop(0.55, 'rgba(186, 230, 253, 0.36)');
    domeG.addColorStop(1, 'rgba(56, 189, 248, 0.22)');
    ctx.fillStyle = isFlashing ? '#ffffff' : domeG;
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.9)';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.ellipse(r * 0.54, -r * 0.08, r * 0.48, r * 0.42, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Iconic glowing emerald-green upward-gazing tubular eyes inside the glass dome!
    if (!isFlashing) {
      for (const ox of [r * 0.42, r * 0.66]) {
        const eg = ctx.createRadialGradient(ox, -r * 0.2, 1, ox, -r * 0.14, r * 0.16);
        eg.addColorStop(0, '#bbf7d0');
        eg.addColorStop(0.55, '#22c55e');
        eg.addColorStop(1, '#14532d');
        ctx.fillStyle = eg;
        ctx.beginPath();
        ctx.ellipse(ox, -r * 0.14, r * 0.11, r * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ox - 1.5, -r * 0.22, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
    return true;
  }

  return false;
}
