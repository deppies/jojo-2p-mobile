// Nước biển dựng lên rồi khựng lại của map PHILADELPHIA SEASIDE. Hoạ tiết theo ảnh map trong All-Star Battle (File:PhiladelphiaCoastlineASB.jpg):
// nước đặc, bóng như thạch; vách nước có vòm hang tối, rèm nước nhỏ xuống trong hang; ngọn mảnh loe chân, có ngọn cúi đầu; sóng cuộn xoắn ốc; chân tràn ra đất.
// Mỗi mảng nước: vẽ hình gộp lên một ảnh phụ (mask), rồi tô khối và hoạ tiết chỉ bên trong hình đó (mass).
import { css } from '../art.js';

export const mix = (a, b, t) => {
  const f = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
};

const BACK = { hi: 0xf4fcff, light: 0xa9d8f4, mid: 0x68aee2, shade: 0x3a7cc2, dark: 0x1f4c90, cave: 0x0d1a3a };
const NEAR = { hi: 0xd8f0ff, light: 0x74b2e6, mid: 0x3d7cc2, shade: 0x265796, dark: 0x16356a, cave: 0x0a142e }; // sát người xem: sẫm hơn

// Đường cong trơn khép kín qua các điểm [x, y, nhọn?]
export function smooth(c, pts) {
  const n = pts.length;
  const at = (i) => pts[(i + n) % n];
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < n; i++) {
    const [p, q, r, s] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const k = 0.18;
    const a = q[2] ? [0, 0] : [(r[0] - p[0]) * k, (r[1] - p[1]) * k];
    const b = r[2] ? [0, 0] : [(s[0] - q[0]) * k, (s[1] - q[1]) * k];
    c.bezierCurveTo(q[0] + a[0], q[1] + a[1], r[0] - b[0], r[1] - b[1], r[0], r[1]);
  }
  c.closePath();
}
const fill = (c, pts, col, al = 1) => {
  smooth(c, pts);
  c.fillStyle = css(col, al);
  c.fill();
};

// Ống đi theo các điểm [x, y, nửa bề rộng]
function tube(c, line, col, al = 1) {
  const L = [];
  const R = [];
  line.forEach(([x, y, w], i) => {
    const [p, q] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const [nx, ny] = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d];
    L.push([x + nx * w, y + ny * w]);
    R.unshift([x - nx * w, y - ny * w]);
  });
  fill(c, [...L, ...R], col, al);
}
// Nét nước: ống hai đầu thon, dày nhất ở giữa
const streak = (c, line, w, col, al) => tube(c, line.map(([x, y], i) => [x, y, 0.3 + w * Math.sin((Math.PI * (i + 0.15)) / (line.length - 0.7))]), col, al);
const bend = (x0, y0, x1, y1, x2, y2, n = 7) => Array.from({ length: n }, (_, i) => {
  const t = i / (n - 1);
  const u = 1 - t;
  return [u * u * x0 + 2 * u * t * x1 + t * t * x2, u * u * y0 + 2 * u * t * y1 + t * t * y2];
});

// Một mảng nước trong khung [x, y, rộng, cao]: shape(c) vẽ hình gộp; detail(c) vẽ hoạ tiết, không lem ra ngoài hình
function mass(a, [x, y, w, h], C, shape, detail, k = 1) {
  const mk = (fn) => {
    const q = document.createElement('canvas');
    q.width = Math.ceil(w);
    q.height = Math.ceil(h);
    const c = q.getContext('2d');
    c.lineCap = c.lineJoin = 'round';
    fn(c);
    return q;
  };
  const M = mk((c) => {
    c.translate(-x, -y);
    shape(c);
  });
  const tint = (col, out) => mk((c) => {
    c.drawImage(M, 0, 0);
    c.globalCompositeOperation = 'source-in';
    c.fillStyle = css(col);
    c.fillRect(0, 0, w, h);
    if (!out) return;
    c.globalCompositeOperation = 'destination-out'; // chỉ chừa lại rìa
    c.drawImage(M, out[0] * k, out[1] * k);
  });
  a.c.drawImage(mk((c) => {
    c.drawImage(tint(C.light), 0, 0);
    c.globalCompositeOperation = 'source-atop';
    c.drawImage(tint(C.mid), 3 * k, 5 * k);
    c.globalAlpha = 0.55;
    c.drawImage(tint(C.shade, [-13, -7]), 0, 0);
    c.globalAlpha = 1;
    c.drawImage(tint(C.dark, [-4, -3]), 0, 0);
    c.translate(-x, -y);
    detail(c);
  }), x, y);
}

