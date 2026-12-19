// Vẽ nhân vật và Stand kiểu Stick Nodes: màu phẳng, không viền, tay chân thon dần, tay chân phía sau tô tối hơn.
// Bản thiết kế: design/sticknodes.html. Toạ độ ở đây giống hệt bản thiết kế: nhân vật quay mặt sang phải.
// Khi nhân vật quay trái, mọi điểm được lật qua hông lúc vẽ, nên phần trang trí không cần tính hướng mặt.
//
// Khung thân T(x, y): gốc ở hông, y hướng lên dọc thân, x hướng về phía trước. Cổ ở T(0, 56).
// Khung đầu H(x, y): gốc ở tâm đầu, y hướng lên từ cổ qua đầu.

import { tinted } from './draw.js';

const rad = (d) => (d * Math.PI) / 180;
const add = (p, v, k) => ({ x: p.x + v.x * k, y: p.y + v.y * k });
const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const dirDown = (d) => ({ x: Math.sin(rad(d)), y: Math.cos(rad(d)) });
const unit = (a, b) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const l = Math.hypot(dx, dy) || 1;
  return { x: dx / l, y: dy / l, len: l };
};

// Hệ toạ độ: gốc o, trục lên `up`, trục trước vuông góc với nó
function frame(o, up, sc) {
  const fw = { x: -up.y, y: up.x };
  return (x, y) => ({ x: o.x + (fw.x * x + up.x * y) * sc, y: o.y + (fw.y * x + up.y * y) * sc });
}

// ---------- Trạng thái của lần vẽ hiện tại ----------
let G = null; // Phaser Graphics
let A = 1; // độ trong suốt chung
let MX = 0; // trục lật (x của hông)
let FACE = 1;
let WHITE = false; // nháy trắng khi trúng đòn (true), hoặc tô cả hình một màu (số màu, dùng cho bóng đen)

const colors = new Map();
function col(c) {
  if (WHITE) return WHITE === true ? 0xffffff : WHITE;
  let n = colors.get(c);
  if (n === undefined) {
    n = parseInt(c.slice(1), 16);
    colors.set(c, n);
  }
  return n;
}
const X = (p) => (FACE > 0 ? p : { x: 2 * MX - p.x, y: p.y });

function begin(g, p, alpha, flash) {
  G = g;
  A = alpha;
  MX = p.hip.x;
  FACE = p.face >= 0 ? 1 : -1;
  WHITE = flash;
}

// ---------- Hình cơ bản (nhận điểm theo hướng mặt phải) ----------
function poly(pts, c, op = 1) {
  G.fillStyle(col(c), op * A);
  G.fillPoints(pts.map(X), true, true);
}
function circ(p, r, c, op = 1) {
  const q = X(p);
  G.fillStyle(col(c), op * A);
  G.fillCircle(q.x, q.y, r);
}
function line(a, b, w, c, op = 1) {
  const p = X(a);
  const q = X(b);
  G.lineStyle(w, col(c), op * A);
  G.lineBetween(p.x, p.y, q.x, q.y);
  G.fillStyle(col(c), op * A);
  G.fillCircle(p.x, p.y, w / 2);
  G.fillCircle(q.x, q.y, w / 2);
}
// Khúc thon: tròn hai đầu, bán kính r1 ở đầu a, r2 ở đầu b
function seg(a, b, r1, r2, c) {
  const d = unit(a, b);
  const n = { x: -d.y, y: d.x };
  poly([add(a, n, r1), add(b, n, r2), add(b, n, -r2), add(a, n, -r1)], c);
  circ(a, r1, c);
  circ(b, r2, c);
}
// Hình elip theo toạ độ của bản thiết kế (y hướng xuống), rồi đưa qua hàm `map`
function ellPts(map, cx, cy, rx, ry, rot) {
  const r = rad(rot);
  const cs = Math.cos(r);
  const sn = Math.sin(r);
  const pts = [];
  for (let i = 0; i < 14; i++) {
    const t = (i / 14) * Math.PI * 2;
    const u = Math.cos(t) * rx;
    const v = Math.sin(t) * ry;
    pts.push(map(cx + u * cs - v * sn, cy + u * sn + v * cs));
  }
  return pts;
}
const ell = (map, cx, cy, rx, ry, rot, c, op = 1) => poly(ellPts(map, cx, cy, rx, ry, rot), c, op);
const star = (p, r, c) => poly(Array.from({ length: 10 }, (_, i) => add(p, dirDown(i * 36 + 180), i % 2 ? r * 0.45 : r)), c);

