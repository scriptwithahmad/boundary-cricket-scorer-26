import type { Match } from '../types';
import { battingCard, bowlingCard, dismissalText, economy, fallOfWickets, inningsOvers, matchAwards, oversText, strikeRate, totals } from './cricket';

const escape = (value: unknown) => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!));

export type ScorecardBlock =
  | { kind: 'heading'; text: string; level: 1 | 2 | 3 }
  | { kind: 'paragraph'; text: string }
  | { kind: 'table'; headers: string[]; rows: (string | number)[][] };

export const SCORECARD_REPORT_THEME = {
  pageBackground: '#ffffff',
  text: '#172b30',
  heading: '#075e59',
  tableHeader: '#075e59',
  tableHeaderText: '#ffffff',
  tableBorder: '#dce5e5',
  pdf: {
    heading: [7, 94, 89],
    text: [23, 43, 48],
    tableHeaderText: [255, 255, 255],
  },
} as const;

export function scorecardFilename(match: Match, format: 'html' | 'pdf' = 'html') {
  const slug = (text: string) => text.replace(/[^a-z0-9_-]/gi, '-').slice(0, 45) || 'team';
  return `${slug(match.teams[match.teamAId].short)}-vs-${slug(match.teams[match.teamBId].short)}-${slug(match.id)}-scorecard.${format}`;
}

// Both formats use the same content so their scorecards stay consistent.
export function scorecardBlocks(match: Match): ScorecardBlock[] {
  const player = (id?: string | null) => id ? match.players[id]?.name ?? 'Player' : 'Not available';
  const team = (id: string) => match.teams[id]?.name ?? 'Team';
  const blocks: ScorecardBlock[] = [];
  const heading = (text: string, level: 1 | 2 | 3) => blocks.push({ kind: 'heading', text, level });
  const paragraph = (text: string) => blocks.push({ kind: 'paragraph', text });
  const table = (headers: string[], rows: (string | number)[][]) => blocks.push({ kind: 'table', headers, rows });
  heading(`${team(match.teamAId)} v ${team(match.teamBId)}`, 1);
  paragraph(`${new Date(match.createdAt).toLocaleString()} · ${match.format} · ${match.format === 'Test' ? 'Unlimited overs per innings' : `Originally ${match.overs} overs per side`}`);
  heading(match.status === 'live' ? 'Match in progress' : match.result?.text ?? 'Match completed', 2);
  paragraph(`${team(match.tossWinnerId)} won the toss and chose to ${match.tossDecision}.`);
  heading('Squads', 3);
  table(['Team', 'Players'], [match.teamAId, match.teamBId].map(id => [team(id), (match.squads[id] ?? []).map(player).join(', ')]));
  if (match.status === 'completed') {
    const awards = matchAwards(match);
    heading('Match awards', 3);
    paragraph(`Player of the Match: ${player(match.result?.playerOfMatchId ?? awards.playerOfMatchId)}`);
    table(['Team', 'Award', 'Player', 'Figures'], [match.teamAId, match.teamBId].flatMap(id => {
      const a = awards.teams[id];
      return [[team(id), 'Best Batsman', player(a.batsmanId), a.batsmanId ? `${a.batsmanRuns} runs` : '—'],
        [team(id), 'Best Bowler', player(a.bowlerId), a.bowlerId ? `${a.bowlerWickets} wickets, ${a.bowlerRuns} runs` : '—'],
        [team(id), 'Best Fielder', player(a.fielderId), a.fielderId ? `${a.fieldingDismissals} dismissals` : '—']];
    }));
  }
  match.innings.forEach((inn, index) => {
    const total = totals(inn);
    const bat = battingCard(inn);
    const yetToBat = (match.squads[inn.battingTeamId] ?? []).filter(id => !bat.some(b => b.id === id));
    heading(`Innings ${index + 1}: ${team(inn.battingTeamId)} — ${total.runs}/${total.wickets} (${oversText(total.legal)} overs)`, 2);
    paragraph(`${inn.status === 'live' ? 'In progress' : inn.endReason ?? 'Innings complete'} · ${match.format === 'Test' ? 'Unlimited overs' : `Allocation: ${inningsOvers(match, inn)} overs`}${inn.target ? ` · ${inn.targetMethod === 'DLS' ? 'DLS target' : 'Target'}: ${inn.target}` : ''}${inn.dlsStopped ? ` · DLS par: ${inn.target! - 1}` : ''} · Run rate: ${economy(total.runs, total.legal)}`);
    const revisions = (match.revisions ?? []).filter(r => r.inningsIndex === index);
    if (revisions.length) {
      heading('Match revisions', 3);
      table(['At score', 'Overs played', 'Allocation', 'Method', 'Target / par', 'Reason'], revisions.map(r => [
        `${r.runs}/${r.wickets}`, oversText(r.legalBalls), `${r.previousOvers} to ${r.overs}`, r.method,
        r.target === undefined ? '—' : r.stopped ? `Par ${r.target - 1}` : `Target ${r.target}`, r.reason,
      ]));
    }
    heading('Batting', 3);
    table(['Batter', 'Dismissal', 'R', 'B', '4s', '6s', 'SR'], bat.map(b => [player(b.id), dismissalText(match, b), b.runs, b.balls, b.fours, b.sixes, strikeRate(b.runs, b.balls)]));
    paragraph(`Extras: ${total.extrasTotal} (wd ${total.extras.wd}, nb ${total.extras.nb}, b ${total.extras.b}, lb ${total.extras.lb})`);
    paragraph(`Yet to bat: ${yetToBat.map(player).join(', ') || 'None'}`);
    heading('Bowling', 3);
    table(['Bowler', 'O', 'M', 'R', 'W', 'ECO', 'WD deliveries', 'NB deliveries'], bowlingCard(inn).map(b => [player(b.id), oversText(b.balls), b.maidens, b.runs, b.wickets, economy(b.runs, b.balls), b.wides, b.noBalls]));
    heading('Fall of wickets', 3);
    table(['Wicket', 'Score', 'Batter', 'Overs'], fallOfWickets(inn).map(f => [f.n, f.runs, player(f.playerId), f.overs]));
  });
  paragraph('Generated by Boundary Cricket Scorer.');
  return blocks;
}

