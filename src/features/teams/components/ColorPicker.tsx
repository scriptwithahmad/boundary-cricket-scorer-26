import React, { useState } from 'react';
import { View } from 'react-native';
import { TEAM_COLORS, useTheme } from '@/src/theme';
import { AppText, Tap } from '@/src/components/ui';
import { CustomColorPicker } from './CustomColorPicker';

export function ColorPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  const { colors } = useTheme();
  const [customOpen, setCustomOpen] = useState(false);
  return (
    <View style={{ gap: 12 }}>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {TEAM_COLORS.map((c) => (
        <Tap
          key={c}
          onPress={() => onChange(c)}
          accessibilityLabel={`Colour ${c}`}
          accessibilityState={{ selected: value.toUpperCase() === c.toUpperCase() }}
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: c,
            borderWidth: 3,
            borderColor: value.toUpperCase() === c.toUpperCase() ? colors.text : 'transparent',
          }}
        />
      ))}
      <Tap onPress={() => setCustomOpen(open => !open)} accessibilityLabel="Custom team colour" accessibilityState={{ expanded: customOpen }}
        style={{ height: 36, paddingHorizontal: 12, borderRadius: 18, flexDirection: 'row', alignItems: 'center', gap: 6, borderWidth: 1, borderColor: colors.border }}>
        <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: value }} />
        <AppText variant="caption" color="primary">Custom</AppText>
      </Tap>
    </View>
    {customOpen ? <CustomColorPicker value={value} onApply={color => { onChange(color); setCustomOpen(false); }} /> : null}
    </View>
  );
}
