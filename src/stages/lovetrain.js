// LOVE TRAIN (phần 7 - Steel Ball Run)
// D4C Love Train của Valentine: ai ở trong bức màn ánh sáng thì tai ương bị đẩy sang chỗ khác.
// Trong truyện trận này diễn ra quanh đoàn tàu đang chạy ra phía Đại Tây Dương.
import { seeded } from '../art.js';
import { poly, drift } from './common.js';

const GROUND = [
  [0, 640], [400, 640], [400, 530], [780, 530], [780, 640], [1520, 640], [1520, 530], [1900, 530], [1900, 640], [2300, 640],
];
const LIGHT_W = 190;
const LIGHT_MS = 8500;

export const lovetrain = {
  id: 'lovetrain',
  name: 'LOVE TRAIN',
  part: 'PART 7',
  tip: 'Stand in the wall of light: your misfortune is sent to the attacker instead.',
  w: 2300,
  spawns: [880, 1420],
  ground: GROUND,
  platColor: 0x7a4632,
  plats: [
    { x: 1150, y: 490, w: 340, color: 0x8a5238 },
    { x: 590, y: 385, w: 220 },
    { x: 1710, y: 385, w: 220 },
    { x: 1150, y: 330, w: 180 },
  ],
  far(a, W, H) {
    const rnd = seeded(41);
    a.vgrad([[0, 0x6ab0d8], [0.45, 0xb8e0e8], [0.7, 0xffe8c0], [1, 0xe8d8a8]], 0, 0, W, H);
    for (const [x, y, w] of [[260, 170, 460], [820, 120, 340], [1340, 220, 500], [640, 310, 300]]) a.cloud(x, y, w, 0xffffff, 0xf8d8c0, 0.95);
    // Đại Tây Dương và mỏm đá
    a.vgrad([[0, 0x4a9ac0], [1, 0x2a6a94]], 0, 540, W, 130);
    for (let i = 0; i < 70; i++) a.rect(0xffffff, rnd() * W, 548 + rnd() * 110, 20 + rnd() * 50, 2, 0.45);
    a.poly(0x8aa878, [0, 560, 170, 520, 330, 545, 420, 640, 0, 660]);
    a.poly(0xf4f0e0, [112, 400, 138, 400, 146, 526, 104, 526]);
    a.rect(0xc84a3a, 108, 440, 34, 16);
    a.rect(0xc84a3a, 106, 486, 38, 16);
    a.poly(0xc84a3a, [106, 402, 125, 372, 144, 402]);
    a.vgrad([[0, 0xd8c880], [1, 0x9a9a54]], 0, 650, W, 150);
    for (let i = 0; i < 160; i++) {
      const x = rnd() * W;
      const y = 660 + rnd() * 130;
      a.line(0x8a8a48, 2, [x, y, x + 4, y - 12], 0.6);
    }
  },
  near(a, W, B) {
    const wheel = (x, y, r) => {
      a.circ(0x2a2028, x, y, r);
      a.circ(0x6a5048, x, y, r * 0.72);
      for (let k = 0; k < 8; k++) a.line(0x2a2028, 3, [x, y, x + Math.cos(k * 0.785) * r * 0.75, y + Math.sin(k * 0.785) * r * 0.75]);
      a.circ(0x2a2028, x, y, r * 0.22);
    };
    // Toa khách ở giữa (nóc là bục), đầu máy hơi nước phía sau bên phải
    a.rect(0x6a2a2a, 985, 500, 330, 112);
    a.rect(0x8a3a34, 985, 500, 330, 14);
    for (let x = 1004; x < 1290; x += 52) a.rrect(0xffe8b0, x, 526, 34, 42, 5), a.rect(0x6a2a2a, x + 15, 526, 4, 42);
    a.rect(0xd8a84a, 985, 584, 330, 5);
    for (const x of [1030, 1080, 1220, 1270]) wheel(x, 622, 20);
    a.rect(0x3a2a2a, 1080, 345, 8, 150);
    a.rect(0x3a2a2a, 1212, 345, 8, 150);
    // Cột điện báo
    for (const x of [130, 2170]) {
      a.rect(0x6a4a34, x - 6, 250, 12, 392);
      a.rect(0x6a4a34, x - 56, 280, 112, 9);
      a.rect(0x6a4a34, x - 42, 312, 84, 8);
    }
    a.ground(GROUND, B, { top: 0xb0885a, deep: 0x4a3630, edge: 0xd8b480, edge2: 0x7a5a40 });
    // Hai toa hàng: khối đặc, vẽ ván gỗ và bánh xe
    for (const [x0, x1] of [[400, 780], [1520, 1900]]) {
      a.rect(0x8a4a30, x0, 530, x1 - x0, 88);
      a.rect(0xa85e3e, x0, 530, x1 - x0, 8);
      for (let x = x0 + 24; x < x1; x += 27) a.rect(0x6a3422, x, 540, 3, 76);
      const m = (x0 + x1) / 2;
      a.rect(0x7a3e28, m - 60, 544, 120, 72);
      a.line(0x5a2c1c, 5, [m - 58, 546, m + 58, 614]);
      a.line(0x5a2c1c, 5, [m + 58, 546, m - 58, 614]);
      a.rect(0x2a2028, x0, 616, x1 - x0, 26);
      for (const x of [x0 + 50, x0 + 104, x1 - 104, x1 - 50]) wheel(x, 630, 18);
      for (const d of [-96, 96]) a.rect(0x5a3a2a, m + d - 5, 398, 10, 134);
    }
    // Đường ray
    a.rect(0x8a8a92, 0, 640, W, 6);
    for (let x = 6; x < W; x += 46) a.rect(0x5a4030, x, 650, 26, 10);
    const rnd = seeded(6);
    for (let i = 0; i < 220; i++) a.ell(rnd() < 0.5 ? 0x8a6a4c : 0x6a4e3c, rnd() * W, 676 + rnd() * 210, 3 + rnd() * 6, 2 + rnd() * 3, 0.7);
  },
  ambient(g, r, s, now) {
    drift(g, r.w, now, { n: 16, vx: 46, vy: 6, y0: 260, y1: 620, size: 5, color: 0xffffff, a: 0.5, sway: 10 });
  },
  gimmick: {
    // Bức màn ánh sáng rộng LIGHT_W, trôi từ một phía sang phía kia
    init: () => ({ next: 6000, on: 0, x: 0, dir: 1 }),
    update(r, s, dt) {
      const k = dt / 16.7;
      if (!s.on) {
        s.next -= dt;
        if (s.next > 0) return;
        s.on = LIGHT_MS;
        s.dir = Math.random() < 0.5 ? 1 : -1;
        s.x = r.w / 2 - s.dir * r.rand(380, 560);
        r.scene.banner('LOVE TRAIN  -  STEP INTO THE LIGHT!', '#fff0a0');
        return;
      }
      s.on -= dt;
      s.x += s.dir * 2.1 * k;
      if (s.on <= 0) {
        s.on = 0;
        s.next = 7500 + Math.random() * 3500;
        return;
      }
      if (s.on > LIGHT_MS - 900) return; // đang mở ra, chưa che được ai
      const inside = r.fighters.map((f) => Math.abs(f.x - s.x) < LIGHT_W / 2);
      // Cả hai cùng ở trong thì đánh nhau bình thường
      if (inside[0] !== inside[1]) r.fighters.forEach((f, i) => (f.mods.shield = inside[i]));
    },
    back(g, r, s, now) {
      if (!s.on) return;
      const open = Math.min(1, (LIGHT_MS - s.on) / 900, s.on / 500);
      const w = (LIGHT_W / 2) * open;
      // Các tia sáng dọc xếp thành bức màn
      for (let i = 0; i < 9; i++) {
        const x = s.x - w + (i / 8) * w * 2;
        const a = 0.2 + 0.16 * Math.sin(now / 130 + i * 1.4);
        g.fillStyle(i % 3 === 0 ? 0xffd0f0 : i % 3 === 1 ? 0xfff6b0 : 0xc8f0ff, a);
        g.fillRect(x - w / 8, -700, w / 4, 1700);
      }
      g.lineStyle(5, 0xffffff, 0.9);
      g.lineBetween(s.x - w, -700, s.x - w, 1000);
      g.lineBetween(s.x + w, -700, s.x + w, 1000);
      for (let i = 0; i < 12; i++) {
        const y = 660 - ((now / 5 + i * 71) % 760);
        const x = s.x + Math.sin(i * 2.4) * w * 0.8;
        poly(g, 0xffffff, [x, y - 9, x + 4, y, x, y + 9, x - 4, y], 0.85);
      }
    },
    front(g, r, s, now) {
      for (const f of r.fighters) {
        if (!f.mods?.shield) continue;
        const p = f.torso.position;
        g.lineStyle(4, 0xfff6b0, 0.6 + 0.3 * Math.sin(now / 70));
        g.strokeEllipse(p.x, p.y + 10, 110, 210);
      }
    },
    advise(r, s, f) {
      if (!s.on || s.on < 1800) return null;
      const d = s.x + s.dir * 30 - f.x;
      const i = r.fighters.indexOf(f);
      if (Math.abs(d) < 60) return null;
      if (r.fighters[1 - i].mods?.shield) return { move: -Math.sign(r.fighters[1 - i].x - f.x) || 1, hold: true }; // đối thủ đang được che: lùi ra, đừng đánh
      return Math.abs(d) < 650 ? { move: Math.sign(d) } : null;
    },
  },
};
