// Cơ chế riêng của Sale (Kraft Work): nội tại gõ vật bị ghim, Kinetic Punch và bẫy, ghim bộ phận, Kinetic Field, Tap Shot, Pebble Throw.
// Fighter.js và GameScene.js chỉ gọi vào đây. Trạng thái:
// - f.kw (chỉ Sale): dữ liệu thuần, vật bay nhớ bằng id, bục nhớ bằng số thứ tự, để Mandom tua được (saveSale / loadSale);
// - f.pins (ai cũng có): các bộ phận đang bị bẫy ghim chặt;
// - p.tapMs, p.tapAt (trên vật bay): đã gõ được bao lâu, cú gõ gần nhất lúc nào.

import Phaser from 'phaser';
import { S, begin, drawBody, rigOf } from '../figures/core.js';
import { LOOKS } from '../figures/index.js';
import { tintOf } from '../draw.js';
import { FALL_Y } from '../terrain.js';
import { tuned } from '../specials.js';
import { showReach } from '../reach.js';

const M = Phaser.Physics.Matter.Matter;
const Wrap = Phaser.Math.Angle.Wrap;
const clamp = Phaser.Math.Clamp;
const GREEN = 0x4dff7a;
const ARM = 52; // tay Kraft Work dài bấy nhiêu

// ===================== SỐ LIỆU SALE (chỉnh ở đây) =====================
// Đơn vị: ms = mili giây (1000 = 1 giây). damage: máu bị trừ (máu gốc 180). knock: lực hất văng.
// Bản dev: gõ TUNE.sale trong Console để xem và đổi thử ngay trong trận.
export const TUNE = {
  // Kinetic Punch (chiêu thường): Kraft Work đấm theo hướng ngắm. Trúng người thì gây sát thương, trúng vật bay thì ghim nó, trúng đất, tường, bục thì đặt bẫy.
  basic: {
    kind: 'punch', name: 'Kinetic Punch', kinetic: true, // kiểu chiêu và tên: đừng đổi
    damage: 10, // trúng người hay Stand của họ
    knock: 15, // lực đánh bay, bay theo hướng đấm
    lunge: 4, // nhoài tới
    windup: 170, // lấy đà (ms)
    active: 240, // nắm đấm có hiệu lực bấy lâu (ms)
    lag: 320, // thu tay (ms)
    cooldown: 2400,
  },
  // Vật bị ghim rồi được gõ cho bay đi (đạn, thiên thạch, vật của map)
  pin: {
    hits: 1, // số cú gõ nạp lực trước khi bay
    power: 14, // mỗi cú thêm bấy nhiêu sát thương
    maxDamage: 40,
    speed: 22, // tốc độ bay đi
    hold: 10000, // ghim bấy lâu rồi rơi xuống
  },
  // Nội tại: đứng gần vật đang bị ghim thì Kraft Work tự gõ chậm rồi bắn nó vào đối thủ
  tap: {
    range: 180, // từ thân Sale tới mép vật
    total: 1000, // gõ đủ bấy lâu thì bắn
    gap: 250, // mỗi cú gõ cách nhau
  },
  // Bẫy Kinetic Punch: đấm vào đất, tường hay bục
  trap: {
    max: 1, // số bẫy tối đa; đặt thêm thì bẫy cũ nhất mất
    reach: 200, // với tới mặt đất, tường, bục cách Sale bấy nhiêu
    ms: 4000, // bẫy còn bấy lâu
    half: 38, // bẫy rộng mỗi bên
    pinMs: 2000, // bộ phận chạm bẫy bị ghim bấy lâu
  },
  // Pebble Throw: ném sỏi, sỏi khựng giữa trời thành bậc thang
  pebble: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    duration: 480,
    count: 4, // số viên
    stepX: 44, stepY: 26, // bậc sau cách bậc trước (ngang, dọc)
    speed: 14,
    size: 12,
    hold: 20000, // sỏi đứng giữa trời bấy lâu
  },
  // Tap Shot: ghim một viên đạn trước mặt, gõ nạp lực rồi thả
  tapShot: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    damage: 18,
    knock: 12,
    speed: 26,
    taps: 4, // số cú gõ (càng nhiều càng lâu mới bắn)
    gap: 180, // mỗi cú gõ cách nhau
  },
  // Kinetic Field: sóng xanh lan ra, vật bay nào chạm sóng thì bị ghim
  field: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    wind: 160, // lấy đà
    ms: 1000, // sóng bắt vật bay trong bấy lâu
    radius: 240, // sóng lan xa nhất bấy nhiêu
  },
};
// ======================================================================

// Hình ảnh và nhịp động tác (không ảnh hưởng cân bằng)
const RING_GAP = 140;
const RING_LIFE = 440;
const RINGS = 5;
const SHOT_LIFT = 240; // đưa viên đạn từ hông lên trước mặt rồi ghim lại
const THROW_AT = 170;
const THROW_MS = 480;

// Thời gian bận của Kinetic Field và lúc viên đạn Tap Shot bay đi (tính theo TUNE)
export const fieldTotal = () => TUNE.field.wind + TUNE.field.ms + 140;
export const shotFire = () => SHOT_LIFT + TUNE.tapShot.gap * TUNE.tapShot.taps + 40;

export const newKW = () => ({ traps: [], tapId: 0, tapping: false, k: 0, cx: 0, cy: 0, side: 1, phase: -1, fieldFrom: 0, shot: 0, shotFrom: 0, throwFrom: 0 });

// ---------- Lưu và trả lại khi Mandom tua thời gian ----------
const copy = (list) => list.map((t) => ({ ...t }));
export function saveSale(f) {
  return { kw: f.kw && { ...f.kw, traps: copy(f.kw.traps) }, pins: copy(f.pins) };
}
export function loadSale(f, s, shift) {
  const later = (t) => (t ? t + shift : 0);
  const move = (list) => copy(list).map((t) => ({ ...t, until: t.until + shift }));
  f.pins = move(s.pins);
  if (s.kw) f.kw = { ...s.kw, traps: move(s.kw.traps), fieldFrom: later(s.kw.fieldFrom), shotFrom: later(s.kw.shotFrom), throwFrom: later(s.kw.throwFrom) };
}

const byId = (scene, id) => (id ? scene.projectiles.find((p) => p.id === id && !p.dead) : null);

// ---------- Ra chiêu ----------
export function startField(f, now) {
  f.kw.fieldFrom = now;
  f.rootUntil = now + TUNE.field.wind;
}

