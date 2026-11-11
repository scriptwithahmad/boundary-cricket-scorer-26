import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Tap } from '@/src/components/ui';
import { Avatar } from '@/src/components/cricket/Avatar';
import { MASCOT_BADGES, type TeamBadge } from '@/src/types/teamBadge';
import { useTheme } from '@/src/theme';

export function TeamBadgePicker({ value, onChange, color, name, showLabel = true }: { value: TeamBadge; onChange: (value: TeamBadge) => void; color: string; name: string; showLabel?: boolean }) {
  const { colors } = useTheme();
  const [width, setWidth] = useState(280);
  const badgeSize = Math.max(32, Math.min(92, Math.floor(width * 0.31 - 12)));
  return (
    <View style={{ gap: 10 }}>
      {showLabel ? <AppText variant="label" color="textMuted">Team badge</AppText> : null}
      <Tap onPress={() => onChange('initials')} accessibilityRole="radio" accessibilityLabel="Use team initials" accessibilityState={{ checked: value === 'initials' }}
        style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 10, padding: 8, borderRadius: 14, borderWidth: 1, borderColor: value === 'initials' ? colors.primary : colors.border, backgroundColor: value === 'initials' ? colors.primarySoft : colors.surface }}>
        <Avatar name={name || 'XI'} color={color} size={32} badge="initials" />
        <AppText variant="caption" color={value === 'initials' ? 'primary' : 'textMuted'}>Use team initials</AppText>
      </Tap>
      <View onLayout={event => setWidth(event.nativeEvent.layout.width)} style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
        {MASCOT_BADGES.map(({ id, label }) => (
          <Tap key={id} onPress={() => onChange(id)} accessibilityLabel={`${label} badge`} accessibilityRole="radio" accessibilityState={{ checked: value === id }}
            style={{ width: '31%', alignItems: 'center', gap: 6, paddingVertical: 6, borderRadius: 16, borderWidth: 2, borderColor: value === id ? colors.primary : 'transparent', backgroundColor: value === id ? colors.primarySoft : 'transparent' }}>
            <Avatar name={label} size={badgeSize} badge={id} />
            <AppText variant="caption" color={value === id ? 'primary' : 'textMuted'} style={{ fontSize: 10, textAlign: 'center' }}>{label}</AppText>
          </Tap>
        ))}
      </View>
    </View>
  );
}
