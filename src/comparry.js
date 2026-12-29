// Máy đỡ vật bay: thấy vật sắp bay trúng mình thì đánh thường, hay đấm liên hoàn, để đánh bật nó (Sale thì ghim lại). Dùng chung cho mọi nhân vật.
// Đấm thường đỡ được: basic.ora (src/deflect.js) và basic.kinetic (GameScene.punchShots). Đấm liên hoàn đỡ được: chiêu khai blocks: true.
// ComAI.think gọi mỗi khung; chỉ dùng thứ người chơi cũng thấy, phải qua một nhịp phản ứng (react), và có lúc không kịp nghĩ ra (parry trong rules.js).
import { aiOf } from './aisense.js';
import { standless } from './discs.js';
import { inFlurry } from './flurry.js';
import { isFoe, others } from './sides.js';

const FRAME = 1000 / 60;
const SEE = 60; // nhìn trước đường bay bấy nhiêu khung hình
const BODY = 42; // đường bay cách ngực bấy nhiêu (cộng cỡ vật) là sắp trúng người
const QUICK = 0.7; // đang chờ sẵn nên phản ứng nhanh hơn bình thường: nhân react với bấy nhiêu
const HEAVY = 15; // từ bấy nhiêu sát thương mới đáng đem đấm liên hoàn ra đỡ

// Chỗ của vật sau k khung nữa. wait: viên còn trong nòng, bấy nhiêu khung nữa mới rời súng (ai.muzzle)
const at = (p, k) => {
  const t = Math.max(0, k - (p.wait || 0));
  return { x: p.x + p.vx * t, y: p.y + p.vy * t + (p.gravity || 0) * t * t * 0.5 };
};

// Bao nhiêu khung nữa thì vật bay trúng người; -1: không trúng
function hitIn(me, p) {
  const o = me.torso.position;
  const v = me.torso.velocity;
  const step = Math.max(0.5, Math.min(3, 30 / (Math.hypot(p.vx, p.vy) || 1)));
  for (let k = p.wait || 0; k < SEE; k += step) {
    const q = at(p, k);
    if (Math.hypot(q.x - o.x - v.x * Math.min(k, 12) * 0.6, (q.y - o.y) * 0.6) < BODY + p.r) return k;
  }
  return -1;
}

// Trả về true nếu khung này máy lo việc đỡ (đã ghi vào out)
export function parry(ai, me, now, scene, out) {
  const busy = now < me.busyUntil || now < me.staggerUntil || me.isStunned(now) || me.heldBy || me.gripTarget || me.halted;
  const rushing = inFlurry(me, now) && me.attack.flurry;
  if ((busy && !rushing) || standless(me)) return false;
  const { basic, specials } = me.char;
  const slot = specials.findIndex((s) => s.blocks);
  const fist = basic.ora || basic.kinetic;
  if (!fist && slot < 0) return false;

  let first = null;
  let when = SEE;
  let sum = 0;
  let count = 0;
  const aimed = others(me).flatMap((f) => (isFoe(f, me) && aiOf(f).muzzle?.(f, now)) || []); // súng đang giơ, sắp nổ
  for (const p of [...scene.projectiles, ...aimed]) {
    if (p.dead || p.alive || p.pinned || p.falling || p.harmless || !(isFoe(p.owner, me) || p.rain)) continue;
    const o = me.torso.position;
    if ((o.x - p.x) * p.vx + (o.y - p.y) * p.vy <= 0) continue; // đang bay ra xa
    const k = hitIn(me, p);
    if (k < 0) continue;
    count += 1;
    sum += p.damage || 0;
    if (k < when) [first, when] = [p, k];
  }
  if (!first) return false;
  if (!ai.shots.has(first.id)) {
    // Mỗi vật chỉ nghĩ một lần; cả chùm bay cùng lúc (dao, đá), hay viên đạn vừa rời khẩu súng đang giơ, thì nghĩ chung
    const same = now - ai.shotAt < 300;
    if (!same) {
      ai.shotYes = Math.random() < ai.skill.parry;
      ai.shotFrom = now;
    }
    ai.shotAt = now;
    if (ai.shots.size > 60) ai.shots.clear();
    ai.shots.set(first.id, { yes: ai.shotYes, from: ai.shotFrom });
  }
  const seen = ai.shots.get(first.id);
  if (!seen.yes || now - seen.from < ai.skill.react * QUICK) return false;

  const T = me.torso.position;
  const aimAt = (k) => {
    let q = at(first, Math.max(0, k));
    // Sát người quá thì hướng rối: lùi về chỗ nó còn cách một quãng tay
    for (let j = k; j > 0 && Math.hypot(q.x - T.x, q.y - T.y + 28) < 80; j -= 1) q = at(first, j);
    const [x, y] = [q.x - T.x, q.y - T.y + 28];
    const d = Math.hypot(x, y) || 1;
    return { x: x / d, y: y / d, d };
  };
  if (rushing) {
    ai.guard = aimAt(1); // đang đấm liên hoàn: xoay loạt đấm về phía vật bay
    return false;
  }
  const ready = slot >= 0 && me.specialReady(now, slot) >= 1;
  const many = count > 1 && sum >= HEAVY;
  if (fist && !(many && ready) && me.basicReady(now) >= 1 && now >= me.cooldownUntil) {
    const lead = (basic.windup || 0) / FRAME;
    if (when < lead + 4) return false; // không kịp nữa: tay chưa vươn ra
    // Lúc nắm đấm vươn ra thì vật phải vừa tới trong tầm tay
    const hit = aimAt(Math.min(lead + 3, Math.max(lead, when - 1)));
    if (hit.d > (me.char.basicSpan || 180) * 0.85 + first.r) return false;
    out.basic = true;
    ai.guard = hit;
    return true;
  }
  if (!ready || sum < HEAVY) return false;
  const lead = (specials[slot].tune.windup || 0) / FRAME;
  if (when < lead || when > lead + 22) return false;
  if (me.slot !== slot) {
    if (now >= ai.nextCycle) {
      out.cycle = true;
      ai.nextCycle = now + 100;
    }
    return true;
  }
  out.special = true;
  out.held = false; // ô có bản giữ nút (Judge, Erase Rush): bấm nhanh
  ai.guard = aimAt(lead);
  return true;
}
