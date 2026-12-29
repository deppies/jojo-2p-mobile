// Cơ chế riêng của Josuke (Crazy Diamond): tường bê tông và Nhốt, lưỡi máu rồi tim kính hay sỏi, xe máy. Luật: design/chi-tiet/josuke.md.
// Dùng chung với Jotaro: DORA! là ORA! (moves/jotaro.js), Dorarara Rush là đấm liên hoàn (src/flurry.js).
// Trạng thái là dữ liệu thuần nằm trong f.jo (mọi khoảng thời gian là số ms còn lại, không phải mốc giờ) nên Mandom tua lại được:
//   wall { form > 0: các mảnh còn đang bay lên ghép lại (chưa chắn gì), x, y chân tường, plat đứng trên bục nào, hp, left còn đứng bao lâu, age, jail > 0: đang nhốt đối thủ, who: seat của họ, hit, key đòn vừa tính }
//   cut 1: đã vẩy máu, đang chờ lần bấm 2; cutT: từ lúc bấm lần 1 được bấy lâu (ms); cutNo: số thứ tự lần vẩy; marked: đối thủ dính Vết máu, mark: seat của họ
//   bike { phase 'ride' | 'air' (xe đang vỡ, Josuke trên không), v, y mặt đất dưới bánh, spin, tilt, t, rest, join }; loose: xe không người lái còn chạy (vật bay kind 'bike')
// Đòn đang ra nằm trong f.attack.jo: 'wall' | 'cut' | 'heart' | 'pebble' | 'bike'.
import { neediest } from '../aimate.js';
import { hitBy, isMate, others, targets, who } from '../sides.js';
import { growLimb } from '../limbs.js';
import Phaser from 'phaser';
import { tuned } from '../specials.js';
import { bleed } from '../blood.js';
import { barrageHit, drawBarrageBack, drawBarrageFront, hash, poseBarrage } from '../barrage.js';
import { RESTORE, flames } from '../aura.js';
import { tinted } from '../draw.js';
import { chance } from '../chance.js';
import { flurryPath, mix, out3, punchImpact, seg, standLegs, startFlurry, unit } from '../flurry.js';
import { begin, flip } from '../figures/core.js';
import { px } from '../figures/props.js';
import { ITEMS } from '../figures/stick/index.js';
import { PIECES, bikeDiscs } from '../figures/stick/josuke.js';
import { FALL_Y } from '../terrain.js';
import { showReach } from '../reach.js';
import { leadShot, sureRush } from '../comsharp.js';
import { gauge, need, weigh } from '../aitune.js';
import { farThreat, openFor } from '../aisense.js';
import { sfx } from '../audio/sfx.js';
import { drawCracks } from '../flight.js';
import { crumble } from './sale.js';
import { erasing } from './okuyasu.js';

const M = Phaser.Physics.Matter.Matter;
const clamp = Phaser.Math.Clamp;
const ARM = 52; // tay Crazy Diamond dài bấy nhiêu (Fighter.js STAND_ARM)
const PINK = 0xff9ec4;

// ===================== SỐ LIỆU JOSUKE (chỉnh ở đây) =====================
// Đơn vị: ms = mili giây (1000 = 1 giây). damage: máu bị trừ (máu gốc: life.hp trong src/rules.js). knock: lực hất văng.
// Bản dev: gõ TUNE.josuke trong Console để xem và đổi thử ngay trong trận.
export const TUNE = {
  // DORA! (chiêu thường): Crazy Diamond co tay lấy đà rồi đấm một cú nặng, trúng thì đánh bay. Đấm vào tường của mình thì tường vỡ tung, các mảnh văng theo hướng đấm
  basic: {
    kind: 'punch', name: 'DORA!', ora: true, // kiểu chiêu và tên: đừng đổi
    damage: 15, // trúng người hay Stand của họ; trúng tường của mình thì tường vỡ luôn
    knock: 18, // lực đánh bay, bay theo hướng đấm
    reach: 122, // cả Stand lao tới, nắm đấm với xa bấy nhiêu tính từ chỗ Stand đứng
    lunge: 12, // Josuke nhoài tới
    windup: 200, // lấy đà (ms)
    active: 200, // nắm đấm có hiệu lực bấy lâu (ms)
    lag: 400, // thu tay (ms)
    cooldown: 2500, // hồi chiêu (ms)
    chunkDamage: 8, // đấm vỡ tường: sát thương mỗi mảnh, tường vỡ thành 8 mảnh; người đang bị nhốt thì tường chỉ vỡ, không bắn mảnh
  },
  // Dorarara Rush: đấm liên hoàn. Trúng tường thì tường vỡ ở cú cuối, mảnh văng theo hướng đấm. Trúng cả đối thủ lẫn tường thì đối thủ bị Nhốt
  rush: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    range: 135, // máy chỉ tung khi đối thủ trong tầm này
    windup: 200, // lấy đà (ms)
    ms: 2000, // đấm bấy lâu (ms)
    hits: 15, // số cú tính sát thương
    damage: 3, // sát thương mỗi cú (15 cú là 45)
    knock: 18, // lực hất văng của cú cuối
    reach: 176, // nắm đấm xa nhất với tới bấy nhiêu, tính từ người dùng Stand; bằng hình loạt đấm
    half: 58, // nửa bề rộng mảng nắm đấm ở trước mặt Stand; bằng hình loạt đấm
    walk: 0.3, // lúc đấm: tốc độ đi nhân với số này
    turn: 400, // đẩy joystick lúc đang đấm: loạt đấm xoay theo nhanh bấy nhiêu (độ mỗi giây); cú cuối thì chốt hướng
    lag: 260, // thu tay (ms)
    chunkDamage: 2, // tường vỡ ở cú cuối: sát thương mỗi mảnh, tường vỡ thành 8 mảnh; người đang bị nhốt thì tường chỉ vỡ, không bắn mảnh
  },
  // Concrete Wall: đấm liên hoàn xuống đất, các mảnh bắn lên rồi ghép lại thành tường ngay trước mặt. Ghép trúng đối thủ thì Nhốt họ trong tường
  wall: {
    cooldown: 12000, // hồi chiêu, tính từ lúc tung (ms)
    range: 115, // máy chỉ tung khi đối thủ trong tầm này
    windup: 120, // lấy đà (ms)
    pound: 480, // đấm liên hoàn xuống đất bấy lâu; bị đánh trúng trước cú cuối thì mất chiêu (ms)
    hits: 8, // số cú đấm xuống đất; cú cuối làm các mảnh bắn lên
    form: 600, // các mảnh văng ra bốn phía rồi bay về ghép lại bấy lâu, ghép xong tường mới chắn và mới nhốt được (ms)
    lag: 0, // thu tay (ms)
    gap: 74, // tâm tường cách Josuke bấy nhiêu
    ms: 12000, // tường đứng bấy lâu (ms)
    hp: 40, // máu của tường
    jail: 3000, // nhốt đối thủ bấy lâu (ms)
    chunkSpeed: 17, // mảnh đá bay mỗi khung hình bấy nhiêu điểm
    chunkFan: 50, // các mảnh đá xoè rộng bấy nhiêu độ
    chunkSize: 18, // bán kính vùng trúng của mỗi mảnh
  },
  // Blood Cutter (bấm lần 1): vẩy máu của mình thành lưỡi liềm bay thẳng, trúng thì đối thủ dính Vết máu. Hồi chiêu tính từ lần bấm 2
  cutter: {
    cooldown: 8000, // hồi chiêu, tính từ lúc bấm lần 2 (ms)
    range: 560, // máy chỉ dùng khi đối thủ trong tầm này
    damage: 15, // sát thương
    cost: 8, // Josuke mất bấy nhiêu máu, luôn còn ít nhất 1
    knock: 9, // lực hất
    speed: 15, // bay mỗi khung hình bấy nhiêu điểm
    size: 18, // bán kính vùng trúng
    windup: 220, // lấy đà (ms)
    lag: 220, // thu tay (ms)
    wait: 2000, // từ lúc bấm lần 1, ít nhất bấy lâu mới bấm lần 2 được (ms)
    turn: 3000, // từ lúc bấm lần 1, bấy lâu mà chưa trúng thì lần 2 chuyển hẳn sang Pebble Shot (ms)
  },
  // Glass Heart (bấm lần 2, đối thủ có Vết máu): mảnh kính hình trái tim đuổi theo Vết máu, chỉ vật cản mới chặn được
  heart: {
    damage: 25, // sát thương
    knock: 15, // lực đánh bay
    speed: 30, // tốc độ lúc mới bắn (điểm mỗi khung hình)
    grow: 0.16, // mỗi khung hình nhanh thêm bấy nhiêu
    max: 100, // nhanh nhất bấy nhiêu
    turn: 7, // mỗi khung hình đổi hướng được bấy nhiêu độ, bay càng lâu càng gắt
    size: 13, // bán kính vùng trúng
  },
  // Pebble Shot (bấm lần 2, lần 1 đã trượt): búng viên sỏi bay thẳng
  pebble: {
    damage: 10, // sát thương
    knock: 8, // lực hất
    speed: 40, // bay mỗi khung hình bấy nhiêu điểm
    size: 6, // bán kính vùng trúng
    windup: 160, // lấy đà, chung với Glass Heart (ms)
    lag: 200, // thu tay (ms)
  },
  // Motorcycle Rush: ghép xe máy rồi lái đâm đối thủ. Nhảy: đập vỡ xe rồi ghép lại lúc rơi xuống. Bấm lại chiêu: bỏ xe cho nó tự lao đi
  bike: {
    cooldown: 15000, // hồi chiêu, tính từ lúc hết xe (ms)
    range: 2000, // máy chỉ tung khi đối thủ trong tầm này
    windup: 1000, // ghép xe, bị đánh trúng lúc này thì mất chiêu (ms)
    speed: 100, // chạy nhanh nhất (tốc độ chạy bộ là move.run trong Luật chung)
    accel: 0.32, // mỗi khung hình nhanh thêm bấy nhiêu
    brake: 0.75, // đẩy joystick ngược lại: mỗi khung hình chậm đi bấy nhiêu
    coast: 0.965, // thả joystick: mỗi khung hình giữ lại bấy nhiêu tốc độ
    ram: 5, // chạy nhanh từ mức này mới đâm được người
    damage: 20, // đâm trúng
    knock: 18, // lực đánh bay khi đâm
    again: 1000, // đâm lại cùng một người phải cách bấy lâu (ms)
    crash: 6, // đâm tường, vách nhanh từ mức này thì nổ, chậm hơn thì chỉ dừng lại
    jump: 26, // đập xe nhảy lên: lực nhảy
    looseSpeed: 15, // xe không người lái chạy ít nhất bấy nhiêu
    fuse: 2000, // xe không người lái: bấy lâu thì nổ (ms)
    boom: 30, // xe nổ: sát thương lên người đứng gần
    self: 15, // xe nổ lúc đang lái: Josuke mất bấy nhiêu
    boomKnock: 20, // xe nổ: lực đánh bay
    radius: 140, // xe nổ: bán kính
  },
};
// ======================================================================

const FISTS = { fist: 0xf0a3c4, dark: 0xb0658c, cuff: 0x8fb6d8, light: 0xffe2f0, glow: PINK }; // màu nắm đấm Crazy Diamond
const WALL_W = 56; // cỡ tường, đúng bằng hình vẽ
const WALL_H = 158;
const BIG = 1.4; // xe máy vẽ to gấp bấy nhiêu hình gốc
const SEAT = 102; // đang lái: giữa thân cao hơn mặt đất bấy nhiêu
export const BIKE_MID = 48; // giữa xe cao hơn mặt đất bấy nhiêu
const NOSE = 95; // từ người lái tới mũi bánh trước
const SMASH = { ms: 460, hits: 9, rest: 130 }; // nhảy: đấm liên hoàn vào xe bấy lâu, mấy cú, thu tay (chỉ để nhìn, xe vỡ ngay từ cú đầu)
const SLOT = { rush: 0, wall: 1, blood: 2, bike: 3 };

const aimOf = (f) => (f.aimInput ? unit(f.aimInput.x, f.aimInput.y) : { x: f.face, y: 0 });
const sideOf = (f, aim) => (Math.abs(aim.x) > 0.3 ? Math.sign(aim.x) : f.face);

