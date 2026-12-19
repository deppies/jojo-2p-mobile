// JOESTAR MANSION (phần 1 - Phantom Blood)
// Jonathan đốt dinh thự để diệt Dio, rồi đẩy hắn vào tượng Nữ thần Tình yêu ở đại sảnh: Dio bị xiên vào tượng.
import { poly, drift, blink, alertMark, flame, feetY } from './common.js';

const FIRE = [...Array(6)].map((_, i) => ({ x: 585 + i * 186, w: 176 }));
const STATUE = { x: 1050 };
const BURN_MS = 3800;
const GROUND = [[0, 490], [250, 490], [480, 640], [1620, 640], [1850, 490], [2100, 490]];

function drawChandelier(g, p, now) {
  g.lineStyle(4, 0x8a6a2a, 1);
  g.lineBetween(p.x, p.y, p.x0, -220);
  poly(g, 0x6b4c1c, [p.x - p.w / 2, p.y + 4, p.x + p.w / 2, p.y + 4, p.x + p.w * 0.32, p.y + 30, p.x - p.w * 0.32, p.y + 30]);
  g.fillStyle(0xc79a3a, 1);
  g.fillRoundedRect(p.x - p.w / 2, p.y, p.w, 10, 5);
  for (let i = 0; i < 6; i++) {
    const x = p.x - p.w / 2 + 20 + (i * (p.w - 40)) / 5;
    g.fillStyle(0xbfe0ff, 0.85);
    g.fillTriangle(x - 5, p.y + 28, x + 5, p.y + 28, x, p.y + 44 + (i % 2) * 8);
    g.fillStyle(0xffe08a, 0.25);
    g.fillCircle(x, p.y - 8, 13);
    flame(g, x, p.y, 9, 18, now, i);
  }
}

