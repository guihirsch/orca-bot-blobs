import {
  shapes, textures, faceStyles, states, reactions, reactionDurations, colors, solids, gradients,
  defaults, preferences, normalizeHex, composeSvg, composeFrame, faceColors, faceContrast,
  suggestFaceColor, avatarFromName
} from './scene.mjs';
import { createI18n, resolveLocale } from './i18n.mjs';

const $ = id => document.getElementById(id);
const STORAGE_KEY = 'orca-bot-blobs.preferences.v1';
const CONTRAST_MIN = 2.5;
const i18n = createI18n(resolveLocale(window.orca?.locale || navigator.language || 'en'));
const t = (key, vars) => i18n.t(key, vars);
if (document.documentElement) document.documentElement.lang = i18n.locale;
const FACE_HEX = { white: '#FFFFFF', cream: '#F7F1E6', ink: '#1E2836', pink: '#FF6FA5' };
const STYLE_PRESETS = [
  { id: 'azul', patch: { shape: 'ball', texture: 'gloss', faceStyle: 'classic', color: '#2F8BFF', eyeColor: 'auto', mouthColor: 'auto', background: 'nevoa', frame: 'rounded' } },
  { id: 'rosa', patch: { shape: 'blob', texture: 'plush', faceStyle: 'round', color: '#D95F84', eyeColor: 'auto', mouthColor: 'auto', background: 'noite', frame: 'rounded' } },
  { id: 'verde', patch: { shape: 'egg', texture: 'clay', faceStyle: 'cheeky', color: '#19A968', eyeColor: 'auto', mouthColor: 'auto', background: 'menta', frame: 'rounded' } },
  { id: 'ciano', patch: { shape: 'star', texture: 'glass', faceStyle: 'classic', color: '#19C2FF', eyeColor: 'auto', mouthColor: 'auto', background: 'noite', frame: 'circle' } },
  { id: 'coral', patch: { shape: 'heart', texture: 'flat', faceStyle: 'round', color: '#FF7A66', eyeColor: 'auto', mouthColor: 'auto', background: 'lilas', frame: 'rounded' } },
  { id: 'roxo', patch: { shape: 'cube', texture: 'clay', faceStyle: 'pixel', color: '#7C5CFF', eyeColor: '#FFD166', mouthColor: '#FFD166', background: 'grafite', frame: 'rounded' } }
];

const PAUSE_ICON = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><rect x="3.5" y="2.5" width="3" height="11" rx="1.2" fill="currentColor"/><rect x="9.5" y="2.5" width="3" height="11" rx="1.2" fill="currentColor"/></svg>';
const PLAY_ICON = '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d="M5 3.2v9.6a.8.8 0 0 0 1.23.67l7.2-4.8a.8.8 0 0 0 0-1.34l-7.2-4.8A.8.8 0 0 0 5 3.2Z" fill="currentColor"/></svg>';

const status = $('status');
const canSave = Boolean(window.orca?.files?.saveAs);

let state = loadState();
let clock = 0;
let playing = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
let raf = 0;
let lastTs = 0;
let reaction = null;
let saving = false;
let lastReaction = null;
let lastRender = 0;
let stageSignature = '';
let stageEls = null;
let tileSignature = '';
let gaze = { x: 0, y: 0 };
let gazeTarget = { x: 0, y: 0 };

function loadState() {
  let stored;
  try { stored = localStorage.getItem(STORAGE_KEY); } catch { /* Private browsing can disable storage. */ }
  return preferences(stored);
}

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* Keep session preferences. */ }
}

function backgroundLabel(id) {
  return i18n.background(id);
}

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

function frameOptions() {
  const base = { locale: i18n.locale, gaze: { ...gaze } };
  if (!reaction) return { ...base, reaction: null, p: 0 };
  return {
    ...base,
    reaction: reaction.id,
    p: clamp01((clock - reaction.start) / reaction.duration)
  };
}

function applyStaticTranslations() {
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const el of document.querySelectorAll('[data-i18n-title]')) el.setAttribute('title', t(el.dataset.i18nTitle));
  for (const el of document.querySelectorAll('[data-i18n-aria-label]')) el.setAttribute('aria-label', t(el.dataset.i18nAriaLabel));
  for (const el of document.querySelectorAll('[data-i18n-placeholder]')) el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
}

