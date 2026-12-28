// Super Fly dội đòn (map SUPER FLY): hai chân cột và ba mặt sàn trong cột là vật cản. echo.ms sau khi bị đánh, cột tạo bản sao của đòn đó rồi phóng ngược
// theo đúng đường đòn đã tới, không nhắm vào ai: ai đứng trên đường đó, kể cả chính người đánh, đều trúng. KHÔNG hiện dấu báo trước (người dùng chọn).
// - Vật bay (đạn, thiên thạch) chạm vào thì vỡ, biến mất; bản sao cùng cỡ, cùng sát thương từ chỗ đó bay ra. Bản sao chạm cột nữa thì lại dội, tối đa echo.bounces lần.
// - Đòn tay không trúng đối thủ mà đánh vào cột: cánh tay bằng thép (cẳng chân đi bốt nếu là Boot Kick) thò ra từ chỗ đó, đánh lại đúng đòn đó.
// - Stand đấm liên hoàn (Kinetic Barrage của Sale): 2 giây sau hiện loạt cánh tay thép đấm liên hoàn theo hướng ngược lại, đủ số cú, cú cuối hất văng.
// Mọi thứ trong s là dữ liệu thuần để Mandom tua được. Số liệu TẠM, người dùng chơi thử rồi chỉnh.
import { foes } from '../sides.js';
import { CX, DECKS, FLOOR, half } from './towerman.js';
import { begin } from '../figures/core.js';
import { px } from '../figures/props.js';
import { ITEMS } from '../figures/stick/index.js';
import { tinted } from '../draw.js';
import { barrageArm, drawBarrageFront } from '../barrage.js';
import { rootTip, stopRoot, TUNE as GIORNO } from '../moves/giorno.js';
import { TUNE as JOSUKE, bikeMid, riding, steelBike } from '../moves/josuke.js';
import { judgeHand } from '../moves/jotaro.js';
import { sfx } from '../audio/sfx.js';

// Số cân bằng của map, chỉnh trên design/chinh-so.html (nút "Thông số map"); mã đọc TUNE lúc chạy nên đổi là trận dùng ngay.
export const TUNE = {
  // Dội đòn: cột trả lại đòn vừa trúng nó
  echo: {
    ms: 2000, // bị đánh bao lâu sau thì trả đòn (ms)
    bounces: 3, // một vật bay dội lại tối đa mấy lần
    grow: 140, // bản sao lớn dần từ chân cột ra trong bấy lâu (ms)
  },
  // Cánh tay thép: trả đòn tay
  arm: {
    min: 6, // dội lại ít nhất bấy nhiêu sát thương
    rise: 140, // thò ra co lại lấy đà (ms)
    hit: 90, // đánh ra (ms)
    keep: 170, // giữ đòn (ms)
    back: 240, // rút về (ms)
    flurry: 2000, // đấm liên hoàn bấy lâu (ms)
  },
  // Tầm với: cánh tay thép vươn xa bao nhiêu px tính từ chân cột
  reach: {
    punch: 74, // đấm
    rush: 82, // đấm lao tới
    kick: 92, // đá
    barrage: 96, // đấm liên hoàn
    finger: 300, // Star Finger
    erase: 180, // Erase của Okuyasu
  },
};
const TOP = -600;
const keep = (v) => (v.move === 'barrage' ? TUNE.arm.flurry : TUNE.arm.keep); // giữ đòn bấy lâu rồi mới rút về

const out = (x, y) => Math.abs(x - CX) - half(Math.min(y, FLOOR)); // dương: ngoài cột
// Đoạn a → b chạm chân cột hay mặt sàn ở đâu trước (null: không chạm)
function cross(ax, ay, bx, by) {
  let best = crossLeg(ax, ay, bx, by);
  let k = best ? Math.hypot(best.x - ax, best.y - ay) : Infinity;
  for (const y of DECKS) {
    if (ay > y === by > y) continue;
    const x = ax + ((bx - ax) * (y - ay)) / (by - ay);
    const d = Math.hypot(x - ax, y - ay);
    if (Math.abs(x - CX) > half(y) - 8 || d >= k) continue;
    best = { x, y };
    k = d;
  }
  return best;
}
function crossLeg(ax, ay, bx, by) {
  if (Math.max(ay, by) < TOP) return null;
  const p = out(ax, ay);
  const q = out(bx, by);
  if (p > 0 === q > 0) return null;
  const k = p / (p - q);
  return { x: ax + (bx - ax) * k, y: ay + (by - ay) * k };
}

