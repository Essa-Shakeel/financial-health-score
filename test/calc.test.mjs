import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreHealth, retirementTarget } from '../js/calc.js';

const near = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `expected ${b}, got ${a}`);
const item = (r, name) => r.items.find((x) => x.name === name);

const perfect = {
  takeHome: 4000, spending: 2000, debtPayments: 0, savingsRate: 20, emergencyMonths: 6,
  cardCarried: false, age: 45, salary: 100000, retirementBalance: 300000, insured: true, willMade: true,
};

test('perfect inputs score 100 with all four pillars full', () => {
  // Spending exactly 50% of take-home: 25. Saving 15 + 10. Borrowing 15 + 10. Planning 15 + 5 + 5.
  const r = scoreHealth(perfect);
  assert.equal(r.total, 100);
  assert.deepEqual(r.pillars.map((p) => p.points), [25, 25, 25, 25]);
  assert.deepEqual(r.actions, []);
});

test('savings rate 0 loses the 15 savings points and leaves the emergency fund points', () => {
  // Saving pillar: 0 + 10 (6 months of emergency fund) = 10, total 100 - 15 = 85
  const r = scoreHealth({ ...perfect, savingsRate: 0 });
  assert.equal(r.pillars.find((p) => p.name === 'Saving').points, 10);
  assert.equal(r.total, 85);
  assert.equal(r.actions[0].name, 'savings');
  assert.equal(r.actions[0].gap, 15);
});

test('retirement is pro rata: 1.5x salary against a 3x target is half of 15 points', () => {
  // 120,000 / 80,000 = 1.5; target at 45 is 3x; 15 x (1.5 / 3) = 7.5
  const r = scoreHealth({ age: 45, salary: 80000, retirementBalance: 120000 });
  assert.equal(item(r, 'retirement').points, 7.5);
});

test('retirement targets by age', () => {
  assert.equal(retirementTarget(29), 0);
  assert.equal(retirementTarget(30), 1);
  assert.equal(retirementTarget(40), 3);
  assert.equal(retirementTarget(50), 6);
  assert.equal(retirementTarget(60), 8);
});

test('default sample: 81 with savings, will and emergency fund as the top three actions', () => {
  // Spending 2,260.75 / 4,820 = 46.9% -> 25. Debt 385 / 4,820 = 8.0% -> 15. No card debt -> 10.
  // Savings 9% -> 5. Emergency 4.5 months -> 6. Age 38 target 1x; 96,000 / 72,000 = 1.33 -> 15.
  // Insured -> 5. No will -> 0. Total 25 + 11 + 25 + 20 = 81.
  const r = scoreHealth({
    takeHome: 4820, spending: 2260.75, debtPayments: 385, savingsRate: 9, emergencyMonths: 4.5,
    cardCarried: false, age: 38, salary: 72000, retirementBalance: 96000, insured: true, willMade: false,
  });
  assert.equal(r.total, 81);
  assert.deepEqual(r.actions.map((a) => a.name), ['savings', 'will', 'emergency']);
  assert.deepEqual(r.actions.map((a) => a.gap), [10, 5, 4]);
});

test('zero take-home pay gives no NaN and scores only the pillars that do not need income', () => {
  // Shares count as 100% (worst case): spending 0, debt 0. Card free -> 10. Age 25 has no retirement target -> 15.
  const r = scoreHealth({ takeHome: 0, age: 25 });
  assert.equal(r.total, 25);
  assert.ok(Number.isFinite(r.total));
});
