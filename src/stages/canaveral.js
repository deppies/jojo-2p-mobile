// CAPE CANAVERAL (phần 6 - Stone Ocean): khu đón khách của trung tâm vũ trụ Kennedy, nơi Jolyne đấu C-MOON (anime tập 33-35).
// File này chỉ vẽ cảnh. Cơ chế (Pucci và C-MOON đổi trọng lực, map xoay): cmoon.js. Ghi chú đối chiếu: design/ghi-chu/canaveral.md
//
// Cảnh là một cái hộp nhìn phối cảnh một điểm tụ: sân gạch (nền), hai mặt nhà (trái, phải), mái giàn thép (trần).
// Mặt nào cũng vẽ trọn để lúc C-MOON lật trọng lực và map xoay thì mặt đó thành sàn.
import { css, seeded } from '../art.js';
import { cmoon } from './cmoon.js';

const W = 4800; // lòng sân: x 0..W, y TOP..FLOOR
const FLOOR = 640;
const TOP = -710;
const VL = 1200; // điểm tụ của nửa trái và nửa phải; quãng giữa nhìn thẳng, như một dãy sân dài
const VR = W - 1200;
const VY = (FLOOR + TOP) / 2;
const BACK = 0.25; // độ sâu của dãy nhà phía sau (0 là chỗ hai người đứng, âm là phía trước)
const FRONT = -0.66; // sát người xem nhất: đủ để mặt nào cũng kín màn hình lúc nó làm sàn
const EXTRA = 260; // ảnh vẽ tràn ra ngoài sân, mỗi bên
const HIGH = -900; // cảnh gần vẽ nét đầy đủ trong khoảng này
const LOW = 870;
const DEEP = 1200; // ngoài khoảng đó vẽ thêm tới đây tính từ nền, từ mái (chỉ thấy lúc camera lùi xa, hay lúc map xoay)

const mix = (a, b, t) => {
  const f = (s) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (f(16) << 16) | (f(8) << 8) | f(0);
};
const dark = (c, t) => mix(c, 0x1a2036, t);

// Điểm trong không gian (x, y, độ sâu z) -> điểm trên hình
const vx = (x) => Math.max(VL, Math.min(VR, x));
const at = (x, y, z) => [vx(x) + (x - vx(x)) / (1 + z), VY + (y - VY) / (1 + z)];
// Bốn mặt: (u chạy dọc mặt, z độ sâu)
const floor = (u, z) => at(u, FLOOR, z);
const ceil = (u, z) => at(u, TOP, z);
const left = (u, z) => at(0, u, z);
const right = (u, z) => at(W, u, z);
const quad = (a, side, c, u0, u1, z0, z1, al = 1) => a.poly(c, [...side(u0, z0), ...side(u1, z0), ...side(u1, z1), ...side(u0, z1)], al);
const seam = (a, side, c, w, u0, z0, u1, z1, al = 1) => a.line(c, w, [...side(u0, z0), ...side(u1, z1)], al);

// ---------- Cảnh xa: trời, nhà lắp ráp, tàu con thoi trên bệ, rừng thấp ----------
// Mây kiểu anime: cụm tròn trắng, bụng phẳng xanh xám
function cloud(a, x, y, w, rnd) {
  const n = Math.max(5, Math.round(w / 26));
  const lump = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const k = Math.sin(Math.PI * (0.12 + 0.76 * t));
    lump.push([x + (t - 0.5) * w * 0.86, y - k * w * (0.08 + rnd() * 0.07), w * (0.07 + 0.075 * k * (0.7 + rnd() * 0.6))]);
  }
  const { c } = a;
  c.save();
  c.beginPath();
  c.rect(x - w, y - w, w * 2, w); // đáy mây phẳng
  c.clip();
  for (const [px, py, r] of lump) a.circ(0x8fc3ea, px + 2, py + 3, r + 2.5);
  for (const [px, py, r] of lump) a.circ(0xffffff, px, py, r);
  for (const [px, py, r] of lump) a.ell(0xcfe6f7, px + r * 0.15, py + r * 0.75, r * 0.95, r * 0.5);
  c.restore();
  a.poly(0xffffff, [x - w * 0.62, y, x - w * 0.36, y - w * 0.035, x + w * 0.4, y - w * 0.04, x + w * 0.66, y + 1, x + w * 0.2, y + w * 0.022, x - w * 0.3, y + w * 0.018]);
  a.poly(0xb9dbf3, [x - w * 0.4, y + w * 0.004, x + w * 0.46, y + w * 0.002, x + w * 0.18, y + w * 0.022, x - w * 0.28, y + w * 0.018]);
}

// Bụi cây: nhiều cụm lá hai tông, mặt trên sáng
function bush(a, x, y, w, h, rnd, base = 0x2f7d3a) {
  const n = Math.max(4, Math.round(w / 22));
  for (const [c, dy, k] of [[dark(base, 0.42), 0, 1], [base, -h * 0.1, 0.86], [mix(base, 0x9be05a, 0.42), -h * 0.26, 0.5]]) {
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const r = h * (0.36 + 0.2 * rnd()) * k;
      a.ell(c, x + (t - 0.5) * w * 0.94 + (rnd() - 0.5) * 8, y - h * (0.22 + 0.42 * Math.sin(Math.PI * t) * (0.6 + rnd() * 0.5)) + dy, r * 1.25, r);
    }
  }
}

// Cọ: thân cong có khấc, tán nhiều tàu lá rủ, mỗi tàu hai tông và lá xẻ
function palm(a, x, y, h, size, rnd, lean = 0) {
  const tx = x + lean;
  const ty = y - h;
  const tw = size * 0.085;
  const trunk = (t) => [x + lean * t * t, y - h * t];
  for (let i = 0; i < 14; i++) {
    const [x0, y0] = trunk(i / 14);
    const [x1, y1] = trunk((i + 1) / 14);
    const r0 = tw * (1.25 - i * 0.035);
    a.poly(0x6d5236, [x0 - r0, y0, x0 + r0, y0, x1 + r0 * 0.86, y1, x1 - r0 * 0.86, y1]);
    a.poly(0x94744d, [x0 - r0, y0, x0 - r0 * 0.1, y0, x1 - r0 * 0.1, y1, x1 - r0 * 0.86, y1]);
    a.line(0x4b3826, 1.2, [x0 - r0, y0, x0 + r0, y0 - 1.5], 0.7);
  }
  const fronds = [];
  for (let i = 0; i < 17; i++) fronds.push({ ang: -Math.PI * 1.22 + (i / 16) * Math.PI * 1.44 + (rnd() - 0.5) * 0.1, len: size * (0.78 + rnd() * 0.3) });
  fronds.sort((p, q) => Math.abs(q.ang + Math.PI / 2) - Math.abs(p.ang + Math.PI / 2)); // lá hai bên vẽ trước, lá trên đỉnh vẽ sau
  for (const [i, { ang, len }] of fronds.entries()) {
    const lit = i > 6;
    const col = lit ? mix(0x2f8f3c, 0x8fd94e, 0.15 + rnd() * 0.3) : mix(0x17502c, 0x2f8f3c, rnd() * 0.6);
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const p = (t) => [tx + dx * len * t, ty + dy * len * t * 0.8 + len * 0.62 * t * t];
    const up = [];
    const low = [];
    for (let k = 0; k <= 9; k++) {
      const t = k / 9;
      const [px, py] = p(t);
      const wd = size * 0.15 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.9));
      up.push(px, py - wd * 0.5);
      low.unshift(px - dx * 4, py + wd * (k % 2 ? 1.5 : 0.75));
    }
    a.poly(col, [...up, ...low]);
    const rib = [];
    for (let k = 0; k <= 6; k++) rib.push(...p(k / 6));
    a.line(lit ? 0xc2ef7c : 0x3d8f48, Math.max(1, size * 0.012), rib, 0.7);
  }
}

