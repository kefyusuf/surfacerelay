# Changelog

This changelog records implemented consumer and release-readiness work. Entries
under Unreleased are not registry releases, public version selections, or release
dates. SurfaceRelay remains experimental and unofficial.

## Unreleased

Documentation, acceptance-tooling and test-harness work, plus one opt-in
browser-adapter behavior change (T-931). No schema, fixture or release
bytes change; registry packages remain `0.1.0-alpha.3`. Entries reference
the merge PRs.

### Added

- Verified minimal quickstart: `docs/consumers/getting-started.md` plus the
  verbatim `examples/minimal-quickstart` overlay — one read-only action
  exposed to WebMCP agents through a Filament page, proven on a fresh
  registry consumer by a guarded CI job (PHPUnit 5/5, Node 3/3 against the
  published packages). T-913, PR #57.
- Consumer decision guide `docs/consumers/when-to-use.md`: when the contract
  layer pays for itself and when plain MCP tools suffice; POSITIONING and the
  quickstart link to it. T-916, PR #60.
- External-consumer outreach kit and send-ready contact drafts: outreach ask,
  feedback form, `consumer-feedback` issue template, report intake process,
  contact ledger and live-verified candidate research. T-914/T-915, PRs
  #58/#59.
- WebMCP momentum watch: six signals with pre-agreed pivots (unflagged stable
  ship, second browser, DevTools MCP graduation, API changes, two-quarter
  stall → MCP-first re-weight, competing adoption) and a monthly observation
  log. T-918, PR #62.
- Standalone docs link-integrity checker (`scripts/check_docs_links.py`);
  260+ relative markdown links verified. T-917, PR #61.
- Real-Chrome `document.modelContext` discovery/invocation proof for a
  registry-installed read-only consumer (A2-08): local native receipts plus a
  hosted page-wiring receipt, including guest no-discovery, forged-input
  rejection, unmount disposal and re-registration negatives. PR #56.
- Sector-norms review record `docs/plans/2026-11-17-sector-norms-review.md`:
  findings against common OSS norms, a prioritized signal-gated follow-up
  backlog and two parked owner decisions. T-923.
- PHPStan static analysis for `packages/laravel` (`phpstan.neon`, level 5
  with a committed 23-entry baseline of deliberate fail-closed runtime
  guards); a new CI job fails on any finding outside the baseline. T-924.
