// BOHEMIAN RHAPSODY (phần 6 - Stone Ocean): thị trấn gần Orlando nơi Weather Report gặp chân dung Van Gogh (anime tập 26).
// File này chỉ vẽ cảnh. Ghi chú đối chiếu: design/ghi-chu/bohemian.md
import { css, seeded } from '../art.js';
import { fables } from './fables.js';
import { parade } from './parade.js';

const W = 4800;
const OLD = 1200; // khu phố ngã tư (toạ độ 0 tới 2400 của riêng nó) nằm giữa map, dịch sang phải bấy nhiêu
const FLOOR = 640;
const TOP = -420;
const SIDE = 40;

// Chỗ đứng: đồ vật có thật trong cảnh
const CHOCO = { awn: 465, roof: 270, l: -SIDE, r: 470 };
const DUMP = { x: 545, y: 566, w: 124 };
const ESCAPE = { x: 580, y: 392, w: 196 };
const BOOKS = { l: 690, r: 850, roof: 300 };
const CAR = { x: 1010, y: 562, w: 116 };
const MAST = { x: 1420, y: 412, l: 1190 };
const TV = { l: 1490, r: 2010, led: 452, roof: 258 };
const CAFE = { l: 2010, r: 2440, can: 500, bal: 318 };
// Hai dãy phố hai đầu (tự thêm), toạ độ của cả map
const CINEMA = { l: -SIDE, r: 560, roof: 230, sign: 440, sl: 90, sr: 470 };
const DUMP2 = { x: 645, y: 566, w: 110 };
const RECORDS = { l: 740, r: 1160, roof: 290, awn: 470, al: 760, ar: 1130 };
const BENCH = { l: 3740, r: 3870, y: 590 };
const DINER = { l: 3940, r: 4380, roof: 420 };
const TAXI = { x: 4060, y: 562, w: 116 };
const HOTEL = { l: 4400, r: W + SIDE, roof: 20, bal: 290, can: 480, pl: 4430, pr: 4770 };

const mix = (a, b, t) => {
  const f = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
};
const dim = (c, k) => mix(c, 0x1c2350, k);

// ---------- Cảnh xa: trời xanh gắt, mây cụm, thành phố và cây cọ ----------
const SKY = 0x0b4fc6;

function cloud(a, x, y, w, rnd) {
  const { c } = a;
  const n = Math.max(7, Math.round(w / 20));
  const lump = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const k = Math.sin(Math.PI * (0.08 + 0.84 * t)) * (0.62 + 0.6 * rnd());
    lump.push([x + (t - 0.5) * w * 0.84, y - k * w * 0.13, w * (0.05 + 0.065 * k)]);
  }
  c.save();
  c.beginPath();
  c.rect(x - w, y - w, w * 2, w);
  c.clip();
  for (const [px, py, r] of lump) a.circ(0xa9d2f6, px, py, r);
  for (const [px, py, r] of lump) a.circ(0xffffff, px - r * 0.16, py - r * 0.22, r * 0.86);
  for (const [px, py, r] of lump) a.arc(0xc6e2fa, Math.max(1.4, r * 0.08), px, py + r * 0.1, r * 0.5, 0.2, 2.2);
  c.restore();
  a.poly(0xa9d2f6, [x - w * 0.62, y, x - w * 0.4, y - 4, x + w * 0.42, y - 4, x + w * 0.66, y + 1, x + w * 0.2, y + w * 0.028, x - w * 0.25, y + w * 0.02]);
  a.poly(0xffffff, [x - w * 0.5, y - 1, x - w * 0.36, y - 5, x + w * 0.38, y - 5, x + w * 0.52, y, x, y + w * 0.006]);
}

function palm(a, x, y, h, trunk, leaf, lit) {
  const { c } = a;
  const lean = h * 0.06;
  a.poly(trunk, [x - h * 0.022, y, x + lean - h * 0.012, y - h, x + lean + h * 0.012, y - h, x + h * 0.026, y]);
  const L = h * 0.34;
  for (const [k, col] of [[1, leaf], [0.84, lit]]) {
    c.fillStyle = css(col);
    for (let i = 0; i < 9; i++) {
      const an = -Math.PI * (0.02 + (0.96 * i) / 8);
      const ex = x + lean + Math.cos(an) * L * k;
      const ey = y - h + Math.sin(an) * L * 0.5 * k + L * 0.36 * Math.abs(Math.cos(an));
      const mx = x + lean + Math.cos(an) * L * 0.55;
      const my = y - h + Math.sin(an) * L * 0.72 - (k < 1 ? 2 : 0);
      c.beginPath();
      c.moveTo(x + lean, y - h);
      c.quadraticCurveTo(mx, my - L * 0.09, ex, ey);
      c.quadraticCurveTo(mx, my + L * (k < 1 ? 0.04 : 0.12), x + lean, y - h);
      c.fill();
    }
  }
}

function far(a, w, h) {
  const rnd = seeded(26);
  a.vgrad([[0, 0x063fae], [0.38, 0x0f62d8], [0.62, 0x4a9ff0], [0.76, 0xa8d8fa], [1, 0xc8e6f8]], 0, 0, w, h);
  for (const [x, y, s] of [[250, 210, 330], [760, 120, 250], [1130, 270, 420], [1540, 160, 300], [560, 380, 300], [60, 440, 260], [1430, 420, 280], [900, 450, 220]]) cloud(a, x, y, s, rnd);
  // dãy phố xa mờ xanh
  for (let x = -20; x < w; ) {
    const bw = 44 + rnd() * 80;
    const bh = 40 + rnd() * 90;
    const y = 590 - bh;
    const col = mix([0xd8c8a8, 0xb8a0a0, 0xa8b8b8, 0xc8c0b8][Math.floor(rnd() * 4)], 0x7ab4e8, 0.45);
    a.rect(col, x, y, bw, h - y);
    a.rect(mix(col, 0x3d6cae, 0.3), x + bw * 0.7, y, bw * 0.3, h - y);
    a.rect(mix(col, 0xffffff, 0.35), x - 2, y, bw + 4, 4);
    for (let i = 8; i < bw - 12; i += 15) for (let j = 14; j < bh; j += 20) a.rect(0x4a7cb4, x + i, y + j, 7, 10, 0.75);
    x += bw + (rnd() > 0.7 ? 24 : 0);
  }
  for (let x = 30; x < w; x += 90 + rnd() * 130) palm(a, x, 610, 90 + rnd() * 50, 0x7a8a9a, 0x2e7a70, 0x55a880);
  a.rect(0x3e8f78, 0, 604, w, h - 604);
}

// ---------- Con phố chạy sâu vào giữa cảnh (phối cảnh một điểm tụ) ----------
const VX = 1165;
const VY = 556;
const P = (x, y, z) => [VX + (x - VX) / (1 + z), VY + (y - VY) / (1 + z)];
const quad = (a, col, p, al = 1) => a.poly(col, p.flat(), al);

// Một khối nhà bên lề phố. s = -1: bên trái (mặt hông hướng sang phải), 1: bên phải
function block(a, s, x, z0, z1, top, o) {
  const xo = x + s * 900;
  const f = (u, y) => P(x + (xo - x) * u, y, z0); // mặt trước
  const g = (t, y) => P(x, y, z0 + (z1 - z0) * t); // mặt hông
  quad(a, o.wall, [f(0, top), f(1, top), f(1, FLOOR), f(0, FLOOR)]);
  quad(a, o.side, [g(0, top), g(1, top), g(1, FLOOR), g(0, FLOOR)]);
  // ô cửa: q(u, y) là mặt trước hoặc mặt hông; arch: đầu cửa tròn
  const win = (q, u, y, du, dy, arch, col, lit) => {
    const pts = [];
    if (arch) {
      for (let i = 0; i <= 8; i++) {
        const an = Math.PI * (1 + i / 8);
        pts.push(q(u + (du / 2) * Math.cos(an), y + dy * 0.34 * (1 + Math.sin(an))));
      }
    } else pts.push(q(u - du / 2, y), q(u + du / 2, y));
    pts.push(q(u + du / 2, y + dy), q(u - du / 2, y + dy));
    quad(a, col, pts);
    quad(a, lit, [q(u - du * 0.38, y + dy * 0.52), q(u + du * 0.02, y + dy * 0.36), q(u + du * 0.02, y + dy * 0.6), q(u - du * 0.38, y + dy * 0.8)], 0.55);
    quad(a, o.trim, [q(u - du * 0.62, y + dy), q(u + du * 0.62, y + dy), q(u + du * 0.62, y + dy + 7), q(u - du * 0.62, y + dy + 7)]);
  };
  for (const [y, dy, arch] of o.rows) {
    for (let i = 0; i < 8; i++) win(f, 0.075 + i * 0.12, y, 0.07, dy, arch, o.glass, o.shine);
    for (let i = 0; i < o.cols; i++) win(g, (i + 0.5) / o.cols, y, 0.55 / o.cols, dy, arch, dim(o.glass, 0.25), o.glass);
  }
  for (const [y, t, col] of o.bands) {
    quad(a, col, [f(-0.012, y), f(1, y), f(1, y + t), f(-0.012, y + t)]);
    quad(a, dim(col, 0.28), [g(0, y), g(1, y), g(1, y + t), g(0, y + t)]);
  }
}

