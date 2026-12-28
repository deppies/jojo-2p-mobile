// Những gì Whitesnake và C-MOON làm lên BẤT KỲ ai: đĩa lòi khỏi đầu, mất đĩa, dính acid, bị lộn ngược, lơ lửng, bị đất kẹp.
// Luật: design/chi-tiet/pucci.md. Số cân bằng: TUNE trong src/moves/pucci.js. Phần riêng của Pucci (chiêu, dáng, lái Stand) cũng ở đó.
// f.puc là dữ liệu thuần, mọi người chơi đều có:
//   pop: đĩa đang lòi ra { kind, left, t }; stand, memory: đĩa đã bị lấy (null: còn trong đầu): { at: 'held' } Pucci cầm, { at: 'loose', x, y, vx, vy, t, rest } nằm trên đất
//   gone: hai ô chiêu bị quên; doom: đã mất cả hai đĩa bao lâu; acid: còn dính bao lâu; inv: đang bị lộn ngược; pox: trúng Ushaa Rush { n trên of cú, wait còn chờ, left còn chảy máu }; hole: lỗ thủng Heart Pierce { left, dir }; slump: đang trượt xuống được bao lâu; float: còn lơ lửng bao lâu; trap: còn bị kẹp bao lâu
//   (chỉ Pucci dùng) next: cú đấm tới bật đĩa nào; words, read: đã đọc mấy từ; self: còn lộn ngược thân bao lâu; selfOut: C-MOON còn tạo dáng sau lưng bao lâu; glow: aura sau khi phản đòn; out: Stand đang bị lái đi xa; soil: chỗ đất sắp lật; goo: hình đang tan
import { isMate, others, who } from './sides.js';
import Phaser from 'phaser';
import { band, begin, dot, free } from './figures/core.js';
import { ITEMS, STICK } from './figures/stick/index.js';
import { FALL_Y } from './terrain.js';
import { drone, sfx, sfxTurn } from './audio/sfx.js';
import { showReach } from './reach.js';
import { bleed, spurt } from './blood.js';
import { TUNE } from './moves/pucci.js';
import { pinch } from './gfxmesh.js';

const M = Phaser.Physics.Matter.Matter;
const { Clamp } = Phaser.Math;
const FRAME = 1000 / 60;
const KINDS = ['stand', 'memory'];
const DISC_R = 12; // nửa bề rộng đĩa vẽ trên đất

export function newPuc(f) {
  f.puc = { pop: null, cut: 0, stand: null, memory: null, gone: [], doom: 0, acid: 0, acidBy: -1, inv: false, invBy: -1, ooze: 0, pox: null, hole: null, slump: 0, float: 0, floatY: 0, trap: 0, trapX: 0, next: 'memory', words: 0, read: 0, self: 0, selfOut: 0, glow: 0, out: null, soil: [], goo: null, ward: null, grav: null, lift: false, sw: -1 };
}
// Stand đang lái đứng trên bục: bục là đồ của map (có hàm vẽ, không chép được), chỉ nhớ là bục nào
const copyPuc = (p) => {
  if (!p.out) return structuredClone(p);
  const { ride, dropPlat, ...out } = p.out;
  const c = structuredClone({ ...p, out });
  Object.assign(c.out, { ride, dropPlat });
  return c;
};
export const savePuc = (f) => copyPuc(f.puc);
export const loadPuc = (f, s) => { f.puc = copyPuc(s); };
// Tráo xác (Chariot Requiem): acid, vết lộn ngược nằm trên cơ thể; đĩa thì theo linh hồn
const WOUNDS = ['acid', 'inv', 'ooze', 'pox', 'hole', 'slump', 'float', 'floatY', 'trap', 'trapX'];
export const wounds = (f) => Object.fromEntries(WOUNDS.map((k) => [k, f.puc[k]]));
export function swapPuc(a, b) {
  for (const k of WOUNDS) [a.puc[k], b.puc[k]] = [b.puc[k], a.puc[k]];
}

export const standless = (f) => !!f.puc?.stand;
export const held = (f) => others(f).flatMap((o) => KINDS.filter((k) => o.puc?.[k]?.at === 'held' && o.puc[k].by === f.seat).map((k) => ({ o, k }))); // các đĩa f đang cầm: k của o
const looseOf = (f) => KINDS.map((k) => f.puc[k]).filter((d) => d?.at === 'loose');

// ---------- Không có Stand thì còn làm được gì ----------
// basic: đánh thường không cần Stand; slots: từng ô, 1 dùng được, 0 không, 'hold' chỉ bản giữ nút. Không ghi: mọi thứ đều cần Stand
const BARE = {
  westwood: { basic: 1, slots: [1, 1, 0, 0] },
  ringo: { basic: 1, slots: [1, 1, 1, 0] },
  dio: { basic: 0, slots: [0, 'hold', 1, 0] },
};
const bareOf = (f) => f.char.bare || BARE[f.char.id] || { basic: 0, slots: [] };
export const slotOpen = (f, i) => !f.puc || (!(f.puc.memory && f.puc.gone.includes(i)) && (!f.puc.stand || !!bareOf(f).slots[i]));
export const onlyHold = (f) => standless(f) && bareOf(f).slots[f.slot] === 'hold';
export const bareFist = (f) => standless(f) && !bareOf(f).basic;

