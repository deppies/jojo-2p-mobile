import Phaser from 'phaser';
import { pickSpecial } from './specials.js';
import { drawFigure, drawStandFigure } from './render.js';
import { limb } from './draw.js';

const M = Phaser.Physics.Matter.Matter;
const Wrap = Phaser.Math.Angle.Wrap;

// Kích thước các phần cơ thể người que
const TORSO_H = 60;
const HEAD_R = 16;
const UPPER_ARM = 34;
const LOWER_ARM = 32;
const UPPER_LEG = 38;
const LOWER_LEG = 36;

const LIMBS = ['uArmL', 'lArmL', 'uArmR', 'lArmR', 'uLegL', 'lLegL', 'uLegR', 'lLegR'];

// Trạng thái được lưu lại để Mandom tua ngược thời gian
const STATE = ['hp', 'face', 'guarding', 'guardPts', 'guardBroken', 'special', 'nextArm', 'storedKnock', 'frozenColor', 'aiming', 'aimDir', 'gripTarget', 'heldBy', 'frozenHits'];
const TIMERS = ['busyUntil', 'standUntil', 'cooldownUntil', 'stunUntil', 'flashUntil', 'frozenUntil', 'rootUntil', 'aimLockAt', 'bowUntil', 'windUntil', 'gunUntil', 'specialReadyAt', 'heldUntil', 'reachUntil', 'walkFaceUntil', 'kineticGuardUntil', 'guardOnAt', 'guardRestAt', 'guardBrokenUntil', 'guardLagUntil', 'iframeUntil', 'standReelUntil'];

export const SPECIAL_COOLDOWN_MS = 3500; // hồi chiêu đặc biệt, tính từ lúc tung chiêu
const TURN_BACK_MS = 250; // dừng đi bấy lâu rồi mới quay mặt lại về đối thủ
const WAKE_MS = 700; // hết choáng thì người cứng lại dần trong bấy lâu (vẫn điều khiển được ngay)
const STAND_GAP = 44; // Stand cận chiến đứng cách người dùng bao xa lúc ra đánh
const STAND_GUARD_GAP = 24; // lúc đỡ đòn thì đứng sát người dùng
export const STEP_CAT = 0x0010; // nhóm va chạm của bậc sỏi Pebble Trap
const FROZEN_HITS = 3; // người bị Kraft Work ghim: trúng đủ bấy nhiêu phát thì văng theo hướng phát cuối
// Đỡ đòn: thanh Guard, Perfect Guard, Guard Break
const GUARD_MAX_STAND = 120; // Stand cận chiến đỡ thay nên chịu được nhiều hơn
const GUARD_MAX_SELF = 100; // người tự đỡ
const GUARD_REGEN_STAND = 20; // hồi bao nhiêu điểm mỗi giây
const GUARD_REGEN_SELF = 30;
const GUARD_REST_MS = 1000; // thôi đỡ và không bị đánh bấy lâu thì guard mới hồi
const GUARD_COST_BASIC = 1.5; // bị đỡ thì trừ guard = sát thương gốc × hệ số
const GUARD_COST_SPECIAL = 2;
const PERFECT_MS = 150; // thế đỡ vừa bật lên trong bấy lâu trước khi trúng đòn là Perfect
const PERFECT_STAGGER_MS = 400; // người đánh bị khựng (chỉ đòn cận chiến)
const GUARD_LAG_MS = 150; // thả đỡ phải chờ bấy lâu mới đánh được
const BREAK_STUN_SELF = 800; // vỡ thế: người tự đỡ choáng bấy lâu
const BREAK_STUN_STAND = 600; // Stand cận chiến bị đẩy lùi, người dùng choáng bấy lâu...
const BREAK_NOGUARD_STAND = 1000; // ...và không đỡ được trong bấy lâu
const IFRAME_EXTRA_MS = 300; // bị đánh văng: không bị văng lại cho tới lúc đứng dậy + bấy lâu
const STAND_ARM = 52; // tay Stand duỗi thẳng dài bấy nhiêu; đấm xa hơn thì cả thân Stand lao tới

// Độ duỗi của một cú đấm theo thời gian t (0..1): đấm ra nhanh, giữ một chút, thu về
function punchExt(t) {
  if (t < 0 || t > 1) return 0;
  if (t < 0.35) return Math.sin((t / 0.35) * Math.PI * 0.5);
  if (t < 0.7) return 1;
  return 1 - (t - 0.7) / 0.3;
}

// Khuỷu tay khi vai ở sh, nắm đấm ở hand, cánh tay trên dài a, cẳng tay dài b; khuỷu gập về phía dưới/sau (side: hướng đấm)
function elbowAt(sh, hand, a, b, side) {
  const dx = hand.x - sh.x;
  const dy = hand.y - sh.y;
  const d = Math.min(Math.hypot(dx, dy) || 1, a + b - 0.01);
  const ux = dx / (Math.hypot(dx, dy) || 1);
  const uy = dy / (Math.hypot(dx, dy) || 1);
  const along = (a * a - b * b + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, a * a - along * along));
  let nx = -uy;
  let ny = ux;
  if (ny < -0.2 || (Math.abs(ny) <= 0.2 && nx * side > 0)) {
    nx = -nx;
    ny = -ny;
  }
  return { x: sh.x + ux * along + nx * h, y: sh.y + uy * along + ny * h };
}

// Một người que ragdoll: các khúc nối với nhau bằng khớp, luôn mềm oặt.
// "Lò xo" nhẹ kéo các khúc về tư thế đứng, khi bị đánh thì tắt lò xo một lúc (ngã oặt hẳn).
export default class Fighter {
  constructor(scene, x, floorY, color, group, face, char) {
    this.scene = scene;
    this.char = char;
    this.frozenUntil = 0;
    this.storedKnock = 0;
    this.frozenHits = 0; // số phát đã trúng lúc bị ghim
    this.kineticGuardUntil = 0; // đang thủ thế Kinetic Guard (Sale)
    this.tapShot = null; // viên đạn Kraft Work đang gõ nạp (Tap Shot)
    this.standAlpha = 0;
    this.opponent = null;
    this.color = color;
    this.face = face; // 1 = quay sang phải, -1 = quay sang trái
    this.floorY = floorY;
    this.hp = 100;
    this.maxHp = 100; // GameScene đổi theo hệ số máu trong Settings
    this.attack = null;
    this.busyUntil = 0;
    this.standUntil = 0;
    this.guarding = false;
    this.auraAlpha = 0; // aura quanh người lúc gọi Stand
    this.guardT = 0; // độ vào thế đỡ (0..1), cho tay chân chuyển mượt
    this.guardMax = char.standMelee ? GUARD_MAX_STAND : GUARD_MAX_SELF;
    this.guardRegen = char.standMelee ? GUARD_REGEN_STAND : GUARD_REGEN_SELF;
    this.guardPts = this.guardMax;
    this.guardOnAt = 0; // lúc thế đỡ thật sự bật lên (để tính Perfect)
    this.guardRestAt = 0; // từ lúc này guard mới hồi
    this.guardBrokenUntil = 0; // vỡ thế: không đỡ được tới lúc này
    this.guardBroken = false; // đang vỡ thế, hết thì guard về 50%
    this.guardLagUntil = 0; // vừa thả đỡ: chưa đánh được tới lúc này
    this.guardTick = 0;
    this.iframeUntil = 0; // vừa bị đánh văng: miễn mọi đòn (không mất máu, không bị văng hay túm) tới lúc này
    this.standReelUntil = 0; // Stand cận chiến bị đánh bật lùi (Guard Break)
    this.pending = [];
    this.special = pickSpecial(char.specials, null);
    this.cooldownUntil = 0;
    this.specialReadyAt = 0; // lúc dùng được chiêu đặc biệt tiếp theo
    this.standGap = STAND_GAP;
    this.standFlashUntil = 0;
    this.stunUntil = 0;
    this.flashUntil = 0;
    this.nextArm = 'R';
    this.rootUntil = 0; // đứng yên tại chỗ tới lúc này
    this.walkFaceUntil = 0; // vừa đi xong thì giữ hướng đi tới lúc này
    this.aiming = false; // đang ngắm súng (Fair Duel)
    this.aimLockAt = 0; // sau lúc này hướng ngắm không đổi nữa
    this.aimDir = { x: face, y: 0 };
    this.bowUntil = 0; // đang cúi chào trước khi đấu súng (Fair Duel)
    this.windUntil = 0; // đang vặn đồng hồ (Mandom)
    this.aimInput = null; // hướng người chơi đang đẩy joystick (null: tự nhắm đối thủ)
    this.gunUntil = 0; // còn cầm súng trên tay
    this.punchNo = 0; // số thứ tự cú đấm, để mỗi cú chỉ tính một lần trên mỗi viên đạn
    this.gripTarget = null; // người đang bị mình khóa cổ (Meteor Grip)
    this.heldBy = null; // người đang khóa cổ mình
    this.heldUntil = 0;
    this.reachUntil = 0; // đang vồ tới, hai tay vươn ra trước
    this.parts = [];

    // Mỗi người một nhóm va chạm riêng, để bậc sỏi Pebble Trap chặn được đối thủ mà không chặn người ném
    this.category = group === -1 ? 0x0002 : 0x0004;
    const opts = (extra = {}) => ({
      collisionFilter: { group, category: this.category },
      friction: 0.8,
      frictionAir: 0.02,
      restitution: 0.1,
      ...extra,
    });

    const hipY = floorY - UPPER_LEG - LOWER_LEG - 2;
    const torsoY = hipY - TORSO_H / 2;
    const shoulderY = torsoY - TORSO_H / 2 + 4;

    const rect = (name, cx, cy, w, h, extra) => {
      const b = scene.matter.add.rectangle(cx, cy, w, h, opts(extra));
      b.fighter = this;
      b.len = h;
      this[name] = b;
      this.parts.push(b);
      return b;
    };

    rect('torso', x, torsoY, 16, TORSO_H, { density: 0.003, frictionAir: 0.03 });
    this.head = scene.matter.add.circle(x, torsoY - TORSO_H / 2 - HEAD_R, HEAD_R, opts({ density: 0.001 }));
    this.head.fighter = this;
    this.parts.push(this.head);

    for (const s of ['L', 'R']) {
      rect('uArm' + s, x, shoulderY + UPPER_ARM / 2, 8, UPPER_ARM);
      rect('lArm' + s, x, shoulderY + UPPER_ARM + LOWER_ARM / 2, 8, LOWER_ARM);
      rect('uLeg' + s, x, hipY + UPPER_LEG / 2, 10, UPPER_LEG, { density: 0.002 });
      rect('lLeg' + s, x, hipY + UPPER_LEG + LOWER_LEG / 2, 10, LOWER_LEG, { density: 0.002, friction: 0.4 });
    }

    const joint = (a, b, ax, ay, by) =>
      scene.matter.add.constraint(a, b, 0, 0.9, { pointA: { x: ax, y: ay }, pointB: { x: 0, y: by } });

    joint(this.torso, this.head, 0, -TORSO_H / 2, HEAD_R);
    for (const s of ['L', 'R']) {
      joint(this.torso, this['uArm' + s], 0, -TORSO_H / 2 + 4, -UPPER_ARM / 2);
      joint(this['uArm' + s], this['lArm' + s], 0, UPPER_ARM / 2, -LOWER_ARM / 2);
      joint(this.torso, this['uLeg' + s], 0, TORSO_H / 2, -UPPER_LEG / 2);
      joint(this['uLeg' + s], this['lLeg' + s], 0, UPPER_LEG / 2, -LOWER_LEG / 2);
    }
  }