// Kraft Work lấy viên đạn ở hông đưa lên, ghim nó trước mặt, gõ 4 cú rồi thả (cảnh bắn trúng bụng Mista)
export function startTapShot(f, opp, now, scene) {
  f.rootUntil = now + shotFire();
  const p = scene.spawnProjectile({
    kind: 'bullet', owner: f, x: f.x + f.face * 50, y: f.torso.position.y + 24, vx: 0, vy: 0, r: 5, damage: TUNE.tapShot.damage, knock: TUNE.tapShot.knock,
    holdUntil: now + shotFire(), target: opp, speed: TUNE.tapShot.speed,
  });
  f.kw.shot = p.id;
  f.kw.shotFrom = now;
}

export function startThrow(f, now, release) {
  f.kw.throwFrom = now;
  f.later(now + THROW_AT, (t) => {
    if (f.kw.throwFrom && !f.isStunned(t) && !f.heldBy) release(t);
  });
}

// Sale bị đánh giữa chừng: viên đạn Tap Shot vẫn bị ghim giữa trời, giữ nguyên số cú đã gõ (đứng gần thì nội tại gõ tiếp)
export function interruptSale(f, now) {
  const { kw, scene } = f;
  if (!kw) return;
  kw.throwFrom = 0;
  const p = byId(scene, kw.shot);
  kw.shot = 0;
  if (!p || !p.holdUntil) return;
  const done = clamp(Math.floor((now - kw.shotFrom - SHOT_LIFT) / TUNE.tapShot.gap + 0.5), 0, TUNE.tapShot.taps - 1);
  f.rootUntil = 0;
  scene.pinProjectile(p, f, now, f.char.pinShots.hold, 0);
  p.tapMs = done * TUNE.tap.gap;
}

// ---------- Mỗi khung hình (GameScene gọi sau khi đạn bay và sau khi xét đòn) ----------
export function stepSale(scene, now, dt) {
  for (const f of scene.fighters) {
    if (!f.kw) continue;
    stepShot(f, scene, now);
    stepField(f, scene, now);
    stepTap(f, scene, now, dt);
    stepTraps(f, scene, now);
  }
  for (const f of scene.fighters) stepPins(f, scene, now);
}

// Chỗ tay Kraft Work chạm vào vật: mép vật phía Sale (vật to như thiên thạch khổng lồ cũng tính theo mép)
function contact(f, p) {
  const o = f.torso.position;
  const dx = o.x - p.x;
  const dy = o.y - 30 - p.y;
  const d = Math.hypot(dx, dy) || 1;
  const r = Math.min(p.r + 2, Math.max(0, d - 60)); // đứng lọt vào trong vật to thì gõ ngay trước mặt
  return { x: p.x + (dx / d) * r, y: p.y + (dy / d) * r, gap: d - p.r };
}

function hitTap(scene, p, now, side) {
  p.tapAt = now;
  p.tapSide = side;
}

function stepShot(f, scene, now) {
  const { kw } = f;
  const p = byId(scene, kw.shot);
  if (!p) return;
  const t = now - kw.shotFrom;
  if (t < SHOT_LIFT) {
    // viên đạn đi theo tay từ hông lên trước mặt
    const k = Phaser.Math.Easing.Sine.InOut(t / SHOT_LIFT);
    p.x = f.x + f.face * (50 + 52 * k);
    p.y = f.torso.position.y + 24 - 56 * k - Math.sin(k * Math.PI) * 14;
    p.ang = f.face > 0 ? 0 : Math.PI;
    return;
  }
  const n = Math.floor((t - SHOT_LIFT) / TUNE.tapShot.gap + 0.5); // chạm ở giữa mỗi nhịp
  if (n > (p.taps || 0) && n <= TUNE.tapShot.taps) {
    p.taps = n;
    hitTap(scene, p, now, f.face);
  }
}

function stepField(f, scene, now) {
  const { kw } = f;
  if (!kw.fieldFrom) return;
  const t = now - kw.fieldFrom - TUNE.field.wind;
  if (t > TUNE.field.ms + 140 || f.isStunned(now)) {
    kw.fieldFrom = 0;
    return;
  }
  if (t < 0 || t > TUNE.field.ms) return;
  const R = ringR(t);
  const { x, y } = f.torso.position;
  showReach(scene, { c: [x, y, R], k: 'hit' }); // vật bay chạm vòng này là bị ghim
  for (const p of scene.projectiles) {
    if (p.dead || p.pinned || p.owner === f || p.kind === 'pebble') continue;
    if (Math.hypot(p.x - x, p.y - y) - p.r > R) continue;
    scene.pinProjectile(p, f, now, f.char.pinShots.hold, 0);
    scene.burst(p.x, p.y, Math.min(p.r, 60) + 8, GREEN);
    scene.popText(f, 'LOCK!', '#4dff7a');
  }
}
const ringR = (t) => 24 + (TUNE.field.radius - 24) * Math.sin(clamp(t / RING_LIFE, 0, 1) * Math.PI * 0.5);

// Nội tại: đứng gần vật đang bị ghim (trừ sỏi) thì gõ chậm đủ 1 giây rồi bắn nó vào đối thủ. Bỏ dở thì lần sau gõ tiếp.
function stepTap(f, scene, now, dt) {
  const { kw } = f;
  let p = null;
  const shot = byId(scene, kw.shot);
  const atk = f.attack;
  const free = !scene.over && !f.isStunned(now) && now >= f.staggerUntil && now >= f.busyUntil && !f.heldBy && !f.isFrozen(now) && !(atk && now < atk.start + 260);
  if (scene.reachOn && scene.projectiles.some((q) => !q.dead && q.pinned && q.owner === f && q.kind !== 'pebble')) {
    const o = f.torso.position;
    showReach(scene, { c: [o.x, o.y - 30, TUNE.tap.range], k: 'range' }); // mép vật đang ghim lọt vào vòng này thì Kraft Work tự gõ
  }
  if (shot) p = now - kw.shotFrom >= SHOT_LIFT * 0.5 ? shot : null;
  else if (free) {
    let best = Infinity;
    for (const q of scene.projectiles) {
      if (q.dead || !q.pinned || q.owner !== f || q.kind === 'pebble') continue;
      const { gap } = contact(f, q);
      const d = gap - (q.id === kw.tapId ? 40 : 0); // đang gõ viên nào thì gõ cho xong viên đó
      if (gap < TUNE.tap.range && d < best) {
        best = d;
        p = q;
      }
    }
  }
  kw.tapping = !!p;
  kw.k += ((p ? 1 : 0) - kw.k) * 0.28;
  if (!p) {
    kw.phase = -1;
    if (kw.k < 0.02) kw.k = kw.tapId = 0;
    return;
  }
  kw.tapId = p.id;
  const c = contact(f, p);
  kw.cx = c.x;
  kw.cy = c.y;
  if (Math.abs(c.x - f.x) > 22) kw.side = Math.sign(c.x - f.x);
  else if (kw.k < 0.3) kw.side = f.face;
  if (shot) {
    const t = now - kw.shotFrom - SHOT_LIFT;
    kw.phase = t < 0 || t > TUNE.tapShot.gap * TUNE.tapShot.taps ? -1 : (t / TUNE.tapShot.gap) % 1;
    return;
  }
  const was = p.tapMs || 0;
  const is = (p.tapMs = was + (kw.k > 0.6 ? dt : 0)); // Stand ra tới nơi rồi mới gõ
  kw.phase = (is / TUNE.tap.gap) % 1;
  p.pinUntil = Math.max(p.pinUntil, now + 300);
  const beat = (t) => Math.floor(t / TUNE.tap.gap + 0.5);
  if (beat(is) > beat(was)) hitTap(scene, p, now, kw.side);
  if (is < TUNE.tap.total) return;
  p.tapMs = 0;
  p.energy += 1;
  scene.firePinned(p, f);
  scene.burst(p.x, p.y, Math.min(p.r, 50) + 14, 0xffe36b);
}

