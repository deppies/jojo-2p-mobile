// Okuyasu Nijimura (Phần 4) + The Hand, theo màu anime. Ghi chú đối chiếu: design/ghi-chu/okuyasu.md
import { F, L, fold, dot, free, corner, lerp, add, hem, flat, P, nline, nP, ring } from './common.js';

const C = {
  coat: flat('#263a6e'), coatD: flat('#131c3e'), coatH: '#4a83c6', coatB: flat('#18244c'), line: '#5f8fcb',
  pipe: flat('#d3e6f0'), pipeD: '#8fb0c8',
  vio: flat('#b795e0'), vioD: '#8462b4',
  belt: flat('#4fae55'), beltD: flat('#2b6f3b'), beltH: '#9be08c', beltB: flat('#2f7a41'),
  gold: flat('#f2c53c'), goldD: flat('#a9761b'), goldH: '#fff0ac', org: flat('#ee9a36'),
  skin: flat('#efc3a4'), skinD: '#cd957a', skinB: flat('#b98870'), scar: '#a8705c',
  hair: flat('#2f3f78'), hairD: flat('#10152c'), hairH: '#7288c8', side: flat('#8e9cb4'), sideD: '#5f6d88', sideH: '#c3cede',
  shoe: flat('#3f8f5c'), shoeD: '#215438', shoeB: flat('#29623f'), shoeH: '#8fd6a0', txt: '#eef3f8',
};
const DN = { x: 0, y: 1 };

// ---------- Chữ và dấu tiền ----------
// Hình bị lật khi quay trái nên chữ phải lật ngược lại: f = 1 quay phải, -1 quay trái
const DOLLAR = ['0.62,0.5! 0.3,0.82 -0.3,0.82 -0.6,0.5 -0.3,0.12 0.3,-0.12 0.6,-0.5 0.3,-0.82 -0.3,-0.82 -0.62,-0.5!', '-0.17,1.15! -0.17,-1.15!', '0.17,1.15! 0.17,-1.15!'];
const YEN = ['-0.7,1! 0,0.05! 0.7,1!', '0,0.05! 0,-1!', '-0.55,-0.08! 0.55,-0.08!', '-0.55,-0.5! 0.55,-0.5!'];
const OKU = [ // chữ 億: bộ nhân đứng và chữ 意
  '-0.6,1! -1,0.2!', '-0.72,0.5! -0.72,-1!', '0.28,1! 0.28,0.72!', '-0.3,0.72! 0.9,0.72!', '0.02,0.66! 0.1,0.4!', '0.6,0.66! 0.48,0.4!', '-0.4,0.36! 1,0.36!',
  '-0.1,0.16! 0.7,0.16! 0.7,-0.4! -0.1,-0.4! -0.1,0.16!', '-0.1,-0.12! 0.7,-0.12!', '-0.36,-0.6! -0.44,-0.92!', '-0.06,-0.6! 0,-0.96! 0.6,-0.96! 0.66,-0.76!', '0.86,-0.6! 1,-0.86!',
];
const B_ = ['0,0! 0,1! 0.5,1 0.72,0.76 0.5,0.52! 0,0.52!', '0.5,0.52! 0.8,0.26 0.5,0! 0,0!'];
const I_ = ['0.36,0! 0.36,1!'];
const L_ = ['0,1! 0,0! 0.66,0!'];
const O_ = ['0.36,1 0,0.5 0.36,0 0.74,0.5 0.36,1'];
const N_ = ['0,0! 0,1! 0.7,0! 0.7,1!'];
const BILLION = [B_, I_, L_, L_, I_, O_, N_];
const sign = (m, strokes, x, y, s, f, w, c, ky = 1) => {
  const q = (u, v) => m(x + u * s * f, y + v * s * ky);
  for (const l of strokes) L(q, l, w, c);
};
const coinSign = (m, strokes, x, y, s, f, w) => { sign(m, strokes, x, y, s, f, w + 0.9, C.goldD); sign(m, strokes, x, y, s, f, w, C.gold); };

const faceOf = (R) => (R.pose.face >= 0 ? 1 : -1);

// ---------- Okuyasu ----------
function arm({ U, L: B }, far, f, k) {
  P(B, '-6.4,78! 6.4,78! 7,100 5,118 0,126 -5,118 -7,100', far ? C.skinB : C.skin);
  if (!far) {
    F(B, '-6.4,78! -2,78! -2.4,104 -2.8,122 -5,118 -7,100', C.skinD);
    fold(B, '6,106 3,109 1.4,117', 0.5, C.skinD);
  }
  const c = far ? C.coatB : C.coat;
  P(B, '-7.8,0 -5.4,-19 0,-27 5.4,-19 7.8,0 8.6,20 7.4,44 7.2,68 7.6,86! 0,90 -7.6,87! -7.2,68 -7.6,44 -8.8,22', c);
  P(U, '-10,2 -8.4,-22 0,-32 8.4,-22 10.6,4 10.4,34 8.6,64 8,98! 5,118 0,126 -5,118 -8,98! -8.6,64 -10.6,34', c);
  if (far) {
    fold(B, '7,20 1,31 -5,26', 0.7, C.coat);
    L(B, '-7.8,83! 0,87 7.8,82!', 3.4 * k, C.goldD);
  } else {
    F(U, '-10,2 -8.4,-22 -2.4,-30 -5.6,6 -5,48 -4.4,108 -8,98! -8.6,64 -10.6,34', C.coatD);
    F(B, '-7.8,0 -2.8,-6 -4,24 -2.6,48 -3.6,89 -7.6,87! -7.2,68 -7.6,44 -8.8,22', C.coatD);
    F(U, '6.4,-14 9.2,6 9.4,40 7.4,84! 7.6,30', C.coatH);
    F(B, '5,4 7.6,24 6.4,64! 4.6,36', C.coatH);
    F(U, '8.4,90! 1,99 -5,95! 1,105 7.4,99!', C.coatD);
    F(B, '8.8,12! 1,23 -5,17! 1,30 8.6,23!', C.coatD);
    fold(B, '7.4,37 2,45 -4,41', 0.55, C.line);
    // vòng trơn vàng cam ở cổ tay
    L(B, '-8,83.4! 0,87.4 8,82.4!', 3.8 * k, C.goldD);
    L(B, '-7.8,83! 0,87 7.8,82!', 2.5 * k, C.org);
    fold(B, '1,85.6 4.4,84 7,82.6', 0.7, C.goldH);
  }
  // tay phải in 億, tay trái in BILLION chạy dọc xuống
  const right = far ? f < 0 : f > 0;
  const ink = far ? '#8fa3c4' : C.txt;
  if (right) sign(U, OKU, 1.6, 34, 6, f, 1.05 * k, ink, -3.5);
  else BILLION.forEach((g, i) => { const q = (u, v) => U((-3 + v * 6) * f + (far ? 4.2 : 1), -6 + i * 13.4 + u * 11.6); for (const l of g) L(q, l, 1.05 * k, ink); });
}

