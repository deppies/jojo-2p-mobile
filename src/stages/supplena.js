// AIR SUPPLENA ISLAND (phần 2 - Battle Tendency): đảo hố chông cạnh đảo chính, chỗ Joseph đấu Esidisi.
// Cơ chế chông: spikes.js. Cảnh đêm xanh theo anime, đồ vật theo manga. Ghi chú đối chiếu: design/ghi-chu/air-supplena.md. Phác thảo: design/phac-thao-air-supplena.html
import { css, seeded } from '../art.js';
import { mix, smooth } from './seawater.js';
import { spikes } from './spikes.js';

const W = 4800;
const FLOOR = 640;
const SIDE = 40;
const BACK = 600; // mép xa của sân đá, chân các đồ vật phía sau
const SEA = 420; // chân trời
const SHORE = 470; // chân đảo chính
const ROW = 84; // một hàng đá của chân đảo
const FACE = 676; // dưới mép sân là mặt đá dựng đứng
const BED = FACE + ROW * 2; // đáy hố
const PIT = { x0: 1850, x1: 2950, tip: 680, first: 1861, step: 21 }; // hố chông; tip: độ cao đầu chông, chân người đứng ở đây; first, step: hàng chông trước (spikes.js nhuộm máu)

const SKY = 0x0b1a52;
const STONE = { hi: 0xb4c4e4, light: 0x8a9cc6, mid: 0x6a7cab, shade: 0x4c5c8c, dark: 0x35426e, deep: 0x1d2750 };
const OLD = { hi: 0x93a2c8, light: 0x6d7ca8, mid: 0x546391, shade: 0x3d4a77, dark: 0x2a355e, deep: 0x182044 }; // tường cũ phía sau: sẫm hơn
const FAR = { hi: 0x5f7dc0, light: 0x41599c, mid: 0x334a8a, shade: 0x263a74, dark: 0x1b2b5e, deep: 0x142250 }; // đảo chính ở xa
const DOME = { hi: 0xa892b8, light: 0x7f6b96, mid: 0x63527e, dark: 0x413560 };
const WOOD = { hi: 0xb09a92, light: 0x8b7675, mid: 0x6c5a62, dark: 0x40364c };
const STEEL = { hi: 0xeaf1ff, light: 0xbccbe8, mid: 0x8798c2, shade: 0x55669a, dark: 0x303d70 };
const WATER = { hi: 0x8fb4ee, light: 0x4a74c0, mid: 0x2a4f9c, deep: 0x16306e, dark: 0x0e2050 };
const LAMP = 0xffd890;

// ---------- Đồ nghề ----------
// Khối đá xây: shape(c) vẽ hình bao; mép trên hứng trăng, bên phải tối
function masonry(a, rnd, shape, [x, y, w, h], C, rowH = 26, brick = 58) {
  const { c } = a;
  const fill = (col) => {
    c.beginPath();
    shape(c);
    c.fillStyle = css(col);
    c.fill('evenodd');
  };
  c.save();
  fill(C.hi);
  c.beginPath();
  shape(c);
  c.clip('evenodd');
  c.translate(0, 5);
  fill(C.mid);
  c.translate(0, -5);
  for (let r = 0; r * rowH < h; r++) {
    const by = y + r * rowH;
    for (let bx = x - rnd() * brick; bx < x + w; ) {
      const bw = brick * (0.6 + rnd() * 0.7);
      const q = rnd();
      if (q < 0.42) a.rect(q < 0.16 ? C.light : C.shade, bx + 1.5, by + 7, bw - 3, rowH - 3, q < 0.16 ? 0.75 : 0.5);
      a.rect(C.dark, bx, by + 5, 2, rowH, 0.55);
      bx += bw;
    }
    a.rect(C.dark, x, by + 4, w, 2, 0.55);
  }
  a.rect(C.dark, x + w * 0.8, y, w * 0.2 + 2, h + 6, 0.4);
  c.restore();
}
const poly = (...q) => (c) => { q.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); };

// Phiến đá nằm ngang, đứng lên được
function slab(a, C, x, y, w, h = 18) {
  a.rect(C.deep, x + 6, y + h, w - 12, 7, 0.45);
  a.rect(C.mid, x, y, w, h);
  a.rect(C.hi, x, y, w, 5);
  a.rect(C.shade, x, y + h - 5, w, 5);
  a.rect(C.shade, x + w * 0.82, y + 5, w * 0.18, h - 5, 0.6);
}