const grad = (c, y0, y1, stops, x, w) => {
  const g = c.createLinearGradient(0, y0, 0, y1);
  for (const [t, col, al] of stops) g.addColorStop(t, css(col, al));
  c.fillStyle = g;
  c.fillRect(x, y0, w, y1 - y0);
};

// ---------- Ngọn nước mảnh, chân loe ----------
// kind 0: nhọn, 1: đầu cúi cong như cổ chim, 2: nhọn, giữa thân có khe tối
function spire(rnd, x, y, h, lean, kind, fat = 1) {
  const stem = (5 + h * 0.034) * (kind === 1 ? 1.45 : 1) * fat;
  const flare = Math.min(74, 20 + h * 0.24) * fat;
  const sway = (rnd() - 0.5) * h * 0.09;
  const line = [];
  for (let i = 0; i <= 15; i++) {
    const f = i / 15;
    const w = flare * (1 - f) ** 4.2 + stem * (kind === 1 ? 1 - 0.35 * f : (1 - f) ** 0.75) + 0.6;
    line.push([x + lean * f ** 1.7 + sway * Math.sin(f * Math.PI * 1.3), y - h * f, w]);
  }
  if (kind === 1) {
    const d = lean < 0 ? -1 : 1;
    const r = stem * 1.5 + 7;
    const [tx, ty] = line.at(-1);
    for (let i = 1; i <= 12; i++) {
      const t = (i / 12) * Math.PI * 1.45;
      const k = i / 12;
      line.push([tx + d * (r - r * Math.cos(t)), ty - r * Math.sin(t), stem * (0.65 + 0.75 * Math.sin(Math.PI * Math.min(1, k * 1.15))) * (1 - k * 0.75) + 0.6]);
    }
  }
  return { line, stem, kind, h };
}
function spireDetail(c, rnd, C, { line, kind, stem }) {
  const N = 16; // phần thân, chưa kể đầu cúi
  const along = (k, from, to) => line.slice(from, to).map(([x, y, w]) => [x + k * w, y]);
  for (let i = 0; i < 9; i++) {
    const k = -0.82 + (i / 8) * 1.64;
    const from = Math.floor(rnd() * 3);
    const col = k < -0.3 ? (i % 2 ? C.hi : C.light) : k > 0.25 ? (i % 2 ? C.dark : C.shade) : i % 2 ? C.light : C.shade;
    streak(c, along(k, from, from + 7 + Math.floor(rnd() * 6)), 1.4 + rnd() * 2.6, col, 0.8);
  }
  if (kind === 2) streak(c, along(0.25, 3, 13), stem * 0.62, C.cave, 1);
  streak(c, along(-0.45, 5, N - 1), Math.max(1.4, stem * 0.2), C.hi, 0.95);
  if (kind === 1) streak(c, line.slice(14, 24).map(([x, y, w]) => [x, y - w * 0.4]), stem * 0.24, C.hi, 0.95);
}

