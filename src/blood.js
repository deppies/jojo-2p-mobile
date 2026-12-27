// Máu tóe khi trúng đạn: giọt máu bay theo đường đạn, rơi xuống, đọng thành vệt trên đất rồi mờ dần. Chỉ để nhìn, không ảnh hưởng trận.
// Dao của DIO đã cắm vào đất, bục, vách (kind 'knife', moves/dio.js stickKnife) cũng nằm chung danh sách này.
// Xác ếch bị Giorno đấm nát (kind 'bit') cũng vậy.
// scene.blood là dữ liệu thuần, đếm tuổi bằng dt: cả trận khựng thì máu đứng yên theo, Mandom tua thì máu bay ngược lại (GameScene.record / restore).

import { begin } from './figures/core.js';
import { px } from './figures/props.js';
import { ITEMS } from './figures/stick/index.js';
import { sfx } from './audio/sfx.js';

const MOST = 160; // nhiều nhất bấy nhiêu giọt cùng lúc
const DARK = 0x7d0912;
const RED = 0xc4121f;
const FLASH = 90; // chỗ trúng bùng lên bấy lâu (ms)
const STAIN = 1500; // vệt trên đất giữ bấy lâu (ms)

// dx, dy: hướng viên đạn (dài 1). damage: đòn càng đau máu càng nhiều
export function bleed(scene, x, y, dx, dy, damage) {
  const list = scene.blood;
  const size = Math.min(1.7, 0.8 + damage / 45);
  list.push({ kind: 'flash', x, y, vx: 0, vy: 0, r: 13 * size, age: 0, life: FLASH, dx, dy });
  const n = Math.round(16 * size);
  for (let i = 0; i < n; i++) {
    // Phần lớn phụt ra phía sau lưng theo đường đạn, vài giọt bắn ngược về phía súng
    const back = i % 4 === 3;
    const a = Math.atan2(dy, dx) + (back ? Math.PI : 0) + (Math.random() - 0.5) * (back ? 1.6 : 1.1);
    const v = (back ? 2 + Math.random() * 3 : 4 + Math.random() * 9) * size;
    list.push({
      kind: 'drop', x: x + dx * 6, y: y + dy * 6, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5 - Math.random() * 2,
      r: (1.2 + Math.random() ** 2 * 3) * size, age: 0, life: 900, dark: i % 3 === 0,
    });
  }
  if (list.length > MOST) list.splice(0, list.length - MOST);
}

