// SUPER FLY (phần 4 - Diamond is Unbreakable): cột điện bỏ hoang ở ngoại ô Morioh, nhà của Toyohiro Kanedaichi (anime tập 31-32).
// File này chỉ vẽ cảnh. Cơ chế (Toyohiro trèo ra, người ra sau cùng hoá thép) và kích thước cột: towerman.js. Ghi chú đối chiếu: design/ghi-chu/superfly.md
import { css, seeded } from '../art.js';
import { CX, DECKS, FLOOR, NECK, half, towerman } from './towerman.js';

const W = 2200;
const TOP = -760; // cảnh gần vẽ cao tới đây (đỉnh cột ở -650)
const SIDE = 40;
const BANK = 505; // mặt trên hai bờ đất hai bên
const BL = 250; // mép bờ trái
const BR = W - 290; // mép bờ phải
const SHED = { x: 520, y: 470, w: 250 };
const TRUCK = { x: 1665, y: 500, w: 200 };

const mix = (a, b, t) => {
  const f = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
};

// ---------- Cảnh xa: trời vàng, mây, đồi tím, đồng ruộng ----------
const SKY = 0xf0b02f;

// Mây anime: cụm tròn trắng kem, viền tím mảnh, bụng tím nhạt và đuôi mây dẹt
function cloud(a, x, y, w, rnd) {
  const n = Math.max(6, Math.round(w / 24));
  const lump = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const k = Math.sin(Math.PI * (0.1 + 0.8 * t)) * (0.7 + 0.5 * rnd());
    lump.push([x + (t - 0.5) * w * 0.8, y - k * w * 0.1, w * (0.045 + 0.06 * k)]);
  }
  const tail = (c, g) => a.poly(c, [x - w * 0.66 - g, y, x - w * 0.36, y - w * 0.035 - g, x + w * 0.4, y - w * 0.035 - g, x + w * 0.7 + g, y + 1, x + w * 0.24, y + w * 0.03 + g, x - w * 0.3, y + w * 0.025 + g]);
  const { c } = a;
  tail(0x8a68a8, 1.8);
  c.save();
  c.beginPath();
  c.rect(x - w, y - w, w * 2, w * 1.02);
  c.clip();
  for (const [px, py, r] of lump) a.circ(0x8a68a8, px, py, r + 1.8);
  for (const [px, py, r] of lump) a.circ(0xc9b0dc, px, py, r);
  for (const [px, py, r] of lump) a.circ(0xfffaf0, px - r * 0.12, py - r * 0.16, r * 0.86);
  c.restore();
  tail(0xc9b0dc, 0);
  a.poly(0xfffaf0, [x - w * 0.55, y - 1, x - w * 0.34, y - w * 0.032, x + w * 0.38, y - w * 0.032, x + w * 0.58, y - 1, x + w * 0.1, y + w * 0.008]);
}

function hills(a, rnd, y, amp, step, c, lit, bottom) {
  const pts = [];
  const ph = rnd() * 9;
  for (let x = -20; x <= 1720; x += 20) pts.push([x, y - amp * (0.5 + 0.32 * Math.sin(x / step + ph) + 0.18 * Math.sin(x / (step * 0.37) + ph * 2)) - rnd() * 3]);
  a.poly(c, [-20, bottom, ...pts.flat(), 1720, bottom]);
  for (let i = 2; i < pts.length - 3; i += 3) {
    const [x, py] = pts[i];
    a.poly(lit, [x, py + 5, x + 46, pts[i + 2][1] + 7, x + 30, py + amp * 0.34, x + 12, py + amp * 0.24], 0.45);
  }
}

// Cột điện nhỏ phía xa
function farPylon(a, x, y, h, c) {
  const w = Math.max(1, h * 0.016);
  const b = h * 0.13;
  for (const s of [-1, 1]) a.line(c, w * 1.4, [x + s * b, y, x + s * b * 0.24, y - h * 0.72, x, y - h]);
  const q = (k) => b * (1 - k * 0.76);
  const yy = (k) => y - h * 0.72 * k;
  for (let i = 0; i < 6; i++) {
    const [k0, k1] = [i / 6, (i + 1) / 6];
    a.line(c, w * 0.8, [x - q(k0), yy(k0), x + q(k1), yy(k1)]);
    a.line(c, w * 0.8, [x + q(k0), yy(k0), x - q(k1), yy(k1)]);
  }
  for (const [k, l] of [[0.72, 0.17], [0.82, 0.21], [0.9, 0.15]]) a.line(c, w * 1.3, [x - h * l, y - h * k, x, y - h * (k + 0.05), x + h * l, y - h * k, x - h * l, y - h * k]);
  return [-1, 1].map((s) => [x + s * h * 0.21, y - h * 0.82]);
}

function clump(a, x, y, w, h, rnd, base) {
  const n = Math.max(3, Math.round(w / (h * 0.55)));
  for (const [c, dy, k] of [[mix(base, 0x1c2450, 0.45), 0, 1], [base, -h * 0.14, 0.8], [mix(base, 0xd8e86a, 0.4), -h * 0.32, 0.42]]) {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const r = h * (0.38 + 0.18 * rnd()) * k;
      a.ell(c, x + (t - 0.5) * w, y - h * (0.24 + 0.34 * Math.sin(Math.PI * t)) + dy, r * 1.15, r);
    }
  }
}