// ---------- Kinetic Punch: bẫy ----------

// Mặt đất, tường hay bục đầu tiên nằm trên hướng ngắm, trong tầm tay. Trả về điểm chạm và pháp tuyến hướng ra ngoài, hoặc null
export function findSurface(f, aim, reach = TUNE.trap.reach) {
  // Đấm ngang thì dò ngang vai, ngang hông rồi sát chân, để vách thấp bên cạnh cũng chạm được;
  // đối thủ đang ở ngay phía đó thì chỉ đấm thẳng, không chúi xuống vách
  const o = f.opponent;
  const foe = o && (o.x - f.x) * aim.x > 0 && Math.abs(o.x - f.x) < reach + 40;
  for (const from of Math.abs(aim.y) < 0.5 && !foe ? [-28, 36, 84] : [-28]) {
    const s = castRay(f, aim, from, reach);
    if (s) return s;
  }
  return null;
}
function castRay(f, aim, from, reach) {
  const T = f.scene.terrain;
  const o = f.torso.position;
  let x = o.x;
  let y = o.y + from;
  for (let d = 0; d <= reach; d += 4) {
    const nx = o.x + aim.x * d;
    const ny = o.y + from + aim.y * d;
    if (nx <= 0 || nx >= T.w) return { x: nx <= 0 ? 0 : T.w, y: ny, nx: nx <= 0 ? 1 : -1, ny: 0, plat: -1 };
    for (let i = 0; i < T.plats.length; i++) {
      const p = T.plats[i];
      if (p.active && Math.abs(nx - p.x) <= p.w / 2 && (y - p.y) * (ny - p.y) <= 0 && y !== ny) return { x: nx, y: p.y, nx: 0, ny: -1, plat: i };
    }
    const h = T.h(nx);
    if (h < FALL_Y && ny >= h) {
      if (ny - h > 12 && Math.abs(aim.x) > 0.05) {
        const g = T.ground.find(([gx], i) => i && T.ground[i - 1][0] === gx && (gx - x) * (gx - nx) <= 0);
        return { x: g ? g[0] : nx, y: ny, nx: -Math.sign(aim.x), ny: 0, plat: -1 }; // vách đứng
      }
      const slope = clamp((T.h(nx + 2) - T.h(nx - 2)) / 4, -1.5, 1.5);
      const l = Math.hypot(slope, 1);
      return { x: nx, y: h, nx: slope / l, ny: -1 / l, plat: -1 };
    }
    x = nx;
    y = ny;
  }
  return null;
}

// Cú Kinetic Punch đang ra nhắm vào bề mặt nào (tính một lần lúc đấm ra), chỉ theo hướng ngắm; null: đấm vào khoảng không.
export function punchSpot(f, atk) {
  if (atk.spot === undefined) atk.spot = findSurface(f, atk.aim);
  return atk.spot;
}

// Nắm đấm chạm tới bề mặt: đặt bẫy ở đó, quá số bẫy cho phép thì bẫy cũ mất. Không hiện dấu hiệu gì.
export function placeTrap(f, fist, atk, now) {
  if (!atk.spot || fist.ext < 0.95) return;
  atk.spent = true;
  f.kw.traps = [...f.kw.traps, { ...atk.spot, until: now + TUNE.trap.ms }].slice(-TUNE.trap.max);
}

// Phần nhỏ có thể dính bẫy: bàn chân, bàn tay (đầu mút cẳng chân, cẳng tay), đầu. Tên khúc vật lý, điểm chạm, bán kính
function touchPoints(o) {
  const p = o.pose();
  return [
    ['lLegL', p.footL, 4], ['lLegR', p.footR, 4], ['lArmL', p.handL, 5], ['lArmR', p.handR, 5], ['head', p.head, 16],
  ];
}

// Bục di chuyển thì bẫy (và bộ phận bị ghim) đi theo
function ride(t, scene) {
  const p = t.plat >= 0 && scene.terrain.plats[t.plat];
  if (!p) return true;
  t.x += p.dx;
  t.y += p.dy;
  return p.active;
}

function stepTraps(f, scene, now) {
  const { kw } = f;
  if (!kw.traps.length) return;
  kw.traps = kw.traps.filter((t) => ride(t, scene) && now < t.until);
  if (scene.reachOn) {
    // Bẫy vô hình: tay, chân, đầu lọt vào dải này là bị ghim
    for (const t of kw.traps) {
      const tx = -t.ny;
      const ty = t.nx;
      const h = TUNE.trap.half;
      const at = (a, n) => ({ x: t.x + tx * a + t.nx * n, y: t.y + ty * a + t.ny * n });
      showReach(scene, { poly: [at(-h, -18), at(h, -18), at(h, 10), at(-h, 10)], k: 'trap' });
    }
  }
  const o = f.opponent;
  if (!o || o.hp <= 0 || scene.over || o.pins.length) return; // đang dính một chỗ rồi thì thôi
  kw.traps = kw.traps.filter((t) => {
    // Mỗi bẫy chỉ bắt đúng một phần chạm vào (gần tâm bẫy nhất), bắt xong thì hết
    let hit = null;
    for (const [part, q, r] of touchPoints(o)) {
      const dx = q.x - t.x;
      const dy = q.y - t.y;
      const out = dx * t.nx + dy * t.ny; // cách bề mặt
      const along = Math.abs(dy * t.nx - dx * t.ny);
      if (out > r + 5 || out < -18 || along > TUNE.trap.half) continue;
      if (!hit || along < hit.along) hit = { part, q, along };
    }
    if (!hit) return true;
    pin(o, hit.part, hit.q, t.plat, now);
    scene.burst(hit.q.x, hit.q.y, 16, GREEN);
    scene.popText(o, 'LOCKED!', '#4dff7a');
    return false;
  });
}

