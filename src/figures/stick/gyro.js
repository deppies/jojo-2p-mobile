// Gyro Zeppeli ôm Lucy Steel trên ngựa Valkyrie (Steel Ball Run), màu manga, đúng cảnh ở bờ biển Philadelphia.
// Chỉ đi trên map PHILADELPHIA SEASIDE. Ghi chú đối chiếu: design/ghi-chu/philadelphia.md. Khung ngựa và các mục của o: horse.js.
// Thêm: glow 0..1 cả người Lucy phát sáng vàng (Thánh tích trong người cô)
import { F, M, fold, flat, P, ARM, ring, nline } from './common.js';
import { begin, flip, band, rigOf } from '../core.js';
import { L, dot, drawHorse, horseRig, lock, number, turn } from './horse.js';

const V = { // Valkyrie
  coat: flat('#8f5a34'), dark: '#6f4126', far: flat('#5e3621'), light: '#b67c4a', line: '#5c351f', muzzle: flat('#5a3524'), hole: '#2c1812', ear: '#4a2a1c', eye: '#1d1418',
  hoof: flat('#c9ccd6'), hoofB: flat('#8f93a3'), mane: flat('#c3c6d2'), maneD: flat('#8d91a4'), maneH: '#eceef4',
  hood: flat('#a583cf'), hoodD: '#7a59a8', hoodH: '#c9b0e6', band: flat('#4a3566'), wrap: flat('#bfa6de'), wrapD: '#8f74b8', wrapB: flat('#836aa8'),
  sad: flat('#d9a53a'), sadD: '#a97722', sadH: '#f3cf74', lea: flat('#7d5a48'), leaD: '#5b3f33', rein: '#8f6a4c', bag: flat('#cf9c3c'), bagD: '#9d7022',
  cloth: flat('#6cc3cf'), clothD: '#4397a8', num: '#1f5f74', roll: flat('#7fcad6'), rollD: '#4c9cad', pan: flat('#cbb48c'), panD: '#9c8660', stl: '#dfe3ea',
};
const K = { // Gyro
  skin: flat('#e3b48a'), skinD: '#c48e64', skinB: flat('#b98560'), hair: flat('#e4d088'), hairD: flat('#bda45c'), hairH: '#f6ebb8', beard: '#9a7440',
  hat: flat('#a8987c'), hatD: '#7d6e56', hatH: '#cabb9d', under: flat('#5b4f42'), gog: flat('#8e8b94'), gogD: '#58555f', gogH: '#cfcdd6',
  sh: flat('#2f2a47'), shD: '#1d1a2e', shH: '#55498a', stud: flat('#38a957'), studH: '#b4f0b2', studD: flat('#1f6b38'), pur: flat('#8d66c6'), purD: '#64439a',
  cape: flat('#bd9f66'), capeD: flat('#8f7544'), capeB: flat('#74603a'), capeH: '#dcc48f', blk: flat('#221e2a'), blkH: '#4a4458',
  pant: flat('#c4ad7b'), pantD: '#9a8353', pantB: flat('#86724a'), belt: flat('#d79c33'), beltD: '#a3701c', slv: flat('#d5dae4'), slvD: '#949cb0',
  boot: flat('#a26d38'), bootD: '#784c23', bootB: flat('#68431f'),
};
const C = { // Lucy
  skin: flat('#ecc3a0'), skinD: '#d09c78', skinB: flat('#c4926f'), crack: '#a8765a', hole: '#5e3a30', hair: flat('#e2d28c'), hairD: flat('#b9a35e'), hairH: '#f7efc2',
  dress: flat('#ef9fb6'), dressD: '#cc7391', dressH: '#fbcbd7', dressB: flat('#b7607e'), line: '#a34f6c', ray: '#ffe36b', rayH: '#fff8cf',
};

