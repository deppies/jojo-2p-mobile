// Chiêu của Viviano Westwood (Planet Waves): đánh dùi cui, gọi thiên thạch, Giant Meteor, khoá cổ (Cell Lock nằm ở Fighter.rushLock).
// Lối chơi: gọi thiên thạch rơi chậm về phía mình, rồi giữ (Cell Lock) hoặc đẩy (Baton Strike) đối thủ vào đường bay.
// Số liệu để cân bằng nằm hết trong TUNE ngay dưới đây; file chung (Fighter, GameScene, ComAI) chỉ gọi các hàm ở đây.
// Trạng thái nằm hết trong f.attack và viên thiên thạch (dữ liệu thuần) nên Mandom tua lại được.
import Phaser from 'phaser';
import { begin } from '../figures/core.js';
import { px } from '../figures/props.js';
import { ITEMS } from '../figures/stick/index.js';
import { tuned } from '../specials.js';
import { showReach } from '../reach.js';

const rand = (a, b) => a + Math.random() * (b - a);

// ===================== SỐ LIỆU WESTWOOD (chỉnh ở đây) =====================
// Đơn vị: ms = mili giây (1000 = 1 giây). damage: máu bị trừ (máu gốc 180). knock: lực hất văng.
// Bản dev: gõ TUNE.westwood trong Console để xem và đổi thử ngay trong trận.
export const TUNE = {
  // Baton Strike (chiêu thường): rút dùi cui vung ngang, đánh bay đối thủ về sau; đang bay vẫn trúng được thiên thạch
  basic: {
    kind: 'baton', name: 'Baton Strike', // kiểu chiêu và tên hiện trên màn hình: đừng đổi
    damage: 10,
    knock: 15, // lực đánh bay (ngang, về phía Westwood vung)
    windup: 220, active: 140, recover: 260,
    lunge: 9, // bước tới theo cú vung
    cooldown: 2500, // hồi chiêu thường (ms)
  },
  // Meteor Shower: Planet Waves chỉ tay lên trời, sau đó một loạt thiên thạch xoè hình quạt bay qua đối thủ về phía Westwood
  meteorShower: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    lock: 3200, // tung lúc đang Cell Lock: ghì thêm bấy lâu rồi mới quật
    duration: 940, // Westwood bận bấy lâu
    callMs: 700, // Planet Waves chỉ tay lên trời bấy lâu
    fallAt: 4000, // tính từ lúc tung chiêu, bấy lâu sau thiên thạch mới hiện ra
    count: 6, // số viên (ít nhất 3); viên cuối nhắm thẳng giữa người và hất văng
    damage: 5, knock: 2, size: 12, travel: 100, // các viên đầu: chỉ làm khựng. travel: số khung hình bay (60 khung = 1 giây)
    lastDamage: 10, lastKnock: 12, lastSize: 15, lastTravel: 118, // viên cuối
    speed: 20,
  },
  // Giant Meteor: một viên rất to bay thẳng chậm về chỗ Westwood đứng lúc nó hiện ra, rơi tới giữa trời thì vỡ tung một phát thành các mảnh bắn mọi phía
  giantMeteor: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    lock: 1150,
    duration: 1340,
    callMs: 1100,
    fallAt: 6000,
    size: 120, // bán kính
    frames: 190, // số khung hình bay (60 khung = 1 giây)
    damage: 40, // viên to, trúng trước khi vỡ
    knock: 18,
    breakAt: 0.7, // vỡ khi bay được bấy nhiêu phần đường (0 đến 1; 1 là không vỡ)
    shards: 6, // số mảnh, văng ra cùng lúc
    shardDamage: 15, // mỗi mảnh: làm khựng, không hất văng
    shardKnock: 3,
    shardSize: 42, // bán kính mảnh (mỗi mảnh to nhỏ lệch nhau 15%)
    shardSpeed: 8, // tốc độ văng ra (mỗi mảnh lệch nhau 25%)
    shardGravity: 0.14, // mảnh rơi nhanh dần: số càng to càng rơi gấp
  },
  // Cell Lock: lao một quãng ngắn tới khoá đối thủ, ghì rồi quật ra. Đang ghì vẫn tung được chiêu đặc biệt khác
  cellLock: {
    cooldown: 6000, // hồi chiêu, tính từ lúc tung (ms)
    range: 160, // máy chỉ tung khi đối thủ trong tầm này
    damage: 4, // lúc khoá trúng
    slam: 7, // lúc quật ra
    knock: 12,
    speed: 13, // tốc độ lao tới
    windup: 390, // lấy đà
    active: 150, // còn tính trúng trong bấy lâu
    hold: 3000, // ghì bấy lâu rồi quật
    lag: 350, // nghỉ sau cú lao
  },
};
// ==========================================================================

