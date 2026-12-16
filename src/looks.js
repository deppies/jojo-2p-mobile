// Cách vẽ riêng cho từng nhân vật và Stand (Ringo, N'Doul, Secco).
// Bản thiết kế: design/nhan-vat-moi.html. Mọi màu nằm trong look/standLook ở characters.js.
import { OUTLINE, at, bent, dot, frame, lerp, limb, oval, roundLine, shape, shine, stroke, subFrame, tube } from './draw.js';

// Khung thân, khung đầu và tên tay trước/sau của một tư thế
function parts(p) {
  const r = p.face > 0;
  return {
    T: frame(p.neck, p.neck, p.hip, p.face, 0, -58),
    H: frame(p.head, p.head, p.neck, p.face, 0, -78),
    back: r ? [p.elbowL, p.handL] : [p.elbowR, p.handR],
    front: r ? [p.elbowR, p.handR] : [p.elbowL, p.handL],
    legs: [
      [p.kneeL, p.footL],
      [p.kneeR, p.footR],
    ],
  };
}

const footFrame = (knee, foot, face) => frame(foot, knee, foot, face, 0, 72);

function hand(g, pt, r, color, a) {
  g.fillStyle(OUTLINE, a);
  g.fillCircle(pt.x, pt.y, r + 1.5);
  g.fillStyle(color, a);
  g.fillCircle(pt.x, pt.y, r - 1);
}

function strokeOval(g, pts, w, color, a) {
  g.lineStyle(w, color, a);
  g.strokePoints(pts, true, true);
}

// ---------- Ringo Roadagain ----------
function ringo(g, p, c, a) {
  const { T, H, back, front, legs } = parts(p);
  const arm = (sh, [el, hd], watch) => {
    bent(g, sh, el, hd, 10, c.skin, a);
    if (watch) limb(g, lerp(el, hd, 0.5), lerp(el, hd, 0.58), 10, c.watch, a);
    limb(g, lerp(el, hd, 0.76), lerp(el, hd, 0.92), 10, c.glove, a);
    hand(g, hd, 5, c.skin, a);
  };
  arm(at(T, -4, -52), back, false);

  for (const [knee, foot] of legs) {
    const F = footFrame(knee, foot, p.face);
    limb(g, at(F, 0, 60), at(F, 0, 71), 9, c.boot, a);
    limb(g, at(F, 0, 73), at(F, 13, 74), 8, c.boot, a);
    bent(g, p.hip, knee, at(F, 0, 54), 13, c.shirt, a);
    // gấu quần xếp nếp có đinh tán
    shape(g, F, 'M-8 46 L8 46 L11 62 L5 59 L0 63 L-5 59 L-11 62Z', c.shirt, a, 2);
    for (const d of [-5, 0, 5]) dot(g, F, d, 52, 1.6, c.gold, a, 0);
  }

  shape(g, T, 'M-8 -57 L-25 -76 L-18 -80 Q-8 -72 0 -66Z', c.shade, a);
  limb(g, at(T, 0, -54), p.hip, 24, c.shirt, a);
  // ngực hở và cổ áo cao loe
  shape(g, T, 'M-5 -67 L9 -66 L11 -50 L3 -20 L-7 -50Z', c.skin, a, 2);
  stroke(g, T, 'M3 -20 L2 -5 M-9 -30 Q-4 -20 -8 -10 M10 -26 Q7 -16 10 -8', c.shade, 2, a);
  shape(g, T, 'M-6 -66 L-19 -64 L-14 -50 L2 -24 L-5 -50Z', c.shirt, a);
  shape(g, T, 'M9 -66 L24 -75 L20 -58 L5 -24 L10 -48Z', c.shirt, a);
  // đai đạn vàng, khoá hồng, bao súng
  limb(g, at(T, -13, 0), at(T, 13, 4), 6, c.gold, a);
  stroke(g, T, 'M-11 -2 L-11 3 M-8 -2 L-8 3 M-5 -1 L-5 4', c.leather, 1.5, a);
  dot(g, T, 4, 2.5, 7, c.buckle, a);
  dot(g, T, 4, 2.5, 3, c.gold, a, 1.5);
  shape(g, T, 'M14 5 L15 -3 L21 -11 L27 -9 L24 0 L22 6Z', c.leather, a, 2);
  shape(g, T, 'M11 5 L23 7 L21 31 L14 31Z', c.gold, a);

  const sh = at(T, 6, -52);
  arm(sh, front, true);
  limb(g, sh, lerp(sh, front[0], 0.42), 15, c.shirt, a); // tay áo ngắn
  roundLine(g, lerp(sh, front[0], 0.05), lerp(sh, front[0], 0.42), 2, c.shade, a);

  // đầu, tóc bạc rẽ bên, ria dài, râu cằm
  dot(g, H, 0, -78, 17, c.skin, a);
  dot(g, H, -11, -76, 3.5, c.skin, a, 2);
  shape(g, H, 'M-16 -78 Q-24 -96 -8 -101 Q8 -106 16 -94 Q21 -86 17 -76 Q14 -84 8 -89 Q0 -84 -9 -85 Q-11 -78 -16 -78Z', c.hair, a);
  stroke(g, H, 'M-13 -88 Q-6 -97 6 -97 M-4 -89 Q5 -94 11 -90', 0xffffff, 2, 0.7 * a);
  const ria = 'M0 -61 Q-1 -68 2 -71 Q8 -75 11 -71 L12 -62';
  stroke(g, H, ria, OUTLINE, 4.5, a);
  stroke(g, H, ria, c.hair, 2.2, a);
  dot(g, H, 6.5, -64.5, 2.8, c.hair, a, 1.5);
}

