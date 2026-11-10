import { MatchAwards } from '@/src/features/matches/components/MatchAwards';
import type { useScoringController } from '../hooks/useScoringController';

type Props = Pick<NonNullable<ReturnType<typeof useScoringController>>, 'm' | 'live'>;

export function CompletedMatchAwards({ controller }: { controller: Props }) {
  const { m, live } = controller;
  return (<>{!live ? <MatchAwards match={m} /> : null}</>);
}