function house(a, x, y, s, roof) {
  a.rect(0xf6ead2, x, y - s, s * 1.7, s);
  a.rect(0xc7b0c4, x + s * 1.15, y - s, s * 0.55, s);
  a.poly(roof, [x - s * 0.2, y - s, x + s * 0.3, y - s * 1.6, x + s * 1.45, y - s * 1.6, x + s * 1.9, y - s]);
  a.rect(0x6b5a86, x + s * 0.25, y - s * 0.68, s * 0.34, s * 0.34);
  a.rect(0x6b5a86, x + s * 0.72, y - s * 0.68, s * 0.24, s * 0.68);
}

function far(a, w, h) {
  const rnd = seeded(431);
  a.vgrad([[0, SKY], [0.3, 0xf8c94a], [0.62, 0xffe58c], [1, 0xffe58c]], 0, 0, w, h);
  for (const [x, y, s] of [[190, 150, 300], [620, 92, 220], [1010, 210, 360], [1480, 128, 300], [420, 292, 240], [760, 356, 200], [1330, 338, 280], [90, 390, 210], [1620, 405, 200]]) cloud(a, x, y, s, rnd);
  hills(a, rnd, 500, 92, 150, 0x9a7fc0, 0xb79ad2, h);
  hills(a, rnd, 516, 58, 96, 0x6d5ba6, 0x8a76bd, h);
  hills(a, rnd, 524, 24, 60, 0x3e6f8c, 0x55919a, h);

  // Đồng ruộng: ô thửa chụm về điểm tụ, hai tông xanh lục lam
  const HY = 520;
  a.vgrad([[0, 0x54b39a], [0.5, 0x3d9c8c], [1, 0x2b7f7c]], 0, HY, w, h - HY);
  const rows = [HY, 530, 545, 568, 602, 652, 722, h];
  const cols = 15;
  const px = (i, y) => w / 2 + (i - cols / 2) * (52 + (y - HY) * 1.7);
  for (let r = 0; r < rows.length - 1; r++) {
    for (let i = -3; i < cols + 3; i++) {
      const [y0, y1] = [rows[r], rows[r + 1]];
      const off = (r % 2) * 0.5;
      const pick = rnd();
      const c = pick > 0.8 ? 0xb9cf5c : pick > 0.55 ? 0x63bf8f : pick > 0.3 ? 0x3f9f92 : 0x4aae95;
      const q = [px(i + off, y0), y0, px(i + 1 + off, y0), y0, px(i + 1 + off, y1), y1, px(i + off, y1), y1];
      a.poly(c, q, 0.85);
      // Luống
      for (let k = 1; k < 6; k++) a.line(mix(c, 0x1f4f6a, 0.35), 0.7 + r * 0.25, [px(i + off + k / 6, y0), y0, px(i + off + k / 6, y1), y1], 0.5);
      a.line(0x2c6f74, 1 + r * 0.4, [...q, q[0], q[1]], 0.8);
    }
  }
  // Đường làng uốn, viền sẫm
  const road = [[1700, 566, 9], [1560, 560, 8], [1430, 572, 11], [1360, 596, 16], [1420, 634, 25], [1560, 690, 40], [1640, 800, 70]];
  const band = (g) => [...road.map(([x, y, t]) => [x - t - g, y - (t > 12 ? 0 : g)]), ...[...road].reverse().map(([x, y, t]) => [x + t + g, y + (t > 12 ? 0 : t * 0.8 + g)])].flat();
  a.poly(0x7c6a9a, band(3));
  a.poly(0xf3dfb4, band(0));

  // Tuyến cột điện nhỏ
  const line = [[70, 560, 178], [330, 544, 118], [500, 536, 82], [620, 531, 58]].map(([x, y, s]) => farPylon(a, x, y, s, 0x776a98));
  for (let i = 0; i < line.length - 1; i++) for (const k of [0, 1]) {
    const [p, q] = [line[i][k], line[i + 1][k]];
    a.line(0x776a98, 1, [p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 9, q[0], q[1]], 0.8);
  }
  // Xóm nhà và lùm cây
  for (let i = 0; i < 17; i++) {
    const x = 1120 + rnd() * 540;
    const s = 8 + rnd() * 7;
    house(a, x, 536 + rnd() * 20, s, [0xb85d6a, 0x5f6fae, 0x8a5f94][i % 3]);
  }
  for (let i = 0; i < 46; i++) {
    const x = rnd() * w;
    const d = rnd();
    clump(a, x, 532 + d * d * 90, 26 + d * 60, 11 + d * 22, rnd, 0x2f8f7c);
  }
}

// ---------- Cột điện ----------
const S = { lit: 0xeef0f7, mid: 0xb4b8cc, dark: 0x7a7da0, back: 0x8f8db0, deep: 0x565680 };
const LEVELS = [FLOOR, ...DECKS, -65, -190, NECK];

// Thanh thép góc: thân, mép sáng bên trái trên, mép tối bên kia
function beam(a, x0, y0, x1, y1, w, c = S.mid, lit = S.lit, dk = S.deep) {
  const l = Math.hypot(x1 - x0, y1 - y0) || 1;
  let nx = -(y1 - y0) / l;
  let ny = (x1 - x0) / l;
  if (nx > 0 || (Math.abs(nx) < 0.01 && ny > 0)) [nx, ny] = [-nx, -ny];
  const o = (k) => [x0 + nx * w * k, y0 + ny * w * k, x1 + nx * w * k, y1 + ny * w * k];
  a.line(c, w, [x0, y0, x1, y1]);
  if (dk != null) a.line(dk, w * 0.24, o(-0.36));
  if (lit != null) a.line(lit, w * 0.3, o(0.3));
}

