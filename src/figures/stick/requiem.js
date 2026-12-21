// Chariot Requiem (Phần 5). Đi trên map Colosseum (src/stages/requiem.js), không chọn được.
// Theo hình anime tập 34-36: đen tuyền, mọi khối chỉ hiện ra nhờ nét tím trắng. Ghi chú ngoại hình: design/ghi-chu/colosseum.md
import { S, F, L, dot, fold, flat, lined, P, ARM, LEG, nline, nP, ring } from './common.js';

const K = {
  k: lined('#191624', '#aaa4dc'), b: lined('#100e18', '#5f5890'), // thân: nét sáng ôm mép là nét riêng của nó, tay chân phía sau nét mờ hơn
  d: '#0b0911', m: '#3b3560', v: '#b9b3e8', w: '#ebe8ff',
  pad: lined('#8d86c6', '#e4e0ff'), padB: lined('#524c82', '#8d86c6'), padD: '#4b457c',
  gold: flat('#e8bd4a'), goldD: '#a87a26', goldB: flat('#c4922f'), goldH: '#fff0b0', beetle: flat('#f0a83a'), beetleD: flat('#b06f1c'), split: flat('#e2b98a'), ruby: '#d8283a',
  shaft: flat('#7a4a28'), shaftD: '#4a2a18', shaftH: '#b07a48', steel: flat('#dfe5ee'), steelD: '#98a4b8', steelH: '#ffffff',
};
const E = 1.3; // độ dày nét mép
const B = (m, s, far, w = E) => S(m, s, far ? K.b : K.k, w);
const RING = '0,1 0.71,0.71 1,0 0.71,-0.71 0,-1 -0.71,-0.71 -1,0 -0.71,0.71';

function arm({ U, L: B2, W }, far) {
  const v = far ? K.m : K.v;
  B(B2, ARM.replace('0,-27', '0,-22').replace('0,126', '0,132'), far);
  B(U, ARM, far);
  // khớp khuỷu, vân dọc tay, nẹp cổ tay, đốt ngón
  fold(B2, '-6.4,6 -1,-6 6.2,4', 1, v);
  fold(B2, '-4,20 -1.6,46 -4.4,74', 1, v);
  if (!far) {
    fold(B2, '4.4,18 2.4,40 4.4,62', 0.7, K.m);
    L(B2, '-6.6,82 0,86 6.4,81', 1.2, v);
    L(B2, '-6.2,91 0,95 6.2,90', 0.8, v);
    for (const x of [-2.8, 0.2, 3.2]) L(W, `${x},3! ${x + 0.4},7!`, 0.8, v);
    fold(U, '-3.6,44 0,62 -3.4,92', 1, v);
    fold(U, '4.6,46 2.6,66 4.8,88', 0.7, K.m);
  }
  // Vòng tròn lớn ở vai, nhiều lớp như con mắt
  const O = (x, y) => U(x, 4 + y * 2.55);
  const eye = (x, y, r, c, w) => S((u, q) => O(x + u * r, y + q * r), RING, c, w);
  eye(0, 0, 14.2, far ? K.b : K.k, E);
  eye(0.4, 0, 11.6, far ? K.padB : K.pad, 0.6);
  if (far) return;
  F(O, '-10,1 -7,8 0,10.6 6.6,8.6 1,7.4 -5,3', K.padD);
  fold(O, '-7,-5 0,-8.6 7.4,-4.4', 1.5, K.w);
  fold(O, '9,1 6.4,6.4 2,8.4', 0.9, K.w);
  eye(0.8, 0, 6.2, K.k, 0.9);
  fold(O, '-3,1.6 0.6,4 4.6,1.4', 1, K.v);
  dot(O(1, -0.8), 1.7, K.w);
}

