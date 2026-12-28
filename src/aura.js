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

// Hào quang sáng toả quanh (x, y): nhiều vòng tròn mờ chồng nhau nên sáng dần vào giữa, phập phồng nhẹ. colors như flames
export function halo(g, x, y, now, [fill, edge], a = 1, r = 120) {
  if (a < 0.03) return;
  const R = r * (0.6 + 0.4 * a) * (1 + 0.04 * Math.sin(now / 300));
  const n = 22; // đủ nhiều vòng để không lộ từng bậc
  for (let i = 0; i < n; i++) {
    g.fillStyle(i < n / 2 ? fill : edge, (0.008 + 0.0024 * i) * a); // vòng ngoài mờ nhất nên mép không cứng
    g.fillCircle(x, y, R * (1 - i / (n + 2)));
  }
}

// Mấy tia sáng từ trên trời xiên xuống chỗ (x, y) dưới đất, mỗi tia tự sáng tối và lay nhẹ, dưới chân có vũng sáng. a: 0..1, tia rọi dần từ trên xuống; pool: có vẽ vũng sáng không (đang trên không thì thôi)
const RAYS = [[-104, 13, 0.3], [-58, 24, 0.75], [-4, 36, 1], [52, 20, 0.8], [98, 11, 0.35]]; // [lệch so với người, nửa bề rộng, độ sáng]
export function skyRays(g, x, y, now, [fill, edge], a = 1, pool = true) {
  if (a < 0.03) return;
  const H = 1500; // cao quá mép trên màn hình
  const end = Math.min(1, a * 1.15);
  RAYS.forEach(([dx, w, k], i) => {
    const lit = k * a * (0.78 + 0.22 * Math.sin(now / (520 + 90 * i) + i * 2.1));
    const foot = x + dx + Math.sin(now / 1400 + i * 1.7) * 5;
    const top = x + dx * 0.5 - 520; // các tia toả ra từ một phía trên trời
    // nhiều lớp hẹp dần nên mép tia mềm
    for (let n = 0; n < 5; n++) {
      const s = 1 - n * 0.18;
      const wt = w * 0.55 * s;
      const wb = w * s;
      const mid = top + (foot - top) * end;
      const yb = y - H * (1 - end);
      const we = wt + (wb - wt) * end;
      g.fillStyle(n < 2 ? fill : edge, 0.105 * lit);
      g.fillPoints([{ x: top - wt, y: y - H }, { x: top + wt, y: y - H }, { x: mid + we, y: yb }, { x: mid - we, y: yb }], true);
    }
  });
  for (let n = 0; pool && n < 10; n++) {
    g.fillStyle(n < 5 ? fill : edge, 0.065 * a);
    g.fillEllipse(x, y, 290 * (1 - n * 0.085), 34 * (1 - n * 0.085));
  }
}

// Dáng người (pose của Fighter) thành khung cho flames
export const bodyShape = (p) => ({
  segs: [
    [p.neck, p.hip, 13], [p.neck, p.elbowL, 6, 'aL'], [p.elbowL, p.handL, 6, 'aL'], [p.neck, p.elbowR, 6, 'aR'], [p.elbowR, p.handR, 6, 'aR'],
    [p.hip, p.kneeL, 8, 'lL'], [p.kneeL, p.footL, 7, 'lL'], [p.hip, p.kneeR, 8, 'lR'], [p.kneeR, p.footR, 7, 'lR'],
  ].filter(([, , , limb]) => !p.lost?.includes(limb)).map(([a, b, r]) => ({ a, b, r, foot: b === p.footL || b === p.footR })),
  discs: [{ x: p.head.x, y: p.head.y, r: 17 }],
});