// ---------- Valkyrie ----------
const wrapLeg = (l, far) => { // cẳng chân quấn băng
  P(l.L, '-4.6,18! 4.8,15! 4.6,50 5.4,86! -5.4,89! -4.8,50', far ? V.wrapB : V.wrap);
  if (far) return;
  F(l.L, '-4.6,18! -1.4,17! -1.6,50 -1.6,88! -5.4,89! -4.8,50', V.wrapD);
  for (const y of [28, 41, 54, 67, 79]) L(l.L, `-4.7,${y + 5}! 4.7,${y}!`, 0.8, V.wrapD);
};
const valk = {
  ...V,
  wrap: wrapLeg,
  tail({ body, g, now, w, R }) {
    const p = body(-70, 128);
    const lift = g * 0.1 - (1 - g) * 1.15 - R * 0.3;
    const s = g ? w : now / 700;
    lock(p, lift - 0.12, 78, 9, s, V.maneD);
    lock(p, lift + 0.12, 70, 8, s + 0.5, V.mane);
    lock(p, lift + 0.02, 74, 2.4, s + 0.2, V.maneH);
    ring(body, -71, 128, 5, V.maneD);
  },
  hide({ body, dir }) {
    // tấm vải xanh ghi số 636 dưới yên
    P(body, '-46,134! 8,130! 10,98! 4,94! -2,98! -10,93! -18,97! -26,92! -34,97! -42,93! -47,98!', V.cloth);
    F(body, '-46,134! -36,133! -38,96! -42,93! -47,98!', V.clothD);
    F(body, '-2,130! 8,130! 10,98! 4,94! 0,96!', V.clothD);
    number(body, -37, 101, '636', 1.15, 2, V.num, dir);
    // đai yên vòng bụng
    P(body, '4,116! 11,116! 13,83! 6,82!', V.lea);
  },
  neck({ N, body }) {
    // dải vải tím sẫm quấn cổ
    for (const [x, a, b] of [[16, 23, -21], [32, 18, -14.6], [47, 16.4, -11], [60, 15.6, -9]]) {
      P(N, `${x - 3},${a}! ${x + 2.6},${a - 0.8}! ${x + 6.4},4 ${x + 3},${b + 1}! ${x - 2},${b}! ${x + 1.4},3`, V.band);
      fold(N, `${x + 3.4},${a - 4} ${x + 5.4},4 ${x + 2.4},${b + 5}`, 0.7, V.hood);
    }
    // bờm buộc thành bốn búi đầu phẳng
    for (const [x, y] of [[18, 22], [34, 18], [50, 16], [65, 14.6]]) {
      const q = turn(N, x, y, 0.24);
      P(q, '-3.4,-2! 3.4,-2! 5.4,9! 4.6,11.4! -4.8,11.4! -5.4,9!', V.mane);
      F(q, '-3.4,-2! -0.6,-2! -1.6,11.4! -4.8,11.4! -5.4,9!', V.maneD);
      L(q, '-3.8,1.6! 3.8,1.6!', 2, V.band);
    }
    // đai ngực
    L(body, '4,122 34,112 64,110', 3, V.lea);
  },
  head({ H, g, now, w }) {
    // mũ trùm tím ôm má, trán; hở mắt, mõm, tai
    P(H, '-10,-4 -8,9 0,14 12,13 26,9 33,7.6! 29,1 30,-6 27,-11.2! 16,-17 4,-18 -6,-13', V.hood);
    F(H, '-10,-4 0,-7 12,-9 24,-7 29.4,-5 27,-11.2! 16,-17 4,-18 -6,-13', V.hoodD);
    P(H, '7,4 11,9.4 19,8.4 23,3.6 19,-0.6 11,-0.4', V.coat); // lỗ mắt
    L(H, '7,4 11,9.4 19,8.4 23,3.6 19,-0.6 11,-0.4 7,4', 1.4, V.band);
    fold(H, '-5,3 -1,-4 5,-12', 0.9, V.hoodH);
    L(H, '33,7.6! 29,1 30,-6 27,-11.2!', 1.6, V.band);
    // dây cương
    L(H, '41,6.6! 38,-2 39,-11!', 2, V.rein);
    L(H, '-6,8! 8,-6 39,-5!', 1.8, V.rein);
    dot(H(41, -7.6), 2.6, V.stl);
    dot(H(41, -7.6), 1.3, V.coat);
    // chỏm tóc trán bạc hất ra
    const s = g ? w * 2 : now / 500;
    lock(H(4, 13), 0.5 + g * 0.1, 22, 4.4, s, V.maneD);
    lock(H(8, 12.6), -2.5 + g * 1.9, 20, 4, s + 0.6, V.mane);
    lock(H(5, 13), 0.2 + g * 0.1, 19, 3.4, s + 1.1, V.mane);
    lock(H(6, 13), 0.36, 17, 1, s + 0.8, V.maneH);
  },
};

