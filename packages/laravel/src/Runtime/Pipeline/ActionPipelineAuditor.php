<?php

declare(strict_types=1);

namespace SurfaceRelay\Laravel\Runtime\Pipeline;

/**
 * Audit finalizer contract. Called exactly once per dispatch that reaches a
 * normalized final outcome — completed pipelines AND explicit halts — and
 * never modifies the outcome. Implementations may persist minimized final
 * outcome evidence; persistence policy remains behind this port.
 *
 * Boundary: dispatches that end exceptionally never reach this finalizer.
 * Registry-resolution failures, stage-handler exceptions (including executor
 * failures, whose side effects may already have happened), and pipeline
 * invariant violations propagate to the caller unchanged, with no finalizer
 * record. Recording exceptional attempts — with the invocation correlation
 * id and minimized operational evidence, never caller payloads or secrets —
 * is the consuming application's responsibility in its own adapters.
 *
 * A failure inside record() (for example an unavailable audit store)
 * propagates instead of returning the outcome: the caller must treat that
 * dispatch as an unknown outcome, inspect application state, and never
 * redispatch automatically. Implementations must not swallow sink failures
 * into a silent success.
 */
interface ActionPipelineAuditor
{
    public function record(ActionCall $call, ActionPipelineOutcome $outcome): void;
}
