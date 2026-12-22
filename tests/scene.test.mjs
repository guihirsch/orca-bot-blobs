import test from 'node:test';
import assert from 'node:assert/strict';
import {
  composeSvg, composeFrame, defaults, normalizeHex, preferences, faceColors,
  contrastRatio, faceContrast, suggestFaceColor, avatarFromName,
  shapes, textures, faceStyles, states, reactions, colors, solids, gradients, shapePath
} from '../panel/scene.mjs';

function assertNoDuplicateAttributes(svg) {
  for (const match of svg.matchAll(/<[a-zA-Z][^>]*>/g)) {
    const tag = match[0];
    const names = [];
    for (const attr of tag.matchAll(/\s([a-zA-Z_:][-a-zA-Z0-9_:.]*)=/g)) names.push(attr[1]);
    const unique = new Set(names);
    assert.equal(unique.size, names.length, 'duplicate attribute in ' + tag.slice(0, 80));
  }
}

test('hex accepts short and long forms and rejects malformed input', () => {
  assert.equal(normalizeHex(' #aBc '), '#AABBCC');
  assert.equal(normalizeHex('0001ff'), '#0001FF');
  for (const bad of [null, 3, 'ab', '#abcd', 'red', '#000000"', 'url(#bg)']) {
    assert.equal(normalizeHex(bad), null);
  }
});

test('preferences recover defaults from bad or partial records', () => {
  for (const raw of [null, 'not json', '[]', '42', '{"shape":"nope","texture":"veludo","faceStyle":"wat","eyeColor":"red","mouthColor":7,"background":"constructor","size":4096,"state":"x"}']) {
    assert.deepEqual(preferences(raw), defaults);
  }
  const restored = preferences('{"shape":"blob","texture":"plush","faceStyle":"pixel","color":"abc","eyeColor":"f0a","mouthColor":"#123456","background":"custom","custom":"0f0","frame":"circle","size":1024,"state":"sleeping"}');
  assert.deepEqual(restored, {
    shape: 'blob', texture: 'plush', faceStyle: 'pixel', color: '#AABBCC', eyeColor: '#FF00AA', mouthColor: '#123456',
    background: 'custom', custom: '#00FF00', frame: 'circle', size: 1024, state: 'sleeping'
  });
  assert.equal(preferences('{"shape":"blob"}').texture, 'gloss');
  assert.equal(preferences('{"shape":"blob"}').eyeColor, 'auto');
  assert.equal(preferences('{"shape":"blob"}').faceStyle, 'classic');
});

test('every shape produces a distinct SVG and rejects unknown shapes', () => {
  const rendered = Object.keys(shapes).map(shape => composeSvg({ ...defaults, shape }, { t: 0.5 }));
  assert.equal(new Set(rendered).size, Object.keys(shapes).length);
  assert.equal(new Set(Object.keys(shapes).map(shapePath)).size, Object.keys(shapes).length);
  for (const svg of rendered) {
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.ok(svg.includes('viewBox="172 168 680 680"'));
    assert.ok(svg.includes('width="512" height="512"'));
    assertNoDuplicateAttributes(svg);
  }
  assert.throws(() => composeSvg({ ...defaults, shape: 'pyramid' }));
});

test('colour drives the gradients and rejects invalid colours', () => {
  const blue = composeSvg({ ...defaults, color: '#2F8BFF' });
  const red = composeSvg({ ...defaults, color: '#FF3B3B' });
  assert.notEqual(blue, red);
  assert.ok(blue.includes('stop-color="#2F8BFF"'));
  assert.ok(red.includes('stop-color="#FF3B3B"'));
  assert.throws(() => composeSvg({ ...defaults, color: 'blue' }));
  for (const [name, hex] of colors) assert.ok(hex === normalizeHex(hex), name);
});

test('all six states render differently and show their signature behaviour', () => {
  const rendered = {};
  for (const state of Object.keys(states)) {
    rendered[state] = composeSvg({ ...defaults, state }, { t: 1.1 });
    assertNoDuplicateAttributes(rendered[state]);
  }
  assert.equal(new Set(Object.values(rendered)).size, Object.keys(states).length);
  assert.ok(rendered.listening.includes('stroke-width="10"') && rendered.listening.includes('<ellipse'));
  assert.ok(rendered.thinking.includes('<circle'));
  assert.ok(rendered.talking.includes('rx="23"'));
  assert.ok(rendered.searching.includes('stroke-dasharray="170'));
  assert.ok(rendered.sleeping.includes('M -16 -18 H 16 L -16 18 H 16'));
  assert.ok(rendered.idle.includes('Q 0 102'));
});