// Biển quảng cáo vàng kem trên cột cao: hình nhân vật hoạt hình đã biến mất, chỉ còn khoảng trắng
function billboard(a) {
  const [x, y] = [985, 262];
  a.rect(0x5c6478, x - 5, y, 10, 336);
  a.rect(0x8a94a8, x - 5, y, 4, 336);
  a.rect(0x4c5468, x - 78, y - 66, 156, 90);
  a.rect(0xe8d884, x - 72, y - 60, 144, 78);
  a.rect(0xf6ecb0, x - 72, y - 60, 144, 6);
  a.text('FUN PARK', x + 22, y - 32, 21, 0xc4504c);
  a.text('ORLANDO', x + 22, y - 8, 14, 0x8a6a40);
  a.rect(0x4c5468, x - 84, y + 24, 168, 5);
  a.circ(0xfffdf4, x - 48, y - 34, 12);
  a.poly(0xfffdf4, [x - 59, y - 41, x - 40, y - 58, x - 37, y - 41]); // mũ chóp
  a.poly(0xfffdf4, [x - 40, y - 37, x - 24, y - 33, x - 40, y - 31]); // mũi dài
  a.rrect(0xfffdf4, x - 57, y - 25, 18, 28, 7);
  a.line(0xfffdf4, 5, [x - 55, y - 18, x - 66, y - 30]);
  a.line(0xfffdf4, 5, [x - 41, y - 18, x - 30, y - 10]);
}

function street(a, rnd) {
  const L = BOOKS.r;
  const R = TV.l;
  for (let i = 0; i < 14; i++) a.circ(i % 3 ? 0x2f8a68 : 0x4aa878, VX - 95 + i * 15, VY - 2, 9 + rnd() * 7);
  quad(a, 0xc3c5d4, [P(L - 900, FLOOR, 0), P(R + 900, FLOOR, 0), P(R + 900, FLOOR, 14), P(L - 900, FLOOR, 14)]);
  quad(a, 0xaeb0c4, [P(L, FLOOR, 1.15), P(R, FLOOR, 1.15), P(R, FLOOR, 30), P(L, FLOOR, 30)]);
  for (const [px, z, h] of [[L - 30, 5.4, 900], [R + 30, 5, 940]]) {
    const [x, y] = P(px, FLOOR, z);
    palm(a, x, y, h / (1 + z), 0x8a7468, 0x1f7458, 0x46a466);
  }
  block(a, -1, L - 20, 4, 9, 120, { wall: 0xa9b3ae, side: 0x7e8c98, trim: 0xc8d0cc, glass: 0x4a6c94, shine: 0x9cc4e4, rows: [[190, 80], [330, 80], [470, 80]], cols: 4, bands: [[120, 26, 0xc8d0cc]] });
  block(a, 1, R + 20, 3.8, 9, 40, { wall: 0xc4bca8, side: 0x8c8a98, trim: 0xe0d8c4, glass: 0x4a6c94, shine: 0x9cc4e4, rows: [[110, 80], [250, 80], [390, 80]], cols: 4, bands: [[40, 26, 0xe0d8c4]] });
  // nhà gạch đỏ cửa kính xanh
  block(a, -1, L - 10, 2.1, 3.5, -290, { wall: 0xa85444, side: 0x7c3f48, trim: 0xd8b8a0, glass: 0x2c5c9c, shine: 0x7cb8f0, rows: [[-230, 80], [-105, 80], [20, 80], [150, 80], [280, 80], [420, 80]], cols: 3, bands: [[-290, 26, 0xd8b8a0], [380, 14, 0xd8b8a0]] });
  // nhà xám xanh cửa vòm
  block(a, 1, R + 10, 2, 3.4, 130, { wall: 0x93a59a, side: 0x65787e, trim: 0xb8c8bc, glass: 0x33506c, shine: 0x86a8bc, rows: [[210, 90, 1], [400, 110, 1]], cols: 3, bands: [[130, 26, 0xb8c8bc], [350, 12, 0xb8c8bc]] });
  // toà nhà kem ở góc ngã tư: cửa vòm lớn tầng dưới, cửa vòm nhỏ tầng trên
  block(a, -1, L - 20, 1.15, 1.95, 120, { wall: 0xf0dcae, side: 0xc4a890, trim: 0xfff2d0, glass: 0x2f4a74, shine: 0x88b4dc, rows: [[215, 100, 1], [400, 180, 1]], cols: 4, bands: [[120, 34, 0xb98a5e], [154, 12, 0xfff2d0], [348, 16, 0xfff2d0], [612, 28, 0xb8a088]] });
  block(a, 1, R + 24, 1.1, 1.85, 60, { wall: 0xe8d890, side: 0xb49c80, trim: 0xfff4c8, glass: 0x35507a, shine: 0x90b8dc, rows: [[140, 90], [280, 90], [430, 150]], cols: 3, bands: [[60, 28, 0x9c7a58], [390, 18, 0x3f9470], [612, 28, 0xa89888]] });
  // vỉa hè bên kia, vạch sang đường, vạch giữa
  for (const s of [-1, 1]) {
    const e = s < 0 ? L : R;
    quad(a, 0xb98a94, [P(e, FLOOR, 1.05), P(e + s * 900, FLOOR, 1.05), P(e + s * 900, FLOOR, 1.12), P(e, FLOOR, 1.12)]);
    quad(a, 0x9c7684, [P(e, FLOOR, 1.05), P(e - s * 34, FLOOR, 1.05), P(e - s * 34, FLOOR, 9), P(e, FLOOR, 9)]);
    quad(a, 0xeceaf0, [P(e - s * 34, FLOOR, 1.05), P(e - s * 42, FLOOR, 1.05), P(e - s * 42, FLOOR, 9), P(e - s * 34, FLOOR, 9)]);
  }
  for (let x = L + 40; x < R - 40; x += 62) quad(a, 0xf4f4fa, [P(x, FLOOR, 0.78), P(x + 32, FLOOR, 0.78), P(x + 32, FLOOR, 1), P(x, FLOOR, 1)]);
  for (let z = 1.3; z < 8; z *= 1.32) quad(a, 0xf0d070, [P(VX - 5, FLOOR, z), P(VX + 5, FLOOR, z), P(VX + 5, FLOOR, z * 1.14), P(VX - 5, FLOOR, z * 1.14)]);
  // xe đỗ phía xa
  for (const [x, z, col] of [[L + 90, 2.3, 0xf2f4fa], [R - 90, 3.2, 0x8898b8]]) {
    const [cx, cy] = P(x, FLOOR, z);
    const k = 1.15 / (1 + z);
    a.ell(0x5c5f78, cx, cy, 66 * k, 7 * k, 0.6);
    a.rrect(col, cx - 58 * k, cy - 52 * k, 116 * k, 40 * k, 10 * k);
    a.poly(col, [cx - 46 * k, cy - 48 * k, cx - 36 * k, cy - 88 * k, cx + 36 * k, cy - 88 * k, cx + 46 * k, cy - 48 * k]);
    a.poly(0x35507a, [cx - 38 * k, cy - 52 * k, cx - 31 * k, cy - 82 * k, cx + 31 * k, cy - 82 * k, cx + 38 * k, cy - 52 * k]);
    for (const s of [-1, 1]) {
      a.rect(0x2a2c3c, cx + s * 42 * k - 9 * k, cy - 14 * k, 18 * k, 15 * k);
      a.circ(0xffd890, cx + s * 44 * k, cy - 32 * k, 6 * k);
    }
  }
  billboard(a);
}

// ---------- Mặt tiền các tiệm ----------
// Vết xước ngắn kiểu nét anime trên tường
function grime(a, rnd, x, y, w, h, col, n) {
  for (let i = 0; i < n; i++) {
    const px = x + rnd() * w;
    const py = y + rnd() * h;
    a.line(col, 1.2, [px, py, px + 3 + rnd() * 9, py + (rnd() - 0.5) * 3], 0.35);
  }
}

// Cửa sổ kéo: khung sáng, kính xanh có vệt phản chiếu, bệ dưới
function sash(a, x, y, w, h, frame, glass = 0x36588c) {
  a.rect(dim(frame, 0.35), x - w / 2 - 7, y - 7, w + 14, h + 14);
  a.rect(frame, x - w / 2 - 7, y - 7, w + 10, h + 12);
  a.rect(dim(glass, 0.35), x - w / 2, y, w, h);
  a.rect(glass, x - w / 2, y + 9, w, h - 9);
  a.poly(0x8cc0ea, [x - w * 0.42, y + h * 0.74, x + w * 0.2, y + h * 0.16, x + w * 0.4, y + h * 0.16, x - w * 0.22, y + h * 0.74], 0.5);
  a.rect(frame, x - w / 2, y + h * 0.5 - 2, w, 5);
  a.rect(frame, x - 2, y, 4, h);
  a.rect(mix(frame, 0xffffff, 0.4), x - w / 2 - 12, y + h + 6, w + 24, 7);
  a.rect(dim(frame, 0.4), x - w / 2 - 10, y + h + 13, w + 20, 5);
}

