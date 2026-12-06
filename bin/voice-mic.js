#!/usr/bin/env node
'use strict';
const core = require('../lib/voice-core');
const cmd = process.argv[2] || 'status';
if (cmd === 'status') {
  const k = core.resolveGeminiKey();
  const r = core.checkRecorderAvailability();
  const vocab = core.collectWorkspaceVocabulary(process.cwd(), 15);
  console.log(JSON.stringify({ recorder: r, apiKeyConfigured: k.present, apiKeySource: k.source, sampleVocabularyHints: vocab }, null, 2));
} else if (cmd === 'file') {
  core.transcribeAudioFile(process.argv[3], { translateToEnglish: process.argv.includes('--en') })
    .then(t => console.log(t))
    .catch(e => { console.error(e.message); process.exit(1); });
}
