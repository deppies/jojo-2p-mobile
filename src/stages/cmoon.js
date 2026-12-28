// Cơ chế của CAPE CANAVERAL: Pucci đi lại trên sân. Lúc C-MOON hiện ra bên cạnh, ai cũng rơi ra xa Pucci, đụng mặt bên đồ vật hay mép map thì đứng ngang trên đó;
// C-MOON biến mất thì mọi người rơi lại xuống đất. Không gây sát thương, đánh vào Pucci không có tác dụng gì. Luật rơi: src/gravity.js.
// Có người chơi Pucci thì Pucci của map không ra.
// Dưới đây còn phần đổi toạ độ cho map hình hộp (def.box): cảnh vẽ quanh tâm hộp, đồ vật khai bằng rect. Map không xoay nữa nên mặt làm sàn luôn là 0.
import { drawStickNodes } from '../sticknodes.js';
import { PIT } from '../terrain.js';
import { sfx, tape } from '../audio/sfx.js';
import { BANK } from '../audio/bank.js';
import { bodyShape, flames } from '../aura.js';

const FLOOR = 640;

// Số cân bằng của map, chỉnh trên design/chinh-so.html (nút "Thông số map"); mã đọc TUNE lúc chạy nên đổi là trận dùng ngay.
export const TUNE = {
  // Pucci của map: đi qua đi lại; lúc có C-MOON thì ai cũng rơi ra xa Pucci
  pucci: {
    speed: 170, // đi bao nhiêu px mỗi giây
    pauseMin: 1500, // dừng lại giữa đường: ngắn nhất (ms)
    pauseMax: 3000, // dừng lại giữa đường: dài nhất (ms)
    corner: 60, // cách mép map bấy nhiêu px thì quay đầu
    warn: 900, // C-MOON hiện ra, giơ tay bấy lâu rồi trọng lực mới đổi (ms)
    on: 9000, // trọng lực đổi trong bấy lâu (ms)
    off: 10000, // rồi bình thường bấy lâu (ms)
  },
};
const AURA = [0x35c95f, 0xe6ffdc, 0x9df2a2]; // aura của Pucci và C-MOON [ruột, viền, lõi], chỉ để nhìn

// Khung toạ độ khi mặt o làm sàn: rộng w, cao h, tâm hộp ở (x, y)
export const frameOf = (box, o) => {
  const [w, h] = o % 2 ? [box.h, box.w] : [box.w, box.h];
  return { w, h, x: w / 2, y: FLOOR - h / 2 };
};

// Phép đổi toạ độ khi sàn chuyển từ mặt a sang mặt b: p cho điểm, v cho vận tốc và hướng, a là góc xoay thêm
export function turnOf(box, a, b) {
  const n = (b - a + 4) % 4;
  const A = frameOf(box, a);
  const B = frameOf(box, b);
  const v = (x, y) => (n === 1 ? { x: -y, y: x } : n === 2 ? { x: -x, y: -y } : n === 3 ? { x: y, y: -x } : { x, y });
  return {
    a: n === 3 ? -Math.PI / 2 : (n * Math.PI) / 2,
    v,
    p(x, y) {
      const q = v(x - A.x, y - A.y);
      return { x: q.x + B.x, y: q.y + B.y };
    },
  };
}

// Sân rộng bao nhiêu, tường và trần ở đâu khi mặt o làm sàn
export function setFrame(r, o) {
  const { scene, terrain } = r;
  const f = frameOf(r.def.box, o);
  r.o = o;
  r.w = scene.worldW = terrain.w = f.w;
  terrain.turn(o, [[0, FLOOR], [f.w, FLOOR]]);
  terrain.unturn = turnOf(r.def.box, o, 0).p; // về toạ độ lúc chưa xoay (Erase của Okuyasu cắt đồ vật)
  terrain.onTurn = () => fitProps(r, o);
  fitProps(r, o);
  scene.matter.world.setBounds(0, FLOOR - f.h, f.w, f.h + PIT + 300 - FLOOR, 100);
}

// Đồ vật trong sân: cạnh đang quay lên trên là chỗ đứng
function fitProps(r, o) {
  const T = turnOf(r.def.box, 0, o);
  for (const p of r.terrain.plats) {
    if (!p.rect) continue; // đầu tường của Josuke
    const [x, y, w, h] = p.rect;
    const A = T.p(x, y);
    const B = T.p(x + w, y + h);
    Object.assign(p, { x: (A.x + B.x) / 2, y: Math.min(A.y, B.y), w: Math.abs(A.x - B.x), thick: Math.abs(A.y - B.y), dx: 0, dy: 0 });
    p.x0 = p.x;
    p.y0 = p.y;
  }
}