function saddle({ body }) {
  // túi yên, cuộn chăn, chảo buộc phía sau
  P(body, '-58,150! -30,149! -30,142! -58,142!', V.bag);
  ring(body, -51, 158, 8, V.panD);
  ring(body, -50.4, 158.4, 6.8, V.pan);
  fold(body, '-55,161 -51,163 -46.6,161', 0.8, V.panD);
  P(body, '-52,142 -52,152 -30,153 -27,147.6 -30,142', V.roll);
  F(body, '-52,142 -51.6,146 -30,146 -27,147.6 -30,142', V.rollD);
  for (const x of [-46, -35]) L(body, `${x},152.6! ${x},141.6!`, 1.8, V.lea);
  P(body, '-60,140! -36,142! -35,120 -38,115 -56,114 -60,119', V.bag);
  F(body, '-60,140! -54,140.6! -54,114.4 -56,114 -60,119', V.bagD);
  P(body, '-61,142! -35,143.6! -36,130 -48,125 -60,129', V.sad);
  L(body, '-60,129.6 -48,125.6 -36,130.4', 1.1, V.sadD);
  L(body, '-48,131! -48,120!', 2.2, V.lea);
  // yên: lưng yên cao, vạt da, núm
  P(body, '-35,152 -31,154 -27,146 -14,139 4,140 12,147 14,154 19,154.6 20,150 17,143 16,131 4,125 -20,125 -34,132 -37,143', V.sad);
  F(body, '-37,143 -34,132 -20,125 4,125 16,131 16.6,136 2,131 -18,131 -30,137 -33,150 -35,152', V.sadD);
  fold(body, '-26,143.6 -12,136.4 6,138', 1, V.sadH);
}

// ---------- Gyro ----------
const LEG_U = '-10.4,0 -7.6,-19 0,-27 7.6,-19 10.4,0! 8.8,100! 6.4,117 0,124 -6.4,117 -8.8,100!';
const LEG_L = '-8.6,0 -6.4,-19 0,-27 6.4,-19 8.6,0! 8.4,40 6.4,100! 4.6,112 0,118 -4.6,112 -6.4,100! -8.6,40';
function leg({ U, L: B, F: Ft }, far) {
  const c = far ? K.pantB : K.pant;
  // bàn đạp và ủng gót cao, đinh thúc ngựa
  P(Ft, '-6,-14! 5.4,-14! 6,-3 11,0 17,3 20,6.4! 19,8.4! 3,8.4! 1.6,7! -1.4,7! -2,11! -7,11! -7,0', far ? K.bootB : K.boot);
  if (!far) {
    F(Ft, '-6,-14! -2.4,-14! -3,2 6,5.4 20,6.4! 19,8.4! 3,8.4! 1.6,7! -1.4,7! -2,11! -7,11! -7,0', K.bootD);
    L(Ft, '-7,3! 5,1.6!', 2, K.slv);
    nline(Ft, '-7,3! -12,4!', 1.6, K.slvD);
    for (const a of [0, 0.79, 1.57, 2.36]) L(turn(Ft, -13.6, 4, a), '-3.8,0! 3.8,0!', 1, K.slv);
    L(Ft, '-1,-14! -1.6,11.6! 13,11.6! 10.4,-6', 1.7, V.leaD);
  }
  P(B, LEG_L, c);
  P(U, LEG_U, c);
  if (far) return;
  F(U, '-10.4,0 -7.6,-19 -3,-24 -4,20 -2,60 -3,104 -8.8,104!', K.pantD);
  F(B, '-8.6,0 -3,-4 -3,40 -2.6,104! -6.4,100! -8.6,40', K.pantD);
  F(U, '8.6,78! 1,92 -5,84! 0,99 8.8,94!', K.pantD);
  F(U, '9.8,16! 3,30 -3,32! 4,37 9.6,28!', K.pantD);
  P(B, '1,2! 8.6,0! 8.4,40! 7.6,58! 2,52! 0.6,28', K.blk); // miếng đệm sẫm ở gối
  for (const y of [15, 27, 39]) L(B, `1,${y + 2}! 8.4,${y}!`, 0.8, K.pur);
  L(B, '-6.6,92! 6.6,92!', 1.6, K.bootD);
}
function arm({ U, L: B }, far) {
  const s = far ? K.skinB : K.skin;
  P(B, ARM, s);
  P(U, ARM, s);
  if (!far) {
    F(U, '-7.6,30! -3,30! -2,60 -3,104 -7,104!', K.skinD);
    F(B, '-7.6,0 -2,-8 -3,26 -2.6,34! -7.4,34!', K.skinD);
  }
  // cẳng tay quấn vải đen, hở đầu tay
  P(B, '-8,30! 7.8,26! 7.4,60 7,99! 1,103 -7,101! -7.4,60', K.blk);
  if (!far) {
    for (const s2 of ['-7.6,44 0,50 7.4,42', '-7.4,60 0,66 7.2,58', '-7.2,77 0,83 7,75', '-7,92 0,97 7,91']) fold(B, s2, 0.8, K.blkH);
  }
  P(U, '-7.8,72! 7.8,70! 7.6,84! -7.6,86!', K.blk); // vòng đen trên khuỷu
  // tay áo ngắn đen, gấu vải tím phồng, nút bi xanh ở vai
  P(U, '-10,24! -12,2 -9,-20 0,-31 9,-22 11.6,0 10.4,22! 0,30', far ? K.blk : K.sh);
  if (!far) F(U, '4,-22 8,-10 8.6,12 5,18 3,0', K.shH);
  P(U, '-10.6,20! 0,27 11,17! 12.4,34 8.6,50 0,55 -9,51 -12,36', K.pur);
  if (!far) {
    F(U, '-10.6,20! -4,24.6 -5,40 -3,54 -9,51 -12,36', K.purD);
    fold(U, '1,30 3,40 2,50', 0.7, K.purD);
    fold(U, '7,25 8,36 6,46', 0.7, K.purD);
    dot(U(0.4, 1), 4.6, K.studD);
    dot(U(0.4, 1), 3.8, K.stud);
    dot(U(1.6, -4), 1.2, K.studH);
  }
}

