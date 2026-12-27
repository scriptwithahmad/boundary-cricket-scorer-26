const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
function load(file, requireModule = require) {
  const compiled = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const mod = { exports: {} };
  new Function('exports', 'require', compiled)(mod.exports, requireModule);
  return mod.exports;
}
const cricket = load('src/engine/cricket.ts');
const exportsModule = load('src/engine/scorecardExport.ts', () => cricket);
const { scorecardHtml, scorecardFilename } = exportsModule;
const { scorecardPdf } = load('src/engine/scorecardPdf.ts', name => name === './scorecardExport' ? exportsModule : require(name));
const ball = { id: 'ball', over: 0, batterId: 'p', nonStrikerId: 'q', bowlerId: 'r', runs: 4, extraRuns: 0, legal: true };
const match = {
  id: 'test/unsafe', createdAt: 1, format: 'Custom', overs: 10, status: 'completed',
  teamAId: 'a', teamBId: 'b', tossWinnerId: 'a', tossDecision: 'bat',
  teams: { a: { name: '<script>team</script>', short: 'A/B' }, b: { name: 'Second team', short: 'B' } },
  players: { p: { name: 'A & B' }, q: { name: 'Yet to bat' }, r: { name: 'Bowler' } },
  squads: { a: ['p', 'q'], b: ['r'] },
  result: { winnerId: 'a', text: 'Team won', playerOfMatchId: 'q' },
  innings: [
    { battingTeamId: 'a', bowlingTeamId: 'b', status: 'done', balls: [ball], striker: null, nonStriker: null },
    { battingTeamId: 'b', bowlingTeamId: 'a', status: 'done', balls: [], striker: null, nonStriker: null },
  ],
};
const before = JSON.stringify(match);
const html = scorecardHtml(match);
assert.ok(html.includes('Innings 1:'));
assert.ok(html.includes('Innings 2:'));
for (const text of ['Batting', 'Bowling', 'Extras: 0', 'Fall of wickets', 'Squads', 'Match awards', '4/0', 'A &amp; B']) assert.ok(html.includes(text), text);
assert.ok(!html.includes('Ball-by-ball'));
assert.ok(!html.includes('Delivery'));
assert.ok(html.includes('&lt;script&gt;team&lt;/script&gt;'));
assert.ok(!html.includes('<script>'));
assert.ok(html.includes('Player of the Match: Yet to bat'));
assert.ok(html.includes('background:#ffffff'));
assert.ok(html.includes('th{background:#075e59;color:#ffffff}'));
assert.ok(!/[\\/]/.test(scorecardFilename(match)));
assert.equal(JSON.stringify(match), before);
assert.ok(scorecardHtml({ ...match, status: 'live', result: undefined }).includes('Match in progress'));
assert.ok(scorecardFilename(match, 'pdf').endsWith('.pdf'));
assert.ok(scorecardFilename(match, 'html').endsWith('.html'));
const pdf = Buffer.from(scorecardPdf(match));
assert.ok(pdf.subarray(0, 5).equals(Buffer.from('%PDF-')));
assert.ok(pdf.toString('latin1').includes('%%EOF'));
const longMatch = { ...match, squads: { ...match.squads, a: Array.from({ length: 350 }, () => 'p') } };
const longPdf = Buffer.from(scorecardPdf(longMatch)).toString('latin1');
assert.ok((longPdf.match(/\/Type \/Page\b/g) ?? []).length > 1, 'Long scorecards span multiple PDF pages');
assert.equal(JSON.stringify(match), before);
const rainMatch = {
  ...match,
  innings: [match.innings[0], { ...match.innings[1], oversLimit: 5, target: 42, targetMethod: 'DLS' }],
  revisions: [{ inningsIndex: 1, previousOvers: 10, overs: 5, target: 42, method: 'DLS', stopped: false,
    reason: 'Rain interruption', runs: 0, wickets: 0, legalBalls: 0, createdAt: 2 }],
};
const rainHtml = scorecardHtml(rainMatch);
for (const text of ['Allocation: 5 overs', 'DLS target: 42', 'Match revisions', 'Rain interruption']) assert.ok(rainHtml.includes(text), text);
assert.ok(Buffer.from(scorecardPdf(rainMatch)).subarray(0, 5).equals(Buffer.from('%PDF-')));
console.log('Scorecard export: HTML and PDF, both innings, no ball log, saved award, escaping, filenames, pagination, live/empty innings, and immutable input passed.');
