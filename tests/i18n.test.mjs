import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LABELS, MESSAGES, createI18n, resolveLocale } from '../panel/i18n.mjs';
import { composeSvg, defaults } from '../panel/scene.mjs';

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

test('translations interpolate variables and localise labels', () => {
  const pt = createI18n('pt-BR');
  const en = createI18n('en');
  assert.equal(pt.shape('heart'), 'Coração');
  assert.equal(en.shape('heart'), 'Heart');
  assert.equal(pt.texture('plush'), 'Pelúcia');
  assert.equal(en.texture('plush'), 'Plush');
  assert.equal(pt.state('sleeping'), 'Dormindo');
  assert.equal(en.state('sleeping'), 'Sleeping');
  assert.equal(en.reaction('dizzy'), 'Dizzy');
  assert.equal(en.background('noite'), 'Midnight');
  assert.equal(pt.background('porDoSol'), 'Pôr do sol');
  assert.equal(en.color('#2F8BFF'), 'Blue');
  assert.equal(en.style('rosa'), 'Plush Pink');
  assert.equal(en.facePreset('cream'), 'Cream');
  assert.equal(en.t('face.preset.aria', { name: 'Cream' }), 'Eyes and mouth: Cream');
  assert.equal(en.t('stage.preview', { shape: 'Ball', texture: 'Plush', state: 'Idle', reaction: ', Heart reaction' }),
    'Animated bot preview: Ball, Plush texture, Idle, Heart reaction');
  assert.equal(pt.t('stage.preview', { shape: 'Bola', texture: 'Pelúcia', state: 'Parado', reaction: '' }),
    'Prévia animada do bot: Bola, textura Pelúcia, Parado');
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
});
