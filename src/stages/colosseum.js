// COLOSSEUM (phần 5 - Vento Aureo): lòng đấu trường Rome ban đêm, nơi Silver Chariot hoá Requiem (anime tập 33-34).
// File này chỉ vẽ cảnh. Cơ chế (Chariot Requiem tráo xác): requiem.js. Ghi chú đối chiếu: design/ghi-chu/colosseum.md
import { css, seeded } from '../art.js';
import { requiem } from './requiem.js';

const W = 4800;
const FLOOR = 640;
const TOP = -420;
const SIDE = 40;
// Bậc khán đài hai mép
const L1 = { x: 190, y: 430 };
const L2 = { x: 390, y: 535 };
const R1 = { x: W - 330, y: 520 };
// Chỗ đứng dựng sẵn trong cảnh
const WALL_L = { x: 1990, y: 468, w: 250 };
const MID = { x: 2420, y: 458, w: 430 };
const MID_UP = { x: 2450, y: 276, w: 300 };
const WALL_R = { x: 2960, y: 455, w: 220 };
// Tường chống xiên vỡ thành bậc (ASBR, anime): mỗi bậc { lệch x theo chiều s, y, w }
const BUTTS = [{ x: 560, s: 1 }, { x: 4310, s: -1 }];
const STEPS = [{ d: -78, y: 452, w: 84 }, { d: 6, y: 520, w: 84 }, { d: 88, y: 582, w: 80 }];
const BLOCKS = [{ x: 820, y: 548, w: 230 }, { x: 3240, y: 548, w: 210 }]; // bệ tường thấp phủ phiến đá (Golden Spirit)
const HOUSE = { x: 1255, y: 440, w: 450 }; // khối nhà mái dốc có ba vòm (ASBR)
const HOUSE_UP = { x: 1255, y: 290, w: 156 };
const SLABS = [{ x: 1660, y: 596, w: 180 }, { x: 2760, y: 596, w: 180 }]; // phiến đá đổ (anime)
const GATE = { x: 3705, y: 300, w: 262 }; // cổng vòm bít gạch (Eyes of Heaven)
const SHOULDERS = [{ x: 3466, y: 452, w: 80 }, { x: 3928, y: 452, w: 72 }];
const SPIKES = 4085; // hàng song sắt, dưới chân là hoa của Narancia (anime tập 35)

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

// Phiến đá hộp nằm chồng, vài khối vỡ bên cạnh
function slabs(a, rnd, o) {
  const box = (x, y, w, h, k) => {
    a.poly(mix(N.mid, N.deep, k), [x - w / 2, y, x + w / 2, y, x + w / 2 - 2, y + h, x - w / 2 + 3, y + h]);
    for (let i = 0; i < w / 12; i++) a.rect(rnd() > 0.5 ? mix(N.mid, N.moon, 0.2) : mix(N.mid, N.deep, 0.35), x - w / 2 + 4 + rnd() * (w - 26), y + 9 + rnd() * (h - 14), 6 + rnd() * 14, 2.4, 0.7);
    a.poly(N.deep, [x + w / 2 - 16, y + 6, x + w / 2, y, x + w / 2 - 2, y + h, x + w / 2 - 16, y + h], 0.35);
    slab(a, rnd, x - w / 2, x + w / 2, y, 11);
  };
  a.ell(0x0f1530, o.x + 6, FLOOR + 3, o.w * 0.72, 8, 0.45);
  box(o.x, o.y, o.w, FLOOR + 4 - o.y, 0.1);
  box(o.x + 10, o.y - 30, 118, 30, 0);
  a.line(N.deep, 2.4, [o.x - 40, o.y + 12, o.x - 34, o.y + 26, o.x - 42, FLOOR]);
  a.poly(N.mid, [o.x + o.w / 2 + 6, FLOOR + 3, o.x + o.w / 2 + 16, FLOOR - 25, o.x + o.w / 2 + 52, FLOOR - 28, o.x + o.w / 2 + 64, FLOOR + 3]);
  a.poly(N.moon, [o.x + o.w / 2 + 16, FLOOR - 25, o.x + o.w / 2 + 52, FLOOR - 28, o.x + o.w / 2 + 46, FLOOR - 19, o.x + o.w / 2 + 20, FLOOR - 17]);
}

