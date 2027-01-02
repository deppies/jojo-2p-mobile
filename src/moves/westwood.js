// Chiêu của Viviano Westwood (Planet Waves): túm quăng, khoá Deadlock, đá hất lên trời, gọi thiên thạch từ hướng tự chọn.
// Lối chơi: lính gác vật lộn, giữ hay đẩy đối thủ vào đường bay của thiên thạch. Khắc tinh: kẻ nhanh, khó giữ.
// Số liệu để cân bằng nằm hết trong TUNE ngay dưới đây; file chung (Fighter, GameScene, ComAI) chỉ gọi các hàm ở đây.
// Trạng thái là dữ liệu thuần (WESTWOOD_STATE, WESTWOOD_TIMERS, f.attack, viên thiên thạch) nên Mandom tua lại được.
import { eyeOn } from '../splitview.js';
import Phaser from 'phaser';
import { tuned } from '../specials.js';
import { strike } from '../reach.js';
import { standsFirm } from './ringo.js';
import { erasing } from './okuyasu.js';
import { lead } from '../comsharp.js';
import { gauge, weigh } from '../aitune.js';
import { sfx } from '../audio/sfx.js';

const rand = (a, b) => a + Math.random() * (b - a);

// ===================== SỐ LIỆU WESTWOOD (chỉnh ở đây) =====================
// Đơn vị: ms = mili giây (1000 = 1 giây). damage: máu bị trừ (máu gốc: life.hp ở Luật chung). knock: lực hất văng.
// Bản dev: gõ TUNE.westwood trong Console để xem và đổi thử ngay trong trận.
export const TUNE = {
  // Guard Toss (chiêu thường): vươn tay túm theo hướng joystick, giữ rồi quăng; đang giữ thì đẩy joystick để đổi hướng quăng
  basic: {
    kind: 'toss', name: 'Guard Toss', // kiểu chiêu và tên hiện trên màn hình: đừng đổi
    damage: 4,
    knock: 30, // lực quăng
    windup: 170, // lấy đà (ms)
    active: 130, // tay vươn ra còn túm được trong bấy lâu (ms)
    speed: 10, // nhích tới theo cú vươn tay
    grip: 1000, // túm được thì giữ bấy lâu rồi mới quăng (ms)
    lag: 620, // túm hụt: đứng hở bấy lâu (ms)
    cooldown: 2500, // hồi chiêu thường (ms)
  },
  // Deadlock: đứng sát mới khoá được, kẹp cổ từ sau lưng rồi quật. Đang khoá vẫn gọi được thiên thạch
  deadlock: {
    cooldown: 12000, // hồi chiêu, tính từ lúc tung (ms)
    range: 80, // máy chỉ tung khi đối thủ trong tầm này
    damage: 6, // lúc quật ra
    knock: 12, // lực quật
    hold: 6000, // khoá bấy lâu (ms)
    tug: 0.5, // đối thủ lắc joystick: giờ khoá trôi nhanh thêm tỉ lệ này (0.5: lắc suốt thì 6 giây còn 4 giây)
    windup: 200, // lấy đà (ms)
    active: 130, // còn khoá được trong bấy lâu (ms)
    speed: 0, // tốc độ lao tới (0: không lao)
    lag: 320, // khoá hụt: đứng hở bấy lâu (ms)
  },
  // Boot Kick: đá hất đối thủ chéo lên trời
  kick: {
    cooldown: 6000, // hồi chiêu, tính từ lúc tung (ms)
    range: 100, // máy chỉ tung khi đối thủ trong tầm này
    damage: 25,
    knock: 17, // lực hất
    angle: 58, // hất chếch lên bao nhiêu độ
    windup: 230, // lấy đà (ms)
    active: 130, // chân còn tính trúng trong bấy lâu (ms)
    recover: 330, // thu chân về (ms)
    lunge: 6, // dồn người tới theo cú đá
  },
  // Cách gọi thiên thạch, chung cho Meteor Call và Giant Meteor: giữ joystick chọn hướng nó tới, buông ra là gọi
  call: {
    wait: 300, // bấm chiêu mà không đẩy joystick: chờ bấy lâu rồi gọi từ thẳng trên đầu (ms)
    arrive: 3000, // buông joystick xong bấy lâu thì thiên thạch tới nơi (ms)
    star: 1000, // đốm sáng ở xa hiện ra trước khi tới nơi bấy lâu (ms)
    lock: 500, // khoá đường bay và vụt tới trước khi tới nơi bấy lâu (ms)
  },
  // Meteor Call: một viên thiên thạch, gặp bục hay vách thì nổ
  meteor: {
    cooldown: 5000, // hồi chiêu, tính từ lúc tung (ms)
    range: 650, // máy chỉ tung khi đối thủ trong tầm này
    duration: 60,
    damage: 45,
    knock: 18,
    size: 24, // bán kính
  },
  // Giant Meteor: viên to hơn, xuyên qua bục và vách
  giant: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    range: 650, // máy chỉ tung khi đối thủ trong tầm này
    duration: 60,
    damage: 60,
    knock: 22,
    size: 36, // bán kính
  },
};
// ==========================================================================

const M = Phaser.Physics.Matter.Matter;
const clamp = Phaser.Math.Clamp;
const ease = (t) => t * t * (3 - 2 * t);
const seg = (t, a, b) => ease(clamp((t - a) / (b - a), 0, 1));
const FRAME = 1000 / 60;

// callAt: đang chọn hướng từ lúc này (0: không) · gripToss: hướng sắp quăng (null: đang khoá Deadlock hoặc không túm ai)
export const WESTWOOD_STATE = ['callBig', 'callDir', 'callHeld', 'callNext', 'gripToss', 'tossDir', 'tugDir'];
export const WESTWOOD_TIMERS = ['callAt', 'callFree', 'callDone', 'callNextAt', 'tossAt', 'tugAt', 'tugUntil'];

export function newGuard(f) {
  f.callAt = 0;
  f.callBig = false;
  f.callDir = { x: 0, y: -1 }; // thiên thạch tới từ phía nào
  f.callHeld = false; // đã đẩy joystick kể từ lúc bấm chưa
  f.callFree = 0; // joystick đang buông từ lúc này
  f.callNext = null; // hướng mới lệch hẳn, chờ giữ một chút mới nhận
  f.callNextAt = 0;
  f.callDone = 0; // gọi xong lúc này (Planet Waves hạ tay)
  f.gripToss = null;
  f.tossDir = null; // vừa quăng đi hướng này
  f.tossAt = 0; // quăng lúc này
  f.tugDir = null; // bị khoá: hướng joystick vừa rồi
  f.tugAt = 0;
  f.tugUntil = 0; // còn tính là đang lắc tới lúc này
}

