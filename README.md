# BeautyLab

Beauty-tech experiments for inclusive shade matching, by **Chimdindu Okenyi** —
computer science student at Alabama A&M University and founder of RoseGlow.

Most shade-matching tools ask *"which shade is closest to you?"*
BeautyLab asks the harder question first: **does this range actually serve
every skin tone — and can we prove it with numbers?**

## Experiments

### 1. Shade Equity Audit (`experiments/shade-equity-audit/`)
Audits a foundation range against all 10 Monk Skin Tones using CIEDE2000 ΔE
color distance: close-match coverage, wearable coverage, and the equity gap
between how well light tones (Monk 1–5) and deep tones (Monk 6–10) are served.
See the experiment README for methodology and findings.

*Planned next: lace tint + wig shade matching, sunscreen white-cast testing.*

## Run it

```sh
npm test   # unit tests for the audit engine
npm run demo   # print brand scorecards from the demo dataset
```

## Honesty note

The bundled dataset (`data/shades.json`) uses approximate shade colors for
prototyping and is not affiliated with the listed brands. Scores from it
demonstrate the method and relative patterns — they are not verified claims
about any brand's real products. The roadmap replaces approximate hex values
with measured swatch data.

## Background

This work grows out of my research on AI-driven cosmetic matching for diverse
skin tones, undertones, and skin conditions including vitiligo, and my
RoseGlow prototype. Wrong shades mean returns, abandoned carts, and exclusion —
especially for deeper skin tones. BeautyLab is where I test, in public, what
"inclusive" actually measures.
