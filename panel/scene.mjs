// Pure SVG scene builder for Bot Blobs. No DOM access here: the panel and the
// Node tests both import this module.

export const shapes = {
  ball: { name: 'Bola' },
  cube: { name: 'Cubo' },
  egg: { name: 'Ovo' },
  blob: { name: 'Ameba' }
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
  ['Vermelho', '#FF4757']
];

export const solids = {
  nevoa: ['Névoa', '#EEF3F9'],
  areia: ['Areia', '#F3E9D8'],
  menta: ['Menta', '#DCF3E7'],
  lilas: ['Lilás', '#E8E1FA'],
  noite: ['Meia-noite', '#0D1828'],
  grafite: ['Grafite', '#272C36']
};

export const gradients = {
  aurora: ['Aurora', '#C8F1FF', '#818CF8'],
  porDoSol: ['Pôr do sol', '#FFE0A8', '#FF7FA0'],
  esmeralda: ['Esmeralda', '#BDF6D5', '#57C7E8']
};

export const defaults = Object.freeze({
  shape: 'ball',
  color: '#2F8BFF',
  background: 'nevoa',
  custom: '#B3DBF4',
  frame: 'rounded',
  size: 512,
  state: 'idle'
});

const SHAPE_PATHS = {
  ball: 'M 0 -280 A 280 280 0 1 1 0 280 A 280 280 0 1 1 0 -280 Z',
  cube: 'M -124 -252 H 124 A 128 128 0 0 1 252 -124 V 124 A 128 128 0 0 1 124 252 H -124 A 128 128 0 0 1 -252 124 V -124 A 128 128 0 0 1 -124 -252 Z',
  egg: 'M 0 -284 C 118 -284 196 -196 204 -66 C 214 92 150 284 0 284 C -150 284 -214 92 -204 -66 C -196 -196 -118 -284 0 -284 Z',
  blob: 'M 26 -274 C 148 -284 246 -196 268 -72 C 286 38 230 168 124 234 C 28 292 -124 270 -210 184 C -282 110 -292 -28 -238 -136 C -188 -236 -96 -264 26 -274 Z'
};

const EYE_L = -78;
const EYE_R = 78;
const EYE_Y = -16;
const MOUTH_Y = 78;
const TAU = Math.PI * 2;

const HEART = 'M 0 18 C -4 12 -18 2 -18 -10 C -18 -19 -10 -24 -4 -24 C -1 -24 0 -21 0 -19 C 0 -21 1 -24 4 -24 C 10 -24 18 -19 18 -10 C 18 2 4 12 0 18 Z';
const STAR5 = 'M 0 -1 L 0.224 -0.309 L 0.951 -0.309 L 0.363 0.118 L 0.588 0.809 L 0 0.382 L -0.588 0.809 L -0.363 0.118 L -0.951 -0.309 L -0.224 -0.309 Z';
const PARTY_COLORS = ['#FF5C93', '#FFD166', '#4ADE80', '#38BDF8', '#A78BFA', '#FB923C'];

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
    color: normalizeHex(v.color) ?? defaults.color,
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

const WHITE_STROKE = 'fill="none" stroke="#FFFFFF" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"';

function eyesOpen(dx = 0, dy = 0, rx = 32, ry = 48) {
  return '<ellipse cx="' + fmt(EYE_L + dx) + '" cy="' + fmt(EYE_Y + dy) + '" rx="' + fmt(rx) +
    '" ry="' + fmt(ry) + '" fill="url(#eyeFill)"/>' +
    '<ellipse cx="' + fmt(EYE_R + dx) + '" cy="' + fmt(EYE_Y + dy) + '" rx="' + fmt(rx) +
    '" ry="' + fmt(ry) + '" fill="url(#eyeFill)"/>';
}

function eyesClosed(dy = 0) {
  const y = EYE_Y + dy;
  return '<path d="M ' + fmt(EYE_L - 28) + ' ' + fmt(y) + ' Q ' + fmt(EYE_L) + ' ' + fmt(y + 24) + ' ' +
    fmt(EYE_L + 28) + ' ' + fmt(y) + '" ' + WHITE_STROKE + '/>' +
    '<path d="M ' + fmt(EYE_R - 28) + ' ' + fmt(y) + ' Q ' + fmt(EYE_R) + ' ' + fmt(y + 24) + ' ' +
    fmt(EYE_R + 28) + ' ' + fmt(y) + '" ' + WHITE_STROKE + '/>';
}