// Con vật nhỏ bị đấm nát (ếch của Giorno, moves/giorno.js): máu phụt theo cú đấm và toé lên, xác bẹp cùng da, chân, ruột, mắt văng ra rồi nằm lại trên đất
const PULP = 5200; // xác nằm lại bấy lâu (ms)
const [SKIN, SKIN_D, SKIN_H, BELLY, GUT, GUT_D] = [0x6dba4f, 0x3f8638, 0xc1eb93, 0xe8efb4, 0xe0707a, 0xa83a48];
export function squash(scene, x, y, dx, dy) {
  bleed(scene, x, y, dx, dy, 40);
  bleed(scene, x, y, -dx * 0.25, -1, 25);
  const bit = (what, r, v, wide, up) => {
    // Đấm xuống đất thì mảnh toé ngược lên hai bên
    const a = dy > 0.25 && what !== 'pulp' ? -Math.PI / 2 + dx * 0.35 + (Math.random() - 0.5) * 2.3 : Math.atan2(dy, dx) + (Math.random() - 0.5) * wide;
    const s = v * (0.6 + 0.6 * Math.random());
    scene.blood.push({ kind: 'bit', what, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - up, r, ang: Math.random() * 6.3, spin: (Math.random() - 0.5) * 0.7, seed: Math.random(), rest: 0, plat: -1, age: 0, life: PULP * (0.75 + 0.25 * Math.random()) });
  };
  bit('pulp', 15, 6, 0.3, 3);
  for (const s of [1, 0.85]) bit('leg', 9 * s, 9, 1.8, 4);
  for (const s of [1, 0.8, 0.65]) bit('skin', 6.5 * s, 10, 2.4, 4);
  for (const s of [1, 0.75]) bit('gut', 7 * s, 8, 2, 4);
  bit('eye', 3, 10, 2.4, 6);
}
function stepBit(scene, b, k) {
  if (b.rest) return;
  const t = scene.terrain;
  b.vy += 0.6 * k;
  const from = b.y;
  b.x += b.vx * k;
  b.y += b.vy * k;
  b.ang += b.spin * k;
  if (b.y > 1200) b.age = b.life; // rơi xuống vực
  if (b.vy < 0) return;
  const top = t.topUnder(null, b.x, from - 2, b.vy);
  if (b.y < top - 2 || from > top + 30) return;
  const p = t.platUnder(null, b.x, from - 2, b.vy);
  Object.assign(b, { y: top, rest: b.age || 1, vx: 0, vy: 0, plat: p && Math.abs(p.y - top) < 2 ? t.plats.indexOf(p) : -1 });
}
// Đa giác quanh (x, y): pts là [ngang, dọc] tính theo r, xoay ang
function shape(g, b, color, alpha, pts, ang = b.ang) {
  const [c, s] = [Math.cos(ang) * b.r, Math.sin(ang) * b.r];
  g.fillStyle(color, alpha);
  g.fillPoints(pts.map(([u, v]) => ({ x: b.x + u * c - v * s, y: b.y + u * s + v * c })), true);
}
function drawBit(g, b) {
  const a = Math.min(1, (1 - b.age / b.life) * 5);
  const lie = b.rest > 0;
  const flip = b.seed < 0.5 ? -1 : 1;
  const at = lie ? { ...b, y: b.y - (b.what === 'pulp' ? 0 : 2) } : b;
  const ang = lie ? (flip < 0 ? Math.PI : 0) + (b.seed - 0.5) * 0.3 : b.ang;
  if (b.what === 'pulp' && lie) {
    // Bẹp dí trên vũng máu, chân dạng ra
    const w = Math.min(1, (b.age - b.rest) / 260);
    const { x, y, r } = b;
    g.fillStyle(DARK, 0.9 * a);
    g.fillEllipse(x, y + 1, r * (2.2 + 2.6 * w), r * (0.35 + 0.3 * w), 20);
    g.fillStyle(RED, 0.9 * a);
    g.fillEllipse(x - r * 0.2 * flip, y, r * (1.7 + 1.7 * w), r * (0.25 + 0.17 * w), 18);
    const flat = (color, pts) => {
      g.fillStyle(color, a);
      g.fillPoints(pts.map(([u, v]) => ({ x: x + u * r * flip, y: y - v * r })), true);
    };
    flat(SKIN_D, [[-1, 0.02], [-1.75, 0.16], [-2.15, 0.02], [-1.9, 0.3], [-1.3, 0.36], [-0.7, 0.24]]);
    flat(SKIN_D, [[0.8, 0.02], [1.5, 0.2], [2, 0.08], [1.75, 0.34], [1.1, 0.32], [0.6, 0.2]]);
    flat(SKIN, [[-1.15, 0], [-0.95, 0.34], [-0.5, 0.3], [-0.2, 0.52], [0.3, 0.36], [0.75, 0.46], [1.15, 0.2], [1.2, 0]]);
    flat(BELLY, [[-0.4, 0.04], [-0.1, 0.24], [0.5, 0.22], [0.85, 0.04]]);
    flat(DARK, [[-0.55, 0.12], [-0.3, 0.42], [0.05, 0.3], [0.38, 0.4], [0.5, 0.14], [0, 0.04]]);
    flat(GUT, [[-0.36, 0.12], [-0.2, 0.36], [0.02, 0.2], [0.24, 0.34], [0.36, 0.14], [0, 0.08]]);
    flat(SKIN_H, [[-0.95, 0.24], [-0.85, 0.31], [-0.55, 0.26], [-0.6, 0.2]]);
    g.fillStyle(0xf2c94a, a);
    g.fillCircle(x + r * 0.95 * flip, y - r * 0.38, r * 0.17);
    g.fillStyle(0x1f2430, a);
    g.fillCircle(x + r * 0.98 * flip, y - r * 0.38, r * 0.08);
    return;
  }
  if (b.what === 'pulp') {
    shape(g, at, SKIN_D, a, [[-1, -0.1], [-0.6, -0.6], [0.1, -0.35], [0.7, -0.65], [1.1, 0], [0.6, 0.5], [0, 0.3], [-0.7, 0.6]], ang);
    shape(g, at, SKIN, a, [[-0.8, -0.1], [-0.45, -0.45], [0.1, -0.2], [0.6, -0.45], [0.85, 0], [0.4, 0.3], [-0.5, 0.35]], ang);
    shape(g, at, RED, a, [[-0.35, -0.2], [0.1, -0.1], [0.5, -0.25], [0.45, 0.2], [-0.1, 0.25]], ang);
    shape(g, at, GUT, a, [[-0.1, -0.05], [0.3, -0.1], [0.25, 0.14], [-0.05, 0.14]], ang);
  } else if (b.what === 'leg') {
    shape(g, at, SKIN_D, a, [[-1, -0.25], [-0.2, -0.38], [0.35, 0.05], [0.8, -0.1], [1.25, -0.4], [1.1, 0], [1.35, 0.25], [0.8, 0.2], [0.2, 0.35], [-0.4, 0.05], [-1, 0.2]], ang);
    shape(g, at, SKIN, a, [[-0.85, -0.16], [-0.2, -0.24], [0.3, 0.1], [0.1, 0.18], [-0.35, -0.04], [-0.85, 0.08]], ang);
    shape(g, at, RED, a, [[-1.15, -0.2], [-0.85, -0.26], [-0.8, 0.18], [-1.1, 0.16]], ang);
  } else if (b.what === 'skin') {
    shape(g, at, RED, a, [[-1, -0.1], [-0.3, -0.6], [0.6, -0.5], [1.05, 0.1], [0.2, 0.55], [-0.6, 0.45]], ang);
    shape(g, at, SKIN, a, [[-0.75, -0.15], [-0.2, -0.5], [0.5, -0.35], [0.8, 0.05], [0.1, 0.3], [-0.45, 0.25]], ang);
    shape(g, at, SKIN_H, a, [[-0.3, -0.3], [0.2, -0.35], [0.3, -0.18], [-0.2, -0.12]], ang);
  } else if (b.what === 'gut') {
    shape(g, at, GUT_D, a, [[-1.1, 0], [-0.7, -0.4], [-0.2, -0.05], [0.3, -0.42], [0.8, -0.05], [1.15, -0.2], [0.8, 0.32], [0.25, 0], [-0.25, 0.38], [-0.7, 0]], ang);
    shape(g, at, GUT, a, [[-0.9, -0.04], [-0.68, -0.26], [-0.2, 0.08], [0.3, -0.26], [0.8, 0.08], [0.25, -0.1], [-0.22, 0.24], [-0.68, -0.1]], ang);
  } else {
    g.fillStyle(0xf2c94a, a);
    g.fillCircle(at.x, at.y, b.r);
    g.fillStyle(0x1f2430, a);
    g.fillCircle(at.x + Math.cos(ang), at.y + Math.sin(ang), b.r * 0.5);
  }
}

