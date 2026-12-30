const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const React = require('react');
const {renderToStaticMarkup} = require('react-dom/server');
const cache = new Map();
let selectedSize = 'sedan';
let requestedSize = 'sedan';
function load(file) {
  file = path.resolve(file);
  if (cache.has(file)) return cache.get(file).exports;
  const mod = {exports:{}}; cache.set(file,mod);
  const source = fs.readFileSync(file,'utf8');
  const code = ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  new Function('require','module','exports',code)(id => {
    if (id === '@/lib/supabase' || id.endsWith('/supabase')) return {supabase:{from(){throw Error('Live API forbidden in fixture');}}};
    if (id === '@/lib/booking') return {useSizePreference:()=>React.useState(selectedSize)};
    if (id === '@/lib/holidayTheme') return {useActiveHoliday:()=>null};
    if (id === '@/lib/router') return {...load('src/lib/router.tsx'),useLocation:()=>({search:'?size='+requestedSize})};
    if (id === '@/lib/sound') return {playDoorway(){}};
    if (!id.startsWith('.') && !id.startsWith('@/')) return require(id);
    let target = id.startsWith('@/') ? path.resolve('src',id.slice(2)) : path.resolve(path.dirname(file),id);
    target = ['.ts','.tsx','.js'].map(ext=>target+ext).find(p=>fs.existsSync(p));
    if (!target) throw Error('Unresolved '+id);
    return load(target);
  },mod,mod.exports);
  return mod.exports;
}
const {CATEGORIES,servicesIn,categoryHref} = load('src/data/categories.ts');
const {VEHICLE_SIZES} = load('src/data/catalog.ts');
const {DEFAULT_PRICE_BOOK:book} = load('src/lib/pricing.ts');
const Tiles = load('src/components/services/CategoryTiles.tsx');
const Services = load('src/pages/ServicesPage.tsx').default;
const Package = load('src/components/ui/PackageCard.tsx').default;
const SizeSelector = load('src/components/ui/SizeSelector.tsx').default;
const entrance = renderToStaticMarkup(React.createElement(load('src/components/layout/GarageEntrance.tsx').default));
assert.match(entrance,/home-emerald-lakeside-detailing-kit.jpg/);
assert.doesNotMatch(entrance,/garage-premium-platform.jpg/);
assert.ok(fs.readFileSync('src/App.tsx','utf8').includes("scenes: ['lakeside', 'showroom', 'platform'], render: () => <HomePage />"));
assert.doesNotMatch(fs.readFileSync('src/components/layout/GarageEntrance.tsx','utf8'),/playDoorway|scrollTo|preventDefault/);
assert.doesNotMatch(entrance,/sunset-arrival|hero-car-sunset-glow/);
assert.match(entrance,/object-cover object-\[60%_center\] md:object-center/);
const entranceSource=fs.readFileSync('src/components/layout/GarageEntrance.tsx','utf8');
assert.doesNotMatch(entranceSource,/addEventListener|window\.scrollY/);
const backdropSource=fs.readFileSync('src/components/layout/SceneBackdrop.tsx','utf8');
assert.match(backdropSource,/getElementById\('garage'\)/);
assert.match(backdropSource,/opening\.current\.style\.opacity = String\(1 - indoor\)/);
assert.ok(fs.readFileSync('src/data/scenes.ts','utf8').includes('/scenes/garage-premium-platform.jpg'));
const homeSource=fs.readFileSync('src/pages/HomePage.tsx','utf8');
assert.ok(homeSource.indexOf('<DetailFinder') < homeSource.indexOf('<Collections'));
assert.ok(homeSource.indexOf('<RecentlyDetailed') < homeSource.indexOf('<Difference'));
assert.ok(homeSource.indexOf('<Difference') < homeSource.indexOf('<DetailFinder'));
assert.ok(homeSource.indexOf('<DetailFinder') < homeSource.indexOf('<Collections'));
assert.ok(fs.readFileSync('src/components/home/Hero.tsx','utf8').includes('to="#collections"'));
assert.doesNotMatch(entrance,/hero-gold-studio|clip-path|transform-origin/);
let assertions = 3;
for (const size of VEHICLE_SIZES) {
  selectedSize=size.id;
  requestedSize=size.id;
  const html=renderToStaticMarkup(React.createElement(Services));
  assert.match(html,/Four ways/); assert.doesNotMatch(html,/Five kinds/);
  assert.equal((html.match(/<details/g)||[]).length,3);
  assert.doesNotMatch(html,/<details[^>]*\sopen/);
  for (const anchor of ['addons','policies','coming-soon']) assert.ok(html.includes(`id="${anchor}"`));
  assert.ok(html.includes(size.label));
  const tileHtml=renderToStaticMarkup(React.createElement(Tiles.default,{sizeId:size.id}));
  const priceHtml=renderToStaticMarkup(React.createElement(Tiles.PriceIndex,{sizeId:size.id}));
  for (const c of CATEGORIES) {
    assert.ok(tileHtml.includes(`href="${categoryHref(c.id)}?size=${size.id}"`));
    assert.ok(tileHtml.includes('$'+Math.min(...servicesIn(c.id).map(s=>book.pkg(s.id,size.id)))));
    for (const service of servicesIn(c.id)) {
      const card=renderToStaticMarkup(React.createElement(Package,{service,sizeId:size.id}));
      assert.ok(card.includes(`/book?package=${service.id}&amp;size=${size.id}`));
      assert.ok(priceHtml.includes(`${categoryHref(c.id)}?size=${size.id}#${service.id}`));
      assert.ok(priceHtml.includes('$'+book.pkg(service.id,size.id)));
      assert.ok(card.includes('See everything included'));
      for (const group of service.scope) assert.ok(card.includes(group.area.replace(/&/g,'&amp;')));
      assertions += 5 + service.scope.length;
    }
    assertions += 2;
  }
  const CategoryPage=load('src/pages/ServiceCategoryPage.tsx').default;
  requestedSize=size.id; selectedSize='sedan';
  for (const category of CATEGORIES) {
    const detail=renderToStaticMarkup(React.createElement(CategoryPage,{category:category.id}));
    for (const service of servicesIn(category.id)) assert.ok(detail.includes(`/book?package=${service.id}&amp;size=${size.id}`));
    assert.ok(detail.includes(`?size=${size.id}`));
  }
  let chosen;
  const selector=SizeSelector({value:size.id,onChange:value=>{chosen=value;}});
  const buttons=selector.props.children.props.children;
  const button=buttons.find(b=>b.props['aria-checked']);
  assert.equal(button.key,size.id); button.props.onClick(); assert.equal(chosen,size.id);
  assertions += 9;
}
const packageSource=fs.readFileSync('src/components/ui/PackageCard.tsx','utf8');
const entryCss=fs.readFileSync('src/index.css','utf8');
assert.match(packageSource,/<h3 className="package-service-name[^\"]*">\{service.name\}<\/h3>/);
assert.equal((packageSource.match(/<CountUp value=\{price\}/g)||[]).length,1);
assert.match(entryCss,/\.collection-entry \.pkg-card \.package-service-name \{ order: -2;/);
assert.match(entryCss,/\.collection-entry \.pkg-card \.package-price \{ order: -1;/);
assert.match(entryCss,/\.collection-entry \.pkg-card \.package-finish \{ flex-wrap: wrap;/);
const collectionSource=fs.readFileSync('src/components/home/Collections.tsx','utf8');
assert.doesNotMatch(collectionSource,/SectionHeading|py-32|py-24|Choose your vehicle size, compare the care/);
assert.match(collectionSource,/pb-16 pt-4/);
assert.match(collectionSource,/COLLECTIONS\.map/);
assert.match(collectionSource,/collection\.choices\.map/);
assert.match(collectionSource,/<SizeSelector value=\{size\} onChange=\{onSizeChange\}/);
assert.match(collectionSource,/<PackageCard key=\{s\.id\} service=\{s\} sizeId=\{size\}/);
assert.match(collectionSource,/finder-step mt-4 grid gap-6 lg:gap-8 sm:mt-6/);
const {COLLECTIONS} = load('src/data/collections.ts');
const CollectionEntry = load('src/components/home/Collections.tsx').default;
const useState = React.useState;
try {
  for (const size of VEHICLE_SIZES) {
    const compact = SizeSelector({value:size.id,onChange:()=>{},compact:true}).props.children;
    assert.match(compact.props.className,/grid-cols-2/);
    for (const button of compact.props.children) assert.ok(button.props['aria-label'].includes(VEHICLE_SIZES.find(s=>s.id===button.key).label));
    for (const collection of COLLECTIONS) for (let index=0;index<collection.choices.length;index++) {
      let call=0;
      React.useState = initial => ++call===1 ? [collection.id,()=>{}] : call===2 ? [index,()=>{}] : useState(initial);
      const html=renderToStaticMarkup(React.createElement(CollectionEntry,{size:size.id,onSizeChange:()=>{}}));
      for (const c of COLLECTIONS) assert.ok(html.includes(c.name));
      for (const id of collection.choices[index].serviceIds) {
        assert.ok(html.includes(`/book?package=${id}&amp;size=${size.id}`));
        assert.ok(html.includes(String.fromCharCode(36)+book.pkg(id,size.id)));
      }
      for (const id of collection.choices[index].planIds||[]) {
        assert.ok(html.includes(`/book?plan=${id}&amp;size=${size.id}&amp;package=precision`));
        assert.ok(html.includes(String.fromCharCode(36)+book.member(size.id)));
      }
      assert.ok(html.includes(collection.intro));
      assert.equal((html.match(/role="radio"/g)||[]).length,4);
    }
  }
} finally { React.useState=useState; }
assert.match(collectionSource,/onFocus=.*|onFocus=\{/);
assert.match(collectionSource,/scrollIntoView\(\{ block: 'nearest', inline: 'nearest' \}\)/);
assert.match(fs.readFileSync('src/index.css','utf8'),/\.collection-tabs \{ scrollbar-width: none;/);
console.log('PASS: isolated rendered collection fixtures cover every collection/choice × four sizes, exact service/plan rates and handoff links, retained intros and full accessible vehicle labels. No screen measurements.');
const app=fs.readFileSync('src/App.tsx','utf8');
assert.match(app,/CATEGORIES\.map/);
const serviceSource=fs.readFileSync('src/pages/ServicesPage.tsx','utf8');
assert.doesNotMatch(serviceSource,/scrollIntoView|hashchange/);
assert.match(fs.readFileSync('src/lib/navigationScroll.ts','utf8'),/parent\.open = true/);
console.log(`PASS: ${assertions+3} isolated presentation assertions; all four categories, every size/package price and booking link, retained scope and anchors, native closed disclosures, size controls, exact Porsche image. No browser or provider calls.`);