// Gờ mái nhiều nấc, đứng lên được: mép trên ở y
function cornice(a, x0, x1, y, col, teeth) {
  a.rect(mix(col, 0xffffff, 0.45), x0, y, x1 - x0, 5);
  a.rect(col, x0, y + 5, x1 - x0, 13);
  a.rect(dim(col, 0.22), x0 + 6, y + 18, x1 - x0 - 12, 9);
  if (teeth) for (let x = x0 + 16; x < x1 - 14; x += 26) a.rect(dim(col, 0.38), x, y + 27, 13, 9);
  a.rect(dim(col, 0.55), x0 + 6, y + 27, x1 - x0 - 12, 3, 0.8);
}

function awning(a, x0, x1, y, c1, c2) {
  const n = Math.round((x1 - x0) / 32);
  const s = (x1 - x0) / n;
  const top = 10;
  const { c } = a;
  a.rect(0x1c2350, x0 + 6, y + 50, x1 - x0 - 12, 16, 0.35);
  for (let i = 0; i < n; i++) {
    const col = i % 2 ? c2 : c1;
    const u0 = x0 + top + (i * (x1 - x0 - top * 2)) / n;
    const u1 = x0 + top + ((i + 1) * (x1 - x0 - top * 2)) / n;
    a.poly(col, [u0, y, u1, y, x0 + (i + 1) * s, y + 40, x0 + i * s, y + 40]);
    c.fillStyle = css(dim(col, 0.22));
    c.beginPath();
    c.moveTo(x0 + i * s, y + 40);
    c.lineTo(x0 + (i + 1) * s, y + 40);
    c.lineTo(x0 + (i + 1) * s, y + 49);
    c.arc(x0 + (i + 0.5) * s, y + 49, s / 2, 0, Math.PI);
    c.closePath();
    c.fill();
  }
  a.rect(0xffffff, x0 + top, y, x1 - x0 - top * 2, 4, 0.7);
}

function door(a, x, w, top, frame, glass) {
  a.rect(dim(frame, 0.4), x - w / 2 - 8, top - 8, w + 16, FLOOR - top + 8);
  a.rect(frame, x - w / 2 - 4, top - 6, w + 8, FLOOR - top + 6);
  a.rect(glass, x - w / 2 + 9, top + 8, w - 18, FLOOR - top - 44);
  a.poly(0xa8d4f0, [x - w / 2 + 14, FLOOR - 62, x + w / 2 - 22, top + 18, x + w / 2 - 12, top + 18, x - w / 2 + 24, FLOOR - 62], 0.35);
  a.rect(dim(frame, 0.2), x - w / 2 + 9, FLOOR - 28, w - 18, 18);
  a.circ(0xf0c860, x + w / 2 - 12, (top + FLOOR) / 2 + 12, 4);
}

// Tiệm sô cô la: tường trong lát gạch hồng tím, tủ gỗ, tranh treo
function chocoShop(a, rnd) {
  const { l, r, roof, awn } = CHOCO;
  a.rect(0xe9c9a4, l, roof, r - l, FLOOR - roof);
  a.rect(0xc9a08c, r - 26, roof, 26, FLOOR - roof);
  for (let y = roof + 40; y < FLOOR; y += 34) a.rect(0xf6e2c4, r - 26, y, 26, 26);
  grime(a, rnd, l, roof + 30, r - l, 150, 0x8a5c50, 26);
  for (const x of [70, 235, 390]) sash(a, x, 318, 58, 80, 0xfaf0dc);
  // tủ kính
  a.rect(0x5c2c3c, 16, 512, 292, 106);
  a.c.save();
  a.c.beginPath();
  a.c.rect(24, 518, 276, 92);
  a.c.clip();
  a.rect(0xb070a8, 24, 518, 276, 92);
  for (let x = 24; x < 300; x += 17) a.rect(0xd49ccc, x, 518, 1.6, 92);
  for (let y = 520; y < 610; y += 17) a.rect(0xd49ccc, 24, y, 276, 1.6);
  a.rect(0x5a3428, 40, 520, 70, 90); // tủ gỗ trong tiệm
  a.rect(0x7c4c38, 40, 520, 70, 6);
  for (const x of [45, 77]) for (const y of [530, 558]) a.rect(0x9cc0c8, x, y, 28, 23, 0.55);
  a.rect(0xd8c070, 232, 524, 44, 34); // tranh treo
  a.rect(0x6c9c50, 236, 528, 36, 26);
  a.poly(0x8a5c38, [236, 554, 252, 536, 272, 554]);
  a.rect(0x8a5038, 24, 588, 276, 24); // quầy bày sô cô la
  a.rect(0xb87450, 24, 586, 276, 5);
  for (let i = 0; i < 13; i++) {
    const x = 34 + i * 21;
    if (i % 3 === 1) {
      a.rrect(0xd8445c, x - 2, 568, 20, 18, 5);
      a.rect(0xffe0a0, x + 6, 568, 4, 18);
    } else {
      for (const [dx, dy] of [[0, 0], [9, 0], [4.5, -8]]) {
        a.circ(0x4a2418, x + 3 + dx, 581 + dy, 5);
        a.circ(0x8a5038, x + 1.5 + dx, 579 + dy, 1.8);
      }
    }
  }
  a.poly(0xffffff, [130, 610, 190, 518, 214, 518, 154, 610], 0.18);
  a.c.restore();
  a.rect(0xf0d8c0, 10, 612, 304, 8);
  a.rect(0x8a5c58, 10, 620, 304, 20);
  door(a, 376, 82, 526, 0x7c3c50, 0x3c4a74);
  a.rrect(0xffffff, 356, 552, 38, 17, 3);
  a.text('OPEN', 375, 561, 13, 0xc03848);
  a.rect(0x5c2838, 62, awn - 38, 346, 34);
  a.rect(0x7c3c50, 62, awn - 38, 346, 5);
  a.text('CHOCOLATE', 235, awn - 19, 25, 0xffe2b0);
  awning(a, 6, 464, awn, 0xf08098, 0xfff2ea);
  cornice(a, l, r + 6, roof, 0xd8a47c, true);
}

// Ngõ nơi Dê mẹ hiện ra: thùng rác, thang thoát hiểm, đồng hồ quả lắc
function alley(a, rnd) {
  const { c } = a;
  const x0 = CHOCO.r;
  const x1 = BOOKS.l;
  a.rect(0x54486c, x0, 330, x1 - x0, FLOOR - 330);
  for (let y = 336, k = 0; y < FLOOR; y += 13, k++) {
    for (let x = x0 - (k % 2) * 15; x < x1; x += 30) {
      const u = Math.max(x0, x);
      if (rnd() > 0.6) a.rect(rnd() > 0.5 ? 0x64587e : 0x483e60, u + 1, y + 1, Math.min(x1, x + 28) - u, 11);
    }
  }
  const g = c.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, css(0x141838, 0.72));
  g.addColorStop(0.45, css(0x141838, 0.15));
  g.addColorStop(1, css(0x141838, 0.5));
  c.fillStyle = g;
  c.fillRect(x0, 330, x1 - x0, FLOOR - 330);
  a.rect(0x7c7090, x0, 326, x1 - x0, 7);
  // đồng hồ quả lắc
  const cx = 652;
  a.rect(0x4c2a24, cx - 21, 516, 42, 124);
  a.rect(0x7c4834, cx - 21, 516, 36, 120);
  a.poly(0x8e563c, [cx - 25, 518, cx - 25, 508, cx, 490, cx + 25, 508, cx + 25, 518]);
  a.circ(0xd8a850, cx, 535, 16);
  a.circ(0xfff6dc, cx, 535, 13);
  a.line(0x33222c, 2.4, [cx, 527, cx, 535, cx + 7, 539]);
  a.rect(0x2c1c2c, cx - 12, 558, 24, 58);
  a.line(0xd8a850, 2.4, [cx, 558, cx + 4, 594]);
  a.circ(0xf0c860, cx + 4, 597, 7);
  a.rect(0x4c2a24, cx - 25, 628, 50, 12);
  // thang thoát hiểm: chiếu nghỉ đứng lên được
  const { x, y, w } = ESCAPE;
  const I = 0x2c3450;
  const J = 0x67749c;
  for (const dx of [-60, -26]) a.rect(I, x + dx, y + 8, 5, 128);
  for (let k = y + 26; k < y + 134; k += 17) a.rect(J, x - 60, k, 39, 4);
  for (const s of [-1, 1]) a.line(I, 5, [x + s * (w / 2 - 12), y + 8, x + s * (w / 2 - 2), y + 46]);
  a.rect(I, x - w / 2, y + 5, w, 9);
  a.rect(0x9aa8cc, x - w / 2, y, w, 5);
  for (let k = x - w / 2 + 3; k < x + w / 2; k += 17) a.rect(J, k, y - 46, 3, 46);
  a.rect(J, x - w / 2, y - 48, w, 5);
  dumpster(a, DUMP);
}