// Viên đạn p vừa trúng target: chỗ gần thân nhất trên đoạn đạn vừa bay (đạn nhanh, có thể đã vọt qua người)
export function bulletWound(scene, p, target, touchedStand) {
  const T = target.torso.position;
  const v = Math.hypot(p.vx, p.vy) || 1;
  const [dx, dy] = [p.vx / v, p.vy / v];
  const back = Math.max(0, Math.min(v, (p.x - T.x) * dx + (p.y - T.y) * dy));
  // Trúng Stand thì vết thương hiện trên người dùng
  const at = touchedStand ? T : { x: p.x - dx * back, y: p.y - dy * back };
  bleed(scene, at.x, at.y, dx, dy, p.damage);
  sfx(scene, 'bullet_hit', at.x);
}

// Máu toé ngược lên từ chỗ giẫm chông (stages/spikes.js), gọi liên tục nên mỗi lần chỉ vài giọt
export function spurt(scene, x, y, n) {
  const list = scene.blood;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.7;
    const v = 4 + Math.random() * 7;
    list.push({ kind: 'drop', x: x + (Math.random() - 0.5) * 14, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 1.4 + Math.random() ** 2 * 3.4, age: 0, life: 650, dark: Math.random() < 0.35 });
  }
  if (list.length > MOST) list.splice(0, list.length - MOST);
}