function leg({ U, L: B2, F: Ft }, far) {
  const v = far ? K.m : K.v;
  // giày mũi nhọn
  B(Ft, '-6,-12! 5.6,-12! 7.4,-3 14,1.6 21,6.4 20.6,8.6! -6.6,8.6! -7,0', far);
  B(B2, '-7.8,0 -5.6,-19 0,-26 5.6,-19 7.8,0 7.4,30 5.8,100! 0,106 -5.8,100! -8,34', far);
  // quần phồng ở hông, thon về gối
  B(U, LEG.replace(/-10,0/, '-11.4,0').replace(/ 10,0!/, ' 11,0!').replace('9,100!', '7.8,100!').replace('-9,100!', '-7.8,100!'), far);
  fold(U, '-9,2 -6,40 -4.6,84', 1, v);
  // mảnh thoi ở gối
  F(B2, '0.6,-20! 4.6,-5! 1.8,12! -2.4,-4!', v);
  L(B2, '-6,74 0,79 5.8,73', 1.2, v);
  L(B2, '-5.8,88 0,93 5.6,87', 1.2, v);
  if (far) return;
  fold(U, '7,6 3.4,40 5.4,80', 1, v);
  fold(U, '0,4 -2,30 1.4,62', 0.8, K.m);
  fold(B2, '-4.8,16 -4,42 -2.4,66', 0.8, v);
  fold(B2, '4.2,18 1.2,40 2.8,68', 1, v);
  F(B2, '-2.6,79! 2.4,79! 0.4,88!', K.w);
  L(Ft, '4,-4 10,2 17,6', 1, v);
  L(Ft, '-6.4,5.6! 19,6!', 0.8, v);
}

// Người gầy: lưng gù về sau (x âm), bụng hóp, eo thắt nhỏ
function torso(T) {
  B(T, '-9.6,7! 9.4,7! 9.4,-2 6,-9 -6,-9 -9.8,-3');
  B(T, '-3,59! 6,57! 10,51 10.6,43 7,32 5,20 8,6! -8.4,6! -7.6,18 -11,29 -15.4,40 -14.4,50 -9.6,56.6');
  // sống lưng gù, cổ áo, mép giáp ngực uốn hai nhịp
  fold(T, '-10,53 -12.6,42 -8.6,28', 1, K.v);
  L(T, '-11,38.4 -5.6,34 -0.6,37.6 4,34.4 9.6,38.4', 1.6, K.v);
  L(T, '-9,34.6 -5.2,31 -0.6,34.4 4,31.4 7.6,33.6', 0.7, K.m);
  fold(T, '-4,47 -2,43 -5,39.6', 0.8, K.m);
  fold(T, '4,47 7,43.6 6.4,39.8', 0.8, K.v);
  // vạt áo và vòng xoáy ở bụng
  L(T, '-6.6,27 -4.6,19 -6,10', 1, K.v);
  L(T, '1,28 4.8,25 5,20 1.6,18.4 -0.6,21', 1.2, K.v);
  fold(T, '-2.6,26 -1.2,19 -3,11', 0.8, K.m);
  fold(T, '-9,-2 -5,1 -3,-6', 0.8, K.v);
}

// Đai chéo treo một hàng răng nanh
function belt(T) {
  for (const [x, y] of [[-9, 5.6], [-4.8, 7], [-0.4, 6.8], [4, 5], [8, 2.4]]) {
    S(T, `${x - 1.9},${y}! ${x + 1.9},${y}! ${x + 2.1},${y - 3.6} ${x + 0.3},${y - 9}! ${x - 1.7},${y - 3.6}`, K.k, 1);
    F(T, `${x - 1.2},${y - 1}! ${x},${y - 1}! ${x + 0.1},${y - 7}! ${x - 1},${y - 3.6}`, K.v);
  }
  B(T, '-11,9.4! -4,11.2 4,9.4 11,5! 10.8,1.8! 4,5.8 -4,7.8 -11,6!');
  L(T, '-9.8,8! -4,9.6 4,7.8 10,4!', 0.8, K.v);
}

