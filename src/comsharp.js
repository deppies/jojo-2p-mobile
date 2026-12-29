// Tài đánh của máy EXPERT (số ở comExpert trong rules.js); chú thích trong mã gọi nó là máy base. ComAI.js gọi; mức khác không dùng.
// Chỉ nhìn thứ người chơi cũng thấy trên màn hình, và phải qua một nhịp phản ứng (react) mới làm.
import { TUNE as RULES } from './rules.js';
import { aiOf, kindOf } from './aisense.js';

const FRAME = 1000 / 60;

// Sau n khung hình nữa thì ở đâu, nếu cứ thế mà đi (đang trên không thì rơi theo trọng lực)
function drift(f, n) {
  const { x, y } = f.torso.position;
  if (f.halted) return { x, y };
  const v = f.torso.velocity;
  const fall = f.isGrounded() ? y : Math.min(y + v.y * n + (RULES.move.gravity * n * n) / 2, f.floorY - 100);
  return { x: Math.max(40, Math.min(f.scene.worldW - 40, x + v.x * n * 0.8)), y: fall };
}

// Đối thủ sẽ ở đâu so với mình sau ms nữa
export function lead(me, foe, ms) {
  const a = drift(me, ms / FRAME);
  const b = drift(foe, ms / FRAME);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const d = Math.hypot(dx, dy) || 1;
  return { d, dx, dy, aim: { x: dx / d, y: dy / d } };
}

// Đánh thường bằng tay lúc này có chắc trúng không. Trả về hướng phải đánh, hay null
export function sureHit(me, foe, now) {
  const b = me.char.basic;
  const span = me.char.basicSpan;
  if (!span) return null;
  const at = lead(me, foe, (b.windup || 0) + 50);
  if (at.d > span * 0.93) return null;
  // Người ở trên cao hay dính sát người thì hay hụt: đợi họ rơi xuống, hay lùi ra một bước
  const { basicBox, basicClose } = aiOf(me);
  const [up, down] = basicBox || [45, 190];
  return at.dy > -up && at.dy < down && (basicClose || at.d > 55) ? at.aim : null;
}

// Vật bay speed điểm mỗi khung, wait ms nữa mới rời tay: ngắm đón đầu
export function leadShot(me, foe, speed, wait) {
  const now = lead(me, foe, wait);
  const at = lead(me, foe, wait + (now.d / speed) * FRAME);
  const dx = at.dx;
  const dy = at.dy + 14; // nòng súng ngang vai, nhắm vào giữa ngực
  const d = Math.hypot(dx, dy) || 1;
  return { x: dx / d, y: dy / d };
}

// Đòn tay đối thủ vừa bắt đầu lấy đà và sắp tới mình: nhảy ra. Trả về { move, jump } hay null
export function slip(ai, me, foe, now, scene) {
  const free = now >= me.busyUntil && now >= me.staggerUntil && !me.isStunned(now) && !me.gripTarget && !me.heldBy;
  if (me.char.gun && me.gunMode) return null;
  // Vật treo sẵn sắp bay tới đúng chỗ mình vừa đứng: bật lên và lao VÀO (lùi ra thì đối thủ cứ đứng xa bắn mãi). Tay súng thì lùi
  const snap = aiOf(foe).snapping?.(foe, now) ?? -1;
  if (snap >= ai.skill.react && free) {
    const s = Math.sign(foe.x - me.x) || 1;
    if (!me.char.gun) return { move: s, jump: me.isGrounded() };
    return { move: (s > 0 ? me.x < 150 : me.x > scene.worldW - 150) ? s : -s, jump: me.isGrounded() };
  }
  const atk = foe.attack;
  if (!atk || atk.no === undefined || now >= atk.until || kindOf(foe).slip === false) return null;
  if (ai.slipNo !== atk.no) {
    ai.slipNo = atk.no;
    ai.slipAt = now + ai.skill.react;
  }
  if (now < ai.slipAt) return null;
  if (!free) return null;
  if (me.attack && now < me.attack.until && me.attack.start <= atk.start) return null; // đòn mình tới trước: cứ đánh
  const dx = foe.x - me.x;
  const side = Math.sign(dx) || 1;
  if (atk.dir && atk.dir === side) return null; // đánh về phía kia
  const dist = Math.abs(dx);
  const reach = atk.flurry ? atk.B.reach + 60 : (foe.char.basicSpan || 130) + 50;
  if (dist > reach) return null;
  const wall = side > 0 ? me.x < 150 : me.x > scene.worldW - 150;
  return { move: wall || dist < 60 ? side : -side, jump: me.isGrounded() };
}

// Đấm liên hoàn lúc này thì lúc nắm đấm ra họ còn trong tầm không
export function sureRush(me, foe, B) {
  const at = lead(me, foe, B.windup + 60);
  return at.d < B.reach - 20 && Math.abs(at.dy) < 110;
}

// Đáng dừng thời gian lúc này không: đối thủ đứng dưới đất, đủ gần để dồn trọn bộ
export const goodStop = (foe, gap) => gap < 480 && foe.isGrounded();
