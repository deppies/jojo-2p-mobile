// SHAKEDOWN ROAD (phần 8 - JoJolion)
// Con đường rợp lá bạch quả ở Morioh: Stand Les Feuilles nấp dưới lá, cái gì chạm vào lá cũng bị đưa đi dọc đường rất nhanh.
import { seeded } from '../art.js';
import { poly, drift, blink, bodyPts } from './common.js';

const GROUND = [[0, 640], [520, 640], [640, 575], [900, 575], [1010, 640], [1190, 640], [1300, 575], [1560, 575], [1680, 640], [2200, 640]];
const BEDS = [[60, 500], [655, 890], [1020, 1180], [1310, 1545], [1700, 2140]]; // các thảm lá
const SPEED = 4.1;
const RUSH = 9.5;
const FLIP_MS = 6500;

export const shakedown = {
  id: 'shakedown',
  name: 'SHAKEDOWN ROAD',
  part: 'PART 8',
  tip: 'Ginkgo leaves carry anything that touches them. When they rush, get off the ground!',
  w: 2200,
  spawns: [760, 1440],
  ground: GROUND,
  platColor: 0x8a8a94,
  plats: [
    { x: 330, y: 480, w: 260 },
    { x: 1870, y: 480, w: 260 },
    { x: 1100, y: 435, w: 300, color: 0x4a7a9a },
    { x: 760, y: 360, w: 180, color: 0x6a4a34 },
    { x: 1440, y: 360, w: 180, color: 0x6a4a34 },
  ],
  far(a, W, H) {
    const rnd = seeded(51);
    a.vgrad([[0, 0x58a8e0], [0.6, 0xc8ecf8], [1, 0xfff0c8]], 0, 0, W, H);
    for (const [x, y, w] of [[340, 140, 420], [1000, 200, 360], [1500, 110, 320]]) a.cloud(x, y, w, 0xffffff, 0xd8e8f4, 0.95);
    // Phố nhà hiện đại
    for (const [c, c2, base] of [[0xc8c0d0, 0xb0a8bc, 500], [0xe8dccc, 0xd0c2b0, 560]]) {
      for (let x = -30; x < W; x += 150 + rnd() * 70) {
        const w = 130 + rnd() * 60;
        const y = base - rnd() * 90;
        a.rect(c, x, y, w, H - y);
        a.rect(c2, x + w * 0.7, y, w * 0.3, H - y);
        for (let k = 0; k < 6; k++) a.rect(0x7a9ab8, x + 14 + (k % 3) * 38, y + 20 + Math.floor(k / 3) * 50, 22, 28, 0.8);
      }
    }
    // Hàng bạch quả vàng
    for (let x = 40; x < W; x += 120) {
      a.rect(0x6a4a38, x - 5, 560, 10, 240);
      for (let k = 0; k < 6; k++) a.circ(k % 2 ? 0xf0c030 : 0xe0a828, x + (rnd() - 0.5) * 80, 540 + (rnd() - 0.5) * 90, 34 + rnd() * 16, 0.95);
    }
    a.rect(0xd8a838, 0, 690, W, 110);
  },
  near(a, W, B) {
    const rnd = seeded(61);
    // Cửa hàng (bục giữa là mái hiên), tường rào hai bên
    a.rect(0xe8e4dc, 960, 300, 280, 345);
    a.rect(0x3a6a8a, 960, 300, 280, 40);
    a.text('PET SHOP', 1100, 321, 30, 0xffffff);
    a.rect(0x4a6a80, 984, 462, 110, 170);
    a.rect(0x9ac8d8, 992, 470, 94, 150, 0.9);
    a.rect(0x5a4a40, 1120, 470, 80, 172);
    for (let k = 0; k < 10; k++) a.rect(k % 2 ? 0xffffff : 0x4a8ab0, 950 + k * 30, 444, 30, 18);
    for (const x of [200, 1740]) {
      a.rect(0xb0aca8, x, 480, 260, 162);
      for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) a.rect(0x94908e, x + (k * 46 + (r % 2) * 22), 498 + r * 30, 2, 28);
      for (let r = 0; r < 6; r++) a.rect(0x94908e, x, 496 + r * 30, 260, 2);
    }
    // Cây bạch quả lớn (cành là bục)
    for (const x of [760, 1440]) {
      a.poly(0x5a3e30, [x - 20, 580, x - 11, 340, x - 60, 250, x - 48, 244, x, 310, x + 50, 240, x + 60, 248, x + 12, 342, x + 22, 580]);
      for (let k = 0; k < 46; k++) {
        const t = rnd() * Math.PI * 2;
        const q = Math.sqrt(rnd());
        a.circ([0xf6cc3a, 0xe8b428, 0xffe070][k % 3], x + Math.cos(t) * q * 150, 205 + Math.sin(t) * q * 92, 20 + rnd() * 18, 0.9);
      }
    }
    a.ground(GROUND, B, { top: 0x8a8890, deep: 0x46444e, edge: 0xc0bcc0, edge2: 0x66646c });
    for (let x = 40; x < W; x += 150) a.rect(0xf0ece0, x, 730, 84, 9, 0.5);
    for (let i = 0; i < 160; i++) leaf(a, rnd() * W, 690 + rnd() * 190, 5 + rnd() * 4, rnd() * 6.3, i % 2 ? 0xd8a02a : 0xf0c83a);
  },
  ambient(g, r, s, now) {
    drift(g, r.w, now, { n: 44, vx: -26, vy: 52, y0: 120, y1: 650, size: 10, color: 0xffd84a, color2: 0xe8a828, a: 1, sway: 26, flat: 0.7 });
  },
  gimmick: {
    // dir: mỗi thảm lá trôi về phía nào. rush: cả đường cùng cuốn một phía thật nhanh
    init: () => ({ dir: [1, -1, 1, 1, -1], flip: FLIP_MS, rushIn: 13000, rush: 0, warn: 0, rd: 1, items: [], nextItem: 3500 }),
    update(r, s, dt) {
      const k = dt / 16.7;
      s.flip -= dt;
      if (s.flip <= 0) {
        s.flip = FLIP_MS;
        s.dir = s.dir.map((d) => (Math.random() < 0.65 ? -d : d));
      }
      if (s.warn > 0) {
        s.warn -= dt;
        if (s.warn <= 0) s.rush = 2600;
      } else if (s.rush > 0) {
        s.rush -= dt;
      } else {
        s.rushIn -= dt;
        if (s.rushIn <= 0) {
          s.rushIn = 14000;
          s.warn = 1500;
          s.rd = Math.random() < 0.5 ? 1 : -1;
          r.scene.banner(s.rd > 0 ? 'LES FEUILLES  ▶▶▶' : '◀◀◀  LES FEUILLES', '#ffd84a');
        }
      }
      const flow = (x) => {
        const i = BEDS.findIndex(([a, b]) => x > a && x < b);
        if (i < 0) return s.rush > 0 ? s.rd * RUSH * 0.5 : 0;
        return s.rush > 0 ? s.rd * RUSH : s.dir[i] * SPEED;
      };
      for (const f of r.fighters) {
        const low = bodyPts(f).some((p) => p.y > r.h(p.x) - 16);
        if (!low) continue;
        const v = flow(f.x) * (f.guarding ? 0.6 : 1);
        f.shift(v * k, 0);
        // Bị cuốn đập vào mép đường
        if (s.rush > 0 && (f.x < 40 || f.x > r.w - 40)) {
          r.scene.hazard(f, { damage: 8, vx: -s.rd * 13, vy: -10, text: 'SLAM!', color: '#ffd84a' });
        }
      }
      // Đồ bị lá cuốn đi: xe đạp, túi tiền. Trúng người thì ngã
      s.nextItem -= dt;
      if (s.nextItem <= 0 && s.items.length < 3) {
        s.nextItem = 5200 + Math.random() * 2500;
        const [a, b] = BEDS[Math.floor(Math.random() * BEDS.length)];
        s.items.push({ x: r.rand(a + 20, b - 20), life: 14000, bike: Math.random() < 0.6, v: 0 });
      }
      for (const it of s.items) {
        it.life -= dt;
        it.v += (flow(it.x) * 1.15 - it.v) * 0.06 * k;
        it.x += it.v * k;
        if (it.x < 30 || it.x > r.w - 30) it.life = 0;
        for (const f of r.fighters) {
          if (it.life <= 0 || Math.abs(f.x - it.x) > 34 || f.foot(f.lLegL).y < r.h(it.x) - 60) continue;
          if (it.bike) {
            if (Math.abs(it.v) < 2.5) continue;
            it.life = 0;
            const d = Math.sign(it.v);
            r.scene.hazard(f, { damage: 7, vx: d * 9, vy: -8, blockable: true, dir: d, text: 'CRASH!', color: '#ffd84a' });
          } else {
            // Túi tiền rơi: ai nhặt được thì hồi chút máu
            it.life = 0;
            r.scene.heal(f, 6);
          }
        }
      }
      s.items = s.items.filter((q) => q.life > 0);
    },
    back(g, r, s, now) {
      BEDS.forEach(([a, b], i) => {
        const d = s.rush > 0 || s.warn > 0 ? s.rd : s.dir[i];
        const v = s.rush > 0 ? RUSH : SPEED;
        const len = b - a;
        for (let k = 0; k < len / 13; k++) {
          let x = ((k * 13.7 + d * (now / 16.7) * v * 0.9) % len + len) % len;
          x += a;
          const y = r.h(x) - 2 - ((k * 7) % 9);
          gleaf(g, x, y, 9, (k % 5) - 2, k % 3 ? 0xffcf3a : 0xe8a428);
        }
        // Mũi tên mờ chỉ chiều trôi
        for (let x = a + 40; x < b; x += 110) {
          const y = r.h(x) + 26;
          poly(g, 0xffe070, [x - d * 10, y - 9, x + d * 12, y, x - d * 10, y + 9], s.warn > 0 ? blink(now) : 0.55);
        }
      });
      for (const it of s.items) {
        const y = r.h(it.x);
        if (it.bike) {
          g.lineStyle(4, 0x2a2a34, 1);
          g.strokeCircle(it.x - 22, y - 17, 15);
          g.strokeCircle(it.x + 22, y - 17, 15);
          g.lineStyle(5, 0xd84a4a, 1);
          g.lineBetween(it.x - 22, y - 17, it.x - 6, y - 42);
          g.lineBetween(it.x - 6, y - 42, it.x + 16, y - 42);
          g.lineBetween(it.x + 16, y - 42, it.x + 22, y - 17);
          g.lineBetween(it.x - 6, y - 42, it.x, y - 17);
          g.lineBetween(it.x, y - 17, it.x + 16, y - 42);
          g.lineStyle(5, 0x2a2a34, 1);
          g.lineBetween(it.x - 14, y - 49, it.x, y - 49);
          g.lineBetween(it.x + 12, y - 54, it.x + 24, y - 50);
        } else {
          g.fillStyle(0x7a4a2a, 1);
          g.fillRoundedRect(it.x - 18, y - 27, 36, 26, 7);
          g.fillStyle(0xffd84a, 1);
          g.fillRect(it.x - 18, y - 18, 36, 5);
          g.fillRect(it.x - 10, y - 33, 20, 9);
        }
      }
      if (s.rush > 0) {
        g.lineStyle(3, 0xfff0b0, 0.5);
        for (let i = 0; i < 24; i++) {
          let x = (i * 97 + s.rd * now * 1.4) % r.w;
          if (x < 0) x += r.w;
          g.lineBetween(x, r.h(x) - 20 - (i % 5) * 12, x - s.rd * 70, r.h(x) - 20 - (i % 5) * 12);
        }
      }
    },
    advise(r, s, f) {
      if (s.warn > 0 && s.warn < 500) return { jump: true };
      if (s.rush > 0) return { move: -s.rd, jump: Math.random() < 0.1 };
      return null;
    },
  },
};