// ---------- Gọi thiên thạch ----------
const LET_GO = 90; // joystick về giữa quá bấy lâu mới tính là buông (đổi phím, quét qua giữa thì chưa)
const TURN_HOLD = 70; // hướng lệch hẳn phải giữ bấy lâu mới nhận: nhả hai phím chéo không cùng lúc không làm lệch hướng
const LIFT = 260; // Planet Waves vung tay lên
const DROP = 380; // gọi xong thì hạ tay
const LOW = 0.26; // thiên thạch luôn tới chếch xuống ít nhất 15 độ
const FAR = 1150; // bắt đầu vụt tới từ xa bấy nhiêu
const GONE = 45; // cách người Westwood bấy nhiêu là tan (nửa thân rộng khoảng 25)

function startCall(f, now, big) {
  Object.assign(f, { callAt: now, callBig: big, callHeld: false, callFree: now, callNext: null, callDir: { x: 0, y: -1 } });
}

function skyward({ x, y }) {
  if (y <= -LOW) return { x, y };
  return Math.abs(x) < 0.2 ? { x: 0, y: -1 } : { x: Math.sign(x) * Math.sqrt(1 - LOW * LOW), y: -LOW };
}

// Hướng joystick đang xoay từ cur sang push: lệch ít thì theo ngay, lệch hẳn thì phải giữ TURN_HOLD
function steer(f, cur, push, now) {
  const near = (a) => a && a.x * push.x + a.y * push.y > 0.86;
  if (near(cur)) {
    f.callNext = null;
    return push;
  }
  if (!near(f.callNext)) f.callNextAt = now;
  f.callNext = push;
  return now - f.callNextAt >= TURN_HOLD ? push : cur;
}

// Gọi đầu Fighter.update. Trả về điều khiển còn dùng được. Đang chọn hướng thì bị đánh văng hay bị ghim vẫn giữ nguyên, chỉ chết mới mất
export function westwoodTick(f, input, now) {
  // Guard Toss đang giữ người: đẩy joystick để đổi hướng ném, chốt lúc bắt đầu vụt
  if (f.gripTarget && f.gripToss && input && input.dragging && input.aim && f.clinchUntil - now > WHIP) {
    f.gripToss = steer(f, f.gripToss, input.aim, now);
    if (Math.abs(f.gripToss.x) > 0.2) f.face = Math.sign(f.gripToss.x);
  }
  if (!f.callAt || !input) return input;
  if (f.hp <= 0) {
    f.callAt = 0;
    return input;
  }
  const push = input.dragging ? input.aim : null;
  if (push) {
    const first = !f.callHeld;
    f.callHeld = true;
    f.callFree = 0;
    f.callDir = first ? push : steer(f, f.callDir, push, now);
  } else if (!f.callFree) f.callFree = now;
  if (f.callFree && now - f.callFree >= (f.callHeld ? LET_GO : TUNE.call.wait)) release(f, now);
  f.busyUntil = Math.max(f.busyUntil, now + 50);
  f.rootUntil = Math.max(f.rootUntil, now + 50);
  f.standUntil = now + DROP + 80;
  f.basicBuf = f.specialBuf = f.jumpBuf = 0; // buông joystick là gọi, không tính là đánh thường
  return { ...input, move: 0, jump: false, drop: false, basic: false, special: false, cycle: false };
}

function release(f, now) {
  const dir = skyward(f.callDir);
  const big = f.callBig;
  f.callAt = 0;
  f.callDone = now;
  f.later(now + Math.max(0, TUNE.call.arrive - TUNE.call.star), () => {
    if (f.hp > 0) spawnMeteor(f.scene, f, dir, big);
  });
}

// Tay Planet Waves: 0 buông, 1 chỉ thẳng lên trời; vung lên có lấy đà, gọi xong thì hạ xuống
export function standLift(f, now) {
  if (f.callAt) {
    const t = now - f.callAt;
    return t < 90 ? -0.25 * ease(t / 90) : -0.25 + 1.25 * seg(t, 90, LIFT);
  }
  return 1 - seg(now - f.callDone, 80, DROP);
}

// ---------- Thiên thạch bay ----------
// Hai chặng: đốm sáng ở xa bám theo Westwood (star), rồi khoá đường bay và vụt thẳng tới chỗ Westwood đứng lúc khoá.
function spawnMeteor(scene, f, dir, big) {
  const T = big ? TUNE.giant : TUNE.meteor;
  const p = scene.spawnProjectile({
    kind: 'meteor', call: true, big, star: true, harmless: true, owner: f, x: 0, y: 0, vx: 0, vy: 0, dx: dir.x, dy: dir.y,
    r: T.size, damage: T.damage, knock: T.knock, frame: 0, open: false, seed: Math.random() * 1000,
  });
  follow(p);
}

function follow(p) {
  const o = p.owner;
  const d = skyward({ x: p.dx, y: p.dy }); // map xoay (Cape Canaveral) thì hướng xoay theo, vẫn phải từ trên xuống
  p.dx = d.x;
  p.dy = d.y;
  p.x = o.x + d.x * FAR;
  p.y = o.torso.position.y + d.y * FAR;
}

// Còn là thiên thạch đang được gọi (chưa bị Kraft Work ghim hay gõ, chưa mất đà)
export const isCalled = (p) => !!p.call && !p.energy && !p.falling;

// Viên Sale đã gõ rồi thả, đang bay: nổ lửa lớn như lúc Westwood gọi (người dùng yêu cầu 2026-12-27). Chỉ rơi xuống vì hết giờ thì không
export const isHurled = (p) => p.kind === 'meteor' && !!p.launched && !p.falling && !p.pinned;

// Một khung bay. Đặt p.end khi hết đường ('melt' tan sát Westwood, 'boom' đâm xuống đất, bục, vách): GameScene xét trúng người trước rồi mới gọi endMeteor.
// Trả về true khi đã bay ra khỏi map.
export function stepMeteor(scene, p) {
  p.frame += 1;
  if (p.star) {
    follow(p);
    if (p.frame < (TUNE.call.star - TUNE.call.lock) / FRAME) return false;
    p.star = p.harmless = false;
    p.left = Math.max(1, Math.round(TUNE.call.lock / FRAME));
    p.vx = (-p.dx * FAR) / p.left;
    p.vy = (-p.dy * FAR) / p.left;
    return false;
  }
  p.left -= 1;
  const n = Math.max(1, Math.ceil(Math.hypot(p.vx, p.vy) / 8));
  for (let i = 0; i < n; i++) {
    const y0 = p.y;
    p.x += p.vx / n;
    p.y += p.vy / n;
    if (p.owner.hp > 0 && bodyGap(p.owner, p.x, p.y) < GONE) p.end = 'melt';
    else if (blocked(scene, p, y0)) p.end = 'boom';
    if (p.end) return false;
  }
  return p.left < 0 && (p.x < -400 || p.x > scene.worldW + 400 || p.y > 1300);
}

