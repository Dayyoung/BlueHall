/**
 * 2.5D Multi-Part Canvas Sprite Renderer for Wild Atlas: Ocean to Cosmos.
 * Renders species-specific marine, terrestrial, aerial, and exoplanet wildlife,
 * coral reefs, rocky canyon terrain, expedition scuba diver, safari explorer,
 * aircraft, and spacecraft sprites.
 */

import { FISH_CATALOG, FishSpecies, WeaponType } from './rules';
import { drawRealMarineModel } from './marineModels';
import { drawCreatureSpriteImage } from './creatureSprites';

function getCreatureGrimaceHeadAnchor(species: FishSpecies): { x: number; y: number; scale: number } {
  const r = species.radius;
  const id = species.id;
  const baseScale = Math.max(0.75, Math.min(2.6, r / 21));

  if (id === 'african_giraffe') {
    return { x: r * 0.7, y: -r * 0.92, scale: baseScale * 0.72 };
  }
  if (id === 'antarctic_emperor_penguin' || id === 'african_ostrich' || id === 'flamingo') {
    return { x: r * 0.36, y: -r * 0.56, scale: baseScale * 0.78 };
  }
  if (
    id === 'giant_squid' ||
    id === 'vampire_phantom_squid' ||
    id === 'humboldt_squid' ||
    id === 'octopus' ||
    id === 'giant_octopus' ||
    id === 'blue_ringed_octopus' ||
    id === 'cuttlefish_reef' ||
    id === 'chambered_nautilus' ||
    id === 'dumbo_octopus' ||
    id === 'bigfin_reef_squid'
  ) {
    return { x: r * 0.38, y: -r * 0.08, scale: baseScale * 0.9 };
  }
  if (id === 'dumbo_octopus_real') {
    return { x: r * 0.08, y: r * 0.02, scale: baseScale * 0.92 };
  }
  if (id === 'pygmy_seahorse') {
    return { x: r * 0.16, y: -r * 0.6, scale: baseScale * 0.85 };
  }
  if (
    id === 'blue_whale' ||
    id === 'minke_whale' ||
    id === 'humpback_whale' ||
    id === 'sperm_whale' ||
    id === 'gray_whale' ||
    id === 'bowhead_whale' ||
    id === 'orca_whale' ||
    id === 'orca' ||
    id === 'beluga_whale' ||
    id === 'narwhal_whale' ||
    id === 'narwhal' ||
    id === 'whale_shark' ||
    id === 'basking_shark' ||
    id === 'false_killer_whale' ||
    id === 'megamouth_shark' ||
    id === 'oceanic_whitetip_shark' ||
    id === 'mako_shark'
  ) {
    return { x: r * 0.66, y: -r * 0.08, scale: baseScale * 0.92 };
  }
  if (
    id === 'spider_crab' ||
    id === 'japanese_spider_crab' ||
    id === 'moon_jellyfish' ||
    id === 'moon_jellyfish_real' ||
    id === 'man_o_war_jelly' ||
    id === 'crown_sea_star' ||
    id === 'horseshoe_crab' ||
    id === 'blue_glaucus_slug' ||
    id === 'sea_angel_clione' ||
    id === 'europa_ice_jelly' ||
    id === 'mars_sand_crawler' ||
    id === 'titan_methane_leviathan'
  ) {
    return { x: r * 0.08, y: -r * 0.14, scale: baseScale * 0.95 };
  }
  if (
    id === 'sea_otter' ||
    id === 'garden_eel' ||
    id === 'ribbon_eel' ||
    id === 'trumpetfish_reef' ||
    id === 'blue_marlin' ||
    id === 'frilled_shark' ||
    id === 'american_lobster' ||
    id === 'mantis_shrimp'
  ) {
    return { x: r * 0.78, y: -r * 0.14, scale: baseScale * 0.85 };
  }
  if (
    id === 'walrus_arctic' ||
    id === 'elephant_seal' ||
    id === 'california_sea_lion' ||
    id === 'dugong_manatee' ||
    id === 'bottlenose_dolphin' ||
    id === 'harbor_seal' ||
    id === 'marine_iguana' ||
    id === 'flounder_halibut' ||
    id === 'anglerfish' ||
    id === 'blobfish_deep' ||
    id === 'sea_bunny_slug'
  ) {
    return { x: r * 0.62, y: -r * 0.12, scale: baseScale * 0.92 };
  }
  if (
    id.startsWith('african_') ||
    id.startsWith('polar_') ||
    id.startsWith('arctic_fox') ||
    id.startsWith('mountain_') ||
    id.startsWith('alpine_') ||
    id.startsWith('antarctic_') ||
    id.startsWith('mars_') ||
    id.startsWith('europa_') ||
    id.startsWith('titan_')
  ) {
    return { x: r * 0.54, y: -r * 0.2, scale: baseScale * 0.85 };
  }
  return { x: r * 0.54, y: -r * 0.1, scale: baseScale };
}

export function drawCreatureGrimaceOverlay(
  ctx: CanvasRenderingContext2D,
  species: FishSpecies,
  phaseOffset: number,
  grimaceTimer: number
): void {
  if (grimaceTimer <= 0) return;
  const intensity = Math.min(1, grimaceTimer / 0.45);
  const anchor = getCreatureGrimaceHeadAnchor(species);
  const s = anchor.scale;
  const twitch = Math.sin(grimaceTimer * 52 + phaseOffset) * 1.15 * intensity;

  ctx.save();
  ctx.translate(anchor.x + twitch, anchor.y - Math.abs(twitch) * 0.45);
  ctx.scale(s, s);
  ctx.globalAlpha = Math.min(1, 0.4 + intensity * 0.6);

  // Warm pain-flush cheek glow so grimace pops clearly on both dark abyssal and bright reef creatures
  const flushGrad = ctx.createRadialGradient(0, 1, 1, 0, 1, 14);
  flushGrad.addColorStop(0, 'rgba(244, 63, 94, 0.48)');
  flushGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
  ctx.fillStyle = flushGrad;
  ctx.beginPath();
  ctx.arc(0, 1, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Helper to stroke with crisp white outline + dark ink core for universal readability
  const strokeDual = (drawPath: () => void, outerW: number, innerW: number, innerColor = '#0f172a') => {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = outerW;
    drawPath();
    ctx.stroke();
    ctx.strokeStyle = innerColor;
    ctx.lineWidth = innerW;
    drawPath();
    ctx.stroke();
  };

  // Tightly squeezed grimacing eyes: > <
  strokeDual(
    () => {
      ctx.beginPath();
      // Left eye `>`
      ctx.moveTo(-7.2, -5.2);
      ctx.lineTo(-2.4, -2.5);
      ctx.lineTo(-7.2, 0.2);
      // Right eye `<`
      ctx.moveTo(7.2, -5.2);
      ctx.lineTo(2.4, -2.5);
      ctx.lineTo(7.2, 0.2);
    },
    4.0,
    2.2
  );

  // Furrowed angry/pained eyebrows
  strokeDual(
    () => {
      ctx.beginPath();
      ctx.moveTo(-8.2, -8.0);
      ctx.lineTo(-1.8, -5.8);
      ctx.moveTo(8.2, -8.0);
      ctx.lineTo(1.8, -5.8);
    },
    3.2,
    1.8,
    '#7f1d1d'
  );

  // Wavy gritted / wincing mouth (`﹏` clenched zigzag)
  strokeDual(
    () => {
      ctx.beginPath();
      ctx.moveTo(-5.8, 5.2);
      ctx.quadraticCurveTo(-3.4, 2.4, -1.5, 5.0);
      ctx.quadraticCurveTo(0, 7.2, 1.5, 5.0);
      ctx.quadraticCurveTo(3.4, 2.4, 5.8, 5.2);
    },
    3.6,
    2.0,
    '#7f1d1d'
  );

  // Comic pain-twitch sparks around forehead
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.9;
  ctx.beginPath();
  ctx.moveTo(8.5, -10.5);
  ctx.lineTo(12.2, -13.2);
  ctx.moveTo(10.2, -6.2);
  ctx.lineTo(14.0, -7.2);
  ctx.moveTo(-9.5, -9.8);
  ctx.lineTo(-12.8, -12.4);
  ctx.stroke();

  ctx.restore();
}

export function drawFloraGrimaceFace(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  grimaceTimer: number
): void {
  if (grimaceTimer <= 0) return;
  const intensity = Math.min(1, grimaceTimer / 0.55);
  const twitch = Math.sin(grimaceTimer * 56) * 1.4 * intensity;

  ctx.save();
  ctx.translate(x + twitch, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.min(1, 0.35 + intensity * 0.65);

  // Soft translucent white/pink face badge so the grimacing face reads cleanly on any coral or kelp hue
  ctx.fillStyle = 'rgba(255, 241, 242, 0.9)';
  ctx.strokeStyle = '#9f1239';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12.5, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Squeezed `> <` eyes
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-7.2, -4.0);
  ctx.lineTo(-3.2, -1.8);
  ctx.lineTo(-7.2, 0.4);
  ctx.moveTo(7.2, -4.0);
  ctx.lineTo(3.2, -1.8);
  ctx.lineTo(7.2, 0.4);
  ctx.stroke();

  // Wavy gritted mouth `﹏`
  ctx.strokeStyle = '#be123c';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-4.8, 4.2);
  ctx.quadraticCurveTo(-2.4, 2.0, 0, 4.2);
  ctx.quadraticCurveTo(2.4, 6.2, 4.8, 3.8);
  ctx.stroke();

  // Pain sparks
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(9.5, -8.5);
  ctx.lineTo(13.5, -11.5);
  ctx.moveTo(-9.5, -8.5);
  ctx.lineTo(-13.5, -11.5);
  ctx.stroke();

  ctx.restore();
}

export function drawDetailedFishSprite(
  ctx: CanvasRenderingContext2D,
  species: FishSpecies,
  phaseOffset: number,
  isFlashing: boolean,
  aiState: 'patrol' | 'windup' | 'attack' | 'cooldown' = 'patrol',
  grimaceTimer: number = 0
): void {
  if (grimaceTimer > 0) {
    const r = species.radius;
    const intensity = Math.min(1, grimaceTimer / 0.55);
    const shudderX = Math.sin(grimaceTimer * 68 + phaseOffset) * Math.min(6, Math.max(2.2, r * 0.1)) * intensity;
    const shudderY = Math.cos(grimaceTimer * 54 + phaseOffset) * Math.min(3.5, Math.max(1.2, r * 0.06)) * intensity;
    const squashX = 1 - 0.08 * intensity;
    const squashY = 1 + 0.08 * intensity;
    ctx.save();
    ctx.translate(shudderX, shudderY);
    ctx.scale(squashX, squashY);
    drawDetailedFishSpriteCore(ctx, species, phaseOffset, isFlashing, aiState);
    drawCreatureGrimaceOverlay(ctx, species, phaseOffset, grimaceTimer);
    ctx.restore();
    return;
  }
  drawDetailedFishSpriteCore(ctx, species, phaseOffset, isFlashing, aiState);
}