  get x() {
    return this.torso.position.x;
  }

  isStunned(now) {
    return now < this.stunUntil;
  }

  // Bàn chân (đầu dưới cẳng chân)
  foot(leg) {
    const h = LOWER_LEG / 2;
    return { x: leg.position.x - Math.sin(leg.angle) * h, y: leg.position.y + Math.cos(leg.angle) * h };
  }

  // Mặt đất dưới bàn chân: sàn, hoặc mặt trên bậc sỏi Kraft Work (Pebble Trap) của chính mình
  groundAt(foot) {
    const top = this.scene.stepTopUnder(this, foot.x, foot.y);
    return top ?? this.floorY;
  }

  isGrounded() {
    for (const leg of [this.lLegL, this.lLegR]) {
      const foot = this.foot(leg);
      if (foot.y > this.groundAt(foot) - 8) return true;
    }
    return false;
  }

  // Đứng trên bậc sỏi của chính mình (Pebble Trap): bậc không va chạm vật lý với người ném,
  // nên tự đẩy bàn chân lên mặt bậc và chặn rơi xuống. Chân thấp hơn mặt bậc một chút thì được nâng lên dần (bước lên bậc).
  standOnSteps() {
    for (const leg of [this.lLegL, this.lLegR]) {
      const foot = this.foot(leg);
      const top = this.scene.stepTopUnder(this, foot.x, foot.y, true);
      if (top === null || foot.y < top - 1 || leg.velocity.y < -4) continue; // nhảy lên thì xuyên qua
      M.Body.translate(leg, { x: 0, y: -Math.min(foot.y - top, 5) });
      M.Body.setVelocity(leg, { x: leg.velocity.x, y: Math.min(leg.velocity.y, 0) });
    }
  }

  // Chỗ đứng cao nhất dưới hai bàn chân
  groundY() {
    return Math.min(this.groundAt(this.foot(this.lLegL)), this.groundAt(this.foot(this.lLegR)));
  }

  // Lò xo xoay: kéo một khúc về góc mong muốn
  // keep: giữ lại bao nhiêu đà xoay cũ (càng gần 1 càng lỏng, lắc lư lâu hơn)
  spring(body, target, k, keep = 0.85) {
    const diff = Wrap(target - body.angle);
    M.Body.setAngularVelocity(body, body.angularVelocity * keep + diff * k);
  }

  // Góc để một khúc treo xuống chỉ theo hướng (dx, dy)
  static pointAngle(dx, dy) {
    return Math.atan2(-dx, dy);
  }