function plate(a, x, y, s) {
  a.poly(S.dark, [x - s, y - s * 0.5, x - s * 0.5, y - s, x + s * 0.5, y - s, x + s, y - s * 0.5, x + s, y + s * 0.5, x + s * 0.5, y + s, x - s * 0.5, y + s, x - s, y + s * 0.5]);
  a.poly(S.mid, [x - s * 0.8, y - s * 0.4, x - s * 0.4, y - s * 0.8, x + s * 0.4, y - s * 0.8, x + s * 0.7, y + s * 0.6, x - s * 0.7, y + s * 0.6]);
  for (const [dx, dy] of [[-0.4, -0.4], [0.35, -0.4], [-0.4, 0.25], [0.35, 0.25]]) a.circ(S.deep, x + dx * s, y + dy * s, s * 0.14);
}

// Mặt sau của thân cột: hẹp hơn, tím nhạt, lệch sang phải cho có chiều sâu
const bx = (y, s) => CX + half(y) * 0.13 + s * half(y) * 0.66;
function backFace(a) {
  const by = (y) => y - 14;
  for (let i = 0; i < LEVELS.length - 1; i++) {
    const [y0, y1] = [LEVELS[i], LEVELS[i + 1]];
    const w = 6 - i * 0.5;
    a.line(S.back, w * 0.7, [bx(y0, -1), by(y0), bx(y1, 1), by(y1)]);
    a.line(S.back, w * 0.7, [bx(y0, 1), by(y0), bx(y1, -1), by(y1)]);
    a.line(S.back, w * 0.8, [bx(y1, -1), by(y1), bx(y1, 1), by(y1)]);
    // Thanh nối ra mặt trước ở mỗi tầng
    for (const s of [-1, 1]) a.line(S.back, w * 0.7, [bx(y1, s), by(y1), CX + s * half(y1), y1]);
  }
  for (const s of [-1, 1]) beam(a, bx(FLOOR, s), by(FLOOR), bx(NECK, s), by(NECK), 9, S.back, 0xaeabca, S.dark);
}

const legX = (y, s) => CX + s * half(y);
function frontFace(a) {
  for (let i = 0; i < LEVELS.length - 1; i++) {
    const [y0, y1] = [LEVELS[i], LEVELS[i + 1]];
    const ym = (y0 + y1) / 2;
    const w = 7 - i * 0.55;
    // Giằng chữ X và nan phụ từ giữa chân vào thân chữ X
    beam(a, legX(y0, -1), y0, legX(y1, 1), y1, w, S.dark, S.mid, null);
    beam(a, legX(y0, 1), y0, legX(y1, -1), y1, w, S.dark, S.mid, null);
    for (const s of [-1, 1]) {
      const p = [legX(y0, s) + (legX(y1, -s) - legX(y0, s)) * 0.24, y0 + (y1 - y0) * 0.24];
      const q = [legX(y1, s) + (legX(y0, -s) - legX(y1, s)) * 0.24, y1 + (y0 - y1) * 0.24];
      a.line(S.dark, w * 0.5, [...p, legX(ym, s), ym, ...q]);
    }
    beam(a, legX(y1, -1), y1, legX(y1, 1), y1, w + 1);
  }
  for (const s of [-1, 1]) {
    beam(a, legX(FLOOR, s), FLOOR, legX(NECK, s), NECK, 17);
    for (let i = 0; i < LEVELS.length; i++) {
      if (i) plate(a, legX(LEVELS[i], s), LEVELS[i], 15 - i);
      if (i === LEVELS.length - 1) continue;
      const y = (LEVELS[i] + LEVELS[i + 1]) / 2;
      plate(a, legX(y, s), y, 11 - i * 0.6);
    }
    // Bậc trèo: đinh sắt trên chân cột
    for (let y = 610; y > NECK; y -= 26) a.line(S.deep, 3, [legX(y, s) + s * 7, y, legX(y, s) + s * 17, y - 2]);
  }
}

// Đế bê tông dưới chân
function footing(a, x, s, c, lit) {
  a.poly(mix(c, 0x3a3560, 0.35), [x - s, FLOOR + 3, x - s * 0.72, FLOOR - s * 0.62, x + s * 0.72, FLOOR - s * 0.62, x + s, FLOOR + 3]);
  a.poly(c, [x - s, FLOOR + 3, x - s * 0.72, FLOOR - s * 0.62, x + s * 0.3, FLOOR - s * 0.62, x + s * 0.4, FLOOR + 3]);
  a.poly(lit, [x - s * 0.72, FLOOR - s * 0.62, x + s * 0.72, FLOOR - s * 0.62, x + s * 0.6, FLOOR - s * 0.42, x - s * 0.78, FLOOR - s * 0.42]);
}

