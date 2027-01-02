// Cơ chế riêng của Sale (Kraft Work): ghim vật bay, gõ nạp lực, thả đồng loạt; Kinetic Punch và bẫy, Kinetic Barrage, Dead Stop / Release, Tap Shot, Loose Stones / Rubble Lock.
// Fighter.js và GameScene.js chỉ gọi vào đây. Trạng thái:
// - f.kw (chỉ Sale): dữ liệu thuần, vật bay nhớ bằng id, bục nhớ bằng số thứ tự, để Mandom tua được (saveSale / loadSale);
// - f.pins (ai cũng có): các bộ phận đang bị bẫy ghim chặt;
// - trên vật bay đang ghim: p.tapMs đã gõ được bao lâu, p.ox / p.oy hướng sẽ bay, p.turned hướng do cú đấm chỉnh, p.shot viên đạn Tap Shot, p.full sát thương gốc.

import { isFoe, isMate, others } from '../sides.js';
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
import { takeHold } from '../holdkey.js';
import { inFrame } from '../gravity.js';
import { armLeft, canSpecial, hasLimb } from '../limbs.js';
import { dropBike, jailed, riding } from './josuke.js';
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
    reach: 122, // cả Stand lao tới, nắm đấm với xa bấy nhiêu tính từ chỗ Stand đứng
    lunge: 12, // nhoài tới
    windup: 200, // lấy đà, rất ngắn (ms)
    active: 200, // nắm đấm có hiệu lực bấy lâu (ms)
    lag: 400, // thu tay (ms)
    cooldown: 2400, // hồi chiêu (ms)
  },
  // Vật bị ghim giữa trời (đạn, thiên thạch, vật của map)
  pin: {
    speed: 30, // tốc độ bay đi lúc được thả
    hold: 20000, // ghim bấy lâu; hết giờ thì vật đã gõ tự bắn đi, chưa gõ thì rơi xuống (ms)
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
    max: 3, // số bẫy tối đa; đặt thêm thì bẫy cũ nhất mất
    reach: 200, // với tới mặt đất, tường, bục cách Sale bấy nhiêu
    dig: 270, // đấm chéo xuống: với tới mặt đất, bục cách Sale bấy nhiêu (đủ cho góc chếch từ khoảng 30 độ)
    ms: 10000, // bẫy còn bấy lâu (ms)
    half: 38, // bẫy rộng mỗi bên
    pinMs: 2500, // bộ phận chạm bẫy bị ghim bấy lâu (ms)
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
  // Dead Stop (bấm ô 2): đứng thế chờ, Kraft Work chắn trước mặt. Đòn từ phía trước bị chặn: đòn tay thì tay họ bị ghim, vật bay thì bị ghim giữa trời.
  // Không chặn được: túm, vụ nổ, đòn từ sau lưng. Hồi RIÊNG với Release
  deadStop: {
    cooldown: 12000, // hồi chiêu, tính từ lúc tung (ms)
    range: 220, // máy chỉ tung khi đối thủ trong tầm này
    windup: 120, // vào thế (ms), lúc này chưa chặn
    wait: 1500, // chờ bấy lâu (ms)
    lag: 320, // không chặn được gì thì đứng hở bấy lâu (ms)
    recover: 160, // chặn trúng rồi thì bấy lâu sau cử động lại được; trong lúc đó vẫn còn chặn. Chiêu bắn nhiều phát thì chặn tới hết phát cuối (ms)
    pinMs: 2500, // tay họ bị ghim bấy lâu (ms)
  },
  // Release (giữ ô 2, giữ được cả lúc đang choáng): Kraft Work đứng sau lưng búng tay, mọi vật đang ghim trên cả map cùng bay đi; chưa gõ thì rơi xuống. Đang bị đánh vẫn dùng được
  release: {
    cooldown: 1000, // hồi chiêu, tính từ lúc tung, hồi riêng với Dead Stop (ms)
    hold: 180, // giữ nút bấy lâu là Release (ms)
    duration: 320, // bận bấy lâu (ms)
    range: 2000, // máy chỉ tung khi đối thủ trong tầm này
    windup: 200, // giơ tay bấy lâu rồi búng (ms)
  },
  // Tap Shot: đứng yên gõ nhẹ một viên đạn, gõ đủ thì viên đạn treo tại chỗ và Sale đi lại được. Bấm lần nữa (cả lúc đang gõ) là búng tay bắn đi, bay về chỗ đối thủ đứng ở cú gõ cuối. Bị đánh giữa chừng thì viên đạn vẫn đứng đó, giữ lực đã gõ
  tapShot: {
    cooldown: 15000, // hồi chiêu, tính từ lúc tung (ms)
    range: 1400, // máy chỉ tung khi đối thủ trong tầm này
    tap: 2500, // gõ bấy lâu thì đủ lực (ms)
    damage: 50, // sát thương khi gõ đủ; bắn sớm thì yếu hơn theo tỉ lệ
    knock: 17, // lực hất văng
    speed: 48, // tốc độ đạn
  },
  // Loose Stones (bấm ô 4): Sale tự ném ba viên đá xoè ra; bấm lần nữa lúc đá còn bay thì cả ba bị ghim giữa trời, từ đó như mọi vật bị ghim
  stones: {
    cooldown: 6000, // hồi chiêu, tính từ lúc ném (ms)
    range: 620, // máy chỉ ném khi đối thủ trong tầm này
    windup: 180, // lấy đà (ms)
    lag: 220, // thu tay (ms)
    count: 3, // số viên đá
    damage: 20, // sát thương của tất cả các viên cộng lại
    knock: 7, // lực hất văng mỗi viên
    speed: 17, // tốc độ bay (px mỗi khung hình)
    gravity: 0.3, // rơi nhanh dần bấy nhiêu mỗi khung hình
    fan: 13, // hai viên cạnh nhau lệch nhau bấy nhiêu độ
    size: 8, // bán kính mỗi viên
    max: 99, // số đá được treo cùng lúc; quá thì viên cũ nhất rơi xuống
  },
  // Rubble Lock (giữ ô 4): đấm xuống đất, đá bật lên rồi bị ghim trên đầu và quanh Sale. Người và vật bay đều đi xuyên qua đá; không gõ được; thả ra hay hết giờ thì rơi xuống
  rubble: {
    cooldown: 8000, // hồi chiêu của ô 4 sau chiêu này (ms)
    press: 200, // giữ nút bấy lâu là Rubble Lock (ms)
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
const FRAME_MS = 1000 / 60;
const LIFT = 260; // Tap Shot: đưa viên đạn từ hông lên trước mặt
const SNAP_KEEP = 380; // Release: búng xong giữ dáng bấy lâu rồi mới biến
const SLAM_AT = 230; // Rubble Lock: nắm đấm chạm đất lúc này
const FISTS = { fist: 0x9dca7b, dark: 0x5f9150, cuff: 0x2b6c63, light: 0xd0ebae, glow: GREEN }; // màu nắm đấm Kraft Work
const SHOW_MS = 420; // Loose Stones: ghim đá thì Kraft Work hiện sau lưng bấy lâu
const PALM = 46; // Dead Stop: bàn tay chặn cách vai Kraft Work bấy nhiêu

export const newKW = () => ({ traps: [], tapId: 0, k: 0, cx: 0, cy: 0, side: 1, phase: -1, shot: 0, shotFrom: 0, snapFrom: 0, snapped: false, snapId: 0, slamFrom: 0, stopFrom: 0, palmAt: 0, palmX: 1, palmY: 0, volleyTo: 0, volleyBy: -1, relMs: 1, relReady: 0, throwFrom: 0, threw: false, aimX: 1, aimY: 0, pinFrom: 0 });
const TIMES = ['shotFrom', 'snapFrom', 'slamFrom', 'stopFrom', 'palmAt', 'volleyTo', 'relReady', 'throwFrom', 'pinFrom']; // mốc giờ trong f.kw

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
  for (const k of TIMES) f.kw[k] = later(s.kw[k]);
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
export function startRelease(f, now, id = 0) {
  Object.assign(f.kw, { snapFrom: now, snapped: false, snapId: id, pinFrom: 0 });
}
const hasPinned = (f) => f.scene.projectiles.some(mine(f));
const snapping = (kw) => kw.snapFrom > 0 && !kw.snapped;

// Đang choáng, khựng, bị khoá
const reeling = (f, now) => f.isStunned(now) || now < f.staggerUntil || now < f.dazeUntil || !!f.heldBy;

// Gọi đầu Fighter.update, trước khi xét bấm hay giữ (src/holdkey.js). Lo những lần bấm không đi đường thường (Fighter.useSpecial):
// - Release: hồi riêng với Dead Stop cùng ô, lúc nào cũng phải giữ nút, giữ được cả lúc đang choáng, khựng, bị đánh bay hay bị khoá;
// - bấm lần hai của Tap Shot (bắn) và Loose Stones (ghim đá), lúc ô đó còn đang hồi.
export function saleTick(f, input, now) {
  if (f.kw && f.heldWant && now >= f.specialBuf) f.heldWant = false; // giữ nút mà quá giờ nhớ vẫn chưa ra được: bỏ, không thì ô 2 đóng mãi (gate)
  if (!f.kw || !input || f.hp <= 0 || f.mods.sleep || now < f.hushUntil) return input;
  if (f.special?.anytime) return releaseTick(f, input, now);
  if ((input.special || now < f.specialBuf) && !reeling(f, now) && !f.isFrozen(now) && !f.gripTarget && canSpecial(f, f.slot)) return secondPress(f, input, now);
  return input;
}
function releaseTick(f, input, now) {
  const { kw } = f;
  const want = f.heldWant && now < f.specialBuf;
  if (!want || (!reeling(f, now) && (now < f.busyUntil || f.gripTarget || f.isFrozen(now)))) return input;
  f.heldWant = false;
  f.specialBuf = 0;
  if (now >= kw.relReady && canSpecial(f, f.slot)) {
    if (hasPinned(f)) {
      kw.relMs = Math.max(1, TUNE.release.cooldown * (f.raging ? RULES.special.rageCooldown : 1));
      kw.relReady = now + kw.relMs;
      f.busyUntil = Math.max(f.busyUntil, now + TUNE.release.duration);
      startRelease(f, now);
    } else {
      f.scene.popText(f, 'NOTHING LOCKED', '#4dff7a'); // không có gì để thả: không mất hồi chiêu
      sfx(f.scene, 'denied', f.x);
    }
  }
  return { ...input, special: false };
}
const shotOf = (f) => f.scene.projectiles.find((p) => p.shot && mine(f)(p));
const flying = (f) => f.scene.projectiles.filter((p) => p.kind === 'stone' && !p.dead && !p.pinned && !p.falling && !p.launched && p.owner === f);
const throwing = (kw) => kw.throwFrom > 0 && !kw.threw;
function secondPress(f, input, now) {
  const { kw } = f;
  const sp = f.special;
  const wait = () => {
    f.specialBuf = now + RULES.input.buffer; // bấm hơi sớm: nhớ lại
    return { ...input, special: false };
  };
  const done = () => {
    f.specialBuf = 0;
    return { ...input, special: false };
  };
  if (sp?.tune === TUNE.tapShot) {
    const p = shotOf(f);
    if (!p || snapping(kw)) return input;
    if (kw.shot === p.id ? !tapped(p) : now < f.busyUntil) return wait();
    fireShot(f, p, now);
    return done();
  }
  if (sp?.tune === TUNE.stones) {
    if (throwing(kw)) return input.special ? wait() : input;
    const list = flying(f);
    if (!list.length) return input;
    pinStones(f, list, now);
    return done();
  }
  return input;
}

// Tap Shot, bấm lần hai: búng tay như Release nhưng chỉ thả đúng viên đạn đó
function fireShot(f, p, now) {
  const { kw } = f;
  if (kw.shot) f.rootUntil = now;
  kw.shot = 0;
  f.standUntil = now;
  f.busyUntil = now + TUNE.release.duration;
  p.pinUntil = Math.max(p.pinUntil, now + TUNE.release.windup + 500);
  startRelease(f, now, p.id);
}

// ---------- Loose Stones ----------
function startStones(f, now) {
  const S = TUNE.stones;
  const a = f.aimInput;
  const u = a && Math.hypot(a.x, a.y) > 0.3 ? unit(a.x, a.y) : unit(f.face, -0.12); // không đẩy joystick: ném thẳng ra trước, hơi chếch lên
  Object.assign(f.kw, { throwFrom: now, threw: false, aimX: u.x, aimY: u.y, pinFrom: 0 });
  f.rootUntil = f.busyUntil = now + S.windup + S.lag;
  f.standUntil = now; // Sale tự ném, Kraft Work không hiện
}
function throwStones(scene, f) {
  const S = TUNE.stones;
  const { kw } = f;
  const sh = f.shoulder();
  const a = Math.atan2(kw.aimY, kw.aimX);
  for (let i = 0; i < S.count; i++) {
    const b = a + ((i - (S.count - 1) / 2) * S.fan * Math.PI) / 180;
    const damage = Math.round((S.damage * (i + 1)) / S.count) - Math.round((S.damage * i) / S.count); // chia đều, cộng lại đúng bằng S.damage
    scene.spawnProjectile({ kind: 'stone', owner: f, x: sh.x + kw.aimX * 40, y: sh.y + kw.aimY * 40, vx: Math.cos(b) * S.speed, vy: Math.sin(b) * S.speed, gravity: S.gravity, r: S.size, damage, knock: S.knock, light: true, special: true, seed: Math.random() * 1000 + i });
  }
  sfx(scene, 'stone_throw', f.x);
}
function pinStones(f, list, now) {
  const { scene } = f;
  for (const p of list) {
    scene.pinProjectile(p, f, now, TUNE.pin.hold);
    scene.burst(p.x, p.y, p.r + 8, GREEN);
  }
  const hung = scene.projectiles.filter((p) => p.kind === 'stone' && mine(f)(p));
  while (hung.length > TUNE.stones.max) scene.dropProjectile(hung.shift());
  f.kw.pinFrom = now;
}

// ---------- Dead Stop ----------
function startStop(f, now) {
  const D = TUNE.deadStop;
  Object.assign(f.kw, { stopFrom: now, palmAt: 0, volleyTo: 0, pinFrom: 0 });
  f.rootUntil = f.busyUntil = now + D.windup + D.wait + D.lag;
  f.standUntil = now; // Kraft Work hiện theo saleOut: hết giờ chờ là mờ đi, Sale đứng hở một mình
  sfx(f.scene, 'dead_stop', f.x);
}
// Đang chặn được: trong lúc chờ, và một chút sau cú chặn (năm con dao của Checkmate tới sát nhau).
// Đã chặn một phát của chiêu bắn nhiều phát thì chặn nốt các phát sau của đúng người đó (volleyTo; by bỏ trống: ai cũng tính)
function stopOn(f, now, by) {
  const { kw } = f;
  if (!kw?.stopFrom || f.halted || f.hp <= 0) return false;
  const D = TUNE.deadStop;
  if (kw.palmAt && now < kw.volleyTo && (!by || f.scene.fighters.indexOf(by) === kw.volleyBy)) return true;
  return kw.palmAt ? now < kw.palmAt + D.recover : now >= kw.stopFrom + D.windup && now < kw.stopFrom + D.windup + D.wait;
}
const own = (f, fn) => inFrame(f.scene, f.lay || 0, fn, true); // tính trong khung của f (Cape Canaveral: hai người đứng khác chiều trọng lực)
// Đòn của by tới từ phía trước mặt g không. Stand đã rời xa chủ (Donut, Pucci lái từ xa) thì tính từ chỗ Stand
function inFront(g, by, now) {
  return own(g, () => {
    let { x } = by;
    if (by.char.standMelee && by.standVisible(now)) {
      const b = by.standBase(now);
      if (Math.abs(b.x - x) > 170) x = b.x;
    }
    return (x - g.x) * g.face > -14;
  });
}
// GameScene.checkStandHits hỏi: nắm đấm sắp bị chặn thì đừng vẽ tia chớp trúng đòn
export const stopping = (g, by, now) => stopOn(g, now, by) && !isMate(by, g) && inFront(g, by, now);

// Bàn tay Kraft Work đưa ra đón đòn tới từ điểm from (khung của g). Trả về chỗ lòng bàn tay
function raisePalm(g, from, now) {
  const { kw } = g;
  const b = g.standBase(now);
  const u = unit((from.x - b.x) * g.face > 8 ? from.x - b.x : g.face * 8, clamp(from.y - b.y - 8, -70, 60));
  if (!kw.palmAt) {
    Object.assign(kw, { palmAt: now, palmX: u.x, palmY: u.y });
    g.rootUntil = g.busyUntil = now + TUNE.deadStop.recover;
  }
  return { x: b.x + u.x * PALM, y: b.y + 8 + u.y * PALM, u };
}
function stopFx(scene, at, r) {
  scene.burst(at.x, at.y, r, GREEN);
  punchImpact(scene, { ...at, from: { x: at.x + at.u.x * 40, y: at.y + at.u.y * 40 } }, 0.9);
  sfx(scene, 'stop_catch', at.x);
  scene.hitstop(200);
}

// GameScene.applyHit hỏi trước khi trừ máu. true: đòn bị chặn. Vụ nổ, cú quăng (noEcho) thì không; vật bay có stopShot lo riêng
export function saleGuard(scene, by, g, atk, now) {
  if (atk.noEcho || atk.shot || by === g || !stopOn(g, now, by) || now < g.iframeUntil || !inFront(g, by, now)) return false;
  const mate = isMate(by, g);
  if (mate && by.jo) return false; // Crazy Diamond đang chữa cho mình
  const again = g.kw.palmAt > 0;
  own(g, () => {
    const a = by.attack;
    const fist = a?.melee ? by.standFist(now) : null;
    const from = fist?.from || { x: by.x, y: by.torso.position.y - 20 };
    const at = raisePalm(g, from, now);
    if (fist && a.aim) {
      // nắm đấm dừng ngay ở lòng bàn tay (Fighter.standPunch)
      const u = unit(a.aim.x, a.aim.y);
      a.ward = Math.max(12, (at.x - from.x) * u.x + (at.y - from.y) * u.y - 10);
      by._plan = null;
    }
    if (!again) stopFx(scene, at, 20);
  });
  if (atk.legs && by.jo && !riding(by)) {
    // Xe máy không người lái: chính chiếc xe bị ghim
    const bikes = scene.projectiles.filter((p) => p.kind === 'bike' && p.owner === by && !p.pinned && !p.dead);
    const near = bikes.sort((p, q) => Math.abs(p.x - g.x) - Math.abs(q.x - g.x))[0];
    if (near) {
      scene.pinProjectile(near, g, now, TUNE.pin.hold);
      return true;
    }
  }
  if (!mate) foil(scene, by, now);
  return true;
}
// Đòn của by bị chặn: bỏ đòn đang ra, tay kẹt cứng ở chỗ họ đứng
const STAGED = ['oku', 'puc', 'gio', 'jo', 'judge', 'knives', 'donut', 'finger', 'inhale', 'blink']; // đòn nhiều bước: bỏ hẳn
function foil(scene, by, now) {
  if (by.halted || by.hp <= 0 || jailed(by)) return;
  if (riding(by)) dropBike(by);
  const a = by.attack;
  if (a) {
    a.until = Math.min(a.until || now, now);
    a.end = Math.min(a.end || now, now + 200);
    a.caught = false;
    if (STAGED.some((k) => a[k])) by.later(now + 1, () => by.attack?.no === a.no && (by.attack = null)); // khung sau mới bỏ: mã của đòn đó còn đang chạy dở
    by.rootUntil = Math.min(by.rootUntil, now);
    by.busyUntil = Math.min(by.busyUntil, now + 200);
  }
  if (by.mods.wolf) return;
  const side = armLeft(by, a?.arm || (by.face > 0 ? 'R' : 'L'));
  if (!hasLimb(by, 'a' + side)) return; // không còn tay nào để ghim
  releasePins(by);
  pin(by, 'lArm' + side, by.pose()['hand' + side], -1, now, TUNE.deadStop.pinMs);
  scene.burst(by.pins[0].x, by.pins[0].y, 16, GREEN);
  scene.popText(by, 'LOCKED!', '#4dff7a');
}

// GameScene.updateProjectiles hỏi lúc một vật bay chạm vào Sale hay Kraft Work. true: vật bị ghim ngay trước lòng bàn tay, không mất máu
export function stopShot(scene, g, p, now) {
  if (!stopOn(g, now, p.owner) || now < g.iframeUntil) return false;
  return own(g, () => {
    const v = Math.hypot(p.vx, p.vy) || 1;
    if ((p.vx / v) * g.face > 0.3) return false; // tới từ sau lưng
    const again = g.kw.palmAt > 0;
    const at = raisePalm(g, { x: p.fromX ?? p.x, y: p.fromY ?? p.y }, now);
    if (!again) stopFx(scene, at, Math.min(p.r, 60) + 10);
    if (p.castEnd > now) {
      // Còn phát nữa: giơ tay chờ tới lúc phát cuối bay tới nơi
      const fly = (Math.hypot(p.owner.x - g.x, p.owner.torso.position.y - g.torso.position.y) / v) * FRAME_MS;
      g.kw.volleyTo = Math.max(g.kw.volleyTo, p.castEnd + fly + TUNE.deadStop.recover);
      g.kw.volleyBy = scene.fighters.indexOf(p.owner);
      g.rootUntil = g.busyUntil = Math.max(g.busyUntil, g.kw.volleyTo);
    }
    if (isRubble(p)) {
      p.dead = true;
      crumble(scene, p.x, p.y, p.r);
      return true;
    }
    const d = p.r + (p.kind === 'knife' ? 14 : 4);
    p.x = scene.insideX(at.x + at.u.x * d);
    p.y = Math.min(at.y + at.u.y * d, scene.terrain.h(p.x) - p.r * 0.5 - 4);
    scene.pinProjectile(p, g, now, TUNE.pin.hold);
    scene.popText(g, 'LOCK!', '#4dff7a');
    return true;
  });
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
  f.kw.pinFrom = 0;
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
  kw.pinFrom = 0;
  if (kw.stopFrom || throwing(kw)) {
    kw.stopFrom = kw.palmAt = kw.volleyTo = kw.throwFrom = 0;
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
        const one = byId(scene, kw.snapId);
        if (kw.snapId && one && mine(f)(one)) {
          unpin(scene, one, f); // Tap Shot, bấm lần hai
          scene.cameras.main.shake(150, 0.011);
          scene.hitstop(70);
        } else if (!kw.snapId && !scene.over) releaseAll(scene, f);
      }
      if (t > TUNE.release.windup + SNAP_KEEP) kw.snapFrom = 0;
    }
    stepStop(f, now);
    stepThrow(f, scene, now);
    stepTap(f, scene, now, dt);
    stepShot(f, scene, now);
    stepTraps(f, scene, now);
  }
  for (const f of list) if (!f.halted) stepPins(f, scene, now);
}

