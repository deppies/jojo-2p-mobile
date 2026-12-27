// CAIRO BRIDGE (phần 3 - Stardust Crusaders): cầu Qasr al-Nil bắc qua sông Nile, trận cuối của Jotaro và DIO.
// Cảnh theo anime tập 48 (ảnh người dùng gửi: trăng, đèn lồng, mây), dáng cầu theo manga. Ghi chú đối chiếu: design/ghi-chu/cau-nile.md Cơ chế: kniferain.js
import { css, seeded } from '../art.js';
import { kniferain } from './kniferain.js';

const W = 4800;
const FLOOR = 640;
const SIDE = 40;
const CURB = 604; // chân lan can phía xa
const RAIL = 532; // mép trên lan can phía xa
const EDGE = 736; // mép cầu phía người xem

const LAMPS = [...Array(11)].map((_, i) => 150 + i * 450);
const MOTHS = { 1: 2, 5: 3, 8: 1 }; // đèn thứ mấy: bao nhiêu con bướm đêm (đèn khác không có)
const LAMP_Y = 338; // giữa lồng đèn

const mix = (a, b, t) => {
  const f = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
};
const NIGHT = 0x14110f;
const GLOW = 0xe6e2b4; // ánh đèn vàng xanh nhạt
const dim = (c, k) => mix(c, NIGHT, k);
const lit = (c, k) => mix(c, 0xe8dcc0, k);

// Quầng sáng bẹt (vệt đèn trên mặt đường, mặt nước)
function pool(a, color, x, y, rx, ry, al) {
  a.c.save();
  a.c.translate(x, y);
  a.c.scale(1, ry / rx);
  a.glow(color, 0, 0, rx, al);
  a.c.restore();
}

// ---------- Cảnh xa: trời nâu xám, trăng trắng xanh, mây rách, thành phố tối, sông ----------
const SKY = 0x1d1a18;
const SHORE = 456;
const MOON = { x: 1180, y: 212, r: 58 };

function moon(a, rnd) {
  const { x, y, r } = MOON;
  const { c } = a;
  a.glow(0x5a6ca4, x, y, r * 4.2, 0.55);
  a.glow(0x9db8f4, x, y, r * 2, 0.75);
  a.circ(0xf4faff, x, y, r);
  c.save();
  c.beginPath();
  c.arc(x, y, r - 2, 0, Math.PI * 2);
  c.clip();
  a.circ(0xc2dbf6, x, y, r);
  for (let i = 0; i < 46; i++) { // vân mờ trên mặt trăng
    const t = rnd() * 6.28;
    const d = rnd() ** 0.6 * r;
    a.ell(rnd() > 0.45 ? 0xe6f3ff : 0xa4c4ea, x + Math.cos(t) * d, y + Math.sin(t) * d, 5 + rnd() * 15, 3 + rnd() * 8, 0.3);
  }
  a.glow(0xffffff, x + 6, y + 10, r * 0.8, 0.6);
  c.restore();
}

// Mây rách: thân dài xiên, mép lởm chởm từng búi, thuôn nhọn ở hai đầu
function cloud(a, rnd, x, y, len, th, tilt, col, edge) {
  const { c } = a;
  const n = Math.round(len / 19);
  const top = [];
  const bot = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const fat = Math.sin(Math.PI * Math.min(1, t * 0.92 + 0.04)) ** 0.8 * th;
    top.push([(t - 0.5) * len + (rnd() - 0.5) * 20, -fat * (0.15 + rnd() * 0.95)]);
    bot.push([(t - 0.5) * len + (rnd() - 0.5) * 30, fat * (0.05 + rnd() * 0.8)]);
  }
  const shape = (dy, k) => {
    const pts = [...top, ...bot.reverse()];
    bot.reverse();
    c.beginPath();
    c.moveTo(pts[0][0], pts[0][1] * k + dy);
    for (let i = 1; i <= pts.length; i++) {
      const [px, py] = pts[i - 1];
      const [qx, qy] = pts[i % pts.length];
      const up = i <= n + 1 ? -1 : 1;
      c.quadraticCurveTo((px + qx) / 2 + 5, ((py + qy) / 2 + up * 9) * k + dy, qx, qy * k + dy);
    }
    c.fill();
  };
  c.save();
  c.translate(x, y);
  c.rotate(tilt);
  c.fillStyle = css(edge, 0.55);
  shape(-3, 1.06);
  c.fillStyle = css(col, 0.95);
  shape(0, 1);
  c.fillStyle = css(mix(col, 0x0c0a10, 0.4), 0.6);
  shape(th * 0.12, 0.55);
  c.restore();
}

