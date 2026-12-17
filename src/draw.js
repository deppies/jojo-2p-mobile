// Hình vẽ cơ bản có viền tối, dùng cho súng và hiệu ứng trong trận (nhân vật vẽ trong sticknodes.js).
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
