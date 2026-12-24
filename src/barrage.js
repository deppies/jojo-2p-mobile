// Đấm liên hoàn (barrage) dùng chung cho mọi Stand cận chiến: nhịp hai tay, dáng Stand, loạt nắm đấm nhoè, vệt chấn động, chớp trúng đòn.
// Mẫu người dùng chọn: Star Platinum trong bản Mugen JUS Jotaro Part 6, xem design/ghi-chu/dam-lien-hoan.md.
// Ở đây chỉ có hình và nhịp để vẽ; sát thương, tầm, thời gian nằm trong TUNE của từng nhân vật.
//
// b = { x, y, u, side, t, ms, hits, reach, colors }
//   x, y: cổ Stand (hay gốc cánh tay thép); u: hướng đấm; side: 1 / -1 quay mặt; t: ms từ cú đầu; ms: đấm bấy lâu; hits: số cú;
//   reach: tay duỗi hết dài bấy nhiêu; colors: { fist, dark, cuff, light, glow }
// Mọi thứ tính thẳng từ t nên tạm dừng, khựng hay tua thời gian đều khớp.

const TAU = Math.PI * 2;
const SWING = 66; // mỗi cú đấm (một tay) kéo dài bấy lâu (ms), hai tay luân phiên
const WIND = 115; // cú cuối: co tay lấy đà bấy lâu
const LEAN = 9; // cả thân chồm tới bấy nhiêu, vai đi theo
const SNAP = 38; // cú cuối: bật tay ra trong bấy lâu
// Hướng từng cú so với hướng đấm (radian): chéo lên, thẳng, chéo xuống... không cú nào giống cú trước
const LINES = [-0.08, 0.5, -0.62, 0.22, -0.34, 0.66, 0.04, -0.52, 0.36];

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const out3 = (k) => 1 - (1 - k) ** 3;
const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
export const hash = (i) => {
  const v = Math.sin(i * 78.233 + 4.17) * 43758.5453;
  return v - Math.floor(v);
};

// Cú cuối chạm lúc nào (khớp với nhịp tính sát thương: cú thứ hits)
export const finishAt = (b) => b.ms * (1 - 1 / b.hits);

// Còn trong loạt đấm (cú cuối chưa co tay lấy đà)
export const stillWild = (b) => b.t < finishAt(b) - WIND;

// ---------- Hai tay ----------
// Tay i (0, 1) đang ở đâu: { x, y, from: vai, ext: duỗi 0..1, active: đang là tay đấm }
export function barrageArm(b, i) {
  const { u, side, t, reach } = b;
  const end = finishAt(b);
  const at = (a, o) => ({ x: b.x + u.x * a - u.y * o * side, y: b.y + u.y * a + u.x * o * side }); // o dương: phía dưới khi đấm ngang
  const rib = at(-15 - i * 4, 22);
  if (t >= end - WIND) {
    // Cú cuối: tay 0 kéo hết ra sau rồi bật thẳng, tay kia khép ở sườn
    const from = at(4 + LEAN, 8);
    if (i) return { ...rib, from, ext: 0, active: false };
    const back = at(-30, 4);
    const far = at(4 + LEAN + reach, 8);
    const k = out3(seg(t, end - SNAP, end));
    const h = t < end - SNAP ? mix(rib, back, out3(seg(t, end - WIND, end - SNAP - 20))) : mix(back, far, k);
    return { ...h, from, ext: k, active: true };
  }
  const q = t / SWING;
  const n = Math.floor(q);
  const v = q - n;
  const active = n % 2 === i;
  // Bật ra gần như tức thì, giữ duỗi thẳng, rồi rút về lúc tay kia bật ra
  const m = active ? n : n - 1;
  const ext = active ? out3(clamp01(v / 0.3)) : m < 0 ? 0 : 1 - clamp01(v / 0.45);
  const a = LINES[((m % LINES.length) + LINES.length) % LINES.length];
  const from = at(LEAN + (active ? 9 : -4), 8);
  const [c, s] = [Math.cos(a) * reach, Math.sin(a) * reach];
  const tip = at(LEAN + 9 + c, 8 + s);
  return { ...mix(rib, tip, ext), from, ext, active };
}

