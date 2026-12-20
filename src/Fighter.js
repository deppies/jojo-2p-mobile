import Phaser from 'phaser';
import { pickSpecial } from './specials.js';
import { drawFigure, drawStandFigure } from './render.js';
import { begin } from './figures/core.js';
import { px } from './figures/props.js';
import { ITEMS } from './figures/stick/index.js';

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
const STATE = ['hp', 'face', 'guarding', 'guardPts', 'guardBroken', 'special', 'nextArm', 'storedKnock', 'frozenColor', 'aiming', 'aimDir', 'gripTarget', 'gripClose', 'heldBy', 'frozenHits', 'look', 'lightHits', 'cdMs', 'runDir', 'climbTop', 'climbDir'];
const TIMERS = ['busyUntil', 'standUntil', 'cooldownUntil', 'stunUntil', 'flashUntil', 'frozenUntil', 'rootUntil', 'aimLockAt', 'bowUntil', 'windUntil', 'gunUntil', 'specialReadyAt', 'heldUntil', 'reachUntil', 'walkFaceUntil', 'kineticGuardUntil', 'guardOnAt', 'guardRestAt', 'guardBrokenUntil', 'guardLagUntil', 'iframeUntil', 'standReelUntil', 'staggerUntil', 'lightUntil', 'jumpAt', 'powerUntil', 'counterUntil', 'basicReadyAt', 'stuckUntil', 'runSince', 'climbUntil', 'clinchUntil', 'drawAt', 'recoilAt', 'throwUntil', 'slamFrom', 'slamUntil'];

export const SPECIAL_COOLDOWN_MS = 8000; // hồi chiêu đặc biệt, tính từ lúc tung chiêu (đánh trúng thì hồi nhanh hơn)
const HIT_REFUND_MS = 1000; // mỗi chiêu thường trúng người: chiêu hồi sớm bấy nhiêu
const BLOCK_REFUND_MS = 350; // trúng thế đỡ thì ít hơn
const RAGE_HP = 0.25; // máu dưới mức này: MENACING, chiêu hồi nhanh hơn
const RAGE_CD = 0.7;
// Di chuyển
const RUN = 7;
const SPRINT = 9.6; // chạy một hướng đủ lâu thì tự tăng tốc tới mức này
const SPRINT_AFTER_MS = 400;
const JUMP_V = 16.8; // nhảy một lần, đủ tới mọi bục
const CLIMB_MS = 420; // tự trèo mép tối đa bấy lâu
const CLIMB_V = 9;
// Quick Draw (Ringo), tính từ lúc bấm: với tay xuống bao súng, rút lên ngắm, bắn, giữ, tra súng lại
const DRAW_GRAB = 90;
const DRAW_FIRE = 230;
const DRAW_HOLD = 480;
const DRAW_END = 660;
const RECOIL_MS = 150; // súng giật lên sau mỗi phát
const REACH_CLIFF = 120; // mép cao hơn bàn chân tối đa bấy nhiêu thì với tới (vách đất)
const REACH_PLAT = 70; // ... (bục)
const BUFFER_MS = 180; // bấm sớm bấy lâu vẫn tính (đang thu tay, đang khựng vì trúng đòn)
// Trúng đòn
const STAGGER_MS = 290; // đòn nhẹ trúng: khựng bấy lâu (không ngã)
const LIGHT_MAX = 2; // trúng quá bấy nhiêu đòn nhẹ liên tiếp thì đòn sau tự thành đòn hất văng (chống khóa choáng)
const LIGHT_MS = 900;
const COUNTER_MS = 1200; // sau PERFECT: đòn kế tiếp mạnh hơn trong bấy lâu
const COUNTER_MUL = 1.5;
const POWER_MUL = 1.25; // đang được Mũi tên tăng sức
const KNOCK_LOW_HP = 0.45; // càng ít máu càng bay xa (tối đa thêm bấy nhiêu)
const SLIDE = 0.93; // bị đánh văng mà chân chạm đất thì trượt chậm dần (mỗi khung)
const TURN_BACK_MS = 250; // dừng đi bấy lâu rồi mới quay mặt lại về đối thủ
const STAND_GAP = 44; // Stand cận chiến đứng cách người dùng bao xa lúc ra đánh
const STAND_GUARD_GAP = 24; // lúc đỡ đòn thì đứng sát người dùng
export const STEP_CAT = 0x0010; // nhóm va chạm của bậc sỏi Pebble Trap
const FROZEN_HITS = 2; // người bị Kraft Work ghim: trúng đủ bấy nhiêu phát thì văng theo hướng phát cuối
// Đỡ đòn: thanh Guard, Perfect Guard, Guard Break
const GUARD_MAX_STAND = 120; // Stand cận chiến đỡ thay nên chịu được nhiều hơn
const GUARD_MAX_SELF = 100; // người tự đỡ
const GUARD_REGEN_STAND = 20; // hồi bao nhiêu điểm mỗi giây
const GUARD_REGEN_SELF = 30;
const GUARD_REST_MS = 1000; // thôi đỡ và không bị đánh bấy lâu thì guard mới hồi
const GUARD_COST_BASIC = 1.5; // bị đỡ thì trừ guard = sát thương gốc × hệ số
const GUARD_COST_SPECIAL = 2;
const PERFECT_MS = 180; // thế đỡ vừa bật lên trong bấy lâu trước khi trúng đòn là Perfect
const PERFECT_STAGGER_MS = 500; // người đánh bị khựng (chỉ đòn cận chiến)
const GUARD_LAG_MS = 90; // thả đỡ phải chờ bấy lâu mới đánh được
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

