import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computePosition, getContract } from '../src/index.mjs';

const es = getContract('ES');
const nq = getContract('NQ');

/** @param {object} over */
function esPosition(over = {}) {
  return computePosition({
    accountSize: 50000, contracts: 1, stop: 10, target: 20,
    tickSize: es.tickSize, pointValue: es.pointValue, ...over,
  });
}

describe('position calculator math', () => {
  it('computes the site defaults: $50,000 account, 1 ES, 10-point stop, 20-point target', () => {
    assert.deepEqual(esPosition(), {
      contracts: 1,
      stopPoints: 10, stopTicks: 40,
      targetPoints: 20, targetTicks: 80,
      riskPerContract: 500, rewardPerContract: 1000,
      totalRisk: 500, totalReward: 1000,
      riskPercent: 1, ratio: 2,
    });
  });

  it('scales total risk with the contract count (NQ, 10-point stop)', () => {
    const base = { accountSize: 50000, stop: 10, target: 20, tickSize: nq.tickSize, pointValue: nq.pointValue };
    const two = computePosition({ ...base, contracts: 2 });
    const three = computePosition({ ...base, contracts: 3 });
    assert.equal(two.riskPerContract, 200);
    assert.equal(two.totalRisk, 400);
    assert.equal(three.totalRisk, 600);
    assert.equal(three.riskPercent, 1.2);
    assert.equal(three.ratio, 2);
  });

  it('accepts distances in ticks', () => {
    const r = esPosition({ stop: 40, target: 80, stopUnit: 'ticks', targetUnit: 'ticks' });
    assert.equal(r.stopPoints, 10);
    assert.equal(r.stopTicks, 40);
    assert.equal(r.targetPoints, 20);
    assert.equal(r.targetTicks, 80);
    assert.equal(r.totalRisk, 500);
    assert.equal(r.totalReward, 1000);
  });

  it('accepts a different unit for the stop and the target', () => {
    const r = esPosition({ stop: 40, stopUnit: 'ticks', target: 20, targetUnit: 'points' });
    assert.equal(r.stopPoints, 10);
    assert.equal(r.targetTicks, 80);
    assert.equal(r.ratio, 2);
  });

  it('reads any unit other than ticks as points', () => {
    const r = esPosition({ stopUnit: /** @type {any} */ ('pips') });
    assert.equal(r.stopPoints, 10);
    assert.equal(r.stopTicks, 40);
  });

  it('truncates a fractional contract count', () => {
    const r = esPosition({ contracts: 2.9 });
    assert.equal(r.contracts, 2);
    assert.equal(r.totalRisk, 1000);
  });

  it('gives zero totals for zero contracts but keeps the per-contract figures and ratio', () => {
    const r = esPosition({ contracts: 0 });
    assert.equal(r.totalRisk, 0);
    assert.equal(r.totalReward, 0);
    assert.equal(r.riskPercent, 0);
    assert.equal(r.riskPerContract, 500);
    assert.equal(r.ratio, 2);
  });

  it('returns a zero ratio for a zero stop', () => {
    const r = esPosition({ stop: 0 });
    assert.equal(r.riskPerContract, 0);
    assert.equal(r.ratio, 0);
    assert.equal(r.riskPercent, 0);
  });

  it('returns a zero ratio and a negative risk for a negative stop', () => {
    const r = esPosition({ stop: -10 });
    assert.equal(r.stopPoints, -10);
    assert.equal(r.stopTicks, -40);
    assert.equal(r.riskPerContract, -500);
    assert.equal(r.totalRisk, -500);
    assert.equal(r.riskPercent, -1);
    assert.equal(r.ratio, 0);
  });

  it('returns a zero risk percentage for a zero or negative account', () => {
    assert.equal(esPosition({ accountSize: 0 }).riskPercent, 0);
    assert.equal(esPosition({ accountSize: -50000 }).riskPercent, 0);
  });

  it('does not block a negative contract count', () => {
    const r = esPosition({ contracts: -2 });
    assert.equal(r.contracts, -2);
    assert.equal(r.totalRisk, -1000);
    assert.equal(r.riskPercent, -2);
  });

  it('reads NaN inputs as 0', () => {
    const r = esPosition({ accountSize: NaN, contracts: NaN, stop: NaN, target: NaN });
    assert.deepEqual(r, {
      contracts: 0,
      stopPoints: 0, stopTicks: 0,
      targetPoints: 0, targetTicks: 0,
      riskPerContract: 0, rewardPerContract: 0,
      totalRisk: 0, totalReward: 0,
      riskPercent: 0, ratio: 0,
    });
  });

  it('reads an infinite contract count as 0', () => {
    assert.equal(esPosition({ contracts: Infinity }).contracts, 0);
    assert.equal(esPosition({ contracts: -Infinity }).contracts, 0);
  });

  it('lets an infinite distance or account through', () => {
    const wide = esPosition({ stop: Infinity });
    assert.equal(wide.totalRisk, Infinity);
    assert.equal(wide.ratio, 0);
    assert.equal(esPosition({ accountSize: Infinity }).riskPercent, 0);
  });
});