export const mansion = {
  id: 'mansion',
  name: 'JOESTAR MANSION',
  part: 'PART 1',
  tip: 'The hall is burning. Knock your rival onto the statue!',
  w: 2100,
  spawns: [740, 1360],
  ground: GROUND,
  platColor: 0x7a4a2a,
  plats: [
    { x: 660, y: 455, w: 220 },
    { x: 1440, y: 455, w: 220 },
    { x: 1050, y: 300, w: 230, move: (t) => [Math.sin(t * 0.7) * 130, Math.cos(t * 1.4) * 8], draw: drawChandelier },
  ],
  far(a, W, H) {
    a.vgrad([[0, 0x1c0d18], [0.5, 0x3a1620], [1, 0x5a2018]], 0, 0, W, H);
    // Tường ốp gỗ, cửa sổ vòm nhìn ra trời đêm, rèm đỏ
    for (let x = 0; x < W; x += 85) a.rect(0x2a1018, x, 0, 4, H, 0.7);
    for (let i = 0; i < 6; i++) {
      const x = 150 + i * 285;
      a.glow(0xff7a2a, x, 560, 260, 0.28);
      a.arch(0x120810, x, 560, 150, 420);
      a.arch(0x27365e, x, 552, 126, 396);
      a.circ(0x3c5286, x + 20, 260, 46, 0.5);
      for (const d of [-22, 22]) a.rect(0x120810, x + d - 2, 160, 5, 392);
      for (let k = 1; k < 5; k++) a.rect(0x120810, x - 63, 552 - k * 78, 126, 5);
      for (const d of [-1, 1]) a.poly(0x7c1a26, [x + d * 92, 140, x + d * 40, 140, x + d * 62, 330, x + d * 70, 570, x + d * 98, 570], 0.95);
      a.rect(0x8a6a2a, x - 104, 132, 208, 9);
    }
    // Chân dung dòng họ Joestar giữa các cửa sổ
    for (let i = 0; i < 5; i++) {
      const x = 292 + i * 285;
      a.rect(0x9a7a34, x - 38, 300, 76, 100);
      a.rect(0x2c1c20, x - 30, 308, 60, 84);
      a.circ(0xc79a7a, x, 340, 13, 0.8);
      a.ell(0x3c4a78, x, 382, 24, 10, 0.9);
    }
    a.vgrad([[0, 0xff5a1a, 0], [1, 0xff7a2a, 0.55]], 0, 430, W, H - 430);
  },
  near(a, W, B) {
    // Cột đại sảnh và ban công
    for (const x of [520, 860, 1240, 1580]) {
      a.rect(0x4a2a22, x - 26, -200, 52, 845);
      a.rect(0x6a4032, x + 4, -200, 14, 845);
      a.rect(0x8a6a3a, x - 34, 610, 68, 34);
      a.rect(0x8a6a3a, x - 34, 70, 68, 18);
    }
    for (const x of [660, 1440]) {
      for (const d of [-85, -42, 0, 42, 85]) a.rect(0x5a3220, x + d - 4, 410, 8, 45);
      a.rect(0x9a7034, x - 108, 404, 216, 8);
      for (const d of [-90, 90]) a.poly(0x4a2818, [x + d - 9, 470, x + d + 9, 470, x + d + 5, 640, x + d - 5, 640]);
    }
    // Tượng Nữ thần Tình yêu có cánh, cầm giáo trên bệ
    const { x } = STATUE;
    a.glow(0xffc07a, x, 500, 190, 0.35);
    a.rect(0x7d7468, x - 62, 606, 124, 36);
    a.rect(0x9a9184, x - 50, 574, 100, 34);
    for (const s of [-1, 1]) a.poly(0xa39a8c, [x + s * 8, 458, x + s * 62, 418, x + s * 84, 470, x + s * 70, 520, x + s * 44, 500, x + s * 14, 496]);
    a.poly(0xb9b0a2, [x - 34, 576, x - 24, 500, x - 16, 452, x + 16, 452, x + 26, 500, x + 38, 576]);
    a.poly(0xd6cdbd, [x + 2, 576, x + 4, 452, x + 16, 452, x + 26, 500, x + 38, 576]);
    a.circ(0xc9bfaf, x, 432, 15);
    a.poly(0xc9bfaf, [x - 14, 458, x - 50, 428, x - 44, 420, x - 6, 448]);
    a.poly(0xd6cdbd, [x + 12, 456, x + 46, 440, x + 50, 448, x + 14, 474]);
    a.line(0x8f8578, 6, [x + 48, 590, x + 48, 398]);
    a.poly(0xf0e8d8, [x + 48, 366, x + 58, 402, x + 48, 412, x + 38, 402]);
    a.ground(GROUND, B, { top: 0x5c3020, deep: 0x1e0e0c, edge: 0x9a2c34, edge2: 0xc79a3a, lip: 9 });
    // Bậc thang và vân gạch
    for (let i = 0; i < 12; i++) {
      for (const px of [250 + i * 19.2, W - (250 + i * 19.2)]) a.rect(0x3a1812, px - 1, 490 + i * 12.5, 3, 16, 0.8);
    }
    for (let i = 0; i < 14; i++) a.line(0x2a120e, 3, [480 + i * 82, 668, 440 + i * 90, 860], 0.6);
  },
  ambient(g, r, s, now) {
    drift(g, r.w, now, { n: 46, vx: 14, vy: -70, y0: 60, y1: 660, size: 5, color: 0xffa23a, color2: 0xff5a1a, a: 0.8 });
  },
  gimmick: {
    // z: mỗi ô sàn { t: thời gian còn lại, st: 0 nguội, 1 sắp cháy, 2 đang cháy }
    init: () => ({ next: 4500, z: FIRE.map(() => ({ st: 0, t: 0 })), spear: 0 }),
    update(r, s, dt) {
      s.next -= dt;
      if (s.next <= 0) {
        const n = s.clock > 45000 ? 3 : 2; // cháy càng lâu càng lan
        const cold = s.z.map((z, i) => (z.st ? -1 : i)).filter((i) => i >= 0);
        for (let k = 0; k < n && cold.length; k++) {
          const [i] = cold.splice(Math.floor(Math.random() * cold.length), 1);
          s.z[i] = { st: 1, t: 1400 };
        }
        s.next = 5200;
      }
      s.z.forEach((z, i) => {
        if (!z.st) return;
        z.t -= dt;
        if (z.t <= 0) {
          if (z.st === 1) Object.assign(z, { st: 2, t: BURN_MS });
          else Object.assign(z, { st: 0, t: 0 });
        }
        if (z.st !== 2) return;
        const q = FIRE[i];
        for (const f of r.fighters) {
          if (Math.abs(f.x - q.x) < q.w / 2 && feetY(f) > 628) r.scene.hazard(f, { damage: 6, vx: f.face * -4, vy: -13, text: 'BURN!', color: '#ff9a3a' });
        }
      });
      // Bị đánh văng vào tượng thì bị xiên
      s.spear -= dt;
      for (const f of r.fighters) {
        const v = f.torso.velocity;
        if (s.spear > 0 || !f.isStunned(r.scene.now) || Math.hypot(v.x, v.y) < 7) continue;
        if (Math.abs(f.x - STATUE.x) > 44 || f.torso.position.y < 360 || f.torso.position.y > 590) continue;
        s.spear = 2500;
        r.scene.hazard(f, { damage: 12, vx: -Math.sign(v.x) * 6, vy: -8, force: true, text: 'IMPALED!', color: '#ff4a6a', big: true });
      }
    },
    back(g, r, s, now) {
      s.z.forEach((z, i) => {
        if (z.st !== 1) return;
        const q = FIRE[i];
        g.fillStyle(0xff5a1a, 0.5 * blink(now));
        g.fillRect(q.x - q.w / 2, 628, q.w, 12);
        alertMark(g, q.x, 590, now, 0xff7a2a);
      });
    },
    front(g, r, s, now) {
      s.z.forEach((z, i) => {
        const q = FIRE[i];
        if (z.st === 1) for (let j = 0; j < 4; j++) flame(g, q.x - 66 + j * 44, 644, 16, 18, now, i * 7 + j);
        if (z.st !== 2) return;
        const k = Math.min(1, (BURN_MS - z.t) / 250, z.t / 300);
        for (let j = 0; j < 6; j++) flame(g, q.x - q.w / 2 + 18 + j * 28, 650, 44, (60 + ((j * 37) % 40)) * k, now, i * 7 + j);
      });
    },
    advise(r, s, f) {
      const i = FIRE.findIndex((q) => Math.abs(f.x - q.x) < q.w / 2 + 12);
      if (i < 0 || !s.z[i].st || feetY(f) < 600) return null;
      for (let d = 1; d < 6; d++) {
        for (const k of [d, -d]) if (!s.z[i + k]?.st) return { move: Math.sign(k), jump: s.z[i].st === 2 };
      }
      return { jump: true };
    },
  },
};
