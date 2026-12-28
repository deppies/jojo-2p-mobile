// Máy trong trận có đồng đội (TEAM BATTLE): đừng đánh nhầm đồng đội, đi chữa đồng đội, đứng yên cho đồng đội chữa.
// ComAI.read gọi. Trận 2 người không có đồng đội nên không chạy gì ở đây. KHÔNG nhắc tên nhân vật hay chiêu riêng: nhân vật biết chữa thì khai ai.help, ai.nursing (đầu src/aisense.js).
// Số chỉnh được: khối `team` trong src/rules.js.
import { TUNE as RULES } from './rules.js';
import { aiOf, dangerOf } from './aisense.js';
import { isFoe, isMate, others } from './sides.js';

const LONG = 250; // chiêu với xa hơn mức này coi như bắn thẳng: trúng người đầu tiên trên đường
const BODY = 70; // cách đường bắn chừng này là dính
const WAIT = 450; // đồng đội đang tới chữa mà còn cách chừng này thì đứng lại đợi (px)
const TRY = 4000; // theo mãi không chữa được thì thôi bấy lâu (ms)

export const matesOf = (f) => others(f).filter((q) => isMate(f, q) && q.hp > 0);

// Ra đòn bây giờ thì đồng đội nào ăn trước đối thủ; không ai thì null. kind: 'basic' | 'special'
export function mateInWay(me, foe, mates, kind) {
  const sp = me.special;
  if (kind === 'special' && (!sp || sp.aimless)) return null;
  const ray = kind === 'basic' ? me.char.basic.kind === 'shot' : (sp.range || 0) > LONG;
  const from = me.puc?.out && !me.puc.out.home ? me.puc.out : me.torso.position; // đang lái Stand thì đòn ra từ Stand
  const [fx, fy] = [foe.torso.position.x - from.x, foe.torso.position.y - from.y];
  const d = Math.hypot(fx, fy) || 1;
  // Xét cả chỗ đồng đội sẽ tới lúc đòn ra khỏi tay
  const at = (q, n) => {
    const v = q.torso.velocity;
    const [x, y] = [q.x + v.x * n - from.x, q.torso.position.y - from.y];
    const along = (x * fx + y * fy) / d;
    const off = Math.abs(x * fy - y * fx) / d;
    if (along < -30 || along > d) return false;
    return ray ? off < BODY : Math.abs(along) + off * 3 < d; // đòn tay: như sides.js onLine, nhưng chặt hơn (không cộng aside)
  };
  return mates.find((q) => at(q, 0) || at(q, 7) || at(q, 14)) || null;
}

// Đồng đội cần chữa nhất mà tới được. can(q): nhân vật tự xét thêm
export function neediest(me, foe, now, can = () => true) {
  const B = RULES.team;
  const list = matesOf(me).filter((q) => (q.hp < q.maxHp * B.careHp || q.lost.length > 0) && q.lay === me.lay && Math.abs(q.x - me.x) < B.careFar
    && Math.abs(q.torso.position.y - me.torso.position.y) < 90 && !q.halted && !q.heldBy && Math.abs(foe.x - me.x) > B.careSafe
    && !dangerOf(q, now, me)?.still && can(q)); // still: đang chờ phản đòn, đấm vào là bị phản
  return list.reduce((a, q) => (!a || q.hp / q.maxHp < a.hp / a.maxHp ? q : a), null);
}

const threat = (com, me, foe, now, scene) => !!com.wary(foe, now, me) || !!scene.stage.advise(me)
  || (foe.attack && now < foe.attack.until && Math.abs(foe.x - me.x) < 260)
  || scene.projectiles.some((p) => isFoe(p.owner, me) && !p.pinned && !p.harmless && !p.dead && Math.abs(me.x - p.x) < 420 && (me.x - p.x) * p.vx > 0);

const blank = () => ({ move: 0, jump: false, drop: false, basic: false, special: false, cycle: false, aim: null, dragging: false });

// Việc với đồng đội ở khung này: trả về phím phải bấm, hay null (đánh như thường). com.job: đang đi chữa ai
export function teamwork(com, me, foe, mates, now, scene) {
  const busy = me.isStunned(now) || now < me.busyUntil || now < me.staggerUntil || me.gripTarget || me.heldBy || me.gunMode || (me.attack && now < (me.attack.end || me.attack.until));
  const old = com.job;
  com.job = null;
  if (scene.stop || scene.over || foe.hp <= 0 || busy || threat(com, me, foe, now, scene)) return null;
  // { to: chữa ai, near: vào gần bấy nhiêu, slot: chiêu ở ô nào (không có: đánh thường), odds, ready: gọi ngay trước khi bấm }
  const job = now >= (com.jobOff || 0) ? aiOf(me).help?.(me, foe, now, scene) : null;
  if (job) {
    job.from = old && old.to === job.to ? old.from : now;
    if (now - job.from > TRY) com.jobOff = now + TRY;
    else return doJob(com, me, job, now, scene);
  }
  // Có người đang chữa cho mình, hay đang chạy tới để chữa: đứng yên
  const nurse = mates.find((q) => aiOf(q).nursing?.(q, me, now) || (scene.ais[q.seat]?.job?.to === me && Math.abs(q.x - me.x) < WAIT));
  return nurse && me.isGrounded() ? blank() : null;
}

function doJob(com, me, job, now, scene) {
  const out = blank();
  const q = job.to;
  com.job = job;
  com.chargeStart = -1;
  const dx = q.x - me.x;
  if (Math.abs(dx) > job.near) out.move = Math.sign(dx);
  if (job.slot !== undefined && job.slot !== me.slot) {
    if (now >= com.nextCycle) {
      out.cycle = true;
      com.nextCycle = now + 130 + Math.random() * 120;
    }
  } else if (!out.move && me.isGrounded() && Math.random() < (job.odds ?? 0.2)) {
    job.ready?.();
    out.aim = me.aimAt(q);
    out[job.slot === undefined ? 'basic' : 'special'] = true;
    com.nursed = q; // loạt đấm thì cứ theo người này tới hết đòn
  }
  com.travel(out, me, now, scene);
  return out;
}

// Phím vừa nghĩ ra mà trúng đồng đội trước: thôi, bước qua chỗ khác đã
export function holdFire(com, out, me, foe, mates, now, next) {
  if ((!out.basic && !out.special) || me.gripTarget || me.scene.stop) return;
  const hit = mateInWay(me, foe, mates, out.special ? 'special' : 'basic');
  if (!hit || aiOf(me).healing?.(me)) return;
  out.basic = out.special = false;
  com.nextAttack = next;
  const side = Math.sign(foe.x - me.x) || 1;
  if (!me.gunMode && Math.abs(foe.x - me.x) > 60) out.move = side; // đi vượt lên trước đồng đội
}