  // input: { move: -1/0/1, jump, guard, basic, special } (jump/basic/special chỉ đúng lúc vừa kích hoạt)
  update(input, opponent, now) {
    this.opponent = opponent;
    this.aimInput = (input && input.aim) || null;
    // Hướng mặt: đang đánh thì giữ hướng đánh; đang ngắm súng thì theo hướng ngắm; đang đi thì quay theo hướng đi;
    // đang nhảy hay bị đánh văng thì giữ hướng cũ; đứng yên/đỡ/tung chiêu thì quay về đối thủ
    // (vừa dừng đi thì đợi một nhịp ngắn rồi mới quay lại, đỡ bị giật mặt qua lại)
    const hitting = this.attack && now < this.attack.until;
    if (!hitting && !this.isFrozen(now)) {
      const stunned = this.isStunned(now);
      const free = input && !input.guard && !stunned && now >= this.rootUntil && now >= this.busyUntil;
      const mv = free ? Math.sign(input.move || 0) : 0;
      const busy = (input && input.guard) || now < this.busyUntil || now < this.rootUntil;
      if (mv) {
        this.face = mv;
        this.walkFaceUntil = now + TURN_BACK_MS;
      } else if (this.aiming && Math.abs(this.aimDir.x) > 0.3) this.face = Math.sign(this.aimDir.x);
      else if (stunned || !this.isGrounded()) {
        // giữ hướng cũ
      } else if (opponent && (busy || now >= this.walkFaceUntil)) {
        const d = opponent.x - this.x;
        if (Math.abs(d) > 4) this.face = Math.sign(d);
      }
    }

    this.runPending(now);
    this.regenGuard(now);

    if (this.heldBy) {
      if (now < this.heldUntil && this.heldBy.gripTarget === this) {
        this.hang(now);
        return;
      }
      this.heldBy.releaseGrip();
    }
    if (this.gripTarget) {
      // Đang khóa cổ: đứng tấn tại chỗ, quay mặt về người bị khóa
      this.face = Math.sign(this.gripTarget.x - this.x) || this.face;
    }

    const gap = now < this.standReelUntil ? -STAND_GAP : this.guarding || now < this.kineticGuardUntil ? STAND_GUARD_GAP : STAND_GAP;
    this.standGap += (gap - this.standGap) * 0.35;

    // Bị ghim cứng: không làm gì được cho tới khi hết ghim
    if (this.frozenUntil) {
      if (this.isFrozen(now)) return;
      this.unfreeze(now);
    }

    const stunned = this.isStunned(now);
    this.standOnSteps();
    const grounded = this.isGrounded();
    const f = this.face;
    const busy = now < this.busyUntil;
    const wasGuarding = this.guarding;
    this.guarding = !!(input && input.guard && grounded && !stunned && !busy && now >= this.guardBrokenUntil);
    if (this.guarding && !wasGuarding) this.guardOnAt = now; // Perfect tính từ lúc thế đỡ thật sự bật lên
    if (!this.guarding && wasGuarding) this.guardLagUntil = now + GUARD_LAG_MS;

    // Di chuyển (đang đỡ đòn thì đứng yên)
    if (!stunned && input) {
      const dir = this.guarding || now < this.rootUntil ? 0 : input.move;
      const v = this.torso.velocity;
      const want = dir * 6.5;
      const blend = grounded ? 0.25 : 0.08;
      if (dir !== 0 || grounded) {
        const nx = v.x + (want - v.x) * blend;
        M.Body.setVelocity(this.torso, { x: nx, y: v.y });
        M.Body.setVelocity(this.head, { x: nx, y: this.head.velocity.y });
      }
      if (input.jump && grounded && !busy) {
        for (const p of this.parts) M.Body.setVelocity(p, { x: p.velocity.x, y: -13 });
      }
      if (opponent && !busy && !this.guarding && now >= this.guardLagUntil) {
        if (input.special) this.useSpecial(opponent, now);
        else if (input.basic && now >= this.cooldownUntil) {
          if (this.char.basic.shot) this.quickDraw(opponent, now, this.char.basic);
          else this.punch(opponent, now, this.char.basic);
        }
      }
    }

    if (stunned) return; // ngã oặt hoàn toàn
    if (this.aiming && now < this.aimLockAt) this.aimDir = this.aimInput || this.aimAt(opponent);

    // Độ "gồng" của cơ: vừa hết choáng thì còn oặt rồi cứng dần; đang trên không thì tay chân thả lỏng
    const wake = Phaser.Math.Clamp((now - this.stunUntil) / WAKE_MS, 0.12, 1);
    const tone = wake * (grounded ? 1 : 0.4);

    // Tự đỡ đòn (không có Stand cận chiến đỡ thay): vào thế từ từ chứ không giật
    const selfGuard = this.guarding && !this.char.standMelee;
    this.guardT += ((selfGuard ? 1 : 0) - this.guardT) * 0.22;
    const gt = this.guardT;

    // Giữ thân đứng bằng lò xo lỏng: ngả theo đà chạy, đứng yên cũng lắc lư nhẹ; thủ thế thì hơi khom về trước
    const tilt = Phaser.Math.Clamp(this.torso.velocity.x * 0.035, -0.3, 0.3) + Math.sin(now / 340) * 0.05 * (1 - gt * 0.6);
    this.spring(this.torso, f * (this.char.lean || 0) + tilt + f * 0.14 * gt, 0.07 * tone, 0.88);
    this.spring(this.head, tilt * 0.5 + f * 0.1 * gt, 0.03 * tone, 0.92);
    if (now < this.bowUntil) {
      // Cúi chào đối thủ trước khi đấu súng (Fair Duel)
      this.spring(this.torso, f * 0.8, 0.5 * tone, 0.55);
      this.spring(this.head, f * 1.1, 0.5 * tone, 0.55);
    }

    // Đỡ thân ở độ cao đứng khi chân chạm đất, để không bị khuỵu
    if (grounded) {
      const standY = this.groundY() - UPPER_LEG - LOWER_LEG - TORSO_H / 2 - 2 + gt * 7; // thủ thế thì hạ thấp người
      const v = this.torso.velocity;
      const push = Phaser.Math.Clamp((standY - this.torso.position.y) * 0.06, -1.5, 1.5) * wake;
      if (this.torso.position.y > standY - 4) M.Body.setVelocity(this.torso, { x: v.x, y: v.y * 0.8 + push });
    }

    const t = now / 110;
    const moving = input && input.move !== 0 && grounded && !this.guarding && now >= this.rootUntil;
    const swing = moving ? Math.sin(t) * 0.75 : this.guarding ? 0.35 : 0.16;
    const knee = moving ? input.move * 0.3 : 0; // chạy thì cẳng chân kéo lê phía sau
    this.spring(this.uLegL, swing, 0.13 * tone, 0.88);
    this.spring(this.uLegR, -swing, 0.13 * tone, 0.88);
    const bend = f * 0.3 * gt; // thủ thế thì chùng gối
    this.spring(this.lLegL, swing * 0.4 + knee + bend, 0.09 * tone, 0.9);
    this.spring(this.lLegR, -swing * 0.4 + knee + bend, 0.09 * tone, 0.9);

    // Tay: đang đấm thì duỗi về phía đối thủ; tự đỡ đòn thì hai tay che trước mặt (có Stand cận chiến đỡ thay thì thôi); đang đi thì vươn về phía đi; đứng yên thì buông thõng
    const heading = input && !this.guarding && now >= this.rootUntil ? input.move : 0;
    const atk = this.attack;
    const punching = atk && !atk.melee && !atk.kick && opponent && now < atk.end;
    if (atk && atk.kick && now < atk.end) this.driveKick(atk, now);
    for (const s of ['L', 'R']) {
      const up = this['uArm' + s];
      const low = this['lArm' + s];
      if (this.gripTarget || now < this.reachUntil) {
        // Khóa cổ: hai bàn tay siết quanh cổ đối thủ; lúc vồ thì hai tay vươn thẳng ra trước
        const o = this.gripTarget;
        const neck = o ? o.pose().neck : null;
        const T = this.torso.position;
        const hand = neck
          ? { x: neck.x - f * (s === 'L' ? 2 : -2), y: neck.y + (s === 'L' ? -4 : 6) }
          : { x: T.x + f * 62, y: T.y - 26 + (s === 'L' ? -6 : 6) };
        this.driveArmTo(up, low, hand);
      } else if (now < this.windUntil) {
        this.driveArmTo(up, low, this.windHand(s, now));
      } else if (punching && s === atk.arm) {
        this.drivePunch(up, low, atk, now);
      } else if (punching) {
        // Mỗi lần chỉ đánh một tay: tay còn lại buông thả, không giơ lên
        this.spring(up, -f * 0.15, 0.03 * tone, 0.9);
        this.spring(low, -f * 0.35, 0.025 * tone, 0.9);
      } else if (now < this.gunUntil && s === this.gunArm) {
        // Đang ngắm/bắn thì duỗi thẳng tay súng; đang cúi chào thì để súng ngang hông
        const a = now < this.bowUntil ? -f * 0.45 : Fighter.pointAngle(this.aimDir.x, this.aimDir.y);
        this.spring(up, a, 0.35);
        this.spring(low, a, 0.35);
      } else if (selfGuard) {
        this.guardArm(up, low, s, f, gt, now, tone);
      } else if (heading) {
        // Đang đi: hai tay vươn về phía đang đi, đánh nhẹ so le theo bước chân
        const step = Math.sin(t) * 0.18 * (s === 'L' ? 1 : -1);
        this.spring(up, -heading * 0.85 + step, 0.045 * tone, 0.9);
        this.spring(low, -heading * 1.25 + step, 0.035 * tone, 0.9);
      } else {
        // Không làm gì: buông thõng hai tay, hơi chùng khuỷu, đung đưa theo nhịp thở
        const sway = Math.sin(now / 420 + (s === 'L' ? 0 : 1.3)) * 0.06;
        this.spring(up, -f * 0.1 + sway, 0.022 * tone, 0.93);
        this.spring(low, -f * 0.3 + sway, 0.018 * tone, 0.94);
      }
    }
  }

  // Thế đỡ của người tự đỡ: tay trước dựng cẳng tay che mặt, tay sau co che cằm; khuỷu chĩa về trước.
  // gt (0..1): đang vào/ra thế bao nhiêu, để chuyển mượt từ tư thế đang có.
  guardArm(up, low, s, f, gt, now, tone) {
    const front = s === (f > 0 ? 'R' : 'L');
    const breath = Math.sin(now / 260 + (front ? 0 : 1.1)) * 0.05;
    const [u, l] = front ? [{ x: 0.9, y: 0.42 }, { x: 0.12, y: -1 }] : [{ x: 0.6, y: 0.8 }, { x: 0.4, y: -0.92 }];
    const ua = Fighter.pointAngle(f * u.x, u.y) + breath;
    const la = Fighter.pointAngle(f * l.x, l.y) + breath;
    const k = (0.05 + 0.13 * gt) * Math.max(tone, 0.5);
    this.spring(up, ua, k, 0.78);
    this.spring(low, la, k, 0.78);
  }

