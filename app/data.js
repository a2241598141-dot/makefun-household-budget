// Sample household data for November 2026, preloaded on first visit.
// Every figure on the site is computed from these transactions, budgets
// and goals, so the totals always agree with the lists shown.

export const CATEGORIES = [
  'Housing',
  'Groceries',
  'Utilities',
  'Transport',
  'Dining',
  'Entertainment',
  'Health',
  'Shopping',
  'Income',
  'Other',
];

export const CATEGORY_COLORS = {
  Housing: '#2f6f5e',
  Groceries: '#7fb069',
  Utilities: '#e9c46a',
  Transport: '#4a7fa5',
  Dining: '#e76f51',
  Entertainment: '#9b7ede',
  Health: '#e07a9b',
  Shopping: '#5bc0be',
  Income: '#2f6f5e',
  Other: '#9aa5b1',
};

export const SAMPLE_BUDGETS = {
  Housing: 1650,
  Groceries: 650,
  Utilities: 230,
  Transport: 220,
  Dining: 280,
  Entertainment: 120,
  Health: 180,
  Shopping: 200,
};

export const SAMPLE_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', description: 'Monthly salary — Maya', amount: 5850, type: 'income', category: 'Income' },
  { id: 't02', date: '2026-11-01', description: 'Rent — Maple Street apartment', amount: 1650, type: 'expense', category: 'Housing' },
  { id: 't03', date: '2026-11-03', description: 'Weekly shop — Green Market', amount: 184.2, type: 'expense', category: 'Groceries' },
  { id: 't04', date: '2026-11-05', description: 'Electric bill', amount: 96.4, type: 'expense', category: 'Utilities' },
  { id: 't05', date: '2026-11-06', description: 'Dinner out — Casa Verde', amount: 48.6, type: 'expense', category: 'Dining' },
  { id: 't06', date: '2026-11-07', description: 'Fuel — Route 9 station', amount: 58, type: 'expense', category: 'Transport' },
  { id: 't07', date: '2026-11-08', description: 'Streaming subscription', amount: 15.99, type: 'expense', category: 'Entertainment' },
  { id: 't08', date: '2026-11-10', description: 'Weekly shop — Green Market', amount: 156.75, type: 'expense', category: 'Groceries' },
  { id: 't09', date: '2026-11-11', description: 'Metro card top-up', amount: 42, type: 'expense', category: 'Transport' },
  { id: 't10', date: '2026-11-12', description: 'Internet bill', amount: 65, type: 'expense', category: 'Utilities' },
  { id: 't11', date: '2026-11-13', description: 'Pharmacy — cold medicine', amount: 46.8, type: 'expense', category: 'Health' },
  { id: 't12', date: '2026-11-14', description: 'Freelance design work', amount: 420, type: 'income', category: 'Income' },
  { id: 't13', date: '2026-11-14', description: 'New winter coat', amount: 89.99, type: 'expense', category: 'Shopping' },
  { id: 't14', date: '2026-11-15', description: 'Lunch with friends', amount: 72.4, type: 'expense', category: 'Dining' },
  { id: 't15', date: '2026-11-17', description: 'Weekly shop — Green Market', amount: 142.3, type: 'expense', category: 'Groceries' },
  { id: 't16', date: '2026-11-18', description: 'Gym membership', amount: 55, type: 'expense', category: 'Health' },
  { id: 't17', date: '2026-11-19', description: 'Cinema — family film night', amount: 42, type: 'expense', category: 'Entertainment' },
  { id: 't18', date: '2026-11-20', description: 'Fuel — Route 9 station', amount: 61.5, type: 'expense', category: 'Transport' },
  { id: 't19', date: '2026-11-21', description: 'Water bill', amount: 52.8, type: 'expense', category: 'Utilities' },
  { id: 't20', date: '2026-11-22', description: 'Birthday gift for Aunt Rosa', amount: 64.5, type: 'expense', category: 'Shopping' },
  { id: 't21', date: '2026-11-23', description: 'Takeaway pizza night', amount: 35, type: 'expense', category: 'Dining' },
  { id: 't22', date: '2026-11-24', description: 'Weekly shop — Green Market', amount: 128.9, type: 'expense', category: 'Groceries' },
  { id: 't23', date: '2026-11-25', description: 'Dental check-up', amount: 40, type: 'expense', category: 'Health' },
  { id: 't24', date: '2026-11-26', description: 'Dinner out — Noodle House', amount: 87.25, type: 'expense', category: 'Dining' },
  { id: 't25', date: '2026-11-26', description: 'Parking — downtown', amount: 26, type: 'expense', category: 'Transport' },
  { id: 't26', date: '2026-11-27', description: 'Bookshop — two novels', amount: 38, type: 'expense', category: 'Entertainment' },
  { id: 't27', date: '2026-11-27', description: 'Household bits — hardware store', amount: 23.75, type: 'expense', category: 'Shopping' },
];

// Monthly spending for the last six months, used by the reports bar chart.
export const MONTHLY_HISTORY = [
  { month: 'Jun', spent: 3180 },
  { month: 'Jul', spent: 3420 },
  { month: 'Aug', spent: 3290 },
  { month: 'Sep', spent: 3560 },
  { month: 'Oct', spent: 3380 },
  { month: 'Nov', spent: 3323.13 },
];

export const SAMPLE_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 10000, saved: 6400, note: 'Six months of essentials, for peace of mind.' },
  { id: 'g2', name: 'Family vacation', target: 2400, saved: 1150, note: 'A week by the lake next summer.' },
  { id: 'g3', name: 'New laptop', target: 1400, saved: 620, note: 'Replacing the one that overheats.' },
];