// Thân tròn: sáng bên trái, tối dần sang phải
function drum(a, C, x, y, w, h) {
  a.rect(C.mid, x, y, w, h);
  a.rect(C.light, x, y, w * 0.4, h);
  a.rect(C.hi, x + w * 0.07, y, w * 0.12, h, 0.7);
  a.rect(C.shade, x + w * 0.68, y, w * 0.32, h);
  a.rect(C.dark, x + w * 0.88, y, w * 0.12, h);
}
function hoop(a, C, x, y, w, h) { // gờ tròn quanh thân
  drum(a, C, x, y, w, h);
  a.rect(C.hi, x, y, w * 0.8, 3);
  a.rect(C.deep, x + 4, y + h, w - 8, 5, 0.45);
}
// Cửa vòm lõm vào: lòng tối, mép sáng bên phải (hứng trăng từ trái)
function niche(a, C, x, y, w, h, lit) {
  a.arch(C.hi, x + 2.5, y, w + 5, h + 3, 0.8);
  a.arch(lit ? LAMP : C.deep, x, y, w, h);
  if (!lit) a.arch(C.dark, x + w * 0.14, y, w * 0.72, h - w * 0.2);
}
function battlement(a, C, x, y, w, n, h = 20) {
  const s = w / (n * 2 - 1);
  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    a.rect(k < 0.55 ? C.light : k < 0.85 ? C.mid : C.shade, x + i * 2 * s, y - h, s, h + 1);
    a.rect(C.hi, x + i * 2 * s, y - h, s, 4);
  }
}
function rubble(a, rnd, C, x, y, n, spread) {
  for (let i = 0; i < n; i++) {
    const s = 7 + rnd() * 13;
    const px = x + (rnd() - 0.5) * spread;
    a.poly(C.shade, [px - s, y, px - s * 0.8, y - s * 0.8, px - s * 0.1, y - s * 1.1, px + s * 0.8, y - s * 0.6, px + s, y]);
    a.poly(C.light, [px - s, y, px - s * 0.8, y - s * 0.8, px - s * 0.1, y - s * 1.1, px + s * 0.1, y - s * 0.5, px - s * 0.2, y]);
  }
}

// ---------- Trời ----------
function far(a, w, h) {
  const rnd = seeded(1938);
  a.vgrad([[0, 0x081344], [0.3, 0x10286e], [0.55, 0x1d449a], [0.75, 0x3a69bc], [1, 0x3a69bc]], 0, 0, w, h);
  a.stars(rnd, 150, w, 330, 0xdfe9ff);
  // mây đáy phẳng, nhiều múi tròn, sáng ở lưng (anime)
  const cloud = (x, y, s, col, top) => {
    const { c } = a;
    const n = 7 + Math.floor(rnd() * 3);
    const puffs = Array.from({ length: n }, (_, i) => {
      const t = (i + 0.5) / n;
      return [x - s + 2 * s * t, y - s * 0.02, s * (0.07 + 0.2 * Math.sin(Math.PI * t) ** 1.4 * (0.6 + rnd() * 0.6)) + s * 0.03];
    });
    c.save();
    c.beginPath();
    c.rect(x - s * 1.3, y - s, s * 2.6, s);
    c.clip();
    for (const [px, py, r] of puffs) a.ell(top, px, py, r * 1.35, r);
    for (const [px, py, r] of puffs) a.ell(col, px + s * 0.012, py + s * 0.04, r * 1.33, r);
    c.restore();
    a.ell(col, x - s * 0.1, y, s * 0.92, s * 0.03);
    a.ell(col, x + s * 0.55, y + s * 0.09, s * 0.4, s * 0.018);
  };
  for (const [x, y, s] of [[170, 120, 130], [560, 215, 95], [820, 90, 120], [1190, 180, 140], [1530, 95, 110], [330, 300, 80], [1010, 290, 90], [1450, 310, 120], [690, 350, 100]]) {
    const t = y / 360;
    cloud(x, y, s, mix(0x24489a, 0x4a78c6, t), mix(0x4a74c4, 0x86acea, t));
  }
}

// ---------- Biển ----------
function ripples(a, rnd, x0, x1, y0, y1, n) {
  for (let i = 0; i < n; i++) {
    const t = rnd() ** 1.3;
    const y = y0 + t * (y1 - y0);
    const len = (12 + rnd() * 40) * (0.5 + t * 1.6);
    const x = x0 + rnd() * (x1 - x0);
    a.poly(rnd() < 0.45 ? WATER.light : rnd() < 0.6 ? WATER.deep : WATER.hi, [x, y, x + len * 0.5, y - 1.2 - t * 2.2, x + len, y, x + len * 0.5, y + 1 + t * 1.6], 0.65);
  }
}

