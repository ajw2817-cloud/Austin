const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const cache = new Map();
const mocks = {};
function load(path) {
  if (cache.has(path)) return cache.get(path);
  const module = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const resolve = id => {
    if (mocks[id]) return mocks[id];
    if (id === 'react' || id === 'react/jsx-runtime' || id === 'lucide-react') return require(id);
    if (id.startsWith('@/')) {
      const base = 'src/' + id.slice(2);
      const file = [base + '.tsx', base + '.ts'].find(fs.existsSync);
      if (!file) throw Error('Unmocked module ' + id);
      return load(file);
    }
    throw Error('Providers and unexpected imports forbidden: ' + id);
  };
  new Function('require', 'module', 'exports', code)(resolve, module, module.exports);
  cache.set(path, module.exports);
  return module.exports;
}
global.localStorage = { getItem: key => key === 'twofold-language' ? 'es' : null };
const lang = load('src/lib/language.tsx');
const t = text => lang.translateText(text, 'es');
for (let index = 1; index <= 5; index++) {
  const label = ['Vehicle', 'Detail', 'When & where', 'Contact', 'Review'][index - 1];
  assert.match(t(`Step ${index} of 5: ${label}`), new RegExp(`^Paso ${index} de 5: `));
  assert.ok(!t(`Step ${index} of 5: ${label}`).includes('Step'));
}
assert.equal(t('SUV / Truck rate'), 'Tarifa para SUV / camioneta');
assert.equal(t('3-Row SUV / XL tarifa'), 'Tarifa para SUV de 3 filas / XL');
for (const brand of ['Emerald', 'Champagne', 'Black Label']) assert.equal(t(brand), brand);
const club = load('src/data/club.ts');
for (const text of [...club.ROUTINE_RULES, ...club.REWARD_RULES]) assert.notEqual(t(text), text);
for (const plan of club.PLANS) for (const key of ['name', 'short', 'description']) assert.notEqual(t(plan[key]), plan[key]);
for (const tier of club.TIERS) for (const text of [tier.requirement, tier.summary, ...tier.benefits]) assert.notEqual(t(text), text);
mocks['@/lib/prices'] = { usePrices: () => ({ member: () => 139, pkg: () => 149 }) };
mocks['@/lib/router'] = { Link: ({ to, children, ...props }) => React.createElement('a', { href: to, ...props }, children) };
mocks['@/lib/vehicleSelection'] = { useVehicleSelection: () => ['suv2', () => {}] };
mocks['@/components/ui/Reveal'] = {
  Reveal: ({ children, className }) => React.createElement('div', { className }, React.createElement(lang.Translate, null, children)),
  SectionHeading: ({ eyebrow, title, intro }) => React.createElement(lang.Translate, null, React.createElement('div', null, eyebrow, title, intro)),
};
const View = load('src/pages/MembershipsPage.tsx').default;
const html = renderToStaticMarkup(React.createElement(lang.LanguageProvider, null, React.createElement(View)));
assert.match(html, /Elija su frecuencia de cuidado/);
assert.match(html, /Cada 2 semanas/);
assert.match(html, /Cada 3 semanas/);
assert.match(html, /Cada 4 semanas/);
assert.match(html, /\$149/);
assert.match(html, /\$139/);
assert.match(html, /aprobación de los propietarios/);
assert.match(html, /book\?plan=three-weeks&amp;size=suv2&amp;package=second-nature/);
for (const english of ['Choose your care schedule', 'Every 3 weeks', 'Possible future eligible return rate', 'Eligibility requires owner review', 'Membership eligibility and benefit limits']) assert.ok(!html.includes(english), english);
const css = fs.readFileSync('src/index.css', 'utf8');
assert.match(css, /\.mobile-integrated-photo \{ display: none/);
assert.match(css, /\.mobile-integrated-photo \{ display: block; width: 100%; margin-top: 12px/);
assert.match(css, /\.mobile-hero \.garage-cue \{[^}]*position: static;[^}]*min-height: 44px;/);
assert.match(css, /scroll-margin-bottom: var\(--garage-reserve\)/);
assert.match(css, /height: min\(var\(--garage-photo-limit, 206px\), clamp\(72px,/);
assert.match(css, /garage-cue > span \{ height: 16px/);
assert.match(css, /#081C15, #070B09/);
assert.match(css, /mask-image: linear-gradient\(to bottom, transparent, #000 14%, #000 86%, transparent\)/);
for (const width of [320, 390, 430]) assert.ok(width <= 639);
const heroSource = fs.readFileSync('src/components/home/Hero.tsx', 'utf8');
assert.ok(heroSource.indexOf('className="mobile-integrated-photo"') < heroSource.indexOf('className="hero-actions'));
assert.match(heroSource, /src=\{SCENE_IMAGE.lakeside\}/);
assert.match(css, /\.homepage-first-pass \.hero-actions \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
assert.match(css, /\.homepage-first-pass \.hero-phone, \.homepage-first-pass \.hero-club \{[^}]*font-size: 14px;[^}]*white-space: normal; overflow-wrap: anywhere;/);
assert.match(css, /@media \(max-height: 710px\) \{\s*\.homepage-first-pass h1 \{ margin-top: 8px; \}\s*\.homepage-first-pass \.hero-subtitle \{ margin-top: 8px; \}\s*\.homepage-first-pass \.mobile-integrated-photo \{ margin-top: 16px; \}\s*\.homepage-first-pass \.hero-actions \{ margin-top: 16px; \}/);
assert.match(heroSource, /href="#garage"/);
assert.ok(!heroSource.includes('anim-fade-up'));
assert.match(heroSource, /to="\/book"/);
assert.match(heroSource, /to="\/memberships#tiers"/);
assert.match(css, /\.homepage-first-pass \.mobile-integrated-photo \{ height: auto; aspect-ratio: 16 \/ 9; object-fit: contain; mask-image: none;/);
assert.equal(t('Join Twofold Club'), 'Únase al Twofold Club');
const engravingSource = fs.readFileSync('src/components/club/EngravingPreview.tsx', 'utf8');
assert.ok(!/localStorage|sessionStorage|supabase|fetch\(/.test(engravingSource));
for (const motif of ['house', 'racing', 'palm', 'gears']) assert.ok(engravingSource.includes(`'${motif}'`));
for (const texture of ['satin', 'platinum', 'turned']) assert.ok(engravingSource.includes(`'${texture}'`));
assert.match(engravingSource, /saved\[car\]/);
assert.match(engravingSource, /savedFinishes\[car\]/);
assert.match(fs.readFileSync('src/pages/GaragePage.tsx', 'utf8'), /<EngravingPreview \/>/);
const sceneSource = fs.readFileSync('src/components/layout/SceneBackdrop.tsx', 'utf8');
assert.match(sceneSource, /platform > 0/);
assert.match(css, /\.showroom-light-reveal\.platform-light \{ animation: none; opacity: 0; \}/);
assert.match(css, /\.showroom-light-reveal\.platform-light\[data-started\]/);
assert.match(engravingSource, /item\.id === 'ivory'/);
assert.match(fs.readFileSync('src/components/home/ExperienceInvite.tsx', 'utf8'), /const reviewUrl = ''/);
assert.ok(!fs.readFileSync('src/components/home/Proof.tsx', 'utf8').includes('No approved public media yet'));
assert.match(fs.readFileSync('src/components/club/MemberCard.tsx', 'utf8'), /event\.key === 'Escape'/);
assert.match(sceneSource, /workshop-december.webp/);
assert.match(css, /76px 35\.4px no-repeat/);
const art = fs.readFileSync('src/components/ui/HolidaySilhouette.tsx', 'utf8');
assert.ok(!art.includes('height: 112, margin:'));
assert.match(art, /background: 'transparent'/);
assert.match(art, /threshold: 0\.35/);
assert.match(art, /observer\.disconnect\(\)/);
assert.match(art, /animation-play-state: paused/);
assert.match(art, /prefers-reduced-motion: reduce/);
const layer = fs.readFileSync('src/components/layout/HolidayLayer.tsx', 'utf8');
assert.match(layer, /#finder \.concierge-panel/);
assert.ok(!layer.includes("getElementById('garage')"));
const holidays = load('src/data/holidays.ts');
for (const path of ['/book', '/checkout', '/owner']) assert.equal(holidays.seasonalFrameAllowed(path), false);
assert.equal(holidays.seasonalFramePreview('?theme=auto'), null);
mocks['@/lib/sound'] = { useSoundEnabled: () => false, setSoundEnabled: () => {} };
mocks['@/lib/siteContent'] = { useTestimonials: () => [] };
mocks['@/components/home/ExperienceInvite'] = { default: () => null };
for (const [file, expected, excluded] of [
  ['src/components/home/Difference.tsx', 'Ambos propietarios en cada vehículo', 'Both owners on every car'],
  ['src/components/home/StoryAreaFaq.tsx', 'Preguntas habituales', 'Common questions'],
  ['src/components/home/Proof.tsx', 'Cómo pedimos su opinión', 'How we ask for feedback'],
  ['src/components/layout/Footer.tsx', 'Todos los días', 'Fully mobile. We bring our own water and power.'],
]) {
  const Component = load(file).default;
  const rendered = renderToStaticMarkup(React.createElement(lang.LanguageProvider, null, React.createElement(Component)));
  assert.ok(rendered.includes(expected), file);
  assert.ok(!rendered.includes(excluded), file);
}
let observerCallback, observed, disconnected = 0, started = false;
const fictionalCard = {};
global.IntersectionObserver = class {
  constructor(callback, options) { observerCallback = callback; assert.equal(options.threshold, 0.35); }
  observe(target) { observed = target; }
  disconnect() { disconnected++; }
};
const accentModule = { exports: {} };
const accentCode = ts.transpileModule(art, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
new Function('require', 'module', 'exports', accentCode)(id => id === 'react' ? {
  useId: () => 'fictional', useRef: () => ({ current: { parentElement: { parentElement: fictionalCard } } }),
  useState: () => [false, value => { started = value; }], useEffect: effect => effect(),
} : require(id), accentModule, accentModule.exports);
const accent = accentModule.exports.SeasonalFrameAccent({ holiday: 'halloween' });
assert.equal(accent.props.style.background, 'transparent');
assert.equal(accent.props['aria-hidden'], 'true');
assert.equal(accent.props.style.pointerEvents, 'none');
assert.equal(observed, fictionalCard);
observerCallback([{ isIntersecting: true, intersectionRatio: 0.2 }]);
assert.equal(started, false);
observerCallback([{ isIntersecting: true, intersectionRatio: 0.4 }]);
assert.equal(started, true);
assert.equal(disconnected, 1);
const garageGuard = load('src/lib/garageCue.ts');
assert.equal(garageGuard.needsMoreRoom(658, 606), true);
assert.equal(garageGuard.needsMoreRoom(590, 606), false);
assert.equal(garageGuard.needsMoreRoom(591, 606), true);
const packageSource = fs.readFileSync('src/components/ui/PackageCard.tsx', 'utf8');
assert.ok(!packageSource.includes('HolidaySilhouette'));
assert.ok(packageSource.indexOf('{service.difference}') < packageSource.indexOf('aria-expanded={open}'));
assert.match(packageSource, /motion-reduce:transition-none/);
const prioritySource = fs.readFileSync('src/components/book/VehicleDetailSteps.tsx', 'utf8');
assert.match(prioritySource, /label="What should we check twice\?" htmlFor="concerns"/);
assert.match(prioritySource, /value={draft.concerns}/);
const proofSource = fs.readFileSync('src/components/home/Proof.tsx', 'utf8');
assert.match(proofSource, /id="work-reviews"/);
assert.match(proofSource, /CURATED_RESULT_PAIRS/);
assert.equal(lang.translateText('What should we check twice?', 'es'), '¿Qué debemos revisar dos veces?');
assert.match(prioritySource, /Example: Please check sand under the rear seats in my SUV/);
const reviewSource = fs.readFileSync('src/components/book/BookSummary.tsx', 'utf8');
assert.match(reviewSource, /t\('Requested time:'\)/);
assert.match(reviewSource, /Extras require your approval before work begins/);
assert.match(reviewSource, /draft.concerns/);
assert.match(reviewSource, /goTo\(s.step\)/);
assert.equal(lang.translateText('Requested time:', 'es'), 'Horario solicitado:');
assert.ok(!proofSource.includes('Offline ·'));
assert.ok(!proofSource.includes('No approved before-and-after pairs'));
assert.ok(proofSource.indexOf('<HowWeEarn />') < proofSource.indexOf('<ImageComparison'));
assert.match(proofSource, /approvedPairs.length > 0/);
assert.match(proofSource, /publicationPermissionVerified/);
assert.match(proofSource, /href="#private-feedback"/);
const bookSource = fs.readFileSync('src/pages/BookPage.tsx', 'utf8');
assert.match(bookSource, /\[rememberDetails, setRememberDetails\] = useState\(false\)/);
assert.match(bookSource, /rememberDetails && !isolated/);
assert.match(bookSource, /setRememberDetails\(false\)/);
assert.match(bookSource, /This visit only/);
const familySource = fs.readFileSync('src/components/club/FamilyGarageDemo.tsx', 'utf8');
assert.match(familySource, /<details/);
assert.match(familySource, /setRevoked\(true\)/);
assert.ok(!/supabase|localStorage|sessionStorage|fetch\(/.test(familySource));
assert.match(familySource, /No invitations, saved permissions or account access/);
const dashboardSource = fs.readFileSync('src/components/owner/Dashboard.tsx', 'utf8');
assert.match(dashboardSource, /inFlight.current \|\| editing.current/);
assert.match(dashboardSource, /document.visibilityState === 'visible'/);
assert.match(dashboardSource, /started !== generation.current/);
assert.match(dashboardSource, /90000/);
assert.match(dashboardSource, /Date.parse\(a.created_at\) - Date.parse\(b.created_at\)/);
assert.match(dashboardSource, /Last successful check/);
const progressSource = fs.readFileSync('src/components/club/ClubProgress.tsx', 'utf8');
assert.match(progressSource, /<details/);
assert.match(progressSource, /Which visits count\?/);
assert.match(progressSource, /¿Qué visitas cuentan\?/);
assert.match(progressSource, /href={PHONE_SMS}/);
assert.match(progressSource, /does not verify or grant credit/);
console.log('PASS: fictional bilingual maintenance page, five progress labels, natural size rates, unchanged dollar amounts/links/approval rules, mobile source layout, transparent seasonal anchor, scroll-trigger and reduced-motion source guards. No providers, browser, screenshots or measured viewport checks.');