  // Đẩy cánh tay đang đấm theo một đường thẳng: co sát cằm, duỗi thẳng ra theo hướng đấm, rồi thu về
  drivePunch(up, low, atk, now) {
    const sh = this.shoulder();
    const ext = punchExt((now - atk.start) / (atk.end - atk.start));
    const reach = 20 + (UPPER_ARM + LOWER_ARM - 22) * ext;
    const hand = { x: sh.x + atk.vec.x * reach, y: sh.y + atk.vec.y * reach };
    this.driveArmTo(up, low, hand, Math.sign(atk.vec.x) || this.face);
  }

  shoulder() {
    const T = this.torso;
    return { x: T.position.x + Math.sin(T.angle) * (TORSO_H / 2 - 4), y: T.position.y - Math.cos(T.angle) * (TORSO_H / 2 - 4) };
  }

  // Đặt một khúc nằm giữa hai điểm a, b (đẩy bằng vận tốc để vẫn va chạm vật lý)
  place(body, a, b) {
    const v = this.torso.velocity;
    const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    M.Body.setVelocity(body, { x: v.x + (c.x - body.position.x) * 0.6, y: v.y + (c.y - body.position.y) * 0.6 });
    this.spring(body, Fighter.pointAngle(b.x - a.x, b.y - a.y), 0.6, 0.3);
  }

  // Đưa bàn tay tới điểm hand (khuỷu gập tự nhiên)
  driveArmTo(up, low, hand, side = this.face) {
    const sh = this.shoulder();
    const el = elbowAt(sh, hand, UPPER_ARM, LOWER_ARM, side);
    this.place(up, sh, el);
    this.place(low, el, hand);
  }

  // Cú đá: chân trước quét từ dưới đất vút lên trời, giữ một chút rồi hạ xuống
  driveKick(atk, now) {
    const T = this.torso;
    const hip = { x: T.position.x - Math.sin(T.angle) * (TORSO_H / 2), y: T.position.y + Math.cos(T.angle) * (TORSO_H / 2) };
    const t = (now - atk.start) / (atk.end - atk.start);
    const up = t < 0.45 ? Math.sin((t / 0.45) * Math.PI * 0.5) : t < 0.7 ? 1 : 1 - (t - 0.7) / 0.3;
    const a = 0.25 + 2.45 * up; // góc chân so với hướng thẳng xuống (2.7 rad: gần chĩa thẳng lên)
    const L = (UPPER_LEG + LOWER_LEG) * 0.97;
    const f = atk.side;
    const foot = { x: hip.x + f * Math.sin(a) * L, y: hip.y + Math.cos(a) * L };
    const knee = { x: (hip.x + foot.x) / 2 + f * 4, y: (hip.y + foot.y) / 2 - 3 };
    this.place(this['uLeg' + atk.leg], hip, knee);
    this.place(this['lLeg' + atk.leg], knee, foot);
  }

  // Việc hẹn giờ (dùng cho loạt đấm), chạy theo đồng hồ của trận
  later(at, fn) {
    this.pending.push({ at, fn });
  }

  runPending(now) {
    if (!this.pending.length) return;
    const due = this.pending.filter((p) => p.at <= now);
    this.pending = this.pending.filter((p) => p.at > now);
    for (const p of due) p.fn(now);
  }

  // Một cú đấm, theo hướng joystick nếu đang đẩy, không thì tự nhắm đối thủ. opts: { damage, speed, knock, lunge, active, cooldown, special }
  punch(opponent, now, opts) {
    const arm = this.nextArm;
    this.nextArm = arm === 'R' ? 'L' : 'R';
    this.cooldownUntil = now + opts.cooldown;
    const aim = this.aimInput;
    // Quay mặt về hướng đánh (joystick, không thì về phía đối thủ)
    const turn = aim && Math.abs(aim.x) > 0.3 ? aim.x : aim ? 0 : opponent.x - this.x;
    if (Math.abs(turn) > 0.01) this.face = Math.sign(turn);
    const side = aim ? aim.x : this.face; // lao người theo hướng đánh
    const base = { aim, dir: aim && Math.abs(aim.x) > 0.3 ? Math.sign(aim.x) : undefined, no: ++this.punchNo, arm, start: now, until: now + opts.active, damage: opts.damage, knock: opts.knock, special: !!opts.special, onHit: opts.onHit };

    if (this.char.standMelee) {
      // Stand cận chiến ra đấm thay người dùng (vị trí nắm đấm tính trong standFist)
      this.attack = { ...base, fist: null, melee: true };
      const v = this.torso.velocity;
      M.Body.setVelocity(this.torso, { x: v.x + side * opts.lunge * 0.4, y: v.y });
      return;
    }

    // Người tự đấm: khóa hướng đấm lúc ra đòn (joystick, hoặc nhắm cằm đối thủ), cánh tay đẩy theo drivePunch
    const fist = this['lArm' + arm];
    const sy = this.torso.position.y - TORSO_H / 2;
    const dx = aim ? aim.x : opponent.x - this.x;
    const dy = aim ? aim.y : opponent.head.position.y + 14 - sy;
    const len = Math.hypot(dx, dy) || 1;
    this.attack = { ...base, fist, end: base.until, vec: { x: dx / len, y: dy / len } };
    const v = this.torso.velocity;
    M.Body.setVelocity(this.torso, { x: v.x + side * opts.lunge, y: v.y });
  }

  // Cú đá hất lên (Sky Kick): quay về hướng joystick hoặc về đối thủ, lao tới rồi đá chân trước.
  // opts: { damage, knock, launch: {x, y}, lunge, active, cooldown }
  kick(opponent, now, opts) {
    const aim = this.aimInput;
    const turn = aim && Math.abs(aim.x) > 0.3 ? aim.x : opponent.x - this.x;
    if (Math.abs(turn) > 0.01) this.face = Math.sign(turn);
    const side = this.face;
    this.cooldownUntil = now + opts.cooldown;
    this.attack = {
      kick: true,
      leg: side > 0 ? 'R' : 'L', // chân trước (giống cách vẽ)
      side,
      dir: side,
      no: ++this.punchNo,
      start: now,
      end: now + opts.active + 120,
      until: now + opts.active,
      damage: opts.damage,
      knock: opts.knock,
      launch: opts.launch,
      special: true,
    };
    this.attack.fist = this['lLeg' + this.attack.leg];
    const v = this.torso.velocity;
    M.Body.setVelocity(this.torso, { x: v.x + side * opts.lunge, y: v.y });
  }

  // Vồ tới khóa cổ. Trong tầm thì túm được, kể cả khi đối thủ đang đỡ hay có Stand chắn trước.
  // Hụt thì khựng lại một lúc. opts: { reach, hold, onGrab(now) }
  grab(opponent, now, opts) {
    const aim = this.aimInput;
    const turn = aim && Math.abs(aim.x) > 0.3 ? aim.x : opponent.x - this.x;
    if (Math.abs(turn) > 0.01) this.face = Math.sign(turn);
    const side = this.face;
    this.reachUntil = now + 160;
    const v = this.torso.velocity;
    M.Body.setVelocity(this.torso, { x: v.x + side * 8, y: v.y });
    this.later(now + 140, (t) => {
      const o = this.opponent;
      if (this.isStunned(t) || !o || o.hp <= 0 || o.heldBy || t < o.iframeUntil) return this.whiff(t);
      const dx = (o.x - this.x) * side;
      const dy = Math.abs(o.torso.position.y - this.torso.position.y);
      const front = { x: this.x + side * 60, y: this.torso.position.y - 10 };
      const stand = o.standTouch(front.x, front.y, 30, t);
      if (!stand && (dx < -20 || dx > opts.reach || dy > 120)) return this.whiff(t);
      if (stand) this.scene.hitStand(o, stand, t);
      if (t < o.kineticGuardUntil) {
        // Vồ trúng Sale đang thủ thế Kinetic Guard: kẻ vồ bị ghim cứng
        this.reachUntil = 0;
        o.lockAttacker(this, t);
        return;
      }
      o.dropTapShot();
      this.gripTarget = o;
      o.heldBy = this;
      o.heldUntil = t + opts.hold;
      // Bị khóa thì mọi thế đều vỡ: không đỡ, không ngắm, đòn đang ra bị hủy
      o.guarding = false;
      o.aiming = false;
      o.gunUntil = 0;
      o.rootUntil = 0;
      o.attack = null;
      this.rootUntil = t + opts.hold;
      this.scene.burst(o.pose().neck.x, o.pose().neck.y, 14, 0xffffff);
      opts.onGrab(t);
    });
  }

  whiff(now) {
    this.reachUntil = 0;
    this.standUntil = now; // vồ hụt thì Stand không ra
    this.rootUntil = now + 450;
    this.busyUntil = now + 450;
  }

