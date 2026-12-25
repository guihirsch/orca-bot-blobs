import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { composeSvg, defaults, shapes, textures, faceColors, faceContrast, colors } from '../panel/scene.mjs';

function findChrome() {
  const candidates = [process.env.CHROME_PATH, 'google-chrome', 'chromium', 'chromium-browser', '/snap/bin/chromium']
    .filter(Boolean);
  for (const candidate of candidates) {
    if (candidate.startsWith('/') && existsSync(candidate)) return candidate;
    const which = spawnSync('which', [candidate], { stdio: 'ignore' });
    if (which.status === 0) return candidate;
  }
  return null;
}

function decodePng(buffer) {
  assert.equal(buffer.toString('ascii', 1, 4), 'PNG');
  let offset = 8;
  let width = 0;
  let height = 0;
  let colorType = 0;
  const idat = [];
  while (offset < buffer.length) {
    const length = buffer.readUInt32BE(offset);
    const type = buffer.toString('ascii', offset + 4, offset + 8);
    const data = buffer.subarray(offset + 8, offset + 8 + length);
    if (type === 'IHDR') {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      assert.equal(data[8], 8, 'expected 8-bit PNG');
      colorType = data[9];
      assert.equal(data[12], 0, 'expected a non-interlaced PNG');
    } else if (type === 'IDAT') {
      idat.push(data);
    } else if (type === 'IEND') {
      break;
    }
    offset += 12 + length;
  }
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : 0;
  assert.ok(channels, 'unsupported PNG colour type ' + colorType);
  const raw = inflateSync(Buffer.concat(idat));
  const stride = width * channels;
  const pixels = Buffer.alloc(stride * height);
  let pos = 0;
  for (let y = 0; y < height; y++) {
    const filter = raw[pos++];
    const row = raw.subarray(pos, pos + stride);
    pos += stride;
    const out = pixels.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? pixels.subarray((y - 1) * stride, y * stride) : null;
    for (let x = 0; x < stride; x++) {
      const a = x >= channels ? out[x - channels] : 0;
      const b = prev ? prev[x] : 0;
      const c = prev && x >= channels ? prev[x - channels] : 0;
      let value = row[x];
      if (filter === 1) value = (value + a) & 255;
      else if (filter === 2) value = (value + b) & 255;
      else if (filter === 3) value = (value + ((a + b) >> 1)) & 255;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        const predictor = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        value = (value + predictor) & 255;
      } else if (filter !== 0) {
        throw new Error('unsupported PNG filter ' + filter);
      }
      out[x] = value;
    }
  }
  return {
    width, height, channels,
    pixel(x, y) {
      const i = (y * width + x) * channels;
      return [pixels[i], pixels[i + 1], pixels[i + 2], channels === 4 ? pixels[i + 3] : 255];
    }
  };
}

function renderSheet(chrome, temp, name, cases, columns, opts = {}) {
  const cell = opts.cell ?? 512;
  const transparent = Boolean(opts.transparent);
  const images = cases.map(item => {
    const svg = composeSvg(item.settings, { t: item.t ?? 0 });
    return '<img width="' + cell + '" height="' + cell + '" src="data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(svg) + '" alt="">';
  }).join('');
  const rows = Math.ceil(cases.length / columns);
  const width = columns * cell;
  const height = rows * cell;
  const html = '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:' +
    (transparent ? 'transparent' : '#000') + '}' +
    'main{display:grid;grid-template-columns:repeat(' + columns + ',' + cell + 'px);width:' + width + 'px}' +
    'img{display:block;width:' + cell + 'px;height:' + cell + 'px}</style>' +
    '<main>' + images + '</main>';
  const htmlPath = join(temp, name + '.html');
  const pngPath = join(temp, name + '.png');
  writeFileSync(htmlPath, html);
  const args = [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--force-device-scale-factor=1'
  ];
  if (transparent) args.push('--default-background-color=00000000');
  args.push('--window-size=' + width + ',' + height, '--screenshot=' + pngPath, 'file://' + htmlPath);
  execFileSync(chrome, args, { timeout: 90000, stdio: 'pipe' });
  return decodePng(readFileSync(pngPath));
}

const chrome = findChrome();

