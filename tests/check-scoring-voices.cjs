const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
let available = [];
let failed = false;
const exportsObject = {};
const compiled = ts.transpileModule(fs.readFileSync('src/features/matches/utils/scoringVoice.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
new Function('exports', 'require', compiled)(exportsObject, name => {
  assert.equal(name, 'expo-speech');
  return { getAvailableVoicesAsync: async () => {
    if (failed) throw Error('Speech unavailable');
    return available;
  } };
});
const { selectScoringVoice, scoringVoiceOptions } = exportsObject;
const voice = (name, language, identifier) => ({ name, language, identifier, quality: 'Default' });
const voices = [voice('Samantha', 'en-US', 'female-device'), voice('Daniel', 'en-GB', 'male-device'), voice('David', 'fr-FR', 'french-device')];
assert.deepEqual(selectScoringVoice(voices, 'system'), {});
assert.deepEqual(selectScoringVoice(voices, 'male'), { voice: 'male-device', pitch: 1 });
assert.deepEqual(selectScoringVoice(voices, 'female'), { voice: 'female-device', pitch: 1 });
assert.deepEqual(selectScoringVoice([voice('Female English', 'en-US', 'female')], 'male'), { pitch: 0.85 });
assert.deepEqual(selectScoringVoice([voice('Daniel', 'fr-FR', 'foreign')], 'male'), { pitch: 0.85 });
assert.deepEqual(selectScoringVoice([voice('en-us-x-opaque', 'en-US', 'opaque')], 'female'), { pitch: 1.15 });
assert.deepEqual(selectScoringVoice([], 'male'), { pitch: 0.85 });
(async () => {
  available = voices;
  assert.deepEqual(await scoringVoiceOptions('male'), { voice: 'male-device', pitch: 1 });
  assert.deepEqual(await scoringVoiceOptions('female'), { voice: 'female-device', pitch: 1 });
  failed = true;
  assert.deepEqual(await scoringVoiceOptions('male'), { pitch: 0.85 });
  assert.deepEqual(await scoringVoiceOptions('female'), { pitch: 1.15 });
  assert.deepEqual(await scoringVoiceOptions('system'), {});
  console.log('Scoring voices: device identifiers, language filtering, gender name matching and pitch fallbacks passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
