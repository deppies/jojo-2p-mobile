// Cơ chế của CAPE CANAVERAL: Pucci và C-MOON đi trên map, Pucci đứng ở mặt nào thì mặt đó thành sàn cho cả hai người chơi.
// Chỉ đổi trọng lực: không gây sát thương, đánh vào Pucci không có tác dụng gì.
//
// Vật lý luôn kéo xuống dưới. Muốn đổi trọng lực thì xoay MỌI THỨ trong trận 90 độ (người, đạn, bẫy, cảnh), rồi cho camera
// xoay bù lại và trả về từ từ: người xem thấy cả map xoay, còn mã của các chiêu vẫn chạy như trên sàn phẳng bình thường.
// s.o: mặt đang làm sàn (0 nền sân, 1 mặt nhà phải, 2 mái, 3 mặt nhà trái). Map xoay theo chiều kim đồng hồ o x 90 độ.
import { clearJosuke } from '../moves/josuke.js';
import { turnGiorno } from '../moves/giorno.js';
import Phaser from 'phaser';
import { drawStickNodes } from '../sticknodes.js';
import { PIT } from '../terrain.js';
import { sfx, tape } from '../audio/sfx.js';
import { BANK } from '../audio/bank.js';
import { bodyShape, flames } from '../aura.js';

const M = Phaser.Physics.Matter.Matter;
const FLOOR = 640;

// Số cân bằng của map, chỉnh trên design/chinh-so.html (nút "Thông số map"); mã đọc TUNE lúc chạy nên đổi là trận dùng ngay.
export const TUNE = {
  // Pucci: đi vòng quanh bốn mặt map, tới góc thì C-MOON xoay map
  pucci: {
    speed: 170, // đi bao nhiêu px mỗi giây
    pauseMin: 1500, // dừng lại giữa mỗi mặt: ngắn nhất (ms)
    pauseMax: 3000, // dừng lại giữa mỗi mặt: dài nhất (ms)
    reverse: 0.3, // dừng xong thì quay đầu với khả năng này (0 tới 1)
    warn: 260, // còn cách góc bấy nhiêu px thì C-MOON giơ tay
    corner: 34, // đứng cách góc bấy nhiêu px thì bước lên mặt kế
    stepMs: 520, // bước từ mặt này lên mặt kia (ms)
  },
  // Rơi: lúc map vừa xoay, tới khi chạm sàn mới
  fall: {
    pull: 0.2, // kéo thêm mỗi khung hình, để cú rơi dài không lê thê
    max: 30, // rơi nhanh hơn mức này thì thôi kéo thêm
  },
};
const AURA = [0x35c95f, 0xe6ffdc, 0x9df2a2]; // aura của Pucci và C-MOON [ruột, viền, lõi], chỉ để nhìn
const DEPTH = 1.06; // đi ở phía sau hai người chơi một chút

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

// ---------- Xoay mọi thứ đang có trong trận ----------
function turnFighter(f, T) {
  const at = (o) => Object.assign(o, T.p(o.x, o.y));
  for (const b of f.parts) {
    const still = b.isStatic; // đang bị ghim
    const v = T.v(b.velocity.x, b.velocity.y);
    const spin = b.angularVelocity;
    if (still) M.Body.setStatic(b, false);
    M.Body.setPosition(b, T.p(b.position.x, b.position.y));
    M.Body.setAngle(b, b.angle + T.a);
    M.Body.setVelocity(b, v);
    M.Body.setAngularVelocity(b, spin);
    if (still) M.Body.setStatic(b, true);
  }
  for (const n of f.pins) {
    at(n);
    n.angle += T.a;
    n.up += T.a;
    n.base += T.a;
  }
  if (f.kw) {
    for (const t of f.kw.traps) {
      const n = T.v(t.nx, t.ny);
      at(t);
      t.plat = -1;
      t.nx = n.x;
      t.ny = n.y;
    }
    Object.assign(f.kw, (({ x, y }) => ({ cx: x, cy: y }))(T.p(f.kw.cx, f.kw.cy)));
  }
  const spot = f.attack?.spot;
  if (spot) {
    const n = T.v(spot.nx, spot.ny);
    f.attack = { ...f.attack, spot: { ...at({ ...spot }), nx: n.x, ny: n.y } };
  }
  if (f.attack?.judge || f.attack?.oku === 'stomp') f.attack = null; // Judge, Stomp Rush nhớ chỗ đang giữ đối thủ: map xoay thì buông tay
  f.climbUntil = 0;
  if (f.flyFrom) {
    const u = T.v(f.flyX, f.flyY);
    Object.assign(f, { flyX: u.x, flyY: u.y, flyDir: Math.sign(u.x) || f.flyDir, stickFrom: 0 });
  }
  f.flyWall = 0;
  f.slamUntil = 0; // rơi vì trọng lực đổi chiều thì không mất máu
}

