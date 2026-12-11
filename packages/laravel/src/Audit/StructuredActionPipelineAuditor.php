<?php

declare(strict_types=1);

namespace SurfaceRelay\Laravel\Audit;

use SurfaceRelay\Laravel\Runtime\Pipeline\ActionCall;
use SurfaceRelay\Laravel\Runtime\Pipeline\ActionPipelineAuditor;
use SurfaceRelay\Laravel\Runtime\Pipeline\ActionPipelineOutcome;

/**
 * Builds exactly one minimized audit event per finalizer call and appends it
 * through the configured store. Factory and store failures propagate
 * unchanged (the database store raises AuditStoreUnavailable); they are
 * never suppressed into a silent success. See ActionPipelineAuditor for the
 * finalizer boundary on exceptional dispatches.
 */
final readonly class StructuredActionPipelineAuditor implements ActionPipelineAuditor
{
    public function __construct(
        private AuditEventFactory $factory,
        private AuditEventStore $store,
    ) {}

    public function record(ActionCall $call, ActionPipelineOutcome $outcome): void
    {
        $this->store->append($this->factory->create($outcome));
    }
}
