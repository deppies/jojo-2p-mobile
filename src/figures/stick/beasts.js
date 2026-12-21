// Con vật bốn chân của map Bohemian Rhapsody: Dê mẹ cầm kéo, dê con, và con Sói mà người chơi biến thành.
// Theo anime tập 26. Ghi chú ngoại hình: design/ghi-chu/bohemian.md.
// Không dùng khung ragdoll: drawGoat, drawWolf nhận chỗ đứng (x, y = mặt đất) và dáng o:
//   dir; run: nhịp chạy (radian); gait: 0 đứng yên .. 1 chạy hết cỡ; rear: 0 bốn chân .. 1 chồm lên hai chân sau;
//   lay: 0 đứng .. 1 nằm bẹp ra sau (bìa sách gập lại); scale; flat: tô cả hình một màu; nod: đầu cúi (radian)
import { F, L, dot, fold, flat, P, nline, nP, ring } from './common.js';
import { begin, bone } from '../core.js';

const G = {
  fur: flat('#f0f2fc'), furB: flat('#c3c7da'), furD: '#cdd1e4', line: '#a4a8c0', hoof: flat('#d9dcea'), hoofD: '#8f94ac',
  pink: flat('#e79aa2'), pinkD: '#c46c7a', horn: flat('#e9d3a7'), hornD: '#b89a68', ear: '#4a4458', beard: flat('#dfe3f2'),
  steel: flat('#c1c2d7'), steelD: '#8b8da8', steelL: '#eef0fa', grip: '#6d6f8c',
};
const W = {
  fur: flat('#8d8794'), furB: flat('#5f5a69'), furD: '#6a6473', furL: '#aca6b2', tail: flat('#7b7583'), dark: flat('#3a3540'), darkL: '#57505e',
  tan: flat('#d9ab84'), tanD: '#b5835f', claw: '#e8e2d4', in: '#7c2733', tongue: '#d9808c', fang: '#f8f6ee',
  shirt: flat('#7fa65c'), shirtB: flat('#5d7f43'), shirtD: '#5d7f43', leaf: '#4f7238',
};
const D = Math.PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;

// Khung của con vật: gốc giữa bốn chân, u về phía trước, v lên trên. Chồm lên thì cả người xoay quanh hai chân sau.
function rig(g, x, y, o, back) {
  const k = o.scale || 1;
  begin(g, x, o.dir, 1, o.flat ?? null);
  const lay = (o.lay || 0) * 84 * D;
  const rear = (o.rear || 0) * 52 * D;
  const [cl, sl, cr, sr] = [Math.cos(lay), Math.sin(lay), Math.cos(rear), Math.sin(rear)];
  // chân đứng trên đất: chỉ gập theo trang sách; thân: xoay thêm lúc chồm
  const foot = (u, v) => ({ x: x + (u * cl - v * sl) * k, y: y - (u * sl + v * cl) * k });
  const body = (u, v) => {
    const [a, b] = [u - back, v - 30];
    return foot(back + a * cr - b * sr, 30 + a * sr + b * cr);
  };
  return { foot, body, k };
}
// khung con xoay góc a (radian, ngửa lên) quanh điểm (u, v) của khung m
const turn = (m, u, v, a = 0, s = 1) => {
  const [c, n] = [Math.cos(a) * s, Math.sin(a) * s];
  return (x, y) => m(u + x * c - y * n, v + x * n + y * c);
};
// gối nằm giữa hông và bàn chân, gập về phía side (dương là ra trước)
const joint = (a, b, len, side, dir) => {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const d = Math.hypot(dx, dy) || 1;
  const h = Math.sqrt(Math.max(0, len * len - (d * d) / 4));
  return { x: a.x + dx / 2 + (dy / d) * h * side * dir, y: a.y + dy / 2 - (dx / d) * h * side * dir };
};
const SHANK = '-1,0 -0.7,-16 0,-22 0.7,-16 1,0! 0.72,100! 0.5,112 0,118 -0.5,112 -0.72,100!';

