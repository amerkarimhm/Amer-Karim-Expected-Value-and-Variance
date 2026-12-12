(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RandomVar = factory();
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function num(v, name) {
    if (typeof v !== 'number' || !isFinite(v)) throw new Error('قيمة غير صالحة: ' + name);
    return v;
  }

  function choose(n, k) {
    if (k < 0 || k > n) return 0;
    var r = 1, i;
    for (i = 1; i <= k; i++) r = r * (n - k + i) / i;
    return r;
  }

  // a discrete distribution given as values and their probabilities
  function fromTable(values, probs) {
    if (!Array.isArray(values) || !Array.isArray(probs)) {
      throw new Error('لازم تدخل قيم واحتمالات');
    }
    if (values.length !== probs.length) throw new Error('عدد القيم لازم يساوي عدد الاحتمالات');
    if (values.length < 1) throw new Error('لازم تدخل قيمة واحدة على الأقل');
    var sum = 0, mean = 0, second = 0, i;
    for (i = 0; i < values.length; i++) {
      num(values[i], 'القيمة رقم ' + (i + 1));
      num(probs[i], 'الاحتمال رقم ' + (i + 1));
      if (probs[i] < 0) throw new Error('الاحتمال لازم يكون موجب أو صفر');
      sum += probs[i];
    }
    if (Math.abs(sum - 1) > 1e-9) {
      throw new Error('مجموع الاحتمالات لازم يساوي 1، ومجموعهم الحالي ' + Number(sum.toPrecision(6)));
    }
    for (i = 0; i < values.length; i++) {
      mean += values[i] * probs[i];
      second += values[i] * values[i] * probs[i];
    }
    var variance = second - mean * mean;
    if (variance < 0 && variance > -1e-12) variance = 0;
    return {
      mean: mean,
      secondMoment: second,
      variance: variance,
      sd: Math.sqrt(variance),
      probabilitySum: sum,
      count: values.length
    };
  }

  function checkBinomial(n, p) {
    if (!Number.isInteger(n) || n < 1) throw new Error('عدد المحاولات لازم يكون عدد صحيح أكبر من صفر');
    num(p, 'الاحتمال');
    if (p < 0 || p > 1) throw new Error('احتمال النجاح لازم يكون بين صفر وواحد');
    return true;
  }

  function binomialMean(n, p) {
    checkBinomial(n, p);
    var mean = n * p, variance = n * p * (1 - p);
    return { mean: mean, variance: variance, sd: Math.sqrt(variance), n: n, p: p };
  }

  function binomialProbability(n, p, k) {
    checkBinomial(n, p);
    if (!Number.isInteger(k) || k < 0 || k > n) {
      throw new Error('عدد النجاحات لازم يكون عدد صحيح من صفر لـ ' + n);
    }
    return choose(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k);
  }

  function binomialAtMost(n, p, k) {
    var total = 0, i;
    for (i = 0; i <= k; i++) total += binomialProbability(n, p, i);
    return total;
  }

  // the whole distribution as a table, with the mean and variance read back from it
  function binomialTable(n, p) {
    checkBinomial(n, p);
    var values = [], probs = [], i;
    for (i = 0; i <= n; i++) {
      values.push(i);
      probs.push(binomialProbability(n, p, i));
    }
    var table = fromTable(values, probs);
    var formula = binomialMean(n, p);
    return {
      values: values,
      probs: probs,
      tableMean: table.mean,
      tableVariance: table.variance,
      formulaMean: formula.mean,
      formulaVariance: formula.variance,
      meanDiff: Math.abs(table.mean - formula.mean),
      varianceDiff: Math.abs(table.variance - formula.variance)
    };
  }

  return {
    fromTable: fromTable,
    binomialMean: binomialMean,
    binomialProbability: binomialProbability,
    binomialAtMost: binomialAtMost,
    binomialTable: binomialTable
  };
}));