// Dáng Stand. elbowAt: hàm gập khuỷu của Fighter; arm: cánh tay dài bấy nhiêu; legs(k, gối trước, chân trước, gối sau, chân sau)
// back: đang lấy đà tới đâu (0..1, null là đã đấm); rest: thu về tới đâu (0..1)
export function poseBarrage(pose, b, { elbowAt, arm, legs, wind, rest, now }) {
  const { x, y, side: f, t } = b;
  const hands = (fn) => {
    [f > 0 ? 'R' : 'L', f > 0 ? 'L' : 'R'].forEach((s, i) => {
      const h = fn(i);
      pose['elbow' + s] = elbowAt(h.from || { x: x + f * 4, y: y + 8 }, h, arm / 2 + 1, arm / 2 + 1, f);
      pose['hand' + s] = { x: h.x, y: h.y };
    });
  };
  if (t < 0) {
    // Lấy đà: ngả ra sau, hạ thấp, hai nắm đấm kéo về sườn, rung lên
    const k = out3(wind);
    const shake = k > 0.8 ? Math.sin(now * 0.9) * 1.4 : 0;
    pose.neck = { x: x - f * 10 * k + shake, y: y + 6 * k };
    pose.head = { x: x - f * 9 * k + shake, y: y - 18 };
    pose.hip = { x: x + f * 3 * k, y: y + 59 };
    legs(k, [18, 22], [17, 50], [-12, 26], [-32, 50]);
    hands((i) => ({ x: x - f * (18 + i * 12) * k, y: y + 24 - i * 6 }));
    return;
  }
  // Tấn thật rộng, thấp; mỗi cú cả thân xoay theo: vai và đầu giật tới, hông giật ngược lại
  const k = 1 - rest;
  const end = finishAt(b);
  const last = t >= end - WIND;
  const n = Math.floor(t / SWING);
  const v = t / SWING - n;
  const hit = last ? 0 : (n % 2 ? -1 : 1) * out3(clamp01(v / 0.3)); // tay nào đang ra
  const pull = last ? out3(seg(t, end - WIND, end - SNAP)) * (1 - seg(t, end - SNAP, end)) : 0;
  const push = last ? out3(seg(t, end - SNAP, end)) : 0;
  const bob = last ? 0 : (hash(n) - 0.5) * 5;
  const lean = 9 + 3 * hit - 20 * pull + 9 * push;
  pose.neck = { x: x + f * lean * k, y: y + (5 + bob * 0.6) * k };
  pose.head = { x: x + f * (lean + 7 + hit * 1.5) * k, y: y - 18 * k - 24 * (1 - k) + bob * k };
  pose.hip = { x: x - f * (12 + 3 * hit - 6 * pull) * k, y: y + 58 + 3 * k };
  legs(k, [28, 16], [33, 47], [-22, 20], [-52, 44]);
  if (rest <= 0) hands((i) => barrageArm(b, i));
  else {
    const e = out3(rest);
    hands((i) => (i ? { x: x + f * (-10 + 30 * e), y: y + 24 - 6 * e } : { x: x + f * (4 + LEAN + (b.reach - 34 * e) * b.u.x * f), y: y + 8 + b.u.y * b.reach * (1 - e) + 14 * e }));
  }
}

// ---------- Hình quanh nắm đấm ----------
// Vẽ TRƯỚC Stand (nằm dưới): vạch gió trắng tạt ngang sau vai
export function drawBarrageBack(g, b) {
  const { t, u, side } = b;
  if (t < 0 || t >= finishAt(b) - WIND) return;
  drawFists(g, b, 1);
  for (let i = 0; i < 7; i++) {
    const q = t / 100 + i * 0.37;
    const n = Math.floor(q);
    const v = q - n;
    const o = -34 + 78 * hash(n * 9 + i);
    const a = -62 + 50 * v + 26 * hash(n + i * 3);
    const len = 46 + 46 * hash(n * 5 + i);
    const w = (i % 3 ? 1.6 : 3) * (1 - v * 0.7);
    const p = (da, d) => ({ x: b.x + u.x * (a + da) - u.y * (o + d) * side, y: b.y + u.y * (a + da) + u.x * (o + d) * side });
    g.fillStyle(i % 2 ? 0xffffff : b.colors.glow, 0.8 * (1 - v));
    g.fillPoints([p(0, 0), p(len * 0.6, -w), p(len, 0), p(len * 0.6, w)], true);
  }
}