const M = Phaser.Physics.Matter.Matter;
const clamp = Phaser.Math.Clamp;
const ease = (t) => t * t * (3 - 2 * t);

// ---------- Gọi thiên thạch ----------
const CALL_RAISE = 260; // lấy đà: Planet Waves hạ tay rồi vung lên chỉ trời
const CALL_DROP = 240; // gọi xong: hạ tay xuống, thu về

// Gọi thiên thạch: Westwood đứng yên, chỉ Planet Waves chỉ tay lên trời (người dùng chọn) ms mili giây.
// Gọi xong thì đi lại bình thường, tới fallAt mili giây kể từ lúc tung chiêu release(t) mới cho thiên thạch hiện ra rơi xuống và chốt hướng bay.
// Đòn nhẹ không cắt được (trong truyện Westwood bị đấm tới tấp vẫn vô thức gọi được thiên thạch);
// bị đánh văng, bị ghim cứng hay bị khóa cổ trong lúc gọi thì thiên thạch không tới.
export function callMeteors(f, now, ms, fallAt, release) {
  f.attack = { call: true, melee: true, special: true, no: ++f.punchNo, start: now, until: now + ms, end: now + ms + CALL_DROP, damage: 0, knock: 0 };
  f.rootUntil = Math.max(f.rootUntil, now + ms + CALL_DROP);
  f.later(now + ms, (t) => {
    if (f.slamFrom > t - ms || f.isStunned(t) || f.isFrozen(t) || f.heldBy || f.mugBy) return;
    f.later(t + fallAt - ms, (t2) => f.hp > 0 && release(t2));
  });
}

// Tay Planet Waves đang giơ tới đâu: 0 buông, 1 chỉ thẳng lên trời; âm là đang hạ xuống lấy đà
function callLift(a, now) {
  const t = now - a.start;
  if (t < 90) return -0.25 * ease(t / 90);
  if (t < CALL_RAISE) return -0.25 + 1.25 * ease((t - 90) / (CALL_RAISE - 90));
  return now < a.until ? 1 : Math.max(0, 1 - (now - a.until) / CALL_DROP);
}

// Độ giơ tay của Planet Waves lúc vẽ (1 nếu không phải đang gọi)
export function standLift(f, now) {
  const a = f.attack;
  return a && a.call ? clamp(callLift(a, now), 0, 1) : 1;
}

// ---------- Tan biến trước khi chạm Westwood ----------
const GONE = 45; // cách người bấy nhiêu là tan hết (nửa thân rộng khoảng 25)
const CREEP = 1; // tốc độ lúc sắp tan hết
const BRAKE = 0.06; // càng gần càng chậm: tốc độ tối đa = CREEP + khoảng cách còn lại x BRAKE (số nhỏ thì hãm từ xa hơn), không phụ thuộc speed trong TUNE
// Điểm trên người f (đoạn thẳng từ đầu tới chân) gần (x, y) nhất, và khoảng cách tới đó
function bodyGap(f, x, y) {
  const a = f.head.position;
  const [l, r] = [f.foot(f.lLegL), f.foot(f.lLegR)];
  const [bx, by] = [(l.x + r.x) / 2 - a.x, (l.y + r.y) / 2 - a.y];
  const k = clamp(((x - a.x) * bx + (y - a.y) * by) / (bx * bx + by * by || 1), 0, 1);
  const at = { x: a.x + bx * k, y: a.y + by * k };
  return { at, d: Math.hypot(x - at.x, y - at.y) };
}

