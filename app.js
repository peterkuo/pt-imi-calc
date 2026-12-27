'use strict';

const el = id => document.getElementById(id);
const langStorageKey = 'pt-imi-calc.language';
const stateStorageKey = 'pt-imi-calc.state';

const language = el('language');
const dialog = document.querySelector('dialog');
const toast = el('toast');
const toastText = el('toastText');
const toastUndo = el('toastUndo');

let toastTimer = 0;
let undoHandler = null;

function hideToast() {
  clearTimeout(toastTimer);
  toast.classList.remove('show');
  if (typeof toast.hidePopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
  }
  undoHandler = null;
  if (toastUndo) toastUndo.hidden = true;
}

function showToast(message, options = {}) {
  const durationMs = options.durationMs ?? (options.onUndo ? 4200 : 1900);
  if (!toast || !toastText) return;
  clearTimeout(toastTimer);
  toastText.textContent = String(message ?? '');
  undoHandler = typeof options.onUndo === 'function' ? options.onUndo : null;
  if (toastUndo) {
    toastUndo.hidden = !undoHandler;
  }
  if (typeof toast.showPopover === 'function') {
    try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    try { toast.showPopover(); } catch {}
  }
  toast.classList.add('show');
  toastTimer = setTimeout(hideToast, durationMs);
}

if (toastUndo) {
  toastUndo.onclick = () => {
    const fn = undoHandler;
    hideToast();
    if (fn) fn();
  };
}

let choice = matchLanguage(new URLSearchParams(location.search).get('lang'));
try { choice ||= matchLanguage(localStorage.getItem(langStorageKey)); } catch {}

el('version').textContent = RELEASE;
language.add(new Option('', 'auto'));
for (const [code, text] of Object.entries(messages)) language.add(new Option(text.name, code));

function cloneDefaultState() {
  return { ...SCENARIOS.lisbonFamily };
}

function sanitizeState(raw) {
  const def = cloneDefaultState();
  if (!raw || typeof raw !== 'object') return def;
  return {
    vptEuros: typeof raw.vptEuros === 'string' ? raw.vptEuros : def.vptEuros,
    isPrimaryHome: typeof raw.isPrimaryHome === 'boolean' ? raw.isPrimaryHome : def.isPrimaryHome,
    municipality: MUNICIPALITY_PRESETS.some(m => m.id === raw.municipality) ? raw.municipality : def.municipality,
    ratePct: typeof raw.ratePct === 'string' ? raw.ratePct : def.ratePct,
    imiFamiliarEnabled: typeof raw.imiFamiliarEnabled === 'boolean' ? raw.imiFamiliarEnabled : def.imiFamiliarEnabled,
    dependents: [0, 1, 2, 3].includes(Number(raw.dependents)) ? Number(raw.dependents) : def.dependents,
    exemptionClaimed: typeof raw.exemptionClaimed === 'boolean' ? raw.exemptionClaimed : def.exemptionClaimed,
    householdIncomeEuros: typeof raw.householdIncomeEuros === 'string' ? raw.householdIncomeEuros : def.householdIncomeEuros,
    aimiOwnership: ['individual', 'joint', 'company'].includes(raw.aimiOwnership) ? raw.aimiOwnership : def.aimiOwnership,
    otherVptEuros: typeof raw.otherVptEuros === 'string' ? raw.otherVptEuros : def.otherVptEuros
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(stateStorageKey);
    if (!raw) return cloneDefaultState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return cloneDefaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(stateStorageKey, JSON.stringify(state));
  } catch {}
}

let state = loadState();
let lastResult = null;

function isSafeToReload() {
  return state.vptEuros === SCENARIOS.lisbonFamily.vptEuros &&
    state.otherVptEuros === '' &&
    !state.exemptionClaimed;
}
if (typeof window !== 'undefined') window.isSafeToReload = isSafeToReload;

function activeLang() {
  return choice || detectLanguage(navigator.languages, navigator.language);
}

