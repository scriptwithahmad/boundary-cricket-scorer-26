import { useState } from 'react';
import { View } from 'react-native';
import { AppText, Button, Card, Chip, Field, Segmented } from '@/src/components/ui';
import { bowlerOverLimit, currentInnings, inningsOvers, oversText, reviseMatch, totals } from '@/src/engine/cricket';
import { useStore } from '@/src/store';
import type { Match } from '@/src/types';
import { useTheme } from '@/src/theme';

export function MatchRevisionForm({ match, dls, onSaved, onEditOvers }: { match: Match; dls: boolean; onSaved: () => void; onEditOvers: () => void }) {
  const store = useStore();
  const { colors } = useTheme();
  const inn = currentInnings(match);
  const score = totals(inn);
  const [overs, setOvers] = useState(String(inningsOvers(match)));
  const [value, setValue] = useState(inn.targetMethod === 'DLS' ? String(inn.target) : '');
  const [scenario, setScenario] = useState('resume');
  const [reason, setReason] = useState(dls ? 'Rain interruption' : '');
  const [error, setError] = useState('');
  const stopped = dls && scenario === 'stop';
  const needsDls = dls || inn.targetMethod === 'DLS';
  if (dls && match.innings.length < 2) return <View style={{ gap: 12 }}>
    <AppText variant="bodyStrong">DLS targets apply to the chasing team.</AppText>
    <AppText variant="body" color="textMuted">If the first innings is interrupted, reduce the overs here. After starting the second innings, open DLS method and enter the official target before recording any chase deliveries.</AppText>
    <Button label="Edit overs" onPress={onEditOvers} />
  </View>;

  const input = {
    overs: stopped ? inningsOvers(match) : Number(overs), reason,
    ...(needsDls ? { target: value.trim() ? Number(value) + (stopped ? 1 : 0) : NaN, stopped } : {}),
  };
  let preview: Match | undefined;
  try { preview = reviseMatch(match, input); } catch {}
  const save = () => {
    try {
      store.reviseMatch(match.id, input);
      onSaved();
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not revise this match.'); }
  };
  return <View style={{ gap: 14 }}>
    <AppText variant="bodyStrong">{match.teams[inn.battingTeamId]?.name}: {score.runs}/{score.wickets} at {oversText(score.legal)} overs</AppText>
    {dls ? <>
      <Segmented value={scenario} onChange={next => { setScenario(next); setValue(''); setError(''); }} options={[{ label: 'Play resumes', value: 'resume' }, { label: 'Play ends', value: 'stop' }]} />
      <AppText variant="caption" color="textMuted">{stopped
        ? 'Enter the official DLS par score at this interruption. The score above par wins; a score equal to par is a tie. Apply only when the officials confirm a result is permitted.'
        : 'Enter the official revised target to win from the match officials or DLS calculator. This app applies that figure; it does not calculate an official DLS target.'}</AppText>
    </> : <AppText variant="caption" color="textMuted">{match.innings.length === 1 ? 'Sets the total overs for this innings and the upcoming chase.' : 'Changes only the chase overs. Use DLS method if the target also needs adjustment.'} Recorded deliveries are preserved.</AppText>}
    {!stopped ? <Field label={match.innings.length === 1 ? 'Total overs per side (1–50)' : 'Total chase overs (1–50)'} value={overs} onChangeText={setOvers} keyboardType="number-pad" placeholder="e.g. 8" /> : null}
    {!stopped ? <AppText variant="caption" color="textMuted">Enter the total allocation, including overs already bowled. Minimum now: {Math.max(1, Math.ceil(score.legal / 6))} overs.</AppText> : null}
    {needsDls ? <Field label={stopped ? 'Official DLS par score (for a tie)' : 'Official DLS target (runs to win)'} value={value} onChangeText={setValue} keyboardType="number-pad" placeholder={stopped ? 'e.g. 75' : 'e.g. 101'} /> : null}
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {['Rain interruption', 'Bad light', 'Delay'].map(text => <Chip key={text} label={text} selected={reason === text} onPress={() => setReason(text)} />)}
    </View>
    <Field label="Reason for change" value={reason} onChangeText={setReason} placeholder="Enter a reason" />
    {preview ? <Card style={{ gap: 6, backgroundColor: colors.primarySoft, borderWidth: 1, borderColor: colors.primary, shadowOpacity: 0, elevation: 0 }}>
      <AppText variant="label" color="primary">After applying</AppText>
      <AppText variant="bodyStrong">{preview.status === 'completed' ? preview.result?.text : `${input.overs} overs${input.target ? ` · DLS target ${input.target}` : ''}`}</AppText>
      {preview.status === 'live' && currentInnings(preview).status === 'done' ? <AppText variant="caption" color="textMuted">This ends the first innings.</AppText> : null}
      {!stopped ? <AppText variant="caption" color="textMuted">{Math.max(0, input.overs * 6 - score.legal)} legal balls remaining</AppText> : null}
      {!stopped ? <AppText variant="caption" color="textMuted">Bowler limit: {bowlerOverLimit(preview)} overs per bowler. Overs already bowled remain recorded.</AppText> : null}
    </Card> : null}
    {error ? <AppText variant="caption" color="danger">{error}</AppText> : null}
    <Button label={stopped ? 'Apply DLS result and end match' : needsDls ? 'Apply DLS target and overs' : 'Apply overs change'} onPress={save} />
  </View>;
}