  releaseGrip() {
    const o = this.gripTarget;
    this.gripTarget = null;
    this.rootUntil = 0;
    if (o && o.heldBy === this) {
      o.heldBy = null;
      o.heldUntil = 0;
    }
  }

  // Bị khóa cổ: thân bị nhấc lên treo trước mặt người khóa, tay chân buông thõng giãy nhẹ
  hang(now) {
    const h = this.heldBy;
    this.guarding = false;
    this.face = -h.face;
    const at = { x: h.x + h.face * 50, y: h.torso.position.y - 10 };
    if (this.isFrozen(now)) return;
    const p = this.torso.position;
    M.Body.setVelocity(this.torso, { x: (at.x - p.x) * 0.5, y: (at.y - p.y) * 0.5 });
    this.spring(this.torso, -this.face * 0.12, 0.2, 0.6);
    this.spring(this.head, this.face * 0.25, 0.1, 0.8);
    const kick = Math.sin(now / 70) * 0.5;
    this.spring(this.uLegL, kick, 0.06, 0.85);
    this.spring(this.uLegR, -kick, 0.06, 0.85);
    // hai tay bấu vào tay người khóa
    for (const s of ['L', 'R']) {
      this.spring(this['uArm' + s], Fighter.pointAngle(-this.face * 0.3, -0.9) + (s === 'L' ? 0.2 : -0.2), 0.08, 0.8);
      this.spring(this['lArm' + s], Fighter.pointAngle(-this.face * 0.6, -0.7), 0.08, 0.8);
    }
  }

  // Tung chiêu đặc biệt hiện có, rồi bốc ngẫu nhiên chiêu mới
  useSpecial(opponent, now) {
    const sp = this.special;
    // Có Stand chỉ hiện khi dùng đúng chiêu của nó (Mandom: chỉ khi tua thời gian)
    const only = this.char.standMoves;
    const showStand = !only || (sp && only.includes(sp.name));
    if (!sp) {
      // Chưa có chiêu đặc biệt: chỉ gọi Stand hiện ra một lúc
      if (showStand) this.standUntil = now + 900;
      return;
    }
    // Turn of the Watch đang đánh dấu: giữ nút chiêu rồi thả là tua về lúc vặn đồng hồ (không cần hồi chiêu)
    if (this.scene.markOf(this)) {
      this.windWatch(now, 250);
      this.busyUntil = now + 250;
      this.later(now + 250, (t) => this.scene.rewindToMark(t));
      return;
    }
    if (now < this.specialReadyAt) return; // chưa hồi chiêu xong
    this.specialReadyAt = now + SPECIAL_COOLDOWN_MS;
    if (showStand) this.standUntil = now + sp.duration;
    this.busyUntil = now + sp.duration;
    sp.run(this, opponent, now, this.scene);
    this.special = pickSpecial(this.char.specials, sp);
  }

  // Hồi chiêu được bao nhiêu phần (1 = dùng được)
  specialReady(now) {
    return Phaser.Math.Clamp(1 - (this.specialReadyAt - now) / SPECIAL_COOLDOWN_MS, 0, 1);
  }

  // ---------- Súng của Ringo ----------

  get gunArm() {
    return this.face > 0 ? 'R' : 'L';
  }

  // Hướng (dài 1) từ vai tới thân đối thủ
  aimAt(opponent) {
    const dx = opponent.x - this.x;
    const dy = opponent.torso.position.y - 10 - (this.torso.position.y - 24);
    const len = Math.hypot(dx, dy) || 1;
    return { x: dx / len, y: dy / len };
  }

  // Vặn đồng hồ (Mandom): tay đeo đồng hồ đưa ngang ngực, tay kia vặn núm
  windWatch(now, ms) {
    this.windUntil = now + ms;
    this.rootUntil = Math.max(this.rootUntil, now + ms);
  }

  // Vị trí bàn tay s lúc vặn đồng hồ. Tay trước (đeo đồng hồ) gập ngang ngực; tay sau véo núm, xoay qua lại
  windHand(s, now) {
    const f = this.face;
    const sh = this.shoulder();
    const watch = { x: sh.x + f * 30, y: sh.y + 24 };
    if (s === this.gunArm) return { x: sh.x + f * 38, y: sh.y + 22 };
    const k = Math.sin(now / 35);
    return { x: watch.x - f * 3 + f * 3 * k, y: watch.y - 11 + 2 * k }; // véo núm từ phía trên, không bị cẳng tay trước che
  }

  // Quick Draw (đòn thường): rút súng bắn ngay một phát theo joystick, không đẩy thì nhắm đối thủ
  quickDraw(opponent, now, opts) {
    this.cooldownUntil = now + opts.cooldown;
    this.aimDir = this.aimInput || this.aimAt(opponent);
    if (Math.abs(this.aimDir.x) > 0.3) this.face = Math.sign(this.aimDir.x);
    this.shoot(now, opts.damage, opts.knock);
  }

  // Nhảy bật cả người theo hướng dir (Fair Duel: lùi 5 bước)
  hop(dir, vx, vy) {
    for (const p of this.parts) M.Body.setVelocity(p, { x: dir * vx, y: vy });
  }

  // Bắn một viên đạn rất nhanh theo hướng đang ngắm. opts.keepAim: còn bắn tiếp (vẫn ngắm), opts.special: đạn của chiêu đặc biệt
  shoot(now, damage, knock, opts = {}) {
    if (opts.keepAim && this.opponent && !this.aimInput) this.aimDir = this.aimAt(this.opponent);
    const { x, y } = this.aimDir;
    this.aiming = !!opts.keepAim;
    this.gunUntil = Math.max(this.gunUntil, now + 350);
    this.scene.spawnProjectile({
      kind: 'shot',
      owner: this,
      x: this.x,
      y: this.torso.position.y - 24,
      vx: x * 30,
      vy: y * 30,
      r: 5,
      damage,
      knock,
      special: !!opts.special,
      dir: Math.sign(x) || this.face,
    });
  }

  // ---------- Lưu và trả lại trạng thái (Six Second Rewind) ----------

  snapshot() {
    const s = { pending: this.pending.slice(), attack: this.attack && { ...this.attack }, bodies: [] };
    for (const k of STATE) s[k] = this[k];
    for (const k of TIMERS) s[k] = this[k];
    for (const b of this.parts) s.bodies.push(b.position.x, b.position.y, b.angle, b.velocity.x, b.velocity.y, b.angularVelocity);
    return s;
  }

  // shift: số ms đã trôi qua từ lúc lưu, cộng vào mọi mốc giờ để chúng chạy tiếp đúng như lúc đó
  restore(s, shift) {
    const later = (t) => (t ? t + shift : 0);
    for (const k of STATE) this[k] = s[k];
    for (const k of TIMERS) this[k] = later(s[k]);
    this.pending = s.pending.map((p) => ({ at: p.at + shift, fn: p.fn }));
    this.attack = s.attack && { ...s.attack, start: later(s.attack.start), until: later(s.attack.until), end: later(s.attack.end) };
    const frozen = this.frozenUntil > 0;
    this.parts.forEach((b, i) => {
      const [x, y, angle, vx, vy, spin] = s.bodies.slice(i * 6, i * 6 + 6);
      if (b.isStatic) M.Body.setStatic(b, false);
      M.Body.setPosition(b, { x, y });
      M.Body.setAngle(b, angle);
      M.Body.setVelocity(b, { x: vx, y: vy });
      M.Body.setAngularVelocity(b, spin);
      if (frozen) M.Body.setStatic(b, true);
    });
  }

  // Guard hồi dần khi đã thôi đỡ một lúc; hết vỡ thế thì guard về 50%
  regenGuard(now) {
    const dt = Phaser.Math.Clamp(now - this.guardTick, 0, 50);
    this.guardTick = now;
    if (this.guardBroken) {
      if (now < this.guardBrokenUntil) return;
      this.guardBroken = false;
      this.guardPts = Math.max(this.guardPts, this.guardMax / 2);
    }
    if (this.guarding || now < this.guardRestAt || this.guardPts >= this.guardMax) return;
    this.guardPts = Math.min(this.guardMax, this.guardPts + (this.guardRegen * dt) / 1000);
  }