// Toà nhà: mặt trước có lưới cửa sổ, mặt hông tối; on: tỉ lệ cửa sổ sáng
function tower(a, rnd, x, top, w, o) {
  const h = SHORE - top;
  const side = o.side ?? 0; // bề rộng mặt hông bên phải
  a.rect(o.col, x, top, w, h);
  if (side) a.poly(dim(o.col, 0.45), [x + w, top, x + w + side, top + side * 0.35, x + w + side, SHORE, x + w, SHORE]);
  a.vgrad([[0, o.col, 0], [1, 0xd87a30, o.warm ?? 0.25]], x, top + h * 0.45, w, h * 0.55);
  const [dx, dy, ww, wh] = o.grid;
  for (let y = top + 16; y < SHORE - wh - 6; y += dy) {
    if (o.bands) a.rect(lit(o.col, 0.16), x, y + wh + 3, w, 3);
    for (let i = x + dx * 0.5; i + ww < x + w - 3; i += dx) {
      const k = rnd();
      a.rect(k < o.on ? (k < o.on * 0.6 ? 0xffd870 : 0xffaa48) : dim(o.col, 0.6), i, y, ww, wh);
    }
    for (let i = x + w + 6; i < x + w + side - 5; i += 11) a.rect(rnd() < o.on * 0.7 ? 0xe89a40 : dim(o.col, 0.7), i, y + (i - x - w) * 0.35, 5, wh);
  }
  a.rect(lit(o.col, 0.22), x - 3, top - 5, w + 6, 6);
  if (o.roof) {
    a.rect(dim(o.col, 0.25), x + w * 0.3, top - 24, w * 0.26, 20);
    a.line(dim(o.col, 0.3), 2, [x + w * 0.72, top - 4, x + w * 0.72, top - 46]);
    a.circ(0xff5a48, x + w * 0.72, top - 47, 2.6);
  }
}

function minaret(a, x, y, h, col) {
  a.rect(col, x - 5, y - h, 10, h);
  a.rect(col, x - 9, y - h * 0.62, 18, 5);
  a.rect(col, x - 8, y - h * 0.94, 16, 4);
  a.poly(col, [x - 5, y - h, x, y - h - 26, x + 5, y - h]);
}
function dome(a, x, y, r, col) {
  a.rect(col, x - r * 1.2, y - r * 0.9, r * 2.4, r);
  a.c.fillStyle = css(col);
  a.c.beginPath();
  a.c.moveTo(x - r, y - r * 0.9);
  a.c.bezierCurveTo(x - r * 1.05, y - r * 1.9, x - r * 0.2, y - r * 1.9, x, y - r * 2.35);
  a.c.bezierCurveTo(x + r * 0.2, y - r * 1.9, x + r * 1.05, y - r * 1.9, x + r, y - r * 0.9);
  a.c.fill();
}

function palm(a, x, y, h, col) {
  a.line(col, 3.4, [x, y, x + 3, y - h * 0.5, x + 1, y - h]);
  for (const [dx, dy] of [[-24, 4], [-20, -9], [-9, -17], [9, -17], [21, -8], [25, 5]]) {
    a.c.strokeStyle = css(col);
    a.c.lineWidth = 2.6;
    a.c.beginPath();
    a.c.moveTo(x + 1, y - h);
    a.c.quadraticCurveTo(x + dx * 0.6, y - h + dy - 9, x + dx, y - h + dy + 7);
    a.c.stroke();
  }
}

