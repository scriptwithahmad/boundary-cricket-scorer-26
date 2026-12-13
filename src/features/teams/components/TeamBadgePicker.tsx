import { useState } from 'react';
import { View } from 'react-native';
import { ImagePlus } from 'lucide-react-native';
import { AppText, Button, Tap } from '@/src/components/ui';
import { Avatar } from '@/src/components/cricket/Avatar';
import { MASCOT_BADGES, type TeamBadge } from '@/src/types/teamBadge';
import { fonts, useTheme } from '@/src/theme';
import { pickSquarePhoto } from '@/src/features/players/utils/pickPlayerPhoto';

export function TeamBadgePicker({ value, onChange, color, name, showLabel = true, photoUri, onPhotoChange }: { value: TeamBadge; onChange: (value: TeamBadge) => void; color: string; name: string; showLabel?: boolean; photoUri?: string; onPhotoChange: (uri: string | undefined) => void }) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(280);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const badgeSize = Math.max(32, Math.min(92, Math.floor(width * 0.31 - 12)));
  const choosePhoto = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const photo = await pickSquarePhoto();
      if (photo) onPhotoChange(photo);
    } catch {
      setError('Could not open this image. Please try another one.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <View style={{ gap: 10 }}>
      {showLabel ? <AppText variant="label" color="textMuted">Team badge</AppText> : null}
      <Tap onPress={() => { onChange('initials'); onPhotoChange(undefined); }} accessibilityRole="radio" accessibilityLabel="Use team initials" accessibilityState={{ checked: value === 'initials' && !photoUri }}
        style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, borderRadius: 14, borderWidth: 1, borderColor: value === 'initials' && !photoUri ? colors.primary : colors.border, backgroundColor: value === 'initials' && !photoUri ? colors.primarySoft : colors.surface }}>
        <Avatar name={name || 'XI'} color={color} size={32} badge="initials" />
        <AppText variant="caption" color={value === 'initials' ? 'primary' : 'textMuted'}>Use team initials</AppText>
      </Tap>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Avatar name={name || 'XI'} color={color} size={42} photoUri={photoUri} />
        <View style={{ flex: 1 }}>
          <Button label={busy ? 'Preparing image…' : photoUri ? 'Change team badge' : 'Upload from device'} icon={ImagePlus} variant="secondary" size="sm" style={{ flex: 1 }} labelStyle={{ fontSize: 12, fontFamily: fonts.medium }} disabled={busy} onPress={choosePhoto} />
        </View>
        {photoUri ? <Button label="Remove" size="sm" variant="danger" full={false} labelStyle={{ fontSize: 12, fontFamily: fonts.medium }} disabled={busy} onPress={() => onPhotoChange(undefined)} /> : null}
      </View>
      {error ? <AppText variant="caption" color="danger">{error}</AppText> : null}
      <View onLayout={event => setWidth(event.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
        {MASCOT_BADGES.map(({ id, label }) => (
          <Tap key={id} onPress={() => { onChange(id); onPhotoChange(undefined); }} accessibilityLabel={`${label} badge`} accessibilityRole="radio" accessibilityState={{ checked: value === id && !photoUri }}
            style={{ width: '31%', alignItems: 'center', gap: 6, paddingVertical: 6, borderRadius: 16, borderWidth: 2, borderColor: value === id && !photoUri ? colors.primary : 'transparent', backgroundColor: value === id && !photoUri ? colors.primarySoft : 'transparent' }}>
            <Avatar name={label} size={badgeSize} badge={id} />
            <AppText variant="caption" color={value === id && !photoUri ? 'primary' : 'textMuted'} style={{ fontSize: 10, textAlign: 'center' }}>{label}</AppText>
          </Tap>
        ))}
      </View>
    </View>
  );
}