// Vẽ SAU Stand (đè lên): loạt nắm đấm nhoè chỉ còn vệt ngang, xen các vệt chấn động trắng hình lưỡi liềm lởm chởm
export function drawBarrageFront(g, b) {
  const { t, u, side, reach, colors } = b;
  const end = finishAt(b);
  if (t < 0) return;
  const at = (a, o) => ({ x: b.x + u.x * a - u.y * o * side, y: b.y + 8 + u.y * a + u.x * o * side });
  if (t >= end - WIND) {
    // Cú cuối: một vệt thẳng to sau nắm đấm, tắt nhanh
    const k = t - (end - SNAP);
    if (k < 0 || k > SNAP + 90) return;
    const fade = 1 - seg(k, SNAP, SNAP + 90);
    const tip = 4 + LEAN + reach * out3(seg(k, 0, SNAP));
    for (const [w, c, al] of [[15, colors.glow, 0.6], [7, 0xffffff, 0.95]]) {
      g.fillStyle(c, al * fade);
      g.fillPoints([at(tip - reach - 60, 0), at(tip - 12, -w), at(tip + 14, 0), at(tip - 12, w)], true);
    }
    return;
  }
  drawFists(g, b, 0);
  // Vệt chấn động
  const grow = seg(t, 0, 90);
  for (let i = 0; i < 4; i++) {
    const q = t / 104 + i * 0.27;
    const n = Math.floor(q);
    const v = q - n;
    const s = n * 31 + i * 7;
    const r = (20 + 17 * hash(s)) * (0.8 + 0.4 * v) * (0.5 + 0.5 * grow);
    const c = at(LEAN + reach * (0.9 + 0.65 * hash(s + 1)) - r * 0.7 + 14 * v, 84 * (hash(s + 2) - 0.5));
    crescent(g, c, Math.atan2(u.y, u.x) + (hash(s + 3) - 0.5) * 0.9, r, 1 - v ** 3, s, i % 3 ? 0xffffff : colors.light);
  }
}

// Loạt nắm đấm nhoè. half 1: nửa nằm sau lưng Stand, 0: nửa đè lên trước, chừa chỗ cho cánh tay thật
function drawFists(g, b, half) {
  const { t, u, side, reach, colors } = b;
  const at = (a, o) => ({ x: b.x + u.x * a - u.y * o * side, y: b.y + 8 + u.y * a + u.x * o * side });
  const grow = seg(t, 0, 90);
  // Nắm đấm nhoè: mỗi cái sống rất ngắn rồi nhảy sang chỗ khác
  for (let i = half; i < 18; i += 2) {
    const q = t / (72 + (i % 4) * 9) + i * 0.618;
    const n = Math.floor(q);
    const v = q - n;
    const s = n * 17 + i * 3;
    const spread = 1.9 * hash(s) - 0.95;
    const a = (half ? 22 : 52) + (half ? reach * 1.1 : reach * 0.6) * hash(s + 1) * grow + 34 * v;
    const o = spread * (30 + a * 0.42);
    const z = 0.75 + 0.5 * hash(s + 2);
    const tail = 15 + 20 * hash(s + 4) + 10 * v;
    const tone = i % 4;
    const p = (x, y) => at(a + x * z, o + y * z);
    // đuôi xé thành ba vệt dài ngắn khác nhau
    g.fillStyle(tone === 0 ? colors.cuff : tone === 1 ? colors.dark : colors.fist, 1 - v * 0.45);
    g.fillPoints([p(10, 0), p(6, -6.5), p(-tail * 0.7, -6), p(-5, -3), p(-tail, -0.8), p(-6, 1.4), p(-tail * 0.55, 5.6), p(5, 6.5)], true);
    if (tone > 1) {
      g.fillStyle(colors.light, 0.95 - v * 0.5);
      g.fillPoints([p(9, -1), p(5, -5.4), p(-tail * 0.35, -4.6), p(2, -1.4)], true);
    }
  }
}

