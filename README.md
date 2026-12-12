# Amer Karim · Expected Value and Variance

The mean, the variance and the standard deviation of a distribution from its table, the same three for the binomial from `n` and `p`, and the table checked against `np` and `np(1-p)`. In Arabic.

**Live:** https://amerkarimhm.github.io/Amer-Karim-Expected-Value-and-Variance/

## What it does

1. **A distribution from its table.** Five values and their probabilities: `E(X) = Σ x P(x)` and `Var(X) = Σ x² P(x) - (E(X))²`, with the second moment and the sum of the probabilities printed so a table that does not add to one is caught. The symmetric table 0, 1, 2, 3, 4 with probabilities 0.1, 0.2, 0.4, 0.2, 0.1 gives a mean of 2, a variance of 1.2 and a standard deviation of 1.09545.
2. **The binomial.** `E(X) = np`, `Var(X) = np(1-p)`, the probability of exactly `k` successes and of at most `k`. Ten trials at 0.3 give a mean of 3, a variance of 2.1, and P(X = 3) = 0.266828.
3. **The table against the formula.** The whole binomial distribution is built out to `n` and its mean and variance are read back from the table, so a student sees `Σ k P(k)` land on `np` and `Σ k² P(k) - (np)²` land on `np(1-p)`.

Refused in Arabic: probabilities that do not sum to 1 (with the sum printed), a negative probability, mismatched lists, a trial count that is not a positive whole number, a probability outside 0 to 1, and a success count outside 0 to `n`.

## The library

`lib.js` is a UMD module: the page loads it with a `<script>` tag and the tests import the same file.

```js
RandomVar.fromTable([0,1,2,3,4], [0.1,0.2,0.4,0.2,0.1]).mean      // 2
RandomVar.binomialMean(10, 0.3).variance                          // 2.1
RandomVar.binomialProbability(10, 0.3, 3)                         // 0.266827932
RandomVar.binomialTable(10, 0.3).meanDiff                         // 0
```

## Tests

```bash
npm test
```

The 13 tests cover the symmetric table with all its moments, a one-point distribution with no spread, a skewed table, the binomial mean and variance, the probabilities at a point and at most, the whole table summing to one and agreeing with the formulas, a fair coin, every table refusal with its Arabic message, every binomial refusal, a probability of zero, the library in a bare `vm` context, no duplicate id, and the page loading that same library without working the moments out itself.

CI runs the suite on Node 18, 20 and 22 on every push.

MIT © Amer Karim
