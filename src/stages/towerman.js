// Toyohiro trên map Super Fly: các tư thế (rình dưới đất, đi, trèo, bắn dây, đu dây ra ngoài). Cơ chế sẽ nằm ở đây, hiện mới có hình.
import { drawStickNodes } from '../sticknodes.js';
import { ITEMS } from '../figures/stick/index.js';
import { begin } from '../figures/core.js';

const D = Math.PI / 180;

// Dáng người từ các góc (độ: 0 xuống, 90 ra trước, 180 lên), gốc toạ độ ở giữa hai bàn chân.
// hang: gốc toạ độ ở hai bàn tay (đang treo mình)
export function figure(dir, { lean = 0, armF, armB, legF, legB, hang = false }) {
  const go = (o, a, l) => ({ x: o.x + dir * Math.sin(a * D) * l, y: o.y + Math.cos(a * D) * l });
  const hip = { x: 0, y: -72 };
  const neck = go(hip, 180 - lean, 54);
  const sh = go(hip, 180 - lean, 47);
  const p = { face: dir, hip, neck, head: go(neck, 180 - lean, 23), floorY: 9999 };
  const [F, B] = dir > 0 ? ['R', 'L'] : ['L', 'R'];
  for (const [k, arm, leg, x] of [[F, armF, legF, -1], [B, armB, legB, 1]]) {
    p['elbow' + k] = go({ x: sh.x + x * 8 * dir, y: sh.y }, arm[0], 28);
    p['hand' + k] = go(p['elbow' + k], arm[1], 27);
    p['knee' + k] = go({ x: hip.x + x * 4 * dir, y: hip.y }, leg[0], 36);
    p['foot' + k] = go(p['knee' + k], leg[1], 34);
  }
  const hands = { x: (p.handL.x + p.handR.x) / 2, y: (p.handL.y + p.handR.y) / 2 };
  const o = hang ? hands : { x: 0, y: Math.max(p.footL.y, p.footR.y) + 8 };
  for (const q of Object.values(p)) if (q && q.y !== undefined) { q.x -= o.x; q.y -= o.y; }
  return p;
}

export const move = (p, x, y) => {
  const q = { face: p.face, floorY: p.floorY };
  for (const [k, v] of Object.entries(p)) if (v?.x !== undefined) q[k] = { x: v.x + x, y: v.y + y };
  return q;
};

// Ngồi xổm chờ dưới chân cột
export const crouch = (dir, now) => {
  const b = Math.sin(now / 480) * 2;
  return figure(dir, { lean: 24 + b, armF: [38, 74 + b], armB: [46, 96 + b], legF: [92, -8], legB: [64, -20] });
};
export const walk = (dir, t) => {
  const [w, c] = [Math.sin(t), Math.cos(t)];
  return figure(dir, {
    lean: 6, armF: [-6 - 22 * w, 14 - 14 * w], armB: [10 + 22 * w, 34 + 14 * w],
    legF: [26 * w - 3, 26 * w - 5 - 28 * Math.max(0, c)], legB: [-26 * w + 4, -26 * w + 2 - 28 * Math.max(0, -c)],
  });
};
// Trèo: tay với, chân co so le nhau
export const climb = (dir, t) => {
  const w = Math.sin(t);
  return figure(dir, { lean: 6, armF: [128 + 30 * w, 158 + 14 * w], armB: [128 - 30 * w, 158 - 14 * w], legF: [62 - 32 * w, -22 + 6 * w], legB: [62 + 32 * w, -22 - 6 * w] });
};
// Bắn dây. k: 0 thu tay lấy đà, 1 duỗi thẳng tay
export const shoot = (dir, k) => figure(dir, {
  lean: -8 + 20 * k, armF: [-40 - 10 * k, 30 - 30 * k], armB: [30 + 72 * k, 130 - 28 * k], legF: [-24 - 6 * k, -30], legB: [30 + 8 * k, 4],
});
// Treo mình trên dây, người ngả ra sau, chân co về trước
export const hang = (dir, now) => {
  const s = Math.sin(now / 260) * 5;
  return figure(dir, { hang: true, lean: -12 + s, armF: [160, 178], armB: [172, 186], legF: [58 + s, 6], legB: [36 - s, -26] });
};

export const drawMan = (g, p, x, y) => drawStickNodes(g, move(p, x, y), 'toyohiro');

// Dây cáp từ a tới b, đầu b có móc
export function drawCable(g, a, b, sag = 0) {
  const pts = [];
  for (let i = 0; i <= 16; i++) {
    const t = i / 16;
    pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + sag * 4 * t * (1 - t) });
  }
  g.lineStyle(5, 0x3b3552, 1);
  g.strokePoints(pts, false);
  g.lineStyle(1.6, 0xb4b8cc, 1);
  g.strokePoints(pts.map((p) => ({ x: p.x, y: p.y - 1.2 })), false);
  const q = pts[15];
  const n = Math.hypot(b.x - q.x, b.y - q.y) || 1;
  const [c, s] = [(b.x - q.x) / n, (b.y - q.y) / n];
  begin(g, b.x, 1);
  ITEMS.toyohiro.cableHook((x, y) => ({ x: b.x + (x - 8) * c - y * s, y: b.y + (x - 8) * s + y * c }));
}
