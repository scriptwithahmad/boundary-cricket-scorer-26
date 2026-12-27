import { View } from 'react-native';
import { Flag, Swords, Trophy, Zap } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';
import { AppText, Tap } from '@/src/components/ui';
import type { Palette } from '@/src/theme';
import type { Format } from '@/src/types';

export type FormatOption = {
  f: Format;
  title: string;
  sub: string;
  icon: LucideIcon;
};

export const MATCH_FORMAT_OPTIONS: FormatOption[] = [
  { f: 'Test', title: 'Test', sub: '4 innings · choose overs and days · 200-run follow-on', icon: Trophy },
  { f: 'T20', title: 'T20', sub: '20 overs a side · fast and furious', icon: Zap },
  { f: 'ODI', title: 'ODI', sub: '50 overs a side · the full story', icon: Flag },
  { f: 'Custom', title: 'Custom', sub: 'Pick your own number of overs', icon: Swords },
];

export function FormatCards({
  colors,
  format,
  formats,
  onSelect,
}: {
  colors: Palette;
  format: Format;
  formats: FormatOption[];
  onSelect: (format: Format) => void;
}) {
  return (
    <View style={{ gap: 12 }}>
      {formats.map((option) => {
        const selected = format === option.f;
        const Icon = option.icon;
        return (
          <Tap
            key={option.f}
            onPress={() => onSelect(option.f)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 16,
              padding: 18,
              borderRadius: 22,
              backgroundColor: selected ? colors.primarySoft : colors.surface,
              borderWidth: 1.5,
              borderColor: selected ? colors.primary : colors.border,
            }}
          >
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: selected ? colors.primary : colors.surfaceAlt,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon size={22} color={selected ? colors.onPrimary : colors.textMuted} strokeWidth={2.4} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="heading">{option.title}</AppText>
              <AppText variant="caption" color="textMuted">{option.sub}</AppText>
            </View>
          </Tap>
        );
      })}
    </View>
  );
}
