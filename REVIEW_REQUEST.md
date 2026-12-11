# Review handoff

Open for review: owner-selected issue sequence executed as separate PRs,
no merges before owner approval — #96 audit-boundary qualification (docs
narrowed to normalized completed/halted finalization, 3 synthetic
negative tests; PHPUnit 616 / PHPStan / validate / link checker green
locally) and #97 browser capability/evidence map (alpha.3 vs
main/unreleased, native-evidence gap for the Chrome 160+ hint retained;
512 vitest green, [PR #101](https://github.com/kefyusuf/surfacerelay/pull/101)). #98–#99 and the Dependabot alert queue (#95 + 17
alerts) follow in order.

`main` is current after the outreach send, the December
momentum check, T-931/T-932/T-933 and Dependabot waves 2–3 (2026-12-02);
no open dependency alerts:

- T-923…T-926: sector-norms review record + pre-outreach hygiene
  ([PR #67](https://github.com/kefyusuf/surfacerelay/pull/67)), PHPStan
  level-5 gate ([PR #68](https://github.com/kefyusuf/surfacerelay/pull/68)),
  filament-live drift repair — root cause: the Filament >= 5.10.2
  notification mailbox needs a cross-request cache store
  ([PR #69](https://github.com/kefyusuf/surfacerelay/pull/69)), ruff gate
  ([PR #70](https://github.com/kefyusuf/surfacerelay/pull/70)).
- T-927…T-929 (owner-grouped backlog): Dependabot
  ([PR #71](https://github.com/kefyusuf/surfacerelay/pull/71)), CI hygiene
  — concurrency/timeouts/caches + monthly htmx-fixture schedule
  ([PR #78](https://github.com/kefyusuf/surfacerelay/pull/78)), branch
  protection on `main` (settings-only).
- T-930: first Dependabot wave merged (actions v7, typescript 7.0.2 +
  vitest 5.1.0 in both packages, pip floors) — each PR row-by-row verified;
  same-package pairs merged sequentially so the combined tree is CI-proven.

Current gates on every PR: contract, php-lint, python-lint, browser,
phpstan (branch protection) + the full validate suite. Merged 2026-12-02:
#88 (T-932 php-tests drift fix, main-based), #83 (outreach docs),
#84 (momentum log), #85 (T-931 adapter change), #86 (wave-2 triage),
#79/#80/#81/#82 (Dependabot wave 2), #89 (fast-uri lock-only bump),
#92 (T-933 t907 fixture lock refresh). The first outreach was sent as @kefyusuf
([issue #1130](https://github.com/liberusoftware/project-ecommerce-laravel-filament/issues/1130));
cool-off until 2026-12-16. No open PRs. Remaining work is signal-gated:
a reply to the send, consumer feedback, the next monthly momentum entry,
and owner selection of parked backlog items.
