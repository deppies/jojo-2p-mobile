// Chiêu riêng của Ringo Roadagain: khẩu Colt 6 viên (Quick Draw, Fan the Hammer, True Man's World, Deadeye), nạp đạn, tua thời gian, và lối đánh của máy.
// Fighter và GameScene chỉ móc vào đây vài dòng. Mọi trạng thái nằm trên Fighter (tên ở RINGO_STATE, RINGO_TIMERS) để Mandom tua lại được, kể cả số đạn trong ổ.

import Phaser from 'phaser';
import { tuned } from '../specials.js';
import { chance } from '../chance.js';
import { aiOf, comingShots, farThreat, kindOf, openFor, shotsBlocked } from '../aisense.js';
import { leadShot } from '../comsharp.js';
import { gauge, weigh } from '../aitune.js';
import { sfx } from '../audio/sfx.js';

const M = Phaser.Physics.Matter.Matter;
const clamp = Phaser.Math.Clamp;

// ===================== SỐ LIỆU RINGO (chỉnh ở đây) =====================
// Đơn vị: ms = mili giây (1000 = 1 giây). damage: máu bị trừ (máu gốc: life.hp trong src/rules.js). knock: lực hất văng.
// Bản dev: gõ TUNE.ringo trong Console để xem và đổi thử ngay trong trận.
export const TUNE = {
  // Khẩu Colt: mọi chiêu súng dùng chung một ổ đạn, hết thì tự nạp cả ổ
  gun: {
    rounds: 6, // số viên trong ổ
    reload: 2500, // hết đạn thì nạp cả ổ trong bấy lâu (ms), lúc nạp không bắn được
    walk: 0.45, // đang bắn Quick Draw hay đang nạp: tốc độ đi nhân với số này
  },
  // Quick Draw (chiêu thường): rút súng, duỗi một tay bắn một phát rồi kéo búa. Làm khựng và đẩy lùi. Chỉ đòn mạnh cắt được
  basic: {
    kind: 'shot', name: 'Quick Draw', // kiểu chiêu và tên: đừng đổi
    cooldown: 1500, // ms hồi giữa hai phát
    aim: 120, // súng giơ lên xong còn ngắm bấy lâu rồi mới nổ (ms); rút súng mất 230 ms
    damage: 20, // sát thương một phát
    knock: 30, // lực đẩy lùi
    speed: 34, // tốc độ đạn
    push: 6, // súng giật, đẩy Ringo lùi lại
    kick: 1.5, // súng và cánh tay giật mạnh cỡ nào (1 là vừa)
  },
  // Fan the Hammer: gạt búa bắn hết đạn còn trong ổ, viên nào cũng hất văng. Đang đẩy joystick về hướng nào thì bắn đúng hướng đó; không đẩy thì nòng nảy nhẹ lên dần
  fan: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    duration: 300, // bận ít nhất bấy lâu (ms), bắn hết đạn mới xong
    range: 330, // máy chỉ tung khi đối thủ trong tầm này
    windup: 130, // súng giơ lên xong bấy lâu thì nổ viên đầu (ms)
    gap: 110, // hai viên cách nhau (ms)
    damage: 7, // sát thương mỗi viên
    knock: 9, // lực hất văng mỗi viên
    speed: 32, // tốc độ đạn
    climb: 4, // không đẩy joystick: mỗi viên nòng nảy lên thêm bấy nhiêu độ
    climbMax: 16, // nòng nảy lên tối đa (độ)
    push: 3, // mỗi viên đẩy Ringo lùi lại
  },
  // True Man's World: đứng chờ, bị đối thủ gây sát thương thì mất đủ máu nhưng đứng vững và bắn trả một phát tự nhắm. Bẫy map không tính
  duel: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    duration: 300, // bận ít nhất bấy lâu (ms)
    range: 190, // máy chỉ tung khi đối thủ trong tầm này
    wait: 1500, // đứng chờ bấy lâu (ms)
    lag: 450, // không ai đánh: đứng hở bấy lâu (ms)
    answer: 110, // ăn đòn xong bấy lâu thì súng nổ (ms)
    damage: 40, // sát thương phát bắn trả
    knock: 15, // lực hất văng
    speed: 42, // tốc độ đạn
  },
  // Deadeye: đứng yên ngắm bằng joystick, thả joystick là bắn (kéo về giữa rồi thả thì ngắm tiếp). Trượt thì đứng hở. Chỉ đòn mạnh cắt được
  deadeye: {
    cooldown: 10000, // hồi chiêu, tính từ lúc tung (ms)
    duration: 300, // bận ít nhất bấy lâu (ms)
    range: 900, // máy chỉ tung khi đối thủ trong tầm này
    full: 1500, // ngắm đủ bấy lâu thì đau hết mức (ms)
    hold: 4000, // ngắm quá bấy lâu thì tự bắn (ms)
    minDamage: 20, // sát thương khi bắn ngay
    damage: 50, // sát thương khi ngắm đủ
    knock: 16, // lực hất văng
    speed: 46, // tốc độ đạn
    miss: 1000, // bắn trượt: đứng hở bấy lâu (ms)
  },
  // Six Second Rewind: vặn đồng hồ rồi cả trận quay về 6 giây trước (6 giây là theo truyện, nằm ở GameScene). Dùng bao nhiêu lần cũng được, nhưng không bao giờ lùi quá mốc vừa tua về. Chỉ chết mới cản được
  rewind: {
    cooldown: 6000, // hồi chiêu, tính từ lúc tua xong (ms). 6 giây là vừa đủ để lần sau vẫn tua trọn 6 giây; ít hơn thì lần sau tua ngắn lại
    duration: 400, // vặn đồng hồ bấy lâu (ms)
    daze: 200, // tua xong: đối thủ không làm được gì trong bấy lâu (ms), Ringo thì làm được ngay
  },
};
// ======================================================================

// gunMode: '' súng trong bao · 'quick' Quick Draw · 'fan' · 'duel' đang chờ · 'answer' đang bắn trả · 'whiff' chờ hụt · 'eye' Deadeye
export const RINGO_STATE = ['ammo', 'gunMode', 'drawAim', 'drawGrab', 'drawUp', 'drawKeep', 'drawFired', 'fanNo', 'fanBase', 'fanClimb', 'reloadN', 'kick', 'eyeLet', 'eyeNext'];
export const RINGO_TIMERS = ['reloadAt', 'duelAt', 'eyeNextAt'];