function dumpster(a, d) {
  const q = d.x - d.w / 2;
  a.ell(0x141838, d.x, FLOOR, d.w * 0.56, 7, 0.5);
  a.poly(0x2c6a5c, [q + 3, d.y + 10, q + d.w - 3, d.y + 10, q + d.w - 9, FLOOR - 8, q + 9, FLOOR - 8]);
  a.poly(0x3f8c74, [q + 3, d.y + 10, q + d.w * 0.72, d.y + 10, q + d.w * 0.7, FLOOR - 8, q + 9, FLOOR - 8]);
  for (const t of [0.24, 0.5, 0.76]) a.rect(0x24584e, q + d.w * t, d.y + 18, 5, 46);
  a.rect(0x1e3a48, q - 3, d.y, d.w + 6, 12);
  a.rect(0x5c8c98, q - 3, d.y, d.w + 6, 4);
  for (const s of [-1, 1]) a.circ(0x22243c, d.x + s * 44, FLOOR - 5, 6);
}

// Tiệm sách: bìa sách nào cũng mất hình nhân vật, chỉ còn khoảng trắng
function bookShop(a, rnd) {
  const { l, r, roof } = BOOKS;
  a.rect(0xa04c40, l, roof, r - l, FLOOR - roof);
  for (let y = roof + 30, k = 0; y < 470; y += 11, k++) {
    for (let x = l - (k % 2) * 12; x < r; x += 24) {
      const u = Math.max(l, x);
      if (rnd() > 0.45) a.rect(rnd() > 0.5 ? 0xb86050 : 0x8a3e3c, u + 1, y + 1, Math.min(r, x + 22) - u, 9);
    }
  }
  a.rect(0x141838, r - 18, roof, 18, FLOOR - roof, 0.22);
  for (const x of [733, 807]) {
    sash(a, x, 352, 42, 76, 0xf0e0c4);
    a.rect(0xe8d0b0, x - 30, 338, 60, 8);
  }
  a.rect(0x1f6c6c, l + 4, 462, r - l - 8, 34);
  a.rect(0x3c9890, l + 4, 462, r - l - 8, 5);
  a.text('BOOKS', (l + r) / 2, 481, 24, 0xfff0c0);
  a.rect(0x28505c, l + 4, 496, r - l - 8, 144);
  a.rect(0x2c3454, l + 12, 504, 84, 106);
  const col = [0xd8b040, 0xc84c50, 0x4c80c0, 0x58a068, 0xb070a8, 0xe08848];
  for (let j = 0; j < 3; j++) {
    a.rect(0x8a5c40, l + 12, 536 + j * 34, 84, 5);
    for (let i = 0; i < 4; i++) {
      const x = l + 15 + i * 20;
      const y = 509 + j * 34;
      a.rect(col[(i * 2 + j * 3) % 6], x, y, 17, 27);
      a.rect(0xffffff, x + 2, y + 3, 13, 3, 0.8);
      if ((i + j) % 2) {
        a.circ(0xfffdf4, x + 8.5, y + 13, 3.4);
        a.rrect(0xfffdf4, x + 5, y + 16, 7, 9, 2);
      } else a.ell(0xfffdf4, x + 8.5, y + 17, 5, 7);
    }
  }
  a.rect(0x3c7880, l + 10, 610, 88, 6);
  door(a, 818, 50, 516, 0x2c7474, 0x2c3c64);
  cornice(a, l - 6, r + 8, roof, 0xc8a080, true);
}

// Xe cảnh sát tuần tra (Anasui bám sau xe này), nhìn ngang, đầu xe quay sang phải
function policeCar(a, x) {
  const y = FLOOR;
  a.ell(0x2c2f4c, x, y + 1, 152, 9, 0.5);
  a.poly(0xf4f6fc, [x - 140, y - 20, x - 142, y - 44, x - 132, y - 52, x - 82, y - 55, x + 76, y - 53, x + 130, y - 45, x + 141, y - 36, x + 142, y - 18]);
  a.poly(0x232844, [x - 142, y - 42, x - 72, y - 42, x - 72, y - 16, x - 140, y - 16]);
  a.poly(0x232844, [x + 62, y - 40, x + 141, y - 34, x + 142, y - 16, x + 62, y - 16]);
  a.rect(0xb4bcd4, x - 72, y - 24, 134, 10);
  a.rect(0x2b56b8, x - 72, y - 36, 134, 5);
  a.rect(0x3c4260, x - 140, y - 18, 282, 6);
  // buồng xe
  a.poly(0xf4f6fc, [x - 84, y - 53, x - 60, y - 78, x + 48, y - 78, x + 82, y - 52]);
  a.poly(0x2c4470, [x - 72, y - 54, x - 54, y - 74, x - 8, y - 74, x - 8, y - 54]);
  a.poly(0x2c4470, [x - 1, y - 54, x - 1, y - 74, x + 43, y - 74, x + 68, y - 54]);
  a.poly(0x88bce8, [x - 58, y - 56, x - 42, y - 74, x - 30, y - 74, x - 46, y - 56], 0.6);
  a.poly(0x88bce8, [x + 14, y - 56, x + 28, y - 74, x + 38, y - 74, x + 24, y - 56], 0.6);
  a.rect(0x9aa4c4, x - 5, y - 52, 2, 34);
  a.text('POLICE', x - 34, y - 45, 13, 0x22408c);
  a.circ(0xe8bc48, x + 28, y - 44, 6);
  // giàn đèn nóc
  a.rrect(0x2c3454, x - 30, y - 82, 58, 6, 2);
  a.rrect(0xe84050, x - 28, y - 88, 25, 8, 3);
  a.rrect(0x3c78f0, x + 1, y - 88, 25, 8, 3);
  a.rect(0xffffff, x - 24, y - 87, 9, 3, 0.7);
  a.rect(0xffffff, x + 5, y - 87, 9, 3, 0.7);
  a.rrect(0xffe890, x + 128, y - 40, 13, 9, 3);
  a.rrect(0xe84050, x - 142, y - 42, 7, 11, 2);
  for (const s of [-92, 92]) {
    a.circ(0x1c1f34, x + s, y - 19, 24);
    a.circ(0x2e3350, x + s, y - 19, 19);
    a.circ(0xc4ccde, x + s, y - 19, 11);
    a.circ(0x7c88a8, x + s, y - 19, 5);
  }
}

// Cột đèn giao thông, cần ngang đứng lên được
function signal(a) {
  const { x, y, l } = MAST;
  a.poly(0x5c6a86, [x - 19, FLOOR, x - 12, FLOOR - 62, x + 12, FLOOR - 62, x + 19, FLOOR]);
  a.poly(0x8c9cb8, [x - 19, FLOOR, x - 12, FLOOR - 62, x - 2, FLOOR - 62, x - 5, FLOOR]);
  a.rect(0x3c4862, x - 14, FLOOR - 66, 28, 6);
  a.rect(0x6c7c98, x - 7, y - 58, 14, FLOOR - 62 - y + 58);
  a.rect(0xa4b4cc, x - 7, y - 58, 5, FLOOR - 62 - y + 58);
  a.circ(0xa4b4cc, x, y - 58, 9);
  a.line(0x6c7c98, 4, [x, y - 50, l + 90, y + 2]);
  a.rect(0x54627e, l, y + 6, x - l, 5);
  a.rect(0xb4c4da, l, y, x - l, 6);
  for (const bx of [1226, 1322]) {
    a.rect(0x3c4862, bx - 4, y + 10, 5, 8);
    const by = y + 17;
    a.rrect(0x20243c, bx - 15, by, 30, 74, 5);
    a.rrect(0x363c5c, bx - 15, by, 24, 74, 5);
    [0xf04848, 0xf4c040, 0x38d080].forEach((c, i) => {
      const on = i === 2;
      a.circ(on ? c : dim(c, 0.68), bx - 2, by + 14 + i * 23, 8.5);
      if (on) a.glow(c, bx - 2, by + 14 + i * 23, 24, 0.4);
      a.arc(0x14172c, 3, bx - 2, by + 14 + i * 23, 9.5, Math.PI, 0);
    });
  }
  // biển người đi bộ: hình người đã rời khỏi biển (như biển nhà vệ sinh ở tập 25)
  a.rrect(0x20243c, x - 40, FLOOR - 148, 30, 34, 4);
  a.rrect(0xf4c040, x - 37, FLOOR - 145, 24, 28, 3);
}

function crt(a, x, y, w, h, on) {
  a.rrect(0x4a4258, x, y, w, h, 4);
  a.rrect(0x6e6480, x, y, w - 3, h - 3, 4);
  a.rrect(on ?? 0x2c3a50, x + 4, y + 4, w * 0.7, h - 10, 5);
  a.poly(0xffffff, [x + 8, y + h - 10, x + w * 0.36, y + 6, x + w * 0.5, y + 6, x + 16, y + h - 10], on ? 0.35 : 0.14);
  for (let i = 0; i < 3; i++) a.circ(0xd8c890, x + w * 0.86, y + 9 + i * 8, 2.2);
}