// Chạm đất, vật đặc hay vách; bục mỏng thì xuyên qua. Viên to xuyên hết cho tới khi qua khỏi chỗ đã nhắm
function blocked(scene, p, y0) {
  const t = scene.terrain;
  const top = t.h(p.x);
  if (p.big) return p.left < 0 && p.y > top;
  if (p.y < top - 10) p.open = true;
  if (p.open && p.y > top) return true;
  return t.plats.some((q) => (q.solid || t.isSolid(q)) && q.active && Math.abs(p.x - q.x) < q.w / 2 && y0 <= q.y && p.y > q.y);
}

// Khoảng cách từ (x, y) tới người f (đoạn thẳng từ đầu tới chân)
function bodyGap(f, x, y) {
  const a = f.head.position;
  const [l, r] = [f.foot(f.lLegL), f.foot(f.lLegR)];
  const [bx, by] = [(l.x + r.x) / 2 - a.x, (l.y + r.y) / 2 - a.y];
  const k = clamp(((x - a.x) * bx + (y - a.y) * by) / (bx * bx + by * by || 1), 0, 1);
  return Math.hypot(x - a.x - bx * k, y - a.y - by * k);
}

// Đòn khi trúng người: văng theo hướng bay
export function meteorBlow(p, target) {
  const v = Math.hypot(p.vx, p.vy) || 1;
  const dir = Math.abs(p.vx) > 3 ? Math.sign(p.vx) : Math.sign(target.x - p.owner.x) || p.owner.face;
  return { damage: p.damage, knock: p.knock, special: true, meteor: true, dir, aim: { x: p.vx / v, y: p.vy / v } };
}

export function endMeteor(scene, p) {
  afterglow(scene, p);
  if (p.end === 'boom') {
    sfx(scene, 'meteor_boom', p.x, { rate: p.big ? 0.8 : 1 });
    blast(scene, p.x, p.y, p.r / 24 * 0.6, p);
    scene.cameras.main.shake(110, 0.005);
    return;
  }
  // Tan ngay trước mặt Westwood: vệt sáng rã thành tàn lửa và khói bay lướt qua hai bên
  sfx(scene, 'meteor_melt', p.x);
  const a = Math.atan2(p.vy, p.vx);
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    const b = a + side * rand(0.5, 1.5);
    const d = rand(30, 90);
    const c = scene.add.circle(p.x, p.y, rand(2, 5), i % 3 ? 0xffd890 : 0xffffff, 0.95).setDepth(6);
    scene.tweens.add({ targets: c, x: p.x + Math.cos(b) * d, y: p.y + Math.sin(b) * d - 20, scale: 0.2, alpha: 0, duration: rand(260, 520), ease: 'Quad.easeOut', onComplete: () => c.destroy() });
  }
  for (let i = 0; i < 6; i++) smoke(scene, p.x, p.y, p.r * 0.6, (i * Math.PI) / 3, 0.45);
}

// Trúng người: vệt trắng bùng thành lửa, cả trận khựng
export function meteorHit(scene, p) {
  sfx(scene, 'meteor_hit', p.x, { rate: p.big ? 0.8 : 1 });
  afterglow(scene, p);
  blast(scene, p.x, p.y, (p.r / 24) * 1.15, p);
  scene.cameras.main.shake(p.big ? 340 : 260, p.big ? 0.02 : 0.015);
  scene.hitstop(p.big ? 210 : 170);
}

// ---------- Hiệu ứng ----------
const FIRE = [0xffffff, 0xfff0a8, 0xffc648, 0xff8a2a, 0xe0461c];
const SMOKE = [0x4a4048, 0x6b5f5c, 0x8d8480];

function smoke(scene, x, y, r, a, alpha = 0.6, delay = 0) {
  const c = scene.add.circle(x + Math.cos(a) * r * 0.4, y + Math.sin(a) * r * 0.4, r * rand(0.5, 0.8), SMOKE[Math.floor(Math.random() * 3)], alpha).setDepth(5);
  scene.tweens.add({ targets: c, x: c.x + Math.cos(a) * r * 1.6, y: c.y + Math.sin(a) * r * 0.9 - 20 - r, scale: 2, alpha: 0, delay, duration: rand(520, 860), ease: 'Quad.easeOut', onComplete: () => c.destroy() });
}

// Lưỡi lửa nhọn đầu, chĩa theo góc a, bung ra rồi tắt
function tongue(scene, x, y, a, len, w, color, ms, depth) {
  const g = scene.add.graphics({ x, y }).setDepth(depth).setRotation(a).setScale(0.35, 0.6);
  g.fillStyle(color, 1);
  g.fillPoints([{ x: 0, y: -w * 0.4 }, { x: len * 0.3, y: -w }, { x: len * 0.62, y: -w * 0.5 }, { x: len, y: 0 }, { x: len * 0.62, y: w * 0.5 }, { x: len * 0.3, y: w }, { x: 0, y: w * 0.4 }], true);
  scene.tweens.add({ targets: g, scaleX: 1, scaleY: 1, duration: ms * 0.35, ease: 'Quad.easeOut' });
  scene.tweens.add({ targets: g, x: x + Math.cos(a) * len * 0.5, y: y + Math.sin(a) * len * 0.5, scaleY: 0, alpha: 0.2, delay: ms * 0.35, duration: ms * 0.65, ease: 'Quad.easeIn', onComplete: () => g.destroy() });
}

