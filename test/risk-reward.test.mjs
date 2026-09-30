import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CONTRACTS, computeRiskReward, getContract } from '../src/index.mjs';

// The first six cases are ported from the site's vitest file
// (risk-reward-calculator/__tests__/math.test.ts).
describe('risk-reward calculator math', () => {
  it('converts an ES long trade to dollars using $50/point (not $12.50/tick applied to points)', () => {
    // ES long: entry 5200, stop 5190 (10 pts), target 5220 (20 pts), 1 contract.
    const r = computeRiskReward({
      direction: 'long',
      entry: 5200,
      stop: 5190,
      target: 5220,
      contracts: 1,
      pointValue: getContract('ES').pointValue,
    });
    assert.equal(r.riskPoints, 10);
    assert.equal(r.rewardPoints, 20);
    assert.equal(r.riskDollars, 500); // 10 pts x $50/pt
    assert.equal(r.rewardDollars, 1000); // 20 pts x $50/pt
    assert.equal(r.ratio, 2);
  });

  it('converts an NQ short trade to dollars using $20/point', () => {
    // NQ short: entry 18500, stop 18525 (25 pts), target 18450 (50 pts), 2 contracts.
    const r = computeRiskReward({
      direction: 'short',
      entry: 18500,
      stop: 18525,
      target: 18450,
      contracts: 2,
      pointValue: getContract('NQ').pointValue,
    });
    assert.equal(r.riskPoints, 25);
    assert.equal(r.rewardPoints, 50);
    assert.equal(r.riskDollars, 1000); // 25 pts x $20/pt x 2
    assert.equal(r.rewardDollars, 2000); // 50 pts x $20/pt x 2
    assert.equal(r.ratio, 2);
  });

  it('keeps the ratio points-based (independent of the instrument dollar value)', () => {
    const es = computeRiskReward({
      direction: 'long', entry: 100, stop: 95, target: 110, contracts: 1,
      pointValue: getContract('ES').pointValue,
    });
    const cl = computeRiskReward({
      direction: 'long', entry: 100, stop: 95, target: 110, contracts: 1,
      pointValue: getContract('CL').pointValue,
    });
    assert.equal(es.ratio, 2);
    assert.equal(cl.ratio, 2);
  });

  it('returns a zero ratio for an invalid (non-positive) risk', () => {
    const r = computeRiskReward({
      direction: 'long', entry: 5200, stop: 5210, target: 5220, contracts: 1,
      pointValue: 50,
    });
    assert.ok(r.riskPoints < 0);
    assert.equal(r.ratio, 0);
  });

  it('has pointValue consistent with tickValue / tickSize for every instrument', () => {
    for (const c of CONTRACTS) {
      // vitest toBeCloseTo(expected, 10)
      assert.ok(Math.abs(c.pointValue - c.tickValue / c.tickSize) < 5e-11, c.symbol);
    }
  });

  it('falls back to ES for an unknown symbol', () => {
    assert.equal(getContract('ZZ').symbol, 'ES');
  });

  // Added cases.
  it('still reports absolute dollars when the stop is on the wrong side', () => {
    const r = computeRiskReward({
      direction: 'long', entry: 5200, stop: 5210, target: 5220, contracts: 1,
      pointValue: 50,
    });
    assert.equal(r.riskPoints, -10);
    assert.equal(r.riskDollars, 500);
    assert.equal(r.rewardDollars, 1000);
  });

  it('returns a negative ratio when only the target is on the wrong side', () => {
    const r = computeRiskReward({
      direction: 'short', entry: 100, stop: 105, target: 110, contracts: 1,
      pointValue: 20,
    });
    assert.equal(r.riskPoints, 5);
    assert.equal(r.rewardPoints, -10);
    assert.equal(r.ratio, -2);
    assert.equal(r.rewardDollars, 200);
  });

  it('returns a zero ratio when the stop equals the entry', () => {
    const r = computeRiskReward({
      direction: 'long', entry: 100, stop: 100, target: 110, contracts: 1,
      pointValue: 50,
    });
    assert.equal(r.riskPoints, 0);
    assert.equal(r.ratio, 0);
    assert.equal(r.riskDollars, 0);
  });

  it('treats any direction other than long as short', () => {
    const r = computeRiskReward({
      direction: /** @type {any} */ ('sideways'), entry: 100, stop: 105, target: 90,
      contracts: 1, pointValue: 1,
    });
    assert.equal(r.riskPoints, 5);
    assert.equal(r.rewardPoints, 10);
  });

  it('does not validate the contract count', () => {
    const base = { direction: /** @type {const} */ ('long'), entry: 100, stop: 95, target: 110, pointValue: 50 };
    assert.equal(computeRiskReward({ ...base, contracts: 0 }).riskDollars, 0);
    assert.equal(computeRiskReward({ ...base, contracts: -2 }).riskDollars, -500);
    assert.equal(computeRiskReward({ ...base, contracts: 1.5 }).riskDollars, 375);
  });

  it('passes NaN through to the points and dollars but keeps the ratio at 0', () => {
    const r = computeRiskReward({
      direction: 'long', entry: 100, stop: NaN, target: 110, contracts: 1,
      pointValue: 50,
    });
    assert.ok(Number.isNaN(r.riskPoints));
    assert.ok(Number.isNaN(r.riskDollars));
    assert.equal(r.ratio, 0);
    assert.equal(r.rewardDollars, 500);
  });

  it('gives a zero ratio for an infinite risk distance', () => {
    const r = computeRiskReward({
      direction: 'long', entry: 100, stop: -Infinity, target: 110, contracts: 1,
      pointValue: 50,
    });
    assert.equal(r.riskPoints, Infinity);
    assert.equal(r.ratio, 0);
    assert.equal(r.riskDollars, Infinity);
  });
});
