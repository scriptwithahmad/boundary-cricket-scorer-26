import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeOut, ZoomIn } from 'react-native-reanimated';
import { Trophy } from 'lucide-react-native';
import { AppText } from '@/src/components/ui';
import type { useScoringController } from '../hooks/useScoringController';

type Props = Pick<NonNullable<ReturnType<typeof useScoringController>>, 'colors' | 'celebration'>;

export function BoundaryCelebration({ controller }: { controller: Props }) {
  const { colors, celebration } = controller;
  const insets = useSafeAreaInsets();
  return (<View pointerEvents="none" style={{ position: 'absolute', top: insets.top + 12, left: 16, right: 16, zIndex: 20, alignItems: 'center' }}>{celebration ? (
    <Animated.View key={celebration.id} entering={ZoomIn.duration(220)} exiting={FadeOut.duration(180)} pointerEvents="none" style={{ maxWidth: 420, padding: 12, borderRadius: 16, backgroundColor: colors.surfaceAlt, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, borderWidth: 1, borderColor: colors.border, elevation: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 12 }}>
      <Trophy size={23} color={colors.textMuted} />
      <AppText variant="heading" style={{ fontSize: 16, lineHeight: 22, flexShrink: 1, textAlign: 'center' }} color="textMuted">{celebration.runs === 4 ? 'FOUR! To the boundary' : 'SIX! Over the ropes'}</AppText>
    </Animated.View>
  ) : null}</View>);
}
