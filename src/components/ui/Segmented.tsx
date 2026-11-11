import { Text, View } from 'react-native';
import { fonts, radius, useTheme } from '@/src/theme';
import { Tap } from './Tap';

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  fontSize = 14,
}: {
  options: { label: string; value: T; flex?: number }[];
  value: T;
  onChange: (v: T) => void;
  fontSize?: number;
}) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, padding: 4 }}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Tap
            key={o.value}
            onPress={() => onChange(o.value)}
            scaleTo={0.97}
            accessibilityState={{ selected: active }}
            style={{
              flex: o.flex ?? 1,
              minWidth: 0,
              paddingHorizontal: 2,
              height: 38,
              borderRadius: radius.pill,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: active ? colors.primarySoft : 'transparent',
            }}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.8}
              style={{ fontFamily: fonts.semibold, fontSize, color: active ? colors.primary : colors.textMuted }}
            >
              {o.label}
            </Text>
          </Tap>
        );
      })}
    </View>
  );
}
