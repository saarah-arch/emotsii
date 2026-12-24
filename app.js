import { observeAccount, signIn, signOutAccount } from "./account-loader.js";
import { track, records, applyRecord, syncJournal } from "./journal-sync.js";
import { readVault, writeVault } from "./local-vault.js";

(() => {
  'use strict';
  let currentUser = null, activeUid=null, syncStatus='Device only', syncTimer, syncing=false, syncAgain=false;

  const moods = [
    ['Main Character Energy','Confidence / Empowerment','gold'],
    ['Ferally Happy','Euphoria / Elation','gold'],
    ['Chaotic Good','Playfulness / Mischievous Joy','fire'],
    ['Unhinged Productivity','Hyperfocus / Manic Motivation','gold'],
    ['Sparkly Delulu','Optimism / Daydreaming','gold'],
    ['Sunbeam Cat','Contentment / Bliss','gold'],
    ['Sleepy Houseplant','Calm / Fatigue','stone'],
    ['Sentient Pebble','Apathy / Emotional Neutrality','stone'],
    ['Goblin Mode','Self-Indulgence / Sloth','stone'],
    ['Smooth Brain','Mental Exhaustion / Brain Fog','stone'],
    ['Buffered / Loading','Confusion / Indecision','stone'],
    ['Cryptid Sighting','Social Withdrawal / Introversion','stone'],
    ['Iced Coffee Vibration','Jittery Anxiety / Restlessness','fire'],
    ['Existential Noodle','Dread / Existential Anxiety','sad'],
    ['Soggy Toast','Sadness / Defeat','sad'],
    ['Victorian Ghost','Melancholy / Nostalgia','sad'],
    ['Dumpster Fire (Cozy)','Acceptance of Chaos / Gallows Humor','fire'],
    ['Drama Llama','Frustration / Overreaction','fire'],
    ['Swamp Creature','Irritability / Grumpiness','sad'],
    ['Battery at 1%','Burnout / Depletion','sad']
  ];
  const washes = ['#ffbf47','#5de1a1','#d369ff','#a9e84a','#f4a3e8','#ffb35c','#80d9cf','#8196de','#dc8970','#97c9ed','#90e4b9','#9b73de','#ffb947','#a5a7f3','#64baf0','#83a7bb','#ff6844','#b875dc','#81c653','#ed8faf'];
  const icons = {
    leaf:'<path d="M4 19C3 8 9 3 21 3c0 12-6 18-17 16Z M4 20 16 8"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18m-13 4h3m3 0h3"/>',
    tools:'<path d="m14 5 5 5m-2-8a6 6 0 0 0-7 8L3 17l4 4 7-8a6 6 0 0 0 8-7l-5 4-4-4Z"/>'
  };
  const icon = k => `<svg class="ui-icon" viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg>`;
  const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const iso = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
  const today = () => iso(new Date());
  const monthName = (y,m) => new Date(y,m,1).toLocaleDateString(undefined,{month:'long'});
  const defaults = {nudges:false,time:'20:00',tone:'Sassy Toad',ambient:0,soundscape:'Rain',sfx:false,pokeSfx:true,haptic:false,reduce:false,favorites:[0,1,4,6,14,18],companion:'Toad',hat:'None',surface:'mood',texture:'stone'};
  const guestKey='mossbound-journal-v1', profileKey='emotsii-active-profile';
  function readLocal(k,fallback){try{return JSON.parse(localStorage.getItem(k))??fallback;}catch(e){return fallback;}}
  function writeLocal(k,value){try{localStorage.setItem(k,JSON.stringify(value));return true;}catch(e){return false;}}
  const accountKey=uid=>'emotsii-account-'+encodeURIComponent(uid);
  function loadJournal(k){
    const saved=readLocal(k,{});
    return {entries:Array.isArray(saved.entries)?saved.entries:[],drafts:Array.isArray(saved.drafts)?saved.drafts:[],settings:{...defaults,...saved.settings}};
  }
  const cachedProfile=readLocal(profileKey,null);
  if(cachedProfile?.uid){activeUid=cachedProfile.uid;currentUser={...cachedProfile,cached:true};syncStatus='Waiting for connection';}
  let key=activeUid?accountKey(activeUid):guestKey;
  let data=loadJournal(key),syncMeta=readLocal(key+':sync',{}),accountReady=false;
  const vaultKeys=new Set();
  async function restoreOverflow(k){
    if(!readLocal(k,{}).overflow)return;
    try{
      const saved=await readVault(k);
      if(key===k&&saved){data={entries:saved.data.entries||[],drafts:saved.data.drafts||[],settings:{...defaults,...saved.data.settings}};syncMeta=saved.meta||{};}
    }catch(error){toast('Could not open the local journal vault.');}
  }
  let tab='Terrarium', view='month', year=new Date().getFullYear(), month=new Date().getMonth(), zoom=1, editing=null, recorder=null, stream=null, audioContext=null, ambientNode=null, lastNudge='', lastComment=null;
  let quoteText='',quoteTab='',hoverMood=-1,settingName='the workbench',sliderTimer;
  const app=document.getElementById('app'), overlay=document.getElementById('overlay');


  function saveLocal(){
    const queueVault=()=>{
      const k=key;vaultKeys.add(k);
      writeVault(k,{data,meta:syncMeta}).then(()=>{
        // Replace the large localStorage value only after the vault write succeeds.
        if(!writeLocal(k,{overflow:true}))toast('Could not mark the local journal vault.');
        else try{localStorage.removeItem(k+':sync');}catch(e){}
      }).catch(()=>toast('Local storage is full. Export a backup to keep your changes.'));
      return true;
    };
    if(vaultKeys.has(key)||readLocal(key,{}).overflow||!writeLocal(key,data))return queueVault();
    if(activeUid&&!writeLocal(key+':sync',syncMeta))return queueVault();
    return true;
  }
  function persist(){
    if(activeUid)track(data,syncMeta);
    const ok=saveLocal();if(ok&&activeUid)scheduleSync();return ok;
  }
  function scheduleSync(){
    if(!activeUid||!accountReady)return;
    clearTimeout(syncTimer);syncTimer=setTimeout(runSync,700);
  }
  function syncLabel(status){
    syncStatus=status;
    const el=document.getElementById('cloud-status');if(el)el.textContent=status;
  }
  async function runSync(){
    if(!activeUid||!accountReady)return;
    if(syncing){syncAgain=true;return;}
    if(!navigator.onLine){syncLabel('Offline · changes saved on this device');return;}
    const uid=activeUid;let received=false;syncing=true;syncLabel('Syncing…');
    try{
      await syncJournal(uid,()=>activeUid===uid?records(data,syncMeta):[],record=>{
        if(activeUid===uid&&applyRecord(data,syncMeta,record))received=true;
      });
      if(activeUid===uid){
        // Seed settings for a new account after the first cloud read.
        const hadSettings=!!syncMeta.settings;
        if(!hadSettings)track(data,syncMeta);
        if(received||!hadSettings){saveLocal();if(!editing)render();}
        syncLabel('Synced with Google account');
        if(!hadSettings)syncAgain=true;
      }
    }catch(error){
      if(received&&activeUid===uid){saveLocal();if(!editing)render();}
      if(activeUid===uid)syncLabel(error?.code==='permission-denied'?'Firestore access denied · check project rules':'Sync unavailable · saved on this device');
    }finally{
      syncing=false;if(syncAgain){syncAgain=false;scheduleSync();}
    }
  }
  function switchJournal(user){
    const uid=user?.uid||null;
    if(uid===activeUid){currentUser=user;return;}
    clearTimeout(syncTimer);close();activeUid=uid;currentUser=user;accountReady=false;
    key=uid?accountKey(uid):guestKey;data=loadJournal(key);syncMeta=readLocal(key+':sync',{});
    if(uid)writeLocal(profileKey,{uid,displayName:user.displayName||'Gardener',email:user.email||''});
    else{try{localStorage.removeItem(profileKey);}catch(e){}}
    lastComment=null;quoteText='';quoteTab='';syncLabel(uid?'Connecting to Firestore…':'Device only');
  }
  async function offerGuestImport(uid){
    const guest=readLocal(guestKey,{}).overflow?(await readVault(guestKey))?.data||loadJournal(guestKey):loadJournal(guestKey);
    if(activeUid!==uid)return;
    const decisionKey='emotsii-guest-choice-'+encodeURIComponent(uid);
    if((!guest.entries.length&&!guest.drafts.length)||readLocal(decisionKey,false))return;
    modal('Bring your device journal?',`<p>This device has ${guest.entries.length} stories and ${guest.drafts.length} drafts. Copy them to this Google account so they can sync across devices?</p>
      <p class="muted" style="margin-top:8px">The original device-only journal will remain available when signed out.</p>
      <div class="actions" style="margin-top:14px"><button class="btn primary" id="guest-copy">Copy to account</button><button class="btn" id="guest-keep">Keep separate</button></div>`);
    document.getElementById('guest-keep').onclick=()=>{writeLocal(decisionKey,true);close();};
    document.getElementById('guest-copy').onclick=()=>{
      if(activeUid!==uid)return;
      for(const kind of ['entries','drafts'])for(const original of guest[kind]){
        const existing=data[kind].find(e=>e.id===original.id);
        if(!existing)data[kind].push(original);
        else if(JSON.stringify(existing)!==JSON.stringify(original))data[kind].push({...original,id:crypto.randomUUID()});
      }
      writeLocal(decisionKey,true);persist();close();render();toast('Device stories copied to this account.');
    };
  }
  async function handleAccount(user,info={}){
    if(info.unavailable){accountReady=false;syncLabel(activeUid?'Waiting for connection':'Device only');return;}
    if(user&&readLocal('emotsii-signed-out',false)){
      signOutAccount().then(()=>{try{localStorage.removeItem('emotsii-signed-out');}catch(e){}}).catch(()=>{});
      return;
    }
    switchJournal(user);
    if(readLocal(key,{}).overflow)await restoreOverflow(key);
    if(activeUid!==(user?.uid||null))return;
    accountReady=!!user;
    if(user){currentUser=user;writeLocal(profileKey,{uid:user.uid,displayName:user.displayName||'Gardener',email:user.email||''});syncLabel('Connecting to Firestore…');}
    render();
    if(user){offerGuestImport(user.uid).catch(()=>{});scheduleSync();}
  }
  let toastTimer;
  function toast(s){const el=document.getElementById('toast');el.textContent=s;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3000);}
  function feedback(poke=false){
    if(data.settings.haptic && navigator.vibrate)navigator.vibrate(12);
    if(poke?data.settings.pokeSfx!==false:data.settings.sfx){try{const c=audioContext||(audioContext=new AudioContext());const o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.setValueAtTime(poke?280:520,c.currentTime);if(poke)o.frequency.exponentialRampToValueAtTime(640,c.currentTime+.1);g.gain.setValueAtTime(.045,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+(poke ? .18 : .09));o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+(poke ? .2 : .1));}catch(e){}}
  }
  function ambient(){
    try{
      if(ambientNode){ambientNode.stop();ambientNode=null;}
      if(!data.settings.ambient)return;
      const c=audioContext||(audioContext=new AudioContext());c.resume();
      const b=c.createBuffer(1,c.sampleRate*3,c.sampleRate), a=b.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=b;n.loop=true;f.type=data.settings.soundscape==='Crickets'?'bandpass':'lowpass';f.frequency.value=data.settings.soundscape==='Crickets'?3200:data.settings.soundscape==='Wind'?240:650;g.gain.value=data.settings.ambient/100*.10;n.connect(f);f.connect(g);g.connect(c.destination);n.start();ambientNode=n;
    }catch(e){}
  }
  function header(){
    const authBtn = currentUser
      ? `<button class="btn" data-action="logout" title="${esc(currentUser.email)}">Sign out (${esc(currentUser.displayName?.split(' ')[0] || 'Gardener')})</button>`
      : `<button class="btn primary" data-action="login">Sign in</button>`;

    return `<header class="topbar"><div class="top-inner"><div class="brand"><img src="emotsii-rainbow.png" alt=""><div><div class="brand-name">Emótsii</div><small>Emotion garden</small></div></div><nav class="tabs" aria-label="Main navigation">${[['Terrarium','leaf'],['Sanity Audit','calendar'],['Tinker','tools']].map(([n,i])=>`<button class="tab ${tab===n?'active':''}" data-action="tab" data-value="${n}" ${tab===n?'aria-current="page"':''}>${icon(i)}${n}</button>`).join('')}${authBtn}</nav></div></header>`;
  }
  function terrarium(){
    return `<section class="hero"><div class="hero-copy"><div class="eyebrow">Personal field journal</div><h1>Your emotion garden</h1><p>Every feeling is a little specimen. Pick one and let your story take root.</p></div>${Art.hero()}</section>
      ${companionDock()}
      <div class="section-head"><div><h2>Choose your mood</h2><p>Open a specimen to explore its story drawer.</p></div><span class="count-tag">20 specimens</span></div>
      <section class="mood-grid" aria-label="Emotion specimens">${moods.map((m,i)=>`<article class="mood-card"><button class="mood-open" data-action="drawer" data-value="${i}" data-mood-hover="${i}"><div class="artwell" style="--wash:${washes[i]}"><span class="mood-index">No. ${String(i+1).padStart(2,'0')}</span>${Art.mood(i)}<span class="folder-count">${data.entries.filter(e=>e.mood===i).length} stories</span></div><div class="mood-label"><h3>${esc(m[0])}</h3><p>${esc(m[1])}</p></div></button></article>`).join('')}</section>
      ${data.settings.favorites.length?`<div class="section-head"><div><h2>Pinned specimens</h2><p>Your quick-access moods.</p></div></div><div class="actions pinned-specimens">${data.settings.favorites.map(i=>`<button class="btn" data-action="drawer" data-value="${i}">${esc(moods[i][0])}</button>`).join('')}</div>`:''}`;
  }
  function dayPlant(i){
    return `<svg viewBox="0 0 100 90" aria-hidden="true"><g transform="translate(7 -2) scale(.54)">${Art.mood(i).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>${Art.pot(50,85,1.02)}</svg>`;
  }
  function entryFor(date){return data.entries.filter(e=>e.date===date).at(-1);}
  function streaks(){
    const dates=[...new Set(data.entries.map(e=>e.date))].sort();
    let run=0,best=0,prev=0;
    for(const d of dates){const n=Date.parse(d+'T00:00:00Z')/86400000;run=n===prev+1?run+1:1;best=Math.max(best,run);prev=n;}
    const set=new Set(dates);let current=0,d=new Date(today()+'T00:00:00Z');
    if(!set.has(d.toISOString().slice(0,10)))d.setUTCDate(d.getUTCDate()-1);
    while(set.has(d.toISOString().slice(0,10))){current++;d.setUTCDate(d.getUTCDate()-1);}
    return {current,best};
  }
  const hatThreshold={None:0,Acorn:3,Mushroom:7,Crown:14};
  const hatGlyph={None:'',Acorn:'🌰',Mushroom:'🍄',Crown:'👑'};
  function companionArt(){
    const c=data.settings.companion;
    return `<span class="companion-art" aria-hidden="true">${ArtifactArt.companion(c)}<i>${hatGlyph[data.settings.hat]||''}</i></span>`;
  }
  function say(pool,m=hoverMood){
    const recent=[...data.entries].sort((a,b)=>(b.loggedAt||0)-(a.loggedAt||0)||b.date.localeCompare(a.date))[0];
    const moodIndex=m>=0?m:lastComment?.mood??recent?.mood??7;
    const counts=Array(20).fill(0),prefix=`${year}-${String(month+1).padStart(2,'0')}`;
    data.entries.filter(e=>e.date.startsWith(prefix)).forEach(e=>counts[e.mood]++);
    const total=counts.reduce((a,b)=>a+b,0),common=counts.indexOf(Math.max(...counts));
    const now=new Date(),days=new Date(year,month+1,0).getDate();
    const elapsed=year===now.getFullYear()&&month===now.getMonth()?now.getDate():new Date(year,month,1)>now?0:days;
    const loggedDays=new Set(data.entries.filter(e=>e.date.startsWith(prefix)&&Number(e.date.slice(-2))<=elapsed).map(e=>e.date)).size;
    const context=lastComment?.category||recent?.dialogue?.category||'';
    const extra=pool!=='poke'&&pool!=='tinker'&&['gloomy','energetic','returning','incinerated'].includes(context)?DialogueBank.lines[context][data.settings.tone]||[]:[];
    const tone=pool==='poke'&&data.settings.tone==='Gentle Fern'?'Sassy Toad':data.settings.tone;
    quoteText=MascotRotation.select(pool,tone,{
      mood:moods[pool==='audit'?common:moodIndex]?.[0]||'this mood',
      count:data.entries.filter(e=>e.mood===moodIndex).length,total:data.entries.length,
      streak:streaks().current,ratio:total?Math.round(counts[common]/total*100):0,
      fog:Math.max(0,elapsed-loggedDays),setting:settingName
    },extra,extra.length?context:'');
    quoteTab=tab;
    const target=document.querySelector?.('.mascot-quote');if(target)target.textContent=quoteText;
    return quoteText;
  }
  function companionDock(){
    if(!quoteText||quoteTab!==tab)say(tab==='Terrarium'?'terrarium':tab==='Sanity Audit'?'audit':'tinker');
    return `<aside class="companion-dock"><button class="mascot-poke" data-action="poke" aria-label="Poke ${esc(data.settings.companion)}">${companionArt()}</button><div><span class="dock-name">${esc(data.settings.companion)} · poke me</span><p class="mascot-quote" aria-live="polite">${esc(quoteText)}</p></div></aside>`;
  }
  function garden(){
    let body='';
    if(view==='month'){
      const first=new Date(year,month,1).getDay(), total=new Date(year,month+1,0).getDate();
      body=`<div class="calendar-tools"><button class="round" data-action="prev" aria-label="Previous month">‹</button><h2>${monthName(year,month)} ${year}</h2><button class="round" data-action="next" aria-label="Next month">›</button></div>
      <div class="actions" style="margin-bottom:12px"><button class="btn" data-action="zoomout">−</button><span class="muted">Garden zoom ${Math.round(zoom*100)}%</span><button class="btn" data-action="zoomin">+</button></div>
      <div class="garden-viewport" style="overflow:auto;max-height:65vh"><div class="garden-grid" style="min-width:${zoom*100}%">${'<div class="day empty"></div>'.repeat(first)}${Array.from({length:total},(_,i)=>{
        const d=iso(new Date(year,month,i+1)),e=entryFor(d);
        return `<button class="day ${e?'':'fog'}" data-action="day" data-value="${d}" title="${esc(e?e.title||'Untitled story':'Memory lost to the void')}"><b>${i+1}</b>${e?dayPlant(e.mood):'<svg viewBox="0 0 80 58"><path d="M10 35Q4 24 17 20q5-14 20-7 13-9 23 5 16-1 14 17Z" fill="#b5c2b8" stroke="#889789" stroke-width="1.5"/><path d="M17 42h45m-35 6h28" stroke="#a1afa2" stroke-width="2" stroke-linecap="round"/></svg>'}<span>${esc(e?e.title||moods[e.mood][0]:'Fog of War')}</span></button>`;
      }).join('')}</div></div>`;
    }else{
      body=`<div class="calendar-tools"><button class="round" data-action="yearprev">‹</button><h2>${year}</h2><button class="round" data-action="yearnext">›</button></div><div class="year-grid">${Array.from({length:12},(_,m)=>`<button class="month-tile" data-action="month" data-value="${m}"><strong>${monthName(year,m)}</strong><div class="month-dots">${Array.from({length:new Date(year,m+1,0).getDate()},(_,i)=>`<i class="${entryFor(iso(new Date(year,m,i+1)))?'logged':''}"></i>`).join('')}</div></button>`).join('')}</div>`;
    }
    const monthly=data.entries.filter(e=>e.date.startsWith(`${year}-${String(month+1).padStart(2,'0')}`));
    const counts=Array(20).fill(0);monthly.forEach(e=>counts[e.mood]++);
    const rare=counts.map((n,i)=>({n,i})).filter(o=>o.n).sort((a,b)=>a.n-b.n)[0];
    const common=counts.indexOf(Math.max(...counts));
    return `<div class="page-top"><div><div class="eyebrow">Garden records</div><h1 class="page-title">Sanity Audit</h1><p class="subtle">Explore the seasons of your emotional garden.</p></div><div class="segmented"><button data-action="view" data-value="month" class="${view==='month'?'selected':''}">Month</button><button data-action="view" data-value="year" class="${view==='year'?'selected':''}">Year</button></div></div>
      ${companionDock()}<section class="panel">${body}</section>
      <div class="section-head"><div><h2>Monthly field report</h2><p>${monthName(year,month)} · ${monthly.length} stories</p></div></div>
      <div class="report-grid"><article class="panel"><h3>Vibe forecast</h3><p>${monthly.length?`${Math.round(counts[common]/monthly.length*100)}% of stories feature ${esc(moods[common][0])}. The garden predicts more discoveries ahead.`:'Plant a story to reveal your forecast.'}</p></article>
      <article class="panel">${rare?Art.mood(rare.i).replace('<svg ','<svg class="report-icon" '):''}<h3>Rarest specimen</h3><p>${rare?`${esc(moods[rare.i][0])} · ${rare.n} ${rare.n===1?'story':'stories'}`:'No specimens logged yet.'}</p></article></div>
      <div class="section-head"><div><h2>Poster studio</h2><p>Take your ${year} garden home.</p></div></div><div class="actions"><button class="btn primary" data-action="poster">Export printable poster</button><button class="btn" data-action="timelapse">Export time-lapse</button></div>`;
  }
  const toggle=(label,k,desc='')=>`<label class="setting-row"><span>${label}<small>${desc}</small></span><input class="switch" type="checkbox" data-setting="${k}" ${data.settings[k]?'checked':''}></label>`;
  const options=(k,values)=>`<select data-setting="${k}">${values.map(v=>`<option ${data.settings[k]===v?'selected':''}>${esc(v)}</option>`).join('')}</select>`;
  function settings(){
    return `<div class="page-top"><div><div class="eyebrow">Potting shed</div><h1 class="page-title">Tinker</h1><p class="subtle">Make the garden feel like yours.</p></div></div>
      ${companionDock()}
      <div class="settings-grid">
      <section class="panel setting-panel"><h2>Creature Controls</h2>${toggle('Check-in nudge','nudges','Reminders while the app is open.')}
      <label class="setting-row">Nudge time <input type="time" data-setting="time" value="${esc(data.settings.time)}"></label>
      <label class="setting-row">Mascot tone ${options('tone',['Gentle Fern','Sassy Toad','Unhinged Goblin'])}</label></section>
      <section class="panel setting-panel"><h2>Terrarium Atmosphere</h2><label class="setting-row">Soundscape ${options('soundscape',['Rain','Crickets','Wind'])}</label><label class="setting-row">Ambient volume <input type="range" min="0" max="100" data-setting="ambient" value="${Number(data.settings.ambient)}"></label>
      ${toggle('Tactile sound effects','sfx')}${toggle('Mascot poke sound','pokeSfx')}${toggle('Haptic feedback','haptic','On supported devices.')}${toggle('Reduce motion','reduce','Keep the garden still.')}</section>
      <section class="panel setting-panel"><h2>Specimen Cabinet</h2><div class="setting-row"><span>Favorite moods<small>Pin up to 8 and reorder them.</small></span><button class="btn" data-action="favorites">Edit pins</button></div>
      <label class="setting-row">Companion ${options('companion',['Toad','Pebble','Ghost'])}</label>
      <label class="setting-row"><span>Companion hat<small>Earn hats with a daily streak.</small></span><select data-setting="hat">${Object.entries(hatThreshold).map(([hat,n])=>`<option value="${hat}" ${data.settings.hat===hat?'selected':''} ${streaks().best<n?'disabled':''}>${hat}${n?' · '+n+' days':''}</option>`).join('')}</select></label>
      <label class="setting-row">Writing surface ${options('surface',['mood','fixed'])}</label>
      <label class="setting-row">Fixed texture ${options('texture',['stone','sad','fire','gold'])}</label></section>
      <section class="panel setting-panel"><h2>Seed Vault</h2>
      <div class="setting-row"><span>Google account sync<small id="cloud-status">${esc(syncStatus)}</small></span><button class="btn" data-action="sync">${activeUid?'Sync now':'Sign in'}</button></div>
      <div class="setting-row"><span>Local backup<small>Includes attached audio.</small></span><button class="btn" data-action="backup">Export JSON</button></div>
      <div class="setting-row">Restore backup <button class="btn" data-action="import">Import JSON</button><input id="import-file" type="file" accept=".json,application/json" hidden></div>
      <div class="setting-row">Poster & time-lapse <button class="btn" data-action="studio">Open studio</button></div>
      <div class="setting-row"><span>App lock<small>Device authentication is unavailable in this web version.</small></span></div>
      <div class="setting-row">Compost everything <button class="btn danger" data-action="wipe">Compost</button></div></section>
      <section class="panel setting-panel"><h2>Field Notes & Credits</h2><div class="setting-row">Found a Weird Beetle <button class="btn" data-action="bug">Write report</button></div>
      <div class="setting-row"><span>Android installation<small>Install Emótsii on your home screen.</small></span><button class="btn" data-action="install">Install app</button></div>
      <div class="setting-row">Swamp Oath <button class="btn" data-action="privacy">Read privacy note</button></div>
      <p class="muted" style="margin-top:12px">Specimen v1.0.4 · Grown with chaos<br>Emótsii botanical field illustrations.</p></section>
      </div>`;
  }
  function render(){
    document.body.classList.toggle('reduce-motion',!!data.settings.reduce);
    document.body.setAttribute('data-world',tab==='Terrarium'?'terrarium':tab==='Sanity Audit'?'audit':'tinker');
    app.innerHTML=header()+`<main class="shell">${tab==='Terrarium'?terrarium():tab==='Sanity Audit'?garden():settings()}<footer class="footer"><span>Emótsii · Field journal</span><span>Grown with chaos ✦</span></footer></main>`;
  }
  function modal(title,html){overlay.innerHTML=`<div class="overlay"><section class="dialog" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="dialog-head"><h2>${esc(title)}</h2><button class="close" data-action="close" aria-label="Close">×</button></div>${html}</section></div>`;overlay.querySelector('button')?.focus();}
  function stopMic(){if(recorder && recorder.state==='recording')recorder.stop();if(stream){stream.getTracks().forEach(t=>t.stop());stream=null;}}
  function close(){stopMic();editing=null;overlay.innerHTML='';}
  const stampList=['🐸','🍄','🍃','⚡','☠','☕'];
  function drawer(m){
    const saved=data.entries.filter(e=>e.mood===m),drafts=data.drafts.filter(e=>e.mood===m);
    const tile=(e,draft,i)=>`<button class="seed-tile artifact-${i%10}" style="--wash:${washes[m]}" data-action="${draft?'draft':'inspect'}" data-value="${esc(e.id)}">
      <span class="seed-art">${ArtifactArt.render(e.id,i)}</span><span class="seed-info"><strong>${esc(e.title||'Untitled draft')}</strong>
      <small>${esc(e.date)}${draft?' · Draft':''}</small><span class="seed-indicators">${e.audio?'▣ Cassette ':''}${e.stamps?.length?'✿ Stamped':''}</span></span></button>`;
    modal(moods[m][0],`<div class="drawer-banner" style="--wash:${washes[m]}">${Art.mood(m)}<div><strong>${esc(moods[m][0])}</strong><p>${esc(moods[m][1])}</p></div>
      <button class="drawer-add" data-action="spawn" data-value="${m}" aria-label="Create a new story">+</button></div>
      <div class="section-head"><div><h3>${esc(ArtifactArt.header(m))}</h3><p>Open an artifact to read its story.</p></div></div>
      <div class="seed-grid">${[...drafts.map(e=>({e,draft:true})),...saved.map(e=>({e,draft:false}))].map(({e,draft},i)=>tile(e,draft,i)).join('')||'<p class="muted">No stories yet. Tap + to plant your first one.</p>'}</div>`);
  }
  function spawn(m){
    const draft={id:crypto.randomUUID(),mood:m,date:today(),title:'',text:'',stamps:[],audio:''};
    data.drafts.push(draft);persist();editor(m,draft,true);
  }
  function paperOrnaments(m){
    const symbols=['✧','🐾','✦','❧','✧','☀','❦','◆','✦','◌','🐌','◉','✧','〰','☂','♧','✦','ϟ','♧','☘'];
    const captions=['Solar proclamation','Zoomie snapshot','Mushroom ticket','Field graph','Holographic vellum','Sunlit linen','Fern scroll','Slate tablet','Hoard ticket','Fog glass','Snail scroll','Classified dossier','Espresso ticket','Mist glass','Rain notebook','Mourning dossier','Ember scroll','Storm snapshot','Bog slate','Clover notebook'];
    return `<span class="paper-caption" aria-hidden="true">${captions[m]}</span><span class="paper-ornament" aria-hidden="true">${symbols[m]} · ${symbols[m]} · ${symbols[m]}</span><span class="paper-specimen" aria-hidden="true">${Art.mood(m)}</span>
      <span class="paper-particles" aria-hidden="true">${Array.from({length:6},(_,i)=>`<i style="--x:${(i*37+11)%94}%;--y:${(i*23+9)%85}%;--delay:-${i*.7}s"></i>`).join('')}</span>`;
  }
  function paperLayout(m){
    return ['scroll','polaroid','ticket','graph','glass','linen','scroll','slate','ticket','glass','scroll','dossier','ticket','glass','spiral','dossier','scroll','polaroid','slate','spiral'][m];
  }
  function editor(m,e=null,isDraft=false){
    editing={id:e?.id||null,mood:m,stamps:[...(e?.stamps||[])],audio:e?.audio||'',incinerate:false,isDraft};
    const skin=data.settings.surface==='fixed'?data.settings.texture:moods[m][2];
    modal(e&&!isDraft?'Edit story':moods[m][0],`<div class="sheet ${esc(skin)} mood-writing-${m} layout-${paperLayout(m)}">${paperOrnaments(m)}${m===9?'<button class="fog-wipe btn" data-action="wipefog">Shake to wipe fog</button>':''}<div class="fields"><div><label for="story-title">Title</label><input id="story-title" type="text" maxlength="120" value="${esc(e?.title||'')}" placeholder="Name this story"></div><div><label for="story-date">Date</label><input id="story-date" type="date" value="${esc(e?.date||today())}"></div></div>
      <label for="story-text">Field notes</label><textarea id="story-text" placeholder="What happened in your garden today?">${esc(e?.text||'')}</textarea><div class="stamp-mark" id="stamp-mark">${esc(editing.stamps.join(' '))}</div></div>
      <div class="stamps"><span class="muted">Corner stamps</span>${stampList.map(s=>`<button class="stamp" data-action="stamp" data-value="${s}" aria-label="Add ${s} stamp">${s}</button>`).join('')}<button class="btn" data-action="clearstamps">Clear</button></div>
      <div class="cassette"><div><strong>▣ Pocket cassette</strong><small>Record up to 5 seconds of audio.</small></div><button class="btn" id="record" data-action="record">● Record 5s</button><div id="audio-preview" style="width:100%">${editing.audio?`<audio controls src="${esc(editing.audio)}"></audio>`:''}</div></div>
      ${moods[m][2]==='fire'?`<label class="setting-row">Incinerate on save <input class="switch" type="checkbox" id="incinerate"></label>`:''}
      <div class="actions"><button class="btn primary" id="save-story" data-action="save">Save story</button><button class="btn" data-action="close">Cancel</button>${isDraft?`<button class="btn danger" data-action="discard-draft">Discard draft</button>`:''}</div>`);
  }
  function inspect(e){
    const skin=data.settings.surface==='fixed'?data.settings.texture:moods[e.mood][2];
    const others=data.entries.filter(item=>item.date===e.date&&item.id!==e.id);
    modal(e.title||'Untitled story',`<p class="muted" style="margin-bottom:10px">${esc(e.date)} · ${esc(moods[e.mood][0])}</p><div class="sheet ${esc(skin)} mood-writing-${e.mood} layout-${paperLayout(e.mood)}">${paperOrnaments(e.mood)}<div class="read-story">${esc(e.text)}</div><div class="stamp-mark">${esc((e.stamps||[]).join(' '))}</div></div>
      ${e.audio?`<div class="cassette"><strong>▣ Pocket cassette</strong><audio controls src="${esc(e.audio)}"></audio></div>`:''}
      ${others.length?`<div class="stamps"><span class="muted">Other stories this day</span>${others.map(item=>`<button class="btn" data-action="inspect" data-value="${esc(item.id)}">${esc(item.title)}</button>`).join('')}</div>`:''}
      <div class="actions" style="margin-top:14px"><button class="btn primary" data-action="edit" data-value="${esc(e.id)}">Edit story</button><button class="btn danger" data-action="delete" data-value="${esc(e.id)}">Delete</button></div>`);
  }
  async function record(){
    const btn=document.getElementById('record'), current=editing;
    if(!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder){toast('Audio recording is unavailable in this browser.');return;}
    if(recorder?.state==='recording'){recorder.stop();return;}
    try{
      const mic=await navigator.mediaDevices.getUserMedia({audio:true});
      if(editing!==current){mic.getTracks().forEach(t=>t.stop());return;}
      stream=mic;recorder=new MediaRecorder(mic);
      const chunks=[], active=recorder;
      active.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
      active.onstop=()=>{
        mic.getTracks().forEach(t=>t.stop());if(stream===mic)stream=null;
        const reader=new FileReader();
        reader.onload=()=>{if(editing===current){current.audio=String(reader.result);const preview=document.getElementById('audio-preview');if(preview){const audio=document.createElement('audio');audio.controls=true;audio.src=current.audio;preview.replaceChildren(audio);}const save=document.getElementById('save-story');if(save)save.disabled=false;}};
        reader.readAsDataURL(new Blob(chunks,{type:active.mimeType||'audio/webm'}));
        if(btn)btn.textContent='● Record 5s';
      };
      active.start();btn.textContent='■ Stop';document.getElementById('save-story').disabled=true;setTimeout(()=>{if(active.state==='recording')active.stop();},5000);
    }catch(e){toast('Microphone access was unavailable.');}
  }
  function saveStory(){
    if(!editing)return;
    const date=document.getElementById('story-date').value, title=document.getElementById('story-title').value.trim(), text=document.getElementById('story-text').value.trim();
    if(!date||!/^\d{4}-\d{2}-\d{2}$/.test(date)){toast('Choose a valid date.');return;}
    if(!title&&!text){toast('Add a title or a few words first.');return;}
    const incinerate=document.getElementById('incinerate')?.checked;
    const mood=editing.mood,now=new Date(),id=editing.id||crypto.randomUUID();
    const dialogue={...DialogueBank.context({date,mood,entries:data.entries,excludeId:id,hour:now.getHours(),minute:now.getMinutes(),incinerated:incinerate}),mood,seed:id};
    lastComment=dialogue;
    if(incinerate){
      if(editing.id)data.entries=data.entries.filter(e=>e.id!==editing.id);
      data.entries.push({id,mood,date,title:'Composted ember',text:'A note was composted into the garden.',stamps:[],audio:'',loggedAt:Date.now(),dialogue});
    }else{
      const entry={id,mood,date,title:title||'Untitled story',text,stamps:editing.stamps,audio:editing.audio,loggedAt:Date.now(),dialogue};
      const idx=data.entries.findIndex(e=>e.id===entry.id);
      if(idx<0)data.entries.push(entry);else data.entries[idx]=entry;
    }
    data.drafts=data.drafts.filter(d=>d.id!==id);
    const skin=moods[editing.mood][2];
    persist();close();render();say('terrarium',mood);drawer(mood);toast(incinerate?'The note became compost.':'Story planted in your garden.');
    if(!data.settings.reduce&&(skin==='sad'||incinerate))saveAnimation(incinerate);
  }
  function saveAnimation(ashes){
    const el=document.createElement('div');el.className='save-flourish '+(ashes?'ashes':'boat');el.setAttribute('aria-hidden','true');
    el.innerHTML=ashes?'<svg viewBox="0 0 90 80"><path d="M23 62q-9-13 7-26 1 12 9 10 11-9 10-30 28 22 23 39-4 14-25 17Z" fill="#dc8644" stroke="#96613b"/><path d="M37 64q-4-12 12-24 0 13 11 21-6 11-23 3" fill="#f5cb6c"/></svg>':'<svg viewBox="0 0 90 80"><ellipse cx="45" cy="65" rx="42" ry="8" fill="#91b5bc"/><path d="M8 43 44 59 82 41 63 61 24 62Z" fill="#e5e8dc" stroke="#688c97" stroke-width="2"/><path d="m23 48 22-30 18 31-18 10Z" fill="#f4efe0" stroke="#688c97" stroke-width="2"/><path d="m45 18 0 41" stroke="#9aaeb0"/></svg>';
    document.body.append(el);setTimeout(()=>el.remove(),1800);
  }
  function download(blob,name){
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  function backup(){download(new Blob([JSON.stringify({version:1,...data},null,2)],{type:'application/json'}),`emotsii-backup-${today()}.json`);}
  async function importFile(file){
    if(!file)return;
    try{
      const obj=JSON.parse(await file.text());
      if(!Array.isArray(obj.entries)||obj.entries.some(e=>!e||!Number.isInteger(e.mood)||e.mood<0||e.mood>=20||!/^\d{4}-\d{2}-\d{2}$/.test(e.date)||typeof e.text!=='string'))throw Error();
      const entries=obj.entries.map(e=>({id:String(e.id||crypto.randomUUID()),mood:e.mood,date:e.date,title:String(e.title||'Untitled story'),text:e.text,stamps:Array.isArray(e.stamps)?e.stamps.filter(s=>stampList.includes(s)):[],audio:typeof e.audio==='string'&&/^data:audio\//.test(e.audio)?e.audio:'',
        loggedAt:Number.isFinite(e.loggedAt)?e.loggedAt:0,
        dialogue:e.dialogue && Object.hasOwn(DialogueBank.lines,e.dialogue.category)?{category:e.dialogue.category,count:Math.max(1,Number(e.dialogue.count)||1),mood:e.mood,seed:String(e.id||'')}:null}));
      const drafts=Array.isArray(obj.drafts)?obj.drafts.filter(d=>d&&Number.isInteger(d.mood)&&d.mood>=0&&d.mood<20&&/^\d{4}-\d{2}-\d{2}$/.test(d.date)).map(d=>({id:String(d.id||crypto.randomUUID()),mood:d.mood,date:d.date,title:String(d.title||''),text:String(d.text||''),stamps:[],audio:''})):[];
      const s=obj.settings||{},settings={...defaults};
      for(const k of ['nudges','sfx','pokeSfx','haptic','reduce'])if(typeof s[k]==='boolean')settings[k]=s[k];
      if(/^\d{2}:\d{2}$/.test(s.time))settings.time=s.time;
      if(['Gentle Fern','Sassy Toad','Unhinged Goblin'].includes(s.tone))settings.tone=s.tone;
      if(['Toad','Pebble','Ghost'].includes(s.companion))settings.companion=s.companion;
      if(['None','Acorn','Mushroom','Crown'].includes(s.hat))settings.hat=s.hat;
      if(['Rain','Crickets','Wind'].includes(s.soundscape))settings.soundscape=s.soundscape;
      if(['mood','fixed'].includes(s.surface))settings.surface=s.surface;
      if(['stone','sad','fire','gold'].includes(s.texture))settings.texture=s.texture;
      if(Number.isFinite(s.ambient))settings.ambient=Math.max(0,Math.min(100,s.ambient));
      if(Array.isArray(s.favorites))settings.favorites=[...new Set(s.favorites.filter(n=>Number.isInteger(n)&&n>=0&&n<20))].slice(0,8);
      modal('Restore seed vault',`<p>Replace the current journal with ${entries.length} stories from this backup?</p><div class="actions" style="margin-top:15px"><button class="btn primary" id="confirm-import">Restore backup</button><button class="btn" data-action="close">Cancel</button></div>`);
      document.getElementById('confirm-import').onclick=()=>{data={entries,drafts,settings};lastComment=null;persist();close();render();toast('Backup restored.');};
    }catch(e){toast('This file is not a valid Emótsii backup.');}
  }
  function favorites(){
    const pins=[...data.settings.favorites];
    function draw(){
      modal('Favorite specimen pins',`<p class="muted">Pin up to eight moods. Use the arrows to reorder them.</p><div>${pins.map((i,p)=>`<div class="setting-row"><span>${esc(moods[i][0])}</span><div class="actions"><button class="btn" data-pin="up" data-pos="${p}" ${p===0?'disabled':''}>↑</button><button class="btn" data-pin="down" data-pos="${p}" ${p===pins.length-1?'disabled':''}>↓</button><button class="btn" data-pin="remove" data-pos="${p}">×</button></div></div>`).join('')}</div><div class="setting-row"><select id="pin-choice">${moods.map((m,i)=>pins.includes(i)?'':`<option value="${i}">${esc(m[0])}</option>`).join('')}</select><button class="btn" id="pin-add" ${pins.length>=8?'disabled':''}>Pin</button></div><button class="btn primary" id="pin-save">Save pins</button>`);
      overlay.querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>{const p=Number(b.dataset.pos),op=b.dataset.pin;if(op==='remove')pins.splice(p,1);else {const q=p+(op==='up'?-1:1);[pins[p],pins[q]]=[pins[q],pins[p]];}draw();});
      document.getElementById('pin-add').onclick=()=>{if(pins.length<8){pins.push(Number(document.getElementById('pin-choice').value));draw();}};
      document.getElementById('pin-save').onclick=()=>{data.settings.favorites=pins;persist();close();render();toast('Pins updated.');};
    }draw();
  }
  function wipe(){
      modal('Compost everything',`<p>This permanently removes all stories, recordings, and preferences from this browser.${activeUid?' Deletions will also sync to your Google account.':''} Export a backup first if you want to keep them.</p><div class="actions" style="margin-top:15px"><button class="btn danger" id="wipe-next">Continue</button><button class="btn" data-action="close">Cancel</button></div>`);
    document.getElementById('wipe-next').onclick=()=>{
      modal('Final compost confirmation',`<label for="wipe-word">Type COMPOST to erase all local data.</label><input type="text" id="wipe-word" style="width:100%;margin:10px 0"><button class="btn danger" id="wipe-confirm" disabled>Erase data</button>`);
      const input=document.getElementById('wipe-word'),b=document.getElementById('wipe-confirm');input.oninput=()=>b.disabled=input.value!=='COMPOST';
        b.onclick=()=>{data={entries:[],drafts:[],settings:{...defaults,favorites:[...defaults.favorites]}};lastComment=null;quoteText='';quoteTab='';MascotRotation.reset();persist();ambient();close();render();toast('The garden has been composted.');};
    };
  }
  function posterCanvas(){
    const canvas=document.createElement('canvas');canvas.width=2400;canvas.height=3200;
    return canvas;
  }
  function paintPoster(canvas,through=12){
    const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    c.fillStyle='#f4ead1';c.fillRect(0,0,w,h);c.strokeStyle='#a68c59';c.lineWidth=5;c.strokeRect(65,65,w-130,h-130);
    c.fillStyle='#344b32';c.textAlign='center';c.font='bold 110px Georgia';c.fillText('Emótsii',w/2,210);c.font='55px Georgia';c.fillText(`${year} · Emotion Garden`,w/2,295);
    const cellW=520,cellH=650;
    for(let m=0;m<through;m++){
      const x=140+(m%4)*cellW,y=400+Math.floor(m/4)*cellH;
      c.fillStyle='#4c5e40';c.font='bold 42px Georgia';c.fillText(monthName(year,m),x+cellW/2,y+42);
      const total=new Date(year,m+1,0).getDate();
      for(let d=1;d<=total;d++){
        const xx=x+38+((d-1)%7)*64,yy=y+100+Math.floor((d-1)/7)*76,e=entryFor(iso(new Date(year,m,d)));
        c.fillStyle=e?washes[e.mood]:'#d9dcca';c.beginPath();c.arc(xx,yy,22,0,Math.PI*2);c.fill();
        if(e){c.fillStyle='#627e4d';c.beginPath();c.ellipse(xx-6,yy-5,6,13,-.5,0,Math.PI*2);c.ellipse(xx+7,yy-5,6,12,.5,0,Math.PI*2);c.fill();}
        c.fillStyle='#58634c';c.font='18px Georgia';c.fillText(String(d),xx,yy+37);
      }
    }
    c.font='italic 40px Georgia';c.fillText('Grown with chaos · Emótsii field journal',w/2,h-140);
  }
  function poster(){
    const canvas=posterCanvas();paintPoster(canvas);
    canvas.toBlob(b=>{if(b){download(b,`emotsii-${year}-poster.png`);toast('Printable poster exported.');}},'image/png');
  }
  function timelapse(){
    if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){toast('Time-lapse export is unavailable in this browser.');return;}
    const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=1600;
    const stream=canvas.captureStream(12),type=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(t=>MediaRecorder.isTypeSupported(t));
    if(!type){stream.getTracks().forEach(t=>t.stop());toast('WebM export is unavailable.');return;}
    const rec=new MediaRecorder(stream,{mimeType:type}),chunks=[];
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
    rec.onstop=()=>{stream.getTracks().forEach(t=>t.stop());download(new Blob(chunks,{type:'video/webm'}),`emotsii-${year}-growth.webm`);toast('Time-lapse exported.');};
    paintPoster(canvas,0);rec.start();let m=0;toast('Growing your time-lapse…');
    const timer=setInterval(()=>{paintPoster(canvas,++m);if(m>=12){clearInterval(timer);setTimeout(()=>rec.stop(),400);}},350);
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-action]');if(!b)return;
    const action=b.dataset.action,v=b.dataset.value;
    feedback(action==='poke');
    switch(action){
      case 'login':
          try{localStorage.removeItem('emotsii-signed-out');}catch(e){}
        signIn()
          .then(res => toast(`Welcome to the garden, ${res.user.displayName}!`))
          .catch(err => { console.error(err); toast('Sign-in failed. Check console.'); });
        break;
      case 'logout':
          if(!navigator.onLine){
            writeLocal('emotsii-signed-out',true);switchJournal(null);
            restoreOverflow(key).then(render);toast('Signed out on this device.');break;
          }
        signOutAccount()
          .then(() => toast('Signed out.'))
          .catch(err => console.error(err));
        break;
        case 'sync':
          if(activeUid&&accountReady)runSync();
          else if(activeUid)toast('Reconnect to verify your account before syncing.');
          else toast('Use Sign in to connect your Google account.');
          break;
      case 'tab':tab=v;quoteTab='';hoverMood=-1;settingName='the workbench';close();render();window.scrollTo(0,0);break;
      case 'install':{
        if(window.EmotsiiInstall?.installed()){toast('Emótsii is already installed.');break;}
        Promise.resolve(window.EmotsiiInstall?.request()).then(shown=>{
          if(!shown)modal('Install Emótsii','<p>In Chrome on Android, open the ⋮ menu and choose <b>Install app</b> or <b>Add to Home screen</b>. Installation requires an HTTPS address.</p>');
        }).catch(()=>toast('Installation is unavailable in this browser.'));
        break;
      }
      case 'poke':{
        say('poke');b.classList.remove('boing');void b.offsetWidth;b.classList.add('boing');break;
      }
      case 'drawer':say('terrarium',Number(v));drawer(Number(v));break;
      case 'spawn':spawn(Number(v));break;
      case 'draft':{const d=data.drafts.find(e=>e.id===v);if(d)editor(d.mood,d,true);break;}
      case 'discard-draft':{
        const id=editing?.id,m=editing?.mood;
        modal('Discard this draft?',`<p>The empty seed packet will be removed.</p><div class="actions" style="margin-top:12px"><button class="btn danger" id="discard-confirm">Discard</button><button class="btn" data-action="close">Cancel</button></div>`);
        document.getElementById('discard-confirm').onclick=()=>{data.drafts=data.drafts.filter(d=>d.id!==id);persist();close();render();drawer(m);};
        break;
      }
      case 'new':editor(Number(v));break;
      case 'close':{const m=editing?.mood;close();if(m!==undefined)drawer(m);break;}
      case 'wipefog':{const sheet=overlay.querySelector('.mood-writing-9');sheet?.classList.toggle('fog-cleared');b.textContent=sheet?.classList.contains('fog-cleared')?'Restore fog':'Shake to wipe fog';break;}
      case 'stamp':if(editing&&editing.stamps.length<6){editing.stamps.push(v);document.getElementById('stamp-mark').textContent=editing.stamps.join(' ');}break;
      case 'clearstamps':if(editing){editing.stamps=[];document.getElementById('stamp-mark').textContent='';}break;
      case 'record':record();break;
      case 'save':saveStory();break;
      case 'view':view=v;render();break;
      case 'prev':case 'next':{const d=new Date(year,month+(action==='prev'?-1:1),1);year=d.getFullYear();month=d.getMonth();render();break;}
      case 'yearprev':year--;render();break;
      case 'yearnext':year++;render();break;
      case 'month':month=Number(v);view='month';render();break;
      case 'zoomin':zoom=Math.min(2.5,zoom+.25);render();break;
      case 'zoomout':zoom=Math.max(1,zoom-.25);render();break;
      case 'day':{const entry=entryFor(v);if(entry)inspect(entry);else {const d=v;modal('Memory lost to the void',`<p class="muted">No story was planted on ${esc(d)}. Choose a specimen to add one.</p><select id="day-mood" style="width:100%;margin:12px 0">${moods.map((m,i)=>`<option value="${i}">${esc(m[0])}</option>`).join('')}</select><button class="btn primary" id="day-create">Create story</button>`);document.getElementById('day-create').onclick=()=>{const m=Number(document.getElementById('day-mood').value);editor(m);document.getElementById('story-date').value=d;};}break;}
      case 'edit':{const entry=data.entries.find(e=>e.id===v);if(entry)editor(entry.mood,entry);break;}
      case 'inspect':{const entry=data.entries.find(e=>e.id===v);if(entry)inspect(entry);break;}
      case 'delete':modal('Delete story?',`<p>This removes the story and its recording.</p><div class="actions" style="margin-top:12px"><button class="btn danger" id="delete-confirm">Delete story</button><button class="btn" data-action="close">Cancel</button></div>`);document.getElementById('delete-confirm').onclick=()=>{data.entries=data.entries.filter(e=>e.id!==v);persist();close();render();toast('Story deleted.');};break;
      case 'favorites':favorites();break;
      case 'backup':backup();break;
      case 'import':document.getElementById('import-file').click();break;
      case 'wipe':wipe();break;
      case 'studio':tab='Sanity Audit';render();window.scrollTo(0,0);break;
      case 'poster':poster();break;
      case 'timelapse':timelapse();break;
        case 'privacy':modal('The Swamp Oath','<p>Signed-out journals stay on this device. When you sign in, your account journal, recordings, and preferences sync to Firestore under your Google account. Device-only stories are copied only if you choose to import them. Exported backups contain your entries and audio.</p>');break;
      case 'bug':modal('Found a Weird Beetle',`<label for="bug-text" class="muted">Describe what happened. Copy your report to share it with the app maintainer.</label><textarea id="bug-text" rows="5" style="width:100%;margin:10px 0"></textarea><button class="btn primary" id="copy-bug">Copy report</button>`);document.getElementById('copy-bug').onclick=async()=>{try{await navigator.clipboard.writeText(document.getElementById('bug-text').value);toast('Report copied.');close();}catch(e){toast('Copy is unavailable. Select the report text to copy it.');}};break;
    }
  });
  document.addEventListener('change',e=>{
    const el=e.target;
    if(el.id==='import-file'){importFile(el.files[0]);el.value='';return;}
    if(!el.dataset.setting)return;
    const k=el.dataset.setting;data.settings[k]=el.type==='checkbox'?el.checked:el.type==='range'?Number(el.value):el.value;
    persist();if(k==='ambient'||k==='soundscape')ambient();document.body.classList.toggle('reduce-motion',!!data.settings.reduce);
    if(k==='companion'||k==='hat'){
      const poke=document.querySelector('.mascot-poke'),name=document.querySelector('.dock-name');
      if(poke){poke.innerHTML=companionArt();poke.setAttribute('aria-label','Poke '+data.settings.companion);}
      if(name)name.textContent=data.settings.companion+' · poke me';
    }
    if(tab==='Tinker'){clearTimeout(sliderTimer);settingName=settingLabels[k]||k;say('tinker');}
  });
  const settingLabels={nudges:'check-in nudges',time:'nudge time',tone:'mascot tone',soundscape:'soundscape',ambient:'ambient volume',sfx:'sound effects',pokeSfx:'poke sound',haptic:'haptics',reduce:'motion',companion:'companion',hat:'hat',surface:'writing surface',texture:'paper texture'};
  document.addEventListener('pointerover',e=>{
    const card=e.target.closest('[data-mood-hover]');
    if(tab!=='Terrarium'||!card||card.contains(e.relatedTarget)||e.pointerType==='touch')return;
    const m=Number(card.dataset.moodHover);if(m!==hoverMood){hoverMood=m;say('terrarium',m);}
  });
  document.addEventListener('focusin',e=>{
    const card=e.target.closest('[data-mood-hover]');if(tab==='Terrarium'&&card){const m=Number(card.dataset.moodHover);if(m!==hoverMood){hoverMood=m;say('terrarium',m);}}
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&overlay.firstChild){const m=editing?.mood;close();if(m!==undefined)drawer(m);}});
  document.addEventListener('input',e=>{
    const el=e.target;
    if(el.id==='story-text'&&el.closest('.mood-writing-19'))el.style.setProperty('--fade',String(Math.max(.78,1-el.value.length/3000)));
    if(el.id==='story-text'){const sheet=el.closest('.sheet');if(sheet)sheet.style.setProperty('--type-shift',`${Math.min(100,el.value.length/8)}%`);}
    if(tab==='Tinker'&&el.type==='range'&&el.dataset.setting){
      settingName=settingLabels[el.dataset.setting]||el.dataset.setting;clearTimeout(sliderTimer);
      sliderTimer=setTimeout(()=>{if(tab==='Tinker')say('tinker');},550);
    }
  });
  document.addEventListener('scroll',e=>{
    if(e.target.classList?.contains('dialog')){
      const sheet=e.target.querySelector('.mood-writing-4');
      if(sheet)sheet.style.setProperty('--scroll-shift',`${Math.min(100,e.target.scrollTop/4)}%`);
    }
  },true);
  let touchDistance=0;
  document.addEventListener('touchstart',e=>{if(e.target.closest('.garden-viewport')&&e.touches.length===2)touchDistance=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);},{passive:true});
  document.addEventListener('touchend',e=>{
    if(touchDistance&&e.changedTouches.length){const t=e.changedTouches[0];const r=e.touches[0];if(r){const d=Math.hypot(t.clientX-r.clientX,t.clientY-r.clientY);zoom=Math.max(1,Math.min(2.5,zoom*d/touchDistance));render();}touchDistance=0;}
  },{passive:true});
  setInterval(()=>{
    const d=new Date(),time=`${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`,mark=today()+time;
    if(data.settings.nudges&&time===data.settings.time&&lastNudge!==mark){lastNudge=mark;toast('Your garden is ready for a check-in.');}
  },15000);
  async function boot(){
    if(readLocal(key,{}).overflow)await restoreOverflow(key);
    observeAccount(handleAccount);render();
  }
  boot();
  window.addEventListener?.('online',()=>observeAccount(handleAccount));
  window.addEventListener?.('offline',()=>syncLabel(activeUid?'Offline · changes saved on this device':'Device only'));
  setInterval(()=>{if(activeUid&&accountReady&&navigator.onLine)runSync();},30000);
})();