// Mandom bám vào người Ringo, nên dùng chính tư thế của Ringo
function mandom(g, p, c, a) {
  const { T } = parts(p);
  for (const d of [
    'M-30 -24 Q-50 0 -36 18 Q-26 32 -40 50',
    'M-24 -18 Q-2 -22 8 -34',
    'M-28 -4 Q-12 12 6 -8 Q14 -18 26 -14',
    'M-31 8 Q-14 30 8 18',
    'M22 -40 Q46 -22 38 4 Q34 24 46 38',
    'M17 -36 Q4 -22 14 -2',
  ])
    tube(g, T, d, c.tendril, 4, a, c.outline);
  // các tấm vai ghép đốt
  for (const [x, y, r, w, h] of [
    [-32, 12, 6, 17, 13], [-35, -3, 2, 19, 14], [-35, -19, -6, 22, 15], [-30, -35, -20, 24, 16],
    [34, -18, 18, 16, 12], [29, -33, 32, 19, 13],
  ]) {
    const P = subFrame(T, x, y, r);
    const u = w / 2;
    const v = h / 2;
    shape(g, P, `M${-u} ${-v} L${u} ${-v} L${u} ${v} L${-u} ${v}Z`, c.accent, a, 2.5, c.outline);
    stroke(g, P, `M${4 - u} ${4 - v} L${u - 4} ${4 - v} L${u - 4} ${v - 4} L${4 - u} ${v - 4} L${4 - u} ${4 - v}`, c.outline, 1.3, 0.6 * a);
  }
  // đầu gắn hạt vàng nối thành hình thoi
  const E = subFrame(T, -27, -66, -14);
  const pts = oval(E, 0, 0, 19, 25);
  g.fillStyle(c.body, a);
  g.fillPoints(pts, true, true);
  strokeOval(g, pts, 3, c.outline, a);
  stroke(g, E, 'M-12 -15 L12 -5 M-17 -4 L14 10 M-16 8 L6 19 M12 -15 L-12 -5 M17 -4 L-14 10 M16 8 L-6 19 M0 -21 L12 -15 M0 -21 L-12 -15', c.outline, 1.5, 0.75 * a);
  for (const [x, y] of [[0, -20], [-9, -14], [9, -14], [0, -10], [-14, -4], [14, -4], [-7, -2], [7, -2], [0, 4], [-13, 8], [13, 8], [-6, 13], [6, 13], [0, 19]])
    dot(g, E, x, y, 2.6, c.bead, a, 1.5, c.outline);
}

