// Máu tóe khi trúng đạn: giọt máu bay theo đường đạn, rơi xuống, đọng thành vệt trên đất rồi mờ dần. Chỉ để nhìn, không ảnh hưởng trận.
// Dao của DIO đã cắm vào đất, bục, vách (kind 'knife', moves/dio.js stickKnife) cũng nằm chung danh sách này.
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

export function stepBlood(scene, dt) {
  if (!scene.blood.length) return;
  const k = dt / (1000 / 60);
  for (const b of scene.blood) {
    b.age += dt;
    const q = b.kind === 'knife' && scene.terrain.plats[b.plat];
    if (q) {
      // Dao cắm trên bục thì đi theo bục; bục biến mất thì dao cũng mất
      b.x += q.dx;
      b.y += q.dy;
      if (!q.active) b.age = b.life;
    }
    if (b.kind !== 'drop') continue;
    b.vy += 0.5 * k;
    b.vx *= 0.985 ** k;
    b.x += b.vx * k;
    b.y += b.vy * k;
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