// Một chân: hông a, bàn chân b (toạ độ thật, chưa lật)
function leg(a, b, len, w, side, c, k) {
  const q = joint(a, b, len * k, side, 1);
  P(bone(q, b, w * 0.82 * k), SHANK, c);
  P(bone(a, q, w * k), SHANK, c);
}
// Bốn chân đang chạy hay đứng. hips: [u, v] hông sau và vai trước. Trả về chỗ bàn chân
function feet(o, hips, step) {
  const t = o.run || 0;
  const gait = o.gait || 0;
  const out = [];
  [[0, 0], [0, 0.9], [1, Math.PI], [1, Math.PI + 0.9]].forEach(([i, ph], n) => {
    const u = hips[i][0] + (n % 2 ? 5 : -5) + Math.sin(t + ph) * step * gait;
    out.push({ u, v: Math.max(0, Math.cos(t + ph)) * step * 0.55 * gait });
  });
  return out; // sau gần, sau xa, trước gần, trước xa
}

// ---------- Dê ----------
// Kéo dài: gốc ở chỗ cầm, x dọc theo lưỡi. open: độ mở (radian)
export function scissors(m, open = 0.3) {
  for (const s of [-1, 1]) {
    const q = turn(m, 0, 0, s * open);
    nP(q, `0,${-s * 1.6}! 40,${s * 0.4}! 44,${s * 1.4}! 40,${s * 2.6}! 0,${s * 2.6}!`, G.steel);
    F(q, `0,${s * 0.6}! 42,${s * 1.2}! 40,${s * 2.6}! 0,${s * 2.6}!`, s > 0 ? G.steelL : G.steelD);
    nline(q, `0,0! -9,${-s * 2}!`, 2.6, G.steel);
    nline(q, `-9,${-s * 2}! -12,${-s * 6.4} -18,${-s * 7} -20,${-s * 2.6} -16,${s * 1} -9,${-s * 2}!`, 2.4, G.grip);
  }
  ring(m, 0, 0, 1.6, G.grip);
}

function goatHead(M, kid, jaw) {
  // cổ rồi đầu dài, mõm thuôn chúc xuống
  P(M, '-9,6! 8,8 13,-2 9,-15 2,-22! -11,-18!', G.fur);
  F(M, '-9,6! -4,7 -5,-6 -3,-20! -11,-18!', G.furD);
  // tai lá nhọn, một chiếc chĩa ra sau, một chiếc ra trước
  P(M, '-6,17! -13,20 -24,20 -34,14! -24,12 -13,11!', G.fur);
  F(M, '-9,16.4! -18,17.4 -30,14.4! -20,13.4 -11,13!', G.ear);
  if (jaw > 0.02) {
    const q = turn(M, 6, 3, -jaw);
    P(q, '-3,2! 8,-1 20,-8 24,-12 20,-14.6 9,-11 -3,-6!', G.fur);
    F(q, '0,1! 9,-2 20,-8.6 9,-6 0,-3!', '#a8434e');
  }
  P(M, '-7,16 -4,22! 8,23! 14,19 18,10 26,1 31,-6 29,-12 22,-12.4 13,-7 4,-5 -6,-1 -9,8', G.fur);
  F(M, '-7,16 -4,22! -1,22! -2,10 4,1 13,-4 24,-10 29,-12 22,-12.4 13,-7 4,-5 -6,-1 -9,8', G.furD);
  fold(M, '3,3 6,6 12,1', 0.6, G.line);
  L(M, '20,-9.6 24,-8.4 29,-8.6', 1, G.line); // khe miệng
  dot(M(27.6, -4.4), 0.9, G.line);
  // đỉnh đầu hồng có chấm, viền da trắng quấn quanh như nắp lon
  P(M, '-5.6,21! 8.6,22! 9,28 5,32.6 -2,32.6 -6.4,28', G.pink);
  F(M, '-5.6,21! -2,21.4! -3,28 -1,32.6 -2,32.6 -6.4,28', G.pinkD);
  for (const [x, y] of [[0, 25], [4.4, 26.6], [1.8, 29.6], [6.6, 24]]) dot(M(x, y), 0.9, G.pinkD);
  nline(M, '-6.6,21.6 1,20.4 9.4,22.6', 3, G.fur);
  // sừng nhỏ có khía
  for (const [x, a] of [[-4.6, 0.32], [6.6, -0.3]]) {
    const h = turn(M, x, 29, a);
    P(h, '-2.6,-1! 2.6,-1! 2.4,5 0.6,13! -1.6,6', G.horn);
    for (const y of [2, 5, 8]) L(h, `-2,${y - 0.4}! 1.8,${y + 0.4}!`, 0.7, G.hornD);
  }
  if (kid) return;
  P(M, '19,-12! 25,-12! 24,-18 20.6,-23! 19,-18', G.beard); // chòm râu
}

