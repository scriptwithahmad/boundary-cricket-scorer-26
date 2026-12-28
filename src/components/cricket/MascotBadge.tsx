import { Image, View } from 'react-native';
import { MASCOT_BADGES, type MascotBadge as MascotBadgeId } from '@/src/types/teamBadge';

const galleryOne = require('../../../assets/images/team-badges/gallery-one.jpg');
const galleryTwo = require('../../../assets/images/team-badges/gallery-two.jpg');
const galleryThree = require('../../../assets/images/team-badges/gallery-three.png');
const columns = [12, 158, 305];
const secondRows = [115, 261, 407, 554, 700, 846];

function GalleryThreeBadge({ badge, size }: { badge: MascotBadgeId; size: number }) {
  const index = MASCOT_BADGES.findIndex(entry => entry.id === badge) - 24;
  const column = index % 3;
  const row = Math.floor(index / 3);
  const scale = size / 180;
  const left = 38 + column * 256;
  const top = 111 + row * 310;
  return <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden' }}>
    <Image source={galleryThree} accessible={false} resizeMode="stretch" fadeDuration={0}
      style={{ position: 'absolute', width: 768 * scale, height: 1024 * scale, left: -left * scale, top: -top * scale }} />
  </View>;
}

// Display the original supplied artwork through a circular viewport. Keeping the
// two source sheets intact avoids resampling these small badges before display.
export function MascotBadge({ badge, size }: { badge: MascotBadgeId; size: number }) {
  const index = MASCOT_BADGES.findIndex(entry => entry.id === badge);
  if (index >= 24) return <GalleryThreeBadge badge={badge} size={size} />;
  const first = index < 6;
  const cell = first ? index : index - 6;
  const left = columns[cell % 3];
  const top = first ? [122, 268][Math.floor(cell / 3)] : secondRows[Math.floor(cell / 3)];
  const scale = size / 122;
  return <View style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden' }}>
    <Image source={first ? galleryOne : galleryTwo} accessible={false} resizeMode="stretch" fadeDuration={0}
      style={{ position: 'absolute', width: 439 * scale, height: 1000 * scale, left: -left * scale, top: -top * scale }} />
  </View>;
}
