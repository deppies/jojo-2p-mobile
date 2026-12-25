// Josuke Higashikata (Phần 4) + Crazy Diamond, theo màu anime. Ghi chú đối chiếu: design/ghi-chu/josuke.md
import { F, L, fold, dot, free, corner, lerp, add, hem, flat, P, HEART, heart, nline, nP, ring } from './common.js';

const O8 = '0,1 0.71,0.71 1,0 0.71,-0.71 0,-1 -0.71,-0.71 -1,0 -0.71,0.71';
const DN = { x: 0, y: 1 };
const C = {
  coat: flat('#333f78'), coatD: flat('#1b2148'), coatH: '#6a7bc0', coatB: flat('#1c2247'), line: '#7685c4',
  wht: flat('#eceaf4'), whtD: flat('#b4b1cc'), whtL: '#9a97b8',
  yel: flat('#f0bd42'), yelD: '#c08a26', yelH: '#ffe08c', gold: flat('#f6cf45'), goldD: flat('#b8841f'), goldH: '#fff1b0', org: flat('#ee9436'),
  skin: flat('#f2cbae'), skinD: '#d29c80', skinB: flat('#bd8c72'),
  hair: flat('#3c4da0'), hairD: flat('#141935'), hairH: '#8c9fe6',
  shoe: flat('#8a56b4'), shoeD: '#5c367e', shoeB: flat('#533272'), shoeH: '#c9a0e6', stud: '#a45fd0',
};
const quad = (a, b, c, d, col) => free([corner(a), corner(b), corner(c), corner(d)], col, 0);
const crease = (a, b, w, ax, c) => free([corner(a), corner(add(b, ax, -w)), corner(add(b, ax, w))], c, 0);

function arm({ U, L: B }, far) {
  P(B, '-6.4,78! 6.4,78! 7,100 5,118 0,126 -5,118 -7,100', far ? C.skinB : C.skin);
  if (!far) {
    F(B, '-6.4,78! -2,78! -2.4,104 -2.8,122 -5,118 -7,100', C.skinD);
    fold(B, '6,106 3,109 1.4,117', 0.5, C.skinD);
  }
  const c = far ? C.coatB : C.coat;
  P(B, '-7.8,0 -5.4,-19 0,-27 5.4,-19 7.8,0 8.8,20 7.6,44 7.8,68 8.4,90! 0,94 -8.4,91! -7.8,68 -7.8,44 -9,22', c);
  P(U, '-10,2 -8.4,-22 0,-32 8.4,-22 10.6,4 10.4,34 8.6,64 8,98! 5,118 0,126 -5,118 -8,98! -8.6,64 -10.6,34', c);
  if (far) {
    fold(U, '7,82 1,93 -5,88', 0.7, C.coat);
    fold(B, '7,20 1,31 -5,26', 0.7, C.coat);
    L(B, '-7.8,72 0,75 7.8,71', 2.6, C.goldD);
    return;
  }
  F(U, '-10,2 -8.4,-22 -2.4,-30 -4.4,6 -3,48 -3.6,108 -8,98! -8.6,64 -10.6,34', C.coatD);
  F(B, '-7.8,0 -2.8,-6 -4,24 -2.6,48 -3.6,93 -8.4,91! -7.8,68 -7.8,44 -9,22', C.coatD);
  F(U, '2.4,-22 6.6,-16 8.6,6 8,42! 5,12', C.coatH);
  F(B, '5,30 7,44 6.4,64! 4.4,50', C.coatH);
  F(U, '8.4,70! 1,83 -5,77! 1,90 8.2,80!', C.coatD);
  F(B, '8.8,12! 1,23 -5,17! 1,30 8.6,23!', C.coatD);
  for (const s of ['8,66 1,78 -4,73', '8,91 2,99 -4,94']) fold(U, s, 0.55, C.line);
  for (const s of ['8.4,9 2,19 -4,14', '7.4,37 2,45 -4,41']) fold(B, s, 0.55, C.line);
  // vòng vàng cam ngoài tay áo
  L(B, '-8,73 0,76.4 8,72', 3.4, C.goldD);
  L(B, '-8,72.6 0,76 8,71.6', 2.2, C.org);
  fold(B, '1,75.4 4.4,74 7,72', 0.7, C.goldH);
}

function leg({ U, L: B, F: Ft }, far) {
  // giày lười mũi nhọn, xích vàng ngang mu
  P(Ft, '-6,-12! 5,-12! 6,-4 11,-0.6 17,2.6 23.8,6.6! 22.4,8.4! 3,8.4! 1.4,6.8! -1.6,6.8! -2.2,9.6! -7.2,9.6! -7.4,0', far ? C.shoeB : C.shoe);
  if (!far) {
    F(Ft, '-7.4,4! 6,5 23.8,6.6! 22.4,8.4! 3,8.4! 1.4,6.8! -1.6,6.8! -2.2,9.6! -7.2,9.6!', C.shoeD);
    fold(Ft, '12,1 16,3 20.4,5.2', 0.8, C.shoeH);
    L(Ft, '3,4.4! 6,1.6 10.4,-0.6!', 1.9, C.goldD);
    L(Ft, '3,4.2! 6,1.4 10.4,-0.8!', 0.9, C.gold);
  }
  const c = far ? C.coatB : C.coat;
  // ống rộng, phồng ở bắp chân, dồn nếp ở cổ chân
  P(B, '-11.4,0 -8,-19 0,-27 8,-19 11.4,0 13,24 13,52 11.4,74 12.6,86 9.6,99! 3,104 -4,103 -9.6,100! -12,87 -10.8,74 -13,50 -13,22', c);
  P(U, '-11,0 -8,-19 0,-27 8,-19 11.4,0 13,28 12.6,64 11.6,98! 7.4,117 0,124 -7.4,117 -11.6,98! -12,62 -12.6,26', c);
  if (far) {
    fold(U, '11,74 3,90 -5,84', 0.8, C.coat);
    fold(B, '11.6,74 3,82 -8,77', 0.8, C.coat);
    fold(B, '11,88 3,94 -8,90', 0.8, C.coat);
    fold(B, '4,14 7,40 6,64', 0.8, C.coat);
    return;
  }
  F(U, '-11,0 -8,-19 -2,-25 -6,16 -4,56 -4.6,108 -11.6,98! -12,62 -12.6,26', C.coatD);
  F(B, '-11.4,0 -4,-6 -6,24 -4.4,52 -6,74! -4,102 -9.6,100! -12,87 -10.8,74 -13,50 -13,22', C.coatD);
  F(U, '6.4,8 10.4,30 9.6,66! 6,40', C.coatH);
  F(B, '8,14 11,32 10,60! 7,40', C.coatH);
  F(U, '11.8,82! 3,95 -6,89! 3,102 11.6,93!', C.coatD);
  F(B, '12.8,70! 4,81 -7,75! 3,86 11.6,78!', C.coatD);
  F(B, '12.4,85! 4,93 -7,88! 3,97 11,92!', C.coatD);
  F(B, '2.4,8 5,30 3.4,62! 0.6,34', C.coatD); // nếp dọc
  for (const s of ['11.4,78 4,91 -5,86', '3.4,30 5.4,52 3,72']) fold(U, s, 0.6, C.line);
  for (const s of ['12,66 4,77 -6,72', '12.4,81.6 4,89 -6,85', '8,97 2,100 -6,98']) fold(B, s, 0.6, C.line);
}

