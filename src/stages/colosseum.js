// COLOSSEUM (phần 5 - Vento Aureo): lòng đấu trường Rome ban đêm, nơi Silver Chariot hoá Requiem (anime tập 33-34).
// File này chỉ vẽ cảnh. Cơ chế (Chariot Requiem tráo xác): requiem.js. Ghi chú đối chiếu: design/ghi-chu/colosseum.md
import { css, seeded } from '../art.js';
import { requiem } from './requiem.js';

const W = 2200;
const FLOOR = 640;
const TOP = -420;
const SIDE = 40;
// Bậc khán đài hai mép
const L1 = { x: 190, y: 430 };
const L2 = { x: 390, y: 535 };
const R1 = { x: W - 330, y: 520 };
// Chỗ đứng dựng sẵn trong cảnh
const WALL_L = { x: 690, y: 468, w: 250 };
const MID = { x: 1120, y: 458, w: 430 };
const MID_UP = { x: 1150, y: 276, w: 300 };
const DRUM = { x: 1462, y: 594, w: 116 };
const WALL_R = { x: 1660, y: 455, w: 220 };

const mix = (a, b, t) => {
  const f = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
};

// ---------- Cảnh xa: vòng khán đài đối diện ----------
const F = { deep: 0x0d1222, dark: 0x18213a, wall: 0x283553, mid: 0x344568, lit: 0x4a608c, moon: 0x7f9dd0, white: 0xa9c4ee, sky: 0xa65c2a };
const HZ = 470; // đường chân mắt: trên thì hai mép cong lên, dưới thì cong xuống
const CXF = 850;
const px = (u) => CXF + 62 * (u + 0.0042 * u * u * u);
const grow = (x) => 1 + 0.8 * ((x - CXF) / CXF) ** 2;
const M = (u, y) => {
  const x = px(u);
  return [x, HZ + (y - HZ) * grow(x)];
};

// Dải cong từ u0 tới u1, giữa hai độ cao
function band(a, c, u0, u1, y0, y1, al = 1) {
  const up = [];
  const down = [];
  const n = Math.max(2, Math.ceil((u1 - u0) * 2));
  for (let i = 0; i <= n; i++) {
    const u = u0 + ((u1 - u0) * i) / n;
    up.push(M(u, y0));
    down.unshift(M(u, y1));
  }
  a.poly(c, [...up, ...down].flat(), al);
}

// Vòm trên mặt cong: tâm u, nửa rộng r (theo u), chân y, đỉnh yt
function ringArch(a, c, u, r, y, yt) {
  const p = [M(u - r, y)];
  const k = Math.min((y - yt) * 0.6, r * 62);
  for (let i = 0; i <= 10; i++) {
    const t = Math.PI * (1 - i / 10);
    p.push(M(u + r * Math.cos(t), yt + k - k * Math.sin(t)));
  }
  p.push(M(u + r, y));
  a.poly(c, p.flat());
}

function skyCloud(a, rnd, x, y, w) {
  const n = Math.round(w / 25);
  const lumps = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    lumps.push([x + (t - 0.5) * w, y - Math.sin(Math.PI * t) * w * 0.1 * (0.5 + rnd()), w * (0.055 + 0.08 * Math.sin(Math.PI * t) * (0.6 + 0.6 * rnd()))]);
  }
  a.c.save();
  a.c.beginPath();
  a.c.rect(x - w, y - w, w * 2, w + 3);
  a.c.clip();
  for (const [q, r, s] of lumps) a.circ(0x5b3220, q, r, s);
  for (const [q, r, s] of lumps) a.circ(0x7d472a, q - s * 0.1, r - s * 0.16, s * 0.86);
  for (const [q, r, s] of lumps) a.circ(0x9a5c35, q - s * 0.2, r - s * 0.42, s * 0.5);
  a.c.restore();
  a.poly(0x5b3220, [x - w * 0.7, y + 2, x - w * 0.3, y - 5, x + w * 0.4, y - 4, x + w * 0.76, y + 3, x + w * 0.2, y + 9, x - w * 0.3, y + 8]);
}