// Tường chống xiên: đỉnh vỡ thành ba bậc, mặt hứng trăng
function buttress(a, rnd, { x, s }) {
  const X = (d) => x + s * d;
  a.ell(0x0f1530, x, FLOOR + 4, 160, 9, 0.45);
  const p = [X(-120), 456, X(-36), 456, X(-32), 484, X(-26), 524, X(48), 524, X(52), 552, X(54), 586, X(128), 586, X(134), FLOOR + 4, X(-124), FLOOR + 4, X(-116), 560];
  wall(a, rnd, p, [], 0x55628f, 17, 44);
  a.c.save();
  a.path(p);
  a.c.clip();
  a.poly(N.deep, [X(-130), 440, X(-96), 440, X(-88), 520, X(-100), FLOOR + 4, X(-140), FLOOR + 4], 0.4); // bên khuất trăng
  for (const [d, y] of [[-36, 456], [48, 524], [128, 586]]) a.poly(N.moon, [X(d - 13), y, X(d + 8), y, X(d + 10), y + 70, X(d - 7), y + 64], 0.4);
  a.line(N.deep, 2.6, [X(-60), 470, X(-54), 512, X(-66), 548, X(-50), 600], 0.8);
  a.line(N.deep, 2, [X(20), 534, X(12), 566, X(24), 604], 0.7);
  a.c.restore();
  for (const q of STEPS) slab(a, rnd, X(q.d) - q.w / 2, X(q.d) + q.w / 2, q.y, 15);
  rubble(a, rnd, X(136) - 20, X(136) + 30, FLOOR, 4, 13);
}

function lowBlock(a, rnd, o) {
  const [l, r] = [o.x - o.w / 2, o.x + o.w / 2];
  a.ell(0x0f1530, o.x, FLOOR + 4, o.w * 0.58, 8, 0.45);
  wall(a, rnd, [l + 8, o.y + 8, r - 8, o.y + 8, r - 4, FLOOR + 4, l + 4, FLOOR + 4], [], N.brick, 14, 36);
  slab(a, rnd, l, r, o.y, 18);
  rubble(a, rnd, l - 14, l + 14, FLOOR, 3, 9);
}

