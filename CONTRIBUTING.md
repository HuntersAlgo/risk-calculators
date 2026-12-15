# Contributing

Thanks for taking the time. This repo is small on purpose: plain JavaScript, no dependencies, no build step. Please keep it that way.

## Reporting a bug

Use the [issue forms](https://github.com/HuntersAlgo/risk-calculators/issues/new/choose). A report I can act on has:

1. The exact call, so it can be pasted into a test, for example `computeRiskReward({ direction: 'long', entry: 5200, stop: 5190, target: 5220, contracts: 1, pointValue: 50 })`.
2. What it returned.
3. What you expected, and why.
4. Your Node.js version (`node --version`).

Please check the "Things to know" notes in the [README](README.md#functions) first. Several edge cases, such as no rounding in `pointsToTicks` and the ES fallback in `getContract`, are documented behaviour rather than bugs.

## Contract values and sources

The contract table lives in [src/contracts.mjs](src/contracts.mjs) and is repeated in the [README](README.md#contract-table). A correction needs a link to the exchange's own contract specification for that symbol. Broker pages, forums and screenshots are not enough on their own.

Change the code and the README table together; `test/readme.test.mjs` fails if they disagree. This repo holds no margin figures by design, so margin changes are out of scope.

## Testing

Node.js 18 or later, nothing to install:

```
node --test
python3 scripts/check_links.py
```

The first runs the calculator and README tests. The second checks relative links and image alt text in the Markdown files. CI runs the tests on Node.js 18, 20 and 22.

## Pull requests

- Keep each pull request to one change.
- For a bug fix, add a test that fails before the fix and passes after it.
- Update the README when behaviour or an export changes.
- Match the existing style: ES modules, JSDoc types, no new dependencies.
- Do not change the behaviour of an existing export. Add a new function instead, as `requireContract` was added next to `getContract`.

By opening a pull request you agree that your contribution is licensed under the [MIT License](LICENSE).

## Confidentiality

Issues and pull requests are public. Do not post account balances, broker statements, account numbers, credentials, screenshots of trading platforms or personal details. Use made-up or rounded numbers; a calculation bug reproduces just as well with them.

---

This project does arithmetic. Nothing here, including reviews of issues and pull requests, is trading or financial advice.