// ---------- Trạng thái ----------
export function newJosuke(f) {
  f.jo = null;
  if (f.char.id !== 'josuke') return;
  f.jo = { wall: null, cut: 0, cutT: 0, marked: false, mark: -1, bike: null, loose: false };
  f.joBody = null; // thân vật lý của tường
  f.joPlat = { active: false, x: 0, y: 0, w: WALL_W, dx: 0, dy: 0, x0: 0, y0: 0, solid: true, draw() {} }; // chỗ đứng trên đầu tường
  f.scene.terrain.plats.push(f.joPlat);
}
export const saveJosuke = (f) => (f.jo ? structuredClone(f.jo) : null);
export function loadJosuke(f, s) {
  if (f.jo) f.jo = structuredClone(s);
}

export const riding = (f) => f.jo?.bike?.phase === 'ride';
// Người này đang bị nhốt trong tường của đối thủ
const jailerOf = (f) => others(f).find((g) => {
  const w = g.jo?.wall || g.jo?.wallOff; // wallOff: tường đang nằm ở khung của chủ nó (src/gravity.js)
  return !!w?.jail && w.who === f.seat;
});
export const jailed = (f) => !!jailerOf(f);
export const isInmate = (g, o) => jailerOf(o) === g; // o đang bị nhốt trong tường của g
const inmate = (f, w) => who(f.scene, w.who); // người đang bị nhốt trong tường w của f

// ---------- Tường ----------
const box = (w, pad = 0) => [w.x - WALL_W / 2 - pad, w.y - WALL_H - pad, w.x + WALL_W / 2 + pad, w.y];
// Đoạn a → b có chạm hình chữ nhật không: trả về phần đường đi tới chỗ chạm (0..1), hoặc -1
function segBox(ax, ay, bx, by, [l, t, r, b]) {
  let k0 = 0;
  let k1 = 1;
  for (const [p, d, lo, hi] of [[ax, bx - ax, l, r], [ay, by - ay, t, b]]) {
    if (Math.abs(d) < 1e-6) {
      if (p < lo || p > hi) return -1;
      continue;
    }
    const [u, v] = d > 0 ? [(lo - p) / d, (hi - p) / d] : [(hi - p) / d, (lo - p) / d];
    k0 = Math.max(k0, u);
    k1 = Math.min(k1, v);
    if (k0 > k1) return -1;
  }
  return k0;
}
const wallsIn = (scene) => scene.fighters.filter((f) => f.jo?.wall && !f.jo.wall.form).map((owner) => ({ owner, w: owner.jo.wall }));

// Chỗ dựng tường phía dir, null: không có chỗ (vực, vách, sát mép sân)
function wallSpot(f, dir) {
  const t = f.scene.terrain;
  const feet = f.floorY;
  const x = clamp(f.x + dir * TUNE.wall.gap, WALL_W / 2 + 4, f.scene.worldW - WALL_W / 2 - 4);
  if (Math.abs(x - f.x) < WALL_W / 2 + 12) return null;
  const y = t.topUnder(null, x, feet - 10);
  if (y > FALL_Y || Math.abs(y - feet) > 40) return null;
  for (const s of [-1, 1]) if (Math.abs(t.topUnder(null, x + s * 20, feet - 10) - y) > 26) return null;
  const p = t.platUnder(null, x, feet - 10);
  return { x, y, plat: p && p.y === y ? t.plats.indexOf(p) : -1 };
}

// Thân vật lý và chỗ đứng trên đầu tường theo đúng trạng thái; người bị nhốt thì đứng cứng (cũng gọi sau mỗi lần tua)
export function syncWalls(scene) {
  for (const f of scene.fighters) {
    if (!f.jo || f.jo.wallOff) continue;
    const w = f.jo.wall?.form ? null : f.jo.wall; // còn đang ghép: chưa chắn gì
    const p = f.joPlat;
    if (!w) {
      if (f.joBody) scene.matter.world.remove(f.joBody);
      f.joBody = null;
      p.active = false;
      p.want = null;
      continue;
    }
    const at = { x: w.x, y: w.y - WALL_H / 2 + 3 };
    if (!f.joBody) {
      f.joBody = M.Bodies.rectangle(at.x, at.y, WALL_W, WALL_H, { isStatic: true, friction: 0.8, label: 'terrain' });
      f.joBody.terrain = true;
      scene.matter.world.add(f.joBody);
      Object.assign(p, { x: w.x, y: w.y - WALL_H, dx: 0, dy: 0 });
    } else if (f.joBody.position.x !== at.x || f.joBody.position.y !== at.y) M.Body.setPosition(f.joBody, at);
    p.active = true;
    p.want = { x: w.x, y: w.y - WALL_H };
    if (w.jail) for (const b of inmate(f, w).parts) if (!b.isStatic) M.Body.setStatic(b, true);
  }
}

function letGo(o) {
  for (const q of o.halted || []) Object.assign(q, { still: false, vx: 0, vy: 0 }); // đang bị dừng thời gian: chạy lại mới cử động được
  if (o.halted || o.frozenUntil) return;
  for (const b of o.parts) {
    if (b.isStatic) M.Body.setStatic(b, false);
    M.Body.setVelocity(b, { x: 0, y: 0 });
  }
}

// Tường vỡ tung thành đúng các mảnh của nó, người bị nhốt được thả. aim, B: bị Josuke đấm vỡ, các mảnh văng theo hướng này và làm đau (B.chunkDamage mỗi mảnh)
function breakWall(f, aim = null, B = null) {
  const { scene, jo } = f;
  const w = jo.wall;
  if (!w) return;
  jo.wall = null;
  if (w.jail) letGo(inmate(f, w));
  syncWalls(scene);
  if (w.form) return crumble(scene, w.x, w.y, 24); // chưa ghép xong
  sfx(scene, 'wall_break', w.x);
  for (const k of [0.15, 0.5, 0.85]) scene.puff(w.x, w.y - WALL_H * k);
  if (!w.jail) scene.shards(w.x, w.y - WALL_H * 0.5, aim ? aim.x : 0, aim ? aim.y : -1);
  scene.cameras.main.shake(aim ? 200 : 130, aim ? 0.012 : 0.007);
  if (aim && B) throwChunks(f, w, aim, B);
  else dropPieces(scene, w);
}

// Từng mảnh tường bay khỏi đúng chỗ của nó: mảnh trên bay lên, mảnh dưới bay sà
function throwChunks(f, w, aim, { chunkDamage }) {
  const W = TUNE.wall;
  const a0 = Math.atan2(aim.y, aim.x);
  const s = Math.sign(aim.x) || f.face;
  PIECES.forEach((q, i) => {
    const a = a0 - s * (q.y / (WALL_H / 2) - 1) * ((W.chunkFan * Math.PI) / 360);
    const v = W.chunkSpeed * (0.8 + 0.4 * hash(i * 3 + 1));
    const x = w.x + q.x;
    f.scene.spawnProjectile({
      kind: 'chunk', owner: f, piece: i, x0: x, x, y: w.y - Math.max(q.y, 24), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, gravity: 0.3,
      r: W.chunkSize, damage: chunkDamage, knock: 5, special: true, light: true, chain: true, dir: s,
    });
  });
}
// Tường vỡ vì hết giờ hay bị người khác phá: các mảnh đổ xuống, không làm đau ai
function dropPieces(scene, w) {
  PIECES.forEach((q, i) => {
    const c = scene.add.graphics().setPosition(w.x + q.x, w.y - q.y).setDepth(4);
    begin(c, 0, 1);
    ITEMS.josuke.piece(px({ x: 0, y: 0 }), i);
    const ms = 340 + q.y * 1.6;
    const dx = Math.sign(q.x || 1) * (w.jail ? 6 + 14 * hash(i + w.x) : 24 + 70 * hash(i + w.x)); // đang nhốt người: sụp xuống tại chỗ
    scene.tweens.add({ targets: c, x: c.x + dx, angle: dx * 1.6, duration: ms });
    scene.tweens.add({ targets: c, y: w.y - 10, duration: ms, ease: 'Back.easeIn', easeParams: [1.2] });
    scene.tweens.add({ targets: c, alpha: 0, delay: ms + 120, duration: 260, onComplete: () => c.destroy() });
  });
}

// Tường mất máu. floor: ít nhất còn bấy nhiêu (Dorarara Rush chưa tới cú cuối thì chưa vỡ)
function hurtWall(f, damage, floor = 0) {
  const w = f.jo.wall;
  w.hp = Math.max(floor, w.hp - damage);
  w.hit = 130;
  sfx(f.scene, 'wall_hit', w.x);
}

const canJail = (o) => o.hp > 0 && !o.halted && !o.wolf && !o.mods.sleep && !o.mods.shield && o.scene.now >= o.iframeUntil && !jailed(o) && !erasing(o, o.scene.now); // erasing: Erase của Okuyasu không gì cắt được, tường cũng không

// Nhốt đối thủ vào tường: bỏ dở mọi việc, đứng cứng giữa tường, chỉ còn đổi được chiêu
function jail(f, now, o) {
  const { scene } = f;
  const w = f.jo.wall;
  bikeHit(o, now, isMate(f, o)); // Josuke bên kia đang lái: xe nổ trước đã
  if (scene.over || o.hp <= 0 || f.jo.wall !== w) return;
  o.calm(true);
  Object.assign(o, { castAt: 0, castFrom: 0, pending: [], flyFrom: 0, flyArc: false, stunUntil: 0, staggerUntil: 0, slamUntil: 0, basicBuf: 0, specialBuf: 0, jumpBuf: 0, duckK: 0 });
  w.who = o.seat;
  w.jail = w.left = TUNE.wall.jail;
  w.hp = TUNE.wall.hp;
  // Đứng thẳng giữa tường, hai tay giơ lên vùng vẫy
  const T = { x: w.x, y: w.y - 106 };
  const put = (b, x, y, a) => {
    M.Body.setPosition(b, { x, y });
    M.Body.setAngle(b, a);
    M.Body.setVelocity(b, { x: 0, y: 0 });
    M.Body.setAngularVelocity(b, 0);
  };
  const limb = (b, x, y, dx, dy) => {
    const l = Math.hypot(dx, dy);
    put(b, x + dx / 2, y + dy / 2, Math.atan2(-dx, dy));
    return [x + (dx / l) * b.len, y + (dy / l) * b.len];
  };
  put(o.torso, T.x, T.y, 0);
  put(o.head, T.x, T.y - 46, o.face * 0.12);
  for (const [s, k] of [['L', -1], ['R', 1]]) {
    const [ex, ey] = limb(o['uArm' + s], T.x, T.y - 26, k * 32, 11);
    limb(o['lArm' + s], ex, ey, k * 12, -29);
    const [kx, ky] = limb(o['uLeg' + s], T.x, T.y + 30, k * 5, 37);
    limb(o['lLeg' + s], kx, ky, 0, 36);
  }
  syncWalls(scene);
  sfx(scene, 'jail', w.x);
  scene.popText(o, 'SEALED!', '#ffd65a');
  scene.burst(w.x, w.y - 90, 44, 0xffe9a0);
  scene.hitstop(90);
}

function raiseWall(f, now) {
  const { scene, jo } = f;
  const at = f.isGrounded() && wallSpot(f, f.attack.dir);
  if (!at) return;
  if (jo.wall) breakWall(f);
  jo.wall = { ...at, form: TUNE.wall.form, hp: TUNE.wall.hp, left: TUNE.wall.ms, age: 0, jail: 0, hit: 0, key: '' };
  sfx(scene, 'wall_up', at.x);
  sfx(scene, 'restore', at.x); // các mảnh bén lửa vàng, bay về ghép lại
  scene.cameras.main.shake(150, 0.009);
  for (const s of [-1, 0, 1]) {
    scene.puff(at.x + s * 26, at.y - 2);
    scene.shards(at.x + s * 20, at.y - 6, s, -0.7);
  }
}
// Các mảnh ghép xong: tường thành hình, đối thủ đang đứng đó thì bị nhốt
function settleWall(f, now) {
  const { scene } = f;
  const at = f.jo.wall;
  at.form = 0;
  sfx(scene, 'wall_join', at.x);
  scene.cameras.main.shake(90, 0.006);
  const inside = ({ torso: { position: T } }) => Math.abs(T.x - at.x) < WALL_W / 2 + 18 && T.y > at.y - WALL_H - 6 && T.y < at.y + 10;
  const o = targets(f).find((q) => inside(q) && canJail(q));
  showReach(scene, { box: [at.x - WALL_W / 2, at.y - WALL_H, at.x + WALL_W / 2, at.y], k: 'hit' });
  if (o) jail(f, now, o);
  else syncWalls(scene);
}