// Đảo chính: nhà gothic chóp nhọn chen nhau quanh tháp Hell Climb Pillar
const HUB = 2330;
function mainIsland(a) {
  const rnd = seeded(72);
  const roof = (x, y, w, h, C) => {
    a.poly(C.dark, [x - w / 2 - 1.5, y, x, y - h, x + w / 2 + 1.5, y]);
    a.poly(C.light, [x - w / 2 - 1.5, y, x, y - h, x + w * 0.06, y]);
  };
  const house = (x, w, h, C, k) => {
    a.rect(C.shade, x - w / 2, SHORE - h, w, h);
    a.rect(C.mid, x - w / 2, SHORE - h, w * 0.6, h);
    roof(x, SHORE - h, w, 22 + k * 30, C);
    for (let y = SHORE - h + 12; y < SHORE - 16; y += 24) a.arch(rnd() < 0.2 ? LAMP : C.deep, x - w * 0.1, y + 11, 6, 12);
  };
  const rise = (x) => 58 * Math.max(0, 1 - Math.abs(x - HUB) / 430);
  for (let x = 1905; x < 2770; x += 27) house(x, 30, 62 + rnd() * 34 + rise(x), { ...FAR, mid: FAR.shade, shade: FAR.dark, light: FAR.mid }, rnd());
  // tháp khổng lồ
  drum(a, FAR, HUB - 38, 150, 76, SHORE - 150);
  for (const y of [205, 262, 320, 378]) hoop(a, FAR, HUB - 41, y, 82, 6);
  for (const y of [240, 298, 356]) for (const d of [-18, 6]) niche(a, FAR, HUB + d, y, 8, 18, y === 298);
  hoop(a, FAR, HUB - 50, 128, 100, 20);
  battlement(a, FAR, HUB - 48, 128, 96, 6, 12);
  roof(HUB, 118, 58, 92, FAR);
  // tháp nhọn nhỏ
  for (const [x, y] of [[2110, 262], [2215, 236], [2468, 246], [2585, 272]]) {
    drum(a, FAR, x - 9, y, 18, SHORE - y);
    hoop(a, FAR, x - 12, y - 4, 24, 6);
    roof(x, y - 4, 20, 58, FAR);
  }
  for (let x = 1890; x < 2790; x += 34 + rnd() * 10) house(x, 30 + rnd() * 10, 34 + rnd() * 26 + rise(x) * 0.5, FAR, rnd());
  // bờ đá và bọt sóng
  a.poly(FAR.dark, [1846, SHORE + 8, 1880, SHORE - 6, 2790, SHORE - 6, 2830, SHORE + 8, 2780, SHORE + 15, 1900, SHORE + 15]);
  a.poly(FAR.light, [1852, SHORE + 3, 1880, SHORE - 6, 2790, SHORE - 6, 2822, SHORE + 3, 2780, SHORE, 1890, SHORE]);
  for (let x = 1840; x < 2830; x += 16 + rnd() * 22) a.ell(WATER.hi, x, SHORE + 14 + rnd() * 3, 9 + rnd() * 10, 2.2, 0.8);
}

// Cầu gỗ gấp khúc: lối đi duy nhất từ đảo chính sang, tới cổng vòm. [mép xa x, y, mép gần x, y]
const BRIDGE = [[1335, 604, 1455, 604], [1400, 542, 1480, 564], [1700, 526, 1715, 542], [1775, 494, 1800, 506], [1905, 474, 1915, 482]];
function bridge(a) {
  const rnd = seeded(28);
  for (let i = BRIDGE.length - 2; i >= 0; i--) {
    const [p, q] = [BRIDGE[i], BRIDGE[i + 1]];
    const at = (t) => p.map((v, k) => v + (q[k] - v) * t);
    const n = Math.max(4, Math.round(Math.hypot(q[2] - p[2], q[3] - p[3]) / (17 - i * 3)));
    for (let k = 0; k <= n; k += 3) {
      const [, , x, y] = at(k / n);
      const s = 1 - (i + k / n) * 0.17;
      a.rect(WOOD.dark, x - 4 * s, y, 8 * s, 32 * s);
      a.rect(WOOD.mid, x - 4 * s, y, 3.5 * s, 32 * s);
      a.ell(WATER.hi, x, y + 32 * s, 11 * s, 2.4 * s, 0.8);
    }
    const d = 7 - i * 1.3;
    a.poly(WOOD.dark, [p[2], p[3], q[2], q[3], q[2], q[3] + d, p[2], p[3] + d]);
    for (let k = 0; k < n; k++) {
      const [A, B] = [at(k / n), at((k + 0.9) / n)];
      a.poly(WOOD.dark, [...A, ...at((k + 1) / n).slice(2), ...at((k + 1) / n).slice(0, 2)]);
      a.poly([WOOD.light, WOOD.hi, WOOD.mid][Math.floor(rnd() * 3)], [A[0], A[1], A[2], A[3], B[2], B[3], B[0], B[1]]);
    }
  }
}

function sea(a) {
  const rnd = seeded(30);
  a.vgrad([[0, 0x5f8cd8], [0.12, WATER.light], [0.5, WATER.mid], [1, WATER.deep]], -SIDE, SEA, W + SIDE * 2, BACK - SEA + 30);
  a.rect(0xa9c8f6, -SIDE, SEA, W + SIDE * 2, 2, 0.8);
  ripples(a, rnd, -SIDE, W, SEA + 6, BACK, 900);
  mainIsland(a);
  // bóng đảo dưới nước
  for (let i = 0; i < 110; i++) {
    const y = SHORE + 20 + rnd() * 80;
    a.rect(FAR.dark, 1880 + rnd() * 880, y, 24 + rnd() * 60, 2.4, 0.4);
  }
  bridge(a);
}

