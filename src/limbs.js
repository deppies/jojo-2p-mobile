// Mất tay chân (Erase của Okuyasu quẹt trúng người) và nằm bẹp dưới đất (Stomp Rush). Luật: design/chi-tiet/okuyasu.md.
// f.lost: mảng tên các phần đã mất ('aL', 'aR' tay; 'lL', 'lR' chân), giữ tới hết trận, theo cơ thể (Chariot Requiem tráo xác thì ở lại với xác).
// Lấy lại bằng Self Heal của Giorno, hay Mandom tua về trước đó. Mỗi lần đổi là một mảng mới, không sửa mảng cũ (bản lưu để tua giữ chung mảng).
// Số cân bằng: khối limbs trong src/rules.js.
import Phaser from 'phaser';
import { TUNE as R } from './rules.js';
import { sfx } from './audio/sfx.js';
import { bleed } from './blood.js';
import { slotOpen } from './discs.js';

const M = Phaser.Physics.Matter.Matter;
const { Clamp } = Phaser.Math;
const ALL = ['aL', 'aR', 'lL', 'lR'];
const NAMES = { a: 'ARM', l: 'LEG' };

export const LIMB_STATE = ['lost'];
export const LIMB_TIMERS = ['downUntil'];

export function newLimbs(f) {
  f.lost = [];
  f.downUntil = 0; // đang nằm dưới đất tới lúc này
}

export const hasLimb = (f, k) => !f.lost.includes(k);
export const armsOf = (f) => 2 - f.lost.filter((k) => k[0] === 'a').length;
export const legsOf = (f) => 2 - f.lost.filter((k) => k[0] === 'l').length;
export const crawling = (f) => legsOf(f) === 0 && f.hp > 0 && !f.mods.wolf; // đang hoá sói thì chạy như sói

// ---------- Mất, mọc lại ----------
// Quẹt trúng: mất ngẫu nhiên một tay hay một chân còn lại
export function loseLimb(f, now) {
  const left = ALL.filter((k) => hasLimb(f, k));
  if (!left.length) return;
  const k = left[Math.floor(Math.random() * left.length)];
  const { scene } = f;
  const p = f.pose();
  const at = p[(k[0] === 'a' ? 'elbow' : 'knee') + k[1]];
  f.lost = [...f.lost, k];
  if (f.hp > 0) scene.popText(f, `${NAMES[k[0]]} ERASED!`, '#9fd8ff');
  scene.burst(at.x, at.y, 22, 0xbfe6ff);
  bleed(scene, at.x, at.y, f.face * -0.5, -0.3, R.limbs.blood);
  sfx(scene, 'limb_lost', at.x);
}

// Mọc lại phần mất sau cùng. Trả về false nếu còn đủ
export function growLimb(f) {
  if (!f.lost.length) return false;
  const k = f.lost[f.lost.length - 1];
  f.lost = f.lost.slice(0, -1);
  const at = f.pose()[(k[0] === 'a' ? 'hand' : 'foot') + k[1]];
  f.scene.burst(at.x, at.y, 20, 0x8aff9a);
  f.scene.popText(f, `${NAMES[k[0]]} RESTORED!`, '#8aff9a');
  sfx(f.scene, 'limb_back', at.x);
  return true;
}

// ---------- Còn dùng được chiêu nào ----------
// Mỗi nhân vật: chiêu thường và từng ô cần gì. 'a': ít nhất một tay; 'l': ít nhất một chân; 'aR': đúng tay phải; '': không cần
const NEED = {
  westwood: ['a', 'a', 'l', '', ''], // Planet Waves gọi thiên thạch, không dùng tay của Westwood
  sale: ['a', 'a', 'a', 'a', 'a'],
  ringo: ['a', 'a', 'a', 'a', 'a'],
  jotaro: ['a', 'a', 'a', '', ''],
  dio: ['a', 'a', 'a', '', ''],
  josuke: ['a', 'a', 'a', 'a', 'a'],
  giorno: ['a', 'a', 'a', 'a', ''], // ô 4: còn Self Heal để mọc lại tay
  okuyasu: ['a', 'a', 'aR', 'aR', 'l'],
  pucci: ['a', 'a', 'a', '', 'a'], // ô 3: Melting Illusion, Self Inversion
};
function has(f, need) {
  if (!need || !f.lost.length) return true;
  return need === 'a' ? armsOf(f) > 0 : need === 'l' ? legsOf(f) > 0 : hasLimb(f, need);
}
export const canBasic = (f) => has(f, NEED[f.char.id]?.[0]);
export const canSpecial = (f, i) => has(f, NEED[f.char.id]?.[i + 1]) && slotOpen(f, i); // slotOpen: Whitesnake lấy mất đĩa thì chiêu nào còn dùng được

// Tay dùng để đánh: tay muốn dùng mất rồi thì đổi tay kia
export const armLeft = (f, want) => (hasLimb(f, 'a' + want) || armsOf(f) === 0 ? want : want === 'R' ? 'L' : 'R');