// Nhà lắp ráp tàu (VAB): khối hộp khổng lồ, mặt trái xám có rãnh dọc, mặt phải trắng có đĩa xanh, cửa cao, cờ treo dọc
function vab(a, x, y, s) {
  const r = (c, px, py, w, h) => a.rect(c, x + px * s, y - (py + h) * s, w * s, h * s);
  a.poly(0x8d97a6, [x - 92 * s, y, x - 92 * s, y - 196 * s, x, y - 212 * s, x, y]);
  for (const [px, w] of [[-84, 20], [-54, 22], [-22, 14]]) {
    a.poly(0x59647a, [x + px * s, y, x + px * s, y - 197 * s, x + (px + w) * s, y - 201 * s, x + (px + w) * s, y]);
    a.poly(0x737e93, [x + px * s, y, x + px * s, y - 196 * s, x + (px + w * 0.35) * s, y - 198 * s, x + (px + w * 0.35) * s, y]);
  }
  for (let i = 1; i < 9; i++) a.line(0x4c5670, 1, [x - 92 * s, y - i * 22 * s, x, y - i * 23.6 * s], 0.5);
  a.poly(0xeef3f8, [x, y, x, y - 212 * s, x + 150 * s, y - 198 * s, x + 150 * s, y]);
  a.poly(0xffffff, [x, y - 206 * s, x, y - 212 * s, x + 150 * s, y - 198 * s, x + 150 * s, y - 192 * s]);
  a.poly(0xb5bfce, [x + 76 * s, y, x + 76 * s, y - 176 * s, x + 106 * s, y - 172 * s, x + 106 * s, y]);
  a.poly(0xd9e0ea, [x + 80 * s, y, x + 80 * s, y - 170 * s, x + 102 * s, y - 167 * s, x + 102 * s, y]);
  for (let i = 1; i < 8; i++) a.line(0xaab5c6, 1, [x + 80 * s, y - i * 21 * s, x + 102 * s, y - i * 20.6 * s]);
  // Đĩa xanh có vệt đỏ và quỹ đạo trắng
  const [dx, dy] = [x + 36 * s, y - 166 * s];
  a.ell(0x1d4fb4, dx, dy, 18 * s, 20 * s);
  a.line(0xffffff, 1.6, [dx - 13 * s, dy + 6 * s, dx - 4 * s, dy - 5 * s, dx + 5 * s, dy + 5 * s, dx + 13 * s, dy - 7 * s]);
  a.line(0xe0403c, 2.4, [dx - 16 * s, dy + 1 * s, dx + 2 * s, dy + 9 * s, dx + 17 * s, dy - 12 * s]);
  // Cờ Mỹ treo dọc
  const fx = x + 114 * s;
  const fy = y - 186 * s;
  for (let i = 0; i < 9; i++) r(i % 2 ? 0xffffff : 0xcf3340, 114 + i * 3, 112, 3.1, 72);
  a.rect(0x27408f, fx, fy + 2 * s, 15 * s, 30 * s);
  for (let i = 0; i < 12; i++) a.circ(0xffffff, fx + (2.5 + (i % 3) * 5) * s, fy + (6 + Math.floor(i / 3) * 7) * s, 1 * s);
  // Nhà thấp dính bên phải và dãy văn phòng
  r(0xcdd6e2, 108, 0, 72, 84);
  r(0xf2f6fa, 108, 78, 72, 6);
  r(0xe6ecf3, 150, 0, 30, 60);
  for (const px of [114, 130]) r(0x8793a8, px, 8, 11, 60);
  r(0xb4bfce, -230, 0, 140, 22);
  r(0xe3e9f0, -230, 18, 140, 6);
  for (let i = 0; i < 12; i++) r(0x5f6d86, -224 + i * 11.4, 7, 7, 7);
  r(0xd5dde8, 182, 0, 120, 17);
  for (let i = 0; i < 9; i++) r(0x6b7890, 188 + i * 12.6, 5, 7, 6);
  a.line(0x6b7890, 1.4, [x - 170 * s, y - 22 * s, x - 170 * s, y - 62 * s]);
  a.line(0x6b7890, 1.4, [x + 232 * s, y - 17 * s, x + 232 * s, y - 50 * s]);
}

// Tàu con thoi dựng trên bệ: thùng cam, hai tên lửa đẩy trắng, tàu trắng, tháp đỡ
function stack(a, x, y, s) {
  const tube = (c, px, w, h, nose) => {
    const l = x + (px - w / 2) * s;
    const t = y - h * s;
    const q = (k) => l + w * k * s;
    a.poly(c, [l, y, l, t + nose * s, q(0.28), t + nose * 0.28 * s, q(0.5), t, q(0.72), t + nose * 0.28 * s, q(1), t + nose * s, q(1), y]);
    a.poly(dark(c, 0.26), [q(0.64), y, q(0.64), t + nose * 0.2 * s, q(0.82), t + nose * 0.5 * s, q(1), t + nose * s, q(1), y]);
  };
  for (let i = 0; i < 9; i++) {
    const yy = y - i * 22 * s;
    a.line(0x66728a, 2, [x + 46 * s, yy, x + 66 * s, yy - 22 * s]);
    a.line(0x66728a, 2, [x + 66 * s, yy, x + 46 * s, yy - 22 * s]);
  }
  a.rect(0x55617a, x + 45 * s, y - 202 * s, 3 * s, 202 * s);
  a.rect(0x8592a8, x + 65 * s, y - 202 * s, 3 * s, 202 * s);
  for (const h of [70, 120, 170]) a.rect(0x66728a, x + 18 * s, y - h * s, 30 * s, 3.5 * s);
  tube(0xe07a34, 0, 34, 196, 46);
  for (let i = 1; i < 6; i++) a.line(0xb85a22, 1, [x - 17 * s, y - i * 25 * s, x + 17 * s, y - i * 25 * s], 0.7);
  tube(0xf4f7fa, -26, 15, 168, 22);
  tube(0xf4f7fa, 27, 15, 168, 22);
  for (const px of [-26, 27]) for (const h of [40, 80, 120]) a.rect(0x8a95a8, x + (px - 7.5) * s, y - h * s, 15 * s, 2 * s);
  // tàu
  const p = (c, pts) => a.poly(c, pts.map((v, i) => (i % 2 ? y - v * s : x + v * s)));
  p(0xffffff, [-12, 14, -12, 92, -7, 112, -1, 120, 5, 112, 10, 92, 10, 14]);
  p(0xdde4ec, [-12, 62, -34, 24, -34, 14, -12, 14]);
  p(0xbac5d3, [10, 62, 32, 24, 32, 14, 10, 14]);
  p(0x232a3c, [-7, 100, -1, 106, 5, 100, 4, 94, -6, 94]);
  a.rect(0x59647a, x - 48 * s, y - 14 * s, 122 * s, 14 * s);
  a.rect(0x8592a8, x - 48 * s, y - 14 * s, 122 * s, 4 * s);
}

function far(a, w, h) {
  const rnd = seeded(62);
  a.vgrad([[0, 0x0a55c4], [0.3, 0x1d82e6], [0.56, 0x5fbcf5], [0.72, 0xc4ebfb], [1, 0xc4ebfb]], 0, 0, w, h);
  for (const [x, y, s] of [[250, 120, 330], [930, 74, 250], [1480, 150, 380], [640, 196, 190], [1180, 214, 210], [60, 262, 260], [830, 306, 300], [1330, 322, 330], [430, 344, 240], [2020, 92, 300], [2560, 160, 360], [3120, 84, 280], [1830, 238, 220], [2300, 268, 250], [2880, 300, 320], [3330, 236, 260], [2010, 350, 260], [2560, 366, 230]]) cloud(a, x, y, s, rnd);
  for (let i = 0; i < 18; i++) {
    const x = rnd() * w;
    const y = 356 + rnd() * 58;
    const l = 120 + rnd() * 190;
    a.poly(0xffffff, [x - l, y, x - l * 0.2, y - 5, x + l, y - 1, x + l * 0.1, y + 5], 0.75);
  }
  // Rặng cây xa, nhà lắp ráp, bệ phóng
  a.rect(0x4f9a6a, 0, 440, w, h - 440);
  for (let i = 0; i < w / 37; i++) a.ell(i % 2 ? 0x5aa877 : 0x6cb886, i * 38, 442 + (rnd() - 0.5) * 6, 34, 11 + rnd() * 8);
  vab(a, 860, 452, 1.42);
  stack(a, 2520, 452, 1.3);
  for (let i = 0; i < w / 72; i++) bush(a, i * 74 + rnd() * 20, 482 + rnd() * 8, 120, 46 + rnd() * 22, rnd, 0x3f9148);
  for (const [x, y, s] of [[92, 470, 46], [160, 478, 40], [700, 474, 50], [760, 480, 42], [1090, 476, 48], [1530, 470, 52], [1600, 478, 44], [1930, 474, 50], [2010, 480, 42], [2800, 474, 52], [2880, 480, 44], [3220, 472, 50]]) palm(a, x, y, s * 2, s, rnd, (rnd() - 0.5) * 16);
  for (let i = 0; i < w / 88; i++) bush(a, i * 92 + rnd() * 24, 528 + rnd() * 10, 150, 62 + rnd() * 24, rnd, 0x2c7a38);
  a.vgrad([[0, 0x2f7d3a], [1, 0x1f5a2c]], 0, 520, w, h - 520);
}

