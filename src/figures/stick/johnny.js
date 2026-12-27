// Johnny Joestar trên ngựa Slow Dancer (Steel Ball Run), màu manga. Chỉ đi ở nền xa của map PHILADELPHIA SEASIDE.
// Ghi chú đối chiếu: design/ghi-chu/philadelphia.md. Khung ngựa và các mục của o: horse.js. Thêm: haze (ngả màu trời cho xa).
import { F, fold, flat, P, ARM, ring } from './common.js';
import { begin, flip, band, rigOf, star } from '../core.js';
import { L, dot, drawHorse, horseRig, lock, number, turn } from './horse.js';

const V = { // Slow Dancer
  coat: flat('#d3dbe0'), dark: '#aab6c0', far: flat('#93a0ac'), light: '#f0f4f5', line: '#8896a3', muzzle: flat('#a5b0ba'), hole: '#454d58', ear: '#6b7682', eye: '#1f232c',
  hoof: flat('#6f7682'), hoofB: flat('#535a66'), spot: flat('#5d6773'), mane: flat('#e3cf8c'), maneD: flat('#bda35c'), maneH: '#f7ecc0',
  lea: flat('#a8713c'), leaD: '#7b4f27', sad: flat('#94602f'), sadD: '#6b431f', sadH: '#c08a50', cloth: flat('#6cc3cf'), clothD: '#4397a8', num: '#1f5f74', disc: flat('#dfe3ea'), discD: '#8c95a5',
};
const K = { // Johnny
  skin: flat('#e6b78e'), skinD: '#c79268', skinB: flat('#bd8a63'), hair: flat('#e6cf80'), hairD: flat('#bb9f52'), hairH: '#f8ecb4',
  cl: flat('#a3cbe6'), clD: '#74a3c9', clB: flat('#5f8cb3'), clH: '#cfe6f4', cov: flat('#8ea9e2'), covD: '#6480bf', covH: '#b9cbf3', star: '#ee9cc4', starD: '#b06f9f', blk: '#2b3448', pur: flat('#a07fd0'), purD: '#7656a8', purB: flat('#7656a8'),
  gold: flat('#e8b440'), goldD: flat('#a87a20'), fea: flat('#f0b552'), feaD: flat('#2a2230'), boot: flat('#3f4a68'), bootB: flat('#2d3650'), bootH: '#66739a',
};

const slow = {
  ...V,
  tail({ body, g, now, w, R }) {
    const p = body(-70, 128);
    const lift = g * 0.12 - (1 - g) * 1.15 - R * 0.3;
    const s = g ? w : now / 700;
    lock(p, lift - 0.14, 82, 10, s, V.maneD);
    lock(p, lift + 0.12, 74, 9, s + 0.5, V.mane);
    lock(p, lift, 78, 2.6, s + 0.2, V.maneH);
  },
  hide({ body, dir }) {
    // đốm sẫm của ngựa Appaloosa ở mông và lưng
    for (const [x, y, a, r] of [[-66, 121, 0.4, 3.4], [-58, 130, 1.2, 3], [-56, 116, 0.2, 4], [-47, 133, 0.7, 3.2], [-64, 108, 1.4, 2.8], [-49, 105, 0.5, 3.6], [-44, 121, 1.1, 2.6], [-57, 98, 0, 2.6], [-52, 88, 0.8, 2.4], [22, 104, 0.6, 2.6], [31, 93, 1.2, 2.2], [40, 112, 0.2, 2.6], [50, 99, 0.9, 2.4], [28, 122, 0.3, 2]]) {
      const q = turn(body, x, y, a, r);
      F(q, '-1.4,0 -0.4,0.8 1,0.7 1.4,-0.2 0.4,-0.9 -0.8,-0.7', V.spot);
    }
    P(body, '-58,135! 6,131! 8,99! -57,102!', V.cloth);
    F(body, '-58,135! -51,134.6! -50,101.7! -57,102!', V.clothD);
    number(body, -46, 111.5, '939', 1.05, 1.9, V.num, dir);
    P(body, '6,120! 12,120! 14,83! 8,82!', V.lea);
  },
  neck({ N, body, g, now, w }) {
    for (const [x, y, r] of [[8, 4, 2.4], [22, -8, 2], [34, 2, 1.8], [2, -14, 2.2]]) F(turn(N, x, y, x, r), '-1.4,0 -0.4,0.8 1,0.7 1.4,-0.2 0.4,-0.9 -0.8,-0.7', V.spot);
    // đai ngực có đĩa tròn
    L(body, '6,124 32,110 60,102', 3.4, V.lea);
    L(body, '60,102 58,118 48,134', 3, V.lea);
    // bờm dài buông một bên cổ, phi thì tung ra sau
    const s = g ? w : now / 640;
    const fall = -1.25 + g * 1.15;
    for (let i = 0; i < 8; i++) lock(N(8 + i * 9.6, 25 - i * 1.5), fall + (i % 3) * 0.14, 31 + (i % 2) * 6, 6.4, s + i * 0.35, i % 2 ? V.mane : V.maneD);
    for (let i = 0; i < 4; i++) lock(N(20 + i * 16, 23 - i * 2), fall + 0.1, 27, 1.2, s + i * 0.7, V.maneH);
    dot(body(60, 102), 5.4, V.discD);
    dot(body(60, 102), 4.2, V.disc);
  },
  head({ H, g, now, w }) {
    // dây cương nâu
    L(H, '40,6.6! 37,-2 38,-11!', 2.2, V.lea);
    L(H, '-4,11! 2,0 6,-16', 2.2, V.lea);
    L(H, '4,-6! 20,-5 37,-3!', 1.8, V.lea);
    L(H, '3,12.6! 14,-5!', 1.8, V.lea);
    dot(H(39, -8), 2.8, V.disc);
    dot(H(39, -8), 1.5, V.coat);
    const s = g ? w * 2 : now / 500;
    for (const [x, d, n, c] of [[2, 0.1, 22, V.maneD], [6, -0.2, 20, V.mane], [9, 0.3, 17, V.mane]]) lock(H(x, 13), d + g * 0.2, n, 4, s + x, c);
    lock(H(11, 12), -2.5 + g * 1.7, 20, 3.6, s, V.mane);
    lock(H(7, 12.4), -1.9 + g * 1.4, 18, 3, s + 1, V.maneD);
  },
};

