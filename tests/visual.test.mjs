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

const chrome = findChrome();

test('renders eyes, mouth, body and background for every texture', { skip: chrome ? false : 'Chrome not installed' }, () => {
  const cases = [
    ...Object.keys(textures).map(texture => ({
      label: texture,
      settings: {
        ...defaults, texture, color: '#2F8BFF', eyeColor: '#FF0000', mouthColor: '#00FF00',
        background: 'nevoa', state: 'idle'
      },
      background: [238, 243, 249]
    })),
    {
      label: 'plush-star-dark',
      settings: {
        ...defaults, shape: 'star', texture: 'plush', color: '#E77C99', eyeColor: '#FF0000',
        mouthColor: '#00FF00', background: 'noite', state: 'idle'
      },
      background: [13, 24, 40]
    },
    {
      label: 'gloss-pixel',
      settings: {
        ...defaults, faceStyle: 'pixel', texture: 'gloss', color: '#2F8BFF', eyeColor: '#FF0000',
        mouthColor: '#00FF00', background: 'nevoa', state: 'idle'
      },
      background: [238, 243, 249]
    },
    {
      label: 'plush-round',
      settings: {
        ...defaults, faceStyle: 'round', shape: 'heart', texture: 'plush', color: '#E77C99',
        eyeColor: '#FF0000', mouthColor: '#00FF00', background: 'noite', state: 'idle'
      },
      background: [13, 24, 40]
    },
    {
      label: 'clay-cheeky',
      settings: {
        ...defaults, faceStyle: 'cheeky', shape: 'cube', texture: 'clay', color: '#19A968',
        eyeColor: '#FF0000', mouthColor: '#00FF00', background: 'menta', state: 'idle'
      },
      background: [220, 243, 231]
    }
  ];
  const images = cases.map(item =>
    '<img width="512" height="512" src="data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(composeSvg(item.settings, { t: 0 })) + '" alt="">').join('');
  const html = '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#000}' +
    'main{display:grid;grid-template-columns:repeat(3,512px);width:1536px}img{display:block;width:512px;height:512px}</style>' +
    '<main>' + images + '</main>';
  const rows = Math.ceil(cases.length / 3);

  const temp = mkdtempSync(join(tmpdir(), 'bot-blobs-visual-'));
  try {
    const htmlPath = join(temp, 'sheet.html');
    const pngPath = join(temp, 'sheet.png');
    writeFileSync(htmlPath, html);
    execFileSync(chrome, [
      '--headless=new', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
      '--force-device-scale-factor=1', '--window-size=1536,' + (rows * 512),
      '--screenshot=' + pngPath, 'file://' + htmlPath
    ], { timeout: 30000, stdio: 'pipe' });
    const png = decodePng(readFileSync(pngPath));
    assert.equal(png.width, 1536);
    assert.equal(png.height, rows * 512);

    const near = (color, expected, tolerance = 14) =>
      color.slice(0, 3).every((channel, index) => Math.abs(channel - expected[index]) <= tolerance);

    cases.forEach((item, index) => {
      const x = (index % 3) * 512;
      const y = Math.floor(index / 3) * 512;
      assert.ok(near(png.pixel(x + 8, y + 8), item.background, 4),
        item.label + ' background: ' + png.pixel(x + 8, y + 8));
      assert.ok(near(png.pixel(x + 197, y + 235), [255, 0, 0]),
        item.label + ' eye should be red: ' + png.pixel(x + 197, y + 235));
      assert.ok(near(png.pixel(x + 256, y + 314), [0, 255, 0]),
        item.label + ' mouth should be green: ' + png.pixel(x + 256, y + 314));
      const body = png.pixel(x + 256, y + 247);
      assert.ok(!near(body, item.background, 12), item.label + ' body should differ from the background');
      assert.equal(png.pixel(x + 256, y + 247)[3], 255);

      // The character must fill the frame like the built-in Orca mascots (not a small stamp in the middle).
      let minX = 512, maxX = -1, minY = 512, maxY = -1;
      for (let py = 0; py < 512; py++) {
        for (let px = 0; px < 512; px++) {
          const color = png.pixel(x + px, y + py);
          if (!near(color, item.background, 18)) {
            if (px < minX) minX = px;
            if (px > maxX) maxX = px;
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