- Browser capability/evidence map (#97, `docs/BROWSER-CAPABILITY-EVIDENCE.md`):
  per-artifact (alpha.3 vs main/unreleased) and per-native-host evidence
  labels — native receipt, registry acceptance, hosted wiring, mocked
  unit, missing — including the recorded gap that the unreleased Chrome
  160+ `waitForToolsUntil` hint has mocked evidence only. No behavior,
  contract or release change.
- Opt-in Chrome 160 tool-readiness hint: `WebMcpRegistrationLifecycle`
  calls `document.modelContext.waitForToolsUntil()` when the browser
  exposes it, so agents do not observe a partially registered tool
  snapshot. Browsers without the method, or that reject the hint, keep
  the prior registration behavior. Adapter-only; the core action contract
  is unchanged (ADR-0005). T-931, PR #85.

### Fixed

- Audit-finalizer claims narrowed to the implemented boundary (#96): only
  dispatches reaching a normalized completed/halted outcome are finalized
  exactly once; exceptional dispatches propagate the primary failure with
  no finalizer record, and audit-sink failures propagate instead of the
  outcome (unknown outcome, no automatic redispatch). Consumer guides and
  the architecture pipeline note now state this boundary and the
  application-owned evidence responsibility; three synthetic negative
  tests lock it. Documentation and tests only; no runtime or contract
  change. PR #100.
- A2-02 integration gate reconciled with bounded historical proofs (#98):
  the original pre-execution checklist is marked historical and a compact
  gate-to-evidence map separates schema validation, driver conformance,
  registry acceptance, simulated write effects, the independently wired
  read-only consumer, external adoption and production qualification
  (A2-04–A2-07 remain pending). Report intake now states the
  sanitized-evidence/private-reporting rule for public recording.
  Documentation only; no contract, outreach or runtime change.
- Generated Laravel mirror support routing (#99): the distribution
  transformation now stamps upstream-canonical Composer `homepage` +
  `support.issues`/`support.source`, and the generated mirror README
  labels the tree a generated distribution-only mirror, pins
  version-matched guidance to the exact source revision, routes public
  issues upstream, and sends security reports to the current upstream
  private-advisory route. Upstream generation tooling only (ADR-0013
  addendum); published alpha.3 mirror bytes/tags/receipts unchanged; no
  runtime change.
- Example composer locks refreshed to patched dependencies (alerts
  #20–#36): `examples/alpha-pilot` and `examples/alpha-livewire-pilot`
  updated within their existing constraints (Laravel 13.46.0); both
  locks now pass `composer audit` with no advisories. This supersedes
  Dependabot PR #95, whose 13.44.1 target predates the newest Laravel
  advisories. Lock-only; manifests unchanged.
- Filament notification drift: the confirmation approval integration test now
  registers the Filament support/notifications providers with array stores,
  restoring `assertNotified` under Filament >= 5.10.2's scoped
  `NotificationMailbox` on every CI matrix cell. T-912, PR #55.
- Windows-only failure in the conformance review regression test: the CWD is
  restored before `TemporaryDirectory` cleanup (WinError 32 on every Windows
  run). T-919, PR #63.
- `.gitignore` now covers Python bytecode caches, package-local Composer
  locks and the `.mimosa` state directory, keeping clean-tree release
  preflights immune to local tool residue. T-923.
- Repaired the `filament-live` browser proof: Filament >= 5.10.2 delivers
  approval notifications through a scoped `NotificationMailbox` cache that
  the `array` store loses between requests; the demo pins the persistent
  `file` store, the approval-toast assertion tolerates first-approval
  latency, and the workflow gains a monthly schedule so dependency drift
  surfaces without an unrelated trigger. T-925.
- ruff lint gate for the Python tooling (`pyproject.toml`, pyflakes +
  syntax/runtime rule core over the `scripts` tree, one unused-import fix)
  and a `python-lint` CI job. T-926.
- Dependabot configuration for the publishable package manifests:
  github-actions and pip weekly (grouped), composer and npm monthly;
  examples and acceptance fixtures remain deliberate drift probes. T-927.
- CI hygiene: composer and pip caches, `concurrency` groups with
  cancel-in-progress, `timeout-minutes` on every job across all nine
  workflows, and a monthly `htmx-fixture` schedule mirroring filament-live.
  T-928.
- Branch protection on `main`: required checks (contract, php-lint,
  python-lint, browser, phpstan), force-pushes and deletions blocked, admin
  bypass preserved for the solo workflow. T-929.
- First Dependabot wave merged after row-by-row check verification: GitHub
  Actions → v7, typescript 7.0.2 and vitest 5.1.0 in both packages
  (dev-dependencies; typecheck and test suites proven on each bump and on
  the combined tree), pip floors raised (jsonschema ≥4.26.0,
  ruff ≥0.17.5). T-930.
- Testbench harness now registers Livewire and Filament providers
  explicitly in the 14 panel-backed test classes, restoring the
  `filament` container binding under fresh Filament 5.12.4 resolutions
  (51 errors per CI matrix job). Test-only; no runtime change. T-932,
  PR #88.
- Refreshed the t907 acceptance fixture lock to patched dependencies
  (Livewire 4.4.10, Laravel 13.45, Symfony 8.2.0, Filament 5.12.4),
  closing 7 Dependabot alerts; the acceptance suite passes 23/23 locally
  and in CI. Fixture-only. T-933, PR #92.
- Second Dependabot wave merged after row-by-row verification: example
  composer lock refreshes, PyYAML 6.0.4 / ruff 0.17.6 floors, vitest
  5.1.2 in both packages, and a fast-uri 3.1.9 lock bump. PRs #79–#82,
  #89.

## 0.1.0-alpha.3 — 2026-10-08

Published the coordinated pair with actual registry-installed and bounded native/SQL
verification; see the [release record](docs/releases/0.1.0-alpha.3-publication.md).
npm alpha points to alpha.3; latest remains alpha.1. Laravel runtime is unchanged.

### Added

- Opt-in Filament browser driver with exact exposure/binding validation, shared
  component exclusion and deferred table-selection synchronization. New root
  exports include `FilamentBrowserDriver`, `FilamentSelectionCoordinator` and
  `GlobalFilamentSelectionRuntime`; default Livewire behavior remains compatible.
  Implemented under T-910/D-075; published in coordinated alpha.3.

## 0.1.0-alpha.2 — 2026-10-07

Published the coordinated Laravel/browser pair with exact registry-installed
and bounded native/SQL verification; see the [release record](docs/releases/0.1.0-alpha.2-publication.md).
Laravel runtime is unchanged. npm alpha points to alpha.2; latest remains alpha.1.

### Added

- Coordinated `0.1.0-alpha.2` preparation exercises final artifact and installed
  application CI with an explicit release version. Public package documentation
  supports follow-up alpha releases. Private tooling retains its NO-GO guards.

- Explicit opt-in WebMCP execution envelope (`resultMode: 'envelope'`) with safe
  fixed failure guidance, conservative unknown outcomes, pre-dispatch cancellation
  and distinct undefined output. Default registration and direct driver behavior
  stay compatible. New projection schema/fixtures and a disposable post-commit
  response-loss consumer accompany the change. This is now published in alpha.2.

## 0.1.0-alpha.1 — 2026-10-06

Published `surfacerelay/laravel` and `@surfacerelay/browser-runtime`; exact registry
consumers and source/tag/hash provenance are verified in
[the release record](docs/releases/0.1.0-alpha.1-publication.md). APIs remain
experimental. MCP/OpenAPI packages are not part of this release.

### Added

- Separate offline final alpha package generation and public-browser archive/
  installed-byte verification. Existing private candidate builders remain unchanged;
  publication authority is independent of tooling. CI exercises the final public
  tarball in an isolated import/typecheck/bundle/smoke consumer.

- Credential-free publication metadata previews from reverified alpha archives,
  with offline npm packing inventory and explicit Composer manifest validation.
  These disposable proposals always report NO-GO; existing private candidate
  builders are unchanged. See [the preparation handoff](docs/releases/0.1.0-alpha.1-publication-handoff.md).

- Shared release-candidate contracts for explicit staged package versions, source
  revisions, isolated staging, content manifests and archive SHA-256 evidence.
  Source manifests remain development metadata. See
  [the contract tooling](scripts/release_candidate.py) and
  [task evidence](TASKS.md).
- A Laravel ZIP builder and isolated Composer artifact consumer. Installed package
  identity and autoload checks cover PHP 8.3/8.4 with Laravel 12/13 in CI; the
  ActionBus smoke runs only PHP 8.4 with Laravel 13. See
  [the Laravel consumer guide](docs/consumers/laravel.md).
- A curated browser runtime ESM root API, ES2022 JavaScript and TypeScript
  declarations, local npm tarball staging, and isolated consumer checks for root
  import, typecheck, Vite bundle, DriverRegistry smoke and deep-import rejection.
  See [the browser consumer guide](docs/consumers/browser-runtime.md).
- Laravel and browser artifact consumer documentation that separates local
  installation from registry publication, fixture policy stages from production
  security wiring, and Node tooling evidence from real-browser interoperability.
- A [security policy](SECURITY.md) recording experimental support status,
  owner-authorized private vulnerability reporting and private triage responsibility.
- Integrated release-readiness verification: `build_release_readiness()` builds
  both candidates from one clean revision and prerelease version, re-verifies
  identity and archive/manifest hashes, and writes `readiness-evidence.json` with
  an always-NO-GO publication handoff listing the remaining blockers. See
  [release readiness](docs/RELEASE-READINESS.md).
- `resolveDocumentModelContext()` in the browser runtime root API: feature-detects
  the native `document.modelContext` and returns `null` when WebMCP is absent or
  malformed. It does not polyfill or fall back to `navigator.modelContext`.
- A native WebMCP proof in the HTMX fixture: the projected
  `prep_list.add_item.v1` tool registers on Chromium's own `document.modelContext`
  (`--enable-blink-features=WebMCP`), is invoked through the browser's
  `executeTool()`, drives the same real HTMX `POST /items`, fails closed for stale
  bindings, undeclared input, server rejections and unsent requests, and
  unregisters when the lease is disposed. See
  [the fixture](examples/htmx-prep-list/README.md#native-webmcp-proof).
- A live Filament proof: a real Filament 5 panel served by `testbench serve`
  registers the order demo's Livewire-bound Actions on the native
  `document.modelContext`. An agent hold mutates exactly the trusted current
  record; an agent refund over the human-visible table selection stops at
  `confirmation_required`; forged order ids are rejected. Filament's client-side
  selection is pushed to the server before agent calls, as Filament's own
  `mountAction` does (proposed D-075). See
  [the example](examples/filament-orders-live/README.md).
- `InteractsWithSurfaceRelayConfirmation` keeps a receipt approved in the
  Filament modal in server-side session state for the approving component, and
  exposes it only through protected `pullApprovedSurfaceRelayConfirmationReceipt()`
  by removing it from the session on retry (D-076). Exposed page methods
  can complete an approved retry
  without ever accepting a receipt argument. The live Filament proof covers
  approval → exactly-once retry, selection/input drift, and forged confirmation
  fields. Session pull is not an atomic concurrency guard; the confirmation
  store's scope-checked atomic consumption governs single-use authority.

### Changed

- **Breaking for custom `ConfirmationStore` implementations:** approval now
  returns a fresh random receipt instead of the challenge id.
  `approvePending()` gains a `$receiptHash` parameter and must atomically move
  the approvable pending record to it. `ConfirmationService` accepts an optional
  receipt token generator. A challenge id seen by a human or page script never
  becomes receipt authority (D-077).

### Fixed

- An event-based HTMX confirmation veto is reported as `htmx_request_failed`,
  because the application's callback can still send the request later. It is no
  longer misreported as `htmx_request_not_sent`; confirmation is never bypassed.

- Cache confirmation approval locks both challenge and receipt addresses in a
  consistent order. Concurrent approvals targeting the same receipt cannot
  overwrite another approval; a failed lock acquisition leaves records unchanged.

- Integrated release readiness now builds from an isolated archive of the requested
  Git revision and freshly rebuilds browser distribution there. Ignored source
  files and stale checkout distribution cannot silently enter the default
  candidates; unsafe archive entries and build failures stop aggregate evidence.
  See [release readiness](docs/RELEASE-READINESS.md).

- HTMX-backed Actions can return business output: when the business route sets
  `HX-Trigger` to `{"surfacerelay:result":{"value":{...}}}`,
  `GlobalHtmxBrowserRuntime.ajax()` resolves with the business `value`, read from the
  issued request's own response. Absent or malformed declarations resolve
  `undefined`; output is never derived from HTML. `HtmxBrowserRuntime.ajax()`
  now returns `Promise<unknown>` (D-078).
  The exact envelope isolates business `target`, `value` and `elt` from HTMX
  event routing. This changes the unpublished wire format: update the server and
  runtime together; declarations outside the exact envelope resolve `undefined`. See
  [migration guidance](docs/consumers/browser-runtime.md#htmx-result-envelope).
- The HTMX driver no longer reports failed requests as success. `htmx.ajax()`
  resolves after HTTP error responses and on paths that never send the request;
  `GlobalHtmxBrowserRuntime.ajax()` now tracks its own request and rejects with
  `htmx_request_failed` (unsuccessful status, transport or response-handling
  failure) or `htmx_request_not_sent`. Custom `HtmxBrowserRuntime` implementations
  must follow the same contract, and sources must support `addEventListener`.
  Accepted as D-074 with owner approval for the alpha.

- Browser artifact tooling now resolves npm for the tested POSIX and Windows
  launch paths. Windows command shims run through Node's npm CLI without a shell;
  missing launch prerequisites fail before execution. See
  [the tooling](scripts/browser_release_candidate.py) and
  [launch contract tests](scripts/tests/test_browser_release_candidate.py).

### Release boundaries

The consumer guides use `0.0.0-alpha1` only as an internal verification input.
There is no public version or registry installation promise in these entries.
Artifact and fixture checks do not certify production readiness or general
WebMCP interoperability; the native WebMCP proof covers one flag-enabled Chromium
build with the page itself acting as the tool caller, not a real AI agent. Private reporting availability remains a publication
blocker; integrated readiness evidence so far is pre-merge and must be re-run on
the merged revision.
