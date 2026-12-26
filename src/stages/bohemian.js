// BOHEMIAN RHAPSODY (phần 6 - Stone Ocean): thị trấn gần Orlando nơi Weather Report gặp chân dung Van Gogh (anime tập 26).
// File này chỉ vẽ cảnh. Ghi chú đối chiếu: design/ghi-chu/bohemian.md
import { css, seeded } from '../art.js';
import { fables } from './fables.js';
import { parade } from './parade.js';

const W = 2400;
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
const CAFE = { l: 2010, r: W + SIDE, can: 500, bal: 318 };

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
  // thùng rác
  const d = DUMP;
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
function policeCar(a) {
  const x = CAR.x;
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
  const at = (x, y) => VX + (x - VX) * (1 + (y - FLOOR) / 260); // đường gạch xoè ra về phía người xem
  for (let j = 0; j < 4; j++) {
    for (let i = -2; i < 48; i++) {
      const x = i * 56 - 60;
      if (rnd() > 0.72) a.poly(rnd() > 0.5 ? 0xcf9ea8 : 0x9c6a7c, [at(x, rows[j]), rows[j], at(x + 56, rows[j]), rows[j], at(x + 56, rows[j + 1]), rows[j + 1], at(x, rows[j + 1]), rows[j + 1]], 0.5);
    }
  }
  for (const y of rows.slice(1, 4)) a.rect(0x7c4c62, -SIDE, y, W + SIDE * 2, 2, 0.75);
  for (let i = -2; i < 48; i++) a.line(0x7c4c62, 1.8, [at(i * 56 - 60, FLOOR), FLOOR, at(i * 56 - 60, curb), curb], 0.7);
  a.rect(0xf0d0d0, -SIDE, FLOOR, W + SIDE * 2, 5);
  a.rect(0xf2f0f4, -SIDE, curb, W + SIDE * 2, 12);
  a.rect(0xb0aec0, -SIDE, curb + 12, W + SIDE * 2, 15);
  for (let x = 20; x < W; x += 190) a.rect(0x8a889e, x, curb, 2, 27);
  a.vgrad([[0, 0x8c8fa8], [0.12, 0xa6a9be], [1, 0x8a8da6]], -SIDE, curb + 27, W + SIDE * 2, bottom - curb - 27);
  for (let i = 0; i < 260; i++) a.rect(rnd() > 0.5 ? 0xc4c6d6 : 0x74778e, rnd() * W, curb + 34 + rnd() * 120, 3 + rnd() * 10, 1.6, 0.6);
  for (let x = 40; x < W; x += 260) a.poly(0xf4f0d0, [x, 846, x + 130, 846, x + 124, 858, x - 8, 858]);
  // nắp cống sắt, chỗ khẩu súng rơi
  const g = 1240;
  a.poly(0x5c5468, [g - 62, 668, g + 62, 668, g + 72, 700, g - 72, 700]);
  a.poly(0xd4d4e0, [g - 58, 670, g + 58, 670, g + 67, 698, g - 67, 698]);
  for (let i = -5; i <= 5; i++) a.poly(0x1c1c30, [g + i * 10.6 - 3, 673, g + i * 10.6 + 3, 673, g + i * 11.8 + 3.4, 695, g + i * 11.8 - 3.4, 695]);
  for (let i = 0; i < 46; i++) {
    const x = rnd() * W;
    const y = 650 + rnd() * 80;
    a.line(0x6c3e54, 1.4, [x, y, x + 6 + rnd() * 12, y + (rnd() - 0.5) * 6], 0.5);
  }
}

function near(a, w, bottom) {
  const rnd = seeded(6);
  street(a, rnd);
  pavement(a, rnd, bottom);
  chocoShop(a, rnd);
  alley(a, rnd);
  bookShop(a, rnd);
  tvShop(a, rnd);
  cafe(a, rnd);
  signal(a);
  props(a);
  policeCar(a);
  // bóng nhà đổ xuống chân tường
  a.vgrad([[0, 0x2c2048, 0.34], [1, 0x2c2048, 0]], -SIDE, FLOOR, BOOKS.r + SIDE, 20);
  a.vgrad([[0, 0x2c2048, 0.34], [1, 0x2c2048, 0]], TV.l, FLOOR, W + SIDE - TV.l, 20);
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
  farW: 2500, // hai số này chỉ dùng cho trang xem map
  farTop: -300,
  spawns: [900, 1540],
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
  ],
  far,
  near,
  ambient: parade,
  gimmick: fables,
};