// Pompadour: khối tròn dày nhô ra trước trán, đỉnh có vân lưới, mặt trước bóng
const POMP = '-14.6,2 -16,9 -15,17 -10,23.6 -2,27 7,27.6 13,25.6! 19,27.4 26,25.6 30.4,20.4 30.6,13.6 26.6,8 20,5.6 12,6 5,8.6 -1.4,11.4! -3.6,5! -5,0.4! -7.6,3.4! -10.4,2.8 -11.4,-3! -14,-5.4!';
// ô sáng của vân lưới: hai chùm cung toả từ khe giữa đỉnh [x, y, cỡ, nghiêng]
const CELLS = [[-8, 21, 1.5, 0.5], [-4, 21.4, 1.8, 0.4], [0, 21, 1.9, 0.3], [4, 20.4, 1.9, 0.1], [8, 19.4, 1.8, -0.1], [-3, 24.4, 1.2, 0.5], [1.4, 24.8, 1.5, 0.3], [5.8, 24.6, 1.6, 0], [10, 23, 1.6, -0.2],
  [16.4, 19, 1.8, 0.2], [20.4, 19.4, 1.9, 0], [24.4, 20.4, 1.7, -0.3], [14.6, 22.4, 1.3, 0.3], [18.4, 23.6, 1.6, 0.1], [22.6, 23.8, 1.5, -0.2], [12.2, 18.6, 1.4, 0]]
  .map(([x, y, r, a]) => { const c = Math.cos(a); const s = Math.sin(a); return [[-1.3, 0], [0, 0.95], [1.3, 0], [0, -0.95]].map(([u, v]) => `${(x + (u * c - v * s) * r).toFixed(2)},${(y + (u * s + v * c) * r).toFixed(2)}!`).join(' '); });
function head(H) {
  // hai gai cong sau gáy
  P(H, '-10,-1! -13.4,-6 -20.4,-3.4! -17,-7.6 -18.4,-13! -13,-10.4 -8.6,-6!', C.hairD);
  // mặt trống
  P(H, '0,15.4 10,11.6 14.8,2 13.8,-7 11.6,-12.4 9.4,-16! 3.6,-16.6! -5.4,-12.6! -11,-6 -14.4,3 -10,11.6', C.skin);
  F(H, '-11,-6 -5.4,-12.6! 3.6,-16.6! 4.6,-13.4! -2.8,-9.6! -6,-3.4!', C.skinD);
  P(H, POMP, C.hairD);
  P(H, '-14,3 -15,9 -14,16.4 -9.6,19.6! -7.4,17! -3.4,18.4! -0.4,15.4! 3.6,16.8! 7,13.6! 10.6,15.6! 14,12.8! 17,15.4! 20,13.6! 22.4,16.6! 25,15.4! 26.8,18.4! 29.4,17.4! 29.6,13.8 26,9 20,6.8 12.4,7.2 5.6,9.8 -2.6,13! -5,7 -9,5 -12,3.4', C.hair);
  F(H, '29.6,13.8 26,9 20,6.8 12.4,7.2 5.6,9.8! 12.4,9.4 20,9 25.4,11.2', C.hairD); // gầm khối tóc
  F(H, '9,12 15,10.6 21,11 25.6,13.4! 21,13 15,12.8', C.hairH); // vệt bóng
  for (const q of CELLS) F(H, q, C.hair);
  // hai bên vuốt sát ra sau
  for (const s of ['-4.4,12.6 -9,10 -13.8,9.6', '-4.6,9.4 -9,6.8 -13.6,5.6', '-3.4,15.6 -8.6,13.8 -13.6,13.6', '-10.6,2 -12.4,-0.6 -13,-3.6']) fold(H, s, 0.95, C.hairD);
  fold(H, '-5,11.4 -9,8.6 -13,7.8', 0.6, C.hairH);
  // tai, khuyên đinh
  P(H, '-10.4,2.6 -7,3.8 -4.6,0.6 -5.4,-4.8 -8.2,-5.8', C.skin);
  fold(H, '-8.8,1.4 -6.4,0.4 -7.4,-3.2', 0.5, C.skinB);
  dot(H(-7.4, -5.8), 1.4, C.goldD);
  dot(H(-7.4, -5.6), 0.95, C.stud);
}

function peace(m, x, y, r) {
  const q = (u, v) => m(x + u * r, y + v * r);
  P(q, O8, C.goldD);
  P((u, v) => q(u * 0.93, v * 0.93), O8, C.gold);
  P((u, v) => q(u * 0.68, v * 0.68), O8, C.goldD);
  for (const s of ['0,0.8! 0,-0.8!', '0,-0.05! -0.56,-0.58!', '0,-0.05! 0.56,-0.58!']) L(q, s, 1.35, C.gold);
  fold(q, '-0.78,0.4 -0.4,0.78 0.2,0.86', 0.1, C.goldH);
}
const tim = (m, x, y, r) => { heart(m, x, y, r * 1.12, 1, C.goldD, C.goldD); heart(m, x, y, r, 1, C.gold, '#d9a52e', C.goldH); };

