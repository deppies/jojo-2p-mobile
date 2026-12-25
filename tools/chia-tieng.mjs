// Chia một mp3 dài thành kho: node tools/chia-tieng.mjs "tai-ve/Ten.mp3" design/kho-tieng/<thư mục> <tiền tố> <file giọng> [chữ hô]
// Máy KHÔNG phân biệt được giọng với nhạc (đã thử, sai nhiều), nên chỗ nào là giọng phải tự soi phổ (soi-tieng.mjs) rồi ghi vào file giọng:
//   v 1-2.3;r 4-8.4;o 9-9.6  (giây trong file gốc) v: nói, kêu; r: hô liên hoàn (ORAORA...); o: một tiếng hô ngay trước cú đấm; h: hát; t: tim đập. File trống nếu không có giọng.
// Phần còn lại máy tự chia theo cú va chạm và chỗ nhỏ tiếng, rồi ghi chu-thich.json (giữ mục game cũ). Xong thì chạy cat-tieng.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { read } from './am-thanh.mjs';

const [, , file, dir, pre, voices, shout = ''] = process.argv;
const R = 12000;
const [l, r] = read(file, R);
const w = R / 100;
const T = Math.floor(l.length / w);
const db = new Float32Array(T); // mỗi ô 10 ms, kênh giữa
const wide = new Float32Array(T); // phần trải hai bên so với giữa: nhạc thì lớn
const dc = [0, 0];
for (let t = 0; t < T; t++) {
  let a = 1e-9, b = 1e-9;
  for (let i = t * w; i < (t + 1) * w; i++) {
    a += ((l[i] + r[i]) / 2) ** 2;
    b += ((l[i] - r[i]) / 2) ** 2;
  }
  db[t] = 10 * Math.log10(a / w);
  wide[t] = b / a;
}
const avg = (a, from, to) => { let s = 0, c = 0; for (let i = Math.max(0, from); i < Math.min(T, to); i++) (s += a[i]), c++; return s / (c || 1); };
const top = (a, b) => { let m = -99; for (let i = a; i < b; i++) m = Math.max(m, avg(db, i, i + 4)); return m; };
const hits = [];
for (let t = 6; t < T - 4; t++) if (avg(db, t, t + 3) - avg(db, t - 6, t - 1) > 8 && avg(db, t, t + 3) > -42 && (!hits.length || t - hits.at(-1) > 7)) hits.push(t);
// Dời mép cắt vào chỗ nhỏ tiếng nhất trong khoảng ±0,1 giây
const snap = (s) => { let b = Math.round(s * 100); let m = b; for (let t = Math.max(1, b - 10); t <= Math.min(T - 2, b + 10); t++) if (avg(db, t - 1, t + 2) < avg(db, m - 1, m + 2) - 0.5) m = t; return m; };
const V = fs.readFileSync(voices, 'utf8').trim().split(';').filter(Boolean).map((s) => { const [, k, a, b] = s.trim().match(/^(\w) ([\d.]+)-([\d.]+)$/); return { k, a: snap(+a), b: snap(+b) }; });
const out = [];
function gap(a, b) {
  if (b - a < 25) { // khe quá ngắn: dính vào khúc trước
    if (out.length) out.at(-1).b = b;
    return;
  }
  let at = a;
  for (const h of hits) if (h > at + 45 && h < b - 25 && top(h, h + 10) > avg(db, h - 40, h - 2) + 9) { out.push({ k: 'x', a: at, b: h - 2 }); at = h - 2; }
  const cut = (p, q) => {
    if (q - p <= 600) return out.push({ k: 'x', a: p, b: q });
    let m = p + 200;
    for (let t = p + 200; t < Math.min(q - 150, p + 600); t++) if (avg(db, t - 5, t + 5) < avg(db, m - 5, m + 5)) m = t;
    cut(p, m);
    cut(m, q);
  };
  cut(at, b);
}
let at = 0;
for (const s of V) {
  if (s.a > at) gap(at, s.a);
  out.push({ ...s, a: Math.max(at, s.a) });
  at = Math.max(at, s.b);
}
gap(at, T);
const size = (d) => (d > -9 ? 'rất to' : d > -15 ? 'to' : d > -24 ? 'vừa' : d > -36 ? 'nhỏ' : 'rất nhỏ');
const say = (s) => String(s).replace('.', ',');
const clips = out.filter((s) => s.b - s.a > 4).map((s, i) => {
  const h = hits.filter((t) => t >= s.a - 1 && t < s.b - 3).map((t) => say(((t - s.a) / 100).toFixed(2).replace(/^-.*/, '0')));
  const loud = top(s.a, s.b);
  const music = avg(wide, s.a, s.b) > 0.3;
  const tail = `${size(loud)}${music ? ', có nhạc hay tiếng nền trải hai bên' : ', ít nhạc nền'}`;
  const what = {
    v: 'GIỌNG nhân vật (nói, kêu hay hô), chưa rõ lời',
    r: `GIỌNG hô liên hoàn${shout ? ` (đoán là ${shout})` : ''}, thường kèm loạt đấm phía dưới`,
    o: `GIỌNG hô một tiếng ngay trước cú đấm${shout ? ` (đoán là ${shout.split(' ')[0]}!)` : ''}`,
    h: 'giọng hát hay đàn ngân rung',
    t: 'tim đập, mỗi nhịp hai cú trầm, cách nhau khoảng 1 giây; sạch',
    x: loud < -42 ? 'gần im' : h.length >= 5 && h.length / ((s.b - s.a) / 100) > 3 ? 'loạt va đập dồn dập' : h.length ? `${h.length > 1 ? h.length + ' cú va chạm hay tiếng động bật mạnh' : 'một cú va chạm hay tiếng động bật mạnh'}` : music ? 'nhạc nền hay tiếng ngân' : 'tiếng nền, ầm hay gió',
  }[s.k];
  return { file: `${pre}-${String(i + 1).padStart(3, '0')}.mp3`, from: s.a / 100, to: s.b / 100, note: `${what}; ${tail}${s.k === 'x' && h.length ? `; bật ở giây ${h.slice(0, 8).join(', ')}` : ''}`, used: '' };
});
const at0 = path.join(dir, 'chu-thich.json');
fs.mkdirSync(dir, { recursive: true });
const old = fs.existsSync(at0) ? JSON.parse(fs.readFileSync(at0, 'utf8')) : {};
const about = 'Người dùng đưa, 2026-12-25. Khúc GIỌNG do người soi phổ đánh dấu, khúc còn lại máy tự chia và tả theo số đo; chưa nghe bằng tai, lời thoại chưa chép được.';
const line = (list) => (list.length ? `[\n${list.map((c) => '    ' + JSON.stringify(c)).join(',\n')}\n  ]` : '[]');
fs.writeFileSync(at0, `{\n  "source": ${JSON.stringify(file)},\n  "about": ${JSON.stringify(about)},\n  "clips": ${line(clips)},\n  "game": ${line(old.game || [])}\n}\n`);
const got = clips.reduce((s, c) => s + c.to - c.from, 0);
console.log(`${dir}: ${clips.length} khúc (${V.length} khúc giọng), phủ ${got.toFixed(1)}/${(T / 100).toFixed(1)} giây`);
