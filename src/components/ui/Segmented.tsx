import { useEffect, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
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
  const [frames, setFrames] = useState<Record<string, { x: number; width: number }>>({});
  const indicatorX = useSharedValue(0);
  const indicatorWidth = useSharedValue(0);
  const positioned = useRef(false);
  const activeFrame = frames[value];
  useEffect(() => {
    if (!activeFrame) return;
    if (!positioned.current) {
      indicatorX.value = activeFrame.x;
      indicatorWidth.value = activeFrame.width;
      positioned.current = true;
      return;
    }
    indicatorX.value = withTiming(activeFrame.x, { duration: 240 });
    indicatorWidth.value = withTiming(activeFrame.width, { duration: 240 });
  }, [activeFrame?.x, activeFrame?.width, indicatorX, indicatorWidth]);
  const indicatorStyle = useAnimatedStyle(() => ({
    width: indicatorWidth.value,
    transform: [{ translateX: indicatorX.value }],
  }));
  return (
    <View style={{ flexDirection: 'row', backgroundColor: colors.surfaceAlt, borderRadius: radius.pill, padding: 4 }}>
      <View style={{ flex: 1, flexDirection: 'row', position: 'relative' }}>
        <Animated.View pointerEvents="none" style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, borderRadius: radius.pill, backgroundColor: colors.primary }, indicatorStyle]} />
        {options.map((o) => (
          <SegmentedOption
            key={o.value}
            label={o.label}
            active={o.value === value}
            fontSize={fontSize}
            activeColor={colors.onPrimary}
            inactiveColor={colors.textMuted}
            flex={o.flex ?? 1}
            onLayout={({ nativeEvent }) => {
              const { x, width } = nativeEvent.layout;
              setFrames(current => current[o.value]?.x === x && current[o.value]?.width === width ? current : { ...current, [o.value]: { x, width } });
            }}
            onPress={() => onChange(o.value)}
          />
        ))}
      </View>
    </View>
  );
}

function SegmentedOption({ label, active, fontSize, activeColor, inactiveColor, flex, onLayout, onPress }: {
  label: string;
  active: boolean;
  fontSize: number;
  activeColor: string;
  inactiveColor: string;
  flex: number;
  onLayout: (event: import('react-native').LayoutChangeEvent) => void;
  onPress: () => void;
}) {
  return (
    <Tap
      onPress={onPress}
      onLayout={onLayout}
      scaleTo={0.97}
      accessibilityState={{ selected: active }}
      style={{ flex, minWidth: 0, paddingHorizontal: 2, height: 38, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={{
          fontFamily: fonts.semibold,
          fontSize,
          lineHeight: fontSize + 6,
          includeFontPadding: false,
          textAlign: 'center',
          textAlignVertical: 'center',
          color: active ? activeColor : inactiveColor,
        }}
      >
        {label}
      </Text>
    </Tap>
  );
}
