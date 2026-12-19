// VOLCANO ISLAND (phần 2 - Battle Tendency)
// Trận cuối với Kars: núi lửa phun trào, tảng đá bị hất tung lên trời.
import { seeded } from '../art.js';
import { poly, drift, alertMark, bodyPts, feetY } from './common.js';
import { PIT } from '../terrain.js';

const LAVA_LOW = 745;
const LAVA_HIGH = 612;
const CYCLE = 21000;
const ERUPT = 10500; // phun trào lúc này trong mỗi vòng
const MID = 1100;

function lavaLevel(t) {
  const c = t % CYCLE;
  if (c < ERUPT) return LAVA_LOW;
  if (c < ERUPT + 1400) return LAVA_LOW + (LAVA_HIGH - LAVA_LOW) * ((c - ERUPT) / 1400);
  if (c < ERUPT + 6200) return LAVA_HIGH;
  return Math.min(LAVA_LOW, LAVA_HIGH + ((c - ERUPT - 6200) / 1500) * (LAVA_LOW - LAVA_HIGH));
}

// Tảng đá giữa miệng núi lửa: phun trào thì bị hất lên, lơ lửng rồi hạ dần
function slabLift(t) {
  const c = t % CYCLE;
  if (c < ERUPT) return c > ERUPT - 1800 ? Math.sin(c / 22) * 3 : 0;
  const k = c - ERUPT;
  if (k < 420) return -330 * Math.sin((k / 420) * Math.PI * 0.5);
  if (k < 6200) return -330 + Math.sin(k / 400) * 8;
  return Math.min(0, -330 + ((k - 6200) / 2600) * 330);
}

const GROUND = [[0, 520], [230, 520], [390, 660], [800, 660], [880, 580], [970, 580], [970, PIT], [1230, PIT], [1230, 580], [1320, 580], [1400, 660], [1810, 660], [1970, 520], [2200, 520]];

function drawLava(g, r, L, now) {
  g.fillStyle(0xd8360f, 1);
  g.fillRect(0, L, r.w, 260);
  g.fillStyle(0xff7a1a, 1);
  for (let x = 0; x < r.w; x += 60) g.fillEllipse(x + Math.sin(now / 500 + x) * 18, L + 3 + Math.sin(now / 300 + x * 0.7) * 3, 84, 15);
  g.fillStyle(0xffe07a, 0.9);
  for (let x = 20; x < r.w; x += 130) g.fillEllipse(x + Math.sin(now / 700 + x) * 30, L + 2, 46, 5);
}

function drawSlab(g, p) {
  const w = p.w / 2;
  poly(g, 0x3a2a32, [p.x - w, p.y + 4, p.x + w, p.y + 4, p.x + w * 0.7, p.y + 50, p.x + w * 0.2, p.y + 78, p.x - w * 0.5, p.y + 60]);
  poly(g, 0x6a5258, [p.x - w, p.y, p.x + w, p.y, p.x + w * 0.9, p.y + 16, p.x - w * 0.92, p.y + 14]);
  g.fillStyle(0x9a7a74, 1);
  g.fillRect(p.x - w + 4, p.y, p.w - 8, 4);
  g.lineStyle(3, 0xff7a2a, 0.9);
  g.lineBetween(p.x - w * 0.4, p.y + 22, p.x - w * 0.2, p.y + 58);
  g.lineBetween(p.x + w * 0.3, p.y + 20, p.x + w * 0.15, p.y + 60);
}

