// FLORENCE EXPRESS (phần 5 - Vento Aureo)
// Nóc tàu tốc hành đi Florence. Khói của The Grateful Dead làm già đi, người càng nóng càng già nhanh, đá lạnh thì cản được.
import { MAX_W } from '../screen.js';
import { seeded, paintTexture } from '../art.js';
import { poly, drift, blink, bodyPts } from './common.js';
import { PIT } from '../terrain.js';

const GROUND = [
  [0, 600], [270, 600], [270, 535], [440, 535], [440, 600], [690, 600], [690, PIT], [800, PIT],
  [800, 600], [1060, 600], [1060, 540], [1240, 540], [1240, 600], [1500, 600], [1500, PIT], [1610, PIT],
  [1610, 600], [1860, 600], [1860, 535], [2030, 535], [2030, 600], [2300, 600],
];
const CARS = [[0, 690], [800, 1500], [1610, 2300]];
const CALM_MS = 9000;
const MIST_MS = 9000;

export const train = {
  id: 'train',
  name: 'FLORENCE EXPRESS',
  part: 'PART 5',
  tip: 'The Grateful Dead ages you: running makes it worse, ice cubes cure it. Mind the gaps!',
  w: 2300,
  spawns: [900, 1400],
  ground: GROUND,
  platColor: 0x5a6270,
  plats: [
    { x: 745, y: 440, w: 210 },
    { x: 1555, y: 440, w: 210 },
    { x: 1150, y: 360, w: 230 },
    { x: 350, y: 370, w: 190 },
    { x: 1950, y: 370, w: 190 },
  ],
  far(a, W, H) {
    a.vgrad([[0, 0x3f86d8], [0.55, 0xa8dcf4], [0.75, 0xf6f0d0], [1, 0xd8e0a8]], 0, 0, W, H);
    a.glow(0xffffe0, 1350, 150, 240, 0.8);
    a.circ(0xfffbe0, 1350, 150, 44);
    for (const [x, y, w] of [[220, 160, 420], [760, 250, 360], [1100, 110, 300], [1560, 300, 380]]) a.cloud(x, y, w, 0xffffff, 0xcfe4f4, 0.92);
    // Núi xa
    a.poly(0x8fb4d0, [0, 600, 150, 480, 320, 560, 520, 440, 760, 580, 980, 470, 1200, 570, 1450, 450, 1700, 560, 1700, 800, 0, 800]);
  },
  // Đồi Toscana chạy ngoài cửa tàu: hai lớp tốc độ khác nhau
  scenery(scene) {
    paintTexture(scene, 'scroll-hills', 1024, 260, (a, w, h) => {
      // Đường cong khép kín hai đầu nên nối liền khi chạy vòng
      const hill = (c, base, amp, k, ph) => {
        const pts = [0, h];
        for (let x = 0; x <= w; x += 16) pts.push(x, base + Math.sin((x / w) * Math.PI * 2 * k + ph) * amp);
        pts.push(w, h);
        a.poly(c, pts);
      };
      hill(0x8ab86a, 90, 34, 2, 0);
      hill(0x6fa455, 140, 28, 3, 1);
      const rnd = seeded(9);
      for (let i = 0; i < 26; i++) {
        const x = 24 + rnd() * (w - 48);
        const y = 140 + Math.sin((x / w) * Math.PI * 6 + 1) * 28;
        a.ell(0x2f5a3a, x, y - 22, 7, 30); // cây bách
      }
      for (const x of [200, 610, 880]) {
        const y = 140 + Math.sin((x / w) * Math.PI * 6 + 1) * 28;
        a.rect(0xf0d8b0, x - 26, y - 34, 52, 38);
        a.poly(0xc8603a, [x - 32, y - 32, x, y - 54, x + 32, y - 32]);
      }
    });
    paintTexture(scene, 'scroll-field', 1024, 220, (a, w, h) => {
      a.vgrad([[0, 0xc8b45a], [1, 0x7a8a3a]], 0, 20, w, h);
      for (let i = 0; i < 32; i++) a.rect(i % 2 ? 0xb09a44 : 0x93a046, i * 32, 24, 16, h, 0.6);
      for (let x = 0; x < w; x += 128) a.rect(0x5a4a3a, x + 30, 0, 8, 80);
      a.rect(0x5a4a3a, 0, 14, w, 5);
    });
    const hills = scene.add.tileSprite(0, 470, MAX_W, 260, 'scroll-hills').setOrigin(0).setDepth(-19);
    const field = scene.add.tileSprite(0, 610, MAX_W, 220, 'scroll-field').setOrigin(0).setDepth(-18);
    return {
      update(now) {
        hills.tilePositionX = (now * 0.16) % 1024;
        field.tilePositionX = (now * 1.1) % 1024;
      },
    };
  },
  near(a, W, B) {
    // Cần lấy điện và giá đỡ bục
    for (const x of [350, 1150, 1950]) {
      const top = x === 1150 ? 360 : 370;
      a.line(0x3c4452, 7, [x - 60, 536, x + 40, 450, x - 40, top + 8]);
      a.line(0x3c4452, 7, [x + 60, 536, x - 40, 450, x + 40, top + 8]);
    }
    for (const x of [745, 1555]) {
      a.line(0x3c4452, 8, [x - 92, 604, x - 92, 446]);
      a.line(0x3c4452, 8, [x + 92, 604, x + 92, 446]);
    }
    a.line(0x2a303c, 3, [0, 140, W, 140], 0.8); // dây điện
    a.ground(GROUND, B, { top: 0xd8dce4, deep: 0x7a8494, edge: 0xf6f8fc, edge2: 0x2a6a4a, lip: 7 });
    for (const [x0, x1] of CARS) {
      // Thân toa trắng, dải xanh lá và đỏ, cửa sổ tối
      a.rect(0x2f8a5a, x0, 640, x1 - x0, 12);
      a.rect(0xc83a3a, x0, 656, x1 - x0, 5);
      for (let x = x0 + 44; x < x1 - 70; x += 108) {
        a.rrect(0x1c2a3c, x, 684, 80, 66, 9);
        a.poly(0x3f5a78, [x + 12, 684, x + 40, 684, x + 14, 750, x + 4, 750, x + 4, 700], 0.8);
      }
      a.rect(0x3c4452, x0, 800, x1 - x0, 100);
      for (let x = x0 + 70; x < x1 - 40; x += 180) a.circ(0x1c2028, x, 862, 36), a.circ(0x6a7484, x, 862, 18);
    }
    for (const [x0, w] of [[270, 170], [1060, 180], [1860, 170]]) {
      a.rect(0xa4aebc, x0, 546, w, 54);
      for (let x = x0 + 12; x < x0 + w - 10; x += 16) a.rect(0x5a6474, x, 556, 7, 34);
    }
    for (const x of [690, 1500]) a.rect(0x2a2e38, x, 700, 110, 110), a.rect(0x1c2028, x, 826, 110, 14);
  },
  ambient(g, r, s, now) {
    // Vệt gió
    g.lineStyle(2, 0xffffff, 0.35);
    for (let i = 0; i < 18; i++) {
      const x = r.w - (((now * (1.1 + (i % 4) * 0.2) + i * 431) % (r.w + 400)) - 200);
      const y = 120 + ((i * 97) % 460);
      g.lineBetween(x, y, x + 90 + (i % 3) * 40, y);
    }
  },
  gimmick: {
    // age: độ già 0..1 của mỗi người; cool: đã ngậm đá, miễn nhiễm tới hết đợt khói
    init: () => ({ t2: 0, mist: false, age: [0, 0], cool: [false, false], ice: [], tick: [0, 0] }),
    update(r, s, dt) {
      s.t2 += dt;
      const k = dt / 16.7;
      if (!s.mist && s.t2 > CALM_MS) {
        Object.assign(s, { mist: true, t2: 0, cool: [false, false] });
        const spots = [130, 560, 900, 1150, 1400, 1740, 2170].sort(() => Math.random() - 0.5).slice(0, 3);
        s.ice = spots.map((x) => ({ x, y: r.h(x) - 22 }));
        r.scene.banner('THE GRATEFUL DEAD  -  GRAB THE ICE!', '#d8a8ff');
      } else if (s.mist && s.t2 > MIST_MS) Object.assign(s, { mist: false, t2: 0, ice: [] });

      r.fighters.forEach((f, i) => {
        // Gió tàu thổi người đang trên không về phía sau
        if (!f.isGrounded()) f.push(-0.11 * k);
        if (s.mist && !s.cool[i]) {
          // Người nóng lên thì già nhanh: đang chạy già nhanh gấp đôi
          const run = Math.abs(f.torso.velocity.x) > 3;
          s.age[i] = Math.min(1, s.age[i] + (dt / 1000) * (run ? 0.2 : 0.1));
          if (s.age[i] >= 1) {
            s.tick[i] += dt;
            if (s.tick[i] > 600) {
              s.tick[i] = 0;
              r.scene.drain(f, 1);
            }
          }
        } else s.age[i] = Math.max(0, s.age[i] - dt / 3000);
        f.mods.speed = 1 - 0.5 * s.age[i];
        for (const c of s.ice) {
          if (c.gone || !bodyPts(f).some((p) => Math.hypot(p.x - c.x, p.y - c.y) < 46)) continue;
          c.gone = true;
          s.cool[i] = true;
          s.age[i] = 0;
          r.scene.popText(f, 'COOL!', '#9fe8ff');
          r.scene.burst(c.x, c.y, 24, 0x9fe8ff);
        }
      });
      s.ice = s.ice.filter((c) => !c.gone);
    },
    back(g, r, s, now) {
      for (const c of s.ice) {
        const y = c.y + Math.sin(now / 260 + c.x) * 4;
        g.fillStyle(0x9fe8ff, 0.3 * blink(now, 220));
        g.fillCircle(c.x, y, 34);
        for (const [dx, dy, q] of [[-12, 4, 11], [9, 5, 12], [-1, -11, 11]]) {
          g.fillStyle(0xbff2ff, 0.95);
          g.fillRoundedRect(c.x + dx - q, y + dy - q, q * 2, q * 2, 4);
          g.fillStyle(0xffffff, 0.9);
          g.fillRect(c.x + dx - q + 4, y + dy - q + 4, 6, 5);
        }
      }
    },
    front(g, r, s, now) {
      if (s.mist) {
        const k = Math.min(1, s.t2 / 900, (MIST_MS - s.t2) / 900);
        drift(g, r.w, now, { n: 34, vx: -60, vy: -14, y0: 300, y1: 680, size: 190, flat: 0.45, color: 0x9a6ac8, color2: 0x6a4a9a, a: 0.2 * k });
      }
      r.fighters.forEach((f, i) => {
        if (s.age[i] < 0.08) return;
        // Đồng hồ già đi: vòng tím quanh đầu đầy dần
        const h = f.head.position;
        g.lineStyle(5, 0x2a1640, 0.7);
        g.strokeCircle(h.x, h.y, 27);
        g.lineStyle(5, s.age[i] >= 1 ? 0xff4a6a : 0xc88aff, 1);
        g.beginPath();
        g.arc(h.x, h.y, 27, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * s.age[i]);
        g.strokePath();
        // Tóc bạc đi: làn khói trắng trên đầu
        poly(g, 0xf0f0f4, [h.x - 15, h.y - 8, h.x - 8, h.y - 21, h.x + 8, h.y - 21, h.x + 15, h.y - 8, h.x, h.y - 14], 0.75 * s.age[i]);
      });
    },
    advise(r, s, f) {
      const i = r.fighters.indexOf(f);
      if (!s.mist || s.cool[i] || s.age[i] < 0.3 || !s.ice.length) return null;
      const c = s.ice.reduce((b, q) => (Math.abs(q.x - f.x) < Math.abs(b.x - f.x) ? q : b));
      return Math.abs(c.x - f.x) < 750 ? { move: Math.sign(c.x - f.x) } : null;
    },
  },
};