// GameScene.applyHit gọi trước khi trừ máu: người đang bị nhốt thì tường mất máu theo. Trả về đòn sau khi sửa
// Erase của Okuyasu quẹt vào tường (đoạn a → b, dày r): mất cả bức, không vỡ mảnh nào; người đang bị nhốt được thả
export function wallHitBy(f, a, b, r) {
  const w = f.jo?.wall;
  return !!w && segBox(a.x, a.y, b.x, b.y, box(w, r)) >= 0;
}
export function eraseWall(f) {
  const { scene, jo } = f;
  const w = jo.wall;
  jo.wall = null;
  if (w.jail) letGo(inmate(f, w));
  syncWalls(scene);
  scene.burst(w.x, w.y - WALL_H / 2, 46, 0xbfe6ff);
}

export function jailBlow(attacker, target, atk) {
  if (!jailed(target)) return atk;
  const owner = jailerOf(target);
  const w = owner.jo.wall;
  const rush = attacker === owner && !!attacker.attack?.flurry;
  // Cú đấm mạnh của Josuke (cú cuối của Dorarara Rush, hay DORA!): tường chỉ vỡ, không bắn mảnh, người bên trong bị đánh bay (người dùng chốt 2026-12-26)
  const last = attacker === owner && (rush ? !atk.flurry : !!atk.ora);
  hurtWall(owner, atk.damage, rush && !last ? 1 : 0);
  if (last || w.hp <= 0 || atk.damage >= target.hp) {
    breakWall(owner);
    return atk;
  }
  return { ...atk, jailed: true }; // chỉ mất máu, không bị đẩy đi (Fighter.takeHit)
}
// Bị cơ chế map làm đau lúc đang bị nhốt (Fighter.hurt): hết máu thì tường vỡ. Trả về true nếu vẫn còn bị nhốt
export function jailHurt(f, damage) {
  if (!jailed(f)) return false;
  if (damage < f.hp) return true;
  breakWall(jailerOf(f));
  return false;
}

// Vùng tay chân, vũ khí đang quét tới; null: đòn này không đập vào tường
function strikeLine(f, now) {
  const a = f.attack;
  const T = f.torso.position;
  if (a.rush || a.inhale || a.knives || a.blink || a.jo) return null;
  if (a.kick) return [{ x: T.x, y: T.y - 8 }, { x: T.x + f.face * 84, y: T.y - 8 }];
  if (a.flurry) return flurryPath(f);
  if (!a.melee) return a.arm ? [{ x: T.x, y: T.y - 20 }, f.pose()['hand' + a.arm]] : null;
  const q = f.standFist(now);
  return q && q.ext > 0.5 ? [{ x: T.x, y: q.shoulder.y }, q] : null;
}
// GameScene.checkStandHits gọi cho mọi đòn tay: đập trúng tường thì tường mất máu. Trả về true nếu tường chắn giữa hai người (đòn không tới được đối thủ)
export function strikeWalls(scene, f, now) {
  const atk = f.attack;
  const o = f.opponent;
  const T = f.torso.position;
  const P = o.torso.position;
  let blocked = false;
  for (const { owner, w } of wallsIn(scene)) {
    if (w.jail) continue; // đòn trúng người bị nhốt: jailBlow lo
    if (atk.jo || atk.blink || atk.knives) continue;
    if (f === owner && atk.flurry) continue; // Dorarara Rush: rushWall, rushSeal
    if (segBox(T.x, T.y - 10, P.x, P.y - 10, box(w)) >= 0) blocked = true;
    const line = strikeLine(f, now);
    if (!line) continue;
    const k = segBox(line[0].x, line[0].y, line[1].x, line[1].y, box(w));
    if (k < 0) continue;
    const beat = atk.flurry ? Math.floor(((now - atk.start) / (atk.until - atk.start)) * atk.hits) : 0;
    const key = `${scene.fighters.indexOf(f)}:${atk.no}:${beat}`;
    if (w.key === key) continue;
    w.key = key;
    const at = { x: line[0].x + (line[1].x - line[0].x) * k, y: line[0].y + (line[1].y - line[0].y) * k, from: line[0] };
    punchImpact(scene, at, atk.flurry ? 0.6 : 1.2, f.char.standColor);
    hurtWall(owner, atk.damage || 0);
    if (!atk.flurry) {
      atk.boom = true;
      scene.hitstop(60);
    }
    if (f === owner && atk.ora) {
      scene.popText(f, 'DORA!', f.char.strike.css);
      breakWall(owner, atk.aim, TUNE.basic); // cú đấm mạnh: vỡ luôn
      continue;
    }
    if (w.hp <= 0 && !scene.stop) breakWall(owner);
  }
  return blocked;
}

// TEAM BATTLE: DORA! và Dorarara Rush trúng đồng đội thì chữa cho họ, mỗi cú đúng bằng sát thương của nó và mọc lại một tay hay chân.
// Vẫn choáng, vẫn đánh bay. Không cứu được người đã gục
export const mends = (f, o, atk) => !!f.jo && isMate(f, o) && !atk.shot && !atk.noEcho && !atk.jo && !!(atk.ora || f.attack?.flurry);
export function mendMate(f, o, n, last) {
  const { scene } = f;
  if (scene.over || o.hp <= 0) return;
  const a = f.attack || {};
  a.mended = (a.mended || 0) + n;
  o.hp = Math.min(o.maxHp, o.hp + n);
  growLimb(o);
  scene.burst(o.x, o.torso.position.y - 10, last ? 26 : 8, 0x8aff9a);
  if (!last) return;
  scene.popText(o, `+${Math.round(a.mended)} HP`, '#8aff9a');
  sfx(scene, 'heal', o.x);
}

// Dorarara Rush trúng tường của mình. onBeat của stepFlurry; hit: loạt đấm đang trúng cả đối thủ
export function rushWall(f) {
  const { scene, attack: atk, jo } = f;
  return (a, b, hit) => {
    const w = jo.wall;
    if (!w || w.form || w.jail || segBox(a.x, a.y, b.x, b.y, box(w, 10)) < 0) return;
    hurtWall(f, atk.damage, 1);
    punchImpact(scene, { x: w.x - atk.aim.x * (WALL_W / 2), y: clamp(a.y + ((atk.beat % 4) - 1.5) * 20, w.y - WALL_H + 12, w.y - 12), from: a }, 0.6, PINK);
    if (atk.beat < atk.hits - 1 || (hit && !isMate(f, f.opponent) && canJail(f.opponent) && f.opponent.hp > atk.damage)) return;
    // Cú đấm mạnh cuối: tường vỡ, mảnh văng theo hướng đấm
    sfx(scene, 'launch', w.x);
    scene.hitstop(110);
    breakWall(f, atk.aim, TUNE.rush);
  };
}
// Cú cuối trúng cả đối thủ lẫn tường: nhốt họ thay vì đánh bay (onLast của stepFlurry). Trả về true nếu đã nhốt
export function rushSeal(f, now) {
  const { scene, attack: atk, jo } = f;
  const o = f.opponent;
  const [a, b] = flurryPath(f);
  if (isMate(f, o)) return false; // đấm đồng đội là để chữa, không nhốt
  if (!jo.wall || jo.wall.form || jo.wall.jail || !canJail(o) || o.hp <= atk.damage || segBox(a.x, a.y, b.x, b.y, box(jo.wall, 10)) < 0) return false;
  scene.applyHit(f, o, { damage: atk.damage, knock: 0, light: true, chain: true, flurry: true, dir: atk.dir }, now);
  if (o.hp > 0 && jo.wall) jail(f, now, o);
  return true;
}

// Vật bay đập vào tường (GameScene.updateProjectiles). Trả về true nếu vật bị chặn
export function wallCatch(scene, p) {
  if (p.harmless || p.pinned) return false;
  for (const { owner, w } of wallsIn(scene)) {
    if (w.jail && p.owner === owner) continue; // Josuke đánh người đang bị nhốt thì vẫn trúng
    if (segBox(p.fromX ?? p.x, p.fromY ?? p.y, p.x, p.y, box(w, p.r * 0.5)) < 0) continue;
    hurtWall(owner, p.kind === 'meteor' && !p.falling ? w.hp : p.damage || 1);
    scene.burst(p.x, p.y, Math.min(40, p.r + 6), 0xffffff);
    if (w.hp <= 0) breakWall(owner);
    if (p.kind === 'meteor' && p.big && p.call) continue; // thiên thạch khổng lồ phá tường rồi đi tiếp
    return true;
  }
  return false;
}

// Có tường chắn giữa hai người không (src/clash.js)
export const wallBetween = (scene, a, b) => wallsIn(scene).some(({ w }) => segBox(a.x, a.torso.position.y - 10, b.x, b.torso.position.y - 10, box(w)) >= 0);

// Máy: có tường chắn ngay trước mặt không
export const wallAhead = (scene, me, dir, far = 95) => wallsIn(scene).some(({ w }) => !w.jail && (w.x - me.x) * dir > 0 && Math.abs(w.x - me.x) < far && me.torso.position.y > w.y - WALL_H - 60 && me.torso.position.y < w.y);

// ---------- Ra chiêu ----------
function start(f, now, jo, B, root) {
  const aim = aimOf(f);
  const at = now + B.windup;
  f.attack = {
    jo, aim, dir: sideOf(f, aim), no: ++f.punchNo, arm: 'R', start: at, until: at + 80, end: at + B.lag, windup: B.windup, fist: null,
    melee: true, special: true, damage: 0, knock: 0, done: false,
  };
  f.acting = true;
  f.rootUntil = root ? at + B.lag : at;
  f.busyUntil = at + B.lag;
}

const DOWN = (side) => unit(side * 0.62, 0.86); // hướng đấm xuống chỗ dựng tường
const ON_BIKE = (side) => unit(side * 0.42, 0.91); // hướng đấm xuống xe máy
// Đấm liên hoàn xuống đất: mỗi cú nứt đất, tung bụi; cú cuối thì các mảnh bắn lên
function pound(scene, f, now) {
  const atk = f.attack;
  const { hits } = atk;
  const beat = Math.min(hits - 1, Math.floor(((now - atk.start) / (atk.until - atk.start)) * hits));
  if (atk.done || beat <= atk.beat) return;
  atk.beat = beat;
  const last = beat === hits - 1;
  const at = { x: f.x + atk.dir * (TUNE.wall.gap + (hash(atk.no + beat * 5) - 0.5) * 44), y: f.floorY - 4 };
  scene.puff(at.x, at.y);
  sfx(scene, last ? 'dora_big' : 'dora', f.x);
  if (last) {
    atk.done = true;
    punchImpact(scene, { ...at, from: { x: at.x - atk.dir * 20, y: at.y - 60 } }, 1.5, PINK);
    raiseWall(f, now);
    scene.hitstop(60);
    return;
  }
  sfx(scene, 'wall_hit', at.x);
  barrageHit(scene, at, DOWN(atk.dir), FISTS, 0.8);
  scene.shards(at.x, at.y, 0, -1);
}

