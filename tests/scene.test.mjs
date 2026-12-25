import test from 'node:test';
import assert from 'node:assert/strict';
import {
  composeSvg, composeFrame, defaults, normalizeHex, preferences, faceColors,
  contrastRatio, faceContrast, suggestFaceColor, avatarFromName,
  shapes, textures, faceStyles, states, reactions, colors, solids, gradients, shapePath
} from '../panel/scene.mjs';

const INK = '#0D1828';
const CREAM = '#F7F1E6';
const PLUSH_CREAM = '#F2EADB';
const GLASS_INK = '#0B1422';
const PASTELS = ['#60CC8B', '#F06BA6', '#F29B47', '#8D68F4', '#57BFAD', '#EE7648'];

function assertNoDuplicateAttributes(svg) {
  for (const match of svg.matchAll(/<[a-zA-Z][^>]*>/g)) {
    const tag = match[0];
    const names = [];
    for (const attr of tag.matchAll(/\s([a-zA-Z_:][-a-zA-Z0-9_:.]*)=/g)) names.push(attr[1]);
    const unique = new Set(names);
    assert.equal(unique.size, names.length, 'duplicate attribute in ' + tag.slice(0, 80));
  }
}

function glassBackdrop(background = 'noite') {
  return composeSvg({ ...defaults, texture: 'glass', background }, { t: 0.5 });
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
  assert.deepEqual(defaults, {
    shape: 'cloud', texture: 'soft', faceStyle: 'bean', color: '#60CC8B', eyeColor: 'auto', mouthColor: 'auto',
    background: 'noite', custom: '#B3DBF4', frame: 'rounded', size: 512, state: 'idle'
  });
  const restored = preferences('{"shape":"blob","texture":"plush","faceStyle":"pixel","color":"abc","eyeColor":"f0a","mouthColor":"#123456","background":"custom","custom":"0f0","frame":"circle","size":1024,"state":"sleeping"}');
  assert.deepEqual(restored, {
    shape: 'blob', texture: 'plush', faceStyle: 'pixel', color: '#AABBCC', eyeColor: '#FF00AA', mouthColor: '#123456',
    background: 'custom', custom: '#00FF00', frame: 'circle', size: 1024, state: 'sleeping'
  });
  for (const shape of Object.keys(shapes)) {
    assert.equal(preferences(JSON.stringify({ shape })).shape, shape);
  }
  for (const faceStyle of ['bean', 'dots']) {
    assert.equal(preferences(JSON.stringify({ faceStyle })).faceStyle, faceStyle);
  }
  assert.equal(preferences('{"shape":"blob"}').texture, 'soft');
  assert.equal(preferences('{"shape":"blob"}').eyeColor, 'auto');
  assert.equal(preferences('{"shape":"blob"}').faceStyle, 'bean');
  assert.equal(preferences('{"shape":"blob"}').background, 'noite');
});

test('every shape produces a distinct SVG and rejects unknown shapes', () => {
  const svgShapes = Object.keys(shapes);
  assert.equal(svgShapes.length, 16);
  for (const shape of ['cloud', 'flower', 'clover', 'ghost', 'triangle', 'drop', 'capsule', 'jelly', 'octopus', 'diamond']) {
    assert.ok(svgShapes.includes(shape));
  }
  const rendered = svgShapes.map(shape => composeSvg({ ...defaults, shape }, { t: 0.5 }));
  assert.equal(new Set(rendered).size, svgShapes.length);
  assert.equal(new Set(svgShapes.map(shapePath)).size, svgShapes.length);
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
  for (const hex of PASTELS) assert.ok(colors.some(([, value]) => value === hex), 'missing pastel colour ' + hex);
  assert.ok(PASTELS.every(hex => colors.some(([, value]) => value === hex)));
});