function staticSignature() {
  return [state.shape, state.texture, state.faceStyle, state.color, state.eyeColor, state.mouthColor,
    state.background, state.custom, state.frame, state.size].join('|');
}

function renderNow() {
  const stage = $('stage');
  const opts = frameOptions();
  const signature = staticSignature();
  if (signature !== stageSignature || !stageEls || !stageEls.body) {
    stage.innerHTML = composeSvg(state, { t: clock, ...opts });
    stageSignature = signature;
    stageEls = {
      body: stage.querySelector('#bb-body'),
      face: stage.querySelector('#bb-face'),
      overlay: stage.querySelector('#bb-overlay'),
      shadow: stage.querySelector('#bb-shadow'),
      halo: stage.querySelector('#bb-halo'),
      title: stage.querySelector('title')
    };
  } else {
    // Patch only the moving parts: the heavy defs, fur and fabric stay in the DOM.
    const frame = composeFrame(state, { t: clock, ...opts });
    stageEls.body.setAttribute('transform', frame.transform);
    if (stageEls.face.innerHTML !== frame.face) stageEls.face.innerHTML = frame.face;
    if (stageEls.overlay.innerHTML !== frame.overlay) stageEls.overlay.innerHTML = frame.overlay;
    stageEls.shadow.setAttribute('rx', frame.shadowRx);
    stageEls.shadow.setAttribute('ry', frame.shadowRy);
    if (stageEls.halo) stageEls.halo.setAttribute('cy', frame.centerY);
    if (stageEls.title && stageEls.title.textContent !== frame.title) stageEls.title.textContent = frame.title;
  }
  const label = t('stage.preview', {
    shape: i18n.shape(state.shape),
    texture: i18n.texture(state.texture),
    state: i18n.state(state.state),
    reaction: reaction ? t('stage.reaction', { reaction: i18n.reaction(reaction.id) }) : ''
  });
  if (stage.getAttribute('aria-label') !== label) stage.setAttribute('aria-label', label);
}

function schedule() {
  if (!raf && playing) raf = requestAnimationFrame(loop);
}

function loop(now) {
  raf = 0;
  if (!playing) return;
  const delta = lastTs ? Math.min(0.1, (now - lastTs) / 1000) : 0;
  lastTs = now;
  clock += delta;
  gaze.x += (gazeTarget.x - gaze.x) * 0.22;
  gaze.y += (gazeTarget.y - gaze.y) * 0.22;
  if (reaction && clock - reaction.start >= reaction.duration) finishReaction();
  // 30 fps keeps the live preview light on battery; patching only moves the face and body.
  if (now - lastRender >= 30) {
    lastRender = now;
    renderNow();
  }
  schedule();
}

function updatePlayButton() {
  const button = $('toggle-play');
  button.innerHTML = playing ? PAUSE_ICON : PLAY_ICON;
  const label = t(playing ? 'play.pause' : 'play.resume');
  button.title = label;
  button.setAttribute('aria-label', label);
}

function setPlaying(next) {
  playing = next;
  lastTs = 0;
  updatePlayButton();
  if (playing) {
    schedule();
  } else if (raf) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}

function cancelReactionUi() {
  reaction = null;
  for (const button of document.querySelectorAll('[data-reaction]')) {
    button.classList.remove('is-active');
    button.setAttribute('aria-pressed', 'false');
  }
}

function finishReaction() {
  cancelReactionUi();
  syncUi();
}

function triggerReaction(id) {
  if (!Object.hasOwn(reactions, id)) return;
  reaction = { id, start: clock, duration: reactionDurations[id] };
  lastReaction = id;
  for (const button of document.querySelectorAll('[data-reaction]')) {
    const active = button.dataset.reaction === id;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  }
  syncUi();
  if (!playing) setPlaying(true);
  else schedule();
  renderNow();
}