function turnProjectile(p, T) {
  const put = (kx, ky, fn) => {
    if (p[kx] === undefined || p[ky] === undefined) return;
    const q = fn(p[kx], p[ky]);
    p[kx] = q.x;
    p[ky] = q.y;
  };
  put('x', 'y', T.p);
  put('x0', 'y0', T.p);
  put('vx', 'vy', T.v);
  put('ux', 'uy', T.v);
  put('dx', 'dy', T.v); // hướng thiên thạch sắp tới (Westwood)
  put('ox', 'oy', T.v); // hướng vật đang ghim sẽ bay (Sale)
  if (p.ang !== undefined) p.ang -= T.a;
  if (p.stopAt) p.stopAt = { ...p.stopAt, ...T.p(p.stopAt.x, p.stopAt.y) };
}

function turnWorld(r, s, o) {
  const { scene } = r;
  const T = turnOf(r.def.box, s.o, o);
  s.o = o;
  for (const f of scene.fighters) clearJosuke(f, false); // tường của Josuke vỡ, xe máy đang lái thì khựng lại
  for (const f of scene.fighters) turnFighter(f, T);
  for (const f of scene.fighters) turnGiorno(f, T); // ếch, linh hồn xoay theo, rễ héo
  for (const p of scene.projectiles) turnProjectile(p, T);
  scene.slamFx = null;
  scene.scraps = []; // vật bị đánh bật đang văng, chỉ để nhìn
  scene.blood = []; // vệt máu nằm trên sàn cũ
  scene.cracks = scene.cracks.filter((c) => !c.view); // vết nứt ở mép màn hình không thuộc về map
  for (const c of scene.cracks) {
    const n = T.v(c.nx, c.ny);
    Object.assign(c, T.p(c.x, c.y), { nx: n.x, ny: n.y });
  }
  setFrame(r, o);
  r.showHoles();
  scene.turnCamera(T);
  // Nhích khỏi mặt vừa rời để không cọ vào nó suốt lúc rơi
  const away = T.v(0, -1.6);
  for (const f of scene.fighters) f.push(away.x, 0);
  s.drop = [true, true];
  debris(r);
}

// Rơi nhanh tới sàn mới. Đang bị khóa hay đang choáng thì thôi, để đòn đánh giữa lúc rơi không mạnh lên.
function pullDown(r, s) {
  r.fighters.forEach((f, i) => {
    if (!s.drop[i]) return;
    if (f.isGrounded() || f.isStunned(r.scene.now) || f.pins.length) s.drop[i] = false;
    else if (f.torso.velocity.y < TUNE.fall.max) f.push(0, TUNE.fall.pull);
  });
}

// Lá cọ và vụn gạch rơi theo chiều mới, chỉ để nhìn
function debris(r) {
  const { scene } = r;
  const top = FLOOR - frameOf(r.def.box, r.o).h;
  for (let i = 0; i < 16; i++) {
    const y = r.rand(Math.max(top, -500), 300);
    const c = scene.add.rectangle(r.rand(30, r.w - 30), y, r.rand(5, 13), r.rand(4, 9), [0x7fae4a, 0xd9cfb4, 0x9aa4b2][i % 3]).setDepth(-4);
    scene.tweens.add({ targets: c, y: FLOOR - 4, angle: r.rand(-400, 400), duration: 420 + Math.sqrt(FLOOR - y) * 26, delay: r.rand(0, 250), ease: 'Quad.easeIn' });
    scene.tweens.add({ targets: c, alpha: 0, delay: 1700, duration: 400, onComplete: () => c.destroy() });
  }
}

// Tiếng gọi C-MOON! vào trước `lead` giây để tiếng nổ rền trúng lúc map xoay. s.call: đang ở mili giây thứ mấy của tiếng, -1 là không kêu
function callMoon(r, s, dt) {
  const { d, lead } = BANK.gravity_turn;
  if (s.call < 0 && s.warned && !r.scene.over) {
    const left = s.phase === 'step' ? TUNE.pucci.stepMs - s.t : ((toEdge(r, s) - TUNE.pucci.corner) / TUNE.pucci.speed) * 1000 + TUNE.pucci.stepMs;
    if (left <= lead * 1000) s.call = lead * 1000 - left;
  } else if (s.call >= 0) s.call += dt;
  if (s.call > d * 1000 || (r.scene.over && s.call < lead * 1000)) s.call = -1; // hết tiếng, hay trận xong trước khi map kịp xoay
  if (s.call >= 0) tape(r.scene, 'gravity', 'gravity_turn', undefined, { at: s.call / 1000 });
}

