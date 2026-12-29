// Trọng lực lấy Pucci (C-MOON) làm tâm: ai cũng rơi RA XA Pucci, đụng mặt bên đồ vật hay mép map thì đứng ngang trên đó. Pucci tự bước lên được mặt bên đồ vật.
// Người dùng chốt 2026-12-28, xem design/chi-tiet/pucci.md. Chỉ kéo người, vật bay vẫn rơi xuống đất như thường.
//
// f.lay: người đó lấy mặt nào làm đất. 0: mặt đất thường. 1: rơi về bên phải màn hình. 2: rơi thẳng lên trời, đứng ngược đầu. 3: rơi về bên trái.
// Toạ độ thật của trận (vật lý, camera, đạn, map) luôn là khung 0. Mã của một người (chiêu, dáng, đi đứng, máy) thì chạy trong khung của người đó:
// inFrame(scene, f.lay, fn) xoay mọi thứ 90 độ cho mặt họ đang đứng nằm ngang ở dưới, thay luôn scene.terrain và scene.worldW, chạy fn, rồi xoay trả lại.
// Nhờ vậy mã chiêu không cần biết gì về chuyện đứng ngang: x là dọc theo mặt đang đứng, y xuống là về phía chân.
import { nearest, others } from './sides.js';
import Phaser from 'phaser';
import Terrain, { FALL_Y } from './terrain.js';
import { TUNE as PUCCI, isMoon } from './moves/pucci.js';
import { clearJosuke, jailed, riding } from './moves/josuke.js';
import { killRoot } from './moves/giorno.js';
import { standless } from './discs.js';
import { sfx } from './audio/sfx.js';

const M = Phaser.Physics.Matter.Matter;
const { Clamp } = Phaser.Math;
const FLOOR = 637; // trong khung nằm ngang: mép map ở độ cao này (thấp hơn tường thật 3 px như Terrain.SINK, để chân không cọ vào tường)
const EDGE = 640;

// ===================== Phép đổi toạ độ =====================
const bounds = (scene) => {
  const { def } = scene.stage;
  return { top: def.box ? EDGE - def.box.h : -1600, base: scene.stage.baseY, w: scene.stage.w };
};
// Trời cao nhất tới đâu: người rơi lên trời thì đứng ngược ở đó, còn thấy được trong khung hình và không bị thanh máu che
// def.ceil: map có trần thì khai độ cao của trần
const skyOf = ({ stage }) => stage.def.ceil ?? (stage.def.box ? EDGE - stage.def.box.h : -700);
// Từ khung 0 sang khung o (back: ngược lại). n: xoay 90 độ mấy lần, v cho hướng, p cho điểm
function turnOf(scene, o, back) {
  const { top, base, w } = bounds(scene);
  if (o === 2) {
    const sum = FLOOR + skyOf(scene);
    return { v: (x, y) => ({ x: -x, y: -y }), a: back ? -Math.PI : Math.PI, p: (x, y) => ({ x: w - x, y: sum - y }) };
  }
  const plus = (x, y) => ({ x: -y, y: x });
  const minus = (x, y) => ({ x: y, y: -x });
  const v = (o === 1) !== !!back ? plus : minus;
  const [cx, cy] = o === 1 ? (back ? [w - EDGE, base] : [base, EDGE - w]) : back ? [EDGE, top] : [-top, EDGE];
  return { v, a: v === plus ? Math.PI / 2 : -Math.PI / 2, p: (x, y) => { const q = v(x, y); return { x: q.x + cx, y: q.y + cy }; } };
}

// Mặt đối diện với chân (trần) trong khung đang chạy: ở độ cao nào
export const roofOf = (scene) => (!scene.lay ? skyOf(scene) : scene.lay === 2 ? FLOOR + skyOf(scene) - scene.stage.baseY : FLOOR - scene.stage.w);

