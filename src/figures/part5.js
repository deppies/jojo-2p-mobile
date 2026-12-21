// Phần 5: Secco (mặc Oasis trên người). Sale và Chariot Requiem đã chuyển sang phong cách mới: stick/sale.js, stick/requiem.js.
import { S, F, L, fold, dot, muscles, tone, sh, hi, setEdge } from './core.js';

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
