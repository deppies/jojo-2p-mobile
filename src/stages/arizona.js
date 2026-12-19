// ARIZONA DESERT (phần 7 - Steel Ball Run)
// Cảnh Mrs. Robinson: côn trùng của hắn kích xương rồng cholla bắn gai vào Johnny và Gyro.
import { seeded } from '../art.js';
import { drift, alertMark, bodyPts } from './common.js';

const CACTI = [{ x: 560, h: 112 }, { x: 1150, h: 84 }, { x: 1740, h: 112 }];

function rock(a, x, y, s, base, top) {
  a.poly(base, [x - s, y, x - s * 0.8, y - s * 0.55, x - s * 0.2, y - s * 0.8, x + s * 0.55, y - s * 0.6, x + s, y]);
  a.poly(top, [x - s * 0.78, y - s * 0.52, x - s * 0.2, y - s * 0.8, x + s * 0.55, y - s * 0.6, x + s * 0.3, y - s * 0.42, x - s * 0.3, y - s * 0.5]);
}

function saguaro(a, x, base, h, arms, col, dark, rim) {
  const w = h * 0.15;
  const aw = w * 0.78;
  const shape = (c, dx) => {
    for (const r of arms) {
      const ay = base - h * r.y;
      const ax = x + r.side * r.out;
      const x0 = Math.min(x, ax) + dx;
      a.rrect(c, x0 - aw / 2, ay - aw / 2, Math.abs(ax - x) + aw, aw, aw / 2);
      a.rrect(c, ax - aw / 2 + dx, ay - r.up, aw, r.up + aw / 2, aw / 2);
    }
    a.rrect(c, x - w / 2 + dx, base - h, w, h + 4, [w / 2, w / 2, 0, 0]);
  };
  shape(rim, 2.5);
  shape(col, 0);
  for (const k of [-0.22, 0.12]) a.rect(dark, x + k * w - 1, base - h + w * 0.6, 2.2, h - w * 0.6);
}

// Dãy mesa: mỗi khối phẳng đỉnh, sườn dốc
function mesas(a, color, light, base, list) {
  for (const [x, w, h] of list) {
    a.poly(color, [x - w / 2 - h * 0.45, base, x - w / 2, base - h * 0.7, x - w / 2 + 6, base - h, x + w / 2 - 8, base - h * 0.98, x + w / 2, base - h * 0.66, x + w / 2 + h * 0.5, base]);
    a.poly(light, [x + w * 0.12, base - h * 0.99, x + w / 2 - 8, base - h * 0.98, x + w / 2, base - h * 0.66, x + w / 2 + h * 0.5, base, x + w * 0.2, base], 0.5);
  }
}

const GROUND = [[0, 520], [270, 520], [430, 640], [830, 640], [960, 580], [1340, 580], [1470, 640], [1870, 640], [2030, 520], [2300, 520]];