// Hướng rơi thật của khung o
const PULL = { 0: { x: 0, y: 1 }, 1: { x: 1, y: 0 }, 2: { x: 0, y: -1 }, 3: { x: -1, y: 0 } };

// ===================== Địa hình nhìn từ mặt bên =====================
// Mặt đất là mép map; mỗi vật đặc và mỗi vách đất là một bục, mặt trên của bục là mặt bên của vật
function sideTerrain(scene, o) {
  const real = scene.stage.terrain;
  const { top, base } = bounds(scene);
  const w = o === 2 ? scene.stage.w : base - top;
  const t = Object.create(Terrain.prototype);
  const ground = [[0, FLOOR], [w, FLOOR]];
  Object.assign(t, { scene, w, def: { ...real.def, pit: null }, base: ground, ground, o: 'side', marks: [], bodies: [], plats: [], erase: () => null, twins: new Map(), at: -1 });
  return t;
}
function syncPlats(scene, t, o) {
  if (t.at === scene.now && t.marks0 === scene.stage.terrain.marks) return;
  t.at = scene.now;
  const real = scene.stage.terrain;
  t.marks0 = real.marks;
  const T = turnOf(scene, o);
  const list = [];
  const face = (key, l, r, y0, y1, dx, dy, active) => {
    let q = t.twins.get(key);
    if (!q) t.twins.set(key, (q = { of: key, draw() {} }));
    const c = T.p(o === 1 ? l : r, (y0 + y1) / 2);
    const d = T.v(dx, dy);
    Object.assign(q, { active, x: c.x, y: c.y, x0: c.x, y0: c.y, w: y1 - y0, thick: r - l, dx: d.x, dy: d.y });
    list.push(q);
  };
  if (o === 2) {
    // Đứng ngược: mặt dưới của bục, đồ vật treo trên cao
    for (const p of real.plats) {
      const low = p.y + (p.thick || 16);
      if (p.solid || p.w < 1 || low > real.h(p.x) - 60) continue;
      let q = t.twins.get(p);
      if (!q) t.twins.set(p, (q = { of: p, draw() {} }));
      const c = T.p(p.x, low);
      Object.assign(q, { active: p.active, x: c.x, y: c.y, x0: c.x, y0: c.y, w: p.w, thick: p.thick || 16, dx: -(p.dx || 0), dy: -(p.dy || 0) });
      list.push(q);
    }
    t.plats = list;
    return;
  }
  for (const p of real.plats) {
    if (p.solid || p.w < 1 || !((p.thick || 0) > 60)) continue; // đầu tường Josuke, bục mỏng: không có mặt bên để đứng
    face(p, p.x - p.w / 2, p.x + p.w / 2, p.y, p.y + p.thick, p.dx, p.dy, p.active);
  }
  // Vách đứng của đất
  const g = real.ground;
  for (let i = 1; i < g.length; i++) {
    const [[x0, y0], [x1, y1]] = [g[i - 1], g[i]];
    const rise = o === 1 ? y0 - y1 : y1 - y0;
    if (rise < 30 || Math.abs(y1 - y0) < Math.abs(x1 - x0) * 2 || Math.min(y0, y1) > FALL_Y) continue;
    const x = o === 1 ? x0 - 3 : x1 + 3;
    face('g' + i, o === 1 ? x : x - 200, o === 1 ? x + 200 : x, Math.min(y0, y1), Math.min(FALL_Y, Math.max(y0, y1)), 0, 0, true);
  }
  t.plats = list;
}

