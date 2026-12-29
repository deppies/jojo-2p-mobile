// Đấm liên hoàn dùng chung cho Stand cận chiến (Kinetic Barrage của Sale, Ora Ora Rush của Jotaro): ra chiêu, xoay hướng, xét trúng, dáng người dùng và Stand.
// Hình và nhịp để vẽ ở src/barrage.js. Số cân bằng nằm trong TUNE của từng nhân vật, truyền vào qua B lúc ra chiêu:
//   B = { windup, ms, hits, damage, knock, reach, half, walk, lag, turn }
// Trạng thái nằm trong f.attack (flurry: true) nên Mandom tua được; f.acting: đang làm một chiêu kéo dài, bị cắt thì hết bận ngay (stepActing).
import { stopping } from './moves/sale.js';
import Phaser from 'phaser';
import { strike } from './reach.js';
import { sfx } from './audio/sfx.js';
import { barrageArm, barrageHit, drawBarrageBack, drawBarrageFront, flash, poseBarrage, stillWild } from './barrage.js';

const M = Phaser.Physics.Matter.Matter;
const clamp = Phaser.Math.Clamp;
const Wrap = Phaser.Math.Angle.Wrap;
const ARM = 52; // tay Stand dài bấy nhiêu (Fighter.js STAND_ARM)
const REACH = 66; // từ cổ Stand tới nắm đấm lúc duỗi hết (barrageArm)
const HOME = 62; // lúc đấm, cổ Stand cách người dùng bấy nhiêu (đứng cách 44, chồm tới 18)
const BACK = 140; // đấm xong thu về trong bấy lâu (chỉ để vẽ)

