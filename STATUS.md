# Project Status

Current state only; history is in Git, PRs and the archive.

## Current release

`0.1.0-alpha.3` is published for `@surfacerelay/browser-runtime` and
`surfacerelay/laravel`; [release record](docs/releases/0.1.0-alpha.3-publication.md).
npm alpha is alpha.3; latest remains alpha.1. Install explicit versions.
T-910's opt-in Filament root exports are available; Laravel runtime is unchanged.
Development metadata/private NO-GO guards remain; MCP/OpenAPI are outside release.

## Active task

[#100](https://github.com/kefyusuf/surfacerelay/pull/100), [#101](https://github.com/kefyusuf/surfacerelay/pull/101), [#102](https://github.com/kefyusuf/surfacerelay/pull/102) merged. This change covers upstream support routing for generated Laravel mirrors ([#103](https://github.com/kefyusuf/surfacerelay/pull/103)). Remaining in sequence: [#104](https://github.com/kefyusuf/surfacerelay/pull/104).

No implementation task was previously selected; `main` is current with the full norms
backlog delivered (T-923…T-929,
[PRs #67](https://github.com/kefyusuf/surfacerelay/pull/67)–
[#71](https://github.com/kefyusuf/surfacerelay/pull/71),
[#78](https://github.com/kefyusuf/surfacerelay/pull/78) + settings) and the
first Dependabot wave evaluated and merged (T-930: actions v7, typescript
7.0.2 and vitest 5.1.0 in both packages, pip floors; all six PRs
row-by-row verified). The toolchain now runs on typescript 7 / vitest 5.
The owner authorized and sent the first outreach on
2026-12-02 as @kefyusuf — [issue #1130](https://github.com/liberusoftware/project-ecommerce-laravel-filament/issues/1130)
on the renamed candidate (now `liberusoftware/project-ecommerce-laravel-filament`);
the two-week cool-off runs until 2026-12-16. The docs were corrected for
the rename and the Chrome-150+ flag prerequisite. The December momentum
check (2026-12-02) logged all six signals and met signal #4; T-931 was then
executed test-first and delivered the optional Chrome 160 readiness hint
inside the adapter — the core contract is unchanged and ADR-0005 holds.
Outreach docs (#83), the momentum log (#84), T-931 (#85), the php-tests
drift fix (#88), Dependabot wave 2 (#79–#82), #89 (fast-uri) and T-933
(#92, t907 fixture lock) are all merged.

## Next gate

Beyond the owner-selected #96–#99 sequence above, the queue stays
signal-gated — a reply to the sent outreach, consumer-feedback reports,
the next monthly momentum entry or an owner decision. Since the file
issues were filed (2026-12-06), Dependabot PR #95 (alpha-pilot lock) is
open and 17 Laravel alerts are open against the example locks (16 in
`examples/alpha-pilot`, 1 in `examples/alpha-livewire-pilot`); the
earlier 7 fixture alerts closed after Dependabot scanned #92's patched
lock. Of the review note's two parked decisions, the repo
description/topics were applied with owner approval and the npm `latest`
dist-tag stays at alpha.1; the review backlog holds further parked
candidates, none selected. The filament-live drift standing item is
resolved by T-925 (PR #69, merged); the workflow now also surfaces
dependency drift on a monthly schedule.

## Limits and cleanup

Experimental prerelease; no production/payment, SLA, performance or general native
interoperability claim. Helper exclusion does not cover ordinary UI calls; deferred
writes are not transactional. Unknown outcomes require state inspection before retry.
Existing images/resources and both user Composer locks are kept; the A2 acceptance
consumers are tracked acceptance tooling, not runtime code.
