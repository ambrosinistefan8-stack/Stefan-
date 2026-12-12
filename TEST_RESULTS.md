# Verified local results — 12 December 2026

## Method

Node.js 24.24.0 runs the production Worker against real in-memory SQLite. A small adapter implements the D1 methods used here, including transactional batches. Each test receives a fresh database. Read-only tests check SQLite `total_changes()` before and after the operation.

Command: `npm test`

**Result: 17 tests passed, 0 failed, 0 skipped.**

| Scenario | Verified result |
|---|---|
| HTML, brief and records read | No database state created |
| Unrelated task with complete valid links | No writable proposal or database change |
| Empty/unknown task with complete valid links | Clarification, no database change |
| Lookup with and without links | Reads stored receipts, no proposal and no database change |
| Covered German preparation and lookup | Matching task routes |
| Required fields and URL syntax | Missing, identical, non-HTTPS and credential-bearing links blocked |
| Preparation and source binding | One deduplicated proposal; source digest/fingerprint present; no receipt |
| Approval and retries | Committed receipt read back; same ID on retry; one row |
| Decline and later retry | No receipt; declined status retained |
| Decline after completed approval | Conflict returned, existing receipt preserved |
| Pending recovery | Exact reviewed material read back; no write or automatic approval |
| Completed recovery | Original receipt and fingerprint returned; no duplicate or SQL change |
| Declined recovery | Rejection retained, no receipt or SQL change |
| Browser isolation | Other session cannot read, resume or decide another session's proposal |
| Tampered saved fields | Decision and resume fail before recording |
| Changed source excerpt | Previous fingerprint invalidated before approval or recovery |
| Origin, size and type boundaries | Cross-origin, oversized and malformed inputs rejected |

## Baseline defect reproduced and repaired

The recovered implementation classified an unrelated deletion/payment request as `unrelated` (score 0.997), and a receipt request as `lookup` (score 0.993), but still prepared writable proposals when the links were populated. The new regression tests verify that neither path creates a proposal, and lookup does not modify SQLite.

These model scores describe those two examples only. They are not accuracy or calibration results.

## Build and syntax

The build embeds `web/index.html`, `web/client.js` and `web/style.css` into the existing single-file Worker. JavaScript syntax is checked for the Worker and browser script. The runtime and test setup add no npm dependency.

## Deployment evidence and remaining checks

- Deployment completed: the native Sites publish result reported success for version 3 at 06:12:55 Europe/Zurich on 12 December 2026, using source commit `0e02deee56b54889b62ed923ce6ee012391f7610`. Runtime archive bytes matched the committed Worker.
- Test jury access in an unauthenticated browser. The existing Site was owner-only when inspected.
- Exercise the new visual recovery and JSON download in the real browser, including mobile layout and keyboard use.
- Confirm that the public source link loads the exact submitted revision.
- Verify or update the existing video because it predates these improvements.
- Capture the actual LabLab submission confirmation. A demo receipt cannot substitute for it.

No distributed-concurrency load test, model holdout benchmark, third-party penetration test or real external-portal submission is claimed here.