function river(a, rnd, w, h) {
  a.vgrad([[0, 0x2e2b2c], [0.35, 0x232329], [1, 0x17171d]], 0, SHORE + 12, w, h - SHORE - 12);
  pool(a, 0x8fa8dc, MOON.x, SHORE + 100, 150, 130, 0.45); // ánh trăng
  for (let i = 0; i < 460; i++) {
    const y = SHORE + 16 + rnd() ** 1.5 * (h - SHORE - 20);
    const k = (y - SHORE) / (h - SHORE);
    const near = rnd() < 0.24;
    const x = near ? MOON.x + (rnd() + rnd() - 1) * (70 + 90 * k) : rnd() * w;
    a.rect(near ? 0xd4e4fc : 0x5c5a60, x, y, 8 + rnd() * 34 * (0.5 + k), 1.2 + k * 1.6, near ? 0.7 : 0.35);
  }
}

function far(a, w, h) {
  const rnd = seeded(1989);
  a.vgrad([[0, SKY], [0.28, 0x322e2a], [0.48, 0x4b443b], [0.6, 0x6a5b48]], 0, 0, w, h);
  a.glow(0x7a705c, 560, 200, 420, 0.4); // khoảng trời ửng sáng quanh ánh đèn
  moon(a, rnd);
  const VIOLET = 0x2b2639;
  const OLIVE = 0x3d3627;
  cloud(a, rnd, 1400, 118, 380, 46, -0.42, VIOLET, 0x5a5674);
  cloud(a, rnd, 930, 128, 250, 30, -0.3, OLIVE, 0x6a5f47);
  cloud(a, rnd, 90, 104, 360, 44, -0.3, VIOLET, 0x4c4762);
  cloud(a, rnd, 470, 150, 300, 30, -0.24, OLIVE, 0x6a5f47);
  cloud(a, rnd, 1640, 60, 260, 30, -0.3, OLIVE, 0x5e5440);
  cloud(a, rnd, 690, 60, 240, 26, -0.26, OLIVE, 0x5e5440);
  // khu phố cổ: nhà thấp mái bằng, vòm và tháp thánh đường
  for (let x = -20; x < w; x += 34 + rnd() * 34) {
    const t = 26 + rnd() * 50;
    const wd = 44 + rnd() * 30;
    const col = mix(0x3f342c, 0x54463a, rnd());
    a.rect(col, x, SHORE - t, wd, t);
    a.rect(lit(col, 0.16), x, SHORE - t, wd, 3);
    for (let i = x + 8; i < x + wd - 8; i += 13) if (rnd() < 0.24) a.rect(0xe8b468, i, SHORE - t + 12, 5, 8);
  }
  dome(a, 392, SHORE - 44, 32, 0x4a3c32);
  dome(a, 548, SHORE - 40, 23, 0x44372e);
  dome(a, 1120, SHORE - 38, 25, 0x44372e);
  for (const [x, t] of [[340, 156], [444, 176], [512, 128], [596, 148], [1078, 140], [1166, 122]]) minaret(a, x, SHORE - 20, t, 0x3e322a);
  // nhà cao tầng ven sông
  tower(a, rnd, 30, 196, 118, { col: 0x4a4038, grid: [15, 17, 8, 9], on: 0.16, side: 26, bands: true, roof: true });
  tower(a, rnd, 186, 268, 96, { col: 0x57493d, grid: [14, 18, 7, 9], on: 0.2, side: 24, bands: true });
  tower(a, rnd, 706, 158, 122, { col: 0x443830, grid: [18, 20, 8, 10], on: 0.15, side: 34, roof: true });
  tower(a, rnd, 872, 292, 150, { col: 0x584a3e, grid: [18, 25, 9, 11], on: 0.2, side: 28, bands: true });
  tower(a, rnd, 1310, 244, 150, { col: 0x50443a, grid: [18, 26, 8, 12], on: 0.22, side: 30, bands: true });
  tower(a, rnd, 1530, 184, 120, { col: 0x463a32, grid: [17, 19, 8, 9], on: 0.16, side: 28, bands: true, roof: true });
  a.vgrad([[0, 0x7a6850, 0], [1, 0x7a6850, 0.42]], 0, SHORE - 190, w, 190); // sương đêm sát chân trời
  // cây và cọ ven sông, đèn nhỏ
  for (let x = -10; x < w; x += 17) {
    const r = 9 + rnd() * 12;
    a.circ(0x201f19, x, SHORE - 3, r);
    a.circ(rnd() > 0.5 ? 0x35342a : 0x2a2a22, x - 3, SHORE - 7, r * 0.7);
  }
  for (const [x, t] of [[290, 62], [318, 48], [660, 58], [1046, 52], [1270, 64], [1500, 50], [1524, 66]]) palm(a, x, SHORE, t, 0x232119);
  for (let x = 26; x < w; x += 58 + rnd() * 46) {
    const y = SHORE - 15 - rnd() * 10;
    a.glow(0xf0dc9c, x, y, 17, 0.65);
    a.circ(0xfff6d4, x, y, 2.6);
    a.rect(0xe8d49c, x - 1.5, SHORE + 18, 3, 26 + rnd() * 40, 0.24); // soi xuống nước
  }
  river(a, rnd, w, h);
  a.rect(0x3c3630, 0, SHORE + 2, w, 13); // kè đá
  a.rect(0x74654f, 0, SHORE + 1, w, 3);
}

