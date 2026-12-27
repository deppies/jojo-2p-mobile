// Lửa aura kiểu anime (ghi chú và ảnh mẫu: design/ghi-chu/aura.md): ngọn lửa răng cưa ôm sát dáng, viền ngoài sáng gần trắng, ruột một màu, bốc lên trên.
// Dùng cho người và Stand (Fighter.drawAura) và cho đồ Crazy Diamond đang hồi phục (moves/josuke.js). Vẽ TRƯỚC vật được bọc nên chỉ lộ phần viền.
// Hình tính thẳng từ now nên tạm dừng, khựng, dừng thời gian đều đứng yên theo.
import { hash } from './barrage.js';

export const RESTORE = [0xffbe12, 0xfffaae, 0xff8f1f]; // vàng ruột cam: đồ đang được Crazy Diamond hồi phục

// shape: { segs: [{ a, b, r }] khúc xương, r nửa bề dày; discs: [{ x, y, r }] mảng tròn }; colors: [ruột, viền, lõi]; a: độ mạnh 0..1; h: lửa cao bấy nhiêu
export function flames(g, { segs = [], discs = [] }, now, [fill, edge, core], a = 1, h = 30) {
  if (a < 0.03) return;
  const tongues = [];
  // Một lưỡi lửa mọc ở (x, y), hướng ra (nx, ny) rồi bị kéo lên trên
  const grow = (x, y, nx, ny, w) => {
    const i = tongues.length;
    const q = now / (230 + 90 * hash(i)) + i * 0.618;
    const n = Math.floor(q);
    const v = q - n; // đời của lưỡi lửa: vọt lên rồi co lại
    const uy = ny * 0.45 - 1.05;
    const ux = nx * 0.6;
    const l = Math.hypot(ux, uy) || 1;
    const len = h * (0.1 + 1.25 * hash(n * 7 + i * 3) ** 2) * Math.sin(Math.PI * (0.12 + 0.8 * v)) * a;
    tongues.push({ x, y: y - v * 5, ux: ux / l, uy: uy / l, w: w * (0.8 + 0.4 * hash(i + n)), len, sway: (hash(n * 3 + i) - 0.5) * h * 0.55 + Math.sin(now / 90 + i * 1.9) * 2.5 });
  };
  for (const { a: p, b: q, r } of segs) {
    const dx = q.x - p.x;
    const dy = q.y - p.y;
    const l = Math.hypot(dx, dy) || 1;
    const n = Math.max(1, Math.round(l / 17));
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n;
      for (const s of [-1, 1]) grow(p.x + dx * k - (dy / l) * r * 0.6 * s, p.y + dy * k + (dx / l) * r * 0.6 * s, (-dy / l) * s, (dx / l) * s, 10);
    }
  }
  for (const { x, y, r } of discs) {
    const n = Math.max(5, Math.round(r / 2.6));
    for (let i = 0; i < n; i++) {
      const t = ((i + 0.5) / n) * Math.PI * 2;
      grow(x + Math.cos(t) * r * 0.75, y + Math.sin(t) * r * 0.75, Math.cos(t), Math.sin(t), Math.min(12, 5 + r * 0.3));
    }
  }
  // ex: phình ra bấy nhiêu; k: lửa dài mấy phần
  const layer = (c, op, ex, k) => {
    for (const { a: p, b: q, r, foot } of segs) {
      const w = Math.max(1, (r + ex) * a);
      if (foot) {
        // Bàn chân: thon lại, không tràn xuống dưới mặt đất
        const e = Math.max(1, (4 + ex * 0.55) * a);
        g.fillStyle(c, op);
        g.fillTriangle(p.x - w, p.y, p.x + w, p.y, q.x - e, q.y);
        g.fillTriangle(p.x + w, p.y, q.x + e, q.y, q.x - e, q.y);
        g.fillEllipse(q.x, q.y, e * 2.3, e * 0.9);
        continue;
      }
      g.lineStyle(w * 2, c, op);
      g.lineBetween(p.x, p.y, q.x, q.y);
      g.fillStyle(c, op);
      g.fillCircle(q.x, q.y, w);
    }
    g.fillStyle(c, op);
    for (const { x, y, r } of discs) g.fillCircle(x, y, Math.max(1, (r + ex) * a));
    if (!k) return;
    for (const t of tongues) {
      const w = Math.max(1, t.w * (k < 1 ? 0.7 : 1) + ex * 0.45 - 3) * a;
      const L = t.len * k + ex * 1.6;
      const [px, py] = [-t.uy, t.ux];
      const mx = t.x + t.ux * L * 0.5 - px * t.sway * 0.35;
      const my = t.y + t.uy * L * 0.5 - py * t.sway * 0.35;
      const m = w * 0.82; // bụng lửa phình, chỉ ngọn mới nhọn
      g.fillTriangle(t.x - px * w, t.y - py * w, t.x + px * w, t.y + py * w, mx - px * m, my - py * m);
      g.fillTriangle(t.x + px * w, t.y + py * w, mx + px * m, my + py * m, mx - px * m, my - py * m);
      g.fillTriangle(mx - px * m, my - py * m, mx + px * m, my + py * m, t.x + t.ux * L + px * t.sway * k, t.y + t.uy * L + py * t.sway * k);
    }
  };
  layer(fill, 0.07 * a, 20, 0); // quầng mờ
  layer(edge, 0.9 * a, 10, 1);
  layer(fill, 0.72 * a, 7.6, 1);
  layer(core, 0.6 * a, 3.6, 0.5);
}

// Dáng người (pose của Fighter) thành khung cho flames
export const bodyShape = (p) => ({
  segs: [
    [p.neck, p.hip, 13], [p.neck, p.elbowL, 6, 'aL'], [p.elbowL, p.handL, 6, 'aL'], [p.neck, p.elbowR, 6, 'aR'], [p.elbowR, p.handR, 6, 'aR'],
    [p.hip, p.kneeL, 8, 'lL'], [p.kneeL, p.footL, 7, 'lL'], [p.hip, p.kneeR, 8, 'lR'], [p.kneeR, p.footR, 7, 'lR'],
  ].filter(([, , , limb]) => !p.lost?.includes(limb)).map(([a, b, r]) => ({ a, b, r, foot: b === p.footL || b === p.footR })),
  discs: [{ x: p.head.x, y: p.head.y, r: 17 }],
});
