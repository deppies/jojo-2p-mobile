// DIO'S CASTLE (phần 1 - Phantom Blood): lâu đài ở Windknight's Lot, trận Jonathan đấu Dio.
// Cả map nằm trong lâu đài: trái là phòng ghế dài, giữa là phòng lớn có ba vòm mở ra ban công, phải là phòng lò sưởi và cầu thang.
// Màu theo anime tập 7, 8. Ghi chú đối chiếu: design/ghi-chu/lau-dai-dio.md. Bản phác thảo: design/phac-thao-lau-dai.html
import { css, seeded } from '../art.js';
import { castleout } from './castleout.js';

const W = 4800;
const FLOOR = 640;
const SIDE = 40;
const CEIL = -190;
const BACK = 604; // chỗ tường gặp sàn; người chơi đứng ở FLOOR, trước đồ đạc
const LIP = 730; // mép trước của sàn
const ML = 1500; // phòng lớn: từ đây
const MR = 3300; // tới đây
const ARCHES = [1930, 2400, 2870];
const SPRING = 300; // chỗ vòm bắt đầu cong
const PILLARS = [2165, 2635];

const mix = (a, b, t) => {
  const f = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
};
const dark = (c, k = 0.35) => mix(c, 0x0c0818, k);
const lite = (c, k = 0.22) => mix(c, 0xf4e8ff, k);

// Tô và kẻ theo chuỗi đường SVG
const fill = (a, col, d, al = 1) => {
  a.c.fillStyle = css(col, al);
  a.c.fill(new Path2D(d));
};
const pen = (a, col, w, d, al = 1) => {
  a.c.strokeStyle = css(col, al);
  a.c.lineWidth = w;
  a.c.stroke(new Path2D(d));
};
const clip = (a, d, draw) => {
  a.c.save();
  a.c.clip(new Path2D(d));
  draw();
  a.c.restore();
};
const rhomb = (x, y, w, h) => `M${x} ${y - h}L${x + w} ${y}L${x} ${y + h}L${x - w} ${y}Z`;
const disc = (x, y, r, q = r) => `M${x - r} ${y}a${r} ${q} 0 1 0 ${r * 2} 0a${r} ${q} 0 1 0 ${-r * 2} 0Z`;
const archD = (x, base, w, h) => `M${x - w / 2} ${base}V${base - h + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w / 2} ${base - h + w / 2}V${base}Z`;
function pool(a, color, x, y, rx, ry, al) {
  a.c.save();
  a.c.translate(x, y);
  a.c.scale(1, ry / rx);
  a.glow(color, 0, 0, rx, al);
  a.c.restore();
}
function spiral(a, col, w, x, y, r, s) {
  let d = `M${x + s * r} ${y}`;
  for (let i = 1; i <= 44; i++) {
    const t = i * 0.3;
    const q = r * (1 - i / 48);
    d += `L${x + s * Math.cos(t) * q} ${y - Math.sin(t) * q}`;
  }
  pen(a, col, w, d);
}
// Hình chữ nhật hai tông: mép trên và trái sáng, mép dưới và phải tối
function slab(a, col, x, y, w, h, e = 3) {
  a.rect(dark(col, 0.45), x, y, w, h);
  a.rect(lite(col), x, y, w - e, h - e);
  a.rect(col, x + e, y + e, w - e * 2, h - e * 2);
}
// Ô tường lõm vào: mép trên và trái tối, mép dưới và phải sáng
function sunk(a, col, x, y, w, h, e = 4) {
  a.rect(lite(col, 0.14), x, y, w, h);
  a.rect(dark(col, 0.5), x, y, w - e, h - e);
  a.rect(dark(col, 0.16), x + e, y + e, w - e * 2, h - e * 2);
}

const STONE = 0x8d87ad; // đá xám tím nhạt của vòm
const GOLD = 0xb99437;
const FIRE = [0xff7a1c, 0xffb23a, 0xfff0a8];

// ---------- Trời và ban công ----------
const SKY = [[0, 0x2a1a66], [0.45, 0x4a2a94], [0.8, 0x6a3bb0], [1, 0x8450b8]];

// Mây anime: thân dẹt, mép nhọn hai đầu, bụng tối
function cloud(a, x, y, s, col = 0x7484d0) {
  const d = (dy, k) => `M${x} ${y + dy}l${60 * s} ${-14 * s * k}q${20 * s} ${-34 * s * k} ${60 * s} ${-22 * s * k}q${30 * s} ${-26 * s * k} ${70 * s} ${-6 * s * k}l${50 * s} ${18 * s * k}l${70 * s} ${8 * s}l${-80 * s} ${12 * s}l${-60 * s} ${2 * s}l${-50 * s} ${14 * s}l${-60 * s} ${-10 * s}Z`;
  fill(a, col, d(0, 1), 0.85);
  fill(a, dark(col, 0.3), d(4 * s, 0.35), 0.6);
}
function moon(a, x, y, r) {
  a.glow(0xb9c4ff, x, y, r * 3.4, 0.5);
  a.circ(0xe9efff, x, y, r);
  clip(a, disc(x, y, r), () => {
    a.circ(0xc4d0f4, x + r * 0.18, y + r * 0.16, r * 0.98);
    a.circ(0xe4ebff, x - r * 0.12, y - r * 0.1, r * 0.92);
    for (const [dx, dy, q] of [[-0.35, -0.3, 0.22], [0.28, 0.1, 0.17], [-0.1, 0.42, 0.14], [0.35, -0.42, 0.1], [-0.55, 0.2, 0.1]]) a.ell(0xb3c1ea, x + dx * r, y + dy * r, q * r, q * r * 0.8, 0.7);
  });
}
// Tháp lâu đài xanh lục lam mái nhọn
function spire(a, x, base, w, h, roof, col = 0x2c5a72) {
  const top = base - h;
  a.rect(col, x - w / 2, top, w, h);
  a.rect(dark(col, 0.35), x + w * 0.12, top, w * 0.38, h);
  a.rect(lite(col, 0.14), x - w / 2, top, w * 0.09, h);
  for (let y = top + 44, k = 0; y < base; y += 26, k++) for (let q = x - w / 2 + (k % 2) * 22; q < x + w / 2 - 8; q += 44) a.rect(dark(col, 0.28), q, y, 22, 2, 0.8);
  a.rect(dark(col, 0.5), x - w * 0.6, top + 18, w * 1.2, 12);
  a.rect(lite(col, 0.16), x - w * 0.6, top, w * 1.2, 18);
  a.rect(dark(col, 0.2), x + w * 0.12, top, w * 0.48, 18);
  const tile = 0x1d3f63;
  fill(a, tile, `M${x - w * 0.66} ${top}Q${x - w * 0.2} ${top - roof * 0.4} ${x} ${top - roof}Q${x + w * 0.2} ${top - roof * 0.4} ${x + w * 0.66} ${top}Z`);
  fill(a, dark(tile, 0.4), `M${x + w * 0.1} ${top}Q${x + w * 0.08} ${top - roof * 0.4} ${x} ${top - roof}Q${x + w * 0.2} ${top - roof * 0.4} ${x + w * 0.66} ${top}Z`);
  for (let k = 1; k < 6; k++) pen(a, dark(tile, 0.3), 2, `M${x - w * 0.6 * (1 - k / 6.4)} ${top - (roof * k) / 8}h${w * 1.2 * (1 - k / 6.4)}`, 0.6);
  a.line(dark(tile, 0.3), 4, [x, top - roof + 4, x, top - roof - 40]);
  a.circ(GOLD, x, top - roof - 42, 5);
  for (let y = top + 84; y < base - 120; y += 150) {
    a.arch(dark(col, 0.7), x - w * 0.12, y + 54, w * 0.2, 60);
    a.arch(0xf0a848, x - w * 0.12, y + 54, w * 0.13, 52, 0.85);
  }
}

// Ngọn lửa đứng yên trong ảnh; phần lay động vẽ thêm trong ambient
function flameArt(a, x, y, s) {
  a.glow(0xff8a2c, x, y - 40 * s, 120 * s, 0.55);
  a.ell(FIRE[0], x, y - 4 * s, 24 * s, 9 * s);
}
const LIPS = (x) => 558 + 18 * ((x - 2400) / 700) ** 2; // chân tường gạch ban công, cong nhẹ
const BRAZIERS = ARCHES.flatMap((c) => [c - 88, c + 88]).map((x) => ({ x, y: LIPS(x) - 112, s: 0.8 }));