// ---------- Pucci và C-MOON ----------
const ease = (k) => k * k * (3 - 2 * k);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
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
  const { dir } = s;
  const F = frameOf(r.def.box, s.o);
  const k = s.phase === 'step' ? ease(clamp(s.t / TUNE.pucci.stepMs, 0, 1)) : 0;
  // Chân Pucci: bước từ sàn (cách góc CORNER) lên mặt kế (cách góc CORNER), người nghiêng dần theo
  const x = s.x + dir * TUNE.pucci.corner * k;
  const y = FLOOR - TUNE.pucci.corner * k;
  const ox = F.x + (x - F.x) / DEPTH;
  const oy = F.y + (y - F.y) / DEPTH;
  const a = -dir * k * (Math.PI / 2);
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  const put = (p, dx, dy) => {
    const q = { face: p.face, floorY: p.floorY };
    for (const [n, v] of Object.entries(p)) {
      if (v?.x === undefined) continue;
      const u = v.x + dx;
      const w = v.y + dy;
      q[n] = { x: ox + u * cos - w * sin, y: oy + u * sin + w * cos };
    }
    return q;
  };
  g.fillStyle(0x1a1638, 0.3);
  if (!k) g.fillEllipse(ox, oy + 2, 78, 11);
  // C-MOON bay sau lưng Pucci; vừa qua góc thì chưa có chỗ nên bay trên đầu
  const room = dir > 0 ? s.x - 30 : r.w - 30 - s.x;
  const back = clamp(s.phase === 'step' ? 62 - (62 - (TUNE.pucci.corner - 30)) * k : room, 0, 62);
  const gait = s.phase === 'pause' ? ease(s.gait) : 1;
  const moon = put(moonPose(dir, now, ease(s.lift), gait), -dir * back, -26 - (62 - back) * 0.9 + Math.sin(now / 500) * 5);
  const pucci = put(walkPose(dir, s.walk, gait), 0, 0);
  // Aura vẽ trước cả hai hình để chỉ lộ viền
  const aura = (p, t, foot) => {
    const shape = bodyShape(p);
    if (!foot) for (const b of shape.segs) b.foot = false; // đang bay hay đang nghiêng người: chân không đặt trên sàn
    flames(g, shape, t, AURA);
  };
  aura(moon, now + 400, false);
  aura(pucci, now, !k);
  drawStickNodes(g, moon, 'cMoon');
  drawStickNodes(g, pucci, 'pucciMoon');
}

export const cmoon = {
  tunes: { cmoon: TUNE },
  init(r) {
    return { o: 0, x: r.w / 2, dir: Math.random() < 0.5 ? 1 : -1, phase: 'walk', t: 0, walk: 0, gait: 1, lift: 0, warned: false, pauseAt: 0, call: -1, drop: [false, false] };
  },

  update(r, s, dt) {
    const { scene } = r;
    callMoon(r, s, dt);
    if (scene.over) {
      if (s.phase === 'walk') s.phase = 'pause';
      s.t = 1e9;
      s.gait = Math.max(0, s.gait - dt / 200);
      return;
    }
    pullDown(r, s);
    s.lift = clamp(s.lift + (s.warned ? dt : -dt) / 260, 0, 1);
    if (s.phase === 'step') {
      s.t += dt;
      s.walk += (dt * 60) / 1000;
      if (s.t < TUNE.pucci.stepMs) return;
      turnWorld(r, s, (s.o + (s.dir > 0 ? 1 : 3)) % 4);
      s.x = s.dir > 0 ? TUNE.pucci.corner : r.w - TUNE.pucci.corner;
      s.phase = 'walk';
      s.warned = false;
      s.pauseAt = r.w * r.rand(0.35, 0.65);
      return;
    }
    if (s.phase === 'pause') {
      s.t -= dt;
      s.gait = clamp(s.gait + (s.t < 150 ? dt : -dt) / 150, 0, 1);
      if (s.t > 0) return;
      s.phase = 'walk';
      s.gait = 1;
      if (Math.random() < TUNE.pucci.reverse) s.dir = -s.dir;
      return;
    }
    const d = (TUNE.pucci.speed * dt) / 1000;
    s.x += s.dir * d;
    s.walk += d;
    if (s.pauseAt && (s.x - s.pauseAt) * s.dir >= 0) {
      s.pauseAt = 0;
      s.phase = 'pause';
      s.t = r.rand(TUNE.pucci.pauseMin, TUNE.pucci.pauseMax);
      return;
    }
    const left = toEdge(r, s);
    if (left < TUNE.pucci.warn && !s.warned) {
      s.warned = true;
      sfx(scene, 'gravity_warn');
    }
    if (left <= TUNE.pucci.corner) {
      s.x = s.dir > 0 ? r.w - TUNE.pucci.corner : TUNE.pucci.corner;
      s.phase = 'step';
      s.t = 0;
    }
  },

  // C-MOON đã giơ tay, đang bước sang mặt kế, hay mọi người còn đang rơi
  unsteady: (s) => s.warned || s.phase === 'step' || s.drop.some(Boolean),

  back(g, r, s, now) {
    drawPair(g, r, s, now);
  },
};