// Cứ bay tiếp như bây giờ thì có đâm vào người gọi không (viên bị hút về Westwood thì luôn có, khỏi hỏi): tính trước đường rơi tới lúc chạm đất
function willHit(scene, p) {
  let [x, y, vy] = [p.x, p.y, p.vy];
  for (let i = 0; i < 90; i++) {
    if (bodyGap(p.owner, x, y).d < 22 + p.r * 1.15) return true;
    vy += p.gravity || 0;
    x += p.vx;
    y += vy;
    if (y > scene.terrain.h(x) - p.r * 0.5) return false;
  }
  return false;
}

// Thiên thạch của mình sắp đâm vào mình thì bay chậm dần, nhỏ dần, rã thành khói bụi, không bao giờ chạm vào người (như truyện).
// p.fade: cỡ lúc vẽ (1 nguyên cỡ), sát thương và vùng trúng đối thủ giữ nguyên. Trả về true khi đã tan hết.
// Mảnh chỉ bay ngang hay rơi bên cạnh thì KHÔNG tan (willHit).
// Đã bị Kraft Work ghim, gõ hay cột Super Fly dội lại thì là đạn thường, không tan.
export function meltNear(scene, p) {
  if (p.kind !== 'meteor' || p.owner.char.id !== 'westwood' || p.pinned || p.energy || p.falling || p.echoed) return false;
  const { at, d } = bodyGap(p.owner, p.x, p.y);
  const old = p.fade ?? 1;
  const near = clamp((d - GONE) / Math.min(200, 110 + p.r * 1.6), 0, 1) ** 0.6;
  if (old >= 1 && !p.pull && (near >= 1 || !willHit(scene, p))) return false;
  p.fade = near < old ? Math.max(near, old - 0.12) : old < 1 ? old - 0.06 : 1; // đã bắt đầu tan mà bay lướt ra xa thì vẫn tan nốt
  // Hãm lại: chỉ lấy một phần quãng vừa bay trong khung này (đang lượn tới điểm nhắm thì đường bay tính sẵn; đang bay ra xa thì không hãm)
  const go = Math.hypot(p.x - p.fromX, p.y - p.fromY);
  const cap = CREEP + Math.max(0, d - GONE) * BRAKE;
  const toward = (at.x - p.x) * p.vx + (at.y - p.y) * p.vy > 0;
  if (go > cap && !p.giant && (p.fade < 1 || (toward && p.pull)) && (!p.pull || p.frame > p.frames)) {
    p.x = p.fromX + ((p.x - p.fromX) * cap) / go;
    p.y = p.fromY + ((p.y - p.fromY) * cap) / go;
  }
  if (p.fade >= 1) return false;
  const size = p.r * Math.max(0.35, p.fade);
  if (p.fade <= 0.06) {
    for (let i = 0; i < 6; i++) dust(scene, p.x, p.y, size * 0.9, (i * Math.PI) / 3); // tan nốt thành một cụm khói
    return true;
  }
  p.smoke = (p.smoke || 0) + 1;
  if (p.smoke % 4 === 0) dust(scene, p.x, p.y, size, rand(0, Math.PI * 2));
  return false;
}

// Một cụm khói bụi: nở ra, bốc lên, nhạt dần
const DUST = [0x8d8480, 0x6b5f5c, 0xb0a49c];
function dust(scene, x, y, r, a) {
  const c = scene.add.circle(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5, r * rand(0.5, 0.8), DUST[Math.floor(Math.random() * 3)], 0.6).setDepth(6);
  scene.tweens.add({ targets: c, x: c.x + Math.cos(a) * r * 1.1, y: c.y + Math.sin(a) * r * 0.6 - 16 - r * 0.5, scale: 1.9, alpha: 0, duration: rand(500, 800), ease: 'Quad.easeOut', onComplete: () => c.destroy() });
}