function josuke(R, around = (fn) => fn()) {
  const { T, H } = R;
  const k = R.k;
  const h = hem(R, 0.84, 9, 11);
  const at = (t, y = 0, x = 0) => add(add(lerp(h.b, h.f, t), DN, y * k), h.ax, x * k);
  quad(T(-10, 9), T(11, 9), at(0.97, -2), at(0.05, -2), C.coatD);
  arm(R.armB, true);
  around(() => leg(R.legB, true));
  around(() => leg(R.legF, false));
  // vạt áo dài tới giữa đùi: vạt xa, vạt gần đè lên
  free([corner(T(5, 13)), corner(T(11.4, 13)), lerp(T(13.4, 4), at(1), 0.5), corner(at(1, -2, 1)), at(0.9, 1), corner(at(0.6, 2))], C.coatB, 0);
  crease(T(9, 8), at(0.88, 0), 1.3, h.ax, C.coat);
  free([corner(T(-11, 14)), corner(T(7.4, 13)), lerp(T(8, 4), at(0.7), 0.6), corner(at(0.7, 2)), at(0.4, 3), corner(at(0.04, 1)), corner(at(0, -2, -3)), lerp(T(-13, 4), at(0, 0, -2), 0.5)], C.coat, 0);
  free([corner(T(-11, 14)), corner(T(-6.6, 13)), lerp(T(-7, 4), at(0.2), 0.5), corner(at(0.18, 2)), corner(at(0.04, 1)), corner(at(0, -2, -3)), lerp(T(-13, 4), at(0, 0, -2), 0.5)], C.coatD, 0);
  crease(T(-2, 9), at(0.36, 2), 2, h.ax, C.coatD);
  crease(T(6.6, 10), at(0.68, 2), 0.5, h.ax, C.coatD); // mép cài áo
  // thân áo ôm, eo gọn
  P(T, '-12.4,52 -6,57 8,57 14.8,51.6 16.8,42 14,28 10.8,16 11.8,9! -11.6,9! -10.4,16 -13.6,30 -16,43', C.coat);
  F(T, '-12.4,52 -6,56 -9,44 -7,30 -4,17 -5,9! -11.6,9! -10.4,16 -13.6,30 -16,43', C.coatD);
  F(T, '9,27 12.2,26 9.8,17! 7.6,19', C.coatH);
  F(T, '-2.4,26 1.4,24.6 2,17! -1.4,18', C.coatH);
  F(T, '13,24 8.4,18.6! 5.6,20 8.6,15.6 11,17', C.coatD);
  F(T, '4,17 -1.4,13! -6,16 -1.4,10.6 4.4,12.6', C.coatD);
  for (const s of ['-7,27 -1.6,20.6 3.6,22', '-7,20 -1,14.6 4,15.6', '13,28 9,23 6,24']) fold(T, s, 0.6, C.line);
  L(T, '5,31! 5.8,20 6.4,9!', 0.6, C.coatD);
  for (const [x, y] of [[4.6, 27], [5, 21.2], [5.3, 15.4], [5.6, 9.6]]) { dot(T(x, y), 1.6, C.goldD); dot(T(x + 0.1, y + 0.3), 1.1, C.gold); }
  // áo trong vàng, hai khoá kéo ngắn
  P(T, '-8,52 -3,56 10,56 14,50 14,42 4.4,31.6! -7,42', C.yel);
  F(T, '-8,52 -3,55 -4.4,46 -1,39 4.4,31.6! -7,42', C.yelD);
  F(T, '8,50 11.6,48 12,43.4! 8.6,44', C.yelH);
  L(T, '-3,54.6 1.6,51.4 6,51.4 10,54.6', 0.7, C.yelD);
  for (const x of [4.8, 9]) {
    L(T, `${x},48.6! ${x},41!`, 2.1, C.goldD);
    L(T, `${x},48.4! ${x},41.4!`, 0.8, C.goldH);
    dot(T(x, 48.4), 1.3, C.goldD);
  }
  // ve lật trắng vân vảy, chụm chữ V ở ngực
  P(T, '-4,57! -11,53 -14,46 -11.4,38.4! 4.6,28.6! 5,33.6 -4.4,40.6 -6.4,46 -2.4,55.4!', C.wht);
  F(T, '-11,53 -14,46 -11.4,38.4! 4.6,28.6! 4.7,30.4! -8.4,39.6 -10.8,46 -8.4,53', C.whtD);
  P(T, '9.6,57! 15.6,52 17.4,45.4 15.4,38.4! 4.6,28.6! 5,33.6 11.6,40.4 13.4,46 9.6,55!', C.wht);
  F(T, '15.6,52 17.4,45.4 15.4,38.4! 4.6,28.6! 4.7,30.4! 13.4,39.6 15.4,45.4 14,51.4', C.whtD);
  for (const s of ['-9.6,42 -7.8,40.6 -7.4,38.6', '-6,39.6 -4.2,38.2 -4,36.2', '-2.4,37 -0.8,35.6 -0.8,33.6', '12.4,39.8 11.2,38.2 11.4,36.4', '9.2,36.6 8,35.2 8.2,33.4']) L(T, s, 0.55, C.whtL);
  // cổ
  P(T, '-6,52! 6.4,52! 6,67! -5.6,67!', C.skinB);
  F(T, '1.4,52! 6.4,52! 6,66! 3.4,60', C.skin);
  // cổ áo xa, mỏ neo
  P(T, '4.6,53! 5,63! 9,66! 15.6,64.4! 16,52!', C.wht);
  P(T, '10,53! 10.8,60 10.4,65.8! 16,64.4! 16.4,52!', C.coatB);
  L(T, '13.4,62.6! 13.2,55.6!', 1.1, C.gold);
  L(T, '10.9,57.8 11.7,55.4 13.2,54.8 14.8,55.4 15.6,57.8', 1.1, C.gold);
  L(T, '12,60.6! 14.8,60.6!', 0.9, C.gold);
  dot(T(13.4, 63.2), 1.1, C.gold);
  // trái tim to cài ve trái (bên xa), dấu hoà bình cài ve phải (bên gần)
  tim(T, 13.6, 47.8, 4.6);
  peace(T, -0.6, 41.6, 4.8);
  head(H);
  // cổ áo gần dựng cao, hai trái tim nhỏ
  P(T, '2,52! -1.4,59 -2.6,67! -4.4,67! -4,58 -0.6,51!', C.wht);
  P(T, '0.4,51.4! -2.6,59 -3.8,67.4! -14.6,65.6! -15.6,57 -13.4,49.6!', C.coat);
  F(T, '-14.6,65.6! -15.6,57 -13.4,49.6! -9.4,49.8 -11.6,58 -11.2,66.2!', C.coatD);
  tim(T, -7.6, 62, 2.7);
  tim(T, -5.2, 55.8, 2.7);
  arm(R.armF, false);
}

