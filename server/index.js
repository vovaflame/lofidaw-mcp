#!/usr/bin/env node
// Lofi DAW MCP server (stdio).
//
// Speaks MCP JSON-RPC over stdin/stdout, one message per line. Every request is relayed to
// the local API that the open Lofi DAW app serves on http://127.0.0.1:47863/mcp, so the agent
// edits the song the user has open. When the app is not running, the server still answers
// initialize, ping and tools/list from the bundled tool definitions, and tool calls return a
// clear error asking the user to open Lofi DAW. No dependencies, Node 18 or later.

'use strict';

const fs = require('fs');
const path = require('path');
const readline = require('readline');

// MARK: - Settings

const APP_URL = process.env.LOFIDAW_MCP_URL || 'http://127.0.0.1:47863/mcp';
const TIMEOUT_MS = Number(process.env.LOFIDAW_MCP_TIMEOUT_MS || 120000);
const VERSIONS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const TOOLS = JSON.parse(fs.readFileSync(path.join(__dirname, 'tools.json'), 'utf8'));
const { instructions: INSTRUCTIONS } = JSON.parse(fs.readFileSync(path.join(__dirname, 'instructions.json'), 'utf8'));
const VERSION = require('../package.json').version;

// MARK: - Offline answers

function result(id, r) { return { jsonrpc: '2.0', id, result: r }; }
function error(id, code, message) { return { jsonrpc: '2.0', id, error: { code, message } }; }

/** Answer without the app: the handshake and the tool list, so clients can show the tools. */
function offlineAnswer(req) {
  const { id, method } = req;
  if (id === undefined || id === null) return null; // notification: no answer
  switch (method) {
    case 'initialize': {
      const asked = req.params && req.params.protocolVersion;
      return result(id, {
        protocolVersion: VERSIONS.includes(asked) ? asked : VERSIONS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'lofidaw', title: 'Lofi DAW', version: VERSION },
        instructions: INSTRUCTIONS,
      });
    }
    case 'ping': return result(id, {});
    case 'tools/list': return result(id, { tools: TOOLS });
    case 'resources/list': return result(id, { resources: [] });
    case 'prompts/list': return result(id, { prompts: [] });
    case 'tools/call':
      return result(id, {
        content: [{ type: 'text', text: 'Lofi DAW is not open. Open the app (free at https://lofidaw.com/download) and try again.' }],
        isError: true,
      });
    default: return error(id, -32601, `Method not found: ${method}`);
  }
}

// MARK: - Relay

let sessionId = null; // Mcp-Session-Id, if the app hands one out

/** Messages in a text/event-stream body: the JSON of every "data:" event. */
function sseMessages(text) {
  return text.split(/\r?\n\r?\n/).map((ev) => ev.split(/\r?\n/)
    .filter((l) => l.startsWith('data:')).map((l) => l.slice(5).trimStart()).join('\n'))
    .filter((d) => d.trim());
}

/** Sends one JSON-RPC message to the app. Returns the answers to print (maybe none), or undefined if the app is closed. */
async function relay(line) {
  const headers = { 'content-type': 'application/json', accept: 'application/json, text/event-stream' };
  if (sessionId) headers['mcp-session-id'] = sessionId;
  let res;
  try {
    res = await fetch(APP_URL, { method: 'POST', headers, body: line, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch {
    return undefined;
  }
  const sid = res.headers.get('mcp-session-id');
  if (sid) sessionId = sid;
  const text = await res.text();
  if (res.status !== 200 || !text.trim()) return [];
  if ((res.headers.get('content-type') || '').includes('text/event-stream')) return sseMessages(text);
  return [text.trim()];
}

function write(obj) {
  process.stdout.write((typeof obj === 'string' ? obj : JSON.stringify(obj)) + '\n');
}

async function handle(line) {
  let req;
  try { req = JSON.parse(line); } catch { return write(error(null, -32700, 'Parse error')); }
  const answers = await relay(line);
  if (answers === undefined) {
    const offline = offlineAnswer(req);
    if (offline) write(offline);
  } else {
    for (const a of answers) write(a);
  }
}

// MARK: - Main

if (require.main === module) {
  // Requests run one after another, in the order they come, like the app's own bridge.
  let queue = Promise.resolve();
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on('line', (line) => {
    if (!line.trim()) return;
    queue = queue.then(() => handle(line)).catch((e) => process.stderr.write(`lofidaw-mcp: ${e}\n`));
  });
  rl.on('close', () => { queue.then(() => { sessionId = null; }); });
}

module.exports = { offlineAnswer, sseMessages };