// ---------- Giant Meteor ----------
const EDGE = 24; // chỗ xuất hiện cách rìa bản đồ ít nhất bấy nhiêu
// Viên to bay thẳng một đường từ một điểm ngẫu nhiên trên trời về chỗ Westwood đứng lúc viên đá hiện ra.
// Đường bay chốt từ đầu: Westwood bước đi thì viên đá cứ lao vào chỗ cũ. KHÔNG hiện dấu báo trước nào (người dùng chọn). o: TUNE.giantMeteor
export function giantMeteor(scene, f, o) {
  const to = { x: f.x, y: f.torso.position.y };
  const r = o.size;
  const top = Math.min(to.y - 1150, -650);
  // Ngẫu nhiên, nhưng bỏ những điểm ngoài rìa bản đồ (camera không tới) và đường bị núi hay vách chắn mất; thử mãi không được thì rơi từ ngay trên đầu
  let x0 = to.x;
  for (let i = 0; i < 14; i++) {
    const x = to.x + (Math.random() * 2 - 1) * 950 * (1 - i / 20);
    if (x < EDGE || x > scene.worldW - EDGE || !pathClear(scene, { x, y: top }, to, r)) continue;
    x0 = x;
    break;
  }
  const vx = (to.x - x0) / o.frames;
  const vy = (to.y - top) / o.frames;
  scene.spawnProjectile({
    kind: 'meteor', giant: true, owner: f, x: x0, y: top, vx, vy, r, damage: o.damage, knock: o.knock, struck: false, frame: 0, frames: o.frames, seed: Math.random() * 1000,
  });
}

function pathClear(scene, from, to, r) {
  for (let k = 0; k < 0.9; k += 0.04) {
    const x = from.x + (to.x - from.x) * k;
    if (from.y + (to.y - from.y) * k > scene.terrain.h(x) - r * 0.6) return false;
  }
  return true;
}

// Còn bao nhiêu khung hình nữa thì viên to vỡ
const untilBreak = (p) => p.frames * TUNE.giantMeteor.breakAt - p.frame;

// Vết nứt trên viên to, để vẽ: k là độ lan ra (0 chưa nứt, 1 nứt khắp mặt), hot là độ sáng loé ngay trước lúc vỡ
export function giantCracks(p) {
  if (p.frame === undefined || TUNE.giantMeteor.breakAt >= 1) return null;
  const left = untilBreak(p);
  const k = clamp(1 - left / 45, 0, 1);
  return k > 0 ? { k: ease(k), hot: clamp(1 - left / 12, 0, 1) } : null;
}

// Vỡ tung: mọi mảnh văng ra cùng lúc, chia đều các phía (lệch ngẫu nhiên), rồi rơi xuống
function shatterGiant(scene, p) {
  const T = TUNE.giantMeteor;
  const turn = rand(0, Math.PI * 2);
  for (let i = 0; i < T.shards; i++) {
    const a = turn + ((i + rand(-0.25, 0.25)) * Math.PI * 2) / T.shards;
    const v = T.shardSpeed * rand(0.75, 1.25);
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    // Bay thẳng rồi rơi, không hút về Westwood
    scene.spawnProjectile({
      kind: 'meteor', shard: true, owner: p.owner, x: p.x + ux * p.r * 0.6, y: p.y + uy * p.r * 0.6, vx: p.vx * 0.5 + ux * v, vy: p.vy * 0.5 + uy * v, gravity: T.shardGravity, r: T.shardSize * rand(0.85, 1.15),
      damage: T.shardDamage, knock: T.shardKnock, light: true, chain: true, seed: Math.random() * 1000,
    });
  }
  scene.burst(p.x, p.y, p.r * 1.2, 0xffa24a);
  scene.burst(p.x, p.y, p.r * 0.8, 0xffffff);
  scene.cameras.main.shake(260, 0.014);
}

// Một khung hình bay của Giant Meteor. Trả về true khi nó hết đường: vỡ tung giữa trời, hoặc nổ khi đập xuống đất.
export function stepGiant(scene, p) {
  p.x += p.vx;
  p.y += p.vy;
  p.frame += 1;
  if (TUNE.giantMeteor.breakAt < 1 && untilBreak(p) <= 0) {
    shatterGiant(scene, p);
    return true;
  }
  if (p.x < -900 || p.x > scene.worldW + 900) return true; // trọng lực đổi chiều giữa đường, viên đá bay ngang ra khỏi map
  if (p.y < scene.terrain.h(p.x) - p.r * 0.6) return false;
  scene.impact(p.x, p.r * 0.8);
  scene.cameras.main.shake(260, 0.014);
  return true;
}

