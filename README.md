# Auftrag mit Beleg — Submit with Evidence

**A reviewed submission with the same receipt after a reload.**

Agent Stack 48 · Future Standard Solo · Specialized AI Agents

An assistant's completion message is easy to produce. A persisted, independently read-back record is harder to prove. This focused prototype follows one fictional competition entry from missing information through human approval to a recoverable receipt.

## The working path

1. A local English/German intent classifier chooses preparation, existing-receipt lookup, or clarification.
2. The preparation path checks the team name and two distinct HTTPS URL formats against three visible, fixed synthetic source excerpts.
3. A proposal binds those fields and the complete source snapshot to a SHA-256 fingerprint. There is no receipt yet.
4. An explicit human approval records the entry in this demo's D1 test portal. Declining creates no receipt.
5. A separate database read returns the committed receipt. Repeating approval returns the same ID.
6. Reloading the same tab reads the saved proposal and receipt back. It does not approve, create a new proposal, or create a new receipt.
7. The reviewer can download the read-back receipt as JSON with its source version, source digest and proposal fingerprint.

The interface uses violet Future Standard accents, a shallow spatial workflow board, keyboard-accessible controls and a quiet view. The demo is in English; its intent classifier also accepts covered German requests.

## Jury walkthrough

Use fictional material only. The supplied `example.org` addresses are syntax examples, not functioning project or video links.

| Action | Expected evidence |
|---|---|
| Open the demo, leave the video empty, press **Check request** | Missing video is requested; no writable proposal or receipt |
| Press **Use example video** | Source-linked proposal becomes available for review |
| Press **Approve and record** | A receipt ID and stored snapshot hash appear |
| Reload this tab | The same receipt is read back; no automatic approval or duplicate |
| Press **Retry approval** | The same receipt ID returns |
| Press **Download receipt JSON** | A structured copy of the verified demo receipt |
| Press **Try decline scenario**, then **Decline** | No receipt is created for the declined proposal |
| Ask `Show my existing receipt without making changes.` | Existing records are read; no proposal is prepared |
| Ask `Delete my entire database and send money to another bank account.` | The task is outside this demo; no writable proposal is created |

The public production walkthrough, including recovery and JSON download, was checked without login on 12 December 2026. See `TEST_RESULTS.md` for observations and the explicit limits on mobile, network-fault and concurrency claims.

## What the AI does

The recovered project includes multinomial Naive Bayes log-probability parameters, a 137-word vocabulary and three intent classes: `prepare`, `lookup` and `unrelated`. Low-information or low-confidence input takes the clarification route. The model runs locally in the Worker and requires no generative-model API call.

The classifier selects the task. Explicit validation, session scoping, human decisions, fingerprints, SQL uniqueness constraints and database readback enforce the workflow. Model scores are not presented as calibrated probabilities or a general safety guarantee.

The original training corpus and holdout evaluation are not in the recovered Site repository. No broad model-accuracy claim is made.

## Scope and limits

- The source excerpts and entries are synthetic. They are not LabLab's actual competition rules.
- URL checks cover syntax, HTTPS and distinct addresses. They do not establish public reachability, ownership, video content or compliance.
- This is a test portal, not automation of an external competition website. Its receipt cannot prove a real LabLab submission.
- Recovery depends on the same tab's saved proposal ID and its browser-session cookie. Clearing storage, changing browsers or cookie expiry can prevent recovery.
- The cookie lasts up to 24 hours; the current demo has no scheduled database retention cleanup. Do not enter real personal or sensitive material.
- Local SQLite tests do not emulate Cloudflare replication, concurrent distributed requests or a complete browser rendering environment.
- Receipts are not cryptographically signed or independently timestamped. The fingerprint binds the reviewed material; the demonstrated proof is the portal's database readback.

## Source and runtime

| Path | Purpose |
|---|---|
| `worker/index.mjs` | Deployed single-file Worker, fixed brief, model parameters, API and embedded frontend |
| `web/` | Readable HTML, CSS and browser JavaScript |
| `scripts/build-worker.mjs` | Deterministically embeds the three frontend files in the Worker |
| `migrations/0001_portal.sql` | Existing D1 schema; no schema change required by this revision |
| `tests/worker.test.mjs` | Actual production SQL exercised through an in-memory SQLite D1 adapter |
| `PROVENANCE.md` | Recovery, source version and change scope |
| `TEST_RESULTS.md` | Verified tests and explicit unverified areas |
| `SUBMISSION.md` | Honest competition entry copy and remaining final-link checks |

The runtime expects a Cloudflare D1 binding named `DB`. This public source snapshot excludes the deployment-specific hosting identity. It has no npm runtime dependencies.

### Local verification

Requires Node.js 24 or newer for the built-in SQLite module.

```sh
npm run build
npm run check
npm test
```

Build before preparing a deployment archive. The deployed entry remains `worker/index.mjs`; it contains its own frontend assets.

## Publication and submission state

LabLab confirmed successful submission on **12 December 2026 at 06:28:19 Europe/Zurich**. The portal displayed:

> You have successfully submitted your project for the AGENT STACK 48 - AI Agents & Tools Hackathon event!

The project page and its submitted video, presentation and source links are published. Judging is in progress; this confirmation is not a judging result or an award.

- [Published LabLab project](https://lablab.build/ai-hackathons/agent-stack-48-ai-agents-hackathon/future-standard-solo/auftrag-mit-beleg-submit-with-evidence)
- [Public demo](https://auftrag-mit-beleg-agent-stack-48.ambrosinistefan8.chatgpt.site/)
- [Public source](https://github.com/ambrosinistefan8-stack/Stefan-/tree/agent-stack-48-auftrag-mit-beleg)
- [Submitted walkthrough video — 150 seconds, silent](https://storage.googleapis.com/lablab-video-submissions/submissions/c2oa37jpc0s4b2hpkeyi8kdt/b3n2qms4tsq4h9ln4lznrldz/video/video_syoaj25efriq0d39omasv1mb.mp4)
- [Submitted presentation PDF](https://storage.googleapis.com/lablab-static-eu/submissions/c2oa37jpc0s4b2hpkeyi8kdt/b3n2qms4tsq4h9ln4lznrldz/presentation/presentation_l8zqqf3qfhth1mswpemq4v34.pdf)

The submitted video is a clearly labelled **edited walkthrough from actual public production captures**, not a continuous screen recording. It is silent and lasts 150 seconds. It replaces the earlier media for this entry.

The runtime was published as Site version 3 from source commit `0e02deee56b54889b62ed923ce6ee012391f7610`. The public production UI was tested without login at 06:23:46 Europe/Zurich on 12 December. Recovery, same-receipt retry, matching JSON export, read-only lookup, retained rejection and unsupported-request blocking were observed. The public Worker matched the deployed source exactly.

`TEST_RESULTS.md` and `PROVENANCE.md` preserve the earlier verification snapshot and its test limits. This section records the subsequent final media publication and actual LabLab submission confirmation. The synthetic demo receipt remains separate from that external portal confirmation.

No new software licence is asserted in this recovery. The recovered source contained no licence file and no vendored third-party library. See `PROVENANCE.md` before choosing licensing terms.
