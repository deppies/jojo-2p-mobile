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

// Phủ một màu lên mọi thứ vẽ trong fn (vật hay người bị Kraft Work ghim): giữ độ sáng tối của màu gốc nên vẫn nhận ra hình
const tintCache = new Map();
export function tintOf(c, color) {
  const key = c * 0x1000000 + color;
  let t = tintCache.get(key);
  if (t === undefined) {
    const lum = (((c >> 16) & 255) * 0.3 + ((c >> 8) & 255) * 0.59 + (c & 255) * 0.11) / 255;
    const ch = (s) => {
      const v = (color >> s) & 255;
      return Math.round(lum < 0.75 ? v * (0.32 + lum * 0.9) : v + (255 - v) * (lum - 0.75) * 1.4);
    };
    t = (ch(16) << 16) | (ch(8) << 8) | ch(0);
    tintCache.set(key, t);
  }
  return t;
}
export function tinted(g, color, fn) {
  const fill = g.fillStyle;
  const line = g.lineStyle;
  g.fillStyle = (c, a) => fill.call(g, tintOf(c, color), a);
  g.lineStyle = (w, c, a) => line.call(g, w, tintOf(c, color), a);
  fn();
  // trả lại hàm gốc của Phaser
  g.fillStyle = fill;
  g.lineStyle = line;
}