// ---------- Baton Strike ----------
// Rút dùi cui ở hông, vung lên sau lưng, dồn cả người quật ra trước. Trúng thì đối thủ bị đánh bay ra sau,
// không có iframe, nên thiên thạch đang tới vẫn đánh trúng được.
// Đang vung thì chưa tung được chiêu đặc biệt (busyUntil). o: TUNE.basic
export function batonStrike(f, opp, now, o) {
  const aim = f.aimInput;
  const turn = aim && Math.abs(aim.x) > 0.3 ? aim.x : f.face;
  if (Math.abs(turn) > 0.01) f.face = Math.sign(turn);
  const start = now + o.windup;
  const until = start + o.active;
  f.cooldownUntil = until + o.recover;
  f.rootUntil = Math.max(f.rootUntil, until + o.recover * 0.6);
  f.busyUntil = f.rootUntil;
  f.attack = { baton: true, melee: true, basic: true, no: ++f.punchNo, start, until, end: until + o.recover, windup: o.windup, damage: f.boost(o.damage, now), knock: o.knock, dir: f.face, lunge: o.lunge };
}

// Góc dùi cui và cánh tay (0: chĩa thẳng ra trước, dương: lên trên) và độ duỗi tay
const BATON_UP = 2.6; // giơ quá đầu, ra tận sau lưng
function batonPose(a, now) {
  const w = (now - a.start + a.windup) / a.windup;
  if (w < 0.3) return { hip: true, k: w / 0.3 }; // với tay xuống hông nắm cán
  if (w < 1) {
    // rút ra vung lên sau vai, rồi ghì lại ở điểm xa nhất, rung nhẹ vì dồn sức
    const k = ease(clamp((w - 0.3) / 0.42, 0, 1));
    return { ang: -1.2 + (BATON_UP + 1.2) * k + (k >= 1 ? Math.sin(now * 0.9) * 0.04 : 0), ext: 26 + 20 * k };
  }
  if (now < a.until) {
    // quật xuống rất nhanh, qua ngang ngực thì chậm lại
    const s = 1 - (1 - clamp((now - a.start) / 75, 0, 1)) ** 2;
    return { ang: BATON_UP - (BATON_UP + 0.15) * s, ext: 46 + 16 * s };
  }
  // theo đà quật sâu xuống dưới, ghì một nhịp rồi tra về hông
  const r = clamp((now - a.until) / (a.end - a.until), 0, 1);
  const deep = ease(clamp(r / 0.2, 0, 1));
  const back = ease(clamp((r - 0.55) / 0.45, 0, 1));
  return { ang: -0.15 - 0.6 * deep - 0.45 * back, ext: 62 - 34 * back };
}

// Thế thân lúc đánh dùi cui: lấy đà thì ngả ra sau, dồn trọng tâm vào chân sau; quật ra thì gập người lao tới, chân trước khuỵu, chân sau đạp duỗi.
// Trả về { lean, low, legs: [đùi trước, cẳng trước, đùi sau, cẳng sau] (góc, dương là ra sau) }, hoặc null
export function batonStance(f, now) {
  const a = f.attack;
  if (!a || !a.baton || now >= a.end || f.gripTarget) return null;
  if (now < a.start) {
    const k = ease(clamp((now - a.start + a.windup) / (a.windup * 0.7), 0, 1));
    return { lean: -0.5 * k, low: 9 * k, legs: [-0.55, -0.15, -0.35, 0.75].map((q) => q * k) };
  }
  const k = 1 - ease(clamp((now - a.until - 110) / Math.max(1, a.end - a.until - 110), 0, 1));
  return { lean: 0.62 * k, low: 15 * k, legs: [-0.95, 0.12, 0.72, 0.85].map((q) => q * k) };
}

