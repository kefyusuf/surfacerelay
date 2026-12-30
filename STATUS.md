# Project Status

Current state only; history is in Git, PRs and the archive.

## Current release

`0.1.0-alpha.3` is published for `@surfacerelay/browser-runtime` and
`surfacerelay/laravel`; [release record](docs/releases/0.1.0-alpha.3-publication.md).
npm alpha is alpha.3; latest remains alpha.1. Install explicit versions.
T-910's opt-in Filament root exports are available; Laravel runtime is unchanged.
Development metadata/private NO-GO guards remain; MCP/OpenAPI are outside release.

## Active task

T-934 / #113: WebMCP ToolManager compatibility in the browser adapter only.
The legacy resolver and flat projection remain compatible. Source-built
ToolManager discovery/invocation, disposal and re-registration were verified
on Chrome for Testing 161.0.8219.4 behind explicit experimental flags.
Fresh local Laravel/Filament A2-08 with source JS and registry backend also
passed read-only invocation/audit, tenant denial, guest and lifecycle controls.
A2-08 historical registry evidence is unchanged. See the
[capability map](docs/BROWSER-CAPABILITY-EVIDENCE.md) for exact evidence bounds.

#105 date-time validation completed via #108; #112 Python development dependency
refresh merged after full CI. #106 remains parked until the approved-actions phase.

## Next gate

Signal-gated: consumer feedback, monthly WebMCP momentum watch, or owner
decision. A coordinated release requires separate authorization and artifact
qualification; npm latest stays at alpha.1. Do not infer a published fix from source.

## Limits and cleanup

Experimental prerelease; no production/payment, SLA, performance or general native
interoperability claim. Helper exclusion does not cover ordinary UI calls; deferred
writes are not transactional. Unknown outcomes require state inspection before retry.
Existing images/resources and both user Composer locks are kept; the A2 acceptance
consumers are tracked acceptance tooling, not runtime code.