function blast(scene, x, y, k, p) {
  const fwd = Math.atan2(p.vy, p.vx);
  for (let i = 0; i < 7; i++) smoke(scene, x, y, 40 * k, (i / 7) * Math.PI * 2, 0.55, 90 + i * 14);
  // Lửa ba lớp, phía trước theo đà bay thì dài hơn
  for (const [n, len, w, color, ms, depth] of [[13, 128, 20, FIRE[4], 430, 6], [12, 104, 15, FIRE[3], 390, 6], [11, 80, 12, FIRE[2], 340, 7], [9, 54, 9, FIRE[1], 280, 7]]) {
    const turn = rand(0, 1);
    for (let i = 0; i < n; i++) {
      const a = ((i + turn) / n) * Math.PI * 2;
      const far = 0.75 + 0.45 * Math.max(0, Math.cos(a - fwd)) + 0.2 * Math.max(0, -Math.sin(a));
      tongue(scene, x, y, a, len * k * far * rand(0.75, 1.15), w * k, color, ms * rand(0.85, 1.15), depth);
    }
  }
  const core = scene.add.circle(x, y, 42 * k, FIRE[0], 1).setDepth(8);
  scene.tweens.add({ targets: core, scale: 1.5, alpha: 0, duration: 190, ease: 'Quad.easeOut', onComplete: () => core.destroy() });
  for (const [i, c] of [FIRE[0], FIRE[2]].entries()) {
    const ring = scene.add.circle(x, y, 40 * k).setStrokeStyle(7 - i * 3, c, 0.95).setDepth(7);
    scene.tweens.add({ targets: ring, scale: 4.2 + i, alpha: 0, duration: 330 + i * 110, ease: 'Cubic.easeOut', onComplete: () => ring.destroy() });
  }
  // Đá vỡ văng ra rồi rơi, tàn lửa lơ lửng bay lên
  const chips = Math.round(12 * k) + 4;
  for (let i = 0; i < chips; i++) {
    const a = fwd + rand(-1.7, 1.7);
    const d = rand(70, 190) * k;
    const s = rand(4, 10) * Math.sqrt(k);
    const c = scene.add.triangle(x, y, 0, s, s * 1.6, s * 1.3, s * 0.7, 0, i % 3 ? 0x5a3a34 : 0xff8a3a, 1).setDepth(7);
    const ms = rand(380, 620);
    scene.tweens.add({ targets: c, x: x + Math.cos(a) * d, rotation: rand(-9, 9), duration: ms, onComplete: () => c.destroy() });
    scene.tweens.add({ targets: c, y: y + Math.sin(a) * d * 0.5 - 40, duration: ms * 0.45, ease: 'Quad.easeOut' });
    scene.tweens.add({ targets: c, y: y + Math.sin(a) * d * 0.5 + 60, alpha: 0, delay: ms * 0.45, duration: ms * 0.55, ease: 'Quad.easeIn' });
  }
  for (let i = 0; i < 14; i++) {
    const c = scene.add.circle(x + rand(-50, 50) * k, y + rand(-40, 40) * k, rand(1.5, 3.5), i % 2 ? FIRE[2] : FIRE[3], 1).setDepth(7);
    scene.tweens.add({ targets: c, x: c.x + rand(-40, 40), y: c.y - rand(60, 170) * k, alpha: 0, delay: rand(60, 260), duration: rand(500, 1000), ease: 'Sine.easeOut', onComplete: () => c.destroy() });
  }
}

const TAIL = 15; // đuôi dài bằng quãng bay của bấy nhiêu khung hình
// Vệt sáng thon dài từ đầu viên đá kéo về sau
// sx, sy: đà để vẽ (mặc định là đà đang bay)
function streakShape(g, p, x, y, w, alpha, sx = p.vx, sy = p.vy) {
  const v = Math.hypot(sx, sy) || 1;
  const [ux, uy] = [sx / v, sy / v];
  for (const [len, half, color, a] of [[1, 1.25, 0xffb060, 0.28], [0.86, 0.8, 0xffe8b8, 0.6], [0.7, 0.48, 0xffffff, 1]]) {
    const L = v * TAIL * len;
    const r = p.r * half * w;
    g.fillStyle(color, a * alpha);
    g.fillPoints([
      { x: x + ux * r * 1.3, y: y + uy * r * 1.3 }, { x: x + ux * r * 0.7 - uy * r * 0.75, y: y + uy * r * 0.7 + ux * r * 0.75 }, { x: x - uy * r, y: y + ux * r },
      { x: x - ux * L, y: y - uy * L },
      { x: x + uy * r, y: y - ux * r }, { x: x + ux * r * 0.7 + uy * r * 0.75, y: y + uy * r * 0.7 - ux * r * 0.75 },
    ], true);
  }
}

// Vệt còn lưu lại trên trời một thoáng sau khi viên đá đã nổ hay tan
function afterglow(scene, p) {
  const g = scene.add.graphics().setDepth(5);
  streakShape(g, p, p.x, p.y, 0.8, 0.8);
  scene.tweens.add({ targets: g, alpha: 0, duration: 260, onComplete: () => g.destroy() });
}

// Vẽ viên đang được gọi: đốm sáng nhỏ xíu ở mép tầm nhìn, rồi vệt trắng cực nhanh
export function drawCalled(g, scene, p, now) {
  if (!p.star) return streakShape(g, p, p.x, p.y, 1, 1);
  // Viên đá còn ở rất xa ngoài màn hình: đốm sáng nằm đúng trên đường nó sẽ bay tới, sát mép màn hình
  const { x: cx, y: cy, zoom, hw, hh } = eyeOn(scene, p.owner);
  const o = { x: p.owner.x, y: p.owner.torso.position.y };
  const tx = Math.abs(p.dx) < 0.01 ? Infinity : (cx + Math.sign(p.dx) * (hw - 40) - o.x) / p.dx;
  const ty = (cy - hh + 150 / zoom - o.y) / p.dy; // chừa chỗ thanh máu
  const d = clamp(Math.min(tx, ty), 60, FAR);
  const [x, y] = [o.x + p.dx * d, o.y + p.dy * d];
  const k = clamp((p.frame * FRAME) / Math.max(1, TUNE.call.star - TUNE.call.lock), 0, 1);
  const s = (3 + 4 * k) * (p.big ? 1.3 : 1) * (1 + 0.25 * Math.sin(now / 38));
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? s * 0.32 : s * (i % 4 ? 1.1 : 1.9);
    pts.push({ x: x + Math.sin((i * Math.PI) / 4) * r, y: y - Math.cos((i * Math.PI) / 4) * r });
  }
  g.fillStyle(0xffffff, 0.35 + 0.55 * k);
  g.fillPoints(pts, true);
}

// Viên không còn bay theo đường gọi nữa: vẫn vẽ vệt sáng (người dùng chốt 2026-12-27). sx, sy: đà của vệt, số thuần nên Mandom tua được
// Bị ghim: đứng im đúng dáng lúc đang bay. Thả ra hay bị dội: vệt theo hướng bay mới. Rơi thẳng xuống: vệt xoay dần xuống và ngắn lại
const SHORT = 9; // vệt ngắn nhất: đà như đang bay nhanh bấy nhiêu điểm mỗi khung
export function keepStreak(p) {
  if (Math.hypot(p.vx, p.vy) > 1) [p.sx, p.sy] = [p.vx, p.vy];
}
export function drawLoose(g, p) {
  if (!p.pinned) {
    const k = p.falling ? 0.14 : 1;
    const v = Math.hypot(p.vx, p.vy);
    const [tx, ty] = p.falling ? [0, Math.max(SHORT, v)] : v > 1 ? [p.vx, p.vy] : [p.sx ?? 0, p.sy ?? SHORT];
    p.sx = (p.sx ?? tx) + (tx - (p.sx ?? tx)) * k;
    p.sy = (p.sy ?? ty) + (ty - (p.sy ?? ty)) * k;
  }
  streakShape(g, p, p.x, p.y, 1, 1, p.sx ?? 0, p.sy ?? SHORT);
}

