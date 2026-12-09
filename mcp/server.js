#!/usr/bin/env node
'use strict';
const fs = require('fs');
const core = require('../lib/voice-core');
const SERVER_INFO = { name: 'voice-mic', version: '1.2.6' };
const TOOLS = [
  {
    name: 'voice_mic_status',
    description: 'Check OS microphone recorder availability, GEMINI_API_KEY configuration status (without revealing the key), and detected workspace filename hints.',
    inputSchema: { type: 'object', properties: { directory: { type: 'string' } }, additionalProperties: false }
  },
  {
    name: 'voice_mic_transcribe_file',
    description: 'Transcribe a local audio recording (.wav, .mp3, .webm, .m4a, .ogg) in any language with workspace filename spelling hints and optional translation to English.',
    inputSchema: {
      type: 'object',
      properties: {
        filePath: { type: 'string', description: 'Path to local audio file.' },
        translateToEnglish: { type: 'boolean', description: 'Translate spoken speech into technical English.' },
        mode: { type: 'string', enum: ['clean', 'verbatim'], description: 'clean removes spoken self-corrections; verbatim keeps 1-to-1 wording.' },
        directory: { type: 'string' }
      },
      required: ['filePath'],
      additionalProperties: false
    }
  },
  {
    name: 'voice_mic_record_and_transcribe',
    description: 'Record speech from the system microphone for N seconds (2-60s) and return the clean Code-aware transcript.',
    inputSchema: {
      type: 'object',
      properties: {
        seconds: { type: 'number', description: 'Recording duration in seconds (default: 10, max: 60).' },
        translateToEnglish: { type: 'boolean' },
        mode: { type: 'string', enum: ['clean', 'verbatim'] },
        directory: { type: 'string' }
      },
      additionalProperties: false
    }
  }
];

async function callTool(name, args) {
  if (name === 'voice_mic_status') {
    const k = core.resolveGeminiKey();
    const r = core.checkRecorderAvailability();
    const dir = args.directory || process.cwd();
    const vocab = core.collectWorkspaceVocabulary(dir, 15);
    const envs = core.detectHostEnvironments(dir);
    return [
      '=== Voice Mic Status (PrySky Labs) ===',
      'OS Recorder: ' + (r.available ? 'Ready' : 'Unavailable') + ' (' + r.backend + ')',
      'Gemini API Key: ' + (k.present ? ('Configured via ' + k.source) : 'Not set (add GEMINI_API_KEY to ~/.env)'),
      'Detected Host Environments: ' + (envs.length ? envs.join(', ') : 'Standard MCP Host'),
      'Workspace Vocabulary Hints (' + vocab.length + '): ' + vocab.join(', ')
    ].join('\n');
  }
  if (name === 'voice_mic_transcribe_file') {
    return await core.transcribeAudioFile(args.filePath, args);
  }
  if (name === 'voice_mic_record_and_transcribe') {
    const wav = core.recordWavClip(args.seconds || 10);
    try {
      return await core.transcribeAudioFile(wav, args);
    } finally {
      try { fs.unlinkSync(wav); } catch {}
    }
  }
  throw new Error('Unknown tool: ' + name);
}

let rawBuf = Buffer.alloc(0);
let useContentLength = null;
function sendFrame(obj) {
  const json = JSON.stringify(obj);
  if (useContentLength) process.stdout.write('Content-Length: ' + Buffer.byteLength(json, 'utf8') + '\r\n\r\n' + json);
  else process.stdout.write(json + '\n');
}
async function handleRpc(msg) {
  if (!msg || typeof msg !== 'object') return;
  const { id, method, params } = msg;
  if (method === 'notifications/initialized' || id === undefined) return;
  try {
    if (method === 'initialize') return sendFrame({ jsonrpc: '2.0', id, result: { protocolVersion: (params && params.protocolVersion) || '2024-11-05', capabilities: { tools: {} }, serverInfo: SERVER_INFO } });
    if (method === 'ping') return sendFrame({ jsonrpc: '2.0', id, result: {} });
    if (method === 'tools/list') return sendFrame({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
    if (method === 'tools/call') {
      const out = await callTool(params && params.name, (params && params.arguments) || {});
      return sendFrame({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: String(out) }] } });
    }
    sendFrame({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } });
  } catch (err) {
    sendFrame({ jsonrpc: '2.0', id, result: { content: [{ type: 'text', text: 'Error: ' + err.message }], isError: true } });
  }
}
process.stdin.on('data', (chunk) => {
  rawBuf = Buffer.concat([rawBuf, chunk]);
  while (rawBuf.length > 0) {
    const headStr = rawBuf.slice(0, Math.min(rawBuf.length, 128)).toString('utf8');
    if (/^Content-Length:/i.test(headStr)) {
      if (useContentLength === null) useContentLength = true;
      const sep = rawBuf.indexOf('\r\n\r\n');
      if (sep < 0) break;
      const m = rawBuf.slice(0, sep).toString('utf8').match(/Content-Length:\s*(\d+)/i);
      if (!m) { rawBuf = Buffer.alloc(0); break; }
      const len = parseInt(m[1], 10);
      if (rawBuf.length < sep + 4 + len) break;
      const body = rawBuf.slice(sep + 4, sep + 4 + len).toString('utf8');
      rawBuf = rawBuf.slice(sep + 4 + len);
      try { handleRpc(JSON.parse(body)); } catch {}
    } else {
      if (useContentLength === null) useContentLength = false;
      const nl = rawBuf.indexOf('\n');
      if (nl < 0) break;
      const line = rawBuf.slice(0, nl).toString('utf8').trim();
      rawBuf = rawBuf.slice(nl + 1);
      if (line) { try { handleRpc(JSON.parse(line)); } catch {} }
    }
  }
});
