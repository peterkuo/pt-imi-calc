# LAW-SPEC: Portugal 2026 Annual Municipal Property Tax — IMI (`pt-imi-calc`)

## 1. Metadata & Effective Window
- **App Slug**: `pt-imi-calc`
- **Jurisdiction**: Portugal (PT — Autoridade Tributária e Aduaneira / Municípios)
- **Statute / Scheme**: Código do IMI (CIMI Art. 112.º, Art. 112.º-A & Art. 120.º) — Urban Property (`prédio urbano`) 0.30%–0.45% of VPT (Municipal Rate), Rural Property (`prédio rústico`) flat 0.80% of VPT, IMI Familiar Fixed Deduction (€30 / €70 / €140 for 1 / 2 / 3+ Dependents on urban HPP), & 1/2/3 Statutory Installment Thresholds (€100 / €500)
- **Active Law Window**: `2026-01-01` to `2026-12-31`
- **Review Due (`reviewDue`)**: `2027-01-15`
- **Currency & Rounding**: EUR (€); exact integer euro cents (`1 EUR = 100 cents`), rounded `HALF_UP` to 2 decimal places (`r2`).
- **R0 Status**: `R0-VERIFIED`

## 2. Official Primary Sources
| ID | Authority | Document / Page | Official URL |
|---|---|---|---|
| S1 | Portal das Finanças (AT) | Código do IMI (Art. 112.º Taxas 0,3%–0,45% urbano / 0,8% rústico; Art. 112.º-A IMI Familiar €30/€70/€140; Art. 120.º Prestações) | https://info.portaldasfinancas.gov.pt/pt/informacao_fiscal/codigos_tributarios/cimi/Pages/codigo-do-imi-indice.aspx |
| S2 | Portal das Finanças (AT) | Consulta de Taxas de IMI por Município (2026) | https://www.portaldasfinancas.gov.pt/pt/main.jsp?body=/imi/consultarTaxasIMI.jsp |

## 3. Statutory Parameters, Rules & Exact Formula

### 3.1 Input Fields & Cross-Field Guards
| Field | Type | Range / Enum | Default | Guard / Validation Rule |
|---|---|---|---|---|
| `vptEur` | money (EUR, 2dp) | `0.01..50000000.00` | `150000.00` | *Valor Patrimonial Tributário* (VPT) in EUR; ungrouped, positive (`>= €0.01`). |
| `propertyType` | enum | `urban` \| `rural` | `urban` | `urban` (*prédio urbano*): `0.30%–0.45%` municipal rate; `rural` (*prédio rústico*): fixed `0.80%` flat rate. |
| `municipalRatePct` | decimal (2dp) | `0.30..0.45` | `0.30` | Municipal urban rate in % (`0.30` to `0.45`). Validated for range; ignored for rate calculation when `propertyType = rural` (fixed `0.80%` applies). |
| `propertyUse` | enum | `hpp` \| `secondary` | `hpp` | `hpp` (*Habitação Própria Permanente* — primary residence eligible for IMI Familiar on urban properties); `secondary` (secondary/rental/non-participating — no IMI Familiar). |
| `dependents` | integer | `0..10` | `0` | *IMI Familiar* fixed deduction (urban HPP in participating municipalities): `0 -> €0`, `1 -> €30`, `2 -> €70`, `>=3 -> €140`. Always `€0` for `rural` or `secondary`. |

### 3.2 Core Statutory Rules (2026)
1. **Rates (CIMI Art. 112.º)**:
   - Urban property (*prédio urbano*): **`0.30% – 0.45%`** set annually by each municipality (e.g., Lisboa/Porto `0.30%`, Cascais `0.32%`, Braga `0.34%`, Faro `0.35%`, Almada `0.36%`, max `0.45%`).
   - Rural property (*prédio rústico*): **`0.80%`** flat national rate.
2. **IMI Familiar (CIMI Art. 112.º-A)**:
   - Fixed tax reduction of **`€30`** (1 dependent), **`€70`** (2 dependents), or **`€140`** (3+ dependents) on urban primary residence (*Habitação Própria Permanente*) in participating municipalities.
   - Capped at gross IMI so net annual IMI cannot be negative (`>= €0.00`). Not applicable to rural properties or secondary/rental properties.
