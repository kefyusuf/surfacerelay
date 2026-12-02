# Project Status

Current state only; history is in Git, PRs and the archive.

## Current release

`0.1.0-alpha.3` is published for `@surfacerelay/browser-runtime` and
`surfacerelay/laravel`; [release record](docs/releases/0.1.0-alpha.3-publication.md).
npm alpha is alpha.3; latest remains alpha.1. Install explicit versions.
T-910's opt-in Filament root exports are available; Laravel runtime is unchanged.
Development metadata/private NO-GO guards remain; MCP/OpenAPI are outside release.

## Active task

No implementation task selected; `main` is current with the full norms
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
the rename and the Chrome-150+ flag prerequisite. The monthly momentum
check is overdue (due 2026-12-01; the log still ends at the 2026-10-28
baseline).

## Next gate

The repository-side queue is empty by design — new task selection comes from
the signal sources (the sent outreach and any reply, consumer-feedback
reports, the overdue monthly momentum watch) or an owner decision. Four
Dependabot PRs (#79–#82) await the same row-by-row triage as T-930. Of the
review note's two parked decisions, the repo description/topics were applied
with owner approval and the npm `latest` dist-tag stays at alpha.1; the
review backlog holds further parked candidates, none selected. The
filament-live drift standing item is resolved by T-925 (pending merge); the
workflow now also surfaces dependency drift on a monthly schedule.

## Limits and cleanup

Experimental prerelease; no production/payment, SLA, performance or general native
interoperability claim. Helper exclusion does not cover ordinary UI calls; deferred
writes are not transactional. Unknown outcomes require state inspection before retry.
Existing images/resources and both user Composer locks are kept; the A2 acceptance
consumers are tracked acceptance tooling, not runtime code.
