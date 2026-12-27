const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
function load(file) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  new Function('exports', 'require', code)(exports, require);
  return exports;
}
const { roundRobinFixtures } = load('src/engine/tournaments.ts');
let sequence = 0;
for (const count of [2, 3, 4, 7]) {
  const ids = Array.from({ length: count }, (_, i) => String(i));
  const fixtures = roundRobinFixtures(ids, () => String(++sequence));
  assert.equal(fixtures.length, count * (count - 1) / 2);
  assert.equal(new Set(fixtures.map(f => f.id)).size, fixtures.length);
  assert.equal(new Set(fixtures.map(f => [f.teamAId, f.teamBId].sort().join(':'))).size, fixtures.length);
  ids.forEach(id => assert.equal(fixtures.filter(f => f.teamAId === id || f.teamBId === id).length, count - 1));
}
assert.equal(roundRobinFixtures(['a', 'a', 'b'], () => 'id').length, 1);
const { parseBackup } = load('src/features/settings/utils/backup.ts');
const tournament = { id: 'cup', name: 'Cup', createdAt: 1, format: 'Custom', overs: 5, teamIds: ['a', 'b'], fixtures: [{ id: 'fixture', teamAId: 'a', teamBId: 'b' }] };
const testTournament = { ...tournament, id: 'test-cup', format: 'Test', overs: 0 };
const backup = data => JSON.stringify({ version: 1, data });
assert.deepEqual(parseBackup(backup({ teams: [], players: [], matches: [] })).tournaments, []);
assert.deepEqual(parseBackup(backup({ teams: [], players: [], matches: [], tournaments: [tournament] })).tournaments, [tournament]);
assert.deepEqual(parseBackup(backup({ teams: [], players: [], matches: [], tournaments: [testTournament] })).tournaments, [testTournament]);
for (const patch of [{ overs: 0 }, { teamIds: ['a', 'a'] }, { fixtures: [{ id: 'bad', teamAId: 'a', teamBId: 'x' }] }]) {
  assert.throws(() => parseBackup(backup({ teams: [], players: [], matches: [], tournaments: [{ ...tournament, ...patch }] })));
}
const { createMatch } = load('src/engine/cricket.ts');
const teams = ['a', 'b'].map(id => ({ id, name: id, short: id, color: '#000000', createdAt: 1 }));
const match = createMatch({ tournamentId: 'cup', fixtureId: 'fixture', format: 'Custom', overs: 5, teamAId: 'a', teamBId: 'b', squadA: [], squadB: [], tossWinnerId: 'a', decision: 'bat' }, teams, []);
assert.equal(match.tournamentId, 'cup');
assert.equal(match.fixtureId, 'fixture');
assert.equal(parseBackup(backup({ teams, players: [], matches: [match], tournaments: [tournament] })).matches[0].fixtureId, 'fixture');
const { removeTournament } = load('src/engine/tournaments.ts');
const otherTournament = { ...tournament, id: 'other' };
const otherMatch = { ...match, id: 'other-match', tournamentId: 'other' };
const original = { teams, players: [], matches: [match, otherMatch], tournaments: [tournament, otherTournament] };
const deleted = removeTournament(original, 'cup');
assert.deepEqual(deleted.tournaments, [otherTournament]);
assert.equal(deleted.matches.length, 2, 'Recorded matches stay in history');
assert.equal(deleted.matches[0].tournamentId, undefined);
assert.equal(deleted.matches[0].fixtureId, undefined);
assert.deepEqual(deleted.matches[0].innings, match.innings);
assert.equal(deleted.matches[1], otherMatch, 'Other tournaments retain their matches');
assert.equal(deleted.teams, teams);
assert.equal(deleted.players, original.players);
assert.equal(original.matches[0].tournamentId, 'cup', 'Deletion does not mutate the original data');
assert.deepEqual(removeTournament(original, 'missing'), original);
assert.deepEqual(parseBackup(backup(deleted)), JSON.parse(JSON.stringify(deleted)), 'Deleted tournament state survives export and import');
console.log('Tournament fixtures, match association, legacy migration, backup round-trip and validation passed.');
