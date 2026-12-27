// Khung ngựa dùng chung: Valkyrie (gyro.js), Slow Dancer (johnny.js). Ghi chú ngoại hình: design/ghi-chu/philadelphia.md.
// Không dùng ragdoll. horseRig(root, o) tính dáng rồi drawHorse vẽ; người cưỡi vẽ xen giữa qua các móc trong skin.
// root(u, v): u về phía trước, v lên trên, gốc trên mặt đất giữa bốn chân, trả về toạ độ màn hình chưa lật.
// o: run nhịp phi (radian, một vòng = STRIDE px đường đi); gait 0 đứng yên .. 1 phi hết cỡ; rear 0 .. 1 chồm lên hai chân sau;
//    now: ms, để thở, vẫy đuôi; nod: đầu cúi thêm (radian)
import { F, fold, P, L as line, dot as spot } from './common.js';
import { band, bone } from '../core.js';

export const STRIDE = 300;
// cỡ của hình đang vẽ (horseRig đặt): nét, chấm tròn và lông bay co theo cỡ này
let unit = 1;
export const L = (m, s, w, c, op) => line(m, s, w * unit, c, op);
export const dot = (p, r, c) => spot(p, r * unit, c);
const D = Math.PI / 180;
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => t * t * (3 - 2 * t);

// khung con xoay góc a (radian, ngược chiều kim đồng hồ) quanh điểm (x, y) của khung m
export const turn = (m, x, y, a = 0, s = 1) => {
  const [c, n] = [Math.cos(a) * s, Math.sin(a) * s];
  return (u, v) => m(x + u * c - v * n, y + u * n + v * c);
};

// Bốn chân: hông (hay vai), khớp cổ chân lúc đứng, tầm bước ra sau và ra trước, độ nhấc, lệch nhịp
const LEGS = {
  hindF: { hip: [-46, 94], rest: -73, back: -62, fore: 26, lift: 30, ph: 0.12, up: 45, low: 44, side: -1 },
  hindN: { hip: [-50, 94], rest: -81, back: -62, fore: 26, lift: 30, ph: 0, up: 45, low: 44, side: -1 },
  foreF: { hip: [50, 102], rest: 57, back: -34, fore: 50, lift: 38, ph: 0.58, up: 45, low: 39, side: 1 },
  foreN: { hip: [44, 102], rest: 45, back: -34, fore: 50, lift: 38, ph: 0.44, up: 45, low: 39, side: 1 },
};
const STAND = 20; // cổ chân cách đất bấy nhiêu lúc chống
const HOLD = 0.29; // phần của một nhịp chân còn chống đất

function step(l, t) {
  const k = (((t + l.ph) % 1) + 1) % 1;
  if (k < HOLD) return { u: mix(l.fore, l.back, k / HOLD), v: STAND, curl: Math.max(0, k / HOLD - 0.75) * 1.6 };
  const q = (k - HOLD) / (1 - HOLD);
  const up = Math.sin(Math.PI * q ** 0.8);
  return { u: mix(l.back, l.fore, smooth(q)), v: STAND + l.lift * up, curl: q < 0.3 ? mix(0.4, 1, q / 0.3) : Math.max(0, 1 - (q - 0.3) / 0.6) };
}

