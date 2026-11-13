import { removeTournament, roundRobinFixtures } from '../engine/tournaments';
import { reviseMatch, type MatchRevisionInput } from '../engine/cricket';
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { assignCaptains } from './captains';
import { defaultPreferences, normalizePreferences, type AppPreferences } from './preferences';
import type { AppData, Match, NewMatchConfig, Player, Role, Team, Tournament } from '../types';
import { applyBall, BallInput, careerStats, Career, createMatch as buildMatch, endInnings, setCrease, setPlayerOfMatch as choosePlayerOfMatch, startNextInnings, swapStrike, uid, undoBall } from '../engine/cricket';
import { darkColors } from '../theme';

const KEY = 'boundary:data:v1';
const PREFERENCES_KEY = 'boundary:preferences:v1';

interface StoreApi extends AppData, AppPreferences {
  reviseMatch: (matchId: string, input: MatchRevisionInput) => void;
  deleteTournament: (id: string) => void;
  addTournamentTeam: (tournamentId: string, teamId: string) => void;
  createTournament: (name: string, teamIds: string[], format: Tournament['format'], overs: number) => string;
  setMatchPreferences: (patch: Partial<AppPreferences>) => void;
  careers: Record<string, Career>;
  keepScreenAwake: boolean;
  hapticVibration: boolean;
  playSound: boolean;
  setKeepScreenAwake: (enabled: boolean) => void;
  setHapticVibration: (enabled: boolean) => void;
  setPlaySound: (enabled: boolean) => void;
  addTeam: (
    name: string,
    short: string,
    color: string,
    badge?: Team['badge'],
    badgePhotoUri?: string,
  ) => Team;
  updateTeam: (
    id: string,
    patch: Partial<Pick<Team, 'name' | 'short' | 'color' | 'badge' | 'badgePhotoUri' | 'captainId'>>,
  ) => void;
  deleteTeam: (id: string) => void;
  addPlayer: (
    teamId: string,
    name: string,
    role: Role,
    photoUri?: string,
  ) => void;
  updatePlayer: (
    id: string,
    patch: Partial<Pick<Player, 'name' | 'role' | 'photoUri'>>,
  ) => void;
  deletePlayer: (id: string) => void;
  seedDemo: () => void;
  createMatch: (cfg: NewMatchConfig) => string;
  setCrease: (
    matchId: string,
    patch: {
      striker?: string | null;
      nonStriker?: string | null;
      bowler?: string | null;
    },
  ) => void;
  score: (matchId: string, input: BallInput) => void;
  undo: (matchId: string) => void;
  swapStrike: (matchId: string) => void;
  nextInnings: (matchId: string) => void;
  endInnings: (matchId: string) => void;
  setPlayerOfMatch: (matchId: string, playerId: string) => void;
  deleteMatch: (matchId: string) => void;
  replaceData: (data: AppData) => void;
  resetAll: () => void;
}

const Ctx = createContext<StoreApi | null>(null);
const empty: AppData = { teams: [], players: [], matches: [], tournaments: [] };

export const makeShort = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return '';
  if (words.length === 1) return words[0].slice(0, 3).toUpperCase();
  return words
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
    .toUpperCase();
};

