// Native source-only proof: real Chrome CDP discovery and invocation, no mock
// of the browser surface. The driver is a synthetic read-only fixture, NOT a
// Laravel consumer or a registry release.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const dist = join(root, 'packages/browser-runtime/dist');
const executable = process.env.A2_CHROME_PATH;
assert(executable, 'Set A2_CHROME_PATH to a Chrome for Testing 161+ binary.');
const profile = await mkdtemp(join(tmpdir(), 'sr-toolmanager-'));
const flags = ['--headless=new', '--no-first-run', '--no-default-browser-check',
  '--remote-debugging-port=0', '--enable-features=WebMCP,WebMCPv2',
  '--enable-blink-features=WebMCP,WebMCPv2'];
const page = `<!doctype html><meta charset="utf-8"><script type="module">
import { DriverRegistry, WebMcpRegistrationLifecycle, resolveWebMcpRegistrationSurface } from '/dist/index.js';
const definition = {id:'a2.orders.inspect', version:1, title:'Inspect synthetic order',
description:'Read a synthetic order', inputSchema:{type:'object',properties:{order_id:{type:'integer'}},required:['order_id'],additionalProperties:false},
outputSchema:{type:'object',properties:{order_id:{type:'integer'}}},scope:'page_scoped',effect:'read',risk:'low',
idempotency:'none',outputSensitivity:'normal',outputContentTrust:'trusted_application_data',contextRequirements:[]};
const binding = {bindingId:'synthetic',action:{id:definition.id,version:1},driver:'fixture',lifecycle:'page',target:{}};
const surface = resolveWebMcpRegistrationSurface();
if (!surface || !('toolManager' in surface) || surface.toolManager !== window.toolManager) throw Error('native ToolManager not selected');
const drivers = new DriverRegistry();
let calls = 0;
drivers.register('fixture',{async execute(b,input) { calls++; if (b !== binding || input.order_id !== 101 || Object.keys(input).length !== 1) throw Error('denied'); return {order_id:101}; }});
const lifecycle = new WebMcpRegistrationLifecycle(surface, drivers, {resultMode:'envelope'});
let lease;
window.fixture = {async register(){lease=await lifecycle.register([{definition,binding}]);return true;}, dispose(){lease.dispose();return true;}, count(){return calls;}, legacy:typeof document.modelContext};
await window.fixture.register();
window.ready = true;
</script>`;
const server = createServer(async (req, res) => {
  if (req.url === '/') { res.setHeader('Content-Type','text/html; charset=utf-8'); res.end(page); return; }
  const name = req.url?.match(/^\/dist\/([a-zA-Z0-9_.-]+\.js)$/)?.[1];
  if (!name) { res.writeHead(404).end(); return; }
  try { res.setHeader('Content-Type','text/javascript'); res.end(await readFile(join(dist,name))); }
  catch { res.writeHead(404).end(); }
});
const wait = ms => new Promise(r=>setTimeout(r,ms));
async function until(fn, label) {
  for (let i=0;i<100;i++) { const result=await fn(); if (result) return result; await wait(100); }
  throw Error('Timed out: '+label);
}
let chrome, socket;
try {
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  chrome=spawn(executable,[...flags,'--user-data-dir='+profile,'about:blank'],{stdio:'ignore',windowsHide:true});
  const port=await until(async()=>{try{return (await readFile(join(profile,'DevToolsActivePort'),'utf8')).split('\n')[0]}catch{return null;}},'Chrome launch');
  const base='http://127.0.0.1:'+port;
  const version=await (await fetch(base+'/json/version')).json();
  const targets=await (await fetch(base+'/json/list')).json();
  const target=targets.find(t=>t.type==='page');
  assert(target);
  socket=new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r,j)=>{socket.addEventListener('open',r,{once:true});socket.addEventListener('error',j,{once:true});});
  let id=0;
  const pending=new Map(), events=[];
  socket.addEventListener('message', e=>{const m=JSON.parse(e.data); if(m.id){const cb=pending.get(m.id); pending.delete(m.id); cb?.(m);}else events.push(m);});
  function cdp(method,params={}) { return new Promise((r,j)=>{const n=++id, timer=setTimeout(()=>{pending.delete(n);j(Error('CDP timeout: '+method));},10000);
  pending.set(n,m=>{clearTimeout(timer);m.error?j(Error(JSON.stringify(m.error))):r(m.result);});
  socket.send(JSON.stringify({id:n,method,params}));});}
  async function evaluate(expression){const r=await cdp('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});if(r.exceptionDetails)throw Error(JSON.stringify(r.exceptionDetails));return r.result.value;}
  await cdp('Runtime.enable'); await cdp('WebMCP.enable');
  await cdp('Page.navigate',{url:'http://127.0.0.1:'+server.address().port+'/'});
  await until(()=>evaluate('window.ready === true'),'native registration');
  const added=await until(()=>events.flatMap(e=>e.method==='WebMCP.toolsAdded'?e.params.tools:[]).find(t=>t.name==='a2.orders.inspect.v1'),'CDP discovery');
  assert.equal(added.name,'a2.orders.inspect.v1');
  assert.equal(events.flatMap(e=>e.method==='WebMCP.toolsAdded'?e.params.tools:[]).filter(t=>t.name===added.name).length,1);
  const canonical=JSON.parse(await readFile(join(root,'packages/browser-runtime/conformance/webmcp-execution-result.schema.json'),'utf8'));
  assert.deepEqual(added.outputSchema,canonical);
  assert.equal(added.annotations?.readOnly,true);
  async function invoke(tool,input){
    const {invocationId}=await cdp('WebMCP.invokeTool',{frameId:tool.frameId,toolId:tool.toolId,input});
    const response=await until(()=>events.find(e=>e.method==='WebMCP.toolResponded'&&e.params.invocationId===invocationId)?.params,'CDP invocation');
    assert.equal(response.status,'Completed');
    return typeof response.output==='string'?JSON.parse(response.output):response.output;
  }
  const result=await invoke(added,{order_id:101});
  assert.deepEqual(result,{kind:'surfacerelay.webmcp.execution.v1',status:'returned',output:{kind:'value',value:{order_id:101}}});
  const denied=await invoke(added,{order_id:201});
  assert.equal(denied.status,'execution_failed');assert.equal(denied.outcome,'unknown');
  assert.equal(await evaluate('window.fixture.count()'),2);
  await evaluate('window.fixture.dispose()');
  await until(()=>events.some(e=>e.method==='WebMCP.toolsRemoved'&&e.params.tools.some(t=>t.toolId===added.toolId)),'CDP removal');
  await evaluate('window.fixture.register()');
  const readded=await until(()=>events.flatMap(e=>e.method==='WebMCP.toolsAdded'?e.params.tools:[]).find(t=>t.name===added.name&&t.toolId!==added.toolId),'CDP re-registration');
  assert.deepEqual(await invoke(readded,{order_id:101}),result);
  await evaluate('window.fixture.dispose()');
  const files=(await readdir(dist)).filter(n=>n.endsWith('.js')).sort();
  const hash=createHash('sha256');
  for(const file of files){hash.update(file+'\0');hash.update(await readFile(join(dist,file)));}
  console.log(JSON.stringify({result:'PASS_TOOLMANAGER_NATIVE_SOURCE_ONLY',chrome:version.Browser,flags,
    legacyApi:await evaluate('window.fixture.legacy'),selected:'window.toolManager',distJsTreeSha256:hash.digest('hex'),
    discovery:{name:added.name,outputSchemaMatches:true,annotations:added.annotations},
    invocation:result,negative:denied,disposal:true,reregistration:true,dispatchCount:await evaluate('window.fixture.count()'),
    scope:'Real native WebMCP CDP with source-built JS and synthetic driver only; no Laravel or published artifact qualification'},null,2));
} finally {
  socket?.close();
  if(chrome && chrome.exitCode===null){chrome.kill();await new Promise(r=>chrome.once('exit',r));}
  server.close();
  await rm(profile,{recursive:true,force:true,maxRetries:8,retryDelay:250}).catch(()=>{});
}
