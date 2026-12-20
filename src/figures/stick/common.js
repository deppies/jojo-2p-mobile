// Đồ nghề chung của phong cách Stick Nodes: màu phẳng, không viền, tay chân là ống tròn đều, mặt trống.
// Mỗi nhân vật một file trong thư mục này, gồm cả Stand và đồ vật của họ. Trang xem tự tìm file, không cần khai báo ở đâu nữa.
import { S, F, L, setEdge } from '../core.js';
export { rigOf, S, F, M, L, fold, dot, free, corner, lerp, add, hem } from '../core.js';

export const flat = (c) => (setEdge(c, c), c); // mép cùng màu: coi như không viền
export const lined = (c, e) => (setEdge(c, e), c); // khối có mép riêng để tách lớp
export const P = (m, s, c) => S(m, s, c, 0.25);
export const R0 = 7.6; // nửa bề ngang tay
export const ARM = `${-R0},0 -5.4,-19 0,-27 5.4,-19 ${R0},0! 7,100! 5,118 0,126 -5,118 -7,100!`;
export const LEG = '-10,0 -7,-19 0,-27 7,-19 10,0! 9,100! 6.4,117 0,124 -6.4,117 -9,100!';

export const HEART = '0,0.5! 0.3,0.92 0.72,0.9 1,0.45 0.72,-0.15 0,-1! -0.72,-0.15 -1,0.45 -0.72,0.9 -0.3,0.92';
export const HEARTD = '0,0.5! -0.3,0.92 -0.72,0.9 -1,0.45 -0.72,-0.15 0,-1! 0.3,-0.6 -0.4,0';
// trái tim tâm (x,y) bán kính r; ky: tỉ lệ trục dọc của khung (âm khi trục y hướng xuống)
export function heart(m, x, y, r, ky, c, d, hi) {
  const q = (u, v) => m(x + u * r, y + v * r * ky);
  P(q, HEART, c);
  F(q, HEARTD, d);
  if (hi) F(q, '0.3,0.66 0.6,0.7 0.8,0.4 0.5,0.36', hi);
}
// lọn tóc hình ngọn lửa: gốc hẹp, bụng phình, ngọn nhọn uốn về một bên
export function flame([bx, by, tx, ty, w, q = 0]) {
  const dx = tx - bx;
  const dy = ty - by;
  const n = Math.hypot(dx, dy);
  const at = (t, v) => `${(bx + dx * t - (dy / n) * v).toFixed(2)},${(by + dy * t + (dx / n) * v).toFixed(2)}`;
  return {
    body: `${at(-0.1, w * 0.4)}! ${at(0.22, w * 0.56 + q)} ${at(0.52, w * 0.42 + q * 1.5)} ${at(0.78, w * 0.12 + q * 1.1)} ${at(1, 0)}! ${at(0.8, -w * 0.18 + q)} ${at(0.52, -w * 0.46 + q * 1.5)} ${at(0.22, -w * 0.54 + q)} ${at(-0.1, -w * 0.4)}!`,
    dark: `${at(-0.1, w * 0.4)}! ${at(0.22, w * 0.56 + q)} ${at(0.52, w * 0.42 + q * 1.5)} ${at(0.78, w * 0.12 + q * 1.1)} ${at(1, 0)}! ${at(0.66, w * 0.14 + q * 1.3)} ${at(0.36, w * 0.26 + q * 1.2)} ${at(-0.1, w * 0.2)}!`,
    hi: `${at(0.2, -w * 0.26 + q)} ${at(0.48, -w * 0.26 + q * 1.5)} ${at(0.76, -w * 0.04 + q)}`,
  };
}

// ---------- Đồ vật ----------
// nét đều, bề rộng tính theo cỡ đồ vật
export const nline = (m, s, w, c) => { const a = m(0, 0); const b = m(1, 0); L(m, s, w * Math.hypot(b.x - a.x, b.y - a.y), c); };
export const nP = (m, s, c) => S(m, s, c, 0.2);
// hình tròn bán kính r trong khung m
export const ring = (m, x, y, r, c) => F((u, v) => m(x + u * r, y + v * r), '0,1 0.71,0.71 1,0 0.71,-0.71 0,-1 -0.71,-0.71 -1,0 -0.71,0.71', c);
