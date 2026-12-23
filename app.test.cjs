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
  const document={getElementById:element,body:{classList:{toggle(){}},append(){}},
    createElement(){return {className:'',innerHTML:'',setAttribute(){},remove(){}};},
    addEventListener(type,fn){listeners[type]=fn;}};
  const context=vm.createContext({document,crypto:webcrypto,console,
    localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},
    navigator:{},window:{scrollTo(){}},setInterval(){},setTimeout(){},clearTimeout(){}});
  for(const file of ['art.js','app.js'])vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file});
  function click(action,value){listeners.click({target:{closest:()=>({dataset:{action,value}})}});}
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
