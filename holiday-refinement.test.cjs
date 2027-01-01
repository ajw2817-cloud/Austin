const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const React = require('react');
const {renderToStaticMarkup} = require('react-dom/server');
function compile(file, imports) {
  const module = {exports:{}};
  new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText)(id=>imports?.(id) ?? require(id),module,module.exports);
  return module.exports;
}
const holidays = compile('src/data/holidays.ts');
for (const [iso,event,kind] of [
  ['2026-12-24T04:59:59Z',null,null],
  ['2026-12-24T05:00:00Z','christmas','until'],
  ['2026-12-25T04:59:59Z','christmas','until'],
  ['2026-12-25T05:00:00Z','christmas','today'],
  ['2026-12-26T05:00:00Z',null,null],
  ['2026-12-31T05:00:00Z','new-year','until'],
  ['2027-01-01T04:59:59Z','new-year','until'],
  ['2027-01-01T05:00:00Z','new-year','today'],
  ['2027-01-02T05:00:00Z',null,null],
  ['2027-07-01T04:00:00Z',null,null],
]) {const signature=holidays.holidaySignature(new Date(iso));assert.equal(signature?.event??null,event);assert.equal(signature?.kind??null,kind);}
assert.equal(holidays.holidaySignature(new Date('2027-01-01T05:00:00Z')).target.toISOString(),'2027-01-01T05:00:00.000Z');
assert.equal(holidays.holidayFor(new Date('2027-01-02T04:59:59Z'))?.id,'christmas');
assert.equal(holidays.holidayFor(new Date('2027-01-02T05:00:00Z')),null);
assert.equal(holidays.countdownFor('christmas',new Date('2026-12-24T04:59:59Z')).target.toISOString(),'2026-12-25T05:00:00.000Z');
const records = new Map();
const storage = {getItem:key=>records.get(key)??null,setItem:(key,value)=>records.set(key,value)};
const christmasKey=holidays.holidaySignature(new Date('2026-12-25T05:00:00Z')).key;
assert.equal(holidays.claimHolidaySignature(christmasKey,storage),true);
assert.equal(holidays.claimHolidaySignature(christmasKey,storage),false);
assert.equal(holidays.claimHolidaySignature(christmasKey,{getItem(){throw Error('blocked')},setItem(){}}),false);
assert.equal(holidays.claimHolidaySignature(holidays.holidaySignature(new Date('2027-12-25T05:00:00Z')).key,storage),true);
let states=[],refs=[],index=0,refIndex=0,effects=[],reduced=false,language='en';
global.window={location:{pathname:'/'},localStorage:storage,matchMedia:()=>({matches:reduced}),setInterval:()=>1,clearInterval(){}};
const Countdown=compile('src/components/layout/HolidayCountdown.tsx',id=>{
  if(id==='react')return {...React,useState:initial=>{const i=index++;if(!(i in states))states[i]=typeof initial==='function'?initial():initial;return [states[i],next=>states[i]=next];},useRef:initial=>{const i=refIndex++;return refs[i]??(refs[i]={current:initial});},useEffect:effect=>effects.push(effect)};
  if(id==='@/data/holidays')return holidays;
  if(id==='@/lib/language')return {useLanguage:()=>({language})};
}).default;
function render(iso){index=0;refIndex=0;effects=[];states[0]=new Date(iso);const node=Countdown({id:'christmas',name:'Christmas',compact:true});effects.forEach(effect=>effect());return node;}
function reset(){states=[];refs=[];records.clear();}
reset();render('2026-12-25T04:59:59Z');render('2026-12-25T05:00:00Z');
let html=renderToStaticMarkup(render('2026-12-25T05:00:01Z'));
assert.match(html,/data-animate="true"/);assert.match(html,/Merry Christmas/);
assert.equal(records.size,1);
assert.match(renderToStaticMarkup(render('2026-12-25T05:00:02Z')),/data-animate="true"/);
states=[];refs=[];
assert.match(renderToStaticMarkup(render('2026-12-25T05:00:03Z')),/data-animate="false"/);
reset();reduced=true;render('2027-01-01T04:59:59Z');render('2027-01-01T05:00:00Z');language='es';
html=renderToStaticMarkup(render('2027-01-01T05:00:01Z'));
assert.match(html,/¡Feliz Año Nuevo!/);assert.match(html,/data-animate="false"/);
window.location.pathname='/book';assert.equal(render('2027-01-01T05:00:02Z'),null);
window.location.pathname='/checkout';assert.equal(render('2026-12-25T05:00:02Z'),null);
window.location.pathname='/';language='en';assert.equal(render('2027-07-01T12:00:00Z'),null);
const css=fs.readFileSync('src/index.css','utf8');
assert.match(css,/signature-meet 700ms/);assert.match(css,/\.holiday-signature \{[^}]*pointer-events: none/);
assert.match(css,/card-upper-reflection \{[^}]*background:/);
assert.match(css,/data-finish='onyx'[^}]*color: #f4eee1/);
assert.match(css,/prefers-reduced-motion: reduce[^}]*holiday-signature/);
const card=fs.readFileSync('src/components/club/MemberCard.tsx','utf8');
assert.ok(card.indexOf('Sample visits:')>card.indexOf('</button>'));
console.log('PASS: simulated Eastern Christmas/New Year midnight, normal summer day, once-per-event marker, storage failure, reload, repeat render, reduced motion, EN/ES, checkout exclusion, no-click-interception and static reflection source checks. No browser screenshots or measured animation/contrast.');
