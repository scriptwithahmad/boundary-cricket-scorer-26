import * as Speech from 'expo-speech';
import type { AppPreferences } from '@/src/store/preferences';

type VoicePreference = AppPreferences['speechVoice'];

// Voice metadata has no gender field. Android identifiers commonly use names
// such as `en-us-x-iom#male_2-local`; normalize separators so those suffixes
// are recognized along with ordinary names like Daniel or Samantha.
const voiceNames = {
  male: /\b(male|man|daniel|david|james|alex|fred|tom|guy|george|ryan|arthur|oliver|lee|rishi|aaron)\b/i,
  female: /\b(female|woman|samantha|zira|susan|victoria|karen|moira|tessa|fiona|serena|ava|allison|siri|aria|jenny|sara|sonia|natasha|sangeeta)\b/i,
};

export function selectScoringVoice(voices: Speech.Voice[], preference: VoicePreference): Speech.SpeechOptions {
  if (preference === 'system') return {};
  const english = voices.filter(voice => /^en(?:[-_]|$)/i.test(voice.language));
  const voice = english.find(voice => {
    const searchableName = `${voice.name} ${voice.identifier}`.replace(/[^a-z0-9]+/gi, ' ');
    return voiceNames[preference].test(searchableName);
  });
  return voice ? { voice: voice.identifier, pitch: 1 } : { pitch: preference === 'male' ? 0.85 : 1.15 };
}

export async function scoringVoiceOptions(preference: VoicePreference): Promise<Speech.SpeechOptions> {
  if (preference === 'system') return {};
  try {
    return selectScoringVoice(await Speech.getAvailableVoicesAsync(), preference);
  } catch {
    return selectScoringVoice([], preference);
  }
}
