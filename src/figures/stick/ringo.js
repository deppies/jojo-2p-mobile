// Ringo Roadagain (Steel Ball Run) + Mandom. Ghi chú đối chiếu: design/ghi-chu/ringo.md
import { S, F, M, L, fold, dot, free, corner, lerp, add, hem, flat, lined, P, ARM, LEG, nline, nP, ring } from './common.js';
import { band } from '../core.js';

const K = {
  wht: flat('#eef1f7'), whtD: flat('#c5cddd'), whtB: flat('#a9b2c6'), line: '#97a1b8', lin: flat('#7d879e'), // áo quần trắng ánh xanh xám
  skin: flat('#e3ad7b'), skinD: '#c98c5c', skinB: flat('#b67c52'), skinH: '#f3c99d',
  hair: flat('#c9c6de'), lock: lined('#cac7df', '#8b87a8'), hairD: '#a09cbc', hairH: '#eceaf6', hairL: '#77738f',
  glv: flat('#6f6c86'), glvD: '#545168', glvB: flat('#4c4a5f'), glvH: '#918eaa',
  belt: flat('#d99a2b'), beltD: '#a96f1b', beltH: '#f0c05c', pink: flat('#ea86a6'), pinkD: '#b9557a',
  lea: flat('#5d3524'), leaH: '#7d4b34', boot: flat('#8d5a37'), bootD: '#693f26', bootB: flat('#5f3a26'), bootH: '#b57e53',
  gold: flat('#f0bd3f'), goldD: flat('#a97a1f'), goldH: '#ffe9a3', tip: flat('#c4733f'), tipD: '#94502a',
  stl: flat('#555b6b'), stlD: flat('#383c49'), stlH: '#939bb0', stlM: flat('#6f7688'), wood: flat('#8a5232'), woodD: '#63371f', woodH: '#b1764c',
  face: '#f4f5f2', red: '#c8323c',
};

// Đồng hồ trên cổ tay phải. Khung tay: dọc 1px = 3.5 đơn vị
function watchOn(B) {
  P(B, '-7.5,57! 7.5,57! 7.5,71! -7.5,71!', K.goldD);
  for (const x of [-7.3, -5, 5, 7.3]) L(B, `${x},58.5! ${x},69.5!`, 1.5, K.gold);
  dot(B(5.6, 64), 1.5, K.goldD);
  dot(B(0, 64), 5, K.goldD);
  dot(B(0, 64), 4.4, K.gold);
  dot(B(0, 64), 3.2, K.face);
  for (const [x, y] of [[0, 55.8], [2.35, 64], [0, 72.2], [-2.35, 64]]) dot(B(x, y), 0.42, K.red);
  L(B, '-0.5,65.4! 1.6,58!', 0.6, K.stlD);
}
function arm({ U, L: B }, far) {
  const s = far ? K.skinB : K.skin;
  P(B, ARM, s);
  P(U, ARM, s);
  if (!far) {
    F(U, '-7.6,20! -3,20! -2,60 -3,104 -7,104!', K.skinD);
    F(B, '-7.6,0 -2,-8 -3,30 -2.4,80! -7.2,80!', K.skinD);
    F(U, '4,38 6.4,50 5.6,78 4.2,60', K.skinH);
    fold(U, '6.6,88 1,97 -4,93', 0.6, K.skinD); // khuỷu
  }
  // găng: miệng găng loe, nhăn dồn; đầu ống hở mảng da chỗ ngón cái và ngón trỏ
  P(B, '-7,84! 7,84! 7,100 5,118 0,126 -5,118 -7,100', far ? K.glvB : K.glv);
  P(B, '7.1,103! 2.4,106! 1.4,124.6! 5,118', s);
  if (!far) {
    F(B, '-7,88! -2.6,88! -3,122 -5,118 -7,100', K.glvD);
    for (const y of [109, 115.6]) fold(B, `-4.6,${y} -1,${y + 2.4} 2,${y}`, 0.4, K.glvD);
  }
  P(B, '-9.4,75! -4,78 1,74.6 9.2,77.6! 8.8,86 7.4,95 0,98 -7.4,95 -8.8,86', far ? K.glvB : K.glv);
  if (!far) {
    F(B, '-9.4,75! -5,77.4 -4.6,86 -3.4,97 -7.4,95 -8.8,86', K.glvD);
    L(B, '-9,76! -4,79.4 1,76 9,79!', 0.7, K.glvH);
    fold(B, '8.4,84 2,90 -4,85', 0.6, K.glvD);
    fold(B, '7,92 2,95 -2,92', 0.5, K.glvD);
    watchOn(B);
  }
  // tay áo rất ngắn, phồng, có nẹp gân và viền gấu
  P(U, '-10.6,20! -12.4,2 -9.4,-20 0,-31 9,-22 12,0 11,18! 0,27', far ? K.whtB : K.wht);
  if (!far) {
    F(U, '-10.6,20! -12.4,2 -9.4,-20 -3,-29 -6,-6 -5,24', K.whtD);
    for (const q of ['-5.6,-21 -6.4,0 -5.4,17', '-0.4,-25 -0.4,0 0,18', '4.8,-22 6,-2 5.6,16']) L(U, q, 0.8, K.line);
  }
  P(U, '-11,15! 0,22 11.4,13! 11.4,22! 0,32 -11,25!', far ? K.lin : K.whtD);
  if (!far) {
    L(U, '-11,15.4! 0,22.4 11.4,13.4!', 0.8, K.line);
    L(U, '-10.8,24! 0,31 11.2,21!', 0.8, K.lin);
  }
}