// ---------- Crazy Diamond ----------
const Z = {
  c: flat('#e4607c'), d: flat('#ab3a5a'), h: '#ffabb6', b: flat('#8f3150'), ln: '#6e2140',
  a: flat('#b9e7ee'), aD: flat('#6fa4d0'), aDD: flat('#4563a6'), aH: '#ffffff', aB: flat('#5478a8'), aBD: flat('#3b568a'), aln: '#35508f',
  tube: flat('#20222c'), tubeH: flat('#646a7a'), tubeS: flat('#d9dde6'), blk: flat('#2a2c3a'), blkH: '#7c829b', gr: flat('#a7adbd'), grD: '#6b7186', grB: flat('#5c6175'), grH: '#e8ebf2',
};
// tấm giáp có bề dày: hình s, thu dần vào trong theo tâm (cx,cy)
function plate(m, s, cx, cy, far, shade, shine) {
  P(m, s, far ? Z.aBD : Z.aDD);
  const q = (u, v) => m(cx + (u - cx) * 0.87 + 0.75, cy + (v - cy) * 0.89);
  P(q, s, far ? Z.aB : Z.a);
  if (far) return;
  if (shade) F(q, shade, Z.aD);
  if (shine) F(q, shine, Z.aH);
}
function steelHeart(m, x, y, r, ky, far) {
  P((u, v) => m(x + u * r * 1.16 - 0.5, y + (v * 1.14 - 0.1) * r * ky), HEART, far ? Z.blk : Z.grD);
  heart(m, x, y, r, ky, far ? Z.grB : Z.gr, far ? Z.blk : Z.grD, far ? 0 : Z.grH);
}
const spikeAt = (m, x, y, tx, ty, w) => { // gai nón
  const l = Math.hypot(tx, ty);
  const nx = (-ty / l) * w;
  const ny = (tx / l) * w;
  const q = (u, v) => m(x + tx * v + nx * u, y + ty * v + ny * u);
  P(q, '-1,0! 0,1! 1,0! 0,-0.14', Z.blk);
  F(q, '0.1,0.06! 0,0.9! 0.6,0.06!', Z.blkH);
};
// giáp vai tròn to có hai gai, nằm theo thân
function pad(U, T, far) {
  const a = U(0, 0);
  const o = T(0, 0);
  const m = (x, y) => { const b = T(x * 0.86 - (far ? -1 : 1.4), y * 0.9 + 1); return { x: a.x + b.x - o.x, y: a.y + b.y - o.y }; };
  spikeAt(m, far ? 4 : -7, 7, far ? 4 : -5.4, 15.4, 3);
  if (!far) spikeAt(m, 2.4, 8, 1, 15.6, 3);
  plate(m, '-16,-6 -16.6,2 -11,9.6 -1,12 9,9 14.4,1.4 13.4,-6 6,-9.4 -6,-10', 0, 0, far, '-16,-6 -16.6,2 -13.4,6.6 -12,-1 -4,-4.4 6,-4 13.8,-1 13.4,-6 6,-9.4 -6,-10', '-7.4,7.4 -1,9.4 5,8! 0,5.8 -5,5.4');
  if (!far) F(m, '6.6,5.4! 11,1.4! 8.6,-1.4! 5,2!', Z.aH);
}
function cArm({ U, L: B }, far) {
  const c = far ? Z.b : Z.c;
  P(B, '-7.6,0 -5.4,-19 0,-27 5.4,-19 7.6,0! 7,100! 5,118 0,126 -5,118 -7,100!', c);
  P(U, '-8.4,0 -6.6,-20 0,-29 6.6,-20 9.4,2 10.6,34 8.4,64 6.8,100! 5,118 0,126 -5,118 -6.8,100! -8.6,66 -10.6,38', c);
  if (!far) {
    F(U, '-10.6,38 -8,10 -3,24 -1.6,52 -4,74 -3,106 -6.8,102! -8.6,66', Z.d);
    F(B, '-7.6,0! -3,0! -2.4,60 -2.6,122 -5,118 -7,100', Z.d);
    fold(U, '-4,78 0,86 5,82', 0.7, Z.ln);
  }
  // tấm bắp tay
  plate(U, '-6,40 1,33 8.6,40 9.4,58 5.4,76 0,80 -5,68', 1.8, 57, far, '-6,40 -1.6,42 -1,60 2,74 0,80 -5,68', '3,40 6.4,42 7,52! 4,50');
  // bi khuỷu xám
  dot(U(-5.6, 97), 5, far ? Z.blk : Z.grD);
  dot(U(-5.4, 96.4), 3.9, far ? Z.grB : Z.gr);
  if (!far) dot(U(-6, 93.6), 1.2, Z.grH);
  // tấm cẳng tay
  plate(B, '-5.6,22 1,12 7.8,20 8.6,38 5,58 0,62 -5,48', 1.6, 37, far, '-5.6,22 -1.6,24 -1,42 2,56 0,62 -5,48', '3,19 6,22 6.6,33! 3.8,30');
  // vòng cổ tay xếp nếp
  P(B, '-8.4,68! 0,71 8.4,67! 8.6,84! 0,88 -8.6,85!', far ? Z.aBD : Z.aDD);
  if (far) { L(B, '-8,76! 0,79.4 8,75!', 2, Z.aB); } else {
    for (const x of [-6.2, -3, 0.2, 3.4, 6.4]) L(B, `${x},70.4! ${x},85!`, 1.7, x < -2 ? Z.aD : Z.a);
  }
  // đốt ngón giáp xanh, khớp đen
  if (!far) for (const x of [-2.2, 1.2]) fold(B, `${x},92 ${x},99 ${x},105`, 1, Z.aDD);
  P(B, '-6.8,106! 0,104 6.8,105! 5.4,117 0,125.6 -5.4,117', far ? Z.aB : Z.a);
  if (!far) {
    F(B, '-6.8,106! -2.6,105! -2.6,122 -5.4,117', Z.aD);
    for (const s of ['-2.8,110 -2.6,117 -2.2,122', '0.4,109 0.4,117 0.4,124', '3.4,109 3.2,116 2.6,121']) fold(B, s, 0.6, Z.aDD);
  }
  for (const [x, y] of [[-4.8, 107], [-1.5, 106], [1.8, 106], [5, 107]]) dot(B(x, y), 1.35, Z.blk);
}
function cLeg({ U, L: B, F: Ft }, far) {
  const c = far ? Z.b : Z.c;
  const a = far ? Z.aB : Z.a;
  // giày xanh mũi nhọn, đế đen, gai ở cổ chân
  P(Ft, '-7,-12! 6,-12! 7,-3 12,-0.4 18,2.8 24,6.4! 22.6,8.6! 3,8.6! 1.4,7! -1.8,7! -2.4,10! -7.6,10! -7.8,0', a);
  if (!far) {
    F(Ft, '-7.6,2.4! 5,4 24,6.4! 22.6,8.6! 3,8.6! 1.4,7! -1.8,7! -2.4,10! -7.6,10!', Z.aDD);
    F(Ft, '-7.6,-8 -3,-8 -3,2 -7.6,2.6!', Z.aD);
    F(Ft, '8.4,-1 13,1 18.6,4! 11,2.4', Z.aH);
  }
  L(Ft, '-7.6,9.6! -2.4,9.6!', 1.4, Z.blk);
  L(Ft, '3,8.3! 22.8,8.3!', 1.2, Z.blk);
  P(B, '-8.8,0 -7,-19 0,-27 7,-19 8.8,0 8,34 6,100! -6,100! -9.4,46 -10,22', c);
  if (!far) F(B, '-8.8,0 -4,-4 -5.4,24 -3.6,50 -3,100! -6,100! -9.4,46 -10,22', Z.d);
  // tấm ống chân
  plate(B, '-2.4,22 4,14 9.6,24 9.6,48 6.4,72 2.4,78 -1.4,60', 4, 46, far, '-2.4,22 0.8,26 1,48 4,70 2.4,78 -1.4,60', '5.4,22 8,27 8,42! 5.4,38');
  plate(B, '-8,28 -4.6,34 -4.6,56 -7,66 -9.6,54 -10.6,38', -7.4, 46, far);
  spikeAt(B, -5.4, 94, -7, -6, 5);
  P(B, '-8,90! 0,94 7.8,89! 7.8,103! 0,106 -8,104!', a); // cổ giày
  if (!far) { F(B, '-8,90! -3,92.6! -3,105.4! -8,104!', Z.aD); L(B, '-7.8,91! 0,95 7.6,90!', 0.8, Z.aDD); }
  P(U, '-10,0 -7,-19 0,-27 7,-19 10,0! 12,26 10.4,62 8.2,100! 6.4,117 0,124 -6.4,117 -8.2,100! -10.6,60 -12.2,26', c);
  if (!far) {
    F(U, '-10,0 -7,-19 -2,-25 -7,16 -6,50 -6,78 -4,106 -8.2,100! -10.6,60 -12.2,26', Z.d);
    F(U, '7.4,6 10,28 8.4,56! 6.4,30', Z.h);
    fold(U, '7,56 5.6,72 6.4,84', 0.7, Z.ln);
  }
  // tấm đùi ngoài
  plate(U, '-7.6,14 -1,4 5,16 5.4,44 2,72 -3,80 -7.4,58 -9,34', -1.6, 42, far, '-7.6,14 -4,16 -4.4,42 -1,68 -3,80 -7.4,58 -9,34', '0,12 2.6,18 2.8,36! 0,32');
  // đai gối và trái tim xám
  P(U, '-9,91! 0,95 9,90! 9,99! 0,103.6 -9,100!', far ? Z.grB : Z.grD);
  if (!far) L(U, '-8.8,93 0,97 8.8,92', 1, Z.gr);
  steelHeart(U, 3.6, 97.4, 6.4, -3, far);
}
// Mũ giáp: nhìn từ trên là trái tim nên đỉnh có hai múi; mũi giáp vót xuống che sống mũi, má giáp hai bên
function cHead(H) {
  P(H, '0,12 10,9 14.4,0 14,-7 12.4,-12.4 10,-16.8! 5.4,-17.2! -3.6,-12.6! -10,-6 -12,4', Z.c);
  F(H, '-10,-6 -3.6,-12.6! 5.4,-17.2! 6,-14! -1.6,-9.4! -5,-2!', Z.d);
  F(H, '2,6! 15,6! 14.4,-2.6! 9,-3.6 3.4,-2.4!', Z.d); // bóng trong khe mũ
  P(H, '7,-12.4! 12.6,-11.8! 11.4,-15 9.6,-17.8! 6.6,-17.6!', Z.a); // giáp cằm
  F(H, '7,-12.4! 9,-12.2! 8.6,-17.7! 6.6,-17.6!', Z.aD);
  // múi xa rồi múi gần
  P(H, '6,14! 6,25 10.4,30 15.4,29.4 18.8,23.4 18.4,13!', Z.aD);
  F(H, '10,26.6! 11.4,28.8 14.8,28.2 17,24.4! 13,25', Z.a);
  P(H, '-11.6,-7! -13.6,2 -14.4,14 -12.6,25 -6.6,31 0,32 6.4,29.4 10.2,25 11.6,20.6! 18.4,13.6! 18.2,5 16.6,-7.4! 12.6,0.4! 4.6,2.4! 5,-5 3.4,-13.8! -2.6,-9.6! -7,-5.6!', Z.a);
  F(H, '-11.6,-7! -13.6,2 -14.4,14 -12.6,25 -6.6,31.4! -8.6,20 -8.6,6 -7,-5.6!', Z.aDD);
  F(H, '-8.6,24 -8.6,6 -7,-5.6! -2.6,-9.6! 3.4,-13.8! 4,-10! -1.4,-6 -3.4,4 -4,14', Z.aD);
  F(H, '18.4,13.6! 18.2,5 16.6,-7.4! 15.4,0 14.4,8!', Z.aD); // sườn bên kia sống mũi
  F(H, '11.6,20.6! 18.4,13.6! 14.4,8! 7,11.6! 2,17!', Z.aH); // mặt trán vát như kim cương
  F(H, '2,17! 7,11.6! 14.4,8! 12.8,0.6! 4.6,2.4! 0,5!', flat('#93cfe0'));
  F(H, '-4,28.4 0.6,29.6 5,26.6! 0.6,24.8 -3.4,24.6', Z.aH);
  for (const s of ['11.6,20.6! 2,17! -4,14!', '14.4,8! 7,11.6! 2,17!', '14.4,8! 16.4,-6.4!']) L(H, s, 0.65, Z.aln);
  L(H, '16.4,-6.8! 12.6,0.4! 4.6,2.4! 5,-5 3.4,-13.4!', 0.9, Z.aln);
}
// ống đen có đốt nối từ sau đầu xuống lưng trên [điểm đầu, điểm thân, độ vồng ngang, độ vồng dọc]
// Ống đen theo Crazy_Diamond_Infobox_Anime.png (người dùng gửi 2026-12-25): bốn ống to, bóng, có đốt, đế tròn cắm vào gáy,
// mỗi ống uốn thành một vòng riêng rồi cắm xuống lưng. Mỗi dòng: bốn điểm uốn trên khung thân, bề dày, số đốt
// Từ gáy toả sang HAI BÊN vai, không xếp thành hàng (người dùng chốt 2026-12-25)
const TUBES_FAR = [ // bên kia: luồn sau cổ, vòng lại cắm vào chân cổ, không cắm vào vai (người dùng chốt 2026-12-25)
  [[-2, 62], [4, 77], [20, 73], [10.4, 56], 1.6, 5],
  [[-2, 58], [4, 68], [12, 66], [7.4, 55], 1.4, 3],
];
const TUBES = [ // sang vai bên này
  [[-6, 66.6], [-10, 81], [-25, 77], [-20, 46], 1.9, 5],
  [[-3.2, 58], [-6.4, 67], [-14.4, 67.4], [-13, 48], 1.8, 3],
];
function tube(R, [p0, p1, p2, p3, w, seg]) {
  const { T, k } = R;
  const [a, b, c, d] = [p0, p1, p2, p3].map((q) => T(...q));
  const o = T(0, 0);
  const ax = T(1, 0);
  const ay = T(0, 1);
  const sg = (ax.x - o.x) * (ay.y - o.y) - (ax.y - o.y) * (ay.x - o.x) < 0 ? 1 : -1; // phía ngoài vòng cung, đúng cả khi quay trái
  const at = (t, v) => { // điểm trên ống: t dọc ống, v ngang ống (1 là mép ngoài)
    const u = 1 - t;
    const f = (i) => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i];
    const g = (i) => u * u * (b[i] - a[i]) + 2 * u * t * (c[i] - b[i]) + t * t * (d[i] - c[i]);
    const x = g('x');
    const y = g('y');
    const m = (sg * v * w * k) / (Math.hypot(x, y) || 1);
    return { x: f('x') - y * m, y: f('y') + x * m };
  };
  const band = (t0, t1, v0, v1, col, n) => {
    const s = [];
    for (let i = 0; i <= n; i++) s.push(at(t0 + ((t1 - t0) * i) / n, v0));
    for (let i = n; i >= 0; i--) s.push(at(t0 + ((t1 - t0) * i) / n, v1));
    for (const i of [0, n, n + 1, 2 * n + 1]) s[i] = corner(s[i]);
    free(s, col, 0);
  };
  for (const t of [0, 1]) { // đế tròn cắm vào gáy và vào lưng
    dot(at(t, 0), w * 1.3 * k, Z.tubeH);
    dot(at(t, 0), w * 1.02 * k, Z.tube);
  }
  band(0, 1, 1, -1, Z.tube, 10);
  band(0.05, 1, 0.92, 0.42, Z.tubeH, 10);
  for (let i = 0; i < seg; i++) {
    const t = 0.08 + (i / seg) * 0.92;
    quad(at(t, 1), at(t, -1), at(t + 0.022, -1), at(t + 0.022, 1), Z.tubeH);
    quad(at(t + 0.045, 0.72), at(t + 0.045, 0.4), at(t + 0.5 / seg, 0.46), at(t + 0.5 / seg, 0.66), Z.tubeS);
  }
}
function crazyDiamond(R, around = (fn) => fn()) {
  const { T, H } = R;
  cArm(R.armB, true);
  pad(R.armB.U, T, true);
  around(() => cLeg(R.legB, true));
  around(() => cLeg(R.legF, false));
  // thân chữ V
  P(T, '-13.6,51 -6.6,57 8,57 16.4,50.6 18.2,41 14.4,29 8.8,14 10,3 6,-8 0,-10.4 -7,-8 -10,2 -8.6,14 -14.4,29 -18,42', Z.c);
  F(T, '-13.6,51 -7,56 -11,44 -9,30 -5.2,14 -6.6,-8.4 -10,2 -8.6,14 -14.4,29 -18,42', Z.d);
  for (const [y, g] of [[17.4, 0.2], [10.6, 0.5]]) { // múi bụng dưới trái tim
    for (const [x, w] of [[-1.4, 3.4 - g], [6.2, 3 - g]]) {
      const q = (u, v) => T(x + u * w, y + v * 3);
      F(q, '-0.95,0.8 0,1 0.95,0.8 1,-0.6 0,-1 -1,-0.6', Z.d);
      F(q, '-0.6,0.9 0.3,1 0.95,0.8 1,-0.3 0.2,-0.5 -0.5,-0.2', Z.c);
    }
  }
  F(T, '5.4,19 8,18.4 8,16! 6,16.6', Z.h);
  for (const s of ['-13,28 -9.4,25 -7,20', '-10.6,21 -8.4,18.6 -6.6,14', '13.4,28 11,25 9.6,20']) fold(T, s, 0.7, Z.ln);
  // giáp ngực hai tấm và viền cổ
  plate(T, '4.4,48 10,51.4 15.6,49 18,41 14.6,33.6 8.4,31.8 3.8,35.4 3,42', 10, 41.6, false, '14.6,33.6 8.4,31.8 3.8,35.4 3,42 5.4,38.4 10,36 16.6,38', '8,48 12,48.6 14.6,45.4! 10.4,44.4');
  plate(T, '-14,48 -7.4,51.6 -0.4,48.4 1.4,41 -0.6,34.6 -7,31.6 -13.6,33.6 -16.6,41', -7.4, 41.6, false, '-14,48 -10,49 -11.4,40 -6.4,36 0.6,38 -0.6,34.6 -7,31.6 -13.6,33.6 -16.6,41', '-5.6,48.4 -1.8,47 -1,42.4! -4.6,43.6');
  // trái tim xanh giữa bụng trên
  P((u, v) => T(3 + u * 6.8 - 0.4, 26 + v * 6.6 - 0.7), HEART, Z.aDD);
  heart(T, 3.2, 26.4, 5.8, 1, Z.a, Z.aD, Z.aH);
  // đai, tấm che hông, khoá trái tim xám
  P(T, '-1.4,2! 8.4,2! 7.6,-5 4,-12.6! 0,-6', Z.aDD);
  F(T, '0.4,1! 7,1! 6.2,-5 4,-10.6! 1.4,-5', Z.a);
  F(T, '0.4,1! 2.8,1! 3.6,-9.6! 1.4,-5', Z.aD);
  L(T, '-11,6.4 0,3 11,6.2', 4.6, Z.aDD);
  L(T, '-11,7 0,3.6 11,6.8', 3, Z.a);
  plate(T, '-8.4,8 -4.4,4 -4.6,-3.4 -8.6,-7.4 -12.8,-3.6 -12.8,4', -8.6, 0.4, false, '-12.8,4 -10.6,2 -10,-4 -8.6,-7.4 -12.8,-3.6', '-8,5 -6,3 -6,0! -8,1');
  steelHeart(T, 4.4, 4.2, 4.8, 1, false);
  for (const t of TUBES_FAR) tube(R, t); // trước cổ: cổ che đầu trên
  P(T, '-6.6,51! 7,51! 6,67! -6,67!', Z.b); // cổ
  F(T, '1.6,51! 7,51! 6,66! 3.4,60', Z.c);
  fold(T, '3.4,53 2.4,58 3.4,64', 0.8, Z.ln);
  L(T, '-9,56.6 -3.4,52.6 3.6,50.6 9.4,52.8 11.4,56.6', 3.4, Z.aDD);
  L(T, '-9,57 -3.4,53.2 3.6,51.2 9.2,53.4 11,57', 1.8, Z.a);
  for (const t of TUBES) tube(R, t); // chân ống trên gáy, mũ và giáp vai che hai đầu
  cHead(H);
  cArm(R.armF, false);
  pad(R.armF.U, T, false);
}

