// PHILADELPHIA SEASIDE (phần 7 - Steel Ball Run): bờ Đại Tây Dương, chỗ Gyro đấu Funny Valentine.
// Cảnh theo manga màu: trời cam, đất nâu vàng, nước biển dựng lên rồi khựng lại. Ghi chú đối chiếu: design/ghi-chu/philadelphia.md
// Nước chỉ là hình. Cơ chế (Gyro chạy ngang, khoang sáng Love Train): lovetrain.js
import { css, seeded } from '../art.js';
import { mix, sea, shoal, smooth, surge } from './seawater.js';
import { justRiding, lovetrain } from './lovetrain.js';

const W = 4800;
const FLOOR = 640;
const SIDE = 40;
const BANK = 520; // mép xa của dải đất
const SKY = 0xc8441a;

const EARTH = { hi: 0xdcbd88, light: 0xc79f68, mid: 0xad8250, shade: 0x8a6139, deep: 0x5c3c24 };
const GRASS = { light: 0xc0b272, mid: 0x9d9457, dark: 0x6b6636 };

// ---------- Cảnh xa: trời cam, mây xé, biển, đồi trọc ----------
function hills(a, rnd, y, amp, col, top, w, bottom) {
  const pts = [[-40, bottom, 1], [-40, y, 1]];
  for (let x = 0; x <= w + 160; x += 150) pts.push([x, y - amp * (0.2 + rnd() * 0.8)]);
  pts.push([w + 170, bottom, 1]);
  const { c } = a;
  c.save();
  smooth(c, pts);
  c.fillStyle = css(top);
  c.fill();
  c.clip();
  c.translate(0, 7);
  smooth(c, pts);
  c.fillStyle = css(col);
  c.fill();
  c.restore();
  return pts;
}

function far(a, w, h) {
  const rnd = seeded(1890);
  a.vgrad([[0, SKY], [0.22, 0xdf5f20], [0.4, 0xf08a36], [0.56, 0xfbc06c], [0.62, 0xffdc98]], 0, 0, w, h);
  a.glow(0xfff0b8, 1130, 440, 430, 0.7);
  // mây dài bị gió xé, xếp chéo về phía chân trời
  for (let i = 0; i < 30; i++) {
    const t = rnd();
    const x = rnd() * w;
    const y = 30 + t * 340;
    const len = (240 + rnd() * 380) * (1 - t * 0.45);
    const th = (9 + rnd() * 19) * (1 - t * 0.55);
    const col = rnd() < 0.5 ? mix(0xb2380f, 0xe57a36, t) : mix(0xf5a04a, 0xffe2a6, t);
    const pts = [[x - len / 2, y + len * 0.03, 1], [x - len * 0.22, y - th * 0.7], [x + len * 0.06, y - th], [x + len * 0.28, y - th * 0.8], [x + len / 2, y - len * 0.045, 1], [x + len * 0.2, y + th * 0.25], [x - len * 0.12, y + th * 0.5]];
    smooth(a.c, pts);
    a.c.fillStyle = css(col, 0.55);
    a.c.fill();
  }
  // biển ở chân trời
  a.vgrad([[0, 0xd9eef0], [0.3, 0x9bcde4], [1, 0x6fa9cd]], 0, 448, w, 90);
  for (let i = 0; i < 190; i++) a.rect(rnd() < 0.55 ? 0xffe9b8 : 0x4f8cba, rnd() * w, 452 + rnd() * 60, 12 + rnd() * 46, 1.6, 0.65);
  for (let x = 10; x < w; x += 34 + rnd() * 80) { // ngọn sóng xa
    const k = 6 + rnd() * 20;
    smooth(a.c, [[x - k * 2.4, 474, 1], [x - k * 0.7, 470 - k * 0.35], [x + k * 0.2, 470 - k * 0.9, 1], [x + k * 0.5, 470 - k * 0.3], [x + k * 2.2, 474, 1]]);
    a.c.fillStyle = css(rnd() < 0.5 ? 0xc9e9f2 : 0x7fb6d6);
    a.c.fill();
  }
  // đồi: hai bên cao, giữa thấp cho thấy biển
  const { c } = a;
  for (const [x0, x1, y, col, top] of [[-60, 660, 380, 0xc69a62, 0xe6c48a], [1290, 1780, 366, 0xc69a62, 0xe6c48a], [-60, 400, 420, 0xa98a50, 0xc9b06c], [1440, 1780, 414, 0xa98a50, 0xc9b06c]]) {
    const left = x0 < 0;
    const q = (t) => (left ? x0 + (x1 - x0) * t : x1 - (x1 - x0) * t);
    const pts = [[q(0), 520, 1], [q(0), y - 8, 1], [q(0.2), y - 22], [q(0.42), y + 6], [q(0.64), y + 40], [q(0.84), y + 82], [q(1.05), 520, 1]];
    c.save();
    smooth(c, pts);
    c.fillStyle = css(top);
    c.fill();
    c.clip();
    c.translate(0, 8);
    smooth(c, pts);
    c.fillStyle = css(col);
    c.fill();
    c.translate(0, -8);
    for (let i = 0; i < 70; i++) { // vệt cỏ, khe đất trên sườn
      const px = q(rnd());
      const py = y - 10 + rnd() * 140;
      a.line(rnd() < 0.5 ? mix(col, 0x4a3a1c, 0.35) : top, 1.6, [px, py, px + 16 + rnd() * 34, py + 3 + rnd() * 7], 0.55);
    }
    c.restore();
  }
  hills(a, rnd, 520, 22, 0xb8925a, 0xdcc088, w, h);
}