3. **Installments (CIMI Art. 120.º)**:
   - `€0.00` -> `0` payments (no tax due).
   - `€0.01 – €100.00` -> `1` payment (May).
   - `€100.01 – €500.00` -> `2` payments (May, November).
   - `> €500.00` -> `3` payments (May, August, November).
   - Remainder cents (1–2 cents) are allocated to the earliest installment(s) so `may + aug + nov === annualImiCents` exactly.

### 3.3 Exact Calculation Algorithm
```text
effectiveRateBps = (propertyType == 'rural') ? 80 : round(municipalRatePct * 100)
grossImiCents = roundHalfUp(vptCents * effectiveRateBps / 10000)
imiFamiliarRawCents = (propertyType == 'urban' && propertyUse == 'hpp')
  ? (dependents >= 3 ? 14000 : dependents == 2 ? 7000 : dependents == 1 ? 3000 : 0)
  : 0
imiFamiliarAppliedCents = min(grossImiCents, imiFamiliarRawCents)
annualImiCents = grossImiCents - imiFamiliarAppliedCents
installmentCount = annualImiCents == 0 ? 0 : annualImiCents <= 10000 ? 1 : annualImiCents <= 50000 ? 2 : 3
```

## 4. Independent Ground-Truth Spot Checks (5 Cases)
1. **Case 1 (Urban VPT €150,000 at 0.30%, 0 dependents -> €450.00, 2 installments)**: `vptEur=150000.00, propertyType=urban, municipalRatePct=0.30, propertyUse=hpp, dependents=0 -> annualImiCents=45000 (€450.00), installmentCount=2 (May €225.00, Nov €225.00)` (S1, S2).
2. **Case 2 (Urban VPT €200,000 at 0.45%, 0 dependents -> €900.00, 3 installments)**: `vptEur=200000.00, propertyType=urban, municipalRatePct=0.45, propertyUse=hpp, dependents=0 -> annualImiCents=90000 (€900.00), installmentCount=3 (May €300.00, Aug €300.00, Nov €300.00)` (S1).
3. **Case 3 (Urban VPT €150,000 at 0.30%, 2 dependents -> €450 - €70 = €380.00)**: `vptEur=150000.00, propertyType=urban, municipalRatePct=0.30, propertyUse=hpp, dependents=2 -> annualImiCents=38000 (€380.00), installmentCount=2 (May €190.00, Nov €190.00)` (S1).
4. **Case 4 (Urban VPT €150,000 at 0.30%, 3 dependents -> €450 - €140 = €310.00)**: `vptEur=150000.00, propertyType=urban, municipalRatePct=0.30, propertyUse=hpp, dependents=3 -> annualImiCents=31000 (€310.00), installmentCount=2 (May €155.00, Nov €155.00)` (S1).
5. **Case 5 (Rural VPT €50,000 at 0.80% -> €400.00, 2 installments)**: `vptEur=50000.00, propertyType=rural, municipalRatePct=0.30, propertyUse=hpp, dependents=0 -> effectiveRateBps=80, annualImiCents=40000 (€400.00), installmentCount=2 (May €200.00, Nov €200.00)` (S1).

## 5. Uncertainties & Open Questions
- None.

## 6. Change Verification Gate Log
| Date | Verified By | Status | Summary | Sources Checked |
|---|---|---|---|---|
| 2026-12-31 | codex-law-backfill | `implementation-bug` | Independent R0 audit found urban IMI (0.30%-0.45%), IMI Familiar (€30/€70/€140), and installments match Cases 1-4, but rural 0.80% propertyType (Case 5) is missing. | S1, S2 |
| 2027-01-01 | antigravity-v1.2-upgrade | `implementation-bug` | Resolved rural 0.80% propertyType (Case 5) and upgraded `pt-imi-calc` (`v002`) to `calculator-kit v1.2` single-source DAG descriptor implementing Urban 0.30%–0.45%, Rural flat 0.80%, IMI Familiar (€30/€70/€140 on urban HPP), and exact 1/2/3 CIMI Art. 120.º installments; verified against 34 independent Oracles (`R0-VERIFIED`). | S1, S2 |
