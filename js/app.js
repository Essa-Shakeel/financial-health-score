// UI wiring for Financial Health Score.
import { $, num, pct, readForm, onInput, kpis, table, ready, h } from './ui.js';
import { donutChart } from './chart.js';
import { scoreHealth } from './calc.js';

const LABELS = {
  spending: 'Spending share', savings: 'Savings rate', emergency: 'Emergency fund',
  debt: 'Debt payments', card: 'Card balance carried', retirement: 'Retirement vs age target',
  insurance: 'Life or disability insurance', will: 'Will',
};
const FORMAT = {
  pct: (x) => pct(x, 1),
  mo: (x) => `${num(x, 1)} mo`,
  x: (x) => `${num(x, 2)}x`,
  yn: (x) => (x ? 'Yes' : 'No'),
};

function render() {
  const r = scoreHealth(readForm($('#inputs')));
  const top = r.actions[0];
  const weakest = [...r.pillars].sort((a, b) => a.points / a.max - b.points / b.max)[0];

  kpis($('#kpis'), [
    { label: 'Health score', value: `${num(r.total, 0)} / 100`, tone: r.total >= 70 ? 'good' : r.total >= 50 ? 'warn' : 'bad' },
    { label: 'Weakest pillar', value: `${weakest.name}, ${num(weakest.points, 1)} of 25` },
    { label: 'Largest gain available', value: top ? `${num(top.gap, 1)} points` : 'None' },
  ]);

  $('#verdict').textContent = !top
    ? 'Every pillar is full. Keep the same habits.'
    : `The largest gain is to ${top.action.charAt(0).toLowerCase()}${top.action.slice(1)}, worth up to ${num(top.gap, 1)} points.`;

  donutChart($('#chart'), {
    labels: ['Earned', 'Not yet earned'],
    data: [r.total, 100 - r.total],
    y: (x) => `${num(x, 1)} points`,
    center: `${num(r.total, 0)} / 100`,
  });

  $('#actions').replaceChildren(h('ol', {}, r.actions.map((a) => h('li', { text: `${a.action}, up to ${num(a.gap, 1)} points.` }))));

  table($('#table'), ['Pillar', 'Test', 'Your figure', 'Points'],
    r.items.map((x) => [x.pillar, LABELS[x.name], FORMAT[x.fmt](x.measure), `${num(x.points, 1)} of ${x.max}`]),
    { num: [3] });
}

onInput($('#inputs'), render);
render();
ready();
