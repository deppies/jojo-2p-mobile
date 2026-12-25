// Mắt của máy (ComAI.js và phần máy trong moves/*.js): đối thủ đang hở hay đang nguy hiểm.
// Chỉ dùng thứ người chơi cũng thấy được trên màn hình (dáng, chiêu đang ra, ô chiêu đang hồi).

import { TUNE as JOSUKE, jailLeft, riding } from './moves/josuke.js';
import { tapShotIn } from './moves/sale.js';

const inBarrage = (f, now) => !!f.attack?.flurry && now < f.attack.until;

// Đối thủ còn đứng hở bao lâu nữa (ms): thu tay sau đòn hụt, chờ hụt, bắn trượt, đang ngắm, đang choáng. 0: không hở
export function openFor(foe, now) {
  if (foe.hp <= 0) return 0;
  if (jailLeft(foe)) return jailLeft(foe); // đang bị nhốt trong tường
  if (foe.gunMode === 'duel' || foe.gunMode === 'answer' || foe.gunMode === 'fan' || foe.gripTarget || foe.castAt) return 0;
  if (foe.attack && now < foe.attack.until) return 0;
  const gun = foe.gunMode === 'eye' && foe.drawFired ? foe.gunUntil : 0;
  const free = Math.max(foe.busyUntil || 0, foe.rootUntil || 0, foe.staggerUntil || 0, gun || 0);
  return Math.max(0, free - now, foe.isStunned(now) || foe.pins.length ? 260 : 0);
}

// Đối thủ đang làm gì phải dè chừng: { key: mỗi lần một số riêng, far: đứng xa ít nhất bấy nhiêu, still: đừng đánh vào, leap: nhảy lúc này }
export function dangerOf(foe, now) {
  if (foe.gunMode === 'duel') return { key: `d${foe.duelAt}`, still: true };
  if (foe.castAt) return { key: `c${foe.castAt}`, far: 9999 };
  // Tap Shot của Sale chốt hướng đúng lúc bắn: nhảy ngay trước đó thì viên đạn bay dưới chân
  const tap = tapShotIn(foe, now);
  if (tap !== null) return { key: `t${foe.kw.shot}`, leap: now + tap - 70, wide: true };
  if (riding(foe) && Math.abs(foe.jo.bike.v) >= JOSUKE.bike.ram) {
    // Xe máy đang lao tới: nhảy qua đầu
    const gap = ((foe.opponent?.x ?? foe.x) - foe.x) * Math.sign(foe.jo.bike.v);
    if (gap > 80 && gap < 285) return { key: `m${foe.jo.bike.no}`, leap: now };
  }
  const atk = foe.attack;
  if (inBarrage(foe, now)) return { key: `f${atk.no}`, far: atk.B.reach + 60 };
  if (atk?.inhale && now < atk.until) return { key: `i${atk.no}`, far: 430 };
  // Star Finger: đâm một đường thẳng đã chốt, lùi không kịp, phải nhảy qua
  if (atk?.finger && now < atk.start) return { key: `s${atk.no}`, leap: atk.start - 190 };
  return null;
}

// Sale đang đấm liên hoàn về phía me: đạn bắn tới bị ghim hết. Ở sau lưng hắn thì bắn được
export const barrageBlocks = (foe, me, now) => !!foe.kw && inBarrage(foe, now) && (me.x - foe.x) * foe.attack.aim.x + (me.torso.position.y - foe.torso.position.y) * foe.attack.aim.y > 0;

// Đá của Sale đang treo ngay trên đầu
export const underRocks = (scene, me) => scene.projectiles.filter((p) => !p.dead && p.kind === 'rubble' && p.pinned && p.owner !== me && Math.abs(p.x - me.x) < p.r + 20 && p.y < me.torso.position.y).length;
