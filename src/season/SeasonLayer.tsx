import { useEffect, useRef, useState, useCallback, Fragment } from 'react';
import { createPortal } from 'react-dom';

type Season = 'hujan' | 'gugur' | 'semi' | 'salju' | 'panas';

interface RainDrop {
  x: number;
  docY: number;
  length: number;
  speed: number;
  opacity: number;
  layer: 0 | 1;
  active: boolean;
}

interface RainSplash {
  active: boolean;
  x: number;
  docY: number;
  radius: number;
  life: number;
  maxLife: number;
}

interface SnowFlake {
  x: number;
  docY: number;
  radius: number;
  speed: number;
  sway: number;
  swaySpeed: number;
  swayPhase: number;
  opacity: number;
  active: boolean;
  isCrystal: boolean;
  crystalRotation: number;
}

interface LightningState {
  active: boolean;
  flash: 0 | 1;
  timer: number;
  nextStrike: number;
}

interface SakuraPetal {
  x: number;
  docY: number;
  size: number;
  fallSpeed: number;
  swayAmp: number;
  swaySpeed: number;
  rotation: number;
  rotSpeed: number;
  flutterPhase: number;
  gradientIndex: number;
  active: boolean;
  isWholeFlower: boolean;
  flowerRotation: number;
  flowerRotSpeed: number;
  petalShedTimer: number;
}

interface PetalDrop {
  active: boolean;
  x: number;
  docY: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  rotSpeed: number;
  life: number;
  maxLife: number;
}

interface FallingLeaf {
  x: number;
  docY: number;
  size: number;
  kind: 0 | 1;
  colorIndex: number;
  fallSpeed: number;
  swayAmp: number;
  swaySpeed: number;
  swayPhase: number;
  flutterPhase: number;
  active: boolean;
  vortexTimer: number;
  vortexStrength: number;
}

interface BurstParticle {
  active: boolean;
  x: number;
  docY: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
  trailLen: number;
  trailX: number[];
  trailY: number[];
  trailHead: number;
  trailCount: number;
}

interface FireworkSlot {
  active: boolean;
  phase: 0 | 1;
  x: number;
  docY: number;
  vx: number;
  vy: number;
  docTargetY: number;
  colorA: string;
  colorB: string;
  trailX: number[];
  trailY: number[];
  trailHead: number;
  trailCount: number;
  flashLife: number;
  type: 'peony' | 'chrysanthemum' | 'doubleRing' | 'willow' | 'palm' | 'crackle';
  particles: BurstParticle[];
}

interface Dragonfly {
  x: number;
  docY: number;
  vx: number;
  vy: number;
  size: number;
  bodyColor: string;
  wingPhase: number;
  dirTimer: number;
  targetVx: number;
  targetVy: number;
  active: boolean;
}

interface Butterfly {
  x: number;
  docY: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  wingPhase: number;
  wavePhase: number;
  dirTimer: number;
  targetVx: number;
  targetVy: number;
  active: boolean;
}

interface Firefly {
  x: number;
  docY: number;
  vx: number;
  vy: number;
  size: number;
  pulsePhase: number;
  dirTimer: number;
  active: boolean;
}

const MAX_RAIN = 520;
const MIN_RAIN = 400;
const MAX_SNOW = 480;
const MIN_SNOW = 360;
const MAX_PETALS = 270;
const MIN_PETALS = 190;

const MAX_LEAVES = 200;
const MIN_LEAVES = 140;
const MAX_FIREWORKS = 8;
const MAX_FIREWORK_PARTICLES = 1600;
const MAX_DRAGONFLIES = 18;
const MAX_BUTTERFLIES = 18;
const MAX_FIREFLIES = 45;

const VIEWPORT_BUFFER = 60;

const RAIN_ANGLE = (12 * Math.PI) / 180;

const FALL_SPEED = {
  semi: 34,
  gugur: 46,
  salju: 42,
  hujan: 1000,
} as const;

const SIZE_MULTIPLIER = {
  small: 1.15,
  medium: 1.0,
  large: 0.85,
} as const;

const SEASON_SPEED = {
  rain: 0.8,
  snow: 0.55,
  sakura: 0.55,
  leaf: 0.6,
  insect: 0.65,
  firefly: 0.7,
  firework: 0.8,
  gust: 0.7,
} as const;

const MAX_DPR = 1.5;

const BAND_TOP_RATIO = 0.3;
const BAND_BOTTOM_RATIO = 1.3;

const ADAPTIVE_QUALITY_THRESHOLD_MS = 40;
const ADAPTIVE_QUALITY_FRAMES = 120;
const ADAPTIVE_QUALITY_REDUCTION = 0.1;

const SAKURA_GRADIENTS: [string, string][] = [
  ['#ffe6ef', '#ffa9c8'],
  ['#ffe1ec', '#ffb3cf'],
  ['#ffd0e1', '#f79bbd'],
];

const LEAF_COLORS = ['#d7372f', '#ef7d22', '#a8231f', '#f2b632'];
const GINKGO_GRADIENT: [string, string] = ['#f0c93a', '#f6dc6a'];
const FIREWORK_COLORS = ['#ffd76a', '#ff8fb8', '#7cc4ff', '#ffffff', '#ff9a4d', '#9dff9d'];
const DRAGONFLY_BODY_COLORS = ['#c0392b', '#1f7a8c'];
const HEAT_SHIMMER_COLOR = 'rgba(255,206,110,0.05)';
const BUTTERFLY_COLORS = ['#ff9f43', '#54a0ff', '#feca57', '#ff6b81'];

function wrapBand(y: number, top: number, h: number): number {
  if (y >= top && y < top + h) return y;
  return top + (((y - top) % h) + h) % h;
}

function drawMomiji(ctx: CanvasRenderingContext2D, size: number, color: string) {
  const R = size * 0.5;
  const darker = adjustColor(color, -0.2);

  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = ((-90 + i * 36) * Math.PI) / 180;
    let r: number;
    if (i % 2 === 1) r = R * 0.5;
    else if (i === 0 || i === 4 || i === 8) r = R * 1.15;
    else r = R;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, R * 0.7);
  ctx.strokeStyle = darker;
  ctx.lineWidth = Math.max(1, size * 0.05);
  ctx.stroke();

  const branches: [number, number][] = [
    [R * 0.3, -R * 0.3],
    [R * -0.3, -R * 0.3],
    [R * 0.35, R * 0.25],
    [R * -0.35, R * 0.25],
    [R * 0.55, R * -0.1],
    [R * -0.55, R * -0.1],
  ];
  for (const [bx, by] of branches) {
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(bx, by);
    ctx.strokeStyle = darker;
    ctx.lineWidth = Math.max(1, size * 0.04);
    ctx.stroke();
  }
}

function adjustColor(hex: string, pct: number): string {
  const r = Math.max(0, Math.min(255, parseInt(hex.slice(1, 3), 16) + Math.round(255 * pct * 0.4)));
  const g = Math.max(0, Math.min(255, parseInt(hex.slice(3, 5), 16) + Math.round(255 * pct * 0.4)));
  const b = Math.max(0, Math.min(255, parseInt(hex.slice(5, 7), 16) + Math.round(255 * pct * 0.4)));
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function drawGinkgo(ctx: CanvasRenderingContext2D, size: number) {
  const R = size * 0.5;
  const grad = ctx.createLinearGradient(0, 0, 0, -R);
  grad.addColorStop(0, GINKGO_GRADIENT[0]);
  grad.addColorStop(1, GINKGO_GRADIENT[1]);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(-R, 0);
  const topLeft = Math.PI * 1.5 - 0.18;
  for (let s = 1; s <= 12; s++) {
    const a = Math.PI + (topLeft - Math.PI) * (s / 12);
    ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
  }
  ctx.lineTo(0, -R * 0.5);
  const topRight = Math.PI * 1.5 + 0.18;
  for (let s = 1; s <= 12; s++) {
    const a = topRight + (Math.PI * 2 - topRight) * (s / 12);
    ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
  }
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  const darker = '#d4ad2e';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, R * 0.6);
  ctx.strokeStyle = darker;
  ctx.lineWidth = Math.max(1, size * 0.05);
  ctx.stroke();

  for (let i = 1; i <= 6; i++) {
    const a = (i / 6) * Math.PI * 0.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * R * 0.6, Math.sin(a) * R * 0.6);
    ctx.strokeStyle = darker;
    ctx.lineWidth = Math.max(1, size * 0.03);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(-a) * R * 0.6, Math.sin(-a) * R * 0.6);
    ctx.strokeStyle = darker;
    ctx.lineWidth = Math.max(1, size * 0.03);
    ctx.stroke();
  }
}

function drawSakuraPetalShape(ctx: CanvasRenderingContext2D, size: number) {
  const s = size / 24;
  ctx.beginPath();
  ctx.moveTo(12 * s, 22 * s);
  ctx.bezierCurveTo(4 * s, 17 * s, 3 * s, 8 * s, 8 * s, 3 * s);
  ctx.bezierCurveTo(10 * s, 1.5 * s, 11 * s, 2.5 * s, 12 * s, 4.5 * s);
  ctx.bezierCurveTo(13 * s, 2.5 * s, 14 * s, 1.5 * s, 16 * s, 3 * s);
  ctx.bezierCurveTo(21 * s, 8 * s, 20 * s, 17 * s, 12 * s, 22 * s);
  ctx.closePath();
}

