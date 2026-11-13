import { useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronRight, Plus, Swords, Users } from 'lucide-react-native';
import { AppText, Button, Card, EmptyState, Field, IconButton, Screen, ScreenHeader, Sheet } from '@/src/components/ui';
import { Avatar } from '@/src/components/cricket/Avatar';
import { TeamAppearancePicker } from '@/src/features/teams/components/TeamAppearancePicker';
import type { TeamBadge } from '@/src/types/teamBadge';
import { useStore, makeShort } from '@/src/store';
import { TEAM_COLORS, useTheme } from '@/src/theme';
import { teamRecord } from '@/src/engine/teamRecord';

export default function Teams() {
  const router = useRouter();
  const { colors } = useTheme();
  const store = useStore();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [short, setShort] = useState('');
  const color = TEAM_COLORS[store.teams.length % TEAM_COLORS.length];
  const [badge, setBadge] = useState<TeamBadge>('initials');
  const [badgePhotoUri, setBadgePhotoUri] = useState<string>();

  const submit = () => {
    if (!name.trim()) return;
    const t = store.addTeam(name, short || makeShort(name), color, badge, badgePhotoUri);
    setOpen(false);
    setName('');
    setShort('');
    setBadge('initials');
    setBadgePhotoUri(undefined);
    router.push(`/team/${t.id}` as any);
  };

  return (
    <Screen>
      <ScreenHeader
        title="Teams"
        subtitle={store.teams.length ? `${store.teams.length} team${store.teams.length === 1 ? '' : 's'} · ${store.players.length} players` : 'Build your squads'}
        right={<IconButton icon={Plus} label="New team" tone="primary" onPress={() => setOpen(true)} />}
      />
      {store.teams.length === 0 ? (
        <EmptyState icon={Users} title="No teams yet" text="Create a team, add your players, then pick two sides to start scoring.">
          <Button label="Create a team" icon={Plus} onPress={() => setOpen(true)} />
          <Button label="Load demo teams" variant="secondary" icon={Swords} onPress={() => store.seedDemo()} />
        </EmptyState>
      ) : (
        <View style={{ gap: 12 }}>
          {store.teams.map((t, i) => {
            const count = store.players.filter((p) => p.teamId === t.id).length;
            const record = teamRecord(t.id, store.matches);
            return (
              <Card key={t.id} index={i} onPress={() => router.push(`/team/${t.id}` as any)} style={{ gap: 14 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
                <Avatar name={t.short} color={t.color} size={52} badge={t.badge} photoUri={t.badgePhotoUri} />
                <View style={{ flex: 1 }}>
                  <AppText variant="heading" numberOfLines={1}>
                    {t.name}
                  </AppText>
                  <AppText variant="caption" color="textMuted">
                    {count} player{count === 1 ? '' : 's'}
                    {count < 2 ? ' · needs at least 2' : ''}
                  </AppText>
                </View>
                <ChevronRight size={20} color={colors.textFaint} />
                </View>
                <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: colors.border, paddingTop: 12 }}>
                  {[
                    { label: 'Matches', value: record.total },
                    { label: 'Wins', value: record.wins },
                    { label: 'Losses', value: record.losses },
                    { label: 'Draws', value: record.draws },
                    { label: 'Win %', value: `${Number(record.winPercentage.toFixed(1))}%` },
                  ].map(stat => <View key={stat.label} style={{ flex: 1, gap: 3, alignItems: 'center' }}
                    accessibilityLabel={stat.label === 'Win %' ? `${stat.value} win rate across ${record.completed} completed matches` : `${stat.label}: ${stat.value}`}>
                    <AppText variant="bodyStrong" style={{ fontSize: 13, textAlign: 'center', fontVariant: ['tabular-nums'] }}>{stat.value}</AppText>
                    <AppText variant="caption" color="textMuted" style={{ fontSize: 11, textAlign: 'center' }}>{stat.label}</AppText>
                  </View>)}
                </View>
              </Card>
            );
          })}
        </View>
      )}

      <Sheet
        visible={open}
        onClose={() => setOpen(false)}
        title="New team"
        footer={<Button label="Create team" disabled={!name.trim()} onPress={submit} />}
      >
        <Field label="Team name" value={name} onChangeText={setName} placeholder="e.g. Pakistan" autoFocus returnKeyType="done" />
        <Field
          label="Short code"
          value={short}
          onChangeText={(v) => setShort(v.slice(0, 3).toUpperCase())}
          placeholder={name ? makeShort(name) : 'PAK'}
          autoCapitalize="characters"
          maxLength={3}
        />
        <TeamAppearancePicker key={String(open)} color={color} badge={badge} onBadgeChange={setBadge} name={short || makeShort(name)} photoUri={badgePhotoUri} onPhotoChange={setBadgePhotoUri} />
      </Sheet>
    </Screen>
  );
}