// Tay ngang và đỉnh
const ARMS = [[-360, 185], [-480, 145]]; // hai tầng nhánh: [độ cao, dài mỗi bên] (người dùng chọn: 2 tầng, ngắn, không có dây)
function head(a) {
  const tipY = -650;
  for (const s of [-1, 1]) a.line(S.back, 5, [CX + 6 + s * 30, NECK, CX + 4, tipY + 20]);
  // Tay ngang phía sau, ngắn lại vì nhìn xiên
  for (const [y, l] of ARMS) for (const s of [-1, 1]) a.line(S.back, 5, [CX, y - 10, CX + s * l * 0.42, y - 32, CX, y - 46]);
  const lv = [NECK, -360, -420, -480, -560];
  for (let i = 0; i < lv.length - 1; i++) {
    const [y0, y1] = [lv[i], lv[i + 1]];
    a.line(S.dark, 4, [legX(y0, -1), y0, legX(y1, 1), y1, legX(y1, -1), y1, legX(y0, 1), y0]);
  }
  for (const [y, l] of ARMS) {
    for (const s of [-1, 1]) {
      const [x0, x1] = [legX(y, s), CX + s * l];
      const yt = y - 56; // chân thanh xiên trên thân
      const xt = legX(yt, s);
      const low = (t) => [x0 + (x1 - x0) * t, y];
      const up = (t) => [xt + (x1 - xt) * t, yt + (y - yt) * t];
      for (let k = 0; k < 5; k++) a.line(S.dark, 3.2, [...low(k / 5), ...up((k + 0.5) / 5), ...low((k + 1) / 5)]);
      beam(a, xt, yt, x1, y, 7);
      beam(a, x0, y, x1, y, 8);
      plate(a, x1, y, 8);
      // Sứ cách điện, dây đã bị tháo
      for (let k = 0; k < 4; k++) {
        a.ell(0x6c5a86, x1, y + 14 + k * 9, 9, 4.4);
        a.ell(0xe9dff0, x1 - 2, y + 12.6 + k * 9, 6.4, 2.4);
      }
    }
  }
  for (const s of [-1, 1]) beam(a, legX(NECK, s), NECK, CX, tipY, 11);
  plate(a, CX, tipY + 4, 9);
  a.line(S.dark, 4, [CX, tipY, CX, tipY - 34]);
  // Bẫy chim trên tay ngang trên cùng
  const [tx, ty] = [CX - 92, -487];
  a.rect(0x8a5a3a, tx - 24, ty - 5, 48, 6);
  a.arc(0x5a3f34, 3, tx, ty - 5, 19, Math.PI, 0);
  a.line(0x5a3f34, 2, [tx, ty - 24, tx + 6, ty - 6]);
  a.ell(0xd8b45c, tx - 8, ty - 7, 8, 3);
}

// ---------- Nhà của Toyohiro ----------
// Sàn: ván gỗ gác trên thanh ngang của cột
function deck(a, y, col) {
  const l = CX - half(y) + 8;
  const w = half(y) * 2 - 16;
  a.rect(0x3b2f50, l, y + 13, w, 6, 0.55);
  a.rect(mix(col, 0x2c1f40, 0.45), l, y + 4, w, 11);
  a.rect(col, l, y, w, 7);
  for (let x = l + 42; x < l + w - 10; x += 46) a.line(mix(col, 0x2c1f40, 0.6), 2, [x, y + 3, x, y + 14]);
}

function vine(a, rnd, x, y, len) {
  const pts = [];
  const at = (t) => x + Math.sin(t * 8.4 + x) * 6;
  for (let k = 0; k <= 8; k++) pts.push(at(k / 8), y + (len * k) / 8);
  a.line(0x2f7a4a, 2.6, pts);
  for (let k = 0; k < 7; k++) {
    const t = (k + 0.6) / 7;
    const s = k % 2 ? 1 : -1;
    const [vx, vy] = [at(t), y + len * t];
    a.poly(k % 3 ? 0x4caf5a : 0x86cc55, [vx, vy, vx + s * 6, vy - 7, vx + s * 16, vy - 2, vx + s * 9, vy + 7]);
  }
  const f = Math.floor(rnd() * 3); // cà chua, cà tím, dưa chuột
  const [vx, vy] = [x + 4, y + len * 0.86];
  if (f === 0) for (const d of [-6, 6]) {
    a.circ(0xc93a3a, vx + d, vy + d * 0.5, 6.5);
    a.circ(0xff7a62, vx + d - 2, vy + d * 0.5 - 2, 2.4);
  } else if (f === 1) {
    a.ell(0x4a2f72, vx, vy + 4, 5.5, 13);
    a.ell(0x7a5aa8, vx - 2, vy + 2, 1.8, 8);
    a.ell(0x3f8f4a, vx, vy - 8, 6, 3);
  } else {
    a.ell(0x2f8a45, vx, vy + 4, 4, 14);
    a.ell(0x7ccb62, vx - 1.4, vy + 2, 1.3, 9);
  }
}

function garden(a, rnd) {
  const [y0, y1] = [DECKS[1], DECKS[0]];
  // Máng treo dưới sàn phòng khách, dây leo thả xuống
  for (const [d, w] of [[-112, 96], [18, 104]]) {
    const x = CX + d;
    for (const k of [6, w - 6]) a.line(0x4a3f6a, 2.4, [x + k, y0 + 16, x + k, y0 + 40]);
    clump(a, x + w / 2, y0 + 44, w * 0.86, 22, rnd, 0x3f9f55);
    a.poly(0x7c4a34, [x, y0 + 38, x + w, y0 + 38, x + w - 7, y0 + 58, x + 7, y0 + 58]);
    a.rect(0xb87850, x, y0 + 38, w, 6);
    for (let k = 14; k < w - 6; k += 22) vine(a, rnd, x + k, y0 + 54, 34 + rnd() * 34);
  }
  // Chậu cây trên sàn
  for (const [d, w, h] of [[-176, 62, 46], [128, 56, 54]]) {
    const x = CX + d;
    clump(a, x + w / 2, y1 - 16, w * 0.9, h, rnd, 0x45a653);
    for (let k = 0; k < 4; k++) a.circ(k % 2 ? 0xd9443c : 0xffb03a, x + 10 + (k * (w - 20)) / 3, y1 - 26 - (k % 2) * 13, 4.6);
    a.poly(0x5d6aa6, [x, y1 - 20, x + w, y1 - 20, x + w - 6, y1, x + 6, y1]);
    a.rect(0x8f9bd0, x, y1 - 20, w, 5);
  }
}

