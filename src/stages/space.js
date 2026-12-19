// CAPE CANAVERAL (phần 6 - Stone Ocean)
// C-MOON của Pucci: trọng lực đổi hướng, mọi thứ rơi ra xa Pucci; ai ở phía trên hắn thì rơi dần lên trời.
import { seeded } from '../art.js';
import { poly, drift, blink } from './common.js';

const GROUND = [[0, 640], [640, 640], [770, 565], [1530, 565], [1660, 640], [2300, 640]];
const WARN_MS = 1500;
const ON_MS = 5500;

export const space = {
  id: 'space',
  name: 'CAPE CANAVERAL',
  part: 'PART 6',
  tip: 'C-MOON shifts gravity: everything falls away from Pucci, or floats up over his head.',
  w: 2300,
  spawns: [880, 1420],
  ground: GROUND,
  platColor: 0x8a94a8,
  plats: [
    { x: 940, y: 420, w: 190, color: 0xb04a3a },
    { x: 1360, y: 420, w: 190, color: 0xb04a3a },
    { x: 1150, y: 280, w: 210, color: 0xb04a3a },
    { x: 420, y: 480, w: 240 },
    { x: 1880, y: 480, w: 240 },
  ],
  far(a, W, H) {
    const rnd = seeded(31);
    a.vgrad([[0, 0x040818], [0.45, 0x142a5a], [0.75, 0x4a6a9a], [1, 0xf0b08a]], 0, 0, W, H);
    a.stars(rnd, 240, W, 560);
    a.glow(0xe8f4ff, 1300, 210, 260, 0.5);
    a.circ(0xf0f4fa, 1300, 210, 92);
    for (const [x, y, r] of [[1270, 180, 18], [1330, 230, 24], [1290, 258, 12], [1345, 170, 11]]) a.circ(0xc8d0de, x, y, r, 0.7);
    // Nhà lắp ráp, ăng ten, bãi nước
    a.rect(0x1c2c50, 180, 420, 210, 240);
    a.rect(0x263a66, 320, 420, 70, 240);
    for (let k = 0; k < 4; k++) a.rect(0x3c5588, 210 + k * 26, 450, 14, 190);
    a.rect(0x1c2c50, 1560, 520, 110, 140);
    for (const x of [640, 1480]) {
      a.line(0x1c2c50, 6, [x, 660, x, 540]);
      a.ell(0x2c4472, x, 530, 42, 30);
      a.line(0x5a78a8, 3, [x, 530, x + 30, 500]);
    }
    a.vgrad([[0, 0x2a4a7a], [1, 0x142a4a]], 0, 660, W, 140);
    for (let i = 0; i < 50; i++) a.rect(0xf0c8a0, rnd() * W, 668 + rnd() * 110, 24 + rnd() * 60, 2, 0.35);
  },
  near(a, W, B) {
    const x = 1150;
    // Giàn phóng hai bên và tàu con thoi
    for (const d of [-1, 1]) {
      const gx = x + d * 210;
      a.rect(0x8a3a30, gx - 8 - 60, 150, 14, 418);
      a.rect(0x8a3a30, gx + 54, 150, 14, 418);
      for (let y = 150; y < 560; y += 52) {
        a.line(0xa84a3c, 5, [gx - 60, y, gx + 60, y + 52]);
        a.line(0x7a3028, 5, [gx + 60, y, gx - 60, y + 52]);
        a.rect(0x8a3a30, gx - 64, y, 128, 6);
      }
    }
    for (const d of [-1, 1]) {
      a.rrect(0xe8ecf2, x + d * 62 - 17, 130, 34, 400, [17, 17, 2, 2]);
      a.rect(0xb0b8c8, x + d * 62 + 5, 148, 12, 380);
      a.poly(0x5a6070, [x + d * 62 - 17, 528, x + d * 62 + 17, 528, x + d * 62 + 24, 562, x + d * 62 - 24, 562]);
    }
    a.rrect(0xd8783a, x - 44, 60, 88, 470, [44, 44, 6, 6]);
    a.rect(0xb85e2a, x + 14, 100, 30, 430);
    a.poly(0xf6f8fb, [x - 30, 540, x - 30, 250, x - 18, 190, x, 168, x + 18, 190, x + 30, 250, x + 30, 540]);
    a.poly(0xf6f8fb, [x - 28, 380, x - 92, 520, x - 92, 545, x - 28, 545]);
    a.poly(0xd0d6e0, [x + 28, 380, x + 92, 520, x + 92, 545, x + 28, 545]);
    a.poly(0x1c2436, [x - 14, 214, x, 200, x + 14, 214, x + 12, 226, x - 12, 226]);
    a.rect(0x1c2436, x - 92, 538, 184, 9);
    for (const px of [420, 1880]) {
      for (const d of [-96, 96]) a.rect(0x4a5468, px + d - 6, 494, 12, 148);
      a.line(0x5a6478, 5, [px - 96, 500, px + 96, 636]);
      a.line(0x5a6478, 5, [px + 96, 500, px - 96, 636]);
    }
    a.ground(GROUND, B, { top: 0x7a8498, deep: 0x2a3244, edge: 0xc0cad8, edge2: 0x4a5468 });
    for (let i = 0; i < 17; i++) a.poly(i % 2 ? 0x1c2030 : 0xf0c03a, [790 + i * 43, 584, 833 + i * 43, 584, 819 + i * 43, 604, 776 + i * 43, 604]);
    for (let px = 30; px < W; px += 130) a.rect(0x4a5468, px, 690, 4, 200, 0.6);
  },
  ambient(g, r, s, now) {
    drift(g, r.w, now, { n: 18, vx: -10, vy: -8, y0: 80, y1: 620, size: 4, color: 0xdfe8ff, a: 0.4 });
  },
  gimmick: {
    // kind: 'left'/'right' (rơi ngang, ra xa Pucci đứng ở mép bên kia), 'up' (bay lơ lửng lên)
    init: () => ({ next: 7500, st: 0, t: 0, kind: 'right' }),
    update(r, s, dt) {
      const k = dt / 16.7;
      if (s.st === 0) {
        s.next -= dt;
        if (s.next <= 0) {
          const list = ['left', 'right', 'up'].filter((q) => q !== s.kind);
          s.kind = list[Math.floor(Math.random() * list.length)];
          s.st = 1;
          s.t = WARN_MS;
          r.scene.banner(s.kind === 'up' ? 'C-MOON: GRAVITY UP ▲' : s.kind === 'left' ? '◀ C-MOON: GRAVITY LEFT' : 'C-MOON: GRAVITY RIGHT ▶', '#a8ffb8');
        }
      } else {
        s.t -= dt;
        if (s.t <= 0) {
          if (s.st === 1) Object.assign(s, { st: 2, t: ON_MS });
          else Object.assign(s, { st: 0, next: 8000 + Math.random() * 3000 });
        }
      }
      const on = s.st === 2;
      const side = s.kind === 'left' ? -1 : s.kind === 'right' ? 1 : 0;
      if (!on) r.scene.matter.world.setGravity(0, 1.2);
      else if (side) r.scene.matter.world.setGravity(side * 0.95, 0.75);
      else r.scene.matter.world.setGravity(0, 0.3);
      if (!on) return;
      for (const f of r.fighters) {
        if (side) {
          if (f.isGrounded() && !f.guarding) f.shift(side * 2.6 * k, 0); // đứng dưới đất cũng bị tuột đi
        } else if (f.torso.position.y < 90) f.push(0, 0.5 * k); // đừng bay mất khỏi màn hình
      }
    },
    back(g, r, s, now) {
      if (!s.st) return;
      const a = s.st === 1 ? 1 - s.t / WARN_MS : Math.min(1, s.t / 400);
      // Pucci và C-MOON đứng ở mép màn (hoặc dưới bệ phóng khi trọng lực hất lên)
      const x = s.kind === 'right' ? 70 : s.kind === 'left' ? r.w - 70 : 1150;
      const y = r.h(x);
      pucci(g, x, y, s.kind === 'left' ? -1 : 1, a, now);
      const d = s.kind === 'left' ? [-1, 0] : s.kind === 'right' ? [1, 0] : [0, -1];
      const c = s.st === 1 ? 0.3 * blink(now) : 0.5;
      g.lineStyle(3, 0xa8ffb8, c * a);
      for (let i = 0; i < 46; i++) {
        const t = now * (0.35 + (i % 5) * 0.05) + i * 271;
        let px = (i * 0.618 * r.w + d[0] * t) % r.w;
        let py = 60 + ((i * 131 + d[1] * t) % 600);
        if (px < 0) px += r.w;
        if (py < 60) py += 600;
        g.lineBetween(px, py, px - d[0] * 46, py - d[1] * 46);
      }
    },
    advise(r, s, f) {
      // Trọng lực ngang: đi ngược lại để không dính vào tường
      if (s.st !== 2 || s.kind === 'up') return null;
      const side = s.kind === 'left' ? -1 : 1;
      const edge = side > 0 ? r.w - f.x : f.x;
      return edge < 260 ? { move: -side } : null;
    },
  },
};

