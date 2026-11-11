const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const compiled = ts.transpileModule(fs.readFileSync('src/engine/teamRecord.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const mod = { exports: {} };
new Function('exports', compiled)(mod.exports);
const { teamRecord, headToHead } = mod.exports;
const match = (status, winnerId, teamAId = 'a', teamBId = 'b') => ({ status, teamAId, teamBId, result: { winnerId } });
const matches = [match('completed', 'a'), match('completed', 'b'), match('completed', null), match('live'), match('completed', 'c', 'c', 'd')];
const record = teamRecord('a', matches);
assert.deepEqual({ ...record, winPercentage: Math.round(record.winPercentage) }, { total: 4, completed: 3, wins: 1, losses: 1, draws: 1, winPercentage: 33 });
assert.deepEqual(teamRecord('b', matches), teamRecord('a', matches));
assert.deepEqual(teamRecord('unknown', matches), { total: 0, completed: 0, wins: 0, losses: 0, draws: 0, winPercentage: 0 });
assert.equal(teamRecord('a', [match('live')]).winPercentage, 0);
assert.equal(teamRecord('a', [match('completed', 'a')]).winPercentage, 100);
assert.equal(teamRecord('a', [match('completed', 'invalid')]).losses, 0);
assert.equal(teamRecord('a', [match('completed', 'invalid')]).draws, 0);
assert.equal(teamRecord('a', [match('completed', null)]).draws, 1);
assert.equal(teamRecord('a', [match('live', null)]).draws, 0);
assert.equal(teamRecord('a', [{ status: 'completed', teamAId: 'a', teamBId: 'b' }]).draws, 0);
console.log('Team records: live totals, wins, losses, ties, empty records, and completed-match win percentage passed.');
const meetings = [
  { ...match('completed', 'a'), createdAt: 1 },
  { ...match('completed', 'b', 'b', 'a'), createdAt: 3 },
  { ...match('completed', null), createdAt: 2 },
  { ...match('live'), createdAt: 4 },
  { ...match('completed', 'a', 'a', 'c'), createdAt: 5 },
];
const h2h = headToHead('a', 'b', meetings);
assert.equal(h2h.total, 4);
assert.equal(h2h.completed, 3);
assert.equal(h2h.wins, 1);
assert.equal(h2h.losses, 1);
assert.equal(h2h.draws, 1);
assert.deepEqual(h2h.meetings.map(m => m.createdAt), [4, 3, 2, 1]);
assert.deepEqual(meetings.map(m => m.createdAt), [1, 3, 2, 4, 5]);
assert.equal(headToHead('b', 'a', meetings).wins, h2h.losses);
assert.equal(headToHead('a', 'a', meetings).total, 0);
assert.equal(headToHead('a', 'unknown', meetings).total, 0);
console.log('Head to head: both team orders, pair filtering, live matches, ties, sorting, and empty comparisons passed.');
