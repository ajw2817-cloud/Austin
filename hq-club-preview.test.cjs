const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
let language = 'en';
function load(file) {
  const module = { exports: {} };
  const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  new Function('require', 'module', 'exports', code)(id => {
    if (id === '@/lib/language') return { useLanguage: () => ({ language }) };
    if (id.startsWith('@/')) return load('src/' + id.slice(2) + (id.includes('/components/') ? '.tsx' : '.ts'));
    return require(id);
  }, module, module.exports);
  return module.exports;
}
const club = load('src/data/club.ts');
for (const [count, expected] of [[0,null],[1,'emerald'],[4,'emerald'],[5,'champagne'],[11,'champagne'],[12,'black-label']]) assert.equal(club.earnedTier(count)?.id ?? null, expected);
const good = { id: 'fictional-visit', status: 'completed', paid: true, verified: true, ownerApproved: true, packageEligible: true };
assert.equal(club.qualifyingVisitCount([good,good]), 1);
for (const override of [{status:'pending'},{status:'cancelled'},{paid:false},{verified:false},{ownerApproved:false},{packageEligible:false}]) assert.equal(club.qualifyingVisitCount([{...good,...override}]), 0);
const nav = load('src/components/owner/OwnerWorkspaceNav.tsx');
assert.deepEqual(nav.HQ_GROUPS.map(group => group.en), ['Daily work','Clients & Garage','Business','Messages & proof']);
const ids = nav.HQ_GROUPS.flatMap(group => group.links.map(link => link[0]));
assert.equal(new Set(ids).size, ids.length);
const destinations = ['src/components/owner/Dashboard.tsx','src/components/owner/ScheduleOverview.tsx','src/components/owner/RecentUpdates.tsx','src/components/owner/OwnerRegister.tsx'].map(file => fs.readFileSync(file,'utf8')).join('\n');
for (const id of ids) assert.ok(destinations.includes(id), id);
const Progress = load('src/components/club/ClubProgress.tsx').default;
for (language of ['en','es']) {
  const progress = renderToStaticMarkup(React.createElement(Progress));
  assert.ok(progress.includes(language === 'en' ? '0 visits · no earned tier yet' : '0 visitas · todavía sin nivel'));
  assert.ok(progress.includes(language === 'en' ? 'No verified record available' : 'Sin registro verificado disponible'));
  const navigation = renderToStaticMarkup(React.createElement(nav.default,{onSettings(){},onStudio(){}}));
  for (const group of nav.HQ_GROUPS) assert.ok(navigation.includes(language === 'en' ? group.en.replace('&','&amp;') : group.es.replace('&','&amp;')));
}
for (const file of ['src/components/owner/OwnerRegister.tsx','src/components/club/ClubProgress.tsx']) {
  const source = fs.readFileSync(file,'utf8');
  assert.doesNotMatch(source, /supabase|fetch\(|localStorage|sessionStorage|sendMessage/);
}
const navSource = fs.readFileSync('src/components/owner/OwnerWorkspaceNav.tsx','utf8');
assert.match(navSource,/event.key === 'Escape'/);
assert.match(navSource,/event.shiftKey/);
assert.match(navSource,/aria-modal="true"/);
let states = [], stateIndex = 0;
const engravingModule = {exports:{}};
const engravingCode = ts.transpileModule(fs.readFileSync('src/components/club/EngravingPreview.tsx','utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
new Function('require','module','exports',engravingCode)(id => {
  if(id==='react') return {...React,useState:initial=>{const index=stateIndex++;if(!(index in states))states[index]=typeof initial==='function'?initial():initial;return [states[index],next=>{states[index]=typeof next==='function'?next(states[index]):next;}];}};
  if(id==='@/lib/language') return {useLanguage:()=>({language:'en'})};
  if(id==='@/data/club') return club;
  if(id.includes('MemberCard')) return {default:()=>null};
  return require(id);
},engravingModule,engravingModule.exports);
function engraving(){stateIndex=0;return engravingModule.exports.default();}
function nodes(tree){if(!tree||typeof tree!=='object')return [];return [tree,...React.Children.toArray(tree.props?.children).flatMap(nodes)];}
function control(type,label){return nodes(engraving()).find(node=>node.type===type&&(label===undefined||node.props.children===label));}
control('input').props.onChange({target:{value:'Car A'}});
control('button','Save').props.onClick();
control('select').props.onChange({target:{value:'car-2'}});
assert.equal(control('input').props.value,'');
control('input').props.onChange({target:{value:'Car B'}});
control('button','Save').props.onClick();
control('button','Reset').props.onClick();
assert.equal(control('input').props.value,'');
control('select').props.onChange({target:{value:'car-1'}});
assert.equal(control('input').props.value,'Car A');
control('input').props.onChange({target:{value:'Unsaved'}});
control('button','Cancel').props.onClick();
assert.equal(control('input').props.value,'Car A');
console.log('PASS: fictional per-car save/reset/cancel isolation, no persistence or providers.');
console.log('PASS: HQ destination uniqueness, exact group order, EN/ES static rendering, 0/1/4/5/11/12 tier boundaries, unpaid/unverified/pending/cancelled exclusions, duplicate visit rejection, memory-only tools and focus-trap source checks. No browser, provider calls or live awards.');