// Một người que ragdoll: các khúc nối với nhau bằng khớp.
// "Lò xo" nhẹ kéo các khúc về tư thế đứng. Bị đánh văng thì vẫn giữ dáng (holdShape), chỉ không điều khiển được; hết máu mới tắt lò xo (ngã oặt hẳn).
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
    this.look = char.look; // Chariot Requiem tráo xác thì đổi dáng vẽ, Stand giữ nguyên
    this.mods = { speed: 1, shield: false }; // ảnh hưởng của màn đấu, StageRunner đặt lại mỗi khung
    this.staggerUntil = 0; // trúng đòn nhẹ: khựng, chưa làm gì được
    this.lightHits = 0; // số đòn nhẹ vừa trúng liên tiếp
    this.lightUntil = 0;
    this.jumpAt = 0;
    this.runDir = 0; // đang chạy liền một hướng (để tự tăng tốc)
    this.runSince = 0;
    this.climbUntil = 0; // đang tự trèo lên mép vực/bục
    this.climbTop = 0;
    this.climbDir = 0;
    this.basicReadyAt = 0; // lúc dùng được chiêu thường tiếp theo
    this.stuckUntil = 0; // bị Kraft Work ghim chân: không đi, không nhảy được (vẫn đỡ và đánh được)
    this.basicBuf = 0;
    this.jumpBuf = 0;
    this.powerUntil = 0; // đang được Mũi tên Stand tăng sức
    this.counterUntil = 0; // vừa Perfect: đòn kế tiếp là đòn phản công
    this.cdMs = SPECIAL_COOLDOWN_MS; // lần hồi chiêu hiện tại dài bao lâu
    this.slamFrom = 0; // đang bay văng: đập mạnh vào tường/đất thì mất thêm máu
    this.slamUntil = 0;
    this.ride = null; // bục đang đứng
    this.dropPlat = null;
    this.dropUntil = 0;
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
    this.drawAt = 0; // bắt đầu rút súng (Quick Draw)
    this.recoilAt = 0; // vừa bắn: súng giật
    this.throwUntil = 0; // đang quật đối thủ ra (Cell Lock)
    this.gunUntil = 0; // còn cầm súng trên tay
    this.punchNo = 0; // số thứ tự cú đấm, để mỗi cú chỉ tính một lần trên mỗi viên đạn
    this.gripTarget = null; // người đang bị mình khóa cổ (Meteor Grip)
    this.gripClose = false; // khóa kiểu kẹp cổ từ sau lưng, ghì sát ngực (Cell Lock), không phải bóp cổ từ trước (Meteor Grip)
    this.clinchUntil = 0; // Cell Lock: tới lúc này thì quật đối thủ ra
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

  // Mặt đất ngay dưới thân (đất hoặc bục)
  get floorY() {
    const p = this.torso.position;
    return this.scene.terrain.topUnder(this, p.x, p.y);
  }

  // Mặt đất dưới bàn chân: đất, bục một chiều, hoặc mặt trên bậc sỏi Kraft Work (Pebble Trap)
  groundAt(foot, vy = 0) {
    const step = this.scene.stepTopUnder(this, foot.x, foot.y);
    const top = this.scene.terrain.topUnder(this, foot.x, foot.y, vy);
    return step === null ? top : Math.min(step, top);
  }

  isGrounded() {
    for (const leg of [this.lLegL, this.lLegR]) {
      const foot = this.foot(leg);
      if (foot.y > this.groundAt(foot, leg.velocity.y) - 8) return true;
    }
    return false;
  }

  // Dời cả người (bục di chuyển, lá cuốn, tráo xác): giữ nguyên vận tốc
  shift(dx, dy, force = false) {
    if (this.frozenUntil && !force) return;
    for (const p of this.parts) M.Body.translate(p, { x: dx, y: dy });
  }

  // Thêm vận tốc cho cả người (gió)
  push(vx, vy = 0) {
    if (this.frozenUntil) return;
    for (const p of this.parts) M.Body.setVelocity(p, { x: p.velocity.x + vx, y: p.velocity.y + vy });
  }

  // Đặt vận tốc cho cả người (bị hất tung)
  launch(vx, vy) {
    if (this.frozenUntil) return;
    for (const p of this.parts) M.Body.setVelocity(p, { x: vx, y: vy });
  }

  // Đứng trên địa hình. Còn máu: nâng bàn chân lên mặt đất/bục (leo được dốc và gờ thấp).
  // Hết máu, ngã oặt (limp): từng khúc người rơi xuống bục một chiều thì nằm lại trên đó.
  standOnTerrain(now, limp) {
    const t = this.scene.terrain;
    this.ride = null;
    if (!limp) {
      const rising = this.isStunned(now) && this.torso.velocity.y < -2; // vừa bị hất lên
      for (const leg of [this.lLegL, this.lLegR]) {
        const foot = this.foot(leg);
        const vy = leg.velocity.y;
        const top = t.topUnder(this, foot.x, foot.y, vy);
        if (foot.y < top - 1) continue;
        const plat = t.platUnder(this, foot.x, foot.y, vy);
        if (plat && plat.y === top) this.ride = plat;
        if (vy < -4 || rising) continue; // đang nhảy lên thì xuyên qua
        M.Body.translate(leg, { x: 0, y: -Math.min(foot.y - top, 6 + Math.max(0, vy)) });
        M.Body.setVelocity(leg, { x: leg.velocity.x, y: Math.min(vy, 0) });
      }
    } else {
      for (const p of this.parts) {
        const v = p.velocity;
        if (v.y < -1) continue;
        const r = p === this.torso ? 13 : p === this.head ? HEAD_R : 8;
        const y = p.position.y + r;
        for (const q of t.plats) {
          if (!q.active || Math.abs(p.position.x - q.x) > q.w / 2 || y <= q.y || y - v.y > q.y + 12) continue;
          M.Body.translate(p, { x: 0, y: q.y - y });
          M.Body.setVelocity(p, { x: v.x * 0.86, y: -v.y * 0.2 });
          this.ride = q;
          break;
        }
      }
    }
    if (this.ride && (this.ride.dx || this.ride.dy)) this.shift(this.ride.dx, this.ride.dy);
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
    const hitting = (this.attack && now < this.attack.until) || (this.drawAt && now < this.drawAt + DRAW_HOLD);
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

    if (this.attack && this.attack.rush && now >= this.attack.until) {
      const { onEnd } = this.attack;
      this.attack = null;
      onEnd(now);
    }
    if (this.drawAt && now >= this.drawAt + DRAW_END) this.drawAt = 0;
    this.runPending(now);
    this.regenGuard(now);
    this.bufferInput(input, now);
    if (this.lightHits && now >= this.lightUntil) this.lightHits = 0;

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
      if (this.clinchUntil && now >= this.clinchUntil) this.clinchThrow(now);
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
    this.standOnTerrain(now, stunned && this.hp <= 0);
    const grounded = this.isGrounded();
    const f = this.face;
    const busy = now < this.busyUntil || now < this.staggerUntil;
    const wasGuarding = this.guarding;
    this.guarding = !!(input && input.guard && grounded && !stunned && !busy && !this.gripTarget && now >= this.guardBrokenUntil);
    if (this.guarding && !wasGuarding) this.guardOnAt = now; // Perfect tính từ lúc thế đỡ thật sự bật lên
    if (!this.guarding && wasGuarding) this.guardLagUntil = now + GUARD_LAG_MS;

    // Di chuyển (đang đỡ đòn thì đứng yên)
    if (!stunned && input) {
      const stuck = now < this.stuckUntil;
      const dir = this.guarding || stuck || now < this.rootUntil ? 0 : input.move;
      const v = this.torso.velocity;
      if (dir !== this.runDir) {
        this.runDir = dir;
        this.runSince = now;
      }
      const fast = dir && !busy && now - this.runSince >= SPRINT_AFTER_MS;
      const want = dir * (fast ? SPRINT : RUN) * this.mods.speed;
      const rush = this.attack && this.attack.rush && now < this.attack.until;
      const blend = grounded ? 0.25 : 0.11;
      if (rush) this.driveRush(now, grounded, stuck);
      else if (this.climb(now, dir, grounded, busy || stuck)) {
        // đang trèo mép
      } else if (dir !== 0 || grounded) {
        const nx = v.x + (want - v.x) * blend;
        M.Body.setVelocity(this.torso, { x: nx, y: v.y });
        M.Body.setVelocity(this.head, { x: nx, y: this.head.velocity.y });
      }
      const rooted = now < this.rootUntil || stuck;
      if (now < this.jumpBuf && grounded && !busy && !rooted && !rush && now > this.jumpAt + 150) {
        this.jumpBuf = 0;
        this.jumpAt = now;
        for (const p of this.parts) M.Body.setVelocity(p, { x: p.velocity.x, y: -JUMP_V });
      }
      if (input.drop && grounded && this.ride && !busy && !stuck) {
        // Gạt nhanh xuống: tụt qua bục
        this.dropPlat = this.ride;
        this.dropUntil = now + 320;
      }
      if (opponent && !busy && !this.guarding && now >= this.guardLagUntil) {
        if (input.special) this.useSpecial(opponent, now);
        else if (now < this.basicBuf && now >= this.cooldownUntil && now >= this.basicReadyAt) {
          this.basicBuf = 0;
          this.useBasic(opponent, now);
        }
      }
    }

    if (stunned) {
      if (this.hp > 0) this.holdShape(grounded);
      return; // hết máu: ngã oặt hoàn toàn
    }
    if ((this.aiming && now < this.aimLockAt) || (this.drawAt && now < this.drawAt + DRAW_FIRE)) this.aimDir = this.aimInput || this.aimAt(opponent);

    // Độ "gồng" của cơ: đang trên không thì tay chân thả lỏng
    const tone = grounded ? 1 : 0.4;

    // Tự đỡ đòn (không có Stand cận chiến đỡ thay): vào thế từ từ chứ không giật
    const selfGuard = this.guarding && !this.char.standMelee;
    this.guardT += ((selfGuard ? 1 : 0) - this.guardT) * 0.22;
    const gt = this.guardT;

    // Giữ thân đứng bằng lò xo lỏng: ngả theo đà chạy, đứng yên cũng lắc lư nhẹ; thủ thế thì hơi khom về trước
    const tilt = Phaser.Math.Clamp(this.torso.velocity.x * 0.035, -0.3, 0.3) + Math.sin(now / 340) * 0.05 * (1 - gt * 0.6);
    this.spring(this.torso, f * (this.char.lean || 0) + tilt + f * 0.14 * gt, 0.07 * tone, 0.88);
    this.spring(this.head, tilt * 0.5 + f * 0.1 * gt, 0.03 * tone, 0.92);
    const winding = this.attack && this.attack.rush && now < this.attack.start;
    if (winding) this.spring(this.torso, -f * 0.28, 0.3, 0.6); // Cell Lock: ngả ra sau lấy đà
    else if (this.attack && this.attack.rush) this.spring(this.torso, f * 0.5, 0.3, 0.6); // chúi người lao tới
    else if (this.gripTarget && this.gripClose) this.spring(this.torso, f * 0.32, 0.3, 0.6); // cúi người ghì xuống
    else if (now < this.throwUntil) this.spring(this.torso, f * 0.55, 0.35, 0.6); // gập người quật ra
    if (now < this.bowUntil) {
      // Cúi chào đối thủ trước khi đấu súng (Fair Duel)
      this.spring(this.torso, f * 0.8, 0.5 * tone, 0.55);
      this.spring(this.head, f * 1.1, 0.5 * tone, 0.55);
    }

    // Đỡ thân ở độ cao đứng khi chân chạm đất, để không bị khuỵu
    if (grounded) this.holdUp(gt * 7); // thủ thế thì hạ thấp người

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
    const punching = atk && !atk.melee && !atk.kick && !atk.rush && opponent && now < atk.end;
    if (atk && atk.kick && now < atk.end) this.driveKick(atk, now);
    for (const s of ['L', 'R']) {
      const up = this['uArm' + s];
      const low = this['lArm' + s];
      if (winding || now < this.throwUntil || (now < this.climbUntil && !this.gripTarget)) {
        this.driveArmTo(up, low, this.actHand(s, now, winding));
        continue;
      }
      if (this.gripTarget || now < this.reachUntil || (atk && atk.rush && now < atk.until)) {
        // Khóa cổ: hai bàn tay siết quanh cổ đối thủ; lúc vồ thì hai tay vươn thẳng ra trước
        const o = this.gripTarget;
        const neck = o ? o.pose().neck : null;
        const T = this.torso.position;
        const hand = neck && this.gripClose
          ? { x: neck.x + f * (s === this.gunArm ? 13 : 5), y: neck.y + (s === this.gunArm ? -2 : 13) } // một tay vòng qua cổ, tay kia ghì lại
          : neck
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
        // Rút súng (Quick Draw) thì tay đi theo động tác; đang ngắm/bắn thì duỗi thẳng; đang cúi chào thì để súng ngang hông
        if (this.drawAt) this.driveArmTo(up, low, this.gunHand(now));
        else {
          const d = this.gunDir(now);
          const a = now < this.bowUntil ? -f * 0.45 : Fighter.pointAngle(d.x, d.y);
          this.spring(up, a, 0.35);
          this.spring(low, a, 0.35);
        }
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

  // Đỡ thân ở độ cao đứng (thấp hơn low)
  holdUp(low = 0) {
    const standY = this.groundY() - UPPER_LEG - LOWER_LEG - TORSO_H / 2 - 2 + low;
    const v = this.torso.velocity;
    const push = Phaser.Math.Clamp((standY - this.torso.position.y) * 0.06, -1.5, 1.5);
    if (this.torso.position.y > standY - 4) M.Body.setVelocity(this.torso, { x: v.x, y: v.y * 0.8 + push });
  }

  // Bị đánh văng hay choáng mà còn máu: giữ nguyên dáng người, không điều khiển được.
  // Trên không thì ngả theo hướng bay, gối và khuỷu hơi co; chạm đất thì trượt trên hai chân rồi đứng lại.
  holdShape(grounded) {
    const f = this.face;
    const v = this.torso.velocity;
    const lean = Phaser.Math.Clamp(v.x * 0.03, -0.35, 0.35) - (grounded ? 0 : f * 0.15);
    this.guardT *= 0.78;
    this.spring(this.torso, lean, 0.2, 0.6);
    this.spring(this.head, lean * 0.6, 0.2, 0.6);
    const bend = grounded ? 0.1 : 0.3;
    for (const s of ['L', 'R']) {
      const o = s === 'L' ? 0.16 : -0.16;
      this.spring(this['uLeg' + s], lean * 0.5 + o - f * bend, 0.2, 0.6);
      this.spring(this['lLeg' + s], lean * 0.5 + o * 0.4 + f * bend, 0.2, 0.6);
      this.spring(this['uArm' + s], lean - f * 0.35 + o, 0.2, 0.6);
      this.spring(this['lArm' + s], lean - f * 0.9 + o, 0.2, 0.6);
    }
    if (grounded && v.y > -2) {
      this.holdUp();
      for (const p of this.parts) M.Body.setVelocity(p, { x: p.velocity.x * SLIDE, y: p.velocity.y });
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

  // Nhớ nút vừa bấm một lúc ngắn, để bấm hơi sớm (đang thu tay, đang khựng) vẫn ra đòn
  bufferInput(input, now) {
    if (!input) return;
    if (input.basic) this.basicBuf = now + BUFFER_MS;
    if (input.jump) this.jumpBuf = now + BUFFER_MS;
  }

  // Chiêu thường (chạm nhanh nút): mỗi nhân vật một chiêu riêng, có hồi chiêu ngắn (char.basic)
  useBasic(opponent, now) {
    const b = this.char.basic;
    this.basicReadyAt = now + b.cooldown;
    if (b.kind === 'rush') this.rushLock(opponent, now, b);
    else if (b.kind === 'shot') this.quickDraw(opponent, now, b);
    else this.punch(opponent, now, { ...b, cooldown: b.lag });
  }

  // Cell Lock (Westwood): lao tới, chạm người thì khóa cổ ghì lại một lúc rồi quật ra. Đỡ được, né được (khác Meteor Grip).
  rushLock(opponent, now, b) {
    const aim = this.aimInput || this.aimAt(opponent);
    if (Math.abs(aim.x) > 0.2) this.face = Math.sign(aim.x);
    const start = now + b.windup; // nhún người kéo hai tay ra sau rồi mới lao
    this.cooldownUntil = start + b.active + b.lag;
    this.busyUntil = start + b.active; // giữ nút chiêu đặc biệt lúc đang lao thì chiêu chờ, khóa được là tung luôn
    this.attack = {
      rush: true, basic: true, light: true, no: ++this.punchNo, start, until: start + b.active, end: start + b.active, rise: aim.y < -0.45 ? aim.y * 12 : 0,
      vec: { x: aim.x, y: aim.y }, speed: b.speed, dir: this.face, damage: this.boost(b.damage, now), knock: 3,
      onHit: (o, t) => this.clinch(o, t, b),
      onEnd: (t) => {
        // Lao hụt: khựng một nhịp
        this.rootUntil = Math.max(this.rootUntil, t + b.lag);
        this.busyUntil = Math.max(this.busyUntil, t + b.lag);
      },
    };
  }

  // Một khung lao tới. Chân đang bị ghim (Lock Punch) thì chỉ vươn tay chứ không lao được.
  driveRush(now, grounded, stuck) {
    const a = this.attack;
    if (now < a.start) {
      for (const p of [this.torso, this.head]) M.Body.setVelocity(p, { x: p.velocity.x * 0.8, y: p.velocity.y });
      return;
    }
    if (!a.gone) {
      a.gone = true;
      if (a.rise && grounded && !stuck) for (const p of this.parts) M.Body.setVelocity(p, { x: p.velocity.x, y: a.rise });
      this.scene.puff(this.x - this.face * 20, this.torso.position.y + 100);
    }
    const vx = stuck ? 0 : a.vec.x * a.speed * this.mods.speed;
    for (const p of [this.torso, this.head, this.uLegL, this.uLegR]) M.Body.setVelocity(p, { x: vx, y: p.velocity.y });
  }

  // Khóa được đối thủ: ghì cổ, rồi quật ra xa
  clinch(o, now, b) {
    this.attack = null;
    if (o.hp <= 0 || o.heldBy || o.isFrozen(now)) return;
    this.gripTarget = o;
    this.gripClose = true;
    o.heldBy = this;
    o.heldUntil = now + b.hold + 150;
    o.guarding = false;
    o.attack = null;
    o.rootUntil = 0;
    this.rootUntil = now + b.hold;
    this.busyUntil = now + 120; // đang khóa vẫn tung được chiêu đặc biệt (xem useSpecial)
    this.clinchUntil = now + b.hold;
    this.scene.popText(o, 'LOCKED!', '#8fc8ff');
  }

  // Hết giờ khóa: quật đối thủ ra xa
  clinchThrow(now) {
    const b = this.char.basic;
    const o = this.gripTarget;
    this.releaseGrip();
    this.busyUntil = now + 260;
    this.throwUntil = now + 260;
    this.scene.applyHit(this, o, { damage: this.boost(b.slam, now), knock: b.knock, special: false, dir: this.face }, now);
  }

  // Đang Cell Lock mà tung chiêu đặc biệt. sp.lock: số ms giữ thêm rồi mới quật; 0: buông ra ngay (chiêu đá);
  // không có: chiêu tự lo việc khóa (Meteor Grip)
  specialInClinch(sp, now) {
    const o = this.gripTarget;
    if (sp.lock === 0) return this.releaseGrip();
    this.clinchUntil = sp.lock ? now + sp.lock : 0;
    o.heldUntil = now + (sp.lock || 400) + 150;
    this.rootUntil = now + (sp.lock || 400);
  }

  // Tự trèo mép: đang rơi sát mép vực hoặc mép bục (và đang đi về phía đó, hoặc dưới chân là vực) thì tự đu lên.
  // Trả về true khi đang trèo.
  climb(now, dir, grounded, blocked) {
    if (blocked || (grounded && now >= this.climbUntil)) return false;
    const feet = Math.max(this.foot(this.lLegL).y, this.foot(this.lLegR).y);
    if (now >= this.climbUntil) {
      if (this.drawAt && now < this.drawAt + DRAW_FIRE) return false;
      if (this.torso.velocity.y < 1 || now < this.dropUntil + 250) return false;
      const ledge = this.scene.terrain.ledgeNear(this.x, feet, dir, REACH_CLIFF, REACH_PLAT);
      if (!ledge) return false;
      this.climbUntil = now + CLIMB_MS;
      this.climbTop = ledge.y;
      this.climbDir = ledge.dir;
      this.scene.puff(this.x + ledge.dir * 20, ledge.y);
    }
    const up = feet > this.climbTop - 6;
    if (!up) this.climbUntil = 0;
    for (const p of this.parts) M.Body.setVelocity(p, { x: this.climbDir * (up ? 1.5 : 6), y: up ? -CLIMB_V : -3 });
    return true;
  }

  // Sát thương một đòn khi đang phản công (sau PERFECT) hoặc đang được Mũi tên tăng sức
  boost(damage, now) {
    let m = 1;
    if (now < this.powerUntil) m *= POWER_MUL;
    if (now < this.counterUntil) {
      m *= COUNTER_MUL;
      this.counterUntil = 0;
      this.scene.popText(this, 'COUNTER!', '#ff9aff');
    }
    return Math.round(damage * m);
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
    const start = now + (opts.windup || 0); // lấy đà xong mới đấm ra
    this.cooldownUntil = start + opts.cooldown;
    const aim = this.aimInput;
    // Quay mặt về hướng đánh (joystick, không thì về phía đối thủ)
    const turn = aim && Math.abs(aim.x) > 0.3 ? aim.x : aim ? 0 : opponent.x - this.x;
    if (Math.abs(turn) > 0.01) this.face = Math.sign(turn);
    const side = aim ? aim.x : this.face; // lao người theo hướng đánh
    const base = { aim, dir: aim && Math.abs(aim.x) > 0.3 ? Math.sign(aim.x) : undefined, no: ++this.punchNo, arm, start, until: start + opts.active, damage: this.boost(opts.damage, now), knock: opts.knock, special: !!opts.special, onHit: opts.onHit, light: !!opts.light, launch: opts.launch, basic: !opts.special, windup: opts.windup || 0 };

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
      damage: this.boost(opts.damage, now),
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
    if (this.gripTarget === opponent && opponent.heldBy === this) {
      // Đang kẹp cổ sẵn (Cell Lock): khỏi vồ, giữ luôn tới khi thiên thạch tới
      opponent.heldUntil = now + opts.hold;
      this.rootUntil = now + opts.hold;
      opts.onGrab(now);
      return;
    }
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
    this.gripClose = false;
    this.clinchUntil = 0;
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
    const close = h.gripClose;
    this.face = close ? h.face : -h.face; // kẹp từ sau lưng: quay lưng vào ngực người khóa
    const at = close ? { x: h.x + h.face * 25 + Math.sin(now / 45) * 2, y: h.torso.position.y + 14 } : { x: h.x + h.face * 50, y: h.torso.position.y - 10 };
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
    this.startCooldown(now);
    if (showStand) this.standUntil = now + sp.duration;
    this.busyUntil = now + sp.duration;
    if (this.gripTarget && this.gripClose) this.specialInClinch(sp, now);
    sp.run(this, opponent, now, this.scene);
    this.special = pickSpecial(this.char.specials, sp);
  }

  // Hồi chiêu được bao nhiêu phần (1 = dùng được)
  specialReady(now) {
    return Phaser.Math.Clamp(1 - (this.specialReadyAt - now) / this.cdMs, 0, 1);
  }

  // Bắt đầu hồi chiêu: gần hết máu (MENACING) hoặc đang có sức của Mũi tên thì hồi nhanh hơn
  startCooldown(now) {
    this.cdMs = SPECIAL_COOLDOWN_MS * (this.raging ? RAGE_CD : 1) * (now < this.powerUntil ? 0.5 : 1);
    this.specialReadyAt = now + this.cdMs;
  }

  // Đánh thường trúng thì chiêu hồi sớm hơn (thưởng người chủ động đánh)
  basicReady(now) {
    return Phaser.Math.Clamp(1 - (this.basicReadyAt - now) / this.char.basic.cooldown, 0, 1);
  }

  refund(blocked) {
    this.specialReadyAt -= blocked ? BLOCK_REFUND_MS : HIT_REFUND_MS;
  }

  get raging() {
    return this.hp > 0 && this.hp <= this.maxHp * RAGE_HP;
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
    this.cooldownUntil = now + DRAW_HOLD;
    this.busyUntil = now + DRAW_FIRE;
    this.aimDir = this.aimInput || this.aimAt(opponent);
    if (Math.abs(this.aimDir.x) > 0.3) this.face = Math.sign(this.aimDir.x);
    this.drawAt = now;
    this.gunUntil = now + DRAW_END;
    this.later(now + DRAW_FIRE, (t) => {
      if (!this.drawAt || this.isStunned(t) || this.heldBy || this.isFrozen(t)) return; // bị đánh lúc đang rút thì không bắn được
      if (Math.abs(this.aimDir.x) > 0.3) this.face = Math.sign(this.aimDir.x);
      this.shoot(t, this.boost(opts.damage, t), opts.knock, { light: true, basic: true });
    });
  }

  // Bị đánh lúc đang rút súng: mất phát bắn
  cancelDraw() {
    if (!this.drawAt) return;
    this.drawAt = 0;
    this.gunUntil = 0;
  }

  // Hướng nòng súng lúc này: rút từ hông lên thì xoay dần tới hướng ngắm, vừa bắn thì giật ngược lên, tra lại thì chúi xuống
  gunDir(now) {
    const { x, y } = this.aimDir;
    const down = { x: this.face * 0.25, y: 1 };
    let k = 1;
    if (this.drawAt) {
      const t = now - this.drawAt;
      if (t < DRAW_FIRE) k = Phaser.Math.Clamp((t - DRAW_GRAB) / (DRAW_FIRE - DRAW_GRAB - 40), 0, 1);
      else if (t > DRAW_HOLD) k = 1 - Phaser.Math.Clamp((t - DRAW_HOLD) / (DRAW_END - DRAW_HOLD - 30), 0, 1);
    }
    const r = (now - this.recoilAt) / RECOIL_MS;
    const kick = this.recoilAt && r >= 0 && r < 1 ? -0.65 * this.face * Math.sin(Math.PI * Math.min(1, r * 1.6 + 0.2) * 0.9) : 0;
    const dx = down.x + (x - down.x) * k;
    const dy = down.y + (y - down.y) * k;
    const len = Math.hypot(dx, dy) || 1;
    const c = Math.cos(kick);
    const s = Math.sin(kick);
    return { x: (dx * c - dy * s) / len, y: (dx * s + dy * c) / len };
  }

  // Bàn tay cầm súng lúc Quick Draw: xuống bao súng ở hông, vung lên duỗi thẳng theo hướng ngắm, rồi về hông
  gunHand(now) {
    const t = now - this.drawAt;
    const sh = this.shoulder();
    const T = this.torso.position;
    const hip = { x: T.x + this.face * 7, y: T.y + TORSO_H / 2 + 2 };
    if (t < DRAW_GRAB) return hip;
    const d = this.gunDir(now);
    const k = t < DRAW_FIRE ? Math.min(1, (t - DRAW_GRAB) / (DRAW_FIRE - DRAW_GRAB - 40)) : t < DRAW_HOLD ? 1 : Math.max(0, 1 - (t - DRAW_HOLD) / (DRAW_END - DRAW_HOLD - 30));
    const reach = UPPER_ARM + LOWER_ARM - 4;
    const out = { x: sh.x + d.x * reach, y: sh.y + d.y * reach };
    return { x: hip.x + (out.x - hip.x) * k, y: hip.y + (out.y - hip.y) * k };
  }

  // Bàn tay theo động tác: kéo ra sau lấy đà (Cell Lock), vung quật đối thủ ra, với lên bám mép (trèo)
  actHand(s, now, winding) {
    const f = this.face;
    const T = this.torso.position;
    const o = s === 'L' ? -5 : 5;
    if (winding) return { x: T.x - f * 34, y: T.y - 4 + o };
    if (now < this.throwUntil) {
      const k = 1 - (this.throwUntil - now) / 260;
      const a = -1.1 + 1.9 * Math.min(1, k * 1.7); // từ trên cao quật xuống phía trước
      const sh = this.shoulder();
      return { x: sh.x + f * Math.cos(a) * 60, y: sh.y + Math.sin(a) * 60 + o };
    }
    return { x: this.x + this.climbDir * (34 + o), y: this.climbTop - 2 };
  }

  // Nhảy bật cả người theo hướng dir (Fair Duel: lùi 5 bước)
  hop(dir, vx, vy) {
    if (this.scene.now < this.stuckUntil) return; // chân đang bị ghim xuống đất
    for (const p of this.parts) M.Body.setVelocity(p, { x: dir * vx, y: vy });
  }

  // Bắn một viên đạn rất nhanh theo hướng đang ngắm. opts.keepAim: còn bắn tiếp (vẫn ngắm), opts.special: đạn của chiêu đặc biệt
  shoot(now, damage, knock, opts = {}) {
    if (opts.keepAim && this.opponent && !this.aimInput) this.aimDir = this.aimAt(this.opponent);
    const { x, y } = this.aimDir;
    this.aiming = !!opts.keepAim;
    this.gunUntil = Math.max(this.gunUntil, now + 350);
    this.recoilAt = now;
    this.scene.puff(this.x + x * 88, this.torso.position.y - 24 + y * 88); // khói súng
    this.scene.spawnProjectile({
      kind: 'shot',
      owner: this,
      x: this.x + x * 34, // ra từ phía nòng súng
      y: this.torso.position.y - 24 + y * 34,
      vx: x * 30,
      vy: y * 30,
      r: 5,
      damage,
      knock,
      special: !!opts.special,
      light: !!opts.light,
      basic: !!opts.basic,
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
      if (atk.fist || atk.melee || atk.rush) {
        // Đòn cận chiến bị Perfect: kẻ đánh khựng lại
        attacker.attack = null;
        attacker.busyUntil = Math.max(attacker.busyUntil, now + PERFECT_STAGGER_MS);
        attacker.rootUntil = Math.max(attacker.rootUntil, now + PERFECT_STAGGER_MS);
        attacker.cooldownUntil = Math.max(attacker.cooldownUntil, now + PERFECT_STAGGER_MS);
        attacker.flashUntil = now + 160;
      }
      // Phần thưởng: đánh trả được ngay, đòn kế tiếp mạnh gấp rưỡi
      this.counterUntil = now + COUNTER_MS;
      this.cooldownUntil = now;
      this.basicReadyAt = now;
      return { damage: 0, blocked: true, perfect: true };
    }
    let damage = atk.damage;
    let broke = false;
    if (blocked) {
      damage = Math.ceil(damage * (atk.special ? 0.4 : 0.3));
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
    const low = 1 + KNOCK_LOW_HP * (1 - this.hp / this.maxHp); // càng ít máu càng bay xa
    const k = blocked ? atk.knock * (atk.special ? 0.6 : 0.3) : atk.knock * (atk.light ? 1 : low);
    // chain: loạt nhiều viên (Meteor Shower), không tính vào giới hạn đòn nhẹ
    const light = atk.light && !blocked && this.hp > 0 && (atk.chain || this.lightHits < LIGHT_MAX);
    if (this.isFrozen(now)) {
      // Đang bị Kraft Work ghim: như vật bị ghim, trúng đủ số phát thì văng theo hướng phát cuối
      this.frozenHits += 1;
      this.storedKnock += k;
      if (this.frozenHits >= FROZEN_HITS) this.unfreeze(now, dir);
    } else if (broke) {
      this.guardBreak(dir, now);
    } else if (light) {
      // Đòn nhẹ: khựng lại chứ không ngã, không có iframe nên bị nối đòn
      if (!atk.chain) this.lightHits += 1;
      this.lightUntil = now + LIGHT_MS;
      this.staggerUntil = now + STAGGER_MS;
      this.attack = null;
      this.climbUntil = 0;
      this.cancelDraw();
      const up = this.isGrounded() ? 0 : -3.5;
      for (const p of [this.torso, this.head]) M.Body.setVelocity(p, { x: dir * atk.knock, y: up });
      M.Body.setAngularVelocity(this.torso, dir * 0.05);
      M.Body.setAngularVelocity(this.head, dir * 0.12);
    } else {
      if (atk.launch && !blocked) {
        // Hất bay thẳng lên trời; hết máu thì cả người lộn theo
        const limp = this.hp <= 0;
        for (const p of this.parts) {
          const r = p === this.torso || p === this.head ? 1 : limp ? 0.7 + Math.random() * 0.4 : 0.9;
          M.Body.setVelocity(p, { x: dir * atk.launch.x * r, y: atk.launch.y * r });
          if (p !== this.torso) M.Body.setAngularVelocity(p, limp ? (Math.random() - 0.5) * 0.4 : 0);
        }
        M.Body.setAngularVelocity(this.torso, limp ? dir * 0.12 : 0);
        this.stunUntil = now + 1000;
      } else {
        const kk = blocked ? k : Math.max(k, 9);
        for (const p of [this.torso, this.head]) {
          M.Body.setVelocity(p, { x: dir * kk, y: blocked ? -1 : kk * (lift - 0.65) });
        }
        if (!blocked) this.flail(dir, kk);
        if (!blocked) this.stunUntil = now + (atk.special ? 650 : 450);
      }
      if (!blocked) {
        this.iframeUntil = this.stunUntil + IFRAME_EXTRA_MS;
        this.armSlam(now);
      }
    }
    if (this.hp <= 0) this.stunUntil = Infinity;
    return { damage, blocked: blocked && !broke, broke };
  }

  // Đang bay văng: trong một lúc, đập mạnh vào tường hay mặt đất thì mất thêm máu (GameScene.checkSlam)
  armSlam(now) {
    if (this.heldBy) this.heldBy.releaseGrip(); // trúng đòn hất văng thì tuột khỏi tay người khóa
    this.attack = null;
    this.throwUntil = 0;
    this.cancelDraw();
    this.lightHits = 0;
    this.staggerUntil = 0;
    this.stuckUntil = 0;
    this.climbUntil = 0;
    this.slamFrom = now + 60;
    this.slamUntil = now + 1200;
  }

  // Bị cơ chế của màn đấu làm đau (gai, lửa, dung nham, lưỡi hái...). force: bỏ qua iframe.
  // Trả về false nếu đang iframe (không sao cả).
  hurt(damage, vx, vy, now, o = {}) {
    if (now < this.iframeUntil && !o.force) return false;
    this.dropTapShot();
    if (this.gripTarget) this.releaseGrip();
    if (this.heldBy) this.heldBy.releaseGrip();
    this.hp = Math.max(0, this.hp - damage);
    this.flashUntil = now + 120;
    this.aiming = false;
    this.attack = null;
    this.guarding = false;
    this.rootUntil = 0;
    if (this.isFrozen(now)) {
      this.iframeUntil = now + 500;
    } else {
      this.launch(vx, vy);
      this.flail(Math.sign(vx) || this.face, Math.hypot(vx, vy) * 0.7);
      for (const p of [this.torso, this.head]) M.Body.setVelocity(p, { x: vx, y: vy });
      this.stunUntil = now + (o.stun || 520);
      this.iframeUntil = this.stunUntil + IFRAME_EXTRA_MS + 200;
      this.armSlam(now);
    }
    if (this.hp <= 0) this.stunUntil = Infinity;
    return true;
  }

  // Trúng đòn thì tay chân bị kéo văng theo. Hết máu thì cả người lộn theo hướng bị đánh, tay chân văng loạn
  flail(dir, k) {
    const { torso, head } = this;
    const limp = this.hp <= 0;
    M.Body.setAngularVelocity(torso, limp ? dir * Math.min(0.26, 0.06 + k * 0.011) : 0);
    for (const p of this.parts) {
      if (p === torso || p === head) continue;
      const r = limp ? 0.3 + Math.random() * 0.5 : 0.62;
      M.Body.setVelocity(p, { x: dir * k * r, y: -k * 0.65 * r });
      M.Body.setAngularVelocity(p, limp ? (Math.random() - 0.5) * 0.5 : 0);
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
      this.armSlam(now);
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
    const atk = this.attack;
    if (atk && atk.melee && now < atk.start) {
      // Lấy đà: kéo nắm đấm ra sau vai, tay kia xòe ra trước nhắm đối thủ
      const k = 1 - (atk.start - now) / Math.max(1, atk.windup);
      const other = atk.arm === 'L' ? 'R' : 'L';
      pose.head = { x: x - f * 5 * k, y: y - 24 };
      pose['elbow' + atk.arm] = { x: x - f * 24 * k, y: y + 10 };
      pose['hand' + atk.arm] = { x: x - f * (6 + 14 * k), y: y - 12 };
      pose['elbow' + other] = { x: x + f * 22, y: y + 14 };
      pose['hand' + other] = { x: x + f * 46, y: y + 4 };
    }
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
    const powered = now < this.powerUntil;
    const color = powered ? 0xffd84a : this.char.standLook?.aura ?? this.char.standColor;
    // Stand cận chiến: hễ Stand ra (đánh thường, đỡ đòn, tung chiêu) là có aura
    const standOut = now < this.standUntil || (this.char.standMelee && this.standVisible(now));
    const on = color && (standOut || powered) && !this.isStunned(now) ? 1 : 0;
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
      gunOut: this.gunInHand(this.scene.now), // súng đang cầm thì bao súng trống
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

  // Ringo đang cầm súng trên tay (không phải còn trong bao)
  gunInHand(now) {
    if (!(now < this.gunUntil) || this.isStunned(now)) return false;
    return !(this.drawAt && (now - this.drawAt < DRAW_GRAB || now - this.drawAt > DRAW_END - 30));
  }

  // Vẽ nhân vật có quần áo, tóc
  draw(g, now) {
    const look = now < this.flashUntil ? flashLook(this.look) : this.look;
    const p = this.pose();
    // Bị Kraft Work khóa: phủ xanh đúng phần bị khóa (cả người, hoặc chỉ hai chân). Trúng một phát lúc bị ghim thì viền đổi vàng: phát nữa là văng
    let lock = null;
    if (this.isFrozen(now)) lock = { color: this.frozenColor || 0x4dff7a, rim: this.frozenHits ? 0xffd84a : 0 };
    else if (now < this.stuckUntil) lock = { color: 0x4dff7a, legs: true };
    drawFigure(g, p, look, 1, lock);

    if (this.gunInHand(now)) this.drawGun(g, p, now);
    if (now < this.windUntil && !this.isStunned(now)) this.drawWind(g, p, now);

    // Dấu màu người chơi trên đầu (XANH / ĐỎ)
    const h = p.head;
    g.fillStyle(this.color, 1);
    g.fillTriangle(h.x - 9, h.y - 60, h.x + 9, h.y - 60, h.x, h.y - 48);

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
    const w = { x: el.x + (hd.x - el.x) * 0.64, y: el.y + (hd.y - el.y) * 0.64 }; // đè đúng lên đồng hồ đang đeo
    begin(g, w.x, this.face);
    ITEMS.ringo.wristWatch(px(w, 0, 1.3), now / 400);
  }

  // Súng lục trên tay và vạch ngắm
  drawGun(g, p, now) {
    const hand = p['hand' + this.gunArm];
    const d = now < this.bowUntil ? { x: this.face * 0.5, y: 0.87 } : this.gunDir(now);
    const f = this.face;
    const up = { x: d.y * f, y: -d.x * f }; // nòng súng nằm cao hơn bàn tay một chút
    const tip = { x: hand.x + d.x * 22 + up.x * 3.5, y: hand.y + d.y * 22 + up.y * 3.5 };
    if (this.aiming && now >= this.bowUntil) {
      const locked = now >= this.aimLockAt;
      g.lineStyle(locked ? 4 : 2, 0xff5a3a, locked ? 0.9 : 0.45);
      g.lineBetween(tip.x, tip.y, tip.x + d.x * 1300, tip.y + d.y * 1300);
    }
    if (this.recoilAt && now - this.recoilAt < 60) {
      // Lửa đầu nòng
      g.fillStyle(0xffd84a, 0.9);
      g.fillTriangle(tip.x - d.y * 9, tip.y + d.x * 9, tip.x + d.y * 9, tip.y - d.x * 9, tip.x + d.x * 34, tip.y + d.y * 34);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(tip.x + d.x * 4, tip.y + d.y * 4, 6);
    }
    begin(g, hand.x, f);
    ITEMS.ringo.colt(px(hand, Math.atan2(-d.y, d.x * f)));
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