// ---------- Đĩa ----------
export function popOut(scene, by, o) {
  if (o.hp <= 0) return;
  const want = by.puc.next;
  const kind = o.puc[want] ? KINDS.find((k) => !o.puc[k]) : want;
  if (!kind) return; // mất cả hai rồi
  by.puc.next = kind === 'memory' ? 'stand' : 'memory';
  o.puc.pop = { kind, left: TUNE.basic.out, t: 0 };
  sfxTurn(scene, 'disc_pop', 3, o.x, { delay: 160 }); // sau cú đấm một nhịp
  scene.burst(o.head.position.x + o.face * 14, o.head.position.y - 5, 16, 0xd9b8ff);
  scene.popText(o, kind === 'stand' ? 'STAND DISC!' : 'MEMORY DISC!', '#d9b8ff');
}

export function takeDisc(scene, by, o) {
  const { kind } = o.puc.pop;
  o.puc.pop = null;
  o.puc.cut = 1100;
  o.puc[kind] = { at: 'held', by: by.seat };
  if (kind === 'memory') {
    const all = o.char.specials.map((_, i) => i);
    while (all.length > 2) all.splice(Math.floor(Math.random() * all.length), 1);
    o.puc.gone = all;
  } else {
    o.standUntil = 0;
    o.puc.out = null;
  }
  sfx(scene, 'disc_take', o.x);
  scene.popText(o, kind === 'stand' ? 'STAND LOST!' : 'TWO MOVES FORGOTTEN!', '#ff9ad0');
}

const loose = (o, kind, x, y, vx, vy) => { o.puc[kind] = { at: 'loose', by: o.puc[kind]?.by, x, y, vx, vy, t: 0, rest: false }; };
// Pucci bị đánh trúng: mọi đĩa đang cầm rơi xuống
export function dropDiscs(scene, f) {
  const T = f.torso.position;
  held(f).forEach(({ o, k }, i) => loose(o, k, T.x, T.y - 20, (i ? -1 : 1) * 3.2, -8));
}
export function throwDiscs(scene, f, u, from) {
  held(f).forEach(({ o, k }, i) => loose(o, k, from.x, from.y - i * 12, u.x * TUNE.steal.throw * (1 - i * 0.15), u.y * TUNE.steal.throw - 2));
}

function stepLoose(scene, o, kind, dt) {
  const d = o.puc[kind];
  const t = scene.terrain;
  const k = dt / FRAME;
  d.t += dt;
  const feet = d.y + 6;
  const floor = t.topUnder(o, d.x, feet, d.vy);
  if (!d.rest || floor > feet + 3) {
    d.rest = false;
    d.vy += 0.5 * k;
    d.x += d.vx * k;
    d.y += d.vy * k;
    if (d.x < 24 || d.x > scene.worldW - 24) {
      d.x = Clamp(d.x, 24, scene.worldW - 24);
      d.vx *= -0.4;
    }
    const top = t.topUnder(o, d.x, feet, d.vy);
    if (d.vy > 0 && d.y + 6 >= top) {
      d.y = top - 6;
      if (d.vy > 4) sfx(scene, 'disc_drop', d.x);
      d.vy = d.vy > 5 ? -d.vy * 0.35 : 0;
      d.vx *= 0.6;
      d.rest = !d.vy;
    }
  }
  if (d.y > FALL_Y - 60 || (d.rest && t.isPit(d.x))) {
    // Rơi xuống vực: hiện lại trên mặt đất gần đó
    d.x = t.safeX(Clamp(d.x, 120, scene.worldW - 120));
    Object.assign(d, { y: t.h(d.x) - 260, vx: 0, vy: 0, rest: false });
  }
  const T = o.torso.position;
  if (d.t < TUNE.steal.safe || o.hp <= 0 || o.isStunned(scene.now) || o.halted || Math.abs(T.x - d.x) > 40 || d.y < T.y - 80 || d.y > T.y + 125) return;
  o.puc[kind] = null;
  if (kind === 'memory') o.puc.gone = [];
  o.puc.doom = 0;
  sfxTurn(scene, 'disc_back', 3, d.x);
  scene.burst(T.x, T.y - 60, 18, 0xe6d4ff);
  scene.popText(o, kind === 'stand' ? 'STAND IS BACK!' : 'MEMORY IS BACK!', '#b8ffcf');
}

// Mất máu từ từ mà chết được (acid, lộn ngược, mất cả hai đĩa)
// by: seat của người gây ra; đồng đội thì không mất máu
const fromMate = (scene, o, by) => { const q = who(scene, by); return !!q && isMate(q, o); };
function wither(scene, o, n, by) {
  if (fromMate(scene, o, by)) return;
  if (scene.over || o.hp <= 0 || scene.now < o.iframeUntil) return;
  o.hp = Math.max(0, o.hp - n * scene.powerOf(who(scene, by)));
  if (o.hp > 0) return;
  o.calm();
  o.stunUntil = Infinity;
  scene.fell(o);
}