function drawDetailedFishSpriteCore(
  ctx: CanvasRenderingContext2D,
  species: FishSpecies,
  phaseOffset: number,
  isFlashing: boolean,
  aiState: 'patrol' | 'windup' | 'attack' | 'cooldown' = 'patrol'
): void {
  // Nano Banana 3 transparent PNG sprite (falls back to Canvas2D below if unmapped or still loading)
  if (drawCreatureSpriteImage(ctx, species, phaseOffset, isFlashing, aiState)) {
    return;
  }

  // Upgraded studio-grade volumetric 2.5D marine models (all 34 new real marine species + 31 upgraded ocean icons)
  if (drawRealMarineModel(ctx, species, phaseOffset, isFlashing, aiState)) {
    return;
  }

  const r = species.radius;
  const wag = Math.sin(phaseOffset * 2.5) * 4.5;
  const finFlutter = Math.cos(phaseOffset * 3.8) * 3.2;
  const isAttackingOrWindup = aiState === 'windup' || aiState === 'attack';

  // ============================================================================
  // 1. OCELLARIS CLOWNFISH (흰동가리 - 실제 아네모네피쉬 체형, 둥근 부채꼴 지느러미 & 검은 테두리 3줄 흰 줄무늬)
  // ============================================================================
  if (species.id === 'clownfish') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.1;

    // Rounded Fan Caudal Fin (흰동가리 특유의 둥근 부채꼴 꼬리지느러미 + 검은 테두리)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#ea580c';
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, -r * 0.18);
    ctx.quadraticCurveTo(-r * 1.48, -r * 0.66 + wag * 0.7, -r * 1.62, wag * 0.85);
    ctx.quadraticCurveTo(-r * 1.48, r * 0.66 + wag * 0.7, -r * 0.85, r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Caudal Fin Rays
    ctx.strokeStyle = 'rgba(2, 6, 23, 0.45)';
    ctx.lineWidth = 1.1;
    for (let ry = -2; ry <= 2; ry++) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.9, ry * 1.5);
      ctx.lineTo(-r * 1.48, ry * (r * 0.18) + wag * 0.75);
      ctx.stroke();
    }

    // Dual Rounded Dorsal Fins (앞쪽 가시 등지느러미 + 뒤쪽 연조 등지느러미 & 검은 림)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#f97316';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(r * 0.42, -r * 0.48);
    ctx.quadraticCurveTo(r * 0.15, -r * 0.96 + wag * 0.2, -r * 0.18, -r * 0.56);
    ctx.quadraticCurveTo(-r * 0.46, -r * 1.04 + wag * 0.3, -r * 0.76, -r * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rounded Ventral & Anal Fins with Black Rim
    ctx.beginPath();
    ctx.moveTo(r * 0.08, r * 0.52);
    ctx.quadraticCurveTo(-r * 0.12, r * 0.96, -r * 0.34, r * 0.52);
    ctx.quadraticCurveTo(-r * 0.54, r * 0.88 + wag * 0.25, -r * 0.76, r * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // True Anemonefish Tapered Body Contour (Bezier silhouette with caudal peduncle)
    const defineClownBody = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.16, 0.04 * r);
      ctx.bezierCurveTo(r * 1.06, -r * 0.62, r * 0.22, -r * 0.76, -r * 0.55, -r * 0.44);
      ctx.lineTo(-r * 0.94, -r * 0.24);
      ctx.lineTo(-r * 0.94, r * 0.24);
      ctx.lineTo(-r * 0.55, r * 0.44);
      ctx.bezierCurveTo(r * 0.22, r * 0.76, r * 1.06, r * 0.62, r * 1.16, 0.04 * r);
      ctx.closePath();
    };

    const bodyGrad = ctx.createRadialGradient(r * 0.15, -r * 0.18, r * 0.1, 0, 0, r * 1.15);
    bodyGrad.addColorStop(0, '#fb923c');
    bodyGrad.addColorStop(0.55, '#f97316');
    bodyGrad.addColorStop(1, '#c2410c');
    ctx.fillStyle = isFlashing ? '#ffffff' : bodyGrad;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;
    defineClownBody();
    ctx.fill();

    // Clip to Body to Render the 3 Curved Snow-White Saddle Bands with Bold Black Borders!
    if (!isFlashing) {
      ctx.save();
      defineClownBody();
      ctx.clip();

      const drawCurvedWhiteBand = (xCenter: number, topW: number, midBulge: number) => {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(xCenter - topW, -r * 0.85);
        ctx.quadraticCurveTo(xCenter - topW + midBulge, 0, xCenter - topW, r * 0.85);
        ctx.lineTo(xCenter + topW, r * 0.85);
        ctx.quadraticCurveTo(xCenter + topW + midBulge, 0, xCenter + topW, -r * 0.85);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };

      // Band 1: Behind Head
      drawCurvedWhiteBand(r * 0.46, r * 0.15, -r * 0.08);
      // Band 2: Mid-body Saddle with forward triangle bulge
      drawCurvedWhiteBand(-r * 0.14, r * 0.17, r * 0.14);
      // Band 3: Caudal Peduncle Base
      drawCurvedWhiteBand(-r * 0.76, r * 0.12, 0);
      ctx.restore();
    }

    // Re-stroke Crisp Outer Body Contour
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;
    defineClownBody();
    ctx.stroke();

    // Rounded Pectoral Paddle Fin with Black & White Rim (Flutters!)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#f97316';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(
      r * 0.16,
      r * 0.18 + finFlutter * 0.25,
      r * 0.28,
      r * 0.21,
      0.25 + finFlutter * 0.04,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.stroke();

    // Expressive Coral Reef Eye
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 0.76, -r * 0.14, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.8, -r * 0.14, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.76, -r * 0.18, r * 0.045, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 2. REGAL BLUE TANG (파랑탱 - 납작한 원반형 비늘돔 체형, 검은 팔레트 문양 & 노란 쐐기 꼬리)
  // ============================================================================
  if (species.id === 'bluetang') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;

    // Vibrant Lemon-Yellow Wedge Caudal Fin with Black Upper & Lower Borders
    ctx.fillStyle = isFlashing ? '#ffffff' : '#facc15';
    ctx.beginPath();
    ctx.moveTo(-r * 0.88, -r * 0.18);
    ctx.lineTo(-r * 1.56, -r * 0.62 + wag * 0.75);
    ctx.quadraticCurveTo(-r * 1.44, wag * 0.8, -r * 1.56, r * 0.62 + wag * 0.75);
    ctx.lineTo(-r * 0.88, r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Black Upper/Lower Caudal Margins
    if (!isFlashing) {
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(-r * 0.88, -r * 0.18);
      ctx.lineTo(-r * 1.54, -r * 0.6 + wag * 0.75);
      ctx.moveTo(-r * 0.88, r * 0.18);
      ctx.lineTo(-r * 1.54, r * 0.6 + wag * 0.75);
      ctx.stroke();
    }

    // Continuous Spiny Dorsal & Ventral Surgeonfish Fin Ridges
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e40af';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r * 0.35, -r * 0.64);
    ctx.quadraticCurveTo(-r * 0.25, -r * 1.02 + wag * 0.2, -r * 0.82, -r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(r * 0.15, r * 0.64);
    ctx.quadraticCurveTo(-r * 0.32, r * 0.98 + wag * 0.2, -r * 0.82, r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Discoid Laterally-Compressed Surgeonfish Body with Pointed Snout
    const tangGrad = ctx.createRadialGradient(r * 0.1, -r * 0.1, r * 0.1, 0, 0, r * 1.2);
    tangGrad.addColorStop(0, '#3b82f6');
    tangGrad.addColorStop(0.65, '#1d4ed8');
    tangGrad.addColorStop(1, '#1e3a8a');

    ctx.fillStyle = isFlashing ? '#ffffff' : tangGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.22, 0.06 * r); // Pointed surgeonfish snout
    ctx.bezierCurveTo(r * 0.85, -r * 0.78, -r * 0.25, -r * 0.86, -r * 0.88, -r * 0.22);
    ctx.lineTo(-r * 0.95, 0);
    ctx.lineTo(-r * 0.88, r * 0.22);
    ctx.bezierCurveTo(-r * 0.25, r * 0.86, r * 0.85, r * 0.76, r * 1.22, 0.06 * r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Iconic Black "Painter's Palette" Marking sweeping from Eye to Caudal Peduncle!
    if (!isFlashing) {
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.moveTo(r * 0.78, -r * 0.12);
      ctx.bezierCurveTo(r * 0.35, -r * 0.66, -r * 0.45, -r * 0.64, -r * 0.88, -r * 0.16);
      ctx.lineTo(-r * 0.88, r * 0.14);
      ctx.bezierCurveTo(-r * 0.45, r * 0.42, r * 0.15, r * 0.36, r * 0.32, -r * 0.04);
      ctx.closePath();
      ctx.fill();

      // Inner Royal-Blue Oval Window inside the Black Palette!
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.ellipse(-r * 0.18, -r * 0.08, r * 0.34, r * 0.19, -0.08, 0, Math.PI * 2);
      ctx.fill();

      // Surgeon's Yellow Scalpel Spine on Tail Base
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.ellipse(-r * 0.74, 0, r * 0.12, r * 0.045, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Yellow-Tipped Pectoral Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#facc15';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(r * 0.34, r * 0.18);
    ctx.quadraticCurveTo(r * 0.02, r * 0.45 + finFlutter * 0.3, -r * 0.06, r * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eye & Tiny Snout Mouth
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.74, -r * 0.14, r * 0.19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.78, -r * 0.14, r * 0.09, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 3. SPINY PORCUPINE PUFFERFISH (가시복어 - 공격 시 1.55배 구형 팽창 & 사방 가시 돌출!)
  // ============================================================================
  if (species.id === 'pufferfish') {
    ctx.save();
    const inflateScale =
      aiState === 'attack'
        ? 1.58
        : aiState === 'windup'
        ? 1.38 + Math.sin(phaseOffset * 8) * 0.12
        : 1.0;
    ctx.scale(inflateScale, inflateScale);

    // Fluttering Rear Caudal & Dorsal/Anal Fan Fins
    ctx.fillStyle = isFlashing ? '#ffffff' : '#fde047';
    ctx.strokeStyle = '#422006';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, -r * 0.15);
    ctx.lineTo(-r * 1.38, -r * 0.42 + wag * 0.6);
    ctx.quadraticCurveTo(-r * 1.48, wag * 0.6, -r * 1.38, r * 0.42 + wag * 0.6);
    ctx.lineTo(-r * 0.85, r * 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 360-Degree Protruding Porcupine Spines around Circumference!
    const numSpines = isAttackingOrWindup ? 16 : 12;
    const spineLen = isAttackingOrWindup ? r * 0.56 : r * 0.24;
    for (let i = 0; i < numSpines; i++) {
      const ang = (i / numSpines) * Math.PI * 2 + Math.sin(phaseOffset) * 0.04;
      const rx = r * 1.02;
      const ry = isAttackingOrWindup ? r * 0.96 : r * 0.76;
      const bx = Math.cos(ang) * rx * 0.92;
      const by = Math.sin(ang) * ry * 0.92;
      const tx = Math.cos(ang) * (rx + spineLen);
      const ty = Math.sin(ang) * (ry + spineLen);

      ctx.fillStyle = isFlashing ? '#ffffff' : '#fef9c3';
      ctx.strokeStyle = '#451a03';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(bx - Math.sin(ang) * 2.6, by + Math.cos(ang) * 2.6);
      ctx.lineTo(tx, ty);
      ctx.lineTo(bx + Math.sin(ang) * 2.6, by - Math.cos(ang) * 2.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Spherical/Ovoid Puffer Body with Counter-Shaded Sandy Gold Back & Cream Belly
    const bodyRx = isAttackingOrWindup ? r * 1.02 : r * 1.05;
    const bodyRy = isAttackingOrWindup ? r * 0.96 : r * 0.76;
    const puffGrad = ctx.createLinearGradient(0, -bodyRy, 0, bodyRy);
    puffGrad.addColorStop(0, '#a16207');
    puffGrad.addColorStop(0.45, '#eab308');
    puffGrad.addColorStop(0.55, '#fef08a');
    puffGrad.addColorStop(1, '#fffbeb');

    ctx.fillStyle = isFlashing ? '#ffffff' : puffGrad;
    ctx.strokeStyle = '#422006';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.ellipse(0, 0, bodyRx, bodyRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Leopard Dark-Brown Dorsal Spots & Belly Prickle Dots
    if (!isFlashing) {
      ctx.fillStyle = '#451a03';
      const spots = [
        [-0.45, -0.38, 2.8],
        [-0.12, -0.48, 3.2],
        [0.22, -0.36, 2.6],
        [-0.28, -0.15, 2.4],
        [0.08, -0.18, 2.8],
      ];
      for (const [sx, sy, sr] of spots) {
        ctx.beginPath();
        ctx.arc(r * sx, bodyRy * sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Bulging Turquoise-Rimmed Puffer Eye & Puckered Beak Mouth
    ctx.fillStyle = '#bae6fd';
    ctx.strokeStyle = '#422006';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(r * 0.56, -bodyRy * 0.26, r * 0.24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.6, -bodyRy * 0.26, r * 0.11, 0, Math.PI * 2);
    ctx.fill();

    // Puffer Beak Lips
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(bodyRx * 0.96, bodyRy * 0.08, 3.5, 2.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 4. JET-INK REEF SQUID (화살오징어 - 다이아몬드 지느러미 외투막, 10개 촉수 & 먹물 분사관)
  // ============================================================================
  if (species.id === 'reef_squid') {
    ctx.save();
    ctx.strokeStyle = '#31102f';
    ctx.lineWidth = 2.1;

    // 8 Waving Squid Arms + 2 Longer Tentacle Clubs trailing or lunging
    for (let t = -3; t <= 3; t++) {
      const ty = t * (r * 0.13);
      const isLongClub = Math.abs(t) === 1;
      const len = isLongClub ? r * 1.62 : r * 1.15;
      const wave = Math.sin(phaseOffset * 3.2 + t * 0.9) * 6.5;
      ctx.strokeStyle = isFlashing ? '#ffffff' : isLongClub ? '#fda4af' : '#ffe4e6';
      ctx.lineWidth = isLongClub ? 3.2 : 2.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.35, ty);
      ctx.quadraticCurveTo(-r * 0.85, ty + wave, -len, ty - wave * 0.5);
      ctx.stroke();
    }

    // Diamond Rhomboid Caudal Fins at Tip of Mantle
    ctx.fillStyle = isFlashing ? '#ffffff' : '#f43f5e';
    ctx.strokeStyle = '#31102f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r * 1.38, 0);
    ctx.lineTo(r * 0.68, -r * 0.72 + finFlutter * 0.35);
    ctx.lineTo(r * 0.15, 0);
    ctx.lineTo(r * 0.68, r * 0.72 - finFlutter * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Streamlined Torpedo Squid Mantle with Opal-Rose Gradient
    const squidGrad = ctx.createLinearGradient(-r * 0.5, -r * 0.4, r * 1.3, r * 0.4);
    squidGrad.addColorStop(0, '#ffe4e6');
    squidGrad.addColorStop(0.5, '#fb7185');
    squidGrad.addColorStop(1, '#be123c');
    ctx.fillStyle = isFlashing ? '#ffffff' : squidGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.42, 0);
    ctx.quadraticCurveTo(r * 0.55, -r * 0.52, -r * 0.42, -r * 0.36);
    ctx.lineTo(-r * 0.42, r * 0.36);
    ctx.quadraticCurveTo(r * 0.55, r * 0.52, r * 1.42, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Chromatophore Speckles & Ink Siphon Funnel (Glows Purple-Black when charging ink!)
    if (!isFlashing) {
      ctx.fillStyle = isAttackingOrWindup ? '#1e1b4b' : '#881337';
      for (let c = 0; c < 6; c++) {
        ctx.beginPath();
        ctx.arc(r * (-0.1 + c * 0.18), (c % 2 === 0 ? -1 : 1) * r * 0.14, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Large Iridescent Cephalopod Eye
    ctx.fillStyle = '#ecfeff';
    ctx.beginPath();
    ctx.arc(-r * 0.22, -r * 0.08, r * 0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(-r * 0.24, -r * 0.08, r * 0.11, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 5. ABYSSAL GIANT SQUID BOSS (심해 대왕오징어 보스 - 10개 흡반 촉수, 화살촉 지느러미 & 먹물 기관)
  // ============================================================================
  if (species.id === 'giant_squid') {
    ctx.save();
    // 8 Thick Sucker-Lined Arms + 2 Extra-Long Raptorial Tentacles with Toothed Clubs (scaled for colossal r=92!)
    for (let t = -3.5; t <= 3.5; t += 1) {
      const ty = t * (r * 0.145);
      const isRaptorialClub = Math.abs(t) === 1.5;
      const reach = isRaptorialClub ? r * 2.38 : r * 1.72;
      const wave = Math.sin(phaseOffset * 2.2 + t) * (r * 0.18);
      ctx.strokeStyle = isFlashing ? '#ffffff' : isRaptorialClub ? '#fb7185' : '#fda4af';
      ctx.lineWidth = Math.max(3.6, isRaptorialClub ? r * 0.088 : r * 0.064);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.42, ty);
      ctx.quadraticCurveTo(-r * 1.18, ty + wave, -reach, ty - wave * 0.65);
      ctx.stroke();

      // Club tip on extra-long hunting tentacles
      if (isRaptorialClub) {
        ctx.fillStyle = isFlashing ? '#ffffff' : '#e11d48';
        ctx.strokeStyle = '#020617';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.ellipse(-reach, ty - wave * 0.65, r * 0.18, r * 0.085, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }

      // Prominent White Sucker Rings along Tentacles
      if (!isFlashing) {
        ctx.fillStyle = '#fff1f2';
        ctx.beginPath();
        ctx.arc(-r * 0.88, ty + wave * 0.48, Math.max(2.2, r * 0.036), 0, Math.PI * 2);
        ctx.arc(-r * 1.28, ty + wave * 0.22, Math.max(2.0, r * 0.032), 0, Math.PI * 2);
        ctx.arc(-r * 1.62, ty - wave * 0.18, Math.max(1.8, r * 0.028), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Muscular Arrowhead Stabilizer Fins at Mantle Apex
    ctx.fillStyle = isFlashing ? '#ffffff' : '#be123c';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(r * 1.62, 0);
    ctx.lineTo(r * 0.66, -r * 0.9 + finFlutter * 0.55);
    ctx.lineTo(r * 0.12, -r * 0.44);
    ctx.lineTo(r * 0.12, r * 0.44);
    ctx.lineTo(r * 0.66, r * 0.9 - finFlutter * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted Crimson-Maroon Architeuthis Mantle with Collar Rim & Siphon
    const bossGrad = ctx.createLinearGradient(-r * 0.7, -r * 0.6, r * 1.55, r * 0.6);
    bossGrad.addColorStop(0, '#881337');
    bossGrad.addColorStop(0.5, '#e11d48');
    bossGrad.addColorStop(1, '#9f1239');
    ctx.fillStyle = isFlashing ? '#ffffff' : bossGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.58, 0);
    ctx.bezierCurveTo(r * 0.9, -r * 0.64, -r * 0.15, -r * 0.62, -r * 0.68, -r * 0.48);
    ctx.lineTo(-r * 0.68, r * 0.48);
    ctx.bezierCurveTo(-r * 0.15, r * 0.62, r * 0.9, r * 0.64, r * 1.58, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Bioluminescent Abyssal Chromatophore Ridges
    if (!isFlashing) {
      ctx.fillStyle = '#fda4af';
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.ellipse(
          r * (-0.28 + i * 0.2),
          (i % 2 === 0 ? -1 : 1) * r * 0.22,
          r * 0.085,
          r * 0.036,
          0,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }

    // Colossal Dinner-Plate Glowing Amber-Yellow Boss Eye with Slit Pupil
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(-r * 0.24, -r * 0.12, Math.max(8.5, r * 0.16), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.ellipse(-r * 0.26, -r * 0.12, Math.max(3, r * 0.055), Math.max(5.5, r * 0.115), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-r * 0.2, -r * 0.17, Math.max(2, r * 0.036), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // ============================================================================
  // 6. BIOLUMINESCENT BOX / PELAGIA JELLYFISH (발광 해파리 - 반투명 우산 갓, 구완 & 자포 촉수)
  // ============================================================================
  if (species.id === 'sea_urchin_jelly') {
    ctx.save();
    const bellPulse = Math.sin(phaseOffset * 2.6) * 0.12;

    // 6 Outer Trailing Cyan Stinging Tentacles with Nematocyst Beads
    for (let t = -2.5; t <= 2.5; t += 1) {
      const tx = t * (r * 0.28);
      const wave = Math.sin(phaseOffset * 2.4 + t) * 7.5;
      ctx.strokeStyle = isFlashing ? '#ffffff' : '#38bdf8';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(tx, r * 0.18);
      ctx.quadraticCurveTo(tx + wave, r * 0.88, tx - wave * 0.7, r * 1.62);
      ctx.stroke();
    }

    // 4 Frilly Central Magenta Oral Arms (중앙 프릴 구완)
    for (let a = -1.5; a <= 1.5; a += 1) {
      const ax = a * (r * 0.18);
      const wave = Math.cos(phaseOffset * 3 + a) * 5;
      ctx.strokeStyle = isFlashing ? '#ffffff' : '#f472b6';
      ctx.lineWidth = 3.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ax, r * 0.15);
      ctx.quadraticCurveTo(ax - wave, r * 0.65, ax + wave, r * 1.18);
      ctx.stroke();
    }

    // Translucent Pulsing Bell Umbrella with Scalloped Lappet Margin
    const bellGrad = ctx.createRadialGradient(0, -r * 0.35, r * 0.1, 0, 0, r * 1.05);
    bellGrad.addColorStop(0, 'rgba(244, 114, 182, 0.92)');
    bellGrad.addColorStop(0.55, 'rgba(192, 132, 252, 0.86)');
    bellGrad.addColorStop(1, 'rgba(56, 189, 248, 0.78)');

    ctx.fillStyle = isFlashing ? '#ffffff' : bellGrad;
    ctx.strokeStyle = '#04111d';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.arc(0, 0, r * (0.96 - bellPulse), Math.PI, 0, false);
    // Scalloped bottom margin of jellyfish bell
    for (let l = 4; l >= -4; l--) {
      const lx = (l / 4) * r * (0.96 - bellPulse);
      ctx.quadraticCurveTo(lx + r * 0.1, r * 0.34, lx, r * 0.18);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Internal Clover Gonad Rings
    if (!isFlashing) {
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(-r * 0.22, -r * 0.32, r * 0.16, 0, Math.PI * 2);
      ctx.arc(r * 0.22, -r * 0.32, r * 0.16, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // ============================================================================
  // 7. RED VOLITANS LIONFISH (쏠배감펭 - 붉은 얼룩말 줄무늬 몸통, 부채꼴 가슴지느러미 & 13개 맹독 가시)
  // ============================================================================
  if (species.id === 'lionfish') {
    ctx.save();

    // 11 Long Banded Venomous Dorsal Quill Spines fanning radially from back
    for (let s = -5; s <= 5; s++) {
      const angle = -Math.PI * 0.52 + s * 0.17 + wag * 0.025;
      const spineLen = r * (1.78 - Math.abs(s) * 0.06);
      ctx.strokeStyle = isFlashing ? '#ffffff' : s % 2 === 0 ? '#fef08a' : '#dc2626';
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s * (r * 0.11), -r * 0.18);
      ctx.lineTo(Math.cos(angle) * spineLen, Math.sin(angle) * spineLen);
      ctx.stroke();
    }

    // Translucent Black-Spotted Fan Caudal, Soft Dorsal & Anal Fins
    ctx.fillStyle = isFlashing ? '#ffffff' : 'rgba(254, 226, 226, 0.72)';
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-r * 0.88, -r * 0.2);
    ctx.quadraticCurveTo(-r * 1.58, -r * 0.65 + wag * 0.8, -r * 1.68, wag * 0.85);
    ctx.quadraticCurveTo(-r * 1.58, r * 0.65 + wag * 0.8, -r * 0.88, r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted Scorpionfish Tapered Body with Armored Head
    const defineLionBody = () => {
      ctx.beginPath();
      ctx.moveTo(r * 1.18, r * 0.08);
      ctx.bezierCurveTo(r * 0.92, -r * 0.68, -r * 0.15, -r * 0.66, -r * 0.92, -r * 0.22);
      ctx.lineTo(-r * 0.92, r * 0.22);
      ctx.bezierCurveTo(-r * 0.15, r * 0.64, r * 0.92, r * 0.62, r * 1.18, r * 0.08);
      ctx.closePath();
    };

    ctx.fillStyle = isFlashing ? '#ffffff' : '#991b1b';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;
    defineLionBody();
    ctx.fill();

    // Alternating Cream-White & Crimson Vertical Zebra Stripes clipped to body
    if (!isFlashing) {
      ctx.save();
      defineLionBody();
      ctx.clip();
      ctx.fillStyle = '#fef3c7';
      for (let bx = -r * 0.75; bx <= r * 0.75; bx += r * 0.32) {
        ctx.fillRect(bx, -r * 0.8, r * 0.12, r * 1.6);
      }
      ctx.restore();
    }
    defineLionBody();
    ctx.stroke();

    // Wide Feathery Pectoral Fan Wing with Banded Rays
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#fca5a5';
    ctx.lineWidth = 2.2;
    for (let f = 0; f < 6; f++) {
      const fang = 0.25 + f * 0.22 + finFlutter * 0.04;
      ctx.beginPath();
      ctx.moveTo(r * 0.24, r * 0.12);
      ctx.quadraticCurveTo(
        r * 0.05,
        r * 0.65,
        r * 0.24 - Math.cos(fang) * r * 1.18,
        r * 0.12 + Math.sin(fang) * r * 1.12
      );
      ctx.stroke();
    }

    // Supraorbital Fleshy Horn Tentacles above Eye
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(r * 0.68, -r * 0.34);
    ctx.quadraticCurveTo(r * 0.82, -r * 0.78, r * 0.62, -r * 0.92);
    ctx.stroke();

    // Armored Scorpionfish Eye
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(r * 0.66, -r * 0.16, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.7, -r * 0.16, r * 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 8. PACIFIC YELLOWFIN TUNA (황다랑어 - 유선형 방추형 체형, 노란 낫 모양 제2등/뒷지느러미 & 노란 부속지느러미)
  // ============================================================================
  if (species.id === 'yellowfin_tuna') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.3;

    // Sharp Crescent Lunate Caudal Tail Fin (고속 회유어 특유의 초승달 꼬리지느러미)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-r * 1.08, 0);
    ctx.lineTo(-r * 1.78, -r * 0.88 + wag * 0.8);
    ctx.quadraticCurveTo(-r * 1.42, wag * 0.5, -r * 1.78, r * 0.88 + wag * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Iconic Long Curving Bright-Yellow Sickle 2nd Dorsal & Anal Fins!
    ctx.fillStyle = isFlashing ? '#ffffff' : '#facc15';
    ctx.beginPath();
    ctx.moveTo(-r * 0.18, -r * 0.52);
    ctx.quadraticCurveTo(-r * 0.55, -r * 1.25 + wag * 0.3, -r * 0.85, -r * 1.12 + wag * 0.4);
    ctx.quadraticCurveTo(-r * 0.52, -r * 0.65, -r * 0.48, -r * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r * 0.22, r * 0.52);
    ctx.quadraticCurveTo(-r * 0.58, r * 1.25 + wag * 0.3, -r * 0.86, r * 1.12 + wag * 0.4);
    ctx.quadraticCurveTo(-r * 0.54, r * 0.65, -r * 0.48, r * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Spiny 1st Dorsal Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(r * 0.35, -r * 0.55);
    ctx.lineTo(r * 0.12, -r * 0.94);
    ctx.lineTo(-r * 0.14, -r * 0.55);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Row of Yellow Finlets along Upper & Lower Caudal Peduncle (다랑어 고유의 노란 부속지느러미열!)
    if (!isFlashing) {
      ctx.fillStyle = '#fde047';
      for (let fl = 0; fl < 4; fl++) {
        const fx = -r * 0.58 - fl * (r * 0.14);
        const fy = r * (0.38 - fl * 0.06);
        ctx.beginPath();
        ctx.arc(fx, -fy - 3, 2.4, 0, Math.PI * 2);
        ctx.arc(fx, fy + 3, 2.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Hydrodynamic Metallic Scombrid Torpedo Body tapering to Narrow Keeled Tail Stock
    const tunaGrad = ctx.createLinearGradient(0, -r * 0.68, 0, r * 0.68);
    tunaGrad.addColorStop(0, '#0f172a');
    tunaGrad.addColorStop(0.42, '#1d4ed8');
    tunaGrad.addColorStop(0.54, '#facc15'); // Golden-yellow lateral band!
    tunaGrad.addColorStop(0.66, '#cbd5e1');
    tunaGrad.addColorStop(1, '#f8fafc');

    ctx.fillStyle = isFlashing ? '#ffffff' : tunaGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.34, 0);
    ctx.bezierCurveTo(r * 0.85, -r * 0.74, -r * 0.25, -r * 0.72, -r * 1.12, -r * 0.11);
    ctx.lineTo(-r * 1.18, 0);
    ctx.lineTo(-r * 1.12, r * 0.11);
    ctx.bezierCurveTo(-r * 0.25, r * 0.72, r * 0.85, r * 0.74, r * 1.34, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Gill Operculum Plate & Swept Pectoral Fin
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(r * 0.52, 0, r * 0.38, -0.85, 0.85);
    ctx.stroke();

    ctx.fillStyle = isFlashing ? '#ffffff' : '#334155';
    ctx.beginPath();
    ctx.moveTo(r * 0.42, r * 0.1);
    ctx.lineTo(-r * 0.18, r * 0.32 + finFlutter * 0.2);
    ctx.lineTo(r * 0.18, -r * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tuna Eye
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 0.88, -r * 0.12, r * 0.17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.91, -r * 0.12, r * 0.08, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 9. GREAT BARRACUDA (창꼬치 - 길쭉한 은빛 창 모양 체형, 주걱턱 날카로운 이빨 & 사선 줄무늬)
  // ============================================================================
  if (species.id === 'barracuda') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;

    // Deeply Forked Dark-Edged Caudal Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#334155';
    ctx.beginPath();
    ctx.moveTo(-r * 1.18, 0);
    ctx.lineTo(-r * 1.84, -r * 0.68 + wag * 0.85);
    ctx.lineTo(-r * 1.48, wag * 0.4);
    ctx.lineTo(-r * 1.84, r * 0.68 + wag * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Two Widely Separated Dorsal Fins + Rear Anal Fin (창꼬치 특유의 분리된 2개 등지느러미)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#475569';
    ctx.beginPath();
    ctx.moveTo(r * 0.25, -r * 0.36);
    ctx.lineTo(r * 0.05, -r * 0.78);
    ctx.lineTo(-r * 0.18, -r * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r * 0.48, -r * 0.34);
    ctx.lineTo(-r * 0.72, -r * 0.76);
    ctx.lineTo(-r * 0.92, -r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r * 0.48, r * 0.34);
    ctx.lineTo(-r * 0.72, r * 0.74);
    ctx.lineTo(-r * 0.92, r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Slender Pike-Like Silver-Steel Torpedo Body with Jutting Underbite Jaw
    const barraGrad = ctx.createLinearGradient(0, -r * 0.44, 0, r * 0.44);
    barraGrad.addColorStop(0, '#1e293b');
    barraGrad.addColorStop(0.45, '#94a3b8');
    barraGrad.addColorStop(0.75, '#e2e8f0');
    barraGrad.addColorStop(1, '#ffffff');

    ctx.fillStyle = isFlashing ? '#ffffff' : barraGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.56, r * 0.06); // Jutting lower jaw tip!
    ctx.lineTo(r * 1.44, -r * 0.08);
    ctx.bezierCurveTo(r * 0.75, -r * 0.46, -r * 0.55, -r * 0.44, -r * 1.22, -r * 0.14);
    ctx.lineTo(-r * 1.22, r * 0.14);
    ctx.bezierCurveTo(-r * 0.55, r * 0.44, r * 0.75, r * 0.46, r * 1.56, r * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 10 Dark Oblique Chevron Bars along Upper Flank & Gleaming Fangs
    if (!isFlashing) {
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2;
      for (let b = -4; b <= 3; b++) {
        const bx = b * (r * 0.24);
        ctx.beginPath();
        ctx.moveTo(bx + 5, -r * 0.32);
        ctx.lineTo(bx - 4, 0);
        ctx.stroke();
      }

      // Barracuda Fang Teeth along Jaw Line
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(r * 0.88, r * 0.1);
      ctx.lineTo(r * 1.52, r * 0.05);
      ctx.stroke();
    }

    // Fierce Golden Predator Eye
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(r * 0.96, -r * 0.08, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.99, -r * 0.08, r * 0.08, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 10. PRISMATIC RAINBOW FISH (무지개 물고기 - 유선형 안티아스 체형, 홀로그램 비늘 & 6색 리본 꼬리)
  // ============================================================================
  if (species.id === 'rainbow_fish') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;

    // Shimmering Prismatic Aura Ring
    ctx.fillStyle = 'rgba(236, 72, 153, 0.14)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.55, r * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Flowing Multi-Ribbon Lyretail Rainbow Tail Fin
    const tailColors = ['#f43f5e', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#c084fc'];
    for (let i = 0; i < tailColors.length; i++) {
      const frac = i / (tailColors.length - 1) - 0.5;
      const spreadY = frac * r * 1.38;
      const ribbonWave = Math.sin(phaseOffset * 3.2 + i * 0.7) * 4.5;
      ctx.fillStyle = isFlashing ? '#ffffff' : tailColors[i];
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-r * 0.82, frac * r * 0.42);
      ctx.quadraticCurveTo(
        -r * 1.38,
        spreadY * 0.7 + ribbonWave,
        -r * 1.88,
        spreadY + wag * 0.9 + ribbonWave
      );
      ctx.lineTo(-r * 1.64, spreadY + r * 0.18 + wag * 0.9 + ribbonWave);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Iridescent Dorsal & Ventral Sail Crest Fins with Fin Rays
    const crestGrad = ctx.createLinearGradient(-r * 0.6, -r * 1.15, r * 0.5, -r * 0.4);
    crestGrad.addColorStop(0, '#c084fc');
    crestGrad.addColorStop(0.5, '#38bdf8');
    crestGrad.addColorStop(1, '#facc15');
    ctx.fillStyle = isFlashing ? '#ffffff' : crestGrad;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r * 0.45, -r * 0.46);
    ctx.quadraticCurveTo(-r * 0.18, -r * 1.32 + wag * 0.35, -r * 0.72, -r * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(r * 0.25, r * 0.46);
    ctx.quadraticCurveTo(-r * 0.18, r * 1.18 + wag * 0.35, -r * 0.72, r * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted Tapered Anthias/Wrasse Body Contour (Bezier curves instead of plain oval)
    const bodyGrad = ctx.createLinearGradient(-r * 1.1, -r * 0.5, r * 1.1, r * 0.5);
    bodyGrad.addColorStop(0, '#a855f7');
    bodyGrad.addColorStop(0.2, '#38bdf8');
    bodyGrad.addColorStop(0.4, '#4ade80');
    bodyGrad.addColorStop(0.6, '#facc15');
    bodyGrad.addColorStop(0.8, '#fb923c');
    bodyGrad.addColorStop(1, '#f43f5e');

    ctx.fillStyle = isFlashing ? '#ffffff' : bodyGrad;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(r * 1.18, 0);
    ctx.bezierCurveTo(r * 0.82, -r * 0.76, -r * 0.35, -r * 0.74, -r * 0.92, -r * 0.24);
    ctx.lineTo(-r * 0.92, r * 0.24);
    ctx.bezierCurveTo(-r * 0.35, r * 0.74, r * 0.82, r * 0.76, r * 1.18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Holographic Shimmering Rainbow & Silver-Diamond Scales
    const scaleRows = [
      { x: -r * 0.45, y: -r * 0.18, color: '#fef08a' },
      { x: -r * 0.45, y: r * 0.18, color: '#7dd3fc' },
      { x: -r * 0.08, y: -r * 0.26, color: '#f9a8d4' },
      { x: -r * 0.08, y: 0, color: '#ffffff' },
      { x: -r * 0.08, y: r * 0.26, color: '#86efac' },
      { x: r * 0.28, y: -r * 0.16, color: '#fde047' },
      { x: r * 0.28, y: r * 0.16, color: '#c4b5fd' },
    ];
    for (let s = 0; s < scaleRows.length; s++) {
      const sc = scaleRows[s];
      const shimmer = 0.75 + 0.25 * Math.sin(phaseOffset * 4 + s * 1.3);
      ctx.fillStyle = isFlashing ? '#ffffff' : sc.color;
      ctx.globalAlpha = shimmer;
      ctx.beginPath();
      ctx.arc(sc.x, sc.y, r * 0.17, Math.PI * 0.5, Math.PI * 1.5, false);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Bright Jewel Eye
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(r * 0.68, -r * 0.12, r * 0.21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.73, -r * 0.12, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.69, -r * 0.16, r * 0.04, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 11. IMPERIAL GOLDEN GOLDFISH (황금금붕어 - 오란다/류금 복주머니 체형, 육종 왕관 혹 & 실크 베일 꼬리)
  // ============================================================================
  if (species.id === 'golden_goldfish') {
    ctx.save();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.4;

    const haloPulse = 1 + Math.sin(phaseOffset * 3) * 0.07;
    ctx.fillStyle = 'rgba(250, 204, 21, 0.20)';
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.48 * haloPulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Luxurious Double Veil-Tail with Delicate Fin Rays
    const veilGrad = ctx.createLinearGradient(-r * 0.7, 0, -r * 2.08, 0);
    veilGrad.addColorStop(0, '#f59e0b');
    veilGrad.addColorStop(0.55, '#facc15');
    veilGrad.addColorStop(1, '#fef9c3');

    ctx.fillStyle = isFlashing ? '#ffffff' : veilGrad;
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;

    // Upper & Lower Flowing Veil Lobes
    ctx.beginPath();
    ctx.moveTo(-r * 0.74, -r * 0.12);
    ctx.quadraticCurveTo(-r * 1.44, -r * 1.22 + wag * 0.85, -r * 2.06, -r * 0.8 + wag * 1.25);
    ctx.quadraticCurveTo(-r * 1.55, -r * 0.22 + wag * 0.6, -r * 0.82, r * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r * 0.74, r * 0.12);
    ctx.quadraticCurveTo(-r * 1.44, r * 1.24 + wag * 0.85, -r * 2.06, r * 0.88 + wag * 1.25);
    ctx.quadraticCurveTo(-r * 1.55, r * 0.25 + wag * 0.6, -r * 0.82, -r * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // High Sail Dorsal Fin & Flowing Ventral Veil Fins
    ctx.beginPath();
    ctx.moveTo(r * 0.38, -r * 0.56);
    ctx.quadraticCurveTo(-r * 0.22, -r * 1.36 + wag * 0.4, -r * 0.65, -r * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(r * 0.08, r * 0.68);
    ctx.quadraticCurveTo(-r * 0.25, r * 1.22 + finFlutter * 0.4, -r * 0.56, r * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted Ryukin/Oranda High-Arched Back & Plump Belly Pouch Silhouette
    const goldGrad = ctx.createRadialGradient(r * 0.2, -r * 0.18, r * 0.15, 0, 0, r * 1.18);
    goldGrad.addColorStop(0, '#fef9c3');
    goldGrad.addColorStop(0.45, '#facc15');
    goldGrad.addColorStop(0.85, '#eab308');
    goldGrad.addColorStop(1, '#b45309');

    ctx.fillStyle = isFlashing ? '#ffffff' : goldGrad;
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(r * 1.08, 0.05 * r);
    ctx.bezierCurveTo(r * 0.78, -r * 0.86, -r * 0.28, -r * 0.82, -r * 0.86, -r * 0.22);
    ctx.lineTo(-r * 0.86, r * 0.22);
    ctx.bezierCurveTo(-r * 0.22, r * 0.94, r * 0.78, r * 0.86, r * 1.08, 0.05 * r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Multi-lobed Oranda Golden Raspberry Head Wen (오란다 금붕어 특유의 머리 육종 왕관)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#fde047';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(r * 0.62, -r * 0.46, r * 0.22, 0, Math.PI * 2);
    ctx.arc(r * 0.42, -r * 0.52, r * 0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sculpted Metallic Gold Scale Arcs
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.6;
    const goldScales = [
      [-r * 0.38, -r * 0.2],
      [-r * 0.38, r * 0.2],
      [-r * 0.02, -r * 0.3],
      [-r * 0.02, 0],
      [-r * 0.02, r * 0.3],
      [r * 0.32, -r * 0.16],
      [r * 0.32, r * 0.16],
    ];
    for (const [sx, sy] of goldScales) {
      ctx.beginPath();
      ctx.arc(sx, sy, r * 0.16, Math.PI * 0.55, Math.PI * 1.45, false);
      ctx.stroke();
    }

    // Expressive Gold-Rimmed Eye
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(r * 0.66, -r * 0.08, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.71, -r * 0.08, r * 0.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 12. ANCIENT LIVING FOSSIL COELACANTH (전설의 실러캔스 - 고대 갑주 비늘, 8개 육기 엽상지느러미 & 3엽 꼬리)
  // ============================================================================
  if (species.id === 'coelacanth') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;

    ctx.fillStyle = 'rgba(20, 184, 166, 0.18)';
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.62, r * 1.05, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Trilobed Diphycercal Tail Fin with Central Epicaudal Lobe & Fin Rays
    ctx.fillStyle = isFlashing ? '#ffffff' : '#115e59';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.92, -r * 0.28);
    ctx.lineTo(-r * 1.65, -r * 0.72 + wag * 0.8);
    ctx.lineTo(-r * 1.48, -r * 0.18 + wag * 0.6);
    ctx.lineTo(-r * 1.88, wag * 0.95);
    ctx.lineTo(-r * 1.48, r * 0.18 + wag * 0.6);
    ctx.lineTo(-r * 1.65, r * 0.72 + wag * 0.8);
    ctx.lineTo(-r * 0.92, r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Stalked Fleshy Lobed Dorsal, Pelvic & Anal Fins (육기어류 특유의 근육질 자루 지느러미)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f766e';
    const lobeFins = [
      { x: r * 0.12, y: -r * 0.72, rx: r * 0.28, ry: r * 0.36, ang: -0.35 },
      { x: -r * 0.52, y: -r * 0.62, rx: r * 0.24, ry: r * 0.3, ang: -0.5 },
      { x: -r * 0.08, y: r * 0.7, rx: r * 0.26, ry: r * 0.34, ang: 0.4 },
      { x: -r * 0.56, y: r * 0.6, rx: r * 0.22, ry: r * 0.28, ang: 0.5 },
    ];
    for (const lf of lobeFins) {
      ctx.beginPath();
      ctx.ellipse(lf.x, lf.y + wag * 0.15, lf.rx, lf.ry, lf.ang, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Heavy Armored Cobalt-Teal Sarcopterygian Body Contour
    const bodyGrad = ctx.createLinearGradient(-r, -r * 0.6, r, r * 0.6);
    bodyGrad.addColorStop(0, '#0f172a');
    bodyGrad.addColorStop(0.5, '#115e59');
    bodyGrad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = isFlashing ? '#ffffff' : bodyGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.28, r * 0.05);
    ctx.bezierCurveTo(r * 0.92, -r * 0.74, -r * 0.42, -r * 0.72, -r * 1.02, -r * 0.32);
    ctx.lineTo(-r * 1.02, r * 0.32);
    ctx.bezierCurveTo(-r * 0.42, r * 0.72, r * 0.92, r * 0.72, r * 1.28, r * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Characteristic White-Silver Calcified Fossil Spots & Armored Scale Plates
    if (!isFlashing) {
      const spots = [
        [-r * 0.55, -r * 0.18, 4.2],
        [-r * 0.32, r * 0.16, 3.6],
        [-r * 0.08, -r * 0.22, 4.5],
        [r * 0.15, r * 0.12, 3.8],
        [r * 0.38, -r * 0.16, 3.4],
        [-r * 0.42, 0.04, 3.0],
      ];
      ctx.fillStyle = '#e0f2fe';
      for (const [sx, sy, sr] of spots) {
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Glowing Prehistoric Tapetum Amber-Gold Eye
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(r * 0.74, -r * 0.12, r * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.78, -r * 0.12, r * 0.09, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 13. GREAT HAMMERHEAD SHARK (귀상어 / 망치상어 - 유선형 상어 몸통, 낫형 등지느러미 & T자 망치 머리)
  // ============================================================================
  if (species.id === 'hammerhead_shark') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.5;

    // Asymmetric Heterocercal Shark Tail Fin with Subterminal Notch
    ctx.fillStyle = isFlashing ? '#ffffff' : '#334155';
    ctx.beginPath();
    ctx.moveTo(-r * 0.98, 0);
    ctx.lineTo(-r * 1.86, -r * 0.96 + wag);
    ctx.lineTo(-r * 1.42, -r * 0.08 + wag * 0.4);
    ctx.lineTo(-r * 1.68, r * 0.64 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tall Falcate Sickle First Dorsal Fin + Second Dorsal Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#334155';
    ctx.beginPath();
    ctx.moveTo(r * 0.26, -r * 0.46);
    ctx.quadraticCurveTo(-r * 0.15, -r * 1.58, -r * 0.56, -r * 1.54);
    ctx.quadraticCurveTo(-r * 0.28, -r * 0.92, -r * 0.26, -r * 0.46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r * 0.62, -r * 0.34);
    ctx.lineTo(-r * 0.82, -r * 0.68);
    ctx.lineTo(-r * 0.88, -r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Anatomical Tapered Shark Torpedo Silhouette (Not a flat ellipse!)
    const sharkGrad = ctx.createLinearGradient(0, -r * 0.58, 0, r * 0.58);
    sharkGrad.addColorStop(0, '#334155');
    sharkGrad.addColorStop(0.55, '#64748b');
    sharkGrad.addColorStop(0.62, '#f1f5f9');
    sharkGrad.addColorStop(1, '#ffffff');

    ctx.fillStyle = isFlashing ? '#ffffff' : sharkGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.05, 0);
    ctx.bezierCurveTo(r * 0.68, -r * 0.62, -r * 0.32, -r * 0.58, -r * 1.05, -r * 0.15);
    ctx.lineTo(-r * 1.05, r * 0.15);
    ctx.bezierCurveTo(-r * 0.32, r * 0.58, r * 0.68, r * 0.6, r * 1.05, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Swept Falcate Pectoral Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#334155';
    ctx.beginPath();
    ctx.moveTo(r * 0.38, r * 0.22);
    ctx.quadraticCurveTo(r * 0.05, r * 1.04, -r * 0.22, r * 0.96);
    ctx.lineTo(r * 0.08, r * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 5 Curved Gill Slits
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    for (let g = 0; g < 5; g++) {
      const gx = r * 0.24 + g * 4.2;
      ctx.beginPath();
      ctx.moveTo(gx, -6);
      ctx.quadraticCurveTo(gx - 2, 0, gx - 1, 6);
      ctx.stroke();
    }

    // Sculpted Scalloped T-Shaped Cephalofoil Hammerhead Snout (귀상어 망치 머리)!
    ctx.fillStyle = isFlashing ? '#ffffff' : '#475569';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(r * 0.84, -r * 0.94, r * 0.48, r * 1.88, 7);
    ctx.fill();
    ctx.stroke();

    // Snapping Serrated Jaw Teeth when Lunging (`shark_jaw_bite`)!
    if (isAttackingOrWindup && !isFlashing) {
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(r * 0.78, r * 0.18, r * 0.22, 0, Math.PI);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (let t = -2; t <= 2; t++) {
        ctx.beginPath();
        ctx.moveTo(r * 0.78 + t * 3, r * 0.18);
        ctx.lineTo(r * 0.78 + t * 3 + 1.5, r * 0.32);
        ctx.lineTo(r * 0.78 + t * 3 + 3, r * 0.18);
        ctx.fill();
      }
    }

    // Glowing Yellow Eyes at the Outer Tips of the Hammer!
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(r * 1.08, -r * 0.78, 4.5, 0, Math.PI * 2);
    ctx.arc(r * 1.08, r * 0.78, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 1.12, -r * 0.78, 2.0, 0, Math.PI * 2);
    ctx.arc(r * 1.12, r * 0.78, 2.0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 14. GIANT OCEANIC MANTA RAY (대형 만타가오리 - 활공하는 마름모 날개, 두 갈래 머리 지느러미 & 어깨 무늬)
  // ============================================================================
  if (species.id === 'manta_ray') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.5;
    const wingFlap = Math.sin(phaseOffset * 2.6) * (r * 0.44);

    // Long Slender Whip Tail trailing behind
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#0f172a';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, 0);
    ctx.quadraticCurveTo(-r * 1.45, wag * 0.9, -r * 2.12, -wag * 0.7);
    ctx.stroke();

    // Upper / Far Pectoral Diamond Wing (Flapping)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(r * 0.65, -r * 0.18);
    ctx.quadraticCurveTo(r * 0.1, -r * 1.42 + wingFlap * 0.7, -r * 0.28, -r * 1.28 + wingFlap);
    ctx.quadraticCurveTo(-r * 0.55, -r * 0.55, -r * 0.85, -r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Central Streamlined Ray Disc Body
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e293b';
    ctx.beginPath();
    ctx.moveTo(r * 1.02, 0);
    ctx.bezierCurveTo(r * 0.65, -r * 0.48, -r * 0.45, -r * 0.46, -r * 0.92, 0);
    ctx.bezierCurveTo(-r * 0.45, r * 0.46, r * 0.65, r * 0.48, r * 1.02, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Snow-White Ventral Underbelly with Gill Slits
    ctx.fillStyle = isFlashing ? '#ffffff' : '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(r * 0.08, r * 0.16, r * 0.82, r * 0.22, 0, 0, Math.PI);
    ctx.fill();

    // Lower / Near Sweeping Diamond Pectoral Wing (Flapping)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e293b';
    ctx.beginPath();
    ctx.moveTo(r * 0.7, r * 0.12);
    ctx.quadraticCurveTo(r * 0.12, r * 1.38 + wingFlap, -r * 0.32, r * 1.24 + wingFlap);
    ctx.quadraticCurveTo(-r * 0.6, r * 0.55, -r * 0.85, r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Iconic White Shoulder Chevron Markings & Cyan Bioluminescent Trim
    if (!isFlashing) {
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.ellipse(r * 0.25, -r * 0.18, r * 0.26, r * 0.1, -0.35, 0, Math.PI * 2);
      ctx.ellipse(r * 0.22, r * 0.35 + wingFlap * 0.25, r * 0.28, r * 0.11, 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Twin Forward-Projecting Cephalic Horn Fins (앞쪽 두 개의 귀 모양 머리 지느러미)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(r * 1.12, -r * 0.22, r * 0.26, r * 0.09, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(r * 1.12, r * 0.22, r * 0.26, r * 0.09, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lateral Manta Eye
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 0.82, -r * 0.06, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.85, -r * 0.06, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 15. BLUE-SPOTTED RIBBONTAIL STINGRAY (노랑가오리 - 물결치는 원반 날개, 푸른 점무늬 & 독침 꼬리)
  // ============================================================================
  if (species.id === 'stingray') {
    ctx.save();
    const ripple = Math.sin(phaseOffset * 3.4) * (r * 0.26);

    // Long Ribbontail with Venomous Cyan/Yellow Stinger Barb
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#92400e';
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, 0);
    ctx.quadraticCurveTo(-r * 1.45, wag * 0.8, -r * 2.08, -wag * 0.6);
    ctx.stroke();

    // Glowing Venomous Barb Spine on Tail
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-r * 1.35, wag * 0.35);
    ctx.lineTo(-r * 1.64, wag * 0.35 - 7.5);
    ctx.stroke();

    // Undulating Golden-Ochre Heart/Oval Pectoral Disc with Radial Shading
    const rayGrad = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.15);
    rayGrad.addColorStop(0, '#f59e0b');
    rayGrad.addColorStop(0.7, '#d97706');
    rayGrad.addColorStop(1, '#92400e');

    ctx.fillStyle = isFlashing ? '#ffffff' : rayGrad;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(r * 1.18, 0);
    ctx.quadraticCurveTo(r * 0.25, -r * 1.08 + ripple, -r * 0.92, -r * 0.18);
    ctx.lineTo(-r * 0.92, r * 0.18);
    ctx.quadraticCurveTo(r * 0.25, r * 1.08 - ripple, r * 1.18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Soft Cream-Yellow Margin Rim
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Iconic Glowing Electric-Blue Spots across Dorsal Disc!
    if (!isFlashing) {
      const spots = [
        [0.35, -0.28],
        [0.05, -0.45],
        [-0.32, -0.25],
        [0.35, 0.28],
        [0.05, 0.45],
        [-0.32, 0.25],
        [-0.08, 0],
        [0.58, 0],
      ];
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#0c4a6e';
      ctx.lineWidth = 1.2;
      for (const [sx, sy] of spots) {
        ctx.beginPath();
        ctx.arc(r * sx, r * sy + ripple * 0.2, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Raised Dorsal Periscope Eyes & Spiracles
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 0.58, -r * 0.16, 3.5, 0, Math.PI * 2);
    ctx.arc(r * 0.58, r * 0.16, 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.62, -r * 0.16, 1.7, 0, Math.PI * 2);
    ctx.arc(r * 0.62, r * 0.16, 1.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 16. LONGNOSE SAWSHARK (톱상어 - 양날 톱 주둥이, 수염 한 쌍 & 유선형 황동빛 상어 몸통)
  // ============================================================================
  if (species.id === 'sawshark') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;

    // Heterocercal Shark Tail Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#b45309';
    ctx.beginPath();
    ctx.moveTo(-r * 0.92, 0);
    ctx.lineTo(-r * 1.72, -r * 0.78 + wag);
    ctx.lineTo(-r * 1.32, 0);
    ctx.lineTo(-r * 1.58, r * 0.58 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Twin Swept Dorsal Fins
    ctx.beginPath();
    ctx.moveTo(r * 0.18, -r * 0.44);
    ctx.lineTo(-r * 0.18, -r * 1.08);
    ctx.lineTo(-r * 0.28, -r * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r * 0.48, -r * 0.36);
    ctx.lineTo(-r * 0.75, -r * 0.86);
    ctx.lineTo(-r * 0.82, -r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tapered Amber-Bronze Shark Body Silhouette
    const sawGrad = ctx.createLinearGradient(0, -r * 0.5, 0, r * 0.5);
    sawGrad.addColorStop(0, '#92400e');
    sawGrad.addColorStop(0.55, '#d97706');
    sawGrad.addColorStop(0.65, '#fef3c7');
    sawGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = isFlashing ? '#ffffff' : sawGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.06, 0);
    ctx.bezierCurveTo(r * 0.65, -r * 0.56, -r * 0.35, -r * 0.52, -r * 1.02, -r * 0.14);
    ctx.lineTo(-r * 1.02, r * 0.14);
    ctx.bezierCurveTo(-r * 0.35, r * 0.52, r * 0.65, r * 0.54, r * 1.06, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Long Toothed Saw Rostrum Blade + Iconic Mid-Rostrum Sensory Barbels!
    ctx.fillStyle = isFlashing ? '#ffffff' : '#92400e';
    ctx.beginPath();
    ctx.moveTo(r * 1.0, -4.8);
    ctx.lineTo(r * 2.12, -2);
    ctx.lineTo(r * 2.12, 2);
    ctx.lineTo(r * 1.0, 4.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lateral Saw Teeth + Whisker Barbels
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    for (let t = 0; t < 6; t++) {
      const tx = r * 1.14 + t * (r * 0.16);
      const toothLen = t % 2 === 0 ? 9 : 6;
      ctx.beginPath();
      ctx.moveTo(tx, -3.5);
      ctx.lineTo(tx + 1.5, -toothLen);
      ctx.moveTo(tx, 3.5);
      ctx.lineTo(tx + 1.5, toothLen);
      ctx.stroke();
    }
    // Sawshark Sensory Barbels (톱상어 특유의 톱 중간 수염!)
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(r * 1.52, 4);
    ctx.quadraticCurveTo(r * 1.44, 13, r * 1.32, 16);
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.72, -r * 0.12, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.75, -r * 0.12, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 17. STARRY WHALE SHARK (고래상어 - 거대 여과섭식 상어 체형, 격자 줄무늬 & 별빛 점무늬)
  // ============================================================================
  if (species.id === 'whale_shark') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.6;

    // Sweeping Heterocercal Caudal Tail
    ctx.fillStyle = isFlashing ? '#ffffff' : '#115e59';
    ctx.beginPath();
    ctx.moveTo(-r * 1.08, 0);
    ctx.lineTo(-r * 1.88, -r * 0.96 + wag);
    ctx.lineTo(-r * 1.44, 0);
    ctx.lineTo(-r * 1.76, r * 0.74 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dorsal & Swept Pectoral Fins
    ctx.beginPath();
    ctx.moveTo(r * 0.18, -r * 0.56);
    ctx.lineTo(-r * 0.38, -r * 1.22);
    ctx.lineTo(-r * 0.28, -r * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Broad Flat-Headed Whale Shark Silhouette tapering to Tail
    const wsGrad = ctx.createLinearGradient(0, -r * 0.68, 0, r * 0.68);
    wsGrad.addColorStop(0, '#042f2e');
    wsGrad.addColorStop(0.58, '#0f766e');
    wsGrad.addColorStop(0.65, '#ccfbf1');
    wsGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = isFlashing ? '#ffffff' : wsGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.38, -r * 0.18); // Wide flat filter-feeder head!
    ctx.lineTo(r * 1.38, r * 0.22);
    ctx.bezierCurveTo(r * 0.75, r * 0.72, -r * 0.35, r * 0.66, -r * 1.15, r * 0.18);
    ctx.lineTo(-r * 1.15, -r * 0.18);
    ctx.bezierCurveTo(-r * 0.35, -r * 0.72, r * 0.75, -r * 0.74, r * 1.38, -r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Swept Pectoral Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f766e';
    ctx.beginPath();
    ctx.moveTo(r * 0.45, r * 0.24);
    ctx.quadraticCurveTo(r * 0.12, r * 1.08 + finFlutter * 0.3, -r * 0.24, r * 0.96);
    ctx.lineTo(r * 0.08, r * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing White Checkerboard Stripes & Starry Polka Dots
    if (!isFlashing) {
      ctx.strokeStyle = 'rgba(204, 251, 241, 0.55)';
      ctx.lineWidth = 1.6;
      for (let s = -2; s <= 2; s++) {
        const sx = s * (r * 0.34);
        ctx.beginPath();
        ctx.moveTo(sx, -r * 0.52);
        ctx.lineTo(sx, r * 0.14);
        ctx.stroke();
      }
      ctx.fillStyle = '#fef9c3';
      for (let dx = -2; dx <= 2; dx++) {
        for (let dy = -1; dy <= 0; dy++) {
          ctx.beginPath();
          ctx.arc(dx * (r * 0.34) + 6, dy * 10 - 4, 2.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Wide Filter-Feeder Mouth & Gentle Eye
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.arc(r * 1.05, -r * 0.12, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 1.08, -r * 0.12, 2.0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 18. MAJESTIC HUMPBACK WHALE (혹등고래 - 주름진 배 밑 고랑, 긴 흰색 날개 지느러미, 머리 혹 돌기 & 분수 물보라)
  // ============================================================================
  if (species.id === 'humpback_whale') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.8;

    // Horizontal Cetacean Fluke Tail
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-r * 1.08, 0);
    ctx.lineTo(-r * 1.88, -r * 0.58 + wag * 1.3);
    ctx.lineTo(-r * 1.52, wag * 0.8);
    ctx.lineTo(-r * 1.88, r * 0.58 + wag * 1.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Characteristic Step-like Dorsal Hump Fin
    ctx.beginPath();
    ctx.moveTo(-r * 0.35, -r * 0.48);
    ctx.quadraticCurveTo(-r * 0.58, -r * 0.94, -r * 0.72, -r * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Colossal Arched Mysticete Baleen Whale Body Silhouette
    const humpGrad = ctx.createLinearGradient(0, -r * 0.68, 0, r * 0.68);
    humpGrad.addColorStop(0, '#0f172a');
    humpGrad.addColorStop(0.55, '#1e293b');
    humpGrad.addColorStop(0.65, '#e0f2fe');
    humpGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = isFlashing ? '#ffffff' : humpGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.42, r * 0.04);
    ctx.bezierCurveTo(r * 0.92, -r * 0.68, -r * 0.25, -r * 0.72, -r * 1.15, -r * 0.16);
    ctx.lineTo(-r * 1.15, r * 0.16);
    ctx.bezierCurveTo(-r * 0.15, r * 0.82, r * 0.95, r * 0.78, r * 1.42, r * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pleated Ventral Throat Grooves & Rostrum Sensory Tubercles
    if (!isFlashing) {
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.6;
      for (let g = 0; g < 5; g++) {
        const gy = r * 0.18 + g * 4.2;
        ctx.beginPath();
        ctx.moveTo(-r * 0.25, gy);
        ctx.quadraticCurveTo(r * 0.45, gy + 5, r * 1.12, gy - 3);
        ctx.stroke();
      }
      // Head Tubercles (혹등고래 주둥이 감각 혹 돌기)
      ctx.fillStyle = '#334155';
      for (let tb = 0; tb < 4; tb++) {
        ctx.beginPath();
        ctx.arc(r * (0.78 + tb * 0.14), -r * (0.34 - tb * 0.07), 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Iconic Extra-Long Scalloped White Wing Pectoral Flipper
    ctx.fillStyle = isFlashing ? '#ffffff' : '#f8fafc';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(r * 0.22, r * 0.18);
    ctx.quadraticCurveTo(-r * 0.12, r * 1.32 + wag * 0.4, -r * 0.48, r * 1.18 + wag * 0.4);
    ctx.quadraticCurveTo(-r * 0.08, r * 0.55, r * 0.42, r * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Blowhole Water Spout Mist
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r * 0.52, -r * 0.54);
    ctx.quadraticCurveTo(r * 0.42, -r * 1.05, r * 0.22, -r * 1.18);
    ctx.moveTo(r * 0.56, -r * 0.54);
    ctx.quadraticCurveTo(r * 0.7, -r * 1.02, r * 0.86, -r * 1.12);
    ctx.stroke();

    // Wise Whale Eye
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.74, -r * 0.04, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.77, -r * 0.04, 2.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 19. APEX ORCA / KILLER WHALE (범고래 - 우뚝 솟은 등지느러미, 회색 안장 무늬, 흰 안구 패치 & 흑백 유선형 체형)
  // ============================================================================
  if (species.id === 'orca_whale') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.6;

    // Horizontal Fluke Tail
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-r * 1.04, 0);
    ctx.lineTo(-r * 1.82, -r * 0.68 + wag);
    ctx.lineTo(-r * 1.42, 0);
    ctx.lineTo(-r * 1.82, r * 0.68 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Towering Iconic Male Orca Dorsal Fin
    ctx.beginPath();
    ctx.moveTo(r * 0.18, -r * 0.52);
    ctx.quadraticCurveTo(-r * 0.12, -r * 1.56, -r * 0.42, -r * 1.52);
    ctx.lineTo(-r * 0.26, -r * 0.48);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jet-Black Delphinid Hydrodynamic Body Contour
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
    ctx.beginPath();
    ctx.moveTo(r * 1.38, r * 0.04);
    ctx.bezierCurveTo(r * 0.95, -r * 0.7, -r * 0.25, -r * 0.66, -r * 1.12, -r * 0.18);
    ctx.lineTo(-r * 1.12, r * 0.18);
    ctx.bezierCurveTo(-r * 0.25, r * 0.68, r * 0.95, r * 0.68, r * 1.38, r * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Grey Dorsal Saddle Patch + Stark White Chin, Belly, Flank Lobe & Post-Ocular Eye Patch!
    if (!isFlashing) {
      // Grey Saddle Patch behind dorsal fin
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.ellipse(-r * 0.42, -r * 0.24, r * 0.24, r * 0.11, 0.2, 0, Math.PI * 2);
      ctx.fill();

      // White Ventral Field & Flank Lobe
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(r * 0.12, r * 0.24, r * 1.08, r * 0.28, 0, 0, Math.PI);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(-r * 0.35, r * 0.06, r * 0.36, r * 0.16, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Iconic White Post-Ocular Eye Patch!
      ctx.beginPath();
      ctx.ellipse(r * 0.64, -r * 0.18, r * 0.28, r * 0.13, -0.15, 0, Math.PI * 2);
      ctx.fill();
    }

    // Rounded Orca Paddle Pectoral Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
    ctx.beginPath();
    ctx.ellipse(r * 0.22, r * 0.42, r * 0.24, r * 0.38, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20. ARCTIC NARWHAL WHALE (일각고래 - 둥근 멜론 이마, 나선형 외뿔 엄니 & 북극 반점 무늬)
  // ============================================================================
  if (species.id === 'narwhal_whale') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;

    // Notched Cetacean Fluke Tail
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0369a1';
    ctx.beginPath();
    ctx.moveTo(-r * 0.98, 0);
    ctx.lineTo(-r * 1.72, -r * 0.62 + wag);
    ctx.lineTo(-r * 1.38, 0);
    ctx.lineTo(-r * 1.72, r * 0.62 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Helical Spiraled Ivory Unicorn Tusk protruding from forehead!
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r * 1.05, -r * 0.18);
    ctx.lineTo(r * 2.32, -r * 0.08);
    ctx.lineTo(r * 1.05, 0.03);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rounded Bulbous Arctic Melon Body Silhouette (No dorsal fin — authentic dorsal ridge!)
    const narGrad = ctx.createLinearGradient(0, -r * 0.58, 0, r * 0.58);
    narGrad.addColorStop(0, '#0c4a6e');
    narGrad.addColorStop(0.55, '#0284c7');
    narGrad.addColorStop(0.68, '#e0f2fe');
    narGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = isFlashing ? '#ffffff' : narGrad;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(r * 1.24, 0.02 * r);
    ctx.bezierCurveTo(r * 1.15, -r * 0.68, -r * 0.25, -r * 0.62, -r * 1.05, -r * 0.16);
    ctx.lineTo(-r * 1.05, r * 0.16);
    ctx.bezierCurveTo(-r * 0.25, r * 0.62, r * 0.95, r * 0.62, r * 1.24, 0.02 * r);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Arctic Mottled Spots along Dorsal Back
    if (!isFlashing) {
      ctx.fillStyle = '#082f49';
      for (let m = -2; m <= 2; m++) {
        ctx.beginPath();
        ctx.ellipse(m * (r * 0.28), -r * 0.24 + (m % 2) * 4, 4, 2.2, 0.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Upturned Flipper & Eye
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0369a1';
    ctx.beginPath();
    ctx.ellipse(r * 0.22, r * 0.36, r * 0.24, r * 0.14, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.76, -r * 0.08, 3.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.79, -r * 0.08, 1.9, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20B. HAENYEO GIANT CLAM & PEARL (해녀 채집 대왕조개 - 부채꼴 주름 조개껍질, 핑크빛 관자 & 영롱한 진주)
  // ============================================================================
  if (species.id === 'giant_clam_meat') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;

    // Lower Fluted Tridacna Shell
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0284c7';
    ctx.beginPath();
    ctx.arc(0, r * 0.12, r * 0.98, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upper Open Fluted Shell
    ctx.fillStyle = isFlashing ? '#ffffff' : '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.25, r * 0.96, r * 0.55, 0, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Iridescent Pink-Coral Mantle & Scallop Adductor Muscle
    if (!isFlashing) {
      ctx.fillStyle = '#f472b6';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.08, r * 0.78, r * 0.28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Luminous Pearl in the Center!
      const pearlGrad = ctx.createRadialGradient(-2, -2, 1, 0, 0, r * 0.36);
      pearlGrad.addColorStop(0, '#ffffff');
      pearlGrad.addColorStop(0.55, '#fef08a');
      pearlGrad.addColorStop(1, '#38bdf8');
      ctx.fillStyle = pearlGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // ============================================================================
  // 20C. HAENYEO GOLDEN SEA URCHIN (해녀 채집 황금성게 - 방사형 보라빛 가시 & 황금빛 중심부)
  // ============================================================================
  if (species.id === 'golden_sea_urchin') {
    ctx.save();
    // Radial Needle Spines
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#7e22ce';
    ctx.lineWidth = 2.2;
    for (let s = 0; s < 16; s++) {
      const ang = (s / 16) * Math.PI * 2;
      const len = r * (s % 2 === 0 ? 1.38 : 1.12);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
      ctx.stroke();
    }

    // Spherical Urchin Test Shell
    ctx.fillStyle = isFlashing ? '#ffffff' : '#3b0764';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.76, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 5-Star Golden Uni Roe Segments inside!
    if (!isFlashing) {
      ctx.fillStyle = '#fbbf24';
      for (let u = 0; u < 5; u++) {
        const ua = (u / 5) * Math.PI * 2 - Math.PI / 2;
        ctx.beginPath();
        ctx.ellipse(
          Math.cos(ua) * r * 0.32,
          Math.sin(ua) * r * 0.32,
          r * 0.24,
          r * 0.13,
          ua,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
    }
    ctx.restore();
    return;
  }

  // ============================================================================
  // 20B. GREEN SEA TURTLE (푸른바다거북 - 육각 등껍질 무늬와 앞지느러미 유영)
  // ============================================================================
  if (species.id === 'sea_turtle') {
    ctx.save();
    const flipperFlap = Math.sin(phaseOffset * 4.5) * r * 0.42;
    // Hind Flippers
    ctx.fillStyle = isFlashing ? '#ffffff' : '#166534';
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(-r * 0.92, r * 0.36, r * 0.34, r * 0.14, -0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Domed Hexagonal Carapace Shell
    const shellGrad = ctx.createRadialGradient(-r * 0.1, -r * 0.2, r * 0.1, 0, 0, r * 1.15);
    shellGrad.addColorStop(0, '#22c55e');
    shellGrad.addColorStop(0.55, '#15803d');
    shellGrad.addColorStop(1, '#14532d');
    ctx.fillStyle = isFlashing ? '#ffffff' : shellGrad;
    ctx.beginPath();
    ctx.ellipse(-r * 0.08, -r * 0.05, r * 0.96, r * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Golden Plastron Rim & Scute Lines
    if (!isFlashing) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.6;
      for (let s = -2; s <= 2; s++) {
        ctx.beginPath();
        ctx.arc(s * r * 0.28, -r * 0.08, r * 0.22, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Turtle Head
    ctx.fillStyle = isFlashing ? '#ffffff' : '#15803d';
    ctx.beginPath();
    ctx.ellipse(r * 1.02, -r * 0.04, r * 0.34, r * 0.24, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sweeping Wing-Like Fore Flippers
    ctx.fillStyle = isFlashing ? '#ffffff' : '#16a34a';
    ctx.beginPath();
    ctx.moveTo(r * 0.48, r * 0.15);
    ctx.quadraticCurveTo(r * 0.25, r * 0.95 + flipperFlap, -r * 0.25, r * 1.12 + flipperFlap);
    ctx.quadraticCurveTo(r * 0.05, r * 0.45, r * 0.25, r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 1.14, -r * 0.1, r * 0.085, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 1.15, -r * 0.1, r * 0.045, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // ============================================================================
  // 20C. GREAT WHITE SHARK & MEGALODON (백상아리 & 태고의 거대 상어 메갈로돈 - 치명적 포식자)
  // ============================================================================
  if (species.id === 'great_white_shark' || species.id === 'megalodon') {
    ctx.save();
    const isMega = species.id === 'megalodon';
    ctx.fillStyle = isFlashing ? '#ffffff' : isMega ? '#292524' : '#334155';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = isMega ? 3.2 : 2.6;

    // Massive Crescent Caudal Fin
    ctx.beginPath();
    ctx.moveTo(-r * 1.02, 0);
    ctx.lineTo(-r * 1.88, -r * 0.96 + wag);
    ctx.lineTo(-r * 1.48, 0);
    ctx.lineTo(-r * 1.78, r * 0.82 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tall Scarred Dorsal Fin
    ctx.beginPath();
    ctx.moveTo(r * 0.25, -r * 0.56);
    ctx.lineTo(-r * 0.42, -r * 1.42);
    ctx.lineTo(-r * 0.28, -r * 0.54);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Heavy Torpedo Apex Body with Stark Countershading
    const gwGrad = ctx.createLinearGradient(0, -r * 0.68, 0, r * 0.68);
    gwGrad.addColorStop(0, isMega ? '#1c1917' : '#1e293b');
    gwGrad.addColorStop(0.54, isMega ? '#44403c' : '#475569');
    gwGrad.addColorStop(0.58, isMega ? '#d6d3d1' : '#f8fafc');
    gwGrad.addColorStop(1, isMega ? '#a8a29e' : '#ffffff');
    ctx.fillStyle = isFlashing ? '#ffffff' : gwGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.48, -r * 0.04);
    ctx.bezierCurveTo(r * 0.72, -r * 0.78, -r * 0.35, -r * 0.68, -r * 1.25, 0);
    ctx.bezierCurveTo(-r * 0.35, r * 0.68, r * 0.72, r * 0.72, r * 1.48, -r * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 5 Gill Slits & Battle Scars
    if (!isFlashing) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2;
      for (let g = 0; g < 5; g++) {
        const gx = r * (0.44 - g * 0.085);
        ctx.beginPath();
        ctx.moveTo(gx, -r * 0.2);
        ctx.lineTo(gx - r * 0.03, r * 0.2);
        ctx.stroke();
      }
      if (isMega) {
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.moveTo(-r * 0.1, -r * 0.35);
        ctx.lineTo(r * 0.15, -r * 0.05);
        ctx.moveTo(-r * 0.02, -r * 0.38);
        ctx.lineTo(r * 0.22, -r * 0.08);
        ctx.stroke();
      }
    }

    // Ferocious Gaping Jaw with Double-Row Serrated Teeth
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(r * 1.32, r * 0.08);
    ctx.lineTo(r * 0.62, r * 0.22);
    ctx.lineTo(r * 1.14, r * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    for (let t = 0; t < 6; t++) {
      const tx = r * (0.68 + t * 0.1);
      ctx.beginPath();
      ctx.moveTo(tx, r * 0.12);
      ctx.lineTo(tx + r * 0.045, r * 0.28);
      ctx.lineTo(tx + r * 0.09, r * 0.13);
      ctx.fill();
    }

    // Pectoral Blade Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : isMega ? '#292524' : '#334155';
    ctx.beginPath();
    ctx.moveTo(r * 0.26, r * 0.25);
    ctx.lineTo(-r * 0.28, r * 1.08 + wag * 0.25);
    ctx.lineTo(-r * 0.08, r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isMega ? '#ef4444' : '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.96, -r * 0.15, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.97, -r * 0.15, r * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // ============================================================================
  // 20C-2. ABYSSAL GOBLIN SHARK (마귀상어 - 긴 칼날 코(로스트룸), 반투명 분홍빛 심해 피부 & 앞으로 튀어나오는 슬링샷 투사턱!)
  // ============================================================================
  if (species.id === 'goblin_shark') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;

    // Characteristic Long Ribbon-Like Upper Caudal Tail Fin (without developed ventral lobe)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#64748b';
    ctx.beginPath();
    ctx.moveTo(-r * 0.92, -r * 0.06);
    ctx.quadraticCurveTo(-r * 1.55, -r * 0.72 + wag * 0.9, -r * 2.02, -r * 0.58 + wag * 1.15);
    ctx.lineTo(-r * 1.72, -r * 0.08 + wag * 0.65);
    ctx.quadraticCurveTo(-r * 1.35, r * 0.26 + wag * 0.35, -r * 0.92, r * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rounded Bluish-Grey Dorsal & Ventral Fins (마귀상어 특유의 푸른빛 회색 둥근 지느러미)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#475569';
    ctx.beginPath();
    ctx.moveTo(r * 0.18, -r * 0.42);
    ctx.quadraticCurveTo(-r * 0.08, -r * 0.92, -r * 0.28, -r * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r * 0.48, -r * 0.34);
    ctx.quadraticCurveTo(-r * 0.68, -r * 0.74, -r * 0.82, -r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r * 0.32, r * 0.36);
    ctx.quadraticCurveTo(-r * 0.56, r * 0.78, -r * 0.78, r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Translucent Pinkish-Magenta Deep-Sea Body Silhouette
    const gobGrad = ctx.createLinearGradient(0, -r * 0.56, 0, r * 0.56);
    gobGrad.addColorStop(0, '#9d174d');
    gobGrad.addColorStop(0.45, '#db2777');
    gobGrad.addColorStop(0.75, '#f472b6');
    gobGrad.addColorStop(1, '#fbcfe8');
    ctx.fillStyle = isFlashing ? '#ffffff' : gobGrad;

    ctx.beginPath();
    // Long flattened goblin blade snout (rostrum) projecting far ahead!
    ctx.moveTo(r * 2.08, -r * 0.24);
    ctx.quadraticCurveTo(r * 1.38, -r * 0.38, r * 0.65, -r * 0.48);
    ctx.bezierCurveTo(r * 0.15, -r * 0.54, -r * 0.55, -r * 0.46, -r * 1.02, -r * 0.12);
    ctx.lineTo(-r * 1.02, r * 0.12);
    ctx.bezierCurveTo(-r * 0.45, r * 0.48, r * 0.35, r * 0.52, r * 0.78, r * 0.28);
    ctx.lineTo(r * 1.16, -r * 0.08);
    ctx.quadraticCurveTo(r * 1.62, -r * 0.12, r * 2.08, -r * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Iconic Slingshot Protrusible Jaw (앞으로 발사되듯 튀어나오는 마귀상어 투사턱 & 바늘 이빨!)
    const jawThrust = isAttackingOrWindup ? r * 0.46 : r * 0.14;
    ctx.fillStyle = isFlashing ? '#ffffff' : '#fda4af';
    ctx.strokeStyle = '#881337';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(r * 0.72, -r * 0.02);
    ctx.lineTo(r * 1.28 + jawThrust, r * 0.06);
    ctx.lineTo(r * 1.18 + jawThrust, r * 0.36);
    ctx.lineTo(r * 0.66, r * 0.26);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Needle-like Snaggle Fangs along the Protruding Goblin Jaw
    if (!isFlashing) {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      for (let t = 0; t < 6; t++) {
        const tx = r * 0.84 + t * (r * 0.08) + jawThrust * 0.75;
        ctx.beginPath();
        ctx.moveTo(tx, r * 0.06);
        ctx.lineTo(tx + 1.5, r * 0.2);
        ctx.moveTo(tx - 1, r * 0.3);
        ctx.lineTo(tx + 1, r * 0.17);
        ctx.stroke();
      }

      // 5 Crimson Deep-Sea Gill Slits & Snout Ampullae Electroreceptor Dots
      ctx.strokeStyle = '#881337';
      ctx.lineWidth = 1.8;
      for (let g = 0; g < 5; g++) {
        const gx = r * (0.42 - g * 0.075);
        ctx.beginPath();
        ctx.moveTo(gx, -r * 0.16);
        ctx.lineTo(gx - 2, r * 0.18);
        ctx.stroke();
      }
      ctx.fillStyle = '#831843';
      for (let p = 0; p < 5; p++) {
        ctx.beginPath();
        ctx.arc(r * (1.25 + p * 0.14), -r * (0.2 + p * 0.01), 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rounded Bluish-Grey Pectoral Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#475569';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(r * 0.18, r * 0.36, r * 0.28, r * 0.15, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Small Eerie Glowing Deep-Sea Eye beneath the Blade Snout
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 0.92, -r * 0.16, r * 0.085, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.94, -r * 0.16, r * 0.04, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20C-3. PELAGIC LONG-TAIL THRESHER SHARK (긴상어 / 환도상어 - 몸통보다 긴 초장거리 칼날 채찍 꼬리지느러미 & 코발트 유선형 몸통!)
  // ============================================================================
  if (species.id === 'thresher_long_shark') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;

    const whipWave = Math.sin(phaseOffset * 5.2) * (r * 0.42);
    const whipTipY = -r * 1.48 + wag * 1.55 + whipWave;

    // Iconic Scythe-Like Extra-Long Thresher Upper Caudal Whip Tail (환도상어 특유의 몸통보다 긴 채찍 꼬리!)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(-r * 0.95, -r * 0.04);
    ctx.bezierCurveTo(
      -r * 1.55,
      -r * 0.78 + wag * 0.8,
      -r * 2.15,
      -r * 1.25 + wag * 1.2,
      -r * 2.68,
      whipTipY
    );
    ctx.bezierCurveTo(
      -r * 2.05,
      -r * 0.85 + wag * 0.9,
      -r * 1.45,
      -r * 0.35 + wag * 0.5,
      -r * 1.18,
      r * 0.05
    );
    ctx.lineTo(-r * 1.48, r * 0.54 + wag * 0.45);
    ctx.lineTo(-r * 0.95, r * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Cyan Whip-Slash Arc Trail on Tail Tip
    if (!isFlashing) {
      ctx.strokeStyle = isAttackingOrWindup ? '#38bdf8' : 'rgba(125, 211, 252, 0.65)';
      ctx.lineWidth = isAttackingOrWindup ? 3.2 : 1.8;
      ctx.beginPath();
      ctx.moveTo(-r * 1.65, -r * 0.72 + wag * 0.8);
      ctx.quadraticCurveTo(-r * 2.22, -r * 1.18 + wag * 1.1, -r * 2.68, whipTipY);
      ctx.stroke();
    }

    // Tall Swept Dorsal Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e40af';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.moveTo(r * 0.24, -r * 0.46);
    ctx.quadraticCurveTo(-r * 0.14, -r * 1.22, -r * 0.36, -r * 1.16);
    ctx.lineTo(-r * 0.24, -r * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sleek Elongated Pelagic Cobalt-Blue Torpedo Body with Silver-White Countershading
    const thresherGrad = ctx.createLinearGradient(0, -r * 0.56, 0, r * 0.56);
    thresherGrad.addColorStop(0, '#1e3a8a');
    thresherGrad.addColorStop(0.48, '#2563eb');
    thresherGrad.addColorStop(0.62, '#93c5fd');
    thresherGrad.addColorStop(1, '#f8fafc');
    ctx.fillStyle = isFlashing ? '#ffffff' : thresherGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.48, -r * 0.02);
    ctx.bezierCurveTo(r * 0.85, -r * 0.6, -r * 0.35, -r * 0.54, -r * 1.05, -r * 0.1);
    ctx.lineTo(-r * 1.05, r * 0.1);
    ctx.bezierCurveTo(-r * 0.35, r * 0.54, r * 0.85, r * 0.56, r * 1.48, -r * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 5 Gill Slits & Serrated Snapping Jaws
    if (!isFlashing) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 1.8;
      for (let g = 0; g < 5; g++) {
        const gx = r * (0.48 - g * 0.08);
        ctx.beginPath();
        ctx.moveTo(gx, -r * 0.16);
        ctx.lineTo(gx - 2, r * 0.16);
        ctx.stroke();
      }
    }

    // Serrated Shark Mouth & Teeth
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.moveTo(r * 1.28, r * 0.08);
    ctx.lineTo(r * 0.72, r * 0.18);
    ctx.lineTo(r * 1.12, r * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isFlashing) {
      ctx.fillStyle = '#ffffff';
      for (let t = 0; t < 5; t++) {
        const tx = r * (0.76 + t * 0.09);
        ctx.beginPath();
        ctx.moveTo(tx, r * 0.11);
        ctx.lineTo(tx + 2.5, r * 0.23);
        ctx.lineTo(tx + 5, r * 0.11);
        ctx.fill();
      }
    }

    // Extra-Long Scythe Pectoral Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(r * 0.34, r * 0.2);
    ctx.quadraticCurveTo(r * 0.02, r * 1.15 + wag * 0.25, -r * 0.36, r * 1.04 + wag * 0.25);
    ctx.lineTo(-r * 0.04, r * 0.24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Large Pelagic Thresher Eye
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 1.02, -r * 0.12, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 1.04, -r * 0.12, r * 0.055, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20D. PREHISTORIC MARINE DINOSAUR MOSASAURUS (바다고대공룡 모사사우루스 - 거대 악어형 턱, 4개의 물갈퀴 지느러미 & 등 가시 돌기)
  // ============================================================================
  if (species.id === 'mosasaurus') {
    ctx.save();
    const tailSweep = Math.sin(phaseOffset * 4.2) * r * 0.38;
    ctx.fillStyle = isFlashing ? '#ffffff' : '#064e3b';
    ctx.strokeStyle = '#022c22';
    ctx.lineWidth = 3;

    // Long Whip-Like Prehistoric Tail Fluke
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, 0);
    ctx.quadraticCurveTo(-r * 1.55, -r * 0.42 + tailSweep, -r * 2.15, -r * 0.15 + tailSweep);
    ctx.quadraticCurveTo(-r * 1.55, r * 0.36 + tailSweep, -r * 0.85, r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jagged Dorsal Armor Ridge Scutes along the Spine
    if (!isFlashing) {
      ctx.fillStyle = '#facc15';
      for (let sc = -5; sc <= 3; sc++) {
        const sx = sc * r * 0.2;
        ctx.beginPath();
        ctx.moveTo(sx - r * 0.08, -r * 0.44);
        ctx.lineTo(sx, -r * 0.72);
        ctx.lineTo(sx + r * 0.08, -r * 0.44);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    // Armored Reptilian Mosasaurus Trunk & Elongated Snout
    const mosaGrad = ctx.createLinearGradient(0, -r * 0.65, 0, r * 0.65);
    mosaGrad.addColorStop(0, '#022c22');
    mosaGrad.addColorStop(0.5, '#0f766e');
    mosaGrad.addColorStop(0.75, '#14b8a6');
    mosaGrad.addColorStop(1, '#99f6e4');
    ctx.fillStyle = isFlashing ? '#ffffff' : mosaGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.72, -r * 0.08);
    ctx.bezierCurveTo(r * 0.85, -r * 0.64, -r * 0.35, -r * 0.58, -r * 1.05, 0);
    ctx.bezierCurveTo(-r * 0.35, r * 0.58, r * 0.65, r * 0.56, r * 0.75, r * 0.12);
    ctx.lineTo(r * 1.66, r * 0.34);
    ctx.lineTo(r * 0.85, r * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Prehistoric Conical Dinosaur Teeth inside Elongated Jaws
    if (!isFlashing) {
      ctx.fillStyle = '#ffffff';
      for (let t = 0; t < 7; t++) {
        const tx = r * (0.88 + t * 0.11);
        ctx.beginPath();
        ctx.moveTo(tx, -r * 0.02);
        ctx.lineTo(tx + r * 0.035, r * 0.12);
        ctx.lineTo(tx + r * 0.07, -r * 0.01);
        ctx.fill();
      }
    }

    // 4 Powerful Marine Reptile Paddle Flippers (Fore & Hind)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f766e';
    ctx.beginPath();
    ctx.ellipse(r * 0.32, r * 0.58, r * 0.46, r * 0.18, 0.55, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(-r * 0.48, r * 0.52, r * 0.38, r * 0.15, 0.68, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(r * 0.92, -r * 0.2, r * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.93, -r * 0.2, r * 0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // ============================================================================
  // 20D. GOLDEN CROWNED SEAHORSE (황금 왕관해마 - 수직 곡선 몸통, 말린 꼬리, 왕관 볏 & 긴 관형 주둥이)
  // ============================================================================
  if (species.id === 'golden_seahorse') {
    ctx.save();
    const bob = Math.sin(phaseOffset * 2.4) * 2.5;
    ctx.translate(0, bob);
    ctx.fillStyle = isFlashing ? '#ffffff' : '#facc15';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 2;

    // Curled prehensile tail
    ctx.beginPath();
    ctx.arc(-r * 0.12, r * 0.72, r * 0.36, 0.2, Math.PI * 1.65);
    ctx.lineWidth = 4.5;
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#eab308';
    ctx.stroke();

    // Upright S-curved armored trunk
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#92400e';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.44, r * 0.78, 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Ribbed belly plates
    ctx.strokeStyle = '#fef08a';
    for (let seg = -2; seg <= 2; seg++) {
      ctx.beginPath();
      ctx.moveTo(-r * 0.22, seg * r * 0.2);
      ctx.lineTo(r * 0.34, seg * r * 0.2);
      ctx.stroke();
    }

    // Equine head & tubular snout
    ctx.fillStyle = isFlashing ? '#ffffff' : '#facc15';
    ctx.strokeStyle = '#92400e';
    ctx.beginPath();
    ctx.arc(r * 0.08, -r * 0.82, r * 0.34, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(r * 0.28, -r * 0.92, r * 0.56, r * 0.18, 3);
    ctx.fill();
    ctx.stroke();

    // Royal crown spines
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(-r * 0.1, -r * 1.1);
    ctx.lineTo(0, -r * 1.38);
    ctx.lineTo(r * 0.12, -r * 1.12);
    ctx.closePath();
    ctx.fill();

    // Fluttering dorsal fin
    ctx.fillStyle = 'rgba(254, 240, 138, 0.85)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.48, 0, r * 0.24, r * 0.32, Math.sin(phaseOffset * 6) * 0.25, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.18, -r * 0.85, r * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // ============================================================================
  // 20E. GIANT REEF OCTOPUS (산호초 대왕문어 - 정통 문어 실루엣: 위쪽 둥글고 볼록한 문어 머리통, 옆 숨구멍(누두), 우산막 & 아래로 뻗어 끝이 동그랗게 말린 빨판 달린 8개 다리!)
  // ============================================================================
  if (species.id === 'giant_octopus') {
    ctx.save();
    const bobY = Math.sin(phaseOffset * 2.2) * (r * 0.08);
    ctx.translate(0, bobY);

    // 1. Interbrachial Umbrella Webbing Skirt connecting the base of the 8 Octopus Arms (문어 다리 사이 우산막)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#be123c';
    ctx.strokeStyle = '#4c0519';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.62, -r * 0.05);
    ctx.quadraticCurveTo(0, r * 0.48, r * 0.62, -r * 0.05);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. 8 Thick S-Curved Octopus Arms radiating downward & outward with curled spiral tips & round white suction cups!
    for (let leg = 0; leg < 8; leg++) {
      const norm = (leg - 3.5) / 3.5; // -1 (far left) .. +1 (far right)
      const sway = Math.sin(phaseOffset * 3.0 + leg * 0.75) * (r * 0.14);
      const baseX = norm * r * 0.42;
      const baseY = r * 0.04;
      const kneeX = norm * r * 0.92 + sway * 0.5;
      const kneeY = r * (0.58 - Math.abs(norm) * 0.12);
      const tipX = norm * r * 1.38 + sway;
      const tipY = r * (0.98 - Math.abs(norm) * 0.28) + Math.cos(phaseOffset * 2.5 + leg) * (r * 0.08);
      const curlDir = norm >= 0 ? 1 : -1;

      // Thick Octopus Arm Base -> Tapered S-Curve -> Curled Spiral Tip (문어 다리 특유의 동그랗게 말린 끝!)
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.bezierCurveTo(
        kneeX,
        kneeY * 0.65,
        tipX - curlDir * r * 0.18,
        tipY,
        tipX,
        tipY - r * 0.16
      );
      ctx.arc(
        tipX - curlDir * r * 0.08,
        tipY - r * 0.18,
        r * 0.11,
        curlDir > 0 ? 0 : Math.PI,
        curlDir > 0 ? Math.PI * 1.35 : -Math.PI * 0.35,
        curlDir < 0
      );
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(4.5, r * 0.25);
      ctx.strokeStyle = '#4c0519';
      ctx.stroke();

      ctx.lineWidth = Math.max(3.2, r * 0.19);
      ctx.strokeStyle = isFlashing ? '#ffffff' : leg % 2 === 0 ? '#e11d48' : '#be123c';
      ctx.stroke();

      // Row of 4 Distinct Round White Suction Cups along the underside of each Octopus Leg (일렬로 박힌 동그란 흰색 문어 빨판!)
      if (!isFlashing) {
        ctx.fillStyle = '#ffe4e6';
        ctx.strokeStyle = '#9f1239';
        ctx.lineWidth = 1.1;
        for (let sc = 1; sc <= 4; sc++) {
          const tFrac = sc * 0.21;
          const sx = baseX + (tipX - baseX) * tFrac + sway * tFrac * 0.4;
          const sy = baseY + (tipY - baseY) * tFrac + r * 0.05;
          const cupR = Math.max(1.8, r * (0.078 - sc * 0.01));
          ctx.beginPath();
          ctx.arc(sx, sy, cupR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }

    // 3. Characteristic Side Octopus Siphon Funnel Tube (문어 머리 옆 숨구멍/누두)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#be123c';
    ctx.strokeStyle = '#4c0519';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-r * 0.42, -r * 0.32);
    ctx.lineTo(-r * 0.72, -r * 0.44);
    ctx.lineTo(-r * 0.66, -r * 0.22);
    ctx.lineTo(-r * 0.38, -r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Large Upright Bulbous Round Octopus Head / Mantle Dome at the Top (위쪽이 둥글고 볼록한 전형적인 문어 머리통!)
    const octoHeadGrad = ctx.createRadialGradient(-r * 0.14, -r * 0.72, r * 0.08, 0, -r * 0.52, r * 0.85);
    octoHeadGrad.addColorStop(0, '#fb7185');
    octoHeadGrad.addColorStop(0.55, '#e11d48');
    octoHeadGrad.addColorStop(1, '#881337');
    ctx.fillStyle = isFlashing ? '#ffffff' : octoHeadGrad;
    ctx.strokeStyle = '#4c0519';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.56, r * 0.64, r * 0.74, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Smooth Specular Highlight & Octopus Texture Spots on Round Head
    if (!isFlashing) {
      ctx.fillStyle = 'rgba(255, 228, 230, 0.35)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.22, -r * 0.82, r * 0.18, r * 0.26, -0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Two Prominent Front Octopus Eye Bulges with Horizontal Cephalopod Pupils (양옆 볼록한 문어 눈!)
    for (const side of [-1, 1]) {
      const ex = side * r * 0.28;
      const ey = -r * 0.14;
      ctx.fillStyle = isFlashing ? '#ffffff' : '#e11d48';
      ctx.strokeStyle = '#4c0519';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(ex, ey, r * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(ex, ey, r * 0.13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Horizontal rectangular octopus pupil
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.roundRect(ex - r * 0.08, ey - r * 0.03, r * 0.16, r * 0.06, 2);
      ctx.fill();
    }

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20E-2. ABYSSAL GIANT OCTOPUS MONSTER / KRAKEN (대왕문어괴물 - 한눈에 문어임을 알 수 있는 거대 심해 보스 문어: 거대한 둥근 문어 머리통, 누두, 8개의 끝이 말린 굵은 빨판 문어 다리 & 중앙 검은 문어 입/부리!)
  // ============================================================================
  if (species.id === 'kraken_octopus_monster') {
    ctx.save();
    const bobY = Math.sin(phaseOffset * 2.5) * (r * 0.09);
    ctx.translate(0, bobY);

    // 1. Wide Abyssal Octopus Umbrella Webbing Skirt (8개 다리 뿌리를 잇는 거대 문어 우산막)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#881337';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-r * 0.78, -r * 0.02);
    ctx.quadraticCurveTo(0, r * 0.62, r * 0.78, -r * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. 8 Colossal Curling S-Shaped Octopus Monster Legs with Double Rows of Round Suction Cups!
    for (let leg = 0; leg < 8; leg++) {
      const norm = (leg - 3.5) / 3.5; // -1 .. +1
      const writhing = Math.sin(phaseOffset * 3.6 + leg * 0.85) * (r * 0.22);
      const lungeStretch = isAttackingOrWindup ? r * 0.28 : 0;
      const baseX = norm * r * 0.48;
      const baseY = r * 0.08;
      const midX = norm * r * 1.08 + writhing * 0.5;
      const midY = r * (0.68 - Math.abs(norm) * 0.12) + lungeStretch * 0.5;
      const tipX = norm * (r * 1.56 + lungeStretch) + writhing;
      const tipY = r * (1.16 - Math.abs(norm) * 0.32) + Math.cos(phaseOffset * 3.0 + leg) * (r * 0.12);
      const curlDir = norm >= 0 ? 1 : -1;

      // Thick Monster Octopus Arm tapering into a classic curled spiral octopus tip
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.bezierCurveTo(
        midX,
        midY * 0.7,
        tipX - curlDir * r * 0.22,
        tipY + r * 0.06,
        tipX,
        tipY - r * 0.18
      );
      ctx.arc(
        tipX - curlDir * r * 0.1,
        tipY - r * 0.2,
        r * 0.14,
        curlDir > 0 ? 0 : Math.PI,
        curlDir > 0 ? Math.PI * 1.45 : -Math.PI * 0.45,
        curlDir < 0
      );
      ctx.lineCap = 'round';
      ctx.lineWidth = Math.max(6.5, r * 0.3);
      ctx.strokeStyle = '#020617';
      ctx.stroke();

      ctx.lineWidth = Math.max(4.8, r * 0.23);
      ctx.strokeStyle = isFlashing ? '#ffffff' : leg % 2 === 0 ? '#be123c' : '#9f1239';
      ctx.stroke();

      // Prominent Round Octopus Suction Cups along every leg (누구나 문어 다리임을 알아보는 큼직한 원형 빨판들!)
      if (!isFlashing) {
        ctx.fillStyle = isAttackingOrWindup ? '#fde047' : '#ffe4e6';
        ctx.strokeStyle = '#4c0519';
        ctx.lineWidth = 1.3;
        for (let sc = 1; sc <= 5; sc++) {
          const tFrac = sc * 0.18;
          const sx = baseX + (tipX - baseX) * tFrac + writhing * tFrac * 0.35;
          const sy = baseY + (tipY - baseY) * tFrac + r * 0.06;
          const cupR = Math.max(2.2, r * (0.095 - sc * 0.011));
          ctx.beginPath();
          ctx.arc(sx, sy, cupR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
      }
    }

    // 3. Octopus Side Siphon Funnel Tube (문어 옆구리 물총 숨구멍/누두)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#9f1239';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-r * 0.48, -r * 0.36);
    ctx.lineTo(-r * 0.88, -r * 0.52);
    ctx.lineTo(-r * 0.8, -r * 0.24);
    ctx.lineTo(-r * 0.44, -r * 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Colossal Upright Bulbous Octopus Monster Head / Mantle Dome (거대하고 둥근 대왕문어 머리통!)
    const krakenGrad = ctx.createRadialGradient(-r * 0.18, -r * 0.85, r * 0.12, 0, -r * 0.58, r * 1.05);
    krakenGrad.addColorStop(0, '#f43f5e');
    krakenGrad.addColorStop(0.5, '#be123c');
    krakenGrad.addColorStop(0.85, '#881337');
    krakenGrad.addColorStop(1, '#4c0519');
    ctx.fillStyle = isFlashing ? '#ffffff' : krakenGrad;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.62, r * 0.78, r * 0.88, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Octopus Head Texture Wart Bumps, Scars & Specular Dome Shine
    if (!isFlashing) {
      ctx.fillStyle = 'rgba(254, 205, 211, 0.28)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.28, -r * 0.92, r * 0.22, r * 0.32, -0.35, 0, Math.PI * 2);
      ctx.fill();

      // Raised Octopus Head Bumps (문어 머리 특유의 돌기)
      ctx.fillStyle = '#9f1239';
      ctx.strokeStyle = '#4c0519';
      ctx.lineWidth = 1.6;
      for (const [bx, by] of [
        [-0.36, -1.28],
        [0.36, -1.28],
        [0.24, -0.82],
        [-0.12, -0.95],
      ]) {
        ctx.beginPath();
        ctx.arc(r * bx, r * by, r * 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // 5. Central Dark Octopus Mouth / Parrot Beak between the Arms (다리 중앙의 검은 문어 입/부리)
    ctx.fillStyle = '#020617';
    ctx.strokeStyle = '#fda4af';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, r * 0.16, r * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 6. Two Fierce Glowing Monster Octopus Eyes with Angry Brow Ridges & Horizontal Pupils
    for (const side of [-1, 1]) {
      const ex = side * r * 0.34;
      const ey = -r * 0.16;
      ctx.fillStyle = isFlashing ? '#ffffff' : '#881337';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(ex, ey, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(ex, ey, r * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Horizontal Octopus Pupil + Angry Red Iris Rim
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(ex, ey, r * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.roundRect(ex - r * 0.1, ey - r * 0.035, r * 0.2, r * 0.07, 2);
      ctx.fill();

      // Angry Monster Brow Ridge
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(ex - side * r * 0.22, ey - r * 0.22);
      ctx.lineTo(ex + side * r * 0.18, ey - r * 0.08);
      ctx.stroke();
    }

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20E-3. ARCTIC SWIMMING POLAR BEAR (북극곰 - 눈처럼 하얀 북극 털가죽, 둥근 귀, 검은 코 & 물장구치는 4개의 발바닥 패드!)
  // ============================================================================
  if (species.id === 'polar_bear') {
    ctx.save();
    const paddle = Math.sin(phaseOffset * 3.8) * (r * 0.26);
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.4;

    // Back Paddling Hind Leg & Fore Leg
    ctx.fillStyle = isFlashing ? '#ffffff' : '#cbd5e1';
    ctx.beginPath();
    ctx.ellipse(-r * 0.65 - paddle * 0.5, r * 0.58, r * 0.24, r * 0.38, 0.45, 0, Math.PI * 2);
    ctx.ellipse(r * 0.42 + paddle * 0.5, r * 0.58, r * 0.24, r * 0.38, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Fluffy Snow-White Polar Bear Torso & Humped Shoulders
    const bearGrad = ctx.createLinearGradient(0, -r * 0.65, 0, r * 0.65);
    bearGrad.addColorStop(0, '#ffffff');
    bearGrad.addColorStop(0.65, '#f8fafc');
    bearGrad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = isFlashing ? '#ffffff' : bearGrad;
    ctx.beginPath();
    ctx.ellipse(-r * 0.12, -r * 0.04, r * 0.96, r * 0.62, -0.05, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Cute Stubby Polar Bear Tail
    ctx.beginPath();
    ctx.arc(-r * 1.06, -r * 0.12, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Long Polar Bear Neck & Head Snout
    ctx.beginPath();
    ctx.ellipse(r * 0.86, -r * 0.16, r * 0.48, r * 0.38, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rounded Polar Bear Ears
    ctx.fillStyle = isFlashing ? '#ffffff' : '#f1f5f9';
    ctx.beginPath();
    ctx.arc(r * 0.64, -r * 0.48, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Front Paddling Paws with Black Claws
    ctx.fillStyle = isFlashing ? '#ffffff' : '#f8fafc';
    ctx.beginPath();
    ctx.ellipse(-r * 0.52 + paddle, r * 0.64, r * 0.26, r * 0.42, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(r * 0.56 - paddle, r * 0.64, r * 0.26, r * 0.42, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Black Polar Bear Nose & Eye
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 1.28, -r * 0.14, r * 0.11, 0, Math.PI * 2);
    ctx.arc(r * 0.94, -r * 0.24, r * 0.075, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20E-4. ARCTIC BELUGA WHITE WHALE (북극 벨루가 흰고래 - 둥글고 볼록한 흰 멜론 이마와 미소 짓는 입!)
  // ============================================================================
  if (species.id === 'beluga_whale') {
    ctx.save();
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 2.2;

    // Beluga Fluke Tail
    ctx.fillStyle = isFlashing ? '#ffffff' : '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(-r * 0.98, 0);
    ctx.lineTo(-r * 1.68, -r * 0.58 + wag);
    ctx.lineTo(-r * 1.35, 0);
    ctx.lineTo(-r * 1.68, r * 0.58 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pure Snow-White Beluga Body with Bulbous Melon Forehead
    const belugaGrad = ctx.createLinearGradient(0, -r * 0.6, 0, r * 0.6);
    belugaGrad.addColorStop(0, '#ffffff');
    belugaGrad.addColorStop(0.65, '#f0f9ff');
    belugaGrad.addColorStop(1, '#bae6fd');
    ctx.fillStyle = isFlashing ? '#ffffff' : belugaGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.22, r * 0.08);
    ctx.bezierCurveTo(r * 1.38, -r * 0.76, r * 0.45, -r * 0.72, -r * 1.05, -r * 0.14);
    ctx.lineTo(-r * 1.05, r * 0.14);
    ctx.bezierCurveTo(-r * 0.2, r * 0.62, r * 0.85, r * 0.56, r * 1.22, r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rounded Pectoral Flipper
    ctx.fillStyle = isFlashing ? '#ffffff' : '#e0f2fe';
    ctx.beginPath();
    ctx.ellipse(r * 0.22, r * 0.42, r * 0.26, r * 0.15, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Gentle Beluga Eye & Smile
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.78, -r * 0.06, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0369a1';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(r * 0.96, r * 0.08, r * 0.18, 0.15, Math.PI * 0.75);
    ctx.stroke();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20E-5. ANTARCTIC EMPEROR PENGUIN (남극 황제펭귄 - 턱시도 흑백 배, 황금빛 목 패치, 주황 부리 & 날개 유영!)
  // ============================================================================
  if (species.id === 'emperor_penguin') {
    ctx.save();
    const wingBeat = Math.sin(phaseOffset * 5.0) * (r * 0.36);
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;

    // Webbed Penguin Feet trailing behind
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.ellipse(-r * 0.98, r * 0.22, r * 0.22, r * 0.1, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hydrodynamic Torpedo Tuxedo Body
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.92, r * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Snow-White Tuxedo Belly
    if (!isFlashing) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(-r * 0.06, r * 0.18, r * 0.74, r * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iconic Golden-Yellow Emperor Penguin Ear/Neck Patch!
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(r * 0.48, -r * 0.02, r * 0.22, r * 0.16, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pointed Orange & Black Penguin Beak
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(r * 0.86, -r * 0.08);
    ctx.lineTo(r * 1.36, r * 0.02);
    ctx.lineTo(r * 0.86, r * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Flapping Penguin Flipper Wing
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e293b';
    ctx.beginPath();
    ctx.moveTo(r * 0.22, r * 0.08);
    ctx.quadraticCurveTo(0, r * 0.85 + wingBeat, -r * 0.32, r * 0.72 + wingBeat);
    ctx.lineTo(-r * 0.12, r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Eye
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.68, -r * 0.12, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.7, -r * 0.12, r * 0.04, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20E-6. HAWAII SPINNER DOLPHIN & SAILFISH (하와이 스피너 돌고래 & 돛새치)
  // ============================================================================
  if (species.id === 'spinner_dolphin' || species.id === 'miami_sailfish') {
    ctx.save();
    const isSailfish = species.id === 'miami_sailfish';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.3;

    // Lunate Tail Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : isSailfish ? '#1e3a8a' : '#0369a1';
    ctx.beginPath();
    ctx.moveTo(-r * 0.96, 0);
    ctx.lineTo(-r * 1.78, -r * 0.86 + wag);
    ctx.lineTo(-r * 1.36, 0);
    ctx.lineTo(-r * 1.78, r * 0.86 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (isSailfish) {
      // Towering Ribbed Cobalt-Magenta Sailfish Dorsal Sail Fin with Radial Rays & Dots!
      const sailGrad = ctx.createLinearGradient(0, -r * 1.68, 0, -r * 0.32);
      sailGrad.addColorStop(0, '#f43f5e');
      sailGrad.addColorStop(0.45, '#3b82f6');
      sailGrad.addColorStop(1, '#1d4ed8');
      ctx.fillStyle = isFlashing ? '#ffffff' : sailGrad;
      ctx.beginPath();
      ctx.moveTo(r * 0.62, -r * 0.34);
      ctx.bezierCurveTo(r * 0.38, -r * 1.75, -r * 0.35, -r * 1.68, -r * 0.78, -r * 1.24);
      ctx.lineTo(-r * 0.86, -r * 0.28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (!isFlashing) {
        ctx.strokeStyle = 'rgba(2, 6, 23, 0.55)';
        ctx.lineWidth = 1.3;
        for (let ray = -3; ray <= 3; ray++) {
          const rx = ray * r * 0.17;
          ctx.beginPath();
          ctx.moveTo(rx, -r * 0.34);
          ctx.lineTo(rx - r * 0.08, -r * (1.38 - Math.abs(ray) * 0.08));
          ctx.stroke();
        }
        // Trailing Ribbon Pelvic Fins
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(r * 0.28, r * 0.36);
        ctx.quadraticCurveTo(-r * 0.12, r * 0.92 + finFlutter * 0.3, -r * 0.52, r * 0.84);
        ctx.stroke();
      }

      // Long Spear Bill Rostrum
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#020617';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(r * 1.02, -r * 0.09);
      ctx.lineTo(r * 2.32, -r * 0.02);
      ctx.lineTo(r * 1.02, r * 0.06);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Curved Dolphin Dorsal Fin & Bottle Nose Rostrum
      ctx.fillStyle = isFlashing ? '#ffffff' : '#0284c7';
      ctx.beginPath();
      ctx.moveTo(r * 0.15, -r * 0.46);
      ctx.quadraticCurveTo(-r * 0.18, -r * 1.15, -r * 0.42, -r * 1.02);
      ctx.lineTo(-r * 0.25, -r * 0.44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(r * 1.24, r * 0.06, r * 0.34, r * 0.12, 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Streamlined Body
    const bodyGrad = ctx.createLinearGradient(0, -r * 0.52, 0, r * 0.52);
    bodyGrad.addColorStop(0, isSailfish ? '#1e3a8a' : '#0369a1');
    bodyGrad.addColorStop(0.55, '#38bdf8');
    bodyGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = isFlashing ? '#ffffff' : bodyGrad;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.12, r * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Vertical Cobalt-Gold Bars on Sailfish Flank
    if (isSailfish && !isFlashing) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
      ctx.lineWidth = 1.6;
      for (let b = -3; b <= 3; b++) {
        const bx = b * r * 0.22;
        ctx.beginPath();
        ctx.moveTo(bx, -r * 0.32);
        ctx.lineTo(bx, r * 0.22);
        ctx.stroke();
      }
    }

    // Eye
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 0.76, -r * 0.1, r * 0.09, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.78, -r * 0.1, r * 0.045, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20E-7. BROADBILL SWORDFISH (황새치 - 넓고 납작한 은백색 칼날 주둥이, 높은 초승달 제1등지느러미 & 은청색 몸통!)
  // ============================================================================
  if (species.id === 'swordfish') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.3;

    // Deep High-Aspect Lunate Caudal Tail Fin with Caudal Peduncle Keel
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e3a8a';
    ctx.beginPath();
    ctx.moveTo(-r * 1.02, 0);
    ctx.lineTo(-r * 1.88, -r * 0.96 + wag * 0.85);
    ctx.quadraticCurveTo(-r * 1.44, wag * 0.4, -r * 1.88, r * 0.96 + wag * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tall Falcate Crescent 1st Dorsal Fin (Distinct from Sailfish's wide sail!)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1d4ed8';
    ctx.beginPath();
    ctx.moveTo(r * 0.48, -r * 0.42);
    ctx.quadraticCurveTo(r * 0.24, -r * 1.46, -r * 0.08, -r * 1.38);
    ctx.quadraticCurveTo(r * 0.06, -r * 0.78, r * 0.02, -r * 0.44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Long Rigid Scythe Pectoral Fin & Anal Fin
    ctx.beginPath();
    ctx.moveTo(r * 0.42, r * 0.28);
    ctx.quadraticCurveTo(r * 0.12, r * 1.12 + finFlutter * 0.25, -r * 0.18, r * 0.98);
    ctx.lineTo(r * 0.12, r * 0.28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Broad Flattened Metallic Silver-Cobalt Sword Bill (황새치 특유의 넓고 긴 양날 검 주둥이!)
    const swordGrad = ctx.createLinearGradient(r * 0.95, 0, r * 2.48, 0);
    swordGrad.addColorStop(0, '#1e40af');
    swordGrad.addColorStop(0.5, '#94a3b8');
    swordGrad.addColorStop(1, '#f8fafc');
    ctx.fillStyle = isFlashing ? '#ffffff' : swordGrad;
    ctx.beginPath();
    ctx.moveTo(r * 0.96, -r * 0.14);
    ctx.lineTo(r * 2.46, -r * 0.02);
    ctx.lineTo(r * 0.96, r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Muscular Cylindrical Pelagic Body
    const swBodyGrad = ctx.createLinearGradient(0, -r * 0.56, 0, r * 0.56);
    swBodyGrad.addColorStop(0, '#0f172a');
    swBodyGrad.addColorStop(0.42, '#1e40af');
    swBodyGrad.addColorStop(0.62, '#93c5fd');
    swBodyGrad.addColorStop(1, '#f8fafc');
    ctx.fillStyle = isFlashing ? '#ffffff' : swBodyGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.18, -r * 0.02);
    ctx.bezierCurveTo(r * 0.72, -r * 0.62, -r * 0.28, -r * 0.58, -r * 1.08, -r * 0.1);
    ctx.lineTo(-r * 1.08, r * 0.1);
    ctx.bezierCurveTo(-r * 0.28, r * 0.58, r * 0.72, r * 0.6, r * 1.18, -r * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Large Deep-Vision Swordfish Eye
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.arc(r * 0.76, -r * 0.1, r * 0.13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.78, -r * 0.1, r * 0.065, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20E-8. ABYSSAL GIANT SPERM WHALE (향유고래 - 거대한 사각형 향유 두부(머리), 주름진 피부, 이빨 달린 좁은 아랫턱 & 대왕오징어 흉터!)
  // ============================================================================
  if (species.id === 'sperm_whale') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.6;

    // Broad Triangular Notched Sperm Whale Fluke Tail
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-r * 1.05, 0);
    ctx.lineTo(-r * 1.82, -r * 0.68 + wag);
    ctx.lineTo(-r * 1.44, 0);
    ctx.lineTo(-r * 1.82, r * 0.68 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Underslung Narrow Toothed Lower Jaw with White Conical Teeth (향유고래 특유의 좁고 긴 이빨 아랫턱!)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#cbd5e1';
    ctx.beginPath();
    ctx.moveTo(r * 0.18, r * 0.22);
    ctx.lineTo(r * 1.16, r * 0.28);
    ctx.lineTo(r * 1.12, r * 0.42);
    ctx.lineTo(r * 0.12, r * 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (!isFlashing) {
      ctx.fillStyle = '#ffffff';
      for (let t = 0; t < 7; t++) {
        const tx = r * (0.28 + t * 0.12);
        ctx.beginPath();
        ctx.moveTo(tx, r * 0.26);
        ctx.lineTo(tx + 2.5, r * 0.15);
        ctx.lineTo(tx + 5, r * 0.27);
        ctx.fill();
      }
    }

    // Colossal Blocky Rectangular Spermaceti Organ Head & Wrinkled Slate-Indigo Trunk!
    const spermGrad = ctx.createLinearGradient(0, -r * 0.68, 0, r * 0.56);
    spermGrad.addColorStop(0, '#1e293b');
    spermGrad.addColorStop(0.55, '#334155');
    spermGrad.addColorStop(0.85, '#475569');
    spermGrad.addColorStop(1, '#94a3b8');
    ctx.fillStyle = isFlashing ? '#ffffff' : spermGrad;
    ctx.beginPath();
    // Square/blunt vertical forehead nose of the Sperm Whale
    ctx.moveTo(r * 1.38, -r * 0.52);
    ctx.lineTo(r * 1.42, r * 0.14);
    ctx.lineTo(r * 0.22, r * 0.22);
    ctx.bezierCurveTo(-r * 0.15, r * 0.46, -r * 0.68, r * 0.34, -r * 1.12, r * 0.12);
    ctx.lineTo(-r * 1.12, -r * 0.12);
    // Low dorsal hump & crenulated ridge knuckles
    ctx.bezierCurveTo(-r * 0.55, -r * 0.48, r * 0.35, -r * 0.64, r * 1.38, -r * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Characteristic Wrinkled Skin Creases & Giant Squid Sucker Battle Scars on the Head
    if (!isFlashing) {
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = 1.6;
      for (let w = -2; w <= 1; w++) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.55, w * r * 0.12);
        ctx.lineTo(r * 0.35, w * r * 0.12);
        ctx.stroke();
      }
      // Circular Giant Squid Sucker Scars on Spermaceti Nose
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(r * 1.05, -r * 0.24, 4.5, 0, Math.PI * 2);
      ctx.arc(r * 1.18, -r * 0.12, 3.8, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Paddle Flipper & Deep-Sea Eye
    ctx.fillStyle = isFlashing ? '#ffffff' : '#334155';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(r * 0.08, r * 0.38, r * 0.26, r * 0.14, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 0.42, r * 0.02, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.43, r * 0.02, r * 0.04, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20E-9. KOREAN / PACIFIC GRAY WHALE (귀신고래 - 회갈색 몸통 위 흰색·황토색 따개비 군락 반점, 아치형 수염 입 & 등 능선 혹!)
  // ============================================================================
  if (species.id === 'gray_whale') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;

    // Barnacle-Edged Cetacean Fluke Tail
    ctx.fillStyle = isFlashing ? '#ffffff' : '#475569';
    ctx.beginPath();
    ctx.moveTo(-r * 1.02, 0);
    ctx.lineTo(-r * 1.76, -r * 0.64 + wag);
    ctx.lineTo(-r * 1.38, 0);
    ctx.lineTo(-r * 1.76, r * 0.64 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Mottled Slate-Gray Body with Dorsal Knuckle Ridge (귀신고래는 등지느러미 대신 6~8개의 등 능선 혹이 특징!)
    const grayGrad = ctx.createLinearGradient(0, -r * 0.58, 0, r * 0.58);
    grayGrad.addColorStop(0, '#334155');
    grayGrad.addColorStop(0.55, '#64748b');
    grayGrad.addColorStop(1, '#cbd5e1');
    ctx.fillStyle = isFlashing ? '#ffffff' : grayGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.32, r * 0.08);
    ctx.bezierCurveTo(r * 0.95, -r * 0.58, -r * 0.15, -r * 0.62, -r * 1.08, -r * 0.12);
    ctx.lineTo(-r * 1.08, r * 0.12);
    ctx.bezierCurveTo(-r * 0.2, r * 0.62, r * 0.85, r * 0.58, r * 1.32, r * 0.08);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Dorsal Knuckles along Tail Stock + Iconic White & Ochre Barnacle Patches (귀신고래 특유의 따개비 반점!)
    if (!isFlashing) {
      ctx.fillStyle = '#334155';
      for (let k = 0; k < 5; k++) {
        ctx.beginPath();
        ctx.arc(-r * (0.28 + k * 0.14), -r * (0.44 - k * 0.06), 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      // White & Golden Barnacle Encrustations on Head, Back, and Flanks
      const barnacles: Array<[number, number, number, string]> = [
        [0.92, -0.18, 4.2, '#f8fafc'],
        [0.74, -0.28, 3.5, '#fef08a'],
        [0.52, -0.12, 4.0, '#e2e8f0'],
        [0.18, -0.26, 3.8, '#f8fafc'],
        [-0.18, -0.18, 3.4, '#fde68a'],
        [-0.48, -0.08, 3.6, '#f1f5f9'],
        [0.64, 0.16, 3.2, '#fef08a'],
      ];
      for (const [bx, by, br, col] of barnacles) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(r * bx, r * by, br, 0, Math.PI * 2);
        ctx.fill();
      }

      // Arched Baleen Mouth Line
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(r * 1.3, r * 0.08);
      ctx.quadraticCurveTo(r * 0.85, -r * 0.06, r * 0.48, r * 0.14);
      ctx.stroke();
    }

    // Flipper & Eye
    ctx.fillStyle = isFlashing ? '#ffffff' : '#475569';
    ctx.beginPath();
    ctx.ellipse(r * 0.18, r * 0.42, r * 0.28, r * 0.15, 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.62, -r * 0.04, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.64, -r * 0.04, r * 0.04, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20E-10. ARCTIC BOWHEAD WHALE (북극해고래 - 유빙을 깨는 거대한 활 모양 아치형 두개골, 등지느러미 없는 흑남색 몸통 & 하얀 아랫턱 목걸이 반점!)
  // ============================================================================
  if (species.id === 'bowhead_whale') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.5;

    // Broad Arctic Fluke Tail with White Tips
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-r * 1.04, 0);
    ctx.lineTo(-r * 1.82, -r * 0.68 + wag);
    ctx.lineTo(-r * 1.42, 0);
    ctx.lineTo(-r * 1.82, r * 0.68 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Massive Stocky Midnight-Navy Body with High-Arched Bowhead Skull (No dorsal fin!)
    const bowGrad = ctx.createLinearGradient(0, -r * 0.66, 0, r * 0.66);
    bowGrad.addColorStop(0, '#020617');
    bowGrad.addColorStop(0.6, '#0f172a');
    bowGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = isFlashing ? '#ffffff' : bowGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.34, r * 0.12);
    // High-arched bow-shaped skull dome at the front + smooth dorsal back
    ctx.bezierCurveTo(r * 1.22, -r * 0.78, r * 0.35, -r * 0.68, -r * 1.08, -r * 0.14);
    ctx.lineTo(-r * 1.08, r * 0.14);
    ctx.bezierCurveTo(-r * 0.25, r * 0.72, r * 0.92, r * 0.68, r * 1.34, r * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Iconic Snow-White Lower Chin Patch with Black Necklace Spots & High-Arched Bow Mouth Line!
    if (!isFlashing) {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(r * 1.32, r * 0.12);
      ctx.quadraticCurveTo(r * 0.92, -r * 0.34, r * 0.45, r * 0.18);
      ctx.quadraticCurveTo(r * 0.88, r * 0.56, r * 1.32, r * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Black 'Necklace' Spots on White Chin Patch
      ctx.fillStyle = '#0f172a';
      for (let s = 0; s < 4; s++) {
        ctx.beginPath();
        ctx.arc(r * (0.68 + s * 0.12), r * (0.14 + (s % 2) * 0.05), 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Rounded Pectoral Flipper & Eye
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e293b';
    ctx.beginPath();
    ctx.ellipse(r * 0.12, r * 0.44, r * 0.28, r * 0.16, 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.arc(r * 0.48, r * 0.08, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.5, r * 0.08, r * 0.04, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20E-11. ANTARCTIC BLUE WHALE & PACIFIC MINKE WHALE (대왕고래/흰긴수염고래 & 밍크고래 - 주름 배 & 흰색 미튼 밴드 지느러미!)
  // ============================================================================
  if (species.id === 'blue_whale' || species.id === 'minke_whale') {
    ctx.save();
    const isBlue = species.id === 'blue_whale';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;

    // Broad Cetacean Fluke Tail
    ctx.fillStyle = isFlashing ? '#ffffff' : isBlue ? '#1e40af' : '#1e293b';
    ctx.beginPath();
    ctx.moveTo(-r * 1.06, 0);
    ctx.lineTo(-r * 1.84, -r * 0.66 + wag);
    ctx.lineTo(-r * 1.44, 0);
    ctx.lineTo(-r * 1.84, r * 0.66 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rear-Set Falcate Balaenoptera Dorsal Fin
    ctx.beginPath();
    ctx.moveTo(-r * 0.42, -r * 0.36);
    ctx.quadraticCurveTo(-r * 0.68, -r * (isBlue ? 0.72 : 0.92), -r * 0.84, -r * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Streamlined Rorqual Whale Body with Pleated Ventral Throat Grooves
    const rorqGrad = ctx.createLinearGradient(0, -r * 0.54, 0, r * 0.54);
    rorqGrad.addColorStop(0, isBlue ? '#1e3a8a' : '#0f172a');
    rorqGrad.addColorStop(0.52, isBlue ? '#2563eb' : '#334155');
    rorqGrad.addColorStop(0.68, isBlue ? '#bfdbfe' : '#e2e8f0');
    rorqGrad.addColorStop(1, '#ffffff');
    ctx.fillStyle = isFlashing ? '#ffffff' : rorqGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.38, r * 0.02);
    ctx.bezierCurveTo(r * 0.85, -r * 0.54, -r * 0.35, -r * 0.5, -r * 1.12, -r * 0.12);
    ctx.lineTo(-r * 1.12, r * 0.12);
    ctx.bezierCurveTo(-r * 0.35, r * 0.54, r * 0.85, r * 0.58, r * 1.38, r * 0.02);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pleated Ventral Throat Grooves (수염고래 특유의 턱밑~배 주름!) & Mottled Blue Whale Spots
    if (!isFlashing) {
      ctx.strokeStyle = isBlue ? '#1d4ed8' : '#475569';
      ctx.lineWidth = 1.4;
      for (let g = 0; g < 4; g++) {
        const gy = r * (0.14 + g * 0.08);
        ctx.beginPath();
        ctx.moveTo(r * 1.16, gy - r * 0.05);
        ctx.quadraticCurveTo(r * 0.55, gy + r * 0.08, r * 0.05, gy);
        ctx.stroke();
      }
      if (isBlue) {
        ctx.fillStyle = 'rgba(147, 197, 253, 0.55)';
        for (let m = -3; m <= 2; m++) {
          ctx.beginPath();
          ctx.ellipse(m * r * 0.24, -r * 0.16 + (m % 2) * 3, 4.5, 2.2, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Pectoral Flipper (Minke Whale has an iconic bright white 'Mitten Band' across the flipper!)
    ctx.fillStyle = isFlashing ? '#ffffff' : isBlue ? '#2563eb' : '#1e293b';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(r * 0.22, r * 0.42, r * 0.34, r * 0.13, 0.42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (!isBlue && !isFlashing) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(r * 0.22, r * 0.42, r * 0.14, r * 0.12, 0.42, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eye
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.78, -r * 0.04, r * 0.075, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.8, -r * 0.04, r * 0.04, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20E-12. PACIFIC BLUEFIN TUNA, OCEAN SUNFISH (MOLA MOLA), GIANT OARFISH, NAPOLEON WRASSE & FLYING FISH
  // (참다랑어 · 개복치 · 산갈치 · 나폴레옹피쉬 · 날치)
  // ============================================================================
  if (species.id === 'bluefin_tuna') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.3;

    // Lunate Tail Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-r * 1.06, 0);
    ctx.lineTo(-r * 1.76, -r * 0.86 + wag * 0.8);
    ctx.quadraticCurveTo(-r * 1.38, wag * 0.4, -r * 1.76, r * 0.86 + wag * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 1st & 2nd Dorsal + Anal Fins
    ctx.fillStyle = isFlashing ? '#ffffff' : '#1e293b';
    ctx.beginPath();
    ctx.moveTo(r * 0.36, -r * 0.56);
    ctx.lineTo(r * 0.08, -r * 0.98);
    ctx.lineTo(-r * 0.18, -r * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isFlashing ? '#ffffff' : '#facc15';
    for (let fl = 0; fl < 4; fl++) {
      const fx = -r * (0.52 + fl * 0.13);
      const fy = r * (0.4 - fl * 0.06);
      ctx.beginPath();
      ctx.arc(fx, -fy - 2.5, 2.5, 0, Math.PI * 2);
      ctx.arc(fx, fy + 2.5, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Thick Metallic Navy-Silver Torpedo Body
    const bfGrad = ctx.createLinearGradient(0, -r * 0.68, 0, r * 0.68);
    bfGrad.addColorStop(0, '#020617');
    bfGrad.addColorStop(0.45, '#1e3a8a');
    bfGrad.addColorStop(0.6, '#94a3b8');
    bfGrad.addColorStop(1, '#f8fafc');
    ctx.fillStyle = isFlashing ? '#ffffff' : bfGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.32, 0);
    ctx.bezierCurveTo(r * 0.86, -r * 0.78, -r * 0.25, -r * 0.74, -r * 1.1, -r * 0.11);
    ctx.lineTo(-r * 1.1, r * 0.11);
    ctx.bezierCurveTo(-r * 0.25, r * 0.74, r * 0.86, r * 0.78, r * 1.32, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 0.78, -r * 0.12, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.8, -r * 0.12, r * 0.06, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  if (species.id === 'sunfish_mola') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;
    const molaSway = Math.sin(phaseOffset * 3.0) * (r * 0.24);

    // Towering Symmetric Vertical Dorsal & Ventral Clavus Fins (개복치 특유의 위아래로 우뚝 솟은 지느러미!)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#64748b';
    ctx.beginPath();
    ctx.moveTo(-r * 0.12, -r * 0.78);
    ctx.quadraticCurveTo(-r * 0.42 + molaSway, -r * 1.78, -r * 0.62 + molaSway, -r * 1.66);
    ctx.lineTo(-r * 0.66, -r * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r * 0.12, r * 0.78);
    ctx.quadraticCurveTo(-r * 0.42 - molaSway, r * 1.78, -r * 0.62 - molaSway, r * 1.66);
    ctx.lineTo(-r * 0.66, r * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Truncated Discoid Mola Body with Scalloped Rear Clavus Rudder
    const molaGrad = ctx.createRadialGradient(r * 0.1, -r * 0.1, r * 0.1, 0, 0, r * 1.1);
    molaGrad.addColorStop(0, '#f1f5f9');
    molaGrad.addColorStop(0.6, '#94a3b8');
    molaGrad.addColorStop(1, '#475569');
    ctx.fillStyle = isFlashing ? '#ffffff' : molaGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.88, r * 0.94, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Scalloped Clavus Rim at Back + Cute Puckered Mouth & Round Eye
    if (!isFlashing) {
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.arc(-r * 0.56, 0, r * 0.42, Math.PI * 0.65, Math.PI * 1.35);
      ctx.stroke();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.42, -r * 0.18, r * 0.16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.46, -r * 0.18, r * 0.08, 0, Math.PI * 2);
    ctx.fill();

    // Cute Open O-Mouth
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.ellipse(r * 0.86, r * 0.06, r * 0.08, r * 0.13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
    return;
  }

  if (species.id === 'giant_oarfish') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;
    const wave1 = Math.sin(phaseOffset * 3.5) * (r * 0.25);
    const wave2 = Math.cos(phaseOffset * 3.5) * (r * 0.32);

    // Continuous Crimson Dorsal Fin Ribbon & Royal Crown Crest (산갈치 특유의 붉은 닭벼슬 왕관 지느러미!)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#ef4444';
    ctx.beginPath();
    ctx.moveTo(r * 1.18, -r * 0.28);
    ctx.lineTo(r * 1.38, -r * 0.96);
    ctx.lineTo(r * 0.96, -r * 1.05);
    ctx.lineTo(r * 0.62, -r * 0.52);
    ctx.quadraticCurveTo(0, -r * 0.48 + wave1, -r * 1.75, -r * 0.22 + wave2);
    ctx.lineTo(-r * 1.75, 0 + wave2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Long Undulating Silver Serpent Ribbon Body
    const oarGrad = ctx.createLinearGradient(-r * 1.8, 0, r * 1.2, 0);
    oarGrad.addColorStop(0, '#94a3b8');
    oarGrad.addColorStop(0.5, '#f8fafc');
    oarGrad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = isFlashing ? '#ffffff' : oarGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.26, 0);
    ctx.quadraticCurveTo(r * 0.2, -r * 0.34 + wave1, -r * 1.82, -r * 0.08 + wave2);
    ctx.lineTo(-r * 1.82, r * 0.14 + wave2);
    ctx.quadraticCurveTo(r * 0.2, r * 0.34 + wave1, r * 1.26, r * 0.18);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Long Red Pelvic Oar Filaments
    if (!isFlashing) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(r * 0.78, r * 0.22);
      ctx.quadraticCurveTo(r * 0.42, r * 0.95, 0, r * 1.12);
      ctx.stroke();
    }

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 0.96, -r * 0.04, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.98, -r * 0.04, r * 0.06, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  if (species.id === 'napoleon_wrasse' || species.id === 'flying_fish') {
    ctx.save();
    const isNapoleon = species.id === 'napoleon_wrasse';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;

    // Caudal Tail Fin
    ctx.fillStyle = isFlashing ? '#ffffff' : isNapoleon ? '#0d9488' : '#0284c7';
    ctx.beginPath();
    ctx.moveTo(-r * 0.88, -r * 0.16);
    ctx.lineTo(-r * 1.56, -r * 0.62 + wag * 0.7);
    ctx.lineTo(-r * 1.42, wag * 0.6);
    ctx.lineTo(-r * 1.58, r * (isNapoleon ? 0.62 : 0.82) + wag * 0.7);
    ctx.lineTo(-r * 0.88, r * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Body
    const wrGrad = ctx.createLinearGradient(0, -r * 0.65, 0, r * 0.65);
    wrGrad.addColorStop(0, isNapoleon ? '#0f766e' : '#0369a1');
    wrGrad.addColorStop(0.55, isNapoleon ? '#2dd4bf' : '#38bdf8');
    wrGrad.addColorStop(1, isNapoleon ? '#99f6e4' : '#ffffff');
    ctx.fillStyle = isFlashing ? '#ffffff' : wrGrad;
    ctx.beginPath();
    if (isNapoleon) {
      // Prominent Napoleon Forehead Hump & Thick Lips!
      ctx.moveTo(r * 1.24, r * 0.08);
      ctx.quadraticCurveTo(r * 1.18, -r * 0.88, r * 0.42, -r * 0.76);
      ctx.quadraticCurveTo(-r * 0.35, -r * 0.68, -r * 0.92, -r * 0.24);
      ctx.lineTo(-r * 0.92, r * 0.24);
      ctx.quadraticCurveTo(-r * 0.2, r * 0.72, r * 1.24, r * 0.08);
    } else {
      ctx.ellipse(0, 0, r * 1.08, r * 0.42, 0, 0, Math.PI * 2);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Huge Translucent Gliding Wing Pectoral Fins for Flying Fish (날치 특유의 잠자리 날개 지느러미!)
    if (!isNapoleon) {
      ctx.fillStyle = isFlashing ? '#ffffff' : 'rgba(125, 211, 252, 0.82)';
      ctx.beginPath();
      ctx.moveTo(r * 0.36, -r * 0.12);
      ctx.quadraticCurveTo(-r * 0.18, -r * 1.42 + finFlutter * 0.4, -r * 0.92, -r * 1.12 + finFlutter * 0.4);
      ctx.lineTo(-r * 0.24, -r * 0.08);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(r * 0.32, r * 0.14);
      ctx.quadraticCurveTo(-r * 0.18, r * 1.28 - finFlutter * 0.4, -r * 0.86, r * 0.98 - finFlutter * 0.4);
      ctx.lineTo(-r * 0.22, r * 0.12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (!isFlashing) {
      // Napoleon Wrasse Thick Lips & Emerald Scale Markings
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.ellipse(r * 1.18, r * 0.08, r * 0.14, r * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 0.72, -r * (isNapoleon ? 0.22 : 0.08), r * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.74, -r * (isNapoleon ? 0.22 : 0.08), r * 0.07, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20F. GIANT RED KING CRAB (심해 붉은대게 - 가시 돋친 갑각, 6개 다리 & 거대 집게발)
  // ============================================================================
  if (species.id === 'red_king_crab') {
    ctx.save();
    ctx.fillStyle = isFlashing ? '#ffffff' : '#dc2626';
    ctx.strokeStyle = '#450a0a';
    ctx.lineWidth = 2.2;

    // Jointed walking legs
    for (let side = -1; side <= 1; side += 2) {
      for (let l = -1; l <= 1; l++) {
        const legSwing = Math.sin(phaseOffset * 3.2 + l) * r * 0.12;
        ctx.beginPath();
        ctx.moveTo(l * r * 0.35, side * r * 0.38);
        ctx.lineTo(l * r * 0.58 + legSwing, side * r * 0.98);
        ctx.lineTo(l * r * 0.42 + legSwing, side * r * 1.28);
        ctx.lineWidth = 3.6;
        ctx.strokeStyle = isFlashing ? '#ffffff' : '#b91c1c';
        ctx.stroke();
      }
    }

    // Spiny hexagonal carapace
    ctx.lineWidth = 2.2;
    ctx.strokeStyle = '#450a0a';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.76, r * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Heavy front pincer claws
    const pinch = Math.abs(Math.sin(phaseOffset * 2.5)) * 0.22;
    for (let side = -1; side <= 1; side += 2) {
      ctx.beginPath();
      ctx.ellipse(r * 0.85, side * r * 0.44, r * 0.36, r * 0.18, side * (0.3 - pinch), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Stalked eyes
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.72, -r * 0.22, r * 0.08, 0, Math.PI * 2);
    ctx.arc(r * 0.72, r * 0.22, r * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // ============================================================================
  // 20G. SOUTH AFRICA SAVANNA LAND ANIMALS (사자 · 코끼리 · 얼룩말 · 기린 · 코뿔소 · 치타)
  // ============================================================================
  if (
    species.id === 'african_lion' ||
    species.id === 'african_elephant' ||
    species.id === 'savanna_zebra' ||
    species.id === 'reticulated_giraffe' ||
    species.id === 'white_rhino' ||
    species.id === 'spotted_cheetah'
  ) {
    ctx.save();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    const gallop = Math.sin(phaseOffset * 3.6) * (r * 0.22);

    // 4 Articulated Galloping Legs
    const legColor = isFlashing
      ? '#ffffff'
      : species.id === 'african_elephant' || species.id === 'white_rhino'
      ? '#475569'
      : species.id === 'savanna_zebra'
      ? '#f8fafc'
      : '#d97706';
    ctx.fillStyle = legColor;
    const legOffsets = [
      { lx: -r * 0.56, swing: gallop },
      { lx: -r * 0.28, swing: -gallop * 0.75 },
      { lx: r * 0.26, swing: -gallop },
      { lx: r * 0.52, swing: gallop * 0.75 },
    ];
    const legH = species.id === 'reticulated_giraffe' ? r * 0.85 : r * 0.56;
    for (const lg of legOffsets) {
      ctx.beginPath();
      ctx.roundRect(lg.lx + lg.swing * 0.45, r * 0.2, r * 0.19, legH, 4);
      ctx.fill();
      ctx.stroke();
    }

    // Swishing Tail
    ctx.strokeStyle = isFlashing ? '#ffffff' : species.secondaryColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-r * 0.82, -r * 0.08);
    ctx.quadraticCurveTo(-r * 1.24, -r * 0.22 + wag * 0.5, -r * 1.38, r * 0.16 + wag * 0.7);
    ctx.stroke();

    // Torso Body
    ctx.fillStyle = isFlashing ? '#ffffff' : species.primaryColor;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      species.id === 'african_elephant' ? r * 0.96 : r * 0.84,
      species.id === 'african_elephant' || species.id === 'white_rhino' ? r * 0.62 : r * 0.46,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
    ctx.stroke();

    // Species-specific markings & anatomy
    if (species.id === 'savanna_zebra' && !isFlashing) {
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3.2;
      for (let s = -3; s <= 3; s++) {
        ctx.beginPath();
        ctx.moveTo(s * r * 0.19, -r * 0.42);
        ctx.lineTo(s * r * 0.16 - 3, r * 0.4);
        ctx.stroke();
      }
    } else if ((species.id === 'spotted_cheetah' || species.id === 'reticulated_giraffe') && !isFlashing) {
      ctx.fillStyle = species.secondaryColor;
      const spots = [
        [-0.45, -0.15],
        [-0.18, 0.12],
        [0.08, -0.18],
        [0.32, 0.1],
        [-0.3, 0.18],
        [0.18, -0.05],
      ];
      for (const [sx, sy] of spots) {
        ctx.beginPath();
        ctx.arc(sx * r, sy * r, species.id === 'reticulated_giraffe' ? r * 0.12 : r * 0.07, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Neck & Head per species
    if (species.id === 'african_lion') {
      // Majestic Dark-Brown Royal Mane
      ctx.fillStyle = isFlashing ? '#ffffff' : '#78350f';
      ctx.beginPath();
      ctx.arc(r * 0.72, -r * 0.18, r * 0.54, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Golden Lion Face & Ears
      ctx.fillStyle = isFlashing ? '#ffffff' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(r * 0.84, -r * 0.18, r * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Roaring Fangs
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(r * 1.02, -r * 0.08, 4, 6);
    } else if (species.id === 'african_elephant') {
      // Flapping Giant Ear
      ctx.fillStyle = isFlashing ? '#ffffff' : '#475569';
      ctx.beginPath();
      ctx.ellipse(r * 0.46, -r * 0.16, r * 0.36, r * 0.48, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Head & Curling Trunk
      ctx.fillStyle = isFlashing ? '#ffffff' : '#64748b';
      ctx.beginPath();
      ctx.arc(r * 0.84, -r * 0.14, r * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 7;
      ctx.strokeStyle = isFlashing ? '#ffffff' : '#64748b';
      ctx.beginPath();
      ctx.moveTo(r * 1.12, -r * 0.06);
      ctx.quadraticCurveTo(r * 1.48, r * 0.18 + wag * 0.3, r * 1.36, -r * 0.25 + wag * 0.4);
      ctx.stroke();
      // Curved White Ivory Tusk
      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(r * 0.96, r * 0.05);
      ctx.quadraticCurveTo(r * 1.32, r * 0.18, r * 1.46, -r * 0.08);
      ctx.stroke();
    } else if (species.id === 'reticulated_giraffe') {
      // Tall Spotted Giraffe Neck & Head
      ctx.fillStyle = isFlashing ? '#ffffff' : '#f59e0b';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(r * 0.44, -r * 0.22);
      ctx.lineTo(r * 0.88, -r * 1.24);
      ctx.lineTo(r * 1.08, -r * 1.16);
      ctx.lineTo(r * 0.72, -r * 0.05);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(r * 1.06, -r * 1.22, r * 0.24, r * 0.15, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (species.id === 'white_rhino') {
      // Heavy Armored Rhino Head & Twin Nasal Horns
      ctx.fillStyle = isFlashing ? '#ffffff' : '#64748b';
      ctx.beginPath();
      ctx.ellipse(r * 0.88, -r * 0.04, r * 0.38, r * 0.28, 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(r * 1.12, -r * 0.12);
      ctx.lineTo(r * 1.44, -r * 0.52);
      ctx.lineTo(r * 1.26, -r * 0.04);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      // Zebra / Cheetah Head
      ctx.fillStyle = isFlashing ? '#ffffff' : species.primaryColor;
      ctx.beginPath();
      ctx.ellipse(r * 0.86, -r * 0.28, r * 0.28, r * 0.22, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Eye
    const eyeX = species.id === 'reticulated_giraffe' ? r * 1.08 : r * 0.94;
    const eyeY = species.id === 'reticulated_giraffe' ? -r * 1.24 : -r * 0.24;
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(eyeX, eyeY, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(eyeX + 1.2, eyeY, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20H. NORTH AFRICA SAHARA DESERT ANIMALS (낙타 · 사막여우 · 대왕전갈 · 이집트코브라 · 오릭스 · 타조)
  // ============================================================================
  if (
    species.id === 'dromedary_camel' ||
    species.id === 'fennec_fox' ||
    species.id === 'emperor_scorpion' ||
    species.id === 'egyptian_cobra' ||
    species.id === 'scimitar_oryx' ||
    species.id === 'desert_ostrich'
  ) {
    ctx.save();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    const stride = Math.sin(phaseOffset * 3.8) * (r * 0.2);

    if (species.id === 'egyptian_cobra') {
      // Flared Pharaoh Hood & Undulating Serpent Body
      ctx.fillStyle = isFlashing ? '#ffffff' : '#d97706';
      ctx.beginPath();
      ctx.ellipse(r * 0.56, -r * 0.18, r * 0.42, r * 0.56, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = isFlashing ? '#ffffff' : '#b45309';
      ctx.lineWidth = r * 0.34;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(r * 0.55, 0);
      ctx.bezierCurveTo(0, r * 0.55 + wag, -r * 0.55, -r * 0.45 - wag, -r * 1.15, r * 0.2 + wag);
      ctx.stroke();
      // Forked Red Tongue & Golden Eye
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(r * 0.92, -r * 0.18);
      ctx.lineTo(r * 1.24, -r * 0.24);
      ctx.moveTo(r * 1.12, -r * 0.21);
      ctx.lineTo(r * 1.24, -r * 0.12);
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(r * 0.72, -r * 0.26, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (species.id === 'emperor_scorpion') {
      // Armored Scorpion Carapace, Twin Pincers & Curving Venomous Stinger Tail
      ctx.fillStyle = isFlashing ? '#ffffff' : '#78350f';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.08, r * 0.72, r * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Arched Segmented Stinger Tail over Back
      ctx.strokeStyle = isFlashing ? '#ffffff' : '#b45309';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-r * 0.65, 0);
      ctx.quadraticCurveTo(-r * 1.18, -r * 0.92, -r * 0.2, -r * 0.96 + wag * 0.3);
      ctx.stroke();
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(-r * 0.14, -r * 0.96 + wag * 0.3, 5.5, 0, Math.PI * 2);
      ctx.fill();
      // Front Pincer Claws
      ctx.fillStyle = isFlashing ? '#ffffff' : '#92400e';
      ctx.beginPath();
      ctx.ellipse(r * 0.88, -r * 0.32, r * 0.34, r * 0.16, -0.25, 0, Math.PI * 2);
      ctx.ellipse(r * 0.88, r * 0.32, r * 0.34, r * 0.16, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      return;
    }

    // Legs for Camel, Fennec Fox, Oryx, Ostrich
    ctx.fillStyle = isFlashing ? '#ffffff' : species.secondaryColor;
    const numLegs = species.id === 'desert_ostrich' ? 2 : 4;
    for (let l = 0; l < numLegs; l++) {
      const lx = numLegs === 2 ? (l === 0 ? -r * 0.12 : r * 0.16) : -r * 0.52 + l * r * 0.34;
      const swing = (l % 2 === 0 ? 1 : -1) * stride;
      ctx.beginPath();
      ctx.roundRect(lx + swing * 0.5, r * 0.18, r * 0.16, r * 0.62, 3);
      ctx.fill();
      ctx.stroke();
    }

    // Body
    ctx.fillStyle = isFlashing ? '#ffffff' : species.primaryColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.82, r * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (species.id === 'dromedary_camel') {
      // Prominent Sahara Dromedary Back Hump & Red Carpet Saddle
      ctx.beginPath();
      ctx.arc(-r * 0.08, -r * 0.46, r * 0.38, Math.PI, 0);
      ctx.fill();
      ctx.stroke();
      // Curved Camel Neck & Head
      ctx.beginPath();
      ctx.moveTo(r * 0.55, -r * 0.1);
      ctx.quadraticCurveTo(r * 0.96, -r * 0.05, r * 0.94, -r * 0.72);
      ctx.lineWidth = r * 0.26;
      ctx.strokeStyle = isFlashing ? '#ffffff' : species.primaryColor;
      ctx.stroke();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(r * 1.05, -r * 0.76, r * 0.26, r * 0.16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (species.id === 'fennec_fox') {
      // Huge Iconic Fennec Fox Desert Ears & Fluffy Tail
      ctx.fillStyle = isFlashing ? '#ffffff' : '#fde68a';
      ctx.beginPath();
      ctx.ellipse(-r * 0.96, -r * 0.08 + wag * 0.3, r * 0.42, r * 0.2, -0.2, 0, Math.PI * 2);
      ctx.arc(r * 0.72, -r * 0.18, r * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Giant Ears
      ctx.fillStyle = isFlashing ? '#ffffff' : '#f59e0b';
      ctx.beginPath();
      ctx.ellipse(r * 0.62, -r * 0.68, r * 0.16, r * 0.42, -0.25, 0, Math.PI * 2);
      ctx.ellipse(r * 0.84, -r * 0.66, r * 0.16, r * 0.42, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (species.id === 'scimitar_oryx') {
      // Long Curved Scimitar Horns
      ctx.beginPath();
      ctx.ellipse(r * 0.82, -r * 0.26, r * 0.28, r * 0.2, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(r * 0.76, -r * 0.4);
      ctx.quadraticCurveTo(r * 0.2, -r * 1.12, -r * 0.45, -r * 0.78);
      ctx.stroke();
    } else if (species.id === 'desert_ostrich') {
      // Long Pink Neck & Beak
      ctx.fillStyle = '#fb7185';
      ctx.fillRect(r * 0.56, -r * 0.88, r * 0.16, r * 0.78);
      ctx.beginPath();
      ctx.arc(r * 0.68, -r * 0.92, r * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20I. SPACE BASE AVIAN BIRDS & MARTIAN ALIEN (검독수리 · 송골매 · 홍학 · 알바트로스 · 펠리컨 · 콘도르 · 화성 외계인)
  // ============================================================================
  if (
    species.id === 'golden_eagle' ||
    species.id === 'peregrine_falcon' ||
    species.id === 'greater_flamingo' ||
    species.id === 'wandering_albatross' ||
    species.id === 'pelican_sky' ||
    species.id === 'condor_vulture'
  ) {
    ctx.save();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    const flap = Math.sin(phaseOffset * 4.4) * (r * 0.68);

    // Fanned Tail Feathers
    ctx.fillStyle = isFlashing ? '#ffffff' : species.secondaryColor;
    ctx.beginPath();
    ctx.moveTo(-r * 0.65, 0);
    ctx.lineTo(-r * 1.32, -r * 0.36 + wag * 0.3);
    ctx.lineTo(-r * 1.42, 0);
    ctx.lineTo(-r * 1.32, r * 0.36 + wag * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Far Wing
    ctx.fillStyle = isFlashing ? '#ffffff' : species.secondaryColor;
    ctx.beginPath();
    ctx.moveTo(r * 0.15, -r * 0.12);
    ctx.quadraticCurveTo(-r * 0.1, -r * 1.35 - flap * 0.65, -r * 0.62, -r * 1.05 - flap * 0.5);
    ctx.lineTo(-r * 0.35, -r * 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Streamlined Avian Body
    ctx.fillStyle = isFlashing ? '#ffffff' : species.primaryColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.82, r * 0.38, -0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Near Flapping Feathered Wing
    ctx.fillStyle = isFlashing ? '#ffffff' : species.primaryColor;
    ctx.beginPath();
    ctx.moveTo(r * 0.24, r * 0.05);
    ctx.quadraticCurveTo(0, -r * 1.15 + flap, -r * 0.55, -r * 0.88 + flap);
    ctx.lineTo(-r * 0.32, r * 0.12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Hooked Raptor Beak / Pelican Pouch / Flamingo Neck
    ctx.fillStyle = isFlashing ? '#ffffff' : '#facc15';
    ctx.beginPath();
    ctx.moveTo(r * 0.78, -r * 0.14);
    ctx.lineTo(r * 1.24, r * 0.04);
    ctx.lineTo(r * 0.78, r * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Raptor Eye
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 0.62, -r * 0.08, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.65, -r * 0.08, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  if (species.id === 'mars_alien') {
    ctx.save();
    const hover = Math.sin(phaseOffset * 3.2) * 5;
    ctx.translate(0, hover);

    // Cosmic Plasma Aura Ring
    ctx.fillStyle = 'rgba(16, 185, 129, 0.18)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.32, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Metallic Martian UFO Saucer Base
    ctx.fillStyle = isFlashing ? '#ffffff' : '#334155';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, r * 0.32, r * 1.18, r * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing UFO Rim Lights
    const lightColors = ['#facc15', '#38bdf8', '#f43f5e', '#4ade80'];
    for (let i = -2; i <= 2; i++) {
      ctx.fillStyle = lightColors[(i + 2) % lightColors.length];
      ctx.beginPath();
      ctx.arc(i * r * 0.38, r * 0.34, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Martian Alien Head & Twin Glowing Antennas inside Glass Dome
    ctx.fillStyle = isFlashing ? '#ffffff' : '#10b981';
    ctx.strokeStyle = '#064e3b';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -r * 0.14, r * 0.52, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Antennas
    ctx.strokeStyle = '#10b981';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-r * 0.22, -r * 0.58);
    ctx.lineTo(-r * 0.38, -r * 0.92);
    ctx.moveTo(r * 0.22, -r * 0.58);
    ctx.lineTo(r * 0.38, -r * 0.92);
    ctx.stroke();
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.arc(-r * 0.38, -r * 0.92, 4.2, 0, Math.PI * 2);
    ctx.arc(r * 0.38, -r * 0.92, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Large Almond Cosmic Obsidian Eyes
    ctx.fillStyle = '#020617';
    ctx.beginPath();
    ctx.ellipse(-r * 0.18, -r * 0.14, r * 0.14, r * 0.22, -0.25, 0, Math.PI * 2);
    ctx.ellipse(r * 0.18, -r * 0.14, r * 0.14, r * 0.22, 0.25, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  // ============================================================================
  // 20B. MOUNTAIN / ARCTIC / ANTARCTIC LAND WILDLIFE & ALIEN PLANET CREATURES
  // ============================================================================
  if (
    species.id === 'baekdusan_tiger' ||
    species.id === 'hallasan_boar' ||
    species.id === 'alpine_ibex' ||
    species.id === 'arctic_fox' ||
    species.id === 'arctic_reindeer' ||
    species.id === 'antarctic_leopard_seal'
  ) {
    ctx.save();
    const stride = Math.sin(phaseOffset * 1.9) * r * 0.22;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;

    if (species.id === 'antarctic_leopard_seal') {
      // Sleek spotted Antarctic Leopard Seal
      ctx.fillStyle = isFlashing ? '#ffffff' : '#475569';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.08, r * 1.15, r * 0.44, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath();
      ctx.ellipse(r * 0.1, r * 0.22, r * 0.88, r * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      // Flippers & tail
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.ellipse(r * 0.25, r * 0.42, r * 0.28, r * 0.14, 0.4, 0, Math.PI * 2);
      ctx.ellipse(-r * 1.15, r * 0.08 + wag * 0.4, r * 0.3, r * 0.18, -0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Spots & fierce jaw
      ctx.fillStyle = '#1e293b';
      for (let s = -2; s <= 2; s++) {
        ctx.beginPath();
        ctx.arc(s * r * 0.26, -r * 0.04 + (s % 2) * 4, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(r * 0.78, -r * 0.06, 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Quadruped legs
    const legColor =
      species.id === 'baekdusan_tiger'
        ? '#ea580c'
        : species.id === 'hallasan_boar'
        ? '#1c1917'
        : species.id === 'arctic_fox'
        ? '#e2e8f0'
        : species.primaryColor;
    ctx.fillStyle = isFlashing ? '#ffffff' : legColor;
    for (const [lx, sgn] of [
      [-r * 0.52, 1],
      [-r * 0.24, -1],
      [r * 0.32, -1],
      [r * 0.56, 1],
    ] as const) {
      ctx.beginPath();
      ctx.roundRect(lx + stride * sgn * 0.5, r * 0.22, r * 0.18, r * 0.55, 3);
      ctx.fill();
      ctx.stroke();
    }

    // Body torso
    ctx.fillStyle = isFlashing ? '#ffffff' : species.primaryColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.92, r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tiger black stripes & white belly
    if (species.id === 'baekdusan_tiger') {
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.ellipse(0, r * 0.22, r * 0.7, r * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 3;
      for (let st = -3; st <= 2; st++) {
        ctx.beginPath();
        ctx.moveTo(st * r * 0.22, -r * 0.44);
        ctx.lineTo(st * r * 0.22 - 4, r * 0.16);
        ctx.stroke();
      }
      // Long striped tail
      ctx.strokeStyle = '#ea580c';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-r * 0.88, -r * 0.1);
      ctx.quadraticCurveTo(-r * 1.35, -r * 0.55 + wag, -r * 1.48, -r * 0.2 + wag);
      ctx.stroke();
    }

    // Fluffy tail for Arctic Fox
    if (species.id === 'arctic_fox') {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(-r * 0.98, -r * 0.08 + wag * 0.4, r * 0.48, r * 0.24, -0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Head
    ctx.fillStyle = isFlashing ? '#ffffff' : species.primaryColor;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(r * 0.82, -r * 0.18, r * 0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Boar curved white tusks
    if (species.id === 'hallasan_boar') {
      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(r * 1.05, -r * 0.04);
      ctx.quadraticCurveTo(r * 1.32, -r * 0.08, r * 1.24, -r * 0.36);
      ctx.stroke();
    }

    // Ibex & Reindeer majestic horns / antlers
    if (species.id === 'alpine_ibex' || species.id === 'arctic_reindeer') {
      ctx.strokeStyle = species.id === 'arctic_reindeer' ? '#fde68a' : '#d6d3d1';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(r * 0.76, -r * 0.5);
      ctx.quadraticCurveTo(r * 0.45, -r * 1.15, r * 0.05, -r * 0.92);
      if (species.id === 'arctic_reindeer') {
        ctx.moveTo(r * 0.52, -r * 0.86);
        ctx.lineTo(r * 0.72, -r * 1.18);
      }
      ctx.stroke();
    }

    // Eye
    ctx.fillStyle = species.id === 'baekdusan_tiger' ? '#facc15' : '#020617';
    ctx.beginPath();
    ctx.arc(r * 0.95, -r * 0.24, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    return;
  }

  if (
    species.id === 'alien_abyss_leviathan' ||
    species.id === 'alien_plasma_jelly' ||
    species.id === 'alien_crystal_nautilus' ||
    species.id === 'alien_crawler_beast' ||
    species.id === 'alien_spore_stag' ||
    species.id === 'alien_sky_manta' ||
    species.id === 'alien_void_phoenix'
  ) {
    ctx.save();
    ctx.shadowColor = species.secondaryColor;
    ctx.shadowBlur = 12;

    if (species.id === 'alien_plasma_jelly') {
      // Bioluminescent Alien Plasma Medusoid
      for (let t = -3; t <= 3; t++) {
        ctx.strokeStyle = t % 2 === 0 ? '#e879f9' : '#22d3ee';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(t * r * 0.18, r * 0.15);
        ctx.quadraticCurveTo(
          t * r * 0.24 + Math.sin(phaseOffset * 2 + t) * 7,
          r * 0.65,
          t * r * 0.16,
          r * 1.15
        );
        ctx.stroke();
      }
      ctx.fillStyle = isFlashing ? '#ffffff' : 'rgba(6, 182, 212, 0.85)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.78, Math.PI, Math.PI * 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(-r * 0.22, -r * 0.28, 3.5, 0, Math.PI * 2);
      ctx.arc(r * 0.22, -r * 0.28, 3.5, 0, Math.PI * 2);
      ctx.arc(0, -r * 0.45, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (species.id === 'alien_crystal_nautilus') {
      // Crystalline Spiral Alien Nautilus
      ctx.fillStyle = isFlashing ? '#ffffff' : '#a78bfa';
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(-r * 0.12, 0, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glowing tentacles forward
      ctx.strokeStyle = '#2dd4bf';
      ctx.lineWidth = 2.5;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(r * 0.45, k * 4);
        ctx.lineTo(r * 1.05, k * 6 + wag * 0.35);
        ctx.stroke();
      }
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(r * 0.38, -r * 0.12, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (species.id === 'alien_sky_manta' || species.id === 'alien_void_phoenix') {
      // Cosmic Winged Alien Sky Flyers
      const flap = Math.sin(phaseOffset * 2.4) * r * 0.55;
      ctx.fillStyle = isFlashing ? '#ffffff' : species.primaryColor;
      ctx.strokeStyle = species.accentColor;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(r * 0.85, 0);
      ctx.lineTo(-r * 0.15, -r * 1.15 + flap);
      ctx.lineTo(-r * 0.85, -r * 0.18);
      ctx.lineTo(-r * 1.38, wag * 0.5);
      ctx.lineTo(-r * 0.85, r * 0.18);
      ctx.lineTo(-r * 0.15, r * 1.15 - flap);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Tri-eye cosmic core
      ctx.fillStyle = '#fef08a';
      for (const ey of [-5, 0, 5]) {
        ctx.beginPath();
        ctx.arc(r * 0.45, ey, 2.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    if (species.id === 'alien_crawler_beast' || species.id === 'alien_spore_stag') {
      // Alien Terrestrial Beasts (6-legged Crawler or Crystal-Antlered Spore Stag)
      const stride = Math.sin(phaseOffset * 2.2) * r * 0.2;
      ctx.strokeStyle = species.secondaryColor;
      ctx.lineWidth = 2.6;
      for (let lg = -2; lg <= 2; lg++) {
        ctx.beginPath();
        ctx.moveTo(lg * r * 0.28, r * 0.18);
        ctx.lineTo(lg * r * 0.34 + stride * (lg % 2 === 0 ? 1 : -1), r * 0.78);
        ctx.stroke();
      }
      ctx.fillStyle = isFlashing ? '#ffffff' : species.primaryColor;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.95, r * 0.48, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (species.id === 'alien_spore_stag') {
        // Glowing neon crystal antlers & spore orbs
        ctx.strokeStyle = '#67e8f9';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(r * 0.65, -r * 0.35);
        ctx.lineTo(r * 0.95, -r * 1.05);
        ctx.moveTo(r * 0.55, -r * 0.35);
        ctx.lineTo(r * 0.35, -r * 0.98);
        ctx.stroke();
        ctx.fillStyle = '#f472b6';
        ctx.beginPath();
        ctx.arc(r * 0.95, -r * 1.05, 4.5, 0, Math.PI * 2);
        ctx.arc(r * 0.35, -r * 0.98, 4.5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Crawler mandibles
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(r * 0.85, -r * 0.15);
        ctx.lineTo(r * 1.28, -r * 0.32);
        ctx.moveTo(r * 0.85, r * 0.15);
        ctx.lineTo(r * 1.28, r * 0.32);
        ctx.stroke();
      }

      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(r * 0.68, -r * 0.12, 3.6, 0, Math.PI * 2);
      ctx.arc(r * 0.52, -r * 0.22, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // `alien_abyss_leviathan` — Colossal Exoplanet Sea Leviathan
    ctx.fillStyle = isFlashing ? '#ffffff' : '#6d28d9';
    ctx.strokeStyle = '#22d3ee';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(r * 1.28, 0);
    ctx.bezierCurveTo(r * 0.6, -r * 0.78, -r * 0.6, -r * 0.68, -r * 1.38, -r * 0.25 + wag);
    ctx.lineTo(-r * 1.62, wag);
    ctx.lineTo(-r * 1.38, r * 0.25 + wag);
    ctx.bezierCurveTo(-r * 0.6, r * 0.68, r * 0.6, r * 0.78, r * 1.28, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Four glowing abyssal eyes
    ctx.fillStyle = '#f43f5e';
    for (const [ex, ey] of [
      [r * 0.78, -r * 0.18],
      [r * 0.56, -r * 0.28],
      [r * 0.78, r * 0.18],
      [r * 0.32, -r * 0.16],
    ]) {
      ctx.beginPath();
      ctx.arc(ex, ey, 3.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // ============================================================================
  // 20F. MONSTER FISH & EXTRAORDINARY WONDER CREATURES (괴물 물고기 & 신기한 생물 8종)
  // ============================================================================

  // 20F-1. ABYSSAL PELICAN GULPER EEL MONSTER (심해 펠리컨 괴물장어 - 거대 펠리컨 턱, 네온 이빨 & 발광 꼬리 등불)
  if (species.id === 'abyssal_gulper_eel') {
    ctx.save();
    const jawSnap = aiState === 'attack' || aiState === 'windup' ? 0.36 : 0.12 + Math.sin(phaseOffset * 2.2) * 0.08;
    const tailWave1 = Math.sin(phaseOffset * 2.6) * r * 0.35;
    const tailWave2 = Math.cos(phaseOffset * 2.6) * r * 0.42;

    // Long Whip-like Serpentine Abyssal Body & Bioluminescent Tail Tip Lantern
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#1e1b4b';
    ctx.lineWidth = r * 0.28;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(r * 0.15, 0);
    ctx.bezierCurveTo(-r * 0.65, tailWave1, -r * 1.45, -tailWave2, -r * 2.15, tailWave1 * 0.8);
    ctx.stroke();

    // Glowing Crimson-Magenta Spine Ridge along whip body
    ctx.strokeStyle = isFlashing ? '#ffffff' : '#e879f9';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(r * 0.1, -r * 0.1);
    ctx.bezierCurveTo(-r * 0.65, tailWave1 - r * 0.08, -r * 1.45, -tailWave2 - r * 0.06, -r * 2.15, tailWave1 * 0.8);
    ctx.stroke();

    // Glowing Tail Photophore Lantern
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#fb7185';
    ctx.beginPath();
    ctx.arc(-r * 2.2, tailWave1 * 0.8, r * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Enormous Pelican Gulper Throat Pouch (Lower Jaw)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#4c1d95';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(r * 0.15, r * 0.08);
    ctx.quadraticCurveTo(r * 0.65, r * (0.95 + jawSnap), r * 1.38, r * (0.28 + jawSnap * 0.6));
    ctx.lineTo(r * 0.25, r * 0.06);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Upper Skull & Jagged Upper Jaw
    ctx.fillStyle = isFlashing ? '#ffffff' : '#312e81';
    ctx.beginPath();
    ctx.moveTo(-r * 0.08, -r * 0.26);
    ctx.quadraticCurveTo(r * 0.68, -r * (0.58 + jawSnap * 0.4), r * 1.44, -r * (0.14 + jawSnap * 0.45));
    ctx.lineTo(r * 0.24, r * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Crimson Saw-Teeth inside Gaping Maw
    if (!isFlashing) {
      ctx.fillStyle = '#fecdd3';
      for (let t = 0; t < 7; t++) {
        const tx = r * (0.36 + t * 0.14);
        ctx.beginPath();
        ctx.moveTo(tx, -r * (0.04 + jawSnap * 0.25));
        ctx.lineTo(tx + 3.5, r * 0.15);
        ctx.lineTo(tx + 7, -r * (0.04 + jawSnap * 0.25));
        ctx.fill();
      }
      // Small Fierce Glowing Neon-Yellow Abyssal Eye near tip of snout
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(r * 1.06, -r * (0.26 + jawSnap * 0.2), r * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(r * 1.08, -r * (0.26 + jawSnap * 0.2), r * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // 20F-2. PREHISTORIC ARMORED MONSTER FISH DUNKLEOSTEUS (고대 괴물갑주어 둔클레오스테우스 - 철갑 두개골 & 뼈칼날 턱)
  if (species.id === 'dunkleosteus_monster') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.8;
    const biteOpen = aiState === 'attack' || aiState === 'windup' ? 0.24 : 0.08 + Math.sin(phaseOffset * 2) * 0.04;

    // Powerful Prehistoric Heterocercal Tail
    ctx.fillStyle = isFlashing ? '#ffffff' : '#44403c';
    ctx.beginPath();
    ctx.moveTo(-r * 0.95, 0);
    ctx.lineTo(-r * 1.82, -r * 0.72 + wag);
    ctx.lineTo(-r * 1.38, wag * 0.4);
    ctx.lineTo(-r * 1.66, r * 0.52 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Spiked Armored Dorsal Crest
    ctx.fillStyle = isFlashing ? '#ffffff' : '#b45309';
    ctx.beginPath();
    ctx.moveTo(r * 0.18, -r * 0.56);
    ctx.lineTo(-r * 0.15, -r * 1.04);
    ctx.lineTo(-r * 0.42, -r * 0.56);
    ctx.lineTo(-r * 0.72, -r * 0.88);
    ctx.lineTo(-r * 0.9, -r * 0.34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thick Heavy Placoderm Trunk
    const dunkGrad = ctx.createLinearGradient(0, -r * 0.65, 0, r * 0.65);
    dunkGrad.addColorStop(0, '#292524');
    dunkGrad.addColorStop(0.55, '#57534e');
    dunkGrad.addColorStop(1, '#a8a29e');
    ctx.fillStyle = isFlashing ? '#ffffff' : dunkGrad;
    ctx.beginPath();
    ctx.ellipse(-r * 0.18, 0, r * 1.05, r * 0.56, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Heavy Riveted Bony Head Shield (철갑 두개골 판)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#78350f';
    ctx.beginPath();
    ctx.moveTo(r * 1.36, -r * 0.08);
    ctx.bezierCurveTo(r * 1.15, -r * 0.68, r * 0.35, -r * 0.7, r * 0.02, -r * 0.54);
    ctx.lineTo(r * 0.14, r * 0.38);
    ctx.lineTo(r * 0.62, r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden Armor Plate Seam Lines
    if (!isFlashing) {
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(r * 0.25, -r * 0.56);
      ctx.lineTo(r * 0.42, r * 0.12);
      ctx.moveTo(r * 0.68, -r * 0.52);
      ctx.lineTo(r * 0.62, -r * 0.02);
      ctx.stroke();
    }

    // Guillotine Shearing Bone-Blade Jaws (둔클레오스테우스 특유의 뼈칼날!)
    ctx.fillStyle = '#fef3c7';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;
    // Upper bone blade
    ctx.beginPath();
    ctx.moveTo(r * 0.55, r * 0.04);
    ctx.lineTo(r * 1.32, -r * 0.02);
    ctx.lineTo(r * 1.18, r * 0.22);
    ctx.lineTo(r * 0.85, r * 0.12);
    ctx.lineTo(r * 0.68, r * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Lower bone blade
    ctx.beginPath();
    ctx.moveTo(r * 0.46, r * (0.34 + biteOpen));
    ctx.lineTo(r * 1.24, r * (0.28 + biteOpen));
    ctx.lineTo(r * 1.1, r * (0.12 + biteOpen * 0.4));
    ctx.lineTo(r * 0.72, r * (0.26 + biteOpen * 0.6));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Molten-Red Prehistoric Eye
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(r * 0.82, -r * 0.24, r * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(r * 0.84, -r * 0.24, r * 0.055, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }

  // 20F-3. ABYSSAL SABER-FANG VIPERFISH MONSTER (심해 송곳니 괴물고기 바이퍼피쉬 - 거대 유리송곳니 & 발광 촉수)
  if (species.id === 'fangtooth_viperfish') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.4;

    // Forked Metallic Deep-Sea Tail
    ctx.fillStyle = isFlashing ? '#ffffff' : '#0f172a';
    ctx.beginPath();
    ctx.moveTo(-r * 0.92, 0);
    ctx.lineTo(-r * 1.65, -r * 0.56 + wag);
    ctx.lineTo(-r * 1.25, 0);
    ctx.lineTo(-r * 1.65, r * 0.56 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Long Arching Bioluminescent Dorsal Lure Spine
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(r * 0.25, -r * 0.42);
    ctx.bezierCurveTo(r * 0.55, -r * 1.35, r * 1.38, -r * 1.15, r * 1.56, -r * 0.35 + Math.sin(phaseOffset * 3) * 6);
    ctx.stroke();
    ctx.fillStyle = '#a3e635';
    ctx.shadowColor = '#a3e635';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(r * 1.56, -r * 0.35 + Math.sin(phaseOffset * 3) * 6, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Sleek Elongated Steel-Obsidian Viperfish Body
    const viperGrad = ctx.createLinearGradient(0, -r * 0.48, 0, r * 0.48);
    viperGrad.addColorStop(0, '#0f172a');
    viperGrad.addColorStop(0.55, '#334155');
    viperGrad.addColorStop(1, '#0284c7');
    ctx.fillStyle = isFlashing ? '#ffffff' : viperGrad;
    ctx.beginPath();
    ctx.moveTo(r * 1.24, -r * 0.08);
    ctx.bezierCurveTo(r * 0.65, -r * 0.58, -r * 0.45, -r * 0.42, -r * 1.05, 0);
    ctx.bezierCurveTo(-r * 0.45, r * 0.42, r * 0.65, r * 0.55, r * 1.24, r * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Giant Curved Saber Glass Fangs curving UP past the eyes!
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 3.0;
    for (let fIdx = 0; fIdx < 4; fIdx++) {
      const fx = r * (0.62 + fIdx * 0.18);
      ctx.beginPath();
      ctx.moveTo(fx, r * 0.26);
      ctx.quadraticCurveTo(fx + r * 0.14, -r * 0.08, fx + r * 0.05, -r * (0.36 + (fIdx === 3 ? 0.16 : 0)));
      ctx.stroke();
    }

    // Photophore Electric-Cyan Belly Dots + Glowing Lime Eye
    if (!isFlashing) {
      ctx.fillStyle = '#38bdf8';
      for (let p = 0; p < 6; p++) {
        ctx.beginPath();
        ctx.arc(r * (-0.75 + p * 0.28), r * 0.22, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#a3e635';
      ctx.beginPath();
      ctx.arc(r * 0.86, -r * 0.16, r * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(r * 0.89, -r * 0.16, r * 0.06, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // 20F-4. ABYSSAL TWIN-HEADED VOLCANIC HYDRA FISH (심해 쌍두 용고기 하이드라 피쉬 - 쌍두 뿔 용머리 & 화염 발광 지느러미)
  if (species.id === 'volcanic_hydra_fish') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.6;
    const headBob = Math.sin(phaseOffset * 2.5) * r * 0.09;

    // Blazing Forked Sea-Dragon Tail with Cyan Rim
    ctx.fillStyle = isFlashing ? '#ffffff' : '#ea580c';
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, 0);
    ctx.lineTo(-r * 1.92, -r * 0.78 + wag);
    ctx.lineTo(-r * 1.38, 0);
    ctx.lineTo(-r * 1.92, r * 0.78 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Electric-Cyan & Gold Dragon Sail Fins
    ctx.fillStyle = isFlashing ? '#ffffff' : 'rgba(34, 211, 238, 0.82)';
    ctx.beginPath();
    ctx.moveTo(r * 0.15, -r * 0.45);
    ctx.lineTo(-r * 0.25, -r * 1.18 + finFlutter * 0.5);
    ctx.lineTo(-r * 0.78, -r * 0.88);
    ctx.lineTo(-r * 0.96, -r * 0.25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Armored Volcanic Dragon Torso
    const hydraGrad = ctx.createLinearGradient(-r, -r * 0.6, r, r * 0.6);
    hydraGrad.addColorStop(0, '#450a0a');
    hydraGrad.addColorStop(0.5, '#991b1b');
    hydraGrad.addColorStop(1, '#f97316');
    ctx.fillStyle = isFlashing ? '#ffffff' : hydraGrad;
    ctx.beginPath();
    ctx.ellipse(-r * 0.2, 0, r * 0.92, r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Twin Horned Snapping Dragon Heads (Upper Head & Lower Head!)
    const drawDragonHead = (hy: number, flipSign: number) => {
      ctx.save();
      ctx.translate(r * 0.65, hy);
      // Neck
      ctx.fillStyle = isFlashing ? '#ffffff' : '#7f1d1d';
      ctx.beginPath();
      ctx.ellipse(-r * 0.12, 0, r * 0.42, r * 0.22, flipSign * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Snout & Horned Crest
      ctx.fillStyle = isFlashing ? '#ffffff' : '#dc2626';
      ctx.beginPath();
      ctx.moveTo(r * 0.82, 0);
      ctx.lineTo(r * 0.12, -r * 0.28);
      ctx.lineTo(-r * 0.15, -r * 0.44 * flipSign);
      ctx.lineTo(-r * 0.05, r * 0.24);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Glowing Cyan Dragon Eye + White Fangs
      if (!isFlashing) {
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(r * 0.32, -r * 0.06, r * 0.09, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.moveTo(r * 0.48, r * 0.04);
        ctx.lineTo(r * 0.56, r * 0.18);
        ctx.lineTo(r * 0.64, r * 0.03);
        ctx.fill();
      }
      ctx.restore();
    };

    drawDragonHead(-r * 0.38 + headBob, 1);
    drawDragonHead(r * 0.38 - headBob, -1);

    // Molten Magma Scale Veins
    if (!isFlashing) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.2;
      for (let s = -2; s <= 1; s++) {
        ctx.beginPath();
        ctx.arc(s * r * 0.25, 0, r * 0.18, -0.7, 0.7);
        ctx.stroke();
      }
    }
    ctx.restore();
    return;
  }

  // 20F-5. ORNATE LEAFY SEADRAGON (나뭇잎 해룡 리피 시드래곤 - 에메랄드·황금빛 나뭇잎 지느러미 & 긴 주둥이)
  if (species.id === 'leafy_seadragon') {
    ctx.save();
    const sway = Math.sin(phaseOffset * 2.2) * 7;

    // Flowing Leafy Kelp Fronds sprouting from Dorsal, Ventral, and Tail Ridges
    const fronds = [
      { bx: r * 0.35, by: -r * 0.32, lx: r * 0.18, ly: -r * 1.08, c: '#34d399' },
      { bx: -r * 0.05, by: -r * 0.34, lx: -r * 0.32, ly: -r * 1.12, c: '#facc15' },
      { bx: -r * 0.48, by: -r * 0.18, lx: -r * 0.85, ly: -r * 0.92, c: '#10b981' },
      { bx: r * 0.15, by: r * 0.34, lx: -r * 0.05, ly: r * 1.08, c: '#4ade80' },
      { bx: -r * 0.35, by: r * 0.24, lx: -r * 0.68, ly: r * 0.98, c: '#fde047' },
      { bx: -r * 0.92, by: 0, lx: -r * 1.56, ly: -r * 0.35, c: '#34d399' },
      { bx: -r * 0.92, by: 0, lx: -r * 1.52, ly: r * 0.45, c: '#10b981' },
    ];
    for (let i = 0; i < fronds.length; i++) {
      const fr = fronds[i];
      const w = Math.sin(phaseOffset * 2.4 + i) * 6;
      ctx.fillStyle = isFlashing ? '#ffffff' : fr.c;
      ctx.strokeStyle = '#064e3b';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(fr.bx, fr.by);
      ctx.quadraticCurveTo((fr.bx + fr.lx) * 0.5 + 8, (fr.by + fr.ly) * 0.5 + w, fr.lx, fr.ly + w);
      ctx.quadraticCurveTo((fr.bx + fr.lx) * 0.5 - 8, (fr.by + fr.ly) * 0.5 - w * 0.4, fr.bx, fr.by);
      ctx.fill();
      ctx.stroke();
    }

    // Slender Arched Sea-Dragon Body & Curled Leaf Tail
    const dragonGrad = ctx.createLinearGradient(-r, -r * 0.4, r * 1.3, r * 0.4);
    dragonGrad.addColorStop(0, '#059669');
    dragonGrad.addColorStop(0.55, '#10b981');
    dragonGrad.addColorStop(1, '#facc15');
    ctx.fillStyle = isFlashing ? '#ffffff' : dragonGrad;
    ctx.strokeStyle = '#022c22';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(r * 1.46, -r * 0.08);
    ctx.lineTo(r * 0.86, -r * 0.22);
    ctx.bezierCurveTo(r * 0.55, -r * 0.52, -r * 0.22, -r * 0.44, -r * 1.12, sway * 0.4);
    ctx.bezierCurveTo(-r * 0.25, r * 0.42, r * 0.52, r * 0.44, r * 0.86, r * 0.08);
    ctx.lineTo(r * 1.46, r * 0.04);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Jeweled Golden Eye & Ribbed Seadragon Rings
    if (!isFlashing) {
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(r * 0.72, -r * 0.12, 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(r * 0.74, -r * 0.12, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // 20F-6. TRANSPARENT-HEAD BARRELEYE GHOSTFISH (투명머리 데메니기스 배럴아이 - 유리 투명 머리 속 형광 초록 쌍눈!)
  if (species.id === 'barreleye_ghostfish') {
    ctx.save();
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.2;

    // Translucent Cyan Paddle Fins & Forked Tail
    ctx.fillStyle = isFlashing ? '#ffffff' : 'rgba(103, 232, 249, 0.55)';
    ctx.beginPath();
    ctx.moveTo(-r * 0.85, 0);
    ctx.lineTo(-r * 1.52, -r * 0.58 + wag);
    ctx.lineTo(-r * 1.18, 0);
    ctx.lineTo(-r * 1.52, r * 0.58 + wag);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Wide Paddle Ventral Fins
    ctx.beginPath();
    ctx.ellipse(-r * 0.15, r * 0.52, r * 0.46, r * 0.2, 0.35 + finFlutter * 0.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dark Iridescent Deep-Sea Scaled Rear Body
    const barrelGrad = ctx.createLinearGradient(-r, -r * 0.5, r * 0.3, r * 0.5);
    barrelGrad.addColorStop(0, '#0f172a');
    barrelGrad.addColorStop(0.6, '#1e3a8a');
    barrelGrad.addColorStop(1, '#0284c7');
    ctx.fillStyle = isFlashing ? '#ffffff' : barrelGrad;
    ctx.beginPath();
    ctx.ellipse(-r * 0.26, r * 0.04, r * 0.78, r * 0.48, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // SIGNATURE CRYSTAL-TRANSPARENT GLASS DOME SKULL! (투명 유리 돔 머리!)
    ctx.fillStyle = isFlashing ? '#ffffff' : 'rgba(186, 230, 253, 0.34)';
    ctx.strokeStyle = '#67e8f9';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(r * 0.48, -r * 0.02, r * 0.68, r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Two Luminous Neon-Emerald Tubular Barrel Eyes floating INSIDE the transparent dome looking UP!
    if (!isFlashing) {
      ctx.shadowColor = '#4ade80';
      ctx.shadowBlur = 12;
      for (const bx of [r * 0.36, r * 0.64]) {
        // Dark tubular barrel base
        ctx.fillStyle = '#064e3b';
        ctx.beginPath();
        ctx.roundRect(bx - r * 0.11, -r * 0.24, r * 0.22, r * 0.36, 5);
        ctx.fill();
        // Glowing neon-emerald top lens dome
        ctx.fillStyle = '#4ade80';
        ctx.beginPath();
        ctx.ellipse(bx, -r * 0.24, r * 0.12, r * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Glossy Curved Glass Highlight on Transparent Dome
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(r * 0.48, -r * 0.02, r * 0.44, -Math.PI * 0.78, -Math.PI * 0.22);
      ctx.stroke();

      // Tiny Front Nostrils (often mistaken for eyes!)
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.arc(r * 0.96, r * 0.14, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // 20F-7. BIOLUMINESCENT WINGED SEA ANGEL CLIONE (유빙의 바다천사 클리오네 - 투명 천사 날개 & 루비 심장)
  if (species.id === 'sea_angel_clione') {
    ctx.save();
    const wingFlap = Math.sin(phaseOffset * 3.8) * r * 0.38;
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 12;

    // Translucent Fluttering Angel Wings (Parapodia)
    ctx.fillStyle = isFlashing ? '#ffffff' : 'rgba(186, 230, 253, 0.62)';
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(r * 0.05, -r * 0.62 + wingFlap * 0.55, r * 0.34, r * 0.62, -0.35, 0, Math.PI * 2);
    ctx.ellipse(r * 0.05, r * 0.62 - wingFlap * 0.55, r * 0.34, r * 0.62, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Translucent Crystal-Glass Sea Angel Torso
    ctx.fillStyle = isFlashing ? '#ffffff' : 'rgba(224, 242, 254, 0.58)';
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(r * 0.92, 0);
    ctx.bezierCurveTo(r * 0.62, -r * 0.48, -r * 0.38, -r * 0.46, -r * 1.18, wag * 0.4);
    ctx.bezierCurveTo(-r * 0.38, r * 0.46, r * 0.62, r * 0.48, r * 0.92, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Ruby-Orange Heart / Viscera Core inside Glass Body
    if (!isFlashing) {
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#fb7185';
      ctx.beginPath();
      ctx.ellipse(r * 0.12, 0, r * 0.34, r * 0.22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(r * 0.18, 0, r * 0.11, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Cute Golden Angel Crown Antennae (or Buccal Cones when provoked!)
      ctx.strokeStyle = aiState === 'attack' || aiState === 'windup' ? '#f43f5e' : '#fde047';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(r * 0.72, -r * 0.22);
      ctx.lineTo(r * 1.06, -r * 0.46);
      ctx.moveTo(r * 0.72, r * 0.22);
      ctx.lineTo(r * 1.06, r * 0.46);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // 20F-8. BIOLUMINESCENT VAMPIRE SQUID (심해 흡혈 유령오징어 - 붉은 박쥐 망토, 사파이어 발광 눈 & 성운 발광점)
  if (species.id === 'vampire_phantom_squid') {
    ctx.save();
    const cloakPulse = Math.sin(phaseOffset * 2.4) * r * 0.12;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2.5;

    // Dramatic Crimson-Velvet Webbed Bat Cloak stretched between 8 Spined Arms!
    const cloakGrad = ctx.createRadialGradient(-r * 0.45, 0, r * 0.1, -r * 0.45, 0, r * 1.45);
    cloakGrad.addColorStop(0, '#4c0519');
    cloakGrad.addColorStop(0.65, '#9f1239');
    cloakGrad.addColorStop(1, '#be123c');
    ctx.fillStyle = isFlashing ? '#ffffff' : cloakGrad;
    ctx.beginPath();
    ctx.moveTo(r * 0.1, -r * 0.56);
    ctx.quadraticCurveTo(-r * 0.78, -r * (1.28 + cloakPulse * 0.04), -r * 1.52, -r * 0.92 + cloakPulse);
    ctx.quadraticCurveTo(-r * 1.18, -r * 0.42, -r * 1.56, 0);
    ctx.quadraticCurveTo(-r * 1.18, r * 0.42, -r * 1.52, r * 0.92 - cloakPulse);
    ctx.quadraticCurveTo(-r * 0.78, r * (1.28 + cloakPulse * 0.04), r * 0.1, r * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing Cyan Photophore Ribs & Bioluminescent Starry Dots on Cloak
    if (!isFlashing) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 2.0;
      for (const ry of [-0.62, -0.25, 0.25, 0.62]) {
        ctx.beginPath();
        ctx.moveTo(-r * 0.1, ry * r * 0.45);
        ctx.lineTo(-r * 1.38, ry * r * 1.15);
        ctx.stroke();
      }
      ctx.fillStyle = '#38bdf8';
      for (let d = 0; d < 6; d++) {
        ctx.beginPath();
        ctx.arc(-r * (0.45 + (d % 3) * 0.34), (d < 3 ? -1 : 1) * r * (0.28 + (d % 3) * 0.18), 3.0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Flapping Ear-Like Mantle Fins ("Dumbo" Vampire Fins)
    ctx.fillStyle = isFlashing ? '#ffffff' : '#881337';
    ctx.beginPath();
    ctx.ellipse(r * 0.88, -r * 0.54 + finFlutter * 0.45, r * 0.36, r * 0.22, -0.45, 0, Math.PI * 2);
    ctx.ellipse(r * 0.88, r * 0.54 - finFlutter * 0.45, r * 0.36, r * 0.22, 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Velvet Dome Mantle Head
    ctx.fillStyle = isFlashing ? '#ffffff' : '#881337';
    ctx.beginPath();
    ctx.ellipse(r * 0.42, 0, r * 0.74, r * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Giant Glowing Electric-Sapphire Alien Eyes!
    if (!isFlashing) {
      ctx.shadowColor = '#38bdf8';
      ctx.shadowBlur = 12;
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(r * 0.18, -r * 0.2, r * 0.19, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#020617';
      ctx.beginPath();
      ctx.arc(r * 0.16, -r * 0.2, r * 0.085, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f2fe';
      ctx.beginPath();
      ctx.arc(r * 0.22, -r * 0.25, r * 0.045, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }

  // ============================================================================
  // 21. SHORTFIN MAKO / REEF SHARK (청상아리 - 원추형 코, 초승달 고속 꼬리 & 날카로운 톱니 이빨 베어물기)
  // ============================================================================
  ctx.save();
  ctx.fillStyle = isFlashing ? '#ffffff' : '#1e3a8a';
  ctx.strokeStyle = '#020617';
  ctx.lineWidth = 2.5;

  // Lunate High-Speed Mako Tail Fin
  ctx.beginPath();
  ctx.moveTo(-r * 0.98, 0);
  ctx.lineTo(-r * 1.78, -r * 0.88 + wag);
  ctx.lineTo(-r * 1.42, 0);
  ctx.lineTo(-r * 1.68, r * 0.68 + wag);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // First Dorsal Fin
  ctx.beginPath();
  ctx.moveTo(r * 0.22, -r * 0.52);
  ctx.lineTo(-r * 0.38, -r * 1.28);
  ctx.lineTo(-r * 0.25, -r * 0.52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Conical Hydrodynamic Mako Shark Body Silhouette
  const makoGrad = ctx.createLinearGradient(0, -r * 0.62, 0, r * 0.62);
  makoGrad.addColorStop(0, '#172554');
  makoGrad.addColorStop(0.54, '#2563eb');
  makoGrad.addColorStop(0.6, '#f8fafc');
  makoGrad.addColorStop(1, '#ffffff');
  ctx.fillStyle = isFlashing ? '#ffffff' : makoGrad;
  ctx.beginPath();
  ctx.moveTo(r * 1.42, 0); // Pointed conical Mako snout!
  ctx.bezierCurveTo(r * 0.82, -r * 0.68, -r * 0.35, -r * 0.62, -r * 1.05, -r * 0.15);
  ctx.lineTo(-r * 1.05, r * 0.15);
  ctx.bezierCurveTo(-r * 0.35, r * 0.62, r * 0.82, r * 0.66, r * 1.42, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 5 Long Mako Gill Slits
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  for (let g = 0; g < 5; g++) {
    const gx = r * 0.22 + g * 4.5;
    ctx.beginPath();
    ctx.moveTo(gx, -7);
    ctx.lineTo(gx - 2, 7);
    ctx.stroke();
  }

  // Swept Pectoral Fin
  ctx.fillStyle = isFlashing ? '#ffffff' : '#1e3a8a';
  ctx.beginPath();
  ctx.moveTo(r * 0.35, r * 0.22);
  ctx.lineTo(-r * 0.18, r * 0.92);
  ctx.lineTo(r * 0.08, r * 0.24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Menacing Open Jaw with Serrated Teeth (Expands during shark_jaw_bite!)
  const jawOpen = isAttackingOrWindup ? 1.45 : 1.0;
  ctx.fillStyle = '#991b1b';
  ctx.beginPath();
  ctx.moveTo(r * 0.55, r * 0.2);
  ctx.lineTo(r * 1.15, r * 0.14);
  ctx.lineTo(r * 0.92, r * (0.38 * jawOpen));
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(r * 0.58, r * 0.22);
  ctx.lineTo(r * 0.72, r * (0.36 * jawOpen));
  ctx.lineTo(r * 0.86, r * 0.2);
  ctx.lineTo(r * 1.0, r * (0.34 * jawOpen));
  ctx.lineTo(r * 1.14, r * 0.16);
  ctx.fill();

  // Fierce Crimson-Rimmed Predator Eye
  ctx.fillStyle = '#f43f5e';
  ctx.beginPath();
  ctx.arc(r * 0.82, -r * 0.16, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#020617';
  ctx.beginPath();
  ctx.arc(r * 0.86, -r * 0.16, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawDiverSprite(
  ctx: CanvasRenderingContext2D,
  params: {
    x: number;
    y: number;
    facing: 1 | -1;
    tiltRad?: number;
    swimIntensity?: number;
    aimAngle?: number;
    vx?: number;
    vy?: number;
    scaleX: number;
    scaleY: number;
    swimCycle: number;
    hurtFlash: number;
    isBoosting: boolean;
    weapon: WeaponType;
    depthMeters: number;
  }
): void {
  const {
    x,
    y,
    facing,
    tiltRad = 0.14,
    swimIntensity = 0,
    aimAngle = facing === 1 ? 0 : Math.PI,
    vx = 0,
    vy = 0,
    scaleX,
    scaleY,
    swimCycle,
    hurtFlash,
    isBoosting,
    weapon,
    depthMeters,
  } = params;

  ctx.save();
  ctx.translate(x, y);

  // Subtle idle breathing bob when treading water
  const idleBob = (1 - swimIntensity * 0.7) * Math.sin(swimCycle * 0.65) * 2.4;
  ctx.translate(0, idleBob);

  // 1. Directional Hydrodynamic Slipstream Rings when swimming or boosting (World-aligned behind velocity)
  const speed = Math.hypot(vx, vy);
  if (speed > 18 || isBoosting) {
    const moveAngle = speed > 10 ? Math.atan2(vy, vx) : facing === 1 ? 0 : Math.PI;
    ctx.save();
    ctx.rotate(moveAngle);
    const streamAlpha = Math.min(0.55, (speed / 220) * 0.45 + (isBoosting ? 0.25 : 0));
    ctx.strokeStyle = isBoosting
      ? `rgba(56, 189, 248, ${streamAlpha})`
      : `rgba(186, 230, 253, ${streamAlpha * 0.75})`;
    ctx.lineWidth = isBoosting ? 2.4 : 1.6;

    // Trailing hydro wake streaks behind diver
    for (let i = 0; i < 3; i++) {
      const phase = ((swimCycle * 2.2 + i * 2.1) % 6.28) / 6.28;
      const offsetBack = -18 - phase * (isBoosting ? 36 : 24);
      const spreadY = (i - 1) * 10;
      ctx.beginPath();
      ctx.moveTo(offsetBack, spreadY);
      ctx.lineTo(offsetBack - (isBoosting ? 14 : 8), spreadY + Math.sin(swimCycle + i) * 2.5);
      ctx.stroke();
    }

    // DPV Boost vortex rings
    if (isBoosting) {
      const ringPhase = (swimCycle * 1.8) % 1;
      ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - ringPhase) * 0.7})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(-28 - ringPhase * 26, 0, 4 + ringPhase * 3, 10 + ringPhase * 6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Flip horizontally according to facing (East = +1, West = -1), then rotate body by 360-degree pitch tiltRad
  ctx.scale(facing * scaleX, scaleY);

  // Convert world aimAngle into local mirrored diver space
  const worldAimX = Math.cos(aimAngle);
  const worldAimY = Math.sin(aimAngle);
  const localAimWorldAngle = Math.atan2(worldAimY, worldAimX * facing);

  // Apply 360° body pitch rotation (0 = upright North, ~1.28 = horizontal East/West, ~2.6 = head-first South dive)
  ctx.save();
  ctx.rotate(tiltRad);

  // 2. Articulated Two-Segment Scuba Legs & Flexible Flippers (Alternating Flutter Kick)
  const kickAmp = 0.24 + swimIntensity * (isBoosting ? 0.58 : 0.44);
  const leg1Phase = swimCycle;
  const leg2Phase = swimCycle + Math.PI;

  const drawArticulatedLeg = (phase: number, hipX: number, hipY: number, isBackLeg: boolean) => {
    const thighAngle = Math.sin(phase) * kickAmp;
    // Knee bends with phase lag for realistic fluid propulsion stroke
    const calfAngle = Math.max(-0.2, Math.sin(phase - 1.05) * (kickAmp * 0.95));
    const finFlex = Math.sin(phase - 1.6) * (kickAmp * 0.85);

    ctx.save();
    ctx.translate(hipX, hipY);
    ctx.rotate(thighAngle);

    // Wetsuit Thigh
    ctx.fillStyle = isBackLeg ? '#0369a1' : '#0284c7';
    ctx.strokeStyle = '#04111d';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-4.5, -2, 9, 13, 4);
    ctx.fill();
    ctx.stroke();

    // Knee Joint & Calf
    ctx.translate(0, 10);
    ctx.rotate(calfAngle);
    ctx.fillStyle = isBackLeg ? '#075985' : '#0369a1';
    ctx.beginPath();
    ctx.roundRect(-4, -1, 8, 11, 3.5);
    ctx.fill();
    ctx.stroke();

    // Neoprene Knee Pad accent
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-3.5, 0, 7, 3.5);

    // Ankle & Articulated Scuba Flipper (Fin)
    ctx.translate(0, 9.5);
    ctx.rotate(finFlex);
    ctx.fillStyle = isBackLeg ? '#ea580c' : '#f97316';
    ctx.beginPath();
    ctx.moveTo(-3.5, -1);
    ctx.lineTo(4.5, -1);
    ctx.lineTo(9.5, 13);
    ctx.lineTo(-7.5, 14.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Flipper Rib Detail
    ctx.fillStyle = '#fde047';
    ctx.fillRect(-1.5, 2, 3, 8);

    // Fin Tip Vortex Trail when actively swimming
    if (swimIntensity > 0.25) {
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(1, 16, 3.5, 0, Math.PI);
      ctx.stroke();
    }

    ctx.restore();
  };

  // Draw Back Leg first (behind torso)
  drawArticulatedLeg(leg2Phase, -6, 13, true);

  // 3. Scuba Oxygen Cylinder & Regulator Valve on Back
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#04111d';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(-24, -15, 14, 27, 5);
  ctx.fill();
  ctx.stroke();

  // Tank Warning Stripe & Pressure Gauge Valve
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(-22.5, -8, 11, 4.5);
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.roundRect(-20, -19, 6, 4.5, 1.5);
  ctx.fill();
  ctx.stroke();

  // Regulator Hose curving from Tank Valve to Mask
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-17, -17);
  ctx.quadraticCurveTo(-24, -25, -4, -20);
  ctx.stroke();

  // 4. Left Stabilizer Arm (Swimming Scull / Balance Motion behind torso)
  const leftArmAngle = Math.sin(swimCycle + 0.7) * (0.28 + swimIntensity * 0.35);
  ctx.save();
  ctx.translate(-6, -4);
  ctx.rotate(leftArmAngle);
  ctx.fillStyle = '#0369a1';
  ctx.strokeStyle = '#04111d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-3.5, -2, 7, 15, 3.5);
  ctx.fill();
  ctx.stroke();
  // Yellow Dive Glove
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(0, 14, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 5. Explorer Wetsuit Torso & BCD Buoyancy Jacket
  ctx.fillStyle = hurtFlash > 0 ? '#ffffff' : '#0284c7';
  ctx.strokeStyle = '#04111d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(-13, -13, 28, 30, 12);
  ctx.fill();
  ctx.stroke();

  // Front Belly Neoprene Highlight Panel
  if (hurtFlash <= 0) {
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(4, 1, 7.5, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // BCD Harness Straps & Weight Belt with Gold Buckle
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-12, -6, 16, 4);
  ctx.fillRect(-12, 6, 26, 6);
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(0, 5, 7.5, 8);
  ctx.strokeStyle = '#04111d';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0, 5, 7.5, 8);

  // Draw Front Leg (in front of hip)
  drawArticulatedLeg(leg1Phase, 2, 13, false);

  // 6. Articulated Head, Dive Hood & Scuba Mask (Subtly tracks aim & swim direction)
  const relativeAim = Math.max(-0.55, Math.min(0.55, localAimWorldAngle - tiltRad + 1.1));
  const headLookAngle = -tiltRad * 0.35 + relativeAim * 0.28;

  ctx.save();
  ctx.translate(2, -17);
  ctx.rotate(headLookAngle);

  // Deep-Sea Headlamp Beam (> 45m) attached to Helmet/Mask!
  if (depthMeters > 45) {
    ctx.save();
    const beamGrad = ctx.createRadialGradient(12, -2, 4, 145, 0, 210);
    beamGrad.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
    beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(10, -6);
    ctx.lineTo(220, -78);
    ctx.lineTo(220, 72);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Orange-Yellow Neoprene Dive Hood
  ctx.fillStyle = hurtFlash > 0 ? '#ffffff' : '#f59e0b';
  ctx.strokeStyle = '#04111d';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, 14.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Snorkel / Headlamp Mount on top of hood
  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.roundRect(-3, -17, 8, 5, 2);
  ctx.fill();
  ctx.stroke();

  // Wide Cyan Scuba Goggle Visor
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.roundRect(-1, -6.5, 15.5, 11, 4);
  ctx.fill();
  ctx.stroke();

  // Expressive Eye Pupil & Lens Glint inside Visor
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(8.5, -1, 2.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(2, -4.5, 5, 2.8);

  // Scuba Regulator Mouthpiece
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(4, 4.5, 7, 5, 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // 7. Right Weapon Arm & Harpoon / Net / Tranq Gun OR DPV Underwater Scooter
  // Counter-rotate arm so the weapon aims toward the 360° aim vector smoothly
  const clampedArmAim = Math.max(-1.1, Math.min(1.1, localAimWorldAngle - tiltRad));
  ctx.save();
  ctx.translate(4, -3);
  ctx.rotate(clampedArmAim);

  // Right Upper Arm Sleeve
  ctx.fillStyle = hurtFlash > 0 ? '#ffffff' : '#0284c7';
  ctx.strokeStyle = '#04111d';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(-3, -4, 14, 8, 4);
  ctx.fill();
  ctx.stroke();

  if (isBoosting) {
    // Underwater Propulsion Scooter (Sprint Boost Thruster)
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#04111d';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(8, -7, 20, 13, 6);
    ctx.fill();
    ctx.stroke();

    // Scooter Nose Cone
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(26, -0.5, 5.5, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.fill();
    ctx.stroke();

    // Spinning Twin-Blade Propeller & Cyan Thruster Glow
    const bladeScale = Math.sin(swimCycle * 4.5);
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.ellipse(9, -0.5, 2.5, Math.max(2, Math.abs(bladeScale) * 9), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    // Equipped Underwater Weapon (Harpoon / Net Gun / Tranq Rifle)
    const weaponColor =
      weapon === 'net_gun' ? '#38bdf8' : weapon === 'tranq_rifle' ? '#c084fc' : '#fbbf24';
    ctx.fillStyle = '#334155';
    ctx.strokeStyle = '#04111d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(6, -5, 22, 7.5, 2.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = weaponColor;
    ctx.fillRect(10, -3.5, 14, 4);

    // Harpoon Spear Tip protruding from barrel
    if (weapon === 'harpoon') {
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(28, -4);
      ctx.lineTo(35, -1.2);
      ctx.lineTo(28, 1.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Right Yellow Dive Glove gripping handle
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.arc(10, 0, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
  ctx.restore();
  ctx.restore();
}

export interface SafariHunterRenderParams {
  x: number;
  y: number;
  facing: 1 | -1;
  aimAngle: number;
  vx: number;
  vy: number;
  walkCycle: number;
  hurtFlash: number;
  isBoosting: boolean;
  isDesert: boolean;
}

/**
 * Renders an upright terrestrial Safari / Sahara Ground Hunter walking on boots with a scoped Safari Rifle.
 * Used exclusively in South Africa (`south_africa`) and North Africa (`north_africa`) — NO scuba tank or flippers!
 */
export function drawSafariHunterSprite(
  ctx: CanvasRenderingContext2D,
  p: SafariHunterRenderParams
): void {
  const speed = Math.hypot(p.vx, p.vy);
  const walking = speed > 14;
  const stride = walking ? Math.sin(p.walkCycle * 1.45) * (p.isBoosting ? 9.5 : 6.5) : 0;
  const bob = walking ? Math.abs(Math.cos(p.walkCycle * 1.45)) * 2.8 : 0;

  ctx.save();
  ctx.translate(p.x, p.y);

  // Ground Contact Drop Shadow beneath Hunter's Boots
  ctx.fillStyle = 'rgba(28, 25, 23, 0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 23, 20, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (p.hurtFlash > 0) {
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 14;
  }

  ctx.save();
  ctx.scale(p.facing, 1);

  // Rugged Canvas Field Backpack (NOT a scuba tank!)
  ctx.fillStyle = p.isDesert ? '#92400e' : '#3f6212';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-17, -14 - bob, 11, 20, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(-16, -8 - bob, 9, 3);

  // Khaki Cargo Trousers & Striding Leather Safari Boots
  ctx.fillStyle = '#a16207';
  ctx.fillRect(-7 + stride * 0.65, 5 - bob * 0.3, 6.5, 12);
  ctx.strokeRect(-7 + stride * 0.65, 5 - bob * 0.3, 6.5, 12);
  ctx.fillRect(1 - stride * 0.65, 5 - bob * 0.3, 6.5, 12);
  ctx.strokeRect(1 - stride * 0.65, 5 - bob * 0.3, 6.5, 12);

  // Dark Brown Boots
  ctx.fillStyle = '#451a03';
  ctx.beginPath();
  ctx.roundRect(-8 + stride * 0.75, 16, 9.5, 6.5, 2.5);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(0 - stride * 0.75, 16, 9.5, 6.5, 2.5);
  ctx.fill();
  ctx.stroke();

  // Safari Khaki Shirt & Multi-Pocket Hunting Vest
  ctx.fillStyle = p.hurtFlash > 0 ? '#fca5a5' : p.isDesert ? '#fef3c7' : '#d97706';
  ctx.beginPath();
  ctx.roundRect(-10, -16 - bob, 20, 23, 6);
  ctx.fill();
  ctx.stroke();

  // Olive / Sand Tactical Vest & Ammo Bandolier Belt
  ctx.fillStyle = p.isDesert ? '#b45309' : '#4d7c0f';
  ctx.fillRect(-8, -14 - bob, 6.5, 18);
  ctx.fillRect(2, -14 - bob, 6.5, 18);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(-10, 1 - bob, 20, 3.5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(-2, 0.5 - bob, 4.5, 4.5);

  // Head & Explorer Beard
  ctx.fillStyle = '#fdba74';
  ctx.beginPath();
  ctx.arc(1, -25 - bob, 9.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#451a03';
  ctx.fillRect(-4, -21 - bob, 11, 3.5);
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.arc(5, -26 - bob, 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Iconic Safari Pith Helmet / Sun Hat
  ctx.fillStyle = '#fef08a';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, -31 - bob, 15, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -32 - bob, 9.2, Math.PI, 0);
  ctx.fill();
  ctx.stroke();
  // Leopard / Leather Hatband
  ctx.fillStyle = '#92400e';
  ctx.fillRect(-8.5, -34 - bob, 17, 2.8);

  ctx.restore();

  // Aimed Scoped Safari Big-Game Hunting Rifle (rotates smoothly toward aimAngle)
  ctx.save();
  ctx.translate(0, -6 - bob);
  ctx.rotate(p.aimAngle);
  if (Math.cos(p.aimAngle) < 0) {
    ctx.scale(1, -1);
  }
  // Walnut Rifle Buttstock
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.roundRect(-12, -2, 16, 6.5, 2);
  ctx.fill();
  ctx.stroke();
  // Heavy Steel Receiver & Long Rifled Barrel
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(3, -2.8, 31, 4.4);
  ctx.strokeRect(3, -2.8, 31, 4.4);
  // Muzzle Brake
  ctx.fillStyle = '#475569';
  ctx.fillRect(33, -3.5, 4.5, 5.8);
  // Precision Optical Rifle Scope
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(6, -7.5, 14, 3.6);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(18.5, -7.2, 2.5, 3);
  // Forward Supporting Hand
  ctx.fillStyle = '#fdba74';
  ctx.beginPath();
  ctx.arc(13, 2, 3.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

export interface SkyAirplaneRenderParams {
  x: number;
  y: number;
  facing: 1 | -1;
  vx: number;
  vy: number;
  nowMs: number;
  hurtFlash: number;
  isBoosting: boolean;
}

/**
 * Renders a sleek Airborne Sky-Hunting Prop-Fighter with cockpit canopy, aviator pilot inside,
 * swept wings, twin nose autocannons, and spinning propeller — NO dangling scuba diver legs!
 */
export function drawSkyAirplaneSprite(
  ctx: CanvasRenderingContext2D,
  p: SkyAirplaneRenderParams
): void {
  const pitch = Math.max(-0.36, Math.min(0.36, (p.vy / 360) * 0.34));

  ctx.save();
  ctx.translate(p.x, p.y);

  if (p.hurtFlash > 0) {
    ctx.shadowColor = '#ef4444';
    ctx.shadowBlur = 16;
  }

  ctx.scale(p.facing, 1);
  ctx.rotate(pitch);

  // High-Altitude Wingtip Vapor Contrail Streamers
  const trailLen = p.isBoosting ? 58 : 34;
  const trailGrad = ctx.createLinearGradient(-44, 0, -44 - trailLen, 0);
  trailGrad.addColorStop(0, p.isBoosting ? 'rgba(250, 204, 21, 0.78)' : 'rgba(255, 255, 255, 0.65)');
  trailGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.strokeStyle = trailGrad;
  ctx.lineWidth = p.isBoosting ? 5 : 3;
  ctx.beginPath();
  ctx.moveTo(-42, 2);
  ctx.lineTo(-44 - trailLen, 2);
  ctx.stroke();

  // Rear Vertical & Horizontal Stabilizer Tail Fins
  ctx.fillStyle = '#ef4444';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-34, -2);
  ctx.lineTo(-52, -24);
  ctx.lineTo(-42, -24);
  ctx.lineTo(-22, -2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main Aerodynamic Fuselage
  ctx.fillStyle = p.hurtFlash > 0 ? '#fecaca' : '#f8fafc';
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-48, -1);
  ctx.quadraticCurveTo(-8, -15, 44, -4);
  ctx.quadraticCurveTo(54, 2, 44, 9);
  ctx.quadraticCurveTo(-10, 16, -48, 5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cobalt Racing Stripe along Fuselage
  ctx.fillStyle = '#0284c7';
  ctx.beginPath();
  ctx.roundRect(-38, 1, 76, 4.5, 2);
  ctx.fill();

  // Bubble Glass Cockpit Canopy & Aviator Pilot Inside
  ctx.fillStyle = 'rgba(56, 189, 248, 0.55)';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(2, -9, 17, 8.5, 0, Math.PI, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Pilot Head & Aviator Goggles inside Canopy
  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.arc(3, -12, 5.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fde047';
  ctx.fillRect(4, -14, 5, 2.6);

  // Swept Wing & Under-Wing Twin Bird-Hunting Autocannon Barrels
  ctx.fillStyle = '#facc15';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-14, 3);
  ctx.lineTo(18, 3);
  ctx.lineTo(6, 15);
  ctx.lineTo(-22, 13);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Twin Wing Autocannon Muzzles
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(16, 6, 20, 3.6);
  ctx.fillStyle = '#f97316';
  ctx.fillRect(35, 6, 3, 3.6);

  // Red Nose Spinner Cone & High-RPM Spinning Propeller Blur Disc
  ctx.fillStyle = '#ef4444';
  ctx.beginPath();
  ctx.moveTo(44, -4);
  ctx.lineTo(54, 2.5);
  ctx.lineTo(44, 9);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const bladeLen = 19 * Math.abs(Math.sin(p.nowMs * 0.045)) + 5;
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.9)';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(52, 2.5 - bladeLen);
  ctx.lineTo(52, 2.5 + bladeLen);
  ctx.stroke();

  ctx.restore();
}

/**
 * Renders the Interplanetary Starfighter Spaceship (`🛸 우주선`) activated automatically
 * upon breaking through a planet's upper atmosphere into Outer Space!
 */
export function drawSpaceshipSprite(
  ctx: CanvasRenderingContext2D,
  p: SkyAirplaneRenderParams
): void {
  const pitch = Math.max(-0.42, Math.min(0.42, (p.vy / 360) * 0.36));

  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(p.facing, 1);
  ctx.rotate(pitch);

  // Twin Ion Plasma Thruster Plumes
  const flameLen = (p.isBoosting ? 58 : 34) + Math.sin(p.nowMs * 0.04) * 7;
  const flameGrad = ctx.createLinearGradient(-34, 0, -34 - flameLen, 0);
  flameGrad.addColorStop(0, '#ffffff');
  flameGrad.addColorStop(0.35, '#22d3ee');
  flameGrad.addColorStop(0.75, '#a855f7');
  flameGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
  ctx.fillStyle = flameGrad;
  ctx.beginPath();
  ctx.moveTo(-32, -9);
  ctx.lineTo(-34 - flameLen, -4);
  ctx.lineTo(-32, -1);
  ctx.moveTo(-32, 1);
  ctx.lineTo(-34 - flameLen, 4);
  ctx.lineTo(-32, 9);
  ctx.fill();

  // Swept Starfighter Delta Wings
  ctx.fillStyle = p.hurtFlash > 0 ? '#fecaca' : '#1e293b';
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(-28, -28);
  ctx.lineTo(-36, -12);
  ctx.lineTo(-28, 12);
  ctx.lineTo(-28, 28);
  ctx.lineTo(14, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sleek Titanium Hull
  ctx.fillStyle = p.hurtFlash > 0 ? '#ffffff' : '#f8fafc';
  ctx.strokeStyle = '#0ea5e9';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-36, -10);
  ctx.quadraticCurveTo(4, -17, 50, 0);
  ctx.quadraticCurveTo(4, 17, -36, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Neon Cyan Canopy & Laser Nose Emitter
  ctx.fillStyle = 'rgba(34, 211, 238, 0.78)';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(6, -3, 16, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde047';
  ctx.beginPath();
  ctx.arc(48, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}


