import type { CoinSide } from '../constants';

import { Text as NativeText, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Crown, Hand } from 'lucide-react-native';

function RimText({ text, bottom = false }: { text: string; bottom?: boolean }) {
  const radius = 57;
  const center = 77;
  const letters = [...text];
  const spread = bottom ? 44 : 52;
  const start = -spread / 2;
  const step = letters.length === 1 ? 0 : spread / (letters.length - 1);

  return (
    <View pointerEvents="none" style={{ position: 'absolute', width: 154, height: 154 }}>
      {letters.map((letter, index) => {
        const angle = start + step * index;
        const radians = angle * (Math.PI / 180);
        const x = center + radius * Math.sin(radians);
        const y = bottom
          ? center + radius * Math.cos(radians)
          : center - radius * Math.cos(radians);
        const rotation = bottom ? -angle : angle;

        return (
          <NativeText
            key={`${letter}-${index}`}
            style={{
              position: 'absolute',
              left: x - 7,
              top: y - 7,
              width: 14,
              height: 14,
              color: '#68430D',
              fontSize: bottom ? 9 : 8,
              fontWeight: '700',
              textAlign: 'center',
              includeFontPadding: false,
              transform: [{ rotate: `${rotation}deg` }],
            }}
          >
            {letter}
          </NativeText>
        );
      })}
    </View>
  );
}

export function CoinFace({ side }: { side: CoinSide }) {
  const Emblem = side === 'Heads' ? Crown : Hand;
  return (
    <View
      style={{
        position: 'absolute',
        left: 5,
        top: 5,
        width: 154,
        height: 154,
        aspectRatio: 1,
        borderRadius: 77,
        borderWidth: 2,
        borderColor: '#FFF7C6',
        overflow: 'hidden',
        backfaceVisibility: 'hidden',
      }}
    >
      <LinearGradient
        colors={['#FFF8C2', '#F4C85B', '#D68B1C', '#F5D46F', '#B97412']}
        start={{ x: 0.1, y: 0 }}
        end={{ x: 0.9, y: 1 }}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}
      >
        <RimText text="BOUNDARY" />
        <RimText text={side.toUpperCase()} bottom />
        <View
          style={{
            position: 'absolute',
            left: 9,
            top: 9,
            width: 136,
            height: 136,
            aspectRatio: 1,
            borderRadius: 68,
            borderWidth: 2,
            borderColor: 'rgba(111,68,9,0.72)',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 3,
          }}
        >
          <View
            style={{
              width: 58,
              height: 58,
              borderRadius: 29,
              borderWidth: 2,
              borderColor: 'rgba(111,68,9,0.45)',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'rgba(255,224,139,0.22)',
            }}
          >
            <Emblem size={34} color="#68430D" strokeWidth={2.6} />
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}