export function newGun(f) {
  f.ammo = f.char.gun ? TUNE.gun.rounds : 0;
  f.gunMode = '';
  f.drawAt = 0; // bắt đầu rút súng
  f.drawAim = 0; // súng giơ lên xong ngắm bao lâu thì nổ
  f.drawGrab = GRAB; // với tay xuống bao tới lúc này
  f.drawUp = UP; // súng giơ lên xong lúc này
  f.drawKeep = KEEP; // nổ súng xong còn cầm súng bấy lâu
  f.drawFired = false;
  f.fanNo = 0; // Fan the Hammer: đã bắn mấy viên
  f.fanBase = null; // hướng tay đang ghì (chưa cộng độ nảy)
  f.fanClimb = 0; // nòng đang nảy lên bao nhiêu (radian)
  f.reloadAt = 0; // bắt đầu nạp đạn
  f.reloadN = 0; // nạp đạn: đã đẩy ra mấy vỏ
  f.duelAt = 0; // True Man's World: bắt đầu chờ
  f.eyeLet = false; // Deadeye: đã thả joystick, chốt hướng, chờ súng nổ
  f.eyeNext = null; // Deadeye: hướng lệch hẳn đang chờ nhận
  f.eyeNextAt = 0;
  f.kick = 1; // phát vừa rồi giật mạnh cỡ nào
}

// Nhịp động tác (chỉ để vẽ, ms)
const GRAB = 100;
const UP = 230;
const KEEP = 520;
const STOW = 180; // tra súng vào bao
const COCK = [190, 420]; // kéo búa sau mỗi phát đơn, tính từ lúc nổ

// Các mốc (tính từ drawAt) của lần rút súng đang diễn ra
export function drawTimes(f) {
  const fire = f.drawUp + f.drawAim;
  return { fire, hold: fire + f.drawKeep, end: fire + f.drawKeep + STOW };
}

