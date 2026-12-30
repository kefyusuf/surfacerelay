import type { ActionDefinition } from './types.js';
import type { WebMcpTool, WebMcpToolManagerTool } from './webmcp-types.js';

// Kept in sync with conformance/webmcp-execution-result.schema.json by the
// projection test. Inline data is necessary for standalone browser ESM.
const executionResultSchema = {
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://surfacerelay.dev/adapters/webmcp/execution-result.schema.json",
  "title": "SurfaceRelay Opt-in WebMCP Execution Result (Unpublished)",
  "oneOf": [
    {
      "$ref": "#/$defs/returned"
    },
    {
      "$ref": "#/$defs/executionFailed"
    },
    {
      "$ref": "#/$defs/cancelled"
    }
  ],
  "$defs": {
    "output": {
      "oneOf": [
        {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "kind",
            "value"
          ],
          "properties": {
            "kind": {
              "const": "value"
            },
            "value": {}
          }
        },
        {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "kind"
          ],
          "properties": {
            "kind": {
              "const": "undefined"
            }
          }
        }
      ]
    },
    "returned": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "kind",
        "status",
        "output"
      ],
      "properties": {
        "kind": {
          "const": "surfacerelay.webmcp.execution.v1"
        },
        "status": {
          "const": "returned"
        },
        "output": {
          "$ref": "#/$defs/output"
        }
      }
    },
    "executionFailed": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "kind",
        "status",
        "outcome",
        "error"
      ],
      "properties": {
        "kind": {
          "const": "surfacerelay.webmcp.execution.v1"
        },
        "status": {
          "const": "execution_failed"
        },
        "outcome": {
          "const": "unknown"
        },
        "error": {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "code",
            "message"
          ],
          "properties": {
            "code": {
              "const": "execution_failed"
            },
            "message": {
              "const": "Execution failed. The application outcome is unknown. Verify application state before considering a retry."
            }
          }
        }
      }
    },
    "cancelled": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "kind",
        "status",
        "outcome",
        "error"
      ],
      "properties": {
        "kind": {
          "const": "surfacerelay.webmcp.execution.v1"
        },
        "status": {
          "const": "cancelled"
        },
        "outcome": {
          "const": "not_dispatched"
        },
        "error": {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "code",
            "message"
          ],
          "properties": {
            "code": {
              "const": "execution_cancelled"
            },
            "message": {
              "const": "Execution was cancelled before driver dispatch."
            }
          }
        }
      }
    }
  }
};

export function projectToolManagerTool(
  tool: WebMcpTool,
  definition: ActionDefinition,
  mode: 'passthrough' | 'envelope',
  signal: AbortSignal,
): WebMcpToolManagerTool {
  const outputSchema = mode === 'envelope'
    ? structuredClone(executionResultSchema)
    : definition.outputSchema ?? {};
  if (typeof outputSchema !== 'object' || Array.isArray(outputSchema)) {
    throw new Error('ToolManager output schema must be an object.');
  }
  const consequential = definition.risk === 'consequential'
    || definition.effect === 'destructive_write'
    || definition.effect === 'external_side_effect';
  return {
    name: tool.name,
    naturalLanguageProperties: {
      title: tool.title,
      description: tool.description,
      inputSchema: tool.inputSchema,
      outputSchema,
      annotations: {
        // The transitional Chrome implementation understands legacy hints;
        // the current draft uses enum-valued hints. Unknown dictionary
        // members are ignored by Web IDL.
        ...tool.annotations,
        consequentialHint: consequential,
        effectHint: consequential ? 'consequential'
          : definition.effect === 'read' ? 'none' : 'modifies',
        outputTrustHint: tool.annotations.untrustedContentHint ? 'untrusted' : 'trusted',
      },
    },
    execute: tool.execute,
    signal,
  };
}