function brazier(a, { x, y, s }) {
  const h = 84;
  const b = y + 28 + h;
  const c = 0x7a4a34;
  pool(a, 0xff9a3c, x, b + 14, 120, 24, 0.55);
  a.rect(c, x - 22, b - h, 44, h);
  a.rect(dark(c), x + 6, b - h, 16, h);
  fill(a, 0x1c1016, rhomb(x - 2, b - h / 2, 13, 22));
  fill(a, lite(c, 0.2), `M${x - 22} ${b - h}L${x - 32} ${b - h - 20}V${b - h - 30}H${x + 32}V${b - h - 20}L${x + 22} ${b - h}Z`);
  fill(a, dark(c, 0.15), `M${x - 22} ${b - h}L${x - 32} ${b - h - 20}H${x + 32}L${x + 22} ${b - h}Z`);
  a.rect(0xffc060, x - 28, b - h - 31, 56, 4);
  flameArt(a, x, y, s);
}
function balcony(a) {
  a.vgrad(SKY, 1700, 120, 1400, 400);
  const rnd = seeded(88);
  for (let i = 0; i < 70; i++) a.circ(0xdfe4ff, 1740 + rnd() * 1320, 135 + rnd() * 190, 0.8 + rnd() * 1.1, 0.35 + rnd() * 0.5);
  moon(a, 2462, 236, 56);
  for (const [x, y, s] of [[1795, 260, 0.7], [1905, 380, 0.6], [2262, 320, 0.55], [2350, 396, 0.7], [2745, 240, 0.7], [2830, 366, 0.6]]) cloud(a, x, y, s);
  fill(a, 0x33246c, 'M1700 470Q1820 430 1950 456T2200 452T2450 444T2700 460T2950 446T3100 456V600H1700Z');
  fill(a, 0x261a54, 'M1700 492Q1900 466 2100 488T2500 478T2900 490T3100 480V600H1700Z');
  // tường gạch thấp
  const H = 62;
  const row = (dy) => { const p = []; for (let x = 1700; x <= 3100; x += 50) p.push(x, LIPS(x) + dy); return p; };
  const band = (y0, y1, col) => { const p = row(y0); const q = row(y1); for (let i = q.length - 2; i >= 0; i -= 2) p.push(q[i], q[i + 1]); a.poly(col, p); };
  band(-H, 0, 0x3a2230);
  for (let k = 0; k < 3; k++) {
    for (let x = 1700 - (k % 2) * 28; x < 3100; x += 56) {
      const y = LIPS(x + 27) - H + 13 + k * 17;
      a.rect(mix(0x6e4038, 0x553040, rnd()), x + 2, y, 52, 14.5);
      a.rect(0x93584a, x + 2, y, 52, 2.5, 0.7);
    }
  }
  band(-H - 2, -H + 11, 0xa06a50);
  band(-H + 8, -H + 13, 0x5c3436);
  // sàn ban công
  const base = row(0);
  a.poly(0x3f6f74, [...base, 3100, BACK, 1700, BACK]);
  for (let x = 1720; x < 3100; x += 90) a.line(0x274c56, 2, [2400 + (x - 2400) * 0.95, LIPS(x), x, BACK]);
  a.line(0x274c56, 2, [1700, 588, 3100, 588]);
  band(0, 7, 0x1f3d48);
  for (const b of BRAZIERS) brazier(a, b);
}

