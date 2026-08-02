const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_FILE = process.env.EXPENSES_FILE || path.join(__dirname, '..', 'data', 'expenses.json');

// stored as integer cents, floats drift on totals like 0.1 + 0.2
function toCents(amount) {
  return Math.round(amount * 100);
}

function toAmount(cents) {
  return cents / 100;
}

function serialize(record) {
  return {
    id: record.id,
    title: record.title,
    amount: toAmount(record.amountCents),
    category: record.category,
    date: record.date
  };
}

function load() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    // no file yet, or a corrupted one, start clean either way
    return [];
  }
}

function save() {
  try {
    fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(expenses, null, 2));
  } catch (err) {
    console.error('failed to write expenses data file', err);
  }
}

let expenses = load();

function addExpense(data) {
  const record = {
    id: crypto.randomUUID(),
    title: data.title,
    amountCents: toCents(data.amount),
    category: data.category,
    date: data.date
  };
  expenses.push(record);
  save();
  return serialize(record);
}

function filterByCategory(category) {
  if (!category) {
    return expenses;
  }
  // case insensitive so "Food" and "food" match
  return expenses.filter(e => e.category.toLowerCase() === category.toLowerCase());
}

function getAllExpenses(category) {
  return filterByCategory(category).map(serialize);
}

function deleteExpense(id) {
  const idx = expenses.findIndex(e => e.id === id);
  if (idx === -1) {
    return null;
  }
  const removed = expenses[idx];
  expenses.splice(idx, 1);
  save();
  return serialize(removed);
}

function getTotal(category) {
  const cents = filterByCategory(category).reduce((sum, e) => sum + e.amountCents, 0);
  return toAmount(cents);
}

// only used by tests to get a clean slate between test files
function _reset() {
  expenses = [];
  save();
}

module.exports = {
  addExpense,
  getAllExpenses,
  deleteExpense,
  getTotal,
  _reset
};