function syncFormFromState() {
  el('vptInput').value = state.vptEuros;
  el('municipalitySelect').value = state.municipality;
  el('rateInput').value = state.ratePct;
  el('imiFamiliarEnabled').checked = state.imiFamiliarEnabled;
  el('exemptionClaimed').checked = state.exemptionClaimed;
  el('householdIncomeInput').value = state.householdIncomeEuros;
  el('aimiOwnershipSelect').value = state.aimiOwnership;
  el('otherVptInput').value = state.otherVptEuros;
}

function updateLawBanner() {
  const banner = el('lawAlertBanner');
  if (banner) {
    banner.hidden = !isLawReviewDue(LAW_META, Date.now());
  }
}

function renderCalculation() {
  const lang = activeLang();
  const t = messages[lang] || messages.en;
  const res = computeImiAndAimi(state, 2026);
  lastResult = res;
  const fmt = cents => formatEuroCents(cents, lang);

  // Segmented buttons state
  el('useHppBtn').classList.toggle('is-selected', state.isPrimaryHome);
  el('useHppBtn').setAttribute('aria-pressed', String(state.isPrimaryHome));
  el('useOtherBtn').classList.toggle('is-selected', !state.isPrimaryHome);
  el('useOtherBtn').setAttribute('aria-pressed', String(!state.isPrimaryHome));

  const famCheckbox = el('imiFamiliarEnabled');
  famCheckbox.disabled = !state.isPrimaryHome;
  el('dependentsWrap').hidden = !state.isPrimaryHome || !state.imiFamiliarEnabled;
  el('familiarDisabledNote').hidden = state.isPrimaryHome;

  const depButtons = [el('dep0Btn'), el('dep1Btn'), el('dep2Btn'), el('dep3Btn')];
  depButtons.forEach((btn, idx) => {
    const active = state.dependents === idx;
    btn.classList.toggle('is-selected', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  el('rateWarnNote').hidden = !res.outOfStandardBand;

  // Exemption badge
  const exPill = el('exemptionPill');
  exPill.classList.remove('is-ok', 'is-warn');
  const reasonMap = {
    not_claimed: 'exemptStatusNone',
    eligible: 'exemptStatusEligible',
    not_hpp: 'exemptStatusNotHpp',
    vpt_over_125k: 'exemptStatusOverVpt',
    income_over_153k: 'exemptStatusOverIncome',
    zero_vpt: 'exemptStatusZeroVpt'
  };
  const exKey = reasonMap[res.exemption.reason] || 'exemptStatusNone';
  exPill.textContent = t[exKey];
  if (res.exemption.eligible) exPill.classList.add('is-ok');
  else if (res.exemption.claimed) exPill.classList.add('is-warn');

  // AIMI badge
  const aimiPill = el('aimiSummaryPill');
  aimiPill.textContent = fmt(res.aimi.aimiCents);
  aimiPill.classList.toggle('is-warn', res.aimi.aimiCents > 0);

  // KPI & mobile strip
  el('mobileTotalValue').textContent = fmt(res.totalAnnualTaxCents);
  el('kpiTotalValue').textContent = fmt(res.totalAnnualTaxCents);
  el('kpiImiValue').textContent = fmt(res.netImiCents);
  el('kpiAimiValue').textContent = fmt(res.aimi.aimiCents);

  // Breakdown rows
  el('outVpt').textContent = fmt(res.vptCents);
  el('outRate').textContent = formatPctFromBps(res.rateBps);
  el('outGrossImi').textContent = fmt(res.grossImiCents);
  el('outExemption').textContent = res.exemption.eligible ? t.rowExemptionApplied : t.rowExemptionNA;
  el('outFamiliar').textContent = res.imiFamiliar.deductionCents > 0
    ? '-' + fmt(res.imiFamiliar.deductionCents)
    : fmt(0);
  el('outNetImi').textContent = fmt(res.netImiCents);
  el('outAggregateVpt').textContent = fmt(res.aggregateVptCents);
  el('outAimiAllowance').textContent = fmt(res.aimi.allowanceCents);
  el('outAimiTaxable').textContent = fmt(res.aimi.taxableCents);
  el('outAimiTax').textContent = fmt(res.aimi.aimiCents);
  el('outTotalTax').textContent = fmt(res.totalAnnualTaxCents);

  // Payment schedule
  const list = el('scheduleList');
  list.replaceChildren();
  const hasAnyTax = res.netImiCents > 0 || res.aimi.aimiCents > 0;
  el('scheduleEmpty').hidden = hasAnyTax;

  let ruleHint = '';
  if (res.netImiCents > 0) {
    if (res.imiInstallments.length === 1) ruleHint = t.scheduleRule1;
    else if (res.imiInstallments.length === 2) ruleHint = t.scheduleRule2;
    else ruleHint = t.scheduleRule3;
  }
  if (res.aimi.aimiCents > 0) {
    ruleHint = ruleHint ? ruleHint + ' ' + t.scheduleAimiNote : t.scheduleAimiNote;
  }
  el('scheduleRuleHint').textContent = ruleHint;

  const imiLabels = res.imiInstallments.length === 1
    ? [t.instImiSingle]
    : res.imiInstallments.length === 2
      ? [t.instImi1, t.instImiNov]
      : [t.instImi1, t.instImi2, t.instImi3];

  res.imiInstallments.forEach((inst, idx) => {
    const li = document.createElement('li');
    const lbl = document.createElement('span');
    lbl.textContent = imiLabels[idx] || t.instImi1;
    const val = document.createElement('strong');
    val.dir = 'ltr';
    val.textContent = fmt(inst.cents);
    li.append(lbl, val);
    list.append(li);
  });

  if (res.aimiInstallments.length > 0) {
    const li = document.createElement('li');
    const lbl = document.createElement('span');
    lbl.textContent = t.instAimiSep;
    const val = document.createElement('strong');
    val.dir = 'ltr';
    val.textContent = fmt(res.aimiInstallments[0].cents);
    li.append(lbl, val);
    list.append(li);
  }
}

function translate() {
  const code = activeLang();
  const t = messages[code] || messages.en;
  document.documentElement.lang = code;
  document.documentElement.dir = code === 'ar' ? 'rtl' : 'ltr';
  document.title = t.pageTitle;
  language.options[0].textContent = t.auto;
  language.value = choice || 'auto';
  for (const id of ['language', 'help', 'close']) el(id).setAttribute('aria-label', t[id]);
  for (const node of document.querySelectorAll('[data-text]')) {
    const key = node.dataset.text;
    if (Object.hasOwn(t, key)) node.textContent = t[key];
  }
  for (const node of document.querySelectorAll('[data-text-html]')) {
    const key = node.dataset.textHtml;
    if (Object.hasOwn(t, key)) node.innerHTML = t[key];
  }
  const moreApps = el('moreApps');
  if (moreApps) moreApps.setAttribute('aria-label', t.moreAppsAria);
  const fb = el('feedback');
  if (fb) {
    const ver = typeof RELEASE === 'string' ? RELEASE : '';
    const params = new URLSearchParams({ app: 'pt-imi-calc', v: ver, lang: code });
    fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
  }
  updateLawBanner();
  renderCalculation();
}

// Tab switching (mobile < 960px)
function setActiveTab(tab) {
  const showInputs = tab === 'inputs';
  el('tabInputs').setAttribute('aria-selected', String(showInputs));
  el('tabResults').setAttribute('aria-selected', String(!showInputs));
  el('panelInputs').classList.toggle('is-active', showInputs);
  el('panelResults').classList.toggle('is-active', !showInputs);
}

el('tabInputs').onclick = () => setActiveTab('inputs');
el('tabResults').onclick = () => setActiveTab('results');
el('jumpResultsBtn').onclick = () => setActiveTab('results');

// Form input bindings (live oninput)
el('vptInput').oninput = e => {
  state.vptEuros = e.target.value;
  saveState();
  renderCalculation();
};

el('useHppBtn').onclick = () => {
  state.isPrimaryHome = true;
  saveState();
  renderCalculation();
};

el('useOtherBtn').onclick = () => {
  state.isPrimaryHome = false;
  saveState();
  renderCalculation();
};

el('municipalitySelect').onchange = e => {
  const id = e.target.value;
  state.municipality = id;
  const preset = MUNICIPALITY_PRESETS.find(m => m.id === id);
  if (preset && preset.rateBps !== null) {
    state.ratePct = (preset.rateBps / 100).toFixed(2);
    el('rateInput').value = state.ratePct;
  }
  saveState();
  renderCalculation();
};

el('rateInput').oninput = e => {
  state.ratePct = e.target.value;
  state.municipality = 'custom';
  el('municipalitySelect').value = 'custom';
  saveState();
  renderCalculation();
};

el('imiFamiliarEnabled').onchange = e => {
  state.imiFamiliarEnabled = e.target.checked;
  saveState();
  renderCalculation();
};

[el('dep0Btn'), el('dep1Btn'), el('dep2Btn'), el('dep3Btn')].forEach((btn, idx) => {
  btn.onclick = () => {
    state.dependents = idx;
    saveState();
    renderCalculation();
  };
});

el('exemptionClaimed').onchange = e => {
  state.exemptionClaimed = e.target.checked;
  saveState();
  renderCalculation();
};

el('householdIncomeInput').oninput = e => {
  state.householdIncomeEuros = e.target.value;
  saveState();
  renderCalculation();
};

el('aimiOwnershipSelect').onchange = e => {
  state.aimiOwnership = e.target.value;
  saveState();
  renderCalculation();
};

el('otherVptInput').oninput = e => {
  state.otherVptEuros = e.target.value;
  saveState();
  renderCalculation();
};

// Scenarios & Reset with Undo
function applyScenario(scenarioKey, labelKey) {
  const prev = { ...state };
  state = { ...SCENARIOS[scenarioKey] };
  el('exemptionSection').open = state.exemptionClaimed;
  el('aimiSection').open = Boolean(state.otherVptEuros);
  saveState();
  syncFormFromState();
  renderCalculation();
  const t = messages[activeLang()] || messages.en;
  showToast(t.sampleLoadedToast.replace('{name}', t[labelKey]), {
    onUndo: () => {
      state = prev;
      saveState();
      syncFormFromState();
      renderCalculation();
      showToast((messages[activeLang()] || messages.en).restoredToast);
    }
  });
}

el('presetLisbonBtn').onclick = () => applyScenario('lisbonFamily', 'scenarioLisbon');
el('presetExemptBtn').onclick = () => applyScenario('starterExempt', 'scenarioExempt');
el('presetAimiBtn').onclick = () => applyScenario('aimiPortfolio', 'scenarioAimi');

el('clearAllBtn').onclick = () => {
  const prev = { ...state };
  state = {
    ...cloneDefaultState(),
    vptEuros: '',
    exemptionClaimed: false,
    householdIncomeEuros: '',
    otherVptEuros: '',
    dependents: 0
  };
  saveState();
  syncFormFromState();
  renderCalculation();
  const t = messages[activeLang()] || messages.en;
  showToast(t.clearedToast, {
    onUndo: () => {
      state = prev;
      saveState();
      syncFormFromState();
      renderCalculation();
      showToast((messages[activeLang()] || messages.en).restoredToast);
    }
  });
};

el('resetDefaultsBtn').onclick = () => {
  const prev = { ...state };
  state = cloneDefaultState();
  el('exemptionSection').open = false;
  el('aimiSection').open = false;
  saveState();
  syncFormFromState();
  renderCalculation();
  const t = messages[activeLang()] || messages.en;
  showToast(t.resetToast, {
    onUndo: () => {
      state = prev;
      saveState();
      syncFormFromState();
      renderCalculation();
      showToast((messages[activeLang()] || messages.en).restoredToast);
    }
  });
};

// Safe clipboard copy with execCommand('copy') fallback (R151 / R189)
async function copyTextSafely(text, okMsg, failMsg) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      showToast(okMsg);
      return true;
    } catch {}
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    showToast(ok ? okMsg : failMsg);
    return ok;
  } catch {
    showToast(failMsg);
    return false;
  }
}

