// NIGHTMARE CARNIVAL (phần 3 - Death Thirteen)
// Giấc mơ công viên giải trí của Mannish Boy: vòng đu quay, tách trà, bong bóng; Death Thirteen vung lưỡi hái.
import { seeded } from '../art.js';
import { poly, drift, blink, alertMark, feetY } from './common.js';

const WHEEL = { x: 1100, y: 330, r: 245 };
const GROUND = [[0, 640], [470, 640], [600, 560], [760, 560], [890, 640], [1310, 640], [1440, 560], [1600, 560], [1730, 640], [2200, 640]];
const PASTEL = [0xff6a9a, 0xffd04a, 0x5ad0c8, 0x9a7aff, 0xff8a4a, 0x6ad06a];

function gondola(i) {
  return {
    x: WHEEL.x, y: WHEEL.y, w: 124, i,
    move: (t) => {
      const a = t * 0.2 + (i * Math.PI) / 3;
      return [Math.cos(a) * WHEEL.r, Math.sin(a) * WHEEL.r];
    },
    draw(g, p) {
      const c = PASTEL[i];
      g.lineStyle(4, 0x4a3a6a, 1);
      g.lineBetween(p.x - 40, p.y, p.x, p.y - 34);
      g.lineBetween(p.x + 40, p.y, p.x, p.y - 34);
      g.fillStyle(c, 1);
      g.fillRoundedRect(p.x - p.w / 2, p.y, p.w, 12, 5);
      poly(g, c, [p.x - 50, p.y + 8, p.x + 50, p.y + 8, p.x + 34, p.y + 34, p.x - 34, p.y + 34]);
      g.fillStyle(0xffffff, 0.45);
      g.fillRect(p.x - p.w / 2 + 6, p.y + 1, p.w - 12, 3);
    },
  };
}

function teacup(g, p) {
  g.fillStyle(0xfff0f6, 1);
  g.fillRoundedRect(p.x - p.w / 2, p.y, p.w, 10, 5);
  poly(g, 0xf6c8dc, [p.x - p.w * 0.42, p.y + 8, p.x + p.w * 0.42, p.y + 8, p.x + p.w * 0.26, p.y + 52, p.x - p.w * 0.26, p.y + 52]);
  g.fillStyle(0xff6a9a, 1);
  for (let k = -2; k <= 2; k++) g.fillCircle(p.x + k * 22, p.y + 26, 6);
  g.lineStyle(7, 0xf6c8dc, 1);
  g.strokeCircle(p.x + p.w * 0.46, p.y + 26, 13);
  g.fillStyle(0xd8a0c0, 1);
  g.fillEllipse(p.x, p.y + 56, p.w * 0.8, 10);
}

// Death Thirteen: áo choàng tím đen, mặt nạ hề cười, lưỡi hái lớn. swing: 0 giơ lên, 1 chém xong
function reaper(g, x, y, face, swing, alpha, now) {
  const bob = Math.sin(now / 260) * 6;
  y += bob;
  poly(g, 0x1c1230, [x - 46, y + 10, x + 46, y + 10, x + 62, y + 130, x + 34, y + 112, x + 14, y + 150, x - 14, y + 114, x - 38, y + 146, x - 60, y + 120], alpha);
  poly(g, 0x3a2460, [x - 30, y + 10, x + 10, y + 10, x + 4, y + 110, x - 34, y + 120], alpha);
  g.fillStyle(0x2a1a48, alpha);
  g.fillCircle(x, y - 22, 40);
  g.fillStyle(0xf6eede, alpha);
  g.fillEllipse(x + face * 5, y - 18, 50, 60);
  g.fillStyle(0x14081f, alpha);
  g.fillEllipse(x + face * 5 - 12, y - 26, 10, 15);
  g.fillEllipse(x + face * 5 + 12, y - 26, 10, 15);
  poly(g, 0xd02a4a, [x + face * 5 - 19, y - 8, x + face * 5, y, x + face * 5 + 19, y - 8, x + face * 5, y + 9], alpha);
  g.fillStyle(0xff5a8a, alpha);
  g.fillCircle(x + face * 5 - 16, y - 13, 4);
  g.fillCircle(x + face * 5 + 16, y - 13, 4);
  // Lưỡi hái
  const a = -1.9 + swing * 2.6;
  const hx = x + face * 30;
  const hy = y + 34;
  const tx = hx + face * Math.cos(a) * 150;
  const ty = hy + Math.sin(a) * 150;
  g.lineStyle(9, 0x6a4a30, alpha);
  g.lineBetween(hx - face * Math.cos(a) * 60, hy - Math.sin(a) * 60, tx, ty);
  const nx = -Math.sin(a) * face;
  const ny = Math.cos(a);
  poly(g, 0xdfe6f4, [tx, ty, tx + nx * 60 + face * Math.cos(a) * 14, ty + ny * 60 + Math.sin(a) * 14, tx + nx * 130 - face * Math.cos(a) * 26, ty + ny * 130 - Math.sin(a) * 26, tx + nx * 50 - face * Math.cos(a) * 16, ty + ny * 50 - Math.sin(a) * 16], alpha);
}