// ===================== Xoay mọi thứ (nhẹ, chạy nhiều lần mỗi khung) =====================
const spin = (o, v, kx, ky) => {
  if (o[kx] === undefined || o[ky] === undefined) return;
  const q = v(o[kx], o[ky]);
  o[kx] = q.x;
  o[ky] = q.y;
};
// Xoay đúng 90 độ nên đổi thẳng số trong thân vật lý, không cần Body.setPosition, setAngle
function turnBody(b, T) {
  const { v, p, a } = T;
  spin(b.position, p, 'x', 'y');
  spin(b.positionPrev, p, 'x', 'y');
  for (const k of ['velocity', 'force', 'positionImpulse']) spin(b[k], v, 'x', 'y');
  if (b.constraintImpulse) spin(b.constraintImpulse, v, 'x', 'y');
  b.angle += a;
  b.anglePrev += a;
  const { min, max } = b.bounds;
  min.x = min.y = Infinity;
  max.x = max.y = -Infinity;
  for (const q of b.vertices) {
    spin(q, p, 'x', 'y');
    if (q.x < min.x) min.x = q.x;
    if (q.x > max.x) max.x = q.x;
    if (q.y < min.y) min.y = q.y;
    if (q.y > max.y) max.y = q.y;
  }
  for (const q of b.axes) spin(q, v, 'x', 'y');
}
const POINTS = [['x', 'y'], ['x0', 'y0'], ['fromX', 'fromY']];
const ARROWS = [['vx', 'vy'], ['ux', 'uy'], ['dx', 'dy'], ['ox', 'oy']];
function turnShot(p, T) {
  for (const [x, y] of POINTS) spin(p, T.p, x, y);
  for (const [x, y] of ARROWS) spin(p, T.v, x, y);
  if (p.ang !== undefined) p.ang -= T.a;
  if (p.stopAt) p.stopAt = { ...p.stopAt, ...T.p(p.stopAt.x, p.stopAt.y) };
}
function turnMan(f, T, from, to) {
  for (const b of f.parts) turnBody(b, T);
  if (f.joBody) turnBody(f.joBody, T);
  for (const n of f.pins) {
    Object.assign(n, T.p(n.x, n.y));
    for (const k of ['angle', 'up', 'base']) n[k] += T.a;
  }
  if (f.kw) {
    for (const t of f.kw.traps) {
      // plat: số thứ tự bục, chỉ đúng trong khung lúc đặt bẫy
      if (t.home === undefined || (from !== t.home && t.plat !== -1)) t.home = from;
      if (from === t.home) t.plat0 = t.plat;
      t.plat = to === t.home ? t.plat0 : -1;
      Object.assign(t, T.p(t.x, t.y));
      spin(t, T.v, 'nx', 'ny');
    }
    spin(f.kw, T.p, 'cx', 'cy');
    spin(f.kw, T.v, 'aimX', 'aimY');
    spin(f.kw, T.v, 'palmX', 'palmY');
  }
  if (f.mods.hand) f.mods.hand = { ...f.mods.hand, ...T.p(f.mods.hand.x, f.mods.hand.y) }; // tay đang bị map giữ (súng của Van Gogh)
  const spot = f.attack?.spot;
  if (spot) {
    const n = T.v(spot.nx, spot.ny);
    f.attack.spot = { ...spot, ...T.p(spot.x, spot.y), nx: n.x, ny: n.y };
  }
  for (const q of [f.gio?.frog, f.gio?.soul, f.puc.stand, f.puc.memory, f.puc.out]) {
    if (!q || q.x === undefined) continue;
    Object.assign(q, T.p(q.x, q.y));
    spin(q, T.v, 'vx', 'vy');
  }
  // Hướng đang bay: flyDir chỉ là dấu trái phải nên xoay đi xoay về phải nhớ số cũ
  spin(f, T.v, 'flyX', 'flyY');
  const dir = Math.abs(f.flyX) > 0.05 ? Math.sign(f.flyX) : f.flyDir;
  if (!from) [f.flyDir0, f.flyDir, f.flyDir1] = [f.flyDir, dir, dir];
  else f.flyDir = f.flyDir === f.flyDir1 ? f.flyDir0 : dir;
}
// Tường của Josuke, rễ của Giorno nằm theo mặt chủ nó đang đứng: chỉ có trong khung đó
function hideThings(scene, to) {
  for (const f of scene.fighters) {
    const mine = f.lay === to;
    for (const [o, k] of [[f.jo, 'wall'], [f.gio, 'root']]) {
      if (!o) continue;
      const h = k + 'Off';
      if (mine) {
        o[k] ||= o[h] || null;
        o[h] = null;
      } else if (o[k]) {
        o[h] = o[k];
        o[k] = null;
      }
    }
    if (f.joPlat) f.joPlat.active = mine && !!f.jo?.wall && !f.jo.wall.form;
  }
}
function turnAll(scene, T, from, to) {
  hideThings(scene, to);
  for (const f of scene.fighters) turnMan(f, T, from, to);
  for (const p of scene.projectiles) turnShot(p, T);
}