function drawSakuraLoosePetal(ctx: CanvasRenderingContext2D, size: number, c1: string, c2: string) {
  const grad = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);

  ctx.save();
  drawSakuraPetalShape(ctx, size);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(240,140,175,0.5)';
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();
}

function drawSakuraFlower(ctx: CanvasRenderingContext2D, size: number, c1: string, c2: string) {
  const grad = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
  grad.addColorStop(0, c1);
  grad.addColorStop(1, c2);

  const petalScale = 0.55;
  for (let i = 0; i < 5; i++) {
    const angle = (i * 72 * Math.PI) / 180;
    ctx.save();
    ctx.rotate(angle);
    ctx.scale(petalScale, petalScale);
    drawSakuraPetalShape(ctx, size);
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(240,140,175,0.5)';
    ctx.lineWidth = 0.8;
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = '#f2c744';
  ctx.beginPath();
  ctx.arc(0, 0, 2.2 * (size / 24), 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(214,110,150,0.8)';
  ctx.lineWidth = 0.6;
  for (let i = 0; i < 5; i++) {
    const angle = (i * 72 * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * 4 * (size / 24), Math.sin(angle) * 4 * (size / 24));
    ctx.stroke();
  }
}

function createBurstParticle(): BurstParticle {
  return {
    active: false,
    x: 0,
    docY: 0,
    vx: 0,
    vy: 0,
    radius: 1.5,
    color: '#ffffff',
    life: 0,
    maxLife: 1,
    gravity: 0,
    trailLen: 0,
    trailX: Array<number>(12).fill(0),
    trailY: Array<number>(12).fill(0),
    trailHead: 0,
    trailCount: 0,
  };
}

function createFireworkSlot(): FireworkSlot {
  return {
    active: false,
    phase: 0,
    x: 0,
    docY: 0,
    vx: 0,
    vy: 0,
    docTargetY: 0,
    colorA: '#ffd76a',
    colorB: '#ff8fb8',
    trailX: Array<number>(10).fill(0),
    trailY: Array<number>(10).fill(0),
    trailHead: 0,
    trailCount: 0,
    flashLife: 0,
    type: 'peony',
    particles: Array.from({ length: Math.floor(MAX_FIREWORK_PARTICLES / MAX_FIREWORKS) }, createBurstParticle),
  };
}

function launchFirework(fw: FireworkSlot, w: number, h: number, scrollY: number) {
  fw.active = true;
  fw.phase = 0;
  fw.x = w * (0.12 + Math.random() * 0.76);
  fw.docY = h + 10 + scrollY;
  fw.vx = ((Math.random() - 0.5) * 60) * SEASON_SPEED.firework;
  fw.vy = (-(600 + Math.random() * 100)) * SEASON_SPEED.firework;
  fw.docTargetY = scrollY + h * (0.10 + Math.random() * 0.35);
  fw.trailHead = 0;
  fw.trailCount = 0;
  fw.flashLife = 0;
  const roll = Math.random();
  if (roll < 0.25) fw.type = 'peony';
  else if (roll < 0.45) fw.type = 'chrysanthemum';
  else if (roll < 0.6) fw.type = 'doubleRing';
  else if (roll < 0.75) fw.type = 'willow';
  else if (roll < 0.88) fw.type = 'palm';
  else fw.type = 'crackle';
  const i1 = Math.floor(Math.random() * FIREWORK_COLORS.length);
  let i2 = Math.floor(Math.random() * FIREWORK_COLORS.length);
  fw.colorA = FIREWORK_COLORS[i1];
  fw.colorB = Math.random() < 0.5 ? FIREWORK_COLORS[i1] : FIREWORK_COLORS[i2];
  for (const p of fw.particles) p.active = false;
}

function explodeFirework(fw: FireworkSlot) {
  fw.phase = 1;
  fw.flashLife = 0.3;
  let count: number, speedMin: number, speedMax: number, lifeMin: number, lifeMax: number, gravity: number, trailLen: number;
  if (fw.type === 'peony') {
    count = 90; speedMin = 180; speedMax = 280; lifeMin = 1.3; lifeMax = 1.9; gravity = 60; trailLen = 0;
  } else if (fw.type === 'chrysanthemum') {
    count = 110; speedMin = 160; speedMax = 260; lifeMin = 1.6; lifeMax = 2.4; gravity = 70; trailLen = 6;
  } else if (fw.type === 'doubleRing') {
    count = 120; speedMin = 160; speedMax = 240; lifeMin = 1.8; lifeMax = 2.6; gravity = 0; trailLen = 0;
  } else if (fw.type === 'willow') {
    count = 70; speedMin = 100; speedMax = 180; lifeMin = 2.8; lifeMax = 3.6; gravity = 140; trailLen = 10;
  } else if (fw.type === 'palm') {
    count = 60; speedMin = 140; speedMax = 220; lifeMin = 2.0; lifeMax = 2.8; gravity = 90; trailLen = 4;
  } else {
    count = 50; speedMin = 160; speedMax = 300; lifeMin = 0.4; lifeMax = 0.8; gravity = 0; trailLen = 0;
  }
  if (fw.type === 'willow') {
    fw.colorA = '#ffd76a';
    fw.colorB = '#ff9a4d';
  }
  const baseAngle = Math.random() * Math.PI * 2;
  let particleIndex = 0;
  for (let i = 0; i < count; i++) {
    const p = fw.particles[particleIndex % fw.particles.length];
    particleIndex++;
    if (!p) break;
    const speed = (speedMin + Math.random() * (speedMax - speedMin)) * SEASON_SPEED.firework;
    let angle: number;
    if (fw.type === 'doubleRing') {
      const ring = i % 2 === 0 ? baseAngle : baseAngle + Math.PI / count;
      angle = ring + (Math.floor(i / 2) / (count / 2)) * Math.PI * 2;
    } else if (fw.type === 'palm') {
      const arm = i % 7;
      const armAngle = baseAngle + (arm / 7) * Math.PI * 2;
      const spread = 0.5 + Math.random() * 0.4;
      angle = armAngle + (Math.random() - 0.5) * spread;
    } else if (fw.type === 'crackle') {
      angle = Math.random() * Math.PI * 2;
    } else {
      angle = Math.random() * Math.PI * 2;
    }
    p.active = true;
    p.x = fw.x;
    p.docY = fw.docY;
    p.vx = Math.cos(angle) * speed;
    p.vy = Math.sin(angle) * speed;
    p.radius = fw.type === 'crackle' ? 0.8 + Math.random() * 0.6 : 1.2 + Math.random() * 1.2;
    p.color = i % 2 === 0 ? fw.colorA : fw.colorB;
    p.maxLife = fw.type === 'crackle' ? 0.25 + Math.random() * 0.3 : (lifeMin + Math.random() * (lifeMax - lifeMin));
    p.life = p.maxLife;
    p.gravity = gravity;
    p.trailLen = trailLen;
    p.trailHead = 0;
    p.trailCount = 0;
  }
}

function updateBurstParticles(fw: FireworkSlot, dt: number) {
  for (const p of fw.particles) {
    if (!p.active) continue;
    if (p.trailLen > 0) {
      p.trailX[p.trailHead] = p.x;
      p.trailY[p.trailHead] = p.docY;
      p.trailHead = (p.trailHead + 1) % p.trailLen;
      if (p.trailCount < p.trailLen) p.trailCount++;
    }
    const drag = Math.exp(-1.2 * dt);
    p.vx *= drag;
    p.vy *= drag;
    p.vy += p.gravity * dt;
    p.x += p.vx * dt;
    p.docY += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) p.active = false;
  }
}

interface SpriteEntry {
  canvas: OffscreenCanvas;
  width: number;
  height: number;
}

interface SpriteCache {
  [key: string]: SpriteEntry;
}

function getSpriteSizeIndex(size: number): number {
  if (size < 18) return 0;
  if (size < 26) return 1;
  return 2;
}

function buildSpriteCache(dpr: number): SpriteCache {
  const cache: SpriteCache = {};
  const nightLighten = (hex: string): string => {
    const r = Math.min(255, parseInt(hex.slice(1, 3), 16) + 25);
    const g = Math.min(255, parseInt(hex.slice(3, 5), 16) + 25);
    const b = Math.min(255, parseInt(hex.slice(5, 7), 16) + 25);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  };

  const PAD = 1.16;

  const makeSprite = (extent: number, draw: (ctx2: CanvasRenderingContext2D, s: number) => void, drawSize: number): SpriteEntry | null => {
    const spriteSize = extent * PAD;
    const canvasPx = Math.ceil(extent * dpr * 2);
    const oc = new OffscreenCanvas(canvasPx, canvasPx);
    const ctx2 = oc.getContext('2d') as unknown as CanvasRenderingContext2D;
    if (!ctx2) return null;
    const scale = canvasPx / spriteSize;
    ctx2.scale(scale, scale);
    ctx2.translate(spriteSize / 2, spriteSize / 2);
    draw(ctx2, drawSize);
    return { canvas: oc, width: spriteSize, height: spriteSize };
  };

  const petalSizes = [12, 18, 24];
  const flowerSizes = [22, 30, 36];
  const baseSizes = [16, 22, 30];

  for (const size of flowerSizes) {
    for (let gi = 0; gi < SAKURA_GRADIENTS.length; gi++) {
      const [c1, c2] = SAKURA_GRADIENTS[gi];
      const [nc1, nc2] = [nightLighten(c1), nightLighten(c2)];
      for (const theme of ['day', 'night'] as const) {
        const [tc1, tc2] = theme === 'day' ? [c1, c2] : [nc1, nc2];
        const key = `sakura-flower-${gi}-${size}-${theme}`;
        const entry = makeSprite(size, (ctx2, s) => drawSakuraFlower(ctx2, s, tc1, tc2), size);
        if (!entry) continue;
        cache[key] = entry;
      }
    }
  }

  for (const size of petalSizes) {
    for (let gi = 0; gi < SAKURA_GRADIENTS.length; gi++) {
      const [c1, c2] = SAKURA_GRADIENTS[gi];
      const [nc1, nc2] = [nightLighten(c1), nightLighten(c2)];
      for (const theme of ['day', 'night'] as const) {
        const [tc1, tc2] = theme === 'day' ? [c1, c2] : [nc1, nc2];
        const key = `sakura-petal-${gi}-${size}-${theme}`;
        const entry = makeSprite(size, (ctx2, s) => drawSakuraLoosePetal(ctx2, s, tc1, tc2), size);
        if (!entry) continue;
        cache[key] = entry;
      }
    }
  }

  for (const size of baseSizes) {
    for (let ci = 0; ci < LEAF_COLORS.length; ci++) {
      const color = LEAF_COLORS[ci];
      const key = `momiji-${ci}-${size}-day`;
      const entry = makeSprite(size, (ctx2, s) => drawMomiji(ctx2, s, color), size);
      if (!entry) continue;
      cache[key] = entry;
      const keyNight = `momiji-${ci}-${size}-night`;
      const entryNight = makeSprite(size, (ctx2, s) => drawMomiji(ctx2, s, color), size);
      if (!entryNight) continue;
      cache[keyNight] = entryNight;
    }
    const key = `ginkgo-${size}`;
    const entry = makeSprite(size, (ctx2, s) => drawGinkgo(ctx2, s), size);
    if (!entry) continue;
    cache[key] = entry;
  }

  for (const size of baseSizes) {
    const key = `snow-crystal-${size}`;
    const entry = makeSprite(size, (ctx2, s) => {
      const cr = s * 0.5;
      ctx2.strokeStyle = '#ffffff';
      ctx2.lineWidth = Math.max(0.8, cr * 0.25);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx2.beginPath();
        ctx2.moveTo(0, 0);
        ctx2.lineTo(Math.cos(a) * cr, Math.sin(a) * cr);
        ctx2.stroke();
        for (let j = 1; j <= 3; j++) {
          const t = j / 4;
          ctx2.beginPath();
          ctx2.moveTo(Math.cos(a) * cr * t, Math.sin(a) * cr * t);
          const perp = a + Math.PI / 2;
          ctx2.lineTo(Math.cos(a) * cr * t + Math.cos(perp) * cr * 0.25, Math.sin(a) * cr * t + Math.sin(perp) * cr * 0.25);
          ctx2.stroke();
        }
      }
    }, size);
    if (!entry) continue;
    cache[key] = entry;

    const key2 = `snow-flake-${size}`;
    const extent2 = size * 2;
    const entry2 = makeSprite(extent2, (ctx2, s) => {
      const grad = ctx2.createRadialGradient(0, 0, 0, 0, 0, s);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx2.fillStyle = grad;
      ctx2.beginPath();
      ctx2.arc(0, 0, s, 0, Math.PI * 2);
      ctx2.fill();
    }, size);
    if (!entry2) continue;
    cache[key2] = entry2;
  }

  for (const size of baseSizes) {
    for (let bi = 0; bi < DRAGONFLY_BODY_COLORS.length; bi++) {
      const key = `dragonfly-${size}`;
      const extent = size * 2.2;
      const entry = makeSprite(extent, (ctx2, s) => {
        const wingLen = s * 0.9;
        const wingW = s * 0.18;
        const wing = 1;
        ctx2.fillStyle = 'rgba(255,255,255,0.55)';
        for (const side of [-1, 1]) {
          for (const off of [-0.15, 0.2]) {
            ctx2.save();
            ctx2.translate(s * off, side * s * 0.12);
            ctx2.scale(1, wing);
            ctx2.beginPath();
            ctx2.ellipse(0, side * s * 0.18, wingLen, wingW, side * 0.5, 0, Math.PI * 2);
            ctx2.fill();
            ctx2.restore();
          }
        }
        ctx2.strokeStyle = DRAGONFLY_BODY_COLORS[bi];
        ctx2.lineWidth = Math.max(1.5, s * 0.12);
        ctx2.beginPath();
        ctx2.moveTo(-s * 0.5, 0);
        ctx2.lineTo(s * 0.5, 0);
        ctx2.stroke();
        ctx2.fillStyle = DRAGONFLY_BODY_COLORS[bi];
        ctx2.beginPath();
        ctx2.arc(s * 0.5, 0, s * 0.12, 0, Math.PI * 2);
        ctx2.fill();
      }, size);
      if (!entry) continue;
      cache[key] = entry;
    }
  }

  for (const size of baseSizes) {
    for (let bi = 0; bi < BUTTERFLY_COLORS.length; bi++) {
      const key = `butterfly-${size}`;
      const extent = size * 2.2;
      const entry = makeSprite(extent, (ctx2, s) => {
        const wingLen = s * 0.85;
        const wingW = s * 0.2;
        const wing = 1;
        ctx2.fillStyle = BUTTERFLY_COLORS[bi];
        for (const side of [-1, 1]) {
          ctx2.save();
          ctx2.translate(s * 0.1, side * s * 0.15);
          ctx2.scale(1, wing);
          ctx2.beginPath();
          ctx2.ellipse(0, side * s * 0.2, wingLen, wingW, side * 0.4, 0, Math.PI * 2);
          ctx2.fill();
          ctx2.restore();
        }
        ctx2.strokeStyle = '#333';
        ctx2.lineWidth = Math.max(1, s * 0.1);
        ctx2.beginPath();
        ctx2.moveTo(-s * 0.4, 0);
        ctx2.lineTo(s * 0.4, 0);
        ctx2.stroke();
        ctx2.fillStyle = '#333';
        ctx2.beginPath();
        ctx2.arc(s * 0.4, 0, s * 0.1, 0, Math.PI * 2);
        ctx2.fill();
      }, size);
      if (!entry) continue;
      cache[key] = entry;
    }
  }

  for (const size of baseSizes) {
    const key = `firefly-glow-${size}`;
    const extent = size * 4;
    const entry = makeSprite(extent, (ctx2, s) => {
      const grad = ctx2.createRadialGradient(0, 0, 0, 0, 0, s * 2);
      grad.addColorStop(0, '#fff176');
      grad.addColorStop(1, 'rgba(255,241,118,0)');
      ctx2.fillStyle = grad;
      ctx2.beginPath();
      ctx2.arc(0, 0, s * 2, 0, Math.PI * 2);
      ctx2.fill();
    }, size);
    if (!entry) continue;
    cache[key] = entry;
  }

  for (const size of baseSizes) {
    const key = `firework-particle-${size}`;
    const extent = size * 2;
    const entry = makeSprite(extent, (ctx2, s) => {
      const grad = ctx2.createRadialGradient(0, 0, 0, 0, 0, s);
      grad.addColorStop(0, '#fff1c9');
      grad.addColorStop(0.5, '#ffd600');
      grad.addColorStop(1, 'rgba(255,214,0,0)');
      ctx2.fillStyle = grad;
      ctx2.beginPath();
      ctx2.arc(0, 0, s, 0, Math.PI * 2);
      ctx2.fill();
    }, size);
    if (!entry) continue;
    cache[key] = entry;
  }

  return cache;
}

