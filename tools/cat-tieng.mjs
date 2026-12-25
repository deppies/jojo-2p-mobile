// Cắt tiếng theo chu-thich.json: node tools/cat-tieng.mjs design/kho-tieng/<thư mục> [game]   (thêm chữ game: chỉ làm lại tiếng trong game)
// clips: { file, from, to, note, used } → cắt nguyên độ to vào chính thư mục đó.
// game (không bắt buộc): tiếng dùng trong game, ghi vào src/audio/files/<name>.mp3. Mỗi tiếng một lớp hay nhiều lớp chồng nhau:
//   { name, level, out, layers: [{ from, to, at, gain, in, out, source, noise, strength, floor, center, untone, lp, hp, rate }] } (một lớp thì viết thẳng from, to... không cần layers)
//   at: lớp này vào ở giây thứ mấy; gain: dB; in, out: giây mờ dần đầu, cuối; source: lấy từ file khác;
//   noise: [[từ, đến]] chỗ chỉ có nhạc hay ồn để trừ đi, strength/floor/center xem clean() trong am-thanh.mjs; untone: [từ, đến] Hz, bỏ nốt nhạc ngân đều trong dải đó; lp, hp: bớt chói, bớt trầm (Hz); rate: >1 nhanh và cao hơn;
//   loop: tiếng kéo dài, trộn bấy nhiêu giây cuối vào đầu để nối vòng không vấp;
//   level: chỉnh cả tiếng cho 40 ms to nhất đúng bấy nhiêu dB (không ghi thì giữ nguyên, chỉ theo gain).
import fs from 'node:fs';
import path from 'node:path';
import { SR, read, write, clean, filter, loud, untone } from './am-thanh.mjs';

const dir = process.argv[2];
const { source, clips = [], game = [] } = JSON.parse(fs.readFileSync(path.join(dir, 'chu-thich.json'), 'utf8'));
if (!fs.existsSync(source)) throw new Error('Không còn file gốc ' + source);

function fade(x, a, z) {
  const na = Math.floor(a * SR);
  const nz = Math.floor(z * SR);
  for (let i = 0; i < x.length; i++) {
    if (i < na) x[i] *= i / na;
    if (x.length - i < nz) x[i] *= (x.length - i) / nz;
  }
}
// Chặn đỉnh ở 0,95: hạ êm quanh chỗ vượt, không cắt cụt sóng
function limit(ch, top = 0.95) {
  const n = ch[0].length;
  const w = Math.floor(0.004 * SR);
  const g = new Float32Array(n).fill(1);
  for (let i = 0; i < n; i++) {
    const p = Math.max(Math.abs(ch[0][i]), Math.abs(ch[1][i]));
    if (p > top) for (let j = Math.max(0, i - w); j <= Math.min(n - 1, i + w); j++) g[j] = Math.min(g[j], top / p);
  }
  let s = 1;
  for (let i = 0; i < n; i++) {
    s = g[i] < s ? g[i] : s + (g[i] - s) * 0.0008;
    for (const c of ch) c[i] *= s;
  }
}
function layer({ from, to, gain = 0, in: a = 0.004, out: z = 0.03, source: src = source, noise, strength, floor, center, untone: bare, lp, hp, rate = 1 }, what) {
  if (!(to - from > 0.03)) throw new Error('Sai giây: ' + what);
  const all = read(src);
  let ch = noise || center ? clean(all, from, to, { noise, strength, floor, center }) : all.map((c) => c.slice(Math.floor(from * SR), Math.floor(to * SR)));
  if (bare) ch = untone(ch, bare === true ? undefined : bare);
  if (rate !== 1) ch = ch.map((c) => Float32Array.from({ length: Math.floor(c.length / rate) }, (_, i) => {
    const p = i * rate;
    const k = Math.floor(p);
    return c[k] + ((c[k + 1] ?? 0) - c[k]) * (p - k);
  }));
  if (lp) ch = ch.map((c) => filter(c, 'lp', lp));
  if (hp) ch = ch.map((c) => filter(c, 'hp', hp));
  const k = 10 ** (gain / 20);
  for (const c of ch) {
    for (let i = 0; i < c.length; i++) c[i] *= k;
    fade(c, a, z);
  }
  return ch;
}
function make(out, g) {
  const parts = (g.layers || [g]).map((l) => [Math.floor((l.at || 0) * SR), layer(l, out)]);
  const n = Math.max(...parts.map(([at, c]) => at + c[0].length));
  let mix = [new Float32Array(n), new Float32Array(n)];
  for (const [at, ch] of parts) ch.forEach((c, k) => c.forEach((v, i) => (mix[k][at + i] += v)));
  if (g.loop) {
    const m = Math.floor(g.loop * SR);
    mix = mix.map((c) => c.map((v, i) => (i < m ? v * Math.sqrt(i / m) + c[n - m + i] * Math.sqrt(1 - i / m) : v)).slice(0, n - m));
  }
  if (g.layers && g.out) mix.forEach((c) => fade(c, 0, g.out));
  if (g.level !== undefined) {
    const k = 10 ** ((g.level - loud(mix)) / 20);
    for (const c of mix) for (let i = 0; i < c.length; i++) c[i] *= k;
  }
  limit(mix);
  write(out, mix);
  return `${(mix[0].length / SR).toFixed(2)}s ${loud(mix).toFixed(1)}dB`;
}
if (process.argv[3] !== 'game') for (const c of clips) make(path.join(dir, c.file), c);
for (const g of game) console.log(g.name, make(`src/audio/files/${g.name}.mp3`, g));
console.log(`${dir}: ${clips.length} đoạn, ${game.length} tiếng trong game`);
