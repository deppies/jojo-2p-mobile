// Hai bên đánh vào nhau: CLASH. Đấm thường: hai nắm đấm chạm nhau rồi cả hai bật ra. Đấm liên hoàn: hai loạt đấm chạm nhau tới hết loạt, không ai mất máu, đứng gần quá thì bị đẩy ra, không ai tiến sát được, cú cuối cả hai bật lùi.
// Tư liệu (cảnh ORA ORA với MUDA MUDA): design/ghi-chu/dam-lien-hoan.md.
// Trạng thái nằm trong f.attack nên Mandom tua được: meet { x, y } chỗ hai nắm đấm gặp nhau, meetAt lúc chạm, met: đã chạm; versus { x, y, at }: đang đấm liên hoàn chạm nhau.
import Phaser from 'phaser';
import { flash, starShape } from './barrage.js';
import { mix, out3, punchImpact, seg, unit } from './flurry.js';
import { wallBetween } from './moves/josuke.js';
import { sfx } from './audio/sfx.js';
import { TUNE as R } from './rules.js';

const { Body } = Phaser.Physics.Matter.Matter;
const CD_MS = 4000; // vừa CLASH đấm thường xong thì bấy lâu sau mới CLASH lại được
const SAME_MS = 80; // hai cú đấm thường ra cách nhau không quá bấy nhiêu thì CLASH
const REACH_MS = 45; // từ lúc cả hai cùng ra tay tới lúc hai nắm đấm chạm nhau
const HOLD_MS = 150; // chạm rồi cả trận khựng lại bấy lâu, hai nắm đấm ghì vào nhau
const EARLY_MS = 160; // một bên đã đấm liên hoàn, bên kia còn bấy lâu nữa mới ra cú đầu thì cũng CLASH
const FIST = 7; // bán kính nắm đấm: mỗi bên dừng cách chỗ chạm bấy nhiêu
// Hai loạt đấm: cách nhau tối đa bằng tổng hai tầm đấm. Phải xa hơn tầm loạt đấm chạm Stand đối thủ (khoảng 260), nếu không thì cả hai trúng nhau, choáng tại chỗ và không vào tới tầm CLASH được

const chest = (f) => ({ x: f.torso.position.x, y: f.torso.position.y - 28 });
// Hai người đang đánh thẳng về phía nhau, không có tường chắn
function faceOff(scene, a, b, far) {
  const [p, q] = [chest(a), chest(b)];
  const d = Math.hypot(q.x - p.x, q.y - p.y);
  const u = unit(q.x - p.x, q.y - p.y);
  const toward = (f, s) => (f.attack.aim.x * u.x + f.attack.aim.y * u.y) * s > 0.75;
  return d < far && toward(a, 1) && toward(b, -1) && !wallBetween(scene, a, b) ? { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 } : null;
}

// Ai đang CLASH với người khác thì để yên cho xong: attack.mate là seat của người đang đấm chạm với mình
const taken = (f, o) => !!(f.attack?.meet || f.attack?.versus) && f.attack.mate !== o.seat;

// GameScene.checkStandHits gọi mỗi khung cho từng cặp khác phe, trước khi xét trúng
export function stepClash(scene, a, b, now) {
  if (taken(a, b) || taken(b, a)) return;
  punches(scene, a, b, now);
  rushes(scene, a, b, now);
}

// ---------- Đấm thường ----------
const punching = (f, now) => {
  const k = f.attack;
  return !f.halted && k?.basic && k.melee && !k.spent && !k.boom && now < k.until;
};