test('all six states render differently and show their signature behaviour', () => {
  for (const faceStyle of Object.keys(faceStyles)) {
    const rendered = {};
    for (const state of Object.keys(states)) {
      rendered[state] = composeSvg({ ...defaults, faceStyle, state }, { t: 1.1 });
      assertNoDuplicateAttributes(rendered[state]);
    }
    assert.equal(new Set(Object.values(rendered)).size, Object.keys(states).length, faceStyle + ' states should differ');
  }
  // Classic keeps the smile and talking mouth from v1; the new default (bean) has a capsule face.
  const rendered = {};
  for (const state of Object.keys(states)) {
    rendered[state] = composeSvg({ ...defaults, faceStyle: 'classic', state }, { t: 1.1 });
  }
  assert.ok(rendered.listening.includes('stroke-width="10"') && rendered.listening.includes('<ellipse'));
  assert.ok(rendered.thinking.includes('<circle'));
  assert.ok(rendered.talking.includes('rx="23"'));
  assert.ok(rendered.searching.includes('stroke-dasharray="170'));
  assert.ok(rendered.sleeping.includes('M -16 -18 H 16 L -16 18 H 16'));
  assert.ok(rendered.idle.includes('Q 0 102'));

  const beanIdle = composeSvg({ ...defaults, state: 'idle' }, { t: 1.1 });
  assert.ok(beanIdle.includes('rx="31"'), 'bean eyes are capsule shaped');
  const beanTalking = composeSvg({ ...defaults, state: 'talking' }, { t: 0, faceStyle: 'bean' });
  assert.ok(beanTalking.includes('rx="23"'), 'bean draws a mouth when talking');
  const beanIdleFrame = composeFrame({ ...defaults, faceStyle: 'bean', state: 'idle' }, { t: 0 });
  assert.ok(beanIdleFrame.face.includes('<rect '), 'bean eyes use rounded rects');
  assert.ok(!beanIdleFrame.face.includes('<path'), 'bean idle has no mouth path');
  assert.ok(!beanIdleFrame.face.includes('<ellipse'), 'bean idle has no mouth ellipse');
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
  assert.ok(composeSvg(defaults).includes('fill="#0B0D10"'), 'noite is the near-black default');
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
  assert.equal(Object.keys(textures).length, 6);
  assert.equal(defaults.texture, 'soft');
  const rendered = {};
  for (const texture of Object.keys(textures)) {
    rendered[texture] = composeSvg({ ...defaults, texture }, { t: 0.5 });
    assertNoDuplicateAttributes(rendered[texture]);
  }
  assert.equal(new Set(Object.values(rendered)).size, Object.keys(textures).length);

  // Soft 3D: volume gradient, diffuse highlight, inner rim, grain and soft face filter.
  assert.ok(rendered.soft.includes('id="softGrain"'), 'soft carries fine grain pattern');
  assert.ok(rendered.soft.includes('id="softTop"'));
  assert.ok(rendered.soft.includes('id="softBottom"'));
  assert.ok(rendered.soft.includes('id="softEdge"'));
  assert.ok(rendered.soft.includes('id="softRim"'));
  assert.ok(rendered.soft.includes('id="softSheen"'));
  assert.ok(rendered.soft.includes('id="softAura"'));
  assert.ok(rendered.soft.includes('filter="url(#softFace)"'));
  assert.ok(rendered.soft.includes('fill="url(#bodyFill)"'));
  assert.ok(rendered.soft.includes('fill="url(#softTop)"'));
  assert.ok(rendered.soft.includes('fill="url(#softBottom)"'));
  assert.ok(rendered.soft.includes(`fill="${INK}"`), 'soft auto face uses dark ink on pastel bodies');
  const darkSoft = composeSvg({ ...defaults, color: '#0B1524' });
  assert.ok(darkSoft.includes(`fill="${CREAM}"`), 'soft auto face uses cream on dark bodies');
  assert.ok(faceContrast({ ...defaults, color: '#0B1524' }).eye >= 4.5);

  for (const id of ['bb-plush-halo', 'bb-plush-undercoat', 'bb-plush-fur', 'bb-plush-micro', 'bb-plush-shadow', 'bb-plush-tips', 'bb-plush-glint', 'bb-plush-edge']) {
    assert.ok(rendered.plush.includes('id="' + id + '"'), 'plush should carry layer ' + id);
  }
  for (const def of ['plushFur', 'plushFurLight', 'plushFurDark', 'plushTip', 'plushGlint', 'plushHalo', 'plushRoot',
    'plushFelt', 'plushGrain', 'plushGrainPad', 'plushPadShade', 'plushPadShadeDark', 'plushBounce',
    'plushBlush', 'plushBlushBlur', 'plushPadShadow', 'plushPadFuzz']) {
    assert.ok(rendered.plush.includes('id="' + def + '"'), 'plush should carry definition ' + def);
  }
  assert.ok(rendered.plush.includes(`fill="${PLUSH_CREAM}"`), 'colourful plush bodies use warm cream felt eyes');
  assert.ok(composeSvg({ ...defaults, texture: 'plush', color: '#B9E937' }).includes('fill="#1E2836"'),
    'very light plush bodies use dark ink eyes');
  // Glossy: layered gel/resin volume, subsurface glow, thick rim, curved highlight, secondary highlight.
  for (const marker of ['id="glossBodyFill"', 'id="glossSubsurface"', 'id="glossRim"', 'id="glossRimGlow"',
    'id="glossInnerShade"', 'id="glossBounce"', 'id="glossStreak"', 'id="glossDeepRim"', 'id="glossHighlights"']) {
    assert.ok(rendered.gloss.includes(marker), 'gloss carries ' + marker);
  }
  assert.ok(rendered.gloss.includes('fill="url(#glossBodyFill)"'));
  assert.ok(rendered.gloss.includes('stroke="url(#glossRim)"'));
  assert.ok(rendered.gloss.includes('url(#eyeFill)'), 'gloss auto eyes use the ice gradient');
  assert.ok(rendered.gloss.includes('transform="translate(') && rendered.gloss.includes('rotate(-32)'));

  // Glass: refraction, translucent tint, double rim, curved streaks, band, caustic, bubbles and ripple.
  for (const marker of ['id="glassRefract"', 'feDisplacementMap', 'id="glassTint"', 'id="glassLustre"',
    'id="glassEdgeTint"', 'id="glassRim"', 'id="glassRimInner"', 'id="glassInnerShade"', 'id="glassInnerBounce"',
    'id="glassBand"', 'id="glassCaustic"', 'id="glassCausticRim"', 'id="glassHighlights"', 'id="glassBubbles"']) {
    assert.ok(rendered.glass.includes(marker), 'glass carries ' + marker);
  }
  assert.ok(rendered.glass.includes('fill="url(#glassTint)"'));
  assert.ok(rendered.glass.includes('fill-opacity="0.12"'), 'glass bubbles are translucent');
  assert.ok(rendered.glass.includes('stop-opacity="0.51"'), 'glass body stays translucent');
  assert.ok(glassBackdrop().includes('filter="url(#glassRefract)"'), 'glass refracts the background');
  assert.ok(!glassBackdrop('transparent').includes('filter="url(#glassRefract)"'),
    'transparent background has no backdrop to refract');
  assert.ok(rendered.glass.includes(`fill="${GLASS_INK}"`), 'glass auto face uses navy ink on mint');
  assert.ok(composeSvg({ ...defaults, texture: 'glass', color: '#7C5CFF' }).includes('fill="#FFFFFF"'),
    'glass purple body uses white face for stronger contrast');
  assert.ok(composeSvg({ ...defaults, texture: 'glass', color: '#0B1524' }).includes('fill="#FFFFFF"'),
    'glass dark body uses white face');
  for (const [, hex] of colors) {
    const auto = faceColors({ ...defaults, texture: 'glass', color: hex });
    const contrast = faceContrast({ ...defaults, texture: 'glass', color: hex });
    assert.ok(contrast.eye >= 4.3, 'glass contrast on ' + hex + ' is ' + contrast.eye.toFixed(2));
    assert.ok(auto.eye === '#0B1422' || auto.eye === '#FFFFFF');
  }

  // Matte: near-solid body, paper grain, subtle bevel/contour, minimal highlight, discreet shadow, no halo.
  for (const marker of ['id="flatBody"', 'id="flatGrain"', 'id="flatRimLight"', 'id="flatRimShade"',
    'id="flatContour"', 'id="flatEdge"']) {
    assert.ok(rendered.flat.includes(marker), 'flat carries ' + marker);
  }
  assert.doesNotMatch(rendered.flat, /id="halo"/);
  assert.doesNotMatch(rendered.flat, /glossSubsurface|glassRefract|clayGrain/);
  assert.ok(rendered.flat.includes('id="flatSheen"') && rendered.flat.includes('opacity="0.08"'),
    'flat keeps only a minimal curved highlight');

  // Clay: matte body, procedural grain, per-shape marks, pressed clay pads and rosy cheek gradient.
  for (const marker of ['id="clayBody"', 'id="clayDiffuse"', 'id="clayBounce"', 'id="clayInnerShade"',
    'id="clayInnerLight"', 'id="clayRimLight"', 'id="clayRimDark"', 'id="clayGrain"', 'id="clayMarks"',
    'id="clayBlush"', 'id="clayPadForm"', 'id="clayPadFormDark"', 'id="clayPadShadow"', 'id="clayPadGlow"',
    'id="clayPadGrain"']) {
    assert.ok(rendered.clay.includes(marker), 'clay carries ' + marker);
  }
  assert.ok(rendered.clay.includes('fill="url(#clayPadForm)"'), 'clay auto eyes are pressed clay pads');
  const clayDark = composeSvg({ ...defaults, texture: 'clay', color: '#0B1524' });
  assert.ok(clayDark.includes('fill="#F8F1E4"'), 'clay auto face stays warm cream on dark bodies');
  const clayLime = composeSvg({ ...defaults, texture: 'clay', color: '#B9E937' });
  assert.ok(clayLime.includes('fill="#1E2836"') && !clayLime.includes('fill="#F8F1E4"'),
    'clay auto face switches to ink on very light lime');
  const clayCheeky = composeSvg({ ...defaults, texture: 'clay', faceStyle: 'cheeky', color: '#20C97A' });
  assert.ok(clayCheeky.includes('fill="url(#clayBlush)"') && clayCheeky.includes('filter="url(#clayBlushBlur)"'),
    'clay cheeky uses a rosy blurred clay blush');
  assert.ok(clayCheeky.includes('stop-color="#FF4F86"') && !clayCheeky.includes('fill="#FF6B9A"'),
    'clay blush is rosy, not the old flat grey-prone blush');
  const marksOf = svg => (svg.match(/<g id="clayMarks">[\s\S]*?<\/g>/) || [''])[0];
  const bubblesOf = svg => (svg.match(/<g id="glassBubbles">[\s\S]*?<\/g>/) || [''])[0];
  const clayBallMarks = marksOf(composeSvg({ ...defaults, texture: 'clay', shape: 'ball' }));
  const clayCloudMarks = marksOf(composeSvg({ ...defaults, texture: 'clay', shape: 'cloud' }));
  assert.ok(clayBallMarks.includes('<ellipse ') && clayBallMarks.includes('<path '), 'clay marks combine soft dents and strokes');
  assert.notEqual(clayBallMarks, clayCloudMarks, 'clay marks vary per shape');
  const glassBallBubbles = bubblesOf(composeSvg({ ...defaults, texture: 'glass', shape: 'ball' }));
  const glassCloudBubbles = bubblesOf(composeSvg({ ...defaults, texture: 'glass', shape: 'cloud' }));
  assert.ok(glassBallBubbles.includes('<circle '), 'glass carries micro bubbles');
  assert.notEqual(glassBallBubbles, glassCloudBubbles, 'glass bubbles follow the shape interior');
  assert.throws(() => composeSvg({ ...defaults, texture: 'veludo' }));
});

