'use strict';

// Machine-readable Portugal property tax metadata (R130 / R196).
const LAW_META = Object.freeze({
  region: 'PT',
  taxYear: '2025-2026',
  effectiveFrom: '2025-01-01',
  reviewDue: '2027-01-01',
  authority: 'Autoridade Tributária e Aduaneira (AT) — CIMI & EBF',
  officialUrl: 'https://info.portaldasfinancas.gov.pt/'
});

const STATUTORY_IMI_MIN_BPS = 30; // 0.30%
const STATUTORY_IMI_MAX_BPS = 45; // 0.45%
const EXEMPTION_MAX_VPT_CENTS = 12_500_000; // €125,000.00 (EBF Art. 46.º)
const EXEMPTION_MAX_INCOME_CENTS = 15_330_000; // €153,300.00 (EBF Art. 46.º)
const IMI_FAMILIAR_CENTS = Object.freeze({ 0: 0, 1: 3000, 2: 7000, 3: 14000 }); // €0 / €30 / €70 / €140

const MUNICIPALITY_PRESETS = Object.freeze([
  { id: 'lisboa', name: 'Lisboa', rateBps: 30 },
  { id: 'porto', name: 'Porto', rateBps: 30 },
  { id: 'sintra', name: 'Sintra', rateBps: 30 },
  { id: 'coimbra', name: 'Coimbra', rateBps: 30 },
  { id: 'funchal', name: 'Funchal', rateBps: 30 },
  { id: 'cascais', name: 'Cascais', rateBps: 32 },
  { id: 'braga', name: 'Braga', rateBps: 34 },
  { id: 'faro', name: 'Faro', rateBps: 35 },
  { id: 'almada', name: 'Almada', rateBps: 36 },
  { id: 'gaia', name: 'Vila Nova de Gaia', rateBps: 37 },
  { id: 'custom', name: null, rateBps: null }
]);

const SCENARIOS = Object.freeze({
  lisbonFamily: Object.freeze({
    vptEuros: '185000',
    isPrimaryHome: true,
    municipality: 'lisboa',
    ratePct: '0.30',
    imiFamiliarEnabled: true,
    dependents: 1,
    exemptionClaimed: false,
    householdIncomeEuros: '',
    aimiOwnership: 'individual',
    otherVptEuros: ''
  }),
  starterExempt: Object.freeze({
    vptEuros: '110000',
    isPrimaryHome: true,
    municipality: 'porto',
    ratePct: '0.30',
    imiFamiliarEnabled: true,
    dependents: 0,
    exemptionClaimed: true,
    householdIncomeEuros: '42000',
    aimiOwnership: 'individual',
    otherVptEuros: ''
  }),
  aimiPortfolio: Object.freeze({
    vptEuros: '480000',
    isPrimaryHome: true,
    municipality: 'cascais',
    ratePct: '0.32',
    imiFamiliarEnabled: true,
    dependents: 2,
    exemptionClaimed: false,
    householdIncomeEuros: '',
    aimiOwnership: 'individual',
    otherVptEuros: '270000'
  })
});

function parseUtcDateMs(isoDate) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate || '').trim());
  if (!m) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

function isLawReviewDue(meta = LAW_META, nowMs = Date.now()) {
  const dueMs = parseUtcDateMs(meta && meta.reviewDue);
  if (!Number.isFinite(dueMs)) return false;
  const d = new Date(nowMs);
  const todayUtcMs = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  return todayUtcMs > dueMs;
}

function parseLocaleDecimal(raw) {
  const cleaned = String(raw ?? '').trim().replace(/\s+/g, '').replace(/€/g, '');
  if (!cleaned) return null;
  // Support both "185,000.50" / "185.000,50" / "0,32" / "0.32"
  let normalized = cleaned;
  const hasComma = normalized.includes(',');
  const hasDot = normalized.includes('.');
  if (hasComma && hasDot) {
    if (normalized.lastIndexOf(',') > normalized.lastIndexOf('.')) {
      normalized = normalized.replaceAll('.', '').replace(',', '.');
    } else {
      normalized = normalized.replaceAll(',', '');
    }
  } else if (hasComma) {
    const parts = normalized.split(',');
    if (parts.length === 2 && parts[1].length <= 2) {
      normalized = parts[0] + '.' + parts[1];
    } else if (parts.every((p, idx) => idx === 0 ? /^\d{1,3}$/.test(p) : /^\d{3}$/.test(p))) {
      normalized = parts.join('');
    } else {
      normalized = normalized.replace(',', '.');
    }
  } else if (hasDot) {
    const parts = normalized.split('.');
    if (parts.length > 2 && parts.slice(1).every(p => /^\d{3}$/.test(p))) {
      normalized = parts.join('');
    }
  }
  if (!/^\d+(?:\.\d+)?$/.test(normalized)) return NaN;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : NaN;
}

