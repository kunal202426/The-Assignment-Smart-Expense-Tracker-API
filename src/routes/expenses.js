const express = require('express');
const router = express.Router();
const store = require('../store');

function validateExpenseInput(body) {
  const { title, amount, category, date } = body;

  if (!title || typeof title !== 'string' || !title.trim()) {
    return 'title is required';
  }
  if (amount === undefined || amount === null || typeof amount !== 'number' || isNaN(amount)) {
    return 'amount is required and must be a number';
  }
  if (amount <= 0) {
    return 'amount must be greater than 0';
  }
  if (!category || typeof category !== 'string' || !category.trim()) {
    return 'category is required';
  }
  if (!date || typeof date !== 'string' || !date.trim()) {
    return 'date is required';
  }
  if (isNaN(Date.parse(date))) {
    return 'date is not a valid date';
  }

  return null;
}

router.post('/', (req, res) => {
  const error = validateExpenseInput(req.body);
  if (error) {
    return res.status(400).json({ error });
  }

  const expense = store.addExpense(req.body);
  res.status(201).json(expense);
});

router.get('/', (req, res) => {
  const { category } = req.query;
  const expenses = store.getAllExpenses(category);
  res.status(200).json(expenses);
});

router.get('/total', (req, res) => {
  const { category } = req.query;
  const total = store.getTotal(category);
  res.status(200).json({ category: category || 'all', total });
});

router.delete('/:id', (req, res) => {
  const removed = store.deleteExpense(req.params.id);
  if (!removed) {
    return res.status(404).json({ error: 'expense not found' });
  }
  res.status(200).json(removed);
});

module.exports = router;