export function drawGoat(g, x, y, o) {
  const { foot, body, k } = rig(g, x, y, o, -22);
  const kid = !!o.kid;
  const hips = [[-22, 40], [20, 42]];
  const at = feet(o, hips, 22);
  const R = o.rear || 0;
  const back = (f) => foot(f.u, f.v);
  // chân trước: đang chồm thì co lên trước ngực, chân gần cầm kéo chĩa tới
  const fore = (f, near) => {
    const a = foot(f.u, f.v);
    const b = body(near ? 52 : 40, near ? 34 : 20);
    return { x: lerp(a.x, b.x, R), y: lerp(a.y, b.y, R) };
  };
  leg(body(-19, 42), back(at[1]), 24, 6.4, -1, G.furB, k);
  const farFoot = fore(at[3], false);
  leg(body(22, 44), farFoot, 24, 5.8, 1, G.furB, k);
  // đuôi ngắn
  P(body, '-34,56! -42,64 -45,72! -36,66 -28,60!', G.fur);
  if (!kid) for (const [u, v, r] of [[-20, 68, 12], [-2, 72, 13], [15, 69, 11]]) { // các bướu trắng trên lưng
    dot(body(u, v), r * k, G.furB);
    dot(body(u + 1.4, v + 1.6), (r - 1.6) * k, G.fur);
  }
  P(body, '-34,56 -28,66 -8,68 14,68 28,64 32,52 26,40 8,34 -14,34 -30,40', G.fur);
  F(body, '-34,56 -31,50 -18,43 6,41 24,44 30,46 26,40 8,34 -14,34 -30,40', G.furD);
  for (const s of ['-24,58 -20,54 -21,50', '-6,60 -3,56 -4,52', '10,59 13,55 12,51']) fold(body, s, 0.8, G.line);
  leg(body(-24, 42), back(at[0]), 24, 7, -1, G.fur, k);
  for (const [f, c] of [[back(at[1]), G.hoofD], [farFoot, G.hoofD]]) dot(f, 3.6 * k, c);
  const M = turn(body, 34, 74, (o.nod || 0) + R * -40 * D, kid ? 1.18 : 1);
  goatHead(M, kid, o.jaw || 0);
  const near = fore(at[2], true);
  if (!kid) {
    // kéo: lúc chạy cầm chĩa ngược ra sau, chồm lên thì chĩa thẳng vào đối thủ
    const a = lerp(160, o.aim ?? 4, R) * D;
    const [c, s] = [Math.cos(a) * 1.25 * k, Math.sin(a) * 1.25 * k];
    const hold = lerp(17, 3, R) * k; // lúc bốn chân chạm đất thì kẹp kéo ở cổ chân cho khỏi quệt đất
    scissors((u, v) => ({ x: near.x + u * c - v * s, y: near.y - hold - u * s - v * c }), o.open ?? 0.12);
  }
  leg(body(18, 44), near, 24, 6.4, 1, G.fur, k);
  dot(near, 3.8 * k, G.hoof);
  dot(back(at[0]), 3.9 * k, G.hoof);
}