el('printBtn').onclick = () => {
  const t = messages[activeLang()] || messages.en;
  showToast(t.printToast);
  if (typeof window.print === 'function') window.print();
};

el('copySummaryBtn').onclick = async () => {
  const lang = activeLang();
  const t = messages[lang] || messages.en;
  const res = lastResult || computeImiAndAimi(state, 2026);
  const fmt = cents => formatEuroCents(cents, lang);
  const lines = [
    t.printSheetTitle,
    `${t.rowVpt}: ${fmt(res.vptCents)}`,
    `${t.rowRate}: ${formatPctFromBps(res.rateBps)}`,
    `${t.rowGrossImi}: ${fmt(res.grossImiCents)}`,
    `${t.rowExemption}: ${res.exemption.eligible ? t.rowExemptionApplied : t.rowExemptionNA}`,
    `${t.rowFamiliar}: ${res.imiFamiliar.deductionCents > 0 ? '-' + fmt(res.imiFamiliar.deductionCents) : fmt(0)}`,
    `${t.rowNetImi}: ${fmt(res.netImiCents)}`,
    `${t.rowAimiTax}: ${fmt(res.aimi.aimiCents)}`,
    `${t.rowTotalTax}: ${fmt(res.totalAnnualTaxCents)}`
  ];
  await copyTextSafely(lines.join('\n'), t.copiedToast, t.copyFailToast);
};

