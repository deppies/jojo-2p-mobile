// Phần 5: Chariot Requiem, Secco (mặc Oasis trên người). Sale đã chuyển sang phong cách mới: stick/sale.js.
import { S, F, L, fold, dot, muscles, tone, sh, hi, setEdge } from './core.js';
import { px, standArrow } from './props.js';

// ---------- Chariot Requiem ----------
const CR = { k: '#1c1a2a', d: '#110f1b', v: '#9e91e0', m: '#57508a', w: '#d6d0fa' };
setEdge(CR.k, '#7f74c0');
setEdge(CR.d, '#6a60a6');
export const chariotRequiem = {
  skin: CR.k, torso: CR.k, hips: CR.k, uArm: CR.k, fArm: CR.k, hand: CR.k, thigh: CR.k, foot: CR.k,
  build: 1.06, chest: 1.2, scale: 1.03, noEar: true, sleeve: true, shoulder: 9,
  thighPath: '0,-12 10,-8 14,14 12,46 7.4,92 0,104 -7,92 -11,56 -14.6,20 -12,-8', // hông rộng, gối thon
  arm: ({ U, L: B, W }, back, c) => {
    const v = c(CR.v);
    const m = c(CR.m);
    fold(U, '-6,24 -4,56 -5.6,90', 0.9, v);
    fold(U, '6.6,34 3,52 6,66 3.4,84', 0.7, v);
    fold(U, '2,30 -1,50 1.6,76', 0.5, m);
    // đĩa tròn lớn trên vai, nhiều vành như lốc xoáy
    const D = (r, cc, lw) => S((x, y) => U(x * r * 0.97, -2 + y * r * 3.2), '-1,0 -0.71,0.71 0,1 0.71,0.71 1,0 0.71,-0.71 0,-1 -0.71,-0.71', cc, lw);
    D(12.4, c(CR.k), 1.4);
    D(9.6, m, 0.8);
    D(8, c(CR.k), 0.6);
    const O = (x, y) => U(x, -2 + y * 3.2);
    fold(O, '-7,-2 -5.6,5.4 0,7.4 5,5', 1, v);
    fold(O, '7,2 5.4,-5 0,-7 -4,-5.4', 0.9, v);
    fold(O, '-4.4,1 -2,4.4 3,3.4', 0.7, c(CR.w));
    S(O, '-2.6,0 0,2.4 2.6,0 0,-2.4', CR.d, 0.8);
    S(U, '-6,88 0,82 6.4,88 5.4,100 0,108 -5.6,100', c(CR.k), 0.9); // khớp khuỷu
    fold(B, '-4.6,14 -2.6,44 -4,78', 0.8, v);
    fold(B, '5.4,18 2.6,42 4,70', 0.7, v);
    L(B, '-4.4,82 0,85 4.2,81', 0.9, v);
    for (const x of [-2.6, 0, 2.6]) fold(W, `${x},8 ${x},5 ${x - 0.4},2`, 0.5, v);
  },
  leg: ({ U, L: B, F: Ft }, back, c) => {
    const v = c(CR.v);
    const m = c(CR.m);
    fold(U, '-12,16 -8,46 -5,88', 1, v);
    fold(U, '10,20 7.6,46 5.4,82', 0.9, m);
    fold(U, '4,10 0,34 3,60 0,86', 0.6, m);
    F(U, '1,80! 4.6,92! 1.6,106! -1.6,92!', v); // mảnh sáng ở gối
    fold(B, '4.6,12 2,40 3,76', 0.9, v);
    fold(B, '-6.4,20 -5.4,50 -3.6,80', 0.7, m);
    F(B, '0,10! 3,20! 0,34! -1.6,20!', m);
    S(B, '-5.4,78 5,77 5.4,89 -5.6,90', c(CR.k), 0.9); // nẹp cổ chân
    L(B, '-5,82 5,81', 0.6, v);
    fold(Ft, '3,-3 9,1 15,3.6', 0.8, v);
    F(Ft, '-6,7.4! 18,7.4! 18.3,6.2! -6.3,6.2!', m);
  },
  body: ({ T }) => {
    const v = CR.v;
    fold(T, '-12,47 -4,42 3,45 13,43', 1.1, v); // đường viền ngực áo giáp
    fold(T, '-11,36 -5,31 3,35 8,30 13,35', 1.2, v);
    fold(T, '-6,42 -3,38 -6,34', 0.6, CR.m);
    fold(T, '6,42 9,39 7,35', 0.6, CR.m);
    fold(T, '0,26 5,27 8.6,20 7,13', 1, v); // nét cong quanh bụng
    fold(T, '-6,24 -2,19 -4,12', 0.7, CR.m);
    fold(T, '-9,20 -7,12 -9.6,7', 0.8, v);
    fold(T, '3,22 1,16 3,10', 0.5, CR.m);
  },
  mid: ({ T }) => {
    S(T, '-13,6 -2,9 12.6,4 12.4,-0.4 -2,3.6 -13,1', CR.k, 1.1); // đai xéo treo khuyên giọt nước
    L(T, '-12.6,5 -2,8 12.4,3', 0.8, CR.v);
    for (const [x, y] of [[-10.6, 2.4], [-6, 4.4], [-1.2, 5], [3.6, 3.4], [8, 1.4], [11.6, 0]]) {
      S(T, `${x - 1.5},${y - 3} ${x},${y} ${x + 1.5},${y - 3} ${x},${y - 6.6}`, CR.v, 0.4);
      F(T, `${x - 0.7},${y - 3.2} ${x},${y - 1.6} ${x + 0.7},${y - 3.2} ${x},${y - 5}`, CR.d);
    }
  },
  hair: ({ H }) => {
    const v = CR.v;
    fold(H, '-5,-7 0,-11 2.4,-16', 0.9, v); // đường hàm
    fold(H, '11.6,-4 9.4,-11 6.6,-16', 0.7, v);
    fold(H, '1.6,-1 4.4,-2.4 7,-1', 0.6, CR.m);
    F(H, '2.6,-3! 5,-3! 3.8,-9!', v); // dấu nhọn dưới mắt
    // mũ rộng vành, chỏm có mảnh gập cong vút ra trước
    S(H, '-13,8 -12,18 -6,24 4,24.6 11,20 13,10 6,7', CR.k);
    for (const s of ['-8,11 -7,17 -3,21', '-2,10 0,16 -1,21', '4,10 6,15 4,21', '9,11 10,15 8,19']) fold(H, s, 0.6, CR.m);
    S(H, '-17,3 -12,10.6 0,9.6 13,9 29,-0.6! 16,-0.6 4,1.6 -8,-0.4', CR.k, 1.2); // vành mũ nhọn về trước
    F(H, '-14,3.4 -4,3.6 6,4 28,-0.5! 16,-0.6 4,1.6 -8,-0.4', CR.d);
    fold(H, '-14,6 0,7.6 14,6.4 27,-0.2', 1, v);
    S(H, '-14.4,6 -17.4,17 -11,29 2,32.6 19,33.6! 8,26.6 -2,23 -7,15 -8.4,7', CR.k, 1.2); // mảnh gập lưỡi liềm
    fold(H, '-14.6,10 -13,22 -2,29.4 14,32.6', 1.3, v);
    fold(H, '-11,10 -9,19 -1,25', 0.8, CR.m);
  },
  collar: ({ T }) => {
    fold(T, '-7,55 1,50 9,55', 1, CR.v);
    fold(T, '-2,56 2,44 7,56', 0.5, CR.m);
  },
};
// Chariot Requiem giữ mũi tên Stand trên tay
export const chariotArrow = { ...chariotRequiem, heldF: ({ armF }) => standArrow(px(armF.W(0, 3), 0.35, 0.9)) };