function hat(H) {
  // chóp mũ thấp có khía dọc, vành rộng vểnh, kính bảo hộ đeo trên mũ
  P(H, '-14.6,9! -13.4,19 -10,25.4 -1,27.6 8,25.6 12.6,19 14.6,8!', K.hat);
  F(H, '-14.6,9! -13.4,19 -10,25.4 -4,27 -7.6,18 -8,9!', K.hatD);
  for (const s of ['-4,26 -5,20 -4.6,15', '1.4,26.6 1.6,21 1.4,15.6', '7,24.6 8,20 8,15']) fold(H, s, 0.7, K.hatD);
  fold(H, '-9,23.4 -1,25.8 7,24', 0.8, K.hatH);
  L(H, '-14.4,11.6 0,14.6 14.4,10.6', 3.6, K.under);
  // kính: hai tròng tròn có khe ngang
  for (const [x, y, r] of [[4.6, 15.4, 4.7], [13.2, 13, 4]]) {
    ring(H, x, y, r, K.gogD);
    ring(H, x + 0.3, y + 0.3, r - 1, K.gog);
    for (const d of [-1.5, 0.3, 2]) L(H, `${x - r * 0.5},${y + d}! ${x + r * 0.6},${y + d - 0.3}!`, 0.8, K.gogD);
    fold(H, `${x - r * 0.6},${y + r * 0.5} ${x},${y + r * 0.8} ${x + r * 0.6},${y + r * 0.5}`, 0.6, K.gogH);
  }
  P(H, '-25,14! -14,11.4 0,10 16,8 32,1! 25,6.4 15,12 14,11.6! 0,14 -14.4,12.4!', K.hat);
  P(H, '-25,14! -14,11.4 0,10 16,8 32,1! 20,3.4 4,4.4 -10,6.6', K.under);
  L(H, '-25,14! -14,11.2 0,9.8 16,7.8 32,1!', 1.1, K.hatH);
}
function head(H, wind, s) {
  // tóc dài bay ra sau: lớp dưới sẫm
  const o = H(-8, 2);
  const drop = -0.42 - 0.93 * (1 - wind);
  lock(o, drop + 0.2, 54, 7.5, s, K.hairD);
  lock(H(-9, -4), drop - 0.1, 54, 7, s + 0.7, K.hairD);
  P(H, '0,15.4 10,11.6 14.6,2 13.8,-7 8,-14.8 0,-16 -8.6,-13 -14,-5 -14.6,3 -10,11.6', K.skin);
  F(H, '-12,-6 -6,-7 0,-12 8,-14.8 0,-16 -8.6,-13', K.skinD);
  F(H, '-12,7 4,6 14.4,3 14,6 10,11.6 -8,12', K.skinD); // bóng vành mũ
  // râu vuông từng ô dọc hàm
  for (const [x, y, a] of [[-4.6, -5, 1.2], [-2.6, -9.4, 0.9], [1.6, -12.6, 0.4], [6.4, -13.4, 0]]) P(turn(H, x, y, a), '-1.7,-1.5! 1.7,-1.5! 1.7,1.5! -1.7,1.5!', flat(K.beard));
  P(H, '4,8! 0,5 -3,-1 -6,-9 -9,-13 -15,-8 -17,2 -14,10!', K.hair);
  F(H, '-14,10! -17,2 -15,-8 -11,-11.6 -12.4,-2 -9,9!', K.hairD);
  fold(H, '-1,6 -5,0 -8,-9', 0.6, K.hairD);
  lock(H(-10, 3), drop + 0.08, 58, 6.4, s + 0.35, K.hair);
  lock(H(-9, -6), drop - 0.22, 50, 5.6, s + 1, K.hair);
  lock(H(-11, 5), drop + 0.26, 42, 3.6, s + 0.1, K.hair);
  lock(H(-10, 2), drop + 0.18, 56, 1.3, s + 0.4, K.hairH);
  lock(H(-9, -5), drop - 0.16, 42, 1.1, s + 0.9, K.hairH);
  lock(H(3, 7), drop * 0.8 - 0.5, 17, 1.7, s + 0.5, K.hair); // lọn mai trước tai
  hat(H);
}
// Áo choàng tách ba vạt, cột ở hai vai, bay ra sau
function cape(T, wind, s) {
  const drop = -0.3 - 1.12 * (1 - wind);
  for (const [dy, n, w, a, c, h] of [[2, 84, 15, 0.16, K.capeB, 0], [-8, 92, 17, -0.14, K.capeD, 0], [-3, 88, 14, 0.02, K.cape, K.capeH]]) {
    const p = T(-9, 50 + dy);
    lock(p, drop + a - 0.12, n, w, s + dy * 0.12, c);
    if (h) {
      lock(T(-9, 45), drop + a - 0.22, n * 0.9, 4, s - 0.4, K.capeD);
      lock(T(-9, 51), drop + a + 0.02, n * 0.8, 1.6, s - 0.3, h);
    }
  }
}
function torso(T) {
  P(T, '-13,8! 13,8! 11.4,-4 4,-10 -5,-10 -12,-4', K.pant);
  P(T, '-12.4,51 -6,57.4 7,57.4 13.4,51 14.6,41 12.6,27 11.6,8! -11.4,8! -11.6,26 -14.4,40', K.sh);
  F(T, '-12.4,51 -9,54.6 -9,40 -7.6,24 -8,8! -11.4,8! -11.6,26 -14.4,40', K.shD);
  F(T, '3,50 10,48 12.4,41 10,35 3.4,37', K.shH);
  F(T, '3.6,30 9.6,29 10,20 4,19', K.shH);
  for (const s of ['14,38 7,33 -1,36', '1,56 2.4,36 1.6,8', '11.6,22 6,18 0,20']) fold(T, s, 0.9, K.shD);
  for (const [x, y] of [[-1.4, 47], [6.6, 47], [-2, 35], [7.6, 34], [-2.4, 22], [6.8, 22.4], [12.6, 41], [11.6, 28]]) {
    dot(T(x, y), 2.5, K.studD);
    dot(T(x, y), 2, K.stud);
    dot(T(x + 0.6, y + 0.7), 0.7, K.studH);
  }
  // thắt lưng to, khoá hai mảnh hình bàn tay chỉ xuống, bao đựng Bi Thép
  P(T, '-13.4,9! 13.4,9! 13.8,1.6! -13.6,1.6!', K.belt);
  F(T, '-13.4,4! 13.6,4! 13.8,1.6! -13.6,1.6!', K.beltD);
  P(T, '4,10.4! 8.4,10.4! 8.8,3 7.4,-6! 4.6,1', K.slv);
  P(T, '9,10.4! 13.6,10.2! 13,2 10,-5.6! 9,2', K.slv);
  L(T, '8.7,10! 8.9,-3!', 0.8, K.slvD);
  P(T, '-12.6,5 -4.6,5 -4,-3 -8.4,-7.6 -13,-3', K.belt);
  F(T, '-12.6,5 -10,5 -10,-6 -13,-3', K.beltD);
  dot(T(-8, 3.4), 4, K.studD);
  dot(T(-8, 3.4), 3.3, K.stud);
  dot(T(-7, 4.6), 1, K.studH);
  // cổ và cổ áo dựng, khăn áo choàng vắt vai
  P(T, '-6,50! 6,50! 5.6,66! -5.4,66!', K.skinB);
  P(T, '-9,53! -7,63! 1,60.6 9.6,62! 9,52! 2,49', K.sh);
  L(T, '-7,63! 1,60.6 9.6,62!', 1, K.shH);
  P(T, '-15,50 -10,60 -3,58.6 -5,50 -9,41 -15,41', K.cape);
  F(T, '-15,50 -12.4,56 -11,49 -10,41.4 -15,41', K.capeD);
  P(T, '8,58 13.6,55 14.6,48 11,46 8.6,52', K.capeD);
}

