const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const compiled = ts.transpileModule(fs.readFileSync('src/features/teams/components/CustomColorPicker.tsx', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, target: ts.ScriptTarget.ES2020 },
}).outputText;
const exportsObject = {};
new Function('exports', 'require', compiled)(exportsObject, () => ({}));
const { hsvToHex } = exportsObject;
assert.equal(hsvToHex(0, 1, 1), '#FF0000');
assert.equal(hsvToHex(120, 1, 1), '#00FF00');
assert.equal(hsvToHex(240, 1, 1), '#0000FF');
assert.equal(hsvToHex(360, 1, 1), '#FF0000');
assert.equal(hsvToHex(200, 0, 1), '#FFFFFF');
assert.equal(hsvToHex(200, 1, 0), '#000000');
assert.equal(hsvToHex(0, 0, 0.5), '#808080');
assert.equal(hsvToHex(120, 1, 0.4), '#006600');
console.log('Custom colour conversion: primary colours, hue wrap, white, black, grey, and shade intensity passed.');