function far(a, w, h) {
  const rnd = seeded(533);
  a.vgrad([[0, 0x1b1117], [0.18, 0x371e1b], [0.4, 0x83461f], [0.5, 0xb0642e], [1, 0xb0642e]], 0, 0, w, h);
  a.stars(rnd, 34, w, 130, 0xffd9b0);
  for (const [x, y, s] of [[905, 172, 250], [1190, 92, 200], [1090, 226, 150], [1430, 150, 240], [1610, 66, 180], [770, 70, 170]]) skyCloud(a, rnd, x, y, s);

  // Tường ngoài cao bên trái, mép phải vỡ xiên
  a.poly(0x202b47, [-10, 8, 210, 20, 420, 44, 560, 66, 622, 74, 640, 98, 654, 104, 668, 150, 690, 176, 698, 214, 724, 236, 730, 330, -10, 330]);
  a.poly(0x2f3f62, [452, 49, 560, 66, 622, 74, 640, 98, 654, 104, 668, 150, 690, 176, 698, 214, 724, 236, 730, 330, 452, 330]);
  a.line(F.deep, 3, [452, 48, 450, 330]);
  a.line(0x4a5f8a, 2.5, [456, 50, 560, 67, 622, 75, 640, 99, 654, 105, 668, 151, 690, 177, 698, 215]);
  for (const [x, y] of [[70, 92], [214, 98], [340, 112], [540, 122], [606, 132]]) {
    a.rect(F.deep, x, y, 17, 21);
    a.rect(F.sky, x + 5, y + 4, 12, 17);
  }
  for (let i = 0; i < 70; i++) a.rect(rnd() > 0.5 ? 0x3a4b72 : 0x18213a, rnd() * 650, 110 + rnd() * 170, 14 + rnd() * 46, 2.5, 0.35);

  // Dải tường trên cùng, quãng giữa vỡ thấp xuống
  for (const [u0, u1] of [[-12, -1.7], [1.6, 12]]) {
    band(a, F.wall, u0, u1, 262, 320);
    band(a, F.lit, u0, u1, 262, 265);
    band(a, F.dark, u0, u1, 304, 310);
    for (let u = Math.ceil(u0) + 0.5; u < u1; u += 1) {
      const q = (k, v) => M(u + k, v);
      a.poly(F.deep, [q(-0.13, 278), q(0.13, 278), q(0.13, 298), q(-0.13, 298)].flat());
      a.poly(F.sky, [q(-0.03, 281), q(0.13, 281), q(0.13, 298), q(-0.03, 298)].flat());
      a.line(F.lit, 2, [q(-0.17, 277), q(0.17, 277)].flat());
    }
  }
  a.poly(F.wall, [M(-1.7, 262), M(-1.55, 270), M(-1.3, 298), M(-0.7, 306), M(0.2, 301), M(1.1, 307), M(1.45, 292), M(1.6, 262), M(1.6, 330), M(-1.7, 330)].flat());

  // Tầng vòm có mái dốc nhỏ
  band(a, F.dark, -12, 12, 312, 352);
  for (let u = -11; u <= 11; u++) {
    const open = Math.abs(u) < 3.2 && u !== 0;
    ringArch(a, F.lit, u, 0.44, 352, 311);
    ringArch(a, open ? F.sky : F.deep, u, 0.32, 352, 319);
    if (open) a.poly(F.deep, [M(u - 0.32, 352), M(u - 0.32, 330), M(u - 0.1, 322), M(u - 0.1, 352)].flat());
    if ((u + 12) % 3 !== 1) {
      const s = u < 0 ? 1 : -1;
      a.poly(F.moon, [M(u - 0.42, 319), M(u, 309), M(u + 0.42, 316), M(u + s * 0.5, 313), M(u + s * 0.3, 306), M(u - s * 0.3, 306)].flat(), 0.85);
    }
  }
  // Tường gạch bên dưới, ô vuông nhỏ
  band(a, F.wall, -12, 12, 350, 470);
  band(a, F.lit, -12, 12, 350, 353);
  band(a, F.mid, -12, 12, 374, 378);
  for (let u = -11.5; u < 12; u += 1) a.poly(F.deep, [M(u - 0.1, 357), M(u + 0.1, 357), M(u + 0.1, 369), M(u - 0.1, 369)].flat());
  for (let i = 0; i < 150; i++) {
    const u = rnd() * 14 - 7;
    const y = 354 + rnd() * 100;
    band(a, rnd() > 0.45 ? F.mid : F.dark, u, u + 0.2 + rnd() * 0.3, y, y + 2.6, 0.7);
  }
  // Tầng vòm giữa: đầu vòm xây gạch rẻ quạt, thấy trời cam qua cửa
  for (let u = -6; u <= 6; u++) {
    ringArch(a, F.lit, u, 0.4, 455, 386);
    for (let k = 1; k < 9; k++) {
      const t = (Math.PI * k) / 9;
      a.line(F.dark, 1.6, [...M(u + 0.3 * Math.cos(t), 405 - 13 * Math.sin(t)), ...M(u + 0.4 * Math.cos(t), 405 - 19 * Math.sin(t))]);
    }
    ringArch(a, F.deep, u, 0.29, 455, 392);
    band(a, F.mid, u - 0.29, u + 0.29, 407, 410);
    if (Math.abs(u) <= 2) band(a, F.sky, u - (u === 2 ? -0.1 : 0.27), u + 0.27, 414, 436);
  }
  // Tường chống xiên hứng trăng một bên
  for (const [u, s] of [[-4.5, 1], [-2.6, 1], [-1.5, 1], [0.5, 1], [3.4, -1], [4.6, -1]]) {
    a.poly(F.deep, [M(u, 376), M(u - s * 0.34, 376), M(u - s * 0.34, 458), M(u + s * 0.1, 458)].flat());
    a.poly(F.moon, [M(u, 376), M(u + s * 0.16, 381), M(u + s * 0.16, 414), M(u + s * 0.36, 458), M(u + s * 0.12, 458), M(u, 420)].flat());
  }

  // Hai mái dốc lớn hứng trăng, dưới là hàng vòm tối
  for (const s of [-1, 1]) {
    const e = s * 4.9;
    const [u0, u1] = s < 0 ? [-12, e] : [e, 12];
    band(a, F.dark, u0, u1, 392, 492);
    for (let u = 5.6; u < 12; u += 0.95) {
      ringArch(a, F.mid, s * u, 0.42, 486, 400);
      ringArch(a, 0x090d1a, s * u, 0.33, 487, 407);
    }
    const roof = [];
    for (let i = 0; i <= 12; i++) roof.push(M(s * (5.7 + i * 0.55), 352 + (i % 3)));
    const eave = [];
    for (let i = 12; i >= 0; i--) eave.push(M(s * (4.9 + i * 0.6), 392 + ((i * 7) % 4)));
    a.poly(F.moon, [...roof, ...eave].flat());
    a.poly(F.white, [...roof.slice(0, 9).map(([x, y]) => [x, y + 5]), M(s * 9.6, 370), M(s * 8, 376), M(s * 6.4, 380), M(s * 5.7, 374)].flat(), 0.55);
    for (let i = 0; i < 26; i++) {
      const u = 5.6 + rnd() * 5.5;
      const y = 358 + rnd() * 30;
      band(a, F.lit, Math.min(s * u, s * (u + 0.5)), Math.max(s * u, s * (u + 0.5)), y, y + 1.6, 0.8);
    }
    for (const [u, y] of [[6.7, 362], [8.1, 370], [9.3, 360]]) a.poly(F.deep, [M(s * u, y), M(s * (u + 0.34), y - 2), M(s * (u + 0.7), y + 12), M(s * (u + 0.2), y + 14), M(s * (u + 0.1), y + 7)].flat());
    band(a, F.lit, u0, u1, 392, 398);
    band(a, F.deep, u0, u1, 398, 401);
  }

  // Lối đi quanh sàn, lan can trụ đá và song sắt
  a.rect(0x31425f, 0, HZ, w, h - HZ);
  band(a, 0x31425f, -12, 12, 470, 520);
  for (let i = 0; i < 40; i++) {
    const u = rnd() * 22 - 11;
    band(a, 0x465a80, u, u + 0.5 + rnd(), 488 + rnd() * 22, 489 + rnd() * 24, 0.35);
  }
  const rail = (y, hh, step, c, lit) => {
    for (let u = -11; u < 11; u += step) {
      for (let k = 1; k < 8; k++) a.line(F.deep, 2, [...M(u + (step * k) / 8, y), ...M(u + (step * k) / 8, y - hh * 0.8)]);
      band(a, F.deep, u, u + step, y - hh * 0.8, y - hh * 0.68);
      a.poly(c, [M(u - 0.1, y + 1), M(u - 0.1, y - hh), M(u + 0.12, y - hh), M(u + 0.12, y + 1)].flat());
      a.poly(lit, [M(u - 0.13, y - hh), M(u + 0.15, y - hh), M(u + 0.15, y - hh + 3), M(u - 0.13, y - hh + 3)].flat());
    }
  };
  rail(480, 20, 0.62, F.mid, F.moon);

  // Hố hầm: tường bao cong có vòm nhỏ, các dãy tường chạy về phía xa
  const rim = (r, k) => {
    const p = [];
    for (let i = 0; i <= 60; i++) {
      const t = Math.PI * (1 + i / 60);
      p.push(CXF + Math.cos(t) * r, 660 + Math.sin(t) * k);
    }
    return p;
  };
  a.poly(F.moon, [...rim(870, 164), 1720, h, -20, h]);
  a.poly(F.mid, [...rim(850, 156), 1700, h, 0, h]);
  a.poly(0x1a2542, [...rim(806, 108), 1656, h, 44, h]);
  for (let i = 1; i < 24; i++) {
    const t = Math.PI * (1 + i / 24);
    const x = CXF + Math.cos(t) * 828;
    const y = 660 + Math.sin(t) * 112;
    const s = 1 - Math.abs(Math.sin(t)) * 0.35;
    a.arch(F.deep, x, y + 14, 34 * s, 36 * s);
  }
  a.c.save();
  a.path([...rim(806, 108), 1656, h, 44, h]);
  a.c.clip();
  const VP = [CXF, 500];
  const to = (x, y) => {
    const k = (y - VP[1]) / 300;
    return [VP[0] + x * k, y];
  };
  for (const x of [-1330, -1010, -700, -420, -150, 150, 420, 700, 1010, 1330]) {
    const y0 = 556 + Math.abs(x) * 0.018;
    const s = x < 0 ? 1 : -1;
    // Vách tối nhìn vào lòng hố, rồi mặt tường mòn hứng trăng
    a.poly(0x111930, [...to(x, y0), ...to(x + s * 120, y0 + 12), ...to(x + s * 120, h), ...to(x, h)]);
    const l = [];
    const r = [];
    for (let y = y0; y <= h; y += 12) {
      const j = (rnd() - 0.5) * 14;
      l.push(to(x - 52 + j, y));
      r.unshift(to(x + 52 + (rnd() - 0.5) * 14, y));
    }
    a.poly(0x6a86b8, [...l, ...r].flat());
    a.poly(0x94b2e0, [...l, ...r.map(([q, y]) => [q - (y - VP[1]) * 0.13, y])].flat());
    for (let y = y0 + 8; y < h; y += 9 + (y - y0) * 0.1) a.line(0x3d5280, 1.8, [...to(x - 48, y), ...to(x + 48, y + 2)], 0.75);
  }
  a.c.restore();
  // Khối đá vỡ quanh hố
  for (const [x, y, s] of [[60, 566, 60], [150, 582, 44], [214, 556, 36], [330, 528, 32], [1370, 530, 34], [1490, 560, 48], [1620, 576, 62]]) {
    a.poly(F.lit, [x, y, x + s, y - s * 0.1, x + s, y + s * 0.35, x, y + s * 0.45]);
    a.poly(F.white, [x, y, x + s * 0.2, y - s * 0.2, x + s * 1.16, y - s * 0.28, x + s, y - s * 0.1]);
    a.poly(F.dark, [x + s, y - s * 0.1, x + s * 1.16, y - s * 0.28, x + s * 1.16, y + s * 0.16, x + s, y + s * 0.35]);
  }
  // Sương xanh dâng từ hầm
  a.vgrad([[0, 0x7fb6dc, 0], [0.55, 0x7fb6dc, 0.3], [1, 0x8cc4e6, 0.5]], 0, 500, w, h - 500);
  // Hai mép tối dần
  for (const s of [0, 1]) {
    const g = a.c.createLinearGradient(s ? w : 0, 0, s ? w - 420 : 420, 0);
    g.addColorStop(0, css(0x070a16, 0.6));
    g.addColorStop(1, css(0x070a16, 0));
    a.c.fillStyle = g;
    a.c.fillRect(0, 0, w, h);
  }
}

