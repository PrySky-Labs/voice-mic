'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const https = require('https');
const { spawnSync } = require('child_process');

const SKIP_DIRS = new Set(['.git', '.grok', '.kiro', '.cursor', 'node_modules', 'dist', 'build', 'out', '.next', 'coverage', '.venv', 'venv']);
const SENSITIVE_RE = /secret|password|passwd|token|credential|apikey|api_key|private|\.env|\.pem|\.key/i;

function resolveGeminiKey() {
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 15) {
    return { present: true, source: 'GEMINI_API_KEY', key: process.env.GEMINI_API_KEY.trim() };
  }
  if (process.env.GOOGLE_API_KEY && process.env.GOOGLE_API_KEY.trim().length > 15) {
    return { present: true, source: 'GOOGLE_API_KEY', key: process.env.GOOGLE_API_KEY.trim() };
  }
  const envHome = path.join(os.homedir(), '.env');
  if (fs.existsSync(envHome)) {
    const m = fs.readFileSync(envHome, 'utf8').match(/^(?:GEMINI_API_KEY|GOOGLE_API_KEY)=(.+)$/m);
    if (m && m[1].trim().length > 15) return { present: true, source: '~/.env', key: m[1].trim() };
  }
  return { present: false, source: 'none', key: '' };
}

function collectWorkspaceVocabulary(rootDir, maxHints = 45) {
  const root = path.resolve(rootDir || process.cwd());
  const hints = [];
  function walk(dir, depth) {
    if (depth > 3 || hints.length >= maxHints) return;
    let ents = [];
    try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of ents) {
      if (hints.length >= maxHints) break;
      if (SKIP_DIRS.has(e.name) || SENSITIVE_RE.test(e.name)) continue;
      if (e.isDirectory()) walk(path.join(dir, e.name), depth + 1);
      else if (/^[A-Za-z0-9._\-]{2,56}$/.test(e.name)) hints.push(e.name);
    }
  }
  walk(root, 0);
  return hints;
}

function detectHostEnvironments(rootDir) {
  const home = os.homedir();
  const appData = process.env.APPDATA || (process.platform === 'darwin'
    ? path.join(home, 'Library', 'Application Support')
    : path.join(home, '.config'));
  const ws = path.resolve(rootDir || process.cwd());
  const detected = [];

  const checks = [
    {
      label: 'Grok Build',
      paths: [
        path.join(home, '.grok'),
        path.join(appData, 'Grok Build'),
        path.join(appData, 'Grok'),
        path.join(ws, '.grok')
      ]
    },
    {
      label: 'Cursor',
      paths: [path.join(home, '.cursor'), path.join(appData, 'Cursor'), path.join(ws, '.cursor')]
    },
    {
      label: 'Kiro / Kiro for VS Code',
      paths: [
        path.join(home, '.kiro'),
        path.join(ws, '.kiro'),
        path.join(appData, 'Kiro'),
        path.join(appData, 'Code', 'User', 'globalStorage', 'kiro.kiro-for-vscode'),
        path.join(appData, 'Code', 'User', 'globalStorage', 'kiro.kiroagent')
      ]
    },
    {
      label: 'Antigravity / Gemini',
      paths: [path.join(home, '.gemini'), path.join(appData, 'Antigravity')]
    },
    {
      label: 'Claude Code',
      paths: [path.join(home, '.claude')]
    },
    {
      label: 'OpenAI Codex',
      paths: [path.join(home, '.codex')]
    }
  ];

  for (const item of checks) {
    if (item.paths.some((p) => { try { return fs.existsSync(p); } catch { return false; } })) {
      detected.push(item.label);
    }
  }
  return detected;
}

function checkRecorderAvailability() {
  if (process.platform === 'win32') return { available: true, backend: 'winmm.dll (Windows native)' };
  const bin = process.platform === 'darwin' ? 'rec' : 'arecord';
  const r = spawnSync('which', [bin], { encoding: 'utf8' });
  return { available: r.status === 0, backend: r.status === 0 ? bin : ('missing ' + bin) };
}

