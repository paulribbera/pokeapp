/**
 * Genera los fondos panorámicos pixel-art Día/Noche de PokéApp.
 *
 * - El paisaje (cielo, nubes, luna, estrellas, colinas y pradera) se dibuja
 *   íntegramente por código, píxel a píxel, a una resolución base de 640×360.
 * - Encima se compone una multitud de Pokémon de Kanto con los sprites de
 *   FireRed/LeafGreen que sirve PokéAPI (los mismos que ya usa la app).
 * - El resultado se amplía ×4 con vecino más cercano (sin suavizado) y se
 *   guarda en public/images/kanto-backdrop-{day,night}.png.
 *
 * Uso: npm run assets:backdrops
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const W = 640;
const H = 360;
const SCALE = 4;
const HORIZON = 236;
const GROUND_TOP = 276;

const ROOT = process.cwd();
const CACHE_DIR = path.join(ROOT, '.cache', 'sprites');
const OUT_DIR = path.join(ROOT, 'public', 'images');
const SPRITE_URL = (id: number) =>
  `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-iii/firered-leafgreen/${id}.png`;

type RGB = [number, number, number];
type Mode = 'day' | 'night';

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hex = (h: string): RGB => [
  parseInt(h.slice(1, 3), 16),
  parseInt(h.slice(3, 5), 16),
  parseInt(h.slice(5, 7), 16),
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: RGB, b: RGB, t: number): RGB => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
];

/** Gradiente de varias paradas. */
function ramp(stops: [number, RGB][], t: number): RGB {
  if (t <= stops[0][0]) return stops[0][1];
  for (let i = 1; i < stops.length; i++) {
    if (t <= stops[i][0]) {
      const [t0, c0] = stops[i - 1];
      const [t1, c1] = stops[i];
      return mix(c0, c1, (t - t0) / (t1 - t0));
    }
  }
  return stops[stops.length - 1][1];
}

// Matriz Bayer 4×4 para tramado ordenado (bandas de color al estilo 16-bit).
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (v) => (v + 0.5) / 16
);
const bayer = (x: number, y: number) => BAYER[(y & 3) * 4 + (x & 3)];

/** Cuantiza t en `steps` bandas con tramado ordenado. */
function banded(t: number, steps: number, x: number, y: number) {
  const v = t * steps;
  const base = Math.floor(v);
  const q = v - base > bayer(x, y) ? base + 1 : base;
  return Math.min(Math.max(q / steps, 0), 1);
}

class Canvas {
  data = new Uint8ClampedArray(W * H * 4);

  set(x: number, y: number, c: RGB, a = 1) {
    x |= 0;
    y |= 0;
    if (x < 0 || y < 0 || x >= W || y >= H || a <= 0) return;
    const i = (y * W + x) * 4;
    const d = this.data;
    d[i] = lerp(d[i], c[0], a);
    d[i + 1] = lerp(d[i + 1], c[1], a);
    d[i + 2] = lerp(d[i + 2], c[2], a);
    d[i + 3] = 255;
  }

  get(x: number, y: number): RGB {
    const i = (y * W + x) * 4;
    return [this.data[i], this.data[i + 1], this.data[i + 2]];
  }
}

/* ------------------------------------------------------------------ */
/* Paletas                                                             */
/* ------------------------------------------------------------------ */