function goTo(scene, o) {
  const from = scene.lay || 0;
  if (from === o) return;
  if (from && o) goTo(scene, 0);
  const back = !o;
  turnAll(scene, turnOf(scene, o || from, back), back ? from : 0, o);
  scene.lay = o;
  const { terrain } = scene.stage;
  if (back) {
    scene.terrain = terrain;
    scene.worldW = scene.stage.w;
    return;
  }
  const t = ((scene.sides ||= {})[o] ||= sideTerrain(scene, o));
  syncPlats(scene, t, o);
  const own = scene.fighters.filter((f) => f.lay === o && f.joPlat?.active).map((f) => f.joPlat);
  t.plats = t.plats.filter((p) => !p.solid).concat(own);
  scene.terrain = t;
  scene.worldW = t.w;
}

// Chạy fn trong khung o. Máu, mảnh vỡ, chữ, vệt khói mới sinh ra trong đó được đặt lại đúng chỗ trên màn hình
// look: chỉ xem hay vẽ, không sinh ra gì
const placed = new WeakSet(); // máu, vết nứt, mảnh văng đã ở đúng toạ độ khung 0
export function inFrame(scene, o, fn, look) {
  const old = scene.lay || 0;
  if (old === o) return fn();
  if (look) {
    goTo(scene, o);
    try {
      return fn();
    } finally {
      goTo(scene, old);
    }
  }
  const lists = () => [scene.blood, scene.cracks, scene.scraps];
  const had = lists().map((l) => new Set(l));
  const signs = scene.warnings;
  const signsN = signs.length;
  const news = scene.newBorn;
  scene.newBorn = [];
  goTo(scene, o);
  try {
    return fn();
  } finally {
    const born = scene.newBorn;
    scene.newBorn = news;
    goTo(scene, old);
    const to = o ? turnOf(scene, o, true) : null; // từ khung o về khung 0
    for (const [i, l] of lists().entries()) {
      for (const q of l) {
        if (had[i].has(q) || placed.has(q)) continue;
        placed.add(q);
        if (!to) continue;
        turnShot(q, to);
        spin(q, to.v, 'nx', 'ny');
      }
    }
    if (to) {
      if (scene.warnings === signs) signs.length = Math.min(signs.length, signsN); // vệt báo trên đất: khung nằm ngang không có đất đó
    }
    if (to) for (const q of born) hang(scene, q, to);
  }
}
// Hiệu ứng (vòng sáng, mảnh vỡ...) còn tự chạy theo toạ độ của khung o: treo vào một khung xoay sẵn. Chữ thì xoay lại cho đứng thẳng
function hang(scene, obj, T) {
  if (!obj.scene || obj.parentContainer) return;
  const c = scene.add.container(...Object.values(T.p(0, 0))).setRotation(T.a).setDepth(obj.depth);
  c.cameraFilter = obj.cameraFilter;
  if (obj.type === 'Text') obj.rotation -= T.a;
  c.add(obj);
  obj.once('destroy', () => scene.events.once('postupdate', () => c.destroy()));
}