test('new material textures stay deterministic and compact across every shape', () => {
  for (const texture of ['gloss', 'glass', 'clay', 'flat']) {
    for (const shape of Object.keys(shapes)) {
      const settings = { ...defaults, texture, shape };
      const first = composeSvg(settings, { t: 0.6 });
      assert.equal(composeSvg(settings, { t: 0.6 }), first, texture + '/' + shape + ' should be deterministic');
      assert.ok(!first.includes('undefined') && !first.includes('NaN'), texture + '/' + shape + ' has invalid numbers');
      assert.ok(Buffer.byteLength(first) < 100 * 1024,
        texture + '/' + shape + ' SVG should stay compact: ' + Buffer.byteLength(first));
    }
  }
});

test('plush builds a dense brushed felt coat, crimped microfibres, fuzzy halo and feather-light frames', () => {
  const settings = { ...defaults, texture: 'plush', shape: 'cloud', color: '#F06BA6' };
  const svg = composeSvg(settings, { t: 0.4 });
  const layer = id => (svg.match(new RegExp('<g id="' + id + '"[\\s\\S]*?</g>')) || [''])[0];
  const subpaths = text => (text.match(/M/g) || []).length;
  const fur = layer('bb-plush-fur');
  const micro = layer('bb-plush-micro');
  const halo = layer('bb-plush-halo');
  const tips = layer('bb-plush-tips');
  const edge = layer('bb-plush-edge');
  const undercoat = layer('bb-plush-undercoat');
  const glint = layer('bb-plush-glint');

  assert.ok(subpaths(fur) > 4000, 'main coat should carry thousands of long brushed strands: ' + subpaths(fur));
  assert.ok(subpaths(micro) > 1700, 'crimped microfibre layer should be dense: ' + subpaths(micro));
  assert.ok(subpaths(halo) > 2000, 'felted halo should be dense and generous: ' + subpaths(halo));
  assert.ok(subpaths(edge) > 250, 'edge fringe should soften the silhouette: ' + subpaths(edge));
  assert.ok(subpaths(undercoat) > 300, 'dark undercoat should be present: ' + subpaths(undercoat));
  assert.ok(subpaths(tips) > 800, 'light tips should be plentiful: ' + subpaths(tips));
  assert.ok(subpaths(glint) > 80, 'top-left glints should be restrained but present: ' + subpaths(glint));
  assert.ok((fur.match(/<path /g) || []).length >= 12, 'fur is grouped into tone/width paths');
  assert.ok((micro.match(/<path /g) || []).length >= 12, 'microfibres are grouped into tone/width paths');
  assert.ok(fur.includes('url(#plushFurLight)') && fur.includes('url(#plushFurDark)') && fur.includes('url(#plushFur)'),
    'fur mixes light, mid and dark gradients');
  assert.ok(micro.includes('url(#plushFurLight)') && micro.includes('url(#plushFurDark)') && micro.includes('url(#plushFur)'),
    'microfibres mix light, mid and dark tones');
  assert.ok(tips.includes('url(#plushTip)') && glint.includes('url(#plushGlint)') && halo.includes('url(#plushHalo)'));

  const widthsOf = text => [...text.matchAll(/stroke-width="([0-9.]+)"/g)].map(m => Number(m[1]));
  const furWidths = widthsOf(fur);
  const microWidths = widthsOf(micro);
  const haloWidths = widthsOf(halo);
  assert.ok(Math.max(...furWidths) <= 1.6, 'fur strokes stay fine: ' + Math.max(...furWidths));
  assert.ok(Math.min(...furWidths) <= 0.55, 'fur includes subpixel strands');
  assert.ok(Math.max(...microWidths) <= 0.8, 'microfibres stay finer than main strands: ' + Math.max(...microWidths));
  assert.ok(Math.min(...microWidths) <= 0.45, 'microfibres reach subpixel widths');
  assert.ok(Math.max(...haloWidths) <= 0.85, 'halo fuzz stays hair-thin: ' + Math.max(...haloWidths));
  assert.ok(Math.max(...widthsOf(tips)) <= 0.85, 'tips stay hair-thin');
  assert.ok(Math.max(...widthsOf(edge)) <= 0.65, 'edge fuzz stays hair-thin');

  assert.ok(svg.includes('fill="url(#plushFelt)"'), 'matted felt nap pattern is applied');
  assert.ok(svg.includes('fill="url(#plushTop)"') && svg.includes('fill="url(#plushBottom)"'), 'plush keeps light and shade overlays');
  assert.ok(svg.includes('fill="url(#plushBounce)"'), 'plush keeps a soft bottom bounce');
  assert.ok(svg.includes('stroke="url(#plushHalo)"'), 'halo fuzz uses the body-aware halo gradient');
  assert.ok(!svg.includes('plushCurls'), 'old curly yarn texture is gone');
  assert.equal(composeSvg(settings, { t: 0.4 }), svg, 'plush output is deterministic');

  for (const shape of Object.keys(shapes)) {
    const full = composeSvg({ ...defaults, texture: 'plush', shape, color: '#60CC8B' }, { t: 0.6 });
    assert.ok(Buffer.byteLength(full) < 500 * 1024, shape + ' plush svg exceeds budget: ' + Buffer.byteLength(full));
    assertNoDuplicateAttributes(full);
  }

  const frame = composeFrame({ ...defaults, texture: 'plush', shape: 'star' }, { t: 0.5 });
  assert.ok(Buffer.byteLength(frame.face) < 8000, 'animated face stays light: ' + Buffer.byteLength(frame.face));
  assert.ok(!frame.face.includes('bb-plush-fur'), 'heavy fur geometry stays static outside the animation frame');
});