export const arizona = {
  id: 'arizona',
  name: 'ARIZONA DESERT',
  part: 'PART 7',
  tip: 'Cholla cacti sting on touch. When the insects swarm, they shoot needles!',
  w: 2300,
  spawns: [820, 1480],
  ground: GROUND,
  platColor: 0xa4523a,
  plats: [{ x: 640, y: 455, w: 230 }, { x: 1150, y: 385, w: 270 }, { x: 1660, y: 455, w: 230 }],
  far(a, W, H) {
    const rnd = seeded(7);
    a.vgrad([[0, 0x221640], [0.25, 0x55285f], [0.45, 0xb0466a], [0.62, 0xec7a4e], [0.74, 0xfdb35c], [0.82, 0xffd68a], [1, 0xc97a50]], 0, 0, W, H);
    a.stars(rnd, 70, W, 220, 0xfff2d8);
    a.glow(0xffe09a, 1100, 540, 330, 0.75);
    a.circ(0xfff3c4, 1100, 540, 82);
    for (const [x, y, w] of [[260, 250, 420], [820, 180, 320], [1380, 300, 460], [620, 350, 260]]) a.cloud(x, y, w, 0x8a3f78, 0xf29a7a, 0.85);
    mesas(a, 0xb9576a, 0xd77a6c, 640, [[150, 230, 130], [560, 190, 170], [1320, 260, 150], [1620, 140, 110]]);
    mesas(a, 0x8a3a52, 0xb8534c, 690, [[60, 180, 120], [420, 120, 200], [880, 320, 110], [1480, 170, 190]]);
    a.vgrad([[0, 0xb5583f], [1, 0x7c3a2c]], 0, 650, W, H - 650);
    for (let i = 0; i < 40; i++) a.ell(0x7e3a2e, rnd() * W, 665 + rnd() * 120, 10 + rnd() * 26, 3 + rnd() * 5, 0.6);
  },
  near(a, W, B) {
    const rnd = seeded(11);
    // Cột đá đỡ các vòm đá phía sau
    for (const [x, y, w] of [[640, 470, 150], [1150, 400, 170], [1660, 470, 150]]) {
      a.poly(0x7a3626, [x - w / 2, y, x + w / 2, y, x + w * 0.3, y + 70, x + w * 0.36, 660, x - w * 0.4, 660, x - w * 0.28, y + 80]);
      a.poly(0x93452f, [x + w * 0.1, y, x + w / 2, y, x + w * 0.3, y + 70, x + w * 0.36, 660, x + w * 0.12, 660]);
      for (let i = 1; i < 5; i++) a.line(0x5f281d, 2, [x - w * 0.3, y + i * 42, x + w * 0.28, y + i * 42 + 6], 0.6);
    }
    saguaro(a, 120, 522, 230, [{ side: 1, y: 0.52, out: 34, up: 70 }, { side: -1, y: 0.66, out: 30, up: 46 }], 0x3c5838, 0x2c4430, 0xf09a52);
    saguaro(a, 2190, 522, 190, [{ side: -1, y: 0.48, out: 26, up: 48 }, { side: 1, y: 0.62, out: 22, up: 30 }], 0x42583a, 0x304432, 0xf09a52);
    rock(a, 250, 524, 34, 0x7a3626, 0xa4523a);
    rock(a, 1400, 620, 30, 0x7a3626, 0xa4523a);
    rock(a, 905, 612, 24, 0x7a3626, 0xa4523a);
    // Cọc mốc đường đua Steel Ball Run
    a.rect(0x5a3a26, 2070, 440, 8, 84);
    a.poly(0xf3e6c8, [2040, 440, 2140, 440, 2156, 456, 2140, 472, 2040, 472]);
    a.text('S.B.R', 2090, 457, 24, 0xb02a2a);
    a.ground(GROUND, B, { top: 0x9a4a2f, deep: 0x4e241a, edge: 0xd07a48, edge2: 0x6a3022 });
    for (let i = 0; i < 150; i++) {
      const x = rnd() * W;
      const y = 675 + rnd() * 210;
      a.ell(rnd() < 0.5 ? 0xa4583a : 0x4e241a, x, y, 2 + rnd() * 6, 1 + rnd() * 3, 0.7);
    }
  },
  ambient(g, r, s, now) {
    drift(g, r.w, now, { n: 26, vx: 60, vy: 4, y0: 420, y1: 630, size: 4, color: 0xf6c890, a: 0.45 });
  },
  gimmick: {
    init: () => ({ next: 6000, hot: -1, hotT: 0, thorns: [], sting: [0, 0] }), // sting: vừa bị đâm thì bấy lâu sau mới bị đâm tiếp
    update(r, s, dt) {
      // Chạm vào xương rồng thì bị gai đâm, bật ra
      r.fighters.forEach((f, i) => {
        s.sting[i] = Math.max(0, s.sting[i] - dt);
        for (const c of CACTI) {
          if (s.sting[i]) break;
          const base = r.h(c.x);
          const hit = bodyPts(f).some((p) => Math.abs(p.x - c.x) < 20 && p.y > base - c.h + 4);
          if (hit && r.scene.hazard(f, { damage: 4, vx: (Math.sign(f.x - c.x) || 1) * 10, vy: -7, text: 'NEEDLES!', color: '#b8ff6a' })) s.sting[i] = 2500;
        }
      });
      // Côn trùng kích một cây: rung 1,2 giây rồi bắn gai tỏa quạt
      s.next -= dt;
      if (s.next <= 0 && s.hot < 0) {
        const f = r.fighters[Math.random() < 0.5 ? 0 : 1];
        s.hot = CACTI.reduce((b, c, i) => (Math.abs(c.x - f.x) < Math.abs(CACTI[b].x - f.x) ? i : b), 0);
        s.hotT = 1200;
      }
      if (s.hot >= 0) {
        s.hotT -= dt;
        if (s.hotT <= 0) {
          const c = CACTI[s.hot];
          const y = r.h(c.x) - c.h * 0.6;
          for (let i = 0; i < 12; i++) {
            const a = -Math.PI * (0.02 + (0.96 * i) / 11);
            s.thorns.push({ x: c.x, y, vx: Math.cos(a) * 15, vy: Math.sin(a) * 15, life: 900 });
          }
          r.scene.burst(c.x, y, 30, 0xb8ff6a);
          s.hot = -1;
          s.next = 6500 + Math.random() * 3500;
        }
      }
      const k = dt / 16.7;
      for (const t of s.thorns) {
        t.x += t.vx * k;
        t.y += t.vy * k;
        t.vy += 0.25 * k;
        t.life -= dt;
        if (t.y > r.h(t.x)) t.life = 0;
        for (const f of r.fighters) {
          if (t.life <= 0 || !bodyPts(f).some((p) => Math.hypot(p.x - t.x, p.y - t.y) < 24)) continue;
          t.life = 0;
          const d = Math.sign(t.vx) || 1;
          r.scene.hazard(f, { damage: 6, vx: d * 9, vy: -6, blockable: true, dir: d, text: 'NEEDLES!', color: '#b8ff6a' });
        }
      }
      s.thorns = s.thorns.filter((t) => t.life > 0);
    },
    back(g, r, s, now) {
      CACTI.forEach((c, i) => {
        const base = r.h(c.x);
        const hot = s.hot === i;
        const sh = hot ? Math.sin(now / 18) * 4 : 0;
        // Cholla: thân gồm nhiều đốt tròn tua tủa gai, đầu đốt vàng nhạt
        const pads = [[0, 0.16, 17], [0, 0.42, 16], [-22, 0.6, 14], [20, 0.7, 14], [0, 0.72, 14], [-30, 0.86, 12], [28, 0.95, 12], [2, 0.98, 13]];
        for (const [px, py, pr] of pads) {
          const x = c.x + px + sh;
          const y = base - c.h * py;
          g.lineStyle(2, hot ? 0xffe27a : 0xe8e0a0, 0.9);
          for (let k = 0; k < 10; k++) {
            const a = (k / 10) * Math.PI * 2 + px;
            g.lineBetween(x, y, x + Math.cos(a) * (pr + 8), y + Math.sin(a) * (pr + 8));
          }
          g.fillStyle(hot ? 0x8aa84a : 0x5f7f3e, 1);
          g.fillEllipse(x, y, pr * 1.7, pr * 2.3);
          g.fillStyle(0xb9c46a, 0.8);
          g.fillEllipse(x + pr * 0.25, y - pr * 0.3, pr * 0.8, pr * 1.2);
        }
        if (!hot) return;
        // Côn trùng của Mrs. Robinson bu quanh
        for (let k = 0; k < 14; k++) {
          const a = now / 130 + k * 1.3;
          g.fillStyle(0x1a1020, 0.9);
          g.fillCircle(c.x + Math.cos(a) * (34 + (k % 4) * 9), base - c.h * 0.6 + Math.sin(a * 1.3) * (c.h * 0.55), 3);
        }
        alertMark(g, c.x, base - c.h - 54, now);
      });
      g.lineStyle(3, 0xfff3b0, 1);
      for (const t of s.thorns) g.lineBetween(t.x, t.y, t.x - t.vx * 1.6, t.y - t.vy * 1.6);
    },
    advise(r, s, f) {
      for (const [i, c] of CACTI.entries()) {
        const d = c.x - f.x;
        if (s.hot === i && Math.abs(d) < 330) return { move: -Math.sign(d) || 1 };
        // Gần xương rồng: nhảy qua chứ không đâm vào
        if (Math.abs(d) < 110 && Math.abs(d) > 20 && f.torso.position.y > r.h(c.x) - c.h - 90) return { hop: Math.sign(d) };
      }
      return null;
    },
  },
};