// ---------- Ghim bộ phận (như bàn tay Mista dính vào tay nắm xe tải, cả người vẫn vùng vẫy) ----------
// Bàn chân (bàn tay) dính chặt thì cả cẳng chân (cẳng tay) kẹt cứng, giữ nguyên góc lúc dính. Phần còn lại vẫn cố đi được:
// hông (vai) nhoài qua lại quanh gối (khuỷu) đang kẹt, chân kia vẫn bước. Không quay người được (face trong Fighter).
const STRAIN = 0.26; // nhoài về phía đang đẩy bao xa (góc của đùi hay bắp tay)
const SHAKE = 0.4; // lắc qua lắc lại thêm bấy nhiêu
const SHAKE_MS = 330; // một lần lắc
const upper = (part) => (part === 'head' ? null : 'u' + part.slice(1));
const along = (a, l) => ({ x: -Math.sin(a) * l, y: Math.cos(a) * l }); // từ đầu trên tới đầu dưới của một khúc
export const freeLimb = (f, limb, side) => {
  const other = side === 'L' ? 'R' : 'L';
  return f.pins.some((n) => n.part === limb + side) ? other : side;
};

function pin(o, part, at, plat, now) {
  const b = o[part];
  const up = upper(part);
  o.pins.push({ part, x: at.x, y: at.y, angle: b.angle, up: up ? Wrap(o[up].angle) : 0, base: part.startsWith('lArm') ? Wrap(o[up].angle) : 0, plat, until: now + TUNE.trap.pinMs });
  o.climbUntil = 0;
}

export function releasePins(f) {
  for (const n of f.pins) free(f, n);
  f.pins = [];
}
function free(f, n) {
  for (const k of [n.part, upper(n.part)]) {
    const b = k && f[k];
    if (!b) continue;
    if (b.isStatic && !f.frozenUntil) M.Body.setStatic(b, false);
    M.Body.setVelocity(b, { x: 0, y: 0 });
    M.Body.setAngularVelocity(b, 0);
  }
}
function fix(b, x, y, angle) {
  if (!b.isStatic) M.Body.setStatic(b, true);
  M.Body.setPosition(b, { x, y });
  M.Body.setAngle(b, angle);
  M.Body.setVelocity(b, { x: 0, y: 0 });
  M.Body.setAngularVelocity(b, 0);
}

function stepPins(f, scene, now) {
  if (!f.pins.length) return;
  f.pins = f.pins.filter((n) => {
    if (ride(n, scene) && now < n.until) return true;
    free(f, n);
    return false;
  });
  const T = f.torso;
  for (const n of f.pins) {
    const b = f[n.part];
    if (n.part === 'head') {
      fix(b, n.x, n.y, n.angle);
      continue;
    }
    const u = f[upper(n.part)];
    const lo = along(n.angle, b.len);
    const mid = { x: n.x - lo.x, y: n.y - lo.y }; // gối hay khuỷu
    const k = n.part.startsWith('lLeg') ? 30 : -26; // từ tâm thân xuống hông, hoặc lên vai
    const out = f.isStunned(now);
    const pull = out || now < f.rootUntil ? 0 : f.runDir; // đang cố đi về phía nào
    const beat = (now / SHAKE_MS) * Math.PI * 2;
    let w = 0;
    if (out) {
      // Bị đánh văng: thân văng theo đà, đùi (bắp tay) quay quanh chỗ kẹt
      const q = { x: T.position.x - Math.sin(T.angle) * k, y: T.position.y + Math.cos(T.angle) * k };
      w = clamp(Wrap(Math.atan2(q.x - mid.x, mid.y - q.y) - n.up), -0.15, 0.15);
      if (Math.abs(n.up + w - n.base) > 1.9) w = 0;
      n.up += w;
    } else {
      // Còn tỉnh: đẩy joystick thì giằng, lắc lắc cho thoát ra; thả ra thì về lại thế đứng
      const to = pull * (Math.cos(n.base) < 0 ? -1 : 1) * (STRAIN + SHAKE * Math.sin(beat));
      n.up += clamp((n.base + to - n.up) * (pull ? 0.34 : 0.16), -0.2, 0.2);
    }
    const hi = along(n.up, u.len);
    const J = { x: mid.x - hi.x, y: mid.y - hi.y }; // hông hay vai
    fix(b, n.x - lo.x / 2, n.y - lo.y / 2, n.angle);
    fix(u, mid.x - hi.x / 2, mid.y - hi.y / 2, n.up);
    if (T.isStatic) continue;
    // Thân xoay quanh khớp J như con lắc
    const a = clamp(Wrap(T.angle), out ? -1.7 : -0.95, out ? 1.7 : 0.95);
    const r = { x: Math.sin(a) * k, y: -Math.cos(a) * k }; // từ khớp tới tâm thân
    const v = T.velocity;
    // Thân lắc trễ hơn hông một nhịp, nên cả người uốn qua uốn lại
    const spin = pull ? clamp((pull * (0.16 + 0.34 * Math.sin(beat - 1.1)) - a) * 0.3, -0.12, 0.12) : clamp((T.angularVelocity + (r.x * v.y - r.y * v.x) / (k * k)) / 2, -0.3, 0.3);
    const move = { x: J.x + r.x - T.position.x, y: J.y + r.y - T.position.y };
    M.Body.translate(T, move);
    M.Body.setAngle(T, a);
    M.Body.translate(f.head, move);
    M.Body.setVelocity(T, { x: -spin * r.y + Math.cos(n.up) * w * u.len, y: spin * r.x + Math.sin(n.up) * w * u.len });
    M.Body.setAngularVelocity(T, spin);
  }
}

// ---------- Tư thế Kraft Work ----------
const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });

