// Đo độ mượt 4 nhân vật trên điện thoại: đóng gói design/thu-4-nguoi.html rồi mở cho điện thoại cùng Wi-Fi vào.
// Chạy: node tools/do-4-nguoi.mjs [địa chỉ mạng của máy tính]. Không ghi địa chỉ thì chỉ mở trên máy này (127.0.0.1).
// Chỉ đưa ra đúng các file đã đóng gói. Kết quả điện thoại gửi về: node_modules/.do-4-nguoi/ket-qua.jsonl, và in ra màn hình.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { build } from 'vite';

const HOST = process.argv[2] || '127.0.0.1';
const PORT = 5190;
const home = path.resolve('node_modules/.do-4-nguoi');
const web = path.join(home, 'web');
await build({ configFile: false, logLevel: 'warn', build: { outDir: web, emptyOutDir: true, chunkSizeWarningLimit: 9999, rollupOptions: { input: path.resolve('design/thu-4-nguoi.html') } } });

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png' };
http.createServer((req, res) => {
  const url = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (req.method === 'POST' && url === '/ket-qua') {
    let body = '';
    req.on('data', (d) => {
      body += d;
      if (body.length > 20000) req.destroy();
    });
    req.on('end', () => {
      try {
        const line = JSON.stringify({ at: new Date().toISOString(), ...JSON.parse(body) });
        fs.appendFileSync(path.join(home, 'ket-qua.jsonl'), line + '\n');
        console.log('KẾT QUẢ', line);
        res.end('ok');
      } catch {
        res.writeHead(400).end();
      }
    });
    return;
  }
  const file = path.join(web, url === '/' ? 'design/thu-4-nguoi.html' : url);
  if (!file.startsWith(web + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) return void res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}).listen(PORT, HOST, () => console.log(`Mở trên điện thoại: http://${HOST}:${PORT}/`));