// ---------- Tường phía sau ----------
// Tường đá cao ở hai đầu map, đỉnh răng cưa, mép trong vỡ
function endWall(a, rnd, m) {
  const X = (x) => (m ? W - x : x);
  const q = [[-SIDE - 10, FLOOR], [-SIDE - 10, -240], [20, -240], [20, -210], [50, -210], [50, -240], [90, -240], [90, -210], [120, -210], [120, -240], [165, -240], [172, -90], [180, 40], [215, 90], [205, 300], [240, 350], [250, FLOOR]];
  masonry(a, rnd, poly(...q.map(([x, y]) => [X(x), y])), m ? [W - 250, -240, 300, 890] : [-50, -240, 300, 890], STONE, 34, 76);
  for (const y of [-120, 130, 380]) niche(a, STONE, X(84), y + 60, 24, 74);
  rubble(a, rnd, STONE, X(262), FLOOR, 7, 90);
}

function ruins(a, rnd) {
  masonry(a, rnd, poly([240, BACK], [240, 300], [330, 300], [330, 326], [370, 326], [370, 300], [430, 300], [430, 326], [470, 326], [470, 300], [520, 300], [560, 380], [700, 380], [700, 404], [740, 404], [740, 380], [810, 380], [828, 470], [850, BACK]), [240, 300, 610, 300], OLD);
  masonry(a, rnd, poly([4560, BACK], [4560, 330], [4480, 330], [4480, 356], [4440, 356], [4440, 330], [4380, 330], [4380, 356], [4340, 356], [4340, 330], [4280, 330], [4240, 420], [4120, 420], [4108, 500], [4090, BACK]), [4090, 330, 470, 270], OLD);
  for (const x of [300, 610, 760]) niche(a, OLD, x, 470, 24, 62);
  for (const x of [4170, 4520]) niche(a, OLD, x, 500, 24, 58);
  // pháo đài tròn
  drum(a, OLD, 930, 400, 172, BACK - 400);
  for (const y of [440, 490, 540]) a.rect(OLD.dark, 930, y, 172, 2, 0.5);
  hoop(a, OLD, 918, 380, 196, 22);
  battlement(a, OLD, 918, 380, 196, 5);
  niche(a, OLD, 1015, 560, 36, 70);
  for (const x of [966, 1064]) niche(a, OLD, x, 470, 18, 40);
}

function balustrade(a, x0, x1) {
  a.rect(STONE.deep, x0, BACK - 4, x1 - x0, 6, 0.5);
  for (let x = x0 + 12; x < x1; x += 27) {
    a.rect(STONE.shade, x - 4, 556, 9, 42);
    a.rect(STONE.light, x - 4, 556, 4, 42);
    a.ell(STONE.shade, x + 0.5, 582, 7.5, 10);
    a.ell(STONE.light, x - 1.5, 581, 4.5, 8);
  }
  slab(a, STONE, x0, 594, x1 - x0, 9);
  slab(a, STONE, x0, 545, x1 - x0, 12);
}

// ---------- Sân đá ----------
// Mặt dựng đứng của đảo, cùng một kiểu gạch cho cảnh gần và phần dưới (mỗi hàng tự bốc số theo thứ tự hàng nên hai ảnh khớp nhau)
function face(a, r0, r1) {
  for (let r = r0; r < r1; r++) {
    const rnd = seeded(500 + r * 37);
    const y = FACE + r * ROW;
    const dim = Math.min(1, r / 6);
    const tone = [mix(STONE.mid, OLD.shade, dim), mix(STONE.shade, OLD.shade, dim), mix(0x5b6b9c, OLD.dark, dim)];
    a.rect(mix(STONE.dark, OLD.deep, dim), -SIDE, y, W + SIDE * 2, ROW);
    for (let x = -SIDE - (r % 2) * 90 - 10; x < W + SIDE; ) {
      const w = 140 + rnd() * 90;
      const col = tone[Math.floor(rnd() * 3)];
      a.rect(col, x + 2, y + 3, w - 4, ROW - 5);
      a.rect(mix(col, 0xc8d6f4, 0.28), x + 2, y + 3, w - 4, 5);
      a.rect(mix(col, 0x141c40, 0.35), x + 2, y + ROW - 9, w - 4, 7);
      const [q, cx, up, lean] = [rnd(), x + w * (0.2 + rnd() * 0.6), rnd() < 0.5, (rnd() - 0.5) * 30];
      if (q < 0.17) { // vết nứt từ mép trên hay mép dưới viên đá, mỗi vết một dáng
        const crack = [cx, up ? y + 3 : y + ROW - 9];
        for (let k = 1; k <= 4; k++) crack.push(cx + (lean * k) / 4 + (rnd() - 0.5) * 11, crack[1] + (up ? 1 : -1) * k * (7 + rnd() * 5));
        a.line(mix(col, STONE.deep, 0.6), 2, crack, 0.8);
        if (q < 0.09) a.line(mix(col, STONE.deep, 0.6), 1.5, [crack[4], crack[5], crack[4] + 12, crack[5] + (up ? 9 : -9)], 0.8);
      }
      x += w;
    }
  }
}

