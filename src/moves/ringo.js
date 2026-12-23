// Chiêu riêng của Ringo Roadagain: ngắm bắn (Quick Draw, Deadeye), Self Defense, nội tại tua khi chết, và lối đánh của máy.
// Fighter và GameScene chỉ móc vào đây vài dòng. Mọi trạng thái nằm trên Fighter (tên ở RINGO_STATE, RINGO_TIMERS)
// để Mandom tua lại được; riêng deathRewound (đã dùng nội tại) cố ý KHÔNG lưu, nên mỗi trận chỉ một lần.

import Phaser from 'phaser';
import { tuned } from '../specials.js';
import { showReach } from '../reach.js';

const M = Phaser.Physics.Matter.Matter;
const clamp = Phaser.Math.Clamp;

// ===================== SỐ LIỆU RINGO (chỉnh ở đây) =====================
// Đơn vị: ms = mili giây (1000 = 1 giây). damage: máu bị trừ (máu gốc 180). knock: lực hất văng.
// Bản dev: gõ TUNE.ringo trong Console để xem và đổi thử ngay trong trận.
export const TUNE = {
  // Quick Draw (chiêu thường): đối thủ ở gần thì rút súng bắn ngay từ hông, đau và đẩy văng;
  // ở xa thì đứng ngắm rồi bắn, ít đau, chỉ đẩy lùi nhẹ (không khựng).
  basic: {
    kind: 'shot', name: 'Quick Draw', // kiểu chiêu và tên: đừng đổi
    cooldown: 2000, // ms hồi giữa hai phát
    near: 220, // đối thủ cách dưới bấy nhiêu (px) lúc thả joystick thì rút nhanh bắn từ hông
    nearDraw: 150, // ms từ lúc thả joystick tới lúc nổ súng khi bắn từ hông
    closeFlight: 260, // đạn bay chưa tới bấy nhiêu (px) mà trúng thì tính là phát gần
    closeDamage: 14, // sát thương phát gần
    closeKnock: 11, // lực văng phát gần (bị đánh văng như trúng đòn nặng)
    farAim: 500, // ms đứng ngắm (sau khi rút súng lên) trước khi bắn xa
    farDamage: 7, // sát thương phát xa; đạn bị Sale ghim gõ lại hay cột Super Fly dội về cũng tính theo số này
    farKnock: 3, // lực đẩy lùi phát xa (chỉ đẩy, không khựng, không ngã)
  },
  // Six Second Rewind: vặn đồng hồ rồi cả trận quay về 6 giây trước (6 giây là theo truyện, nằm ở GameScene)
  rewind: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    duration: 400, // vặn đồng hồ bấy lâu
  },
  // Self Defense: túm áo, đá vào bụng, nện báng súng vào gáy
  selfDefense: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    duration: 180, // tóm được thì bận lâu hơn
    range: 95, // máy chỉ tung khi đối thủ trong tầm này
    reach: 100, // túm được người cách bấy nhiêu
    dash: 9, // tốc độ vồ tới
    lunge: 150, // vồ bấy lâu rồi mới túm
    kickDamage: 6,
    hitDamage: 12,
    stun: 1000, // bất tỉnh bấy lâu
  },
  // Deadeye: đối thủ vào tầm thì khoá, ngắm vào đầu rồi bắn, chạy ra ngoài tầm vẫn trúng; bị đánh thì mất phát bắn
  deadeye: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    duration: 1430,
    range: 480, // tầm khoá mục tiêu
    aim: 1200, // khoá xong ngắm bấy lâu rồi bắn
    damage: 32,
    knock: 13,
    speed: 36, // tốc độ đạn
    wait: 1800, // giơ súng chờ tối đa bấy lâu, không ai vào tầm thì cất súng...
    idleCooldown: 2000, // ...và hồi chiêu chỉ còn bấy lâu
  },
};
// ======================================================================

export const RINGO_STATE = ['drawAim', 'drawHip', 'drawGrab', 'drawUp', 'drawFired', 'deadeye', 'deadLock', 'mugStep', 'mugTarget', 'mugBy'];
export const RINGO_TIMERS = ['mugAt'];