// ---------- Cảnh gần: tường hầm, dãy vòm, bậc khán đài ----------
const N = { deep: 0x1b2240, dark: 0x39456c, mid: 0x5d6d9a, lit: 0x8296c4, moon: 0xbfd2f6, white: 0xe6f0ff, brick: 0x6d6590, brickD: 0x4a446c };

const tracePts = (c, p) => {
  c.moveTo(p[0], p[1]);
  for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.closePath();
};
const archPts = (x, y, w, hh) => {
  const p = [x - w / 2, y];
  for (let i = 0; i <= 16; i++) {
    const t = Math.PI * (1 - i / 16);
    p.push(x + (Math.cos(t) * w) / 2, y - hh + w / 2 - (Math.sin(t) * w) / 2);
  }
  p.push(x + w / 2, y);
  return p;
};

// Các hàng gạch đá trong khung chữ nhật (đang bị cắt theo hình tường)
function courses(a, rnd, x, y, w, h, base, row, len) {
  a.rect(base, x, y, w, h);
  let odd = 0;
  for (let q = y; q < y + h; q += row) {
    for (let p = x - (odd ? len * 0.5 : 0); p < x + w; ) {
      const l = len * (0.75 + rnd() * 0.5);
      const t = rnd();
      if (t > 0.72) a.rect(mix(base, N.moon, 0.18 + rnd() * 0.14), p, q, l, row);
      else if (t < 0.24) a.rect(mix(base, N.deep, 0.22 + rnd() * 0.16), p, q, l, row);
      a.rect(mix(base, N.deep, 0.5), p, q, 2, row, 0.7);
      p += l;
    }
    a.rect(mix(base, N.deep, 0.5), x, q, w, 2, 0.75);
    odd = 1 - odd;
  }
}

