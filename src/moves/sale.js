// Cơ chế riêng của Sale (Kraft Work): ghim vật bay, gõ nạp lực, thả đồng loạt; Kinetic Punch và bẫy, Kinetic Barrage, Release, Tap Shot, Rubble Lock.
// Fighter.js và GameScene.js chỉ gọi vào đây. Trạng thái:
// - f.kw (chỉ Sale): dữ liệu thuần, vật bay nhớ bằng id, bục nhớ bằng số thứ tự, để Mandom tua được (saveSale / loadSale);
// - f.pins (ai cũng có): các bộ phận đang bị bẫy ghim chặt;
// - trên vật bay đang ghim: p.tapMs đã gõ được bao lâu, p.ox / p.oy hướng sẽ bay, p.turned hướng do cú đấm chỉnh, p.shot viên đạn Tap Shot, p.full sát thương gốc.

import { isFoe, others } from '../sides.js';
import { TUNE as RULES } from '../rules.js';
import Phaser from 'phaser';
import { S, begin, drawBody } from '../figures/core.js';
import { cutRig } from '../cutrig.js';
import { LOOKS } from '../figures/index.js';
import { tintOf } from '../draw.js';
import { FALL_Y } from '../terrain.js';
import { chance } from '../chance.js';
import { tuned } from '../specials.js';
import { showReach } from '../reach.js';
import { flash, starShape } from '../barrage.js';
import { aiOf } from '../aisense.js';
import { sureRush } from '../comsharp.js';
import { gauge, weigh } from '../aitune.js';
import { punchedAt } from '../deflect.js';
import { sfx } from '../audio/sfx.js';
import { flurryZone, inFlurry, inZone, mix, out3, punchImpact, seg, standLegs, startFlurry, stepFlurry, unit } from '../flurry.js';

const M = Phaser.Physics.Matter.Matter;
const Wrap = Phaser.Math.Angle.Wrap;
const clamp = Phaser.Math.Clamp;
const GREEN = 0x4dff7a;
const ARM = 52; // tay Kraft Work dài bấy nhiêu

// ===================== SỐ LIỆU SALE (chỉnh ở đây) =====================
// Đơn vị: ms = mili giây (1000 = 1 giây). damage: máu bị trừ (máu gốc: life.hp trong src/rules.js). knock: lực hất văng.
// Bản dev: gõ TUNE.sale trong Console để xem và đổi thử ngay trong trận.
export const TUNE = {
  // Kinetic Punch (chiêu thường): đấm thẳng, gọn. Trúng người thì hất văng, trúng vật bay thì ghim nó, trúng vật đang ghim thì tính một cú gõ và đổi hướng bay, trúng đất, tường, bục thì đặt bẫy
  basic: {
    kind: 'punch', name: 'Kinetic Punch', kinetic: true, // kiểu chiêu và tên: đừng đổi
    damage: 10, // trúng người hay Stand của họ
    knock: 10, // lực đánh bay, bay theo hướng đấm
    lunge: 12, // nhoài tới
    windup: 200, // lấy đà, rất ngắn (ms)
    active: 200, // nắm đấm có hiệu lực bấy lâu (ms)
    lag: 400, // thu tay (ms)
    cooldown: 2400, // hồi chiêu (ms)
  },
  // Vật bị ghim giữa trời (đạn, thiên thạch, vật của map)
  pin: {
    speed: 30, // tốc độ bay đi lúc được thả
    hold: 10000, // ghim bấy lâu; hết giờ thì vật đã gõ tự bắn đi, chưa gõ thì rơi xuống (ms)
  },
  // Nội tại: đứng gần vật đang bị ghim thì Kraft Work tự gõ, đầy vật này mới sang vật kia. Gõ dở thì thả ra yếu hơn theo tỉ lệ, gõ đầy thì trả đúng sát thương gốc
  tap: {
    range: 180, // từ thân Sale tới mép vật
    total: 1000, // gõ đủ bấy lâu thì đầy (ms)
    min: 20, // gõ đầy rồi thả thì mỗi vật gây ít nhất bấy nhiêu sát thương (vật vốn đau hơn thì giữ nguyên)
    gap: 250, // mỗi cú gõ cách nhau (ms); đấm thường hay đấm liên hoàn trúng một cú cũng tính bằng bấy nhiêu
  },
  // Nội tại: vật bay trúng người Sale thì bớt đau và bị ghim ngay tại đó
  body: {
    cut: 0.3, // bớt bấy nhiêu phần sát thương (0.3 = bớt 30%)
  },
  // Bẫy Kinetic Punch: đấm vào đất, tường hay bục
  trap: {
    max: 1, // số bẫy tối đa; đặt thêm thì bẫy cũ nhất mất
    reach: 200, // với tới mặt đất, tường, bục cách Sale bấy nhiêu
    dig: 270, // đấm chéo xuống: với tới mặt đất, bục cách Sale bấy nhiêu (đủ cho góc chếch từ khoảng 30 độ)
    ms: 4000, // bẫy còn bấy lâu (ms)
    half: 38, // bẫy rộng mỗi bên
    pinMs: 4000, // bộ phận chạm bẫy bị ghim bấy lâu (ms)
  },
  // Kinetic Barrage: đấm liên hoàn, trúng thì đối thủ choáng tại chỗ (không bị kéo), cú cuối hất văng, chặn mọi vật bay ở phía đang đấm (từ sau lưng thì vẫn trúng). Chỉ đòn mạnh cắt được
  barrage: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    range: 135, // máy chỉ tung khi đối thủ trong tầm này
    windup: 220, // lấy đà (ms)
    ms: 2000, // đấm bấy lâu (ms)
    hits: 15, // số cú tính sát thương
    damage: 2, // sát thương mỗi cú (15 cú là 30)
    knock: 17, // lực hất văng của cú cuối
    reach: 176, // nắm đấm xa nhất với tới bấy nhiêu, tính từ người dùng Stand; bằng hình loạt đấm
    half: 58, // nửa bề rộng mảng nắm đấm ở trước mặt Stand; bằng hình loạt đấm
    walk: 0.3, // lúc đấm: tốc độ đi nhân với số này
    turn: 400, // đẩy joystick lúc đang đấm: loạt đấm xoay theo nhanh bấy nhiêu (độ mỗi giây; 180 là quay ngược lại); cú cuối thì chốt hướng
    lag: 260, // thu tay (ms)
  },
  // Release: Kraft Work đứng sau lưng búng tay, mọi vật đang ghim trên cả map cùng bay đi; chưa gõ thì rơi xuống. Đang bị đánh vẫn dùng được
  release: {
    cooldown: 1000, // hồi chiêu, tính từ lúc tung (ms)
    duration: 320, // bận bấy lâu (ms)
    range: 2000, // máy chỉ tung khi đối thủ trong tầm này
    windup: 200, // giơ tay bấy lâu rồi búng (ms)
  },
  // Tap Shot: đứng yên gõ nhẹ một viên đạn rồi bắn, tự nhắm đối thủ. Bị đánh giữa chừng thì viên đạn vẫn đứng đó, giữ lực đã gõ
  tapShot: {
    cooldown: 15000, // hồi chiêu, tính từ lúc tung (ms)
    range: 1400, // máy chỉ tung khi đối thủ trong tầm này
    tap: 2500, // gõ bấy lâu thì bắn (ms)
    damage: 50, // sát thương khi gõ đủ
    knock: 17, // lực hất văng
    speed: 48, // tốc độ đạn
  },
  // Rubble Lock: đấm xuống đất, đá bật lên rồi bị ghim trên đầu và quanh Sale. Người và vật bay đều đi xuyên qua đá; không gõ được; thả ra hay hết giờ thì rơi xuống
  rubble: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    duration: 520, // bận bấy lâu (ms)
    range: 170, // máy chỉ tung khi đối thủ trong tầm này
    count: 8, // số viên đá
    damage: 12, // mỗi viên rơi trúng
    knock: 9, // lực hất văng mỗi viên
    sizeMin: 13, // bán kính viên nhỏ nhất (cỡ mỗi viên ngẫu nhiên)
    sizeMax: 30, // bán kính viên lớn nhất
    spread: 170, // đá nằm ngẫu nhiên quanh Sale, xa nhất bấy nhiêu mỗi bên
    lowest: 0, // viên thấp nhất cao hơn thân Sale bấy nhiêu (độ cao mỗi viên ngẫu nhiên)
    highest: 190, // viên cao nhất cao hơn thân Sale bấy nhiêu
    hold: 20000, // đá đứng giữa trời bấy lâu (ms)
    fall: 1.3, // rơi nhanh dần bấy nhiêu mỗi khung hình
  },
};
// ======================================================================

// Nhịp động tác (chỉ để vẽ, không ảnh hưởng cân bằng)
const LIFT = 260; // Tap Shot: đưa viên đạn từ hông lên trước mặt
const SNAP_KEEP = 380; // Release: búng xong giữ dáng bấy lâu rồi mới biến
const SLAM_AT = 230; // Rubble Lock: nắm đấm chạm đất lúc này
const FISTS = { fist: 0x9dca7b, dark: 0x5f9150, cuff: 0x2b6c63, light: 0xd0ebae, glow: GREEN }; // màu nắm đấm Kraft Work
const FLICK_MS = 260; // Tap Shot: hất tay thả viên đạn

export const newKW = () => ({ traps: [], tapId: 0, k: 0, cx: 0, cy: 0, side: 1, phase: -1, shot: 0, shotFrom: 0, flickAt: 0, snapFrom: 0, snapped: false, slamFrom: 0 });

