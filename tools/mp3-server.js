// Chỉ chạy trong `npm run dev`: cho trang design/tai-mp3.html tải tiếng từ link YouTube về thư mục tai-ve/ (không đưa lên git).
// Cần yt-dlp và ffmpeg cài sẵn trên máy (cách cài: design/huong-dan.md, mục Tải mp3 từ YouTube).
// Tải được nhiều file cùng lúc: mỗi lệnh /get là một yt-dlp riêng, trang tự xếp hàng (design/tai-mp3.js).
// GET  /__mp3/list  -> { ready, missing: ['yt-dlp'], files: [{ name, size }] }
// Tên file ở mọi lệnh: 'bài.mp3', hay 'thư mục/bài.mp3' nếu nằm trong thư mục con của tai-ve (chỉ một tầng)
// POST /__mp3/get   { url, name, folder } (name: tên file tự đặt, trống thì lấy tên video; folder: thư mục con, trống thì nằm ngay trong tai-ve) -> từng dòng JSON: { percent } | { step } | { done: 'tên file' } | { error }
// POST /__mp3/playlist { url } -> { title, items: [{ id, title, have: đã tải rồi }], more: còn nữa nhưng chỉ lấy MAX_LIST bài đầu }; trang chọn bài rồi gọi /get từng bài
// POST /__mp3/delete { name } -> xoá hẳn một file mp3 trong tai-ve
// POST /__mp3/open  -> mở thư mục tai-ve
// Chỉ nhận lệnh từ chính máy này: `vite --host` mở cả cho điện thoại cùng Wi-Fi, nhưng máy khác không được tải. Dùng từ điện thoại qua internet: tools/mp3-public.js.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';

export const OUT = path.resolve('tai-ve');
const HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'];
const MAX_LIST = 200; // playlist dài hơn (hay Mix của YouTube, dài vô tận) thì chỉ lấy bấy nhiêu bài đầu
const AGE = /confirm your age|age.restricted/i; // yt-dlp báo video giới hạn độ tuổi
const LOCAL = ['localhost', '127.0.0.1', '[::1]'];

// PATH, cộng thêm chỗ winget để chương trình: vừa cài xong thì PATH của cửa sổ đang mở chưa có
export function toolDirs() {
  const dirs = (process.env.PATH || '').split(path.delimiter).filter(Boolean);
  const winget = path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WinGet');
  dirs.push(path.join(winget, 'Links'));
  dirs.push(path.join(os.homedir(), '.cloudflared'), 'C:\\Program Files (x86)\\cloudflared');
  const packages = path.join(winget, 'Packages');
  if (fs.existsSync(packages)) {
    for (const name of fs.readdirSync(packages).filter((n) => /^(yt-dlp|DenoLand|Cloudflare)\./i.test(n))) {
      const dir = path.join(packages, name);
      dirs.push(dir);
      // ffmpeg nằm sâu hơn: <gói>/<bản>/bin
      for (const sub of fs.readdirSync(dir, { withFileTypes: true })) if (sub.isDirectory()) dirs.push(path.join(dir, sub.name, 'bin'));
    }
  }
  return dirs;
}

export function findTool(name, dirs) {
  const file = process.platform === 'win32' ? name + '.exe' : name;
  return dirs.map((d) => path.join(d, file)).find((f) => fs.existsSync(f));
}

function tools() {
  const dirs = toolDirs();
  const ytdlp = findTool('yt-dlp', dirs);
  const ffmpeg = findTool('ffmpeg', dirs);
  return { dirs, ytdlp, ffmpeg, missing: [!ytdlp && 'yt-dlp', !ffmpeg && 'ffmpeg'].filter(Boolean) };
}

function youtubeLink(text) {
  try {
    const u = new URL(String(text).trim());
    return /^https?:$/.test(u.protocol) && HOSTS.includes(u.hostname) ? u.href : null;
  } catch {
    return null;
  }
}

// Máy khác trong mạng, hay trang web lạ mở trên máy này, đều không gọi được
function fromHere(req) {
  const ip = (req.socket.remoteAddress || '').replace('::ffff:', '');
  const host = (req.headers.host || '').replace(/:\d+$/, '');
  const { origin } = req.headers;
  return (ip === '127.0.0.1' || ip === '::1') && LOCAL.includes(host) && (!origin || origin === 'http://' + req.headers.host);
}