// Làm tối màu cho tay chân phía sau
const darkCache = new Map();
function dark(hex) {
  let d = darkCache.get(hex);
  if (d) return d;
  const n = parseInt(hex.slice(1), 16);
  const k = ((n >> 16) & 255) + ((n >> 8) & 255) + (n & 255) > 640 ? 0.88 : 0.72; // màu trắng chỉ tối nhẹ
  const ch = (s) => Math.round(((n >> s) & 255) * k);
  d = '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0');
  darkCache.set(hex, d);
  return d;
}

// ---------- Bộ khung từ tư thế ragdoll ----------
function rigOf(p, k) {
  const c = (q) => X(q); // lật về hướng mặt phải (lật hai lần là về chỗ cũ)
  const hip = c(p.hip);
  const neck = c(p.neck);
  const head = c(p.head);
  const up = unit(hip, neck);
  const T = frame(hip, up, up.len / 56);
  const H = frame(head, unit(neck, head), k);
  const sh = T(0, 52);
  const back = p.face > 0 ? 'L' : 'R';
  const front = back === 'L' ? 'R' : 'L';
  return {
    T, H, hip, neck, head,
    floorY: p.floorY,
    armB: [sh, c(p['elbow' + back]), c(p['hand' + back])],
    armF: [sh, c(p['elbow' + front]), c(p['hand' + front])],
    legB: [T(-2, 3), c(p['knee' + back]), c(p['foot' + back])],
    legF: [T(2, 3), c(p['knee' + front]), c(p['foot' + front])],
  };
}

// Một hình người: S = bảng màu, độ dày và các hàm vẽ thêm
// part: 'legs' thì chỉ vẽ hai chân (viền ghim chân); tintLegs: màu phủ lên hai chân
function figure(R, S, part, tintLegs) {
  const k = S.scale || 1;
  const w = (n) => n * (S.build || 1) * k;
  const arm = ([sh, el, hd], back) => {
    const c = (x) => (back ? dark(x) : x);
    seg(sh, el, w(7.5), w(6), c(S.uArm));
    seg(el, hd, w(6), w(4.2), c(S.fArm));
    if (S.cuff) seg(lerp(el, hd, S.cuff[0]), lerp(el, hd, S.cuff[1]), w(5.6), w(5), c(S.cuffC));
    circ(hd, w(5.4), c(S.hand));
    S.armDeco?.([sh, el, hd], back, c);
  };
  const drawLeg = ([hp, kn, ft], back) => {
    const c = (x) => (back ? dark(x) : x);
    const d = unit(kn, ft);
    const toe = add(ft, { x: d.y, y: -d.x }, 15 * k); // mũi chân vuông góc với ống chân, hướng về trước
    seg(ft, toe, w(4.6), w(3), c(S.foot));
    seg(hp, kn, w(9), w(6.5), c(S.thigh));
    seg(kn, ft, w(6.5), w(4.4), c(S.shin));
    S.legDeco?.([hp, kn, ft], back, c);
  };
  const leg = (pts, back) => (tintLegs ? tinted(G, tintLegs, () => drawLeg(pts, back)) : drawLeg(pts, back));
  if (part === 'legs') {
    leg(R.legB, true);
    leg(R.legF, false);
    return;
  }
  S.behind?.(R);
  arm(R.armB, true);
  leg(R.legB, true);
  // Thân: ngực nở, eo thon
  const W = S.chest || 1;
  const T = R.T;
  poly([T(-11 * W, 3), T(-8, 24), T(-11 * W, 42), T(-9 * W, 58), T(8 * W, 58), T(13 * W, 44), T(8, 24), T(11 * W, 3)], S.torso);
  poly([T(-11 * W, 3), T(-9 * W, -5), T(9 * W, -5), T(11 * W, 3)], S.hips || S.thigh);
  seg(T(0, 54), R.neck, w(5), w(5), S.neckC || S.skin);
  S.torsoDeco?.(R);
  leg(R.legF, false);
  S.midDeco?.(R);
  arm(R.armF, false);
  circ(R.head, 15 * k, S.skin);
  S.headDeco?.(R);
}

// ---------- Năm nhân vật ----------
const LOOKS = {};