function livingRoom(a) {
  const y = DECKS[1];
  // Bạt xanh che một góc
  const top = DECKS[2] + 14;
  a.poly(0x2559ae, [CX + 8, top, CX + 136, top, CX + 152, top + 66, CX + 104, top + 50, CX + 66, top + 74, CX + 30, top + 48]);
  a.poly(0x4f8fe0, [CX + 8, top, CX + 88, top, CX + 66, top + 74, CX + 30, top + 48]);
  a.poly(0x8abdf5, [CX + 8, top, CX + 40, top, CX + 34, top + 42, CX + 30, top + 48]);
  for (const x of [30, 70, 110]) a.circ(0xfff3c8, CX + x, top + 5, 3);
  // Quần áo phơi
  a.line(0x4a3f6a, 2.2, [CX - 146, 128, CX - 70, 138, CX + 4, 128]);
  a.poly(0xf4f0ff, [CX - 132, 131, CX - 118, 134, CX - 108, 134, CX - 94, 136, CX - 84, 154, CX - 96, 158, CX - 98, 186, CX - 128, 186, CX - 128, 156, CX - 140, 150]);
  a.poly(0xc4bce0, [CX - 108, 134, CX - 94, 136, CX - 84, 154, CX - 96, 158, CX - 98, 186, CX - 110, 186]);
  a.poly(0x3f6f8c, [CX - 64, 138, CX - 26, 134, CX - 22, 190, CX - 38, 190, CX - 44, 154, CX - 50, 191, CX - 66, 191]);
  a.poly(0x5f9ab0, [CX - 64, 138, CX - 50, 137, CX - 54, 191, CX - 66, 191]);
  // Ghế dài, có nệm futon gấp vắt trên lưng
  const s = CX - 74;
  a.rrect(0x7a2f44, s, y - 58, 136, 50, 10);
  a.rrect(0xb84a58, s + 4, y - 56, 62, 34, 8);
  a.rrect(0xb84a58, s + 70, y - 56, 62, 34, 8);
  a.poly(0xf4f0ff, [s + 74, y - 64, s + 122, y - 64, s + 124, y - 30, s + 72, y - 30]);
  for (const d of [84, 98, 112]) a.line(0x8fb4e0, 3, [s + d, y - 63, s + d, y - 31]);
  a.rrect(0xd9695f, s + 6, y - 26, 124, 14, 6);
  a.rrect(0x94384c, s - 8, y - 40, 20, 36, 8);
  a.rrect(0x94384c, s + 124, y - 40, 20, 36, 8);
  a.rrect(0xf0e2c4, s + 18, y - 48, 34, 22, 6);
  for (const d of [4, 122]) a.rect(0x3b2438, s + d, y - 5, 9, 5);
  // Tivi đặt trên ắc quy
  const t = CX - 148;
  a.rect(0x2f3352, t, y - 20, 50, 20);
  a.rect(0xd9443c, t + 6, y - 25, 8, 6);
  a.rect(0x4f8fe0, t + 34, y - 25, 8, 6);
  a.line(0x4a3f6a, 2.4, [t + 18, y - 62, t + 4, y - 84]);
  a.line(0x4a3f6a, 2.4, [t + 28, y - 62, t + 44, y - 82]);
  a.rrect(0x6a4a3c, t, y - 62, 50, 38, 5);
  a.rrect(0x27324e, t + 5, y - 57, 31, 28, 6);
  a.poly(0x8fd0d8, [t + 9, y - 53, t + 20, y - 53, t + 12, y - 38, t + 9, y - 38], 0.8);
  for (const d of [-50, -40]) a.circ(0xf0d08a, t + 43, y + d, 2.6);
  // Bồn cầu
  const c = CX + 112;
  a.rrect(0xd4d2e6, c + 14, y - 52, 24, 34, 4);
  a.rrect(0xffffff, c + 14, y - 52, 16, 34, 4);
  a.poly(0xffffff, [c - 12, y - 25, c + 28, y - 25, c + 18, y - 8, c + 20, y, c - 2, y, c, y - 9]);
  a.poly(0xc3c0da, [c + 12, y - 22, c + 28, y - 25, c + 18, y - 8, c + 20, y, c + 8, y]);
  a.rrect(0xe9e6f4, c - 15, y - 30, 44, 7, 3);
}

