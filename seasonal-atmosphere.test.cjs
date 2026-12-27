const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const React=require('react');
const {renderToStaticMarkup}=require('react-dom/server');
let states=[],index=0,effects=[],timers=[],reduced=false,listeners={};
global.document={hidden:false,addEventListener:(name,fn)=>listeners[name]=fn,removeEventListener:(name)=>delete listeners[name]};
global.sessionStorage={getItem:()=> '1',setItem(){}};
global.window={matchMedia:()=>({matches:reduced,addEventListener:(name,fn)=>listeners.motion=fn,removeEventListener:()=>delete listeners.motion}),setTimeout:(fn,ms)=>{timers.push({fn,ms});return timers.length;},clearTimeout(){}};
function load(file){
 const mod={exports:{}};
 const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
 new Function('require','module','exports',code)(id=>{
  if(id==='react')return {...React,useMemo:fn=>fn(),useEffect:fn=>effects.push(fn),useState:initial=>{const i=index++;if(!(i in states))states[i]=typeof initial==='function'?initial():initial;return [states[i],value=>states[i]=typeof value==='function'?value(states[i]):value];}};
  if(id==='@/lib/router')return {Link:({to,children,...props})=>React.createElement('a',{href:to,...props},children),navigate(){}};
  if(id==='@/lib/sound')return {playSoft(){},playThemeSwitch(){}};
  if(id.includes('HolidayCountdown'))return {default:()=>null};
  if(id.includes('HolidaySilhouette'))return {default:()=>null};
  if(!id.startsWith('.')&&!id.startsWith('@/'))return require(id);
  const base=id.startsWith('@/')?path.resolve('src',id.slice(2)):path.resolve(path.dirname(file),id);
  return load(['.ts','.tsx','.js'].map(ext=>base+ext).find(p=>fs.existsSync(p)));
 },mod,mod.exports);return mod.exports;
}
const Layer=load('src/components/layout/HolidayLayer.tsx').default;
const {HOLIDAYS,resolveHoliday}=load('src/data/holidays.ts');
function render(props){index=0;effects=[];return renderToStaticMarkup(Layer(props));}
for(const id of ['christmas','halloween','thanksgiving'])for(const previewing of [false,true]){
 states=[];timers=[];reduced=false;document.hidden=false;
 const props={holiday:HOLIDAYS.find(h=>h.id===id),previewing,atmosphere:true};
 render(props);const cleanup=effects.map(fn=>fn());
 const html=render(props);
 assert.equal((html.match(/class="holiday-particles /g)||[]).length,1);
 assert.match(html,/pointer-events-none fixed inset-0 z-0 overflow-hidden/);
 assert.match(html,/aria-hidden="true"/);
 if(id==='halloween'){assert.equal((html.match(/class="holiday-mist"/g)||[]).length,2);assert.doesNotMatch(html,/holiday-rise|shadow-\[0_0_8px/);}
 if(id==='christmas'){assert.equal((html.match(/holiday-fall/g)||[]).length,14);assert.equal((html.match(/hidden sm:block/g)||[]).length,6);}
 if(id==='thanksgiving')assert.equal((html.match(/holiday-fall/g)||[]).length,8);
 document.hidden=true;listeners.visibilitychange();assert.match(render(props),/data-season-paused="true"/);
 document.hidden=false;listeners.visibilitychange();assert.doesNotMatch(render(props),/data-season-paused="true"/);
 timers.find(t=>t.ms===24000).fn();assert.doesNotMatch(render(props),/holiday-particles/);
 cleanup.forEach(fn=>typeof fn==='function'&&fn());
}
for(const [atmosphere,reduce,holiday] of [[false,false,HOLIDAYS[2]],[true,true,HOLIDAYS[2]],[true,false,null]]){
 states=[];timers=[];reduced=reduce;
 const props={holiday,previewing:false,atmosphere};render(props);effects.forEach(fn=>fn());assert.doesNotMatch(render(props),/holiday-particles/);
}
assert.equal(resolveHoliday('off',new Date(2026,11,27)),null);
assert.equal(resolveHoliday('auto',new Date(2026,11,27)).id,'christmas');
const app=fs.readFileSync('src/App.tsx','utf8');
assert.ok(app.includes("atmosphere={['/', '/services', '/memberships', '/our-story'].includes(path) || path.startsWith('/services/')}"));
const css=fs.readFileSync('src/index.css','utf8');
assert.match(css,/\[data-season-paused\] \.holiday-particles \* \{ animation-play-state: paused !important/);
assert.match(css,/prefers-reduced-motion: reduce\) \{ \.holiday-particles \{ display: none/);
assert.match(css,/rgba\(151,170,159,0\.12\)/);
console.log('PASS: isolated normal/preview snow, mist and leaves; off/reduced/private route gates, deterministic counts, 24-second ending and hidden-tab pause. No browser sizes, overlap, screenshots or performance evidence.');
