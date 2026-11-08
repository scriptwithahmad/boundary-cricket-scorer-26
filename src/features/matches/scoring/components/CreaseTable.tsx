import React, { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Card, Sheet, Tap } from '@/src/components/ui';
import { battingCard, bowlingCard, economy, oversText, strikeRate } from '@/src/engine/cricket';
import { WagonWheel } from '../../components/WagonWheel';
import type { useScoringController } from '../hooks/useScoringController';
import { cols } from '../constants';
import { styles } from '../constants';

type Props = Pick<NonNullable<ReturnType<typeof useScoringController>>, 'id' | 'colors' | 'store' | 'compact' | 'inn' | 'bowlTeam' | 'striker' | 'nonStriker' | 'bowlerStat' | 'name' | 'hasPlayedBall' | 'canChangeBowler' | 'openPlayerPicker' | 'live'>;

function StatisticsTable({ rows, borderColor }: { rows: [string, string | number][]; borderColor: string }) {
  return <View style={{ borderWidth: 1, borderColor, borderRadius: 12, overflow: 'hidden' }}>
    <View style={{ flexDirection: 'row', paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: 1, borderColor }}>
      <AppText variant="label" color="textMuted" style={{ flex: 1 }}>Statistic</AppText>
      <AppText variant="label" color="textMuted" style={{ flex: 1, textAlign: 'right' }}>Value</AppText>
    </View>
    {rows.map(([label, value], index) => <View key={label} style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 10, borderBottomWidth: index < rows.length - 1 ? 1 : 0, borderColor }}>
      <AppText variant="body" color="textMuted" style={{ flex: 1 }}>{label}</AppText>
      <AppText variant="bodyStrong" style={{ flex: 1, textAlign: 'right', fontVariant: ['tabular-nums'] }}>{value}</AppText>
    </View>)}
  </View>;
}