// ---------- Mỗi khung (GameScene.update, không chạy lúc dừng thời gian) ----------
export function stepDiscs(scene, dt, list = scene.fighters) {
  for (const o of list) {
    const p = o.puc;
    if (p.cut > 0) p.cut -= dt;
    if (p.lift) {
      p.lift = false;
      if (o.hp > 0) floatUp(scene, o);
    }
    if (p.pop) {
      p.pop.t += dt;
      p.pop.left -= dt;
      if (p.pop.left <= 0 && o.hp > 0) sfxTurn(scene, 'disc_back', 3, o.x); // tự trượt vào lại đầu
      if (p.pop.left <= 0 || o.hp <= 0) p.pop = null;
    }
    for (const k of KINDS) if (p[k]?.at === 'loose') stepLoose(scene, o, k, dt);
    if (p.stand && p.memory && !KINDS.every((k) => fromMate(scene, o, p[k].by)) && o.hp > 0 && !scene.over) {
      const was = Math.ceil((TUNE.steal.doom - p.doom) / 1000);
      p.doom += dt;
      const left = Math.ceil((TUNE.steal.doom - p.doom) / 1000);
      if (left !== was && left > 0) {
        scene.popText(o, String(left), '#ff5a7a');
        sfx(scene, 'disc_doom', o.x);
      }
      if (p.doom >= TUNE.steal.doom) wither(scene, o, 1e6);
    } else p.doom = 0;
    if (p.acid > 0) {
      p.acid -= dt;
      wither(scene, o, (TUNE.lure.acid * dt) / TUNE.lure.acidMs, p.acidBy);
    }
    if (p.inv) {
      p.ooze += dt;
      if (p.ooze > 80) { // máu phun không ngớt từ chỗ lộn ngược
        p.ooze = 0;
        const q = woundAt(o, o.pose());
        spurt(scene, q.x + o.face * 6, q.y, Math.random() < 0.12 ? 7 : 1);
      }
      wither(scene, o, (TUNE.invert.bleed * dt) / 1000, p.invBy);
    }
    if (p.pox) stepPox(scene, o, dt);
    if (p.hole && (p.hole.left -= dt) <= 0) p.hole = null;
    if (p.slump) p.slump = scene.now < o.downUntil ? p.slump + dt : 0;
    if (p.float > 0) stepFloat(o, dt);
    if (p.trap > 0) stepTrap(scene, o, dt);
  }
}

// Ushaa Rush: lát sau khi ăn đấm, những chỗ trúng mới lật từ trong ra ngoài, mất máu một lúc
const between = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
const woundAt = (f, p) => { const q = between(p.neck, p.hip, 0.36); return { x: q.x + p.face * 2.6, y: q.y }; }; // lệch về phía ngực, để cánh tay buông không che mất
// F: tay trước
const SPOTS = [['neck', 'hip', 0.2, 0.9, 3], ['hip', 'kneeR', 0.5, 0.8], ['neck', 'hip', 0.48, 0.85, 3], ['neck', 'hip', 0.78, 0.9, 3.5], ['kneeL', 'footL', 0.35, 0.7], ['elbowF', 'handF', 0.4, 0.62], ['hip', 'kneeL', 0.4, 0.8], ['kneeR', 'footR', 0.45, 0.65]];
const holesOf = (p, { n, of }) => SPOTS.slice(0, Math.max(1, Math.round((n / of) * SPOTS.length))).map(([a, b, k, r, dx = 0]) => { const [m, n] = [a, b].map((s) => p[s.replace('F', p.face >= 0 ? 'R' : 'L')]); const q = between(m, n, k); return { x: q.x + dx * p.face, y: q.y, r, a: Math.atan2(n.x - m.x, n.y - m.y), arm: a === 'elbowF' }; });
function stepPox(scene, o, dt) {
  const q = o.puc.pox;
  if (o.hp <= 0) return void (o.puc.pox = null);
  if (q.wait > 0) {
    q.wait -= dt;
    if (q.wait > 0) return;
    q.left = TUNE.usha.holesMs;
    for (const { x, y } of holesOf(o.pose(), q).slice(0, 4)) bleed(scene, x, y, (Math.random() - 0.5) * 1.6, -0.6, 8);
    scene.popText(o, 'INVERTED!', '#ff8a9a');
    scene.cameras.main.shake(140, 0.007);
    sfx(scene, 'invert3', o.x);
  }
  const use = Math.min(dt, q.left);
  q.left -= dt;
  q.ooze += dt;
  if (q.ooze > 60) {
    q.ooze = 0;
    const list = holesOf(o.pose(), q);
    const { x, y } = list[Math.floor(Math.random() * list.length)];
    spurt(scene, x, y, 2);
  }
  if (q.left <= 0) o.puc.pox = null;
  wither(scene, o, (TUNE.usha.holes * (q.n / q.of) * use) / TUNE.usha.holesMs, q.by);
}

