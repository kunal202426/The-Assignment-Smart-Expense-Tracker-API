const path = require('path');
const fs = require('fs');

// point the store at a throwaway file so the test run never touches real data
const TEST_FILE = path.join(__dirname, 'test-expenses.json');
process.env.EXPENSES_FILE = TEST_FILE;

const request = require('supertest');
const app = require('../src/app');
const store = require('../src/store');

beforeEach(() => {
  store._reset();
});

afterAll(() => {
  try {
    fs.unlinkSync(TEST_FILE);
  } catch (err) {
    // already gone, nothing to clean up
  }
});

describe('POST /api/expenses', () => {
  it('adds an expense with valid data', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({ title: 'Groceries', amount: 45.5, category: 'Food', date: '2026-07-20' });

    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.title).toBe('Groceries');
    expect(res.body.amount).toBe(45.5);
    expect(res.body.category).toBe('Food');
  });

  it('rejects an expense with a negative amount', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({ title: 'Refund', amount: -10, category: 'Food', date: '2026-07-20' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBeDefined();
  });

  it('rejects an expense missing required fields', async () => {
    const res = await request(app)
      .post('/api/expenses')
      .send({ title: 'Groceries' });

    expect(res.status).toBe(400);
  });
});

describe('GET /api/expenses', () => {
  it('returns all expenses', async () => {
    await request(app).post('/api/expenses').send({ title: 'Movie', amount: 20, category: 'Entertainment', date: '2026-07-20' });
    await request(app).post('/api/expenses').send({ title: 'Bus ticket', amount: 5, category: 'Transport', date: '2026-07-21' });

    const res = await request(app).get('/api/expenses');

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(2);
  });

  it('filters expenses by category', async () => {
    await request(app).post('/api/expenses').send({ title: 'Movie', amount: 20, category: 'Entertainment', date: '2026-07-20' });
    await request(app).post('/api/expenses').send({ title: 'Bus ticket', amount: 5, category: 'Transport', date: '2026-07-21' });

    const res = await request(app).get('/api/expenses?category=Transport');

    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].title).toBe('Bus ticket');
  });
});

describe('GET /api/expenses/total', () => {
  it('calculates the overall total', async () => {
    await request(app).post('/api/expenses').send({ title: 'Movie', amount: 20, category: 'Entertainment', date: '2026-07-20' });
    await request(app).post('/api/expenses').send({ title: 'Bus ticket', amount: 5, category: 'Transport', date: '2026-07-21' });

    const res = await request(app).get('/api/expenses/total');

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(25);
  });

  it('calculates the total for one category', async () => {
    await request(app).post('/api/expenses').send({ title: 'Movie', amount: 20, category: 'Entertainment', date: '2026-07-20' });
    await request(app).post('/api/expenses').send({ title: 'Snacks', amount: 8, category: 'Entertainment', date: '2026-07-21' });
    await request(app).post('/api/expenses').send({ title: 'Bus ticket', amount: 5, category: 'Transport', date: '2026-07-21' });

    const res = await request(app).get('/api/expenses/total?category=Entertainment');

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(28);
  });

  it('does not drift from float rounding on repeating decimals', async () => {
    await request(app).post('/api/expenses').send({ title: 'A', amount: 0.1, category: 'Misc', date: '2026-07-20' });
    await request(app).post('/api/expenses').send({ title: 'B', amount: 0.2, category: 'Misc', date: '2026-07-20' });

    const res = await request(app).get('/api/expenses/total');

    // plain JS 0.1 + 0.2 gives 0.30000000000000004, this only passes because amounts are stored as cents
    expect(res.body.total).toBe(0.3);
  });
});

describe('DELETE /api/expenses/:id', () => {
  it('deletes an existing expense', async () => {
    const created = await request(app).post('/api/expenses').send({ title: 'Coffee', amount: 3, category: 'Food', date: '2026-07-20' });

    const res = await request(app).delete(`/api/expenses/${created.body.id}`);

    expect(res.status).toBe(200);

    const listRes = await request(app).get('/api/expenses');
    expect(listRes.body.length).toBe(0);
  });

  it('returns 404 when deleting an id that does not exist', async () => {
    const res = await request(app).delete('/api/expenses/some-fake-id');

    expect(res.status).toBe(404);
  });
});
