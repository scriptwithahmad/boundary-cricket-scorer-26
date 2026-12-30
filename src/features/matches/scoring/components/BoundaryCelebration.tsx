import { useEffect } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { Trophy } from 'lucide-react-native';
import { AppText } from '@/src/components/ui';
import type { useScoringController } from '../hooks/useScoringController';

type Props = Pick<NonNullable<ReturnType<typeof useScoringController>>, 'colors' | 'celebration'>;

function CelebrationParticle({
  index,
  color,
  reducedMotion,
}: {
  index: number;
  color: string;
  reducedMotion: boolean;
}) {
  const progress = useSharedValue(0);
  const x = (index % 2 === 0 ? -1 : 1) * (26 + index * 9);
  const y = -26 - index * 7;
  const style = useAnimatedStyle(() => ({
    opacity: 1 - progress.value,
    transform: [
      { translateX: progress.value * x },
      { translateY: progress.value * y },
      { scale: 1 - progress.value * 0.35 },
    ],
  }));

  useEffect(() => {
    progress.value = reducedMotion
      ? 0
      : withDelay(index * 28, withTiming(1, { duration: 620 }));
  }, [index, progress, reducedMotion]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top: 18,
          left: '50%',
          width: index % 3 === 0 ? 7 : 5,
          height: index % 3 === 0 ? 7 : 5,
          borderRadius: 4,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

export function BoundaryCelebration({ controller }: { controller: Props }) {
  const { colors, celebration } = controller;
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  return (<View pointerEvents="none" style={{ position: 'absolute', top: insets.top + 12, left: 16, right: 16, zIndex: 20, alignItems: 'center' }}>{celebration ? (
    <View style={{ width: '100%', alignItems: 'center' }}>
      {!reduceMotion ? [0, 1, 2, 3, 4, 5].map((index) => (
        <CelebrationParticle
          key={`${celebration.id}-${index}`}
          index={index}
          color={index % 2 === 0 ? colors.six : colors.four}
          reducedMotion={Boolean(reduceMotion)}
        />
      )) : null}
      <Animated.View key={celebration.id} entering={reduceMotion ? undefined : ZoomIn.duration(220)} exiting={reduceMotion ? undefined : FadeOut.duration(180)} pointerEvents="none" style={{ maxWidth: 420, padding: 12, borderRadius: 16, backgroundColor: colors.surfaceAlt, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderWidth: 1, borderColor: colors.border, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 12 }}>
        <Trophy size={23} color={colors.textMuted} />
        <AppText variant="heading" style={{ fontSize: 16, lineHeight: 22, flexShrink: 1, textAlign: 'center' }} color="textMuted">
          {celebration.wicket ? 'WICKET!' : celebration.runs === 4 ? 'FOUR! To the boundary' : 'SIX! Over the ropes'}
        </AppText>
      </Animated.View>
    </View>
  ) : null}</View>);
}
