// `npm run tai-mp3`: đưa RIÊNG trang tải mp3 ra internet để dùng từ điện thoại khác mạng (đường hầm Cloudflare, cloudflared).
// Không dùng máy chủ dev: máy chủ đó đọc được cả dự án và ghi được số liệu nhân vật.
// Ai cũng tới được địa chỉ, nhưng phải có khoá (nằm sau dấu # của link in ra, lưu ở tai-ve/.khoa) mới tải và nghe được.
// Đổi khoá: xoá tai-ve/.khoa rồi chạy lại. Tắt: Ctrl + C.
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { OUT, findTool, handleMp3, readBody, send, sendMp3, toolDirs } from './mp3-server.js';

const PORT = Number(process.env.PORT) || 5199;
const PAGE = {
  '/': ['design/tai-mp3.html', 'text/html; charset=utf-8'],
  '/tai-mp3.js': ['design/tai-mp3.js', 'text/javascript; charset=utf-8'],
};

const KEY_FILE = path.join(OUT, '.khoa');
fs.mkdirSync(OUT, { recursive: true });
if (!fs.existsSync(KEY_FILE)) fs.writeFileSync(KEY_FILE, crypto.randomBytes(24).toString('base64url'));
const KEY = fs.readFileSync(KEY_FILE, 'utf8').trim();
if (KEY.length < 32) throw new Error('Khoá trong tai-ve/.khoa quá ngắn, xoá file đó rồi chạy lại');

const hash = (text) => crypto.createHash('sha256').update(text).digest();
const isKey = (text) => crypto.timingSafeEqual(hash(text || ''), hash(KEY));
const cookieKey = (req) => /(?:^|;\s*)mp3key=([\w-]+)/.exec(req.headers.cookie || '')?.[1];

const server = http.createServer((req, res) => {
  res.setHeader('X-Robots-Tag', 'noindex');
  res.setHeader('Referrer-Policy', 'no-referrer');
  const url = req.url.split('?')[0];
  if (req.method === 'GET' && Object.hasOwn(PAGE, url)) {
    const [file, type] = PAGE[url];
    res.setHeader('Content-Type', type);
    return res.end(fs.readFileSync(path.resolve(file)));
  }
  if (req.method === 'POST' && url === '/login') {
    return readBody(req, (body) => {
      if (!isKey(body)) return send(res, 403, { error: 'Sai khoá' });
      res.setHeader('Set-Cookie', `mp3key=${KEY}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=31536000`);
      send(res, 200, { ok: true });
    });
  }
  if (!isKey(cookieKey(req))) return send(res, 403, { error: 'Thiếu khoá: mở bằng đúng link đầy đủ mà máy tính in ra' });
  if (url.startsWith('/__mp3/')) {
    req.url = req.url.slice('/__mp3'.length);
    return handleMp3(req, res, { remote: true });
  }
  if ((req.method === 'GET' || req.method === 'HEAD') && url.startsWith('/tai-ve/')) {
    return sendMp3(req, res, url.slice('/tai-ve/'.length));
  }
  send(res, 404, { error: 'not found' });
});

server.listen(PORT, '127.0.0.1', () => {
  const cloudflared = findTool('cloudflared', toolDirs());
  if (!cloudflared) {
    console.log('Chưa có cloudflared. Chạy: winget install --id Cloudflare.cloudflared --exact');
    return server.close();
  }
  console.log('Đang mở đường hầm...');
  const tunnel = spawn(cloudflared, ['tunnel', '--no-autoupdate', '--url', `http://127.0.0.1:${PORT}`], { windowsHide: true });
  let shown = false;
  let last = '';
  const read = (data) => {
    last = (last + data).slice(-4000);
    const link = /https:\/\/[a-z0-9]+(?:-[a-z0-9]+)+\.trycloudflare\.com/.exec(last);
    if (!link || shown) return;
    shown = true;
    console.log(`\nMở link này trên điện thoại (đừng đưa cho người khác):\n\n${link[0]}/#${KEY}\n\nTắt: Ctrl + C. Mỗi lần chạy lại thì địa chỉ đổi.`);
  };
  tunnel.stdout.on('data', read);
  tunnel.stderr.on('data', read);
  tunnel.on('error', (e) => console.error(String(e)));
  tunnel.on('close', () => {
    console.log(shown ? 'Đường hầm đã đóng.' : 'Không mở được đường hầm:\n' + last);
    process.exit(1);
  });
  const quit = () => {
    tunnel.kill();
    process.exit(0);
  };
  process.on('SIGINT', quit);
  process.on('SIGTERM', quit);
});