// ---------- Dải đất ----------
function land(a, rnd, bottom) {
  const L = -SIDE;
  const F = W + SIDE * 2;
  const { c } = a;
  // bờ xa gợn nhẹ
  const pts = [[L, bottom, 1], [L, BANK, 1]];
  for (let x = 100; x < W; x += 170) pts.push([x, BANK - 8 + rnd() * 20]);
  pts.push([W + SIDE, BANK, 1], [W + SIDE, bottom, 1]);
  c.save();
  smooth(c, pts);
  c.fillStyle = css(EARTH.hi);
  c.fill();
  c.clip();
  c.translate(0, 5);
  smooth(c, pts);
  c.fillStyle = css(EARTH.light);
  c.fill();
  c.translate(0, -5);
  a.vgrad([[0, EARTH.light], [0.32, EARTH.mid], [0.62, EARTH.light], [1, EARTH.mid]], L, BANK + 14, F, 230);
  a.vgrad([[0, EARTH.mid], [1, EARTH.deep]], L, 740, F, bottom - 740);
  // mảng cỏ bạc màu phía sau
  for (let i = 0; i < 34; i++) {
    const x = rnd() * W;
    const y = BANK + 10 + rnd() * 74;
    const len = 170 + rnd() * 330;
    const th = 7 + rnd() * 15;
    smooth(c, [[x - len / 2, y, 1], [x - len * 0.2, y - th], [x + len * 0.15, y - th * 0.8], [x + len / 2, y + 1, 1], [x + len * 0.1, y + th * 0.6]]);
    c.fillStyle = css(rnd() < 0.6 ? GRASS.light : GRASS.mid, 0.75);
    c.fill();
  }
  // thớ đất nằm ngang
  for (let i = 0; i < 1300; i++) {
    const y = BANK + 16 + rnd() ** 0.8 * (bottom - BANK - 20);
    const k = (y - BANK) / 300;
    const x = L + rnd() * F;
    const len = (10 + rnd() * 50) * (0.5 + k);
    a.line(rnd() < 0.55 ? EARTH.shade : EARTH.hi, 1 + k * 1.3, [x, y, x + len * 0.5, y + (rnd() - 0.5) * 4, x + len, y + (rnd() - 0.5) * 3], 0.45);
  }
  // mép lối đi: chỗ hai người đứng
  for (let x = L; x < W + SIDE; x += 60 + rnd() * 120) a.line(EARTH.hi, 3, [x, FLOOR + 1 + rnd() * 3, x + 30 + rnd() * 70, FLOOR + rnd() * 3], 0.7);
  // đất nứt
  for (let i = 0; i < 40; i++) {
    let x = rnd() * W;
    let y = FLOOR + 14 + rnd() * 84;
    const p = [x, y];
    for (let k = 0; k < 4; k++) p.push((x += 14 + rnd() * 24), (y += (rnd() - 0.5) * 15));
    a.line(EARTH.deep, 2.2, p, 0.75);
    a.line(EARTH.deep, 1.5, [p[4], p[5], p[4] + 13, p[5] + 13], 0.7);
  }
  c.restore();
}