LOOKS.westwood = {
  build: 1.3, chest: 1.35, skin: '#b9825a', torso: '#8fc3e6', hips: '#2d3550', uArm: '#b9825a', fArm: '#b9825a', hand: '#b9825a',
  cuff: [0.12, 0.92], cuffC: '#27305e', thigh: '#2d3550', shin: '#2d3550', foot: '#17171c',
  armDeco: ([sh, el], back, c) => {
    seg(sh, lerp(sh, el, 0.5), 10.5, 9.8, c('#8fc3e6')); // tay áo ngắn
    if (!back) {
      const p = lerp(sh, el, 0.26); // phù hiệu trên vai
      poly([add(p, { x: -1, y: -0.4 }, 5), add(p, { x: 1, y: -0.4 }, 5), add(p, { x: 0.6, y: 0.8 }, 5), add(p, { x: 0, y: 1.2 }, 6), add(p, { x: -0.6, y: 0.8 }, 5)], '#e7c341');
      circ(lerp(sh, el, 0.27), 3.4, '#28407e');
    }
  },
  legDeco: ([, kn, ft], back, c) => seg(lerp(kn, ft, 0.4), ft, 8.5, 6.5, c('#17171c')), // bốt cao tới ống quyển
  torsoDeco: ({ T }) => {
    poly([T(-4, 58), T(12, 56), T(5, 48)], '#76a9cd'); // cổ áo
    poly([T(3, 44), T(12, 44), T(12, 36), T(3, 36)], '#76a9cd'); // túi áo
    poly([T(-14, 2), T(15, 2), T(15, 8), T(-14, 8)], '#17171c'); // thắt lưng
    poly([T(9, 2), T(15, 2), T(15, 8), T(9, 8)], '#e7c341');
  },
  headDeco: ({ H }) => {
    poly([H(-15, -2), H(-15, 10), H(-11, 15), H(10, 15), H(15, 8), H(15, -10), H(10, -15), H(-11, -15)], '#b9825a'); // mặt vuông
    poly([H(-16, 0), H(-15, 11), H(-10, 16), H(9, 16), H(14, 10), H(13, 7), H(-8, 9), H(-12, 0)], '#141418'); // tóc húi cua
  },
};

LOOKS.sale = {
  build: 0.92, skin: '#efc29c', torso: '#f4f4ee', hips: '#efc29c', uArm: '#efc29c', fArm: '#efc29c', hand: '#efc29c',
  cuff: [0.55, 0.88], cuffC: '#245038', thigh: '#245038', shin: '#245038', foot: '#4a2e1c',
  armDeco: ([, el, hd], back, c) => star(lerp(el, hd, 0.72), 3.6, c('#f2c532')), // băng tay có sao
  legDeco: ([hp, kn, ft], back, c) => {
    star(lerp(hp, kn, 0.55), 4.2, c('#f2c532'));
    star(lerp(kn, ft, 0.45), 3.6, c('#f2c532'));
  },
  torsoDeco: ({ T }) => {
    poly([T(-2, 58), T(11, 58), T(5, 30)], '#efc29c'); // cổ áo chữ V sâu
    poly([T(-12, 22), T(-6, 18), T(-6, 4), T(-12, 8)], '#efc29c'); // khoét hở bên eo
  },
  midDeco: ({ T }) => {
    // vạt áo dài phủ xuống đùi, hai bên xẻ hở
    poly([T(-12, 8), T(12, 12), T(14, -24), T(4, -27), T(-6, -24), T(-13, -26)], '#f4f4ee');
    poly([T(-12, 8), T(-4, 8), T(-6, -24), T(-13, -26)], '#e2e2da');
  },
  headDeco: ({ H }) => {
    const o = '#f4a83a';
    poly([H(-15, 3), H(-13, 13), H(-2, 16), H(9, 15), H(14, 10), H(2, 11)], o);
    for (const [b, t] of [[[-13, 10], [-30, 16]], [[-15, 4], [-34, 6]], [[-15, -2], [-32, -6]], [[-12, -8], [-26, -16]], [[-4, 15], [-12, 28]], [[4, 15], [2, 29]]]) {
      const B = H(...b);
      const Tp = H(...t);
      const n = { x: -(Tp.y - B.y) * 0.24, y: (Tp.x - B.x) * 0.24 };
      poly([add(B, n, 1), Tp, add(B, n, -1)], o);
    }
    circ(H(9, 6), 1.8, '#b53a3a'); // vết đạn trên mắt trái
  },
};