el('exportCsvBtn').onclick = () => {
  const lang = activeLang();
  const t = messages[lang] || messages.en;
  const res = lastResult || computeImiAndAimi(state, 2026);
  const fmt = cents => formatEuroCents(cents, lang);
  const rows = [
    ['Item', 'Value'],
    [t.rowVpt, fmt(res.vptCents)],
    [t.rowRate, formatPctFromBps(res.rateBps)],
    [t.rowGrossImi, fmt(res.grossImiCents)],
    [t.rowExemption, res.exemption.eligible ? t.rowExemptionApplied : t.rowExemptionNA],
    [t.rowFamiliar, res.imiFamiliar.deductionCents > 0 ? '-' + fmt(res.imiFamiliar.deductionCents) : fmt(0)],
    [t.rowNetImi, fmt(res.netImiCents)],
    [t.rowAggregateVpt, fmt(res.aggregateVptCents)],
    [t.rowAimiAllowance, fmt(res.aimi.allowanceCents)],
    [t.rowAimiTaxable, fmt(res.aimi.taxableCents)],
    [t.rowAimiTax, fmt(res.aimi.aimiCents)],
    [t.rowTotalTax, fmt(res.totalAnnualTaxCents)]
  ];
  const csv = buildCsvReport(rows);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.setAttribute('href', url);
  a.setAttribute('download', 'pt-imi-summary.csv');
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast(t.csvToast);
};

