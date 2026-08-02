# AI Notes

## How AI was used

### What Claude built
- Built with Claude Code, Anthropic's CLI agent, run like an assistant, not the
  other way around.
- Given the assignment email directly, told to use Node/Express.
- First pass covered: `src/store.js`, `src/routes/expenses.js`,
  `src/app.js`/`src/server.js`, the test files, `README.md`.
- None of it was hand-typed by me, it's AI generated code.

### Software Development cycle
This wasn't planned as a formal process going in, but it naturally landed as a Software development cycle because I was reviewing output and directing the next step every time,
not letting Claude run on its own and iterating it with every change:

- Requirements: the assignment given, used as the spec.

- Initial implementation: Claude covered the four required operations on
  Express with in-memory storage.

- I verified that first pass myself: ran `npm test`, smoke tested with curl
  (added an expense, listed them, checked the total, sent a negative amount
  and got a 400 back, deleted one and watched the total drop to 0), before
  deciding anything needed to change.

- Code review: instead of accepting the first version, I asked for the real
  trade-offs on money handling, persistence, and logging. That's where the
  three architectural decisions below came from.

- I approved three specific changes and had Claude implement them.

- I had the test suite extended to cover the new behavior, including the
  float drift and corrupted file edge cases.

- Re-verification: reran the full suite, restarted the server to confirm
  persistence held, and ran 0.1 + 0.2 through the total endpoint myself to
  confirm it came back as 0.3, not 0.30000000000000004.

- Also checked `npm audit` along the way. Express itself has zero
  vulnerabilities, the 20 flagged ones are all in Jest's dev dependencies and
  don't ship with the API.

## Claude's initial decisions

Before I made any of the calls below, Claude made a set of implementation
decisions on its own while putting together the first pass, since all I gave
it was the assignment email and told it to use Node/Express:

- Route design: `POST /api/expenses`, `GET /api/expenses` with an optional
  `?category=` filter, `GET /api/expenses/total` with the same filter, and
  `DELETE /api/expenses/:id`. Filtering got folded into the existing GET route
  through a query param instead of a separate endpoint.

- Validation: hand rolled checks for title, amount, category, and date instead
  of a schema library, the assignment is small enough that a dependency for
  this felt unnecessary.

- IDs: `crypto.randomUUID()`, built into Node since v14.17, instead of adding
  the `uuid` package.

- Category matching: case insensitive, so `Food` and `food` aren't treated as
  different categories. Wasn't explicitly asked for, just avoided an easy way
  to get an empty result by mistake.

- Error handling: a 404 for unmatched routes and one generic error handler for
  anything unexpected, including malformed JSON bodies.

- First pass storage: a plain in-memory array and floats for the amount field,
  which is what I later asked to change. Claude's first take covered the
  assignment's stated minimum (no database required), not data surviving a
  restart or correct money math, those came later.

- Test stack: Jest and Supertest, structured around one normal case, one
  invalid input, and one edge case per endpoint rather than testing every
  possible input.

## Architectural decisions I made

Claude's first pass covered the four required operations correctly, plain array,
floats for money, no persistence, no logging. Before finalizing anything, I asked
for three specific improvements.

### 1. Money handling
- Amounts were plain floats, and floats have that classic problem where
  `0.1 + 0.2` doesn't equal `0.3` in JavaScript.
- For an expense tracker that's not cosmetic, it hits the totals endpoint
  directly, one of the things this assignment actually grades.
- Asked for amounts to be stored as integer cents internally, only converted to
  a decimal at the API boundary, so the request/response shape never changes.

### 2. Persistence
- An expense tracker that forgets everything the second the process restarts
  felt half finished. The assignment explicitly allows a JSON file as storage.
- Wanted the failure modes covered too, not just read and write a file:
  - What happens on a fresh checkout when the file doesn't exist yet.
  - What happens if it's there but corrupted from a bad shutdown or a manual edit.
- Both cases needed to fail safe and start clean instead of crashing the
  server, checked that's actually what happens rather than just trusting it.

### 3. Logging
- There was zero visibility into what was hitting the API.
- Asked for a basic request log: method, path, status code, response time.
- Enough to answer "what happened" if something breaks, without turning into
  noise during test runs.

### What I said no to
- A validation library like zod.
- A layered controller/service split.
- A fixed category whitelist.
- All three are reasonable in a bigger codebase, but for an API this size
  they're complexity looking for a problem. Rather ship something small and
  correct than something padded out to look more "enterprise."

## What I'd flag rather than blindly accept

### Generic error handler
- `src/app.js` returns `{ error: "something went wrong" }` for anything
  unexpected.
- A real production service would want proper error codes per failure type,
  but adding that here felt like scope creep the assignment never asked for.

### No rate limiting, auth, or pagination
- None of it exists on `GET /api/expenses`.
- Not because it was forgotten, just no point building for a problem this
  project doesn't have.

### Synchronous file writes
- `src/store.js` uses `fs.writeFileSync`, fine for the traffic this will ever
  see, but it blocks the event loop for a moment on every write.
- If this were an actual service with real concurrent traffic, the fix isn't
  making the writes async, it's swapping the JSON file for a real database.
  A flat file was never going to scale past this assignment anyway.










































































