// Thứ cần nhớ để tạo lại bản sao của vật bay
const COPY = ['kind', 'damage', 'knock', 'special', 'light', 'chain', 'seed', 'sound'];

function catchShots(r, s, dt) {
  const { scene } = r;
  for (const p of scene.projectiles) {
    if (p.dead) continue;
    if (p.echoed && !p.pinned) {
      p.r = Math.min(p.rFull, p.r + (p.rFull * dt) / TUNE.echo.grow);
      // Trúng bất cứ ai trên đường: người gần hơn là mục tiêu
      const d = (f) => (f.hp > 0 ? 0 : 1e6) + Math.hypot(f.x - p.x, f.torso.position.y - p.y);
      p.owner = foes(r.fighters.reduce((a, b) => (d(a) < d(b) ? a : b)))[0];
      if (p.y < -2500) p.dead = true;
    }
    const [ax, ay] = [p.lastX ?? p.x - p.vx, p.lastY ?? p.y - p.vy];
    p.lastX = p.x;
    p.lastY = p.y;
    if (p.harmless || p.pinned || p.falling) continue;
    // Xét mép trước của vật, để viên to vỡ ngay lúc chạm
    const v = Math.hypot(p.vx, p.vy) || 1;
    const [ux, uy] = [(p.vx / v) * p.r * 0.8, (p.vy / v) * p.r * 0.8];
    const at = cross(ax + ux, ay + uy, p.x + ux, p.y + uy);
    if (!at) continue;
    p.dead = true;
    shatter(scene, at, p);
    sfx(scene, 'steel_hit', at.x);
    const n = (p.bounces || 0) + 1;
    if (n > TUNE.echo.bounces) continue;
    if (p.kind === 'bike') {
      // Xe máy không người lái: nổ ngay tại cột (moves/josuke.js boomLoose), cột phóng ngược một chiếc xe thép
      const back = steelBike(p.vx);
      s.echo.push({ x: at.x, y: p.y, ms: TUNE.echo.ms, ...back, copy: { ...back.copy, bounces: n }, who: r.fighters.indexOf(p.owner) });
      continue;
    }
    const copy = Object.fromEntries(COPY.filter((k) => p[k] !== undefined).map((k) => [k, p[k]]));
    s.echo.push({ ...at, ms: TUNE.echo.ms, vx: -p.vx, vy: -p.vy, copy: { ...copy, rFull: p.rFull || p.r, bounces: n }, who: r.fighters.indexOf(p.owner) });
  }
}