function punches(scene, a, b, now) {
  const [p, q] = [a.attack, b.attack];
  if (p?.meet || q?.meet) {
    if (!p?.meet || !q?.meet || a.halted || b.halted) {
      // Một bên bị cắt ngang trước khi chạm: cú kia đánh tiếp như thường
      for (const k of [p, q]) if (k?.meet) k.meet = null;
    } else if (p.met) part(scene, a, b, now);
    else if (now >= p.meetAt) touch(scene, a, b);
    return;
  }
  if (now < scene.clashAt || !punching(a, now) || !punching(b, now)) return;
  if (Math.abs(p.start - q.start) > SAME_MS || now < Math.min(p.start, q.start)) return;
  const at = faceOff(scene, a, b, ((a.char.basicSpan || 180) + (b.char.basicSpan || 180)) * 0.85);
  if (!at) return;
  const meetAt = Math.max(now, p.start, q.start) + REACH_MS;
  for (const f of [a, b]) {
    const c = chest(f);
    Object.assign(f.attack, { mate: f === a ? b.seat : a.seat, meet: at, meetAt, met: false, spot: null, aim: unit(at.x - c.x, at.y - c.y), until: Math.max(f.attack.until, meetAt + 100) });
  }
}

// Đường đi của nắm đấm và thân Stand lúc sắp chạm nhau (Fighter.standPunch gọi). sh: vai lúc Stand chưa lao
export function meetPlan(atk, sh, now, arm) {
  const { meet, meetAt, start, aim: u } = atk;
  const k = out3(seg(now, start, meetAt));
  const fist = mix({ x: sh.x + u.x * 26, y: sh.y + u.y * 26 }, { x: meet.x - u.x * FIST, y: meet.y - u.y * FIST }, k);
  const long = arm * (0.45 + 0.55 * k);
  const shoulder = { x: fist.x - u.x * long, y: fist.y - u.y * long };
  return { fist, shoulder, dash: { x: shoulder.x - sh.x, y: shoulder.y - sh.y }, ext: k };
}

// Hai nắm đấm chạm nhau: chớp, sóng xung kích toả ra hai phía, cả trận khựng lại
function touch(scene, a, b) {
  const at = a.attack.meet;
  a.attack.met = b.attack.met = true;
  boom(scene, at, a, b, 1.7);
  scene.popText(a, 'CLASH!', '#ffffff');
  sfx(scene, 'clash', at.x);
  scene.cameras.main.shake(170, 0.011);
  scene.hitstop(HOLD_MS);
}

// Hết khựng: cả hai bật lùi, không ai mất máu
function part(scene, a, b, now) {
  scene.clashAt = now + CD_MS;
  const side = Math.sign(b.x - a.x) || 1;
  for (const [f, s] of [[a, -side], [b, side]]) {
    f.attack = null;
    f.staggerUntil = f.cooldownUntil = now + 160;
    f.launch(s * 9, -2);
  }
}

// ---------- Đấm liên hoàn ----------
// Hai loạt đấm đang chạm nhau, Stand chắn ở giữa: không ai tiến sát được, lùi thì được. Fighter.update bỏ phần joystick đẩy về phía đối thủ
export function holdOff(f, input, now) {
  const atk = f.attack;
  if (!atk?.versus || now >= atk.until || !input?.move) return input;
  return input.move * (f.opponent.x - f.x) > 0 ? { ...input, move: 0 } : input;
}
// Lực đẩy của hai loạt đấm: lùi ít nhất với tốc độ v (0: chỉ chặn đà chạy, đà nhảy về phía đối thủ). side: phía đối thủ
function repel(f, side, v, vy) {
  if (f.torso.isStatic || f.frozenUntil || (vy === undefined && f.torso.velocity.x * -side >= v)) return;
  for (const p of f.parts) if (!p.isStatic) Body.setVelocity(p, { x: -side * v, y: vy ?? p.velocity.y });
}