function saddle({ body }) {
  P(body, '-34,151 -30,152 -25,144 -12,138 6,139 14,146 18,146 18,134 6,126 -18,126 -31,133 -36,143', V.sad);
  F(body, '-36,143 -31,133 -18,126 6,126 18,134 18,138 4,132 -16,132 -28,138 -32,150', V.sadD);
  fold(body, '-24,142 -10,136 6,137', 1, V.sadH);
}

// tấm phủ xanh đầy sao hồng vắt trên cuộn da nâu, buộc trước yên
function roll({ body }) {
  P(body, '12,150 16,160 28,163 40,158 46,147 44,133 36,125 22,126 13,136', V.sad);
  F(body, '13,136 22,126 36,125 44,133 45,140 34,132 22,133 14,142', V.sadD);
  P(body, '9,146! 12,158 20,166 32,167 43,160 49,148 48,138! 43,141! 38,137! 32,141! 26,137! 20,141! 15,138!', K.cov);
  F(body, '9,146! 12,158 20,166 23,166.6 17,157 16,149 17,139.4! 15,138!', K.covD);
  F(body, '26,164.6 33,165 41,159 45,151 38,157', K.covH);
  for (const [x, y, r] of [[21, 157, 3.2], [31, 160, 3], [27, 149, 3.4], [38, 151, 3.2], [43, 144, 2.6], [34, 143.4, 2.4], [18, 146.4, 2.4]]) star(body, x, y, r, K.star);
  for (const q of ['16,163! 23,150 22,126!', '39,163! 43,148 40,128!']) L(body, q, 2, V.lea);
}