// ---------- Túm: Guard Toss và Deadlock ----------
// Vươn hai tay chộp (Fighter.driveRush đưa người đi), chạm người hay Stand là túm được
function reachOut(f, now, b, toss) {
  const aim = f.aimInput || { x: f.face, y: 0 }; // không tự nhắm: không có hướng thì chộp thẳng ra trước mặt
  if (Math.abs(aim.x) > 0.2) f.face = Math.sign(aim.x);
  const start = now + b.windup;
  f.cooldownUntil = start + b.active + b.lag;
  f.busyUntil = start + b.active;
  f.attack = {
    rush: true, toss, special: !toss, no: ++f.punchNo, start, until: start + b.active, end: start + b.active, rise: 0,
    vec: toss ? { x: aim.x, y: aim.y } : { x: f.face, y: 0 }, speed: b.speed, dir: f.face, damage: f.boost(b.damage), knock: b.knock,
    onEnd: (t) => {
      // Hụt: chúi người, đứng hở
      f.rootUntil = Math.max(f.rootUntil, t + b.lag);
      f.busyUntil = Math.max(f.busyUntil, t + b.lag);
    },
  };
}

export const guardToss = (f, now) => reachOut(f, now, TUNE.basic, true);

export function hitGrab(scene, f, now) {
  const a = f.attack;
  const o = f.opponent;
  const sh = f.shoulder();
  // Hai cánh tay đang vươn, từ vai tới bàn tay; tay còn ở sau lưng thì chưa chộp được
  const P = f.pose();
  const arms = [P.handL, P.handR].filter((h) => (h.x - sh.x) * a.vec.x + (h.y - sh.y) * a.vec.y > 24).map((h) => strike(scene, o, sh, h, 14, now));
  const touched = arms.map((q) => q.touched).find(Boolean);
  if (!touched && !arms.some((q) => q.body)) return;
  if (now < o.iframeUntil || o.hp <= 0) return;
  if (touched) scene.hitStand(o, touched, now);
  f.attack = null;
  f.busyUntil = now;
  f.cooldownUntil = now + 250;
  // Ringo đang chờ True Man's World, ánh sáng Love Train, hay người đang bị ghim cứng: không túm được, chỉ như một cú đánh
  if (standsFirm(o, a) || erasing(o, now) || o.mods.shield || o.isFrozen(now)) return scene.applyHit(f, o, { damage: a.damage, knock: a.knock, dir: f.face }, now);
  f.gripToss = a.toss ? a.vec : null;
  f.callNext = null;
  f.clinch(o, now, a.toss ? TUNE.basic.grip : TUNE.deadlock.hold);
  scene.burst((f.x + o.x) / 2, sh.y + 10, 14, 0xffffff);
  scene.hitstop(a.toss ? 40 : 90);
  if (a.toss) return;
  scene.popText(f, 'DEADLOCK!', '#8fc8ff');
  f.later(now + 650, () => o.heldBy === f && scene.popText(o, 'SHAKE FREE!', '#ffffff')); // sau chữ DEADLOCK! cho khỏi đè nhau
  scene.cameras.main.shake(90, 0.006);
}

// Hết giờ giữ: quăng theo hướng đã chọn (Guard Toss) hay quật xuống trước mặt (Deadlock)
export function throwBlow(f) {
  const b = f.gripToss ? TUNE.basic : TUNE.deadlock;
  const aim = f.gripToss || undefined;
  return { damage: f.boost(b.damage), knock: b.knock, special: false, dir: (aim && Math.abs(aim.x) > 0.2 && Math.sign(aim.x)) || f.face, aim, noEcho: true };
}

// Guard Toss: giật vào sát ngực, ghì lại, nhấc bổng vòng qua đầu ra sau lấy đà, rồi vụt cả người đi theo hướng đã chọn.
// Tính ngược từ lúc quăng, nên đổi TUNE.basic.grip thì chỉ đoạn ghì dài ra hay ngắn lại.
const HOIST = 420; // bắt đầu nhấc lên trước lúc quăng bấy lâu
const WHIP = 110; // vụt đi trong bấy lâu
const FOLLOW = 420; // quăng xong: đà kéo người tới rồi thu về

// Góc hướng quăng tính theo hướng mặt (0: thẳng trước mặt, âm: chếch lên)
const tossAngle = (f, d) => Math.atan2(d.y, Math.abs(d.x) < 0.2 ? 0 : d.x * f.face);
// Vòng tay từ chỗ lấy đà tới lúc buông: quăng lên trời thì vòng ngắn hơn
const tossSweep = (d) => 2.3 - 1.1 * Math.max(0, -d.y);

// Nhịp quăng: up 0→1 nhấc lên lấy đà, whip 0→1 vụt đi, a góc người bị túm quanh vai
function tossBeat(f, now) {
  const left = f.clinchUntil - now;
  const end = tossAngle(f, f.gripToss);
  const start = end - tossSweep(f.gripToss);
  const up = seg(-left, -HOIST, -WHIP - 60);
  const whip = clamp(1 - left / WHIP, 0, 1) ** 1.6;
  return { up, whip, a: 0.75 + (start - 0.75) * up + (end - start) * whip };
}

// Người bị giữ nằm ở đâu so với người giữ h. tilt: ngả người (âm: ngửa ra sau), pull: bám theo nhanh cỡ nào
export function gripSpot(h, now) {
  const T = h.torso.position;
  if (!h.gripToss) return { x: h.x + h.face * 25, y: T.y + 14, tilt: -0.12, pull: 0.5 };
  const { up, whip, a } = tossBeat(h, now);
  const sh = h.shoulder();
  const r = 36 + 20 * up + 6 * whip;
  return { x: sh.x + h.face * Math.cos(a) * r, y: sh.y + Math.sin(a) * r, tilt: -0.1 - 1.25 * up + 0.75 * whip, pull: whip > 0 ? 0.85 : 0.45 };
}

// Buông tay: cả người lao theo cú quăng, bụi tung dưới chân, sóng xung kích, khựng một nhịp
export function tossOut(scene, f, o, aim, now) {
  f.tossAt = now;
  f.tossDir = aim;
  sfx(scene, 'throw', f.x);
  f.busyUntil = Math.max(f.busyUntil, now + FOLLOW);
  f.rootUntil = Math.max(f.rootUntil, now + FOLLOW);
  if (now >= f.stuckUntil) for (const p of [f.torso, f.head]) M.Body.setVelocity(p, { x: f.face * 7, y: p.velocity.y });
  if (f.isGrounded()) for (const d of [-26, 6, 34]) scene.puff(f.x + f.face * d, f.floorY - 2);
  const { x, y } = o.torso.position;
  scene.shock({ x, y, from: { x: x - aim.x * 40, y: y - aim.y * 40 } }, 1.8, 0x8fc4ff);
  scene.cameras.main.shake(170, 0.011);
  scene.hitstop(110);
}

// Người bị khoá lắc joystick qua lại (hay bấm liên tục phím hướng): giờ khoá trôi nhanh hơn
const TUG_MS = 380; // mỗi lần đổi hướng tính là đang lắc trong bấy lâu
export function struggle(f, input, now) {
  const h = f.heldBy;
  const dt = clamp(now - f.tugAt, 0, 50);
  f.tugAt = now;
  if (h.gripToss) return;
  const push = input && input.dragging ? input.aim : null;
  if (push && (!f.tugDir || push.x * f.tugDir.x + push.y * f.tugDir.y < 0.3)) f.tugUntil = now + TUG_MS;
  f.tugDir = push;
  if (now >= f.tugUntil) return;
  h.clinchUntil -= dt * TUNE.deadlock.tug;
  f.heldUntil -= dt * TUNE.deadlock.tug;
}

