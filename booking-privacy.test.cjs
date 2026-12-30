const fs = require('node:fs');
const assert = require('node:assert/strict');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const memory = () => { const values = new Map(); return { getItem: (key) => values.get(key) ?? null, setItem: (key, value) => values.set(key, value), removeItem: (key) => values.delete(key), clear: () => values.clear() }; };
global.localStorage = memory(); global.sessionStorage = memory();
let actor = 'A'; let token = 'token-A'; let loading = false; let queryResult = null; let readError = null; let rejectRead = false; let waitRead = null; const writes = []; const filters = [];
const session = () => actor ? { user: { id: actor }, access_token: token } : null;
const supabase = {
  auth: { getSession: async () => ({ data: { session: session() }, error: null }), signOut: async () => ({ error: { code: 'fictional-failure' } }) },
  from: (table) => {
    const builder = { select: () => builder, eq: (key, value) => { filters.push([table, key, value]); return builder; }, maybeSingle: async () => { if (rejectRead) throw new Error('fictional read rejection'); return waitRead ? waitRead : { data: queryResult, error: readError }; }, upsert: async (row) => { writes.push({ table, row, actor }); return { error: null }; }, delete: () => { builder.then = (resolve) => { writes.push({ table, actor, deletion: true }); resolve({ error: null }); }; return builder; } };
    return builder;
  },
};
const cache = {};
function load(id) {
  if (!id.startsWith('@/')) return require(id);
  if (id === '@/lib/supabase') return { supabase };
  if (id === '@/lib/lookup') return { fetchModels: () => { throw new Error('Unexpected lookup'); }, fetchAddresses: () => { throw new Error('Unexpected lookup'); } };
  let path = id.replace('@/', 'src/'); path += fs.existsSync(path + '.tsx') ? '.tsx' : '.ts';
  if (cache[path]) return cache[path];
  const module = { exports: {} }; cache[path] = module.exports;
  const source = ts.transpileModule(fs.readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const relativeLoad = (child) => load(child.startsWith('.') ? '@/' + require('node:path').posix.normalize(require('node:path').posix.dirname(path).replace('src/', '') + '/' + child) : child);
  new Function('require', 'module', 'exports', source)(relativeLoad, module, module.exports);
  cache[path] = module.exports; return module.exports;
}
const booking = load('@/lib/booking'); const customer = load('@/lib/customer');
customer.useCustomer = () => ({ user: actor ? { id: actor } : null, loading });
const Book = load('@/pages/BookPage').default;
const profileCar = { full_name: 'Fictional Customer', phone: '', email: '', contact_preference: 'text', address_line: '', city: '', zip: '', access_notes: '', vehicle_year: '2024', vehicle_make: 'Toyota', vehicle_model: 'Highlander', vehicle_size: 'suv3' };
const pricing = load('@/lib/pricing');
for (const savedSize of ['sedan', 'suv2', 'suv3', 'truck']) {
  const profile = { ...profileCar, vehicle_size: savedSize };
  const filled = customer.fillFromProfile({ ...booking.EMPTY_DRAFT, packageId: 'precision' }, profile);
  assert.equal(filled.sizeId, savedSize);
  assert.equal(filled.vehicleModel, 'Highlander');
  assert.equal(pricing.DEFAULT_PRICE_BOOK.pkg(filled.packageId, filled.sizeId), pricing.DEFAULT_PRICE_BOOK.pkg('precision', savedSize));
  for (const chosen of ['sedan', 'suv2', 'suv3', 'truck']) {
    const deliberate = customer.fillFromProfile({ ...booking.EMPTY_DRAFT, sizeId: chosen }, profile, true);
    assert.equal(deliberate.sizeId, chosen);
    assert.equal(deliberate.vehicleModel, '');
    const progress = { ...booking.EMPTY_DRAFT, vehicleYear: '2023', vehicleMake: 'Kia', vehicleModel: 'K5', sizeId: chosen };
    assert.deepEqual(customer.fillFromProfile(progress, profile).vehicleModel, 'K5');
    assert.equal(customer.fillFromProfile(progress, profile).sizeId, chosen);
    const again = customer.draftFromRequest({ vehicle_year: '2023', vehicle_make: 'Kia', vehicle_model: 'K5', vehicle_size: chosen, package_id: 'precision', addon_ids: [], condition: 'light', address_line: '', city: '', zip: '', access_notes: '' }, profile);
    assert.equal(again.sizeId, chosen);
    assert.equal(again.vehicleModel, 'K5');
  }
}
for (const invalid of ['', 'invalid']) {
  assert.equal(customer.fillFromProfile(booking.EMPTY_DRAFT, { ...profileCar, vehicle_size: invalid }).vehicleModel, '');
  assert.equal(booking.stepErrors(0, { ...booking.EMPTY_DRAFT, sizeId: invalid }).sizeId, 'Confirm your vehicle size');
}
assert.equal(customer.fillFromProfile({ ...booking.EMPTY_DRAFT, vehicleYear: '2020' }, profileCar).vehicleMake, '');
const pageSource = fs.readFileSync('src/pages/BookPage.tsx', 'utf8');
assert.match(pageSource, /!draft\.vehicleYear\.trim\(\) && !draft\.vehicleMake\.trim\(\) && !draft\.vehicleModel\.trim\(\)/);
assert.match(pageSource, /fillFromProfile\(fresh, profile, sizeChosen\.current\)/);
assert.match(pageSource, /Your saved vehicle has not been applied/);
const A = { ...booking.EMPTY_DRAFT, name: 'PERSON_A_ONLY', phone: 'PHONE_A_ONLY', email: 'EMAIL_A_ONLY', addressLine: 'ADDRESS_A_ONLY', vehicleMake: 'MAKE_A_ONLY', vehicleModel: 'MODEL_A_ONLY', concerns: 'NOTES_A_ONLY', packageId: 'precision', sizeId: 'suv2' };
const privateKeys = ['name', 'phone', 'email', 'addressLine', 'vehicleMake', 'vehicleModel', 'concerns'];
const assertClean = (draft) => privateKeys.forEach((key) => assert.notEqual(draft[key], A[key]));
const render = () => renderToStaticMarkup(React.createElement(Book, { search: '?package=precision&size=suv2&plan=three-weeks' }));
(async () => {
  const priceModule = load('@/lib/prices');
  const originalPrices = priceModule.usePrices;
  priceModule.usePrices = () => pricing.DEFAULT_PRICE_BOOK;
  const summary = load('@/components/book/BookSummary');
  const History = load('@/components/account/BookingHistory').default;
  const attemptModule = load('@/lib/bookingAttempt');
  const originalSubmit = attemptModule.submitReviewedRequest;
  const payloads = [];
  attemptModule.submitReviewedRequest = async (payload) => { payloads.push(payload); return { reference: 'TF-TEST01' }; };
  const findButton = (node) => {
    if (!node || typeof node !== 'object') return null;
    if (node.type === 'button') return node;
    for (const child of React.Children.toArray(node.props?.children)) { const found = findButton(child); if (found) return found; }
    return null;
  };
  try {
    for (const size of ['sedan', 'suv2', 'suv3', 'truck']) {
      const profile = { ...profileCar, vehicle_size: size };
      for (const service of ['precision', 'precision-plus']) {
        const filled = customer.fillFromProfile({ ...booking.EMPTY_DRAFT, packageId: service }, profile);
        const expected = pricing.money(pricing.DEFAULT_PRICE_BOOK.pkg(service, size));
        const estimateHtml = renderToStaticMarkup(React.createElement(summary.EstimatePanel, { draft: filled }));
        assert.ok(estimateHtml.includes(expected));
        assert.ok(renderToStaticMarkup(React.createElement(summary.MobileEstimate, { draft: filled })).includes(expected));
        assert.ok(renderToStaticMarkup(React.createElement(summary.ReviewStep, { draft: filled, goTo() {} })).includes('2024 Toyota Highlander'));
        const r = { reference: 'TF-TEST01', status: 'completed', created_at: '2026-12-20', preferred_date: '2026-12-20', preferred_window: 'morning', scheduled_at: null, vehicle_year: '2024', vehicle_make: 'Toyota', vehicle_model: 'Highlander', vehicle_size: size, package_id: service, addon_ids: [], condition: 'light', address_line: 'Fictional driveway', city: 'Lakeland', zip: '33801', access_notes: '', estimate_total: 1, quoted_total: null };
        let clicked;
        const tree = History({ requests: [r], onBookAgain: (request) => { clicked = request; } });
        findButton(tree).props.onClick();
        assert.equal(clicked, r);
        const again = customer.draftFromRequest(clicked, { ...profile, vehicle_size: size === 'sedan' ? 'truck' : 'sedan' });
        assert.equal(again.sizeId, size);
        assert.equal(again.vehicleYear, '2024');
        assert.equal(again.vehicleMake, 'Toyota');
        assert.equal(again.vehicleModel, 'Highlander');
        assert.equal(again.preferredDate, '');
        assert.ok(renderToStaticMarkup(React.createElement(summary.EstimatePanel, { draft: again })).includes(expected));
        assert.ok(renderToStaticMarkup(React.createElement(History, { requests: [r], onBookAgain() {} })).includes(`Book again · ${expected}`));
        await booking.submitBooking(again, pricing.DEFAULT_PRICE_BOOK, 'A');
        const payload = payloads.at(-1);
        assert.equal(payload.vehicle_size, size);
        assert.equal(payload.vehicle_model, 'Highlander');
        assert.equal(payload.estimate_subtotal, pricing.DEFAULT_PRICE_BOOK.pkg(service, size));
        assert.equal(payload.estimate_total, pricing.DEFAULT_PRICE_BOOK.pkg(service, size));
      }
    }
  } finally {
    priceModule.usePrices = originalPrices;
    attemptModule.submitReviewedRequest = originalSubmit;
  }
  console.log('PASS: four saved-profile sizes × two packages; rendered estimates, real Book Again button callback, exact past identity/size despite conflicting profile, fresh date, and captured fictional request payload match current rates. No provider calls.');
  localStorage.setItem('twofold-booking-draft', JSON.stringify(A)); localStorage.setItem('twofold-booking-step', '4');
  assertClean(booking.loadDraft('B')); assert.equal(localStorage.getItem('twofold-booking-draft'), null);
  booking.saveDraft(A, 'A'); booking.saveStep(4, 'A'); assert.equal(booking.loadDraft('A').name, A.name); assert.equal(booking.loadStep('A'), 4);
  actor = 'B'; token = 'token-B'; assertClean(booking.loadDraft('B')); assert.equal(booking.loadStep('B'), 0);
  assert.equal(booking.loadDraft('B').sizeId, 'suv2'); assert.equal(booking.loadDraft('B').packageId, 'precision');
  let html = render(); for (const key of privateKeys) assert.ok(!html.includes(A[key]));
  actor = null; assertClean(booking.loadDraft('guest'));
  const G = { ...A, name: 'SAME_GUEST', vehicleMake: 'GUEST_MAKE', vehicleModel: 'GUEST_MODEL' };
  booking.saveDraft(G, 'guest'); booking.saveStep(2, 'guest'); assert.equal(booking.loadDraft('guest').name, 'SAME_GUEST'); assert.equal(booking.loadStep('guest'), 2);
  actor = 'B'; assertClean(booking.loadDraft('B')); assert.notEqual(booking.loadDraft('B').name, G.name);
  loading = true; html = render(); assert.ok(html.includes('aria-busy')); assert.ok(!html.includes('GUEST_MAKE')); assert.ok(!html.includes('MAKE_A_ONLY')); loading = false;
  const BProfile = { full_name: 'PERSON_B', phone: 'PHONE_B', email: 'EMAIL_B', address_line: 'ADDRESS_B', city: '', zip: '', access_notes: '', vehicle_year: '', vehicle_make: 'MAKE_B', vehicle_model: 'MODEL_B', contact_preference: 'text', vehicle_size: 'suv2' };
  const filled = customer.fillFromProfile(booking.loadDraft('B'), BProfile); assert.equal(filled.name, BProfile.full_name); assert.equal(filled.vehicleMake, ''); assert.equal(filled.sizeId, 'suv2');
  await customer.saveRemoteDraft('A', A, 4); await customer.clearRemoteDraft('A'); await customer.saveProfile(BProfile, 'A'); assert.equal(writes.length, 0);
  actor = 'A'; token = 'token-A';
  const beforeReadWrites = writes.length;
  queryResult = null;
  readError = { code: 'fictional-database-error' };
  assert.deepEqual(await customer.readRemoteDraft('A'), { verified: false });
  readError = null;
  rejectRead = true;
  assert.deepEqual(await customer.readRemoteDraft('A'), { verified: false });
  rejectRead = false;
  queryResult = { draft: { name: 42 }, step: 0, updated_at: '2026-12-29' };
  assert.deepEqual(await customer.readRemoteDraft('A'), { verified: false });
  queryResult = null;
  assert.deepEqual(await customer.readRemoteDraft('A'), { verified: true, value: null });
  queryResult = { draft: A, step: 2, updated_at: '2026-12-29T12:00:00Z' };
  const found = await customer.readRemoteDraft('A');
  assert.equal(found.verified, true); assert.equal(found.value.draft.name, A.name);
  assert.equal(writes.length, beforeReadWrites);
  queryResult = null;
  const guardedPage = fs.readFileSync('src/pages/BookPage.tsx', 'utf8');
  assert.ok(guardedPage.includes('if (!result.verified)'));
  assert.ok(guardedPage.indexOf('if (!result.verified)') < guardedPage.indexOf('setSyncedUser(user.id)'));
  assert.ok(guardedPage.includes('if (user && syncedUser !== user.id) return;'));
  assert.ok(guardedPage.includes('if (syncedUser === user.id) clearRemoteDraft(user.id)'));
  console.log('PASS: failed, rejected, malformed, empty and found account reads distinguished; read fixtures make no writes; reset/success guards inspected.');
  let release;
  waitRead = new Promise((resolve) => { release = resolve; });
  const stale = customer.fetchRemoteDraft('A'); await Promise.resolve(); await Promise.resolve();
  actor = 'B'; token = 'token-B'; release({ data: { draft: A, step: 4, updated_at: '2026-12-27' }, error: null });
  assert.equal(await stale, null); waitRead = null; assert.ok(filters.some((filter) => filter[1] === 'user_id' && filter[2] === 'A'));
  actor = 'A'; token = 'token-A'; const error = await customer.signOutCustomer(); assert.ok(error); assert.equal(actor, 'A'); assert.equal(booking.loadDraft('A').name, A.name);
  await customer.saveRemoteDraft('A', A, 4); assert.equal(writes.length, 1); assert.equal(writes[0].row.user_id, 'A');
  actor = 'B'; token = 'token-B'; html = render(); for (const key of privateKeys) assert.ok(!html.includes(A[key]));
  const page = fs.readFileSync('src/pages/BookPage.tsx', 'utf8'); assert.ok(page.includes('if (!alive.current) return;')); assert.ok(page.includes('key={`${scope}:${search}`}')); assert.ok(page.includes('if (done || isolated || reviewSaved) return;')); assert.ok(page.includes('if (!isolated) clearDraft(scope)'));
  const guestBefore = sessionStorage.getItem('twofold-draft:guest');
  const guestStepBefore = sessionStorage.getItem('twofold-step:guest');
  actor = null;
  for (const width of [320, 390]) {
    const pending = renderToStaticMarkup(React.createElement(Book, { search: '?size=suv2&package=precision' }));
    assert.ok(pending.includes('Review saved'));
    assert.ok(pending.includes('Start separate'));
    assert.ok(pending.indexOf('Start separate') < pending.indexOf('New request estimate'));
    const newEstimate = pending.slice(pending.indexOf('New request estimate'));
    assert.ok(newEstimate.includes(load('@/data/catalog').getService('precision').name));
    assert.ok(newEstimate.includes('289'));
    assert.ok(!pending.includes('A few quick steps.'));
    assert.ok(pending.includes('Separate progress is lost on reload'));
    assert.ok(pending.includes('bg-ink p-4'));
    assert.ok(pending.includes('min-h-[44px] w-full whitespace-normal'));
    assert.ok(!pending.includes('aria-label="Booking steps"'));
    assert.ok(!pending.includes('Continue'));
    assert.ok(!pending.includes('finder-step'));
    assert.ok(pending.includes('289'), `Selected estimate at ${width}px fixture`);
    const { LanguageProvider } = load('@/lib/language');
    localStorage.setItem('twofold-language', 'es');
    const spanish = renderToStaticMarkup(React.createElement(LanguageProvider, null, React.createElement(Book, { search: '?size=suv2&package=precision' })));
    localStorage.removeItem('twofold-language');
    assert.ok(spanish.includes('Revisar guardado'));
    assert.ok(spanish.includes('Empezar separado'));
    assert.ok(!spanish.includes('Review saved'));
    assert.ok(!spanish.includes('Booking steps'));
    assert.ok(spanish.includes('289'));
    assert.ok(!spanish.includes('PERSON_A_ONLY'));
  }
  assert.equal(sessionStorage.getItem('twofold-draft:guest'), guestBefore);
  assert.equal(sessionStorage.getItem('twofold-step:guest'), guestStepBefore);
  const resumed = renderToStaticMarkup(React.createElement(Book, { search: '' }));
  assert.ok(resumed.includes('aria-label="Booking steps"'));
  assert.ok(page.includes('node.focus({ preventScroll: true })'));
  assert.equal((page.match(/focusChosenStep.current = true/g) || []).length, 2);
  console.log('PASS: pending choice excludes fields/navigation, keeps selected estimate and saved draft/step; ordinary resume remains ungated; both choices request non-scrolling focus. SSR/source fixtures, not browser width tests.');
  actor = 'A'; token = 'token-A';
  booking.saveDraft({ ...A, vehicleYear: '2026', condition: 'light', phone: '8635550100', email: '', city: 'Fixture City', zip: '33803', preferredDate: '2099-01-01', preferredWindow: 'morning' }, 'A');
  booking.saveStep(4, 'A');
  const effects = []; const updates = []; let finishSend; let profileSaves = 0; let draftDeletes = 0;
  const hooks = { useState: (initial) => [typeof initial === 'function' ? initial() : initial, (value) => updates.push(value)], useRef: (initial) => ({ current: initial }), useEffect: (effect) => effects.push(effect) };
  const mockCustomer = { ...customer, useCustomer: () => ({ user: { id: actor }, loading: false }), useProfile: () => ({ profile: null, loaded: false }), saveProfile: async () => { profileSaves++; }, clearRemoteDraft: async () => { draftDeletes++; } };
  const mockBooking = { ...booking, submitBooking: () => new Promise((resolve) => { finishSend = resolve; }) };
  const compiled = ts.transpileModule(page, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const scopedModule = { exports: {} };
  new Function('require', 'module', 'exports', compiled)((id) => id === 'react' ? hooks : id === '@/lib/customer' ? mockCustomer : id === '@/lib/booking' ? mockBooking : id === '@/lib/prices' ? { usePrices: () => load('@/lib/pricing').DEFAULT_PRICE_BOOK } : load(id), scopedModule, scopedModule.exports);
  const outer = scopedModule.exports.default({ search: '' }); const tree = outer.type(outer.props);
  const cleanup = effects[0]();
  function buttons(element) { if (!element || typeof element !== 'object') return []; const children = element.props?.children; return [...(element.type === 'button' ? [element] : []), ...(Array.isArray(children) ? children.flatMap(buttons) : buttons(children))]; }
  const sendButton = buttons(tree).find((button) => button.props.onClick?.name === 'submit'); assert.ok(sendButton);
  const sending = sendButton.props.onClick(); actor = 'B'; token = 'token-B'; cleanup(); finishSend({ reference: 'TF-ABC123' }); await sending;
  assert.equal(profileSaves, 0); assert.equal(draftDeletes, 0); assert.ok(!updates.some((value) => value && typeof value === 'object' && value.reference));
  assert.equal(booking.loadDraft('A').name, A.name);
  actor = 'A'; token = 'token-A'; let releaseProfile;
  waitRead = new Promise((resolve) => { releaseProfile = resolve; }); const staleProfile = customer.fetchProfile('A'); await Promise.resolve(); await Promise.resolve();
  actor = 'B'; token = 'token-B'; releaseProfile({ data: BProfile, error: null }); assert.equal(await staleProfile, null); waitRead = null;
  const authSource = ts.transpileModule(fs.readFileSync('src/lib/auth.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const authEffects = []; const authUpdates = []; let releaseInitial; let authEvent;
  const authHooks = { useState: (value) => [value, (next) => authUpdates.push(next)], useEffect: (effect) => authEffects.push(effect) };
  const authMock = { auth: { getSession: () => new Promise((resolve) => { releaseInitial = resolve; }), onAuthStateChange: (callback) => { authEvent = callback; return { data: { subscription: { unsubscribe() {} } } }; } } };
  const authModule = { exports: {} };
  new Function('require', 'module', 'exports', authSource)((id) => id === 'react' ? authHooks : { supabase: authMock }, authModule, authModule.exports);
  authModule.exports.useSession(); authEffects[0]();
  booking.saveDraft(G, 'guest'); localStorage.setItem('twofold-reviewed-attempt', 'opaque-pending-fixture');
  authEvent('SIGNED_IN', { user: { id: 'B' } });
  assert.equal(sessionStorage.getItem('twofold-draft:guest'), null); assert.equal(localStorage.getItem('twofold-reviewed-attempt'), 'opaque-pending-fixture');
  releaseInitial({ data: { session: { user: { id: 'A' } } }, error: null }); await Promise.resolve();
  assert.ok(!authUpdates.some((value) => value?.user?.id === 'A'));
  authEvent('SIGNED_OUT', null); assertClean(booking.loadDraft('guest'));
  console.log('PASS: legacy removal; A→signed out→B; same-actor and guest refresh; guest→account without adoption; selected service/size retention; auth-loading and B rendered HTML contains no A fields; stale remote response suppression; wrong-actor remote writes/delete/profile refused; sign-out failure; keyed send callback cannot confirm/save/delete after unmount; stale profile; auth-event race and guest clearing preserve pending marker. No actual API calls or browser tests.');
})().catch((error) => { console.error(error); process.exitCode = 1; });