// ---------- Bốn mặt của sân ----------
// Sân lát gạch be, vạch tím xám kẻ ô lớn, chỗ giao nhau màu đỏ gạch
function plaza(a, rnd) {
  quad(a, floor, 0xd9cfb4, -900, W + 900, BACK, FRONT);
  for (let i = 0; i < 1600; i++) { // vài viên sẫm, sáng lẫn vào nhau
    const u = -900 + Math.floor(rnd() * ((W + 1800) / 50)) * 50;
    const z = FRONT + Math.floor(rnd() * 45) * 0.02;
    quad(a, floor, rnd() < 0.55 ? 0xc6b996 : 0xe9e1c8, u, u + 50, z, z + 0.02, 0.55);
  }
  for (let u = -900; u <= W + 900; u += 50) seam(a, floor, 0xa89b7c, 1, u, BACK, u, FRONT, 0.55);
  for (let z = FRONT; z < BACK; z += 0.02) seam(a, floor, 0xa89b7c, 1, -900, z, W + 900, z, 0.5);
  const lanesU = [];
  for (let u = -600; u < W + 900; u += 400) lanesU.push(u);
  const lanesZ = [-0.54, -0.34, -0.14, 0.06, 0.2];
  for (const z of lanesZ) quad(a, floor, 0x8b7fa3, -900, W + 900, z, z + 0.034);
  for (const u of lanesU) quad(a, floor, 0x8b7fa3, u, u + 62, BACK, FRONT);
  for (const z of lanesZ) for (const u of lanesU) quad(a, floor, 0xb4524e, u, u + 62, z, z + 0.034);
  for (const u of lanesU) for (const d of [0, 31, 62]) seam(a, floor, 0x655a80, 1, u + d, BACK, u + d, FRONT, 0.6);
  for (const z of lanesZ) for (const d of [0, 0.017, 0.034]) seam(a, floor, 0x655a80, 1, -900, z + d, W + 900, z + d, 0.6);
  for (let i = 0; i < 52; i++) { // vết nứt
    const [x, y] = floor(rnd() * W, FRONT * 0.7 + rnd() * 0.5);
    a.line(0x6d6250, 1.4, [x, y, x + 12 + rnd() * 18, y + 4 - rnd() * 5, x + 26 + rnd() * 26, y + 2 + rnd() * 6], 0.45);
  }
  const g = a.c.createLinearGradient(0, 640, 0, 1250); // gần người xem tối dần
  g.addColorStop(0, css(0x2a2450, 0));
  g.addColorStop(1, css(0x2a2450, 0.42));
  a.c.fillStyle = g;
  a.c.fillRect(-EXTRA, 640, W + EXTRA * 2, DEEP + 10);
}

// Mặt nhà: tấm bê tông trắng xám ốp ô, cửa kính vỡ, cửa sổ, vết ố. side: left / right
function facade(a, side, rnd, o) {
  quad(a, side, o.wall, TOP, FLOOR, BACK, FRONT);
  for (let u = TOP; u <= FLOOR; u += 50) seam(a, side, o.line, 1, u, BACK, u, FRONT, 0.6);
  for (let z = FRONT; z < BACK + 0.001; z += 0.05) seam(a, side, o.line, 1, TOP, z, FLOOR, z, 0.6);
  for (let i = 0; i < 125; i++) {
    const u = TOP + Math.floor(rnd() * 27) * 50;
    const z = FRONT + Math.floor(rnd() * 18) * 0.05;
    quad(a, side, rnd() < 0.5 ? dark(o.wall, 0.1) : 0xffffff, u, u + 50, z, z + 0.05, 0.4);
  }
  for (const z of [-0.5, -0.3, -0.1, 0.1]) { // trụ đứng chia gian
    quad(a, side, dark(o.wall, 0.2), TOP, FLOOR, z - 0.012, z + 0.012);
    quad(a, side, 0xffffff, TOP, FLOOR, z - 0.012, z - 0.004, 0.8);
  }
  for (const u of [-500, -240, -60, 300]) { // gờ ngang
    quad(a, side, dark(o.wall, 0.28), u, u + 16, BACK, FRONT);
    quad(a, side, 0xffffff, u, u + 6, BACK, FRONT, 0.8);
  }
  const glass = (u0, u1, z0, z1, bars, door) => {
    const zs = (t) => z0 + (z1 - z0) * t;
    const us = (t) => u0 + (u1 - u0) * t;
    quad(a, side, 0x4d586e, u0 - 10, u1 + (door ? 0 : 10), z0 - 0.008, z1 + 0.008);
    quad(a, side, door ? 0x27406e : 0x2c6aa6, u0, u1, z0, z1);
    if (door) { // kính vỡ còn dính ở mép khung
      a.poly(0x7cc4ee, [...side(u0, z0), ...side(us(0.24), z0), ...side(us(0.07), zs(0.22)), ...side(us(0.2), zs(0.4)), ...side(us(0.05), zs(0.62)), ...side(us(0.3), z1), ...side(u0, z1)], 0.75);
      a.poly(0x7cc4ee, [...side(us(0.6), z0), ...side(us(0.84), zs(0.18)), ...side(u1, zs(0.12)), ...side(u1, z0)], 0.65);
    } else {
      a.poly(0x7cc4ee, [...side(u0, z0), ...side(us(0.7), z0), ...side(u0, zs(0.75))], 0.85);
      a.poly(0xd5f1ff, [...side(us(0.1), z0), ...side(us(0.28), z0), ...side(u0, zs(0.3)), ...side(u0, zs(0.1))], 0.8);
    }
    for (let i = 1; i < bars; i++) quad(a, side, 0x6b778e, u0, u1, zs(i / bars) - 0.003, zs(i / bars) + 0.003);
  };
  for (const [z0, z1] of [[-0.65, -0.52], [-0.48, -0.32], [-0.28, -0.12], [-0.08, 0.08], [0.12, 0.23]]) {
    glass(-670, -530, z0, z1, 2, false);
    glass(-450, -270, z0, z1, 2, false);
    glass(-200, -100, z0, z1, 2, false);
    glass(20, 220, z0, z1, 2, false);
  }
  glass(390, FLOOR, -0.28, -0.12, 2, true);
  glass(390, FLOOR, -0.08, 0.08, 2, true);
  glass(420, FLOOR - 70, 0.125, 0.22, 1, false);
  for (const z of [-0.11, 0.095]) { // đèn vàng vuông cạnh cửa
    quad(a, side, 0x8a7434, 396, 426, z - 0.006, z + 0.006);
    quad(a, side, 0xf4d97a, 401, 421, z - 0.004, z + 0.004);
  }
  quad(a, side, o.signEdge, 318, 376, -0.3, 0.1); // biển hiệu
  quad(a, side, o.sign, 325, 369, -0.295, 0.095);
  for (let z = -0.27; z < 0.08; z += 0.05) {
    const [x, y] = side(347, z);
    a.poly(o.mark, [x - 7, y, x, y - 8, x + 7, y, x, y + 8], 0.95);
  }
  for (let i = 0; i < 16; i++) { // vệt ố chảy từ gờ xuống
    const z = FRONT + rnd() * 0.7;
    const u = rnd() < 0.5 ? -44 : 316;
    quad(a, side, 0x5d6478, u, u + 26 + rnd() * 60, z, z + 0.005, 0.28);
  }
}

