**Voice Mic** — zero-dependency voice dictation and audio transcription CLI, Agent Skill, and `stdio` MCP server in any language by **[PrySky Labs](https://prysky.com)**.

![Voice Mic Demo](https://raw.githubusercontent.com/alter7/alter7/main/gemini-voice-mic-demo.gif)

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

## Features
- **Code-Aware Speech Recognition:** Automatically feeds safe workspace filenames as vocabulary hints (skipping `.grok`, `.kiro`, `.cursor`, and sensitive files) so spoken file, model, and component names transcribe accurately.
- **Clean Takes & Optional English Translation:** Removes spoken self-corrections on the fly and optionally translates speech in any language directly into technical English.
- **Zero-Dependency Native Audio Capture:** Uses native OS audio capture with `0%` idle CPU load across Antigravity 2.0, Claude Code, GitHub Copilot CLI, Gemini CLI, Cursor, Grok Build, and Kiro.
- **Full Product Overview & Documentation:** **[https://prysky.com](https://prysky.com)**.