// ---------- Cầu ----------
const IRON = { dark: 0x20282a, mid: 0x3e4a48, hi: 0x7c8a80 }; // sắt xám xanh như cột đèn

function railing(a) {
  for (let y = RAIL + 16; y < CURB - 8; y += 15) {
    a.rect(IRON.dark, -SIDE, y + 4, W + SIDE * 2, 3);
    a.rect(IRON.mid, -SIDE, y, W + SIDE * 2, 5);
  }
  for (let x = -30; x < W + SIDE; x += 70) {
    a.rect(IRON.dark, x - 7, RAIL + 2, 14, CURB - RAIL);
    a.rect(IRON.mid, x - 7, RAIL + 2, 9, CURB - RAIL);
    a.rect(IRON.hi, x - 6, RAIL + 10, 2.5, CURB - RAIL - 16);
    a.rect(IRON.mid, x - 10, CURB - 9, 20, 9);
  }
  a.rect(IRON.dark, -SIDE, RAIL + 7, W + SIDE * 2, 6);
  a.rect(IRON.mid, -SIDE, RAIL, W + SIDE * 2, 9);
  a.rect(IRON.hi, -SIDE, RAIL, W + SIDE * 2, 2.5);
  for (const x of LAMPS) { // đèn hắt lên lan can
    const g = a.c.createLinearGradient(x - 170, 0, x + 170, 0);
    g.addColorStop(0, css(GLOW, 0));
    g.addColorStop(0.5, css(0xf4f2cc, 0.8));
    g.addColorStop(1, css(GLOW, 0));
    a.c.fillStyle = g;
    a.c.fillRect(x - 170, RAIL, 340, 3);
    a.c.fillRect(x - 170, RAIL + 16, 340, 2);
    a.c.fillRect(x - 170, RAIL + 31, 340, 2);
  }
}

