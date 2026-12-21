import {
  shapes, textures, states, reactions, reactionDurations, colors, solids, gradients,
  defaults, preferences, normalizeHex, composeSvg, faceColors
} from './scene.mjs';

const $ = id => document.getElementById(id);
const STORAGE_KEY = 'orca-bot-blobs.preferences.v1';
const FACE_PRESETS = [['Branco', '#FFFFFF'], ['Creme', '#F7F1E6'], ['Tinta', '#1E2836'], ['Rosa', '#FF6FA5']];
const status = $('status');
const canSave = Boolean(window.orca?.files?.saveAs);

let state = loadState();
let clock = 0;
let playing = true;
let raf = 0;
let lastTs = 0;
let reaction = null;
let currentSvg = '';
let tileSignature = '';
let saving = false;
let lastReaction = null;
let lastRender = 0;

function loadState() {
  let stored;
  try { stored = localStorage.getItem(STORAGE_KEY); } catch { /* Private browsing can disable storage. */ }
  return preferences(stored);
}

function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* Keep session preferences. */ }
}

function backgroundLabel(id) {
  if (Object.hasOwn(solids, id)) return solids[id][0];
  if (Object.hasOwn(gradients, id)) return gradients[id][0];
  return id === 'custom' ? 'Personalizado' : 'Transparente';
}

function clamp01(value) {
  return Math.min(1, Math.max(0, value));
}

function frameOptions() {
  if (!reaction) return { reaction: null, p: 0 };
  return {
    reaction: reaction.id,
    p: clamp01((clock - reaction.start) / reaction.duration)
  };
}

function renderNow() {
  const opts = frameOptions();
  const svg = composeSvg(state, { t: clock, ...opts });
  if (svg !== currentSvg) {
    currentSvg = svg;
    $('stage').innerHTML = svg;
  }
  const label = 'Prévia animada do bot: ' + shapes[state.shape].name + ', textura ' +
    textures[state.texture] + ', ' + states[state.state] +
    (reaction ? ', reação ' + reactions[reaction.id] : '');
  if ($('stage').getAttribute('aria-label') !== label) $('stage').setAttribute('aria-label', label);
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
  if (reaction && clock - reaction.start >= reaction.duration) finishReaction();
  // Textures add many SVG nodes; 30 fps keeps the live preview light.
  if (now - lastRender >= 30) {
    lastRender = now;
    renderNow();
  }
  schedule();
}

const PAUSE_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor"/></svg>';
const PLAY_ICON = '<svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';

function setPlaying(next) {
  playing = next;
  lastTs = 0;
  const button = $('toggle-play');
  button.innerHTML = playing ? PAUSE_ICON : PLAY_ICON;
  const label = playing ? 'Pausar animação' : 'Retomar animação';
  button.title = label;
  button.setAttribute('aria-label', label);
  if (playing) {
    schedule();
  } else if (raf) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}

