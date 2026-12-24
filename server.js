// Local preview server for the static Emótsii app.
const http = require('node:http');
const fs = require('node:fs');
const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/art.js': ['art.js', 'text/javascript; charset=utf-8'],
  '/dialogue-bank.js': ['dialogue-bank.js', 'text/javascript; charset=utf-8'],
  '/writing-styles.css': ['writing-styles.css', 'text/css; charset=utf-8'],
  '/emotsii-icon.png': ['emotsii-icon.png', 'image/png'],
  '/emotsii-rainbow.png': ['emotsii-rainbow.png', 'image/png'],
  '/visual-overhaul.css': ['visual-overhaul.css', 'text/css; charset=utf-8'],
  '/artifacts.js': ['artifacts.js', 'text/javascript; charset=utf-8'],
  '/mascot-rotation.js': ['mascot-rotation.js', 'text/javascript; charset=utf-8'],
  '/manifest.webmanifest': ['manifest.webmanifest', 'application/manifest+json'],
  '/service-worker.js': ['service-worker.js', 'text/javascript; charset=utf-8'],
  '/pwa.js': ['pwa.js', 'text/javascript; charset=utf-8'],
  '/account-loader.js': ['account-loader.js', 'text/javascript; charset=utf-8'],
  '/journal-sync.js': ['journal-sync.js', 'text/javascript; charset=utf-8'],
  '/local-vault.js': ['local-vault.js', 'text/javascript; charset=utf-8'],
  '/icon-192.png': ['icon-192.png', 'image/png'],
  '/icon-512.png': ['icon-512.png', 'image/png'],
  '/icon-maskable-512.png': ['icon-maskable-512.png', 'image/png'],
  '/app.js': ['app.js', 'text/javascript; charset=utf-8'],
  '/firebase-config.js': ['firebase-config.js', 'text/javascript; charset=utf-8'],
  '/mask.svg': ['mask.svg', 'image/svg+xml']
};
http.createServer((req, res) => {
  const file = files[new URL(req.url, 'http://localhost').pathname];
  if (!file) { res.writeHead(404); res.end(); return; }
  fs.readFile(require('node:path').join(__dirname, file[0]), (err, contents) => {
    if (err) { res.writeHead(500); res.end(); return; }
    res.writeHead(200, {'Content-Type': file[1]}); res.end(contents);
  });
}).listen(Number(process.env.PORT || 8765), '127.0.0.1', () => {
  console.log('Emótsii is available at http://127.0.0.1:' + (process.env.PORT || 8765));
});