test('plush face uses soft felt pads, stitched thread and no dotted rings or yarn curls', () => {
  const settings = { ...defaults, texture: 'plush', shape: 'cloud', color: '#F06BA6' };
  const frames = {};
  for (const faceStyle of Object.keys(faceStyles)) {
    frames[faceStyle] = composeFrame({ ...settings, faceStyle }, { t: 0.4 });
    assertNoDuplicateAttributes(composeSvg({ ...settings, faceStyle }, { t: 0.4 }));
    const face = frames[faceStyle].face;
    assert.ok(face.includes('filter="url(#plushPadShadow)"'), faceStyle + ' pads cast a soft shadow');
    assert.ok(face.includes('filter="url(#plushPadFuzz)"'), faceStyle + ' pads have a fuzzy rim');
    assert.ok(face.includes('fill="url(#plushPadShade)"'), faceStyle + ' pads have an inner shade');
    assert.ok(face.includes('fill="url(#plushGrainPad)"'), faceStyle + ' pads have felt grain');
    assert.doesNotMatch(face, /stroke-dasharray/, faceStyle + ' plush eyes must not have a dotted ring');
    assert.doesNotMatch(face, /yarn/, faceStyle + ' plush eyes must not use yarn stitches');
    assert.doesNotMatch(face, /SPIRAL|M 2 2/, faceStyle + ' open eyes must not have curls');
  }
  assert.equal(new Set(Object.values(frames).map(frame => frame.face)).size, Object.keys(faceStyles).length);
  assert.ok(frames.classic.face.includes('<ellipse '), 'classic eyes are felt ovals');
  assert.ok(!frames.classic.face.includes('<rect '), 'classic eyes are not hard rects');
  assert.ok(frames.bean.face.includes('<rect '), 'bean eyes are felt capsule pads');
  assert.ok(frames.pixel.face.includes('<rect '), 'pixel eyes are rounded felt pads');
  assert.ok(frames.cheeky.face.includes('url(#plushBlush)') && frames.cheeky.face.includes('url(#plushBlushBlur)'),
    'cheeky blush is a soft blurred rosy felt gradient');
  assert.ok(frames.cheeky.face.includes('stroke-width="8"') || frames.cheeky.face.includes('stroke-width="7.5"') ||
    frames.cheeky.face.includes('stroke-width="6.5"'), 'cheeky brows are stitched thread');
  assert.ok(frames.cheeky.face.includes('opacity="0.2"'), 'stitched thread has a soft halo stroke');
  const openFace = frames.classic.face;
  assert.doesNotMatch(openFace, /plushFur|M 2 2/);
  // Light felt pads get a diffuse tinted lift; dark custom pads stay matte with no white highlight.
  assert.ok(openFace.includes('opacity="0.34"') && openFace.includes('fill="#F4EDE1"'), 'plush light pads use a soft tinted lift');
  const darkPad = composeFrame({
    ...defaults, texture: 'plush', faceStyle: 'pixel', eyeColor: '#241640', mouthColor: '#241640'
  }, { t: 0.5 });
  assert.ok(darkPad.face.includes('url(#plushPadShadeDark)'), 'dark felt pads use a matte shade only');
  assert.ok(!darkPad.face.includes('url(#plushPadShade)'), 'dark felt pads avoid the light-pad sheen');
  assert.ok(!darkPad.face.includes('#FFFFFF'), 'dark felt pads have no white highlight');
  assert.ok(!darkPad.face.includes('opacity="0.34"'), 'dark felt pads skip the tinted lift');

  // Closed / sleeping eyes are soft stitched arcs, not pads with rings.
  const sleeping = composeFrame({ ...settings, faceStyle: 'classic', state: 'sleeping' }, { t: 0.4 });
  assert.ok(sleeping.face.includes(`stroke="${PLUSH_CREAM}"`));
  assert.ok(sleeping.face.includes('stroke-width="15.5"'), 'closed eyes carry the soft stitched halo');
  assert.ok(sleeping.face.includes('url(#plushGrainPad)'), 'sleeping mouth is a small felt pad');
  const beanSleeping = composeFrame({ ...settings, faceStyle: 'bean', state: 'sleeping' }, { t: 0.4 });
  assert.ok(!beanSleeping.face.includes('<rect '), 'bean closes its capsule eyes with thread arcs');
  assert.ok(!beanSleeping.face.includes('url(#plushGrainPad)'), 'bean keeps no mouth while sleeping');

  // Talking and reactions use felt pads for open mouths and thread for smiles.
  const talking = composeFrame({ ...settings, faceStyle: 'classic', state: 'talking' }, { t: 0.2 });
  assert.ok(talking.face.includes('url(#plushGrainPad)'), 'talking mouth is a felt pad');
  const laugh = composeFrame({ ...settings, faceStyle: 'classic' }, { reaction: 'laugh', p: 0.5 });
  assert.ok(laugh.face.includes('url(#plushGrainPad)'), 'laughing mouth is a felt pad');
  assert.ok(laugh.face.includes('stroke-width="15.5"'), 'laughing eyes are stitched arcs');
  const dizzy = composeFrame({ ...settings, faceStyle: 'classic' }, { reaction: 'dizzy', p: 0.5 });
  assert.ok(dizzy.face.includes('url(#plushPadShade)') && dizzy.face.includes('stroke-width="14.5"'),
    'dizzy keeps felt eye pads with stitched spirals');
  const heart = composeFrame({ ...settings, faceStyle: 'classic' }, { reaction: 'heart', p: 0.5 });
  assert.ok(heart.face.includes('filter="url(#plushPadFuzz)"'), 'heart eyes are felt pads');
  const wow = composeFrame({ ...settings, faceStyle: 'dots' }, { reaction: 'wow', p: 0.5 });
  assert.ok(wow.face.includes('url(#plushGrainPad)'), 'wow mouth is a felt pad');

  for (const faceStyle of Object.keys(faceStyles)) {
    for (const state of Object.keys(states)) {
      for (const colorSet of [{ eyeColor: '#123456', mouthColor: '#ABCDEF' }, { eyeColor: 'auto', mouthColor: 'auto' }]) {
        const svg = composeSvg({ ...settings, faceStyle, state, ...colorSet }, { t: 1.1 });
        assertNoDuplicateAttributes(svg);
        if (colorSet.eyeColor === '#123456') {
          const mouthAlwaysDrawn = faceStyle === 'classic' || faceStyle === 'round' || faceStyle === 'pixel' || faceStyle === 'cheeky';
          if (state === 'sleeping') {
            assert.ok(svg.includes('stroke="#123456"'), faceStyle + ' sleeping eyes use custom colour');
            if (mouthAlwaysDrawn) {
              assert.ok(svg.includes('fill="#ABCDEF"'), faceStyle + ' sleeping mouth uses custom colour');
            }
          } else {
            assert.ok(svg.includes('fill="#123456"'), faceStyle + '/' + state + ' custom eye pad colour');
            if (mouthAlwaysDrawn) {
              assert.ok(svg.includes('#ABCDEF'), faceStyle + '/' + state + ' custom mouth colour');
            }
          }
        }
      }
    }
    for (const reaction of Object.keys(reactions)) {
      const svg = composeSvg({ ...settings, faceStyle }, { reaction, p: 0.5 });
      assertNoDuplicateAttributes(svg);
      assert.ok(svg.includes('id="bb-face"'));
    }
  }
  // Eye colours still follow the automatic contrast rule.
  assert.deepEqual(faceColors({ ...defaults, texture: 'plush', color: '#60CC8B' }), { eye: PLUSH_CREAM, mouth: PLUSH_CREAM });
  assert.deepEqual(faceColors({ ...defaults, texture: 'plush', color: '#B9E937' }), { eye: '#1E2836', mouth: '#1E2836' });
  assert.ok(faceContrast({ ...defaults, texture: 'plush', color: '#B9E937' }).eye >= 4.5, 'light plush bodies keep strong ink contrast');
  assert.ok(faceContrast({ ...defaults, texture: 'plush', color: '#0B1524' }).eye >= 4.5, 'dark plush bodies keep strong cream contrast');
});

