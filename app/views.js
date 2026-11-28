// HTML for each page of the budget site. Every page is reached by a hash
// link in the header, shows real figures from the household state, and
// every form and button on it works.

import { CATEGORIES, CATEGORY_COLORS, MONTHLY_HISTORY } from './data.js';
import { budgetTotals, escapeHtml, money, money0, topCategory, totals } from './store.js';

function categoryOptions(selected) {
  return CATEGORIES.filter((c) => c !== 'Income')
    .map((c) => `<option value="${c}"${c === selected ? ' selected' : ''}>${c}</option>`)
    .join('');
}

function transactionRows(list) {
  return list
    .map(
      (t) => `<tr>
  <td>${escapeHtml(t.date)}</td>
  <td>${escapeHtml(t.description)}</td>
  <td><span class="chip" style="--chip:${CATEGORY_COLORS[t.category] || '#9aa5b1'}">${escapeHtml(t.category)}</span></td>
  <td class="num ${t.type}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td>
  <td><button type="button" class="link-btn" data-delete="${t.id}">Delete</button></td>
</tr>`,
    )
    .join('');
}

function goalCard(g) {
  const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
  return `<article class="goal-card">
  <h3>${escapeHtml(g.name)}</h3>
  <p class="muted">${escapeHtml(g.note)}</p>
  <p class="goal-figures"><strong>${money(g.saved)}</strong> of ${money(g.target)} <span class="muted">(${pct}%)</span></p>
  <div class="progress" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
  <form class="contribute" data-goal="${g.id}">
    <label>Add savings <input type="number" name="amount" min="1" step="0.01" placeholder="100" required></label>
    <button type="submit">Add to goal</button>
  </form>
</article>`;
}

export function dashboard(state) {
  const { income, spent, remaining, byCategory } = totals(state);
  const rate = income > 0 ? Math.round((remaining / income) * 100) : 0;
  const top = topCategory(state);
  const recent = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, 5);
  const goal = state.goals[0];
  const goalPct = Math.min(100, Math.round((goal.saved / goal.target) * 100));
  const legend = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([cat, amount]) =>
        `<li><span class="dot" style="background:${CATEGORY_COLORS[cat] || '#9aa5b1'}"></span>${escapeHtml(cat)}<strong>${money(amount)}</strong></li>`,
    )
    .join('');
  return `<section class="hero">
  <div>
    <p class="eyebrow">November 2026 · The Alvarez household</p>
    <h1>Where did the money go this month?</h1>
    <p class="lede">Income, spending and savings for one household, all in one place — no spreadsheets, no surprises.</p>
  </div>
  <div class="summary-cards">
    <div class="card"><span>Income</span><strong class="income">${money(income)}</strong><small>Salary + freelance</small></div>
    <div class="card"><span>Spending</span><strong>${money(spent)}</strong><small>Across ${Object.keys(byCategory).length} categories</small></div>
    <div class="card highlight"><span>Left to save</span><strong>${money(remaining)}</strong><small>Savings rate ${rate}%</small></div>
  </div>
</section>
<section class="grid-two">
  <article class="panel">
    <h2>Spending by category</h2>
    <div class="donut-wrap">
      <canvas id="donut" width="320" height="260" aria-label="Donut chart of spending by category"></canvas>
      <ul class="legend">${legend}</ul>
    </div>
    <p class="muted">Biggest category: <strong>${escapeHtml(top.category)}</strong> at ${money(top.amount)} — mostly the rent, paid on the 1st.</p>
  </article>
  <article class="panel">
    <h2>Spending over six months</h2>
    <canvas id="bars" width="520" height="260" aria-label="Bar chart of monthly spending, June to November"></canvas>
    <p class="muted">November is ${money0(Math.abs(MONTHLY_HISTORY[5].spent - MONTHLY_HISTORY[4].spent))} ${MONTHLY_HISTORY[5].spent <= MONTHLY_HISTORY[4].spent ? 'lower' : 'higher'} than October. September was the priciest month, at ${money0(MONTHLY_HISTORY[3].spent)}.</p>
    <p><a class="btn" href="#/reports">See the full report →</a></p>
  </article>
</section>
<section class="grid-two">
  <article class="panel">
    <h2>Emergency fund</h2>
    <p class="goal-figures"><strong>${money(goal.saved)}</strong> of ${money(goal.target)} <span class="muted">(${goalPct}%)</span></p>
    <div class="progress"><span style="width:${goalPct}%"></span></div>
    <p class="muted">At this month's savings rate the fund is full in about ${Math.ceil((goal.target - goal.saved) / Math.max(remaining, 1))} months.</p>
    <p><a class="btn" href="#/goals">All savings goals →</a></p>
  </article>
  <article class="panel">
    <h2>Recent transactions</h2>
    <table class="tx"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead>
    <tbody>${transactionRows(recent)}</tbody></table>
    <p><a class="btn" href="#/transactions">All transactions →</a></p>
  </article>
</section>`;
}