// GameScene.checkStandHits gọi khi lấy đà xong
export function stepJosukeMove(scene, f, now) {
  const atk = f.attack;
  if (atk.jo === 'wall') return pound(scene, f, now);
  if (atk.done) return;
  atk.done = true;
  const u = atk.aim;
  const T = f.torso.position;
  const from = { x: T.x + u.x * 58, y: T.y - 26 + u.y * 58 };
  const shoot = (kind, B, more) => scene.spawnProjectile({
    kind, owner: f, maker: f, x: from.x, y: from.y, vx: u.x * B.speed, vy: u.y * B.speed, ang: Math.atan2(-u.y, u.x), r: B.size, damage: B.damage, knock: B.knock, special: true, dir: Math.sign(u.x) || atk.dir, ...more,
  });
  if (atk.jo === 'cut') {
    f.hp = Math.max(Math.min(1, f.hp), f.hp - TUNE.cutter.cost);
    f.flashUntil = now + 60;
    bleed(scene, T.x, T.y - 24, u.x, u.y, TUNE.cutter.cost);
    f.jo.cut = 1;
    f.jo.cutT = TUNE.cutter.windup;
    const no = atk.no;
    f.jo.cutNo = no;
    sfx(scene, 'blood_cut', f.x);
    shoot('cutter', TUNE.cutter, {
      onHit: (o) => {
        if (o === f || !f.jo || f.jo.cutNo !== no || !f.jo.cut || f.jo.cutT >= TUNE.cutter.turn) return; // đã chuyển sang Pebble Shot
        f.jo.marked = true;
        f.jo.mark = o.seat;
        scene.popText(o, 'MARKED!', '#ff5a6e');
      },
    });
  } else if (atk.jo === 'heart') {
    f.jo.marked = false;
    sfx(scene, 'glass_shot', f.x);
    sfx(scene, 'restore_quick', f.x);
    shoot('heart', TUNE.heart, { seek: 1 });
  } else if (atk.jo === 'pebble') {
    sfx(scene, 'flick', f.x);
    shoot('pebble', TUNE.pebble);
  } else if (atk.jo === 'bike') mount(f, now);
}

// Mảnh tim kính bay về phía Vết máu. Bị Sale ghim rồi trả lại, hay cột Super Fly dội lại thì chỉ bay thẳng
export function steerHeart(p) {
  if (!p.seek || p.falling || p.owner !== p.maker) return;
  const o = who(p.owner.scene, p.owner.jo?.mark) || p.owner.opponent;
  const B = TUNE.heart;
  const T = o.torso.position;
  p.seek += 1;
  const v = Math.min(B.max, Math.hypot(p.vx, p.vy) + B.grow);
  const a = Math.atan2(p.vy, p.vx);
  const diff = Phaser.Math.Angle.Wrap(Math.atan2(T.y - 12 - p.y, T.x - p.x) - a);
  const most = (B.turn * (1 + p.seek / 40) * Math.PI) / 180;
  const b = a + clamp(diff, -most, most);
  p.vx = Math.cos(b) * v;
  p.vy = Math.sin(b) * v;
  p.dir = Math.sign(p.vx) || p.dir;
}
const cutFlying = (f) => (f.attack?.jo === 'cut' && f.scene.now < f.attack.end) || f.scene.projectiles.some((p) => !p.dead && p.kind === 'cutter' && p.maker === f && p.owner === f && !p.pinned);

// Đã vẩy máu: bấm lần 2 được chưa. Chờ đủ wait và biết trúng hay trượt; tới turn thì khỏi đợi lưỡi máu nữa
const secondReady = (f) => f.jo.cutT >= TUNE.cutter.wait && (f.jo.marked || f.jo.cutT >= TUNE.cutter.turn || !cutFlying(f));

// ---------- Xe máy ----------
function mount(f, now) {
  f.jo.bike = { phase: 'ride', v: 0, y: f.floorY, spin: 0, tilt: 0, t: 0, rest: 0, join: 0, glow: GLOW, no: f.punchNo, want: 0, ground: true };
  Object.assign(f, { flyFrom: 0, flyArc: false, climbUntil: 0, duckK: 0, attack: null, acting: false, busyUntil: now, rootUntil: now, cooldownUntil: now, specialBuf: 0, jumpBuf: 0 });
  sfx(f.scene, 'bike_start', f.x);
}
const bikeX = (f) => f.x + f.face * 9;

// Hết xe: hồi chiêu bắt đầu từ lúc này
function endBike(f, now) {
  f.jo.bike = null;
  f.startCooldown(now, SLOT.bike);
}
function scrap(scene, x, y) {
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI * hash(i * 3 + x);
    const d = 60 + 110 * hash(i * 5 + y);
    const c = scene.add.rectangle(x, y, 8 + 14 * hash(i), 5 + 5 * hash(i + 9), [0x8e2338, 0xb9c0ce, 0x3a3d49][i % 3]).setDepth(6);
    scene.tweens.add({ targets: c, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d + 50, angle: 500 * (hash(i + 2) - 0.5), alpha: 0, duration: 420 + 260 * hash(i + 4), ease: 'Quad.easeOut', onComplete: () => c.destroy() });
  }
}

// Xe nổ ở (x, y): mọi người đứng gần đều đau, kể cả Josuke. rider: người đang lái; soft: nổ vì đồng đội lỡ tay, người lái không mất máu
function blast(f, x, y, now, rider = null, soft = false) {
  const { scene } = f;
  const B = TUNE.bike;
  sfx(scene, 'bike_boom', x);
  scrap(scene, x, y);
  for (const [r, c] of [[70, 0xff7a2a], [48, 0xffd05a], [26, 0xffffff]]) scene.burst(x, y, r, c);
  const ring = scene.add.circle(x, y, B.radius * 0.35).setStrokeStyle(8, 0xffc25a, 0.9).setDepth(6);
  scene.tweens.add({ targets: ring, scale: 2.8, alpha: 0, duration: 340, ease: 'Quad.easeOut', onComplete: () => ring.destroy() });
  scene.cameras.main.shake(260, 0.016);
  scene.hitstop(100);
  showReach(scene, { c: [x, y, B.radius], k: 'hit' });
  for (const { owner, w } of wallsIn(scene)) {
    if (w.jail || Math.hypot(w.x - x, clamp(y, w.y - WALL_H, w.y) - y) > B.radius) continue;
    hurtWall(owner, B.boom);
    if (w.hp <= 0) breakWall(owner);
  }
  for (const o of scene.fighters) {
    if (scene.over || o.hp <= 0) continue;
    const T = o.torso.position;
    if (o !== rider && Math.hypot(T.x - x, T.y - y) > B.radius) continue;
    const dir = o === rider ? -o.face : Math.sign(T.x - x) || o.face;
    scene.applyHit(o === f ? hitBy(o, f) : f, o, { soft: soft && o === rider, damage: o === rider ? B.self : B.boom, knock: B.boomKnock, special: true, dir, aim: unit(dir, -0.8), noEcho: true }, now);
  }
}
function boom(f, now, soft) {
  const { y } = f.jo.bike;
  endBike(f, now);
  blast(f, bikeX(f), y - BIKE_MID, now, f, soft);
}
// Vừa bị đánh trúng (GameScene gọi sau mỗi đòn): đang lái thì xe nổ; xe đang vỡ thì thôi không ghép lại nữa
export function bikeHit(f, now, soft = false) {
  if (!f.jo?.bike) return;
  if (riding(f)) boom(f, now, soft);
  else dropBike(f);
}
// Mất xe mà không nổ: rơi vực, bị đánh lúc xe đang vỡ, map cắt ngang
export function dropBike(f) {
  if (!f.jo?.bike) return;
  scrap(f.scene, f.x, f.torso.position.y + 60);
  endBike(f, f.scene.now);
}
// Map cắt ngang mọi việc (Chariot Requiem ngủ gục, tráo xác), hay trọng lực xoay: tường của mình vỡ; all: mất cả xe
export function clearJosuke(f, all = true) {
  if (jailed(f)) breakWall(jailerOf(f));
  if (!f.jo) return;
  if (f.jo.wall) breakWall(f);
  if (all) dropBike(f);
  else if (f.jo.bike) f.jo.bike.v = 0;
  if (f.attack?.jo) f.attack = null;
}

// Trước mặt có tường, vách hay mép sân không. feet: mặt đất dưới bánh. Trả về { owner } của tường, true, hoặc null
function obstacle(scene, x, feet, dir, far) {
  const tip = x + dir * far;
  if (tip < 0 || tip > scene.worldW) return true;
  for (const q of wallsIn(scene)) if (segBox(x, feet - 40, tip, feet - 40, box(q.w)) >= 0) return q;
  return scene.terrain.h(tip) < feet - 40 ? true : null;
}
// Bánh trước chạm người
function ramTouch(scene, x, y, dir, o, now) {
  const at = { x: x + dir * 72, y: y - 50 };
  showReach(scene, { seg: [x, at.y, at.x, at.y, 34], k: 'hit' });
  const touched = o.standTouch(at.x, at.y, 34, now);
  return touched || o.bodyTouch(at.x, at.y, 34, x, at.y) ? { ...at, touched } : null;
}
function ram(scene, f, o, at, dir, now) {
  if (at.touched) scene.hitStand(o, at.touched, now);
  sfx(scene, 'bike_ram', at.x);
  scene.shock({ ...at, from: { x: at.x - dir * 40, y: at.y + 14 } }, 1.4, 0xffc25a);
  scene.applyHit(f, o, { damage: TUNE.bike.damage, knock: TUNE.bike.knock, special: true, legs: true, dir, aim: unit(dir, -0.45) }, now);
}

// Fighter.update gọi trước khi xử lý phím: đang có xe thì không đánh được; rơi xuống đất thì ghép xe lại
export function josukeTick(f, input, now) {
  const b = f.jo?.bike;
  if (!b) return input;
  if (riding(f)) {
    if (f.heldBy || f.pins.length || f.frozenUntil || f.mods.wolf || f.mods.sleep || f.isStunned(now)) boom(f, now);
    else f.looseUntil = now + 60; // đang lái thì xuyên qua người, đâm trúng hay không do bánh trước quyết định
    return input && { ...input, basic: false };
  }
  if (b.t > 220 && f.isGrounded() && f.torso.velocity.y > -2 && !f.isStunned(now)) {
    // Chạm đất: Crazy Diamond ghép xe lại, lái tiếp
    Object.assign(b, { phase: 'ride', v: f.torso.velocity.x, y: f.floorY, t: 0, join: 1, glow: GLOW });
    f.standUntil = now + 320;
    f.jumpBuf = f.specialBuf = 0;
    sfx(f.scene, 'bike_join', f.x);
    sfx(f.scene, 'restore_quick', f.x);
  }
  return input && { ...input, basic: false, special: false, jump: false };
}