// ---------- Đồ vật ----------
const W = { w: flat('#c08a4e'), d: '#8a5b2d', h: '#e3b67c', f: flat('#a87238'), fD: '#754a20', ln: '#5f3c1a', nail: '#4a4f5e', lead: flat('#c98a52') };
// Thùng gỗ ghép từ các thanh. k: 0 nguyên, 1 vỡ tung. [x, y, dài, dày, xoay, khung?, hướng văng x, y, xoay thêm]
const PLANKS = [
  [0, 8, 12, 2.5, 0, 0, -3, 12, 0.5], [0, 2.7, 12, 2.5, 0, 0, -13, 5, -0.7], [0, -2.7, 12, 2.5, 0, 0, 14, 0, 0.6], [0, -8, 12, 2.5, 0, 0, 4, -7, -0.3],
  [0, 0, 13.6, 1.9, 0.74, 1, 11, 10, 0.9], [-10.6, 0, 12.4, 2, 1.571, 1, -14, -3, 0.5], [10.6, 0, 12.4, 2, 1.571, 1, 13, -7, -0.6], [0, 10.6, 12.6, 2, 0, 1, 7, 15, -0.4], [0, -10.6, 12.6, 2, 0, 1, -9, -6, 0.2],
];
function crate(m, k) {
  for (const [x, y, l, w, a, f, dx, dy, da] of PLANKS) {
    const c = Math.cos(a + da * k);
    const s = Math.sin(a + da * k);
    const q = (u, v) => m(x + dx * k + u * l * c - v * w * s, y + dy * k + u * l * s + v * w * c);
    nP(q, k ? '-1,1! 0.94,1! 1,0.3! 0.93,-0.2! 1,-1! -0.95,-1! -1,-0.3! -0.92,0.3!' : '-1,1! 1,1! 1,-1! -1,-1!', f ? W.f : W.w);
    F(q, '-0.95,-0.4! 0.95,-0.4! 0.95,-1! -0.95,-1!', f ? W.fD : W.d);
    if (!f) F(q, '-0.9,0.86! 0.9,0.86! 0.9,0.5! -0.9,0.5!', W.h);
    nline(q, '-0.6,0.1 -0.1,-0.1 0.5,0.12', 0.03, W.ln);
    for (const u of [-0.88, 0.88]) ring((g, v) => m(x + dx * k + u * l * c + g, y + dy * k + u * l * s + v), 0, 0, 0.55, W.nail);
  }
}
// đang ghép lại: các mảnh bay về, vệt sáng xanh nối về tâm
function crateFix(m) {
  for (const [x, y, , , , , dx, dy] of PLANKS) nline(m, `${x + dx * 1.15},${y + dy * 1.15}! ${x + dx * 0.4},${y + dy * 0.4}!`, 0.9, Z.a);
  crate(m, 0.42);
  for (const [x, y, r] of [[-16, 15, 2.4], [18, 12, 2], [14, -15, 1.7], [-18, -10, 1.6]]) F((u, v) => m(x + u * r, y + v * r), '0,1.5! 0.25,0.25! 1.2,0! 0.25,-0.25! 0,-1.5! -0.25,-0.25! -1.2,0! -0.25,0.25!', '#ffffff');
}
// Mảnh vỡ bay về chỗ cũ; mũi bay về +x
function shard(m) {
  nline(m, '-24,2.6! -9,1.2!', 0.8, Z.aD);
  nline(m, '-19,-2.8! -8,-1.6!', 0.6, Z.a);
  nP(m, '-8,3! -1,5! 9,1! 4,-3.4! -5,-4!', Z.a);
  F(m, '-8,3! -5,-4! 4,-3.4! 9,1! 0,-0.6!', Z.aD);
  F(m, '-5.4,2.6! -1,3.9! 3,2.2! -1.4,1.2!', Z.aH);
}
// Viên đạn súng trường Crazy Diamond búng đi, đầu về +x
function bullet(m) {
  nP(m, '-7,2.2! 0,2.2! 5,1.5 9,0 5,-1.5 0,-2.2! -7,-2.2!', W.lead);
  F(m, '-7,-0.7! 7.6,-0.5 5,-1.5 0,-2.2! -7,-2.2!', '#8d5a33');
  F(m, '-6.2,1.5! 0,1.5! 4.4,0.9 0,0.8! -6.2,0.8!', '#f3cda0');
  for (const x of [-4.8, -3.4]) nline(m, `${x},2.1! ${x},-2.1!`, 0.45, '#8d5a33');
}