// ---------- Phòng lớn ----------
function friezes(a, x0, x1) {
  a.rect(0x2d2716, x0, -130, x1 - x0, 74);
  for (let x = x0 + 34; x < x1; x += 52) {
    pen(a, 0x94822f, 3.4, `M${x} -60V-104M${x} -62C${x - 6} -84 ${x - 14} -96 ${x - 22} -98M${x} -62C${x + 6} -84 ${x + 14} -96 ${x + 22} -98`);
    pen(a, 0x665822, 3, `M${x} -60C${x - 12} -72 ${x - 20} -74 ${x - 24} -72M${x} -60C${x + 12} -72 ${x + 20} -74 ${x + 24} -72M${x - 24} -120q24 20 48 0`);
  }
  a.rect(0x8d92c8, x0, -58, x1 - x0, 54);
  a.rect(0x2f2f7c, x0, -53, x1 - x0, 44);
  for (let x = x0 + 40; x < x1 - 10; x += 74) {
    fill(a, 0x8d92c8, rhomb(x, -31, 29, 21));
    fill(a, 0xa83a68, rhomb(x, -31, 24, 17));
    fill(a, 0xd4628c, `M${x} -48L${x + 24} -31H${x - 24}Z`, 0.65);
    fill(a, 0x5c1c48, rhomb(x, -31, 11, 8));
    a.rect(0x8d92c8, x + 35, -53, 4, 44);
  }
  a.rect(0x1a1640, x0, -4, x1 - x0, 6, 0.7);
}
function pilaster(a, x) {
  slab(a, STONE, x - 44, CEIL, 88, BACK - CEIL + 14, 5);
  a.rect(dark(STONE, 0.22), x + 14, CEIL, 25, BACK - CEIL);
  sunk(a, 0x5a5480, x - 28, -40, 56, 190);
  fill(a, 0x8e7a30, rhomb(x, 55, 21, 62));
  fill(a, 0xc7ad4c, `M${x} -7L${x - 21} 55L${x} 117Z`);
  a.rect(0x5d4c18, x - 28, 180, 56, 330);
  a.rect(0xa98b34, x - 24, 184, 48, 322);
  a.rect(0x8b7028, x + 6, 184, 18, 322);
  a.ell(0xd9d6ec, x, 330, 21, 38);
  a.rect(0x8b7028, x - 3, 304, 6, 52);
  a.rect(0x8b7028, x - 12, 316, 24, 6);
  slab(a, STONE, x - 56, BACK - 40, 112, 54, 5);
}
function mainHall(a) {
  // trần tối, gân vòm
  a.vgrad([[0, 0x120d24], [1, 0x2b2044]], ML, CEIL, MR - ML, 64);
  for (let x = ML + 90; x < MR; x += 180) { a.rect(0x4b3f6b, x - 7, CEIL, 14, 62); a.rect(0x2a2146, x + 2, CEIL, 5, 62); }
  // tường vân sóng: vòng đồng tâm quanh từng vòm, gặp nhau ở giữa hai vòm
  a.rect(0x352a1a, ML, -4, MR - ML, SPRING + 4);
  ARCHES.forEach((c, i) => {
    const x0 = i ? c - 235 : ML;
    const x1 = i < 2 ? c + 235 : MR;
    clip(a, `M${x0} -4H${x1}V${SPRING}H${x0}Z`, () => {
      for (let r = 238; r < 820; r += 34) {
        const k = 1 + 0.06 * Math.sin(r / 40);
        pen(a, mix(0x857832, 0x5d5226, Math.min(1, (r - 238) / 420)), 15 + 3 * Math.sin(r / 23), `M${c - r} ${SPRING + 40}C${c - r * 1.02} ${SPRING - r * 0.72 * k} ${c - r * 0.6} ${SPRING - r * 1.02} ${c} ${SPRING - r}C${c + r * 0.6} ${SPRING - r * 1.02} ${c + r * 1.02} ${SPRING - r * 0.72 * k} ${c + r} ${SPRING + 40}`);
      }
    });
  });
  friezes(a, ML, MR);
  for (const [x, w] of [[ML, ARCHES[0] - 222 - ML], [ARCHES[2] + 222, MR - ARCHES[2] - 222]]) {
    a.vgrad([[0, 0x47315f], [1, 0x33234a]], x, SPRING, w, BACK - SPRING);
    a.rect(0x8a83aa, x, SPRING, w, 13);
    a.rect(0x514a72, x, SPRING + 13, w, 5);
    a.rect(0x231834, x, BACK - 34, w, 34);
    a.rect(0x60477a, x, BACK - 36, w, 4);
  }
  for (const x of PILLARS) {
    a.rect(0x4d3e63, x - 28, SPRING, 56, BACK - SPRING);
    for (let y = SPRING + 34; y < BACK - 6; y += 52) {
      fill(a, 0x14101c, rhomb(x, y, 21, 26));
      fill(a, 0x3c3350, `M${x} ${y - 24}L${x - 19} ${y}L${x - 13} ${y}L${x} ${y - 16}Z`);
    }
    a.circ(0x4b4668, x + 2, 121, 41);
    a.circ(STONE, x, 118, 39);
    a.circ(0x173a86, x, 118, 28);
    a.circ(0x2f74d8, x - 3, 114, 22);
    a.ell(0xa9dcff, x - 10, 106, 9, 6);
  }
  let hole = '';
  for (const c of ARCHES) {
    fill(a, dark(STONE, 0.45), archD(c + 5, BACK, 446, 520));
    fill(a, STONE, archD(c, BACK, 444, 520));
    // đá xếp vành vòm
    const y0 = BACK - 520 + 222;
    clip(a, archD(c, BACK, 444, 520), () => {
      for (let k = 0; k < 8; k++) {
        const t0 = (k * Math.PI) / 8;
        const t1 = ((k + 1) * Math.PI) / 8;
        a.poly(k % 2 ? lite(STONE, 0.12) : dark(STONE, 0.06), [c, y0, c + Math.cos(t0) * 260, y0 - Math.sin(t0) * 260, c + Math.cos(t1) * 260, y0 - Math.sin(t1) * 260]);
        a.line(dark(STONE, 0.4), 2.5, [c, y0, c + Math.cos(t0) * 260, y0 - Math.sin(t0) * 260]);
      }
    });
    fill(a, dark(STONE, 0.4), archD(c, BACK, 356, 476));
    fill(a, dark(STONE, 0.15), archD(c + 6, BACK, 344, 470));
    hole += archD(c, BACK, 330, 463);
  }
  clip(a, hole, () => balcony(a));
  for (const c of ARCHES) {
    for (const s of [-1, 1]) {
      const x = c + s * 193.5;
      a.rect(dark(STONE, 0.05), x - 28, SPRING + 20, 56, BACK - SPRING - 40);
      a.rect(s < 0 ? dark(STONE, 0.32) : lite(STONE, 0.2), x + s * 28 - (s > 0 ? 16 : 0), SPRING + 20, 16, BACK - SPRING - 40);
      for (let y = SPRING + 74; y < BACK - 40; y += 62) a.rect(dark(STONE, 0.35), x - 28, y, 56, 2.5, 0.7);
      slab(a, STONE, x - 35, SPRING, 70, 21);
      slab(a, STONE, x - 35, BACK - 34, 70, 36);
    }
  }
  pilaster(a, ML);
  pilaster(a, MR);
}
function bellLamp(a, x) {
  const y = BACK + 12;
  a.ell(0x0c0a16, x + 6, y - 4, 36, 8, 0.5);
  a.ell(0x7d6424, x, y - 8, 30, 8);
  a.ell(GOLD, x - 2, y - 11, 25, 6);
  a.rect(0x7d6424, x - 4, y - 214, 8, 204);
  a.rect(0xdcbc5c, x - 4, y - 214, 3, 204);
  a.circ(GOLD, x, y - 110, 7);
  const d = `M${x - 34} ${y - 206}C${x - 22} ${y - 220} ${x - 24} ${y - 262} ${x - 12} ${y - 270}H${x + 12}C${x + 24} ${y - 262} ${x + 22} ${y - 220} ${x + 34} ${y - 206}Z`;
  a.glow(0x5a90ff, x, y - 230, 80, 0.35);
  fill(a, 0x2349b8, d);
  clip(a, d, () => {
    a.rect(0x162d7e, x + 6, y - 280, 40, 80);
    a.rect(0x6fa4ff, x - 16, y - 268, 6, 56, 0.9);
    a.rect(0x86b2ff, x - 40, y - 212, 80, 7);
  });
  a.circ(GOLD, x, y - 276, 6);
}
function rose(a, x, y, r, col) {
  a.circ(dark(col, 0.45), x, y, r);
  a.circ(col, x - r * 0.12, y - r * 0.14, r * 0.8);
  a.arc(lite(col, 0.3), r * 0.2, x - r * 0.1, y - r * 0.1, r * 0.48, Math.PI * 0.9, Math.PI * 1.9);
  a.arc(dark(col, 0.5), r * 0.2, x, y, r * 0.24, 0, Math.PI * 1.3);
}
function bouquet(a, x, y, rx, ry, col) {
  fill(a, 0x1f3a2c, `M${x - rx} ${y}C${x - rx} ${y - ry * 1.5} ${x + rx} ${y - ry * 1.5} ${x + rx} ${y}Z`);
  for (const [ring, n] of [[1, 10], [0.62, 7], [0.25, 3]]) {
    for (let i = 0; i < n; i++) {
      const t = Math.PI + (Math.PI * (i + 0.5)) / n;
      rose(a, x + Math.cos(t) * rx * 0.9 * ring, y - 7 + Math.sin(t) * ry * ring * 1.15, 14, i % 3 ? col : lite(col, 0.12));
    }
  }
}
const RED = 0xb8203a;
const PINK = 0xe05a8a;
function roseUrn(a, x, y = BACK + 34) {
  const c = 0x4d7462;
  a.ell(0x0c0a16, x + 8, y - 3, 48, 9, 0.5);
  a.ell(dark(c), x, y - 6, 40, 9);
  a.ell(c, x - 3, y - 9, 35, 7);
  const stem = `M${x - 24} ${y - 10}C${x - 8} ${y - 30} ${x - 12} ${y - 70} ${x - 9} ${y - 92}H${x + 9}C${x + 12} ${y - 70} ${x + 8} ${y - 30} ${x + 24} ${y - 10}Z`;
  const cup = `M${x - 62} ${y - 186}C${x - 56} ${y - 130} ${x - 34} ${y - 96} ${x} ${y - 92}C${x + 34} ${y - 96} ${x + 56} ${y - 130} ${x + 62} ${y - 186}Z`;
  for (const s of [-1, 1]) pen(a, s < 0 ? c : dark(c), 7, `M${x + s * 58} ${y - 176}c${s * 30} -4 ${s * 26} 26 ${s * 8} 26M${x + s * 66} ${y - 152}q${s * 4} 16 ${-s * 2} 26`);
  for (const d of [stem, cup]) {
    fill(a, c, d);
    clip(a, d, () => { a.rect(dark(c), x + 12, y - 200, 60, 200); a.rect(lite(c), x - 46, y - 200, 8, 120, 0.6); });
  }
  pen(a, dark(c, 0.5), 3, `M${x - 40} ${y - 160}q10 34 6 48M${x} ${y - 160}v62M${x + 40} ${y - 160}q-10 34 -6 48`);
  a.rect(lite(c, 0.12), x - 59, y - 166, 118, 5);
  bouquet(a, x, y - 188, 60, 46, RED);
  a.ell(dark(c, 0.2), x, y - 183, 66, 8);
  a.ell(lite(c), x - 3, y - 186, 62, 5);
}
function chandelier(a, x, y, w) {
  const iron = 0x3b3040;
  for (let cy = CEIL + 2; cy < y - 74; cy += 18) a.arc(cy % 36 ? 0x6b5b6e : 0x3b3040, 4, x, cy + 9, 6, 0, 7);
  a.glow(0xffc060, x, y, w * 0.95, 0.34);
  const lamp = (lx, ly) => {
    a.glow(0xffd070, lx, ly - 10, 46, 0.75);
    fill(a, 0x8a5a1c, `M${lx - 12} ${ly - 26}L${lx} ${ly - 46}L${lx + 12} ${ly - 26}L${lx + 14} ${ly + 5}L${lx} ${ly + 26}L${lx - 14} ${ly + 5}Z`);
    fill(a, 0xffc648, `M${lx - 9} ${ly - 25}H${lx + 9}L${lx + 10} ${ly + 3}H${lx - 10}Z`);
    a.rect(0xfff3b8, lx - 4, ly - 23, 6, 24);
    a.line(0x8a5a1c, 3, [lx, ly - 44, lx, ly - 54]);
  };
  for (const k of [-0.62, 0, 0.62]) lamp(x + (w / 2) * k, y - 20);
  pen(a, iron, 5, `M${x} ${y - 72}L${x - w / 2} ${y}M${x} ${y - 72}L${x + w / 2} ${y}M${x} ${y - 72}L${x - w / 5} ${y + 24}M${x} ${y - 72}L${x + w / 5} ${y + 24}M${x - w / 2 + 10} ${y}H${x + w / 2 - 10}`);
  pen(a, iron, 11, disc(x, y, w / 2 - 4, 24));
  pen(a, 0x8c6a4a, 4, disc(x, y - 3, w / 2 - 4, 24));
  for (const k of [-1, -0.45, 0.45, 1]) lamp(x + (w / 2) * k, y + (Math.abs(k) === 1 ? 0 : 24));
}