// Mái che: tấm tôn sẫm, giàn thép nan chéo
function canopy(a) {
  quad(a, ceil, 0x24364e, -900, W + 900, BACK, FRONT);
  for (let u = -900; u < W + 900; u += 40) quad(a, ceil, 0x2d4461, u, u + 18, BACK, FRONT);
  const high = (u, z) => at(u, TOP - 46, z); // thanh trên của giàn, nằm sát tôn
  for (const z of [0.2, 0.06, -0.08, -0.22, -0.36, -0.5, -0.62]) {
    const t = 5 / (1 + z);
    for (let u = -600; u < W + 600; u += 80) {
      a.line(0x3f6088, t, [...high(u, z), ...ceil(u + 40, z)]);
      a.line(0x345277, t, [...ceil(u + 40, z), ...high(u + 80, z)]);
    }
    a.line(0x4a6f9a, t * 1.2, [...high(-600, z), ...high(W + 600, z)]);
    a.line(0x1a2940, t * 2.6, [...ceil(-600, z), ...ceil(W + 600, z)]);
    a.line(0x6a94c0, t * 1.5, [...ceil(-600, z), ...ceil(W + 600, z)]);
    a.line(0xa9cbe8, t * 0.4, [...ceil(-600, z - 0.002), ...ceil(W + 600, z - 0.002)], 0.8);
  }
  for (let u = 0; u <= W; u += 200) {
    a.line(0x1a2940, 9, [...ceil(u, BACK), ...ceil(u, FRONT)]);
    a.line(0x5b84b0, 5, [...ceil(u, BACK), ...ceil(u, FRONT)]);
  }
  for (let u = 200; u < W; u += 400) for (const z of [0.13, -0.01, -0.15, -0.29, -0.43, -0.56]) { // đèn trần
    const [x, y] = ceil(u, z);
    a.glow(0xfff2c4, x, y + 6, 46, 0.5);
    a.ell(0xd8dfe8, x, y, 17, 6);
    a.ell(0xfffbe6, x, y + 2, 12, 4);
  }
}

// ---------- Dãy phía sau: nhà đón khách mái vòm kính, cây, quầy vé, tàu Explorer ----------
const BASE = at(0, FLOOR, BACK)[1]; // chân dãy nhà phía sau

function visitorCenter(a) {
  const cx = W / 2;
  const rx = 236;
  const ry = 128;
  const ay = BASE - 148;
  const { c } = a;
  a.ell(0x9fb0bd, cx, ay, rx + 11, ry + 11);
  a.ell(0xf2f6f8, cx, ay, rx + 7, ry + 7);
  c.save();
  c.beginPath();
  c.ellipse(cx, ay, rx, ry, 0, Math.PI, 0);
  c.clip();
  a.vgrad([[0, 0x5aaee0], [0.6, 0xa9dcf4], [1, 0xdaf3fb]], cx - rx, ay - ry, rx * 2, ry);
  a.poly(0xffffff, [cx - 170, ay, cx - 60, ay - ry, cx - 8, ay - ry, cx - 112, ay], 0.42);
  a.poly(0xffffff, [cx + 40, ay, cx + 130, ay - ry, cx + 150, ay - ry, cx + 64, ay], 0.35);
  for (let x = -rx; x <= rx; x += 26) a.line(0x5b87a5, 1.8, [cx + x, ay, cx + x * 0.94, ay - ry]);
  for (let y = 0; y < ry; y += 21) a.line(0x5b87a5, 1.8, [cx - rx, ay - y, cx + rx, ay - y]);
  a.line(0x3f6c8c, 4, [cx, ay, cx, ay - ry]);
  c.restore();
  // Hai cánh mái tôn xanh xám
  const eave = BASE - 136;
  for (const d of [-1, 1]) {
    const x0 = cx + d * (rx + 2);
    const x1 = cx + d * 410;
    a.poly(d < 0 ? 0x7ba39b : 0x5f877f, [x0 - d * 24, eave, x0 - d * 24, eave - 46, x1 - d * 26, eave - 46, x1, eave]);
    for (let i = 0; i < 15; i++) {
      const x = x0 - d * 20 + d * i * 13.4;
      a.line(d < 0 ? 0x5f877f : 0x4a6e67, 1.5, [x, eave, x, eave - 45]);
    }
    a.line(0xbcd6cf, 3, [x0 - d * 24, eave - 46, x1 - d * 26, eave - 46]);
  }
  // Dải mái bê tông và tường ốp ô
  a.rect(0xb9c3cf, cx - 402, eave + 10, 804, 126);
  a.rect(0xf3f6f9, cx - 418, eave - 12, 836, 26);
  a.rect(0x9aa6b5, cx - 418, eave + 12, 836, 5);
  for (let x = -396; x < 396; x += 18) a.line(0xa2adbb, 1, [cx + x, eave + 18, cx + x, BASE], 0.6);
  for (let y = eave + 34; y < BASE; y += 18) a.line(0xa2adbb, 1, [cx - 402, y, cx + 402, y], 0.6);
  // Cửa kính vỡ
  for (const x of [-340, -205, 0, 205, 340]) {
    a.rect(0x3d475c, cx + x - 50, eave + 34, 100, BASE - eave - 34);
    for (const d of [-46, 3]) {
      const l = cx + x + d;
      a.rect(0x111a30, l, eave + 39, 43, BASE - eave - 41);
      a.poly(0x8ad0f0, [l, eave + 39, l + 43, eave + 39, l + 43, eave + 52, l + 33, eave + 47, l + 23, eave + 66, l + 13, eave + 50, l, eave + 74], 0.85);
      a.poly(0x5fa6cf, [l, BASE - 2, l, BASE - 30, l + 12, BASE - 12, l + 26, BASE - 20, l + 36, BASE - 2], 0.6);
      a.line(0x6b778e, 2, [l, eave + 82, l + 43, eave + 82]);
    }
  }
  for (const x of [-272, -102, 102, 272]) {
    a.rect(0x8e99a9, cx + x - 13, eave + 16, 26, BASE - eave - 16);
    a.rect(0xf6f8fa, cx + x - 13, eave + 16, 15, BASE - eave - 16);
    a.rect(0xf4d97a, cx + x - 5, eave + 36, 9, 9);
  }
  [['5', -340], ['6', -205], ['7', 0], ['8', 205], ['9', 340]].forEach(([n, x]) => {
    a.rrect(0xeef2f5, cx + x - 9, eave + 18, 18, 18, 3);
    a.text(n, cx + x, eave + 28, 15, 0x2a3348);
  });
}

function sideTrees(a, rnd) {
  for (const [x0, x1] of [[230, 1960], [2840, 4580]]) {
    for (let x = x0; x < x1; x += 42) bush(a, x, BASE - 10, 104, 88 + rnd() * 30, rnd, 0x2c7d3a);
    for (let x = x0; x < x1; x += 52) bush(a, x + 16, BASE + 3, 80, 44, rnd, 0x3a963f);
  }
  for (const [x, h, s, l] of [[330, 236, 120, -10], [560, 180, 104, 8], [742, 216, 112, -10], [1150, 200, 112, 10], [1420, 232, 120, -10], [1900, 206, 112, 8], [2890, 210, 114, -10], [3180, 236, 122, 12], [3520, 196, 108, -8], [3800, 226, 116, 10], [4062, 216, 118, 12], [4280, 190, 104, -8]]) palm(a, x, BASE, h, s, rnd, l);
}

// Cột bê tông tròn đỡ mái
function columns(a) {
  for (const x of [26, 600, 1750, W - 1750, W - 600, W - 26]) {
    const [px, py] = at(x, FLOOR, 0.2);
    const [, ty] = at(x, TOP, 0.2);
    const r = 17.5;
    a.ell(0x2a2450, px + 12, py + 2, r * 1.9, 7, 0.3);
    a.rect(0x9aa4b2, px - r, ty, r * 2, py - ty);
    a.rect(0xd9e0e6, px - r, ty, r * 0.75, py - ty);
    a.rect(0x66728a, px + r * 0.45, ty, r * 0.55, py - ty);
    for (let y = ty + 90; y < py; y += 150) a.line(0x7d8899, 1.6, [px - r, y, px + r, y + 3]);
    a.rect(0x5a667c, px - r - 5, ty, r * 2 + 10, 15);
    a.rect(0x7d8899, px - r - 4, py - 13, r * 2 + 8, 14);
    a.rect(0xc3ccd6, px - r - 4, py - 13, r * 1.1, 14);
  }
}