// ---------- Lucy ----------
const crackU = ['-6,24! 1,33! 6,22!', '1,33! -1,62!', '-6,74! -1,62! 6,70!'];
function limb(U, B, skin, far, thick) { // tay chân nứt như tượng
  const k = thick;
  const z = (m) => (x, y) => m(x * k, y);
  P(z(B), ARM, skin);
  P(z(U), ARM, skin);
  if (far) return;
  F(z(U), '-7.6,0 -5.4,-19 -3,-22 -3,30 -2.6,104 -7,104!', C.skinD);
  F(z(B), '-7.6,0 -3,-6 -3,40 -3,122 -5,118 -7,100', C.skinD);
  for (const m of [z(U), z(B)]) for (const s of crackU) L(m, s, 0.6, C.crack);
  dot(B(0, 0), 2, C.hole);
  dot(B(0, 0), 1.1, C.crack);
}
function lucyHead(H, wind, s) {
  const drop = -0.7 * (1 - wind) - 0.75;
  lock(H(-9, 2), drop, 36, 7, s, C.hairD);
  lock(H(-8, 4), drop + 0.2, 32, 6, s + 0.6, C.hairD);
  P(H, '0,15.4 10,11.6 14.6,2 13.8,-7 8,-14.8 0,-16 -8.6,-13 -14,-5 -14.6,3 -10,11.6', C.skin);
  F(H, '-12,-6 -6,-7 0,-12 8,-14.8 0,-16 -8.6,-13', C.skinD);
  for (const s2 of ['14,-2! 9,-4! 6,-10! 8.6,-14.4!', '9,-4! 6,3! 9,8!', '6,3! 1,-3! 6,-10!', '1,-3! -5,-7!']) L(H, s2, 0.5, C.crack);
  M(H, [
    '-15,-3 -17,6 -12,15 -2,19.6 8,17.6 14.6,11 15.6,5! 11,9 6,9.6! 3,6 1,1! -2,6 -4,8! -5,-1 -8,-9 -12,-13!',
    ['-4,16 6,14 14.6,6', 3], ['-8,8 -14,-2 -13,-14', 4],
  ], C.hair, 0.25);
  F(H, '-15,-3 -17,6 -12,15 -6,18 -10,10 -10,0 -12,-13!', C.hairD);
  for (const s2 of ['-10,13 0,15.6 10,12.6', '-6,14 -9,4 -10,-6', '0,12 2,8 2.4,4']) fold(H, s2, 0.5, C.hairD);
  fold(H, '-6,17 2,18.4 10,14.8', 0.8, C.hairH);
  lock(H(-11, 1), drop - 0.12, 36, 5.4, s + 0.3, C.hair);
  lock(H(-9, 6), drop + 0.12, 34, 5, s + 0.8, C.hair);
  lock(H(-11, 7), drop + 0.36, 24, 3.4, s, C.hair);
  lock(H(-10, 3), drop + 0.03, 30, 1.2, s + 0.5, C.hairH);
}
function lucy(R, wind, s) {
  const { T, H } = R;
  // vạt váy bay
  lock(T(3, -4), -0.5 * (1 - wind) - 2.6, 32, 10, s, C.dressB);
  limb(R.legB.U, R.legB.L, C.skinB, true, 1);
  limb(R.legF.U, R.legF.L, C.skin, false, 1.04);
  P(T, '-5,52! 5,52! 5,66! -5,66!', C.skinB);
  P(T, '-11,52 -5,57 6,57 11.6,51 12.6,42 11,34! -10.6,34! -13,42', C.skin); // vai trần
  for (const q of ['-6,56! -2,49! 6,51! 11,48!', '-2,49! -4,42!']) L(T, q, 0.6, C.crack);
  // váy hồng hai dây có nơ, thân ôm, chân váy hoa xếp nếp phủ đùi
  P(T, '-12,42 -8,45 -2,43.6 3,42 9,45.6 13,42 12,34 8.6,22 9.4,10 11,2! -11,2! -9.6,12 -9,24', C.dress);
  F(T, '-12,42 -9,44 -7,32 -5,20 -7,2! -11,2! -9.6,12 -9,24', C.dressD);
  F(T, '5,42 10,42.6 10.6,37 6,35', C.dressH);
  for (const q of ['10.6,31 4,28 -2,30', '8.8,18 3,15 -3,17', '9.4,10 3,7 -3,10']) fold(T, q, 0.7, C.line);
  L(T, '-8,45! -8.6,55!', 1.6, C.dress);
  L(T, '9,45! 8,55!', 1.6, C.dress);
  P(T, '3,42! 9,46.4! 9.4,40! 3,41! -2.6,45.6! -3,38.6!', C.dressH);
  dot(T(3, 41.6), 1.6, C.dressD);
  const U = R.legF.U;
  P(U, '-12,-22 0,-34 12,-24 13.4,10 14.6,52! 10.6,47! 7,58! 2,50! -2,60! -7,51! -11,59! -14,50! -13.4,10', C.dress);
  F(U, '-12,-22 -6,-28 -7,10 -7,51! -11,59! -14,50! -13.4,10', C.dressD);
  for (const q of ['7,-14 8.6,16 7,42', '0,-20 1,14 -1.6,46']) fold(U, q, 0.9, C.line);
  for (const [x, y] of [[4, 0], [-3, 18], [10, 24], [4, 34], [-9, 2]]) { // hoa bốn cánh trên váy
    L(U, `${x - 2.4},${y}! ${x + 2.4},${y}!`, 0.7, C.line);
    L(U, `${x},${y - 6}! ${x},${y + 6}!`, 0.7, C.line);
  }
  lucyHead(H, wind, s);
}
// Tia sáng vàng toả ra từ khắp người Lucy: mỗi nguồn là một điểm trên người và hướng toả
function rays(R, k, now) {
  const { T, H, legF } = R;
  const from = [[H(0, 0), 0.5, 2.5, 7, 16], [T(-4, 44), 1.9, 3.3, 5, 16], [T(8, 26), 0.1, 1.5, 5, 14], [legF.U(0, 60), 0.2, 1.8, 6, 10], [legF.L(0, 60), -1.1, 0.7, 5, 10], [T(0, 0), -2.2, -0.9, 4, 12]];
  from.forEach(([p, a0, a1, n, gap], j) => {
    const m = (u, v) => ({ x: p.x + u * k.px, y: p.y - v * k.px });
    for (let i = 0; i < n; i++) {
      const q = turn(m, 0, 0, a0 + ((a1 - a0) * i) / (n - 1) + Math.sin(i * 7 + j) * 0.08);
      const r = 26 + ((i * 37 + j * 17) % 23) + Math.sin(now / 160 + i * 2.1 + j) * 8;
      const b = (u, v) => q(gap + u * r, v * 1.5);
      F(b, '0,0.7! 1,0! 0,-0.7!', C.ray, 0.85 * k.glow);
      F(b, '0,0.25! 0.8,0! 0,-0.25!', C.rayH, k.glow);
    }
  });
}