export function readBody(req, done) {
  let body = '';
  req.on('data', (d) => {
    body += d;
    if (body.length > 10000) req.destroy();
  });
  req.on('end', () => done(body));
}

// Đường dẫn một file mp3 đã tải; tên lạ (có thư mục, không phải mp3, không tồn tại) thì null
export function mp3Path(name) {
  if (typeof name !== 'string' || !name.endsWith('.mp3') || /[\\:]/.test(name)) return null;
  const parts = name.split('/');
  if (parts.length > 2 || parts.some((s) => !s || /^\.+$/.test(s))) return null;
  const file = path.join(OUT, ...parts);
  return fs.existsSync(file) ? file : null;
}

// Mọi mp3 trong tai-ve và các thư mục con một tầng
function mp3Files() {
  if (!fs.existsSync(OUT)) return [];
  return fs.readdirSync(OUT, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? fs.readdirSync(path.join(OUT, e.name)).map((n) => `${e.name}/${n}`) : [e.name])).filter((n) => n.endsWith('.mp3'));
}

export function send(res, code, data) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

function stop(child) {
  if (child.exitCode !== null) return;
  // yt-dlp.exe tự mở thêm tiến trình con, phải tắt cả nhánh
  if (process.platform === 'win32') spawn('taskkill', ['/PID', String(child.pid), '/T', '/F'], { windowsHide: true }).on('error', () => {});
  else child.kill();
}

// Đang tải nhiều cái cùng lúc: tên (hay mã video, nếu không đặt tên) nào đang tải thì giữ chỗ, để hai lượt không ghi vào cùng một file
const busy = new Set();
function videoId(url) {
  const u = new URL(url);
  return u.searchParams.get('v') || u.pathname.split('/').filter(Boolean).pop() || url;
}