// ---------- Phòng ghế dài ----------
const PLUM = 0x452a56;
const VINE = 0x7a4a86;
const WINDOW = { x: 855, y: 330, r: 100 };
function twistColumn(a, x) {
  const w = 34;
  const y0 = CEIL + 30;
  const y1 = BACK - 70;
  const c = 0x5b3560;
  a.rect(c, x - w, y0, w * 2, y1 - y0);
  a.rect(dark(c, 0.4), x + 10, y0, w - 10, y1 - y0);
  a.rect(lite(c, 0.2), x - w + 5, y0, 6, y1 - y0);
  clip(a, `M${x - w} ${y0}h${w * 2}V${y1}h${-w * 2}Z`, () => {
    for (let y = y0 - 60; y < y1 + 90; y += 118) {
      const d = (k) => `M${x - w} ${y + 74 + k}C${x - 8} ${y + 70 + k} ${x + 12} ${y + 20 + k} ${x + w} ${y + k}`;
      fill(a, 0x8f3f55, `${d(0)}V${y + 30}C${x + 16} ${y + 50} ${x - 4} ${y + 100} ${x - w} ${y + 104}Z`);
      pen(a, 0xc9803f, 3, d(0));
      pen(a, 0x4f1f3a, 4, d(30));
    }
  });
  slab(a, 0x6f4a78, x - w - 12, y0 - 30, w * 2 + 24, 34);
  slab(a, 0x5a5a86, x - w - 8, y1, w * 2 + 16, 72);
  for (let i = 1; i < 6; i++) a.rect(0x2b2a4a, x - w - 10 + i * 14, y1 + 14, 5, 42);
}
function wallPanel(a, x0, x1, curl) {
  const w = x1 - x0;
  const c = x0 + w / 2;
  a.rect(PLUM, x0, -118, w, BACK + 118);
  const R = Math.min(100, w * 0.27);
  for (const q of [1, -1]) {
    spiral(a, dark(VINE, 0.45), 9, c + q * w * 0.25 + 2, -17, R, -q);
    spiral(a, VINE, 6, c + q * w * 0.25, -20, R, -q);
    pen(a, VINE, 6, `M${c} 100C${c + q * 10} 70 ${c + q * w * 0.5} 80 ${c + q * w * 0.47} -10`);
  }
  fill(a, 0xa2456e, rhomb(c, -20, 11, 46));
  a.rect(0x8f6b3a, x0, 106, w, 9);
  a.rect(0x2a1838, x0, 115, w, 12);
  // cung võng lồng nhau
  a.rect(0x39224a, x0, 127, w, 136);
  clip(a, `M${x0} 127H${x1}V263H${x0}Z`, () => {
    const n = Math.max(1, Math.round(w / 150));
    for (let i = 0; i < n; i++) {
      const m = x0 + (w * (i + 0.5)) / n;
      for (let r = (w / n) * 0.52, k = 0; r > 8; r -= 14, k++) fill(a, k % 2 ? 0x39224a : 0x74447c, `M${m - r} 120C${m - r} ${130 + r * 1.9} ${m + r} ${130 + r * 1.9} ${m + r} 120Z`);
    }
  });
  a.rect(0x8f6b3a, x0, 262, w, 6);
  a.rect(0x2c1a3c, x0, 268, w, 72);
  if (w > 80) fill(a, 0xa67c3c, `M${x0 + 34} 280H${x1 - 34}a22 22 0 0 1 0 46H${x0 + 34}a22 22 0 0 1 0 -46Z`);
  if (w > 80) fill(a, 0x2b2a6e, `M${x0 + 34} 285H${x1 - 34}a18 18 0 0 1 0 36H${x0 + 34}a18 18 0 0 1 0 -36Z`);
  a.rect(0x8f6b3a, x0, 338, w, 6);
  a.vgrad([[0, 0x5a6656], [1, 0x445044]], x0, 344, w, BACK - 344);
  clip(a, `M${x0} 344H${x1}V${BACK}H${x0}Z`, () => {
    const g = 0x36403a;
    if (curl) {
      spiral(a, g, 8, x0 + w * 0.3, 470, Math.min(100, w * 0.36), 1);
      spiral(a, g, 8, x0 + w * 0.72, 510, Math.min(84, w * 0.3), -1);
    } else for (let x = x0 + 22; x < x1; x += 34) pen(a, g, 8, `M${x} 340C${x - 34} 420 ${x + 34} 480 ${x} 540S${x - 10} 590 ${x} 610`);
  });
  a.rect(0x28302c, x0, BACK - 12, w, 12);
}
function roundWindow(a) {
  const { x, y, r } = WINDOW;
  a.rect(0x2e3a6a, 730, 118, 250, BACK - 118);
  a.rect(0x3b4a80, 744, 130, 222, BACK - 130);
  const frame = (k) => `M${x - 34 - k} 124C${x - 30 - k} ${y - r - 40} ${x - r - 24 - k} ${y - r + 10} ${x - r - 24 - k} ${y}C${x - r - 24 - k} ${y + r - 10} ${x - 30 - k} ${y + r + 40} ${x - 34 - k} ${BACK}H${x + 34 + k}C${x + 30 + k} ${y + r + 40} ${x + r + 24 + k} ${y + r - 10} ${x + r + 24 + k} ${y}C${x + r + 24 + k} ${y - r + 10} ${x + 30 + k} ${y - r - 40} ${x + 34 + k} 124Z`;
  fill(a, 0x1f2648, frame(5));
  fill(a, 0x8593b6, frame(0));
  fill(a, 0x6d7aa0, `M${x + 6} 124V${BACK}H${x + 34}C${x + 30} ${y + r + 40} ${x + r + 24} ${y + r - 10} ${x + r + 24} ${y}C${x + r + 24} ${y - r + 10} ${x + 30} ${y - r - 40} ${x + 34} 124Z`);
  a.circ(0x3c4668, x, y, r + 9);
  a.circ(0x7fd8fa, x, y, r);
  a.glow(0xffffff, x - 10, y - 14, r, 0.75);
  clip(a, disc(x, y, r), () => {
    for (const [p, q] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) pen(a, 0x35507e, 9, disc(x + p * r, y + q * r, r * 0.86));
  });
  a.rect(0x35507e, x - r * 0.27, y - r * 0.27, r * 0.54, r * 0.54);
  a.rect(0xc6f2ff, x - r * 0.18, y - r * 0.18, r * 0.36, r * 0.36);
  a.glow(0x6fd0ff, x, y, 330, 0.42);
  // phù điêu phía trên cửa sổ
  a.rect(PLUM, 730, -118, 250, 224);
  for (const q of [1, -1]) {
    spiral(a, VINE, 7, x + q * 62, 30, 52, -q);
    spiral(a, VINE, 6, x + q * 66, -66, 38, q);
  }
  fill(a, 0xa2456e, rhomb(x, -14, 17, 88));
  fill(a, 0xd07098, `M${x} -102L${x - 17} -14L${x} 74Z`);
  a.rect(0x8f6b3a, 730, 106, 250, 9);
  a.rect(0x2a1838, 730, 115, 250, 9);
}
function chaise(a, x) {
  const y = BACK + 40;
  const G = 0x2f6b45;
  a.ell(0x0c0a16, x, y - 2, 250, 13, 0.5);
  const back = `M${x - 236} ${y - 70}C${x - 262} ${y - 150} ${x - 236} ${y - 190} ${x - 214} ${y - 214}C${x - 206} ${y - 240} ${x - 190} ${y - 244} ${x - 180} ${y - 264}C${x - 170} ${y - 244} ${x - 152} ${y - 240} ${x - 146} ${y - 214}C${x - 124} ${y - 190} ${x - 104} ${y - 150} ${x - 96} ${y - 90}Z`;
  fill(a, dark(G), back);
  pen(a, lite(G, 0.18), 5, `M${x - 240} ${y - 100}C${x - 250} ${y - 150} ${x - 232} ${y - 188} ${x - 212} ${y - 212}C${x - 204} ${y - 236} ${x - 190} ${y - 242} ${x - 180} ${y - 260}`);
  fill(a, 0x8c1f3c, `M${x - 214} ${y - 80}C${x - 228} ${y - 150} ${x - 204} ${y - 196} ${x - 180} ${y - 214}C${x - 156} ${y - 196} ${x - 134} ${y - 150} ${x - 128} ${y - 80}Z`);
  pen(a, 0x5a1430, 3, `M${x - 180} ${y - 212}V${y - 92}M${x - 184} ${y - 206}C${x - 202} ${y - 170} ${x - 200} ${y - 130} ${x - 198} ${y - 92}M${x - 176} ${y - 206}C${x - 158} ${y - 170} ${x - 158} ${y - 130} ${x - 154} ${y - 92}`);
  for (const [d, s] of [[-222, -1], [214, 1]]) fill(a, dark(G, 0.3), `M${x + d - 12} ${y - 34}C${x + d + s * 14} ${y - 16} ${x + d - s * 6} ${y - 8} ${x + d + s * 12} ${y}H${x + d - s * 12}C${x + d - s * 16} ${y - 10} ${x + d - 14} ${y - 20} ${x + d - 12} ${y - 34}Z`);
  const body = `M${x - 240} ${y - 78}C${x - 226} ${y - 118} ${x - 130} ${y - 110} ${x - 96} ${y - 92}C${x - 40} ${y - 116} ${x + 40} ${y - 112} ${x + 70} ${y - 92}C${x + 120} ${y - 114} ${x + 220} ${y - 112} ${x + 236} ${y - 80}V${y - 48}C${x + 210} ${y - 14} ${x + 110} ${y - 14} ${x + 72} ${y - 34}C${x + 40} ${y - 12} ${x - 50} ${y - 12} ${x - 90} ${y - 34}C${x - 130} ${y - 12} ${x - 220} ${y - 14} ${x - 240} ${y - 46}Z`;
  pen(a, G, 9, body);
  fill(a, 0xa82846, body);
  clip(a, body, () => {
    a.rect(0x701a38, x - 260, y - 52, 520, 60);
    a.rect(0xd44a62, x - 260, y - 120, 520, 24, 0.55);
    for (let i = -300; i < 320; i += 34) pen(a, 0x5a1230, 2.5, `M${x + i} ${y - 120}l60 120M${x + i} ${y}l60 -120`);
    const snake = `M${x - 260} ${y - 72}C${x - 190} ${y - 88} ${x - 130} ${y - 62} ${x - 92} ${y - 66}C${x - 30} ${y - 76} ${x + 20} ${y - 60} ${x + 72} ${y - 66}C${x + 130} ${y - 78} ${x + 190} ${y - 64} ${x + 260} ${y - 72}`;
    pen(a, dark(G, 0.5), 20, snake);
    pen(a, G, 14, snake);
    pen(a, 0x7fb070, 3.5, snake);
  });
  pen(a, dark(G, 0.1), 7, body);
  for (const d of [-262, -84]) {
    fill(a, 0x39506e, `M${x + d - 24} ${y - 128}C${x + d - 22} ${y - 100} ${x + d - 10} ${y - 92} ${x + d - 8} ${y - 70}H${x + d + 8}C${x + d + 10} ${y - 92} ${x + d + 22} ${y - 100} ${x + d + 24} ${y - 128}Z`);
    a.rect(0x7e9cc0, x + d - 18, y - 124, 5, 18);
    for (const [p, q] of [[-16, -136], [2, -142], [18, -134], [-6, -156], [12, -154]]) rose(a, x + d + p, y + q, 12, PINK);
  }
}
function wineTable(a, x) {
  const y = BACK + 34;
  const c = 0x6e4030;
  a.ell(0x0c0a16, x + 4, y - 1, 48, 7, 0.5);
  pen(a, dark(c, 0.2), 9, `M${x} ${y - 100}V${y - 18}M${x - 38} ${y - 3}Q${x} ${y - 34} ${x + 38} ${y - 3}`);
  pen(a, lite(c, 0.1), 3, `M${x - 3} ${y - 98}V${y - 24}`);
  a.ell(dark(c), x, y - 104, 66, 12);
  a.ell(c, x, y - 108, 66, 11);
  a.ell(lite(c, 0.12), x - 6, y - 110, 54, 7);
  fill(a, 0x1e4a34, `M${x - 5} ${y - 112}V${y - 150}L${x - 2} ${y - 180}H${x + 7}L${x + 11} ${y - 150}V${y - 112}Z`);
  a.rect(0x74b48c, x - 2, y - 150, 3, 34);
  a.rect(0xd9cba4, x - 4, y - 140, 14, 16);
  for (const d of [-26, 32]) {
    fill(a, 0xb8c6e8, `M${x + d - 11} ${y - 156}C${x + d - 12} ${y - 130} ${x + d + 12} ${y - 130} ${x + d + 11} ${y - 156}Z`, 0.5);
    fill(a, 0xa01834, `M${x + d - 10} ${y - 149}C${x + d - 8} ${y - 133} ${x + d + 8} ${y - 133} ${x + d + 10} ${y - 149}Z`);
    pen(a, 0xd4def4, 2, `M${x + d} ${y - 137}v24M${x + d - 9} ${y - 112}h18`);
  }
}
function chaiseRoom(a) {
  a.vgrad([[0, 0x120c20], [1, 0x2c1a3a]], -SIDE, CEIL, ML + SIDE, 72);
  for (let x = 0; x < ML; x += 150) a.rect(0x3e2850, x, CEIL, 12, 72);
  a.rect(0x8f6b3a, -SIDE, -126, ML + SIDE, 8);
  wallPanel(a, 40, 268, true);
  wallPanel(a, 332, 568, true);
  wallPanel(a, 632, 730, false);
  wallPanel(a, 980, 1078, false);
  wallPanel(a, 1142, 1358, true);
  wallPanel(a, 1422, 1460, false);
  roundWindow(a);
  for (const x of [300, 600, 1110, 1390]) twistColumn(a, x);
}