// Dáng người theo khung thân ngựa: mỗi điểm [u, v]
function pose(body, pts) {
  const p = { face: 1 };
  for (const [k, [u, v]] of Object.entries(pts)) p[k] = flip(body(u, v));
  p.floorY = p.hip.y + 200;
  return p;
}

export function drawGyro(g, x, y, o = {}) {
  const k = o.scale || 1;
  begin(g, x, o.dir ?? 1, 1, o.flat ?? null);
  paint((u, v) => ({ x: x + u * k, y: y - v * k }), k, o, { g, x, dir: o.dir ?? 1 });
}
const GLOW = 0xffdf5a;
const GLOWH = 0xfff3b0;
function paint(root, k, o, pen) {
  const R = horseRig(root, o);
  const { body, H: Hd, g: gait, w, now } = R;
  const wind = Math.min(1, gait * 0.95 + 0.05);
  const s = gait > 0.1 ? now / 110 : now / 520;
  const t = gait * Math.sin(w + 1.6);
  const [dx, dy] = [gait * 6 + t * 1.6, -gait * 1 + t * 1.4 + (1 - gait) * Math.sin(now / 620) * 0.6]; // ngả người theo nhịp
  const rig = { scale: k, headGap: 22 * k };
  const gy = rigOf(pose(body, {
    hip: [-15, 146], neck: [-11 + dx, 202 + dy], head: [-6 + dx * 1.4, 226 + dy],
    elbowR: [-14 + dx * 0.8, 164 + dy], handR: [15 + dx * 0.5, 163 + dy],
    elbowL: [18 + dx, 172 + dy], handL: [46 + dx * 0.4, 166 + dy],
    kneeR: [15, 121], footR: [2, 86], kneeL: [19, 122], footL: [8, 88],
  }), rig);
  const lu = rigOf(pose(body, {
    hip: [38, 144], neck: [20 + dx * 0.5, 177 + dy * 0.7], head: [12 + dx * 0.5, 194 + dy * 0.8],
    elbowR: [14, 160 + t], handR: [6 + t, 136 + t * 2], elbowL: [30, 164], handL: [48, 150],
    kneeR: [66, 146], footR: [76 - gait * 3 + t, 118], kneeL: [69, 151], footL: [84 - gait * 3 + t, 124],
  }), { scale: 0.86 * k, headGap: 18 * k });
  drawHorse(R, valk, () => leg(gy.legB, true));
  saddle(R);
  cape(gy.T, wind, s);
  arm(gy.armB, true);
  // dây cương từ hàm thiếc về tay xa
  const bit = Hd(41, -7.6);
  const hand = gy.armB.hd;
  const sag = 16 - gait * 9;
  band([bit, { x: (bit.x + hand.x) / 2, y: (bit.y + hand.y) / 2 + sag * k }, hand], () => 0.9 * k, V.rein, 0);
  torso(gy.T);
  leg(gy.legF, false);
  head(gy.H, wind, s);
  const girl = () => {
    limb(lu.armB.U, lu.armB.L, C.skinB, true, 0.82);
    lucy(lu, wind, s + 0.8);
    limb(lu.armF.U, lu.armF.L, C.skin, false, 0.82);
    dot(lu.armF.U(0, 0), 2.2, C.hole);
  };
  const glow = o.glow ?? 1;
  const beat = 0.5 + 0.5 * Math.sin(now / 260);
  if (glow) rays(lu, { px: k, glow }, now);
  if (glow && pen) { // quầng sáng: chính hình cô phình ra, ba lớp nhạt dần
    for (const [a, rim, c] of [[0.16, 11 + beat * 3, GLOW], [0.3, 6 + beat * 2, GLOW], [0.9, 2.2, GLOWH]]) {
      begin(pen.g, pen.x, pen.dir, a * glow, c, rim * k);
      girl();
    }
    begin(pen.g, pen.x, pen.dir, 1, o.flat ?? null);
  }
  girl();
  if (glow && pen) { // cả người ửng vàng theo nhịp
    begin(pen.g, pen.x, pen.dir, (0.03 + beat * 0.05) * glow, GLOWH);
    girl();
    begin(pen.g, pen.x, pen.dir, 1, o.flat ?? null);
  }
  arm(gy.armF, false);
}

// cho trang xem: m là khung đồ vật, gốc giữa hình
function item(m, o) {
  const [a, b] = [m(0, 0), m(1, 0)];
  paint((u, v) => m(u, v - 118), Math.hypot(b.x - a.x, b.y - a.y), o);
}

export default {
  items: [
    { id: 'gyro', name: 'Gyro chở Lucy trên Valkyrie', big: 0.6, draw: (m) => item(m, { gait: 0, now: 0 }) },
    { id: 'gyrorun', name: 'Lúc phi', big: 0.6, draw: (m) => item(m, { gait: 1, run: 1.2, now: 400 }) },
  ],
};
