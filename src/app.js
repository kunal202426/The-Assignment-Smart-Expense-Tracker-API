const express = require('express');
const expensesRouter = require('./routes/expenses');

const app = express();

app.use(express.json());

// logs method, path, status and timing, skipped in tests to keep output clean
if (process.env.NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      console.log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`);
    });
    next();
  });
}

app.use('/api/expenses', expensesRouter);

app.use((req, res) => {
  res.status(404).json({ error: 'route not found' });
});

// catches JSON parse errors from express.json() and anything else that falls through
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'something went wrong' });
});

module.exports = app;