// Lề đi bộ, mặt đường, mép cầu phía trước, dầm sắt và trụ đá dưới cầu
function deck(a, rnd, bottom) {
  const L = -SIDE;
  const F = W + SIDE * 2;
  a.vgrad([[0, 0x5c564e], [1, 0x7c7466]], L, CURB, F, FLOOR - 9 - CURB);
  for (let x = -20; x < W + SIDE; x += 58) a.line(0x443f3a, 1.6, [x + (x - W / 2) * 0.0, CURB, x + (x - W / 2) * 0.012, FLOOR - 9], 0.8);
  a.rect(0xa49a84, L, FLOOR - 11, F, 4);
  a.rect(0x54524c, L, FLOOR - 7, F, 8);
  a.vgrad([[0, 0x46423f], [0.25, 0x56514b], [1, 0x403d3d]], L, FLOOR, F, EDGE - FLOOR);
  a.rect(0x2c2c34, L, FLOOR, F, 4, 0.6);
  for (let i = 0; i < 1040; i++) {
    const y = FLOOR + 6 + rnd() * (EDGE - FLOOR - 10);
    a.rect(rnd() > 0.5 ? 0x6e6862 : 0x38373e, L + rnd() * F, y, 2 + rnd() * 9, 1.4, 0.6);
  }
  for (const x of LAMPS) {
    pool(a, GLOW, x, FLOOR - 8, 190, 16, 0.4);
    pool(a, GLOW, x, 676, 270, 48, 0.3);
  }
  for (let x = 30; x < W; x += 210) a.poly(0xd8d0b4, [x, 690, x + 112, 690, x + 108, 698, x - 6, 698], 0.9); // vạch sơn
  // vết nứt sau trận đấu
  for (const [x, y, s] of [[620, 700, 1], [1650, 676, 1], [2130, 668, -1], [2740, 690, 1], [3730, 678, -1], [4600, 690, -1]]) {
    for (const [dx, dy, ex, ey] of [[-62, 6, -100, -4], [-30, -14, -44, -24], [48, -10, 96, -2], [36, 14, 82, 26], [-22, 16, -58, 28]]) a.line(0x1f2028, 3, [x, y, x + dx * s, y + dy, x + ex * s, y + ey]);
    a.ell(0x1f2028, x, y, 17, 5);
    a.ell(0x7c746c, x + 3, y + 3, 12, 2, 0.6);
  }
  // mép cầu
  a.rect(0xaaa08a, L, EDGE - 8, F, 5);
  a.rect(0x6c665a, L, EDGE - 3, F, 15);
  a.rect(0x35322e, L, EDGE + 12, F, 5);
  // nước dưới gầm cầu
  a.vgrad([[0, 0x121217], [1, 0x2c2c36]], L, EDGE + 17, F, bottom - EDGE - 17);
  for (let i = 0; i < 520; i++) a.rect(rnd() > 0.6 ? 0xa8bce0 : 0x4c4c5a, L + rnd() * F, 806 + rnd() * 90, 10 + rnd() * 40, 2, 0.5);
  // dầm bê tông nông giữa các trụ, dày lên ở chân trụ (manga màu)
  const { c } = a;
  const span = 480;
  for (let x = -240; x < W + SIDE; x += span) {
    const arch = () => {
      c.moveTo(x, 838);
      c.lineTo(x + 66, 838);
      c.quadraticCurveTo(x + 130, 792, x + 210, 790);
      c.lineTo(x + span - 210, 790);
      c.quadraticCurveTo(x + span - 130, 792, x + span - 66, 838);
      c.lineTo(x + span, 838);
    };
    c.beginPath();
    arch();
    c.lineTo(x + span, EDGE + 17);
    c.lineTo(x, EDGE + 17);
    c.closePath();
    c.fillStyle = css(0x5a544a);
    c.fill();
    c.save();
    c.clip();
    a.rect(0x2c2926, x, EDGE + 17, span, 10, 0.8);
    a.rect(0x7a7264, x, EDGE + 36, span, 3, 0.7);
    for (let k = x + 90; k < x + span - 60; k += 60) a.rect(0x3e3a34, k, EDGE + 40, 2, 90);
    c.restore();
    c.beginPath();
    arch();
    c.strokeStyle = css(0x2e2a26);
    c.lineWidth = 5;
    c.stroke();
  }
  for (let x = -240; x <= W + 240; x += span) { // trụ đá
    a.rect(0x45413b, x - 66, 786, 132, 130);
    for (let y = 790, k = 0; y < 900; y += 21, k++) {
      for (let q = x - 66 - (k % 2) * 20; q < x + 66; q += 42) {
        const u = Math.max(x - 66, q);
        const e = Math.min(x + 66, q + 39);
        if (e - u > 3) a.rect(mix(0x7d7566, 0x625c52, rnd()), u, y, e - u, 18);
      }
    }
    a.rect(0x14110f, x + 26, 786, 40, 130, 0.35);
    a.rect(0x9a907c, x - 76, 776, 152, 11);
    a.rect(0x3c3e3c, x - 72, 787, 144, 5);
  }
  a.vgrad([[0, 0x100e10, 0.05], [1, 0x100e10, 0.45]], L, EDGE + 12, F, bottom - EDGE - 12);
}