// ---------- Sóng cuộn xoắn ốc ----------
const HEAD = [[-226, 10, 1], [-160, -14], [-118, -52], [-86, -104], [-46, -148], [8, -164], [60, -146], [88, -106], [84, -74], [64, -50, 1], [40, -46], [26, -28], [54, -8], [112, 10, 1]];
export function swirl(a, x, y, s, flip, front = false) {
  const C = front ? NEAR : BACK;
  const d = flip ? -1 : 1;
  const at = ([px, py, z]) => [x + d * px * s, y + py * s, z];
  const box = [x - 230 * s, y - 180 * s, 460 * s, 200 * s];
  mass(a, box, C, (c) => fill(c, HEAD.map(at), 0xffffff), (c) => {
    grad(c, y - 80 * s, y + 12 * s, [[0, C.shade, 0], [1, C.shade, 0.6]], box[0], box[2]);
    // lưng sóng: thớ nước bốc từ chân lên đầu
    for (const [k, w, col] of [[-34, 3, C.hi], [-16, 5, C.light], [0, 4, C.shade], [16, 5, C.light], [34, 6, C.shade], [50, 3, C.light], [64, 5, C.dark]]) {
      streak(c, bend(-150 + k * 1.9, 4, -74 + k, -22, -58 + k * 0.6, -104 + k * 0.4).map(at), w * s, col, 0.8);
    }
    // rãnh cuộn: mở ở cằm sóng, thẫm và to ở miệng, nhỏ dần vào tâm; gờ sáng chạy sát bên trong
    const coil = (off, w0, col, al) => {
      const line = [];
      for (let i = 0; i <= 28; i++) {
        const k = i / 28;
        const t = 0.72 + k * Math.PI * 2.35;
        const r = Math.max(1, 66 * (1 - k) ** 0.8 + 4 - off);
        line.push([...at([18 + Math.cos(t) * r * 1.08, -98 + Math.sin(t) * r * 0.86]).slice(0, 2), s * (w0 * (1 - k) ** 0.8 + 0.4)]);
      }
      tube(c, line, col, al);
    };
    coil(8, 5, C.light, 0.8);
    coil(0, 8, C.dark, 1);
    coil(0, 4.5, C.cave, 0.85);
    // ánh bóng
    streak(c, bend(-54, -86, -42, -142, 12, -149).map(at), 6 * s, C.hi, 0.95);
    fill(c, [[40, -134], [56, -124], [64, -106], [52, -116]].map(at), C.hi, 0.9);
    fill(c, [[-14, -116], [2, -128], [16, -124], [0, -114]].map(at), C.hi, 0.6);
  }, Math.max(0.35, s));
}

// ---------- Nước tràn ra đất: mép chia thuỳ tròn, xen ngón nhọn ----------
function apron(a, rnd, x0, x1, y) {
  const C = BACK;
  const top = [[x0 - 70, y, 1]];
  for (let x = x0; x < x1; x += 60 + rnd() * 50) top.push([x, y - 3 - (31 + rnd() * 14) * Math.min(1, Math.max(0, Math.min(x - x0 - 90, x1 - 90 - x) / 90))]);
  const low = [];
  for (let x = x0 - 30; x < x1 + 10;) {
    const d = 4 + rnd() * 16;
    const w = 26 + rnd() * 46;
    if (rnd() < 0.34) { // ngón nước dẹt, mũi nhọn
      const dir = rnd() < 0.5 ? -1 : 1;
      low.push([[x, y + 3], [x + w * (dir > 0 ? 1.7 : -0.5), y + d + 9, 1], [x + w * 1.1, y + 4]]);
      x += w * 1.5;
    } else {
      low.push([[x, y + d * 0.4], [x + w * 0.5, y + d], [x + w, y + d * 0.4]]);
      x += w + 10 + rnd() * 26;
    }
  }
  const pts = [...top, [x1 + 80, y + 2, 1], ...low.flat().reverse()];
  a.c.save();
  a.c.beginPath();
  a.c.rect(x0 - 200, y - 2, x1 - x0 + 400, 80); // bóng chỉ ở phía đất, không lọt lên vách
  a.c.clip();
  a.c.translate(4, 6);
  fill(a.c, pts, 0x4a2c18, 0.45);
  a.c.restore();
  const [bx, bw] = [x0 - 100, x1 - x0 + 220];
  mass(a, [bx, y - 60, bw, 110], C, (c) => fill(c, pts, 0xffffff), (c) => {
    grad(c, y - 30, y + 26, [[0, C.shade, 0.35], [0.5, C.light, 0.2], [1, C.light, 0.7]], bx, bw);
    for (let x = x0 - 50; x < x1 + 40; x += 9 + rnd() * 13) {
      const dx = (rnd() - 0.4) * 80;
      streak(c, bend(x, y - 30 + rnd() * 10, x + dx * 0.15, y - 3, x + dx, y + rnd() * 14), 1.2 + rnd() * 2.6, [C.hi, C.light, C.hi, C.shade, C.dark][Math.floor(rnd() * 5)], 0.75);
    }
    c.globalCompositeOperation = 'destination-out'; // mép trên tan vào vách, không thành bậc
    grad(c, y - 60, y - 4, [[0, 0, 1], [0.35, 0, 1], [1, 0, 0]], bx, bw);
  }, 0.7);
}

