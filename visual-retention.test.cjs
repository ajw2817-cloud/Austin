const assert = require('node:assert/strict');
const fs = require('node:fs');
const React = require('react');
const {renderToStaticMarkup:render} = require('react-dom/server');
const harness = fs.readFileSync('services-presentation.test.cjs','utf8').split('const {CATEGORIES,servicesIn,categoryHref}')[0];
const mocked = 'let fixtureBook;\n' + harness.replace("return {useSizePreference:()=>React.useState(selectedSize)};", "return {...load('src/lib/booking.ts'),useSizePreference:()=>React.useState(selectedSize)};").replace("if (id === '@/lib/booking')", "if (id === '@/lib/lookup') return {fetchModels:async()=>['K5'],lookupAddress:async()=>[]};\n    if (id === '@/lib/prices') return {usePrices:()=>fixtureBook};\n    if (id === '@/lib/booking')");
const {load,setBook} = new Function('require',mocked+'\nreturn {load,setBook:value=>{fixtureBook=value;}};')(require);
const {VEHICLE_SIZES,getService} = load('src/data/catalog.ts');
const {PLANS,ROUTINE_RULES,TIERS} = load('src/data/club.ts');
const {makePriceBook,money} = load('src/lib/pricing.ts');
const Choices = load('src/components/club/MaintenanceChoices.tsx').default;
const Standard = load('src/components/home/Difference.tsx').default;
const Spotlight = load('src/components/club/MembershipSpotlight.tsx').default;
const Value = load('src/components/home/ValueCompare.tsx').default;
const Package = load('src/components/ui/PackageCard.tsx').default;
const TierCards = load('src/components/club/TierCards.tsx').default;
const {EMPTY_DRAFT,stepErrors,needsAssessment}=load('src/lib/booking.ts');
const Summary=load('src/components/book/BookSummary.tsx');
const Intake=load('src/components/book/VehicleDetailSteps.tsx');
const Contact=load('src/components/book/ScheduleContactSteps.tsx');
setBook(makePriceBook({}));
for(const size of VEHICLE_SIZES) {
 const draft={...EMPTY_DRAFT,vehicleYear:'2024',vehicleMake:'Kia',vehicleModel:'K5',sizeId:size.id,condition:'heavy',specialMaterials:true,conditionFlags:['pet-hair','stains','odor','sand','other'],packageId:'precision',planId:PLANS[1].id,concerns:'Matte finish, satin wrap and PPF; delicate cabin surfaces'};
 for(const [View,props] of [[Intake.VehicleStep,{update:()=>{},errors:{condition:'Choose condition'}}],[Intake.DetailStep,{update:()=>{},errors:{}}],[Contact.ScheduleStep,{update:()=>{},errors:{preferredDate:'Choose date'}}],[Contact.ContactStep,{update:()=>{},errors:{name:'Enter your name'}}],[Summary.ReviewStep,{goTo:()=>{}}]]) {
  const html=render(React.createElement(View,{draft,...props}));
  assert.ok(!html.includes('request-check'));
  if(View===Summary.ReviewStep) {assert.ok(html.includes('Kia K5')); assert.ok(html.includes('Matte finish')); assert.ok(html.includes('delicate finishes noted'));}
 }
 const estimate=render(React.createElement(Summary.EstimatePanel,{draft}));
 assert.ok(estimate.includes(money(makePriceBook({}).pkg('precision',size.id))));
 assert.ok(estimate.includes('Price breakdown &amp; terms'));
 assert.ok(estimate.includes('Routine Care interest'));
 assert.ok(!estimate.includes('<details open'));
 assert.ok(needsAssessment(draft));
}
for(let step=0;step<4;step++) assert.ok(Object.keys(stepErrors(step,EMPTY_DRAFT)).length>0);
const confirmation=render(React.createElement(Summary.Confirmation,{reference:'TF-ABC123',name:'Fixture',assessment:true}));
assert.equal((confirmation.match(/\brequest-check\b/g)||[]).length,1);
assert.ok(confirmation.includes('Request received'));
assert.ok(confirmation.includes('TF-ABC123'));
assert.ok(confirmation.includes('not confirmed yet'));
const pageSource=fs.readFileSync('src/pages/BookPage.tsx','utf8');
assert.ok(pageSource.indexOf("if ('error' in result)")<pageSource.indexOf('setDone({ reference: result.reference'));
assert.ok(pageSource.includes('if (done)'));
assert.ok(pageSource.includes('aria-current={i === step'));
const Finder = load('src/components/home/DetailFinder.tsx').default;
for (const size of VEHICLE_SIZES) {
 for (const need of ['both','interior','exterior','maintain']) {
  for (const condition of ['light','moderate','heavy']) {
   for (const editing of [null,1,2,...(need === 'exterior' ? [] : [3])]) {
    setBook(makePriceBook({}));
    const prior=React.useState;
    let index=0;
    const values=[need,condition,'none',editing];
    try {
     React.useState=()=>[values[index++],()=>{}];
     const html=render(React.createElement(Finder,{sizeId:size.id}));
     if (editing === null) {
      const pkg=need==='maintain' ? (condition==='heavy'?'precision':'second-nature') : need==='exterior'?'first-impression' : need==='interior'?'cabin-refresh' : condition==='heavy'?'precision-plus':'precision';
      assert.ok(html.includes(`/book?package=${pkg}&amp;size=${size.id}`));
      assert.ok(html.includes(`from ${money(makePriceBook({}).pkg(pkg,size.id))} before tax`));
      assert.equal((html.match(/href=/g)||[]).length,1);
      assert.ok(html.includes('Edit condition'));
      assert.ok(html.includes('confirm the vehicle condition again'));
      if(condition==='heavy') assert.ok(html.includes('Additional assessment required'));
     } else {
      assert.ok(html.includes(`Question ${editing} of ${need==='exterior'?2:3}`));
      assert.ok(html.includes('aria-pressed="true"'));
      if(editing===2 && need==='exterior') assert.ok(!html.includes('before-interior'));
      if(editing>1) assert.ok(html.includes('Back'));
     }
    } finally { React.useState=prior; }
   }
  }
 }
}
let checks=0;
const original = React.useState;
const escape = value=>value.replaceAll('&','&amp;').replaceAll("'",'&#x27;').replaceAll('"','&quot;').replaceAll('>','&gt;').replaceAll('<','&lt;');
function stateRender(element,match,value){
 try {React.useState=initial=>initial===match?[value,()=>{}]:original(initial);return render(element);}
 finally {React.useState=original;}
}
for(const overrides of [{},{'member.suv2':160,'pkg.second-nature.suv2':150}]){
 const book=makePriceBook(overrides);setBook(book);
 for(const size of VEHICLE_SIZES){
  for(const plan of PLANS){
   const html=stateRender(React.createElement(Choices,{sizeId:size.id}),PLANS[1].id,plan.id);
   assert.equal((html.match(/\/ eligible visit/g)||[]).length,1);
   assert.ok(html.includes(money(book.member(size.id))));
   assert.ok(html.includes(money(book.pkg('second-nature',size.id))));
   assert.equal((html.match(/type="radio"/g)||[]).length,3);
   assert.equal((html.match(/ checked=""/g)||[]).length,1);
   assert.ok(new RegExp(`<input(?=[^>]*value="${plan.id}")(?=[^>]*checked="")[^>]*>`).test(html));
   for(const service of ['precision','second-nature']) assert.ok(html.includes(`/book?plan=${plan.id}&amp;size=${size.id}&amp;package=${service}`));
   for(const rule of ROUTINE_RULES) assert.ok(html.includes(escape(rule)));
   assert.ok(html.includes('Initial detail quoted separately'));
   assert.ok(html.includes('No subscription or automatic billing'));
   assert.ok(html.includes('Eligibility requires owner review'));
   if(book.member(size.id)>=book.pkg('second-nature',size.id)) assert.ok(!html.includes('less per qualifying visit'));
   const choice=React.createElement(Choices,{sizeId:size.id});
   let changed;
   const originalId=React.useId;
   try{
    React.useId=()=> 'fixture-care-schedule';
    React.useState=initial=>initial===PLANS[1].id?[PLANS[1].id,next=>{changed=next;}]:original(initial);
    const tree=Choices(choice.props);
    const fieldset=tree.props.children.find(child=>child?.type==='fieldset');
    const labels=fieldset.props.children[1].props.children;
    labels.find(label=>label.key===plan.id).props.children[0].props.onChange();
    assert.equal(changed,plan.id);
   }finally{React.useState=original;React.useId=originalId;}
   checks+=14+ROUTINE_RULES.length;
  }
  const spotlight=render(React.createElement(Spotlight,{sizeId:size.id}));
  assert.equal((spotlight.match(/\/ eligible visit/g)||[]).length,1);
  for(const target of [`/memberships?size=${size.id}#tiers`,'/garage','/account']) assert.ok(spotlight.includes(`href="${target}"`));
  for(const active of [0,1,2]){
   const value=stateRender(React.createElement(Value,{sizeId:size.id}),0,active);
   const panel=value.slice(value.indexOf('id="value-receipt"'));
   assert.ok(panel.includes('comparison, not a transaction receipt or approved quote'));
   assert.ok(panel.includes('grid-cols-[minmax(0,1fr)_auto]'));
   assert.ok(panel.includes('tabular-nums'));
   assert.ok(!panel.includes('border-dotted'));
   if(active<2) assert.ok(panel.includes('their total is not a savings claim'));
   else assert.ok(panel.includes('qualifying rate requires owner review'));
   checks+=5;
  }
  for(const open of [false,true]){
   const service=getService('precision-plus');
   const card=stateRender(React.createElement(Package,{service,sizeId:size.id}),false,open);
   assert.ok(card.includes('pkg-card-black'));
   assert.ok(card.includes(`aria-expanded="${open}"`));
   assert.ok(!card.includes('steps included'));
   for(const group of service.scope) for(const item of group.items) assert.ok(card.includes(escape(item)));
   for(const item of service.highlights) assert.ok(card.includes(escape(item)));
   checks+=6;
  }
  checks+=4;
 }
}
const standard=render(React.createElement(Standard));
assert.equal((standard.match(/<details/g)||[]).length,0);
assert.ok(standard.includes('personally delivered.'));
assert.ok(!standard.includes('Two Sets of Eyes.'));
for(const label of ['Both owners on every car','A second set of eyes','We bring everything','A walk-around before we leave','Paint &amp; glass','Wheels &amp; wells','Jambs &amp; seals','Cabin surfaces','Vents &amp; seams','Final walk-around']) assert.ok(standard.includes(label));
assert.equal((standard.match(/process-detailed/g)||[]).length,6);
assert.equal((standard.match(/process-inspected/g)||[]).length,6);
assert.ok(standard.includes('not a completed customer visit'));
assert.ok(standard.includes('not a service record for your vehicle'));
assert.ok(!standard.includes('HQ completion'));
assert.ok(!standard.includes('signed off twice'));
assert.ok(standard.includes('width="1920" height="1088"'));
const difference=fs.readFileSync('src/components/home/Difference.tsx','utf8');
assert.doesNotMatch(difference,/setInterval|setTimeout|signed off twice/);
const css=fs.readFileSync('src/index.css','utf8');
assert.match(css,/\.is-visible \.process-mark \{ animation: process-arrive 320ms ease-out both; \}/);
assert.match(css,/prefers-reduced-motion: reduce\) \{ \.is-visible \.process-mark \{ animation: none !important; opacity: 1;/);
assert.match(fs.readFileSync('src/components/ui/Reveal.tsx','utf8'),/io\.disconnect\(\)/);
const tiers=render(React.createElement(TierCards));
assert.equal((tiers.match(/<details/g)||[]).length,3);
for(const tier of TIERS) for(const benefit of tier.benefits) assert.ok(tiers.includes(escape(benefit)));
assert.ok(tiers.includes('Benefits awaiting approval'));
function luminance(hex){const rgb=hex.match(/[a-f\d]{2}/gi).map(c=>parseInt(c,16)/255).map(c=>c<=.04045?c/12.92:((c+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;}
for(const [foreground,background] of [['CFCBC2','23342B'],['F6F1E7','23342B'],['EBD49A','23342B'],['B2E8CD','133C2C'],['F4E5BC','30291B']]) assert.ok((luminance(foreground)+.05)/(luminance(background)+.05)>=4.5);
checks+=30;
console.log(`PASS: ${checks} source/SSR visual-retention checks: four sizes, three cadence states, non-saving override, single rate, exact CTA paths, all terms/scopes, disclosures, illustrative six-check process, one-shot/reduced-motion source and calculated contrast. No browser captures or live data.`);
