// Chỉ chạy trong `npm run dev`: cho trang design/chinh-so.html đọc chú thích và ghi số vào khối TUNE của src/moves/<tên>.js, src/rules.js (rules), src/stages/<tên>.js (map-<tên>).
// GET  /__tune/info?file=ringo  -> { notes: { 'basic.damage': 'chú thích', ... }, values: { 'basic.damage': 10, ... } }
// POST /__tune/save  { file: 'ringo', values: { 'basic.damage': 12 } } -> { ok, changed }
// Chỉ thay đúng những con số được gửi lên, mọi chữ và chú thích khác trong file giữ nguyên.
import fs from 'node:fs';
import path from 'node:path';

const MOVES = path.resolve('src/moves');

// Đọc khối `export const TUNE = { ... }`: vị trí từng con số, đường dẫn (basic.damage) và chú thích đi kèm
export function scanTune(src) {
  const at = src.indexOf('export const TUNE = {');
  if (at < 0) return null;
  let i = src.indexOf('{', at) + 1;
  const stack = [];
  const fields = [];
  const notes = {};
  let above = []; // dòng chú thích đứng riêng, dành cho khoá ngay sau
  let onLine = []; // các khoá trên dòng đang đọc
  let key = null;
  let depth = 1;
  while (i < src.length && depth > 0) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') {
      let e = src.indexOf('\n', i);
      if (e < 0) e = src.length;
      const text = src.slice(i + 2, e).trim();
      if (onLine.length) notes[onLine[0]] ??= text;
      else above.push(text);
      i = e;
      continue;
    }
    if (c === '\n') {
      onLine = [];
      i++;
      continue;
    }
    if (c === "'" || c === '"' || c === '`') {
      const e = src.indexOf(c, i + 1);
      i = e < 0 ? src.length : e + 1;
      continue;
    }
    if (c === '{') {
      stack.push(key);
      key = null;
      depth++;
      i++;
      continue;
    }
    if (c === '}') {
      stack.pop();
      above = [];
      depth--;
      i++;
      continue;
    }
    const m = /^([A-Za-z_$][\w$]*)\s*:/.exec(src.slice(i, i + 80));
    if (m && !/[\w$.]/.test(src[i - 1] || '')) {
      key = m[1];
      const p = [...stack, key].join('.');
      onLine.push(p);
      if (above.length) notes[p] = above.join(' ');
      above = [];
      i += m[0].length;
      const v = /^\s*(-?\d+(?:\.\d+)?(?:e-?\d+)?)\b/.exec(src.slice(i, i + 40));
      if (v) {
        const start = i + v[0].length - v[1].length;
        fields.push({ path: p, start, end: start + v[1].length, value: Number(v[1]) });
        i += v[0].length;
      }
      continue;
    }
    i++;
  }
  return { fields, notes };
}

const fileOf = (name) => {
  if (!/^[a-z0-9-]+$/.test(name || '')) return null;
  const f = name === 'rules' ? path.resolve('src/rules.js') // luật chung
    : name.startsWith('map-') ? path.resolve('src/stages', name.slice(4) + '.js') // cơ chế map
    : path.join(MOVES, name + '.js');
  return fs.existsSync(f) ? f : null;
};

function send(res, code, data) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

export default function tuneServer() {
  const justWrote = new Map(); // file -> lúc ghi: trang đã có số mới rồi, khỏi tải lại trang
  return {
    name: 'jojo-tune-server',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__tune/info', (req, res) => {
        const f = fileOf(new URL(req.url, 'http://x').searchParams.get('file'));
        if (!f) return send(res, 404, { error: 'no such file' });
        const t = scanTune(fs.readFileSync(f, 'utf8'));
        if (!t) return send(res, 404, { error: 'no TUNE block' });
        send(res, 200, { notes: t.notes, values: Object.fromEntries(t.fields.map((x) => [x.path, x.value])) });
      });
      server.middlewares.use('/__tune/save', (req, res) => {
        if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
        let body = '';
        req.on('data', (d) => (body += d));
        req.on('end', () => {
          try {
            const { file, values } = JSON.parse(body);
            const f = fileOf(file);
            if (!f) return send(res, 404, { error: 'no such file' });
            const src = fs.readFileSync(f, 'utf8');
            const t = scanTune(src);
            if (!t) return send(res, 404, { error: 'no TUNE block' });
            let out = src;
            let changed = 0;
            for (const x of [...t.fields].sort((a, b) => b.start - a.start)) {
              if (!(x.path in values)) continue;
              const v = Number(values[x.path]);
              if (!Number.isFinite(v) || v === x.value) continue;
              out = out.slice(0, x.start) + String(Math.round(v * 1e6) / 1e6) + out.slice(x.end);
              changed++;
            }
            if (changed) {
              justWrote.set(path.normalize(f), Date.now());
              fs.writeFileSync(f, out);
            }
            send(res, 200, { ok: true, changed });
          } catch (e) {
            send(res, 400, { error: String(e) });
          }
        });
      });
    },
    // File vừa ghi từ trang chỉnh số: trận đang chạy đã dùng số mới, đừng tải lại trang
    handleHotUpdate({ file }) {
      const t = justWrote.get(path.normalize(file));
      if (t && Date.now() - t < 3000) {
        justWrote.delete(path.normalize(file));
        return [];
      }
    },
  };
}
