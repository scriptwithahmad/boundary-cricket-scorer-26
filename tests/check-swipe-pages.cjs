const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');

// Exercise the pager's layout and event contract without a native simulator.
const slots = [];
let cursor = 0;
let effects = [];
const React = {
  createElement: (type, props, ...children) => ({ type, props: props ?? {}, children: children.flat() }),
  useRef: initial => { const i = cursor++; return slots[i] ??= { current: initial }; },
  useState: initial => {
    const i = cursor++;
    if (!(i in slots)) slots[i] = initial;
    return [slots[i], update => { slots[i] = typeof update === 'function' ? update(slots[i]) : update; }];
  },
  useEffect: (effect, dependencies) => {
    const i = cursor++;
    if (!slots[i] || dependencies.some((value, n) => value !== slots[i][n])) effects.push(effect);
    slots[i] = dependencies;
  },
};
const source = fs.readFileSync('src/components/ui/SwipePages.tsx', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020,
} }).outputText;
const mod = { exports: {} };
new Function('exports', 'require', 'requestAnimationFrame', 'cancelAnimationFrame', compiled)(
  mod.exports, name => name === 'react' ? React : name === 'react/jsx-runtime' ? {
    jsx: (type, props) => React.createElement(type, props, props.children),
    jsxs: (type, props) => React.createElement(type, props, props.children),
  } : { View: 'View', ScrollView: 'ScrollView' },
  callback => { callback(); return 1; }, () => {},
);
const values = ['batting', 'bowling', 'fielding'];
let selected = 'batting';
const scrolls = [];
function render(scrollPages = true) {
  cursor = 0;
  effects = [];
  const tree = mod.exports.SwipePages({ values, value: selected, onChange: value => { selected = value; },
    scrollPages, children: page => page });
  const pager = tree.children.find(child => child && child.type === 'ScrollView');
  if (pager) pager.props.ref.current = { scrollTo: args => scrolls.push(args) };
  effects.forEach(effect => effect());
  return { tree, pager };
}
let { tree } = render();
tree.props.onLayout({ nativeEvent: { layout: { width: 376 } } });
let state = render();
assert.equal(state.pager.children.length, 3);
assert.equal(state.tree.props.style.marginHorizontal, -8);
assert.equal(state.pager.children[0].props.contentContainerStyle.paddingHorizontal, 8);
assert.equal(scrolls.at(-1).animated, false, 'Layout corrections do not animate');
selected = 'bowling';
state = render();
assert.deepEqual(scrolls.at(-1), { x: 376, animated: true }, 'Tab taps animate to the corresponding page');
state.pager.props.onMomentumScrollEnd({ nativeEvent: { contentOffset: { x: 752 } } });
assert.equal(selected, 'fielding', 'Settled swipe updates the selected tab');
state = render();
state.tree.props.onLayout({ nativeEvent: { layout: { width: 420 } } });
state = render();
assert.deepEqual(scrolls.at(-1), { x: 840, animated: false }, 'Resizing keeps the selected page aligned');
state.pager.props.onMomentumScrollEnd({ nativeEvent: { contentOffset: { x: -100 } } });
assert.equal(selected, 'batting');
state.pager.props.onMomentumScrollEnd({ nativeEvent: { contentOffset: { x: 99999 } } });
assert.equal(selected, 'fielding');
state = render(false);
state.pager.children.forEach((page, i) => page.props.onLayout({ nativeEvent: { layout: { height: [260, 320, 120][i] } } }));
state = render(false);
assert.equal(state.tree.props.style.height, 120, 'Fielding uses its own height without a gap below');
selected = 'bowling';
state = render(false);
assert.equal(state.tree.props.style.height, 320, 'Bowling expands to fit every row');
selected = 'batting';
state = render(false);
assert.equal(state.tree.props.style.height, 260, 'Batting uses its measured height');
assert.equal(state.pager.children[0].type, 'View', 'Profile tables share the outer vertical scroll');
console.log('Swipe paging: tab taps, swipe selection, edge bounds, page gaps, resize, and profile table sizing passed.');
