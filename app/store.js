// The household's money, kept in localStorage so it survives a reload.
// On first visit the sample data from data.js is loaded instead.

import { SAMPLE_BUDGETS, SAMPLE_GOALS, SAMPLE_TRANSACTIONS } from './data.js';

const KEY = 'hearth-ledger-v1';

function freshState() {
  return {
    transactions: SAMPLE_TRANSACTIONS.map((t) => ({ ...t })),
    budgets: { ...SAMPLE_BUDGETS },
    goals: SAMPLE_GOALS.map((g) => ({ ...g })),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || typeof parsed.budgets !== 'object' || !Array.isArray(parsed.goals)) {
      return freshState();
    }
    return parsed;
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable: the site still works for this visit.
  }
}

export function resetState() {
  const state = freshState();
  saveState(state);
  return state;
}

export const money = (n) =>
  '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const money0 = (n) => '$' + Math.round(Number(n)).toLocaleString('en-US');

export function totals(state) {
  let income = 0;
  let spent = 0;
  const byCategory = {};
  for (const t of state.transactions) {
    if (t.type === 'income') income += t.amount;
    else {
      spent += t.amount;
      byCategory[t.category] = (byCategory[t.category] || 0) + t.amount;
    }
  }
  return { income, spent, remaining: income - spent, byCategory };
}

export function budgetTotals(state) {
  const { byCategory } = totals(state);
  let planned = 0;
  let spent = 0;
  for (const [cat, limit] of Object.entries(state.budgets)) {
    planned += limit;
    spent += byCategory[cat] || 0;
  }
  return { planned, spent };
}

export function topCategory(state) {
  const { byCategory } = totals(state);
  let best = null;
  let bestAmount = 0;
  for (const [cat, amount] of Object.entries(byCategory)) {
    if (amount > bestAmount) {
      best = cat;
      bestAmount = amount;
    }
  }
  return { category: best, amount: bestAmount };
}

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}