// Khối nhà gạch mái ngói dốc, ba cửa vòm tối, phía trên còn sót một ô tường có cửa sổ hắt sáng cam (ASBR)
function house(a, rnd) {
  const [l, r] = [1040, 1470];
  a.ell(0x0f1530, HOUSE.x, FLOOR + 4, 250, 10, 0.45);
  wall(a, rnd, [1180, 300, 1196, 288, 1244, 296, 1264, 280, 1330, 290, 1334, 360, 1326, 400, 1334, 446, 1176, 446, 1184, 390], [[1255, 446, 72, 104]], 0x5f6392, 15, 38);
  a.arch(0x10142a, 1259, 446, 62, 96);
  a.arch(0xa65c2a, 1262, 446, 50, 88);
  a.arch(0xd98a48, 1268, 446, 34, 76, 0.7);
  slab(a, rnd, HOUSE_UP.x - HOUSE_UP.w / 2, HOUSE_UP.x + HOUSE_UP.w / 2, HOUSE_UP.y, 15);
  const doors = [1125, 1255, 1385].map((x) => [x, FLOOR + 4, 80, 128]);
  for (const [x, y, w, h] of doors) a.arch(0x0d1226, x, y, w + 4, h + 4);
  wall(a, rnd, [l, 466, r, 466, r + 3, FLOOR + 4, l - 3, FLOOR + 4], doors, 0x646390, 15, 38);
  // mái ngói tím hồng, dốc về phía trước
  const y = HOUSE.y;
  a.poly(0x4a3d62, [l - 26, 478, r + 26, 478, r + 22, 488, l - 22, 488]);
  a.poly(0x8a6f94, [HOUSE.x - HOUSE.w / 2, y, HOUSE.x + HOUSE.w / 2, y, r + 26, 480, l - 26, 480]);
  for (let i = 0; i <= 30; i++) {
    const t = i / 30;
    const [x0, x1] = [HOUSE.x + (t - 0.5) * HOUSE.w, l - 26 + t * (r - l + 52)];
    a.line(0x5b4a72, 2.4, [x0, y + 4, x1, 480]);
    if (i < 30) a.line(0xb79ab8, 2, [x0 + 6, y + 5, x1 + 7, 478], 0.6);
  }
  for (const k of [0.36, 0.7]) a.line(0x5b4a72, 1.6, [HOUSE.x - HOUSE.w / 2 - 38 * k, y + 40 * k, HOUSE.x + HOUSE.w / 2 + 38 * k, y + 40 * k], 0.8);
  a.poly(0x2b2744, [1086, 456, 1118, 452, 1128, 470, 1098, 474]); // chỗ mái thủng
  a.rect(N.moon, HOUSE.x - HOUSE.w / 2, y, HOUSE.w, 6);
  a.rect(N.white, HOUSE.x - HOUSE.w / 2, y, HOUSE.w, 3);
  rubble(a, rnd, l - 30, l, FLOOR, 4, 12);
}

// Cổng vòm lớn đã bít gạch, đá khối to nứt nẻ, đỉnh vỡ (Eyes of Heaven)
function gate(a, rnd) {
  const x = GATE.x;
  a.ell(0x0f1530, x, FLOOR + 4, 300, 11, 0.45);
  const p = [3424, FLOOR + 4, 3428, 458, 3506, 458, 3518, 404, 3556, 356, 3578, 306, 3834, 306, 3852, 352, 3892, 400, 3892, 458, 3962, 458, 3966, FLOOR + 4];
  // gạch bít trong lòng vòm, sẫm và lùi vào
  a.c.save();
  a.path(archPts(x, FLOOR + 4, 232, 252));
  a.c.clip();
  courses(a, rnd, x - 118, 380, 236, 270, 0x47496f, 13, 30);
  a.vgrad([[0, 0x0d1226, 0.55], [0.4, 0x0d1226, 0.12], [1, 0x0d1226, 0.3]], x - 118, 380, 236, 270);
  a.poly(0x0d1226, [x + 42, 470, x + 66, 462, x + 78, 482, x + 60, 500, x + 40, 494]); // vài viên rơi mất
  a.c.restore();
  wall(a, rnd, p, [[x, FLOOR + 4, 232, 252]], 0x5d668f, 40, 92);
  a.c.save();
  a.path(p);
  a.c.clip();
  for (const q of [[3470, 470, 3478, 520, 3462, 560, 3474, 620], [3868, 380, 3858, 430, 3874, 470, 3862, 540, 3876, 600], [3620, 312, 3612, 340, 3628, 366], [3930, 470, 3936, 520, 3924, 560]]) {
    a.line(N.deep, 3.4, q, 0.85);
    a.line(N.moon, 1.4, q.map((v, i) => (i % 2 ? v : v + 3)), 0.5);
  }
  a.c.restore();
  slab(a, rnd, GATE.x - GATE.w / 2, GATE.x + GATE.w / 2, GATE.y, 18);
  for (const o of SHOULDERS) slab(a, rnd, o.x - o.w / 2, o.x + o.w / 2, o.y, 16);
  rubble(a, rnd, 3520, 3570, FLOOR, 4, 14);
  rubble(a, rnd, 3830, 3900, FLOOR, 5, 15);
}

