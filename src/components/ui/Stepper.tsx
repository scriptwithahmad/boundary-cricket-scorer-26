import { useEffect, useRef } from 'react';
import { Text, View } from 'react-native';
import { fonts, useTheme } from '@/src/theme';
import { Tap } from './Tap';

export function Stepper({
  value,
  onChange,
  min = 1,
  max = 50,
  repeatOnLongPress = false,
}: {
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
  repeatOnLongPress?: boolean;
}) {
  const { colors } = useTheme();
  const repeatTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const valueRef = useRef(value);
  valueRef.current = value;

  const stopRepeat = () => {
    if (repeatTimer.current !== null) {
      clearInterval(repeatTimer.current);
      repeatTimer.current = null;
    }
  };

  const startRepeat = (delta: number) => {
    stopRepeat();
    repeatTimer.current = setInterval(() => {
      const next = Math.min(max, Math.max(min, valueRef.current + delta));
      valueRef.current = next;
      onChange(next);
    }, 80);
  };

  useEffect(() => () => {
    if (repeatTimer.current !== null) clearInterval(repeatTimer.current);
  }, []);

  const btn = (label: string, delta: number, off: boolean) => (
    <Tap
      onPress={() => onChange(Math.min(max, Math.max(min, value + delta)))}
      disabled={off}
      accessibilityLabel={delta > 0 ? 'Increase' : 'Decrease'}
      onLongPress={repeatOnLongPress ? () => startRepeat(delta) : undefined}
      delayLongPress={repeatOnLongPress ? 450 : undefined}
      onPressOut={repeatOnLongPress ? stopRepeat : undefined}
      style={{
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: colors.surfaceAlt,
        alignItems: 'center',
        justifyContent: 'center',
        opacity: off ? 0.4 : 1,
      }}
    >
      <Text style={{ fontFamily: fonts.bold, fontSize: 22, color: colors.text }}>{label}</Text>
    </Tap>
  );
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
      {btn('−', -1, value <= min)}
      <Text style={{ fontFamily: fonts.extrabold, fontSize: 28, color: colors.text, minWidth: 48, textAlign: 'center', fontVariant: ['tabular-nums'] }}>
        {value}
      </Text>
      {btn('+', 1, value >= max)}
    </View>
  );
}
