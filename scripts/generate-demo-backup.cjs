const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
function load(relative) {
  const source = fs.readFileSync(path.join(root, relative), 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const sandbox = { exports: {}, require };
  vm.runInNewContext(code, sandbox, { filename: relative });
  return sandbox.exports;
}
const engine = load('src/engine/cricket.ts');
const { parseBackup } = load('src/features/settings/utils/backup.ts');
const store = fs.readFileSync(path.join(root, 'src/store/index.tsx'), 'utf8');
const demoSource = store.match(/const DEMO:[\s\S]*?= (\[[\s\S]*?\n\]);/)[1];
const definitions = vm.runInNewContext(demoSource);
definitions.push({ name: 'Lahore Lions', short: 'LIO', color: '#F59E0B', players: [
  ['Ahmed Hassan', 'Batter'], ['Zain Malik', 'Batter'], ['Usman Ali', 'Keeper'],
  ['Hamza Tariq', 'All-rounder'], ['Bilal Ahmed', 'All-rounder'], ['Danish Raza', 'Batter'],
  ['Saad Khan', 'All-rounder'], ['Fahad Iqbal', 'Bowler'], ['Omar Farooq', 'Bowler'],
  ['Hassan Rafiq', 'Bowler'], ['Ali Haider', 'Bowler'],
] });
const teams = [], players = [];
definitions.forEach((definition, index) => {
  const id = `demo-team-${index + 1}`;
  teams.push({ id, name: definition.name, short: definition.short, color: definition.color,
    createdAt: Date.parse('2026-11-01T09:00:00Z'), captainId: `${id}-player-4` });
  definition.players.forEach(([name, role], p) => players.push({ id: `${id}-player-${p + 1}`, teamId: id, name, role }));
});
const squad = id => players.filter(p => p.teamId === id).map(p => p.id);
function prepare(match) {
  const inn = match.innings.at(-1);
  const batters = squad(inn.battingTeamId);
  const dismissed = new Set(inn.balls.filter(b => b.wicket).map(b => b.wicket.playerOutId));
  const patch = {};
  const used = new Set([inn.striker, inn.nonStriker, ...dismissed]);
  for (const position of ['striker', 'nonStriker']) {
    if (!inn[position]) { patch[position] = batters.find(id => !used.has(id)); used.add(patch[position]); }
  }
  if (!inn.bowler) patch.bowler = squad(inn.bowlingTeamId)[6 + Math.floor(engine.totals(inn).legal / 6) % 5];
  return engine.setCrease(match, patch);
}
function play(match, count, seed, aggressive) {
  const pattern = aggressive ? [1, 4, 2, 0, 6, 1, 4, 2, 1, 0, 4, 1] : [0, 1, 2, 4, 0, 1, 6, 1, 0, 2, 1, 4];
  for (let n = 0; n < count && match.status === 'live' && match.innings.at(-1).status === 'live'; n++) {
    match = prepare(match);
    let input;
    if (n % 29 === 13) input = { runs: 0, extra: 'wd' };
    else if (n % 43 === 19) input = { runs: 1, extra: 'lb' };
    else if (n > 0 && n % 23 === 0) input = { runs: 0, wicket: { kind: n % 46 ? 'caught' : 'bowled', ...(n % 46 ? { fielderId: squad(match.innings.at(-1).bowlingTeamId)[2] } : {}) } };
    else input = { runs: pattern[(n + seed) % pattern.length] };
    if (input.runs > 0 && !input.extra) {
      input.shotAngle = (n * 47 + seed * 31) % 360;
      input.shotDistance = input.runs >= 4 ? (input.runs === 6 ? 1 : 0.94) : input.runs === 2 ? 0.66 : 0.4;
    }
    match = engine.applyBall(match, input);
  }
  return match;
}
function game(a, b, index, live = false) {
  const teamAId = teams[a].id, teamBId = teams[b].id;
  let match = engine.createMatch({ format: 'Custom', overs: 10, bowlerOversLimit: 2, allowConsecutiveOvers: false,
    teamAId, teamBId, squadA: squad(teamAId), squadB: squad(teamBId), tossWinnerId: teamAId, decision: 'bat' }, teams, players);
  match.id = `demo-match-${index}`;
  match.createdAt = Date.parse(`2026-11-0${5 + index}T09:00:00Z`);
  match = play(match, 100, index, index === 2);
  assert.equal(match.innings[0].status, 'done');
  match = engine.startNextInnings(match);
  match = play(match, live ? 27 : 100, index + 3, index !== 2);
  if (live) match = prepare(match);
  assert.equal(match.status, live ? 'live' : 'completed');
  return match;
}
const matches = [game(0, 2, 3, true), game(1, 2, 2), game(0, 1, 1)];
const backup = { version: 1, exportedAt: '2026-11-08T10:00:00.000Z', data: { teams, players, matches } };
const json = JSON.stringify(backup, null, 2) + '\n';
const parsed = parseBackup(json);
assert.equal(parsed.teams.length, 3);
assert.equal(parsed.players.length, 33);
assert.equal(parsed.matches.filter(m => m.status === 'completed').length, 2);
for (const match of parsed.matches) {
  for (const inn of match.innings) {
    for (const ball of inn.balls) {
      assert.ok(match.players[ball.batterId] && match.players[ball.bowlerId]);
      if (ball.runs > 0) {
        assert.ok(Number.isFinite(ball.shotAngle) && ball.shotAngle >= 0 && ball.shotAngle < 360);
        assert.ok(ball.shotDistance > 0 && ball.shotDistance <= 1);
      }
    }
  }
}
const destination = path.join(root, 'demo-data', 'boundary-demo-game-data.json');
fs.mkdirSync(path.dirname(destination), { recursive: true });
fs.writeFileSync(destination, json);
console.log(destination);
for (const m of matches) console.log(m.teams[m.teamAId].name, 'vs', m.teams[m.teamBId].name, m.status, m.innings.map(i => engine.totals(i)), m.result?.text ?? '', 'shots:', m.innings.flatMap(i => i.balls).filter(b => b.shotAngle !== undefined).length);
console.log('Backup passed the app import parser and data checks.');
