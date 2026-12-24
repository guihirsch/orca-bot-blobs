import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';
import { composeSvg, defaults, textures } from '../panel/scene.mjs';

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

function renderSheet(chrome, temp, name, cases, columns) {
  const images = cases.map(item =>
    '<img width="512" height="512" src="data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(composeSvg(item.settings, { t: 0 })) + '" alt="">').join('');
  const rows = Math.ceil(cases.length / columns);
  const width = columns * 512;
  const html = '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#000}' +
    'main{display:grid;grid-template-columns:repeat(' + columns + ',512px);width:' + width + 'px}img{display:block;width:512px;height:512px}</style>' +
    '<main>' + images + '</main>';
  const htmlPath = join(temp, name + '.html');
  const pngPath = join(temp, name + '.png');
  writeFileSync(htmlPath, html);
  execFileSync(chrome, [
    '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
    '--force-device-scale-factor=1', '--window-size=' + width + ',' + (rows * 512),
    '--screenshot=' + pngPath, 'file://' + htmlPath
  ], { timeout: 60000, stdio: 'pipe' });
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
      label: 'plush-star-dark',
      kind: 'texture-extra',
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
        assert.ok(near(px(197, 235), [255, 0, 0]), item.label + ' eye should be red: ' + px(197, 235));
        assert.ok(near(px(256, 314), [0, 255, 0]), item.label + ' mouth should be green: ' + px(256, 314));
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
