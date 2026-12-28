// Chỗ đặt chân ngoài mặt đất và bục: đứng trên đầu người khác, đứng ở mép (người dùng chốt 2026-12-27: đáp lên đầu thì đứng vững trên đó, không được nhão ra).
// Ragdoll chỉ giữ được dáng khi bàn chân có chỗ tựa (Fighter.isGrounded), nên mọi chỗ tựa phải khai ở đây rồi Fighter.groundAt hỏi tới:
//   f.perch: đang đứng trên đầu người khác, f.perchOn: seat của họ (được lưu để Mandom tua). f.perchOff: tới lúc này chưa bám lại vào đầu họ
//   f.edge: đang đứng ở mép, chân hụt ra ngoài coi như vẫn chạm độ cao này (null: không)
//   f.propped: người mắc kẹt trên mép hay trên người khác mà chân không chạm gì: giữ dáng thẳng trong lúc trượt ra
import { nearest, others, who } from './sides.js';
import Phaser from 'phaser';
import { TUNE as R } from './rules.js';
import { FALL_Y } from './terrain.js';
import { crawling } from './limbs.js';
import { isFlying } from './flight.js';
import { riding } from './moves/josuke.js';

const M = Phaser.Physics.Matter.Matter;
const HEAD = 17; // bán kính đầu
const LOW = 70; // đầu họ cách mặt đất chưa tới mức này (đang nằm, đang bò): không đứng lên được, bước xuyên qua
export const FOOT_STATE = ['perch', 'perchOn'];
export const FOOT_TIMERS = ['perchOff'];

export function newFooting(f) {
  Object.assign(f, { perch: false, perchOn: -1, perchOff: 0, perchAt: null, edge: null, propped: false, snagFrom: 0 });
}

// Người f đang đứng trên đầu; chưa đứng thì người ở gần nhất theo chiều ngang (cùng phe hay khác phe đều đỡ được chân)
export const below = (f) => (f.perch && who(f.scene, f.perchOn)) || nearest(others(f), f.x);
const headTop = (o) => o.head.position.y - HEAD;

// Độ cao bàn chân foot tựa được, raw: mặt đất hay bục ở đó
export function footTop(f, foot, raw) {
  if (f.perch) return Math.min(raw, headTop(below(f)));
  return f.edge !== null && raw > f.edge + 30 && foot.y < f.edge + 26 ? f.edge : raw;
}

// Gạt xuống lúc đang đứng trên đầu: tụt xuống, xuyên qua người họ
export function dropOff(f, now) {
  if (!f.perch) return;
  f.perch = false;
  f.perchOff = now + 420;
  f.looseUntil = Math.max(f.looseUntil, now + 420);
}

// Fighter.update gọi mỗi khung, trước khi xét chân có chạm đất không
export function stepFooting(f, input, now, limp) {
  f.edge = null;
  f.propped = false;
  const busy = limp || f.hp <= 0 || isFlying(f) || f.heldBy || f.gripTarget || now < f.climbUntil;
  stepPerch(f, now, busy, input);
  if (busy || f.perch || crawling(f)) {
    f.snagFrom = 0;
    return;
  }
  if (parting(f, now)) return;
  stepEdge(f, input, now);
  stepSnag(f, now);
}

// Vừa tụt khỏi đầu họ: còn lồng vào nhau thì dạt sang bên cho tách hẳn rồi mới va chạm lại
function parting(f, now) {
  const o = below(f);
  if (!o || !f.perchOff || now > f.perchOff + 500) return false;
  const dx = f.x - o.x;
  if (Math.abs(dx) > 46 || Math.abs(f.torso.position.y - o.torso.position.y) > 190) return false;
  f.looseUntil = Math.max(f.looseUntil, now + 60);
  slide(f, Math.sign(Math.round(dx)) || f.face, R.footing.slip + 1);
  return true;
}