function leg({ U, L: B, F: Ft }, far) {
  // giày lười mũi nhọn xanh lá
  P(Ft, '-6,-12! 5,-12! 6,-4 11,-0.6 17,2.6 24.4,6.6! 23,8.4! 3,8.4! 1.4,6.8! -1.6,6.8! -2.2,9.6! -7.2,9.6! -7.4,0', far ? C.shoeB : C.shoe);
  if (!far) {
    F(Ft, '-7.4,4! 6,5 24.4,6.6! 23,8.4! 3,8.4! 1.4,6.8! -1.6,6.8! -2.2,9.6! -7.2,9.6!', C.shoeD);
    fold(Ft, '11,1 16,3 21,5.4', 0.9, C.shoeH);
    fold(Ft, '3,3.4 6.6,1 9.4,-1.4', 0.7, C.shoeD);
  }
  const c = far ? C.coatB : C.coat;
  P(B, '-11.4,0 -8,-19 0,-27 8,-19 11.4,0 12.6,24 12.4,52 11,74 12.4,86 9.6,99! 3,104 -4,103 -9.6,100! -11.8,87 -10.6,74 -12.6,50 -12.8,22', c);
  P(U, '-11,0 -8,-19 0,-27 8,-19 11.4,0 13.6,28 13,64 11.6,98! 7.4,117 0,124 -7.4,117 -11.6,98! -12.4,62 -13,26', c);
  if (far) {
    fold(U, '11,74 3,90 -5,84', 0.8, C.coat);
    fold(B, '11.6,74 3,82 -8,77', 0.8, C.coat);
    fold(B, '11,88 3,94 -8,90', 0.8, C.coat);
    return;
  }
  F(U, '-11,0 -8,-19 -2,-25 -6,16 -4.6,56 -4.6,108 -11.6,98! -12.4,62 -13,26', C.coatD);
  F(B, '-11.4,0 -4,-6 -6,24 -4.4,52 -6,74! -4,102 -9.6,100! -11.8,87 -10.6,74 -12.6,50 -12.8,22', C.coatD);
  // mảng xanh sáng dọc mép trước như bản anime
  F(U, '8.4,-10 12,22 11.6,64 10.4,104! 8.6,70 9,30', C.coatH);
  F(B, '9,-8 11.4,24 11,54 9.6,70! 8.4,40', C.coatH);
  F(B, '12.2,74! 4,83 -6,77! 3,88 11.8,81!', C.coatD);
  F(B, '12.2,86! 4,94 -7,89! 3,98 10.8,93!', C.coatD);
  F(U, '0.4,4 3.4,34 1.4,80! -1.6,40', C.coatD); // nếp dọc giữa ống
  fold(U, '4.4,8 6.6,40 4.6,78', 0.55, C.line);
  for (const s of ['11.8,70 4,79 -6,74', '12,83 4,91 -6,86', '3,14 5.4,38 3,60']) fold(B, s, 0.6, C.line);
}

// Tóc ngắn: lớp đen mỏng ôm sát đỉnh đầu, cuộn nhẹ ở trán, đỉnh có vân lưới; hai bên xám vuốt ra sau; hai gai nhỏ sau gáy
const TOP = '-14.8,3! -14.2,8.6 -11,13.4 -5,16.6 2,17.8 8.6,17.2 13.8,14.8 16,11.4 14.8,8.6 11.4,8.2 7.4,9.8 3,12! -2.4,12.2 -7.4,10.4 -11.4,7!';
const GRID = [[-8, 13], [-4.6, 14.7], [-1.2, 15.5], [2.2, 15.9], [5.6, 15.6], [9, 14.7], [0.6, 14.1], [4, 14.1], [7.4, 13.2], [10.6, 12.8]]
  .map(([x, y]) => `${x - 1.3},${y}! ${x},${y + 0.7}! ${x + 1.3},${y}! ${x},${y - 0.7}!`);
