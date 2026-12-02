// Financial Health Score math. Pure: no DOM, unit-tested in Node.
import { round, sum } from './fin.js';

/** Retirement savings target as a multiple of salary for an age. Under 30 there is no target yet. */
export function retirementTarget(age) {
  if (age >= 60) return 8;
  if (age >= 50) return 6;
  if (age >= 40) return 3;
  if (age >= 30) return 1;
  return 0;
}

// steps: [limit, points] pairs checked in order. Lower is better for stepDown, higher for stepUp.
const stepDown = (x, steps) => { for (const [limit, pts] of steps) if (x <= limit) return pts; return 0; };
const stepUp = (x, steps) => { for (const [min, pts] of steps) if (x >= min) return pts; return 0; };
const nonNeg = (x) => Math.max(0, Number(x) || 0);
// No take-home pay counts as the worst case, so a zero income never gives NaN.
const share = (part, base) => (base > 0 ? part / base : 1);

/**
 * Score 0-100 in four pillars of 25 points. Inputs (all optional):
 * takeHome, spending, debtPayments (monthly $), savingsRate (% of take-home), emergencyMonths,
 * cardCarried, age, salary (yearly gross), retirementBalance, insured, willMade.
 */
export function scoreHealth(i = {}) {
  const pay = nonNeg(i.takeHome);
  const spendShare = share(nonNeg(i.spending), pay);
  const debtShare = share(nonNeg(i.debtPayments), pay);
  const rate = nonNeg(i.savingsRate);
  const months = nonNeg(i.emergencyMonths);
  const carried = !!i.cardCarried;
  const salary = nonNeg(i.salary);
  const multiple = salary > 0 ? nonNeg(i.retirementBalance) / salary : 0;
  const target = retirementTarget(nonNeg(i.age));
  const r1 = (x) => round(x, 1);

  const items = [
    { pillar: 'Spending', name: 'spending', max: 25, measure: spendShare, fmt: 'pct',
      points: stepDown(spendShare, [[0.5, 25], [0.6, 18], [0.7, 10], [0.8, 4]]),
      action: 'Bring spending under 50% of take-home pay' },
    { pillar: 'Saving', name: 'savings', max: 15, measure: rate / 100, fmt: 'pct',
      points: stepUp(rate, [[15, 15], [10, 10], [5, 5]]),
      action: 'Save at least 15% of take-home pay' },
    { pillar: 'Saving', name: 'emergency', max: 10, measure: months, fmt: 'mo',
      points: stepUp(months, [[6, 10], [3, 6], [1, 3]]),
      action: 'Build an emergency fund of 6 months of expenses' },
    { pillar: 'Borrowing', name: 'debt', max: 15, measure: debtShare, fmt: 'pct',
      points: stepDown(debtShare, [[0.1, 15], [0.2, 10], [0.35, 5]]),
      action: 'Keep debt payments under 10% of take-home pay' },
    { pillar: 'Borrowing', name: 'card', max: 10, measure: carried ? 1 : 0, fmt: 'yn',
      points: carried ? 0 : 10,
      action: 'Pay the credit card balance in full every month' },
    { pillar: 'Planning', name: 'retirement', max: 15, measure: multiple, fmt: 'x',
      points: target === 0 ? 15 : 15 * Math.min(1, multiple / target),
      action: `Reach ${target}x salary saved for your age` },
    { pillar: 'Planning', name: 'insurance', max: 5, measure: i.insured ? 1 : 0, fmt: 'yn',
      points: i.insured ? 5 : 0,
      action: 'Get life or disability insurance in place' },
    { pillar: 'Planning', name: 'will', max: 5, measure: i.willMade ? 1 : 0, fmt: 'yn',
      points: i.willMade ? 5 : 0,
      action: 'Make a will' },
  ].map((x) => ({ ...x, points: r1(x.points) }));

  const pillars = ['Spending', 'Saving', 'Borrowing', 'Planning'].map((name) => {
    const its = items.filter((x) => x.pillar === name);
    return { name, max: 25, points: r1(sum(its.map((x) => x.points))), items: its };
  });

  // Largest gaps first: the three changes that add the most points.
  const actions = items
    .filter((x) => x.max - x.points > 0)
    .map((x) => ({ name: x.name, action: x.action, gap: r1(x.max - x.points) }))
    .sort((a, b) => b.gap - a.gap)
    .slice(0, 3);

  return { total: r1(sum(items.map((x) => x.points))), pillars, items, actions };
}