// Chỗ Stand đứng khi đang gõ: bay tới sát vật, nhưng không rời Sale quá xa (b: chỗ đứng thường)
export function tapBase(f, b) {
  const { kw } = f;
  if (!kw || kw.k < 0.02) return b;
  const o = f.torso.position;
  const x = o.x + clamp(kw.cx - kw.side * 48 - o.x, -135, 135);
  const y = clamp(kw.cy - 12, o.y - 130, o.y - 10);
  return mix(b, { x, y }, kw.k);
}

// Cú Kinetic Punch chạm vào bề mặt: cả Stand nhoài tới, hạ thấp người nếu chạm xuống đất
export function touchPlan(spot, sh, ext) {
  const dx = spot.x - sh.x;
  const dy = spot.y - sh.y;
  const d = Math.hypot(dx, dy) || 1;
  const reach = d * (0.15 + 0.85 * ext);
  const arm = Math.min(reach, ARM * (0.45 + 0.5 * ext));
  const u = { x: dx / d, y: dy / d };
  return { dash: { x: u.x * (reach - arm), y: u.y * (reach - arm) }, shoulder: { x: sh.x + u.x * (reach - arm), y: sh.y + u.y * (reach - arm) }, fist: { x: sh.x + u.x * reach, y: sh.y + u.y * reach } };
}

// Kinetic Punch dồn cả người: vặn mình ngả ra sau kéo nắm đấm tới sau lưng, rồi bung ra, ngực lao theo nắm đấm, tay kia giật về hông,
// chân sau đạp duỗi, chân trước khuỵu. Nắm đấm lúc đang đấm nằm đúng chỗ tính trúng (standPunch), ở đây không đổi.
function posePunch(me, pose, x, y, f, now, elbowAt) {
  const atk = me.attack;
  const t = now - atk.start;
  if (t > 260) return;
  const u = atk.aim;
  const arm = atk.arm;
  const other = arm === 'L' ? 'R' : 'L';
  const front = f > 0 ? 'R' : 'L';
  const back = front === 'R' ? 'L' : 'R';
  const reach = (s, from, to) => {
    pose['elbow' + s] = elbowAt(from, to, ARM / 2, ARM / 2, f);
    pose['hand' + s] = to;
  };
  const legs = (kf, ff, kb, fb, k) => {
    const h = pose.hip;
    const set = (key, dx, dy) => { pose[key] = mix(pose[key], { x: h.x + f * dx, y: h.y + dy }, k); };
    set('knee' + front, ...kf);
    set('foot' + front, ...ff);
    set('knee' + back, ...kb);
    set('foot' + back, ...fb);
  };
  if (t < 0) {
    // Lấy đà: kéo nhanh rồi ghì lại ở điểm xa nhất, rung nhẹ vì dồn sức
    const k = 1 - (1 - clamp(1 + t / Math.max(1, atk.windup), 0, 1)) ** 2.4;
    const shake = k > 0.85 ? Math.sin(now * 0.9) * 1.6 : 0;
    const n = { x: x - u.x * 20 * k + shake, y: y - u.y * 8 * k + 5 * k };
    pose.neck = n;
    pose.head = { x: n.x + f * 4 * k, y: n.y - 23 };
    pose.hip = { x: x + f * 5 * k, y: y + 56 + 5 * k };
    legs([18, 20], [15, 50], [-14, 24], [-34, 49], k);
    const sh = { x: n.x, y: n.y + 8 };
    reach(arm, sh, mix(pose['hand' + arm], { x: sh.x - u.x * 40 - f * 4, y: sh.y - u.y * 30 + 12 }, k));
    reach(other, sh, mix(pose['hand' + other], { x: sh.x + u.x * 40 + f * 4, y: sh.y + u.y * 40 - 4 }, k)); // tay trước chỉ hướng sắp đấm
    return;
  }
  const fist = pose['hand' + arm];
  const k = clamp(t / 45, 0, 1) * (1 - clamp((t - 195) / 65, 0, 1));
  const n = { x: x + u.x * 15 * k, y: y + u.y * 8 * k + 5 * k };
  pose.neck = n;
  pose.head = { x: n.x + u.x * 9 * k, y: n.y - 23 + 3 * k };
  pose.hip = { x: x - f * 3 - u.x * 14 * k, y: y + 56 + 4 * k };
  legs([24, 18], [24, 49], [-22, 20], [-50, 42], k);
  const sh = { x: n.x + f * 2, y: n.y + 8 };
  reach(arm, sh, fist);
  reach(other, sh, { x: n.x - f * 20 * k + f * 14 * (1 - k), y: n.y + 34 }); // giật về hông
}

// Vệt đấm: hình nêm thuôn từ sau vai tới nắm đấm, vài vạch gió song song, quầng sáng ở nắm đấm
export function drawPunchTrail(g, me, now) {
  const atk = me.attack;
  if (!atk || !atk.kinetic) return;
  const t = now - atk.start;
  if (t < 0) {
    // dồn lực: quầng xanh co dần vào nắm đấm
    const k = clamp(1 + t / Math.max(1, atk.windup), 0, 1);
    const h = me.standPose(now)['hand' + atk.arm];
    g.lineStyle(2.5, GREEN, 0.7 * k);
    g.strokeCircle(h.x, h.y, 34 - 22 * k);
    return;
  }
  const fist = me.standFist(now);
  if (!fist || t > 190) return;
  const fade = 1 - t / 190;
  const dx = fist.x - fist.from.x;
  const dy = fist.y - fist.from.y;
  const d = Math.hypot(dx, dy) || 1;
  const u = { x: dx / d, y: dy / d };
  const at = (a, b) => ({ x: fist.x + u.x * a - u.y * b, y: fist.y + u.y * a + u.x * b });
  const tail = -(d + 46);
  for (const [w, c, a] of [[21, GREEN, 0.4], [11, 0xffffff, 0.6]]) {
    g.fillStyle(c, a * fade);
    g.fillPoints([at(tail, 0), at(-14, -w), at(4, -w * 0.8), at(16, 0), at(4, w * 0.8), at(-14, w)], true);
  }
  g.lineStyle(2.5, 0xffffff, 0.7 * fade);
  for (const [b, a0, a1] of [[-32, -100, -26], [29, -120, -40], [-44, -70, -20], [42, -80, -10]]) {
    const p = at(a0, b);
    const q = at(a1, b * 0.8);
    g.lineBetween(p.x, p.y, q.x, q.y);
  }
}