function rushes(scene, a, b, now) {
  const [p, q] = [a.attack, b.attack];
  const live = (f) => !f.halted && !!f.attack?.flurry && now >= f.attack.start && now < f.attack.until;
  // Loạt kia sắp ra tay (lấy đà gần xong): vào CLASH luôn, không thì bên ra sau một khung hình cũng ăn một cú trước
  const soon = (f) => live(f) || (!f.halted && !!f.attack?.flurry && now >= f.attack.start - EARLY_MS && now < f.attack.until);
  const at = (live(a) && soon(b)) || (live(b) && soon(a)) ? faceOff(scene, a, b, (p.B.reach + q.B.reach) * 0.85) : null;
  if (!at) {
    for (const k of [p, q]) if (k?.versus && now < k.until && k.beat < k.hits - 1) k.versus = null; // hết loạt (hay cú cuối vừa bật nhau ra) thì giữ lại cho Stand rút về êm
    return;
  }
  const fresh = !p.versus || !q.versus;
  if (fresh) {
    // Hai loạt kết thúc cùng lúc, theo loạt ra trước: không ai còn dư cú đấm để đánh người vừa hết
    const [first, late] = p.start <= q.start ? [a, b] : [b, a];
    const { start, until } = first.attack;
    const k = late.attack;
    Object.assign(k, { start, until, beat: Math.max(k.beat, Math.floor(((now - start) / (until - start)) * k.hits) - 1) });
    late.cooldownUntil = late.busyUntil = until + k.B.lag;
    scene.popText(a, 'CLASH!', '#ffffff');
  }
  const since = fresh ? now : p.versus.at;
  p.mate = b.seat;
  q.mate = a.seat;
  p.versus = { ...at, at: since };
  q.versus = { ...at, at: since };
  const side = Math.sign(b.x - a.x) || 1;
  // Càng sát nhau đẩy càng mạnh, ra đủ xa thì thôi, để hai loạt đấm vẫn còn chạm nhau
  const [m, n] = [chest(a), chest(b)];
  const v = Math.min(R.clash.push, Math.max(0, (R.clash.gap - Math.hypot(n.x - m.x, n.y - m.y)) * 0.15));
  repel(a, side, v);
  repel(b, -side, v);

  // Mỗi cú một sóng xung kích, chỗ chạm nhảy cao thấp; cú cuối nổ to
  const beat = Math.floor(((now - p.start) / (p.until - p.start)) * p.hits);
  if (!fresh && beat <= p.beat) return;
  const last = beat >= p.hits - 1;
  const spot = last ? at : { x: at.x + (Math.random() - 0.5) * 18, y: at.y + [-26, 14, -4, 28, -14][beat % 5] };
  boom(scene, spot, a, b, last ? 2.1 : 0.85, !last && beat % 2);
  sfx(scene, last ? 'clash' : 'clash_rush', spot.x);
  scene.cameras.main.shake(last ? 220 : 60, last ? 0.014 : 0.004);
  if (!last) return;
  // Cú cuối: khựng lại rồi cả hai bật ra như CLASH đấm thường
  for (const [f, s] of [[a, side], [b, -side]]) {
    repel(f, s, R.clash.part, -2);
    f.staggerUntil = Math.max(f.staggerUntil, now + 160);
  }
  scene.hitstop(HOLD_MS);
}

// ---------- Hình ----------
// Chỗ hai nắm đấm chạm: chùm gai hai màu, sóng xung kích toả về cả hai phía, một vòng khí lớn nở ra. flip: chỉ toả về một phía, đổi bên theo từng cú cho đỡ rối
function boom(scene, at, a, b, size, flip) {
  const [ca, cb] = [a, b].map((f) => f.attack.colors?.glow ?? f.char.strike?.tint ?? f.char.standColor);
  const from = (f) => ({ ...at, from: chest(f) });
  flash(scene, at.x, at.y, 7, { duration: size > 1 ? 190 : 100, scale: 1.25 }, (g) => {
    const seed = Math.random() * 100;
    starShape(g, 11, 58 * size, 0.3, ca, seed, seed);
    starShape(g, 9, 44 * size, 0.32, cb, seed + 5, seed + 1);
    starShape(g, 7, 30 * size, 0.4, 0xffffff, seed + 9, seed + 2);
  });
  if (size > 1) punchImpact(scene, from(a), size * 0.8, ca);
  if (size > 1 || !flip) scene.shock(from(a), size, ca);
  if (size > 1 || flip) scene.shock(from(b), size, cb);
  const ring = scene.add.circle(at.x, at.y, 34).setStrokeStyle(size > 1 ? 5 : 2.5, 0xffffff, 0.8).setScale(0.4 * size).setDepth(6);
  scene.tweens.add({ targets: ring, scale: 2.6 * size, alpha: 0, duration: size > 1 ? 360 : 220, ease: 'Quad.easeOut', onComplete: () => ring.destroy() });
}