// ---------- Sói ----------
// jaw: miệng há bao nhiêu (0..1); lunge: rướn người ra trước (px); tilt: cả người nghiêng (radian, đang bay)
export function drawWolf(g, x, y, o) {
  const { foot, body: B0, k } = rig(g, x, y, o, -34);
  const jaw = o.jaw || 0;
  const push = o.lunge || 0;
  const bob = Math.sin((o.run || 0) * 2) * 2 * (o.gait || 0);
  const body = turn(B0, push * 0.6, bob - (o.crouch || 0) * 12, o.tilt || 0);
  const hips = [[-36, 56], [30, 58]];
  const at = feet(o, hips, 34);
  const paw = (f, i) => foot(f.u + (i > 1 ? push : 0), f.v + (o.air ? 8 : 0));
  const claws = (p, c) => {
    for (const d of [4, 7.4]) L((u, v) => ({ x: p.x + u, y: p.y - v }), `${d * k},${1.4 * k}! ${(d + 4.6) * k},${-3.4 * k}!`, 1.8 * k, c);
  };
  const limb = (u, v, i, len, w, side, c) => {
    const f = paw(at[i], i);
    leg(body(u, v), f, len, w, side, c, k);
    // bàn chân to, móng thò ra
    P((a, b) => ({ x: f.x + a * k, y: f.y - b * k }), '-7,-6! -7,3 -2,7 5,5 11,0 11.6,-6!', c);
    claws({ x: f.x + 3 * k, y: f.y }, W.claw);
  };
  limb(-32, 56, 1, 32, 8.4, -1, W.furB);
  limb(34, 58, 3, 30.5, 7.8, 1, W.furB);
  // đuôi xù vẫy theo nhịp
  const T = turn(body, -46, 68, (0.35 + Math.sin((o.now || 0) / 210) * 0.16));
  P(T, '4,6! -8,11 -22,13 -36,9 -48,1! -36,-3 -22,-7 -8,-7 4,-6!', W.tail);
  F(T, '4,-1! -10,-2 -26,0 -48,1! -36,-3 -22,-7 -8,-7 4,-6!', W.furB);
  // thân: lông xám, bụng nhạt, áo sơ mi xanh lá hoa văn rách gấu phủ nửa trước
  P(body, '-50,70 -40,82 -16,82 10,84 34,86 46,74 42,56 28,48 6,50 -16,56 -34,50 -48,56', W.fur);
  F(body, '-50,70 -44,62 -30,60 -10,64 8,60 30,58 43,60 42,56 28,48 6,50 -16,56 -34,50 -48,56', W.furD);
  for (const s of ['-44,78! -49,84! -38,82!', '-30,82! -34,88! -24,83!', '-18,82! -23,87! -11,83!']) P(body, s, W.fur); // lông lưng dựng
  P(body, '-8,83! 12,86 36,88 48,76 45,56 32,46 12,47! 8,52! 2,48! -3,54! -8,50! -7,66', W.shirt);
  F(body, '-7,66 6,62 26,58 46,62 45,56 32,46 12,47! 8,52! 2,48! -3,54! -8,50!', W.shirtD);
  for (const [u, v] of [[2, 74], [14, 79], [26, 74], [12, 66], [34, 66], [38, 80], [24, 60]]) {
    dot(body(u, v), 2.1 * k, W.leaf);
    L(body, `${u},${v}! ${u + 5},${v - 4}!`, 0.9 * k, W.leaf);
  }
  limb(-38, 58, 0, 33, 9.4, -1, W.fur);
  limb(28, 58, 2, 30.5, 8.6, 1, W.fur);
  P(body, '18,66 24,72 34,70 38,60 33,50! 28,54! 24,49! 19,54!', W.shirt); // ống tay áo ngắn
  // đầu
  const M = turn(body, 54, 86, (o.nod || 0) + jaw * 0.16, 1.06);
  P(M, '-18,8! -4,14 6,8 4,-10 -6,-22 -22,-24! -24,-8', W.fur); // cổ
  F(M, '-18,8! -14,-8 -10,-20 -6,-22 -22,-24! -24,-8', W.furD);
  P(M, '-9,12! -17,26 -21,44! -8,30 1,16!', W.furB); // tai sau
  if (jaw > 0.02) F(M, '8,0! 36,3! 34,-2! 20,-14! 8,-8!', W.in);
  // hàm dưới xoay mở ra
  const J = turn(M, 8, -2, -jaw * 0.95);
  P(J, '-6,2! 10,1! 27,0! 29,-3 24,-7 10,-9 -4,-10!', W.dark);
  if (jaw > 0.15) {
    P(J, '6,1! 16,4 24,2 26,-1! 14,-1!', W.tongue);
    for (const u of [12, 24]) F(J, `${u - 2},0! ${u},7! ${u + 2.4},0!`, W.fang);
  }
  P(M, '-12,10 -6,17 4,17 12,12 22,8 34,7 39,3 37,-2 26,-3 10,-4 -2,-10 -11,-6', W.fur);
  F(M, '12,12 22,8 34,7 39,3 37,-2 26,-3 11,-4 9,3', W.dark); // mõm đen như râu của Sói
  F(M, '-12,10 -8,14 -6,2 4,-6 -2,-10 -11,-6', W.furD);
  if (jaw > 0.15) for (const u of [18, 32]) F(M, `${u - 2.2},-2! ${u + 0.4},-9.4! ${u + 2.6},-2!`, W.fang);
  dot(M(38, 5), 2.6 * k, W.dark);
  fold(M, '18,7 24,5 31,5', 0.9 * k, W.darkL);
  // bờm xám chải ngược và lông má
  P(M, '6,17! 2,24 -8,25 -16,20 -27,20! -20,13 -28,8! -19,5 -25,-3! -14,-2 -12,8 -4,14', W.furB);
  P(M, '-4,1! -10,0 -17,-9! -9,-8 -11,-16! -3,-11 1,-15! 4,-5', W.furL);
  P(M, '-3,14! -8,30 -8,49! 3,34 9,16!', W.fur); // tai trước dài nhọn
  F(M, '0,17! -4,30 -5.6,43! 1,32 5,18!', W.tanD);
}

