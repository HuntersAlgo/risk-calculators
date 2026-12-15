import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CONTRACTS, computeRiskReward, requireContract } from '../src/index.mjs';

const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');

// Rows like: | ES (E-mini S&P 500) | 0.25 | $12.50 | $50 |
const ROW = /^\| (\w+) \((.+?)\) \| ([\d.]+) \| \$([\d,.]+) \| \$([\d,.]+) \|\s*$/gm;
const num = (s) => Number(s.replace(/,/g, ''));

describe('README', () => {
  it('lists the same contracts and values as src/contracts.mjs', () => {
    const rows = [...readme.matchAll(ROW)].map((m) => [m[1], num(m[3]), num(m[4]), num(m[5])]);
    const code = CONTRACTS.map((c) => [c.symbol, c.tickSize, c.tickValue, c.pointValue]);
    assert.deepEqual(rows, code);
  });

  it('shows the quick start result the code returns', () => {
    assert.deepEqual(
      computeRiskReward({
        direction: 'long', entry: 21000, stop: 20990, target: 21030,
        contracts: 1, pointValue: requireContract('NQ').pointValue,
      }),
      { riskPoints: 10, rewardPoints: 30, ratio: 3, riskDollars: 200, rewardDollars: 600 },
    );
    assert.ok(readme.includes("contracts: 1, pointValue: requireContract('NQ').pointValue,"));
    assert.ok(readme.includes('{ riskPoints: 10, rewardPoints: 30, ratio: 3, riskDollars: 200, rewardDollars: 600 }'));
  });
});