function parseEuroToCents(raw) {
  const value = parseLocaleDecimal(raw);
  if (value === null) return 0;
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value * 100);
}

function parseOptionalEuroToCents(raw) {
  if (!String(raw ?? '').trim()) return null;
  const value = parseLocaleDecimal(raw);
  if (value === null || !Number.isFinite(value) || value < 0) return null;
  return Math.round(value * 100);
}

function parseRateToBps(raw) {
  const value = parseLocaleDecimal(raw);
  if (value === null || !Number.isFinite(value)) return STATUTORY_IMI_MIN_BPS;
  const bps = Math.round(value * 100);
  return Math.max(0, Math.min(200, bps));
}

function formatEuroCents(cents, lang = 'en') {
  const safe = Number.isFinite(cents) ? Math.round(cents) : 0;
  const locale = lang === 'pt' ? 'pt-PT' : 'en-IE';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(safe / 100);
  } catch {
    return '€' + (safe / 100).toFixed(2);
  }
}

function formatPctFromBps(bps) {
  return (bps / 100).toFixed(2) + '%';
}

function splitInstallmentsExact(totalCents, months, year) {
  const count = months.length;
  if (totalCents <= 0 || count === 0) return [];
  const base = Math.floor(totalCents / count);
  const remainder = totalCents % count;
  return months.map((monthIndex, idx) => {
    // Place remainder cents on earliest installment(s) so exact sum === totalCents.
    const cents = base + (idx < remainder ? 1 : 0);
    const lastDay = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    return {
      monthIndex,
      dueDateUtcMs: Date.UTC(year, monthIndex, lastDay),
      cents
    };
  });
}

function computeAimi(aggregateVptCents, ownership) {
  if (aggregateVptCents <= 0) {
    return {
      ownership,
      allowanceCents: ownership === 'joint' ? 120_000_000 : ownership === 'company' ? 0 : 60_000_000,
      taxableCents: 0,
      aimiCents: 0,
      brackets: []
    };
  }
  if (ownership === 'company') {
    const taxCents = Math.round(aggregateVptCents * 40 / 10000);
    return {
      ownership,
      allowanceCents: 0,
      taxableCents: aggregateVptCents,
      aimiCents: taxCents,
      brackets: [
        { key: 'companyFlat', fromCents: 0, toCents: null, rateBps: 40, baseCents: aggregateVptCents, taxCents }
      ]
    };
  }
  const mult = ownership === 'joint' ? 2 : 1;
  const t1 = 60_000_000 * mult;
  const t2 = 100_000_000 * mult;
  const t3 = 200_000_000 * mult;
  const defs = [
    { key: 'tier1', fromCents: t1, toCents: t2, rateBps: 70 },
    { key: 'tier2', fromCents: t2, toCents: t3, rateBps: 100 },
    { key: 'tier3', fromCents: t3, toCents: null, rateBps: 150 }
  ];
  const brackets = [];
  let aimiCents = 0;
  for (const d of defs) {
    if (aggregateVptCents <= d.fromCents) {
      brackets.push({ ...d, baseCents: 0, taxCents: 0 });
      continue;
    }
    const upper = d.toCents === null ? aggregateVptCents : Math.min(aggregateVptCents, d.toCents);
    const baseCents = Math.max(0, upper - d.fromCents);
    const taxCents = Math.round(baseCents * d.rateBps / 10000);
    aimiCents += taxCents;
    brackets.push({ ...d, baseCents, taxCents });
  }
  return {
    ownership,
    allowanceCents: t1,
    taxableCents: Math.max(0, aggregateVptCents - t1),
    aimiCents,
    brackets
  };
}

