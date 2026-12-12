# Agent Stack 48 — entry copy

## Project name

Auftrag mit Beleg — Submit with Evidence

## Team and primary track

Future Standard Solo · Stefan Ambrosini · Specialized AI Agents

## One-sentence pitch

A focused submission agent that asks for missing evidence, waits for a human decision, and recovers the same independently read-back receipt after an interruption.

## Problem

An assistant can say a task is complete while an entry is still missing, duplicated or unconfirmed. A dropped connection makes the problem worse: the reviewer cannot tell whether to retry or whether retrying will create another record.

## Solution

Submit with Evidence demonstrates one complete, deliberately narrow workflow. It prepares a fictional competition entry against visible source excerpts, asks for missing fields and binds the reviewed material to a source-aware fingerprint. A human approves or declines. An approval writes once to a D1 test portal, then independently reads the committed receipt back. A retry returns the same receipt ID. After a reload, the application reads the saved review and receipt without approving or submitting anything automatically.

The verified receipt can be downloaded as JSON. It contains the stored proposal fingerprint, source version and source digest, so the judge can inspect what was reviewed and what the portal returned.

## AI and technical approach

The Worker runs a compact local English/German multinomial Naive Bayes intent classifier with three classes: prepare, lookup and unrelated. Uncertain requests ask for clarification. Lookup only reads existing records; unrelated requests cannot produce a writable proposal. The model's role is intentionally inspectable and bounded.

Fixed source rules, human approval, session-scoped storage, SHA-256 fingerprints, SQL uniqueness constraints and independent readback implement the reliable execution path. The system uses Cloudflare Workers/D1 and a lightweight responsive HTML/CSS/JavaScript interface. There is no generative LLM or paid model API dependency.

## What distinguishes this prototype

The demonstration centres on the moment after a submission attempt: recover a saved pending review, recover a completed receipt, retry approval without adding a duplicate, or retain a previous rejection. Each state has a concrete database result. The spatial workflow board and quiet view help the reviewer follow the same path on desktop or mobile.

## Evaluation completed locally

Seventeen targeted scenario tests pass against the production Worker code and real in-memory SQLite through a D1 adapter. They cover English/German task routing, unrelated/uncertain requests, read-only lookup, required fields, source-bound snapshots, explicit approval, retry idempotency, rejection, pending/completed/rejected recovery, browser isolation, tampered snapshots, changed source text, cross-origin writes and malformed or oversized inputs.

These are functional regression scenarios, not a model-accuracy benchmark. They do not replace the final live browser and Cloudflare deployment checks.

## Honest limits

All competition entries and source excerpts in the demo are fictional. Link checks verify HTTPS syntax and distinct addresses, not public reachability. A receipt from the test portal is not a LabLab submission confirmation. Recovery requires the same tab and browser session. The recovered repository does not include the original model-training corpus or holdout evaluation, so no broad accuracy claim is made.

## Links to verify before final submission

- Existing demo: https://auftrag-mit-beleg-agent-stack-48.ambrosinistefan8.chatgpt.site/
- Existing team: https://lablab.build/ai-hackathons/agent-stack-48-ai-agents-hackathon/future-standard-solo
- Existing video from the 11 December email: https://www.youtube.com/watch?v=jYxsR9O12cg
- Source branch for this prepared mirror: https://github.com/ambrosinistefan8-stack/Stefan-/tree/agent-stack-48-auftrag-mit-beleg
- Source text: https://github.com/ambrosinistefan8-stack/Stefan-/blob/agent-stack-48-auftrag-mit-beleg/SUBMISSION.md
- Source code availability must be verified after branch publication.
- **Video consistency: the existing video predates the new routing, recovery and export changes. Verify it or replace/supplement it before claiming those features are shown.**
- **Live demo:** this revision was published successfully as version 3 on 12 December at 06:12:55 Europe/Zurich. Access remained owner-only at that check; jury access must be explicitly enabled and tested.

## Suggested short demonstration sequence

1. Missing video blocks preparation.
2. Add the example video and review the visible source references.
3. Approve; show the stored receipt ID.
4. Reload; show the same receipt ID restored without a new write.
5. Retry; show that the record count and ID remain unchanged.
6. Export JSON, then show read-only lookup and a declined scenario.

Actual portal submission and its confirmation are separate from this prepared entry copy.
