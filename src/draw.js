// Các hàm vẽ cơ bản dùng chung cho render.js (nhân vật cũ) và looks.js (nhân vật vẽ riêng).

export const OUTLINE = 0x15181f;

export const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

// Một khúc tay/chân/thân: viền tối bên ngoài, màu bên trong, hai đầu bo tròn
export function limb(g, a, b, w, color, alpha = 1, outline = OUTLINE) {
  g.lineStyle(w + 5, outline, alpha);
  g.lineBetween(a.x, a.y, b.x, b.y);
  g.fillStyle(outline, alpha);
  g.fillCircle(a.x, a.y, (w + 5) / 2);
  g.fillCircle(b.x, b.y, (w + 5) / 2);
  roundLine(g, a, b, w, color, alpha);
}

// Đoạn thẳng hai đầu tròn, không viền
export function roundLine(g, a, b, w, color, alpha = 1) {
  g.lineStyle(w, color, alpha);
  g.lineBetween(a.x, a.y, b.x, b.y);
  g.fillStyle(color, alpha);
  g.fillCircle(a.x, a.y, w / 2);
  g.fillCircle(b.x, b.y, w / 2);
}

// Hai khúc nối nhau (tay hoặc chân), viền liền không bị cắt ở khớp
export function bent(g, a, b, c, w, color, alpha = 1, outline = OUTLINE) {
  roundLine(g, a, b, w + 5, outline, alpha);
  roundLine(g, b, c, w + 5, outline, alpha);
  roundLine(g, a, b, w, color, alpha);
  roundLine(g, b, c, w, color, alpha);
}

// Vệt sáng nhẹ dọc một khúc (tạo cảm giác khối)
export function shine(g, a, b, w, alpha = 1) {
  const nx = -(b.y - a.y);
  const ny = b.x - a.x;
  const len = Math.hypot(nx, ny) || 1;
  const off = w * 0.22;
  const ox = (nx / len) * off;
  const oy = (ny / len) * off;
  g.lineStyle(Math.max(2, w * 0.22), 0xffffff, 0.18 * alpha);
  g.lineBetween(a.x + ox, a.y + oy, b.x + ox, b.y + oy);
}

// ---------- Hệ toạ độ cục bộ ----------
// Hình được thiết kế theo toạ độ của design/nhan-vat-moi.html (gốc ở hông, mặt quay phải),
// rồi gắn vào một khúc cơ thể để xoay và lật theo ragdoll.

// Gắn điểm thiết kế (ax, ay) vào điểm `at`; hướng "xuống" của hình đi theo from -> to
export function frame(at, from, to, face, ax, ay) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  const ux = len ? dx / len : 0;
  const uy = len ? dy / len : 1;
  return { x: at.x, y: at.y, rx: uy * face, ry: -ux * face, dx: ux, dy: uy, ax, ay };
}

export function at(f, x, y) {
  const u = x - f.ax;
  const v = y - f.ay;
  return { x: f.x + u * f.rx + v * f.dx, y: f.y + u * f.ry + v * f.dy };
}

// Hệ con: gốc tại (x, y) của hệ cha, xoay thêm deg độ
export function subFrame(f, x, y, deg) {
  const o = at(f, x, y);
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  return {
    x: o.x, y: o.y,
    rx: c * f.rx + s * f.dx, ry: c * f.ry + s * f.dy,
    dx: -s * f.rx + c * f.dx, dy: -s * f.ry + c * f.dy,
    ax: 0, ay: 0,
  };
}

// Đổi chuỗi đường vẽ (chỉ M, L, Q, Z toạ độ tuyệt đối) thành các dãy điểm; chỉ tính một lần rồi nhớ lại
const pathCache = new Map();
function flatten(d) {
  let subs = pathCache.get(d);
  if (subs) return subs;
  subs = [];
  let cur = null;
  for (const [, cmd, args] of d.matchAll(/([MLQZ])([^MLQZ]*)/g)) {
    const n = (args.match(/-?\d*\.?\d+/g) || []).map(Number);
    if (cmd === 'M') subs.push((cur = [[n[0], n[1]]]));
    else if (cmd === 'L') cur.push([n[0], n[1]]);
    else if (cmd === 'Q') {
      for (let k = 0; k < n.length; k += 4) {
        const [x0, y0] = cur[cur.length - 1];
        const [cx, cy, x1, y1] = n.slice(k, k + 4);
        for (let i = 1; i <= 6; i++) {
          const t = i / 6;
          const u = 1 - t;
          cur.push([u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]);
        }
      }
    }
  }
  pathCache.set(d, subs);
  return subs;
}

// Khối màu kín có viền
export function shape(g, f, d, color, alpha = 1, w = 2.5, outline = OUTLINE) {
  for (const sub of flatten(d)) {
    const pts = sub.map(([x, y]) => at(f, x, y));
    g.fillStyle(color, alpha);
    g.fillPoints(pts, true, true);
    g.lineStyle(w, outline, alpha);
    g.strokePoints(pts, true, true);
  }
}

// Nét vẽ hở
export function stroke(g, f, d, color, w = 2, alpha = 1) {
  g.lineStyle(w, color, alpha);
  for (const sub of flatten(d)) {
    const pts = sub.map(([x, y]) => at(f, x, y));
    g.strokePoints(pts, false, false);
    g.fillStyle(color, alpha);
    for (const e of [pts[0], pts[pts.length - 1]]) g.fillCircle(e.x, e.y, w / 2);
  }
}

// Ống mềm có viền (xúc tu)
export function tube(g, f, d, color, w, alpha, outline) {
  stroke(g, f, d, outline, w + 5, alpha);
  stroke(g, f, d, color, w, alpha);
}

// Hình tròn có viền (w = 0: không viền)
export function dot(g, f, x, y, r, color, alpha = 1, w = 2.5, outline = OUTLINE) {
  const p = at(f, x, y);
  if (w) {
    g.fillStyle(outline, alpha);
    g.fillCircle(p.x, p.y, r + w / 2);
  }
  g.fillStyle(color, alpha);
  g.fillCircle(p.x, p.y, w ? r - w / 2 : r);
}

export function oval(f, cx, cy, rx, ry) {
  const pts = [];
  for (let i = 0; i < 22; i++) {
    const t = (i / 22) * Math.PI * 2;
    pts.push(at(f, cx + Math.cos(t) * rx, cy + Math.sin(t) * ry));
  }
  return pts;
}