// ---------- Rút súng: với tay xuống bao (DRAW_GRAB), đưa súng lên (DRAW_UP), ngắm drawAim ms, bắn, giữ, tra lại ----------
export const DRAW_GRAB = 100;
export const DRAW_UP = 230;
const DRAW_KEEP = 250; // bắn xong còn chĩa súng bấy lâu
const DRAW_STOW = 180; // tra súng vào bao

// Deadeye: số liệu ở TUNE.deadeye
const DEADEYE = TUNE.deadeye;

// Bắn từ hông (phát gần): rút nhanh, súng chỉ đưa ngang hông chứ không duỗi thẳng tay
const HIP_GRAB = 0.4; // phần thời gian nearDraw dùng để với tay xuống bao

// Các mốc (tính từ drawAt) của lần rút súng đang diễn ra
export function drawTimes(f) {
  const fire = f.drawUp + f.drawAim;
  return { fire, hold: fire + DRAW_KEEP, end: fire + DRAW_KEEP + DRAW_STOW };
}

export const isDeadeye = (f) => !!f.drawAt && f.deadeye;

// Hướng từ chỗ đạn ra tới đầu đối thủ
function aimHead(f, o) {
  const dx = o.head.position.x - f.x;
  const dy = o.head.position.y - (f.torso.position.y - 24);
  const len = Math.hypot(dx, dy) || 1;
  return { x: dx / len, y: dy / len };
}

// Bắt đầu rút súng, đứng yên mà ngắm (joystick lúc này là hướng bắn, không đẩy thì bắn thẳng; Deadeye thì tự ngắm vào đầu)
export function startDraw(f, o, now, aim, deadeye = false) {
  const b = TUNE.basic;
  const hip = !deadeye && Math.hypot(o.x - f.x, o.torso.position.y - f.torso.position.y) < b.near;
  if (!deadeye) showReach(f.scene, { c: [f.x, f.torso.position.y, b.near], k: 'range' }); // đối thủ trong vòng: bắn từ hông
  f.drawAt = now;
  f.drawHip = hip;
  f.drawGrab = hip ? Math.round(b.nearDraw * HIP_GRAB) : DRAW_GRAB;
  f.drawUp = hip ? b.nearDraw : DRAW_UP;
  if (hip) aim = 0;
  f.drawAim = deadeye ? DEADEYE.wait + aim : aim; // Deadeye: khóa được đối thủ mới biết bắn lúc nào (tickDeadeye)
  f.drawFired = false;
  f.deadeye = deadeye;
  f.deadLock = false;
  f.aimDir = deadeye ? aimHead(f, o) : f.aimInput || { x: f.face, y: 0 }; // không tự nhắm: không có hướng thì bắn thẳng về phía mặt
  holdDraw(f);
}

// Đứng yên và cầm súng theo các mốc hiện tại
function holdDraw(f) {
  const t = drawTimes(f);
  f.busyUntil = f.rootUntil = f.drawAt + t.fire;
  f.cooldownUntil = f.drawAt + t.hold;
  f.gunUntil = f.drawAt + t.end;
}

// Deadeye: đối thủ vào tầm thì khóa và bắt đầu đếm giờ ngắm; chờ mãi không ai vào tầm thì cất súng, không bắn
function tickDeadeye(f, o, t, now) {
  f.aimDir = aimHead(f, o);
  if (!f.deadLock) showReach(f.scene, { c: [f.x, f.torso.position.y - 24, DEADEYE.range], k: 'range' }); // đầu đối thủ lọt vào vòng là bị khoá
  if (f.deadLock) return;
  if (Math.hypot(o.head.position.x - f.x, o.head.position.y - (f.torso.position.y - 24)) <= DEADEYE.range) {
    f.deadLock = true;
    f.drawAim = Math.max(0, t - f.drawUp) + DEADEYE.aim;
    holdDraw(f);
  } else if (t >= f.drawUp + DEADEYE.wait) {
    f.drawFired = true;
    f.drawAim = t - f.drawUp - DRAW_KEEP; // nhảy thẳng tới lúc tra súng
    holdDraw(f);
    f.busyUntil = f.rootUntil = f.gunUntil;
    const sp = f.char.specials.find((s) => s.name === 'Deadeye');
    const i = f.char.specials.indexOf(sp);
    f.setReadyAt(sp, Math.min(f.readyAts[i], now + DEADEYE.idleCooldown));
  }
}