language.onchange = () => {
  choice = matchLanguage(language.value);
  try {
    if (choice) localStorage.setItem(langStorageKey, choice);
    else localStorage.removeItem(langStorageKey);
  } catch {}
  if (location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    history.replaceState(null, '', url);
  }
  translate();
};

window.addEventListener('languagechange', () => { if (!choice) translate(); });
el('help').onclick = () => dialog.showModal();

const shareBtn = el('share');
if (shareBtn) {
  shareBtn.onclick = async () => {
    const t = messages[activeLang()] || messages.en;
    const url = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : '';
    const title = document.title;
    const text = t.shareSummary;
    const payload = url ? `${text} — ${url}` : text;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(url ? { title, text, url } : { title, text });
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') return;
      }
    }
    await copyTextSafely(payload, t.shareCopied, t.shareFailed);
  };
}

el('fatalRecoverBtn').onclick = () => {
  try {
    localStorage.removeItem(stateStorageKey);
    localStorage.removeItem(langStorageKey);
  } catch {}
  state = cloneDefaultState();
  choice = undefined;
  syncFormFromState();
  translate();
  const b = el('fatalBanner');
  if (b) b.hidden = true;
};

window.addEventListener('error', () => {
  const b = el('fatalBanner');
  if (b) b.hidden = false;
});

syncFormFromState();
translate();
