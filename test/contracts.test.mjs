import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  CONTRACTS, getContract, pointValueFromTick, ticksToPoints, pointsToTicks,
} from '../src/index.mjs';

describe('contract table', () => {
  it('lists the eleven contracts in the order the site uses', () => {
    assert.deepEqual(
      CONTRACTS.map((c) => c.symbol),
      ['ES', 'NQ', 'YM', 'RTY', 'CL', 'GC', 'SI', 'MES', 'MNQ', 'MCL', 'MGC'],
    );
  });

  it('holds the expected values', () => {
    const rows = CONTRACTS.map((c) => [c.symbol, c.tickSize, c.tickValue, c.pointValue]);
    assert.deepEqual(rows, [
      ['ES', 0.25, 12.5, 50],
      ['NQ', 0.25, 5, 20],
      ['YM', 1, 5, 5],
      ['RTY', 0.1, 5, 50],
      ['CL', 0.01, 10, 1000],
      ['GC', 0.1, 10, 100],
      ['SI', 0.005, 25, 5000],
      ['MES', 0.25, 1.25, 5],
      ['MNQ', 0.25, 0.5, 2],
      ['MCL', 0.01, 1, 100],
      ['MGC', 0.1, 1, 10],
    ]);
  });

  it('finds a contract by symbol', () => {
    assert.equal(getContract('MGC').pointValue, 10);
    assert.equal(getContract('SI').tickSize, 0.005);
  });

  it('falls back to ES for an unknown, empty or lower-case symbol', () => {
    assert.equal(getContract('ZZ').symbol, 'ES');
    assert.equal(getContract('').symbol, 'ES');
    assert.equal(getContract('nq').symbol, 'ES');
  });
});

describe('tick and point conversions', () => {
  it('derives point value from tick size and tick value', () => {
    assert.equal(pointValueFromTick(0.25, 12.5), 50);
    assert.equal(pointValueFromTick(0.25, 5), 20);
    assert.equal(pointValueFromTick(1, 5), 5);
  });

  it('returns Infinity for a zero tick size and NaN for NaN', () => {
    assert.equal(pointValueFromTick(0, 12.5), Infinity);
    assert.ok(Number.isNaN(pointValueFromTick(NaN, 12.5)));
  });

  it('converts ticks to points', () => {
    assert.equal(ticksToPoints(40, 0.25), 10);
    assert.equal(ticksToPoints(0, 0.25), 0);
    assert.equal(ticksToPoints(-4, 0.25), -1);
  });

  it('converts points to ticks', () => {
    assert.equal(pointsToTicks(10, 0.25), 40);
    assert.equal(pointsToTicks(20, 1), 20);
    assert.equal(pointsToTicks(1, 0.01), 100);
  });

  it('does not round away floating-point error', () => {
    assert.equal(pointsToTicks(0.3, 0.1), 2.9999999999999996);
    assert.equal(ticksToPoints(3, 0.1), 0.30000000000000004);
  });
});