function leg({ U, L: B, F: Ft }, far) {
  const c = far ? K.whtB : K.wht;
  // bốt cao bồi: mũi nhọn, gót thấp
  P(Ft, '-5.6,-12! 5,-12! 6,-3 11,0 17,3.4 23,6.6! 22,8.2! 3,8.2! 1.4,6.4! -1.6,6.4! -2.2,10! -7.2,10! -7,0', far ? K.bootB : K.boot);
  if (!far) {
    F(Ft, '-7,3! 4,4.6 14,5.6 23,6.6! 22,8.2! 3,8.2! 1.4,6.4! -1.6,6.4! -2.2,10! -7.2,10!', K.bootD);
    L(Ft, '10.6,0 8.6,3 9.4,6.4', 0.8, K.bootD);
    L(Ft, '12.2,0.8 10.4,3.6 11.2,6.6', 0.5, K.bootD);
    fold(Ft, '13,2 17,4 21,6', 0.6, K.bootH);
  }
  // ống quần loe nhẹ, gấu tua rua
  P(B, '-9.4,0 -7,-19 0,-27 7,-19 9.4,0 8.4,36 9,66 11,95! 9.4,102! 8,97! 6,104! 4.4,98! 2.4,105! 0.6,99! -1.6,105! -3.4,98.6! -5.6,104! -7,97.6! -9.4,102! -11,95! -9.2,66 -8.8,36', c);
  P(U, LEG, c);
  if (!far) {
    F(U, '-10,0 -7,-19 -2,-25 -4,20 -2,60 -3,104 -9,104!', K.whtD);
    F(B, '-9.4,0 -3,-4 -3.4,40 -4.6,96! -11,95! -9.2,66 -8.8,36', K.whtD);
    F(U, '9.4,86! 2,97 -4,92! 2,103 9.2,97!', K.whtD);
    F(B, '8.8,10! 1,18 -5,13! 2,23 8.4,18!', K.whtD);
    F(U, '9.6,10! 4,24 -2,28! 5,30 9.8,20!', K.whtD);
    F(B, '8.8,62! 4,74 5,92! 6.4,78', K.whtD);
    fold(B, '2.4,58 1.2,74 2,90', 0.6, K.line);
  } else {
    fold(U, '9,88 2,98 -5,93', 0.8, K.lin);
    fold(B, '8,30 2,40 -4,34', 0.8, K.lin);
  }
  L(B, '-10.6,87! 0,91 10.4,87!', 0.6, far ? K.lin : K.line);
  for (const x of [-8.2, -4.2, -0.1, 4, 8]) { // hàng đinh tán vòng ngang trên gấu
    const y = 93 - 0.04 * x * x;
    dot(B(x, y), 1.45, K.goldD);
    if (!far) dot(B(x - 0.2, y - 0.6), 1, K.gold);
  }
}

// Bao súng buộc vào đùi phải, đi theo đùi. Khung đùi: dọc 1px = 2.8 đơn vị
function holster({ U }, out) {
  const m = (x, y) => U(-5 + x, 4 + y * 2.7);
  P(U, '-10.2,58! 0,62 9.8,57! 9.8,62! 0,67 -10.2,63!', K.belt); // dây buộc quanh đùi
  L(U, '-10,63! 0,67 9.8,62!', 0.6, K.beltD);
  P(m, '-5.4,-5! 4.6,-5! 5.6,4 4.6,18 3.4,25 -2,26 -5.4,20 -6.2,6', K.lea);
  if (!out) {
    P(m, '-4.4,-6! -6.4,-11 -5.6,-15.4 -2.2,-16.4 0.2,-13.4 1,-8 2.4,-4! -3.6,-2!', K.wood);
    F(m, '-4.4,-6! -6.4,-11 -5.6,-15.4 -4.4,-11 -2.6,-4!', K.woodD);
    fold(m, '-3.4,-14.4 -1.4,-11 -0.6,-7', 0.6, K.woodH);
    P(m, '-3.6,-5! 3,-6.6! 4.6,-3! 4,3! -3,3!', K.stl);
    dot(m(1, -1), 2.2, K.stlH);
    dot(m(1.2, -0.6), 1.3, K.stlD);
    P(m, '2.2,-6! 4.4,-9.4! 5.6,-8.6! 4.4,-4.4!', K.stl); // búa
  }
  P(m, '-4.6,1.4! 0,3.6 4.8,0.4! 4.6,10 3.6,19 2.2,22.6 -1.4,23 -3.8,18 -5,9', K.belt);
  F(m, '-4.6,1.4! -2.4,2.6 -2.6,10 -1.4,23 -3.8,18 -5,9', K.beltD);
  F(m, '2.4,4 3.6,3.6 3.4,11 2.4,17 2.2,10', K.beltH);
  L(m, '-4.6,1.8! 0,4 4.8,0.8!', 1, K.beltD);
  for (let i = 0; i < 6; i++) L((x, y) => m(x - i * 0.16, y + i * 3), '5.1,3.4! 5,5!', 0.6, K.beltH); // đường chỉ khâu
  P(m, '-5,9! 4.8,8! 4.6,11! -4.8,12!', K.belt); // quai giữ
  L(m, '-4.9,12! 4.6,11!', 0.6, K.beltD);
  dot(m(3.2, 9.6), 0.8, K.gold);
}