const DEMO: {
  name: string;
  short: string;
  color: string;
  players: [string, Role][];
}[] = [
  {
    name: 'Pakistan',
    short: 'PAK',
    color: '#006629',
    players: [
      ['Sahibzada Farhan', 'Batter'],
      ['Saim Ayub', 'All-rounder'],
      ['Babar Azam', 'Batter'],
      ['Salman Ali Agha', 'All-rounder'],
      ['Mohammad Rizwan', 'Keeper'],
      ['Shadab Khan', 'All-rounder'],
      ['Mohammad Nawaz', 'All-rounder'],
      ['Shaheen Shah Afridi', 'Bowler'],
      ['Naseem Shah', 'Bowler'],
      ['Haris Rauf', 'Bowler'],
      ['Abrar Ahmed', 'Bowler'],
    ],
  },
  {
    name: 'Harbour Hawks',
    short: 'HAW',
    color: '#34C77B',
    players: [
      ['Arjun Rao', 'Batter'],
      ['Liam Fletcher', 'Batter'],
      ['Vikram Shah', 'Keeper'],
      ['Noah Bennett', 'All-rounder'],
      ['Dev Malhotra', 'All-rounder'],
      ['Sam Whitaker', 'Batter'],
      ['Imran Qureshi', 'Bowler'],
      ['Kabir Nair', 'Bowler'],
      ['Tom Hargreave', 'Bowler'],
      ['Rohan Iyer', 'Bowler'],
      ['Jack Mercer', 'Bowler'],
    ],
  },
];

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [data, setRawData] = useState<AppData>(empty);
  const setData: React.Dispatch<React.SetStateAction<AppData>> = (update) =>
    setRawData((current) => assignCaptains(typeof update === 'function' ? update(current) : update));
  const [ready, setReady] = useState(false);
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [preferencesReady, setPreferencesReady] = useState(false);
  const ref = useRef(data);
  ref.current = data;

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        try {
          const p = JSON.parse(raw);
          setData({
            teams: p.teams ?? [],
            players: p.players ?? [],
            matches: p.matches ?? [],
            tournaments: p.tournaments ?? [],
          });
        } catch {}
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    AsyncStorage.getItem(PREFERENCES_KEY)
      .then((raw) => {
        if (!raw) return;
        try {
          const parsed: unknown = JSON.parse(raw);
          if (typeof parsed !== 'object' || parsed === null) return;
          setPreferences(normalizePreferences(parsed));
        } catch {}
      })
      .catch(() => {})
      .finally(() => setPreferencesReady(true));
  }, []);

  useEffect(() => {
    if (!preferencesReady) return;
    AsyncStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences)).catch(
      () => {},
    );
  }, [preferences, preferencesReady]);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => {
      AsyncStorage.setItem(KEY, JSON.stringify(data)).catch(() => {});
    }, 250);
    return () => clearTimeout(t);
  }, [data, ready]);

  const careers = useMemo(() => careerStats(data.matches), [data.matches]);

  const api = useMemo<StoreApi>(() => {
    const mutate = (id: string, fn: (m: Match) => Match) =>
      setData((d) => ({
        ...d,
        matches: d.matches.map((m) => (m.id === id ? fn(m) : m)),
      }));
    return {
      ...data,
      reviseMatch: (id, input) => {
        const match = ref.current.matches.find(m => m.id === id);
        if (!match) throw new Error('Match not found.');
        // Validate synchronously so the form can display a useful error.
        reviseMatch(match, input);
        mutate(id, m => reviseMatch(m, input));
      },
      deleteTournament: (id) => setData(d => removeTournament(d, id)),
      addTournamentTeam: (tournamentId, teamId) => {
        const tournament = ref.current.tournaments?.find(t => t.id === tournamentId);
        if (!tournament || !ref.current.teams.some(team => team.id === teamId) || tournament.teamIds.includes(teamId)) return;
        const fixtures = tournament.teamIds.map(existingTeamId => ({ id: uid(), teamAId: existingTeamId, teamBId: teamId }));
        setData(d => ({
          ...d,
          tournaments: (d.tournaments ?? []).map(t => t.id === tournamentId
            ? { ...t, teamIds: [...t.teamIds, teamId], fixtures: [...t.fixtures, ...fixtures] }
            : t),
        }));
      },
      createTournament: (name, teamIds, format, overs) => {
        const ids = [...new Set(teamIds)].filter(id => ref.current.teams.some(t => t.id === id));
        if (!name.trim() || ids.length < 2 || !Number.isInteger(overs) || overs < 1 || overs > 50) throw new Error('Enter a name, at least two teams, and 1-50 overs.');
        const id = uid();
        const fixtures = roundRobinFixtures(ids, uid);
        setData(d => ({ ...d, tournaments: [...(d.tournaments ?? []), { id, name: name.trim(), teamIds: ids, format, overs, createdAt: Date.now(), fixtures }] }));
        return id;
      },
      careers,
      ...preferences,
      setMatchPreferences: (patch) => setPreferences((current) => normalizePreferences({ ...current, ...patch })),
      setKeepScreenAwake: (enabled) =>
        setPreferences((current) => ({ ...current, keepScreenAwake: enabled })),
      setHapticVibration: (enabled) =>
        setPreferences((current) => ({ ...current, hapticVibration: enabled })),
      setPlaySound: (enabled) =>
        setPreferences((current) => ({ ...current, playSound: enabled })),
      addTeam: (name, short, color, badge, badgePhotoUri) => {
        const team: Team = {
          id: uid(),
          name: name.trim(),
          short: short.trim().toUpperCase() || makeShort(name),
          color,
          badge,
          badgePhotoUri,
          createdAt: Date.now(),
        };
        setData((d) => ({ ...d, teams: [...d.teams, team] }));
        return team;
      },
      updateTeam: (id, patch) =>
        setData((d) => ({
          ...d,
          teams: d.teams.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),
      deleteTeam: (id) =>
        setData((d) => ({
          ...d,
          teams: d.teams.filter((t) => t.id !== id),
          players: d.players.filter((p) => p.teamId !== id),
        })),
      addPlayer: (teamId, name, role, photoUri) =>
        setData((d) => ({
          ...d,
          players: [
            ...d.players,
            { id: uid(), teamId, name: name.trim(), role, photoUri },
          ],
        })),
      updatePlayer: (id, patch) =>
        setData((d) => ({
          ...d,
          players: d.players.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),
      deletePlayer: (id) =>
        setData((d) => ({
          ...d,
          players: d.players.filter((p) => p.id !== id),
        })),
      seedDemo: () =>
        setData((d) => {
          const teams = [...d.teams];
          const players = [...d.players];
          DEMO.forEach((t) => {
            const id = uid();
            teams.push({
              id,
              name: t.name,
              short: t.short,
              color: t.color,
              createdAt: Date.now(),
            });
            t.players.forEach(([name, role]) =>
              players.push({ id: uid(), teamId: id, name, role }),
            );
          });
          return { ...d, teams, players };
        }),
      createMatch: (cfg) => {
        let newFixture: Tournament['fixtures'][number] | undefined;
        if (cfg.tournamentId) {
          const tournament = ref.current.tournaments?.find(t => t.id === cfg.tournamentId);
          if (!tournament || !tournament.teamIds.includes(cfg.teamAId) || !tournament.teamIds.includes(cfg.teamBId) || cfg.teamAId === cfg.teamBId) throw new Error('Choose two teams in this tournament.');
          const fixture = cfg.fixtureId
            ? tournament.fixtures.find(f => f.id === cfg.fixtureId && f.teamAId === cfg.teamAId && f.teamBId === cfg.teamBId)
            : tournament.fixtures.find(f =>
              ((f.teamAId === cfg.teamAId && f.teamBId === cfg.teamBId) || (f.teamAId === cfg.teamBId && f.teamBId === cfg.teamAId)) &&
              !ref.current.matches.some(m => m.tournamentId === tournament.id && m.fixtureId === f.id));
          if (cfg.fixtureId && !fixture) throw new Error('Invalid tournament fixture.');
          if (fixture) {
            const existing = ref.current.matches.find(m => m.tournamentId === tournament.id && m.fixtureId === fixture.id);
            if (existing) return existing.id;
            cfg = { ...cfg, fixtureId: fixture.id };
          } else {
            newFixture = { id: uid(), teamAId: cfg.teamAId, teamBId: cfg.teamBId };
            cfg = { ...cfg, fixtureId: newFixture.id };
          }
        }
        const m = buildMatch(cfg, ref.current.teams, ref.current.players);
        setData((d) => ({
          ...d,
          matches: [m, ...d.matches],
          tournaments: newFixture
            ? (d.tournaments ?? []).map(t => t.id === cfg.tournamentId ? { ...t, fixtures: [...t.fixtures, newFixture!] } : t)
            : d.tournaments,
        }));
        return m.id;
      },
      setCrease: (id, patch) => mutate(id, (m) => setCrease(m, patch)),
      score: (id, input) => mutate(id, (m) => applyBall(m, input)),
      undo: (id) => mutate(id, undoBall),
      swapStrike: (id) => mutate(id, swapStrike),
      nextInnings: (id) => mutate(id, startNextInnings),
      endInnings: (id) => mutate(id, endInnings),
      setPlayerOfMatch: (id, playerId) =>
        mutate(id, (m) => choosePlayerOfMatch(m, playerId)),
      deleteMatch: (id) =>
        setData((d) => ({
          ...d,
          matches: d.matches.filter((m) => m.id !== id),
        })),
      replaceData: (replacement) => setData(replacement),
      resetAll: () => setData(empty),
    };
  }, [data, careers, preferences]);

  if (!ready || !preferencesReady)
    return <View style={{ flex: 1, backgroundColor: darkColors.bg }} />;
  return <Ctx.Provider value={api}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}