const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
// Đi từ 0 tới 1 trong khoảng a..b, êm ở hai đầu
const seg = (t, a, b) => {
  const k = clamp((t - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};
const rotate = (v, a) => ({ x: v.x * Math.cos(a) - v.y * Math.sin(a), y: v.x * Math.sin(a) + v.y * Math.cos(a) });
const arm = (f, s, to) => f.driveArmTo(f['uArm' + s], f['lArm' + s], to);
const backArm = (f) => (f.gunArm === 'R' ? 'L' : 'R');
const forward = (f) => f.aimInput || { x: f.face, y: 0 }; // không tự nhắm: không có hướng thì bắn thẳng về phía mặt

export const canShoot = (f) => f.ammo > 0 && !f.reloadAt;
// Phần đã nạp (0..1); đủ đạn thì là 1
export const loaded = (f, now) => (f.reloadAt ? clamp((now - f.reloadAt) / TUNE.gun.reload, 0, 1) : f.ammo > 0 ? 1 : 0);
// Bóp cò lúc ổ rỗng: chỉ nghe "cạch", không mất hồi chiêu
export const dryFire = (f) => {
  f.scene.popText(f, 'CLICK!', '#c9ced8');
  sfx(f.scene, 'dry', f.x);
};
// Đang bắn Quick Draw hay đang nạp thì đi chậm lại
export const gunWalk = (f, now) => (f.reloadAt || (f.gunMode === 'quick' && f.drawAt && now < f.drawAt + drawTimes(f).hold) ? TUNE.gun.walk : 1);

// ---------- Rút súng ----------
function draw(f, now, mode, { grab = GRAB, up = UP, aim = 0, keep = KEEP }) {
  Object.assign(f, { drawAt: now, gunMode: mode, drawGrab: grab, drawUp: up, drawAim: aim, drawKeep: keep, drawFired: false, duelAt: 0 });
  f.aimDir = forward(f);
  const t = drawTimes(f);
  f.busyUntil = now + t.fire;
  f.cooldownUntil = now + t.hold;
  f.gunUntil = now + t.end;
}

function stand(f, until) {
  f.busyUntil = f.rootUntil = until;
}

export const quickDraw = (f, now) => draw(f, now, 'quick', { aim: TUNE.basic.aim });

function startFan(f, now) {
  const k = TUNE.fan;
  draw(f, now, 'fan', { grab: 90, up: 220, aim: k.windup, keep: (f.ammo - 1) * k.gap + 380 });
  f.fanNo = 0;
  f.fanClimb = 0;
  f.fanBase = f.aimDir;
  stand(f, f.drawAt + drawTimes(f).hold);
}

function startEye(f, now) {
  draw(f, now, 'eye', { grab: 130, up: 360, aim: TUNE.deadeye.hold, keep: TUNE.deadeye.miss });
  stand(f, f.drawAt + drawTimes(f).fire);
  f.eyeLet = false;
  f.eyeNext = null;
  f.basicBuf = 0; // cú thả joystick ngay trước lúc bấm chiêu không tính là bắn
}

// Deadeye: nòng súng theo joystick. Lệch hẳn hướng thì phải giữ một nhịp mới nhận: nhả hai phím chéo không cùng lúc không làm lệch phát bắn
const TURN_HOLD = 70;
function steerEye(f, now) {
  const to = f.aimInput;
  if (!to || f.eyeLet) return;
  const near = (v) => v && v.x * to.x + v.y * to.y > 0.86;
  if (near(f.aimDir)) f.eyeNext = null;
  else {
    if (!near(f.eyeNext)) f.eyeNextAt = now;
    f.eyeNext = to;
    if (now - f.eyeNextAt < TURN_HOLD) return;
  }
  f.aimDir = to;
}

function startDuel(f, now) {
  f.cancelDraw();
  f.gunMode = 'duel';
  f.duelAt = now;
  stand(f, now + TUNE.duel.wait + TUNE.duel.lag);
}

// Hết giờ hay bị cắt ngang: súng về bao
export function dropGun(f) {
  f.gunMode = '';
  f.duelAt = 0;
}

// ---------- True Man's World: ăn đòn mà đứng vững ----------
// Fighter.takeHit hỏi: đòn này có bị "chịu" không (vẫn mất máu, không văng, không khựng, không bị túm)
export const standsFirm = (f, atk) => !atk.echoed && (f.gunMode === 'duel' || (f.gunMode === 'answer' && !f.drawFired));

export function answerHit(f, now) {
  if (f.gunMode !== 'duel') return; // đang rút súng bắn trả rồi: đòn sau chỉ mất máu
  draw(f, now, 'answer', { grab: 0, up: Math.round(TUNE.duel.answer * 0.7), aim: Math.round(TUNE.duel.answer * 0.3), keep: 620 });
  stand(f, now + drawTimes(f).fire + 260);
  f.scene.popText(f, "TRUE MAN'S WORLD!", '#ffd84a');
  f.scene.puff(f.x, f.floorY);
}

// ---------- Mỗi khung ----------
// Gọi đầu Fighter.update. Trả về điều khiển còn dùng được
export function ringoTick(f, input, now) {
  if (!f.char.gun) return input;
  const lost = f.isStunned(now) || f.isFrozen(now) || !!f.heldBy;
  if (f.gunMode && lost) f.cancelDraw(); // bị đánh văng, bị ghim cứng hay bị khóa cổ: mất phát bắn
  if (f.gunMode === 'duel' && now >= f.duelAt + TUNE.duel.wait) f.gunMode = 'whiff';
  if (f.gunMode === 'whiff' && now >= f.duelAt + TUNE.duel.wait + TUNE.duel.lag) dropGun(f);
  if (f.gunMode === 'eye' && !f.drawFired && input) {
    // Thả joystick: bắn ngay (súng chưa giơ xong thì chờ giơ xong). Thả đúng lúc cả trận đang khựng thì nằm ở basicBuf
    if (!f.eyeLet && (input.basic || now < f.basicBuf)) {
      f.eyeLet = true;
      f.drawAim = clamp(now - f.drawAt - f.drawUp, 0, f.drawAim);
    }
    f.basicBuf = f.specialBuf = 0;
    input = { ...input, basic: false, special: false }; // thả ra là bắn Deadeye, không tính là đánh thường
  }
  if (f.drawAt) tickDraw(f, now);
  tickReload(f, now);
  return input;
}

function tickDraw(f, now) {
  const t = now - f.drawAt;
  const { fire, end } = drawTimes(f);
  if (t >= end) {
    f.drawAt = 0;
    return dropGun(f);
  }
  if (f.gunMode === 'fan') return tickFan(f, t - fire, now);
  if (f.drawFired) return;
  if (f.gunMode === 'answer') f.aimDir = f.aimAt(f.opponent); // ngoại lệ của luật không tự nhắm (người dùng chọn 2026-12-23)
  else if (f.gunMode === 'eye') steerEye(f, now);
  else if (f.aimInput) f.aimDir = f.aimInput;
  if (Math.abs(f.aimDir.x) > 0.2) f.face = Math.sign(f.aimDir.x);
  if (t < fire) return;
  f.drawFired = true;
  if (f.gunMode === 'quick') {
    const b = TUNE.basic;
    fireShot(f, now, b, b.damage, { light: true, basic: true, kick: b.kick });
    recoil(f, b.push);
    f.scene.cameras.main.shake(60, 0.003);
  } else if (f.gunMode === 'answer') {
    fireShot(f, now, TUNE.duel, TUNE.duel.damage, { kick: 1.5, onHit: (q) => heavyHit(f, q) });
    f.scene.cameras.main.shake(120, 0.006);
  } else fireEye(f, t - f.drawUp, now);
}

function fireEye(f, aimed, now) {
  const d = TUNE.deadeye;
  const k = clamp(aimed / d.full, 0, 1);
  stand(f, now + d.miss); // trượt thì đứng hở; trúng thì onHit cho cử động lại ngay
  f.cooldownUntil = f.busyUntil;
  const shotAt = f.drawAt;
  fireShot(f, now, d, d.minDamage + (d.damage - d.minDamage) * k, {
    kick: 1.2 + 0.6 * k,
    onHit: (q) => {
      if (q === f) return; // viên đạn bị bắn trả trúng chính Ringo
      q.scene.popText(q, 'DEADEYE!', '#ff5a3a');
      heavyHit(f, q);
      if (f.drawAt !== shotAt) return;
      f.busyUntil = f.rootUntil = f.cooldownUntil = q.scene.now + 200;
    },
  });
  f.scene.cameras.main.shake(100 + 60 * k, 0.004 + 0.004 * k);
}

function tickFan(f, t, now) {
  const k = TUNE.fan;
  const most = (k.climbMax * Math.PI) / 180;
  // Đang đẩy joystick: ghì chắc, viên nào cũng đi đúng hướng đó. Thả ra thì giữ hướng vừa chỉ, nòng nảy nhẹ lên dần
  if (f.aimInput) {
    f.fanBase = f.aimInput;
    f.fanClimb = 0;
  }
  if (Math.abs(f.fanBase.x) > 0.2) f.face = Math.sign(f.fanBase.x);
  f.fanClimb *= 0.985;
  f.aimDir = rotate(f.fanBase, -f.face * f.fanClimb);
  if (t < f.fanNo * k.gap || f.ammo <= 0) return;
  f.fanNo += 1;
  f.drawFired = true;
  fireShot(f, now, k, k.damage, { kick: 0.55, low: 14, castEnd: now + (f.ammo - 1) * k.gap });
  f.fanClimb = Math.min(most, f.fanClimb + (k.climb * Math.PI) / 180);
  recoil(f, k.push);
  f.scene.puff(f.x + f.face * 10, f.floorY);
  f.scene.cameras.main.shake(70, 0.004);
}

// Súng giật đẩy cả người lùi ngược hướng bắn
function recoil(f, push) {
  for (const p of [f.torso, f.head, f.uLegL, f.uLegR]) M.Body.setVelocity(p, { x: p.velocity.x - f.aimDir.x * push, y: p.velocity.y - f.aimDir.y * push * 0.4 });
}

// Bắn một viên theo hướng đang ngắm
function fireShot(f, now, { knock, speed }, damage, { kick, low = 0, ...opts }) {
  f.ammo -= 1;
  f.kick = kick;
  f.shoot(now, f.boost(damage), knock, { special: !opts.basic, speed, low, ...opts });
  muzzle(f, kick, low);
}

// ---------- Nạp đạn ----------
function tickReload(f, now) {
  if (!f.reloadAt) {
    if (f.ammo <= 0 && !f.gunMode && f.hp > 0) {
      f.reloadAt = now;
      f.reloadN = 0;
    }
    return;
  }
  const k = loaded(f, now);
  const out = Math.min(TUNE.gun.rounds, Math.floor(((k - EJECT[0]) / (EJECT[1] - EJECT[0])) * TUNE.gun.rounds + 0.5));
  if (out > f.reloadN) {
    f.reloadN = out;
    if (!f.isStunned(now)) dropCasing(f);
  }
  if (k < 1) return;
  f.reloadAt = 0;
  f.ammo = TUNE.gun.rounds;
}

// Các đoạn của lần nạp (phần của cả thời gian nạp): đẩy vỏ ra, nhét đạn mới, đóng ổ
const EJECT = [0.08, 0.42];
export const LOAD = [0.46, 0.92];

// ---------- Dáng ----------
// Hướng nòng và chỗ bàn tay lúc nạp: dựng nòng lên cho vỏ rơi, rồi chúc nòng xuống mà nhét đạn
export function reloadDir(f, now) {
  const k = loaded(f, now);
  const a = -1.15 * seg(k, 0, 0.07) + 1.75 * seg(k, EJECT[1], LOAD[0]) - 0.6 * seg(k, LOAD[1], 1);
  return { x: f.face * Math.cos(a), y: Math.sin(a) };
}

// Gọi cuối Fighter.update (đã đặt tư thế thường): đè tư thế của các chiêu riêng lên
export function ringoPose(f, now) {
  if (!f.char.gun) return;
  if (f.gunMode === 'duel' || f.gunMode === 'whiff') return poseDuel(f, now);
  if (f.drawAt) return poseShot(f, now);
  if (f.reloadAt && now >= f.windUntil && !f.gripTarget && now >= f.climbUntil) poseReload(f, now);
}

// Hạ thấp người, hai chân dạng ra. k: 0..1
function wide(f, k, lean) {
  f.spring(f.torso, f.face * lean * k, 0.25, 0.65);
  for (const [leg, a] of [['uLegL', 0.42], ['uLegR', -0.42], ['lLegL', 0.1], ['lLegR', -0.1]]) f.spring(f[leg], a * k, 0.2, 0.7);
}

// Tay không cầm súng buông thõng bên người, hơi chùng khuỷu (cả lúc đang đi)
function hangArm(f) {
  const b = backArm(f);
  f.spring(f['uArm' + b], -f.face * 0.12, 0.12, 0.8);
  f.spring(f['lArm' + b], -f.face * 0.32, 0.1, 0.8);
}

function poseShot(f, now) {
  const t = now - f.drawAt;
  const { fire, hold } = drawTimes(f);
  const h = f.gunHand(now);
  const d = f.gunDir(now);
  const s = f.face;
  const since = now - f.recoilAt;
  const jolt = f.recoilAt && since < 190 ? (1 - since / 190) * f.kick : 0;
  if (f.gunMode === 'eye') {
    // Hai tay ghì súng, càng ngắm càng dồn người xuống; nổ xong thì cả người bật ngửa ra
    const k = seg(t, f.drawUp - 80, f.drawUp + 260) * (1 - seg(t, hold - 160, hold));
    if (k < 0.05) return;
    wide(f, k, 0.14 - 0.42 * jolt);
    if (t < fire + 260) arm(f, backArm(f), { x: h.x - d.x * 4, y: h.y - d.y * 4 + 5 });
  } else if (f.gunMode === 'fan') {
    // Súng kẹp ngang sườn, tay kia gạt búa mỗi viên một cái
    const k = seg(t, 120, 260) * (1 - seg(t, hold - 120, hold));
    wide(f, k, 0.1 - 0.3 * jolt);
    if (k < 0.4) return;
    const slap = f.recoilAt && f.drawFired ? clamp(since / TUNE.fan.gap, 0, 1) : 1;
    arm(f, backArm(f), { x: h.x - d.x * (12 - 20 * slap) - s * 2, y: h.y - 12 - 8 * Math.sin(Math.PI * slap) });
  } else {
    // Bắn một tay: tay kia buông thõng, vai giật theo phát súng
    const k = seg(t, 60, f.drawUp) * (1 - seg(t, hold - 120, hold));
    f.spring(f.torso, s * (0.08 - (f.gunMode === 'answer' ? 0.42 : 0.26) * jolt) * k, 0.25, 0.65);
    if (f.gunMode === 'answer') wide(f, k, 0.12 - 0.42 * jolt);
    hangArm(f);
  }
}

// Đứng chờ: tay súng lơ lửng sát bao và run nhẹ (truyện: hắn run tay trước khi rút súng), tay kia buông
function poseDuel(f, now) {
  const t = now - f.duelAt;
  const s = f.face;
  const sh = f.shoulder();
  const T = f.torso.position;
  const over = f.gunMode === 'whiff' ? seg(t, TUNE.duel.wait, TUNE.duel.wait + 160) : 0;
  const k = seg(t, 0, 160);
  wide(f, k * (1 - 0.6 * over), -0.08 + 0.7 * over); // chờ hụt: chúi người, hụt hơi
  const shake = Math.sin(now / 16) * 1.6 * (1 - over);
  arm(f, f.gunArm, mix({ x: sh.x + s * 18, y: sh.y + 44 }, { x: T.x + s * (17 + shake), y: T.y + 24 + 16 * over }, k));
  hangArm(f);
}

function poseReload(f, now) {
  const k = loaded(f, now);
  const s = f.face;
  const h = reloadHand(f, now);
  const d = reloadDir(f, now);
  const T = f.torso.position;
  arm(f, f.gunArm, h);
  let to;
  if (k < EJECT[1]) {
    // Đẩy que dọc nòng, mỗi lần một vỏ
    const n = clamp((k - EJECT[0]) / (EJECT[1] - EJECT[0]), 0, 1) * TUNE.gun.rounds;
    const stroke = 20 - 12 * Math.sin(Math.PI * (n % 1));
    to = { x: h.x + d.x * stroke, y: h.y + d.y * stroke };
  } else {
    // Lấy đạn ở thắt lưng nhét vào ổ, từng viên
    const n = clamp((k - LOAD[0]) / (LOAD[1] - LOAD[0]), 0, 1) * TUNE.gun.rounds;
    const go = k >= LOAD[1] ? 1 : 0.5 - 0.5 * Math.cos(2 * Math.PI * (n % 1));
    to = mix({ x: T.x - s * 6, y: T.y + 30 }, { x: h.x + d.x * 6, y: h.y + d.y * 6 - 5 }, go);
  }
  arm(f, backArm(f), to);
}

export function reloadHand(f, now) {
  const k = loaded(f, now);
  const sh = f.shoulder();
  const hip = { x: f.torso.position.x + f.face * 7, y: f.torso.position.y + 32 };
  return mix(hip, { x: sh.x + f.face * 30, y: sh.y + 24 }, seg(k, 0, 0.06) * (1 - seg(k, 0.95, 1)));
}

// Kéo búa sau phát đơn: nòng hếch lên một cái rồi về (Fighter.gunDir cộng vào)
export function cockTilt(f, now) {
  if (f.gunMode === 'fan' || !f.recoilAt || !f.drawFired) return 0;
  const t = now - f.recoilAt;
  return 0.34 * seg(t, COCK[0], COCK[0] + 90) * (1 - seg(t, COCK[1] - 90, COCK[1]));
}

// ---------- Hiệu ứng ----------
// Khói trắng phụt theo nòng rồi tan, vài tia lửa ngắn
function muzzle(f, size, low) {
  const { scene } = f;
  const d = f.aimDir;
  const x = f.x + d.x * 84;
  const y = f.torso.position.y - 24 + low + d.y * 84;
  for (let i = 0; i < 5; i++) {
    const side = (Math.random() - 0.5) * 16 * size;
    const c = scene.add.circle(x - d.y * side * 0.4, y + d.x * side * 0.4, (5 + Math.random() * 5) * size, i % 2 ? 0xffffff : 0xd9dde4, 0.75).setDepth(3);
    const far = (16 + i * 13) * size;
    scene.tweens.add({ targets: c, x: x + d.x * far - d.y * side, y: y + d.y * far + d.x * side - 14, scale: 2.1, alpha: 0, duration: 330 + i * 60, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
  }
  for (let i = 0; i < 4; i++) {
    const a = Math.atan2(d.y, d.x) + (Math.random() - 0.5) * 0.9;
    const c = scene.add.rectangle(x, y, 13 * size, 2.5, 0xffc24a, 1).setRotation(a).setDepth(7);
    const far = (34 + Math.random() * 26) * size;
    scene.tweens.add({ targets: c, x: x + Math.cos(a) * far, y: y + Math.sin(a) * far, scaleX: 0.2, alpha: 0, duration: 130 + Math.random() * 60, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
  }
}

// Phát nặng trúng người: sóng xung kích, cả trận khựng lâu hơn đòn mạnh thường
function heavyHit(f, q) {
  if (q === f) return;
  const { x, y } = q.torso.position;
  const d = f.aimAt(q);
  f.scene.shock({ x, y: y - 10, from: { x: x - d.x * 40, y: y - 10 - d.y * 40 } }, 1.35, 0xffd84a);
  f.scene.hitstop(150);
}

// Vỏ đạn rỗng rơi khỏi ổ, nảy trên đất
function dropCasing(f) {
  const { scene } = f;
  const h = reloadHand(f, scene.now);
  const floor = Math.max(h.y + 20, f.floorY - 3);
  const c = scene.add.rectangle(h.x, h.y, 9, 4, 0xd9a640, 1).setStrokeStyle(1, 0x7c5a1a).setDepth(3);
  const x = h.x - f.face * (8 + Math.random() * 22);
  scene.tweens.add({ targets: c, x, rotation: 5 + Math.random() * 4, duration: 420 });
  scene.tweens.add({ targets: c, y: floor, duration: 420, ease: 'Bounce.easeOut', onComplete: () => scene.tweens.add({ targets: c, alpha: 0, delay: 500, duration: 300, onComplete: () => c.destroy() }) });
}

// Ổ đạn cạnh ô chiêu: viên còn thì có đáy đồng, bắn rồi thì lỗ đen; đang nạp thì từng lỗ đầy dần. Ổ xoay một nấc mỗi phát
// size: cỡ, 1 là bán kính 23
export function drawCylinder(g, f, x, y, now, size = 1) {
  const n = TUNE.gun.rounds;
  const k = loaded(f, now);
  const have = f.reloadAt ? Math.floor(clamp((k - LOAD[0]) / (LOAD[1] - LOAD[0]), 0, 1) * n + 0.02) : f.ammo;
  const since = f.recoilAt ? clamp((now - f.recoilAt) / 110, 0, 1) : 1;
  const turn = ((n - have - 1 + since) * Math.PI * 2) / n;
  const disc = (dx, dy, r) => g.fillCircle(x + dx * size, y + dy * size, r * size);
  g.fillStyle(0x14081f, 0.9);
  disc(0, 0, 23);
  g.fillStyle(f.reloadAt ? 0x565b68 : 0x8a91a1, 1);
  disc(0, 0, 20);
  g.fillStyle(0xc3c9d6, f.reloadAt ? 0.35 : 1);
  disc(-1.5, -1.5, 17);
  g.fillStyle(0x3a3e49, 1);
  disc(0, 0, 2.6);
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + turn - (i * Math.PI * 2) / n;
    const hole = (r) => disc(Math.cos(a) * 11.5, Math.sin(a) * 11.5, r);
    g.fillStyle(0x1b1d24, 1);
    hole(5);
    if (i < n - have) continue;
    g.fillStyle(0xffd84a, 1);
    hole(4.2);
    g.fillStyle(0xa8741c, 1);
    hole(1.7);
  }
}

// ---------- Máy cầm Ringo ----------
const NEAR = 260; // muốn đứng xa ít nhất bấy nhiêu
const NEAR_MELEE = 330; // đối thủ có Stand cận chiến: xa hơn nữa

// Đi lại: gần quá thì lùi, xa quá thì tới; đang nạp đạn thì tránh ra xa hơn
function ringoMove(dist, toward, me, scene) {
  if (dist > 520) return me.reloadAt ? 0 : toward;
  if (dist > (me.reloadAt ? 460 : me.opponent?.char.standMelee ? me.sharp ? 300 : NEAR_MELEE : NEAR)) return 0;
  // Lưng sát mép sàn thì thôi lùi, băng qua phía bên kia
  const wall = toward > 0 ? me.x < 170 : me.x > scene.worldW - 170;
  return wall ? toward : -toward;
}

// ---------- Máy: lúc nào nên tua ----------
// Thế trận của một mốc giờ, càng lớn càng lợi cho Ringo: máu hơn kém, đạn trong ổ, đối thủ có sẵn chiêu dừng thời gian không, mình có đang bị đánh không.
// me, foe: bản lưu trong history hoặc chính Fighter; hp: máu của mình sau đó nửa giây (đòn sắp trúng tới nơi thì tua về cũng ăn lại)
function standing(me, foe, t, hp, char) {
  const stop = char.specials.findIndex((sp) => sp.stopsTime);
  const trouble = t < me.stunUntil || t < me.staggerUntil || me.heldBy;
  return hp - foe.hp + (me.reloadAt ? 0 : me.ammo * 3) - (stop >= 0 && (foe.readyAts[stop] || 0) <= t ? 45 : 0) - (trouble ? 25 : 0);
}

// Bắn trượt mấy viên từ mốc i tới giờ: số đạn đã bắn trừ số đạn trúng (đoán theo máu họ mất), không tính viên còn đang bay
const MISS = 20; // mỗi viên trượt làm việc tua đáng thêm bấy nhiêu máu
const MISS_MAX = 60;
function missed(me, foe, scene, i, a, b) {
  const h = scene.history;
  let shot = 0;
  let last = h[i].fighters[a].ammo;
  for (let k = i + 1; k <= h.length; k++) {
    const n = k < h.length ? h[k].fighters[a].ammo : me.ammo;
    if (n < last) shot += last - n;
    last = n;
  }
  if (!shot) return 0;
  const air = scene.projectiles.filter((p) => p.owner === me && !p.dead && !p.pinned).length;
  const hit = Math.ceil(Math.max(0, h[i].fighters[b].hp - foe.hp) / TUNE.basic.damage);
  return Math.max(0, shot - air - hit);
}

// Tua về đúng chỗ tốt nhất: so thế trận lúc này với mọi mốc còn tua tới được. Chỗ tốt hơn sắp tới lượt thì đợi thêm, trừ khi sắp chết
function worthRewind(me, foe, scene, slot) {
  const { now, history: h } = scene;
  if (h.length < 3) return false;
  const [a, b] = [scene.fighters.indexOf(me), scene.fighters.indexOf(me.opponent)];
  const danger = me.hp < me.maxHp * 0.33;
  if (!danger && foe.hp <= TUNE.basic.damage * 2) return false; // đang sắp thắng: bắn nốt, đừng trả máu cho họ
  const n = me.char.specials.length;
  const lead = TUNE.rewind.duration + ((slot - me.slot + n) % n) * 190; // còn phải đổi chiêu, vặn đồng hồ: chỗ tua về trôi thêm bấy nhiêu
  const at = (i) => {
    const q = h[i].fighters[a];
    let k = i;
    while (k < h.length - 1 && h[k].v < h[i].v + 500) k += 1;
    return standing(q, h[i].fighters[b], h[i].t, Math.min(q.hp, h[k].fighters[a].hp), foe.char) + Math.min(MISS_MAX, MISS * missed(me, foe, scene, i, a, b)); // bắn trượt thì tua lại mà bắn (người dùng yêu cầu 2026-12-29)
  };
  const land = scene.rewindFrom(now + lead);
  const here = standing(me, foe, now, me.hp, foe.char);
  const gain = at(land) - here;
  if (gain < (danger ? 15 : me.sharp ? 22 : 32)) return false;
  for (let i = land + 6; i < h.length && h[i].v - h[land].v < (danger ? 500 : 2500); i += 6) if (at(i) - here > gain + 12) return false;
  return true;
}

// Mốc: số của chiêu lúc bài đánh dưới đây được viết (2026-12-28). Máy so TUNE với mốc rồi tự đổi cách đánh (src/aitune.js).
// KHÔNG sửa bảng này khi chỉnh TUNE, sửa theo là máy hết biết số đã đổi. Chỉ sửa khi viết lại bài đánh.
// power: tổng sát thương (cộng điểm cho hiệu ứng riêng); time: lấy đà cộng thu về (ms)
// Quick Draw không nằm trong bảng: súng sẵn là bắn, không phải nhường chiêu nào
const MARK = {
  fan: { power: 42, time: 680 },
  duel: { power: 40, time: 560 },
  deadeye: { power: 50, time: 2500 },
};
const { worth } = gauge(TUNE, MARK, {
  fan: (B) => B.damage * TUNE.gun.rounds,
  duel: (B) => B.damage,
  deadeye: (B) => B.damage,
}, { fan: (B) => B.windup + B.gap * (TUNE.gun.rounds - 1), duel: (B) => B.answer + B.lag, deadeye: (B) => B.full + B.miss });
const KEYS = Object.keys(MARK);
const ringoPlan = (me, foe, dist, scene, mayRewind) => weigh((can) => ringoPick(me, foe, dist, scene, mayRewind, can), {
  worth, slots: me.char.specials.map((sp) => KEYS.filter((k) => TUNE[k] === sp.tune)),
});
// Nên dùng chiêu nào lúc này: { slot, odds } (odds: tỉ lệ tung mỗi khung hình), null: chưa cần
// can: ô nào được đưa ra (weigh hỏi lại khi có chiêu đáng hơn hẳn)
function ringoPick(me, foe, dist, scene, mayRewind, can) {
  const { now } = scene;
  const at = (tune) => me.char.specials.findIndex((sp) => sp.tune === tune);
  const ok = (tune) => me.specialReady(now, at(tune)) >= 1 && (tune === TUNE.rewind || canShoot(me));
  const use = (tune) => can(at(tune)) && ok(tune);
  if (mayRewind && ok(TUNE.rewind) && worthRewind(me, foe, scene, at(TUNE.rewind))) return { slot: at(TUNE.rewind), must: true, odds: 0.4, now: true };
  if (shotsBlocked(foe, me, now)) return null; // đối thủ đang chặn hết đạn từ phía trước
  const open = openFor(foe, now);
  // Deadeye: một viên mà đau gần bằng cả ổ Fan, đáng dùng nhất. Đứng chờ thì chỉ có lời khi đối thủ sắp đánh: họ ở sát và đòn đã sẵn
  const catches = !!aiOf(foe).catchesShots; // thân họ tự bắt đạn (Sale)
  if (me.sharp && !catches) {
    // Máy base: chọn sẵn chiêu lúc đối thủ tới gần, thấy họ vung tay thì mới đứng ra nhận đòn
    if (use(TUNE.duel) && dist < 270 && foe.char.basicSpan) {
      const atk = foe.attack;
      const coming = atk && now < atk.until && kindOf(foe).touch !== false && dist < (atk.flurry ? 200 : foe.char.basicSpan + 30) && atk.dir !== Math.sign(foe.x - me.x);
      if (coming) return { slot: at(TUNE.duel), key: 'duel', odds: 1, now: true, duel: true };
      if (foe.basicReady(now) >= 1 && open < 200) return { slot: at(TUNE.duel), key: 'duel', odds: 0, now: true };
    }
  } else if (dist < TUNE.duel.range && open < 200 && (foe.basicReady(now) >= 1 || (foe.attack && now < foe.attack.until)) && use(TUNE.duel)) return { slot: at(TUNE.duel), key: 'duel', odds: 0.18 };
  // Fan the Hammer tốn cả ổ rồi phải nạp: chỉ để giết nốt, hay hất kẻ áp sát ra xa. Với kẻ bắt được đạn thì chỉ khi họ đang choáng, không thì toàn tặng đạn
  const kill = me.ammo * TUNE.fan.damage >= foe.hp;
  const shove = dist < (me.sharp ? 280 : 210) && me.ammo >= 3 && (!catches || foe.isStunned(now));
  if (dist < TUNE.fan.range && (kill || shove) && use(TUNE.fan)) return { slot: at(TUNE.fan), key: 'fan', odds: 0.05 };
  // Deadeye phải đứng yên lâu: chỉ khi đối thủ ở xa hay đang kẹt
  // Họ đang tung chiêu tầm xa thì đừng bắt đầu ngắm
  if (use(TUNE.deadeye) && farThreat(foe, me, now) < 2 && (dist > 340 || (dist > 220 && (foe.pins.length || foe.isStunned(now) || open > TUNE.deadeye.full / 3)))) return { slot: at(TUNE.deadeye), key: 'deadeye', odds: 0.05, slow: true };
  return null;
}

// Đang gạt búa hay đang ngắm Deadeye thì máy lái súng thế nào. null: không phải lúc đó
function ringoSteer(me, foe, now, out) {
  if (me.gunMode === 'fan') {
    out.aim = rotate(me.aimAt(foe), Math.sin(now / 90) * 0.08); // tay hơi run, không khéo bằng người giỏi
    return out;
  }
  if (me.gunMode !== 'eye' || me.drawFired) return null;
  const t = now - me.drawAt - me.drawUp;
  const flight = Math.abs(foe.x - me.x) / TUNE.deadeye.speed; // bắn đón: đối thủ sẽ đi tới đâu lúc đạn tới
  const v = foe.torso.velocity;
  const dx = foe.x + v.x * flight * 0.9 - me.x;
  const dy = foe.torso.position.y - 10 - (me.torso.position.y - 24);
  const len = Math.hypot(dx, dy) || 1;
  out.aim = rotate({ x: dx / len, y: dy / len }, Math.sin(now / 230) * 0.035);
  // Ngắm đủ rồi thì chờ đối thủ đi chậm lại, hay bị áp sát thì bắn luôn
  const E = TUNE.deadeye;
  const kill = t > 0 && E.minDamage + (E.damage - E.minDamage) * Math.min(1, t / E.full) >= foe.hp; // ngắm tới đây đã đủ giết
  // Đối thủ có chiêu tầm xa phá được Deadeye: đang tung thì bắn ngay, mới chỉ sẵn chiêu thì không ngắm cho đủ
  const threat = farThreat(foe, me, now);
  const early = (threat === 2 && t > 60 && chance(0.3)) || (threat === 1 && t > E.full * 0.4 && chance(0.05));
  out.dragging = true;
  out.basic = (kill && chance(0.2)) || early || (t > E.full && chance(Math.abs(v.x) < 3 ? 0.12 : 0.06)) || (t > 300 && len < 230 && chance(0.12));
  return out;
}

// Đang bị Ringo ngắm Deadeye đủ lâu, sắp nổ súng
const deadeyeSoon = (foe, now) => foe.gunMode === 'eye' && !foe.drawFired && now - foe.drawAt - foe.drawUp > TUNE.deadeye.full - 500;

// Máy base: súng đang giơ thì cứ xoay đón đầu tới lúc nổ
function ringoAim(me, foe, now, out) {
  if (me.gunMode === 'quick' || (out.basic && !me.gunMode)) {
    const wait = me.gunMode ? Math.max(0, me.drawAt + me.drawUp + me.drawAim - now) : 230 + TUNE.basic.aim;
    return leadShot(me, foe, TUNE.basic.speed, wait);
  }
  if (me.gunMode === 'eye') return leadShot(me, foe, TUNE.deadeye.speed, 0);
  return me.gunMode === 'fan' ? leadShot(me, foe, TUNE.fan.speed, 0) : undefined;
}

// Quick Draw, Fan the Hammer đang giơ súng: những viên sắp rời nòng, để máy đối thủ canh mà đấm (nhịp rút súng luôn như nhau, người chơi cũng canh được)
function nextShots(f, now) {
  const fan = f.gunMode === 'fan';
  if (!f.drawAt || f.ammo <= 0 || !(fan || (f.gunMode === 'quick' && !f.drawFired))) return null;
  const B = fan ? TUNE.fan : TUNE.basic;
  const fire = f.drawAt + f.drawUp + f.drawAim;
  const list = fan ? Array.from({ length: f.ammo }, (_, i) => fire + (f.fanNo + i) * B.gap) : [fire];
  return comingShots(f, now, f.drawAt, list, f.aimDir, B, 5);
}

const REWIND_MAX = 10; // máy không tua quá bấy nhiêu lần một trận (người dùng yêu cầu 2026-12-29); người chơi thì không giới hạn

// Khối máy: ComAI, aisense, comsharp hỏi ở đây, không biết tên nhân vật. Nghĩa từng mục: đầu src/aisense.js
const ai = {
  plan: (me, foe, gap, now, scene, com) => ringoPlan(me, foe, gap, scene, com.mayRewind(now, REWIND_MAX)),
  temper: () => ({ think: 1.2, dodge: 0.7, wait: 0.8 }), // điềm tĩnh, trọng đấu tay đôi công bằng: đứng nhận đòn hơn là chạy né, súng sẵn là bắn
  steer: ringoSteer, // đang gạt búa hay đang ngắm Deadeye
  move: ringoMove,
  aim: ringoAim,
  shaky: (me) => me.gunMode === 'eye' || me.gunMode === 'fan',
  // Người khác dè chừng Ringo
  danger: (f) => (f.gunMode === 'duel' ? { key: `d${f.duelAt}`, still: true } : null), // True Man's World: đánh vào là ăn đạn
  shut: (f) => f.gunMode === 'duel' || f.gunMode === 'answer' || f.gunMode === 'fan',
  lagUntil: (f) => (f.gunMode === 'eye' && f.drawFired ? f.gunUntil : 0),
  storm: (f) => f.gunMode === 'fan',
  muzzle: nextShots,
  shotSoon: (f, now) => (deadeyeSoon(f, now) ? f.drawAt : 0),
};

// ===================== KHAI BÁO NHÂN VẬT =====================
// Tên, Stand, hình vẽ, chiêu thường và bộ chiêu đặc biệt. characters.js chỉ gom danh sách các nhân vật.
// ---------- Ringo Roadagain — Mandom ----------
// Mandom quay ngược thời gian đúng 6 giây. Ringo là tay súng đấu tay đôi, dám liều vì sai thì tua lại.
const can = canShoot; // chiêu súng: hết đạn hay đang nạp thì không ra chiêu, không mất hồi chiêu (Fighter.useSpecial)
// Dáng đi, chạy (src/gait.js): cao bồi chậm rãi, lưng thẳng, mặt hơi ngẩng, tay súng vung rất ít để luôn gần bao; chạy thì thân trên yên
const GAIT = {
  walk: { width: 88, duty: 0.47, glide: 1.3, lift: 8, low: 6, bob: 3, lean: 0, roll: 0.01, head: -0.07, main: [-0.05, 0.12, 0.05, 0.03], off: [0, 0.16, 0.14, 0.08] },
  run: { width: 94, duty: 0.38, glide: 1, lift: 18, low: 10, bob: 3, lean: 0.17, roll: 0.01, head: -0.06, main: [-0.12, 0.3, 0.08, 0.05], off: [0, 0.55, 0.24, 0.14] },
};

const ringo = {
  id: 'ringo',
  tune: TUNE, // số liệu ở đầu file; trang design/chinh-so.html đọc và ghi khối này
  ai,
  name: 'Ringo Roadagain',
  stand: 'Mandom',
  standColor: 0xe07a9a,
  gait: GAIT,
  standMelee: false,
  gun: true, // có khẩu Colt: ổ đạn, nạp đạn, dáng bắn
  rewinds: true, // trận có Ringo thì lưu lại những giây gần nhất
  standCling: true, // Mandom bám trên vai Ringo
  standMoves: ['Six Second Rewind'], // Mandom chỉ hiện khi tua thời gian
  look: { sn: 'ringo' }, // hình vẽ trong src/sticknodes.js
  standLook: { sn: 'mandom', aura: [0xd63cc6, 0xffc8f4, 0xf080e0] },
  deathAura: [0xffe07a, 0xfffdf0, 0xfff4c4], // tia sáng trên trời và hào quang lúc bị hạ gục (Fighter.drawDeathAura), thứ tự màu như aura
  basic: TUNE.basic,
  habits: { think: 200, wait: 0.2 }, // nết của máy base: điềm tĩnh, ít đổi ý, súng sẵn là bắn
  specials: [
    tuned(TUNE.fan, { name: 'Fan the Hammer', can, run: (f, opp, now) => startFan(f, now) }),
    tuned(TUNE.duel, { name: "True Man's World", aimless: true, can, run: (f, opp, now) => startDuel(f, now) }),
    tuned(TUNE.deadeye, { name: 'Deadeye', can, run: (f, opp, now) => startEye(f, now) }),
    tuned(TUNE.rewind, {
      name: 'Six Second Rewind',
      aimless: true,
      escapes: true, // văng khỏi DIO'S CASTLE vẫn dùng để tự cứu được (stages/castleout.js)
      rewindsTime: true, // máy đếm số lần tua liền nhau (ComAI.mayRewind)
      steadyCooldown: true, // MENACING không rút hồi: luôn đủ 6 giây giữa hai lần tua
      run(f, opp, now, scene) {
        // Vặn đồng hồ, rồi cả trận (máu, vị trí, đạn của hai bên) quay về 6 giây trước. Bị đánh giữa chừng vẫn tua
        const ms = TUNE.rewind.duration;
        f.windWatch(now, ms);
        f.later(now + ms, Object.assign((t) => scene.startRewind(f, t), { rewinds: true }));
      },
    }),
  ],
};

export default ringo;
