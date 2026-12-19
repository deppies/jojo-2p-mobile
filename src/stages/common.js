// Phần dùng chung của các màn: vẽ bục, hạt trang trí.

export function poly(g, color, pts, a = 1) {
  const p = [];
  for (let i = 0; i < pts.length; i += 2) p.push({ x: pts[i], y: pts[i + 1] });
  g.fillStyle(color, a);
  g.fillPoints(p, true);
}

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

// Hạt bay trang trí (không cần lưu trạng thái): vị trí tính thẳng từ thời gian.
// o: { n, vx, vy, y0, y1, size, color, color2, a, sway }
export function drift(g, w, now, o) {
  const H = o.y1 - o.y0;
  for (let i = 0; i < o.n; i++) {
    const a = (i * 0.6180339) % 1;
    const b = (i * 0.7548776) % 1;
    const t = now / 1000;
    const sp = 0.6 + a * 0.8;
    let x = (b * w + o.vx * sp * t) % w;
    if (x < 0) x += w;
    let y = (a * H + o.vy * sp * t) % H;
    if (y < 0) y += H;
    x += Math.sin(t * 1.7 + i) * (o.sway || 0);
    g.fillStyle(i % 2 && o.color2 ? o.color2 : o.color, (o.a ?? 0.6) * (0.5 + 0.5 * b));
    g.fillEllipse(x, o.y0 + y, o.size * (0.6 + a), (o.flat ?? 1) * o.size * (0.6 + a) * (o.sway ? 0.5 + 0.5 * Math.abs(Math.sin(t * 2 + i)) : 1));
  }
}

// Nhấp nháy cảnh báo (0..1)
export const blink = (now, ms = 110) => (Math.floor(now / ms) % 2 ? 1 : 0.45);

// Dấu chấm than cảnh báo
export function alertMark(g, x, y, now, color = 0xff4a2a) {
  const k = 1 + 0.12 * Math.sin(now / 60);
  poly(g, 0x14081f, [x - 24 * k, y + 20 * k, x + 24 * k, y + 20 * k, x, y - 24 * k]);
  poly(g, color, [x - 17 * k, y + 15 * k, x + 17 * k, y + 15 * k, x, y - 16 * k]);
  g.fillStyle(0xffffff, 1);
  g.fillRect(x - 2, y - 5, 4, 11);
  g.fillRect(x - 2, y + 8, 4, 4);
}

// Lưỡi lửa liếm từ dưới lên, đáy ở y
export function flame(g, x, y, w, h, now, seed = 0) {
  const s = Math.sin(now / 90 + seed * 2.1);
  const k = 0.85 + 0.15 * Math.sin(now / 60 + seed * 5);
  const tongue = (c, ww, hh, a) =>
    poly(g, c, [x - ww / 2, y, x - ww * 0.42, y - hh * 0.4, x + s * ww * 0.25, y - hh * k, x + ww * 0.4, y - hh * 0.35, x + ww / 2, y], a);
  tongue(0xff3a12, w, h, 0.75);
  tongue(0xff9a2a, w * 0.7, h * 0.72, 0.85);
  tongue(0xfff0a0, w * 0.36, h * 0.42, 0.95);
}

// Điểm quanh người để xét chạm: đầu, thân, hai bàn chân
export function bodyPts(f) {
  const a = f.foot(f.lLegL);
  const b = f.foot(f.lLegR);
  return [f.head.position, f.torso.position, a, b];
}

export const feetY = (f) => Math.max(f.foot(f.lLegL).y, f.foot(f.lLegR).y);
