**Voice Mic** — zero-dependency AI voice dictation and audio transcription CLI, Agent Skill, and `stdio` MCP server in any language by **[PrySky Labs](https://prysky.com)**.

[![Free Gemini API Key](https://img.shields.io/badge/Free_Gemini_API_Key-Google_AI_Studio-2563eb?style=flat-square)](https://aistudio.google.com/apikey) ![Zero Python · 0% Idle CPU](https://img.shields.io/badge/Zero_Python-0%25_Idle_CPU-0f766e?style=flat-square) [![By PrySky Labs](https://img.shields.io/badge/By-PrySky_Labs-334155?style=flat-square)](https://prysky.com) [![MIT License](https://img.shields.io/badge/License-MIT-475569?style=flat-square)](https://opensource.org/licenses/MIT)

![Voice Mic Demo](https://raw.githubusercontent.com/alter7/alter7/main/gemini-voice-mic-demo.gif)

📖 **[Full Setup Guide, Voice Workflow Tips & Documentation — prysky.com/extensions/ai-voice-mic/](https://prysky.com/extensions/ai-voice-mic/)**

---

## ⚡ Quick Install (Agent CLI & MCP)

### 1. Google Antigravity 2.0 (`agy`)
```bash
agy plugin install https://github.com/PrySky-Labs/voice-mic
```

### 2. Claude Code (`/plugin`, v2.1.337+)
```text
/plugin install PrySky-Labs/voice-mic
```
*(For Claude Code versions older than `v2.1.337`: first run `/plugin marketplace add PrySky-Labs/voice-mic`, then `/plugin install voice-mic@prysky-labs`.)*

### 3. GitHub Copilot CLI
```bash
copilot plugin marketplace add PrySky-Labs/voice-mic
```
*(Then run `/plugin install` inside `copilot`.)*

### 4. Google Gemini CLI
```bash
gemini extensions install https://github.com/PrySky-Labs/voice-mic
```

### 5. Cursor / Grok Build / Any MCP Client (`mcp.json`)
```json
{
  "mcpServers": {
    "voice-mic": {
      "command": "npx",
      "args": ["-y", "github:PrySky-Labs/voice-mic", "mcp"]
    }
  }
}
```
*(Or point `"args"` directly to a cloned `mcp/server.js` with `node`.)*

---

## When Developers Use Voice Input for AI Coding Agents

| Developer Task | What Voice Mic Delivers |
| :--- | :--- |
| **Explaining multi-file architecture or complex bug repro steps** | Speak at `150+ WPM` instead of typing long paragraphs; capture clean punctuated speech directly into your AI agent workflow. |
| **Thinking in your native language while writing English commits, PRs, or prompts** | Enable optional one-shot English translation to output idiomatic technical English from any spoken language. |
| **Speaking out loud while refining ideas mid-sentence** | Use **`Clean Takes`** mode to strip false starts, filler hesitations, and accidental spoken repeats without altering your technical meaning. |
| **Referencing project files and config paths by voice** | Feeds open non-sensitive workspace filenames (`package.json`, `server.js`, `tsconfig.json`) as vocabulary hints for accurate casing — without reading source code contents. |

---

## Core Speech-to-Text & Voice-to-Code Capabilities

* **Code-Aware Speech Recognition:** Automatically feeds safe workspace filenames as vocabulary hints (skipping `.grok`, `.kiro`, `.cursor`, and sensitive files) so spoken file, model, and component names transcribe accurately.
* **Clean Takes & Optional English Translation:** Removes spoken self-corrections on the fly (`clean` vs `verbatim` mode) and optionally translates speech in any language directly into technical English.
* **Zero-Dependency Native Audio Capture:** Uses native OS audio capture (`0` external npm packages, no Python runtime, no FFmpeg installer, `0%` idle CPU) across Antigravity 2.0, Claude Code, GitHub Copilot CLI, Gemini CLI, Cursor, Grok Build, and Kiro.
* **Local-First Privacy (`BYOK`):** Uses your own free Google Gemini API key (`GEMINI_API_KEY`), sends audio directly over HTTPS to Google's API, never reads source code file contents, and deletes temporary `.wav` recordings immediately after transcription.

---

## Why Voice Mic Beats Manual & Heavy Dictation Workarounds

| Workflow Dimension | Voice Mic (Zero-Dep MCP & CLI) | Built-in OS Dictation (`Win+H` / macOS) | Local Speech Daemons (Python / Offline Weights) | Paid Cloud Voice Proxies |
| :--- | :--- | :--- | :--- | :--- |
| **Agent & MCP Integration** | **Native `stdio` MCP tools + Agent Skill** | Manual — types wherever OS focus sits | Manual clipboard copy & paste | Requires separate desktop tray overlay |
| **Workspace Filename Spelling** | **Project-aware** (`package.json`, `schema.prisma`) | Misspells code files as plain prose | Generic dictionary without repo context | No local workspace filename context |
| **Idle CPU, RAM & Disk Footprint** | **`0%` idle CPU · `~25 KB` · `0` Python** | `0 MB` extra, weak developer punctuation | `1–4 GB` model weights + heavy RAM/GPU drain | Persistent background Electron daemon |
| **Native Speech → English** | **Built-in per-take translation flag** | Transcribes same spoken language only | Requires manual flag or model switching | Often locked behind paid tier |
| **Mid-Sentence Self-Correction Cleanup** | **`Verbatim` or `Clean Takes` mode** | Inserts every false start literally | Raw transcript without cleanup | Varies, can over-edit technical terms |
| **Cost & Key Ownership** | **100% Free `BYOK`** (direct Google HTTPS) | Free, OS-level telemetry pipeline | Free, high local battery & fan load | `$8–$20/month` recurring subscription |

---

## Frequently Asked Questions (FAQ)

### Is Voice Mic completely free or does it require a monthly subscription?
Voice Mic is 100% free, open-source (`MIT`), and built on a Bring-Your-Own-Key (`BYOK`) model with zero middleman servers or recurring fees. Generate a free API key at Google AI Studio (`https://aistudio.google.com/apikey`), export `GEMINI_API_KEY`, and dictate daily within Google's free tier.

### Does Voice Mic install Python, FFmpeg, or heavy local speech models?
No. The package has zero external npm dependencies and relies on built-in native operating system audio capture, consuming `0%` CPU when idle and requiring no multi-gigabyte model downloads. Temporary `.wav` files exist only during transcription and are deleted from disk immediately afterward.

### Does Voice Mic read my source code or listen in the background?
Never. Audio capture runs strictly during explicit `voice_mic_record_and_transcribe` calls (or CLI invocations) and stops immediately when the take ends. For technical spelling accuracy, it collects only a short filtered list of non-sensitive filenames (excluding `.env`, keys, and secrets) — never file contents.

### How do I dictate in my native language and output clean English text?
Pass `translateToEnglish: true` to `voice_mic_record_and_transcribe` or `voice_mic_transcribe_file` (or `--translate` on the CLI). Speak naturally in your own language, and the take returns clear, idiomatic English prose ready for commits, pull requests, or AI coding prompts.

---

## Related Local-First Developer Tools by PrySky Labs

* **[Coding from Phone](https://prysky.com/extensions/agent-remote/)** — Encrypted mobile remote control, desktop completion alerts, and smartphone voice dictation for AI coding agents via 5-second QR pairing.
* **[Token Saver](https://prysky.com/extensions/token-saver/)** — One-click clean project context copy and token counter that strips build artifacts before pasting code into AI chats.
* **[Format & Layout Toggles](https://prysky.com/extensions/format-layout-toggles/)** — Instant switches for Format on Save, Word Wrap, and clean workspace layout control.

---

## Credits & License

Developed and maintained by **[PrySky Labs](https://prysky.com)** · **[Product Guide & Documentation](https://prysky.com/extensions/ai-voice-mic/)**.  
Licensed under the [MIT License](https://opensource.org/licenses/MIT).
