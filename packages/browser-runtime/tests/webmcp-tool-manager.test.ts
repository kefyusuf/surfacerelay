import { describe, expect, it, vi } from 'vitest';
import * as api from '../src/index.js';
import type { ActionDefinition, RuntimeBinding } from '../src/types.js';
import { readFileSync } from 'node:fs';

const definition: ActionDefinition = {
  id: 'orders.inspect', version: 1, title: 'Inspect order', description: 'Read order',
  inputSchema: { type: 'object' }, outputSchema: { type: 'object', required: ['ok'] },
  scope: 'page_scoped', effect: 'read', risk: 'low', idempotency: 'none',
  outputSensitivity: 'normal', outputContentTrust: 'trusted_application_data', contextRequirements: [],
};
const binding: RuntimeBinding = {
  bindingId: 'b1', action: { id: definition.id, version: 1 }, driver: 'test',
  lifecycle: 'page', target: {},
};
function setup() {
  const active = new Map<string, api.WebMcpToolManagerTool>();
  const calls: api.WebMcpToolManagerTool[] = [];
  const manager = {
    async registerTool(tool: api.WebMcpToolManagerTool, options?: api.WebMcpRegisterToolOptions) {
      expect(options?.signal).toBe(tool.signal);
      if (!tool.naturalLanguageProperties || typeof tool.naturalLanguageProperties.outputSchema !== 'object'
        || !tool.signal || 'title' in tool) throw new Error('invalid ToolManager dictionary');
      if (active.has(tool.name)) throw new Error('duplicate registration');
      calls.push(tool);
      active.set(tool.name, tool);
      tool.signal.addEventListener('abort', () => active.delete(tool.name), { once: true });
    },
    waitForToolsUntil: vi.fn(),
  };
  const legacy = { registerTool: vi.fn(async (_tool: unknown, _options: unknown) => {}), waitForToolsUntil: vi.fn() };
  const drivers = new api.DriverRegistry();
  const execute = vi.fn(async () => ({ ok: true }));
  drivers.register('test', { execute });
  return { active, calls, manager, legacy, drivers, execute };
}

describe('ToolManager registration', () => {
  it('prefers ToolManager, registers only once and projects its schema and hints', async () => {
    const {manager, legacy, drivers, calls, execute, active} = setup();
    const surface = api.resolveWebMcpRegistrationSurface({toolManager: manager}, {modelContext: legacy});
    expect(surface).not.toBeNull();
    const lifecycle = new api.WebMcpRegistrationLifecycle(surface!, drivers);
    const lease = await lifecycle.register([{definition, binding}]);
    expect(legacy.registerTool).not.toHaveBeenCalled();
    expect(calls).toHaveLength(1);
    expect(calls[0].naturalLanguageProperties).toMatchObject({
      title: definition.title, description: definition.description, inputSchema: definition.inputSchema,
      outputSchema: definition.outputSchema, annotations: {effectHint:'none', outputTrustHint:'trusted'},
    });
    expect(manager.waitForToolsUntil).toHaveBeenCalledOnce();
    const signal = new AbortController().signal;
    await expect(calls[0].execute({}, {signal})).resolves.toEqual({ok:true});
    expect(execute).toHaveBeenCalledWith(binding, {}, {signal});
    lease.dispose();
    lease.dispose();
    expect(active.size).toBe(0);
    const next = await lifecycle.register([{definition,binding}]);
    expect(active.size).toBe(1);
    next.dispose();
  });

  it('supports legacy-only and neither; ignores a malformed new surface', async () => {
    const {legacy, drivers} = setup();
    expect(api.resolveWebMcpRegistrationSurface({}, {})).toBeNull();
    expect(api.resolveWebMcpRegistrationSurface({toolManager: {registerTool: false}}, {modelContext: legacy})).toBe(legacy);
    const lease = await new api.WebMcpRegistrationLifecycle(api.resolveWebMcpRegistrationSurface({}, {modelContext: legacy})!, drivers)
      .register([{definition,binding}]);
    expect(legacy.registerTool).toHaveBeenCalledWith(expect.objectContaining({name:'orders.inspect.v1', title: definition.title}), expect.objectContaining({signal:expect.any(AbortSignal)}));
    expect(legacy.registerTool.mock.calls[0]?.[0]).not.toHaveProperty('naturalLanguageProperties');
    lease.dispose();
  });

  it('rolls back the new-surface snapshot without falling back after a rejection', async () => {
    const {manager, legacy, drivers, active} = setup();
    const original = manager.registerTool.bind(manager);
    const error = new Error('native rejected');
    manager.registerTool = async (tool, options) => { if(tool.name.startsWith('z.')) throw error; await original(tool, options); };
    const second = {...definition,id:'z.order'};
    const surface = api.resolveWebMcpRegistrationSurface({toolManager:manager}, {modelContext:legacy});
    const lifecycle = new api.WebMcpRegistrationLifecycle(surface!, drivers);
    await expect(lifecycle.register([{definition,binding}, {definition:second,binding:{...binding,action:{id:second.id,version:1}}}])).rejects.toBe(error);
    expect(active.size).toBe(0);
    expect(legacy.registerTool).not.toHaveBeenCalled();
  });

  it.each([undefined,null])('uses an unconstrained schema for absent action schema (%s)', async outputSchema => {
    const {manager, drivers, calls} = setup();
    const surface = api.resolveWebMcpRegistrationSurface({toolManager:manager}, {});
    const lease = await new api.WebMcpRegistrationLifecycle(surface!, drivers).register([{definition:{...definition,outputSchema},binding}]);
    expect(calls[0].naturalLanguageProperties.outputSchema).toEqual({});
    lease.dispose();
  });

  it.each([['bad'], [[]], [true]])('rejects a malformed non-object output schema before exposure (%s)', async outputSchema => {
    const {manager, drivers, calls} = setup();
    const surface = api.resolveWebMcpRegistrationSurface({toolManager:manager}, {});
    await expect(new api.WebMcpRegistrationLifecycle(surface!, drivers)
      .register([{definition:{...definition,outputSchema:outputSchema as unknown as Record<string, unknown>},binding}]))
      .rejects.toThrow('ToolManager output schema must be an object.');
    expect(calls).toHaveLength(0);
  });

  it('declares the exact envelope schema, not the business schema, and preserves consequential/untrusted annotations', async () => {
    const {manager, drivers, calls} = setup();
    const surface = api.resolveWebMcpRegistrationSurface({toolManager:manager}, {});
    const lease = await new api.WebMcpRegistrationLifecycle(surface!, drivers,{resultMode:'envelope'})
      .register([{definition:{...definition,effect:'destructive_write', risk:'high',outputContentTrust:'contains_untrusted_content'},binding}]);
    const declared = calls[0].naturalLanguageProperties;
    expect(declared.outputSchema).toEqual(JSON.parse(readFileSync(new URL('../conformance/webmcp-execution-result.schema.json', import.meta.url),'utf8')));
    expect(declared.annotations).toMatchObject({effectHint:'consequential',outputTrustHint:'untrusted'});
    await expect(calls[0].execute({}, {signal:new AbortController().signal})).resolves.toMatchObject({kind:'surfacerelay.webmcp.execution.v1',status:'returned'});
    lease.dispose();
  });
});