function roofGear(a) {
  const y = DECKS[2];
  // Tấm pin mặt trời hai bên sàn trên
  for (const d of [-108, 44]) {
    const p = (u, v) => [CX + d + u * 58 + v * 14, y - 6 - v * 42];
    a.line(S.deep, 4, [...p(0.85, 0.9), CX + d + 62, y]);
    a.poly(0xd8dbe8, [...p(-0.04, -0.05), ...p(1.04, -0.05), ...p(1.04, 1.06), ...p(-0.04, 1.06)]);
    a.poly(0x26408c, [...p(0, 0), ...p(1, 0), ...p(1, 1), ...p(0, 1)]);
    a.poly(0x5f88d8, [...p(0, 0.5), ...p(0.5, 1), ...p(0.2, 1), ...p(0, 0.8)], 0.8);
    for (let i = 1; i < 4; i++) a.line(0xa8bcec, 1.4, [...p(i / 4, 0), ...p(i / 4, 1)]);
    for (let i = 1; i < 3; i++) a.line(0xa8bcec, 1.4, [...p(0, i / 3), ...p(1, i / 3)]);
  }
  // Cá và thỏ phơi khô
  const hy = -48;
  a.line(0x4a3f6a, 2.4, [CX - 108, hy, CX + 108, hy]);
  for (const d of [-84, -66, -48]) {
    a.line(0x4a3f6a, 1.6, [CX + d, hy, CX + d, hy + 9]);
    a.ell(0xc97a4a, CX + d, hy + 26, 6, 17);
    a.ell(0xf0b87a, CX + d - 2, hy + 24, 2.4, 12);
    a.poly(0xa85a3c, [CX + d, hy + 40, CX + d - 7, hy + 52, CX + d + 7, hy + 52]);
  }
  for (const d of [52, 80]) {
    a.line(0x4a3f6a, 1.6, [CX + d, hy, CX + d, hy + 8]);
    a.ell(0xb79a8c, CX + d, hy + 24, 8, 17);
    a.circ(0xc9aea0, CX + d, hy + 44, 7);
    for (const k of [-3, 3]) a.ell(0xb79a8c, CX + d + k, hy + 55, 2.2, 8);
  }
  // Thùng hứng nước mưa gần đỉnh, ống dẫn xuống
  const ty = -190;
  a.rect(0x8a6a50, CX - half(ty) + 6, ty - 5, half(ty) * 2 - 12, 8);
  a.line(0x6f86b8, 5, [CX + 52, ty - 10, CX + 70, ty + 40, CX + 74, y - 70]);
  for (const d of [-60, -18, 24]) {
    a.rrect(0x1f4a94, CX + d, ty - 53, 36, 48, 5);
    a.rrect(0x3f7ad0, CX + d, ty - 53, 20, 48, 5);
    a.rect(0x8abdf5, CX + d + 3, ty - 49, 4, 40);
    for (const k of [14, 30]) a.rect(0x1a3c7c, CX + d, ty - 53 + k, 36, 3);
    a.ell(0xb8dcf8, CX + d + 18, ty - 53, 18, 4.5);
  }
}

// Ròng rọc và giỏ treo ngoài thân, phía phải
function pulley(a) {
  const y = 20;
  const x0 = CX + half(y);
  const x = x0 + 86;
  beam(a, x0 - 6, y, x + 8, y - 26, 8);
  a.line(S.dark, 5, [x0 + 8, y + 62, x - 22, y - 16]);
  a.circ(S.deep, x, y - 14, 13);
  a.circ(S.mid, x, y - 14, 8);
  a.circ(S.deep, x, y - 14, 3);
  a.line(0xc9a060, 3, [x - 12, y - 14, CX + half(250) + 4, 250]);
  const b = x + 12;
  a.line(0xc9a060, 3, [b, y - 14, b, 330]);
  a.line(0xc9a060, 2.4, [b - 30, 362, b, 328, b + 30, 362]);
  a.circ(0xd9443c, b - 12, 360, 9);
  a.ell(0x86cc55, b + 8, 358, 12, 10);
  a.poly(0x7c5230, [b - 34, 360, b + 34, 360, b + 26, 396, b - 26, 396]);
  a.poly(0xb98548, [b - 34, 360, b + 14, 360, b + 9, 396, b - 26, 396]);
  for (const k of [371, 383]) a.line(0x7c5230, 2, [b - 31, k, b + 30, k]);
  a.rect(0xe0b26a, b - 36, 357, 72, 6);
}

// ---------- Bãi đất, bờ lở, nhà kho và xe tải nhỏ ----------
const G = { hi: 0x9fdc9a, top: 0x58b796, mid: 0x3a9186 };

function blades(a, rnd, x0, x1, y, n, h) {
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0);
    const s = h * (0.5 + rnd() * 0.6);
    const c = [G.top, G.mid, 0x74c98f, 0xb9cf5c][Math.floor(rnd() * 4)];
    for (let k = -2; k <= 2; k++) a.poly(c, [x + k * 3 - 2, y, x + k * 6 + 3, y - s * (1 - Math.abs(k) * 0.16), x + k * 3 + 2, y]);
  }
}

// Bờ đất lở: mặt cỏ trên, vách nâu có lớp và rễ
function bank(a, rnd, s) {
  const e = s < 0 ? BL : BR; // mép vách
  const o = s < 0 ? -SIDE - 10 : W + SIDE + 10;
  const len = Math.abs(o - e);
  const X = (d) => e + s * d; // d: đi từ mép vào trong bờ
  a.vgrad([[0, 0xa06d58], [0.4, 0x85584f], [1, 0x5d3f50]], Math.min(e, o), BANK, len, 900 - BANK);
  // Vách bị nước bào: từng sống đất dọc, một bên hứng nắng, một bên tối, chân toè ra
  for (let d = 0; d < len; ) {
    const w = 26 + rnd() * 34;
    const top = BANK + 12 + rnd() * 16;
    const low = FLOOR + 20 + rnd() * 90;
    const m = d + w * (0.4 + rnd() * 0.2);
    a.poly(0xc48c68, [X(m), top, X(d + w * 0.1), low, X(m + 2), low - 12 - rnd() * 26, X(m + 4), top + 30], 0.8);
    a.poly(0x60404e, [X(m), top, X(m + 4), top + 30, X(m + 2), low - 30, X(d + w * 0.95), low + 14, X(d + w * 0.78), top + 34], 0.6);
    d += w;
  }
  for (const [y, c] of [[BANK + 52, 0xd8a67c], [BANK + 104, 0x4f3448], [BANK + 210, 0x4f3448]]) {
    const p = [];
    for (let x = 0; x <= len; x += 22) p.push(X(x), y + (rnd() - 0.5) * 12);
    a.line(c, 3, p, 0.45);
  }
  a.rect(s < 0 ? 0x5f3c4c : 0xd29a70, s < 0 ? e - 9 : e, BANK, 9, 900 - BANK);
  // Mặt cỏ và cỏ rủ
  a.rect(G.mid, Math.min(e, o), BANK, len, 14);
  for (let x = 0; x < len; x += 17) a.poly(G.mid, [X(x), BANK + 11, X(x + 18), BANK + 11, X(x + 9), BANK + 20 + rnd() * 14]);
  a.rect(G.hi, Math.min(e, o), BANK, len, 5);
  // Đá lăn dưới chân vách
  for (let i = 0; i < 7; i++) {
    const x = X(-14 - rnd() * 60);
    const r = 6 + rnd() * 11;
    a.poly(0x7d6a80, [x - r, FLOOR + 2, x - r * 0.7, FLOOR - r * 0.8, x + r * 0.3, FLOOR - r, x + r, FLOOR + 2]);
    a.poly(0xc2b0b4, [x - r * 0.7, FLOOR - r * 0.8, x + r * 0.3, FLOOR - r, x, FLOOR - r * 0.4]);
  }
}