export function transactionsPage(state, filter) {
  let list = [...state.transactions].sort((a, b) => (a.date < b.date ? 1 : -1));
  if (filter.category && filter.category !== 'All') list = list.filter((t) => t.category === filter.category);
  if (filter.q) {
    const q = filter.q.toLowerCase();
    list = list.filter((t) => t.description.toLowerCase().includes(q));
  }
  const { income, spent } = totals(state);
  return `<h1>Transactions</h1>
<p class="lede">Every dollar in and out, in one list. Add a new one below — it updates the dashboard, the budget and the reports at once.</p>
<section class="panel">
  <h2>Add a transaction</h2>
  <form id="add-tx" class="form-grid">
    <label>Description <input type="text" name="description" placeholder="e.g. Weekly shop" required maxlength="80"></label>
    <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="25.00" required></label>
    <label>Type <select name="type"><option value="expense">Expense</option><option value="income">Income</option></select></label>
    <label>Category <select name="category">${categoryOptions('Groceries')}</select></label>
    <label>Date <input type="date" name="date" value="2026-11-28" required></label>
    <button type="submit">Add transaction</button>
  </form>
</section>
<section class="panel">
  <h2>All transactions <span class="muted">(${list.length} shown · income ${money(income)} · spending ${money(spent)})</span></h2>
  <form id="filter-tx" class="filter-row">
    <label>Category <select name="category"><option${filter.category === 'All' ? ' selected' : ''}>All</option>${CATEGORIES.map((c) => `<option${c === filter.category ? ' selected' : ''}>${c}</option>`).join('')}</select></label>
    <label>Search <input type="search" name="q" value="${escapeHtml(filter.q || '')}" placeholder="Search descriptions"></label>
    <button type="submit">Filter</button>
  </form>
  ${list.length ? `<table class="tx"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>${transactionRows(list)}</tbody></table>` : '<p>No transactions match that filter. Try clearing the search.</p>'}
</section>`;
}

export function budgetPage(state) {
  const { byCategory } = totals(state);
  const { planned, spent } = budgetTotals(state);
  const rows = Object.entries(state.budgets)
    .map(([cat, limit]) => {
      const used = byCategory[cat] || 0;
      const pct = limit > 0 ? Math.round((used / limit) * 100) : 0;
      const over = used > limit;
      return `<article class="budget-row">
  <div class="budget-head"><h3>${escapeHtml(cat)}</h3><span>${money(used)} of ${money(limit)} · ${pct}%</span></div>
  <div class="progress ${over ? 'over' : ''}"><span style="width:${Math.min(100, pct)}%"></span></div>
  ${over ? '<p class="over-note">Over budget — see the transactions for this category.</p>' : ''}
  <form class="budget-edit" data-category="${escapeHtml(cat)}">
    <label>Monthly budget ($) <input type="number" name="limit" min="0" step="1" value="${limit}" required></label>
    <button type="submit">Update budget</button>
  </form>
</article>`;
    })
    .join('');
  return `<h1>Monthly budget</h1>
<p class="lede">A limit for each category, set at the start of the month. Spent ${money(spent)} of ${money(planned)} planned (${planned ? Math.round((spent / planned) * 100) : 0}%) — ${money(planned - spent)} of the plan is still unspent.</p>
<section class="budget-list">${rows}</section>
<p class="muted">Tip: raise a limit that keeps going over, or move money from a category with room to spare. Every change is saved in this browser.</p>`;
}