function getSprite(cache: SpriteCache | null, key: string): SpriteEntry | null {
  if (!cache) return null;
  return cache[key] ?? null;
}

export const SeasonLayer = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number | undefined>(undefined);
  const lastTimeRef = useRef<number>(0);
  const dprRef = useRef(1);
  const cssWidthRef = useRef(0);
  const cssHeightRef = useRef(0);
  const docHRef = useRef(0);
  const scrollYRef = useRef(0);
  const prevScrollYRef = useRef(0);
  const resizeObserverRef = useRef<ResizeObserver | null>(null);
  const spriteCacheRef = useRef<SpriteCache | null>(null);
  const spriteReadyRef = useRef(false);
  const emaFrameTimeRef = useRef(16.67);
  const slowFrameCountRef = useRef(0);
  const qualityReducedRef = useRef(false);
  const [season, setSeason] = useState<Season>(
    () => (document.documentElement.getAttribute('data-season') as Season | null) ?? 'semi'
  );
  const [theme, setTheme] = useState<'day' | 'night'>(
    () => (document.documentElement.getAttribute('data-theme') === 'night' ? 'night' : 'day')
  );
  const [reducedMotion, setReducedMotion] = useState(false);
  const rainDrops = useRef<RainDrop[]>([]);
  const rainSplashes = useRef<RainSplash[]>([]);
  const snowFlakes = useRef<SnowFlake[]>([]);
  const petals = useRef<SakuraPetal[]>([]);
  const petalDrops = useRef<PetalDrop[]>([]);
  const leaves = useRef<FallingLeaf[]>([]);
  const dragonflies = useRef<Dragonfly[]>([]);
  const butterflies = useRef<Butterfly[]>([]);
  const fireflies = useRef<Firefly[]>([]);
  const fireworks = useRef<FireworkSlot[]>([]);
  const fwTimer = useRef(0);
  const fwNextLaunch = useRef(1.5);
  const fwInitialized = useRef(false);
  const fwFinalTimer = useRef(0);
  const fwFinalNext = useRef(20 + Math.random() * 10);
  const fwFinalCount = useRef(0);
  const lightning = useRef<LightningState>({
    active: false,
    flash: 0,
    timer: 0,
    nextStrike: 15 + Math.random() * 15,
  });

  const globalWind = useRef(0);
  const windTarget = useRef(0);
  const windChangeTime = useRef(0);
  const gustTimer = useRef(0);
  const gustStrength = useRef(0);
  const gustEndTime = useRef(0);

  const drawRain = useCallback((ctx: CanvasRenderingContext2D, dt: number, w: number, h: number, isNight: boolean, scrollY: number, docH: number) => {
    const nearColor = isNight ? 'rgba(190,215,255,0.5)' : 'rgba(70,110,160,0.4)';
    const farColor = isNight ? 'rgba(190,215,255,0.3)' : 'rgba(70,110,160,0.22)';
    const drawTop = -VIEWPORT_BUFFER;
    const drawBottom = h + VIEWPORT_BUFFER;
    const bandTop = scrollY - VIEWPORT_BUFFER;
    const bandHeight = h + VIEWPORT_BUFFER * 2;
    const bandBottom = bandTop + bandHeight;

      for (const drop of rainDrops.current) {
        if (!drop.active) continue;

        const prevDocY = drop.docY;
        drop.docY += drop.speed * dt;
        drop.x -= Math.tan(RAIN_ANGLE) * drop.speed * dt;

        const bandHeight = bandBottom - bandTop;
        if (bandHeight > 0) {
          const newY = wrapBand(drop.docY, bandTop, bandHeight);
          if (newY !== drop.docY) {
            drop.docY = newY;
            drop.x = Math.random() * (w + drop.length * 2) - drop.length;
          }
        }

        if (prevDocY <= docH && drop.docY > docH) {
          const s = rainSplashes.current.find((sp) => !sp.active);
          if (s) {
            s.active = true;
            s.x = drop.x;
            s.docY = docH;
            s.radius = 4 + Math.random() * 5;
            s.life = 0.3;
            s.maxLife = 0.3;
          }
        }

        if (drop.x < -drop.length * 2) {
          drop.x = Math.random() * (w + drop.length * 2) - drop.length;
        }

      const screenY = drop.docY - scrollY;
      if (screenY >= drawTop && screenY <= drawBottom) {
        ctx.beginPath();
        ctx.moveTo(drop.x, screenY);
        ctx.lineTo(
          drop.x + Math.sin(RAIN_ANGLE) * drop.length,
          screenY + Math.cos(RAIN_ANGLE) * drop.length
        );
        ctx.strokeStyle = drop.layer === 0 ? nearColor : farColor;
        ctx.lineWidth = drop.layer === 0 ? 2.5 : 1.8;
        ctx.stroke();
      }
    }

    for (const s of rainSplashes.current) {
      if (!s.active) continue;
      s.life -= dt;
      if (s.life <= 0) {
        s.active = false;
        continue;
      }
      const screenY = s.docY - scrollY;
      if (screenY >= drawTop && screenY <= drawBottom) {
        const alpha = s.life / s.maxLife;
        const r = s.radius * (1 - alpha * 0.3);
        ctx.beginPath();
        ctx.arc(s.x, screenY, r, Math.PI * 1.1, Math.PI * 1.9);
        ctx.strokeStyle = `rgba(200,220,255,${alpha * 0.7})`;
        ctx.lineWidth = 1.5 * alpha + 0.5;
        ctx.stroke();
      }
    }
  }, []);

  const drawSnow = useCallback((ctx: CanvasRenderingContext2D, dt: number, w: number, h: number, _isNight: boolean, scrollY: number) => {
    const cache = spriteCacheRef.current;
    if (!cache || !spriteReadyRef.current) return;
    const dpr = dprRef.current;

    const drawTop = -VIEWPORT_BUFFER;
    const drawBottom = h + VIEWPORT_BUFFER;
    const bandTop = scrollY - BAND_TOP_RATIO * h;
    const bandHeight = h * (BAND_BOTTOM_RATIO + BAND_TOP_RATIO);
    const bandBottom = bandTop + bandHeight;

    const baseSizes = [16, 22, 30];

    const now = performance.now();
    for (const flake of snowFlakes.current) {
      if (!flake.active) continue;

      flake.docY += flake.speed * dt;
      flake.x += Math.sin(now * 0.001 * flake.swaySpeed + flake.swayPhase) * flake.sway * dt;

      if (flake.isCrystal) {
        flake.crystalRotation += dt * 0.8 * SEASON_SPEED.snow;
      }

      const bandH = bandBottom - bandTop;
      if (bandH > 0) {
        const newY = wrapBand(flake.docY, bandTop, bandH);
        if (newY !== flake.docY) {
          flake.docY = newY;
          flake.x = Math.random() * w;
        }
      }

      if (flake.x < -flake.radius * 3) flake.x = w + flake.radius * 3;
      if (flake.x > w + flake.radius * 3) flake.x = -flake.radius * 3;

      const screenY = flake.docY - scrollY;
      if (screenY < drawTop || screenY > drawBottom) continue;

      const sizeIndex = getSpriteSizeIndex(flake.radius * 2);
      const baseSize = baseSizes[sizeIndex];

      if (flake.isCrystal) {
        const entry = getSprite(cache, `snow-crystal-${baseSize}`);
        if (!entry) continue;
        const sx = flake.radius / (baseSize * 0.5);
        const rot = flake.crystalRotation;
        const cos = Math.cos(rot);
        const sin = Math.sin(rot);
        const flutter = 1.0;
        const a = cos * sx;
        const b = sin * sx;
        const c = -sin * sx * flutter;
        const d = cos * sx * flutter;
        ctx.setTransform(dpr * a, dpr * b, dpr * c, dpr * d, dpr * flake.x, dpr * screenY);
        ctx.globalAlpha = flake.opacity;
        ctx.drawImage(entry.canvas, -entry.width / 2, -entry.height / 2, entry.width, entry.height);
        ctx.globalAlpha = 1;
      } else {
        const entry = getSprite(cache, `snow-flake-${baseSize}`);
        if (!entry) continue;
        const sx = (flake.radius * 2) / baseSize;
        const flutter = 1.0;
        const a = sx;
        const b = 0;
        const c = 0;
        const d = sx * flutter;
        ctx.setTransform(dpr * a, dpr * b, dpr * c, dpr * d, dpr * flake.x, dpr * screenY);
        ctx.globalAlpha = flake.opacity;
        ctx.drawImage(entry.canvas, -entry.width / 2, -entry.height / 2, entry.width, entry.height);
        ctx.globalAlpha = 1;
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, []);

  const updateLightning = useCallback((ctx: CanvasRenderingContext2D, dt: number, w: number, h: number, isNight: boolean) => {
    const state = lightning.current;

    if (state.active) {
      state.timer += dt;
      if (state.flash === 0 && state.timer > 0.12) {
        state.flash = 1;
        state.timer = 0;
      } else if (state.flash === 1 && state.timer > 0.14) {
        state.active = false;
        state.flash = 0;
        state.timer = 0;
        state.nextStrike = 15 + Math.random() * 15;
      }

      const opacity = state.flash === 0 ? (isNight ? 0.3 : 0.22) : (isNight ? 0.15 : 0.1);
      ctx.fillStyle = `rgba(200,220,255,${opacity})`;
      ctx.fillRect(0, 0, w, h);
    } else {
      state.timer += dt;
      if (state.timer >= state.nextStrike) {
        state.active = true;
        state.timer = 0;
      }
    }
  }, []);

  const updateSakura = useCallback((dt: number, w: number, h: number, scrollY: number) => {
    const now = performance.now();
    const bandTop = scrollY - VIEWPORT_BUFFER;
    const bandHeight = h + VIEWPORT_BUFFER * 2;
    const bandBottom = bandTop + bandHeight;

    if (now > windChangeTime.current) {
      windChangeTime.current = now + 3000 + Math.random() * 3000;
      windTarget.current = -10 + Math.random() * 35;
    }

    const windDiff = windTarget.current - globalWind.current;
    globalWind.current += windDiff * 0.05 * dt * 10;

    let gustAdd = 0;
    if (now < gustEndTime.current) {
      const gustProgress = (gustEndTime.current - now) / 3000;
      gustAdd = gustStrength.current * gustProgress * gustProgress;
    } else if (now > gustTimer.current) {
      gustTimer.current = now + 12000 + Math.random() * 13000;
      gustStrength.current = Math.random() * 90 * SEASON_SPEED.gust;
      gustEndTime.current = now + 3000;
    }

    for (const p of petals.current) {
      if (!p.active) continue;

      if (p.isWholeFlower) {
        p.flowerRotation += p.flowerRotSpeed * dt;
        p.docY += p.fallSpeed * dt;
        p.x += (globalWind.current + gustAdd) * dt * (0.5 + p.size / 80);

        p.petalShedTimer -= dt;
        if (p.petalShedTimer <= 0) {
          p.petalShedTimer = 3 + Math.random() * 5;
          const pd = petalDrops.current.find((d) => !d.active);
          if (pd) {
            pd.active = true;
            pd.x = p.x;
            pd.docY = p.docY;
            pd.vx = (Math.random() - 0.5) * 20;
            pd.vy = 60 + Math.random() * 40;
            pd.size = 6 + Math.random() * 8;
            pd.rotation = Math.random() * 360;
            pd.rotSpeed = (Math.random() - 0.5) * 60;
            pd.life = 0;
            pd.maxLife = 1.5 + Math.random() * 1.5;
          }
        }

        const bandHeight = bandBottom - bandTop;
        if (bandHeight > 0) {
          const newY = wrapBand(p.docY, bandTop, bandHeight);
          if (newY !== p.docY) {
            p.docY = newY;
            p.x = Math.random() * w;
            p.flowerRotation = Math.random() * 360;
            p.petalShedTimer = 2 + Math.random() * 4;
          }
        }
      } else {
        p.docY += p.fallSpeed * dt;
        p.x += (globalWind.current + gustAdd) * dt * (0.7 + p.size / 50);
        p.x += Math.sin(now * 0.001 * p.swaySpeed + p.flutterPhase) * p.swayAmp * dt * 2;
        p.rotation += p.rotSpeed * dt;

        const bandHeight = bandBottom - bandTop;
        if (bandHeight > 0) {
          const newY = wrapBand(p.docY, bandTop, bandHeight);
          if (newY !== p.docY) {
            p.docY = newY;
            p.x = Math.random() * w;
            p.rotation = Math.random() * 360;
          }
        }
      }
    }

    for (const pd of petalDrops.current) {
      if (!pd.active) continue;
      pd.x += pd.vx * dt;
      pd.docY += pd.vy * dt;
      pd.vy += 120 * dt;
      pd.rotation += pd.rotSpeed * dt;
      pd.life += dt;
      if (pd.life >= pd.maxLife) pd.active = false;
    }
  }, []);

const drawSakura = useCallback((ctx: CanvasRenderingContext2D, isNight: boolean, scrollY: number, h: number) => {
    const cache = spriteCacheRef.current;
    if (!cache || !spriteReadyRef.current) return;

    const now = performance.now();
    const drawTop = -60;
    const drawBottom = h + 60;
    const themeStr = isNight ? 'night' : 'day';

    const petalSizes = [12, 18, 24];
    const flowerSizes = [22, 30, 36];
    const dpr = dprRef.current;

    for (const p of petals.current) {
      if (!p.active) continue;

      const screenY = p.docY - scrollY;
      if (screenY < drawTop || screenY > drawBottom) continue;

      const flutter = Math.max(0.45, 0.45 + 0.55 * Math.abs(Math.cos(now * 0.002 + p.flutterPhase)));
      const vScale = flutter;
      const baseOpacity = isNight ? 0.8 : 0.9;

      if (p.isWholeFlower) {
        const sizeIndex = getSpriteSizeIndex(p.size);
        const baseSize = flowerSizes[sizeIndex];
        const entry = getSprite(cache, `sakura-flower-${p.gradientIndex}-${baseSize}-${themeStr}`);
        if (!entry) continue;
        const sx = p.size / baseSize;
        const rot = p.flowerRotation * Math.PI / 180;
        const cos = Math.cos(rot);
        const sin = Math.sin(rot);
        const a = cos * sx;
        const b = sin * sx;
        const c = -sin * sx * vScale;
        const d = cos * sx * vScale;
        ctx.setTransform(dpr * a, dpr * b, dpr * c, dpr * d, dpr * p.x, dpr * screenY);
        ctx.globalAlpha = baseOpacity;
        ctx.drawImage(entry.canvas, -entry.width / 2, -entry.height / 2, entry.width, entry.height);
        ctx.globalAlpha = 1;
      } else {
        const sizeIndex = getSpriteSizeIndex(p.size);
        const baseSize = petalSizes[sizeIndex];
        const entry = getSprite(cache, `sakura-petal-${p.gradientIndex}-${baseSize}-${themeStr}`);
        if (!entry) continue;
        const sx = p.size / baseSize;
        const rot = p.rotation * Math.PI / 180;
        const cos = Math.cos(rot);
        const sin = Math.sin(rot);
        const a = cos * sx;
        const b = sin * sx;
        const c = -sin * sx * vScale;
        const d = cos * sx * vScale;
        ctx.setTransform(dpr * a, dpr * b, dpr * c, dpr * d, dpr * p.x, dpr * screenY);
        ctx.globalAlpha = baseOpacity;
        ctx.drawImage(entry.canvas, -entry.width / 2, -entry.height / 2, entry.width, entry.height);
        ctx.globalAlpha = 1;
      }
    }

    for (const pd of petalDrops.current) {
      if (!pd.active) continue;
      const screenY = pd.docY - scrollY;
      if (screenY < drawTop || screenY > drawBottom) continue;
      const alpha = 1 - pd.life / pd.maxLife;
      const sizeIndex = getSpriteSizeIndex(pd.size);
      const baseSize = petalSizes[sizeIndex];
      const entry = getSprite(cache, `sakura-petal-${0}-${baseSize}-day`);
      if (entry) {
        const sx = pd.size / baseSize;
        const rot = pd.rotation * Math.PI / 180;
        const cos = Math.cos(rot);
        const sin = Math.sin(rot);
        const a = cos * sx;
        const b = sin * sx;
        const c = -sin * sx;
        const d = cos * sx;
        ctx.setTransform(dpr * a, dpr * b, dpr * c, dpr * d, dpr * pd.x, dpr * screenY);
        ctx.globalAlpha = alpha * 0.9;
        ctx.drawImage(entry.canvas, -entry.width / 2, -entry.height / 2, entry.width, entry.height);
        ctx.globalAlpha = 1;
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, []);

  const updateLeaves = useCallback((dt: number, w: number, h: number, scrollY: number) => {
    const now = performance.now();
    const bandTop = scrollY - VIEWPORT_BUFFER;
    const bandHeight = h + VIEWPORT_BUFFER * 2;
    const bandBottom = bandTop + bandHeight;

    if (now > windChangeTime.current) {
      windChangeTime.current = now + 3000 + Math.random() * 3000;
      windTarget.current = -10 + Math.random() * 35;
    }

    const windDiff = windTarget.current - globalWind.current;
    globalWind.current += windDiff * 0.05 * dt * 10;

    let gustAdd = 0;
    if (now < gustEndTime.current) {
      const gustProgress = (gustEndTime.current - now) / 3000;
      gustAdd = gustStrength.current * gustProgress * gustProgress;
    } else if (now > gustTimer.current) {
      gustTimer.current = now + 12000 + Math.random() * 13000;
      gustStrength.current = Math.random() * 90 * SEASON_SPEED.gust;
      gustEndTime.current = now + 3000;
    }

    for (const leaf of leaves.current) {
      if (!leaf.active) continue;

      leaf.docY += leaf.fallSpeed * dt;
      leaf.x += (globalWind.current + gustAdd) * dt * 0.6;
      leaf.vortexTimer -= dt;

      if (leaf.vortexTimer <= 0 && Math.random() < 0.003 * dt * 60) {
        leaf.vortexTimer = 2 + Math.random() * 2;
        leaf.vortexStrength = 40 + Math.random() * 60;
      }

      if (leaf.vortexTimer > 0) {
        const vortexProgress = 1 - leaf.vortexTimer / 2;
        const vortexAngle = vortexProgress * Math.PI * 4;
        leaf.x += Math.cos(vortexAngle) * leaf.vortexStrength * dt * 0.5;
        leaf.docY -= Math.sin(vortexAngle) * leaf.vortexStrength * dt * 0.3;
      }

      const bandHeight = bandBottom - bandTop;
      if (bandHeight > 0) {
        const newY = wrapBand(leaf.docY, bandTop, bandHeight);
        if (newY !== leaf.docY) {
          leaf.docY = newY;
          leaf.x = Math.random() * w;
        }
      }
      if (leaf.x < -50) leaf.x = w + 50;
      else if (leaf.x > w + 50) leaf.x = -50;
    }
  }, []);

  const drawLeaves = useCallback((ctx: CanvasRenderingContext2D, isNight: boolean, scrollY: number, h: number) => {
    const cache = spriteCacheRef.current;
    if (!cache || !spriteReadyRef.current) return;

    const now = performance.now();
    const baseOpacity = isNight ? 0.8 : 0.92;
    const drawTop = -60;
    const drawBottom = h + 60;
    const dpr = dprRef.current;

    const baseSizes = [16, 22, 30];

    for (const leaf of leaves.current) {
      if (!leaf.active) continue;

      const screenY = leaf.docY - scrollY;
      if (screenY < drawTop || screenY > drawBottom) continue;

      const sway = Math.sin(now * 0.001 * leaf.swaySpeed + leaf.swayPhase) * leaf.swayAmp;
      const flutter = Math.max(0.45, 0.55 + 0.45 * Math.cos(now * 0.003 + leaf.flutterPhase));
      const rotation = sway * 0.012;

      const sizeIndex = getSpriteSizeIndex(leaf.size);
      const baseSize = baseSizes[sizeIndex];

      const leafType = leaf.kind === 0 ? 'momiji' : 'ginkgo';
      const entry = getSprite(cache, `${leafType}-${baseSize}`);
      if (!entry) continue;

      const sx = leaf.size / baseSize;
      const rot = rotation;
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      const a = cos * sx;
      const b = sin * sx;
      const c = -sin * sx * flutter;
      const d = cos * sx * flutter;
      ctx.setTransform(dpr * a, dpr * b, dpr * c, dpr * d, dpr * (leaf.x + sway), dpr * screenY);
      ctx.globalAlpha = baseOpacity;
      ctx.drawImage(entry.canvas, -entry.width / 2, -entry.height / 2, entry.width, entry.height);
      ctx.globalAlpha = 1;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, []);

  const updateFireworks = useCallback((dt: number, w: number, h: number, scrollY: number) => {
    fwTimer.current += dt;
    fwFinalTimer.current += dt;

    let activeCount = 0;
    for (const fw of fireworks.current) {
      if (fw.active) activeCount++;
    }

    if (fwFinalTimer.current >= fwFinalNext.current) {
      fwFinalTimer.current = 0;
      fwFinalNext.current = 20 + Math.random() * 10;
      fwFinalCount.current = 8 + Math.floor(Math.random() * 3);
    }

    if (fwTimer.current >= fwNextLaunch.current) {
      const isFinal = fwFinalCount.current > 0;
      const free = fireworks.current.find((f) => !f.active);
      if (free && (activeCount < MAX_FIREWORKS || isFinal)) {
        launchFirework(free, w, h, scrollY);
        fwTimer.current = 0;
        fwNextLaunch.current = isFinal ? 0.2 : (0.45 + Math.random() * 0.45);
        if (isFinal) fwFinalCount.current--;
      } else if (!isFinal) {
        fwNextLaunch.current = 0.45 + Math.random() * 0.45;
      }
    }

    for (const fw of fireworks.current) {
      if (!fw.active) continue;

      if (fw.phase === 0) {
        fw.trailX[fw.trailHead] = fw.x;
        fw.trailY[fw.trailHead] = fw.docY;
        fw.trailHead = (fw.trailHead + 1) % fw.trailX.length;
        if (fw.trailCount < fw.trailX.length) fw.trailCount++;

        fw.x += fw.vx * dt;
        fw.docY += fw.vy * dt;
        fw.vy += 120 * dt;
        fw.vx *= Math.exp(-0.5 * dt);

        if (fw.docY <= fw.docTargetY || fw.vy >= 0) {
          explodeFirework(fw);
        }
      } else {
        updateBurstParticles(fw, dt);
        if (fw.flashLife > 0) fw.flashLife = Math.max(0, fw.flashLife - dt);

        let alive = fw.flashLife > 0;
        if (!alive) {
          for (const p of fw.particles) {
            if (p.active) {
              alive = true;
              break;
            }
          }
        }
        if (!alive) fw.active = false;
      }
    }
  }, []);

  const drawFireworks = useCallback((ctx: CanvasRenderingContext2D, scrollY: number, h: number) => {
    const cache = spriteCacheRef.current;
    if (!cache || !spriteReadyRef.current) return;

    ctx.globalCompositeOperation = 'lighter';
    const drawTop = -60;
    const drawBottom = h + 60;

    for (const fw of fireworks.current) {
      if (!fw.active) continue;

      const screenY = fw.docY - scrollY;

      if (fw.phase === 0) {
        if (screenY < drawTop || screenY > drawBottom) continue;

        for (let i = 0; i < fw.trailCount; i++) {
          const idx = (fw.trailHead - fw.trailCount + i + fw.trailX.length) % fw.trailX.length;
          const trailScreenY = fw.trailY[idx] - scrollY;
          if (trailScreenY < drawTop || trailScreenY > drawBottom) continue;
          ctx.globalAlpha = ((i + 1) / fw.trailCount) * 0.8;
          ctx.fillStyle = '#fff1c9';
          ctx.beginPath();
          ctx.arc(fw.trailX[idx], trailScreenY, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = '#fff1c9';
        ctx.beginPath();
        ctx.arc(fw.x, screenY, 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        if (fw.flashLife > 0 && screenY >= drawTop && screenY <= drawBottom) {
          const a = 0.3 * (fw.flashLife / 0.3);
          const grad = ctx.createRadialGradient(fw.x, screenY, 0, fw.x, screenY, 160);
          grad.addColorStop(0, `rgba(255,255,240,${a})`);
          grad.addColorStop(1, 'rgba(255,255,240,0)');
          ctx.globalAlpha = 1;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(fw.x, screenY, 160, 0, Math.PI * 2);
          ctx.fill();
        }

        for (const p of fw.particles) {
          if (!p.active) continue;
          const pScreenY = p.docY - scrollY;
          if (pScreenY < drawTop || pScreenY > drawBottom) continue;
          const alpha = Math.pow(p.life / p.maxLife, 1.5);

          if (p.trailLen > 0) {
            for (let i = 0; i < p.trailCount; i++) {
              const idx = (p.trailHead - p.trailCount + i + p.trailLen) % p.trailLen;
              const tScreenY = p.trailY[idx] - scrollY;
              if (tScreenY < drawTop || tScreenY > drawBottom) continue;
              ctx.globalAlpha = alpha * ((i + 1) / p.trailCount) * 0.6;
              ctx.fillStyle = p.color;
              ctx.beginPath();
              ctx.arc(p.trailX[idx], tScreenY, p.radius * 0.8, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          const sizeIndex = getSpriteSizeIndex(p.radius * 2);
          const sizes = [16, 22, 30];
          const baseSize = sizes[sizeIndex];

          const entry = getSprite(cache, `firework-particle-${baseSize}`);
          if (entry) {
            const dpr = dprRef.current;
            const sx = (p.radius * 2) / baseSize;
            const rot = 0;
            const cos = Math.cos(rot);
            const sin = Math.sin(rot);
            const flutter = 1.0;
            const a = cos * sx;
            const b = sin * sx;
            const c = -sin * sx * flutter;
            const d = cos * sx * flutter;
            ctx.setTransform(dpr * a, dpr * b, dpr * c, dpr * d, dpr * p.x, dpr * pScreenY);
            ctx.globalAlpha = alpha;
            ctx.drawImage(entry.canvas, -entry.width / 2, -entry.height / 2, entry.width, entry.height);
            ctx.globalAlpha = 1;
          } else {
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, pScreenY, p.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0);
  }, []);

  const updateDragonflies = useCallback((dt: number, w: number, h: number, scrollY: number) => {
    const bandTop = scrollY - VIEWPORT_BUFFER;
    const bandHeight = h + VIEWPORT_BUFFER * 2;
    const bandBottom = bandTop + bandHeight;

    for (const d of dragonflies.current) {
      if (!d.active) continue;

      d.dirTimer -= dt;
      if (d.dirTimer <= 0) {
        d.dirTimer = 1 + Math.random() * 2;
        const angle = Math.random() * Math.PI * 2;
        const speed = (30 + Math.random() * 40) * SEASON_SPEED.insect;
        d.targetVx = Math.cos(angle) * speed;
        d.targetVy = Math.sin(angle) * speed;
      }

      const ease = Math.min(1, dt * 1.5);
      d.vx += (d.targetVx - d.vx) * ease;
      d.vy += (d.targetVy - d.vy) * ease;
      d.x += d.vx * dt;
      d.docY += d.vy * dt;
      d.wingPhase += dt * 40;

      if (d.x < -30) d.x = w + 30;
      else if (d.x > w + 30) d.x = -30;

      const bandHeight = bandBottom - bandTop;
      if (bandHeight > 0) {
        const newY = wrapBand(d.docY, bandTop, bandHeight);
        if (newY !== d.docY) {
          d.docY = newY;
          d.x = Math.random() * w;
        }
      }
    }
  }, []);

  const drawDragonflies = useCallback((ctx: CanvasRenderingContext2D, scrollY: number, h: number) => {
    const cache = spriteCacheRef.current;
    if (!cache || !spriteReadyRef.current) return;

    const drawTop = -60;
    const drawBottom = h + 60;
    const dpr = dprRef.current;

    const baseSizes = [16, 22, 30];

    for (const d of dragonflies.current) {
      if (!d.active) continue;

      const screenY = d.docY - scrollY;
      if (screenY < drawTop || screenY > drawBottom) continue;

      const angle = Math.atan2(d.vy, d.vx);

      const sizeIndex = getSpriteSizeIndex(d.size);
      const baseSize = baseSizes[sizeIndex];

      const entry = getSprite(cache, `dragonfly-${baseSize}`);
      if (!entry) continue;

      const sx = d.size / baseSize;
      const rot = angle;
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      const flutter = 1.0;
      const a = cos * sx;
      const b = sin * sx;
      const c = -sin * sx * flutter;
      const d2 = cos * sx * flutter;
      ctx.setTransform(dpr * a, dpr * b, dpr * c, dpr * d2, dpr * d.x, dpr * screenY);
      ctx.globalAlpha = 0.55;
      ctx.drawImage(entry.canvas, -entry.width / 2, -entry.height / 2, entry.width, entry.height);
      ctx.globalAlpha = 1;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0);
  }, []);

  const updateButterflies = useCallback((dt: number, w: number, h: number, scrollY: number) => {
    const bandTop = scrollY - VIEWPORT_BUFFER;
    const bandHeight = h + VIEWPORT_BUFFER * 2;
    const bandBottom = bandTop + bandHeight;

    for (const b of butterflies.current) {
      if (!b.active) continue;

      b.dirTimer -= dt;
      if (b.dirTimer <= 0) {
        b.dirTimer = 1.5 + Math.random() * 2.5;
        const angle = Math.random() * Math.PI * 2;
        const speed = (20 + Math.random() * 30) * SEASON_SPEED.insect;
        b.targetVx = Math.cos(angle) * speed;
        b.targetVy = Math.sin(angle) * speed;
      }

      const ease = Math.min(1, dt * 1.2);
      b.vx += (b.targetVx - b.vx) * ease;
      b.vy += (b.targetVy - b.vy) * ease;
      b.wavePhase += dt * 3;
      b.x += b.vx * dt + Math.sin(b.wavePhase) * 15 * dt;
      b.docY += b.vy * dt + Math.cos(b.wavePhase * 0.7) * 10 * dt;
      b.wingPhase += dt * 30;

      if (b.x < -30) b.x = w + 30;
      else if (b.x > w + 30) b.x = -30;

      const bandHeight = bandBottom - bandTop;
      if (bandHeight > 0) {
        const newY = wrapBand(b.docY, bandTop, bandHeight);
        if (newY !== b.docY) {
          b.docY = newY;
          b.x = Math.random() * w;
        }
      }
    }
  }, []);

  const drawButterflies = useCallback((ctx: CanvasRenderingContext2D, scrollY: number, h: number) => {
    const cache = spriteCacheRef.current;
    if (!cache || !spriteReadyRef.current) return;

    const drawTop = -60;
    const drawBottom = h + 60;
    const dpr = dprRef.current;

    const baseSizes = [16, 22, 30];

    for (const b of butterflies.current) {
      if (!b.active) continue;

      const screenY = b.docY - scrollY;
      if (screenY < drawTop || screenY > drawBottom) continue;

      const angle = Math.atan2(b.vy, b.vx);

      const sizeIndex = getSpriteSizeIndex(b.size);
      const baseSize = baseSizes[sizeIndex];

      const entry = getSprite(cache, `butterfly-${baseSize}`);
      if (!entry) continue;

      const sx = b.size / baseSize;
      const rot = angle;
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      const flutter = 1.0;
      const a = cos * sx;
      const b2 = sin * sx;
      const c = -sin * sx * flutter;
      const d2 = cos * sx * flutter;
      ctx.setTransform(dpr * a, dpr * b2, dpr * c, dpr * d2, dpr * b.x, dpr * screenY);
      ctx.drawImage(entry.canvas, -entry.width / 2, -entry.height / 2, entry.width, entry.height);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, []);

  const updateFireflies = useCallback((dt: number, w: number, h: number, scrollY: number) => {
    const bandTop = scrollY - VIEWPORT_BUFFER;
    const bandHeight = h + VIEWPORT_BUFFER * 2;
    const bandBottom = bandTop + bandHeight;

    for (const f of fireflies.current) {
      if (!f.active) continue;

      f.dirTimer -= dt;
      if (f.dirTimer <= 0) {
        f.dirTimer = 2 + Math.random() * 3;
        const angle = Math.random() * Math.PI * 2;
        const speed = (15 + Math.random() * 25) * SEASON_SPEED.firefly;
        f.vx = Math.cos(angle) * speed;
        f.vy = Math.sin(angle) * speed;
      }

      f.x += f.vx * dt;
      f.docY += f.vy * dt;
      f.pulsePhase += dt * 4;

      if (f.x < -20) f.x = w + 20;
      else if (f.x > w + 20) f.x = -20;

      const bandHeight = bandBottom - bandTop;
      if (bandHeight > 0) {
        const newY = wrapBand(f.docY, bandTop, bandHeight);
        if (newY !== f.docY) {
          f.docY = newY;
          f.x = Math.random() * w;
        }
      }
    }
  }, []);

  const drawFireflies = useCallback((ctx: CanvasRenderingContext2D, scrollY: number, h: number) => {
    const cache = spriteCacheRef.current;
    if (!cache || !spriteReadyRef.current) return;

    const now = performance.now();
    const drawTop = -60;
    const drawBottom = h + 60;
    const dpr = dprRef.current;

    const baseSizes = [16, 22, 30];

    for (const f of fireflies.current) {
      if (!f.active) continue;

      const screenY = f.docY - scrollY;
      if (screenY < drawTop || screenY > drawBottom) continue;

      const pulse = 0.5 + 0.5 * Math.sin(f.pulsePhase + now * 0.003);
      const alpha = 0.4 + pulse * 0.6;

      const sizeIndex = getSpriteSizeIndex(f.size * 2);
      const baseSize = baseSizes[sizeIndex];

      const entry = getSprite(cache, `firefly-glow-${baseSize}`);
      if (!entry) continue;

      const sx = (f.size * 2) / baseSize;
      const rot = 0;
      const cos = Math.cos(rot);
      const sin = Math.sin(rot);
      const flutter = 1.0;
      const a = cos * sx;
      const b = sin * sx;
      const c = -sin * sx * flutter;
      const d = cos * sx * flutter;
      ctx.setTransform(dpr * a, dpr * b, dpr * c, dpr * d, dpr * f.x, dpr * screenY);
      ctx.globalAlpha = alpha;
      ctx.drawImage(entry.canvas, -entry.width / 2, -entry.height / 2, entry.width, entry.height);
      ctx.globalAlpha = 1;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }, []);

  const updateDocHeight = useCallback(() => {
    docHRef.current = document.documentElement.scrollHeight;
  }, []);

  const resize = useCallback(() => {
    const d = Math.min(window.devicePixelRatio, MAX_DPR);
    const W = document.documentElement.clientWidth;
    const H = window.innerHeight;

    dprRef.current = d;
    cssWidthRef.current = W;
    cssHeightRef.current = H;
    updateDocHeight();
    scrollYRef.current = window.scrollY;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = Math.round(W * d);
    canvas.height = Math.round(H * d);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(d, 0, 0, d, 0, 0);

    spriteCacheRef.current = buildSpriteCache(d);
    spriteReadyRef.current = true;

    const widthScale = Math.min(1.25, Math.max(0.85, W / 1280));
    const scrollY = scrollYRef.current;
    const bandTop = scrollY - BAND_TOP_RATIO * H;
    const bandHeight = H * (BAND_BOTTOM_RATIO + BAND_TOP_RATIO);
    const spawnDocY = () => bandTop + Math.random() * bandHeight;

    const perRain = Math.min(MAX_RAIN, Math.max(MIN_RAIN, Math.round(480 * widthScale)));
    const totalRain = Math.max(perRain, Math.min(perRain * 2, 1100));
    rainDrops.current = Array.from({ length: totalRain }, (_, i) => ({
      x: Math.random() * W,
      docY: spawnDocY(),
      length: 20 + Math.random() * 24,
      speed: FALL_SPEED.hujan,
      opacity: i < totalRain / 2 ? 0.4 : 0.2,
      layer: i < totalRain / 2 ? 0 : 1,
      active: season === 'hujan',
    }));

    rainSplashes.current = Array.from({ length: Math.max(24, Math.floor(totalRain / 6)) }, () => ({
      active: false,
      x: 0,
      docY: 0,
      radius: 0,
      life: 0,
      maxLife: 0.3,
    }));

    const perSnow = Math.min(MAX_SNOW, Math.max(MIN_SNOW, Math.round(420 * widthScale)));
    const totalSnow = Math.max(perSnow, Math.min(perSnow * 2, 960));
    snowFlakes.current = Array.from({ length: totalSnow }, () => {
      const isCrystal = Math.random() < 0.15;
      const sizeRoll = Math.random();
      const sizeMult = sizeRoll < 0.33 ? SIZE_MULTIPLIER.small : sizeRoll < 0.66 ? SIZE_MULTIPLIER.medium : SIZE_MULTIPLIER.large;
      return {
        x: Math.random() * W,
        docY: spawnDocY(),
        radius: isCrystal ? 6 + Math.random() * 5 : 2.5 + Math.random() * 4,
        speed: FALL_SPEED.salju * sizeMult,
        sway: (10 + Math.random() * 30) * SEASON_SPEED.snow,
        swaySpeed: 0.5 + Math.random() * 1.5,
        swayPhase: Math.random() * Math.PI * 2,
        opacity: isCrystal ? 0.8 : (Math.random() < 0.5 ? 0.9 : 0.45),
        active: season === 'salju',
        isCrystal,
        crystalRotation: Math.random() * Math.PI * 2,
      };
    });

    const perPetals = Math.min(MAX_PETALS, Math.max(MIN_PETALS, Math.round(230 * widthScale)));
    const totalPetals = Math.max(perPetals, Math.min(perPetals * 2, 560));
    petals.current = Array.from({ length: totalPetals }, () => {
      const sizeRoll = Math.random();
      const sizeMult = sizeRoll < 0.33 ? SIZE_MULTIPLIER.small : sizeRoll < 0.66 ? SIZE_MULTIPLIER.medium : SIZE_MULTIPLIER.large;
      return {
        x: Math.random() * W,
        docY: spawnDocY(),
        size: 22 + Math.random() * 14,
        fallSpeed: FALL_SPEED.semi * sizeMult,
        swayAmp: (20 + Math.random() * 40) * SEASON_SPEED.sakura,
        swaySpeed: 0.5 + Math.random() * 1.5,
        rotation: Math.random() * 360,
        rotSpeed: ((Math.random() - 0.5) * 20) * SEASON_SPEED.sakura,
        flutterPhase: Math.random() * Math.PI * 2,
        gradientIndex: Math.floor(Math.random() * SAKURA_GRADIENTS.length),
        active: season === 'semi',
        isWholeFlower: Math.random() < 0.35,
        flowerRotation: Math.random() * 360,
        flowerRotSpeed: ((Math.random() - 0.5) * 30) * SEASON_SPEED.sakura,
        petalShedTimer: 2 + Math.random() * 4,
      };
    });

    petalDrops.current = Array.from({ length: Math.floor(totalPetals * 0.35) }, () => ({
      active: false,
      x: 0,
      docY: 0,
      vx: 0,
      vy: 0,
      size: 0,
      rotation: 0,
      rotSpeed: 0,
      life: 0,
      maxLife: 0,
    }));

    lightning.current.nextStrike = 15 + Math.random() * 15;

    const perLeaves = Math.min(MAX_LEAVES, Math.max(MIN_LEAVES, Math.round(175 * widthScale)));
    const totalLeaves = Math.max(perLeaves, Math.min(perLeaves * 2, 400));
    leaves.current = Array.from({ length: totalLeaves }, () => {
      const sizeRoll = Math.random();
      const sizeMult = sizeRoll < 0.33 ? SIZE_MULTIPLIER.small : sizeRoll < 0.66 ? SIZE_MULTIPLIER.medium : SIZE_MULTIPLIER.large;
      return {
        x: Math.random() * W,
        docY: spawnDocY(),
        size: 26 + Math.random() * 20,
        kind: (Math.random() < 0.6 ? 0 : 1) as 0 | 1,
        colorIndex: Math.floor(Math.random() * LEAF_COLORS.length),
        fallSpeed: FALL_SPEED.gugur * sizeMult,
        swayAmp: (25 + Math.random() * 45) * SEASON_SPEED.leaf,
        swaySpeed: 0.5 + Math.random() * 1.5,
        swayPhase: Math.random() * Math.PI * 2,
        flutterPhase: Math.random() * Math.PI * 2,
        active: season === 'gugur',
        vortexTimer: 0,
        vortexStrength: 0,
      };
    });

    dragonflies.current = Array.from({ length: MAX_DRAGONFLIES }, () => ({
      x: Math.random() * W,
      docY: spawnDocY(),
      vx: 0,
      vy: 0,
      size: 16 + Math.random() * 8,
      bodyColor: DRAGONFLY_BODY_COLORS[Math.floor(Math.random() * DRAGONFLY_BODY_COLORS.length)],
      wingPhase: Math.random() * Math.PI * 2,
      dirTimer: Math.random() * 3,
      targetVx: 0,
      targetVy: 0,
      active: season === 'panas' && theme === 'day',
    }));

    butterflies.current = Array.from({ length: MAX_BUTTERFLIES }, () => ({
      x: Math.random() * W,
      docY: spawnDocY(),
      vx: 0,
      vy: 0,
      size: 14 + Math.random() * 8,
      color: BUTTERFLY_COLORS[Math.floor(Math.random() * BUTTERFLY_COLORS.length)],
      wingPhase: Math.random() * Math.PI * 2,
      wavePhase: Math.random() * Math.PI * 2,
      dirTimer: Math.random() * 3,
      targetVx: 0,
      targetVy: 0,
      active: season === 'panas' && theme === 'day',
    }));

    fireflies.current = Array.from({ length: MAX_FIREFLIES }, () => ({
      x: Math.random() * W,
      docY: spawnDocY(),
      vx: 0,
      vy: 0,
      size: 2 + Math.random() * 3,
      pulsePhase: Math.random() * Math.PI * 2,
      dirTimer: Math.random() * 3,
      active: season === 'panas' && theme === 'night',
    }));

    fireworks.current = Array.from({ length: MAX_FIREWORKS }, createFireworkSlot);
    fwTimer.current = 0;
    fwNextLaunch.current = 0.5 + Math.random() * 0.4;
    fwFinalTimer.current = 0;
    fwFinalNext.current = 20 + Math.random() * 10;
    fwFinalCount.current = 0;
    fwInitialized.current = true;
  }, [season, theme, updateDocHeight]);

  const redistributeOnDocHChange = useCallback(() => {
    docHRef.current = document.documentElement.scrollHeight;
  }, []);

  const onScroll = useCallback(() => {
    const newScrollY = window.scrollY;
    prevScrollYRef.current = newScrollY;
    scrollYRef.current = newScrollY;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const mqHandler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', mqHandler);

    const observer = new MutationObserver(() => {
      const t = document.documentElement.getAttribute('data-theme');
      if (t === 'day' || t === 'night') setTheme(t);
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const initialTheme = document.documentElement.getAttribute('data-theme') as 'day' | 'night' | null;
    setTheme(initialTheme ?? 'day');

    const seasonAttr = document.documentElement.getAttribute('data-season') as Season | null;
    if (seasonAttr) setSeason(seasonAttr);
    const seasonObserver = new MutationObserver(() => {
      const s = document.documentElement.getAttribute('data-season') as Season | null;
      if (s) setSeason(s);
    });
    seasonObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-season'] });

    const ro = new ResizeObserver(() => {
      redistributeOnDocHChange();
    });
    ro.observe(document.body);
    resizeObserverRef.current = ro;

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('load', resize);
    window.addEventListener('scroll', onScroll, { passive: true });

    let vp: VisualViewport | undefined;
    if (window.visualViewport) {
      vp = window.visualViewport;
      vp.addEventListener('resize', resize);
    }

    const animate = (time: number) => {
      const frameStart = performance.now();
      
      if (document.hidden) {
        rafRef.current = requestAnimationFrame(animate);
        return;
      }

      const dt = Math.min((time - lastTimeRef.current) / 1000, 0.05);
      lastTimeRef.current = time;

      const W = cssWidthRef.current;
      const H = cssHeightRef.current;
      const scrollY = scrollYRef.current;
      const docH = docHRef.current;
      const isNight = theme === 'night';

      ctx.setTransform(dprRef.current, 0, 0, dprRef.current, 0, 0);
      ctx.clearRect(0, 0, W, H);

      if (season === 'hujan' && !reducedMotion) {
        drawRain(ctx, dt, W, H, isNight, scrollY, docH);
      }

      if (season === 'salju') {
        drawSnow(ctx, dt, W, H, isNight, scrollY);
      }

      if (season === 'hujan' && !reducedMotion) {
        updateLightning(ctx, dt, W, H, isNight);
      }

      if (season === 'semi' && !reducedMotion) {
        updateSakura(dt, W, H, scrollY);
        drawSakura(ctx, isNight, scrollY, H);
      }

      if (season === 'gugur' && !reducedMotion) {
        updateLeaves(dt, W, H, scrollY);
        drawLeaves(ctx, isNight, scrollY, H);
      }

      if (season === 'panas') {
        if (isNight) {
          if (!fwInitialized.current) {
            fwInitialized.current = true;
            fwTimer.current = 0;
            fwNextLaunch.current = 0.45 + Math.random() * 0.45;
            for (const fw of fireworks.current) fw.active = false;
          }
          if (!reducedMotion) {
            updateFireworks(dt, W, H, scrollY);
            drawFireworks(ctx, scrollY, H);
            updateFireflies(dt, W, H, scrollY);
            drawFireflies(ctx, scrollY, H);
          }
        } else {
          fwInitialized.current = false;
          ctx.fillStyle = HEAT_SHIMMER_COLOR;
          ctx.fillRect(0, 0, W, H);
          if (!reducedMotion) {
            updateDragonflies(dt, W, H, scrollY);
            drawDragonflies(ctx, scrollY, H);
            updateButterflies(dt, W, H, scrollY);
            drawButterflies(ctx, scrollY, H);
          }
        }
      } else {
        fwInitialized.current = false;
      }

      // Adaptive quality EMA
      const frameTime = performance.now() - frameStart;
      const ema = emaFrameTimeRef.current;
      emaFrameTimeRef.current = ema * 0.9 + frameTime * 0.1;

      // Quality adaptation
      if (!qualityReducedRef.current && emaFrameTimeRef.current > ADAPTIVE_QUALITY_THRESHOLD_MS) {
        slowFrameCountRef.current++;
        if (slowFrameCountRef.current >= ADAPTIVE_QUALITY_FRAMES) {
          qualityReducedRef.current = true;
          // Reduce particle counts
          const reduce = (arr: any[]) => {
            for (const p of arr) {
              if (p.active && Math.random() < ADAPTIVE_QUALITY_REDUCTION) {
                p.active = false;
              }
            }
          };
          reduce(rainDrops.current);
          reduce(snowFlakes.current);
          reduce(petals.current);
          reduce(leaves.current);
          reduce(dragonflies.current);
          reduce(butterflies.current);
          reduce(fireflies.current);
        }
      } else if (qualityReducedRef.current && emaFrameTimeRef.current < ADAPTIVE_QUALITY_THRESHOLD_MS * 0.8) {
        slowFrameCountRef.current = Math.max(0, slowFrameCountRef.current - 2);
        if (slowFrameCountRef.current === 0) {
          qualityReducedRef.current = false;
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    lastTimeRef.current = performance.now();
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      mq.removeEventListener('change', mqHandler);
      observer.disconnect();
      seasonObserver.disconnect();
      if (resizeObserverRef.current) resizeObserverRef.current.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('load', resize);
      window.removeEventListener('scroll', onScroll);
      if (vp) vp.removeEventListener('resize', resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [drawRain, drawSnow, updateLightning, updateSakura, drawSakura, updateLeaves, drawLeaves, updateFireworks, drawFireworks, updateDragonflies, drawDragonflies, updateButterflies, drawButterflies, updateFireflies, drawFireflies, season, theme, reducedMotion, resize, redistributeOnDocHChange, onScroll]);

  const portalRoot = typeof document !== 'undefined' ? document.body : null;

  if (!portalRoot) return null;

  return createPortal(
    <Fragment>
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 50,
        }}
        aria-hidden="true"
      />
    </Fragment>,
    portalRoot
  );
};