function yard(a, rnd) {
  for (const [x0, x1] of [[-SIDE, PIT.x0], [PIT.x1, W + SIDE]]) {
    a.vgrad([[0, STONE.mid], [1, STONE.light]], x0, BACK, x1 - x0, FLOOR - BACK);
    for (let x = x0; x < x1; x += 96) { // phiến lát, xiên theo chiều sâu
      if (rnd() < 0.5) a.poly(rnd() < 0.5 ? STONE.hi : STONE.shade, [x + 14, BACK, Math.min(x1, x + 110), BACK, Math.min(x1, x + 96), FLOOR, x, FLOOR], 0.22);
      a.line(STONE.shade, 2, [x + 14, BACK, x, FLOOR], 0.8);
    }
    a.line(STONE.shade, 1.6, [x0, BACK + 15, x1, BACK + 15], 0.7);
    // mép sân: phiến đá dày, chỗ người đứng
    a.rect(STONE.mid, x0, FLOOR, x1 - x0, FACE - FLOOR);
    a.rect(STONE.hi, x0, FLOOR, x1 - x0, 6);
    a.rect(STONE.dark, x0, FACE - 7, x1 - x0, 7);
    for (let x = x0 + 30 + rnd() * 60; x < x1; x += 110 + rnd() * 60) {
      a.rect(STONE.dark, x, FLOOR + 5, 2.5, FACE - FLOOR - 5, 0.8);
      if (rnd() < 0.3) a.poly(STONE.shade, [x + 20, FLOOR, x + 44, FLOOR, x + 34, FLOOR + 9]);
    }
  }
}

// ---------- Hố chông ----------
function spike(a, x, tip, foot, w, C) {
  a.poly(C.shade, [x - w, foot, x, tip, x + w, foot]);
  a.poly(C.light, [x - w, foot, x, tip, x + w * 0.1, foot]);
  a.poly(C.hi, [x - w * 0.55, foot, x, tip, x - w * 0.2, foot]);
}
function pit(a, rnd) {
  const { x0, x1, tip } = PIT;
  const { c } = a;
  // bờ xa cong, thấy lòng hố
  const rim = (d) => (q) => {
    q.moveTo(x0, FLOOR + d * 0.3);
    q.quadraticCurveTo(x0 + 40, BACK - 4 + d, x0 + 170, BACK - 14 + d);
    q.lineTo(x1 - 170, BACK - 14 + d);
    q.quadraticCurveTo(x1 - 40, BACK - 4 + d, x1, FLOOR + d * 0.3);
    q.lineTo(x1, BED);
    q.lineTo(x0, BED);
    q.closePath();
  };
  const fill = (d, col) => {
    c.beginPath();
    rim(d)(c);
    c.fillStyle = css(col);
    c.fill();
  };
  fill(0, STONE.light);
  a.line(STONE.hi, 3, [x0 + 172, BACK - 13, x1 - 172, BACK - 13]);
  for (let x = x0 + 210; x < x1 - 180; x += 74) a.line(STONE.shade, 2, [x, BACK - 12, x - 3, BACK + 3], 0.8);
  fill(18, STONE.shade);
  fill(24, STONE.deep);
  c.save();
  c.beginPath();
  rim(24)(c);
  c.clip();
  a.vgrad([[0, 0x222d5a], [0.35, 0x0f1638], [1, 0x080c22]], x0, BACK, x1 - x0, BED - BACK);
  // bốn hàng, càng gần càng to và sáng
  const dim = (k) => ({ hi: mix(STEEL.hi, 0x182250, k), light: mix(STEEL.light, 0x182250, k), shade: mix(STEEL.shade, 0x101838, k) });
  for (const [y, step, w, k, foot] of [[626, 13, 4, 0.66, 720], [640, 15, 5, 0.48, 760], [658, 18, 6, 0.28, 800]]) {
    for (let x = x0 + 8 + rnd() * 8; x < x1; x += step * (0.85 + rnd() * 0.3)) spike(a, x, y - 4 + rnd() * 9, foot, w, dim(k));
    a.vgrad([[0, 0x0c1230, 0], [1, 0x0c1230, 0.55]], x0, y + 10, x1 - x0, foot - y);
  }
  c.restore();
  a.vgrad([[0, 0x0a1030, 0], [0.5, 0x0a1030, 0.75], [1, 0x080c22, 1]], x0, 700, x1 - x0, BED - 700);
  for (let x = PIT.first; x < x1 - 4; x += PIT.step) spike(a, x, tip - 2 + rnd() * 4, BED, 8, STEEL);
  a.vgrad([[0, 0x0a1030, 0], [1, 0x0a1030, 0.72]], x0, 730, x1 - x0, BED - 730);
  // hai vách hố
  for (const [x, w, col] of [[x0, 9, STONE.dark], [x1 - 9, 9, STONE.light]]) a.rect(col, x, FLOOR + 4, w, BED - FLOOR - 4);
}

