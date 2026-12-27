const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
const React = require('react');
function evaluate(path, imports) {
  const mod = {exports:{}};
  const code = ts.transpileModule(fs.readFileSync(path,'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,jsx:ts.JsxEmit.ReactJSX}}).outputText;
  new Function('require','module','exports',code)(imports,mod,mod.exports);
  return mod.exports;
}
const tags=[];
const head={
  appendChild(tag){tag.parentNode=head;tags.push(tag);},
  querySelectorAll(selector){const match=/meta\[(name|property)="([^"]+)" i\]/.exec(selector);assert.ok(match,selector);return tags.filter(tag=>(tag.attrs[match[1]]||'').toLowerCase()===match[2].toLowerCase());},
};
global.document={title:'',head,createElement(name){assert.equal(name,'meta');return {attrs:{},parentNode:null,setAttribute(key,value){this.attrs[key]=value;},remove(){tags.splice(tags.indexOf(this),1);this.parentNode=null;}};}};
const initial=fs.readFileSync('index.html','utf8');
for(const match of initial.matchAll(/<meta\b[^>]*>/gs)){
  assert.ok(!match[0].slice(1).includes('<'), 'Each metadata tag must close before the next tag');
  const tag=document.createElement('meta');
  for(const attribute of match[0].matchAll(/([\w:-]+)="([^"]*)"/g))tag.setAttribute(attribute[1],attribute[2]);
  head.appendChild(tag);
}
const metadata=evaluate('src/lib/routeMetadata.ts',()=>{throw Error('No imports expected');});
const categories=evaluate('src/data/categories.ts',id=>id==='lucide-react'?require(id):{SERVICES:[]}).CATEGORIES;
let location={path:'/',search:'',hash:''};
let navigationCalls=0;
const Dummy=()=>null;
const App=evaluate('src/App.tsx',id=>{
  if(id==='react')return {...React,useEffect:fn=>fn()};
  if(id==='react/jsx-runtime')return require(id);
  if(id==='@/lib/routeMetadata')return metadata;
  if(id==='@/lib/router')return {useLocation:()=>location};
  if(id==='@/lib/navigationScroll')return {useNavigationScroll:()=>{navigationCalls++;}};
  if(id==='@/data/categories')return {CATEGORIES:categories};
  if(id==='@/lib/siteContent')return {useSceneVideos:()=>({})};
  if(id==='@/lib/holidayTheme')return {useHolidayTheme:()=>({holiday:null,previewing:false}),ActiveHolidayContext:React.createContext(null)};
  if(id.startsWith('@/pages/')||id.startsWith('@/components/'))return {default:Dummy};
  throw Error('Unexpected import; real providers forbidden '+id);
}).default;
const managed=[['name','description'],['name','robots'],['property','og:title'],['property','og:description'],['name','twitter:title'],['name','twitter:description']];
function content(attribute,key){const matches=head.querySelectorAll(`meta[${attribute}="${key}" i]`);assert.equal(matches.length,1,key);return matches[0].attrs.content;}
function visit(path,privatePage=false){
  const url=new URL(path,'https://fixture.invalid');
  location={path:url.pathname.replace(/\/+$/,'')||'/',search:url.search,hash:url.hash};
  App();
  for(const [attribute,key]of managed)content(attribute,key);
  const description=content('name','description');
  assert.ok(description.length>40);
  assert.equal(content('name','robots'),privatePage?'noindex, follow':'index, follow');
  assert.equal(content('property','og:title'),document.title);
  assert.equal(content('name','twitter:title'),document.title);
  assert.equal(content('property','og:description'),description);
  assert.equal(content('name','twitter:description'),description);
  assert.ok(!JSON.stringify(tags).includes('SECRET_IDENTITY'));
  assert.ok(!document.title.includes('?')&&!description.includes('SECRET_IDENTITY'));
  return {title:document.title,description,robots:content('name','robots')};
}
// Exclude parent references from the fake head's JSON output.
for(const tag of tags)tag.toJSON=function(){return this.attrs;};
const create=document.createElement;
document.createElement=name=>{const tag=create(name);tag.toJSON=function(){return this.attrs;};return tag;};
const home=visit('/');
assert.equal(content('name','description'),/name="description"\s+content="([^"]*)"/.exec(initial)[1]);
const paths=['/','/services',...categories.map(c=>'/services/'+c.slug),'/business','/memberships','/our-story','/faq','/contact','/book','/account','/garage','/privacy','/terms','/owner'];
const descriptions=new Set();
for(const path of paths){const result=visit(path,['/account','/garage','/owner'].includes(path));assert.ok(!descriptions.has(result.description),path);descriptions.add(result.description);}
assert.match(visit('/garage',true).description,/not an active dashboard/);
assert.match(visit('/garage',true).title,/Preview/);
for(const privatePath of ['/account?email=SECRET_IDENTITY','/owner?record=SECRET_IDENTITY','/garage?theme=SECRET_IDENTITY','/missing?customer=SECRET_IDENTITY','/Services','/GARAGE']){
  visit('/services');visit(privatePath,true);assert.deepEqual(visit('/'),home);
  // Model Back/Forward returning to the same known location without using query data.
  visit(privatePath,true);visit('/services');visit(privatePath,true);assert.deepEqual(visit('/'),home);
}
const booking=visit('/book');
assert.deepEqual(visit('/book?size=suv2&name=SECRET_IDENTITY#review'),booking);
assert.deepEqual(visit('/services/'),visit('/services?size=suv3#precision'));
for(const [attribute,key]of managed){const duplicate=document.createElement('meta');duplicate.setAttribute(attribute,key.toUpperCase());duplicate.setAttribute('content','stale');head.appendChild(duplicate);}
assert.deepEqual(visit('/'),home);
assert.equal((initial.match(/<title>/g)||[]).length,1);
assert.ok(navigationCalls>paths.length);
assert.ok(!fs.readFileSync('src/lib/routeMetadata.ts','utf8').includes('location.origin'));
assert.ok(!fs.readFileSync('src/App.tsx','utf8').includes('document.title ='));
console.log('PASS: isolated actual App route/effect and fake-head fixtures cover every route/category, initial fallback, unique descriptions, public/private/preview/404 transitions, Back/Forward-like route restoration, case/query/hash, duplicate removal and matching social metadata. No real browser, accounts, provider calls or crawler verification.');