function tuft(a, rnd, x, y, s) {
  a.ell(EARTH.deep, x, y + 1, 17 * s, 3.4 * s, 0.35);
  const n = 11 + Math.floor(rnd() * 6);
  for (let i = 0; i < n; i++) {
    const t = (i / (n - 1) - 0.5) * 2;
    const h = (18 + rnd() * 19) * s * (1 - Math.abs(t) * 0.35);
    const bx = x + t * 9 * s;
    const tx = bx + t * 20 * s + (rnd() - 0.3) * 8 * s;
    a.poly([GRASS.dark, GRASS.mid, GRASS.light][Math.floor(rnd() * 3)], [bx - 1.7 * s, y, tx, y - h, bx + 1.7 * s, y]);
  }
}

function rock(a, x, y, s) {
  a.ell(EARTH.deep, x + 4 * s, y + 1, 44 * s, 6 * s, 0.4);
  a.poly(0x7d5c40, [x - 38 * s, y, x - 30 * s, y - 24 * s, x - 6 * s, y - 38 * s, x + 20 * s, y - 32 * s, x + 38 * s, y - 12 * s, x + 42 * s, y]);
  a.poly(0xb0906a, [x - 38 * s, y, x - 30 * s, y - 24 * s, x - 6 * s, y - 38 * s, x + 6 * s, y - 20 * s, x - 6 * s, y]);
  a.poly(0xd8bc90, [x - 30 * s, y - 24 * s, x - 6 * s, y - 38 * s, x + 20 * s, y - 32 * s, x + 6 * s, y - 20 * s]);
}

// Cây trơ cành
function tree(a, rnd, x, y, h, lean) {
  const D = 0x5a3d2c;
  const M = 0x8c6748;
  const H = 0xc09a70;
  const limb = (bx, by, ang, len, w, n) => {
    const mx = bx + Math.cos(ang + 0.13) * len * 0.5;
    const my = by + Math.sin(ang + 0.13) * len * 0.5;
    const ex = bx + Math.cos(ang) * len;
    const ey = by + Math.sin(ang) * len;
    const nx = -Math.sin(ang);
    const ny = Math.cos(ang);
    const e = w * 0.62;
    const side = (k0, k1, col) => a.poly(col, [bx + nx * w * k0, by + ny * w * k0, mx + nx * w * 0.8 * k0, my + ny * w * 0.8 * k0, ex + nx * e * k0, ey + ny * e * k0, ex + nx * e * k1, ey + ny * e * k1, mx + nx * w * 0.8 * k1, my + ny * w * 0.8 * k1, bx + nx * w * k1, by + ny * w * k1]);
    side(-0.5, 0.5, D);
    side(-0.5, 0.12, M);
    if (w > 5) side(-0.42, -0.2, H);
    if (n <= 0) return;
    const kids = n > 3 ? 2 : 2 + (rnd() < 0.4 ? 1 : 0);
    for (let i = 0; i < kids; i++) limb(ex, ey, ang + (i - (kids - 1) / 2) * (0.75 + rnd() * 0.35) + (rnd() - 0.5) * 0.3, len * (0.62 + rnd() * 0.2), e, n - 1);
  };
  a.ell(EARTH.deep, x + 6, y + 2, h * 0.17, 6, 0.4);
  a.poly(D, [x - h * 0.1, y + 3, x - h * 0.035, y - h * 0.1, x + h * 0.035, y - h * 0.1, x + h * 0.11, y + 3]);
  a.poly(M, [x - h * 0.1, y + 3, x - h * 0.035, y - h * 0.1, x + h * 0.01, y - h * 0.1, x + h * 0.02, y + 3]);
  limb(x, y - h * 0.05, -Math.PI / 2 + lean, h * 0.36, h * 0.075, 5);
}