// Một khung đang lái (Fighter.update gọi thay cho phần đi đứng)
export function ride(f, input, now) {
  const { scene, torso: T } = f;
  const B = TUNE.bike;
  const b = f.jo.bike;
  const t = scene.terrain;
  const dir = input ? Math.sign(input.move || 0) : 0;
  const was = b.v;
  if (!dir) b.v = Math.abs(b.v) < 0.35 ? 0 : b.v * B.coast;
  else b.v += dir * (b.v * dir < 0 ? B.brake : B.accel);
  b.skidAt = dir && was * dir < -4 && b.ground ? b.skidAt || now : 0; // đang phanh gấp từ lúc này: chỉ để phát tiếng lốp rít
  const top = B.speed * f.mods.speed;
  b.v = clamp(b.v, -top, top);
  if (Math.abs(b.v) > 0.6) f.face = Math.sign(b.v);
  else if (dir) f.face = dir;
  const s = f.face;

  // Mặt đất dưới bánh
  const { x, y } = T.position;
  const vy = T.velocity.y;
  const g = t.topUnder(f, x, y + SEAT - 6, vy);
  const plat = t.platUnder(f, x, y + SEAT - 6, vy);
  b.ground = y + SEAT > g - 9 - Math.max(0, vy) && vy > -4;
  b.y = b.ground ? g : y + SEAT;
  if (b.ground && plat && plat.y === g) {
    if (plat.dx || plat.dy) f.shift(plat.dx, plat.dy);
    if (input?.drop && !plat.solid) {
      f.dropPlat = plat;
      f.dropUntil = now + 320;
    }
  }
  const stop = Math.abs(b.v) > 0.2 && obstacle(scene, x, b.y, s, NOSE);
  if (stop) {
    if (Math.abs(b.v) >= B.crash) return boom(f, now); // blast làm đau luôn bức tường
    b.v = 0;
  }
  const down = b.ground ? clamp((g - SEAT - y) * 0.35, -9, 14) : vy;
  for (const p of f.parts) M.Body.setVelocity(p, { x: b.v, y: p === T ? down : b.ground ? p.velocity.y * 0.6 : p.velocity.y });
  b.spin += Math.abs(b.v) / (24 * BIG);
  const rise = b.ground && (!plat || plat.y !== g) ? clamp((t.solidTop(x - s * 59, y) - t.solidTop(x + s * 64, y)) / 123, -0.6, 0.6) : 0;
  b.tilt += (Math.atan(rise) + clamp((Math.abs(b.v) - Math.abs(was)) * 0.25, -0.05, 0.09) - b.tilt) * 0.2; // lấy đà thì chổng đầu, phanh thì chúi

  // Dáng ngồi: chúi người, hai tay nắm tay lái, gối co
  const bone = (dx, dy) => Math.atan2(-dx * s, dy);
  f.spring(T, s * 0.28 - s * b.tilt, 0.45, 0.5);
  f.spring(f.head, s * 0.05, 0.3, 0.6);
  for (const k of ['L', 'R']) {
    f.spring(f['uLeg' + k], bone(34, 14), 0.5, 0.4);
    f.spring(f['lLeg' + k], bone(-13, 33), 0.5, 0.4);
    f.driveArmTo(f['uArm' + k], f['lArm' + k], { x: bikeX(f) + s * 29, y: b.y - 115 });
  }
  f.gaitK = f.gaitRun = 0;

  for (const o of others(f)) {
    if (!(b.rest <= 0 && Math.abs(b.v) >= B.ram && !scene.over && o.hp > 0 && !o.halted)) continue;
    const at = ramTouch(scene, bikeX(f), b.y, s, o, now);
    if (at) {
      b.rest = B.again;
      b.rams = (b.rams || 0) + 1; // máy đọc: đâm trúng mấy lần rồi
      ram(scene, f, o, at, s, now);
      if (f.jo.bike !== b) return; // bị bắn trả làm nổ xe
    }
  }
  if (scene.over || !input) return;
  if (now < f.jumpBuf && b.ground && b.t > 160) smashBike(f, now);
  else if (now < f.specialBuf && f.slot === SLOT.bike && b.t > 200) bail(f, now);
}

// Nhảy: Crazy Diamond đập vỡ xe, sức dội hất Josuke lên
function smashBike(f, now) {
  const { scene } = f;
  const b = f.jo.bike;
  f.jumpBuf = 0;
  f.jumpAt = now;
  f.launch(b.v * 0.8, -TUNE.bike.jump);
  f.standUntil = now + SMASH.ms + SMASH.rest;
  Object.assign(b, { phase: 'air', t: 0, beat: 0 });
  sfx(scene, 'bike_smash', f.x);
  punchImpact(scene, { x: bikeX(f), y: b.y - 60, from: { x: f.x, y: b.y - 150 } }, 1.8, PINK);
  scene.puff(f.x, b.y - 2);
  scene.hitstop(50);
}
// Mỗi khung lúc xe đang vỡ: Crazy Diamond đấm liên hoàn xuống các mảnh xe bay theo dưới chân
function smashOn(f) {
  const { scene } = f;
  const b = f.jo.bike;
  const beat = Math.min(SMASH.hits - 1, Math.floor((b.t / SMASH.ms) * SMASH.hits));
  if (b.phase !== 'air' || beat <= b.beat) return;
  b.beat = beat;
  const last = beat === SMASH.hits - 1;
  const at = { x: f.x + f.face * (66 + (hash(b.no + beat * 5) - 0.5) * 50), y: f.torso.position.y + 52 + 34 * hash(b.no + beat * 3) }; // chỗ nắm đấm với tới
  sfx(scene, last ? 'dora_big' : 'dora', f.x);
  if (last) {
    punchImpact(scene, { ...at, from: { x: at.x - f.face * 26, y: at.y - 70 } }, 1.4, PINK);
    sfx(scene, 'bike_smash', f.x);
  } else {
    barrageHit(scene, at, ON_BIKE(f.face), FISTS, 0.75);
    sfx(scene, 'flurry_hit', f.x);
  }
}
// Bấm lại chiêu: bỏ tay lái, bật người ra sau, xe tự lao tới
function bail(f, now) {
  const { scene } = f;
  const B = TUNE.bike;
  const b = f.jo.bike;
  const dir = f.face;
  f.specialBuf = 0;
  scene.spawnProjectile({
    kind: 'bike', owner: f, maker: f, x: bikeX(f), y: b.y - BIKE_MID, vx: dir * Math.max(Math.abs(b.v), B.looseSpeed), vy: 0, r: 44, damage: B.damage, knock: B.knock, special: true, dir,
    boomAt: now + B.fuse, spin: b.spin, rest: b.rest,
  });
  f.jo.bike = null;
  f.jo.loose = true;
  f.launch(-dir * 5, -13);
  f.looseUntil = now + 300;
  f.busyUntil = now + 220;
  sfx(scene, 'bike_bail', f.x);
}

// Xe thép cột Super Fly phóng ngược lại: lăn theo mặt đất, còn đi tới, trúng ai, vỡ ở đâu thì như vật bay thường
function rollSteel(scene, p) {
  p.spin = (p.spin || 0) + Math.abs(p.vx) / (24 * BIG);
  p.vy += 0.8;
  const top = scene.terrain.topUnder(null, p.x, p.y + BIKE_MID - 6, Math.max(0, p.vy)) - BIKE_MID;
  if (p.y + p.vy >= top) p.vy = Math.max(-6, top - p.y);
}
// Bản sao để cột Super Fly phóng ngược (stages/towerecho.js). v: tốc độ xe lúc chạm cột
export const steelBike = (v) => ({ vx: -Math.sign(v) * Math.max(Math.abs(v), TUNE.bike.looseSpeed), vy: 0, copy: { kind: 'bike', damage: TUNE.bike.damage, knock: TUNE.bike.knock, special: true, rFull: 44 } });
export const bikeMid = (f) => f.jo.bike.y - BIKE_MID;

// Xe không người lái (GameScene.updateProjectiles gọi). Trả về true nếu xe đang tự chạy; false: đang bị ghim, bị trả lại... thì bay như vật thường
export function stepLoose(scene, p, now) {
  if (p.kind === 'bike' && p.echoed && !p.falling) rollSteel(scene, p);
  if (p.kind !== 'bike' || p.falling || p.echoed || p.owner !== p.maker) return false;
  const B = TUNE.bike;
  const { terrain: t } = scene;
  if (p.vy === 0 && Math.abs(p.vx) < B.looseSpeed) p.vx = p.dir * B.looseSpeed; // vừa rơi xuống mặt đất mới (map xoay)
  p.vy += 0.8;
  p.x += p.vx;
  p.y += p.vy;
  p.spin += Math.abs(p.vx) / (24 * BIG);
  p.rest -= 1000 / 60;
  const g = t.topUnder(null, p.x, p.y + BIKE_MID - 6, p.vy);
  if (p.vy >= 0 && p.y + BIKE_MID >= g) {
    p.y = g - BIKE_MID;
    p.vy = 0;
  }
  if (p.y > FALL_Y + 60) {
    p.dead = p.boomed = true;
    return true;
  }
  for (const o of others(p.owner)) {
    if (!(p.rest <= 0 && !scene.over && o.hp > 0)) continue;
    const at = ramTouch(scene, p.x, p.y + BIKE_MID, p.dir, o, now);
    if (at) {
      p.rest = B.again;
      ram(scene, p.owner, o, at, p.dir, now);
    }
  }
  if (now >= p.boomAt || obstacle(scene, p.x, p.y + BIKE_MID, p.dir, NOSE)) p.dead = true;
  return true;
}
// Xe vừa hết đường (đủ giờ, đâm vách, trúng người sau khi bị Sale trả lại, đập vào cột Super Fly): nổ
export function boomLoose(scene, now) {
  for (const p of scene.projectiles) {
    if (!p.dead || p.kind !== 'bike' || p.boomed) continue;
    p.boomed = true;
    if (p.echoed) {
      scrap(scene, p.x, p.y); // xe thép dội lại chỉ húc một cú rồi vỡ, không nổ
      continue;
    }
    blast(p.maker || p.owner, p.x, p.y, now);
  }
}

// ---------- Mỗi khung (GameScene.update gọi, lúc thời gian không bị dừng) ----------
export function stepJosuke(scene, now, dt, list = scene.fighters) {
  for (const f of list) {
    const { jo } = f;
    if (!jo) continue;
    if (jo.cut) jo.cutT += dt;
    const w = jo.wall;
    if (w) {
      const base = scene.terrain.plats[w.plat];
      if (base) {
        // Tường dựng trên bục thì đi theo bục
        w.x += base.dx;
        w.y += base.dy;
        if (w.jail && (base.dx || base.dy)) for (const b of inmate(f, w).parts) M.Body.setPosition(b, { x: b.position.x + base.dx, y: b.position.y + base.dy });
      }
      if (w.form) {
        w.form = Math.max(0, w.form - dt);
        if (base && !base.active) breakWall(f);
        else if (!w.form) settleWall(f, now);
        continue;
      }
      w.age += dt;
      w.hit = Math.max(0, w.hit - dt);
      w.left -= dt;
      if (w.jail) w.jail = Math.max(1, w.jail - dt);
      if (w.left <= 0 || w.hp <= 0 || (base && !base.active)) breakWall(f);
    }
    const b = jo.bike;
    if (b) {
      b.t += dt;
      smashOn(f);
      b.rest -= dt;
      b.join = Math.max(0, b.join - dt / 190);
      b.glow = Math.max(0, b.glow - dt);
    }
    if (jo.loose && !scene.projectiles.some((p) => p.kind === 'bike' && p.maker === f && p.owner === f && !p.dead)) {
      jo.loose = false;
      f.startCooldown(now, SLOT.bike);
    }
  }
  syncWalls(scene);
}

