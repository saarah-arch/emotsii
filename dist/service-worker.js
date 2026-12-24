/* Increment the version when shipping changes to the app shell. */
const CACHE='emotsii-shell-v3';
const SHELL=[
  './','./index.html','./manifest.webmanifest','./style.css','./writing-styles.css',
  './visual-overhaul.css','./art.js','./dialogue-bank.js','./artifacts.js',
  './mascot-rotation.js','./app.js','./account-loader.js','./journal-sync.js','./local-vault.js','./pwa.js',
  './emotsii-rainbow.png','./icon-192.png','./icon-512.png','./icon-maskable-512.png'
];
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(SHELL)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys
    .filter(key=>key.startsWith('emotsii-shell-')&&key!==CACHE)
    .map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url);
  if(req.method!=='GET'||url.origin!==self.location.origin)return;
  if(req.mode==='navigate'){
    event.respondWith(fetch(req).catch(()=>caches.open(CACHE).then(cache=>cache.match('./index.html'))));
    return;
  }
  event.respondWith(caches.open(CACHE).then(async cache=>{
    const hit=await cache.match(req);
    return hit||fetch(req);
  }));
});