export const nightmare = {
  id: 'nightmare',
  name: 'NIGHTMARE CARNIVAL',
  part: 'PART 3',
  tip: 'Lali-ho! Death Thirteen swings his scythe through the marked zone.',
  w: 2200,
  spawns: [800, 1400],
  ground: GROUND,
  platColor: 0x9a7aff,
  plats: [
    ...[0, 1, 2, 3, 4, 5].map(gondola),
    { x: 300, y: 480, w: 170, move: (t) => [Math.sin(t * 0.6) * 90, Math.sin(t * 1.1) * 14], draw: teacup },
    { x: 1900, y: 480, w: 170, move: (t) => [Math.sin(t * 0.6 + 2) * 90, Math.sin(t * 1.1 + 1) * 14], draw: teacup },
  ],
  far(a, W, H) {
    const rnd = seeded(13);
    a.vgrad([[0, 0x2a1a5e], [0.4, 0x7a3a9a], [0.7, 0xe070a8], [1, 0xffc0b0]], 0, 0, W, H);
    a.stars(rnd, 90, W, 400, 0xfff0ff);
    a.glow(0xfff6c8, 330, 190, 190, 0.5);
    a.circ(0xfff0b8, 330, 190, 80);
    a.circ(0x7a3a8a, 365, 172, 68);
    for (const [x, y, w] of [[700, 180, 360], [1250, 260, 420], [1560, 120, 280], [120, 400, 320]]) a.cloud(x, y, w, 0xf6b8dc, 0xffe6f0, 0.75);
    // Đường ray tàu lượn
    for (let x = 0; x < W; x += 46) {
      const y = 480 + Math.sin(x / 150) * 90;
      a.line(0x8a4a9a, 4, [x, y, x, 700], 0.7);
      a.line(0x8a4a9a, 3, [x, 560 + Math.sin(x / 150) * 40, x + 46, 620], 0.45);
    }
    const track = [];
    for (let x = 0; x <= W; x += 12) track.push(x, 480 + Math.sin(x / 150) * 90);
    a.line(0x5a2a7a, 11, track);
    a.line(0xffd04a, 4, track);
    // Lâu đài kẹo và đồi
    for (const [x, h, c] of [[860, 260, 0xc85a9a], [930, 330, 0xd86aa8], [1000, 250, 0xc85a9a]]) {
      a.rect(c, x - 30, 690 - h, 60, h);
      a.poly(0x6a3aa0, [x - 40, 690 - h, x, 600 - h, x + 40, 690 - h]);
      a.arch(0xffe08a, x, 690 - h + 80, 20, 36);
    }
    for (const [x, r, c] of [[200, 260, 0x6a3a9a], [620, 220, 0x7a44a8], [1180, 290, 0x6a3a9a], [1580, 230, 0x7a44a8]]) a.ell(c, x, 800, r, 150);
  },
  near(a, W, B) {
    const { x, y, r } = WHEEL;
    // Vòng đu quay (khung tĩnh, buồng quay vẽ riêng)
    for (const d of [-1, 1]) a.line(0x5a3a8a, 16, [x, y, x + d * 150, 640]);
    a.arc(0x7a5ab8, 12, x, y, r, 0, Math.PI * 2, 0.9);
    a.arc(0xffd04a, 4, x, y, r - 14, 0, Math.PI * 2, 0.9);
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6;
      a.line(0x7a5ab8, 4, [x, y, x + Math.cos(t) * r, y + Math.sin(t) * r], 0.6);
      a.circ(0xfff0a0, x + Math.cos(t) * r, y + Math.sin(t) * r, 6);
    }
    a.circ(0xff6a9a, x, y, 26);
    a.circ(0xffe08a, x, y, 13);
    // Rạp xiếc hai bên
    for (const cx of [150, 2050]) {
      for (let i = 0; i < 6; i++) a.poly(i % 2 ? 0xfff0f0 : 0xd83a6a, [cx, 330, cx - 130 + i * 43.3, 450, cx - 130 + (i + 1) * 43.3, 450]);
      for (let i = 0; i < 8; i++) a.rect(i % 2 ? 0xf0d8dc : 0xb02a5a, cx - 120 + i * 30, 450, 30, 192);
      a.arch(0x2a1440, cx, 642, 66, 130);
      a.line(0x4a2a5a, 4, [cx, 332, cx, 290]);
      a.poly(0xffd04a, [cx, 290, cx + 34, 302, cx, 314]);
    }
    a.ground(GROUND, B, { top: 0x7a4ab0, deep: 0x32205e, edge: 0xffb0d8, edge2: 0xd85a9a, lip: 9 });
    const rnd = seeded(4);
    for (let i = 0; i < 90; i++) a.circ(PASTEL[i % 6], rnd() * W, 690 + rnd() * 190, 5 + rnd() * 9, 0.55);
  },
  ambient(g, r, s, now) {
    // Bong bóng bay lên
    for (let i = 0; i < 12; i++) {
      const x = ((i * 0.618) % 1) * r.w + Math.sin(now / 900 + i) * 24;
      const y = 700 - ((now / 22 + i * 173) % 1000);
      g.lineStyle(1, 0xffffff, 0.5);
      g.lineBetween(x, y + 18, x + Math.sin(now / 300 + i) * 5, y + 52);
      g.fillStyle(PASTEL[i % 6], 0.75);
      g.fillEllipse(x, y, 30, 37);
      g.fillStyle(0xffffff, 0.5);
      g.fillEllipse(x - 6, y - 8, 7, 11);
    }
    drift(g, r.w, now, { n: 20, vx: 12, vy: 26, y0: 40, y1: 640, size: 6, color: 0xffe08a, color2: 0xff9ad0, a: 0.6, sway: 20 });
  },
  gimmick: {
    // st: 0 chờ, 1 báo trước, 2 chém. kind 'v': chém dọc một cột; 'h': quét ngang sát đất một nửa sân
    init: () => ({ next: 6500, st: 0, t: 0, x: 0, kind: 'v', dir: 1 }),
    update(r, s, dt) {
      if (s.st === 0) {
        s.next -= dt;
        if (s.next > 0) return;
        const f = r.fighters[Math.random() < 0.5 ? 0 : 1];
        s.kind = s.kind === 'v' ? 'h' : 'v';
        s.x = Math.max(200, Math.min(r.w - 200, f.x));
        s.dir = s.x < r.w / 2 ? 1 : -1;
        s.st = 1;
        s.t = s.kind === 'v' ? 1250 : 1600;
        r.scene.banner('LALI-HO!', '#ff8ad0');
        return;
      }
      s.t -= dt;
      if (s.st === 1) {
        if (s.t <= 0) {
          s.st = 2;
          s.t = 320;
          r.scene.cameras.main.shake(160, 0.008);
        }
        return;
      }
      const z = zone(s);
      for (const f of r.fighters) {
        if (f.x < z.x0 || f.x > z.x1 || (s.kind === 'h' && feetY(f) < 560)) continue;
        const d = s.kind === 'h' ? s.dir : Math.sign(f.x - s.x) || 1;
        r.scene.hazard(f, { damage: 14, vx: d * 12, vy: -10, blockable: true, dir: d, text: 'SLASHED!', color: '#ff8ad0', big: true });
      }
      if (s.t <= 0) {
        s.st = 0;
        s.next = 6000 + Math.random() * 3500;
      }
    },
    back(g, r, s, now) {
      if (!s.st) return;
      const z = zone(s);
      const top = s.kind === 'h' ? 560 : -250;
      if (s.st === 1) {
        g.fillStyle(0xff2a6a, 0.2 * blink(now) + 0.06);
        g.fillRect(z.x0, top, z.x1 - z.x0, 660 - top);
        alertMark(g, s.x, s.kind === 'h' ? 520 : 440, now, 0xff2a6a);
      }
      const k = s.st === 1 ? 0 : 1 - s.t / 320;
      const a = s.st === 1 ? Math.min(1, (1600 - s.t) / 300) : Math.max(0.3, s.t / 320);
      if (s.kind === 'h') reaper(g, s.x - s.dir * 330 + s.dir * k * 620, 440, s.dir, 0.55 + k * 0.4, a, now);
      else reaper(g, s.x - 110 * s.dir, 250 + k * 190, s.dir, k, a, now);
    },
    front(g, r, s) {
      if (s.st !== 2) return;
      const z = zone(s);
      const k = s.t / 320;
      if (s.kind === 'h') poly(g, 0xfff0ff, [z.x0, 600, (z.x0 + z.x1) / 2, 575, z.x1, 606, (z.x0 + z.x1) / 2, 632], 0.85 * k);
      else poly(g, 0xfff0ff, [s.x - 70, -200, s.x + 40, 200, s.x + 80, 640, s.x - 10, 640, s.x - 20, 200], 0.85 * k);
    },
    advise(r, s, f) {
      if (!s.st) return null;
      const z = zone(s);
      if (f.x < z.x0 - 30 || f.x > z.x1 + 30) return null;
      if (s.kind === 'h') return s.t < 500 || s.st === 2 ? { jump: true } : null;
      return { move: Math.sign(f.x - s.x) || 1 };
    },
  },
};

function zone(s) {
  const w = s.kind === 'v' ? 115 : 380;
  return { x0: s.x - w, x1: s.x + w };
}