function pucci(g, x, y, f, a, now) {
  const b = Math.sin(now / 300) * 4;
  // C-MOON: xanh lá, đầu tròn có mũi tên, lơ lửng sau lưng
  const cx = x - f * 34;
  const cy = y - 150 + b;
  poly(g, 0x5ac878, [cx - 22, cy + 22, cx + 22, cy + 22, cx + 14, cy + 88, cx - 14, cy + 88], a * 0.9);
  g.fillStyle(0x7ae898, a * 0.95);
  g.fillCircle(cx, cy, 24);
  poly(g, 0x2a6a44, [cx - 24, cy - 6, cx + 24, cy - 6, cx + 24, cy + 4, cx - 24, cy + 4], a);
  poly(g, 0xf0fff0, [cx, cy - 34, cx + 10, cy - 18, cx - 10, cy - 18], a);
  // Pucci: áo thầy tu xanh tím, tóc trắng ngắn
  poly(g, 0x2c2458, [x - 18, y - 112, x + 18, y - 112, x + 26, y, x - 26, y], a);
  poly(g, 0xf0d878, [x - 3, y - 100, x + 3, y - 100, x + 3, y - 50, x - 3, y - 50], a);
  g.fillRect(x - 12, y - 88, 24, 5);
  g.fillStyle(0x7a4a36, a);
  g.fillCircle(x, y - 128, 15);
  g.fillStyle(0xf4f4f4, a);
  g.fillEllipse(x - f * 2, y - 139, 30, 14);
}