// ---------- Bờ trái ----------
function gate(a, rnd) {
  const outer = [[1150, FLOOR], [1150, 330], [1215, 330], [1215, 262], [1290, 262], [1290, 180], [1500, 180], [1500, 262], [1575, 262], [1575, 330], [1640, 330], [1652, 420], [1640, FLOOR]];
  const hole = (c, r) => {
    c.moveTo(1395 - r, FLOOR);
    c.lineTo(1395 - r, 415);
    c.arc(1395, 415, r, Math.PI, 0);
    c.lineTo(1395 + r, FLOOR);
    c.closePath();
  };
  masonry(a, rnd, (c) => { poly(...outer)(c); hole(c, 115); }, [1150, 180, 502, 460], STONE, 30, 64);
  // vành đá quanh lòng cổng
  const { c } = a;
  for (const [r0, r1, col] of [[139, 115, STONE.dark], [135, 119, STONE.light], [135, 129, STONE.hi]]) {
    c.beginPath();
    hole(c, r0);
    hole(c, r1);
    c.fillStyle = css(col);
    c.fill('evenodd');
  }
  for (let i = 1; i < 12; i++) {
    const t = Math.PI + (Math.PI * i) / 12;
    a.line(STONE.dark, 2.4, [1395 + Math.cos(t) * 118, 415 + Math.sin(t) * 118, 1395 + Math.cos(t) * 136, 415 + Math.sin(t) * 136], 0.8);
  }
  for (let y = 460; y < FLOOR; y += 44) for (const s of [-1, 1]) a.line(STONE.dark, 2.4, [1395 + s * 118, y, 1395 + s * 136, y], 0.8);
  // lòng cổng dày: thành trong bên phải hứng trăng
  a.poly(STONE.light, [1510, 415, 1494, 424, 1494, BACK, 1510, FLOOR]);
  a.poly(STONE.dark, [1280, 415, 1290, 424, 1290, BACK, 1280, FLOOR]);
  // đĩa tròn trên đỉnh và hai đĩa trăng khuyết (manga)
  for (const [r, col] of [[42, STONE.dark], [39, STONE.light], [30, STONE.shade], [25, STONE.mid], [14, STONE.dark], [10, STONE.hi]]) a.circ(col, 1395, 236, r);
  for (let i = 0; i < 12; i++) a.circ(STONE.hi, 1395 + Math.cos((i * Math.PI) / 6) * 34, 236 + Math.sin((i * Math.PI) / 6) * 34, 2.4);
  for (const x of [1210, 1580]) {
    a.circ(STONE.dark, x, 420, 23);
    a.circ(STONE.light, x, 420, 20);
    a.circ(STONE.shade, x, 420, 16);
    a.circ(STONE.hi, x - 2, 420, 12);
    a.circ(STONE.shade, x + 5, 418, 11);
  }
  slab(a, STONE, 1140, 318, 88);
  slab(a, STONE, 1562, 318, 88);
  slab(a, STONE, 1278, 164, 234, 20);
  rubble(a, rnd, STONE, 1180, FLOOR, 6, 90);
}

// Cột có tượng chim xoè cánh
function winged(a) {
  const x = 1684;
  a.rect(STONE.shade, x - 38, FLOOR - 24, 76, 24);
  hoop(a, STONE, x - 34, FLOOR - 40, 68, 16);
  drum(a, STONE, x - 27, 364, 54, FLOOR - 404);
  for (let y = 400; y < 590; y += 48) a.poly(STONE.dark, [x - 27, y, x + 27, y + 10, x + 27, y + 13, x - 27, y + 3], 0.7);
  hoop(a, STONE, x - 36, 340, 72, 22);
  hoop(a, STONE, x - 28, 328, 56, 12);
  const bird = (d, col) => {
    a.poly(col, [x - 12 + d, 328, x - 15 + d, 292, x - 4 + d, 268, x + 10 + d, 262, x + 24 + d, 270, x + 13 + d, 276, x + 15 + d, 300, x + 9 + d, 328]);
  };
  a.poly(STONE.shade, [x + 6, 300, x + 30, 262, x + 58, 226, x + 52, 254, x + 60, 256, x + 44, 276, x + 50, 280, x + 28, 298, x + 12, 316]);
  bird(0, STONE.mid);
  a.poly(STONE.light, [x - 12, 328, x - 15, 292, x - 4, 268, x + 4, 264, x + 2, 300, x - 3, 328]);
  a.poly(STONE.light, [x - 8, 304, x - 26, 270, x - 56, 236, x - 48, 262, x - 58, 264, x - 42, 282, x - 48, 288, x - 26, 302, x - 10, 320]);
  a.poly(STONE.hi, [x - 14, 292, x - 26, 270, x - 56, 236, x - 38, 266]);
}

function urn(a, x) {
  a.rect(STONE.shade, x - 30, 598, 60, 42);
  a.rect(STONE.light, x - 30, 598, 36, 42);
  slab(a, STONE, x - 35, 592, 70, 9);
  const { c } = a;
  const body = (k0, k1, col) => {
    c.beginPath();
    c.moveTo(x + 13 * k0, 592);
    c.quadraticCurveTo(x + 44 * k0, 566, x + 24 * k0, 540);
    c.lineTo(x + 24 * k1, 540);
    c.quadraticCurveTo(x + 44 * k1, 566, x + 13 * k1, 592);
    c.closePath();
    c.fillStyle = css(col);
    c.fill();
  };
  body(-1, 1, STONE.shade);
  body(-1, 0.3, STONE.mid);
  body(-1, -0.2, STONE.light);
  body(-0.8, -0.5, STONE.hi);
  slab(a, STONE, x - 31, 532, 62, 9);
}