const PALETTE = {
  day: {
    sky: [
      [0, hex('#2f6fbf')],
      [0.45, hex('#5c9fdf')],
      [0.8, hex('#9fd0f0')],
      [1, hex('#d6effa')],
    ] as [number, RGB][],
    glow: hex('#eaf7ff'),
    cloud: [hex('#ffffff'), hex('#e3effa'), hex('#bcd5ec')] as RGB[],
    farHill: [hex('#9cc8cf'), hex('#86b8c0')] as RGB[],
    nearHill: [hex('#6dbb5d'), hex('#4f9f48')] as RGB[],
    tree: [hex('#3f8d3f'), hex('#2f7135'), hex('#5fae4e')] as RGB[],
    ground: [
      [0, hex('#86cc55')],
      [0.35, hex('#5fae40')],
      [1, hex('#3c8530')],
    ] as [number, RGB][],
    blade: [hex('#a3dc6a'), hex('#2f6e27')] as RGB[],
    shadow: 0.22,
  },
  night: {
    sky: [
      [0, hex('#060a1c')],
      [0.5, hex('#101c44')],
      [0.85, hex('#1f356a')],
      [1, hex('#2e4e83')],
    ] as [number, RGB][],
    glow: hex('#2a3f75'),
    cloud: [hex('#3b5185'), hex('#2f4475'), hex('#243664')] as RGB[],
    farHill: [hex('#1f3863'), hex('#1a3058')] as RGB[],
    nearHill: [hex('#1b3f3d'), hex('#153433')] as RGB[],
    tree: [hex('#12302d'), hex('#0d2422'), hex('#1f4a43')] as RGB[],
    ground: [
      [0, hex('#24553a')],
      [0.35, hex('#1b4630')],
      [1, hex('#112f20')],
    ] as [number, RGB][],
    blade: [hex('#3a7650'), hex('#0c2418')] as RGB[],
    shadow: 0.35,
  },
};

/* ------------------------------------------------------------------ */
/* Paisaje                                                             */
/* ------------------------------------------------------------------ */

function drawSky(cv: Canvas, mode: Mode) {
  const p = PALETTE[mode];
  for (let y = 0; y < GROUND_TOP + 10; y++) {
    for (let x = 0; x < W; x++) {
      const t = banded(y / HORIZON, 14, x, y);
      let c = ramp(p.sky, t);

      // Halo luminoso en la parte superior central (como un sol tras la cabecera).
      const dx = (x - W / 2) / 260;
      const dy = (y + 30) / 150;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d < 1) {
        let g = banded(1 - d, 6, x, y) * (mode === 'day' ? 0.55 : 0.35);
        // Rayos de luz suaves (solo de día).
        if (mode === 'day') {
          const ang = Math.atan2(y + 30, x - W / 2);
          if (Math.floor((ang / Math.PI) * 22) % 2 === 0) g *= 1.35;
        }
        c = mix(c, p.glow, Math.min(g, 0.75));
      }
      cv.set(x, y, c);
    }
  }
}

function drawStars(cv: Canvas, rand: () => number) {
  for (let i = 0; i < 260; i++) {
    const x = Math.floor(rand() * W);
    const y = Math.floor(Math.pow(rand(), 1.4) * (HORIZON - 20));
    const b = 0.35 + rand() * 0.65;
    const c: RGB = rand() < 0.2 ? hex('#ffe9a8') : hex('#e8f0ff');
    cv.set(x, y, c, b);
    if (b > 0.93 && rand() < 0.5) {
      // Estrella brillante en forma de cruz.
      cv.set(x - 1, y, c, 0.45);
      cv.set(x + 1, y, c, 0.45);
      cv.set(x, y - 1, c, 0.45);
      cv.set(x, y + 1, c, 0.45);
    }
  }
}

function drawMoon(cv: Canvas, cx: number, cy: number, r: number) {
  // Halo con tramado.
  for (let y = cy - r * 3; y <= cy + r * 3; y++) {
    for (let x = cx - r * 3; x <= cx + r * 3; x++) {
      const d = Math.hypot(x - cx, y - cy) / (r * 3);
      if (d < 1) cv.set(x, y, hex('#9fb6e6'), banded(1 - d, 4, x, y) * 0.22);
    }
  }
  const body = hex('#f4efd2');
  const shade = hex('#d9d2ac');
  const crater = hex('#cbc398');
  for (let y = cy - r; y <= cy + r; y++) {
    for (let x = cx - r; x <= cx + r; x++) {
      if (Math.hypot(x - cx + 0.5, y - cy + 0.5) <= r) {
        // Sombra en el borde inferior derecho.
        const lit = (x - cx) + (y - cy) > r * 0.6 ? shade : body;
        cv.set(x, y, lit);
      }
    }
  }
  const craters: [number, number, number][] = [
    [-5, -4, 3],
    [4, 3, 2],
    [-2, 7, 2],
    [7, -6, 1],
  ];
  for (const [ox, oy, cr] of craters) {
    for (let y = -cr; y <= cr; y++)
      for (let x = -cr; x <= cr; x++)
        if (x * x + y * y <= cr * cr) cv.set(cx + ox + x, cy + oy + y, crater);
  }
}