LOOKS.ringo = {
  skin: '#d99a68', torso: '#f3f4f7', hips: '#f3f4f7', uArm: '#d99a68', fArm: '#d99a68', hand: '#5f6270',
  cuff: [0.84, 1], cuffC: '#5f6270', thigh: '#f3f4f7', shin: '#f3f4f7', foot: '#c9955a',
  armDeco: ([sh, el, hd], back, c) => {
    seg(sh, lerp(sh, el, 0.38), 9.5, 9, c('#f3f4f7')); // tay áo ngắn bồng vai
    if (!back) {
      const m = lerp(el, hd, 0.8);
      const d = unit(el, hd);
      const n = { x: -d.y, y: d.x };
      line(add(m, n, 4.5), add(m, n, -4.5), 3, '#e9b832'); // đồng hồ vàng
      circ(add(hd, { x: 0.6, y: -0.8 }, 4), 2, '#d99a68'); // ngón cái và ngón trỏ lộ ra khỏi găng
    }
  },
  legDeco: ([, kn, ft], back, c) => {
    // gấu quần xếp nếp loe nhẹ, đinh tán vàng
    const a = lerp(kn, ft, 0.62);
    poly([add(a, { x: -1, y: 0 }, 6), add(a, { x: 1, y: 0 }, 6), add(ft, { x: 1, y: 0 }, 9), add(ft, { x: 0.5, y: -0.3 }, 6), add(ft, { x: 0, y: 0 }, 9), add(ft, { x: -0.5, y: -0.3 }, 6), add(ft, { x: -1, y: 0 }, 9)], c('#f3f4f7'));
    for (const t of [0.74, 0.86]) circ(lerp(kn, ft, t), 1.6, c('#e9b832'));
  },
  torsoDeco: ({ T }) => {
    poly([T(-1, 58), T(13, 57), T(11, 34), T(8, 8), T(3, 8), T(2, 34)], '#d99a68'); // áo mở toang tới thắt lưng
    line(T(8, 40), T(11, 40), 1.6, '#b97c4f');
    line(T(7, 30), T(10, 30), 1.6, '#b97c4f');
    line(T(6, 21), T(9, 21), 1.6, '#b97c4f');
    poly([T(-3, 58), T(2, 34), T(3, 8), T(0, 8), T(-1, 34)], '#e2e4ea'); // ve áo
    poly([T(-11, 50), T(-14, 74), T(-4, 68), T(0, 56)], '#e2e4ea'); // cổ áo dựng cao phía sau
    poly([T(10, 56), T(18, 72), T(14, 54)], '#f3f4f7'); // cổ áo dựng cao phía trước
  },
  midDeco: ({ T }) => {
    // đai đạn vẽ sau chân trước để không bị đùi che; súng trên tay do Fighter vẽ lúc bắn
    poly([T(-12, 0), T(12, 5), T(12, 11), T(-12, 6)], '#e9b832');
    for (const x of [-9, -5, -1]) line(T(x, 2), T(x, 7), 1.6, '#9a6a1a');
    circ(T(7, 7), 5, '#e88aa8'); // khoá tròn hồng
    circ(T(7, 7), 2.6, '#e9b832');
    poly([T(-12, 6), T(-3, 6), T(-4, -20), T(-11, -20)], '#c98a2a'); // bao súng
    poly([T(-10, 12), T(-5, 12), T(-4, 4), T(-9, 2)], '#7a4a2a'); // báng súng gỗ
  },
  headDeco: ({ H }) => {
    // tóc bạc vuốt ngược, phồng hai bên, một lọn rủ xuống trán
    poly([H(-15, 0), H(-18, 10), H(-12, 19), H(0, 22), H(11, 19), H(16, 11), H(15, 6), H(8, 11), H(-2, 10), H(-8, 4), H(-10, -2)], '#d4d4e2');
    poly([H(8, 11), H(15, 6), H(17, -1), H(12, 3)], '#d4d4e2');
    line(H(-12, 12), H(4, 18), 1.6, '#ffffff', 0.7);
    // ria dài mảnh ôm miệng, râu cằm hình đầu lâu nhỏ
    line(H(15, -3), H(16, -9), 2.2, '#eeeef4');
    line(H(16, -9), H(13, -15), 2.2, '#eeeef4');
    poly([H(6, -12), H(12, -12), H(12, -17), H(9, -19), H(6, -17)], '#eeeef4');
    circ(H(8, -15), 0.9, '#b48662');
    circ(H(10.5, -15), 0.9, '#b48662');
  },
};

