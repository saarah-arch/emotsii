const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

test('manifest declares standalone display and valid Android icon dimensions',()=>{
  const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'));
  assert.equal(manifest.display,'standalone');
  assert.equal(manifest.start_url,'./');
  assert.ok(manifest.icons.some(i=>i.purpose==='maskable'));
  for(const icon of manifest.icons){
    const bytes=fs.readFileSync(icon.src.replace('./',''));
    assert.equal(bytes.subarray(1,4).toString(),'PNG');
    const [w,h]=icon.sizes.split('x').map(Number);
    assert.equal(bytes.readUInt32BE(16),w);
    assert.equal(bytes.readUInt32BE(20),h);
  }
});
test('every offline shell asset exists and navigation has a cached fallback',async()=>{
  const handlers={},cached=[];
  const cache={addAll:async paths=>{cached.push(...paths);},match:async()=>'<offline page>'};
  const context=vm.createContext({
    self:{addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:async()=>{},clients:{claim:async()=>{}},location:{origin:'https://example.test'}},
    caches:{open:async()=>cache,keys:async()=>[],delete:async()=>true},
    fetch:async()=>{throw Error('offline');},URL
  });
  vm.runInContext(fs.readFileSync('service-worker.js','utf8'),context);
  let pending;
  handlers.install({waitUntil:p=>pending=p});await pending;
  assert.ok(cached.length>=15);
  for(const asset of cached)assert.ok(fs.existsSync(asset==='./'?'index.html':asset.slice(2)),asset);
  handlers.fetch({request:{method:'GET',url:'https://example.test/',mode:'navigate'},respondWith:p=>pending=p});
  assert.equal(await pending,'<offline page>');
});