// Quầy vé: khối xám trắng, số hai bên, biển đỏ xanh, chảo ăng ten trên nóc
function booth(a, x, z, num) {
  const k = 1 / (1 + z);
  const [bx, by] = at(x, FLOOR, z);
  const r = (c, px, py, w, h, al) => a.rect(c, bx + px * k, by - (py + h) * k, w * k, h * k, al);
  const p = (c, pts) => a.poly(c, pts.map((v, i) => (i % 2 ? by - v * k : bx + v * k)));
  a.ell(0x2a2450, bx + 18 * k, by, 96 * k, 9 * k, 0.32);
  p(0x8793a5, [58, 0, 84, 8, 84, 152, 58, 158]);
  r(0xd5dce4, -62, 0, 120, 158);
  r(0xeff3f6, -62, 0, 44, 158);
  r(0xaeb8c5, -70, 0, 136, 12);
  r(0xb7c1cd, -68, 128, 132, 8);
  p(0xf7f9fb, [-72, 158, -60, 176, 62, 176, 88, 166, 88, 154, 66, 158]);
  r(0x9ba7b6, -72, 154, 138, 6);
  r(0x151d33, -50, 62, 96, 40); // ô bán vé
  p(0x6fb9e2, [-50, 102, -14, 102, -40, 62, -50, 62]);
  r(0x5d6980, -4, 62, 3, 40);
  r(0xf2f5f8, -56, 54, 108, 7);
  r(0x2148a8, -50, 20, 96, 26);
  r(0xd23f3c, -50, 20, 96, 9);
  for (const [px, w] of [[-44, 26], [-12, 20], [14, 26]]) r(0xffffff, px, 34, w, 5);
  for (const px of [-48, 44]) a.text(num, bx + px * k, by - 116 * k, 22 * k, 0x27314a);
  r(0xcf3a38, -26, 108, 50, 18);
  r(0xffffff, -20, 115, 38, 4);
  r(0x8793a5, -4, 176, 8, 16); // chảo
  const [dx, dy] = [bx - 2 * k, by - 206 * k];
  a.ell(0x97a3b3, dx + 3, dy + 3, 33 * k, 23 * k);
  a.ell(0xf7f9fb, dx, dy, 32 * k, 22 * k);
  a.ell(0xcbd4de, dx + 5 * k, dy + 4 * k, 22 * k, 14 * k);
  a.line(0x5d6980, 2, [dx, dy, dx - 22 * k, dy - 22 * k]);
  a.circ(0xd23f3c, dx - 22 * k, dy - 22 * k, 3.6 * k);
}

// Lan can xếp hàng bằng ống
function rails(a, x0, x1, z, c) {
  const [l, by] = at(x0, FLOOR, z);
  const [rr] = at(x1, FLOOR, z);
  const n = Math.round((x1 - x0) / 58);
  for (let i = 0; i <= n; i++) {
    const x = l + ((rr - l) * i) / n;
    a.line(dark(c, 0.45), 5, [x + 1.5, by, x + 1.5, by - 46]);
    a.line(c, 3.4, [x, by, x, by - 46]);
  }
  for (const h of [46, 25]) {
    a.line(dark(c, 0.45), 5.4, [l, by - h + 1.6, rr, by - h + 1.6]);
    a.line(c, 4, [l, by - h, rr, by - h]);
    a.line(mix(c, 0xffffff, 0.6), 1.2, [l, by - h - 1.2, rr, by - h - 1.2]);
  }
}

// Bàn tròn đỏ có ghế dính liền
function table(a, x, z) {
  const [px, py] = at(x, FLOOR, z);
  a.ell(0x2a2450, px + 5, py, 52, 7, 0.3);
  for (const d of [-44, 44]) {
    a.rect(0x66728a, px + d - 2, py - 19, 4, 19);
    a.ell(0x9c2f30, px + d, py - 18, 14, 5);
    a.ell(0xdd5650, px + d, py - 21, 14, 5);
  }
  a.rect(0x66728a, px - 4, py - 38, 8, 38);
  a.ell(0x9c2f30, px, py - 38, 45, 9);
  a.ell(0xdd5650, px, py - 42, 45, 9);
  a.ell(0xf0837a, px - 10, py - 44, 24, 4);
}

// Nhà hàng góc phải phía sau: biển xanh đậm viền xanh lá
function cafe(a) {
  a.rect(0xdfe5eb, 1250, BASE - 138, 190, 138);
  a.rect(0xb5c0cd, 1250, BASE - 14, 190, 14);
  a.rect(0x4cc25c, 1238, BASE - 182, 202, 48);
  a.rect(0x1f3f9c, 1238, BASE - 177, 202, 38);
  a.text('MOON CAFE', 1340, BASE - 157, 26, 0xff5a4e);
  for (const [px, py] of [[1252, -168], [1290, -146], [1398, -170], [1424, -150]]) a.circ(0xffffff, px, BASE + py, 1.6);
  a.rect(0x3d475c, 1268, BASE - 112, 104, 98);
  a.rect(0x131c32, 1273, BASE - 107, 94, 90);
  a.poly(0x7cc4ee, [1273, BASE - 107, 1331, BASE - 107, 1312, BASE - 80, 1326, BASE - 62, 1296, BASE - 52, 1292, BASE - 26, 1273, BASE - 17], 0.75);
  a.line(0x6b778e, 3, [1320, BASE - 107, 1320, BASE - 17]);
  a.rect(0x5e3526, 1392, BASE - 100, 36, 100);
  a.rect(0x83503a, 1396, BASE - 96, 28, 92);
}

// ---------- Đồ vật đứng lên được ----------
// Nằm lùi sau hai người chơi một chút (z = 0.1) nên đi ngang trước mặt được; nhảy lên thì đứng trên nóc.
// Mỗi đồ là một (hay vài) hình chữ nhật [x, y, rộng, cao] trên hình; map xoay thì cạnh nào quay lên trên cạnh đó thành chỗ đứng.
const PZ = 0.1;
const PF = at(0, FLOOR, PZ)[1]; // chân đồ vật trên nền, mái, hai mặt nhà
const PT = at(0, TOP, PZ)[1];
const PL = at(0, 0, PZ)[0];
const PR = at(W, 0, PZ)[0];
// Chiều cao so với sàn đang đứng: mỗi bậc hơn bậc trước không quá 220 (nhảy được 231), tính cả khi lật ngược.
export const PROPS = {
  booth: [[330, 356, 200, PF - 356], [1770, 356, 200, PF - 356]],
  planter: [[610, 512, 180, PF - 512], [1330, 512, 180, PF - 512], [3130, 512, 180, PF - 512]],
  stairs: [[3664, 506, 124, PF - 506]],
  explorer: [[3790, 380, 560, 96]],
  parasol: [[2840, 450, 200, 34], [4430, 450, 200, 34]],
  decks: [[590, 195, 220, 44], [1640, 195, 220, 44], [2940, 195, 220, 44], [3990, 195, 220, 44]],
  balcony: [[PL, 170, 300 - PL, 150]],
  cooler: [[PL, -10, 195 - PL, 140]],
  cafeSign: [[4510, 210, PR - 4510, 140]],
  dish: [[4605, 30, PR - 4605, 130]],
  rocket: [[2175, 20, 450, 90]],
  jet: [[620, -170, 290, 60], [3060, -170, 290, 60]],
  satellite: [[1180, -170, 330, 60], [3890, -170, 330, 60]],
  banners: [[440, -160, 60, 240], [1560, -160, 60, 240], [3420, -160, 60, 240], [4300, -160, 60, 240]],
  board: [[2205, -360, 390, 50]],
  rigs: [[560, -560, 300, 40], [1700, -560, 300, 40], [2800, -560, 300, 40], [3940, -560, 300, 40]],
};

// Dây treo từ mái xuống, vẽ sau đồ vật
function cable(a, x, y) {
  a.line(0x1a2940, 6, [x + 2, PT, x + 2, y]);
  a.line(0x8fa3bd, 3.4, [x, PT, x, y]);
  a.rect(0x5a667c, x - 9, PT - 2, 18, 12);
  a.rect(0x3d475c, x - 6, y - 14, 12, 16);
}

