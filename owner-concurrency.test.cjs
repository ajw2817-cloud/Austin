const assert = require('node:assert/strict');
const fs = require('node:fs');
const ts = require('typescript');
let rows, mode = '', writes = 0;
const clone = x => JSON.parse(JSON.stringify(x));
const supabase = { from() {
  let patch, filters = [];
  const q = {
    update(p) { patch = p; return q; },
    eq(k, v) { filters.push([k, v]); return q; },
    is(k, v) { filters.push([k, v]); return q; },
    select() { return q; },
    async maybeSingle() {
      if (mode === 'throw') throw Error('network');
      if (mode === 'timeout') return new Promise(() => {});
      const row = rows.find(r => filters.every(([k,v]) => r[k] === v));
      if (!row) return { data: null, error: null };
      if (patch) { writes++; Object.assign(row, patch); }
      if (mode === 'lost') return { data: null, error: { code: 'network' } };
      return { data: clone(row), error: null };
    }
  };
  return q;
}};
const code = ts.transpileModule(fs.readFileSync('src/lib/owner.ts','utf8'), {compilerOptions: {module: ts.ModuleKind.CommonJS}}).outputText;
const mod = {exports:{}};
new Function('require','module','exports',code)(id => id.includes('supabase') ? {supabase} : {isHolidayMode:()=>true}, mod, mod.exports);
const {updateBooking,fetchBooking} = mod.exports;
const original = {id:'fictional-1', updated_at:'2026-12-27T10:00:00.000Z', status:'approved',quoted_total:249,scheduled_at:'2027-01-02T12:00:00.000Z',owner_notes:'',review_requested_at:null};
(async()=>{
  for (const status of ['scheduled','cancelled','completed']) {
    rows=[{...clone(original),status}]; const before=writes;
    const blocked=await Promise.all([updateBooking(clone(rows[0]),{status:'completed'}),updateBooking(clone(rows[0]),{status:'completed'})]);
    assert.ok(blocked.every(result=>'error' in result && !result.uncertain));
    assert.equal(writes,before); assert.equal(rows[0].status,status);
    assert.ok('error' in await updateBooking(clone(rows[0]),{status:'completed'}));
  }
  assert.equal(mod.exports.NEXT_STATUS.scheduled,undefined);
  assert.match(mod.exports.STATUS_META.completed.label,/unverified/);
  rows=[clone(original)];
  const a=clone(original), b=clone(original);
  assert.ok('data' in await updateBooking(a,{quoted_total:349,scheduled_at:'2027-01-03T12:00:00.000Z',status:'scheduled'}));
  assert.ok('error' in await updateBooking(b,{owner_notes:'B proposal'}));
  assert.equal(rows[0].quoted_total,349); assert.equal(rows[0].scheduled_at,'2027-01-03T12:00:00.000Z'); assert.equal(rows[0].owner_notes,'');
  const fresh=(await fetchBooking(b.id)).data;
  assert.ok('data' in await updateBooking(fresh,{owner_notes:'B deliberate retry'}));
  assert.equal(rows[0].quoted_total,349);
  for(const field of ['status','quoted_total','scheduled_at','owner_notes','review_requested_at']) {
    rows=[clone(original)]; const stale=clone(original);
    rows[0][field]=field==='quoted_total'?400:field==='status'?'cancelled':field==='review_requested_at'?'2026-12-27T12:00:00Z':'changed';
    assert.ok('error' in await updateBooking(stale,{owner_notes:'stale'}),field+' same timestamp');
  }
  rows=[clone(original)];
  const results=await Promise.all([updateBooking(clone(original),{status:'scheduled'}),updateBooking(clone(original),{status:'cancelled'})]);
  assert.equal(results.filter(r=>'data'in r).length,1);
  rows=[{...clone(original),status:'completed'}]; const review=clone(rows[0]);
  assert.ok('data' in await updateBooking(review,{review_requested_at:'2026-12-27T11:00:00Z'}));
  assert.ok('error' in await updateBooking(review,{review_requested_at:'2026-12-27T12:00:00Z'}));
  assert.equal(rows[0].review_requested_at,'2026-12-27T11:00:00Z');
  assert.ok('error' in await updateBooking(clone(rows[0]),{review_requested_at:'2026-12-27T12:00:00Z'}));
  rows=[clone(original),{...clone(original),id:'fictional-2'}];
  assert.ok((await Promise.all(rows.map(r=>updateBooking(clone(r),{owner_notes:r.id})))).every(r=>'data'in r));
  rows=[clone(original)];mode='lost'; assert.equal((await updateBooking(clone(original),{owner_notes:'committed'})).uncertain,true);mode='';
  assert.equal((await fetchBooking(original.id)).data.owner_notes,'committed');
  mode='throw';assert.equal((await updateBooking(clone(rows[0]),{owner_notes:'unknown'})).uncertain,true);mode='';
  const realSetTimeout=global.setTimeout;global.setTimeout=(fn)=>realSetTimeout(fn,1);
  mode='timeout';assert.equal((await updateBooking(clone(rows[0]),{owner_notes:'timeout'})).uncertain,true);mode='';global.setTimeout=realSetTimeout;
  assert.ok('error' in await updateBooking({...original,updated_at:''},{owner_notes:'missing revision'}));
  assert.ok('error' in await updateBooking({...original,owner_notes:undefined},{owner_notes:'missing field'}));
  const drawer=fs.readFileSync('src/components/owner/RequestDrawer.tsx','utf8');
  assert.match(drawer,/inFlight\.current \|\| blocked/);
  assert.match(drawer,/generation !== refreshGeneration\.current/);
  assert.match(drawer,/if \(!alive\.current\) return false/);
  assert.match(drawer,/if \(quote !== String\(baseline\.current/);
  assert.match(drawer,/if \(when !== toLocalInput\(baseline\.current/);
  assert.match(drawer,/setBlocked\(uncertain\.current\)/);
  assert.match(drawer,/const saved = await save\(\{ review_requested_at/);
  assert.doesNotMatch(drawer,/updateBooking\(b\.id/);
  const start=drawer.indexOf('export default function RequestDrawer');
  const end=drawer.indexOf('  const windowLabel');
  const extracted=drawer.slice(start,end).replace('export default function RequestDrawer','function RequestDrawer')+' return {save,quote,when,notes,setQuote,setWhen,setNotes,blocked,busy,proposedAction}; }';
  const compiled=ts.transpileModule(extracted,{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
  let slots=[],cursor=0,effects=[],effectCursor=0,pending=[],calls=[],resolveSave,callbacks=0;
  const hooks={
    useState(initial){const i=cursor++;if(!(i in slots))slots[i]=initial;return [slots[i],v=>{slots[i]=typeof v==='function'?v(slots[i]):v;}];},
    useRef(initial){const i=cursor++;if(!(i in slots))slots[i]={current:initial};return slots[i];},
    useEffect(fn,deps){const i=effectCursor++;if(!effects[i]||deps.some((d,j)=>d!==effects[i].deps[j]))pending.push(()=>{effects[i]?.cleanup?.();effects[i]={deps,cleanup:fn()};});}
  };
  const timeModule={exports:{}};
  new Function('module','exports',ts.transpileModule(fs.readFileSync('src/lib/ownerTime.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(timeModule,timeModule.exports);
  const make=new Function('useState','useRef','useEffect','toLocalInput','resolveScheduleInput','updateBooking','NEXT_STATUS','STATUS_META','smsLink','reviewMessage','window',compiled+';return RequestDrawer;');
  const draw=make(hooks.useState,hooks.useRef,hooks.useEffect,timeModule.exports.toLocalInput,timeModule.exports.resolveScheduleInput,async(expected,patch)=>{calls.push({expected:clone(expected),patch:clone(patch)});return new Promise(r=>resolveSave=r);},{approved:{to:'scheduled'}},{scheduled:{label:'Scheduled'}},()=>'',()=>'',{addEventListener(){},removeEventListener(){},location:{}});
  let props={booking:clone(original),reviewUrl:'',onClose(){},onSaved(){callbacks++;},onOpenSettings(){}};
  function render(){cursor=0;effectCursor=0;const h=draw(props);pending.splice(0).forEach(fn=>fn());return h;}
  let h=render();h.setNotes('only notes');h=render();const first=h.save();const double=h.save();
  assert.equal(calls.length,1);assert.deepEqual(calls[0].patch,{owner_notes:'only notes'});
  resolveSave({data:{...original,owner_notes:'only notes',updated_at:'2026-12-27T10:00:01Z'}});await Promise.all([first,double]);
  h=render();assert.equal(callbacks,1);assert.equal(h.notes,'only notes');
  h.setQuote('399');h=render();const second=h.save({status:'scheduled'});
  props={...props,booking:{...original,quoted_total:500,updated_at:'2026-12-27T10:00:02Z'}};render();
  resolveSave({data:{...original,quoted_total:399,status:'scheduled',updated_at:'2026-12-27T10:00:03Z'}});await second;
  h=render();assert.equal(callbacks,1);assert.equal(h.blocked,true);assert.equal(h.quote,'399');assert.deepEqual(h.proposedAction,{status:'scheduled'});
  console.log('PASS: extracted drawer executes notes-only save, rapid duplicate exclusion, successful baseline update, refreshed-during-save callback suppression and retained proposed status/quote.');
  console.log('PASS: fictional stale A/B edits, all five same-timestamp field conflicts, simultaneous transition/cancellation, deliberate fresh retry, independent visits, duplicate review marker, committed lost response, rejection/timeout unknown, missing revision, and source guards for rapid saves/unmount/refresh. No live API calls.');
})().catch(e=>{console.error(e);process.exitCode=1;});