function leftBank(a, rnd) {
  masonry(a, rnd, poly([430, FLOOR], [430, 500], [700, 500], [712, 560], [700, FLOOR]), [430, 500, 282, 140], STONE);
  slab(a, STONE, 424, 488, 284);
  rubble(a, rnd, STONE, 730, FLOOR, 8, 110);
  // bệ đá trên hai chân cột
  for (const x of [916, 1034]) {
    hoop(a, STONE, x - 6, 488, 32, 10);
    drum(a, STONE, x, 498, 20, 130);
    hoop(a, STONE, x - 6, 626, 32, 14);
  }
  slab(a, STONE, 900, 470, 170);
  urn(a, 1105);
  gate(a, rnd);
  winged(a);
}

// ---------- Bờ phải: tháp mái vòm ----------
function tower(a) {
  const c = 3760;
  // tầng trệt: hàng vòm
  drum(a, STONE, c - 230, 476, 460, FLOOR - 476);
  for (let i = -3; i <= 3; i++) {
    niche(a, STONE, c + i * 62, FLOOR - 12, 40, 118, i === -3 || i === -2);
    if (i < 3) { a.rect(STONE.dark, c + i * 62 + 28, 530, 7, 98, 0.5); a.rect(STONE.hi, c + i * 62 + 26, 530, 3, 98, 0.6); }
  }
  hoop(a, STONE, c - 236, FLOOR - 14, 472, 14);
  // tầng một, tầng hai
  drum(a, STONE, c - 185, 200, 370, 262);
  for (const i of [-2, -1, 0, 1, 2]) {
    niche(a, STONE, c + i * 68, 424, 34, 88, i === -1);
    niche(a, STONE, c + i * 68, 278, 24, 50);
  }
  a.rect(STONE.shade, c - 185, 330, 370, 3);
  hoop(a, STONE, c - 202, 184, 404, 22);
  // cổ vòm và mái
  drum(a, STONE, c - 150, 104, 300, 80);
  for (let i = -3; i <= 3; i++) niche(a, STONE, c + i * 40, 178, 20, 54, i === 0);
  const g = a.c;
  const cap = (k0, k1, col) => {
    g.beginPath();
    g.moveTo(c + 158 * k0, 96);
    g.bezierCurveTo(c + 158 * k0, -20, c + 80 * k0, -84, c, -92);
    g.bezierCurveTo(c + 80 * k1, -84, c + 158 * k1, -20, c + 158 * k1, 96);
    g.closePath();
    g.fillStyle = css(col);
    g.fill();
  };
  cap(-1, 1, DOME.dark);
  cap(-1, 0.62, DOME.mid);
  cap(-1, 0.1, DOME.light);
  cap(-0.78, -0.5, DOME.hi);
  for (const k of [-0.86, -0.36, 0.1, 0.5, 0.82]) cap(k - 0.012, k + 0.012, DOME.dark);
  hoop(a, STONE, c - 166, 92, 332, 14);
  drum(a, STONE, c - 24, -136, 48, 46);
  niche(a, STONE, c - 2, -96, 14, 30, true);
  hoop(a, STONE, c - 31, -142, 62, 8);
  a.poly(DOME.dark, [c - 28, -142, c - 18, -162, c, -172, c + 18, -162, c + 28, -142]);
  a.poly(DOME.light, [c - 28, -142, c - 18, -162, c, -172, c + 2, -142]);
  a.rect(STONE.hi, c - 1.5, -212, 3, 42);
  a.circ(STONE.hi, c, -186, 6);
  // hai gờ đứng được
  slab(a, STONE, c - 246, 458, 492, 20);
  slab(a, STONE, c - 206, 288, 412, 18);
}

function watch(a) { // tháp canh nhỏ
  drum(a, STONE, 4402, 150, 56, FLOOR - 150);
  for (const y of [285, 395, 505]) { hoop(a, STONE, 4398, y - 100, 64, 6); niche(a, STONE, 4430, y, 22, 52, y === 285); }
  hoop(a, STONE, 4396, FLOOR - 18, 68, 18);
  hoop(a, STONE, 4388, 130, 84, 20);
  a.poly(DOME.dark, [4394, 130, 4404, 100, 4430, 84, 4456, 100, 4466, 130]);
  a.poly(DOME.light, [4394, 130, 4404, 100, 4430, 84, 4434, 130]);
  a.rect(STONE.hi, 4428.5, 48, 3, 38);
}

function rightBank(a, rnd) {
  masonry(a, rnd, poly([3180, FLOOR], [3180, 520], [3400, 520], [3392, 580], [3400, FLOOR]), [3180, 520, 220, 120], STONE);
  slab(a, STONE, 3172, 508, 236);
  rubble(a, rnd, STONE, 3436, FLOOR, 5, 60);
  urn(a, 3120);
  tower(a);
  masonry(a, rnd, poly([4130, FLOOR], [4130, 500], [4330, 500], [4342, 560], [4330, FLOOR]), [4130, 500, 212, 140], STONE);
  slab(a, STONE, 4122, 488, 216);
  watch(a);
  rubble(a, rnd, STONE, 4080, FLOOR, 7, 80);
}

