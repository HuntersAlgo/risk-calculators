<p align="center">
  <img src="assets/banner.svg" alt="HuntersAlgo risk calculators: tick, point, risk and margin arithmetic for futures. Arithmetic only, not trading advice." width="100%">
</p>

<p align="center">
  <a href="https://huntersalgo.com/">huntersalgo.com</a> ·
  <a href="https://huntersalgo.com/tools">Live calculators</a> ·
  <a href="https://github.com/HuntersAlgo/huntersalgo-results">Published test files</a> ·
  <a href="https://github.com/HuntersAlgo/huntersalgo-setup">Setup docs</a> ·
  <a href="https://github.com/HuntersAlgo/hunterstrike-playbook">HunterStrike playbook</a>
</p>

# Risk calculators

This is the arithmetic behind the free futures calculators I keep at https://huntersalgo.com/tools. I pulled the pure functions out of the site so they can be read, tested and reused without the user interface around them.

It is plain JavaScript in ES modules with JSDoc types. There are no dependencies and no build step.

## Quick start

Node.js 18 or later, nothing to install.

```
git clone https://github.com/HuntersAlgo/risk-calculators.git
cd risk-calculators
npm test
```

Then, from a file in the repo folder:

```js
import { computeRiskReward, requireContract } from './src/index.mjs';

// One NQ contract, long at 21000, stop 20990, target 21030.
computeRiskReward({
  direction: 'long', entry: 21000, stop: 20990, target: 21030,
  contracts: 1, pointValue: requireContract('NQ').pointValue,
});
// { riskPoints: 10, rewardPoints: 30, ratio: 3, riskDollars: 200, rewardDollars: 600 }
```

## What is in here

| File | Exports |
| --- | --- |
| `src/contracts.mjs` | `CONTRACTS`, `getContract`, `requireContract`, `pointValueFromTick`, `ticksToPoints`, `pointsToTicks` |
| `src/risk-reward.mjs` | `computeRiskReward` |
| `src/position.mjs` | `computePosition` |
| `src/margin.mjs` | `computeMargin` |
| `src/index.mjs` | Everything above, re-exported |

## Contract table

These are the contracts and values the site calculators use. Point value is tick value divided by tick size, which is the dollar value of a 1.00 price move on one contract.

| Symbol | Tick size | Tick value | Point value |
| --- | --- | --- | --- |
| ES (E-mini S&P 500) | 0.25 | $12.50 | $50 |
| NQ (E-mini Nasdaq 100) | 0.25 | $5.00 | $20 |
| YM (E-mini Dow) | 1 | $5.00 | $5 |
| RTY (E-mini Russell 2000) | 0.10 | $5.00 | $50 |
| CL (Crude Oil) | 0.01 | $10.00 | $1,000 |
| GC (Gold) | 0.10 | $10.00 | $100 |
| SI (Silver) | 0.005 | $25.00 | $5,000 |
| MES (Micro E-mini S&P) | 0.25 | $1.25 | $5 |
| MNQ (Micro E-mini Nasdaq) | 0.25 | $0.50 | $2 |
| MCL (Micro Crude Oil) | 0.01 | $1.00 | $100 |
| MGC (Micro Gold) | 0.10 | $1.00 | $10 |

## Functions

### requireContract(symbol)

Returns the row of the contract table for a symbol, or throws a `RangeError` if there is no such row. The match is exact and case sensitive: `'NQ'` matches, but `'nq'`, `' NQ'` and `'NQ '` do not. Nothing is trimmed or changed to upper case, and there is no fallback. Added in 1.1.0.

```js
import { requireContract } from './src/index.mjs';

requireContract('NQ').pointValue; // 20
requireContract('nq');            // throws RangeError: Unknown contract symbol 'nq'. Known symbols: ES, NQ, ...
```

Things to know:

- Anything that is not exactly one of the symbols in the table throws, including an empty string, `undefined`, `null`, numbers and `String` objects.
- The error is always a `RangeError`, so that is the one type to catch.
- The returned row is the same object that is in `CONTRACTS`, as with `getContract`.

### getContract(symbol)

Returns the row of the contract table for a symbol. The match is exact and case sensitive. An unknown symbol returns the ES row instead of throwing, because that is what the site does. It is unchanged in 1.1.0, so existing code keeps working.

**Hazard:** the fallback is silent. A typo or an unsupported symbol is priced as ES and nothing tells you. `getContract('cl')` returns ES with a point value of $50 instead of the $1,000 for CL, so every dollar figure built from it is 20 times too small. `getContract('mnq')` returns $50 instead of $2, so the figures are 25 times too large. Use `requireContract` unless you want that fallback.

```js
import { getContract } from './src/index.mjs';

getContract('NQ').pointValue; // 20
getContract('ZZ').symbol;     // 'ES'
```

### Migrating from getContract

Nothing breaks if you do nothing: `getContract` behaves as it did in 1.0.0. To switch to the strict lookup:

1. Replace `getContract(symbol)` with `requireContract(symbol)`.
2. Where an unknown symbol can reach the call, catch the `RangeError` and report it rather than carrying on with a guessed contract.
3. If symbols can arrive in lower case or with spaces, clean them yourself first, for example `requireContract(input.trim().toUpperCase())`. `requireContract` does not do this for you.
4. If you rely on the ES fallback on purpose, keep calling `getContract` there.

Search your code for `getContract(` to find every call. Calls with a fixed, correct symbol such as `getContract('ES')` return the same row from both functions.