// Whitesnake rút tay khỏi người: khuỵu gối, quỳ xuống rồi đổ sấp từ từ, nằm tới hết downUntil (Fighter.update gọi thay cho lieDown)
export function slump(f) {
  const d = f.face;
  const T = f.torso;
  const u = Clamp(f.puc.slump / TUNE.pierce.fall, 0, 1);
  const ease = (k) => k * k * (3 - 2 * k);
  const a = ease(Clamp(u / 0.62, 0, 1)); // xuống quỳ
  const b = ease(Clamp((u - 0.55) / 0.45, 0, 1)); // đổ người
  const mixN = (x, y, z) => x + (y - x) * a + (z - y) * b;
  const ground = f.scene.terrain.topUnder(f, T.position.x, T.position.y + 8, T.velocity.y);
  const high = mixN(104, 64, 13);
  if (ground - T.position.y < high + 26) for (const q of [T, f.head]) M.Body.setVelocity(q, { x: q.velocity.x * 0.7, y: Clamp((ground - high - T.position.y) * 0.3, -4, 6) });
  f.spring(T, d * mixN(0, 0.28, 1.5), 0.25, 0.55);
  f.spring(f.head, d * mixN(0, 0.75, 1.55), 0.2, 0.6);
  for (const s of ['L', 'R']) {
    const o = s === 'L' ? 0.1 : -0.1;
    f.spring(f['uLeg' + s], d * mixN(0, -0.35, 1.5) - d * 0.45 * Math.sin(Math.PI * a) + o, 0.28, 0.55);
    f.spring(f['lLeg' + s], d * mixN(0, 1.5, 1.5) + o * 0.5, 0.28, 0.55);
    f.spring(f['uArm' + s], d * mixN(-0.2, 0.05, 1.1) + o * 2, 0.16, 0.65);
    f.spring(f['lArm' + s], d * mixN(-0.6, 0, 1.3) + o * 2, 0.16, 0.65);
  }
}

export function floatUp(scene, o) {
  o.releaseGrip();
  o.cancelDraw();
  Object.assign(o, { attack: null, flyFrom: 0, flyGo: false, flyArc: false, climbUntil: 0, slamUntil: 0 });
  o.puc.float = TUNE.zero.ms;
  o.puc.floatY = o.torso.position.y - TUNE.zero.high;
}
function stepFloat(o, dt) {
  const p = o.puc;
  p.float -= dt;
  o.slamUntil = 0;
  if (p.float > 0) drone(o.scene, 'float' + o.scene.fighters.indexOf(o), 'float_air', o.x);
  if (o.hp <= 0) p.float = 0;
  if (p.float <= 0 || o.flyFrom || o.heldBy || o.torso.isStatic) return; // bị đánh bay thì bay đã, xong mới lơ lửng tiếp
  const v = Clamp((p.floatY + Math.sin(p.float / 300) * 10 - o.torso.position.y) * 0.07, -6, 6);
  const rise = TUNE.zero.ms - p.float < 300;
  for (const b of rise ? o.parts : [o.torso]) M.Body.setVelocity(b, { x: b.velocity.x * 0.96, y: v });
}

export function trapHere(scene, o, x) {
  if (o.hp <= 0 || o.puc.trap > 0 || o.torso.isStatic || scene.now < o.iframeUntil) return false;
  o.releaseGrip();
  o.cancelDraw();
  o.attack = null;
  o.puc.trap = TUNE.invert.jail;
  o.puc.trapX = x;
  scene.popText(o, 'TRAPPED!', '#d8b98a');
  sfx(scene, 'trap_close', x, { delay: 700 }); // nối ngay sau soil_flip như bản gốc
  return true;
}
function stepTrap(scene, o, dt) {
  const p = o.puc;
  p.trap -= dt;
  // bị túm đi, hay tự lướt, dịch chuyển ra xa bằng chiêu thì đá vỡ, thoát ra
  if (o.heldBy || o.hp <= 0 || Math.abs(o.torso.position.x - p.trapX) > 110) p.trap = 0;
  if (p.trap <= 0) {
    p.trap = 0;
    scene.burst(p.trapX, o.torso.position.y + 60, 20, 0xb09a83);
    return;
  }
  if (o.torso.isStatic) return;
  Object.assign(o, { flyFrom: 0, flyGo: false, flyArc: false }); // bị đánh văng cũng không bật ra được
  for (const b of [o.torso, o.head]) M.Body.setVelocity(b, { x: Clamp((p.trapX - o.torso.position.x) * 0.2, -4, 4), y: Math.max(b.velocity.y, -1) });
}

// ---------- Phím ----------
const still = (input) => ({ ...input, move: 0, jump: false, drop: false, duck: false });
export const mute = (input) => ({ ...still(input), basic: false, special: false, aim: null, dragging: false });
export const locked = (f) => f.puc.float > 0 && TUNE.zero.ms - f.puc.float < TUNE.zero.lock;

export function discInput(f, input, now) {
  if (!input) return input;
  if (locked(f)) {
    f.staggerUntil = Math.max(f.staggerUntil, now + 40);
    return mute(input);
  }
  if (f.puc.float > 0 || f.puc.trap > 0) return still(input); // lơ lửng, bị đất kẹp chân: đánh, tung chiêu được, không đi lại được
  return input.hold === undefined ? fetch(f, input, now) : input;
}
// Máy bị mất đĩa thì đi nhặt lại (máy của ai cũng vậy, nên làm ở đây chứ không sửa ComAI)
function fetch(f, input, now) {
  const list = looseOf(f);
  if (!list.length || f.isStunned(now)) return input;
  const T = f.torso.position;
  const d = list.reduce((a, b) => (Math.abs(a.x - f.x) < Math.abs(b.x - f.x) ? a : b));
  const near = Math.abs(f.opponent.x - f.x) < 130;
  if (near && !f.puc.doom && f.basicReady(now) >= 1) return input; // đối thủ sát bên: đánh đã
  const dx = d.x - T.x;
  const dir = Math.abs(dx) > 14 ? Math.sign(dx) : 0;
  const { terrain } = f.scene;
  const feet = f.floorY ?? T.y + 105;
  const block = dir && (terrain.isPit(f.x + dir * 70) || terrain.h(f.x + dir * 46) < feet - 24 || d.y < T.y - 90);
  return { ...input, move: dir, jump: !!block, drop: d.y > T.y + 140, duck: false, basic: input.basic && !f.puc.doom, special: input.special && !f.puc.doom };
}