function head(H) {
  P(H, '0,15.4 10,11.6 14.6,2 13.8,-7 8,-14.8 0,-16 -8.6,-13 -14,-5 -14.6,3 -10,11.6', K.skin);
  F(H, '-12,-6 -6,-7 0,-12 8,-14.8 0,-16 -8.6,-13', K.skinD); // bóng hàm
  // gáy và tóc mai ngắn
  P(H, '-3,9! -3.4,2! -5.4,3.6! -7.6,-1! -7.6,-8! -10,-9! -11,-12! -14.4,-8.6 -16.4,-2 -16.4,7 -11,15! 0,14!', K.hair);
  F(H, '-9,-8! -11,-12! -14.4,-8.6 -16.4,-2 -16.4,7 -12.6,13! -11.6,2', K.hairD);
  for (const s of ['-12,9 -13.4,2 -12.8,-5', '-9.4,9 -10.6,3 -10,-4', '-6,10 -7.4,6 -6.8,2']) fold(H, s, 0.4, K.hairL);
  P(H, '-9.6,1.4 -6.4,2.8 -4.6,0 -5.6,-5 -8,-5.6', K.skin); // tai
  fold(H, '-8,0.6 -6,-0.6 -7,-3.6', 0.4, K.skinD);
  // mái vuốt chéo ra trước, ôm sát đầu: lớp dưới sẫm, lớp trên sáng, ngọn mái nhọn rủ qua trán
  M(H, ['-14,8! -12,14 -3,17 8,16 14,12 15.6,8.6! 8,8.6 1,8 -4,8! -4.4,3 -5.4,-1.6! -7.4,3 -10,9!', ['-4,12 3,9.4 8.6,4.6', 3.4], ['2,12 10,9.8 15,3.4', 3.4], ['8,12.4 14,10.6 18,4.8', 3]], K.hairD, 0.25);
  M(H, [
    '-16,5! -16.2,10.6 -12,15.6 -5,18.4 4,19 11,17 16,12.8 18.8,8 19,3.6! 16.4,7.4 12,9.6 6,10 0,9.4 -6,9! -10,9.6 -13,8!',
    ['-4,13 5,11 11,6.4', 2.4], ['3,14 11,11.8 16,5.4', 2.4],
    ['-8,15 -12.4,18 -17,17.6', 2.1], ['-2,17 -5,20.6 -9.4,21.6', 2.1], ['5,17.6 6,20.8 3,23.4', 2], ['10,16.4 16,17 20.4,14', 2.4], ['13,13 17.6,12 20.8,7.6', 2.4],
  ], K.hair, 0.25);
  F(H, '-16,5! -16.2,10.6 -12,15.6 -7.6,17.4 -11.4,12.6 -12,8.4!', K.hairD);
  for (const s of ['-12.4,10.6 -5,15 5,16 14,11.4', '-10.6,10.2 -2,13 8,12.8 15.6,6.8', '-10,14.4 -12.4,16 -14.8,16.2', '-4,17 -6,19 -8.2,20']) fold(H, s, 0.38, K.hairL);
  fold(H, '-7,15.8 0,17.6 9,16', 0.65, K.hairH);
  // ria mảnh rủ dọc hai bên miệng, râu đầu lâu nhỏ dưới môi, vệt râu mảnh viền cằm
  for (const [w, c] of [[1.25, K.hairL], [0.85, K.hair]]) {
    L(H, '10.2,-4.6 7.8,-5.2 6.3,-6.8 5.8,-9.4 5.7,-12', w, c);
    L(H, '10.8,-4.6 12.6,-5.4 13.2,-7.2', w, c);
  }
  fold(H, '1.4,-14.2 4,-15.6 7,-15.4', 0.5, K.hair);
  S(H, '8,-9.4 9.6,-8.2 11.2,-9.4 11.2,-10.9! 10.7,-11.3! 10.5,-12.8! 8.6,-12.8! 8.5,-11.3! 8,-10.9!', K.lock, 0.35);
  dot(H(8.9, -10), 0.5, K.stlD);
  dot(H(10.4, -10), 0.5, K.stlD);
  L(H, '9.6,-11.8! 9.6,-12.8!', 0.35, K.stlD);
}