// Tiệm bán TV: tường vàng kem, trụ đá góc xếp khối, gờ xanh lá, cửa kính tối
function tvShop(a, rnd) {
  const { l, r, led, roof } = TV;
  a.rect(0xecc890, l, roof, r - l, FLOOR - roof);
  grime(a, rnd, l + 40, roof + 40, r - l - 80, 150, 0x8a5c44, 34);
  for (const [x, s] of [[l, 1], [r - 34, -1]]) {
    a.rect(0xa8a4b0, x, roof, 34, FLOOR - roof);
    for (let y = roof + 30, k = 0; y < FLOOR - 6; y += 27, k++) {
      const w = k % 2 ? 34 : 27;
      a.rect(0xf2efe6, s > 0 ? x : x + 34 - w, y, w - 3, 23);
      a.rect(0xd0ccd0, s > 0 ? x : x + 34 - w, y + 19, w - 3, 4);
    }
  }
  for (const x of [1590, 1690, 1810, 1910]) sash(a, x, 306, 58, 96, 0xf6efdc);
  // gờ xanh lá, đứng lên được
  a.rect(0x1d5c48, l - 8, led + 24, r - l + 16, 12);
  a.rect(0x3fae7e, l - 12, led + 5, r - l + 24, 20);
  a.rect(0x8ae0b4, l - 12, led, r - l + 24, 5);
  // tủ kính tối bày TV cũ
  const x0 = 1544;
  const x1 = 1850;
  a.rect(0xb88c60, x0 - 12, 494, x1 - x0 + 24, 122);
  a.rect(0x1e2038, x0, 502, x1 - x0, 106);
  a.rect(0x2b2f4e, x0, 502, x1 - x0, 14);
  a.rect(0x4c4460, x0, 556, x1 - x0, 5);
  a.rect(0x5c5474, x0, 602, x1 - x0, 6);
  crt(a, 1554, 517, 56, 39, 0x58a8d8);
  crt(a, 1618, 512, 64, 44);
  crt(a, 1690, 520, 50, 36, 0x68c890);
  crt(a, 1560, 563, 54, 39);
  crt(a, 1622, 567, 48, 35, 0xd87868);
  crt(a, 1678, 562, 58, 40);
  crt(a, 1744, 566, 50, 36, 0x58a8d8);
  crt(a, 1802, 562, 40, 40);
  a.poly(0xbcd8f0, [x0 + 90, 608, x0 + 170, 502, x0 + 206, 502, x0 + 126, 608], 0.12);
  a.rect(0xf0d4a4, x0 - 16, 612, x1 - x0 + 32, 8);
  a.rrect(0xffffff, 1770, 514, 66, 30, 2);
  a.text('SALE!!', 1803, 530, 21, 0xd83848);
  door(a, 1920, 84, 508, 0x2f7c64, 0x283050);
  a.rect(0xc09468, l + 34, 622, x1 - l - 20, 18);
  cornice(a, l - 10, r + 6, roof, 0xc89a68, false);
}

// Tiệm nâu biển xanh cổ vịt chữ dọc TELEVISION, có hiên và ban công
function cafe(a, rnd) {
  const { l, r, can, bal } = CAFE;
  const top = 60;
  a.rect(0xa66a54, l, top, r - l, FLOOR - top);
  for (let y = top + 34; y < 480; y += 26) a.rect(0x844f46, l, y, r - l, 2, 0.6);
  grime(a, rnd, l, top, r - l, 420, 0x5c3038, 40);
  cornice(a, l - 6, r, top, 0xd0a878, true);
  for (const x of [2110, 2215, 2320]) sash(a, x, 118, 54, 88, 0xf0dcc0);
  // cửa ra ban công
  for (const x of [2160, 2290]) {
    a.rect(0xf0dcc0, x - 38, 232, 76, bal - 232);
    a.rect(0x2f5080, x - 31, 239, 29, bal - 239);
    a.rect(0x2f5080, x + 2, 239, 29, bal - 239);
    a.poly(0x8cc0ea, [x - 28, bal - 18, x - 10, 246, x - 4, 246, x - 22, bal - 18], 0.5);
  }
  a.rect(0x5c3a3c, 2076, bal + 6, 300, 15);
  a.rect(0xf2dcb8, 2070, bal, 312, 7);
  for (let x = 2086; x < 2376; x += 56) a.poly(0x5c3a3c, [x, bal + 20, x + 14, bal + 20, x, bal + 40]);
  for (let x = 2073; x < 2380; x += 19) a.rect(0x34405c, x, bal - 44, 3, 44);
  a.rect(0x54648a, 2068, bal - 47, 316, 5);
  // biển dọc xanh cổ vịt
  a.rect(0x124c50, 2022, 214, 38, 240);
  a.rect(0x1f7c78, 2022, 214, 33, 236);
  'TELEVISION'.split('').forEach((ch, i) => a.text(ch, 2038, 230 + i * 22.6, 19, 0xf4e8b0));
  for (const x of [2130, 2225, 2320]) sash(a, x, 376, 50, 66, 0xf0dcc0);
  // hiên phẳng
  a.line(0x34405c, 3, [2090, can, 2076, can - 50]);
  a.line(0x34405c, 3, [2366, can, 2380, can - 50]);
  a.rect(0x0f3e44, 2062, can + 20, 330, 11);
  a.rect(0x1f7c78, 2056, can + 5, 340, 16);
  a.rect(0x7cd4c4, 2056, can, 340, 5);
  a.text('REPAIR     RADIO     VIDEO', 2226, can + 13, 14, 0xfff0c0);
  a.rect(0x3c2c3c, 2076, 540, 190, 76);
  a.rect(0x2c3a5c, 2083, 547, 176, 62);
  crt(a, 2094, 566, 56, 42, 0x4c88b0);
  a.rrect(0x8a5038, 2188, 580, 56, 28, 4); // máy thu thanh
  a.circ(0xd8b080, 2204, 594, 9);
  a.rect(0xe8d090, 2220, 586, 18, 5);
  a.poly(0x8cc0ea, [2110, 609, 2156, 547, 2182, 547, 2136, 609], 0.22);
  door(a, 2326, 74, 544, 0x5c3440, 0x283050);
}

// Vòi cứu hoả, thùng thư
function props(a) {
  let x = 1462;
  a.ell(0x2c2f4c, x + 2, FLOOR + 1, 22, 5, 0.4);
  a.rect(0xb83840, x - 11, FLOOR - 42, 22, 42);
  a.rect(0xe85858, x - 11, FLOOR - 42, 12, 42);
  a.rrect(0xe85858, x - 15, FLOOR - 48, 30, 8, 3);
  a.ell(0xe85858, x, FLOOR - 49, 11, 8);
  for (const s of [-1, 1]) a.rrect(0xf0c060, x + s * 14 - 5, FLOOR - 32, 10, 11, 3);
  a.rrect(0xb83840, x - 15, FLOOR - 7, 30, 7, 2);
  x = 2044;
  a.ell(0x2c2f4c, x, FLOOR + 1, 30, 5, 0.4);
  a.rect(0x1e3c80, x - 20, FLOOR - 10, 6, 10);
  a.rect(0x1e3c80, x + 14, FLOOR - 10, 6, 10);
  a.rrect(0x22489c, x - 23, FLOOR - 72, 46, 64, [22, 22, 3, 3]);
  a.rrect(0x3c70d0, x - 23, FLOOR - 72, 36, 64, [22, 14, 3, 3]);
  a.rect(0x16306c, x - 15, FLOOR - 54, 28, 5);
  a.text('MAIL', x - 2, FLOOR - 32, 14, 0xffffff);
}

