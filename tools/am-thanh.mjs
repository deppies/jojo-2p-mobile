// Đồ nghề xử lý tiếng cho cat-tieng.mjs và chia-tieng.mjs: đọc file, FFT, lọc nền, tách kênh giữa, ghi file. Không cần thư viện ngoài, chỉ cần ffmpeg.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { findTool, toolDirs } from './mp3-server.js';

export const SR = 48000;
const FFMPEG = findTool('ffmpeg', toolDirs()) || 'ffmpeg';
const ff = (args, opt) => execFileSync(FFMPEG, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { maxBuffer: 1 << 30, ...opt });

const cache = new Map();
// Hai kênh [trái, phải]
export function read(file, rate = SR) {
  const key = file + rate;
  if (!cache.has(key)) {
    const raw = ff(['-i', file, '-vn', '-ac', '2', '-ar', String(rate), '-f', 'f32le', '-']);
    const x = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
    const n = x.length >> 1;
    const ch = [new Float32Array(n), new Float32Array(n)];
    for (let i = 0; i < n; i++) for (const c of [0, 1]) ch[c][i] = x[2 * i + c];
    cache.set(key, ch);
  }
  return cache.get(key);
}
export function write(out, [l, r], kbps = 160) {
  const x = new Float32Array(l.length * 2);
  for (let i = 0; i < l.length; i++) {
    x[2 * i] = l[i];
    x[2 * i + 1] = r[i];
  }
  const tmp = path.join(os.tmpdir(), `tieng-${process.pid}-${path.basename(out)}.f32`);
  fs.writeFileSync(tmp, Buffer.from(x.buffer));
  try {
    ff(['-f', 'f32le', '-ac', '2', '-ar', String(SR), '-i', tmp, '-c:a', 'libmp3lame', '-b:a', kbps + 'k', '-map_metadata', '-1', out]);
  } finally {
    fs.unlinkSync(tmp);
  }
}

export function fft(re, im, inv = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let b = n >> 1;
    for (; j & b; b >>= 1) j ^= b;
    j ^= b;
    if (i < j) {
      [re[i], re[j]] = [re[j], re[i]];
      [im[i], im[j]] = [im[j], im[i]];
    }
  }
  for (let len = 2; len <= n; len <<= 1) {
    const a = ((inv ? 2 : -2) * Math.PI) / len;
    const h = len >> 1;
    for (let k = 0; k < h; k++) {
      const c = Math.cos(a * k);
      const s = Math.sin(a * k);
      for (let i = k; i < n; i += len) {
        const xr = re[i + h] * c - im[i + h] * s;
        const xi = re[i + h] * s + im[i + h] * c;
        re[i + h] = re[i] - xr;
        im[i + h] = im[i] - xi;
        re[i] += xr;
        im[i] += xi;
      }
    }
  }
  if (inv) for (let i = 0; i < n; i++) (re[i] /= n), (im[i] /= n);
}
const N = 2048;
const HOP = 512;
export const hann = (n) => Float64Array.from({ length: n }, (_, i) => 0.5 - 0.5 * Math.cos((2 * Math.PI * i) / n));
const W = hann(N);

// Bớt nền: noise là các khúc [từ, đến] (giây) chỉ có nền (nhạc, ồn) ngay cạnh; mức nền từng tần số bị trừ đi.
// strength: trừ mạnh cỡ nào; floor: để lại ít nhất bấy nhiêu; center: chỉ giữ thứ nằm giữa hai loa (giọng, va chạm), bỏ nhạc trải hai bên
export function clean([l, r], from, to, { noise = [], strength = 1.6, floor = 0.04, center = false }) {
  const bins = N / 2 + 1;
  const spec = (at) => {
    const s = [];
    for (const c of [l, r]) {
      const re = new Float64Array(N);
      const im = new Float64Array(N);
      for (let i = 0; i < N; i++) re[i] = (c[at + i] || 0) * W[i];
      fft(re, im);
      s.push([re, im]);
    }
    return s;
  };
  const prof = new Float64Array(bins);
  let cnt = 0;
  for (const [a, b] of noise) {
    for (let p = Math.floor(a * SR); p + N <= b * SR; p += HOP) {
      const [[a1, b1], [a2, b2]] = spec(p);
      for (let k = 0; k < bins; k++) prof[k] += (a1[k] ** 2 + b1[k] ** 2 + a2[k] ** 2 + b2[k] ** 2) / 2;
      cnt++;
    }
  }
  for (let k = 0; k < bins; k++) prof[k] = Math.sqrt(prof[k] / (cnt || 1));
  const wide = prof.map((_, k) => Math.max(...prof.slice(Math.max(0, k - 1), k + 2))); // nốt nhạc lệch một chút vẫn trừ được
  const a0 = Math.floor(from * SR);
  const len = Math.floor((to - from) * SR);
  const out = [new Float32Array(len + 2 * N), new Float32Array(len + 2 * N)];
  let prev = new Float64Array(bins).fill(0);
  for (let p = -N; p < len; p += HOP) {
    const s = spec(a0 + p);
    const [[a1, b1], [a2, b2]] = s;
    const g = new Float64Array(bins);
    for (let k = 0; k < bins; k++) {
      const m = Math.sqrt((a1[k] ** 2 + b1[k] ** 2 + a2[k] ** 2 + b2[k] ** 2) / 2) + 1e-12;
      let q = Math.max(floor, 1 - (strength * wide[k]) / m);
      if (center) {
        const side = Math.sqrt(((a1[k] - a2[k]) ** 2 + (b1[k] - b2[k]) ** 2) / 4);
        q = Math.max(floor, q * Math.max(0, 1 - 1.6 * (side / m)));
      }
      g[k] = q;
    }
    for (let k = 0; k < bins; k++) {
      const near = (g[Math.max(0, k - 1)] + g[k] + g[Math.min(bins - 1, k + 1)]) / 3; // san bớt cho đỡ lanh canh
      const q = Math.max(near, prev[k] * 0.5);
      prev[k] = q;
      for (const [re, im] of s) {
        re[k] *= q;
        im[k] *= q;
        if (k && k < N / 2) (re[N - k] *= q), (im[N - k] *= q);
      }
    }
    s.forEach(([re, im], c) => {
      fft(re, im, true);
      for (let i = 0; i < N; i++) {
        const at = p + i;
        if (at >= 0 && at < len) out[c][at] += (re[i] * W[i]) / 1.5; // hann bình phương chồng 4 lần = 1,5
      }
    });
  }
  return out.map((o) => o.slice(0, len));
}