// around(fn): bọc quanh lúc vẽ chân (trận đấu phủ xanh chân bị Lock Punch)
function ringo(R, around = (fn) => fn()) {
  const { T, H } = R;
  const dn = { x: 0, y: 1 };
  // vạt da sẫm treo sau hông trái (phía xa), hai góc nhọn
  const h = hem(R, 0.66, 11, 13);
  free([corner(T(-10, 4)), corner(T(12, 4)), corner(h.f), corner(add(lerp(h.f, h.b, 0.45), dn, -5)), corner(h.b)], K.lea, 0);
  free([corner(T(9, 4)), corner(T(12, 4)), corner(h.f), corner(lerp(h.f, T(8, 0), 0.4))], K.leaH, 0);
  arm(R.armB, true);
  around(() => leg(R.legB, true));
  P(T, '-9,50! -12,62 -15,73! -4,70 8,69 17,73! 13,60 11,50!', K.whtB); // lót cổ áo sau gáy
  // thân trần
  P(T, '-11,8! 11.4,8! 11,-5 5,-10 -5,-10 -11,-4', K.whtD);
  P(T, '-11,52 -6,57 8,57 14,51 14,36 12,24 10.6,12 10.6,2! -10,2! -10,14 -12,30', K.skin);
  F(T, '13.6,39 9.4,34.6 5,36.6 0,33.6 3,38.4 6,38 9.4,36.6', K.skinD);
  fold(T, '5.6,52 5,44 5.2,37', 0.5, K.skinD);
  fold(T, '5,34 4.8,22 5,8', 0.4, K.skinD);
  for (const y of [28, 21.4, 15]) fold(T, `0,${y} 5,${y - 1.4} 9,${y + 0.4}`, 0.5, K.skinD);
  F(T, '-6,57 -4,57 0.6,44 1.4,28 4,10! -2,10! -4,40', K.skinD); // bóng mép áo
  around(() => leg(R.legF, false));
  // vạt áo phía xa
  P(T, '9,58! 15,52 16,43 13.6,27 12.6,5! 4.6,5! 8,24 11.2,42', K.whtD);
  L(T, '9.4,56 11.4,43 8.2,24 4.8,6!', 1.5, K.wht);
  fold(T, '14.6,38 12,33 11,30', 0.6, K.line);
  // vạt áo phía gần
  P(T, '-3,58! -12,54 -14.8,44 -13,29 -11.8,16 -12.2,5! 4.8,5! 2.2,22 0.8,42 -3,57!', K.wht);
  F(T, '-3,58! -12,54 -14.8,44 -13,29 -11.8,16 -12.2,5! -7,5! -7.4,18 -9,32 -9.6,44 -6,55', K.whtD);
  F(T, '1.4,34 -3,29 -9,32.6 -4,26.4 1.8,28.6!', K.whtD); // bóng dưới ngực
  F(T, '2.4,18! -3,13.6 -8,15 -3,10.4 3.2,13!', K.whtD);
  F(T, '2,9.6! -4,7 -9,8! -4,5! 1,5!', K.whtD);
  fold(T, '-1,25 -5,20 -8,20', 0.6, K.line);
  fold(T, '-1,46 -3,40 -8,39', 0.5, K.line);
  L(T, '-2.6,56 0.9,42 2.3,22 4.8,5.4!', 0.8, K.line);
  L(T, '-4.4,55 -1,42 0.4,22 2.6,7', 0.5, K.line); // đường may nẹp
  // thắt lưng xéo, hàng đạn, khoá tròn hồng
  P(T, '-12.8,7.6 -3,3.4 4,1.6 12.8,8.4! 13,2.4! 5,-4.4 -3,-2.6 -12.6,1.4', K.belt);
  F(T, '-12.7,3.6 -3,-0.4 5,-2.2 13,4.2! 13,2.4! 5,-4.4 -3,-2.6 -12.6,1.4', K.beltD);
  L(T, '-12.6,6.8 -3,2.6 2,1.4', 0.5, K.beltH);
  for (const x of [-4.6, -2]) dot(T(x, 0.9 - x * 0.12), 0.65, K.lea);
  for (const x of [9, 10.7, 12.4]) {
    const y = 2.2 + (x - 9) * 0.75;
    L(T, `${x},${y + 3.6}! ${x},${y - 2.6}!`, 1.35, K.gold);
    L(T, `${x},${y + 4.6}! ${x},${y + 3}!`, 1.1, K.tip);
  }
  L(T, '8,2.4! 13,6.4!', 0.9, K.beltD);
  L(T, '4.6,5.2 8.2,3.8 9.4,-0.8 8,-5.2 4.4,-6.6 0.8,-5 -0.2,-0.8 1.2,3.8 4.6,5.2 8.2,3.8', 1.7, K.pink);
  L(T, '0.2,-4 1.6,-5.8 4.4,-7 7.2,-6', 0.7, K.pinkD);
  L(T, '0,-0.8! 4.6,-0.4!', 1.1, K.pink);
  holster(R.legF, R.pose.gunOut);
  // cổ
  P(T, '-5.4,52! 6,52! 5.6,66! -5.4,66!', K.skinB);
  F(T, '0,52! 6,52! 5.6,60! 2,58', K.skinD);
  // cổ áo xa: dựng cao, góc nhọn bẻ ra trước
  P(T, '8.6,52! 10.4,61 14.4,68.6 23.4,72! 18.4,61 15,50!', K.wht);
  F(T, '14.4,68.6! 23.4,72! 18.4,61 15,50! 12.6,50.8! 15.4,61 18,68.6', K.whtD);
  head(H);
  // cổ áo gần
  P(T, '-1,52! -4,60 -7,69.6! -15,70.4 -24.4,74.4! -18.4,62 -13.6,51!', K.wht);
  F(T, '-24.4,74.4! -18.4,62 -13.6,51! -9,51 -12.4,60 -16,70.7', K.whtD);
  L(T, '-1,52 -4,60 -7,69.6! -15,70.4 -24,74.1!', 0.9, K.line);
  fold(T, '-7,66 -8,59 -6,53', 0.6, K.line);
  arm(R.armF, false);
}

