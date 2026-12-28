import { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Check, Crown, ChevronRight, Pencil, Plus, Swords, Trash2, UserPlus } from 'lucide-react-native';
import { AppText, Badge, Button, Card, Chip, ConfirmSheet, EmptyState, Field, IconButton, Screen, ScreenHeader, SectionHeader, Segmented, Sheet, SwipePages } from '@/src/components/ui';
import { Avatar } from '@/src/components/cricket/Avatar';
import { PlayerRow } from '@/src/features/players/components/PlayerRow';
import { PlayerPhotoEditor } from '@/src/features/players/components/PlayerPhotoEditor';
import { TeamAppearancePicker } from '@/src/features/teams/components/TeamAppearancePicker';
import { HeadToHead } from '@/src/features/teams/components/HeadToHead';
import type { TeamBadge } from '@/src/types/teamBadge';
import { useStore, makeShort } from '@/src/store';
import { ROLES, Role } from '@/src/types';
import { useTheme } from '@/src/theme';

const TEAM_TABS = ['squad', 'head-to-head', 'meetings'] as const;

export default function TeamDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useTheme();
  const store = useStore();
  const team = store.teams.find((t) => t.id === id);
  const players = store.players.filter((p) => p.teamId === id)
    .sort((a, b) => Number(b.id === team?.captainId) - Number(a.id === team?.captainId));

  const [playerOpen, setPlayerOpen] = useState(false);
  const [teamTab, setTeamTab] = useState<(typeof TEAM_TABS)[number]>('squad');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pName, setPName] = useState('');
  const [pRole, setPRole] = useState<Role>('Batter');
  const [pPhoto, setPPhoto] = useState<string | undefined>();
  const [added, setAdded] = useState(0);
  const [pError, setPError] = useState('');

  const [teamOpen, setTeamOpen] = useState(false);
  const [tName, setTName] = useState('');
  const [tShort, setTShort] = useState('');
  const [tBadge, setTBadge] = useState<TeamBadge>('initials');
  const [tBadgePhotoUri, setTBadgePhotoUri] = useState<string>();
  const [confirmTeam, setConfirmTeam] = useState(false);
  const [confirmPlayer, setConfirmPlayer] = useState(false);
  const [captainOpen, setCaptainOpen] = useState(false);

  if (!team) {
    return (
      <Screen edges={['top', 'bottom']}>
        <ScreenHeader title="Team" back />
        <EmptyState icon={Swords} title="Team not found" text="This team may have been deleted." />
      </Screen>
    );
  }

  const openAdd = () => {
    setEditingId(null);
    setPName('');
    setPRole('Batter');
    setPPhoto(undefined);
    setAdded(0);
    setPError('');
    setPlayerOpen(true);
  };
  const openEdit = (pid: string) => {
    const p = store.players.find((x) => x.id === pid)!;
    setEditingId(pid);
    setPName(p.name);
    setPRole(p.role);
    setPPhoto(p.photoUri);
    setPError('');
    setPlayerOpen(true);
  };
  const savePlayer = () => {
    if (!pName.trim()) return;
    try {
      if (editingId) {
        store.updatePlayer(editingId, { name: pName.trim(), role: pRole, photoUri: pPhoto });
        setPlayerOpen(false);
      } else {
        store.addPlayer(team.id, pName, pRole, pPhoto);
        setAdded((n) => n + 1);
        setPName('');
        setPPhoto(undefined);
      }
      setPError('');
    } catch (error) {
      setPError(error instanceof Error ? error.message : 'Could not save this player.');
    }
  };
  const openTeamEdit = () => {
    setTName(team.name);
    setTShort(team.short);
    setTBadge(team.badge ?? 'initials');
    setTBadgePhotoUri(team.badgePhotoUri);
    setTeamOpen(true);
  };

  return (
    <Screen edges={['top', 'bottom']}>
      <ScreenHeader
        title={team.name}
        subtitle={`${players.length} player${players.length === 1 ? '' : 's'}`}
        back
        right={<IconButton icon={Pencil} label="Edit team" onPress={openTeamEdit} />}
      />

      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <Avatar name={team.short} color={team.color} size={64} badge={team.badge} photoUri={team.badgePhotoUri} />
        <View style={{ flex: 1, gap: 4 }}>
          <AppText variant="heading">{team.name}</AppText>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Badge label={team.short} tone="primary" />
            <Badge label={`${players.filter((p) => p.role === 'Bowler' || p.role === 'All-rounder').length} bowling options`} />
          </View>
        </View>
      </Card>

      {players.length > 0 ? (
        <Card onPress={() => setCaptainOpen(true)} style={{ marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Crown size={20} color={colors.primary} />
          <View style={{ flex: 1, gap: 3 }}>
            <AppText variant="label" color="textMuted">Team captain</AppText>
            <AppText variant="bodyStrong">{players.find((p) => p.id === team.captainId)?.name}</AppText>
          </View>
          <AppText variant="caption" color="primary">Change</AppText>
          <ChevronRight size={16} color={colors.primary} />
        </Card>
      ) : null}

      <View style={{ marginTop: 14, marginBottom: 6 }}>
        <Segmented
          options={[
            { label: 'Squad', value: 'squad' },
            { label: 'Record', value: 'head-to-head' },
            { label: 'Meetings', value: 'meetings' },
          ]}
          value={teamTab}
          onChange={setTeamTab}
          fontSize={12}
        />
      </View>

      <SwipePages values={TEAM_TABS} value={teamTab} onChange={setTeamTab} scrollPages={false}>
        {page => page === 'squad' ? <View>
        <SectionHeader title="Squad" action={<Button label="Add player" icon={UserPlus} size="sm" variant="soft" full={false} onPress={openAdd} />} />
        {players.length === 0 ? (
          <EmptyState icon={UserPlus} title="No players yet" text="Add at least two players so this team can take the field.">
            <Button label="Add players" icon={Plus} onPress={openAdd} />
          </EmptyState>
        ) : (
          <View style={{ gap: 8 }}>
            {players.map((p) => {
              const c = store.careers[p.id];
              return (
                <PlayerRow
                  key={p.id}
                  name={p.name}
                  photoUri={p.photoUri}
                  captain={p.id === team.captainId}
                  sub={p.role}
                  color={team.color}
                  onPress={() => router.push(`/player/${p.id}` as any)}
                  trailing={
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      {c && c.matches > 0 ? (
                        <AppText variant="caption" color="textMuted">
                          {c.runs} r · {c.wickets} w
                        </AppText>
                      ) : null}
                      <IconButton icon={Pencil} label={`Edit ${p.name}`} size={36} onPress={() => openEdit(p.id)} />
                    </View>
                  }
                />
              );
            })}
          </View>
        )}
        </View> : <HeadToHead key={`${team.id}-${page}`} team={team} section={page === 'meetings' ? 'meetings' : 'record'} />}
      </SwipePages>

      <View style={{ marginTop: 32, width: '100%', alignItems: 'flex-end' }}>
        <Button label="Delete team" variant="danger" icon={Trash2} size="sm" full={false} style={{ alignSelf: 'flex-end' }} onPress={() => setConfirmTeam(true)} />
      </View>

      <Sheet visible={captainOpen} onClose={() => setCaptainOpen(false)} title="Choose captain" subtitle="One captain leads each team.">
        {players.map((p) => (
          <PlayerRow key={p.id} name={p.name} sub={p.role} color={team.color} photoUri={p.photoUri}
            selected={p.id === team.captainId}
            trailing={p.id === team.captainId ? <Check size={20} color={colors.primary} /> : undefined}
            onPress={() => { store.updateTeam(team.id, { captainId: p.id }); setCaptainOpen(false); }} />
        ))}
      </Sheet>

      {/* Player sheet */}
      <Sheet
        visible={playerOpen}
        onClose={() => setPlayerOpen(false)}
        title={editingId ? 'Edit player' : 'Add player'}
        subtitle={!editingId && added ? `${added} added — keep going or tap Done` : undefined}
        footer={
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {editingId ? (
              <>
                <Button label="Remove player" variant="danger" onPress={() => setConfirmPlayer(true)} full={false} style={{ flex: 1 }} />
                <Button label="Save changes" disabled={!pName.trim()} onPress={savePlayer} full={false} style={{ flex: 1 }} />
              </>
            ) : (
              <>
                <Button label="Done" variant="secondary" onPress={() => setPlayerOpen(false)} full={false} style={{ flex: 1 }} />
                <Button label="Add player" disabled={!pName.trim()} onPress={savePlayer} full={false} style={{ flex: 1 }} />
              </>
            )}
          </View>
        }
      >
        <PlayerPhotoEditor key={editingId ?? `new-${added}`} name={pName} color={team.color} photoUri={pPhoto} onChange={setPPhoto} />
        <Field label="Player name" value={pName} onChangeText={(value) => { setPName(value); setPError(''); }} placeholder="e.g. Muhammad Ahmad" autoFocus returnKeyType="done" onSubmitEditing={savePlayer} />
        {pError ? <View accessibilityRole="alert"><AppText variant="caption" color="danger">{pError}</AppText></View> : null}
        <View style={{ gap: 8 }}>
          <AppText variant="label" color="textMuted">
            Role
          </AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {ROLES.map((r) => (
              <Chip key={r} label={r} selected={pRole === r} onPress={() => setPRole(r)} compact />
            ))}
          </View>
        </View>
      </Sheet>

      {/* Team sheet */}
      <Sheet
        visible={teamOpen}
        onClose={() => setTeamOpen(false)}
        title="Edit team"
        footer={
          <Button
            label="Save changes"
            disabled={!tName.trim()}
            onPress={() => {
              store.updateTeam(team.id, { name: tName.trim(), short: (tShort || makeShort(tName)).toUpperCase(), badge: tBadge, badgePhotoUri: tBadgePhotoUri });
              setTeamOpen(false);
            }}
          />
        }
      >
        <Field label="Team name" value={tName} onChangeText={setTName} />
        <Field label="Short code" value={tShort} onChangeText={(v) => setTShort(v.slice(0, 3).toUpperCase())} maxLength={3} autoCapitalize="characters" />
        <TeamAppearancePicker key={String(teamOpen)} badge={tBadge} onBadgeChange={setTBadge} color={team.color} name={tShort || makeShort(tName)} photoUri={tBadgePhotoUri} onPhotoChange={setTBadgePhotoUri} />
      </Sheet>

      <ConfirmSheet
        visible={confirmTeam}
        title={`Delete ${team.name}?`}
        message="The team and its players will be removed. Past matches keep their scorecards."
        onCancel={() => setConfirmTeam(false)}
        onConfirm={() => {
          setConfirmTeam(false);
          router.back();
          store.deleteTeam(team.id);
        }}
      />
      <ConfirmSheet
        visible={confirmPlayer}
        title="Remove player?"
        message="This player will be removed from the squad. Their past match records stay in history."
        confirmLabel="Remove"
        onCancel={() => setConfirmPlayer(false)}
        onConfirm={() => {
          if (editingId) store.deletePlayer(editingId);
          setConfirmPlayer(false);
          setPlayerOpen(false);
        }}
      />
    </Screen>
  );
}