// ---------- Phòng lò sưởi và cầu thang ----------
const ROSE = 0x6d455c; // tường ốp gỗ tím hồng
const HEARTH = { x: 3790, y: BACK + 4 };
function panel(a, col, x, y, w, h) {
  slab(a, col, x, y, w, h);
  sunk(a, col, x + 14, y + 14, w - 28, h - 28);
  if (w > 70) slab(a, lite(col, 0.04), x + 28, y + 28, w - 56, h - 56);
}
function barredWindow(a, x) {
  a.rect(0x4c4048, x - 104, 40, 208, BACK - 40);
  const rnd = seeded(31);
  for (let y = 44, k = 0; y < BACK - 4; y += 24, k++) for (let q = x - 104 - (k % 2) * 24; q < x + 104; q += 48) {
    const u = Math.max(x - 104, q);
    const e = Math.min(x + 104, q + 45);
    if (e > u) a.rect(mix(0x7c5c50, 0x644a50, rnd()), u, y, e - u, 21);
  }
  fill(a, 0xa79a92, archD(x, 424, 134, 232));
  fill(a, 0x3a3040, archD(x, 418, 112, 214));
  clip(a, archD(x, 414, 102, 205), () => {
    a.vgrad([[0, 0x3a2488], [1, 0x7048b8]], x - 60, 200, 120, 220);
    cloud(a, x - 60, 300, 0.4);
    cloud(a, x - 20, 360, 0.35);
  });
  for (let i = -2; i <= 2; i++) { a.rect(0x1c1826, x + i * 19 - 3, 214, 6, 202); a.rect(0x5c5678, x + i * 19 - 3, 214, 2, 202); }
  slab(a, 0xa79a92, x - 84, 420, 168, 20);
  a.rect(0x3a3040, x - 84, 440, 168, 164);
  [-54, 0, 54].forEach((d, i) => { slab(a, i === 1 ? 0x2c5c50 : 0x8c2a40, x + d - 24, 452, 48, 66); sunk(a, i === 1 ? 0x2c5c50 : 0x8c2a40, x + d - 14, 462, 28, 46); });
  a.rect(0x2f2f7c, x - 80, 530, 160, 30);
  for (let i = -3; i <= 3; i++) { a.circ(0x8d92c8, x + i * 22, 545, 9); a.circ(0xa83a68, x + i * 22, 545, 6); }
  for (const s of [-1, 1]) {
    const c = 0x9c1e34;
    const d = `M${x + s * 128} 24H${x + s * 36}C${x + s * 60} 160 ${x + s * 70} 260 ${x + s * 98} 330C${x + s * 84} 420 ${x + s * 78} 520 ${x + s * 80} ${BACK}H${x + s * 128}Z`;
    fill(a, c, d);
    clip(a, d, () => {
      pen(a, dark(c, 0.45), 9, `M${x + s * 112} 24C${x + s * 106} 160 ${x + s * 114} 250 ${x + s * 116} 326M${x + s * 82} 24C${x + s * 86} 170 ${x + s * 100} 260 ${x + s * 106} 326M${x + s * 56} 24C${x + s * 66} 150 ${x + s * 84} 260 ${x + s * 100} 330M${x + s * 112} 344C${x + s * 104} 440 ${x + s * 112} 520 ${x + s * 108} ${BACK}`);
      pen(a, lite(c, 0.2), 4, `M${x + s * 98} 24C${x + s * 98} 170 ${x + s * 108} 260 ${x + s * 110} 326M${x + s * 70} 24C${x + s * 76} 170 ${x + s * 94} 260 ${x + s * 103} 326M${x + s * 96} 350C${x + s * 88} 440 ${x + s * 94} 520 ${x + s * 92} ${BACK}`);
    });
    a.rect(GOLD, s < 0 ? x - 128 : x + 96, 328, 32, 10);
    a.rect(0x6e561c, s < 0 ? x - 128 : x + 96, 336, 32, 4);
  }
  slab(a, GOLD, x - 136, 14, 272, 16);
}
function portrait(a, x, y, w, h) {
  a.rect(0x1c1020, x - w / 2 + 6, y - h / 2 + 8, w, h, 0.5);
  slab(a, GOLD, x - w / 2, y - h / 2, w, h, 5);
  a.vgrad([[0, 0x2a1c38], [1, 0x4b2c40]], x - w / 2 + 16, y - h / 2 + 16, w - 32, h - 32);
  clip(a, `M${x - w / 2 + 16} ${y - h / 2 + 16}h${w - 32}v${h - 32}h${32 - w}Z`, () => {
    fill(a, 0x3a1f5c, `M${x - w * 0.3} ${y + h / 2}C${x - w * 0.27} ${y + h * 0.04} ${x + w * 0.27} ${y + h * 0.04} ${x + w * 0.3} ${y + h / 2}Z`);
    fill(a, 0xd4c4a4, `M${x - 12} ${y + h * 0.02}L${x} ${y + h * 0.2}L${x + 12} ${y + h * 0.02}Z`);
    a.ell(0xc9a183, x, y - h * 0.1, w * 0.1, h * 0.105);
    fill(a, 0x5a3a22, `M${x - w * 0.125} ${y - h * 0.08}C${x - w * 0.15} ${y - h * 0.26} ${x + w * 0.15} ${y - h * 0.26} ${x + w * 0.125} ${y - h * 0.08}Q${x + w * 0.08} ${y - h * 0.17} ${x} ${y - h * 0.16}Q${x - w * 0.08} ${y - h * 0.17} ${x - w * 0.125} ${y - h * 0.08}Z`);
  });
  for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, -1], [0, 1]]) { a.circ(0x7d6424, x + (p * w) / 2, y + (q * h) / 2, 13); a.circ(0xe2c466, x + (p * w) / 2 - 2, y + (q * h) / 2 - 2, 8); }
}
function fireplace(a, x) {
  const y = BACK + 16;
  const c = 0x7c6f90;
  slab(a, dark(c, 0.2), x - 170, y - 10, 340, 14);
  slab(a, c, x - 142, 400, 284, y - 410, 5);
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) sunk(a, dark(c, 0.15), x + s * 113 - 20, 446 + k * 52, 40, 44);
  a.rect(0x16080e, x - 80, 440, 160, y - 450);
  a.glow(0xff7a28, x, y - 20, 130, 0.75);
  a.rect(0x3c1a12, x - 62, y - 24, 124, 12);
  a.rect(0x6b3018, x - 50, y - 34, 100, 11);
  slab(a, lite(c, 0.05), x - 158, 376, 316, 26);
  slab(a, lite(c, 0.12), x - 168, 360, 336, 17);
  slab(a, GOLD, x - 46, 380, 92, 36);
  spiral(a, 0x6e561c, 4, x - 20, 398, 13, 1);
  spiral(a, 0x6e561c, 4, x + 20, 398, 13, -1);
  const b = 0x9a5a34;
  fill(a, b, `M${x - 14} 360H${x + 14}L${x + 5} 346C${x + 34} 334 ${x + 26} 306 ${x + 14} 300H${x - 14}C${x - 26} 306 ${x - 34} 334 ${x - 5} 346Z`);
  fill(a, dark(b), `M${x + 4} 360H${x + 14}L${x + 5} 346C${x + 34} 334 ${x + 26} 306 ${x + 14} 300H${x + 6}C${x + 14} 316 ${x + 16} 334 ${x + 1} 346Z`);
  a.circ(b, x, 294, 9);
  a.circ(0xe8a878, x - 14, 318, 4);
  for (const d of [-92, 92]) {
    fill(a, b, `M${x + d - 10} 360H${x + d + 10}L${x + d + 4} 350V334C${x + d + 16} 330 ${x + d + 14} 312 ${x + d + 13} 306H${x + d - 13}C${x + d - 14} 312 ${x + d - 16} 330 ${x + d - 4} 334V350Z`);
    a.rect(0xe8a878, x + d - 9, 310, 4, 16);
  }
  pool(a, 0xff8a38, x, y + 26, 240, 40, 0.5);
}
// Chấn song trước lửa: vẽ đè lên lửa động
function grate(g, x, y) {
  g.fillStyle(0x1c1826, 1);
  for (let i = -3; i <= 3; i++) g.fillRect(x + i * 20 - 2, y - 50, 4, 52);
  g.fillRect(x - 66, y - 40, 132, 4);
  g.fillRect(x - 66, y - 10, 132, 4);
}
function armchair(a, x) {
  const y = BACK + 36;
  const c = 0x5c3024;
  a.ell(0x0c0a16, x + 6, y - 1, 74, 9, 0.5);
  fill(a, c, `M${x - 48} ${y - 70}L${x - 54} ${y - 206}C${x - 34} ${y - 226} ${x - 16} ${y - 214} ${x} ${y - 234}C${x + 16} ${y - 214} ${x + 34} ${y - 226} ${x + 54} ${y - 206}L${x + 48} ${y - 70}Z`);
  pen(a, lite(c, 0.25), 3, `M${x - 50} ${y - 90}L${x - 53} ${y - 204}C${x - 34} ${y - 223} ${x - 16} ${y - 211} ${x} ${y - 230}`);
  const seat = `M${x - 34} ${y - 84}L${x - 38} ${y - 190}Q${x} ${y - 210} ${x + 38} ${y - 190}L${x + 34} ${y - 84}Z`;
  fill(a, 0x8a1f3a, seat);
  clip(a, seat, () => {
    a.rect(0x5e1430, x + 12, y - 210, 40, 140);
    for (let i = -90; i < 60; i += 24) pen(a, 0x5a1230, 2, `M${x + i} ${y - 210}l70 130M${x + i + 20} ${y - 80}l70 -130`);
  });
  slab(a, 0xa82846, x - 58, y - 88, 116, 24);
  slab(a, c, x - 62, y - 64, 124, 14);
  for (const s of [-1, 1]) {
    a.rect(s < 0 ? c : dark(c, 0.3), x + s * 63 - 5, y - 124, 10, 62);
    slab(a, c, x + s * 60 - 15, y - 136, 30, 14);
    a.poly(s < 0 ? c : dark(c, 0.3), [x + s * 46, y - 50, x + s * 60, y - 50, x + s * 62, y, x + s * 48, y]);
  }
  a.rect(dark(c, 0.3), x - 46, y - 26, 92, 6);
}
const bez = (p, t) => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]);
};
const RAIL = 0xa03a34;
function baluster(a, x, y, h, col) {
  const d = (k) => `M${x - 3 * k} ${y}v${-h * 0.15}Q${x - 8 * k} ${y - h * 0.3} ${x - 2 * k} ${y - h * 0.5}Q${x - 6 * k} ${y - h * 0.68} ${x - 3 * k} ${y - h}h${6 * k}Q${x + 6 * k} ${y - h * 0.68} ${x + 2 * k} ${y - h * 0.5}Q${x + 8 * k} ${y - h * 0.3} ${x + 3 * k} ${y - h * 0.15}v${h * 0.15}Z`;
  fill(a, col, d(1));
  a.rect(lite(col, 0.3), x - 3, y - h * 0.4, 2, h * 0.24, 0.8);
}
function stairs(a, x) {
  const y = BACK + 34;
  const top = 236;
  const N = 15;
  const A = [[x, y - 14], [x + 170, y - 40], [x + 250, y - 190], [x + 236, top]];
  const B = [[x + 150, y], [x + 340, y - 20], [x + 420, y - 210], [x + 372, top]];
  const p = [];
  const q = [];
  for (let i = 0; i <= N; i++) { p.push(bez(A, i / N)); q.push(bez(B, i / N)); }
  const flat = (s) => s.flat();
  const out = q.map(([u, v], i) => [u + 6 + 26 * Math.sin((Math.PI * i) / N), v + 20 + 16 * Math.sin((Math.PI * i) / N)]);
  pool(a, 0x0c0a16, x + 230, y + 4, 200, 14, 0.8);
  a.poly(0x4a1f2c, flat([...q, ...out.slice().reverse()]));
  a.line(0x7a3038, 4, flat(out));
  const at = (i, k) => [p[i][0] + (q[i][0] - p[i][0]) * k, p[i][1] + (q[i][1] - p[i][1]) * k];
  for (let i = 0; i < N; i++) {
    // mặt bậc sáng, cổ bậc tối, thảm tím ở giữa
    for (const [k0, k1, col] of [[0, 1, 0x7a4038], [0.17, 0.83, 0x7c2a78]]) {
      const [l0, r0, l1, r1] = [at(i, k0), at(i, k1), at(i + 1, k0), at(i + 1, k1)];
      const m = (u, v) => [u[0] + (v[0] - u[0]) * 0.55, u[1] + (v[1] - u[1]) * 0.55];
      a.poly(dark(col, 0.42), flat([l0, r0, m(r0, r1), m(l0, l1)]));
      a.poly(col, flat([m(l0, l1), m(r0, r1), r1, l1]));
      a.line(lite(col, 0.2), 2, flat([m(l0, l1), m(r0, r1)]));
    }
  }
  const rail = (s, h) => {
    s.forEach(([u, v]) => baluster(a, u, v, h, 0x7c3440));
    a.line(dark(RAIL, 0.4), 15, flat(s.map(([u, v]) => [u, v - h + 5])));
    a.line(RAIL, 11, flat(s.map(([u, v]) => [u, v - h + 2])));
    a.line(0xe07a62, 3.5, flat(s.map(([u, v]) => [u - 1, v - h - 1])));
    const [u, v] = s[0];
    a.rect(dark(RAIL, 0.3), u - 9, v - h - 4, 18, h + 6);
    a.rect(RAIL, u - 9, v - h - 4, 11, h + 6);
    a.circ(RAIL, u, v - h - 13, 11);
    a.circ(0xe07a62, u - 3, v - h - 16, 4);
  };
  rail(p, 84);
  rail(q, 92);
}
function gallery(a, x0, x1) {
  a.rect(0x140c1c, x0, 262, x1 - x0, 12, 0.5);
  slab(a, 0x8a7a9c, x0, 236, x1 - x0, 24);
  a.rect(GOLD, x0, 254, x1 - x0, 5);
  for (let x = x0 + 14; x < x1; x += 28) baluster(a, x, 236, 80, 0x7c3440);
  a.rect(dark(RAIL, 0.4), x0, 150, x1 - x0, 14);
  a.rect(RAIL, x0, 146, x1 - x0, 12);
  a.rect(0xe07a62, x0, 146, x1 - x0, 3.5);
}
function woodDoors(a, x) {
  const c = 0x9a6432;
  slab(a, 0x5c3a2c, x - 106, 274, 212, BACK - 274, 6);
  for (const s of [-1, 1]) {
    const l = s < 0 ? x - 90 : x;
    slab(a, c, l, 288, 90, BACK - 288);
    for (const [y, h] of [[300, 70], [382, 90], [484, 106]]) { sunk(a, c, l + 13, y, 64, h, 5); slab(a, lite(c, 0.06), l + 23, y + 10, 44, h - 20); }
    a.circ(0x5d4c18, x + s * 9, 476, 7);
    a.circ(0xe2c466, x + s * 9 - 1, 474, 5);
  }
  a.rect(0x2c1810, x - 1.5, 288, 3, BACK - 288);
}
function drumPot(a, x) {
  const y = BACK + 40;
  const c = 0x93598f;
  a.ell(0x0c0a16, x + 6, y, 64, 11, 0.5);
  for (const [p, q] of [[-66, -122], [64, -120], [-50, -146], [46, -148]]) a.ell(0x2f6b45, x + p, y + q, 18, 9);
  a.ell(0x1f4a34, x, y - 126, 58, 26);
  for (const [p, q, r] of [[-42, -128, 14], [-16, -140, 16], [14, -132, 15], [42, -128, 14], [-30, -154, 13], [0, -164, 15], [28, -154, 13]]) rose(a, x + p, y + q, r, RED);
  const d = `M${x - 56} ${y - 100}V${y - 8}Q${x} ${y + 10} ${x + 56} ${y - 8}V${y - 100}Z`;
  fill(a, c, d);
  clip(a, d, () => {
    a.rect(dark(c), x + 22, y - 110, 40, 130);
    a.rect(lite(c, 0.25), x - 46, y - 110, 8, 130, 0.7);
    fill(a, 0xc08a4c, `M${x - 60} ${y - 96}Q${x} ${y - 80} ${x + 60} ${y - 96}V${y - 76}Q${x} ${y - 60} ${x - 60} ${y - 76}Z`);
    for (let i = -5; i <= 5; i++) a.ell(0x3a2018, x + i * 11, y - 80 - Math.abs(i) * 1.6 + (i % 2) * 5, 4, 3);
    pen(a, 0x4a2a52, 4, `M${x - 60} ${y - 74}Q${x} ${y - 58} ${x + 60} ${y - 74}M${x - 60} ${y - 20}Q${x} ${y - 4} ${x + 60} ${y - 20}`);
  });
  fill(a, lite(c, 0.08), `M${x - 62} ${y - 114}Q${x} ${y - 98} ${x + 62} ${y - 114}V${y - 98}Q${x} ${y - 82} ${x - 62} ${y - 98}Z`);
}
function sconce(a, x, y) {
  a.glow(0x7dffb0, x, y, 60, 0.45);
  fill(a, GOLD, `M${x - 5} ${y + 8}h10l-5 26Z`);
  fill(a, 0x4fe08c, `M${x - 9} ${y + 8}L${x - 12} ${y - 8}L${x} ${y - 22}L${x + 12} ${y - 8}L${x + 9} ${y + 8}Z`);
  a.ell(0xd8ffe4, x - 2, y - 4, 4, 7);
}
function stairRoom(a) {
  const x0 = MR;
  a.rect(dark(ROSE, 0.3), x0, CEIL, W + SIDE - x0, BACK - CEIL);
  for (let x = x0 + 52; x < W + 40; x += 118) panel(a, 0x54374c, x, CEIL + 6, 106, 64);
  a.rect(GOLD, x0, -116, W + SIDE - x0, 7);
  a.rect(0x2a1826, x0, -109, W + SIDE - x0, 9);
  for (let x = x0 + 56; x < W + 40; x += 132) { panel(a, ROSE, x, -86, 118, 336); panel(a, ROSE, x, 290, 118, 262); }
  slab(a, 0x86586c, x0, 258, W + SIDE - x0, 22);
  a.rect(0x3a2030, x0, BACK - 40, W + SIDE - x0, 40);
  a.rect(0x86586c, x0, BACK - 42, W + SIDE - x0, 5);
  barredWindow(a, 3480);
  portrait(a, 3790, 196, 150, 190);
  for (const x of [3910, 4080, 4590]) sconce(a, x, 120);
  woodDoors(a, 4470);
  gallery(a, 4170, 4650);
}