function tickDraw(f, now) {
  const t = now - f.drawAt;
  if (f.isStunned(now) || f.isFrozen(now) || f.heldBy || f.mugBy) return f.cancelDraw(); // bị đánh hay bị khóa: mất phát bắn
  if (t >= drawTimes(f).end) {
    f.drawAt = 0;
    return;
  }
  if (f.drawFired) return;
  const o = f.opponent;
  if (f.deadeye) tickDeadeye(f, o, t, now);
  else if (f.aimInput) f.aimDir = f.aimInput; // đang ngắm: chỉ đổi theo joystick, không tự xoay theo đối thủ
  if (Math.abs(f.aimDir.x) > 0.3) f.face = Math.sign(f.aimDir.x);
  if (f.drawFired || t < drawTimes(f).fire) return;
  f.drawFired = true;
  if (f.deadeye) {
    f.shoot(now, f.boost(DEADEYE.damage, now), DEADEYE.knock, {
      special: true,
      speed: DEADEYE.speed,
      homing: true,
      onHit: (q) => q.scene.popText(q, 'DEADEYE!', '#ff5a3a'),
    });
    f.scene.cameras.main.shake(90, 0.004);
  } else {
    const b = TUNE.basic;
    f.shoot(now, f.boost(b.farDamage, now), b.farKnock, { light: true, basic: true, noKnock: true, falloff: quickDrawHit });
    if (f.drawHip) f.scene.cameras.main.shake(60, 0.003);
  }
}

// Quick Draw trúng: đạn bay chưa xa (phát gần) thì đau và đánh văng, bay xa thì ít đau, chỉ đẩy lùi nhẹ.
// Tính lúc trúng, theo quãng đường viên đạn đã bay từ nòng súng (p.x0, p.y0).
function quickDrawHit(p) {
  const b = TUNE.basic;
  const flown = Math.hypot(p.x - p.x0, p.y - p.y0);
  showReach(p.owner.scene, { c: [p.x0, p.y0, b.closeFlight], k: 'range' });
  if (flown < b.closeFlight) return { damage: p.owner.boost(b.closeDamage), knock: b.closeKnock, light: false, noKnock: false };
  return { damage: p.owner.boost(b.farDamage), knock: b.farKnock, light: true, noKnock: true };
}

// Ống ngắm Deadeye trên đầu đối thủ: chỉ hiện khi đã khóa, to dần tới lúc nổ súng. Không có dấu hiệu nào khác.
export function drawScope(g, f, now) {
  if (!isDeadeye(f) || !f.deadLock || f.drawFired) return;
  const k = clamp(1 - (f.drawAt + drawTimes(f).fire - now) / DEADEYE.aim, 0, 1);
  if (k <= 0) return; // súng chưa giơ lên xong
  const { x, y } = f.opponent.head.position;
  const r = 8 + 38 * k;
  for (const [w, c, a] of [[6, 0x14081f, 0.55], [3, 0xff5a3a, 0.95]]) {
    g.lineStyle(w, c, a);
    g.strokeCircle(x, y, r);
    for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) g.lineBetween(x + u * r * 0.55, y + v * r * 0.55, x + u * r * 1.25, y + v * r * 1.25);
  }
}

// Đạn Deadeye bám theo đầu người đã bị khóa
export function homeBullet(p, target) {
  const h = target.head.position;
  const dx = h.x - p.x;
  const dy = h.y - p.y;
  const d = Math.hypot(dx, dy) || 1;
  const v = Math.min(DEADEYE.speed, d); // không bay vọt qua đầu
  p.vx = (dx / d) * v;
  p.vy = (dy / d) * v;
}