// ---------- N'Doul ----------
function ndoul(g, p, c, a) {
  const { T, H, back, front, legs } = parts(p);
  shape(g, T, 'M-9 -58 Q-30 -36 -35 46 L-27 41 L-20 49 L-11 43 L-2 48 L4 -50Z', c.capeDark, a);
  const arm = (sh, [el, hd]) => {
    bent(g, sh, el, hd, 10, c.skin, a);
    limb(g, lerp(el, hd, 0.58), lerp(el, hd, 0.72), 10, c.gold, a);
    hand(g, hd, 6, c.skin, a);
  };
  arm(at(T, -4, -52), back);
  for (const [knee, foot] of legs) {
    const F = footFrame(knee, foot, p.face);
    bent(g, p.hip, knee, at(F, 0, 70), 13, c.pants, a);
    limb(g, at(F, 0, 73), at(F, 13, 74), 8, c.shoes, a);
  }
  // áo trắng, gi lê sọc
  limb(g, at(T, 0, -54), p.hip, 23, c.shirt, a);
  shape(g, T, 'M-11 -54 L-1 -54 L2 -30 L0 6 L-12 6Z', c.vest, a, 2);
  shape(g, T, 'M12 -54 L8 -54 L6 -30 L8 6 L12 6Z', c.vest, a, 2);
  stroke(g, T, 'M-9 -20 L-9 4 M-5 -22 L-5 4 M-1 -22 L-2 4 M10 -22 L10 4', c.stripe, 1.6, a);
  limb(g, at(T, 1, -64), at(T, 2, -52), 10, c.skin, a);
  roundLine(g, at(T, -10, 5), at(T, 11, 5), 4, c.shoes, a);

  // gậy kim loại chia đốt, ba viên ngọc ở tay cầm, đi theo bàn tay trước
  const C = frame(front[1], p.neck, p.hip, p.face, 31, -19);
  limb(g, at(C, 31, -34), at(C, 33, 52), 4, c.steel, a);
  for (const y of [0, 18, 36]) dot(g, C, 31.5 + y * 0.02, y, 4.4, c.steel, a, 2);
  limb(g, at(C, 31, -36), at(C, 20, -43), 4.5, c.steel, a);
  dot(g, C, 31, -36, 4.8, c.gold, a, 2);
  dot(g, C, 31.5, -28, 4, c.jewel, a, 2);
  dot(g, C, 19, -43.5, 4.4, c.gold, a, 2);
  arm(at(T, 6, -51), front);

  // khăn choàng phủ vai
  shape(g, T, 'M-6 -60 Q-22 -56 -25 -30 Q-27 8 -28 40 L-19 44 L-12 38 Q-13 0 -8 -28 Q2 -36 13 -37 Q20 -42 18 -51 Q13 -58 7 -58 L2 -50Z', c.cape, a);
  stroke(g, T, 'M-17 -40 Q-20 -6 -20 32 M-8 -54 Q-13 -48 -15 -36 M6 -52 Q4 -47 -2 -42', c.capeDark, 2.5, a);

  // tóc xoè tua tủa, băng trán, râu cằm, khuyên tròn
  shape(g, H, 'M-13 -84 L-38 -78 L-25 -87 L-41 -92 L-25 -95 L-35 -106 L-19 -102 L-23 -116 L-9 -106 L-6 -119 L2 -107 L12 -117 L13 -105 L27 -111 L21 -99 L35 -98 L24 -92 L33 -84 L14 -86Z', c.hair, a);
  shape(g, H, 'M-13 -86 Q-19 -74 -13 -64 L-5 -72Z', c.hair, a, 1.5);
  dot(g, H, 0, -78, 17, c.skin, a);
  shape(g, H, 'M-17 -90 Q-8 -96 0 -94 Q10 -97 17 -89 L17 -81 Q9 -87 1 -85 Q-8 -87 -17 -81Z', c.gold, a);
  shape(g, H, 'M1 -63 Q7 -70 13 -67 Q13 -59 7 -56 Q2 -58 1 -63Z', c.hair, a, 1);
  dot(g, H, -11, -76, 3.2, c.skin, a, 1.8);
  const hoop = oval(H, -13, -67, 4.5, 7);
  strokeOval(g, hoop, 5, OUTLINE, a);
  strokeOval(g, hoop, 2.4, c.gold, a);
}

// Geb trồi lên từ vũng nước trên sàn (p.floorY), phía sau N'Doul, bàn tay vươn về phía đối thủ
function geb(g, p, c, a) {
  const o = { x: p.neck.x - p.face * 30, y: p.floorY };
  const F = { x: o.x, y: o.y, rx: -p.face, ry: 0, dx: 0, dy: 1, ax: 0, ay: 76 };
  const pool = oval(F, 18, 68, 46, 11);
  g.fillStyle(c.body, a);
  g.fillPoints(pool, true, true);
  strokeOval(g, pool, 3, c.outline, a);
  strokeOval(g, oval(F, 14, 66, 31, 5.5), 2, c.accent, a);
  tube(g, F, 'M34 66 Q16 34 36 2 Q58 -38 36 -72 Q18 -98 -6 -84 Q-24 -72 -25 -42', c.body, 20, a, c.outline);
  stroke(g, F, 'M30 58 Q18 34 36 2 M44 -20 Q50 -44 34 -66 M24 -80 Q8 -92 -6 -80', c.accent, 3, 0.85 * a);
  stroke(g, F, 'M40 48 Q30 28 42 6 M50 -34 Q50 -52 42 -64', c.claw, 3, 0.8 * a);
  // ngón tay có đốt, đầu vuốt sẫm
  for (const [s, k, e, tip] of [
    [[-32, -24], [-46, -20], [-50, -6], [-54, 8]],
    [[-12, -24], [1, -18], [0, -4], [-6, 8]],
    [[-28, -14], [-36, 4], [-33, 18], [-38, 33]],
    [[-16, -14], [-13, 6], [-15, 20], [-22, 34]],
  ]) {
    bent(g, at(F, ...s), at(F, ...k), at(F, ...e), 8, c.body, a, c.outline);
    dot(g, F, k[0], k[1], 2.4, c.accent, a, 0);
    const nx = (tip[1] - e[1]) * 0.28;
    const ny = (tip[0] - e[0]) * 0.28;
    shape(g, F, `M${e[0] - nx} ${e[1] + ny} L${tip[0]} ${tip[1]} L${e[0] + nx} ${e[1] - ny}Z`, c.claw, a, 2, c.outline);
  }
  shape(g, F, 'M-38 -44 Q-25 -51 -11 -43 Q-5 -28 -10 -14 Q-22 -4 -35 -14 Q-42 -28 -38 -44Z', c.body, a, 3, c.outline);
  shape(g, F, 'M-41 -46 Q-25 -56 -8 -46 Q-8 -38 -13 -40 Q-15 -30 -18 -39 Q-23 -42 -27 -38 Q-29 -27 -32 -38 Q-40 -37 -41 -46Z', c.accent, a, 2, c.outline);
  for (const [x, y, r] of [[12, 40, 4], [-8, 50, 3], [55, 34, 3.5], [-44, 46, 2.8]]) dot(g, F, x, y, r, c.body, a, 2, c.outline);
}

