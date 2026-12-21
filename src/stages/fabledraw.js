// Dáng và hình vẽ cho các nhân vật truyện của map Bohemian Rhapsody. Luật chơi: fables.js. Hình từng người: src/figures/stick/.
import { drawStickNodes } from '../sticknodes.js';
import { begin } from '../figures/core.js';
import { px } from '../figures/props.js';
import { ITEMS } from '../figures/stick/index.js';
import { figure, stand, walk } from './towerman.js';

export const clamp01 = (v) => Math.max(0, Math.min(1, v));
export const ease = (v) => { const k = clamp01(v); return k * k * (3 - 2 * k); };

// Đặt dáng p vào chỗ (x, y), cỡ s; lay: 0 đứng .. 1 nằm bẹp ra sau quanh gót chân (trang sách nổi gập lại)
export function puppet(p, x, y, s = 1, lay = 0) {
  const a = -p.face * lay * 1.5;
  const [c, n] = [Math.cos(a) * s, Math.sin(a) * s];
  const q = { face: p.face, floorY: p.floorY };
  for (const [k, v] of Object.entries(p)) if (v?.x !== undefined) q[k] = { x: x + v.x * c - v.y * n, y: y + v.x * n + v.y * c };
  return q;
}

// Van Gogh co rúm người ôm đầu (sợ khẩu súng)
export const cower = (dir, now) => {
  const s = Math.sin(now / 35) * 2;
  return figure(dir, { lean: 16 + s, armF: [62 + s, 168], armB: [74 - s, 176], legF: [24, -34], legB: [34, -26] });
};
// Pinocchio lấy đà rồi chồm tới. k: 0 ngả ra sau, 1 rướn thẳng tới trước
export const stab = (dir, k) => figure(dir, {
  lean: -22 + 40 * k, armF: [-20 - 34 * k, 30 - 50 * k], armB: [50 - 90 * k, 100 - 120 * k], legF: [-6 - 26 * k, -20 - 16 * k], legB: [16 + 24 * k, -4 + 8 * k],
});
export { stand, walk };

// Vệt cọ xoắn ốc cam, xanh lá, xanh lam trôi quanh đầu Van Gogh. (x, y): tâm đầu
const STROKES = [0xd98a3c, 0x4f9a56, 0x3f7fc4, 0xe8b45a, 0x2f6f5c];
const CURLS = [[-46, -8, 15, 1], [40, -34, 17, -1], [-26, -48, 13, -1], [50, 6, 11, 1], [8, -62, 10, 1]];
export function drawSwirls(g, x, y, now) {
  CURLS.forEach(([dx, dy, R, w], n) => {
    const cx = x + dx + Math.sin(now / 900 + n * 2) * 4;
    const cy = y + dy + Math.cos(now / 1100 + n) * 4;
    for (let i = 0; i < 9; i++) {
      const a = w * (now / 700 + i * 0.95) + n;
      const r = R * (0.2 + i * 0.1);
      const [ax, ay] = [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
      const b = a + w * 0.55;
      g.lineStyle(2.4, STROKES[(i + n) % STROKES.length], 0.92);
      g.lineBetween(ax, ay, cx + Math.cos(b) * (r + R * 0.05), cy + Math.sin(b) * (r + R * 0.05));
    }
  });
}

// Cuốn sách tranh mở ra trên mặt đất, nhân vật dựng lên từ đó. k: 0 gập .. 1 mở hẳn
export function drawBook(g, x, y, k, w = 62) {
  if (k <= 0) return;
  const e = ease(k);
  const lift = (1 - e) * 46; // hai bìa còn dựng đứng lúc chưa mở hết
  for (const s of [-1, 1]) {
    const out = x + s * w * (0.12 + 0.88 * e);
    g.fillStyle(s < 0 ? 0x9c2f3a : 0x7d2430, 1);
    g.fillPoints([{ x, y: y + 5 }, { x: out + s * 4, y: y + 3 - lift }, { x: out + s * 4, y: y - 9 - lift }, { x, y: y - 6 }], true);
    g.fillStyle(s < 0 ? 0xf7f1df : 0xe9e0c8, 1);
    g.fillPoints([{ x, y: y + 2 }, { x: out, y: y - lift }, { x: out - s * 5, y: y - 9 - lift }, { x, y: y - 9 }], true);
    g.lineStyle(1.4, 0xb6a98a, 1);
    for (const t of [0.35, 0.6]) g.lineBetween(x + (out - x) * 0.2, y - 6 + t * 6 - lift * 0.2, x + (out - x) * 0.82, y - 7 + t * 6 - lift * 0.82);
  }
}

// Tờ giấy rách bay tung lúc nhân vật bị đánh tan. k: 0..1
export function drawScraps(g, x, y, k) {
  if (k <= 0 || k >= 1) return;
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI * (0.05 + (0.9 * i) / 11);
    const d = (50 + ((i * 37) % 60)) * (1 - (1 - k) ** 2);
    const [px0, py] = [x + Math.cos(a) * d, y + Math.sin(a) * d + 70 * k * k];
    const r = (6 + (i % 3) * 2) * (1 - k * 0.6);
    const t = k * 7 + i;
    const [c, s] = [Math.cos(t) * r, Math.sin(t) * r];
    g.fillStyle([0xf7f1df, 0xe3d8bd, 0xd98a3c, 0x7fa65c][i % 4], 1);
    g.fillPoints([{ x: px0 + c, y: py + s * 0.6 }, { x: px0 - s, y: py + c * 0.6 }, { x: px0 - c, y: py - s * 0.6 }, { x: px0 + s, y: py - c * 0.6 }], true);
  }
}