function stepStop(f, now) {
  const { kw } = f;
  const D = TUNE.deadStop;
  if (kw.stopFrom && now < kw.volleyTo) {
    const by = f.scene.fighters[kw.volleyBy];
    if (f.heldBy || f.isStunned(now)) kw.volleyTo = 0;
    else if (by && by.hp > 0 && !by.isStunned(now)) return;
    else kw.volleyTo = f.rootUntil = f.busyUntil = now; // họ bị cắt ngang, không còn phát nào nữa: thôi chờ
  }
  if (kw.stopFrom && (f.heldBy || f.isStunned(now) || now >= (kw.palmAt ? kw.palmAt + D.recover : kw.stopFrom + D.windup + D.wait + D.lag))) kw.stopFrom = kw.palmAt = 0;
  if (kw.pinFrom && now >= kw.pinFrom + SHOW_MS) kw.pinFrom = 0;
}
function stepThrow(f, scene, now) {
  const { kw } = f;
  const S = TUNE.stones;
  if (!kw.throwFrom) return;
  if (!kw.threw && (f.heldBy || f.isStunned(now))) kw.throwFrom = 0;
  else if (!kw.threw && now >= kw.throwFrom + S.windup) {
    kw.threw = true;
    if (!scene.over) throwStones(scene, f);
  } else if (kw.threw && now >= kw.throwFrom + S.windup + S.lag) kw.throwFrom = 0;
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

// Máy của đối thủ: viên Tap Shot còn bao lâu nữa thì bay đi (ms), null là chưa búng tay
function tapShotIn(f, now) {
  const { kw } = f;
  return kw.snapId && snapping(kw) ? kw.snapFrom + TUNE.release.windup - now : null;
}

// Tap Shot: viên đạn đi theo tay từ hông lên trước mặt, đứng đó cho Kraft Work gõ (stepTap). Đủ lực thì treo lại, hướng bay đã chốt ở cú gõ cuối, Sale đi lại được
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
  kw.shot = 0;
  f.rootUntil = f.busyUntil = now + 80;
  f.standUntil = now;
  p.pinUntil = now + TUNE.pin.hold; // hết giờ này thì tự bắn đi (unpin)
  scene.burst(p.x, p.y, 18, GREEN);
}