function bar(a, x, y, h, w = 7) {
  a.line(0x10142a, w, [x, y, x, y - h]);
  a.line(0x7d8fc0, w * 0.28, [x - w * 0.28, y, x - w * 0.28, y - h]);
  a.poly(0x10142a, [x - w, y - h + 3, x, y - h - w * 3.4, x + w, y - h + 3]);
  a.poly(N.moon, [x - w * 0.7, y - h + 2, x, y - h - w * 2.9, x - w * 0.1, y - h + 2]);
}

// Song sắt nhọn nơi Narancia chết, dây leo và hoa trắng Giorno trồng phủ quanh
function flowers(a, rnd) {
  const x = SPIKES;
  for (let i = -3; i <= 3; i++) bar(a, x + i * 22, FLOOR, 150 + (i % 2) * 6);
  for (const v of [34, 128]) {
    a.line(0x10142a, 8, [x - 82, FLOOR - v, x + 82, FLOOR - v]);
    a.line(0x7d8fc0, 2, [x - 82, FLOOR - v - 2, x + 82, FLOOR - v - 2]);
  }
  const leaf = (px, py, r, t) => {
    const q = (d, l) => [px + Math.cos(t + d) * l, py + Math.sin(t + d) * l];
    a.poly(rnd() > 0.5 ? 0x3f8a5e : 0x2c6a56, [...q(0, r * 1.5), ...q(0.8, r * 0.8), ...q(1.7, r), ...q(2.8, r * 0.6), ...q(-2.8, r * 0.6), ...q(-1.7, r), ...q(-0.8, r * 0.8)]);
  };
  for (const [x0, top, sw] of [[-66, 96, 18], [-28, 132, -14], [12, 116, 20], [44, 74, -12], [70, 104, 10]]) {
    const pts = [];
    for (let k = 0; k <= 12; k++) pts.push(x + x0 + Math.sin(k * 0.75) * sw, FLOOR - (top * k) / 12);
    a.line(0x2c6a56, 3.4, pts);
    for (let k = 0; k <= 12; k++) for (let j = 0; j < 2; j++) leaf(pts[k * 2] + (rnd() - 0.5) * 20, pts[k * 2 + 1] + (rnd() - 0.5) * 10, 5 + rnd() * 4, rnd() * 6);
  }
  for (let i = 0; i < 26; i++) leaf(x - 90 + rnd() * 180, FLOOR - 2 - rnd() * 16, 6 + rnd() * 4, rnd() * 6);
  for (const [dx, dy, r] of [[-70, 60, 10], [-50, 24, 12], [-24, 90, 11], [-8, 42, 13], [8, 14, 11], [22, 104, 9], [30, 60, 12], [52, 28, 12], [62, 82, 10], [-34, 124, 8], [80, 12, 10], [-86, 10, 9]]) {
    const [px, py] = [x + dx, FLOOR - dy];
    const t0 = rnd() * 6;
    for (let k = 0; k < 5; k++) {
      const t = t0 + (k * Math.PI * 2) / 5;
      a.ell(0xc9d6ee, px + Math.cos(t) * r * 0.62 + 1, py + Math.sin(t) * r * 0.62 + 1.5, r * 0.52, r * 0.52);
      a.ell(0xffffff, px + Math.cos(t) * r * 0.6, py + Math.sin(t) * r * 0.6, r * 0.46, r * 0.46);
    }
    a.circ(0xe8d47a, px, py, r * 0.24);
  }
}