// Khối hộp: mặt trước + phần hông thụt vào phía điểm tụ
function block(a, [x, y, w, h], c, deep = 0.07) {
  const inn = (px, py) => [vx(px) + (px - vx(px)) / (1 + deep), VY + (py - VY) / (1 + deep)];
  const [x1, y1] = [x + w, y + h];
  if (y > VY) a.poly(mix(c, 0xffffff, 0.35), [x, y, x1, y, ...inn(x1, y), ...inn(x, y)]);
  if (y1 < VY) a.poly(dark(c, 0.55), [x, y1, x1, y1, ...inn(x1, y1), ...inn(x, y1)]);
  if (x > VR) a.poly(dark(c, 0.36), [x, y, x, y1, ...inn(x, y1), ...inn(x, y)]);
  if (x1 < VL) a.poly(dark(c, 0.36), [x1, y, x1, y1, ...inn(x1, y1), ...inn(x1, y)]);
  a.rect(c, x, y, w, h);
}
// Mép sáng chạy quanh: dấu hiệu chung của chỗ đứng được
function rim(a, [x, y, w, h], c = 0xffffff, t = 5) {
  a.rect(dark(c, 0.3), x, y, t, h);
  a.rect(dark(c, 0.3), x + w - t, y, t, h);
  a.rect(dark(c, 0.45), x, y + h - t, w, t);
  a.rect(c, x, y, w, t);
}

// Quầy vé lớn
function bigBooth(a, [x, y, w, h]) {
  const by = y + h;
  a.ell(0x2a2450, x + w / 2 + 10, by, w * 0.62, 12, 0.35);
  // chảo ăng ten phía sau nóc
  a.rect(0x8793a5, x + 52, y - 34, 9, 36);
  a.ell(0x97a3b3, x + 60, y - 54, 44, 30);
  a.ell(0xf7f9fb, x + 56, y - 58, 43, 29);
  a.ell(0xcbd4de, x + 63, y - 52, 30, 19);
  a.line(0x5d6980, 3, [x + 56, y - 58, x + 26, y - 88]);
  a.circ(0xd23f3c, x + 26, y - 88, 5);
  block(a, [x + 10, y + 20, w - 20, h - 20], 0xdde3ea);
  a.rect(0xf3f6f8, x + 10, y + 20, 60, h - 20);
  a.rect(0xaeb8c5, x + 4, by - 16, w - 8, 16);
  a.rect(0x5d6980, x + 24, y + 62, w - 48, 72);
  a.rect(0x151d33, x + 30, y + 68, w - 60, 62); // ô bán vé
  a.poly(0x6fb9e2, [x + 30, y + 68, x + 92, y + 68, x + 52, y + 130, x + 30, y + 130]);
  a.rect(0x5d6980, x + w / 2 - 2, y + 68, 4, 62);
  a.rect(0xf2f5f8, x + 16, y + 134, w - 32, 10);
  a.rect(0x2148a8, x + 26, y + 156, w - 52, 38);
  a.rect(0xd23f3c, x + 26, y + 182, w - 52, 12);
  a.text('TICKETS', x + w / 2, y + 170, 22, 0xffffff);
  a.rect(0xcf3a38, x + w / 2 - 34, y + 32, 68, 24);
  a.text('10', x + w / 2, y + 45, 20, 0xffffff);
  block(a, [x, y, w, 22], 0xf3f6f8);
  rim(a, [x, y, w, 22]);
}

// Bồn cây vuông có cọ
function bigPlanter(a, [x, y, w, h], rnd) {
  a.ell(0x2a2450, x + w / 2 + 10, y + h, w * 0.62, 11, 0.35);
  palm(a, x + w / 2, y + 4, 112, 104, rnd, 8);
  bush(a, x + w / 2, y + 6, w * 0.84, 34, rnd, 0x3a963f);
  block(a, [x + 8, y, w - 16, h], 0xc3ccd6);
  a.rect(0xdde3ea, x + 8, y, 60, h);
  rim(a, [x, y, w, 18]);
}

// Tàu Explorer trưng bày nằm ngang trên giá
function bigExplorer(a, [x, y, w, h]) {
  const s = w / 340;
  const cy = y + 38 * s;
  const { c } = a;
  a.ell(0x2a2450, x + w / 2, PF, w * 0.5, 13, 0.35);
  for (const px of [0.2, 0.34, 0.7, 0.84]) {
    a.rect(0x5d6980, x + w * px - 7, y + h - 6, 14, PF - y - h + 6);
    a.rect(0xa7b2c0, x + w * px - 7, y + h - 6, 5, PF - y - h + 6);
  }
  for (const px of [0.15, 0.65]) a.rect(0x8793a5, x + w * px, PF - 13, w * 0.24, 14);
  c.save();
  c.translate(x + 172 * s, cy);
  c.scale(s, s);
  a.poly(0xdfe5eb, [104, -37, 140, -98, 166, -98, 160, -37]); // đuôi đứng
  a.poly(0xb0bbc8, [138, -37, 152, -98, 166, -98, 160, -37]);
  a.poly(0x2a3246, [136, -91, 140, -98, 166, -98, 165, -91]);
  for (const py of [-24, -6, 10]) { // động cơ
    a.poly(0x2a3246, [156, py - 7, 168, py - 11, 168, py + 11, 156, py + 7]);
    a.ell(0x11182a, 168, py, 3, 11);
  }
  a.poly(0xf3f6f8, [-170, 10, -166, -8, -156, -26, -144, -38, 160, -38, 163, -20, 163, 18, -150, 20]);
  a.poly(0xcfd7e0, [-160, 8, 163, 2, 163, 18, -150, 20]);
  a.poly(0x232b3d, [-172, 10, -160, 8, 60, 8, 163, 10, 163, 20, 60, 20, -120, 20, -158, 18]);
  a.poly(0x232b3d, [-172, 10, -168, -2, -156, -8, -148, 8, -152, 18]);
  a.poly(0x1a2236, [-150, -22, -138, -31, -116, -31, -118, -20, -140, -13]); // buồng lái
  a.poly(0x7cc4ee, [-144, -21, -136, -27, -130, -27, -134, -17], 0.9);
  a.line(0xf3f6f8, 2, [-128, -31, -126, -16]);
  a.rect(0x8f9bab, -104, -22, 20, 24);
  a.rect(0xf3f6f8, -102, -20, 16, 20);
  for (let px = -70; px <= 120; px += 30) a.line(0xa9b4c2, 1.2, [px, -33, px, 6]);
  a.line(0xa9b4c2, 1.4, [-78, -16, 126, -16]);
  a.rect(0x2148a8, -64, -11, 8, 8);
  a.text('EXPLORER', -14, -6, 13, 0x2a3246);
  a.rect(0xcf3340, 42, -12, 20, 11);
  a.rect(0x27408f, 42, -12, 8, 6);
  for (let i = 0; i < 2; i++) a.rect(0xffffff, 42, -5 + i * 3, 20, 1.4);
  a.poly(0xe7ecf1, [-30, 10, 62, 4, 152, 8, 158, 20, 66, 20]); // cánh gần
  a.poly(0x2a3246, [-34, 11, 66, 17, 160, 17, 160, 21, 60, 21]);
  a.rect(0xffffff, -144, -38, 304, 3.2);
  c.restore();
}

// Bàn tròn đỏ có dù che
function parasol(a, [x, y, w, h]) {
  const cx = x + w / 2;
  a.ell(0x2a2450, cx + 6, PF, 74, 9, 0.35);
  for (const d of [-64, 64]) {
    a.rect(0x66728a, cx + d - 3, PF - 28, 6, 28);
    a.ell(0x9c2f30, cx + d, PF - 27, 20, 7);
    a.ell(0xdd5650, cx + d, PF - 31, 20, 7);
  }
  a.rect(0x5d6980, cx - 5, y + 10, 10, PF - y - 10);
  a.rect(0xc3ccd6, cx - 5, y + 10, 4, PF - y - 10);
  a.ell(0x9c2f30, cx, PF - 56, 64, 12);
  a.ell(0xdd5650, cx, PF - 62, 64, 12);
  a.ell(0xf0837a, cx - 14, PF - 64, 34, 6);
  const n = 6;
  for (let i = 0; i < n; i++) { // mái dù phẳng, sọc đỏ trắng, diềm rủ
    const c = i % 2 ? 0xf6f8fa : 0xe0483f;
    const l = x + (w * i) / n;
    a.rect(c, l, y, w / n, h - 12);
    a.poly(dark(c, 0.14), [l, y + h - 14, l + w / n, y + h - 14, l + w / n - 3, y + h - 3, l + w / n / 2, y + h, l + 3, y + h - 3]);
  }
  a.rect(0xffffff, x, y, w, 5);
}