export const vulcano = {
  id: 'vulcano',
  name: 'VOLCANO ISLAND',
  part: 'PART 2',
  arrowBelow: 620, // Mũi tên Stand không hiện ở chỗ thấp (dung nham sẽ ngập)
  tip: 'The eruption launches the center rock and floods the low ground with lava.',
  w: 2200,
  spawns: [740, 1460],
  ground: GROUND,
  platColor: 0x6a5258,
  plats: [
    { x: MID, y: 580, w: 300, move: (t) => [0, slabLift(t * 1000)], draw: drawSlab },
    { x: 600, y: 480, w: 210 },
    { x: 1600, y: 480, w: 210 },
  ],
  far(a, W, H) {
    const rnd = seeded(5);
    a.vgrad([[0, 0x2a1638], [0.3, 0x6e2a4a], [0.55, 0xd8603a], [0.72, 0xffb45a], [1, 0xffd88a]], 0, 0, W, H);
    a.glow(0xffe0a0, 380, 560, 300, 0.7);
    a.circ(0xfff1c8, 380, 566, 60);
    // Khói núi lửa
    for (let i = 0; i < 26; i++) a.circ(i % 3 ? 0x4a2a3e : 0x6a3a44, 1120 + Math.sin(i * 1.3) * (30 + i * 9) + i * 7, 250 - i * 13, 40 + i * 4, 0.5);
    // Biển và đảo xa
    a.vgrad([[0, 0xd8704a], [1, 0x5a2a50]], 0, 590, W, H - 590);
    for (let i = 0; i < 60; i++) a.rect(0xffd08a, 250 + rnd() * 280, 596 + rnd() * 160, 20 + rnd() * 50, 2, 0.5);
    a.poly(0x7a3a4e, [0, 600, 60, 560, 170, 548, 240, 600]);
    // Núi lửa
    a.poly(0x3a1f2e, [640, 660, 860, 430, 1000, 260, 1050, 236, 1180, 240, 1230, 266, 1400, 450, 1640, 660]);
    a.poly(0x54283a, [1120, 240, 1180, 240, 1230, 266, 1400, 450, 1640, 660, 1240, 660, 1180, 420]);
    a.glow(0xff6a1a, 1115, 240, 170, 0.8);
    for (const pts of [[1080, 240, 1062, 320, 1084, 400, 1050, 500, 1066, 660], [1150, 244, 1176, 330, 1160, 420, 1210, 520, 1230, 660]]) {
      a.line(0xff5a1a, 12, pts, 0.9);
      a.line(0xffd04a, 4, pts, 0.9);
    }
  },
  near(a, W, B) {
    const rnd = seeded(21);
    for (const [x, h, w] of [[90, 150, 90], [1990, 170, 100], [2130, 110, 80], [470, 210, 60], [1730, 190, 60]]) {
      const y = x < 300 || x > 1950 ? 524 : 664;
      a.poly(0x2c1c28, [x - w / 2, y, x - w * 0.3, y - h * 0.7, x - w * 0.05, y - h, x + w * 0.2, y - h * 0.75, x + w / 2, y]);
      a.poly(0x47303c, [x - w * 0.05, y - h, x + w * 0.2, y - h * 0.75, x + w / 2, y, x + w * 0.08, y]);
    }
    a.ground(GROUND, B, { top: 0x4a363e, deep: 0x20121a, edge: 0x8a6a66, edge2: 0x2c1a22 });
    // Khe nứt phát sáng
    for (let i = 0; i < 46; i++) {
      let x = rnd() * W;
      let y = 705 + rnd() * 165;
      if (x > 850 && x < 1240) continue;
      const pts = [x, y];
      for (let k = 0; k < 4; k++) {
        x += 8 + rnd() * 22;
        y += (rnd() - 0.5) * 26;
        pts.push(x, y);
      }
      a.line(0xff5a1a, 4, pts, 0.55);
      a.line(0xffc04a, 1.5, pts, 0.8);
    }
  },
  ambient(g, r, s, now) {
    drift(g, r.w, now, { n: 40, vx: -20, vy: -46, y0: 60, y1: 700, size: 5, color: 0xff8a3a, color2: 0x3a2a34, a: 0.7 });
    drawLava(r.under, r, r.gimmick ? lavaLevel(s.clock) : LAVA_LOW, now);
  },
  gimmick: {
    init: () => ({ boomed: -1, warned: -1, bombs: [], nextBomb: 0 }),
    update(r, s, dt) {
      const L = lavaLevel(s.clock);
      const n = Math.floor(s.clock / CYCLE);
      const c = s.clock % CYCLE;
      if (c >= ERUPT - 1800 && c < ERUPT && s.warned !== n) {
        s.warned = n;
        r.scene.banner('ERUPTION!', '#ff7a2a');
      }
      if (c >= ERUPT && s.boomed !== n) {
        // Phun trào: ai đứng trên tảng đá thì bị hất vút lên trời
        s.boomed = n;
        r.scene.cameras.main.shake(700, 0.012);
        for (const f of r.fighters) {
          if (Math.abs(f.x - MID) < 160 && feetY(f) > 500) {
            f.launch(0, -26);
            r.scene.popText(f, 'LAUNCHED!', '#ffb04a');
          }
        }
        s.nextBomb = 500;
      }
      // Đá lửa rơi trong lúc phun trào
      if (c > ERUPT && c < ERUPT + 5600) {
        s.nextBomb -= dt;
        if (s.nextBomb <= 0) {
          s.nextBomb = 620;
          s.bombs.push({ x: r.rand(80, r.w - 80), y: -260, vy: 4, r: r.rand(12, 20) });
        }
      }
      const k = dt / 16.7;
      for (const b of s.bombs) {
        b.vy += 0.16 * k;
        b.y += b.vy * k;
        for (const f of r.fighters) {
          if (b.dead || !bodyPts(f).some((p) => Math.hypot(p.x - b.x, p.y - b.y) < b.r + 16)) continue;
          b.dead = true;
          const d = Math.sign(f.x - b.x) || 1;
          r.scene.hazard(f, { damage: 8, vx: d * 8, vy: -8, blockable: true, text: 'HIT!', color: '#ffb04a' });
        }
        const y = Math.min(r.h(b.x), L);
        if (!b.dead && b.y > y) {
          b.dead = true;
          r.scene.impact(b.x, b.r, y);
        }
      }
      s.bombs = s.bombs.filter((b) => !b.dead);
      // Dung nham: chạm là bỏng, bật lên cao về phía chỗ cao gần nhất
      for (const f of r.fighters) {
        if (feetY(f) < L) continue;
        const inHole = Math.abs(f.x - MID) < 140;
        const right = inHole ? f.x >= MID : f.x < MID ? f.x >= 595 : f.x >= 1605;
        const out = (right ? 1 : -1) * 6.5;
        if (!r.scene.hazard(f, { damage: 9, vx: out, vy: inHole ? -20 : -17, text: 'LAVA!', color: '#ff5a1a' })) {
          if (f.torso.velocity.y > -6) f.launch(out, inHole ? -20 : -15);
        }
      }
    },
    back(g, r, s) {
      const now = r.scene.now;
      const c = s.clock % CYCLE;
      if (c > ERUPT - 1800 && c < ERUPT) alertMark(g, MID, 520, now);
      if (c >= ERUPT && c < ERUPT + 900) {
        // Cột dung nham phun
        const k = 1 - (c - ERUPT) / 900;
        g.fillStyle(0xff5a1a, 0.8 * k);
        g.fillRect(MID - 100 * k, -300, 200 * k, 1200);
        g.fillStyle(0xffe08a, 0.9 * k);
        g.fillRect(MID - 40 * k, -300, 80 * k, 1200);
      }
      for (const b of s.bombs) {
        g.fillStyle(0xff6a1a, 0.35);
        g.fillTriangle(b.x - b.r, b.y, b.x + b.r, b.y, b.x, b.y - b.r * 5);
        g.fillStyle(0xff8a2a, 1);
        g.fillCircle(b.x, b.y, b.r);
        g.fillStyle(0x4a2a2a, 1);
        g.fillCircle(b.x - 2, b.y - 3, b.r * 0.75);
      }
    },
    front(g, r, s) {
      // Lớp dung nham mờ phía trước, che chân người đứng trong đó
      const L = lavaLevel(s.clock);
      if (L > 656) return;
      g.fillStyle(0xff5a1a, 0.4);
      for (const [x0, x1] of [[345, 838], [1362, 1855]]) g.fillRect(x0, L + 6, x1 - x0, 662 - L);
    },
    advise(r, s, f) {
      const c = s.clock % CYCLE;
      if (c < ERUPT - 1500 || c > ERUPT + 6600 || feetY(f) < 590) return null;
      if (f.x < 385 || f.x > 1815) return null;
      const goal = f.x < MID ? (f.x < 590 ? 230 : 920) : f.x < 1600 ? 1280 : 1970;
      return { move: Math.sign(goal - f.x), jump: feetY(f) > 640 };
    },
  },
};