export function CreaseTable({ controller }: { controller: Props }) {
  const { id, colors, store, compact, inn, bowlTeam, striker, nonStriker, bowlerStat, name, hasPlayedBall, canChangeBowler, openPlayerPicker, live } = controller;
  const [detail, setDetail] = useState<{ id: string; kind: 'batting' | 'bowling' } | null>(null);
  const batting = detail?.kind === 'batting' ? battingCard(inn).find(s => s.id === detail.id) : undefined;
  const bowling = detail?.kind === 'bowling' ? bowlingCard(inn).find(s => s.id === detail.id) : undefined;
  return (<><Card style={{ marginTop: compact ? 10 : 16, gap: compact ? 2 : 4, padding: compact ? 12 : 16 }}>
    <View style={[styles.tableRow, compact && { paddingVertical: 3 }]}>
      <AppText variant="label" color="textFaint" style={{ flex: 1 }}>
        Batter
      </AppText>
      {store.showPlayerStatistics ? <>{['R', 'B', '4s', '6s'].map((h) => (
        <AppText key={h} variant="label" color="textFaint" style={cols.n}>
          {h}
        </AppText>
      ))}
        <AppText variant="label" color="textFaint" style={cols.w}>
          SR
        </AppText>
      </> : null}
    </View>
    {[
      { s: striker, strike: true },
      { s: nonStriker, strike: false },
    ].map(({ s, strike }, i) => (
      <View key={i} style={styles.tableRow}>
        <View style={{ flex: 1 }}>
          {s ? (
            <Tap
              onPress={() => live && inn.status === 'live' && !hasPlayedBall(s.id)
                ? openPlayerPicker(strike ? 'striker' : 'nonStriker')
                : setDetail({ id: s.id, kind: 'batting' })}
              accessibilityLabel={`${live && inn.status === 'live' && !hasPlayedBall(s.id) ? 'Change' : 'View batting details for'} ${name(s.id)}`}
              accessibilityHint={live && inn.status === 'live' && !hasPlayedBall(s.id) ? 'Opens the player picker' : 'Opens current innings statistics and wagon wheel'}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                {strike ? <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.primary }} /> : null}
                <AppText variant="bodyStrong" numberOfLines={1} color={strike ? 'primary' : 'text'}>
                  {name(s.id)}
                </AppText>
              </View>
            </Tap>
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              {s && strike ? <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: colors.primary }} /> : null}
              <AppText variant="bodyStrong" style={{ flex: 1 }} numberOfLines={1} color={!s ? 'textFaint' : strike ? 'primary' : 'text'}>
                Waiting…
              </AppText>
            </View>
          )}
        </View>
        {store.showPlayerStatistics ? <><AppText variant="bodyStrong" style={cols.n}>
          {s?.runs ?? '-'}
        </AppText>
          <AppText variant="caption" color="textMuted" style={cols.n}>
            {s?.balls ?? '-'}
          </AppText>
          <AppText variant="caption" color="four" style={cols.n}>
            {s?.fours ?? '-'}
          </AppText>
          <AppText variant="caption" color="six" style={cols.n}>
            {s?.sixes ?? '-'}
          </AppText>
          <AppText variant="caption" color="textMuted" style={cols.w}>
            {s ? strikeRate(s.runs, s.balls) : '-'}
          </AppText>
        </> : null}
      </View>
    ))}
    <View style={[styles.divider, { backgroundColor: colors.border, marginVertical: compact ? 4 : 8 }]} />
    <View style={styles.tableRow}>
      <View style={{ flex: 1 }}>
        <AppText variant="label" color="textFaint">
          Bowler · {bowlTeam.short}
        </AppText>
        {inn.bowler ? (
          <Tap
            onPress={() => canChangeBowler ? openPlayerPicker('bowler') : setDetail({ id: inn.bowler!, kind: 'bowling' })}
            accessibilityLabel={`${canChangeBowler ? 'Change bowler' : 'View bowling details for'} ${name(inn.bowler)}`}
            accessibilityHint={canChangeBowler ? 'Opens the bowler picker' : 'Opens current innings bowling statistics'}
          >
            <AppText variant="bodyStrong" numberOfLines={1}>
              {name(inn.bowler)}
            </AppText>
          </Tap>
        ) : (
          <AppText variant="bodyStrong" numberOfLines={1} color={inn.bowler ? 'text' : 'textFaint'}>
            {inn.bowler ? name(inn.bowler) : 'Waiting…'}
          </AppText>
        )}
      </View>
      {store.showPlayerStatistics ? <View style={{ alignItems: 'flex-end', marginLeft: 12 }} accessibilityLabel={`${bowlerStat?.runs ?? 0} runs conceded, ${bowlerStat?.wickets ?? 0} wickets, ${oversText(bowlerStat?.balls ?? 0)} overs`}>
        <AppText variant="bodyStrong" style={{ fontVariant: ['tabular-nums'] }}>
          {bowlerStat?.runs ?? 0}/{bowlerStat?.wickets ?? 0}{' '}
          <AppText variant="caption" color="textMuted">({oversText(bowlerStat?.balls ?? 0)})</AppText>
        </AppText>
        <AppText variant="caption" color="textMuted" style={{ fontVariant: ['tabular-nums'] }}>
          Econ {economy(bowlerStat?.runs ?? 0, bowlerStat?.balls ?? 0)}
        </AppText>
      </View> : null}
    </View>
  </Card>
    <Sheet visible={detail !== null} onClose={() => setDetail(null)}
      title={detail ? name(detail.id) : ''}
      subtitle={detail?.kind === 'batting' ? 'Batting · current innings' : 'Bowling · current innings'}
      footer={<Button label="Back to scoring" onPress={() => setDetail(null)} />}>
      {batting ? <>
        <StatisticsTable borderColor={colors.border} rows={[
          ['Runs', batting.runs], ['Balls faced', batting.balls], ['Fours', batting.fours],
          ['Sixes', batting.sixes], ['Strike rate', strikeRate(batting.runs, batting.balls)],
        ]} />
        <WagonWheel shots={inn.balls.filter(ball => ball.batterId === detail?.id && ball.runs > 0)} />
      </> : null}
      {bowling ? <>
        <StatisticsTable borderColor={colors.border} rows={[
          ['Overs', oversText(bowling.balls)], ['Maidens', bowling.maidens],
          ['Runs conceded', bowling.runs], ['Wickets', bowling.wickets],
          ['Economy', economy(bowling.runs, bowling.balls)],
          ['Wides', bowling.wides], ['No balls', bowling.noBalls],
        ]} />
      </> : null}
    </Sheet>
  </>);
}