// ---------- Hai đầu map: tường đá kín ----------
function endWall(a, x, s) {
  const m = (d) => x - s * d;
  const at = (d, w) => (s < 0 ? x + d : x - d - w);
  const c = 0x7d76a0;
  const foot = BACK + 20;
  a.rect(c, at(-SIDE, SIDE + 64), CEIL, SIDE + 64, foot - CEIL);
  a.rect(dark(c, 0.35), at(46, 18), CEIL, 18, foot - CEIL);
  a.rect(lite(c, 0.12), at(41, 5), CEIL, 5, foot - CEIL);
  for (let y = CEIL + 34, k = 0; y < foot - 20; y += 44, k++) {
    a.rect(dark(c, 0.4), at(-SIDE, SIDE + 64), y, SIDE + 64, 3);
    a.rect(dark(c, 0.4), at(k % 2 ? 10 : 30, 3), y, 3, Math.min(44, foot - y));
    a.rect(dark(c, 0.4), at(k % 2 ? -32 : -12, 3), y, 3, Math.min(44, foot - y));
  }
  slab(a, lite(c, 0.1), at(-SIDE, SIDE + 72), foot - 34, SIDE + 72, 36);
  // rèm buông che mép tường
  const r = 0x6a2280;
  const d = `M${m(64)} -112H${m(128)}C${m(142)} 0 ${m(88)} 120 ${m(98)} 330C${m(134)} 420 ${m(116)} 530 ${m(128)} ${foot}H${m(70)}V340H${m(64)}Z`;
  fill(a, r, d);
  clip(a, d, () => {
    pen(a, dark(r, 0.5), 10, `M${m(72)} -112C${m(100)} 40 ${m(70)} 180 ${m(80)} 326M${m(110)} -112C${m(118)} 20 ${m(84)} 160 ${m(92)} 326M${m(82)} 350C${m(98)} 430 ${m(84)} 530 ${m(90)} ${foot - 2}`);
    pen(a, 0xb24ab4, 4, `M${m(92)} -112C${m(110)} 40 ${m(78)} 180 ${m(87)} 326M${m(96)} 350C${m(120)} 430 ${m(104)} 530 ${m(110)} ${foot - 2}`);
  });
  a.rect(GOLD, at(66, 36), 328, 36, 11);
  slab(a, GOLD, at(56, 90), -124, 90, 14);
}

