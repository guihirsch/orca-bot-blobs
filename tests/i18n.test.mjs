import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LABELS, MESSAGES, createI18n, resolveLocale } from '../panel/i18n.mjs';
import {
  composeSvg, defaults, shapes, textures, faceStyles, states, reactions, colors, solids, gradients
} from '../panel/scene.mjs';

test('locale resolution maps Portuguese to pt-BR and everything else to English', () => {
  assert.equal(resolveLocale('pt-BR'), 'pt-BR');
  assert.equal(resolveLocale('pt-PT'), 'pt-BR');
  assert.equal(resolveLocale('pt'), 'pt-BR');
  assert.equal(resolveLocale('en-US'), 'en');
  assert.equal(resolveLocale('es-AR'), 'en');
  assert.equal(resolveLocale(''), 'en');
  assert.equal(resolveLocale(undefined), 'en');
  assert.equal(createI18n('en-US').locale, 'en');
  assert.equal(createI18n('pt-PT').locale, 'pt-BR');
});

test('both locales define every message, label and HTML translation key', () => {
  const ptKeys = Object.keys(MESSAGES['pt-BR']).sort();
  const enKeys = Object.keys(MESSAGES.en).sort();
  assert.deepEqual(enKeys, ptKeys);
  for (const key of ptKeys) {
    assert.ok(MESSAGES['pt-BR'][key].trim().length > 0, 'empty pt-BR ' + key);
    assert.ok(MESSAGES.en[key].trim().length > 0, 'empty en ' + key);
  }
  for (const category of Object.keys(LABELS)) {
    for (const [id, row] of Object.entries(LABELS[category])) {
      assert.equal(row.length, 2, category + '.' + id);
      assert.ok(row[0] && row[1], category + '.' + id);
    }
  }
  const html = readFileSync(new URL('../panel/index.html', import.meta.url), 'utf8');
  const keys = new Set([...html.matchAll(/data-i18n(?:-title|-aria-label|-placeholder)?="([^"]+)"/g)].map(m => m[1]));
  assert.ok(keys.size > 20);
  for (const key of keys) {
    assert.ok(key in MESSAGES['pt-BR'], 'pt-BR missing ' + key);
    assert.ok(key in MESSAGES.en, 'en missing ' + key);
  }
  for (const locale of ['pt-BR', 'en']) {
    const i18n = createI18n(locale);
    for (const key of keys) assert.ok(i18n.t(key).length > 0, locale + ' empty ' + key);
    for (const category of Object.keys(LABELS)) {
      for (const id of Object.keys(LABELS[category])) {
        const value = i18n[category === 'faces' ? 'facePreset' : category === 'styles' ? 'style' : category === 'faceStyles' ? 'faceStyle' : category === 'colors' ? 'color' : category === 'backgrounds' ? 'background' : category.slice(0, -1)](id);
        assert.ok(value && value !== id, locale + ' label ' + category + '.' + id);
      }
    }
  }
});

test('every scene option, colour, background and ready style has PT and EN labels', () => {
  for (const [category, ids] of [
    ['shapes', Object.keys(shapes)],
    ['textures', Object.keys(textures)],
    ['faceStyles', Object.keys(faceStyles)],
    ['states', Object.keys(states)],
    ['reactions', Object.keys(reactions)],
    ['colors', colors.map(([, hex]) => hex)],
    ['backgrounds', [...Object.keys(solids), ...Object.keys(gradients), 'custom', 'transparent']]
  ]) {
    for (const id of ids) {
      const row = LABELS[category][id];
      assert.ok(row && row.length === 2 && row[0] && row[1], category + '.' + id + ' missing label');
    }
  }
  for (const id of Object.keys(LABELS.colors)) assert.ok(colors.some(([, hex]) => hex === id), 'stale colour label ' + id);
  for (const id of Object.keys(LABELS.shapes)) assert.ok(Object.hasOwn(shapes, id), 'stale shape label ' + id);
  for (const id of Object.keys(LABELS.textures)) assert.ok(Object.hasOwn(textures, id), 'stale texture label ' + id);
  for (const id of Object.keys(LABELS.faceStyles)) assert.ok(Object.hasOwn(faceStyles, id), 'stale face style label ' + id);
  assert.deepEqual(Object.keys(LABELS.shapes), Object.keys(shapes), 'shape labels follow the scene order');
  assert.ok(Object.keys(shapes).length >= 16, 'at least 16 shapes have labels');
  const app = readFileSync(new URL('../panel/app.mjs', import.meta.url), 'utf8');
  const styleIds = [...app.matchAll(/\{ id: '([a-z]+)', patch: \{ shape:/g)].map(m => m[1]);
  assert.equal(styleIds.length, 6);
  assert.deepEqual(styleIds, ['menta', 'nuvem', 'trevo', 'flor', 'fantasma', 'triangulo']);
  assert.deepEqual(Object.keys(LABELS.styles).sort(), [...styleIds].sort());
  for (const id of styleIds) {
    assert.ok(LABELS.styles[id][0] && LABELS.styles[id][1], 'style label ' + id);
  }
});

test('translations interpolate variables and localise labels', () => {
  const pt = createI18n('pt-BR');
  const en = createI18n('en');
  assert.equal(pt.shape('heart'), 'Coração');
  assert.equal(en.shape('heart'), 'Heart');
  assert.equal(pt.shape('cloud'), 'Nuvem');
  assert.equal(en.shape('cloud'), 'Cloud');
  assert.equal(pt.shape('flower'), 'Flor');
  assert.equal(en.shape('clover'), 'Clover');
  assert.equal(pt.shape('triangle'), 'Triângulo');
  assert.equal(pt.shape('drop'), 'Gota');
  assert.equal(en.shape('drop'), 'Drop');
  assert.equal(pt.shape('capsule'), 'Cápsula');
  assert.equal(en.shape('capsule'), 'Capsule');
  assert.equal(pt.shape('jelly'), 'Medusa');
  assert.equal(en.shape('jelly'), 'Jellyfish');
  assert.equal(pt.shape('octopus'), 'Polvo');
  assert.equal(en.shape('octopus'), 'Octopus');
  assert.equal(pt.shape('diamond'), 'Losango');
  assert.equal(en.shape('diamond'), 'Diamond');
  assert.equal(pt.texture('soft'), 'Soft 3D');
  assert.equal(en.texture('soft'), 'Soft 3D');
  assert.equal(pt.texture('plush'), 'Pelúcia');
  assert.equal(en.texture('plush'), 'Plush');
  assert.equal(pt.faceStyle('bean'), 'Feijão');
  assert.equal(en.faceStyle('bean'), 'Bean');
  assert.equal(pt.faceStyle('dots'), 'Pontos');
  assert.equal(en.faceStyle('dots'), 'Dots');
  assert.equal(pt.state('sleeping'), 'Dormindo');
  assert.equal(en.state('sleeping'), 'Sleeping');
  assert.equal(en.reaction('dizzy'), 'Dizzy');
  assert.equal(en.background('noite'), 'Midnight');
  assert.equal(pt.background('porDoSol'), 'Pôr do sol');
  assert.equal(en.color('#2F8BFF'), 'Blue');
  assert.equal(en.color('#60CC8B'), 'Mint');
  assert.equal(pt.color('#EE7648'), 'Coral');
  assert.equal(en.style('menta'), 'Mint Squircle');
  assert.equal(pt.style('nuvem'), 'Nuvem Rosa');
  assert.equal(en.style('fantasma'), 'Turquoise Ghost');
  assert.equal(en.facePreset('cream'), 'Cream');
  assert.equal(en.t('face.preset.aria', { name: 'Cream' }), 'Eyes and mouth: Cream');
  assert.equal(en.t('stage.preview', { shape: 'Cloud', texture: 'Soft 3D', state: 'Idle', reaction: ', Heart reaction' }),
    'Animated bot preview: Cloud, Soft 3D texture, Idle, Heart reaction');
  assert.equal(pt.t('stage.preview', { shape: 'Nuvem', texture: 'Soft 3D', state: 'Parado', reaction: '' }),
    'Prévia animada do bot: Nuvem, textura Soft 3D, Parado');
  assert.equal(en.t('status.saveFailed', { error: 'disk full' }), 'Could not save. disk full');
  assert.equal(en.t('missing.key'), 'missing.key');
});

test('SVG titles follow the locale', () => {
  const settings = { ...defaults, shape: 'heart', texture: 'plush', state: 'sleeping' };
  assert.ok(composeSvg(settings).includes('<title>Bot Blob Coração · Pelúcia — Dormindo</title>'));
  assert.ok(composeSvg(settings, { locale: 'pt-BR' }).includes('<title>Bot Blob Coração · Pelúcia — Dormindo</title>'));
  assert.ok(composeSvg(settings, { locale: 'en' }).includes('<title>Bot Blob Heart · Plush — Sleeping</title>'));
  assert.ok(composeSvg(settings, { locale: 'en-US' }).includes('<title>Bot Blob Heart · Plush — Sleeping</title>'));
  assert.ok(composeSvg({ ...defaults, shape: 'star', texture: 'glass' }, { reaction: 'party', p: 0.4, locale: 'en' })
    .includes('<title>Bot Blob Star · Glass — Party</title>'));
  assert.ok(composeSvg(defaults).includes('<title>Bot Blob Nuvem · Soft 3D — Parado</title>'));
  assert.ok(composeSvg(defaults, { locale: 'en' }).includes('<title>Bot Blob Cloud · Soft 3D — Idle</title>'));
  assert.ok(composeSvg({ ...defaults, shape: 'clover', faceStyle: 'dots' }, { reaction: 'laugh', p: 0.5, locale: 'en' })
    .includes('<title>Bot Blob Clover · Soft 3D — Laugh</title>'));
});
