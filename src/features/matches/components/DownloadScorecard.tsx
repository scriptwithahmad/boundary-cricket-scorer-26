import { useState } from 'react';
import { Platform, View } from 'react-native';
import { Directory } from 'expo-file-system';
import { Download } from 'lucide-react-native';
import { AppText, Button, Sheet } from '@/src/components/ui';
import { scorecardFilename, scorecardHtml } from '@/src/engine/scorecardExport';
import type { Match } from '@/src/types';

export function DownloadScorecard({ match }: { match: Match }) {
  const [busy, setBusy] = useState(false);
  const [formatOpen, setFormatOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ text: string; error: boolean }>();
  const download = async (format: 'html' | 'pdf') => {
    if (busy) return;
    setBusy(true);
    setFormatOpen(false);
    setFeedback(undefined);
    try {
      const content = format === 'pdf'
        ? (await import('@/src/engine/scorecardPdf')).scorecardPdf(match)
        : scorecardHtml(match);
      const filename = scorecardFilename(match, format);
      const mime = format === 'pdf' ? 'application/pdf' : 'text/html';
      if (Platform.OS === 'web') {
        const url = URL.createObjectURL(new Blob([content], { type: mime }));
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        setFeedback({ text: 'Scorecard download started.', error: false });
      } else {
        const directory = await Directory.pickDirectoryAsync();
        const file = directory.createFile(filename, mime);
        await file.write(content);
        setFeedback({ text: `Scorecard saved as ${filename}.`, error: false });
      }
    } catch (error) {
      setFeedback({ text: `Could not save scorecard: ${error instanceof Error ? error.message : 'Please try again.'}`, error: true });
    } finally {
      setBusy(false);
    }
  };
  return <View style={{ marginTop: 16, gap: 8 }}>
    <Button label={busy ? 'Saving scorecard…' : 'Download scorecard'} icon={Download} variant="soft" disabled={busy} onPress={() => setFormatOpen(true)} />
    <AppText variant="caption" color="textMuted">Download both innings as HTML or PDF</AppText>
    {feedback ? <View accessibilityLiveRegion="polite"><AppText variant="caption" color={feedback.error ? 'danger' : 'primary'}>{feedback.text}</AppText></View> : null}
    <Sheet visible={formatOpen} onClose={() => setFormatOpen(false)} title="Download scorecard" subtitle="Choose a file format.">
      <Button label="Download HTML" variant="secondary" icon={Download} disabled={busy} onPress={() => download('html')} />
      <Button label="Download PDF" icon={Download} disabled={busy} onPress={() => download('pdf')} />
    </Sheet>
  </View>;
}
