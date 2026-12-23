// Local preview server for the static Mossbound app.
const http = require('node:http');
const fs = require('node:fs');
const files = {
  '/': ['index.html', 'text/html; charset=utf-8'],
  '/index.html': ['index.html', 'text/html; charset=utf-8'],
  '/style.css': ['style.css', 'text/css; charset=utf-8'],
  '/art.js': ['art.js', 'text/javascript; charset=utf-8'],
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
  console.log('Mossbound is available at http://127.0.0.1:' + (process.env.PORT || 8765));
});
