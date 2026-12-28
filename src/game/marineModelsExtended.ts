/**
 * Extended Studio-Grade Volumetric 2.5D Canvas2D Marine Creature Modeling Engine.
 *
 * Renders 20 additional iconic real-world marine species with multi-stop
 * cylindrical shading, countershading, wet top-lit specular sheen, rayed
 * translucent fins, anatomical details, bioluminescent highlights, glossy
 * multi-layered marine eyes, and articulated swimming motion.
 */

import { FishSpecies } from './rules';

export const EXTRA_REAL_MARINE_SPECIES_IDS = [
  'oceanic_whitetip_shark',
  'mako_shark',
  'blue_marlin',
  'elephant_seal',
  'california_sea_lion',
  'false_killer_whale',
  'ribbon_eel',
  'butterflyfish_copperband',
  'regal_triggerfish',
  'frogfish_angler',
  'porcupinefish_spiny',
  'trumpetfish_reef',
  'frilled_shark',
  'dumbo_octopus_real',
  'japanese_spider_crab',
  'bigfin_reef_squid',
  'sea_bunny_slug',
  'man_o_war_jelly',
  'megamouth_shark',
  'pygmy_seahorse',
] as const;

// ============================================================================
// VOLUMETRIC SHADING & ANATOMY PRIMITIVES
// ============================================================================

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
  g.addColorStop(0.55, `rgba(224, 242, 254, ${alpha * 0.42})`);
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
  ctx.fillStyle = 'rgba(2, 6, 23, 0.34)';
  ctx.beginPath();
  ctx.arc(x, y + rad * 0.08, rad * 1.28, 0, Math.PI * 2);
  ctx.fill();

  const ig = ctx.createRadialGradient(x - rad * 0.25, y - rad * 0.25, rad * 0.1, x, y, rad);
  ig.addColorStop(0, '#ffffff');
  ig.addColorStop(0.45, irisColor);
  ig.addColorStop(1, '#0f172a');
  ctx.fillStyle = ig;
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pupilColor;
  ctx.beginPath();
  ctx.arc(x + rad * 0.12, y, rad * 0.56, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x - rad * 0.22, y - rad * 0.28, Math.max(0.8, rad * 0.28), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(224, 242, 254, 0.78)';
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
  color = 'rgba(15, 23, 42, 0.56)'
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

// ============================================================================
// EXTENDED 20 REAL MARINE MODELS RENDERER
// ============================================================================

export function drawExtendedRealMarineModel(
  ctx: CanvasRenderingContext2D,
  species: FishSpecies,
  phaseOffset: number,
  isFlashing: boolean,
  aiState: 'patrol' | 'windup' | 'attack' | 'cooldown' = 'patrol'
): boolean {
  const id = species.id;
  const r = species.radius;
  const isAngry = aiState === 'windup' || aiState === 'attack';
  const t = phaseOffset * 2.1;
  const wag = Math.sin(t * 1.15) * (r * 0.17);
  const finFlutter = Math.sin(t * 1.7 + 0.6) * (r * 0.08);

  // ==========================================================================
  // 1. OCEANIC WHITETIP SHARK (장완흉상어 — iconic huge white-tipped paddle fins)
  // ==========================================================================
  if (id === 'oceanic_whitetip_shark') {
    ctx.save();
    // Asymmetric heterocercal tail with crisp snowy-white mottled tips
    const tailPath = () => {
      ctx.beginPath();
      ctx.moveTo(-r * 0.92, -r * 0.14);
      ctx.quadraticCurveTo(-r * 1.38, -r * 0.46 + wag * 0.75, -r * 1.74, -r * 0.86 + wag);
      ctx.quadraticCurveTo(-r * 1.48, -r * 0.28 + wag * 0.65, -r * 1.24, wag * 0.5);
      ctx.quadraticCurveTo(-r * 1.44, r * 0.3 + wag * 0.7, -r * 1.56, r * 0.58 + wag * 0.85);
      ctx.quadraticCurveTo(-r * 1.22, r * 0.22 + wag * 0.45, -r * 0.92, r * 0.14);
      ctx.closePath();
    };
    ctx.fillStyle = isFlashing ? '#ffffff' : '#6b5b42';
    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1.7;
    tailPath();
    ctx.fill();
    if (!isFlashing) {
      ctx.save();
      tailPath();
      ctx.clip();
      // Signature white tips on tail lobes
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(-r * 1.7, -r * 0.82 + wag, r * 0.22, 0, Math.PI * 2);
      ctx.arc(-r * 1.52, r * 0.54 + wag * 0.85, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    tailPath();
    ctx.stroke();

    // Iconic HUGE rounded paddle-shaped first dorsal fin with snow-white mottled tip!
    const dorsalPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 0.36, -r * 0.36);
      ctx.bezierCurveTo(r * 0.34, -r * 1.12, -r * 0.28, -r * 1.14, -r * 0.28, -r * 0.34);
      ctx.closePath();
    };
    ctx.fillStyle = isFlashing ? '#ffffff' : '#78674b';
    dorsalPath();
    ctx.fill();
    if (!isFlashing) {
      ctx.save();
      dorsalPath();
      ctx.clip();
      const wt = ctx.createLinearGradient(0, -r * 1.1, 0, -r * 0.62);
      wt.addColorStop(0, '#ffffff');
      wt.addColorStop(0.55, '#e2e8f0');
      wt.addColorStop(1, 'rgba(120, 103, 75, 0)');
      ctx.fillStyle = wt;
      ctx.fillRect(-r * 0.4, -r * 1.15, r * 0.9, r * 0.5);
      // Organic mottled edge dots
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(r * 0.04, -r * 0.72, r * 0.06, 0, Math.PI * 2);
      ctx.arc(-r * 0.11, -r * 0.68, r * 0.045, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    dorsalPath();
    ctx.stroke();

    // Small rear dorsal & pelvic fins
    ctx.fillStyle = isFlashing ? '#ffffff' : '#64543c';
    ctx.beginPath();
    ctx.moveTo(-r * 0.56, -r * 0.24);
    ctx.lineTo(-r * 0.78, -r * 0.42);
    ctx.lineTo(-r * 0.84, -r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bronze-olive torpedo shark body with creamy-white countershaded underside
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.44, -r * 0.04);
      ctx.bezierCurveTo(r * 1.12, -r * 0.5, -r * 0.18, -r * 0.52, -r * 1.06, -r * 0.12);
      ctx.lineTo(-r * 1.06, r * 0.12);
      ctx.bezierCurveTo(-r * 0.22, r * 0.46, r * 0.88, r * 0.44, r * 1.32, r * 0.14);
      ctx.quadraticCurveTo(r * 1.48, r * 0.05, r * 1.44, -r * 0.04);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.52,
      r * 0.46,
      [
        [0, '#4a3f2d'],
        [0.34, '#7d6b4d'],
        [0.62, '#b5a382'],
        [0.74, '#f1f5f9'],
        [1, '#cbd5e1'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();
    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      drawWetSpecularSheen(ctx, r * 0.22, -r * 0.24, r * 0.86, r * 0.14, -0.06, 0.3);
      drawGillSlits(ctx, r * 0.54, r * 0.02, r * 0.24, 5, r * 0.068, 'rgba(30, 41, 59, 0.62)');
      ctx.restore();
    }
    bodyPath();
    ctx.stroke();

    // Iconic HUGE sweeping wing-like rounded pectoral fin with snow-white tip!
    const pecPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 0.44, r * 0.14);
      ctx.bezierCurveTo(r * 0.34, r * 0.96 + finFlutter * 0.5, -r * 0.24, r * 1.06 + finFlutter * 0.7, -r * 0.38, r * 0.68 + finFlutter * 0.5);
      ctx.quadraticCurveTo(-r * 0.14, r * 0.32, r * 0.04, r * 0.16);
      ctx.closePath();
    };
    ctx.fillStyle = isFlashing ? '#ffffff' : '#6c5c42';
    pecPath();
    ctx.fill();
    if (!isFlashing) {
      ctx.save();
      pecPath();
      ctx.clip();
      const pwt = ctx.createLinearGradient(0, r * 0.56, 0, r * 1.06);
      pwt.addColorStop(0, 'rgba(255,255,255,0)');
      pwt.addColorStop(0.55, '#f1f5f9');
      pwt.addColorStop(1, '#ffffff');
      ctx.fillStyle = pwt;
      ctx.fillRect(-r * 0.45, r * 0.55, r * 0.95, r * 0.65);
      ctx.restore();
    }
    pecPath();
    ctx.stroke();

    // Serrated shark jaw & teeth
    if (!isFlashing) {
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.moveTo(r * 1.24, r * 0.14);
      ctx.quadraticCurveTo(r * 0.96, r * 0.3, r * 0.74, r * 0.17);
      ctx.quadraticCurveTo(r * 0.98, r * 0.12, r * 1.24, r * 0.14);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 6; i++) {
        const tx = r * (0.78 + i * 0.075);
        ctx.beginPath();
        ctx.moveTo(tx, r * 0.15);
        ctx.lineTo(tx + r * 0.032, r * 0.22);
        ctx.lineTo(tx + r * 0.062, r * 0.15);
        ctx.closePath();
        ctx.fill();
      }
      drawGlossyMarineEye(ctx, r * 0.96, -r * 0.08, r * 0.1, '#fde047', isAngry);
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 2. SHORTFIN MAKO SHARK (청상아리 — blazing metallic cobalt-sapphire bullet)
  // ==========================================================================
  if (id === 'mako_shark') {
    ctx.save();
    // Symmetrical high-speed crescent lunate tail (lamnid mackerel shark hallmark)
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.96, -r * 0.1);
        ctx.quadraticCurveTo(-r * 1.38, -r * 0.48 + wag * 0.8, -r * 1.68, -r * 0.9 + wag);
        ctx.quadraticCurveTo(-r * 1.4, -r * 0.24 + wag * 0.6, -r * 1.22, wag * 0.5);
        ctx.quadraticCurveTo(-r * 1.38, r * 0.26 + wag * 0.6, -r * 1.62, r * 0.8 + wag * 0.95);
        ctx.quadraticCurveTo(-r * 1.24, r * 0.3 + wag * 0.5, -r * 0.96, r * 0.1);
        ctx.closePath();
      },
      '#1d4ed8',
      '#1e3a8a',
      -r * 0.96,
      0,
      -r * 1.68,
      0,
      -r * 1.0,
      0,
      [
        [-r * 1.56, -r * 0.68 + wag * 0.85],
        [-r * 1.5, r * 0.6 + wag * 0.85],
      ],
      isFlashing,
      '#0f172a',
      1.6
    );

    // Sleek raked cobalt dorsal fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e40af';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(r * 0.28, -r * 0.34);
    ctx.quadraticCurveTo(r * 0.04, -r * 0.96, -r * 0.22, -r * 0.84);
    ctx.quadraticCurveTo(-r * 0.18, -r * 0.52, -r * 0.28, -r * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Aerodynamic pointed torpedo body
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.64, -r * 0.02);
      ctx.bezierCurveTo(r * 1.24, -r * 0.44, -r * 0.18, -r * 0.46, -r * 1.06, -r * 0.1);
      ctx.lineTo(-r * 1.06, r * 0.1);
      ctx.bezierCurveTo(-r * 0.2, r * 0.4, r * 0.94, r * 0.36, r * 1.5, r * 0.08);
      ctx.quadraticCurveTo(r * 1.68, r * 0.02, r * 1.64, -r * 0.02);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.48,
      r * 0.42,
      [
        [0, '#0f2557'],
        [0.32, '#1d4ed8'],
        [0.54, '#38bdf8'],
        [0.64, '#f8fafc'],
        [1, '#e2e8f0'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();
    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // Electric cobalt metallic flank sheen
      drawWetSpecularSheen(ctx, r * 0.32, -r * 0.2, r * 0.96, r * 0.11, -0.04, 0.42);
      // Caudal keel ridge near tail
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.72)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.64, 0);
      ctx.lineTo(-r * 1.06, 0);
      ctx.stroke();
      drawGillSlits(ctx, r * 0.56, r * 0.02, r * 0.26, 5, r * 0.068, 'rgba(15, 23, 42, 0.62)');
      ctx.restore();
    }
    bodyPath();
    ctx.stroke();

    // Swept sickle pectoral fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e40af';
    ctx.beginPath();
    ctx.moveTo(r * 0.36, r * 0.12);
    ctx.quadraticCurveTo(r * 0.06, r * 0.66 + finFlutter * 0.5, -r * 0.28, r * 0.62 + finFlutter * 0.6);
    ctx.quadraticCurveTo(-r * 0.04, r * 0.34, r * 0.04, r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Signature curved needle teeth protruding from slightly open jaw & jet-black mako eye
    if (!isFlashing) {
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.moveTo(r * 1.38, r * 0.08);
      ctx.quadraticCurveTo(r * 1.08, r * 0.26, r * 0.82, r * 0.14);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 6; i++) {
        const tx = r * (0.88 + i * 0.08);
        ctx.beginPath();
        ctx.moveTo(tx, r * 0.12);
        ctx.quadraticCurveTo(tx + r * 0.02, r * 0.22, tx - r * 0.015, r * 0.25);
        ctx.stroke();
      }
      drawGlossyMarineEye(ctx, r * 1.06, -r * 0.08, r * 0.11, '#1e3a8a', isAngry, '#020617');
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 3. BLUE MARLIN (청새치 — cobalt-indigo armored spearfish with neon flank bars)
  // ==========================================================================
  if (id === 'blue_marlin') {
    ctx.save();
    // Razor-sharp deeply forked crescent tail
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.94, -r * 0.08);
        ctx.quadraticCurveTo(-r * 1.28, -r * 0.44 + wag * 0.7, -r * 1.62, -r * 0.86 + wag);
        ctx.quadraticCurveTo(-r * 1.34, -r * 0.18 + wag * 0.5, -r * 1.16, wag * 0.45);
        ctx.quadraticCurveTo(-r * 1.34, r * 0.18 + wag * 0.5, -r * 1.62, r * 0.86 + wag);
        ctx.quadraticCurveTo(-r * 1.28, r * 0.44 + wag * 0.7, -r * 0.94, r * 0.08);
        ctx.closePath();
      },
      '#1e3a8a',
      '#0284c7',
      -r * 0.94,
      0,
      -r * 1.62,
      0,
      -r * 0.96,
      0,
      [
        [-r * 1.5, -r * 0.68 + wag * 0.85],
        [-r * 1.5, r * 0.68 + wag * 0.85],
      ],
      isFlashing,
      '#0f172a',
      1.5
    );

    // Tall sweeping sickle dorsal crest flowing along the back
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(r * 0.68, -r * 0.28);
        ctx.quadraticCurveTo(r * 0.52, -r * 1.02, r * 0.24, -r * 0.94);
        ctx.bezierCurveTo(-r * 0.02, -r * 0.52, -r * 0.48, -r * 0.44, -r * 0.84, -r * 0.18);
        ctx.lineTo(-r * 0.84, -r * 0.12);
        ctx.lineTo(r * 0.68, -r * 0.2);
        ctx.closePath();
      },
      '#1d4ed8',
      '#38bdf8',
      r * 0.4,
      -r * 0.24,
      r * 0.4,
      -r * 0.98,
      r * 0.35,
      -r * 0.24,
      [
        [r * 0.54, -r * 0.82],
        [r * 0.34, -r * 0.88],
        [r * 0.08, -r * 0.58],
        [-r * 0.24, -r * 0.44],
        [-r * 0.56, -r * 0.34],
      ],
      isFlashing,
      '#0f172a',
      1.5
    );

    // Iconic long tapered armored lance bill/spear
    const billGrad = isFlashing
      ? '#ffffff'
      : ctx.createLinearGradient(r * 0.95, 0, r * 2.15, 0);
    if (typeof billGrad !== 'string') {
      billGrad.addColorStop(0, '#0f172a');
      billGrad.addColorStop(0.55, '#334155');
      billGrad.addColorStop(1, '#e0f2fe');
    }
    ctx.fillStyle = billGrad;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(r * 1.02, -r * 0.12);
    ctx.lineTo(r * 2.14, -r * 0.03);
    ctx.lineTo(r * 1.02, r * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Muscular pelagic blue marlin torpedo torso
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.18, -r * 0.04);
      ctx.bezierCurveTo(r * 0.78, -r * 0.46, -r * 0.16, -r * 0.42, -r * 1.02, -r * 0.1);
      ctx.lineTo(-r * 1.02, r * 0.1);
      ctx.bezierCurveTo(-r * 0.2, r * 0.38, r * 0.7, r * 0.38, r * 1.14, r * 0.08);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.46,
      r * 0.4,
      [
        [0, '#0c1b4d'],
        [0.32, '#1d4ed8'],
        [0.58, '#7dd3fc'],
        [0.74, '#f8fafc'],
        [1, '#cbd5e1'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // Signature glowing electric-cyan vertical hunter stripes along cobalt flanks!
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.72)';
      ctx.lineWidth = Math.max(2, r * 0.065);
      for (let i = 0; i < 9; i++) {
        const bx = r * (0.48 - i * 0.145);
        ctx.beginPath();
        ctx.moveTo(bx, -r * 0.34);
        ctx.quadraticCurveTo(bx - r * 0.03, -r * 0.04, bx, r * 0.2);
        ctx.stroke();
      }
      drawWetSpecularSheen(ctx, r * 0.18, -r * 0.22, r * 0.85, r * 0.1, -0.05, 0.38);
      drawOperculumArc(ctx, r * 0.62, r * 0.02, r * 0.36, 'rgba(15, 23, 42, 0.55)');
      ctx.restore();
    }
    bodyPath();
    ctx.stroke();

    // Swept pectoral & long slender pelvic fins
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(r * 0.46, r * 0.12);
    ctx.quadraticCurveTo(r * 0.16, r * 0.62 + finFlutter * 0.5, -r * 0.12, r * 0.58 + finFlutter * 0.6);
    ctx.quadraticCurveTo(r * 0.08, r * 0.3, r * 0.2, r * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isFlashing) {
      drawGlossyMarineEye(ctx, r * 0.86, -r * 0.08, r * 0.11, '#38bdf8', isAngry);
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 4. SOUTHERN ELEPHANT SEAL (남방코끼리물범 — colossal pinniped with trunk snout)
  // ==========================================================================
  if (id === 'elephant_seal') {
    ctx.save();
    // Sweeping twin hind flippers paddling smoothly
    const paddle = Math.sin(t * 0.9) * r * 0.14;
    ctx.fillStyle = isFlashing ? '#ffffff' : '#334155';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-r * 0.96, -r * 0.08);
    ctx.quadraticCurveTo(-r * 1.48, -r * 0.44 + paddle, -r * 1.66, -r * 0.14 + paddle);
    ctx.quadraticCurveTo(-r * 1.38, r * 0.02, -r * 1.62, r * 0.36 + paddle);
    ctx.quadraticCurveTo(-r * 1.34, r * 0.42 + paddle * 0.6, -r * 0.94, r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Massive muscular blubber-heavy torso & thick bull neck
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.04, -r * 0.16);
      ctx.bezierCurveTo(r * 0.72, -r * 0.62, -r * 0.26, -r * 0.58, -r * 1.06, -r * 0.16);
      ctx.lineTo(-r * 1.06, r * 0.18);
      ctx.bezierCurveTo(-r * 0.22, r * 0.54, r * 0.68, r * 0.56, r * 1.04, r * 0.24);
      ctx.bezierCurveTo(r * 1.24, r * 0.14, r * 1.24, -r * 0.06, r * 1.04, -r * 0.16);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.6,
      r * 0.56,
      [
        [0, '#3f3f46'],
        [0.35, '#64748b'],
        [0.72, '#94a3b8'],
        [1, '#cbd5e1'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();
    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      drawWetSpecularSheen(ctx, r * 0.06, -r * 0.3, r * 0.88, r * 0.16, -0.05, 0.28);
      // Thick scarred bull-seal neck creases
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.42)';
      ctx.lineWidth = Math.max(1.8, r * 0.045);
      for (let i = 0; i < 3; i++) {
        const cx = r * (0.42 + i * 0.16);
        ctx.beginPath();
        ctx.moveTo(cx, -r * 0.38);
        ctx.quadraticCurveTo(cx - r * 0.08, 0, cx + r * 0.02, r * 0.38);
        ctx.stroke();
      }
      ctx.restore();
    }
    bodyPath();
    ctx.stroke();

    // Signature inflatable curved trunk-like proboscis nose!
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.36,
      r * 0.22,
      [
        [0, '#475569'],
        [0.5, '#64748b'],
        [1, '#475569'],
      ],
      isFlashing
    );
    ctx.beginPath();
    ctx.moveTo(r * 0.94, -r * 0.24);
    ctx.bezierCurveTo(r * 1.44, -r * 0.36, r * 1.54, r * 0.06, r * 1.32, r * 0.24);
    ctx.quadraticCurveTo(r * 1.18, r * 0.22, r * 1.14, r * 0.04);
    ctx.quadraticCurveTo(r * 1.06, -r * 0.04, r * 0.94, -r * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front muscular flipper
    ctx.fillStyle = isFlashing ? '#ffffff' : '#475569';
    ctx.beginPath();
    ctx.moveTo(r * 0.42, r * 0.2);
    ctx.quadraticCurveTo(r * 0.18, r * 0.68 + finFlutter * 0.4, -r * 0.18, r * 0.62 + finFlutter * 0.5);
    ctx.quadraticCurveTo(-r * 0.04, r * 0.36, r * 0.1, r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isFlashing) {
      // Whiskers
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.72)';
      ctx.lineWidth = 1.1;
      for (let w = -1; w <= 1; w++) {
        ctx.beginPath();
        ctx.moveTo(r * 1.12, r * (0.06 + w * 0.05));
        ctx.lineTo(r * 1.36, r * (0.14 + w * 0.07));
        ctx.stroke();
      }
      drawGlossyMarineEye(ctx, r * 0.86, -r * 0.16, r * 0.1, '#94a3b8', isAngry, '#020617');
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 5. CALIFORNIA SEA LION (바다사자 — golden-chestnut agile swimmer with ear flaps)
  // ==========================================================================
  if (id === 'california_sea_lion') {
    ctx.save();
    const undulate = Math.sin(t * 1.15) * r * 0.14;
    // Agile rear flippers
    ctx.fillStyle = isFlashing ? '#ffffff' : '#5c3416';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.94, -r * 0.08);
    ctx.quadraticCurveTo(-r * 1.44, -r * 0.36 + undulate, -r * 1.56, -r * 0.06 + undulate);
    ctx.quadraticCurveTo(-r * 1.3, r * 0.04, -r * 1.52, r * 0.32 + undulate);
    ctx.quadraticCurveTo(-r * 1.24, r * 0.34 + undulate * 0.6, -r * 0.9, r * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sleek golden-chestnut S-curved sea lion body & raised graceful neck
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.32, -r * 0.18);
      ctx.bezierCurveTo(r * 1.18, -r * 0.44, r * 0.82, -r * 0.44, r * 0.56, -r * 0.32);
      ctx.bezierCurveTo(r * 0.1, -r * 0.42, -r * 0.52, -r * 0.34, -r * 1.02, -r * 0.08);
      ctx.lineTo(-r * 1.02, r * 0.12);
      ctx.bezierCurveTo(-r * 0.42, r * 0.36, r * 0.34, r * 0.38, r * 0.86, r * 0.12);
      ctx.quadraticCurveTo(r * 1.16, r * 0.04, r * 1.32, -r * 0.06);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.45,
      r * 0.4,
      [
        [0, '#713f12'],
        [0.35, '#a16207'],
        [0.68, '#ca8a04'],
        [1, '#fde68a'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();
    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      drawWetSpecularSheen(ctx, r * 0.08, -r * 0.22, r * 0.84, r * 0.12, -0.08, 0.34);
      ctx.restore();
    }
    bodyPath();
    ctx.stroke();

    // Long wing-like foreflippers (sea lion signature!)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#6b3e17';
    ctx.beginPath();
    ctx.moveTo(r * 0.48, r * 0.1);
    ctx.bezierCurveTo(r * 0.32, r * 0.78 + finFlutter * 0.8, -r * 0.22, r * 0.92 + finFlutter, -r * 0.34, r * 0.64 + finFlutter * 0.7);
    ctx.quadraticCurveTo(-r * 0.08, r * 0.34, r * 0.12, r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isFlashing) {
      // Cute visible external ear flap (distinguishes sea lions from earless seals!)
      ctx.fillStyle = '#5c3416';
      ctx.beginPath();
      ctx.ellipse(r * 0.78, -r * 0.28, r * 0.08, r * 0.04, -0.45, 0, Math.PI * 2);
      ctx.fill();
      // Black button nose & smiling whiskers
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(r * 1.3, -r * 0.14, r * 0.06, r * 0.045, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 251, 235, 0.85)';
      ctx.lineWidth = 1;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(r * 1.2, -r * 0.08 + i * r * 0.04);
        ctx.lineTo(r * 1.44, -r * 0.04 + i * r * 0.07);
        ctx.stroke();
      }
      drawGlossyMarineEye(ctx, r * 1.0, -r * 0.22, r * 0.1, '#78350f', isAngry, '#020617');
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 6. FALSE KILLER WHALE (흑범고래 — glossy obsidian streamlined predator)
  // ==========================================================================
  if (id === 'false_killer_whale') {
    ctx.save();
    const fluke = Math.sin(t * 0.85) * r * 0.16;
    // Powerful dark obsidian tail fluke
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-r * 1.04, -r * 0.08);
    ctx.quadraticCurveTo(-r * 1.48, -r * 0.5 + fluke, -r * 1.72, -r * 0.68 + fluke);
    ctx.quadraticCurveTo(-r * 1.44, -r * 0.14 + fluke * 0.5, -r * 1.28, fluke * 0.4);
    ctx.quadraticCurveTo(-r * 1.44, r * 0.16 + fluke * 0.5, -r * 1.72, r * 0.68 + fluke);
    ctx.quadraticCurveTo(-r * 1.48, r * 0.5 + fluke, -r * 1.04, r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Swept falcate dorsal fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e293b';
    ctx.beginPath();
    ctx.moveTo(r * 0.14, -r * 0.34);
    ctx.quadraticCurveTo(-r * 0.08, -r * 0.96, -r * 0.36, -r * 0.86);
    ctx.quadraticCurveTo(-r * 0.22, -r * 0.52, -r * 0.32, -r * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Long slender tapering melon-headed cetacean body
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.48, -r * 0.02);
      ctx.bezierCurveTo(r * 1.32, -r * 0.4, r * 0.24, -r * 0.44, -r * 1.1, -r * 0.1);
      ctx.lineTo(-r * 1.1, r * 0.1);
      ctx.bezierCurveTo(-r * 0.16, r * 0.38, r * 0.88, r * 0.38, r * 1.38, r * 0.12);
      ctx.quadraticCurveTo(r * 1.54, r * 0.06, r * 1.48, -r * 0.02);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.44,
      r * 0.4,
      [
        [0, '#020617'],
        [0.32, '#1e293b'],
        [0.72, '#334155'],
        [1, '#64748b'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // Subtle silvery-grey ventral chest anchor blaze (distinctive Pseudorca trait)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.48)';
      ctx.beginPath();
      ctx.ellipse(r * 0.44, r * 0.28, r * 0.54, r * 0.12, -0.05, 0, Math.PI * 2);
      ctx.fill();
      drawWetSpecularSheen(ctx, r * 0.24, -r * 0.22, r * 0.96, r * 0.1, -0.04, 0.36);
      ctx.restore();
    }
    bodyPath();
    ctx.stroke();

    // Signature S-curved "elbowed" narrow pectoral flipper
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
    ctx.beginPath();
    ctx.moveTo(r * 0.46, r * 0.14);
    ctx.bezierCurveTo(r * 0.32, r * 0.58 + finFlutter * 0.5, -r * 0.06, r * 0.72 + finFlutter * 0.6, -r * 0.18, r * 0.58 + finFlutter * 0.5);
    ctx.quadraticCurveTo(r * 0.06, r * 0.32, r * 0.16, r * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isFlashing) {
      // Conical tooth smile line
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(r * 1.4, r * 0.08);
      ctx.quadraticCurveTo(r * 1.12, r * 0.18, r * 0.84, r * 0.1);
      ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      for (let i = 0; i < 6; i++) {
        const tx = r * (0.92 + i * 0.075);
        ctx.beginPath();
        ctx.arc(tx, r * 0.12, r * 0.024, 0, Math.PI * 2);
        ctx.fill();
      }
      drawGlossyMarineEye(ctx, r * 0.98, -r * 0.05, r * 0.085, '#64748b', isAngry, '#020617');
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 7. BLUE RIBBON EEL (리본장어 — electric sapphire ribbon with neon-gold crest & floral nostrils!)
  // ==========================================================================
  if (id === 'ribbon_eel') {
    ctx.save();
    // Compute sinuous 9-point ribbon spine flowing like silk in the current
    const pts: Array<[number, number]> = [];
    const segs = 10;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs; // 0 = head, 1 = tail tip
      const sx = r * (0.98 - f * 2.55);
      const sy = Math.sin(t * 1.45 - f * 5.2) * (r * 0.34 * (0.35 + f * 0.85));
      pts.push([sx, sy]);
    }

    // Blazing neon-gold continuous dorsal ribbon fin crest
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pts[0][0] - r * 0.1, pts[0][1] - r * 0.1);
    for (let i = 1; i <= segs; i++) {
      const crestH = r * (0.34 - (i / segs) * 0.14);
      ctx.lineTo(pts[i][0], pts[i][1] - crestH);
    }
    for (let i = segs; i >= 0; i--) {
      ctx.lineTo(pts[i][0], pts[i][1] + r * 0.04);
    }
    ctx.closePath();
    ctx.fillStyle = isFlashing
      ? '#ffffff'
      : makeRichBodyGrad(
          ctx,
          -r * 0.65,
          r * 0.45,
          [
            [0, '#fef08a'],
            [0.45, '#facc15'],
            [1, '#eab308'],
          ],
          false
        );
    ctx.fill();
    ctx.strokeStyle = 'rgba(161, 98, 7, 0.72)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // Electric sapphire-blue undulating ribbon body
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i <= segs; i++) {
      ctx.lineTo(pts[i][0], pts[i][1]);
    }
    // Outer ink outline
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = r * 0.42;
    ctx.stroke();
    // Vibrant royal sapphire body stroke
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#2563eb';
    ctx.lineWidth = r * 0.34;
    ctx.stroke();
    // Bright cyan-azure silk highlight spine
    if (!isFlashing) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.78)';
      ctx.lineWidth = r * 0.12;
      ctx.stroke();
    }
    ctx.restore();

    // Expressive open yellow jaw & iconic flared golden trumpet nasal petals!
    const hx = pts[0][0];
    const hy = pts[0][1];
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1d4ed8';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(hx + r * 0.04, hy - r * 0.04, r * 0.28, r * 0.18, -0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Open bright yellow lower jaw
    ctx.fillStyle = isFlashing ? '#ffffff' : '#facc15';
    ctx.beginPath();
    ctx.moveTo(hx + r * 0.04, hy + r * 0.04);
    ctx.lineTo(hx + r * 0.48, hy + r * 0.16);
    ctx.lineTo(hx + r * 0.36, hy + r * 0.26);
    ctx.lineTo(hx - r * 0.02, hy + r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upper snout + flared golden leaf-like anterior nostril trumpets!
    ctx.fillStyle = isFlashing ? '#ffffff' : '#fde047';
    ctx.beginPath();
    ctx.moveTo(hx + r * 0.16, hy - r * 0.08);
    ctx.lineTo(hx + r * 0.52, hy - r * 0.06);
    ctx.lineTo(hx + r * 0.44, hy + r * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isFlashing) {
      // Flared golden nasal petals
      ctx.fillStyle = '#fef08a';
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 1.1;
      for (const dy of [-r * 0.18, -r * 0.08]) {
        ctx.beginPath();
        ctx.ellipse(hx + r * 0.54, hy + dy, r * 0.12, r * 0.065, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      drawGlossyMarineEye(ctx, hx + r * 0.18, hy - r * 0.08, r * 0.095, '#fde047', isAngry);
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 8. COPPERBAND BUTTERFLYFISH (구리띠 나비고기 — pearlescent disc with copper bands & false eyespot)
  // ==========================================================================
  if (id === 'butterflyfish_copperband') {
    ctx.save();
    // Translucent fanning caudal fin
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.72, -r * 0.18);
        ctx.lineTo(-r * 1.24, -r * 0.44 + wag * 0.7);
        ctx.quadraticCurveTo(-r * 1.12, wag * 0.5, -r * 1.24, r * 0.44 + wag * 0.7);
        ctx.lineTo(-r * 0.72, r * 0.18);
        ctx.closePath();
      },
      'rgba(248, 250, 252, 0.72)',
      'rgba(186, 230, 253, 0.35)',
      -r * 0.72,
      0,
      -r * 1.24,
      0,
      -r * 0.74,
      0,
      [
        [-r * 1.18, -r * 0.32 + wag * 0.6],
        [-r * 1.12, wag * 0.5],
        [-r * 1.18, r * 0.32 + wag * 0.6],
      ],
      isFlashing,
      'rgba(51, 65, 85, 0.6)',
      1.2
    );

    // Tall pearlescent discoid butterflyfish body + delicate long tweezer beak
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.38, -r * 0.04);
      ctx.lineTo(r * 0.88, -r * 0.16);
      ctx.bezierCurveTo(r * 0.64, -r * 0.94, -r * 0.46, -r * 1.06, -r * 0.8, -r * 0.22);
      ctx.lineTo(-r * 0.8, r * 0.22);
      ctx.bezierCurveTo(-r * 0.46, r * 1.04, r * 0.6, r * 0.94, r * 0.86, r * 0.14);
      ctx.lineTo(r * 1.36, r * 0.04);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 1.0,
      r * 1.0,
      [
        [0, '#e2e8f0'],
        [0.25, '#ffffff'],
        [0.75, '#f8fafc'],
        [1, '#cbd5e1'],
      ],
      isFlashing
    );
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // Subtle pearlescent silver vertical pinstripes
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
      ctx.lineWidth = 1.1;
      for (let i = -5; i <= 5; i++) {
        ctx.beginPath();
        ctx.moveTo(i * r * 0.14, -r);
        ctx.lineTo(i * r * 0.14, r);
        ctx.stroke();
      }
      // 4 iconic gleaming metallic copper-orange vertical bands bordered in dark ink!
      const bands: Array<[number, number]> = [
        [r * 0.68, r * 0.14], // eye band
        [r * 0.24, r * 0.22], // front mid band
        [-r * 0.26, r * 0.24], // rear mid band
        [-r * 0.66, r * 0.16], // peduncle band
      ];
      for (const [bx, bw] of bands) {
        const bg = ctx.createLinearGradient(bx - bw * 0.5, 0, bx + bw * 0.5, 0);
        bg.addColorStop(0, '#c2410c');
        bg.addColorStop(0.5, '#fb923c');
        bg.addColorStop(1, '#ea580c');
        ctx.fillStyle = bg;
        ctx.fillRect(bx - bw * 0.5, -r * 1.1, bw, r * 2.2);
        ctx.strokeStyle = '#431407';
        ctx.lineWidth = 1.25;
        ctx.strokeRect(bx - bw * 0.5, -r * 1.1, bw, r * 2.2);
      }
      // Iconic deceptive black false eyespot (ocellus) ringed in crisp white near upper rear fin!
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-r * 0.46, -r * 0.44, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(-r * 0.46, -r * 0.44, r * 0.13, 0, Math.PI * 2);
      ctx.fill();

      drawWetSpecularSheen(ctx, r * 0.06, -r * 0.36, r * 0.52, r * 0.16, -0.1, 0.3);
      ctx.restore();
    }
    bodyPath();
    ctx.stroke();

    if (!isFlashing) {
      drawGlossyMarineEye(ctx, r * 0.68, -r * 0.1, r * 0.12, '#facc15', isAngry);
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 9. PICASSO TRIGGERFISH (피카소 쥐치 — geometric cubist tropical artwork + trigger spine!)
  // ==========================================================================
  if (id === 'regal_triggerfish') {
    ctx.save();
    // Translucent fan tail
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.86, -r * 0.14);
        ctx.lineTo(-r * 1.34, -r * 0.42 + wag * 0.7);
        ctx.quadraticCurveTo(-r * 1.24, wag * 0.5, -r * 1.34, r * 0.42 + wag * 0.7);
        ctx.lineTo(-r * 0.86, r * 0.14);
        ctx.closePath();
      },
      'rgba(254, 240, 138, 0.78)',
      'rgba(255, 255, 255, 0.38)',
      -r * 0.86,
      0,
      -r * 1.34,
      0,
      -r * 0.86,
      0,
      [
        [-r * 1.28, -r * 0.28 + wag * 0.6],
        [-r * 1.22, wag * 0.5],
        [-r * 1.28, r * 0.28 + wag * 0.6],
      ],
      isFlashing,
      '#0f172a',
      1.3
    );

    // Signature locking dorsal trigger spine (raises higher when agitated!)
    const triggerLift = isAngry ? r * 0.18 : 0;
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(r * 0.24, -r * 0.48);
    ctx.lineTo(r * 0.1, -r * 0.92 - triggerLift);
    ctx.lineTo(-r * 0.12, -r * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Translucent undulating rear dorsal & anal ribbon fins
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.1, -r * 0.52);
        ctx.quadraticCurveTo(-r * 0.48, -r * 0.82 + finFlutter, -r * 0.82, -r * 0.26);
        ctx.closePath();
      },
      'rgba(186, 230, 253, 0.75)',
      'rgba(255, 255, 255, 0.35)',
      -r * 0.45,
      -r * 0.45,
      -r * 0.45,
      -r * 0.82,
      -r * 0.45,
      -r * 0.42,
      [
        [-r * 0.26, -r * 0.68],
        [-r * 0.52, -r * 0.7],
        [-r * 0.7, -r * 0.44],
      ],
      isFlashing
    );
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.08, r * 0.48);
        ctx.quadraticCurveTo(-r * 0.46, r * 0.8 - finFlutter, -r * 0.82, r * 0.24);
        ctx.closePath();
      },
      'rgba(186, 230, 253, 0.75)',
      'rgba(255, 255, 255, 0.35)',
      -r * 0.45,
      r * 0.42,
      -r * 0.45,
      r * 0.8,
      -r * 0.45,
      r * 0.4,
      [
        [-r * 0.26, r * 0.66],
        [-r * 0.52, r * 0.68],
        [-r * 0.7, r * 0.42],
      ],
      isFlashing
    );

    // Angular diamond Picasso Triggerfish body
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.18, r * 0.04);
      ctx.lineTo(r * 0.34, -r * 0.6);
      ctx.lineTo(-r * 0.92, -r * 0.16);
      ctx.lineTo(-r * 0.92, r * 0.16);
      ctx.lineTo(r * 0.14, r * 0.58);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.62,
      r * 0.6,
      [
        [0, '#ca8a04'],
        [0.42, '#fef3c7'],
        [0.75, '#f8fafc'],
        [1, '#e2e8f0'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // Cubist Picasso diagonal stripes: jet-black wedge + sky-blue + golden-orange + crimson bars!
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.moveTo(r * 0.16, r * 0.04);
      ctx.lineTo(-r * 0.66, r * 0.56);
      ctx.lineTo(-r * 0.96, r * 0.2);
      ctx.lineTo(-r * 0.46, -r * 0.1);
      ctx.closePath();
      ctx.fill();

      // Diagonal electric-cyan eye stripes
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = r * 0.11;
      ctx.beginPath();
      ctx.moveTo(r * 0.42, -r * 0.54);
      ctx.lineTo(r * 0.34, r * 0.02);
      ctx.moveTo(r * 0.26, -r * 0.54);
      ctx.lineTo(r * 0.18, r * 0.02);
      ctx.stroke();

      // Diagonal orange-gold cheek sash from mouth to pectoral
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = r * 0.13;
      ctx.beginPath();
      ctx.moveTo(r * 1.12, r * 0.08);
      ctx.lineTo(r * 0.26, r * 0.26);
      ctx.stroke();

      // White diagonal rear bars over the black wedge
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = r * 0.07;
      ctx.beginPath();
      ctx.moveTo(-r * 0.2, r * 0.08);
      ctx.lineTo(-r * 0.48, r * 0.54);
      ctx.moveTo(-r * 0.44, r * 0.04);
      ctx.lineTo(-r * 0.72, r * 0.44);
      ctx.stroke();

      // Neon-blue lipstick mouth trim
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(r * 1.14, r * 0.04, r * 0.13, 0, Math.PI * 2);
      ctx.fill();

      drawWetSpecularSheen(ctx, r * 0.12, -r * 0.24, r * 0.64, r * 0.14, -0.15, 0.28);
      ctx.restore();
    }
    bodyPath();
    ctx.stroke();

    if (!isFlashing) {
      drawGlossyMarineEye(ctx, r * 0.34, -r * 0.34, r * 0.12, '#fde047', isAngry);
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 10. HAIRY FROGFISH (씬벵이 — fiery scarlet bumpy sponge-fish with dangling worm lure!)
  // ==========================================================================
  if (id === 'frogfish_angler') {
    ctx.save();
    // Rounded bumpy caudal tail fin
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.76, -r * 0.18);
        ctx.bezierCurveTo(-r * 1.24, -r * 0.42 + wag * 0.6, -r * 1.28, r * 0.42 + wag * 0.6, -r * 0.76, r * 0.18);
        ctx.closePath();
      },
      '#ea580c',
      '#fbbf24',
      -r * 0.76,
      0,
      -r * 1.24,
      0,
      -r * 0.78,
      0,
      [
        [-r * 1.14, -r * 0.22 + wag * 0.5],
        [-r * 1.18, wag * 0.5],
        [-r * 1.14, r * 0.22 + wag * 0.5],
      ],
      isFlashing,
      '#431407',
      1.5
    );

    // Waving fishing-rod illicium + wriggling pink worm esca lure!
    const lureSway = Math.sin(t * 2.4) * r * 0.22;
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#fed7aa';
    ctx.lineWidth = Math.max(1.4, r * 0.07);
    ctx.beginPath();
    ctx.moveTo(r * 0.66, -r * 0.44);
    ctx.quadraticCurveTo(r * 0.96, -r * 1.04, r * 1.24 + lureSway * 0.5, -r * 0.62 + lureSway * 0.3);
    ctx.stroke();

    if (!isFlashing) {
      // Glowing wriggling pink worm lure
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = Math.max(2.6, r * 0.13);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(r * 1.24 + lureSway * 0.5, -r * 0.62 + lureSway * 0.3);
      ctx.quadraticCurveTo(
        r * 1.38 + lureSway,
        -r * 0.46,
        r * 1.22 + lureSway * 0.7,
        -r * 0.32
      );
      ctx.stroke();
    }

    // Lumpy sponge-textured globular frogfish body
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 0.94, -r * 0.12);
      ctx.bezierCurveTo(r * 0.84, -r * 0.72, -r * 0.38, -r * 0.82, -r * 0.86, -r * 0.2);
      ctx.bezierCurveTo(-r * 0.94, r * 0.36, -r * 0.34, r * 0.78, r * 0.46, r * 0.68);
      ctx.bezierCurveTo(r * 0.92, r * 0.6, r * 1.06, r * 0.18, r * 0.94, -r * 0.12);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.78,
      r * 0.74,
      [
        [0, '#b91c1c'],
        [0.35, '#ef4444'],
        [0.68, '#f97316'],
        [1, '#fbbf24'],
      ],
      isFlashing
    );
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 1.8;
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // Camouflage sponge-wart spots & algae filaments
      const warts: Array<[number, number, number, string]> = [
        [r * 0.22, -r * 0.32, r * 0.16, '#991b1b'],
        [-r * 0.24, -r * 0.22, r * 0.2, '#7c2d12'],
        [-r * 0.46, r * 0.18, r * 0.17, '#c2410c'],
        [r * 0.18, r * 0.3, r * 0.18, '#dc2626'],
        [r * 0.56, r * 0.12, r * 0.12, '#fde047'],
      ];
      for (const [wx, wy, wr, col] of warts) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(wx, wy, wr, 0, Math.PI * 2);
        ctx.fill();
      }
      drawWetSpecularSheen(ctx, r * 0.1, -r * 0.38, r * 0.52, r * 0.16, -0.1, 0.26);
      ctx.restore();
    }
    bodyPath();
    ctx.stroke();

    // Foot-like "walking" elbowed pectoral fin gripping the reef
    ctx.fillStyle = isFlashing ? '#ffffff' : '#dc2626';
    ctx.beginPath();
    ctx.moveTo(r * 0.14, r * 0.38);
    ctx.quadraticCurveTo(r * 0.04, r * 0.88 + finFlutter * 0.4, r * 0.34, r * 0.92 + finFlutter * 0.4);
    ctx.quadraticCurveTo(r * 0.42, r * 0.72, r * 0.32, r * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isFlashing) {
      // Big upturned grumpy ambush mouth
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(r * 0.94, -r * 0.1);
      ctx.quadraticCurveTo(r * 0.72, r * 0.18, r * 0.48, r * 0.22);
      ctx.stroke();
      drawGlossyMarineEye(ctx, r * 0.64, -r * 0.22, r * 0.13, '#fde047', isAngry);
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 11. SPINY PORCUPINEFISH (가시복 — adorable big-eyed puffer bristling with ivory quills!)
  // ==========================================================================
  if (id === 'porcupinefish_spiny') {
    ctx.save();
    const puffed = isAngry;
    const inflate = puffed ? 1.24 : 1.0;
    ctx.scale(inflate, inflate);

    // Translucent fanning caudal fin
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.82, -r * 0.14);
        ctx.lineTo(-r * 1.28, -r * 0.34 + wag * 0.65);
        ctx.quadraticCurveTo(-r * 1.18, wag * 0.5, -r * 1.28, r * 0.34 + wag * 0.65);
        ctx.lineTo(-r * 0.82, r * 0.14);
        ctx.closePath();
      },
      'rgba(217, 198, 155, 0.78)',
      'rgba(255, 255, 255, 0.36)',
      -r * 0.82,
      0,
      -r * 1.28,
      0,
      -r * 0.84,
      0,
      [
        [-r * 1.22, -r * 0.22 + wag * 0.5],
        [-r * 1.22, r * 0.22 + wag * 0.5],
      ],
      isFlashing
    );

    // Radial ring of sharp ivory defensive porcupine quills!
    const spineLen = puffed ? r * 0.34 : r * 0.18;
    const spineCount = 16;
    ctx.fillStyle = isFlashing ? '#ffffff' : '#fefce8';
    ctx.strokeStyle = '#713f12';
    ctx.lineWidth = 1.1;
    for (let i = 0; i < spineCount; i++) {
      const ang = (i / spineCount) * Math.PI * 2;
      const bx = Math.cos(ang) * r * 0.84;
      const by = Math.sin(ang) * r * 0.66;
      const tx = Math.cos(ang) * (r * 0.84 + spineLen);
      const ty = Math.sin(ang) * (r * 0.66 + spineLen);
      const px = -Math.sin(ang) * r * 0.065;
      const py = Math.cos(ang) * r * 0.065;
      ctx.beginPath();
      ctx.moveTo(bx + px, by + py);
      ctx.lineTo(tx, ty);
      ctx.lineTo(bx - px, by - py);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Plump sandy-olive spotted ovoid body
    const bodyPath = () => {
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.9, r * 0.72, 0, 0, Math.PI * 2);
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.72,
      r * 0.72,
      [
        [0, '#854d0e'],
        [0.34, '#ca8a04'],
        [0.64, '#fde68a'],
        [0.84, '#fefce8'],
        [1, '#e2e8f0'],
      ],
      isFlashing
    );
    ctx.strokeStyle = '#422006';
    ctx.lineWidth = 1.7;
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // Warm olive-brown saddle patches & scattered freckles
      ctx.fillStyle = 'rgba(113, 63, 18, 0.45)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.22, -r * 0.44, r * 0.34, r * 0.24, 0, 0, Math.PI * 2);
      ctx.ellipse(r * 0.34, -r * 0.48, r * 0.28, r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#422006';
      for (let i = 0; i < 12; i++) {
        const dx = Math.cos(i * 2.1) * r * 0.56;
        const dy = -r * 0.14 + Math.sin(i * 1.7) * r * 0.32;
        ctx.beginPath();
        ctx.arc(dx, dy, r * 0.045, 0, Math.PI * 2);
        ctx.fill();
      }
      drawWetSpecularSheen(ctx, r * 0.04, -r * 0.38, r * 0.56, r * 0.15, -0.06, 0.34);
      ctx.restore();
    }
    bodyPath();
    ctx.stroke();

    if (!isFlashing) {
      // Cute fused beak smile & huge soulful turquoise-gold eyes!
      ctx.fillStyle = '#fef3c7';
      ctx.strokeStyle = '#713f12';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.ellipse(r * 0.84, r * 0.1, r * 0.1, r * 0.08, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawGlossyMarineEye(ctx, r * 0.56, -r * 0.14, r * 0.2, '#22d3ee', isAngry);
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 12. REEF TRUMPETFISH (대롱주둥이 — golden-emerald needle-body with flared trumpet snout)
  // ==========================================================================
  if (id === 'trumpetfish_reef') {
    ctx.save();
    // Delicate fanning tail at rear
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 1.18, -r * 0.08);
        ctx.lineTo(-r * 1.62, -r * 0.3 + wag * 0.6);
        ctx.quadraticCurveTo(-r * 1.52, wag * 0.45, -r * 1.62, r * 0.3 + wag * 0.6);
        ctx.lineTo(-r * 1.18, r * 0.08);
        ctx.closePath();
      },
      'rgba(250, 204, 21, 0.78)',
      'rgba(255, 255, 255, 0.35)',
      -r * 1.18,
      0,
      -r * 1.62,
      0,
      -r * 1.2,
      0,
      [
        [-r * 1.54, -r * 0.18 + wag * 0.5],
        [-r * 1.54, r * 0.18 + wag * 0.5],
      ],
      isFlashing
    );

    // Opposite rear dorsal & anal fins (characteristic Aulostomus silhouette)
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.56, -r * 0.2);
        ctx.quadraticCurveTo(-r * 0.84, -r * 0.52 + finFlutter, -r * 1.04, -r * 0.16);
        ctx.closePath();
      },
      'rgba(253, 224, 71, 0.8)',
      'rgba(254, 249, 195, 0.4)',
      -r * 0.8,
      -r * 0.18,
      -r * 0.8,
      -r * 0.52,
      -r * 0.8,
      -r * 0.18,
      [[-r * 0.82, -r * 0.42]],
      isFlashing
    );
    drawRayedFin(
      ctx,
      () => {
        ctx.beginPath();
        ctx.moveTo(-r * 0.56, r * 0.2);
        ctx.quadraticCurveTo(-r * 0.84, r * 0.52 - finFlutter, -r * 1.04, r * 0.16);
        ctx.closePath();
      },
      'rgba(253, 224, 71, 0.8)',
      'rgba(254, 249, 195, 0.4)',
      -r * 0.8,
      r * 0.18,
      -r * 0.8,
      r * 0.52,
      -r * 0.8,
      r * 0.18,
      [[-r * 0.82, r * 0.42]],
      isFlashing
    );

    // Ultra-elongated tubular trumpet body + flared horn snout
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.72, -r * 0.12);
      ctx.lineTo(r * 1.54, -r * 0.08);
      ctx.lineTo(r * 0.82, -r * 0.14);
      ctx.bezierCurveTo(r * 0.32, -r * 0.3, -r * 0.64, -r * 0.28, -r * 1.24, -r * 0.1);
      ctx.lineTo(-r * 1.24, r * 0.1);
      ctx.bezierCurveTo(-r * 0.64, r * 0.28, r * 0.32, r * 0.28, r * 0.84, r * 0.14);
      ctx.lineTo(r * 1.54, r * 0.08);
      ctx.lineTo(r * 1.74, r * 0.13);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.3,
      r * 0.3,
      [
        [0, '#a16207'],
        [0.32, '#eab308'],
        [0.64, '#fde047'],
        [1, '#fef9c3'],
      ],
      isFlashing
    );
    ctx.strokeStyle = '#422006';
    ctx.lineWidth = 1.5;
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // Subtle amber camouflage crossbars & emerald shimmer
      ctx.fillStyle = 'rgba(133, 77, 14, 0.32)';
      for (let i = 0; i < 8; i++) {
        ctx.fillRect(r * (0.64 - i * 0.23), -r * 0.32, r * 0.09, r * 0.64);
      }
      drawWetSpecularSheen(ctx, r * 0.16, -r * 0.12, r * 1.28, r * 0.06, 0, 0.35);
      ctx.restore();
    }
    bodyPath();
    ctx.stroke();

    if (!isFlashing) {
      // Tiny chin barbel under trumpet tip + bright eye
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(r * 1.66, r * 0.12);
      ctx.lineTo(r * 1.72, r * 0.22);
      ctx.stroke();
      drawGlossyMarineEye(ctx, r * 0.84, -r * 0.06, r * 0.095, '#38bdf8', isAngry);
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 13. FRILLED SHARK (주름상어 — living fossil eel-shark with 6 scarlet gill collars!)
  // ==========================================================================
  if (id === 'frilled_shark') {
    ctx.save();
    // Sinuous eel-like shark body points
    const pts: Array<[number, number]> = [];
    const segs = 8;
    for (let i = 0; i <= segs; i++) {
      const f = i / segs;
      const sx = r * (0.98 - f * 2.48);
      const sy = Math.sin(t * 1.1 - f * 4.4) * (r * 0.22 * (0.2 + f * 0.9));
      pts.push([sx, sy]);
    }

    // Long low ribbon-like caudal & rear dorsal fins
    ctx.fillStyle = isFlashing ? '#ffffff' : '#3b2c2a';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pts[4][0], pts[4][1] - r * 0.14);
    ctx.quadraticCurveTo(pts[6][0], pts[6][1] - r * 0.42, pts[8][0] - r * 0.22, pts[8][1] - r * 0.06);
    ctx.quadraticCurveTo(pts[7][0], pts[7][1] + r * 0.34, pts[4][0], pts[4][1] + r * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dark chocolate-slate undulating eel-shark torso
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i <= segs; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = r * 0.56;
    ctx.stroke();
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#4a3a37';
    ctx.lineWidth = r * 0.46;
    ctx.stroke();
    if (!isFlashing) {
      ctx.strokeStyle = 'rgba(148, 128, 122, 0.38)';
      ctx.lineWidth = r * 0.16;
      ctx.stroke();
    }
    ctx.restore();

    // Iconic 6 ornate scarlet-fringed frilled gill collars wrapping the throat!
    if (!isFlashing) {
      for (let g = 0; g < 6; g++) {
        const gx = r * (0.64 - g * 0.11);
        const gy = pts[0][1] + (pts[1][1] - pts[0][1]) * (g / 6);
        ctx.strokeStyle = '#991b1b';
        ctx.lineWidth = Math.max(2.2, r * 0.075);
        ctx.beginPath();
        ctx.moveTo(gx, gy - r * 0.22);
        ctx.bezierCurveTo(gx - r * 0.08, gy - r * 0.05, gx + r * 0.06, gy + r * 0.08, gx - r * 0.02, gy + r * 0.24);
        ctx.stroke();
        ctx.strokeStyle = '#fca5a5';
        ctx.lineWidth = Math.max(0.9, r * 0.028);
        ctx.stroke();
      }
    }

    // Reptilian prehistoric head with grinning wide jaw & trident needle teeth!
    const hx = pts[0][0];
    const hy = pts[0][1];
    ctx.fillStyle = isFlashing ? '#ffffff' : '#3b2c2a';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(hx + r * 0.12, hy - r * 0.02, r * 0.42, r * 0.24, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (!isFlashing) {
      // Wide prehistoric jaw slit packed with white needle fangs
      ctx.fillStyle = '#450a0a';
      ctx.beginPath();
      ctx.moveTo(hx + r * 0.5, hy + r * 0.02);
      ctx.quadraticCurveTo(hx + r * 0.18, hy + r * 0.24, hx - r * 0.12, hy + r * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#f8fafc';
      for (let i = 0; i < 7; i++) {
        const tx = hx - r * 0.04 + i * r * 0.072;
        ctx.beginPath();
        ctx.moveTo(tx, hy + r * 0.06);
        ctx.lineTo(tx + r * 0.022, hy + r * 0.15);
        ctx.lineTo(tx + r * 0.044, hy + r * 0.06);
        ctx.closePath();
        ctx.fill();
      }
      // Eerie luminous emerald-amber abyssal eye
      drawGlossyMarineEye(ctx, hx + r * 0.26, hy - r * 0.08, r * 0.11, '#4ade80', isAngry);
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 14. DUMBO OCTOPUS (덤보문어 — adorable peach-lavender abyssal ear-flapping octopod!)
  // ==========================================================================
  if (id === 'dumbo_octopus_real') {
    ctx.save();
    const earFlap = Math.sin(t * 1.55) * 0.42;
    const bellPulse = Math.sin(t * 1.2) * r * 0.06;

    // Back cute elephant-ear mantle fin
    ctx.save();
    ctx.translate(-r * 0.18, -r * 0.34);
    ctx.rotate(-0.45 - earFlap);
    ctx.fillStyle = isFlashing ? '#ffffff' : '#f9a8d4';
    ctx.strokeStyle = '#831843';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(-r * 0.34, 0, r * 0.42, r * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Bell-like webbed skirt & 8 stubby curling umbrella tentacles
    const skirtPath = () => {
      ctx.beginPath();
      ctx.moveTo(-r * 0.84 - bellPulse, r * 0.28);
      ctx.bezierCurveTo(-r * 0.78, -r * 0.42, r * 0.78, -r * 0.42, r * 0.84 + bellPulse, r * 0.28);
      // Scalloped webbed tentacle skirt edge
      const lobes = 6;
      for (let i = lobes; i >= 0; i--) {
        const lx = r * ((i / lobes) * 1.68 - 0.84);
        const ly = r * 0.56 + Math.sin(t * 1.8 + i) * r * 0.08;
        const nx = r * (((i - 0.5) / lobes) * 1.68 - 0.84);
        if (i > 0) {
          ctx.quadraticCurveTo(nx, r * 0.32, lx - (r * 1.68) / lobes, ly);
        }
      }
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.88,
      r * 0.64,
      [
        [0, '#fda4af'],
        [0.45, '#fdba74'],
        [0.8, '#f9a8d4'],
        [1, '#c084fc'],
      ],
      isFlashing
    );
    ctx.strokeStyle = '#831843';
    ctx.lineWidth = 1.6;
    skirtPath();
    ctx.fill();
    skirtPath();
    ctx.stroke();

    // Translucent peach-coral rounded gelatinous dome mantle
    const domePath = () => {
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.22, r * 0.72, r * 0.64, 0, 0, Math.PI * 2);
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.88,
      r * 0.4,
      [
        [0, '#ffe4e6'],
        [0.35, '#fecdd3'],
        [0.72, '#fdba74'],
        [1, '#f472b6'],
      ],
      isFlashing
    );
    domePath();
    ctx.fill();
    if (!isFlashing) {
      ctx.save();
      domePath();
      ctx.clip();
      drawWetSpecularSheen(ctx, r * 0.08, -r * 0.52, r * 0.44, r * 0.18, -0.15, 0.48);
      ctx.restore();
    }
    domePath();
    ctx.stroke();

    // Front signature oversized Dumbo elephant-ear fin flapping cheerfully!
    ctx.save();
    ctx.translate(r * 0.24, -r * 0.36);
    ctx.rotate(0.28 + earFlap);
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.24,
      r * 0.24,
      [
        [0, '#ffe4e6'],
        [0.55, '#fb7185'],
        [1, '#e879f9'],
      ],
      isFlashing
    );
    ctx.beginPath();
    ctx.ellipse(r * 0.32, 0, r * 0.44, r * 0.23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    if (!isFlashing) {
      // Rosy blush & two huge adorable soulful abyssal eyes!
      ctx.fillStyle = 'rgba(244, 63, 94, 0.32)';
      ctx.beginPath();
      ctx.ellipse(r * 0.52, r * 0.14, r * 0.12, r * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
      drawGlossyMarineEye(ctx, r * 0.32, r * 0.04, r * 0.16, '#38bdf8', isAngry, '#020617');
      drawGlossyMarineEye(ctx, -r * 0.16, r * 0.04, r * 0.15, '#38bdf8', isAngry, '#020617');
      // Tiny happy 'w' mouth
      ctx.strokeStyle = '#831843';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(r * 0.08, r * 0.18, r * 0.08, 0.15, Math.PI - 0.15);
      ctx.stroke();
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 15. JAPANESE SPIDER CRAB (키다리게 — giant vermilion crab with dramatic spindly spider legs!)
  // ==========================================================================
  if (id === 'japanese_spider_crab') {
    ctx.save();
    const legCycle = Math.sin(t * 1.15);

    // 4 pairs of ultra-long multi-jointed vermilion & ivory-banded spider legs!
    const drawLeg = (side: -1 | 1, idx: number) => {
      const swing = Math.sin(t * 1.2 + idx * 1.1 + (side === 1 ? 0 : Math.PI)) * r * 0.12;
      const bx = side * r * (0.28 + idx * 0.04);
      const by = r * (-0.18 + idx * 0.18);
      const kx = side * r * (0.86 + idx * 0.14);
      const ky = r * (-0.52 + idx * 0.28) + swing * 0.5;
      const fx = side * r * (1.28 + idx * 0.12);
      const fy = r * (0.38 + idx * 0.24) + swing;

      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = Math.max(4, r * 0.14);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(kx, ky);
      ctx.lineTo(fx, fy);
      ctx.stroke();

      ctx.strokeStyle = isFlashing ? '#ffffff' : '#ea580c';
      ctx.lineWidth = Math.max(2.6, r * 0.095);
      ctx.stroke();

      if (!isFlashing) {
        // Signature ivory-white joint bands (Macrocheira kaempferi hallmark!)
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath();
        ctx.arc(kx, ky, r * 0.065, 0, Math.PI * 2);
        ctx.arc((kx + fx) * 0.5, (ky + fy) * 0.5, r * 0.05, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    for (let i = 0; i < 4; i++) {
      drawLeg(-1, i);
      drawLeg(1, i);
    }

    // Long front pincer arms (chelipeds) reaching forward
    for (const side of [-1, 1] as const) {
      const pinch = Math.sin(t * 1.6 + side) * 0.18;
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = Math.max(4.5, r * 0.15);
      ctx.beginPath();
      ctx.moveTo(side * r * 0.24, -r * 0.24);
      ctx.lineTo(side * r * 0.72, -r * 0.66 + legCycle * r * 0.06);
      ctx.lineTo(side * r * 0.94, -r * 0.42);
      ctx.stroke();
      ctx.strokeStyle = isFlashing ? '#ffffff' : '#f97316';
      ctx.lineWidth = Math.max(3, r * 0.1);
      ctx.stroke();

      // Pincer claw
      ctx.fillStyle = isFlashing ? '#ffffff' : '#fb923c';
      ctx.strokeStyle = '#450a0a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(side * r * 0.98, -r * 0.36, r * 0.14, r * 0.09, side * (0.4 + pinch), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Pear-shaped armored knobby carapace shell
    const shellPath = () => {
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.62);
      ctx.bezierCurveTo(r * 0.56, -r * 0.48, r * 0.66, r * 0.32, 0, r * 0.58);
      ctx.bezierCurveTo(-r * 0.66, r * 0.32, -r * 0.56, -r * 0.48, 0, -r * 0.62);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.62,
      r * 0.58,
      [
        [0, '#9a3412'],
        [0.42, '#ea580c'],
        [0.78, '#fb923c'],
        [1, '#fed7aa'],
      ],
      isFlashing
    );
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 1.9;
    shellPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      shellPath();
      ctx.clip();
      // Ivory-white camouflage mottling spots across the carapace
      ctx.fillStyle = 'rgba(255, 247, 237, 0.72)';
      const spots: Array<[number, number, number]> = [
        [-r * 0.18, -r * 0.16, r * 0.1],
        [r * 0.2, -r * 0.12, r * 0.09],
        [0, r * 0.16, r * 0.12],
        [-r * 0.24, r * 0.2, r * 0.08],
        [r * 0.24, r * 0.22, r * 0.08],
      ];
      for (const [sx, sy, sr] of spots) {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      drawWetSpecularSheen(ctx, 0, -r * 0.26, r * 0.36, r * 0.16, 0, 0.34);
      ctx.restore();

      // Stalked crab eyes on front rostrum
      drawGlossyMarineEye(ctx, -r * 0.16, -r * 0.54, r * 0.095, '#fde047', isAngry);
      drawGlossyMarineEye(ctx, r * 0.16, -r * 0.54, r * 0.095, '#fde047', isAngry);
    }
    shellPath();
    ctx.stroke();
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 16. BIGFIN REEF SQUID (무늬오징어 — jewel-like opalescent emerald-violet undulating wing fins!)
  // ==========================================================================
  if (id === 'bigfin_reef_squid') {
    ctx.save();
    const wave1 = Math.sin(t * 2.1) * r * 0.12;
    const wave2 = Math.cos(t * 2.1) * r * 0.12;

    // Iconic broad full-length undulating mantle wing fins (Sepioteuthis lessoniana!)
    const finPath = () => {
      ctx.beginPath();
      ctx.moveTo(-r * 1.18, 0);
      ctx.bezierCurveTo(-r * 0.94, -r * 0.74 + wave1, r * 0.06, -r * 0.78 + wave2, r * 0.34, -r * 0.26);
      ctx.lineTo(r * 0.34, r * 0.26);
      ctx.bezierCurveTo(r * 0.06, r * 0.78 - wave2, -r * 0.94, r * 0.74 - wave1, -r * 1.18, 0);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.78,
      r * 0.78,
      [
        [0, 'rgba(34, 211, 238, 0.78)'],
        [0.35, 'rgba(167, 139, 250, 0.72)'],
        [0.65, 'rgba(52, 211, 153, 0.75)'],
        [1, 'rgba(34, 211, 238, 0.78)'],
      ],
      isFlashing
    );
    ctx.strokeStyle = 'rgba(14, 116, 144, 0.85)';
    ctx.lineWidth = 1.5;
    finPath();
    ctx.fill();
    finPath();
    ctx.stroke();

    // Streaming trailing cluster of 8 arms + 2 tentacles
    for (let i = -3; i <= 3; i++) {
      const sy = i * r * 0.065;
      const sway = Math.sin(t * 1.8 + i * 0.7) * r * 0.1;
      ctx.strokeStyle = isFlashing ? '#ffffff' : i % 2 === 0 ? '#67e8f9' : '#c4b5fd';
      ctx.lineWidth = Math.max(1.8, r * 0.075);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(r * 0.62, sy);
      ctx.quadraticCurveTo(r * 1.04, sy + sway * 0.5, r * 1.42, sy * 1.25 + sway);
      ctx.stroke();
    }

    // Opalescent translucent torpedo mantle
    const mantlePath = () => {
      ctx.beginPath();
      ctx.moveTo(-r * 1.2, 0);
      ctx.bezierCurveTo(-r * 0.86, -r * 0.38, r * 0.16, -r * 0.38, r * 0.42, -r * 0.24);
      ctx.lineTo(r * 0.68, -r * 0.22);
      ctx.lineTo(r * 0.68, r * 0.22);
      ctx.lineTo(r * 0.42, r * 0.24);
      ctx.bezierCurveTo(r * 0.16, r * 0.38, -r * 0.86, r * 0.38, -r * 1.2, 0);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.38,
      r * 0.38,
      [
        [0, '#0e7490'],
        [0.32, '#2dd4bf'],
        [0.64, '#e0f2fe'],
        [1, '#a78bfa'],
      ],
      isFlashing
    );
    ctx.strokeStyle = '#164e63';
    ctx.lineWidth = 1.6;
    mantlePath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      mantlePath();
      ctx.clip();
      // Shimmering iridescent chromatophore zebra ripples!
      const pulseAlpha = 0.45 + Math.sin(t * 2.5) * 0.25;
      ctx.strokeStyle = `rgba(244, 114, 182, ${pulseAlpha})`;
      ctx.lineWidth = r * 0.065;
      for (let i = 0; i < 6; i++) {
        const cx = -r * 0.85 + i * r * 0.22;
        ctx.beginPath();
        ctx.moveTo(cx, -r * 0.34);
        ctx.quadraticCurveTo(cx + r * 0.06, 0, cx, r * 0.34);
        ctx.stroke();
      }
      drawWetSpecularSheen(ctx, -r * 0.34, -r * 0.14, r * 0.72, r * 0.1, 0, 0.44);
      ctx.restore();

      // Huge jewel-like luminous emerald-cyan squid eye!
      drawGlossyMarineEye(ctx, r * 0.54, -r * 0.06, r * 0.15, '#2dd4bf', isAngry);
    }
    mantlePath();
    ctx.stroke();
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 17. SEA BUNNY SLUG (바다토끼 Jorunna parva — snowy fuzzy nudibranch with black bunny ears!)
  // ==========================================================================
  if (id === 'sea_bunny_slug') {
    ctx.save();
    const earWiggle = Math.sin(t * 2.0) * 0.12;

    // Fluffy dark-charcoal tail flower gill rosette (the bunny's pom-pom tail!)
    ctx.save();
    ctx.translate(-r * 0.76, -r * 0.14);
    for (let p = 0; p < 6; p++) {
      const ang = (p / 6) * Math.PI * 2 + Math.sin(t * 1.4) * 0.1;
      ctx.fillStyle = isFlashing ? '#ffffff' : p % 2 === 0 ? '#1e293b' : '#475569';
      ctx.beginPath();
      ctx.ellipse(Math.cos(ang) * r * 0.16, Math.sin(ang) * r * 0.16, r * 0.15, r * 0.09, ang, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Perked jet-black rabbit-ear rhinophores on the head!
    for (const [ex, ey, rot] of [
      [r * 0.44, -r * 0.48, 0.22 + earWiggle],
      [r * 0.26, -r * 0.46, -0.18 - earWiggle],
    ] as Array<[number, number, number]>) {
      ctx.save();
      ctx.translate(ex, ey);
      ctx.rotate(rot);
      ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(0, -r * 0.28, r * 0.11, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (!isFlashing) {
        // Fine sensory gill rings on rhinophores
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.35)';
        ctx.lineWidth = 1;
        for (let k = -2; k <= 2; k++) {
          ctx.beginPath();
          ctx.moveTo(-r * 0.08, -r * 0.28 + k * r * 0.09);
          ctx.lineTo(r * 0.08, -r * 0.28 + k * r * 0.09);
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Soft chubby snowy-white velvety fuzzy bunny body!
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 0.9, r * 0.16);
      ctx.bezierCurveTo(r * 0.94, -r * 0.56, -r * 0.72, -r * 0.62, -r * 0.92, r * 0.1);
      ctx.bezierCurveTo(-r * 0.94, r * 0.48, r * 0.84, r * 0.48, r * 0.9, r * 0.16);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.6,
      r * 0.48,
      [
        [0, '#ffffff'],
        [0.5, '#f8fafc'],
        [0.85, '#fef3c7'],
        [1, '#e2e8f0'],
      ],
      isFlashing
    );
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.7;
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      // Signature tiny velvety black caryophyllidia fuzz speckles all over!
      ctx.fillStyle = '#1e293b';
      const dots: Array<[number, number, number]> = [
        [r * 0.56, -r * 0.16, r * 0.045],
        [r * 0.32, -r * 0.28, r * 0.05],
        [r * 0.06, -r * 0.34, r * 0.045],
        [-r * 0.22, -r * 0.26, r * 0.055],
        [-r * 0.48, -r * 0.18, r * 0.05],
        [-r * 0.12, -r * 0.04, r * 0.05],
        [r * 0.2, 0, r * 0.045],
        [-r * 0.42, r * 0.08, r * 0.045],
        [r * 0.48, r * 0.14, r * 0.04],
        [-r * 0.02, r * 0.2, r * 0.045],
      ];
      for (const [dx, dy, dr] of dots) {
        ctx.beginPath();
        ctx.arc(dx, dy, dr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Rosy soft cheek glow
      ctx.fillStyle = 'rgba(251, 113, 133, 0.3)';
      ctx.beginPath();
      ctx.ellipse(r * 0.64, r * 0.08, r * 0.12, r * 0.07, 0, 0, Math.PI * 2);
      ctx.fill();
      drawWetSpecularSheen(ctx, 0, -r * 0.32, r * 0.56, r * 0.14, -0.05, 0.45);
      ctx.restore();

      // Cute tiny glossy bead eye
      drawGlossyMarineEye(ctx, r * 0.68, -r * 0.06, r * 0.075, '#475569', isAngry, '#020617');
    }
    bodyPath();
    ctx.stroke();
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 18. PORTUGUESE MAN O' WAR (고깔해파리 — translucent iridescent azure-violet sailing crest + coiled tentacles!)
  // ==========================================================================
  if (id === 'man_o_war_jelly') {
    ctx.save();
    const bob = Math.sin(t * 1.1) * r * 0.08;

    // Long cascading coils of electric-blue & violet stinging dactylozooid filaments
    if (!isFlashing) {
      const tentacleCount = 9;
      for (let i = 0; i < tentacleCount; i++) {
        const fx = -r * 0.58 + (i / (tentacleCount - 1)) * r * 1.16;
        const len = r * (0.95 + (i % 3) * 0.32);
        const sway = Math.sin(t * 1.6 + i * 0.85) * r * 0.24;
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(167, 139, 250, 0.82)';
        ctx.lineWidth = i % 3 === 0 ? Math.max(2.2, r * 0.07) : Math.max(1.3, r * 0.042);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(fx, -r * 0.05 + bob);
        ctx.bezierCurveTo(
          fx + sway * 0.6,
          r * 0.35 + bob,
          fx - sway * 0.9,
          r * 0.72 + bob,
          fx + sway * 0.8,
          len + bob
        );
        ctx.stroke();

        // Glowing nematocyst stinging beads along primary filaments
        if (i % 2 === 0) {
          ctx.fillStyle = '#e0f2fe';
          ctx.beginPath();
          ctx.arc(fx + sway * 0.25, r * 0.45 + bob, r * 0.036, 0, Math.PI * 2);
          ctx.arc(fx + sway * 0.4, len * 0.82 + bob, r * 0.032, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Translucent scalloped iridescent sailing crest (pneumatophore float!)
    const crestPath = () => {
      ctx.beginPath();
      ctx.moveTo(-r * 0.94, -r * 0.04 + bob);
      ctx.bezierCurveTo(-r * 0.72, -r * 0.96 + bob, r * 0.48, -r * 1.06 + bob, r * 0.96, -r * 0.1 + bob);
      ctx.quadraticCurveTo(r * 0.34, r * 0.14 + bob, -r * 0.2, r * 0.06 + bob);
      ctx.quadraticCurveTo(-r * 0.64, r * 0.1 + bob, -r * 0.94, -r * 0.04 + bob);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 1.02 + bob,
      r * 0.14 + bob,
      [
        [0, 'rgba(244, 114, 182, 0.88)'],
        [0.28, 'rgba(192, 132, 252, 0.82)'],
        [0.62, 'rgba(56, 189, 248, 0.8)'],
        [1, 'rgba(37, 99, 235, 0.88)'],
      ],
      isFlashing
    );
    ctx.strokeStyle = isFlashing ? '#ffffff' : 'rgba(236, 72, 153, 0.9)';
    ctx.lineWidth = 1.9;
    crestPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      crestPath();
      ctx.clip();
      // Scalloped translucent sail ribs rising into the neon-pink crest
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.44)';
      ctx.lineWidth = 1.3;
      for (let s = -4; s <= 4; s++) {
        const sx = s * r * 0.18;
        ctx.beginPath();
        ctx.moveTo(sx, r * 0.04 + bob);
        ctx.quadraticCurveTo(sx + r * 0.04, -r * 0.45 + bob, sx * 0.9, -r * 0.94 + bob);
        ctx.stroke();
      }
      drawWetSpecularSheen(ctx, 0, -r * 0.56 + bob, r * 0.58, r * 0.18, -0.06, 0.5);
      ctx.restore();
    }
    crestPath();
    ctx.stroke();
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 19. MEGAMOUTH SHARK (메가마우스 상어 — colossal bulbous abyssal giant with glowing silver lip!)
  // ==========================================================================
  if (id === 'megamouth_shark') {
    ctx.save();
    // Long sweeping upper caudal lobe
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e293b';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-r * 0.98, -r * 0.14);
    ctx.quadraticCurveTo(-r * 1.48, -r * 0.5 + wag * 0.75, -r * 1.82, -r * 0.86 + wag);
    ctx.quadraticCurveTo(-r * 1.48, -r * 0.18 + wag * 0.5, -r * 1.24, wag * 0.4);
    ctx.quadraticCurveTo(-r * 1.36, r * 0.24 + wag * 0.6, -r * 1.44, r * 0.44 + wag * 0.7);
    ctx.quadraticCurveTo(-r * 1.18, r * 0.18 + wag * 0.4, -r * 0.98, r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Modest rounded dorsal fins
    ctx.fillStyle = isFlashing ? '#ffffff' : '#334155';
    ctx.beginPath();
    ctx.moveTo(r * 0.18, -r * 0.4);
    ctx.quadraticCurveTo(-r * 0.04, -r * 0.78, -r * 0.28, -r * 0.68);
    ctx.quadraticCurveTo(-r * 0.22, -r * 0.48, -r * 0.3, -r * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Massive bulbous deep-sea filter-feeding shark silhouette
    const bodyPath = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.46, -r * 0.14);
      ctx.bezierCurveTo(r * 1.36, -r * 0.58, -r * 0.14, -r * 0.56, -r * 1.06, -r * 0.14);
      ctx.lineTo(-r * 1.06, r * 0.16);
      ctx.bezierCurveTo(-r * 0.18, r * 0.52, r * 0.86, r * 0.56, r * 1.38, r * 0.34);
      ctx.bezierCurveTo(r * 1.56, r * 0.22, r * 1.56, -r * 0.04, r * 1.46, -r * 0.14);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 0.58,
      r * 0.54,
      [
        [0, '#0f172a'],
        [0.36, '#334155'],
        [0.7, '#475569'],
        [0.86, '#cbd5e1'],
        [1, '#94a3b8'],
      ],
      isFlashing
    );
    bodyPath();
    ctx.fill();

    if (!isFlashing) {
      ctx.save();
      bodyPath();
      ctx.clip();
      drawWetSpecularSheen(ctx, r * 0.18, -r * 0.3, r * 0.9, r * 0.14, -0.05, 0.28);
      drawGillSlits(ctx, r * 0.44, r * 0.04, r * 0.3, 5, r * 0.075, 'rgba(2, 6, 23, 0.72)');
      ctx.restore();
    }
    bodyPath();
    ctx.stroke();

    // Long broad paddle pectoral fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e293b';
    ctx.beginPath();
    ctx.moveTo(r * 0.32, r * 0.18);
    ctx.quadraticCurveTo(r * 0.06, r * 0.84 + finFlutter * 0.5, -r * 0.34, r * 0.78 + finFlutter * 0.6);
    ctx.quadraticCurveTo(-r * 0.1, r * 0.42, -r * 0.02, r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Colossal cavernous mouth + SIGNATURE glowing silvery-white bioluminescent upper-lip reflector band!
    if (!isFlashing) {
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(r * 1.48, r * 0.02);
      ctx.bezierCurveTo(r * 1.12, r * 0.06, r * 0.76, r * 0.12, r * 0.68, r * 0.22);
      ctx.bezierCurveTo(r * 0.86, r * 0.42, r * 1.24, r * 0.38, r * 1.44, r * 0.22);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Glowing silvery-white photophore reflector lip band (lures deep-sea krill!)
      const lipGlow = 0.75 + Math.sin(t * 2.2) * 0.22;
      ctx.strokeStyle = `rgba(224, 242, 254, ${lipGlow})`;
      ctx.lineWidth = Math.max(3, r * 0.09);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(r * 1.46, r * 0.02);
      ctx.quadraticCurveTo(r * 1.06, r * 0.06, r * 0.72, r * 0.16);
      ctx.stroke();

      drawGlossyMarineEye(ctx, r * 1.04, -r * 0.2, r * 0.095, '#38bdf8', isAngry);
    }
    ctx.restore();
    return true;
  }

  // ==========================================================================
  // 20. BARGI-BANTI PYGMY SEAHORSE (피그미 해마 — jewel-pink miniature seahorse studded with ruby coral bumps!)
  // ==========================================================================
  if (id === 'pygmy_seahorse') {
    ctx.save();
    const bob = Math.sin(t * 1.7) * r * 0.07;
    const dorsalWave = Math.sin(t * 4.5) * r * 0.08;

    // Rapidly fluttering translucent dorsal fin
    ctx.fillStyle = isFlashing ? '#ffffff' : 'rgba(251, 207, 232, 0.78)';
    ctx.strokeStyle = '#9d174d';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-r * 0.34, -r * 0.1 + bob);
    ctx.quadraticCurveTo(-r * 0.74 + dorsalWave, -r * 0.16 + bob, -r * 0.68 + dorsalWave, r * 0.16 + bob);
    ctx.lineTo(-r * 0.32, r * 0.18 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upright S-curved jewel-pink seahorse torso & tightly curled prehensile tail!
    const bodyPath = () => {
      ctx.beginPath();
      // Snout tip & rounded head crown
      ctx.moveTo(r * 0.78, -r * 0.56 + bob);
      ctx.lineTo(r * 0.44, -r * 0.64 + bob);
      ctx.bezierCurveTo(r * 0.28, -r * 1.02 + bob, -r * 0.34, -r * 0.96 + bob, -r * 0.34, -r * 0.44 + bob);
      // Arched back down to curled tail
      ctx.bezierCurveTo(-r * 0.42, r * 0.08 + bob, -r * 0.32, r * 0.62 + bob, -r * 0.02, r * 0.94 + bob);
      ctx.bezierCurveTo(r * 0.36, r * 1.14 + bob, r * 0.62, r * 0.8 + bob, r * 0.36, r * 0.58 + bob);
      ctx.bezierCurveTo(r * 0.18, r * 0.44 + bob, r * 0.06, r * 0.62 + bob, r * 0.2, r * 0.72 + bob);
      // Inner curl back up into plump belly & neck
      ctx.bezierCurveTo(r * 0.06, r * 0.82 + bob, -r * 0.06, r * 0.56 + bob, r * 0.08, r * 0.34 + bob);
      ctx.bezierCurveTo(r * 0.46, r * 0.26 + bob, r * 0.5, -r * 0.18 + bob, r * 0.28, -r * 0.38 + bob);
      ctx.lineTo(r * 0.76, -r * 0.42 + bob);
      ctx.closePath();
    };
    ctx.fillStyle = makeRichBodyGrad(
      ctx,
      -r * 1.0 + bob,
      r * 1.08 + bob,
      [
        [0, '#fce7f3'],
        [0.35, '#f9a8d4'],
        [0.7, '#f472b6'],
        [1, '#db2777'],
      ],
      isFlashing
    );
    ctx.strokeStyle = '#831843';
    ctx.lineWidth = 1.6;
    bodyPath();
    ctx.fill();
    bodyPath();
    ctx.stroke();

    if (!isFlashing) {
      // Signature raised ruby-red & hot-pink sea-fan coral tubercles mimicking gorgonian polyps!
      const tubercles: Array<[number, number, number]> = [
        [r * 0.02, -r * 0.86 + bob, r * 0.11],
        [-r * 0.26, -r * 0.64 + bob, r * 0.1],
        [-r * 0.28, -r * 0.22 + bob, r * 0.11],
        [r * 0.16, -r * 0.08 + bob, r * 0.12],
        [r * 0.34, r * 0.08 + bob, r * 0.1],
        [-r * 0.14, r * 0.24 + bob, r * 0.11],
        [r * 0.08, r * 0.44 + bob, r * 0.09],
        [-r * 0.12, r * 0.64 + bob, r * 0.09],
      ];
      for (const [tx, ty, tr] of tubercles) {
        const tg = ctx.createRadialGradient(tx - tr * 0.3, ty - tr * 0.3, 0.5, tx, ty, tr);
        tg.addColorStop(0, '#fecdd3');
        tg.addColorStop(0.5, '#e11d48');
        tg.addColorStop(1, '#881337');
        ctx.fillStyle = tg;
        ctx.beginPath();
        ctx.arc(tx, ty, tr, 0, Math.PI * 2);
        ctx.fill();
      }
      drawGlossyMarineEye(ctx, r * 0.22, -r * 0.62 + bob, r * 0.12, '#fde047', isAngry);
    }
    ctx.restore();
    return true;
  }

  return false;
}