// Vẽ một người trong khung của họ lên g
export function drawIn(f, g, fn) {
  const { scene, lay } = f;
  if (!lay) return fn();
  return inFrame(scene, lay, () => {
    const T = turnOf(scene, lay, true);
    const at = T.p(0, 0);
    g.save();
    g.translateCanvas(at.x, at.y);
    g.rotateCanvas(T.a);
    fn();
    g.restore();
  }, true);
}

// Chạy step(scene, now, dt, [f]) cho từng người trong khung của họ; không ai nằm ngang thì chạy một lần như cũ
export function eachFrame(scene, fn) {
  if (!scene.fighters.some((f) => f.lay)) return fn(scene.fighters);
  for (const f of scene.fighters) inFrame(scene, f.lay, () => fn([f]));
}
export const inOwn = (f, fn) => inFrame(f.scene, f.lay, fn);

// Đổi một điểm từ khung này sang khung kia
export function carryPoint(scene, from, to, q) {
  if (from === to) return q;
  let r = { x: q.x, y: q.y };
  if (from) r = turnOf(scene, from, true).p(r.x, r.y);
  if (to) r = turnOf(scene, to).p(r.x, r.y);
  return r;
}

// ===================== Ai rơi về đâu =====================
export function newGravity(scene) {
  Object.assign(scene, { lay: 0, sides: null, newBorn: null });
  const born = (obj) => {
    if (scene.newBorn && scene.layer === 'world') scene.newBorn.push(obj);
  };
  scene.events.on('addedtoscene', born);
  scene.events.once('shutdown', () => scene.events.off('addedtoscene', born));
  // Vật lý kéo mọi thứ xuống; người đang rơi ngang thì bù lại rồi kéo về phía của họ
  scene.matter.world.on('beforeupdate', () => {
    const { gravity } = scene.matter.world.engine;
    const g = gravity.y * (gravity.scale ?? 0.001);
    for (const f of scene.fighters) {
      if (!f.lay) continue;
      const u = PULL[f.lay];
      for (const b of f.parts) {
        if (b.isStatic) continue;
        b.force.x += b.mass * g * u.x;
        b.force.y += b.mass * g * (u.y - 1);
      }
    }
  });
}

// Tâm đang đẩy f ra: C-MOON gần nhất của người khác, hay Pucci của map
const source = (scene, f) => {
  const o = nearest(others(f).filter((q) => isMoon(q) && q.hp > 0 && !standless(q)), f.x);
  if (o) return { x: o.torso.position.x, y: o.torso.position.y };
  return scene.stage.moonAt || null;
};
const immune = (f) => isMoon(f) && !standless(f); // C-MOON không bị trọng lực của mình lẫn của người khác kéo

function wanted(f, c) {
  if (!c) return 0;
  const B = PUCCI.gravity;
  const dx = f.x - c.x;
  const dy = f.torso.position.y - c.y;
  // Ở hẳn phía dưới Pucci thì ra xa là rơi xuống đất
  if (dy > 60 && dy > Math.abs(dx) * (f.lay ? B.under : B.under * 0.75)) return 0;
  // Ở hẳn phía trên thì rơi thẳng lên trời
  if (dy < -60 && -dy > Math.abs(dx) * (f.lay === 2 ? B.under * 0.75 : B.under)) return 2;
  if (f.lay % 2 && Math.abs(dx) < B.flip) return f.lay; // đi sát qua nhau thì chưa đổi bên, khỏi giật qua giật lại
  return dx >= 0 ? 1 : 3;
}
// Đang bị giữ, bị ghim, bị nhốt: xong đã rồi mới đổi chiều rơi
const stuck = (f, now) => f.heldBy || f.gripTarget || f.frozenUntil || f.halted || f.pins.length || f.puc.trap > 0 || jailed(f) || f.mods.sleep || f.mods.out || now < f.stuckUntil;

