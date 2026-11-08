import React, { useState } from 'react';
import { View } from 'react-native';
import { ImagePlus } from 'lucide-react-native';
import { Avatar } from '@/src/components/cricket/Avatar';
import { AppText, Button } from '@/src/components/ui';
import { pickPlayerPhoto } from '../utils/pickPlayerPhoto';

export function PlayerPhotoEditor({ name, color, photoUri, onChange }: {
  name: string; color?: string; photoUri?: string; onChange: (uri: string | undefined) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const choosePhoto = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      const photo = await pickPlayerPhoto();
      if (photo) onChange(photo);
    } catch {
      setError('Could not open this photo. Please try another image and allow photo access if requested.');
    } finally { setBusy(false); }
  };
  return <View style={{ gap: 12 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
      <Avatar name={name || 'Player'} color={color} size={72} photoUri={photoUri} />
      <View style={{ flex: 1, gap: 8 }}>
        <Button label={busy ? 'Preparing photo…' : photoUri ? 'Change photo' : 'Upload photo'} icon={ImagePlus} variant="secondary" disabled={busy} onPress={choosePhoto} />
        {photoUri ? <Button label="Remove photo" variant="ghost" size="sm" disabled={busy} onPress={() => { onChange(undefined); setError(''); }} /> : null}
      </View>
    </View>
    {error ? <View accessibilityRole="alert"><AppText variant="caption" color="danger">{error}</AppText></View> : null}
  </View>;
}
