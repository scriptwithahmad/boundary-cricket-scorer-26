import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Check, Swords, Users, X } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { AppText, Button, Card, Chip, EmptyState, Field, IconButton, ProgressBar, Screen, Stepper, Tap } from '@/src/components/ui';
import { Avatar } from '@/src/components/cricket/Avatar';
import { useStore } from '@/src/store';
import { useTheme } from '@/src/theme';
import type { Format } from '@/src/types';
import { FormatCards, MATCH_FORMAT_OPTIONS } from '@/src/features/matches/setup/components/FormatCards';

export function TournamentSetup() {
  const store = useStore();
  const router = useRouter();
  const { colors } = useTheme();
  const [step, setStep] = useState(0);
  const [format, setFormat] = useState<Format>('T20');
  const [overs, setOvers] = useState(10);
  const [selected, setSelected] = useState<string[]>([]);
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const create = () => {
    try {
      const tournamentId = store.createTournament(
        name,
        selected,
        format,
        format === 'Test' ? 0 : format === 'T20' ? 20 : format === 'ODI' ? 50 : overs,
      );
      router.replace({ pathname: '/tournaments', params: { id: tournamentId } } as any);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not create tournament.');
    }
  };

  const title = ['Choose a format', 'Pick the teams', 'Name your tournament'][step];
  const canContinue = step === 0 || (step === 1 && selected.length >= 2);
  const continueLabel = step === 2 ? 'Create tournament' : 'Continue';
  const continueDisabled = step === 2 ? !name.trim() : !canContinue;

  return (
    <Screen
      edges={['top', 'bottom']}
      footer={
        <View style={{ flexDirection: 'row', gap: 12 }}>
          {step > 0 ? (
            <Button label="Back" variant="secondary" full={false} style={{ flex: 1 }} onPress={() => setStep(step - 1)} />
          ) : null}
          <Button
            label={continueLabel}
            disabled={continueDisabled}
            style={{ flex: 2 }}
            full={false}
            onPress={step === 2 ? create : () => setStep(step + 1)}
          />
        </View>
      }
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 12, paddingBottom: 8 }}>
        <View style={{ flex: 1 }}>
          <AppText variant="label" color="primary">Step {step + 1} of 3</AppText>
          <AppText variant="title">{title}</AppText>
        </View>
        <IconButton icon={X} label="Close" onPress={() => router.back()} />
      </View>
      <View style={{ marginBottom: 20 }}>
        <ProgressBar value={(step + 1) / 3} />
      </View>

      <Animated.View key={step} entering={FadeInDown.duration(300)}>
        {step === 0 ? (
          <View style={{ gap: 12 }}>
            <FormatCards colors={colors} format={format} formats={MATCH_FORMAT_OPTIONS} onSelect={setFormat} />
            {format === 'Custom' ? (
              <Card style={{ gap: 12, alignItems: 'center' }}>
                <AppText variant="label" color="textMuted">Overs per innings</AppText>
                <Stepper value={overs} onChange={setOvers} min={1} max={50} repeatOnLongPress />
                <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
                  {[5, 8, 10, 15, 30].map((value) => (
                    <Chip key={value} label={`${value}`} selected={overs === value} onPress={() => setOvers(value)} />
                  ))}
                </View>
              </Card>
            ) : null}
          </View>
        ) : null}

        {step === 1 ? (
          store.teams.length < 2 ? (
            <EmptyState icon={Users} title="You need two teams" text="Create teams in the Teams tab, or load two ready-made demo teams to try things out.">
              <Button label="Load demo teams" icon={Swords} onPress={() => store.seedDemo()} />
              <Button label="Go to Teams" variant="secondary" onPress={() => router.push('/teams' as any)} />
            </EmptyState>
          ) : (
            <View style={{ gap: 12 }}>
              <AppText variant="bodyStrong">Select teams · {selected.length} selected</AppText>
              <AppText variant="caption" color="textMuted">Each team plays every other team once.</AppText>
              {store.teams.map((team) => {
                const selectedTeam = selected.includes(team.id);
                const playerCount = store.players.filter((player) => player.teamId === team.id).length;
                return (
                  <Tap
                    key={team.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selectedTeam }}
                    onPress={() => setSelected((ids) => selectedTeam ? ids.filter((id) => id !== team.id) : [...ids, team.id])}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 12,
                      padding: 12,
                      borderRadius: 18,
                      borderWidth: 1.5,
                      borderColor: selectedTeam ? colors.primary : colors.border,
                      backgroundColor: selectedTeam ? colors.primarySoft : colors.surface,
                    }}
                  >
                    <Avatar name={team.short} color={team.color} size={42} badge={team.badge} />
                    <View style={{ flex: 1 }}>
                      <AppText variant="bodyStrong">{team.name}</AppText>
                      <AppText variant="caption" color="textMuted">{playerCount} player{playerCount === 1 ? '' : 's'}</AppText>
                    </View>
                    {selectedTeam ? (
                      <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                        <Check size={16} color={colors.onPrimary} strokeWidth={3} />
                      </View>
                    ) : null}
                  </Tap>
                );
              })}
              {selected.length === 1 ? (
                <AppText variant="caption" color="danger">Select at least one more team.</AppText>
              ) : null}
            </View>
          )
        ) : null}

        {step === 2 ? (
          <View style={{ gap: 16 }}>
            <Field label="Tournament name" placeholder="Weekend Cricket Cup" value={name} onChangeText={setName} maxLength={80} />
            <Card style={{ gap: 8 }}>
              <AppText variant="bodyStrong">{format} tournament</AppText>
              <AppText color="textMuted">
                {format === 'Test' ? 'Test matches · 4 innings per match' : `${format === 'T20' ? 20 : format === 'ODI' ? 50 : overs} overs per innings`}
              </AppText>
              <AppText color="textMuted">{selected.length} teams · round-robin fixtures</AppText>
            </Card>
            {error ? <AppText color="danger">{error}</AppText> : null}
          </View>
        ) : null}
      </Animated.View>
    </Screen>
  );
}