function drawCloud(
  cv: Canvas,
  rand: () => number,
  cx: number,
  cy: number,
  width: number,
  mode: Mode
) {
  const [light, mid, dark] = PALETTE[mode].cloud;
  const alpha = mode === 'day' ? 1 : 0.9;
  const blobs: [number, number, number][] = [];
  const n = Math.max(3, Math.round(width / 16));
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const bx = cx - width / 2 + t * width;
    // Bultos más altos en el centro, como un cúmulo.
    const r = (7 + rand() * 5) * (1 - Math.abs(t - 0.5) * 1.1) + 5;
    blobs.push([bx, cy - r * 0.5, r]);
  }
  // Dos o tres cúpulas grandes encima.
  const domes = 2 + Math.floor(rand() * 2);
  for (let i = 0; i < domes; i++) {
    const bx = cx + (rand() - 0.5) * width * 0.45;
    const r = width * (0.13 + rand() * 0.07);
    blobs.push([bx, cy - r * 0.55, r]);
  }
  const bottom = cy + 4;
  const inside = (x: number, y: number) =>
    y <= bottom && blobs.some(([bx, by, r]) => Math.hypot(x - bx, y - by) <= r);

  const minX = Math.floor(cx - width / 2 - 20);
  const maxX = Math.ceil(cx + width / 2 + 20);
  for (let y = cy - 60; y <= bottom; y++) {
    for (let x = minX; x <= maxX; x++) {
      if (!inside(x, y)) continue;
      let c = light;
      if (y > bottom - 3 || !inside(x + 1, y + 2)) c = dark;
      else if (y > bottom - 8 || !inside(x + 3, y + 4)) c = mid;
      cv.set(x, y, c, alpha);
    }
  }
}

function ridge(rand: () => number, base: number, amp: number, freqs: number[]) {
  const phases = freqs.map(() => rand() * Math.PI * 2);
  return (x: number) =>
    base -
    freqs.reduce(
      (acc, f, i) => acc + Math.sin(x * f + phases[i]) * (amp / (i + 1)),
      0
    ) -
    amp;
}

function drawHills(cv: Canvas, rand: () => number, mode: Mode) {
  const p = PALETTE[mode];
  const far = ridge(rand, HORIZON, 10, [0.012, 0.031, 0.07]);
  const near = ridge(rand, GROUND_TOP - 6, 9, [0.018, 0.045]);

  for (let x = 0; x < W; x++) {
    const fy = Math.round(far(x));
    for (let y = fy; y < GROUND_TOP + 4; y++) {
      cv.set(x, y, y - fy < 2 ? p.farHill[0] : p.farHill[1]);
    }
  }

  // Arboledas en los laterales de las colinas cercanas.
  const trees: number[] = [];
  for (let x = 6; x < W; x += 9 + Math.floor(rand() * 10)) {
    if (Math.abs(x - W / 2) > 150 || rand() < 0.25) trees.push(x);
  }
  for (const tx of trees) {
    const ty = Math.round(near(tx)) + 2;
    const r = 5 + Math.floor(rand() * 4);
    for (let y = ty - r * 2; y <= ty; y++) {
      for (let x = tx - r; x <= tx + r; x++) {
        const d = Math.hypot(x - tx, (y - (ty - r)) * 0.9);
        if (d <= r) {
          const c = x - tx + (y - (ty - r)) < -r * 0.4 ? p.tree[2] : d > r - 1.5 ? p.tree[1] : p.tree[0];
          cv.set(x, y, c);
        }
      }
    }
  }

  for (let x = 0; x < W; x++) {
    const ny = Math.round(near(x));
    for (let y = ny; y < GROUND_TOP + 4; y++) {
      cv.set(x, y, y - ny < 2 ? p.nearHill[0] : p.nearHill[1]);
    }
  }
}

