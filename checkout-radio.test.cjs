const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const React = require('react');
const {renderToStaticMarkup:render} = require('react-dom/server');
const mod={exports:{}};
new Function('require','module','exports',ts.transpileModule(fs.readFileSync('src/components/book/radioKeyboard.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText)(require,mod,mod.exports);
const {radioKeyboard}=mod.exports;
for(const selected of ['', 'b', 'outside']) {
 const ids=['a','b','c'];
 assert.deepEqual(ids.map(id=>radioKeyboard(ids,selected,id).tabIndex),selected==='b'?[-1,0,-1]:[0,-1,-1]);
}
let focused, clicks=[], checked='b';
const group={querySelectorAll:()=>buttons};
const buttons=['a','b','c'].map(id=>({id,disabled:false,closest:()=>group,getAttribute:key=>key==='aria-checked'?String(checked===id):null,focus(){focused=id;},click(){clicks.push(id);checked=id;}}));
function key(index,value,extra={}) {
 let prevented=false;
 radioKeyboard(['a','b','c'],checked,buttons[index].id).onKeyDown({key:value,currentTarget:buttons[index],target:buttons[index],preventDefault(){prevented=true;},...extra});
 return prevented;
}
for(const [arrow,direction] of [['ArrowRight',1],['ArrowDown',1],['ArrowLeft',-1],['ArrowUp',-1]]) for(let i=0;i<3;i++){
 clicks=[];assert.ok(key(i,arrow));const next=buttons[(i+direction+3)%3].id;assert.equal(focused,next);assert.equal(checked,next);assert.deepEqual(clicks,[next]);
}
checked='';clicks=[];assert.ok(key(1,' '));assert.deepEqual(clicks,['b']);clicks=[];key(1,' ');assert.deepEqual(clicks,[]);
for(const value of ['Tab','Enter','Escape']) {clicks=[];assert.equal(key(1,value),false);assert.deepEqual(clicks,[]);}
assert.equal(key(1,'Tab',{shiftKey:true}),false);
assert.equal(key(1,'ArrowRight',{target:{}}),false);
assert.equal(key(1,'ArrowRight',{ctrlKey:true}),false);
buttons[2].disabled=true;key(1,'ArrowRight');assert.equal(focused,'a');buttons[2].disabled=false;
buttons[2].getAttribute=key=>key==='aria-disabled'?'true':null;key(1,'ArrowRight');assert.equal(focused,'a');
const harness=fs.readFileSync('visual-retention.test.cjs','utf8').split('const {VEHICLE_SIZES,getService}')[0];
const {load,setBook}=new Function('require',harness+'\nreturn {load,setBook};')(require);
setBook(load('src/lib/pricing.ts').makePriceBook({}));
const {EMPTY_DRAFT}=load('src/lib/booking.ts');
const Vehicle=load('src/components/book/VehicleDetailSteps.tsx');
const Contact=load('src/components/book/ScheduleContactSteps.tsx');
const Package=load('src/components/book/PackagePicker.tsx').default;
for(const sizeId of ['sedan','suv2','truck','suv3']) {
 const draft={...EMPTY_DRAFT,sizeId,condition:'',packageId:'precision'};
 const props={draft,update(){throw Error('Rendering must not select');},errors:{condition:'Choose condition',packageId:'Choose package',preferredWindow:'Choose window'}};
 for(const View of [Vehicle.VehicleStep,Vehicle.DetailStep,Contact.ScheduleStep,Contact.ContactStep]){
  const html=render(React.createElement(View,props));
  for(const match of html.matchAll(/<div role="radiogroup"[\s\S]*?(?=<\/div>)/g)) {
   const radios=[...match[0].matchAll(/<button[^>]*role="radio"[^>]*>/g)].map(item=>item[0]);
   if(radios.length)assert.equal(radios.filter(item=>item.includes('tabindex="0"')).length,1);
  }
 }
 const html=render(React.createElement(Package,{packageId:'precision',sizeId,onChange(){throw Error('Hydration must not select');}}));
 assert.ok(html.includes('$'+load('src/lib/pricing.ts').makePriceBook({}).pkg('precision',sizeId)));
}
const original=React.useState;
try {
 React.useState=initial=>initial==='inside-out'?['exterior',()=>{}]:original(initial);
 const html=render(React.createElement(Package,{packageId:'precision',sizeId:'suv2',onChange(){throw Error('Filtering must not reset selection');}}));
 assert.equal((html.match(/tabindex="0"/g)||[]).length,1);
 assert.ok(!html.includes('aria-checked="true"'));
} finally {React.useState=original;}
console.log('PASS: isolated keyboard handler and rendered checkout fixtures: four arrows/wrap, Space, one tab stop, unanswered and filtered groups, disabled skipping, untouched Tab/Shift+Tab and unrelated targets, no render-time selection, four-size package prices. No browser keyboard, touch or EN/ES verification.');