function stroke2(T, pts, c) {
  for (let i = 1; i < pts.length; i++) line(T(...pts[i - 1]), T(...pts[i]), 2.2, c);
}
LOOKS.ndoul = {
  skin: '#9b6440', torso: '#efece4', uArm: '#9b6440', fArm: '#9b6440', hand: '#9b6440',
  cuff: [0.6, 0.74], cuffC: '#c9a54a', thigh: '#a57650', hips: '#a57650', shin: '#a57650', foot: '#4b2f1e',
  legDeco: ([, kn, ft], back, c) => seg(lerp(kn, ft, 0.62), ft, 6.5, 5.5, c('#4b2f1e')), // bốt quấn
  behind: ({ T, H }) => {
    poly([T(-8, 60), T(-28, 34), T(-36, -14), T(-20, -10), T(-12, -18), T(0, -10), T(6, 52)], dark('#7a7d76')); // áo choàng phía sau
    for (const [a, b] of [[[-10, 6], [-28, -14]], [[-12, 0], [-26, -24]], [[-8, -6], [-18, -28]], [[-14, 10], [-34, -2]]]) {
      const P = H(...a);
      const Q = H(...b);
      const n = { x: -(Q.y - P.y) * 0.18, y: (Q.x - P.x) * 0.18 };
      poly([add(P, n, 1), Q, add(P, n, -1)], '#1d1c22'); // tóc dài vuốt ra sau
    }
  },
  torsoDeco: ({ T }) => {
    stroke2(T, [[2, 44], [9, 38], [11, 30]], '#3a3a44');
    poly([T(-11, 56), T(-1, 56), T(-1, 2), T(-11, 2)], '#b0303a'); // gi lê sọc đỏ đen
    for (const y of [8, 18, 28, 38, 48]) poly([T(-11, y), T(-1, y), T(-1, y + 4), T(-11, y + 4)], '#26222a');
    poly([T(-12, 0), T(12, 0), T(12, 4), T(-12, 4)], '#3a2a1e');
  },
  midDeco: ({ armF, floorY }) => {
    const hd = armF[2];
    const bottom = Math.min(hd.y + 70, floorY ?? hd.y + 70);
    line({ x: hd.x + 4, y: hd.y - 34 }, { x: hd.x + 2, y: bottom }, 4, '#6e5038'); // gậy gỗ
    line({ x: hd.x + 4, y: hd.y - 34 }, { x: hd.x - 8, y: hd.y - 40 }, 4, '#6e5038'); // đầu gậy cong
  },
  headDeco: ({ H, T }) => {
    poly([T(-6, 62), T(-22, 50), T(-26, 14), T(-12, 32), T(4, 48), T(12, 58)], '#7a7d76'); // khăn choàng xám phủ vai
    poly([H(-15, 2), H(-12, 14), H(2, 17), H(12, 14), H(15, 6), H(4, 8)], '#1d1c22'); // tóc
    poly([H(-16, 2), H(16, 4), H(16, 10), H(-16, 8)], '#c9a54a'); // băng trán
    poly([H(4, -14), H(11, -11), H(8, -18)], '#1d1c22'); // râu cằm
    // khuyên tròn
    const e = H(-5, -9);
    const pts = ellPts((x, y) => ({ x, y }), e.x, e.y, 3.4, 5.4, 0).map(X);
    G.lineStyle(2, col('#e0c25a'), A);
    G.strokePoints(pts, true, true);
  },
};

function stitches([a, b, c], color) {
  for (const t of [0.35, 0.6]) {
    const p = lerp(a, b, t);
    line(add(p, { x: -1, y: 0 }, 5), add(p, { x: 1, y: 0 }, 5), 2.2, color);
  }
  const p = lerp(b, c, 0.5);
  line(add(p, { x: 0, y: -1 }, 4), add(p, { x: 0, y: 1 }, 4), 2.2, color);
}
LOOKS.secco = {
  skin: '#a8a05c', torso: '#a8a05c', uArm: '#a8a05c', fArm: '#a8a05c', hand: '#c9c27e',
  thigh: '#a8a05c', hips: '#a8a05c', shin: '#a8a05c', foot: '#a8a05c', neckC: '#a8a05c',
  armDeco: (pts, back, c) => stitches(pts, c('#d2382f')),
  legDeco: (pts, back, c) => stitches(pts, c('#d2382f')),
  torsoDeco: ({ T }) => {
    poly([T(2, 40), T(12, 46), T(12, 36)], '#eebf9c'); // khe ngực
    line(T(4, 41), T(13, 40), 2.2, '#d2382f');
    for (const [a, b] of [[[-8, 12], [8, 14]], [[-8, 22], [8, 24]], [[-9, 32], [-2, 33]]]) line(T(...a), T(...b), 2.2, '#d2382f');
  },
  headDeco: ({ H }) => {
    poly([H(2, 4), H(16, 2), H(16, -4), H(2, -2)], '#eebf9c'); // khe mắt
    for (const x of [4, 8, 12]) line(H(x, 5), H(x + 1, -5), 2.2, '#1f7a5c');
    for (const x of [-7, -1, 5]) line(H(x, 12), H(x + 1, 6), 2.2, '#d2382f');
  },
};