// Ban công bê tông ở mặt nhà trái
function balcony(a, r) {
  const [x, y, w, h] = r;
  a.poly(0x2a2450, [x, y + h, x + w - 20, y + h, x, y + h + 46], 0.35);
  block(a, r, 0xd3dae3);
  a.rect(0x5d6980, x + 10, y + 34, w - 24, h - 64);
  a.rect(0x2c6aa6, x + 14, y + 38, w - 32, h - 72);
  a.poly(0x7cc4ee, [x + 14, y + 38, x + 110, y + 38, x + 60, y + h - 34, x + 14, y + h - 34], 0.8);
  for (let i = 1; i < 4; i++) a.rect(0x5d6980, x + 10 + (i * (w - 24)) / 4 - 2, y + 34, 4, h - 64);
  a.rect(0x2148a8, x, y + h - 24, w, 12);
  rim(a, r);
}

// Cục điều hoà lớn gắn tường
function cooler(a, r) {
  const [x, y, w, h] = r;
  block(a, r, 0xb4bfcc);
  a.circ(0x3d475c, x + w / 2, y + h / 2, 36);
  a.circ(0x1c2438, x + w / 2, y + h / 2, 31);
  for (let i = 0; i < 5; i++) {
    const t = (i * Math.PI * 2) / 5;
    const p = (d, l) => [x + w / 2 + Math.cos(t + d) * l, y + h / 2 + Math.sin(t + d) * l];
    a.poly(0x7d8ba0, [...p(0, 8), ...p(0.1, 28), ...p(0.75, 27), ...p(0.9, 10)]);
  }
  a.circ(0xd9e0e8, x + w / 2, y + h / 2, 6);
  rim(a, r, 0xf3f6f8);
}

// Biển hộp của quán MOON CAFE ở mặt nhà phải
function cafeSign(a, r) {
  const [x, y, w, h] = r;
  block(a, r, 0x1f3f9c);
  a.text('MOON', x + w / 2, y + 48, 44, 0xff5a4e);
  a.text('CAFE', x + w / 2, y + 96, 44, 0xff5a4e);
  for (const [px, py] of [[16, 20], [158, 26], [20, 118], [164, 74], [150, 122]]) a.circ(0xffffff, x + px, y + py, 2.6);
  rim(a, r, 0x6fe07c, 8);
}

// Hộp kỹ thuật có chảo thu ở mặt nhà phải
function dishBox(a, r) {
  const [x, y, w, h] = r;
  block(a, r, 0xc3ccd6);
  a.rect(0x8793a5, x + 14, y + 20, w - 28, h - 40);
  a.ell(0xf7f9fb, x + w / 2, y + h / 2, 32, 32);
  a.ell(0xcbd4de, x + w / 2 + 6, y + h / 2 + 5, 22, 22);
  a.line(0x5d6980, 4, [x + w / 2, y + h / 2, x + w / 2 - 20, y + h / 2 - 20]);
  a.circ(0xd23f3c, x + w / 2 - 20, y + h / 2 - 20, 6);
  rim(a, r, 0xffffff);
}

// Tên lửa trưng bày treo ngang
function rocket(a, r) {
  const [x, y, w, h] = r;
  const m = y + h / 2;
  cable(a, x + 110, y);
  cable(a, x + w - 90, y);
  a.poly(0x27314a, [x + w - 70, y + 8, x + w - 10, y - 30, x + w, y - 30, x + w, y + 10]);
  a.poly(0x27314a, [x + w - 70, y + h - 8, x + w - 10, y + h + 30, x + w, y + h + 30, x + w, y + h - 10]);
  a.poly(0xcf3a38, [x, m, x + 34, y + 20, x + 74, y, x + 74, y + h, x + 34, y + h - 20]);
  a.poly(0x8f2430, [x, m, x + 74, m + 12, x + 74, y + h, x + 34, y + h - 20]);
  a.rect(0xf3f6f8, x + 74, y, w - 94, h);
  a.rect(0xc3ccd8, x + 74, y + h * 0.66, w - 94, h * 0.34);
  a.rect(0x27314a, x + 134, y, 26, h);
  a.rect(0x27314a, x + w - 110, y, 34, h / 2);
  a.rect(0x27314a, x + w - 76, y + h / 2, 34, h / 2);
  a.rect(0x7d8899, x + w - 20, y + 10, 20, h - 20);
  a.text('USA', x + 230, m + 2, 46, 0xcf3340);
  a.rect(0xffffff, x + 40, y, w - 60, 5);
}

// Bảng tên treo dưới mái
function board(a, r) {
  const [x, y, w, h] = r;
  cable(a, x + 40, y);
  cable(a, x + w - 40, y);
  block(a, r, 0x2148a8);
  a.text('SPACE CENTER', x + w / 2, y + h / 2 + 2, 34, 0xffffff);
  rim(a, r, 0xffffff, 5);
}

// Vệ tinh mẫu treo dưới mái: thân vàng, hai tấm pin
function satellite(a, r) {
  const [x, y, w, h] = r;
  const m = x + w / 2;
  cable(a, m, y - 16);
  for (const l of [x, m + 52]) {
    const pw = w / 2 - 52;
    a.rect(0x1d3f8c, l, y, pw, h);
    for (let i = 1; i < 5; i++) a.rect(0x6fa0e0, l + (pw * i) / 5 - 1, y, 2, h);
    a.rect(0x6fa0e0, l, y + h / 2 - 1, pw, 2);
    rim(a, [l, y, pw, h], 0xdbe7f5);
  }
  a.rect(0x7d8899, m - 54, y + h / 2 - 5, 108, 10);
  a.rect(0xd9a53a, m - 38, y - 16, 76, h + 32);
  a.poly(0xf6d06a, [m - 38, y - 16, m + 10, y - 16, m - 38, y + h]);
  a.rect(0x8a6420, m + 26, y - 16, 12, h + 32);
  a.circ(0x27314a, m, y + h / 2, 17);
  a.circ(0x7cc4ee, m - 4, y + h / 2 - 4, 8);
}

// Sàn ngắm cảnh gắn vào cột bê tông, có lan can phía sau
function deck(a, r) {
  const [x, y, w, h] = r;
  const cx = x + w / 2;
  for (const d of [-1, 1]) a.poly(0x5a667c, [cx + d * 16, y + h + 74, cx + d * 16, y + h + 48, cx + d * (w / 2 - 22), y + h, cx + d * (w / 2 - 4), y + h]); // thanh chống
  a.rect(0x7d8899, cx - 24, y + h, 48, 16);
  for (let i = 0; i <= 5; i++) a.rect(0x8a93a3, x + 8 + (i * (w - 20)) / 5, y - 44, 4, 44);
  a.rect(0xc3ccd6, x + 6, y - 46, w - 12, 5);
  a.rect(0x8a93a3, x + 6, y - 24, w - 12, 3);
  block(a, r, 0xaab5c3);
  for (let px = x + 10; px < x + w - 24; px += 30) a.poly(0x2a3246, [px, y + h - 8, px + 10, y + 14, px + 22, y + 14, px + 12, y + h - 8], 0.85);
  rim(a, r, 0xffd35a, 7);
}

// Xe thang lên tàu
function stairs(a, r) {
  const [x, y, w] = r;
  a.ell(0x2a2450, x + w / 2 - 20, PF, w * 0.8, 10, 0.35);
  a.poly(0x8793a5, [x, y + 4, x + 24, y + 4, x - 50, PF - 10, x - 80, PF - 10]);
  for (let i = 1; i < 6; i++) a.rect(0xf3f6f8, x - i * 14 + 2, y + (i * (PF - y)) / 6, 26, 5);
  a.rect(0x5d6980, x + 12, y + 20, 8, PF - y - 26);
  a.rect(0x5d6980, x + w - 20, y + 20, 8, PF - y - 26);
  a.line(0x5d6980, 5, [x + 16, PF - 12, x + w - 16, y + 24]);
  a.rect(0x2148a8, x - 60, PF - 18, w + 54, 10);
  for (const px of [x - 34, x + w - 26]) {
    a.circ(0x232b3d, px, PF - 6, 11);
    a.circ(0xaeb8c5, px, PF - 6, 4.5);
  }
  block(a, [x, y, w, 22], 0xdde3ea);
  rim(a, [x, y, w, 22]);
}

