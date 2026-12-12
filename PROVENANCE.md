# Public source provenance

## Source snapshot

Project: Auftrag mit Beleg — Submit with Evidence. Team: Future Standard Solo, Stefan Ambrosini.

The existing original Site source was recovered on 12 December 2026 at commit `ec42f99dcabce3f199cd88033ac5883c8e541cd3`. The reviewed update is source commit `0e02deee56b54889b62ed923ce6ee012391f7610`, published successfully as Site version 3 on 12 December 2026 at 06:12:55 Europe/Zurich. The public production interface was subsequently checked without login on 12 December 2026 at 06:23:46 Europe/Zurich.

This twelve-file public snapshot preserves the runtime, readable interface, SQL schema, build script and regression tests from that reviewed update. Documentation is adapted to remove internal hosting identifiers and local environment paths. The public source branch was published and read back; its Worker matched the deployed source. The actual LabLab submission still requires its own confirmation.

## Inherited material

The original source embedded the frontend, a fixed synthetic brief and compact Naive Bayes classifier parameter tables in one Worker. Its header identified generation from a Python reference and public frontend files. The original Python/training sources and any earlier holdout evaluation were not present in the recovered repository. No broad model-accuracy claim is made.

## Reviewed changes

- Lookup is read-only; unrelated and uncertain requests cannot create writable proposals.
- Complete source text and version are included in proposal fingerprints.
- A browser-scoped read endpoint recovers pending, approved and rejected state.
- Reload restores the saved material without automatic approval or a new record.
- Verified demo receipts can be exported as JSON.
- Violet accents, explicit model role and honest URL-syntax limits are visible.
- Seventeen focused functional regression tests exercise production SQL in real SQLite.

No competitor code, external training data, generative-model API, third-party frontend library, private document or credential was added. Internal deployment identity is omitted from this snapshot.

## Data and compatibility

The fixed fictional source version is `synthetic-brief-v1`. The fingerprint schema is `submit-with-evidence/proposal-v2`. Old proposal fingerprints require a new review under this stronger binding; they are not silently approved. The SQL schema is unchanged. Only synthetic entries are appropriate for this demo.

## Licensing

The recovered original had no licence file. This recovery does not invent a licence grant for inherited material. No third-party library is vendored. A distribution licence remains an owner decision after confirming the rights to the original source.

## Public live verification and media status

The public production UI was checked without login on 12 December 2026 at 06:23:46 Europe/Zurich. Preparation, pending/completed reload recovery, same-ID retry, matching JSON export, read-only lookup, rejection recovery and unsupported-task blocking were observed. The completed sequence retained one synthetic receipt, `B-7D2F68A210B74926`. See `TEST_RESULTS.md` for the full scope and limitations.

No physical mobile-device test, injected network outage or distributed-concurrency test is claimed. The pending updated walkthrough is an edited assembly of actual public UI captures, not a continuous recording. No final LabLab portal submission or acceptance is asserted.

Public demo: https://auftrag-mit-beleg-agent-stack-48.ambrosinistefan8.chatgpt.site/

Public source: https://github.com/ambrosinistefan8-stack/Stefan-/tree/agent-stack-48-auftrag-mit-beleg