function computeImiAndAimi(input, refYear = 2026) {
  const vptCents = parseEuroToCents(input.vptEuros);
  const otherVptCents = parseEuroToCents(input.otherVptEuros);
  const aggregateVptCents = vptCents + otherVptCents;
  const isPrimaryHome = Boolean(input.isPrimaryHome);
  const rateBps = parseRateToBps(input.ratePct);
  const outOfStandardBand = rateBps < STATUTORY_IMI_MIN_BPS || rateBps > STATUTORY_IMI_MAX_BPS;

  const grossImiCents = Math.round(vptCents * rateBps / 10000);

  const exemptionClaimed = Boolean(input.exemptionClaimed);
  const householdIncomeCents = parseOptionalEuroToCents(input.householdIncomeEuros);
  let exemptionReason = 'not_claimed';
  let exemptionEligible = false;
  if (exemptionClaimed) {
    if (!isPrimaryHome) {
      exemptionReason = 'not_hpp';
    } else if (vptCents > EXEMPTION_MAX_VPT_CENTS) {
      exemptionReason = 'vpt_over_125k';
    } else if (householdIncomeCents !== null && householdIncomeCents > EXEMPTION_MAX_INCOME_CENTS) {
      exemptionReason = 'income_over_153k';
    } else if (vptCents > 0) {
      exemptionEligible = true;
      exemptionReason = 'eligible';
    } else {
      exemptionReason = 'zero_vpt';
    }
  }

  const dependents = Math.max(0, Math.min(3, Number(input.dependents) || 0));
  const imiFamiliarRequested = Boolean(input.imiFamiliarEnabled);
  const imiFamiliarApplies = isPrimaryHome && imiFamiliarRequested && !exemptionEligible && vptCents > 0;
  const rawFamiliarCents = imiFamiliarApplies ? (IMI_FAMILIAR_CENTS[dependents] || 0) : 0;
  const imiFamiliarDeductionCents = Math.min(grossImiCents, rawFamiliarCents);

  const netImiCents = exemptionEligible ? 0 : Math.max(0, grossImiCents - imiFamiliarDeductionCents);

  // CIMI Art. 120.º: <= €100 (1 in May), €100.01–€500 (2 in May/Nov), > €500 (3 in May/Aug/Nov)
  let imiMonths = [];
  if (netImiCents > 0) {
    if (netImiCents <= 10_000) imiMonths = [4];
    else if (netImiCents <= 50_000) imiMonths = [4, 10];
    else imiMonths = [4, 7, 10];
  }
  const imiInstallments = splitInstallmentsExact(netImiCents, imiMonths, refYear);

  const ownership = ['individual', 'joint', 'company'].includes(input.aimiOwnership)
    ? input.aimiOwnership
    : 'individual';
  const aimi = computeAimi(aggregateVptCents, ownership);
  const aimiInstallments = splitInstallmentsExact(aimi.aimiCents, aimi.aimiCents > 0 ? [8] : [], refYear);

  const totalAnnualTaxCents = netImiCents + aimi.aimiCents;

  return {
    vptCents,
    otherVptCents,
    aggregateVptCents,
    isPrimaryHome,
    rateBps,
    outOfStandardBand,
    grossImiCents,
    exemption: {
      claimed: exemptionClaimed,
      eligible: exemptionEligible,
      reason: exemptionReason,
      householdIncomeCents
    },
    imiFamiliar: {
      requested: imiFamiliarRequested,
      applies: imiFamiliarApplies,
      dependents,
      deductionCents: imiFamiliarDeductionCents
    },
    netImiCents,
    imiInstallments,
    aimi,
    aimiInstallments,
    totalAnnualTaxCents
  };
}

function escapeCsvCell(value) {
  let s = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  if (/[",\r\n]/.test(s)) return '"' + s.replaceAll('"', '""') + '"';
  return s;
}

function buildCsvReport(rows) {
  const lines = rows.map(row => row.map(escapeCsvCell).join(','));
  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}

if (typeof module !== 'undefined') {
  module.exports = {
    LAW_META,
    MUNICIPALITY_PRESETS,
    SCENARIOS,
    STATUTORY_IMI_MIN_BPS,
    STATUTORY_IMI_MAX_BPS,
    EXEMPTION_MAX_VPT_CENTS,
    EXEMPTION_MAX_INCOME_CENTS,
    IMI_FAMILIAR_CENTS,
    parseUtcDateMs,
    isLawReviewDue,
    parseLocaleDecimal,
    parseEuroToCents,
    parseOptionalEuroToCents,
    parseRateToBps,
    formatEuroCents,
    formatPctFromBps,
    splitInstallmentsExact,
    computeAimi,
    computeImiAndAimi,
    escapeCsvCell,
    buildCsvReport
  };
}