// ---------- Secco (luôn mặc Oasis) ----------
function secco(g, p, c, a) {
  const { T, H, back, front, legs } = parts(p);
  // hàng mũi khâu đỏ dọc theo đoạn u -> v
  const stitches = (u, v, n, w) => {
    const L = Math.hypot(v.x - u.x, v.y - u.y) || 1;
    const nx = (-(v.y - u.y) / L) * w;
    const ny = ((v.x - u.x) / L) * w;
    for (let i = 0; i < n; i++) {
      const m = lerp(u, v, (i + 0.5) / n);
      const s = { x: m.x - nx, y: m.y - ny };
      const e = { x: m.x + nx, y: m.y + ny };
      roundLine(g, s, e, 4.2, c.stitchDark, a);
      roundLine(g, s, e, 2.4, c.stitch, a);
    }
  };
  const along = (u, v, t0, t1, n, w) => stitches(lerp(u, v, t0), lerp(u, v, t1), n, w);
  const arm = (sh, [el, hd]) => {
    bent(g, sh, el, hd, 11, c.suit, a);
    along(sh, el, 0.25, 0.85, 3, 4);
    along(el, hd, 0.3, 0.7, 3, 4);
    hand(g, hd, 8, c.light, a);
  };
  arm(at(T, -4, -52), back);
  for (const [knee, foot] of legs) {
    const F = footFrame(knee, foot, p.face);
    bent(g, p.hip, knee, at(F, 0, 70), 13, c.suit, a);
    along(p.hip, knee, 0.4, 0.9, 3, 4);
    along(knee, foot, 0.2, 0.65, 3, 4);
    limb(g, at(F, 0, 73), at(F, 13, 74), 9, c.suit, a);
  }
  limb(g, at(T, 0, -54), p.hip, 25, c.suit, a);
  shine(g, at(T, 0, -50), p.hip, 25, a);
  stroke(g, T, 'M-9 -14 Q-6 -10 -3 -14 M0 -16 Q3 -12 6 -16 M-5 -6 Q-2 -2 1 -6 M3 -7 Q6 -3 9 -7', c.dark, 1.6, a);
  // khe hở trên ngực khâu chỉ đỏ
  shape(g, T, 'M-9 -36 Q1 -32 11 -37 Q2 -25 -9 -36Z', c.skin, a, 2);
  stitches(at(T, -7, -34), at(T, 9, -34), 3, 5);
  arm(at(T, 4, -52), front);
  // mũ trùm kín, chỉ hở khe mắt
  dot(g, H, 0, -78, 19, c.suit, a);
  shape(g, H, 'M-11 -78 Q1 -86 17 -81 L17 -72 Q3 -76 -9 -70Z', c.skin, a, 2);
  stitches(at(H, -13, -87), at(H, 14, -89), 4, 2.6);
  stitches(at(H, -6, -93), at(H, 8, -94), 2, 2.4);
  stitches(at(H, -15, -76), at(H, -11, -66), 2, 2.6);
  const thread = 'M-7 -83 Q-12 -74 -6 -66 M-1 -85 Q-5 -75 0 -65 M13 -85 L5 -68 M16 -82 Q20 -74 13 -67';
  stroke(g, H, thread, OUTLINE, 4.4, a);
  stroke(g, H, thread, c.thread, 2.4, a);
}

export const FIGURES = { ringo, ndoul, secco };
export const STANDS = { mandom, geb };