// ---------- Self Defense: túm áo, đá vào bụng cho gập người, nện báng súng vào gáy ----------
// mugStep: 0 không, 1 đang vồ, 2 đã túm (co chân, đá), 3 đã đá (rút súng giơ lên), 4 đã nện (thu súng), 5 vồ hụt
const MUG = TUNE.selfDefense;
const KICK_AT = 260; // các mốc dưới tính từ lúc túm được
const KICK_END = 430;
const GUN_GRAB = 390;
const GUN_UP = 570;
const SWING = 680;
const STRIKE = 760;
const LOWER = 900;
const MUG_END = 1080;
const WHIFF_MS = 420;

export function startMug(f, o, now) {
  f.mugStep = 1;
  f.mugAt = now;
  f.mugTarget = null;
  const aim = f.aimInput;
  const turn = aim && Math.abs(aim.x) > 0.3 ? aim.x : f.face;
  if (Math.abs(turn) > 0.01) f.face = Math.sign(turn);
  M.Body.setVelocity(f.torso, { x: f.torso.velocity.x + f.face * MUG.dash, y: f.torso.velocity.y });
  f.rootUntil = f.busyUntil = now + MUG.lunge + 30;
}

function endMug(f) {
  if (f.mugTarget && f.mugTarget.mugBy === f) f.mugTarget.mugBy = null;
  f.mugTarget = null;
  f.mugStep = 0;
}

function tryGrab(f, now) {
  const o = f.opponent;
  const dx = (o.x - f.x) * f.face;
  const dy = Math.abs(o.torso.position.y - f.torso.position.y);
  const stand = o.standTouch(f.x + f.face * 60, f.torso.position.y - 20, 26, now);
  const ok = o.hp > 0 && !o.heldBy && !o.isFrozen(now) && now >= o.iframeUntil && (stand || (dx > -20 && dx < MUG.reach && dy < 90));
  if (!ok) {
    // Vồ hụt: chúi theo đà, khựng một nhịp
    f.mugStep = 5;
    f.mugAt = now;
    f.rootUntil = f.busyUntil = now + WHIFF_MS;
    return;
  }
  if (stand) f.scene.hitStand(o, stand, now);
  // Túm được (cả khi đang đỡ): mọi thế của đối thủ đều vỡ
  o.dropTapShot();
  if (o.gripTarget) o.releaseGrip();
  o.cancelDraw();
  o.attack = null;
  o.mugBy = f;
  o.busyUntil = Math.max(o.busyUntil, now + STRIKE);
  f.mugTarget = o;
  f.mugStep = 2;
  f.mugAt = now;
  f.rootUntil = f.busyUntil = now + MUG_END;
  f.scene.burst(o.pose().neck.x, o.pose().neck.y, 12, 0xffffff);
}

// Buông ra giữa chừng: cả hai cử động lại được ngay (Ringo chậm hơn lag ms)
function breakMug(f, now, lag) {
  const o = f.mugTarget;
  if (o && o.mugBy === f) o.busyUntil = Math.min(o.busyUntil, now);
  f.gunUntil = 0;
  f.rootUntil = f.busyUntil = now + lag;
  endMug(f);
}