  // Hết guard: vỡ thế. Người tự đỡ choáng; Stand cận chiến bị đánh bật lùi, người dùng lộ ra không đỡ được
  guardBreak(dir, now) {
    this.guardPts = 0;
    this.guarding = false;
    this.guardBroken = true;
    const stun = this.char.standMelee ? BREAK_STUN_STAND : BREAK_STUN_SELF;
    this.stunUntil = Math.max(this.stunUntil, now + stun);
    this.guardBrokenUntil = now + (this.char.standMelee ? BREAK_NOGUARD_STAND : stun);
    this.guardRestAt = this.guardBrokenUntil;
    if (this.char.standMelee) {
      this.standReelUntil = now + 450;
      this.standFlashUntil = now + 200;
    }
    // Bật ngửa ra sau nhẹ, tay chân buông
    M.Body.setAngularVelocity(this.torso, dir * 0.08);
    for (const p of [this.torso, this.head]) M.Body.setVelocity(p, { x: dir * 5, y: -3 });
  }

  // Bị đánh trúng. Đang đỡ đòn và quay mặt về phía đòn đánh: đòn thường còn 30% sát thương, chiêu đặc biệt còn một nửa,
  // và trừ guard. Thế đỡ vừa bật lên ngay trước khi trúng: Perfect (không mất gì, kẻ đánh cận chiến bị khựng).
  // Vừa bị đánh văng (iframe): miễn hẳn, không mất máu, không bị văng hay choáng lại.
  // atk.dir: hướng đòn (mặc định là hướng mặt kẻ đánh; đạn/thiên thạch tự đặt).
  takeHit(attacker, atk, now) {
    const dir = atk.dir ?? attacker.face;
    if (now < this.kineticGuardUntil && attacker !== this) {
      // Kinetic Guard (thế thủ riêng của chiêu, không phải đỡ thường: không trừ guard, không tính Perfect): chỉ chịu một phần sát thương, kẻ đánh bị ghim cứng
      // (đang iframe thì không mất máu, nhưng bẫy vẫn ghim kẻ đánh)
      const damage = now < this.iframeUntil ? 0 : Math.ceil(atk.damage * this.char.kineticGuard.damage);
      this.hp = Math.max(0, this.hp - damage);
      this.flashUntil = now + 120;
      this.lockAttacker(attacker, now);
      if (this.hp <= 0) this.stunUntil = Infinity;
      return { damage, blocked: false, locked: true };
    }
    if (now < this.iframeUntil) return { damage: 0, blocked: false, iframe: true };
    this.dropTapShot();
    if (this.gripTarget) this.releaseGrip(); // bị đánh lúc đang khóa cổ thì buông tay
    const blocked = this.guarding && this.face === -dir;
    if (blocked && now - this.guardOnAt <= PERFECT_MS) {
      this.flashUntil = now + 120;
      this.guardRestAt = now + GUARD_REST_MS;
      if (atk.fist || atk.melee) {
        // Đòn cận chiến bị Perfect: kẻ đánh khựng lại
        attacker.attack = null;
        attacker.busyUntil = Math.max(attacker.busyUntil, now + PERFECT_STAGGER_MS);
        attacker.rootUntil = Math.max(attacker.rootUntil, now + PERFECT_STAGGER_MS);
        attacker.cooldownUntil = Math.max(attacker.cooldownUntil, now + PERFECT_STAGGER_MS);
        attacker.flashUntil = now + 160;
      }
      return { damage: 0, blocked: true, perfect: true };
    }
    let damage = atk.damage;
    let broke = false;
    if (blocked) {
      damage = Math.ceil(atk.special ? damage / 2 : (damage * 3) / 10);
      this.guardPts -= atk.damage * (atk.special ? GUARD_COST_SPECIAL : GUARD_COST_BASIC);
      this.guardRestAt = now + GUARD_REST_MS;
      if (this.guardPts <= 0) broke = true;
    }
    this.hp = Math.max(0, this.hp - damage);
    this.flashUntil = now + 120;
    if (this.aiming) {
      // Trúng đòn lúc đang ngắm: mất phát bắn
      this.aiming = false;
      this.gunUntil = 0;
      this.rootUntil = 0;
    }
    const lift = atk.aim ? atk.aim.y * 0.6 : 0; // đánh lên thì hất cao hơn, đánh xuống thì dìm
    const k = blocked ? atk.knock * (atk.special ? 0.6 : 0.3) : atk.knock;
    if (this.isFrozen(now)) {
      // Đang bị Kraft Work ghim: như vật bị ghim, trúng đủ số phát thì văng theo hướng phát cuối
      this.frozenHits += 1;
      this.storedKnock += k;
      if (this.frozenHits >= FROZEN_HITS) this.unfreeze(now, dir);
    } else if (broke) {
      this.guardBreak(dir, now);
    } else {
      if (atk.launch && !blocked) {
        // Hất bay thẳng lên trời, cả người lộn theo
        for (const p of this.parts) {
          const r = p === this.torso || p === this.head ? 1 : 0.7 + Math.random() * 0.4;
          M.Body.setVelocity(p, { x: dir * atk.launch.x * r, y: atk.launch.y * r });
          if (p !== this.torso) M.Body.setAngularVelocity(p, (Math.random() - 0.5) * 0.4);
        }
        M.Body.setAngularVelocity(this.torso, dir * 0.12);
        this.stunUntil = now + 1000;
      } else {
        for (const p of [this.torso, this.head]) {
          M.Body.setVelocity(p, { x: dir * k, y: blocked ? -1 : k * (lift - 0.65) });
        }
        if (!blocked) this.flail(dir, k);
        if (!blocked) this.stunUntil = now + (atk.special ? 650 : 450);
      }
      if (!blocked) this.iframeUntil = this.stunUntil + IFRAME_EXTRA_MS;
    }
    if (this.hp <= 0) this.stunUntil = Infinity;
    return { damage, blocked: blocked && !broke, broke };
  }

  // Trúng đòn thì cả người lộn theo hướng bị đánh, tay chân văng loạn
  flail(dir, k) {
    const { torso, head } = this;
    M.Body.setAngularVelocity(torso, dir * Math.min(0.26, 0.06 + k * 0.011));
    for (const p of this.parts) {
      if (p === torso || p === head) continue;
      const r = 0.3 + Math.random() * 0.5;
      M.Body.setVelocity(p, { x: dir * k * r, y: -k * 0.65 * r });
      M.Body.setAngularVelocity(p, (Math.random() - 0.5) * 0.5);
    }
  }

  isFrozen(now) {
    return now < this.frozenUntil;
  }

  // Bị ghim cứng tại chỗ (Kraft Work)
  freeze(now, ms, color) {
    if (!this.isFrozen(now)) {
      this.storedKnock = 0;
      this.frozenHits = 0;
      for (const p of this.parts) {
        M.Body.setVelocity(p, { x: 0, y: 0 });
        M.Body.setStatic(p, true);
      }
    }
    this.frozenUntil = now + ms;
    this.frozenColor = color;
  }

  // Hết ghim. dir: trúng đủ số phát thì văng theo hướng này với toàn bộ lực đã tích; hết giờ thì chỉ rơi xuống
  unfreeze(now, dir = 0) {
    this.frozenUntil = 0;
    for (const p of this.parts) M.Body.setStatic(p, false);
    const k = this.storedKnock;
    this.storedKnock = 0;
    this.frozenHits = 0;
    if (dir) {
      const v = Phaser.Math.Clamp(k * 0.85, 14, 30);
      for (const p of [this.torso, this.head]) M.Body.setVelocity(p, { x: dir * v, y: -v * 0.45 });
      this.flail(dir, v);
      this.stunUntil = Math.max(this.stunUntil, now + 900);
      this.iframeUntil = this.stunUntil + IFRAME_EXTRA_MS;
      this.scene.burst(this.torso.position.x, this.torso.position.y, 26, 0xffd84a);
    }
  }

  // Kinetic Guard bắt được kẻ đánh cận chiến: ghim cứng kẻ đó, hết thế thủ
  lockAttacker(attacker, now) {
    const kg = this.char.kineticGuard;
    this.kineticGuardUntil = 0;
    this.rootUntil = 0;
    this.busyUntil = now + 250;
    attacker.attack = null;
    attacker.freeze(now, kg.freezeMs, this.char.standColor);
    this.scene.popText(attacker, 'LOCK!', '#4dff7a');
  }

  // Bị đánh (hay bị khóa) lúc Kraft Work đang gõ nạp đạn: viên đạn mất lực, rơi xuống
  dropTapShot() {
    const p = this.tapShot;
    if (!p) return;
    this.tapShot = null;
    this.rootUntil = 0;
    if (!p.dead && p.holdUntil) {
      p.holdUntil = 0;
      this.scene.dropProjectile(p);
    }
  }

  // ---------- Stand ----------

