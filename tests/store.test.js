const path = require('path');
const fs = require('fs');

const TEST_FILE = path.join(__dirname, 'store-persist-test.json');

beforeEach(() => {
  process.env.EXPENSES_FILE = TEST_FILE;
  jest.resetModules();
});

afterEach(() => {
  try {
    fs.unlinkSync(TEST_FILE);
  } catch (err) {
    // already gone, nothing to clean up
  }
});

test('expenses survive a restart by reloading from the data file', () => {
  const store = require('../src/store');
  store.addExpense({ title: 'Rent', amount: 500, category: 'Housing', date: '2026-07-01' });

  // simulate the process restarting: drop the module cache and require store fresh
  jest.resetModules();
  const reloadedStore = require('../src/store');

  const all = reloadedStore.getAllExpenses();
  expect(all.length).toBe(1);
  expect(all[0].title).toBe('Rent');
  expect(all[0].amount).toBe(500);
});

test('starts clean instead of crashing when the data file is corrupted', () => {
  fs.writeFileSync(TEST_FILE, '{ not valid json');

  const store = require('../src/store');

  expect(store.getAllExpenses()).toEqual([]);
});
