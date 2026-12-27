const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const { spawnSync } = require('node:child_process');
function load(path, imports = {}) {
  const mod = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  new Function('require', 'module', 'exports', code)(id => {
    if (imports[id]) return imports[id];
    throw Error('Unexpected import: no providers allowed ' + id);
  }, mod, mod.exports);
  return mod.exports;
}
if (!process.argv.includes('--fixture')) {
  for (const TZ of ['America/New_York', 'America/Chicago', 'America/Los_Angeles']) {
    const result = spawnSync(process.execPath, [__filename, '--fixture'], { env: { ...process.env, TZ }, encoding: 'utf8' });
    process.stdout.write(result.stdout);
    if (result.status !== 0) { process.stderr.write(result.stderr); process.exit(result.status || 1); }
  }
} else (async () => {
  const time = load('src/lib/ownerTime.ts');
  const overview = load('src/lib/ownerSchedule.ts');
  const messages = load('src/lib/ownerMessages.ts', { '@/lib/ownerTime': time, '@/data/catalog': { packageName: () => 'Precision' }, './pricing': { money: () => 'reviewed quote' }, './owner': { bookingPrice: () => 249 } });
  const cases = [
    ['2026-12-27T09:00', '2026-12-27T14:00:00.000Z'],
    ['2026-07-27T09:00', '2026-07-27T13:00:00.000Z'],
    ['2026-12-28T00:00', '2026-12-28T05:00:00.000Z'],
    ['2028-02-29T09:00', '2028-02-29T14:00:00.000Z'],
  ];
  for (const [input, iso] of cases) {
    assert.equal(time.toLocalInput(iso), input);
    assert.deepEqual(time.resolveScheduleInput(input, null, true), { value: iso });
  }
  for (const input of ['2025-02-29T09:00', '2026-02-30T09:00', '2026-13-01T09:00', '2026-12-27T24:00', '2026-12-27T09:60', 'bad', '2026-03-08T02:30', '2026-11-01T01:30']) assert.ok('error' in time.resolveScheduleInput(input, null, true), input);
  for (const iso of ['2026-11-01T05:30:45.123Z', '2026-11-01T06:30:12.456Z', '2026-11-01T01:30:45-04:00', '2026-11-01T01:30:12-05:00', '2026-12-27T14:00:45.123Z']) assert.deepEqual(time.resolveScheduleInput(time.toLocalInput(iso), iso, true), { value: iso });
  for (const value of [null, 'invalid', '2026-02-30T14:00:00Z', '2026-12-27T09:00']) {
    assert.equal(time.toLocalInput(value), '');
    assert.ok('error' in time.resolveScheduleInput('', value, true));
    assert.match(time.absoluteSchedule(value), /owner review/);
    assert.ok(!messages.confirmMessage({ scheduled_at: value }).includes('you are confirmed'));
    assert.ok(!messages.reminderMessage({ scheduled_at: value }).includes('we will see you'));
  }
  const recorded = { id: 'fictional-time', status: 'approved', scheduled_at: '2026-12-27T14:00:45.123Z', quoted_total: 249, estimate_total: 249, owner_notes: '', customer_name: 'Fictional Owner', vehicle_year: '2024', vehicle_make: 'Toyota', vehicle_model: 'Highlander', address_line: 'Fictional address', city: 'Lakeland', package_id: 'precision', updated_at: '2026-12-26T10:00:00Z' };
  const label = messages.formatSchedule(recorded.scheduled_at);
  assert.match(label, /Dec 27, 2026.*9:00 AM ET/);
  assert.ok(messages.confirmMessage(recorded).includes(label));
  assert.ok(messages.reminderMessage(recorded).includes(label));
  assert.match(overview.scheduleLabel(recorded.scheduled_at, Date.parse('2026-12-27T20:00:00Z')), /Today.*9:00 AM ET/);
  const source = fs.readFileSync('src/components/owner/RequestDrawer.tsx', 'utf8');
  const start = source.indexOf('export default function RequestDrawer');
  const end = source.indexOf('  const windowLabel');
  const extracted = source.slice(start, end).replace('export default function RequestDrawer', 'function RequestDrawer') + 'return {save,advance,setWhen,setNotes,when,timeError,blocked};}';
  const compiled = ts.transpileModule(extracted, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  let slots = [], cursor = 0, writes = [], conflict = false;
  function useState(initial) { const i = cursor++; if (!(i in slots)) slots[i] = initial; return [slots[i], value => { slots[i] = value; }]; }
  function useRef(initial) { const i = cursor++; if (!(i in slots)) slots[i] = { current: initial }; return slots[i]; }
  const factory = new Function('useState', 'useRef', 'useEffect', 'toLocalInput', 'resolveScheduleInput', 'updateBooking', 'NEXT_STATUS', 'STATUS_META', compiled + '; return RequestDrawer;');
  const draw = factory(useState, useRef, () => {}, time.toLocalInput, time.resolveScheduleInput, async (expected, patch) => { writes.push({ expected, patch }); return conflict ? { error: 'conflict', uncertain: false } : { data: { ...expected, ...patch } }; }, { approved: { to: 'scheduled' } }, { scheduled: { label: 'Scheduled' } });
  const props = { booking: recorded, reviewUrl: '', onClose() {}, onSaved() {}, onOpenSettings() {} };
  function render(booking = recorded) { cursor = 0; return draw({ ...props, booking }); }
  function reset() { slots = []; writes = []; conflict = false; }
  let h = render();
  assert.equal(h.when, '2026-12-27T09:00');
  await h.save(); assert.equal(writes.length, 0);
  h.setNotes('Only notes'); h = render(); await h.save();
  assert.deepEqual(writes[0].patch, { owner_notes: 'Only notes' });
  assert.equal(writes[0].expected.scheduled_at, recorded.scheduled_at);
  for (const [input, expected] of cases) {
    reset(); h = render(); h.setWhen(input); h = render();
    if (input === '2026-12-27T09:00') { h.setWhen('2026-12-27T09:01'); h = render(); await h.save(); assert.equal(writes[0].patch.scheduled_at, '2026-12-27T14:01:00.000Z'); }
    else { await h.save(); assert.equal(writes[0].patch.scheduled_at, expected); }
  }
  for (const input of ['2026-03-08T02:30', '2026-11-01T01:30', '2026-02-30T09:00']) {
    reset(); h = render(); h.setWhen(input); h = render(); assert.equal(await h.save({ status: 'scheduled' }), false); assert.equal(writes.length, 0); assert.ok(render().timeError);
  }
  for (const iso of ['2026-11-01T05:30:45.123Z', '2026-11-01T06:30:12.456Z']) {
    reset(); const fold = { ...recorded, scheduled_at: iso }; h = render(fold); h.setNotes('Keep fold'); h = render(fold); await h.save(); assert.deepEqual(writes[0].patch, { owner_notes: 'Keep fold' }); assert.equal(writes[0].expected.scheduled_at, iso);
  }
  reset(); h = render({ ...recorded, scheduled_at: 'invalid' }); await h.save({ status: 'scheduled' }); assert.equal(writes.length, 0);
  reset(); conflict = true; h = render(); h.setWhen('2026-12-27T10:00'); h = render(); await h.save(); h = render(); assert.equal(h.blocked, true); assert.equal(h.when, '2026-12-27T10:00'); await h.save(); assert.equal(writes.length, 1);
  assert.ok(!source.includes('getTimezoneOffset') && !source.includes('new Date(when)'));
  assert.ok(source.includes('aria-describedby="rw-help"') && source.includes('aria-invalid={!!timeError}'));
  assert.ok(source.includes('validSchedule(b.scheduled_at) ?'));
  console.log('PASS ' + process.env.TZ + ': fictional winter/summer/midnight/leap conversion, invalid dates, DST gap/fold rejection, unchanged seconds/fold preservation, exact drawer patches/no writes on invalid edits, retained conflict proposals, accessible feedback and absolute ET message/overview agreement. No providers or browser render.');
})().catch(error => { console.error(error); process.exitCode = 1; });
