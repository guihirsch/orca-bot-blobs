// Pure SVG scene builder for Bot Blobs. No DOM access here: the panel and the
// Node tests both import this module.

import { createI18n } from './i18n.mjs';

export const shapes = {
  ball: { name: 'Bola' },
  cube: { name: 'Cubo' },
  egg: { name: 'Ovo' },
  blob: { name: 'Ameba' },
  heart: { name: 'Coração' },
  star: { name: 'Estrela' },
  cloud: { name: 'Nuvem' },
  flower: { name: 'Flor' },
  clover: { name: 'Trevo' },
  ghost: { name: 'Fantasma' },
  triangle: { name: 'Triângulo' },
  drop: { name: 'Gota' },
  capsule: { name: 'Cápsula' },
  jelly: { name: 'Medusa' },
  octopus: { name: 'Polvo' },
  diamond: { name: 'Losango' }
};

export const textures = {
  soft: 'Soft 3D',
  gloss: 'Brilhante',
  plush: 'Pelúcia',
  glass: 'Vidro',
  flat: 'Fosco',
  clay: 'Massinha'
};

export const faceStyles = {
  classic: { name: 'Clássico' },
  bean: { name: 'Feijão' },
  dots: { name: 'Pontos' },
  round: { name: 'Redondo' },
  pixel: { name: 'Pixel' },
  cheeky: { name: 'Travesso' }
};

export const states = {
  idle: 'Parado',
  listening: 'Ouvindo',
  thinking: 'Pensando',
  talking: 'Falando',
  searching: 'Buscando',
  sleeping: 'Dormindo'
};

export const reactions = {
  heart: 'Coração',
  laugh: 'Riso',
  wow: 'Uau',
  party: 'Festa',
  dizzy: 'Tontura'
};

export const reactionDurations = {
  heart: 1.7,
  laugh: 1.5,
  wow: 1.3,
  party: 1.9,
  dizzy: 1.8
};

export const colors = [
  ['Azul', '#2F8BFF'],
  ['Ciano', '#19C2FF'],
  ['Roxo', '#7C5CFF'],
  ['Rosa', '#FF4F9D'],
  ['Laranja', '#FF7A33'],
  ['Verde', '#20C97A'],
  ['Limão', '#B9E937'],
  ['Vermelho', '#FF4757'],
  ['Menta', '#60CC8B'],
  ['Rosa Pastel', '#F06BA6'],
  ['Pêssego', '#F29B47'],
  ['Lavanda', '#8D68F4'],
  ['Turquesa', '#57BFAD'],
  ['Coral', '#EE7648']
];

export const solids = {
  nevoa: ['Névoa', '#EEF3F9'],
  areia: ['Areia', '#F3E9D8'],
  menta: ['Menta', '#DCF3E7'],
  lilas: ['Lilás', '#E8E1FA'],
  noite: ['Meia-noite', '#0B0D10'],
  grafite: ['Grafite', '#272C36']
};

export const gradients = {
  aurora: ['Aurora', '#C8F1FF', '#818CF8'],
  porDoSol: ['Pôr do sol', '#FFE0A8', '#FF7FA0'],
  esmeralda: ['Esmeralda', '#BDF6D5', '#57C7E8']
};

export const defaults = Object.freeze({
  shape: 'cloud',
  texture: 'soft',
  faceStyle: 'bean',
  color: '#60CC8B',
  eyeColor: 'auto',
  mouthColor: 'auto',
  background: 'noite',
  custom: '#B3DBF4',
  frame: 'rounded',
  size: 512,
  state: 'idle'
});

const EGG_SEGMENTS = [
  [[0, -284], [118, -284], [196, -196], [204, -66]],
  [[204, -66], [214, 92], [150, 284], [0, 284]],
  [[0, 284], [-150, 284], [-214, 92], [-204, -66]],
  [[-204, -66], [-196, -196], [-118, -284], [0, -284]]
];

const BLOB_SEGMENTS = [
  [[26, -274], [148, -284], [246, -196], [268, -72]],
  [[268, -72], [286, 38], [230, 168], [124, 234]],
  [[124, 234], [28, 292], [-124, 270], [-210, 184]],
  [[-210, 184], [-282, 110], [-292, -28], [-238, -136]],
  [[-238, -136], [-188, -236], [-96, -264], [26, -274]]
];

const HEART_SEGMENTS = [
  [[0, 274], [-80, 258], [-276, 116], [-276, -86]],
  [[-276, -86], [-276, -210], [-176, -286], [-82, -286]],
  [[-82, -286], [-36, -286], [-8, -258], [0, -222]],
  [[0, -222], [8, -258], [36, -286], [82, -286]],
  [[82, -286], [176, -286], [276, -210], [276, -86]],
  [[276, -86], [276, 116], [80, 258], [0, 274]]
];

const STAR_VERTICES = (() => {
  const points = [];
  const outer = 288;
  const inner = 168;
  const cy = -2;
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const radius = i % 2 === 0 ? outer : inner;
    points.push([Math.cos(angle) * radius, Math.sin(angle) * radius + cy]);
  }
  return points;
})();
const STAR_FRAC = 0.21;

const DROP_SEGMENTS = [
  [[0, -286], [22, -286], [42, -252], [66, -210]],
  [[66, -210], [140, -96], [250, 14], [250, 118]],
  [[250, 118], [250, 216], [144, 286], [0, 286]],
  [[0, 286], [-144, 286], [-250, 216], [-250, 118]],
  [[-250, 118], [-250, 14], [-140, -96], [-66, -210]],
  [[-66, -210], [-42, -252], [-22, -286], [0, -286]]
];

const CAPSULE_SEGMENTS = [
  [[-285, 0], [-285, -108], [-196, -188], [-96, -188]],
  [[-96, -188], [-32, -192], [32, -192], [96, -188]],
  [[96, -188], [196, -188], [285, -108], [285, 0]],
  [[285, 0], [285, 108], [196, 188], [96, 188]],
  [[96, 188], [32, 192], [-32, 192], [-96, 188]],
  [[-96, 188], [-196, 188], [-285, 108], [-285, 0]]
];

const DIAMOND_VERTICES = [[0, -332], [308, 0], [0, 332], [-308, 0]];
const DIAMOND_FRAC = 0.3;

function cubicsPath(segments) {
  const start = segments[0][0];
  let d = 'M ' + fmt(start[0]) + ' ' + fmt(start[1]);
  for (const [, p1, p2, p3] of segments) {
    d += ' C ' + fmt(p1[0]) + ' ' + fmt(p1[1]) + ' ' + fmt(p2[0]) + ' ' + fmt(p2[1]) + ' ' + fmt(p3[0]) + ' ' + fmt(p3[1]);
  }
  return d + ' Z';
}

function roundedPolygonPath(vertices, frac = 0.16) {
  const n = vertices.length;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const inP = i => lerp(vertices[i], vertices[(i + n - 1) % n], frac);
  const outP = i => lerp(vertices[i], vertices[(i + 1) % n], frac);
  const start = outP(0);
  let d = 'M ' + fmt(start[0]) + ' ' + fmt(start[1]);
  for (let i = 1; i <= n; i++) {
    const idx = i % n;
    const enter = inP(idx);
    d += ' L ' + fmt(enter[0]) + ' ' + fmt(enter[1]);
    const v = vertices[idx];
    const out = outP(idx);
    d += ' Q ' + fmt(v[0]) + ' ' + fmt(v[1]) + ' ' + fmt(out[0]) + ' ' + fmt(out[1]);
  }
  return d + ' Z';
}

function sampleRoundedPolygon(vertices, frac = 0.16, perCorner = 8) {
  const n = vertices.length;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const inP = i => lerp(vertices[i], vertices[(i + n - 1) % n], frac);
  const outP = i => lerp(vertices[i], vertices[(i + 1) % n], frac);
  const points = [];
  for (let i = 0; i < n; i++) {
    const prev = (i + n - 1) % n;
    const a = outP(prev);
    const b = inP(i);
    for (let k = 0; k < 3; k++) points.push(lerp(a, b, k / 3));
    const p0 = inP(i);
    const c = vertices[i];
    const p1 = outP(i);
    for (let k = 0; k < perCorner; k++) {
      const t = k / perCorner;
      const u = 1 - t;
      points.push([
        u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0],
        u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]
      ]);
    }
  }
  return points;
}

function catmullSegments(points, tension = 1) {
  const n = points.length;
  const segments = [];
  for (let i = 0; i < n; i++) {
    const p0 = points[(i + n - 1) % n];
    const p1 = points[i];
    const p2 = points[(i + 1) % n];
    const p3 = points[(i + 2) % n];
    const k = tension / 6;
    segments.push([
      p1,
      [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k],
      [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k],
      p2
    ]);
  }
  return segments;
}

// Soft puffy silhouettes come from the outer envelope of overlapping ellipses.
function unionOutline(blobs, count) {
  const points = [];
  const circle = Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const angle = -Math.PI / 2 + (i / count) * circle;
    const ux = Math.cos(angle);
    const uy = Math.sin(angle);
    let r = 0;
    for (const [cx, cy, rx, ry] of blobs) {
      const invX = ux / rx;
      const invY = uy / ry;
      const a = invX * invX + invY * invY;
      const b = -2 * ((cx * ux) / (rx * rx) + (cy * uy) / (ry * ry));
      const c = (cx * cx) / (rx * rx) + (cy * cy) / (ry * ry) - 1;
      const disc = b * b - 4 * a * c;
      if (disc < 0) continue;
      const hit = (-b + Math.sqrt(disc)) / (2 * a);
      if (hit > r) r = hit;
    }
    points.push([ux * r, uy * r]);
  }
  return points;
}

const CLOUD_SEGMENTS = catmullSegments(unionOutline([
  [0, -82, 168, 134],
  [-170, 36, 114, 98],
  [170, 36, 114, 98],
  [-124, 124, 98, 90],
  [124, 124, 98, 90],
  [0, 146, 86, 78]
], 72), 1);

const FLOWER_SEGMENTS = catmullSegments(unionOutline(
  Array.from({ length: 6 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 3;
    return [Math.cos(angle) * 162, Math.sin(angle) * 162, 110, 110];
  }), 72), 1);

const CLOVER_SEGMENTS = catmullSegments(unionOutline([
  [-124, -124, 156, 156],
  [124, -124, 156, 156],
  [-124, 124, 156, 156],
  [124, 124, 156, 156]
], 64), 1);

const JELLY_SEGMENTS = catmullSegments(unionOutline([
  [0, -64, 244, 222],
  [-188, 24, 94, 114],
  [188, 24, 94, 114],
  [-170, 120, 78, 150],
  [0, 126, 70, 152],
  [170, 120, 78, 150]
], 108), 1);

const OCTOPUS_SEGMENTS = catmullSegments(unionOutline([
  [0, -76, 264, 210],
  [-216, 170, 60, 118],
  [-72, 170, 60, 118],
  [72, 170, 60, 118],
  [216, 170, 60, 118]
], 96), 1);

const GHOST_HALF = [
  [0, -286], [98, -277], [180, -234], [228, -156], [244, -62],
  [248, 34], [246, 136], [238, 198],
  [228, 232], [202, 252], [170, 250], [148, 232],
  [132, 210], [120, 178], [102, 166],
  [84, 172], [74, 202], [66, 236], [44, 262], [22, 272], [0, 274]
];
const GHOST_SEGMENTS = catmullSegments(
  GHOST_HALF.concat(GHOST_HALF.slice(1, -1).reverse().map(([x, y]) => [-x, y])), 1);

const TRIANGLE_VERTICES = [[0, -392], [400, 252], [-400, 252]];
const TRIANGLE_FRAC = 0.43;

const SHAPE_PATHS = {
  ball: 'M 0 -280 A 280 280 0 1 1 0 280 A 280 280 0 1 1 0 -280 Z',
  cube: 'M -124 -252 H 124 A 128 128 0 0 1 252 -124 V 124 A 128 128 0 0 1 124 252 H -124 A 128 128 0 0 1 -252 124 V -124 A 128 128 0 0 1 -124 -252 Z',
  egg: cubicsPath(EGG_SEGMENTS),
  blob: cubicsPath(BLOB_SEGMENTS),
  heart: cubicsPath(HEART_SEGMENTS),
  star: roundedPolygonPath(STAR_VERTICES, STAR_FRAC),
  cloud: cubicsPath(CLOUD_SEGMENTS),
  flower: cubicsPath(FLOWER_SEGMENTS),
  clover: cubicsPath(CLOVER_SEGMENTS),
  ghost: cubicsPath(GHOST_SEGMENTS),
  triangle: roundedPolygonPath(TRIANGLE_VERTICES, TRIANGLE_FRAC),
  drop: cubicsPath(DROP_SEGMENTS),
  capsule: cubicsPath(CAPSULE_SEGMENTS),
  jelly: cubicsPath(JELLY_SEGMENTS),
  octopus: cubicsPath(OCTOPUS_SEGMENTS),
  diamond: roundedPolygonPath(DIAMOND_VERTICES, DIAMOND_FRAC)
};

const EYE_L = -78;
const EYE_R = 78;
const EYE_Y = -16;
const MOUTH_Y = 78;
const DOT_X = 88;
const DOT_R = 31;
const DOTS_Y = 10;
const TAU = Math.PI * 2;
// Tight crop around the character so exported avatars fill the frame like other Orca mascots.
const VIEW = { x: 172, y: 168, size: 680, cx: 512, cy: 508, r: 340 };

const HEART = 'M 0 18 C -4 12 -18 2 -18 -10 C -18 -19 -10 -24 -4 -24 C -1 -24 0 -21 0 -19 C 0 -21 1 -24 4 -24 C 10 -24 18 -19 18 -10 C 18 2 4 12 0 18 Z';
const STAR5 = 'M 0 -1 L 0.224 -0.309 L 0.951 -0.309 L 0.363 0.118 L 0.588 0.809 L 0 0.382 L -0.588 0.809 L -0.363 0.118 L -0.951 -0.309 L -0.224 -0.309 Z';
const PARTY_COLORS = ['#FF5C93', '#FFD166', '#4ADE80', '#38BDF8', '#A78BFA', '#FB923C'];
const INK = '#1E2836';
const SOFT_INK = '#0D1828';
const CREAM_INK = '#F7F1E6';
const PLUSH_CREAM_INK = '#F2EADB';
const SHAPE_FACE_DY = { ghost: -58, triangle: -48, clover: -12, jelly: -50, octopus: -58, drop: 22 };

const TEXTURE_PARAMS = {
  soft: {
    shadow: 0.52, halo: null, light: 0.3, mid: 0.16, deep: 0.14, deeper: 0.3, rim: 0.55,
    sheen: [0.34, 0.06], rimGlow: [0, 0], rimStroke: [0, 0, 0],
    stops: [[0, 'light'], [0.18, 'mid'], [0.44, 'base'], [0.78, 'deep'], [1, 'deeper']]
  },
  gloss: {
    shadow: 0.44, halo: [0.36, 0.12], light: 0.82, mid: 0.34, deep: 0.32, deeper: 0.55, rim: 0.68,
    sheen: [0.72, 0.14], rimGlow: [0.7, 0.2], rimStroke: [0.05, 0.2, 0.9],
    stops: [[0, 'light'], [0.26, 'mid'], [0.58, 'base'], [0.88, 'deep'], [1, 'deeper']]
  },
  plush: {
    shadow: 0.36, halo: [0.18, 0.05], light: 0.24, mid: 0.1, deep: 0.38, deeper: 0.56, rim: 0.44,
    sheen: [0.16, 0.03], rimGlow: [0.22, 0.07], rimStroke: [0, 0, 0],
    stops: [[0, 'light'], [0.22, 'mid'], [0.5, 'base'], [0.8, 'deep'], [1, 'deeper']]
  },
  glass: {
    shadow: 0.28, halo: [0.32, 0.1], light: 0.8, mid: 0.4, deep: 0.3, deeper: 0.5, rim: 0.72,
    sheen: [0.55, 0.12], rimGlow: [0.9, 0.35], rimStroke: [0.12, 0.35, 0.95],
    stops: [[0, 'light', 0.96], [0.3, 'mid', 0.84], [0.58, 'base', 0.72], [0.86, 'deep', 0.8], [1, 'deeper', 0.9]]
  },
  clay: {
    shadow: 0.4, halo: [0.22, 0.06], light: 0.48, mid: 0.2, deep: 0.28, deeper: 0.48, rim: 0.5,
    sheen: [0.4, 0.08], rimGlow: [0.45, 0.14], rimStroke: [0, 0.12, 0.45],
    stops: [[0, 'light'], [0.36, 'mid'], [0.68, 'base'], [0.92, 'deep'], [1, 'deeper']]
  },
  flat: {
    shadow: 0.22, halo: null, light: 0.2, mid: 0.1, deep: 0.2, deeper: 0.35, rim: 0.3,
    sheen: [0, 0], rimGlow: [0, 0], rimStroke: [0, 0, 0],
    stops: [[0, 'base'], [1, 'base']]
  }
};

function fmt(value) {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

export function normalizeHex(text) {
  if (typeof text !== 'string') return null;
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(text.trim());
  if (!match) return null;
  const digits = match[1];
  return '#' + (digits.length === 3 ? [...digits].map(c => c + c).join('') : digits).toUpperCase();
}

function hexToRgb(hex) {
  const n = normalizeHex(hex);
  if (!n) throw new Error('Invalid colour');
  return [parseInt(n.slice(1, 3), 16), parseInt(n.slice(3, 5), 16), parseInt(n.slice(5, 7), 16)];
}

function rgbToHsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
  else if (max === g) h = ((b - r) / d + 2) / 6;
  else h = ((r - g) / d + 4) / 6;
  return { h, s, l };
}

function hslToHex(h, s, l) {
  const hue = ((h % 1) + 1) % 1;
  const sat = clamp01(s);
  const light = clamp01(l);
  if (sat === 0) {
    const v = Math.round(light * 255).toString(16).padStart(2, '0');
    return ('#' + v + v + v).toUpperCase();
  }
  const q = light < 0.5 ? light * (1 + sat) : light + sat - light * sat;
  const p = 2 * light - q;
  const channel = t => {
    let x = t;
    if (x < 0) x += 1;
    if (x > 1) x -= 1;
    if (x < 1 / 6) return p + (q - p) * 6 * x;
    if (x < 1 / 2) return q;
    if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
    return p;
  };
  const toHex = value => Math.round(value * 255).toString(16).padStart(2, '0');
  return ('#' + toHex(channel(hue + 1 / 3)) + toHex(channel(hue)) + toHex(channel(hue - 1 / 3))).toUpperCase();
}

export function lighten(hex, amount) {
  const { h, s, l } = rgbToHsl(hexToRgb(hex));
  return hslToHex(h, s * (1 - 0.18 * amount), l + (1 - l) * amount);
}

export function darken(hex, amount) {
  const { h, s, l } = rgbToHsl(hexToRgb(hex));
  return hslToHex(h, Math.min(1, s * 1.05), l * (1 - amount));
}

