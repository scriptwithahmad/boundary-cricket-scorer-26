const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
function load(file, dependencies = {}) {
  const exports = {};
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  new Function('exports', 'require', code)(exports, name => dependencies[name] ?? require(name));
  return exports;
}
(async () => {
  let result = { canceled: true, assets: null };
  let saves = 0, released = 0;
  const actions = [];
  const context = {
    crop: action => actions.push(['crop', action]), resize: action => actions.push(['resize', action]),
    renderAsync: async () => ({ saveAsync: async () => { saves++; return { base64: 'test-photo' }; }, release: () => released++ }),
    release: () => released++,
  };
  const { pickPlayerPhoto } = load('src/features/players/utils/pickPlayerPhoto.ts', {
    'expo-image-picker': { launchImageLibraryAsync: async options => { assert.deepEqual(options.mediaTypes, ['images']); return result; } },
    'expo-image-manipulator': { ImageManipulator: { manipulate: () => context }, SaveFormat: { JPEG: 'jpeg' } },
  });
  assert.equal(await pickPlayerPhoto(), null);
  assert.equal(saves, 0, 'Cancellation leaves existing photo unchanged');
  result = { canceled: false, assets: [{ uri: 'file:test.png', width: 1200, height: 800 }] };
  const photoUri = await pickPlayerPhoto();
  assert.equal(photoUri, 'data:image/jpeg;base64,test-photo');
  assert.deepEqual(actions, [['crop', { originX: 200, originY: 0, width: 800, height: 800 }], ['resize', { width: 384, height: 384 }]]);
  assert.equal(released, 2, 'Native image resources are released after save');
  context.renderAsync = async () => { throw new Error('bad image'); };
  await assert.rejects(pickPlayerPhoto(), /bad image/);
  assert.equal(released, 3, 'Resources are released after failure');
  const { createMatch } = load('src/engine/cricket.ts');
  const { parseBackup } = load('src/features/settings/utils/backup.ts');
  const teams = [{ id: 'a', name: 'A', short: 'A', color: '#006629', createdAt: 1 }, { id: 'b', name: 'B', short: 'B', color: '#006629', createdAt: 1 }];
  const players = [{ id: 'p', teamId: 'a', name: 'Player', role: 'Batter', photoUri }, { id: 'q', teamId: 'b', name: 'Opponent', role: 'Bowler' }];
  const match = createMatch({ teamAId: 'a', teamBId: 'b', squadA: ['p'], squadB: ['q'], format: 'Custom', overs: 5, tossWinnerId: 'a', decision: 'bat' }, teams, players);
  assert.equal(match.players.p.photoUri, photoUri);
  const restored = parseBackup(JSON.stringify({ version: 1, data: { teams, players, matches: [match] } }));
  assert.equal(restored.players[0].photoUri, photoUri);
  assert.equal(restored.matches[0].players.p.photoUri, photoUri);
  delete players[0].photoUri;
  assert.equal(match.players.p.photoUri, photoUri, 'Historical match snapshots retain their photo');
  console.log('Player photos: cancel, crop, resize, portable storage, resource cleanup, snapshots, and backup round-trip passed.');
})().catch(error => { console.error(error); process.exitCode = 1; });
