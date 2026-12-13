import { useState } from 'react';
import { ChevronRight, Plus, Trash2, Trophy } from 'lucide-react-native';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { AppText, Button, Card, ConfirmSheet, Field, IconButton, Screen, ScreenHeader, SectionHeader, Sheet, Tap } from '@/src/components/ui';
import { useStore } from '@/src/store';
import { useTheme } from '@/src/theme';
import { teamRecord } from '@/src/engine/teamRecord';
import type { Format, Tournament } from '@/src/types';

export default function Tournaments() {
  const store = useStore();
  const router = useRouter();
  const { colors } = useTheme();
  const { id, mode } = useLocalSearchParams<{ id?: string; mode?: string }>();
  const [pendingDelete, setPendingDelete] = useState<Tournament | null>(null);
  const [addTeamOpen, setAddTeamOpen] = useState(false);
  const [teamToAdd, setTeamToAdd] = useState('');
  const [name, setName] = useState('');
  const [selected, setSelected] = useState<string[]>([]);
  const [format, setFormat] = useState<Format>('T20');
  const [overs, setOvers] = useState('10');
  const [error, setError] = useState('');
  const tournament = store.tournaments?.find(t => t.id === id);
  const teamName = (teamId: string) => store.teams.find(t => t.id === teamId)?.name
    ?? store.matches.find(m => m.teams[teamId])?.teams[teamId].name ?? 'Deleted team';
  const deleteConfirmation = <ConfirmSheet
    visible={pendingDelete !== null}
    title="Delete tournament?"
    message={`Delete "${pendingDelete?.name ?? ''}" and its fixtures? Played matches will stay in Matches, and your teams and players will be kept.`}
    confirmLabel="Delete tournament"
    onCancel={() => setPendingDelete(null)}
    onConfirm={() => {
      if (!pendingDelete) return;
      store.deleteTournament(pendingDelete.id);
      setPendingDelete(null);
      if (id) router.replace('/tournaments' as any);
    }}
  />;
  if (id && !tournament) return <Screen><ScreenHeader title="Tournament unavailable" back /></Screen>;
  if (tournament) {
    const matches = store.matches.filter(m => m.tournamentId === tournament.id);
    const availableTeams = store.teams.filter(team => !tournament.teamIds.includes(team.id));
    const completed = matches.filter(m => m.status === 'completed').length;
    const standings = tournament.teamIds.map(teamId => {
      const record = teamRecord(teamId, matches);
      return { teamId, ...record, points: record.wins * 2 + record.draws };
    }).sort((a, b) => b.points - a.points || b.wins - a.wins || teamName(a.teamId).localeCompare(teamName(b.teamId)));
    return <Screen edges={['top', 'bottom']}>
      <ScreenHeader title={tournament.name} subtitle={`${tournament.overs} overs · ${completed}/${tournament.fixtures.length} matches completed`} back right={<IconButton icon={Trash2} label="Delete tournament" tone="danger" onPress={() => setPendingDelete(tournament)} />} />
      <SectionHeader title="Points table" />
      <AppText variant="caption" color="textMuted">Win: 2 points · Tie: 1 point · Equal points share rank</AppText>
      <Card style={{ marginTop: 12, gap: 12 }}>
        <View style={{ flexDirection: 'row', gap: 12 }}>
          <AppText style={{ flex: 1 }}>Team</AppText>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {['P', 'W', 'L', 'T', 'Pts'].map(label => <AppText key={label} style={{ width: 24, textAlign: 'center' }}>{label}</AppText>)}
          </View>
        </View>
        {standings.map((row) => <View key={row.teamId} style={{ flexDirection: 'row', gap: 12 }}>
          <AppText style={{ flex: 1 }}>{standings.findIndex(r => r.points === row.points) + 1}. {teamName(row.teamId)}</AppText>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[row.completed, row.wins, row.losses, row.draws, row.points].map((value, column) => <AppText key={column} style={{ width: 24, textAlign: 'center', fontVariant: ['tabular-nums'] }}>{value}</AppText>)}
          </View>
        </View>)}
      </Card>
      {completed === tournament.fixtures.length ? <AppText color="primary" style={{ marginTop: 16 }}>Tournament complete · {standings.filter(r => r.points === standings[0]?.points).map(r => teamName(r.teamId)).join(' & ')} finished top.</AppText> : null}
      <SectionHeader title="Participants" action={<IconButton icon={Plus} label="Add team to tournament" tone="primary" onPress={() => { setTeamToAdd(''); setAddTeamOpen(true); }} />} />
      <SectionHeader title="Matches" />
      <Button label="Create match" icon={Plus} onPress={() => router.push({ pathname: '/match/new', params: { tournamentId: tournament.id } } as any)} />
      {matches.length ? <View style={{ gap: 12 }}>{matches.map(match => <Card key={match.id} style={{ gap: 10 }}>
        <AppText variant="caption" color="textMuted">{match.status === 'live' ? 'Live match' : 'Completed match'} · {match.format} · {match.overs} overs</AppText>
        <AppText variant="bodyStrong">{teamName(match.teamAId)} vs {teamName(match.teamBId)}</AppText>
        {match.result ? <AppText color="primary">{match.result.text}</AppText> : null}
        <Button label={match.status === 'live' ? 'Resume match' : 'View scorecard'} variant="secondary" onPress={() => router.push(`/match/${match.id}${match.status === 'live' ? '/score' : ''}` as any)} />
      </Card>)}</View> : <Card style={{ gap: 8 }}>
        <AppText variant="bodyStrong">No matches played yet</AppText>
        <AppText color="textMuted">Create a match and choose the teams, format, squads, and toss details.</AppText>
      </Card>}
      <Sheet
        visible={addTeamOpen}
        onClose={() => setAddTeamOpen(false)}
        title="Add participating team"
        subtitle="New fixtures will be created against every current team."
        footer={availableTeams.length ? <Button label="Add team and fixtures" disabled={!teamToAdd} onPress={() => {
          if (!teamToAdd) return;
          store.addTournamentTeam(tournament.id, teamToAdd);
          setAddTeamOpen(false);
        }} /> : undefined}
      >
        {availableTeams.map(team => (
          <Tap key={team.id} accessibilityRole="radio" accessibilityState={{ checked: teamToAdd === team.id }} onPress={() => setTeamToAdd(team.id)} style={{ padding: 16, borderRadius: 14, borderWidth: 1, borderColor: teamToAdd === team.id ? colors.primary : colors.border, backgroundColor: teamToAdd === team.id ? colors.primarySoft : colors.surface }}>
            <AppText variant="bodyStrong">{team.name}</AppText>
          </Tap>
        ))}
        {!availableTeams.length ? <AppText color="textMuted">All your current teams are already in this tournament.</AppText> : null}
        <Button label="Create a new team" variant="secondary" onPress={() => { setAddTeamOpen(false); router.push('/teams' as any); }} />
      </Sheet>
      {deleteConfirmation}
    </Screen>;
  }
  if (mode !== 'create') return <Screen edges={['top', 'bottom']}>
    <ScreenHeader
      title="Tournaments"
      subtitle={(store.tournaments ?? []).length ? `${store.tournaments!.length} tournament${store.tournaments!.length === 1 ? '' : 's'}` : 'Build your competitions'}
      back
      right={<IconButton icon={Plus} label="Create tournament" tone="primary" onPress={() => router.push({ pathname: '/tournaments', params: { mode: 'create' } } as any)} />}
    />
    {(store.tournaments ?? []).length === 0 ? <Card style={{ gap: 12 }}>
      <AppText variant="bodyStrong">No tournaments yet</AppText>
      <AppText color="textMuted">Create a tournament, select your teams and start playing.</AppText>
      <Button label="Create tournament" icon={Plus} onPress={() => router.push({ pathname: '/tournaments', params: { mode: 'create' } } as any)} />
    </Card> : null}
    <View style={{ gap: 12 }}>{(store.tournaments ?? []).map((t, i) => {
      const matches = store.matches.filter(m => m.tournamentId === t.id);
      const completed = matches.filter(m => m.status === 'completed').length;
      const live = matches.filter(m => m.status === 'live').length;
      return <Card key={t.id} index={i} style={{ gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Tap accessibilityLabel={`Open ${t.name}`} onPress={() => router.push({ pathname: '/tournaments', params: { id: t.id } } as any)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 52 }}>
            <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: colors.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
              <Trophy size={24} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="heading" numberOfLines={1}>{t.name}</AppText>
              <AppText variant="caption" color="textMuted">{t.format} / {t.overs} overs</AppText>
            </View>
            <ChevronRight size={20} color={colors.textFaint} />
          </Tap>
          <IconButton icon={Trash2} size={36} label={`Delete ${t.name}`} tone="danger" onPress={() => setPendingDelete(t)} />
        </View>
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 }}>
          {[
            { label: 'Teams', value: t.teamIds.length },
            { label: 'Matches', value: t.fixtures.length },
            { label: 'Played', value: completed },
            { label: 'Live', value: live },
            { label: 'Remaining', value: Math.max(0, t.fixtures.length - completed) },
          ].map(stat => <View key={stat.label} style={{ flex: 1, gap: 3, alignItems: 'center' }} accessibilityLabel={`${stat.label}: ${stat.value}`}>
            <AppText variant="bodyStrong" style={{ fontSize: 13, textAlign: 'center', fontVariant: ['tabular-nums'] }}>{stat.value}</AppText>
            <AppText variant="caption" color="textMuted" style={{ fontSize: 11, textAlign: 'center' }}>{stat.label}</AppText>
          </View>)}
        </View>
      </Card>;
    })}</View>
    {deleteConfirmation}
  </Screen>;
  return <Screen edges={['top', 'bottom']}>
    <ScreenHeader title="Create tournament" subtitle="Bring your teams together" back />
    <View style={{ gap: 16 }}>
      <Field label="Tournament name" placeholder="Weekend Cricket Cup" value={name} onChangeText={setName} maxLength={80} />
      <AppText color="textMuted">Each team plays every other team once.</AppText>
      <View style={{ flexDirection: 'row', gap: 8 }}>{(['T20', 'ODI', 'Custom'] as Format[]).map(f => <Button key={f} label={f} full={false} variant={format === f ? 'primary' : 'secondary'} onPress={() => setFormat(f)} />)}</View>
      {format === 'Custom' ? <Field label="Overs (1-50)" keyboardType="number-pad" value={overs} onChangeText={setOvers} /> : null}
      <AppText variant="bodyStrong">Select teams · {selected.length} selected</AppText>
      {store.teams.length < 2 ? <Button label="Add teams" variant="secondary" onPress={() => router.push('/teams' as any)} /> : null}
      {store.teams.map(t => <Tap key={t.id} accessibilityRole="checkbox" accessibilityState={{ checked: selected.includes(t.id) }} onPress={() => setSelected(ids => ids.includes(t.id) ? ids.filter(x => x !== t.id) : [...ids, t.id])} style={{ padding: 16, borderRadius: 14, borderWidth: 1, borderColor: selected.includes(t.id) ? colors.primary : colors.border, backgroundColor: selected.includes(t.id) ? colors.primarySoft : colors.surface }}>
        <AppText variant="bodyStrong">{selected.includes(t.id) ? '\u2713 ' : ''}{t.name}</AppText>
      </Tap>)}
      {error ? <AppText color="danger">{error}</AppText> : null}
      <Button label="Create tournament" disabled={!name.trim() || selected.length < 2} onPress={() => {
        try {
          const tournamentId = store.createTournament(name, selected, format, format === 'T20' ? 20 : format === 'ODI' ? 50 : Number(overs));
          setName(''); setSelected([]); setError('');
          router.replace({ pathname: '/tournaments', params: { id: tournamentId } } as any);
        } catch (e) { setError(e instanceof Error ? e.message : 'Could not create tournament.'); }
      }} />
    </View>
  </Screen>;
}
