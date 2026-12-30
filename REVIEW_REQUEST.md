# Review handoff

T-934 / #113: verify additive browser-only ToolManager registration.
Review the public export and legacy compatibility, output schema, both signal
positions, annotations and rollback. Mocked and native source evidence are
separated in [the capability map](docs/BROWSER-CAPABILITY-EVIDENCE.md).
No authorization, server, core schema or release changes. Historical A2-08
registry evidence is retained and the source mode is explicitly separate.

Verify browser tests/typecheck/build, canonical validation, docs links, and
the native source harness on Chrome 161+ with the experimental flags.