// ---------- Vách nước phía sau ----------
// u: { x, y, len, peaks: [[lệch x, cao, loại, nghiêng]], curls: [[lệch x, cỡ, quay mặt]] }
export function surge(a, rnd, u) {
  const C = BACK;
  const { y } = u;
  const [L, R] = [u.x - u.len / 2 - 40, u.x + u.len / 2 + 40];
  // Gờ vách: cao ở chỗ có ngọn, trũng xuống ở giữa như vải căng
  const posts = [[L, 0], ...u.peaks.map(([dx, h]) => [u.x + dx, 96 + Math.min(70, h * 0.2)]).sort((p, q) => p[0] - q[0]), [R, 0]];
  const crest = (x) => {
    const i = Math.max(1, posts.findIndex((q) => q[0] >= x));
    const [p, q] = [posts[i - 1], posts[i]];
    const k = Math.min(1, Math.max(0, (x - p[0]) / (q[0] - p[0])));
    const e = k * k * (3 - 2 * k);
    const sag = i === 1 || i === posts.length - 1 ? 0 : Math.sin(Math.PI * k) * Math.min(46, (q[0] - p[0]) * 0.24);
    return Math.max(2, p[1] + (q[1] - p[1]) * e - sag + 4 * Math.sin(x / 19) * Math.min(1, 4 * k, 4 - 4 * k));
  };
  const small = Array.from({ length: Math.round(u.len / 130) }, () => [(rnd() - 0.5) * u.len * 0.86, 104 + rnd() * 62, rnd() < 0.14 ? 1 : 0, (rnd() - 0.5) * 56]); // ngọn con mọc lẻ trên gờ
  const spires = [...small, ...u.peaks].map(([dx, h, kind, lean]) => {
    const y0 = crest(u.x + dx) * 0.5;
    return spire(rnd, u.x + dx, y - y0, h - y0, lean, kind);
  });
  const box = [L - 60, y - 440, R - L + 120, 460];
  mass(a, box, C, (c) => {
    const pts = [[L - 40, y + 8, 1]];
    for (let x = L; x <= R; x += 26) pts.push([x, y - crest(x)]);
    pts.push([R + 40, y + 8, 1]);
    fill(c, pts, 0xffffff);
    for (const s of spires) tube(c, s.line, 0xffffff);
  }, (c) => {
    grad(c, y - 130, y, [[0, C.light, 0.35], [0.45, C.mid, 0], [1, C.dark, 0.6]], box[0], box[2]);
    // thớ nước chảy từ gờ xuống
    for (let x = L; x < R; x += 7 + rnd() * 9) {
      const h = crest(x);
      const dx = (rnd() - 0.5) * 46;
      const col = [C.hi, C.light, C.light, C.shade, C.dark][Math.floor(rnd() * 5)];
      streak(c, bend(x, y - h * (0.97 - rnd() * 0.25), x + dx * 0.15, y - h * 0.45, x + dx, y - h * rnd() * 0.3), 1.3 + rnd() * 3, col, 0.72);
    }
    for (const s of spires) spireDetail(c, rnd, C, s);
    // hang tối giữa các ngọn, to nhỏ lệch nhau, rèm nước rủ bên trong
    for (let i = 1; i < posts.length; i++) {
      const [p, q] = [posts[i - 1][0] + (i === 1 ? 70 : 12 + rnd() * 16), posts[i][0] - (i === posts.length - 1 ? 70 : 12 + rnd() * 16)];
      const cut = q - p > 120 ? p + (q - p) * (rnd() < 0.5 ? 0.26 + rnd() * 0.1 : 0.64 + rnd() * 0.1) : q;
      for (const [l, r] of cut < q ? [[p, cut - 5], [cut + 7, q]] : [[p, q]]) if (r - l > 26) cave(c, rnd, C, l, r - l, y + 4, crest);
    }
    // gờ trên bắt sáng, đứt quãng
    for (let x = L + 20; x < R - 40; x += 40 + rnd() * 70) {
      const len = 30 + rnd() * 60;
      if (u.peaks.some(([dx]) => u.x + dx > x - 16 && u.x + dx < x + len + 16)) continue; // không vắt ngang thân ngọn
      streak(c, Array.from({ length: 7 }, (_, i) => [x + (len * i) / 6, y - crest(x + (len * i) / 6) + 9]), 2.2 + rnd() * 2.4, C.hi, 0.95);
    }
  });
  for (const [dx, k, flip] of u.curls) swirl(a, u.x + dx, y + 8, k, flip); // lưng sóng đè lên đầu vách, nối liền với vách
  apron(a, rnd, L + 10, R - 10, y + 8);
  for (let i = 0; i < Math.round(u.len / 240); i++) swirl(a, L + 60 + rnd() * (R - L - 120), y + 14 + rnd() * 6, 0.2 + rnd() * 0.2, rnd() < 0.5); // sóng con cuộn dọc chân vách
}