function tickMug(f, now) {
  const t = now - f.mugAt;
  if (f.isStunned(now) || f.isFrozen(now) || f.heldBy || f.mugBy || now < f.staggerUntil) return breakMug(f, now, 0); // bị đánh: tuột tay
  if (f.mugStep === 1) {
    // Vùng túm được: phía trước, cách thân tới MUG.reach, chênh cao dưới 90
    const y = f.torso.position.y;
    showReach(f.scene, { box: [f.x - f.face * 20, y - 90, f.x + f.face * MUG.reach, y + 90], k: t >= MUG.lunge ? 'hit' : 'range' });
    if (t >= MUG.lunge) tryGrab(f, now);
    return;
  }
  if (f.mugStep >= 4) {
    if (t >= (f.mugStep === 5 ? WHIFF_MS : MUG_END)) endMug(f);
    return;
  }
  const o = f.mugTarget;
  // Đối thủ bị thứ khác hất đi, rơi vực, bị tráo xác...: buông ra
  if (!o || o.mugBy !== f || o.isStunned(now) || o.isFrozen(now) || Math.abs(o.x - f.x) > 160 || Math.abs(o.torso.position.y - f.torso.position.y) > 130) {
    return breakMug(f, now, 120);
  }
  const hit = (damage, more) => f.scene.applyHit(f, o, { damage: f.boost(damage, now), special: true, dir: f.face, ...more }, now);
  if (f.mugStep === 2) {
    if (t < KICK_AT) return;
    f.mugStep = 3;
    f.scene.burst(o.x - f.face * 8, o.torso.position.y + 10, 16, 0xffffff);
    hit(MUG.kickDamage, { knock: 2, light: true, chain: true });
    return;
  }
  if (t >= GUN_GRAB && f.gunUntil <= now) f.gunUntil = f.mugAt + MUG_END - 20;
  if (t < STRIKE) return;
  f.mugStep = 4;
  f.mugTarget = null;
  o.mugBy = null;
  const res = hit(MUG.hitDamage, { knock: 4 });
  if (res.redirected || res.iframe || o.hp <= 0) return;
  // Bất tỉnh tại chỗ: choáng chứ không bay đi
  f.scene.popText(o, 'KNOCKED OUT!', '#ffd84a');
  o.stunUntil = now + MUG.stun;
  o.slamUntil = 0;
  for (const b of o.parts) {
    M.Body.setVelocity(b, { x: f.face * 1.5, y: 3 });
    M.Body.setAngularVelocity(b, 0);
  }
}

// Gọi đầu Fighter.update. Trả về điều khiển còn dùng được (đang bị túm thì không làm gì được)
export function ringoTick(f, input, now) {
  if (f.mugBy && f.mugBy.mugTarget !== f) f.mugBy = null;
  if (f.drawAt) tickDraw(f, now);
  if (f.mugStep) tickMug(f, now);
  if (!f.mugBy) return input;
  f.aimInput = null;
  return null;
}

// Hướng nòng súng lúc Self Defense: rút lên thì chĩa trời, nện xuống bằng báng nên nòng chếch lên phía trước
export function mugGunDir(f, now) {
  const t = now - f.mugAt;
  let a;
  if (t < GUN_UP) a = 1.3 - 3.2 * clamp((t - GUN_GRAB) / (GUN_UP - GUN_GRAB), 0, 1); // từ chúi xuống bao tới chĩa lên trời
  else if (t < STRIKE) a = -1.9 + 1.55 * clamp((t - SWING) / (STRIKE - SWING), 0, 1);
  else a = -0.35 + 1.7 * clamp((t - LOWER) / (MUG_END - LOWER - 40), 0, 1);
  return { x: f.face * Math.cos(a), y: Math.sin(a) };
}

const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
// Đi từ 0 tới 1 trong khoảng a..b, êm ở hai đầu
const seg = (t, a, b) => {
  const k = clamp((t - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k);
};
const arm = (f, s, to) => f.driveArmTo(f['uArm' + s], f['lArm' + s], to);

// Chân trước đá thẳng vào điểm to. k: 0 co gối sát bụng, 1 duỗi hết
function kickLeg(f, to, k) {
  const T = f.torso;
  const s = f.face;
  const hip = { x: T.position.x - Math.sin(T.angle) * 30, y: T.position.y + Math.cos(T.angle) * 30 };
  const foot = mix({ x: hip.x + s * 14, y: hip.y + 14 }, to, k);
  const len = Math.hypot(foot.x - hip.x, foot.y - hip.y) || 1;
  const d = clamp(len, 6, 72);
  const ux = (foot.x - hip.x) / len;
  const uy = (foot.y - hip.y) / len;
  const along = (38 * 38 - 36 * 36 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, 38 * 38 - along * along));
  const knee = { x: hip.x + ux * along + uy * h * s, y: hip.y + uy * along - ux * h * s }; // gối gập lên phía trước
  const leg = s > 0 ? 'R' : 'L';
  f.place(f['uLeg' + leg], hip, knee);
  f.place(f['lLeg' + leg], knee, { x: hip.x + ux * d, y: hip.y + uy * d });
}