// Bàn tay s của Westwood lúc đánh dùi cui; null: tay buông bình thường
export function actingHand(f, s, now) {
  const a = f.attack;
  if (!a || now >= a.end || !a.baton || f.gripTarget) return null;
  const sh = f.shoulder();
  const d = f.face;
  if (s !== f.gunArm) {
    // tay kia: lấy đà thì chỉ thẳng ra trước nhắm, quật ra thì giật về sau hông
    if (now < a.start) return { x: sh.x + d * 46, y: sh.y + 2 };
    return now < a.until + 110 ? { x: sh.x - d * 30, y: sh.y + 38 } : { x: sh.x + d * 10, y: sh.y + 44 };
  }
  const b = batonPose(a, now);
  const T = f.torso.position;
  if (b.hip) return { x: T.x - d * 4, y: T.y + 24 };
  return { x: sh.x + d * Math.cos(b.ang) * b.ext, y: sh.y + 6 - Math.sin(b.ang) * b.ext };
}

// Độ ngả người (radian, dương: về phía trước) lúc đang ra chiêu; 0: đứng thường
export function actingLean(f, now) {
  const a = f.attack;
  if (!a || now >= a.end || f.gripTarget) return 0;
  if (a.baton) return batonStance(f, now).lean;
  return 0;
}

// Dùi cui đang cầm trên tay (không còn đeo ở hông)
export function batonInHand(f, now) {
  const a = f.attack;
  if (!a || !a.baton || f.isStunned(now)) return false;
  return now > a.start - a.windup * 0.6 && now < a.end - 40;
}

const BATON_SIZE = 1.5;
const BATON_TIP = 32 * BATON_SIZE;
function batonLine(f, now) {
  const b = batonPose(f.attack, now);
  const hand = f.pose()['hand' + f.gunArm];
  const ang = (b.ang ?? -1.2) + (now < f.attack.start ? 0.5 : 0); // lúc kéo về thì đầu gậy ngả ra sau
  return { hand, ang, tip: { x: hand.x + f.face * Math.cos(ang) * BATON_TIP, y: hand.y - Math.sin(ang) * BATON_TIP } };
}

export function drawBaton(g, f, now) {
  const a = f.attack;
  const { hand, ang, tip } = batonLine(f, now);
  const t = now - a.start;
  if (t >= 0 && t < 190) {
    // Vệt quật hình lưỡi liềm: lớp xanh nhạt rộng, lớp trắng gọn bên trong, thuôn dần về phía sau; thêm bóng dùi cui còn sót lại
    const sh = f.shoulder();
    const fade = 1 - t / 190;
    // mép trước của vệt bám đúng đầu gậy đang ở đâu (tay vật lý đi chậm hơn góc tính sẵn một chút)
    let lead = Math.atan2(sh.y + 6 - tip.y, f.face * (tip.x - sh.x));
    if (lead < -1.6) lead += Math.PI * 2;
    const from = Math.max(lead, Math.min(BATON_UP + 0.2, lead + 2.5));
    const at = (q, r) => ({ x: sh.x + f.face * Math.cos(q) * r, y: sh.y + 6 - Math.sin(q) * r });
    for (const [R, w, color, alpha] of [[72 + BATON_TIP, 58, 0x8fc4ff, 0.4], [66 + BATON_TIP, 32, 0xffffff, 0.7]]) {
      const pts = [];
      for (let i = 0; i <= 12; i++) pts.push(at(lead + ((from - lead) * i) / 12, R));
      for (let i = 12; i >= 0; i--) pts.push(at(lead + ((from - lead) * i) / 12, R - w * (1 - i / 12)));
      g.fillStyle(color, alpha * fade);
      g.fillPoints(pts, true);
    }
    for (const n of [1, 2]) {
      const q = Math.min(from, lead + n * 0.35);
      const p0 = at(q, 58);
      const p1 = at(q, 58 + BATON_TIP);
      g.lineStyle(7, 0x20242c, (0.3 / n) * fade);
      g.lineBetween(p0.x, p0.y, p1.x, p1.y);
    }
  }
  begin(g, hand.x, f.face);
  ITEMS.westwood.baton(px(hand, ang, BATON_SIZE));
  return tip;
}