const LEAN = [0, Math.PI / 2, Math.PI, -Math.PI / 2]; // vào khung đó thì mọi thứ xoay bao nhiêu
export function setLay(f, o) {
  if (f.lay === o) return;
  const { scene } = f;
  const { now } = scene;
  inFrame(scene, f.lay, () => {
    clearJosuke(f); // tường dựng trên mặt cũ vỡ, xe máy thì bỏ
    if (f.gio) {
      killRoot(f, now);
      f.gio.husk = null;
    }
  });
  const was = f.lay;
  f.lay = o;
  f.mirror = o === 2;
  f.climbUntil = f.slamUntil = f.stickFrom = f.flyWall = f.landAt = 0; // rơi vì trọng lực đổi chiều thì không mất máu
  f.ride = f.dropPlat = f.edge = null;
  f.perch = false;
  const { stand, memory, out } = f.puc;
  for (const q of [stand, memory]) if (q) q.rest = false; // đĩa rơi trên đất rơi tiếp theo chiều mới
  if (out) Object.assign(out, { at: (out.lay - o + 4) % 4, rot: (out.rot || 0) + LEAN[o] - LEAN[was] }); // Stand đang lái đứng trên mặt của riêng nó
  if (f.gio?.frog) f.gio.frog.rest = 0;
  Object.assign(f.puc, { soil: [], ward: null, goo: null, trap: 0 });
  if (f.puc.float > 0) inOwn(f, () => (f.puc.floatY = f.torso.position.y));
  if (f.attack?.judge || f.attack?.oku === 'stomp' || f.attack?.puc === 'steal' || f.attack?.puc === 'pierce') f.attack = null; // đang nhớ chỗ giữ đối thủ
  hideThings(scene, scene.lay || 0);
}

// Trời không có thân vật lý nào chặn: lên tới nơi thì dừng lại
function stopSky(f) {
  const top = skyOf(f.scene) - 3; // cao hơn mặt đứng (FLOOR) một chút, không thì chân cọ vào trần, đi bị khựng
  for (const b of f.parts) {
    const over = top - b.bounds.min.y;
    if (over <= 0) continue;
    M.Body.translate(b, { x: 0, y: over });
    M.Body.setVelocity(b, { x: b.velocity.x, y: Math.max(0, b.velocity.y) });
  }
}
// Đứng ngược đầu: đẩy phải thì vẫn đi sang phải màn hình (người dùng chốt "đẩy sang phải thì đi sang phải"). Máy thì tự tính trong khung của nó
// Pucci đang giữ joystick mà bước qua góc thì giữ nguyên chiều cho tới khi thả ra, không thì vừa lên trần đã quay ngược trở lại
export function flipInput(f, input) {
  const q = f.puc.out && !f.puc.out.home ? f.puc.out : f; // đang lái Stand: tính theo chân Stand
  if (!immune(f) || !(input.move || input.dragging)) q.mirror = q.lay === 2;
  return q.mirror ? { ...input, move: -input.move, aim: input.aim && { ...input.aim, x: -input.aim.x } } : input;
}

export function stepGravity(scene, now, dt) {
  for (const f of scene.fighters) {
    if (f.lay === 2 && !f.round) stopSky(f);
    if (scene.over && f.hp <= 0) continue; // đã gục: nằm yên chỗ đó
    if (immune(f)) stepMoon(f, now, dt);
    else {
      f.round = null;
      if (stuck(f, now)) continue;
      const o = wanted(f, source(scene, f));
      if (o === f.lay) continue;
      setLay(f, o);
      if (o) {
        // nhích khỏi mặt vừa rời để không cọ vào nó suốt lúc rơi
        const u = PULL[o];
        f.push(u.x * PUCCI.gravity.kick, o === 2 ? -PUCCI.gravity.kick : f.torso.position.y > 0 ? -1.6 : 0);
        if (now > (scene.fallCall || 0)) sfx(scene, 'gravity_warn', f.x);
        scene.fallCall = now + 1500;
      }
    }
  }
}
// Cuối phần cập nhật: nhớ lại ai đang đứng, để mã chạy ở khung khác hỏi (Fighter.isGrounded)
export function noteGround(scene) {
  if (!scene.fighters.some((f) => f.lay)) return;
  for (const f of scene.fighters) inFrame(scene, f.lay, () => (f.stands = f.isGrounded()), true);
}

