# Smart Expense Tracker API

A REST API to manage personal expenses. Built with Node.js and Express. No database,
data is persisted to a local JSON file (`data/expenses.json`, created automatically
on first write) so it survives a server restart.

## Install

```
npm install
```

## Run the server

```
npm start
```

Server starts on `http://localhost:3000` (set `PORT` env var to use a different port).

## Run tests

```
npm test
```

Runs the Jest + Supertest suite in `tests/`.

## Endpoints

### Add an expense
`POST /api/expenses`

Body (JSON):
```
{
  "title": "Groceries",
  "amount": 45.5,
  "category": "Food",
  "date": "2026-07-20"
}
```
Returns `201` with the created expense (includes generated `id`). Returns `400`
if `title`, `amount`, `category` or `date` is missing/invalid, or if `amount` is
not greater than 0.

### View all expenses
`GET /api/expenses`

Returns `200` with an array of all expenses.

### Filter by category
`GET /api/expenses?category=Food`

Returns `200` with expenses matching the category (case insensitive).

### Totals
`GET /api/expenses/total`

Returns the overall total, e.g. `{ "category": "all", "total": 45.5 }`.

`GET /api/expenses/total?category=Food`

Returns the total for just that category.

### Delete an expense
`DELETE /api/expenses/:id`

Returns `200` with the deleted expense, or `404` if the id doesn't exist.

## Notes

- Data is persisted to `data/expenses.json`. The file (and folder) is created
  automatically on the first write, and gitignored since it's generated data,
  not source. If the file is missing or gets corrupted, the server just starts
  with an empty list instead of crashing.
- Amounts are stored internally as integer cents to avoid floating point drift
  on totals (e.g. `0.1 + 0.2` in plain JS is `0.30000000000000004`). The API
  itself still takes and returns decimal amounts like `45.5`.
- Set `EXPENSES_FILE` to point the server at a different data file, this is how
  the test suite keeps its data separate from `data/expenses.json`.
- Requests are logged to the console (method, path, status, duration), skipped
  automatically during `npm test`.
- See [AI_NOTES.md](AI_NOTES.md) for how AI tools were used while building this.