// ---------- Dáng và hình ----------
const GLOW = 1100; // đồ vừa ghép xong còn cháy vàng bấy lâu (ms, chỉ để vẽ)
// Dữ liệu cho src/barrage.js lúc đấm xuống đất; b: chỗ Stand đứng, hạ thấp dần cho nắm đấm tới mặt đất
function poundOf(f, b, now) {
  const atk = f.attack;
  const low = out3(clamp(1 + (now - atk.start) / Math.max(1, atk.windup), 0, 1)) * (1 - seg(now, atk.until, atk.until + 200));
  return { x: b.x, y: b.y + 34 * low, u: DOWN(atk.dir), side: atk.dir, t: now - atk.start, ms: atk.until - atk.start, hits: atk.hits, reach: ARM, colors: FISTS };
}
// Như trên, lúc nhảy: đấm liên hoàn xuống xe máy
const smashing = (f, now) => f.jo?.bike?.phase === 'air' && now < f.standUntil;
const smashOf = (f, p) => ({ x: p.x, y: p.y + 6, u: ON_BIKE(f.face), side: f.face, t: f.jo.bike.t, ms: SMASH.ms, hits: SMASH.hits, reach: ARM, colors: FISTS });
// Loạt nắm đấm nhoè xuống đất hay xuống xe (Fighter.drawStand gọi trước và sau khi vẽ Stand)
export function drawPound(g, f, now, back) {
  const atk = f.attack;
  const smash = smashing(f, now);
  if (!smash && (atk?.jo !== 'wall' || now >= atk.until + 60)) return;
  const b = smash ? smashOf(f, f.standBase(now)) : poundOf(f, f.standBase(now), now);
  if (b.t >= b.ms + 60) return;
  if (!back) drawBarrageFront(g, b);
  else if (b.t < b.ms) drawBarrageBack(g, b);
}
// Crazy Diamond lúc ra chiêu riêng. Trả về true nếu đang làm
export function poseJosuke(f, pose, x, y, side, now, elbowAt) {
  const { jo } = f;
  if (!jo) return false;
  const near = side > 0 ? 'R' : 'L';
  const far = near === 'R' ? 'L' : 'R';
  const put = (s, sh, h) => {
    pose['elbow' + s] = elbowAt(sh, h, ARM / 2 + 1, ARM / 2 + 1, side);
    pose['hand' + s] = h;
  };
  const b = jo.bike;
  if (smashing(f, now)) {
    poseBarrage(pose, smashOf(f, { x, y }), {
      elbowAt, arm: ARM, now, wind: 1, rest: seg(b.t, SMASH.ms, SMASH.ms + SMASH.rest),
      legs: (k) => standLegs(pose, side, k, [22, 6], [14, 34], [-14, 20], [-38, 32]),
    });
    return true;
  }
  if (b && now < f.standUntil) {
    // Ghép xe: hai tay xoè xuống giữ các mảnh
    pose.neck = { x: x + side * 8, y: y + 8 };
    pose.head = { x: x + side * 16, y: y - 12 };
    pose.hip = { x: x - side * 8, y: y + 62 };
    const sh = { x: pose.neck.x, y: pose.neck.y + 8 };
    [near, far].forEach((s, i) => {
      put(s, sh, { x: sh.x + (i ? 26 : -14) - side * 6, y: sh.y + 44 });
    });
    return true;
  }
  const atk = f.attack;
  if (!atk?.jo || now >= atk.end) return false;
  const t = now - atk.start;
  const wind = out3(clamp(1 + t / Math.max(1, atk.windup), 0, 1));
  const out = out3(seg(t, 0, 70));
  const rest = 1 - seg(now, atk.end - 130, atk.end);
  const u = atk.aim;
  if (atk.jo === 'wall') {
    // Quỳ thấp một gối, đấm liên hoàn xuống đất
    poseBarrage(pose, poundOf(f, { x, y }, now), {
      elbowAt, arm: ARM, now, wind: clamp(1 + t / Math.max(1, atk.windup), 0, 1), rest: seg(now, atk.until, atk.until + 200),
      legs: (k) => standLegs(pose, side, k, [26, -6], [32, 20], [-16, 17], [-46, 20]),
    });
    return true;
  }
  if (atk.jo === 'bike') {
    // Chìa hai tay ghép các mảnh xe
    const shake = Math.sin(now / 24) * 2.4;
    pose.neck = { x: x + side * (6 * wind + 5 * out) * rest + shake * 0.4, y: y + (-4 * wind + 8 * out) * rest };
    pose.head = { x: pose.neck.x + side * 8 * rest, y: pose.neck.y - 20 };
    pose.hip = { x: x - side * 7 * rest, y: y + 60 + 10 * out * rest };
    standLegs(pose, side, wind * rest, [26, 17], [32, 46], [-18, 21], [-46, 44]);
    const sh = { x: pose.neck.x, y: pose.neck.y + 8 };
    [near, far].forEach((s, i) => {
      const o = i ? 9 : -9;
      put(s, sh, mix(pose['hand' + s], { x: sh.x + side * (34 + o * 0.6) + shake, y: sh.y + 14 + o * 1.8 }, wind * rest));
    });
    return true;
  }
  if (atk.jo === 'cut') {
    // Vẩy máu: vặn người, tay vòng ra sau rồi quét một đường ngang
    pose.neck = { x: x + side * (-11 * wind + 25 * out) * rest, y: y + (5 * wind) * rest };
    pose.head = { x: pose.neck.x + side * 5 * rest, y: pose.neck.y - 22 };
    pose.hip = { x: x - side * 5 * out * rest, y: y + 59 };
    standLegs(pose, side, Math.max(wind, out) * rest, [24, 20], [31, 49], [-17, 24], [-44, 48]);
    const sh = { x: pose.neck.x + side * 2, y: pose.neck.y + 8 };
    const back = { x: sh.x - side * 34, y: sh.y - 18 };
    const over = { x: sh.x + u.x * 24, y: sh.y - 36 + u.y * 20 };
    const gone = { x: sh.x + u.x * (ARM - 1), y: sh.y + u.y * (ARM - 1) + 6 };
    put(near, sh, mix(pose['hand' + near], out > 0 ? (out < 0.5 ? mix(back, over, out * 2) : mix(over, gone, out * 2 - 1)) : back, wind * rest));
    put(far, sh, mix(pose['hand' + far], { x: sh.x - side * 18, y: sh.y + 34 }, wind * rest));
    return true;
  }
  // Búng ngón cái: tay trước chìa thẳng về đích, giật nhẹ lúc bắn; tay kia đỡ cổ tay
  const kick = out * (1 - seg(t, 70, 170)) * 9;
  pose.neck = { x: x + side * (4 * wind - kick * 0.4) * rest, y: y + 3 * wind * rest };
  pose.head = { x: pose.neck.x + side * 6 * wind * rest, y: pose.neck.y - 22 };
  standLegs(pose, side, wind * rest, [18, 22], [22, 50], [-14, 25], [-34, 50]);
  const sh = { x: pose.neck.x + side * 2, y: pose.neck.y + 8 };
  const hand = { x: sh.x + u.x * (47 - kick), y: sh.y + u.y * (47 - kick) - kick * 0.6 };
  put(near, sh, mix(pose['hand' + near], hand, wind * rest));
  put(far, sh, mix(pose['hand' + far], { x: sh.x + u.x * 30, y: sh.y + u.y * 30 + 8 }, wind * rest));
  return true;
}

// Josuke: đứng tấn nhẹ, chỉ tay theo hướng chiêu
export function josukeStance(f, now, moving) {
  return f.attack?.jo && now < f.attack.end && !moving ? { lean: 0.04, low: 9, legs: [-0.45, -0.05, 0.38, 0.52], k: 0.24 } : null;
}
export function josukeHand(f, s, now) {
  const atk = f.attack;
  if (!atk?.jo || now >= atk.end) return null;
  const sh = f.shoulder();
  const front = s === (f.face > 0 ? 'R' : 'L');
  if (atk.jo === 'cut') {
    // Tay trước quẹt máu trên trán rồi vung ra theo Stand
    if (!front) return null;
    const h = f.head.position;
    return now < atk.start ? { x: h.x + f.face * 15, y: h.y - 3 } : { x: sh.x + atk.aim.x * 52, y: sh.y + atk.aim.y * 52 };
  }
  if (atk.jo === 'bike') return { x: sh.x + f.face * (front ? 38 : 32), y: sh.y + 26 }; // chìa tay chờ nắm tay lái
  if (!front) return null;
  return atk.jo === 'wall' ? { x: sh.x + f.face * 42, y: sh.y + 30 } : { x: sh.x + atk.aim.x * 50, y: sh.y + atk.aim.y * 50 };
}

// Vẽ TRƯỚC người: tường, xe máy
export function drawJosukeBack(g, f, now) {
  const { jo } = f;
  if (!jo) return;
  const it = ITEMS.josuke;
  const w = jo.wall;
  if (w) {
    if (w.form) drawForming(g, f.scene, w, now);
    else {
      const shake = w.hit > 0 ? Math.sin(w.hit * 0.9) * 2.4 : 0;
      const end = !w.jail && w.left < 700 ? Math.sin(w.left / 18) * 1.3 : 0; // sắp sập: rung
      const p = { x: w.x + shake + end, y: w.y };
      const m = px(p);
      const glow = clamp((GLOW - w.age) / 500, 0, 1);
      if (glow > 0) flames(g, { segs: [-16, 16].map((x) => ({ a: { x: p.x + x, y: p.y - 8 }, b: { x: p.x + x, y: p.y - WALL_H + 12 }, r: 14 })) }, now, RESTORE, glow, 40);
      begin(g, p.x, 1, 1, w.hit > 90 ? 0xffffff : null);
      it.wall(m, crackOf(w));
      drawCracks(g, f.scene, f.scene.fighters.indexOf(f)); // có người bị đánh văng đập vào
      if (glow > 0) {
        begin(g, p.x, 1, glow);
        it.wallGlow(m);
      }
    }
  }
  const b = jo.bike;
  const atk = f.attack;
  if (atk?.jo === 'bike' && now < atk.start) {
    // Đang ghép: các mảnh xe bay về
    const k = 1 - out3(clamp(1 + (now - atk.start) / atk.windup, 0, 1));
    drawBike(g, bikeX(f), f.floorY, f.face, 0, k * 1.6, 0, 0.35 + 0.65 * (1 - k), now, 1 - k * 0.6);
  }
  if (!b) return;
  if (b.phase === 'ride') drawBike(g, bikeX(f), b.y, f.face, b.tilt, b.join, b.spin, 1, now, clamp(b.glow / 500, 0, 1));
  else {
    // Xe vỡ: các mảnh bay theo dưới chân, sắp chạm đất thì tụ lại
    const near = clamp((f.floorY - f.torso.position.y - 104) / 150, 0, 1);
    const k = f.torso.velocity.y > 0 ? 0.35 + 0.65 * near : out3(clamp(b.t / 160, 0, 1));
    drawBike(g, bikeX(f), f.torso.position.y + 104 + 44 * k, f.face, 0, k, b.spin, 1, now, f.torso.velocity.y > 0 ? 0.3 + 0.7 * near : 0);
  }
}
// Các mảnh bị đấm văng xa ra bốn phía, khựng giữa trời, bén lửa vàng rồi lao về ghép lại, mảnh chân tường về trước
function drawForming(g, scene, w, now) {
  const t = 1 - w.form / TUNE.wall.form;
  const N = PIECES.length;
  const fire = seg(t, 0.36, 0.55);
  const list = PIECES.map((q, i) => {
    const a = Math.PI * (0.05 + (0.9 * (((i * 3) % N) + 0.2 + 0.6 * hash(i * 5 + 2))) / N); // mỗi mảnh một phía, xoè đủ nửa vòng trên mặt đất
    const d = 190 + 130 * hash(i * 3 + 1);
    const up = out3(seg(t, 0, 0.42));
    const back = seg(t, 0.46 + 0.08 * hash(i + 9), 0.84 + (0.16 * (N - 1 - i)) / (N - 1)) ** 2;
    const from = { x: w.x + Math.cos(a) * 24, y: w.y + 6 };
    const far = { x: w.x + Math.cos(a) * d, y: w.y - 26 - Math.sin(a) * d * 0.85 + 26 * seg(t, 0.25, 0.55) }; // hết đà thì hơi rơi xuống
    far.y = Math.min(far.y, scene.terrain.h(far.x) - 18);
    const p = mix(mix(from, far, up), { x: w.x + q.x, y: w.y - q.y }, back);
    p.y -= Math.sin(Math.PI * back) * 34; // bay về theo đường vòng
    return { ...p, a: ((hash(i + 4) - 0.5) * 9 + Math.sign(Math.cos(a)) * 2) * up * (1 - back), k: 0.55 + 0.45 * up, back };
  });
  if (fire > 0) flames(g, { discs: list.map((p) => ({ x: p.x, y: p.y, r: 19 })) }, now, RESTORE, fire, 30);
  list.forEach((p, i) => {
    begin(g, p.x, 1);
    ITEMS.josuke.piece(px(p, p.a, p.k), i, fire * (1 - p.back * 0.5));
  });
}
const crackOf = (w) => (w.hp > TUNE.wall.hp * 0.7 ? 0 : w.hp > TUNE.wall.hp * 0.4 ? 1 : w.hp > TUNE.wall.hp * 0.15 ? 2 : 3);
function drawBike(g, x, y, face, tilt, k, spin, alpha, now = 0, glow = 0) {
  begin(g, x, face, alpha);
  if (glow > 0) {
    const m = px({ x, y }, tilt, BIG);
    flames(g, { discs: bikeDiscs(k).map((q) => ({ ...flip(m(q.x, q.y)), r: q.r * BIG })) }, now, RESTORE, glow, 34);
  }
  ITEMS.josuke.bike(px({ x, y }, tilt, BIG), k, spin);
}

