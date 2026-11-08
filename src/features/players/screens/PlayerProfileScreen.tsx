import React, { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Camera, Check, Target } from 'lucide-react-native';
import { AppText, Badge, Button, Card, EmptyState, Screen, ScreenHeader, SectionHeader, Segmented, Sheet, SwipePages, Tap } from '@/src/components/ui';
import { Avatar } from '@/src/components/cricket/Avatar';
import { useStore } from '@/src/store';
import { battingAvg, economy, oversText, strikeRate } from '@/src/engine/cricket';
import { WagonWheel } from '@/src/features/matches/components/WagonWheel';
import { useTheme } from '@/src/theme';
import { PlayerPhotoEditor } from '../components/PlayerPhotoEditor';

type StatisticsTab = 'batting' | 'bowling' | 'fielding';
const STATISTICS_TABS: StatisticsTab[] = ['batting', 'bowling', 'fielding'];

function Stat({ label, value, hero }: { label: string; value: string | number; hero?: boolean }) {
  return (
    <View style={{ width: '33.33%', paddingVertical: 12, gap: 2 }}>
      <AppText variant={hero ? 'title' : 'heading'} style={{ fontVariant: ['tabular-nums'] }}>
        {value}
      </AppText>
      <AppText variant="caption" color="textMuted">
        {label}
      </AppText>
    </View>
  );
}