// Lan can sau sàn: trụ đá thấp xen song sắt nhọn, dưới là gờ miệng hố hầm (anime)
function railing(a, rnd) {
  const [l, r] = [L2.x - 10, R1.x + 40];
  courses(a, rnd, l, 568, r - l, FLOOR - 564, 0x36426a, 17, 48);
  a.vgrad([[0, 0x0d1226, 0], [1, 0x0d1226, 0.45]], l, 568, r - l, FLOOR - 564);
  a.rect(0x5a6c9c, l, 556, r - l, 14);
  a.rect(N.lit, l, 556, r - l, 4);
  for (let x = 420; x < r; x += 230) {
    for (let i = 1; i < 9; i++) bar(a, x + 50 + i * 20, 556, 58, 4.4);
    for (const y of [508, 546]) a.line(0x10142a, 5, [x + 50, y, x + 236, y]);
    a.rect(0x46557f, x, 494, 50, 64);
    a.rect(0x5d6d9a, x, 494, 18, 64);
    a.rect(0x2c365c, x + 38, 494, 12, 64);
    a.poly(0x7f93c4, [x - 6, 482, x + 54, 480 + rnd() * 5, x + 56, 495, x - 6, 495]);
    a.rect(N.moon, x - 6, 482, 58, 3.5);
    if (rnd() > 0.5) a.poly(0x2c5c66, [x + 4, 482, x + 34, 482, x + 28, 492, x + 18, 489, x + 12, 499]); // rêu
  }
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
  for (let i = 0; i < 190; i++) {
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

// Phần dưới cùng, chỉ thấy lúc camera lùi xa: các tầng hầm dưới sân đấu, từng dãy tường cụt đỉnh hứng trăng, sương dâng (anime tập 33)
const BELOW = { top: 896, bottom: 1790, paint: below };
function below(a) {
  const rnd = seeded(333);
  const [l, w] = [-SIDE, W + SIDE * 2];
  a.rect(0x0d1226, l, 890, w, 900);
  const piers = []; // nối tiếp chân các vòm của vách hầm phía trên
  for (let x = 20; x < W + SIDE; x += 154) piers.push([x, 1040, 92, 400]);
  a.c.save();
  a.c.beginPath();
  a.c.rect(l, 890, w, 150);
  a.c.clip();
  wall(a, rnd, [l, 700, l + w, 700, l + w, 1040, l, 1040], piers, 0x343c62, 16, 40);
  a.vgrad([[0, 0x6fa6cc, 0.4], [1, 0x6fa6cc, 0.12]], l, 890, w, 150);
  // chân hai khối tường ở mép map, ô vòm nối xuống từ cảnh gần
  for (const [x0, x1, ax, aw] of [[l, L2.x, (L1.x + L2.x) / 2, 96], [R1.x, l + w, R1.x + 190, 130]]) {
    wall(a, rnd, [x0, 700, x1, 700, x1, 1040, x0, 1040], [], 0x343a62, 18, 46);
    a.rect(0x0d1226, ax - aw / 2, 880, aw, 160);
    a.vgrad([[0, 0x6fa6cc, 0], [1, 0x6fa6cc, 0.16]], x0, 890, x1 - x0, 150);
  }
  a.c.restore();
  a.vgrad([[0, 0x2a3658], [1, 0x3c4c74]], l, 1036, w, 70);
  for (let i = 0; i < 60; i++) rubble(a, rnd, l + rnd() * w, l + rnd() * w, 1070, 1, 15);
  // [đỉnh tường, chân tường, vòm rộng, cao, cách nhau, cao hàng gạch]
  for (const [y0, y1, aw, ah, gap, row] of [[1086, 1360, 120, 180, 270, 20], [1390, 1800, 180, 270, 400, 27]]) {
    const top = []; // đỉnh tường mòn, chỗ cao chỗ thấp
    for (let x = l; x < l + w; x += 60 + rnd() * 90) top.push(x, y0 + rnd() * rnd() * 74);
    top.push(l + w, y0 + 20);
    const holes = [];
    for (let x = l + gap * 0.6; x < l + w; x += gap) holes.push([x, y1 + 4, aw, ah]);
    a.rect(0x0b0f20, l, y0 + 80, w, y1 - y0 - 80);
    wall(a, rnd, [...top, l + w, y1, l, y1], holes, 0x4a5580, row, row * 2.5);
    for (const [c, t, dy] of [[N.mid, 26, 12], [N.moon, 14, 5], [N.white, 4, 1]]) a.line(c, t, top.map((v, i) => (i % 2 ? v + dy : v)));
    a.vgrad([[0, 0x7fb6dc, 0], [1, 0x7fb6dc, 0.34]], l, y1 - 130, w, 130);
    a.vgrad([[0, 0x4b608c], [1, 0x34446c]], l, y1, w, 60);
  }
}

function near(a, w, bottom) {
  const rnd = seeded(1999);
  railing(a, seeded(41));
  leftStand(a, rnd);
  rightStand(a, rnd);
  arcade(a, rnd);
  ruinWall(a, rnd, WALL_L, [[WALL_L.x, FLOOR + 4, 104, 140]], -1);
  ruinWall(a, rnd, WALL_R, [[WALL_R.x, FLOOR + 4, 84, 146]], 1);
  const add = seeded(78);
  for (const o of BUTTS) buttress(a, add, o);
  for (const o of BLOCKS) lowBlock(a, add, o);
  house(a, add);
  gate(a, add);
  flowers(a, add);
  for (const o of SLABS) slabs(a, add, o);
  ground(a, rnd, bottom);
  steps(a, rnd, -SIDE, L1.x, L1.y, bottom, [80, 700, 104, 176]);
  steps(a, rnd, L1.x, L2.x, L2.y, bottom, [(L1.x + L2.x) / 2, bottom + 30, 96, 260]);
  steps(a, rnd, R1.x, W + SIDE, R1.y, bottom, [R1.x + 190, bottom + 30, 130, 300]);
  a.rect(0x10162e, R1.x, R1.y + 16, 10, FLOOR - R1.y - 16, 0.3);
  rubble(a, rnd, L2.x + 6, L2.x + 40, FLOOR, 4, 15);
  rubble(a, rnd, R1.x - 28, R1.x - 8, FLOOR, 3, 14);
  rubble(a, rnd, 2160, 2190, FLOOR, 2, 13);
  rubble(a, rnd, 3080, 3110, FLOOR, 3, 12);
  for (const [x, y, n, h] of [[700, FLOOR, 7, 22], [986, FLOOR, 8, 24], [1530, FLOOR, 9, 24], [1840, FLOOR, 8, 22], [2170, FLOOR, 6, 18], [3110, FLOOR, 7, 20], [3390, FLOOR, 8, 24], [3985, FLOOR, 6, 20], [L1.x + 14, L2.y, 7, 20], [R1.x + 40, R1.y, 6, 20], [2240, MID.y, 5, 15], [3480, 452, 4, 14]]) weeds(a, rnd, x, y + 2, n, h);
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
  cuts: [2140], // cảnh gần cắt làm hai ảnh ở đây (điện thoại không nhận ảnh rộng quá 4096)
  below: BELOW,
  farW: 4960, // hai số này chỉ dùng cho trang xem map
  farTop: -750,
  spawns: [2112, 3132],
  ground: [[0, L1.y], [L1.x, L1.y], [L1.x, L2.y], [L2.x, L2.y], [L2.x, FLOOR], [R1.x, FLOOR], [R1.x, R1.y], [W, R1.y]],
  plats: [ // tường đá, phiến đá: vật đặc, chặn vật bay
    ...[WALL_L, MID, MID_UP, WALL_R, HOUSE, HOUSE_UP, GATE, ...SHOULDERS].map((o) => ({ ...o, thick: 150 })),
    ...BLOCKS.map((o) => ({ ...o, thick: 90 })),
    ...BUTTS.flatMap(({ x, s }) => STEPS.map((q) => ({ x: x + s * q.d, y: q.y, w: q.w, thick: FLOOR - q.y }))),
    ...SLABS.flatMap((o) => [o, { x: o.x + 10, y: o.y - 30, w: 118, thick: 70 }]),
  ].map(spot),
  far,
  near,
  gimmick: requiem,
};