// ---------- Pucci và C-MOON ----------
const ease = (k) => k * k * (3 - 2 * k);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const player = (r) => r.fighters.some((f) => f.char.id === 'pucci'); // có người chơi Pucci: Pucci của map không ra
const toEdge = (r, s) => (s.dir > 0 ? r.w - s.x : s.x);

// Dáng người từ các góc (độ), gốc toạ độ ở giữa hai bàn chân trên mặt đất. front, back: tay [cánh tay, cẳng tay], chân [đùi, cẳng chân]
function figure(dir, { lean = 0, armF, armB, legF, legB, float = false }) {
  const D = Math.PI / 180;
  const go = (o, a, l) => ({ x: o.x + dir * Math.sin(a * D) * l, y: o.y + Math.cos(a * D) * l });
  const hip = { x: 0, y: -72 };
  const neck = go(hip, 180 - lean, 54);
  const sh = go(hip, 180 - lean, 47);
  const p = { face: dir, hip, neck, head: go(neck, 180 - lean, 23), floorY: 9999 };
  const [F, B] = dir > 0 ? ['R', 'L'] : ['L', 'R'];
  for (const [k, arm, leg, x] of [[F, armF, legF, -1], [B, armB, legB, 1]]) {
    p['elbow' + k] = go({ x: sh.x + x * 8 * dir, y: sh.y }, arm[0], 28);
    p['hand' + k] = go(p['elbow' + k], arm[1], 27);
    p['knee' + k] = go({ x: hip.x + x * 4 * dir, y: hip.y }, leg[0], 36);
    p['foot' + k] = go(p['knee' + k], leg[1], 34);
  }
  if (!float) {
    const low = Math.max(p.footL.y, p.footR.y) + 8; // chân thấp nhất luôn chạm đất
    for (const q of Object.values(p)) if (q && q.y !== undefined) q.y -= low;
  }
  return p;
}

// Dáng đi theo ảnh anime, manga (design/ghi-chu/canaveral.md): thẳng lưng ưỡn ngực, bước dài, tay gần như duỗi thẳng để thấp cạnh hông, chỉ đưa nhẹ
const STRIDE = 134; // đi bấy nhiêu px thì trọn hai bước: khớp với độ dài bước bên dưới để chân chạm đất không bị trượt
const DOWN = 0.52; // phần của một vòng mà bàn chân còn đạp đất
// Một chân ở phần u (0..1) của vòng bước: [đùi, cẳng chân]
function legAt(u) {
  if (u < DOWN) {
    const q = u / DOWN;
    const a = 30 - 56 * q;
    return [a, a - 2 - 14 * clamp((q - 0.7) / 0.3, 0, 1)]; // cuối bước thì nhấc gót
  }
  const q = (u - DOWN) / (1 - DOWN);
  const a = -26 + 56 * ease(q);
  return [a, a - 2 - 14 * (1 - q) - 34 * Math.sin(Math.PI * q)];
}
const blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);

// walk: đã đi bao nhiêu px; k: 0 đứng yên, 1 đang đi
function walkPose(dir, walk, k) {
  const u = (walk / STRIDE) % 1;
  const swing = Math.cos(u * Math.PI * 2);
  return figure(dir, {
    lean: -3 - k * (1 + Math.sin(u * Math.PI * 4)),
    armF: blend([-10, 2], [-8 - 15 * swing, 3 - 17 * swing], k), armB: blend([8, 20], [-4 + 15 * swing, 9 + 17 * swing], k),
    legF: blend([-3, -5], legAt(u), k), legB: blend([5, 3], legAt((u + 0.5) % 1), k),
  });
}

// C-MOON không bước mà lướt trên không. k: 1 đang lướt theo Pucci (chúi tới, tay phía xa giơ lên xoè, tay phía gần dang thấp ra sau, chân thõng ra sau), 0 đứng lơ lửng, hai tay dang thấp
// lift: 1 giơ tay trước lên lúc sắp đổi trọng lực
function moonPose(dir, now, lift, k) {
  const b = Math.sin(now / 420) * 3;
  const armF = blend([-26 + b, 8 + b], [-66 + b, -38 + b * 2], k);
  return figure(dir, {
    lean: 2 + 6 * k, float: true,
    armF: blend(armF, [122 + b, 163 + b], lift), armB: blend([26 - b, 58 - b], [34 - b, 150 - b], k),
    legF: blend([4 + b, -8 + b], [-14 + b, -52 + b], k), legB: blend([-6 - b, -20 - b], [-20 - b, -34 - b], k),
  });
}

