/**
 * @typedef {object} RiskRewardInput
 * @property {'long' | 'short'} direction
 * @property {number} entry      Entry price.
 * @property {number} stop       Stop price.
 * @property {number} target     Target price.
 * @property {number} contracts
 * @property {number} pointValue Dollars per 1.00 price point per contract.
 */

/**
 * @typedef {object} RiskRewardResult
 * @property {number} riskPoints    Signed point distance from entry to stop (positive = valid stop).
 * @property {number} rewardPoints  Signed point distance from entry to target (positive = valid target).
 * @property {number} ratio         Reward / risk in points. 0 when riskPoints is not positive.
 * @property {number} riskDollars   |riskPoints| x pointValue x contracts.
 * @property {number} rewardDollars |rewardPoints| x pointValue x contracts.
 */

/**
 * Risk, reward and their ratio for a trade defined by entry, stop and target prices.
 * Any direction other than 'long' is treated as short.
 * @param {RiskRewardInput} input
 * @returns {RiskRewardResult}
 */
export function computeRiskReward(input) {
  const { direction, entry, stop, target, contracts, pointValue } = input;

  const riskPoints = direction === 'long' ? entry - stop : stop - entry;
  const rewardPoints = direction === 'long' ? target - entry : entry - target;

  const ratio = riskPoints > 0 ? rewardPoints / riskPoints : 0;
  const riskDollars = Math.abs(riskPoints) * pointValue * contracts;
  const rewardDollars = Math.abs(rewardPoints) * pointValue * contracts;

  return { riskPoints, rewardPoints, ratio, riskDollars, rewardDollars };
}
