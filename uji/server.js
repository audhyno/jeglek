// Server berkas statis untuk mencoba di komputer sendiri.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const TIPE = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.json': 'application/json' };
const akar = path.resolve('public'), pintu = Number(process.env.PORT) || 4173;
http.createServer((q, s) => {
  const p = path.join(akar, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!p.startsWith(akar) || !fs.existsSync(p)) return s.writeHead(404).end('Tidak ada');
  s.writeHead(200, { 'content-type': TIPE[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(s);
}).listen(pintu, () => console.log('http://localhost:' + pintu));