const LEG = '-10.4,0 -7.6,-19 0,-27 7.6,-19 10.4,0! 9,100! 6.4,117 0,124 -6.4,117 -9,100!';
// hai chân liệt gập ép vào sườn ngựa, không đặt lên bàn đạp
function leg({ U, L: B, F: Ft }, far) {
  const c = far ? K.clB : K.cl;
  P(Ft, '-5.6,-12! 5,-12! 6,-3 11,0 17,3.4 20,6.6! 19,8.4! -6.4,8.4! -7,0', far ? K.bootB : K.boot);
  if (!far) fold(Ft, '6,1 11,3.4 17,5.4', 0.8, K.bootH);
  P(B, '-9.4,0 -7,-19 0,-27 7,-19 9.4,0 8.6,50 9.6,96! 0,100 -9.6,96! -8.8,50', c);
  P(U, LEG, c);
  if (far) return;
  F(U, '-10.4,0 -7.6,-19 -3,-24 -4,20 -2,60 -3,104 -9,100!', K.clD);
  F(B, '-9.4,0 -3,-4 -3,40 -4,98! -9.6,96! -8.8,50', K.clD);
  F(U, '8.8,80! 1,92 -5,84! 0,99 9,94!', K.clD);
  for (const [m, l] of [[U, [[3, 12], [-4, 34], [4.4, 52], [-3, 72]]], [B, [[3, 22], [-4, 44], [4, 64], [-3, 84]]]]) {
    for (const [x, y] of l) star((a, b) => m(a, b * 2.8), x, y / 2.8, 2.6, K.star);
  }
}
function arm({ U, L: B }, far) {
  const s = far ? K.skinB : K.skin;
  P(B, ARM, s);
  P(U, ARM, s);
  if (!far) {
    F(U, '-7.6,30! -3,30! -2,60 -3,104 -7,104!', K.skinD);
    F(B, '-7.6,0 -2,-8 -3,30 -2.6,60! -7.2,60!', K.skinD);
  }
  // băng cổ tay xanh có vạch đen
  P(B, '-8.4,52! 8.4,50! 8,92! -8,94!', far ? K.clB : K.cl);
  if (!far) {
    F(B, '-8.4,52! -3,51.4! -3,93.4! -8,94!', K.clD);
    for (const y of [59, 85]) L(B, `-8.2,${y + 1}! 8.2,${y - 1}!`, 1.8, K.blk);
    for (const [x, y] of [[1, 106], [-3, 113], [3.4, 114]]) star((a, b) => B(a, b * 3.5), x, y / 3.5, 1.7, '#f0d66a'); // sao trên bàn tay (Tusk)
  }
  // tay áo ngắn, gấu lót tím
  P(U, '-10,40! 0,46 9.6,38! 9.4,50! 0,58 -9.6,52!', far ? K.purB : K.pur);
  P(U, '-10.8,40! -12,4 -9,-20 0,-31 9,-22 12,2 10.6,38! 0,46', far ? K.clB : K.cl);
  if (!far) {
    F(U, '-10.8,40! -12,4 -9,-20 -3,-29 -5,0 -4,43', K.clD);
    fold(U, '8,12 1,20 -5,16', 0.7, K.clD);
  }
}
function torso(T) {
  P(T, '-13,8! 13,8! 11.4,-4 4,-10 -5,-10 -12,-4', K.cl);
  P(T, '-12.4,51 -6,57.4 7,57.4 13.4,51 14.4,41 12,27 11,2! -11,2! -11.6,26 -14.4,40', K.cl);
  F(T, '-12.4,51 -9,54 -8,38 -6.4,22 -7,2! -11,2! -11.6,26 -14.4,40', K.clD);
  F(T, '4,48 10,47 12,41 9,38 4,40', K.clH);
  for (const s of ['12,24 6,20 0,22', '11.4,15 4,11 -3,14', '11,8 5,5 -2,7']) fold(T, s, 0.8, K.clD);
  // vạch đen chữ U trước ngực
  L(T, '-3,56! -2,37! 13.6,36!', 2.4, K.blk);
  L(T, '9.6,54! 9.4,36.4!', 2.2, K.blk);
  P(T, '-6,50! 6,50! 5.6,66! -5.4,66!', K.skinB);
  P(T, '-9,52 -8,61 0,58.6 8,60 10,53 1,50', K.pur); // cổ áo lót tím
  F(T, '-9,52 -8,61 -4,59.6 -4,51', K.purD);
}
function head(H, wind, s) {
  const drop = -0.4 - 0.9 * (1 - wind);
  lock(H(-9, -1), drop, 34, 8, s, K.hairD);
  lock(H(-10, -7), drop - 0.2, 28, 6, s + 0.6, K.hairD);
  P(H, '0,15.4 10,11.6 14.6,2 13.8,-7 8,-14.8 0,-16 -8.6,-13 -14,-5 -14.6,3 -10,11.6', K.skin);
  F(H, '-12,-6 -6,-7 0,-12 8,-14.8 0,-16 -8.6,-13', K.skinD);
  P(H, '1,6! -1,-2 -4,-8 -7,-14! -15,-10 -16.6,0 -14,8!', K.hair);
  F(H, '-14,8! -16.6,0 -15,-10 -10,-12.6! -12,-3 -9.6,7!', K.hairD);
  lock(H(-11, 1), drop + 0.12, 34, 6, s + 0.3, K.hair);
  lock(H(-11, -5), drop - 0.16, 27, 4.4, s + 0.9, K.hair);
  lock(H(-10, 0), drop + 0.05, 28, 1.2, s + 0.5, K.hairH);
  // lông vũ vàng viền đen có đốm, cắm sau mũ, ngả ra sau
  const Q = turn(H, -7, 18, 0.42);
  P(Q, '0,-1! -7.6,7 -13.4,19 -16,34! -7.6,24 -1,12 2.6,2!', K.feaD);
  P(Q, '-0.6,2! -6.4,9 -11.4,19 -13.8,28.6! -7,20.4 -1.8,11 1,3.4!', K.fea);
  L(Q, '0,1! -6.8,14 -13.4,27!', 0.7, K.feaD);
  for (const [x, y] of [[-5, 10.4], [-7.6, 16.4]]) dot(Q(x, y), 1.3, K.feaD);
  // mũ len xanh nhiều sao (bỏ hai chỏm tóc trên đỉnh mũ theo ý người dùng)
  P(H, '-15.6,2! -17,10 -13.6,18.6 -5,23.6 4,23.4 12,18.6 15.6,10 15.4,4.4! 0,8', K.cl);
  F(H, '-15.6,2! -17,10 -13.6,18.6 -8,22 -11,14 -11,4!', K.clD);
  P(H, '-16.4,1! 0,6.6 15.8,3! 16,8.6! 0,12.4 -16.8,7.6!', K.cl);
  L(H, '-16.6,7.6! 0,12.2 15.8,8.4!', 0.9, K.clD);
  for (const [x, y] of [[-7, 18], [-10, 8], [0, 19.6], [-3, 13.4], [-5, 5.6], [13, 14]]) star(H, x, y, 2.2, K.star);
  // bóng đầu ngựa đen trong móng ngựa vàng
  P(H, '4.6,13! 5,18 8,21.4! 11,19 12.4,14.6! 9.6,15! 9.6,11.6!', flat(K.blk));
  L(H, '4,14.6 3.6,8 6.4,3.8 10,3.8 12.4,8 12,14', 3, K.goldD);
  L(H, '4,14.6 3.6,8 6.4,3.8 10,3.8 12.4,8 12,14', 2, K.gold);
}