// Máy bay huấn luyện T-38 treo ngang, mũi quay sang trái
function jet(a, r) {
  const [x, y, w, h] = r;
  cable(a, x + 96, y);
  cable(a, x + w - 70, y);
  a.poly(0x2148a8, [x + w - 78, y + 4, x + w - 26, y - 56, x + w - 2, y - 56, x + w - 8, y + 4]); // đuôi đứng
  a.poly(0xffffff, [x + w - 62, y - 14, x + w - 44, y - 35, x + w - 5, y - 35, x + w - 7, y - 14]);
  a.poly(0xf3f6f8, [x, y + 38, x + 44, y + 16, x + 70, y, x + w - 8, y, x + w, y + 12, x + w, y + h - 14, x + 84, y + h, x + 30, y + h - 12]);
  a.poly(0xc3ccd8, [x, y + 38, x + 60, y + 36, x + w, y + 32, x + w, y + h - 14, x + 84, y + h, x + 30, y + h - 12]);
  a.poly(0x232b3d, [x - 34, y + 41, x, y + 37, x + 30, y + 24, x + 30, y + h - 12]); // mũi nhọn
  a.poly(0x1a2236, [x + 48, y + 20, x + 72, y + 6, x + 132, y + 6, x + 140, y + 22]); // buồng lái
  a.poly(0x7cc4ee, [x + 58, y + 18, x + 76, y + 9, x + 94, y + 9, x + 86, y + 18], 0.9);
  a.rect(0xf3f6f8, x + 104, y + 4, 4, 18);
  a.rect(0x2148a8, x + 84, y + 34, w - 84, 7);
  a.text('NASA', x + 186, y + 21, 22, 0xcf3340);
  a.rect(0x2a3246, x + w - 4, y + 12, 12, h - 28);
  a.poly(0xdfe5eb, [x + 120, y + 42, x + 214, y + 42, x + 238, y + h + 12, x + 190, y + h + 12]); // cánh gần
  a.poly(0x2148a8, [x + 182, y + h + 4, x + 234, y + h + 4, x + 238, y + h + 12, x + 190, y + h + 12]);
  a.rect(0xffffff, x + 68, y, w - 76, 4);
}

// Giàn đèn sân khấu treo dưới mái
function lightRig(a, r) {
  const [x, y, w, h] = r;
  cable(a, x + 30, y);
  cable(a, x + w - 30, y);
  for (let i = 0; i < 4; i++) {
    const px = x + w * (0.14 + i * 0.24);
    a.glow(0xfff2c4, px, y + h + 22, 50, 0.5);
    a.poly(0x2a3246, [px - 12, y + h, px + 12, y + h, px + 18, y + h + 20, px - 18, y + h + 20]);
    a.ell(0xfffbe6, px, y + h + 20, 17, 5);
  }
  a.rect(0x2a3a55, x, y, w, h);
  for (let px = x; px < x + w - 10; px += 30) {
    a.line(0x8fa3bd, 4, [px, y + h - 4, px + 15, y + 6]);
    a.line(0x8fa3bd, 4, [px + 15, y + 6, px + 30, y + h - 4]);
  }
  a.rect(0x6a7f9d, x, y + h - 7, w, 7);
  a.rect(0xdbe7f5, x, y, w, 6);
}

// Biểu ngữ dọc treo dưới mái
function banner(a, r, i) {
  const [x, y, w, h] = r;
  const c = [0xcf3340, 0x2148a8][i % 2];
  cable(a, x + 10, y);
  cable(a, x + w - 10, y);
  a.rect(c, x, y, w, h);
  a.rect(mix(c, 0xffffff, 0.2), x, y, 14, h);
  ['N', 'A', 'S', 'A'].forEach((t, k) => a.text(t, x + w / 2, y + 48 + k * 48, 42, 0xffffff));
  rim(a, r, 0xf3f6f8, 6);
}

function props(a, rnd) {
  cooler(a, PROPS.cooler[0]);
  balcony(a, PROPS.balcony[0]);
  dishBox(a, PROPS.dish[0]);
  cafeSign(a, PROPS.cafeSign[0]);
  PROPS.rigs.forEach((r) => lightRig(a, r));
  PROPS.banners.forEach((r, i) => banner(a, r, i));
  board(a, PROPS.board[0]);
  PROPS.satellite.forEach((r) => satellite(a, r));
  PROPS.jet.forEach((r) => jet(a, r));
  PROPS.decks.forEach((r) => deck(a, r));
  rocket(a, PROPS.rocket[0]);
  PROPS.planter.forEach((r) => bigPlanter(a, r, rnd));
  PROPS.booth.forEach((r) => bigBooth(a, r));
  PROPS.parasol.forEach((r) => parasol(a, r));
  bigExplorer(a, PROPS.explorer[0]);
  stairs(a, PROPS.stairs[0]);
}

// Nền, mái, hai mặt nhà. Mỗi mặt một dãy số ngẫu nhiên riêng để cảnh gần và phần vẽ thêm ở trên, ở dưới khớp nhau
function shell(a) {
  plaza(a, seeded(141));
  canopy(a);
  facade(a, left, seeded(142), { wall: 0xc3ccd8, line: 0x93a0b2, sign: 0x2148a8, signEdge: 0xe8edf2, mark: 0xffd84a });
  facade(a, right, seeded(143), { wall: 0x98a5b8, line: 0x728097, sign: 0x1f3f9c, signEdge: 0x4cc25c, mark: 0xff5a4e });
}
// Góc nơi các mặt gặp nhau: vệt tối cho thấy khối
function corners(a) {
  for (const [x, y] of [[0, FLOOR], [W, FLOOR], [0, TOP], [W, TOP]]) a.line(0x2a3450, 5, [...at(x, y, BACK), ...at(x, y, FRONT)], 0.55);
}
function outer(a) {
  shell(a);
  corners(a);
}

function near(a) {
  const rnd = seeded(140);
  const [sx, sy] = at(0, TOP, BACK);
  for (const [x, y, s] of [[520, 120, 300], [1130, 210, 380], [1800, 100, 320], [1480, 340, 240], [760, 330, 260], [2420, 200, 340], [2980, 110, 300], [3560, 230, 380], [4180, 120, 310], [3240, 350, 240], [4020, 360, 250]]) cloud(a, sx + x - 240, sy + y, s, rnd);
  sideTrees(a, rnd);
  a.c.save();
  a.c.translate(3120, 0);
  cafe(a);
  a.c.restore();
  visitorCenter(a);
  shell(a);
  columns(a);
  for (const [x0, x1] of [[260, 700], [1210, 1640], [W / 2 - 240, W / 2 + 240], [3240, 3600]]) rails(a, x0, x1, 0.2, 0x8a93a3);
  // Lớp không khí xanh phủ lên dãy phía sau: người đánh nhau ở trước nổi hơn
  const [x0, y0] = at(0, TOP, BACK);
  a.rect(0x24407c, x0, y0, at(W, 0, BACK)[0] - x0, BASE - y0, 0.2);
  booth(a, 940, 0.2, '13');
  booth(a, 3480, 0.2, '14');
  rails(a, 1010, 1330, 0.16, 0xb89054);
  rails(a, 2660, 2830, 0.16, 0xb89054);
  for (const x of [2080, 3390, 4400]) table(a, x, 0.2);
  props(a, rnd);
  corners(a);
}

export const canaveral = {
  id: 'canaveral',
  name: 'CAPE CANAVERAL',
  part: 'PART 6',
  tip: 'When C-MOON appears, you fall away from Pucci.',
  w: W,
  box: { w: W, h: FLOOR - TOP, sideW: 3600 }, // lòng hộp, đáy ở y = 640; map xoay quanh tâm hộp; sideW: camera thấy rộng nhất bao nhiêu lúc mặt nhà làm sàn
  pad: { x: EXTRA, top: HIGH, bottom: LOW }, // cảnh gần vẽ tràn ra ngoài lòng sân để lúc xoay không hở
  cuts: [W / 2], // cắt làm hai ảnh (điện thoại không nhận ảnh rộng quá 4096)
  above: { top: TOP - DEEP, bottom: HIGH, paint: outer },
  below: { top: LOW, bottom: FLOOR + DEEP, paint: outer },
  sky: 0x0a55c4,
  farPx: 3400,
  farW: 4900, // bề ngang ảnh nền xa
  farTop: -190, // mép trên của ảnh nền xa
  spawns: [1700, 2920],
  ground: [[0, FLOOR], [W, FLOOR]],
  plats: Object.values(PROPS).flat().map((rect) => ({ rect, x: 0, y: 0, w: 0, draw() {} })), // chỗ đứng tính lại mỗi lần map xoay (setFrame trong cmoon.js)
  far,
  near,
  gimmick: cmoon,
};