// Dùi cui chạm đối thủ (hay Stand của họ)
export function hitBaton(scene, f, now) {
  const a = f.attack;
  if (a.done) return;
  if (!a.gone) {
    // Bước tới theo cú vung, giậm chân tung bụi
    a.gone = true;
    if (f.isGrounded()) scene.puff(f.x + f.face * 34, f.floorY - 2);
    if (now >= f.stuckUntil) for (const p of [f.torso, f.head]) M.Body.setVelocity(p, { x: f.face * a.lunge, y: p.velocity.y });
  }
  if (now < a.start + 45) return;
  const o = f.opponent;
  const { hand, tip } = batonLine(f, now);
  const sh = f.shoulder();
  const pts = [{ x: sh.x + f.face * 24, y: sh.y + 8 }, hand, { x: (hand.x + tip.x) / 2, y: (hand.y + tip.y) / 2 }, tip];
  for (const q of pts) showReach(scene, { c: [q.x, q.y, 28], k: 'hit' });
  const touched = pts.map((q) => o.standTouch(q.x, q.y, 10, now)).find(Boolean);
  const body = [o.head, o.torso, o.uArmL, o.uArmR, o.uLegL, o.uLegR].map((b) => b.position);
  if (!touched && !body.some((b) => pts.some((q) => Math.hypot(q.x - b.x, q.y - b.y) < 28))) return;
  a.done = true;
  if (touched) scene.hitStand(o, touched, now);
  // Sóng xung kích ở chỗ dùi cui nện vào người
  const at = { x: Math.abs(tip.x - f.x) > Math.abs(o.x - f.x) ? o.x : tip.x, y: Math.max(tip.y, sh.y - 6) };
  scene.shock({ ...at, from: { x: at.x - f.face * 40, y: at.y - 10 } }, 1.5, 0x8fc4ff);
  scene.applyHit(f, o, a, now); // văng bay: Fighter.takeHit
}

// ---------- Máy chơi ----------
// Thiên thạch của f đang trên đường tới
export const meteorsOf = (scene, f) => scene.projectiles.filter((p) => p.kind === 'meteor' && p.owner === f && !p.shard && !p.pinned && !p.falling && !p.struck);

// Ra đòn ngay bây giờ thì thiên thạch có trúng đối thủ không. push: Baton Strike (đối thủ bay lùi), không thì Cell Lock (ghì tại chỗ)
export function meteorComing(scene, me, foe, push) {
  const side = Math.sign(foe.x - me.x) || 1;
  const y = foe.torso.position.y;
  return meteorsOf(scene, me).some((p) => {
    if (!p.giant) return (p.x - foe.x) * side > -60 && Math.hypot(p.x - foe.x, p.y - y) < 620;
    // Sắp vỡ ngay trên đầu đối thủ: mảnh văng xuống quanh đó
    const left = untilBreak(p);
    if (left > 0 && left < 40 && Math.abs(p.x + p.vx * left - foe.x) < 220) return true;
    for (let k = push ? 22 : 16; k < 56; k += 6) {
      const x = push ? foe.x + side * Math.min(250, 12 * (k - 18)) : me.x + side * 40;
      if (Math.hypot(p.x + p.vx * k - x, p.y + p.vy * k - y) < p.r + 20) return true;
    }
    return false;
  });
}

// Giant Meteor của đối thủ sắp quét qua chỗ mình: nên chạy về phía nào (0: không sao)
export function dodgeGiant(scene, me) {
  for (const p of scene.projectiles) {
    if (!p.giant || p.owner === me || p.pinned || p.struck || p.falling || p.energy) continue;
    const y = me.torso.position.y;
    if (p.y > y || p.vy <= 0) continue;
    const n = (y - p.y) / p.vy;
    if (n > 130) continue; // còn lâu
    const x = p.x + p.vx * n;
    const d = me.x - x;
    if (Math.abs(d) < p.r * 1.35 + 40) return { id: p.id, dir: Math.sign(d) || 1 };
  }
  return null;
}

