import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { Swords } from 'lucide-react-native';
import { AppText, Card, Chip, EmptyState, SectionHeader } from '@/src/components/ui';
import { Avatar } from '@/src/components/cricket/Avatar';
import { MatchCard } from '@/src/features/matches/components/MatchCard';
import { headToHead } from '@/src/engine/teamRecord';
import { useStore } from '@/src/store';
import type { Team, TeamSnap } from '@/src/types';

export function HeadToHead({ team, section = 'record' }: { team: Team; section?: 'record' | 'meetings' }) {
  const { teams, matches } = useStore();
  const [selectedId, setSelectedId] = useState<string>();
  const opponents = new Map<string, TeamSnap>(teams.filter(t => t.id !== team.id).map(t => [t.id, t]));
  // Keep historical opponents available even after their squad is deleted.
  for (const match of [...matches].sort((a, b) => b.createdAt - a.createdAt)) {
    const opponentId = match.teamAId === team.id ? match.teamBId : match.teamBId === team.id ? match.teamAId : undefined;
    if (opponentId && opponentId !== team.id && !opponents.has(opponentId) && match.teams[opponentId]) {
      opponents.set(opponentId, match.teams[opponentId]);
    }
  }
  const opponentId = selectedId && opponents.has(selectedId) ? selectedId : opponents.keys().next().value;
  const opponent = opponentId ? opponents.get(opponentId) : undefined;
  const record = headToHead(team.id, opponentId ?? '', matches);

  return <>
    <SectionHeader title={section === 'meetings' ? 'Recent meetings' : 'Head to Head'} />
    {!opponent ? (
      <EmptyState icon={Swords} title="No opponents yet" text="Create another team to compare their head-to-head record." />
    ) : (
      <View style={{ gap: 12 }}>
        <AppText variant="label" color="textMuted">Choose opponent</AppText>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {[...opponents].map(([id, entry]) => <Chip key={id} label={entry.name} selected={id === opponentId} onPress={() => setSelectedId(id)} />)}
        </ScrollView>
        {section === 'record' ? (
          <Card style={{ gap: 16 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {[team, opponent].map((side, index) => <View key={index} style={{ flex: 1, alignItems: 'center', gap: 8 }}>
                <Avatar name={side.short} color={side.color} badge={side.badge} photoUri={side.badgePhotoUri} size={44} />
                <AppText variant="bodyStrong" style={{ textAlign: 'center' }}>{side.name}</AppText>
                <AppText variant="heading">{index === 0 ? record.wins : record.losses}</AppText>
                <AppText variant="caption" color="textMuted">Wins</AppText>
              </View>)}
            </View>
            <View style={{ flexDirection: 'row', gap: 8, paddingVertical: 4 }}>
              {[
                { label: 'Matches', value: record.total },
                { label: 'Completed', value: record.completed },
                { label: 'Ties', value: record.draws },
                { label: 'Live', value: record.total - record.completed },
              ].map(stat => <View key={stat.label} style={{ flex: 1, alignItems: 'center', gap: 4 }}>
                <AppText variant="bodyStrong">{stat.value}</AppText>
                <AppText variant="caption" color="textMuted" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ textAlign: 'center' }}>{stat.label}</AppText>
              </View>)}
            </View>
            {!record.total ? <AppText variant="caption" color="textMuted" style={{ textAlign: 'center' }}>These teams haven't played each other yet.</AppText> : null}
          </Card>
        ) : record.meetings.length ? (
          record.meetings.slice(0, 3).map(match => <MatchCard key={match.id} match={match} />)
        ) : (
          <EmptyState icon={Swords} title="No recent meetings" text={`There are no recorded matches between ${team.name} and ${opponent.name} yet.`} />
        )}
      </View>
    )}
  </>;
}
