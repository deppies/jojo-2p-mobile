// Bộ vẽ nền màn đấu bằng canvas 2D (vẽ MỘT lần thành texture, nên lúc chơi gần như không tốn gì).
// Màu viết dạng số 0xrrggbb như phần còn lại của game.

export const css = (n, a = 1) => `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;

// Số ngẫu nhiên cố định (cùng một cảnh mỗi lần vẽ)
export function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

// Tạo texture w x h, vẽ bằng fn(art, w, h). Đã có thì thôi.
export function paintTexture(scene, key, w, h, fn) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  fn(new Art(tex.getContext()), w, h);
  tex.refresh();
}

export class Art {
  constructor(ctx) {
    this.c = ctx;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }

  rect(color, x, y, w, h, a = 1) {
    this.c.fillStyle = css(color, a);
    this.c.fillRect(x, y, w, h);
  }

  rrect(color, x, y, w, h, r, a = 1) {
    this.c.fillStyle = css(color, a);
    this.c.beginPath();
    this.c.roundRect(x, y, w, h, r);
    this.c.fill();
  }

  // pts: [x, y, x, y, ...]
  path(pts, close = true) {
    const { c } = this;
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    if (close) c.closePath();
  }

  poly(color, pts, a = 1) {
    this.path(pts);
    this.c.fillStyle = css(color, a);
    this.c.fill();
  }

  line(color, w, pts, a = 1) {
    this.path(pts, false);
    this.c.strokeStyle = css(color, a);
    this.c.lineWidth = w;
    this.c.stroke();
  }

  circ(color, x, y, r, a = 1) {
    this.ell(color, x, y, r, r, a);
  }

  ell(color, x, y, rx, ry, a = 1) {
    this.c.fillStyle = css(color, a);
    this.c.beginPath();
    this.c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    this.c.fill();
  }

  // Cung tròn (nét)
  arc(color, w, x, y, r, a0, a1, a = 1) {
    this.c.strokeStyle = css(color, a);
    this.c.lineWidth = w;
    this.c.beginPath();
    this.c.arc(x, y, r, a0, a1);
    this.c.stroke();
  }

  // Dải màu dọc. stops: [[0..1, màu], ...]
  vgrad(stops, x, y, w, h) {
    const g = this.c.createLinearGradient(0, y, 0, y + h);
    for (const [t, col, a] of stops) g.addColorStop(t, css(col, a ?? 1));
    this.c.fillStyle = g;
    this.c.fillRect(x, y, w, h);
  }

  // Quầng sáng tròn mờ dần
  glow(color, x, y, r, a = 0.6) {
    const g = this.c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, css(color, a));
    g.addColorStop(1, css(color, 0));
    this.c.fillStyle = g;
    this.c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // Cửa/khung vòm: chữ nhật đầu tròn, đáy ở y
  arch(color, x, y, w, h, a = 1) {
    const { c } = this;
    c.fillStyle = css(color, a);
    c.beginPath();
    c.moveTo(x - w / 2, y);
    c.lineTo(x - w / 2, y - h + w / 2);
    c.arc(x, y - h + w / 2, w / 2, Math.PI, 0);
    c.lineTo(x + w / 2, y);
    c.closePath();
    c.fill();
  }

  text(str, x, y, size, color, a = 1, rot = 0) {
    const { c } = this;
    c.save();
    c.translate(x, y);
    c.rotate(rot);
    c.font = `${size}px Impact, "Arial Black", sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillStyle = css(color, a);
    c.fillText(str, 0, 0);
    c.restore();
  }

  // Mây: vài hình bầu dục chồng nhau, mặt dưới hắt sáng
  cloud(x, y, w, top, under, a = 0.9) {
    const h = w * 0.16;
    this.ell(top, x, y, w / 2, h * 0.5, a);
    this.ell(top, x - w * 0.14, y - h * 0.32, w * 0.24, h * 0.5, a);
    this.ell(top, x + w * 0.16, y - h * 0.22, w * 0.2, h * 0.42, a);
    this.ell(under, x + w * 0.02, y + h * 0.2, w * 0.4, h * 0.16, a);
  }

  stars(rnd, n, w, h, color = 0xffffff) {
    for (let i = 0; i < n; i++) {
      const y = rnd() * h;
      this.circ(color, rnd() * w, y, 0.6 + rnd() * 1.3, (0.3 + 0.7 * rnd()) * (1 - (y / h) * 0.7));
    }
  }

  // Mặt đất theo đường gấp khúc ground ([[x, y], ...]), tô xuống tận đáy.
  // o: { top, deep, edge, edge2, lip } (màu đất trên, dưới, mép sáng, vệt dưới mép)
  ground(ground, bottom, o) {
    const { c } = this;
    const pts = [ground[0][0], bottom];
    for (const [x, y] of ground) pts.push(x, Math.min(y, bottom));
    pts.push(ground[ground.length - 1][0], bottom);
    this.path(pts);
    const g = c.createLinearGradient(0, 440, 0, bottom);
    g.addColorStop(0, css(o.top));
    g.addColorStop(1, css(o.deep));
    c.fillStyle = g;
    c.fill();
    const lip = o.lip ?? 6;
    // Mép trên sáng, chỉ chạy theo các đoạn nằm ngang hoặc dốc (không viền vách đứng)
    for (let i = 0; i < ground.length - 1; i++) {
      const [x0, y0] = ground[i];
      const [x1, y1] = ground[i + 1];
      if (x1 - x0 < 1 || y0 > bottom || y1 > bottom) continue;
      this.poly(o.edge2, [x0, y0 + lip, x1, y1 + lip, x1, y1 + lip + 4, x0, y0 + lip + 4], 0.8);
      this.poly(o.edge, [x0, y0, x1, y1, x1, y1 + lip, x0, y0 + lip]);
    }
    // Vách đứng: tô tối nhẹ cho thấy khối
    for (let i = 0; i < ground.length - 1; i++) {
      const [x0, y0] = ground[i];
      const [x1, y1] = ground[i + 1];
      if (Math.abs(x1 - x0) >= 1) continue;
      const hi = Math.min(y0, y1);
      const lo = Math.min(bottom, Math.max(y0, y1));
      const s = y0 < y1 ? -1 : 1; // đất nằm bên nào
      this.rect(0x000000, s > 0 ? x0 : x0 - 14, hi, 14, lo - hi, 0.22);
    }
  }
}
