# Financial Health Score

A 0-100 score across spending, saving, borrowing and planning, with your top 3 next steps.

**Live demo: [essa-shakeel.github.io/financial-health-score/](https://essa-shakeel.github.io/financial-health-score/)**

[![Financial Health Score screenshot](assets/preview.png)](https://essa-shakeel.github.io/financial-health-score/)

[![tests](https://github.com/Essa-Shakeel/financial-health-score/actions/workflows/test.yml/badge.svg)](https://github.com/Essa-Shakeel/financial-health-score/actions/workflows/test.yml) ![license: MIT](https://img.shields.io/badge/license-MIT-blue) ![dependencies: 0](https://img.shields.io/badge/dependencies-0-brightgreen)

Tool #97 of **[Finance 100](https://github.com/Essa-Shakeel/finance-100)**: 100 free, open-source money tools by [Essa Shakeel](https://www.essashakeel.com). Category: Everyday Money.

## Features

- Scores spending, saving, borrowing and planning on a 0 to 100 scale, 25 points each
- Tests spending and debt payments as a share of take-home pay
- Checks the emergency fund in months and the savings rate in percent
- Compares retirement savings with a salary multiple target for your age
- Lists the three changes that add the most points, with a score gauge and a full breakdown

## How it works

Spending and debt payments are divided by take-home pay. Each test awards fixed points at set thresholds. Retirement points are `15 x (savings / salary) / target`, capped at 15, with targets of 1x, 3x, 6x and 8x salary at ages 30, 40, 50 and 60. The total is the sum of all eight tests.

The full method, assumptions and limits are on the page under **How it works**.

## Run it locally

No build step and no dependencies. It is plain HTML, CSS and JavaScript modules.

```bash
git clone https://github.com/Essa-Shakeel/financial-health-score.git
cd financial-health-score
npx serve .            # or: python -m http.server 8000
```

Then open the URL it prints. Browsers block JavaScript modules on `file://`, so you need a local server rather than double-clicking `index.html`.

## Tests

```bash
node --test "test/*.test.mjs"
```

All the math lives in `js/calc.js` as pure functions with unit tests in `test/`. `js/app.js` connects them to the page, and GitHub Actions runs the tests on every push.

```
index.html        page and inputs
js/calc.js        the finance math (pure, tested)
js/app.js         UI wiring
js/fin.js         shared finance helpers (PMT, NPV, IRR, ...)
js/ui.js          formatting, forms, CSV, local storage
js/chart.js       tiny canvas charts, no libraries
test/             node:test unit tests
```

## Privacy

Everything runs in your browser. No accounts, no tracking, no server: nothing you type leaves your device.

## Disclaimer

This is an educational tool, not financial, tax, legal or investment advice. Check the results against official sources or a qualified professional before you make decisions.

## Contributing

Issues and pull requests are welcome. Keep the zero-dependency approach and add a test for any change to `js/calc.js`.

## License

[MIT](LICENSE) © 2026 [Essa Shakeel](https://www.essashakeel.com)