// ---------- Dáng của người đang bị ----------
export function victimPose(f, now) {
  if (f.puc.float > 0 && locked(f)) {
    // bay lên rồi lộn ngược người, hai tay với xuống
    const s = Math.sin(now / 260);
    const u = Clamp((TUNE.zero.ms - f.puc.float) / 800, 0, 1);
    const k = u * u * (3 - 2 * u);
    const to = (a, b) => a + (b - a) * k;
    return { t: to(-20, -158) + s * 6, hd: to(-14, 10), near: [to(110, 34) + s * 12, to(130, 16)], far: [to(130, -14), to(150, 22) - s * 14], fore: [to(50, 172) + s * 6, to(10, 128)], rear: [to(20, 142), to(-20, 104) - s * 8], air: true };
  }
  return null;
}

// ---------- Hình ----------
const RAD = Math.PI / 180;
const DISC = { stand: 'standDisc', memory: 'memoryDisc' };
export function drawDisc(g, kind, x, y, { k = 1.35, a = 0, tilt = 1 } = {}) {
  begin(g, x, 1, 1, null, 0, 0.8);
  const [co, si] = [Math.cos(a) * k, Math.sin(a) * k];
  ITEMS.pucci[DISC[kind]]((u, v) => ({ x: x + (u * co - v * si) * tilt, y: y - (u * si + v * co) }));
}
// Đĩa cầm trong tay: cầm ở MÉP. Đĩa chìa ra khỏi đầu ngón tay theo hướng cẳng tay (e → h), nhìn nghiêng nên dẹt, ngón cái (màu da skin) đè lên mép.
// Đừng đặt đĩa đúng tâm bàn tay: nó che kín tay (design/chi-tiet/loi-da-gap.md)
export function gripDisc(g, kind, e, h, skin, k = 1.25) {
  const l = Math.hypot(h.x - e.x, h.y - e.y) || 1;
  const [ux, uy] = [(h.x - e.x) / l, (h.y - e.y) / l];
  const c = { x: h.x + ux * (6 + 9 * k), y: h.y + uy * (6 + 9 * k) };
  begin(g, c.x, 1, 1, null, 0, 0.8);
  ITEMS.pucci[DISC[kind]]((u, v) => ({ x: c.x + (ux * u - uy * v * 0.68) * k, y: c.y + (uy * u + ux * v * 0.68) * k }));
  band([{ x: h.x + ux * 2, y: h.y + uy * 2 }, { x: h.x + ux * 11, y: h.y + uy * 11 }], (t) => 5 - 1.4 * t, skin, 0);
}
// Cung tròn vẽ bằng dải: góc từ a tới b (radian)
export function arc(x, y, r, a, b, w, c) {
  const n = Math.max(4, Math.ceil(Math.abs(b - a) * 4));
  band(Array.from({ length: n + 1 }, (_, i) => ({ x: x + Math.cos(a + ((b - a) * i) / n) * r, y: y + Math.sin(a + ((b - a) * i) / n) * r })), (t) => w * (0.35 + 0.65 * Math.sin(Math.PI * t)), c, 0);
}
export const poly = (list, c) => free(list.map(([x, y]) => ({ x, y, sharp: true })), c, 0);

// Khe nứt vắt ngang mặt ở tầm mắt: góc từ tâm đầu lên phía mặt; r là bán kính đầu của hình đang vẽ
const EYES = { jotaro: 2, sale: 4, okuyasu: 4, ringo: 4 }; // tầm mắt trên vòng đầu (độ); đội mũ, tóc trùm trán thì thấp xuống
function drawPopped(g, f, p) {
  // đĩa vừa bị giật ra (cut): còn cái khe trống, khép lại dần
  const { kind = 'stand', t = 1000, left = 0 } = f.puc.pop || {};
  const out = f.puc.pop ? Math.min(Clamp(t / 140, 0.2, 1), Clamp((left - 160) / 260, 0, 1)) : 0;
  const open = f.puc.pop ? Math.min(1, Clamp(t / 60, 0, 1), left / 160) : Clamp(f.puc.cut / 350, 0, 1);
  const r = 14.8 * (STICK[f.look.sn]?.headScale ?? 0.93);
  const d = f.face;
  const at = (EYES[f.look.sn] ?? 8) * RAD;
  const a = 5 * RAD;
  const { x: hx, y: hy } = p.head;
  const [x, y] = [hx + d * Math.cos(at) * r, hy - Math.sin(at) * r];
  const [co, si] = [Math.cos(a), Math.sin(a)];
  begin(g, x, 1, 1, null, 0, 0.8);
  ITEMS.pucci.popDisc((u, v) => ({ x: x + d * (u * co - v * si), y: y - (u * si + v * co) }), DISC[kind], out, t / 1000, Clamp(1 - t / 320, 0, 1), { x: -Math.cos(at - a) * r, y: -Math.sin(at - a) * r, r }, open);
}