// Mảng tường: đường bao, các vòm khoét thủng [x, chân, rộng, cao], có bề dày bên trong vòm
function wall(a, rnd, out, arches, base, row = 15, len = 38) {
  const { c } = a;
  const xs = out.filter((_, i) => i % 2 === 0);
  const ys = out.filter((_, i) => i % 2);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // Mặt trong của vòm: lệch sang phải, chừa lại khe thấy bề dày
  for (const [x, y, w, h] of arches) {
    c.save();
    c.beginPath();
    tracePts(c, archPts(x, y, w, h));
    c.clip();
    c.beginPath();
    c.rect(x - w, y - h - 9, w * 2, h + 20);
    tracePts(c, archPts(x + w * 0.17, y + 2, w, h - 9));
    c.fillStyle = css(mix(base, N.deep, 0.72));
    c.fill('evenodd');
    c.restore();
  }
  c.save();
  c.beginPath();
  tracePts(c, out);
  for (const q of arches) tracePts(c, archPts(...q));
  c.clip('evenodd');
  courses(a, rnd, x0, y0, x1 - x0, y1 - y0, base, row, len);
  // Đá vòm rẻ quạt
  for (const [x, y, w, h] of arches) {
    const r = w / 2;
    const cy = y - h + r;
    a.arc(mix(base, N.moon, 0.3), 18, x, cy, r + 9, Math.PI, 0);
    for (let k = 0; k <= 12; k++) {
      const t = Math.PI * (1 + k / 12);
      a.line(mix(base, N.deep, 0.55), 2, [x + Math.cos(t) * r, cy + Math.sin(t) * r, x + Math.cos(t) * (r + 18), cy + Math.sin(t) * (r + 18)]);
    }
  }
  const g = c.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, css(0xbfd2f6, 0.16));
  g.addColorStop(0.45, css(0x1b2240, 0.05));
  g.addColorStop(1, css(0x1b2240, 0.5));
  c.fillStyle = g;
  c.fillRect(x0, y0, x1 - x0, y1 - y0);
  c.restore();
}

// Mặt trên để đứng: phiến đá nhạt, mép dưới sứt mẻ
function slab(a, rnd, x0, x1, y, t = 16) {
  const p = [x0, y, x1, y];
  for (let x = x1; x > x0; x -= 14 + rnd() * 18) p.push(x, y + t * (0.72 + rnd() * 0.5));
  p.push(x0, y + t * 0.8);
  a.rect(0x0f1530, x0 + 8, y + t - 2, x1 - x0 - 16, 9, 0.4);
  a.poly(N.lit, p);
  a.rect(N.moon, x0, y, x1 - x0, t * 0.5);
  a.rect(N.white, x0, y, x1 - x0, 4);
  for (let x = x0 + 30 + rnd() * 30; x < x1 - 12; x += 44 + rnd() * 46) a.line(N.dark, 2, [x, y + 4, x - 1, y + t * 0.9], 0.8);
}