// Lông mọc tua tủa trên tay chân lúc đang hoá sói. p: tư thế người, k: 0..1
export function drawFur(g, p, k) {
  const bones = [['neck', 'elbowL'], ['elbowL', 'handL'], ['neck', 'elbowR'], ['elbowR', 'handR'], ['neck', 'hip'], ['hip', 'kneeL'], ['kneeL', 'footL'], ['hip', 'kneeR'], ['kneeR', 'footR'], ['head', 'neck']];
  bones.forEach(([a, b], n) => {
    const [A, C] = [p[a], p[b]];
    const [dx, dy] = [C.x - A.x, C.y - A.y];
    const d = Math.hypot(dx, dy) || 1;
    const [ux, uy] = [dx / d, dy / d];
    for (let i = 0; i < 6; i++) {
      const t = (i + 0.5) / 6;
      const grow = Math.max(0, Math.min(1, k * 1.8 - ((i * 5 + n * 3) % 9) / 11));
      if (!grow) continue;
      const s = i % 2 ? 1 : -1;
      const w = (n === 4 ? 12 : 7) * s;
      const x = A.x + dx * t - uy * w;
      const y = A.y + dy * t + ux * w;
      const len = (9 + (i % 3) * 4) * grow;
      g.fillStyle(i % 3 ? 0x3a3540 : 0x6a6473, 1);
      g.fillTriangle(x - ux * 4, y - uy * 4, x + ux * 4, y + uy * 4, x - uy * s * len + ux * len * 0.7, y + ux * s * len + uy * len * 0.7);
    }
  });
}

export default {
  items: [
    { id: 'scissors', name: 'Kéo của Dê mẹ', draw: scissors, big: 4 },
  ],
};