// ---------- Boot Kick ----------
function bootKick(f, now) {
  const b = TUNE.kick;
  const start = now + b.windup;
  const until = start + b.active;
  f.cooldownUntil = f.busyUntil = until + b.recover;
  f.rootUntil = Math.max(f.rootUntil, f.busyUntil);
  f.attack = { kick: true, melee: true, special: true, no: ++f.punchNo, start, until, end: until + b.recover, windup: b.windup, damage: f.boost(b.damage), knock: b.knock, dir: f.face };
}

const kicking = (f, now) => (f.attack && f.attack.kick && now < f.attack.end && !f.gripTarget ? f.attack : null);
const kickLeg = (f) => (f.face > 0 ? 'L' : 'R'); // chân sau vung lên

// Thế thân lúc đá: lấy đà thì chúi người, chân sau co ra sau; đá thì ngả người, chân quét từ dưới lên quá ngang ngực; rồi hạ chân.
// { lean, low, legs: [đùi trước, cẳng trước, đùi sau, cẳng sau] (góc, dương là ra sau), k: độ gắt }, hoặc null
export function bodyStance(f, now) {
  if (f.gripTarget && f.gripToss) {
    // Ghì thấp người xuống, nhấc lên thì ngửa hẳn ra sau dồn vào chân sau, vụt thì gập người giậm chân trước tới
    const { up, whip } = tossBeat(f, now);
    const m = (hold, back, out) => hold + (back - hold) * up + (out - back) * whip;
    return { lean: m(0.22, -0.55, 0.8), low: m(12, 9, 18), legs: [m(-0.55, -0.5, -0.95), m(0.45, -0.1, 0.1), m(0.4, 0.45, 0.85), m(0.85, 0.9, 1.15)], k: whip ? 0.8 : 0.35 };
  }
  const t = now - f.tossAt;
  if (f.tossDir && t < FOLLOW) {
    const k = 1 - seg(t, 170, FOLLOW);
    return { lean: (f.tossDir.y < -0.8 ? 0.1 : 0.85) * k, low: 18 * k, legs: [-0.95 * k, 0.1 * k, 0.85 * k, 1.15 * k], k: 0.5 };
  }
  const a = kicking(f, now);
  if (!a) return null;
  if (now < a.start) {
    const k = seg(now, a.start - a.windup, a.start - a.windup * 0.25);
    return { lean: 0.3 * k, low: 9 * k, legs: [-0.35 * k, 0.15 * k, 0.75 * k, 1.75 * k], k: 0.35 };
  }
  const up = clamp((now - a.start) / 70, 0, 1);
  const back = seg(now, a.until + 60, a.end);
  const m = (from, to) => (from + (to - from) * up) * (1 - back);
  return { lean: m(0.1, -0.5), low: 4 * (1 - back), legs: [m(-0.1, 0.16), m(0.1, 0.12), m(0.2, -1.95), m(0.9, -2.05)], k: back > 0 ? 0.3 : 0.75 };
}

// Bàn tay s lúc đá: tay trước giơ che ngực, tay sau vung ra sau giữ thăng bằng; null: tay buông bình thường
export function actingHand(f, s, now) {
  const off = s === f.gunArm ? -8 : 8;
  if (f.gripTarget && f.gripToss) {
    // Hai tay túm chặt ngực áo, theo sát người bị nhấc
    const { x, y } = f.gripTarget.torso.position;
    return { x: x + off * 0.6, y: y - 8 + off };
  }
  const t = now - f.tossAt;
  if (f.tossDir && t < FOLLOW) {
    // Buông ra: hai tay vươn hết cỡ theo hướng quăng rồi hạ xuống
    const sh = f.shoulder();
    const k = 1 - seg(t, 200, FOLLOW);
    return { x: sh.x + f.tossDir.x * 64 * k, y: sh.y + f.tossDir.y * 64 * k + 52 * (1 - k) + off };
  }
  const a = kicking(f, now);
  if (!a || now > a.until + 160) return null;
  const sh = f.shoulder();
  const k = seg(now, a.start - a.windup, a.start - 40);
  return s === f.gunArm ? { x: sh.x + f.face * (12 + 14 * k), y: sh.y + 46 - 30 * k } : { x: sh.x - f.face * 24 * k, y: sh.y + 52 - 14 * k };
}

export function hitKick(scene, f, now) {
  const a = f.attack;
  if (a.done) return;
  if (!a.gone) {
    a.gone = true;
    if (f.isGrounded()) scene.puff(f.x - f.face * 20, f.floorY - 2);
    if (now >= f.stuckUntil) for (const p of [f.torso, f.head]) M.Body.setVelocity(p, { x: f.face * TUNE.kick.lunge, y: p.velocity.y });
  }
  const o = f.opponent;
  const s = kickLeg(f);
  const foot = f.foot(f['lLeg' + s]);
  const shin = f['lLeg' + s].position;
  const knee = { x: 2 * shin.x - foot.x, y: 2 * shin.y - foot.y }; // cẳng chân đang đá
  if ((foot.x - f.x) * f.face < 8) return; // chân còn đang vung từ phía sau lên
  const { touched, body } = strike(scene, o, knee, foot, 13, now);
  if (!touched && !body) return;
  a.done = true;
  if (touched) scene.hitStand(o, touched, now);
  const r = (TUNE.kick.angle * Math.PI) / 180;
  const aim = { x: f.face * Math.cos(r), y: -Math.sin(r) };
  const at = { x: o.x, y: o.torso.position.y };
  scene.shock({ ...at, from: { x: at.x - aim.x * 40, y: at.y - aim.y * 40 } }, 1.6, 0x8fc4ff);
  scene.applyHit(f, o, { damage: a.damage, knock: a.knock, special: true, legs: true, dir: f.face, aim }, now); // legs: mất một tay không yếu đi (src/limbs.js)
  scene.hitstop(120);
}

// Vệt quét hình lưỡi liềm quanh điểm c, từ góc from tới góc to (theo hướng mặt), dày nhất ở đầu to
function crescent(g, f, c, from, to, R, fade) {
  for (const [r0, w, color, alpha] of [[R, R * 0.5, 0x8fc4ff, 0.45], [R * 0.94, R * 0.26, 0xffffff, 0.8]]) {
    const at = (i, r) => {
      const q = to + ((from - to) * i) / 12;
      return { x: c.x + f.face * Math.cos(q) * r, y: c.y + Math.sin(q) * r };
    };
    const pts = [];
    for (let i = 0; i <= 12; i++) pts.push(at(i, r0));
    for (let i = 12; i >= 0; i--) pts.push(at(i, r0 - w * (1 - i / 12)));
    g.fillStyle(color, alpha * fade);
    g.fillPoints(pts, true);
  }
}