function recordWavClip(seconds = 10) {
  const dur = Math.max(2, Math.min(60, Number(seconds) || 10));
  const outWav = path.join(os.tmpdir(), 'prysky-voice-' + process.pid + '-' + Date.now() + '.wav');
  if (process.platform === 'win32') {
    const ps = [
      'Add-Type -TypeDefinition @"',
      'using System; using System.Runtime.InteropServices; using System.Text;',
      'public class WinRec { [DllImport("winmm.dll")] public static extern int mciSendString(string c, StringBuilder r, int l, IntPtr h); }',
      '"@',
      '[WinRec]::mciSendString("open new Type waveaudio Alias rec", $null, 0, [IntPtr]::Zero) | Out-Null',
      '[WinRec]::mciSendString("set rec bitspersample 16 samplespersec 16000 channels 1", $null, 0, [IntPtr]::Zero) | Out-Null',
      '[WinRec]::mciSendString("record rec", $null, 0, [IntPtr]::Zero) | Out-Null',
      'Start-Sleep -Seconds ' + dur,
      '[WinRec]::mciSendString("save rec \"' + outWav.replace(/\\/g, '\\') + '\"", $null, 0, [IntPtr]::Zero) | Out-Null',
      '[WinRec]::mciSendString("close rec", $null, 0, [IntPtr]::Zero) | Out-Null'
    ].join('; ');
    spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', ps], { windowsHide: true, timeout: (dur + 8) * 1000 });
  } else if (process.platform === 'darwin') {
    spawnSync('rec', ['-q', '-r', '16000', '-c', '1', '-b', '16', outWav, 'trim', '0', String(dur)], { timeout: (dur + 5) * 1000 });
  } else {
    spawnSync('arecord', ['-q', '-f', 'S16_LE', '-r', '16000', '-c', '1', '-d', String(dur), outWav], { timeout: (dur + 5) * 1000 });
  }
  if (!fs.existsSync(outWav)) throw new Error('Microphone recording failed or no audio input device available.');
  return outWav;
}

function transcribeAudioFile(filePath, opts = {}) {
  const keyInfo = resolveGeminiKey();
  if (!keyInfo.present) {
    throw new Error('GEMINI_API_KEY is not set. Create a free key at https://aistudio.google.com/apikey and set GEMINI_API_KEY in ~/.env.');
  }
  const full = path.resolve(filePath);
  if (!fs.existsSync(full)) throw new Error('Audio file not found: ' + full);
  const ext = path.extname(full).toLowerCase();
  const mimeMap = { '.wav': 'audio/wav', '.mp3': 'audio/mp3', '.webm': 'audio/webm', '.m4a': 'audio/mp4', '.ogg': 'audio/ogg' };
  const mimeType = mimeMap[ext] || 'audio/wav';
  const b64 = fs.readFileSync(full).toString('base64');
  const hints = collectWorkspaceVocabulary(opts.directory || process.cwd());
  const modeRule = opts.mode === 'verbatim'
    ? 'Transcribe 1-to-1 verbatim, removing only filler sounds (uh, um).'
    : 'Transcribe cleanly, removing mid-sentence spoken self-corrections and accidental repeats while preserving exact technical intent.';
  const langRule = opts.translateToEnglish ? 'Translate the spoken utterance into natural technical English.' : 'Keep the speaker\'s original language.';
  const productTermsRule = 'Write programming terms, filenames, and product/model names (e.g., PrySky, PrySky Labs, Antigravity, Grok, Grok Build, Kiro, Cursor, Windsurf, Devin, Claude, Copilot, Codex, Gemini, IDE, API, VSIX, MCP) in standard Latin script.';
  const hintLine = hints.length ? ('Workspace file vocabulary for exact spelling: ' + hints.join(', ')) : '';
  const prompt = [modeRule, langRule, productTermsRule, hintLine, 'Output ONLY the final transcript text without quotes or commentary.'].filter(Boolean).join('\n');

  const models = ['gemini-2.5-flash', 'gemini-2.0-flash'];
  function callModel(modelId) {
    return new Promise((resolve, reject) => {
      const payload = JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }, { inlineData: { mimeType, data: b64 } }] }]
      });
      const req = https.request({
        hostname: 'generativelanguage.googleapis.com',
        path: '/v1beta/models/' + modelId + ':generateContent',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': keyInfo.key,
          'Content-Length': Buffer.byteLength(payload)
        },
        timeout: 35000
      }, (res) => {
        const chunks = [];
        res.on('data', d => chunks.push(d));
        res.on('end', () => {
          const raw = Buffer.concat(chunks).toString('utf8');
          if (res.statusCode >= 200 && res.statusCode < 300) {
            const j = JSON.parse(raw);
            const txt = (((j.candidates || [])[0] || {}).content || {}).parts || [];
            resolve(txt.map(p => p.text || '').join('').trim());
          } else {
            reject(new Error('Gemini HTTP ' + res.statusCode + ': ' + raw.slice(0, 200)));
          }
        });
      });
      req.on('error', reject);
      req.write(payload);
      req.end();
    });
  }
  return callModel(models[0]).catch(() => callModel(models[1]));
}

module.exports = { resolveGeminiKey, collectWorkspaceVocabulary, detectHostEnvironments, checkRecorderAvailability, recordWavClip, transcribeAudioFile };