// ---------- Mandom ----------
const N = {
  head: flat('#a8386f'), headD: '#7f2454', headH: '#c9628f', net: '#e08bb0', netD: '#64183f',
  pl: flat('#c77b80'), plD: flat('#935058'), plH: '#e5a8a5', plL: '#6d3540',
  ten: flat('#cc6289'), tenD: flat('#82305a'), tenH: '#efa2bb', bead: flat('#e6ae42'), beadD: flat('#7a4a18'), beadH: '#ffe9a3', blk: '#2a1420',
};
// lưới ô thoi ôm quanh đầu bầu dục: nút xếp so le theo vĩ độ, kinh độ
const NET = (() => {
  const at = (r, k) => {
    const a = ((r * 25 - 62) * Math.PI) / 180;
    const b = ((k * 22) * Math.PI) / 180;
    return [Math.sin(b) * Math.cos(a), Math.sin(a)];
  };
  const nodes = [];
  const lines = [];
  for (let r = 0; r < 6; r++) {
    for (let k = -4; k <= 4; k++) {
      if ((r + k) % 2) continue;
      if (Math.abs(k) < 4) nodes.push(at(r, k));
      for (const j of [-1, 1]) if (r < 5 && Math.abs(k + j) < 5) lines.push(`${at(r, k).map((v) => v.toFixed(3)).join()}! ${at(r + 1, k + j).map((v) => v.toFixed(3)).join()}!`);
    }
  }
  return { nodes, lines };
})();
// ống xúc tu theo các điểm của thân, đầu có kẹp vàng nhiều ngạnh cắm vào người
function tendril(T, pts, a) {
  const q = pts.map(([x, y]) => T(x, y));
  band(q, () => 2.1, N.tenD, 0);
  band(q, () => 1.6, N.ten, 0);
  band(pts.map(([x, y]) => T(x - 0.3, y + 0.8)), () => 0.35, N.tenH, 0);
  const [x, y] = pts[pts.length - 1];
  const c = Math.cos(a);
  const s = Math.sin(a);
  const m = (u, v) => T(x + u * c - v * s, y + u * s + v * c);
  P(m, '-2,2.4! 0.6,2.9! 3.8,4! 2,1.4! 4.4,0! 2,-1.4! 3.8,-4! 0.6,-2.9! -2,-2.4!', N.beadD);
  P(m, '-1.6,1.9! 0.6,2.2! 2.6,2.9! 1.2,0.9! 3.2,0! 1.2,-0.9! 2.6,-2.9! 0.6,-2.2! -1.6,-1.9!', N.bead);
  L(m, '-0.6,1.8! -0.6,-1.8!', 0.6, N.beadH);
}
// một tấm giáp: ô vuông lồng nhau như mắt dây đồng hồ
function plate(T, x, y, w, h, a) {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const m = (u, v) => T(x + u * w * c - v * h * s, y + u * w * s + v * h * c);
  P(m, '-1,0.7! -0.7,1! 0.7,1! 1,0.7! 1,-0.7! 0.7,-1! -0.7,-1! -1,-0.7!', N.plD);
  P(m, '-0.86,0.66! -0.6,0.9! 0.7,0.9! 0.9,0.66! 0.9,-0.5! 0.64,-0.76! -0.6,-0.76! -0.86,-0.5!', N.pl);
  F(m, '-0.5,0.56! 0.5,0.56! 0.5,-0.5! -0.5,-0.5!', N.plL);
  F(m, '-0.4,0.42! 0.42,0.42! 0.42,-0.4! -0.4,-0.4!', N.plH);
  F(m, '-0.2,0.2! 0.42,0.2! 0.42,-0.4! -0.2,-0.4!', N.pl);
}
function mandom({ T }) {
  // nẹp vai ghép tấm ôm vai, dưới đầu
  P(T, '-27,36! -27.6,46 -23,55 -13,59.4 -3,59! -1.6,54.4! -7,51 -11,46 -12.6,38! -18,33!', N.plD);
  plate(T, -20.6, 39.6, 6, 5.2, -0.16);
  plate(T, -17.4, 48, 7, 5.4, 0.2);
  plate(T, -7.4, 55, 5.4, 3.8, 0);
  L(T, '-25,34.6! -14.6,32.4!', 1.4, N.pl);
  P(T, '-28.4,43! -30.6,43.6! -30.4,46.6! -28,46!', N.pl);
  P(T, '-3.6,58! -3.2,61.6! -1,61.6! -0.8,57!', N.pl); // chốt trụ
  F(T, '-3.6,58! -3.2,61.6! -2.4,61.6! -2.6,57.6!', N.plD);
  tendril(T, [[-10, 52], [-4, 47], [0, 42], [7, 42]], -0.1);
  tendril(T, [[-19, 38], [-20, 28], [-12, 21], [-3, 22]], 0.1);
  // đầu
  const c = Math.cos(0.2);
  const s = Math.sin(0.2);
  const Q = (x, y) => T(-22 + (x * c - y * s), 66 + (x * s + y * c));
  P(Q, '0,16 7.4,13 11.4,5 11,-5 6.6,-13 0,-15.6 -6.6,-13 -11,-5 -11.4,5 -7.4,13', N.head);
  F(Q, '0,16 -7.4,13 -11.4,5 -11,-5 -6.6,-13 0,-15.6 4,-14.6 -3,-9 -5.4,0 -4,10', N.headD);
  F(Q, '3,12.6 7,9 8.6,3 6,5 3.6,9', N.headH);
  const E = (x, y) => Q(x * 11.3, y * 15.6);
  for (const l of NET.lines) L(E, l, 1.1, N.netD);
  for (const l of NET.lines) L(E, l, 0.5, N.net);
  for (const [x, y] of NET.nodes) {
    dot(E(x, y), 1.6, N.beadD);
    dot(E(x, y), 1.25, N.bead);
    dot(E(x, y), 0.55, N.blk);
  }
}

