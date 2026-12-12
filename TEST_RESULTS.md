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

## Public production browser verification

Observed on **12 December 2026, 06:23:46 Europe/Zurich** at:

https://auftrag-mit-beleg-agent-stack-48.ambrosinistefan8.chatgpt.site/

The interface was accessible without login and used the published production Worker from source commit `0e02deee56b54889b62ed923ce6ee012391f7610`. The following checks were observed through the actual public UI:

| Step | Observed result |
|---|---|
| Missing video | No proposal and zero records |
| Prepare complete material | Exact reviewed proposal displayed; zero records |
| Reload while pending | Same proposal restored; human decision still required; zero records |
| Approve | Receipt ID and snapshot displayed; one record |
| Reload after approval | Same receipt ID; one record |
| Retry approval | Existing receipt reused; same ID and one record |
| Download receipt JSON | File downloaded and parsed; receipt ID and fingerprint matched the visible result |
| Lookup | Read-only result; no writable proposal; same one record |
| Decline separate scenario | No additional receipt; original one record retained |
| Reload declined scenario | Earlier rejection remained in force |
| Unrelated request with complete links | No writable proposal; same one record |
| Quiet view via keyboard | Enter activated the toggle; `aria-pressed` became `true` |
| Model explanation | Explicit local classifier/no generative LLM disclosure and HTTPS-syntax-only limitation visible |

### Sample-run evidence

This is a **synthetic test-portal receipt**, not proof of a LabLab competition submission.

- Receipt: `B-7D2F68A210B74926`
- Proposal: `P-efcfc4c925f74987b7273c8fbbcd1f1b`
- Final record count after approval, reload, retry, lookup, decline and unsupported task: **1**
- Proposal fingerprint: `f86c5846944fdf35836171ca84b73418d63ede9d0cd1390ab65e2b5770f40a94`
- Source version: `synthetic-brief-v1`
- Source digest: `5199b8af8d99e227b45fd7a9d0dbb36be42163f539b6f77ad9ff3a4db3199a76`

The downloaded JSON agreed with the visible receipt ID and fingerprint. It contained fictional example.org addresses and the synthetic source excerpts.

### Exact limits

- No physical Android device or mobile viewport was tested.
- Reload was tested. No actual network interruption was injected.
- No distributed-concurrency or external-portal-integration test was performed.
- Keyboard verification covered the quiet-view toggle; it is not a full accessibility audit.
- Captures come from the actual public production UI. The planned walkthrough is edited from captures; it is not continuous video recording.

## Deployment and code evidence

The native publish result reported success for Site version 3 at 06:12:55 Europe/Zurich on 12 December. Runtime archive bytes matched source commit `0e02deee56b54889b62ed923ce6ee012391f7610`. The public GitHub Worker was subsequently read back; Git blob `95e7ecfe27076078c19d394b34313ffabc597a4a` matched the same local/deployed Worker.

## Still separate from these checks

The final edited media file/link and the actual LabLab submission confirmation are not asserted here. No model holdout benchmark, penetration test, mobile-device test, injected-network-fault test or distributed-concurrency result is claimed.