// Gọi cuối Fighter.update (đã đặt tư thế thường): đè tư thế của các chiêu riêng lên
export function ringoPose(f, now) {
  if (f.mugBy) poseVictim(f, f.mugBy, now);
  else if (isDeadeye(f)) poseDeadeye(f, now);
  else if (f.mugStep) poseMug(f, now);
}

function poseMug(f, now) {
  const t = now - f.mugAt;
  const s = f.face;
  const sh = f.shoulder();
  const front = f.gunArm;
  const back = front === 'R' ? 'L' : 'R';
  if (f.mugStep === 1 || f.mugStep === 5) {
    // Vồ: rụt tay lấy đà rồi vươn ra; hụt thì chúi người, tay hạ dần
    const k = f.mugStep === 1 ? seg(t, 40, MUG.lunge) : 1 - seg(t, 150, WHIFF_MS);
    f.spring(f.torso, s * (0.1 + 0.35 * k), 0.3, 0.6);
    for (const a of [front, back]) arm(f, a, mix({ x: sh.x - s * 8, y: sh.y + 26 }, { x: sh.x + s * 60, y: sh.y + (a === front ? 2 : 12) }, k));
    return;
  }
  const o = f.mugTarget;
  if (f.mugStep === 2) {
    // Túm ngực áo kéo lại, ngả ra sau co gối, rồi đạp vào bụng
    f.spring(f.torso, -s * 0.22, 0.3, 0.6);
    const n = o.pose().neck;
    arm(f, front, { x: n.x - s * 3, y: n.y + 14 });
    arm(f, back, { x: n.x - s * 3, y: n.y + 20 });
    if (t > 60) kickLeg(f, { x: o.x - s * 6, y: o.torso.position.y + 12 }, seg(t, KICK_AT - 80, KICK_AT));
    return;
  }
  // Đã đá: chân thu về, tay sau ghì cổ đối thủ, tay trước rút súng giơ qua đầu rồi nện xuống gáy
  if (t < KICK_END) kickLeg(f, { x: (o ? o.x : f.x + s * 60) - s * 8, y: f.torso.position.y + 12 }, 1 - seg(t, KICK_AT + 60, KICK_END));
  const down = seg(t, SWING, STRIKE);
  const rest = seg(t, LOWER, MUG_END - 40);
  f.spring(f.torso, s * (-0.15 + 0.6 * down * (1 - rest)), 0.3, 0.6);
  if (t < STRIKE + 60) {
    const n = o && o.pose().neck;
    arm(f, back, n ? { x: n.x + s * 4, y: n.y - 2 } : { x: sh.x + s * 40, y: sh.y + 30 });
  }
  const hip = { x: f.x + s * 7, y: f.torso.position.y + 32 };
  const high = { x: sh.x - s * 6, y: sh.y - 60 };
  const low = { x: sh.x + s * 52, y: sh.y + 22 };
  let hand;
  if (t < GUN_GRAB) hand = mix({ x: sh.x + s * 40, y: sh.y + 14 }, hip, seg(t, KICK_AT + 40, GUN_GRAB));
  else if (t < SWING) hand = mix(hip, high, seg(t, GUN_GRAB, GUN_UP));
  else if (t < LOWER) hand = mix(high, low, down);
  else hand = mix(low, hip, rest);
  arm(f, front, hand);
}

// Deadeye: hai tay ghì súng, hạ thấp người, chân dạng rộng
function poseDeadeye(f, now) {
  const t = now - f.drawAt;
  const { hold } = drawTimes(f);
  const k = seg(t, f.drawUp - 60, f.drawUp + 200) * (1 - seg(t, hold - 60, hold + 80));
  if (k < 0.05) return;
  f.spring(f.torso, f.face * 0.12 * k, 0.2, 0.7);
  f.spring(f.uLegL, 0.42 * k, 0.2, 0.7);
  f.spring(f.uLegR, -0.42 * k, 0.2, 0.7);
  f.spring(f.lLegL, 0.1 * k, 0.2, 0.7);
  f.spring(f.lLegR, -0.1 * k, 0.2, 0.7);
  if (k < 0.5) return;
  const h = f.gunHand(now);
  const d = f.gunDir(now);
  arm(f, f.gunArm === 'R' ? 'L' : 'R', { x: h.x - d.x * 4, y: h.y - d.y * 4 + 5 });
}