// Biển báo gấu, thứ cứ bám theo Gyro và Johnny
function sign(a, x, y) {
  a.ell(EARTH.deep, x + 4, y + 1, 26, 4, 0.45);
  a.rect(0x5a3d2c, x - 5, y - 128, 11, 129);
  a.rect(0x94704c, x - 5, y - 128, 6, 129);
  a.c.save();
  a.c.translate(x, y - 126);
  a.c.rotate(-0.05);
  a.rrect(0x4a3222, -39, -44, 80, 92, 4);
  a.rrect(0xe4cd96, -36, -42, 72, 86, 3);
  a.text('BEWARE', 0, -29, 17, 0x7c2414);
  const B = 0x33221a; // con gấu đi ngang
  a.ell(B, 3, 4, 23, 13);
  a.ell(B, -20, -2, 10, 8.5);
  a.ell(B, -29, 1, 6, 4);
  a.circ(B, -18, -10, 3.6);
  for (const k of [-13, -4, 10, 19]) a.rect(B, k - 3, 8, 7, 16);
  a.text('BEARS', 0, 34, 15, 0x7c2414);
  a.c.restore();
}

// ---------- Bố cục ----------
// Mỗi cụm sóng: x, y (chân), bề dài, các ngọn [lệch x, cao, loại, nghiêng], sóng cuộn [lệch x, cỡ, quay mặt]
const SURGES = [
  { x: 260, y: 592, len: 700, peaks: [[-250, 150, 0, -14], [-110, 330, 1, 10], [20, 200, 0, 18], [190, 128, 0, 12]], curls: [[330, 0.78, 0]] },
  { x: 1210, y: 584, len: 560, peaks: [[-120, 150, 1, -4], [10, 250, 0, -22], [130, 150, 0, 12], [220, 96, 0, 6]], curls: [[-270, 1, 1]] },
  { x: 2020, y: 594, len: 820, peaks: [[-320, 168, 0, -16], [-180, 112, 0, 8], [-40, 296, 2, 8], [110, 390, 0, 26], [250, 150, 1, 0]], curls: [[400, 0.92, 0]] },
  { x: 2950, y: 582, len: 480, peaks: [[-150, 196, 0, -18], [-30, 110, 0, 0], [100, 150, 2, 6]], curls: [[210, 0.72, 0]] },
  { x: 3740, y: 592, len: 780, peaks: [[-190, 140, 0, -10], [-60, 230, 0, -20], [80, 350, 1, 12], [210, 160, 0, 14], [310, 112, 0, 10]], curls: [[-370, 0.95, 1]] },
  { x: 4580, y: 588, len: 520, peaks: [[-190, 130, 0, -10], [-70, 270, 0, 20], [70, 170, 2, 0], [180, 220, 0, 14]], curls: [[-250, 0.66, 1]] },
];

// Nước sát người xem: từng gò sóng cuộn, giữa các gò là đất và cỏ. Mỗi gò: x, rộng, sóng cuộn [chỗ 0..1, cỡ, quay mặt]
const SHOALS = [
  [-120, 560, [[0.62, 0.62, 0], [0.3, 0.95, 0], [0.86, 0.4, 0]]],
  [860, 430, [[0.35, 0.5, 1], [0.7, 0.72, 1]]],
  [1560, 520, [[0.72, 0.5, 0], [0.4, 0.86, 0], [0.12, 0.42, 1]]],
  [2440, 380, [[0.3, 0.46, 0], [0.66, 0.66, 1]]],
  [3060, 560, [[0.25, 0.55, 1], [0.6, 0.92, 1], [0.86, 0.45, 0]]],
  [3940, 400, [[0.68, 0.48, 1], [0.36, 0.7, 0]]],
  [4460, 520, [[0.3, 0.6, 0], [0.64, 0.95, 1]]],
];

