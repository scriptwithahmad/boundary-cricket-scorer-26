import { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { Easing, FadeIn, runOnJS, SlideInDown, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { X } from 'lucide-react-native';
import { useTheme } from '@/src/theme';
import { MAX_W } from './layoutConstants';
import { AppText } from './AppText';
import { IconButton } from './IconButton';

export function Sheet({
  visible,
  onClose,
  title,
  subtitle,
  children,
  footer,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children?: ReactNode;
  footer?: ReactNode;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const dragY = useSharedValue(0);
  const close = () => {
    dragY.value = 0;
    onClose();
  };
  const dragGesture = Gesture.Pan()
    .activeOffsetY([-10000, 10])
    .failOffsetX([-20, 20])
    .onUpdate((event) => {
      dragY.value = Math.max(0, event.translationY);
    })
    .onEnd((event) => {
      if (event.translationY > 100 || event.velocityY > 800) {
        runOnJS(close)();
      } else {
        dragY.value = withSpring(0, { damping: 18, stiffness: 180 });
      }
    });
  const dragStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: dragY.value }],
  }));
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={close} statusBarTranslucent>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        <Animated.View entering={FadeIn.duration(180)} style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }]}>
          <Pressable style={{ flex: 1 }} onPress={close} accessibilityLabel="Close" />
        </Animated.View>
        <View style={{ flex: 1, justifyContent: 'flex-end', alignItems: 'center' }} pointerEvents="box-none">
          <Animated.View
            entering={SlideInDown.duration(280).easing(Easing.out(Easing.cubic))}
            style={[
              {
                width: '100%',
                maxWidth: MAX_W,
                maxHeight: '88%',
                backgroundColor: colors.surface,
                borderTopLeftRadius: 28,
                borderTopRightRadius: 28,
                borderWidth: 1,
                borderBottomWidth: 0,
                borderColor: colors.border,
                paddingTop: 12,
                paddingBottom: Math.max(insets.bottom, 12) + 8,
              },
              dragStyle,
            ]}
          >
            <GestureDetector gesture={dragGesture}>
              <View>
                <View style={{ alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, marginBottom: 12 }} />
                <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingBottom: 12, gap: 12 }}>
                  <View style={{ flex: 1 }}>
                    <AppText variant="heading">{title}</AppText>
                    {subtitle ? (
                      <AppText variant="caption" color="textMuted">
                        {subtitle}
                      </AppText>
                    ) : null}
                  </View>
                  <IconButton icon={X} label="Close" onPress={close} size={36} />
                </View>
              </View>
            </GestureDetector>
            <ScrollView
              style={{ flexGrow: 0, flexShrink: 1, minHeight: 0 }}
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8, gap: 16 }}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
            >
              {children}
              {footer ? <View style={{ paddingTop: 4, gap: 8 }}>{footer}</View> : null}
            </ScrollView>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