export function horseRig(root, o = {}) {
  const [p0, p1] = [root(0, 0), root(1, 0)];
  unit = Math.hypot(p1.x - p0.x, p1.y - p0.y);
  const px = unit;
  const g = o.gait || 0;
  const t = (o.run || 0) / (2 * Math.PI);
  const w = 2 * Math.PI * t;
  const now = o.now || 0;
  const R = o.rear || 0;
  const breath = Math.sin(now / 620) * (1 - g);
  // thân: nhấp nhô và chúc ngửa theo nhịp phi; chồm thì xoay quanh hông sau
  const bob = g * (Math.sin(w + 0.6) * 4 - 3) + breath * 0.7;
  const pitch = g * Math.sin(w + 2.4) * 4.5 * D;
  const S = turn(root, -52, 100 - R * 12, R * 54 * D);
  const B0 = (u, v) => S(u + 52, v - 100);
  const B = turn(B0, 0, 105 + bob, pitch);
  const body = (u, v) => B(u, v - 105);
  const legs = {};
  for (const [id, l] of Object.entries(LEGS)) {
    const s = step(l, t);
    const air = l.side > 0 ? R : 0;
    const rest = l.rest;
    const shift = g * (s.u - 4) * 0.3; // bả vai và hông trườn theo bước
    const hip = body(l.hip[0] + shift, l.hip[1]);
    let at = root(mix(rest, l.hip[0] + s.u, g), mix(STAND, s.v, g));
    if (R && l.side < 0) at = root(mix(rest, rest + 14, R), STAND);
    if (air) {
      const paw = body(l.hip[0] + (id === 'foreN' ? 50 : 36), id === 'foreN' ? 66 : 82); // chân trước co lên quẫy
      at = { x: mix(at.x, paw.x, air), y: mix(at.y, paw.y, air) };
    }
    const curl = Math.max(s.curl * g * (1 - R), air * 0.85);
    // hai khúc xương, gối trước gập ra trước, khuỷu sau gập ra sau
    let dx = at.x - hip.x;
    let dy = at.y - hip.y;
    let d = Math.hypot(dx, dy) || 1;
    const [A, C] = [l.up * px, l.low * px];
    const far = (A + C) * 0.998;
    if (d > far) {
      dx *= far / d;
      dy *= far / d;
      d = far;
    }
    const p = (d * d + A * A - C * C) / (2 * d);
    const h = Math.sqrt(Math.max(0, A * A - p * p)) * l.side;
    const knee = { x: hip.x + (dx / d) * p + (dy / d) * h, y: hip.y + (dy / d) * p - (dx / d) * h };
    const ank = { x: hip.x + dx, y: hip.y + dy };
    const base = (u, v) => ({ x: ank.x + u * px, y: ank.y - v * px });
    legs[id] = { side: l.side, U: bone(hip, knee, px), L: bone(knee, ank, px), F: turn(base, 0, 0, -curl * 100 * D), knee, ank, px };
  }
  const na = mix(50, 33, g) - (o.nod || 0) * 57 * 0.5 + breath * 1.2 + g * Math.sin(w + 3.6) * 5 - R * 6;
  const N = turn(body, 50, 118, na * D); // cổ: x dọc theo cổ, y về phía bờm
  const ha = -46 - na + mix(0, 16, g) - (o.nod || 0) * 57 * 0.5 - g * Math.sin(w + 3.6) * 3 - R * 14;
  const H = turn(N, 74, 2, ha * D); // đầu: x về phía mõm, y về phía trán
  return { root, body, legs, N, H, g, w, now, R, dir: o.dir ?? 1 };
}

const UP_F = '-11,-16 0,-22 11,-16 9.4,20 6.6,60 5.4,92 5.8,102 0,108 -5.8,102 -5,90 -7.4,56 -10.4,20';
const UP_H = '-18,-18 0,-26 16,-14 13.6,18 7.6,54 4.8,86 5.6,100 1,108 -7.4,106 -7,90 -9.4,54 -17,14';
const LOW = '-4.8,-4 0,-8 5.2,-4 5,10 3.7,28 3.5,72 4.8,92 4.8,102 0,108 -5.4,102 -5.2,90 -3.9,72 -4.1,28 -5,10';
const PAST = '-4.8,2 0,5 4.8,2 7.2,-5 11,-11.4! 2.6,-12.4! -1,-9 -5.4,-4';
const HOOF = '2.4,-11.6! 11,-10.6! 15.8,-20! 0.6,-20! 0.2,-15';

function leg(l, far, C, wrap) {
  const c = far ? C.far : C.coat;
  P(l.F, PAST, c);
  P(l.F, HOOF, far ? C.hoofB : C.hoof);
  P(l.L, LOW, c);
  P(l.U, l.side > 0 ? UP_F : UP_H, c);
  if (!far) {
    F(l.F, '2.4,-11.6! 5.4,-11.4! 4.4,-20! 0.6,-20! 0.2,-15', C.hoofB);
    F(l.U, l.side > 0 ? '-10.4,20 -7.4,56 -5,90 -5.8,102 -1,106 -1.4,86 -2.6,50 -4,16' : '-17,14 -9.4,54 -7,90 -7.4,106 -2,107 -2.4,86 -3.6,52 -7,14', C.dark);
    F(l.L, '-5,8 -4.1,28 -3.9,72 -5.2,90 -5.4,102 -1,106 -1.4,70 -1.2,24', C.dark);
    fold(l.U, l.side > 0 ? '4.6,12 3.6,44 2.6,74' : '6.4,10 4,42 2.2,72', 0.9, C.light);
  }
  wrap?.(l, far);
}