function stepPerch(f, now, busy, input) {
  const o = below(f);
  const was = f.perch;
  f.perch = false;
  f.perchOn = o ? o.seat : -1;
  if (!o || o.lay !== f.lay || busy || now < f.perchOff || o.heldBy || o.perch || riding(o) || isFlying(o)) return void leave(f, was, now);
  const T = f.torso;
  const top = headTop(o);
  const feet = Math.max(f.foot(f.lLegL).y, f.foot(f.lLegR).y);
  const dx = Math.abs(T.position.x - o.head.position.x);
  const wide = R.footing.head;
  if (f.scene.terrain.h(o.x) - top < LOW || o.floorY - top < LOW) {
    if (dx < 70 && T.position.y < top - 10) f.looseUntil = Math.max(f.looseUntil, now + 90); // họ đang nằm: không vấp lên người họ
    return void leave(f, was, now);
  }
  const vy = T.velocity.y - o.torso.velocity.y;
  f.perch = was
    ? dx < wide + 10 && feet > top - 46 && feet < top + 50 && !(now < f.jumpAt + 200 && T.velocity.y < 0)
    : dx < wide && vy > -1 && feet > top - 16 && feet < top + 30 + Math.max(0, vy) && T.position.y < top - 30;
  if (!f.perch) return void leave(f, was, now);
  // Đi theo người ở dưới
  const at = { x: o.head.position.x, y: top };
  if (was && f.perchAt) {
    const [mx, my] = [at.x - f.perchAt.x, at.y - f.perchAt.y];
    if (Math.abs(mx) < 40 && Math.abs(my) < 40) f.shift(mx, my);
  }
  f.perchAt = at;
  if (!input?.move && f.isGrounded()) f.shift((at.x - T.position.x) * 0.08, 0); // đứng lệch thì nhích dần về giữa đầu
}
// Vừa rời khỏi đầu họ: một thoáng chưa va vào người họ, để rơi gọn xuống bên cạnh
function leave(f, was, now) {
  f.perchAt = null;
  if (was) f.looseUntil = Math.max(f.looseUntil, now + 200);
}

// Trượt cả người sang phía dir, không chậm hơn v
function slide(f, dir, v, up = 0) {
  for (const p of f.parts) M.Body.setVelocity(p, { x: dir > 0 ? Math.max(p.velocity.x, v) : Math.min(p.velocity.x, -v), y: up ? Math.min(p.velocity.y, -up) : p.velocity.y });
}

// Một chân còn chạm, chân kia hụt ra ngoài mép
function stepEdge(f, input, now) {
  if (f.torso.velocity.y < -3) return; // đang nhảy lên
  const t = f.scene.terrain;
  const [a, b] = [f.lLegL, f.lLegR].map((leg) => {
    const p = f.foot(leg);
    const top = t.topUnder(f, p.x, p.y, leg.velocity.y);
    return { x: p.x, top, on: p.y > top - 10 };
  });
  if (a.on === b.on) return;
  const [on, off] = a.on ? [a, b] : [b, a];
  if (off.top < on.top + 30) return; // chỉ là dốc hay gờ thấp
  const x = f.torso.position.x;
  const side = Math.sign(off.x - on.x) || Math.sign(x - on.x) || 1;
  const under = t.topUnder(f, x - side * R.footing.hang, on.top, 0);
  const still = now < f.busyUntil || now < f.rootUntil || now < f.staggerUntil; // đang ra đòn: đừng trượt giữa chừng
  if (under < on.top + 30 || still) {
    f.edge = on.top;
    return;
  }
  // Thân đã ra khỏi mép: trượt hẳn ra rồi rơi. Dưới là vực thì kéo vào lại
  const dir = t.h(x) > FALL_Y ? -side : side;
  if (Math.sign(input?.move || 0) !== -dir) slide(f, dir, R.footing.slip);
}

// Người mắc trên mép hay trên người khác, hai chân đều không chạm gì: trượt ra phía trống
function stepSnag(f, now) {
  const stuck = Math.abs(f.torso.velocity.y) < 0.8 && now > f.jumpAt + 200 && !f.pins.length && now >= f.stuckUntil && !f.isGrounded();
  if (!stuck) {
    f.snagFrom = 0;
    return;
  }
  if (!f.snagFrom || f.snagFrom > now) f.snagFrom = now;
  if (now - f.snagFrom < R.footing.snag) return;
  f.propped = true;
  const t = f.scene.terrain;
  const o = below(f);
  const [x, y] = [f.x, f.torso.position.y];
  const [l, r] = [t.h(x - 34), t.h(x + 34)];
  if (o && Math.abs(o.x - x) < 70 && Math.abs(o.torso.position.y - y) < 170) {
    f.looseUntil = Math.max(f.looseUntil, now + 200);
    slide(f, Math.sign(x - o.x) || f.face, R.footing.slip);
  } else if (Math.abs(l - r) > 20) {
    const low = r > l ? 1 : -1;
    const pit = Math.max(l, r) > FALL_Y;
    slide(f, pit ? -low : low, R.footing.slip, pit ? 5 : 0);
  }
}
