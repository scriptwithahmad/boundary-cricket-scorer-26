import { useEffect } from 'react';
import { useAnimatedStyle, useReducedMotion, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';

export function useScorePop(key: string | number) {
  const s = useSharedValue(1);
  const reduceMotion = useReducedMotion();
  useEffect(() => {
    s.value = reduceMotion ? 1 : withSequence(withTiming(1.07, { duration: 90 }), withSpring(1, { damping: 10, stiffness: 220 }));
  }, [key, reduceMotion, s]);
  return useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
}
