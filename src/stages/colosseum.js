// ROMAN COLOSSEUM (phần 5 - Vento Aureo)
// Chariot Requiem ở Rome: linh hồn bị tráo sang thân xác người khác, Stand thì đi theo linh hồn.
import { seeded } from '../art.js';
import { poly, drift, alertMark } from './common.js';

const GROUND = [
  [0, 450], [230, 450], [230, 550], [470, 550], [470, 640], [960, 640], [960, 740], [1340, 740], [1340, 640],
  [1830, 640], [1830, 550], [2070, 550], [2070, 450], [2300, 450],
];
const WARN_MS = 1500;

export const colosseum = {
  id: 'colosseum',
  name: 'ROMAN COLOSSEUM',
  part: 'PART 5',
  tip: 'Chariot Requiem swaps souls: you trade body and position, but keep your own Stand and health.',
  w: 2300,
  spawns: [700, 1600],
  ground: GROUND,
  platColor: 0xb89a78,
  plats: [
    { x: 1150, y: 636, w: 210, color: 0x7a5a3a },
    { x: 715, y: 465, w: 230 },
    { x: 1585, y: 465, w: 230 },
    { x: 1150, y: 400, w: 260 },
  ],
  far(a, W, H) {
    const rnd = seeded(23);
    a.vgrad([[0, 0x140a30], [0.45, 0x4a1a5a], [0.75, 0xa83a6a], [1, 0xe8805a]], 0, 0, W, H);
    a.stars(rnd, 120, W, 420);
    a.glow(0xffd8e8, 420, 170, 200, 0.5);
    a.circ(0xfff0f4, 420, 170, 46);
    // Vòng khán đài khổng lồ: ba tầng vòm, bên phải sứt mẻ
    const tiers = [[250, 120, 0x5a2a5a], [370, 130, 0x6a3460], [500, 150, 0x7a3e64]];
    for (const [y, h, c] of tiers) {
      const x1 = y === 250 ? 1130 : y === 370 ? 1430 : W;
      a.rect(c, 0, y, x1, h + 160);
      a.rect(0x8a4c70, 0, y - 10, x1 + 10, 12);
      for (let x = 46; x < x1 - 30; x += 92) {
        a.arch(0x1c0c30, x, y + h - 14, 54, h - 34);
        a.rect(0x8a4c70, x + 42, y + 2, 8, h - 10, 0.7);
      }
    }
    a.poly(0x6a3460, [1430, 360, 1470, 400, 1452, 440, 1500, 500, 1430, 500]);
    a.poly(0x5a2a5a, [1130, 240, 1162, 290, 1150, 330, 1200, 370, 1130, 370]);
    a.rect(0x3a1c40, 0, 650, W, 150);
  },
  near(a, W, B) {
    // Cột gãy và vòm đá giữ bục
    const col = (x, top, bot, w = 40) => {
      a.rect(0x8a7060, x - w / 2, top, w, bot - top);
      for (let k = 0; k < 3; k++) a.rect(0x6e584c, x - w / 2 + 7 + k * 11, top + 8, 3, bot - top - 12);
      a.rect(0xa88c74, x - w / 2 - 7, top, w + 14, 12);
      a.rect(0xa88c74, x - w / 2 - 7, bot - 14, w + 14, 14);
    };
    for (const x of [715, 1585]) {
      col(x - 88, 482, 640);
      col(x + 88, 482, 640);
    }
    col(1040, 418, 740);
    col(1260, 418, 740);
    col(90, 230, 450);
    col(170, 310, 450);
    col(2150, 280, 450);
    col(2220, 200, 450);
    // Vòm hầm ngầm dưới đấu trường
    a.rect(0x2a1a2c, 960, 640, 380, 104);
    for (let x = 1000; x < 1330; x += 66) a.arch(0x120a18, x, 740, 44, 88);
    a.ground(GROUND, B, { top: 0xb8946c, deep: 0x4a3040, edge: 0xe0c094, edge2: 0x7a5c48, lip: 8 });
    const rnd = seeded(8);
    for (let i = 0; i < 70; i++) {
      const x = rnd() * W;
      const y = 770 + rnd() * 110;
      a.rrect(rnd() < 0.5 ? 0x8a6c58 : 0x6a4e48, x, y, 34 + rnd() * 34, 16, 4, 0.6);
    }
    // Khối đá hàng ghế
    for (const [x0, x1, y] of [[0, 230, 450], [230, 470, 550], [1830, 2070, 550], [2070, 2300, 450]]) {
      for (let x = x0 + 4; x < x1 - 10; x += 56) a.rect(0x7a5c48, x, y + 26, 3, 56, 0.7);
      a.rect(0x7a5c48, x0, y + 54, x1 - x0, 3, 0.7);
    }
  },
  ambient(g, r, s, now) {
    drift(g, r.w, now, { n: 22, vx: 22, vy: 6, y0: 340, y1: 700, size: 5, color: 0xf0c8a0, a: 0.35 });
  },
  gimmick: {
    // Chariot Requiem lững thững đi ngang phía sau; cứ một lúc lại tráo hồn
    init: () => ({ next: 12000, warn: 0, x: 300, dir: 1 }),
    update(r, s, dt) {
      s.x += s.dir * dt * 0.045;
      if (s.x > r.w - 200 || s.x < 200) s.dir *= -1;
      if (!s.warn) {
        s.next -= dt;
        if (s.next <= 0) {
          s.warn = WARN_MS;
          r.scene.banner('SOUL SWAP!', '#c8a0ff');
        }
        return;
      }
      s.warn -= dt;
      if (s.warn > 0) return;
      s.warn = 0;
      s.next = 11000 + Math.random() * 4000;
      r.scene.soulSwap();
    },
    back(g, r, s, now) {
      const x = s.x;
      const y = Math.min(r.h(x - 20), r.h(x + 20));
      // Dáng Chariot Requiem: áo choàng đen, mũ rộng vành, tay cầm Mũi tên
      const b = Math.sin(now / 240) * 3;
      const step = Math.sin(now / 240) * 12;
      const f = s.dir;
      g.lineStyle(11, 0x120a20, 1);
      g.lineBetween(x, y - 70, x + step, y);
      g.lineBetween(x, y - 70, x - step, y);
      poly(g, 0x1c1030, [x - 22, y - 150 + b, x + 22, y - 150 + b, x + 34, y - 46, x + 8, y - 58, x - 12, y - 40, x - 36, y - 50]);
      poly(g, 0x3a2a5a, [x - 20, y - 148 + b, x - 4, y - 148 + b, x - 12, y - 60, x - 30, y - 56]);
      g.fillStyle(0x0c0618, 1);
      g.fillCircle(x + f * 2, y - 166 + b, 17);
      g.fillEllipse(x, y - 176 + b, 68, 12);
      g.fillRoundedRect(x - 17, y - 200 + b, 34, 24, 6);
      g.fillStyle(0xffe08a, 1);
      g.fillCircle(x + f * 9, y - 167 + b, 3);
      g.lineStyle(8, 0x1c1030, 1);
      g.lineBetween(x, y - 138 + b, x + f * 40, y - 116 + b);
      poly(g, 0xffd84a, [x + f * 40, y - 124 + b, x + f * 66, y - 118 + b, x + f * 40, y - 108 + b]);
      if (s.warn) {
        g.lineStyle(4, 0xc8a0ff, 0.8);
        for (let k = 0; k < 3; k++) g.strokeCircle(x, y - 120, ((now / 3 + k * 70) % 210) + 20);
      }
    },
    front(g, r, s, now) {
      if (!s.warn) return;
      const k = 1 - s.warn / WARN_MS;
      g.fillStyle(0x10061e, 0.35 * k);
      g.fillRect(0, -700, r.w, 1800);
      // Hai linh hồn bay ra khỏi xác, vòng về phía nhau
      const [a, b] = r.fighters;
      for (const [p, q, c] of [[a, b, a.color], [b, a, b.color]]) {
        const u = k * k;
        const x = p.x + (q.x - p.x) * u;
        const y = p.torso.position.y + (q.torso.position.y - p.torso.position.y) * u - Math.sin(u * Math.PI) * 130 * (p === a ? 1 : 0.4) - 20;
        for (let j = 0; j < 5; j++) {
          g.fillStyle(j ? c : 0xffffff, j ? 0.22 : 0.9);
          g.fillCircle(x, y, 9 + j * 6 + Math.sin(now / 60) * 2);
        }
        alertMark(g, p.head.position.x, p.head.position.y - 82, now, 0xa86aff);
      }
    },
  },
};
