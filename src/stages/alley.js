// GHOST GIRL'S ALLEY (phần 4 - Diamond is Unbreakable)
// Ngõ của Reimi ở Morioh: đi ra thì không được ngoái lại sau lưng, ai ngoái lại bị những bàn tay kéo đi (như Kira).
import { seeded } from '../art.js';
import { poly, drift, blink } from './common.js';

const GROUND = [[0, 640], [640, 640], [760, 590], [1240, 590], [1360, 640], [2000, 640]];
const WARN_MS = 1900;
const ACTIVE_MS = 2800;
const BAD_MS = 320; // quay mặt sai hướng bấy lâu thì bị kéo

export const alley = {
  id: 'alley',
  name: "GHOST GIRL'S ALLEY",
  part: 'PART 4',
  tip: "DON'T LOOK BACK! Face the way the arrows point, or the hands will drag you off.",
  w: 2000,
  spawns: [700, 1300],
  ground: GROUND,
  platColor: 0x8a8078,
  plats: [
    { x: 400, y: 480, w: 280 },
    { x: 1600, y: 480, w: 280 },
    { x: 1000, y: 425, w: 320, color: 0x7a4a5a },
    { x: 690, y: 310, w: 170, color: 0x5a6a7a },
    { x: 1310, y: 310, w: 170, color: 0x5a6a7a },
  ],
  far(a, W, H) {
    const rnd = seeded(17);
    a.vgrad([[0, 0x1c2a52], [0.4, 0x4a4a8a], [0.7, 0xc07aa0], [1, 0xf6c0a0]], 0, 0, W, H);
    a.stars(rnd, 40, W, 240);
    for (const [x, y, w] of [[300, 220, 420], [960, 160, 340], [1420, 300, 440]]) a.cloud(x, y, w, 0x8a6aa8, 0xf0a8b8, 0.7);
    // Nhà cửa Morioh lô nhô
    for (const [c, base, hh] of [[0x5a4a80, 560, 60], [0x3c3462, 620, 40]]) {
      for (let x = -20; x < W; x += 120 + rnd() * 60) {
        const w = 110 + rnd() * 60;
        const y = base - rnd() * hh;
        a.rect(c, x, y, w, H - y);
        a.poly(c, [x - 12, y, x + w / 2, y - 46 - rnd() * 20, x + w + 12, y]);
        for (let k = 0; k < 3; k++) if (rnd() < 0.6) a.rect(0xffe0a0, x + 16 + k * 34, y + 26, 18, 22, 0.75);
      }
    }
    // Cột điện và dây
    for (const x of [140, 620, 1100, 1580]) {
      a.rect(0x2a2448, x - 5, 330, 10, 470);
      a.rect(0x2a2448, x - 44, 356, 88, 7);
      a.rect(0x2a2448, x - 34, 384, 68, 6);
    }
    for (const y of [358, 386]) {
      for (let i = -1; i < 4; i++) {
        const x0 = 140 + i * 480;
        a.c.beginPath();
        a.c.moveTo(x0, y);
        a.c.quadraticCurveTo(x0 + 240, y + 62, x0 + 480, y);
        a.c.strokeStyle = '#2a2448';
        a.c.lineWidth = 2;
        a.c.stroke();
      }
    }
  },
  near(a, W, B) {
    // Nhà hai bên ngõ
    const house = (x, w, y, wall, roof) => {
      a.rect(wall, x, y, w, 650 - y);
      a.poly(roof, [x - 24, y + 4, x + 40, y - 80, x + w - 40, y - 80, x + w + 24, y + 4]);
      for (let k = 0; k < Math.floor(w / 110); k++) {
        a.rect(0x3a3050, x + 26 + k * 110, y + 34, 62, 62);
        a.rect(k % 2 ? 0x6a6a90 : 0xffd890, x + 31 + k * 110, y + 39, 52, 52, 0.85);
        a.rect(0x3a3050, x + 55 + k * 110, y + 39, 4, 52);
      }
    };
    house(40, 330, 300, 0x9a8a94, 0x5a4058);
    house(1630, 330, 300, 0x8a8a9c, 0x46405e);
    house(840, 320, 330, 0xa08a80, 0x7a4a5a);
    // Tường gạch men theo ngõ (bục đứng được ở mép tường)
    for (const x of [260, 1460]) {
      a.rect(0x8a8078, x, 480, 280, 162);
      for (let r = 0; r < 6; r++) for (let k = 0; k < 8; k++) a.rect(0x6a625e, x + k * 36 + (r % 2) * 18, 496 + r * 26, 2, 24, 0.7);
      for (let r = 0; r < 7; r++) a.rect(0x6a625e, x, 494 + r * 26, 280, 2, 0.7);
    }
    // Thùng thư đỏ: mốc rẽ vào ngõ ma
    a.rrect(0xc82a2a, 598, 560, 44, 82, [20, 20, 2, 2]);
    a.rect(0x7a1414, 606, 586, 28, 6);
    a.rect(0xfff0f0, 608, 602, 24, 16);
    // Đèn đường
    for (const x of [1400, 700]) {
      a.rect(0x3a3450, x - 4, 330, 8, 300);
      a.line(0x3a3450, 6, [x, 334, x + (x < 1000 ? 38 : -38), 326]);
      a.glow(0xfff0b8, x + (x < 1000 ? 38 : -38), 334, 110, 0.5);
    }
    a.ground(GROUND, B, { top: 0x6e6a80, deep: 0x2c2a44, edge: 0xb0a8b8, edge2: 0x4a465e });
    for (let x = 30; x < W; x += 120) a.line(0x4a465e, 3, [x, 690, x - 40, 890], 0.6);
    for (let x = 60; x < W; x += 170) a.rect(0xd8d4c8, x, 740, 90, 8, 0.35);
  },
  ambient(g, r, s, now) {
    drift(g, r.w, now, { n: 16, vx: 16, vy: -9, y0: 300, y1: 640, size: 16, flat: 0.5, color: 0xd8c8f0, a: 0.16 });
  },
  gimmick: {
    // st: 0 yên, 1 báo trước, 2 cấm ngoái lại. dir: hướng lối ra. bad: mỗi người đã ngoái sai bao lâu
    init: () => ({ next: 8000, st: 0, t: 0, dir: 1, bad: [0, 0], took: [false, false] }),
    update(r, s, dt) {
      if (s.st === 0) {
        s.next -= dt;
        if (s.next <= 0) {
          s.st = 1;
          s.t = WARN_MS;
          s.dir = Math.random() < 0.5 ? 1 : -1;
          r.scene.banner(s.dir > 0 ? "DON'T LOOK BACK!  ▶▶" : "◀◀  DON'T LOOK BACK!", '#d8c0ff');
        }
        return;
      }
      s.t -= dt;
      if (s.st === 1) {
        if (s.t <= 0) Object.assign(s, { st: 2, t: ACTIVE_MS, bad: [0, 0], took: [false, false] });
        return;
      }
      r.fighters.forEach((f, i) => {
        if (s.took[i] || f.isStunned(r.scene.now) || f.isFrozen(r.scene.now)) return;
        s.bad[i] = f.face === -s.dir ? s.bad[i] + dt : Math.max(0, s.bad[i] - dt * 2);
        if (s.bad[i] < BAD_MS) return;
        // Ngoái lại: bị bàn tay tóm, lôi ngược về cuối ngõ
        if (r.scene.hazard(f, { damage: 13, vx: -s.dir * 17, vy: -6, text: 'YOU LOOKED BACK!', color: '#d8c0ff', big: true, stun: 900 })) s.took[i] = true;
      });
      if (s.t <= 0) {
        s.st = 0;
        s.next = 9000 + Math.random() * 4000;
      }
    },
    front(g, r, s, now) {
      if (!s.st) return;
      const k = s.st === 1 ? 1 - s.t / WARN_MS : Math.min(1, s.t / 300);
      g.fillStyle(0x1a0c34, 0.28 * k);
      g.fillRect(0, -700, r.w, 1700);
      // Mũi tên chỉ hướng phải nhìn
      for (let x = 120; x < r.w; x += 260) {
        const px = x + ((now / 5) % 60) * s.dir;
        const y = r.h(Math.max(1, Math.min(r.w - 1, px))) + 34;
        poly(g, 0xd8c0ff, [px, y - 16, px + s.dir * 34, y, px, y + 16, px + s.dir * 10, y], 0.6 * blink(now, 160));
      }
      // Những bàn tay vươn ra từ sau lưng mỗi người
      for (const [i, f] of r.fighters.entries()) {
        const near = s.st === 2 ? Math.min(1, s.bad[i] / BAD_MS) : 0;
        const bx = f.x - s.dir * (190 - near * 120);
        for (let j = 0; j < 7; j++) {
          const y = f.torso.position.y - 90 + j * 30;
          const len = (60 + (j % 3) * 26) * k * (0.6 + 0.4 * Math.sin(now / 170 + j * 1.7)) + near * 70;
          hand(g, bx - s.dir * 60, y, s.dir, len + 40, 0.75 * k, Math.sin(now / 200 + j) * 8);
        }
      }
    },
    advise(r, s, f) {
      if (!s.st || (s.st === 1 && s.t > 500)) return null;
      return { move: s.dir, hold: true }; // cứ đi về phía lối ra, không quay mặt đánh
    },
  },
};

// Cánh tay ma xám tái, bàn tay xòe ngón
function hand(g, x, y, dir, len, a, bend) {
  const hx = x + dir * len;
  g.lineStyle(13, 0x9a8ab8, a);
  g.lineBetween(x, y + bend, hx, y);
  g.fillStyle(0xc8bce0, a);
  g.fillCircle(hx, y, 10);
  g.lineStyle(5, 0xc8bce0, a);
  for (let i = -2; i <= 2; i++) g.lineBetween(hx, y, hx + dir * (17 - Math.abs(i) * 2), y + i * 7);
}