// ---------- Đồ vật của bộ chiêu ----------
// Xe máy của Rohan mà Josuke lái chạy Highway Star: bình xăng đỏ mận, đèn tròn, hai đồng hồ, hai gương tròn, máy và ống xả crôm.
// Đầu xe về +x, gốc ở mặt đất giữa hai bánh. Yên ở (-12, 50), tay lái ở (21, 82), chỗ để chân ở (6, 16)
const B = { tyre: flat('#2b2c33'), tyreH: '#484a55', rim: flat('#c4cad6'), rimD: '#7e8698', hole: '#3b3f4b', red: flat('#8e2338'), redD: '#5e1428', redH: '#c4566a', chrome: flat('#b9c0ce'), chromeD: '#79819a', chromeH: '#eef2f8', dark: flat('#3a3d49'), darkD: '#25262f', glass: '#dff1f7' };
function wheel(m, a) {
  ring(m, 0, 0, 24, B.tyre);
  ring(m, 0, 0, 21, B.tyreH);
  ring(m, 0, 0, 18.5, B.tyre);
  ring(m, 0, 0, 15.5, B.rim);
  ring(m, 0, 0, 13, B.hole);
  for (let i = 0; i < 5; i++) {
    const [c, s] = [Math.cos(a + i * 1.2566), Math.sin(a + i * 1.2566)];
    const q = (u, v) => m(u * c - v * s, u * s + v * c);
    F(q, '0,2.4! 14,1.5! 14,-1.5! 0,-2.4!', B.rim);
    F(q, '0,-0.4! 14,-0.3! 14,-1.5! 0,-2.4!', B.rimD);
  }
  ring(m, 0, 0, 4.6, B.chrome);
  ring(m, 0, 0, 2, B.dark);
}
function engine(m) {
  nline(m, '-42,24! -8,30!', 5, B.dark); // càng sau
  nline(m, '-24,48! 4,22! 26,30! 36,58!', 4.4, B.dark); // khung
  nP(m, '-14,18! 20,18! 25,30! 20,48! -9,48! -17,32!', B.chrome);
  F(m, '-14,18! 20,18! 25,30! -17,29!', B.chromeD);
  for (const y of [34, 38, 42, 46]) nline(m, `-11,${y}! 20,${y}!`, 1.2, B.chromeD);
  ring(m, 3, 25, 6.6, B.chromeH);
  ring(m, 3, 25, 4.4, B.chromeD);
  nline(m, '20,40! 28,30 18,14 -12,13! -60,17!', 5, B.chromeD); // ống xả
  nline(m, '20,41! 28,31 18,15.4 -12,14.4! -60,18.6!', 2, B.chromeH);
}
function tank(m) {
  nP(m, '-2,51! 4,62 20,68 34,63 37,55 30,50 10,48!', B.red);
  F(m, '-2,51! 12,54 28,54 37,55 30,50 10,48!', B.redD);
  F(m, '7,61 18,65.4 30,62 19,62.6', B.redH);
  ring(m, 19, 67, 2.4, B.chrome);
}
function seat(m) {
  nP(m, '-46,55! -36,55 -26,50 -12,49 1,52! 0,45! -30,44! -44,49!', B.dark);
  F(m, '-44,49! -30,44! 0,45! 0.5,48! -28,47.4!', B.darkD);
  nP(m, '-70,40! -62,49 -48,54 -34,48! -36,44! -50,47 -62,40!', B.red); // chắn bùn sau
  F(m, '-70,40! -62,40! -50,47 -36,44! -35,46! -51,50 -64,43!', B.redD);
  nP(m, '-71,45! -66,49! -63,45! -68,41!', flat('#e2503f'));
}
function fork(m) {
  nline(m, '48,24! 33,74!', 5, B.chromeD);
  nline(m, '46.6,24! 31.8,74!', 2.4, B.chromeH);
  nP(m, '24,42! 34,50 50,51 66,43 73,30! 69,30! 61,41 49,46 36,46 26,38!', B.red); // chắn bùn trước
  F(m, '26,38! 36,46 49,46 61,41 69,30! 71,30! 62,43.4 49,48.4 35,48!', B.redD);
  nline(m, '33,74! 30,81! 16,83!', 3, B.chrome); // tay lái
  nline(m, '24,82.2! 13,83.4!', 5, B.dark);
  nline(m, '29,81! 24,96!', 1.6, B.chromeD);
  ring(m, 23, 99, 5.8, B.chrome); // gương
  ring(m, 22.4, 99.4, 4, B.glass);
  ring(m, 35, 80, 4.4, B.chrome); // đồng hồ
  ring(m, 34.4, 80.6, 2.6, B.dark);
  ring(m, 43, 69, 9, B.chrome); // đèn
  F(m, '45,60.4! 52,64 53,69 52,74 45,77.6!', B.glass);
  F(m, '46,70! 51,72 48,76!', '#ffffff');
}
// [vẽ, tâm x, y, lúc vỡ văng tới x, y, xoay]
const BIKE = [
  [wheel, -42, 24, -34, -6, 0.9], [engine, 0, 30, -4, -26, -0.7], [wheel, 48, 24, 38, -2, -1.1], [seat, -30, 48, -30, 30, 0.8], [fork, 36, 70, 34, 26, -0.8], [tank, 18, 57, 8, 44, 0.6],
];
// Các mảng tròn phủ kín xe (để bọc lửa vàng lúc ghép lại), k như bike
export const bikeDiscs = (k) => BIKE.map(([draw, cx, cy, dx, dy]) => ({ x: cx + dx * k, y: cy + dy * k, r: draw === wheel ? 25 : 15 }));
// k: 0 nguyên, 1 vỡ tung; spin: bánh đã quay bao nhiêu (radian)
function bike(m, k = 0, spin = 0) {
  for (const [draw, cx, cy, dx, dy, r] of BIKE) {
    const [c, s] = [Math.cos(r * k), Math.sin(r * k)];
    const o = draw === wheel ? [0, 0] : [cx, cy]; // bánh vẽ quanh tâm, phần còn lại vẽ theo cả xe
    draw((x, y) => m(cx + dx * k + (x - o[0]) * c - (y - o[1]) * s, cy + dy * k + (x - o[0]) * s + (y - o[1]) * c), -spin);
  }
}
// Lưỡi máu: liềm đỏ sẫm viền hồng, bụng cong về +x, giọt máu kéo phía sau
const BL = { a: flat('#8a1020'), d: '#560812', h: '#e8748c' };
function cutter(m) {
  nP(m, '-9,27! 7,17 14,0 7,-17 -9,-27! 1,-12 4,0 1,12', BL.h);
  nP(m, '-7,24.5! 6,15 11.6,0 6,-15 -7,-24.5! 1.6,-11 4.4,0 1.6,11', BL.a);
  F(m, '-7,-24.5! 6,-15 11.6,0 8,1 2,-13', BL.d);
  F(m, '0,18.6 7,10 9.4,2 6,10', '#f7b4c2');
  for (const [x, y, r] of [[-15, 21, 2.6], [-20, 7, 2], [-11, -4, 1.8], [-18, -17, 2.8], [-27, -8, 1.5]]) nP((u, v) => m(x + u * r, y + v * r), '1.4,0 0.2,0.9 -2.4,0! 0.2,-0.9', BL.a);
}
// Mảnh kính hình trái tim, mũi nhọn bay về +x, dính máu ở mép
function glassHeart(m) {
  const q = (u, v) => m(-v, u);
  heart(q, 0, 0, 13, 1, flat('#5f9fb8'), '#467f9a');
  heart(q, 0, 0.4, 10.8, 1, flat('#bfe7f0'), '#8cc6d8', '#ffffff');
  nline(q, '-7,4! 0,-1! 2,6!', 0.8, '#ffffff');
  nline(q, '0,-1! 1.4,-9!', 0.7, '#5f9fb8');
  F(q, '-3.4,-9.4! 0,-13! 3.4,-9.4! 0,-7.6', BL.a);
}
function pebble(m) {
  nP(m, '-5,2! -1,4.4 4,3! 5.4,-0.6 2,-4! -4,-3!', flat('#9c9a96'));
  F(m, '-5,2! -4,-3! 2,-4! 5.4,-0.6 0,-1.4', '#716e6b');
  F(m, '-3,2.4 0,3.4 2.6,2.4 0,1.8', '#d3d0ca');
}
// Tường bê tông Crazy Diamond ghép từ mặt đất vỡ. Gốc ở giữa chân tường, rộng 56, cao 158
const CO = { a: flat('#a5a29b'), d: '#7f7c77', h: '#c9c5bc', ln: '#5d5a57' };
const CRACKS = ['-8,158! -3,136! -11,120! -2,104!', '28,92! 12,84! 15,68! 2,58!', '-28,60! -14,52! -17,36! -5,24!', '10,158! 14,140! 6,126! 17,108! 9,96!', '-28,112! -13,106! -6,88! -15,74!', '28,34! 16,30! 8,14! 13,0!'];
function wall(m, stage = 0) {
  nP(m, '-29,0! -27,34! -29,66! -26,98! -28,130! -25,157! -9,155! 4,159! 26,156! 28,122! 26,90! 29,58! 27,26! 29,0!', CO.a);
  F(m, '10,157! 26,156! 28,122! 26,90! 29,58! 27,26! 29,0! 13,0! 16,40! 11,78! 15,118!', CO.d);
  F(m, '-25,157! -9,155! 4,159! 26,156! 25,151! 4,153! -9,149! -24,152!', CO.h);
  F(m, '-24,144! -7,142! -10,116! -25,112!', CO.h);
  F(m, '-26,62! -10,66! -6,44! -25,40!', CO.h);
  F(m, '-4,92! 9,96! 10,76! -2,72!', CO.h);
  for (const l of ['-28,108! -9,112! 14,104! 27,110!', '-28,68! -6,70! 12,64! 28,70!', '-28,34! 2,38! 28,32!', '-6,155! -8,112!', '12,104! 10,66!', '-8,68! -4,38!', '6,38! 9,0!']) nline(m, l, 1.3, CO.ln);
  for (let i = 0; i < stage * 2; i++) nline(m, CRACKS[i], 2.6, '#3f3c3b');
}
// Phần tường đè trước người bị nhốt: ngập tới bụng, một mảng quấn qua vai
function wallFront(m, stage = 0) {
  nP(m, '-29,0! -27,34! -29,66! -26,84! -14,79! -3,87! 9,80! 18,88! 27,84! 29,58! 27,26! 29,0!', CO.a);
  F(m, '18,88! 27,84! 29,58! 27,26! 29,0! 13,0! 16,40! 12,81!', CO.d);
  F(m, '-26,84! -14,79! -3,87! 9,80! 18,88! 16,82! 9,75! -3,82! -14,74! -26,78!', CO.h);
  nP(m, '-27,122! -16,126! -8,116! -15,104! -27,102!', CO.a);
  nP(m, '27,124! 15,127! 9,117! 14,106! 27,103!', CO.d);
  for (const l of ['-28,40! -6,46! 12,38! 28,44!', '-7,82! -4,46!', '8,40! 11,0!']) nline(m, l, 1.3, CO.ln);
  for (let i = 0; i < stage; i++) nline(m, CRACKS[[2, 5, 1][i]], 2.6, '#3f3c3b');
}
// Vết ghép lại còn phát sáng
function wallGlow(m) {
  for (const l of ['-28,108! -9,112! 14,104! 27,110!', '-28,68! -6,70! 12,64! 28,70!', '-28,34! 2,38! 28,32!', '-6,155! -8,112!', '12,104! 10,66!', '-8,68! -4,38!', '6,38! 9,0!']) {
    nline(m, l, 5, '#ffd65a');
    nline(m, l, 2.2, '#fffbe0');
  }
}
// Tường tách ra thành các mảnh theo đúng đường nối: [tâm x, tâm y, các góc]
const slab = (pts) => {
  const P = pts.split(' ').map((p) => p.split(',').map(Number));
  const [cx, cy] = [0, 1].map((k) => (Math.min(...P.map((p) => p[k])) + Math.max(...P.map((p) => p[k]))) / 2);
  const str = (kx, dx, dy) => P.map(([x, y]) => `${((x - cx) * kx + dx).toFixed(1)},${((y - cy) * kx + dy).toFixed(1)}!`).join(' ');
  const [a, b, c] = [0, Math.floor(P.length / 3), Math.floor((2 * P.length) / 3)].map((i) => `${((P[i][0] - cx) * 0.95).toFixed(1)},${((P[i][1] - cy) * 0.95).toFixed(1)}!`);
  return { x: cx, y: cy, face: str(1, 0, 0), side: str(1, 3.5, -4.5), top: str(0.6, -2.5, 3), facets: [`${a} ${b} 1,2!`, `${b} ${c} 1,2!`] };
};
export const PIECES = [
  '-28,108 -28,130 -25,157 -7,155 -8,112', '-8,112 -7,155 4,159 26,156 28,122 27,110 14,104',
  '-28,68 -26,98 -28,108 -8,112 12,104 11,64 -6,70', '12,104 27,110 26,90 28,70 11,64',
  '-28,34 -28,68 -6,70 -4,38', '-4,38 -6,70 11,64 28,70 29,58 28,32 5,38',
  '-29,0 -28,34 -4,38 6,38 9,0', '9,0 6,38 28,32 27,26 29,0',
].map(slab);
// Một mảnh tường, gốc ở tâm mảnh. gem 0..1: đang được hồi phục thì ánh lên các mặt pha lê
function piece(m, i = 0, gem = 0) {
  const p = PIECES[i % PIECES.length];
  nP(m, p.side, flat('#5f5c59'));
  nP(m, p.face, CO.a);
  F(m, p.top, CO.h);
  if (gem <= 0) return;
  F(m, p.facets[0], '#e9e2ff', 0.75 * gem);
  F(m, p.facets[1], '#ffffff', 0.6 * gem);
}