function rubble(a, rnd, x0, x1, y, n, s) {
  for (let i = 0; i < n; i++) {
    const x = x0 + rnd() * (x1 - x0);
    const r = s * (0.4 + rnd() * 0.7);
    a.poly(N.dark, [x - r, y + 2, x - r * 0.8, y - r * 0.7, x + r * 0.2, y - r, x + r, y - r * 0.4, x + r * 1.05, y + 2]);
    a.poly(N.moon, [x - r * 0.8, y - r * 0.7, x + r * 0.2, y - r, x + r * 0.4, y - r * 0.62, x - r * 0.5, y - r * 0.36]);
    a.poly(N.mid, [x - r, y + 2, x - r * 0.8, y - r * 0.7, x - r * 0.5, y - r * 0.36, x - r * 0.4, y + 2]);
  }
}

function weeds(a, rnd, x, y, n, h) {
  for (let i = 0; i < n; i++) {
    const q = x + (rnd() - 0.5) * n * 5;
    a.poly([0x3c7a78, 0x2c5c66, 0x5f9f8e][i % 3], [q - 2, y, q + (rnd() - 0.5) * 16, y - h * (0.5 + rnd() * 0.6), q + 2, y]);
  }
}

function leftStand(a, rnd) {
  // Khán đài sập: vòm lớn sau lưng, mái dốc hứng trăng đổ xuống phía sân
  wall(a, rnd, [-SIDE, 150, 40, 156, 96, 172, 160, 186, 226, 214, 262, 222, 270, 262, 252, 300, 262, 352, 240, 392, 250, 445, -SIDE, 445], [[56, 445, 168, 214]], 0x46557f, 17, 46);
  a.poly(N.lit, [-SIDE, 128, 44, 136, 100, 152, 166, 170, 232, 200, 268, 214, 272, 230, 224, 222, 160, 194, 96, 178, 40, 162, -SIDE, 158]);
  a.poly(N.moon, [-SIDE, 128, 44, 136, 100, 152, 166, 170, 232, 200, 268, 214, 224, 208, 160, 182, 96, 164, 40, 150, -SIDE, 146]);
  for (const x of [10, 82, 150, 214]) a.line(N.dark, 2, [x, 132 + x * 0.22, x - 4, 158 + x * 0.24], 0.7);
}

// Hai bậc ngồi bằng đá, còn sót vài phiến cẩm thạch trắng
function steps(a, rnd, x0, x1, y, bottom, open) {
  a.rect(0x0b0f20, x0, y, x1 - x0, bottom - y);
  wall(a, rnd, [x0, y, x1, y, x1, bottom, x0, bottom], [open], 0x565f8c, 18, 50);
  a.vgrad([[0, 0x12183a, 0], [1, 0x12183a, 0.6]], x0, y, x1 - x0, bottom - y);
  a.rect(0x10162e, x1 - 10, y + 10, 10, FLOOR - y - 10, 0.35);
  slab(a, rnd, x0, x1, y, 20);
}

function rightStand(a, rnd) {
  // Cổng vòm có hàng song sắt nhọn
  wall(a, rnd, [R1.x + 34, 540, R1.x + 40, 470, R1.x + 26, 430, R1.x + 44, 388, R1.x + 38, 330, R1.x + 70, 300, R1.x + 82, 262, R1.x + 130, 240, R1.x + 150, 206, R1.x + 210, 196, R1.x + 250, 170, W + SIDE, 156, W + SIDE, 540], [[R1.x + 196, 540, 164, 236]], 0x46557f, 17, 46);
  a.poly(N.moon, [R1.x + 70, 300, R1.x + 82, 262, R1.x + 130, 240, R1.x + 150, 206, R1.x + 210, 196, R1.x + 250, 170, W + SIDE, 156, W + SIDE, 170, R1.x + 254, 184, R1.x + 216, 210, R1.x + 158, 220, R1.x + 138, 252, R1.x + 92, 274]);
  const gx = R1.x + 196;
  const y = R1.y;
  // Song sắt: vài thanh cong, một thanh gãy
  const bars = [[-70, 0, 1], [-50, -3, 1], [-30, 6, 1], [-10, 16, 0.9], [10, -12, 0.94], [30, 3, 0.5], [50, 0, 1], [70, 2, 1]];
  for (const [d, bend, k] of bars) {
    const t = y - 166 * k;
    a.line(0x10142a, 7, [gx + d, y, gx + d + bend * 0.4, y - 80 * k, gx + d + bend, t]);
    a.line(0x7d8fc0, 2, [gx + d - 2, y, gx + d - 2 + bend * 0.4, y - 80 * k, gx + d - 2 + bend, t]);
    if (k > 0.8) {
      a.poly(0x10142a, [gx + d + bend - 8, t + 4, gx + d + bend, t - 26, gx + d + bend + 8, t + 4]);
      a.poly(0xbfd2f6, [gx + d + bend - 6, t + 3, gx + d + bend, t - 23, gx + d + bend - 1, t + 3]);
    }
  }
  for (const v of [32, 128]) {
    a.line(0x10142a, 8, [gx - 80, y - v, gx + 80, y - v]);
    a.line(0x7d8fc0, 2, [gx - 80, y - v - 2, gx + 80, y - v - 2]);
  }
}