function drawGround(cv: Canvas, rand: () => number, mode: Mode) {
  const p = PALETTE[mode];
  // Borde superior irregular de la pradera.
  const edge: number[] = [];
  for (let x = 0; x < W; x++) edge.push(GROUND_TOP + Math.round(Math.sin(x * 0.05) * 1.5 + rand() * 1.2));

  for (let x = 0; x < W; x++) {
    for (let y = edge[x]; y < H; y++) {
      const t = banded((y - GROUND_TOP) / (H - GROUND_TOP), 8, x, y);
      cv.set(x, y, ramp(p.ground, t));
    }
  }
  // Briznas de hierba: más grandes cuanto más cerca (abajo).
  for (let i = 0; i < 5200; i++) {
    const x = Math.floor(rand() * W);
    const y = edge[x] + Math.floor(Math.pow(rand(), 0.8) * (H - edge[x]));
    const depth = (y - GROUND_TOP) / (H - GROUND_TOP);
    const len = 1 + Math.floor(depth * 3 * rand());
    const c = rand() < 0.55 ? p.blade[0] : p.blade[1];
    for (let k = 0; k < len; k++) cv.set(x, y - k, c, 0.75);
  }
}

/* ------------------------------------------------------------------ */
/* Sprites                                                             */
/* ------------------------------------------------------------------ */

interface Sprite {
  w: number;
  h: number;
  px: Uint8Array;
  // Caja útil (píxeles opacos).
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

async function loadSprite(id: number): Promise<Sprite> {
  await mkdir(CACHE_DIR, { recursive: true });
  const file = path.join(CACHE_DIR, `${id}.png`);
  if (!existsSync(file)) {
    const res = await fetch(SPRITE_URL(id));
    if (!res.ok) throw new Error(`No se pudo descargar el sprite #${id}: ${res.status}`);
    await writeFile(file, Buffer.from(await res.arrayBuffer()));
  }
  const { data, info } = await sharp(await readFile(file))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let x0 = info.width,
    y0 = info.height,
    x1 = -1,
    y1 = -1;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++)
      if (data[(y * info.width + x) * 4 + 3] > 0) {
        x0 = Math.min(x0, x);
        y0 = Math.min(y0, y);
        x1 = Math.max(x1, x);
        y1 = Math.max(y1, y);
      }
  return { w: info.width, h: info.height, px: new Uint8Array(data), x0, y0, x1, y1 };
}

function drawShadow(cv: Canvas, cx: number, cy: number, rx: number, alpha: number) {
  const ry = Math.max(2, Math.round(rx / 5));
  for (let y = -ry; y <= ry; y++)
    for (let x = -rx; x <= rx; x++)
      if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) cv.set(cx + x, cy + y, [0, 0, 0], alpha);
}

function drawSprite(
  cv: Canvas,
  s: Sprite,
  cx: number,
  baseY: number,
  opts: { flip: boolean; mode: Mode; haze: number; shadow: boolean }
) {
  const bw = s.x1 - s.x0 + 1;
  if (opts.shadow) {
    drawShadow(cv, Math.round(cx), baseY, Math.round(bw * 0.38), PALETTE[opts.mode].shadow);
  }
  const ox = Math.round(cx - bw / 2);
  const oy = baseY - (s.y1 - s.y0);
  const hazeColor = ramp(PALETTE[opts.mode].sky, 0.95);
  for (let y = s.y0; y <= s.y1; y++) {
    for (let x = s.x0; x <= s.x1; x++) {
      const sx = opts.flip ? s.x1 - (x - s.x0) : x;
      const i = (y * s.w + sx) * 4;
      const a = s.px[i + 3] / 255;
      if (a <= 0) continue;
      let c: RGB = [s.px[i], s.px[i + 1], s.px[i + 2]];
      if (opts.mode === 'night') {
        // Luz de luna: más oscuro y azulado.
        c = [c[0] * 0.5 + 8, c[1] * 0.56 + 12, c[2] * 0.72 + 30];
      }
      if (opts.haze > 0) c = mix(c, hazeColor, opts.haze);
      cv.set(ox + (x - s.x0), oy + (y - s.y0), c, a);
    }
  }
}

// Pokémon terrestres (#001–#151) para la multitud de la pradera.
const GROUND_IDS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 25, 26, 27, 28, 29, 31, 32, 34, 35, 36, 37, 38, 39, 43, 44, 45, 46, 47,
  50, 52, 53, 54, 55, 56, 58, 59, 60, 61, 62, 63, 64, 66, 67, 68, 69, 74, 75, 76, 77, 78, 79, 80,
  81, 83, 84, 86, 88, 90, 94, 95, 96, 98, 99, 100, 102, 103, 104, 105, 106, 107, 108, 109, 110,
  111, 112, 113, 114, 115, 116, 120, 122, 124, 125, 126, 127, 128, 131, 132, 133, 134, 135, 136,
  137, 138, 140, 141, 143, 147, 148, 150,
];