// ===================== Pucci bước qua góc =====================
const near = (p, s) => p.x - (s * p.w) / 2; // cạnh gần, tính theo hướng đi s
// Bàn chân ở độ cao nào; vừa hụt khỏi mép thì tính theo mặt vừa đứng, không phải mặt đất ở xa bên dưới
const footOf = (f) => (f.airMs && f.lastRide ? Math.min(f.groundY(), Math.max(f.lastRide.y, f.torso.position.y + 60)) : f.groundY());
const TALL = 215; // cả người cao bấy nhiêu
// Góc sắp bước qua khi đi về phía dir: { o: mặt mới, x, y: chỗ đặt chân (trong khung đang đứng), a: người xoay thêm bao nhiêu }
export function cornerAhead(f, dir) {
  const { scene } = f;
  const t = scene.terrain;
  const B = PUCCI.gravity;
  const foot = footOf(f);
  const go = (n, x, y, a) => ({ o: (f.lay + n + 8) % 4, x, y, a: (a * Math.PI) / 2 });
  const room = (x, y) => t.topUnder(null, x, y + 12, 0) - y > TALL; // đủ chỗ cho cả người đứng ngược ở phía bên kia
  // Hết mặt này của đồ vật: vòng qua góc, sang mặt kế. Bục mỏng thì không có mặt bên, vòng thẳng sang mặt kia
  const on = f.airMs ? f.lastRide : f.ride; // vừa hụt chân ở mép: vẫn tính là đang ở mặt cũ
  if (on && !on.solid && Math.abs(foot - on.y) < 40) {
    const end = on.x + (dir * on.w) / 2;
    const left = (end - f.x) * dir;
    if (left < 6 && left > -60) {
      const next = t.topUnder(null, end + dir * 12, on.y - 40, 0) < on.y + B.step * 2; // liền đó có mặt khác: cứ đi thẳng
      if (!next && on.thick > 60) {
        const c = go(-dir, end, on.y + B.step, dir);
        if (c.o !== 2) return c;
        const w = turnOf(scene, f.lay, true).p(c.x, c.y);
        if (scene.stage.terrain.topUnder(null, w.x, w.y + 12, 0) - w.y > TALL) return c;
      } else if (!next && !(f.lay % 2)) {
        const low = on.y + (on.thick || 16);
        const x = end - dir * Math.min(B.step, on.w / 2);
        if (room(x, low)) return go(-2 * dir, x, low, 2 * dir);
      }
    }
  }
  // Gặp mặt đứng: đất, trần (đang ở mặt bên), mép map, hay mặt bên của đồ vật
  if (f.lay % 2) {
    const { terrain } = scene.stage;
    const T = turnOf(scene, f.lay, true);
    const w = T.p(f.x, foot - 40);
    const into = turnOf(scene, f.lay);
    for (const y of [terrain.solidTop(w.x, w.y), skyOf(scene)]) {
      const { x } = into.p(w.x, y);
      const left = (x - f.x) * dir;
      if (left > -20 && left < B.reach) return go(dir, x, foot - B.step, -dir);
    }
  } else {
    const edge = dir > 0 ? scene.worldW : 0;
    if ((edge - f.x) * dir < B.reach) return go(dir, edge, foot - B.step, -dir);
  }
  for (const p of t.plats) {
    if (!t.isSolid(p) || p.solid || p === on || foot - p.y < B.step + 10 || p.y + p.thick < foot - 90) continue; // đồ vật ở hàng sau: chân đồ cao hơn chân người một chút
    // vật kế nằm quá mép của đồ đang đi: cứ vòng qua góc của đồ này trước
    if (on && !on.solid && on.thick > 60 && (near(p, dir) - on.x) * dir > on.w / 2 + 6) continue;
    const left = (near(p, dir) - f.x) * dir;
    if (left > -8 && left < B.reach) return go(dir, near(p, dir), foot - B.step, -dir);
  }
  return null;
}