// ===================== KHAI BÁO NHÂN VẬT =====================
// Tên, Stand, hình vẽ, chiêu thường và bộ chiêu đặc biệt. characters.js chỉ gom danh sách các nhân vật.
// ---------- Viviano Westwood — Planet Waves ----------
// Stand kéo thiên thạch từ ngoài vũ trụ rơi chậm về phía chính Westwood; thiên thạch của mình tan biến trước khi chạm mình.
// Lối chơi: gọi thiên thạch rồi giữ đối thủ lại (Cell Lock) hoặc đẩy họ vào đường bay (Baton Strike). Số liệu: TUNE ở đầu file này
const westwood = {
  id: 'westwood',
  tune: TUNE, // số liệu ở đầu file; trang design/chinh-so.html đọc và ghi khối này
  name: 'Viviano Westwood',
  stand: 'Planet Waves',
  standColor: 0x8fa2ff,
  standMelee: false, // Planet Waves không đánh cận chiến: Westwood tự đấm, tự đỡ
  // Đồng phục quản ngục, người to vai
  look: { sn: 'westwood' }, // hình vẽ trong src/sticknodes.js
  standLook: { sn: 'planetWaves', aura: 0xff6a2a },
  standMoves: ['Meteor Shower', 'Giant Meteor'], // Planet Waves chỉ hiện khi gọi thiên thạch
  // Baton Strike: rút dùi cui vung ngang, đối thủ trượt lùi thẳng về phía sau
  basic: TUNE.basic,
  specials: [
    tuned(TUNE.meteorShower, {
      name: 'Meteor Shower',
      run(f, opp, now, scene) {
        // Planet Waves chỉ tay lên trời; một lúc sau khi tung chiêu Westwood mới hút một loạt thiên thạch rơi chậm về chính mình: các viên xòe hình quạt,
        // mỗi viên lượn từ trời phía bên kia đối thủ, đi qua một điểm quanh người đối thủ rồi chụm về Westwood
        const T = TUNE.meteorShower;
        callMeteors(f, now, T.callMs, T.fallAt, () => {
          const n = Math.max(3, T.count);
          const side = Math.sign(opp.x - f.x) || f.face;
          const oy = opp.torso.position.y;
          for (let i = 0; i < n; i++) {
            const last = i === n - 1;
            const s = last ? 0 : (i - (n - 2) / 2) / ((n - 2) / 2); // -1..1 (viên cuối nhắm thẳng giữa người)
            // Điểm nhắm rải dọc và ngang quanh đối thủ, nhưng không vượt qua phía Westwood
            let ax = opp.x + s * 45 + rand(-10, 10);
            if ((ax - f.x) * side < 50) ax = f.x + side * 50;
            const ay = Math.min(oy + 40, oy - s * 70 + rand(-10, 10));
            // Năm viên đầu chỉ làm khựng (dính nhiều viên được), viên cuối tới sau một nhịp và hất văng
            scene.pullMeteor(f, ax, ay, last ? T.lastTravel : T.travel + Math.round(rand(-5, 5)), {
              r: last ? T.lastSize : T.size, damage: last ? T.lastDamage : T.damage, knock: last ? T.lastKnock : T.knock, light: !last, chain: !last, speed: T.speed, y0: -60 - rand(0, 200), spread: 160 + rand(0, 160),
            });
          }
        });
      },
    }),
    tuned(TUNE.giantMeteor, {
      name: 'Giant Meteor',
      run(f, opp, now, scene) {
        // Gọi xong một lúc mới có một viên rất to bay chậm theo đường thẳng, từ một điểm ngẫu nhiên trên trời về chỗ Westwood đứng lúc đó
        callMeteors(f, now, TUNE.giantMeteor.callMs, TUNE.giantMeteor.fallAt, () => giantMeteor(scene, f, TUNE.giantMeteor));
      },
    }),
    tuned(TUNE.cellLock, {
      name: 'Cell Lock',
      run(f, opp, now) {
        // Lao một quãng ngắn tới khóa đối thủ lại như quản ngục ghì tù nhân (Westwood kẹp cổ Jolyne), ghì (hold) rồi quật ra
        f.rushLock(opp, now, TUNE.cellLock);
      },
    }),
  ],
};

export default westwood;