// Sửa tư thế pose (cổ ở x, y; quay mặt f) theo việc Kraft Work đang làm. elbowAt: hàm gập khuỷu của Fighter
export function poseSale(me, pose, x, y, f, now, elbowAt) {
  const { kw } = me;
  if (!kw) return;
  const near = f > 0 ? 'R' : 'L';
  const far = near === 'R' ? 'L' : 'R';
  const hand = (s, h, drop = 8) => {
    pose['elbow' + s] = elbowAt({ x: x + f * 4, y: y + drop }, h, ARM / 2 + 2, ARM / 2 + 2, f);
    pose['hand' + s] = h;
  };

  const atk = me.attack;
  if (atk && atk.kinetic) posePunch(me, pose, x, y, f, now, elbowAt);
  if (atk && atk.melee && atk.spot && now >= atk.start) {
    // Thấp hơn chỗ đứng: quỳ một gối, bàn chân không lún xuống đất
    const floor = Math.max(me.floorY, atk.spot.ny < -0.5 ? atk.spot.y : 0);
    const low = clamp((y + 116 - floor) / 50, 0, 1);
    if (low > 0) {
      const set = (k, p) => { pose[k] = mix(pose[k], p, low); };
      set('hip', { x: x - f * 34, y: Math.min(y + 44, floor - 32) });
      set('kneeR', { x: x - f * 2, y: floor - 34 });
      set('footR', { x: x - f * 8, y: floor - 4 });
      set('kneeL', { x: x - f * 40, y: floor - 6 });
      set('footL', { x: x - f * 72, y: floor - 4 });
    }
    return;
  }

  if (kw.fieldFrom) {
    // Kinetic Field: bắt chéo tay trước ngực lấy đà, bung hai tay ra, mỗi làn sóng lại đẩy ra một nhịp, rồi hạ tay
    const t = now - kw.fieldFrom;
    if (t < TUNE.field.wind) {
      const k = Math.min(1, t / 100);
      hand(near, mix(pose['hand' + near], { x: x + f * 20, y: y + 2 }, k));
      hand(far, mix(pose['hand' + far], { x: x + f * 2, y: y + 6 }, k));
      pose.hip.x -= f * 4 * k;
      pose.head.y += 4 * k;
    } else {
      const open = clamp((t - TUNE.field.wind) / 80, 0, 1) * (1 - clamp((t - TUNE.field.wind - TUNE.field.ms) / 140, 0, 1));
      const beat = 1 - (((t - TUNE.field.wind) % RING_GAP) / RING_GAP) * 0.18;
      hand(near, { x: x + f * (20 + 34 * open * beat), y: y + 4 - 16 * open });
      hand(far, { x: x - f * (44 * open * beat - 10), y: y + 6 - 10 * open });
      pose.head.x -= f * 3 * open;
    }
    return;
  }

  if (kw.throwFrom && now < kw.throwFrom + THROW_MS) {
    // Pebble Throw: kéo tay xuống thấp ra sau, vung thốc lên phía trước, rồi thả tay về
    const t = now - kw.throwFrom;
    const back = { x: x - f * 40, y: y + 40 };
    const out = { x: x + f * 50, y: y - 10 };
    const rest = pose['hand' + near];
    let h;
    if (t < THROW_AT - 60) h = mix(rest, back, Math.sin((t / (THROW_AT - 60)) * Math.PI * 0.5));
    else if (t < THROW_AT + 50) {
      const k = (t - THROW_AT + 60) / 110;
      h = mix(back, out, k);
      h.y += Math.sin(k * Math.PI) * 18;
    } else h = mix(out, rest, clamp((t - THROW_AT - 150) / (THROW_MS - THROW_AT - 150), 0, 1));
    hand(near, h);
    const lean = t < THROW_AT - 60 ? -5 : 5;
    pose.head.x += f * lean;
    return;
  }

  const shotT = kw.shot ? now - kw.shotFrom : -1;
  if (shotT >= 0 && shotT < SHOT_LIFT) {
    const p = byId(me.scene, kw.shot);
    if (p) hand(near, { x: p.x - f * 4, y: p.y + 2 }); // kẹp viên đạn đưa lên
    return;
  }

  if (kw.k < 0.1) return;
  // Gõ: rụt bàn tay về, gõ nhanh vào vật, giữ một chút, nhấc ra. Tay kia đỡ phía dưới.
  const u = kw.phase;
  let gap = 12;
  if (u >= 0) {
    if (u < 0.36) gap = 10 + 20 * Math.sin((u / 0.36) * Math.PI * 0.5);
    else if (u < 0.5) gap = 30 * (1 - (u - 0.36) / 0.14);
    else if (u < 0.64) gap = 0;
    else gap = 10 * ((u - 0.64) / 0.36);
  }
  const press = u >= 0.44 && u < 0.7 ? 1 : 0;
  hand(near, mix(pose['hand' + near], { x: kw.cx - f * gap, y: kw.cy - gap * 0.45 }, kw.k));
  hand(far, mix(pose['hand' + far], { x: kw.cx - f * 16, y: kw.cy + 24 }, kw.k), 14);
  pose.head.x += f * (press ? 4 : gap > 20 ? -3 : 0);
  pose.head.y += press ? 2 : 0;
}

// ---------- Hiệu ứng ----------

// Vòng sóng Kinetic Field: mỗi vòng sinh ra từ người Sale, to dần rồi tan
export function drawField(g, scene, now) {
  for (const f of scene.fighters) {
    if (!f.kw?.fieldFrom) continue;
    const t = now - f.kw.fieldFrom - TUNE.field.wind;
    const { x, y } = f.torso.position;
    for (let i = 0; i < RINGS; i++) {
      const a = t - i * RING_GAP;
      if (a < 0 || a > RING_LIFE) continue;
      const k = a / RING_LIFE;
      const r = ringR(a);
      g.fillStyle(GREEN, 0.1 * (1 - k));
      g.fillCircle(x, y, r);
      g.lineStyle(12 * (1 - k) + 2, GREEN, 0.35 * (1 - k * 0.8));
      g.strokeCircle(x, y, r);
      g.lineStyle(4 * (1 - k) + 1.5, 0xd8ffe2, 0.95 * (1 - k * 0.8));
      g.strokeCircle(x, y, r);
    }
  }
}

// Vật đang được gõ: đã nạp bao nhiêu phần (0..1), và độ giật của cú gõ vừa rồi (1 rồi tắt dần)
export const tapCharge = (p) => Math.max((p.taps || 0) / TUNE.tapShot.taps, (p.tapMs || 0) / TUNE.tap.total);
export const tapPulse = (p, now) => (p.tapAt ? clamp(1 - (now - p.tapAt) / 130, 0, 1) : 0);

