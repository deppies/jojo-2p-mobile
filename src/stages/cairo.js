// CAIRO ROOFTOPS (phần 3 - Stardust Crusaders)
// Trận cuối với DIO trên mái nhà Cairo: ngưng đọng thời gian rồi ném xe lu xuống Jotaro.
import { seeded } from '../art.js';
import { blink, alertMark, feetY } from './common.js';

const RR_W = 210;
const GROUND = [[0, 500], [420, 500], [420, 690], [610, 690], [610, 580], [1000, 580], [1000, 690], [1300, 690], [1300, 580], [1690, 580], [1690, 690], [1880, 690], [1880, 500], [2300, 500]];

function drawRoller(g, x, y, hot) {
  const c = hot ? 0xff7a4a : 0xe8b01e;
  const r = (col, x0, y0, w, h, rad = 4) => {
    g.fillStyle(col, 1);
    g.fillRoundedRect(x + x0, y + y0, w, h, rad);
  };
  r(0x2a2030, 4, -128, 6, 40, 1);
  r(0x2a2030, 60, -128, 6, 40, 1);
  r(c, -4, -134, 78, 9, 3);
  r(0x3a2a14, -70, -62, 150, 22);
  r(c, -40, -92, 112, 46, 6);
  r(0xffd860, -40, -92, 112, 9, 4);
  r(c, -96, -70, 70, 16, 5);
  r(0x2a2030, 10, -80, 46, 20, 3);
  for (const [wx, wr] of [[-70, 36], [58, 34]]) {
    g.fillStyle(0x2c2834, 1);
    g.fillCircle(x + wx, y - wr, wr);
    g.fillStyle(0x8a8698, 1);
    g.fillCircle(x + wx, y - wr, wr * 0.72);
    g.fillStyle(0x4a4658, 1);
    g.fillCircle(x + wx, y - wr, wr * 0.3);
  }
}

