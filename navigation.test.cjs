const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
let entries=[{url:new URL('https://fictional.test/services/inside-out?size=suv2'),state:{}}], index=0, scrolls=[], events=[], frames=new Map(), nextFrame=0, effects=[], slots=[], cursor=0;
const handlers={};
const current=()=>entries[index];
global.window={location:{},scrollX:0,scrollY:5205,history:{scrollRestoration:'auto',get state(){return current().state;},replaceState(state,_,url){entries[index]={state,url:new URL(url,current().url)};},pushState(state,_,url){entries.splice(index+1);entries.push({state,url:new URL(url,current().url)});index++;}},dispatchEvent(event){events.push(event.type);},scrollTo(value){scrolls.push(value);window.scrollX=value.left??0;window.scrollY=value.top;},addEventListener(type,fn){handlers[type]=fn;},removeEventListener(type){delete handlers[type];}};
for(const key of ['href','pathname','search','hash','origin']) Object.defineProperty(window.location,key,{get:()=>current().url[key]});
global.requestAnimationFrame=fn=>{frames.set(++nextFrame,fn);return nextFrame;};
global.cancelAnimationFrame=id=>frames.delete(id);
const flush=()=>{for(const [id,fn] of [...frames]){frames.delete(id);fn();}};
function element(id,absoluteTop){const attributes={},classes=new Set();return {id,attributes,classes,parentElement:null,closest(){return null;},getBoundingClientRect:()=>({top:absoluteTop-window.scrollY,height:76}),getAttribute:key=>attributes[key]??null,setAttribute(key,value){attributes[key]=value;},removeAttribute(key){delete attributes[key];},classList:{add:value=>classes.add(value),remove:value=>classes.delete(value)},addEventListener(type,fn){this[type]=fn;},focus(options){this.focused=options;}};}
let target=element('tiers',1200), main=element('main',0), parent={open:false,parentElement:null};
global.document={getElementById:id=>target?.id===id?target:null,querySelector:selector=>selector==='[data-navigation-bar]'?{getBoundingClientRect:()=>({height:76})}:selector==='header'?null:main,addEventListener(type,fn){handlers['document:'+type]=fn;},removeEventListener(type){delete handlers['document:'+type];}};
const hooks={useEffect(fn){effects.push(fn);},useLayoutEffect(fn){effects.push(fn);},useRef(value){const i=cursor++;if(!slots[i])slots[i]={current:value};return slots[i];}};
function compile(file,requires){const mod={exports:{}};const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX}}).outputText;new Function('require','module','exports',code)(id=>requires(id),mod,mod.exports);return mod.exports;}
const router=compile('src/lib/router.tsx',id=>id==='react'?hooks:require(id));
const scroll=compile('src/lib/navigationScroll.ts',id=>id==='react'?hooks:router);
const loc=(restore=false)=>({path:window.location.pathname,search:window.location.search,hash:window.location.hash,restore});
const plain={button:0,defaultPrevented:false,metaKey:false,ctrlKey:false,shiftKey:false,altKey:false};
router.navigate('/memberships?size=suv2#tiers');
assert.equal(window.location.href,'https://fictional.test/memberships?size=suv2#tiers');assert.equal(entries[0].state.twofoldScroll.y,5205);assert.equal(scrolls.length,0);
scroll.scrollToDestination(loc());assert.equal(scrolls.at(-1).top,1108);assert.equal(scrolls.at(-1).behavior,'instant');assert.deepEqual(target.focused,{preventScroll:true});assert.ok(target.classes.has('navigation-focus'));target.blur();assert.equal(target.attributes.tabindex,undefined);
target=element('maintenance',2000);router.navigate('#maintenance');scroll.scrollToDestination(loc());assert.equal(window.location.hash,'#maintenance');assert.equal(scrolls.at(-1).top,1908);
const count=entries.length;router.navigate('#maintenance');assert.equal(entries.length,count);assert.equal(events.at(-1),'twofold:navigate');
window.scrollY=2300;router.navigate('/services?size=suv3');assert.equal(entries[index-1].state.twofoldScroll.y,2300);scroll.scrollToDestination(loc());assert.equal(scrolls.at(-1).top,0);assert.ok(main.focused);
index--;scroll.scrollToDestination(loc(true));assert.equal(window.scrollY,2300);index++;scroll.scrollToDestination(loc(true));assert.equal(window.scrollY,0);
target=element('addons',900);target.closest=()=>parent;router.navigate('/services#addons');scroll.scrollToDestination(loc());assert.equal(parent.open,true);assert.equal(window.scrollY,808);
target=element('café',500);router.navigate('/services#caf%C3%A9');scroll.scrollToDestination(loc());assert.equal(window.scrollY,408);
target=null;router.navigate('/services#absent');const before=scrolls.length;scroll.scrollToDestination(loc());assert.equal(scrolls.length,before);
for(const modifier of ['metaKey','ctrlKey','shiftKey','altKey'])assert.equal(router.isPlainClick({...plain,[modifier]:true}),false);
assert.equal(router.isPlainClick({...plain,button:1}),false);
function clickLink(props,event={...plain,preventDefault(){this.defaultPrevented=true;}}){const link=router.Link(props);link.props.onClick(event);return event;}
for(const props of [{to:'/book',target:'_blank'},{to:'/book',download:''},{to:'https://elsewhere.test/book'}]) assert.equal(clickLink(props).defaultPrevented,false);
const changed=clickLink({to:'/book?package=precision&size=suv2#main'});assert.ok(changed.defaultPrevented);assert.equal(window.location.search,'?package=precision&size=suv2');assert.equal(window.location.hash,'#main');
const first={...loc(),hash:'#tiers'},second={...loc(),hash:'#maintenance'};
effects=[];cursor=0;scroll.useNavigationScroll(first);const mount=effects[0]();const cleanupFirst=effects[1]();
assert.equal(window.history.scrollRestoration,'manual');cleanupFirst();effects=[];cursor=0;scroll.useNavigationScroll(second);const cleanupSecond=effects[1]();target=element('maintenance',800);const rapidBefore=scrolls.length;flush();assert.equal(scrolls.length,rapidBefore+1);assert.equal(window.scrollY,708);
window.scrollY=1234;handlers.scroll();assert.equal(window.history.state.twofoldScroll.y,1234);
cleanupSecond();mount();assert.equal(window.history.scrollRestoration,'auto');assert.equal(frames.size,0);
for(const width of [320,390,1440]){window.innerWidth=width;target=element('tiers',600);scroll.scrollToDestination({...loc(),hash:'#tiers'});assert.equal(window.scrollY,508);}
const footer=fs.readFileSync('src/components/layout/Footer.tsx','utf8');assert.doesNotMatch(footer,/#preview|#referrals/);assert.match(footer,/to: '\/garage', label: 'Club preview'/);
const app=fs.readFileSync('src/App.tsx','utf8');assert.doesNotMatch(app,/setTimeout|scrollIntoView/);assert.match(app,/useNavigationScroll\(location\)/);
console.log('PASS: fictional full URLs, fresh/deep links, same-route anchors, hashless route, prior read-position Back/Forward, rapid cancellation, header offset, focus cleanup, modified/external/download clicks, disclosures, encoded/missing anchors, size parameters and 320/390/1440 arithmetic. No browser or live API calls.');
