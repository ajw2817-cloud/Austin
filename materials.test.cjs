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
assert.match(css,/blur\(4px\) saturate\(0.95\)/);
assert.match(css,/package-service-name \{ order: -2/);
assert.match(css,/package-price \{ order: -1/);
for(const no of ['01','02','03','04','05'])assert.ok(css.includes(`data-finish='${no}'`));
assert.ok(fs.readFileSync('src/App.tsx','utf8').includes("scenes: ['platform', 'showroom', 'sunset']"));
assert.ok(fs.readFileSync('src/components/layout/GarageEntrance.tsx','utf8').includes('SCENE_IMAGE.lakeside'));
console.log(`PASS: ${count} declared/composited material contrast and finish checks; all five identities, unchanged mobile price ordering and exterior/indoor scene sources. Not screenshot, computed-browser, EN/ES or authenticated HQ evidence.`);
