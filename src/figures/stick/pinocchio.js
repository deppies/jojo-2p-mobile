// Pinocchio (Phần 6, Bohemian Rhapsody): con rối gỗ cỡ đứa trẻ. Nhân vật phụ đi trên map (src/stages/fables.js), không chọn được.
// Theo màu anime tập 25-26. Ghi chú ngoại hình: design/ghi-chu/bohemian.md.
// Tư thế có thêm: p.nose = mũi dài bao nhiêu px, p.noseA = mũi chếch bao nhiêu so với mặt (radian, dương là chúc xuống).
import { F, L, dot, fold, flat, P, ring } from './common.js';

const K = {
  wood: flat('#dca963'), woodB: flat('#b9854e'), woodD: '#b9854e', woodL: '#eec688', grain: '#a8743f', joint: flat('#c8935a'), pin: '#7c5230',
  vest: flat('#fbe136'), vestD: '#d8b41e', hat: flat('#2250c3'), hatD: '#183a95', dot: '#f4d23c', rim: flat('#e83344'), ball: flat('#4d6fdc'),
  pant: flat('#2f8f6a'), pantB: flat('#1f6a4e'), pantD: '#1f6a4e',
};
const TUBE = '-6.2,0 -4.4,-17 0,-24 4.4,-17 6.2,0! 5.6,100! 4,115 0,122 -4,115 -5.6,100!';
const grain = (m, far) => {
  for (const y of [22, 48, 74]) fold(m, `-5,${y} 0,${y + 6} 5,${y - 1}`, 0.6, far ? K.pin : K.grain);
};

function arm({ U, L: B }, far) {
  const c = far ? K.woodB : K.wood;
  P(B, TUBE, c);
  P(U, TUBE, c);
  if (!far) {
    F(U, '-6.2,0 -4.4,-17 -2,-22 -3,40 -3,117 -4,115 -5.6,100!', K.woodD);
    F(B, '-6.2,0 -4.4,-17 -2,-22 -3,40 -3,117 -4,115 -5.6,100!', K.woodD);
  }
  grain(U, far);
  grain(B, far);
  // khớp bi ở khuỷu và cổ tay
  dot(U(0, 100), 5.2, far ? K.woodB : K.joint);
  dot(U(0, 100), 1.6, K.pin);
  L(B, '-5,88! 5,88!', 1.1, K.pin);
}

function leg({ U, L: B, F: Ft }, far) {
  const c = far ? K.woodB : K.wood;
  P(Ft, '-7,-9! 5,-9! 9,-3 17,0 22,5 21,10! -8,10! -8.6,1', c);
  if (!far) F(Ft, '-8,6! 21.6,6! 21,10! -8,10!', K.woodD);
  P(B, TUBE, c);
  if (!far) F(B, '-6.2,0 -4.4,-17 -2,-22 -3,40 -3,117 -4,115 -5.6,100!', K.woodD);
  grain(B, far);
  P(U, '-9,0 -6,-19 0,-26 6,-19 9,0! 9.6,62! 0,66 -9.6,62!', far ? K.pantB : K.pant); // quần cộc
  P(U, '-5.6,64! 5.6,64! 5.4,100! 0,114 -5.4,100!', c);
  if (!far) F(U, '-9,0 -6,-19 -3,-25 -4,20 -4,65! -9.6,62!', K.pantD);
  dot(U(0, 101), 5.6, far ? K.woodB : K.joint);
  dot(U(0, 101), 1.7, K.pin);
}

