import { test } from 'node:test';
import assert from 'node:assert/strict';
import { auditBrand, auditCatalog, MONK_TONES, type Shade } from '../src/audit.ts';

const shade = (hex: string, monkBand: number, name = 'S'): Shade => ({
  id: name, brand: 'TestBrand', product: 'Foundation', shade: name,
  undertone: 'neutral', finish: 'matte', hex, monkBand,
});

test('a catalog matching every Monk tone exactly scores 100', () => {
  const perfect = MONK_TONES.map(({ tone, hex }) => shade(hex, tone, `T${tone}`));
  const audit = auditBrand('TestBrand', perfect);
  assert.equal(audit.closeCoverage, 100);
  assert.equal(audit.equityGap, 0);
  assert.equal(audit.equityScore, 100);
});

test('a light-only range exposes a deep-tone equity gap', () => {
  const lightOnly = MONK_TONES.slice(0, 5).map(({ tone, hex }) => shade(hex, tone, `T${tone}`));
  const audit = auditBrand('TestBrand', lightOnly);
  assert.ok(audit.deepMeanDE > audit.lightMeanDE);
  assert.ok(audit.equityGap > 3);
  assert.ok(audit.worstTone.tone >= 9);
  assert.ok(audit.equityScore < 60);
});

test('auditCatalog groups by brand and ranks by score', () => {
  const catalog: Shade[] = [
    ...MONK_TONES.map(({ tone, hex }) => ({ ...shade(hex, tone), brand: 'Inclusive' })),
    { ...shade('#F6EDE4', 1), brand: 'Narrow' },
  ];
  const audits = auditCatalog(catalog);
  assert.equal(audits.length, 2);
  assert.equal(audits[0].brand, 'Inclusive');
  assert.ok(audits[0].equityScore > audits[1].equityScore);
});
