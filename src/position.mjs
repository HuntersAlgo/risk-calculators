/**
 * @typedef {'ticks' | 'points'} Unit
 */

/**
 * @typedef {object} PositionInput
 * @property {number} accountSize Account size in dollars.
 * @property {number} contracts   Contract count. Truncated to a whole number.
 * @property {number} stop        Stop distance, in stopUnit.
 * @property {number} target      Target distance, in targetUnit.
 * @property {Unit} [stopUnit]    Defaults to 'points'. Anything other than 'ticks' is read as points.
 * @property {Unit} [targetUnit]  Defaults to 'points'. Anything other than 'ticks' is read as points.
 * @property {number} tickSize    Smallest price increment, in points.
 * @property {number} pointValue  Dollars per 1.00 price point per contract.
 */

/**
 * @typedef {object} PositionResult
 * @property {number} contracts         Contract count after truncation.
 * @property {number} stopPoints
 * @property {number} stopTicks
 * @property {number} targetPoints
 * @property {number} targetTicks
 * @property {number} riskPerContract   stopPoints x pointValue.
 * @property {number} rewardPerContract targetPoints x pointValue.
 * @property {number} totalRisk         riskPerContract x contracts.
 * @property {number} totalReward       rewardPerContract x contracts.
 * @property {number} riskPercent       totalRisk / accountSize x 100. 0 when accountSize is not positive.
 * @property {number} ratio             rewardPerContract / riskPerContract. 0 when riskPerContract is not positive.
 */

/**
 * Dollar risk and reward for a chosen contract count, from stop and target distances.
 * NaN inputs are read as 0. A contract count that is not finite is read as 0.
 * @param {PositionInput} input
 * @returns {PositionResult}
 */
export function computePosition(input) {
  const { stopUnit = 'points', targetUnit = 'points', tickSize, pointValue } = input;

  const account = input.accountSize || 0;
  const contracts = (Number.isFinite(input.contracts) ? Math.trunc(input.contracts) : 0) || 0;
  const stopRaw = input.stop || 0;
  const targetRaw = input.target || 0;

  const stopPoints = stopUnit === 'ticks' ? stopRaw * tickSize : stopRaw;
  const targetPoints = targetUnit === 'ticks' ? targetRaw * tickSize : targetRaw;

  const stopTicks = stopUnit === 'ticks' ? stopRaw : stopRaw / tickSize;
  const targetTicks = targetUnit === 'ticks' ? targetRaw : targetRaw / tickSize;

  const riskPerContract = stopPoints * pointValue;
  const rewardPerContract = targetPoints * pointValue;

  const totalRisk = riskPerContract * contracts;
  const totalReward = rewardPerContract * contracts;
  const riskPercent = account > 0 ? (totalRisk / account) * 100 : 0;
  const ratio = riskPerContract > 0 ? rewardPerContract / riskPerContract : 0;

  return {
    contracts,
    stopPoints, stopTicks,
    targetPoints, targetTicks,
    riskPerContract, rewardPerContract,
    totalRisk, totalReward,
    riskPercent, ratio,
  };
}