function renderTiles() {
  const signature = [state.color, state.texture, state.shape, state.faceStyle, state.eyeColor, state.mouthColor].join('|');
  if (signature === tileSignature) return;
  tileSignature = signature;
  for (const button of document.querySelectorAll('[data-shape]')) {
    const svg = composeSvg({
      ...defaults,
      shape: button.dataset.shape,
      texture: state.texture,
      faceStyle: state.faceStyle,
      color: state.color,
      eyeColor: state.eyeColor,
      mouthColor: state.mouthColor,
      background: 'transparent',
      frame: 'rounded',
      state: 'idle'
    }, { t: 0.4, locale: i18n.locale });
    button.querySelector('img').src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  for (const button of document.querySelectorAll('[data-texture]')) {
    const svg = composeSvg({
      ...defaults,
      shape: state.shape,
      texture: button.dataset.texture,
      faceStyle: state.faceStyle,
      color: state.color,
      eyeColor: state.eyeColor,
      mouthColor: state.mouthColor,
      background: 'transparent',
      frame: 'rounded',
      state: 'idle'
    }, { t: 0.4, locale: i18n.locale });
    button.querySelector('img').src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
}

function updateSaveButtons() {
  const disabled = !canSave || saving;
  $('png').disabled = disabled;
  $('svg').disabled = disabled;
}

function styleMatches(patch) {
  return Object.keys(patch).every(key => state[key] === patch[key]);
}

function syncUi() {
  $('shape-label').textContent = i18n.shape(state.shape);
  $('texture-name').textContent = i18n.texture(state.texture);
  $('state-label').textContent = i18n.state(state.state) + (reaction ? ' · ' + i18n.reaction(reaction.id) : '');
  $('color-hex').textContent = state.color;
  $('current-color').textContent = state.color;
  $('background-name').textContent = backgroundLabel(state.background);
  for (const b of document.querySelectorAll('[data-shape]')) {
    b.setAttribute('aria-pressed', String(b.dataset.shape === state.shape));
  }
  for (const b of document.querySelectorAll('[data-texture]')) {
    b.setAttribute('aria-pressed', String(b.dataset.texture === state.texture));
  }
  for (const b of document.querySelectorAll('[data-color]')) {
    b.setAttribute('aria-pressed', String(b.dataset.color === state.color));
  }
  for (const b of document.querySelectorAll('[data-state]')) {
    b.setAttribute('aria-pressed', String(b.dataset.state === state.state));
  }
  for (const b of document.querySelectorAll('[data-bg]')) {
    b.setAttribute('aria-pressed', String(b.dataset.bg === state.background));
  }
  for (const b of document.querySelectorAll('[data-frame]')) {
    b.setAttribute('aria-pressed', String(b.dataset.frame === state.frame));
  }
  for (const b of document.querySelectorAll('[data-style]')) {
    const style = STYLE_PRESETS.find(s => s.id === b.dataset.style);
    b.setAttribute('aria-pressed', String(Boolean(style) && styleMatches(style.patch)));
  }
  for (const b of document.querySelectorAll('[data-face-style]')) {
    b.setAttribute('aria-pressed', String(b.dataset.faceStyle === state.faceStyle));
  }
  $('size').value = String(state.size);
  $('picker').value = state.color;
  if (document.activeElement !== $('hex')) {
    $('hex').value = state.color;
    $('hex-error').textContent = '';
    $('hex').setAttribute('aria-invalid', 'false');
  }
  $('bg-picker').value = state.custom;
  if (document.activeElement !== $('bg-hex')) {
    $('bg-hex').value = state.custom;
    $('bg-error').textContent = '';
    $('bg-hex').setAttribute('aria-invalid', 'false');
  }

  const face = faceColors(state);
  const bothAuto = state.eyeColor === 'auto' && state.mouthColor === 'auto';
  $('face-summary').textContent = t(bothAuto ? 'face.summaryAuto' : 'face.summaryCustom');
  $('eye-auto').setAttribute('aria-pressed', String(state.eyeColor === 'auto'));
  $('mouth-auto').setAttribute('aria-pressed', String(state.mouthColor === 'auto'));
  for (const b of document.querySelectorAll('[data-face]')) {
    b.setAttribute('aria-pressed', String(state.eyeColor === b.dataset.face && state.mouthColor === b.dataset.face));
  }
  $('eye-picker').value = face.eye;
  $('mouth-picker').value = face.mouth;
  if (document.activeElement !== $('eye-hex')) {
    $('eye-hex').value = face.eye;
    $('eye-hex').placeholder = face.eye;
    $('eye-error').textContent = '';
    $('eye-hex').setAttribute('aria-invalid', 'false');
  }
  if (document.activeElement !== $('mouth-hex')) {
    $('mouth-hex').value = face.mouth;
    $('mouth-hex').placeholder = face.mouth;
    $('mouth-error').textContent = '';
    $('mouth-hex').setAttribute('aria-invalid', 'false');
  }
  const contrast = faceContrast(state);
  const lowEye = contrast.eye < CONTRAST_MIN;
  const lowMouth = contrast.mouth < CONTRAST_MIN;
  const warning = $('face-warning');
  if (lowEye || lowMouth) {
    const key = lowEye && lowMouth ? 'warning.both' : lowEye ? 'warning.eye' : 'warning.mouth';
    $('face-warning-text').textContent = t(key);
    $('face-fix').textContent = t(lowEye && lowMouth ? 'face.suggestBoth' : 'face.suggestOne');
    warning.hidden = false;
  } else {
    warning.hidden = true;
  }

  $('stage').classList.toggle('circle', state.frame === 'circle');
  $('frame-hint').textContent = t(state.frame === 'circle' ? 'frame.hint.circle' : 'frame.hint.rounded');
  updateSaveButtons();
  renderTiles();
}

function choose(patch) {
  if (reaction) cancelReactionUi();
  state = { ...state, ...patch };
  persist();
  if (canSave && status.textContent) status.textContent = '';
  syncUi();
  renderNow();
}

function applyStyle(id) {
  const style = STYLE_PRESETS.find(s => s.id === id);
  if (style) choose({ ...style.patch });
}

function buildStyles() {
  for (const style of STYLE_PRESETS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'style-card';
    button.dataset.style = style.id;
    const name = i18n.style(style.id);
    button.title = name;
    button.setAttribute('aria-pressed', 'false');
    const svg = composeSvg({ ...defaults, ...style.patch }, { t: 0.4, locale: i18n.locale });
    const img = new Image();
    img.alt = '';
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    button.append(img, document.createTextNode(name));
    button.onclick = () => applyStyle(style.id);
    $('styles').append(button);
  }
}

function buildControls() {
  for (const id of Object.keys(shapes)) {
    const label = i18n.shape(id);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';
    button.dataset.shape = id;
    button.title = label;
    const img = new Image();
    img.alt = '';
    button.append(img, document.createTextNode(label));
    button.onclick = () => choose({ shape: id });
    $('shapes').append(button);
  }

  for (const id of Object.keys(textures)) {
    const label = i18n.texture(id);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';
    button.dataset.texture = id;
    button.title = label;
    const img = new Image();
    img.alt = '';
    button.append(img, document.createTextNode(label));
    button.onclick = () => choose({ texture: id });
    $('textures').append(button);
  }

  for (const [, hex] of colors) {
    const name = i18n.color(hex);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.dataset.color = hex;
    button.style.background = hex;
    button.title = name;
    button.setAttribute('aria-label', name);
    button.onclick = () => choose({ color: hex });
    $('colors').append(button);
  }

  const swatches = [
    ...Object.keys(solids).map(id => [id, i18n.background(id), solids[id][1]]),
    ...Object.keys(gradients).map(id => [id, i18n.background(id), 'linear-gradient(135deg,' + gradients[id][1] + ',' + gradients[id][2] + ')'])
  ];
  for (const [id, name, fill] of swatches) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.dataset.bg = id;
    button.style.background = fill;
    button.title = name;
    button.setAttribute('aria-label', name);
    button.onclick = () => choose({ background: id });
    $('swatches').append(button);
  }
  const transparentName = i18n.background('transparent');
  const transparent = document.createElement('button');
  transparent.type = 'button';
  transparent.className = 'swatch checker';
  transparent.dataset.bg = 'transparent';
  transparent.title = transparentName;
  transparent.setAttribute('aria-label', transparentName);
  transparent.onclick = () => choose({ background: 'transparent' });
  $('swatches').append(transparent);

  for (const id of Object.keys(faceStyles)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.faceStyle = id;
    button.textContent = i18n.faceStyle(id);
    button.onclick = () => choose({ faceStyle: id });
    $('face-styles').append(button);
  }

  for (const [key, hex] of Object.entries(FACE_HEX)) {
    const name = i18n.facePreset(key);
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.dataset.face = hex;
    button.style.background = hex;
    button.title = name;
    button.setAttribute('aria-label', t('face.preset.aria', { name }));
    button.onclick = () => choose({ eyeColor: hex, mouthColor: hex });
    $('face-presets').append(button);
  }

  for (const id of Object.keys(states)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.state = id;
    button.textContent = i18n.state(id);
    button.onclick = () => choose({ state: id });
    $('states').append(button);
  }

  for (const id of Object.keys(reactions)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'reaction';
    button.dataset.reaction = id;
    button.textContent = i18n.reaction(id);
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => triggerReaction(id);
    $('reactions').append(button);
  }

  for (const button of document.querySelectorAll('[data-frame]')) {
    button.onclick = () => choose({ frame: button.dataset.frame });
  }
  $('size').onchange = () => choose({ size: Number($('size').value) });
  $('toggle-play').onclick = () => setPlaying(!playing);
  const stage = $('stage');
  stage.onclick = () => {
    const ids = Object.keys(reactions).filter(id => id !== lastReaction);
    triggerReaction(ids[Math.floor(Math.random() * ids.length)]);
  };
  stage.addEventListener('pointermove', event => {
    const rect = stage.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
    gazeTarget = {
      x: Math.max(-1, Math.min(1, nx * 1.15)),
      y: Math.max(-1, Math.min(1, ny * 1.15))
    };
    if (!playing) {
      gaze = { ...gazeTarget };
      renderNow();
    }
  });
  stage.addEventListener('pointerleave', () => {
    gazeTarget = { x: 0, y: 0 };
    if (!playing) {
      gaze = { x: 0, y: 0 };
      renderNow();
    }
  });
  $('reset').onclick = () => choose({ ...defaults });
  $('shuffle').onclick = () => {
    const candidates = STYLE_PRESETS.filter(style => !styleMatches(style.patch));
    const pool = candidates.length ? candidates : STYLE_PRESETS;
    applyStyle(pool[Math.floor(Math.random() * pool.length)].id);
  };
  $('name-generate').onclick = () => {
    const input = $('bot-name');
    const name = input.value.trim();
    if (!name) {
      input.focus();
      return;
    }
    choose(avatarFromName(name));
  };
  $('bot-name').addEventListener('keydown', event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      $('name-generate').click();
    }
  });

  $('picker').oninput = () => choose({ color: normalizeHex($('picker').value) ?? state.color });
  $('hex').oninput = () => {
    const valid = normalizeHex($('hex').value);
    $('hex-error').textContent = valid ? '' : t('hex.error');
    $('hex').setAttribute('aria-invalid', String(!valid));
    if (valid) choose({ color: valid });
  };
  $('hex').onblur = () => {
    if (normalizeHex($('hex').value)) $('hex').value = state.color;
    $('hex-error').textContent = '';
    $('hex').setAttribute('aria-invalid', 'false');
  };

  $('bg-picker').oninput = () => {
    const valid = normalizeHex($('bg-picker').value);
    if (valid) choose({ background: 'custom', custom: valid });
  };
  $('bg-hex').oninput = () => {
    const valid = normalizeHex($('bg-hex').value);
    $('bg-error').textContent = valid ? '' : t('hex.error');
    $('bg-hex').setAttribute('aria-invalid', String(!valid));
    if (valid) choose({ background: 'custom', custom: valid });
  };
  $('bg-hex').onblur = () => {
    if (normalizeHex($('bg-hex').value)) $('bg-hex').value = state.custom;
    $('bg-error').textContent = '';
    $('bg-hex').setAttribute('aria-invalid', 'false');
  };

  $('face-auto').onclick = () => choose({ eyeColor: 'auto', mouthColor: 'auto' });
  $('eye-auto').onclick = () => choose({ eyeColor: 'auto' });
  $('mouth-auto').onclick = () => choose({ mouthColor: 'auto' });
  $('eye-picker').oninput = () => {
    const valid = normalizeHex($('eye-picker').value);
    if (valid) choose({ eyeColor: valid });
  };
  $('eye-hex').oninput = () => {
    const valid = normalizeHex($('eye-hex').value);
    $('eye-error').textContent = valid ? '' : t('hex.error');
    $('eye-hex').setAttribute('aria-invalid', String(!valid));
    if (valid) choose({ eyeColor: valid });
  };
  $('eye-hex').onblur = () => {
    $('eye-hex').value = faceColors(state).eye;
    $('eye-error').textContent = '';
    $('eye-hex').setAttribute('aria-invalid', 'false');
  };
  $('mouth-picker').oninput = () => {
    const valid = normalizeHex($('mouth-picker').value);
    if (valid) choose({ mouthColor: valid });
  };
  $('mouth-hex').oninput = () => {
    const valid = normalizeHex($('mouth-hex').value);
    $('mouth-error').textContent = valid ? '' : t('hex.error');
    $('mouth-hex').setAttribute('aria-invalid', String(!valid));
    if (valid) choose({ mouthColor: valid });
  };
  $('mouth-hex').onblur = () => {
    $('mouth-hex').value = faceColors(state).mouth;
    $('mouth-error').textContent = '';
    $('mouth-hex').setAttribute('aria-invalid', 'false');
  };
  $('face-fix').onclick = () => {
    const contrast = faceContrast(state);
    const suggestion = suggestFaceColor(state.color);
    const patch = {};
    if (contrast.eye < CONTRAST_MIN) patch.eyeColor = suggestion;
    if (contrast.mouth < CONTRAST_MIN) patch.mouthColor = suggestion;
    if (Object.keys(patch).length) choose(patch);
  };

  $('png').onclick = savePng;
  $('svg').onclick = saveSvg;
}