export function goalsPage(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `<h1>Savings goals</h1>
<p class="lede">${money(totalSaved)} saved toward ${money(totalTarget)} of goals. Add money to a goal whenever there is some left over at the end of the week.</p>
<section class="goals-grid">${state.goals.map(goalCard).join('')}</section>
<section class="panel">
  <h2>Start a new goal</h2>
  <form id="add-goal" class="form-grid">
    <label>Goal name <input type="text" name="name" placeholder="e.g. New washing machine" required maxlength="60"></label>
    <label>Target amount ($) <input type="number" name="target" min="1" step="1" placeholder="800" required></label>
    <label>Already saved ($) <input type="number" name="saved" min="0" step="1" value="0" required></label>
    <label>Why it matters <input type="text" name="note" placeholder="A short note to yourself" maxlength="100"></label>
    <button type="submit">Create goal</button>
  </form>
</section>`;
}

export function reportsPage(state) {
  const { income, spent, remaining, byCategory } = totals(state);
  const rate = income > 0 ? Math.round((remaining / income) * 100) : 0;
  const top = topCategory(state);
  const history = MONTHLY_HISTORY.map((m, i) => (i === MONTHLY_HISTORY.length - 1 ? { ...m, spent } : m));
  const avg = history.reduce((s, m) => s + m.spent, 0) / history.length;
  const rows = Object.entries(byCategory)
    .sort((a, b) => b[1] - a[1])
    .map(
      ([cat, amount]) =>
        `<tr><td>${escapeHtml(cat)}</td><td class="num">${money(amount)}</td><td class="num">${Math.round((amount / spent) * 100)}%</td><td class="num">${money(state.budgets[cat] || 0)}</td></tr>`,
    )
    .join('');
  return `<h1>Reports</h1>
<p class="lede">The month in numbers: a ${rate}% savings rate, ${money(remaining)} left over, and ${escapeHtml(top.category)} as the biggest cost.</p>
<section class="grid-two">
  <article class="panel">
    <h2>Monthly spending, June – November</h2>
    <canvas id="bars" width="520" height="280" aria-label="Bar chart of monthly spending, June to November"></canvas>
    <p class="muted">Six-month average: ${money(avg)} a month. November came in ${money(avg - spent)} under that average.</p>
  </article>
  <article class="panel">
    <h2>What the numbers say</h2>
    <ul class="insights">
      <li><strong>Housing is fixed.</strong> Rent is ${Math.round(((byCategory.Housing || 0) / spent) * 100)}% of all spending — it cannot be cut, so savings have to come from elsewhere.</li>
      <li><strong>Groceries are the flexible big one.</strong> ${money(byCategory.Groceries || 0)} this month, under the ${money(state.budgets.Groceries || 0)} budget — the weekly shop is working.</li>
      <li><strong>Dining adds up.</strong> Four meals out cost ${money(byCategory.Dining || 0)}. One fewer a month would save about ${money(60)}.</li>
      <li><strong>The savings rate is healthy.</strong> ${rate}% of income left over beats the usual 20% rule of thumb.</li>
    </ul>
  </article>
</section>
<section class="panel">
  <h2>Category breakdown</h2>
  <table class="tx"><thead><tr><th>Category</th><th>Spent</th><th>Share</th><th>Budget</th></tr></thead><tbody>${rows}</tbody></table>
</section>`;
}

export function notFound() {
  return `<h1>Page not found</h1><p>There is no page at this address. <a href="#/">Back to the dashboard</a>.</p>`;
}