// ---------- Đồ vật ----------
// Colt 1874, nòng hướng phải. Cùng cỡ và gốc toạ độ với khẩu trong props.js
function colt(m) {
  nP(m, '-3.4,2.6! -0.8,2! 0.2,-1 -0.6,-4.6 -2,-8! -5.4,-8.6 -6.8,-7! -5.6,-4 -4.8,-0.6', K.wood);
  F(m, '-3.4,2.6! -4.8,-0.6 -5.6,-4 -6.8,-7! -5.6,-7.4 -4,-3.6 -2.8,0.4', K.woodD);
  nline(m, '-1.6,0.6 -1.6,-2.6 -2.8,-6.6', 0.45, K.woodH);
  ring(m, -2.8, -2.6, 0.42, K.goldD);
  nline(m, '-0.2,-0.6 0.6,-3.4 3,-4 5,-2.6 5.2,-0.4', 0.8, K.stl); // vòng cò
  nline(m, '2,-0.6 2.8,-1.8 2.4,-3', 0.6, K.stlH);
  nP(m, '-3.8,3.6 -2.4,5! 8.6,5! 9.4,4! 9.2,-0.4! 0.6,-0.9! -2.6,0.8!', K.stl); // khung
  F(m, '9.3,0.8! 9.2,-0.4! 0.6,-0.9! -2.6,0.8! -3.2,2 0,0.6', K.stlD);
  nP(m, '8.8,4.7! 22.6,4.5! 22.6,2! 8.8,1.8!', K.stl); // nòng
  F(m, '8.8,2.6! 22.6,2.7! 22.6,2! 8.8,1.8!', K.stlD);
  nline(m, '9.2,4.2! 22,4!', 0.4, K.stlH);
  nP(m, '9,1.7! 19.6,1.9! 19.6,0.7! 9,0.5!', K.stlM); // ống đẩy vỏ đạn
  nline(m, '9.2,1.3! 19.2,1.5!', 0.25, K.stlH);
  ring(m, 19.8, 1.2, 0.75, K.stl);
  nP(m, '21.6,4.9! 22.8,4.9! 22.8,1.6! 21.6,1.7!', K.stlD); // miệng nòng
  nP(m, '19.4,4.5! 20.2,6.2 21.4,6.2! 21.4,4.5!', K.stl); // đầu ruồi cong
  nP(m, '1,4.5 1.8,5.3 7.2,5.3 8,4.4 8,0.2 7.2,-0.6 1.8,-0.6 1,0.2', K.stlM); // ổ quay
  F(m, '1,1.2! 8,1.2! 8,0.2 7.2,-0.6 1.8,-0.6 1,0.2', K.stlD);
  nline(m, '1.6,4.8! 7.4,4.8!', 0.35, K.stlH);
  for (const y of [3.7, 2, 0.3]) nP(m, `3.4,${y + 0.45} 7.8,${y + 0.45}! 7.8,${y - 0.45}! 3.4,${y - 0.45} 2.8,${y}`, K.stlD); // rãnh
  nP(m, '-3.6,3.6! -4.8,6! -6,6.9! -5.2,7.5! -3.6,6.6 -1.8,4.8!', K.stl); // búa
  nline(m, '-5.4,7! -3.8,5.8', 0.35, K.stlH);
  ring(m, -1, 2, 0.45, K.stlH);
}
// Đồng hồ vàng. t: góc kim giây (số 60 ở trên); núm khía bên phải
const ROUND = Array.from({ length: 48 }, (_, i) => `${Math.sin((i * Math.PI) / 24).toFixed(3)},${Math.cos((i * Math.PI) / 24).toFixed(3)}!`).join(' ');
const DIGIT = { 0: '-1,1! 1,1! 1,-1! -1,-1! -1,0.85!', 1: '0,1! 0,-1!', 3: '-1,1! 1,1! 1,-1! -1,-1!', 4: '-1,1! -1,0! 1,0! 1,1! 1,-1!', 5: '1,1! -1,1! -1,0! 1,0! 1,-1! -1,-1!', 6: '1,1! -1,1! -1,-1! 1,-1! 1,0! -1,0!' };
// strap: false thì chỉ vẽ mặt đồng hồ (cảnh tua thời gian)
function wristWatch(m, t = 0.7, strap = true) {
  for (const g of strap ? [1, -1] : []) {
    const q = (x, y) => m(x, y * g);
    nP(q, '-2.2,3! 2.2,3! 2,6! 1.6,10.4! -1.6,10.4! -2,6!', K.goldD);
    for (let i = 0; i < 4; i++) {
      const z = (x, y) => q(x * (1 - i * 0.065), y + 4.1 + i * 1.6);
      nP(z, '-2,0.6! -0.92,0.6! -0.92,-0.6! -2,-0.6!', K.gold);
      nP(z, '0.92,0.6! 2,0.6! 2,-0.6! 0.92,-0.6!', K.gold);
      nP(z, '-0.76,0.95! 0.76,0.95! 0.76,-0.25! -0.76,-0.25!', K.gold);
      nline(z, '-1.7,0.3! -1.1,0.3!', 0.18, K.goldH);
      nline(z, '-0.5,0.65! 0.3,0.65!', 0.18, K.goldH);
    }
  }
  nP(m, '3.6,0.5! 4.3,0.5! 4.3,1! 5.4,1! 5.4,-1! 4.3,-1! 4.3,-0.5! 3.6,-0.5!', K.gold);
  for (const y of [-0.6, -0.2, 0.2, 0.6]) nline(m, `4.4,${y}! 5.4,${y}!`, 0.16, K.goldD);
  const disc = strap ? ring : (q, x, y, r, c) => F((u, v) => q(x + u * r, y + v * r), ROUND, c); // vẽ to thì phải tròn hẳn
  disc(m, 0, 0, 4, K.goldD);
  disc(m, -0.08, 0.08, 3.8, K.gold);
  nline(m, '-3.2,1.4 -2.4,2.5 -1.2,3.3', 0.3, K.goldH);
  disc(m, 0, 0, 3.1, K.goldD);
  disc(m, 0, 0, 2.95, K.face);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const q = (x, y) => m(Math.sin(a) * (2.55 + y) + Math.cos(a) * x, Math.cos(a) * (2.55 + y) - Math.sin(a) * x);
    F(q, i ? '-0.17,0.17! 0.17,0.17! 0.17,-0.17! -0.17,-0.17!' : '-0.3,0.22! 0.3,0.22! 0,-0.26!', K.goldD);
  }
  for (const [n, x, y] of [['60', 0, 1.65], ['15', 1.6, 0], ['30', 0, -1.65], ['45', -1.6, 0]]) {
    [...n].forEach((d, i) => {
      const q = (u, v) => m(x + (i ? 0.3 : -0.3) + u * 0.19, y + v * 0.34);
      nline(q, DIGIT[d], 0.62, K.red);
      if (d === '3') nline(q, '-0.4,0! 1,0!', 0.62, K.red);
    });
  }
  const hand = (a, r, b, w) => nline((x, y) => m(Math.sin(a) * x - Math.cos(a) * y, Math.cos(a) * x + Math.sin(a) * y), `${-b},0! ${r},0!`, w, K.stlD);
  hand(t / 60 + 5.2, 1.2, 0, 0.34);
  hand(t, 2.5, 0.8, 0.22);
  ring(m, 0, 0, 0.36, K.goldD);
  ring(m, 0, 0, 0.18, K.gold);
}
// Đầu đạn đang bay
function bullet(m) {
  nP(m, '-5,2.1! 1,2.1 4.4,1.3 6.4,0 4.4,-1.3 1,-2.1 -5,-2.1!', K.tip);
  F(m, '-5,-0.4! 6.4,0! 4.4,-1.3 1,-2.1 -5,-2.1!', K.tipD);
  nline(m, '-3.6,1.3! 1,1.3 3.8,0.7', 0.5, '#f2b98a');
  for (const x of [-4, -2.6]) nline(m, `${x},2.1! ${x},-2.1!`, 0.4, '#7c4020');
}
// Viên đạn còn nguyên vỏ đồng
function cartridge(m) {
  nP(m, '2,1.7! 5,1.5 7.6,0.8 8.6,0 7.6,-0.8 5,-1.5 2,-1.7!', K.tip);
  F(m, '2,-0.4! 8.6,0! 7.6,-0.8 5,-1.5 2,-1.7!', K.tipD);
  nP(m, '-7,2! 2.6,2! 3,1.7! 3,-1.7! 2.6,-2! -7,-2!', K.gold);
  F(m, '-7,-0.5! 3,-0.5! 3,-1.7! 2.6,-2! -7,-2!', K.goldD);
  nline(m, '-6.4,1.2! 2.2,1.2!', 0.5, K.goldH);
  nP(m, '-8,2.5! -7,2.5! -7,-2.5! -8,-2.5!', K.goldD);
}
// Thắt lưng đạn trải ngang, kèm bao súng và khẩu Colt
function gunBelt(o) {
  const m = (x, y) => o(x + 3, y + 6);
  nP(m, '-26,4! -18,2.6 0,1 18,2.6 26,4! 27.6,1.6! 26,-1! 18,-2.4 0,-4 -18,-2.4 -26,-1!', K.belt);
  F(m, '-26,0.6! -18,-0.8 0,-2.4 18,-0.8 27,0.6! 26,-1! 18,-2.4 0,-4 -18,-2.4 -26,-1!', K.beltD);
  nline(m, '-25,3.2! -18,1.9 0,0.3 18,1.9 25,3.2!', 0.3, K.beltH);
  for (const x of [17, 19.4, 21.8, 24.2]) ring(m, x, 0.4 + (x - 17) * 0.14, 0.45, K.lea);
  for (let i = 0; i < 9; i++) { // hàng đạn
    const x = -2 + i * 1.9;
    const y = -1.5 + x * x * 0.005;
    const q = (u, v) => m(x + u, y + v);
    nline(q, '0,3.4! 0,-2.4!', 1.25, K.goldD);
    nline(q, '-0.15,3.4! -0.15,-2!', 0.8, K.gold);
    nline(q, '0,4.6! 0,3.2!', 1, K.tip);
  }
  nline(m, '-3,-0.4 6,-0.6 14.4,0.6', 1.1, K.belt);
  // khoá hồng
  nline(m, '-26,5.6 -22.6,4.4 -21.8,1.4 -23,-1.8 -26,-2.8 -29,-1.6 -30.2,1.4 -29,4.4 -26,5.6 -22.6,4.4', 1.7, K.pink);
  nline(m, '-29.4,-0.8 -28,-2.4 -26,-2.9 -23.6,-2.2', 0.5, K.pinkD);
  nline(m, '-30,1.4! -24.6,1.6!', 0.9, K.pink);
  // bao súng, báng và ổ quay thò lên
  const h = (x, y) => m(-12 + x, -2 - y);
  nP(h, '-5.6,-5! 5,-5! 6,4 5,17 3.6,25 -2,26 -5.6,20 -6.6,6', K.lea);
  nP(h, '-4,-4! -6.4,-9.6 -5.8,-13.4 -2.2,-14.4 0.4,-11.8 1,-7 2.4,-3! -3,0!', K.wood);
  F(h, '-4,-4! -6.4,-9.6 -5.8,-14 -4.4,-10 -2.4,-2!', K.woodD);
  nline(h, '-3.2,-13.2 -1,-10 -0.2,-6', 0.6, K.woodH);
  nP(h, '-3.6,-4! 3.2,-5.4! 4.8,-2! 4.2,5! -3,5!', K.stl);
  nP(h, '-2,0.4! -1.4,-1.8! 3.4,-2! 4,0.2! 4,4! -2,4!', K.stlM);
  for (const x of [-0.8, 1, 2.8]) nline(h, `${x},-0.6! ${x},3!`, 0.7, K.stlD);
  nP(h, '2.4,-5! 4.6,-8.4! 5.8,-7.6! 4.6,-3.4!', K.stl);
  nP(h, '-5,2.4! 0,4.6 5.2,1.4! 5,11 3.8,20 2.2,23.6 -1.4,24 -4,19 -5.4,10', K.belt);
  F(h, '-5,2.4! -2.8,3.6 -3,11 -1.4,24 -4,19 -5.4,10', K.beltD);
  nline(h, '3.8,5 3.6,12 2.4,20', 0.5, K.beltH);
  nline(h, '-5,2.8! 0,5 5.2,1.8!', 0.8, K.beltD);
  nP(h, '-5.4,9.6! 5.2,8.6! 5,12! -5.2,13!', K.belt);
  nline(h, '-5.2,13! 5,12!', 0.5, K.beltD);
  ring(h, 3.4, 10.6, 0.8, K.gold);
  for (let y = -3; y < 16; y += 2.4) nline(h, `5.5,${y.toFixed(1)}! 5.4,${(y + 1.2).toFixed(1)}!`, 0.35, K.beltH); // chỉ khâu
}

const rig = { build: 0.8, chest: 0.9, shoulder: 8.8, headScale: 0.96 };
export default {
  user: { id: 'ringo', name: 'Ringo Roadagain', draw: ringo, legs: (R) => { leg(R.legB, true); leg(R.legF, false); }, rig },
  stand: { id: 'mandom', name: 'Mandom', draw: mandom, rig }, // vẽ đè lên Ringo, dùng chung khung xương
  items: [
    { id: 'colt', name: 'Súng Colt 1874', draw: colt, big: 8 },
    { id: 'wristWatch', name: 'Đồng hồ: tua 6 giây', draw: wristWatch, big: 8 },
    { id: 'bullet', name: 'Đầu đạn đang bay', draw: bullet, big: 14 },
    { id: 'cartridge', name: 'Viên đạn còn vỏ', draw: cartridge, big: 12 },
    { id: 'gunBelt', name: 'Thắt lưng đạn và bao súng', draw: gunBelt, big: 3.5 },
  ],
};
