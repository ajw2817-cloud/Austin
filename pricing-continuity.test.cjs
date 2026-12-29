const assert = require('node:assert/strict');
const fs = require('node:fs');
const React = require('react');
const { renderToStaticMarkup: render } = require('react-dom/server');
const harness = fs.readFileSync('services-presentation.test.cjs', 'utf8').split('const {CATEGORIES,servicesIn,categoryHref}')[0];
const mocked = 'let fixtureBook;\n' + harness.replace("if (id === '@/lib/booking')", "if (id === '@/lib/prices') return {usePrices:()=>fixtureBook};\n    if (id === '@/lib/booking')");
const {load, select, setBook} = new Function('require', mocked + '\nreturn {load,setBook:book=>{fixtureBook=book;},select:(preferred,requested)=>{selectedSize=preferred;requestedSize=requested;}};')(require);
const {VEHICLE_SIZES,getService} = load('src/data/catalog.ts');
const {PLANS} = load('src/data/club.ts');
const {makePriceBook} = load('src/lib/pricing.ts');
const Package = load('src/components/ui/PackageCard.tsx').default;
const Plan = load('src/components/ui/PlanCard.tsx').default;
const Compare = load('src/components/services/PrecisionCompare.tsx').default;
const Memberships = load('src/pages/MembershipsPage.tsx').default;
const Maintenance = load('src/components/club/MaintenanceChoices.tsx').default;
function assertRoutineRates(markup, book, sizeId) {
 const standard = markup.indexOf(String.fromCharCode(36)+book.pkg('second-nature',sizeId));
 const future = markup.indexOf('Possible future eligible return rate:');
 assert.ok(standard >= 0 && future > standard);
 assert.ok(markup.slice(future).includes(String.fromCharCode(36)+book.member(sizeId)+'/visit before tax'));
 assert.ok(markup.includes('subject to owner approval and existing eligibility rules'));
}
const Seasonal = load('src/components/home/FloridaSeasons.tsx').default;
const {useVehicleSelection} = load('src/lib/vehicleSelection.ts');
function Selection(){ const [id] = useVehicleSelection(); return React.createElement('span',null,id); }
let checks = 0;
for (const overrides of [{}, {'member.suv':177,'pkg.precision.suv':333,'pkg.precision-plus.suv':444,'pkg.second-nature.suv':199}]) {
 const book = makePriceBook(overrides);
 if (overrides['member.suv']) {
  for (const id of ['suv2','truck']) {
   assert.equal(book.member(id),177);
   assert.equal(book.pkg('second-nature',id),199);
   assert.equal(book.pkg('precision',id),333);
   assert.equal(book.pkg('precision-plus',id),444);
  }
 }
 setBook(book);
 const html = element => render(element);
 for(const size of VEHICLE_SIZES){
  select('sedan',size.id);
  assert.equal(render(React.createElement(Selection)),`<span>${size.id}</span>`);
  assertRoutineRates(html(React.createElement(Maintenance,{sizeId:size.id})),book,size.id);
  const membership = html(React.createElement(Memberships));
  assert.ok(membership.includes(`package=second-nature&amp;size=${size.id}`));
  for(const plan of PLANS){
   const card = html(React.createElement(Plan,{plan,sizeId:size.id}));
   assertRoutineRates(card,book,size.id);
   assert.ok(!card.includes('line-through'));
   const href = `/book?plan=${plan.id}&amp;size=${size.id}&amp;package=precision`;
   const original = React.useState;
   let scheduled;
   try {
    React.useState = initial => initial === PLANS[1].id ? [plan.id,()=>{}] : original(initial);
    scheduled = html(React.createElement(Memberships));
   } finally { React.useState = original; }
   assert.ok(card.includes(href)); assert.ok(scheduled.includes(href));
   assert.ok(scheduled.includes(`/book?plan=${plan.id}&amp;size=${size.id}&amp;package=second-nature`));
   assert.ok(new RegExp(`<input(?=[^>]*value="${plan.id}")(?=[^>]*checked="")[^>]*>`).test(scheduled));
   checks+=2;
   assert.ok(card.includes('$'+book.member(size.id)));
   assert.ok(card.includes('$'+book.pkg('second-nature',size.id)));
   assert.ok(card.includes('initial detail quoted separately'));
   assert.ok(card.includes('no subscription')); checks+=6;
  }
  for(const id of ['precision','precision-plus']){
   const card=html(React.createElement(Package,{service:getService(id),sizeId:size.id}));
   assert.ok(card.includes(`/memberships?size=${size.id}#maintenance`));
   assertRoutineRates(card,book,size.id);
   assert.ok(card.includes(String.fromCharCode(36)+book.member(size.id)+'/visit'));
   assert.ok(card.includes(`package=${id}&amp;size=${size.id}`)); checks+=3;
  }
  const comparison=html(React.createElement(Compare,{sizeId:size.id}));
  for(const id of ['precision','precision-plus']){
   assert.ok(comparison.includes('$'+book.pkg(id,size.id)));
   assert.ok(comparison.includes(`package=${id}&amp;size=${size.id}`)); checks+=2;
  }
  assert.ok(comparison.includes(`$${book.pkg('precision-plus',size.id)-book.pkg('precision',size.id)} more`));
  const seasonal=html(React.createElement(Seasonal,{sizeId:size.id}));
  assert.ok(seasonal.includes(`?size=${size.id}#`));
  checks++;
 }
}
for(const [preferred,requested,expected] of [['suv2','', 'suv2'],['truck','invalid','truck'],['invalid','','sedan'],['suv3','sedan','sedan']]){
 select(preferred,requested); assert.equal(render(React.createElement(Selection)),`<span>${expected}</span>`); checks++;
}
const originalUseState=React.useState;
let chosen=null;
try {
 React.useState=initial => initial===null ? [chosen,next=>{chosen=next;}] : [typeof initial==='function'?initial():initial,()=>{}];
 select('sedan','suv2');
 let [size,choose]=useVehicleSelection(); assert.equal(size,'suv2');
 choose('truck'); [size]=useVehicleSelection(); assert.equal(size,'truck');
 select('sedan','suv3'); [size]=useVehicleSelection(); assert.equal(size,'suv3'); checks+=3;
} finally { React.useState=originalUseState; }
console.log(`PASS: ${checks} selected-size continuity checks using exact source, four sizes, three schedules, overrides and stale/missing preferences. SSR/mocks only; no live calls.`);