// Đèn lồng sáu cạnh trên cột sắt mảnh có khớp tròn (ảnh anime)
function lamp(a, rnd, x, moths) {
  const y = LAMP_Y;
  const D = 0x262e2f;
  const M = 0x4a5754;
  const H = 0x8a978c;
  const ball = (by, r) => {
    a.ell(D, x, by, r, r * 0.8);
    a.ell(M, x - r * 0.2, by - r * 0.15, r * 0.72, r * 0.58);
    a.ell(H, x - r * 0.35, by - r * 0.35, r * 0.26, r * 0.18);
  };
  a.glow(0xcfc6a0, x, y, 220, 0.42); // quầng đục rộng như sương
  // cột
  a.rect(D, x - 5, y + 60, 10, CURB - y - 60);
  a.rect(M, x - 5, y + 60, 6, CURB - y - 60);
  a.rect(H, x - 3.5, y + 62, 1.6, CURB - y - 70, 0.8);
  a.poly(D, [x - 16, CURB + 8, x - 8, CURB - 44, x + 8, CURB - 44, x + 16, CURB + 8]);
  a.poly(M, [x - 16, CURB + 8, x - 8, CURB - 44, x, CURB - 44, x - 2, CURB + 8]);
  ball(CURB - 48, 12);
  ball(y + 62, 11);
  ball(y + 92, 10);
  // chóp trên: cột nhỏ, khớp tròn, kim nhọn
  a.poly(M, [x - 3.4, y - 40, x - 1, y - 116, x + 1, y - 116, x + 3.4, y - 40]);
  ball(y - 66, 7.5);
  ball(y - 43, 10);
  // phễu đáy
  a.poly(D, [x - 33, y + 12, x + 33, y + 12, x + 7, y + 56, x - 7, y + 56]);
  a.poly(0x4d5038, [x - 33, y + 12, x - 15, y + 17, x - 3, y + 56, x - 7, y + 56]);
  a.poly(0x5e6044, [x - 15, y + 17, x + 15, y + 17, x + 3, y + 56, x - 3, y + 56]);
  // ba ô kính nhìn thấy
  a.poly(D, [x - 22, y - 37, x + 22, y - 37, x + 35, y + 11, x + 16, y + 19, x - 16, y + 19, x - 35, y + 11]);
  a.poly(0xd6dca4, [x - 20, y - 31, x - 12, y - 31, x - 18, y + 12, x - 30, y + 8]);
  a.poly(0xf2f5cc, [x - 9, y - 31, x + 9, y - 31, x + 14, y + 13, x - 14, y + 13]);
  a.poly(0xd6dca4, [x + 20, y - 31, x + 12, y - 31, x + 18, y + 12, x + 30, y + 8]);
  a.poly(M, [x - 24, y - 35, x - 13, y - 42, x + 13, y - 42, x + 24, y - 35]);
  a.glow(0xfffff0, x, y - 6, 24, 0.9);
  a.glow(0xf2efc4, x, y - 6, 84, 0.55);
  // bướm đêm quanh đèn, bóng đổ dài ra xa
  for (let i = 0; i < moths; i++) {
    const t = -0.5 + i * 2.2 + rnd() * 1.1;
    const d = 62 + rnd() * 40;
    const mx = x + Math.cos(t) * d;
    const my = y + Math.sin(t) * d * 0.7;
    const k = 6 + rnd() * 3;
    a.poly(0x2a2620, [mx - 3, my, mx + 3, my, mx + Math.cos(t) * 46 + 7, my + Math.sin(t) * 32, mx + Math.cos(t) * 46 - 7, my + Math.sin(t) * 32 + 3], 0.16);
    a.poly(0x3a352c, [mx - 1, my + k * 0.4, mx - k * 1.7, my - k * 0.9, mx - k * 1.3, my + k * 0.3]);
    a.poly(0x6a6250, [mx - 1, my + k * 0.4, mx + k * 1.5, my - k * 1.1, mx + k * 1.2, my + k * 0.3]);
    a.ell(0x28241e, mx, my + k * 0.2, 1.6, k * 0.45);
  }
}