export const unit = (x, y) => {
  const l = Math.hypot(x, y) || 1;
  return { x: x / l, y: y / l };
};
export const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
export const out3 = (k) => 1 - (1 - k) ** 3;
export const mix = (a, b, k) => ({ x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k });
// Khoảng cách từ điểm p tới đoạn a → b
export function gapTo(p, a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const k = clamp(((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(p.x - a.x - dx * k, p.y - a.y - dy * k);
}

// ---------- Ra chiêu, xoay hướng ----------
export function startFlurry(f, now, B, colors) {
  const aim = f.aimInput ? unit(f.aimInput.x, f.aimInput.y) : { x: f.face, y: 0 };
  const start = now + B.windup;
  f.attack = {
    aim, dir: Math.abs(aim.x) > 0.3 ? Math.sign(aim.x) : f.face, no: ++f.punchNo, arm: 'R', start, until: start + B.ms, windup: B.windup, fist: null,
    melee: true, flurry: true, special: true, damage: B.damage, hits: B.hits, knock: B.knock, beat: -1, caught: false, B, colors, turnAt: now,
  };
  f.acting = true;
  f.cooldownUntil = start + B.ms + B.lag;
}

// Đang đấm liên hoàn: đi chậm lại; đòn nhẹ không cắt được (Fighter.takeHit)
export const inFlurry = (f, now) => !!f.attack?.flurry && now < f.attack.until;
export const flurryWalk = (f, now) => (inFlurry(f, now) ? f.attack.B.walk : 1);
export const flurryOut = (f, now) => !!f.attack?.flurry && now < f.attack.until + BACK; // Stand phải hiện ra

// Đang ra chiêu kéo dài mà đẩy joystick: hướng chiêu (atk.aim) xoay dần về đó, turn độ mỗi giây; free = false: chốt hướng
export function turnAim(f, now, turn, free = true) {
  const atk = f.attack;
  const dt = clamp(now - atk.turnAt, 0, 50);
  atk.turnAt = now;
  const to = f.aimInput;
  if (!to || !free) return;
  const a = Math.atan2(atk.aim.y, atk.aim.x);
  let diff = Wrap(Math.atan2(to.y, to.x) - a);
  if (Math.abs(diff) > Math.PI - 0.3) diff = Math.abs(diff) * (atk.aim.x > 0 ? -1 : 1); // quay ngược hẳn lại: vòng qua phía trên đầu, không cắm xuống đất
  const step = (turn * Math.PI * dt) / 180000;
  const b = a + clamp(diff, -step, step);
  atk.aim = { x: Math.cos(b), y: Math.sin(b) }; // đổi cả object: bản lưu để tua vẫn giữ hướng cũ
  const side = Math.abs(atk.aim.x) > 0.15 ? Math.sign(atk.aim.x) : atk.dir;
  if (side === atk.dir) return;
  atk.dir = side;
  f.face = side;
  f.standGap = -f.standGap; // Stand lướt vòng sang bên kia, không nhảy cóc
}
// Đấm liên hoàn (Fighter.update gọi mỗi khung). Cú cuối đã co tay lấy đà thì chốt hướng
export function steerFlurry(f, now) {
  const atk = f.attack;
  if (inFlurry(f, now)) turnAim(f, now, atk.B.turn, stillWild({ t: now - atk.start, ms: atk.until - atk.start, hits: atk.hits }));
}

// Chiêu kéo dài (đấm liên hoàn, Star Finger, Inhale) bị đòn cắt ngang: hết bận ngay. GameScene gọi mỗi khung
export function stepActing(f, now) {
  if (!f.acting) return;
  const atk = f.attack;
  if (!atk?.special) for (const k of ['busyUntil', 'cooldownUntil', 'rootUntil']) f[k] = Math.min(f[k], now);
  if (!atk?.special || now >= (atk.end || atk.until)) f.acting = false;
}

// ---------- Xét trúng ----------
// Người bị đánh giật theo từng cú: trúng cao thì bật ngửa, trúng bụng thì gập người, hai tay văng theo
function jolt(o, dir, up) {
  if (o.pins.length || o.torso.isStatic || o.isFrozen(o.scene.now)) return;
  M.Body.setAngularVelocity(o.torso, dir * up * 0.13);
  M.Body.setAngularVelocity(o.head, dir * up * 0.34);
  for (const s of ['L', 'R']) {
    const w = -dir * up * (0.2 + 0.2 * Math.random());
    M.Body.setAngularVelocity(o['uArm' + s], w);
    M.Body.setAngularVelocity(o['lArm' + s], w * 1.4);
  }
}

// Vùng đấm phủ đúng loạt nắm đấm đang vẽ (drawFists trong barrage.js): cánh tay từ vai Stand ra, rồi mảng nắm đấm nhoè xoè rộng ở trước mặt Stand.
// Giữa người dùng và Stand KHÔNG có vùng trúng (người dùng chốt 2026-12-27). B.reach: mép ngoài cùng, tính từ người dùng; B.half: nửa bề rộng mảng nắm đấm
// Trả về [đầu, cuối, bán kính] của từng ống tròn
const SHOULDER = 13; // từ cổ Stand tới vai đang đấm, dọc theo hướng đấm (barrageArm)
const [ARM_R, FISTS_R] = [16, 32]; // nửa bề dày cánh tay, mảng nắm đấm
export function flurryZone(f) {
  const { aim: u, dir, B } = f.attack;
  const b = f.standBase(f.scene.now);
  const at = (d, o) => ({ x: b.x + u.x * d - u.y * (8 + o) * dir, y: b.y + u.y * d + u.x * (8 + o) * dir });
  const mid = Math.max(SHOULDER + 1, B.reach - HOME - FISTS_R);
  const wide = Math.max(1, B.half - FISTS_R);
  return [[at(SHOULDER, 0), at(mid, 0), ARM_R], [at(mid, -wide), at(mid, wide), FISTS_R]];
}
// Điểm p (bán kính r) có nằm trong vùng đấm không
export const inZone = (p, zone, r = 0) => zone.some(([a, b, w]) => gapTo(p, a, b) <= w + r);
// Đường chắn: từ thân người dùng tới nắm đấm. Chỉ để tường, vách Love Train đứng giữa hai người chặn được loạt đấm
export function flurryPath(f) {
  const T = f.puc?.out || f.torso.position; // Stand bị lái đi xa thì tính từ Stand
  const tip = flurryZone(f)[0][1];
  const { aim: u } = f.attack;
  return [{ x: T.x, y: T.y - 16 }, { x: tip.x + u.x * FISTS_R, y: tip.y + u.y * FISTS_R }];
}

const beatOf = (atk, now) => Math.min(atk.hits - 1, Math.floor(((now - atk.start) / (atk.until - atk.start)) * atk.hits));

// GameScene.checkStandHits gọi mỗi khung lúc đang đấm: đánh và làm choáng đối thủ. onBeat(a, b, hit): mỗi cú làm thêm gì (Sale gõ vật đang ghim, Josuke đấm tường)
// onLast(): cú cuối trúng đối thủ, trả về true nếu đã lo thay phần đánh bay (Josuke nhốt họ vào tường)
export function stepFlurry(scene, f, now, onBeat, onLast) {
  const atk = f.attack;
  const o = f.opponent;
  const zone = flurryZone(f);
  const [a] = zone[0];

  if (atk.versus) {
    // Hai loạt đấm đang chạm nhau (src/clash.js): không ai trúng ai, chỉ nhịp đấm chạy tiếp
    const n = beatOf(atk, now);
    if (n > atk.beat) {
      atk.beat = n;
      onBeat?.(...flurryPath(f), false);
    }
    atk.caught = false;
    return;
  }

  // Chạm người hay Stand của đối thủ
  const hits = zone.map(([p, q, r]) => strike(scene, o, p, q, r, now));
  const onBody = hits.some((h) => h.body);
  const touched = !onBody && hits.map((h) => h.touched).find(Boolean);
  // Đang choáng vì loạt đấm thì người giật qua giật lại, nới vùng một chút để không tuột giữa chừng; ra hẳn ngoài tầm (hay xoay đi hướng khác) thì thôi
  if (atk.caught && !onBody && !touched && !zone.some(([p, q, r]) => o.bodyTouch(q.x, q.y, r + 24, p.x, p.y))) atk.caught = false;

  const beat = beatOf(atk, now);
  if (beat > atk.beat) {
    atk.beat = beat;
    onBeat?.(...flurryPath(f), !!(atk.caught || onBody || touched));
    if ((atk.caught || onBody || touched) && o.hp > 0) {
      if (stopping(o, f, now)) {
        // Dead Stop của Sale: cú đầu bị chặn là cả loạt dừng, không có tia chớp trúng đòn
        scene.applyHit(f, o, { damage: atk.damage, knock: 0, light: true, chain: true, flurry: true, dir: atk.dir, aim: atk.aim }, now);
        atk.caught = false;
        return;
      }
      const last = beat === atk.hits - 1;
      if (last) atk.sent = true; // trúng cú cuối (tiếng trúng riêng: src/audio/watch.js)
      if (!atk.caught && !o.duelAt && !o.halted) o.cancelDraw(); // đang rút súng hay đang ngắm thì bị đấm mất phát bắn (True Man's World vẫn bắn trả được)
      atk.caught = true;
      if (touched) scene.hitStand(o, touched, now);
      // Mỗi cú một chỗ: cao, thấp, giữa
      const high = [-44, 14, -14, -52, 26][beat % 5];
      const at = { x: o.x - atk.aim.x * 14 + (Math.random() - 0.5) * 22, y: o.torso.position.y - 8 + high + (Math.random() - 0.5) * 12 };
      let res = null;
      if (last && onLast?.()) atk.caught = false;
      else if (last) {
        const u = unit(atk.aim.x, atk.aim.y - 0.25);
        at.y = o.torso.position.y - 18;
        punchImpact(scene, { ...at, from: a }, 1.7, atk.colors.glow);
        sfx(scene, 'launch', at.x);
        barrageHit(scene, at, atk.aim, atk.colors, 1.6);
        scene.applyHit(f, o, { damage: atk.damage, knock: atk.knock, special: true, dir: atk.dir, aim: u }, now);
        scene.hitstop(140);
        atk.caught = false;
      } else {
        barrageHit(scene, at, atk.aim, atk.colors);
        res = scene.applyHit(f, o, { damage: atk.damage, knock: 0, light: true, chain: true, flurry: true, dir: atk.dir, aim: atk.aim }, now);
        if (res.redirected) atk.caught = false; // bị dội lại: họ không choáng
        else jolt(o, atk.dir, high < -10 ? 1 : -1);
      }
      if (f.attack !== atk) return; // bị bắn trả giữa chừng
    }
  }

  // Đang ăn đấm: choáng tại chỗ, không đi, nhảy hay ra đòn được. KHÔNG kéo hay đẩy đi (người dùng chốt 2026-12-24); trên không thì vẫn rơi theo trọng lực
  if (!atk.caught || now < o.iframeUntil || o.halted || o.heldBy || o.isFrozen(now) || o.hp <= 0) return;
  o.staggerUntil = Math.max(o.staggerUntil, now + 160);
  if (o.pins.length || o.torso.isStatic) return;
  // Giữ nguyên chỗ đang đứng (người giật làm trôi vài điểm); bị dời hẳn đi vì chuyện khác (map xoay...) thì lấy chỗ mới
  const x = o.torso.position.x;
  if (!(Math.abs(atk.holdX - x) < 30)) atk.holdX = x;
  for (const q of [o.torso, o.head]) M.Body.setVelocity(q, { x: q.velocity.x * 0.4 + (atk.holdX - x) * 0.15, y: q.velocity.y });
}

// ---------- Dáng và hình ----------
// Người dùng lúc Stand đấm liên hoàn: đứng tấn rộng, chỉ tay về phía đang đấm (Fighter hỏi mỗi khung). Đang nhích đi thì bước bình thường
export function flurryStance(f, now, moving) {
  if (moving || !f.attack?.flurry || now >= f.attack.until + 200) return null;
  return { lean: -0.06, low: 13, legs: [-0.62, -0.1, 0.5, 0.72], k: 0.3 };
}
export function flurryHand(f, s, now) {
  const atk = f.attack;
  if (!atk?.flurry || now >= atk.until + 200 || s !== (f.face > 0 ? 'R' : 'L')) return null;
  const sh = f.shoulder();
  return { x: sh.x + atk.aim.x * 50, y: sh.y + atk.aim.y * 50 };
}

// Dữ liệu vẽ cho src/barrage.js; b: chỗ Stand đứng
const rushOf = (f, b, now) => ({ x: b.x, y: b.y, u: f.attack.aim, side: f.attack.dir, t: now - f.attack.start, ms: f.attack.until - f.attack.start, hits: f.attack.hits, reach: ARM, colors: f.attack.colors });
// Fighter.standFist hỏi lúc đang đấm liên hoàn (cột Super Fly, nhân vật truyện cũng đo theo đây): tay đang đấm
export function flurryFist(f, b, now) {
  if (now < f.attack.start || now >= f.attack.until) return null;
  const r = rushOf(f, b, now);
  const h = [0, 1].map((i) => barrageArm(r, i)).find((q) => q.active);
  return { x: h.x, y: h.y, from: h.from, shoulder: h.from, ext: h.ext };
}
// Chỗ Stand đứng: lấy đà thì lùi lại, đấm thì chồm tới (b: chỗ đứng thường)
export function flurryBase(f, b, now) {
  if (!flurryOut(f, now)) return null;
  const atk = f.attack;
  const t = now - atk.start;
  const k = t < 0 ? -0.3 * out3(1 + t / atk.windup) : out3(seg(t, 0, 70)) * (1 - seg(now, atk.until, atk.until + BACK));
  const at = { x: b.x + atk.aim.x * 18 * k, y: b.y + atk.aim.y * 18 * k };
  if (!atk.versus) return at;
  // Đang đấm chạm nhau: Stand đứng cách chỗ chạm đúng một tầm tay, để nắm đấm hai bên gặp nhau ở giữa
  const { x, y } = atk.versus;
  return mix(at, { x: x - atk.aim.x * REACH, y: y - 8 - atk.aim.y * REACH }, out3(seg(now, atk.versus.at, atk.versus.at + 120)) * (1 - seg(now, atk.until, atk.until + BACK)));
}

// Thế đứng của Stand: hông, gối, bàn chân tính từ hông, k: đổi sang thế này bao nhiêu phần
export function standLegs(pose, f, k, kf, ff, kb, fb) {
  const front = f > 0 ? 'R' : 'L';
  const back = front === 'R' ? 'L' : 'R';
  const h = pose.hip;
  const set = (key, [dx, dy]) => { pose[key] = mix(pose[key], { x: h.x + f * dx, y: h.y + dy }, k); };
  set('knee' + front, kf);
  set('foot' + front, ff);
  set('knee' + back, kb);
  set('foot' + back, fb);
}

// Sửa dáng Stand (cổ ở x, y). Trả về true nếu đang đấm liên hoàn
export function poseFlurry(f, pose, x, y, now, elbowAt) {
  if (!flurryOut(f, now)) return false;
  const atk = f.attack;
  poseBarrage(pose, rushOf(f, { x, y }, now), {
    elbowAt, arm: ARM, now, wind: clamp(1 + (now - atk.start) / Math.max(1, atk.windup), 0, 1), rest: seg(now, atk.until, atk.until + BACK),
    legs: (k, kf, ff, kb, fb) => standLegs(pose, atk.dir, k, kf, ff, kb, fb),
  });
  return true;
}

export function drawFlurryBack(g, f, now) {
  if (inFlurry(f, now)) drawBarrageBack(g, rushOf(f, f.standBase(now), now));
}
export function drawFlurryFront(g, f, now) {
  if (f.attack?.flurry && now < f.attack.until + 60) drawBarrageFront(g, rushOf(f, f.standBase(now), now));
}

// Chỗ nắm đấm chạm: một tia chớp trắng dẹt vuông góc cú đấm và một vòng mảnh, gọn, tắt nhanh. fist: { x, y, from }
export function punchImpact(scene, fist, size, tint = 0x4dff7a) {
  const a = Math.atan2(fist.y - fist.from.y, fist.x - fist.from.x);
  const bolt = (g, c, w, l) => {
    g.fillStyle(c, 1);
    g.fillPoints([{ x: 0, y: -l }, { x: w, y: 0 }, { x: 0, y: l }, { x: -w, y: 0 }], true);
    g.fillPoints([{ x: -w, y: 0 }, { x: 0, y: -w * 0.7 }, { x: l * 0.8, y: 0 }, { x: 0, y: w * 0.7 }], true);
  };
  flash(scene, fist.x, fist.y, 7, { duration: 170 }, (g) => {
    g.setRotation(a);
    bolt(g, tint, 11 * size, 46 * size);
    bolt(g, 0xffffff, 6 * size, 36 * size);
  });
  const ring = scene.add.ellipse(fist.x, fist.y, 16, 40).setStrokeStyle(3, 0xffffff, 0.9).setRotation(a).setScale(0.5 * size).setDepth(7);
  scene.tweens.add({ targets: ring, scaleX: 1.2 * size, scaleY: 1.7 * size, alpha: 0, duration: 200, ease: 'Quad.easeOut', onComplete: () => ring.destroy() });
}