// ---------- Lưu và trả lại khi Mandom tua thời gian ----------
const copy = (list) => list.map((t) => ({ ...t }));
export function saveSale(f) {
  return { kw: f.kw && { ...f.kw, traps: copy(f.kw.traps) }, pins: copy(f.pins) };
}
export function loadSale(f, s, shift) {
  const later = (t) => (t ? t + shift : 0);
  const move = (list) => copy(list).map((t) => ({ ...t, until: t.until + shift }));
  f.pins = move(s.pins);
  if (!s.kw) return;
  f.kw = { ...s.kw, traps: move(s.kw.traps) };
  for (const k of ['shotFrom', 'flickAt', 'snapFrom', 'slamFrom']) f.kw[k] = later(s.kw[k]);
}

const byId = (scene, id) => (id ? scene.projectiles.find((p) => p.id === id && !p.dead) : null);
// ---------- Ghim, gõ, thả ----------
const isRubble = (p) => p.kind === 'rubble';
const mine = (f) => (p) => !p.dead && p.pinned && p.owner === f;
const need = (p) => (p.shot ? TUNE.tapShot.tap : TUNE.tap.total);
export const tapCharge = (p) => clamp((p.tapMs || 0) / Math.max(1, need(p)), 0, 1);
// Đã trúng ít nhất một cú gõ thật: ngón tay chạm vào vật ở giữa nhịp (xem dáng gõ trong poseSale). Tay mới đưa tới mà chưa chạm thì chưa tính
const tapped = (p) => (p.tapMs || 0) >= Math.min(need(p), TUNE.tap.gap * 0.5);

// Hướng từ vật tới thân đối thủ lúc này
const toward = (p, o) => unit(o.x - p.x, o.torso.position.y - 15 - p.y);

// Vật vừa bị ghim: thành của f, quên hết những gì chủ cũ gắn vào, nhớ sát thương gốc
export function claim(p) {
  p.full ??= p.damage;
  p.damage = p.full;
  p.tapMs = 0;
  p.turned = p.shot = p.launched = false;
  p.ox = p.oy = 0;
  p.onHit = undefined;
  if (p.echoed) {
    p.echoed = p.returned = false;
    p.r = p.rFull || p.r;
  }
}

// Một cú gõ: thêm ms lực; hướng bay là hướng tới đối thủ lúc này, trừ khi đã có cú đấm chỉnh hướng
function tapOn(p, f, ms) {
  p.tapMs = Math.min(need(p), (p.tapMs || 0) + ms);
  if (!p.turned && f.opponent) {
    const u = toward(p, f.opponent);
    p.ox = u.x;
    p.oy = u.y;
  }
}

// Kinetic Punch trúng vật đang bị ghim: một cú gõ, và từ đây nó sẽ bay theo hướng đấm
export function punchPinned(p, f, aim, now) {
  p.turned = true;
  const u = unit(aim.x, aim.y);
  p.ox = u.x;
  p.oy = u.y;
  tapOn(p, f, TUNE.tap.gap);
  p.pinUntil = Math.max(p.pinUntil, now + TUNE.pin.hold);
}

// Thả một vật đã gõ: bay đi với phần lực đã nạp (đầy thì đúng sát thương gốc)
function launch(scene, p, f) {
  const u = p.ox || p.oy ? { x: p.ox, y: p.oy } : toward(p, f.opponent);
  const speed = p.shot ? TUNE.tapShot.speed : TUNE.pin.speed;
  const k = tapCharge(p);
  p.damage = Math.max(k >= 1 ? TUNE.tap.min : 1, Math.round((p.full ?? p.damage) * k));
  Object.assign(p, { pinned: false, harmless: false, falling: false, light: false, special: true, launched: true, shot: false, turned: false, tapMs: 0, gravity: 0, vx: u.x * speed, vy: u.y * speed, dir: Math.sign(u.x) || f.face });
  blast(scene, p, u);
}

// Một vật hết bị ghim (Release hay hết giờ): đã gõ thì bắn đi, chưa gõ và đá Rubble Lock thì rơi xuống
export function unpin(scene, p, f) {
  if (!isRubble(p) && tapped(p)) launch(scene, p, f);
  else scene.dropProjectile(p);
}

// Mọi vật đang ghim của f cùng được thả một lúc
function releaseAll(scene, f) {
  const list = scene.projectiles.filter(mine(f));
  for (const p of list) unpin(scene, p, f);
  scene.cameras.main.shake(190, 0.013);
  scene.hitstop(120); // cả trận khựng theo tiếng búng, rồi mọi thứ cùng bung đi
}