// Lưỡi liềm lởm chởm gai, lưng cong về hướng đấm. k: độ dày (mỏng dần rồi mất)
function crescent(g, c, ang, r, k, seed, color) {
  const N = 12;
  const outer = [];
  const inner = [];
  for (let i = 0; i <= N; i++) {
    const w = i / N;
    const a = ang + (w - 0.5) * 2.5;
    const fat = Math.sin(w * Math.PI) * 1.5;
    const thorn = i % 2 ? (0.12 + 0.42 * hash(seed + i)) * k : 0;
    const cut = i % 3 === 1 ? 0.2 * hash(seed + i * 2) * k : 0;
    outer.push({ x: c.x + Math.cos(a) * r * (1 + thorn), y: c.y + Math.sin(a) * r * (1 + thorn) * 1.25 });
    inner.push({ x: c.x + Math.cos(a) * r * (1 - fat * 0.3 * k - cut), y: c.y + Math.sin(a) * r * (1 - fat * 0.3 * k - cut) * 1.25 });
  }
  g.fillStyle(color, 0.35 + 0.65 * k);
  g.fillPoints([...outer, ...inner.reverse()], true);
}

// ---------- Hiệu ứng một lần ----------
// Hình vẽ một lần rồi tan: draw(g) vẽ quanh gốc (0, 0)
export function flash(scene, x, y, depth, to, draw) {
  const g = scene.add.graphics({ x, y }).setDepth(depth);
  draw(g);
  scene.tweens.add({ targets: g, alpha: 0, ease: 'Quad.easeIn', ...to, onComplete: () => g.destroy() });
}
export function starShape(g, n, r, inner, color, seed, rot = 0) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n;
    const d = i % 2 ? r * inner : r * (0.65 + 0.5 * hash(i + seed));
    pts.push({ x: Math.cos(a) * d, y: Math.sin(a) * d });
  }
  g.fillStyle(color, 1);
  g.fillPoints(pts, true);
}
// Gai nhọn dài ngắn hẳn khác nhau, toả từ một điểm
function burstShape(g, n, r, thin, color, seed) {
  g.fillStyle(color, 1);
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.7 * hash(seed + i)) / n) * TAU;
    const d = r * (0.4 + 0.75 * hash(seed + i * 3));
    const w = thin * (0.6 + 0.6 * hash(seed + i * 7));
    const [c, s] = [Math.cos(a), Math.sin(a)];
    g.fillPoints([{ x: -s * w, y: c * w }, { x: c * d, y: s * d }, { x: s * w, y: -c * w }, { x: -c * w, y: -s * w }], true);
  }
  g.fillCircle(0, 0, thin * 1.15);
}

// Mỗi cú trúng: chùm gai to lõi trắng ở chỗ trúng, vòng xung kích, vài mảnh văng về phía sau người bị đánh
export function barrageHit(scene, at, u, colors, size = 1) {
  const seed = Math.random() * 100;
  const dir = Math.atan2(u.y, u.x);
  flash(scene, at.x, at.y, 7, { duration: 95, scale: 1.2 }, (g) => {
    burstShape(g, 12, 60 * size, 6 * size, colors.glow, seed);
    burstShape(g, 9, 40 * size, 5 * size, colors.light, seed + 5);
    burstShape(g, 7, 28 * size, 5 * size, 0xffffff, seed + 11);
  });
  const ring = scene.add.circle(at.x, at.y, 30 * size).setStrokeStyle(3.5, colors.glow, 0.8).setScale(0.5).setDepth(6);
  scene.tweens.add({ targets: ring, scale: 1.7, alpha: 0, duration: 210, ease: 'Quad.easeOut', onComplete: () => ring.destroy() });
  flash(scene, at.x, at.y, 7, { duration: 230, x: at.x + u.x * 46 * size, y: at.y + u.y * 46 * size, scale: 1.5 }, (g) => {
    for (let i = 0; i < 5; i++) {
      const a = dir + (hash(seed + i * 5) - 0.5) * 2.4;
      const d = (24 + 26 * hash(seed + i)) * size;
      const l = 6 + 9 * hash(seed + i * 2);
      const [c, s] = [Math.cos(a), Math.sin(a)];
      g.fillStyle(i % 2 ? 0xffffff : colors.glow, 1);
      g.fillPoints([{ x: c * d - s * 2.2, y: s * d + c * 2.2 }, { x: c * (d + l), y: s * (d + l) }, { x: c * d + s * 2.2, y: s * d - c * 2.2 }], true);
    }
  });
}