// ---------- Sàn, tường ngoài, vách núi ----------
function floor(a, bottom) {
  const L = -SIDE;
  const rnd = seeded(404);
  const lane = (x, y) => 2400 + (x - 2400) * (0.965 + (0.035 * (y - BACK)) / (LIP - BACK));
  const rows = [BACK, 622, 652, 690, LIP];
  for (let k = 0; k < 4; k++) {
    for (let x = -200; x < W + 240; x += 130) {
      const [y0, y1] = [rows[k], rows[k + 1]];
      const mid = lane(x + 65, y0);
      const col = mid < ML ? mix(0x7b7d42, 0x656a3c, rnd()) : mix(0x3f6f74, 0x376268, rnd());
      a.poly(col, [lane(x, y0), y0, lane(x + 130, y0), y0, lane(x + 130, y1), y1, lane(x, y1), y1]);
      a.line(mid < ML ? 0x474a28 : 0x234650, 2.5, [lane(x, y0), y0, lane(x, y1), y1]);
    }
    a.rect(0x3a4a2c, L, rows[k] - 1, ML - L, 3);
    a.rect(0x234650, ML, rows[k] - 1, W + SIDE - ML, 3);
  }
  a.vgrad([[0, 0x0c0818, 0.5], [0.5, 0x0c0818, 0.05], [1, 0x0c0818, 0.25]], L, BACK, W + SIDE * 2, LIP - BACK);
  // vết nứt trên sàn đá vàng
  for (const [x, y] of [[260, 676], [640, 664], [1010, 702], [1330, 672]]) a.line(0x3c3f22, 3, [x, y, x + 34, y + 10, x + 58, y + 2, x + 96, y + 14]);
  // ánh cửa sổ hắt xuống
  a.poly(0xa8e8ff, [780, BACK, 930, BACK, 1010, LIP, 720, LIP], 0.16);
  a.poly(0xd8f6ff, [815, BACK, 895, BACK, 940, LIP, 788, LIP], 0.16);
  // thảm đỏ kẻ ô, viền xanh lục
  a.poly(0x14090f, [1642, 618, 3162, 618, 3236, 720, 1574, 720], 0.5);
  a.poly(0x1f5a4a, [1640, 614, 3160, 614, 3230, 716, 1570, 716]);
  a.poly(0x93803a, [1661, 620, 3139, 620, 3199, 709, 1601, 709]);
  a.poly(0x611a36, [1668, 623, 3132, 623, 3190, 705, 1610, 705]);
  clip(a, 'M1668 623H3132L3190 705H1610Z', () => {
    for (let x = 1400; x < 3500; x += 88) pen(a, 0x8a5a48, 2, `M${x} 623l160 82M${x} 623l-160 82`, 0.65);
    a.vgrad([[0, 0x0c0818, 0.35], [1, 0x0c0818, 0]], 1600, 623, 1600, 60);
  });
  // trăng và lửa ở ban công hắt vào thảm, sàn
  for (const c of ARCHES) { a.poly(0xb08cff, [c - 150, BACK, c + 150, BACK, c + 200, 700, c - 200, 700], 0.1); pool(a, 0xff9a4c, c, 612, 190, 22, 0.28); }
  pool(a, 0xff8a38, HEARTH.x, 640, 260, 60, 0.4);
  // mép sàn và tường ngoài phía dưới
  a.rect(0xa49cc0, L, LIP, W + SIDE * 2, 5);
  a.rect(0x6c6690, L, LIP + 5, W + SIDE * 2, 20);
  a.rect(0x2a2646, L, LIP + 25, W + SIDE * 2, 7);
  for (let x = 90; x < W; x += 180) a.rect(0x3e3860, x, LIP + 5, 3, 20);
  outerWall(a, LIP + 32, bottom);
}
const WALL = 0x2c4f68;
function bricks(a, rnd, x0, x1, y0, y1) {
  a.rect(WALL, x0, y0, x1 - x0, y1 - y0);
  for (let y = 740; y < y1; y += 28) {
    if (y + 26 < y0) continue;
    for (let x = x0 - (Math.round(y / 28) % 2) * 36; x < x1; x += 72) if (rnd() < 0.55) a.rect(rnd() < 0.5 ? dark(WALL, 0.2) : lite(WALL, 0.07), x + 2, Math.max(y0, y), 68, Math.min(25, y1 - Math.max(y0, y)), 0.8);
  }
}
function outerWall(a, y0, y1) {
  bricks(a, seeded(12), -SIDE, W + SIDE, y0, y1);
  for (let x = 130; x < W; x += 260) {
    a.arch(dark(WALL, 0.55), x + 4, 970, 142, 176);
    a.arch(lite(WALL, 0.16), x, 970, 138, 172);
    a.arch(0x0f1428, x, 970, 112, 156);
    a.arch(0x1c2444, x + 8, 970, 92, 146);
  }
  a.vgrad([[0, 0x0a0818, 0.5], [0.3, 0x0a0818, 0.1]], -SIDE, y0, W + SIDE * 2, y1 - y0);
}
// Chân tường và vách đá, chỉ thấy lúc hai người ở xa nhau
function below(a) {
  const rnd = seeded(1888);
  const L = -SIDE;
  const F = W + SIDE * 2;
  outerWall(a, 880, 1000);
  a.rect(lite(WALL, 0.14), L, 976, F, 12);
  a.rect(dark(WALL, 0.5), L, 988, F, 14);
  a.vgrad([[0, 0x33285c], [0.5, 0x241c48], [1, 0x150f30]], L, 1000, F, 780);
  // phiến đá dựng đứng, mỗi phiến có mặt sáng và mặt tối
  for (let row = 0; row < 3; row++) {
    for (let x = L - 60 - row * 50; x < W + 60; x += 90 + rnd() * 90) {
      const w = 80 + rnd() * 90;
      const y = 996 + row * 230 + (row ? rnd() * 130 : 0);
      const h = 300 + rnd() * 260;
      const c = mix([0x4c3f78, 0x3a3064, 0x2a2250][row], 0x2f4a70, rnd() * 0.4);
      a.poly(c, [x, y + rnd() * 30, x + w * 0.55, y, x + w * 0.62, y + h * 0.6, x + w * 0.4, y + h, x + w * 0.06, y + h * 0.7]);
      a.poly(dark(c, 0.4), [x + w * 0.55, y, x + w, y + 26, x + w * 0.92, y + h * 0.66, x + w * 0.4, y + h, x + w * 0.62, y + h * 0.6]);
      a.line(lite(c, 0.18), 4, [x + 3, y + 26, x + w * 0.54, y + 2]);
    }
  }
  a.vgrad([[0, 0x0c0820, 0], [1, 0x0c0820, 0.75]], L, 1200, F, 580);
}
// Mái, lỗ châu mai và các tháp, chỉ thấy lúc hai người ở xa nhau hay bay lên cao
function above(a) {
  const roof = (x, h) => spire(a, x, -290, h.w, h.h, h.r);
  const rnd = seeded(77);
  for (const [x, w, h, r] of [[520, 120, 250, 250], [1500, 130, 230, 260], [1900, 110, 200, 220], [3000, 120, 230, 240], [3560, 120, 210, 250], [4260, 130, 240, 250]]) spire(a, x, -280, w, h, r, 0x24486a);
  roof(260, { w: 210, h: 290, r: 340 });
  roof(840, { w: 290, h: 330, r: 330 });
  roof(1230, { w: 150, h: 200, r: 280 });
  roof(2400, { w: 420, h: 290, r: 380 });
  roof(3570 + 120, { w: 150, h: 200, r: 280 });
  roof(4010, { w: 290, h: 330, r: 330 });
  roof(4540, { w: 210, h: 290, r: 340 });
  bricks(a, rnd, -SIDE, W + SIDE, -290, CEIL + 4);
  for (let y = -288, k = 0; y < CEIL; y += 26, k++) for (let x = -SIDE - (k % 2) * 34; x < W + SIDE; x += 68) if (rnd() < 0.5) a.rect(rnd() < 0.5 ? dark(WALL, 0.2) : lite(WALL, 0.08), x, y, 64, 23, 0.8);
  for (let x = -SIDE + 10; x < W + SIDE; x += 90) { a.rect(WALL, x, -334, 54, 46); a.rect(dark(WALL, 0.35), x + 38, -334, 16, 46); a.rect(lite(WALL, 0.24), x, -334, 54, 5); }
  a.rect(lite(WALL, 0.2), -SIDE, -290, W + SIDE * 2, 5);
  a.rect(dark(WALL, 0.55), -SIDE, CEIL - 14, W + SIDE * 2, 18);
}