function luminance(hex) {
  const [r, g, b] = hexToRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function escapeXml(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' };
  return String(value).replace(/[&<>"']/g, c => entities[c]);
}

export function preferences(raw) {
  let value;
  try { value = JSON.parse(raw); } catch { value = null; }
  const v = value && typeof value === 'object' ? value : {};
  const backgrounds = [...Object.keys(solids), ...Object.keys(gradients), 'custom', 'transparent'];
  return {
    shape: Object.hasOwn(shapes, v.shape) ? v.shape : defaults.shape,
    texture: Object.hasOwn(textures, v.texture) ? v.texture : defaults.texture,
    faceStyle: Object.hasOwn(faceStyles, v.faceStyle) ? v.faceStyle : defaults.faceStyle,
    color: normalizeHex(v.color) ?? defaults.color,
    eyeColor: normalizeHex(v.eyeColor) ?? defaults.eyeColor,
    mouthColor: normalizeHex(v.mouthColor) ?? defaults.mouthColor,
    background: backgrounds.includes(v.background) ? v.background : defaults.background,
    custom: normalizeHex(v.custom) ?? defaults.custom,
    frame: v.frame === 'circle' ? 'circle' : defaults.frame,
    size: v.size === 1024 ? 1024 : defaults.size,
    state: Object.hasOwn(states, v.state) ? v.state : defaults.state
  };
}

export function shapePath(shape) {
  if (!Object.hasOwn(SHAPE_PATHS, shape)) throw new Error('Invalid shape');
  return SHAPE_PATHS[shape];
}

// ---------------------------------------------------------------------------
// Deterministic geometry helpers for the plush fur and fabric grain.

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function cubicPoint(p0, p1, p2, p3, t) {
  const u = 1 - t;
  const a = u * u * u;
  const b = 3 * u * u * t;
  const c = 3 * u * t * t;
  const d = t * t * t;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
}

function sampleCubics(segments, perSegment) {
  const points = [];
  for (const [p0, p1, p2, p3] of segments) {
    for (let i = 0; i < perSegment; i++) points.push(cubicPoint(p0, p1, p2, p3, i / perSegment));
  }
  return points;
}

function outlinePoints(shape) {
  if (shape === 'ball') {
    const points = [];
    for (let i = 0; i < 120; i++) {
      const angle = -Math.PI / 2 + (i / 120) * TAU;
      points.push([Math.cos(angle) * 280, Math.sin(angle) * 280]);
    }
    return points;
  }
  if (shape === 'cube') {
    const points = [];
    const edge = (x1, y1, x2, y2) => { for (let i = 0; i < 6; i++) points.push([x1 + (x2 - x1) * (i / 6), y1 + (y2 - y1) * (i / 6)]); };
    const arc = (cx, cy, a0, a1) => { for (let i = 0; i < 10; i++) { const a = a0 + (a1 - a0) * (i / 10); points.push([cx + Math.cos(a) * 128, cy + Math.sin(a) * 128]); } };
    edge(-124, -252, 124, -252);
    arc(124, -124, -Math.PI / 2, 0);
    edge(252, -124, 252, 124);
    arc(124, 124, 0, Math.PI / 2);
    edge(124, 252, -124, 252);
    arc(-124, 124, Math.PI / 2, Math.PI);
    edge(-252, 124, -252, -124);
    arc(-124, -124, Math.PI, Math.PI * 1.5);
    return points;
  }
  if (shape === 'egg') return sampleCubics(EGG_SEGMENTS, 20);
  if (shape === 'heart') return sampleCubics(HEART_SEGMENTS, 22);
  if (shape === 'star') return sampleRoundedPolygon(STAR_VERTICES, STAR_FRAC, 8);
  if (shape === 'cloud') return sampleCubics(CLOUD_SEGMENTS, 8);
  if (shape === 'flower') return sampleCubics(FLOWER_SEGMENTS, 8);
  if (shape === 'clover') return sampleCubics(CLOVER_SEGMENTS, 8);
  if (shape === 'ghost') return sampleCubics(GHOST_SEGMENTS, 8);
  if (shape === 'triangle') return sampleRoundedPolygon(TRIANGLE_VERTICES, TRIANGLE_FRAC, 8);
  if (shape === 'drop') return sampleCubics(DROP_SEGMENTS, 16);
  if (shape === 'capsule') return sampleCubics(CAPSULE_SEGMENTS, 16);
  if (shape === 'jelly') return sampleCubics(JELLY_SEGMENTS, 8);
  if (shape === 'octopus') return sampleCubics(OCTOPUS_SEGMENTS, 8);
  if (shape === 'diamond') return sampleRoundedPolygon(DIAMOND_VERTICES, DIAMOND_FRAC, 8);
  return sampleCubics(BLOB_SEGMENTS, 18);
}

const SHAPE_BOUNDS_CACHE = new Map();
function shapeBounds(shape) {
  let bounds = SHAPE_BOUNDS_CACHE.get(shape);
  if (bounds) return bounds;
  const points = resampleOutline(outlinePoints(shape), 144);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const [x, y] of points) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  bounds = {
    minX, maxX, minY, maxY,
    w: maxX - minX, h: maxY - minY,
    cx: (minX + maxX) / 2, cy: (minY + maxY) / 2
  };
  SHAPE_BOUNDS_CACHE.set(shape, bounds);
  return bounds;
}

function resampleOutline(points, count) {
  const lengths = [0];
  let total = 0;
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    total += Math.hypot(b[0] - a[0], b[1] - a[1]);
    lengths.push(total);
  }
  const sampled = [];
  let cursor = 0;
  for (let k = 0; k < count; k++) {
    const target = (k / count) * total;
    while (cursor < lengths.length - 2 && lengths[cursor + 1] < target) cursor++;
    const a = points[cursor];
    const b = points[(cursor + 1) % points.length];
    const span = lengths[cursor + 1] - lengths[cursor] || 1;
    const t = (target - lengths[cursor]) / span;
    sampled.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return sampled;
}

function smoothClosedPath(points) {
  const n = points.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const start = mid(points[n - 1], points[0]);
  let d = 'M ' + fmt(start[0]) + ' ' + fmt(start[1]);
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const m = mid(p, points[(i + 1) % n]);
    d += ' Q ' + fmt(p[0]) + ' ' + fmt(p[1]) + ' ' + fmt(m[0]) + ' ' + fmt(m[1]);
  }
  return d + ' Z';
}

// Needle-felted wool has a gently uneven, softly swollen outline instead of a hard vector edge.
function buildPlushPath(shape) {
  const seeds = {
    ball: 101, cube: 131, egg: 157, blob: 191, heart: 223, star: 269,
    cloud: 307, flower: 331, clover: 353, ghost: 379, triangle: 397,
    drop: 409, capsule: 431, jelly: 449, octopus: 463, diamond: 479
  };
  const rnd = mulberry32(seeds[shape]);
  const base = resampleOutline(outlinePoints(shape), 200);
  const phase = rnd() * TAU;
  const points = base.map((p, i) => {
    const prev = base[(i + base.length - 1) % base.length];
    const next = base[(i + 1) % base.length];
    let tx = next[0] - prev[0];
    let ty = next[1] - prev[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl; ty /= tl;
    const nx = ty;
    const ny = -tx;
    const bump = 1 + 1.4 * Math.sin(i * 0.19 + phase) + 0.85 * Math.sin(i * 0.43 + phase * 2.3) +
      0.35 * Math.sin(i * 0.91 + phase * 0.7) + (rnd() - 0.5) * 0.45;
    return [p[0] + nx * bump, p[1] + ny * bump];
  });
  return smoothClosedPath(points);
}

const PLUSH_PATHS = Object.fromEntries(Object.keys(SHAPE_PATHS).map(shape => [shape, buildPlushPath(shape)]));

// Dense brushed fur: fine strands flow radially from a crown at top centre,
// with a dark undercoat, mid coat, light tips, glints and a soft fuzz halo.
// All geometry is baked once per shape, in body-local coordinates; colour is
// injected at compose time through gradients so every shape/colour is cheap.

const PLUSH_SEEDS = {
  ball: 211, cube: 229, egg: 251, blob: 277, heart: 293, star: 313,
  cloud: 331, flower: 347, clover: 359, ghost: 367, triangle: 373,
  drop: 389, capsule: 401, jelly: 419, octopus: 433, diamond: 443
};

function compactNumber(value) {
  const rounded = Math.round(value * 10) / 10;
  if (Object.is(rounded, -0)) return '0';
  const text = String(rounded);
  if (text.startsWith('0.')) return text.slice(1);
  if (text.startsWith('-0.')) return '-' + text.slice(2);
  return text;
}

// Fur path data is rounded to whole body units (~0.75 px at 512), which keeps
// thousands of dense strands compact without visible stair-stepping.
function furNumber(value) {
  const rounded = Math.round(value);
  if (Object.is(rounded, -0)) return '0';
  return String(rounded);
}

function furSeq(values) {
  let out = '';
  for (const value of values) {
    const text = furNumber(value);
    if (!out) out = text;
    else if (text[0] === '-') out += text;
    else out += ' ' + text;
  }
  return out;
}

function insidePolygon(points, x, y) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const xi = points[i][0], yi = points[i][1];
    const xj = points[j][0], yj = points[j][1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function distanceToOutline(points, x, y) {
  let best = Infinity;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const ax = points[j][0], ay = points[j][1];
    const bx = points[i][0], by = points[i][1];
    const vx = bx - ax, vy = by - ay;
    const l2 = vx * vx + vy * vy || 1;
    const t = clamp01(((x - ax) * vx + (y - ay) * vy) / l2);
    const dx = x - (ax + vx * t);
    const dy = y - (ay + vy * t);
    const d = dx * dx + dy * dy;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

const PLUSH_CROWN = [0, -140];

function plushFlow(x, y) {
  let dx = x - PLUSH_CROWN[0];
  let dy = y - PLUSH_CROWN[1];
  const d = Math.hypot(dx, dy) || 1;
  dx /= d; dy /= d;
  // A broad, gentle whorl around the crown keeps the coat brushed from the top centre.
  const whorl = 0.4 * Math.exp(-(d * d) / (185 * 185));
  const wc = Math.cos(whorl), ws = Math.sin(whorl);
  let vx = dx * wc - dy * ws;
  let vy = dx * ws + dy * wc;
  vy += 0.16;
  // Slow lock waves make the coat fall in soft groups instead of noise.
  const wave = 0.22 * Math.sin(x * 0.017 + y * 0.012 + 1.1) + 0.14 * Math.sin(y * 0.022 - x * 0.011);
  const cc = Math.cos(wave), sc = Math.sin(wave);
  const rx = vx * cc - vy * sc;
  const ry = vx * sc + vy * cc;
  const length = Math.hypot(rx, ry) || 1;
  return [rx / length, ry / length];
}

function quadPoint(p0, c, p2, t) {
  const u = 1 - t;
  return [
    u * u * p0[0] + 2 * u * t * c[0] + t * t * p2[0],
    u * u * p0[1] + 2 * u * t * c[1] + t * t * p2[1]
  ];
}

function quadSubpath(p0, c, p2) {
  return 'M' + furSeq([p0[0], p0[1]]) +
    'q' + furSeq([c[0] - p0[0], c[1] - p0[1], p2[0] - p0[0], p2[1] - p0[1]]);
}

function segmentsPath(segments) {
  const start = segments[0][0];
  let d = 'M' + furSeq([start[0], start[1]]);
  for (const [p0, c, p2] of segments) {
    d += 'q' + furSeq([c[0] - p0[0], c[1] - p0[1], p2[0] - p0[0], p2[1] - p0[1]]);
  }
  return d;
}

function strandSegments(rootX, rootY, dx, dy, len, bend, crimp, split) {
  const px = -dy, py = dx;
  const tip = [rootX + dx * len + px * bend, rootY + dy * len + py * bend];
  if (!split) {
    const ctrl = [
      rootX + dx * len * 0.5 + px * (bend * 0.42 + crimp),
      rootY + dy * len * 0.5 + py * (bend * 0.42 + crimp)
    ];
    return [[[rootX, rootY], ctrl, tip]];
  }
  const midT = 0.54;
  const mid = [
    rootX + dx * len * midT + px * (bend * midT * 0.35 + crimp),
    rootY + dy * len * midT + py * (bend * midT * 0.35 + crimp)
  ];
  const ctrl1 = [
    rootX + dx * len * 0.26 + px * (bend * 0.06 - crimp * 0.85),
    rootY + dy * len * 0.26 + py * (bend * 0.06 - crimp * 0.85)
  ];
  const ctrl2 = [
    rootX + dx * len * 0.8 + px * (bend * 0.68 + crimp * 0.9),
    rootY + dy * len * 0.8 + py * (bend * 0.68 + crimp * 0.9)
  ];
  return [[[rootX, rootY], ctrl1, mid], [mid, ctrl2, tip]];
}

function tipSubpath(segments, t0) {
  const [p0, c, p2] = segments[segments.length - 1];
  const start = quadPoint(p0, c, p2, t0);
  const span = 1 - t0;
  const derivX = 2 * (1 - t0) * (c[0] - p0[0]) + 2 * t0 * (p2[0] - c[0]);
  const derivY = 2 * (1 - t0) * (c[1] - p0[1]) + 2 * t0 * (p2[1] - c[1]);
  const ctrl = [start[0] + (span * derivX) / 2, start[1] + (span * derivY) / 2];
  return quadSubpath(start, ctrl, p2);
}

function plushShop(widths, opacities) {
  const groups = [];
  for (const w of widths) {
    for (const op of opacities) groups.push({ w, op, parts: [] });
  }
  return groups;
}

const FUR_TONES = ['light', 'mid', 'dark'];

function plushToneShop(widths, opacities) {
  const groups = [];
  for (const w of widths) {
    for (const op of opacities) {
      for (const tone of FUR_TONES) groups.push({ w, op, tone, parts: [] });
    }
  }
  return groups;
}

function finishShop(groups) {
  return groups.map(group => ({
    w: group.w,
    op: group.op,
    tone: group.tone,
    d: group.parts.join('')
  }));
}

const PLUSH_FUR_CACHE = new Map();

function buildPlushFur(shape) {
  const rnd = mulberry32(PLUSH_SEEDS[shape] * 13 + 7);
  const edge = resampleOutline(outlinePoints(shape), 144);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity, perimeter = 0;
  for (let i = 0; i < edge.length; i++) {
    const p = edge[i];
    const q = edge[(i + 1) % edge.length];
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] < minY) minY = p[1];
    if (p[1] > maxY) maxY = p[1];
    perimeter += Math.hypot(q[0] - p[0], q[1] - p[1]);
  }

  const fur = plushToneShop([0.5, 0.78, 1.12, 1.55], [0.46, 0.68]);
  const micro = plushToneShop([0.42, 0.58, 0.76], [0.4, 0.56]);
  const tips = plushShop([0.44, 0.6, 0.84], [0.44, 0.66]);
  const shadow = plushShop([1.0, 1.4], [0.24, 0.36]);
  const glint = plushShop([0.42, 0.58], [0.24, 0.36]);
  const undercoat = plushShop([1.5, 1.9], [0.22, 0.34]);
  const halo = plushShop([0.44, 0.62, 0.8], [0.34, 0.56]);
  const front = plushShop([0.4, 0.6], [0.32, 0.5]);

  // Main coat: long visible brushed fibres from the crown, 2-4 per cell so the
  // felt reads as real plush pile at 512 px and in the 2x crop.
  const spacing = 8.4;
  let row = 0;
  for (let gy = minY + spacing * 0.5; gy < maxY; gy += spacing, row++) {
    const shift = (row & 1) * spacing * 0.5;
    for (let gx = minX + spacing * 0.5 + shift; gx < maxX; gx += spacing) {
      const cellX = gx + (rnd() - 0.5) * spacing * 0.92;
      const cellY = gy + (rnd() - 0.5) * spacing * 0.92;
      if (!insidePolygon(edge, cellX, cellY)) continue;
      const edgeDist = distanceToOutline(edge, cellX, cellY);
      if (edgeDist < 2.2) continue;
      let count = 2 + (rnd() < 0.34 ? 1 : 0) + (rnd() < 0.1 ? 1 : 0);
      if (edgeDist < 7) count = Math.min(count, 2);
      for (let k = 0; k < count; k++) {
        const sx = cellX + (rnd() - 0.5) * spacing * 0.9;
        const sy = cellY + (rnd() - 0.5) * spacing * 0.9;
        const [fx, fy] = plushFlow(sx, sy);
        const jitter = (rnd() - 0.5) * 0.42;
        const cj = Math.cos(jitter), sj = Math.sin(jitter);
        const dx = fx * cj - fy * sj;
        const dy = fx * sj + fy * cj;
        const light = clamp01(0.56 - (sx * 0.72 + sy * 0.7) / 520);
        const wanted = 18.5 + Math.pow(rnd(), 1.3) * 26.5;
        const len = Math.min(wanted, Math.max(6, edgeDist * (0.92 + rnd() * 0.42) + 2));
        const bend = (rnd() - 0.5) * len * 0.34;
        const crimp = (rnd() - 0.5) * len * 0.16;
        const split = rnd() < 0.25;
        const segments = strandSegments(sx, sy, dx, dy, len, bend, crimp, split);

        const widthPick = rnd();
        const widthIndex = widthPick < 0.44 ? 0 : widthPick < 0.78 ? 1 : widthPick < 0.95 ? 2 : 3;
        const opIndex = rnd() < 0.55 ? 0 : 1;
        const tonePick = rnd();
        const toneIndex = tonePick < 0.34 ? 2 : tonePick < 0.72 ? 1 : 0;
        fur[((widthIndex * 2) + opIndex) * 3 + toneIndex].parts.push(segmentsPath(segments));

        if (len > 12 && rnd() < 0.16 + 0.13 * light) {
          const t0 = split ? 0.28 + rnd() * 0.12 : 0.58 + rnd() * 0.12;
          const tipW = rnd() < 0.5 ? 0 : rnd() < 0.86 ? 1 : 2;
          const tipOp = rnd() < 0.55 ? 0 : 1;
          tips[tipW * 2 + tipOp].parts.push(tipSubpath(segments, t0));
        }

        if (rnd() < 0.006 + 0.05 * Math.pow(light, 1.8)) {
          const glintSegs = strandSegments(
            sx + (rnd() - 0.5) * 2, sy + (rnd() - 0.5) * 2, dx, dy,
            len * (0.32 + rnd() * 0.24), bend * 0.5, crimp * 0.7, false
          );
          const glintW = rnd() < 0.55 ? 0 : 1;
          const glintOp = rnd() < 0.55 ? 0 : 1;
          glint[glintW * 2 + glintOp].parts.push(segmentsPath(glintSegs));
        }

        if (rnd() < 0.025 + 0.16 * Math.pow(1 - light, 1.2)) {
          const shadowSegs = strandSegments(
            sx, sy, dx, dy, len * (0.75 + rnd() * 0.35), bend * 0.85, crimp, split
          );
          const shadowW = rnd() < 0.55 ? 0 : 1;
          const shadowOp = rnd() < 0.55 ? 0 : 1;
          shadow[shadowW * 2 + shadowOp].parts.push(segmentsPath(shadowSegs));
        }
      }
    }
  }

  // Dense wavy microfibres: continuous crimped 5-14 px curls packed between
  // the long fibres to give the matte, needle-felted body.
  const microSpacing = 7.05;
  let microRow = 0;
  for (let gy = minY + microSpacing * 0.5; gy < maxY; gy += microSpacing, microRow++) {
    const shift = (microRow & 1) * microSpacing * 0.5;
    for (let gx = minX + microSpacing * 0.5 + shift; gx < maxX; gx += microSpacing) {
      const sx = gx + (rnd() - 0.5) * microSpacing * 0.96;
      const sy = gy + (rnd() - 0.5) * microSpacing * 0.96;
      if (!insidePolygon(edge, sx, sy)) continue;
      if (rnd() < 0.42) continue;
      const edgeDist = distanceToOutline(edge, sx, sy);
      if (edgeDist < 1.5) continue;
      const [fx, fy] = plushFlow(sx, sy);
      const jitter = (rnd() - 0.5) * 1.4;
      const cj = Math.cos(jitter), sj = Math.sin(jitter);
      const dx = fx * cj - fy * sj;
      const dy = fx * sj + fy * cj;
      const wanted = 6.6 + Math.pow(rnd(), 1.25) * 11.8;
      const len = Math.min(wanted, Math.max(5.5, edgeDist * 0.9 + 2.5));
      const bend = (rnd() - 0.5) * len * 0.88;
      const crimp = (rnd() - 0.5) * len * 0.72;
      const segs = strandSegments(sx, sy, dx, dy, len, bend, crimp, rnd() < 0.65);
      const widthPick = rnd();
      const widthIndex = widthPick < 0.55 ? 0 : widthPick < 0.88 ? 1 : 2;
      const opIndex = rnd() < 0.55 ? 0 : 1;
      const tonePick = rnd();
      const toneIndex = tonePick < 0.3 ? 2 : tonePick < 0.72 ? 1 : 0;
      micro[((widthIndex * 2) + opIndex) * 3 + toneIndex].parts.push(segmentsPath(segs));
    }
  }

  // Dark undercoat: coarser, wider, short fibres that show between the strands.
  const underSpacing = 14.5;
  let underRow = 0;
  for (let gy = minY + underSpacing * 0.5; gy < maxY; gy += underSpacing, underRow++) {
    const shift = (underRow & 1) * underSpacing * 0.5;
    for (let gx = minX + underSpacing * 0.5 + shift; gx < maxX; gx += underSpacing) {
      const sx = gx + (rnd() - 0.5) * underSpacing * 0.9;
      const sy = gy + (rnd() - 0.5) * underSpacing * 0.9;
      if (!insidePolygon(edge, sx, sy)) continue;
      if (rnd() > 0.62) continue;
      const edgeDist = distanceToOutline(edge, sx, sy);
      if (edgeDist < 2) continue;
      const [fx, fy] = plushFlow(sx, sy);
      const jitter = (rnd() - 0.5) * 0.46;
      const cj = Math.cos(jitter), sj = Math.sin(jitter);
      const dx = fx * cj - fy * sj;
      const dy = fx * sj + fy * cj;
      const len = Math.min(12 + rnd() * 9, Math.max(7, edgeDist * (0.68 + rnd() * 0.42)));
      const bend = (rnd() - 0.5) * len * 0.46;
      const segs = strandSegments(sx, sy, dx, dy, len, bend, (rnd() - 0.5) * len * 0.22, rnd() < 0.36);
      const wIndex = rnd() < 0.55 ? 0 : 1;
      const opIndex = rnd() < 0.55 ? 0 : 1;
      undercoat[wIndex * 2 + opIndex].parts.push(segmentsPath(segs));
    }
  }

  // Generous velvety halo: 3-4 fine curled fibres per edge point, 3-10 px long.
  const haloCount = Math.round(perimeter / 2.15);
  const haloPoints = resampleOutline(edge, haloCount);
  for (let i = 0; i < haloPoints.length; i++) {
    const p = haloPoints[i];
    const prev = haloPoints[(i + haloPoints.length - 1) % haloPoints.length];
    const next = haloPoints[(i + 1) % haloPoints.length];
    let tx = next[0] - prev[0];
    let ty = next[1] - prev[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl; ty /= tl;
    const nx = ty, ny = -tx;
    const [fx, fy] = plushFlow(p[0], p[1]);
    const baseDx = nx * 0.82 + fx * 0.18;
    const baseDy = ny * 0.82 + fy * 0.18;
    const topness = clamp01((-p[1] - 20) / 220);
    const fibers = 3 + (rnd() < 0.58 ? 1 : 0);
    for (let k = 0; k < fibers; k++) {
      const lean = (rnd() - 0.5) * 1.15;
      const cl = Math.cos(lean), sl = Math.sin(lean);
      const ux0 = baseDx * cl - baseDy * sl;
      const uy0 = baseDx * sl + baseDy * cl;
      const norm = Math.hypot(ux0, uy0) || 1;
      const ux = ux0 / norm, uy = uy0 / norm;
      const len = Math.min(13.2, (4.1 + Math.pow(rnd(), 1.35) * 8.2) * (0.98 + 0.14 * topness));
      const bend = (rnd() - 0.5) * len * 1.25;
      const inset = 1 + rnd() * 1.4;
      const p0 = [p[0] - nx * inset, p[1] - ny * inset];
      const p2 = [p0[0] + ux * len - uy * bend, p0[1] + uy * len + ux * bend];
      const c = [
        p0[0] + ux * len * 0.55 - uy * bend * 0.8,
        p0[1] + uy * len * 0.55 + ux * bend * 0.8
      ];
      const wPick = rnd();
      const wIndex = wPick < 0.52 ? 0 : wPick < 0.86 ? 1 : 2;
      const opIndex = rnd() < 0.52 ? 0 : 1;
      halo[wIndex * 2 + opIndex].parts.push(quadSubpath(p0, c, p2));
    }
  }

  // A short fringe over the silhouette edge, so the clip line never reads hard.
  for (let i = 0; i < haloPoints.length; i += 2) {
    const p = haloPoints[i];
    const prev = haloPoints[(i + haloPoints.length - 1) % haloPoints.length];
    const next = haloPoints[(i + 1) % haloPoints.length];
    let tx = next[0] - prev[0];
    let ty = next[1] - prev[1];
    const tl = Math.hypot(tx, ty) || 1;
    tx /= tl; ty /= tl;
    const nx = ty, ny = -tx;
    const [fx, fy] = plushFlow(p[0], p[1]);
    let dx = nx * 0.78 + fx * 0.22;
    let dy = ny * 0.78 + fy * 0.22;
    const lean = (rnd() - 0.5) * 1.25;
    const cl = Math.cos(lean), sl = Math.sin(lean);
    const ux0 = dx * cl - dy * sl;
    const uy0 = dx * sl + dy * cl;
    const norm = Math.hypot(ux0, uy0) || 1;
    const ux = ux0 / norm, uy = uy0 / norm;
    const len = 1.4 + rnd() * 2.2;
    const bend = (rnd() - 0.5) * len * 1.25;
    const p0 = [p[0] - nx * 0.3 - tx * (rnd() - 0.5) * 2, p[1] - ny * 0.3 - ty * (rnd() - 0.5) * 2];
    const p2 = [p0[0] + ux * len - uy * bend, p0[1] + uy * len + ux * bend];
    const c = [
      p0[0] + ux * len * 0.55 - uy * bend * 0.8,
      p0[1] + uy * len * 0.55 + ux * bend * 0.8
    ];
    const wIndex = rnd() < 0.62 ? 0 : 1;
    const opIndex = rnd() < 0.55 ? 0 : 1;
    front[wIndex * 2 + opIndex].parts.push(quadSubpath(p0, c, p2));
  }

  return {
    fur: finishShop(fur),
    micro: finishShop(micro),
    tips: finishShop(tips),
    shadow: finishShop(shadow),
    glint: finishShop(glint),
    undercoat: finishShop(undercoat),
    halo: finishShop(halo),
    guard: [],
    front: finishShop(front)
  };
}

function plushFur(shape) {
  let fur = PLUSH_FUR_CACHE.get(shape);
  if (!fur) {
    fur = buildPlushFur(shape);
    PLUSH_FUR_CACHE.set(shape, fur);
  }
  return fur;
}

// Fine silicone grain: tiny baked specks, soft enough to stay clean at small sizes.
function buildSoftGrain(id, size, seed) {
  const rnd = mulberry32(seed);
  const body = [];
  for (let i = 0; i < 210; i++) {
    const x = 2 + rnd() * (size - 4);
    const y = 2 + rnd() * (size - 4);
    const white = rnd() < 0.52;
    const color = white ? '#FFFFFF' : '#000000';
    const r = 0.45 + Math.pow(rnd(), 1.8) * 1.15;
    const op = white ? 0.04 + rnd() * 0.09 : 0.025 + rnd() * 0.07;
    body.push('<circle cx="' + fmt(x) + '" cy="' + fmt(y) + '" r="' + fmt(r) + '" fill="' + color +
      '" opacity="' + fmt(op) + '"/>');
  }
  for (let i = 0; i < 46; i++) {
    const x = 2 + rnd() * (size - 4);
    const y = 2 + rnd() * (size - 4);
    const a = rnd() * Math.PI;
    const len = 1.4 + rnd() * 2.4;
    const dx = Math.cos(a) * len;
    const dy = Math.sin(a) * len;
    const white = rnd() < 0.5;
    body.push('<path d="M ' + fmt(x) + ' ' + fmt(y) + ' l ' + fmt(dx) + ' ' + fmt(dy) +
      '" stroke="' + (white ? '#FFFFFF' : '#000000') + '" stroke-width="' + fmt(0.6 + rnd() * 0.5) +
      '" stroke-linecap="round" fill="none" opacity="' + fmt(white ? 0.07 + rnd() * 0.08 : 0.04 + rnd() * 0.05) + '"/>');
  }
  return '<pattern id="' + id + '" width="' + size + '" height="' + size +
    '" patternUnits="userSpaceOnUse">' + body.join('') + '</pattern>';
}

const SOFT_GRAIN = buildSoftGrain('softGrain', 118, 0x50F7);

// Felted wool grain: tiny bright and dark specks plus short matted fibres.
function buildPlushGrainPattern(id, size, specks, fibers, seed, rotate) {
  const rnd = mulberry32(seed);
  let body = '';
  for (let i = 0; i < specks; i++) {
    const x = 1 + rnd() * (size - 2);
    const y = 1 + rnd() * (size - 2);
    const white = rnd() < 0.55;
    const r = 0.35 + Math.pow(rnd(), 2) * 0.95;
    const op = white ? 0.05 + rnd() * 0.09 : 0.03 + rnd() * 0.07;
    body += '<circle cx="' + fmt(x) + '" cy="' + fmt(y) + '" r="' + fmt(r) + '" fill="' +
      (white ? '#FFFFFF' : '#000000') + '" opacity="' + fmt(op) + '"/>';
  }
  for (let i = 0; i < fibers; i++) {
    const x = 1 + rnd() * (size - 2);
    const y = 1 + rnd() * (size - 2);
    const angle = rnd() * Math.PI;
    const len = 1.2 + rnd() * 2.6;
    const white = rnd() < 0.5;
    body += '<path d="M' + compactNumber(x) + ' ' + compactNumber(y) + 'l' +
      compactNumber(Math.cos(angle) * len) + ' ' + compactNumber(Math.sin(angle) * len) +
      '" stroke="' + (white ? '#FFFFFF' : '#000000') + '" stroke-width="0.55" stroke-linecap="round" fill="none" opacity="' +
      fmt(white ? 0.08 + rnd() * 0.1 : 0.04 + rnd() * 0.06) + '"/>';
  }
  return '<pattern id="' + id + '" width="' + size + '" height="' + size +
    '" patternUnits="userSpaceOnUse" patternTransform="rotate(' + rotate + ')">' + body + '</pattern>';
}

const PLUSH_GRAIN = buildPlushGrainPattern('plushGrain', 116, 100, 20, 0x91A3, -9);

// Matted felt nap: short curled tufts lying in every direction, breaking the
// brushed flow just enough to read like needle-felted wool up close.
function buildPlushFeltPattern(id, size, tufts, seed, rotate) {
  const rnd = mulberry32(seed);
  let body = '';
  for (let i = 0; i < tufts; i++) {
    const x = 4 + rnd() * (size - 8);
    const y = 4 + rnd() * (size - 8);
    const angle = rnd() * TAU;
    const len = 3 + rnd() * 5;
    const bow = (rnd() - 0.5) * len * 1.1;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const px = -dy, py = dx;
    const x1 = x + dx * len * 0.5 + px * bow;
    const y1 = y + dy * len * 0.5 + py * bow;
    const x2 = x + dx * len + px * bow * 0.4;
    const y2 = y + dy * len + py * bow * 0.4;
    const white = rnd() < 0.52;
    body += '<path d="M' + furSeq([x, y]) + 'q' + furSeq([x1 - x, y1 - y, x2 - x1, y2 - y1]) +
      '" fill="none" stroke="' + (white ? '#FFFFFF' : '#000000') + '" stroke-width="' +
      fmt(0.45 + rnd() * 0.55) + '" stroke-linecap="round" opacity="' +
      fmt(white ? 0.055 + rnd() * 0.085 : 0.04 + rnd() * 0.066) + '"/>';
  }
  for (let i = 0; i < Math.round(tufts * 0.8); i++) {
    const x = 2 + rnd() * (size - 4);
    const y = 2 + rnd() * (size - 4);
    const white = rnd() < 0.5;
    body += '<circle cx="' + fmt(x) + '" cy="' + fmt(y) + '" r="' + fmt(0.3 + Math.pow(rnd(), 2) * 0.6) +
      '" fill="' + (white ? '#FFFFFF' : '#000000') + '" opacity="' +
      fmt(white ? 0.05 + rnd() * 0.07 : 0.03 + rnd() * 0.05) + '"/>';
  }
  return '<pattern id="' + id + '" width="' + size + '" height="' + size +
    '" patternUnits="userSpaceOnUse" patternTransform="rotate(' + rotate + ')">' + body + '</pattern>';
}

const PLUSH_FELT = buildPlushFeltPattern('plushFelt', 138, 50, 0x4D2B, -13);

function buildPlushPadGrain(id, size, specks, seed, rotate) {
  const rnd = mulberry32(seed);
  let body = '';
  for (let i = 0; i < specks; i++) {
    const x = 1 + rnd() * (size - 2);
    const y = 1 + rnd() * (size - 2);
    const white = rnd() < 0.55;
    const r = 0.28 + Math.pow(rnd(), 2) * 0.62;
    const op = white ? 0.065 + rnd() * 0.1 : 0.04 + rnd() * 0.075;
    body += '<circle cx="' + fmt(x) + '" cy="' + fmt(y) + '" r="' + fmt(r) + '" fill="' +
      (white ? '#FFFFFF' : '#000000') + '" opacity="' + fmt(op) + '"/>';
  }
  for (let i = 0; i < Math.round(size * 0.36); i++) {
    const x = 2 + rnd() * (size - 4);
    const y = 2 + rnd() * (size - 4);
    const angle = rnd() * Math.PI;
    const len = 1.4 + rnd() * 2.4;
    const bow = (rnd() - 0.5) * len * 1.1;
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const px = -dy, py = dx;
    const x1 = x + dx * len * 0.5 + px * bow;
    const y1 = y + dy * len * 0.5 + py * bow;
    const x2 = x + dx * len + px * bow * 0.4;
    const y2 = y + dy * len + py * bow * 0.4;
    const white = rnd() < 0.52;
    body += '<path d="M' + furSeq([x, y]) + 'q' + furSeq([x1 - x, y1 - y, x2 - x1, y2 - y1]) +
      '" fill="none" stroke="' + (white ? '#FFFFFF' : '#000000') + '" stroke-width="' +
      fmt(0.45 + rnd() * 0.35) + '" stroke-linecap="round" opacity="' +
      fmt(white ? 0.07 + rnd() * 0.1 : 0.045 + rnd() * 0.07) + '"/>';
  }
  return '<pattern id="' + id + '" width="' + size + '" height="' + size +
    '" patternUnits="userSpaceOnUse" patternTransform="rotate(' + rotate + ')">' + body + '</pattern>';
}

const PLUSH_PAD_GRAIN = buildPlushPadGrain('plushGrainPad', 44, 58, 0x7C21, 13);

const SPIRAL = (() => {
  const points = [];
  const turns = 2.2;
  const count = 46;
  for (let i = 0; i <= count; i++) {
    const k = i / count;
    const angle = k * turns * TAU - Math.PI / 2;
    const r = 2 + k * 38;
    points.push((i ? 'L' : 'M') + fmt(Math.cos(angle) * r) + ' ' + fmt(Math.sin(angle) * r));
  }
  return points.join(' ');
})();

function backgroundFor(background, custom) {
  if (Object.hasOwn(gradients, background)) {
    const [, first, last] = gradients[background];
    return {
      fill: 'url(#bgGrad)',
      dark: (luminance(first) + luminance(last)) / 2 < 0.45,
      defs: '<linearGradient id="bgGrad" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="' + first + '"/>' +
        '<stop offset="1" stop-color="' + last + '"/></linearGradient>'
    };
  }
  if (Object.hasOwn(solids, background)) {
    const fill = solids[background][1];
    return { fill, dark: luminance(fill) < 0.42, defs: '' };
  }
  if (background === 'custom') {
    const fill = normalizeHex(custom);
    if (!fill) throw new Error('Invalid background');
    return { fill, dark: luminance(fill) < 0.42, defs: '' };
  }
  if (background === 'transparent') return { fill: null, dark: false, defs: '' };
  throw new Error('Invalid background');
}

// ---------------------------------------------------------------------------
// Face drawing. `f` carries the paint the current texture uses for eyes and mouth.

function strokeAttrs(f, width = 13) {
  return 'fill="none" stroke="' + f.stroke + '" stroke-width="' + width +
    '" stroke-linecap="round" stroke-linejoin="round"';
}

function eyeMarkup(cx, cy, rx, ry, attrs, style) {
  if (style === 'pixel') {
    const radius = Math.min(rx, ry) * 0.38;
    return '<rect x="' + fmt(cx - rx) + '" y="' + fmt(cy - ry) + '" width="' + fmt(rx * 2) +
      '" height="' + fmt(ry * 2) + '" rx="' + fmt(radius) + '" ' + attrs + '/>';
  }
  if (style === 'bean') {
    const radius = Math.min(rx, ry);
    return '<rect x="' + fmt(cx - rx) + '" y="' + fmt(cy - ry) + '" width="' + fmt(rx * 2) +
      '" height="' + fmt(ry * 2) + '" rx="' + fmt(radius) + '" ' + attrs + '/>';
  }
  return '<ellipse cx="' + fmt(cx) + '" cy="' + fmt(cy) + '" rx="' + fmt(rx) + '" ry="' + fmt(ry) + '" ' + attrs + '/>';
}

function eyeSocket(cx, cy, rx, ry, f) {
  if (!f.socket) return '';
  return eyeMarkup(cx, cy + 5, rx + 11, ry + 11, 'fill="' + f.socket + '" opacity="0.45"', f.face);
}

// Soft felt pad used by the plush face: fuzzy rim, drop shadow, inner shade,
// wool grain and a soft top-left highlight. No hard outline, no dotted ring.
function padTag(style, cx, cy, rx, ry, attrs) {
  if (style === 'pixel') {
    const radius = Math.min(rx, ry) * 0.4;
    return '<rect x="' + fmt(cx - rx) + '" y="' + fmt(cy - ry) + '" width="' + fmt(rx * 2) +
      '" height="' + fmt(ry * 2) + '" rx="' + fmt(radius) + '" ' + attrs + '/>';
  }
  if (style === 'bean') {
    const radius = Math.min(rx, ry);
    return '<rect x="' + fmt(cx - rx) + '" y="' + fmt(cy - ry) + '" width="' + fmt(rx * 2) +
      '" height="' + fmt(ry * 2) + '" rx="' + fmt(radius) + '" ' + attrs + '/>';
  }
  return '<ellipse cx="' + fmt(cx) + '" cy="' + fmt(cy) + '" rx="' + fmt(rx) + '" ry="' + fmt(ry) + '" ' + attrs + '/>';
}

function feltPad(style, cx, cy, rx, ry, f, opts = {}) {
  const expand = opts.fuzz ?? 2.2;
  const shadowDy = opts.shadowDy ?? 8.5;
  const shadow = opts.shadow === false ? '' :
    padTag(style, cx, cy + shadowDy, rx + 2.5, ry + 2.5,
      'fill="' + f.shadow + '" opacity="0.4" filter="url(#plushPadShadow)"');
  const fuzz = padTag(style, cx, cy, rx + expand, ry + expand,
    'fill="' + f.fill + '" stroke="' + f.fill + '" stroke-width="' + fmt(expand * 3) +
    '" opacity="0.5" filter="url(#plushPadFuzz)"');
  const base = padTag(style, cx, cy, rx, ry,
    'fill="' + f.fill + '" stroke="' + f.stroke + '" stroke-width="0.9" stroke-opacity="0.32"');
  const shade = padTag(style, cx, cy, rx, ry, 'fill="url(#' + f.shadeId + ')"');
  const grain = padTag(style, cx, cy, rx, ry, 'fill="url(#plushGrainPad)" opacity="' + (f.dark ? '0.35' : '0.95') + '"');
  const hl = f.dark ? '' :
    '<ellipse cx="' + fmt(cx - rx * 0.22) + '" cy="' + fmt(cy - ry * 0.28) +
    '" rx="' + fmt(rx * 0.58) + '" ry="' + fmt(ry * 0.4) + '" fill="' + f.lightTint +
    '" opacity="0.34" filter="url(#plushPadFuzz)"/>';
  return '<g>' + shadow + fuzz + base + shade + grain + hl + '</g>';
}

function feltPathPad(d, f, tx, ty, scale) {
  return '<g transform="translate(' + fmt(tx) + ' ' + fmt(ty) + ') scale(' + fmt(scale) + ')">' +
    '<path d="' + d + '" transform="translate(0 5)" fill="' + f.shadow + '" opacity="0.4" filter="url(#plushPadShadow)"/>' +
    '<path d="' + d + '" fill="' + f.fill + '" stroke="' + f.fill + '" stroke-width="7" stroke-linejoin="round" opacity="0.5" filter="url(#plushPadFuzz)"/>' +
    '<path d="' + d + '" fill="' + f.fill + '" stroke="' + f.stroke + '" stroke-width="1.2" stroke-opacity="0.32"/>' +
    '<path d="' + d + '" fill="url(#' + f.shadeId + ')"/>' +
    '<path d="' + d + '" fill="url(#plushGrainPad)" opacity="' + (f.dark ? '0.35' : '0.95') + '"/>' +
    (f.dark ? '' : '<ellipse cx="-5" cy="-12" rx="9" ry="5" fill="' + f.lightTint + '" opacity="0.34" filter="url(#plushPadFuzz)"/>') +
    '</g>';
}

// Pressed clay pad: matte piece with soft embedding shadow, chubby bevel and
// only a diffuse warm lift, never a hard specular dot.
function clayPad(style, cx, cy, rx, ry, f, opts = {}) {
  const shadowDy = opts.shadowDy ?? 5.2;
  const embed = padTag(style, cx, cy + shadowDy, rx + 2.6, ry + 2.6,
    'fill="' + f.embedTint + '" opacity="0.36" filter="url(#clayPadShadow)"');
  const seat = padTag(style, cx, cy + 1.5, rx + 1.5, ry + 1.5,
    'fill="' + f.embedTint + '" opacity="0.28" filter="url(#clayPadBlur)"');
  const base = padTag(style, cx, cy, rx, ry, 'fill="' + f.fill + '"');
  const form = padTag(style, cx, cy, rx, ry, 'fill="url(#' + (f.dark ? 'clayPadFormDark' : 'clayPadForm') + ')"');
  const grain = padTag(style, cx, cy, rx, ry, 'fill="url(#clayPadGrain)" opacity="' + (f.dark ? '0.35' : '0.55') + '"');
  const lift = padTag(style, cx - rx * 0.16, cy - ry * 0.2, rx * 0.62, ry * 0.46,
    'fill="#FFFFFF" opacity="' + (f.dark ? '0.055' : '0.105') + '" filter="url(#clayPadGlow)"');
  return '<g>' + embed + seat + base + form + grain + lift + '</g>';
}

function clayPathPad(d, f, tx, ty, scale) {
  return '<g transform="translate(' + fmt(tx) + ' ' + fmt(ty) + ') scale(' + fmt(scale) + ')">' +
    '<path d="' + d + '" transform="translate(0 4.5)" fill="' + f.embedTint + '" opacity="0.34" filter="url(#clayPadShadow)"/>' +
    '<path d="' + d + '" transform="translate(0 1.4)" fill="' + f.embedTint + '" opacity="0.26" filter="url(#clayPadBlur)"/>' +
    '<path d="' + d + '" fill="' + f.fill + '"/>' +
    '<path d="' + d + '" fill="url(#' + (f.dark ? 'clayPadFormDark' : 'clayPadForm') + ')"/>' +
    '<path d="' + d + '" fill="url(#clayPadGrain)" opacity="' + (f.dark ? '0.32' : '0.5') + '"/>' +
    '<ellipse cx="-4" cy="-11" rx="8" ry="4.5" fill="#FFFFFF" opacity="' + (f.dark ? '0.07' : '0.13') + '" filter="url(#clayPadGlow)"/>' +
    '</g>';
}

// Felted thread: a soft halo stroke under a rounded core, used for stitched
// mouths, closed eyes and eyebrows so they never look like hard vectors.
function threadPath(d, f, width = 13) {
  if (f.clay) {
    const core = Math.max(7, width - 2);
    const edge = ' fill="none" stroke-linecap="round" stroke-linejoin="round"';
    return '<path d="' + d + '" transform="translate(0 2.6)" stroke="' + f.embedTint + '" stroke-width="' +
      fmt(core + 2.2) + '" opacity="0.32" filter="url(#clayPadBlur)"' + edge + '/>' +
      '<path d="' + d + '" stroke="' + f.stroke + '" stroke-width="' + fmt(core) + '"' + edge + '/>' +
      '<path d="' + d + '" transform="translate(-0.6 -1.1)" stroke="' + f.strokeLight + '" stroke-width="' +
      fmt(core * 0.24) + '" opacity="0.34"' + edge + '/>';
  }
  if (!f.felt) return '<path d="' + d + '" ' + strokeAttrs(f, width) + '/>';
  const core = Math.max(7.5, width - 2.5);
  return '<path d="' + d + '" fill="none" stroke="' + f.stroke + '" stroke-width="' + fmt(core + 5) +
    '" stroke-linecap="round" stroke-linejoin="round" opacity="0.2"/>' +
    '<path d="' + d + '" fill="none" stroke="' + f.stroke + '" stroke-width="' + fmt(core) +
    '" stroke-linecap="round" stroke-linejoin="round"/>';
}

function browMarkup(f, dy = 0) {
  if (f.face !== 'cheeky') return '';
  const base = EYE_Y + dy - 81;
  return threadPath('M -112 ' + fmt(base + 6) + ' Q -80 ' + fmt(base - 12) + ' -46 ' + fmt(base - 2), f, 9) +
    threadPath('M 46 ' + fmt(base - 4) + ' Q 80 ' + fmt(base - 19) + ' 112 ' + fmt(base + 8), f, 9);
}

function cheekBlush(f) {
  if (!f.blush) return '';
  if (f.felt) {
    return '<ellipse cx="-118" cy="46" rx="34" ry="18" fill="url(#plushBlush)" filter="url(#plushBlushBlur)"/>' +
      '<ellipse cx="118" cy="46" rx="34" ry="18" fill="url(#plushBlush)" filter="url(#plushBlushBlur)"/>';
  }
  if (f.clay) {
    return '<ellipse cx="-118" cy="46" rx="29" ry="14.5" fill="url(#clayBlush)" filter="url(#clayBlushBlur)"/>' +
      '<ellipse cx="118" cy="46" rx="29" ry="14.5" fill="url(#clayBlush)" filter="url(#clayBlushBlur)"/>';
  }
  if (f.flat) {
    return '<ellipse cx="-120" cy="46" rx="30" ry="16" fill="#FF5C90" opacity="0.36"/>' +
      '<ellipse cx="120" cy="46" rx="30" ry="16" fill="#FF5C90" opacity="0.36"/>';
  }
  return '<ellipse cx="-120" cy="46" rx="30" ry="16" fill="#FF6B9A" opacity="0.3"/>' +
    '<ellipse cx="120" cy="46" rx="30" ry="16" fill="#FF6B9A" opacity="0.3"/>';
}

function gazeShift(f, factor = 1) {
  return {
    x: (f.gaze?.x ?? 0) * 10 * factor,
    y: (f.gaze?.y ?? 0) * 6 * factor
  };
}

function eyesOpen(dx, dy, rx, ry, f) {
  const style = f.face ?? 'classic';
  const shift = gazeShift(f);
  if (style === 'dots') {
    const cxL = -DOT_X + dx * 0.6 + shift.x;
    const cxR = DOT_X + dx * 0.6 + shift.x;
    const cy = DOTS_Y + dy * 0.6 + shift.y * 0.7;
    const squash = Math.max(0.22, Math.min(1, ry / 48));
    const draw = cx => f.clay
      ? clayPad('dots', cx, cy, DOT_R * 0.96, DOT_R * squash * 0.96, f, { shadowDy: 4.5 })
      : f.felt
        ? feltPad('dots', cx, cy, DOT_R * 0.96, DOT_R * squash * 0.96, f, { shadowDy: 5, fuzz: 1.6 })
        : eyeSocket(cx, cy, DOT_R, DOT_R * squash, f) +
          eyeMarkup(cx, cy, DOT_R, DOT_R * squash, 'fill="' + f.fill + '"', style);
    return draw(cxL) + draw(cxR);
  }
  if (style === 'bean') { rx = 31 * (rx / 32); ry = 66 * (ry / 48); }
  else if (style === 'round') { rx *= 1.18; ry *= 0.9; }
  else if (style === 'cheeky') { rx *= 1.06; ry *= 0.94; }
  if (f.felt) {
    rx *= 0.94;
    ry *= 0.94;
  }
  const lx = EYE_L + dx + shift.x;
  const rxx = EYE_R + dx + shift.x;
  const cy = EYE_Y + dy + shift.y;
  const eye = cx => {
    if (f.clay) return clayPad(style, cx, cy, rx, ry, f);
    if (f.felt) return feltPad(style, cx, cy, rx, ry, f);
    return eyeSocket(cx, cy, rx, ry, f) +
      eyeMarkup(cx, cy, rx, ry, 'fill="' + f.fill + '"', style);
  };
  return eye(lx) + eye(rxx) + browMarkup(f, dy + shift.y);
}

function eyePairCenters(f) {
  const shift = gazeShift(f, 0.6);
  if (f.face === 'dots') {
    return { left: -DOT_X + shift.x, right: DOT_X + shift.x, y: DOTS_Y + shift.y, width: 22 };
  }
  return { left: EYE_L + shift.x, right: EYE_R + shift.x, y: EYE_Y + shift.y, width: f.face === 'bean' ? 25 : 28 };
}

function eyesClosed(dy, f) {
  const c = eyePairCenters(f);
  const y = c.y + dy;
  const w = c.width;
  return threadPath('M ' + fmt(c.left - w) + ' ' + fmt(y) + ' Q ' + fmt(c.left) + ' ' + fmt(y + 22) + ' ' +
    fmt(c.left + w) + ' ' + fmt(y), f) +
    threadPath('M ' + fmt(c.right - w) + ' ' + fmt(y) + ' Q ' + fmt(c.right) + ' ' + fmt(y + 22) + ' ' +
    fmt(c.right + w) + ' ' + fmt(y), f) +
    browMarkup(f, dy + c.y - (f.face === 'dots' ? DOTS_Y : EYE_Y));
}

function eyesHappy(dy, f) {
  const c = eyePairCenters(f);
  const y = c.y + dy;
  const w = c.width;
  return threadPath('M ' + fmt(c.left - w) + ' ' + fmt(y) + ' Q ' + fmt(c.left) + ' ' + fmt(y - 32) + ' ' +
    fmt(c.left + w) + ' ' + fmt(y), f) +
    threadPath('M ' + fmt(c.right - w) + ' ' + fmt(y) + ' Q ' + fmt(c.right) + ' ' + fmt(y - 32) + ' ' +
    fmt(c.right + w) + ' ' + fmt(y), f) +
    browMarkup(f, dy + c.y - (f.face === 'dots' ? DOTS_Y : EYE_Y));
}

function smile(dy, width, depth, f) {
  return threadPath('M ' + fmt(-width) + ' ' + fmt(MOUTH_Y + dy) + ' Q 0 ' + fmt(MOUTH_Y + dy + depth) +
    ' ' + fmt(width) + ' ' + fmt(MOUTH_Y + dy), f);
}

function openMouth(dy, width, depth, f) {
  if (f.felt) {
    return feltPad('classic', 0, MOUTH_Y - 22 + dy + depth * 0.44, width * 0.9, Math.max(10, depth * 0.42), f,
      { shadowDy: 4.5, fuzz: 1.2 });
  }
  const d = 'M ' + fmt(-width) + ' ' + fmt(MOUTH_Y - 22 + dy) + ' Q 0 ' + fmt(MOUTH_Y - 22 + dy + depth) +
    ' ' + fmt(width) + ' ' + fmt(MOUTH_Y - 22 + dy) + ' Z';
  if (f.clay) return clayPathPad(d, f, 0, 0, 1);
  return '<path d="' + d + '" fill="' + f.fill + '"/>';
}

function blinkAt(t) {
  const cycle = 3.6;
  const phase = ((t % cycle) + cycle) % cycle;
  return phase > cycle - 0.14;
}

function repeatPhase(value) {
  return ((value % 1) + 1) % 1;
}

function reactionEffects(reaction, p) {
  // Everything that floats outside the body is in root coordinates.
  if (reaction === 'heart') {
    const specs = [
      [-245, -115, 0.95, '#FF5C93'],
      [-145, -210, 0.7, '#FF8FB6'],
      [195, -195, 0.8, '#FF5C93'],
      [265, -70, 0.65, '#FF8FB6'],
      [-25, -235, 0.85, '#FF8FB6']
    ];
    let out = '';
    for (let i = 0; i < specs.length; i++) {
      const [ox, oy, size, fill] = specs[i];
      const sway = Math.sin(p * TAU + i * 1.3) * 8;
      const x = 512 + ox + sway;
      const y = 496 + oy - p * 55;
      const scale = size * (0.55 + 0.55 * Math.min(1, p * 2.2));
      const opacity = Math.sin(Math.PI * clamp01(p * 0.94 + 0.03));
      out += '<g transform="translate(' + fmt(x) + ' ' + fmt(y) + ') scale(' + fmt(scale) +
        ')" opacity="' + fmt(opacity) + '"><path d="' + HEART + '" fill="' + fill + '"/></g>';
    }
    return out;
  }
  if (reaction === 'wow') {
    const specs = [[-252, -176, 34], [242, -206, 25], [268, 108, 30], [-268, 88, 22]];
    const opacity = Math.sin(Math.PI * clamp01(p * 0.92 + 0.04));
    let out = '';
    for (let i = 0; i < specs.length; i++) {
      const [ox, oy, radius] = specs[i];
      const r = radius * (0.6 + 0.5 * Math.sin(Math.PI * p));
      const rot = p * 80 * (i % 2 ? -1 : 1);
      out += '<g transform="translate(' + fmt(512 + ox) + ' ' + fmt(496 + oy) + ') rotate(' + fmt(rot) +
        ')" opacity="' + fmt(opacity) + '"><path d="M 0 ' + fmt(-r) + ' Q 0 0 ' + fmt(r) +
        ' 0 Q 0 0 0 ' + fmt(r) + ' Q 0 0 ' + fmt(-r) + ' 0 Q 0 0 0 ' + fmt(-r) +
        ' Z" fill="#FFE27A" stroke="#E5A400" stroke-width="3"/></g>';
    }
    return out;
  }
  if (reaction === 'party') {
    const fade = p > 0.78 ? Math.max(0, (1 - p) / 0.22) : 1;
    let out = '';
    for (let i = 0; i < 18; i++) {
      const angle = i * 2.399963229728653 + 0.35;
      const speed = 0.75 + ((i * 37) % 10) / 25;
      const radius = 210 + p * 90 * speed;
      const x = 512 + Math.cos(angle) * radius;
      const y = 490 + Math.sin(angle) * radius * 0.92 + p * p * 40;
      const rotation = (angle * 180) / Math.PI + (i % 2 ? 1 : -1) * p * 480;
      const size = 18 + (i % 3) * 5;
      const fill = PARTY_COLORS[i % PARTY_COLORS.length];
      const piece = i % 3 === 0
        ? '<circle r="' + fmt(size * 0.34) + '" fill="' + fill + '"/>'
        : '<rect x="' + fmt(-size / 2) + '" y="' + fmt(-size * 0.32) + '" width="' + fmt(size) +
          '" height="' + fmt(size * 0.64) + '" rx="4" fill="' + fill + '"/>';
      out += '<g transform="translate(' + fmt(x) + ' ' + fmt(y) + ') rotate(' + fmt(rotation) +
        ')" opacity="' + fmt(fade) + '">' + piece + '</g>';
    }
    return out;
  }
  if (reaction === 'dizzy') {
    let out = '';
    for (let i = 0; i < 3; i++) {
      const angle = p * TAU * 2.2 + i * (TAU / 3);
      const x = 512 + Math.cos(angle) * 292;
      const y = 320 + Math.sin(angle) * 62;
      const fill = i === 1 ? '#FFE27A' : '#FFD166';
      out += '<g transform="translate(' + fmt(x) + ' ' + fmt(y) + ') rotate(' + fmt(p * 240 * (i % 2 ? -1 : 1)) +
        ') scale(32)" opacity="' + fmt(Math.sin(Math.PI * clamp01(p * 0.9 + 0.05))) +
        '"><path d="' + STAR5 + '" fill="' + fill + '" stroke="#E0A800" stroke-width="0.07"/></g>';
    }
    return out;
  }
  return '';
}

function stateOverlay(state, t, accent, bob) {
  if (state === 'listening') {
    let out = '';
    for (let i = 0; i < 2; i++) {
      const phase = repeatPhase(t * 0.75 + i * 0.5);
      const r = 288 + phase * 28;
      out += '<ellipse cx="512" cy="' + fmt(496 + bob) + '" rx="' + fmt(r) + '" ry="' + fmt(r * 0.95) +
        '" fill="none" stroke="' + accent + '" stroke-width="10" opacity="' + fmt((1 - phase) * 0.45) + '"/>';
    }
    return out;
  }
  if (state === 'thinking') {
    const dots = [[150, -226, 12], [198, -262, 10], [238, -292, 8]];
    let out = '';
    for (let i = 0; i < dots.length; i++) {
      const [ox, oy, r] = dots[i];
      const pulse = Math.sin(t * 3 - i * 0.9);
      out += '<circle cx="' + fmt(512 + ox) + '" cy="' + fmt(496 + bob + oy - pulse * 9) + '" r="' + r +
        '" fill="' + accent + '" opacity="' + fmt(0.4 + 0.55 * (0.5 + 0.5 * pulse)) + '"/>';
    }
    return out;
  }
  if (state === 'searching') {
    const cy = fmt(496 + bob);
    const ringRadius = 315;
    const circumference = TAU * ringRadius;
    const first = '<circle cx="512" cy="' + cy + '" r="' + ringRadius + '" fill="none" stroke="' + accent +
      '" stroke-width="10" stroke-linecap="round" stroke-dasharray="170 ' + fmt(circumference - 170) +
      '" opacity="0.72" transform="rotate(' + fmt((t * 150) % 360) + ' 512 ' + cy + ')"/>';
    const second = '<circle cx="512" cy="' + cy + '" r="' + ringRadius + '" fill="none" stroke="' + accent +
      '" stroke-width="8" stroke-linecap="round" stroke-dasharray="90 ' + fmt(circumference - 90) +
      '" opacity="0.35" transform="rotate(' + fmt((t * 150) % 360 + 180) + ' 512 ' + cy + ')"/>';
    return first + second;
  }
  if (state === 'sleeping') {
    let out = '';
    for (let i = 0; i < 3; i++) {
      const phase = repeatPhase(t * 0.32 + i / 3);
      const x = 512 + 135 + i * 40 + phase * 30;
      const y = 496 + bob - 185 - i * 12 - phase * 75;
      const scale = 0.85 + phase * 0.95;
      const opacity = Math.sin(Math.PI * phase) * 0.95;
      out += '<g transform="translate(' + fmt(x) + ' ' + fmt(y) + ') scale(' + fmt(scale) +
        ')" opacity="' + fmt(opacity) + '"><path d="M -16 -18 H 16 L -16 18 H 16" fill="none" stroke="' +
        accent + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>';
    }
    return out;
  }
  return '';
}

const GLASS_INK = '#0B1422';
const GLASS_LIGHT = '#FFFFFF';
const CLAY_FACE = '#F8F1E4';

function glassFaceHex(base) {
  return contrastRatio(GLASS_INK, base) >= contrastRatio(GLASS_LIGHT, base) ? GLASS_INK : GLASS_LIGHT;
}

function autoFaceHex(texture, base) {
  const lum = luminance(base);
  if (texture === 'gloss') return '#FFFFFF';
  if (texture === 'clay') return lum > 0.72 ? INK : CLAY_FACE;
  if (texture === 'plush') return lum <= 0.7 ? PLUSH_CREAM_INK : INK;
  if (texture === 'glass') return glassFaceHex(base);
  if (texture === 'soft') return lum >= 0.3 ? SOFT_INK : CREAM_INK;
  return lum < 0.28 ? CREAM_INK : INK;
}

export function faceColors(settings) {
  const texture = settings && Object.hasOwn(textures, settings.texture) ? settings.texture : defaults.texture;
  const base = normalizeHex(settings?.color) ?? defaults.color;
  const auto = autoFaceHex(texture, base);
  return {
    eye: normalizeHex(settings?.eyeColor) ?? auto,
    mouth: normalizeHex(settings?.mouthColor) ?? auto
  };
}

function relativeLuminance(hex) {
  const channels = hexToRgb(hex).map(value => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function contrastRatio(a, b) {
  const first = relativeLuminance(a);
  const second = relativeLuminance(b);
  const hi = Math.max(first, second);
  const lo = Math.min(first, second);
  return (hi + 0.05) / (lo + 0.05);
}

export function faceContrast(settings) {
  const face = faceColors(settings);
  const base = normalizeHex(settings?.color) ?? defaults.color;
  return { eye: contrastRatio(face.eye, base), mouth: contrastRatio(face.mouth, base) };
}

export function suggestFaceColor(color) {
  const base = normalizeHex(color) ?? defaults.color;
  const candidates = [SOFT_INK, INK, CREAM_INK, '#FFFFFF', '#0B1524', '#152232'];
  let best = candidates[0];
  let bestRatio = -1;
  for (const candidate of candidates) {
    const ratio = contrastRatio(candidate, base);
    if (ratio >= 4.5) return candidate;
    if (ratio > bestRatio) {
      bestRatio = ratio;
      best = candidate;
    }
  }
  return best;
}

function nameHash(text) {
  let hash = 2166136261 >>> 0;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }
  return hash >>> 0 || 1;
}

const AVATAR_SHAPES = ['cloud', 'flower', 'clover', 'ghost', 'triangle', 'ball', 'blob'];
const AVATAR_FACES = ['bean', 'dots'];
const AVATAR_COLOR_HEX = new Set(['#60CC8B', '#F06BA6', '#F29B47', '#8D68F4', '#57BFAD', '#EE7648']);
const AVATAR_COLORS = colors.filter(([, hex]) => AVATAR_COLOR_HEX.has(hex)).map(([, hex]) => hex);
const AVATAR_BACKGROUNDS = ['noite', 'noite', 'grafite'];

// Deterministic avatar from a bot name: the same name always gets the same character.
export function avatarFromName(name) {
  const key = String(name ?? '').trim().toLowerCase();
  if (!key) throw new Error('Empty name');
  const rnd = mulberry32((nameHash(key) + 863 * 2654435761) >>> 0);
  const shape = AVATAR_SHAPES[Math.floor(rnd() * AVATAR_SHAPES.length)];
  const faceStyle = AVATAR_FACES[Math.floor(rnd() * AVATAR_FACES.length)];
  const color = AVATAR_COLORS[Math.floor(rnd() * AVATAR_COLORS.length)];
  const background = AVATAR_BACKGROUNDS[Math.floor(rnd() * AVATAR_BACKGROUNDS.length)];
  const texture = 'soft';
  const draft = { ...defaults, shape, texture, faceStyle, color, background, eyeColor: 'auto', mouthColor: 'auto' };
  if (faceContrast(draft).eye < 2.5) {
    const suggestion = suggestFaceColor(color);
    draft.eyeColor = suggestion;
    draft.mouthColor = suggestion;
  }
  return {
    shape, texture, faceStyle, color, background,
    eyeColor: draft.eyeColor, mouthColor: draft.mouthColor, frame: 'rounded'
  };
}

function prepare(settings, options = {}) {
  if (!settings || typeof settings !== 'object') throw new Error('Invalid settings');
  const { shape, color, background, frame = 'rounded', size = 512, state } = settings;
  const texture = settings.texture ?? defaults.texture;
  const faceStyle = settings.faceStyle ?? defaults.faceStyle;
  if (!Object.hasOwn(shapes, shape)) throw new Error('Invalid shape');
  if (!Object.hasOwn(textures, texture)) throw new Error('Invalid texture');
  if (!Object.hasOwn(faceStyles, faceStyle)) throw new Error('Invalid face style');
  const base = normalizeHex(color);
  if (!base) throw new Error('Invalid colour');
  if (!Object.hasOwn(states, state)) throw new Error('Invalid state');
  if (frame !== 'rounded' && frame !== 'circle') throw new Error('Invalid frame');
  if (size !== 512 && size !== 1024) throw new Error('Invalid export size');
  const bg = backgroundFor(background, settings.custom);
  const reaction = options.reaction ?? null;
  if (reaction !== null && !Object.hasOwn(reactions, reaction)) throw new Error('Invalid reaction');
  const p = clamp01(Number.isFinite(options.p) ? options.p : 0);
  const t = Number.isFinite(options.t) ? options.t : 0;
  const gaze = {
    x: clamp01(((Number.isFinite(options.gaze?.x) ? options.gaze.x : 0) + 1) / 2) * 2 - 1,
    y: clamp01(((Number.isFinite(options.gaze?.y) ? options.gaze.y : 0) + 1) / 2) * 2 - 1
  };
  return {
    shape, texture, faceStyle, color, base, background, frame, size, state, reaction, p, t, bg, gaze,
    titleOverride: options.title
  };
}

function mixHex(a, b, t) {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  const toHex = value => Math.round(Math.min(255, Math.max(0, value))).toString(16).padStart(2, '0');
  return ('#' + toHex(A[0] + (B[0] - A[0]) * t) + toHex(A[1] + (B[1] - A[1]) * t) + toHex(A[2] + (B[2] - A[2]) * t)).toUpperCase();
}

function glossColors(base) {
  const { h, s, l } = rgbToHsl(hexToRgb(base));
  return {
    top: hslToHex(h, clamp01(s * 0.9), clamp01(l + (1 - l) * 0.4)),
    light: hslToHex(h, clamp01(s * 0.97), clamp01(l + (1 - l) * 0.2)),
    base: hslToHex(h, clamp01(s * 1.02), l),
    rich: hslToHex(h, clamp01(s * 1.08), clamp01(l * 0.88)),
    deep: hslToHex(h, clamp01(s * 1.14), clamp01(l * 0.72)),
    deeper: hslToHex(h, clamp01(s * 1.2), clamp01(l * 0.53)),
    rim: hslToHex(h, clamp01(s * 0.72), clamp01(l + (1 - l) * 0.58)),
    shade: hslToHex(h, clamp01(s * 1.15), clamp01(l * 0.34))
  };
}

function glassColors(base) {
  const { h, s, l } = rgbToHsl(hexToRgb(base));
  return {
    bright: hslToHex(h, clamp01(s * 0.78), clamp01(l + (1 - l) * 0.86)),
    light: hslToHex(h, clamp01(s * 0.98), clamp01(l + (1 - l) * 0.5)),
    base: hslToHex(h, clamp01(s * 1.1), clamp01(Math.min(0.92, l * 1.04 + 0.02))),
    tint: hslToHex(h, clamp01(s * 1.14), l),
    deep: hslToHex(h, clamp01(s * 1.16), clamp01(l * 0.72)),
    deeper: hslToHex(h, clamp01(s * 1.22), clamp01(l * 0.46)),
    rim: hslToHex(h, clamp01(s * 0.8), clamp01(l + (1 - l) * 0.8))
  };
}

function clayColors(base) {
  const { h, s, l } = rgbToHsl(hexToRgb(base));
  return {
    top: hslToHex(h + 0.008, clamp01(s * 0.98), clamp01(l + (1 - l) * 0.44)),
    light: hslToHex(h + 0.006, clamp01(s * 1.02), clamp01(l + (1 - l) * 0.24)),
    base: hslToHex(h, clamp01(s * 1.07), clamp01(l * 0.99)),
    mid: hslToHex(h - 0.004, clamp01(s * 1.1), clamp01(l * 0.86)),
    deep: hslToHex(h - 0.01, clamp01(s * 1.12), clamp01(l * 0.71)),
    deeper: hslToHex(h - 0.018, clamp01(s * 1.14), clamp01(l * 0.52)),
    rim: hslToHex(h + 0.01, clamp01(s * 0.88), clamp01(l + (1 - l) * 0.62)),
    shade: mixHex(hslToHex(h - 0.03, clamp01(s * 1.1), clamp01(l * 0.5)), '#5B3828', 0.36)
  };
}

function flatColors(base) {
  const { h, s, l } = rgbToHsl(hexToRgb(base));
  return {
    top: hslToHex(h, clamp01(s * 0.99), clamp01(l + (1 - l) * 0.09)),
    base: hslToHex(h, clamp01(s * 1.01), l),
    bottom: hslToHex(h, clamp01(s * 1.04), clamp01(l * 0.91)),
    edge: hslToHex(h, clamp01(s * 1.06), clamp01(l * 0.76)),
    rim: hslToHex(h, clamp01(s * 0.9), clamp01(l + (1 - l) * 0.44))
  };
}

function softColors(base) {
  const { h, s, l } = rgbToHsl(hexToRgb(base));
  return {
    top: hslToHex(h, clamp01(s * 0.86), clamp01(l + (1 - l) * 0.24)),
    light: hslToHex(h, clamp01(s * 0.95), clamp01(l + (1 - l) * 0.11)),
    mid: hslToHex(h, clamp01(s), clamp01(l + (1 - l) * 0.02)),
    deep: hslToHex(h, clamp01(s * 1.06), clamp01(l * 0.86)),
    deeper: hslToHex(h, clamp01(s * 1.1), clamp01(l * 0.72)),
    rim: hslToHex(h, clamp01(s * 0.8), clamp01(l + (1 - l) * 0.4)),
    shade: hslToHex(h, clamp01(s), clamp01(l * 0.58))
  };
}

function plushColors(base) {
  const { h, s, l } = rgbToHsl(hexToRgb(base));
  const tone = (lightness, satMul = 1) => hslToHex(h, clamp01(s * satMul), clamp01(lightness));
  return {
    base: tone(l * 0.95, 1.05),
    light: tone(l + (1 - l) * 0.24, 1.01),
    mid: tone(l + (1 - l) * 0.1, 1.02),
    deep: tone(l * 0.66, 1.08),
    deeper: tone(l * 0.48, 1.12),
    shade: tone(l * 0.36, 1.08),
    rim: tone(l + (1 - l) * 0.44, 0.96),
    tip: tone(l + (1 - l) * 0.58, 0.92),
    glint: tone(l + (1 - l) * 0.82, 0.9),
    halo: tone(l + (1 - l) * 0.2, 1.02)
  };
}

function paletteFor(texture, base, bg) {
  const params = TEXTURE_PARAMS[texture];
  if (texture === 'soft') {
    const soft = softColors(base);
    return {
      params,
      cLight: soft.top,
      cMid: soft.light,
      cDeep: soft.deep,
      cDeeper: soft.deeper,
      cRim: soft.rim,
      accent: bg.dark ? lighten(base, 0.78) : darken(base, 0.3),
      soft
    };
  }
  if (texture === 'plush') {
    const plush = plushColors(base);
    return {
      params,
      cLight: plush.light,
      cMid: plush.mid,
      cDeep: plush.deep,
      cDeeper: plush.deeper,
      cRim: plush.rim,
      accent: bg.dark ? lighten(base, 0.78) : darken(base, 0.3),
      plush
    };
  }
  const accent = bg.dark ? lighten(base, 0.8) : darken(base, 0.3);
  if (texture === 'gloss') {
    const g = glossColors(base);
    return { params, cLight: g.light, cMid: g.rich, cDeep: g.deep, cDeeper: g.deeper, cRim: g.rim, accent, gloss: g };
  }
  if (texture === 'glass') {
    const g = glassColors(base);
    return { params, cLight: g.light, cMid: g.base, cDeep: g.deep, cDeeper: g.deeper, cRim: g.rim, accent, glass: g };
  }
  if (texture === 'clay') {
    const c = clayColors(base);
    return { params, cLight: c.light, cMid: c.mid, cDeep: c.deep, cDeeper: c.deeper, cRim: c.rim, accent, clay: c };
  }
  const f = flatColors(base);
  return { params, cLight: f.top, cMid: f.base, cDeep: f.bottom, cDeeper: f.edge, cRim: f.rim, accent, flat: f };
}

function faceStylesFor(texture, base, settings, faceStyle) {
  const autoHex = autoFaceHex(texture, base);
  const customEye = normalizeHex(settings.eyeColor);
  const customMouth = normalizeHex(settings.mouthColor);
  const felt = texture === 'plush';
  const clay = texture === 'clay';
  const glass = texture === 'glass';
  const gloss = texture === 'gloss';
  const flat = texture === 'flat';
  const styleFor = (hex, custom) => {
    const auto = !custom;
    if (auto && (gloss || clay)) {
      const clayDark = clay && luminance(autoHex) < 0.5;
      return {
        fill: clay ? autoHex : 'url(#eyeFill)',
        stroke: clay ? autoHex : '#FFFFFF',
        socket: null,
        face: faceStyle,
        blush: faceStyle === 'cheeky',
        clay, glass, gloss, flat,
        dark: clayDark,
        shadow: clay ? darken(base, 0.66) : null,
        embedTint: clay ? mixHex(darken(base, 0.7), '#3B261C', 0.35) : null,
        strokeLight: clay ? lighten(autoHex, clayDark ? 0.22 : 0.45) : null
      };
    }
    const dark = luminance(hex) < 0.5;
    return {
      fill: hex,
      stroke: hex,
      socket: null,
      felt,
      clay, glass, gloss, flat,
      dark,
      soft: texture === 'soft',
      shadow: felt ? darken(base, 0.64) : clay ? darken(base, 0.66) : null,
      shadeId: felt ? (dark ? 'plushPadShadeDark' : 'plushPadShade') : null,
      lightTint: felt ? lighten(hex, dark ? 0.08 : 0.16) : null,
      embedTint: clay ? mixHex(darken(base, 0.7), '#3B261C', 0.35) : null,
      strokeLight: clay ? lighten(hex, dark ? 0.2 : 0.45) : null,
      face: faceStyle,
      blush: faceStyle === 'cheeky'
    };
  };
  return {
    fEye: styleFor(customEye ?? autoHex, Boolean(customEye)),
    fMouth: styleFor(customMouth ?? autoHex, Boolean(customMouth))
  };
}

function motionFor(state, t, reaction, p) {
  let bob = 0;
  let tilt = 0;
  let sx = 1;
  let sy = 1;
  if (state === 'idle') {
    const w = t * TAU / 2.9;
    bob = Math.sin(w) * 9;
    sy = 1 + Math.sin(w - 0.9) * 0.012;
    sx = 1 - Math.sin(w - 0.9) * 0.008;
  } else if (state === 'listening') {
    bob = Math.sin(t * TAU / 3.2) * 5;
    tilt = -5 + Math.sin(t * TAU / 3.2) * 1.6;
  } else if (state === 'thinking') {
    bob = Math.sin(t * TAU / 3.6) * 4;
    tilt = 4 + Math.sin(t * 1.4) * 2;
  } else if (state === 'talking') {
    const w = t * TAU * 3.4;
    bob = Math.sin(w) * 5;
    sy = 1 + Math.sin(w) * 0.02;
    sx = 1 - Math.sin(w) * 0.01;
  } else if (state === 'searching') {
    bob = Math.sin(t * TAU / 2.6) * 5;
    tilt = Math.sin(t * 1.8) * 3.5;
  } else if (state === 'sleeping') {
    const w = t * TAU / 4.2;
    bob = Math.sin(w) * 9;
    sy = 1 + Math.sin(w) * 0.022;
    sx = 1 - Math.sin(w) * 0.014;
    tilt = 5;
  }

  if (reaction === 'heart') {
    const pulse = 1 + 0.07 * Math.sin(Math.PI * p);
    sx *= pulse;
    sy *= pulse;
  } else if (reaction === 'laugh') {
    bob -= Math.abs(Math.sin(p * Math.PI * 3)) * 24;
    tilt += Math.sin(p * Math.PI * 6) * 5;
  } else if (reaction === 'wow') {
    const pop = 1 + 0.08 * Math.sin(Math.PI * p);
    sx *= pop;
    sy *= pop;
  } else if (reaction === 'party') {
    bob -= Math.abs(Math.sin(p * Math.PI * 4)) * 10;
    tilt += Math.sin(p * Math.PI * 8) * 6;
  } else if (reaction === 'dizzy') {
    tilt += Math.sin(p * Math.PI * 5) * 10;
  }
  return { bob, tilt, sx, sy };
}

function dotsCenterDot(f, opts = {}) {
  const shift = gazeShift(f, 0.35);
  const cx = (opts.x ?? 0) + shift.x;
  const cy = DOTS_Y + (opts.dy ?? 0) + shift.y;
  const rx = opts.rx ?? DOT_R;
  const ry = opts.ry ?? DOT_R;
  if (f.clay) return clayPad('dots', cx, cy, rx, ry, f, { shadowDy: 4.5 });
  if (f.felt) return feltPad('dots', cx, cy, rx, ry, f, { shadowDy: 4.5, fuzz: 1.2 });
  return eyeMarkup(cx, cy, rx, ry, 'fill="' + f.fill + '"', 'dots');
}

function faceCore(state, reaction, p, t, f, fm) {
  const style = f.face ?? 'classic';
  const dots = style === 'dots';
  const bean = style === 'bean';
  if (reaction === 'heart') {
    const s = (dots ? 1.05 : 1.25) + 0.1 * Math.sin(p * Math.PI);
    const shift = gazeShift(f, 0.8);
    const xs = dots ? [-DOT_X, DOT_X] : [EYE_L, EYE_R];
    const y = dots ? DOTS_Y : EYE_Y + 2;
    if (f.clay) {
      return clayPathPad(HEART, f, xs[0] + shift.x, y + shift.y, s) +
        clayPathPad(HEART, f, xs[1] + shift.x, y + shift.y, s) +
        smile(0, 28, 30, fm);
    }
    if (f.felt) {
      return feltPathPad(HEART, f, xs[0] + shift.x, y + shift.y, s) +
        feltPathPad(HEART, f, xs[1] + shift.x, y + shift.y, s) +
        smile(0, 28, 30, fm);
    }
    return '<g transform="translate(' + fmt(xs[0] + shift.x) + ' ' + fmt(y + shift.y) + ') scale(' + fmt(s) + ')"><path d="' + HEART + '" fill="' + f.fill + '"/></g>' +
      '<g transform="translate(' + fmt(xs[1] + shift.x) + ' ' + fmt(y + shift.y) + ') scale(' + fmt(s) + ')"><path d="' + HEART + '" fill="' + f.fill + '"/></g>' +
      smile(0, 28, 30, fm);
  }
  if (reaction === 'laugh') return eyesHappy(4, f) + openMouth(0, 40, 62, fm);
  if (reaction === 'wow') {
    if (dots) {
      const shift = gazeShift(f, 0.6);
      if (f.clay) {
        return clayPad('dots', -DOT_X + shift.x, DOTS_Y - 6 + shift.y, DOT_R * 1.16, DOT_R * 1.16, f) +
          clayPad('dots', DOT_X + shift.x, DOTS_Y - 6 + shift.y, DOT_R * 1.16, DOT_R * 1.16, f) +
          clayPad('classic', 0, MOUTH_Y, 20, 27, fm, { shadowDy: 4.5 });
      }
      if (f.felt) {
        return feltPad('dots', -DOT_X + shift.x, DOTS_Y - 6 + shift.y, DOT_R * 1.18, DOT_R * 1.18, f) +
          feltPad('dots', DOT_X + shift.x, DOTS_Y - 6 + shift.y, DOT_R * 1.18, DOT_R * 1.18, f) +
          feltPad('classic', 0, MOUTH_Y, 20, 27, fm, { shadowDy: 4.5, fuzz: 1.2 });
      }
      return eyeMarkup(-DOT_X + shift.x, DOTS_Y - 6 + shift.y, DOT_R * 1.16, DOT_R * 1.16, 'fill="' + f.fill + '"', 'dots') +
        eyeMarkup(DOT_X + shift.x, DOTS_Y - 6 + shift.y, DOT_R * 1.16, DOT_R * 1.16, 'fill="' + f.fill + '"', 'dots') +
        '<ellipse cx="0" cy="' + MOUTH_Y + '" rx="20" ry="27" fill="' + fm.fill + '"/>';
    }
    return eyesOpen(0, -6, 40, 47, f) + (fm.clay
      ? clayPad('classic', 0, MOUTH_Y, 20, 27, fm, { shadowDy: 4.5 })
      : fm.felt
        ? feltPad('classic', 0, MOUTH_Y, 20, 27, fm, { shadowDy: 4.5, fuzz: 1.2 })
        : '<ellipse cx="0" cy="' + MOUTH_Y + '" rx="20" ry="27" fill="' + fm.fill + '"/>');
  }
  if (reaction === 'party') return eyesHappy(4, f) + openMouth(0, 40, 56, fm);
  if (reaction === 'dizzy') {
    const spinA = (t * 300 + p * 900) % 360;
    const spinB = 360 - ((t * 300 + p * 900) % 360);
    const exL = dots ? -DOT_X : EYE_L;
    const exR = dots ? DOT_X : EYE_R;
    const ey = dots ? DOTS_Y - 4 : EYE_Y;
    const wavy = 'M -24 ' + MOUTH_Y + ' Q -12 ' + (MOUTH_Y - 12) + ' 0 ' + MOUTH_Y +
      ' Q 12 ' + (MOUTH_Y + 12) + ' 24 ' + MOUTH_Y;
    if (f.clay) {
      const ink = luminance(f.fill) > 0.55 ? INK : CREAM_INK;
      const spiralF = { ...f, stroke: ink, fill: ink, embedTint: f.embedTint, strokeLight: lighten(ink, 0.45) };
      const padRx = dots ? DOT_R * 1.04 : 32;
      const padRy = dots ? DOT_R * 1.04 : 41;
      const spiralScale = dots ? 0.7 : 0.78;
      const spiral = threadPath(SPIRAL, spiralF, 12);
      return clayPad('dots', exL, ey, padRx, padRy, f) +
        clayPad('dots', exR, ey, padRx, padRy, f) +
        '<g transform="translate(' + exL + ' ' + ey + ') rotate(' + fmt(spinA) + ') scale(' + spiralScale + ')">' + spiral + '</g>' +
        '<g transform="translate(' + exR + ' ' + ey + ') rotate(' + fmt(spinB) + ') scale(' + spiralScale + ')">' + spiral + '</g>' +
        threadPath(wavy, fm);
    }
    if (f.felt) {
      const ink = luminance(f.fill) > 0.55 ? INK : CREAM_INK;
      const spiralF = { ...f, stroke: ink, fill: ink, felt: true };
      const padRx = dots ? DOT_R * 1.04 : 32;
      const padRy = dots ? DOT_R * 1.04 : 41;
      const spiralScale = dots ? 0.7 : 0.78;
      const spiral = threadPath(SPIRAL, spiralF, 12);
      return feltPad('dots', exL, ey, padRx, padRy, f) +
        feltPad('dots', exR, ey, padRx, padRy, f) +
        '<g transform="translate(' + exL + ' ' + ey + ') rotate(' + fmt(spinA) + ') scale(' + spiralScale + ')">' + spiral + '</g>' +
        '<g transform="translate(' + exR + ' ' + ey + ') rotate(' + fmt(spinB) + ') scale(' + spiralScale + ')">' + spiral + '</g>' +
        threadPath(wavy, fm);
    }
    const spiral = '<path d="' + SPIRAL + '" fill="none" stroke="' + f.stroke + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>';
    const left = '<g transform="translate(' + exL + ' ' + ey + ') rotate(' + fmt(spinA) + ')">' + spiral + '</g>';
    const right = '<g transform="translate(' + exR + ' ' + ey + ') rotate(' + fmt(spinB) + ')">' + spiral + '</g>';
    return left + right + threadPath(wavy, fm);
  }
  if (state === 'idle') {
    if (dots) return eyesOpen(0, 0, 32, blinkAt(t) ? 8 : 48, f) + dotsCenterDot(f);
    const eyes = eyesOpen(0, 0, 32, blinkAt(t) ? 8 : 48, f);
    return bean ? eyes : eyes + smile(0, 26, 24, fm);
  }
  if (state === 'listening') {
    if (dots) return eyesOpen(0, -2, 34, 51, f) + dotsCenterDot(f, { dy: -1 });
    const eyes = eyesOpen(0, -2, 34, 51, f);
    return bean ? eyes : eyes + smile(0, 23, 20, fm);
  }
  if (state === 'thinking') {
    const eyes = eyesOpen(14, -16, 32, 42, f);
    if (dots || bean) return eyes;
    return eyes + threadPath('M 2 ' + (MOUTH_Y - 2) + ' Q 18 ' + (MOUTH_Y + 10) + ' 36 ' + (MOUTH_Y - 4), fm);
  }
  if (state === 'talking') {
    const open = 10 + 22 * Math.pow(Math.abs(Math.sin(t * TAU * 2.6)), 0.8);
    if (dots) {
      const pulse = 12 + 14 * Math.pow(Math.abs(Math.sin(t * TAU * 2.6)), 0.8);
      return eyesOpen(0, 0, 32, 48, f) + dotsCenterDot(f, { rx: 29, ry: pulse, dy: 2 });
    }
    return eyesOpen(0, 0, 32, 48, f) + (fm.clay
      ? clayPad('classic', 0, MOUTH_Y - 4, 23, Math.max(7, open), fm, { shadowDy: 4.5 })
      : fm.felt
        ? feltPad('classic', 0, MOUTH_Y - 4, 23, Math.max(7, open), fm, { shadowDy: 4.5, fuzz: 1.2 })
        : '<ellipse cx="0" cy="' + (MOUTH_Y - 4) + '" rx="23" ry="' + fmt(open) + '" fill="' + fm.fill + '"/>');
  }
  if (state === 'searching') {
    const dx = Math.sin(t * 2.3) * 20;
    if (dots) return eyesOpen(dx, 0, 32, 48, f) + dotsCenterDot(f);
    const eyes = eyesOpen(dx, 0, 32, 38, f);
    if (bean) return eyes;
    return eyes + threadPath('M -16 ' + MOUTH_Y + ' Q 0 ' + (MOUTH_Y + 10) + ' 16 ' + MOUTH_Y, fm);
  }
  if (state === 'sleeping') {
    if (dots || bean) return eyesClosed(6, f);
    return eyesClosed(6, f) + (fm.clay
      ? clayPad('classic', 0, MOUTH_Y, 10, 8, fm, { shadowDy: 3 })
      : fm.felt
        ? feltPad('classic', 0, MOUTH_Y, 10, 8, fm, { shadowDy: 3, fuzz: 1 })
        : '<ellipse cx="0" cy="' + MOUTH_Y + '" rx="10" ry="8" fill="' + fm.fill + '"/>');
  }
  return '';
}

function faceMarkup(state, reaction, p, t, f, fm, dy = 0) {
  const inner = cheekBlush(f) + faceCore(state, reaction, p, t, f, fm);
  const shifted = dy ? '<g transform="translate(0 ' + fmt(dy) + ')">' + inner + '</g>' : inner;
  return f.soft ? '<g filter="url(#softFace)">' + shifted + '</g>' : shifted;
}

// ---------------------------------------------------------------------------
// Material-specific lighting helpers for gloss, glass, clay and matte.

const CURVED_STREAK = 'M -116 22 C -86 -14 -28 -32 42 -26 C 84 -22 114 -8 126 10 C 108 12 82 4 46 4 C -18 0 -68 10 -98 36 C -110 46 -124 34 -116 22 Z';

function lightFrame(shape) {
  const b = shapeBounds(shape);
  return {
    b,
    x: b.cx - b.w * 0.17,
    y: b.cy - b.h * 0.27,
    sx: b.w / 560,
    sy: b.h / 560
  };
}

function curvedStreak(opts) {
  const { x, y, rot = -32, sx = 1, sy = 1, fill = '#FFFFFF', opacity = 1, filter = '', extra = '' } = opts;
  return '<path d="' + CURVED_STREAK + '" transform="translate(' + fmt(x) + ' ' + fmt(y) + ') rotate(' + fmt(rot) +
    ') scale(' + fmt(sx) + ' ' + fmt(sy) + ')" fill="' + fill + '" opacity="' + fmt(opacity) + '"' +
    (filter ? ' filter="url(#' + filter + ')"' : '') + extra + '/>';
}

const CLAY_MARKS_CACHE = new Map();
function clayMarks(shape) {
  if (CLAY_MARKS_CACHE.has(shape)) return CLAY_MARKS_CACHE.get(shape);
  const rnd = mulberry32(nameHash('clay-marks:' + shape));
  const edge = resampleOutline(outlinePoints(shape), 96);
  const b = shapeBounds(shape);
  const picks = [];
  let guard = 0;
  while (picks.length < 7 && guard < 700) {
    guard++;
    const x = b.minX + 28 + rnd() * Math.max(1, b.w - 56);
    const y = b.minY + 28 + rnd() * Math.max(1, b.h - 56);
    if (!insidePolygon(edge, x, y)) continue;
    if (distanceToOutline(edge, x, y) < 18) continue;
    if (Math.abs(x) < 104 && y > -62 && y < 102) continue;
    if (picks.some(([px, py]) => Math.hypot(x - px, y - py) < 34)) continue;
    picks.push([x, y]);
  }
  guard = 0;
  while (picks.length < 5 && guard < 900) {
    guard++;
    const x = b.minX + 16 + rnd() * Math.max(1, b.w - 32);
    const y = b.minY + 16 + rnd() * Math.max(1, b.h - 32);
    if (!insidePolygon(edge, x, y)) continue;
    if (distanceToOutline(edge, x, y) < 8) continue;
    if (picks.some(([px, py]) => Math.hypot(x - px, y - py) < 24)) continue;
    picks.push([x, y]);
  }
  const kinds = ['dent', 'sweep', 'dab', 'sweep', 'dent', 'sweep', 'dab'];
  const parts = [];
  for (let i = 0; i < 2; i++) {
    const p = edge[Math.floor(rnd() * edge.length)];
    const inX = b.cx - p[0], inY = b.cy - p[1];
    const inLen = Math.hypot(inX, inY) || 1;
    const inset = 18 + rnd() * 12;
    const ex = p[0] + (inX / inLen) * inset;
    const ey = p[1] + (inY / inLen) * inset;
    const deg = fmt(Math.atan2(inY, inX) * 180 / Math.PI + 90);
    const rx = 26 + rnd() * 18;
    const ry = 12 + rnd() * 8;
    const lightEdge = rnd() < 0.55;
    parts.push('<ellipse cx="' + fmt(ex) + '" cy="' + fmt(ey) + '" rx="' + fmt(rx) + '" ry="' + fmt(ry) +
      '" transform="rotate(' + deg + ' ' + fmt(ex) + ' ' + fmt(ey) + ')" fill="' + (lightEdge ? '#FFF7EA' : '#2D1B12') +
      '" opacity="' + fmt(0.05 + rnd() * 0.03) + '" filter="url(#clayBlurLg)"/>');
  }
  picks.slice(0, 7).forEach(([x, y], i) => {
    const angle = rnd() * Math.PI;
    const kind = kinds[i];
    if (kind === 'dent' || kind === 'dab') {
      const rx = 38 + rnd() * 30;
      const ry = 21 + rnd() * 16;
      const deg = fmt(angle * 180 / Math.PI);
      const fill = kind === 'dent' ? '#2D1B12' : '#FFF7EA';
      const opacity = kind === 'dent' ? 0.095 + rnd() * 0.04 : 0.085 + rnd() * 0.03;
      parts.push('<ellipse cx="' + fmt(x) + '" cy="' + fmt(y) + '" rx="' + fmt(rx) + '" ry="' + fmt(ry) +
        '" transform="rotate(' + deg + ' ' + fmt(x) + ' ' + fmt(y) + ')" fill="' + fill +
        '" opacity="' + fmt(opacity) + '" filter="url(#clayBlurLg)"/>');
      return;
    }
    const dx = Math.cos(angle), dy = Math.sin(angle);
    const len = 58 + rnd() * 74;
    const x0 = x - dx * len * 0.5;
    const y0 = y - dy * len * 0.5;
    const x1 = x + dx * len * 0.5;
    const y1 = y + dy * len * 0.5;
    const bend = (rnd() - 0.5) * len * 0.46;
    const mx = x - dy * bend;
    const my = y + dx * bend;
    const light = rnd() < 0.54;
    const stroke = light ? '#FFF8EC' : '#321D13';
    const companion = light ? '#321D13' : '#FFF8EC';
    const opacity = light ? 0.09 + rnd() * 0.045 : 0.08 + rnd() * 0.04;
    const width = 11 + rnd() * 8;
    const dPath = 'M ' + fmt(x0) + ' ' + fmt(y0) + ' Q ' + fmt(mx) + ' ' + fmt(my) + ' ' + fmt(x1) + ' ' + fmt(y1);
    parts.push('<path d="' + dPath + '" transform="translate(' + fmt(-dy * 3) + ' ' + fmt(dx * 3) +
      ')" fill="none" stroke="' + companion + '" stroke-width="' + fmt(width * 0.9) + '" stroke-linecap="round" opacity="' +
      fmt(opacity * 0.45) + '" filter="url(#clayBlurSm)"/>');
    parts.push('<path d="' + dPath + '" fill="none" stroke="' + stroke + '" stroke-width="' + fmt(width) + '" stroke-linecap="round" opacity="' +
      fmt(opacity) + '" filter="url(#clayBlurSm)"/>');
  });
  const markup = '<g id="clayMarks">' + parts.join('') + '</g>';
  CLAY_MARKS_CACHE.set(shape, markup);
  return markup;
}

const GLASS_BUBBLE_CACHE = new Map();
function glassBubbles(shape) {
  if (GLASS_BUBBLE_CACHE.has(shape)) return GLASS_BUBBLE_CACHE.get(shape);
  const rnd = mulberry32(nameHash('glass-bubbles:' + shape));
  const edge = resampleOutline(outlinePoints(shape), 96);
  const b = shapeBounds(shape);
  const bubbles = [];
  let guard = 0;
  while (bubbles.length < 6 && guard < 700) {
    guard++;
    const x = b.minX + 16 + rnd() * Math.max(1, b.w - 32);
    const y = b.minY + 16 + rnd() * Math.max(1, b.h - 32);
    if (!insidePolygon(edge, x, y)) continue;
    if (distanceToOutline(edge, x, y) < 15) continue;
    if (Math.abs(x) < 132 && y > -94 && y < 114) continue;
    const r = 1.5 + Math.pow(rnd(), 1.7) * 4.4;
    if (bubbles.some(([bx, by, br]) => Math.hypot(x - bx, y - by) < br + r + 9)) continue;
    bubbles.push([x, y, r]);
  }
  const parts = bubbles.map(([x, y, r]) =>
    '<g>' +
      '<circle cx="' + fmt(x) + '" cy="' + fmt(y) + '" r="' + fmt(r) + '" fill="#FFFFFF" fill-opacity="0.12" stroke="#FFFFFF" stroke-opacity="0.5" stroke-width="1.1"/>' +
      '<circle cx="' + fmt(x - r * 0.34) + '" cy="' + fmt(y - r * 0.34) + '" r="' + fmt(Math.max(0.5, r * 0.26)) + '" fill="#FFFFFF" fill-opacity="0.82"/>' +
    '</g>');
  const markup = '<g id="glassBubbles">' + parts.join('') + '</g>';
  GLASS_BUBBLE_CACHE.set(shape, markup);
  return markup;
}

function buildFlatGrainPattern(id, size, specks, seed) {
  const rnd = mulberry32(seed);
  const body = [];
  for (let i = 0; i < specks; i++) {
    const x = rnd() * size;
    const y = rnd() * size;
    const white = rnd() < 0.5;
    const r = 0.25 + Math.pow(rnd(), 1.9) * 0.85;
    const opacity = white ? 0.028 + rnd() * 0.045 : 0.022 + rnd() * 0.04;
    body.push('<circle cx="' + fmt(x) + '" cy="' + fmt(y) + '" r="' + fmt(r) + '" fill="' +
      (white ? '#FFFFFF' : '#000000') + '" opacity="' + fmt(opacity) + '"/>');
  }
  return '<pattern id="' + id + '" width="' + size + '" height="' + size + '" patternUnits="userSpaceOnUse">' +
    body.join('') + '</pattern>';
}

const FLAT_GRAIN = buildFlatGrainPattern('flatGrain', 104, 170, 0xFA71);
const CLAY_PAD_GRAIN = buildFlatGrainPattern('clayPadGrain', 52, 48, 0xC1A7);

function glossTexture(ctx) {
  const { shape, shapeD, g } = ctx;
  const f = lightFrame(shape);
  const defs =
    '<radialGradient id="glossBodyFill" cx="0.35" cy="0.25" r="0.98">' +
      '<stop offset="0" stop-color="' + g.top + '"/>' +
      '<stop offset="0.17" stop-color="' + g.light + '"/>' +
      '<stop offset="0.43" stop-color="' + g.base + '"/>' +
      '<stop offset="0.68" stop-color="' + g.rich + '"/>' +
      '<stop offset="0.87" stop-color="' + g.deep + '"/>' +
      '<stop offset="1" stop-color="' + g.deeper + '"/>' +
    '</radialGradient>' +
    '<radialGradient id="glossSubsurface" cx="0.68" cy="0.82" r="0.6">' +
      '<stop offset="0" stop-color="' + g.light + '" stop-opacity="0.6"/>' +
      '<stop offset="0.42" stop-color="' + g.rim + '" stop-opacity="0.27"/>' +
      '<stop offset="1" stop-color="' + g.rim + '" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<radialGradient id="glossTopSheen" cx="0.3" cy="0.2" r="0.72">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.28"/>' +
      '<stop offset="0.36" stop-color="' + g.top + '" stop-opacity="0.14"/>' +
      '<stop offset="0.72" stop-color="' + g.light + '" stop-opacity="0.04"/>' +
      '<stop offset="1" stop-color="' + g.light + '" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<linearGradient id="glossRim" x1="0.12" y1="0.04" x2="0.84" y2="0.96">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.82"/>' +
      '<stop offset="0.22" stop-color="' + g.light + '" stop-opacity="0.56"/>' +
      '<stop offset="0.48" stop-color="' + g.base + '" stop-opacity="0.14"/>' +
      '<stop offset="0.76" stop-color="' + g.deep + '" stop-opacity="0.3"/>' +
      '<stop offset="1" stop-color="' + g.rim + '" stop-opacity="0.62"/>' +
    '</linearGradient>' +
    '<linearGradient id="glossRimGlow" x1="0.18" y1="0.06" x2="0.84" y2="0.94">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.34"/>' +
      '<stop offset="0.4" stop-color="' + g.light + '" stop-opacity="0.08"/>' +
      '<stop offset="0.7" stop-color="' + g.deep + '" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="' + g.rim + '" stop-opacity="0.52"/>' +
    '</linearGradient>' +
    '<linearGradient id="glossInnerShade" x1="0.24" y1="0.08" x2="0.84" y2="0.96">' +
      '<stop offset="0" stop-color="' + g.deep + '" stop-opacity="0"/>' +
      '<stop offset="0.48" stop-color="' + g.deep + '" stop-opacity="0.1"/>' +
      '<stop offset="0.82" stop-color="' + g.deeper + '" stop-opacity="0.34"/>' +
      '<stop offset="1" stop-color="' + g.shade + '" stop-opacity="0.5"/>' +
    '</linearGradient>' +
    '<linearGradient id="glossBottom" x1="0.1" y1="0.3" x2="0.8" y2="1">' +
      '<stop offset="0" stop-color="' + g.deeper + '" stop-opacity="0"/>' +
      '<stop offset="0.62" stop-color="' + g.deeper + '" stop-opacity="0.12"/>' +
      '<stop offset="1" stop-color="' + g.shade + '" stop-opacity="0.4"/>' +
    '</linearGradient>' +
    '<linearGradient id="glossBounce" x1="0.2" y1="0.1" x2="0.82" y2="0.96">' +
      '<stop offset="0" stop-color="' + g.rim + '" stop-opacity="0"/>' +
      '<stop offset="0.55" stop-color="' + g.rim + '" stop-opacity="0.04"/>' +
      '<stop offset="0.84" stop-color="' + g.rim + '" stop-opacity="0.34"/>' +
      '<stop offset="1" stop-color="' + g.rim + '" stop-opacity="0.66"/>' +
    '</linearGradient>' +
    '<linearGradient id="glossStreak" x1="0" y1="0" x2="1" y2="0.25">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.96"/>' +
      '<stop offset="0.42" stop-color="#FFFFFF" stop-opacity="0.86"/>' +
      '<stop offset="0.78" stop-color="#FFFFFF" stop-opacity="0.34"/>' +
      '<stop offset="1" stop-color="#FFFFFF" stop-opacity="0.04"/>' +
    '</linearGradient>' +
    '<linearGradient id="glossDeepRim" x1="0.18" y1="0.06" x2="0.84" y2="0.94">' +
      '<stop offset="0" stop-color="' + g.light + '" stop-opacity="0.5"/>' +
      '<stop offset="0.34" stop-color="' + g.base + '" stop-opacity="0.1"/>' +
      '<stop offset="0.68" stop-color="' + g.deep + '" stop-opacity="0.16"/>' +
      '<stop offset="1" stop-color="' + g.rim + '" stop-opacity="0.55"/>' +
    '</linearGradient>' +
    '<filter id="glossBlurSm" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="2.2"/></filter>' +
    '<filter id="glossBlurMd" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>' +
    '<filter id="glossBlurLg" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="13"/></filter>' +
    '<filter id="glossBlurHi" x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation="6.5"/></filter>';
  const inside =
    '<path d="' + shapeD + '" fill="url(#glossBodyFill)"/>' +
    '<path d="' + shapeD + '" fill="url(#glossSubsurface)"/>' +
    '<path d="' + shapeD + '" fill="url(#glossTopSheen)"/>' +
    '<path d="' + shapeD + '" fill="url(#glossBottom)"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#glossInnerShade)" stroke-width="74" filter="url(#glossBlurLg)"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#glossRimGlow)" stroke-width="38" filter="url(#glossBlurLg)" opacity="0.9"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#glossBounce)" stroke-width="26" filter="url(#glossBlurMd)" opacity="0.98"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#glossDeepRim)" stroke-width="12" filter="url(#glossBlurSm)" opacity="0.85"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#glossRim)" stroke-width="18"/>' +
    '<g id="glossHighlights">' +
      curvedStreak({ x: f.x, y: f.y, rot: -32, sx: f.sx * 1.04, sy: f.sy * 1.06, fill: '#FFFFFF', opacity: 0.3, filter: 'glossBlurHi' }) +
      curvedStreak({ x: f.x, y: f.y, rot: -32, sx: f.sx, sy: f.sy, fill: 'url(#glossStreak)', opacity: 0.97 }) +
      curvedStreak({ x: f.x - 36 * f.sx, y: f.y + 52 * f.sy, rot: -30, sx: f.sx * 0.36, sy: f.sy * 0.38, fill: 'url(#glossStreak)', opacity: 0.72 }) +
      '<ellipse cx="' + fmt(f.x - 8 * f.sx) + '" cy="' + fmt(f.y - 76 * f.sy) + '" rx="' + fmt(7.5 * f.sx) + '" ry="' + fmt(7.5 * f.sy) + '" fill="#FFFFFF" opacity="0.86"/>' +
    '</g>';
  const front = '<path d="' + shapeD + '" fill="none" stroke="url(#glossRim)" stroke-width="4" opacity="0.62"/>';
  return { defs, back: '', inside, front };
}

function glassTexture(ctx) {
  const { shape, shapeD, g, bgFill } = ctx;
  const f = lightFrame(shape);
  const b = f.b;
  const defs =
    '<filter id="glassRefract" filterUnits="userSpaceOnUse" x="-360" y="-350" width="720" height="720" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.008 0.013" numOctaves="2" seed="19" result="noise"/>' +
      '<feDisplacementMap in="SourceGraphic" in2="noise" scale="22" xChannelSelector="R" yChannelSelector="G"/>' +
    '</filter>' +
    '<radialGradient id="glassTint" cx="0.36" cy="0.28" r="0.92">' +
      '<stop offset="0" stop-color="' + g.bright + '" stop-opacity="0.58"/>' +
      '<stop offset="0.24" stop-color="' + g.light + '" stop-opacity="0.52"/>' +
      '<stop offset="0.52" stop-color="' + g.base + '" stop-opacity="0.51"/>' +
      '<stop offset="0.78" stop-color="' + g.deep + '" stop-opacity="0.63"/>' +
      '<stop offset="1" stop-color="' + g.deeper + '" stop-opacity="0.82"/>' +
    '</radialGradient>' +
    '<radialGradient id="glassLustre" cx="0.38" cy="0.3" r="0.72">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.14"/>' +
      '<stop offset="0.36" stop-color="' + g.light + '" stop-opacity="0.17"/>' +
      '<stop offset="0.74" stop-color="' + g.base + '" stop-opacity="0.04"/>' +
      '<stop offset="1" stop-color="' + g.base + '" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<radialGradient id="glassEdgeTint" cx="0.5" cy="0.5" r="0.52">' +
      '<stop offset="0" stop-color="' + g.deep + '" stop-opacity="0"/>' +
      '<stop offset="0.58" stop-color="' + g.deep + '" stop-opacity="0"/>' +
      '<stop offset="0.8" stop-color="' + g.deep + '" stop-opacity="0.16"/>' +
      '<stop offset="1" stop-color="' + g.deeper + '" stop-opacity="0.52"/>' +
    '</radialGradient>' +
    '<radialGradient id="glassTopLens" cx="0.32" cy="0.2" r="0.62">' +
      '<stop offset="0" stop-color="' + g.rim + '" stop-opacity="0.3"/>' +
      '<stop offset="0.44" stop-color="' + g.light + '" stop-opacity="0.1"/>' +
      '<stop offset="1" stop-color="' + g.light + '" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<linearGradient id="glassRim" x1="0.1" y1="0.04" x2="0.86" y2="0.96">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.92"/>' +
      '<stop offset="0.2" stop-color="' + g.rim + '" stop-opacity="0.68"/>' +
      '<stop offset="0.46" stop-color="' + g.base + '" stop-opacity="0.08"/>' +
      '<stop offset="0.72" stop-color="' + g.deep + '" stop-opacity="0.34"/>' +
      '<stop offset="1" stop-color="' + g.rim + '" stop-opacity="0.86"/>' +
    '</linearGradient>' +
    '<linearGradient id="glassRimInner" x1="0.12" y1="0.05" x2="0.85" y2="0.95">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.58"/>' +
      '<stop offset="0.28" stop-color="' + g.light + '" stop-opacity="0.24"/>' +
      '<stop offset="0.5" stop-color="' + g.base + '" stop-opacity="0"/>' +
      '<stop offset="0.84" stop-color="' + g.deep + '" stop-opacity="0.32"/>' +
      '<stop offset="1" stop-color="' + g.rim + '" stop-opacity="0.7"/>' +
    '</linearGradient>' +
    '<linearGradient id="glassInnerShade" x1="0.25" y1="0.1" x2="0.82" y2="0.95">' +
      '<stop offset="0" stop-color="' + g.deep + '" stop-opacity="0"/>' +
      '<stop offset="0.46" stop-color="' + g.deep + '" stop-opacity="0.06"/>' +
      '<stop offset="0.82" stop-color="' + g.deeper + '" stop-opacity="0.28"/>' +
      '<stop offset="1" stop-color="' + g.deeper + '" stop-opacity="0.42"/>' +
    '</linearGradient>' +
    '<linearGradient id="glassInnerBounce" x1="0.15" y1="0.1" x2="0.82" y2="0.96">' +
      '<stop offset="0" stop-color="' + g.rim + '" stop-opacity="0"/>' +
      '<stop offset="0.58" stop-color="' + g.rim + '" stop-opacity="0.05"/>' +
      '<stop offset="0.84" stop-color="' + g.rim + '" stop-opacity="0.46"/>' +
      '<stop offset="1" stop-color="' + g.bright + '" stop-opacity="0.78"/>' +
    '</linearGradient>' +
    '<linearGradient id="glassStreak" x1="0" y1="0" x2="1" y2="0.3">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.95"/>' +
      '<stop offset="0.45" stop-color="#FFFFFF" stop-opacity="0.86"/>' +
      '<stop offset="0.82" stop-color="#FFFFFF" stop-opacity="0.3"/>' +
      '<stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>' +
    '</linearGradient>' +
    '<linearGradient id="glassBand" x1="0" y1="0" x2="1" y2="0">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/>' +
      '<stop offset="0.32" stop-color="#FFFFFF" stop-opacity="0.26"/>' +
      '<stop offset="0.56" stop-color="#FFFFFF" stop-opacity="0.17"/>' +
      '<stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>' +
    '</linearGradient>' +
    '<radialGradient id="glassCaustic">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.72"/>' +
      '<stop offset="0.26" stop-color="' + g.bright + '" stop-opacity="0.66"/>' +
      '<stop offset="0.58" stop-color="' + g.light + '" stop-opacity="0.24"/>' +
      '<stop offset="1" stop-color="' + g.light + '" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<linearGradient id="glassCausticRim" x1="0.1" y1="0.15" x2="0.8" y2="0.95">' +
      '<stop offset="0" stop-color="' + g.rim + '" stop-opacity="0"/>' +
      '<stop offset="0.42" stop-color="' + g.rim + '" stop-opacity="0.12"/>' +
      '<stop offset="0.82" stop-color="' + g.bright + '" stop-opacity="0.66"/>' +
      '<stop offset="1" stop-color="#FFFFFF" stop-opacity="0.78"/>' +
    '</linearGradient>' +
    '<filter id="glassBlurSm" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="1.8"/></filter>' +
    '<filter id="glassBlurMd" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter>' +
    '<filter id="glassBlurLg" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="12"/></filter>';
  const backdrop = bgFill
    ? '<rect x="-360" y="-350" width="720" height="720" fill="' + bgFill + '" filter="url(#glassRefract)"/>'
    : '';
  const cx = b.cx, cy = b.cy;
  const inside =
    backdrop +
    '<path d="' + shapeD + '" fill="url(#glassTint)"/>' +
    '<path d="' + shapeD + '" fill="url(#glassLustre)"/>' +
    '<path d="' + shapeD + '" fill="url(#glassEdgeTint)"/>' +
    '<path d="' + shapeD + '" fill="url(#glassTopLens)"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#glassInnerShade)" stroke-width="74" filter="url(#glassBlurLg)"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#glassInnerBounce)" stroke-width="28" filter="url(#glassBlurMd)" opacity="0.95"/>' +
    '<g transform="translate(' + fmt(cx) + ' ' + fmt(cy) + ') rotate(33)">' +
      '<rect x="-70" y="-390" width="140" height="780" fill="url(#glassBand)" opacity="0.62"/>' +
      '<rect x="88" y="-390" width="34" height="780" fill="url(#glassBand)" opacity="0.48"/>' +
    '</g>' +
    '<g transform="translate(' + fmt(cx) + ' ' + fmt(cy) + ') scale(' + fmt(b.w / 560) + ' ' + fmt(b.h / 560) + ')">' +
      '<path d="M -168 86 C -118 32 -52 26 2 52 C 58 80 116 68 166 26" fill="none" stroke="#FFFFFF" stroke-opacity="0.11" stroke-width="20" stroke-linecap="round" filter="url(#glassBlurMd)"/>' +
      '<path d="M -148 108 C -96 66 -40 68 6 88 C 56 110 108 94 150 58" fill="none" stroke="' + g.light + '" stroke-opacity="0.16" stroke-width="10" stroke-linecap="round" filter="url(#glassBlurSm)"/>' +
    '</g>' +
    '<ellipse cx="' + fmt(cx + b.w * 0.22) + '" cy="' + fmt(cy + b.h * 0.32) + '" rx="' + fmt(b.w * 0.39) + '" ry="' + fmt(b.h * 0.17) +
      '" transform="rotate(-16 ' + fmt(cx + b.w * 0.22) + ' ' + fmt(cy + b.h * 0.32) + ')" fill="url(#glassCaustic)" opacity="0.96"/>' +
    '<ellipse cx="' + fmt(cx + b.w * 0.27) + '" cy="' + fmt(cy + b.h * 0.35) + '" rx="' + fmt(b.w * 0.13) + '" ry="' + fmt(b.h * 0.05) +
      '" transform="rotate(-16 ' + fmt(cx + b.w * 0.27) + ' ' + fmt(cy + b.h * 0.35) + ')" fill="#FFFFFF" opacity="0.46" filter="url(#glassBlurSm)"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#glassCausticRim)" stroke-width="18" filter="url(#glassBlurSm)"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#glassRimInner)" stroke-width="18" filter="url(#glassBlurSm)"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#glassRimInner)" stroke-width="7" opacity="0.62"/>' +
    '<g id="glassHighlights">' +
      curvedStreak({ x: f.x, y: f.y, rot: -32, sx: f.sx * 1.22, sy: f.sy * 0.68, fill: '#FFFFFF', opacity: 0.3, filter: 'glassBlurMd' }) +
      curvedStreak({ x: f.x, y: f.y, rot: -32, sx: f.sx * 1.2, sy: f.sy * 0.64, fill: 'url(#glassStreak)', opacity: 0.97 }) +
      curvedStreak({ x: f.x - 46 * f.sx, y: f.y + 28 * f.sy, rot: -32, sx: f.sx * 0.62, sy: f.sy * 0.34, fill: 'url(#glassStreak)', opacity: 0.68 }) +
      '<ellipse cx="' + fmt(f.x + 66 * f.sx) + '" cy="' + fmt(f.y - 60 * f.sy) + '" rx="' + fmt(7.5 * f.sx) + '" ry="' + fmt(7.5 * f.sy) + '" fill="#FFFFFF" opacity="0.92"/>' +
    '</g>' +
    glassBubbles(shape) +
    '<path d="' + shapeD + '" fill="none" stroke="url(#glassRim)" stroke-width="14"/>';
  const front = '<path d="' + shapeD + '" fill="none" stroke="url(#glassRim)" stroke-width="4" opacity="0.92"/>';
  return { defs, back: '', inside, front };
}

function clayTexture(ctx) {
  const { shape, shapeD, c } = ctx;
  const warmDark = mixHex(c.deeper, '#2E1A11', 0.42);
  const defs =
    '<radialGradient id="clayBody" cx="0.36" cy="0.27" r="0.96">' +
      '<stop offset="0" stop-color="' + c.top + '"/>' +
      '<stop offset="0.2" stop-color="' + c.light + '"/>' +
      '<stop offset="0.46" stop-color="' + c.base + '"/>' +
      '<stop offset="0.68" stop-color="' + c.mid + '"/>' +
      '<stop offset="0.86" stop-color="' + c.deep + '"/>' +
      '<stop offset="1" stop-color="' + c.deeper + '"/>' +
    '</radialGradient>' +
    '<radialGradient id="clayDiffuse" cx="0.33" cy="0.22" r="0.76">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.21"/>' +
      '<stop offset="0.4" stop-color="' + c.top + '" stop-opacity="0.11"/>' +
      '<stop offset="1" stop-color="' + c.light + '" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<radialGradient id="clayBounce" cx="0.57" cy="0.96" r="0.66">' +
      '<stop offset="0" stop-color="' + c.rim + '" stop-opacity="0.38"/>' +
      '<stop offset="0.5" stop-color="' + c.rim + '" stop-opacity="0.14"/>' +
      '<stop offset="1" stop-color="' + c.rim + '" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<linearGradient id="clayInnerShade" x1="0.18" y1="0.05" x2="0.84" y2="0.96">' +
      '<stop offset="0" stop-color="' + warmDark + '" stop-opacity="0"/>' +
      '<stop offset="0.46" stop-color="' + warmDark + '" stop-opacity="0.15"/>' +
      '<stop offset="0.82" stop-color="' + warmDark + '" stop-opacity="0.48"/>' +
      '<stop offset="1" stop-color="' + warmDark + '" stop-opacity="0.64"/>' +
    '</linearGradient>' +
    '<linearGradient id="clayInnerLight" x1="0.1" y1="0.02" x2="0.62" y2="0.82">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.56"/>' +
      '<stop offset="0.3" stop-color="' + c.top + '" stop-opacity="0.32"/>' +
      '<stop offset="0.68" stop-color="' + c.light + '" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="' + c.light + '" stop-opacity="0"/>' +
    '</linearGradient>' +
    '<linearGradient id="clayRimLight" x1="0.1" y1="0" x2="0.68" y2="0.86">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.66"/>' +
      '<stop offset="0.36" stop-color="' + c.top + '" stop-opacity="0.28"/>' +
      '<stop offset="0.72" stop-color="' + c.light + '" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="' + c.light + '" stop-opacity="0"/>' +
    '</linearGradient>' +
    '<linearGradient id="clayRimDark" x1="0.2" y1="0.1" x2="0.84" y2="0.96">' +
      '<stop offset="0" stop-color="' + warmDark + '" stop-opacity="0"/>' +
      '<stop offset="0.55" stop-color="' + warmDark + '" stop-opacity="0.2"/>' +
      '<stop offset="1" stop-color="' + warmDark + '" stop-opacity="0.54"/>' +
    '</linearGradient>' +
    '<linearGradient id="clayFrontEdge" x1="0.12" y1="0.04" x2="0.86" y2="0.96">' +
      '<stop offset="0" stop-color="' + c.top + '" stop-opacity="0.65"/>' +
      '<stop offset="0.5" stop-color="' + c.base + '" stop-opacity="0.32"/>' +
      '<stop offset="1" stop-color="' + c.deeper + '" stop-opacity="0.62"/>' +
    '</linearGradient>' +
    '<filter id="clayGrain" filterUnits="userSpaceOnUse" x="-360" y="-350" width="720" height="720" color-interpolation-filters="sRGB">' +
      '<feTurbulence type="fractalNoise" baseFrequency="1.02" numOctaves="2" seed="8" result="n1"/>' +
      '<feColorMatrix in="n1" type="matrix" values="0 0 0 0 0.26  0 0 0 0 0.17  0 0 0 0 0.12  0.4 0 0 0 -0.185" result="dark"/>' +
      '<feTurbulence type="fractalNoise" baseFrequency="0.92" numOctaves="2" seed="23" result="n2"/>' +
      '<feColorMatrix in="n2" type="matrix" values="0 0 0 0 1  0 0 0 0 0.97  0 0 0 0 0.9  0.32 0 0 0 -0.165" result="light"/>' +
      '<feMerge><feMergeNode in="dark"/><feMergeNode in="light"/></feMerge>' +
    '</filter>' +
    '<radialGradient id="clayBlush">' +
      '<stop offset="0" stop-color="#FF4F86" stop-opacity="0.95"/>' +
      '<stop offset="0.5" stop-color="#FF6F98" stop-opacity="0.76"/>' +
      '<stop offset="0.82" stop-color="#FF8AA8" stop-opacity="0.28"/>' +
      '<stop offset="1" stop-color="#FF93AE" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<filter id="clayBlurSm" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>' +
    '<filter id="clayBlurMd" x="-32%" y="-32%" width="164%" height="164%"><feGaussianBlur stdDeviation="5"/></filter>' +
    '<filter id="clayBlurLg" x="-38%" y="-38%" width="176%" height="176%"><feGaussianBlur stdDeviation="11"/></filter>' +
    '<filter id="clayBlushBlur" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="3.4"/></filter>' +
    '<filter id="clayPadShadow" x="-55%" y="-85%" width="210%" height="270%"><feGaussianBlur stdDeviation="3.2"/></filter>' +
    '<filter id="clayPadBlur" x="-45%" y="-70%" width="190%" height="240%"><feGaussianBlur stdDeviation="1.6"/></filter>' +
    '<filter id="clayPadGlow" x="-50%" y="-80%" width="200%" height="260%"><feGaussianBlur stdDeviation="3.6"/></filter>' +
    '<linearGradient id="clayPadForm" x1="0.18" y1="0.08" x2="0.82" y2="0.95">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.34"/>' +
      '<stop offset="0.32" stop-color="#FFFFFF" stop-opacity="0.1"/>' +
      '<stop offset="0.55" stop-color="#FFFFFF" stop-opacity="0"/>' +
      '<stop offset="0.78" stop-color="#3A2116" stop-opacity="0.14"/>' +
      '<stop offset="1" stop-color="#2A160E" stop-opacity="0.26"/>' +
    '</linearGradient>' +
    '<linearGradient id="clayPadFormDark" x1="0.18" y1="0.08" x2="0.82" y2="0.95">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.13"/>' +
      '<stop offset="0.34" stop-color="#FFFFFF" stop-opacity="0.03"/>' +
      '<stop offset="0.55" stop-color="#FFFFFF" stop-opacity="0"/>' +
      '<stop offset="0.82" stop-color="#000000" stop-opacity="0.18"/>' +
      '<stop offset="1" stop-color="#000000" stop-opacity="0.32"/>' +
    '</linearGradient>' +
    CLAY_PAD_GRAIN;
  const inside =
    '<path d="' + shapeD + '" fill="url(#clayBody)"/>' +
    '<path d="' + shapeD + '" fill="url(#clayDiffuse)"/>' +
    '<path d="' + shapeD + '" fill="url(#clayBounce)"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#clayInnerShade)" stroke-width="90" filter="url(#clayBlurLg)"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#clayRimDark)" stroke-width="30" filter="url(#clayBlurMd)"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#clayInnerLight)" stroke-width="46" filter="url(#clayBlurMd)"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#clayRimLight)" stroke-width="12" filter="url(#clayBlurSm)"/>' +
    '<rect x="-360" y="-350" width="720" height="720" fill="#000000" filter="url(#clayGrain)" opacity="0.72"/>' +
    clayMarks(shape);
  const front = '<path d="' + shapeD + '" fill="none" stroke="url(#clayFrontEdge)" stroke-width="3" opacity="0.38"/>';
  return { defs, back: '', inside, front };
}

function flatTexture(ctx) {
  const { shape, shapeD, flat: f } = ctx;
  const defs =
    '<radialGradient id="flatBody" cx="0.35" cy="0.25" r="0.96">' +
      '<stop offset="0" stop-color="' + f.top + '"/>' +
      '<stop offset="0.5" stop-color="' + f.base + '"/>' +
      '<stop offset="1" stop-color="' + f.bottom + '"/>' +
    '</radialGradient>' +
    '<linearGradient id="flatRimLight" x1="0.08" y1="0.02" x2="0.7" y2="0.85">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.42"/>' +
      '<stop offset="0.4" stop-color="#FFFFFF" stop-opacity="0.12"/>' +
      '<stop offset="0.74" stop-color="#FFFFFF" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>' +
    '</linearGradient>' +
    '<linearGradient id="flatRimShade" x1="0.2" y1="0.1" x2="0.84" y2="0.96">' +
      '<stop offset="0" stop-color="' + f.edge + '" stop-opacity="0"/>' +
      '<stop offset="0.56" stop-color="' + f.edge + '" stop-opacity="0.2"/>' +
      '<stop offset="1" stop-color="' + f.edge + '" stop-opacity="0.4"/>' +
    '</linearGradient>' +
    '<linearGradient id="flatContour" x1="0.1" y1="0.02" x2="0.86" y2="0.96">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.56"/>' +
      '<stop offset="0.35" stop-color="' + f.rim + '" stop-opacity="0.16"/>' +
      '<stop offset="0.68" stop-color="' + f.edge + '" stop-opacity="0.36"/>' +
      '<stop offset="1" stop-color="' + f.bottom + '" stop-opacity="0.52"/>' +
    '</linearGradient>' +
    '<linearGradient id="flatEdge" x1="0.1" y1="0.02" x2="0.88" y2="0.96">' +
      '<stop offset="0" stop-color="' + f.rim + '" stop-opacity="0.72"/>' +
      '<stop offset="0.45" stop-color="' + f.base + '" stop-opacity="0.42"/>' +
      '<stop offset="1" stop-color="' + f.edge + '" stop-opacity="0.62"/>' +
    '</linearGradient>' +
    '<filter id="flatBlur" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="2.2"/></filter>' +
    FLAT_GRAIN;
  const lf = lightFrame(shape);
  const inside =
    '<path d="' + shapeD + '" fill="url(#flatBody)"/>' +
    '<rect x="-340" y="-330" width="680" height="680" fill="url(#flatGrain)" opacity="0.8"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#flatRimShade)" stroke-width="20" filter="url(#flatBlur)" opacity="0.94"/>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#flatRimLight)" stroke-width="12" filter="url(#flatBlur)" opacity="0.88"/>' +
    '<g id="flatSheen">' +
      curvedStreak({ x: lf.x, y: lf.y, rot: -32, sx: lf.sx * 0.72, sy: lf.sy * 0.74, fill: '#FFFFFF', opacity: 0.075 }) +
    '</g>' +
    '<path d="' + shapeD + '" fill="none" stroke="url(#flatContour)" stroke-width="3.8" opacity="0.68"/>';
  const front = '<path d="' + shapeD + '" fill="none" stroke="url(#flatEdge)" stroke-width="2.6" opacity="0.64"/>';
  return { defs, back: '', inside, front };
}

function frameFor(settings, options = {}) {
  const prep = prepare(settings, options);
  const { shape, texture, faceStyle, base, state, reaction, p, t, bg, gaze } = prep;
  const pal = paletteFor(texture, base, bg);
  const { fEye, fMouth } = faceStylesFor(texture, base, settings, faceStyle);
  fEye.gaze = gaze;
  fMouth.gaze = gaze;
  const motion = motionFor(state, t, reaction, p);
  const face = faceMarkup(state, reaction, p, t, fEye, fMouth, SHAPE_FACE_DY[shape] ?? 0);
  const overlay = reaction
    ? reactionEffects(reaction, p)
    : stateOverlay(state, t, pal.accent, motion.bob);
  const transform = 'translate(512 ' + fmt(496 + motion.bob) + ') rotate(' + fmt(motion.tilt) +
    ') scale(' + fmt(motion.sx) + ' ' + fmt(motion.sy) + ')';
  const shadowScale = 1 - Math.min(0.22, Math.max(0, motion.bob) * 0.012);
  const i18n = createI18n(options.locale ?? 'pt-BR');
  const title = prep.titleOverride ?? i18n.t('blob.title', {
    shape: i18n.shape(shape),
    texture: i18n.texture(texture),
    moment: reaction ? i18n.reaction(reaction) : i18n.state(state)
  });
  return {
    prep, pal, motion, face, overlay, transform, title,
    centerY: fmt(496 + motion.bob),
    shadowRx: fmt(204 * shadowScale),
    shadowRy: fmt(25 * shadowScale)
  };
}

// Returns only the moving parts of a frame so a panel can patch an existing SVG
// instead of reparsing the full document (especially heavy for the plush texture).
export function composeFrame(settings, options = {}) {
  const fr = frameFor(settings, options);
  return {
    transform: fr.transform,
    centerY: fr.centerY,
    shadowRx: fr.shadowRx,
    shadowRy: fr.shadowRy,
    face: fr.face,
    overlay: fr.overlay,
    title: fr.title
  };
}

export function composeSvg(settings, options = {}) {
  const fr = frameFor(settings, options);
  const { prep, pal, face, overlay, transform, centerY, shadowRx, shadowRy, title } = fr;
  const { shape, texture, base, bg, frame, size } = prep;
  const { params, cLight, cMid, cDeep, cDeeper, cRim, soft, plush: pl, gloss: gl, glass: gs, clay: cl, flat: fl } = pal;
  const shapeD = texture === 'plush' ? PLUSH_PATHS[shape] : SHAPE_PATHS[shape];
  const bgRect = bg.fill
    ? '<rect x="' + VIEW.x + '" y="' + VIEW.y + '" width="' + VIEW.size + '" height="' + VIEW.size + '" fill="' + bg.fill + '"/>'
    : '';
  const material = texture === 'gloss' ? glossTexture({ shape, shapeD, g: gl })
    : texture === 'glass' ? glassTexture({ shape, shapeD, g: gs, bgFill: bg.fill })
      : texture === 'clay' ? clayTexture({ shape, shapeD, c: cl })
        : texture === 'flat' ? flatTexture({ shape, shapeD, flat: fl })
          : null;

  // ---- palette-driven gradients -------------------------------------------
  const values = { light: cLight, mid: cMid, base: pl ? pl.base : base, deep: cDeep, deeper: cDeeper };
  const stopList = params.stops.map(([offset, key, alpha]) =>
    '<stop offset="' + offset + '" stop-color="' + values[key] + '"' +
    (alpha === undefined ? '' : ' stop-opacity="' + alpha + '"') + '/>').join('');
  const sheenStops = '<stop offset="0" stop-color="#FFFFFF" stop-opacity="' + params.sheen[0] +
    '"/><stop offset="0.6" stop-color="#FFFFFF" stop-opacity="' + params.sheen[1] +
    '"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>';
  const haloDef = params.halo
    ? '<radialGradient id="halo"><stop offset="0" stop-color="' + base + '" stop-opacity="' + params.halo[0] +
      '"/><stop offset="0.55" stop-color="' + base + '" stop-opacity="' + params.halo[1] +
      '"/><stop offset="1" stop-color="' + base + '" stop-opacity="0"/></radialGradient>'
    : '';

  let textureDefs = '';
  if (material) {
    textureDefs = material.defs;
  } else if (texture === 'plush') {
    textureDefs =
      '<linearGradient id="plushFur" gradientUnits="userSpaceOnUse" x1="-210" y1="-250" x2="200" y2="270">' +
        '<stop offset="0" stop-color="' + pl.light + '"/>' +
        '<stop offset="0.38" stop-color="' + pl.base + '"/>' +
        '<stop offset="0.74" stop-color="' + pl.deep + '"/>' +
        '<stop offset="1" stop-color="' + pl.deeper + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="plushFurLight" gradientUnits="userSpaceOnUse" x1="-210" y1="-250" x2="200" y2="270">' +
        '<stop offset="0" stop-color="' + pl.light + '"/>' +
        '<stop offset="0.42" stop-color="' + pl.mid + '"/>' +
        '<stop offset="0.8" stop-color="' + pl.base + '"/>' +
        '<stop offset="1" stop-color="' + pl.deep + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="plushFurDark" gradientUnits="userSpaceOnUse" x1="-210" y1="-250" x2="200" y2="270">' +
        '<stop offset="0" stop-color="' + pl.base + '"/>' +
        '<stop offset="0.45" stop-color="' + pl.deep + '"/>' +
        '<stop offset="1" stop-color="' + pl.deeper + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="plushRoot" gradientUnits="userSpaceOnUse" x1="-210" y1="-250" x2="200" y2="270">' +
        '<stop offset="0" stop-color="' + pl.deep + '"/>' +
        '<stop offset="0.5" stop-color="' + pl.deeper + '"/>' +
        '<stop offset="1" stop-color="' + pl.shade + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="plushTip" gradientUnits="userSpaceOnUse" x1="-210" y1="-250" x2="180" y2="260">' +
        '<stop offset="0" stop-color="' + pl.tip + '"/>' +
        '<stop offset="0.44" stop-color="' + pl.light + '"/>' +
        '<stop offset="0.78" stop-color="' + pl.mid + '"/>' +
        '<stop offset="1" stop-color="' + pl.base + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="plushGlint" gradientUnits="userSpaceOnUse" x1="-230" y1="-260" x2="60" y2="120">' +
        '<stop offset="0" stop-color="' + pl.glint + '"/>' +
        '<stop offset="0.45" stop-color="' + pl.tip + '"/>' +
        '<stop offset="1" stop-color="' + pl.light + '"/>' +
      '</linearGradient>' +
      '<linearGradient id="plushHalo" gradientUnits="userSpaceOnUse" x1="-200" y1="-250" x2="190" y2="260">' +
        '<stop offset="0" stop-color="' + pl.tip + '"/>' +
        '<stop offset="0.38" stop-color="' + pl.light + '"/>' +
        '<stop offset="0.74" stop-color="' + pl.base + '"/>' +
        '<stop offset="1" stop-color="' + pl.mid + '"/>' +
      '</linearGradient>' +
      '<radialGradient id="plushTop" cx="0.3" cy="0.2" r="0.82">' +
        '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.22"/>' +
        '<stop offset="0.32" stop-color="' + pl.light + '" stop-opacity="0.15"/>' +
        '<stop offset="0.66" stop-color="' + pl.light + '" stop-opacity="0.04"/>' +
        '<stop offset="1" stop-color="' + pl.light + '" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="plushBottom" x1="0.18" y1="0.25" x2="0.78" y2="1">' +
        '<stop offset="0" stop-color="' + pl.deeper + '" stop-opacity="0"/>' +
        '<stop offset="0.45" stop-color="' + pl.deeper + '" stop-opacity="0.16"/>' +
        '<stop offset="1" stop-color="' + pl.deeper + '" stop-opacity="0.54"/>' +
      '</linearGradient>' +
      '<linearGradient id="plushRimWash" gradientUnits="userSpaceOnUse" x1="-280" y1="-280" x2="280" y2="280">' +
        '<stop offset="0" stop-color="' + pl.glint + '" stop-opacity="0.34"/>' +
        '<stop offset="0.35" stop-color="' + pl.light + '" stop-opacity="0.1"/>' +
        '<stop offset="0.58" stop-color="' + pl.deep + '" stop-opacity="0"/>' +
        '<stop offset="1" stop-color="' + pl.deeper + '" stop-opacity="0.3"/>' +
      '</linearGradient>' +
      '<linearGradient id="plushBounce" x1="0.15" y1="0.2" x2="0.75" y2="1">' +
        '<stop offset="0" stop-color="' + pl.rim + '" stop-opacity="0"/>' +
        '<stop offset="0.55" stop-color="' + pl.rim + '" stop-opacity="0"/>' +
        '<stop offset="0.82" stop-color="' + pl.rim + '" stop-opacity="0.04"/>' +
        '<stop offset="1" stop-color="' + pl.rim + '" stop-opacity="0.16"/>' +
      '</linearGradient>' +
      '<linearGradient id="plushPadShade" x1="0.2" y1="0" x2="0.78" y2="1">' +
        '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.14"/>' +
        '<stop offset="0.35" stop-color="#FFFFFF" stop-opacity="0"/>' +
        '<stop offset="0.6" stop-color="#7A4E2E" stop-opacity="0"/>' +
        '<stop offset="0.85" stop-color="#5A371D" stop-opacity="0.13"/>' +
        '<stop offset="1" stop-color="#3B2412" stop-opacity="0.25"/>' +
      '</linearGradient>' +
      '<linearGradient id="plushPadShadeDark" x1="0.2" y1="0" x2="0.78" y2="1">' +
        '<stop offset="0" stop-color="#000000" stop-opacity="0"/>' +
        '<stop offset="0.55" stop-color="#000000" stop-opacity="0"/>' +
        '<stop offset="0.85" stop-color="#000000" stop-opacity="0.14"/>' +
        '<stop offset="1" stop-color="#000000" stop-opacity="0.3"/>' +
      '</linearGradient>' +
      '<radialGradient id="plushBlush">' +
        '<stop offset="0" stop-color="#FF8FA8" stop-opacity="0.84"/>' +
        '<stop offset="0.55" stop-color="#FF91AA" stop-opacity="0.58"/>' +
        '<stop offset="1" stop-color="#FF8FA6" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<filter id="plushBlushBlur" x="-45%" y="-70%" width="190%" height="240%"><feGaussianBlur stdDeviation="3.2"/></filter>' +
      '<filter id="plushPadShadow" x="-55%" y="-85%" width="210%" height="270%"><feGaussianBlur stdDeviation="5"/></filter>' +
      '<filter id="plushPadFuzz" x="-40%" y="-50%" width="180%" height="200%"><feGaussianBlur stdDeviation="3"/></filter>' +
      PLUSH_FELT + PLUSH_GRAIN + PLUSH_PAD_GRAIN;
  } else if (texture === 'soft') {
    const softRim = soft.rim;
    const softShade = soft.shade;
    textureDefs = SOFT_GRAIN +
      '<radialGradient id="softTop" cx="0.33" cy="0.22" r="0.86">' +
        '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.18"/>' +
        '<stop offset="0.4" stop-color="' + soft.top + '" stop-opacity="0.2"/>' +
        '<stop offset="1" stop-color="' + soft.top + '" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<radialGradient id="softBottom" cx="0.5" cy="1.02" r="0.7">' +
        '<stop offset="0" stop-color="' + softRim + '" stop-opacity="0.48"/>' +
        '<stop offset="0.44" stop-color="' + softRim + '" stop-opacity="0.2"/>' +
        '<stop offset="1" stop-color="' + softRim + '" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="softEdge" x1="0.22" y1="0" x2="0.74" y2="1">' +
        '<stop offset="0" stop-color="' + softShade + '" stop-opacity="0"/>' +
        '<stop offset="0.45" stop-color="' + softShade + '" stop-opacity="0.09"/>' +
        '<stop offset="1" stop-color="' + softShade + '" stop-opacity="0.24"/>' +
      '</linearGradient>' +
      '<linearGradient id="softRim" x1="0.12" y1="0.02" x2="0.86" y2="1">' +
        '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.34"/>' +
        '<stop offset="0.32" stop-color="' + softRim + '" stop-opacity="0.1"/>' +
        '<stop offset="0.58" stop-color="' + softRim + '" stop-opacity="0.02"/>' +
        '<stop offset="1" stop-color="' + softRim + '" stop-opacity="0.52"/>' +
      '</linearGradient>' +
      '<radialGradient id="softSheen">' +
        '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.2"/>' +
        '<stop offset="0.45" stop-color="' + soft.top + '" stop-opacity="0.13"/>' +
        '<stop offset="1" stop-color="' + soft.top + '" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<radialGradient id="softSpec">' +
        '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.28"/>' +
        '<stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<filter id="softAura" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6.5"/></filter>' +
      '<filter id="softBlurLg" x="-25%" y="-25%" width="150%" height="150%"><feGaussianBlur stdDeviation="20"/></filter>' +
      '<filter id="softBlurSm" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="4.5"/></filter>' +
      '<filter id="softFace" x="-35%" y="-35%" width="170%" height="170%"><feGaussianBlur stdDeviation="2.4"/></filter>';
  }

  const defs = '<defs>' + bg.defs +
    '<radialGradient id="bodyFill" cx="0.35" cy="0.26" r="0.95">' + stopList + '</radialGradient>' +
    '<radialGradient id="rimGlow" cx="0.62" cy="0.9" r="0.62">' +
      '<stop offset="0" stop-color="' + cRim + '" stop-opacity="' + params.rimGlow[0] + '"/>' +
      '<stop offset="0.55" stop-color="' + cRim + '" stop-opacity="' + params.rimGlow[1] + '"/>' +
      '<stop offset="1" stop-color="' + cRim + '" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<linearGradient id="rimStroke" x1="0.2" y1="0" x2="0.7" y2="1">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="' + params.rimStroke[0] + '"/>' +
      '<stop offset="0.55" stop-color="' + cRim + '" stop-opacity="' + params.rimStroke[1] + '"/>' +
      '<stop offset="1" stop-color="' + cLight + '" stop-opacity="' + params.rimStroke[2] + '"/>' +
    '</linearGradient>' +
    '<radialGradient id="sheen" cx="0.4" cy="0.3" r="0.55">' + sheenStops + '</radialGradient>' +
    '<linearGradient id="gloss" x1="0" y1="0" x2="0.2" y2="1">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.85"/>' +
      '<stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>' +
    '</linearGradient>' +
    '<linearGradient id="shadeBottom" x1="0" y1="0.5" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + cDeeper + '" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="' + cDeeper + '" stop-opacity="0.45"/>' +
    '</linearGradient>' +
    haloDef +
    '<radialGradient id="groundShadow">' +
      '<stop offset="0" stop-color="#0B1524" stop-opacity="0.4"/>' +
      '<stop offset="0.65" stop-color="#0B1524" stop-opacity="0.13"/>' +
      '<stop offset="1" stop-color="#0B1524" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<linearGradient id="eyeFill" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#FFFFFF"/>' +
      '<stop offset="0.62" stop-color="#F6FBFF"/>' +
      '<stop offset="1" stop-color="#D9ECFF"/>' +
    '</linearGradient>' +
    textureDefs +
    '<clipPath id="bodyClip"><path d="' + shapeD + '"/></clipPath>' +
    (frame === 'circle' ? '<clipPath id="frameClip"><circle cx="512" cy="508" r="340"/></clipPath>' : '') +
    '</defs>';

  const shapePathTag = fill => '<path d="' + shapeD + '" fill="' + fill + '"/>';
  let back = '';
  let inside = '';
  let front = '';

  if (texture === 'soft') {
    back = '<path d="' + shapeD + '" fill="' + base + '" opacity="0.18" filter="url(#softAura)"/>';
    inside = shapePathTag('url(#bodyFill)') +
      shapePathTag('url(#softTop)') +
      shapePathTag('url(#softBottom)') +
      '<path d="' + shapeD + '" fill="none" stroke="url(#softEdge)" stroke-width="88" filter="url(#softBlurLg)"/>' +
      '<path d="' + shapeD + '" fill="none" stroke="url(#softRim)" stroke-width="22" filter="url(#softBlurSm)"/>' +
      '<ellipse cx="-86" cy="-148" rx="256" ry="164" transform="rotate(-30 -86 -148)" fill="url(#softSheen)"/>' +
      '<ellipse cx="-116" cy="-186" rx="152" ry="54" transform="rotate(-30 -116 -186)" fill="url(#softSpec)" opacity="0.42"/>' +
      '<rect x="-320" y="-320" width="640" height="640" fill="url(#softGrain)" opacity="0.62"/>';
    front = '';
  } else if (material) {
    back = material.back;
    inside = material.inside;
    front = material.front;
  } else if (texture === 'plush') {
    const fur = plushFur(shape);
    const toneStroke = group => group.tone === 'light'
      ? 'url(#plushFurLight)'
      : group.tone === 'dark' ? 'url(#plushFurDark)' : 'url(#plushFur)';
    const furGroup = (prefix, list, stroke) => list.map((group, index) => group.d
      ? '<path d="' + group.d + '" stroke="' + (typeof stroke === 'function' ? stroke(group) : stroke) +
        '" stroke-width="' + fmt(group.w) + '" opacity="' + fmt(group.op) + '"/>'
      : '').join('');
    back =
      '<path d="' + shapeD + '" fill="none" stroke="url(#plushHalo)" stroke-width="16" opacity="0.1" stroke-linejoin="round"/>' +
      '<path d="' + shapeD + '" fill="none" stroke="url(#plushHalo)" stroke-width="9" opacity="0.12" stroke-linejoin="round"/>' +
      '<path d="' + shapeD + '" fill="none" stroke="url(#plushHalo)" stroke-width="4.5" opacity="0.16" stroke-linejoin="round"/>' +
      '<path d="' + shapeD + '" fill="none" stroke="url(#plushHalo)" stroke-width="2" opacity="0.18" stroke-linejoin="round"/>' +
      '<g id="bb-plush-halo" fill="none" stroke-linecap="round">' +
        furGroup('halo', fur.halo, 'url(#plushHalo)') +
        furGroup('guard', fur.guard, 'url(#plushHalo)') +
      '</g>' +
      '<g transform="scale(1.012)"><path d="' + shapeD + '" fill="' + pl.base + '" opacity="0.25"/></g>';
    inside = shapePathTag('url(#bodyFill)') +
      '<g id="bb-plush-undercoat" fill="none" stroke-linecap="round">' +
        furGroup('undercoat', fur.undercoat, 'url(#plushRoot)') +
      '</g>' +
      '<g id="bb-plush-fur" fill="none" stroke-linecap="round">' +
        furGroup('fur', fur.fur, toneStroke) +
      '</g>' +
      '<g id="bb-plush-micro" fill="none" stroke-linecap="round">' +
        furGroup('micro', fur.micro, toneStroke) +
      '</g>' +
      '<g id="bb-plush-shadow" fill="none" stroke-linecap="round">' +
        furGroup('shadow', fur.shadow, 'url(#plushRoot)') +
      '</g>' +
      '<g id="bb-plush-tips" fill="none" stroke-linecap="round">' +
        furGroup('tips', fur.tips, 'url(#plushTip)') +
      '</g>' +
      '<g id="bb-plush-glint" fill="none" stroke-linecap="round">' +
        furGroup('glint', fur.glint, 'url(#plushGlint)') +
      '</g>' +
      '<rect x="-330" y="-330" width="660" height="690" fill="url(#plushFelt)" opacity="0.95"/>' +
      shapePathTag('url(#plushBottom)') +
      shapePathTag('url(#plushTop)') +
      '<path d="' + shapeD + '" fill="none" stroke="url(#plushRimWash)" stroke-width="28" opacity="0.3"/>' +
      '<path d="' + shapeD + '" fill="none" stroke="url(#plushRimWash)" stroke-width="12" opacity="0.32"/>' +
      shapePathTag('url(#plushBounce)') +
      '<rect x="-330" y="-330" width="660" height="690" fill="url(#plushGrain)" opacity="0.9"/>';
    front = '<g id="bb-plush-edge" fill="none" stroke-linecap="round">' +
      furGroup('edge', fur.front, 'url(#plushHalo)') +
      '</g>';
  }

  const shadow = '<ellipse id="bb-shadow" cx="512" cy="800" rx="' + shadowRx + '" ry="' + shadowRy +
    '" fill="url(#groundShadow)" opacity="' + params.shadow + '"/>';
  const halo = params.halo
    ? '<ellipse id="bb-halo" cx="512" cy="' + centerY + '" rx="330" ry="312" fill="url(#halo)"/>'
    : '';

  const body = '<g id="bb-body" transform="' + transform + '">' +
    back +
    '<g clip-path="url(#bodyClip)">' + inside + '</g>' +
    front +
    '<g id="bb-face">' + face + '</g>' +
    '</g>';

  const content = bgRect + shadow + halo + body + '<g id="bb-overlay">' + overlay + '</g>';

  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size +
    '" viewBox="' + VIEW.x + ' ' + VIEW.y + ' ' + VIEW.size + ' ' + VIEW.size + '" role="img"><title>' +
    escapeXml(title) + '</title>' + defs +
    (frame === 'circle' ? '<g clip-path="url(#frameClip)">' + content + '</g>' : content) +
    '</svg>';
}