export default {
  user: { id: 'josuke', name: 'Josuke Higashikata', draw: josuke, legs: (R) => { leg(R.legB, true); leg(R.legF, false); }, rig: { build: 0.88, chest: 1.08, shoulder: 11.8, headScale: 0.93 } },
  stand: { id: 'cd', name: 'Crazy Diamond', draw: crazyDiamond, rig: { build: 0.96, chest: 1.14, shoulder: 13.4, headScale: 0.9 } },
  items: [
    { id: 'crate', name: 'Thùng gỗ', draw: (m) => crate(m, 0), big: 4.6 },
    { id: 'crateBroken', name: 'Thùng gỗ vỡ', draw: (m) => crate(m, 1), big: 3 },
    { id: 'crateFix', name: 'Thùng gỗ đang ghép lại', draw: crateFix, big: 3.4 },
    { id: 'shard', name: 'Mảnh vỡ bay về', draw: shard, big: 6 },
    { id: 'bullet', name: 'Đạn súng trường', draw: bullet, big: 9 },
    { id: 'bike', name: 'Xe máy', draw: (m, k, spin) => bike(m, k, spin), big: 1.4 },
    { id: 'bikeBroken', name: 'Xe máy bị đập vỡ', draw: (m) => bike(m, 1), big: 1 },
    { id: 'cutter', name: 'Lưỡi máu', draw: cutter, big: 3 },
    { id: 'glassHeart', name: 'Mảnh kính hình trái tim', draw: glassHeart, big: 5 },
    { id: 'pebble', name: 'Viên sỏi', draw: pebble, big: 10 },
    { id: 'wall', name: 'Tường bê tông', draw: (m, stage) => wall(m, stage), big: 1 },
    { id: 'wallFront', name: 'Tường đè trước người bị nhốt', draw: (m, stage) => wallFront(m, stage), big: 1 },
    { id: 'wallGlow', name: 'Vết ghép phát sáng', draw: wallGlow, big: 1 },
    { id: 'piece', name: 'Mảnh tường vỡ', draw: (m, i, gem) => piece(m, i, gem), big: 2.4 },
  ],
};
