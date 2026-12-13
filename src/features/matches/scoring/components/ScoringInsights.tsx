import { MatchInsightsSheet } from '@/src/features/matches/components/MatchInsightsSheet';
import type { useScoringController } from '../hooks/useScoringController';

type Props = Pick<NonNullable<ReturnType<typeof useScoringController>>, 'router' | 'insightsOpen' | 'setInsightsOpen' | 'm' | 'store'>;

export function ScoringInsights({ controller }: { controller: Props }) {
  const { router, insightsOpen, setInsightsOpen, m, store } = controller;
  return (<MatchInsightsSheet
    match={m}
    visible={insightsOpen}
    onClose={() => setInsightsOpen(false)}
    onEndAsDraw={() => { store.endTestAsDraw(m.id); setInsightsOpen(false); }}
    onLeaveScoring={() => {
      setInsightsOpen(false);
      router.replace(`/match/${m.id}` as any);
    }}
  />);
}
