# Browser capability evidence by artifact (#97)

SurfaceRelay is experimental and unofficial. This map separates three
things that are easy to conflate: what the **source** does, what a
**published artifact** does, and what has actually been **observed in a
native browser**. Feature detection in the adapter is never, by itself,
evidence of WebMCP conformance or of support in any specific browser build.

## Evidence labels

| Label | Meaning |
| --- | --- |
| **Native receipt** | A real browser process (exact build and flags recorded) drove discovery/invocation through a real native WebMCP registration surface. |
| **Registry acceptance** | The exact published bytes were installed from npm/Packagist in a clean consumer and exercised (HTTP, Node, typecheck, bundle). Says nothing about a browser. |
| **Hosted wiring receipt** | CI proved page wiring/descriptor serving Chrome-free (`PASS_A2_08_PAGE_WIRING_ONLY`). |
| **Mocked unit evidence** | Vitest fakes implement the `WebMcpModelContext` surface in Node. Proves adapter logic, not browser behavior. |
| **Missing** | No observation exists. Recorded as a gap, never filled by inference from another row. |

## Published pair: 0.1.0-alpha.3

Identity: source revision `83ebb86984ef99ad397fa18ccaf48dbf5f8150e5`;
npm tarball SHA-256 `828d196c…47fb`; Laravel mirror commit
`1d20fcc98f6a525362e30138aff44d23b719dde1`; npm `alpha` → alpha.3,
`latest` → alpha.1 (kept by owner decision). Full provenance:
[alpha.3 publication record](releases/0.1.0-alpha.3-publication.md) and
its [receipt](reviews/alpha-0.1.0-alpha.3-publication.json).

| Capability in alpha.3 | Evidence | Exact host / limits |
| --- | --- | --- |
| `resolveDocumentModelContext()` feature detection; no polyfill, no `navigator.modelContext` fallback | Mocked unit evidence; registry acceptance | Node fakes + clean installs. Detection ≠ a browser shipping the API. |
| Registration lifecycle: sequential `registerTool`, disposable lease/abort, deterministic order | Mocked unit evidence; registry acceptance | Same as above. |
| Opt-in execution envelope (`resultMode: 'envelope'`, since alpha.2) | Mocked unit evidence; **native receipt (bounded)** | Nine Chrome WebMCP-connector cases in the `surfacerelay-t911-registry` context against registry-installed packages, simulated local ledger, serial controls; SQL effects `0 -> 1 -> 2 -> 2`. **The receipt does not record the exact Chrome build or flags — that field is missing for this row.** |
| Opt-in Filament selection driver (`FilamentBrowserDriver`, coordinators) | Registry acceptance; mocked unit evidence | Clean npm/Packagist consumers, 23 HTTP + 7 response-loss controls (Laravel 13.35 / Livewire 4.4.7 / Filament 5.10.0 at publication time). |
| Read-only A2-02 consumer discovery/invocation (A2-08) | **Native receipt** | Chrome `155.0.8059.85`, `--enable-features=WebMCP`, official Chrome DevTools MCP `1.10.1` (`--categoryExperimentalWebmcp=true --isolated`); the staged `dist/index.js` SHA-256 matches the alpha.3 content manifest byte-for-byte, so this native receipt does belong to the alpha.3 artifact. Read-only consumer only; see [A2-08 evidence](../scripts/acceptance/a2-08-native-chrome/README.md). |
| HTMX fixture native proof | **Native receipt (fixture)** | Chromium `153` headless shell, `--enable-blink-features=WebMCP`, page itself as tool caller (see the [HTMX fixture](../examples/htmx-prep-list/README.md#native-webmcp-proof)). Source fixture, not a registry-artifact qualification. |

## Main / unreleased (not a registry artifact)

Source state at mapping time: `main` at
`d668888e55ca8ab2d49d194e40afccaf73e0d68a` (2026-12-11; HEAD moves —
re-derive this row from the then-current revision before relying on it).
The browser package source metadata remains `0.0.0-dev`/private; nothing
on `main` is installable from a registry.

| Capability on main | Evidence | Status |
| --- | --- | --- |
| Everything listed for alpha.3 above | Mocked unit evidence (512 vitest) + hosted wiring receipts | Source behavior only until a coordinated publication carries it; alpha.3 receipts do **not** retroactively qualify newer source. |
| Chrome 160+ readiness hint: `document.modelContext.waitForToolsUntil()` called with the whole-snapshot registration promise; failures or absence keep pre-160 behavior (T-931, PR #85) | Mocked unit evidence only — four lifecycle tests (hint signaled, released on failure, absent-method, throwing-hint) | **Native evidence: missing.** No Chrome 160+ native observation is recorded; per the [December momentum check](plans/2026-10-28-webmcp-momentum-watch.md), Chrome stable still requires the WebMCP flag/OT. Do not claim Chrome compatibility for the hint from feature detection. |
| ToolManager compatibility (#113, T-934) | Mocked registration/shape/fail-closed/lease tests; **native source-only receipt** | [Chrome 161 CDP source proof](../scripts/acceptance/a2-08-native-chrome/toolmanager-source-receipt.json) ran on Chrome for Testing 161.0.8219.4, explicit experimental flags, source-built JS, synthetic read-only driver. Both APIs present; exactly one ToolManager registration, output schema visible, actual CDP invocation and denial, removed tool and new tool ID. No claim about publication, a production app, or later stable Chrome. |
| ToolManager full A2-08 candidate | **Native source + registry backend receipt** | [Real consumer receipt](../scripts/acceptance/a2-08-native-chrome/proof-toolmanager-source-result.json): same JS tree hash, fresh Laravel 13.50/Filament 5.12.7/Livewire 4.4.14, published Laravel alpha.3; Chrome 161 + DevTools MCP 1.17.0, read-only synthetic tenant. Audit 0 to 1, forged/missing inputs, foreign tenant denial, unmount, re-registration and guest no-discovery passed. Composer audit clean. Not a publication or production qualification. |

## Recording a future native observation

A row may be upgraded from *missing* to *native receipt* only with all
of: installed artifact identity (package name, version, archive SHA-256
or content-manifest match), source revision, exact browser build and
flags, harness (e.g. DevTools MCP version or Playwright project), date,
scope (which consumer/actions), and a committed receipt. Labels never
transfer across artifacts, hosts, or evidence classes.

## Process boundary

Browser drift is tracked by the [WebMCP momentum watch](plans/2026-10-28-webmcp-momentum-watch.md)
(monthly; signal #4 covers API changes such as `waitForToolsUntil`).
This map does not start a new watch, qualify a release, or move the
npm `latest` dist-tag: publication remains the separately authorized,
coordinated two-artifact gate described in
[versioning](VERSIONING-COMPATIBILITY.md). Alpha.1/alpha.2 rows are
historical and live in their
[release records](releases/0.1.0-alpha.3-publication.md); their native
evidence belongs to those artifacts and hosts only.
