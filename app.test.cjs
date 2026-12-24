// Run with: node --test app.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {webcrypto} = require('node:crypto');

function fixture(){
  const elements = new Map(), listeners = {}, storage = new Map();
  function element(id){
    if(!elements.has(id))elements.set(id,{innerHTML:'',value:'',checked:false,
      classList:{add(){},remove(){},toggle(){}},querySelector(){return null;}});
    return elements.get(id);
  }
  const document={getElementById:element,querySelector(){return null;},body:{classList:{toggle(){}},setAttribute(){},append(){}},
    createElement(){return {className:'',innerHTML:'',setAttribute(){},remove(){}};},
    addEventListener(type,fn){listeners[type]=fn;}};
  const context=vm.createContext({document,crypto:webcrypto,console,
    observeAccount:callback=>callback(null),
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
    navigator:{},window:{scrollTo(){}},setInterval(){},setTimeout(){},clearTimeout(){}});
  for(const file of ['art.js','dialogue-bank.js','artifacts.js','mascot-rotation.js','journal-sync.js','local-vault.js','app.js']){
    const source=fs.readFileSync(file,'utf8').replace(/^import .*;\r?\n/gm,'').replace(/^export /gm,'');
    vm.runInContext(source,context,{filename:file});
  }
  function click(action,value){listeners.click({target:{closest:()=>({dataset:{action,value},classList:{add(){},remove(){}},offsetWidth:60})}});}
  return {element,click,storage,context,listeners};
}
test('renders all 20 illustrated specimens',()=>{
  const f=fixture(),html=f.element('app').innerHTML;
  assert.equal((html.match(/class="mood-card"/g)||[]).length,20);
  assert.match(html,/Your emotion garden/);
  assert.match(html,/Main Character Energy/);
});
test('creates a story and displays it in the garden',()=>{
  const f=fixture();f.click('new','14');
  assert.match(f.element('overlay').innerHTML,/Soggy Toast/);
  f.element('story-date').value='2026-12-23';
  f.element('story-title').value='Rainy afternoon';
  f.element('story-text').value='A quiet day.';
  f.click('save');
  const saved=JSON.parse(f.storage.get('mossbound-journal-v1'));
  assert.equal(saved.entries[0].mood,14);
  assert.equal(saved.entries[0].title,'Rainy afternoon');
  f.click('tab','Sanity Audit');
  f.click('month','11');
  f.element('app').innerHTML='';
  f.click('yearnext');f.click('yearprev');
  assert.match(f.element('app').innerHTML,/Sanity Audit/);
  f.click('view','year');
  assert.equal((f.element('app').innerHTML.match(/class="month-tile"/g)||[]).length,12);
  f.click('day','2026-12-23');
  assert.match(f.element('overlay').innerHTML,/Rainy afternoon/);
});
test('settings persist and compost requires confirmation',()=>{
  const f=fixture();f.click('tab','Tinker');
  assert.match(f.element('app').innerHTML,/Seed Vault/);
  f.listeners.change({target:{dataset:{setting:'sfx'},type:'checkbox',checked:true}});
  assert.equal(JSON.parse(f.storage.get('mossbound-journal-v1')).settings.sfx,true);
  f.click('wipe');
  assert.match(f.element('overlay').innerHTML,/Continue/);
  assert.equal(JSON.parse(f.storage.get('mossbound-journal-v1')).settings.sfx,true);
});
test('each dialogue situation has five lines for each tone',()=>{
  const f=fixture();
  const counts=JSON.parse(vm.runInContext('JSON.stringify(Object.values(DialogueBank.lines).map(g=>Object.values(g).map(a=>a.length)))',f.context));
  assert.equal(counts.length,9);
  assert.ok(counts.every(group=>group.length===3&&group.every(n=>n===5)));
  assert.equal(counts.flat().reduce((a,b)=>a+b,0),135);
});
test('dialogue recognizes streaks, gaps, late nights and incineration',()=>{
  const f=fixture();
  const run=expr=>JSON.parse(vm.runInContext('JSON.stringify(DialogueBank.context('+expr+'))',f.context));
  assert.equal(run("{date:'2026-12-23',mood:14,entries:[{date:'2026-12-21',mood:19},{date:'2026-12-22',mood:13}],hour:12}").category,'gloomy');
  assert.equal(run("{date:'2026-12-23',mood:1,entries:[{date:'2026-12-21',mood:0},{date:'2026-12-22',mood:4}],hour:12}").count,3);
  assert.equal(run("{date:'2026-12-23',mood:1,entries:[{date:'2026-12-18',mood:0}],hour:12}").category,'returning');
  assert.equal(run("{date:'2026-12-23',mood:7,entries:[],hour:4,minute:30}").category,'lateNight');
  assert.equal(run("{date:'2026-12-23',mood:16,incinerated:true}").category,'incinerated');
});
test('mood drawer spawns a persistent draft and saves it as a story',()=>{
  const f=fixture();f.click('drawer','14');
  assert.match(f.element('overlay').innerHTML,/Open an artifact/);
  f.click('spawn','14');
  const draft=JSON.parse(f.storage.get('mossbound-journal-v1')).drafts[0];
  assert.equal(draft.mood,14);
  assert.match(f.element('overlay').innerHTML,/Record 5s/);
  f.element('story-date').value='2026-12-23';
  f.element('story-title').value='Rain';
  f.element('story-text').value='A quiet day.';
  f.click('save');
  const saved=JSON.parse(f.storage.get('mossbound-journal-v1'));
  assert.equal(saved.drafts.length,0);
  assert.equal(saved.entries[0].id,draft.id);
  assert.ok(saved.entries[0].dialogue.category);
  assert.match(f.element('overlay').innerHTML,/Rain/);
});
test('mascot cycles through a pool and remembers the last ten quotes',()=>{
  const f=fixture();
  const result=JSON.parse(vm.runInContext(`JSON.stringify(Array.from({length:12},()=>MascotRotation.select('poke','Sassy Toad')))`,f.context));
  assert.equal(new Set(result).size,12);
  const state=JSON.parse(f.storage.get('emotsii-mascot-rotation-v1'));
  assert.equal(state.recentQuotes.length,10);
  const next=vm.runInContext("MascotRotation.select('poke','Sassy Toad')",f.context);
  assert.ok(!result.slice(-10).includes(next));
});
test('artifact tiles use different objects and headers do not repeat immediately',()=>{
  const f=fixture();
  const result=JSON.parse(vm.runInContext(`JSON.stringify([ArtifactArt.header(11),ArtifactArt.header(11),ArtifactArt.render('a',0),ArtifactArt.render('b',1)])`,f.context));
  assert.notEqual(result[0],result[1]);
  assert.notEqual(result[2],result[3]);
  assert.match(result[2],/viewBox/);
});
test('tab visits and pokes rotate without repeating recent lines',()=>{
  const f=fixture();
  let previous=JSON.parse(f.storage.get('emotsii-mascot-rotation-v1')).recentQuotes.at(-1).text;
  for(const tab of ['Sanity Audit','Tinker','Terrarium','Sanity Audit','Terrarium']){
    f.click('tab',tab);
    const current=JSON.parse(f.storage.get('emotsii-mascot-rotation-v1')).recentQuotes.at(-1).text;
    assert.notEqual(current,previous);previous=current;
    f.click('poke');
    const poked=JSON.parse(f.storage.get('emotsii-mascot-rotation-v1')).recentQuotes.at(-1).text;
    assert.notEqual(poked,previous);previous=poked;
  }
});
