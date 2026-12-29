import { View } from 'react-native';
import { AppText, Card, Chip } from '@/src/components/ui';
import type { useSettingsController } from '../hooks/useSettingsController';
import { IOSSwitch } from './IOSSwitch';
import { styles } from '../styles';
import { SpeechVoicePreference } from './SpeechVoicePreference';

type Props = Pick<ReturnType<typeof useSettingsController>, 'colors' | 'store'>;

export function MatchExperienceSettings({ controller }: { controller: Props }) {
  const { colors, store } = controller;
  return (<>
    <Card style={styles.preferencesCard}>
      <View style={styles.preferenceRow}>
        <View style={styles.preferenceCopy}>
          <AppText variant="bodyStrong">Keep screen awake</AppText>
          <AppText variant="caption" color="textMuted">
            Prevents display sleep during live match scoring.
          </AppText>
        </View>
        <IOSSwitch
          value={store.keepScreenAwake}
          onValueChange={store.setKeepScreenAwake}
          label="Keep screen awake"
          colors={colors}
        />
      </View>
      <View style={[styles.preferenceDivider, { backgroundColor: colors.border }]} />
      <View style={styles.preferenceRow}>
        <View style={styles.preferenceCopy}>
          <AppText variant="bodyStrong">Haptic Vibration</AppText>
          <AppText variant="caption" color="textMuted">
            Vibrates your phone when you tap a scoring button.
          </AppText>
        </View>
        <IOSSwitch
          value={store.hapticVibration}
          onValueChange={store.setHapticVibration}
          label="Haptic vibration"
          colors={colors}
        />
      </View>
    </Card>
    <Card style={[styles.preferencesCard, { marginTop: 12 }]}>
      <View style={styles.preferenceRow}>
        <View style={styles.preferenceCopy}>
          <AppText variant="bodyStrong">Play Sound</AppText>
          <AppText variant="caption" color="textMuted">
            Speaks score updates as you record deliveries.
          </AppText>
        </View>
        <IOSSwitch
          value={store.playSound}
          onValueChange={store.setPlaySound}
          label="Play Sound"
          colors={colors}
        />
      </View>
      {store.playSound ? <>
        <View style={[styles.preferenceDivider, { backgroundColor: colors.border }]} />
        <SpeechVoicePreference />
        <View style={[styles.preferenceDivider, { backgroundColor: colors.border }]} />
        <View style={{ gap: 10 }}>
          <AppText variant="bodyStrong">Sound volume · {Math.round(store.soundVolume * 100)}%</AppText>
          <AppText variant="caption" color="textMuted">Volume for spoken score updates when Play Sound is enabled.</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {[0, 0.25, 0.5, 0.75, 1].map(volume => (
              <Chip
                key={volume}
                label={volume === 0 ? 'Mute' : `${volume * 100}%`}
                selected={store.soundVolume === volume}
                selectedBackgroundColor={colors.primary}
                selectedTextColor={colors.onPrimary}
                onPress={() => store.setMatchPreferences({ soundVolume: volume })}
              />
            ))}
          </View>
        </View>
      </> : null}
    </Card>
  </>);
}