### pointValueFromTick(tickSize, tickValue)

Point value is tick value divided by tick size.

```js
import { pointValueFromTick } from './src/index.mjs';

pointValueFromTick(0.25, 12.5); // 50
```

### ticksToPoints(ticks, tickSize) and pointsToTicks(points, tickSize)

Points are ticks multiplied by tick size. Ticks are points divided by tick size. Neither function rounds, so a tick size such as 0.1 can return a value like 2.9999999999999996. Round it yourself if you need a whole number of ticks.

```js
import { ticksToPoints, pointsToTicks } from './src/index.mjs';

ticksToPoints(40, 0.25); // 10
pointsToTicks(10, 0.25); // 40
```

### computeRiskReward(input)

Takes a direction, an entry price, a stop price, a target price, a contract count and a point value.

- For a long, risk in points is entry minus stop, and reward in points is target minus entry.
- For a short, risk in points is stop minus entry, and reward in points is entry minus target.
- The ratio is reward points divided by risk points. It is 0 when the risk points are zero or negative.
- Risk in dollars is the absolute risk points multiplied by point value and by contracts. Reward in dollars is the same with the reward points.

```js
import { computeRiskReward, getContract } from './src/index.mjs';

computeRiskReward({
  direction: 'long',
  entry: 5200,
  stop: 5190,
  target: 5220,
  contracts: 1,
  pointValue: getContract('ES').pointValue,
});
// { riskPoints: 10, rewardPoints: 20, ratio: 2, riskDollars: 500, rewardDollars: 1000 }
```

Things to know:

- A stop or target on the wrong side of the entry gives a negative `riskPoints` or `rewardPoints`. Check the sign. The dollar figures use the absolute distance, so they stay positive.
- The contract count is used as given. Zero, negative and fractional counts are not rejected.
- `NaN` in a price comes back as `NaN` in the points and dollars that depend on it. The ratio is still 0 when the risk is `NaN`.
- Any direction other than `'long'` is treated as short.

### computePosition(input)

Takes an account size, a contract count that you choose, a stop distance, a target distance, the unit of each distance (`'ticks'` or `'points'`), a tick size and a point value. It does not pick the contract count for you.

- Each distance is converted so the result holds both points and ticks.
- Risk per contract is stop points multiplied by point value. Reward per contract is target points multiplied by point value.
- Total risk and total reward are the per contract figures multiplied by contracts.
- Risk percent is total risk divided by account size, multiplied by 100. It is 0 when the account size is zero or negative.
- The ratio is reward per contract divided by risk per contract. It is 0 when the risk per contract is zero or negative.

```js
import { computePosition, getContract } from './src/index.mjs';

const es = getContract('ES');

computePosition({
  accountSize: 50000,
  contracts: 1,
  stop: 10,
  target: 20,
  stopUnit: 'points',
  targetUnit: 'points',
  tickSize: es.tickSize,
  pointValue: es.pointValue,
});
// {
//   contracts: 1,
//   stopPoints: 10, stopTicks: 40,
//   targetPoints: 20, targetTicks: 80,
//   riskPerContract: 500, rewardPerContract: 1000,
//   totalRisk: 500, totalReward: 1000,
//   riskPercent: 1, ratio: 2
// }
```

Things to know:

- The contract count is truncated to a whole number, so 2.9 becomes 2. A count that is `NaN` or infinite becomes 0. A negative count is not rejected.
- `NaN` for the account size, stop or target is read as 0.
- A negative stop distance is not rejected. It gives a negative risk and a ratio of 0.
- The units default to `'points'`. Any unit other than `'ticks'` is read as points.

### computeMargin(input)

Takes an initial margin per contract, a maintenance margin per contract and a contract count. Total initial margin is the initial margin per contract multiplied by contracts. Total maintenance margin is the maintenance margin per contract multiplied by contracts.

This repository holds no margin figures. Margin requirements change and differ between brokers, so you pass in the current numbers from your broker or the exchange.

```js
import { computeMargin } from './src/index.mjs';

// 1000 and 900 are made-up numbers for the example, not real requirements.
computeMargin({
  initialMarginPerContract: 1000,
  maintenanceMarginPerContract: 900,
  contracts: 3,
});
// { contracts: 3, totalInitial: 3000, totalMaintenance: 2700 }
```

Things to know:

- The contract count is truncated to a whole number and then held between 1 and 100, which is the range the site calculator allows. Zero, negative, `NaN` and infinite counts become 1. Anything above 100 becomes 100.
- The margin amounts are used as given.

## Running the tests

The tests use the test runner built into Node.js, version 18 or later. There is nothing to install.

```
node --test
```

`npm test` runs the same command. `test/readme.test.mjs` also checks that the contract table in this README matches `src/contracts.mjs`, so the two cannot drift apart.

The same tests run on Node.js 18, 20 and 22 for every push and pull request, with a check that the links in this README resolve.

## Live tools

The calculators these functions come from are at https://huntersalgo.com/tools.

Found a wrong result or an out-of-date contract value? [Open an issue](https://github.com/HuntersAlgo/risk-calculators/issues/new/choose) with the input you used. [CONTRIBUTING.md](CONTRIBUTING.md) covers how to report a bug, which sources I accept for contract values, and how to send a pull request.

---

These calculators do arithmetic. They do not give trading or financial advice, and the contract values in this file can change; check your broker and the exchange before relying on them. Futures trading involves substantial risk of loss and is not suitable for every investor.
