import type { AppData, Tournament } from '../types';

export function removeTournament(data: AppData, tournamentId: string): AppData {
  return {
    ...data,
    tournaments: (data.tournaments ?? []).filter(t => t.id !== tournamentId),
    matches: data.matches.map(match => {
      if (match.tournamentId !== tournamentId) return match;
      const { tournamentId: removedTournament, fixtureId: removedFixture, ...savedMatch } = match;
      return savedMatch;
    }),
  };
}

export function roundRobinFixtures(teamIds: string[], makeId: () => string): Tournament['fixtures'] {
  const ids = [...new Set(teamIds)];
  return ids.flatMap((teamAId, i) => ids.slice(i + 1).map(teamBId => ({ id: makeId(), teamAId, teamBId })));
}