function torso(T) {
  P(T, '-9,56! 9,56! 13,48 12,30 9.6,14 11,2 9,-8 -9,-8 -11,2 -9.4,14 -11.6,30 -12.6,48', K.wood);
  F(T, '-9,56! -4,56! -5,30 -4,10 -5,-8 -9,-8 -11,2 -9.4,14 -11.6,30 -12.6,48', K.woodD);
  // ngực và bụng gỗ đẽo
  fold(T, '-3,36 3,31 9.6,35', 0.9, K.grain);
  L(T, '-2,14 3,24 8,14', 1, K.grain);
  fold(T, '3,46 3.4,38 3,32', 0.7, K.grain);
  P(T, '-11.6,6! 11,6! 10.6,-8 -10.6,-8', K.pant);
  F(T, '-11.6,6! -5,6! -5,-8 -10.6,-8', K.pantD);
  // áo gi lê vàng mở ngực
  P(T, '-9.4,57! -4,57! -3.4,40 -5,22 -4,9! -11.4,9! -12.6,30 -14.2,48', K.vest);
  F(T, '-9.4,57! -7.4,57! -8.6,40 -8,9! -11.4,9! -12.6,30 -14.2,48', K.vestD);
  P(T, '9.4,57! 6.4,56! 9,40 8,22 8.4,9! 11.4,9! 12.8,30 14,48', K.vest);
}

function head(R) {
  const { T, H, pose } = R;
  P(T, '-3.6,54! 4,54! 4,66! -3.6,66!', K.woodB);
  P(H, '0,15.6 9.6,13.4 14.4,5 13.6,-4 9,-12.6 2,-16.6 -6,-13 -12.4,-6 -14.4,3 -9.6,12', K.wood);
  F(H, '0,15.6 -9.6,12 -14.4,3 -12.4,-6 -6,-13 0,-16 -5,-8 -7.6,3 -4,12', K.woodD);
  fold(H, '2,9 7,11 11.6,8.4', 0.7, K.grain);
  for (const [x, y] of [[6, -4], [8, -6], [4.6, -6.6]]) dot(H(x, y), 0.7, K.grain); // tàn nhang
  // tai nhọn vểnh ra sau
  P(H, '-5,3! -9,6 -15,9.6 -22.6,13!  -19,4 -13,-3 -6,-4!', K.wood);
  F(H, '-7,2! -12,4.6 -19,9.4! -16,3 -11,-1.4', K.woodD);
  // mũ chóp xanh chấm vàng, vành đỏ lượn sóng, quả bông
  P(H, '-13.4,9.4! -9,19 -7.4,27 -13,35.4! -4,32.6 6,25.6 12,17 14,9!', K.hat);
  F(H, '-13.4,9.4! -9,19 -7.4,27 -13,35.4! -8,33.8 -3.4,25 -5,16 -7,10!', K.hatD);
  for (const [x, y, r] of [[-1, 16, 1.7], [6, 15.4, 1.7], [2, 22.4, 1.6], [-5, 28.6, 1.3], [9.6, 11.4, 1.2]]) dot(H(x, y), r, K.dot);
  P(H, '-15,11.4 -11,13 -7.6,11 -3.6,13.2 0,11 4,13.2 8,11 12,12.8 15.6,10.6 15,6.6 11,8.4 7,6.8 3,8.6 -1,6.8 -5,8.6 -9,6.8 -13.6,8', K.rim);
  dot(H(-13.4, 36.4), 3.6, K.ball);
  // mũi gỗ: bình thường ngắn, nói dối thì bắn dài ra
  const len = (pose.nose ?? 16) / R.k;
  const a = pose.noseA || 0;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const N = (x, y) => H(11.6 + x * len * c + y * s, -0.6 - x * len * s + y * c);
  P(N, '0,3.8! 0.5,2.6! 1,0.4! 1,-0.6! 0.5,-2.4! 0,-3.4!', K.wood);
  F(N, '0,-0.8! 0.5,-1! 1,-0.4! 1,-0.6! 0.5,-2.4! 0,-3.4!', K.woodD);
  for (const x of [0.22, 0.42, 0.62, 0.8]) L(N, `${x},${2.8 - x * 1.6}! ${x + 0.02},${-2.6 + x * 1.4}!`, 0.7, K.grain);
}

function pinocchio(R) {
  arm(R.armB, true);
  leg(R.legB, true);
  leg(R.legF, false);
  torso(R.T);
  head(R);
  arm(R.armF, false);
}

const S = 0.66;
export default {
  user: { id: 'pinocchio', name: 'Pinocchio', draw: pinocchio, rig: { scale: S, build: 0.86, chest: 0.94, shoulder: 9, headScale: 1.3, headGap: 25 * S } },
  items: [],
};
