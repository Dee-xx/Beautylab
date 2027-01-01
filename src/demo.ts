import { readFileSync } from 'node:fs';
import { auditCatalog, scorecard, type Shade } from './audit.ts';

const data = JSON.parse(readFileSync(new URL('../data/shades.json', import.meta.url), 'utf8'));
const catalog: Shade[] = data.shades;

console.log('# Shade Equity Audit — demo run');
console.log('');
console.log(`> ${data.note}`);
console.log('');
for (const audit of auditCatalog(catalog)) {
  console.log(scorecard(audit));
}