// Sát thương đòn dùng tay: mất một tay thì yếu đi. Đòn chân, thiên thạch, xe máy, đòn bị dội lại thì không
export const armPower = (f) => (armsOf(f) === 1 ? R.limbs.arm : 1);
export function weaken(f, atk) {
  if (f.lost.length === 0 || atk.noEcho || atk.kick || atk.legs || atk.meteor || atk.armless || !atk.damage) return atk;
  const k = armPower(f);
  return k === 1 ? atk : { ...atk, damage: Math.round(atk.damage * k * 10) / 10 };
}

// ---------- Đi đứng ----------
export function legSpeed(f) {
  if (f.mods.wolf) return 1;
  const n = legsOf(f);
  return n === 2 ? 1 : n === 1 ? R.limbs.hop : R.limbs.crawl;
}

// Thân sát đất: đang bò, đang nằm. Bàn chân lúc đó không ở dưới người nên xét theo thân
export const prone = (f, now) => now < f.downUntil || crawling(f);
export function proneGrounded(f) {
  const T = f.torso.position;
  return T.y > f.scene.terrain.topUnder(f, T.x, T.y + 12, f.torso.velocity.y) - 34;
}

// Dáng đứng, nhảy lò cò, bò: cùng kiểu với stance trong Fighter.update (góc chân: đùi trước, cẳng trước, đùi sau, cẳng sau)
export function limbStance(f, now, moving) {
  if (!f.lost.length || f.mods.wolf) return null;
  const n = legsOf(f);
  if (n === 2) return null;
  if (n === 0) return { lean: 1.45, low: 86, legs: [1.42, 1.42, 1.42, 1.42], k: 0.45 };
  const front = !hasLimb(f, 'l' + (f.face > 0 ? 'L' : 'R')); // chân còn lại là chân trước
  const t = moving ? ((now % R.limbs.hopMs) / R.limbs.hopMs) * Math.PI * 2 : -Math.PI / 2;
  const h = moving ? Math.sin(t) : 0; // 1: đang nhún lên, -1: khuỵu xuống
  const bend = 0.22 - 0.2 * h;
  const stand = [-bend, bend * 1.3];
  const gone = [-0.35 - 0.25 * h, 0.5];
  return { lean: moving ? 0.16 - 0.08 * h : 0.05, low: moving ? 6 - 12 * h : 3, legs: front ? [...stand, ...gone] : [...gone, ...stand], k: 0.35 };
}

// Đang bò: hai tay thay nhau với tới trước kéo người đi
export function limbHand(f, s, now, moving) {
  if (!crawling(f) || !f.isGrounded()) return null;
  const sh = f.shoulder();
  const w = moving ? Math.sin(now / 150 + (s === 'L' ? 0 : Math.PI)) : s === 'L' ? 0.4 : -0.2;
  return { x: sh.x + f.face * (30 + 22 * w), y: sh.y + 16 - 8 * Math.max(0, w) };
}

// Nằm ngửa dưới đất (Fighter.update gọi lúc đang choáng)
export function lieDown(f) {
  const d = f.face;
  const T = f.torso;
  const ground = f.scene.terrain.topUnder(f, T.position.x, T.position.y + 8, T.velocity.y);
  if (ground - T.position.y < 60) M.Body.setVelocity(T, { x: T.velocity.x * 0.75, y: Clamp((ground - 13 - T.position.y) * 0.3, -7, 9) });
  f.spring(T, -d * 1.5, 0.2, 0.6);
  f.spring(f.head, -d * 1.4, 0.2, 0.6);
  for (const s of ['L', 'R']) {
    const o = s === 'L' ? 0.14 : -0.14;
    f.spring(f['uLeg' + s], -d * 1.62 + o, 0.2, 0.6);
    f.spring(f['lLeg' + s], -d * 1.4 + o, 0.2, 0.6);
    f.spring(f['uArm' + s], -d * 1.2 + o * 2, 0.14, 0.7);
    f.spring(f['lArm' + s], -d * 1.5 + o * 2, 0.14, 0.7);
  }
}

// ---------- Hình ----------
// Gắn vào tư thế những phần đã mất (src/cutrig.js vẽ thành mỏm cụt).
// Đang ra đòn mà tay đang vươn là tay đã mất thì đổi hai tay cho nhau: người chỉ còn một tay đánh bằng tay đó
export function lostPose(f, pose, striking) {
  if (!f.lost.length) return pose;
  if (striking && armsOf(f) === 1) {
    const s = hasLimb(f, 'aL') ? 'L' : 'R';
    const g = s === 'L' ? 'R' : 'L';
    const far = (k) => Math.hypot(pose['hand' + k].x - pose.neck.x, pose['hand' + k].y - pose.neck.y);
    if (far(g) > far(s)) {
      [pose.handL, pose.handR] = [pose.handR, pose.handL];
      [pose.elbowL, pose.elbowR] = [pose.elbowR, pose.elbowL];
    }
  }
  pose.lost = f.lost;
  return pose;
}