// N: khung cổ; H: khung mặt và mũ
function head(T, N, H) {
  B(N, '-5.4,-5! 6.6,-5! 6.6,-23! -5.8,-23!');
  fold(N, '-2,-14 -1,-19 -2.4,-23', 0.8, K.m);
  // cằm nhọn, mặt chìm trong bóng, chỉ thấy đường quai hàm và mảnh nhọn dưới cằm
  B(H, '-11.4,6 -11.6,-3 -7,-10.6 0.6,-16.4 6,-17 9.8,-12.4 12.4,-4 12.6,6');
  L(H, '-8.6,-4 -5,-10 1.4,-14.6', 1, K.v);
  L(H, '11,-4 9,-10.4 6.6,-13.6', 0.9, K.v);
  F(H, '3.4,-10.6! 6.4,-9.4! 8.6,-10.8! 6.6,-15.6!', K.v);
  F(H, '5.2,-10.6! 7,-10.6! 6.4,-13!', K.d);
  fold(H, '-4,-3 0,-5.6 3,-4', 0.7, K.m);
  // tai tròn lớn dưới vành mũ
  L(H, '-4,1.6 -3.6,-5 -7.4,-8.6 -10.4,-4', 0.9, K.v);
  // Mũ phớt vành rộng. Chỏm cao hơi vuông, góc trước nhô ra
  B(H, '-12.4,5! -13.4,14 -11.6,22.6 -5,26.6 5,27 13.4,26.4! 14.2,24! 12.4,13 12.8,3!');
  for (const c of ['-1.6,21 1,17 -1,11.6', '3,24.6 4.6,19 2,13 3.4,8', '7,21 9,16.6 7,11', '-1,8.4 4,9.6 8,7.6']) fold(H, c, 0.8, K.m);
  L(H, '12.8,25! 12.6,21 11.2,12.4 11.6,5.6', 1.3, K.v);
  // vành sau cuộn lên ôm lưng chỏm, vắt qua đỉnh, mép sáng uốn xuống tận vành trước
  B(H, '-12.6,5! -16,13 -14.6,22 -8.6,28.6 1,30.8 14.6,30.6! 5,27.4 -1.6,24 -5,18 -4.6,11 -1.6,4!');
  fold(H, '-11.6,10 -12,18 -7,25 0,28.4', 0.9, K.m);
  fold(H, '-8,8 -8.8,15 -6.4,20.6', 0.8, K.m);
  L(H, '-2.2,4.6 -5,11 -5.2,18 -1.6,23.8 5,27.2', 1.7, K.w);
  // vành: phía sau hơi vểnh, phía trước vươn dài rồi chúi xuống thành mũi nhọn
  B(H, '-23,9.4! -16,8 -6,6.8 6,5 17,1.6 28,-5.4! 18,-4.6 8,-2 -4,0.4 -14,3.4');
  F(H, '-20,7.4 -12,5.2 -2,3.4 8,1.4 18,-1.6 27,-5! 18,-4.2 8,-1.7 -4,0.7 -14,3.7', K.d);
  L(H, '-21,8.4 -12,6.4 -2,4.8 8,2.8 18,-0.6 26.4,-4.8', 1.2, K.v);
  L(H, '-2.4,5 -3.4,2.6 -6.6,1.6', 1.2, K.w);
  L(H, '5,6.8 9,7 12.4,4.8', 1.1, K.w);
  // cổ áo dựng
  B(T, '-9,58! -4,61 2,54! 7,60 9,57.6! 10,51.6! 3,47.6 -10,52!');
  L(T, '-5,59 2,51.6 7,57.6', 1, K.v);
}