test('all five reactions render differently and leave the base state', () => {
  const base = composeSvg(defaults, { t: 0.9 });
  const rendered = {};
  for (const reaction of Object.keys(reactions)) {
    rendered[reaction] = composeSvg(defaults, { t: 0.9, reaction, p: 0.5 });
    assertNoDuplicateAttributes(rendered[reaction]);
    assert.notEqual(rendered[reaction], base);
    assert.equal(rendered[reaction].includes('reaction="'), false);
  }
  assert.equal(new Set(Object.values(rendered)).size, Object.keys(reactions).length);
  assert.ok(rendered.heart.includes('#FF5C93'));
  assert.ok(rendered.party.includes('#4ADE80'));
  assert.ok(rendered.wow.includes('#FFE27A'));
  assert.ok(rendered.dizzy.includes('<path d="M 0 -1 L 0.224'));
  assert.ok(rendered.laugh.includes('Q 0'));
  assert.throws(() => composeSvg(defaults, { reaction: 'unknown' }));
});

test('backgrounds, gradients, transparency and circle export behave', () => {
  const solid = composeSvg({ ...defaults, background: 'nevoa' });
  assert.ok(solid.includes('fill="#EEF3F9"'));
  for (const [id, [, first, last]] of Object.entries(gradients)) {
    const svg = composeSvg({ ...defaults, background: id });
    assert.ok(svg.includes('linearGradient id="bgGrad"'));
    assert.ok(svg.includes(first) && svg.includes(last));
  }
  const transparent = composeSvg({ ...defaults, background: 'transparent', frame: 'rounded', size: 1024 });
  assert.doesNotMatch(transparent, /<rect width="1024" height="1024" fill=/);
  assert.ok(transparent.includes('width="1024" height="1024"'));
  assert.doesNotMatch(transparent, /frameClip/);
  const custom = composeSvg({ ...defaults, background: 'custom', custom: '#123456' });
  assert.ok(custom.includes('fill="#123456"'));
  assert.throws(() => composeSvg({ ...defaults, background: 'custom', custom: 'oops' }));
  assert.throws(() => composeSvg({ ...defaults, background: 'mars' }));
  assert.throws(() => composeSvg({ ...defaults, size: 2048 }));
  assert.throws(() => composeSvg({ ...defaults, frame: 'hexagon' }));

  const circle = composeSvg({ ...defaults, frame: 'circle' });
  assert.match(circle, /<clipPath id="frameClip"><circle cx="512" cy="508" r="340"\/><\/clipPath>/);
});

test('title escapes XML and animation inputs are deterministic', () => {
  const svg = composeSvg(defaults, { t: 0.5, title: '<Bot & "Test">' });
  assert.ok(svg.includes('<title>&lt;Bot &amp; &quot;Test&quot;&gt;</title>'));
  assert.equal(composeSvg(defaults, { t: 0.5 }), composeSvg(defaults, { t: 0.5 }));
  assert.notEqual(composeSvg(defaults, { t: 0.5 }), composeSvg(defaults, { t: 1.4 }));
  assertNoDuplicateAttributes(composeSvg({ ...defaults, state: 'searching' }, { t: 2.2 }));
  assertNoDuplicateAttributes(composeSvg({ ...defaults, state: 'thinking' }, { t: 2.2 }));
});

