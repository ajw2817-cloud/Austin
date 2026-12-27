const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const source = fs.readFileSync('src/pages/OwnerPage.tsx', 'utf8');
let slots = [], cursor = 0, effectIndex = 0, effects = [], pending = [], claims = [], current;
const hooks = {
  useState(initial) { const i = cursor++; if (!(i in slots)) slots[i] = initial; return [slots[i], value => { slots[i] = value; }]; },
  useEffect(fn, deps) { const i = effectIndex++; if (!effects[i] || deps.some((d,j) => d !== effects[i].deps[j])) pending.push(() => { effects[i]?.cleanup?.(); effects[i] = { deps, cleanup: fn() }; }); }
};
const mod = { exports: {} };
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX } }).outputText;
new Function('require', 'module', 'exports', compiled)(id => {
  if (id === 'react') return hooks;
  if (id === 'react/jsx-runtime') return require(id);
  if (id.endsWith('/auth')) return { useSession: () => current };
  if (id.endsWith('/owner')) return { claimOwner: () => new Promise((resolve,reject) => claims.push({resolve,reject})) };
  if (id.endsWith('/supabase')) return {supabase: {auth: {signOut(){}}}};
  if (id === 'lucide-react') return {Loader2:'loader',ShieldAlert:'alert'};
  return {default: id.endsWith('/Dashboard') ? 'dashboard' : 'login'};
}, mod, mod.exports);
function render(flush = true) { cursor = 0; effectIndex = 0; const view = mod.exports.default(); if (flush) pending.splice(0).forEach(fn => fn()); return view; }
const session = (id, token) => ({user:{id,email:id+'@fictional.test'},access_token:token});
const tick = async () => { await Promise.resolve(); await Promise.resolve(); };
(async () => {
  const a = session('A','a'), b = session('B','b');
  current = {session:a,loading:false}; assert.notEqual(render().type,'dashboard');
  current = {session:b,loading:false}; assert.notEqual(render().type,'dashboard');
  claims[0].resolve(true); await tick(); assert.notEqual(render().type,'dashboard');
  claims[1].resolve(false); await tick(); assert.notEqual(render().type,'dashboard');
  current = {session:a,loading:false}; render(); claims[2].resolve(true); await tick(); assert.equal(render().type,'dashboard');
  current = {session:b,loading:false}; assert.notEqual(render(false).type,'dashboard'); pending.splice(0).forEach(fn => fn());
  current = {session:null,loading:false}; assert.equal(render().type,'login'); claims[3].resolve(true); await tick(); assert.equal(render().type,'login');
  current = {session:session('A','new-token'),loading:false}; render(); claims[4].reject(Error('unknown')); await tick(); assert.notEqual(render().type,'dashboard');
  current = {session:session('A','refreshed-token'),loading:false}; render(); claims[5].resolve(true); await tick(); assert.equal(render().type,'dashboard');
  current = {session:session('A','another-token'),loading:false}; assert.notEqual(render().type,'dashboard');
  current = {session:a,loading:true}; assert.notEqual(render().type,'dashboard');
  console.log('Fictional owner access tests passed: account changes, sign-out, stale claims, rejected claims, session refresh and loading.');
})().catch(error => { console.error(error); process.exitCode=1; });