function near(a, w, bottom) {
  const rnd = seeded(83);
  land(a, rnd, bottom);
  tree(a, rnd, 768, 566, 330, 0.12);
  tree(a, rnd, 1560, 556, 240, -0.1);
  tree(a, rnd, 2630, 566, 350, -0.14);
  tree(a, rnd, 4215, 566, 310, 0.1);
  for (let i = 0; i < 70; i++) tuft(a, rnd, rnd() * W, 540 + rnd() * 40, 0.55 + rnd() * 0.4); // cỏ phía sau sóng
  for (const u of SURGES) {
    a.ell(EARTH.deep, u.x + 10, u.y + 8, u.len * 0.62, 13, 0.4);
    surge(a, seeded(u.x), u);
  }
  for (const [x, y, s] of [[690, 604, 0.9], [1640, 610, 1.1], [1692, 612, 0.6], [2700, 606, 1.1], [3236, 610, 1], [3290, 613, 0.6]]) rock(a, x, y, s);
  sign(a, 4128, 612);
  for (let i = 0; i < 90; i++) { // cỏ chỉ mọc ở khoảng đất trống giữa các cụm sóng
    const x = rnd() * W;
    if (SURGES.every((u) => Math.abs(x - u.x) > u.len / 2 + 60 && u.curls.every(([dx, k]) => Math.abs(x - u.x - dx) > 210 * k))) tuft(a, rnd, x, 566 + rnd() * 56, 0.7 + rnd() * 0.5);
  }
  for (let i = 0; i < 26; i++) tuft(a, rnd, rnd() * W, 694 + rnd() * 74, 0.8 + rnd() * 0.6);
  const wet = seeded(77);
  for (const [x, w, curls] of SHOALS) shoal(a, wet, x, w, 888, curls);
}

// Phần dưới cùng, chỉ thấy lúc hai người ở hai góc map và camera lùi xa: biển trải tiếp về phía người xem, từng hàng sóng khựng lại, càng gần càng to và sẫm
const BELOW = { top: 864, bottom: 1780, paint: below };
function below(a) {
  const rnd = seeded(2077);
  const [L, R] = [-SIDE, W + SIDE];
  sea(a, rnd, L, R, 882, 1130, 0, 9); // mép này che chân các gò nước của cảnh gần (cắt ở 894)
  const rows = [[1110, 1.35, 1074, 0.4, 980], [1390, 1.8, 1350, 0.75, 1300], [1740, 2.4, 1696, 1, 1700]];
  rows.forEach(([y, s, edge, k, gap], i) => {
    for (let x = L - 100 - (i % 2) * gap * 0.4 - rnd() * 120; x < R; x += gap * (0.85 + rnd() * 0.35)) {
      const w = 330 + rnd() * 230;
      const flip = rnd() < 0.5 ? 1 : 0;
      const at = (q) => (flip ? 1 - q : q);
      a.c.save();
      a.c.translate(x, y);
      a.c.scale(s, s);
      shoal(a, rnd, 0, w, 0, [[at(0.66), 0.5 + rnd() * 0.15, flip], [at(0.34), 0.78 + rnd() * 0.24, flip], [at(0.88), 0.36, flip]]);
      a.c.restore();
    }
    sea(a, rnd, L, R, edge, rows[i + 1]?.[0] ?? BELOW.bottom, k, 26);
  });
}

export const philadelphia = {
  id: 'philadelphia',
  name: 'PHILADELPHIA SEASIDE',
  part: 'PART 7',
  tip: 'Gyro rides by with Lucy. When he stops, walls of light rise around them.',
  w: W,
  pad: { x: SIDE, top: -200, bottom: 900 },
  sky: SKY,
  cuts: [2400], // cảnh gần cắt làm hai ảnh ở đây (điện thoại không nhận ảnh rộng quá 4096)
  farW: 4960, // hai số này chỉ dùng cho trang xem map
  farTop: -830,
  spawns: [1825, 3045],
  ground: [[0, FLOOR], [W, FLOOR]],
  plats: [], // đất phẳng, nước không đứng lên được
  far,
  near,
  below: BELOW,
  gimmick: lovetrain,
  quiet: justRiding, // tắt GIMMICKS: Gyro vẫn chạy, không dựng vách
};