export function drawVictim(g, f, now) {
  const q = f.puc;
  const p = f.pose();
  const mid = { x: (p.neck.x * 2 + p.hip.x) / 3, y: (p.neck.y * 2 + p.hip.y) / 3 };
  if (q.acid > 0) {
    // chất nhầy acid chảy trên người
    begin(g, f.x, 1, Math.min(1, q.acid / 400));
    [[p.head, 8], [p.neck, -9], [mid, 7], [p.hip, -4], [p.kneeL, 0], [p.kneeR, 3]].forEach(([o, dx], i) => {
      const l = 12 + ((now / 30 + i * 9) % 16);
      band([{ x: o.x + dx, y: o.y - 6 }, { x: o.x + dx + 1, y: o.y + l }], (t) => 3.4 + 2.4 * t, '#a9b2dc', 0);
      band([{ x: o.x + dx - 1, y: o.y - 5 }, { x: o.x + dx, y: o.y + l - 4 }], (t) => 1.8 + 1.6 * t, '#eef1ff', 0);
    });
  }
  if (q.hole) drawHoles(g, f, p, q.hole);
  if (q.float > 0) {
    begin(g, f.x, 1, 0.8);
    const base = Math.max(p.footL.y, p.footR.y) + 16;
    for (const x of [-26, 0, 26]) {
      const u = ((now / 500 + x * 0.013) % 1 + 1) % 1;
      band([{ x: f.x + x, y: base + 50 - u * 46 }, { x: f.x + x, y: base + 22 - u * 46 }], () => 3 * Math.sin(Math.PI * u), '#b48cff', 0);
    }
  }
  if (q.trap > 0) {
    const y = f.floorY ?? f.torso.position.y + 105;
    const k = Math.min(1, (TUNE.invert.jail - q.trap) / 110) * Math.min(1, q.trap / 160);
    slabs(g, q.trapX, y, k);
  }
  if ((q.pop || q.cut > 0) && !f.wolf) drawPopped(g, f, p);
  for (const k of KINDS) {
    const d = q[k];
    if (d?.at !== 'loose') continue;
    if (d.rest) {
      begin(g, d.x, 1, 0.5 + 0.3 * Math.sin(now / 160));
      dot({ x: d.x, y: d.y }, DISC_R + 6, '#cda8ff');
    }
    const spinA = d.rest ? 0.2 : d.t / 90;
    drawDisc(g, k, d.x, d.y - (d.rest ? 4 : 0), { a: spinA, tilt: d.rest ? 1 : 0.4 + 0.6 * Math.abs(Math.cos(d.t / 70)) });
    f.drawMark(g, d.x, d.y - 26 + Math.sin(now / 180) * 3, false); // dấu màu của chủ chiếc đĩa: nhặt cái này
  }
}
// Chỗ bị lộn ngược, theo anime (Jolyne bị đấm vào ngực): KHÔNG xoáy. Áo quanh đó bị hút về một điểm lõm, nếp gấp tối thẳng và nhọn chụm vào điểm ấy.
// Hút thật chính hình người vừa vẽ (pinch) nên không bao giờ tràn ra ngoài người; rồi vẽ thêm nếp gấp ngắn hơn bề ngang chỗ đó.
// Màu chỗ khuất của áo từng người
const FOLDS = { jotaro: '#0f0d0d', dio: '#6e4214', josuke: '#141a40', giorno: '#3f1a56', okuyasu: '#121a38', sale: '#8d828d', ringo: '#7d819a', westwood: '#356b8c', pucci: '#050607', pucciMoon: '#050607' };
const GULP = 620; // mỗi nhịp nuốt (ms)
// Nhịp nuốt: 0 lúc nhả, 1 lúc hút mạnh nhất. Hút vào nhanh, nhả ra chậm
const gulp = (now, seed) => {
  const u = (now / GULP + seed * 0.37) % 1;
  return u < 0.3 ? Math.sin((u / 0.3) * Math.PI * 0.5) : Math.cos(((u - 0.3) / 0.7) * Math.PI * 0.5);
};
function sinksOf(f, p) {
  const { inv, pox } = f.puc;
  const list = [];
  const slim = Math.min(1.08, STICK[f.look.sn]?.chest ?? 1); // người mảnh thì vết hẹp lại, không chìa ra ngoài sườn
  const down = (a, b) => Math.atan2(b.x - a.x, b.y - a.y);
  if (inv) list.push({ ...woundAt(f, p), a: down(p.neck, p.hip), w: 7.6 * slim, h: 20, R: 27, k: 1, seed: 0, big: true, blood: true, arm: false });
  if (pox) {
    const open = pox.left > 0;
    const grow = open ? 0.6 + 0.4 * Math.min(1, (TUNE.usha.holesMs - pox.left) / 160) * Math.min(1, pox.left / 200) : 0.6 * Clamp(1 - pox.wait / TUNE.usha.wait, 0, 1);
    holesOf(p, pox).forEach((h, i) => list.push({ ...h, w: 7.4 * h.r * slim, h: 11.5 * h.r, R: 15 * h.r, k: grow, seed: i + 1, blood: open }));
  }
  return list.filter((q) => q.k > 0.05);
}
function sink(g, f, list, now, from) {
  pinch(g, from, list.map((q) => ({ x: q.x, y: q.y, R: q.R, pull: (0.7 + 0.24 * gulp(now, q.seed)) * q.k, wave: now / 95 + q.seed, amp: 0.2 * q.k })));
  for (const q of list) drawSink(g, q, FOLDS[f.look.sn] || FOLDS.pucci, now);
}
// Fighter.draw gọi trước và sau khi vẽ người. Vết trên thân, chân được vẽ ngay trước cánh tay trước (p.onArm, sticknodes.js) nên không bao giờ che tay; vết trên chính cánh tay đó vẽ sau cùng
const skinAt = (g) => g.mesh?.n ?? 0;
export function sinkUnder(g, f, p, now) {
  if (!f.puc?.inv && !f.puc?.pox) return;
  const from = skinAt(g);
  p.sinks = sinksOf(f, p);
  p.onArm = () => {
    p.onArm = null;
    sink(g, f, p.sinks.filter((q) => !q.arm), now, from);
    p.armFrom = skinAt(g);
  };
}
export function sinkOver(g, f, p, now) {
  if (!p.sinks) return;
  p.onArm?.(); // đang hoá thép, bị ghim: hình vẽ kiểu khác, đành vẽ vết sau cùng
  sink(g, f, p.sinks.filter((q) => q.arm), now, p.armFrom);
}
// Quạt tam giác quanh điểm đầu: nhẹ hơn free() nhiều, vì mỗi khung vẽ cả trăm mảnh
function fan(g, list, color) {
  g.fillStyle(color, 1);
  for (let i = 1; i + 1 < list.length; i++) g.fillTriangle(...list[0], ...list[i], ...list[i + 1]);
}
const MEAT = { deep: 0x6d0f1b, base: 0xa8242f, light: 0xd9606a, wet: 0xf3a3a0 };
function drawSink(g, { x, y, a, w, h, k, seed, blood, big }, c, now) {
  const [co, si] = [Math.cos(a), Math.sin(a)];
  const suck = gulp(now, seed);
  // điểm ở góc t, cách tâm r phần của vết (1: mép vết), lệch ngang o px
  const at = (t, r, o = 0) => {
    const [cu, sv] = [Math.cos(t), Math.sin(t)];
    const l = (r * k) / Math.hypot(cu / w, sv / h);
    const [u, v] = [cu * l - sv * o, sv * l + cu * o];
    return [x + u * co + v * si, y - u * si + v * co];
  };
  const spike = (t, r0, r1, wide, color) => fan(g, [at(t, r1), at(t, r0 + (r1 - r0) * 0.35, -wide), at(t, r0, -wide * 0.6), at(t, r0, wide * 0.6), at(t, r0 + (r1 - r0) * 0.35, wide)], color);
  const fold = parseInt(c.slice(1), 16);
  // áo: nếp gấp tối căng ra rồi co lại theo nhịp nuốt, mỗi nếp một nhịp
  const n = big ? 9 : 6;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * Math.PI * 2 + seed * 1.3 + 0.35 * Math.sin(i * 5.1 + seed);
    spike(t, 0, (0.7 + 0.18 * Math.sin(i * 2.7 + seed * 2)) + 0.12 * Math.sin(now / 95 + i * 1.9), w * 0.18, fold);
  }
  if (!blood) return void fan(g, Array.from({ length: 8 }, (_, i) => at((i / 4) * Math.PI, 0.16)), 0x070306);
  // thịt quanh lỗ: mép nhấp nhô, bị kéo căng thành múi chụm vào tâm
  const m = big ? 18 : 10;
  const rim = (r, wob) => [at(0, 0), ...Array.from({ length: m + 1 }, (_, i) => { const q = i % m; return at((q / m) * Math.PI * 2 + seed, r * (q % 2 ? 1.22 : 0.86) + wob * Math.sin(now / 95 + q * 2.4)); })];
  fan(g, rim(0.52 - 0.08 * suck, 0.04), MEAT.deep);
  fan(g, rim(0.42 - 0.08 * suck, 0.04), MEAT.base);
  // thớ thịt trôi vào lỗ: càng gần càng nhanh, càng bị kéo dài
  const lumps = big ? 9 : 4;
  for (let i = 0; i < lumps; i++) {
    const u = (now / (big ? 720 : 560) + i * 0.618 + seed * 0.21) % 1;
    const r = 0.74 * (1 - u * u);
    const t = (i / lumps) * Math.PI * 2 + seed * 0.8 + 0.25 * Math.sin(i * 3.7);
    const wide = w * (big ? 0.13 : 0.15) * Math.sin(Math.PI * Math.min(1, 0.15 + u * 0.85)) ** 0.6;
    const long = 0.16 + 0.3 * u;
    spike(t, Math.max(0, r - long), r + 0.06, wide, i % 3 ? MEAT.light : MEAT.base);
    if (big) spike(t + 0.05, Math.max(0, r - long * 0.7), r - 0.03, wide * 0.35, MEAT.wet);
  }
  // miệng lỗ: phình ra lúc nuốt
  const hole = 0.17 + 0.07 * suck;
  fan(g, rim(hole + 0.07, 0.015), 0x3a0710);
  fan(g, rim(hole, 0.015), 0x070306);
}
// Lỗ thủng Heart Pierce: mép rách ở hai bên người, hẹp để không che cánh tay. dir: hướng cú đâm
function drawHoles(g, f, p, { left, dir }) {
  const a = Math.atan2(p.hip.x - p.neck.x, p.hip.y - p.neck.y);
  const c = between(p.neck, p.hip, 0.2);
  const [co, si] = [Math.cos(a), Math.sin(a)];
  begin(g, c.x, 1, Math.min(1, left / 300));
  for (const s of [-1, 1]) {
    // s = 1: phía tay ló ra, thịt rách tua ra ngoài; s = -1: phía tay đâm vào
    const o = s * dir;
    const P = (list) => list.map(([u, v]) => { const x = o * u; return [c.x + x * co + v * si, c.y - x * si + v * co]; });
    poly(P(s > 0 ? [[7, -10], [13, -13], [19, -14], [15, -8], [20, -5], [14, 0], [20, 5], [15, 8], [18, 14], [12, 12], [7, 9], [5, 0]] : [[7, -11], [12, -10], [15, -4], [15, 4], [12, 11], [7, 10], [4, 0]]), '#7d0912');
    poly(P([[8, -7], [12, -7], [14, 0], [12, 7], [8, 6], [6, 0]]), '#c4121f');
    poly(P([[9, -5], [12, -4], [13, 0], [12, 4], [9, 4], [8, 0]]), '#2a0308');
    // máu chảy thành dòng từ mép lỗ
    band([[11, 8], [12, 18], [11, 26 + 4 * s]].map((q) => { const [x, y] = P([q])[0]; return { x, y }; }), (t) => 2.8 - 1.4 * t, '#a50f1c', 0);
  }
}
// Mảng đất lật lên kẹp người đứng trên đó
// k: 0 phẳng như mặt đất, 1 đã cong lên kẹp lại
const CHIP = [0, 5, -2, 3, -3, 4, 0, -4, 3, -1, 4, -2, 0]; // mép vỡ lồi lõm
export function slabs(g, x, y, k) {
  if (k <= 0.02) return;
  begin(g, x, 1);
  for (const d of [1, -1]) {
    // bản lề ở mép ngoài; mép trong bật dựng lên rồi oằn vào, ép hai bên người. a: 180 là nằm phẳng, hướng vào trong
    const N = 12;
    const high = d > 0 ? 0 : 10; // chỉ kẹp tới cẳng chân; một mảng cao hơn, mảng kia ôm thấp hơn
    const step = (54 + high * k) / N;
    const path = [{ x: x + d * (54 - 20 * k), y: y + 8 }];
    for (let i = 1; i <= N; i++) {
      const t = i / N;
      const bend = 84 + 104 * Clamp((t - 0.42) / 0.5, 0, 1) ** 1.2;
      const a = (180 + (bend - 180) * k) * RAD;
      const q = path[i - 1];
      path.push({ x: q.x + d * Math.cos(a) * step, y: q.y - Math.sin(a) * step });
    }
    // mặt ngoài (w dương) là mặt đất cũ, mặt trong là đất sống lộn ra
    const side = (i, w, more = 0) => {
      const [p, q] = [path[Math.max(0, i - 1)], path[Math.min(N, i + 1)]];
      const l = Math.hypot(q.x - p.x, q.y - p.y) || 1;
      const r = thick(i) * w + more;
      return [path[i].x + ((q.y - p.y) / l) * r * -d, path[i].y - ((q.x - p.x) / l) * r * -d];
    };
    const thick = (i) => 15 - 8 * (i / N) ** 1.3;
    const strip = (w0, w1, chip) => [...path.map((_, i) => side(i, w0, CHIP[i] * 0.5)), ...path.map((_, i) => side(N - i, w1, CHIP[(i * 5) % 13] * chip))];
    poly(strip(1, -0.85, 1.3), '#4a3a30');
    poly(strip(1, -0.3, 0.9), '#8b7562');
    poly(strip(1, 0.5, 0.4), '#b8a48e');
    for (const [i, w] of [[3, 0.1], [6, -0.4], [9, 0]]) band([[i, 1.02], [i, 0.4], [i + 1, w]].map(([n, q]) => { const [u, v] = side(n, q); return { x: u, y: v }; }), (t) => 3 - 2 * t, '#4a3a30', 0); // vết nứt
  }
}
// Chỗ đất lộn ngược: hố tối, quanh miệng là các vụn đất cuộn ra ngoài
export function soilHole(g, x, y, k) {
  if (k <= 0.02) return;
  begin(g, x, 1);
  const w = 52 * k;
  poly([[x - w, y + 1], [x - w * 0.6, y + 11], [x - w * 0.1, y + 7], [x + w * 0.4, y + 13], [x + w, y + 1]], '#231a16');
  for (const [u, r, d] of [[-0.8, 9, -1], [-0.3, 7, -1], [0.35, 8, 1], [0.85, 9, 1]]) {
    const n = Array.from({ length: 9 }, (_, i) => i / 8);
    band(n.map((t) => { const a = t * 4.6; const q = r * k * (1 - 0.6 * t); return { x: x + w * u + d * (Math.sin(a) * q + 4 * t), y: y + 2 - (1 - Math.cos(a)) * q }; }), (t) => 4.5 - 2.5 * t, '#7a6553', 0);
  }
}
export function reachBox(scene, x, y, w) {
  showReach(scene, { box: [x - w, y - 50, x + w, y], k: 'trap' });
}
