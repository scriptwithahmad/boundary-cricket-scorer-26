import type { CoinSide } from '../constants';

import { View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Crown, Hand } from 'lucide-react-native';
import Svg, { Defs, Path, Text, TextPath } from 'react-native-svg';

export function CoinFace({ side }: { side: CoinSide }) {
  const Emblem = side === 'Heads' ? Crown : Hand;
  return (
    <View
      style={{
        position: 'absolute',
        left: 5,
        top: 5,
        right: 5,
        bottom: 5,
        borderRadius: 67,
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
        <Svg pointerEvents="none" style={{ position: 'absolute', width: 134, height: 134 }}>
          <Defs>
            <Path id="boundary-rim" d="M 18,67 A 49,49 0 1,1 116,67" />
          </Defs>
          <Text
            fill="#68430D"
            fontSize={9}
            fontWeight="700"
            letterSpacing={2.2}
          >
            <TextPath href="#boundary-rim" startOffset="50%" textAnchor="middle">
              BOUNDARY
            </TextPath>
          </Text>
        </Svg>
        <Svg pointerEvents="none" style={{ position: 'absolute', width: 134, height: 134 }}>
          <Defs>
            <Path id="side-rim" d="M 18,67 A 49,49 0 0,0 116,67" />
          </Defs>
          <Text fill="#68430D" fontSize={10} fontWeight="700" letterSpacing={2.4}>
            <TextPath href="#side-rim" startOffset="50%" textAnchor="middle">
              {side.toUpperCase()}
            </TextPath>
          </Text>
        </Svg>
        <View
          style={{
            position: 'absolute',
            left: 7,
            top: 7,
            right: 7,
            bottom: 7,
            borderRadius: 55,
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