export function scorecardHtml(match: Match) {
  const blocks = scorecardBlocks(match);
  const theme = SCORECARD_REPORT_THEME;
  const content = blocks.map(block => {
    if (block.kind === 'heading') return `<h${block.level}>${escape(block.text)}</h${block.level}>`;
    if (block.kind === 'paragraph') return `<p>${escape(block.text)}</p>`;
    return `<table><thead><tr>${block.headers.map(h => `<th>${escape(h)}</th>`).join('')}</tr></thead><tbody>${block.rows.map(row => `<tr>${row.map(cell => `<td>${escape(cell)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }).join('\n');
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(blocks[0].kind === 'heading' ? blocks[0].text : 'Match')} — Scorecard</title>
    <style>body{font:14px Arial,sans-serif;color:${theme.text};background:${theme.pageBackground};max-width:1100px;margin:32px auto;padding:0 20px}h1,h2,h3{color:${theme.heading}}h2{border-bottom:2px solid ${theme.heading};padding-bottom:10px}table{width:100%;border-collapse:collapse;margin:12px 0 20px;font-size:12px}th,td{padding:8px;text-align:left;border-bottom:1px solid ${theme.tableBorder};overflow-wrap:anywhere}th{background:${theme.tableHeader};color:${theme.tableHeaderText}}tr{break-inside:avoid}p{line-height:1.6}@media print{body{margin:0;padding:0}thead{display:table-header-group}h2,h3{break-after:avoid}}</style></head><body>${content}</body></html>`;
}