test('plush composes cleanly across every shape, state and reaction', () => {
  let count = 0;
  for (const shape of Object.keys(shapes)) {
    for (const state of Object.keys(states)) {
      const options = { t: 1.1 };
      const svg = composeSvg({ ...defaults, texture: 'plush', shape, state }, options);
      assertNoDuplicateAttributes(svg);
      assert.ok(svg.includes('id="bb-plush-fur"'), shape + '/' + state + ' has fur');
      assert.ok(svg.includes('id="bb-plush-halo"'), shape + '/' + state + ' has halo');
      assert.ok(!svg.includes('undefined') && !svg.includes('NaN'));
      assert.equal(svg, composeSvg({ ...defaults, texture: 'plush', shape, state }, options), shape + '/' + state + ' deterministic');
      count++;
    }
    for (const reaction of Object.keys(reactions)) {
      const svg = composeSvg({ ...defaults, texture: 'plush', shape }, { t: 0.5, reaction, p: 0.5 });
      assertNoDuplicateAttributes(svg);
      assert.ok(svg.includes('id="bb-plush-fur"'), shape + '/' + reaction + ' has fur');
      assert.ok(!svg.includes('undefined') && !svg.includes('NaN'));
      count++;
    }
  }
  assert.equal(count, Object.keys(shapes).length * (Object.keys(states).length + Object.keys(reactions).length));
});