// Người bị túm: bị kéo đứng trước mặt Ringo; trúng đá thì gập người ôm bụng
function poseVictim(v, f, now) {
  const t = now - f.mugAt;
  const s = f.face;
  const bent = f.mugStep >= 3 ? seg(t, KICK_AT, KICK_AT + 120) : 0;
  const p = v.torso.position;
  const vx = clamp((f.x + s * (56 + 14 * bent) - p.x) * 0.35, -10, 10);
  const vy = v.isGrounded() && !bent ? v.torso.velocity.y : clamp((f.torso.position.y + 24 * bent - p.y) * 0.25, -8, 8); // gập thì thấp người xuống; bị xách trên miệng vực cũng không rơi
  for (const b of [v.torso, v.head]) M.Body.setVelocity(b, { x: vx, y: vy });
  v.face = -s;
  v.spring(v.torso, s * (0.12 - 1.35 * bent), 0.35, 0.55);
  v.spring(v.head, s * (0.1 - 1.6 * bent), 0.3, 0.6);
  for (const a of ['L', 'R']) {
    v.spring(v['uLeg' + a], (a === 'L' ? 0.2 : -0.2) + s * 0.35 * bent, 0.15, 0.8);
    v.spring(v['lLeg' + a], s * 0.35 * bent, 0.12, 0.8);
    const belly = { x: p.x - s * 14, y: p.y + (a === 'L' ? 14 : 20) };
    const grip = { x: p.x - s * 30, y: p.y - 14 + (a === 'L' ? 0 : 8) };
    arm(v, a, mix(grip, belly, bent));
  }
}

// ---------- Nội tại SECOND CHANCE: chết thì tự tua cả trận về 6 giây trước, một lần mỗi trận ----------
// (truyện: Ringo tua lại ngay trước khi cả hắn và Gyro cùng chết)
const DEATH_HOLD_MS = 450; // gục xuống, đồng hồ hiện ra đứng im một nhịp rồi mới quay ngược

// Gọi ở đầu endMatch. Trả về true nếu đã tua (trận chưa kết thúc).
export function deathRewind(scene, winner) {
  const loser = scene.fighters.find((q) => q !== winner);
  const f = [loser, winner].find((q) => q.hp <= 0 && q.char.deathRewind && !q.deathRewound);
  if (!f) return false;
  const h = scene.history;
  const me = scene.fighters.indexOf(f);
  // Về đúng 6 giây trước (chưa đủ thì lúc sớm nhất còn lưu). Nếu lúc đó cầm chắc cái chết
  // (đang ở trên vực với chút máu cuối) thì lấy lúc an toàn gần nhất, ưu tiên sớm hơn.
  const safe = (snap) => {
    const s = snap.fighters[me];
    return s.hp > 0 && !(s.hp <= scene.fallDamage && scene.terrain.isPit(s.bodies[0]));
  };
  let from = scene.rewindFrom(scene.now);
  while (from >= 0 && h[from] && !safe(h[from])) from -= 1;
  if (from < 0) from = h.findIndex(safe);
  if (!h[from]) return false;
  f.deathRewound = true;
  f.flashUntil = 0; // cảnh khựng thấy rõ người, không trắng xoá
  scene.startRewind(f, scene.now, from, true);
  scene.banner('SECOND CHANCE!', '#ffd84a');
  scene.uiFlash(0xffd84a);
  scene.stopped = null;
  scene.hold = DEATH_HOLD_MS;
  return true;
}

// ---------- Máy cầm Ringo: giữ khoảng cách bằng súng ----------
const KEEP = 300; // muốn đứng xa ít nhất bấy nhiêu

// Đi lại: gần quá thì lùi, xa quá thì tới
export function ringoMove(dist, toward, me, scene) {
  if (dist > 520) return toward;
  if (dist > KEEP) return 0;
  if (dist < TUNE.basic.near * 0.9 && me.basicReady(scene.now) >= 1) return 0; // áp sát quá: đứng lại bắn từ hông cho văng ra
  // Lưng sát mép sàn thì thôi lùi, băng qua phía bên kia
  const wall = toward > 0 ? me.x < 170 : me.x > scene.worldW - 170;
  return wall ? toward : -toward;
}