// Voladores repartidos por el cielo, lejos de la franja central.
const FLYERS: { id: number; x: number; y: number; flip?: boolean }[] = [
  { id: 146, x: 52, y: 92, flip: true },
  { id: 12, x: 160, y: 132, flip: true },
  { id: 18, x: 70, y: 220, flip: true },
  { id: 41, x: 200, y: 58 },
  { id: 149, x: 598, y: 112 },
  { id: 151, x: 470, y: 120 },
  { id: 142, x: 560, y: 200 },
  { id: 145, x: 520, y: 52 },
  { id: 49, x: 424, y: 204 },
  { id: 22, x: 244, y: 186, flip: true },
  { id: 144, x: 330, y: 48, flip: true },
];

/* ------------------------------------------------------------------ */
/* Composición                                                         */
/* ------------------------------------------------------------------ */

async function build(mode: Mode, sprites: Map<number, Sprite>) {
  const cv = new Canvas();
  const rand = mulberry32(mode === 'day' ? 151 : 251);
  // El paisaje usa la misma semilla en ambos modos para que coincidan.
  const landRand = mulberry32(42);

  drawSky(cv, mode);
  if (mode === 'night') {
    drawStars(cv, rand);
    drawMoon(cv, 118, 56, 13);
  }

  const cloudRand = mulberry32(7);
  const clouds: [number, number, number][] = [
    [70, 132, 90],
    [210, 104, 70],
    [430, 90, 80],
    [560, 146, 110],
    [330, 182, 120],
    [150, 208, 80],
    [500, 214, 90],
  ];
  for (const [x, y, w] of clouds) drawCloud(cv, cloudRand, x, y, w, mode);

  drawHills(cv, landRand, mode);
  drawGround(cv, landRand, mode);

  // Multitud en filas: de atrás (más neblina) hacia delante.
  const crowdRand = mulberry32(1996);
  const pool = [...GROUND_IDS];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(crowdRand() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const rows = [
    { baseY: 292, gap: 36, haze: mode === 'day' ? 0.22 : 0.18 },
    { baseY: 314, gap: 38, haze: mode === 'day' ? 0.1 : 0.08 },
    { baseY: 337, gap: 40, haze: 0 },
    { baseY: 362, gap: 44, haze: 0 },
  ];
  let k = 0;
  rows.forEach((row, r) => {
    let x = -10 + crowdRand() * 20 + (r % 2) * row.gap * 0.5;
    while (x < W + 20) {
      const id = pool[k++ % pool.length];
      const s = sprites.get(id)!;
      const jitter = Math.round((crowdRand() - 0.5) * 4);
      drawSprite(cv, s, x, row.baseY + jitter, {
        flip: x < W / 2 ? crowdRand() < 0.7 : crowdRand() < 0.2,
        mode,
        haze: row.haze,
        shadow: true,
      });
      x += row.gap * (0.8 + crowdRand() * 0.4);
    }
  });

  for (const f of FLYERS) {
    drawSprite(cv, sprites.get(f.id)!, f.x, f.y, {
      flip: !!f.flip,
      mode,
      haze: 0,
      shadow: false,
    });
  }

  const out = path.join(OUT_DIR, `kanto-backdrop-${mode}.png`);
  await sharp(Buffer.from(cv.data), { raw: { width: W, height: H, channels: 4 } })
    .removeAlpha()
    .resize(W * SCALE, H * SCALE, { kernel: 'nearest' })
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toFile(out);
  console.log(`✓ ${path.relative(ROOT, out)} (${W * SCALE}×${H * SCALE})`);
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const ids = [...new Set([...GROUND_IDS, ...FLYERS.map((f) => f.id)])];
  const sprites = new Map<number, Sprite>();
  for (const id of ids) sprites.set(id, await loadSprite(id));
  console.log(`Sprites cargados: ${sprites.size}`);
  await build('day', sprites);
  await build('night', sprites);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