// ---------- Mũi tên Stand ----------
// Lưỡi thép bạc hình lưỡi liềm, hai ngạnh quặp về sau; lòng vàng chạm hoa văn vòng tròn; con bọ hung vàng xoè cánh, trán gắn ngọc đỏ.
// Cán gỗ đã GÃY: ngắn, đuôi vát nham nhở lộ thớ gỗ sáng, không núm, không lông.
// m: gốc ở chỗ cầm, x dọc theo cán về phía đầu nhọn
const AS = 0.56; // cỡ Mũi tên trong trận
function arrow(map) {
  const m = (x, y) => map(x * AS, y * AS);
  // thớ gỗ sáng ở chỗ gãy, rồi tới cán
  nP(m, '-20,-1.9! -30,-1.5! -26,-0.6! -38,0.3! -28,0.8! -33,2! -20,1.9!', K.split);
  nP(m, '22,-1.9! -25,-1.9! -21,-0.9! -29,0! -20,0.6! -24,1.9! 22,1.9!', K.shaft);
  F(m, '22,0.5! -20,0.6! -24,1.9! 22,1.9!', K.shaftD);
  nline(m, '-19,-1! 20,-1!', 0.5, K.shaftH);
  // cổ vàng nhiều vành
  nP(m, '18,-2.8! 20,-4.8 23,-3 25,-3 28,-5.2 31,-4 34,-4.4! 34,4.4! 31,4 28,5.2 25,3 23,3 20,4.8 18,2.8!', K.gold);
  F(m, '18,0.8! 34,0.8! 34,4.4! 31,4 28,5.2 25,3 23,3 20,4.8 18,2.8!', K.goldD);
  // lưỡi thép
  nP(m, '34,-4! 30.6,-9 23,-17! 36,-17.4 50,-11 63,0! 50,11 36,17.4 23,17! 30.6,9 34,4!', K.steel);
  F(m, '34,4! 63,0! 50,11 36,17.4 23,17! 30.6,9', K.steelD);
  F(m, '26,-16.2! 36,-16.4 49,-10.4 59,-2! 48,-9 36,-14.4!', K.steelH);
  // lòng vàng, hoa văn vòng tròn
  nP(m, '35,-3.4! 32,-9 27.4,-13.6! 37,-13.6 48,-8.6 57,0! 48,8.6 37,13.6 27.4,13.6! 32,9 35,3.4!', K.gold);
  F(m, '35,1! 57,0! 48,8.6 37,13.6 27.4,13.6! 32,9 35,3.4!', K.goldB);
  for (const e of [-1, 1]) for (const [x, y, r] of [[34.6, 10.6, 2.5], [40.6, 8.8, 2.8], [46.4, 6, 2.2]]) {
    ring(m, x, y * e, r, K.goldD);
    ring(m, x, y * e, r - 0.9, e < 0 ? K.gold : K.goldB);
  }
  // bọ hung: sáu chân, hai cánh xoè về sau, thân, ngọc, gai trước trán
  for (const e of [-1, 1]) {
    for (const [a, b] of [[37, 35], [41, 42], [45, 49]]) nline(m, `${a},${e * 2.4}! ${(a + b) / 2},${e * 6}! ${b},${e * 6.6}!`, 0.7, K.shaftD);
    nP(m, `43,${e * 1.4} 37,${e * 5.4} 29,${e * 7} 22,${e * 6.4}! 28,${e * 3} 36,${e * 0.4}`, e < 0 ? K.beetle : K.beetleD);
  }
  nP(m, '33,0 37,-3.4 43,-3.6 47,-2 48.6,0 47,2 43,3.6 37,3.4', K.beetle);
  F(m, '33,0 48.6,0! 47,2 43,3.6 37,3.4', K.beetleD);
  nline(m, '49,0! 57,0!', 0.9, K.beetleD);
  nline(m, '43.4,-3.2 42.6,0 43.4,3.2', 0.5, K.shaftD);
  ring(m, 46.6, 0, 2.3, K.ruby);
}

const BUILD = 0.72; // người gầy
// Dáng lom khom: cổ chúi tới trước mà mặt chỉ cúi vừa, để vành mũ không dựng đứng lên
const NOD = [Math.cos(0.36), Math.sin(0.36)];
const make = (held) => (R) => {
  arm(R.armB, true);
  leg(R.legB, true);
  leg(R.legF, false);
  torso(R.T);
  belt(R.T);
  head(R.T, R.H, held ? (x, y) => R.H(x * NOD[0] - y * NOD[1], x * NOD[1] + y * NOD[0]) : R.H);
  // nắm vào cán gãy, bàn tay vẽ đè lên
  if (held) arrow((x, y) => R.armF.W((x * 0.985 - y * 0.17) / BUILD, 4 + (x * 0.17 + y * 0.985) / BUILD));
  arm(R.armF, false);
};

const rig = { build: BUILD, chest: 0.86, shoulder: 8, headScale: 0.76 };
export default {
  user: [
    { id: 'chariotRequiem', name: 'Chariot Requiem', draw: make(false), rig },
    { id: 'chariotArrow', name: 'Chariot Requiem cầm Mũi tên', draw: make(true), rig },
  ],
  items: [{ id: 'standArrow', name: 'Mũi tên Stand', draw: arrow, big: 6 }],
};
