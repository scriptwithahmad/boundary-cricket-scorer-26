import { ReactNode, useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, FadeIn, runOnJS, SlideInDown, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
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
  onClosed,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children?: ReactNode;
  footer?: ReactNode;
  onClosed?: () => void;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const [modalVisible, setModalVisible] = useState(visible);
  const closingRef = useRef(false);
  const dragY = useSharedValue(0);
  const backdropOpacity = useSharedValue(1);
  const close = () => {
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
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  useEffect(() => {
    if (visible) {
      closingRef.current = false;
      setModalVisible(true);
      dragY.value = 0;
      backdropOpacity.value = 1;
      return;
    }

    if (!modalVisible || closingRef.current) return;

    closingRef.current = true;
    backdropOpacity.value = withTiming(0, {
      duration: 240,
      easing: Easing.out(Easing.cubic),
    });
    dragY.value = withTiming(windowHeight, {
      duration: 280,
      easing: Easing.in(Easing.cubic),
    });

    const timer = setTimeout(() => {
      setModalVisible(false);
      closingRef.current = false;
      onClosed?.();
    }, 280);

    return () => clearTimeout(timer);
  }, [backdropOpacity, dragY, modalVisible, onClosed, visible, windowHeight]);

  return (
    <Modal visible={modalVisible} transparent animationType="none" onRequestClose={close} statusBarTranslucent>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <Animated.View entering={FadeIn.duration(180)} style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay }, backdropStyle]}>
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
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
            {footer ? <View style={{ paddingHorizontal: 20, paddingTop: 12, gap: 8 }}>{footer}</View> : null}
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}