// skin: { coat, dark, far, light, line, hoof, hoofB, mane...; wrap(l, far), tail(R), hide(R), neck(R), head(R) }
// under: vẽ giữa chân xa và thân (chân bên kia của người cưỡi); over: vẽ sau khi xong ngựa
export function drawHorse(R, C, under) {
  const { body, legs, N, H } = R;
  C.tail(R);
  leg(legs.hindF, true, C, C.wrap);
  leg(legs.foreF, true, C, C.wrap);
  under?.();
  // tai xa
  P(H, '-1,11! 4,24 8,31! 11,21 8,11!', C.far);
  // cổ rồi thân
  P(N, '-22,30 6,26 30,19 54,16 76,15 84,4 74,-10 58,-9 36,-14 14,-23 -6,-30 -24,-20', C.coat);
  F(N, '74,-10 58,-9 36,-14 14,-23 -6,-30 -12,-20 12,-15 36,-7 58,-3 72,-4', C.dark);
  P(body, '-74,112 -72,126 -62,137 -46,141 -24,135 0,131 20,134 38,142 54,134 68,120 70,106 62,94 46,86 22,82 -4,82 -26,87 -42,92 -60,92 -71,100', C.coat);
  F(body, '-73,108 -64,103 -48,102 -30,96 -8,91 18,91 42,95 58,103 69,110 70,106 62,94 46,86 22,82 -4,82 -26,87 -42,92 -60,92 -71,100', C.dark);
  leg(legs.hindN, false, C, C.wrap);
  leg(legs.foreN, false, C, C.wrap);
  C.hide?.(R);
  // khối cơ mông và vai liền xuống chân
  fold(body, '-66,126 -56,133 -42,134', 1.1, C.light);
  fold(body, '30,128 38,112 56,104', 1, C.line);
  fold(body, '60,116 66,108 62,98', 0.8, C.line);
  C.neck?.(R);
  // đầu
  P(H, '-10,-4 -8,9 0,14 12,13 26,9 40,6.6 51,5.6 57,1.6 58,-4 54.6,-8 50,-9 48.6,-12.4 43,-13 36,-10.4 26,-11 16,-17 4,-18 -6,-13', C.coat);
  F(H, '-10,-4 -2,-7 10,-10 24,-6 38,-5.4 50,-7.4 54.6,-8 50,-9 48.6,-12.4 43,-13 36,-10.4 26,-11 16,-17 4,-18 -6,-13', C.dark);
  P(H, '41,6.4 51,5.6 57,1.6 58,-4 54.6,-8 50,-9 48.6,-12.4 43,-13 39,-11 42,-3', C.muzzle);
  dot(H(53, 0.6), 1.7, C.hole);
  fold(H, '54.4,-8 49,-7.4 44,-5.6', 0.7, C.hole);
  fold(H, '16,9 28,5.4 40,3.4', 0.8, C.light);
  C.head?.(R);
  // mắt ngựa: chấm sẫm có đốm sáng, mí trên
  F(H, '10.4,4.6 13.6,7 17.6,5.6 18.6,3 14.6,1.4', C.eye || '#1f1820');
  dot(H(15.4, 5.2), 0.8, '#f4efe4');
  // tai gần
  P(H, '-7,10! -4,22 -0.6,31! 4.6,22 4,11!', C.coat);
  F(H, '-4,12! -2.4,21 -0.8,27! 2,20 1.6,12!', C.ear);
}

// Dải lông bay (đuôi, bờm): điểm gốc p, hướng bay (radian, 0 là thẳng ra sau, dương là lên), dài n, rung theo giờ
export function lock(p, dir, n, w, sway, c) {
  const px = unit;
  const pts = [];
  for (let i = 0; i <= 4; i++) {
    const q = i / 4;
    const a = dir + Math.sin(sway - q * 2.6) * 0.34 * q;
    const last = pts[pts.length - 1] || p;
    pts.push(i ? { x: last.x - (Math.cos(a) * n * px) / 4, y: last.y - (Math.sin(a) * n * px) / 4 } : p);
  }
  band(pts, (t) => w * px * Math.sin(Math.PI * (0.22 + t * 0.78)) + 0.15, c, 0);
}

// Số ghi trên tấm vải: nét thẳng theo ô 6 x 10
const DIGIT = { 3: '0,10! 6,10! 2.6,6! 6,3.4 3.4,0 0,1.6', 6: '5.4,10 1.2,7 0,3 2,0 5,0.4 6,3.2 3.6,5.8 0.4,4', 9: '0.6,0 4.8,3 6,7 4,10 1,9.6 0,6.8 2.4,4.2 5.6,6', B: '0,0! 0,10! 4,10 5,7.6 3.6,5.4 0,5.2! 4.4,5 6,2.6 4.6,0 0,0!' };
export function number(m, x, y, s, k, w, c, dir = 1) { // dir -1: ngựa quay trái, lật chữ lại cho đọc xuôi
  const n = s.length * 8.4 - 2.4;
  [...s].forEach((d, i) => L((u, v) => m(x + (dir > 0 ? i * 8.4 + u : n - i * 8.4 - u) * k, y + v * k), DIGIT[d], w, c));
}