export const cairo = {
  id: 'cairo',
  name: 'CAIRO ROOFTOPS',
  part: 'PART 3',
  tip: 'DIO stops time and drops a ROAD ROLLER on somebody. Move!',
  w: 2300,
  spawns: [800, 1500],
  ground: GROUND,
  platColor: 0xb08a52,
  plats: [
    { x: 515, y: 560, w: 130, color: 0xb0443a },
    { x: 1150, y: 575, w: 250, color: 0x8a6a3e },
    { x: 1785, y: 560, w: 130, color: 0xb0443a },
    { x: 800, y: 410, w: 220 },
    { x: 1500, y: 410, w: 220 },
    { x: 1150, y: 345, w: 190 },
    { x: -500, y: 0, w: RR_W - 20, id: 'roller', active: false, draw() {} },
  ],
  far(a, W, H) {
    const rnd = seeded(3);
    a.vgrad([[0, 0x060a24], [0.5, 0x1a2358], [0.85, 0x4a3f7c], [1, 0x6a4f80]], 0, 0, W, H);
    a.stars(rnd, 170, W, 520);
    a.glow(0xfff3c0, 1280, 170, 210, 0.45);
    a.circ(0xfff6d6, 1280, 170, 62);
    a.circ(0xe9dcae, 1262, 158, 12, 0.6);
    a.circ(0xe9dcae, 1300, 190, 8, 0.6);
    // Kim tự tháp mờ xa
    a.poly(0x2e2f66, [90, 640, 290, 430, 500, 640]);
    a.poly(0x3a3a74, [290, 430, 500, 640, 350, 640]);
    a.poly(0x2e2f66, [430, 640, 560, 510, 700, 640]);
    // Thành phố: vòm, tháp giáo đường, nhà có cửa sổ sáng
    const tower = (x, y, w, c) => {
      a.rect(c, x - w / 2, y, w, H - y);
      a.rect(c, x - w * 0.8, y + 50, w * 1.6, 10);
      a.rect(c, x - w * 0.8, y + 130, w * 1.6, 10);
      a.poly(c, [x - w / 2, y, x, y - w * 1.8, x + w / 2, y]);
      a.line(c, 3, [x, y - w * 1.6, x, y - w * 2.5]);
    };
    for (const [layer, c, win] of [[0, 0x232556, 0.35], [1, 0x171a44, 0.7]]) {
      for (let x = layer * 40; x < W; x += 92 + rnd() * 40) {
        const w = 80 + rnd() * 60;
        const y = 520 + layer * 70 + rnd() * 60;
        a.rect(c, x, y, w, H - y);
        if (rnd() < 0.3) a.ell(c, x + w / 2, y, w * 0.4, w * 0.42);
        for (let k = 0; k < 7; k++) if (rnd() < 0.6) a.rect(0xffca6a, x + 10 + rnd() * (w - 26), y + 18 + rnd() * 150, 7, 11, win);
      }
      tower(layer ? 620 : 980, 330 + layer * 60, 30, c);
      tower(layer ? 1520 : 180, 360 + layer * 30, 28, c);
    }
  },
  near(a, W, B) {
    // Tháp đồng hồ sau lưng
    a.rect(0x3c3462, 1070, 90, 160, 620);
    a.rect(0x4a4074, 1180, 90, 50, 620);
    a.poly(0x2c264e, [1050, 92, 1150, -60, 1250, 92]);
    a.circ(0x2a2140, 1150, 185, 62);
    a.circ(0xf0deb0, 1150, 185, 54);
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6;
      a.line(0x2a2140, 4, [1150 + Math.cos(t) * 43, 185 + Math.sin(t) * 43, 1150 + Math.cos(t) * 50, 185 + Math.sin(t) * 50]);
    }
    a.line(0x2a2140, 6, [1150, 185, 1150, 150]);
    a.line(0x2a2140, 5, [1150, 185, 1176, 200]);
    for (const x of [1110, 1190]) a.arch(0x1e1836, x, 470, 34, 90);
    // Cột chống sân thượng
    for (const x of [800, 1500]) for (const d of [-95, 95]) a.rect(0x6a5030, x + d - 5, 420, 10, 162);
    a.ground(GROUND, B, { top: 0xa88450, deep: 0x4a3444, edge: 0xe0bd80, edge2: 0x705236, lip: 8 });
    for (const [x0, x1, y] of [[0, 420, 500], [610, 1000, 580], [1300, 1690, 580], [1880, 2300, 500]]) {
      for (let x = x0 + 46, n = 0; x < x1 - 30; x += 82, n++) {
        a.arch(0x3a2a3a, x, y + 130, 36, 74);
        a.arch(0xffc46a, x, y + 127, 26, 64, n % 3 ? 0.85 : 0.18);
      }
      for (let x = x0 + 4; x < x1 - 12; x += 28) a.rect(0xd0aa6c, x, y + 14, 14, 10, 0.7);
      a.rect(0x8a683e, x0, y + 152, x1 - x0, 7);
    }
    // Phố
    for (const [x0, x1] of [[420, 610], [1000, 1300], [1690, 1880]]) {
      a.rect(0x3c3444, x0, 690, x1 - x0, 220);
      a.rect(0x6a6274, x0, 690, x1 - x0, 7);
      for (let x = x0 + 20; x < x1 - 30; x += 64) a.rect(0xd8cfa8, x, 730, 36, 6, 0.6);
    }
    for (const [x, y] of [[90, 500], [2180, 500], [930, 580], [1380, 580]]) {
      a.rect(0x7a4a3a, x - 16, y - 34, 32, 34);
      a.ell(0x9a6248, x, y - 34, 16, 5);
    }
  },
  gimmick: {
    // st: 0 chờ, 1 treo trên đầu, 2 đang rơi, 3 nằm đó làm bục
    init: () => ({ next: 7000, st: 0, t: 0, x: 0, y: 0, vy: 0 }),
    update(r, s, dt) {
      const p = r.terrain.plats.find((q) => q.id === 'roller');
      const k = dt / 16.7;
      const crush = (damage, text) => (f) => {
        const d = Math.sign(f.x - s.x) || 1;
        r.scene.hazard(f, { damage, vx: d * 14, vy: -10, blockable: true, dir: d, text, color: '#ffe14a', big: true });
      };
      if (s.st === 0) {
        s.next -= dt;
        if (s.next <= 0) {
          // Thời gian ngưng đọng 1 giây: xe lu hiện ra trên đầu một người
          const f = r.fighters[Math.random() < 0.5 ? 0 : 1];
          s.x = Math.max(130, Math.min(r.w - 130, f.x));
          s.y = r.h(s.x) - 560;
          s.st = 1;
          s.t = 820;
          r.scene.timeStop(1000, 'ZA WARUDO!');
        }
      } else if (s.st === 1) {
        s.t -= dt;
        if (s.t <= 0) {
          s.st = 2;
          s.vy = 12;
          r.scene.banner('ROAD ROLLER DA!', '#ffe14a');
        }
      } else if (s.st === 2) {
        s.vy += 1.1 * k;
        s.y += s.vy * k;
        const floor = Math.min(r.h(s.x - RR_W * 0.4), r.h(s.x), r.h(s.x + RR_W * 0.4));
        r.fighters.filter((f) => Math.abs(f.x - s.x) < RR_W / 2 + 6 && f.head.position.y < s.y + 30 && feetY(f) > s.y - 60).forEach(crush(20, 'CRUSHED!'));
        if (s.y >= floor - 4) {
          s.y = floor;
          s.st = 3;
          s.t = 5000;
          r.scene.cameras.main.shake(350, 0.016);
          r.scene.impact(s.x, 46, floor);
          // Sóng xung kích lúc xe chạm đất
          r.fighters.filter((f) => Math.abs(f.x - s.x) < RR_W / 2 + 20 && feetY(f) > floor - 100).forEach(crush(14, 'CRUSHED!'));
        }
      } else {
        // Nằm đó 5 giây rồi nổ
        s.t -= dt;
        if (s.t <= 0) {
          s.st = 0;
          s.next = 9000 + Math.random() * 4000;
          r.scene.burst(s.x, s.y - 50, 90, 0xff8a3a);
          r.fighters.filter((f) => Math.abs(f.x - s.x) < 170 && Math.abs(f.torso.position.y - s.y + 60) < 170).forEach(crush(9, 'BOOM!'));
        }
      }
      p.active = s.st === 3;
      p.want = s.st === 3 ? { x: s.x, y: s.y - 92 } : { x: -500, y: 0 };
    },
    back(g, r, s, now) {
      if (s.st === 1) {
        const y = r.h(s.x);
        g.fillStyle(0xff3a2a, 0.45 * blink(now, 80));
        g.fillEllipse(s.x, y, RR_W + 20, 24);
        alertMark(g, s.x, y - 190, now);
      }
      const dying = s.st === 3 && s.t < 1200;
      if (s.st >= 1) drawRoller(g, s.x + (dying ? Math.sin(now / 20) * 3 : 0), s.y, dying && blink(now) === 1);
    },
    advise(r, s, f) {
      if (s.st === 0 || (s.st === 3 && s.t > 1600)) return null;
      const d = f.x - s.x;
      if (Math.abs(d) > 180) return null;
      return { move: Math.sign(d) || 1, jump: s.st === 3 };
    },
  },
};