// Khúc cột cẩm thạch đổ: thân có rãnh dọc, đầu phải là mặt cắt, đầu trái gãy; đầu cột chạm lá rơi bên cạnh
function drum(a, rnd) {
  const { x, y, w } = DRUM;
  const h = FLOOR - y;
  const l = x - w / 2;
  const cx = x + w / 2 - 11; // tâm mặt cắt
  const cy = y + h / 2;
  a.ell(0x0f1530, x - 14, FLOOR + 3, w * 0.86, 7, 0.45);
  // Thân: đầu trái gãy lởm chởm
  const { c } = a;
  c.save();
  a.path([l, y, cx, y, cx, y + h, l + 12, y + h, l + 5, y + h * 0.82, l + 13, y + h * 0.66, l + 3, y + h * 0.5, l + 9, y + h * 0.3, l - 1, y + h * 0.16]);
  c.clip();
  a.vgrad([[0, 0xd9e6fb], [0.3, 0xa9bce2], [0.62, 0x6c7eae], [1, 0x343f68]], l - 2, y, w, h);
  // Rãnh: càng gần mép trên dưới càng khít, mỗi rãnh một vệt tối và một gờ sáng
  for (let k = 1; k < 9; k++) {
    const q = cy - Math.cos((Math.PI * k) / 9) * (h / 2);
    const t = Math.sin((Math.PI * k) / 9) * 2.6;
    a.rect(0x3a4672, l, q, cx - l, t, 0.6);
    a.rect(0xe6f0ff, l, q + t, cx - l, 1.2, 0.5 * (1 - k / 11));
  }
  // Vành trơn sát mặt cắt
  a.vgrad([[0, 0xf2f7ff], [0.35, 0xb9caec], [1, 0x46527f]], cx - 15, y, 15, h);
  a.rect(0x3a4672, cx - 17, y, 2, h, 0.7);
  // Nứt và mẻ
  a.line(0x27305a, 2.4, [l + 38, y, l + 43, y + 9, l + 37, y + 17, l + 45, y + 27, l + 42, y + 33]);
  a.line(0x27305a, 1.6, [l + 37, y + 17, l + 28, y + 22]);
  a.poly(0x5a6a9a, [l + 62, y + 20, l + 74, y + 17, l + 79, y + 24, l + 70, y + 30, l + 60, y + 27]);
  a.poly(0x8c9fce, [l + 62, y + 20, l + 74, y + 17, l + 72, y + 21, l + 63, y + 24]);
  c.restore();
  // Mặt cắt: vành răng theo rãnh, lỗ chốt vuông, vết nứt
  a.ell(0x7f92c0, cx, cy, 11, h / 2);
  for (let k = 0; k < 18; k++) {
    const t = (Math.PI * 2 * k) / 18;
    a.ell(0x4a5788, cx + Math.cos(t) * 10.4, cy + Math.sin(t) * (h / 2 - 1.2), 1.1, 1.9);
  }
  a.ell(0xc6d6f4, cx, cy, 8.8, h / 2 - 4);
  a.ell(0xa3b5dc, cx + 1, cy + 2, 6.6, h / 2 - 9);
  a.rect(0x27305a, cx - 3, cy - 5, 6, 9);
  a.line(0x5a6a9a, 1.5, [cx + 2, cy + 4, cx + 1, cy + 11, cx + 4, cy + 17]);
  a.rect(N.white, l, y, cx - l + 2, 3);
  // Rêu phủ trên lưng, rủ xuống
  for (const [d, r] of [[8, 9], [17, 13], [25, 7], [52, 6], [58, 10], [82, 6]]) {
    a.poly(0x2c5c66, [l + d - 6, y, l + d + 7, y, l + d + 3, y + r * 0.7, l + d, y + r]);
    a.poly(0x5f9f8e, [l + d - 6, y, l + d + 7, y, l + d + 1, y + 4]);
  }

  // Đầu cột kiểu Corinth nằm nghiêng
  c.save();
  c.translate(l - 32, FLOOR - 17);
  c.rotate(-0.42);
  a.poly(0x5d6d9a, [-13, 16, 13, 16, 19, -10, -19, -10]);
  for (const [n, yy, r, col] of [[4, 8, 5.5, 0x8296c4], [3, -1, 6.5, 0xa3b5dc]]) {
    for (let k = 0; k < n; k++) {
      const q = (k - (n - 1) / 2) * (r * 1.55);
      a.poly(col, [q - r * 0.7, yy + 8, q - r * 0.85, yy - 1, q, yy - 7, q + r * 0.85, yy - 1, q + r * 0.7, yy + 8]);
      a.line(0x46527f, 1.2, [q, yy + 7, q, yy - 4]);
    }
  }
  for (const k of [-1, 1]) {
    a.circ(0xbfd2f6, k * 17, -8, 5.5);
    a.arc(0x46527f, 1.4, k * 17, -8, 3, 0, 5);
  }
  a.rect(0x8296c4, -22, -17, 44, 7);
  a.rect(0xe6f0ff, -22, -17, 44, 2.6);
  a.poly(0x27305a, [12, -18, 18, -18, 14, -12]);
  c.restore();
  rubble(a, rnd, l - 8, l + 10, FLOOR, 3, 7);
  rubble(a, rnd, x + w / 2 + 2, x + w / 2 + 20, FLOOR, 3, 6);
}

