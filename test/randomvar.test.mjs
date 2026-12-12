import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const R = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('a symmetric table has its mean in the middle', () => {
  const r = R.fromTable([0, 1, 2, 3, 4], [0.1, 0.2, 0.4, 0.2, 0.1]);
  near(r.mean, 2);
  near(r.secondMoment, 5.2);
  near(r.variance, 1.2);
  near(r.sd, Math.sqrt(1.2));
  near(r.probabilitySum, 1);
  assert.equal(r.count, 5);
});

test('a one-point distribution has no spread', () => {
  const r = R.fromTable([7], [1]);
  near(r.mean, 7);
  near(r.variance, 0);
  near(r.sd, 0);
});

test('a skewed table gives the expected values', () => {
  const r = R.fromTable([0, 1, 2], [0.5, 0.3, 0.2]);
  near(r.mean, 0.7);
  near(r.secondMoment, 1.1);
  near(r.variance, 0.61);
});

test('the binomial mean and variance from n and p', () => {
  const r = R.binomialMean(10, 0.3);
  near(r.mean, 3);
  near(r.variance, 2.1);
  near(r.sd, Math.sqrt(2.1));
});

test('the binomial probabilities at a point and at most', () => {
  near(R.binomialProbability(10, 0.3, 3), 0.266827932);
  near(R.binomialAtMost(10, 0.3, 3), 0.6496107184);
  near(R.binomialProbability(10, 0.3, 0), Math.pow(0.7, 10));
});

test('the whole table sums to one and agrees with the formulas', () => {
  const t = R.binomialTable(10, 0.3);
  assert.equal(t.values.length, 11);
  assert.ok(t.meanDiff < 1e-9, `mean diff ${t.meanDiff}`);
  assert.ok(t.varianceDiff < 1e-9, `variance diff ${t.varianceDiff}`);
  near(t.tableMean, 3);
  near(t.tableVariance, 2.1);
});

test('a fair coin has mean n over two', () => {
  const t = R.binomialTable(8, 0.5);
  near(t.tableMean, 4);
  near(t.tableVariance, 2);
});

test('the table refusals carry their Arabic messages', () => {
  assert.throws(() => R.fromTable([0, 1], [0.5]), /عدد القيم لازم يساوي/);
  assert.throws(() => R.fromTable([0, 1], [0.5, 0.6]), /مجموع الاحتمالات لازم يساوي 1/);
  assert.throws(() => R.fromTable([0, 1], [1.5, -0.5]), /الاحتمال لازم يكون موجب أو صفر/);
  assert.throws(() => R.fromTable([], []), /قيمة واحدة على الأقل/);
  assert.throws(() => R.fromTable([0, 'x'], [0.5, 0.5]), /قيمة غير صالحة/);
});

test('the binomial refusals name what is wrong', () => {
  assert.throws(() => R.binomialMean(0, 0.3), /عدد المحاولات لازم يكون عدد صحيح أكبر من صفر/);
  assert.throws(() => R.binomialMean(2.5, 0.3), /عدد المحاولات لازم يكون عدد صحيح/);
  assert.throws(() => R.binomialMean(10, 1.5), /بين صفر وواحد/);
  assert.throws(() => R.binomialProbability(10, 0.3, 11), /من صفر لـ 10/);
  assert.throws(() => R.binomialProbability(10, 0.3, -1), /من صفر لـ 10/);
});

test('a probability of zero still gives a valid distribution', () => {
  const t = R.binomialTable(3, 0);
  near(t.tableMean, 0);
  near(t.tableVariance, 0);
  near(t.probs[0], 1);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.RandomVar.fromTable, 'function');
  near(sandbox.RandomVar.fromTable([0, 1, 2], [0.25, 0.5, 0.25]).mean, 1);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not work the moments out itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /RandomVar\.fromTable/);
  assert.match(page, /RandomVar\.binomialMean/);
  assert.match(page, /RandomVar\.binomialProbability/);
  assert.match(page, /RandomVar\.binomialTable/);
  assert.doesNotMatch(page, /Math\.sqrt\(variance/);
});