function head(H) {
  P(H, '-11,-1! -14.4,-3.4 -18.8,-2.8! -16,-6 -18,-11.6! -13.4,-9.8 -8.6,-7.4!', C.sideD);
  F(H, '-11.6,-2.4 -14,-4 -17,-3.3! -14.4,-5.8 -11,-6!', C.side);
  P(H, '0,15.4 10,11.6 14.8,2 13.8,-7 11.6,-12.4 9.4,-16! 3.6,-16.6! -5.4,-12.6! -11,-6 -14.4,3 -10,11.6', C.skin);
  F(H, '-11,-6 -5.4,-12.6! 3.6,-16.6! 4.6,-13.4! -2.8,-9.6! -6,-3.4!', C.skinD);
  // hai đường mảnh vòng qua khoé mắt, bắt chéo ở sống mũi
  L(H, '2.4,9.6! 7,5.6 10.4,0.6 11.6,-5 11,-11!', 0.6, C.scar);
  L(H, '14,6.4! 11.2,3.4 9,-0.4 5.6,-6.4 1,-10!', 0.6, C.scar);
  // hai bên đầu xám nhạt
  P(H, '-13.2,8! -14.4,2 -13,-5.4! -10.6,-6.6! -9.6,-1! -4.6,2.6! -1.4,5! 2.8,11.8! -4,14! -10,12!', C.side);
  F(H, '-13.2,8! -14.4,2 -12.8,-5.4! -10.6,-6.4! -11,2 -9.6,9!', C.sideD);
  for (const s of ['-2.6,10.4 -7,8.4 -11.6,7.4', '-3,7 -7,5 -12,3.4']) fold(H, s, 0.6, C.sideD);
  fold(H, '-2.4,8.8 -6.4,6.8 -10,6', 0.6, C.sideH);
  P(H, TOP, C.hairD);
  for (const q of GRID) F(H, q, C.hair);
  F(H, '7.6,11.2 11,9.5 13.6,9.8 14.6,11.6! 12,10.9 9.6,11.4', C.hairH); // mặt trước bóng
  // tai
  P(H, '-10.4,2.6 -7,3.8 -4.6,0.6 -5.4,-4.8 -8.2,-5.8', C.skin);
  fold(H, '-8.8,1.4 -6.4,0.4 -7.4,-3.2', 0.5, C.skinB);
}

// thắt lưng mảnh có khoen kim loại cách đều: [đường, chỗ khoen]
function belt(T, s, rings, k) {
  L(T, s, 4.4 * k, C.beltD);
  L(T, s, 2.9 * k, C.belt);
  for (const [x, y, a] of rings) {
    const [c, n] = [Math.cos(a), Math.sin(a)];
    const q = (u, v) => T(x + u * c - v * n, y + u * n + v * c);
    F(q, '-1,2.5! 1,2.5! 1,-2.5! -1,-2.5!', C.goldD);
    F(q, '-0.5,2.1! 0.6,2.1! 0.6,-1.8! -0.5,-1.8!', C.org);
  }
}
const barButton = (T, x, y, a) => { // khuy vàng hình thanh ngang
  const [c, n] = [Math.cos(a), Math.sin(a)];
  const q = (u, v) => T(x + u * c - v * n, y + u * n + v * c);
  P(q, '-2.3,1.2! 2.3,1.2! 2.3,-1.2! -2.3,-1.2!', C.goldD);
  F(q, '-1.8,0.9! 1.8,0.9! 1.8,-0.4! -1.8,-0.4!', C.gold);
};

function okuyasu(R, around = (fn) => fn()) {
  const { T } = R;
  const { k } = R;
  const f = faceOf(R);
  arm(R.armB, true, f, k);
  around(() => leg(R.legB, true));
  around(() => leg(R.legF, false));
  // cạp quần nối hai chân
  P(T, '2,13! 11.4,13! 12.6,5 11.6,-3 7,-9 2,-8!', C.coatB);
  P(T, '-11.4,13! 6,13! 6.6,4 4.6,-6 1.6,-11 -4,-10 -12.4,-6 -13,4', C.coat);
  F(T, '-11.4,13! -5.4,13! -6.4,2 -5,-9! -12.6,-6! -13,4', C.coatD);
  // áo trong tím hở eo
  P(T, '-10.6,24! 10.6,24! 10.4,9! -10.8,9!', C.vio);
  F(T, '-10.6,24! 10.6,24! 10.5,19! 3,20.6 -3.4,14! -5,9! -10.8,9!', C.vioD);
  for (const s of ['1,18 3,14.6 2.4,11', '6.4,18 7.4,14 6.6,11']) fold(T, s, 0.6, C.vioD);
  belt(T, '-11.2,11.4! -4,8.8 4,8.6 11.2,10.8!', [[-7, 9.8, -0.3], [-1.4, 8.6, -0.06], [4.4, 8.7, 0.1], [9, 10, 0.3]], k);
  belt(T, '-12.6,7.6! -5,3.4 4,0.6 12.4,1!', [[-9, 5.4, -0.5], [-3, 2.6, -0.36], [3.2, 0.8, -0.16], [8.8, 0.6, 0.02]], k);
  // áo gakuran ngắn, gấu nhọn vểnh lên ở giữa
  P(T, '-12.4,52 -6,57 8,57 14.8,51.6 16.8,42 14.4,30 11.6,17! 5.4,22.4! -3,17! -11.8,13.6! -11.4,18 -13.8,30 -16,43', C.coat);
  F(T, '-12.4,52 -6,56 -10,44 -8.4,30 -6.8,15.6! -11.8,13.6! -11.4,18 -13.8,30 -16,43', C.coatD);
  F(T, '13,28.6 9,25.4! 5.6,26 9,22 11.8,22.6', C.coatD);
  // vạt ngực cài lệch, viền trắng xanh
  const PANEL = '-8.6,48.4! 3,49.6 15,47.6! 15.6,41 13.6,31 11.6,17! 5.4,22.4! 0,26 -5.6,33 -8.6,41';
  P(T, PANEL, C.coatB);
  F(T, '9.4,46.4! 14,45.6! 14.4,40 13,34! 9.4,40', C.coatH);
  F(T, '-6.6,46.8! -2.4,47.4! -4.4,42 -5,36.6! -7,41.4', C.coatH);
  for (const s of ['12.4,28 8.4,26.4 5,28', '-2,31.4 2,28.6 6,24.8']) fold(T, s, 0.55, C.line);
  L(T, '-8.6,48.4! 3,49.6 15,47.6!', 1.5 * k, C.pipe);
  L(T, '-8.6,48.4! -8.6,41 -5.6,33 0,26 5.4,22.4! 11.6,17!', 1.5 * k, C.pipe);
  L(T, '5.4,22.4! -3,17! -11.8,13.6!', 1.5 * k, C.pipeD);
  for (const [x, y, a] of [[-5.4, 46, 0.05], [3.4, 47, 0], [11.4, 45.8, -0.15], [-6, 38.4, 0.2], [0.8, 28.4, -0.6], [9, 21.6, -0.6]]) barButton(T, x, y, a);
  coinSign(T, DOLLAR, 3.6, 38, 5, f, 1.25 * k);
  // cổ
  P(T, '-6,52! 6.4,52! 6,67! -5.6,67!', C.skinB);
  F(T, '1.4,52! 6.4,52! 6,66! 3.4,60', C.skin);
  // cổ áo đứng bên kia
  P(T, '3.4,51! 5,62! 13.4,64! 14.4,51.6!', C.coatB);
  L(T, '5,62! 13.4,64!', 1.3 * k, C.pipeD);
  head(R.H);
  // cổ áo đứng bên này, viền trắng
  P(T, '5,50.4! 3.2,58 3,64.6! -4.4,65.4 -14,64.4! -14.8,56 -13,49.6!', C.coat);
  F(T, '-14,64.4! -14.8,56 -13,49.6! -8.6,50 -10.6,57 -10,64.8!', C.coatD);
  L(T, '5,50.4! 3.2,58 3,64.6! -4.4,65.4 -14,64.4!', 1.4 * k, C.pipe);
  coinSign(T, f > 0 ? YEN : DOLLAR, -3.6, 57.4, 3.4, f, 1 * k);
  coinSign(T, f > 0 ? DOLLAR : YEN, 9.6, 57.4, 2.8, f, 0.8 * k);
  arm(R.armF, false, f, k);
}