// Vật bay (hay thiên thạch) vừa trúng người Sale: dừng ở chỗ nó chạm vào
export function catchOnBody(scene, p, f, now) {
  const T = f.torso.position;
  const a = { x: p.fromX ?? p.x, y: p.fromY ?? p.y };
  const dx = p.x - a.x;
  const dy = p.y - a.y;
  const k = clamp(((T.x - a.x) * dx + (T.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  const back = Math.min(1, (p.r + 14) / (Math.hypot(dx, dy) || 1)); // lùi ra tới mặt trước của người
  p.x = scene.insideX(a.x + dx * Math.max(0, k - back));
  p.y = Math.min(a.y + dy * Math.max(0, k - back), scene.terrain.h(p.x) - p.r * 0.5 - 4);
  scene.pinProjectile(p, f, now, TUNE.pin.hold);
  scene.burst(p.x, p.y, Math.min(p.r, 60) + 6, GREEN);
}

// ---------- Ra chiêu ----------
export function startRelease(f, now) {
  f.kw.snapFrom = now;
  f.kw.snapped = false;
}
const hasPinned = (f) => f.scene.projectiles.some(mine(f));

// Release bấm được cả lúc đang choáng, khựng, bị đánh bay hay bị khoá, kể cả choáng sau khi Ringo tua; bấm đúng lúc cả trận khựng hay bấm sớm một chút thì nhớ lại (specialBuf) (lúc rảnh tay thì đi đường thường: Fighter.useSpecial)
export function saleTick(f, input, now) {
  const sp = f.special;
  if (!f.kw || !input || !sp?.anytime || f.hp <= 0 || f.mods.sleep || (!input.special && now >= f.specialBuf)) return input;
  if (now < f.hushUntil || (!f.isStunned(now) && now >= f.staggerUntil && now >= f.dazeUntil && !f.heldBy)) return input;
  if (input.special) f.specialBuf = now + RULES.input.buffer;
  if (f.specialOpen(now)) {
    f.specialBuf = 0;
    if (hasPinned(f)) {
      f.startCooldown(now, f.slot);
      sp.run(f, f.opponent, now, f.scene);
    } else sp.dry(f);
  }
  return { ...input, special: false };
}

const shotSpot = (f) => ({ x: f.scene.insideX(f.x + f.face * 100), y: f.torso.position.y - 32 });

export function startTapShot(f, now, scene) {
  const T = TUNE.tapShot;
  f.rootUntil = f.busyUntil = now + LIFT + T.tap + 400;
  const p = scene.spawnProjectile({ kind: 'bullet', owner: f, x: f.x + f.face * 48, y: f.torso.position.y + 24, vx: 0, vy: 0, r: 5, damage: T.damage, knock: T.knock });
  scene.pinProjectile(p, f, now, LIFT + T.tap + TUNE.pin.hold);
  p.shot = true;
  p.ang = f.face > 0 ? 0 : Math.PI;
  f.kw.shot = p.id;
  f.kw.shotFrom = now;
  if (f.kw.snapped) f.kw.snapFrom = 0; // vừa búng tay xong: thôi giữ dáng búng, chuyển sang gõ
}

export function startRubble(f, now) {
  f.kw.slamFrom = now;
  f.rootUntil = now + TUNE.rubble.duration;
  f.later(now + SLAM_AT, () => {
    if (f.kw.slamFrom) raiseRubble(f.scene, f);
  });
}

// Đá bật lên khỏi mặt đất, bay tới chỗ của mình rồi khựng cứng giữa trời
function raiseRubble(scene, f) {
  const R = TUNE.rubble;
  const at = slamSpot(f);
  sfx(scene, 'slam_up', at.x);
  scene.cameras.main.shake(150, 0.011);
  scene.hitstop(70);
  scene.puff(at.x, at.y - 2);
  punchImpact(scene, { x: at.x, y: at.y - 4, from: { x: at.x, y: at.y - 60 } }, 1.2);
  const spots = [];
  for (let i = 0; i < R.count; i++) {
    const r = R.sizeMin + (R.sizeMax - R.sizeMin) * Math.random();
    const to = rubbleSpot(scene, f, r, spots);
    spots.push({ ...to, r });
    const x = scene.insideX(at.x + (Math.random() * 2 - 1) * 46); // sát mép map: kéo vào trong TRƯỚC khi tính hướng, không thì đá bay trượt chỗ khựng
    const y = at.y - r - 6;
    const u = unit(to.x - x, to.y - y);
    scene.spawnProjectile({ kind: 'rubble', owner: f, x, y, vx: u.x * 21, vy: u.y * 21, r, damage: R.damage, knock: R.knock, harmless: true, stopAt: to, pinHold: R.hold, seed: Math.random() * 1000 + i });
  }
}
// Chỗ khựng của một viên đá: ngẫu nhiên quanh Sale. Thử vài chỗ, lấy chỗ đầu tiên không chồng lên viên khác và không đè vào người đối thủ;
// không có thì lấy chỗ thoáng nhất
function rubbleSpot(scene, f, r, spots) {
  const R = TUNE.rubble;
  const T = f.torso.position;
  const o = f.opponent?.torso.position;
  let best = null;
  let room = -Infinity;
  const x0 = scene.insideX(f.x - R.spread); // sát mép map: rải đều trong phần còn lại, không dồn hết vào mép
  const x1 = scene.insideX(f.x + R.spread);
  for (let i = 0; i < 80; i++) {
    const x = x0 + (x1 - x0) * Math.random();
    const high = R.lowest + (R.highest - R.lowest) * Math.random();
    const y = Math.min(T.y - high, scene.terrain.h(x) - r - 26); // không lún vào đất hay vách
    let free = Math.min(20, ...spots.map((q) => Math.hypot(q.x - x, q.y - y) - q.r - r - 8));
    if (o) free = Math.min(free, Math.max(Math.abs(o.x - x) - r - 32, Math.abs(o.y + 15 - y) - r - 105)); // khối người đối thủ
    if (free > room) {
      room = free;
      best = { x, y };
    }
    if (free >= 0) break;
  }
  return best;
}
function slamSpot(f) {
  const floor = f.floorY;
  return { x: f.x + f.face * 62, y: floor < FALL_Y ? floor : f.torso.position.y + 105 };
}

// Sale bị đánh giữa chừng: viên đạn Tap Shot vẫn bị ghim giữa trời, giữ nguyên lực đã gõ (đứng gần thì nội tại gõ tiếp).
// Release đã giơ tay thì vẫn búng; Kinetic Barrage chỉ đòn mạnh cắt được (src/flurry.js)
export function interruptSale(f, now) {
  const { kw, scene } = f;
  if (!kw) return;
  if (kw.slamFrom && now < kw.slamFrom + SLAM_AT) {
    kw.slamFrom = 0;
    f.rootUntil = f.busyUntil = now;
  }
  const p = byId(scene, kw.shot);
  if (!kw.shot) return;
  kw.shot = 0;
  f.rootUntil = f.busyUntil = now;
  if (p) p.pinUntil = now + TUNE.pin.hold;
}

// ---------- Mỗi khung hình (GameScene gọi sau khi đạn bay và sau khi xét đòn) ----------
export function stepSale(scene, now, dt, list = scene.fighters) {
  for (const f of list) {
    if (!f.kw || f.halted) continue; // đang bị dừng thời gian: bẫy, việc gõ đứng yên hết
    const { kw } = f;
    if (kw.slamFrom && now > kw.slamFrom + TUNE.rubble.duration) kw.slamFrom = 0;
    if (kw.snapFrom) {
      const t = now - kw.snapFrom;
      if (!kw.snapped && t >= TUNE.release.windup) {
        kw.snapped = true;
        if (!scene.over) releaseAll(scene, f);
      }
      if (t > TUNE.release.windup + SNAP_KEEP) kw.snapFrom = 0;
    }
    stepTap(f, scene, now, dt);
    stepShot(f, scene, now);
    stepTraps(f, scene, now);
  }
  for (const f of list) if (!f.halted) stepPins(f, scene, now);
}

// Chỗ tay Kraft Work chạm vào vật: mép vật phía Sale (vật to như thiên thạch khổng lồ cũng tính theo mép)
function contact(f, p) {
  const o = f.torso.position;
  const dx = o.x - p.x;
  const dy = o.y - 30 - p.y;
  const d = Math.hypot(dx, dy) || 1;
  const r = Math.min(p.r + 2, Math.max(0, d - 60)); // đứng lọt vào trong vật to thì gõ ngay trước mặt
  return { x: p.x + (dx / d) * r, y: p.y + (dy / d) * r, gap: d - p.r };
}

// Tap Shot: viên đạn đi theo tay từ hông lên trước mặt, đứng đó cho Kraft Work gõ (stepTap), đủ lực thì bắn thẳng vào đối thủ
// Máy của đối thủ: viên Tap Shot còn bao lâu nữa thì bắn (ms), null là không gõ
function tapShotIn(f, now) {
  if (!f.kw?.shot) return null;
  const p = byId(f.scene, f.kw.shot);
  if (!p) return null;
  return now < f.kw.shotFrom + LIFT ? LIFT + TUNE.tapShot.tap : (1 - tapCharge(p)) * TUNE.tapShot.tap;
}

function stepShot(f, scene, now) {
  const { kw } = f;
  if (!kw.shot) return;
  const p = byId(scene, kw.shot);
  if (!p || !p.pinned || p.owner !== f) {
    kw.shot = 0;
    f.rootUntil = f.busyUntil = now;
    return;
  }
  const q = shotSpot(f);
  const t = now - kw.shotFrom;
  if (t < LIFT) {
    const k = Phaser.Math.Easing.Sine.InOut(t / LIFT);
    const a = { x: f.x + f.face * 48, y: f.torso.position.y + 24 };
    p.x = scene.insideX(a.x + (q.x - a.x) * k);
    p.y = a.y + (q.y - a.y) * k;
    return;
  }
  if (Math.hypot(q.x - p.x, q.y - p.y) > 14) {
    // Sale còn đang rơi, hay đứng trên bục trôi: viên đạn theo cùng
    p.x += (q.x - p.x) * 0.3;
    p.y += (q.y - p.y) * 0.3;
  }
  if (tapCharge(p) < 1 || scene.over) return;
  p.turned = false;
  tapOn(p, f, 0); // chốt hướng đúng lúc bắn
  kw.side = Math.sign(p.ox) || kw.side;
  kw.shot = 0;
  kw.flickAt = now;
  f.rootUntil = f.busyUntil = now + 220;
  launch(scene, p, f);
  scene.cameras.main.shake(150, 0.011);
  scene.hitstop(70);
}

// Nội tại: đứng gần vật đang bị ghim (trừ đá) thì gõ, đầy vật này mới sang vật kia. Bỏ dở thì lần sau gõ tiếp.
function stepTap(f, scene, now, dt) {
  const { kw } = f;
  let p = null;
  const shot = byId(scene, kw.shot);
  const atk = f.attack;
  const free = !scene.over && !kw.slamFrom && !f.isStunned(now) && now >= f.staggerUntil && now >= f.busyUntil && !f.heldBy && !f.isFrozen(now) && !(atk && now < atk.start + 260) && !inFlurry(f, now);
  if (scene.reachOn && scene.projectiles.some((q) => mine(f)(q) && !isRubble(q))) {
    const o = f.torso.position;
    showReach(scene, { c: [o.x, o.y - 30, TUNE.tap.range], k: 'range' }); // mép vật đang ghim lọt vào vòng này thì Kraft Work tự gõ
  }
  if (shot) p = !scene.over && now - kw.shotFrom >= LIFT * 0.5 ? shot : null; // thắng rồi: thôi gõ
  else if (free) {
    let best = Infinity;
    for (const q of scene.projectiles) {
      if (!mine(f)(q) || isRubble(q) || tapCharge(q) >= 1) continue;
      const { gap } = contact(f, q);
      const d = gap - (q.id === kw.tapId ? 1000 : 0); // đang gõ viên nào thì gõ cho xong viên đó
      if (gap < TUNE.tap.range && d < best) {
        best = d;
        p = q;
      }
    }
  }
  kw.k += ((p ? 1 : 0) - kw.k) * 0.28;
  if (!p) {
    kw.phase = -1;
    if (kw.k < 0.02) kw.k = 0; // giữ tapId: bị đánh ngắt giữa chừng thì quay lại gõ tiếp đúng viên đó, không rải sang viên khác
    return;
  }
  kw.tapId = p.id;
  const c = contact(f, p);
  kw.cx = c.x;
  kw.cy = c.y;
  if (Math.abs(c.x - f.x) > 22) kw.side = Math.sign(c.x - f.x);
  else if (kw.k < 0.3) kw.side = f.face;
  p.pinUntil = Math.max(p.pinUntil, now + 300);
  if (shot && now - kw.shotFrom < LIFT) return;
  tapOn(p, f, kw.k > 0.6 ? dt : 0); // Stand ra tới nơi rồi mới gõ
  kw.phase = (p.tapMs / TUNE.tap.gap) % 1;
}

// ---------- Kinetic Barrage ----------
// GameScene.checkStandHits gọi mỗi khung lúc Sale đang đấm: chặn vật bay, gõ vật đang ghim; đánh người thì ở src/flurry.js
export function stepBarrage(scene, f, now) {
  const zone = flurryZone(f);
  // Vật bay lọt vào vùng đấm thì bị ghim
  for (const p of scene.projectiles) {
    if (p.dead || p.pinned || p.star || isRubble(p) || scene.ownLoose(f, p)) continue;
    const at = punchedAt(f, p);
    if (!at) continue;
    Object.assign(p, at);
    scene.pinProjectile(p, f, now, TUNE.pin.hold);
    scene.burst(p.x, p.y, Math.min(p.r, 60) + 6, GREEN);
  }
  stepFlurry(scene, f, now, () => {
    for (const p of scene.projectiles) {
      if (mine(f)(p) && !isRubble(p) && inZone(p, zone, p.r + 8)) tapOn(p, f, TUNE.tap.gap);
    }
  });
}

// ---------- Kinetic Punch: bẫy ----------

// Mặt đất, tường hay bục đầu tiên nằm trên hướng ngắm, trong tầm tay. Trả về điểm chạm và pháp tuyến hướng ra ngoài, hoặc null
export function findSurface(f, aim, reach = TUNE.trap.reach) {
  // Đấm ngang thì dò ngang vai, ngang hông rồi sát chân, để vách thấp bên cạnh cũng chạm được;
  // đối thủ đang ở ngay phía đó thì chỉ đấm thẳng, không chúi xuống vách
  const o = f.opponent;
  const foe = o && (o.x - f.x) * aim.x > 0 && Math.abs(o.x - f.x) < reach + 40;
  for (const from of Math.abs(aim.y) < 0.5 && !foe ? [-28, 36, 84] : [-28]) {
    const s = castRay(f, aim, from, reach);
    if (s) return s;
  }
  return null;
}
// thin: bục mỏng tới bấy nhiêu thì tia xuyên qua (Star Finger); -1 là bục nào cũng chặn. Bục khai báo thick (bề dày), không có thì coi là mỏng
export function castRay(f, aim, from, reach, thin = -1) {
  const T = f.scene.terrain;
  const o = f.torso.position;
  let x = o.x;
  let y = o.y + from;
  for (let d = 0; d <= reach; d += 4) {
    const nx = o.x + aim.x * d;
    const ny = o.y + from + aim.y * d;
    if (nx <= 0 || nx >= T.w) return { x: nx <= 0 ? 0 : T.w, y: ny, nx: nx <= 0 ? 1 : -1, ny: 0, plat: -1 };
    for (let i = 0; i < T.plats.length; i++) {
      const p = T.plats[i];
      if (!p.solid && (p.thick || 0) <= thin) continue;
      if (p.active && Math.abs(nx - p.x) <= p.w / 2 && (y - p.y) * (ny - p.y) <= 0 && y !== ny) return { x: nx, y: p.y, nx: 0, ny: -1, plat: i };
    }
    const h = T.h(nx);
    if (h < FALL_Y && ny >= h) {
      if (ny - h > 12 && Math.abs(aim.x) > 0.05) {
        const g = T.ground.find(([gx], i) => i && T.ground[i - 1][0] === gx && (gx - x) * (gx - nx) <= 0);
        return { x: g ? g[0] : nx, y: ny, nx: -Math.sign(aim.x), ny: 0, plat: -1 }; // vách đứng
      }
      const slope = clamp((T.h(nx + 2) - T.h(nx - 2)) / 4, -1.5, 1.5);
      const l = Math.hypot(slope, 1);
      return { x: nx, y: h, nx: slope / l, ny: -1 / l, plat: -1 };
    }
    x = nx;
    y = ny;
  }
  return null;
}

// Cú Kinetic Punch đang ra nhắm vào bề mặt nào (tính một lần lúc đấm ra), chỉ theo hướng ngắm; null: đấm vào khoảng không.
export function punchSpot(f, atk) {
  if (atk.spot === undefined) atk.spot = findSurface(f, atk.aim, atk.aim.y >= 0.5 ? Math.max(TUNE.trap.dig, TUNE.trap.reach) : undefined);
  return atk.spot;
}

// Nắm đấm chạm tới bề mặt: đặt bẫy ở đó, quá số bẫy cho phép thì bẫy cũ mất. Không hiện dấu hiệu gì.
export function placeTrap(f, fist, atk, now) {
  if (!atk.spot || fist.ext < 0.95) return;
  atk.spent = true;
  f.kw.traps = [...f.kw.traps, { ...atk.spot, until: now + TUNE.trap.ms }].slice(-TUNE.trap.max);
}

// Phần nhỏ có thể dính bẫy: bàn chân, bàn tay (đầu mút cẳng chân, cẳng tay), đầu. Tên khúc vật lý, điểm chạm, bán kính
function touchPoints(o) {
  const p = o.pose();
  return [
    ['lLegL', p.footL, 4], ['lLegR', p.footR, 4], ['lArmL', p.handL, 5], ['lArmR', p.handR, 5], ['head', p.head, 16],
  ];
}

// Bục di chuyển thì bẫy (và bộ phận bị ghim) đi theo
function ride(t, scene) {
  const p = t.plat >= 0 && scene.terrain.plats[t.plat];
  if (!p) return true;
  t.x += p.dx;
  t.y += p.dy;
  return p.active;
}

function stepTraps(f, scene, now) {
  const { kw } = f;
  if (!kw.traps.length) return;
  kw.traps = kw.traps.filter((t) => ride(t, scene) && now < t.until);
  if (scene.reachOn) {
    // Bẫy vô hình: tay, chân, đầu lọt vào dải này là bị ghim
    for (const t of kw.traps) {
      const tx = -t.ny;
      const ty = t.nx;
      const h = TUNE.trap.half;
      const at = (a, n) => ({ x: t.x + tx * a + t.nx * n, y: t.y + ty * a + t.ny * n });
      showReach(scene, { poly: [at(-h, -18), at(h, -18), at(h, 10), at(-h, 10)], k: 'trap' });
    }
  }
  for (const o of others(f)) if (o.hp > 0 && !scene.over && !o.pins.length) trapStep(scene, kw, o, now); // đang dính một chỗ rồi thì thôi
}
function trapStep(scene, kw, o, now) {
  kw.traps = kw.traps.filter((t) => {
    // Mỗi bẫy chỉ bắt đúng một phần chạm vào (gần tâm bẫy nhất), bắt xong thì hết
    let hit = null;
    for (const [part, q, r] of touchPoints(o)) {
      const dx = q.x - t.x;
      const dy = q.y - t.y;
      const out = dx * t.nx + dy * t.ny; // cách bề mặt
      const along = Math.abs(dy * t.nx - dx * t.ny);
      if (out > r + 5 || out < -18 || along > TUNE.trap.half) continue;
      if (!hit || along < hit.along) hit = { part, q, along };
    }
    if (!hit) return true;
    pin(o, hit.part, hit.q, t.plat, now);
    scene.burst(hit.q.x, hit.q.y, 16, GREEN);
    scene.popText(o, 'LOCKED!', '#4dff7a');
    return false;
  });
}

// ---------- Ghim bộ phận (như bàn tay Mista dính vào tay nắm xe tải, cả người vẫn vùng vẫy) ----------
// Bàn chân (bàn tay) dính chặt thì cả cẳng chân (cẳng tay) kẹt cứng, giữ nguyên góc lúc dính. Phần còn lại vẫn cố đi được:
// hông (vai) nhoài qua lại quanh gối (khuỷu) đang kẹt, chân kia vẫn bước. Không quay người được (face trong Fighter).
const STRAIN = 0.26; // nhoài về phía đang đẩy bao xa (góc của đùi hay bắp tay)
const SHAKE = 0.4; // lắc qua lắc lại thêm bấy nhiêu
const SHAKE_MS = 330; // một lần lắc
const upper = (part) => (part === 'head' ? null : 'u' + part.slice(1));
const along = (a, l) => ({ x: -Math.sin(a) * l, y: Math.cos(a) * l }); // từ đầu trên tới đầu dưới của một khúc
export const freeLimb = (f, limb, side) => {
  const other = side === 'L' ? 'R' : 'L';
  return f.pins.some((n) => n.part === limb + side) ? other : side;
};

function pin(o, part, at, plat, now) {
  const b = o[part];
  const up = upper(part);
  o.pins.push({ part, x: at.x, y: at.y, angle: b.angle, up: up ? Wrap(o[up].angle) : 0, base: part.startsWith('lArm') ? Wrap(o[up].angle) : 0, plat, until: now + TUNE.trap.pinMs });
  o.climbUntil = 0;
}

export function releasePins(f) {
  for (const n of f.pins) free(f, n);
  f.pins = [];
}
function free(f, n) {
  for (const k of [n.part, upper(n.part)]) {
    const b = k && f[k];
    if (!b) continue;
    if (b.isStatic && !f.frozenUntil) M.Body.setStatic(b, false);
    M.Body.setVelocity(b, { x: 0, y: 0 });
    M.Body.setAngularVelocity(b, 0);
  }
}
function fix(b, x, y, angle) {
  if (!b.isStatic) M.Body.setStatic(b, true);
  M.Body.setPosition(b, { x, y });
  M.Body.setAngle(b, angle);
  M.Body.setVelocity(b, { x: 0, y: 0 });
  M.Body.setAngularVelocity(b, 0);
}

// Thời gian đang dừng với f: mọi mốc giờ của Sale, của bẫy, của chỗ bị ghim lùi lại theo (Fighter.delay)
export function delaySale(f, dt) {
  for (const n of f.pins) n.until += dt;
  const { kw } = f;
  if (!kw) return;
  for (const t of kw.traps) t.until += dt;
  for (const k of ['shotFrom', 'flickAt', 'snapFrom', 'slamFrom']) if (kw[k]) kw[k] += dt;
}

function stepPins(f, scene, now) {
  if (!f.pins.length) return;
  f.pins = f.pins.filter((n) => {
    if (ride(n, scene) && now < n.until) return true;
    free(f, n);
    return false;
  });
  const T = f.torso;
  for (const n of f.pins) {
    const b = f[n.part];
    if (n.part === 'head') {
      fix(b, n.x, n.y, n.angle);
      continue;
    }
    const u = f[upper(n.part)];
    const lo = along(n.angle, b.len);
    const mid = { x: n.x - lo.x, y: n.y - lo.y }; // gối hay khuỷu
    const k = n.part.startsWith('lLeg') ? 30 : -26; // từ tâm thân xuống hông, hoặc lên vai
    const out = f.isStunned(now);
    const pull = out || now < f.rootUntil ? 0 : f.runDir; // đang cố đi về phía nào
    const beat = (now / SHAKE_MS) * Math.PI * 2;
    let w = 0;
    if (out) {
      // Bị đánh văng: thân văng theo đà, đùi (bắp tay) quay quanh chỗ kẹt
      const q = { x: T.position.x - Math.sin(T.angle) * k, y: T.position.y + Math.cos(T.angle) * k };
      w = clamp(Wrap(Math.atan2(q.x - mid.x, mid.y - q.y) - n.up), -0.15, 0.15);
      if (Math.abs(n.up + w - n.base) > 1.9) w = 0;
      n.up += w;
    } else {
      // Còn tỉnh: đẩy joystick thì giằng, lắc lắc cho thoát ra; thả ra thì về lại thế đứng
      const to = pull * (Math.cos(n.base) < 0 ? -1 : 1) * (STRAIN + SHAKE * Math.sin(beat));
      n.up += clamp((n.base + to - n.up) * (pull ? 0.34 : 0.16), -0.2, 0.2);
    }
    const hi = along(n.up, u.len);
    const J = { x: mid.x - hi.x, y: mid.y - hi.y }; // hông hay vai
    fix(b, n.x - lo.x / 2, n.y - lo.y / 2, n.angle);
    fix(u, mid.x - hi.x / 2, mid.y - hi.y / 2, n.up);
    if (T.isStatic) continue;
    // Thân xoay quanh khớp J như con lắc
    const a = clamp(Wrap(T.angle), out ? -1.7 : -0.95, out ? 1.7 : 0.95);
    const r = { x: Math.sin(a) * k, y: -Math.cos(a) * k }; // từ khớp tới tâm thân
    const v = T.velocity;
    // Thân lắc trễ hơn hông một nhịp, nên cả người uốn qua uốn lại
    const spin = pull ? clamp((pull * (0.16 + 0.34 * Math.sin(beat - 1.1)) - a) * 0.3, -0.12, 0.12) : clamp((T.angularVelocity + (r.x * v.y - r.y * v.x) / (k * k)) / 2, -0.3, 0.3);
    const move = { x: J.x + r.x - T.position.x, y: J.y + r.y - T.position.y };
    M.Body.translate(T, move);
    M.Body.setAngle(T, a);
    M.Body.translate(f.head, move);
    M.Body.setVelocity(T, { x: -spin * r.y + Math.cos(n.up) * w * u.len, y: spin * r.x + Math.sin(n.up) * w * u.len });
    M.Body.setAngularVelocity(T, spin);
  }
}

// ---------- Tư thế Kraft Work ----------
// Độ duỗi của Kinetic Punch (t: ms từ lúc đấm ra): bật ra gần như tức thì, khựng cứng, rồi mới thu về
export const punchReach = (t) => (t < 0 ? 0 : t < 42 ? out3(t / 42) : t < 195 ? 1 : 1 - seg(t, 195, 260) ** 2);

// Kraft Work đang làm việc riêng (ngoài cú đấm thường): phải hiện ra
export const saleOut = (f, now) => {
  const { kw } = f;
  return !!kw && (kw.k > 0.05 || kw.snapFrom > 0 || kw.slamFrom > 0 || (kw.flickAt > 0 && now < kw.flickAt + FLICK_MS));
};
export const saleBehind = (f) => !!f.kw?.snapFrom; // búng tay thì đứng sau lưng Sale

// Chỗ Stand đứng theo việc đang làm (b: chỗ đứng thường). Đang gõ thì bay tới sát vật, nhưng không rời Sale quá xa
export function tapBase(f, b, now) {
  const { kw } = f;
  if (!kw) return b;
  const o = f.torso.position;
  if (kw.snapFrom) {
    const t = now - kw.snapFrom;
    const k = out3(seg(t, 0, 90));
    return { x: o.x - f.face * (30 + 22 * k), y: o.y - 40 - 26 * k + Math.sin(now / 160) * 2 };
  }
  if (kw.slamFrom) {
    const t = now - kw.slamFrom;
    const down = seg(t, SLAM_AT - 60, SLAM_AT) * (1 - seg(t, 400, TUNE.rubble.duration));
    // Lao xuống sát chỗ đập, đủ gần để nắm đấm chạm đất mà tay vẫn đúng chiều dài
    const spot = slamSpot(f);
    return mix({ x: b.x, y: b.y - 16 * out3(seg(t, 0, SLAM_AT - 60)) }, { x: spot.x - f.face * 32, y: spot.y - 60 }, down);
  }
  if (kw.k < 0.02) return b;
  const far = TUNE.tap.range + 40; // với tới được mọi vật nội tại gõ được
  const x = o.x + clamp(kw.cx - kw.side * 48 - o.x, -far, far);
  const y = clamp(kw.cy - 12, o.y - far - 30, o.y - 10);
  return mix(b, { x, y }, kw.k);
}

// Cú Kinetic Punch chạm vào bề mặt: cả Stand nhoài tới, hạ thấp người nếu chạm xuống đất
export function touchPlan(spot, sh, ext) {
  const dx = spot.x - sh.x;
  const dy = spot.y - sh.y;
  const d = Math.hypot(dx, dy) || 1;
  const reach = d * (0.15 + 0.85 * ext);
  const arm = Math.min(reach, ARM * (0.45 + 0.5 * ext));
  const u = { x: dx / d, y: dy / d };
  return { dash: { x: u.x * (reach - arm), y: u.y * (reach - arm) }, shoulder: { x: sh.x + u.x * (reach - arm), y: sh.y + u.y * (reach - arm) }, fist: { x: sh.x + u.x * reach, y: sh.y + u.y * reach } };
}

// Kinetic Punch: đấm thẳng, gọn. Người thẳng và cứng, tay kia khép sát hông. Nắm đấm co ở sườn, bật thẳng ra,
// khựng cứng ở điểm chạm (không rung, không lao theo), rồi rút thẳng về. Nắm đấm nằm đúng chỗ tính trúng (standPunch), ở đây không đổi.
function posePunch(me, pose, x, y, f, now, elbowAt) {
  const atk = me.attack;
  const t = now - atk.start;
  if (t > 260) return;
  const u = atk.aim;
  const { arm } = atk;
  const other = arm === 'L' ? 'R' : 'L';
  const reach = (s, from, to) => {
    pose['elbow' + s] = elbowAt(from, to, ARM / 2, ARM / 2, f);
    pose['hand' + s] = to;
  };
  const wind = t < 0 ? out3(1 + t / Math.max(1, atk.windup)) : 1;
  const ext = t < 0 ? 0 : punchReach(t);
  const hold = t < 195 ? wind : 1 - seg(t, 195, 260);
  // Tay duỗi thẳng băng: vai nằm đúng một tầm tay sau nắm đấm
  const fist = pose['hand' + arm];
  const rest = { x: x - f * 3 * wind, y: y + 4 * hold };
  const n = t < 0 ? rest : mix(rest, { x: fist.x - u.x * (ARM - 1) - f * 4, y: fist.y - u.y * (ARM - 1) - 8 }, ext);
  pose.neck = n;
  pose.head = { x: n.x + f * 2 * hold, y: n.y - 24 };
  pose.hip = { x: n.x - f * 6 * hold, y: n.y + 55 };
  standLegs(pose, f, hold, [15, 24], [17, 52], [-12, 26], [-27, 52]);
  const sh = { x: n.x + f * 4 * ext, y: n.y + 8 };
  reach(other, sh, mix(pose['hand' + other], { x: n.x + f * 9, y: n.y + 33 }, hold)); // khép ở hông
  const rib = { x: n.x - f * 7, y: n.y + 26 };
  reach(arm, sh, t < 0 ? mix(fist, rib, wind) : fist);
}

// Vệt sau nắm đấm. Kinetic Punch: một vạch thẳng mảnh, tắt ngay. Kinetic Barrage: xem src/barrage.js
export function drawPunchTrail(g, me, now) {
  const atk = me.attack;
  if (!atk) return;
  const t = now - atk.start;
  if (!atk.kinetic || t < 0 || t > 110) return;
  const fist = me.standFist(now);
  if (!fist) return;
  const fade = 1 - t / 110;
  const u = unit(fist.x - fist.from.x, fist.y - fist.from.y);
  const d = Math.hypot(fist.x - fist.from.x, fist.y - fist.from.y);
  const at = (a, b) => ({ x: fist.x + u.x * a - u.y * b, y: fist.y + u.y * a + u.x * b });
  for (const [w, c, a] of [[10, GREEN, 0.5], [4.5, 0xffffff, 0.9]]) {
    g.fillStyle(c, a * fade);
    g.fillPoints([at(-d - 30, 0), at(-8, -w), at(10, 0), at(-8, w)], true);
  }
}

// Sửa tư thế pose (cổ ở x, y; quay mặt f) theo việc Kraft Work đang làm. elbowAt: hàm gập khuỷu của Fighter
export function poseSale(me, pose, x, y, f, now, elbowAt) {
  const { kw } = me;
  if (!kw) return;
  const near = f > 0 ? 'R' : 'L';
  const far = near === 'R' ? 'L' : 'R';
  const hand = (s, h, drop = 8) => {
    pose['elbow' + s] = elbowAt({ x: x + f * 4, y: y + drop }, h, ARM / 2 + 2, ARM / 2 + 2, f);
    pose['hand' + s] = h;
  };

  if (kw.snapFrom) {
    // Release: tay giơ cao, chụm ngón, ghì lại; búng một cái (tay giật xuống), giữ dáng rồi buông
    const t = now - kw.snapFrom;
    const W = TUNE.release.windup;
    const up = out3(seg(t, 0, W * 0.6)) * (1 - seg(t, W + 240, W + SNAP_KEEP));
    const hit = t >= W ? 1 - seg(t, W + 60, W + 220) * 0.4 : 0;
    const tense = t > W * 0.6 && t < W ? Math.sin(now * 0.8) * 0.8 : 0;
    hand(near, mix({ x: x + f * 16, y: y + 48 }, { x: x + f * (24 + 9 * hit) + tense, y: y - 34 + 13 * hit }, up));
    hand(far, { x: x - f * 13, y: y + 46 }); // tay kia chống hông
    pose.head.x += f * 3 * hit;
    return;
  }

  const atk = me.attack;
  if (atk && atk.kinetic) posePunch(me, pose, x, y, f, now, elbowAt);
  if (atk && atk.melee && atk.spot && now >= atk.start && now < atk.start + 300) {
    // Chỉ trong lúc đấm: f.attack còn nằm đó sau khi đấm xong, không chặn thì dáng quỳ đè mất động tác gõ của Tap Shot
    // Thấp hơn chỗ đứng: quỳ một gối, bàn chân không lún xuống đất
    kneel(pose, x, y, f, Math.max(me.floorY, atk.spot.ny < -0.5 ? atk.spot.y : 0));
    return;
  }

  if (kw.slamFrom) {
    // Rubble Lock: giơ nắm đấm quá đầu, bổ thẳng xuống đất, ghì ở đó, rồi đứng dậy
    const t = now - kw.slamFrom;
    const lift = out3(seg(t, 0, SLAM_AT - 60));
    const down = seg(t, SLAM_AT - 60, SLAM_AT) ** 2;
    const back = seg(t, 400, TUNE.rubble.duration);
    const spot = slamSpot(me);
    const high = { x: x - f * 6, y: y - 46 };
    const h = down ? mix(high, { x: spot.x, y: spot.y - 6 }, down) : mix(pose['hand' + near], high, lift);
    hand(near, back ? mix(h, pose['hand' + near], back) : h);
    if (down && !back) {
      // Tay dài đúng cỡ: vai hạ theo nắm đấm
      const sh = { x: x + f * 8, y: y + 14 };
      pose['elbow' + near] = mix(sh, h, 0.5);
      pose.head = { x: x + f * 12, y: y - 14 };
    }
    hand(far, { x: x - f * 14, y: y + 26 });
    if (down) kneel(pose, x, y, f, me.floorY);
    return;
  }

  if (kw.flickAt && now < kw.flickAt + FLICK_MS) {
    // Tap Shot vừa bắn: ngón tay hất thẳng theo viên đạn rồi hạ xuống
    const t = now - kw.flickAt;
    const k = 1 - seg(t, 120, FLICK_MS);
    hand(near, mix({ x: x + f * 26, y: y + 16 }, { x: x + f * 50, y: y - 4 }, k));
    pose.head.x += f * 4 * k;
    return;
  }

  const lifting = kw.shot ? now - kw.shotFrom : -1;
  if (lifting >= 0 && lifting < LIFT) {
    const p = byId(me.scene, kw.shot);
    if (p) hand(near, { x: p.x - f * 4, y: p.y + 2 }); // kẹp viên đạn đưa lên
    return;
  }

  if (kw.k < 0.1) return;
  // Gõ nhẹ: rụt ngón tay về một chút, chạm vào vật, nhấc ra. Tay kia đỡ phía dưới. Không hiệu ứng gì.
  const u = kw.phase;
  let gap = 9;
  if (u >= 0) {
    if (u < 0.36) gap = 6 + 9 * Math.sin((u / 0.36) * Math.PI * 0.5);
    else if (u < 0.5) gap = 15 * (1 - (u - 0.36) / 0.14);
    else if (u < 0.64) gap = 0;
    else gap = 6 * ((u - 0.64) / 0.36);
  }
  hand(near, mix(pose['hand' + near], { x: kw.cx - f * gap, y: kw.cy - gap * 0.45 }, kw.k));
  hand(far, mix(pose['hand' + far], { x: kw.cx - f * 16, y: kw.cy + 24 }, kw.k), 14);
}

function kneel(pose, x, y, f, floor) {
  const low = clamp((y + 116 - floor) / 50, 0, 1);
  if (low <= 0) return;
  const set = (k, p) => { pose[k] = mix(pose[k], p, low); };
  set('hip', { x: x - f * 34, y: Math.min(y + 44, floor - 32) });
  set('kneeR', { x: x - f * 2, y: floor - 34 });
  set('footR', { x: x - f * 8, y: floor - 4 });
  set('kneeL', { x: x - f * 40, y: floor - 6 });
  set('footL', { x: x - f * 72, y: floor - 4 });
}

// Release: bàn tay trong game là đầu ống trơn, riêng lúc búng vẽ thêm ngón cái và ngón giữa để nhìn ra cái búng
export function drawSnap(g, me, pose, now) {
  const { kw } = me;
  if (!kw?.snapFrom) return;
  const t = now - kw.snapFrom;
  const W = TUNE.release.windup;
  if (t < W * 0.35 || t > W + 260) return;
  const f = me.face;
  const h = pose['hand' + (f > 0 ? 'R' : 'L')];
  const done = t >= W;
  const finger = (x0, y0, x1, y1, x2, y2) => {
    for (const [w, c, d] of [[6.5, 0x6c9659, 0], [4, 0x9dca7b, -0.8]]) {
      g.lineStyle(w, c, 1);
      g.fillStyle(c, 1);
      const q = [[x0, y0], [x1, y1], [x2, y2]].map(([a, b]) => ({ x: h.x + f * a, y: h.y + b + d }));
      g.lineBetween(q[0].x, q[0].y, q[1].x, q[1].y);
      g.lineBetween(q[1].x, q[1].y, q[2].x, q[2].y);
      for (const p of q) g.fillCircle(p.x, p.y, w / 2);
    }
  };
  if (!done) {
    finger(-3, -5, 2, -15, 9, -17); // ngón giữa gập xuống
    finger(4, -2, 11, -8, 10, -16); // ngón cái đỡ dưới, hai đầu ngón chụm nhau
  } else {
    finger(-1, -4, 6, -5, 7, 4); // ngón giữa đập xuống lòng bàn tay
    finger(3, -4, 10, -12, 13, -20); // ngón cái bật lên
    const k = (t - W) / 260;
    const c = { x: h.x + f * 12, y: h.y - 14 };
    g.lineStyle(3.5 * (1 - k) + 0.5, 0xffffff, 1 - k);
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.3;
      const r = 12 + 26 * out3(k);
      g.lineBetween(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, c.x + Math.cos(a) * (r + 13 * (1 - k)), c.y + Math.sin(a) * (r + 13 * (1 - k)));
    }
  }
}

// ---------- Hiệu ứng ----------
// Lúc ghim, lúc gõ thì im lìm: vật chỉ xanh lên. Lúc thả, lúc đấm trúng mới bung ra.

// Vật vừa được thả: nổ bung ở chỗ nó đứng, luồng lực phụt ngược ra sau, vòng xung kích to (u: hướng bay)
function blast(scene, p, u) {
  const big = clamp(p.r / 14, 0.8, 2.6);
  const seed = Math.random() * 100;
  const a = Math.atan2(u.y, u.x);
  flash(scene, p.x, p.y, 7, { duration: 260, scale: 1.5 }, (g) => {
    starShape(g, 9, 58 * big, 0.42, GREEN, seed);
    starShape(g, 9, 44 * big, 0.42, 0xffd84a, seed);
    starShape(g, 9, 28 * big, 0.45, 0xffffff, seed);
  });
  flash(scene, p.x, p.y, 6, { duration: 300, scaleX: 1.6 }, (g) => {
    g.setRotation(a);
    for (const [c, w, l] of [[GREEN, 22, 130], [0xffffff, 11, 95]]) {
      g.fillStyle(c, 0.85);
      g.fillPoints([{ x: 10, y: -w * big }, { x: -l * big, y: 0 }, { x: 10, y: w * big }], true);
    }
  });
  const ring = scene.add.ellipse(p.x, p.y, 26, 74).setStrokeStyle(5, 0xffffff, 0.95).setRotation(a).setScale(0.4 * big).setDepth(7);
  scene.tweens.add({ targets: ring, scaleX: 1.6 * big, scaleY: 2.2 * big, alpha: 0, duration: 330, ease: 'Quad.easeOut', onComplete: () => ring.destroy() });
}

// Đuôi của vật đang bay sau khi thả: vệt nhọn xanh, lõi trắng (đạn càng nhanh càng dài)
export function drawLaunched(g, p) {
  const v = Math.hypot(p.vx, p.vy);
  if (v < 4) return;
  const u = { x: p.vx / v, y: p.vy / v };
  const w0 = Math.min(p.r, 60);
  for (const [c, w, l, a] of [[GREEN, w0 * 0.8 + 5, v * 4.6, 0.5], [0xffffff, w0 * 0.35 + 2.5, v * 3.2, 0.85]]) {
    g.fillStyle(c, a);
    g.fillPoints([{ x: p.x - u.y * w, y: p.y + u.x * w }, { x: p.x - u.x * l, y: p.y - u.y * l }, { x: p.x + u.y * w, y: p.y - u.x * w }], true);
  }
}

// Viên đá vỡ (rơi xuống đất, trúng người): mảnh vụn và bụi
export function crumble(scene, x, y, r) {
  sfx(scene, 'rubble_break', x);
  scene.puff(x, y);
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI * (0.1 + (0.8 * i) / 6);
    const s = r * (0.3 + 0.35 * Math.random());
    const c = scene.add.rectangle(x, y - 4, s, s * 0.8, i % 2 ? 0x7b7977 : 0xa8a6a4, 1).setRotation(Math.random() * 3).setDepth(6);
    const d = r * (1.2 + Math.random() * 1.6);
    scene.tweens.add({ targets: c, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d * 0.8, angle: 200 * (Math.random() - 0.5), alpha: 0, duration: 320 + Math.random() * 140, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
  }
}

// Vẽ người có bàn tay, bàn chân hay đầu bị ghim: đúng phần đó phủ xanh và có viền xanh, phần còn lại (cả cẳng tay, cẳng chân) màu thường.
// Mỗi khung toạ độ của phần bị ghim bật cờ khi được dùng; màu đổ ra ngay sau đó thì đổi theo cờ.
const HAND = '-7.3,90! 7.3,90! 7.2,100 5.2,118 0,126.5 -5.2,118 -7.2,100';
export function drawPinned(g, p, look, pins) {
  const fig = LOOKS[look.sn];
  if (!fig) return;
  let on = false;
  const caps = []; // bàn tay là đầu ống của cẳng tay, không có hình riêng: phủ thêm một chóp xanh lên đó
  const tag = (m, v) => (x, y) => {
    on = v;
    return m(x, y);
  };
  const back = p.face >= 0 ? 'L' : 'R';
  const has = (part) => pins.some((n) => n.part === part);
  const rig = () => {
    const R = cutRig(p, fig);
    const limb = (a, part, side) => {
      const v = has(part + side);
      if (v && a.W) caps.push(a.L);
      return { ...a, U: tag(a.U, false), L: tag(a.L, false), ...(a.W ? { W: tag(a.W, v) } : { F: tag(a.F, v) }) };
    };
    const front = back === 'L' ? 'R' : 'L';
    return {
      ...R, T: tag(R.T, false), H: tag(R.H, has('head')),
      armB: limb(R.armB, 'lArm', back), armF: limb(R.armF, 'lArm', front), legB: limb(R.legB, 'lLeg', back), legF: limb(R.legF, 'lLeg', front),
    };
  };
  const paint = () => {
    on = false;
    caps.length = 0;
    if (fig.draw) fig.draw(rig());
    else drawBody(rig(), fig);
    for (const L of caps) S(tag(L, true), HAND, '#f0c8a0', 0.25);
  };
  const { fillStyle, lineStyle } = g;
  begin(g, p.hip.x, p.face, 1, GREEN, 5);
  g.fillStyle = (c, a) => fillStyle.call(g, c, on ? a : 0);
  g.lineStyle = (w, c, a) => lineStyle.call(g, w, c, on ? a : 0);
  paint();
  begin(g, p.hip.x, p.face);
  g.fillStyle = (c, a) => fillStyle.call(g, on ? tintOf(c, GREEN) : c, a);
  g.lineStyle = (w, c, a) => lineStyle.call(g, w, on ? tintOf(c, GREEN) : c, a);
  paint();
  g.fillStyle = fillStyle;
  g.lineStyle = lineStyle;
}

// ---------- Máy điều khiển Sale ----------

// Tap Shot, mọi mức khó: đứng yên gõ hơn 3 giây nên phải lùi đủ XA trước rồi mới gõ.
// Trả về { go: gõ luôn, false là còn phải lùi, held: đối thủ đang bị ghim, odds }; null: lúc này không dùng Tap Shot
const LURE_MAX = 3500; // đứng dưới đá nhử tối đa bấy lâu (ms), họ không vào thì tự đi tới (hai Sale gặp nhau từng đứng chờ nhau mãi)
const TAP_FAR = 360; // đối thủ đang bị ghim: lùi tới đây rồi gõ
const TAP_NEAR = 225; // hết giờ lùi mà mới được bấy nhiêu thì vẫn gõ (ngoài tầm tay họ)
function tapStance(me, foe, gap, now) {
  if (me.specialReady(now, 2) < 1 || me.kw.shot) return null;
  const s = Math.sign(foe.x - me.x) || 1;
  const wall = s > 0 ? me.x < 130 : me.x > me.scene.worldW - 130; // lưng sát mép sân, hết chỗ lùi
  if (foe.pins.length) {
    const spare = Math.max(...foe.pins.map((n) => n.until)) - now - LIFT - TUNE.tapShot.tap; // gõ xong mà họ vẫn còn bị ghim bấy lâu
    if (spare < 60) return null;
    if (gap >= TAP_FAR) return { go: true, held: true, odds: 1 };
    if (spare > 250 && !wall) return { go: false, held: true };
    return gap >= TAP_NEAR ? { go: true, held: true, odds: 1 } : null;
  }
  // Không bị ghim: chỉ gõ khi họ ở thật xa (tay súng thì không chạy tới nên gần hơn được)
  const need = foe.char.gun ? 380 : 620;
  if (gap > need) return { go: true, odds: 0.05 };
  const coming = -s * foe.torso.velocity.x > 2;
  return gap > need - 200 && !wall && !coming && !foe.isStunned(now) ? { go: false } : null;
}

// Mốc: số của chiêu lúc bài đánh dưới đây được viết (2026-12-28). Máy so TUNE với mốc rồi tự đổi cách đánh (src/aitune.js).
// KHÔNG sửa bảng này khi chỉnh TUNE, sửa theo là máy hết biết số đã đổi. Chỉ sửa khi viết lại bài đánh.
// power: tổng sát thương (cộng điểm cho hiệu ứng riêng); time: lấy đà cộng thu về (ms)
// Release thả vật đang ghim thì không so, lúc nào có vật trúng đường là thả
const MARK = {
  basic: { power: 10, time: 600 },
  barrage: { power: 30, time: 480, reach: 176, range: 135 },
  tapShot: { power: 50, time: 2500 },
  rubble: { power: 96, time: 520 },
};
const { worth, longer, closeIn } = gauge(TUNE, MARK, {
  basic: (B) => B.damage,
  barrage: (B) => B.damage * B.hits,
  tapShot: (B) => B.damage,
  rubble: (B) => B.damage * B.count,
}, { tapShot: (B) => B.tap, rubble: (B) => B.duration });
const salePlan = (me, foe, gap, now, scene) => weigh((can) => salePick(me, foe, gap, now, scene, can), {
  worth, slots: [['barrage'], [], ['tapShot'], ['rubble']], jab: { ready: me.basicReady(now) >= 1 && gap < 190, key: 'basic' },
});
// Chọn chiêu: { slot, odds: tỉ lệ tung mỗi khung hình, now: tung ngay, không chờ vào tầm }; null: chưa có chiêu nào hợp lúc này
// can: ô nào được đưa ra (weigh hỏi lại khi có chiêu đáng hơn hẳn)
function salePick(me, foe, gap, now, scene, can) {
  const ready = (i) => me.specialReady(now, i) >= 1;
  const use = (i) => can(i) && ready(i);
  const dy = foe.torso.position.y - me.torso.position.y;
  let rocks = 0; // mọi viên đá đang treo
  let over = 0; // số viên ngay trên đầu đối thủ
  let shots = 0; // số vật đã đầy lực mà đường bay trúng đối thủ
  for (const p of scene.projectiles) {
    if (!mine(me)(p)) continue;
    if (isRubble(p)) {
      rocks += 1;
      if (Math.abs(p.x - foe.x) < p.r + 16 && p.y < foe.torso.position.y - 40) over += 1;
    } else if (tapCharge(p) >= 0.95 || (p.shot && tapCharge(p) > 0.4 && gap < 170)) {
      const u = toward(p, foe);
      if (u.x * p.ox + u.y * p.oy > 0.985) shots += 1;
    }
  }
  const stuck = foe.pins.length > 0 || foe.isStunned(now);
  // Đợi đối thủ đứng dưới ít nhất hai viên (hay không chạy được) rồi mới thả
  const crush = over >= 2 || (over && (stuck || foe.hp <= TUNE.rubble.damage));
  if ((shots || over) && ready(1)) return { slot: 1, must: true, odds: shots || crush ? 0.25 : 0.03, now: true };
  const tap = can(2) && tapStance(me, foe, gap, now);
  if (tap) return { slot: 2, key: 'tapShot', odds: tap.go ? tap.odds : 0, now: true, slow: !tap.held }; // chưa đủ xa thì mới chọn sẵn ô, saleAdvice lo việc lùi
  const storm = !!aiOf(foe).storm?.(foe); // đối thủ đang xả đạn: đấm liên hoàn chặn hết
  if (me.sharp && use(0) && !storm && gap < 200 + longer('barrage')) {
    if (sureRush(me, foe, TUNE.barrage)) return { slot: 0, key: 'barrage', odds: 0.5, now: true };
  } else if (use(0) && ((gap < 190 + longer('barrage') && Math.abs(dy) < 80) || (storm && gap < 420))) return { slot: 0, key: 'barrage', odds: storm ? 0.5 : stuck ? 0.2 : 0.06, now: storm, range: closeIn('barrage') }; // từ 190 là chọn rồi tự bước vào cho vừa tầm
  if (use(3) && !rocks && gap < TUNE.rubble.range) return { slot: 3, key: 'rubble', odds: 0.035 };
  return null;
}

// Trả về { move } muốn đi, { basic, aim } ra Kinetic Punch; null nếu đánh như thường
// Máy base: đối thủ đang chạy thẳng vào và đòn nối theo đã sẵn thì mới đặt bẫy trước chân họ
function baitTrap(me, foe, gap, now) {
  const run = -Math.sign(foe.x - me.x) * foe.torso.velocity.x;
  return run > 3 && gap > (230) && foe.isGrounded() && (me.specialReady(now, 0) >= 1 || me.specialReady(now, 2) >= 1) && chance(0.2);
}

function saleAdvice(me, foe, now, scene) {
  const { kw } = me;
  if (!kw) return null;
  const o = me.torso.position;
  let threat = null;
  let pinned = null;
  let near = 620;
  for (const p of scene.projectiles) {
    if (p.dead || isRubble(p)) continue;
    const d = Math.hypot(p.x - o.x, p.y - o.y) - p.r;
    if (isFoe(p.owner, me) && !p.pinned) {
      if ((!threat || d < threat.d) && (p.x - o.x) * p.vx + (p.y - o.y) * p.vy < 0) threat = { p, d };
    } else if (p.owner === me && p.pinned && tapCharge(p) < 1 && d < near && Math.abs(p.y - o.y) - p.r < 190) {
      near = d;
      pinned = p;
    }
  }
  const ready = me.basicReady(now) >= 1 && now >= me.cooldownUntil;
  const gap = Math.abs(foe.x - me.x);
  const toFoe = me.aimAt(foe);
  // Đấm vào viên đang lao tới cho nó dừng lại
  // (tính cả lúc lấy đà), mỗi viên có lúc phản ứng không kịp
  if (threat && ready && threat.d < 60 + Math.hypot(threat.p.vx, threat.p.vy) * 11 && threat.p.id !== kw.saw) {
    kw.saw = threat.p.id;
    if (Math.random() < 0.65) return { basic: true, aim: unit(threat.p.x - o.x, threat.p.y - o.y + 28) };
  }
  // Sắp gõ Tap Shot: lùi cho đủ xa, đủ rồi thì đứng lại
  const s = Math.sign(foe.x - me.x) || 1;
  const tap = tapStance(me, foe, gap, now);
  if (tap) return { move: tap.go ? 0 : -s, stay: true };
  // Đang gõ dở viên Tap Shot (bị đánh ngắt giữa chừng): đứng phía bên kia viên đạn, xa đối thủ mà vẫn trong tầm gõ
  if (pinned?.shot) {
    const dx = pinned.x - s * (TUNE.tap.range - 45) - me.x;
    return { move: Math.abs(dx) > 25 ? Math.sign(dx) : 0, stay: true };
  }
  // Thấy đối thủ ngắm súng từ xa: có lúc đoán đúng lúc súng nổ mà đấm đón viên đạn
  if (ready && foe.drawAt && foe.drawAt !== kw.seen && now - foe.drawAt > 600) {
    kw.seen = foe.drawAt;
    if (Math.random() < 0.55) return { basic: true, aim: toFoe };
  }
  // Vật đã đầy lực nằm ngay giữa mình và đối thủ mà lệch hướng: đấm vào cho nó quay về phía họ
  if (ready && gap > 150) {
    const off = scene.projectiles.find((p) => {
      if (!mine(me)(p) || isRubble(p) || tapCharge(p) < 0.95) return false;
      const u = toward(p, foe);
      const v = unit(p.x - o.x, p.y - o.y + 28);
      return u.x * p.ox + u.y * p.oy < 0.97 && Math.hypot(p.x - o.x, p.y - o.y) - p.r < 150 && v.x * toFoe.x + v.y * toFoe.y > 0.95;
    });
    if (off) return { basic: true, aim: toFoe };
  }
  if (pinned && gap > 90) {
    // Đứng lại bên vật đang bị ghim cho Kraft Work gõ
    const dx = pinned.x - o.x;
    return { move: near > TUNE.tap.range - 35 ? Math.sign(dx) : 0, stay: true };
  }
  const held = foe.pins.length && Math.max(...foe.pins.map((n) => n.until)) - now;
  const set = kw.traps.some((t) => Math.abs(t.x - foe.x) < 110);
  if (ready && !set && me.floorY - o.y < 125 && !(held > 350) && gap < 430 && (me.sharp ? baitTrap(me, foe, gap, now) : chance(0.03))) {
    // Đặt bẫy: đối thủ ở gần thì ngay dưới chân họ, còn xa thì trước đường họ đi tới
    const dx = Math.max(40, Math.min(gap, 135));
    if (!scene.terrain.isPit(me.x + s * dx)) return { basic: true, aim: unit(s * dx, me.floorY - o.y + 28) };
  }
  // Đối thủ đang bị ghim mà đấm liên hoàn đã sẵn: lao vào
  if (held > 300 && gap > 120 && me.specialReady(now, 0) >= 1) return { move: s, stay: true };
  // Đối thủ đang bị ghim: trong tầm thì đấm, chưa đấm được thì lùi ra khỏi tầm tay họ
  if (held && ready && gap < 170) return { basic: true, aim: toFoe };
  if (held && gap < 230 && me.specialReady(now, 0) < 1) return { move: -s, stay: true };
  // Chưa đấm được mà đối thủ áp sát, sắp ra đòn: có lúc lùi ra
  if (!ready && gap < 190 && foe.basicReadyAt - now < 150 && chance(0.1)) return { move: -s, stay: true };
  // Đá đang treo, Release đã sẵn: đứng dưới đá nhử đối thủ vào, đừng đuổi theo ra ngoài
  if (!foe.char.gun && gap > 150 && gap < 420 && me.specialReady(now, 1) >= 1) {
    const rocks = scene.projectiles.filter((p) => isRubble(p) && mine(me)(p));
    if (now - (kw.lureSeen || 0) > 4000 || now < kw.lureSeen) kw.lureFrom = now; // lượt nhử mới
    if (rocks.length > 2 && now - kw.lureFrom < LURE_MAX) {
      kw.lureSeen = now;
      const dx = rocks.reduce((n, p) => n + p.x, 0) / rocks.length - me.x;
      return { move: Math.abs(dx) > 70 ? Math.sign(dx) : 0, stay: true };
    }
  }
  return {};
}

// Khối máy: ComAI, aisense, comsharp hỏi ở đây, không biết tên nhân vật. Nghĩa từng mục: đầu src/aisense.js
const armed = (f, scene) => scene.projectiles.some((p) => p.pinned && !p.dead && p.owner === f && !isRubble(p)); // đang ghim vật (không kể đá)
const ai = {
  plan: salePlan,
  temper: () => ({ wait: 1.1, dodge: 1.25, space: 1.4, bait: 1.4 }), // cẩn thận, tính toán: né nhiều, nhử lâu, chờ thời
  advice: saleAdvice, // ghim đạn đang lao tới, đặt bẫy, đứng lại bên vật đang bị ghim cho Kraft Work gõ
  dodge: 0.55,
  noDuck: true, // thân tự ghim đạn, đấm đón còn lời hơn cúi
  basicBox: [110, 170],
  basicClose: true,
  // Người khác dè chừng Sale
  catchesShots: true,
  // Đang đấm liên hoàn về phía me: đạn bắn tới bị ghim hết. Ở sau lưng hắn thì bắn được
  // Tap Shot chốt hướng đúng lúc bắn: nhảy sát lúc đó (30 ms; 70 ms là quá sớm, đạn chốt theo người đã nhấc lên) thì viên đạn bay dưới chân
  danger(f, now) {
    const tap = tapShotIn(f, now);
    return tap === null ? null : { key: `t${f.kw.shot}`, leap: now + tap - 30, wide: true };
  },
  casting: (f) => !!f.kw.shot || !!(f.kw.snapFrom && !f.kw.snapped),
  farReady: (f, now) => (f.specialReady(now, 1) >= 1 && armed(f, f.scene) ? 1 : 0), // Release chỉ đáng sợ khi đang có vật bị ghim; Tap Shot phải gõ 3 giây nên lúc sẵn chiêu thì chưa cần vội
  snapping: (f, now) => (f.kw.snapFrom && !f.kw.snapped && f.scene.projectiles.some((p) => p.pinned && !p.dead && p.owner === f) ? now - f.kw.snapFrom : null),
  loaded: armed,
  overhead: (scene, me) => scene.projectiles.some((p) => !p.dead && isRubble(p) && p.pinned && p.owner !== me && Math.abs(p.x - me.x) < p.r + 20 && p.y < me.torso.position.y),
};

// ===================== KHAI BÁO NHÂN VẬT =====================
// Tên, Stand, hình vẽ, chiêu thường và bộ chiêu đặc biệt. characters.js chỉ gom danh sách các nhân vật.
// ---------- Sale — Kraft Work ----------
// Stand điều khiển động năng: hút hết động năng của vật nó chạm vào, ghim chặt giữa không trung,
// rồi gõ nhẹ nhiều lần để nạp lại lực và thả ra cùng lúc (trận Sale đấu Mista trên xe tải, Capri).
// Dáng đi, chạy (src/gait.js): thong thả, tự tin, người hơi ngả sau, tay buông lỏng; chạy thì nhẹ, nảy
const GAIT = {
  walk: { width: 86, duty: 0.46, glide: 1.25, lift: 10, low: 6, bob: 4, lean: -0.05, roll: 0.02, head: -0.03, main: [0.02, 0.18, 0.2, 0.12], off: [0.02, 0.18, 0.2, 0.12] },
  run: { width: 94, duty: 0.36, glide: 1, lift: 28, low: 8, bob: 6, lean: 0.12, roll: 0.03, head: 0, main: [0, 0.7, 0.3, 0.18], off: [0, 0.7, 0.3, 0.18] },
};

const sale = {
  id: 'sale',
  tune: TUNE, // số liệu ở đầu file; trang design/chinh-so.html đọc và ghi khối này
  ai,
  name: 'Sale',
  stand: 'Kraft Work',
  standColor: 0x4dff7a,
  // Lối chơi: kẻ phản đòn, áp sát. Ghim vật bay, đứng gần cho Kraft Work gõ nạp lực (nội tại), rồi Release thả đồng loạt.
  pinShots: TUNE.pin,
  gait: GAIT,
  standMelee: true, // Kraft Work là Stand cận chiến: Stand ra đánh thay Sale
  look: { sn: 'sale' }, // hình vẽ trong src/figures/stick/sale.js
  standLook: { sn: 'kraftWork', aura: [0xff4136, 0xffd0c0, 0xff8f74] },
  basic: TUNE.basic,
  basicSpan: 190, // đứng yên mà đánh thường thì trúng người cách bấy nhiêu (đo trong trận, tâm tới tâm); chỉ để máy biết giữ khoảng cách. Đổi tầm đánh thường thì đo lại
  habits: { space: 1, bait: 2600, punish: 1, wait: 0.7 }, // nết của máy base: cẩn thận, tính toán, chờ thời
  specials: [
    tuned(TUNE.barrage, {
      name: 'Kinetic Barrage',
      get duration() {
        const B = TUNE.barrage;
        return B.windup + B.ms + B.lag;
      },
      run(f, opp, now) {
        startFlurry(f, now, TUNE.barrage, FISTS);
      },
    }),
    tuned(TUNE.release, {
      name: 'Release',
      aimless: true,
      anytime: true, // đang khựng, bị đánh bay, bị khoá vẫn dùng được (saleTick)
      can: hasPinned,
      dry(f) {
        f.scene.popText(f, 'NOTHING LOCKED', '#4dff7a'); // không có gì để thả: không mất hồi chiêu
        sfx(f.scene, 'denied', f.x);
      },
      run(f, opp, now) {
        startRelease(f, now);
      },
    }),
    tuned(TUNE.tapShot, {
      name: 'Tap Shot',
      get duration() {
        return LIFT + TUNE.tapShot.tap + 400;
      },
      run(f, opp, now, scene) {
        startTapShot(f, now, scene);
      },
    }),
    tuned(TUNE.rubble, {
      name: 'Rubble Lock',
      run(f, opp, now) {
        startRubble(f, now);
      },
    }),
  ],
};

export default sale;
