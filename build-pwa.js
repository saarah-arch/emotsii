// Build a static folder suitable for HTTPS hosting.
const fs=require('node:fs');
const path=require('node:path');
const files=[
  'index.html','manifest.webmanifest','service-worker.js','pwa.js','account-loader.js',
  'firebase-config.js','journal-sync.js','local-vault.js','app.js','art.js','dialogue-bank.js','artifacts.js','mascot-rotation.js',
  'style.css','writing-styles.css','visual-overhaul.css','emotsii-rainbow.png',
  'icon-192.png','icon-512.png','icon-maskable-512.png'
];
const out=path.join(__dirname,'dist');
fs.mkdirSync(out,{recursive:true});
for(const file of files)fs.copyFileSync(path.join(__dirname,file),path.join(out,file));
console.log('Emótsii static PWA built in '+out);