// Có nên bắt đầu giữ nút cho chiêu đặc biệt đang cầm không
export function ringoWants(me, dist, scene) {
  const { name } = me.special;
  if (name === 'Self Defense') return dist < 210;
  if (name === 'Deadeye') return dist > 190 && dist < DEADEYE.range * 0.9;
  // Six Second Rewind: chỉ tua khi 6 giây vừa rồi mình lỗ hơn đối thủ
  const old = scene.history[scene.rewindFrom(scene.now)];
  if (!old) return false;
  const lost = (f) => old.fighters[scene.fighters.indexOf(f)].hp - f.hp;
  return lost(me) - lost(me.opponent) >= 18;
}

// Giữ nút xong mà đối thủ đã chạy xa thì nhả ra, để dành
export const ringoDrop = (me, dist) => me.special.name === 'Self Defense' && dist > 280;

// Đang bị Ringo nhắm Deadeye, sắp nổ súng
export const deadeyeSoon = (foe, now) => isDeadeye(foe) && !foe.drawFired && drawTimes(foe).fire - (now - foe.drawAt) < 320;

// ===================== KHAI BÁO NHÂN VẬT =====================
// Tên, Stand, hình vẽ, chiêu thường và bộ chiêu đặc biệt. characters.js chỉ gom danh sách các nhân vật.
// ---------- Ringo Roadagain — Mandom ----------
// Mandom quay ngược thời gian đúng 6 giây. Ringo là tay súng đấu tay đôi: tự bắn, tự đỡ.
const ringo = {
  id: 'ringo',
  tune: TUNE, // số liệu ở đầu file; trang design/chinh-so.html đọc và ghi khối này
  name: 'Ringo Roadagain',
  stand: 'Mandom',
  standColor: 0xe07a9a,
  standMelee: false,
  rewinds: true, // trận có Ringo thì lưu lại những giây gần nhất
  deathRewind: true, // nội tại SECOND CHANCE: chết thì tự tua cả trận về 6 giây trước, một lần mỗi trận (moves/ringo.js)
  standCling: true, // Mandom bám trên vai Ringo
  standMoves: ['Six Second Rewind'], // Mandom chỉ hiện khi tua thời gian
  look: { sn: 'ringo' }, // hình vẽ trong src/sticknodes.js
  standLook: { sn: 'mandom', aura: 0xd06cff },
  // Quick Draw: rút khẩu Colt bắn một phát (theo joystick, không đẩy thì bắn thẳng theo hướng mặt).
  // Đối thủ ở gần: bắn từ hông ngay, đau và đánh văng. Ở xa: đứng ngắm rồi bắn, ít đau, chỉ đẩy lùi nhẹ.
  basic: TUNE.basic,
  specials: [
    tuned(TUNE.rewind, {
      name: 'Six Second Rewind',
      run(f, opp, now, scene) {
        // Vặn đồng hồ, rồi cả trận (máu, vị trí, đạn của hai bên) quay về 6 giây trước
        const ms = TUNE.rewind.duration;
        f.windWatch(now, ms);
        f.later(now + ms, (t) => scene.startRewind(f, t));
      },
    }),
    tuned(TUNE.selfDefense, {
      name: 'Self Defense',
      run(f, opp, now) {
        // Túm áo đối thủ, đá vào bụng cho gập người, nện báng súng vào gáy: bất tỉnh một lúc
        startMug(f, opp, now);
      },
    }),
    tuned(TUNE.deadeye, {
      name: 'Deadeye',
      get range() {
        return TUNE.deadeye.range * 0.95; // máy tung chiêu khi đối thủ hơi trong tầm khoá
      },
      run(f, opp, now) {
        // Hai tay ghì súng; đối thủ vào tầm thì khóa, ngắm vào đầu rồi bắn, chạy ra ngoài tầm vẫn trúng; bị đánh thì mất phát bắn
        startDraw(f, opp, now, TUNE.deadeye.aim, true);
      },
    }),
  ],
};

export default ringo;
