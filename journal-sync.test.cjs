const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const {webcrypto}=require('node:crypto');
function moduleContext(){
  const c=vm.createContext({crypto:webcrypto,console});
  vm.runInContext(fs.readFileSync('journal-sync.js','utf8').replace(/^export /gm,''),c);
  return c;
}
test('tracks edits and tombstones and ignores stale remote versions',()=>{
  const c=moduleContext();
  const result=JSON.parse(vm.runInContext(`
    const d={entries:[{id:'one',mood:2,date:'2026-12-01',text:'first',audio:'data:audio/test'}],drafts:[],settings:{tone:'Sassy Toad'}};
    const m={};track(d,m);const first=m['entry:one'].version;
    d.entries[0].text='edited';track(d,m);const edited=m['entry:one'].version;
    const stale=applyRecord(d,m,{id:'entry:one',version:first,deleted:true,value:null});
    d.entries=[];track(d,m);
    JSON.stringify({first,edited,deleted:m['entry:one'].deleted,stale,records:records(d,m)});
  `,c));
  assert.ok(result.edited>result.first);assert.equal(result.stale,false);
  assert.equal(result.deleted,true);assert.ok(result.records.some(r=>r.id==='entry:one'&&r.deleted));
});
test('remote records merge independently and large payloads split safely',()=>{
  const c=moduleContext();
  const result=JSON.parse(vm.runInContext(`
    const d={entries:[],drafts:[],settings:{}},m={};
    const ok=applyRecord(d,m,{id:'entry:a',version:'1760000000000-abc',deleted:false,value:{id:'a',mood:1,date:'2026-01-01',text:'hello'}});
    const parts=splitPayload('abc😀def',4);
    JSON.stringify({ok,d,parts});
  `,c));
  assert.equal(result.ok,true);assert.equal(result.d.entries[0].text,'hello');
  assert.equal(result.parts.join(''),'abc😀def');
  assert.ok(result.parts.every(p=>!/[\uD800-\uDBFF]$/.test(p)));
});
test('cloud adapter round-trips audio, isolates accounts and removes superseded chunks',async()=>{
  const c=moduleContext(),api=vm.runInContext('({track,records,applyRecord,syncRecordsWith})',c);
  const store=new Map();
  const snap=path=>({id:path.split('/').at(-1),exists:()=>store.has(path),data:()=>store.get(path)});
  const sdk={
    collection:(_db,...p)=>p.join('/'),doc:(base,...p)=>[base,...p].join('/'),
    getDocsFromServer:async path=>({docs:[...store.keys()].filter(k=>k.startsWith(path+'/')&&!k.slice(path.length+1).includes('/')).map(snap)}),
    getDocFromServer:async path=>snap(path),
    writeBatch:()=>{const ops=[];return {
      set:(p,v)=>ops.push(()=>store.set(p,structuredClone(v))),
      delete:p=>ops.push(()=>store.delete(p)),commit:async()=>ops.forEach(op=>op())
    };},
    runTransaction:async(_db,fn)=>{const ops=[];const result=await fn({
      get:async p=>snap(p),set:(p,v)=>ops.push(()=>store.set(p,structuredClone(v)))
    });ops.forEach(op=>op());return result;}
  };
  const a={entries:[{id:'a',mood:2,date:'2026-01-01',text:'hello',audio:'data:audio/webm;base64,'+'a'.repeat(250000)}],drafts:[],settings:{tone:'Gentle Fern'}},am={};
  api.track(a,am);
  await api.syncRecordsWith(sdk,{},'alice',()=>api.records(a,am),r=>api.applyRecord(a,am,r));
  const b={entries:[],drafts:[],settings:{}},bm={};
  await api.syncRecordsWith(sdk,{},'alice',()=>api.records(b,bm),r=>api.applyRecord(b,bm,r));
  assert.equal(b.entries[0].audio,a.entries[0].audio);
  const other={entries:[],drafts:[],settings:{}},om={};
  await api.syncRecordsWith(sdk,{},'bob',()=>api.records(other,om),r=>api.applyRecord(other,om,r));
  assert.equal(other.entries.length,0);
  a.entries=[];api.track(a,am);
  await api.syncRecordsWith(sdk,{},'alice',()=>api.records(a,am),r=>api.applyRecord(a,am,r));
  await api.syncRecordsWith(sdk,{},'alice',()=>api.records(b,bm),r=>api.applyRecord(b,bm,r));
  assert.equal(b.entries.length,0);
  assert.equal([...store.keys()].filter(k=>k.includes('/parts/')).length,0);
});