// ---------- Stand hình người ----------
// thớ cơ: vài nét song song dọc một khúc
function fibers(a, b, w, c) {
  const d = unit(a, b);
  const n = { x: -d.y, y: d.x };
  for (const k of [-0.45, 0, 0.45]) line(add(lerp(a, b, 0.15), n, w * k), add(lerp(a, b, 0.85), n, w * k), 1.4, c, 0.8);
}
// vạch ngang chia đốt dọc một khúc
function bands(a, b, w, c, ts) {
  const d = unit(a, b);
  const n = { x: -d.y, y: d.x };
  for (const t of ts) {
    const m = lerp(a, b, t);
    line(add(m, n, w), add(m, n, -w), 1.4, c);
  }
}

// Planet Waves: người cao cơ bắp đỏ cam, thớ cơ lộ rõ, đầu có ống động mạch vàng, đệm vàng ở các khớp
const PW = { red: '#dd5a3e', fib: '#a8301f', hi: '#f08a68', gold: '#eab532' };
LOOKS.planetWaves = {
  build: 1.22, chest: 1.32, scale: 1.08, skin: PW.red, torso: PW.red, hips: PW.red, uArm: PW.red, fArm: PW.red, hand: PW.red,
  thigh: PW.red, shin: PW.red, foot: PW.red, neckC: PW.red,
  armDeco: ([sh, el, hd], back, c) => {
    fibers(sh, el, 7, c(PW.fib));
    fibers(el, hd, 5.5, c(PW.fib));
    circ(sh, 4, c(PW.gold)); // đệm vai
    circ(el, 3.6, c(PW.gold)); // đệm khuỷu
    circ(hd, 3, c(PW.gold)); // đệm nắm đấm
  },
  legDeco: ([hp, kn, ft], back, c) => {
    fibers(hp, kn, 8, c(PW.fib));
    fibers(kn, ft, 6, c(PW.fib));
    seg(add(kn, { x: 0, y: -1 }, 2), add(kn, { x: 0, y: 1 }, 4), 6, 5, c(PW.gold)); // đệm gối to
    seg(lerp(kn, ft, 0.84), lerp(kn, ft, 0.95), 4.6, 4.6, c(PW.gold)); // đệm cổ chân
  },
  torsoDeco: ({ T }) => {
    poly([T(-10, 52), T(12, 52), T(9, 38), T(-9, 40)], PW.hi, 0.5); // ngực
    for (const x of [-6, -1, 4]) line(T(x, 8), T(x * 1.4, 48), 1.3, PW.fib, 0.85);
    for (const y of [16, 24, 32]) line(T(-4, y), T(7, y), 1.3, PW.fib, 0.85); // cơ bụng
  },
  headDeco: ({ H }) => {
    for (const x of [-7, -2, 3, 8]) line(H(x, -12), H(x * 0.9, 9), 1.2, PW.fib, 0.85);
    seg(H(-5, 10), H(-6, 20), 2.6, 2.2, PW.gold); // ống động mạch vàng trên đỉnh
    seg(H(1, 12), H(2, 23), 2.8, 2.4, PW.gold);
    seg(H(7, 10), H(10, 18), 2.4, 2, PW.gold);
    seg(H(-6, 20), H(-10, 22), 2.2, 1.8, PW.gold);
    seg(H(9, 13), H(13, 7), 2, 1.8, PW.gold);
    circ(H(11, -1), 2.6, PW.gold); // mắt vàng
  },
};

// Kraft Work (màu anime): giáp xanh lá chia đốt, đầu có mào sọc, gai hai bên đầu, miệng nhe răng, mắt vàng
const KW = { g: '#78b35e', d: '#355f31', l: '#b5dc92', y: '#f0c63c' };
LOOKS.kraftWork = {
  build: 0.9, chest: 1.05, scale: 0.98, skin: KW.g, torso: KW.g, hips: KW.d, uArm: KW.g, fArm: KW.g, hand: KW.g,
  thigh: KW.g, shin: KW.g, foot: KW.d, neckC: KW.d,
  armDeco: ([sh, el, hd], back, c) => {
    seg(sh, lerp(sh, el, 0.3), 7.5, 6.5, c(KW.l)); // tấm vai
    const s = add(sh, { x: 0, y: -1 }, 7);
    poly([add(sh, { x: -1, y: 0 }, 4), add(s, { x: 0, y: -1 }, 5), add(sh, { x: 1, y: 0 }, 4)], c(KW.l)); // gai vai
    bands(sh, el, 4, c(KW.d), [0.45, 0.7]);
    bands(el, hd, 3.6, c(KW.d), [0.25, 0.5, 0.75]);
  },
  legDeco: ([hp, kn, ft], back, c) => {
    bands(hp, kn, 5, c(KW.d), [0.3, 0.6]);
    circ(kn, 4.2, c(KW.l));
    bands(kn, ft, 4, c(KW.d), [0.3, 0.55, 0.8]);
  },
  torsoDeco: ({ T }) => {
    poly([T(-8, 52), T(10, 52), T(8, 40), T(-8, 40)], KW.l); // tấm ngực
    line(T(1, 40), T(1, 8), 1.4, KW.d);
    for (const y of [14, 22, 30]) line(T(-7, y), T(9, y), 1.4, KW.d); // đốt bụng
    poly([T(-9, 30), T(-17, 34), T(-9, 36)], KW.l); // gai sau lưng
    poly([T(-9, 18), T(-16, 21), T(-9, 24)], KW.l);
  },
  headDeco: ({ H }) => {
    poly([H(-14, 4), H(-10, 17), H(2, 21), H(12, 15), H(14, 4)], KW.l); // mào trên đầu
    for (const x of [-8, -3, 2, 7]) line(H(x, 7), H(x + 1, 19), 1.4, KW.d);
    poly([H(-12, -2), H(-21, 3), H(-12, 6)], KW.l); // gai bên đầu
    line(H(5, 2), H(14, 2), 2.2, KW.y); // mắt vàng
    poly([H(4, -6), H(15, -6), H(14, -12), H(5, -12)], '#f4f4ea'); // miệng nhe răng
    for (const x of [7, 10, 13]) line(H(x, -6), H(x, -12), 1, KW.d);
  },
};

