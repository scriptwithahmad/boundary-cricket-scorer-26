import * as Speech from 'expo-speech';
import type { AppPreferences } from '@/src/store/preferences';

type VoicePreference = AppPreferences['speechVoice'];

// Voice metadata has no gender field. Android identifiers commonly use names
// such as `en-us-x-iom#male_2-local`; normalize separators so those suffixes
// are recognized along with ordinary names like Daniel or Samantha.
const voiceNames = {
  male: /\b(male|man|daniel|david|james|alex|fred|tom|guy|george|ryan|arthur|oliver|lee|rishi|aaron|eddy|reed|ralph|rocko|iom|wavenet[ -]?[abcdj])\b/i,
  female: /\b(female|woman|samantha|zira|susan|victoria|karen|moira|tessa|fiona|serena|ava|allison|siri|aria|jenny|sara|sonia|natasha|sangeeta|nicky|sandy|shelley|amelie|alice|sfg|tpf|wavenet[ -]?[cefg hi])\b/i,
};

const genderVoice = {
  male: { pitch: 0.55, rate: 0.88 },
  female: { pitch: 1.35, rate: 1.08 },
} as const;

export function selectScoringVoice(voices: Speech.Voice[], preference: VoicePreference): Speech.SpeechOptions {
  if (preference === 'system') {
    const maleOptions = selectScoringVoice(voices, 'male');
    return Object.keys(maleOptions).length ? maleOptions : genderVoice.male;
  }
  const english = voices.filter(voice => /^en(?:[-_]|$)/i.test(voice.language));
  const voice = english.find(voice => {
    const searchableName = `${voice.name} ${voice.identifier}`.replace(/[^a-z0-9]+/gi, ' ');
    return voiceNames[preference].test(searchableName);
  });
  const genderOptions = genderVoice[preference];
  return voice
    ? { voice: voice.identifier, ...genderOptions }
    : genderOptions;
}

export async function scoringVoiceOptions(preference: VoicePreference): Promise<Speech.SpeechOptions> {
  try {
    return selectScoringVoice(await Speech.getAvailableVoicesAsync(), preference);
  } catch {
    return selectScoringVoice([], preference);
  }
}
