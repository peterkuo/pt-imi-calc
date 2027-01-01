import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { createCalculatorEngine } from './calculator-kit/runtime/engine.mjs';
import { validateDirectoryNames } from './directory-names.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const calc = require(path.join(root, 'calc.js'));
const shell = require(path.join(root, 'calc-shell.js'));
const descriptor = require(path.join(root, 'calc-descriptor.js'));
const descriptorJson = JSON.parse(read('tools/calculator-kit/descriptor.json'));
const oracles = JSON.parse(read('tools/oracles/index.json'));
const { messages } = require(path.join(root, 'locales.js'));

const BASE_DEFAULTS = Object.fromEntries(descriptor.inputs.map(f => [f.id, String(f.default)]));

test('R219 test scope is versioned, linked and confirmed', () => {
  const profile = JSON.parse(read('tools/test-profile.json'));
  assert.equal(profile.status, 'confirmed');
  assert.equal(profile.checkedVersion, 'v002');
  assert.ok(Array.isArray(profile.tasks) && profile.tasks.length >= 1);
  assert.match(read('docs/HANDOFF.md'), /test-profile\.json/);
  validateDirectoryNames(JSON.parse(read('tools/directory-names.json')));
});

test('HTML invariants, zero inline styles, mobile first-screen 3 metrics, manual copy box, and SHA-256 CSP offline bundle', () => {
  const html = read('index.html');
  assert.match(html, /<html\b[^>]*\blang="pt"[^>]*\bdata-region="PT"/);
  assert.doesNotMatch(html, /\sstyle="/);
  assert.match(html, /<dialog\b[^>]*\bid="aboutDialog"[^>]*\baria-labelledby="aboutTitle"/);
  assert.match(html, /id="msAnnualVal"/);
  assert.match(html, /id="msRateVal"/);
  assert.match(html, /id="msInstVal"/);
  assert.match(html, /id="manualCopyBox"/);
  const offline = read('offline.html');
  assert.match(offline, /Content-Security-Policy/);
  assert.match(offline, /sha256-/);
  assert.doesNotMatch(offline, /unsafe-inline/i);
  assert.deepStrictEqual(descriptor, descriptorJson);
});

test('Trilingual pt + en + zh-TW dictionary completeness (including update & recovery keys)', () => {
  const ptKeys = Object.keys(messages.pt).sort();
  const enKeys = Object.keys(messages.en).sort();
  const zhKeys = Object.keys(messages['zh-TW']).sort();
  assert.deepStrictEqual(enKeys, ptKeys);
  assert.deepStrictEqual(zhKeys, ptKeys);
  const html = read('index.html');
  for (const [, field] of html.matchAll(/data-text="([^"]+)"/g)) {
    assert.ok(messages.pt[field], `Missing pt.${field}`);
    assert.ok(messages.en[field], `Missing en.${field}`);
    assert.ok(messages['zh-TW'][field], `Missing zh-TW.${field}`);
  }
  for (const k of ['checking', 'latest', 'updated', 'updateFailed', 'conflictNotice', 'corruptNotice', 'clearFailedNotice', 'clearCorruptOnly', 'manualCopyLabel']) {
    assert.ok(messages.pt[k] && messages.en[k] && messages['zh-TW'][k], `missing key ${k}`);
  }
});

test('T2-MEDIUM statutory regression guards: Rural 0.80% flat rate (Case 5), IMI Familiar, and €100/€500 installment cliffs', () => {
  const ruralCase5 = calc.computePtImiCalc({ ...BASE_DEFAULTS, vptEur: '50000.00', propertyType: 'rural', dependents: '3' }, { evaluationDate: '2026-06-01' });
  assert.equal(ruralCase5.ok, true);
  assert.equal(ruralCase5.effectiveRateBps, 80, 'Rural property must use flat 0.80% (80 bps)');
  assert.equal(ruralCase5.imiFamiliarAppliedCents, 0, 'Rural property is not eligible for IMI Familiar');
  assert.equal(ruralCase5.annualImiCents, 40000, 'Rural €50,000 × 0.80% = €400.00');
  assert.equal(ruralCase5.installmentCount, 2);
  assert.equal(ruralCase5.isRural, true);

  const urbanFam3 = calc.computePtImiCalc({ ...BASE_DEFAULTS, vptEur: '150000.00', propertyType: 'urban', municipalRatePct: '0.30', propertyUse: 'hpp', dependents: '3' }, { evaluationDate: '2026-06-01' });
  assert.equal(urbanFam3.ok, true);
  assert.equal(urbanFam3.imiFamiliarAppliedCents, 14000);
  assert.equal(urbanFam3.annualImiCents, 31000);

  const cliff100 = calc.computePtImiCalc({ ...BASE_DEFAULTS, vptEur: '25000.00', municipalRatePct: '0.40' }, { evaluationDate: '2026-06-01' });
  assert.equal(cliff100.annualImiCents, 10000);
  assert.equal(cliff100.installmentCount, 1);

  const cliff100Over = calc.computePtImiCalc({ ...BASE_DEFAULTS, vptEur: '25002.50', municipalRatePct: '0.40' }, { evaluationDate: '2026-06-01' });
  assert.equal(cliff100Over.annualImiCents, 10001);
  assert.equal(cliff100Over.installmentCount, 2);
  assert.equal(cliff100Over.mayInstallmentCents + cliff100Over.augInstallmentCents + cliff100Over.novInstallmentCents, 10001);

  const cliff500Over = calc.computePtImiCalc({ ...BASE_DEFAULTS, vptEur: '125007.50', municipalRatePct: '0.40' }, { evaluationDate: '2026-06-01' });
  assert.equal(cliff500Over.annualImiCents, 50003);
  assert.equal(cliff500Over.installmentCount, 3);
  assert.equal(cliff500Over.mayInstallmentCents + cliff500Over.augInstallmentCents + cliff500Over.novInstallmentCents, 50003);
});