function ruinWall(a, rnd, o, arches, lean) {
  const l = o.x - o.w / 2;
  const r = o.x + o.w / 2;
  const p = [l + 4, o.y + 4, r - 4, o.y + 4];
  const n = 5;
  for (let i = 1; i <= n; i++) p.push(r - 4 + (i % 2 ? 6 : -8) + (lean > 0 ? i * 5 : 0), o.y + ((FLOOR + 4 - o.y) * i) / n);
  for (let i = n; i >= 1; i--) p.push(l + 4 + (i % 2 ? -7 : 8) - (lean < 0 ? i * 5 : 0), o.y + ((FLOOR + 4 - o.y) * i) / n);
  a.ell(0x0f1530, o.x, FLOOR + 4, o.w * 0.6, 9, 0.45);
  wall(a, rnd, p, arches, N.brick);
  for (const x of [l + 21, r - 21]) halfColumn(a, rnd, x, o.y + 16, FLOOR, 24, false);
  slab(a, rnd, l, r, o.y, 17);
}

// Nửa cột áp tường: xếp từng khối đá cùng màu với tường, mòn mép; broken: mất một khúc, lộ gạch bên trong
function halfColumn(a, rnd, x, y0, y1, w, broken) {
  const base = 0x66739f;
  const block = (yy, h, ww, c) => {
    const l = x - ww / 2 + (rnd() - 0.5) * 2;
    a.rect(c, l, yy, ww, h);
    a.rect(mix(c, N.moon, 0.3), l + ww * 0.14, yy, ww * 0.26, h);
    a.rect(mix(c, N.deep, 0.32), l + ww * 0.66, yy, ww * 0.34, h);
    a.rect(mix(c, N.deep, 0.6), l, yy + h - 2, ww, 2);
    if (rnd() > 0.5) { // mẻ một góc
      const s = rnd() > 0.5 ? 1 : -1;
      const e = s > 0 ? l + ww : l;
      a.poly(mix(base, N.deep, 0.5), [e, yy + h - 9, e - s * 6, yy + h - 1, e, yy + h - 1]);
    }
  };
  a.rect(N.deep, x + w / 2, y0 + 6, 6, y1 - y0 - 6, 0.35); // bóng đổ lên tường
  const top = y0 + 15;
  const foot = y1 - 11;
  const n = Math.round((foot - top) / 25);
  const h = (foot - top) / n;
  for (let k = 0; k < n; k++) {
    const yy = top + k * h;
    if (broken && k > 0 && k < 3) {
      a.rect(mix(N.brick, N.deep, 0.45), x - w / 2 + 3, yy, w - 6, h);
      for (let q = 0; q < h; q += 8) a.rect(mix(N.brick, N.deep, 0.7), x - w / 2 + 3, yy + q, w - 6, 2);
      continue;
    }
    block(yy, h, w, mix(base, rnd() > 0.5 ? N.moon : N.deep, rnd() * 0.16));
  }
  if (broken) {
    a.poly(base, [x - w / 2, top + h - 1, x + w / 2, top + h - 1, x + w / 2 - 3, top + h + 6, x + 3, top + h + 3, x - 4, top + h + 9, x - w / 2, top + h + 4]);
    a.poly(mix(base, N.moon, 0.2), [x - w / 2, top + h * 3 + 1, x + w / 2, top + h * 3 + 1, x + w / 2, top + h * 3 - 4, x + 5, top + h * 3 - 10, x - 3, top + h * 3 - 3, x - w / 2 + 2, top + h * 3 - 7]);
  }
  // Đầu cột và chân cột: hai khối đá loe dần, cùng màu tường
  a.poly(mix(base, N.deep, 0.18), [x - w / 2, top, x + w / 2, top, x + w / 2 + 5, y0 + 7, x - w / 2 - 5, y0 + 7]);
  a.rect(mix(base, N.moon, 0.22), x - w / 2 - 7, y0, w + 14, 8);
  a.rect(mix(base, N.deep, 0.5), x - w / 2 - 6, y0 + 8, w + 12, 2);
  a.rect(mix(base, N.moon, 0.12), x - w / 2 - 3, foot, w + 6, 5);
  a.rect(mix(base, N.deep, 0.12), x - w / 2 - 6, foot + 5, w + 12, 7);
}

function arcade(a, rnd) {
  const l = MID.x - MID.w / 2;
  const r = MID.x + MID.w / 2;
  const ul = MID_UP.x - MID_UP.w / 2;
  const ur = MID_UP.x + MID_UP.w / 2;
  a.ell(0x0f1530, MID.x, FLOOR + 4, MID.w * 0.58, 10, 0.45);
  // Tầng trên: hai vòm, bên trái vỡ thành bậc
  wall(a, rnd, [ul + 4, 280, ur - 4, 280, ur - 6, 330, ur + 2, 380, ur - 4, MID.y + 4, ul - 22, MID.y + 4, ul - 14, 430, ul - 2, 416, ul - 6, 370, ul + 8, 340], [[MID_UP.x - 68, MID.y, 92, 136], [MID_UP.x + 68, MID.y, 92, 136]], 0x676690, 15, 38);
  // Tầng dưới: ba vòm
  wall(a, rnd, [l + 4, MID.y + 4, r - 4, MID.y + 4, r + 2, 520, r - 6, 580, r + 4, FLOOR + 4, l - 6, FLOOR + 4, l + 6, 590, l - 2, 530], [-134, 0, 134].map((d) => [MID.x + d, FLOOR + 4, 96, 146]), 0x646390, 15, 38);
  // Nửa cột áp giữa các vòm, có đầu cột
  for (const [xs, y0, y1] of [[[-200, -67, 67, 200].map((d) => MID.x + d), MID.y + 22, FLOOR], [[-134, 0, 134].map((d) => MID_UP.x + d), 296, MID.y - 2]]) {
    xs.forEach((x, k) => halfColumn(a, rnd, x, y0 - 4, y1, y0 > MID.y ? 28 : 24, y0 > MID.y ? k === 3 : k === 0));
  }
  slab(a, rnd, l, r, MID.y, 19);
  slab(a, rnd, ul, ur, MID_UP.y, 19);
  rubble(a, rnd, l + 4, ul - 26, MID.y, 2, 11);
}

