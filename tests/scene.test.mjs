import test from 'node:test';
import assert from 'node:assert/strict';
import {
  composeSvg, defaults, normalizeHex, preferences,
  shapes, textures, states, reactions, colors, solids, gradients, shapePath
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
  for (const raw of [null, 'not json', '[]', '42', '{"shape":"nope","texture":"veludo","background":"constructor","size":4096,"state":"x"}']) {
    assert.deepEqual(preferences(raw), defaults);
  }
  const restored = preferences('{"shape":"blob","texture":"plush","color":"abc","background":"custom","custom":"0f0","frame":"circle","size":1024,"state":"sleeping"}');
  assert.deepEqual(restored, {
    shape: 'blob', texture: 'plush', color: '#AABBCC', background: 'custom', custom: '#00FF00',
    frame: 'circle', size: 1024, state: 'sleeping'
  });
  assert.equal(preferences('{"shape":"blob"}').texture, 'gloss');
});

test('every shape produces a distinct SVG and rejects unknown shapes', () => {
  const rendered = Object.keys(shapes).map(shape => composeSvg({ ...defaults, shape }, { t: 0.5 }));
  assert.equal(new Set(rendered).size, Object.keys(shapes).length);
  assert.equal(new Set(Object.keys(shapes).map(shapePath)).size, Object.keys(shapes).length);
  for (const svg of rendered) {
    assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    assert.ok(svg.includes('viewBox="0 0 1024 1024"'));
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
  assert.match(circle, /<clipPath id="frameClip"><circle cx="512" cy="512" r="512"\/><\/clipPath>/);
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