// Vỉa hè gạch hồng nâu, bó vỉa, mặt đường
function pavement(a, rnd, bottom) {
  const curb = 736;
  a.vgrad([[0, 0xc08c98], [1, 0xa87484]], -SIDE, FLOOR, W + SIDE * 2, curb - FLOOR);
  const rows = [FLOOR, 656, 678, 704, curb];
  const mid = (x) => Math.max(1165, Math.min(W - 1165, x));
  const at = (x, y) => mid(x) + (x - mid(x)) * (1 + (y - FLOOR) / 260); // đường gạch xoè ra về phía người xem
  for (let j = 0; j < 4; j++) {
    for (let i = -2; i < 90; i++) {
      const x = i * 56 - 60;
      if (rnd() > 0.72) a.poly(rnd() > 0.5 ? 0xcf9ea8 : 0x9c6a7c, [at(x, rows[j]), rows[j], at(x + 56, rows[j]), rows[j], at(x + 56, rows[j + 1]), rows[j + 1], at(x, rows[j + 1]), rows[j + 1]], 0.5);
    }
  }
  for (const y of rows.slice(1, 4)) a.rect(0x7c4c62, -SIDE, y, W + SIDE * 2, 2, 0.75);
  for (let i = -2; i < 90; i++) a.line(0x7c4c62, 1.8, [at(i * 56 - 60, FLOOR), FLOOR, at(i * 56 - 60, curb), curb], 0.7);
  a.rect(0xf0d0d0, -SIDE, FLOOR, W + SIDE * 2, 5);
  a.rect(0xf2f0f4, -SIDE, curb, W + SIDE * 2, 12);
  a.rect(0xb0aec0, -SIDE, curb + 12, W + SIDE * 2, 15);
  for (let x = 20; x < W; x += 190) a.rect(0x8a889e, x, curb, 2, 27);
  a.vgrad([[0, 0x8c8fa8], [0.12, 0xa6a9be], [1, 0x8a8da6]], -SIDE, curb + 27, W + SIDE * 2, bottom - curb - 27);
  for (let i = 0; i < 540; i++) a.rect(rnd() > 0.5 ? 0xc4c6d6 : 0x74778e, -SIDE + rnd() * (W + SIDE * 2), curb + 34 + rnd() * 120, 3 + rnd() * 10, 1.6, 0.6);
  for (let x = 40; x < W; x += 260) a.poly(0xf4f0d0, [x, 846, x + 130, 846, x + 124, 858, x - 8, 858]);
  // nắp cống sắt, chỗ khẩu súng rơi
  const g = OLD + 1240;
  a.poly(0x5c5468, [g - 62, 668, g + 62, 668, g + 72, 700, g - 72, 700]);
  a.poly(0xd4d4e0, [g - 58, 670, g + 58, 670, g + 67, 698, g - 67, 698]);
  for (let i = -5; i <= 5; i++) a.poly(0x1c1c30, [g + i * 10.6 - 3, 673, g + i * 10.6 + 3, 673, g + i * 11.8 + 3.4, 695, g + i * 11.8 - 3.4, 695]);
  for (let i = 0; i < 95; i++) {
    const x = rnd() * W;
    const y = 650 + rnd() * 80;
    a.line(0x6c3e54, 1.4, [x, y, x + 6 + rnd() * 12, y + (rnd() - 0.5) * 6], 0.5);
  }
}

// ---------- Hai dãy phố hai đầu (tự thêm, cùng kiểu nhà với khu ngã tư) ----------
// Rạp phim: áp phích nào cũng mất hình nhân vật, chỉ còn khoảng trắng
function cinema(a, rnd) {
  const { l, r, roof, sign, sl, sr } = CINEMA;
  a.rect(0xe6b8a0, l, roof, r - l, FLOOR - roof);
  a.rect(0xb8807c, r - 24, roof, 24, FLOOR - roof);
  grime(a, rnd, l, roof + 30, r - l, 170, 0x8a5050, 34);
  for (const x of [16, 52, 508]) { // gân tường kiểu rạp cũ
    a.rect(0xf6d8c0, x, roof + 28, 13, FLOOR - roof - 28);
    a.rect(0xb8807c, x + 13, roof + 28, 5, FLOOR - roof - 28);
  }
  a.rect(0x3c1c40, 98, roof + 48, 364, 104);
  a.rect(0x8c2c50, 98, roof + 48, 358, 98);
  a.rect(0xc84c68, 98, roof + 48, 358, 6);
  a.text('CINEMA', 279, roof + 101, 78, 0x4c1430);
  a.text('CINEMA', 276, roof + 97, 78, 0xffe6a8);
  // sảnh lõm vào dưới mái đèn
  a.rect(0x5c3048, 138, 504, 284, FLOOR - 504);
  a.rect(0x7c4458, 138, 504, 284, 10);
  for (const x of [230, 330]) door(a, x, 84, 524, 0xb8883c, 0x3a2c58);
  for (const x of [sl, sr]) { // khung áp phích
    a.rect(0x3c1c40, x - 38, 512, 80, 112);
    a.rect(0xe0b050, x - 40, 510, 78, 110);
    a.rect(x === sl ? 0x3c78c0 : 0x58a088, x - 32, 518, 62, 94);
    a.rect(0xf4e8c0, x - 32, 590, 62, 22);
    a.rect(0x8a5058, x - 24, 597, 46, 4);
    a.rect(0x8a5058, x - 16, 604, 30, 3);
    if (x === sl) {
      a.circ(0xfffdf4, x - 2, 540, 10);
      a.poly(0xfffdf4, [x - 24, 590, x - 14, 552, x + 10, 552, x + 22, 590]);
    } else {
      a.ell(0xfffdf4, x, 566, 18, 23);
      for (const s of [-1, 1]) a.ell(0xfffdf4, x + s * 9, 538, 5, 14);
    }
  }
  // mái đèn, đứng lên được
  a.rect(0x1c2350, sl + 8, sign + 58, sr - sl - 16, 16, 0.35);
  a.rect(0x7c2444, sl, sign, sr - sl, 58);
  a.rect(0xfff6e0, sl + 14, sign + 13, sr - sl - 28, 33);
  a.text('NOW SHOWING', 280, sign + 30, 27, 0xb82c44);
  for (let x = sl + 8; x <= sr - 6; x += 14.8) for (const y of [sign + 9, sign + 52]) a.circ(0xffe27a, x, y, 3);
  a.rect(0xf8a0a8, sl, sign, sr - sl, 5);
  cornice(a, l, r + 6, roof, 0xc88c78, true);
}

function sideAlley(a, rnd) {
  const [x0, x1] = [CINEMA.r, RECORDS.l];
  a.rect(0x4c5478, x0, 340, x1 - x0, FLOOR - 340);
  for (let y = 346, k = 0; y < FLOOR; y += 13, k++) for (let x = x0 - (k % 2) * 15; x < x1; x += 30) {
    const u = Math.max(x0, x);
    if (rnd() > 0.6) a.rect(rnd() > 0.5 ? 0x5c6488 : 0x414868, u + 1, y + 1, Math.min(x1, x + 28) - u, 11);
  }
  a.vgrad([[0, 0x141838, 0.1], [1, 0x141838, 0.5]], x0, 340, x1 - x0, FLOOR - 340);
  a.rect(0x141838, x0, 340, 34, FLOOR - 340, 0.45);
  a.rect(0x8088a8, x0, 336, x1 - x0, 7);
  a.rect(0x343c5c, 706, 352, 10, FLOOR - 352); // ống nước
  a.rect(0x67749c, 706, 352, 4, FLOOR - 352);
  for (const y of [400, 500, 600]) a.rect(0x343c5c, 702, y, 18, 6);
  sash(a, 645, 404, 46, 66, 0xb8b0c8);
  dumpster(a, DUMP2);
}

function recordShop(a, rnd) {
  const { l, r, roof, awn, al, ar } = RECORDS;
  a.rect(0x7fb0a8, l, roof, r - l, FLOOR - roof);
  a.rect(0x5a8890, r - 22, roof, 22, FLOOR - roof);
  for (let y = roof + 42; y < 430; y += 15) a.rect(0x5f938f, l, y, r - l, 2, 0.6); // ván ốp ngang
  grime(a, rnd, l, roof + 30, r - l, 130, 0x2c5c64, 24);
  for (const x of [830, 945, 1060]) sash(a, x, 328, 54, 72, 0xf4f0dc);
  a.rect(0x23284c, 800, 428, 290, 38);
  a.rect(0x3c4478, 800, 428, 290, 5);
  a.text('RECORDS', 945, 449, 29, 0xffd860);
  // tủ kính: đĩa than và bìa đĩa không còn hình ai
  a.rect(0x2c3050, 782, 510, 206, 110);
  a.rect(0xe07858, 790, 518, 190, 94);
  for (let x = 790; x < 980; x += 38) a.rect(0xf09870, x, 518, 19, 94);
  for (const [x, col] of [[840, 0xf4c040], [930, 0xd84860]]) {
    a.circ(0x14162c, x, 565, 36);
    for (const q of [30, 24, 18]) a.arc(0x3c4064, 1.6, x, 565, q, 0, Math.PI * 2);
    a.poly(0xffffff, [x, 565, x + 14, 532, x + 25, 539], 0.35);
    a.circ(col, x, 565, 11);
    a.circ(0x14162c, x, 565, 2.5);
  }
  a.rect(0x3c78c0, 870, 578, 32, 32);
  a.circ(0xfffdf4, 886, 590, 6);
  a.rrect(0xfffdf4, 879, 597, 14, 13, 3);
  a.poly(0xffffff, [800, 612, 850, 518, 872, 518, 822, 612], 0.16);
  a.rect(0xd8e4d0, 778, 612, 214, 8);
  door(a, 1060, 78, 530, 0x23284c, 0x35507a);
  awning(a, al, ar, awn, 0x3f6cc0, 0xf6f4ea);
  cornice(a, l - 6, r + 2, roof, 0xc8d0b8, false);
}

