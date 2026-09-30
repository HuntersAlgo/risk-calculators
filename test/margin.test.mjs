import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeMargin } from '../src/index.mjs';

// The per-contract figures here are round numbers chosen for the tests.
// They are not real margin requirements.
const perContract = { initialMarginPerContract: 1000, maintenanceMarginPerContract: 900 };

describe('margin calculator math', () => {
  it('multiplies the per-contract margins by the contract count', () => {
    assert.deepEqual(computeMargin({ ...perContract, contracts: 3 }), {
      contracts: 3, totalInitial: 3000, totalMaintenance: 2700,
    });
  });

  it('truncates a fractional contract count', () => {
    assert.equal(computeMargin({ ...perContract, contracts: 2.9 }).contracts, 2);
  });

  it('raises zero, negative and fractional-below-one counts to 1', () => {
    assert.equal(computeMargin({ ...perContract, contracts: 0 }).contracts, 1);
    assert.equal(computeMargin({ ...perContract, contracts: -5 }).contracts, 1);
    assert.equal(computeMargin({ ...perContract, contracts: 0.5 }).contracts, 1);
  });

  it('caps the contract count at 100', () => {
    const r = computeMargin({ ...perContract, contracts: 250 });
    assert.equal(r.contracts, 100);
    assert.equal(r.totalInitial, 100000);
    assert.equal(r.totalMaintenance, 90000);
  });

  it('reads a non-finite contract count as 1', () => {
    assert.equal(computeMargin({ ...perContract, contracts: NaN }).contracts, 1);
    assert.equal(computeMargin({ ...perContract, contracts: Infinity }).contracts, 1);
    assert.equal(computeMargin({ ...perContract, contracts: -Infinity }).contracts, 1);
  });

  it('does not validate the supplied margin amounts', () => {
    const r = computeMargin({ initialMarginPerContract: NaN, maintenanceMarginPerContract: -900, contracts: 2 });
    assert.ok(Number.isNaN(r.totalInitial));
    assert.equal(r.totalMaintenance, -1800);
  });
});