// ---------- Stand không phải hình người ----------
// Mandom bám vai Ringo, dùng chính tư thế của Ringo. Toạ độ bản thiết kế lấy hông làm gốc, y hướng xuống.
function mandom(R) {
  const MD = { head: '#b8476f', dark: '#7e2c4c', plate: '#e08a74', plateD: '#b5634f', edge: '#f2b29a', bead: '#f2c14e', tent: '#cf6b8e', hi: '#d97a9c' };
  const M = (x, y) => R.T(x, -y);
  const P = (x, y) => M(x, y);
  // các tấm ghép đốt ôm quanh vai, nối xuống lưng
  for (let k = 0; k < 7; k++) {
    const a = rad(150 + k * 34);
    ell(M, 2 + Math.cos(a) * 15, -50 + Math.sin(a) * 13, 6.5, 4.5, (a * 180) / Math.PI + 90, k % 2 ? MD.plate : MD.plateD);
  }
  for (let k = 0; k < 3; k++) ell(M, -15 + k, -30 + k * 10, 5.5, 4, 8, k % 2 ? MD.plateD : MD.plate);
  // phần vai: nẹp ghép nhiều tấm chồng lên nhau, nối từ dưới đầu xuống vai sau
  const box = (x0, y0, w, h, rot, c) => {
    const a = rad(rot);
    const u = { x: Math.cos(a), y: Math.sin(a) };
    const v = { x: -u.y, y: u.x };
    poly([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => P(x0 + (u.x * i * w + v.x * j * h) / 2, y0 + (u.y * i * w + v.y * j * h) / 2)), c);
  };
  for (const [x, y, w, rot, c] of [[-17, -48, 14, -18, MD.plate], [-16, -42, 15, -10, MD.plateD], [-15, -36, 14, -4, MD.plate], [-14, -30, 12, 2, MD.plateD]]) {
    box(x, y, w, 5.5, rot, c);
    box(x, y - 1.4, w * 0.8, 1.5, rot, MD.edge); // gờ sáng
  }
  const cx = -22;
  const cy = -74;
  // hai xúc tu ngắn: một mọc từ đáy đầu Mandom, một mọc từ đáy nẹp vai, ôm sát ngực và hông Ringo
  for (const path of [[[-17, -56], [-8, -46], [2, -41], [11, -38]], [[-13, -28], [-6, -18], [2, -12], [10, -12]]]) {
    for (let i = 1; i < path.length; i++) seg(P(...path[i - 1]), P(...path[i]), 2.6 - i * 0.35, 2.25 - i * 0.35, MD.tent);
  }
  // đầu hình bầu dục, hạt vàng nối thành hình thoi
  ell(M, cx, cy, 17, 23, -14, MD.head);
  const beads = [[0, -19], [-8, -11], [8, -11], [-13, 0], [0, -4], [13, 0], [-8, 8], [8, 8], [0, 16]];
  const r = rad(-14);
  const at = ([x, y]) => P(cx + x * Math.cos(r) - y * Math.sin(r), cy + x * Math.sin(r) + y * Math.cos(r));
  for (const [a, b] of [[0, 1], [0, 2], [1, 4], [2, 4], [1, 3], [2, 5], [3, 6], [4, 6], [4, 7], [5, 7], [6, 8], [7, 8]]) line(at(beads[a]), at(beads[b]), 1.2, MD.dark);
  for (const b of beads) circ(at(b), 2.6, MD.bead);
  ell(M, cx - 7, cy - 10, 3.5, 8, -30, '#ffffff', 0.25);
}