// Lá bạch quả: hình quạt xẻ giữa
function gleaf(g, x, y, s, tilt, c) {
  g.fillStyle(c, 1);
  g.fillPoints([{ x, y: y + s * 0.5 }, { x: x - s, y: y - s * 0.4 + tilt }, { x: x - s * 0.4, y: y - s * 0.8 }, { x, y: y - s * 0.35 }, { x: x + s * 0.4, y: y - s * 0.8 }, { x: x + s, y: y - s * 0.4 - tilt }], true);
}

function leaf(a, x, y, s, rot, c) {
  const p = [[0, s * 0.8], [-s, -s * 0.4], [-s * 0.4, -s * 0.9], [0, -s * 0.4], [s * 0.4, -s * 0.9], [s, -s * 0.4]];
  const pts = [];
  for (const [px, py] of p) pts.push(x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot));
  a.poly(c, pts, 0.85);
}

// ---------- Màn cũ: phẳng, trơn, không cơ chế ----------
export const classic = {
  id: 'classic',
  name: 'CLASSIC',
  part: 'TRAINING',
  tip: 'Flat floor, no gimmick.',
  plain: true,
  w: 1600,
  spawns: [550, 1050],
  ground: [[0, 640], [1600, 640]],
  plats: [],
  far(a, W, H) {
    a.vgrad([[0, 0x1d2330], [1, 0x2a3346]], 0, 0, W, H);
  },
  near(a, W, B) {
    a.rect(0x2c3446, 0, 640, W, B - 640);
    a.rect(0x55607a, 0, 640, W, 4);
  },
};