// Bộ lọc bậc hai: 'lp' bớt chói, 'hp' bớt trầm
export function filter(x, type, f) {
  const w = (2 * Math.PI * f) / SR;
  const al = Math.sin(w) / 1.4142;
  const c = Math.cos(w);
  const b = type === 'lp' ? [(1 - c) / 2, 1 - c, (1 - c) / 2] : [(1 + c) / 2, -(1 + c), (1 + c) / 2];
  const a0 = 1 + al;
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return x.map((v) => {
    const y = (b[0] * v + b[1] * x1 + b[2] * x2 + 2 * c * y1 - (1 - al) * y2) / a0;
    x2 = x1; x1 = v; y2 = y1; y1 = y;
    return y;
  });
}
// Mức to của 40 ms to nhất (dB)
export function loud(ch) {
  const w = Math.floor(0.04 * SR);
  let top = 0;
  for (let i = 0; i < ch[0].length; i += w >> 1) {
    let s = 0;
    for (let j = i; j < Math.min(i + w, ch[0].length); j++) s += ch[0][j] ** 2 + ch[1][j] ** 2;
    top = Math.max(top, s / (2 * w));
  }
  return 10 * Math.log10(top + 1e-12);
}

const mid = (a) => a.sort((p, q) => p - q)[a.length >> 1];
// Bỏ nốt nhạc ngân đều (vệt ngang trên phổ) trong dải [từ, đến] Hz, giữ tiếng gõ, tiếng ồn, tiếng nổ (vệt dọc)
export function untone(ch, [lo, hi] = [250, 4000]) {
  const n = ch[0].length;
  const T = Math.ceil((n + N) / HOP);
  const [k0, k1] = [lo, hi].map((f) => Math.round((f * N) / SR));
  const S = ch.map((c) => Array.from({ length: T }, (_, t) => {
    const re = new Float64Array(N);
    const im = new Float64Array(N);
    for (let i = 0; i < N; i++) re[i] = (c[t * HOP - N + HOP + i] || 0) * W[i];
    fft(re, im);
    return [re, im];
  }));
  const mag = S[0].map((_, t) => Float64Array.from({ length: N / 2 + 1 }, (_, k) => Math.hypot(S[0][t][0][k], S[0][t][1][k]) + Math.hypot(S[1][t][0][k], S[1][t][1][k]) + 1e-12));
  const out = ch.map(() => new Float32Array(n));
  for (let t = 0; t < T; t++) {
    for (let k = k0; k <= k1; k++) {
      const h = mid(Array.from({ length: 15 }, (_, j) => mag[t + j - 7]?.[k] ?? 0));
      const p = mid(Array.from({ length: 15 }, (_, j) => mag[t][Math.max(0, k + j - 7)]));
      const q = Math.max(0.03, (p * p) / (p * p + h * h + 1e-20)) ** 1.5;
      for (const c of [0, 1]) for (const z of S[c][t]) (z[k] *= q), (z[N - k] *= q);
    }
    for (const c of [0, 1]) {
      const [re, im] = S[c][t];
      fft(re, im, true);
      for (let i = 0; i < N; i++) {
        const at = t * HOP - N + HOP + i;
        if (at >= 0 && at < n) out[c][at] += (re[i] * W[i]) / 1.5;
      }
    }
  }
  return out;
}