export function stepBlood(scene, dt) {
  if (!scene.blood.length) return;
  const k = dt / (1000 / 60);
  for (const b of scene.blood) {
    b.age += dt;
    const q = (b.kind === 'knife' || b.rest) && scene.terrain.plats[b.plat];
    if (q) {
      // Dao cắm, xác ếch nằm trên bục thì đi theo bục; bục biến mất thì cũng mất
      b.x += q.dx;
      b.y += q.dy;
      if (!q.active) b.age = b.life;
    }
    if (b.kind === 'bit') stepBit(scene, b, k);
    if (b.kind !== 'drop') continue;
    b.vy += 0.5 * k;
    b.vx *= 0.985 ** k;
    b.x += b.vx * k;
    b.y += b.vy * k;
    const pit = scene.stage.def.pit;
    if (pit && b.x > pit.x0 && b.x < pit.x1) { // hố chông: giọt máu rơi lọt xuống giữa các cây chông, không đọng trên đầu chông
      if (b.vy > 0 && b.y > pit.tip + 100) b.age = b.life;
      continue;
    }
    const floor = scene.terrain.h(b.x);
    if (b.vy < 0 || b.y < floor || b.y > floor + 40) continue;
    Object.assign(b, { kind: 'stain', y: floor + 1, r: b.r * 1.9, age: 0, life: STAIN * (0.7 + Math.random() * 0.3) });
  }
  scene.blood = scene.blood.filter((b) => b.age < b.life);
}

export function drawBlood(g, scene) {
  for (const b of scene.blood) {
    const t = b.age / b.life;
    if (b.kind === 'flash') {
      // Tia máu nhọn phụt theo đường đạn
      const r = b.r * (1 + t);
      g.fillStyle(RED, 1 - t * 0.6);
      g.fillCircle(b.x, b.y, r * 0.55);
      for (const [turn, far] of [[-0.55, 1.9], [0, 3], [0.5, 2.2], [Math.PI, 1.4]]) {
        const a = Math.atan2(b.dy, b.dx) + turn;
        const [c, s] = [Math.cos(a), Math.sin(a)];
        g.fillTriangle(b.x - s * r * 0.4, b.y + c * r * 0.4, b.x + s * r * 0.4, b.y - c * r * 0.4, b.x + c * r * far, b.y + s * r * far);
      }
    } else if (b.kind === 'bit') {
      drawBit(g, b);
    } else if (b.kind === 'knife') {
      begin(g, b.x, 1, Math.min(1, (1 - t) * 2));
      ITEMS.dio.knife(px({ x: b.x - Math.cos(b.ang) * b.r * 1.6, y: b.y + Math.sin(b.ang) * b.r * 1.6 }, b.ang, b.r / 4)); // mũi lún vào trong một chút
    } else if (b.kind === 'drop') {
      // Giọt đang bay kéo đuôi ngược hướng bay
      const a = Math.min(1, (1 - t) * 3);
      const v = Math.hypot(b.vx, b.vy) || 1;
      const [ux, uy] = [(b.vx / v) * b.r, (b.vy / v) * b.r];
      const far = 1 + Math.min(5, v * 0.45);
      g.fillStyle(b.dark ? DARK : RED, a);
      g.fillTriangle(b.x - uy, b.y + ux, b.x + uy, b.y - ux, b.x - ux * far, b.y - uy * far);
      g.fillCircle(b.x, b.y, b.r);
    } else {
      g.fillStyle(DARK, 0.85 * Math.min(1, (1 - t) * 2));
      g.fillEllipse(b.x, b.y, b.r * 3, b.r * 0.9, 12);
    }
  }
}
