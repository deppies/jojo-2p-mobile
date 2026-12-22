// Đồ nghề chung của các trang xem hình: Pen (canvas thường thay cho Graphics của Phaser) và poseOf (dựng tư thế mẫu).
export class Pen {
  constructor(c) { this.c = c; }
  css(n, a) { return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }
  fillStyle(n, a = 1) { this.c.fillStyle = this.css(n, a); return this; }
  lineStyle(w, n, a = 1) { this.c.lineWidth = w; this.c.strokeStyle = this.css(n, a); this.c.lineJoin = 'round'; return this; }
  path(P, close) { const c = this.c; c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y))); if (close) c.closePath(); }
  fillPoints(P) { this.path(P, true); this.c.fill(); return this; }
  strokePoints(P, close) { this.path(P, close); this.c.stroke(); return this; }
  fillCircle(x, y, r) { this.c.beginPath(); this.c.arc(x, y, r, 0, 7); this.c.fill(); return this; }
  strokeCircle(x, y, r) { this.c.beginPath(); this.c.arc(x, y, r, 0, 7); this.c.stroke(); return this; }
  fillEllipse(x, y, w, h) { this.c.beginPath(); this.c.ellipse(x, y, w / 2, h / 2, 0, 0, 7); this.c.fill(); return this; }
  lineBetween(a, b, c, d) { this.path([{ x: a, y: b }, { x: c, y: d }], false); this.c.stroke(); return this; }
  fillTriangle(a, b, c, d, e, f) { return this.fillPoints([{ x: a, y: b }, { x: c, y: d }, { x: e, y: f }]); }
}

// Các tư thế mẫu (hông ở 0,0; quay phải). Tay R là tay trước.
const D = (d) => [Math.sin((d * Math.PI) / 180), Math.cos((d * Math.PI) / 180)];
export function poseOf({ t = 0, hd = 0, aF = [-14, 12], aB = [16, 40], lF = [-9, -5], lB = [14, 4] } = {}, x = 0, y = 0) {
  const g = (o, a, l) => ({ x: o.x + D(a)[0] * l, y: o.y + D(a)[1] * l });
  const up = (o, a, l) => ({ x: o.x + D(a)[0] * l, y: o.y - D(a)[1] * l });
  const hip = { x, y };
  const neck = up(hip, t, 56);
  const s = up(hip, t, 48);
  const p = { face: 1, hip, neck, head: up(neck, t + hd, 23), floorY: y + 78 };
  for (const [k, a, l] of [['R', aF, lF], ['L', aB, lB]]) {
    const o = { x: s.x + (k === 'R' ? -8 : 8), y: s.y };
    p['elbow' + k] = g(o, a[0], 29);
    p['hand' + k] = g(p['elbow' + k], a[1], 28);
    const q = { x: x + (k === 'R' ? -4 : 4), y };
    p['knee' + k] = g(q, l[0], 36);
    p['foot' + k] = g(p['knee' + k], l[1], 36);
  }
  return p;
}