function finishReaction() {
  reaction = null;
  for (const button of document.querySelectorAll('[data-reaction]')) {
    button.classList.remove('is-active');
    button.setAttribute('aria-pressed', 'false');
  }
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
  const signature = [state.color, state.texture, state.shape, state.eyeColor, state.mouthColor].join('|');
  if (signature === tileSignature) return;
  tileSignature = signature;
  for (const button of document.querySelectorAll('[data-shape]')) {
    const svg = composeSvg({
      ...defaults,
      shape: button.dataset.shape,
      texture: state.texture,
      color: state.color,
      eyeColor: state.eyeColor,
      mouthColor: state.mouthColor,
      background: 'transparent',
      frame: 'rounded',
      state: 'idle'
    }, { t: 0.4 });
    button.querySelector('img').src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  for (const button of document.querySelectorAll('[data-texture]')) {
    const svg = composeSvg({
      ...defaults,
      shape: state.shape,
      texture: button.dataset.texture,
      color: state.color,
      eyeColor: state.eyeColor,
      mouthColor: state.mouthColor,
      background: 'transparent',
      frame: 'rounded',
      state: 'idle'
    }, { t: 0.4 });
    button.querySelector('img').src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
}

function syncUi() {
  $('shape-label').textContent = shapes[state.shape].name;
  $('texture-name').textContent = textures[state.texture];
  $('state-label').textContent = states[state.state] + (reaction ? ' · ' + reactions[reaction.id] : '');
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
  $('face-summary').textContent = bothAuto ? 'Automático' : 'Personalizado';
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
  $('stage').classList.toggle('circle', state.frame === 'circle');
  $('frame-hint').textContent = state.frame === 'circle'
    ? 'Salva uma imagem redonda, com cantos transparentes.'
    : 'Salva o quadrado inteiro; o Orca arredonda os cantos.';
  $('png').disabled = !canSave || saving;
  renderTiles();
}

function choose(patch) {
  if (Object.hasOwn(patch, 'state') && reaction) {
    reaction = null;
    for (const button of document.querySelectorAll('[data-reaction]')) {
      button.classList.remove('is-active');
      button.setAttribute('aria-pressed', 'false');
    }
  }
  state = { ...state, ...patch };
  persist();
  syncUi();
  renderNow();
}

function buildControls() {
  for (const [id, info] of Object.entries(shapes)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'tile';
    button.dataset.shape = id;
    button.title = info.name;
    const img = new Image();
    img.alt = '';
    button.append(img, document.createTextNode(info.name));
    button.onclick = () => choose({ shape: id });
    $('shapes').append(button);
  }

  for (const [name, hex] of colors) {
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

  for (const [id, label] of Object.entries(textures)) {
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

  for (const [name, hex] of FACE_PRESETS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'swatch';
    button.dataset.face = hex;
    button.style.background = hex;
    button.title = name;
    button.setAttribute('aria-label', 'Olhos e boca: ' + name);
    button.onclick = () => choose({ eyeColor: hex, mouthColor: hex });
    $('face-presets').append(button);
  }
  $('face-auto').onclick = () => choose({ eyeColor: 'auto', mouthColor: 'auto' });
  $('eye-auto').onclick = () => choose({ eyeColor: 'auto' });
  $('mouth-auto').onclick = () => choose({ mouthColor: 'auto' });
  $('eye-picker').oninput = () => {
    const valid = normalizeHex($('eye-picker').value);
    if (valid) choose({ eyeColor: valid });
  };
  $('eye-hex').oninput = () => {
    const valid = normalizeHex($('eye-hex').value);
    $('eye-error').textContent = valid ? '' : 'Digite uma cor hex de 3 ou 6 dígitos.';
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
    $('mouth-error').textContent = valid ? '' : 'Digite uma cor hex de 3 ou 6 dígitos.';
    $('mouth-hex').setAttribute('aria-invalid', String(!valid));
    if (valid) choose({ mouthColor: valid });
  };
  $('mouth-hex').onblur = () => {
    $('mouth-hex').value = faceColors(state).mouth;
    $('mouth-error').textContent = '';
    $('mouth-hex').setAttribute('aria-invalid', 'false');
  };

  for (const [id, label] of Object.entries(states)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.state = id;
    button.textContent = label;
    button.onclick = () => choose({ state: id });
    $('states').append(button);
  }

  for (const [id, label] of Object.entries(reactions)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'reaction';
    button.dataset.reaction = id;
    button.textContent = label;
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => triggerReaction(id);
    $('reactions').append(button);
  }

  const swatches = [
    ...Object.entries(solids).map(([id, [name, fill]]) => [id, name, fill]),
    ...Object.entries(gradients).map(([id, [name, from, to]]) => [id, name, 'linear-gradient(135deg,' + from + ',' + to + ')'])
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
  const transparent = document.createElement('button');
  transparent.type = 'button';
  transparent.className = 'swatch checker';
  transparent.dataset.bg = 'transparent';
  transparent.title = 'Transparente';
  transparent.setAttribute('aria-label', 'Transparente');
  transparent.onclick = () => choose({ background: 'transparent' });
  $('swatches').append(transparent);

  for (const button of document.querySelectorAll('[data-frame]')) {
    button.onclick = () => choose({ frame: button.dataset.frame });
  }

  $('size').onchange = () => choose({ size: Number($('size').value) });
  $('toggle-play').onclick = () => setPlaying(!playing);
  $('stage').onclick = () => {
    const ids = Object.keys(reactions).filter(id => id !== lastReaction);
    triggerReaction(ids[Math.floor(Math.random() * ids.length)]);
  };

  $('picker').oninput = () => choose({ color: normalizeHex($('picker').value) ?? state.color });
  $('hex').oninput = () => {
    const valid = normalizeHex($('hex').value);
    $('hex-error').textContent = valid ? '' : 'Digite uma cor hex de 3 ou 6 dígitos.';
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
    $('bg-error').textContent = valid ? '' : 'Digite uma cor hex de 3 ou 6 dígitos.';
    $('bg-hex').setAttribute('aria-invalid', String(!valid));
    if (valid) choose({ background: 'custom', custom: valid });
  };
  $('bg-hex').onblur = () => {
    if (normalizeHex($('bg-hex').value)) $('bg-hex').value = state.custom;
    $('bg-error').textContent = '';
    $('bg-hex').setAttribute('aria-invalid', 'false');
  };

  $('png').onclick = savePng;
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
      value => value ? resolve(value) : reject(new Error('Falha ao codificar o PNG.')),
      'image/png'
    ));
    if (size === 512 && blob.size >= 2 * 1024 * 1024) throw new Error('PNG acima de 2 MiB.');
    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function savePng() {
  if (!canSave || saving) return;
  saving = true;
  $('png').disabled = true;
  $('status').textContent = '';
  try {
    const opts = frameOptions();
    const svg = composeSvg(state, { t: clock, ...opts });
    const png = await rasterize(svg, state.size);
    const result = await window.orca.files.saveAs({
      suggestedName: 'bot-' + state.texture + '-' + state.shape + '-' + state.color.slice(1).toLowerCase() + '-' + state.size + '.png',
      mimeType: 'image/png',
      data: png
    });
    $('status').textContent = result.status === 'saved' ? 'PNG salvo.' : '';
  } catch (error) {
    $('status').textContent = 'Não foi possível salvar. ' + error.message;
  } finally {
    saving = false;
    $('png').disabled = !canSave;
  }
}

function start() {
  buildControls();
  if (!canSave) status.textContent = 'Salvar exige o Orca Desktop com frames isolados de plugin.';
  syncUi();
  renderNow();
  schedule();
}

try {
  start();
} catch (error) {
  status.textContent = error.message;
}