async function rasterize(svg, size) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    canvas.getContext('2d').drawImage(image, 0, 0, size, size);
    const blob = await new Promise((resolve, reject) => canvas.toBlob(
      value => value ? resolve(value) : reject(new Error(t('png.encodeFailed'))),
      'image/png'
    ));
    if (size === 512 && blob.size >= 2 * 1024 * 1024) throw new Error(t('png.tooBig'));
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}

function exportName(extension) {
  return 'bot-' + state.texture + '-' + state.shape + '-' + state.color.slice(1).toLowerCase() +
    '-' + state.size + '.' + extension;
}

function setSaving(value) {
  saving = value;
  updateSaveButtons();
}

async function savePng() {
  if (!canSave || saving) return;
  setSaving(true);
  status.textContent = '';
  try {
    const opts = frameOptions();
    const svg = composeSvg(state, { t: clock, ...opts });
    const png = await rasterize(svg, state.size);
    const result = await window.orca.files.saveAs({
      suggestedName: exportName('png'),
      mimeType: 'image/png',
      data: png
    });
    status.textContent = result.status === 'saved' ? t('status.savedPng') : '';
  } catch (error) {
    status.textContent = t('status.saveFailed', { error: error.message });
  } finally {
    setSaving(false);
  }
}

async function saveSvg() {
  if (!canSave || saving) return;
  setSaving(true);
  status.textContent = '';
  try {
    const opts = frameOptions();
    const svg = composeSvg(state, { t: clock, ...opts });
    const result = await window.orca.files.saveAs({
      suggestedName: exportName('svg'),
      mimeType: 'image/svg+xml',
      data: svg
    });
    status.textContent = result.status === 'saved' ? t('status.savedSvg') : '';
  } catch (error) {
    status.textContent = t('status.saveFailed', { error: error.message });
  } finally {
    setSaving(false);
  }
}

function start() {
  applyStaticTranslations();
  updatePlayButton();
  buildStyles();
  buildControls();
  if (!canSave) status.textContent = t('status.noSave');
  syncUi();
  renderNow();
  if (playing) schedule();
}

try {
  start();
} catch (error) {
  status.textContent = error.message;
}
