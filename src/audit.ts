import { hexToLab, deltaE2000 } from './color.ts';

export type Undertone = 'warm' | 'cool' | 'neutral' | 'olive';

export interface Shade {
  id: string;
  brand: string;
  product: string;
  shade: string;
  undertone: Undertone;
  finish: string;
  hex: string;
  monkBand: number;
}

/** Monk Skin Tone scale representative hex values (approximate). */
export const MONK_TONES: { tone: number; hex: string }[] = [
  { tone: 1, hex: '#F6EDE4' }, { tone: 2, hex: '#F3E7DB' },
  { tone: 3, hex: '#F7EAD0' }, { tone: 4, hex: '#EADABA' },
  { tone: 5, hex: '#D7BD96' }, { tone: 6, hex: '#A07E56' },
  { tone: 7, hex: '#825C43' }, { tone: 8, hex: '#604134' },
  { tone: 9, hex: '#3A312A' }, { tone: 10, hex: '#292420' },
];

/**
 * A ΔE (CIEDE2000) at or below this is a close perceptual match —
 * roughly "this shade disappears into the skin." Above 5, most people
 * can see the mismatch.
 */
export const CLOSE_MATCH_DE = 3;
export const WEARABLE_DE = 5;

export interface ToneResult {
  tone: number;
  bestDeltaE: number;
  bestShade: string;
  undertonesAvailable: Undertone[];
}

export interface BrandAudit {
  brand: string;
  shadeCount: number;
  tones: ToneResult[];
  /** % of the 10 Monk tones with a close match (ΔE <= 3). */
  closeCoverage: number;
  /** % of the 10 Monk tones with a wearable match (ΔE <= 5). */
  wearableCoverage: number;
  /** Mean best ΔE for Monk 1-5 vs 6-10; the equity gap is the story. */
  lightMeanDE: number;
  deepMeanDE: number;
  equityGap: number;
  worstTone: ToneResult;
  /** 0-100 composite: coverage first, then how evenly quality is spread. */
  equityScore: number;
}

const round2 = (n: number) => Number(n.toFixed(2));
const mean = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;

export function auditBrand(brand: string, shades: Shade[]): BrandAudit {
  const tones: ToneResult[] = MONK_TONES.map(({ tone, hex }) => {
    const skinLab = hexToLab(hex);
    let best: Shade | null = null;
    let bestDE = Infinity;
    for (const shade of shades) {
      const dE = deltaE2000(skinLab, hexToLab(shade.hex));
      if (dE < bestDE) { bestDE = dE; best = shade; }
    }
    const undertonesAvailable = [...new Set(
      shades.filter((s) => s.monkBand === tone).map((s) => s.undertone),
    )];
    return {
      tone,
      bestDeltaE: round2(bestDE),
      bestShade: best ? `${best.product} ${best.shade}` : 'none',
      undertonesAvailable,
    };
  });

  const closeCoverage = tones.filter((t) => t.bestDeltaE <= CLOSE_MATCH_DE).length * 10;
  const wearableCoverage = tones.filter((t) => t.bestDeltaE <= WEARABLE_DE).length * 10;
  const lightMeanDE = round2(mean(tones.slice(0, 5).map((t) => t.bestDeltaE)));
  const deepMeanDE = round2(mean(tones.slice(5).map((t) => t.bestDeltaE)));
  const equityGap = round2(deepMeanDE - lightMeanDE);
  const worstTone = tones.reduce((a, b) => (b.bestDeltaE > a.bestDeltaE ? b : a));

  // Score: 50 pts for close coverage, 30 for wearable coverage,
  // 20 for evenness (full marks at no gap, zero at a gap of 5+ ΔE).
  const evenness = Math.max(0, 20 - Math.max(0, equityGap) * 4);
  const equityScore = Math.round(closeCoverage * 0.5 + wearableCoverage * 0.3 + evenness);

  return {
    brand, shadeCount: shades.length, tones,
    closeCoverage, wearableCoverage,
    lightMeanDE, deepMeanDE, equityGap, worstTone, equityScore,
  };
}

/** Audit every brand in a catalog, ranked by equity score. */
export function auditCatalog(catalog: Shade[]): BrandAudit[] {
  const byBrand = new Map<string, Shade[]>();
  for (const shade of catalog) {
    const list = byBrand.get(shade.brand) ?? [];
    list.push(shade);
    byBrand.set(shade.brand, list);
  }
  return [...byBrand.entries()]
    .map(([brand, shades]) => auditBrand(brand, shades))
    .sort((a, b) => b.equityScore - a.equityScore);
}

/** Render one brand's audit as a Markdown scorecard. */
export function scorecard(audit: BrandAudit): string {
  const rows = audit.tones.map((t) =>
    `| Monk ${t.tone} | ${t.bestDeltaE.toFixed(2)} | ${t.bestShade} | ${t.undertonesAvailable.join(', ') || '—'} |`,
  );
  return [
    `## ${audit.brand} — Equity Score ${audit.equityScore}/100`,
    '',
    `- Shades audited: ${audit.shadeCount}`,
    `- Close-match coverage (ΔE ≤ ${CLOSE_MATCH_DE}): ${audit.closeCoverage}% of Monk tones`,
    `- Wearable coverage (ΔE ≤ ${WEARABLE_DE}): ${audit.wearableCoverage}% of Monk tones`,
    `- Mean best ΔE, Monk 1–5: ${audit.lightMeanDE} · Monk 6–10: ${audit.deepMeanDE} · equity gap: ${audit.equityGap}`,
    `- Worst-served tone: Monk ${audit.worstTone.tone} (best ΔE ${audit.worstTone.bestDeltaE})`,
    '',
    '| Skin tone | Best ΔE | Closest shade | Undertones in band |',
    '|---|---|---|---|',
    ...rows,
    '',
  ].join('\n');
}