// ---------- Secco mặc Oasis ----------
const SC = { k: '#aba257', d: '#7d753a', red: '#e0582f', blue: '#3a93bd', skin: '#eab892', stud: '#c9c27a' };
// mũi khâu: sợi chỉ to vắt ngang đường may
const stitch = (m, pts, c, ky = 1) => {
  for (const [x, y, a] of pts) {
    const dx = Math.cos(a) * 2.6;
    const dy = Math.sin(a) * 2.6 * ky;
    const s = `${(x - dx).toFixed(2)},${(y - dy).toFixed(2)} ${(x + dx).toFixed(2)},${(y + dy).toFixed(2)}`;
    L(m, s, 2.2, tone(c, 0.6));
    L(m, s, 1.5, c);
  }
};
export const secco = {
  skin: SC.k, torso: SC.k, hips: SC.k, uArm: SC.k, fArm: SC.k, hand: SC.k, thigh: SC.k, foot: SC.k,
  build: 1.0, chest: 1.1, noEar: true,
  shoe: '-5,-7! 4.2,-7! 8,0 14,2 18.6,3.4 20,6 18.6,7.4! -6,7.4! -6.6,1',
  arm: ({ U, L: B, W }, back, c) => {
    const r = c(SC.red);
    L(U, '1,-8 3,30 1,64 2,98', 0.7, c(SC.d));
    stitch(U, [[2, 8, 0.3], [3, 26, 0.3], [2.4, 44, 0.3], [1.4, 62, 0.3], [1.8, 80, 0.3]], r, 3.4);
    L(B, '1,0 2,40 1,90', 0.7, c(SC.d));
    stitch(B, [[1.6, 14, 0.3], [2, 32, 0.3], [1.8, 50, 0.3]], r, 3.4);
    for (const y of [74, 84]) L(B, `-4.8,${y} 0,${y + 3} 4.8,${y - 1}`, 1.5, r); // chỉ quấn cổ tay
    for (const [x, y] of [[-3.2, 4.4], [-0.6, 5.4], [2, 5.2], [4.2, 3.8]]) { // đinh tròn trên khớp ngón
      dot(W(x, y), 1.4, c(SC.stud), 0.8);
      dot(W(x, y), 0.6, c(SC.d));
    }
  },
  leg: ({ U, L: B, F: Ft }, back, c) => {
    const r = c(SC.red);
    L(U, '2,-6 4,40 2,98', 0.7, c(SC.d));
    stitch(U, [[3, 14, 0.3], [3.8, 30, 0.3], [3.8, 46, 0.3], [3.2, 62, 0.3], [2.4, 78, 0.3]], r, 2.8);
    L(B, '1,0 2,50 1,98', 0.7, c(SC.d));
    stitch(B, [[1.4, 16, 0.3], [2, 34, 0.3], [1.8, 52, 0.3], [1.2, 70, 0.3]], r, 2.8);
    fold(U, '7.6,28 6,50 6.4,74', 0.8, sh(c(SC.k)));
    for (const x of [13.4, 16.4]) fold(Ft, `${x},2.8 ${x + 0.6},5 ${x},7`, 0.5, c(SC.d)); // ngón chân bó trong vải
  },
  body: ({ T }) => {
    muscles(T, SC.d, 0.9);
    S(T, '-5,33.4 2,31 10,33.4 10.4,29 2,26.6 -5.4,29', SC.skin, 0.8); // khe hở trước ngực
    stitch(T, [[-3.4, 31, 1.2], [0.2, 29.6, 1.2], [3.8, 29.4, 1.9], [7.4, 30.4, 1.9]], SC.red);
    stitch(T, [[5, 43.6, 1.1], [8.2, 42.6, 1.1], [-8, 44, 0.2], [-8.4, 38, 0.2], [-8, 22, 0.2], [-7.4, 15.6, 0.2], [-8, 9, 0.2]], SC.red);
    stitch(T, [[4, 15, 1.2], [7, 15, 1.2]], SC.red);
  },
  hair: ({ H }) => {
    const k = SC.k;
    // mũ trùm kín đầu, chỉ hở khe mắt
    S(H, '-12,-2 -13.6,6 -11,15 -3,19.6 6,18.6 12.4,12.6 13.8,4 13,-4 10.6,-12 6.5,-16.6 2.5,-16 -3.5,-12.5 -8,-8', k);
    F(H, '-12,-2 -13.6,6 -11,15 -5,18.8 -8,8 -5,-4 1,-12 6.5,-16.6 2.5,-16 -3.5,-12.5 -8,-8', sh(k));
    F(H, '2,16.6 8,14 10,9 5,11', hi(k), 0.8);
    S(H, '-5,3.4 4,4.8 13.6,3 13.2,-3.4 4,-3.4 -4,-2.4', SC.skin, 0.9);
    F(H, '-5,3.4 4,4.8 13.6,3 13.5,1 4,2.6 -4.8,1', sh(sh(SC.skin)));
    for (const s of ['-3,5.4 -3.6,0 -2.4,-5', '-0.4,5.8 -1,0.4 0.2,-5.2', '8.4,6.6 5.6,0.6 3.6,-5.4', '11.4,5.2 11.4,0 10.2,-5.6']) { // chỉ xanh vắt qua khe mắt
      L(H, s, 1.9, tone(SC.blue, 0.55));
      L(H, s, 1.2, SC.blue);
    }
    for (const [x, y] of [[-3, 5.6], [-0.4, 6], [8.6, 6.8], [11.4, 5.4], [-2.4, -5.2], [0.2, -5.4], [3.6, -5.6], [10.2, -5.8]]) dot(H(x, y), 0.8, SC.d);
    stitch(H, [[-5.4, 12.6, 1.3], [-2.2, 13.6, 1.3], [7.6, 13, 0.1], [9.6, 9.4, 0.1], [-9.4, 4, 0.4], [-9, -1, 0.4]], SC.red);
    fold(H, '-3,-10 3,-9 9,-11', 0.7, SC.d);
  },
  collar: ({ T }) => {
    fold(T, '-6,57 1,53.4 8,57', 0.9, SC.d);
    stitch(T, [[-3, 56.4, 1.4], [0.6, 54.8, 1.4], [4.4, 55.8, 1.4]], SC.red);
  },
};
