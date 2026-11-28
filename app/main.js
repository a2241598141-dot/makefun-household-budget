// Router and wiring for Hearth & Ledger: renders the page for the current
// hash route, draws its charts, and handles every form and button.
//
//   #/                dashboard
//   #/transactions    add, filter and delete transactions
//   #/budget          set a monthly limit per category
//   #/goals           add savings to a goal, or start a new one
//   #/reports         six-month spending and category breakdown
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { MONTHLY_HISTORY } from './data.js';
import { drawBars, drawDonut } from './charts.js';
import { budgetPage, dashboard, goalsPage, notFound, reportsPage, transactionsPage } from './views.js';
import { loadState, resetState, saveState, totals } from './store.js';

const app = document.getElementById('app');
let state = loadState();
let filter = { category: 'All', q: '' };

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const route = hash.replace(/^#/, '') || '/';
  document.querySelectorAll('[data-nav]').forEach((a) => {
    const name = a.getAttribute('data-nav');
    const active =
      (route === '/' && name === 'dashboard') || (route !== '/' && route.startsWith('/' + name));
    a.classList.toggle('active', active);
  });

  if (route === '/') {
    document.title = 'Hearth & Ledger — Household Budget Planner';
    app.innerHTML = dashboard(state);
    const donut = document.getElementById('donut');
    if (donut) drawDonut(donut, totals(state).byCategory);
    const bars = document.getElementById('bars');
    if (bars) drawBars(bars, MONTHLY_HISTORY);
  } else if (route === '/transactions') {
    document.title = 'Transactions | Hearth & Ledger';
    app.innerHTML = transactionsPage(state, filter);
  } else if (route === '/budget') {
    document.title = 'Monthly Budget | Hearth & Ledger';
    app.innerHTML = budgetPage(state);
  } else if (route === '/goals') {
    document.title = 'Savings Goals | Hearth & Ledger';
    app.innerHTML = goalsPage(state);
  } else if (route === '/reports') {
    document.title = 'Reports | Hearth & Ledger';
    app.innerHTML = reportsPage(state);
    const bars = document.getElementById('bars');
    if (bars) {
      const history = MONTHLY_HISTORY.map((m, i) =>
        i === MONTHLY_HISTORY.length - 1 ? { ...m, spent: totals(state).spent } : m,
      );
      drawBars(bars, history);
    }
  } else {
    document.title = 'Not found | Hearth & Ledger';
    app.innerHTML = notFound();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function rerender() {
  saveState(state);
  render();
}

app.addEventListener('submit', (event) => {
  const form = event.target;
  event.preventDefault();
  const data = new FormData(form);

  if (form.id === 'add-tx') {
    const amount = Number(data.get('amount'));
    const description = String(data.get('description') || '').trim();
    if (!description || !(amount > 0)) return;
    state.transactions.push({
      id: 't' + Date.now().toString(36),
      date: String(data.get('date') || '2026-11-28'),
      description,
      amount,
      type: data.get('type') === 'income' ? 'income' : 'expense',
      category: String(data.get('category') || 'Other'),
    });
    rerender();
    return;
  }
  if (form.id === 'filter-tx') {
    filter = { category: String(data.get('category') || 'All'), q: String(data.get('q') || '').trim() };
    render();
    return;
  }
  if (form.id === 'add-goal') {
    const target = Number(data.get('target'));
    const name = String(data.get('name') || '').trim();
    if (!name || !(target > 0)) return;
    state.goals.push({
      id: 'g' + Date.now().toString(36),
      name,
      target,
      saved: Math.max(0, Number(data.get('saved') || 0)),
      note: String(data.get('note') || '').trim() || 'A new goal to work toward.',
    });
    rerender();
    return;
  }
  if (form.classList.contains('contribute')) {
    const amount = Number(data.get('amount'));
    const goal = state.goals.find((g) => g.id === form.getAttribute('data-goal'));
    if (goal && amount > 0) {
      goal.saved = Math.round((goal.saved + amount) * 100) / 100;
      rerender();
    }
    return;
  }
  if (form.classList.contains('budget-edit')) {
    const limit = Number(data.get('limit'));
    const category = form.getAttribute('data-category');
    if (category && limit >= 0 && Number.isFinite(limit)) {
      state.budgets[category] = limit;
      rerender();
    }
  }
});

app.addEventListener('click', (event) => {
  const button = event.target.closest('[data-delete]');
  if (!button) return;
  state.transactions = state.transactions.filter((t) => t.id !== button.getAttribute('data-delete'));
  rerender();
});

document.getElementById('reset-data').addEventListener('click', () => {
  state = resetState();
  filter = { category: 'All', q: '' };
  render();
});

window.addEventListener('hashchange', render);
render();