// Hai trụ tháp đá vuông ở mỗi đầu cầu (manga màu)
function pylon(a, x) {
  const top = 236;
  a.rect(0x8d8577, x - 34, top, 68, CURB - top + 6);
  a.rect(0x5e574d, x + 12, top, 22, CURB - top + 6);
  for (let y = top + 34; y < CURB; y += 34) a.rect(0x5a534a, x - 34, y, 68, 2, 0.7);
  a.rect(0xa89f8e, x - 41, top - 12, 82, 13);
  a.rect(0x6a6257, x + 12, top - 12, 29, 13);
  a.rect(0x9a9182, x - 28, top - 28, 56, 16);
  a.rect(0x625b50, x + 12, top - 28, 16, 16);
  a.rect(0x47413a, x - 19, top + 48, 24, 128);
  a.rect(0x746c5f, x - 43, CURB - 40, 86, 48);
  a.rect(0xa89f8e, x - 43, CURB - 44, 86, 6);
}

// Mảnh đá vỡ sau trận đấu
function debris(a, rnd) {
  for (let i = 0; i < 62; i++) {
    const x = rnd() * W;
    const y = 650 + rnd() * 70;
    const s = 3 + rnd() * 6;
    a.poly(rnd() > 0.5 ? 0x8a8272 : 0x282524, [x, y, x + s, y - s * 0.7, x + s * 1.8, y, x + s, y + 2]);
  }
}

function near(a, w, bottom) {
  const rnd = seeded(264);
  deck(a, rnd, bottom);
  pylon(a, 26);
  pylon(a, W - 26);
  railing(a);
  LAMPS.forEach((x, i) => lamp(a, rnd, x, MOTHS[i] ?? 0));
  debris(a, rnd);
}

export const cairo = {
  id: 'cairo',
  name: 'CAIRO BRIDGE',
  part: 'PART 3',
  tip: 'Time stops by itself, and knives appear over the bridge.',
  w: W,
  pad: { x: SIDE, top: -200, bottom: 900 },
  sky: SKY,
  cuts: [2625], // cảnh gần cắt làm hai ảnh ở đây (điện thoại không nhận ảnh rộng quá 4096)
  farW: 4960, // hai số này chỉ dùng cho trang xem map
  farTop: -830,
  spawns: [1825, 3045],
  ground: [[0, FLOOR], [W, FLOOR]],
  plats: [], // cầu phẳng như bản gốc, không có chỗ đứng cao
  far,
  near,
  gimmick: kniferain, // tự dừng thời gian, mưa dao
};
