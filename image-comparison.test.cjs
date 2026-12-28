const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const source = fs.readFileSync('src/components/ui/ImageComparison.tsx', 'utf8');
let position = 50;
let failed = false;
let stateIndex = 0;
const react = { ...React, useId: () => 'comparison-caption', useState: () => {
  const index = stateIndex++;
  return [index === 0 ? position : failed, value => { if (index === 0) position = value; else failed = value; }];
} };
const mod = { exports: {} };
const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
new Function('require', 'module', 'exports', code)(name => name === 'react' ? react : name === 'lucide-react' ? { ChevronsLeftRight: () => null } : require(name), mod, mod.exports);
const Comparison = mod.exports.default;
const geometric = color => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="480"><rect width="640" height="480" fill="${color}"/></svg>`)}`;
const pair = { id: 'test-only-geometric', caption: 'Fictional geometry fixture, not customer work', before: { src: geometric('#333'), alt: 'Test rectangle before' }, after: { src: geometric('#aaa'), alt: 'Test rectangle after' }, width: 640, height: 480, ownerApproved: true, publicationPermissionVerified: true, sameVehicleVisitVerified: true, matchedFramingVerified: true };
const render = value => { stateIndex = 0; return Comparison({ pair: value }); };
const walk = (node, predicate) => {
  if (!node || typeof node !== 'object') return;
  if (predicate(node)) return node;
  for (const child of React.Children.toArray(node.props?.children)) { const found = walk(child, predicate); if (found) return found; }
};
for (const value of [0, 50, 100]) {
  position = value;
  const tree = render(pair);
  const html = renderToStaticMarkup(tree);
  assert(html.includes(`inset(0 ${100 - value}% 0 0)`));
  const range = walk(tree, node => node.type === 'input');
  assert.equal(range.props.type, 'range');
  assert.equal(range.props.min, 0); assert.equal(range.props.max, 100);
  assert.equal(range.props.style.touchAction, 'pan-y');
  assert.equal(range.props['aria-valuetext'], `${value}% before, ${100 - value}% after`);
  range.props.onChange({ target: { value: '51' } }); assert.equal(position, 51);
}
for (const key of ['ownerApproved', 'publicationPermissionVerified', 'sameVehicleVisitVerified', 'matchedFramingVerified']) assert.equal(render({ ...pair, [key]: false }), null);
position = 50;
let tree = render(pair);
walk(tree, node => node.type === 'button' && node.props.children === 'Show before').props.onClick(); assert.equal(position, 100);
walk(tree, node => node.type === 'button' && node.props.children === 'Show after').props.onClick(); assert.equal(position, 0);
walk(tree, node => node.type === 'img').props.onError();
assert(renderToStaticMarkup(render(pair)).includes('comparison photos are unavailable'));
assert.match(fs.readFileSync('src/data/results.ts', 'utf8'), /CURATED_RESULT_PAIRS: readonly CuratedResultPair\[\] = \[\]/);
assert(!source.includes('geometric')); assert(!source.includes('autoplay'));
assert(source.includes('object-contain')); assert(source.includes('loading="lazy"'));
console.log('PASS: test-only geometric images, 0/50/100 clipping, change handler, native keyboard range contract, full-image controls, four approval gates, image failure and empty public list. No browser drag, screenshots, viewport/text-zoom or overflow measurements.');