  // Stand cận chiến đứng phía nào: thường là trước mặt, đánh ra sau lưng thì sang phía đó
  standSide(now) {
    const atk = this.attack;
    return (atk && atk.melee && now < atk.start + 300 && atk.dir) || this.face;
  }

  // Chỗ Stand đứng: cận chiến thì đứng chắn trước mặt, còn lại thì lơ lửng sau lưng
  standBase(now) {
    const p = this.torso.position;
    const neckY = p.y - 30;
    if (!this.char.standMelee) return { x: p.x - this.face * 40, y: neckY - 20 + Math.sin(now / 160) * 4 };
    const x = p.x + this.standSide(now) * this.standGap;
    const y = neckY - 6 + Math.sin(now / 160) * 3;
    const plan = this.standPunch(now, x, y);
    return plan ? { x: x + plan.dash.x, y: y + plan.dash.y } : { x, y };
  }

  // Cú đấm của Stand cận chiến: hướng và tầm với tính từ chỗ Stand đứng (x, y) khi chưa lao.
  // Tay Stand chỉ duỗi tới STAND_ARM; phần tầm còn lại thì cả thân Stand lao tới (dash).
  standPunch(now, x, y) {
    const atk = this.attack;
    if (!atk || !atk.melee || !this.opponent) return null;
    const t = now - atk.start;
    if (t < 0 || t > 260) return null;
    if (this._plan && this._plan.now === now && this._plan.atk === atk) return this._plan;
    const ext = punchExt(t / 260);
    const side = this.standSide(now);
    const sh = { x: x + side * 4, y: y + 8 };
    const o = this.opponent;
    let dx = atk.aim ? atk.aim.x : o.head.position.x - sh.x;
    let dy = atk.aim ? atk.aim.y : (o.head.position.y + o.torso.position.y) / 2 - sh.y;
    // chiêu đặc biệt vươn xa hơn; cộng thêm cú lao người như trước
    let reach = 26 + (atk.special ? 104 : 74) * ext + Math.sin((t / 260) * Math.PI) * 22;
    // Kraft Work: đòn thường ưu tiên đấm vào viên đạn trong tầm tay
    const shot = this.char.pinShots && !atk.special && this.scene.nearestPinnable(this, sh, 125, atk.aim);
    if (shot) {
      dx = shot.x - sh.x;
      dy = shot.y - sh.y;
      reach = Math.min(reach, Math.hypot(dx, dy));
    }
    const len = Math.hypot(dx, dy) || 1;
    const u = { x: dx / len, y: dy / len };
    const arm = Math.min(reach, STAND_ARM * (0.45 + 0.55 * ext)); // lúc chưa duỗi thì tay còn co
    const lunge = reach - arm;
    // Thân Stand lao chủ yếu theo chiều ngang; phần dọc còn lại do tay vươn lên/xuống
    const dash = { x: u.x * lunge, y: u.y * lunge * 0.5 };
    const shoulder = { x: sh.x + dash.x, y: sh.y + dash.y };
    const fist = { x: sh.x + u.x * reach, y: sh.y + u.y * reach };
    this._plan = { now, atk, dash, shoulder, fist, ext, side };
    return this._plan;
  }

  // Vị trí nắm đấm của Stand cận chiến lúc đang đấm (null nếu không đấm)
  standFist(now) {
    const atk = this.attack;
    if (!atk || !atk.melee || !this.opponent) return null;
    const t = now - atk.start;
    if (t < 0 || t > 260) return null;
    this.standBase(now); // tính cú đấm (standPunch) theo chỗ Stand đứng
    const plan = this._plan;
    return { x: plan.fist.x, y: plan.fist.y, shoulder: plan.shoulder, ext: plan.ext };
  }

  standVisible(now) {
    if (this.char.standWorn) return false; // Stand mặc trên người (Oasis), đã vẽ chung với nhân vật
    if (now < this.standUntil) return true;
    if (!this.char.standMelee) return false;
    if (now < this.standReelUntil) return true; // bị đánh bật lùi (Guard Break)
    const atk = this.attack;
    return this.guarding || (atk && atk.melee && now < atk.start + 300);
  }

  // Các điểm trên thân Stand mà đòn đánh chạm được (đánh trúng Stand thì người dùng mất máu).
  // Stand đang ẩn, bám trên người (Mandom) hay mặc trên người (Oasis) thì không có thân riêng.
  standBody(now) {
    if (this.char.standCling || !this.standVisible(now)) return [];
    const { x, y } = this.standBase(now);
    if (this.char.standLook.sn === 'geb') {
      // Cột nước của Geb mọc lên từ mặt đất
      return [35, 80, 125].map((h) => ({ x: x - this.face * 30, y: this.floorY - h }));
    }
    return [{ x, y: y - 24 }, { x, y: y + 12 }, { x: x - this.face * 3, y: y + 46 }];
  }

  // Điểm trên Stand bị chạm khi một vật bán kính r ở (x, y), hoặc null
  standTouch(x, y, r, now) {
    return this.standBody(now).find((b) => Phaser.Math.Distance.Between(x, y, b.x, b.y) < r + 18) || null;
  }

  // Stand vẽ phía trước người dùng: Stand cận chiến, hoặc Stand bám trên người (Mandom)
  get standInFront() {
    return this.char.standMelee || !!this.char.standCling;
  }

  standPose(now) {
    if (this.char.standCling) return this.pose();
    const f = this.char.standMelee ? this.standSide(now) : this.face;
    const b = this.standBase(now);
    const x = b.x;
    const y = b.y;
    const pose = {
      face: f,
      floorY: this.floorY,
      head: { x, y: y - 24 },
      neck: { x, y },
      hip: { x: x - f * 3, y: y + 56 },
      kneeL: { x: x - f * 4 - 8, y: y + 86 },
      footL: { x: x - f * 14 - 8, y: y + 112 },
      kneeR: { x: x - f * 4 + 8, y: y + 88 },
      footR: { x: x - f * 10 + 8, y: y + 116 },
      elbowL: { x: x + f * 16, y: y + 24 },
      handL: { x: x + f * 30, y: y + 6 },
      elbowR: { x: x + f * 20, y: y + 18 },
      handR: { x: x + f * 36, y: y - 2 },
    };
    if (!this.char.standMelee) {
      // Planet Waves gọi thiên thạch: tay trước chỉ thẳng lên trời, tay sau buông, ngửa đầu nhìn lên
      const front = f > 0 ? 'R' : 'L';
      const back = front === 'R' ? 'L' : 'R';
      pose.head = { x: x - f * 9, y: y - 22 };
      pose['elbow' + front] = { x: x + f * 8, y: y - 24 };
      pose['hand' + front] = { x: x + f * 12, y: y - 58 };
      pose['elbow' + back] = { x: x - f * 6, y: y + 28 };
      pose['hand' + back] = { x: x - f * 2, y: y + 54 };
      return pose;
    }
    if (now < this.kineticGuardUntil) {
      // Kinetic Guard: Kraft Work dang rộng hai bàn tay ra trước, chực chộp lấy mọi thứ chạm vào
      pose.elbowL = { x: x + f * 20, y: y - 6 };
      pose.handL = { x: x + f * 40, y: y - 28 };
      pose.elbowR = { x: x + f * 22, y: y + 26 };
      pose.handR = { x: x + f * 42, y: y + 34 };
    } else if (this.guarding) {
      // Kraft Work bắt chéo hai tay che trước mặt
      pose.elbowL = { x: x + f * 22, y: y + 22 };
      pose.handL = { x: x + f * 30, y: y - 14 };
      pose.elbowR = { x: x + f * 24, y: y - 2 };
      pose.handR = { x: x + f * 26, y: y + 30 };
    }
    const fist = this.standFist(now);
    if (fist) {
      // Tay đấm giữ đúng chiều dài, khuỷu gập tự nhiên; tay kia co về che ngực
      const side = this.attack.arm;
      const other = side === 'L' ? 'R' : 'L';
      pose['elbow' + side] = elbowAt(fist.shoulder, fist, STAND_ARM / 2, STAND_ARM / 2, f);
      pose['hand' + side] = { x: fist.x, y: fist.y };
      pose['elbow' + other] = { x: x + f * 6, y: y + 26 };
      pose['hand' + other] = { x: x + f * 22, y: y + 8 };
    }
    return pose;
  }

