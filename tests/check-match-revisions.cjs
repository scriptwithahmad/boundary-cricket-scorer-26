const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const compiled = ts.transpileModule(fs.readFileSync('src/engine/cricket.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS },
}).outputText;
const mod = { exports: {} };
new Function('exports', compiled)(mod.exports);
const c = mod.exports;
const ball = (runs = 0, legal = true) => ({ id: 'ball', over: 0, runs, extraRuns: legal ? 0 : 1, legal,
  batterId: 'b1', nonStrikerId: 'b2', bowlerId: 'a1', prev: { striker: 'b1', nonStriker: 'b2', bowler: 'a1', lastOverBowler: null } });
const innings = (battingTeamId, bowlingTeamId, balls = []) => ({ battingTeamId, bowlingTeamId, balls,
  striker: `${battingTeamId}1`, nonStriker: `${battingTeamId}2`, bowler: `${bowlingTeamId}1`, lastOverBowler: null, status: 'live' });
function fixture(chase = false) {
  return { id: 'm', status: 'live', overs: 20, squads: { a: ['a1', 'a2', 'a3'], b: ['b1', 'b2', 'b3'] },
    players: {}, teams: { a: { name: 'Alpha' }, b: { name: 'Beta' } },
    innings: chase ? [
      { ...innings('a', 'b', [{ ...ball(150), batterId: 'a1', nonStrikerId: 'a2', bowlerId: 'b1' }]), status: 'done' },
      { ...innings('b', 'a', [ball(40)]), target: 151 },
    ] : [innings('a', 'b')],
  };
}
const original = fixture();
const revised = c.reviseMatch(original, { overs: 10, reason: 'Rain' });
assert.equal(original.innings[0].oversLimit, undefined);
assert.equal(revised.overs, 20, 'Original match quota retained');
assert.equal(c.inningsOvers(revised), 10);
assert.equal(c.bowlerOverLimit(revised), 2);
assert.equal(c.bowlerOverLimit(c.reviseMatch({ ...original, format: 'T20', bowlerOversLimit: 4 }, { overs: 10, reason: 'Rain' })), 2);
assert.equal(c.bowlerOverLimit(c.reviseMatch({ ...original, format: 'Custom', bowlerOversLimit: 4 }, { overs: 10, reason: 'Rain' })), 4);
assert.equal(revised.secondInningsOvers, 10);
assert.equal(c.inningsOvers(c.startNextInnings(c.endInnings(revised))), 10);
assert.equal(revised.revisions[0].reason, 'Rain');
assert.deepEqual(JSON.parse(JSON.stringify(revised)).revisions, revised.revisions.map(r => JSON.parse(JSON.stringify(r))));
const interrupted = fixture();
interrupted.innings[0].balls = Array.from({ length: 7 }, () => ball());
assert.throws(() => c.reviseMatch(interrupted, { overs: 1, reason: 'Rain' }));
for (const overs of [0, -1, 1.5, 51, NaN, Infinity]) assert.throws(() => c.reviseMatch(original, { overs, reason: 'Rain' }));
assert.throws(() => c.reviseMatch(original, { overs: 10, reason: ' ' }));
assert.throws(() => c.reviseMatch(original, { overs: 10, target: 40, reason: 'Rain' }));
assert.throws(() => c.reviseMatch({ ...original, status: 'completed' }, { overs: 10, reason: 'Rain' }));
assert.throws(() => c.reviseMatch(original, { overs: 10, stopped: true, reason: 'Rain' }));
const chase = fixture(true);
const before = JSON.stringify(chase);
const dls = c.reviseMatch(chase, { overs: 5, target: 61, reason: 'Rain' });
assert.equal(JSON.stringify(chase), before);
assert.equal(c.inningsOvers(dls, dls.innings[0]), 20, 'Chase revision leaves first innings quota alone');
assert.equal(c.inningsOvers(dls), 5);
assert.equal(dls.innings[1].target, 61);
assert.equal(dls.innings[1].targetMethod, 'DLS');
assert.equal(dls.innings[1].balls, chase.innings[1].balls, 'Recorded balls preserved');
assert.equal(dls.status, 'live');
assert.throws(() => c.reviseMatch(dls, { overs: 4, reason: 'Rain' }));
for (const target of [0, -1, 2.5, NaN, Infinity]) assert.throws(() => c.reviseMatch(chase, { overs: 5, target, reason: 'Rain' }));
assert.equal(c.endInnings(dls).result.text, 'Alpha won by 20 runs (DLS method)');
const tie = c.reviseMatch(chase, { overs: 5, target: 41, reason: 'Rain' });
assert.equal(c.endInnings(tie).result.text, 'Match tied (DLS method)');
const won = c.reviseMatch(chase, { overs: 5, target: 40, reason: 'Rain' });
assert.equal(won.status, 'completed');
assert.equal(won.result.winnerId, 'b');
assert.equal(won.result.text, 'Beta won by 2 wickets (DLS method)');
assert.equal(c.undoBall(won).status, 'live');
assert.equal(c.undoBall(won).innings[1].target, 40);
for (const [par, expected] of [[35, 'Beta won by 5 runs (DLS method)'], [40, 'Match tied (DLS method)'], [45, 'Alpha won by 5 runs (DLS method)']]) {
  const stopped = c.reviseMatch(chase, { overs: 20, target: par + 1, stopped: true, reason: 'No further play' });
  assert.equal(stopped.status, 'completed');
  assert.equal(stopped.result.text, expected);
  assert.equal(c.undoBall(stopped), stopped, 'Undo delivery cannot silently reverse an official stopped-play decision');
}
const atLimit = fixture();
atLimit.innings[0].balls = Array.from({ length: 6 }, () => ball());
const closed = c.reviseMatch(atLimit, { overs: 1, reason: 'Delay' });
assert.equal(closed.innings[0].status, 'done');
assert.equal(c.reviseMatch(closed, { overs: 2, reason: 'More time available' }).innings[0].status, 'live');
assert.equal(c.applyBall(c.setCrease(dls, { striker: 'b1', nonStriker: 'b2', bowler: 'a1' }), { runs: 21 }).result.winnerId, 'b');
console.log('Match revisions: validation, preserved balls, per-innings quotas, chase targets, DLS win/loss/tie, stopped-play par results, undo, and persistence passed.');