// Vẽ SAU người: Vết máu dính trên người f, phần tường đè trước nếu f đang bị nhốt
export function drawJosukeFront(g, f) {
  const w = jailerOf(f)?.jo.wall;
  if (others(f).some((g) => g.jo?.marked && g.jo.mark === f.seat) && f.hp > 0 && !f.wolf) {
    const T = f.torso;
    const at = (x, y) => ({ x: T.position.x + x * Math.cos(T.angle) - y * Math.sin(T.angle), y: T.position.y + x * Math.sin(T.angle) + y * Math.cos(T.angle) });
    for (const [x, y, r] of [[1, -14, 7], [-6, -8, 4.5], [6, -5, 4], [-2, 2, 3.4], [3, 9, 2.4]]) {
      const q = at(x, y);
      g.fillStyle(0x8a1020, 1);
      g.fillCircle(q.x, q.y, r);
    }
    const q = at(-1, -16);
    g.fillStyle(0xe8748c, 1);
    g.fillCircle(q.x, q.y, 2.2);
  }
  if (!w?.jail) return;
  const x = w.x + (w.hit > 0 ? Math.sin(w.hit * 0.9) * 2.4 : 0);
  begin(g, x, 1, 1, w.hit > 90 ? 0xffffff : null);
  ITEMS.josuke.wallFront(px({ x, y: w.y }), crackOf(w));
}

// Vật bay của Josuke (GameScene.drawProjectile gọi). Trả về false nếu không phải
export function drawJosukeShot(g, p, now, body, aim) {
  const it = ITEMS.josuke;
  if (p.kind === 'bike') {
    if (p.vx && !p.pinned) p.lookDir = Math.sign(p.vx);
    const face = p.lookDir || p.dir || 1;
    const blink = p.boomAt && !p.pinned && p.boomAt - now < 1200 && Math.floor(now / 90) % 2; // sắp nổ: chớp đỏ
    begin(g, p.x, face, 1, p.pinned ? p.owner.char.standColor : blink ? 0xff5a3a : null);
    const draw = () => it.bike(px({ x: p.x, y: p.y + BIKE_MID }, 0, BIG * (p.echoed ? Math.min(1, p.r / p.rFull) : 1)), 0, p.spin || 0);
    if (p.echoed && !p.pinned) tinted(g, 0xaab4ca, draw);
    else draw();
    return true;
  }
  if (p.kind === 'cutter' || p.kind === 'heart') {
    const m = aim(p.kind === 'cutter' ? p.r / 18 : p.r / 11);
    const v = Math.hypot(p.vx, p.vy);
    if (v > 1 && !p.pinned) {
      g.lineStyle(p.kind === 'cutter' ? 5 : 4, p.kind === 'cutter' ? 0x8a1020 : 0xbfe7f0, 0.4);
      g.lineBetween(p.x - p.vx * 0.8, p.y - p.vy * 0.8, p.x - p.vx * 3, p.y - p.vy * 3);
    }
    if (p.kind === 'heart' && !p.pinned && !p.falling) flames(g, { discs: [{ x: p.x, y: p.y, r: p.r }] }, now, RESTORE, 0.9, 16); // đang được kéo về vết máu
    body(3, () => (p.kind === 'cutter' ? it.cutter(m) : it.glassHeart(m)));
    return true;
  }
  if (p.kind !== 'pebble' && p.kind !== 'chunk') return false;
  if (p.kind === 'chunk') {
    const m = px(p, ((p.x0 ?? p.x) - p.x) / 70); // xoay theo quãng đường đã bay
    body(3, () => it.piece(m, p.piece || 0));
    return true;
  }
  const m = px(p, p.pinned ? 0 : now / 70, p.r / 5);
  body(3, () => it.pebble(m));
  return true;
}

// ---------- Máy điều khiển Josuke ----------
// Bài đánh: đối thủ đang chạy tới (hay đang đứng hở) thì dựng tường đúng chỗ họ sắp tới → họ dính vào giữa là nhốt, đứng sát bên kia thì Dorarara Rush xuyên qua để nhốt, hết Rush thì DORA! cho mảnh văng.
// KHÔNG dựng tường chỉ để che (đo 2026-12-25: yếu đi rõ, vì đứng yên một giây và tường chặn luôn lưỡi máu, tim, xe của mình).
// Nhốt được rồi: Blood Cutter → Dorarara Rush (hết Rush thì DORA!) → Glass Heart. Tuyệt đối không đấm thường làm vỡ tường sớm.
const levelWith = (me, w) => me.torso.position.y > w.y - WALL_H - 10 && me.torso.position.y < w.y + 20;
const lineCut = (me, foe, w) => {
  const T = me.torso.position;
  const P = foe.torso.position;
  return segBox(T.x, T.y - 10, P.x, P.y - 10, box(w)) >= 0;
};
// Mốc: số của chiêu lúc bài đánh dưới đây được viết (2026-12-28). Máy so TUNE với mốc rồi tự đổi cách đánh (src/aitune.js).
// KHÔNG sửa bảng này khi chỉnh TUNE, sửa theo là máy hết biết số đã đổi. Chỉ sửa khi viết lại bài đánh.
// power: tổng sát thương (cộng điểm cho hiệu ứng riêng); time: lấy đà cộng thu về (ms)
const MARK = {
  basic: { power: 15, time: 600, reach: 122 },
  rush: { power: 45, time: 460, reach: 176, range: 135 },
  wall: { power: 30, time: 1200 },
  cutter: { power: 32, time: 440 },
  bike: { power: 50, time: 1000 },
};
const { worth, longer, closeIn } = gauge(TUNE, MARK, {
  basic: (B) => B.damage,
  rush: (B) => B.damage * B.hits,
  wall: (B) => B.jail / 100, // nhốt một giây đáng bằng 10 máu
  cutter: (B) => B.damage + TUNE.heart.damage - B.cost, // lần 2 là tim kính
  bike: (B) => B.damage + B.boom,
}, { wall: (B) => B.windup + B.pound + B.form + B.lag, bike: (B) => B.windup });
const basicAt = () => Math.max(60, 190 + longer('basic')); // vào gần bấy nhiêu thì đánh thường
const josukePlan = (me, foe, gap, now) => weigh((can) => josukePick(me, foe, gap, now, can), {
  worth, slots: [['rush'], ['wall'], ['cutter'], ['bike']], jab: { ready: me.basicReady(now) >= 1 && gap < basicAt(), key: 'basic' },
});
// Tường đã ghép xong, chưa nhốt ai
const standing = (me) => (me.jo.wall && !me.jo.wall.form && !me.jo.wall.jail ? me.jo.wall : null);

// Lúc đang có tường (hay đang nhốt được đối thủ) thì đi đâu, bấm gì: { move, stay: đừng nhảy qua tường, slot, prep: ô chiêu chọn sẵn, basic, odds: tỉ lệ đấm mỗi khung hình, aim }; null: đánh như thường.
function josukeTrap(me, foe, now) {
  const w = me.jo.wall;
  if (!w || foe.hp <= 0 || foe.castAt || me.isStunned(now) || now < me.staggerUntil) return null;
  const ready = (i) => me.specialReady(now, i) >= 1;
  const fx = foe.x - me.x;
  const wx = w.x - me.x;
  const side = Math.sign(fx) || 1;
  const gap = Math.abs(fx);
  if (w.form) return gap < 200 ? { move: 0, prep: me.specialReady(now, SLOT.rush) >= 1 ? SLOT.rush : undefined } : null; // tường đang ghép: đứng yên chờ xem có nhốt được không
  if (me.attack && now < (me.attack.end || me.attack.until)) {
    // Đang Rush trúng họ mà tường ở ngay sau lưng họ: vừa đấm vừa bước ép tới cho cú cuối chạm cả tường
    if (me.attack.caught && !w.jail && wx * fx > 0) return { move: Math.abs(wx) > TUNE.rush.reach - 25 ? side : 0, stay: true };
    return null;
  }
  const fist = me.basicReadyAt - now;
  const { jo } = me;
  const prep = ready(SLOT.rush) ? SLOT.rush : undefined; // nấp thì chọn sẵn chiêu Rush

  if (w.jail) {
    const near = gap > 105 ? side : 0;
    const rush = ready(SLOT.rush);
    const cut = !jo.cut && !jo.marked && ready(SLOT.blood) && me.hp > TUNE.cutter.cost * 2;
    if (cut && gap < 400 && w.jail > (rush ? 1700 : 800) && w.hp > TUNE.cutter.damage) return { move: near, slot: SLOT.blood };
    if (rush && w.jail > TUNE.rush.windup + 150) return gap < closeIn('rush') ? { move: 0, slot: SLOT.rush } : { move: side };
    if (fist < w.jail - 350) return { move: near, basic: fist <= 0 && gap < basicAt() - 40 };
    if (jo.cut && ready(SLOT.blood)) return { move: near, slot: SLOT.blood };
    return { move: near };
  }

  if (!levelWith(me, w)) return null;
  if (!lineCut(me, foe, w) || wx * fx <= 0 || Math.abs(wx) > gap) return null; // tường không nằm giữa hai người
  if (Math.abs(wx) > 190) return null;
  // Tường đang chắn giữa hai người: đứng sát tường
  const move = Math.abs(wx) > 88 ? side : 0;
  const up = me.torso.position.y - foe.torso.position.y;
  if (ready(SLOT.rush) && gap < TUNE.rush.reach && Math.abs(up) < 80 && canJail(foe)) return { move: 0, slot: SLOT.rush };
  const chunks = fist <= 0 && Math.abs(wx) < 125 && gap < 250 && up < 190;
  // Còn Rush thì đợi họ lại gần thêm; sắp hết giờ, tường sắp vỡ hay họ định nhảy qua thì đấm luôn
  if (chunks && (gap > 170 || !ready(SLOT.rush) || w.left < 1600 || w.hp <= 15 || up > 70)) {
    const u = me.aimAt(foe);
    const wait = gap > 170 && ready(SLOT.rush) && w.left > 1600 && w.hp > 15 && up < 70 && !(ready(SLOT.blood));
    return { move, stay: true, prep, basic: true, odds: wait ? 0.03 : 0.5, aim: unit(side, clamp(u.y, -0.5, 0.3)) };
  }
  // Họ ở ngay bên kia: nấp chờ họ sát lại; xa hơn thì nhảy qua mà đánh. Tay súng thì cứ nấp chừng nào chưa có chiêu nào bắn được
  return gap < 250 || (foe.char.gun && !ready(SLOT.blood)) ? { move, stay: true, prep } : null;
}

// Chọn chiêu: { slot, odds: tỉ lệ tung mỗi khung hình, now: tung ngay }; null: chưa có chiêu nào hợp lúc này
// can: ô nào được đưa ra (weigh hỏi lại khi có chiêu đáng hơn hẳn)
function josukePick(me, foe, gap, now, can) {
  const ready = (i) => me.specialReady(now, i) >= 1;
  const use = (i) => can(i) && ready(i);
  const { jo } = me;
  const dy = Math.abs(me.torso.position.y - foe.torso.position.y);
  const side = Math.sign(foe.x - me.x) || 1;
  const w = standing(me);
  const blocked = w && lineCut(me, foe, w); // tường của mình chặn cả đồ mình bắn
  const second = jo.cut === 1 && ready(SLOT.blood);
  if (second && jo.marked && !blocked) return { slot: SLOT.blood, must: true, odds: 0.12, now: true }; // tim kính tự đuổi theo: bắn từ đâu cũng được
  // Đối thủ đứng giữa mình và tường: đấm dồn vào tường, cú cuối nhốt luôn
  if (w && use(SLOT.rush) && gap < TUNE.rush.reach - 15 && dy < 70 && (w.x - foe.x) * side > -20 && Math.abs(w.x - foe.x) < 110) return { slot: SLOT.rush, key: 'rush', odds: 0.3, now: true };
  // Tường còn để chắn: họ ở xa mà có chiêu bắn tới thì dựng giữa hai người.
  // Nấp sau tường, họ lại gần thì đấm liên hoàn xuyên tường mà nhốt (josukeTrap)
  if (use(SLOT.wall) && !jo.wall && me.isGrounded() && gap > 300 && !(foe.attack && now < foe.attack.until) && wallSpot(me, side)) {
    if (!foe.char.standMelee && farThreat(foe, me, now)) return { slot: SLOT.wall, key: 'wall', odds: 0.03, now: true };
  }
  if (use(SLOT.wall) && !jo.wall && me.isGrounded() && dy < 90 && wallSpot(me, side)) {
    // Đối thủ sẽ ở đâu lúc tường ghép xong
    const ms = TUNE.wall.windup + TUNE.wall.pound + TUNE.wall.form;
    const held = Math.max(openFor(foe, now), foe.attack && now < foe.attack.until ? foe.attack.until - now : 0); // đang hở, hay đang kẹt trong một đòn dài
    const at = Math.abs(foe.x + foe.torso.velocity.x * Math.min(ms - held, 400) * 0.03 - me.x);
    if (held > ms * need(0.6, worth('wall')) && Math.abs(at - TUNE.wall.gap) < 44) return { slot: SLOT.wall, key: 'wall', odds: 0.4, now: true }; // còn đứng hở lâu, đúng chỗ tường mọc: nhốt
    const calm = !(foe.attack && now < foe.attack.until);
    // Đang chạy tới: dựng sao cho tường vừa ghép xong thì họ vừa tới nơi, dính vào giữa hay đứng sát bên kia, rồi Rush xuyên qua
    const v = -foe.torso.velocity.x * side;
    const there = gap - v * (ms / 1000) * 54;
    if (calm && v > 2.4 && (ready(SLOT.rush) || me.basicReadyAt < now + 1200) && gap > 230 && there > 20 && there < 170) return { slot: SLOT.wall, key: 'wall', odds: 0.6, now: true };
  }
  if (use(SLOT.rush) && gap < 200 + longer('rush')) {
    if (me.sharp ? sureRush(me, foe, TUNE.rush) : gap < 190 + longer('rush') && dy < 80) return { slot: SLOT.rush, key: 'rush', odds: me.sharp ? 0.5 : 0.08, now: me.sharp, close: !me.sharp, range: closeIn('rush') };
  }
  if (use(SLOT.blood) && !blocked && gap > 130 && gap < TUNE.cutter.range && dy < 220 && (second || me.hp > TUNE.cutter.cost * 2)) return { slot: SLOT.blood, key: 'cutter', odds: 0.04, now: true };
  // Ghép xe mất cả giây: chỉ gọi khi đối thủ ở xa, tường không cản đường
  if (use(SLOT.bike) && !blocked && gap > 380 && dy < 120 && me.isGrounded()) return { slot: SLOT.bike, key: 'bike', odds: 0.03, now: true };
  return null;
}

