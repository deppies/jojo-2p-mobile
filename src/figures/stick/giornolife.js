// Hình rắn, cá piranha, cây của Giorno (người dùng duyệt 2026-12-29, trang xem: design/phac-thao-giorno.html).
// Ba hàm vẽ gốc snake, piranha, tree tính lại mọi điểm nên nặng. Trong trận dùng snakeAt, piranhaAt, treeAt ở cuối file:
// mỗi khung hình của con vật chỉ tính một lần rồi nhớ lại, số khung có hạn nên bộ nhớ không phình.
// Chỉ dùng fillStyle, lineStyle, fillPoints, strokePoints, fillCircle nên chạy được cả với Pen lẫn bộ ghi (recorder).
// m(x, y): khung toạ độ, y hướng lên. t: thời gian (giây), để uốn, quẫy, rung lá.
import { F, L } from './common.js';

const rnd = (i) => { const v = Math.sin(i * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const mixn = (a, b, k) => a + (b - a) * k;
// Đường cong mượt đi qua các điểm
function curve(pts, closed = false, n = 7) {
  const L = pts.length;
  const at = (i) => (closed ? pts[(i + L) % L] : pts[Math.max(0, Math.min(L - 1, i))]);
  const out = [];
  for (let i = 0; i < (closed ? L : L - 1); i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let j = 0; j < n; j++) {
      const k = j / n;
      out.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * k + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * k * k + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * k * k * k)));
    }
  }
  if (!closed) out.push(at(L - 1));
  return out;
}
const kit = (g, m) => {
  const map = (p) => p.map(([x, y]) => m(x, y));
  const o = m(0, 0);
  const u = m(1, 0);
  const unit = Math.hypot(u.x - o.x, u.y - o.y);
  return {
    poly: (p, col, a = 1) => { g.fillStyle(col, a); g.fillPoints(map(p), true); },
    blob: (p, col, a = 1) => { g.fillStyle(col, a); g.fillPoints(map(curve(p, true)), true); },
    line: (p, w, col, a = 1) => { g.lineStyle(w * unit, col, a); g.strokePoints(map(p.length > 2 ? curve(p) : p), false); },
    dot: (x, y, r, col, a = 1) => { const c = m(x, y); g.fillStyle(col, a); g.fillCircle(c.x, c.y, r * unit); },
  };
};
// Pháp tuyến (bên trái hướng đi) tại từng điểm của đường
const normals = (p) => p.map((_, i) => { const a = p[Math.max(0, i - 1)]; const b = p[Math.min(p.length - 1, i + 1)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });

// ---------- Rắn ----------
const SN = { base: 0x9b7c69, shade: 0x715547, light: 0xc3a48e, spot: 0x4c3630, rim: 0xd2b59c, belly: 0xd6c69c, bellyD: 0xa8946c, jaw: 0xc9c58a, jawD: 0x97935c, eye: 0xf0a93a, pupil: 0x1d1412, mouth: 0x8e2f45, mouthD: 0x5a1828, fang: 0xfff8e6, tongue: 0xe8628c };
const LONG = 1.9; // thân dài gấp bấy nhiêu bản phác thảo đầu (người dùng chê ngắn 2026-12-29), bề dày giữ nguyên
const TAIL = 12 - 58 * LONG; // chóp đuôi
// rear: 0 nằm bò, 1 ngóc đầu chồm lên; bite: 0 ngậm, 1 há to
export function snake(g, m, t = 0, { rear = 0, bite = 0, scute = true, lick = Math.max(0, Math.sin(t * 6)) * (1 - bite) } = {}) {
  const k = kit(g, m);
  const M = 110;
  const flat = [];
  for (let i = 0; i <= M; i++) {
    const s = i / M;
    const hump = Math.sin(s * 15 * LONG - t * 7);
    flat.push([TAIL + s * 58 * LONG - Math.cos(s * 15 * LONG - t * 7) * 0.9, 3.4 + Math.max(-0.35, hump) * 4.6 * Math.sin(Math.min(1, s * 1.5) * Math.PI * 0.62) * (1 - 0.55 * s) + s ** (5 * LONG) * 5]);
  }
  const coil = curve([[TAIL, 1.5], [TAIL + 13, 4.6], [TAIL + 26, 3], [TAIL + 39, 6.6], [-46, 3], [-36, 5], [-26, 3.6], [-15, 7.6], [-4, 3.8], [6, 5], [10, 13], [3, 22], [3 + Math.sin(t * 5) * 1.4, 31], [12, 37]], false, 14);
  const up = flat.map((_, i) => coil[Math.round((i / M) * (coil.length - 1))]);
  const spine = flat.map((p, i) => [mixn(p[0], up[i][0], rear), mixn(p[1], up[i][1], rear)]);
  const nor = normals(spine);
  const wide = (s) => 4.7 * Math.min(1, (s + 0.008) * 3.1) ** 0.75 * (1 - 0.32 * Math.max(0, 1 - ((1 - s) * LONG) / 0.28));
  // Điểm trên thân: s dọc thân 0..1, v ngang thân -1 (bụng) tới 1 (lưng)
  const on = (s, v) => { const f = Math.max(0, Math.min(M, s * M)); const i = Math.min(M - 1, Math.floor(f)); const q = f - i; const w = wide(s) * v; return [mixn(spine[i][0], spine[i + 1][0], q) + mixn(nor[i][0], nor[i + 1][0], q) * w, mixn(spine[i][1], spine[i + 1][1], q) + mixn(nor[i][1], nor[i + 1][1], q) * w]; };
  const band = (lo, hi, a = 0, b = 1) => { const n = Math.max(3, Math.round((b - a) * M)); const p = []; for (let i = 0; i <= n; i++) p.push(on(mixn(a, b, i / n), typeof hi === 'function' ? hi(i / n) : hi)); for (let i = n; i >= 0; i--) p.push(on(mixn(a, b, i / n), typeof lo === 'function' ? lo(i / n) : lo)); return p; };
  if (rear < 0.5) k.poly([[TAIL, 0], [TAIL + 26, 1], [14, 1], [26, 0], [14, -1.2], [TAIL + 16, -1.2]], 0x2c2438, 0.22);
  k.poly(band(-1, 1), SN.base);
  k.poly(band(-1, -0.42), SN.belly);
  k.poly(band(-1, -0.78), SN.bellyD);
  k.poly(band(-0.42, -0.08), SN.shade);
  if (scute) for (let s = 0.07; s < 0.98; s += 0.026 / LONG) k.line([on(s, -0.98), on(s + 0.003, -0.44)], 0.35, SN.bellyD);
  // Đốm yên ngựa trên lưng: viền sáng, lõi đậm, đốm phụ bên sườn
  for (let i = 0; i < 17; i++) {
    const a = 0.066 + i * 0.0535;
    const waist = (q) => mixn(0.02, 0.5, Math.abs(q * 2 - 1) ** 1.6);
    k.poly(band((q) => waist(q) - 0.14, 1, a - 0.009 / LONG, a + 0.069 / LONG), SN.rim);
    k.poly(band(waist, 1, a, a + 0.06 / LONG), SN.spot);
    k.poly(band(0.62, 0.86, a + 0.02 / LONG, a + 0.042 / LONG), SN.shade);
    const [x, y] = on(a + 0.08 / LONG, 0.02);
    k.dot(x, y, 0.85, SN.spot);
  }
  k.poly(band(0.68, 0.84, 0.2, 0.94), SN.light, 0.4);
  // Đầu hình thoi, xoay theo cổ
  const e = spine[M];
  const b = spine[M - 5];
  const th = mixn(0.04, Math.atan2(e[1] - b[1], e[0] - b[0]) * 0.45 - 0.12, rear);
  const [co, si] = [Math.cos(th), Math.sin(th)];
  const h = kit(g, (x, y) => m(e[0] + (x * co - y * si) * 1.12, e[1] + (x * si + y * co) * 1.12));
  const open = bite * 0.75;
  const J = (x, y) => { const c = Math.cos(-open); const s = Math.sin(-open); return [x * c - y * s, x * s + y * c]; }; // hàm dưới xoay quanh khớp
  if (bite < 0.4) { const w = Math.sin(t * 40) * 0.7; h.line([[13, -1], [16 + lick * 3, -1.2 + w * 0.4], [17.6 + lick * 5, -0.4 + w]], 0.75, SN.tongue); h.line([[16 + lick * 3, -1.2 + w * 0.4], [17.6 + lick * 5, -2.8 + w]], 0.6, SN.tongue); }
  if (bite > 0.05) h.poly([[0, 1], [13, 0.6], [11, -1], J(12, -2), J(0, -2)], SN.mouthD);
  h.blob([J(-3, -1), J(4, -0.8), J(12.6, -1), J(13, -2), J(8, -3.6), J(1, -4), J(-3, -3)], SN.jaw);
  h.blob([J(-2, -3), J(4, -2.6), J(12, -1.9), J(8, -3.6), J(1, -4)], SN.jawD);
  if (bite > 0.05) { h.poly([J(1, -1), J(11.6, -1.1), J(9, -2), J(2, -2)], SN.mouth); for (const [x, l] of [[10.6, 4.4], [8.6, 3.2]]) h.poly([[x - 0.8, 0.4], [x + 0.8, 0.4], [x - 0.6, 0.4 - l]], SN.fang); h.poly([J(10, -1.1), J(11.4, -1.1), J(10.9, 1)], SN.fang); }
  h.blob([[-4, 0], [-4.4, 3.4], [-1, 6], [4, 6.6], [8.6, 5], [13, 2.4], [14, 0.6], [12.6, -0.8], [6, -1], [0, -1.6]], SN.base);
  h.blob([[-3.6, 0], [0, 1.4], [7, 1], [13.6, 1], [13, -0.7], [6, -1], [0, -1.6]], SN.jaw);
  h.poly(curve([[-4, 3.4], [-1, 6], [4, 6.6], [8.4, 5.1], [5, 5], [2, 4.4], [-1, 3.2]], true), SN.spot);
  h.poly([[-2, 4.4], [2, 5.7], [5, 5.7], [1.6, 4.9]], SN.light);
  h.line([[-3.4, 1.2], [1, 2.3], [5, 2.6]], 1.1, SN.spot);
  for (const x of [1.4, 4, 6.6, 9.2]) h.line([[x, 0.9], [x + 0.4, -0.7]], 0.3, SN.jawD);
  h.dot(6.8, 3.1, 1.6, SN.shade); h.dot(6.9, 3, 1.25, SN.eye);
  h.poly([[6.7, 4], [7.15, 3], [6.8, 1.9], [6.5, 3]], SN.pupil); h.dot(7.4, 3.5, 0.3, 0xffffff);
  h.poly([[4, 4.4], [6, 5], [9.4, 4], [8.6, 3.7], [6.4, 4.2]], SN.shade); // gờ mày
  h.dot(12.2, 1.7, 0.4, SN.pupil);
}

// ---------- Cá piranha ----------
const PI = { gold: 0xe0b93a, light: 0xf8e58c, shade: 0xa67d1f, deep: 0x6d4d18, belly: 0xf0d777, band: 0x3f2c36, plum: 0x6b4d74, plumD: 0x432c4c, plumH: 0x9d7ba6, red: 0xe0342c, redD: 0x7f1518, mouth: 0x4d0f1c, gum: 0xb4485a, tooth: 0xfffaea };
// open: 0 ngậm, 1 há to; flap: biên độ quẫy đuôi
export function piranha(g, m, t = 0, { open = 0.6, flap = 1, fin = 11 } = {}) {
  const sw = Math.sin(t * 16) * flap;
  const bent = (x, y) => m(x, y + (x < 2 ? sw * ((2 - x) / 20) ** 2 * 5 : 0)); // nửa sau thân uốn theo đuôi
  const k = kit(g, bent);
  const fan = (root, tips, col, dark, light) => { // vây xoè có tia
    const p = [root[0]];
    tips.forEach(([x, y], i) => { p.push([x, y]); const n = tips[i + 1]; if (n) p.push([mixn((x + n[0]) / 2, (root[0][0] + root[1][0]) / 2, 0.22), mixn((y + n[1]) / 2, (root[0][1] + root[1][1]) / 2, 0.22)]); });
    p.push(root[1]);
    k.poly(p, col);
    tips.forEach(([x, y], i) => { const q = tips.length > 1 ? i / (tips.length - 1) : 0; k.line([[mixn(root[0][0], root[1][0], q), mixn(root[0][1], root[1][1], q)], [mixn(x, (root[0][0] + root[1][0]) / 2, 0.1), mixn(y, (root[0][1] + root[1][1]) / 2, 0.1)]], 0.55, i < tips.length / 2 ? light : dark); });
  };
  fan([[-15, 2.6], [-15, -2.6]], [[-24, 11], [-26.6, 6.6], [-24.4, 2], [-24.4, -2.4], [-26, -7], [-23, -11]], PI.plum, PI.plumD, PI.plumH);
  fan([[-7, -7], [0, -9]], [[-12, -12.6], [-8.4, -14.4], [-4, -13.6]], PI.plum, PI.plumD, PI.plumH);
  // Hàng gai lưng
  for (const [x, y, s] of [[-11, 5.8, 2.6], [-7.8, 7.8, 3.6], [-4, 9.4, 4.4], [0, 10.2, 4.4], [4, 9.8, 3.2]]) { k.poly([[x - 2, y - 1.4], [x - 2.6, y + s], [x + 2.2, y - 0.6]], PI.plum); k.poly([[x - 0.4, y - 1], [x - 2.6, y + s], [x + 2.2, y - 0.6]], PI.plumD); }
  // Miệng, hàm dưới trề ra
  const a = -0.1 - open * 0.5;
  const J = (x, y) => [6 + (x - 6) * Math.cos(a) - (y + 2) * Math.sin(a), -2 + (x - 6) * Math.sin(a) + (y + 2) * Math.cos(a)];
  k.poly([[4, 1], [15.4, 1.4], J(16, -2), J(6, -5)], PI.mouth);
  k.poly([J(7, -3.6), J(14.4, -2.4), J(13, -4), J(7, -5)], PI.gum);
  for (const [x, s] of [[15.4, 3.4], [13.2, 2.9], [11.1, 2.6], [9.2, 2]]) k.poly([J(x - 1.1, -2.8), J(x + 1.1, -2.6), J(x + 0.3, -2.6 + s)], PI.tooth);
  k.blob([J(4, -3.4), J(9, -3.3), J(16.6, -2.4), J(17.4, -3.8), J(14, -7), J(8, -9), J(2, -8.6)], PI.gold);
  k.blob([J(3, -7), J(9, -6.4), J(16.6, -4.4), J(14, -7), J(8, -9), J(2, -8.8)], PI.shade);
  // Thân
  k.blob([[-17, 2.4], [-11, 6], [-4, 9.6], [3, 10.4], [9.4, 8.4], [14, 5], [16.4, 1.6], [14, 0.6], [8, 0.2], [6, -3], [6, -8], [0, -9.6], [-7, -7.6], [-13, -4], [-17, -2.4]], PI.gold);
  k.blob([[-17, -0.6], [-10, -2.6], [-3, -4], [3, -4.6], [6, -5], [6, -8], [0, -9.6], [-7, -7.6], [-13, -4], [-17, -2.4]], PI.shade);
  k.blob([[-3, -7], [2, -6.6], [5.6, -6.8], [5, -8.2], [0, -9.4], [-4, -8.4]], PI.deep);
  k.blob([[-9, 6.4], [-3, 9.2], [3, 9.8], [8.6, 8.1], [3, 8.3], [-3, 7.6]], PI.light);
  // Sọc bọc quanh thân, vảy
  for (const [x, hi, lo, w] of [[-12.6, 4.6, -3.6, 1.5], [-9.2, 6.6, -5.4, 1.9], [-5.4, 8.4, -7.2, 2.2], [-1.4, 9.7, -8.4, 2.2]]) k.poly([...curve([[x, hi], [x + 2, hi * 0.35], [x + 2, lo * 0.35], [x, lo]]), ...curve([[x - w * 0.4, lo + 0.5], [x + 2 - w, lo * 0.3], [x + 2 - w, hi * 0.35], [x - w, hi - 0.6]])], PI.band);
  for (const [x, y] of [[-10.6, 1.4], [-10.8, -1.4], [-6.8, 3.4], [-6.6, 0.2], [-6.8, -3], [-2.8, 5], [-2.6, 1.6], [-2.6, -1.8], [-2.8, -5]]) k.line([[x - 0.3, y + 1.3], [x + 0.9, y], [x - 0.3, y - 1.3]], 0.42, y > 0 ? PI.light : PI.deep);
  // Nắp mang, vây ngực quạt
  k.poly([...curve([[3.4, 7.4], [1.2, 3], [1.4, -3], [4.4, -7]]), ...curve([[5, -6.2], [2.8, -2.6], [2.6, 2.8], [4.4, 7]])], PI.deep);
  k.line([[5, 6], [3.8, 2.4], [4, -2]], 0.5, PI.light);
  const fl = Math.sin(t * fin) * 2.4;
  fan([[0.4, -1.4], [0.8, -4.6]], [[-6.4, -2.4 + fl], [-7.4, -5.6 + fl], [-5.4, -8.6 + fl]], PI.plum, PI.plumD, PI.plumH);
  // Hàm trên: môi, răng, mắt, mày
  for (const [x, s] of [[14.6, 3.6], [12.4, 3.3], [10.3, 2.7], [8.4, 2]]) k.poly([[x - 1.15, 1], [x + 1.15, 1.2], [x + 0.2, 1 - s]], PI.tooth);
  k.blob([[7, 1.6], [12, 1.9], [16.6, 2.2], [16.2, 0.9], [12, 0.4], [7, 0]], PI.shade);
  k.dot(9, 5, 2.9, PI.deep); k.dot(9.1, 4.9, 2.4, PI.red); k.dot(9.3, 4.8, 1.5, PI.redD); k.dot(9.5, 4.8, 0.75, 0x140507); k.dot(10, 5.8, 0.55, 0xffffff);
  k.poly([[5.4, 7.8], [8.6, 7.9], [12.6, 5.2], [11.4, 5.4], [8.4, 6.6]], PI.deep); // mày cau
  k.dot(14.2, 3.6, 0.45, PI.deep);
}

// ---------- Cây ----------
const TR = { base: 0x87603f, shade: 0x5a3c27, deep: 0x3f2919, light: 0xb58a60, dirt: 0x6b5a5e, dirtH: 0x8d7a78, leaf: [0x9ccc62, 0x86bd52, 0xaed873], leafD: [0x6fa845, 0x5c973c, 0x86bd52] };
const lerpP = (p, f) => { const i = Math.min(p.length - 2, Math.floor(f)); const q = f - i; return [mixn(p[i][0], p[i + 1][0], q), mixn(p[i][1], p[i + 1][1], q)]; };
// Dựng sẵn một lần, theo kiểu chẽ cành trong ảnh anime GiornoTree.jpg: thân to chẽ ở đúng một điểm (0, 92), cành chẽ chữ Y, lá chỉ ở mấy nhánh ngoài.
// Luật người dùng chốt 2026-12-29: mỗi cành chỉ có HAI đoạn thẳng, đoạn đầu chéo ra, đoạn sau THẲNG ĐỨNG, vuông góc với mặt đất, không uốn lượn.
// [bề dày, chỗ mọc x, y, khuỷu x, y, ngọn cao tới y, { back: nằm sau, leaf: số lá }]. Cành mẹ phải đứng trước cành con
const BOUGHS = [
  [10, 0, 92, -10, 130, 304, { back: 1 }],
  [6, -10, 172, 4, 188, 328, { back: 1 }],
  [3.6, -10, 226, -17, 234, 288, { back: 1 }],
  [12, 0, 92, -38, 132, 332],
  [7.5, -38, 156, -62, 182, 292],
  [6, -38, 206, -25, 220, 316],
  [3.6, -38, 252, -45, 260, 312],
  [4.4, -62, 206, -76, 221, 268, { leaf: 4 }],
  [3.6, -62, 230, -54, 239, 274],
  [5.6, -38, 138, -92, 180, 238, { leaf: 5 }],
  [13, 0, 92, 30, 126, 346],
  [7, 30, 168, 16, 184, 338],
  [7, 30, 192, 46, 210, 326],
  [3.6, 30, 246, 23, 254, 320],
  [3.8, 46, 244, 38, 253, 308],
  [9.5, 8, 101, 62, 140, 304],
  [4.6, 42, 126, 47, 133, 176],
  [6, 62, 160, 80, 180, 262, { leaf: 5 }],
  [3.6, 80, 200, 93, 214, 244, { leaf: 4 }],
  [4.2, 62, 214, 71, 224, 288, { leaf: 4 }],
  [3.6, 62, 240, 54, 249, 294],
];
function build() {
  const limbs = [];
  const leaves = [];
  BOUGHS.forEach(([w, x, y, ex, ey, top, { back = 0, leaf = 0 } = {}], n) => {
    const p = [];
    for (let i = 0; i < 6; i++) p.push([mixn(x, ex, i / 6), mixn(y, ey, i / 6)]);
    p.push([mixn(x, ex, 0.97), ey + 0.5]);
    for (let i = 0; i <= 10; i++) p.push([ex, mixn(ey + w * 0.35 + 1, top, i / 10)]);
    // Chỉ mọc khi cành mẹ đã vươn tới chỗ đó, không thì lơ lửng
    let from = 0.24;
    if (y > 92) {
      let best = 1e9;
      for (const l of limbs) l.p.forEach((q, i) => { const d = Math.hypot(q[0] - p[0][0], q[1] - p[0][1]); if (d < best) { best = d; from = mixn(l.from, l.to, Math.min(1, (i + 1) / l.p.length)) + 0.01; } });
    }
    const rise = p[p.length - 1][1] - p[0][1];
    const to = Math.min(0.97, from + 0.12 + (rise / 250) * 0.42);
    limbs.push({ p, w0: w, w1: 0.8, from, to, back });
    for (let i = 0; i < leaf; i++) { // lá nhỏ mọc so le ở đoạn cuối
      const q = leaf < 2 ? 1 : 0.62 + (i / (leaf - 1)) * 0.38;
      leaves.push({ at: lerpP(p, q * (p.length - 1)), a: Math.PI / 2 + (i === leaf - 1 ? 0 : i % 2 ? 1 : -1), r: 5 + rnd(n * 7 + i) * 1.6, hue: i % 3, from: mixn(from, to, q), id: n * 9 + i });
    }
  });
  return { limbs, leaves };
}
let TREE = null;
export function tree(g, m, t = 0, { grow = 1 } = {}) {
  TREE ??= build();
  const k = kit(g, m);
  const sway = (p) => [p[0] + Math.sin(t * 1.7 + p[1] * 0.012) * (p[1] / 330) ** 2 * 1.2, p[1]];
  const ribbon = (p0, w0, w1, f, part) => { // khúc thon dần, part: 'all' | 'dark' | 'lit'
    const n = p0.length - 1;
    const p = p0.map((_, i) => sway(lerpP(p0, Math.min(n, (i / n) * n * f))));
    const no = normals(p);
    const w = p.map((_, i) => mixn(w0, w1, i / n) * mixn(0.25, 1, f));
    const [lo, hi] = part === 'dark' ? [-1, -0.1] : part === 'lit' ? [0.3, 0.72] : [-1, 1];
    return [...p.map((q, i) => [q[0] + no[i][0] * w[i] * hi, q[1] + no[i][1] * w[i] * hi]), ...p.map((q, i) => [q[0] + no[i][0] * w[i] * lo, q[1] + no[i][1] * w[i] * lo]).reverse()];
  };
  const limb = (p, w0, w1, f, thin) => { k.poly(ribbon(p, w0, w1, f, 'all'), TR.base); k.poly(ribbon(p, w0, w1, f, 'dark'), TR.shade); if (!thin) k.poly(ribbon(p, w0, w1, f, 'lit'), TR.light); };
  const part = (a, b) => Math.max(0, Math.min(1, (grow - a) / (b - a)));
  // Đất bị đội lên
  for (let i = 0; i < 9; i++) { const x = (i - 4) * 11 + (rnd(i) - 0.5) * 5; const s = 5 + rnd(i + 20) * 6; k.poly([[x - s, -1], [x - s * 0.5, s * 0.7], [x + s * 0.4, s * 0.9], [x + s, -1]], TR.dirt); k.poly([[x - s * 0.5, s * 0.7], [x + s * 0.4, s * 0.9], [x + s * 0.1, s * 0.4]], TR.dirtH); }
  for (const back of [1, 0]) for (const l of TREE.limbs) {
    const f = part(l.from, l.to);
    if (l.back !== back || f < 0.03) continue;
    if (back) { k.poly(ribbon(l.p, l.w0 / 2, l.w1 / 2, f, 'all'), TR.shade); k.poly(ribbon(l.p, l.w0 / 2, l.w1 / 2, f, 'dark'), TR.deep); continue; }
    limb(l.p, l.w0 / 2, l.w1 / 2, f, l.w0 < 4);
    if (l.w0 > 5) for (const q of [0.12, 0.3, 0.46]) k.line([0, 1.6, 3.2].map((d) => sway(lerpP(l.p, Math.min(l.p.length - 1, (q * l.p.length + d) * f)))), 0.6, TR.deep, 0.7); // thớ gỗ
  }
  // Một thân trơn, thớ dọc; gốc loe ra thành rễ
  const f = part(0, 0.28);
  if (f > 0.03) {
    for (const [x, w] of [[-40, 4], [37, 4], [-23, 5.5], [22, 5.5]]) limb(curve([[x, -2], [x * 0.6, 3], [x * 0.3, 13], [x * 0.14, 34]], false, 5), 1.1, w, 1, false);
    const H = 99;
    const side = (s) => [[s * 21, 0], [s * 16.5, 12], [s * 14, 34], [s * 12, 60], [s * 11, 78], [s * 10.5, 90], [s * 5, H]];
    const strip = (a, b) => [...curve(side(a)), ...curve(side(b)).reverse()].map(([x, y]) => [x * mixn(0.5, 1, f), y * f]);
    k.poly(strip(-1, 1), TR.base);
    k.poly(strip(0.12, 1), TR.shade);
    k.poly(strip(-0.72, -0.42), TR.light);
    for (const [s, a, b, c] of [[-0.86, 0.06, 0.4, 0], [-0.3, 0.1, 0.62, 0], [-0.12, 0.45, 0.9, 0], [0.34, 0.05, 0.5, 0], [0.55, 0.3, 0.8, 0], [0.76, 0.08, 0.42, 0], [0.24, 0.6, 0.9, 1], [-0.58, 0.55, 0.86, 0]]) {
      const g2 = curve(side(s)); const n = g2.length - 1;
      k.line([a, (a + b) / 2, b].map((q) => { const [x, y] = lerpP(g2, q * n); return [x * mixn(0.5, 1, f), y * f]; }), 0.9, c ? TR.light : TR.deep, 0.75);
    }
  }
  for (const l of TREE.leaves) {
    const s = part(l.from, l.from + 0.1) * l.r;
    if (s < 0.4) continue;
    const [x, y] = sway(l.at);
    const a = l.a + Math.sin(t * 4 + l.id) * 0.22;
    const q = (u, v) => [x + (u * Math.cos(a) - v * Math.sin(a)) * s, y + (u * Math.sin(a) + v * Math.cos(a)) * s];
    k.poly([q(0, 0), q(0.45, 0.42), q(1.05, 0.34), q(1.75, 0), q(1.05, -0.34), q(0.45, -0.42)], TR.leaf[l.hue]);
    k.poly([q(0, 0), q(1.75, 0), q(1.05, -0.34), q(0.45, -0.42)], TR.leafD[l.hue]);
  }
  // Không có lá rơi: cây trong truyện gần như trơ cành
}
// Các khúc gỗ to đủ để cản đạn: [x0, y0, x1, y1, nửa bề dày], y hướng lên, gốc ở mặt đất
const TALL = { x: 1.25, y: 1.5 }; // trong trận cây to gấp bấy nhiêu bản phác thảo (người dùng bảo cao gấp rưỡi 2026-12-29); thẳng đứng vẫn thẳng đứng
export const TREE_TOP = 346 * TALL.y;
export const TREE_WOOD = [[0, 0, 0, 92, 13], ...BOUGHS.filter(([w]) => w >= 7).flatMap(([w, x, y, ex, ey, top]) => [[x, y, ex, ey, w / 2], [ex, ey, ex, top, w / 2]])].map(([x0, y0, x1, y1, r]) => [x0 * TALL.x, y0 * TALL.y, x1 * TALL.x, y1 * TALL.y, r * TALL.x]);

// ---------- Vẽ trong trận ----------
const hex = (n) => '#' + n.toString(16).padStart(6, '0');
const text = (p) => p.map((q) => q.x.toFixed(2) + ',' + q.y.toFixed(2) + '!').join(' ');
const plain = (x, y) => ({ x, y });
// Giả làm Graphics, ghi lại từng hình thành [chuỗi, màu, độ đậm, bề dày nét]
function recorder(list) {
  let [c, a, w] = ['#000000', 1, 1];
  return {
    fillStyle(n, op = 1) { [c, a] = [hex(n), op]; },
    lineStyle(k, n, op = 1) { [w, c, a] = [k, hex(n), op]; },
    fillPoints(p) { list.push([text(p), c, a, 0]); },
    strokePoints(p) { list.push([text(p), c, a, w]); },
    fillCircle(x, y, r) { list.push([text(Array.from({ length: r < 1 ? 6 : 10 }, (_, i, n = r < 1 ? 6 : 10) => ({ x: x + Math.cos((i * 2 * Math.PI) / n) * r, y: y + Math.sin((i * 2 * Math.PI) / n) * r }))), c, a, 0]); },
  };
}
const BAKED = new Map();
function stamp(key, m, draw) {
  let list = BAKED.get(key);
  if (!list) {
    list = [];
    draw(recorder(list));
    BAKED.set(key, list);
  }
  const [o, u] = [m(0, 0), m(1, 0)];
  const k = Math.hypot(u.x - o.x, u.y - o.y);
  for (const [str, c, a, w] of list) {
    if (w) L(m, str, w * k, c, a);
    else F(m, str, c, a);
  }
}
const cell = (v, n) => Math.floor((((v % 1) + 1) % 1) * n);
const CRAWL = 32; // hai nhịp uốn mình chia bấy nhiêu khung
const TWO = (4 * Math.PI) / 7; // hai nhịp dài bấy nhiêu giây
// Gọi begin(...) trước. m: khung px (props.js). t: giây
export function snakeAt(m, t, rear = 0, bite = 0) {
  const [r, b] = [Math.round(rear * 6), Math.round(bite * 3)];
  if (r || b) return stamp(`s${r}:${b}`, m, (g) => snake(g, plain, 0.35, { rear: r / 6, bite: b / 3, lick: 0 }));
  const i = cell(t / TWO, CRAWL);
  const s = (i / CRAWL) * TWO;
  return stamp('s' + i, m, (g) => snake(g, plain, s, { lick: Math.max(0, Math.sin(s * 3.5)) }));
}
export function piranhaAt(m, t, open = 0.6) {
  const i = cell((t * 8) / (2 * Math.PI), 16);
  const o = Math.round(open * 2);
  // vây ngực và đuôi cùng lặp lại sau hai nhịp quẫy
  stamp(`p${i}:${o}`, m, (g) => piranha(g, plain, (i / 16) * ((2 * Math.PI) / 8), { open: o / 2, fin: 8 }));
}
const STEPS = 14; // lúc mọc lên chia bấy nhiêu khung
export function treeAt(m, t, grow = 1) {
  const i = Math.round(grow * STEPS);
  if (i < 1) return;
  // Đung đưa rất nhẹ: nghiêng cả khung theo chiều cao, gốc đứng yên
  const s = Math.sin(t * 1.7) * 0.0035;
  stamp('t' + i, (x, y) => m((x + y * s) * TALL.x, y * TALL.y), (g) => tree(g, plain, 0, { grow: i / STEPS }));
}
