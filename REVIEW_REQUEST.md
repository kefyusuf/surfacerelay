# Review handoff

No open branch. `main` is current and green after the infrastructure cycle
and the first Dependabot wave (2026-11-19):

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
phpstan (branch protection) + the full validate suite. Open stacked PRs:
[#83](https://github.com/kefyusuf/surfacerelay/pull/83) (outreach docs),
[#84](https://github.com/kefyusuf/surfacerelay/pull/84) (momentum log),
[#85](https://github.com/kefyusuf/surfacerelay/pull/85) (T-931 adapter
change), [#86](https://github.com/kefyusuf/surfacerelay/pull/86)
(wave-2 triage) and this branch (T-932 drift fix). The first outreach was sent
2026-12-02 as @kefyusuf
([issue #1130](https://github.com/liberusoftware/project-ecommerce-laravel-filament/issues/1130)).
The December momentum check logged all six signals and met signal #4;
T-931 was delivered test-first (RED: 3 failing tests; GREEN: 512 vitest,
typecheck clean): optional Chrome 160 `waitForToolsUntil` hint in the
adapter, no core contract change. Wave 2 (#79–#82) was triaged green
locally/CI but not merged: #79 lock refresh kept `content-hash` and
`composer.json` unchanged; #80 floors verified with local pip/validate/ruff;
#81/#82 passed 508/184 vitest tests and typecheck. The repo-wide php-tests
drift (`Target class [filament] does not exist` on docs-only #83 too) was
fixed in this branch test-first: a 14-class Testbench trait registers
Livewire + Filament providers explicitly; locally 613 PHPUnit tests pass
with fresh Filament 5.12.4 and PHPStan is clean. After merging the stack,
re-run CI to confirm the npm bumps stay green. Recommended merge order:
#79, #80, then #81 and #82 sequentially. Remaining signal-gated work: a
reply to the send, consumer feedback and the next monthly entry.