// ---------- The Hand ----------
const Z = {
  w: flat('#e8edf6'), wD: flat('#a7b4d0'), wB: flat('#7886aa'), wBD: flat('#5b6789'), ln: '#8f9dbd', lnB: '#5b6789',
  b: flat('#3158cc'), bD: flat('#1b2f86'), bH: '#7ea6f6', bB: flat('#223c92'), bBD: flat('#14215e'),
  g: flat('#edbb3c'), gD: flat('#a06d18'), gH: '#fff0ac', gB: flat('#97701f'),
  blk: flat('#1c2140'), palm: flat('#c9eef0'), palmD: '#7fc0cc', palmB: flat('#9ccbd6'), palmLn: '#3f8a9c',
};
// gai vàng: gốc (x,y), hướng và độ dài (tx,ty), nửa bề ngang w
const spike = (m, x, y, tx, ty, w, far) => {
  const l = Math.hypot(tx, ty);
  const nx = (-ty / l) * w;
  const ny = (tx / l) * w;
  const q = (u, v) => m(x + tx * v + nx * u, y + ty * v + ny * u);
  P(q, '-1,0! 0,1! 1,0! 0,-0.14', far ? Z.gB : Z.gD);
  if (!far) F(q, '-0.7,0.06! 0,0.9! 0.3,0.06!', Z.g);
};
// giáp vai kiểu bóng bầu dục: ba múi xếp lớp, nhiều gai
function pad(U, T, far) {
  const a = U(0, 0);
  const o = T(0, 0);
  const m = (x, y) => { const b = T(x * 0.86 - (far ? -1 : 1.4), y * 0.92 + 1); return { x: a.x + b.x - o.x, y: a.y + b.y - o.y }; };
  const [b, d] = far ? [Z.bB, Z.bBD] : [Z.b, Z.bD];
  for (const s of far ? [[3, 9, 2, 8, 2], [10, 6, 5, 6, 2]] : [[-11.4, 7, -5, 6.6, 2.2], [-4.6, 10.4, -2, 8.4, 2.3], [3.6, 10, 1.6, 8, 2.2]]) spike(m, ...s, far);
  P(m, '-17,-8 -17.4,1 -12,9.6 -2,13 8.6,10.4 14.6,2.4 13.6,-7 6,-11 -6,-12', d);
  P(m, '-15.4,-3 -14.4,3 -10.4,8.4 -2,11.4 7.6,9 13,2 12.4,-2.6 4,0.6 -6,0.4', b);
  P(m, '-15.4,-8 -8,-3 0,-1.6 7,-2.6 12.4,-5.4 11.6,-7.6 5,-10 -6,-10.6', b);
  if (far) return;
  F(m, '-9,6 -3,9.4 3,8.6! -1.6,6.4 -6,4.4', Z.bH);
  F(m, '5.6,6.6! 10.6,2.4! 8.6,0.8! 4.6,3.8!', Z.bH);
  F(m, '-6,-4.6 0,-3.4 5,-4! 0,-5.4', Z.bH);
}
function hArm({ U, L: B }, far, web) {
  const [w, s, ln] = far ? [Z.wB, Z.wBD, Z.lnB] : [Z.w, Z.wD, Z.ln];
  P(B, '-7.8,0 -5.4,-19 0,-27 5.4,-19 7.8,0 8.8,24 7.4,60 7,100! 5,118 0,126 -5,118 -7,100! -7.4,60 -8.8,24', w);
  P(U, '-8.6,0 -6.6,-20 0,-29 6.6,-20 9.6,2 10.4,34 8.4,64 7,100! 5,118 0,126 -5,118 -7,100! -8.6,66 -10.4,38', w);
  F(U, '-10.4,38 -8,8 -4.4,24 -3.4,52 -4,80 -3,108 -7,100! -8.6,66', s);
  F(B, '-7.8,0! -3.6,0! -3.4,40 -3,70! -7.2,70! -8.8,24', s);
  for (const l of ['0.4,30 1,60 0.4,92', '4.6,30 5,58 3.8,90']) fold(U, l, 0.5, ln);
  // mảng xanh bọc ngoài bắp tay và cẳng tay
  P(U, '-3,30 3,24 9.8,30! 9.4,56 6.8,74! 2,64 -1.6,46', far ? Z.bB : Z.b);
  if (!far) { F(U, '-3,30 0,30 2.4,50 6.8,74! 2,64 -1.6,46', Z.bD); F(U, '5.4,31 8.2,34 7.8,52! 6,44', Z.bH); }
  P(B, '-4,10 2,2 8,8! 8.2,36 5,58! 0,46 -3,28', far ? Z.bB : Z.b);
  if (!far) { F(B, '-4,10 -1,12 1,32 5,58! 0,46 -3,28', Z.bD); F(B, '4,10 6.4,14 6.4,32! 4.6,26', Z.bH); }
  // bàn tay; tay phải có vân mạng nhện và hai cục tròn
  const palm = web ? (far ? Z.palmB : Z.palm) : w;
  P(B, '-7,84! 7,84! 8.4,100 6.4,118 0,128 -6.4,118 -8.4,100', palm);
  if (!far) F(B, '-7,84! -3,84! -4,104 -3,124 -6.4,118 -8.4,100', web ? Z.palmD : s);
  if (web) {
    const c = far ? Z.lnB : Z.palmLn;
    for (const [x, y, r] of [[1.8, 98, 3.5], [-0.4, 115, 2.7]]) {
      const q = (u, v) => B(x + u * r, y + v * r * 3.4);
      ring(q, 0, 0, 1.14, c);
      ring(q, 0, 0, 0.92, far ? palm : '#effcfb');
      for (const l of ['-0.9,0! 0.9,0!', '-0.45,0.78! 0.45,-0.78!', '-0.45,-0.78! 0.45,0.78!']) L(q, l, 0.5, c);
      ring(q, 0, 0, 0.3, c);
    }
    for (const l of ['-6.8,92 -4,95 -2,97', '-7.2,108 -4.6,106 -2.8,102', '7.6,92 6.4,94 5.2,95']) fold(B, l, 0.45, c);
  } else if (!far) for (const l of ['-2,106 -2,114 -1.6,122', '1.4,106 1.4,115 1.2,124', '4.6,106 4.4,113 3.6,119']) fold(B, l, 0.55, Z.ln);
  // vòng cổ tay xanh viền vàng
  P(B, '-8.8,64! 0,68 8.8,63! 9,84! 0,88.6 -9,85!', far ? Z.gB : Z.gD);
  P(B, '-8.4,68.4! 0,72.4 8.4,67.4! 8.6,79.6! 0,84.2 -8.6,80.6!', far ? Z.bB : Z.b);
  if (!far) {
    L(B, '-8.6,66.4! 0,70.4 8.6,65.4!', 1.3, Z.g);
    L(B, '-8.8,82.6! 0,86.4 8.8,81.6!', 1.3, Z.g);
    F(B, '-8.4,68.4! -4,70.6! -4,82.6! -8.6,80.6!', Z.bD);
  }
}
// đĩa tròn viền vàng có nan ở hông
function hipDisc(T, x, y, far) {
  ring(T, x, y, 6.6, far ? Z.gB : Z.gD);
  ring(T, x + 0.2, y + 0.2, 5.7, far ? Z.gB : Z.g);
  ring(T, x, y, 4.5, far ? Z.bBD : Z.bD);
  if (far) return;
  ring(T, x + 0.3, y + 0.3, 3.9, Z.b);
  for (let i = 0; i < 4; i++) {
    const [c, s] = [Math.cos(i * 0.785 + 0.3), Math.sin(i * 0.785 + 0.3)];
    const q = (u, v) => T(x + u * c - v * s, y + u * s + v * c);
    L(q, '-4,0! 4,0!', 0.7, Z.bH);
  }
  ring(T, x, y, 1.4, Z.g);
}
function hLeg({ U, L: B, F: Ft }, far) {
  const [w, s, ln, b] = far ? [Z.wB, Z.wBD, Z.lnB, Z.bB] : [Z.w, Z.wD, Z.ln, Z.b];
  // giày trắng, mũi và gót xanh
  P(Ft, '-7,-12! 6,-12! 7,-3 12,-0.6 18,2.4 22.4,5 23,8.6! 3,8.6! 1.4,7.2! -1.8,7.2! -2.4,10! -7.6,10! -7.8,0', w);
  P(Ft, '10.6,-1.2! 18,2.4 22.4,5 23,8.6! 12,8.6! 9.4,4', b);
  P(Ft, '-7.8,0! -3,1.4! -2.4,10! -7.6,10!', b);
  if (!far) {
    F(Ft, '10,5.4! 22.7,6.6! 23,8.6! 12,8.6!', Z.bD);
    F(Ft, '13,1.4 17,3 20,5! 14.6,3.4', Z.bH);
    F(Ft, '-3,3! 9.6,5.4! 12,8.6! 3,8.6! 1.4,7.2! -1.8,7.2!', s);
  }
  P(B, '-8.8,0 -7,-19 0,-27 7,-19 8.8,0 9,34 7.4,100! 0,104 -7.4,101! -9.6,46 -10,22', w);
  F(B, '-8.8,0 -4,-4 -6,24 -5,50 -3.8,102! -7.4,101! -9.6,46 -10,22', s);
  for (const l of ['-2,16 -2.6,54 -1.8,98', '1.8,16 1.8,56 1.6,99', '5.4,16 5.8,54 4.6,96']) fold(B, l, 0.55, ln);
  P(B, '-7.8,88! 0,92 7.8,87! 8.2,99! 0,104 -8,100!', b); // vòng cổ chân
  if (!far) { F(B, '-7.8,88! -3,90.4! -3,102! -8,100!', Z.bD); L(B, '-7.8,88! 0,92 7.8,87!', 1, Z.g); }
  P(U, '-10,0 -7,-19 0,-27 7,-19 10,0! 12.4,26 10.8,62 8.6,100! 6.4,117 0,124 -6.4,117 -8.6,100! -11,60 -12.6,26', w);
  F(U, '-10,0 -7,-19 -3,-25 -7.4,16 -7,50 -6,84 -4,108 -8.6,100! -11,60 -12.6,26', s);
  // mảng xanh mặt ngoài đùi, mép vẩy ra trước
  P(U, '-9,4 -3,-6 2.6,6 3,34 0,58 2.4,82! -4,78 -8,56 -10.6,28', b);
  if (!far) {
    F(U, '-9,4 -6,4 -6.4,32 -3.4,58 2.4,82! -4,78 -8,56 -10.6,28', Z.bD);
    F(U, '-1.6,6 0.8,14 0.8,36! -1,28', Z.bH);
  }
  for (const l of ['5.4,10 6,44 4.8,84', '9,14 9.2,44 7.4,82']) fold(U, l, 0.55, ln);
  // miếng gối vàng
  P(U, '-8,90! -2,83 5,82 10.4,89! 10,104 4,112 -4,110 -8.4,103!', far ? Z.gB : Z.gD);
  if (!far) {
    P(U, '-5.4,91 0,86 5,85.6 9,91 8.6,102 3.6,108 -3,106 -6,100', Z.g);
    F(U, '-5.4,91 -2.4,89 -2.6,99 0,107 -3,106 -6,100', Z.gD);
    F(U, '3,88 6.4,89 7.4,95! 4.4,93', Z.gH);
  }
}
// Đầu trụ cao phẳng đỉnh, hai tấm che dựng hai bên mặt, mảng tối vót nhọn xuống sống mũi, mắt tròn như đèn pha
function hHead(H) {
  P(H, '3,-4! 17.4,-4! 17,-11.4! 14.6,-17! 12.4,-19! 7.6,-19! 3,-14!', Z.w); // hàm vuông
  F(H, '3,-4! 6.4,-4! 6.6,-13! 9,-19! 7.6,-19! 3,-14!', Z.wD);
  P(H, '4,27! 17,26.6! 17,-7! 4,-8!', Z.w); // mặt giữa hai tấm che
  P(H, '4,27! 16.6,26.6! 15.6,10 12.8,-3.4! 9.4,8 5,13!', Z.blk); // mảng trán tối
  F(H, '9.6,25! 13.4,25! 13,12 12,3!', Z.b);
  // môi trên tối vồng lên, môi dưới là miếng giáp
  P(H, '6.6,-10.2! 9.6,-7.8 12.4,-6.8! 14.6,-7.6 17,-9.8! 12.4,-10.8!', Z.blk);
  F(H, '9.4,-8.7 12.2,-7.5! 13.6,-8.1! 11,-8.9!', Z.b);
  L(H, '7.4,-11.8! 9,-12.8! 15.2,-12.6! 16.4,-11.6!', 0.7, Z.lnB);
  L(H, '9.4,-12.8! 10.2,-15.6! 13.8,-15.4! 14.8,-12.6!', 0.7, Z.lnB);
  F(H, '9.9,-14.4! 10.2,-15.6! 13.8,-15.4! 14.2,-14.2!', Z.wD);
  // mắt đèn pha: bên kia ló nửa, bên này ngay mép tấm che
  dot(H(15.4, 3.4), 2.1, Z.gD);
  dot(H(15.5, 3.6), 1.4, Z.g);
  dot(H(7.6, 3), 3.1, Z.gD);
  dot(H(7.8, 3.3), 2.3, Z.g);
  dot(H(8.4, 4), 0.9, Z.gH);
  // tấm che bên kia
  P(H, '16.4,28! 19,27! 19,-9.4! 17,-12!', Z.wD);
  // thân trụ phía sau
  P(H, '-13,26.4! -8,29.4 -1,30! 1,-8! -7,-10.6! -12.4,-8!', Z.w);
  F(H, '-13,26.4! -8.6,27.6! -8.4,-10! -12.4,-8!', Z.wD);
  for (const s of ['-6,27! -5.8,-9!', '-3,28! -2.8,-8.6!']) L(H, s, 0.6, Z.ln);
  // tấm che bên này: dựng cao, mép dưới vát
  P(H, '-1.4,31.4! 6,30.6! 6.4,-9.4! 4.6,-14! -1.6,-9.6!', Z.w);
  F(H, '4.4,30.8! 6,30.6! 6.4,-9.4! 4.6,-14! 4,-9!', Z.wD);
  L(H, '-1.4,31.2! -1.6,-9.6! 4.6,-14!', 0.9, Z.wB);
  // mặt trên trụ
  P(H, '-13,26.4 -8,30.4 2,32.4 13,31 19,27.4 13,25.6 4,25 -6,24.8', Z.wD);
  P(H, '-9.6,27 -5,29.6 2,30.8 11,29.8 15.6,27.6 10,26.6 2,26.2 -5,26.2', Z.wB);
  // chốt tai hình nón
  P(H, '-9.4,5! -8,-1.4! -14.6,0.4!', Z.wD);
  dot(H(-8, 1.8), 3, Z.wB);
  dot(H(-7.8, 2), 2, Z.w);
}
// một đầu khăn: dải từ (x0, y0) rủ xuống, đầu dải là hình bầu dục tâm (x, y)
function towelEnd(T, x0, y0, x, y, mark, f, k) {
  const a = T(x0, y0);
  const b = T(x, y + 3);
  const n = T(1, 0);
  const o = T(0, 0);
  const side = { x: (n.x - o.x), y: (n.y - o.y) };
  const strip = (w, c) => free([corner(add(a, side, -w)), corner(add(a, side, w)), corner(add(b, side, w * 1.3)), corner(add(b, side, -w * 1.3))], c, 0);
  const oval = (r, c) => P((u, v) => T(x + u * r, y + v * r * 1.5), '0,1 0.71,0.71 1,0 0.71,-0.71 0,-1 -0.71,-0.71 -1,0 -0.71,0.71', c);
  strip(3.3, Z.bD);
  oval(5, Z.bD);
  strip(2.5, Z.w);
  oval(4.3, Z.wD);
  P((u, v) => T(x + 0.4 + u * 3.8, y + 0.7 + v * 5.9), '0,1 0.71,0.71 1,0 0.71,-0.71 0,-1 -0.71,-0.71 -1,0 -0.71,0.71', Z.w);
  coinSign(T, mark, x + 0.3, y + 0.2, 3.3, f, k);
}
function theHand(R) {
  const { T, H, k } = R;
  const f = faceOf(R);
  hArm(R.armB, true, f < 0); // quay trái thì tay phải ở phía xa, lòng bàn tay hướng về người xem nên thấy vân
  pad(R.armB.U, T, true);
  hLeg(R.legB, true);
  hLeg(R.legF, false);
  // thân chữ V trắng sọc dọc
  P(T, '-13.6,51 -6.6,57 8,57 16.4,50.6 18.2,41 14.4,29 9.4,15 10.6,4 6.4,-8 0,-10.6 -7,-8 -10.8,3 -9,15 -14.4,29 -18,42', Z.w);
  F(T, '-13.6,51 -7,56 -11,44 -9.4,30 -5.4,14 -6.6,-8.4 -10.8,3 -9,15 -14.4,29 -18,42', Z.wD);
  for (const s of ['-2.6,32 -1.6,18 -2,4', '1.6,32 2,18 1.6,2', '5.6,32 5.4,18 5,4']) fold(T, s, 0.6, Z.ln);
  for (const s of ['-4.6,24.6 1.6,22.6 7.6,24.4', '-3.8,16.6 1.6,14.8 7,16.4']) fold(T, s, 0.6, Z.ln);
  // giáp xanh phủ kín ngực, ôm xuống hai sườn; mép dưới viền trắng
  P(T, '-13.6,51 -6.6,57 8,57 16.4,50.6 18.2,41 14.4,29 9,14! 8,23 10,30.6! 3,33.6 -5,30.6! -4.4,23 -6.4,13! -9,15 -14.4,29 -18,42', Z.b);
  F(T, '-13.6,51 -8,55 -11.4,44 -11,34 -6.4,13! -9,15 -14.4,29 -18,42', Z.bD);
  F(T, '16.6,49 15.4,42 13,32 9,14! 14.4,29 18.2,41', Z.bD);
  F(T, '-5,30.6! 3,33.6 10,30.6! 10.8,33 3,36.2 -6,33.2', Z.bD);
  L(T, '-5.4,30.4! 3,33.4 10.4,30.4!', 1.3 * k, Z.w);
  F(T, '5,43 7,37.4! 9.6,35.8! 8,41', Z.bH);
  F(T, '-9,31 -7,24! -7.6,20! -10,27', Z.bH);
  // khố xanh, dây đai đốt vàng vắt chéo hai bên
  P(T, '-3,3! 7.4,3! 5.6,-6 2.4,-12.6! -1,-6', Z.bD);
  F(T, '-1,2! 6.2,2! 4.6,-5 2.4,-10.4! 0.4,-5', Z.b);
  F(T, '3,1! 5.4,1! 4,-5 2.8,-8!', Z.bH);
  L(T, '-11,5.6 -4,2.4 2,0.4 11.4,4.6', 3.8 * k, Z.gD);
  L(T, '-11,6 -4,2.8 2,0.8 11.4,5', 2.4 * k, Z.g);
  for (const s of ['-7.6,2.6! -6.8,6!', '-4,1! -3.4,4.6!', '-0.4,0! 0,3.2!', '3.4,-0.4! 3.4,2.8!', '7,1! 6.4,4.6!']) L(T, s, 0.8 * k, Z.gD);
  hipDisc(T, -8.6, 1.2, false);
  // cổ sọc loe xuống, viền trắng chữ V
  P(T, '-9,56! -5,68! 7,68! 11,55.6! 4.4,46.4!', Z.wB);
  F(T, '3,68! 7,68! 11,55.6! 4.4,46.4! 2,52!', Z.wD);
  for (const l of ['-2.6,62 -1,56 2.6,50.4', '1.4,62 2.4,56 4,50', '6.4,62 6.6,57 5.4,50.6']) fold(T, l, 0.5, Z.wBD);
  L(T, '-10.4,56.4! 4.4,46! 11.6,56!', 2.4 * k, Z.wD);
  L(T, '-10.4,57! 4.4,46.8! 11.6,56.6!', 1.5 * k, Z.w);
  hHead(H);
  // khăn vắt qua cổ: hai dải mảnh rủ xuống ngực, đầu dải phình tròn in dấu tiền
  towelEnd(T, -6.6, 58, -1, 38.6, f > 0 ? YEN : DOLLAR, f, k);
  towelEnd(T, 10, 57.6, 13, 39.6, f > 0 ? DOLLAR : YEN, f, k);
  hArm(R.armF, false, f > 0 && !!R.pose.palm); // tay phải ở phía gần: chỉ thấy mu bàn tay, trừ khi chiêu xoay lòng bàn tay ra (pose.palm)
  pad(R.armF.U, T, false);
}