// Cây khô trên bờ phải (manga)
function deadTree(a, x, y) {
  const br = (w, p) => {
    a.line(0x5a3f4c, w, p);
    a.line(0x9a7468, w * 0.3, p.map((v, i) => (i % 2 ? v : v - w * 0.25)));
  };
  br(13, [x, y, x - 8, y - 60, x + 4, y - 112]);
  br(8, [x - 6, y - 58, x - 42, y - 98, x - 48, y - 140]);
  br(5, [x - 40, y - 96, x - 72, y - 108]);
  br(7, [x + 3, y - 108, x + 28, y - 150, x + 22, y - 186]);
  br(5, [x + 26, y - 146, x + 58, y - 166]);
  br(4, [x + 2, y - 104, x - 14, y - 150]);
}

function shed(a) {
  const { x, y, w } = SHED;
  const l = x - w / 2 + 16;
  const r = x + w / 2 - 16;
  for (let i = l, k = 0; i < r; i += 18, k++) {
    a.rect(k % 2 ? 0x9c6a50 : 0xa97858, i, y + 14, Math.min(18, r - i), FLOOR - y - 14);
    a.line(0x5f3c44, 1.6, [i, y + 16, i, FLOOR]);
  }
  a.rect(0x3c2a44, l, y + 14, r - l, 16, 0.55);
  // Cửa lùa, cuốc xẻng dựng bên
  a.rect(0x4a3048, l + 26, y + 46, 84, FLOOR - y - 46);
  a.rect(0xc0906a, l + 32, y + 52, 72, FLOOR - y - 52);
  a.line(0x6f4648, 4, [l + 34, y + 56, l + 102, FLOOR - 6]);
  a.line(0x6f4648, 4, [l + 32, y + 108, l + 104, y + 108]);
  a.line(0xe0b47a, 4.5, [l + 142, FLOOR, l + 150, y + 56]);
  a.poly(0x8a8fae, [l + 147, y + 58, l + 153, y + 50, l + 174, y + 60, l + 172, y + 66]);
  a.line(0xe0b47a, 4.5, [l + 178, FLOOR, l + 186, y + 66]);
  a.poly(0x8a8fae, [l + 180, y + 66, l + 194, y + 66, l + 193, y + 44, l + 187, y + 38, l + 181, y + 44]);
  // Mái tôn lượn sóng, phẳng để đứng
  const a0 = x - w / 2;
  a.rect(0x2f4f78, a0, y + 8, w, 12);
  for (let i = a0; i < a0 + w - 5; i += 14) a.ell(0x4f7fae, i + 7, y + 12, 7, 9);
  a.rect(0x6fa3cc, a0, y, w, 10);
  a.rect(0xd8eefa, a0, y, w, 4);
}

function truck(a) {
  const { x, y, w } = TRUCK;
  const l = x - w / 2;
  const by = FLOOR - 22;
  a.ell(0x2a3f5c, x, FLOOR + 3, w * 0.56, 7, 0.4);
  // Thùng có khung bạt phẳng, cabin bên trái
  a.rect(0x3b3a58, l + 6, by - 12, w - 14, 14);
  a.poly(0xe8ecf4, [l, by, l, by - 46, l + 16, y + 14, l + 70, y + 14, l + 70, by]);
  a.poly(0xb9bfd6, [l, by, l, by - 18, l + 70, by - 18, l + 70, by]);
  a.poly(0x3a5678, [l + 9, by - 48, l + 21, y + 22, l + 40, y + 22, l + 40, by - 48]);
  a.poly(0x8fd0e4, [l + 14, by - 50, l + 24, y + 25, l + 31, y + 25, l + 22, by - 50]);
  a.rect(0x3a5678, l + 45, y + 22, 19, by - 70 - y);
  a.line(0x8a8fae, 2, [l + 42, y + 20, l + 42, by - 4]);
  a.rect(0xffd84a, l, by - 32, 8, 10);
  a.rect(0x4a4666, l - 5, by - 10, 14, 9);
  a.rect(0x3f8f7c, l + 74, y + 10, w - 74, by - y - 38);
  for (let i = l + 76; i < l + w - 8; i += 22) a.poly(0x5fb592, [i, y + 10, i + 11, y + 10, i + 9, by - 30, i + 2, by - 30]);
  a.rect(0xdfe3ee, l + 72, by - 32, w - 72, 26);
  a.rect(0xb0b6d0, l + 72, by - 14, w - 72, 8);
  for (let i = l + 100; i < l + w; i += 30) a.line(0xb0b6d0, 2, [i, by - 31, i, by - 8]);
  a.rect(0x2f7a6a, l + 4, y + 8, w - 4, 8);
  a.rect(0x74c9a4, l, y, w, 10);
  a.rect(0xd8f4dc, l, y, w, 4);
  for (const d of [38, w - 42]) {
    a.circ(0x2b2944, l + d, FLOOR - 19, 21);
    a.circ(0xb9bfd6, l + d, FLOOR - 19, 11);
    a.circ(0x6c6f8e, l + d, FLOOR - 19, 5);
  }
}