test('eye and mouth colours can be customised independently', () => {
  const custom = composeSvg({ ...defaults, faceStyle: 'classic', eyeColor: '#FF00AA', mouthColor: '#00FF00' });
  assert.ok(custom.includes('fill="#FF00AA"'));
  assert.ok(custom.includes('stroke="#00FF00"'));
  assert.notEqual(custom, composeSvg(defaults));
  for (const texture of Object.keys(textures)) {
    for (const state of Object.keys(states)) {
      const svg = composeSvg({
        ...defaults, texture, faceStyle: 'classic', state, eyeColor: '#123456', mouthColor: '#ABCDEF'
      }, { t: 0.9 });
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
    assert.ok(svg.includes('#ABCDEF'));
    assertNoDuplicateAttributes(svg);
  }
  assert.deepEqual(faceColors(defaults), { eye: INK, mouth: INK });
  assert.deepEqual(faceColors({ ...defaults, texture: 'soft', color: '#60CC8B' }), { eye: INK, mouth: INK });
  assert.deepEqual(faceColors({ ...defaults, texture: 'soft', color: '#0B1524' }), { eye: CREAM, mouth: CREAM });
  assert.deepEqual(faceColors({ ...defaults, texture: 'plush' }), { eye: PLUSH_CREAM, mouth: PLUSH_CREAM });
  assert.deepEqual(faceColors({ ...defaults, texture: 'plush', eyeColor: '#123456' }), { eye: '#123456', mouth: PLUSH_CREAM });
  assert.deepEqual(faceColors({ ...defaults, texture: 'plush', color: '#B9E937' }), { eye: '#1E2836', mouth: '#1E2836' });
  assert.deepEqual(faceColors({ ...defaults, texture: 'glass' }), { eye: '#0B1422', mouth: '#0B1422' });
  assert.deepEqual(faceColors({ ...defaults, texture: 'clay' }), { eye: '#F8F1E4', mouth: '#F8F1E4' });
  assert.deepEqual(faceColors({ ...defaults, texture: 'clay', color: '#B9E937' }), { eye: '#1E2836', mouth: '#1E2836' });
  assert.deepEqual(faceColors({ ...defaults, texture: 'gloss' }), { eye: '#FFFFFF', mouth: '#FFFFFF' });
  assert.deepEqual(faceColors({ ...defaults, texture: 'flat' }), { eye: '#1E2836', mouth: '#1E2836' });
  for (const color of PASTELS) {
    const auto = faceColors({ ...defaults, texture: 'soft', color });
    assert.deepEqual(auto, { eye: INK, mouth: INK }, 'soft auto face on ' + color);
    const contrast = faceContrast({ ...defaults, texture: 'soft', color });
    assert.ok(contrast.eye >= 4.5 && contrast.mouth >= 4.5, color + ' soft auto contrast ' + contrast.eye.toFixed(2));
  }
  // Invalid custom colours fall back to the automatic face.
  const fallback = composeSvg({ ...defaults, eyeColor: 'oops', mouthColor: 'zzz' });
  assert.equal(fallback, composeSvg(defaults));
});

test('all sixteen shapes compose cleanly in every texture', () => {
  assert.deepEqual(Object.keys(shapes), ['ball', 'cube', 'egg', 'blob', 'heart', 'star', 'cloud', 'flower', 'clover', 'ghost', 'triangle', 'drop', 'capsule', 'jelly', 'octopus', 'diamond']);
  const paths = new Set();
  for (const shape of Object.keys(shapes)) {
    paths.add(shapePath(shape));
    for (const texture of Object.keys(textures)) {
      const svg = composeSvg({
        ...defaults, shape, texture, eyeColor: '#FF00AA', mouthColor: '#00FF00'
      }, { t: 0.5 });
      assertNoDuplicateAttributes(svg);
      assert.ok(svg.includes('id="bb-body"'));
      assert.ok(!svg.includes('undefined') && !svg.includes('NaN'), shape + '/' + texture + ' has invalid numbers');
    }
  }
  assert.equal(paths.size, Object.keys(shapes).length);
});

test('face styles render distinct finishes and the new bean and dots faces adapt states', () => {
  assert.deepEqual(Object.keys(faceStyles), ['classic', 'bean', 'dots', 'round', 'pixel', 'cheeky']);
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

  const dotsIdle = composeFrame({ ...defaults, faceStyle: 'dots', state: 'idle' }, { t: 0 });
  assert.equal((dotsIdle.face.match(/<ellipse /g) || []).length, 3, 'dots idle has three dots');
  assert.ok(dotsIdle.face.includes('cx="-88"') && dotsIdle.face.includes('cx="0"') && dotsIdle.face.includes('cx="88"'));
  const dotsTalking = composeFrame({ ...defaults, faceStyle: 'dots', state: 'talking' }, { t: 0.2 });
  assert.ok(dotsTalking.face.includes('rx="29"'), 'dots animates the centre dot as a mouth while talking');
  const dotsSleeping = composeFrame({ ...defaults, faceStyle: 'dots', state: 'sleeping' }, { t: 0.2 });
  assert.ok(!dotsSleeping.face.includes('cx="0"'), 'dots hides the centre dot while sleeping');
  const dotsWow = composeFrame({ ...defaults, faceStyle: 'dots' }, { reaction: 'wow', p: 0.5 });
  assert.ok(dotsWow.face.includes('cy="78"'), 'dots reactions can show a mouth');
  const beanSleeping = composeFrame({ ...defaults, faceStyle: 'bean', state: 'sleeping' }, { t: 0.2 });
  assert.ok(!beanSleeping.face.includes('<rect '), 'bean closes its capsule eyes while sleeping');
  const beanHeart = composeFrame({ ...defaults, faceStyle: 'bean' }, { reaction: 'heart', p: 0.5 });
  assert.ok(beanHeart.face.includes('Q 0'), 'bean shows a smile on heart reaction');
  const beanSearching = composeFrame({ ...defaults, faceStyle: 'bean', state: 'searching' }, { t: 0.2 });
  assert.ok(beanSearching.face.includes('<rect '));

  for (const faceStyle of Object.keys(faceStyles)) {
    for (const reaction of Object.keys(reactions)) {
      assertNoDuplicateAttributes(composeSvg({ ...defaults, faceStyle }, { reaction, p: 0.5 }));
    }
    for (const shape of Object.keys(shapes)) {
      assertNoDuplicateAttributes(composeSvg({ ...defaults, faceStyle, shape }, { t: 0.4 }));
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
  const dotsRight = composeFrame({ ...defaults, faceStyle: 'dots' }, { t: 0, gaze: { x: 1, y: 0 } });
  assert.ok(dotsRight.face.includes('cx="-78"') || dotsRight.face.includes('cx="-77.9"'), 'dots eyes follow the cursor');
});

test('avatarFromName is deterministic, always soft pastel and respects contrast', () => {
  const names = ['Orca', 'Escritório', 'Axis Coordenação', 'Axis Captação', 'Vagas', 'Orbee Coordenação', 'Casa', 'Geral', 'Viagem Ilhéus', 'Projeto Câmeras'];
  const seen = new Set();
  const usedShapes = new Set();
  const usedFaces = new Set();
  const usedColors = new Set();
  const usedBackgrounds = new Set();
  for (const name of names) {
    const result = avatarFromName(name);
    assert.deepEqual(avatarFromName(`  ${name.toUpperCase()}  `), result);
    assert.ok(Object.hasOwn(shapes, result.shape));
    assert.equal(result.texture, 'soft');
    assert.ok(['bean', 'dots'].includes(result.faceStyle));
    assert.ok(PASTELS.includes(result.color), result.color);
    assert.ok(result.background === 'noite' || result.background === 'grafite');
    assert.equal(result.eyeColor, 'auto');
    assert.equal(result.mouthColor, 'auto');
    const contrast = faceContrast({ ...defaults, ...result });
    assert.ok(contrast.eye >= 4.5 && contrast.mouth >= 4.5, name + ' generated low contrast ' + contrast.eye);
    seen.add([result.shape, result.faceStyle, result.color].join('|'));
    usedShapes.add(result.shape);
    usedFaces.add(result.faceStyle);
    usedColors.add(result.color);
    usedBackgrounds.add(result.background);
  }
  assert.ok(seen.size >= 8, 'different names should yield varied avatars');
  assert.ok(usedShapes.size >= 5, 'avatar shapes should vary');
  for (const shape of ['cloud', 'flower', 'clover', 'ghost', 'triangle']) assert.ok(usedShapes.has(shape), 'new shape used: ' + shape);
  assert.deepEqual([...usedFaces].sort(), ['bean', 'dots']);
  assert.ok(usedColors.size >= 5, 'avatar colours should vary');
  assert.ok(usedBackgrounds.has('noite'));
  assert.throws(() => avatarFromName('   '));
});

test('contrast helpers warn and suggest readable face colours', () => {
  assert.equal(contrastRatio('#FFFFFF', '#000000').toFixed(1), '21.0');
  for (const color of PASTELS) {
    const suggestion = suggestFaceColor(color);
    assert.ok(contrastRatio(suggestion, color) >= 4.5, color + ' suggests ' + suggestion);
  }
  for (const color of ['#2F8BFF', '#B9E937', '#0D1828', '#FF4F9D', '#272C36']) {
    const suggestion = suggestFaceColor(color);
    assert.ok(contrastRatio(suggestion, color) >= 4.5, color + ' suggests ' + suggestion);
  }
  const low = faceContrast({ ...defaults, texture: 'gloss', color: '#B9E937' });
  assert.ok(low.eye < 2.5 && low.mouth < 2.5, 'white auto face on lime has little contrast');
  assert.deepEqual(faceContrast(defaults), { eye: faceContrast(defaults).eye, mouth: faceContrast(defaults).eye });
  assert.ok(contrastRatio(suggestFaceColor('#2F8BFF'), '#2F8BFF') >= 4.5);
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
  const softFrame = composeFrame(defaults, { t: 0.4 });
  assert.ok(softFrame.face.includes('filter="url(#softFace)"'));
  assert.ok(composeSvg(defaults, { t: 0.4 }).includes('<g id="bb-face">' + softFrame.face + '</g>'));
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

test('every shape works with every texture, state and reaction', () => {
  const shapeList = Object.keys(shapes);
  const textureList = Object.keys(textures);
  const stateList = Object.keys(states);
  const reactionList = Object.keys(reactions);
  let count = 0;
  for (const shape of shapeList) {
    for (const texture of textureList) {
      for (const state of stateList) {
        for (const reaction of reactionList) {
          const svg = composeSvg({ ...defaults, shape, texture, state }, { t: 0.6, reaction, p: 0.5 });
          assert.ok(svg.startsWith('<svg '), shape + '/' + texture + '/' + state + '/' + reaction);
          assert.ok(svg.includes('id="bb-body"'));
          assert.ok(!svg.includes('undefined') && !svg.includes('NaN'));
          assertNoDuplicateAttributes(svg);
          count++;
        }
      }
    }
  }
  assert.equal(count, shapeList.length * textureList.length * stateList.length * reactionList.length);
  assert.ok(count >= 16 * 6 * 6 * 5);
});
