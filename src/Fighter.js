import { isMate, others } from './sides.js';
import Phaser from 'phaser';
import { drawFigure, drawStandFigure } from './render.js';
import { drawSteel } from './steel.js';
import { begin } from './figures/core.js';
import { px } from './figures/props.js';
import { ITEMS } from './figures/stick/index.js';
import { drawFur, drawWolf } from './figures/stick/beasts.js';
import { tinted } from './draw.js';
import { TUNE as R } from './rules.js';
import { carryPoint, inFrame } from './gravity.js';
import { FLIGHT_STATE, FLIGHT_TIMERS, blowAway, glide, hitScreenEdge, isFlying, newFlight, poseFlight, stepFlight } from './flight.js';
import { GAIT_STATE, GAIT_TIMERS, gaitArm, gaitBody, gaitLegs, newGait, stepGait } from './gait.js';
import { actingHand, bodyStance, drawSwing, gripSpot, guardToss, newGuard, standLift, struggle, throwBlow, tossOut, westwoodTick, WESTWOOD_STATE, WESTWOOD_TIMERS } from './moves/westwood.js';
import { delaySale, drawPinned, drawPunchTrail, drawSnap, freeLimb, interruptSale, loadSale, newKW, poseSale, punchReach, punchSpot, releasePins, saleBehind, saleGuarding, saleHand, saleOut, saleStance, saleTick, saveSale, tapBase, touchPlan } from './moves/sale.js';
import { POSE_STATE, POSE_TIMERS, idleArm, idleInFront, idleStance, idleStandPose, newIdle, stepIdle } from './idlepose.js';
import { HOLD_STATE, holdTick, holdWait, newHold } from './holdkey.js';
import { holdOff, meetPlan } from './clash.js';
import { drawFlurryBack, drawFlurryFront, flurryBase, flurryFist, flurryHand, flurryOut, flurryStance, flurryWalk, inFlurry, poseFlurry, steerFlurry } from './flurry.js';
import { JOTARO_TIMERS, drawJotaroBack, drawJotaroFront, fingerTip, inhaling, jotaroBase, jotaroHand, jotaroOut, jotaroStance, judging, newJotaro, poseJotaro, steerInhale } from './moves/jotaro.js';
import { bareThrow, breakDonut, dioHand, dioStance, donutBase, donutSide, donuting, drawKnivesInHand, poseDio, steerKnives, throwing } from './moves/dio.js';
import { bodyShape, flames, halo, skyRays } from './aura.js';
import { calmGiorno, driveSoul, giornoHand, giornoLeap, giornoOut, giornoStance, giornoTick, holdFirst, loadGiorno, newGiorno, poseGiorno, saveGiorno, soulOut } from './moves/giorno.js';
import { clearJosuke, drawPound, jailHurt, jailed, josukeHand, josukeStance, josukeTick, loadJosuke, newJosuke, poseJosuke, ride, riding, saveJosuke } from './moves/josuke.js';
import { erasing, okuBase, okuFirm, okuFist, okuHand, okuOut, okuStance, okuWalk, drawScrape, poseOku, steerOku } from './moves/okuyasu.js';
import { bareFist, discInput, loadPuc, newPuc, onlyHold, savePuc, sinkOver, sinkUnder, slump, standless, swapPuc, wounds } from './discs.js';
import { TUNE as PUCCI, basicHit, digDash, digTo, drawHeld, drawInverted, drawPucciHand, outOf, sideOn, piercing, posePucci, pucciArm, pucciAura, pucciBase, pucciFist, pucciGlow, pucciInput, pucciOut, pucciStance, pucciSwitch, steerPucci } from './moves/pucci.js';
import { FOOT_STATE, FOOT_TIMERS, below, dropOff, footTop, newFooting, stepFooting } from './footing.js';
import { LIMB_STATE, LIMB_TIMERS, armLeft, armPower, canBasic, canSpecial, crawling, legSpeed, lieDown, limbHand, limbStance, lostPose, newLimbs, prone, proneGrounded } from './limbs.js';
import { RINGO_STATE, RINGO_TIMERS, answerHit, canShoot, cockTilt, drawTimes, dropGun, dryFire, gunWalk, loaded, newGun, quickDraw, reloadDir, ringoPose, ringoTick, standsFirm } from './moves/ringo.js';

const M = Phaser.Physics.Matter.Matter;
const Wrap = Phaser.Math.Angle.Wrap;

// Kích thước các phần cơ thể người que
const TORSO_H = 60;
const HEAD_R = 16;
const LIMB_R = 8; // nửa bề ngang thân, đùi, cẳng chân khi xét vật bay trúng người
const HIT_PAD = 4; // nới thêm cho vật bay dễ trúng hơn một chút
const UPPER_ARM = 34;
const LOWER_ARM = 32;
const UPPER_LEG = 38;
const LOWER_LEG = 36;

const LIMBS = ['uArmL', 'lArmL', 'uArmR', 'lArmR', 'uLegL', 'lLegL', 'uLegR', 'lLegR'];

// Trạng thái được lưu lại để Mandom tua ngược thời gian
const STATE = ['lay', 'stands', 'char', 'hp', 'face', '_face', 'slot', 'nextArm', 'storedKnock', 'frozenColor', 'aimDir', 'gripTarget', 'heldBy', 'frozenHits', 'look', 'lightHits', 'runDir', 'climbTop', 'climbDir', 'duckK', 'acting', ...GAIT_STATE, ...FLIGHT_STATE, ...RINGO_STATE, ...WESTWOOD_STATE, ...HOLD_STATE, ...LIMB_STATE, ...FOOT_STATE, ...POSE_STATE];
const TIMERS = ['busyUntil', 'standUntil', 'cooldownUntil', 'stunUntil', 'flashUntil', 'frozenUntil', 'rootUntil', 'windUntil', 'gunUntil', 'heldUntil', 'iframeUntil', 'staggerUntil', 'hushUntil', 'dazeUntil', 'lightUntil', 'jumpAt', 'basicReadyAt', 'stuckUntil', 'runSince', 'climbUntil', 'clinchUntil', 'drawAt', 'recoilAt', 'throwUntil', 'looseUntil', 'slamFrom', 'slamUntil', ...GAIT_TIMERS, ...FLIGHT_TIMERS, ...RINGO_TIMERS, ...WESTWOOD_TIMERS, ...JOTARO_TIMERS, ...LIMB_TIMERS, ...FOOT_TIMERS, ...POSE_TIMERS];

// Luật chung (máu, chạy nhảy, trúng đòn...) nằm ở src/rules.js (R). Dưới đây chỉ là số để vẽ và đặt chỗ.
const RECOIL_MS = 150; // súng giật lên sau mỗi phát
const SLIDE = 0.93; // bị đánh văng mà chân chạm đất thì trượt chậm dần (mỗi khung)
const CARRY = 0.9; // đang đứng: hai chân đỡ bấy nhiêu phần trọng lực của thân
const STAND_GAP = 44; // Stand cận chiến đứng cách người dùng bao xa lúc ra đánh
const STAND_DIP = 44; // đứng trên đầu đối thủ mà đấm xuống: Stand hạ thấp bấy nhiêu cho nắm đấm tới người họ
const FROZEN_HITS = 2; // người bị Kraft Work ghim: trúng đủ bấy nhiêu phát thì văng theo hướng phát cuối
const STAND_ARM = 52; // tay Stand duỗi thẳng dài bấy nhiêu; đấm xa hơn thì cả thân Stand lao tới

// Độ duỗi của một cú đấm theo thời gian t (0..1): đấm ra nhanh, giữ một chút, thu về
// snap: phần thời gian để duỗi hết tay (nhỏ hơn thì bung nhanh hơn)
function punchExt(t, snap = 0.35) {
  if (t < 0 || t > 1) return 0;
  if (t < snap) return Math.sin((t / snap) * Math.PI * 0.5);
  if (t < 0.7) return 1;
  return 1 - (t - 0.7) / 0.3;
}