// Tên người dùng tự đặt (file hay thư mục): bỏ ký tự Windows cấm. Trống thì null
function cleanName(text) {
  const clean = String(text ?? '')
    .replace(/[\\/:*?"<>|\x00-\x1f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/\.mp3$/i, '')
    .slice(0, 100)
    .replace(/^[. ]+|[. ]+$/g, '');
  if (!clean) return null;
  return /^(con|prn|aux|nul|com\d|lpt\d)(\.|$)/i.test(clean) ? '_' + clean : clean;
}
// Trùng file đã có thì thêm (2), (3)... chứ không ghi đè
function ownName(text, folder) {
  const base = cleanName(text);
  if (!base) return null;
  let name = base;
  for (let i = 2; busy.has(`${folder}/${name}`.toLowerCase()) || fs.existsSync(path.join(OUT, folder, name + '.mp3')); i++) name = `${base} (${i})`;
  return name;
}

// Video giới hạn độ tuổi: thử lại một lần bằng phiên đăng nhập YouTube trong Firefox trên máy này. Các video khác không dùng tới tài khoản.
function download(url, wanted, wantedFolder, res) {
  const t = tools();
  if (t.missing.length) return send(res, 503, { error: 'Máy chưa cài ' + t.missing.join(' và ') });
  const folder = cleanName(wantedFolder) || '';
  const dir = path.join(OUT, folder);
  const name = ownName(wanted, folder);
  const key = name ? `${folder}/${name}`.toLowerCase() : `video:${folder.toLowerCase()}/${videoId(url)}`;
  if (busy.has(key)) return send(res, 409, { error: 'Video này đang tải rồi' });
  fs.mkdirSync(dir, { recursive: true });
  busy.add(key);
  // text/event-stream: để đường hầm Cloudflare chuyển từng dòng ngay, không gom lại
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  const say = (data) => res.writableEnded || res.write(JSON.stringify(data) + '\n');

  let child = null;
  let gone = false; // đã bấm Huỷ hay đóng trang
  const run = (login) => {
    child = spawn(
      t.ytdlp,
      [
        ...(login ? ['--cookies-from-browser', 'firefox'] : []),
        '--ignore-config', '--no-playlist', '--newline', '--progress', '--no-simulate', '--no-mtime',
        '--encoding', 'utf-8', '--windows-filenames',
        '-x', '--audio-format', 'mp3', '--audio-quality', '0',
        '--ffmpeg-location', path.dirname(t.ffmpeg),
        '--progress-template', 'download:PCT %(progress._percent_str)s',
        '--print', 'after_move:FILE %(filepath)s',
        '-P', dir, '-o', (name ? name.replaceAll('%', '%%') : '%(title).120B [%(id)s]') + '.%(ext)s',
        '--', url,
      ],
      { windowsHide: true, env: { ...process.env, PATH: t.dirs.join(path.delimiter) } },
    );
    let file = null;
    let error = '';
    const read = (line) => {
      const pct = /PCT\s+([\d.]+)%/.exec(line);
      if (pct) {
        const percent = Number(pct[1]);
        say(percent >= 100 ? { step: 'Đang đổi sang mp3...' } : { percent });
      } else if (line.startsWith('FILE ')) file = (folder && folder + '/') + path.basename(line.slice(5).trim());
      else if (line.startsWith('ERROR:')) error = line.slice(6).trim();
    };
    createInterface({ input: child.stdout }).on('line', read);
    createInterface({ input: child.stderr }).on('line', read);
    child.on('error', (e) => {
      error = String(e);
      busy.delete(key);
    });
    child.on('close', (code) => {
      const ok = code === 0 && file;
      if (!ok && !login && !gone && AGE.test(error)) {
        say({ step: 'Video giới hạn độ tuổi, thử lại bằng Firefox...' });
        return run(true);
      }
      busy.delete(key);
      say(ok ? { done: file } : { error: (login && loginHelp(error)) || error || 'yt-dlp dừng giữa chừng (mã ' + code + ')' });
      res.end();
    });
  };
  run(false);
  res.on('close', () => {
    gone = true;
    stop(child);
  });
}

// Đã thử bằng Firefox mà vẫn hỏng vì đăng nhập: chỉ cách sửa. Lỗi khác thì null
function loginHelp(error) {
  if (/could not find firefox/i.test(error)) return 'Video giới hạn độ tuổi: cài Firefox trên máy tính, đăng nhập YouTube trong đó rồi thử lại';
  if (AGE.test(error)) return 'Video giới hạn độ tuổi: mở Firefox trên máy tính, đăng nhập YouTube bằng tài khoản đủ 18 tuổi, xem thử được video này rồi thử lại';
  return null;
}

// Chỉ đọc danh sách bài, chưa tải gì
function playlist(url, res) {
  const t = tools();
  if (!t.ytdlp) return send(res, 503, { error: 'Máy chưa cài yt-dlp' });
  const child = spawn(
    t.ytdlp,
    ['--ignore-config', '--yes-playlist', '--flat-playlist', '--playlist-end', String(MAX_LIST + 1), '--encoding', 'utf-8', '-J', '--', url],
    { windowsHide: true, env: { ...process.env, PATH: t.dirs.join(path.delimiter) } },
  );
  let out = '';
  let error = '';
  const reply = (code, data) => res.writableEnded || res.destroyed || send(res, code, data);
  child.stdout.setEncoding('utf8').on('data', (d) => (out += d));
  createInterface({ input: child.stderr }).on('line', (line) => line.startsWith('ERROR:') && (error = line.slice(6).trim()));
  child.on('error', (e) => reply(500, { error: String(e) }));
  child.on('close', () => {
    let data = null;
    try {
      data = JSON.parse(out);
    } catch {
      // yt-dlp báo lỗi: không có JSON
    }
    if (!data?.entries) return reply(502, { error: error || 'Không đọc được playlist này' });
    const got = mp3Files();
    // Video riêng tư hay đã xoá thì không tải được, bỏ luôn
    const items = data.entries
      .filter((e) => /^[\w-]{11}$/.test(e?.id) && !/^\[(Private|Deleted) video\]$/.test(e.title))
      .map(({ id, title }) => ({ id, title: title || id, have: got.some((n) => n.endsWith(`[${id}].mp3`)) }));
    reply(200, { title: data.title || 'Playlist', items: items.slice(0, MAX_LIST), more: data.entries.length > MAX_LIST });
  });
  res.on('close', () => stop(child));
}

// Phát một file mp3; part: phần địa chỉ sau /tai-ve/, còn mã hoá %. Có Range: iPhone không phát tiếng nếu máy chủ không trả từng đoạn
export function sendMp3(req, res, part) {
  let name = '';
  try {
    name = decodeURIComponent(part);
  } catch {
    // địa chỉ hỏng: coi như không có file
  }
  const file = mp3Path(name);
  if (!file) return send(res, 404, { error: 'not found' });
  const { size } = fs.statSync(file);
  const m = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
  let start = 0;
  let end = size - 1;
  if (m && (m[1] || m[2])) {
    if (m[1]) {
      start = Number(m[1]);
      if (m[2]) end = Math.min(end, Number(m[2]));
    } else start = Math.max(0, size - Number(m[2]));
    if (start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${size}` });
      return res.end();
    }
    res.statusCode = 206;
    res.setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
  }
  res.setHeader('Content-Type', 'audio/mpeg');
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Content-Length', end - start + 1);
  res.setHeader('Cache-Control', 'private');
  if (req.method === 'HEAD') return res.end();
  fs.createReadStream(file, { start, end }).on('error', () => res.destroy()).pipe(res);
}

// Các lệnh của trang; tools/mp3-public.js dùng chung (remote: gọi từ internet, không mở thư mục trên máy tính)
export function handleMp3(req, res, { remote = false } = {}) {
  const route = req.method + ' ' + req.url.split('?')[0];
  if (route === 'GET /list') {
    const { missing } = tools();
    const files = mp3Files()
      .map((name) => {
        const { size, birthtimeMs } = fs.statSync(path.join(OUT, name));
        return { name, size, at: birthtimeMs };
      })
      .sort((a, b) => b.at - a.at);
    return send(res, 200, { ready: !missing.length, missing, files, remote });
  }
  if (route === 'POST /open' && !remote) {
    fs.mkdirSync(OUT, { recursive: true });
    const opener = { win32: 'explorer.exe', darwin: 'open' }[process.platform] || 'xdg-open';
    spawn(opener, [OUT]).on('error', () => {});
    return send(res, 200, { ok: true });
  }
  if (route === 'POST /delete') {
    readBody(req, (body) => {
      try {
        const file = mp3Path(JSON.parse(body).name);
        if (!file) return send(res, 404, { error: 'Không có file này' });
        fs.unlinkSync(file);
        const dir = path.dirname(file);
        if (dir !== OUT && !fs.readdirSync(dir).length) fs.rmdirSync(dir); // xoá hết bài thì bỏ luôn thư mục trống
        send(res, 200, { ok: true });
      } catch (e) {
        send(res, 400, { error: String(e.message || e) });
      }
    });
    return;
  }
  if (route === 'POST /get' || route === 'POST /playlist') {
    readBody(req, (body) => {
      let url = null;
      let name = '';
      let folder = '';
      try {
        const data = JSON.parse(body);
        name = data.name;
        folder = data.folder;
        url = youtubeLink(data.url);
      } catch {
        // không phải JSON: coi như link sai
      }
      if (!url) return send(res, 400, { error: 'Đây không phải link YouTube' });
      if (route === 'POST /playlist') playlist(url, res);
      else download(url, name, folder, res);
    });
    return;
  }
  send(res, 404, { error: 'not found' });
}

export default function mp3Server() {
  return {
    name: 'jojo-mp3-server',
    apply: 'serve',
    configureServer(server) {
      // Vite tự phát file thì hỏng với tên có dấu # hay ?
      server.middlewares.use('/tai-ve', (req, res) => {
        if (!fromHere(req)) return send(res, 403, { error: 'Chỉ dùng được trên máy tính đang chạy npm run dev' });
        sendMp3(req, res, req.url.split('?')[0].slice(1));
      });
      server.middlewares.use('/__mp3', (req, res) => {
        if (!fromHere(req)) return send(res, 403, { error: 'Chỉ dùng được trên máy tính đang chạy npm run dev, mở bằng địa chỉ localhost' });
        handleMp3(req, res);
      });
    },
  };
}
