import { View } from 'react-native';
import { ClipboardList, MoreHorizontal } from 'lucide-react-native';
import { IconButton, ScreenHeader } from '@/src/components/ui';
import { inningsOvers } from '@/src/engine/cricket';
import type { useScoringController } from '../hooks/useScoringController';

type Props = Pick<NonNullable<ReturnType<typeof useScoringController>>, 'router' | 'setInsightsOpen' | 'm' | 'inningsNo'>;

export function ScoringHeader({ controller }: { controller: Props }) {
  const { router, setInsightsOpen, m, inningsNo } = controller;
  const inningsLabel = ['1st', '2nd', '3rd', '4th'][inningsNo - 1] ?? `${inningsNo}th`;
  const testLength = m.testDays && m.testOversPerDay
    ? `${m.testDays} day${m.testDays === 1 ? '' : 's'} · ${m.testOversPerDay} overs/day`
    : 'Test match';
  return (<ScreenHeader
    title={`${m.teams[m.teamAId].short} v ${m.teams[m.teamBId].short}`}
    subtitle={`${m.format === 'Test' ? testLength : m.revisions?.length || m.format === 'Custom' ? `${inningsOvers(m)} overs` : m.format} · ${inningsLabel} innings`}
    back
    right={
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <IconButton icon={ClipboardList} label="Full scorecard" onPress={() => router.push(`/match/${m.id}` as any)} />
        <IconButton icon={MoreHorizontal} label="Match insights and options" onPress={() => setInsightsOpen(true)} />
      </View>
    }
  />);
}