// ---------- Đồ vật của bộ chiêu ----------
// Dải không gian bị quẹt mất: vệt nước quét dày, nhiều dòng chảy chồng nhau dài ngắn khác nhau, đầu nào cũng tròn. Bụng cong về +x, cao khoảng 150
const G = { glow: flat('#3fe0e6'), a: flat('#17a9cf'), b: flat('#1c6fd0'), c: flat('#2fd0dc'), g: flat('#4fe3b4'), l: flat('#a9f6f4'), h: '#ffffff' };
// Dải cong tâm (-46, 0): góc a0..a1 (độ), bán kính r + lệch, nửa bề dày w(t); hai đầu bo tròn
const swathe = (a0, a1, r, w, n = 9) => {
  const at = (a, q) => [-46 + Math.cos((a * Math.PI) / 180) * q, Math.sin((a * Math.PI) / 180) * q];
  const pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n; pts.push(at(a0 + (a1 - a0) * t, r(t) + w(t))); }
  const cap = (t, a) => { for (const k of [45, 90, 135]) { const g = (k * Math.PI) / 180; pts.push(at(a + (Math.sin(g) * w(t) * 57.3) / r(t), r(t) + Math.cos(g) * w(t))); } };
  cap(1, a1);
  for (let i = n; i >= 0; i--) { const t = i / n; pts.push(at(a0 + (a1 - a0) * t, r(t) - w(t))); }
  for (const k of [135, 90, 45]) { const g = (k * Math.PI) / 180; pts.push(at(a0 - (Math.sin(g) * w(0) * 57.3) / r(0), r(0) + Math.cos(g) * w(0))); }
  return pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
};
// [góc đầu, góc cuối, bán kính ở đầu, bán kính ở cuối, nửa bề dày ở giữa, màu, độ trong]; dòng nào cũng phình ở giữa, thon dần mà vẫn tròn đầu
const FLOW = [
  [-60, 58, 80, 84, 24, 'glow', 0.28],
  [-50, 60, 88, 88, 9, 'c', 1], [-58, 46, 74, 72, 10, 'b', 1], [-54, 54, 80, 81, 15, 'a', 1],
  [-44, 34, 71, 69, 4, 'b', 1], [-36, 57, 77, 80, 4.4, 'c', 1], [-57, 12, 84, 86, 4, 'g', 1], [-30, 49, 91, 91, 3.6, 'l', 1],
  [-50, -14, 77, 76, 2, 'l', 1], [14, 52, 73, 77, 2.2, 'g', 1], [-22, 30, 86, 86, 2.4, 'h', 1], [36, 46, 86, 86, 1.7, 'h', 1], [-46, -34, 89, 90, 1.6, 'h', 1],
];
// Vệt chỉ hiện tới chỗ bàn tay đã quẹt qua: tay đi từ trên xuống, `to` là góc cánh tay lúc này (độ, 0 = ngang trước mặt, dương = lên trên).
// Tâm vòng quẹt là (-46, 0): đặt đúng vào vai, phóng sao cho bán kính 80 bằng tầm tay. Không truyền `to` thì vẽ cả vệt.
const SWEEP = { end: -78, step: 3 };
const swept = new Map(); // mỗi nấc 3 độ dựng một lần rồi dùng lại
const flowAt = (to) => {
  const q = Math.max(SWEEP.end, Math.round(to / SWEEP.step) * SWEEP.step);
  if (!swept.has(q)) {
    swept.set(q, FLOW.map(([a0, a1, r0, r1, w, c, op]) => {
      const tip = Math.max(a0, q + (0.68 * w * 57.3) / r0); // chừa phần đầu tròn để không vượt quá bàn tay
      if (a1 - tip < 2) return null;
      return { c, op, s: swathe(tip, a1, (t) => r0 + (r1 - r0) * t, (t) => w * (0.5 + 0.5 * Math.sin(Math.PI * (0.12 + t * 0.76)))) };
    }).filter(Boolean));
  }
  return swept.get(q);
};
function scrape(m, to) {
  for (const { s, c, op } of flowAt(Number.isFinite(to) ? to : SWEEP.end)) F(m, s, G[c], op);
}
// Chậu hoa bay vào mặt Okuyasu
function pot(m) {
  for (const [x, y, a] of [[-5, 13, 2.3], [4, 14, 0.9], [0, 17, 1.6]]) {
    nline(m, `0,6! ${x},${y}!`, 1.2, flat('#3f8f4c'));
    const q = (u, v) => m(x * 0.6 + (u * Math.cos(a) - v * Math.sin(a)), 5 + y * 0.35 + (u * Math.sin(a) + v * Math.cos(a)));
    nP(q, '0,0! 4,2 8,0! 4,-2', flat('#58ab5a'));
  }
  for (const [x, y] of [[-6, 15], [5, 16], [0, 20]]) {
    for (let i = 0; i < 5; i++) ring(m, x + Math.cos(i * 1.257) * 2, y + Math.sin(i * 1.257) * 2, 1.6, flat('#f08a9c'));
    ring(m, x, y, 1.3, flat('#f7d35a'));
  }
  nP(m, '-8,4! 8,4! 5.6,-11! -5.6,-11!', flat('#c4693c'));
  F(m, '-8,4! -3.6,4! -2.8,-11! -5.6,-11!', '#8d4424');
  nP(m, '-9.6,6.6! 9.6,6.6! 9,2! -9,2!', flat('#d9804e'));
  F(m, '-9.6,6.6! -4.4,6.6! -4.2,2! -9,2!', '#a4552f');
  F(m, '2,6! 8.6,6! 8.4,4.8! 2,4.8!', '#f2b088');
}

export default {
  user: { id: 'okuyasu', name: 'Okuyasu Nijimura', draw: okuyasu, legs: (R) => { leg(R.legB, true); leg(R.legF, false); }, rig: { build: 0.9, chest: 1.08, shoulder: 11.8, headScale: 0.93 } },
  stand: { id: 'hand', name: 'The Hand', draw: theHand, rig: { build: 0.98, chest: 1.14, shoulder: 13.4, headScale: 0.84 } },
  items: [
    { id: 'scrape', name: 'Dải không gian bị quẹt mất', draw: scrape, big: 1.2 },
    { id: 'pot', name: 'Chậu hoa', draw: pot, big: 5 },
  ],
};