// Hang: trần ôm theo gờ vách, nghiêng về một bên; nước rủ thành sợi, có sợi chạm đáy thành cột; đáy có bọt dềnh lên
function cave(c, rnd, C, l, w, y, crest) {
  const skew = 0.55 + rnd() * 0.9;
  const tall = (0.62 + rnd() * 0.16) * Math.min(1, 0.55 + w / 130);
  const roof = (k) => crest(l + w * k) * tall * Math.sin(Math.PI * Math.min(1, Math.max(0, k)) ** skew) ** 0.5;
  const ks = [0.04, 0.12, 0.24, 0.38, 0.52, 0.66, 0.8, 0.9, 0.97];
  const pts = [[l - 3, y, 1], ...ks.map((k) => [l + w * k, y - roof(k)]), [l + w + 3, y, 1]];
  fill(c, pts, C.cave);
  c.save();
  c.clip();
  const h = Math.max(...ks.map(roof));
  grad(c, y - h, y, [[0, C.cave, 0], [0.5, C.dark, 0.3], [1, C.shade, 0.9]], l, w);
  for (let x = l + 2; x < l + w;) {
    const k = (x - l) / w;
    const full = rnd() < 0.42;
    const top = y - roof(k) - 8;
    const len = full ? roof(k) + 10 : roof(k) * (0.2 + rnd() * 0.75);
    const t = 1.2 + rnd() * rnd() * 7;
    const dx = (0.5 - k) * 26 + (rnd() - 0.5) * 8;
    const line = [[x, top, t * 2], [x + dx * 0.1, top + len * 0.25, t], [x + dx * 0.4, top + len * 0.6, full ? t * 0.6 : t * 0.5], [x + dx, top + len, full ? t * 1.9 : 0.4]];
    tube(c, line, [C.mid, C.shade, C.dark, C.shade][Math.floor(rnd() * 4)]);
    if (t > 2) streak(c, line.map(([q, r, u]) => [q - u * 0.4, r]), t * 0.4, C.light, 0.9);
    x += 5 + t * 2 + rnd() * 13;
  }
  for (let i = 0; i < w / 34; i++) { // nước dềnh ở đáy
    const x = l + rnd() * w;
    const r = 12 + rnd() * 20;
    fill(c, [[x - r * 1.6, y + 2, 1], [x - r * 0.5, y - r * 0.6], [x + r * 0.3, y - r * 0.8], [x + r * 1.5, y + 2, 1]], C.shade);
    streak(c, bend(x - r * 0.9, y - r * 0.2, x - r * 0.1, y - r * 0.95, x + r * 0.7, y - r * 0.4), 1.8, C.light, 0.85);
  }
  c.restore();
  // mép trần bắt sáng, chỉ một quãng
  const from = Math.floor(rnd() * 3);
  streak(c, ks.slice(from, from + 6).map((k) => [l + w * k, y - roof(k) - 3]), 1.6 + rnd() * 1.6, C.hi, 0.9);
}

