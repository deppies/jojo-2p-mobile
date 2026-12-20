// Phần dùng chung của các màn: vẽ bục.

const shade = (c, k) => {
  const f = (s) => Math.max(0, Math.min(255, Math.round(((c >> s) & 255) * k)));
  return (f(16) << 16) | (f(8) << 8) | f(0);
};

// Một bục một chiều. p.draw(g, p, now) thì vẽ riêng, không thì là tấm ván/đá phẳng
export function drawPlat(g, p, def, now) {
  if (p.draw) return p.draw(g, p, now);
  const c = p.color ?? def.platColor ?? 0x6b4a36;
  const x = p.x - p.w / 2;
  g.fillStyle(0x000000, 0.18);
  g.fillRoundedRect(x + 6, p.y + 12, p.w - 12, 12, 5);
  g.fillStyle(shade(c, 0.62), 1);
  g.fillRoundedRect(x, p.y, p.w, 17, 5);
  g.fillStyle(c, 1);
  g.fillRoundedRect(x, p.y, p.w, 11, 5);
  g.fillStyle(shade(c, 1.35), 1);
  g.fillRect(x + 5, p.y, p.w - 10, 3);
}