// Vệt theo bàn chân lúc đá, theo người bị vụt đi lúc quăng
export function drawSwing(g, f, now) {
  if (f.gripTarget && f.gripToss) {
    const { whip, a } = tossBeat(f, now);
    if (whip > 0) crescent(g, f, f.shoulder(), a - tossSweep(f.gripToss) * whip, a, 96, 0.9);
  } else if (f.tossDir && now - f.tossAt < 200) {
    const a = tossAngle(f, f.tossDir);
    crescent(g, f, f.shoulder(), a - tossSweep(f.tossDir), a, 100, 1 - (now - f.tossAt) / 200);
  }
  const a = kicking(f, now);
  if (!a || now < a.start || now > a.start + 200) return;
  const hip = { x: f.x, y: f.torso.position.y + 26 };
  const foot = f.foot(f['lLeg' + kickLeg(f)]);
  const lead = Math.atan2(foot.y - hip.y, f.face * (foot.x - hip.x));
  const from = Math.min(2.1, lead + 2.3);
  if (lead <= from) crescent(g, f, hip, from, lead, 92, 1 - (now - a.start) / 200);
}

// ---------- Máy ----------
// Đang chọn hướng: giữ joystick về phía đối thủ để thiên thạch bay xuyên qua họ rồi buông. false: không phải lúc đó
function westwoodSteer(me, foe, now, out) {
  if (me.heldBy) return false; // đang bị khoá: lo lắc ra trước
  if (me.gripTarget && me.gripToss) {
    // Guard Toss đang giữ: quăng vào đường thiên thạch sắp tới, không có thì quăng vào tường gần
    const { due, side } = incoming(me, now);
    const left = me.x < me.scene.worldW - me.x;
    const near = Math.min(me.x, me.scene.worldW - me.x) < 520;
    const s = due > 0 && due < 1700 && side ? side : near ? (left ? -1 : 1) : me.face;
    out.aim = { x: s * 0.94, y: -0.34 };
    out.dragging = true;
    return true;
  }
  if (!me.callAt) return false;
  const a = me.aimAt(foe);
  out.aim = me.gripTarget ? { x: me.face * 0.9, y: -0.44 } : a;
  out.dragging = now - me.callAt < 360;
  return true;
}

// Viên vừa gọi: còn bao lâu nữa tới (ms, âm hay 0: không có), tới từ bên nào
function incoming(me, now) {
  const due = me.callDone ? me.callDone + TUNE.call.arrive - now : 0;
  return { due, side: Math.abs(me.callDir?.x ?? 0) > 0.2 ? Math.sign(me.callDir.x) : 0 };
}

// Thiên thạch sắp tới: đứng sao cho đối thủ ở đúng phía nó bay tới và không quá xa. null: đi lại bình thường
// Máy base: có nên vươn tay túm lúc này không. Đang có thiên thạch tới thì canh túm sát giờ, giữ đối thủ lại cho nó đập trúng;
// thiên thạch gọi được ngay thì gọi trước đã
function grabNow(me, now) {
  const { due } = incoming(me, now);
  if (due > 0) return due > 420 && due < 1250;
  return [TUNE.meteor, TUNE.giant].every((t) => me.specialReady(now, me.char.specials.findIndex((sp) => sp.tune === t)) < 1);
}

function guardStand(me, foe, now) {
  const { due, side } = incoming(me, now);
  if (!(due > 0 && due < (me.sharp ? 2600 : 1500)) || !side) return null;
  const dx = foe.x - me.x;
  const s = Math.sign(dx) || 1;
  if (s !== side) return { move: s, jump: Math.abs(dx) < 140 }; // đang sai phía: vượt qua đối thủ
  // Máy base: đối thủ vừa đánh xong, chưa đánh lại được, hay thiên thạch sắp tới: áp hẳn vào mà túm
  const close = me.sharp && (due < 1300 || foe.basicReadyAt - now > 350);
  return { move: Math.abs(dx) > (close ? 75 : 240) ? s : 0 };
}

// Mốc: số của chiêu lúc bài đánh dưới đây được viết (2026-12-28). Máy so TUNE với mốc rồi tự đổi cách đánh (src/aitune.js).
// KHÔNG sửa bảng này khi chỉnh TUNE, sửa theo là máy hết biết số đã đổi. Chỉ sửa khi viết lại bài đánh.
// power: tổng sát thương (cộng điểm cho hiệu ứng riêng); time: lấy đà cộng thu về (ms)
const MARK = {
  basic: { power: 14, time: 790 },
  deadlock: { power: 26, time: 520 },
  kick: { power: 25, time: 560 },
  meteor: { power: 45, time: 3000 },
  giant: { power: 60, time: 3000 },
};
const arrive = () => TUNE.call.arrive;
const { worth } = gauge(TUNE, MARK, {
  basic: (B) => B.damage + 10, // túm được còn quăng, giữ lại cho thiên thạch
  deadlock: (B) => B.damage + B.hold / 300, // khoá một giây rưỡi đáng bằng 5 máu
  kick: (B) => B.damage,
  meteor: (B) => B.damage,
  giant: (B) => B.damage,
}, { kick: (B) => B.windup + B.recover, meteor: arrive, giant: arrive });
const KEYS = ['deadlock', 'kick', 'meteor', 'giant'];
const westwoodPlan = (me, foe, dist, now) => weigh((can) => westwoodPick(me, foe, dist, now, can), {
  worth,
  slots: me.char.specials.map((sp) => KEYS.filter((k) => TUNE[k] === sp.tune)),
  jab: { ready: me.basicReady(now) >= 1 && dist < 125, key: 'basic' },
});
// Nên dùng chiêu nào lúc này: { slot, odds } (odds: tỉ lệ tung mỗi khung hình), null: chưa cần
// Ếch của Giorno, thế chờ phản đòn của Pucci: túm thì được, đá vào thì bị dội lại
const bounces = (foe, now) => !!foe.gio?.life.some((q) => q.kind === 'frog') || (['lure', 'zero'].includes(foe.attack?.puc) && now < foe.attack.until);
// can: ô nào được đưa ra (weigh hỏi lại khi có chiêu đáng hơn hẳn)
function westwoodPick(me, foe, dist, now, can) {
  const at = (tune) => me.char.specials.findIndex((sp) => sp.tune === tune);
  const ok = (tune) => me.specialReady(now, at(tune)) >= 1;
  const use = (tune) => can(at(tune)) && ok(tune) && !(tune === TUNE.kick && bounces(foe, now));
  const go = (tune, odds) => ({ slot: at(tune), key: KEYS.find((k) => TUNE[k] === tune), odds });
  if (me.gripTarget) {
    if (me.gripToss || me.clinchUntil - now < TUNE.call.arrive + 400) return null;
    return use(TUNE.giant) ? go(TUNE.giant, 0.12) : use(TUNE.meteor) ? go(TUNE.meteor, 0.12) : null;
  }
  const { due } = incoming(me, now);
  const falling = due > 250; // đã có viên đang trên đường tới: giữ đối thủ lại cho nó trúng
  const level = Math.abs(foe.torso.position.y - me.torso.position.y) < 70;
  if (me.sharp && !falling && dist > 60) {
    // Máy base: gọi thiên thạch trước rồi mới áp sát; hai viên cùng sẵn thì để viên to cho lúc khoá được
    if (use(TUNE.meteor)) return go(TUNE.meteor, 0.08);
    if (use(TUNE.giant) && !ok(TUNE.deadlock)) return go(TUNE.giant, 0.08);
  }
  if (me.sharp) {
    // Khoá, đá không lao: chỉ ra tay khi tính ra lúc tay chân vươn tới thì họ còn đứng đó
    const near = (b, r) => dist < 220 && use(b) && ((at2) => at2.d < r && Math.abs(at2.dy) < 60)(lead(me, foe, b.windup + 40));
    if (near(TUNE.deadlock, TUNE.deadlock.range + 8)) return { ...go(TUNE.deadlock, 0.6), now: true };
    if (near(TUNE.kick, TUNE.kick.range) && !(ok(TUNE.deadlock) && falling)) return { ...go(TUNE.kick, 0.5), now: true };
  } else
  // Khoá và đá phải đứng sát: quyết từ xa hơn tầm một quãng rồi ComAI đi tới (close: hụt tầm thì thôi, không tung bừa)
  if (dist < TUNE.deadlock.range + 90 && level && use(TUNE.deadlock)) return { ...go(TUNE.deadlock, falling ? 0.25 : 0.12), close: true };
  // Đang chờ thiên thạch thì để dành cú đá tới lúc nó sắp tới, hất người vào đường bay
  if (!me.sharp && falling && due < 750 && dist < TUNE.kick.range + 50 && level && use(TUNE.kick)) return { ...go(TUNE.kick, 0.3), close: true };
  if (!me.sharp && dist < TUNE.kick.range + 50 && level && use(TUNE.kick)) return { ...go(TUNE.kick, falling ? 0.04 : 0.08), close: true };
  if (dist > 140 && dist < TUNE.giant.range && use(TUNE.giant)) return go(TUNE.giant, 0.045);
  if (dist > 140 && dist < TUNE.meteor.range && use(TUNE.meteor)) return go(TUNE.meteor, 0.045);
  return null;
}