test('renders eyes, mouth, body and background for every texture and the soft shapes', { skip: chrome ? false : 'Chrome not installed' }, () => {
  const cases = [
    ...Object.keys(textures).map(texture => ({
      label: texture,
      kind: 'texture',
      settings: {
        ...defaults, texture, faceStyle: 'classic', color: '#2F8BFF', eyeColor: '#FF0000', mouthColor: '#00FF00',
        background: 'nevoa', state: 'idle'
      },
      background: [238, 243, 249]
    })),
    {
      label: 'soft-default',
      kind: 'soft-default',
      settings: defaults,
      background: [11, 13, 16]
    },
    {
      label: 'soft-dots-pink',
      kind: 'soft-dots',
      settings: { ...defaults, shape: 'cloud', faceStyle: 'dots', color: '#F06BA6' },
      background: [11, 13, 16]
    },
    {
      label: 'soft-ghost-bean',
      kind: 'soft-bean',
      eye: [197, 191],
      settings: { ...defaults, shape: 'ghost', faceStyle: 'bean', color: '#57BFAD' },
      background: [11, 13, 16]
    },
    {
      label: 'soft-clover-bean',
      kind: 'soft-bean',
      eye: [197, 226],
      settings: { ...defaults, shape: 'clover', faceStyle: 'bean', color: '#F29B47' },
      background: [11, 13, 16]
    },
    {
      label: 'soft-flower-dots',
      kind: 'soft-dots',
      settings: { ...defaults, shape: 'flower', faceStyle: 'dots', color: '#8D68F4' },
      background: [11, 13, 16]
    },
    {
      label: 'soft-triangle-bean',
      kind: 'soft-bean',
      eye: [197, 199],
      settings: { ...defaults, shape: 'triangle', faceStyle: 'bean', color: '#EE7648' },
      background: [11, 13, 16]
    },
    {
      label: 'soft-dark-cream-face',
      kind: 'soft-dark',
      settings: {
        ...defaults, shape: 'cube', texture: 'soft', faceStyle: 'bean', color: '#0B1524',
        eyeColor: 'auto', mouthColor: 'auto', background: 'areia', state: 'idle'
      },
      background: [243, 233, 216]
    },
    {
      label: 'plush-star-custom',
      kind: 'plush-custom',
      settings: {
        ...defaults, faceStyle: 'classic', shape: 'star', texture: 'plush', color: '#E77C99', eyeColor: '#FF0000',
        mouthColor: '#00FF00', background: 'noite', state: 'idle'
      },
      background: [11, 13, 16]
    },
    {
      label: 'gloss-pixel',
      kind: 'texture-extra',
      settings: {
        ...defaults, faceStyle: 'pixel', texture: 'gloss', color: '#2F8BFF', eyeColor: '#FF0000',
        mouthColor: '#00FF00', background: 'nevoa', state: 'idle'
      },
      background: [238, 243, 249]
    },
    {
      label: 'clay-cheeky',
      kind: 'texture-extra',
      settings: {
        ...defaults, faceStyle: 'cheeky', shape: 'cube', texture: 'clay', color: '#19A968',
        eyeColor: '#FF0000', mouthColor: '#00FF00', background: 'menta', state: 'idle'
      },
      background: [220, 243, 231]
    }
  ];
  const columns = 3;
  const temp = mkdtempSync(join(tmpdir(), 'bot-blobs-visual-'));
  try {
    const png = renderSheet(chrome, temp, 'sheet', cases, columns);
    const rows = Math.ceil(cases.length / columns);
    assert.equal(png.width, columns * 512);
    assert.equal(png.height, rows * 512);

    const near = (color, expected, tolerance = 14) =>
      color.slice(0, 3).every((channel, index) => Math.abs(channel - expected[index]) <= tolerance);
    const darkInk = color => color[0] < 90 && color[1] < 90 && color[2] < 110;
    const lightCream = color => color[0] > 190 && color[1] > 190 && color[2] > 180;

    cases.forEach((item, index) => {
      const x = (index % columns) * 512;
      const y = Math.floor(index / columns) * 512;
      const px = (rx, ry) => png.pixel(x + rx, y + ry);
      assert.ok(near(px(8, 8), item.background, 4), item.label + ' background: ' + px(8, 8));

      if (item.kind === 'texture' || item.kind === 'texture-extra') {
        const eye = px(197, 235);
        const mouth = px(256, 314);
        assert.ok(eye[0] > 175 && eye[1] < 95 && eye[2] < 95,
          item.label + ' eye should read as custom red: ' + eye);
        assert.ok(mouth[1] > 150 && mouth[0] < 125 && mouth[2] < 125,
          item.label + ' mouth should read as custom green: ' + mouth);
      }
      if (item.kind === 'plush-custom') {
        const eye = px(197, 235);
        assert.ok(eye[0] > 180 && eye[1] < 90 && eye[2] < 90, item.label + ' felt eye pad should be red: ' + eye);
        const mouth = px(256, 314);
        assert.ok(mouth[1] > 150 && mouth[0] < 120 && mouth[2] < 120, item.label + ' stitched mouth should be green: ' + mouth);
      }
      const body = px(256, 247);
      assert.ok(!near(body, item.background, 12), item.label + ' body should differ from the background');
      assert.equal(body[3], 255);

      if (item.kind === 'soft-default') {
        assert.ok(darkInk(px(197, 235)), 'soft bean eyes should be dark ink: ' + px(197, 235));
        const mouthArea = px(256, 314);
        assert.ok(!darkInk(mouthArea), 'bean idle should have no mouth: ' + mouthArea);
        assert.equal(px(197, 235)[3], 255);
        // Volume: the lit upper part of the body must be clearly brighter than the deeper base.
        const lum = color => 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2];
        let topSum = 0, topCount = 0, bottomSum = 0, bottomCount = 0;
        for (let sy = 105; sy < 175; sy++) {
          for (let sx = 120; sx < 392; sx += 2) {
            const c = px(sx, sy);
            if (near(c, item.background, 22) || lum(c) < 55) continue;
            topSum += lum(c); topCount++;
          }
        }
        for (let sy = 300; sy < 380; sy++) {
          for (let sx = 120; sx < 392; sx += 2) {
            const c = px(sx, sy);
            if (near(c, item.background, 22) || lum(c) < 55) continue;
            bottomSum += lum(c); bottomCount++;
          }
        }
        assert.ok(topCount > 500 && bottomCount > 500, 'soft body should fill the sampled bands');
        const topAvg = topSum / topCount;
        const bottomAvg = bottomSum / bottomCount;
        assert.ok(topAvg > bottomAvg + 6, 'soft volume should light the top more than the base: ' + topAvg.toFixed(1) + ' vs ' + bottomAvg.toFixed(1));
      }
      if (item.kind === 'soft-dots') {
        for (const dotX of [190, 256, 322]) {
          const dot = px(dotX, 254);
          assert.ok(darkInk(dot), item.label + ' dot at ' + dotX + ' should be dark: ' + dot);
        }
        assert.ok(!darkInk(px(256, 340)), item.label + ' body below the dots should stay coloured');
      }
      if (item.kind === 'soft-bean') {
        assert.ok(darkInk(px(item.eye[0], item.eye[1])), item.label + ' bean eye should be dark: ' + px(item.eye[0], item.eye[1]));
        assert.ok(darkInk(px(item.eye[0] + 118, item.eye[1])), item.label + ' second bean eye should be dark');
      }
      if (item.kind === 'soft-dark') {
        assert.ok(lightCream(px(197, 235)), 'soft auto face on dark body should be cream: ' + px(197, 235));
        assert.ok(px(256, 300)[0] < 80, 'dark soft body should stay dark');
      }

      // The character must fill the frame like the built-in Orca mascots (not a small stamp in the middle).
      let minX = 512, maxX = -1, minY = 512, maxY = -1;
      for (let py = 0; py < 512; py++) {
        for (let pxi = 0; pxi < 512; pxi++) {
          const color = px(pxi, py);
          if (!near(color, item.background, 18)) {
            if (pxi < minX) minX = pxi;
            if (pxi > maxX) maxX = pxi;
            if (py < minY) minY = py;
            if (py > maxY) maxY = py;
          }
        }
      }
      const fillWidth = (maxX - minX + 1) / 512;
      const fillHeight = (maxY - minY + 1) / 512;
      assert.ok(Math.max(fillWidth, fillHeight) >= 0.72,
        item.label + ' should fill the frame: ' + fillWidth.toFixed(2) + ' x ' + fillHeight.toFixed(2));
      assert.ok(minX > 4 && maxX < 507 && minY > 4 && maxY < 507,
        item.label + ' should stay inside the frame: ' + [minX, maxX, minY, maxY].join(','));
    });
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('plush renders felt pads, textured volume, fuzzy halo and contrast on dark and light backgrounds', { skip: chrome ? false : 'Chrome not installed' }, () => {
  const cases = [
    {
      label: 'plush-cloud-dark',
      kind: 'plush-auto',
      settings: {
        ...defaults, texture: 'plush', shape: 'cloud', faceStyle: 'bean', color: '#F06BA6',
        eyeColor: 'auto', mouthColor: 'auto', background: 'noite', state: 'idle'
      },
      background: [11, 13, 16]
    },
    {
      label: 'plush-ghost-light',
      kind: 'plush-light',
      settings: {
        ...defaults, texture: 'plush', shape: 'ghost', faceStyle: 'cheeky', color: '#57BFAD',
        eyeColor: 'auto', mouthColor: 'auto', background: 'nevoa', state: 'idle'
      },
      background: [238, 243, 249]
    },
    {
      label: 'plush-cube-darkbody',
      kind: 'plush-darkbody',
      settings: {
        ...defaults, texture: 'plush', shape: 'cube', faceStyle: 'bean', color: '#0B1524',
        eyeColor: 'auto', mouthColor: 'auto', background: 'areia', state: 'idle'
      },
      background: [243, 233, 216]
    },
    {
      label: 'plush-ball-limebody',
      kind: 'plush-limebody',
      settings: {
        ...defaults, texture: 'plush', shape: 'ball', faceStyle: 'classic', color: '#B9E937',
        eyeColor: 'auto', mouthColor: 'auto', background: 'nevoa', state: 'idle'
      },
      background: [238, 243, 249]
    },
    {
      label: 'plush-star-custom',
      kind: 'plush-custom',
      settings: {
        ...defaults, texture: 'plush', shape: 'star', faceStyle: 'classic', color: '#E77C99',
        eyeColor: '#FF0000', mouthColor: '#00FF00', background: 'noite', state: 'idle'
      },
      background: [11, 13, 16]
    },
    {
      label: 'plush-heart-cheeky-light',
      kind: 'plush-heart',
      settings: {
        ...defaults, texture: 'plush', shape: 'heart', faceStyle: 'cheeky', color: '#E77C99',
        eyeColor: 'auto', mouthColor: 'auto', background: 'nevoa', state: 'idle'
      },
      background: [238, 243, 249]
    }
  ];
  const columns = 3;
  const temp = mkdtempSync(join(tmpdir(), 'bot-blobs-visual-plush-'));
  try {
    const png = renderSheet(chrome, temp, 'plush-sheet', cases, columns);
    const rows = Math.ceil(cases.length / columns);
    assert.equal(png.width, columns * 512);
    assert.equal(png.height, rows * 512);
    const near = (color, expected, tolerance = 14) =>
      color.slice(0, 3).every((channel, index) => Math.abs(channel - expected[index]) <= tolerance);
    const lum = color => 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2];
    const cream = color => color[0] > 230 && color[1] > 225 && color[2] > 210 && color[0] - color[2] < 35;
    const darkInk = color => color[0] < 90 && color[1] < 90 && color[2] < 110;

    cases.forEach((item, index) => {
      const x = (index % columns) * 512;
      const y = Math.floor(index / columns) * 512;
      const px = (rx, ry) => png.pixel(x + rx, y + ry);
      assert.ok(near(px(8, 8), item.background, 4), item.label + ' background: ' + px(8, 8));
      const body = px(256, 247);
      assert.ok(!near(body, item.background, 12), item.label + ' body should differ from the background');
      assert.equal(body[3], 255);

      // Soft volume: lit upper-left must stay clearly brighter than the deeper base.
      let topSum = 0, topCount = 0, bottomSum = 0, bottomCount = 0;
      for (let sy = 105; sy < 175; sy++) {
        for (let sx = 120; sx < 392; sx += 2) {
          const c = px(sx, sy);
          if (near(c, item.background, 22) || lum(c) < 25) continue;
          topSum += lum(c); topCount++;
        }
      }
      for (let sy = 300; sy < 380; sy++) {
        for (let sx = 120; sx < 392; sx += 2) {
          const c = px(sx, sy);
          if (near(c, item.background, 22) || lum(c) < 25) continue;
          bottomSum += lum(c); bottomCount++;
        }
      }
      assert.ok(topCount > 800 && bottomCount > 500, item.label + ' should fill the sampled bands');
      const topAvg = topSum / topCount;
      const bottomAvg = bottomSum / bottomCount;
      assert.ok(topAvg > bottomAvg + 6, item.label + ' plush volume top/base: ' + topAvg.toFixed(1) + ' vs ' + bottomAvg.toFixed(1));

      if (item.kind === 'plush-auto') {
        assert.ok(cream(px(197, 235)), item.label + ' auto eye pad should be cream: ' + px(197, 235));
        assert.ok(cream(px(311, 235)), item.label + ' second auto eye pad should be cream: ' + px(311, 235));
        // Fur + felt nap make the body textured, not a flat vector fill.
        const stats = (rx0, ry0, rx1, ry1) => {
          const channels = [[], [], []];
          for (let sy = ry0; sy < ry1; sy++) {
            for (let sx = rx0; sx < rx1; sx++) {
              const c = px(sx, sy);
              for (let ch = 0; ch < 3; ch++) channels[ch].push(c[ch]);
            }
          }
          return channels.map(values => {
            const mean = values.reduce((a, b) => a + b, 0) / values.length;
            const variance = values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length;
            return Math.sqrt(variance);
          });
        };
        const texture = stats(200, 110, 300, 170);
        assert.ok(Math.max(...texture) > 4, item.label + ' body should show fine fur texture: ' + texture.map(v => v.toFixed(1)));
        // Fuzzy halo: pixels 2 px and 5 px outside the silhouette still carry soft body colour.
        let d2 = 0, d5 = 0, samples = 0;
        for (let sy = 110; sy < 260; sy++) {
          let edgeX = -1;
          for (let sx = 0; sx < 420; sx++) {
            const c = px(sx, sy);
            if (Math.max(...c.slice(0, 3).map((v, i) => Math.abs(v - item.background[i]))) > 60) { edgeX = sx; break; }
          }
          if (edgeX < 0) continue;
          const diffAt = xx => {
            const c = px(xx, sy);
            return Math.max(...c.slice(0, 3).map((v, i) => Math.abs(v - item.background[i])));
          };
          if (edgeX - 2 >= 0) { d2 += diffAt(edgeX - 2); d5 += diffAt(edgeX - 5); samples++; }
        }
        assert.ok(samples > 100, item.label + ' silhouette rows sampled');
        assert.ok(d2 / samples > 12, item.label + ' halo fringe near edge: ' + (d2 / samples).toFixed(1));
        assert.ok(d5 / samples > 3, item.label + ' halo fringe extends softly: ' + (d5 / samples).toFixed(1));
      }
      if (item.kind === 'plush-light') {
        assert.ok(cream(px(197, 191)), item.label + ' cream felt eye on light bg: ' + px(197, 191));
        // Cheeky blush is a clean warm rosy tone, not a grey-purple smudge over teal.
        const blush = px(167, 238);
        const tealBody = px(256, 260);
        assert.ok(blush[0] > tealBody[0] + 60 && blush[0] > blush[1] + 20 && blush[2] > 140,
          item.label + ' cheeky blush should be clean rosy on teal: ' + blush);
        // No dark outline around the silhouette on a light backdrop: the edge ring stays light and coloured.
        let edgeX = -1;
        for (let sx = 0; sx < 256; sx++) {
          const c = px(sx, 260);
          if (Math.max(...c.slice(0, 3).map((v, i) => Math.abs(v - item.background[i]))) > 24) { edgeX = sx; break; }
        }
        assert.ok(edgeX >= 0 && edgeX < 200, item.label + ' silhouette edge found: ' + edgeX);
        const edge = px(edgeX + 2, 260);
        assert.ok(lum(edge) > 90 && edge[1] > 120, item.label + ' soft silhouette on light bg (no dark outline): ' + edge);
      }
      if (item.kind === 'plush-darkbody') {
        assert.ok(cream(px(197, 235)), item.label + ' dark plush body uses cream felt pads: ' + px(197, 235));
        assert.ok(lum(px(256, 300)) < 90, item.label + ' dark plush body stays dark');
      }
      if (item.kind === 'plush-limebody') {
        assert.ok(darkInk(px(197, 235)), item.label + ' very light plush body uses ink felt pads: ' + px(197, 235));
        assert.ok(px(256, 247)[1] > 180, item.label + ' lime body stays bright');
      }
      if (item.kind === 'plush-custom') {
        assert.ok(px(197, 235)[0] > 180 && px(197, 235)[1] < 90, 'custom felt pad colour');
        assert.ok(px(256, 314)[1] > 150 && px(256, 314)[0] < 120, 'custom stitched mouth colour');
      }
      if (item.kind === 'plush-heart') {
        assert.ok(cream(px(197, 235)), item.label + ' cheeky heart cream pads: ' + px(197, 235));
        assert.ok(cream(px(197, 168)), item.label + ' cheeky stitched brow is cream: ' + px(197, 168));
      }

      // Full framing like other Orca mascots, keeping halo fuzz inside the frame.
      let minX = 512, maxX = -1, minY = 512, maxY = -1;
      for (let py = 0; py < 512; py++) {
        for (let pxi = 0; pxi < 512; pxi++) {
          const color = px(pxi, py);
          if (!near(color, item.background, 18)) {
            if (pxi < minX) minX = pxi;
            if (pxi > maxX) maxX = pxi;
            if (py < minY) minY = py;
            if (py > maxY) maxY = py;
          }
        }
      }
      const fillWidth = (maxX - minX + 1) / 512;
      const fillHeight = (maxY - minY + 1) / 512;
      assert.ok(Math.max(fillWidth, fillHeight) >= 0.72, item.label + ' should fill the frame: ' + fillWidth.toFixed(2) + ' x ' + fillHeight.toFixed(2));
      assert.ok(minX > 4 && maxX < 508 && minY > 4 && maxY < 508,
        item.label + ' should stay inside the frame: ' + [minX, maxX, minY, maxY].join(','));
    });
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('plush exports at 1024 px with felt eyes, volume and full framing', { skip: chrome ? false : 'Chrome not installed' }, () => {
  const temp = mkdtempSync(join(tmpdir(), 'bot-blobs-visual-plush-1024-'));
  try {
    const settings = {
      ...defaults, texture: 'plush', shape: 'cloud', faceStyle: 'bean', color: '#F06BA6',
      eyeColor: 'auto', mouthColor: 'auto', background: 'noite', size: 1024
    };
    const svg = composeSvg(settings, { t: 0 });
    assert.ok(Buffer.byteLength(svg) < 400 * 1024, 'plush cloud export should stay compact: ' + Buffer.byteLength(svg));
    assert.ok(svg.includes('width="1024" height="1024"'));
    const html = '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#000}' +
      'img{display:block;width:1024px;height:1024px}</style>' +
      '<img width="1024" height="1024" src="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '" alt="">';
    const htmlPath = join(temp, 'export.html');
    const pngPath = join(temp, 'export.png');
    writeFileSync(htmlPath, html);
    execFileSync(chrome, [
      '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
      '--force-device-scale-factor=1', '--window-size=1024,1024',
      '--screenshot=' + pngPath, 'file://' + htmlPath
    ], { timeout: 60000, stdio: 'pipe' });
    const png = decodePng(readFileSync(pngPath));
    assert.equal(png.width, 1024);
    assert.equal(png.height, 1024);
    const bg = png.pixel(12, 12);
    assert.ok(Math.abs(bg[0] - 11) <= 4 && Math.abs(bg[1] - 13) <= 4 && Math.abs(bg[2] - 16) <= 4);
    const eye = png.pixel(394, 470);
    assert.ok(eye[0] > 230 && eye[1] > 225 && eye[2] > 210 && eye[0] - eye[2] < 35, '1024 cream felt eye: ' + eye);
    assert.equal(eye[3], 255);
    const top = png.pixel(300, 280);
    const bottom = png.pixel(690, 720);
    const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    assert.ok(lum(top) > lum(bottom) + 6, '1024 plush keeps volume: ' + lum(top).toFixed(1) + ' vs ' + lum(bottom).toFixed(1));
    let minX = 1024, maxX = -1, minY = 1024, maxY = -1;
    for (let y = 0; y < 1024; y += 2) {
      for (let x = 0; x < 1024; x += 2) {
        const c = png.pixel(x, y);
        if (Math.abs(c[0] - 11) > 18 || Math.abs(c[1] - 13) > 18 || Math.abs(c[2] - 16) > 18) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    assert.ok(Math.max((maxX - minX) / 1024, (maxY - minY) / 1024) >= 0.72, '1024 plush fills the frame');
    assert.ok(minX > 8 && maxX < 1016 && minY > 8 && maxY < 1016, '1024 plush stays inside the frame');
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('soft exports at 1024 px with volume, eyes and full framing', { skip: chrome ? false : 'Chrome not installed' }, () => {
  const temp = mkdtempSync(join(tmpdir(), 'bot-blobs-visual-1024-'));
  try {
    const svg = composeSvg({ ...defaults, size: 1024 }, { t: 0 });
    const html = '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#000}' +
      'img{display:block;width:1024px;height:1024px}</style>' +
      '<img width="1024" height="1024" src="data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '" alt="">';
    const htmlPath = join(temp, 'export.html');
    const pngPath = join(temp, 'export.png');
    writeFileSync(htmlPath, html);
    execFileSync(chrome, [
      '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
      '--force-device-scale-factor=1', '--window-size=1024,1024',
      '--screenshot=' + pngPath, 'file://' + htmlPath
    ], { timeout: 60000, stdio: 'pipe' });
    const png = decodePng(readFileSync(pngPath));
    assert.equal(png.width, 1024);
    assert.equal(png.height, 1024);
    const bg = png.pixel(12, 12);
    assert.ok(Math.abs(bg[0] - 11) <= 4 && Math.abs(bg[1] - 13) <= 4 && Math.abs(bg[2] - 16) <= 4);
    const eye = png.pixel(394, 470);
    assert.ok(eye[0] < 90 && eye[1] < 90 && eye[2] < 110, '1024 eye should be dark: ' + eye);
    assert.equal(eye[3], 255);
    const top = png.pixel(300, 280);
    const bottom = png.pixel(690, 720);
    const lum = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
    assert.ok(lum(top) > lum(bottom) + 6, '1024 render keeps volume: ' + lum(top).toFixed(1) + ' vs ' + lum(bottom).toFixed(1));
    let minX = 1024, maxX = -1, minY = 1024, maxY = -1;
    for (let y = 0; y < 1024; y += 2) {
      for (let x = 0; x < 1024; x += 2) {
        const c = png.pixel(x, y);
        if (Math.abs(c[0] - 11) > 18 || Math.abs(c[1] - 13) > 18 || Math.abs(c[2] - 16) > 18) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    assert.ok(Math.max((maxX - minX) / 1024, (maxY - minY) / 1024) >= 0.72, '1024 render fills the frame');
    assert.ok(minX > 8 && maxX < 1015 && minY > 8 && maxY < 1015, '1024 render stays inside the frame');
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('renders all 16 shapes in every texture with faces, fill and framing', { skip: chrome ? false : 'Chrome not installed' }, () => {
  const cell = 144;
  const shapeIds = Object.keys(shapes);
  const textureIds = Object.keys(textures);
  const palette = ['#60CC8B', '#F06BA6', '#F29B47', '#8D68F4', '#57BFAD', '#EE7648', '#2F8BFF', '#B9E937', '#19C2FF', '#FF4F9D', '#20C97A', '#7C5CFF', '#60CC8B', '#F29B47', '#57BFAD', '#EE7648'];
  const cases = [];
  for (const texture of textureIds) {
    for (let i = 0; i < shapeIds.length; i++) {
      const shape = shapeIds[i];
      cases.push({
        label: texture + ' · ' + shape,
        settings: {
          ...defaults, shape, texture, faceStyle: 'classic', color: palette[i],
          eyeColor: '#FF0000', mouthColor: '#00FF00', background: 'noite', state: 'idle'
        }
      });
    }
  }
  const columns = shapeIds.length;
  const temp = mkdtempSync(join(tmpdir(), 'bot-blobs-visual-shapes-'));
  try {
    const png = renderSheet(chrome, temp, 'all-shapes', cases, columns, { cell });
    const rows = textureIds.length;
    assert.equal(png.width, columns * cell);
    assert.equal(png.height, rows * cell);
    const bg = [11, 13, 16];
    const near = (color, expected, tolerance = 14) =>
      color.slice(0, 3).every((channel, index) => Math.abs(channel - expected[index]) <= tolerance);
    cases.forEach((item, index) => {
      const x0 = (index % columns) * cell;
      const y0 = Math.floor(index / columns) * cell;
      const px = (rx, ry) => png.pixel(x0 + rx, y0 + ry);
      assert.ok(near(px(3, 3), bg, 8), item.label + ' background corner: ' + px(3, 3));
      assert.equal(px(3, 3)[3], 255);
      let minX = cell, maxX = -1, minY = cell, maxY = -1;
      let hasRed = false, hasGreen = false;
      for (let py = 0; py < cell; py++) {
        for (let pxi = 0; pxi < cell; pxi++) {
          const c = px(pxi, py);
          const diff = Math.max(Math.abs(c[0] - bg[0]), Math.abs(c[1] - bg[1]), Math.abs(c[2] - bg[2]));
          if (diff > 22) {
            if (pxi < minX) minX = pxi;
            if (pxi > maxX) maxX = pxi;
            if (py < minY) minY = py;
            if (py > maxY) maxY = py;
          }
          if (c[0] > 140 && c[0] > c[1] + 45 && c[0] > c[2] + 45) hasRed = true;
          if (c[1] > 110 && c[1] > c[0] + 40 && c[1] > c[2] + 20) hasGreen = true;
        }
      }
      assert.ok(hasRed, item.label + ' should render custom red eyes');
      assert.ok(hasGreen, item.label + ' should render custom green mouth/face');
      assert.ok(maxX >= 0, item.label + ' should draw a body');
      const fillW = (maxX - minX + 1) / cell;
      const fillH = (maxY - minY + 1) / cell;
      assert.ok(Math.max(fillW, fillH) >= 0.72,
        item.label + ' should fill the frame: ' + fillW.toFixed(2) + ' x ' + fillH.toFixed(2));
      assert.ok(minX > 0 && maxX < cell - 1 && minY > 0 && maxY < cell - 1,
        item.label + ' should stay inside the frame: ' + [minX, maxX, minY, maxY].join(','));
    });
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('renders material signatures for gloss, glass, clay and flat on dark and light backgrounds', { skip: chrome ? false : 'Chrome not installed' }, () => {
  const cases = [
    {
      label: 'gloss-dark', kind: 'gloss-dark', bg: [11, 13, 16],
      settings: { ...defaults, texture: 'gloss', shape: 'cube', faceStyle: 'pixel', color: '#2F8BFF', background: 'noite' }
    },
    {
      label: 'gloss-light', kind: 'gloss-light', bg: [238, 243, 249],
      settings: { ...defaults, texture: 'gloss', shape: 'cube', faceStyle: 'pixel', color: '#2F8BFF', background: 'nevoa' }
    },
    {
      label: 'glass-dark', kind: 'glass-dark', bg: [11, 13, 16],
      settings: { ...defaults, texture: 'glass', shape: 'ball', faceStyle: 'classic', color: '#19C2FF', background: 'noite' }
    },
    {
      label: 'glass-light', kind: 'glass-light', bg: [238, 243, 249],
      settings: { ...defaults, texture: 'glass', shape: 'ball', faceStyle: 'classic', color: '#19C2FF', background: 'nevoa' }
    },
    {
      label: 'clay-dark', kind: 'clay-dark', bg: [11, 13, 16],
      settings: { ...defaults, texture: 'clay', shape: 'egg', faceStyle: 'cheeky', color: '#20C97A', background: 'noite' }
    },
    {
      label: 'clay-light', kind: 'clay-light', bg: [238, 243, 249],
      settings: { ...defaults, texture: 'clay', shape: 'egg', faceStyle: 'cheeky', color: '#20C97A', background: 'nevoa' }
    },
    {
      label: 'flat-dark', kind: 'flat-dark', bg: [11, 13, 16],
      settings: { ...defaults, texture: 'flat', shape: 'heart', faceStyle: 'round', color: '#EE7648', background: 'noite' }
    },
    {
      label: 'flat-light', kind: 'flat-light', bg: [238, 243, 249],
      settings: { ...defaults, texture: 'flat', shape: 'heart', faceStyle: 'round', color: '#EE7648', background: 'nevoa' }
    }
  ];
  const columns = 4;
  const temp = mkdtempSync(join(tmpdir(), 'bot-blobs-visual-materials-'));
  try {
    const png = renderSheet(chrome, temp, 'materials', cases, columns);
    assert.equal(png.width, columns * 512);
    assert.equal(png.height, 2 * 512);
    const near = (color, expected, tolerance = 14) =>
      color.slice(0, 3).every((channel, index) => Math.abs(channel - expected[index]) <= tolerance);
    const lum = color => 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2];
    const darkInk = color => color[0] < 95 && color[1] < 95 && color[2] < 115;
    const cream = color => color[0] > 185 && color[1] > 175 && color[2] > 150 && color[0] - color[2] < 55;
    const samples = {};
    cases.forEach((item, index) => {
      const x = (index % columns) * 512;
      const y = Math.floor(index / columns) * 512;
      const px = (rx, ry) => png.pixel(x + rx, y + ry);
      assert.ok(near(px(8, 8), item.bg, 6), item.label + ' background corner: ' + px(8, 8));
      const body = px(256, 247);
      assert.equal(body[3], 255);
      assert.ok(!near(body, item.bg, 12), item.label + ' body should differ from background: ' + body);
      const eyeL = px(197, 235);
      const eyeR = px(311, 235);
      assert.equal(eyeL[3], 255);
      if (item.kind.startsWith('gloss')) {
        assert.ok(eyeL[0] > 195 && eyeL[1] > 205 && eyeL[2] > 210, item.label + ' auto gloss eye is icy white: ' + eyeL);
        assert.ok(eyeR[0] > 195 && eyeR[1] > 205 && eyeR[2] > 210, item.label + ' second gloss eye is icy white: ' + eyeR);
        const lower = px(256, 340);
        assert.ok(lower[2] > lower[0] + 70 && lower[2] > lower[1] + 30,
          item.label + ' keeps saturated blue body, not washed white: ' + lower);
      } else if (item.kind.startsWith('glass')) {
        assert.ok(darkInk(eyeL) && darkInk(eyeR), item.label + ' auto glass face uses navy ink: ' + eyeL + ' / ' + eyeR);
      } else if (item.kind.startsWith('clay')) {
        assert.ok(cream(eyeL) && cream(eyeR), item.label + ' auto clay eyes are pressed cream pads: ' + eyeL + ' / ' + eyeR);
      } else if (item.kind.startsWith('flat')) {
        assert.ok(darkInk(eyeL) && darkInk(eyeR), item.label + ' auto flat face uses ink: ' + eyeL + ' / ' + eyeR);
      }
      samples[item.kind] = { body, px, bg: item.bg };
    });

    // Gloss: crisp curved highlight and rim in the upper-left, no white blowout.
    {
      const { px, bg } = samples['gloss-dark'];
      let white = 0;
      for (let sy = 60; sy < 185; sy++) {
        for (let sx = 95; sx < 300; sx++) {
          const c = px(sx, sy);
          if (!near(c, bg, 12) && c[0] > 225 && c[1] > 225 && c[2] > 225) white++;
        }
      }
      assert.ok(white > 60, 'gloss-dark should show a bright curved highlight: ' + white);
    }

    // Glass: see-through body reacts to the backdrop; highlights and caustic are visible.
    const glassDark = samples['glass-dark'];
    const glassLight = samples['glass-light'];
    const glassDiff = Math.abs(glassDark.body[0] - glassLight.body[0]) +
      Math.abs(glassDark.body[1] - glassLight.body[1]) + Math.abs(glassDark.body[2] - glassLight.body[2]);
    assert.ok(glassDiff > 35, 'glass body should be influenced by the background: diff ' + glassDiff);
    assert.ok(glassDark.body[2] > glassDark.body[0] + 20 || glassDark.body[1] > glassDark.body[0] + 15,
      'glass dark body keeps its cyan tint: ' + glassDark.body);
    let glassWhite = 0;
    for (let sy = 55; sy < 215; sy++) {
      for (let sx = 80; sx < 305; sx++) {
        const c = glassDark.px(sx, sy);
        if (c[0] > 215 && c[1] > 218 && c[2] > 222) glassWhite++;
      }
    }
    assert.ok(glassWhite > 60, 'glass should show specular streaks/dots: ' + glassWhite);
    let glassMaxLum = 0;
    for (let sy = 320; sy < 440; sy++) {
      for (let sx = 280; sx < 430; sx++) {
        const l = lum(glassDark.px(sx, sy));
        if (l > glassMaxLum) glassMaxLum = l;
      }
    }
    assert.ok(glassMaxLum > lum(glassDark.body) + 25,
      'glass should concentrate a caustic near the lower right: ' + glassMaxLum.toFixed(1) + ' vs ' + lum(glassDark.body).toFixed(1));
    assert.ok(near(glassLight.px(8, 8), [238, 243, 249], 6));

    // Clay: matte grain, pressed cream pads, rosy blush and no hard white specular.
    for (const kind of ['clay-dark', 'clay-light']) {
      const { px } = samples[kind];
      const blush = px(167, 282);
      assert.ok(blush[0] > 150 && blush[0] > blush[1] + 25 && blush[2] > 80,
        kind + ' cheeky blush should read rosy, not grey: ' + blush);
      let sum = 0, sum2 = 0, count = 0, white = 0;
      for (let sy = 320; sy < 395; sy++) {
        for (let sx = 215; sx < 295; sx++) {
          const c = px(sx, sy);
          const v = lum(c);
          sum += v;
          sum2 += v * v;
          count++;
          if (c[0] > 232 && c[1] > 232 && c[2] > 228) white++;
        }
      }
      const mean = sum / count;
      const std = Math.sqrt(Math.max(0, sum2 / count - mean * mean));
      assert.ok(std > 0.55, kind + ' clay body should keep fine matte grain: ' + std.toFixed(2));
      assert.ok(std < 20, kind + ' clay grain should stay subtle: ' + std.toFixed(2));
      assert.ok(white < 12, kind + ' clay should not have hard white speculars: ' + white);
    }

    // Flat: near-solid body, tiny matte gradient, no white highlight or halo, crisp contour.
    for (const kind of ['flat-dark', 'flat-light']) {
      const { px, body, bg } = samples[kind];
      const base = [238, 118, 72];
      assert.ok(body.slice(0, 3).every((channel, i) => Math.abs(channel - base[i]) <= 40),
        kind + ' flat body stays near solid base colour: ' + body);
      let topSum = 0, topCount = 0, bottomSum = 0, bottomCount = 0;
      for (let sy = 100; sy < 180; sy++) {
        for (let sx = 215; sx < 297; sx++) {
          topSum += lum(px(sx, sy));
          topCount++;
        }
      }
      for (let sy = 330; sy < 390; sy++) {
        for (let sx = 220; sx < 292; sx++) {
          bottomSum += lum(px(sx, sy));
          bottomCount++;
        }
      }
      const delta = (topSum / topCount) - (bottomSum / bottomCount);
      assert.ok(delta > 0.2 && delta < 20, kind + ' flat keeps only a subtle matte gradient: ' + delta.toFixed(2));
      let white = 0;
      for (let sy = 60; sy < 185; sy++) {
        for (let sx = 90; sx < 260; sx++) {
          const c = px(sx, sy);
          if (!near(c, bg, 12) && c[0] > 232 && c[1] > 232 && c[2] > 232) white++;
        }
      }
      assert.ok(white <= 4, kind + ' flat should not show a bright gloss highlight: ' + white);
      let edgeX = -1;
      for (let sx = 0; sx < 256; sx++) {
        const c = px(sx, 182);
        if (Math.max(...c.slice(0, 3).map((v, i) => Math.abs(v - samples[kind].px(8, 8)[i]))) > 40) { edgeX = sx; break; }
      }
      assert.ok(edgeX > 20 && edgeX < 100, kind + ' flat silhouette edge found: ' + edgeX);
      assert.ok(near(px(edgeX - 6, 182), samples[kind].px(8, 8), 12),
        kind + ' flat silhouette has no coloured halo: ' + px(edgeX - 6, 182));
    }
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('renders transparent backgrounds, circle frames and custom colours across textures', { skip: chrome ? false : 'Chrome not installed' }, () => {
  const near = (color, expected, tolerance = 14) =>
    color.slice(0, 3).every((channel, index) => Math.abs(channel - expected[index]) <= tolerance);
  const darkInk = color => color[0] < 95 && color[1] < 95 && color[2] < 115;
  const textureList = Object.keys(textures);
  const cell = 256;
  const temp = mkdtempSync(join(tmpdir(), 'bot-blobs-visual-special-'));
  try {
    // Transparent background: opaque materials keep full alpha, glass stays translucent.
    const transparentCases = textureList.map(texture => {
      const color = { soft: '#60CC8B', gloss: '#2F8BFF', plush: '#F06BA6', glass: '#19C2FF', flat: '#EE7648', clay: '#20C97A' }[texture];
      return {
        label: texture,
        settings: {
          ...defaults, texture, shape: 'ball', faceStyle: 'classic', color, background: 'transparent', state: 'idle'
        }
      };
    });
    const transparent = renderSheet(chrome, temp, 'transparent', transparentCases, textureList.length, { cell, transparent: true });
    assert.equal(transparent.width, textureList.length * cell);
    assert.equal(transparent.height, cell);
    transparentCases.forEach((item, index) => {
      const x = index * cell;
      const px = (rx, ry) => transparent.pixel(x + rx, ry);
      assert.equal(px(3, 3)[3], 0, item.label + ' transparent corner alpha should be 0: ' + px(3, 3));
      const body = px(128, 124);
      if (item.label === 'glass') {
        assert.ok(body[3] > 35 && body[3] < 245, 'glass body should be translucent on transparent background: ' + body);
        const eye = px(99, 118);
        assert.ok(eye[3] > 245 && darkInk(eye), 'glass ink face should stay opaque and readable: ' + eye);
      } else {
        assert.equal(body[3], 255, item.label + ' body should stay opaque: ' + body);
        assert.ok(body[0] + body[1] + body[2] > 0, item.label + ' body should paint pixels');
      }
      let opaqueCount = 0;
      for (let sy = 0; sy < cell; sy += 2) {
        for (let sx = 0; sx < cell; sx += 2) if (px(sx, sy)[3] > 128) opaqueCount++;
      }
      assert.ok(opaqueCount > (cell * cell) / 4 * 0.2, item.label + ' should draw a substantial avatar');
    });

    // Circle frame: corners are transparent, background fills inside the clip, body stays framed.
    const circleCases = textureList.map(texture => ({
      label: texture,
      settings: {
        ...defaults, texture, shape: 'ball', faceStyle: 'classic', color: '#8D68F4',
        background: 'noite', frame: 'circle', state: 'idle'
      }
    }));
    const circle = renderSheet(chrome, temp, 'circle', circleCases, textureList.length, { cell, transparent: true });
    circleCases.forEach((item, index) => {
      const x = index * cell;
      const px = (rx, ry) => circle.pixel(x + rx, ry);
      assert.equal(px(2, 2)[3], 0, item.label + ' circle corner should be transparent: ' + px(2, 2));
      assert.equal(px(cell - 3, cell - 3)[3], 0, item.label + ' opposite corner should be transparent');
      const insideBg = px(128, 5);
      assert.equal(insideBg[3], 255, item.label + ' circle frame should keep the background inside the clip');
      assert.ok(near(insideBg, [11, 13, 16], 6), item.label + ' circle background colour: ' + insideBg);
      const body = px(128, 124);
      assert.equal(body[3], 255, item.label + ' circle body should be opaque');
      assert.ok(!near(body, [11, 13, 16], 12), item.label + ' circle body should differ from background');
    });

    // Custom background colours and custom face colours.
    const customCases = [
      {
        label: 'gloss-custom',
        kind: 'redgreen',
        bg: [18, 52, 86],
        settings: {
          ...defaults, texture: 'gloss', shape: 'cube', faceStyle: 'classic', color: '#2F8BFF',
          background: 'custom', custom: '#123456', eyeColor: '#FF0000', mouthColor: '#00FF00', state: 'idle'
        }
      },
      {
        label: 'glass-custom',
        kind: 'glass',
        bg: [244, 211, 94],
        settings: {
          ...defaults, texture: 'glass', shape: 'ball', faceStyle: 'classic', color: '#19C2FF',
          background: 'custom', custom: '#F4D35E', state: 'idle'
        }
      },
      {
        label: 'clay-custom',
        kind: 'redgreen',
        bg: [34, 51, 68],
        settings: {
          ...defaults, texture: 'clay', shape: 'egg', faceStyle: 'classic', color: '#20C97A',
          background: 'custom', custom: '#223344', eyeColor: '#FF0000', mouthColor: '#00FF00', state: 'idle'
        }
      },
      {
        label: 'flat-custom',
        kind: 'flat',
        bg: [232, 225, 250],
        settings: {
          ...defaults, texture: 'flat', shape: 'heart', faceStyle: 'classic', color: '#EE7648',
          background: 'custom', custom: '#E8E1FA', state: 'idle'
        }
      }
    ];
    const custom = renderSheet(chrome, temp, 'custom', customCases, customCases.length, { cell });
    customCases.forEach((item, index) => {
      const x = index * cell;
      const px = (rx, ry) => custom.pixel(x + rx, ry);
      assert.equal(px(4, 4)[3], 255, item.label + ' custom background should be opaque');
      assert.ok(near(px(4, 4), item.bg, 4), item.label + ' custom background colour: ' + px(4, 4));
      const body = px(128, 124);
      assert.ok(!near(body, item.bg, 12), item.label + ' body should differ from custom background: ' + body);
      if (item.kind === 'redgreen') {
        let red = false, green = false;
        for (let sy = 0; sy < cell; sy++) {
          for (let sx = 0; sx < cell; sx++) {
            const c = px(sx, sy);
            if (c[0] > 150 && c[0] > c[1] + 45 && c[0] > c[2] + 45) red = true;
            if (c[1] > 115 && c[1] > c[0] + 40 && c[1] > c[2] + 20) green = true;
          }
        }
        assert.ok(red && green, item.label + ' should render custom red/green face');
      } else if (item.kind === 'glass') {
        assert.ok(darkInk(px(99, 118)), item.label + ' glass auto ink face on custom background: ' + px(99, 118));
      }
    });
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});

test('exports every texture at 1024 px with framing and readable faces', { skip: chrome ? false : 'Chrome not installed' }, () => {
  const cases = [
    {
      label: 'soft', settings: {
        ...defaults, texture: 'soft', shape: 'ball', faceStyle: 'bean', color: '#60CC8B', background: 'noite', size: 1024, state: 'idle'
      }
    },
    {
      label: 'gloss', settings: {
        ...defaults, texture: 'gloss', shape: 'cube', faceStyle: 'pixel', color: '#2F8BFF', background: 'noite', size: 1024, state: 'idle'
      }
    },
    {
      label: 'glass', settings: {
        ...defaults, texture: 'glass', shape: 'star', faceStyle: 'classic', color: '#19C2FF', background: 'noite', size: 1024, state: 'idle'
      }
    },
    {
      label: 'flat', settings: {
        ...defaults, texture: 'flat', shape: 'heart', faceStyle: 'round', color: '#EE7648', background: 'noite', size: 1024, state: 'idle'
      }
    },
    {
      label: 'clay', settings: {
        ...defaults, texture: 'clay', shape: 'egg', faceStyle: 'cheeky', color: '#20C97A', background: 'noite', size: 1024, state: 'idle'
      }
    },
    {
      label: 'plush', settings: {
        ...defaults, texture: 'plush', shape: 'cloud', faceStyle: 'bean', color: '#F06BA6', background: 'noite', size: 1024, state: 'idle'
      }
    }
  ];
  const columns = 3;
  const cell = 1024;
  const temp = mkdtempSync(join(tmpdir(), 'bot-blobs-visual-1024-all-'));
  try {
    const png = renderSheet(chrome, temp, 'all-1024', cases, columns, { cell });
    assert.equal(png.width, 3 * cell);
    assert.equal(png.height, 2 * cell);
    const near = (color, expected, tolerance = 14) =>
      color.slice(0, 3).every((channel, index) => Math.abs(channel - expected[index]) <= tolerance);
    const lum = color => 0.2126 * color[0] + 0.7152 * color[1] + 0.0722 * color[2];
    cases.forEach((item, index) => {
      const x = (index % columns) * cell;
      const y = Math.floor(index / columns) * cell;
      const px = (rx, ry) => png.pixel(x + rx, y + ry);
      assert.ok(near(px(16, 16), [11, 13, 16], 4), item.label + ' 1024 background: ' + px(16, 16));
      assert.equal(px(16, 16)[3], 255);
      const body = px(512, 470);
      assert.ok(!near(body, [11, 13, 16], 12), item.label + ' 1024 body should differ from background');
      const eyeL = px(394, 470);
      const eyeR = px(630, 470);
      const cream = color => color[0] > 185 && color[1] > 175 && color[2] > 150 && color[0] - color[2] < 55;
      const darkInk = color => color[0] < 95 && color[1] < 95 && color[2] < 115;
      if (item.label === 'gloss') {
        assert.ok(eyeL[0] > 195 && eyeL[1] > 205 && eyeL[2] > 210, 'gloss 1024 eye is ice white: ' + eyeL);
        assert.ok(eyeR[0] > 195 && eyeR[1] > 205 && eyeR[2] > 210, 'gloss 1024 second eye is ice white: ' + eyeR);
      } else if (item.label === 'clay' || item.label === 'plush') {
        assert.ok(cream(eyeL) && cream(eyeR), item.label + ' 1024 auto face is cream: ' + eyeL + ' / ' + eyeR);
      } else {
        assert.ok(darkInk(eyeL) && darkInk(eyeR), item.label + ' 1024 auto face is dark ink: ' + eyeL + ' / ' + eyeR);
        assert.ok(lum(px(512, 780)) > 20 || item.label === 'glass', item.label + ' 1024 body keeps material pixels');
      }
      let minX = cell, maxX = -1, minY = cell, maxY = -1;
      for (let py = 0; py < cell; py += 2) {
        for (let pxi = 0; pxi < cell; pxi += 2) {
          const c = px(pxi, py);
          if (Math.abs(c[0] - 11) > 18 || Math.abs(c[1] - 13) > 18 || Math.abs(c[2] - 16) > 18) {
            if (pxi < minX) minX = pxi;
            if (pxi > maxX) maxX = pxi;
            if (py < minY) minY = py;
            if (py > maxY) maxY = py;
          }
        }
      }
      const fillW = (maxX - minX) / cell;
      const fillH = (maxY - minY) / cell;
      assert.ok(Math.max(fillW, fillH) >= 0.72, item.label + ' 1024 fills the frame: ' + fillW.toFixed(2) + ' x ' + fillH.toFixed(2));
      assert.ok(minX > 8 && maxX < cell - 8 && minY > 8 && maxY < cell - 8,
        item.label + ' 1024 stays inside the frame: ' + [minX, maxX, minY, maxY].join(','));
    });
  } finally {
    rmSync(temp, { recursive: true, force: true });
  }
});