test('every texture renders a distinct finish and rejects unknown textures', () => {
  const rendered = {};
  for (const texture of Object.keys(textures)) {
    rendered[texture] = composeSvg({ ...defaults, texture }, { t: 0.5 });
    assertNoDuplicateAttributes(rendered[texture]);
  }
  assert.equal(new Set(Object.values(rendered)).size, Object.keys(textures).length);
  for (const pattern of ['plushCurlsFine', 'plushCurlsMedium', 'plushCurlsMacro']) {
    assert.ok(rendered.plush.includes(pattern), 'plush should carry ' + pattern);
  }
  const woolPaths = (rendered.plush.match(/stroke-linecap="round" opacity="/g) || []).length;
  assert.ok(woolPaths > 300, 'plush should carry wispy wool fibres');
  assert.ok(rendered.plush.includes('fill="#F7F1E6"'), 'colourful plush bodies use cream felt eyes');
  assert.ok(composeSvg({ ...defaults, texture: 'plush', color: '#B9E937' }).includes('fill="#1E2836"'),
    'very light plush bodies use dark ink eyes');
  assert.ok(rendered.glass.includes('stop-opacity="0.72"'));
  assert.ok(rendered.glass.includes('stroke-width="34"'));
  assert.doesNotMatch(rendered.flat, /id="halo"/);
  assert.ok(rendered.clay.includes('clayGrain'));
  assert.ok(rendered.gloss.includes('url(#gloss)'));
  assert.throws(() => composeSvg({ ...defaults, texture: 'veludo' }));
});

test('eye and mouth colours can be customised independently', () => {
  const custom = composeSvg({ ...defaults, eyeColor: '#FF00AA', mouthColor: '#00FF00' });
  assert.ok(custom.includes('fill="#FF00AA"'));
  assert.ok(custom.includes('stroke="#00FF00"'));
  assert.notEqual(custom, composeSvg(defaults));
  for (const texture of Object.keys(textures)) {
    for (const state of Object.keys(states)) {
      const svg = composeSvg({ ...defaults, texture, state, eyeColor: '#123456', mouthColor: '#ABCDEF' }, { t: 0.9 });
      assertNoDuplicateAttributes(svg);
      if (state === 'sleeping') {
        assert.ok(svg.includes('stroke="#123456"'));
        assert.ok(svg.includes('fill="#ABCDEF"'));
      } else {
        assert.ok(svg.includes('fill="#123456"') || svg.includes('stroke="#123456"'));
        assert.ok(svg.includes('fill="#ABCDEF"') || svg.includes('stroke="#ABCDEF"'));
      }
    }
  }
  for (const reaction of Object.keys(reactions)) {
    const svg = composeSvg({ ...defaults, eyeColor: '#123456', mouthColor: '#ABCDEF' }, { reaction, p: 0.5 });
    assert.ok(svg.includes('#123456'));
    assertNoDuplicateAttributes(svg);
  }
  assert.deepEqual(faceColors(defaults), { eye: '#FFFFFF', mouth: '#FFFFFF' });
  assert.deepEqual(faceColors({ ...defaults, texture: 'plush' }), { eye: '#F7F1E6', mouth: '#F7F1E6' });
  assert.deepEqual(faceColors({ ...defaults, texture: 'plush', eyeColor: '#123456' }), { eye: '#123456', mouth: '#F7F1E6' });
  assert.deepEqual(faceColors({ ...defaults, texture: 'plush', color: '#B9E937' }), { eye: '#1E2836', mouth: '#1E2836' });
  assert.deepEqual(faceColors({ ...defaults, texture: 'glass' }), { eye: '#152232', mouth: '#152232' });
  // Invalid custom colours fall back to the automatic face.
  const fallback = composeSvg({ ...defaults, eyeColor: 'oops', mouthColor: 'zzz' });
  assert.equal(fallback, composeSvg(defaults));
});

test('six shapes including heart and star compose cleanly in every texture', () => {
  assert.deepEqual(Object.keys(shapes), ['ball', 'cube', 'egg', 'blob', 'heart', 'star']);
  for (const shape of Object.keys(shapes)) {
    for (const texture of Object.keys(textures)) {
      const svg = composeSvg({
        ...defaults, shape, texture, eyeColor: '#FF00AA', mouthColor: '#00FF00'
      }, { t: 0.5 });
      assertNoDuplicateAttributes(svg);
      assert.ok(svg.includes('id="bb-body"'));
    }
  }
});

test('face styles render distinct finishes and pixel eyes are rounded squares', () => {
  const rendered = {};
  for (const faceStyle of Object.keys(faceStyles)) {
    rendered[faceStyle] = composeSvg({ ...defaults, faceStyle }, { t: 0 });
    assertNoDuplicateAttributes(rendered[faceStyle]);
  }
  assert.equal(new Set(Object.values(rendered)).size, Object.keys(faceStyles).length);
  assert.ok(rendered.pixel.includes('<rect '), 'pixel eyes use rect elements');
  assert.ok(rendered.cheeky.includes('#FF6B9A'), 'cheeky style paints cheeks');
  assert.ok(rendered.cheeky.includes('stroke-width="9"'), 'cheeky style draws eyebrows');
  assert.ok(!rendered.classic.includes('#FF6B9A'));
  assert.throws(() => composeSvg({ ...defaults, faceStyle: 'wat' }));
  for (const faceStyle of Object.keys(faceStyles)) {
    for (const reaction of Object.keys(reactions)) {
      assertNoDuplicateAttributes(composeSvg({ ...defaults, faceStyle }, { reaction, p: 0.5 }));
    }
  }
});

test('gaze shifts the eyes without changing the rest of the frame', () => {
  const forward = composeSvg({ ...defaults, faceStyle: 'classic' }, { t: 0 });
  const right = composeSvg({ ...defaults, faceStyle: 'classic' }, { t: 0, gaze: { x: 1, y: 0 } });
  const left = composeSvg({ ...defaults, faceStyle: 'classic' }, { t: 0, gaze: { x: -1, y: 0 } });
  assert.notEqual(forward, right);
  assert.notEqual(right, left);
  assert.ok(right.includes('<ellipse cx="88"'), 'right eye moves right');
  assert.ok(left.includes('<ellipse cx="-88"'), 'left eye moves left');
  const frame = composeFrame({ ...defaults, faceStyle: 'round' }, { t: 0.5, gaze: { x: 0.4, y: -0.3 } });
  assert.ok(frame.face.includes('<ellipse'));
  assert.equal(composeFrame({ ...defaults }, { t: 0.5, gaze: { x: 0.4, y: -0.3 } }).face, composeFrame({ ...defaults }, { t: 0.5, gaze: { x: 0.4, y: -0.3 } }).face);
});

test('avatarFromName is deterministic and respects contrast', () => {
  const names = ['Orca', 'Escritório', 'Axis Coordenação', 'Axis Captação', 'Vagas', 'Orbee Coordenação', 'Casa', 'Geral', 'Viagem Ilhéus', 'Projeto Câmeras'];
  const seen = new Set();
  for (const name of names) {
    const result = avatarFromName(name);
    assert.deepEqual(avatarFromName(`  ${name.toUpperCase()}  `), result);
    assert.ok(Object.hasOwn(shapes, result.shape));
    assert.ok(Object.hasOwn(textures, result.texture));
    assert.ok(Object.hasOwn(faceStyles, result.faceStyle));
    assert.ok(colors.some(([, hex]) => hex === result.color));
    assert.ok(result.background in solids || result.background in gradients);
    const contrast = faceContrast({ ...defaults, ...result });
    assert.ok(contrast.eye >= 2.5 && contrast.mouth >= 2.5, name + ' generated low contrast');
    seen.add([result.shape, result.texture, result.faceStyle, result.color].join('|'));
  }
  assert.ok(seen.size >= 8, 'different names should yield varied avatars');
  assert.throws(() => avatarFromName('   '));
});

test('contrast helpers warn and suggest readable face colours', () => {
  assert.equal(contrastRatio('#FFFFFF', '#000000').toFixed(1), '21.0');
  for (const color of ['#2F8BFF', '#B9E937', '#0D1828', '#FF4F9D', '#272C36']) {
    const suggestion = suggestFaceColor(color);
    assert.ok(contrastRatio(suggestion, color) >= 4.5, color + ' suggests ' + suggestion);
  }
  const low = faceContrast({ ...defaults, color: '#B9E937' });
  assert.ok(low.eye < 2.5 && low.mouth < 2.5, 'white auto face on lime has little contrast');
  assert.deepEqual(faceContrast(defaults), { eye: faceContrast(defaults).eye, mouth: faceContrast(defaults).eye });
  assert.ok(['#1E2836', '#0B1524'].includes(suggestFaceColor('#2F8BFF')));
});

test('composeFrame returns the moving parts that composeSvg embeds', () => {
  const settings = { ...defaults, shape: 'star', texture: 'plush', color: '#E77C99' };
  const options = { t: 1.23, reaction: 'heart', p: 0.4 };
  const frame = composeFrame(settings, options);
  const svg = composeSvg(settings, options);
  assert.ok(svg.includes('id="bb-body" transform="' + frame.transform + '"'));
  assert.ok(svg.includes('<g id="bb-face">' + frame.face + '</g>'));
  assert.ok(svg.includes('<g id="bb-overlay">' + frame.overlay + '</g>'));
  assert.ok(svg.includes('id="bb-shadow" cx="512" cy="800" rx="' + frame.shadowRx + '" ry="' + frame.shadowRy + '"'));
  assert.ok(svg.includes('id="bb-halo" cx="512" cy="' + frame.centerY + '"'));
  assert.equal(frame.title, 'Bot Blob Estrela · Pelúcia — Coração');
  const idle = composeFrame({ ...defaults, texture: 'flat' }, { t: 0.8 });
  assert.doesNotMatch(composeSvg({ ...defaults, texture: 'flat' }, { t: 0.8 }), /id="bb-halo"/);
  assert.equal(typeof idle.face, 'string');
  assert.ok(idle.face.length > 20);
});

test('all presets compose cleanly in every texture, background and state', () => {
  for (const texture of Object.keys(textures)) {
    for (const background of [...Object.keys(solids), ...Object.keys(gradients), 'transparent']) {
      for (const state of Object.keys(states)) {
        const svg = composeSvg({ ...defaults, texture, background, state }, { t: 0.7 });
        assertNoDuplicateAttributes(svg);
      }
    }
  }
});
