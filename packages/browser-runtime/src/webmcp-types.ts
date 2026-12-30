import type { WebMcpAnnotations } from './webmcp-projection.js';

/** Projection execution status, distinct from a server Action Result. */
export type WebMcpExecutionResult =
  | {
    kind: 'surfacerelay.webmcp.execution.v1';
    status: 'returned';
    output: { kind: 'undefined' } | { kind: 'value'; value: unknown };
  }
  | {
    kind: 'surfacerelay.webmcp.execution.v1';
    status: 'execution_failed';
    outcome: 'unknown';
    error: {
      code: 'execution_failed';
      message: 'Execution failed. The application outcome is unknown. Verify application state before considering a retry.';
    };
  }
  | {
    kind: 'surfacerelay.webmcp.execution.v1';
    status: 'cancelled';
    outcome: 'not_dispatched';
    error: {
      code: 'execution_cancelled';
      message: 'Execution was cancelled before driver dispatch.';
    };
  };

export interface WebMcpToolExecuteOptions {
  signal: AbortSignal;
}

export interface WebMcpTool {
  name: string;
  title: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations: WebMcpAnnotations;
  execute(
    input: Record<string, unknown>,
    options: WebMcpToolExecuteOptions,
  ): Promise<unknown>;
}

export interface WebMcpRegisterToolOptions {
  signal: AbortSignal;
}

export interface WebMcpModelContext {
  registerTool(
    tool: WebMcpTool,
    options: WebMcpRegisterToolOptions,
  ): Promise<void>;

  /** Chrome 160+ readiness hint. Optional so older surfaces keep their behavior. */
  waitForToolsUntil?(promise: Promise<unknown>): void;
}

/** Experimental ToolManager shape (WebMCP community draft, 2026-12-29). */
export interface WebMcpToolManagerTool {
  name: string;
  naturalLanguageProperties: {
    title: string;
    description: string;
    inputSchema: Record<string, unknown>;
    outputSchema: Record<string, unknown>;
    annotations: {
      effectHint: 'none' | 'modifies' | 'consequential';
      outputTrustHint: 'trusted' | 'untrusted';
    } & WebMcpAnnotations;
  };
  execute: WebMcpTool['execute'];
  signal: AbortSignal;
}

export interface WebMcpToolManager {
  registerTool(tool: WebMcpToolManagerTool, options?: WebMcpRegisterToolOptions): Promise<void>;
  waitForToolsUntil?(promise: Promise<unknown>): void;
}

/** Legacy contexts remain accepted directly; the new API is explicitly tagged. */
export type WebMcpRegistrationSurface =
  | WebMcpModelContext
  | { readonly toolManager: WebMcpToolManager };
