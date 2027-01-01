const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
function load(path, imports = {}) {
  const module = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  new Function('require', 'module', 'exports', code)(id => {
    if (imports[id]) return imports[id];
    if (id === 'react/jsx-runtime') return require(id);
    throw new Error('Unexpected import; providers are forbidden: ' + id);
  }, module, module.exports);
  return module.exports;
}
const schedule = load('src/lib/ownerSchedule.ts');
const View = load('src/components/owner/ScheduleOverview.tsx', {
  '@/lib/ownerSchedule': schedule,
  '@/data/catalog': { packageName: id => id },
}).default;
const now = Date.parse('2026-12-27T15:00:00-05:00');
const row = (id, at, status = 'scheduled') => ({ id, scheduled_at: at, status, customer_name: 'Fictional ' + id, city: 'Lakeland', vehicle_year: '2024', vehicle_make: 'Toyota', vehicle_model: 'Highlander', package_id: 'precision' });
const rows = [
  row('noon', '2026-12-27T12:00:00-05:00'), row('morning', '2026-12-27T08:00:00-05:00'), row('yesterday', '2026-12-26T12:00:00-05:00'),
  row('next', '2026-12-27T16:00:00-05:00'), row('tomorrow', '2026-12-28T09:00:00-05:00'),
  row('invalid', 'invalid'), row('null', null), row('completed', null, 'completed'), row('cancelled', '2026-12-27T17:00:00-05:00', 'cancelled'),
  ...Array.from({ length: 6 }, (_, index) => row('later-' + index, `2026-12-${29 + Math.floor(index / 3)}T${10 + index % 3}:00:00-05:00`)),
];
const original = JSON.stringify(rows);
const selected = schedule.selectSchedule(rows, now);
assert.deepEqual(selected.past.map(b => b.id), ['yesterday', 'morning', 'noon']);
assert.deepEqual(selected.undated.map(b => b.id), ['invalid', 'null']);
assert.equal(selected.future.length, 8);
assert.equal(selected.future[0].id, 'next');
assert.equal(selected.future[1].id, 'tomorrow');
assert.equal(JSON.stringify(rows), original);
assert.match(schedule.scheduleLabel(rows[0].scheduled_at, now), /Today.*12:00 PM ET/);
assert.match(schedule.scheduleLabel(rows[4].scheduled_at, now), /Tomorrow.*9:00 AM ET/);
assert.equal(schedule.scheduleLabel(null, now), 'Schedule date needs review');
const midnight = Date.parse('2026-12-28T00:15:00-05:00');
assert.match(schedule.scheduleLabel('2026-12-28T23:59:00-05:00', midnight), /^Today/);
assert.match(schedule.scheduleLabel('2026-12-29T00:01:00-05:00', midnight), /^Tomorrow/);
for (const [clock, first, second, times] of [
  ['2026-03-08T00:00:00-05:00', '2026-03-08T01:30:00-05:00', '2026-03-08T03:30:00-04:00', ['1:30 AM', '3:30 AM']],
  ['2026-11-01T00:00:00-04:00', '2026-11-01T01:30:00-04:00', '2026-11-01T01:15:00-05:00', ['1:30 AM', '1:15 AM']],
]) {
  const at = Date.parse(clock);
  const ordered = schedule.selectSchedule([row('second', second), row('first', first)], at).future;
  assert.deepEqual(ordered.map(b => b.id), ['first', 'second']);
  ordered.forEach((b, index) => assert.ok(schedule.scheduleLabel(b.scheduled_at, at).includes(times[index] + ' ET')));
  assert.match(schedule.scheduleLabel(second, at), /^Today/);
}
const exceptionOverflow = renderToStaticMarkup(React.createElement(View, { bookings: Array.from({ length: 7 }, (_, i) => row('past-' + i, '2026-12-26T12:00:00-05:00')), now, loading: false, error: '', loadedAt: now, onOpen: () => {}, onRecords: () => {} }));
assert.match(exceptionOverflow, /Scheduled time has passed.*7 loaded/);
assert.match(exceptionOverflow, /Showing 5 of 7 loaded visits/);
assert.match(exceptionOverflow, /remaining 2/);
const equal = schedule.selectSchedule([row('z', new Date(now).toISOString()), row('a', '2026-12-27T15:00:00-05:00')], now);
assert.deepEqual(equal.future.map(b => b.id), ['a', 'z']);
let opened, records = false;
const props = { bookings: rows, now, loading: false, error: '', loadedAt: now, onOpen: id => { opened = id; }, onRecords: () => { records = true; } };
const html = renderToStaticMarkup(React.createElement(View, props));
assert.match(html, /Future scheduled visits.*8 loaded/);
assert.match(html, /Scheduled time has passed.*3 loaded/);
assert.match(html, /Schedule date needs review.*2 loaded/);
assert.match(html, /Showing 5 of 8 loaded visits/);
assert.match(html, /remaining 3/);
assert.match(html, /older records may be outside this view/);
assert.match(html, /does not establish missed service or completion/);
assert.ok(!html.includes('Fictional completed') && !html.includes('Fictional cancelled'));
function visit(node) {
  if (!node || typeof node !== 'object') return;
  if (node.type === 'button' && node.props.children.some(child => child?.props?.children?.includes?.('Fictional next'))) node.props.onClick();
  if (node.type === 'a' && node.props.href === '#hq-records') node.props.onClick();
  React.Children.forEach(node.props?.children, visit);
}
visit(View(props));
assert.equal(opened, 'next');
assert.equal(records, true);
for (const status of [{ loading: true, error: '' }, { loading: false, error: 'failure' }]) {
  const initial = renderToStaticMarkup(React.createElement(View, { ...props, ...status, bookings: [], loadedAt: null }));
  assert.ok(!initial.includes('0 loaded') && !initial.includes('None in'));
  const retained = renderToStaticMarkup(React.createElement(View, { ...props, ...status }));
  assert.match(retained, /last loaded, not confirmed current/);
}
const source = fs.readFileSync('src/components/owner/Dashboard.tsx', 'utf8');
assert.ok(!source.includes('Date.now() - 6 * 36e5'));
assert.match(source, /setFilter\('scheduled'\)/);
assert.match(source, /onOpen=\{setOpenId\}/);
assert.match(source, /disabled=\{loading \|\| !!openId \|\| settingsOpen \|\| lookOpen\}/);
assert.match(source, /loading \|\| error \|\| loadedAt === null \? '—'/);
assert.match(source, /<RequestDrawer key=\{open.id\} booking=\{open\}/);
assert.match(fs.readFileSync('src/lib/owner.ts', 'utf8'), /\.limit\(500\)/);
console.log('PASS: isolated fictional schedule selection, 3 PM ET, unresolved past dates, future count/overflow, missing/invalid dates, excluded statuses, exact drawer IDs/filter callback, ET midnight/DST ordering, loading/failure labels and unchanged fetch bound. No provider calls or authenticated browser render.');