function near(a, w, bottom) {
  const rnd = seeded(85);
  sea(a);
  ruins(a, rnd);
  balustrade(a, 1652, PIT.x0 + 24);
  balustrade(a, PIT.x1 - 24, 3530);
  face(a, 0, Math.ceil((bottom - FACE) / ROW));
  yard(a, rnd);
  pit(a, rnd);
  endWall(a, rnd, 0);
  endWall(a, rnd, 1);
  leftBank(a, rnd);
  rightBank(a, rnd);
}

// ---------- Phần dưới, chỉ thấy lúc camera lùi xa: chân đảo, sóng, biển trải về phía người xem ----------
const FOOT = FACE + ROW * 5;
const BELOW = { top: 880, bottom: 1780, paint: below };
function below(a) {
  const rnd = seeded(1080);
  face(a, 2, 5);
  // hàng vòm thoát nước sát mặt biển
  a.rect(OLD.dark, -SIDE, FOOT - 96, W + SIDE * 2, 96);
  slab(a, OLD, -SIDE, FOOT - 100, W + SIDE * 2, 16);
  for (let x = 40; x < W; x += 210) niche(a, OLD, x + 60, FOOT + 6, 96, 78);
  a.vgrad([[0, 0x2c55a6], [0.2, WATER.mid], [1, 0x0b1a48]], -SIDE, FOOT, W + SIDE * 2, BELOW.bottom - FOOT);
  ripples(a, rnd, -SIDE, W, FOOT + 30, BELOW.bottom, 520);
  // từng dãy sóng, càng gần càng to
  const { c } = a;
  for (const [y, s] of [[1180, 0.7], [1255, 0.95], [1350, 1.25], [1470, 1.6], [1610, 2], [1750, 2.4]]) {
    for (let x = -220 + rnd() * 160; x < W; x += (210 + rnd() * 190) * s) {
      const l = (190 + rnd() * 130) * s;
      const h = (9 + rnd() * 6) * s;
      const yy = y + (rnd() - 0.5) * 50 * s;
      const crest = (k0, k1, up, down, col, al) => { // lưỡi liềm nằm ngang, hai đầu nhọn
        const [p, q] = [x + l * k0, x + l * k1];
        c.beginPath();
        c.moveTo(p, yy);
        c.quadraticCurveTo((p + q) / 2, yy - h * up * 2, q, yy);
        c.quadraticCurveTo((p + q) / 2, yy - h * down * 2, p, yy);
        c.fillStyle = css(col, al);
        c.fill();
      };
      crest(0, 1, 1, -0.5, WATER.light, 0.55);
      crest(0.06, 0.96, 0.75, -0.45, WATER.mid, 1);
      crest(0.14, 0.8, 0.95, 0.68, 0xc4dafc, 0.85);
      if (rnd() < 0.5) crest(0.5, 1.12, 0.1, -0.25, WATER.dark, 0.5);
    }
  }
  // bọt sóng vỗ vào chân đảo
  for (let x = -SIDE; x < W + SIDE; x += 26 + rnd() * 26) {
    const r = 12 + rnd() * 22;
    a.ell(WATER.light, x, FOOT + 8, r * 1.3, r * 0.6);
    a.ell(0xd6e6ff, x + 4, FOOT + 2, r, r * 0.45, 0.95);
  }
  for (let i = 0; i < 150; i++) a.circ(0xe6f0ff, rnd() * W, FOOT - rnd() ** 2 * 80, 1.5 + rnd() * 3.5, 0.85);
}

const spot = (o) => ({ ...o, draw() {} }); // chỗ đứng đã vẽ sẵn trong cảnh

export const supplena = {
  id: 'supplena',
  name: 'AIR SUPPLENA ISLAND',
  part: 'PART 2',
  tip: 'Stay off the spikes. They bleed you dry!',
  w: W,
  pad: { x: SIDE, top: -260, bottom: 900 },
  sky: SKY,
  cuts: [2400], // cảnh gần cắt làm hai ảnh ở đây (điện thoại không nhận ảnh rộng quá 4096)
  farW: 4960, // hai số này chỉ dùng cho trang xem map
  farTop: -830,
  spawns: [1775, 3025],
  ground: [[0, FLOOR], [PIT.x0, FLOOR], [PIT.x0, PIT.tip], [PIT.x1, PIT.tip], [PIT.x1, FLOOR], [W, FLOOR]],
  pit: PIT,
  plats: [
    { x: 566, y: 488, w: 284, thick: 150 }, // tường gãy
    { x: 985, y: 470, w: 170 }, // bệ đá
    { x: 1184, y: 318, w: 88 }, // vai cổng vòm
    { x: 1606, y: 318, w: 88 },
    { x: 1395, y: 164, w: 234 }, // đỉnh cổng vòm
    { x: 3290, y: 508, w: 236, thick: 130 }, // tường gãy
    { x: 3760, y: 458, w: 492 }, // ban công tháp
    { x: 3760, y: 288, w: 412 }, // gờ tầng hai
    { x: 4230, y: 488, w: 216, thick: 150 }, // bậc tường
  ].map(spot),
  far,
  near,
  below: BELOW,
  gimmick: spikes,
};
