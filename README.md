# PT IMI Property Tax Calc

A calm, 100% local and offline Portugal property tax calculator covering annual **IMI** (Imposto Municipal sobre Imóveis), **IMI Familiar** child deductions, **3-year primary home exemption**, **AIMI** wealth surcharge, and official installment schedules.

## Features

- **Annual IMI (CIMI Art. 112)**: Integer-cent calculation of `VPT × Municipal Rate` (0.30%–0.45% standard urban band) with presets for major Portuguese municipalities (Lisboa, Porto, Sintra, Coimbra, Funchal, Cascais, Braga, Faro, Almada, Vila Nova de Gaia) plus custom rate input.
- **IMI Familiar (CIMI Art. 112-A)**: Automatic fixed deductions for primary permanent residences (`Habitação Própria Permanente` — HPP): **€30** (1 dependent), **€70** (2 dependents), or **€140** (3+ dependents), floored at €0.00.
- **3-Year Primary Home Exemption (EBF Art. 46)**: Validates eligibility against the statutory **VPT ≤ €125,000** and **gross household income ≤ €153,300** limits, showing clear reasons when ineligible.
- **AIMI Surcharge (CIMI Art. 135-A–135-H)**: Computes progressive AIMI across aggregate residential/building-land VPT (`0.7%`, `1.0%`, `1.5%`) above **€600,000** (individual) or **€1,200,000** (joint filing), plus **0.40%** flat corporate mode.
- **Official Installment Schedule (CIMI Art. 120)**: Splits net IMI with exact integer-cent conservation into 1 installment (May, `≤ €100`), 2 installments (May & November, `≤ €500`), or 3 installments (May, August & November, `> €500`), plus September AIMI when applicable.
- **A4 Print, Copy & CSV Export**: Print-ready A4 tax breakdown (`@media print`), clipboard summary copy, and UTF-8 BOM CSV export with formula-injection protection.
- **Bilingual (`pt` / `en`) & Offline**: Automatic browser primary-language detection with English fallback, standalone `offline.html` download (`Ctrl+S` / `⌘S`), and zero server uploads.

## Disclaimer

For local calculation reference only — not formal legal or tax advice. Legal basis: Portugal CIMI, Estatuto dos Benefícios Fiscais (EBF Art. 46), and 2025–2026 municipal rates published by Autoridade Tributária e Aduaneira (AT).

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/pt-imi-calc/` without URL parameters, fragments, or user input. Local previews, offline launches, and downloaded HTML files skip counting.

## Development

Use Node.js 22.15+ or 24+ and Git from the project root:

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node ../webapp-kit/tools/stability-lint.mjs pt-imi-calc --strict
node ../webapp-kit/tools/stability-smoke.mjs pt-imi-calc
node tools/preview.mjs
```

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