// Đang lái: chạy tới đâm, quá đà thì vòng lại, gặp vách, vực, tường thì nhảy hay quay đầu; đâm trúng rồi, sắp bị đánh hay gần chết thì bỏ xe cho nó lao đi. Trả về true nếu đang có xe
function josukeSteer(me, foe, now, out, scene) {
  const b = me.jo?.bike;
  if (!b || me.heldBy) return false;
  const dx = foe.x - me.x;
  const side = Math.sign(dx) || 1;
  if (b.phase === 'air') {
    out.move = side;
    return true;
  }
  const t = scene.terrain;
  if (!b.want || (side !== b.want && Math.abs(dx) > 240)) b.want = side;
  const stop = (b.v * b.v) / (2 * TUNE.bike.brake) + NOSE + 40; // phanh gấp cần bấy nhiêu đường
  const edge = b.want > 0 ? scene.worldW - me.x : me.x;
  if (edge < stop && b.v * b.want >= 0) b.want = -b.want;
  out.move = b.want;
  const feet = b.y;
  for (let d = 90; d < 190; d += 20) {
    const x = me.x + b.want * d;
    if (x < 40 || x > scene.worldW - 40) break;
    if (t.h(x) < feet - 36 || (t.isPit(x) && !t.platUnder(me, x, feet))) out.jump = true;
  }
  if (wallAhead(scene, me, b.want, 220) || (foe.torso.position.y < me.torso.position.y - 150 && Math.abs(dx) < 260 && chance(0.03))) out.jump = true;
  // Bỏ xe đúng lúc: xe còn đâm thêm một lần rồi nổ, mình thì khỏi nổ theo
  const lined = me.face === side && b.v * side > 6 && Math.abs(dx) > 120 && Math.abs(dx) < 480 && Math.abs(foe.torso.position.y - me.torso.position.y) < 90;
  const risky = me.hp < me.maxHp * 0.35 || (foe.attack && scene.now < foe.attack.until) || !!foe.gunMode;
  if (lined && chance(risky ? 0.15 : b.rams ? 0.08 : 0.008)) out.special = true;
  return true;
}

// Lưỡi máu đang bay tới đối thủ: nhảy qua lúc nó sắp tới
const FRAME = 1000 / 60;
const CLEAR = 270; // nhấc chân trước bấy lâu thì lưỡi máu lọt dưới chân (ms)
function cutterDanger(f, now, o) {
  const p = o && f.scene.projectiles.find((q) => q.kind === 'cutter' && q.owner === f && !q.pinned && !q.dead && (o.x - q.x) * q.vx > 0 && Math.abs(q.vx) > Math.abs(q.vy));
  return p ? { key: `c${p.id}`, leap: now + (Math.abs(o.x - p.x) / Math.max(5, (p.vx - o.torso.velocity.x) * Math.sign(p.vx))) * FRAME - CLEAR, wide: true } : null; // tính cả lúc họ đang chạy ngược về phía nó
}

// TEAM BATTLE: đấm đồng đội yếu máu để chữa. Đấm là họ văng đi, nên phía sau họ là vực, chông, ban công thì thôi
function josukeHelp(me, foe, now, scene) {
  if (me.jo.bike || me.jo.wall) return null;
  const rush = me.specialReady(now, SLOT.rush) >= 1;
  if (!rush && me.basicReadyAt > now + 500) return null;
  const to = neediest(me, foe, now, (q) => !scene.stage.flingRisk(q, Math.sign(q.x - me.x) || 1));
  if (!to) return null;
  const big = rush && to.maxHp - to.hp >= TUNE.rush.damage * TUNE.rush.hits * 0.8;
  if (!big && me.basicReady(now) < 1) return null;
  return { to, near: 100, slot: big ? SLOT.rush : undefined };
}

// Khối máy: ComAI, aisense, comsharp hỏi ở đây, không biết tên nhân vật. Nghĩa từng mục: đầu src/aisense.js
const ai = {
  plan: josukePlan,
  basicAt,
  temper: () => ({ think: 1.1, space: 1.3, cast: 1.2 }), // vào trận thì bình tĩnh, quan sát, nhiều mưu: nhử đối thủ vào chỗ mọc tường
  steer: josukeSteer, // đang lái xe
  trap: josukeTrap,
  help: josukeHelp,
  pushing: (me) => !!me.jo.wall, // ép đối thủ vào tường
  // Blood Cutter: bấm lần 1 là lưỡi máu, lần 2 là sỏi (tim kính tự đuổi theo, khỏi ngắm)
  aim(me, foe, now, out) {
    if (!out.special || me.slot !== SLOT.blood || me.jo.marked) return undefined;
    const B = me.jo.cut ? TUNE.pebble : TUNE.cutter;
    return leadShot(me, foe, B.speed, B.windup);
  },
  // Người khác dè chừng Josuke
  holdLeft: (f, o) => (f.jo?.wall?.who === o.seat && f.jo.wall.jail) || 0,
  casting: (f, now, gap) => riding(f) && gap < 500,
  danger(f, now, me) {
    const cut = cutterDanger(f, now, me);
    if (cut) return cut;
    if (!riding(f) || Math.abs(f.jo.bike.v) < TUNE.bike.ram) return null;
    // Xe máy đang lao tới: nhảy qua đầu
    const gap = ((me?.x ?? f.x) - f.x) * Math.sign(f.jo.bike.v);
    return gap > 80 && gap < 285 ? { key: `m${f.jo.bike.no}`, leap: now } : null;
  },
  obstacle: wallAhead,
};

// ===================== KHAI BÁO NHÂN VẬT =====================
// ---------- Josuke Higashikata (Phần 4), Crazy Diamond ----------
// Stand cận chiến. Lối chơi: đặt bẫy, đa năng: nhốt vào tường rồi dồn đòn, đánh dấu bằng máu, lái xe đâm. Không bao giờ tự hồi máu. Khắc tinh: kẻ cơ động, khó nhốt.
// Dáng đi, chạy (src/gait.js): dân chơi trung học, thả lỏng, hơi ngả ra sau; chạy thì chúi người sải dài
const GAIT = {
  walk: { width: 88, duty: 0.49, glide: 1.3, lift: 9, low: 6, bob: 4, lean: -0.03, roll: 0.05, head: 0.02, main: [0.04, 0.24, 0.13, 0.07], off: [0.04, 0.24, 0.13, 0.07] },
  run: { width: 98, duty: 0.37, glide: 1, lift: 23, low: 9, bob: 4, lean: 0.17, roll: 0.03, head: 0, main: [0, 0.62, 0.24, 0.13], off: [0, 0.62, 0.24, 0.13] },
};

const josuke = {
  id: 'josuke',
  tune: TUNE, // số liệu ở đầu file; trang design/chinh-so.html đọc và ghi khối này
  ai,
  name: 'Josuke Higashikata',
  stand: 'Crazy Diamond',
  standColor: PINK,
  gait: GAIT,
  standMelee: true, // Crazy Diamond là Stand cận chiến: ra đánh thay Josuke, đánh xong biến mất
  strike: { word: 'DORA!', voice: 'dora', css: '#ffc4dc', tint: PINK }, // tiếng hô và màu cú đấm nặng (oraImpact)
  look: { sn: 'josuke' }, // hình vẽ trong src/figures/stick/josuke.js
  standLook: { sn: 'cd', aura: [0xb646f2, 0xf8d2ff, 0xdf8cff] },
  basic: TUNE.basic,
  // Đứng yên mà đánh thường thì trúng người cách bấy nhiêu: 210 đo lúc tầm bằng mốc, chỉnh reach thì tự dài ngắn theo
  get basicSpan() {
    return 210 + longer('basic');
  },
  habits: { space: 0.6, wait: 0.7, punish: 1 }, // nết của máy base: nhử cho đối thủ vào đúng chỗ mọc tường
  specials: [
    tuned(TUNE.rush, {
      name: 'Dorarara Rush',
      blocks: true, // loạt đấm chặn được vật bay: máy dùng để đỡ (src/comparry.js)
      get duration() {
        const B = TUNE.rush;
        return B.windup + B.ms + B.lag;
      },
      run: (f, opp, now) => startFlurry(f, now, TUNE.rush, FISTS),
    }),
    tuned(TUNE.wall, {
      name: 'Concrete Wall',
      aimless: true,
      get duration() {
        return TUNE.wall.windup + TUNE.wall.pound + TUNE.wall.lag;
      },
      can: (f) => f.isGrounded() && !!wallSpot(f, sideOf(f, aimOf(f))),
      dry(f) {
        f.scene.popText(f, 'NO ROOM', '#c9c5bc'); // không có chỗ dựng: không mất hồi chiêu
        sfx(f.scene, 'denied', f.x);
      },
      run(f, opp, now) {
        const B = TUNE.wall;
        start(f, now, 'wall', { windup: B.windup, lag: B.pound + B.lag }, true);
        Object.assign(f.attack, { until: f.attack.start + B.pound, hits: B.hits, beat: -1 });
      },
    }),
    tuned(TUNE.cutter, {
      name: 'Blood Cutter',
      gate: (f) => (f.jo?.cut ? secondReady(f) : undefined),
      get duration() {
        return TUNE.cutter.windup + TUNE.cutter.lag;
      },
      run(f, opp, now) {
        if (!f.jo.cut) return start(f, now, 'cut', TUNE.cutter, false);
        f.jo.cut = 0;
        start(f, now, f.jo.marked ? 'heart' : 'pebble', TUNE.pebble, false);
      },
    }),
    tuned(TUNE.bike, {
      name: 'Motorcycle Rush',
      gate: (f) => (f.jo?.bike ? riding(f) : f.jo?.loose ? false : undefined), // đang lái: bấm lại để bỏ xe
      get duration() {
        return TUNE.bike.windup;
      },
      can: (f) => f.isGrounded(),
      dry(f) {
        f.scene.popText(f, 'NOT ON THE GROUND', '#c9c5bc');
        sfx(f.scene, 'denied', f.x);
      },
      run: (f, opp, now) => start(f, now, 'bike', { windup: TUNE.bike.windup, lag: 60 }, true),
    }),
  ],
};

export default josuke;