// Năng lượng vàng toé nhọn ở chỗ ngón tay gõ vào (như anime), và vài vạch nhịp "gõ" hai bên
export function drawTap(g, p, now) {
  const k = tapPulse(p, now);
  if (!k) return;
  const s = p.tapSide || 1;
  const x = p.x - s * Math.min(p.r, 400);
  const c = tapCharge(p);
  const R = (20 + 16 * c) * (1.25 - 0.45 * k);
  for (const [col, q, a] of [[0xffd84a, 1, 0.9 * k], [0xfff8cf, 0.58, k]]) {
    const pts = [];
    for (let i = 0; i < 18; i++) {
      const r = R * q * (i % 2 ? 0.45 : 0.8 + 0.35 * Math.abs(Math.sin(i * 2.3 + (p.id || 0))));
      pts.push({ x: x + Math.cos((i * Math.PI) / 9) * r, y: p.y + Math.sin((i * Math.PI) / 9) * r });
    }
    g.fillStyle(col, a);
    g.fillPoints(pts, true);
  }
  g.lineStyle(3, 0xffffff, k);
  for (const a of [-2.2, -1.57, -0.94]) {
    const r = R + 5 + (1 - k) * 10;
    g.lineBetween(x + Math.cos(a) * r, p.y + Math.sin(a) * r, x + Math.cos(a) * (r + 9), p.y + Math.sin(a) * (r + 9));
  }
}

// Vẽ người có bàn tay, bàn chân hay đầu bị ghim: đúng phần đó phủ xanh và có viền xanh, phần còn lại (cả cẳng tay, cẳng chân) màu thường.
// Mỗi khung toạ độ của phần bị ghim bật cờ khi được dùng; màu đổ ra ngay sau đó thì đổi theo cờ.
const HAND = '-7.3,90! 7.3,90! 7.2,100 5.2,118 0,126.5 -5.2,118 -7.2,100';
export function drawPinned(g, p, look, pins) {
  const fig = LOOKS[look.sn];
  if (!fig) return;
  let on = false;
  const caps = []; // bàn tay là đầu ống của cẳng tay, không có hình riêng: phủ thêm một chóp xanh lên đó
  const tag = (m, v) => (x, y) => {
    on = v;
    return m(x, y);
  };
  const back = p.face >= 0 ? 'L' : 'R';
  const has = (part) => pins.some((n) => n.part === part);
  const rig = () => {
    const R = rigOf(p, fig);
    const limb = (a, part, side) => {
      const v = has(part + side);
      if (v && a.W) caps.push(a.L);
      return { ...a, U: tag(a.U, false), L: tag(a.L, false), ...(a.W ? { W: tag(a.W, v) } : { F: tag(a.F, v) }) };
    };
    const front = back === 'L' ? 'R' : 'L';
    return {
      ...R, T: tag(R.T, false), H: tag(R.H, has('head')),
      armB: limb(R.armB, 'lArm', back), armF: limb(R.armF, 'lArm', front), legB: limb(R.legB, 'lLeg', back), legF: limb(R.legF, 'lLeg', front),
    };
  };
  const paint = () => {
    on = false;
    caps.length = 0;
    if (fig.draw) fig.draw(rig());
    else drawBody(rig(), fig);
    for (const L of caps) S(tag(L, true), HAND, '#f0c8a0', 0.25);
  };
  const { fillStyle, lineStyle } = g;
  begin(g, p.hip.x, p.face, 1, GREEN, 5);
  g.fillStyle = (c, a) => fillStyle.call(g, c, on ? a : 0);
  g.lineStyle = (w, c, a) => lineStyle.call(g, w, c, on ? a : 0);
  paint();
  begin(g, p.hip.x, p.face);
  g.fillStyle = (c, a) => fillStyle.call(g, on ? tintOf(c, GREEN) : c, a);
  g.lineStyle = (w, c, a) => lineStyle.call(g, w, on ? tintOf(c, GREEN) : c, a);
  paint();
  g.fillStyle = fillStyle;
  g.lineStyle = lineStyle;
}

// ---------- Máy điều khiển Sale ----------
const unit = (x, y) => {
  const l = Math.hypot(x, y) || 1;
  return { x: x / l, y: y / l };
};
// Trả về { move } muốn đi, { basic, aim } ra Kinetic Punch, { hold } nên giữ chiêu đặc biệt ngay, { wait } đừng tung vội; null nếu đánh như thường
export function saleAdvice(me, foe, now, scene) {
  const { kw } = me;
  if (!kw) return null;
  const o = me.torso.position;
  let threat = null;
  let pinned = null;
  let near = 620;
  for (const p of scene.projectiles) {
    if (p.dead || p.kind === 'pebble') continue;
    const d = Math.hypot(p.x - o.x, p.y - o.y) - p.r;
    if (p.owner === foe && !p.pinned && !p.holdUntil) {
      if ((!threat || d < threat.d) && (p.x - o.x) * p.vx + (p.y - o.y) * p.vy < 0) threat = { p, d };
    } else if (p.owner === me && p.pinned && d < near && Math.abs(p.y - o.y) - p.r < 190) {
      near = d;
      pinned = p;
    }
  }
  const out = {};
  const ready = me.basicReady(now) >= 1 && now >= me.cooldownUntil;
  const gap = Math.abs(foe.x - me.x);
  if (me.special?.name === 'Kinetic Field') {
    // Để dành cho lúc có đạn bay: đối thủ vừa gọi thiên thạch, hoặc là tay súng sắp bắn được
    if ((threat && threat.d < 900) || (foe.char.basic.kind === 'shot' && foe.basicReadyAt - now < 700) || foe.attack?.call) out.hold = true;
    else out.wait = true;
  } else if (me.special?.name === 'Pebble Throw' && gap > 260) out.hold = true; // ném sỏi chắn giữa hai người rồi bốc chiêu khác
  const toFoe = me.aimAt(foe);
  // Đấm vào viên đang lao tới cho nó dừng lại
  // (tính cả lúc lấy đà), mỗi viên có lúc phản ứng không kịp
  if (threat && ready && threat.d < 60 + Math.hypot(threat.p.vx, threat.p.vy) * 17 && threat.p.id !== kw.saw) {
    kw.saw = threat.p.id;
    if (Math.random() < 0.65) return { ...out, basic: true, aim: unit(threat.p.x - o.x, threat.p.y - o.y + 28) };
  }
  // Thấy đối thủ ngắm súng từ xa: có lúc đoán đúng lúc súng nổ mà đấm đón viên đạn
  if (ready && foe.drawAt && foe.drawAt !== kw.seen && now - foe.drawAt > 600) {
    kw.seen = foe.drawAt;
    if (Math.random() < 0.55) return { ...out, basic: true, aim: toFoe };
  }
  if (pinned && gap > 90) {
    // Đứng lại bên vật đang bị ghim cho Kraft Work gõ
    const dx = pinned.x - o.x;
    return { ...out, move: near > TUNE.tap.range - 35 ? Math.sign(dx) : 0, stay: true };
  }
  const s = Math.sign(foe.x - me.x) || 1;
  const held = foe.pins.length && Math.max(...foe.pins.map((n) => n.until)) - now;
  if (me.special?.name === 'Tap Shot' && (held || gap > 200)) out.hold = true;
  const set = kw.traps.some((t) => Math.abs(t.x - foe.x) < 110);
  if (ready && !set && me.floorY - o.y < 125 && !(held > 350) && gap < 430 && Math.random() < 0.03) {
    // Đặt bẫy: đối thủ ở gần thì ngay dưới chân họ, còn xa thì trước đường họ đi tới
    const dx = Math.max(40, Math.min(gap, 135));
    if (!scene.terrain.isPit(me.x + s * dx)) return { ...out, basic: true, aim: unit(s * dx, me.floorY - o.y + 28) };
  }
  // Đối thủ đang bị ghim: trong tầm thì đấm, chưa đấm được thì lùi ra khỏi tầm tay họ
  if (held && ready && gap < 170) return { ...out, basic: true, aim: toFoe };
  if (held && gap < 230) return { ...out, move: -s, stay: true };
  // Chưa đấm được mà đối thủ áp sát, sắp ra đòn: có lúc lùi ra
  if (!ready && gap < 190 && foe.basicReadyAt - now < 150 && Math.random() < 0.1) return { ...out, move: -s, stay: true };
  return out;
}

