import type { Match } from '../types';

export function headToHead(teamId: string, opponentId: string, matches: Match[]) {
  const meetings = teamId === opponentId ? [] : matches.filter(match =>
    (match.teamAId === teamId && match.teamBId === opponentId) ||
    (match.teamBId === teamId && match.teamAId === opponentId)
  ).sort((a, b) => b.createdAt - a.createdAt);
  return { ...teamRecord(teamId, meetings), meetings };
}

export function teamRecord(teamId: string, matches: Match[]) {
  let total = 0;
  let completed = 0;
  let wins = 0;
  let losses = 0;
  let draws = 0;
  for (const match of matches) {
    if (match.teamAId !== teamId && match.teamBId !== teamId) continue;
    total++;
    if (match.status !== 'completed') continue;
    completed++;
    const winner = match.result?.winnerId;
    if (winner === teamId) wins++;
    else if (winner === match.teamAId || winner === match.teamBId) losses++;
    else if (winner === null) draws++;
  }
  return { total, completed, wins, losses, draws, winPercentage: completed ? wins / completed * 100 : 0 };
}