// Nội tại: đứng gần vật đang bị ghim (trừ đá) thì gõ, đầy vật này mới sang vật kia. Bỏ dở thì lần sau gõ tiếp.
function stepTap(f, scene, now, dt) {
  const { kw } = f;
  let p = null;
  const shot = byId(scene, kw.shot);
  const atk = f.attack;
  const free = !scene.over && !kw.slamFrom && !kw.pinFrom && !f.isStunned(now) && now >= f.staggerUntil && now >= f.busyUntil && !f.heldBy && !f.isFrozen(now) && !(atk && now < atk.start + 260) && !inFlurry(f, now);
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
    if (p.dead || p.alive || p.pinned || p.star || isRubble(p) || scene.ownLoose(f, p)) continue;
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

function pin(o, part, at, plat, now, ms = TUNE.trap.pinMs) {
  const b = o[part];
  const up = upper(part);
  o.pins.push({ part, x: at.x, y: at.y, angle: b.angle, up: up ? Wrap(o[up].angle) : 0, base: part.startsWith('lArm') ? Wrap(o[up].angle) : 0, plat, until: now + ms });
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
  for (const k of TIMES) if (kw[k]) kw[k] += dt;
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
  if (!kw || kw.throwFrom) return false; // Loose Stones: Sale tự ném
  return kw.k > 0.05 || kw.snapFrom > 0 || kw.slamFrom > 0 || kw.pinFrom > 0 || (kw.stopFrom > 0 && (kw.palmAt > 0 || now < kw.stopFrom + TUNE.deadStop.windup + TUNE.deadStop.wait));
};
export const saleBehind = (f) => !!(f.kw?.snapFrom || f.kw?.pinFrom); // búng tay, ghim đá thì đứng sau lưng Sale
export const saleGuarding = (f) => !!f.kw?.stopFrom; // Dead Stop: đứng chắn trước mặt

// Dáng và tay của chính Sale (Fighter hỏi mỗi khung): Dead Stop chống hông, ngửa đầu; Loose Stones ngả ra sau rồi vung tay ném
function throwBeat(kw, now) {
  const S = TUNE.stones;
  const t = now - kw.throwFrom;
  const out = out3(seg(t, S.windup - 60, S.windup + 30));
  return { wind: out3(seg(t, 0, S.windup * 0.6)) * (1 - out), out, rest: 1 - seg(t, S.windup + S.lag * 0.5, S.windup + S.lag) };
}
const exposed = (kw, now) => !kw.palmAt && now >= kw.stopFrom + TUNE.deadStop.windup + TUNE.deadStop.wait;
export function saleStance(f, now) {
  const { kw } = f;
  if (!kw) return null;
  if (kw.stopFrom) return exposed(kw, now) ? { lean: 0.2, low: 5, legs: [-0.22, -0.02, 0.22, 0.3], k: 0.24, head: 0.25 } : { lean: -0.09, low: 2, legs: [-0.2, -0.1, 0.24, 0.1], k: 0.26, head: -0.3 };
  if (!kw.throwFrom) return null;
  const { wind, out, rest } = throwBeat(kw, now);
  const m = (back, go) => (back * wind + go * out) * rest;
  return { lean: m(-0.26, 0.34), low: 4 + m(4, 9), legs: [-0.2 + m(-0.15, -0.45), -0.02 + m(0, 0.05), 0.2 + m(0.2, 0.35), 0.24 + m(0.3, 0.5)], k: 0.42 };
}
export function saleHand(f, s, now) {
  const { kw } = f;
  if (!kw || (!kw.stopFrom && !kw.throwFrom)) return null;
  const front = s === (f.face > 0 ? 'R' : 'L');
  const sh = f.shoulder();
  if (kw.stopFrom) return front && !exposed(kw, now) ? { x: sh.x + f.face * 5, y: sh.y + 42 } : null;
  if (!front) return null;
  const { wind, out, rest } = throwBeat(kw, now);
  const down = { x: sh.x + f.face * 8, y: sh.y + 48 };
  const at = out > 0 ? mix({ x: sh.x - f.face * 40, y: sh.y + 4 }, { x: sh.x + kw.aimX * 54, y: sh.y + kw.aimY * 54 }, out) : mix(down, { x: sh.x - f.face * 40, y: sh.y + 4 }, wind);
  return mix(down, at, rest);
}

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
  if (kw.pinFrom) return { x: o.x - f.face * 50, y: o.y - 54 + Math.sin(now / 160) * 2 };
  if (kw.stopFrom) return b;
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

  if (kw.pinFrom) {
    // Loose Stones vừa bị ghim: chỉ hiện sau lưng, tay buông
    hand(near, { x: x + f * 11, y: y + 52 });
    hand(far, { x: x - f * 9, y: y + 52 });
    return;
  }
  if (kw.stopFrom) {
    // Dead Stop: hai tay chụm trước ngực chờ; đòn tới thì xoè một bàn tay ra đón
    const k = out3(seg(now, kw.stopFrom, kw.stopFrom + TUNE.deadStop.windup));
    const near0 = { x: x + f * 22, y: y + 15 };
    if (kw.palmAt) {
      const go = out3(seg(now, kw.palmAt - 1, kw.palmAt));
      hand(near, mix(near0, { x: x + kw.palmX * PALM, y: y + 8 + kw.palmY * PALM }, go));
      hand(far, { x: x - f * 7, y: y + 36 });
      return;
    }
    hand(near, mix(pose['hand' + near], near0, k));
    hand(far, mix(pose['hand' + far], { x: x + f * 19, y: y + 19 }, k));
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
const TAP_NEAR = 225; // đối thủ đang bị ghim: cách bấy nhiêu là gõ (ngoài tầm tay họ)
const TAP_PANIC = 200; // đang gõ mà họ vào tới đây: bắn sớm
function tapStance(me, foe, gap, now) {
  if (me.specialReady(now, 2) < 1 || me.kw.shot || shotOf(me)) return null;
  const s = Math.sign(foe.x - me.x) || 1;
  const wall = s > 0 ? me.x < 130 : me.x > me.scene.worldW - 130; // lưng sát mép sân, hết chỗ lùi
  if (foe.pins.length) {
    // Bị ghim không đủ lâu để gõ đầy: gõ tới lúc họ sắp thoát rồi bắn sớm (saleSteer)
    const left = Math.max(...foe.pins.map((n) => n.until)) - now;
    return left > LIFT + 1100 && gap >= TAP_NEAR ? { go: true, held: true, odds: 1 } : null;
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
  basic: { power: 10, time: 600, reach: 122 },
  barrage: { power: 30, time: 480, reach: 176, range: 135 },
  tapShot: { power: 50, time: 2500 },
  stones: { power: 20, time: 400 },
  rubble: { power: 96, time: 520 },
};
const { worth, longer, closeIn } = gauge(TUNE, MARK, {
  basic: (B) => B.damage,
  barrage: (B) => B.damage * B.hits,
  tapShot: (B) => B.damage,
  stones: (B) => B.damage,
  rubble: (B) => B.damage * B.count,
}, { tapShot: (B) => B.tap, rubble: (B) => B.duration });
const basicAt = () => Math.max(60, 190 + longer('basic')); // vào gần bấy nhiêu thì đánh thường
// Nhớ chiêu vừa chọn (kw.want) để biết lần bấm tới là bấm hay giữ (ai.hold, saleSteer)
function salePlan(me, foe, gap, now, scene) {
  const best = chooseMove(me, foe, gap, now, scene);
  if (me.kw) Object.assign(me.kw, { want: best ? best.key || 'release' : '', wantAt: now, wantOdds: best?.press || 0 });
  return best;
}
const chooseMove = (me, foe, gap, now, scene) => weigh((can) => salePick(me, foe, gap, now, scene, can), {
  worth, slots: [['barrage'], [], ['tapShot'], ['stones', 'rubble']], jab: { ready: me.basicReady(now) >= 1 && gap < basicAt(), key: 'basic' },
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
  let hung = 0; // đá Loose Stones đang treo
  let half = 0; // số vật Kraft Work còn đang gõ dở trong tầm tay
  for (const p of scene.projectiles) {
    if (!mine(me)(p)) continue;
    if (p.kind === 'stone') hung += 1;
    if (!isRubble(p) && tapCharge(p) < 0.95 && contact(me, p).gap < TUNE.tap.range) half += 1;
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
  // Release hồi riêng với Dead Stop nên không theo ô hồi: ở đây chỉ chọn sẵn ô, saleSteer bấm (press: tỉ lệ mỗi khung hình)
  if ((shots || over) && now >= me.kw.relReady && canSpecial(me, 1)) return { slot: 1, must: true, odds: 0, press: crush || (shots && (!half || gap < 230)) ? 0.25 : 0.03, now: true };
  const stop = ready(1) && stopChance(me, foe, gap, now, scene);
  if (stop) return { slot: 1, key: 'deadStop', must: true, odds: stop, now: true, duel: true };
  const tap = can(2) && tapStance(me, foe, gap, now);
  if (tap) return { slot: 2, key: 'tapShot', odds: tap.go ? tap.odds : 0, now: true, slow: !tap.held }; // chưa đủ xa thì mới chọn sẵn ô, saleAdvice lo việc lùi
  const storm = !!aiOf(foe).storm?.(foe); // đối thủ đang xả đạn: đấm liên hoàn chặn hết
  if (me.sharp && use(0) && !storm && gap < 200 + longer('barrage')) {
    if (sureRush(me, foe, TUNE.barrage)) return { slot: 0, key: 'barrage', odds: 0.5, now: true };
  } else if (use(0) && ((gap < 190 + longer('barrage') && Math.abs(dy) < 80) || (storm && gap < 420))) return { slot: 0, key: 'barrage', odds: storm ? 0.5 : stuck ? 0.2 : 0.06, now: storm, range: closeIn('barrage') }; // từ 190 là chọn rồi tự bước vào cho vừa tầm
  if (use(3) && !rocks && gap < TUNE.rubble.range) return { slot: 3, key: 'rubble', odds: 0.035 };
  if (use(3) && hung < 3 && gap > 190 && gap < TUNE.stones.range && Math.abs(dy) < 120) return { slot: 3, key: 'stones', odds: 0.03, now: true };
  return null;
}

// Dead Stop: họ đang lấy đà ngay trước mặt, hay vật to đang lao tới. Trả về tỉ lệ tung mỗi khung hình, 0: không
function stopChance(me, foe, gap, now, scene) {
  if (reeling(me, now)) return 0;
  const a = foe.attack;
  if (a && !a.rush && !a.toss && now < a.start + 40 && gap < TUNE.deadStop.range) return 0.25;
  const o = me.torso.position;
  const big = scene.projectiles.some((p) => {
    if (p.dead || p.pinned || p.harmless || isRubble(p) || !isFoe(p.owner, me) || (p.damage || 0) < 15) return false;
    const v = Math.hypot(p.vx, p.vy);
    return (p.x - o.x) * p.vx + (p.y - o.y) * p.vy < 0 && Math.hypot(p.x - o.x, p.y - o.y) - p.r < v * 16;
  });
  if (big) return 0.25;
  return me.slot === 1 && gap < 170 && foe.char.basic.kind !== 'toss' && foe.basicReady(now) >= 1 && !foe.isStunned(now) && !foe.pins.length ? 0.02 : 0; // đứng sát, đòn của họ đã sẵn: đoán trước
}

// Những lần bấm mà ô chiêu còn đang hồi: Release, bắn viên Tap Shot, ghim ba viên đá đang bay
// Vật này mà thả ra lúc này thì có trúng đối thủ không: đá thì rơi thẳng xuống, vật đã gõ thì bay theo hướng đã chốt
function wouldHit(p, foe) {
  const T = foe.torso.position;
  if (isRubble(p) || !tapped(p)) return Math.abs(p.x - T.x) < p.r + 16 && p.y < T.y - 40;
  const u = p.ox || p.oy ? { x: p.ox, y: p.oy } : toward(p, foe);
  const [dx, dy] = [T.x - p.x, T.y - 10 - p.y];
  return dx * u.x + dy * u.y > 0 && Math.abs(dx * u.y - dy * u.x) < p.r + 38;
}
// Đang choáng, bị khoá: giữ Release nếu vật đang ghim bay trúng được đối thủ (người dùng yêu cầu 2026-12-29)
function panic(me, foe, now, out, scene) {
  if (now < me.kw.relReady || now < me.hushUntil || !canSpecial(me, 1) || !scene.projectiles.some((p) => mine(me)(p) && wouldHit(p, foe))) return false;
  if (!chance(me.sharp ? 0.3 : 0.12)) return false;
  if (me.slot === 1) out.special = out.held = true;
  else out.cycle = true;
  return true;
}

function saleSteer(me, foe, now, out, scene) {
  const { kw } = me;
  if (!kw || snapping(kw)) return false;
  if (reeling(me, now)) return panic(me, foe, now, out, scene);
  const gap = Math.abs(foe.x - me.x);
  if (me.slot === 1 && kw.want === 'release' && now - kw.wantAt < 60 && now >= me.busyUntil && now >= kw.relReady && chance(kw.wantOdds)) {
    out.special = out.held = true;
    return true;
  }
  if (kw.shot && me.slot !== 2) {
    out.cycle = chance(0.3); // đang gõ thì giữ ô 3, lạc sang ô khác là không bắn sớm được
    return true;
  }
  if (me.slot === 2) {
    const p = shotOf(me);
    if (!p || !tapped(p)) return !!kw.shot;
    const u = toward(p, foe);
    const left = foe.pins.length ? Math.max(...foe.pins.map((n) => n.until)) - now : Infinity;
    // Đang gõ mà họ áp sát (tính cả quãng họ chạy thêm trong lúc búng tay): bắn sớm ngay, gõ được bao nhiêu hay bấy nhiêu (người dùng yêu cầu 2026-12-29)
    const rush = Math.max(0, Math.sign(foe.x - me.x) * (me.torso.velocity.x - foe.torso.velocity.x)) * (TUNE.release.windup / FRAME_MS);
    const near = gap - rush < TAP_PANIC && Math.abs(foe.torso.position.y - me.torso.position.y) < 200;
    const go = kw.shot ? near || (tapCharge(p) > 0.3 && left < TUNE.release.windup + 150) : now >= me.busyUntil && u.x * p.ox + u.y * p.oy > 0.985;
    if (!go || !chance(0.3)) return !!kw.shot; // đang gõ: đứng yên gõ tiếp, đừng đổi ô
    out.special = true;
    return true;
  }
  if (me.slot === 3) {
    // Đá đã qua mặt họ, sắp chạm đất, hay sắp ra khỏi tầm gõ mà họ còn xa: ghim lại để gõ
    const s = Math.sign(foe.x - me.x) || 1;
    const go = flying(me).some((p) => (p.x - foe.x) * s > 25 || (p.vy > 0 && scene.terrain.h(p.x) - p.y < 45) || (gap > 280 && (p.x - me.x) * s > 120));
    if (!go || !chance(0.35)) return false;
    out.special = true;
    return true;
  }
  return false;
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
  let pinned = null;
  let near = 620;
  for (const p of scene.projectiles) {
    if (p.dead || isRubble(p)) continue;
    const d = Math.hypot(p.x - o.x, p.y - o.y) - p.r;
    if (p.owner === me && p.pinned && tapCharge(p) < 1 && d < near && Math.abs(p.y - o.y) - p.r < 190) {
      near = d;
      pinned = p;
    }
  }
  const ready = me.basicReady(now) >= 1 && now >= me.cooldownUntil;
  const gap = Math.abs(foe.x - me.x);
  const toFoe = me.aimAt(foe);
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
  if (!ready && gap < basicAt() && foe.basicReadyAt - now < 150 && chance(0.1)) return { move: -s, stay: true };
  // Đá đang treo, Release đã sẵn: đứng dưới đá nhử đối thủ vào, đừng đuổi theo ra ngoài
  if (!foe.char.gun && gap > 150 && gap < 420 && now >= kw.relReady) {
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
  basicAt,
  steer: saleSteer,
  hold: (me) => (me.slot === 1 && me.kw.want === 'release') || (me.slot === 3 && me.kw.want === 'rubble'),
  temper: () => ({ wait: 1.1, dodge: 1.25, space: 1.4, bait: 1.4 }), // cẩn thận, tính toán: né nhiều, nhử lâu, chờ thời
  advice: saleAdvice, // ghim đạn đang lao tới, đặt bẫy, đứng lại bên vật đang bị ghim cho Kraft Work gõ
  dodge: 0.55,
  waits: true, // đứng yên chờ, vật bay tới thì ghim: đo thấy lời hơn là nhảy vòng qua (Giorno thắng 75% so với 80%)
  noDuck: true, // thân tự ghim đạn, đấm đón còn lời hơn cúi
  basicBox: [110, 170],
  basicClose: true,
  // Người khác dè chừng Sale
  catchesShots: true,
  // Đang đấm liên hoàn về phía me: đạn bắn tới bị ghim hết. Ở sau lưng hắn thì bắn được
  // Tap Shot chốt hướng từ cú gõ cuối: nhảy ngay trước lúc búng tay thì viên đạn bay dưới chân. Dead Stop: đừng đánh vào (túm thì được)
  danger(f, now, me) {
    if (f.kw.stopFrom && !f.kw.palmAt) return me?.char.basic.kind === 'toss' ? null : { key: `d${f.kw.stopFrom}`, still: true };
    const tap = tapShotIn(f, now);
    return tap === null ? null : { key: `t${f.kw.snapId}`, leap: now + tap - 30, wide: true };
  },
  shut: (f) => stopOn(f, f.scene.now),
  lagUntil: (f) => (f.kw.stopFrom && exposed(f.kw, f.scene.now) ? f.busyUntil : 0),
  casting: (f) => !!f.kw.shot || snapping(f.kw),
  farReady: (f, now) => (now >= f.kw.relReady && armed(f, f.scene) ? 1 : 0), // Release, Tap Shot chỉ đáng sợ khi đang có vật bị ghim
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
  // đứng yên mà đánh thường thì trúng người cách bấy nhiêu (đo trong trận, tâm tới tâm); chỉ để máy biết giữ khoảng cách
  get basicSpan() {
    return 190 + longer('basic');
  },
  habits: { space: 1, bait: 2600, punish: 1, wait: 0.7 }, // nết của máy base: cẩn thận, tính toán, chờ thời
  specials: [
    tuned(TUNE.barrage, {
      name: 'Kinetic Barrage',
      blocks: true, // loạt đấm chặn được vật bay: máy dùng để đỡ (src/comparry.js)
      get duration() {
        const B = TUNE.barrage;
        return B.windup + B.ms + B.lag;
      },
      run(f, opp, now) {
        startFlurry(f, now, TUNE.barrage, FISTS);
      },
    }),
    tuned(TUNE.deadStop, {
      name: 'Dead Stop / Release', // bấm / giữ
      noBounce: true, // thế đỡ đòn, không quét vào ai: vật dội đòn không cản
      anytime: true, // Release: đang khựng, bị đánh bay, bị khoá vẫn dùng được (saleTick)
      hold: { ms: () => TUNE.release.hold, open: (f) => f.scene.now >= f.kw.relReady, part: (f) => 1 - (f.kw.relReady - f.scene.now) / f.kw.relMs, bare: true }, // open: bản giữ hồi riêng
      gate: (f) => (f.heldWant ? false : undefined), // giữ nút thì để saleTick tung Release, không đụng tới hồi của Dead Stop
      get duration() {
        const D = TUNE.deadStop;
        return D.windup + D.wait + D.lag;
      },
      run(f, opp, now) {
        startStop(f, now);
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
    tuned(TUNE.stones, {
      name: 'Loose Stones / Rubble Lock', // bấm / giữ
      hold: { ms: () => TUNE.rubble.press, can: (f) => !throwing(f.kw) && !flying(f).length, bare: true }, // đá còn bay: bấm là ghim ngay (saleTick)
      get duration() { return TUNE.stones.windup + TUNE.stones.lag; },
      run(f, opp, now) {
        if (!takeHold(f)) return startStones(f, now);
        f.startCooldown(now, f.slot, TUNE.rubble.cooldown);
        f.standUntil = f.busyUntil = now + TUNE.rubble.duration;
        startRubble(f, now);
      },
    }),
  ],
};

export default sale;
