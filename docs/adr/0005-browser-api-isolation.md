# ADR 0005 — Isolate browser API

- **Status:** Accepted
- **Date:** 2026-09-05

## Decision

All browser WebMCP compatibility and lifecycle handling stays in browser projection/runtime.

### 2026-12-30 addendum (#113)

The legacy document API is retained for compatibility. New source consumers use
the feature-detected `resolveWebMcpRegistrationSurface()`, preferring
`window.toolManager` and never registering twice. The legacy resolver and flat
projector remain public and unchanged. ToolManager dictionary translation,
registration-signal differences, new annotations and output-schema projection
are adapter concerns, not additions to ActionDefinition or runtime authority.

The current [WebMCP community draft](https://webmachinelearning.github.io/webmcp/)
requires nested natural-language properties and an object output schema.
Passthrough uses the declared schema, or `{}` for an absent/null declaration
(no validation promise). Envelope mode advertises the existing full execution
result schema, rather than the nested business value's schema. The new
surface receives one lease signal in the dictionary and transitional options;
Chrome 161 used the latter, while the draft uses the former. No fallback after
a registration error; rollback aborts the chosen surface. Cross-origin opt-in
is not projected. Annotations do not replace runtime authorization.

This is unreleased source work, not a W3C standard or a browser-wide
qualification. Published alpha.3 is unchanged.

## Consequences

- Implementations must preserve this boundary.
- Changes that contradict this ADR require a superseding ADR.