// ===================== KHAI BÁO NHÂN VẬT =====================
// Tên, Stand, hình vẽ, chiêu thường và bộ chiêu đặc biệt. characters.js chỉ gom danh sách các nhân vật.
// ---------- Sale — Kraft Work ----------
// Stand điều khiển động năng: hút hết động năng của vật (hay người) nó chạm vào, ghim chặt giữa không trung,
// rồi gõ nhẹ nhiều lần để nạp lại năng lượng và thả ra cùng lúc (trận Sale đấu Mista trên xe tải, Capri).
const sale = {
  id: 'sale',
  tune: TUNE, // số liệu ở đầu file; trang design/chinh-so.html đọc và ghi khối này
  name: 'Sale',
  stand: 'Kraft Work',
  standColor: 0x4dff7a,
  // Lối chơi: ghim vật bay giữa không trung rồi gõ cho nó bay vào đối thủ. Đứng gần vật bị ghim thì Kraft Work tự gõ chậm
  // 1 giây rồi bắn (nội tại, xem moves/sale.js); Kinetic Punch đấm vào thì bắn ngay.
  // Hết thời gian ghim thì vật mất hết động năng, rơi xuống (rơi trúng người thì gây sát thương nhỏ).
  pinShots: TUNE.pin,
  standMelee: true, // Kraft Work là Stand cận chiến: Stand ra đánh và đỡ thay Sale
  // Người gầy, tóc cam dựng nhọn, áo trắng, quần xanh lá đậm, cổ tay hình sao vàng
  look: { sn: 'sale' }, // hình vẽ trong src/sticknodes.js
  standLook: { sn: 'kraftWork', aura: 0x4dff7a },
  // Tay Stand dài gần gấp đôi tay người nên đòn nhẹ hơn và chậm hơn một chút
  // Kinetic Punch: Kraft Work đấm theo hướng ngắm, chạm gì trước thì tính cái đó (một cú một tác dụng): người hay Stand thì mất máu,
  // đạn/thiên thạch thì ghim lại, đất, tường hay bục thì thành bẫy vô hình 4 giây (như bàn tay Mista dính vào tay nắm xe tải)
  basic: TUNE.basic,
  specials: [
    tuned(TUNE.pebble, {
      name: 'Pebble Throw',
      run(f, opp, now, scene) {
        // Kraft Work ném thấp 4 viên sỏi dẹt; mỗi viên bay tới chỗ định sẵn thì khựng lại giữa trời (ghim trễ, như truyện),
        // xếp thành một hàng thẳng chéo lên làm bậc thang cho Sale leo (như cảnh Sale ghim sỏi bên đường để leo lại lên xe).
        // Sỏi không làm gì ai chạm vào, chỉ Sale đứng lên được; không gõ được.
        const aim = f.aimInput;
        const side = (aim && Math.abs(aim.x) > 0.3 ? Math.sign(aim.x) : 0) || f.face;
        f.face = side;
        startThrow(f, now, () => {
          const x = f.x + side * 70;
          const y = f.torso.position.y - 10;
          const P = TUNE.pebble;
          for (let i = 0; i < P.count; i++) {
            const to = { x: f.x + side * (70 + i * P.stepX), y: f.floorY - 20 - i * P.stepY };
            const dx = to.x - x;
            const dy = to.y - y;
            const len = Math.hypot(dx, dy) || 1;
            const speed = P.speed;
            scene.spawnProjectile({
              kind: 'pebble', owner: f, x, y, vx: (dx / len) * speed, vy: (dy / len) * speed, r: P.size,
              harmless: true, stopAt: to, pinHold: P.hold, seed: Math.random() * 1000 + i,
            });
          }
          scene.burst(x, y, 12, f.char.standColor);
        });
      },
    }),
    tuned(TUNE.tapShot, {
      name: 'Tap Shot',
      get duration() {
        return shotFire() + 150;
      },
      run(f, opp, now, scene) {
        // Kraft Work đưa một viên đạn lên ghim trước mặt, gõ 4 cú nạp lực rồi thả ra (cảnh bắn trúng bụng Mista).
        // Sale bị đánh giữa chừng thì viên đạn vẫn bị ghim giữa trời, quay lại đứng gần là gõ tiếp.
        startTapShot(f, opp, now, scene);
      },
    }),
    tuned(TUNE.field, {
      name: 'Kinetic Field',
      get duration() {
        return fieldTotal();
      },
      run(f, opp, now) {
        // Các vòng sóng xanh lan ra từ người Sale trong 1 giây; vật bay nào chạm sóng thì bị ghim lại, thành của Sale.
        startField(f, now);
      },
    }),
  ],
};

export default sale;