  drawStand(g, now) {
    const target = this.standVisible(now) ? 1 : 0;
    this.standAlpha += (target - this.standAlpha) * 0.3;
    if (this.standAlpha < 0.03) return;
    const look = now < this.standFlashUntil ? flashLook(this.char.standLook) : this.char.standLook;
    drawStandFigure(g, this.standPose(now), look, this.standAlpha * 0.88);
  }

  // Aura quanh người dùng lúc gọi Stand (tung chiêu đặc biệt). Vẽ trước mọi hình khác (GameScene),
  // nên chỉ lộ ra viền sáng quanh dáng người và các lưỡi lửa uốn lượn bốc lên.
  drawAura(g, now) {
    const color = this.char.standLook?.aura ?? this.char.standColor;
    // Stand cận chiến: hễ Stand ra (đánh thường, đỡ đòn, tung chiêu) là có aura
    const standOut = now < this.standUntil || (this.char.standMelee && this.standVisible(now));
    const on = color && standOut && !this.isStunned(now) ? 1 : 0;
    this.auraAlpha += (on - this.auraAlpha) * (on ? 0.2 : 0.1);
    if (this.auraAlpha < 0.03) return;
    const a = this.auraAlpha;
    const light = mixWhite(color, 0.55);
    const p = this.pose();
    const bones = [
      [p.head, p.neck], [p.neck, p.hip],
      [p.neck, p.elbowL], [p.elbowL, p.handL], [p.neck, p.elbowR], [p.elbowR, p.handR],
      [p.hip, p.kneeL], [p.kneeL, p.footL], [p.hip, p.kneeR], [p.kneeR, p.footR],
    ];
    const breathe = 1 + Math.sin(now / 140) * 0.08;

    // Viền sáng ôm dáng người: lớp ngoài mờ rộng, lớp trong sáng hẹp (bị thân người che gần hết)
    for (const [w, op, c] of [[30 * breathe, 0.1, color], [20 * breathe, 0.16, color], [13, 0.3, light]]) {
      g.lineStyle(w, c, op * a);
      g.fillStyle(c, op * a);
      for (const [b0, b1] of bones) {
        g.lineBetween(b0.x, b0.y, b1.x, b1.y);
        g.fillCircle(b1.x, b1.y, w / 2);
      }
      g.fillCircle(p.head.x, p.head.y, w / 2 + 12);
    }

    // Lưỡi lửa: mọc sát viền người (vai, đầu, hai bên thân), uốn lượn bay lên rồi tắt dần
    const roots = [p.head, p.neck, p.hip, p.elbowL, p.elbowR, p.kneeL, p.kneeR];
    for (let i = 0; i < 16; i++) {
      const life = (now / 760 + i * 0.618) % 1;
      const fade = Math.sin(life * Math.PI); // hiện dần rồi tắt dần
      const r = roots[i % roots.length];
      const side = ((i * 7) % 5) - 2; // -2..2: lệch trái phải
      const bx = r.x + side * 7;
      const by = r.y - (i % 3) * 6 - life * 70;
      const sway = Math.sin(now / 160 + i * 1.7) * (6 + life * 10);
      const h = 26 + (i % 4) * 6;
      const w = (7 + (i % 3) * 2) * (1 - life * 0.6);
      const tip = { x: bx + sway, y: by - h };
      const mid = { x: bx + sway * 0.45, y: by - h * 0.5 };
      const flame = (k, c, op) => {
        g.fillStyle(c, op * fade * a);
        g.fillPoints([
          { x: bx - w * k, y: by },
          { x: mid.x - w * 0.75 * k, y: mid.y },
          { x: bx + (tip.x - bx) * k, y: by + (tip.y - by) * k },
          { x: mid.x + w * 0.75 * k, y: mid.y },
          { x: bx + w * k, y: by },
          { x: bx, y: by + w * 0.8 * k },
        ], true);
      };
      flame(1, color, 0.32);
      flame(0.55, light, 0.4);
    }
  }

  // Tư thế lấy từ các khúc vật lý
  pose() {
    const end = (b, sign) => ({
      x: b.position.x + sign * -Math.sin(b.angle) * (b.len / 2),
      y: b.position.y + sign * Math.cos(b.angle) * (b.len / 2),
    });
    return {
      face: this.face,
      head: { x: this.head.position.x, y: this.head.position.y },
      neck: end(this.torso, -1),
      hip: end(this.torso, 1),
      elbowL: end(this.uArmL, 1),
      handL: end(this.lArmL, 1),
      elbowR: end(this.uArmR, 1),
      handR: end(this.lArmR, 1),
      kneeL: end(this.uLegL, 1),
      footL: end(this.lLegL, 1),
      kneeR: end(this.uLegR, 1),
      footR: end(this.lLegR, 1),
    };
  }

  // Vẽ nhân vật có quần áo, tóc
  draw(g, now) {
    const look = now < this.flashUntil ? flashLook(this.char.look) : this.char.look;
    const p = this.pose();
    drawFigure(g, p, look);

    if (now < this.gunUntil && !this.isStunned(now)) this.drawGun(g, p, now);
    if (now < this.windUntil && !this.isStunned(now)) this.drawWind(g, p, now);

    // Dấu màu người chơi trên đầu (XANH / ĐỎ)
    const h = p.head;
    g.fillStyle(this.color, 1);
    g.fillTriangle(h.x - 9, h.y - 50, h.x + 9, h.y - 50, h.x, h.y - 38);

    if (this.isFrozen(now)) {
      // Bị ghim: khung màu Stand bao quanh
      g.lineStyle(3, this.frozenColor || 0x3fb8e8, 0.9);
      g.strokeRect(p.neck.x - 45, h.y - 34, 90, this.floorY - h.y + 34);
      // Vòng trên đầu: mỗi phát trúng sáng thêm một đoạn, đủ thì văng
      for (let i = 0; i < FROZEN_HITS; i++) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / FROZEN_HITS;
        g.lineStyle(i < this.frozenHits ? 5 : 3, i < this.frozenHits ? 0xffd84a : this.frozenColor || 0x3fb8e8, 1);
        g.beginPath();
        g.arc(h.x, h.y - 70, 12, a + 0.2, a + (Math.PI * 2) / FROZEN_HITS - 0.2);
        g.strokePath();
      }
    }
    if (now < this.kineticGuardUntil) {
      // Kinetic Guard: vòng xanh lá nhấp nháy bao cả Sale và Kraft Work
      const c = this.torso.position;
      g.lineStyle(4, 0x4dff7a, 0.5 + 0.4 * Math.sin(now / 45));
      g.strokeEllipse(c.x + this.face * 26, c.y + 8, 170, 200);
    }
  }

  // Tia vàng xoay quanh mặt đồng hồ lúc đang vặn
  drawWind(g, p, now) {
    const el = p['elbow' + this.gunArm];
    const hd = p['hand' + this.gunArm];
    const w = { x: el.x + (hd.x - el.x) * 0.8, y: el.y + (hd.y - el.y) * 0.8 };
    const a = -now / 40;
    g.lineStyle(1, 0xffe27a, 0.9);
    g.strokeCircle(w.x, w.y, 3.5);
    g.lineBetween(w.x, w.y, w.x + Math.cos(a) * 3, w.y + Math.sin(a) * 3);
  }

  // Súng lục trên tay và vạch ngắm
  drawGun(g, p, now) {
    const hand = p['hand' + this.gunArm];
    const d = now < this.bowUntil ? { x: this.face * 0.5, y: 0.87 } : this.aimDir;
    const tip = { x: hand.x + d.x * 22, y: hand.y + d.y * 22 };
    if (this.aiming && now >= this.bowUntil) {
      const locked = now >= this.aimLockAt;
      g.lineStyle(locked ? 4 : 2, 0xff5a3a, locked ? 0.9 : 0.45);
      g.lineBetween(tip.x, tip.y, tip.x + d.x * 1300, tip.y + d.y * 1300);
    }
    limb(g, hand, tip, 5, 0xb9bfce, 1);
    limb(g, hand, { x: hand.x - d.y * this.face * 3, y: hand.y + Math.abs(d.x) * 9 }, 5, 0x6b452c, 1);
  }
}

// Pha màu với trắng (t: 0..1) cho lõi sáng của aura
function mixWhite(c, t) {
  const ch = (sh) => Math.round(((c >> sh) & 255) + (255 - ((c >> sh) & 255)) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}

const flashCache = new Map();
function flashLook(look) {
  if (!flashCache.has(look)) {
    const w = { flash: true };
    for (const [k, v] of Object.entries(look)) w[k] = typeof v === 'number' && k !== 'build' ? 0xffffff : v;
    flashCache.set(look, w);
  }
  return flashCache.get(look);
}