// Khoảng trống cuối tiệm nâu: thảm cỏ, hàng rào cây, hai cây cọ, ghế
function lawn(a, rnd) {
  const [l, r] = [CAFE.r + OLD, DINER.l];
  a.rect(0xd8c4b0, l, 476, r - l, 90); // nhà phía sau, mờ xa
  a.rect(0xb8a4a8, l, 476, r - l, 8);
  for (let x = l + 24; x < r - 20; x += 46) {
    a.rect(0x5c80b0, x, 500, 24, 34);
    a.rect(0xf0e4d4, x - 3, 535, 30, 4);
  }
  a.rect(0x4c9c60, l, 566, r - l, FLOOR - 566);
  a.rect(0x6cb870, l, 590, r - l, 14);
  for (let i = 0; i < 30; i++) a.circ(i % 3 ? 0x24705c : 0x368a64, l + (i * (r - l)) / 29, 562 + rnd() * 8, 15 + rnd() * 9);
  for (let i = 0; i < 26; i++) a.circ(0x5cb478, l + 6 + (i * (r - l - 12)) / 25, 554 + rnd() * 10, 4 + rnd() * 5);
  for (let i = 0; i < 60; i++) {
    const x = l + rnd() * (r - l);
    const y = 604 + rnd() * 32;
    a.line(0x8ad088, 1.8, [x, y, x + 2, y - 6], 0.8);
  }
  a.rect(0xd0c8d0, l, FLOOR - 8, r - l, 8);
  for (const [x, h] of [[3715, 330], [3885, 270]]) {
    a.ell(0x24604c, x, 632, 30, 6, 0.6);
    palm(a, x, 632, h, 0x9a7c68, 0x1f7458, 0x46a466);
    for (let k = 1; k < 9; k++) a.line(0x6c5450, 2, [x - 7 + k * 0.4, 632 - (k * h) / 11, x + 7, 630 - (k * h) / 11], 0.6);
  }
  const b = BENCH;
  a.ell(0x24304c, (b.l + b.r) / 2, FLOOR, 74, 5, 0.4);
  for (const x of [b.l + 14, b.r - 20]) {
    a.rect(0x2c3450, x, b.y - 34, 6, 84);
    a.rect(0x67749c, x, b.y - 34, 2, 84);
  }
  for (const y of [b.y - 36, b.y - 21]) {
    a.rect(0x7c4834, b.l, y, b.r - b.l, 11);
    a.rect(0xb87850, b.l, y, b.r - b.l, 4);
  }
  a.rect(0x7c4834, b.l - 4, b.y, b.r - b.l + 8, 12);
  a.rect(0xd89868, b.l - 4, b.y, b.r - b.l + 8, 5);
}

// Quán ăn vỏ thép: dải đỏ, kính dài, biển đèn trên nóc
function diner(a) {
  const { l, r, roof } = DINER;
  a.rect(0x2c3158, r, roof + 8, HOTEL.l - r, FLOOR - roof - 8); // khe tối sát khách sạn
  for (const x of [4040, 4280]) a.rect(0x4c5468, x, 398, 8, 26);
  a.rrect(0x5c1c38, 4006, 332, 312, 72, 12);
  a.rrect(0xd83850, 4002, 328, 312, 72, 12);
  a.rrect(0xf4708a, 4010, 334, 296, 5, 2);
  a.text('DINER', 4161, 368, 58, 0x7c1c34);
  a.text('DINER', 4158, 365, 58, 0xfff2c8);
  a.vgrad([[0, 0xdfe6f2], [0.4, 0xa8b4cc], [1, 0x7c88a8]], l, roof, r - l, FLOOR - roof);
  a.rect(0x68749a, r - 18, roof, 18, FLOOR - roof, 0.6);
  for (let x = l + 12; x < r; x += 22) a.rect(0xf4f8ff, x, 584, 3, 40, 0.7);
  a.rect(0xc02c48, l, 452, r - l, 12);
  a.rect(0xf06078, l, 452, r - l, 4);
  a.rect(0xc02c48, l, 578, r - l, 8);
  a.rrect(0x4c5878, 3962, 472, 256, 104, 10);
  a.rrect(0xe8c890, 3970, 480, 240, 90, 6);
  a.rect(0xc88858, 3970, 540, 240, 30);
  for (const x of [4000, 4060, 4120, 4180]) { // đèn thả, ghế quầy
    a.rect(0x5c3440, x - 1, 480, 2, 14);
    a.poly(0xd83850, [x - 11, 504, x - 5, 493, x + 5, 493, x + 11, 504]);
    a.rect(0xfff6c0, x - 8, 504, 16, 3);
    a.rrect(0xd83850, x - 12, 544, 24, 7, 3);
    a.rect(0x8a94a8, x - 2, 551, 4, 19);
  }
  for (const x of [4030, 4090, 4150]) a.rect(0x4c5878, x - 3, 478, 6, 94);
  a.poly(0xffffff, [3990, 570, 4036, 480, 4054, 480, 4008, 570], 0.3);
  a.poly(0xffffff, [4110, 570, 4156, 480, 4164, 480, 4118, 570], 0.3);
  door(a, 4310, 78, 500, 0xb02c48, 0x35507a);
  a.rect(0x68749a, l, 622, r - l, 18);
  a.rect(0xffffff, 3930, roof, 460, 5);
  a.rect(0xc4d0e4, 3930, roof + 5, 460, 10);
  a.rect(0x8290b0, 3936, roof + 15, 448, 8);
}

function hotel(a, rnd) {
  const { l, r, roof, bal, can, pl, pr } = HOTEL;
  a.rect(0xf0d49c, l, roof, r - l, FLOOR - roof);
  for (let y = roof + 34, k = 0; y < FLOOR - 6; y += 27, k++) { // trụ đá góc
    const w = k % 2 ? 26 : 20;
    a.rect(0xfff4dc, l, y, w, 23);
    a.rect(0xd8bc98, l, y + 19, w, 4);
  }
  grime(a, rnd, l + 30, roof + 30, r - l - 30, 400, 0x9c6c50, 44);
  a.rect(0x1c3c68, 4474, 62, 272, 68);
  a.rect(0x2c5c94, 4474, 62, 266, 62);
  a.rect(0x6ca4d8, 4474, 62, 266, 5);
  a.text('HOTEL', 4607, 95, 52, 0xfff0c0);
  for (const x of [4480, 4610, 4740]) {
    sash(a, x, 152, 56, 80, 0xfffaea);
    sash(a, x, 372, 56, 76, 0xfffaea);
  }
  a.rect(0xc8a078, l, 344, r - l, 8);
  // ban công
  a.rect(0x8a5c50, pl + 6, bal + 6, pr - pl - 12, 15);
  a.rect(0xfff0d4, pl, bal, pr - pl, 7);
  for (let x = pl + 16; x < pr - 10; x += 56) a.poly(0x8a5c50, [x, bal + 20, x + 14, bal + 20, x, bal + 40]);
  for (let x = pl + 3; x < pr; x += 19) a.rect(0x34405c, x, bal - 40, 3, 40);
  a.rect(0x54648a, pl - 2, bal - 43, pr - pl + 4, 5);
  // cửa vào dưới hiên
  a.rect(0xc8a078, l + 28, 508, r - l - 28, FLOOR - 508);
  for (const x of [4480, 4740]) {
    a.rect(0x7c4c48, x - 34, 526, 68, 96);
    a.rect(0x35507a, x - 27, 533, 54, 82);
    a.poly(0x8cc0ea, [x - 22, 612, x + 8, 536, x + 20, 536, x - 10, 612], 0.45);
  }
  door(a, 4582, 52, 530, 0x7c3c44, 0x35507a);
  door(a, 4638, 52, 530, 0x7c3c44, 0x35507a);
  for (const x of [4540, 4680]) { // chậu cây
    a.poly(0xb05c48, [x - 12, 612, x + 12, 612, x + 9, FLOOR, x - 9, FLOOR]);
    for (let i = 0; i < 7; i++) a.circ(i % 2 ? 0x46a466 : 0x24705c, x - 9 + i * 3, 600 - (i % 3) * 9, 9);
  }
  a.rect(0x1c2350, pl + 8, can + 22, pr - pl - 16, 14, 0.35);
  a.rect(0x1c3c68, pl, can + 5, pr - pl, 17);
  a.rect(0x8cc0ea, pl, can, pr - pl, 5);
  a.text('WELCOME', 4600, can + 14, 14, 0xfff0c0);
  cornice(a, l - 6, r, roof, 0xd8a47c, true);
}

// Taxi vàng đỗ trước quán ăn, đầu xe quay sang trái
function taxi(a) {
  const { x } = TAXI;
  const y = FLOOR;
  const body = (col, p, al) => a.poly(col, p.map((v, i) => (i % 2 ? y + v : x - v)), al);
  a.ell(0x2c2f4c, x, y + 1, 152, 9, 0.5);
  body(0xf4b82c, [-140, -20, -142, -44, -132, -52, -82, -55, 76, -53, 130, -45, 141, -36, 142, -18]);
  body(0xffd860, [-132, -52, -82, -55, 76, -53, 130, -45, 128, -41, -134, -46]);
  a.rect(0xc8881c, x - 142, y - 28, 282, 12);
  for (let i = 0; i < 17; i++) a.rect(i % 2 ? 0xffffff : 0x20243c, x - 68 + i * 8, y - 36, 8, 7);
  a.rect(0x3c4260, x - 142, y - 18, 282, 6);
  body(0xf4b82c, [-84, -53, -60, -78, 48, -78, 82, -52]);
  body(0x2c4470, [-72, -54, -54, -74, -8, -74, -8, -54]);
  body(0x2c4470, [-1, -54, -1, -74, 43, -74, 68, -54]);
  body(0x88bce8, [-58, -56, -42, -74, -30, -74, -46, -56], 0.6);
  body(0x88bce8, [14, -56, 28, -74, 38, -74, 24, -56], 0.6);
  a.text('TAXI', x + 34, y - 45, 13, 0x5c3410);
  a.rrect(0x5c3410, x - 24, y - 90, 50, 13, 3);
  a.rrect(0xfff2b8, x - 24, y - 91, 48, 12, 3);
  a.text('TAXI', x, y - 85, 11, 0x5c3410);
  a.rrect(0xfff4c0, x - 141, y - 40, 13, 9, 3);
  a.rrect(0xe84050, x + 135, y - 42, 7, 11, 2);
  for (const s of [-92, 92]) {
    a.circ(0x1c1f34, x + s, y - 19, 24);
    a.circ(0x2e3350, x + s, y - 19, 19);
    a.circ(0xc4ccde, x + s, y - 19, 11);
    a.circ(0x7c88a8, x + s, y - 19, 5);
  }
}

