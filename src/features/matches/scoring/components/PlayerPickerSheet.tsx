import { useState } from 'react';
import { Plus } from 'lucide-react-native';
import { View } from 'react-native';
import { AppText, Button, Field, Segmented, Sheet } from '@/src/components/ui';
import { PlayerRow } from '@/src/features/players/components/PlayerRow';
import { oversText } from '@/src/engine/cricket';
import { ROLES, type Role } from '@/src/types';
import type { useScoringController } from '../hooks/useScoringController';

type Props = Pick<NonNullable<ReturnType<typeof useScoringController>>, 'store' | 'inn' | 'pickerOpen' | 'pickerTarget' | 'm' | 'batTeam' | 'bowlTeam' | 'name' | 'limit' | 'bowlerOvers' | 'pickerBatters' | 'pickerBowlers' | 'openRare' | 'closePlayerPicker' | 'selectPlayer'>;

export function PlayerPickerSheet({ controller }: { controller: Props }) {
  const { store, inn, pickerOpen, pickerTarget, m, batTeam, bowlTeam, name, limit, bowlerOvers, pickerBatters, pickerBowlers, openRare, closePlayerPicker, selectPlayer } = controller;
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');
  const [error, setError] = useState('');
  const [role, setRole] = useState<Role>(pickerTarget === 'bowler' ? 'Bowler' : 'Batter');
  const team = pickerTarget === 'bowler' ? bowlTeam : batTeam;
  const addPlayer = () => {
    if (!newName.trim() || !pickerTarget) return;
    const teamId = pickerTarget === 'bowler' ? inn.bowlingTeamId : inn.battingTeamId;
    try {
      const id = store.addPlayerToMatch(m.id, teamId, newName, role);
      setNewName('');
      setError('');
      setAdding(false);
      selectPlayer(id);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not add this player.');
    }
  };
  return (<Sheet
    visible={pickerOpen && pickerTarget !== null}
    onClose={closePlayerPicker}
    title={pickerTarget === 'bowler' ? 'Select bowler' : pickerTarget === 'striker' ? 'Select striker' : 'Select non-striker'}
    subtitle={
      pickerTarget === 'bowler'
        ? `${bowlTeam.name} · ${m.format === 'Test' ? 'no over limit' : `max ${limit} over${limit === 1 ? '' : 's'} each${inn.lastOverBowler && !m.allowConsecutiveOvers ? ' · last over’s bowler is resting' : ''}`}`
        : `${batTeam.name} · next in`
    }
    footer={pickerTarget !== 'bowler' && inn.balls.some((ball) => ball.wicket || ball.noDelivery) ? <Button label="Record a timed out dismissal" variant="secondary" onPress={openRare} /> : undefined}
  >
    <View style={{ gap: 8 }}>
      {adding ? (
        <View style={{ gap: 12, paddingBottom: 8 }}>
          <Field label={`New player for ${team.name}`} value={newName} onChangeText={(value) => { setNewName(value); setError(''); }} placeholder="Player name" autoFocus returnKeyType="done" onSubmitEditing={addPlayer} />
          {error ? <View accessibilityRole="alert"><AppText variant="caption" color="danger">{error}</AppText></View> : null}
          <Segmented options={ROLES.map((item) => ({ label: item, value: item }))} value={role} onChange={setRole} fontSize={11} />
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Button label="Cancel" variant="secondary" onPress={() => setAdding(false)} />
            <Button label="Add and select" icon={Plus} disabled={!newName.trim()} onPress={addPlayer} />
          </View>
        </View>
      ) : <Button label={`Add player to ${team.name}`} icon={Plus} variant="secondary" size="sm" onPress={() => { setRole(pickerTarget === 'bowler' ? 'Bowler' : 'Batter'); setError(''); setAdding(true); }} />}
      {pickerTarget === 'bowler' ? (
        pickerBowlers.length ? pickerBowlers.map((pid) => {
          const s = bowlerOvers(pid);
          const rested = m.format !== 'Test' && !m.allowConsecutiveOvers && pid === inn.lastOverBowler;
          const maxed = (s?.balls ?? 0) >= limit * 6;
          return (
            <PlayerRow
              key={pid}
              name={name(pid)}
              photoUri={store.players.find(p => p.id === pid)?.photoUri ?? m.players[pid]?.photoUri}
              sub={m.players[pid]?.role}
              color={bowlTeam.color}
              disabled={rested || maxed}
              onPress={() => selectPlayer(pid)}
              trailing={
                <AppText variant="caption" color="textMuted" style={{ fontVariant: ['tabular-nums'] }}>
                  {rested ? 'Rested' : maxed ? 'Quota done' : s ? `${oversText(s.balls)}-${s.maidens}-${s.runs}-${s.wickets}` : 'Fresh'}
                </AppText>
              }
            />
          );
        }) : <AppText variant="caption" color="textMuted">No other eligible bowlers are available.</AppText>
      ) : pickerBatters.length ? (
        pickerBatters.map((pid) => (
          <PlayerRow
            key={pid}
            name={name(pid)}
            photoUri={store.players.find(p => p.id === pid)?.photoUri ?? m.players[pid]?.photoUri}
            sub={m.players[pid]?.role}
            color={batTeam.color}
            onPress={() => selectPlayer(pid)}
          />
        ))
      ) : (
        <AppText variant="caption" color="textMuted">No other eligible batters are available.</AppText>
      )}
    </View>
  </Sheet>);
}