// Thiên thạch của đối thủ đang vụt qua chỗ mình: nên chạy về phía nào (null: không sao)
function dodgeMeteor(scene, me) {
  const { x, y } = me.torso.position;
  for (const p of scene.projectiles) {
    if (!isCalled(p) || p.star || p.pinned || p.owner === me) continue;
    const v = Math.hypot(p.vx, p.vy) || 1;
    const off = ((x - p.x) * p.vy - (y - p.y) * p.vx) / v; // lệch khỏi đường bay bao xa
    if (Math.abs(off) < p.r + 60) return { id: p.id, dir: Math.sign(off) || 1 };
  }
  return null;
}

// Khối máy: ComAI, aisense, comsharp hỏi ở đây, không biết tên nhân vật. Nghĩa từng mục: đầu src/aisense.js
const ai = {
  plan: westwoodPlan,
  temper: () => ({ wait: 0.6, dodge: 0.6, cast: 1.2, space: 0 }), // hung hăng, say đánh nhau (Survivor): lao vào túm liền tay, ít chịu lùi
  steer: westwoodSteer, // đang giữ người sắp quăng, đang chọn hướng gọi thiên thạch
  stand: guardStand, // đứng sao cho đối thủ nằm trên đường thiên thạch
  mayBasic: grabNow,
  basicBox: [70, 70],
  basicClose: true,
  // Người khác dè chừng Westwood
  casting: (f) => !!f.callAt,
  incoming: dodgeMeteor,
};

// Dáng đi, chạy (src/gait.js): lính gác nặng, chắc, vai lắc nhẹ; chạy thì hơi khom, tay gập vung ít, dậm bước
const GAIT = {
  walk: { width: 84, duty: 0.46, glide: 1.2, lift: 11, low: 6, bob: 4, lean: 0.05, roll: 0.04, head: 0, main: [0, 0.22, 0.17, 0.1], off: [0, 0.22, 0.17, 0.1] },
  run: { width: 90, duty: 0.38, glide: 1, lift: 24, low: 9, bob: 4, lean: 0.2, roll: 0.05, head: -0.03, main: [0, 0.85, 0.28, 0.16], off: [0, 0.85, 0.28, 0.16], dust: true },
};

// ===================== KHAI BÁO NHÂN VẬT =====================
// Tên, Stand, hình vẽ, chiêu thường và bộ chiêu đặc biệt. characters.js chỉ gom danh sách các nhân vật.
// ---------- Viviano Westwood — Planet Waves ----------
// Stand kéo thiên thạch từ ngoài vũ trụ về phía chính Westwood; thiên thạch tan ngay trước khi chạm người gọi.
const westwood = {
  id: 'westwood',
  tune: TUNE, // số liệu ở đầu file; trang design/chinh-so.html đọc và ghi khối này
  ai,
  name: 'Viviano Westwood',
  stand: 'Planet Waves',
  standColor: 0x8fa2ff,
  gait: GAIT,
  standMelee: false, // Planet Waves không đánh cận chiến: Westwood tự đánh
  look: { sn: 'westwood' }, // hình vẽ trong src/sticknodes.js
  standLook: { sn: 'planetWaves', aura: [0xff4a1c, 0xffd596, 0xff8c3c] },
  standMoves: ['Meteor Call', 'Giant Meteor'], // Planet Waves chỉ hiện khi gọi thiên thạch
  basic: TUNE.basic,
  basicSpan: 130, // đứng yên mà đánh thường thì trúng người cách bấy nhiêu (đo trong trận, tâm tới tâm); chỉ để máy biết giữ khoảng cách. Đổi tầm đánh thường thì đo lại
  // inClinch: tung được cả lúc đang khoá Deadlock
  habits: { space: 0, wait: 0, punish: 1, cast: 6 }, // nết của máy base: hung hãn, lao vào túm
  specials: [
    tuned(TUNE.deadlock, { name: 'Deadlock', noBounce: true, run: (f, opp, now) => reachOut(f, now, TUNE.deadlock, false) }),
    tuned(TUNE.kick, { name: 'Boot Kick', run: (f, opp, now) => bootKick(f, now) }),
    tuned(TUNE.meteor, { name: 'Meteor Call', aimless: true, inClinch: true, run: (f, opp, now) => startCall(f, now, false) }),
    tuned(TUNE.giant, { name: 'Giant Meteor', aimless: true, inClinch: true, run: (f, opp, now) => startCall(f, now, true) }),
  ],
};

export default westwood;
