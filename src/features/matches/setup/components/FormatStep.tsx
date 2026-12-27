import { View } from 'react-native';

import { AppText, Card, Chip, Stepper } from '@/src/components/ui';

import type { useNewMatchController } from '../hooks/useNewMatchController';
import { FormatCards } from './FormatCards';

type Props = Pick<ReturnType<typeof useNewMatchController>, 'colors' | 'step' | 'format' | 'setFormat' | 'customOvers' | 'setCustomOvers' | 'testOversPerDay' | 'setTestOversPerDay' | 'testDays' | 'setTestDays' | 'customBowlerLimit' | 'setCustomBowlerLimit' | 'allowConsecutiveOvers' | 'setAllowConsecutiveOvers' | 'overs' | 'bowlerLimit' | 'formats'>;

export function FormatStep({ controller }: { controller: Props }) {
  const { colors, step, format, setFormat, customOvers, setCustomOvers, testOversPerDay, setTestOversPerDay, testDays, setTestDays, customBowlerLimit, setCustomBowlerLimit, allowConsecutiveOvers, setAllowConsecutiveOvers, overs, bowlerLimit, formats } = controller;
  return (step === 0 ? (
    <View style={{ gap: 12 }}>
      <FormatCards colors={colors} format={format} formats={formats} onSelect={setFormat} />
      {format === 'Custom' ? (
        <Card style={{ gap: 12, alignItems: 'center' }}>
          <AppText variant="label" color="textMuted">
            Overs per innings
          </AppText>
          <Stepper value={customOvers} onChange={setCustomOvers} min={1} max={50} repeatOnLongPress />
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {[5, 8, 10, 15, 30].map((o) => (
              <Chip key={o} label={`${o}`} selected={customOvers === o} onPress={() => setCustomOvers(o)} />
            ))}
          </View>
        </Card>
      ) : null}
      {format === 'Custom' ? (
        <Card style={{ gap: 12, alignItems: 'center' }}>
          <AppText variant="label" color="textMuted">Maximum overs per bowler</AppText>
          <Stepper value={bowlerLimit} onChange={setCustomBowlerLimit} min={1} max={overs} repeatOnLongPress />
          <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <Chip label="Automatic" selected={customBowlerLimit === null} onPress={() => setCustomBowlerLimit(null)} />
            <Chip label="No limit" selected={customBowlerLimit === overs} onPress={() => setCustomBowlerLimit(overs)} />
          </View>
          <AppText variant="caption" color="textMuted">Allow the same bowler to bowl consecutive overs?</AppText>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip label="No" selected={!allowConsecutiveOvers} onPress={() => setAllowConsecutiveOvers(false)} />
            <Chip label="Yes" selected={allowConsecutiveOvers} onPress={() => setAllowConsecutiveOvers(true)} />
          </View>
        </Card>
      ) : null}
      {format === 'Test' ? <Card style={{ gap: 12, alignItems: 'center' }}>
        <AppText variant="bodyStrong">Test match length</AppText>
        <AppText variant="label" color="textMuted">Overs per day</AppText>
        <Stepper value={testOversPerDay} onChange={setTestOversPerDay} min={30} max={120} repeatOnLongPress />
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[30, 60, 90, 120].map((o) => (
            <Chip key={o} label={`${o}`} selected={testOversPerDay === o} onPress={() => setTestOversPerDay(o)} />
          ))}
        </View>
        <AppText variant="label" color="textMuted">Days</AppText>
        <Stepper value={testDays} onChange={setTestDays} min={1} max={5} />
        <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[1, 2, 3, 4, 5].map((d) => (
            <Chip key={d} label={`${d}`} selected={testDays === d} onPress={() => setTestDays(d)} />
          ))}
        </View>
        <AppText variant="caption" color="textMuted" style={{ textAlign: 'center' }}>Each side plays two innings. Teams use 11 players, and a 200-run first-innings lead makes the follow-on available.</AppText>
      </Card> : null}
      {format !== 'Test' ? <AppText variant="caption" color="textMuted" style={{ textAlign: 'center', marginTop: 4 }}>
        Each bowler can bowl up to {bowlerLimit} over{bowlerLimit === 1 ? '' : 's'}.
      </AppText> : null}
    </View>
  ) : null);
}