// Vật bay vỡ khi chạm cột: chớp sáng, mảnh vụn văng ngược lại
function shatter(scene, at, p) {
  const rock = p.kind === 'meteor';
  scene.burst(at.x, at.y, p.r + 8, rock ? 0xffa24a : 0xffffff);
  const back = Math.atan2(-p.vy, -p.vx);
  const n = rock ? 6 + Math.round(p.r / 10) : 4;
  for (let i = 0; i < n; i++) {
    const a = back + (i / (n - 1) - 0.5) * 2.2;
    const d = 26 + p.r * (1 + Math.random());
    const c = scene.add.circle(at.x, at.y, rock ? 3 + Math.random() * (p.r / 7) : 2.2, rock ? (i % 2 ? 0x6b4a36 : 0xff8a3a) : 0xffe08a, 1).setDepth(6);
    scene.tweens.add({ targets: c, x: at.x + Math.cos(a) * d, y: at.y + Math.sin(a) * d + 20, alpha: 0, duration: 300 + Math.random() * 160, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
  }
}

// Đầu mút của đòn tay đang ra; null: không phải lúc đánh
function tipOf(f, now) {
  const a = f.attack;
  if (!a || !a.damage || now < a.start || now >= a.until) return null;
  const y = f.torso.position.y - 20;
  if (a.judge) return judgeHand(f, now); // Star Platinum đang lao tới chộp cổ
  if (a.kick) return { x: f.x + f.face * 84, y: y + 12 };
  if (a.rush) return { x: f.x + a.vec.x * 56, y: y + a.vec.y * 56 };
  if (a.melee) {
    const q = f.standFist(now); // Inhale không phải cú đánh nên không có đầu mút, cột không dội
    if (!q || q.ext <= 0.5) return null;
    return a.spot ? { x: q.x - a.spot.nx * 6, y: q.y - a.spot.ny * 6 } : q; // Kinetic Punch dừng ngay mặt sàn: tính như đấm lún vào
  }
  return a.arm ? f.pose()['hand' + a.arm] : null;
}

function catchBlows(r, s, dt) {
  const { scene } = r;
  r.fighters.forEach((f, i) => {
    const a = f.attack;
    const foeHp = foes(f).reduce((n, o) => n + o.hp, 0);
    // Josuke lái xe tông qua chân cột: cột phóng ngược một chiếc xe thép về phía xe đã tới
    const fast = riding(f) && Math.abs(f.jo.bike.v) >= JOSUKE.bike.ram;
    const y = f.torso.position.y + 20;
    const bump = fast && (s.bikeX[i] ?? null) !== null && crossLeg(s.bikeX[i], y, f.x, y);
    s.bikeX[i] = fast ? f.x : null;
    if (bump) {
      sfx(scene, 'steel_hit', bump.x);
      scene.burst(bump.x, bump.y, 16, 0xffffff);
      const back = steelBike(f.jo.bike.v);
      s.echo.push({ x: bump.x, y: bikeMid(f), ms: TUNE.echo.ms, ...back, copy: { ...back.copy, bounces: 1 }, who: i });
    }
    // Rễ của Giorno đâm vào chân cột: rễ dừng, cột trả lại một cú đấm thép
    const tip0 = rootTip(f);
    const root = tip0 && crossLeg(tip0.x - tip0.dir * 40, tip0.y - 14, tip0.x + tip0.dir * 12, tip0.y - 14);
    if (root) {
      stopRoot(f);
      sfx(scene, 'steel_hit', root.x);
      scene.burst(root.x, root.y, 16, 0xffffff);
      s.echo.push({ x: root.x, y: root.y - 66, ux: -tip0.dir, uy: 0, ms: TUNE.echo.ms, damage: GIORNO.root.damage, move: 'punch', hits: 1 });
    }
    const w = s.swing[i];
    if (w && a?.no === w.no && a.landed) w.landed = true;
    if (w && !(a && a.no === w.no && scene.now < a.until)) {
      // Hết cú đánh: không trúng đối thủ thì là trúng cột
      const missed = r.fighters.length > 2 ? !w.landed : foeHp >= w.foeHp; // đông người thì máu đối thủ giảm có thể vì người khác đánh
      if (missed) s.echo.push({ x: w.x, y: w.y, ux: w.ux, uy: w.uy, ms: TUNE.echo.ms, damage: w.damage, move: w.move, hits: w.hits, erase: w.erase });
      s.swing[i] = null;
    }
    const tip = !s.swing[i] && tipOf(f, scene.now);
    const at = tip && a.no !== s.lastNo[i] && cross(f.x, f.torso.position.y - 20, tip.x, tip.y);
    if (!at) return;
    s.lastNo[i] = a.no;
    sfx(scene, 'steel_hit', at.x);
    const [dx, dy] = [f.x - tip.x, f.torso.position.y - 20 - tip.y]; // ngược hướng đánh
    const n = Math.hypot(dx, dy) || 1;
    s.swing[i] = { no: a.no, ...at, move: a.erase ? 'erase' : a.flurry || a.oku === 'scrub' ? 'barrage' : a.finger ? 'finger' : a.kick ? 'kick' : a.rush ? 'rush' : 'punch', ux: dx / n, uy: dy / n, damage: a.flurry || a.oku === 'scrub' ? a.damage : Math.max(TUNE.arm.min, a.damage), hits: a.hits || 1, foeHp, erase: a.erase ? 1 : a.limb || 0 }; // erase: Erase, Erase Rush của Okuyasu dội lại tới cú thứ mấy thì mất tay chân (0: không)
    scene.burst(at.x, at.y, 12, 0xffffff);
  });
  for (const v of s.arms) {
    v.t += dt;
    if (v.t < TUNE.arm.rise + TUNE.arm.hit * 0.5 || v.t > TUNE.arm.rise + TUNE.arm.hit + (v.move === 'barrage' ? TUNE.arm.flurry : TUNE.arm.keep * 0.5)) continue;
    const beat = v.move === 'barrage' ? Math.min(v.hits - 1, Math.floor(((v.t - TUNE.arm.rise - TUNE.arm.hit * 0.5) / TUNE.arm.flurry) * v.hits)) : 0;
    r.fighters.forEach((f, i) => {
      const [dx, dy] = [f.x - v.x, f.torso.position.y - v.y];
      const d = dx * v.ux + dy * v.uy;
      const off = Math.abs(dy * v.ux - dx * v.uy); // lệch khỏi đường đánh
      if ((v.hit[i] || 0) > beat || d < -20 || d > TUNE.reach[v.move] + 18 + 50 * Math.abs(v.uy) || off > (v.move === 'finger' ? 60 : 85 - 45 * Math.abs(v.uy))) return;
      const dir = Math.sign(v.ux) || 1;
      const last = beat === v.hits - 1;
      const k = last ? 9 : 0.8; // đấm liên hoàn: các cú đầu chỉ giữ chân, cú cuối mới hất văng
      if (scene.hazard(f, { damage: v.damage, erase: !!v.erase && beat === v.erase - 1, vx: v.ux * k, vy: v.uy * k - (last ? 4 : 0.5), dir, text: last ? 'REFLECTED!' : '', color: '#e3b8ff' })) v.hit[i] = beat + 1;
    });
  }
  s.arms = s.arms.filter((v) => v.t < TUNE.arm.rise + TUNE.arm.hit + keep(v) + TUNE.arm.back);
}

// Đủ giờ: cột phóng bản sao ra
function release(r, s, dt) {
  for (const e of s.echo) {
    if ((e.ms -= dt) > 0) continue;
    if (e.move) {
      sfx(r.scene, 'steel_echo', e.x);
      s.arms.push({ move: e.move, x: e.x, y: e.y, ux: e.ux, uy: e.uy, damage: e.damage, hits: e.hits || 1, erase: e.erase, t: 0, hit: [] });
      continue;
    }
    const { scene } = r;
    const v = Math.hypot(e.vx, e.vy) || 1;
    const [x, y] = [e.x + (e.vx / v) * 3, e.y + (e.vy / v) * 3]; // nhích khỏi mặt vừa chạm một chút để không tính là chạm lại
    scene.spawnProjectile({
      ...e.copy, x, y, lastX: x, lastY: y, vx: e.vx, vy: e.vy, r: e.copy.rFull * 0.25, dir: Math.sign(e.vx) || 1,
      owner: r.fighters[e.who], echoed: true, returned: true, energy: e.copy.kind === 'meteor' ? 1 : 0, // energy: bay thẳng, không theo đường bay riêng của Westwood
    });
    scene.burst(e.x, e.y, 14, 0xffffff);
  }
  s.echo = s.echo.filter((e) => e.ms > 0);
}

export const echoInit = () => ({ echo: [], arms: [], swing: [], lastNo: [], bikeX: [] });
export function echoUpdate(r, s, dt) {
  catchShots(r, s, dt);
  catchBlows(r, s, dt);
  release(r, s, dt);
}

// ---------- Cánh tay thép ----------
const STEEL = 0xaab4ca;
const STEEL_FISTS = { fist: 0xaab4ca, dark: 0x6c7492, cuff: 0x4a5270, light: 0xe6ebf6, glow: 0xd9c8ff };
const ease = (k) => k * k * (3 - 2 * k);
const clamp01 = (v) => Math.max(0, Math.min(1, v));

// Ống tay từ a qua khuỷu b tới bàn tay c, hai tông thép
function limb(g, a, b, c) {
  for (const [w, color, off] of [[16, 0x6c7492, 0], [9, 0xaab4ca, -2.5], [3, 0xe6ebf6, -5]]) {
    g.lineStyle(w, color, 1);
    g.fillStyle(color, 1);
    g.lineBetween(a.x, a.y + off, b.x, b.y + off);
    g.lineBetween(b.x, b.y + off, c.x, c.y + off);
    for (const q of [a, b, c]) g.fillCircle(q.x, q.y + off, w / 2);
  }
}
// Khuỷu tay chùng xuống dưới; mỗi khúc dài len
function elbow(a, c, len) {
  const [dx, dy] = [c.x - a.x, c.y - a.y];
  const d = Math.hypot(dx, dy) || 1;
  const h = Math.sqrt(Math.max(0, len * len - (d * d) / 4));
  const s = dx >= 0 ? 1 : -1;
  return { x: a.x + dx / 2 - (dy / d) * h * s, y: a.y + dy / 2 + (dx / d) * h * s };
}

function drawArm(g, v) {
  const rise = ease(clamp01(v.t / TUNE.arm.rise));
  const hit = 1 - (1 - clamp01((v.t - TUNE.arm.rise) / TUNE.arm.hit)) ** 2;
  const back = ease(clamp01((v.t - TUNE.arm.rise - TUNE.arm.hit - keep(v)) / TUNE.arm.back));
  const side = v.ux >= 0 ? 1 : -1;
  const at = (x, y) => ({ x: v.x + v.ux * x - v.uy * y * side, y: v.y + v.uy * x + v.ux * y * side }); // x: dọc hướng đánh, y: ngang (dương là phía dưới)
  if (v.move === 'kick') {
    // Cẳng chân thép đạp thẳng ra, đi bốt
    const x = (20 * rise + (TUNE.reach.kick - 32) * hit) * (1 - back);
    const foot = at(x, 0);
    limb(g, at(-4, 0), elbow(at(-4, 0), foot, 40), foot);
    if (back < 0.9) {
      begin(g, foot.x, side);
      tinted(g, STEEL, () => ITEMS.westwood.boot(px(foot, Math.PI / 2, 0.9 * rise * (1 - back) + 0.01)));
    }
    return;
  }
  if (v.move === 'barrage') {
    // Đấm liên hoàn: hai cánh tay thép thay nhau đấm, quanh đó là loạt nắm đấm nhoè và vệt chấn động (src/barrage.js)
    const b = { x: v.x - v.ux * 4, y: v.y - 8, u: { x: v.ux, y: v.uy }, side, t: v.t - TUNE.arm.rise - TUNE.arm.hit * 0.5, ms: TUNE.arm.flurry, hits: v.hits, reach: TUNE.reach.barrage - 16, colors: STEEL_FISTS };
    const out = rise * (1 - back);
    for (const i of [1, 0]) {
      const root = at(-4, i ? 12 : -8);
      const q = b.t < 0 || b.t >= TUNE.arm.flurry ? at(b.t < 0 ? 16 * rise : (i ? 20 : b.reach) * out, 0) : barrageArm(b, i);
      const hand = (q.x - v.x) * v.ux + (q.y - v.y) * v.uy < 6 ? at(6 * out, i ? 12 : -8) : q; // tay co về thì thụt vào trong cột
      limb(g, root, elbow(root, hand, TUNE.reach.barrage / 2 + 3), hand);
    }
    if (b.t < TUNE.arm.flurry + 60) drawBarrageFront(g, b);
    return;
  }
  if (v.move === 'finger') {
    // Star Finger: bàn tay thép thò ra, hai ngón vươn dài đâm thẳng
    const hand = at(46 * rise * (1 - back), 0);
    limb(g, at(-4, 0), elbow(at(-4, 0), hand, 26), hand);
    const tip = 46 + (TUNE.reach.finger - 46) * hit * (1 - back);
    for (const y of [-5, 4]) {
      for (const [w, color, o] of [[4.4, 0x6c7492, 0], [2.6, 0xaab4ca, -0.8], [0.9, 0xe6ebf6, -1.8]]) {
        g.fillStyle(color, rise);
        g.fillPoints([at(40 * (1 - back), y - w + o), at(tip - 10, y - w * 0.7 + o), at(tip + (y < 0 ? 0 : 6), y + o), at(tip - 10, y + w * 0.7 + o), at(40 * (1 - back), y + w + o)], true);
      }
    }
    return;
  }
  // Đấm một tay, hoặc hai tay chộp tới (Guard Toss, Deadlock)
  const reach = TUNE.reach[v.move];
  for (const y of v.move === 'rush' ? [-13, 13] : [0]) {
    const x = (20 * rise + (reach - 20) * hit) * (1 - back);
    const root = at(-4, y);
    const hand = at(x, y - 4 * hit);
    limb(g, root, elbow(root, hand, reach / 2 + 3), hand);
  }
}

export function echoDraw(g, r, s) {
  for (const v of s.arms) drawArm(g, v);
}

// Máy: đòn sắp dội trúng mình thì nhảy tránh
export function echoAdvise(r, s, f) {
  const [x, y] = [f.x, f.torso.position.y];
  const danger = s.echo.some((e) => {
    if (e.ms > 260 || Math.abs(e.y - y) > 80) return false;
    const [vx, vy] = e.move ? [e.ux, e.uy] : [e.vx, e.vy];
    return Math.abs(vx) > Math.abs(vy) && (x - e.x) * vx > 0 && Math.abs(x - e.x) < (e.move ? TUNE.reach[e.move] + 40 : 900);
  });
  return danger ? { jump: true } : null;
}