// Geb: xúc tu nước mọc lên từ vũng nước sau lưng N'Doul, đầu là bàn tay có vuốt vươn về phía trước.
// Bản thiết kế vẽ quay trái, mặt đất ở y = 420, nên lật x lại ở đây.
function geb(R) {
  const Gc = { w: '#55c3ea', hi: '#c6f2ff', claw: '#1f5f96' };
  const ox = R.neck.x - 40;
  const floor = R.floorY ?? R.hip.y + 78;
  const M = (x, y) => ({ x: ox - x, y: floor + y - 420 });
  const P = (x, y) => M(x, y);
  ell(M, 20, 418, 58, 9, 0, Gc.w);
  ell(M, 16, 416, 38, 4.5, 0, Gc.hi, 0.8);
  const pts = [[34, 416], [24, 380], [34, 340], [46, 300], [34, 262], [10, 246], [-14, 256], [-24, 280]].map(([x, y]) => P(x, y));
  for (let i = 1; i < pts.length; i++) {
    const t = i / pts.length;
    seg(pts[i - 1], pts[i], 15 - t * 6, 15 - (t + 1 / pts.length) * 6, Gc.w);
  }
  for (let i = 2; i < 6; i++) line(add(pts[i - 1], { x: -1, y: 0 }, 4), add(pts[i], { x: -1, y: 0 }, 4), 3, Gc.hi, 0.8);
  // bàn tay và bốn ngón có đốt, vuốt sẫm
  ell(M, -28, 298, 15, 18, 10, Gc.w);
  for (const [a, b, c] of [[[-40, 304], [-50, 322], [-48, 338]], [[-32, 312], [-36, 334], [-33, 350]], [[-22, 312], [-20, 334], [-24, 350]], [[-14, 304], [-6, 320], [-10, 336]]]) {
    const A2 = P(...a);
    const B = P(...b);
    const C = P(...c);
    seg(A2, B, 4.6, 3.8, Gc.w);
    seg(B, C, 3.8, 3, Gc.w);
    const d = unit(B, C);
    poly([add(C, { x: -d.y, y: d.x }, 3), add(C, d, 10), add(C, { x: d.y, y: -d.x }, 3)], Gc.claw);
  }
  line(P(-38, 290), P(-18, 286), 3, Gc.hi, 0.8);
  for (const [x, y, r] of [[56, 390, 4], [-50, 404, 3], [4, 370, 2.6], [64, 360, 2.4]]) circ(P(x, y), r, Gc.w);
  circ(P(30, 320), 2.5, '#ffffff');
}

const SPECIAL = { mandom, geb };

// Viền: vẽ bóng một màu lệch ra 8 phía, nằm dưới hình chính
const RIM = 5;
function drawRim(g, p, name, lock) {
  const S = LOOKS[name];
  if (!S) return;
  for (let i = 0; i < 8; i++) {
    const dx = Math.cos((i * Math.PI) / 4) * RIM;
    const dy = Math.sin((i * Math.PI) / 4) * RIM;
    const q = { face: p.face };
    for (const k in p) if (p[k] && typeof p[k] === 'object') q[k] = { x: p[k].x + dx, y: p[k].y + dy };
    begin(g, q, 1, lock.rim || lock.color);
    figure(rigOf(q, S.scale || 1), S, lock.legs ? 'legs' : null);
  }
}

// ---------- Vẽ ----------
// p: tư thế (xem render.js); name: tên trong LOOKS hoặc SPECIAL; flash: true là nháy trắng, số màu là tô cả hình màu đó
// lock: { color, rim, legs } bị Kraft Work ghim: viền màu rim ôm sát dáng người và phủ màu color lên cả người (legs: chỉ hai chân)
export function drawStickNodes(g, p, name, alpha = 1, flash = false, lock = null) {
  if (lock) {
    drawRim(g, p, name, lock);
    if (!flash && !lock.legs) {
      tinted(g, lock.color, () => drawStickNodes(g, p, name, alpha));
      return;
    }
  }
  // Gần như đặc thì vẽ đặc hẳn: các khối chồng nhau nửa trong suốt sẽ lộ vết nối
  begin(g, p, alpha > 0.8 ? 1 : alpha, flash);
  const S = LOOKS[name];
  const R = rigOf(p, S?.scale || 1);
  if (S) figure(R, S, null, lock && lock.legs && !flash ? lock.color : 0);
  else SPECIAL[name]?.(R);
}
