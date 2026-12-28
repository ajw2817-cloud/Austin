const assert=require('node:assert/strict');
const fs=require('node:fs');
const ts=require('typescript');
function load(file){const mod={exports:{}};new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(require,mod,mod.exports);return mod.exports;}
const config=load('tailwind.config.js').default;
const colors=config.theme.extend.colors;
const rgb=hex=>hex.replace('#','').match(/../g).map(v=>parseInt(v,16));
const blend=(fg,bg,a)=>fg.map((v,i)=>v*a+bg[i]*(1-a));
const lum=rgb=>rgb.map(v=>v/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0);
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05);
let count=0;
for(const [tone,opacity] of [[[9,18,16],.82],[[9,20,17],.82],[[27,30,29],.84],[[30,23,19],.84],[[12,16,15],.86]]){
 const bg=blend(tone,[255,255,255],opacity);
 for(const token of [colors.ivory,colors.mist,colors.champagne[200],colors.champagne[300]]){assert.ok(contrast(rgb(token),bg)>=4.5,`${token} on ${bg}`);count++;}
 assert.ok(contrast(blend(rgb(colors.mist),bg,.8),bg)>=4.5);count++;
}
for(const token of [colors.champagne[100],colors.champagne[200],colors.champagne[300]]){assert.ok(contrast(rgb(colors.ink),rgb(token))>=4.5);count++;}
const {finishFor}=load('src/data/packageFinishes.ts');
for(const [id,name,no] of [['second-nature','Emerald','01'],['first-impression','Pearl','02'],['cabin-refresh','Cognac','03'],['precision','Champagne','04'],['precision-plus','Black Label','05']]){
 const finish=finishFor(id);assert.equal(finish.name,name);assert.equal(finish.no,no);
 const bg=blend([30,30,29],[255,255,255],.84);
 const fg=finish.rgb.split(' ').map(Number);
 assert.ok(contrast(blend(fg,bg,.85),bg)>=3,'Large finish number');
 assert.ok(contrast(fg,bg)>=4.5,'Finish labels');count+=4;
}
const css=fs.readFileSync('src/index.css','utf8');
assert.match(css,/blur\(8px\) saturate\(1.15\) brightness\(0.78\)/);
const block=selector=>css.slice(css.indexOf(`  ${selector} {`),css.indexOf('\n  }',css.indexOf(`  ${selector} {`)));
const primary=block('.btn-primary');
assert.ok(primary.includes('#f4e8d1 0%, #dcc6a1 45%, #b99a70 100%'));
assert.ok(primary.includes('rgba(24,25,23,0.75)'));
for(const stop of ['#f4e8d1','#dcc6a1','#b99a70'])assert.ok(contrast(rgb(colors.ink),rgb(stop))>=4.5);
const featured=block('.pkg-card-featured');
for(const cue of ['rgba(221,187,110,0.10)','rgba(22,20,17,0.58)','rgba(12,12,13,0.66)','rgba(8,8,9,0.76)','rgba(221,187,110,0.50)'])assert.ok(featured.includes(cue));
const black=block('.pkg-card-black');
for(const cue of ['rgba(235,212,154,0.10)','rgba(10,10,11,0.68)','rgba(4,4,5,0.80)','inset 0 0 0 4px','inset 0 0 0 5px'])assert.ok(black.includes(cue));
assert.match(css,/blur\(16px\) saturate\(1.15\) brightness\(0.78\)/);
assert.doesNotMatch(css,/background: rgba\(6,9,9,0.55\)/);
assert.doesNotMatch(css,/\.pkg-card-featured > \.relative/);
assert.match(css,/rgba\(235,212,154,0.26\)/);
assert.match(css,/package-heading \{ display: contents/);
assert.match(css,/#f4e8d1, #dcc6a1 40%, #f4e8d1/);
assert.doesNotMatch(css,/\[data-holiday='christmas'\] \.gilded/);
for(const [tone,opacity,glow] of [[[22,20,17],.58,[221,187,110]],[[10,10,11],.68,[235,212,154]]]){
 const background=blend([10,10,11],blend(glow,blend(tone,[255*.78,255*.78,255*.78],opacity),.1),.58);
 for(const [hex,alpha] of [[colors.ivory,.9],[colors.mist,.7],[colors.champagne[200],1],[colors.champagne[300],.8]])assert.ok(contrast(blend(rgb(hex),background,alpha),background)>=4.5,`${hex}/${alpha} on signature glass`);
 for(const id of ['precision','precision-plus']){
  const finish=finishFor(id).rgb.split(' ').map(Number);
  assert.ok(contrast(finish,background)>=4.5);
  assert.ok(contrast(blend(finish,background,.85),background)>=3);
 }
}
assert.match(css,/\*, \*::before, \*::after/);
assert.match(css,/:focus-visible/);
assert.match(css,/package-service-name \{ order: -2/);
assert.match(css,/package-price \{ order: -1/);
for(const no of ['01','02','03','04','05'])assert.ok(css.includes(`data-finish='${no}'`));
const home=fs.readFileSync('src/pages/HomePage.tsx','utf8');
assert.match(home,/<RecentlyDetailed \/>\s*<Difference \/>\s*<DetailFinder sizeId=\{size\} \/>\s*<Collections/);
assert.doesNotMatch(fs.readFileSync('src/components/layout/HolidayLayer.tsx','utf8'),/sm:fixed/);
const card=fs.readFileSync('src/components/ui/PackageCard.tsx','utf8');
assert.ok(card.indexOf('{service.confirmFirst}')<card.indexOf('Choose This Detail'));
assert.ok(card.indexOf('Choose This Detail')<card.indexOf('highlights.slice(0, 4)'));
assert.match(css,/package-decision \{ min-height: 208px/);
assert.ok(css.includes('rgb(var(--pkg) / 0.08), rgba(10,10,11,0.40)'));
for(const id of ['second-nature','first-impression','cabin-refresh','precision','precision-plus']){
 const finish=finishFor(id).rgb.split(' ').map(Number);
 const scene=blend([10,10,11],[255,255,255],.15).map(v=>v*.78);
 const outer=blend(finish,blend([30,30,29],scene,.58),.1);
 for(const backing of [blend(finish,outer,.08),blend([10,10,11],outer,.40)]){
  assert.ok(contrast(rgb('#f6f1e7'),blend([10,10,11],backing,.18))>=4.5,'Price labels on translucent inset');
  for(const stop of ['#f4e8d1','#dcc6a1'])assert.ok(contrast(rgb(stop),backing)>=3,'Large satin price');
 }
 for(const alpha of [.38,.24])assert.ok(contrast(rgb(colors.ivory),blend([10,10,11],outer,alpha))>=4.5,'Decision copy');
}
assert.ok(card.indexOf('SpecRow label="Covers"')>card.indexOf('id={detailsId}'));
assert.match(card,/highlights\.slice\(0, 4\)/);
assert.equal((card.match(/Choose This Detail/g)||[]).length,1);
assert.ok(card.indexOf('Choose This Detail')<card.indexOf('aria-controls={detailsId}'));
assert.ok(card.indexOf('{service.difference}')>card.indexOf('id={detailsId}'));
assert.doesNotMatch(card,/Signature care/);
assert.match(card,/<h3[^>]*>\{service.name\}<\/h3>/);
assert.match(css,/\.pkg-card \.package-price \.gilded \* \{\s*text-shadow: none/);
assert.match(css,/color: #dcc6a1;\s*background-image: none/);
assert.match(css,/@supports \(\(background-clip: text\)/);
assert.match(css,/@media \(forced-colors: active\)/);
for(const tone of ['#f4e8d1','#dcc6a1']){
 const background=blend([10,10,11],blend([235,212,154],blend([30,30,29],[255,255,255],.58),.1),.58);
 assert.ok(contrast(rgb(tone),background)>=3,'Large price gradient on worst-case localized backing');
}

assert.ok(fs.readFileSync('src/App.tsx','utf8').includes("scenes: ['lakeside', 'showroom', 'platform']"));
assert.ok(fs.readFileSync('src/components/layout/GarageEntrance.tsx','utf8').includes('SCENE_IMAGE.lakeside'));
const backdrop=fs.readFileSync('src/components/layout/SceneBackdrop.tsx','utf8');
assert.match(backdrop,/showroomLighting = false/);
assert.match(backdrop,/showroomLighting \? 0\.24 : 0\.4/);
assert.ok(backdrop.includes('rgba(10,10,11,0.22) 100%'));
assert.ok(backdrop.includes('rgba(10,10,11,0.85) 100%'));
const app=fs.readFileSync('src/App.tsx','utf8');
assert.ok(app.includes("showroomLighting={['/', '/services', '/memberships'].includes(path)"));
const collections=fs.readFileSync('src/components/home/Collections.tsx','utf8');
assert.ok(collections.includes('gap-6 lg:gap-8'));
assert.ok(collections.includes('lg:max-w-[904px]'));
assert.equal((904-32)/2,(896-24)/2);
assert.ok(fs.readFileSync('src/components/layout/MobileActionBar.tsx','utf8').includes('satin-book'));
console.log(`PASS: ${count} declared/composited material contrast and finish checks; all five identities, unchanged mobile price ordering and exterior/indoor scene sources. Not screenshot, computed-browser, EN/ES or authenticated HQ evidence.`);