function far(a, w, h) {
  const rnd = seeded(1888);
  a.vgrad([[0, 0x1c1150], [0.35, 0x3a2284], [0.62, 0x5c36a6], [1, 0x7a4ab0]], 0, 0, w, h);
  a.stars(rnd, 130, w, 420, 0xdfe4ff);
  for (const [x, y, s, c] of [[60, 130, 1.3], [520, 70, 0.9], [900, 190, 1.5, 0x8a5cc0], [1330, 90, 1.1], [240, 300, 1.1, 0x8a5cc0], [1180, 330, 1.2], [640, 360, 0.9]]) cloud(a, x, y, s, c);
}

function near(a, w, bottom) {
  chaiseRoom(a);
  stairRoom(a);
  mainHall(a);
  floor(a, bottom);
  // phòng tối dần lên trần cho người chơi nổi hơn
  a.c.save();
  a.c.clip(new Path2D(`M${-SIDE} ${CEIL}H${W + SIDE}V${BACK}H${-SIDE}Z` + ARCHES.map((c) => archD(c, BACK, 330, 463)).join('')), 'evenodd'); // chừa trời đêm ngoài ban công
  a.vgrad([[0, 0x0a0618, 0.55], [0.35, 0x0a0618, 0.2], [0.7, 0x0a0618, 0.08], [1, 0x0a0618, 0]], -SIDE, CEIL, W + SIDE * 2, BACK - CEIL);
  chandelier(a, 2400, 40, 330);
  a.c.restore();
  chandelier(a, 4080, 20, 270);
  for (const x of PILLARS) bellLamp(a, x);
  roseUrn(a, 1628);
  roseUrn(a, 3172);
  roseUrn(a, 452);
  chaise(a, 850);
  wineTable(a, 1246);
  fireplace(a, HEARTH.x);
  stairs(a, 3960);
  armchair(a, 3610);
  drumPot(a, 4600);
  endWall(a, 0, -1);
  endWall(a, W, 1);
}

// ---------- Lửa cháy động ----------
function flame(g, x, y, s, now, seed) {
  const t = now / 1000;
  const layer = (col, w, h, k) => {
    const sway = Math.sin(t * 6.3 + seed * 1.7 + k) * 5 * s;
    const tall = h * (1 + 0.13 * Math.sin(t * 9.1 + seed * 2.3 + k * 2));
    g.fillStyle(col, 1);
    g.beginPath();
    g.moveTo(x - w, y);
    g.lineTo(x - w * 1.12, y - tall * 0.24);
    g.lineTo(x - w * 0.62 + sway * 0.3, y - tall * 0.52);
    g.lineTo(x - w * 0.5 + sway * 0.7, y - tall * 0.74);
    g.lineTo(x - w * 0.16 + sway * 0.5, y - tall * 0.66);
    g.lineTo(x + sway * 1.5, y - tall);
    g.lineTo(x + w * 0.42 + sway * 0.6, y - tall * 0.6);
    g.lineTo(x + w * 0.72 + sway * 0.4, y - tall * 0.66);
    g.lineTo(x + w * 1.08, y - tall * 0.28);
    g.lineTo(x + w * 0.9, y);
    g.closePath();
    g.fillPath();
  };
  layer(FIRE[0], 24 * s, 104 * s, 0);
  layer(FIRE[1], 17 * s, 74 * s, 1);
  layer(FIRE[2], 9 * s, 42 * s, 2);
}
function ambient(g, r, s, now) {
  const cam = r.scene.cameras.main.worldView;
  const seen = (x) => x > cam.x - 80 && x < cam.right + 80;
  BRAZIERS.forEach((b, i) => { if (seen(b.x)) flame(g, b.x, b.y, b.s, now, i); });
  if (seen(HEARTH.x)) {
    flame(g, HEARTH.x - 26, HEARTH.y - 10, 0.7, now, 7);
    flame(g, HEARTH.x + 26, HEARTH.y - 10, 0.85, now, 8);
    flame(g, HEARTH.x, HEARTH.y - 8, 0.95, now, 9);
    grate(g, HEARTH.x, HEARTH.y);
  }
}

export const castle = {
  id: 'castle',
  name: "DIO'S CASTLE",
  part: 'PART 1',
  tip: 'Below 50 HP, a heavy hit at either side of the balcony throws you out!',
  w: W,
  pad: { x: SIDE, top: -200, bottom: 900 },
  sky: 0x2a1a66,
  cuts: [2165], // cảnh gần cắt làm hai ảnh ở cột giữa hai vòm
  farW: 4960, // hai số này chỉ dùng cho trang xem map
  farTop: -830,
  spawns: [1860, 2940],
  ground: [[0, FLOOR], [W, FLOOR]],
  plats: [], // sàn phẳng, đồ đạc chỉ để trang trí
  far,
  near,
  above: { top: -1010, bottom: -186, paint: above },
  ceil: -150, // trần phòng: ai rơi lên trời vì C-MOON thì đứng ngược ở đây
  below: { top: 880, bottom: 1780, paint: below },
  ambient,
  gimmick: castleout,
};
