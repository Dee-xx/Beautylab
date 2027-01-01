# Experiment 1: Shade Equity Audit

**Question:** If a foundation range claims to be inclusive, how well does it
actually serve each skin tone — measured, not marketed?

## Method

1. Represent skin with the 10-point **Monk Skin Tone scale**.
2. For each tone, find the closest shade in a brand's range using
   **CIEDE2000 ΔE** in CIELAB color space (ΔE ≈ 0 is identical; ΔE > 5 is a
   mismatch most people can see).
3. Score the range on:
   - **Close-match coverage** — % of Monk tones with a shade at ΔE ≤ 3
   - **Wearable coverage** — % of Monk tones with a shade at ΔE ≤ 5
   - **Equity gap** — mean best ΔE for Monk 6–10 minus Monk 1–5. A positive
     gap means deeper tones systematically get worse matches.
   - **Equity Score (0–100)** — 50 pts close coverage, 30 wearable, 20 evenness.
4. Report undertone availability per tone band, because a close shade in the
   wrong undertone still reads ashy or orange on skin.

Implementation: `src/audit.ts` (engine), `src/color.ts` (hex → CIELAB →
CIEDE2000), `src/demo.ts` (scorecard printer), `tests/audit.test.ts`.

## Demo findings (approximate data — method demonstration)

Running the audit on the bundled demo dataset (56 shades, 4 brands,
approximate hex colors):

- **Every brand shows the same pattern:** mean best ΔE around 4.4–4.9 for
  Monk 1–5 versus 7.4–7.8 for Monk 6–10 — an equity gap of roughly **2.9 ΔE**.
- **Monk 9 is the worst-served tone in every range** (best ΔE ≈ 10.5), with
  Monk 10 next. The deepest tones are where ranges run out.
- Absolute scores are low across the board because demo hex values are
  approximations and ΔE ≤ 3 is a strict bar. The *relative* pattern — the
  gap, and where it concentrates — is the finding to verify with real data.

## Roadmap

- [ ] Replace approximate hex values with measured swatch colors (photo
      calibration against a color checker) for 5 real ranges
- [ ] Add undertone-adjusted ΔE to the headline score
- [ ] Publish per-brand scorecards with dated methodology
- [ ] User-test scorecards with creators across the Monk scale

## Why this matters

Shade ranges expanded after 2017, but "40 shades" says nothing about how
those shades are distributed. An audit makes distribution visible — for
customers choosing where to spend, and for brands deciding where the next
shade should go.
