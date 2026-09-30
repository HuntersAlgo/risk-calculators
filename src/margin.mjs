/**
 * @typedef {object} MarginInput
 * @property {number} initialMarginPerContract     Supplied by the caller, from their broker or the exchange.
 * @property {number} maintenanceMarginPerContract Supplied by the caller, from their broker or the exchange.
 * @property {number} contracts                    Truncated, then clamped to 1..100.
 */

/**
 * @typedef {object} MarginResult
 * @property {number} contracts        Contract count after truncation and clamping.
 * @property {number} totalInitial     initialMarginPerContract x contracts.
 * @property {number} totalMaintenance maintenanceMarginPerContract x contracts.
 */

/**
 * Total initial and maintenance margin for a position.
 * This module holds no margin figures. The caller supplies the per-contract amounts.
 * @param {MarginInput} input
 * @returns {MarginResult}
 */
export function computeMargin(input) {
  const { initialMarginPerContract, maintenanceMarginPerContract } = input;
  const whole = (Number.isFinite(input.contracts) ? Math.trunc(input.contracts) : 0) || 1;
  const contracts = Math.max(1, Math.min(100, whole));

  return {
    contracts,
    totalInitial: initialMarginPerContract * contracts,
    totalMaintenance: maintenanceMarginPerContract * contracts,
  };
}
