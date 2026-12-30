import type { WebMcpModelContext, WebMcpRegistrationSurface, WebMcpToolManager } from './webmcp-types.js';

export function resolveDocumentModelContext(
  doc: unknown = globalThis.document,
): WebMcpModelContext | null {
  if (typeof doc !== 'object' || doc === null || !('modelContext' in doc)) {
    return null;
  }

  const modelContext: unknown = doc.modelContext;
  if (
    typeof modelContext !== 'object'
    || modelContext === null
    || typeof (modelContext as { registerTool?: unknown }).registerTool !== 'function'
  ) {
    return null;
  }

  return modelContext as WebMcpModelContext;
}

/** Prefer the new API; absence or invalid shape falls back to the legacy API. */
export function resolveWebMcpRegistrationSurface(
  win: unknown = globalThis.window,
  doc: unknown = globalThis.document,
): WebMcpRegistrationSurface | null {
  if (typeof win === 'object' && win !== null && 'toolManager' in win) {
    const manager: unknown = win.toolManager;
    if (typeof manager === 'object' && manager !== null
      && typeof (manager as { registerTool?: unknown }).registerTool === 'function') {
      return { toolManager: manager as WebMcpToolManager };
    }
  }
  return resolveDocumentModelContext(doc);
}