function drawPair(g, r, s, now) {
  const { dir, x } = s;
  const put = (p, dx, dy) => {
    const q = { face: p.face, floorY: p.floorY };
    for (const [n, v] of Object.entries(p)) if (v?.x !== undefined) q[n] = { x: x + v.x + dx, y: FLOOR + v.y + dy };
    return q;
  };
  g.fillStyle(0x1a1638, 0.3);
  g.fillEllipse(x, FLOOR + 2, 78, 11);
  const back = clamp(dir > 0 ? x - 30 : r.w - 30 - x, 0, 62); // C-MOON bay sau lưng Pucci; sát mép thì bay trên đầu
  const gait = s.phase === 'pause' ? ease(s.gait) : 1;
  const pucci = put(walkPose(dir, s.walk, gait), 0, 0);
  const moon = put(moonPose(dir, now, ease(s.lift), gait), -dir * back * ease(s.show), -26 - (62 - back) * 0.9 + Math.sin(now / 500) * 5);
  // Aura vẽ trước cả hai hình để chỉ lộ viền
  const aura = (p, t, foot) => {
    const shape = bodyShape(p);
    if (!foot) for (const q of shape.segs) q.foot = false; // đang bay: chân không đặt trên sàn
    flames(g, shape, t, AURA, s.show);
  };
  if (s.show > 0.03) {
    aura(moon, now + 400, false);
    aura(pucci, now, true);
    drawStickNodes(g, moon, 'cMoon', s.show);
  }
  drawStickNodes(g, pucci, 'pucciMoon');
}

export const cmoon = {
  tunes: { cmoon: TUNE },
  // moon: 'off' chưa có C-MOON, 'warn' đang giơ tay, 'on' trọng lực đang đổi; left: còn bao lâu (ms)
  init(r) {
    return { o: 0, x: r.w / 2, dir: Math.random() < 0.5 ? 1 : -1, phase: 'walk', t: 0, walk: 0, gait: 1, lift: 0, show: 0, pauseAt: 0, moon: 'off', left: TUNE.pucci.off, call: -1 };
  },

  // Tâm của trọng lực (src/gravity.js), null: bình thường
  moonAt: (r, s) => (s.moon === 'on' && !r.scene.over && !player(r) ? { x: s.x, y: FLOOR - 105 } : null),

  update(r, s, dt) {
    const { scene } = r;
    const B = TUNE.pucci;
    if (scene.over) {
      if (s.phase === 'walk') s.phase = 'pause';
      s.t = 1e9;
      s.gait = Math.max(0, s.gait - dt / 200);
      return;
    }
    if (player(r)) return;
    // C-MOON hiện, tắt
    const { d, lead } = BANK.gravity_turn;
    s.left -= dt;
    if (s.moon !== 'on' && s.call < 0 && s.left + (s.moon === 'off' ? B.warn : 0) <= lead * 1000) s.call = 0; // tiếng gọi vào trước để tiếng nổ rền trúng lúc trọng lực đổi
    else if (s.call >= 0) s.call += dt;
    if (s.call > d * 1000 && s.moon === 'off') s.call = -1;
    if (s.call >= 0 && s.call <= d * 1000) tape(scene, 'gravity', 'gravity_turn', undefined, { at: s.call / 1000 });
    if (s.left <= 0) {
      s.moon = { off: 'warn', warn: 'on', on: 'off' }[s.moon];
      s.left = B[s.moon];
      if (s.moon === 'warn') sfx(scene, 'gravity_warn');
      if (s.moon === 'on') scene.cameras.main.shake(300, 0.006);
    }
    const out = s.moon !== 'off';
    s.show = clamp(s.show + (out ? dt : -dt) / 350, 0, 1);
    s.lift = clamp(s.lift + (s.moon === 'warn' ? dt : -dt) / 260, 0, 1);
    // Đi qua đi lại
    if (s.phase === 'pause') {
      s.t -= dt;
      s.gait = clamp(s.gait + (s.t < 150 ? dt : -dt) / 150, 0, 1);
      if (s.t > 0) return;
      s.phase = 'walk';
      s.gait = 1;
      return;
    }
    const step = (B.speed * dt) / 1000;
    s.x += s.dir * step;
    s.walk += step;
    if (s.pauseAt && (s.x - s.pauseAt) * s.dir >= 0) {
      s.pauseAt = 0;
      s.phase = 'pause';
      s.t = r.rand(B.pauseMin, B.pauseMax);
      return;
    }
    if (toEdge(r, s) <= B.corner) {
      s.dir = -s.dir;
      s.pauseAt = r.w * r.rand(0.35, 0.65);
    }
  },

  // C-MOON đang giơ tay: sắp rơi
  unsteady: (s) => s.moon === 'warn',

  back(g, r, s, now) {
    if (!player(r)) drawPair(g, r, s, now);
  },
};
