import React, { useState } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { AppText, Button, Field } from '@/src/components/ui';

export function hsvToHex(hue: number, saturation: number, value: number) {
  const channel = (offset: number) => {
    const k = (offset + hue / 60) % 6;
    return Math.round((value - value * saturation * Math.max(0, Math.min(k, 4 - k, 1))) * 255).toString(16).padStart(2, '0');
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`.toUpperCase();
}

function hexToHsv(hex: string) {
  const [r, g, b] = [1, 3, 5].map(index => parseInt(hex.slice(index, index + 2), 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
  const hue = delta === 0 ? 0 : max === r ? ((g - b) / delta + 6) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return { h: hue * 60, s: max === 0 ? 0 : delta / max, v: max };
}

export function CustomColorPicker({ value, onApply }: { value: string; onApply: (color: string) => void }) {
  const [hsv, setHsv] = useState(() => hexToHsv(value));
  const [hex, setHex] = useState(value);
  const [width, setWidth] = useState(1);
  const valid = /^#[0-9a-f]{6}$/i.test(hex);
  const update = (next: typeof hsv) => { setHsv(next); setHex(hsvToHex(next.h, next.s, next.v)); };
  return <View style={{ gap: 12 }}>
    <AppText variant="caption" color="textMuted">Choose a shade or enter a hex colour.</AppText>
    <View onLayout={event => setWidth(event.nativeEvent.layout.width)} style={{ height: 130, borderRadius: 10, overflow: 'hidden' }}
      accessible accessibilityRole="adjustable" accessibilityLabel="Colour saturation and brightness" accessibilityHint="Drag to choose a shade. You can also enter an exact hex colour below."
      accessibilityValue={{ text: hex }} accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={event => update({ ...hsv, v: Math.max(0, Math.min(1, hsv.v + (event.nativeEvent.actionName === 'increment' ? 0.05 : -0.05))) })}
      onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={event => update({ ...hsv, s: Math.max(0, Math.min(1, event.nativeEvent.locationX / width)), v: 1 - Math.max(0, Math.min(1, event.nativeEvent.locationY / 130)) })}
      onResponderMove={event => update({ ...hsv, s: Math.max(0, Math.min(1, event.nativeEvent.locationX / width)), v: 1 - Math.max(0, Math.min(1, event.nativeEvent.locationY / 130)) })}>
      <Svg width="100%" height="100%" pointerEvents="none">
        <Defs><LinearGradient id="saturation"><Stop offset="0" stopColor="#FFFFFF" /><Stop offset="1" stopColor={hsvToHex(hsv.h, 1, 1)} /></LinearGradient>
          <LinearGradient id="brightness" x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor="#000000" stopOpacity="0" /><Stop offset="1" stopColor="#000000" /></LinearGradient></Defs>
        <Rect width="100%" height="100%" fill="url(#saturation)" /><Rect width="100%" height="100%" fill="url(#brightness)" />
      </Svg>
      <View pointerEvents="none" style={{ position: 'absolute', left: Math.max(0, Math.min(width - 16, hsv.s * width - 8)), top: Math.max(0, Math.min(114, (1 - hsv.v) * 130 - 8)), width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: hsvToHex(hsv.h, hsv.s, hsv.v) }} />
    </View>
    <View style={{ height: 28, borderRadius: 14, overflow: 'hidden' }}
      accessible accessibilityRole="adjustable" accessibilityLabel="Colour hue" accessibilityValue={{ min: 0, max: 360, now: Math.round(hsv.h) }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={event => update({ ...hsv, h: (hsv.h + (event.nativeEvent.actionName === 'increment' ? 10 : 350)) % 360 })}
      onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false}
      onResponderGrant={event => update({ ...hsv, h: Math.max(0, Math.min(359.99, event.nativeEvent.locationX / width * 360)) })}
      onResponderMove={event => update({ ...hsv, h: Math.max(0, Math.min(359.99, event.nativeEvent.locationX / width * 360)) })}>
      <Svg width="100%" height="100%" pointerEvents="none"><Defs><LinearGradient id="hue">{['#FF0000', '#FFFF00', '#00FF00', '#00FFFF', '#0000FF', '#FF00FF', '#FF0000'].map((color, i) => <Stop key={i} offset={i / 6} stopColor={color} />)}</LinearGradient></Defs><Rect width="100%" height="100%" fill="url(#hue)" /></Svg>
      <View pointerEvents="none" style={{ position: 'absolute', left: Math.max(0, Math.min(width - 8, hsv.h / 360 * width - 4)), top: 0, width: 8, height: 28, borderRadius: 4, borderWidth: 2, borderColor: '#FFFFFF' }} />
    </View>
    <Field label="Hex colour" accessibilityLabel="Custom hex colour" value={hex} maxLength={7} autoCapitalize="characters" autoCorrect={false}
      onChangeText={text => { const next = text.startsWith('#') ? text : `#${text}`; setHex(next); if (/^#[0-9a-f]{6}$/i.test(next)) setHsv(hexToHsv(next)); }} />
    {!valid ? <AppText variant="caption" color="textMuted">Enter six hex digits, for example #006629.</AppText> : null}
    <Button label="Use colour" size="sm" disabled={!valid} onPress={() => onApply(hex.toUpperCase())} />
  </View>;
}
