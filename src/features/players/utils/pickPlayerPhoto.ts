import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

/** Embed a small JPEG so photos survive restarts and game-data export/import. */
export async function pickPlayerPhoto(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.8,
  });
  if (result.canceled || !result.assets?.length) return null;
  const asset = result.assets[0];
  const size = Math.min(asset.width, asset.height);
  const context = ImageManipulator.manipulate(asset.uri);
  let image;
  try {
    context.crop({ originX: Math.floor((asset.width - size) / 2), originY: Math.floor((asset.height - size) / 2), width: size, height: size });
    context.resize({ width: 384, height: 384 });
    image = await context.renderAsync();
    const photo = await image.saveAsync({ format: SaveFormat.JPEG, compress: 0.75, base64: true });
    if (!photo.base64) throw new Error('Unable to read the selected photo.');
    return `data:image/jpeg;base64,${photo.base64}`;
  } finally {
    image?.release();
    context.release();
  }
}