// Tay Stand không bao giờ dài quá cỡ: đích ở xa thì cả người nhoài theo, vẫn không tới thì bàn tay dừng ở hết tầm
const ARM_MAX = STAND_ARM + 5;
const LEAN_MAX = 40;
function fitArms(pose, f) {
  const at = () => ({ x: pose.neck.x + f * 4, y: pose.neck.y + 8 });
  let sh = at();
  const over = (s) => Math.hypot(pose['hand' + s].x - sh.x, pose['hand' + s].y - sh.y) - ARM_MAX;
  const far = pose['hand' + (over('L') > over('R') ? 'L' : 'R')];
  const need = Math.max(over('L'), over('R'));
  if (need > 0) {
    const d = need + ARM_MAX;
    const k = Math.min(need, LEAN_MAX) / d;
    const [dx, dy] = [(far.x - sh.x) * k, (far.y - sh.y) * k];
    for (const [part, w] of [['neck', 1], ['head', 1], ['hip', 0.45]]) pose[part] = { x: pose[part].x + dx * w, y: pose[part].y + dy * w };
    sh = at();
  }
  for (const s of ['L', 'R']) {
    const h = pose['hand' + s];
    const e = pose['elbow' + s];
    const d = Math.hypot(h.x - sh.x, h.y - sh.y);
    if (d > ARM_MAX) pose['hand' + s] = { x: sh.x + ((h.x - sh.x) * ARM_MAX) / d, y: sh.y + ((h.y - sh.y) * ARM_MAX) / d };
    if (need > 0 || Math.hypot(e.x - sh.x, e.y - sh.y) > ARM_MAX / 2 + 8 || Math.hypot(e.x - h.x, e.y - h.y) > ARM_MAX / 2 + 8) {
      pose['elbow' + s] = elbowAt(sh, pose['hand' + s], ARM_MAX / 2, ARM_MAX / 2, f);
    }
  }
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

// Cú đấm đơn của Stand cận chiến (đấm thường, Sensory Overload), không phải các chiêu có đường tay riêng
const plainPunch = (a) => !!a?.melee && !(a.flurry || a.finger || a.inhale || a.judge || a.knives || a.donut || a.jo || a.gio || a.oku || a.puc);

// Một người que ragdoll: các khúc nối với nhau bằng khớp.
// "Lò xo" nhẹ kéo các khúc về tư thế đứng. Bị đánh văng thì vẫn giữ dáng (holdShape), chỉ không điều khiển được; hết máu mới tắt lò xo (ngã oặt hẳn).
export default class Fighter {
  constructor(scene, x, floorY, color, group, face, char) {
    this.scene = scene;
    this.lay = 0; // lấy mặt nào làm đất: 0 mặt đất, 1 và 3 đứng ngang, 2 đứng ngược đầu (src/gravity.js)
    this.stands = false; // có đang đứng không, cho mã chạy ở khung toạ độ khác hỏi
    this.char = char;
    this.frozenUntil = 0;
    this.storedKnock = 0;
    this.frozenHits = 0; // số phát đã trúng lúc bị ghim
    this.kw = char.pinShots ? newKW() : null; // trạng thái riêng của Sale (moves/sale.js)
    this.pins = []; // bộ phận đang bị bẫy của Sale ghim tại chỗ
    this.standAlpha = 0;
    this.opponent = null; // đối thủ đang nhằm tới (src/sides.js)
    this.seat = -1 - group; // người thứ mấy trong trận
    this.side = this.seat; // phe, GameScene đặt lại; mặc định mỗi người một phe
    this.foe = null; // người phe kia đang để ý, luôn là đối thủ
    this.prey = null; // người mà đòn đang ra nhằm vào, có thể là đồng đội
    this.softSlam = false; // đang văng vì đòn của đồng đội: đập tường không mất máu
    this.downAt = 0; // gục từ lúc nào mà phe vẫn còn người
    this.color = color;
    this.face = face; // 1 = quay sang phải, -1 = quay sang trái
    this.look = char.look; // Chariot Requiem tráo xác thì đổi dáng vẽ, Stand giữ nguyên
    this.steel = 0; // đã hoá thép bao nhiêu (0..1), chỉ để vẽ; map Super Fly đặt lại mỗi khung
    this.wolf = null; // đang hoá sói (map Bohemian Rhapsody): dáng để vẽ, map đặt lại mỗi khung; điều khiển thì đọc mods.wolf
    this.mods = { speed: 1, shield: false }; // ảnh hưởng của màn đấu, StageRunner đặt lại mỗi khung
    this.staggerUntil = 0; // trúng đòn nhẹ: khựng, chưa làm gì được
    this.hushUntil = 0; // đang bị Inhale của Jotaro hút: đi, nhảy, đổi chiêu được, không ra đòn được
    this.dazeUntil = 0; // Ringo vừa tua xong: không làm được gì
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
    this.specialBuf = 0;
    this.jumpBuf = 0;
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
    this.auraAlpha = 0; // aura quanh người lúc gọi Stand
    this.iframeUntil = 0; // chỉ dùng trong cảnh Chariot Requiem (ngủ gục, tráo xác, xoá thời gian): miễn mọi đòn tới lúc này. Bị đánh văng KHÔNG có iframe
    this.pending = [];
    this.slot = 0; // đang chọn chiêu thứ mấy (nút đổi chiêu: 1 → 2 → 3 → ... → 1)
    this.readyAts = char.specials.map(() => 0); // từng chiêu: lúc dùng được lại
    this.cdMs = char.specials.map(() => R.special.cooldown); // từng chiêu: lần hồi hiện tại dài bao lâu
    this.cooldownUntil = 0;
    this.standGap = STAND_GAP;
    this.standFlashUntil = 0;
    this.stunUntil = 0;
    this.flashUntil = 0;
    this.nextArm = 'R';
    this.rootUntil = 0; // đứng yên tại chỗ tới lúc này
    this.aimDir = { x: face, y: 0 };
    this.windUntil = 0; // đang vặn đồng hồ (Mandom)
    this.aimInput = null; // hướng người chơi đang đẩy joystick (null: đánh thẳng theo hướng mặt; máy tự đưa hướng ở ComAI)
    newGun(this); // súng của Ringo (moves/ringo.js)
    newGuard(this); // gọi thiên thạch, túm và khoá của Westwood (moves/westwood.js)
    this.recoilAt = 0; // vừa bắn: súng giật
    this.throwUntil = 0; // đang quật, quăng đối thủ ra (Deadlock, Guard Toss)
    this.gunUntil = 0; // còn cầm súng trên tay
    this.punchNo = 0; // số thứ tự cú đấm, để mỗi cú chỉ tính một lần trên mỗi viên đạn
    this.looseUntil = 0; // vừa được thả ra: tới lúc này vẫn chưa va vào người giữ
    this.gripTarget = null; // người đang bị mình kẹp cổ từ sau lưng, ghì sát ngực (Deadlock), hay vừa bị túm (Guard Toss)
    this.clinchUntil = 0; // tới lúc này thì quật, quăng đối thủ ra
    this.heldBy = null; // người đang khóa cổ mình
    this.heldUntil = 0;
    this.duckK = 0; // đang cúi bao nhiêu (0 đứng, 1 ngồi xổm)
    this.acting = false; // đang làm chiêu kéo dài, bị cắt thì hết bận ngay (src/flurry.js stepActing)
    this.halted = null; // đang bị dừng thời gian: vận tốc từng khúc lúc bị dừng (src/timestop.js)
    this.stash = []; // các đòn đã trúng lúc bị dừng thời gian, chờ nổ
    newJotaro(this); // lấy đà dừng thời gian (moves/jotaro.js)
    newJosuke(this); // tường, vết máu, xe máy (moves/josuke.js)
    newGiorno(this); // ếch, rễ, linh hồn của đối thủ (moves/giorno.js)
    newPuc(this); // đĩa, acid, lộn ngược... do Whitesnake, C-MOON gây ra (discs.js)
    newHold(this); // ô có hai chiêu: bấm hay giữ nút (holdkey.js)
    newGait(this); // bước chân (src/gait.js)
    newFlight(this); // bị đánh bay, dính tường (src/flight.js)
    newFooting(this); // đứng trên đầu người khác, ở mép (src/footing.js)
    newLimbs(this); // mất tay chân, nằm dưới đất (src/limbs.js)
    newIdle(this); // đứng yên một lúc thì tạo dáng (src/idlepose.js)
    this.parts = [];

    // Mỗi người một nhóm va chạm riêng, để đá Rubble Lock của Sale chặn được đối thủ mà không chặn Sale
    this.category = 1 << -group;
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
    return now < this.stunUntil || !!this.mods.sleep; // đang ngủ gục (Chariot Requiem) thì cũng không làm gì được
  }

  // Bàn chân (đầu dưới cẳng chân)
  foot(leg) {
    const h = LOWER_LEG / 2;
    return { x: leg.position.x - Math.sin(leg.angle) * h, y: leg.position.y + Math.cos(leg.angle) * h };
  }

  // Mặt đất ngay dưới thân (đất hoặc bục)
  get floorY() {
    const p = this.torso.position;
    if ((this.scene.lay || 0) !== this.lay) return p.y + 105; // nhìn từ khung khác: không có mặt đất nào dưới chân họ
    // Con sói cúi thấp: cộng lại phần hạ người, không thì đi ngang thùng rác, xe... cũng tưởng đang đứng trên đó
    return this.scene.terrain.topUnder(this, p.x, p.y + (this.wolf?.form === 'wolf' ? 32 : 0));
  }

  // Mặt đất dưới bàn chân: đất hoặc bục một chiều
  groundAt(foot, vy = 0) {
    return footTop(this, foot, this.scene.terrain.topUnder(this, foot.x, foot.y, vy));
  }

  isGrounded() {
    if ((this.scene.lay || 0) !== this.lay) return this.stands;
    for (const leg of [this.lLegL, this.lLegR]) {
      const foot = this.foot(leg);
      if (foot.y > this.groundAt(foot, leg.velocity.y) - 8) return true;
    }
    return prone(this, this.scene.now) && proneGrounded(this); // đang bò, đang nằm: chân duỗi ra sau, xét theo thân
  }

  // Dời cả người (bục di chuyển, lá cuốn, tráo xác): giữ nguyên vận tốc
  shift(dx, dy, force = false) {
    if (this.frozenUntil && !force) return;
    if (force) releasePins(this);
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
        const top = this.groundAt(foot, vy);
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

  // Đang bị bẫy của Sale ghim một bộ phận thì không quay người được
  get face() {
    return this._face;
  }
  set face(v) {
    const out = !this.mods?.face && !this.heldBy && outOf(this);
    if (out && !out.home) out.face = v; // đang lái Stand từ xa: chỉ Stand quay, người dùng giữ nguyên hướng
    else if (!this.pins.length) this._face = v;
  }

  // input: { move: -1/0/1, jump, drop, basic, special, cycle } (jump/basic/special chỉ đúng lúc vừa kích hoạt)
  update(input, opponent, now) {
    this.opponent = opponent;
    stepIdle(this, input, now); // đứng yên đủ lâu thì tạo dáng
    if (this.mods.wolf && input) input = { ...input, basic: false, special: false, aim: null }; // sói chỉ di chuyển, cú cắn do stages/fables.js lo
    this.switchInput(input);
    input = pucciInput(this, input, now); // Pucci: lộn ngược thân (cả lúc đang bị đánh), lái Stand từ xa, đang đọc 14 từ
    input = discInput(this, input, now); // đang lơ lửng, bị đất kẹp; máy đi nhặt đĩa
    if (now < this.dazeUntil && input) input = { ...input, move: 0, jump: false, drop: false, duck: false, basic: false, special: !!this.special?.anytime && input.special, aim: null }; // Release của Sale vẫn bấm được (saleTick)
    if (soulOut(this)) input = driveSoul(this, input); // hồn bị Giorno đấm tách ra: xác đứng im, chỉ lái được hồn
    if (jailed(this)) return void this.jailedIdle(); // bị nhốt trong tường của Josuke: chỉ đổi chiêu được
    // Đang khựng, bị đẩy lùi: không đi, nhảy, tụt bục được (ra đòn đã bị chặn bằng busy bên dưới)
    const reeling = now < this.staggerUntil;
    if (reeling && input) input = { ...input, move: 0, jump: false, drop: false };
    this.aimInput = (input && input.aim) || null;
    input = holdOff(this, input, now); // hai loạt đấm đang chạm nhau: không tiến sát được
    steerFlurry(this, now); // đang đấm liên hoàn: xoay theo joystick
    steerInhale(this, now); // đang hít: cũng vậy
    steerKnives(this, now); // giữa hai lượt ném dao: cũng vậy
    steerPucci(this, now); // Whitesnake đang ngắm súng, sắp đâm: cũng vậy
    steerOku(this, now); // The Hand đang giơ tay sắp quẹt: cũng vậy
    this.passThrough(now);
    input = ringoTick(this, input, now); // súng của Ringo: bắn, chờ, nạp đạn
    input = westwoodTick(this, input, now); // Westwood đang chọn hướng gọi thiên thạch
    input = saleTick(this, input, now); // Release của Sale: ra được cả lúc đang bị đánh; bấm lần hai của Tap Shot, Loose Stones
    if (now < this.hushUntil && input && riding(this)) input = { ...input, basic: false, special: false }; // đang bị Inhale hút: trên xe cũng không ra đòn được
    input = josukeTick(this, input, now); // Josuke đang lái xe, hay xe đang vỡ
    input = giornoTick(this, input, now); // ô 4 của Giorno: bấm hay giữ nút
    input = holdTick(this, input, now); // ô có hai chiêu: bấm hay giữ nút (src/holdkey.js)
    // Hướng mặt: đang đánh thì giữ hướng đánh; đang ngắm súng thì theo hướng ngắm; đang đi thì quay theo hướng đi;
    // còn lại (đứng yên, nhảy, bị đánh văng, tung chiêu) giữ nguyên hướng cũ, không tự quay về đối thủ
    const hitting = (this.attack && now < this.attack.until) || (this.drawAt && now < this.drawAt + drawTimes(this).hold);
    if (this.mods.face) this.face = this.mods.face; // map giữ hướng mặt (Bohemian Rhapsody)
    else if (!hitting && !this.isFrozen(now)) {
      const free = input && !this.isStunned(now) && now >= this.rootUntil && now >= this.busyUntil;
      const mv = free ? Math.sign(input.move || 0) : 0;
      // Không tự quay về đối thủ (người dùng chốt 2026-12-22): đi hướng nào thì quay mặt hướng đó, dừng lại vẫn giữ
      if (mv) this.face = mv;
    }

    if (this.attack && this.attack.rush && now >= this.attack.until) {
      const { onEnd } = this.attack;
      this.attack = null;
      onEnd(now);
    }
    this.runPending(now);
    this.bufferInput(input, now);
    if (this.lightHits && now >= this.lightUntil) this.lightHits = 0;

    if (this.heldBy) {
      struggle(this, input, now); // lắc joystick thì thoát khoá sớm hơn
      if (now < this.heldUntil && this.heldBy.gripTarget === this) {
        this.hang(now);
        return;
      }
      this.heldBy.releaseGrip();
    }
    if (this.gripTarget) {
      // Đang khóa cổ: đứng tấn tại chỗ, quay mặt về người bị khóa
      if (!this.gripToss) this.face = Math.sign(this.gripTarget.x - this.x) || this.face; // sắp quăng: đối thủ bị vòng ra sau lưng, vẫn nhìn hướng quăng
      if (this.clinchUntil && now >= this.clinchUntil) this.clinchThrow(now);
    }

    this.standGap += (STAND_GAP - this.standGap) * 0.35;

    // Bị ghim cứng: không làm gì được cho tới khi hết ghim
    if (this.frozenUntil) {
      if (this.isFrozen(now)) return;
      this.unfreeze(now);
    }

    if (riding(this)) {
      this.ride = null;
      return void ride(this, input, now); // đang lái xe máy: đi đứng, dáng ngồi ở moves/josuke.js
    }
    hitScreenEdge(this, now);
    if (this.flyFrom) stepFlight(this, now);
    if (this.flyArc && !this.flyFrom) glide(this, input?.move);
    const stunned = this.isStunned(now);
    const limp = (this.hp <= 0 && !this.flyKo) || this.mods.sleep === 'limp'; // hết máu, hay đang ngủ gục
    stepFooting(this, input, now, limp);
    if (isFlying(this)) this.ride = null;
    else this.standOnTerrain(now, stunned && limp);
    const grounded = this.isGrounded();
    const f = this.face;
    const busy = now < this.busyUntil || now < this.staggerUntil;
    // Giữ joystick xuống khi đứng trên đất: cúi. Chỉ hạ người xuống (vùng trúng đòn hạ theo): đòn ngang tầm ngực bay qua, không phải miễn đòn
    const striking = this.attack && now < Math.max(this.attack.until || 0, this.attack.end || 0); // đấm xong thì attack vẫn còn đó, phải xét giờ
    const duck = !!input && input.duck && grounded && !crawling(this) && !stunned && !busy && !striking && !this.gripTarget && !this.callAt && !this.gunMode && !this.mods.wolf && now >= this.rootUntil;
    this.duckK += ((duck ? 1 : 0) - this.duckK) * 0.3;
    if (this.duckK < 0.02) this.duckK = 0;

    // Di chuyển
    if (!stunned && input) {
      const stuck = now < this.stuckUntil;
      const held = stuck || this.pins.length > 0; // có bộ phận bị ghim: rướn được chứ không nhảy, không trèo
      const dir = stuck || now < this.rootUntil ? 0 : input.move;
      const v = this.torso.velocity;
      if (dir !== this.runDir) {
        this.runDir = dir;
        this.runSince = now;
      }
      const fast = dir && !busy && !duck && legSpeed(this) === 1 && now - this.runSince >= R.move.sprintAfter;
      const want = dir * (fast ? R.move.sprint * (grounded ? R.move.sprintGround : 1) : R.move.run) * this.mods.speed * (duck ? R.move.duckWalk : 1) * gunWalk(this, now) * flurryWalk(this, now) * okuWalk(this, now) * legSpeed(this);
      const rush = this.attack && this.attack.rush && now < this.attack.until;
      const blend = grounded ? 0.25 : 0.11;
      if (rush) this.driveRush(now, grounded, stuck);
      else if (reeling) {
        // trôi theo đà bị đánh, chậm dần, không tự hãm lại được
        if (grounded) for (const p of [this.torso, this.head]) M.Body.setVelocity(p, { x: v.x * R.hit.slide, y: p.velocity.y });
      }
      else if (this.climb(now, dir, grounded, busy || held)) {
        // đang trèo mép
      } else if (dir !== 0 || grounded) {
        const nx = v.x + (want - v.x) * blend;
        M.Body.setVelocity(this.torso, { x: nx, y: v.y });
        M.Body.setVelocity(this.head, { x: nx, y: this.head.velocity.y });
      }
      const rooted = now < this.rootUntil || held;
      if (now < this.jumpBuf && grounded && !busy && !rooted && !rush && !crawling(this) && now > this.jumpAt + 150) {
        this.jumpBuf = 0;
        this.jumpAt = now;
        for (const p of this.parts) M.Body.setVelocity(p, { x: p.velocity.x, y: -R.move.jump });
      }
      if (input.drop && this.perch && !busy && !held) dropOff(this, now);
      if (input.drop && grounded && this.ride && !this.ride.solid && !busy && !held) {
        // Gạt nhanh xuống: tụt qua bục
        this.dropPlat = this.ride;
        this.dropUntil = now + 320;
      }
      if (opponent && !busy && now >= this.hushUntil) {
        // Đang khóa cổ thì không đánh thường: thả joystick lúc đó không làm tuột tay
        if (now < this.specialBuf && this.specialOpen(now)) {
          this.specialBuf = 0;
          this.useSpecial(opponent, now);
        } else if (now < this.basicBuf && !this.gripTarget && now >= this.cooldownUntil && now >= this.basicReadyAt && canBasic(this)) {
          this.basicBuf = 0;
          this.useBasic(opponent, now);
        }
      }
    }

    if (stunned) {
      this.gaitK = this.gaitRun = this.gaitStop = 0;
      if (this.mods.sleep === 'wake' && this.hp > 0) this.getUp(this.mods.wake);
      else if (!limp && this.puc.slump && now < this.downUntil) slump(this); // vừa bị Whitesnake rút tay khỏi người: trượt xuống từ từ
      else if (!limp && now < this.downUntil) lieDown(this); // Stomp Rush của Okuyasu: nằm chịu giẫm
      else if (!limp && this.flyFrom) poseFlight(this, now, grounded);
      else if (!limp) this.holdShape(grounded);
      return; // hết máu: ngã oặt hoàn toàn
    }

    // Độ "gồng" của cơ: đang trên không thì tay chân thả lỏng
    const tone = grounded || this.propped ? 1 : 0.4;

    // Giữ thân đứng bằng lò xo lỏng: ngả theo đà chạy, đứng yên cũng lắc lư nhẹ
    const tilt = Phaser.Math.Clamp(this.torso.velocity.x * 0.035, -0.3, 0.3) + Math.sin(now / 340) * 0.05;
    this.spring(this.torso, f * (this.char.lean || 0) + tilt, 0.07 * tone, 0.88);
    this.spring(this.head, tilt * 0.5, 0.03 * tone, 0.92);
    const winding = this.attack && this.attack.rush && now < this.attack.start;
    if (winding) this.spring(this.torso, -f * 0.28, 0.3, 0.6); // Guard Toss, Deadlock: ngả ra sau lấy đà
    else if (this.attack && this.attack.rush) this.spring(this.torso, f * 0.5, 0.3, 0.6); // chúi người lao tới
    else if (this.gripTarget && !this.gripToss) this.spring(this.torso, f * 0.32, 0.3, 0.6); // cúi người ghì xuống (lúc quăng: bodyStance)
    else if (now < this.throwUntil) this.spring(this.torso, f * 0.55, 0.35, 0.6); // gập người quật ra
    const stance = this.mods.lean === undefined && (giornoLeap(this, now) || (grounded && crawling(this) && limbStance(this, now, !!input?.move)) || bodyStance(this, now) || pucciStance(this, now, !!input?.move, grounded) || (grounded && (saleStance(this, now) || okuStance(this, now) || flurryStance(this, now, !!input?.move) || dioStance(this, now) || jotaroStance(this, now, !!input?.move) || josukeStance(this, now, !!input?.move) || giornoStance(this, now, !!input?.move) || limbStance(this, now, !!input?.move) || idleStance(this, now)))); // thế thân lúc đá, lúc quăng (Boot Kick, Guard Toss), lúc Kinetic Barrage
    const lean = this.mods.lean ?? (stance ? stance.lean : 0); // mods.lean, low, hand { x, y, arm }: map điều khiển người (Bohemian Rhapsody)
    if (lean) this.spring(this.torso, f * lean, stance ? 0.4 : 0.25, stance ? 0.5 : 0.65);
    if (stance?.idle || stance?.head) this.spring(this.head, f * stance.head, 0.25, 0.65);

    // Đỡ thân ở độ cao đứng khi chân chạm đất, để không bị khuỵu
    const low = this.mods.low || this.duckK * R.move.duckLow; // hạ thấp người: map bắt cúi, hay tự cúi
    if (this.duckK && !this.mods.low) {
      this.spring(this.torso, f * R.move.duckLean * this.duckK, 0.35, 0.6);
      this.spring(this.head, f * 0.55 * this.duckK, 0.25, 0.65);
    }
    // Bước chân riêng của từng người (src/gait.js); sói, đang bị ghim chân hay đang trèo thì thôi
    const moving = !!input && input.move !== 0 && grounded && now >= this.rootUntil && now >= this.climbUntil && !this.pins.length && now >= this.stuckUntil && !reeling;
    const gait = this.mods.wolf ? null : stepGait(this, now, { moving, grounded, fast: !duck && now - this.runSince >= R.move.sprintAfter && now >= this.busyUntil });
    if (grounded) this.holdUp(low || (stance ? stance.low : gait ? gait.low * this.gaitK : 0), gait && !low && !stance ? 0.06 + 0.2 * this.gaitK : 0.06);
    if (gait && grounded && !low && !stance && !lean && !this.gripTarget && !(this.attack && this.attack.rush)) gaitBody(this, gait);

    if ((stance && !stance.idle) || low) this.legSide = 1; // các thế này đặt chân R bên phải
    const swing = 0.16 * this.legSide;
    this.spring(this.uLegL, swing, 0.13 * tone, 0.88);
    this.spring(this.uLegR, -swing, 0.13 * tone, 0.88);
    this.spring(this.lLegL, swing * 0.4, 0.09 * tone, 0.9);
    this.spring(this.lLegR, -swing * 0.4, 0.09 * tone, 0.9);
    if (gait && grounded && !stance && !low) gaitLegs(this, gait);
    if (stance && !low) {
      const front = f > 0 ? 'R' : 'L';
      const back = front === 'R' ? 'L' : 'R';
      ['uLeg' + front, 'lLeg' + front, 'uLeg' + back, 'lLeg' + back].forEach((k, i) => this.spring(this[k], f * stance.legs[i], stance.k, 0.55));
    }
    if (low) {
      // Hạ thấp người: gập gối cho vừa. Ngả người thì hông đã thấp sẵn một phần (bow)
      const bow = this.mods.low ? 0 : (TORSO_H / 2) * (1 - Math.cos(R.move.duckLean * this.duckK));
      const q = Math.acos(Phaser.Math.Clamp(1 - (low - bow) / (UPPER_LEG + LOWER_LEG), 0.3, 1));
      for (const s of ['L', 'R']) {
        const o = this.mods.wolf ? (s === 'L' ? 1 : -1) : f; // sói: hai gối choãi hai bên, quay đầu không bị bật chân lên
        const step = this.mods.wolf ? 0 : (s === 'L' ? 1 : -1) * (moving ? Math.sin(this.gaitP * Math.PI * 2) * 0.35 : 0.14); // đi lom khom
        this.spring(this['uLeg' + s], -o * q + step, 0.3, 0.6);
        this.spring(this['lLeg' + s], o * q + step * 0.5, 0.3, 0.6);
      }
    }

    // Tay: đang đấm thì duỗi về phía đối thủ; tự đỡ đòn thì hai tay che trước mặt (có Stand cận chiến đỡ thay thì thôi); đang đi thì theo dáng riêng từng người; đứng yên thì buông thõng
    const atk = this.attack;
    const punching = atk && !atk.melee && !atk.rush && !atk.puc && opponent && now < atk.end;
    for (const s of ['L', 'R']) {
      const up = this['uArm' + s];
      const low = this['lArm' + s];
      if (winding || now < this.throwUntil || (now < this.climbUntil && !this.gripTarget)) {
        this.driveArmTo(up, low, this.actHand(s, now, winding));
        continue;
      }
      if (pucciArm(this, s, now, UPPER_ARM, LOWER_ARM) || idleArm(this, s, now, UPPER_ARM, LOWER_ARM)) continue;
      const act = this.mods.hand?.arm === s ? this.mods.hand : actingHand(this, s, now) || saleHand(this, s, now) || flurryHand(this, s, now) || dioHand(this, s, now) || jotaroHand(this, s, now) || josukeHand(this, s, now) || giornoHand(this, s, now) || okuHand(this, s, now) || limbHand(this, s, now, moving);
      if (act) {
        this.driveArmTo(up, low, act);
        continue;
      }
      if (this.gripTarget || (atk && atk.rush && now < atk.until)) {
        // Khóa cổ: hai tay kẹp quanh cổ đối thủ; lúc lao tới thì hai tay vươn thẳng ra trước
        const o = this.gripTarget;
        const neck = o ? o.pose().neck : null;
        const T = this.torso.position;
        const hand = neck
          ? { x: neck.x + f * (s === this.gunArm ? 13 : 5), y: neck.y + (s === this.gunArm ? -2 : 13) } // một tay vòng qua cổ, tay kia ghì lại
          : { x: T.x + atk.vec.x * 62, y: T.y - 26 + atk.vec.y * 62 + (s === 'L' ? -6 : 6) };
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
        // Rút súng thì tay đi theo động tác
        if (this.drawAt) this.driveArmTo(up, low, this.gunHand(now));
      } else if (this.duckK > 0.3) {
        // Đang cúi: hai tay co gọn trước gối
        this.spring(up, -f * 0.75, 0.2, 0.7);
        this.spring(low, -f * (s === 'L' ? 1.55 : 1.75), 0.2, 0.7);
      } else if (gait && moving) {
        gaitArm(this, gait, s); // đang đi: mỗi nhân vật một dáng tay
      } else {
        // Không làm gì: buông thõng hai tay, hơi chùng khuỷu, đung đưa theo nhịp thở
        const sway = Math.sin(now / 420 + (s === 'L' ? 0 : 1.3)) * 0.06;
        this.spring(up, -f * 0.1 + sway, 0.022 * tone, 0.93);
        this.spring(low, -f * 0.3 + sway, 0.018 * tone, 0.94);
      }
    }
    ringoPose(this, now);
  }

  // Đỡ thân ở độ cao đứng (thấp hơn low)
  // k: đỡ gắt cỡ nào. Đang bước thì một chân đỡ cả người nên phải gắt hơn, không thì khuỵu gối
  holdUp(low = 0, k = 0.06) {
    const standY = this.groundY() - UPPER_LEG - LOWER_LEG - TORSO_H / 2 - 2 + low;
    const v = this.torso.velocity;
    const push = Phaser.Math.Clamp((standY - this.torso.position.y) * k, -1.5, 1.5) - R.move.gravity * CARRY; // chân đỡ sức nặng của người
    if (this.torso.position.y > standY - 4) M.Body.setVelocity(this.torso, { x: v.x, y: v.y * 0.8 + push });
  }

  // Gượng dậy sau khi ngủ gục: co gối, khom người rồi đứng thẳng dần. k: 0 còn nằm, 1 đứng hẳn
  getUp(k) {
    const f = this.face;
    const e = k * k * (3 - 2 * k);
    const ground = this.groundY();
    const tall = 14 + (UPPER_LEG + LOWER_LEG + TORSO_H / 2 - 12) * e;
    const T = this.torso;
    M.Body.setVelocity(T, { x: T.velocity.x * 0.8, y: Phaser.Math.Clamp((ground - tall - T.position.y) * 0.3, -6, 6) });
    const low = 1 - e;
    const pull = 0.05 + 0.12 * k;
    this.spring(T, f * 1.1 * low, pull, 0.65);
    this.spring(this.head, f * 0.9 * low, pull, 0.65);
    for (const s of ['L', 'R']) {
      const o = s === 'L' ? 0.16 : -0.16;
      this.spring(this['uLeg' + s], o - f * 1.5 * low, pull, 0.65);
      this.spring(this['lLeg' + s], o * 0.4 + f * 1.1 * low, pull, 0.65);
      this.spring(this['uArm' + s], o - f * 0.4 * low, pull * 0.6, 0.75);
      this.spring(this['lArm' + s], o - f * 0.6 * low, pull * 0.6, 0.75);
    }
  }

  // Bị đánh văng hay choáng mà còn máu: giữ nguyên dáng người, không điều khiển được.
  // Trên không thì ngả theo hướng bay, gối và khuỷu hơi co; chạm đất thì trượt trên hai chân rồi đứng lại.
  holdShape(grounded) {
    const f = this.face;
    const v = this.torso.velocity;
    const lean = Phaser.Math.Clamp(v.x * 0.03, -0.35, 0.35) - (grounded ? 0 : f * 0.15);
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

  // Nhớ nút vừa bấm một lúc ngắn, để bấm hơi sớm (đang thu tay, đang khựng) vẫn ra đòn
  bufferInput(input, now) {
    if (!input) return;
    if (input.basic) this.basicBuf = now + R.input.buffer;
    if (input.special && !holdFirst(this, input) && !holdWait(this, input)) this.specialBuf = now + R.input.buffer;
    if (input.jump) this.jumpBuf = now + R.input.buffer;
  }

  // Chiêu thường (chạm nhanh nút): mỗi nhân vật một chiêu riêng, có hồi chiêu ngắn (char.basic)
  useBasic(opponent, now) {
    const b = this.char.basic;
    if (this.char.gun && !canShoot(this)) return dryFire(this); // ổ rỗng: không mất hồi chiêu
    if (bareFist(this)) {
      // Bị lấy mất Stand: tự tay đấm
      this.basicReadyAt = now + PUCCI.bare.cooldown;
      return this.punch(opponent, now, { ...PUCCI.bare, cooldown: PUCCI.bare.lag, bare: true });
    }
    this.basicReadyAt = now + b.cooldown;
    if (b.kind === 'toss') guardToss(this, now);
    else if (b.kind === 'shot') quickDraw(this, now);
    else this.punch(opponent, now, { ...b, cooldown: b.lag, onHit: b.onHit || basicHit(this) });
  }

  // Một khung lao tới. Chân đang bị ghim (bẫy Kinetic Punch) thì chỉ vươn tay chứ không lao được.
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

  // Túm được đối thủ (Guard Toss, Deadlock): giữ hold ms rồi quăng, quật ra
  clinch(o, now, hold) {
    this.attack = null;
    this.gripTarget = o;
    o.heldBy = this;
    o.heldUntil = now + hold + 150;
    o.attack = null;
    o.rootUntil = 0;
    o.tugDir = null;
    o.tugUntil = 0;
    o.tugAt = now;
    this.rootUntil = now + hold;
    this.busyUntil = now + 120; // đang khóa vẫn gọi được thiên thạch (xem useSpecial)
    this.clinchUntil = now + hold;
  }

  // Hết giờ giữ: quật, quăng đối thủ ra
  clinchThrow(now) {
    const o = this.gripTarget;
    const blow = throwBlow(this);
    const toss = this.gripToss;
    this.releaseGrip();
    this.busyUntil = now + 260;
    if (!toss) this.throwUntil = now + 260;
    blow.damage = Math.round(blow.damage * armPower(this)); // mất một tay thì quăng, quật yếu hơn
    this.scene.applyHit(this, o, blow, now);
    if (toss) tossOut(this.scene, this, o, toss, now);
  }

  // Tự trèo mép: đang rơi sát mép vực hoặc mép bục (và đang đi về phía đó, hoặc dưới chân là vực) thì tự đu lên.
  // Trả về true khi đang trèo.
  climb(now, dir, grounded, blocked) {
    const crawl = crawling(this); // mất hai chân, không nhảy được: bò tới mép thì tự đu lên
    if (blocked || (grounded && !crawl && now >= this.climbUntil)) return false;
    const feet = Math.max(this.foot(this.lLegL).y, this.foot(this.lLegR).y);
    if (now >= this.climbUntil) {
      if (this.drawAt && now < this.drawAt + drawTimes(this).fire) return false;
      if ((this.torso.velocity.y < 1 && !(crawl && grounded)) || now < this.dropUntil + 250) return false;
      const ledge = this.scene.terrain.ledgeNear(this.x, feet, dir, R.move.reachCliff, R.move.reachPlat);
      if (!ledge) return false;
      if (!crawl && now > this.jumpAt + 1200 && this.scene.terrain.inDug(this.x)) return false; // hố của Erase: đi bộ không ra được, phải nhảy
      this.climbUntil = now + R.move.climbMs;
      this.climbTop = ledge.y;
      this.climbDir = ledge.dir;
      this.scene.puff(this.x + ledge.dir * 20, ledge.y);
    }
    const up = feet > this.climbTop - 6;
    if (!up) this.climbUntil = 0;
    for (const p of this.parts) M.Body.setVelocity(p, { x: this.climbDir * (up ? 1.5 : 6), y: up ? -R.move.climbSpeed : -3 });
    return true;
  }

  // Sát thương một đòn (chỗ để thêm hệ số sau này; COUNTER! đã bỏ cùng đỡ đòn)
  boost(damage) {
    return Math.round(damage);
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

  // Một cú đấm, theo hướng joystick nếu đang đẩy, không thì thẳng về phía đang quay mặt (không tự nhắm). opts: { damage, speed, knock, lunge, active, cooldown, special }
  punch(opponent, now, opts) {
    const kept = this.mods.hand?.arm; // tay đang bị map giữ thì đánh bằng tay kia
    const arm = armLeft(this, freeLimb(this, 'lArm', kept ? (kept === 'R' ? 'L' : 'R') : this.nextArm));
    this.nextArm = arm === 'R' ? 'L' : 'R';
    const start = now + (opts.windup || 0); // lấy đà xong mới đấm ra
    this.cooldownUntil = start + opts.cooldown;
    const aim = this.aimInput || (this.char.standMelee ? { x: this.face, y: 0 } : null);
    // Quay mặt về hướng đánh (joystick; không có thì giữ hướng mặt)
    const turn = aim && Math.abs(aim.x) > 0.3 ? aim.x : aim ? 0 : this.face;
    if (Math.abs(turn) > 0.01) this.face = Math.sign(turn);
    const side = aim ? aim.x : this.face; // lao người theo hướng đánh
    const base = { aim, dir: aim && Math.abs(aim.x) > 0.3 ? Math.sign(aim.x) : this.pins.length ? Math.sign(turn) || undefined : undefined, no: ++this.punchNo, arm, start, until: start + opts.active, damage: this.boost(opts.damage, now), knock: opts.knock, special: !!opts.special, onHit: opts.onHit, light: !!opts.light, basic: !opts.special, kinetic: !!opts.kinetic, ora: !!opts.ora, heavy: opts.heavy || '', reach: opts.reach || 0, windup: opts.windup || 0 };

    if (this.char.standMelee && !opts.bare) {
      // Stand cận chiến ra đấm thay người dùng (vị trí nắm đấm tính trong standFist)
      this.attack = { ...base, fist: null, melee: true };
      const v = this.torso.velocity;
      M.Body.setVelocity(this.torso, { x: v.x + side * opts.lunge * 0.4, y: v.y });
      return;
    }

    // Người tự đấm: khóa hướng đấm lúc ra đòn (joystick, không có thì đấm thẳng ngang), cánh tay đẩy theo drivePunch
    const fist = this['lArm' + arm];
    const dx = aim ? aim.x : this.face;
    const dy = aim ? aim.y : 0;
    const len = Math.hypot(dx, dy) || 1;
    this.attack = { ...base, fist, end: base.until, vec: { x: dx / len, y: dy / len } };
    const v = this.torso.velocity;
    M.Body.setVelocity(this.torso, { x: v.x + side * opts.lunge, y: v.y });
  }

  // Đang bị giữ (và một thoáng sau khi được thả) thì xuyên qua người giữ, không thì hai thân đẩy nhau trôi đi
  passThrough(now) {
    const past = now < this.looseUntil ? others(this) : [this.heldBy, this.perch && below(this)].filter(Boolean);
    const mask = past.length ? ~past.reduce((m, o) => m | o.category, 0) : -1;
    if (this.torso.collisionFilter.mask !== mask) for (const p of this.parts) p.collisionFilter.mask = mask;
  }

  releaseGrip() {
    const o = this.gripTarget;
    this.gripTarget = null;
    this.gripToss = null;
    this.clinchUntil = 0;
    this.rootUntil = 0;
    if (o && o.heldBy === this) {
      o.heldBy = null;
      o.heldUntil = 0;
      o.looseUntil = this.scene.now + 250;
    }
  }

  // Bị khóa cổ: thân bị nhấc lên treo trước mặt người khóa, tay chân buông thõng giãy nhẹ
  hang(now) {
    const h = this.heldBy;
    this.face = h.face; // kẹp từ sau lưng: quay lưng vào ngực người khóa
    const tug = now < this.tugUntil; // đang lắc để thoát: giãy mạnh hơn
    const at = gripSpot(h, now);
    at.x += Math.sin(now / (tug ? 28 : 45)) * (tug ? 6 : 2);
    if (this.isFrozen(now)) return;
    const p = this.torso.position;
    M.Body.setVelocity(this.torso, { x: (at.x - p.x) * at.pull, y: (at.y - p.y) * at.pull });
    this.spring(this.torso, this.face * at.tilt, 0.2, 0.6);
    this.spring(this.head, this.face * 0.25, 0.1, 0.8);
    const kick = Math.sin(now / (tug ? 45 : 70)) * (tug ? 0.95 : 0.5);
    const trail = this.face * (at.tilt + 0.12) * 0.7; // bị nhấc ngang thì chân cũng vung theo
    this.spring(this.uLegL, trail + kick, 0.06, 0.85);
    this.spring(this.uLegR, trail - kick, 0.06, 0.85);
    // hai tay bấu vào tay người khóa
    for (const s of ['L', 'R']) {
      this.spring(this['uArm' + s], Fighter.pointAngle(-this.face * 0.3, -0.9) + (s === 'L' ? 0.2 : -0.2), 0.08, 0.8);
      this.spring(this['lArm' + s], Fighter.pointAngle(-this.face * 0.6, -0.7), 0.08, 0.8);
    }
  }

  // Chiêu đang chọn (nút đổi chiêu đổi slot). Gán một chiêu trong bộ chiêu thì chọn đúng chiêu đó.
  get special() {
    return this.char.specials[this.slot] || null;
  }

  set special(sp) {
    const i = this.char.specials.indexOf(sp);
    if (i >= 0) this.slot = i;
  }

  // Lúc chiêu đang chọn dùng được lại
  get specialReadyAt() {
    return this.readyAts[this.slot] || 0;
  }

  // Chiêu thứ i dùng được lúc này không. sp.gate (nếu có): true là dùng được ngay, false là không, undefined là theo hồi chiêu
  specialOpen(now, i = this.slot) {
    if (!canSpecial(this, i)) return false; // mất tay chân rồi thì có chiêu không ra được (src/limbs.js)
    return this.char.specials[i]?.gate?.(this) ?? now >= (this.readyAts[i] || 0);
  }

  set specialReadyAt(t) {
    if (this.slot < this.readyAts.length) this.readyAts[this.slot] = t;
  }

  // Lúc chiêu sp dùng được lại
  setReadyAt(sp, t) {
    const i = this.char.specials.indexOf(sp);
    if (i >= 0) this.readyAts[i] = t;
  }

  // Nút đổi chiêu: sang chiêu kế tiếp theo thứ tự
  cycleSpecial() {
    const n = this.char.specials.length;
    if (n > 1) this.slot = (this.slot + 1) % n;
  }

  // Đổi chiêu được mọi lúc, kể cả đang choáng, khựng, bị đánh bay, bị khoá, bị ghim và lúc cả trận khựng (GameScene.update).
  // Trừ lúc hết máu, ngủ gục, hay Westwood đang chọn hướng gọi thiên thạch
  switchInput(input) {
    if (!input || this.hp <= 0 || (this.mods.sleep && !this.mods.out) || this.callAt) return;
    if (this.char.remote) pucciSwitch(this, input); // giữ nút là lái Stand từ xa
    else if (input.cycle) this.cycleSpecial();
  }

  // Tung chiêu đang chọn
  useSpecial(opponent, now) {
    const sp = this.special;
    // Có Stand chỉ hiện khi dùng đúng chiêu của nó (Mandom: chỉ khi tua thời gian)
    const only = this.char.standMoves;
    const showStand = !standless(this) && (!only || (sp && only.includes(sp.name)));
    if (!sp) {
      // Chưa có chiêu đặc biệt: chỉ gọi Stand hiện ra một lúc
      if (showStand) this.standUntil = now + 900;
      return;
    }
    if (!this.specialOpen(now)) return; // chưa hồi chiêu xong
    if (sp.can && !sp.can(this)) return sp.dry ? sp.dry(this) : dryFire(this); // hết đạn, hay không có vật nào để thả: không ra, không mất hồi chiêu
    if (this.gripTarget && (this.gripToss || !sp.inClinch)) return; // đang khóa thì chỉ gọi được thiên thạch
    if (onlyHold(this)) this.heldWant = true; // mất Stand: ô này chỉ còn bản giữ nút
    if (this.heldWant && sp.hold?.apart) sp.hold.apart(this); // bản giữ nút hồi riêng
    else this.startCooldown(now, this.slot);
    if (showStand) this.standUntil = now + sp.duration;
    this.busyUntil = now + (sp.duration || 0);
    // Tung chiêu theo hướng đang đẩy joystick: quay mặt sang đó trước (không tự quay về đối thủ)
    const aim = this.aimInput;
    if (!this.gripTarget && aim && Math.abs(aim.x) > 0.3) this.face = Math.sign(aim.x);
    sp.run(this, opponent, now, this.scene);
  }

  // Chiêu thứ i (mặc định chiêu đang chọn) hồi được bao nhiêu phần (1 = dùng được)
  specialReady(now, i = this.slot) {
    if (!this.char.specials.length) return 1;
    if (!canSpecial(this, i)) return 0;
    const gate = this.char.specials[i]?.gate?.(this);
    if (gate !== undefined) return gate ? 1 : 0;
    return Phaser.Math.Clamp(1 - ((this.readyAts[i] || 0) - now) / this.cdMs[i], 0, 1);
  }

  // Ô có hai chiêu hồi riêng (hold.part): [chiêu bấm, chiêu giữ] đã hồi được bao nhiêu phần. null: ô chỉ có một mức hồi
  specialPair(now, i) {
    const part = this.char.specials[i]?.hold?.part;
    if (!part) return null;
    if (!canSpecial(this, i)) return [0, 0];
    return [1 - ((this.readyAts[i] || 0) - now) / this.cdMs[i], part(this)].map((k) => Phaser.Math.Clamp(k, 0, 1));
  }

  // Bắt đầu hồi chiêu thứ i: gần hết máu (MENACING) thì hồi nhanh hơn
  // ms: hồi riêng (bản giữ nút của một ô), không ghi thì lấy cooldown của chiêu
  startCooldown(now, i = this.slot, ms) {
    const sp = this.char.specials[i];
    if (!sp) return;
    this.cdMs[i] = Math.max(1, (ms ?? sp.cooldown ?? R.special.cooldown) * (this.raging && !sp.steadyCooldown ? R.special.rageCooldown : 1)); // ít nhất 1 ms: đặt hồi chiêu 0 không bị chia cho 0
    this.readyAts[i] = now + this.cdMs[i];
  }

  basicReady(now) {
    if (!canBasic(this)) return 0;
    if (this.char.gun && !canShoot(this)) return Math.min(0.99, loaded(this, now)); // hết đạn: vòng vàng chạy theo lúc nạp
    return Phaser.Math.Clamp(1 - (this.basicReadyAt - now) / this.char.basic.cooldown, 0, 1);
  }

  get raging() {
    return this.hp > 0 && this.hp <= this.maxHp * R.special.rageHp;
  }

  // ---------- Súng của Ringo ----------

  get gunArm() {
    const s = this.face > 0 ? 'R' : 'L';
    return this.mods.hand?.arm === s ? (s === 'R' ? 'L' : 'R') : armLeft(this, s); // tay bị map giữ (súng của Van Gogh) thì dùng tay kia
  }

  // Hướng (dài 1) từ vai tới thân đối thủ. Chỉ máy dùng để tự đưa hướng joystick (người chơi không được tự nhắm)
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

  // Bị đánh lúc đang rút súng hay đang ngắm: mất phát bắn, khỏi phải đứng yên nữa
  cancelDraw() {
    if (!this.drawAt && !this.duelAt) return;
    const waiting = this.duelAt > 0;
    dropGun(this);
    if (!this.drawFired || waiting) {
      this.busyUntil = Math.min(this.busyUntil, this.scene.now);
      this.rootUntil = Math.min(this.rootUntil, this.scene.now);
    }
    this.drawAt = 0;
    this.gunUntil = 0;
  }

  // Hướng nòng súng lúc này: rút từ hông lên thì xoay dần tới hướng ngắm, vừa bắn thì giật ngược lên, tra lại thì chúi xuống
  gunDir(now) {
    if (!this.drawAt && this.reloadAt) return reloadDir(this, now);
    const { x, y } = this.aimDir;
    const down = { x: this.face * 0.25, y: 1 };
    let k = 1;
    if (this.drawAt) {
      const t = now - this.drawAt;
      const { fire, hold, end } = drawTimes(this);
      if (t < fire) k = Phaser.Math.Clamp((t - this.drawGrab) / (this.drawUp - this.drawGrab), 0, 1);
      else if (t > hold) k = 1 - Phaser.Math.Clamp((t - hold) / (end - hold - 30), 0, 1);
    }
    const r = (now - this.recoilAt) / RECOIL_MS;
    const kick = this.recoilAt && r >= 0 && r < 1 ? -0.65 * this.kick * this.face * Math.sin(Math.PI * Math.min(1, r * 1.6 + 0.2) * 0.9) : -this.face * cockTilt(this, now);
    const dx = down.x + (x - down.x) * k;
    const dy = down.y + (y - down.y) * k;
    const len = Math.hypot(dx, dy) || 1;
    const c = Math.cos(kick);
    const s = Math.sin(kick);
    return { x: (dx * c - dy * s) / len, y: (dx * s + dy * c) / len };
  }

  // Bàn tay cầm súng lúc rút súng: xuống bao súng ở hông, vung lên duỗi thẳng theo hướng ngắm, rồi về hông
  gunHand(now) {
    const t = now - this.drawAt;
    const sh = this.shoulder();
    const T = this.torso.position;
    const hip = { x: T.x + this.face * 7, y: T.y + TORSO_H / 2 + 2 };
    if (t < this.drawGrab) return hip;
    const d = this.gunDir(now);
    const { hold, end } = drawTimes(this);
    const k = t < hold ? Math.min(1, (t - this.drawGrab) / (this.drawUp - this.drawGrab)) : Math.max(0, 1 - (t - hold) / (end - hold - 30));
    // Vừa nổ súng: cả cánh tay bị giật lùi về rồi duỗi ra lại
    const since = (now - this.recoilAt) / 170;
    const jolt = this.recoilAt && since < 1 ? 16 * this.kick * (1 - since) : 0;
    const reach = (this.gunMode === 'fan' ? 40 : UPPER_ARM + LOWER_ARM - 4) - jolt;
    // Fan the Hammer: súng kẹp ngang ngực, khuỷu co; còn lại thì duỗi thẳng tay
    const out = { x: sh.x + d.x * reach, y: sh.y + (this.gunMode === 'fan' ? 14 : 0) + d.y * reach };
    return { x: hip.x + (out.x - hip.x) * k, y: hip.y + (out.y - hip.y) * k };
  }

  // Bàn tay theo động tác: kéo ra sau lấy đà (Guard Toss, Deadlock), vung quật đối thủ ra, với lên bám mép (trèo)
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

  // Bắn một viên đạn rất nhanh theo hướng đang ngắm. opts: { special, light, basic, speed, low (súng thấp hơn vai bao nhiêu), onHit }
  shoot(now, damage, knock, opts = {}) {
    const { x, y } = this.aimDir;
    const speed = opts.speed || 30;
    this.recoilAt = now;
    this.scene.spawnProjectile({
      kind: 'shot',
      owner: this,
      x: this.x + x * 34, // ra từ phía nòng súng
      y: this.torso.position.y - 24 + (opts.low || 0) + y * 34,
      vx: x * speed,
      vy: y * speed,
      r: 5,
      damage,
      knock,
      special: !!opts.special,
      light: !!opts.light,
      basic: !!opts.basic,
      onHit: opts.onHit,
      castEnd: opts.castEnd, // chiêu bắn nhiều phát: giờ bắn phát cuối (Dead Stop của Sale chờ tới đó)
      dir: Math.sign(x) || this.face,
    });
  }

  // Đang bị nhốt trong tường: không nhớ nút nào đã bấm, thả ra mới bấm lại
  jailedIdle() {
    this.aimInput = null;
    this.basicBuf = this.specialBuf = this.jumpBuf = 0;
    this.gaitK = this.gaitRun = 0;
  }

  // Gục mà phe vẫn còn người: buông mọi việc đang làm, nằm lại đó. Tường, ếch, bẫy, vật đang ghim vẫn ở lại theo hạn giờ riêng
  drop() {
    this.releaseGrip();
    if (this.heldBy) this.heldBy.releaseGrip();
    this.dropTapShot();
    this.cancelDraw();
    this.attack = null;
    this.pending = [];
    this.castAt = this.castFrom = this.callAt = this.windUntil = this.throwUntil = this.standUntil = 0;
    this.puc.out = null;
    this.acting = false;
    this.stunUntil = Infinity;
  }

  // Bỏ hết việc đang làm dở (Chariot Requiem: ngủ gục, tráo xác). keep: giữ tường và xe của Josuke
  calm(keep = false) {
    const { now } = this.scene;
    if (!keep) clearJosuke(this);
    calmGiorno(this); // hồn về xác ngay; ếch, rễ vẫn còn
    this.dropTapShot();
    this.releaseGrip();
    if (this.heldBy) this.heldBy.releaseGrip();
    this.cancelDraw();
    if (this.isFrozen(now)) this.unfreeze(now);
    releasePins(this);
    Object.assign(this.puc, { out: null, float: 0, trap: 0, self: 0 });
    this.attack = null;
    this.callAt = 0;
    this.busyUntil = this.rootUntil = this.windUntil = this.throwUntil = this.climbUntil = this.stuckUntil = 0;
  }

  // Đổi xác với o: hai cơ thể nằm yên tại chỗ, chỉ đổi người ở trong.
  // Đi theo cơ thể: hình dáng, máu, dáng đang có, đà bay, choáng và miễn đòn. Stand, bộ chiêu, hồi chiêu đi theo linh hồn.
  swapBody(o) {
    for (const k of ['look', 'hp', 'maxHp', 'face', 'stunUntil', 'flashUntil', 'iframeUntil', 'staggerUntil', 'slamFrom', 'slamUntil', 'softSlam', 'lightHits', 'lightUntil', 'lost', 'downUntil']) [this[k], o[k]] = [o[k], this[k]];
    swapPuc(this, o);
    const get = (b) => [{ ...b.position }, b.angle, { ...b.velocity }, b.angularVelocity];
    const set = (b, [p, a, v, w]) => {
      M.Body.setPosition(b, p);
      M.Body.setAngle(b, a);
      M.Body.setVelocity(b, v);
      M.Body.setAngularVelocity(b, w);
    };
    this.parts.forEach((b, i) => {
      const [mine, his] = [get(b), get(o.parts[i])];
      set(b, his);
      set(o.parts[i], mine);
    });
  }

  // Máu, tay chân, vết thương đang có trên cái xác này (GameScene.soulSwap: chủ của xác đã chết giữ lại để mang theo)
  bodyState() {
    return { hp: this.hp, lost: [...this.lost], puc: wounds(this) };
  }

  wearState({ hp, lost, puc }) {
    Object.assign(this, { hp, lost });
    Object.assign(this.puc, puc);
  }

  // ---------- Lưu và trả lại trạng thái (Six Second Rewind) ----------

  snapshot() {
    const s = { sale: saveSale(this), jo: saveJosuke(this), gio: saveGiorno(this), puc: savePuc(this), pending: this.pending.slice(), attack: this.attack && { ...this.attack }, bodies: [] };
    for (const k of STATE) s[k] = this[k];
    for (const k of TIMERS) s[k] = this[k];
    s.readyAts = this.readyAts.slice();
    s.cdMs = this.cdMs.slice();
    for (const b of this.parts) s.bodies.push(b.position.x, b.position.y, b.angle, b.velocity.x, b.velocity.y, b.angularVelocity);
    return s;
  }

  // Đang bị dừng thời gian (src/timestop.js gọi mỗi khung): đẩy mọi mốc giờ của người này lùi lại dt, nên với họ không có gì trôi qua.
  // Riêng castAt, castFrom thì không: đã bấm dừng thời gian thì không gì cản được
  delay(dt) {
    for (const k of TIMERS) if (this[k] && !JOTARO_TIMERS.includes(k)) this[k] += dt;
    this.readyAts = this.readyAts.map((t) => (t ? t + dt : 0));
    this.pending = this.pending.map((p) => ({ ...p, at: p.at + dt }));
    if (this.attack) for (const k of ['start', 'until', 'end', 'turnAt', 'meetAt', 'shotAt', 'readAt']) if (this.attack[k]) this.attack[k] += dt;
    delaySale(this, dt);
  }

  // shift: số ms đã trôi qua từ lúc lưu, cộng vào mọi mốc giờ để chúng chạy tiếp đúng như lúc đó
  restore(s, shift) {
    const later = (t) => (t ? t + shift : 0);
    this.pins = [];
    for (const k of STATE) this[k] = s[k];
    for (const k of TIMERS) this[k] = later(s[k]);
    this.readyAts = s.readyAts.map(later);
    this.cdMs = s.cdMs.slice();
    loadSale(this, s.sale, shift);
    loadJosuke(this, s.jo);
    loadGiorno(this, s.gio);
    loadPuc(this, s.puc);
    // Lần vặn đồng hồ dở trong bản lưu thì bỏ: để lại là tua về đúng lúc đang vặn, tua lại mãi không thoát
    this.pending = s.pending.filter((p) => !p.fn.rewinds).map((p) => ({ at: p.at + shift, fn: p.fn }));
    this.attack = s.attack && { ...s.attack, start: later(s.attack.start), until: later(s.attack.until), end: later(s.attack.end), meetAt: later(s.attack.meetAt) };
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

  // Bị đánh trúng (không có đỡ đòn).
  // Bị đánh văng không có iframe: đang bay hay đang choáng vẫn trúng đòn tiếp. iframeUntil chỉ do cảnh Chariot Requiem đặt.
  // atk.dir: hướng đòn (mặc định là hướng mặt kẻ đánh; đạn/thiên thạch tự đặt).
  takeHit(attacker, atk, now) {
    const dir = atk.dir ?? attacker.face;
    if (now < this.iframeUntil) return { damage: 0, iframe: true };
    if (atk.gnaw && this.hp > atk.damage) {
      // Cá, rắn của Giorno cắn: chỉ mất máu
      this.hp -= atk.damage;
      this.flashUntil = now + 60;
      return { damage: atk.damage };
    }
    const firm = standsFirm(this, atk);
    const donut = this.attack;
    const stood = donutBase(this, now); // The World đang ra sau lưng đối thủ (Donut)
    this.dropTapShot();
    if (this.gripTarget) this.releaseGrip(); // bị đánh lúc đang khóa cổ thì buông tay
    const damage = atk.damage;
    this.hp = Math.max(0, this.hp - damage);
    this.flashUntil = now + (atk.flurry ? 40 : 120); // đấm liên hoàn: chớp từng cú, không trắng xoá suốt
    if (atk.jailed) return { damage }; // đang bị nhốt trong tường: chỉ mất máu
    if (this.hp > 0 && (judging(this, now) || erasing(this, now))) return { damage, firm: true }; // Judge của Jotaro, Erase của Okuyasu: mất máu nhưng không gì cắt được, không bị túm
    if (firm && this.hp > 0) {
      if (this.gunMode === 'duel') { // bắn trả đúng người vừa đánh, kể cả đồng đội
        this.opponent = this.prey = attacker;
        if (!isMate(attacker, this)) this.foe = attacker;
      }
      answerHit(this, now); // True Man's World: mất đủ máu nhưng đứng vững, bắn trả
      return { damage, firm };
    }
    if (atk.meteor && this.heldBy === attacker && this.hp > 0) return { damage }; // đang bị Westwood khóa: thiên thạch trúng vẫn bị giữ tới hết giờ
    const low = 1 + R.hit.knockLowHp * (1 - this.hp / this.maxHp); // càng ít máu càng bay xa
    const k = atk.knock * (atk.light ? 1 : low);
    // chain: loạt nhiều viên (chưa chiêu nào dùng), không tính vào giới hạn đòn nhẹ
    const light = atk.light && this.hp > 0 && (atk.chain || this.lightHits < R.hit.lightMax);
    if (this.isFrozen(now)) {
      // Đang bị Kraft Work ghim: như vật bị ghim, trúng đủ số phát thì văng theo hướng phát cuối
      this.frozenHits += 1;
      this.storedKnock += k;
      if (this.frozenHits >= FROZEN_HITS) this.unfreeze(now, dir);
    } else if (light && (inFlurry(this, now) || inhaling(this, now) || throwing(this, now) || okuFirm(this, now))) {
      // Đang đấm liên hoàn, đang Inhale hay đang ném dao: đòn nhẹ chỉ mất máu, không cắt được
    } else if (light) {
      // Đòn nhẹ: khựng lại chứ không ngã
      if (!atk.chain) this.lightHits += 1;
      this.lightUntil = now + R.hit.lightMs;
      this.staggerUntil = now + R.hit.stagger;
      this.attack = null;
      this.climbUntil = 0; // đang rút súng hay đang ngắm thì đòn nhẹ không cắt được
      this.flyArc = false;
      // Đang trên không thì vẫn rơi như thường, không nảy lên theo từng cú
      const air = !this.isGrounded();
      const push = this.scene.noKnock ? 0 : dir * atk.knock; // noKnock: nút trên trang chỉnh số
      for (const p of [this.torso, this.head]) M.Body.setVelocity(p, { x: push, y: air ? p.velocity.y : 0 });
      M.Body.setAngularVelocity(this.torso, dir * 0.05);
      M.Body.setAngularVelocity(this.head, dir * 0.12);
    } else {
      this.armSlam(now);
      this.softSlam = !!atk.soft;
      const strong = atk.knock >= R.hit.strong;
      const side = atk.aim ? Math.abs(atk.aim.x) : 1;
      if (strong) {
        // Cả lực thành tốc độ ban đầu theo hướng đòn, trọng lực lo phần còn lại. Đang đứng mà bị đánh ngang thì văng chếch lên thành vòng cung
        let y = atk.aim ? atk.aim.y : 0;
        if (this.isGrounded() && y > -R.hit.rise && y < 0.35) y = -R.hit.rise;
        const v = (k * R.hit.power * (this.hp > 0 ? 1 : R.hit.koPower)) / (Math.hypot(side, y) || 1);
        if (this.hp <= 0) this.slamUntil = now + 4000; // cú kết liễu chiếu chậm nên lâu tới tường hơn
        blowAway(this, dir * side * v, y * v, now, { strong, blood: atk.blood });
      } else if (this.hp <= 0) {
        // Đòn yếu kết liễu: gục xuống tại chỗ
        this.launch(dir * Math.min(5, k), -1);
        this.flail(dir * Math.min(5, k), -1);
        this.slamUntil = 0;
      } else {
        // Vòng cung ngắn: đánh ngang thì hất lên một chút, đập xuống thì nảy nhẹ
        const kk = Math.max(k, 9);
        let vy = kk * ((atk.aim ? atk.aim.y : 0) - R.hit.lift * side);
        if (this.isGrounded()) vy = Math.min(vy, -kk * 0.35);
        blowAway(this, dir * kk * Math.max(0.2, side), vy, now);
        this.slamUntil = 0;
      }
    }
    if (stood && !this.attack) breakDonut(this, donut, stood, now);
    if (this.hp <= 0) this.stunUntil = Infinity;
    return { damage };
  }

  // Bị đánh bay: bỏ dở mọi việc đang làm. Trong một lúc, đòn mạnh mà đập vào tường hay mặt đất thì tường nứt, mất thêm máu (GameScene.checkSlam)
  armSlam(now) {
    if (this.heldBy) this.heldBy.releaseGrip(); // trúng đòn hất văng thì tuột khỏi tay người khóa
    this.attack = null;
    this.throwUntil = 0;
    this.downUntil = 0;
    this.cancelDraw();
    this.lightHits = 0;
    this.staggerUntil = 0;
    this.stuckUntil = 0;
    this.climbUntil = 0;
    this.slamFrom = now;
    this.slamUntil = now + 1200;
  }

  // Bị cơ chế của màn đấu làm đau (gai, lửa, dung nham, lưỡi hái...). Không có iframe sau khi trúng: bẫy nào chạm liên tục thì phải tự nhớ đã trúng.
  // Trả về false nếu đang trong cảnh Chariot Requiem (không sao cả); force: bỏ qua cả lúc đó.
  hurt(damage, vx, vy, now, o = {}) {
    if (now < this.iframeUntil && !o.force) return false;
    if (jailHurt(this, damage)) {
      this.hp -= damage; // còn bị nhốt trong tường: chỉ mất máu
      this.flashUntil = now + 120;
      return true;
    }
    this.dropTapShot();
    if (this.gripTarget) this.releaseGrip();
    if (this.heldBy) this.heldBy.releaseGrip();
    this.hp = Math.max(0, this.hp - damage);
    this.flashUntil = now + 120;
    if (this.hp > 0 && (judging(this, now) || erasing(this, now))) return true; // Judge của Jotaro, Erase của Okuyasu: chỉ mất máu
    this.cancelDraw();
    this.attack = null;
    this.rootUntil = 0;
    if (!this.isFrozen(now)) {
      this.armSlam(now);
      this.softSlam = false;
      this.slamUntil = 0;
      if (this.hp > 0) blowAway(this, vx, vy, now, { stun: o.stun });
      else {
        this.launch(vx, vy);
        this.flail(vx, vy);
      }
    }
    if (this.hp <= 0) this.stunUntil = Infinity;
    return true;
  }

  // Trúng đòn thì tay chân bị kéo văng theo. Hết máu thì cả người lộn theo hướng bị đánh, tay chân văng loạn
  flail(vx, vy) {
    const { torso, head } = this;
    const dir = Math.sign(vx) || this.face;
    const k = Math.hypot(vx, vy) * 0.84;
    const limp = this.hp <= 0;
    M.Body.setAngularVelocity(torso, limp ? dir * Math.min(0.26, 0.06 + k * 0.011) : 0);
    for (const p of this.parts) {
      if (p === torso || p === head) continue;
      const r = limp ? 0.3 + Math.random() * 0.5 : 0.62;
      M.Body.setVelocity(p, { x: vx * r, y: vy * r });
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
      this.armSlam(now);
      blowAway(this, dir * v, -v * R.hit.rise, now, { strong: true });
      this.scene.burst(this.torso.position.x, this.torso.position.y, 26, 0xffd84a);
    }
  }

  // Bị đánh (hay bị khóa) lúc Kraft Work đang gõ nạp đạn: thôi gõ, viên đạn vẫn bị ghim giữa trời
  dropTapShot() {
    interruptSale(this, this.scene.now);
  }

  // ---------- Stand ----------

  // Stand cận chiến đứng phía nào: thường là trước mặt, đánh ra sau lưng thì sang phía đó
  standSide(now) {
    const atk = this.attack;
    if (donuting(this, now)) return donutSide(this, now);
    if (atk?.oku) return atk.dir;
    if (atk?.puc && now < atk.end) return atk.dir;
    if (this.kw && this.kw.k > 0.3 && !saleBehind(this) && !saleGuarding(this)) return this.kw.side; // đang gõ vật bị ghim: quay về phía vật
    return (atk && atk.melee && now < atk.start + 300 && (outOf(this) ? sideOn(outOf(this), atk.aim, atk.dir) : atk.dir)) || (outOf(this)?.home === false && outOf(this).face) || this.face;
  }

  // Chỗ Stand đứng: cận chiến thì đứng chắn trước mặt, còn lại thì lơ lửng sau lưng
  standBase(now) {
    const behind = donutBase(this, now) || okuBase(this, now);
    if (behind) return behind; // Donut: The World ở sau lưng đối thủ; The Hand đang quẹt, đang giẫm
    const out = outOf(this); // Pucci đang lái Stand từ xa
    const p = this.torso.position;
    const neckY = p.y - 30;
    if (!this.char.standMelee) return { x: p.x - this.face * 40, y: neckY - 20 + Math.sin(now / 160) * 4 };
    const over = this.standOver(now);
    const x = out ? out.x : p.x + this.standSide(now) * this.standGap * (1 - over);
    const y = out ? out.y : neckY - 6 + Math.sin(now / 160) * 3 + (this.perch && this.attack?.aim?.y > 0 ? STAND_DIP * over : 0);
    const plan = this.standPunch(now, x, y);
    if (plan) return { x: x + plan.dash.x, y: y + plan.dash.y };
    return pucciBase(this, { x, y }, now) || flurryBase(this, { x, y }, now) || jotaroBase(this, tapBase(this, { x, y }, now), now);
  }

  // Đấm gần thẳng lên, thẳng xuống: lúc lấy đà Stand lướt vào ngay chỗ người dùng rồi đấm, không thì nắm đấm đi song song, trượt người đang đứng chồng lên đầu.
  // Trả về 0 (đứng cạnh như thường) tới 1 (đúng chỗ người dùng)
  standOver(now) {
    const atk = this.attack;
    if (!atk || !atk.aim || !plainPunch(atk) || outOf(this)) return 0;
    const steep = Math.abs(atk.aim.y) / (Math.hypot(atk.aim.x, atk.aim.y) || 1);
    const k = Phaser.Math.Clamp((steep - 0.8) / 0.15, 0, 1); // chếch quá khoảng 53 độ thì bắt đầu lướt vào, quá 72 độ thì vào hẳn
    const go = Phaser.Math.Clamp((now - atk.start + (atk.windup || 0)) / ((atk.windup || 0) * 0.8 || 1), 0, 1);
    const back = Phaser.Math.Clamp((now - atk.start - 260) / 160, 0, 1);
    return k * go * (1 - back);
  }

  // Cú đấm của Stand cận chiến: hướng và tầm với tính từ chỗ Stand đứng (x, y) khi chưa lao.
  // Tay Stand chỉ duỗi tới STAND_ARM; phần tầm còn lại thì cả thân Stand lao tới (dash).
  standPunch(now, x, y) {
    const atk = this.attack;
    if (!plainPunch(atk) || !this.opponent) return null;
    const t = now - atk.start;
    if (t < 0 || t > 260) return null;
    if (this._plan && this._plan.now === now && this._plan.atk === atk) return this._plan;
    const stiff = atk.kinetic || atk.ora; // bật ra rồi khựng cứng, không nhoài thêm
    const ext = stiff ? punchReach(t) : punchExt(t / 260);
    const side = this.standSide(now);
    const sh = { x: x + side * 4, y: y + 8 };
    // chiêu đặc biệt vươn xa hơn; cộng thêm cú lao người như trước
    let reach = 26 + (atk.reach ? atk.reach - 26 : atk.special ? 104 : atk.kinetic ? 96 : 74) * ext + (stiff ? 0 : Math.sin((t / 260) * Math.PI) * 22);
    if (atk.meet) {
      // Hai nắm đấm sắp chạm nhau (src/clash.js): vươn đúng tới chỗ gặp, chạm rồi thì ghì ở đó
      this._plan = { now, atk, from: sh, side, ...meetPlan(atk, sh, now, STAND_ARM) };
      return this._plan;
    }
    const spot = atk.kinetic && punchSpot(this, atk);
    if (spot) {
      // Kinetic Punch nhắm vào đất, tường, bục: đấm tới đúng chỗ đó
      this._plan = { now, atk, from: sh, ext, side, ...touchPlan(spot, sh, ext) };
      return this._plan;
    }
    const len = Math.hypot(atk.aim.x, atk.aim.y) || 1;
    const u = { x: atk.aim.x / len, y: atk.aim.y / len };
    let arm = Math.min(reach, STAND_ARM * (0.45 + 0.55 * ext)); // lúc chưa duỗi thì tay còn co
    atk.dig ??= digTo(this, atk, sh, u); // C-MOON đấm chéo xuống đất: lao tới khi nắm đấm chạm đất
    if (atk.dig > reach) reach += (atk.dig - reach) * ext;
    if (atk.ward) reach = Math.min(reach, atk.ward); // bị lớp chắn Zero Gravity của Pucci chặn lại
    arm = Math.min(arm, reach);
    const lunge = reach - arm;
    // Thân Stand lao chủ yếu theo chiều ngang; phần dọc còn lại do tay vươn lên/xuống
    const dash = { x: u.x * lunge, y: u.y * lunge * 0.5 };
    if (atk.dig) digDash(atk, u, dash, ext);
    const shoulder = { x: sh.x + dash.x, y: sh.y + dash.y };
    const fist = { x: sh.x + u.x * reach, y: sh.y + u.y * reach };
    this._plan = { now, atk, from: sh, dash, shoulder, fist, ext, side };
    return this._plan;
  }

  // Vị trí nắm đấm của Stand cận chiến lúc đang đấm (null nếu không đấm)
  standFist(now) {
    const atk = this.attack;
    if (!atk || !atk.melee || !this.opponent) return null;
    if (atk.flurry) return flurryFist(this, this.standBase(now), now);
    if (atk.oku) return okuFist(this, now);
    if (atk.puc) return pucciFist(this, now);
    if (atk.finger) return fingerTip(this, this.standBase(now), now);
    if (atk.inhale || atk.judge || atk.knives || atk.donut || atk.jo || atk.gio) return null;
    const t = now - atk.start;
    if (t < 0 || t > 260) return null;
    this.standBase(now); // tính cú đấm (standPunch) theo chỗ Stand đứng
    const plan = this._plan;
    if (!plan || plan.atk !== atk) return null; // không phải Stand đấm (Boot Kick của Westwood)
    return { x: plan.fist.x, y: plan.fist.y, from: plan.from, shoulder: plan.shoulder, ext: plan.ext };
  }

  standVisible(now) {
    if (this.char.standWorn) return false; // Stand mặc trên người (Oasis), đã vẽ chung với nhân vật
    if (standless(this)) return false; // Whitesnake đã lấy mất đĩa Stand
    if (bareThrow(this, now)) return false; // DIO tự tay ném dao (Muda Knife)
    if (now < this.standUntil) return true;
    if (!this.char.standMelee) return false;
    if (saleOut(this, now) || flurryOut(this, now) || jotaroOut(this, now) || throwing(this, now) || donuting(this, now) || giornoOut(this, now) || okuOut(this, now) || pucciOut(this, now)) return true; // đang gõ vật bị ghim, búng tay, đấm đất, đấm liên hoàn, Star Finger, hít, dừng thời gian
    const atk = this.attack;
    return !!(atk && atk.melee && now < atk.start + 300);
  }

  // Các điểm trên thân Stand mà đòn đánh chạm được (đánh trúng Stand thì người dùng mất máu).
  // Stand đang ẩn, bám trên người (Mandom) hay mặc trên người (Oasis) thì không có thân riêng.
  standBody(now) {
    if (this.char.standCling || !this.standVisible(now)) return [];
    const { x, y } = this.standBase(now);
    return [{ x, y: y - 24 }, { x, y: y + 12 }, { x: x - this.standSide(now) * 3, y: y + 46 }];
  }

  // Điểm trên Stand bị chạm khi một vật bán kính r ở (x, y), hoặc null.
  // Có (fx, fy): vật vừa bay từ (fx, fy) tới (x, y) trong khung này, xét cả đoạn đường đó để đạn nhanh không bay lọt qua.
  standTouch(x, y, r, now, fx = x, fy = y) {
    const { scene } = this;
    const at = scene.lay || 0;
    if (at !== this.lay) {
      // Stand của người đang đứng ngang: đo trong khung của họ
      if (!this.standVisible(now)) return null;
      const [a, b] = [carryPoint(scene, at, this.lay, { x: fx, y: fy }), carryPoint(scene, at, this.lay, { x, y })];
      const hit = inFrame(scene, this.lay, () => this.standTouch(b.x, b.y, r, now, a.x, a.y), true);
      return hit && carryPoint(scene, this.lay, at, hit);
    }
    return this.standBody(now).find((b) => segDist(fx, fy, x, y, b.x, b.y, b.x, b.y) < r + 18) || null;
  }

  // Vật bán kính r vừa bay từ (fx, fy) tới (x, y) có chạm người không: xét cả đoạn đường đó với đầu, thân, đùi, cẳng chân
  // (mỗi khúc là một ống tròn dọc thân vật lý), để đạn nhanh không lọt qua khe hông hay bay qua chân. Tay không tính.
  bodyTouch(x, y, r, fx = x, fy = y) {
    return this.bodyShape().some(([ax, ay, bx, by, w]) => segDist(fx, fy, x, y, ax, ay, bx, by) < r + w);
  }
  // Các ống tròn trên thân bị đánh trúng được: [x0, y0, x1, y1, bán kính] (nút Tầm đánh cũng vẽ theo đây)
  bodyShape() {
    const h = this.head.position;
    const out = [[h.x, h.y, h.x, h.y, HEAD_R + HIT_PAD]];
    for (const [b, len] of [[this.torso, TORSO_H], [this.uLegL, UPPER_LEG], [this.uLegR, UPPER_LEG], [this.lLegL, LOWER_LEG], [this.lLegR, LOWER_LEG]]) {
      const ax = -Math.sin(b.angle) * (len / 2);
      const ay = Math.cos(b.angle) * (len / 2);
      const { x, y } = b.position;
      out.push([x - ax, y - ay, x + ax, y + ay, LIMB_R + HIT_PAD]);
    }
    return out;
  }

  // Stand vẽ phía trước người dùng: Stand cận chiến, hoặc Stand bám trên người (Mandom)
  get standInFront() {
    return (this.char.standMelee && !saleBehind(this) && !piercing(this, this.scene.now)) || !!this.char.standCling;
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
      const q = -1.2 + 2.6 * standLift(this, now); // tay giơ dần lên lúc bắt đầu gọi
      pose['elbow' + front] = { x: x + f * 4 + f * Math.cos(q) * 26, y: y - Math.sin(q) * 28 + 4 };
      pose['hand' + front] = { x: x + f * 4 + f * Math.cos(q) * 54, y: y - Math.sin(q) * 60 + 4 };
      pose['elbow' + back] = { x: x - f * 6, y: y + 28 };
      pose['hand' + back] = { x: x - f * 2, y: y + 54 };
      return pose;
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
    if (!posePucci(this, pose, x, y, f, now, elbowAt) && !poseOku(this, pose, x, y, f, now, elbowAt) && !poseFlurry(this, pose, x, y, now, elbowAt) && !poseJosuke(this, pose, x, y, f, now, elbowAt) && !poseGiorno(this, pose, x, y, f, now, elbowAt) && !poseDio(this, pose, x, y, f, now, elbowAt) && !poseJotaro(this, pose, x, y, f, now, elbowAt)) poseSale(this, pose, x, y, f, now, elbowAt);
    // Đang đấm liên hoàn thì nắm đấm do src/barrage.js vẽ riêng, có dáng riêng
    if (!(atk?.flurry && now < atk.until) && !piercing(this, now) && !pose.longArm) fitArms(pose, f);
    return lostPose(this, pose, this.striking(now)); // Stand mất tay chân theo chủ
  }

  drawStand(g, now) {
    if (this.mods.out) return void (this.standAlpha = 0);
    const target = this.standVisible(now) || (this.char.standCling && this.poseAt) ? 1 : 0;
    this.standAlpha += (target - this.standAlpha) * 0.3;
    if (this.standAlpha < 0.03) return;
    const look = now < this.standFlashUntil ? flashLook(this.char.standLook) : this.char.standLook;
    drawFlurryBack(g, this, now);
    drawPound(g, this, now, true);
    drawPunchTrail(g, this, now);
    drawJotaroBack(g, this, now);
    const pose = this.standPose(now);
    drawScrape(g, this, now, pose); // vệt không gian bị quẹt mất, ở sau tay
    drawStandFigure(g, pose, look, this.standAlpha * 0.88);
    drawPucciHand(g, this, now, pose);
    drawFlurryFront(g, this, now);
    drawPound(g, this, now, false);
    drawJotaroFront(g, this, now, pose);
    if (!this.attack?.one) drawKnivesInHand(g, this, now, pose);
    drawSnap(g, this, pose, now);
  }

  // Stand tạo dáng lúc người dùng đứng yên (src/idlepose.js), vẽ trước hay sau người dùng tuỳ Stand. Stand ra đánh thật thì thôi
  idleStand(now) {
    if (this.poseK < 0.03 || this.mods.out || this.char.standCling || standless(this) || this.standVisible(now)) return null;
    return lostPose(this, idleStandPose(this, now), false);
  }

  drawIdleStand(g, now, front) {
    if (idleInFront(this) !== front) return;
    const pose = this.idleStand(now);
    if (pose) drawStandFigure(g, pose, this.char.standLook, this.poseK * 0.88);
  }

  // Aura quanh người dùng lúc gọi Stand, và quanh Stand cận chiến (src/aura.js). GameScene vẽ trước mọi hình khác nên không che ai.
  drawAura(g, now) {
    if (this.mods.out) return void (this.auraAlpha = 0);
    if (this.char.deathAura && this.hp <= 0 && this.scene.over) return this.drawDeathAura(g, now);
    const look = this.char.standLook?.aura;
    const c = this.char.standColor;
    // Stand cận chiến: hễ Stand ra (đánh thường, tung chiêu) là có aura
    const standOut = this.poseAt || now < this.standUntil || (this.char.standMelee && this.standVisible(now)) || pucciGlow(this, now);
    const on = (look || c) && standOut && !this.isStunned(now) ? 1 : 0;
    this.auraAlpha += (on - this.auraAlpha) * (on ? 0.2 : 0.1);
    if (this.auraAlpha < 0.03) return;
    const colors = look || [c, mixWhite(c, 0.75), mixWhite(c, 0.3)];
    if (this.char.standMelee && this.standAlpha > 0.1) flames(g, bodyShape(this.standPose(now)), now + 400, colors, Math.min(this.auraAlpha, this.standAlpha));
    const idle = this.idleStand(now);
    if (idle) flames(g, bodyShape(idle), now + 400, colors, Math.min(this.auraAlpha, this.poseK));
    const p = this.pose();
    flames(g, pucciAura(this, p, bodyShape(p)), now, colors, this.auraAlpha);
  }

  // Mấy tia sáng từ trên trời chiếu xuống và hào quang dịu quanh người lúc bị hạ gục, giữ tới hết trận. Chỉ nhân vật khai deathAura mới có (Ringo)
  drawDeathAura(g, now) {
    this.auraAlpha += (1 - this.auraAlpha) * 0.08;
    const p = this.pose();
    const { segs, discs } = bodyShape(p);
    const x = (p.neck.x + p.hip.x) / 2;
    const y = (p.neck.y + p.hip.y) / 2;
    const low = Math.max(p.hip.y, p.head.y, p.footL.y, p.footR.y);
    skyRays(g, x, low + 6, now, this.char.deathAura, this.auraAlpha, this.floorY - low < 40);
    halo(g, x, y, now, this.char.deathAura, this.auraAlpha * 0.6);
    flames(g, { segs: segs.map((s) => ({ ...s, foot: false })), discs }, now, this.char.deathAura, this.auraAlpha * 0.45, 18); // đang nằm thì bàn chân không chỉ xuống đất
  }

  // Đang ra đòn bằng tay (Erase chỉ dùng tay phải nên không đổi tay được)
  striking(now) {
    const a = this.attack;
    return !!a && !a.oku && now < Math.max(a.until || 0, a.end || 0);
  }

  // Tư thế lấy từ các khúc vật lý
  pose() {
    const end = (b, sign) => ({
      x: b.position.x + sign * -Math.sin(b.angle) * (b.len / 2),
      y: b.position.y + sign * Math.cos(b.angle) * (b.len / 2),
    });
    return lostPose(this, {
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
    }, this.striking(this.scene.now));
  }

  // Ringo đang cầm súng trên tay (không phải còn trong bao)
  gunInHand(now) {
    if (this.isStunned(now) || now < this.windUntil) return false;
    if (!this.drawAt && this.reloadAt) return loaded(this, now) > 0.03; // đang nạp đạn
    if (!(now < this.gunUntil)) return false;
    return !(this.drawAt && (now - this.drawAt < this.drawGrab || now - this.drawAt > drawTimes(this).end - 30));
  }

  // Vẽ nhân vật có quần áo, tóc
  draw(g, now) {
    if (this.mods.out && g !== this.mods.out) return; // đang văng khỏi lâu đài: map tự vẽ người thu nhỏ (stages/castleout.js)
    const look = now < this.flashUntil ? flashLook(this.look) : this.look;
    const p = this.pose();
    // Khoảnh khắc trúng đòn mạnh (cả trận khựng lại): người rung lên vì lực
    if (this.flyFrom === now && this.scene.hold > 0) {
      const shake = (Math.floor(this.scene.hold / 17) % 2 ? 1 : -1) * 4;
      for (const q of Object.values(p)) if (q && typeof q === 'object') q.x += shake;
    }
    if (this.wolf?.form === 'wolf') return this.drawAsWolf(g, now);
    if (drawInverted(g, this, p, look)) return void this.drawMark(g, p.hip.x, p.hip.y - 118); // Self Inversion: chỉ còn thân dưới
    // Bị Kraft Work khóa: phủ xanh đúng phần bị khóa (cả người, hoặc chỉ hai chân). Trúng một phát lúc bị ghim thì viền đổi vàng: phát nữa là văng
    let lock = null;
    if (this.isFrozen(now)) lock = { color: this.frozenColor || 0x4dff7a, rim: this.frozenHits ? 0xffd84a : 0 };
    else if (now < this.stuckUntil) lock = { color: 0x4dff7a, legs: true };
    // Đang hoá thép (map Super Fly đặt this.steel): từng bộ phận thành thép, từ chân lên đầu
    drawHeld(g, this, p, now, 1); // đĩa ở tay xa của Pucci: nằm sau người
    sinkUnder(g, this, p, now); // C-MOON lộn ngược: thịt áo bị hút vào một điểm, nằm dưới cánh tay
    if (this.steel > 0 && look === this.look) drawSteel(g, p, look, this.steel);
    else if (this.pins.length && !lock && look === this.look) drawPinned(g, p, look, this.pins);
    else drawFigure(g, p, look, 1, lock);
    sinkOver(g, this, p, now);

    if (this.gunInHand(now)) this.drawGun(g, p, now);
    if (bareThrow(this, now)) drawKnivesInHand(g, this, now, p); // Muda Knife: dao trong tay DIO
    drawSwing(g, this, now);
    if (now < this.windUntil && !this.isStunned(now)) this.drawWind(g, p, now);
    if (this.wolf) drawFur(g, p, this.wolf.k);

    this.drawMark(g, p.head.x, p.head.y - 48);
  }

  // Dấu màu người chơi trên đầu (XANH / ĐỎ), mũi nhọn ở (x, y)
  // own: dấu trên đầu mình (chữ P1, P2, COM bám theo, GameScene.placeTags), không phải dấu trên đĩa của mình
  drawMark(g, x, y, own = true) {
    if (own) this.markAt = { x, y: y - 12 };
    g.fillStyle(this.color, 1);
    g.fillTriangle(x - 9, y - 12, x + 9, y - 12, x, y);
  }

  // Cả người là con sói (map Bohemian Rhapsody)
  drawAsWolf(g, now) {
    const w = this.wolf;
    const grounded = this.isGrounded();
    const v = this.torso.velocity;
    const feet = Math.max(this.foot(this.lLegL).y, this.foot(this.lLegR).y);
    const y = grounded ? this.floorY : Math.min(this.floorY, feet);
    const draw = () => drawWolf(g, this.x, y, {
      dir: this.face, now, run: grounded ? w.run : 0.9, gait: grounded ? w.gait : 1, jaw: this.isStunned(now) ? 0.5 : w.jaw, lunge: w.lunge, crouch: w.crouch,
      tilt: grounded ? 0 : Phaser.Math.Clamp(-v.y * 0.03, -0.45, 0.45), flat: now < this.flashUntil ? 0xffffff : null,
    });
    if (this.isFrozen(now)) tinted(g, this.frozenColor || 0x4dff7a, draw);
    else draw();
    this.drawMark(g, this.x + this.face * 48, y - 150);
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
    const d = this.gunDir(now);
    const f = this.face;
    const up = { x: d.y * f, y: -d.x * f }; // nòng súng nằm cao hơn bàn tay một chút
    const tip = { x: hand.x + d.x * 22 + up.x * 3.5, y: hand.y + d.y * 22 + up.y * 3.5 };
    if (this.recoilAt && now - this.recoilAt < 60) {
      // Lửa đầu nòng
      g.fillStyle(0xffd84a, 0.9);
      g.fillTriangle(tip.x - d.y * 9, tip.y + d.x * 9, tip.x + d.y * 9, tip.y - d.x * 9, tip.x + d.x * 40 * this.kick, tip.y + d.y * 40 * this.kick);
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

// Khoảng cách gần nhất giữa hai đoạn thẳng AB và CD (đoạn suy biến thành điểm cũng được)
export function segDist(ax, ay, bx, by, cx, cy, dx, dy) {
  const ptSeg = (px, py, x1, y1, x2, y2) => {
    const vx = x2 - x1;
    const vy = y2 - y1;
    const l2 = vx * vx + vy * vy;
    const t = l2 ? Math.max(0, Math.min(1, ((px - x1) * vx + (py - y1) * vy) / l2)) : 0;
    return Math.hypot(px - x1 - vx * t, py - y1 - vy * t);
  };
  // Hai đoạn cắt nhau thì bằng 0
  const cr = (x1, y1, x2, y2, x3, y3) => (x2 - x1) * (y3 - y1) - (y2 - y1) * (x3 - x1);
  const d1 = cr(cx, cy, dx, dy, ax, ay);
  const d2 = cr(cx, cy, dx, dy, bx, by);
  const d3 = cr(ax, ay, bx, by, cx, cy);
  const d4 = cr(ax, ay, bx, by, dx, dy);
  if (((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0))) return 0;
  return Math.min(ptSeg(ax, ay, cx, cy, dx, dy), ptSeg(bx, by, cx, cy, dx, dy), ptSeg(cx, cy, ax, ay, bx, by), ptSeg(dx, dy, ax, ay, bx, by));
}