// ---------- Nước sát người xem ----------
// Gò nước sẫm, chân chìm dưới mép màn hình, sóng cuộn to nhỏ chồng nhau và vài ngón nhọn
export function shoal(a, rnd, x, w, bottom, curls) {
  const C = NEAR;
  const y = bottom + 6;
  const top = (k) => (84 + 16 * Math.sin(k * 15 + x)) * Math.sin(Math.PI * k) ** 0.8;
  const spikes = [];
  for (let i = 0; i < Math.round(w / 125); i++) {
    const k = 0.06 + rnd() * 0.88;
    spikes.push(spire(rnd, x + w * k, y - top(k) * 0.5, 60 + rnd() * 70, (k - 0.5) * 110 + (rnd() - 0.5) * 40, rnd() < 0.3 ? 1 : 0, 1.7)); // ngón nhọn xoè ra hai bên
  }
  const [bx, bw] = [x - 80, w + 160];
  mass(a, [bx, y - 230, bw, 236], C, (c) => {
    fill(c, [[x - 60, y + 10, 1], ...Array.from({ length: 15 }, (_, i) => [x + (w * i) / 14, y - top(i / 14)]), [x + w + 60, y + 10, 1]], 0xffffff);
    for (const s of spikes) tube(c, s.line, 0xffffff);
  }, (c) => {
    grad(c, y - 90, y, [[0, C.dark, 0], [1, C.dark, 0.8]], bx, bw);
    for (let q = x; q < x + w; q += 9 + rnd() * 14) {
      const h = top((q - x) / w);
      const dx = (rnd() - 0.5) * 70;
      streak(c, bend(q, y - h * 0.95, q + dx * 0.2, y - h * 0.5, q + dx, y - h * 0.1), 1.5 + rnd() * 3.4, [C.light, C.shade, C.dark, C.light, C.hi][Math.floor(rnd() * 5)], 0.6);
    }
    for (const s of spikes) spireDetail(c, rnd, C, s);
    for (let i = 0; i < w / 120; i++) { // khe tối giữa các khối nước
      const k = 0.1 + rnd() * 0.8;
      const [q, h] = [x + w * k, top(k)];
      streak(c, bend(q, y - h * 0.92, q + 18, y - h * 0.5, q - 8 + rnd() * 40, y), 5 + rnd() * 8, C.cave, 0.95);
    }
  });
  for (const [k, s, flip] of curls) swirl(a, x + w * k, y - 6, s, flip, true);
}

// Mặt biển nhìn từ trên xuống, từ mép y tới bottom; k 0..1: càng gần người xem càng sẫm. Mép trên viền bọt, gợn trong khoảng amp
export function sea(a, rnd, x0, x1, y, bottom, k, amp) {
  const C = NEAR;
  const { c } = a;
  const pts = [[x0 - 200, bottom + 40, 1], [x0 - 200, y, 1]];
  for (let x = x0 - 60; x < x1 + 60; x += 70 + rnd() * 90) pts.push([x, y + (rnd() - 0.5) * 2 * amp]);
  pts.push([x1 + 200, y, 1], [x1 + 200, bottom + 40, 1]);
  const top = mix(C.mid, C.shade, k);
  const low = mix(C.shade, C.dark, k);
  const layer = (dy, col) => {
    c.save();
    c.translate(0, dy);
    fill(c, pts, col);
    c.restore();
  };
  layer(0, k ? mix(C.light, C.mid, k) : C.hi);
  c.save();
  smooth(c, pts);
  c.clip();
  layer(6 + 3 * k, mix(C.light, C.mid, Math.min(1, k * 1.4)));
  layer(16 + 12 * k, top);
  grad(c, y + 24, bottom, [[0, top, 0], [1, low, 1]], x0 - 200, x1 - x0 + 400);
  const n = ((x1 - x0) * (bottom - y)) / 5200;
  for (let i = 0; i < n; i++) { // gợn sóng dẹt nằm ngang
    const q = rnd();
    const x = x0 + rnd() * (x1 - x0);
    const yy = y + 34 + q * (bottom - y - 34);
    const len = 50 + rnd() * 130;
    streak(c, bend(x, yy, x + len / 2, yy - 8 - rnd() * 12, x + len, yy), 1.6 + rnd() * 3.4, [C.light, C.hi, C.dark, C.dark, C.mid][Math.floor(rnd() * 5)], 0.6);
  }
  c.restore();
}