function field(a, rnd, bottom) {
  a.vgrad([[0, G.top], [0.22, G.mid], [1, 0x1f5566]], -SIDE, FLOOR, W + SIDE * 2, bottom - FLOOR);
  // Khoảnh đất trọc quanh chân cột
  a.poly(0x9a7060, [CX - 420, FLOOR, CX + 420, FLOOR, CX + 560, FLOOR + 46, CX + 390, FLOOR + 84, CX + 60, FLOOR + 74, CX - 260, FLOOR + 92, CX - 570, FLOOR + 50]);
  a.poly(0xc99a72, [CX - 420, FLOOR, CX + 420, FLOOR, CX + 500, FLOOR + 32, CX + 300, FLOOR + 54, CX - 60, FLOOR + 44, CX - 330, FLOOR + 60, CX - 500, FLOOR + 34]);
  // Bóng cột đổ về phía người xem
  const sh = (p) => {
    a.path(p);
    a.c.fillStyle = css(0x3a2f5c, 0.24);
    a.c.fill();
  };
  for (const s of [-1, 1]) sh([CX + s * 270 - 12, FLOOR + 4, CX + s * 270 + 12, FLOOR + 4, CX + s * 240 + 215, bottom, CX + s * 240 + 180, bottom]);
  a.line(0x3a2f5c, 8, [CX - 250, FLOOR + 20, CX + 380, FLOOR + 170], 0.22);
  a.line(0x3a2f5c, 8, [CX + 300, FLOOR + 20, CX - 120, FLOOR + 170], 0.22);
  for (let i = 0; i < 150; i++) {
    const y = FLOOR + 12 + rnd() * (bottom - FLOOR - 20);
    const x = -SIDE + rnd() * (W + SIDE * 2);
    if (Math.abs(x - CX) < 480 && y < FLOOR + 78) a.ell(rnd() > 0.5 ? 0xe2b88c : 0x7a5254, x, y, 3 + rnd() * 9, 1.6 + rnd() * 2, 0.8);
    else blades(a, rnd, x, x + 8, y, 1, 13 + (y - FLOOR) * 0.07);
  }
  a.rect(G.hi, -SIDE, FLOOR, CX - 420 + SIDE, 5);
  a.rect(G.hi, CX + 420, FLOOR, CX - 420 + SIDE, 5);
  a.rect(0xf0cc9c, CX - 420, FLOOR, 840, 5);
}

function near(a, w, bottom) {
  const rnd = seeded(38);
  // Bụi cây sau bãi đất, chỗ thân cột để trống cho thoáng
  for (let x = 240; x < W - 240; x += 74) if (Math.abs(x - CX) > 330 && (x < 1420 || x > 1540)) clump(a, x + rnd() * 30, FLOOR + 6, 110, (x > 1500 ? 24 : 40) + rnd() * 30, rnd, 0x2f8a78);
  blades(a, rnd, 240, W - 280, FLOOR + 2, 120, 26);
  for (const s of [-1, 1]) footing(a, bx(FLOOR, s), 24, 0xa79cb8, 0xd8cede);
  backFace(a);
  deck(a, DECKS[2], 0xb08058);
  deck(a, DECKS[1], 0xb98a5c);
  deck(a, DECKS[0], 0xa8784f);
  head(a);
  roofGear(a);
  frontFace(a);
  livingRoom(a);
  garden(a, rnd);
  DECKS.forEach((y) => a.rect(0xffe9b8, CX - half(y) + 8, y, half(y) * 2 - 16, 4));
  pulley(a);
  shed(a);
  truck(a);
  for (const s of [-1, 1]) footing(a, legX(FLOOR, s), 36, 0xc6bccf, 0xf2ecf2);
  field(a, rnd, bottom);
  bank(a, rnd, -1);
  bank(a, rnd, 1);
  clump(a, 90, BANK + 4, 170, 74, rnd, 0x2f8a78);
  deadTree(a, W - 110, BANK + 2);
  blades(a, rnd, 0, BL - 10, BANK + 2, 16, 22);
  blades(a, rnd, BR + 10, W, BANK + 2, 18, 22);
}

const spot = (x, y, w) => ({ x, y, w, draw() {} }); // chỗ đứng đã vẽ sẵn trong cảnh

export const superfly = {
  id: 'superfly',
  name: 'SUPER FLY',
  part: 'PART 4',
  tip: 'Once Toyohiro escapes, the last one to leave the tower turns to steel.',
  w: W,
  pad: { x: SIDE, top: TOP, bottom: 900 },
  sky: SKY,
  farW: 2300, // hai số này chỉ dùng cho trang xem map
  farTop: -150,
  spawns: [780, 1420],
  ground: [[0, BANK], [BL, BANK], [BL, FLOOR], [BR, FLOOR], [BR, BANK], [W, BANK]],
  plats: [
    ...DECKS.map((y) => spot(CX, y, half(y) * 2 - 16)),
    { ...spot(SHED.x, SHED.y, SHED.w), thick: 150 }, // cả cái nhà, cả cái xe: Star Finger không xuyên từ trên xuống được
    { ...spot(TRUCK.x, TRUCK.y, TRUCK.w), thick: 150 },
  ],
  far,
  near,
  gimmick: towerman,
};