function eyesHappy(dy = 4) {
  const y = EYE_Y + dy;
  return '<path d="M ' + fmt(EYE_L - 28) + ' ' + fmt(y) + ' Q ' + fmt(EYE_L) + ' ' + fmt(y - 32) + ' ' +
    fmt(EYE_L + 28) + ' ' + fmt(y) + '" ' + WHITE_STROKE + '/>' +
    '<path d="M ' + fmt(EYE_R - 28) + ' ' + fmt(y) + ' Q ' + fmt(EYE_R) + ' ' + fmt(y - 32) + ' ' +
    fmt(EYE_R + 28) + ' ' + fmt(y) + '" ' + WHITE_STROKE + '/>';
}

function smile(dy = 0, width = 26, depth = 24) {
  return '<path d="M ' + fmt(-width) + ' ' + fmt(MOUTH_Y + dy) + ' Q 0 ' + fmt(MOUTH_Y + dy + depth) +
    ' ' + fmt(width) + ' ' + fmt(MOUTH_Y + dy) + '" ' + WHITE_STROKE + '/>';
}

function openMouth(dy = 0, width = 40, depth = 58) {
  return '<path d="M ' + fmt(-width) + ' ' + fmt(MOUTH_Y - 22 + dy) + ' Q 0 ' + fmt(MOUTH_Y - 22 + dy + depth) +
    ' ' + fmt(width) + ' ' + fmt(MOUTH_Y - 22 + dy) + ' Z" fill="#FFFFFF"/>';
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
      [-262, -128, 1.0, '#FF5C93'],
      [-158, -248, 0.72, '#FF8FB6'],
      [204, -226, 0.85, '#FF5C93'],
      [292, -84, 0.7, '#FF8FB6'],
      [-36, -292, 0.95, '#FF8FB6']
    ];
    let out = '';
    for (let i = 0; i < specs.length; i++) {
      const [ox, oy, size, fill] = specs[i];
      const sway = Math.sin(p * TAU + i * 1.3) * 12;
      const x = 512 + ox + sway;
      const y = 496 + oy - p * 150;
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
      const radius = 250 + p * 170 * speed;
      const x = 512 + Math.cos(angle) * radius;
      const y = 490 + Math.sin(angle) * radius * 0.92 + p * p * 70;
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
      const r = 292 + phase * 150;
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
    const circumference = TAU * 320;
    const first = '<circle cx="512" cy="' + cy + '" r="320" fill="none" stroke="' + accent +
      '" stroke-width="10" stroke-linecap="round" stroke-dasharray="170 ' + fmt(circumference - 170) +
      '" opacity="0.72" transform="rotate(' + fmt((t * 150) % 360) + ' 512 ' + cy + ')"/>';
    const second = '<circle cx="512" cy="' + cy + '" r="320" fill="none" stroke="' + accent +
      '" stroke-width="8" stroke-linecap="round" stroke-dasharray="90 ' + fmt(circumference - 90) +
      '" opacity="0.35" transform="rotate(' + fmt((t * 150) % 360 + 180) + ' 512 ' + cy + ')"/>';
    return first + second;
  }
  if (state === 'sleeping') {
    let out = '';
    for (let i = 0; i < 3; i++) {
      const phase = repeatPhase(t * 0.32 + i / 3);
      const x = 512 + 150 + i * 44 + phase * 36;
      const y = 496 + bob - 250 - i * 16 - phase * 140;
      const scale = 0.9 + phase * 1.05;
      const opacity = Math.sin(Math.PI * phase) * 0.95;
      out += '<g transform="translate(' + fmt(x) + ' ' + fmt(y) + ') scale(' + fmt(scale) +
        ')" opacity="' + fmt(opacity) + '"><path d="M -16 -18 H 16 L -16 18 H 16" fill="none" stroke="' +
        accent + '" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g>';
    }
    return out;
  }
  return '';
}

