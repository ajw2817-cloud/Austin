const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const React = require('react');
const {renderToStaticMarkup} = require('react-dom/server');
let paused = false;
let toggle;
let showcaseReads = 0;
function load(file) {
  const mod = {exports:{}};
  const code = ts.transpileModule(fs.readFileSync(file,'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  new Function('require','module','exports',code)(id => {
    if(id === 'react') return {...React,useState:()=>[paused, fn=>{paused=fn(paused);} ]};
    if(id === '@/lib/siteContent') return {useShowcase(){showcaseReads++;throw Error('Showcase reads forbidden');}};
    if(!id.startsWith('.') && !id.startsWith('@/')) return require(id);
    const base=id.startsWith('@/') ? path.resolve('src',id.slice(2)) : path.resolve(path.dirname(file),id);
    return load(['.ts','.tsx','.js'].map(ext=>base+ext).find(file=>fs.existsSync(file)));
  },mod,mod.exports);
  return mod.exports;
}
const Strip=load('src/components/home/RecentlyDetailed.tsx').default;
const {SERVICES}=load('src/data/catalog.ts');
const ids=['cabin-refresh','first-impression','precision','second-nature'];
let prior;
for(const rows of [[],[{id:'unverified',year:2026,make:'Fictional',model:'Private',city:'Private city'}],[{id:'a'},{id:'b'}]]) {
  paused=false;
  const tree=Strip({showcase:rows});
  const html=renderToStaticMarkup(tree);
  assert.equal(showcaseReads,0);
  assert.doesNotMatch(html,/recently detailed|completed|2026|Private|Fictional/i);
  assert.match(html,/Service highlights/);
  for(const id of ids)assert.equal(html.split(SERVICES.find(s=>s.id===id).name).length-1,2);
  assert.equal((html.match(/<li aria-hidden="true"/g)||[]).length,4);
  assert.match(html,/animation-play-state:running/);
  assert.match(html,/motion-reduce:w-full motion-reduce:flex-wrap/);
  assert.match(html,/motion-reduce:\[mask-image:none\]/);
  assert.equal((html.match(/motion-reduce:hidden/g)||[]).length,5);
  assert.ok(html.includes('relative overflow-hidden'));
  if(prior)assert.equal(html,prior);
  prior=html;
  toggle=tree.props.children[0].props.children[3].props.onClick;
  toggle();
  let stopped=renderToStaticMarkup(Strip());
  assert.match(stopped,/Resume service strip/);
  assert.match(stopped,/animation-play-state:paused/);
  toggle();
  assert.match(renderToStaticMarkup(Strip()),/Pause service strip/);
}
const source=fs.readFileSync('src/components/home/RecentlyDetailed.tsx','utf8');
assert.doesNotMatch(source,/useShowcase|ShowcaseVehicle|fetchShowcase|tabIndex|preventDefault/);
assert.match(source,/'48s'/);
const css=fs.readFileSync('src/index.css','utf8');
assert.match(css,/@media \(prefers-reduced-motion: reduce\)/);
assert.match(css,/\.anim-marquee/);
const home=fs.readFileSync('src/pages/HomePage.tsx','utf8');
assert.match(home,/<RecentlyDetailed \/>\s*<Difference \/>/);
console.log('PASS: isolated empty/one/multiple unverified showcase inputs never consumed; exact catalog names, hidden duplicates, pause/resume, reduced-motion wrap and containment source. Not browser screenshots, pixel overflow or performance evidence.');
