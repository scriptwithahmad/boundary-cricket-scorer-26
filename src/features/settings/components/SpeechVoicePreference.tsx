import { useCallback, useRef, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as Speech from 'expo-speech';
import { AppText, Button, Segmented } from '@/src/components/ui';
import { scoringVoiceOptions } from '@/src/features/matches/utils/scoringVoice';
import { useStore } from '@/src/store';
import type { AppPreferences } from '@/src/store/preferences';

export function SpeechVoicePreference() {
  const store = useStore();
  const request = useRef(0);
  const [error, setError] = useState('');
  useFocusEffect(useCallback(() => () => {
    request.current++;
    void Speech.stop().catch(() => {});
  }, []));

  const cancelPreview = () => {
    request.current++;
    void Speech.stop().catch(() => {});
    setError('');
  };

  return <View style={{ gap: 10 }}>
    <AppText variant="bodyStrong">Announcement voice</AppText>
    <AppText variant="caption" color="textMuted">Choose a voice for Play Sound. Uses a matching device voice when available, otherwise adjusts pitch.</AppText>
    <Segmented<AppPreferences['speechVoice']>
      value={store.speechVoice}
      options={[{ label: 'System', value: 'system' }, { label: 'Male', value: 'male' }, { label: 'Female', value: 'female' }]}
      onChange={speechVoice => {
        cancelPreview();
        store.setMatchPreferences({ speechVoice });
      }}
    />
    <Button label="Preview voice" variant="secondary" size="sm" disabled={store.soundVolume === 0} onPress={async () => {
      const current = ++request.current;
      setError('');
      try {
        await Speech.stop();
        const options = await scoringVoiceOptions(store.speechVoice);
        if (current !== request.current) return;
        Speech.speak('Four! To the boundary. Twenty four for two.', {
          language: 'en', volume: store.soundVolume, ...options,
          onError: () => { if (current === request.current) setError('Voice preview is unavailable on this device.'); },
        });
      } catch {
        if (current === request.current) setError('Voice preview is unavailable on this device.');
      }
    }} />
    {store.soundVolume === 0 ? <AppText variant="caption" color="textMuted">Increase sound volume to preview.</AppText> : null}
    {error ? <AppText variant="caption" color="danger">{error}</AppText> : null}
  </View>;
}