export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const store = useStore();
  const { colors } = useTheme();
  const player = store.players.find((p) => p.id === id);
  const c = store.careers[id as string];
  const isBowler = (player?.role ?? c?.role) === 'Bowler';
  const [statisticsTab, setStatisticsTab] = useState<StatisticsTab>(isBowler ? 'bowling' : 'batting');
  const [shotFilter, setShotFilter] = useState<'all' | number[]>('all');
  const [photoOpen, setPhotoOpen] = useState(false);
  const team = player ? store.teams.find((t) => t.id === player.teamId) : undefined;
  const shots = store.matches.flatMap((match) => match.innings.flatMap((innings) => innings.balls.filter((ball) => ball.batterId === id && ball.runs > 0 && Number.isFinite(ball.shotAngle))));
  const visibleShots = shotFilter === 'all' ? shots : shots.filter(shot => shotFilter.includes(shot.runs));

  if (!player && !c) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader title="Player" back />
        <EmptyState icon={Target} title="Player not found" text="This player may have been removed." />
      </Screen>
    );
  }
  const name = player?.name ?? c.name;
  const role = player?.role ?? c.role;
  const statisticsRows = (tab: StatisticsTab): [string, string | number][] => !c ? [] : tab === 'batting' ? [
    ['Matches / Innings', `${c.matches} / ${c.innings}`],
    ['Highest score', `${c.highest}${c.highestNotOut ? '*' : ''}`],
    ['Fours / Sixes', `${c.fours} / ${c.sixes}`],
    ['50s / 100s', `${c.fifties} / ${c.hundreds}`],
    ['Ducks', c.ducks],
  ] : tab === 'bowling' ? [
    ['Wickets', c.wickets], ['Overs', oversText(c.bowlBalls)],
    ['Runs conceded', c.bowlRuns], ['Economy', economy(c.bowlRuns, c.bowlBalls)],
    ['Best bowling', c.bestW > 0 ? `${c.bestW}/${c.bestR}` : '-'], ['Maidens', c.maidens],
  ] : [['Catches', c.catches], ['Stumpings', c.stumpings]];

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader title="Player profile" back />
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Tap onPress={player ? () => setPhotoOpen(true) : undefined} disabled={!player} accessibilityLabel={`Change ${name}'s photo`}>
          <Avatar name={name} color={team?.color} size={72} photoUri={player?.photoUri} />
          {player ? <View style={{ position: 'absolute', bottom: 0, right: 0, padding: 5, borderRadius: 14, backgroundColor: colors.surfaceAlt }}><Camera size={14} color={colors.primary} /></View> : null}
        </Tap>
        <View style={{ flex: 1, gap: 6 }}>
          <AppText variant="title" numberOfLines={2}>
            {name}
          </AppText>
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
            <Badge label={role} tone="primary" />
            {team ? <Badge label={team.name} /> : null}
          </View>
        </View>
      </Card>

      {!c || c.matches === 0 ? (
        <EmptyState icon={Target} title="No stats yet" text="Play a match with this player and their batting, bowling and fielding numbers will appear here." />
      ) : (
        <>
          <SectionHeader title="At a glance" />
          <Card style={{ flexDirection: 'row', flexWrap: 'wrap', paddingVertical: 8 }}>
            {isBowler ? <>
              <Stat hero label="Wickets" value={c.wickets} />
              <Stat hero label="Economy" value={economy(c.bowlRuns, c.bowlBalls)} />
              <Stat hero label="Best bowling" value={c.bestW > 0 ? `${c.bestW}/${c.bestR}` : '-'} />
            </> : <>
            <Stat hero label="Runs" value={c.runs} />
            <Stat hero label="Average" value={battingAvg(c)} />
            <Stat hero label="Strike rate" value={strikeRate(c.runs, c.balls)} />
            </>}
          </Card>
          <View style={{ marginTop: 20, marginBottom: 16 }}>
            <Segmented<StatisticsTab> value={statisticsTab} onChange={setStatisticsTab} options={[
              { label: 'Batting', value: 'batting' }, { label: 'Bowling', value: 'bowling' }, { label: 'Fielding', value: 'fielding' },
            ]} />
          </View>
          <SwipePages values={STATISTICS_TABS} value={statisticsTab} onChange={setStatisticsTab} scrollPages={false}>{tab => (
          <Card style={{ gap: 0, paddingVertical: 8 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border }}>
              <AppText variant="caption" color="textMuted">Career {tab}</AppText>
              <AppText variant="caption" color="textMuted">All matches</AppText>
            </View>
            {statisticsRows(tab).map(([label, value], index, rows) => <View key={label} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingVertical: 12, borderBottomWidth: index < rows.length - 1 ? 1 : 0, borderBottomColor: colors.border }}>
              <AppText style={{ flex: 1 }}>{label}</AppText>
              <AppText variant="bodyStrong" style={{ textAlign: 'right', fontVariant: ['tabular-nums'] }}>{value}</AppText>
            </View>)}
          </Card>
          )}</SwipePages>
        </>
      )}

      <SectionHeader title="Wagon wheel" />
      <Card style={{ gap: 12 }}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
          {([{ label: 'All', runs: 'all' }, { label: 'Four', runs: 4 }, { label: 'Six', runs: 6 }] as const).map(option => {
            const checked = option.runs === 'all' ? shotFilter === 'all' : shotFilter !== 'all' && shotFilter.includes(option.runs);
            return <Tap key={option.label} accessibilityRole="checkbox" accessibilityLabel={`${option.label} shots`} accessibilityState={{ checked }}
              onPress={() => setShotFilter(current => option.runs === 'all' ? current === 'all' ? [] : 'all'
                : current === 'all' ? [option.runs] : current.includes(option.runs) ? current.filter(runs => runs !== option.runs) : [...current, option.runs])}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 8 }}>
              <View style={{ width: 20, height: 20, borderRadius: 5, borderWidth: 1.5, borderColor: checked ? colors.primary : colors.textMuted, backgroundColor: checked ? colors.primary : 'transparent', alignItems: 'center', justifyContent: 'center' }}>
                {checked ? <Check size={14} color={colors.onPrimary} strokeWidth={3} /> : null}
              </View>
              <AppText variant="bodyStrong">{option.label}</AppText>
            </Tap>;
          })}
        </View>
        <AppText variant="caption" color="textMuted">{shots.length ? `${visibleShots.length} recorded shots · ${visibleShots.reduce((sum, shot) => sum + shot.runs, 0)} runs · All matches` : 'No shot directions recorded yet. Add runs in a match and select the shot direction.'}</AppText>
        <WagonWheel shots={visibleShots} />
        {shots.length > 0 && visibleShots.length === 0 ? <AppText variant="caption" color="textMuted">{shotFilter !== 'all' && shotFilter.length === 0 ? 'Select a checkbox to show shots.' : 'No recorded shots match the selected filters.'}</AppText> : null}
        <AppText variant="caption" color="textFaint">Only deliveries with a recorded direction are shown. Straight down the ground is at the bottom.</AppText>
      </Card>

      {player ? <Sheet visible={photoOpen} onClose={() => setPhotoOpen(false)} title="Player photo"
        footer={<Button label="Done" onPress={() => setPhotoOpen(false)} />}>
        <PlayerPhotoEditor name={name} color={team?.color} photoUri={player.photoUri}
          onChange={photoUri => store.updatePlayer(player.id, { photoUri })} />
      </Sheet> : null}
    </Screen>
  );
}