test('All 34 independent-hand-calculation Oracles match BOTH computePtImiCalc AND native descriptor engine', () => {
  const engine = createCalculatorEngine(descriptor);
  assert.ok(oracles.cases.length >= 34);
  for (const c of oracles.cases) {
    assert.equal(c.origin, 'independent-hand-calculation');
    const opt = { evaluationDate: c.evaluationDate };
    const a = calc.computePtImiCalc(c.input, opt);
    assert.equal(a.ok, true, `calc.js failed on ${c.id}: ${a.reason}`);
    const bRes = engine.evaluate(c.input, opt);
    assert.ok(bRes && bRes.snapshot && bRes.snapshot.outputs, `descriptor engine failed on ${c.id}`);
    const b = bRes.snapshot.outputs;
    for (const [k, exp] of Object.entries(c.expected)) {
      if (typeof exp === 'number') {
        assert.strictEqual(typeof a[k], 'number', `calc.js type mismatch ${c.id}.${k} (got ${typeof a[k]})`);
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(Number(b[k]), exp, `descriptor mismatch ${c.id}.${k}`);
      } else {
        assert.strictEqual(a[k], exp, `calc.js mismatch ${c.id}.${k}`);
        assert.strictEqual(b[k], exp, `descriptor mismatch ${c.id}.${k}`);
      }
    }
  }
});

test('Dual-layer input validation rejects malformed dates, out-of-window dates, grouped/3dp EUR, out-of-band rates, and invalid enums', () => {
  const engine = createCalculatorEngine(descriptor);

  const badCases = [
    [{ ...BASE_DEFAULTS, vptEur: '0.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, vptEur: '-1.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, vptEur: '50000000.01' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, vptEur: '150,000.00' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, vptEur: '150000.123' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, municipalRatePct: '0.29' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, municipalRatePct: '0.46' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, municipalRatePct: '0.80' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, municipalRatePct: '0.305' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, propertyType: 'mixed' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, propertyUse: 'commercial' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, dependents: '-1' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, dependents: '11' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS, dependents: '1.5' }, '2026-06-01'],
    [{ ...BASE_DEFAULTS }, '2026-02-30'],
    [{ ...BASE_DEFAULTS }, '2025-12-31'],
    [{ ...BASE_DEFAULTS }, '2027-01-01']
  ];

  for (const [inp, dt] of badCases) {
    assert.equal(calc.computePtImiCalc(inp, { evaluationDate: dt }).ok, false, `calc.js should reject ${JSON.stringify(inp)} @ ${dt}`);
    assert.equal(engine.evaluate(inp, { evaluationDate: dt }).actionsAllowed, false, `native engine should reject ${JSON.stringify(inp)} @ ${dt}`);
  }
});

test('Shell CSV formula-injection guard, clean share URL, and V2 storage opt-in/clear invariants', () => {
  assert.equal(shell.escapeCsvCell('=1+1'), `"'=1+1"`);
  assert.equal(shell.escapeCsvCell('+SUM(A1)'), `"'+SUM(A1)"`);
  assert.equal(shell.getCleanShareUrl('pt-imi-calc', { protocol: 'file:', origin: 'null', pathname: '/x' }), 'https://peterkuo.github.io/pt-imi-calc/');
  assert.equal(shell.getCleanShareUrl('pt-imi-calc', { protocol: 'https:', origin: 'https://example.test', pathname: '/pt-imi-calc/' }), 'https://example.test/pt-imi-calc/');
  assert.equal(calc.isValidStateV2(null), false);
  assert.equal(calc.isValidStateV2({ ...BASE_DEFAULTS, propertyType: 'invalid' }), false);
  assert.equal(calc.isValidStateV2(BASE_DEFAULTS), true);
  assert.equal(Object.keys(calc.PRESETS).length, 4);
  for (const [k, p] of Object.entries(calc.PRESETS)) {
    assert.equal(calc.computePtImiCalc(p).ok, true, `Preset ${k} must evaluate cleanly`);
  }
});