function ground(a, rnd, bottom) {
  // Mặt lát đá, rồi vách tường hầm có hàng vòm phía dưới
  a.rect(0x4b5880, -SIDE, FLOOR, W + SIDE * 2, 46);
  for (let i = 0; i < 90; i++) {
    const x = -SIDE + rnd() * (W + SIDE * 2);
    a.rect(rnd() > 0.5 ? 0x5d6d9a : 0x3f4b72, x, FLOOR + [4, 16, 30][i % 3], 40 + rnd() * 70, [11, 13, 15][i % 3], 0.6);
  }
  for (const y of [15, 29]) a.rect(0x2b3558, -SIDE, FLOOR + y, W + SIDE * 2, 2);
  for (let x = -SIDE; x < W + SIDE; x += 86) {
    const k = (x - W / 2) * 0.02;
    a.line(0x2b3558, 2, [x, FLOOR + 5, x + k * 0.4, FLOOR + 15]);
    a.line(0x2b3558, 2, [x + 40 + k * 0.4, FLOOR + 16, x + 40 + k * 0.8, FLOOR + 29]);
    a.line(0x2b3558, 2, [x + k * 0.8, FLOOR + 30, x + k * 1.3, FLOOR + 46]);
  }
  a.rect(N.moon, -SIDE, FLOOR, W + SIDE * 2, 5);
  a.rect(N.lit, -SIDE, FLOOR + 44, W + SIDE * 2, 9);
  a.rect(N.moon, -SIDE, FLOOR + 44, W + SIDE * 2, 3);
  const y0 = FLOOR + 53;
  const arches = [];
  for (let x = 20; x < W + SIDE; x += 154) arches.push([x, bottom + 30, 92, bottom - y0 - 4]);
  a.rect(0x0d1226, -SIDE, y0, W + SIDE * 2, bottom - y0);
  wall(a, rnd, [-SIDE, y0, W + SIDE, y0, W + SIDE, bottom, -SIDE, bottom], arches, 0x3c4368, 16, 40);
  a.vgrad([[0, 0x0d1226, 0.35], [0.4, 0x0d1226, 0.05], [1, 0x6fa6cc, 0.4]], -SIDE, y0, W + SIDE * 2, bottom - y0);
}

function near(a, w, bottom) {
  const rnd = seeded(1999);
  leftStand(a, rnd);
  rightStand(a, rnd);
  arcade(a, rnd);
  ruinWall(a, rnd, WALL_L, [[WALL_L.x, FLOOR + 4, 104, 140]], -1);
  ruinWall(a, rnd, WALL_R, [[WALL_R.x, FLOOR + 4, 84, 146]], 1);
  drum(a, seeded(77));
  ground(a, rnd, bottom);
  steps(a, rnd, -SIDE, L1.x, L1.y, bottom, [80, 700, 104, 176]);
  steps(a, rnd, L1.x, L2.x, L2.y, bottom, [(L1.x + L2.x) / 2, bottom + 30, 96, 260]);
  steps(a, rnd, R1.x, W + SIDE, R1.y, bottom, [R1.x + 190, bottom + 30, 130, 300]);
  a.rect(0x10162e, R1.x, R1.y + 16, 10, FLOOR - R1.y - 16, 0.3);
  rubble(a, rnd, L2.x + 10, L2.x + 80, FLOOR, 5, 17);
  rubble(a, rnd, R1.x - 90, R1.x - 12, FLOOR, 5, 16);
  rubble(a, rnd, 860, 890, FLOOR, 2, 13);
  rubble(a, rnd, 1344, 1364, FLOOR, 2, 12);
  for (const [x, y, n, h] of [[545, FLOOR, 9, 24], [1545, FLOOR, 8, 22], [L1.x + 14, L2.y, 7, 20], [1345, FLOOR, 6, 18], [R1.x + 40, R1.y, 6, 20], [940, MID.y, 5, 15]]) weeds(a, rnd, x, y + 2, n, h);
}

const spot = (o) => ({ x: o.x, y: o.y, w: o.w, thick: o.thick, draw() {} }); // chỗ đứng đã vẽ sẵn trong cảnh

export const colosseum = {
  id: 'colosseum',
  name: 'COLOSSEUM',
  part: 'PART 5',
  tip: 'Chariot Requiem swaps your bodies. Health stays with the body.',
  w: W,
  pad: { x: SIDE, top: TOP, bottom: 900 },
  sky: 0x1b1117,
  farW: 2300, // hai số này chỉ dùng cho trang xem map
  farTop: -200,
  spawns: [540, 1590],
  ground: [[0, L1.y], [L1.x, L1.y], [L1.x, L2.y], [L2.x, L2.y], [L2.x, FLOOR], [R1.x, FLOOR], [R1.x, R1.y], [W, R1.y]],
  plats: [...[WALL_L, MID, MID_UP, WALL_R].map((o) => ({ ...o, thick: 170 })), { ...DRUM, thick: 70 }].map(spot), // tường đá, khúc cột: vật đặc, chặn vật bay
  far,
  near,
  gimmick: requiem,
};