export function composeSvg(settings, options = {}) {
  if (!settings || typeof settings !== 'object') throw new Error('Invalid settings');
  const { shape, color, background, frame = 'rounded', size = 512, state } = settings;
  if (!Object.hasOwn(shapes, shape)) throw new Error('Invalid shape');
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

  const cLight = lighten(base, 0.82);
  const cMid = lighten(base, 0.34);
  const cDeep = darken(base, 0.32);
  const cDeeper = darken(base, 0.55);
  const cRim = lighten(base, 0.68);
  const accent = bg.dark ? lighten(base, 0.8) : darken(base, 0.3);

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
    const pop = 1 + 0.16 * Math.sin(Math.PI * p);
    sx *= pop;
    sy *= pop;
  } else if (reaction === 'party') {
    bob -= Math.abs(Math.sin(p * Math.PI * 4)) * 10;
    tilt += Math.sin(p * Math.PI * 8) * 6;
  } else if (reaction === 'dizzy') {
    tilt += Math.sin(p * Math.PI * 5) * 10;
  }

  let face = '';
  if (reaction === 'heart') {
    const s = 1.25 + 0.1 * Math.sin(p * Math.PI);
    face = '<g transform="translate(' + EYE_L + ' ' + (EYE_Y + 2) + ') scale(' + fmt(s) + ')"><path d="' + HEART + '" fill="#FFFFFF"/></g>' +
      '<g transform="translate(' + EYE_R + ' ' + (EYE_Y + 2) + ') scale(' + fmt(s) + ')"><path d="' + HEART + '" fill="#FFFFFF"/></g>' +
      smile(0, 28, 30);
  } else if (reaction === 'laugh') {
    face = eyesHappy() + openMouth(0, 40, 62);
  } else if (reaction === 'wow') {
    face = eyesOpen(0, -6, 40, 47) +
      '<ellipse cx="0" cy="' + MOUTH_Y + '" rx="20" ry="27" fill="#FFFFFF"/>';
  } else if (reaction === 'party') {
    face = eyesHappy() + openMouth(0, 40, 56);
  } else if (reaction === 'dizzy') {
    const spinA = (t * 300 + p * 900) % 360;
    const spinB = 360 - ((t * 300 + p * 900) % 360);
    const spiral = fill => '<path d="' + SPIRAL + '" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>';
    const left = '<g transform="translate(' + EYE_L + ' ' + EYE_Y + ') rotate(' + fmt(spinA) + ')">' + spiral() + '</g>';
    const right = '<g transform="translate(' + EYE_R + ' ' + EYE_Y + ') rotate(' + fmt(spinB) + ')">' + spiral() + '</g>';
    face = left + right +
      '<path d="M -24 ' + MOUTH_Y + ' Q -12 ' + (MOUTH_Y - 12) + ' 0 ' + MOUTH_Y +
      ' Q 12 ' + (MOUTH_Y + 12) + ' 24 ' + MOUTH_Y + '" ' + WHITE_STROKE + '/>';
  } else if (state === 'idle') {
    face = eyesOpen(0, 0, 32, blinkAt(t) ? 8 : 48) + smile();
  } else if (state === 'listening') {
    face = eyesOpen(0, -2, 34, 51) + smile(0, 23, 20);
  } else if (state === 'thinking') {
    face = eyesOpen(14, -16, 32, 42) +
      '<path d="M 2 ' + (MOUTH_Y - 2) + ' Q 18 ' + (MOUTH_Y + 10) + ' 36 ' + (MOUTH_Y - 4) + '" ' +
      WHITE_STROKE + '/>';
  } else if (state === 'talking') {
    const open = 10 + 22 * Math.pow(Math.abs(Math.sin(t * TAU * 2.6)), 0.8);
    face = eyesOpen(0, 0, 32, 48) +
      '<ellipse cx="0" cy="' + (MOUTH_Y - 4) + '" rx="23" ry="' + fmt(open) + '" fill="#FFFFFF"/>';
  } else if (state === 'searching') {
    const dx = Math.sin(t * 2.3) * 20;
    face = eyesOpen(dx, 0, 32, 38) +
      '<path d="M -16 ' + MOUTH_Y + ' Q 0 ' + (MOUTH_Y + 10) + ' 16 ' + MOUTH_Y + '" ' +
      WHITE_STROKE + '/>';
  } else if (state === 'sleeping') {
    face = eyesClosed(6) +
      '<ellipse cx="0" cy="' + MOUTH_Y + '" rx="10" ry="8" fill="#FFFFFF"/>';
  }

  const overlay = reaction
    ? reactionEffects(reaction, p)
    : stateOverlay(state, t, accent, bob);

  const shapeD = SHAPE_PATHS[shape];
  const title = options.title ?? ('Bot Blob ' + shapes[shape].name + ' — ' + (reaction ? reactions[reaction] : states[state]));
  const bgRect = bg.fill ? '<rect width="1024" height="1024" fill="' + bg.fill + '"/>' : '';

  const defs = '<defs>' + bg.defs +
    '<radialGradient id="bodyFill" cx="0.35" cy="0.26" r="0.95">' +
      '<stop offset="0" stop-color="' + cLight + '"/>' +
      '<stop offset="0.26" stop-color="' + cMid + '"/>' +
      '<stop offset="0.58" stop-color="' + base + '"/>' +
      '<stop offset="0.88" stop-color="' + cDeep + '"/>' +
      '<stop offset="1" stop-color="' + cDeeper + '"/>' +
    '</radialGradient>' +
    '<radialGradient id="rimGlow" cx="0.62" cy="0.9" r="0.62">' +
      '<stop offset="0" stop-color="' + cRim + '" stop-opacity="0.7"/>' +
      '<stop offset="0.55" stop-color="' + cRim + '" stop-opacity="0.2"/>' +
      '<stop offset="1" stop-color="' + cRim + '" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<linearGradient id="rimStroke" x1="0.2" y1="0" x2="0.7" y2="1">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.05"/>' +
      '<stop offset="0.55" stop-color="' + cRim + '" stop-opacity="0.2"/>' +
      '<stop offset="1" stop-color="' + cLight + '" stop-opacity="0.9"/>' +
    '</linearGradient>' +
    '<radialGradient id="sheen" cx="0.4" cy="0.3" r="0.55">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.72"/>' +
      '<stop offset="0.6" stop-color="#FFFFFF" stop-opacity="0.14"/>' +
      '<stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<linearGradient id="gloss" x1="0" y1="0" x2="0.2" y2="1">' +
      '<stop offset="0" stop-color="#FFFFFF" stop-opacity="0.85"/>' +
      '<stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>' +
    '</linearGradient>' +
    '<linearGradient id="shadeBottom" x1="0" y1="0.5" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + cDeeper + '" stop-opacity="0"/>' +
      '<stop offset="1" stop-color="' + cDeeper + '" stop-opacity="0.45"/>' +
    '</linearGradient>' +
    '<radialGradient id="halo">' +
      '<stop offset="0" stop-color="' + base + '" stop-opacity="0.56"/>' +
      '<stop offset="0.55" stop-color="' + base + '" stop-opacity="0.25"/>' +
      '<stop offset="1" stop-color="' + base + '" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<radialGradient id="groundShadow">' +
      '<stop offset="0" stop-color="#0B1524" stop-opacity="0.4"/>' +
      '<stop offset="0.65" stop-color="#0B1524" stop-opacity="0.13"/>' +
      '<stop offset="1" stop-color="#0B1524" stop-opacity="0"/>' +
    '</radialGradient>' +
    '<linearGradient id="eyeFill" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#FFFFFF"/>' +
      '<stop offset="1" stop-color="#E9F5FF"/>' +
    '</linearGradient>' +
    '<clipPath id="bodyClip"><path d="' + shapeD + '"/></clipPath>' +
    (frame === 'circle' ? '<clipPath id="frameClip"><circle cx="512" cy="512" r="512"/></clipPath>' : '') +
    '</defs>';

  const shadowScale = 1 - Math.min(0.22, Math.max(0, bob) * 0.012);
  const shadow = '<ellipse cx="512" cy="808" rx="' + fmt(204 * shadowScale) + '" ry="' + fmt(27 * shadowScale) +
    '" fill="url(#groundShadow)"/>';

  const body = '<g transform="translate(512 ' + fmt(496 + bob) + ') rotate(' + fmt(tilt) + ') scale(' +
    fmt(sx) + ' ' + fmt(sy) + ')">' +
    '<g clip-path="url(#bodyClip)">' +
      '<path d="' + shapeD + '" fill="url(#bodyFill)"/>' +
      '<path d="' + shapeD + '" fill="url(#rimGlow)"/>' +
      '<path d="' + shapeD + '" fill="url(#shadeBottom)"/>' +
      '<ellipse cx="-95" cy="-150" rx="150" ry="95" transform="rotate(-32 -95 -150)" fill="url(#sheen)"/>' +
      '<ellipse cx="-118" cy="-176" rx="78" ry="27" transform="rotate(-30 -118 -176)" fill="url(#gloss)"/>' +
      '<ellipse cx="-176" cy="-208" rx="11" ry="11" fill="#FFFFFF" opacity="0.7"/>' +
      '<path d="' + shapeD + '" fill="none" stroke="url(#rimStroke)" stroke-width="20"/>' +
    '</g>' +
    '<path d="' + shapeD + '" fill="none" stroke="' + cDeeper + '" stroke-opacity="0.32" stroke-width="5"/>' +
    face +
    '</g>';

  const content = bgRect + shadow +
    '<ellipse cx="512" cy="' + fmt(496 + bob) + '" rx="365" ry="350" fill="url(#halo)"/>' +
    body + overlay;

  return '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size +
    '" viewBox="0 0 1024 1024" role="img"><title>' + escapeXml(title) + '</title>' + defs +
    (frame === 'circle' ? '<g clip-path="url(#frameClip)">' + content + '</g>' : content) +
    '</svg>';
}
