# Tasks

Open work only. Each task: scope, acceptance, verification. Completed tasks keep a
one-line entry; full history is in
[`docs/archive/TASKS-through-2026-10-04.md`](docs/archive/TASKS-through-2026-10-04.md).

## Open

### T-931 — WebMCP API drift assessment (selected 2026-12-02, momentum signal #4)

- Scope: test-first assessment of the Chrome 151–160 `document.modelContext` changes and the 2026-12-01 spec draft against `packages/browser-runtime` projection and runtime types; confirm ADR-0005 keeps browser-API compatibility inside the adapter; decide whether any public contract is touched.
- Acceptance: a failing test is written before any fix; adapter/runtime changes only where evidence requires them; a public-contract change carries schema/fixture/conformance/ADR updates in the same change; a decision is recorded in `docs/DECISION-REGISTER.md` only if a public contract is touched.
- Verification: `npm run typecheck` and `npm test` in `packages/browser-runtime`, `python scripts/validate.py`, `python scripts/check_docs_links.py`.

Beyond T-931 the repository-side queue is signal-gated — new selections come from three sources only:
1. a reply to the first outreach send
   ([issue #1130](https://github.com/liberusoftware/project-ecommerce-laravel-filament/issues/1130))
   and any filed
   [consumer-feedback](.github/ISSUE_TEMPLATE/consumer-feedback.yml) reports
   (intake process: [REPORT-INTAKE.md](docs/consumers/outreach/REPORT-INTAKE.md));
2. monthly entries in the
   [WebMCP momentum watch](docs/plans/2026-10-28-webmcp-momentum-watch.md)
   (each signal has a pre-agreed pivot);
3. an owner decision on any standing item (the
   [sector-norms review backlog](docs/plans/2026-11-17-sector-norms-review.md)
   holds parked candidates).

## Done

| Milestone | Tasks |
| --- | --- |
| Momentum watch — Dec check | 2026-12-02 check (due 12-01): all six signals logged with sources; signal #4 met (Chrome 151–160 `document.modelContext` changes + 2026-12-01 spec draft) → T-931 selected; #1/#2/#3/#5/#6 no pivot; harness pin drift (1.10.1 vs 1.14.0) and Brave stable 2027-01-05 noted for the next check; validate + link checker PASS |
| First outreach send | Owner-authorized Draft 1 sent 2026-12-02 as @kefyusuf to the renamed candidate (`liberusoftware/project-ecommerce-laravel-filament`, [issue #1130](https://github.com/liberusoftware/project-ecommerce-laravel-filament/issues/1130)); stale repo name/verification stamp fixed in DRAFTS.md/TARGETS.md/CONTACT-LEDGER.md, Chrome-150+ flag note added, docs link checker PASS; cool-off until 2026-12-16; delivered via [PR #83](https://github.com/kefyusuf/surfacerelay/pull/83) + external issue |
| Dependabot first wave | T-930 all six first PRs evaluated with row-by-row check verification and merged: actions group → v7 ([PR #75](https://github.com/kefyusuf/surfacerelay/pull/75)), pip group (jsonschema ≥4.26.0 floor, ruff ≥0.17.5 floor) ([PR #73](https://github.com/kefyusuf/surfacerelay/pull/73)), typescript 7.0.2 in both packages ([PRs #72](https://github.com/kefyusuf/surfacerelay/pull/72)/[#77](https://github.com/kefyusuf/surfacerelay/pull/77)), vitest 5.1.0 in both packages ([PRs #74](https://github.com/kefyusuf/surfacerelay/pull/74)/[#76](https://github.com/kefyusuf/surfacerelay/pull/76)); each same-package pair merged sequentially with a dependabot rebase between, so the TS7+vitest5 combination is CI-proven; main green after the wave |
| Branch protection | T-929 `main` protected via API (2026-11-19): required checks (contract, php-lint, python-lint, browser, phpstan), force-pushes/deletions blocked; admin bypass preserved and no PR requirement — deliberate solo-workflow deviation, documented in the review note; settings-only, no PR |
| CI hygiene | T-928 composer/pip caches, `concurrency` + cancel-in-progress on all nine workflows, `timeout-minutes` on every job, monthly `htmx-fixture` schedule (branch-push+PR double run stays — same-tree ref groups cannot dedup it); delivered via [PR #78](https://github.com/kefyusuf/surfacerelay/pull/78) with a follow-up scoping fix (`cache: pip` kept only on the 8 jobs that install `requirements-dev.txt` — the rest fail the post-cache save on cold runners) |
| Dependency updates | T-927 `.github/dependabot.yml`: github-actions + pip weekly (grouped into single PRs), composer + npm monthly on the publishable package manifests; examples/acceptance fixtures stay deliberate drift probes (fresh resolutions + monthly path-gated schedules); delivered via [PR #71](https://github.com/kefyusuf/surfacerelay/pull/71) |
| Python lint gate | T-926 `pyproject.toml` + ruff (signal-bearing core: pyflakes + syntax/runtime) over the `scripts` tree; one unused-import fix; `python-lint` CI job installs `requirements-dev.txt` and fails on findings; delivered via [PR #70](https://github.com/kefyusuf/surfacerelay/pull/70) |
| Browser proof drift repair | T-925 filament-live root cause: Filament >= 5.10.2 flushes approval notifications to a scoped NotificationMailbox cache that the demo's per-request `array` store lost between requests — demo pins the persistent `file` store; toast assertion tolerates first-approval latency; workflow gains a monthly schedule so fresh-resolution dependency drift surfaces without an unrelated trigger; verified 16/16 Playwright in Docker on Filament 5.11.4; delivered via [PR #69](https://github.com/kefyusuf/surfacerelay/pull/69) |
| Static analysis gate | T-924 PHPStan level 5 on `packages/laravel` (composer `phpstan` script, `phpstan.neon` + committed 23-entry baseline of deliberate fail-closed runtime guards and consumer-trait-mediated calls); new CI job fails on any finding outside the baseline; delivered via [PR #68](https://github.com/kefyusuf/surfacerelay/pull/68) |
| Repo landing & hygiene | T-923 [sector-norms review](docs/plans/2026-11-17-sector-norms-review.md) recorded with a prioritized signal-gated backlog; `.gitignore` covers bytecode caches, package-local Composer locks and `.mimosa` state; repo description/topics applied and npm `latest` dist-tag kept at alpha.1 by owner decision; delivered via [PR #67](https://github.com/kefyusuf/surfacerelay/pull/67) |
| One-command try-it flow | T-922 [try-it.sh](examples/minimal-quickstart/try-it.sh) + committed toolchain Dockerfile + demo seeder: fresh registry consumer, seeded demo data, serve on 8080, Chrome checklist, self-diagnosing port-forward warning; verified end to end (setup/seed/serve/endpoints/PHPUnit 5/5 in the demo); getting-started prerequisites table + expected console outputs; delivered via [PR #66](https://github.com/kefyusuf/surfacerelay/pull/66) |
| Repository docs refresh | T-921 README (A2-08 acceptance status, when-to-use in the reading order, link checker documented) and the CHANGELOG Unreleased section covering T-912…T-920; delivered via [PR #65](https://github.com/kefyusuf/surfacerelay/pull/65) |
| Independent QA follow-ups | Adversarial sub agent review: baseline reproduced exactly (195 Python tests, 508 vitest, 271 links, validate green), 11 consumer-facing files clean against all architecture rules, quickstart doc verbatim-faithful; two cosmetic follow-ups fixed (glue try/catch + identity pre-check, acceptance-receipts wording); outreach send parked by owner decision |
| WebMCP momentum watch | T-918 [docs/plans/2026-10-28-webmcp-momentum-watch.md](docs/plans/2026-10-28-webmcp-momentum-watch.md): six signals with pre-agreed pivots (unflagged stable ship, second browser, DevTools MCP graduation, API changes, two-quarter stall → MCP-first re-weight, competing adoption) and an append-only monthly log; delivered via [PR #62](https://github.com/kefyusuf/surfacerelay/pull/62) |
| Windows test-harness portability | T-919 restore the CWD before `TemporaryDirectory` cleanup in the conformance review regression test — Windows removed the still-CWD temp directory on every run (WinError 32); verified locally (module 2/2, full 14-module Python suite OK, validate green) and hosted; delivered via [PR #63](https://github.com/kefyusuf/surfacerelay/pull/63) |
| Outreach intake readiness | T-917 [REPORT-INTAKE.md](docs/consumers/outreach/REPORT-INTAKE.md) (triage categories, evidence rules, metrics, loop-closure) plus the standalone [docs link checker](scripts/check_docs_links.py) — 255 links verified, six broken pointers fixed, check added to the send checklist; delivered via [PR #61](https://github.com/kefyusuf/surfacerelay/pull/61) |
| When-to-use decision guide | T-916 [when-to-use.md](docs/consumers/when-to-use.md): honest exclusion of stateless CRUD up front, decision table, niche signals, per-action cost; POSITIONING and the quickstart link to it; delivered via [PR #60](https://github.com/kefyusuf/surfacerelay/pull/60) |
| Send-ready contact drafts | T-915 [DRAFTS.md](docs/consumers/outreach/DRAFTS.md) (two personalized drafts + generic template), append-only [contact ledger](docs/consumers/outreach/CONTACT-LEDGER.md), live-verification stamps on the candidate research (liberu pushed 2026-10-27 on Filament ^5.11 — exact stack match); delivered via [PR #59](https://github.com/kefyusuf/surfacerelay/pull/59) |
| External consumer outreach kit | T-914 [OUTREACH.md](docs/consumers/outreach/OUTREACH.md), 14-field [feedback form](docs/consumers/outreach/FEEDBACK-FORM.md), GitHub `consumer-feedback` issue template and dated [candidate research](docs/consumers/outreach/TARGETS.md); delivered via [PR #58](https://github.com/kefyusuf/surfacerelay/pull/58) |
| Verified minimal quickstart | T-913 `docs/consumers/getting-started.md` plus the verbatim [`examples/minimal-quickstart`](examples/minimal-quickstart/) overlay; fresh registry consumer CI: `PASS_T913_QUICKSTART_READ_ONLY` 5/5 and `PASS_T913_GLUE_NODE_ONLY` 3/3; delivered via [PR #57](https://github.com/kefyusuf/surfacerelay/pull/57) |
| Real Chrome native proof | A2-08 `document.modelContext` discovery/invocation on the A2-02 read-only consumer: local native receipts (discovery, invocation + audit delta, forged/missing fail-closed, server-owned denial, unmount, re-registration, guest no-tools) and hosted wiring receipt `PASS_A2_08_PAGE_WIRING_ONLY` with A2-02a/B1/B2 regressions; delivered via [PR #56](https://github.com/kefyusuf/surfacerelay/pull/56) |
| Filament notification drift repair | T-912 confirmation approval test registers the Filament support/notifications providers with array stores, restoring `assertNotified` under Filament >= 5.10.2's scoped `NotificationMailbox`; no production or constraint change; delivered via [PR #55](https://github.com/kefyusuf/surfacerelay/pull/55) |
| Independent A2 consumer gate | A2-01 registry-installed consumer gate ([PR #51](https://github.com/kefyusuf/surfacerelay/pull/51)); A2-02a server read-only dispatch (12 hosted Laravel tests) and A2-02b B1 mounted binding production (2 hosted tests) pass; A2-02 B2 descriptor emission (3/3) and browser wiring (15/15) receipts pass with A2-02a/B1 regressions, delivered via [PR #54](https://github.com/kefyusuf/surfacerelay/pull/54); [A2-02 gate](scripts/acceptance/a2-alpha3/A2-02-INTEGRATION-GATE.md), [B2 pilot](scripts/acceptance/a2-02-browser-pilot/README.md) |
| Coordinated alpha.3 publication | T-911 `0.1.0-alpha.3` published on npm/Packagist; immutable source/mirror/tags, 205 installed files, actual registry consumers, 23 HTTP/seven fault and nine native/SQL controls verified; [receipt](docs/reviews/alpha-0.1.0-alpha.3-publication.json) |
| Reusable Filament selection driver | T-910 accepted under D-075; Docker 508 browser/16 live browser/30 HTTP controls, clean artifacts, native SQL/replay and independent reviews pass; [acceptance](docs/reviews/t910-filament-acceptance.md); delivery/hosted checks: [PR #47](https://github.com/kefyusuf/surfacerelay/pull/47) |
| Coordinated alpha.2 publication | T-909 `0.1.0-alpha.2` published on npm/Packagist; exact source/mirror/tags/199 manifest files, registry consumers and native/SQL response-loss/replay controls verified; [receipt](docs/reviews/alpha-0.1.0-alpha.2-publication.json) |
| Native WebMCP error behavior | T-908 accepted under D-079; Docker/native/SQL checks and independent review pass; [PR #44](https://github.com/kefyusuf/surfacerelay/pull/44) merged and main CI passed; [evidence](docs/reviews/t908-native-acceptance.md) |
| Registry-installed Filament consumer | T-907 accepted through owner-authorized Chrome native tools and SQL proof; 23 HTTP checks, 3 generator tests, canonical validation and independent source/evidence review pass; scoped demo/stack/volumes/tabs removed; [evidence](docs/reviews/t907-filament-acceptance.md), [PR #43](https://github.com/kefyusuf/surfacerelay/pull/43) |
| Registry-installed Livewire consumer | T-906 real mounted consumer accepted; 15 signed HTTP checks, native agent/SQL one-effect proof, required validation and independent review pass; [evidence](docs/reviews/t906-livewire-acceptance.md), [PR #42](https://github.com/kefyusuf/surfacerelay/pull/42) |
| Registry-installed browser pilot | T-905 local Docker/native-agent refund and separate simulated 3D checkout accepted; 31 HTTP and 6 DOM-wiring tests, required validation and independent review pass; [evidence](docs/reviews/t905-checkout-acceptance.md), [PR #41](https://github.com/kefyusuf/surfacerelay/pull/41) |
| First alpha publication | T-904 `0.1.0-alpha.1` published on npm/Packagist; exact source/tag/mirror/hash provenance, 187 Python tests and local/tagged/registry consumers verified; [receipt](docs/reviews/alpha-0.1.0-alpha.1-publication.json) |
| Publication preparation | T-903 metadata/dry-runs, mirror provenance, private intake/decision dispositions and kefyusuf browser/CLI owner authority verified; owner approved interactive 2FA route, deferring unattended scoped-token/OIDC provisioning |
| Alpha preparation | T-901 scope/candidates and T-902 installed Laravel HTTP/authorization/shared-store races verified; [preparation evidence](docs/reviews/alpha-installed-application.md); final publication recorded under T-904 |
| M0 Contract foundation | schemas, fixtures, validator |
| M1 / M1.1 Laravel kernel + hardening | ActionBus, policies, tenancy |
| M2 Livewire binding | binding producer, exposure |
| M3 Browser runtime / WebMCP | registry, projection, registration lifecycle |
| M4 Trust controls | confirmation receipts, idempotency, redaction, audit |
| M5 Filament vertical | record, selection, filters, confirmation bridge |
| M6 HTMX portability | T-601…T-604 |
| M7 Conformance / bridges | T-701 runner, T-702 adapter guide, T-703 Laravel MCP, T-704 OpenAPI importer |
| M8 Release readiness | T-801 artifact contract, T-802 Laravel artifact, T-803 browser artifact |
| M8 readiness | T-805 reviewed, PR #34 merged with owner approval; exact merged-main artifacts/both clean consumers, Docker Python 158 tests and main CI 20 checks pass; publication NO-GO |
| M8 docs | T-804 consumer guides, CHANGELOG, SECURITY, versioning, release checklist, README |
| T-809 review correction | Sorted challenge/receipt locks; three negative regressions; Docker Laravel 611 tests (2 skipped), canonical validation and independent real-store reproduction pass |
| T-807b review evidence | Receipt secrecy/protected-call controls and cross-session signed-snapshot replay preserve owner retry; storage mutation fails, restored Chrome + Docker 16 tests and scoped review pass; existing Laravel 612 tests (2 skipped) |
| T-807a review correction | Table-state guards and component-wide overlap exclusion prevent stale/overwritten selection; real RED before fixes, Chrome + Docker Filament 15 tests, independent guard matrices and canonical validation pass |
| T-808 review correction | Deferred confirmation remains unknown outcome; owner-approved value envelope isolates business control keys; RED first, Docker browser 398 tests/typecheck, 22 shared schema fixtures, real HTMX 14 tests and independent review pass |
| Post-M8 WebMCP | native `document.modelContext` proof; T-806 HTMX request-failure reporting (D-074 proposed); T-807a live Filament panel proof + selection sync (D-075 proposed); T-807b approved retry on the agent path (D-076 proposed); T-809 distinct confirmation receipt (D-077 proposed); T-808 HTMX business output via `HX-Trigger` (D-078 proposed) |