// Dấu chấm than đỏ trên đầu: nhân vật này chạm vào là có chuyện (người đi ở nền thì không có)
export function drawAlert(g, x, y, now) {
  const b = y + Math.sin(now / 220) * 3;
  g.fillStyle(0x14081f, 1);
  g.fillTriangle(x - 13, b - 25, x + 13, b - 25, x, b + 4);
  g.fillStyle(0xe8283c, 1);
  g.fillTriangle(x - 9.6, b - 22.6, x + 9.6, b - 22.6, x, b - 1.6);
  g.fillStyle(0xffffff, 1);
  g.fillRect?.(x - 1.5, b - 20.4, 3, 8);
  g.fillCircle(x, b - 9, 1.7);
}

// ---------- Bay ngang trời ----------
const fly = (dir, o) => figure(dir, { seat: true, ...o });
const POSE = {
  astro: (d) => fly(d, { lean: 84, armF: [104, 100], armB: [92, 96], legF: [-86, -88], legB: [-92, -86] }),
  mazinger: (d) => fly(d, { lean: 84, armF: [98, 94], armB: [90, 92], legF: [-86, -88], legB: [-92, -88] }),
  tetsujin: (d) => fly(d, { lean: 80, armF: [112, 60], armB: [96, 54], legF: [-84, -86], legB: [-92, -86] }),
  peterpan: (d, t) => fly(d, { lean: 78, armF: [84 + 5 * Math.sin(t / 300), 90], armB: [150, 160], legF: [-78, -92], legB: [-92, -80 - 6 * Math.sin(t / 240)] }),
  tinker: (d, t) => fly(d, { lean: 40, armF: [80, 110], armB: [60, 40], legF: [-30, -70], legB: [-50 + 8 * Math.sin(t / 160), -80] }),
  aladdin: (d) => fly(d, { lean: 2, armF: [20, 64], armB: [34, 70], legF: [96, -72], legB: [84, 80] }),
  genie: (d, t) => fly(d, { lean: 4 + 3 * Math.sin(t / 400), armF: [34, 110], armB: [46, 84], legF: [0, 0], legB: [0, 0] }),
};
const SIZE = { astro: 0.44, mazinger: 0.8, tetsujin: 0.74, peterpan: 0.62, tinker: 0.26, aladdin: 0.6, genie: 0.74 };

// Lửa phản lực ba lớp thon dần về phía sau
function jet(g, x, y, dir, len, r, now) {
  const L = len * (1 + 0.12 * Math.sin(now / 40));
  for (const [k, w, c, a] of [[1, 1, 0xff6a2a, 0.55], [0.62, 0.8, 0xff9a3a, 0.9], [0.34, 0.55, 0xffe27a, 1]]) {
    g.fillStyle(c, a);
    g.fillPoints([{ x: x + dir * 4, y: y - r * w }, { x: x - dir * L * k * 0.4, y: y - r * w * 0.8 }, { x: x - dir * L * k, y }, { x: x - dir * L * k * 0.4, y: y + r * w * 0.8 }, { x: x + dir * 4, y: y + r * w }], true);
  }
}
function flyer(g, id, x, y, dir, now) {
  drawStickNodes(g, { ...puppet(POSE[id](dir, now), x, y, SIZE[id]), t: now }, id);
}
export const FLIGHTS = ['robots', 'peter', 'carpet'];
export function drawFlight(g, kind, x, y, dir, now) {
  const bob = Math.sin(now / 380) * 6;
  if (kind === 'robots') {
    for (const [id, dx, dy, len, r, back] of [['mazinger', 0, 0, 190, 13, 54], ['tetsujin', 60, -76, 150, 12, 50], ['astro', -120, -56, 90, 6, 28]]) {
      const [fx, fy] = [x + dir * dx, y + dy + Math.sin(now / 420 + dx) * 4];
      jet(g, fx - dir * back, fy, dir, len, r, now + dx);
      flyer(g, id, fx, fy, dir, now);
    }
  } else if (kind === 'peter') {
    flyer(g, 'peterpan', x, y + bob, dir, now);
    flyer(g, 'tinker', x - dir * 26, y + 40 - bob, dir, now);
  } else {
    begin(g, x, dir);
    ITEMS.fablecast.carpet(px({ x, y: y + bob }, 0.03 * Math.sin(now / 500), 0.8));
    flyer(g, 'aladdin', x + dir * 6, y + bob - 4, dir, now);
    flyer(g, 'genie', x - dir * 92, y - bob - 14, dir, now);
  }
}
