// Contract specifications and tick/point conversions.
// pointValue = tickValue / tickSize = dollars per 1.00 price point per contract.

/**
 * @typedef {object} Contract
 * @property {string} symbol
 * @property {string} name
 * @property {number} tickSize   Smallest price increment, in points.
 * @property {number} tickValue  Dollars per tick per contract.
 * @property {number} pointValue Dollars per 1.00 price point per contract.
 */

/** @type {Contract[]} */
export const CONTRACTS = [
  { symbol: 'ES',  name: 'E-mini S&P 500',      tickSize: 0.25,  tickValue: 12.5, pointValue: 50 },
  { symbol: 'NQ',  name: 'E-mini Nasdaq 100',   tickSize: 0.25,  tickValue: 5,    pointValue: 20 },
  { symbol: 'YM',  name: 'E-mini Dow',          tickSize: 1,     tickValue: 5,    pointValue: 5 },
  { symbol: 'RTY', name: 'E-mini Russell 2000', tickSize: 0.1,   tickValue: 5,    pointValue: 50 },
  { symbol: 'CL',  name: 'Crude Oil',           tickSize: 0.01,  tickValue: 10,   pointValue: 1000 },
  { symbol: 'GC',  name: 'Gold',                tickSize: 0.1,   tickValue: 10,   pointValue: 100 },
  { symbol: 'SI',  name: 'Silver',              tickSize: 0.005, tickValue: 25,   pointValue: 5000 },
  { symbol: 'MES', name: 'Micro E-mini S&P',    tickSize: 0.25,  tickValue: 1.25, pointValue: 5 },
  { symbol: 'MNQ', name: 'Micro E-mini Nasdaq', tickSize: 0.25,  tickValue: 0.5,  pointValue: 2 },
  { symbol: 'MCL', name: 'Micro Crude Oil',     tickSize: 0.01,  tickValue: 1,    pointValue: 100 },
  { symbol: 'MGC', name: 'Micro Gold',          tickSize: 0.1,   tickValue: 1,    pointValue: 10 },
];

/**
 * Look up a contract by symbol. An unknown symbol returns the first entry (ES).
 * Kept for backwards compatibility. Use requireContract to fail on an unknown symbol.
 * @param {string} symbol
 * @returns {Contract}
 */
export function getContract(symbol) {
  return CONTRACTS.find((c) => c.symbol === symbol) ?? CONTRACTS[0];
}

/**
 * Look up a contract by symbol, or throw. The match is exact and case sensitive,
 * nothing is trimmed and there is no fallback.
 * @param {string} symbol
 * @returns {Contract}
 * @throws {RangeError} When no contract has exactly this symbol.
 */
export function requireContract(symbol) {
  const contract = CONTRACTS.find((c) => c.symbol === symbol);
  if (!contract) {
    const shown = typeof symbol === 'string' ? `'${symbol}'` : `(${typeof symbol})`;
    const known = CONTRACTS.map((c) => c.symbol).join(', ');
    throw new RangeError(`Unknown contract symbol ${shown}. Known symbols: ${known}.`);
  }
  return contract;
}

/**
 * Dollars per 1.00 price point per contract.
 * @param {number} tickSize
 * @param {number} tickValue
 * @returns {number}
 */
export function pointValueFromTick(tickSize, tickValue) {
  return tickValue / tickSize;
}

/**
 * Convert a distance in ticks to points. No rounding is applied.
 * @param {number} ticks
 * @param {number} tickSize
 * @returns {number}
 */
export function ticksToPoints(ticks, tickSize) {
  return ticks * tickSize;
}

/**
 * Convert a distance in points to ticks. No rounding is applied.
 * @param {number} points
 * @param {number} tickSize
 * @returns {number}
 */
export function pointsToTicks(points, tickSize) {
  return points / tickSize;
}