const free = (f, now) => f.hp > 0 && !f.isStunned(now) && now >= f.rootUntil && now >= f.busyUntil && now >= f.staggerUntil && !f.heldBy && !f.gripTarget && !f.pins.length && !(f.puc.trap > 0) && !(f.puc.float > 0) && !f.puc.out && !f.frozenUntil && !f.halted && !riding(f);
const SLIP = 150; // hụt chân chưa quá bấy lâu (ms) thì vẫn coi như đang đi trên mặt đó
function stepMoon(f, now, dt) {
  const { scene } = f;
  if (f.round) return void stepRound(f, now, dt);
  if (f.lay) {
    // Bị đánh văng, hay nhảy ra mà dưới chân không còn mặt nào: rơi xuống đất như thường
    const lost = inOwn(f, () => {
      if (f.isGrounded()) f.airMs = 0;
      else f.airMs = (f.airMs || 0) + dt;
      const T = f.torso.position;
      return f.airMs > SLIP && scene.terrain.topUnder(f, T.x, T.y) - T.y > PUCCI.gravity.leap;
    });
    if (lost || (f.airMs > 120 && f.isStunned(now))) return void setLay(f, 0);
  }
  f.turnRest = Math.max(0, (f.turnRest || 0) - dt);
  if (!f.lay) f.airMs = f.isGrounded() ? 0 : (f.airMs || 0) + dt;
  if (f.ride && !f.airMs) f.lastRide = f.ride;
  if (f.turnRest || !f.runDir || !free(f, now) || f.airMs > SLIP) return;
  inOwn(f, () => {
    const c = cornerAhead(f, Math.sign(f.runDir));
    if (!c) return;
    const from = { x: f.x, y: footOf(f) };
    f.round = { t: 0, o: c.o, a: c.a, from, to: { x: c.x, y: c.y }, parts: f.parts.map((b) => [b.position.x - from.x, b.position.y - from.y, b.angle]) };
    f.rootUntil = Math.max(f.rootUntil, now + PUCCI.gravity.stepMs);
  });
}
// Xoay cả người quanh bàn chân cho tới khi đứng thẳng trên mặt mới, rồi mới đổi khung
function stepRound(f, now, dt) {
  const q = f.round;
  if (f.scene.rewind || f.hp <= 0 || f.heldBy || f.isStunned(now) || f.pins.length || f.frozenUntil) return void (f.round = null); // bị đánh giữa chừng thì ngã như thường
  q.t += dt;
  const u = Clamp(q.t / PUCCI.gravity.stepMs, 0, 1);
  const k = u * u * (3 - 2 * u);
  inOwn(f, () => {
    const [co, si] = [Math.cos(q.a * k), Math.sin(q.a * k)];
    const [x, y] = [q.from.x + (q.to.x - q.from.x) * k, q.from.y + (q.to.y - q.from.y) * k];
    f.parts.forEach((b, i) => {
      const [dx, dy, a0] = q.parts[i];
      M.Body.setPosition(b, { x: x + dx * co - dy * si, y: y + dx * si + dy * co });
      M.Body.setAngle(b, a0 + q.a * k);
      M.Body.setVelocity(b, { x: 0, y: 0 });
      M.Body.setAngularVelocity(b, 0);
    });
  });
  if (u < 1) return;
  f.round = null;
  f.turnRest = 120;
  f.airMs = 0;
  const { mirror } = f;
  setLay(f, q.o);
  f.mirror = mirror; // đang giữ joystick: chưa đổi chiều (flipInput)
}
