// Soi một file tiếng trước khi cắt: node tools/soi-tieng.mjs "tai-ve/Ten.mp3" <thư mục ảnh> [từ giây] [dài mấy giây]
// Không ghi từ giây: in danh sách đoạn (ngắt chỗ lặng) và vẽ cả file, mỗi ảnh 3 hàng, mỗi hàng 20 giây. Có ghi: vẽ riêng khúc đó thật to.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const [, , file, dir, from, len] = process.argv;
const ff = (args, opt) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'fatal', '-y', ...args], { maxBuffer: 1 << 30, ...opt });
fs.mkdirSync(dir, { recursive: true });
// Một hàng: hình sóng ở trên, phổ 0–8000 Hz ở dưới, vạch vàng chia đều, chữ là giây trong file gốc
function row(a, d, w, step, out) {
  const f = `[0:a]aformat=channel_layouts=mono,apad=whole_dur=${d},asplit[a][b];[a]showwavespic=s=${w}x110[w];[b]showspectrumpic=s=${w}x300:legend=0:stop=8000[s];[w][s]vstack,drawgrid=w=${w * step / d}:h=0:t=1:c=yellow@0.4,drawtext=text='tu ${a}s, vach ${step}s':x=5:y=5:fontcolor=yellow:fontsize=20`;
  ff(['-ss', String(a), '-t', String(d), '-i', file, '-filter_complex', f, '-frames:v', '1', out], { stdio: ['ignore', 'ignore', 'ignore'] });
}
if (from !== undefined) {
  const out = path.join(dir, `khuc-${from}.png`);
  row(+from, +len || 4, 1760, (+len || 4) > 6 ? 1 : 0.2, out);
  console.log(out);
} else {
  const R = 12000;
  const raw = ff(['-i', file, '-ac', '1', '-ar', String(R), '-f', 'f32le', '-'], { stdio: ['ignore', 'pipe', 'ignore'] });
  const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
  const w = R / 100;
  const e = [];
  for (let i = 0; i + w <= x.length; i += w) {
    let s = 0;
    for (let j = 0; j < w; j++) s += x[i + j] ** 2;
    e.push(10 * Math.log10(s / w + 1e-12));
  }
  const sorted = [...e].sort((a, b) => a - b);
  const floor = sorted[Math.floor(e.length * 0.05)];
  const top = sorted[Math.floor(e.length * 0.98)];
  const gate = Math.max(-50, Math.min(floor + 8, top - 25)); // file có tiếng nền thì ngưỡng cao hơn
  console.log(`dài ${(x.length / R).toFixed(2)} giây, nền ${floor.toFixed(0)} dB, to ${top.toFixed(0)} dB, ngưỡng cắt ${gate.toFixed(0)} dB`);
  let a = -1;
  let q = 0;
  for (let i = 0; i <= e.length; i++) {
    if (e[i] > gate) {
      if (a < 0) a = i;
      q = i;
    } else if (a >= 0 && (i === e.length || i - q > 14)) {
      const v = e.slice(a, q + 1);
      const mx = Math.max(...v);
      const hits = []; // chỗ tiếng bật lên đột ngột
      for (let k = 2; k < v.length; k++) if (v[k] > mx - 14 && v[k] - v[k - 2] > 7 && (!hits.length || k - hits.at(-1) > 6)) hits.push(k);
      if (v.length > 5) console.log(`${(a / 100).toFixed(2)}–${((q + 1) / 100).toFixed(2)} dài ${(v.length / 100).toFixed(2)} to nhất ${mx.toFixed(0)} dB ở +${(v.indexOf(mx) / 100).toFixed(2)} bật ở +${hits.slice(0, 14).map((k) => (k / 100).toFixed(2)).join(', ')}`);
      a = -1;
    }
  }
  const total = x.length / R;
  for (let p = 0, k = 0; p < total; p += 60, k++) {
    const rows = [];
    for (let j = 0; j < 3 && p + j * 20 < total; j++) {
      rows.push(path.join(dir, `r${k}${j}.png`));
      row(p + j * 20, 20, 1760, 1, rows[j]);
    }
    const out = path.join(dir, `tong-${k}.png`);
    ff([...rows.flatMap((r) => ['-i', r]), '-filter_complex', rows.length > 1 ? `vstack=${rows.length}` : 'null', out], { stdio: 'ignore' });
    rows.forEach((r) => fs.unlinkSync(r));
    console.log(out);
  }
}