function pose(body, pts) {
  const p = { face: 1 };
  for (const [k, [u, v]] of Object.entries(pts)) p[k] = flip(body(u, v));
  p.floorY = p.hip.y + 200;
  return p;
}
function paint(root, k, o) {
  const R = horseRig(root, o);
  const { body, H: Hd, g: gait, w, now } = R;
  const wind = Math.min(1, gait * 0.95 + 0.05);
  const s = gait > 0.1 ? now / 110 : now / 520;
  const t = gait * Math.sin(w + 1.6);
  const [dx, dy] = [gait * 14 + t * 2, -gait * 3 + t * 1.6 + (1 - gait) * Math.sin(now / 620) * 0.6];
  const jo = rigOf(pose(body, {
    hip: [-9, 147], neck: [-2 + dx, 202 + dy], head: [3 + dx * 1.4, 225 + dy],
    elbowR: [2 + dx * 0.9, 169 + dy], handR: [29 + dx * 0.4, 173 + dy],
    elbowL: [12 + dx * 0.9, 171 + dy], handL: [40 + dx * 0.4, 175 + dy],
    kneeR: [26, 135], footR: [-6, 119], kneeL: [29, 136], footL: [-1, 120],
  }), { scale: k, headGap: 22 * k });
  drawHorse(R, slow, () => leg(jo.legB, true));
  saddle(R);
  arm(jo.armB, true);
  const bit = Hd(39, -8);
  const hand = jo.armF.hd;
  band([bit, { x: (bit.x + hand.x) / 2, y: (bit.y + hand.y) / 2 + (16 - gait * 9) * k }, hand], () => k, V.lea, 0);
  torso(jo.T);
  leg(jo.legF, false);
  L(jo.legF.L, '-9.4,30! 9.4,28!', 2.4, V.lea); // dây buộc chân vào yên
  roll(R);
  head(jo.H, wind, s);
  arm(jo.armF, false);
}

// ngả màu trời cam cho người ở xa
const SKY = 0xe9a061;
const cache = new Map();
const hazeOf = (c) => {
  let t = cache.get(c);
  if (t === undefined) {
    const f = (n) => Math.round(((c >> n) & 255) * 0.72 + ((SKY >> n) & 255) * 0.28);
    cache.set(c, (t = (f(16) << 16) | (f(8) << 8) | f(0)));
  }
  return t;
};
export function drawJohnny(g, x, y, o = {}) {
  const k = o.scale || 1;
  const { fillStyle, lineStyle } = g;
  if (o.haze) {
    g.fillStyle = (c, a) => fillStyle.call(g, hazeOf(c), a);
    g.lineStyle = (w, c, a) => lineStyle.call(g, w, hazeOf(c), a);
  }
  begin(g, x, o.dir ?? 1, 1, o.flat ?? null);
  paint((u, v) => ({ x: x + u * k, y: y - v * k }), k, o);
  if (o.haze) {
    g.fillStyle = fillStyle;
    g.lineStyle = lineStyle;
  }
}

// cho trang xem: m là khung đồ vật, gốc giữa hình
function item(m, o) {
  const [a, b] = [m(0, 0), m(1, 0)];
  paint((u, v) => m(u, v - 118), Math.hypot(b.x - a.x, b.y - a.y), o);
}

export default {
  items: [{ id: 'johnny', name: 'Johnny trên Slow Dancer', big: 0.6, draw: (m) => item(m, { gait: 1, run: 1.2, now: 400 }) }],
};