// Phần dưới cùng, chỉ thấy lúc camera lùi xa: nửa đường bên này, vỉa hè và bồn cây sát người xem
const BELOW = { top: 896, bottom: 1790, paint: below };
function below(a) {
  const rnd = seeded(66);
  const [l, w] = [-SIDE, W + SIDE * 2];
  a.vgrad([[0, 0x8b8ea7], [1, 0x7c7f9a]], l, 890, w, 250);
  for (let i = 0; i < 700; i++) a.rect(rnd() > 0.5 ? 0xb4b6c8 : 0x686b84, l + rnd() * w, 900 + rnd() * 220, 6 + rnd() * 18, 2.4, 0.5);
  for (const [x, y, s] of [[700, 1010, 1], [2150, 960, 1.2], [3420, 1040, 1], [4500, 980, 0.8]]) { // vết vá nhựa đường, vết nứt
    a.poly(0x72758e, [x - 120 * s, y - 18, x + 90 * s, y - 24, x + 130 * s, y + 22, x - 90 * s, y + 28], 0.7);
    a.line(0x5c5f78, 3, [x + 130 * s, y, x + 190 * s, y + 14, x + 230 * s, y - 6, x + 300 * s, y + 10], 0.7);
  }
  for (const x of [1320, 3760]) { // nắp cống tròn
    a.ell(0x5c5f78, x, 1004, 62, 19);
    a.ell(0x74778e, x, 1001, 54, 15);
    for (let i = -3; i <= 3; i++) a.rect(0x5c5f78, x + i * 14 - 2, 990, 4, 22);
  }
  a.rect(0xe8e4d8, l, 1104, w, 9, 0.8);
  // bó vỉa, vỉa hè bên này
  a.rect(0x8c8aa0, l, 1140, w, 8);
  a.rect(0xf2f0f4, l, 1148, w, 30);
  a.vgrad([[0, 0xb48290], [1, 0x94647a]], l, 1178, w, 300);
  const rows = [1178, 1240, 1312, 1392, 1478];
  const mid = (x) => Math.max(1165, Math.min(W - 1165, x));
  const at = (x, y) => mid(x) + (x - mid(x)) * (1 + (y - 1178) / 420);
  for (let i = -2; i < 48; i++) {
    const x = i * 108 - 60;
    for (let j = 0; j < 4; j++) if (rnd() > 0.66) a.poly(rnd() > 0.5 ? 0xc6949e : 0x8c5c72, [at(x, rows[j]), rows[j], at(x + 108, rows[j]), rows[j], at(x + 108, rows[j + 1]), rows[j + 1], at(x, rows[j + 1]), rows[j + 1]], 0.5);
    a.line(0x74485e, 3, [at(x, 1178), 1178, at(x, 1478), 1478], 0.7);
  }
  for (const y of rows.slice(1, 4)) a.rect(0x74485e, l, y, w, 3, 0.75);
  // bồn cây: thành đá, bụi rậm, hoa
  a.rect(0x1c4c50, l, 1520, w, 280);
  for (const [n, y, q, col] of [[70, 1600, 84, 0x1c5c54], [84, 1660, 72, 0x2c7a62], [96, 1740, 66, 0x3f9470]]) {
    for (let i = 0; i < n; i++) a.circ(col, l + ((i + rnd()) * w) / n, y + rnd() * 50, q * (0.6 + rnd() * 0.5));
  }
  for (let i = 0; i < 420; i++) {
    const [x, y] = [l + rnd() * w, 1560 + rnd() * 220];
    a.ell(rnd() > 0.4 ? 0x5cb478 : 0x24685c, x, y, 7 + rnd() * 10, 4 + rnd() * 5, 0.8);
  }
  for (let i = 0; i < 90; i++) {
    const [x, y] = [l + rnd() * w, 1575 + rnd() * 200];
    for (let k = 0; k < 5; k++) a.circ(i % 3 ? 0xf080a0 : 0xffe27a, x + Math.cos(k * 1.257) * 8, y + Math.sin(k * 1.257) * 8, 6);
    a.circ(0xfff6dc, x, y, 4);
  }
  a.rect(0x74687c, l, 1478, w, 58);
  a.rect(0xb8acb8, l, 1478, w, 44);
  a.rect(0xf0e8ec, l, 1478, w, 9);
  for (let x = 30; x < W; x += 240) a.rect(0x74687c, x, 1487, 4, 49);
}

function near(a, w, bottom) {
  const rnd = seeded(6);
  a.c.save();
  a.c.translate(OLD, 0);
  street(a, rnd);
  a.c.restore();
  pavement(a, rnd, bottom);
  const add = seeded(63);
  cinema(a, add);
  sideAlley(a, add);
  recordShop(a, add);
  lawn(a, add);
  hotel(a, add);
  diner(a);
  taxi(a);
  a.c.save();
  a.c.translate(OLD, 0);
  chocoShop(a, rnd);
  alley(a, rnd);
  bookShop(a, rnd);
  tvShop(a, rnd);
  cafe(a, rnd);
  signal(a);
  props(a);
  policeCar(a, CAR.x);
  a.c.restore();
  // bóng nhà đổ xuống chân tường
  a.vgrad([[0, 0x2c2048, 0.34], [1, 0x2c2048, 0]], -SIDE, FLOOR, BOOKS.r + OLD + SIDE, 20);
  a.vgrad([[0, 0x2c2048, 0.34], [1, 0x2c2048, 0]], TV.l + OLD, FLOOR, CAFE.r - TV.l, 20);
  a.vgrad([[0, 0x2c2048, 0.34], [1, 0x2c2048, 0]], DINER.l, FLOOR, W + SIDE - DINER.l, 20);
}

const span = (l, r, y) => ({ x: (l + r) / 2, y, w: r - l, draw() {} }); // chỗ đứng đã vẽ sẵn trong cảnh
const spot = (o) => span(o.x - o.w / 2, o.x + o.w / 2, o.y);

export const bohemian = {
  id: 'bohemian',
  name: 'BOHEMIAN RHAPSODY',
  part: 'PART 6',
  tip: 'Do not touch Van Gogh or Pinocchio, and keep away from the goats! Beat them to break the spell.',
  w: W,
  pad: { x: SIDE, top: TOP, bottom: 900 },
  sky: SKY,
  cuts: [2372], // cảnh gần cắt làm hai ảnh ở đây (điện thoại không nhận ảnh rộng quá 4096)
  below: BELOW,
  farW: 4960, // hai số này chỉ dùng cho trang xem map
  farTop: -1160,
  spawns: [1850, 3130],
  ground: [[0, FLOOR], [W, FLOOR]],
  plats: [
    span(6, 464, CHOCO.awn),
    span(0, CHOCO.r + 6, CHOCO.roof),
    { ...spot(DUMP), thick: 70 }, // thùng rác, xe: đồ đặc, Star Finger không xuyên được
    spot(ESCAPE),
    span(BOOKS.l - 6, BOOKS.r + 8, BOOKS.roof),
    { ...spot(CAR), thick: 70 },
    span(MAST.l, MAST.x + 8, MAST.y),
    span(TV.l - 12, TV.r + 12, TV.led),
    span(TV.l - 10, TV.r + 6, TV.roof),
    span(2056, 2396, CAFE.can),
    span(2070, 2382, CAFE.bal),
    ...[
      span(CINEMA.sl, CINEMA.sr, CINEMA.sign),
      span(0, CINEMA.r + 6, CINEMA.roof),
      { ...spot(DUMP2), thick: 70 },
      span(RECORDS.al, RECORDS.ar, RECORDS.awn),
      span(RECORDS.l - 6, RECORDS.r + 2, RECORDS.roof),
      span(BENCH.l, BENCH.r, BENCH.y),
      { ...spot(TAXI), thick: 70 },
      span(3930, 4390, DINER.roof),
      span(HOTEL.pl, HOTEL.pr, HOTEL.can),
      span(HOTEL.pl, HOTEL.pr, HOTEL.bal),
    ].map((p) => ({ ...p, x: p.x - OLD })),
  ].map((p) => ({ ...p, x: p.x + OLD })),
  far,
  near,
  ambient: parade,
  gimmick: fables,
};
