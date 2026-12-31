# LAW-SPEC: Portugal 2026 Annual Municipal Property Tax — IMI (`pt-imi-calc`)

## 1. Metadata & Effective Window
- **App Slug**: `pt-imi-calc`
- **Jurisdiction**: Portugal (PT — Autoridade Tributária e Aduaneira / Municípios)
- **Statute / Scheme**: Código do IMI (CIMI Art. 112, Art. 112.º-A & Art. 120) — Urban Property 0.30%–0.45% of VPT (Municipal Rate), Rural Property 0.80% of VPT, IMI Familiar Deduction (€30 / €70 / €140 for 1 / 2 / 3+ Dependents), & 1/2/3 Installment Thresholds (€100 / €500)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); rounded half-up to 2 decimal places (`r2`).
- **R0 Status**: `DRAFT`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Portal das Finanças (AT) | Código do IMI (Art. 112.º Taxas 0,3 %–0,45 % urbano / 0,8 % rústico; Art. 112.º-A IMI Familiar €30/€70/€140; Art. 120.º Prestações) | https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimi/Pages/codigo-do-imi-indice.aspx |
| S2 | Portal das Finanças (AT) | Consulta de Taxas de IMI por Município (2026) | https://www.portaldasfinancas.gov.pt/pt/main.jsp?body=/imi/consultarTaxasIMI.jsp |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `vptEur` | number | `> 0` | `150000` | *Valor Patrimonial Tributário* (VPT) in EUR. |
| `propertyType` | enum | `urban` \| `rural` | `urban` | `urban`: `0.30%–0.45%` municipal rate; `rural`: fixed `0.80%`. |
| `municipalRatePct` | number | `0.30..0.45` | `0.30` | Municipal urban rate in % (ignored if `rural`). |
| `dependents` | integer | `0..10` | `0` | *IMI Familiar* fixed deduction (primary residence, participating municipalities): `1 -> €30`, `2 -> €70`, `>=3 -> €140`. |

### 3.2 Core Statutory Rules (2026)
1. **Rates (CIMI Art. 112)**: Urban **`0.30% – 0.45%`** (set annually by municipality); Rural **`0.80%`** flat.
2. **IMI Familiar (CIMI Art. 112.º-A)**: Fixed reduction of **`€30`** (1 dependent), **`€70`** (2 dependents), or **`€140`** (3+ dependents).
3. **Installments (CIMI Art. 120)**: `<= €100` -> 1 payment (May); `€100.01–€500` -> 2 payments (May, Nov); `> €500` -> 3 payments (May, Aug, Nov).

### 3.3 Exact Calculation Algorithm
```text
rate = (propertyType == 'rural') ? 0.008 : (municipalRatePct / 100)
imiFamiliar = (propertyType == 'urban') ? (dependents >= 3 ? 140 : dependents == 2 ? 70 : dependents == 1 ? 30 : 0) : 0
annualImiEur = round2(max(0, vptEur * rate - imiFamiliar))
installments = annualImiEur <= 100 ? 1 : annualImiEur <= 500 ? 2 : 3
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Urban VPT €150,000 at 0.30%, 0 dependents -> €450.00, 2 installments)**: `vptEur=150000, propertyType=urban, municipalRatePct=0.30, dependents=0, annualImiEur=450, installments=2` (S1, S2).
2. **Case 2 (Urban VPT €200,000 at 0.45%, 0 dependents -> €900.00, 3 installments)**: `vptEur=200000, propertyType=urban, municipalRatePct=0.45, dependents=0, annualImiEur=900, installments=3` (S1).
3. **Case 3 (Urban VPT €150,000 at 0.30%, 2 dependents -> €450 - €70 = €380.00)**: `vptEur=150000, propertyType=urban, municipalRatePct=0.30, dependents=2, annualImiEur=380` (S1).
4. **Case 4 (Urban VPT €150,000 at 0.30%, 3 dependents -> €450 - €140 = €310.00)**: `vptEur=150000, propertyType=urban, municipalRatePct=0.30, dependents=3, annualImiEur=310` (S1).
5. **Case 5 (Rural VPT €50,000 at 0.80% -> €400.00, 2 installments)**: `vptEur=50000, propertyType=rural, annualImiEur=400, installments=2` (S1).

## 5. Uncertainties & Open Questions
- **Runtime Audit (`MISMATCH`, `MED`)**: Urban IMI (`0.30%–0.45%`), IMI Familiar (`€30`/`€70`/`€140`), and `1`/`2`/`3` installments (`€100`/`€500`) match Spot Checks 1–4, but rural `propertyType` (`0.80%` flat, Spot Check 5) is missing so `0.80%` triggers an urban out-of-range warning.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found urban IMI (0.30%-0.45%), IMI Familiar (€30/€70/€140), and installments match Cases 1-4, but rural 0.80% propertyType (Case 5) is missing. | S1, S2 |
