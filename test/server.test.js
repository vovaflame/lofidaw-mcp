// node --test: offline fallback and relaying to the app (a mock of its local HTTP endpoint).
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const http = require('node:http');
const { spawn } = require('node:child_process');
const path = require('node:path');

const SERVER = path.join(__dirname, '..', 'server', 'index.js');

/** Starts the stdio server, sends messages, returns every JSON line it printed. */
function run(messages, env) {
  return new Promise((resolve, reject) => {
    const p = spawn(process.execPath, [SERVER], { env: { ...process.env, ...env } });
    let out = '';
    p.stdout.on('data', (d) => (out += d));
    p.on('error', reject);
    p.on('close', () => resolve(out.trim() ? out.trim().split('\n').map((l) => JSON.parse(l)) : []));
    for (const m of messages) p.stdin.write((typeof m === 'string' ? m : JSON.stringify(m)) + '\n');
    p.stdin.end();
  });
}

const INIT = { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18' } };
const NOTE = { jsonrpc: '2.0', method: 'notifications/initialized' };
const LIST = { jsonrpc: '2.0', id: 2, method: 'tools/list' };
const CALL = { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'get_project', arguments: {} } };

test('without the app: handshake, every tool and a clear error on calls', async () => {
  const out = await run([INIT, NOTE, LIST, CALL], { LOFIDAW_MCP_URL: 'http://127.0.0.1:9/mcp' });
  assert.strictEqual(out.length, 3, 'a notification gets no answer');
  assert.strictEqual(out[0].result.serverInfo.name, 'lofidaw');
  assert.strictEqual(out[0].result.protocolVersion, '2025-06-18');
  assert.ok(out[0].result.instructions.includes('get_project'));
  const tools = out[1].result.tools;
  assert.ok(tools.length >= 40 && tools.length <= 45, `${tools.length} tools`);
  for (const t of tools.filter((t) => t.inputSchema.properties.action && t.description.includes('\n'))) {
    assert.deepStrictEqual(t.inputSchema.required, ['action'], t.name);
  }
  for (const t of tools) assert.ok(t.name && t.description && t.inputSchema && t.inputSchema.type === 'object', t.name);
  assert.strictEqual(new Set(tools.map((t) => t.name)).size, tools.length, 'names are unique');
  assert.strictEqual(out[2].result.isError, true);
  assert.match(out[2].result.content[0].text, /not open/);
});

test('bad JSON gets a parse error', async () => {
  const out = await run(['{nope'], { LOFIDAW_MCP_URL: 'http://127.0.0.1:9/mcp' });
  assert.strictEqual(out[0].error.code, -32700);
});

test('with the app: relays to it, keeps the session id, reads JSON and SSE answers', async () => {
  const seen = [];
  const app = http.createServer((req, res) => {
    let body = '';
    req.on('data', (d) => (body += d));
    req.on('end', () => {
      const msg = JSON.parse(body);
      seen.push({ method: msg.method, session: req.headers['mcp-session-id'] || null });
      if (msg.id === undefined) { res.writeHead(202); return res.end(); }
      const answer = { jsonrpc: '2.0', id: msg.id, result: { from: 'app', method: msg.method } };
      if (msg.method === 'initialize') {
        res.writeHead(200, { 'content-type': 'application/json', 'mcp-session-id': 'abc' });
        return res.end(JSON.stringify(answer));
      }
      if (msg.method === 'tools/call') {
        res.writeHead(200, { 'content-type': 'text/event-stream' });
        return res.end(`event: message\ndata: ${JSON.stringify(answer)}\n\n`);
      }
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(answer));
    });
  });
  await new Promise((r) => app.listen(0, '127.0.0.1', r));
  const url = `http://127.0.0.1:${app.address().port}/mcp`;
  try {
    const out = await run([INIT, NOTE, LIST, CALL], { LOFIDAW_MCP_URL: url });
    assert.deepStrictEqual(out.map((o) => [o.id, o.result.from, o.result.method]),
      [[1, 'app', 'initialize'], [2, 'app', 'tools/list'], [3, 'app', 'tools/call']]);
    assert.deepStrictEqual(seen.map((s) => s.session), [null, 'abc', 'abc', 'abc']);
  } finally {
    app.close();
  }
});

test('every tool tells what it does, and every field has a description', () => {
  const tools = require('../server/tools.json');
  for (const t of tools) {
    assert.ok(t.description.split(/\s+/).length >= 10, `${t.name}: description under 10 words`);
    for (const [k, v] of Object.entries(t.inputSchema.properties || {})) {
      assert.ok(v.description, `${t.name}.${k}: no description`);
    }
    assert.ok(t.annotations, `${t.name}: no annotations`);
  }
});
