// Enrico Pucci (Phần 6): Whitesnake rồi C-MOON (tiến hoá một chiều giữa trận). Luật và những gì người dùng đã chốt: design/chi-tiet/pucci.md.
// Hai khai báo nhân vật cùng id 'pucci' (whitesnake, cMoon ở cuối file): đọc đủ 14 từ thì f.char đổi sang cMoon (evolve).
// Những gì hai Stand làm lên đối thủ (đĩa, acid, lộn ngược, lơ lửng, đất kẹp): src/discs.js.
// Chiêu đang ra nằm trong f.attack, puc: 'steal' | 'throw' | 'lure' | 'appear' | 'words' | 'pierce' | 'gun' | 'zero' | 'rocks'; đòn thường và đấm liên hoàn dùng chung với mọi người.
//   steal: phase 'reach' (vươn tới) → 'hold' (một tay giữ) → 'rip' (giật đĩa), hay 'chop' (chưa có đĩa: chặt một phát). pierce: 'reach' → 'hold' (tay còn xuyên qua người) → 'pull' (rút từ từ) → 'out'. hx, hy: cổ Stand đứng chỗ nào lúc giữ
//   words: phase 'read' → 'merge' (Green Baby nhập vào tay)
import { others } from '../sides.js';
import { cornerAhead, inFrame, roofOf } from '../gravity.js';
import { TUNE as R } from '../rules.js';
import Phaser from 'phaser';
import { tuned } from '../specials.js';
import { strike } from '../reach.js';
import { takeHold } from '../holdkey.js';
import { mix, out3, punchImpact, seg, startFlurry, turnAim, unit } from '../flurry.js';
import { band, begin, rigOf } from '../figures/core.js';
import { ITEMS, STICK } from '../figures/stick/index.js';
import { drawFold, nearArm } from '../figures/stick/pucci.js';
import { px } from '../figures/props.js';
import { BACK, RISE, buildPose } from '../idlepose.js';
import { comingShots, farThreat, openFor } from '../aisense.js';
import { sureRush } from '../comsharp.js';
import { gauge, need, weigh } from '../aitune.js';
import { bleed, spurt } from '../blood.js';
import { drone, sfx, sfxTurn, tape } from '../audio/sfx.js';
import { arc, gripDisc, dropDiscs, floatUp, held, locked, mute, poly, popOut, reachBox, slabs, soilHole, standless, takeDisc, throwDiscs, trapHere, victimPose } from '../discs.js';
import { carry, clearRun } from './okuyasu.js';
import { clearJosuke, dropBike, jailed, riding, strikeWalls } from './josuke.js';
import { strikeLife } from './giorno.js';
import { releasePins } from './sale.js';

const M = Phaser.Physics.Matter.Matter;
const { Clamp } = Phaser.Math;
const FRAME = 1000 / 60;
const ARM = 52; // tay Stand dài bấy nhiêu (Fighter.js STAND_ARM)
const RAD = Math.PI / 180;

// ===================== SỐ LIỆU PUCCI (chỉnh ở đây) =====================
// Đơn vị: ms = mili giây (1000 = 1 giây). damage: máu bị trừ (máu gốc: life.hp trong src/rules.js). knock: lực hất văng.
// Bản dev: gõ TUNE.pucci trong Console để xem và đổi thử ngay trong trận.
export const TUNE = {
  // Disc Punch (chiêu thường của Whitesnake): đấm vào trán, một chiếc đĩa lòi ra khỏi đầu đối thủ, luân phiên đĩa ký ức rồi đĩa Stand
  basic: {
    kind: 'punch', name: 'Disc Punch', // kiểu chiêu và tên: đừng đổi
    damage: 12, // trúng người hay Stand của họ
    knock: 6, // lực đẩy lùi
    reach: 122, // nắm đấm với xa bấy nhiêu tính từ chỗ Stand đứng
    lunge: 8, // Pucci nhoài tới
    windup: 220, // lấy đà (ms)
    active: 200, // nắm đấm có hiệu lực bấy lâu (ms)
    lag: 380, // thu tay (ms)
    cooldown: 2500, // hồi chiêu (ms)
    out: 8000, // đĩa lòi ra bấy lâu rồi trượt vào lại (ms)
  },
  // Uoshaa Rush (ô 1 của Whitesnake): đấm liên hoàn, trúng thì đối thủ choáng tại chỗ, cú cuối đánh bay
  rush: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    range: 135, // máy chỉ tung khi đối thủ trong tầm này
    windup: 200, // lấy đà (ms)
    ms: 2000, // đấm liên tục bấy lâu (ms)
    hits: 15, // số cú đấm
    damage: 2.5, // mỗi cú
    knock: 18, // lực hất của cú cuối
    reach: 176, // nắm đấm xa nhất với tới bấy nhiêu, tính từ người dùng Stand; bằng hình loạt đấm
    half: 58, // nửa bề rộng mảng nắm đấm ở trước mặt Stand; bằng hình loạt đấm
    walk: 0.3, // đang đấm: đi bằng bấy nhiêu phần tốc độ thường
    turn: 400, // xoay hướng đấm theo joystick: độ mỗi giây
    lag: 260, // thu tay (ms)
  },
  // Disc Steal (bấm ô 2): một tay giữ đối thủ, tay kia giật chiếc đĩa đang lòi. Disc Throw (giữ ô 2): ném hết đĩa đang cầm
  steal: {
    cooldown: 10000, // hồi chiêu của ô 2 sau Disc Steal (ms)
    throwCooldown: 2000, // hồi chiêu của ô 2 sau Disc Throw (ms)
    hold: 200, // giữ nút bấy lâu là Disc Throw (ms)
    range: 165, // máy chỉ tung khi đối thủ trong tầm này
    reach: 165, // tay với xa bấy nhiêu, tính từ người Pucci
    windup: 700, // lấy đà (ms)
    active: 170, // tay vươn ra có hiệu lực bấy lâu (ms)
    grip: 420, // giữ đối thủ bấy lâu rồi mới giật đĩa (ms)
    lag: 360, // thu tay (ms)
    half: 13, // nửa bề dày cánh tay
    damage: 10, // rút được đĩa: tổng cộng
    grab: 3, // phần sát thương lúc vừa tóm được (trừ vào số trên)
    weak: 30, // chưa có đĩa nào lòi ra: giữ rồi chặt một phát, tổng cộng
    chop: 460, // chưa có đĩa: giơ tay thẳng lên trời bấy lâu rồi chặt xuống (ms)
    knock: 7, // lực đẩy lùi lúc giật đĩa
    throw: 24, // đĩa ném đi nhanh bấy nhiêu (px mỗi khung hình)
    safe: 450, // đĩa vừa rơi bấy lâu thì chưa nhặt được (ms)
    doom: 5000, // mất cả hai đĩa: bấy lâu không nhặt lại được chiếc nào thì chết (ms)
  },
  // Bare Fist: đòn thường của mọi nhân vật đánh bằng Stand, lúc đang mất đĩa Stand
  bare: {
    damage: 5, // trúng người hay Stand của họ
    knock: 5, // lực đẩy lùi
    lunge: 7, // nhoài tới
    windup: 110, // lấy đà (ms)
    active: 200, // nắm đấm có hiệu lực bấy lâu (ms)
    lag: 350, // thu tay (ms)
    cooldown: 2500, // hồi chiêu (ms)
  },
  // Melting Illusion (bấm ô 3): đứng chờ, bị đánh trúng thì đó là ảo ảnh, Pucci hiện ra sau lưng người đánh, họ dính acid
  lure: {
    cooldown: 12000, // hồi chiêu của ô 3 (ms)
    range: 240, // máy chỉ tung khi đối thủ trong tầm này
    windup: 120, // dang tay ra (ms)
    wait: 1500, // đứng chờ bấy lâu (ms)
    lag: 320, // không ai đánh: đứng hở bấy lâu (ms)
    behind: 95, // hiện ra cách sau lưng đối thủ bấy nhiêu
    recover: 160, // hiện ra rồi bấy lâu thì đánh được (ms)
    acid: 20, // acid: tổng số máu mất
    acidMs: 5000, // acid ăn trong bấy lâu (ms)
    stun: 1000, // người đánh trúng ảo ảnh bị choáng bấy lâu (ms)
  },
  // Fourteen Words (giữ ô 3): ôm Green Baby đọc từng từ, đủ 14 từ thì thành C-MOON. Thả nút hay bị đánh thì dừng, phần đã đọc còn nguyên
  words: {
    cooldown: 2000, // hồi chiêu của ô 3 sau khi thôi đọc (ms)
    hold: 260, // giữ nút bấy lâu là bắt đầu đọc (ms)
    windup: 350, // quay lưng, ôm em bé lên (ms)
    each: 1000, // mỗi từ (ms)
    lag: 250, // thôi đọc: đứng hở bấy lâu (ms)
    merge: 1100, // đủ 14 từ: em bé nhập vào tay (ms), vẫn bị phá được
  },
  // Heart Pierce (bấm ô 4): Whitesnake đâm tay xuyên qua người. Từ sau lưng thì đau hơn nhiều
  pierce: {
    cooldown: 8000, // hồi chiêu của ô 4 sau Heart Pierce (ms)
    range: 170, // máy chỉ tung khi đối thủ trong tầm này
    reach: 180, // tay với xa bấy nhiêu, tính từ người Pucci
    windup: 500, // lấy đà (ms)
    active: 140, // cú đâm có hiệu lực bấy lâu (ms)
    stay: 500, // tay còn xuyên qua người bấy lâu rồi mới rút (ms)
    pull: 750, // rút tay ra từ từ trong bấy lâu (ms)
    fall: 800, // tay ra hẳn rồi: đối thủ khuỵu gối, trượt xuống từ từ trong bấy lâu (ms)
    down: 700, // xuống đất rồi thì nằm bấy lâu (ms)
    lag: 500, // thu tay (ms)
    half: 12, // nửa bề dày cánh tay
    damage: 25, // đâm từ phía trước
    back: 45, // đâm từ sau lưng
  },
  // Pistol (giữ ô 4): Whitesnake cầm súng hai tay, bắn vài phát theo joystick
  pistol: {
    cooldown: 10000, // hồi chiêu của ô 4 sau Pistol (ms)
    hold: 220, // giữ nút bấy lâu là Pistol (ms)
    range: 700, // máy chỉ bắn khi đối thủ trong tầm này
    windup: 380, // giơ súng (ms)
    shots: 4, // số phát
    gap: 240, // hai phát cách nhau (ms)
    lag: 300, // cất súng (ms)
    damage: 6, // mỗi phát
    knock: 3, // lực đẩy của mỗi phát
    speed: 30, // đạn bay nhanh bấy nhiêu (px mỗi khung hình)
    turn: 200, // xoay hướng bắn theo joystick: độ mỗi giây
  },
  // Inversion Punch (chiêu thường của C-MOON): chỗ trúng lật từ trong ra ngoài, mất máu tới khi bị đấm lại. Đấm xuống đất thì lát sau đất lật lên kẹp người đứng đó
  invert: {
    kind: 'punch', name: 'Inversion Punch', // kiểu chiêu và tên: đừng đổi
    damage: 5, // cú đấm
    knock: 8, // lực đẩy lùi
    reach: 122, // nắm đấm với xa bấy nhiêu tính từ chỗ Stand đứng
    lunge: 8, // Pucci nhoài tới
    windup: 220, // lấy đà (ms)
    active: 200, // nắm đấm có hiệu lực bấy lâu (ms)
    lag: 380, // thu tay (ms)
    cooldown: 2500, // hồi chiêu (ms)
    bleed: 2, // đang bị lộn ngược: mất bấy nhiêu máu mỗi giây, tới chết
    soil: 3000, // đấm xuống đất: bấy lâu sau thì đất lật lên (ms)
    dig: 240, // đấm chéo xuống: Stand lao tới khi nắm đấm chạm đất, xa nhất bấy nhiêu tính từ vai (đủ cho góc chếch từ khoảng 35 độ)
    jail: 5000, // đất kẹp chân người đứng đó bấy lâu (ms): không đi, không nhảy được, vẫn đánh và tung chiêu được
    half: 52, // nửa bề rộng mảng đất lật
  },
  // Ushaa Rush (ô 1 của C-MOON): đấm liên hoàn nhẹ hơn Uoshaa Rush, nhưng lát sau người đối thủ lộn ngược lỗ chỗ, mất máu thêm
  usha: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    range: 135, // máy chỉ tung khi đối thủ trong tầm này
    windup: 200, // lấy đà (ms)
    ms: 2000, // đấm liên tục bấy lâu (ms)
    hits: 15, // số cú đấm
    damage: 1, // mỗi cú
    wait: 2000, // cú trúng cuối cùng xong bấy lâu thì người đối thủ mới lộn ngược lỗ chỗ (ms)
    holes: 30, // các lỗ lấy tổng cộng bấy nhiêu máu nếu trúng đủ mọi cú; trúng ít thì ít đi theo phần
    holesMs: 2000, // mất chừng đó máu trong bấy lâu (ms)
    knock: 18, // lực hất của cú cuối
    reach: 176, // nắm đấm xa nhất với tới bấy nhiêu, tính từ người dùng Stand; bằng hình loạt đấm
    half: 58, // nửa bề rộng mảng nắm đấm ở trước mặt Stand; bằng hình loạt đấm
    walk: 0.3, // đang đấm: đi bằng bấy nhiêu phần tốc độ thường
    turn: 400, // xoay hướng đấm theo joystick: độ mỗi giây
    lag: 260, // thu tay (ms)
  },
  // Zero Gravity (ô 2 của C-MOON): đứng chờ, ai đánh trúng thì bị lơ lửng lên trời, Pucci không mất máu
  zero: {
    cooldown: 14000, // hồi chiêu (ms)
    range: 240, // máy chỉ tung khi đối thủ trong tầm này
    windup: 150, // vào dáng (ms)
    wait: 1500, // đứng chờ bấy lâu (ms)
    lag: 320, // không ai đánh: đứng hở bấy lâu (ms)
    recover: 160, // phản được rồi bấy lâu thì đánh được (ms)
    ms: 5000, // đối thủ lơ lửng bấy lâu (ms)
    lock: 2000, // lúc đầu họ không làm được gì trong bấy lâu (ms); sau đó đánh được mà không đi được
    high: 230, // bay lên cao thêm bấy nhiêu
  },
  // Self Inversion (ô 3 của C-MOON): thân trên lõm hết vào trong. Bấm được cả lúc đang bị đánh, thoát mọi thế giữ, không gì đánh trúng
  self: {
    cooldown: 25000, // hồi chiêu (ms)
    ms: 1000, // bất tử và vẫn đi lại được trong bấy lâu (ms)
  },
  // Rock Launch (ô 4 của C-MOON): giáng hai nắm đấm xuống đất, các mảnh đất bật lên rồi bay thẳng cùng lúc
  rocks: {
    cooldown: 8000, // hồi chiêu (ms)
    range: 620, // máy chỉ tung khi đối thủ trong tầm này
    windup: 480, // giơ hai tay (ms)
    float: 170, // mảnh đất bật lên bấy lâu rồi mới bay đi (ms)
    lag: 420, // thu tay (ms)
    count: 4, // số mảnh
    damage: 8, // mỗi mảnh
    knock: 12, // lực đẩy của mỗi mảnh
    speed: 17, // bay nhanh bấy nhiêu (px mỗi khung hình)
  },
  // Trọng lực của C-MOON (chạy suốt lúc có C-MOON, trên cả map): đối thủ rơi ra xa Pucci, Pucci bước lên được mặt bên đồ vật (src/gravity.js)
  gravity: {
    under: 1.2, // đối thủ ở phía dưới Pucci: chênh cao hơn bấy nhiêu lần khoảng cách ngang thì rơi xuống đất như thường
    flip: 50, // đi ngang qua nhau: lệch quá bấy nhiêu mới đổi bên rơi
    kick: 2.5, // lúc vừa đổi chiều: bị đẩy đi nhanh bấy nhiêu (px mỗi khung hình)
    reach: 46, // Pucci cách mặt đứng bấy nhiêu là bước lên
    step: 58, // bước qua góc rồi thì chân cách góc bấy nhiêu
    stepMs: 300, // bước qua góc mất bấy lâu (ms)
    leap: 520, // nhảy khỏi mặt bên mà dưới chân trống quá bấy nhiêu thì Pucci rơi xuống đất như thường
  },
  // Lái Stand từ xa: giữ nút đổi chiêu để bật, giữ lần nữa để tắt. Pucci đứng yên, Stand đi trong một vòng tròn
  remote: {
    hold: 350, // giữ nút đổi chiêu bấy lâu (ms)
    radius: 2400, // Stand đi xa Pucci nhất bấy nhiêu
    speed: 7, // Stand bay nhanh bấy nhiêu (px mỗi khung hình)
    slow: 0.35, // Stand đang ra đòn: bay bằng bấy nhiêu phần tốc độ
    hold2fly: 500, // đang lái Stand: giữ nút nhảy bấy lâu thì bay (ms)
    thru: 400, // C-MOON vừa bám mặt dưới bục mỏng: vẫn giữ lên bấy lâu thì chui qua (ms)
    fling: 1.1, // Pucci bị đánh: Stand văng theo, lực nhân với số này
  },
};

const WORDS = ['Spiral staircase', 'Rhinoceros beetle', 'Desolation Row', 'Fig tart', 'Rhinoceros beetle', 'Via Dolorosa', 'Rhinoceros beetle', 'Singularity point', 'Giotto', 'Angel', 'Hydrangea', 'Rhinoceros beetle', 'Singularity point', 'Secret emperor'];
// Mỗi từ dài ngắn theo đúng bản thu, tính theo TUNE.words.each; cộng lại vẫn bằng 14 từ
const PACE = [1.15, 0.97, 1.15, 1.3, 0.91, 1.41, 0.93, 0.79, 0.72, 0.63, 0.77, 0.94, 0.8, 1.53];
const wordMs = (i) => PACE[i] * TUNE.words.each;
const WS_FIST = { fist: 0xb9b4dc, dark: 0x5d568c, cuff: 0x23222f, light: 0xe6e2fa, glow: 0xd9b8ff };
const CM_FIST = { fist: 0x8fcf8a, dark: 0x3f7a4c, cuff: 0xe9f5e4, light: 0xd3f5cb, glow: 0x9df2a2 };
const VIOLET = 0xd9b8ff;
const GREEN = 0x9df2a2;

const aimOf = (f) => (f.aimInput ? unit(f.aimInput.x, f.aimInput.y) : { x: f.face, y: 0 });
const sideOf = (f, u) => (Math.abs(u.x) > 0.3 ? Math.sign(u.x) : f.face);
const puc = (f) => f.attack?.puc;
const isPucci = (f) => f.char.id === 'pucci';
export const isMoon = (f) => f.char === cMoon;
const BARE_KINDS = ['throw', 'lure', 'appear', 'words']; // Pucci tự làm, Stand không ra

// ===================== RA CHIÊU =====================
// Đặt đòn đang ra; Pucci đứng yên tới hết đòn
function act(f, now, kind, o) {
  const u = aimOf(f);
  const atk = { puc: kind, aim: u, dir: sideOf(f, u), no: ++f.punchNo, fist: null, melee: !BARE_KINDS.includes(kind), special: true, damage: 0, knock: 0, done: false, turnAt: now, ...o };
  atk.windup = atk.start - now;
  if (kind === 'throw' && f.puc.out && !f.pins.length) f._face = atk.dir; // đang lái Stand: đĩa thì Pucci tự ném nên Pucci quay
  else f.face = atk.dir;
  f.acting = true;
  return keep(f, atk);
}
function keep(f, atk) {
  f.attack = atk;
  f.cooldownUntil = f.busyUntil = f.rootUntil = atk.end;
  f.standUntil = atk.melee ? atk.end : Math.min(f.standUntil, f.scene.now);
  return atk;
}

function startReach(f, now, kind, B) {
  const start = now + B.windup;
  act(f, now, kind, { start, until: start + B.active, end: start + B.active + B.lag, phase: 'reach', damage: B.damage });
}
function startThrow(f, now) {
  const start = now + 190;
  const a = act(f, now, 'throw', { start, until: start + 60, end: start + 300 });
  if (f.puc.away) { // máy ném ra xa đối thủ
    const x = Math.sign(f.x - f.opponent.x) || 1;
    a.aim = unit(x, -0.35);
    a.dir = x;
    if (!f.pins.length) f._face = x;
    f.puc.away = false;
  }
}
function startWait(f, now, kind, B) {
  const start = now + B.windup;
  act(f, now, kind, { start, until: start + B.wait, end: start + B.wait + B.lag });
}
function startWords(f, now) {
  const back = -Math.sign(f.opponent.x - f.x) || -f.face; // quay lưng về phía đối thủ
  const start = now + TUNE.words.windup;
  const left = PACE.slice(f.puc.words).reduce((a, b) => a + b, 0) * TUNE.words.each - f.puc.read;
  const a = act(f, now, 'words', { start, until: start + left + 400 + TUNE.words.merge, end: start + left + 500 + TUNE.words.merge, phase: 'read' });
  a.dir = back;
  if (!f.pins.length) f._face = back;
  sfx(f.scene, 'baby', f.x);
}
function startGun(f, now) {
  const B = TUNE.pistol;
  const start = now + B.windup;
  act(f, now, 'gun', { start, until: start + B.shots * B.gap, end: start + B.shots * B.gap + B.lag, shot: 0, shotAt: 0 });
}
function startRocks(f, now) {
  const B = TUNE.rocks;
  const start = now + B.windup;
  act(f, now, 'rocks', { start, until: start + 60, end: start + 60 + B.lag });
}
// Chỗ mặt đất ngay dưới Stand (đứng cạnh Pucci hay đang bị lái đi xa); null: dưới chân không có đất
function soilUnder(f) {
  const b = f.standBase(f.scene.now);
  const down = puc(f) === 'rocks' && f.scene.now >= f.attack.start; // đang giáng: Stand đã cúi sát đất
  const y = f.scene.terrain.topUnder(f, b.x, b.y + (down ? 0 : 60), 1);
  return y < b.y + 220 && y < 850 ? { x: b.x, y } : null;
}

// ===================== TỪNG KHUNG =====================
// GameScene.checkStandHits gọi khi đòn đang có hiệu lực
export function stepPucciMove(scene, f, now) {
  const atk = f.attack;
  if (atk.puc === 'steal' || atk.puc === 'pierce') return stepReach(scene, f, now);
  if (atk.puc === 'throw' && !atk.done) {
    atk.done = true;
    const sh = f.shoulder();
    throwDiscs(scene, f, atk.aim, { x: sh.x + atk.aim.x * 50, y: sh.y + atk.aim.y * 50 });
    sfx(scene, 'disc_throw', f.x);
    return undefined;
  }
  if (atk.puc === 'gun') return stepGun(scene, f, now);
  if (atk.puc === 'words') return stepWords(scene, f, now);
  if (atk.puc === 'rocks' && !atk.done) return slamRocks(scene, f);
  return undefined;
}

// Đang giữ chặt đối thủ: họ đứng yên chịu
function pinDown(o, now, x) {
  o.staggerUntil = Math.max(o.staggerUntil, now + 90);
  if (o.pins.length || o.torso.isStatic) return;
  for (const q of [o.torso, o.head]) M.Body.setVelocity(q, { x: (x - o.torso.position.x) * 0.2, y: q.velocity.y * 0.5 });
}

// Đang giữ đối thủ trong tay
const gripping = (a) => !!a?.puc && ['hold', 'pull', 'chop'].includes(a.phase);
const NEAR = 34; // đâm xuyên: cổ Stand cách tâm người đối thủ bấy nhiêu
const LONG = 74; // lúc xuyên người thì tay vươn dài bấy nhiêu, để thấy cả khúc trước lẫn bàn tay phía sau
const PULL = 50; // rút tay: Stand lùi lại bấy nhiêu thì bàn tay ra khỏi người
function stepReach(scene, f, now) {
  const atk = f.attack;
  const o = f.opponent;
  const steal = atk.puc === 'steal';
  const B = steal ? TUNE.steal : TUNE.pierce;
  if (gripping(atk) && !atk.cut) {
    if (o.hp <= 0 || o.flyFrom || o.heldBy || now < o.iframeUntil) return void keep(f, { ...atk, phase: steal ? 'rip' : 'out', start: now, until: now, end: now + B.lag }); // tuột tay
    pinDown(o, now, atk.ox);
    if (!steal && now >= (atk.ooze || 0)) {
      o.puc.hole = { left: 400, dir: atk.dir };
      // máu rỉ ra hai bên chỗ bị đâm, lúc đang rút thì nhiều hơn
      atk.ooze = now + (atk.phase === 'pull' ? 45 : 90);
      spurt(scene, o.x + atk.dir * (Math.random() < 0.5 ? 14 : -12), atk.hy + 14, atk.phase === 'pull' ? 2 : 1);
    }
    const t = now - atk.start;
    if (atk.phase === 'chop') {
      if (t >= B.chop) chop(scene, f, o, now);
      return undefined;
    }
    if (atk.phase === 'pull') {
      if (t >= B.pull) pullOut(scene, f, o, now);
      return undefined;
    }
    if (t < (steal ? B.grip : B.stay)) return undefined;
    if (!steal) {
      sfx(scene, 'pierce_out', o.x);
      return void keep(f, { ...atk, phase: 'pull', start: now, until: now + B.pull + 200, end: now + B.pull + 200 + B.lag });
    }
    if (atk.empty && !o.puc.pop) return void keep(f, { ...atk, phase: 'chop', start: now, until: now + B.chop + 100, end: now + B.chop + 100 + B.lag });
    keep(f, { ...atk, phase: 'rip', start: now, until: now, end: now + B.lag, kind: o.puc.pop?.kind });
    return rip(scene, f, o, now);
  }
  if (atk.phase !== 'reach' || atk.done) return undefined;
  if (strikeWalls(scene, f, now) || strikeLife(scene, f, now)) return void (f.attack === atk && (atk.done = true));
  const h = f.standFist(now);
  if (!h || h.ext < 0.5) return undefined;
  const { touched, body } = strike(scene, o, h.from, h, B.half, now);
  if (!touched && !body) return undefined;
  atk.done = true;
  if (touched) scene.hitStand(o, touched, now);
  const blow = { special: true, dir: atk.dir, aim: atk.aim };
  const behind = o.face * atk.dir > 0; // họ đang quay lưng lại
  const damage = steal ? (o.puc.pop ? B.grab : Math.min(B.grab, B.weak / 2)) : behind ? B.back : B.damage;
  if (!steal && !o.halted) scene.popText(o, behind ? 'BACKSTAB!' : 'PIERCED!', '#ff5a6a');
  const res = scene.applyHit(f, o, { ...blow, damage, knock: 0, light: true, chain: true, blood: !steal, sound: steal ? undefined : f.punchNo % 2 ? 'pierce_hit' : 'pierce_hit2' }, now);
  if (f.attack !== atk) return undefined;
  if (res.redirected || res.iframe || res.firm || res.stored || o.hp <= 0 || jailed(o) || o.isFrozen(now) || o.mods.wolf || scene.over) return undefined;
  if (!steal) bleed(scene, o.x + atk.dir * 10, o.torso.position.y - 16, atk.dir, -0.2, 45);
  o.cancelDraw();
  o.releaseGrip();
  if (riding(o)) dropBike(o);
  Object.assign(o, { attack: null, flyFrom: 0, flyArc: false, climbUntil: 0, slamUntil: 0 });
  if (o.puc.pop) o.puc.pop.left = Math.max(o.puc.pop.left, B.grip || 0) + 200;
  const T = o.torso.position;
  const stay = steal ? B.grip : B.stay;
  keep(f, { ...atk, phase: 'hold', empty: !o.puc.pop, start: now, until: now + stay + 200, end: now + stay + 200 + B.lag, ox: T.x, hx: T.x - atk.dir * (steal ? 60 : NEAR), hy: T.y - (steal ? 40 : 30) });
  punchImpact(scene, { x: T.x, y: T.y - 24, from: h.from }, steal ? 0.8 : 1.4, steal ? VIOLET : 0xff6a7a);
  scene.hitstop(steal ? 70 : 150);
  if (steal) sfx(scene, 'disc_grab', T.x);
  return undefined;
}
// Rút hẳn tay ra: máu phụt, đối thủ ngã nằm
function pullOut(scene, f, o, now) {
  const B = TUNE.pierce;
  const atk = f.attack;
  keep(f, { ...atk, phase: 'out', start: now, until: now, end: now + B.lag, hx: atk.hx - atk.dir * PULL });
  const y = o.torso.position.y - 16;
  bleed(scene, o.x - atk.dir * 10, y, -atk.dir, -0.35, 60);
  bleed(scene, o.x + atk.dir * 10, y, atk.dir, -0.2, 30);
  o.puc.hole = { left: B.fall + B.down, dir: atk.dir };
  o.puc.slump = 1; // khuỵu xuống từ từ (discs.js slump)
  o.downUntil = o.stunUntil = Math.max(o.stunUntil, now + B.fall + B.down);
  scene.cameras.main.shake(120, 0.006);
}
// Chưa có đĩa nào lòi ra: tay kia chặt xuống một phát
function chop(scene, f, o, now) {
  const B = TUNE.steal;
  const atk = f.attack;
  atk.cut = true;
  const at = { x: o.x - atk.dir * 4, y: o.torso.position.y - 34 };
  punchImpact(scene, { ...at, from: { x: at.x - atk.dir * 30, y: at.y - 40 } }, 1, 0xff6a7a);
  bleed(scene, at.x, at.y, atk.dir * 0.75, -0.65, 50);
  sfxTurn(scene, 'ws_chop', 4, at.x);
  scene.applyHit(f, o, { damage: B.weak - Math.min(B.grab, B.weak / 2), knock: B.knock, light: true, chain: true, special: true, dir: atk.dir, aim: { x: atk.dir, y: 0 } }, now);
  scene.hitstop(110);
}
function rip(scene, f, o, now) {
  const B = TUNE.steal;
  const atk = f.attack;
  if (o.puc.pop) {
    takeDisc(scene, f, o);
    scene.uiFlash(0xd9b8ff);
  }
  scene.applyHit(f, o, { damage: B.damage - B.grab, knock: B.knock, light: true, chain: true, special: true, dir: atk.dir, aim: { x: atk.dir, y: 0 } }, now);
  scene.hitstop(130);
}

function stepGun(scene, f, now) {
  const B = TUNE.pistol;
  const atk = f.attack;
  if (atk.shot >= B.shots || now < atk.start + atk.shot * B.gap) return;
  atk.shot += 1;
  atk.shotAt = now;
  const m = muzzle(f, now);
  const { x, y } = atk.aim;
  scene.spawnProjectile({ kind: 'shot', owner: f, x: m.x, y: m.y, vx: x * B.speed, vy: y * B.speed, r: 5, damage: B.damage, knock: B.knock, special: true, light: true, dir: atk.dir, castEnd: atk.start + (B.shots - 1) * B.gap });
  scene.burst(m.x, m.y, 8, 0xffd24a);
  sfx(scene, 'pistol_shot', m.x);
  scene.cameras.main.shake(50, 0.003);
}
function muzzle(f, now) {
  const { aim, dir } = f.attack;
  const b = f.standBase(now);
  return { x: b.x + dir * 4 + aim.x * (ARM + 22), y: b.y + 5 + aim.y * (ARM + 22) };
}

function stepWords(scene, f, now) {
  const B = TUNE.words;
  const p = f.puc;
  const atk = f.attack;
  if (atk.phase === 'merge') {
    if (now - atk.start >= B.merge) evolve(scene, f, now);
    return;
  }
  const dt = Math.min(50, now - (atk.readAt || now));
  atk.readAt = now;
  if (p.words >= WORDS.length) {
    f.attack = { ...atk, phase: 'merge', start: now };
    keep(f, { ...f.attack, until: now + B.merge + 200, end: now + B.merge + 300 });
    sfx(scene, 'merge', f.x);
    return;
  }
  if (!p.read && dt) scene.popText(f, `${WORDS[p.words]}  ${p.words + 1}/14`, '#c9f2b8');
  tape(scene, 'word' + scene.fighters.indexOf(f), `word_${p.words + 1}`, f.x, { at: (p.read / wordMs(p.words)) * PACE[p.words] }); // đọc dở mà thôi thì tắt theo, đọc lại thì nói tiếp chỗ đó
  p.read += dt;
  if (p.read < wordMs(p.words)) return;
  p.read = 0;
  p.words += 1;
}
const stopWords = (f, now) => {
  keep(f, { ...f.attack, until: now, end: now + TUNE.words.lag });
  f.startCooldown(now, 2, TUNE.words.cooldown); // ô 3, dù đã đổi sang ô khác trong lúc đọc
};

export function evolve(scene, f, now) {
  const body = [f, ...others(f)].find((q) => q.look === whitesnake.look) || f; // đang bị tráo xác thì đổi áo cái xác của Pucci
  f.char = cMoon;
  body.look = cMoon.look;
  f.puc.words = f.puc.read = 0;
  f.attack = null;
  f.acting = false;
  f.busyUntil = f.rootUntil = f.cooldownUntil = now + 250;
  f.standUntil = now + 900;
  f.readyAts = f.readyAts.map(() => 0);
  f.face = Math.sign(f.opponent.x - f.x) || f.face;
  const T = f.torso.position;
  scene.popText(f, 'C-MOON!', '#9df2a2');
  scene.uiFlash(0x9df2a2);
  scene.burst(T.x, T.y, 50, GREEN);
  scene.cameras.main.shake(300, 0.01);
  scene.hitstop(160);
  sfx(scene, 'evolve', f.x);
  sfx(scene, 'moon_call', f.x, { delay: 500 });
  sfx(scene, 'moon_out', f.x, { delay: 1620 }); // cách tiếng gọi như bản gốc
}

function slamRocks(scene, f) {
  const B = TUNE.rocks;
  const atk = f.attack;
  atk.done = true;
  const at = soilUnder(f);
  if (!at) return;
  const { aim: u, dir } = atk;
  scene.cameras.main.shake(200, 0.012);
  const hit = at.x + dir * 34; // chỗ hai nắm đấm
  punchImpact(scene, { x: hit, y: at.y - 3, from: { x: hit, y: at.y - 60 } }, 1.7, GREEN);
  scene.puff(hit, at.y - 4, 12);
  scene.shards(hit, at.y, 0, -1);
  scene.hitstop(60);
  sfx(scene, 'rock_slam', at.x);
  const side = { x: -u.y, y: u.x };
  for (let i = 0; i < B.count; i++) {
    const k = i - (B.count - 1) / 2; // xếp hàng ngang so với hướng bay
    const c = { x: at.x + dir * 62 + u.x * 26 * (i % 2) + side.x * k * 32, y: at.y - 78 + u.y * 20 + side.y * k * 32 };
    c.y = Math.min(c.y, scene.terrain.topUnder(f, c.x, at.y - 40, 1) - 24);
    const n = B.float / FRAME;
    scene.spawnProjectile({ kind: 'rock', owner: f, x: c.x, y: at.y - 18, vx: 0, vy: (c.y - at.y + 18) / n, r: [14, 11, 15, 10][i % 4], damage: B.damage, knock: B.knock, special: true, dir: u.x ? Math.sign(u.x) : dir, harmless: true, seed: i + Math.random(), wait: B.float, ux: u.x, uy: u.y });
  }
}

// ---------- Phản đòn ----------
const WARD_R = 62; // lớp chắn cong cách người bấy nhiêu
// Đang chờ phản đòn bằng Zero Gravity: đòn sắp bị chặn, đừng vẽ tia chớp trúng đòn (GameScene.checkStandHits)
export const warding = (f, now) => puc(f) === 'zero' && now >= f.attack.start && now < f.attack.until && !f.halted;
// GameScene.applyHit hỏi trước khi trừ máu. true: đòn không trúng
export function pucciGuard(scene, by, g, atk, now) {
  const a = g.attack;
  if (a?.puc === 'zero' && a.done && a.foiled === by.seat && now === a.until) return true; // nhiều vật chạm cùng một khung hình (Checkmate năm con dao): vật đầu đã bị phản thì cả chùm cũng hụt
  if (!a?.puc || by === g || g.halted || now < a.start || now >= a.until || g.hp <= 0) return false;
  if (a.puc === 'lure') {
    melt(scene, by, g, now);
    return true;
  }
  if (a.puc === 'zero') {
    if (!by.halted && by.hp > 0 && !jailed(by)) {
      if (riding(by)) dropBike(by);
      by.puc.lift = true; // hết khựng mới bay lên (stepDiscs), để thấy rõ nắm đấm bị chặn
    }
    const T = g.torso.position;
    const fist = by.attack === atk || by.attack?.melee ? by.standFist(now) : null;
    const from = fist?.from || { x: by.x, y: by.torso.position.y - 20 };
    const q = g.puc.out;
    const c = q && !q.home && Math.abs(from.x - q.x) < Math.abs(from.x - T.x) ? { x: q.x, y: q.y + 16 } : { x: T.x, y: T.y - 14 }; // đánh vào Stand đang lái đi xa thì nó tự chặn
    const d = Math.hypot(from.x - c.x, from.y - c.y) || 1;
    g.puc.ward = { ...c, dx: (from.x - c.x) / d, dy: (from.y - c.y) / d, t: 120 };
    if (fist && by.attack.aim) {
      // nắm đấm dừng ngay ở lớp chắn (Fighter.standPunch)
      const l = Math.hypot(by.attack.aim.x, by.attack.aim.y) || 1;
      let s = 12;
      while (s < 200 && Math.hypot(from.x + (by.attack.aim.x / l) * s - c.x, from.y + (by.attack.aim.y / l) * s - c.y) > WARD_R + 6) s += 4;
      by.attack.ward = s;
      by._plan = null;
    }
    g.puc.grav = { x: T.x, y: soilUnder(g)?.y ?? T.y + 105, t: 0, left: TUNE.zero.ms };
    scene.popText(by, 'ZERO GRAVITY!', '#c9a8ff');
    scene.burst(c.x + g.puc.ward.dx * WARD_R, c.y + g.puc.ward.dy * WARD_R, 18, 0xa77bff);
    sfxTurn(scene, 'zero_hit', 2, by.x);
    scene.hitstop(220);
    keep(g, { ...a, puc: 'zero', done: true, foiled: by.seat, until: now, end: now + TUNE.zero.recover });
    return true;
  }
  return false;
}
function melt(scene, by, g, now) {
  const T = g.torso.position;
  const O = by.torso.position;
  const q = g.puc.out;
  if (q && !q.home && g.standFlashUntil === now + 120) {
    // đang lái Stand mà Stand trúng đòn (GameScene.hitStand vừa cho nó chớp): Stand mới là ảo ảnh
    const at = g.standBase(now);
    const ground = scene.terrain.topUnder(null, at.x, at.y + 60, 1);
    g.puc.goo = { pose: { ...g.standPose(now) }, look: g.char.standLook.sn, face: g.standSide(now), y: ground < 850 ? ground : at.y + NECK, x: at.x, t: 0 };
  } else g.puc.goo = { pose: { ...g.pose() }, look: g.look.sn, face: g.face, y: g.floorY ?? T.y + 105, x: T.x, t: 0 };
  g.puc.out = null; // thôi lái: Stand về với Pucci
  g.standAlpha = 0;
  const go = clearRun(scene, { x: O.x, y: O.y - 4 }, { x: -by.face, y: 0 }, TUNE.lure.behind);
  g.attack = null;
  carry(g, O.x + go.dx - T.x, O.y - 4 + go.dy - T.y);
  by.puc.acid = TUNE.lure.acidMs;
  by.puc.acidBy = g.seat;
  g.puc.glow = 900;
  if (!by.halted && by.hp > 0 && !jailed(by)) {
    if (riding(by)) dropBike(by);
    by.releaseGrip();
    by.cancelDraw();
    by.attack = null;
    by.stunUntil = Math.max(by.stunUntil, now + TUNE.lure.stun);
  }
  g.acting = true;
  act(g, now, 'appear', { start: now, until: now, end: now + TUNE.lure.recover });
  const face = Math.sign(O.x - g.torso.position.x) || by.face;
  Object.assign(g.attack, { dir: face, aim: { x: face, y: 0 } });
  g.face = face;
  scene.popText(by, 'ILLUSION!', '#dfe4f7');
  scene.burst(g.puc.goo.x, g.puc.goo.pose.neck.y, 26, 0xdfe4f7);
  sfx(scene, 'melt', g.x);
  sfx(scene, 'illusion_line', g.x, { delay: 250 });
  scene.hitstop(110);
}

// ---------- Đòn thường ----------
const onDisc = (f) => (o) => {
  sfx(f.scene, 'uosha_punch_hit', o.x);
  popOut(f.scene, f, o);
};
const onInvert = (f) => (o) => {
  const { scene } = f;
  sfxTurn(scene, 'usha_punch_hit', 4, o.x);
  if (o.hp <= 0) return;
  o.puc.inv = !o.puc.inv;
  o.puc.invBy = f.seat;
  o.puc.ooze = 0;
  scene.popText(o, o.puc.inv ? 'INVERTED!' : 'TURNED BACK!', o.puc.inv ? '#ff8a9a' : '#b8ffcf');
  if (o.puc.inv) bleed(scene, o.x, o.torso.position.y - 10, f.attack?.dir || f.face, -0.4, 40);
  sfxTurn(scene, o.puc.inv ? 'invert' : 'invert_back', 2, o.x, { delay: 120 });
};
// C-MOON đấm chéo xuống: từ vai sh theo hướng u thì bao xa mới tới mặt đất; 0: không chếch xuống, xa quá TUNE.invert.dig, hoặc gần nên cú đấm thường cũng tới (Fighter.standPunch)
export function digTo(f, atk, sh, u) {
  if (!atk.basic || !isMoon(f) || u.y < 0.5) return 0;
  for (let d = 60; d <= TUNE.invert.dig; d += 6) {
    const top = f.scene.terrain.topUnder(f, sh.x + u.x * d, sh.y, 1);
    if (top < 850 && sh.y + u.y * d >= top - 4) return d > 146 ? d : 0;
  }
  return 0;
}
// Lao thấp xuống như dáng S.dig: cổ cách đất DIG_H, tay duỗi vừa tới chỗ đấm
const DIG_H = 50;
export function digDash(atk, u, dash, ext) {
  dash.x += (u.x * atk.dig - Math.sign(u.x) * 36 - dash.x) * ext;
  dash.y += (u.y * atk.dig + 8 - DIG_H - dash.y) * ext;
}
// C-MOON đấm hụt người mà chạm mặt đất, mặt bục: chỗ đó sắp lật (GameScene.checkStandHits)
let soilNo = 0; // mỗi chỗ đất một khoá tiếng riêng
export function punchSoil(scene, f, fist) {
  const atk = f.attack;
  if (!isMoon(f) || !atk.basic || atk.spent || atk.aim.y < 0.3 || fist.ext < 0.6) return;
  const from = Math.min(fist.from.y, fist.y) - 10;
  const y = scene.terrain.topUnder(f, fist.x, from, 1);
  if (fist.y < y - 14 || y > 850) return;
  atk.spent = true;
  f.puc.soil = [...f.puc.soil.slice(-2), { x: fist.x, y, t: 0, no: (soilNo = (soilNo + 1) % 8) }];
  punchImpact(scene, fist, 1, 0xb09a83);
  scene.puff(fist.x, y - 2, 5);
  sfx(scene, 'soil_punch', fist.x);
  scene.cameras.main.shake(90, 0.005);
}

// ---------- Đồ của Pucci trên map, chạy theo giờ trận ----------
const SPRUNG = 420; // đất lật mà không kẹp ai: trồi lên rồi sụp xuống trong bấy lâu (chỉ để nhìn)
export function stepPucci(scene, now, dt, list = scene.fighters) {
  for (const f of list) {
    const p = f.puc;
    if (p.goo && (p.goo.t += dt) > 1100) p.goo = null;
    if (p.self > 0) {
      if (p.self > 160 && p.self - dt <= 160) sfx(scene, 'self_back', f.x);
      p.self -= dt;
    }
    if (p.selfOut > 0) p.selfOut -= dt;
    if (puc(f) === 'zero' && now < f.attack.end) p.selfOut = Math.max(p.selfOut, 420); // xong thì C-MOON mờ đi ngay sau lưng, không nhảy ra trước
    if (p.glow > 0) p.glow -= dt;
    if (p.ward && (p.ward.t += dt) > WARD) p.ward = null;
    if (p.grav && ((p.grav.t += dt), (p.grav.left -= dt)) <= 0) p.grav = null;
    if (p.out) stepOut(scene, f, dt);
    if (!p.soil.length) continue;
    for (const s of p.soil) {
      const was = s.t;
      s.t += dt;
      if (s.t < TUNE.invert.soil) tape(scene, 'soil' + s.no, 'soil_warp', s.x, { at: s.t / 1000 });
      reachBox(scene, s.x, s.y, TUNE.invert.half);
      if (was >= TUNE.invert.soil || s.t < TUNE.invert.soil) continue;
      sfx(scene, 'soil_flip', s.x);
      scene.puff(s.x, s.y - 4, 8);
      scene.shards(s.x, s.y, 0, -1);
      scene.cameras.main.shake(140, 0.008);
      for (const o of scene.fighters) {
        if (o.lay !== f.lay) continue; // đang đứng trên mặt khác
        const feet = o.floorY ?? o.torso.position.y + 105;
        if (o.isGrounded() && Math.abs(o.x - s.x) < TUNE.invert.half && Math.abs(feet - s.y) < 40 && trapHere(scene, o, s.x)) s.got = true;
      }
    }
    p.soil = p.soil.filter((s) => s.t < TUNE.invert.soil + (s.got ? 0 : SPRUNG));
  }
  for (const r of scene.projectiles) {
    if (r.kind !== 'rock' || !(r.wait > 0) || !list.includes(r.owner)) continue;
    r.wait -= dt;
    if (r.wait > 0) continue;
    Object.assign(r, { harmless: false, vx: r.ux * TUNE.rocks.speed, vy: r.uy * TUNE.rocks.speed });
    if (r.seed < 1) sfxTurn(scene, 'rock_fly', 2, r.x);
  }
}

// ===================== LÁI STAND TỪ XA =====================
const NECK = 126; // đứng trên đất: cổ Stand cách mặt đất bấy nhiêu
// Mới thả ra: đứng trên đúng mặt Pucci đang đứng. lay: mặt đang đứng (như Fighter.lay), fly: đang bay, stick: joystick tính theo mặt nào lúc bay,
// lock: vừa đáp xuống mà chưa thả nút lên, sink: chân còn lún trong mặt vừa đáp bao nhiêu, pass: đang chui qua bục mỏng
const onFoot = (f) => ({ lay: f.lay, stick: f.lay, mirror: !!f.mirror, fly: false, up: false, upMs: 0, lock: 0, pass: 0, thin: false, jump: false, drop: 0, dropPlat: null, air: 0, rest: 0, sink: 0, ride: null, round: null, flung: false });
export const outOf = (f) => f.puc?.out || null;
const dazed = (f, now) => f.isStunned(now) || f.isFrozen(now) || now < f.dazeUntil; // đang choáng: không bật, tắt, lái Stand được (người dùng chốt 2026-12-28)
function toggleOut(f) {
  const p = f.puc;
  const { scene } = f;
  if (dazed(f, scene.now) || f.halted || f.hp <= 0 || standless(f) || jailed(f) || f.heldBy || scene.over) return;
  if (p.out) {
    p.out = p.out.home ? { ...p.out, ...onFoot(f), home: false } : { ...p.out, home: true };
    return;
  }
  const b = f.standBase(scene.now);
  p.out = { x: b.x, y: b.y, vx: 0, vy: 0, px: 0, py: 0, mx: 0, at: 0, rot: 0, leg: 0, step: 0, go: 0, land: false, floor: 1e5, face: f.face, home: false, ...onFoot(f) };
  scene.popText(f, 'REMOTE CONTROL', '#' + f.char.standColor.toString(16).padStart(6, '0'));
  if (isMoon(f)) sfx(scene, 'remote_on', f.x);
  sfx(scene, isMoon(f) ? 'moon_call' : 'ws_call', f.x, { delay: isMoon(f) ? 300 : 600 }); // tiếng Stand hiện ra trước, câu gọi sau, như bản gốc
}
// Nút đổi chiêu của Pucci (Fighter.switchInput): bấm là đổi chiêu lúc thả ra, giữ là lái Stand
export function pucciSwitch(f, input) {
  const p = f.puc;
  if (input.remote) return toggleOut(f); // máy
  if (input.cycleHold === undefined) return void (input.cycle && f.cycleSpecial());
  if (input.cycle) p.sw = 0;
  if (p.sw < 0) return undefined;
  if (dazed(f, f.scene.now) && input.cycleHold) return undefined; // giữ nút lúc choáng: hết choáng mới bắt đầu tính
  p.sw += f.scene.game.loop.delta || FRAME;
  if (p.sw >= TUNE.remote.hold) {
    p.sw = -1;
    toggleOut(f);
  } else if (!input.cycleHold) {
    p.sw = -1;
    f.cycleSpecial();
  }
  return undefined;
}
function stepOut(scene, f, dt) {
  const q = f.puc.out;
  const B = TUNE.remote;
  const T = f.torso.position;
  if (standless(f) || f.hp <= 0) return void (f.puc.out = null);
  const k = dt / FRAME;
  const atk = f.attack && scene.now < Math.max(f.attack.until || 0, f.attack.end || 0);
  if (q.home) {
    const to = { x: T.x + f.face * 44, y: T.y - 36 };
    const u = 1 - (1 - 0.16) ** k;
    q.x += (to.x - q.x) * u;
    q.y += (to.y - q.y) * u;
    q.lay = f.lay;
    q.round = null;
    q.fly = false;
    q.at = 0;
    q.rot *= 0.8 ** k;
    q.land = false;
    q.leg *= 0.8;
    q.floor = 1e5;
    if (Math.hypot(to.x - q.x, to.y - q.y) < 24) f.puc.out = null;
    return;
  }
  if (!isMoon(f)) q.lay = f.lay; // chỉ C-MOON mới tự chọn mặt để đứng
  q.at = rel(q.lay, f.lay);
  inFrame(scene, q.lay, () => {
    if (q.round) roundOut(f, q, dt);
    else if (q.fly) flyOut(f, q, dt, k, B.speed * (atk ? B.slow : 1));
    else walkOut(f, q, dt, k, B.speed * (atk ? B.slow : 1), atk);
  }, true);
  q.at = rel(q.lay, f.lay);
  q.floor = q.land && !q.at ? q.y + NECK : 1e5;
  if (!q.round) {
    let turn = (TILT[q.at] - q.rot) % (Math.PI * 2);
    if (turn > Math.PI) turn -= Math.PI * 2;
    if (turn < -Math.PI) turn += Math.PI * 2;
    q.rot += turn * Math.min(1, 0.2 * k);
  }
  if (isMoon(f) && (q.land || q.round) && Math.abs(q.go) > 0.8) drone(scene, 'moonwalk' + scene.fighters.indexOf(f), 'cmoon_walk', f.x);
  q.leg += ((q.fly ? 0 : 1) - q.leg) * Math.min(1, 0.25 * k);
}
// Ba kiểu đi của Stand đang lái. Cả ba chạy trong khung của mặt nó đang đứng (q.lay): x dọc theo mặt đó, y xuống là về phía chân
// Đi, chạy, nhảy, rơi như người chơi
function walkOut(f, q, dt, k, v, atk) {
  const { scene } = f;
  const t = scene.terrain;
  const B = TUNE.remote;
  const moon = isMoon(f);
  q.rest = Math.max(0, q.rest - dt);
  if (!q.up) q.upMs = q.lock = q.pass = 0;
  else q.upMs = atk ? 0 : q.upMs + dt; // đang ra đòn thì giữ lên là nhắm, không bay
  if (q.up && (q.lock ? q.thin && q.upMs > B.thru : q.upMs > B.hold2fly)) {
    // giữ lên đủ lâu: bay. Đang bám mặt dưới bục mỏng mà vẫn đẩy lên thì chui qua bục
    Object.assign(q, { fly: true, land: false, ride: null, flung: false, stick: q.lock ? 0 : q.lay, pass: q.lock ? 1 : 0, lay: moon ? 0 : f.lay });
    if (q.pass) q.mirror = false;
    return;
  }
  if (moon && !atk && q.mx && !q.rest && q.air < 150 && !q.flung) {
    const foot = q.air && q.ride ? q.ride.y : q.y + NECK;
    const c = cornerAhead({ scene, lay: q.lay, x: q.x, airMs: q.air, ride: q.ride, lastRide: q.ride, groundY: () => foot, torso: { position: { y: q.y } } }, q.mx);
    if (c) {
      q.round = { t: 0, ...c, x0: q.x, y0: foot, rot: q.rot };
      return;
    }
  }
  const from = q.x;
  if (q.jump && q.land && !atk) Object.assign(q, { vy: -R.move.jump, land: false, ride: null, air: 150 });
  q.jump = false;
  q.vx += (q.mx * v - q.vx) * (q.flung ? 0.03 : q.land ? 0.25 : 0.11) * k;
  q.vy = q.land ? 0 : Math.min(18, q.vy * (q.flung ? 1 : (1 - f.torso.frictionAir) ** k) + R.move.gravity * k); // cản không khí như người, để nhảy cao bằng người
  if (q.land && q.ride) {
    q.x += q.ride.dx || 0;
    q.y += q.ride.dy || 0;
  }
  q.x += q.vx * k;
  q.y += q.vy * k;
  const T = f.torso.position;
  if (Math.hypot(q.x - T.x, q.y - T.y) > B.radius && (q.x - from) * (from - T.x) > 0) q.x = from; // hết vòng: không đi xa thêm
  const pad = moon ? 6 : 30;
  q.x = Clamp(q.x, pad, scene.worldW - pad);
  q.drop = Math.max(0, q.drop - dt);
  const y = q.y + NECK - 20 - q.sink;
  const plat = t.platUnder(q.drop ? { dropPlat: q.dropPlat, dropUntil: Infinity } : null, q.x, y, 1);
  const solid = t.solidTop(q.x, y);
  const top = plat && plat.y < solid ? plat.y : solid;
  const gap = top - NECK - q.y;
  q.land = top < 850 && q.vy >= 0 && gap < (q.land ? 60 : 1);
  if (q.land) {
    q.y += gap < 0 ? Math.max(gap, -14 * k) : Math.min(gap, 7 * k);
    q.ride = top === solid ? null : plat;
    Object.assign(q, { vy: 0, air: 0, flung: false });
  } else {
    q.air += dt;
    if (q.air > 150) q.ride = null;
  }
  q.sink = Math.max(0, q.sink - 14 * k);
  const low = Math.min(t.h(q.x), 900) - NECK;
  if (q.y > low && !q.sink) [q.y, q.vy] = [low, Math.min(q.vy, 0)];
  q.y = Math.max(q.y, roofOf(scene) + pad);
  if (moon && q.lay && q.air > 150 && gap > TUNE.gravity.leap) q.lay = 0; // văng ra khỏi mặt đang đứng, dưới chân không còn gì: rơi xuống đất
  q.go += ((q.x - from) / k - q.go) * Math.min(1, 0.5 * k); // đi được thật bao nhiêu: đụng mép vòng thì chân đứng lại
  if (q.land) q.step += (q.go * k) / 250; // một vòng hai bước dài bấy nhiêu px
}
// Bay: joystick đẩy hướng nào bay hướng đó, đẩy vào mặt nào thì đáp lên mặt đó
function flyOut(f, q, dt, k, v) {
  const { scene } = f;
  const t = scene.terrain;
  const B = TUNE.remote;
  const moon = isMoon(f);
  if (!q.up) q.pass = 0;
  const still = Math.hypot(q.px, q.py) < 0.1;
  const grip = Math.min(1, (still && Math.hypot(q.vx, q.vy) <= B.speed + 0.5 ? 0.35 : 0.14) * k); // thả nút là dừng ngay; đang bị đánh văng thì trôi tiếp
  q.vx += (q.px * v - q.vx) * grip;
  q.vy += (q.py * v - q.vy) * grip;
  q.x += q.vx * k;
  q.y += q.vy * k;
  const T = f.torso.position;
  const d = Math.hypot(q.x - T.x, q.y - T.y);
  if (d > B.radius) {
    q.x = T.x + ((q.x - T.x) * B.radius) / d;
    q.y = T.y + ((q.y - T.y) * B.radius) / d;
  }
  const pad = moon ? 6 : 30;
  q.x = Clamp(q.x, pad, scene.worldW - pad);
  q.y = Clamp(q.y, moon || scene.lay ? roofOf(scene) + pad : -880, Math.min(t.h(q.x), 900) - NECK);
  q.land = false;
  q.go *= 0.8;
  const top = t.topUnder(null, q.x, q.y + NECK - 20, 1);
  const face = moon ? faceNear(scene, q) : null;
  const down = top < 850 && q.py > 0.3 && top - NECK - q.y < 10;
  if (!down && !face) return;
  const s = down && !(face?.pull > q.py) ? 0 : face.s;
  Object.assign(q, { fly: false, vx: 0, vy: 0, air: 0, ride: null, upMs: 0, lock: 1, thin: !!s && face.thin, sink: s ? Math.max(0, NECK - face.d) : 0, lay: (q.lay + s) % 4 });
  q.mirror = q.lay === 2;
}
// Bước qua góc: xoay quanh bàn chân sang mặt kế (cùng cách với Pucci: stepRound trong gravity.js)
function roundOut(f, q, dt) {
  const r = q.round;
  r.t += dt;
  const u = Clamp(r.t / TUNE.gravity.stepMs, 0, 1);
  const e = u * u * (3 - 2 * u);
  const a = r.a * e;
  q.x = r.x0 + (r.x - r.x0) * e + NECK * Math.sin(a);
  q.y = r.y0 + (r.y - r.y0) * e - NECK * Math.cos(a);
  q.rot = TILT[rel(q.lay, f.lay)] + a;
  q.go = q.mx * TUNE.remote.speed * 0.6;
  q.step += (q.go * dt) / FRAME / 250;
  if (u < 1) return;
  Object.assign(q, { round: null, lay: r.o, rest: 120, vx: 0, vy: 0, air: 0, land: true, ride: null, thin: false });
}

// Mặt C-MOON đang đứng (q.at): 0 đất hay đang bay, 1 mặt ở bên phải, 2 mặt ở trên đầu (trần, mặt dưới đồ vật), 3 mặt ở bên trái
const TILT = [0, -Math.PI / 2, Math.PI, Math.PI / 2]; // cả người nghiêng bao nhiêu để chân đạp vào mặt đó
const AWAY = [null, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 0 }]; // hướng từ mặt đó ra ngoài
const alongOn = (q, x, y) => (q.at === 1 ? -y : q.at === 2 ? -x : q.at === 3 ? y : x); // đi về phía trước mặt (theo dáng đang nghiêng) được bao nhiêu
// Stand bám tường, trần: quay về phía đang đánh (Fighter.standSide)
export const sideOn = (q, aim, dir) => (q.at && aim ? Math.sign(alongOn(q, aim.x, aim.y)) || q.face : dir);
const rel = (lay, own) => (lay - own + 4) % 4; // mặt lay nhìn từ khung own là mặt nào (q.at)
const rotate = (v, a) => ({ x: v.x * Math.cos(a) - v.y * Math.sin(a), y: v.x * Math.sin(a) + v.y * Math.cos(a) });
// Joystick lúc lái Stand tính theo chân của Stand (đang bay thì theo màn hình): đổi hướng đó sang khung của Pucci
export function stickOn(f, aim) {
  const q = f.puc?.out;
  return q && !q.home && aim ? rotate(aim, TILT[rel(q.fly ? q.stick : q.lay, f.lay)]) : aim;
}
// Đang bay: mặt gần C-MOON mà joystick đang đẩy vào: { s: loại mặt, d: cổ cách mặt bao nhiêu, pull, thin: mặt dưới bục mỏng }
function faceNear(scene, q) {
  const t = scene.terrain;
  let best = null;
  const test = (s, c, a, b, thin) => {
    const d = s === 1 ? c - q.x : s === 3 ? q.x - c : q.y - c;
    if (d < 0 || d > NECK + 8 || (thin && q.pass)) return;
    const on = s === 2 ? q.x : q.y;
    if (on < a || on > b) return;
    const pull = -(AWAY[s].x * q.px + AWAY[s].y * q.py);
    if (pull > 0.3 && (!best || pull > best.pull)) best = { s, d, pull, thin };
  };
  test(1, scene.worldW, -1e6, 1e6);
  test(3, 0, -1e6, 1e6);
  test(2, roofOf(scene), -1e6, 1e6);
  for (const p of t.plats) {
    if (!p.active || p.solid || p.w < 1) continue;
    const low = p.y + (p.thick || 16);
    const [l, r] = [p.x - p.w / 2, p.x + p.w / 2];
    const solid = t.isSolid(p);
    if (solid) {
      test(1, l, p.y, low);
      test(3, r, p.y, low);
    }
    if (t.h(p.x) - low > NECK + 100) test(2, low, l, r, !solid);
  }
  return best;
}
// Pucci trúng đòn: rơi đĩa, Stand đang lái cũng văng (GameScene.applyHit)
export function pucciHurt(scene, f, atk, by) {
  // Ushaa Rush: mỗi cú trúng thêm một phần lỗ, hẹn giờ tính lại từ cú trúng sau cùng
  const rush = by && by !== f && isMoon(by) && by.attack?.flurry && (atk.flurry || atk.knock === by.attack.knock) ? by.attack : null;
  if (rush && f.hp > 0) {
    const old = f.puc.pox;
    f.puc.pox = { by: by.seat, no: rush.no, n: Math.min(rush.hits, old?.no === rush.no ? old.n + 1 : 1), of: rush.hits, wait: TUNE.usha.wait, left: 0, ooze: 0 };
  }
  if (!isPucci(f)) return;
  if (held(f).length) dropDiscs(scene, f);
  const q = f.puc.out;
  if (!q || !atk.knock) return;
  const u = atk.aim || { x: atk.dir ?? 0, y: -0.3 };
  q.vx = u.x * atk.knock * TUNE.remote.fling;
  q.vy = u.y * atk.knock * TUNE.remote.fling - 2;
  if (q.round) q.rest = 300;
  Object.assign(q, { round: null, land: false, ride: null, air: 0, flung: !q.fly });
}

// ===================== PHÍM (Fighter.update) =====================
export function pucciInput(f, input, now) {
  if (!input || !isPucci(f)) return input;
  const p = f.puc;
  if (p.out) Object.assign(p.out, { px: 0, py: 0, mx: 0, up: false });
  if (isMoon(f) && input.special && f.slot === 2 && f.specialReady(now) >= 1 && f.hp > 0 && !f.mods.sleep && !f.mods.out && !f.halted) {
    invertSelf(f, now);
    input = { ...input, special: false };
  }
  if (p.self > 0) return { ...input, basic: false, special: false };
  if (locked(f)) return input; // discs.js đã khoá phím
  if (p.out) {
    const q = p.out;
    const com = input.cycleHold === undefined;
    if (com || !(input.move || input.dragging)) q.stick = q.lay; // đã thả joystick: từ giờ tính theo màn hình
    // người chơi: chỉ đi khi đang đẩy joystick (thả ra thì aim còn giữ một lúc cho cú đấm, không phải để đi tiếp). Máy không có cycleHold
    const u = (com || input.dragging) && input.aim && !input.basic ? input.aim : { x: input.move || 0, y: 0 };
    if (!q.home && !dazed(f, now)) {
      const w = q.fly ? rotate(u, TILT[rel(q.stick, q.lay)]) : { x: input.move || 0, y: 0 };
      Object.assign(q, { px: w.x, py: w.y, mx: Math.sign(input.move || 0), up: !!input.up });
      const busy = now < f.busyUntil || now < f.staggerUntil; // đang ra đòn, đang khựng: không nhảy, không tụt bục, như người chơi
      if (input.jump && !q.lock && !busy) q.jump = q.land;
      if (input.drop && !busy && !q.lay && q.land && q.ride && !f.scene.terrain.isSolid(q.ride)) Object.assign(q, { drop: 320, dropPlat: q.ride, land: false, ride: null });
      if (Math.abs(w.x) > 0.3 && now >= f.busyUntil && !(f.attack && now < f.attack.until)) q.face = Math.sign(w.x);
    }
    input = { ...input, move: 0, jump: false, drop: false, duck: false, aim: stickOn(f, input.aim) };
    // Không đẩy hướng nào: đánh theo hướng Stand đang nhìn. Gán ở mọi khung chứ không chỉ khung bấm nút: ô có bản giữ thì chiêu ra lúc thả nút.
    // Đang ra đòn thì thôi, để loạt đấm, súng giữ hướng đang ngắm
    if (!q.home && !input.aim && !(f.attack && now < f.attack.until)) input.aim = rotate({ x: q.face, y: 0 }, TILT[q.at]);
  }
  if (f.lay && isMoon(f)) input = { ...input, drop: false }; // đang trên tường, trần: ấn xuống không làm rơi (người dùng chốt)
  if (puc(f) === 'words' && now < f.attack.until && f.attack.phase === 'read') {
    if (input.hold === false) stopWords(f, now);
    return { ...mute(input) };
  }
  return input;
}

// Self Inversion: thoát túm, khoá, nhốt, ghim, choáng, loạt đấm
function invertSelf(f, now) {
  const { scene } = f;
  f.startCooldown(now, 2);
  if (f.heldBy) f.heldBy.releaseGrip();
  if (jailed(f)) clearJosuke(f, false);
  if (f.isFrozen(now)) f.unfreeze(now);
  releasePins(f);
  for (const o of others(f)) {
    const a = o.attack;
    if (o.opponent !== f) continue; // đang đánh người khác
    if (a && (a.judge || a.donut || a.oku === 'stomp' || gripping(a))) {
      o.attack = null; // họ đang giữ mình bằng chiêu: hụt tay
      o.busyUntil = o.rootUntil = now + 300;
    } else if (a?.flurry) a.caught = false;
  }
  Object.assign(f, { attack: null, acting: false, stunUntil: 0, staggerUntil: 0, dazeUntil: 0, hushUntil: 0, stuckUntil: 0, downUntil: 0, busyUntil: now, rootUntil: now, cooldownUntil: now, flyFrom: 0, flyGo: false, flyArc: false, stickFrom: 0, slamUntil: 0, iframeUntil: now + TUNE.self.ms, standUntil: now + TUNE.self.ms });
  Object.assign(f.puc, { self: TUNE.self.ms, selfOut: TUNE.self.ms + 220, float: 0, trap: 0 });
  scene.popText(f, 'SELF INVERSION!', '#9df2a2');
  scene.burst(f.x, f.torso.position.y, 28, GREEN);
  sfx(scene, 'self_invert', f.x);
}
export const steerPucci = (f, now) => {
  if (puc(f) === 'gun' && now < f.attack.until) turnAim(f, now, TUNE.pistol.turn);
  else if (puc(f) === 'steal' || puc(f) === 'pierce') turnAim(f, now, 220, now < f.attack.start - 60);
};

// ===================== TƯ THẾ =====================
// t ngả thân, hd đầu, tay [bắp tay, cẳng tay], chân [đùi, cẳng chân]: độ, 0 chỉ xuống, 90 ra trước (như src/idlepose.js). Phác thảo đã duyệt: design/phac-thao-pucci.js
const P = (t, hd, near, far, rear = [-9, -4], fore = [9, 4]) => ({ t, hd, near, far, fore, rear });
const REST = P(0, 2, [6, 17], [6, 17]);
const N = [[-10, -6], [14, 4]];
const LOW = [[-52, -64], [66, -8]];
const CALM = P(-3, 2, [-34, 40], [14, 22], ...N);
const FOLD = P(-2, 4, [14, 104], [-4, 82], ...N);
const HOLD = P(-9, 30, [8, 108], [8, 104], [-8, -8], [16, 0]);
const P4 = P(-6, 8, [-44, 66], [18, 10], [-24, -16], [24, 6]);
const S = { // Stand
  rest: P(0, 2, [-14, 8], [18, 30], ...N),
  wsWind: P(-8, 10, [-96, -70], [70, 96], [-20, -40], [44, 2]),
  wsHit: P(36, -18, [100, 102], [-70, -40], [-54, -64], [58, 0]),
  wsBack: P(14, 2, [50, 20], [-20, 20], [-26, -34], [34, 2]),
  grip: P(12, -4, [118, 128], [84, 88], [-38, -48], [48, 2]),
  rip: P(0, 4, [-64, -112], [86, 80], [-34, -44], [40, 6]),
  chopUp: P(12, -4, [180, 180], [84, 88], [-38, -48], [48, 2]),
  chopHit: P(12, -4, [78, 60], [84, 88], [-38, -48], [48, 2]),
  give: P(4, 2, [-60, -80], [40, 60], ...N),
  pWind: P(-8, 6, [-88, -76], [66, 90], [-24, -40], [42, 4]),
  pHit: P(14, -6, [88, 90], [-60, 10], [-46, -56], [52, 2]),
  pBack: P(-4, 2, [-30, 40], [30, 60], [-22, -28], [30, 2]),
  gReady: P(0, 2, [16, 70], [4, 78], [-22, -28], [30, 2]),
  gAim: P(8, -2, [92, 92], [74, 100], [-28, -36], [36, 2]),
  gKick: P(-6, 0, [104, 126], [88, 134], [-28, -36], [36, 2]),
  cmWind: P(32, -18, [-70, 30], [80, 20], [-30, -62], [64, -22]),
  cmHit: P(28, -14, [86, 90], [-60, 20], [-50, -58], [54, 0]),
  dig: P(78, -48, [60, 60], [-60, 20], [30, -86], [84, -4]), // đấm chéo xuống đất: lao sát đất
  cmBack: P(14, 2, [30, 30], [40, 60], [-24, -34], [34, 0]),
  zero: P(-4, 2, [-82, 188], [84, 172], [-34, -10], [40, -4]),
  zeroHit: P(-8, 2, [-110, 184], [112, 176], [-34, -10], [40, -4]),
  up: P(-12, -10, [170, 190], [150, 178], [-20, -34], [30, 4]),
  slam: P(70, -44, [14, 4], [26, 8], [20, -84], [80, -20]), // quỳ một gối, hai nắm đấm chạm đất
  after: P(24, -10, [60, 80], [70, 90], [-20, -40], [40, 0]),
};
const lerp = (a, b, k) => a + (b - a) * k;
const blend = (a, b, k) => ({ t: lerp(a.t, b.t, k), hd: lerp(a.hd, b.hd, k), ...Object.fromEntries(['near', 'far', 'fore', 'rear'].map((n) => [n, [lerp(a[n][0], b[n][0], k), lerp(a[n][1], b[n][1], k)]])) });
// keys: [[mốc giờ, dáng], ...] → dáng lúc này
function pick(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t < keys[i][0]) return blend(keys[i - 1][1], keys[i][1], out3(seg(t, keys[i - 1][0], keys[i][0])));
  }
  return keys[keys.length - 1][1];
}
// Hướng đòn ra độ, nhìn từ phía dir: 90 là ngang, 180 là thẳng lên
const degOf = (u, dir) => 90 + (Math.atan2(-u.y, u.x * dir) * 180) / Math.PI;
const aimed = (pose, near, far) => ({ ...pose, near: near === null ? pose.near : [near, near], far: far === undefined ? pose.far : [far, far] });

// Dáng Pucci lúc này: { ...dáng, legs: có dựng chân không }, null là để như thường
function userPose(f, now) {
  const a = f.attack;
  const p = f.puc;
  const on = a && now < Math.max(a.until || 0, a.end || 0);
  if (!on) return p.out && !p.out.home ? { ...FOLD, legs: true } : null;
  const [s0, s1, s2, s3] = [a.start - (a.windup || 0), a.start, a.until, Math.max(a.end || 0, a.until)];
  if (p.out && a.melee && a.puc !== 'zero') return { ...FOLD, legs: true };
  if (a.flurry) {
    const point = aimed(P(isMoon(f) ? 2 : 8, 0, [-30, 36], [80, 88], [-26, -30], [28, 2]), null, degOf(a.aim, a.dir));
    return { ...pick([[s0, REST], [s0 + 140, point], [s2, point], [s2 + 200, REST]], now), legs: !f.runDir, end: s2 + 200 };
  }
  if (a.basic && a.melee) return pick([[s0, REST], [s0 + 120, CALM], [s1 + 330, CALM], [s1 + 480, REST]], now);
  switch (a.puc) {
    case 'steal': {
      const take = P(-4, 6, [-14, 8], [52, 136], ...N);
      if (a.phase === 'chop') return { ...pick([[s1, P(-3, 2, [-20, 20], [70, 104], ...N)], [s3 - 160, CALM], [s3, REST]], now), legs: true };
      if (a.phase === 'rip') return { ...pick([[s1, P(2, 2, [-20, 20], [70, 104], ...N)], [s1 + 160, take], [s3 - 90, take], [s3, REST]], now), legs: true };
      return { ...pick([[s0, REST], [s0 + 120, CALM], [s1 + 200, P(2, 2, [-20, 20], [70, 104], ...N)]], a.phase === 'hold' ? s1 + 200 : now), legs: true };
    }
    case 'throw': {
      const d = degOf(a.aim, a.dir);
      return { ...pick([[s0, REST], [s1 - 40, P(-10, 6, [-60, -100], [40, 70], [-14, -20], [24, 4])], [s1 + 60, aimed(P(14, -4, [86, 92], [-30, 20], [-32, -40], [38, 2]), d)], [s3 - 110, P(2, 2, [40, 50], [4, 24], ...N)], [s3, REST]], now), legs: true };
    }
    case 'lure': return { ...pick([[s0, REST], [s1, P(-8, 6, [-52, -30], [58, 74], ...N)], [s2, P(-8, 6, [-52, -30], [58, 74], ...N)], [s3, REST]], now), legs: true };
    case 'appear': return { ...CALM, legs: true };
    case 'words':
      if (a.phase === 'merge') return { ...pick([[s1, HOLD], [s1 + 260, P(-6, 18, [58, 92], [-24, -40], [-20, -26], [32, 4])]], now), legs: true };
      return { ...pick([[s0, P(2, 22, [10, 40], [34, 60], ...N)], [s1, HOLD]], now), legs: true };
    case 'pierce': {
      const push = P(14, 0, [-20, 30], [40, 80], [-32, -40], [40, 2]);
      if (a.phase === 'hold' || a.phase === 'pull') return { ...push, legs: true };
      if (a.phase === 'out') return { ...pick([[s1, push], [s1 + 200, CALM], [s3 - 80, CALM], [s3, REST]], now), legs: true };
      return { ...pick([[s0, REST], [s0 + 200, P(8, 0, [-20, 30], [30, 70], [-24, -28], [30, 2])], [s1, P(8, 0, [-20, 30], [30, 70], [-24, -28], [30, 2])], [s1 + 60, push], [s2, push], [s3, REST]], now), legs: true };
    }
    case 'gun': return { ...pick([[s0, REST], [s0 + 160, { ...CALM, t: -5 }], [s3 - 120, { ...CALM, t: -5 }], [s3, REST]], now), legs: true };
    case 'zero': return { ...pick([[s0, REST], [s0 + 130, P4], [s3 - 120, P4], [s3, REST]], now), legs: true };
    case 'rocks': return { ...pick([[s0, REST], [s1 - 60, P(-4, 2, [-30, 40], [110, 140], [-16, -30], [30, 4])], [s1 + 50, P(12, 0, [-30, 20], [40, 50], [-20, -50], [54, 0])], [s1 + 240, aimed(P(12, 0, [-30, 20], [84, 92], [-28, -36], [36, 2]), null, degOf(a.aim, a.dir))], [s3 - 100, CALM], [s3, REST]], now), legs: true };
    default: return null;
  }
}
const poseNow = (f, now) => victimPose(f, now) || (isPucci(f) && f.hp > 0 && !f.mods.wolf && !f.mods.sleep && !f.mods.hand ? selfPose(f) || userPose(f, now) : null);
function selfPose(f) {
  const { self } = f.puc;
  if (self <= 0) return null;
  const t = TUNE.self.ms - self;
  return t < 130 ? P(-18, -20, [60, 80], [70, 90], ...N) : self < 160 ? P(12, 0, [-40, 20], [40, 90], ...N) : null;
}

// Thế thân: cùng kiểu với stance trong Fighter.update (như idleStance)
const [THIGH, SHIN] = [38, 36];
const drop = ([a, b]) => THIGH * Math.cos(a * RAD) + SHIN * Math.cos(b * RAD);
export function pucciStance(f, now, moving, grounded) {
  const d = poseNow(f, now);
  if (!d || (moving && !d.legs) || (!grounded && !d.air)) return null;
  const legs = (f.legSide === 1 ? [...d.fore, ...d.rear] : [...d.rear, ...d.fore]).map((a) => -a * RAD);
  return { lean: d.t * RAD, low: d.air ? 0 : THIGH + SHIN - Math.max(drop(d.fore), drop(d.rear)), legs, k: d.air ? 0.12 : 0.3, idle: true, head: (d.t + d.hd) * RAD };
}
const go = (o, a, len, f) => ({ x: o.x + f * Math.sin(a * RAD) * len, y: o.y + Math.cos(a * RAD) * len });
export function pucciArm(f, s, now, upper, lower) {
  const d = poseNow(f, now);
  if (!d || f.lost.includes('a' + s)) return false;
  const [a, b] = d[s === (f.face > 0 ? 'R' : 'L') ? 'near' : 'far'];
  const sh = f.shoulder();
  const el = go(sh, a, upper, f.face);
  f.place(f['uArm' + s], sh, el);
  f.place(f['lArm' + s], el, go(el, b, lower, f.face));
  return true;
}

// ---------- Chỗ Stand đứng, nắm đấm ----------
const reaching = (f, now) => ['steal', 'pierce'].includes(puc(f)) && now < f.attack.end;
// Self Inversion: C-MOON đứng sau lưng tạo dáng, cả lúc đang mờ đi
const posing = (f) => f.puc.selfOut > 0 && !f.puc.out && !(f.attack && f.scene.now < Math.max(f.attack.until || 0, f.attack.end || 0));
// Rock Launch: C-MOON vọt lên rồi giáng xuống tận mặt đất (cổ cách đất SLAM_H, khớp với dáng S.slam)
const SLAM_H = 62;
function slamBase(f, b, now) {
  const a = f.attack;
  const y = f.scene.terrain.topUnder(f, b.x, b.y + 60, 1);
  if (y > b.y + 220 || y > 850) return b;
  const up = out3(seg(now, a.start - a.windup, a.start - 100));
  const down = seg(now, a.start - 90, a.start) ** 2 * (1 - out3(seg(now, a.start + 240, a.end)));
  const top = b.y - 34 * up * (1 - seg(now, a.start + 240, a.end));
  return { x: b.x + a.dir * 12 * down, y: top + (y - SLAM_H - top) * down };
}
export const pucciOut = (f, now) => !!f.puc?.out || (!!puc(f) && !BARE_KINDS.includes(puc(f)) && now < f.attack.end);
export function pucciBase(f, b, now) {
  if (!isPucci(f)) return null;
  if (posing(f) || (puc(f) === 'zero' && now < f.attack.end && !f.puc.out)) return { x: f.torso.position.x - f.face * BACK, y: f.torso.position.y - 30 - RISE + Math.sin(now / 140) * 2 };
  if (!puc(f) || !pucciOut(f, now)) return null;
  const a = f.attack;
  if (a.puc === 'rocks') return slamBase(f, b, now);
  if (!reaching(f, now)) return b;
  if (a.phase === 'hold') return mix({ x: a.hx - a.dir * 16, y: a.hy }, { x: a.hx, y: a.hy }, out3(seg(now, a.start, a.start + 80)));
  if (a.phase === 'pull') return { x: a.hx - a.dir * PULL * seg(now, a.start, a.start + TUNE.pierce.pull), y: a.hy };
  if (a.phase === 'chop') return mix({ x: a.hx, y: a.hy }, b, out3(seg(now, a.start + TUNE.steal.chop + 160, a.end)));
  if (a.phase !== 'reach') return mix({ x: a.hx, y: a.hy }, b, out3(seg(now, a.start + 60, a.end)));
  const far = (a.puc === 'steal' ? TUNE.steal : TUNE.pierce).reach - 44 - ARM;
  const k = now < a.start ? -0.14 * out3(seg(now, a.start - a.windup, a.start - 60)) : out3(seg(now, a.start, a.start + 70)) * (1 - seg(now, a.until + 40, a.end));
  return { x: b.x + a.aim.x * far * k, y: b.y + a.aim.y * far * k * 0.8 };
}
export function pucciFist(f, now) {
  const a = f.attack;
  if (!reaching(f, now) || a.phase !== 'reach' || now < a.start || now >= a.until) return null;
  const b = f.standBase(now);
  const ext = out3(seg(now, a.start, a.start + 70));
  const sh = { x: b.x + a.dir * 4, y: b.y + 8 };
  const len = ARM * (0.4 + 0.6 * ext);
  return { x: sh.x + a.aim.x * len, y: sh.y + a.aim.y * len, from: { x: sh.x - a.aim.x * 26, y: sh.y - a.aim.y * 26 }, shoulder: sh, ext };
}
// Đang xuyên qua người: vẽ Stand ở sau, để thân đối thủ che khúc giữa cánh tay. Đang tạo dáng sau lưng Pucci (Self Inversion) cũng vậy
export const piercing = (f, now) => posing(f) || (puc(f) === 'zero' && now < f.attack.end && !f.puc.out) || puc(f) === 'pierce' && (f.attack.phase === 'hold' || f.attack.phase === 'pull' || (f.attack.phase === 'out' && now < f.attack.start + 60));

function standKeys(f, now) {
  const a = f.attack;
  const moon = isMoon(f);
  if (!a || now >= Math.max(a.end || 0, a.until || 0, a.start + 480)) return null;
  const [s0, s1, s2, s3] = [a.start - (a.windup || 0), a.start, a.until, Math.max(a.end || 0, a.until)];
  if (a.basic && a.melee) {
    const [w, h, b] = moon ? [S.cmWind, a.dig ? S.dig : S.cmHit, S.cmBack] : [S.wsWind, S.wsHit, S.wsBack];
    return pick([[s0, S.rest], [s1 - 40, w], [s1 + 50, h], [s1 + 240, h], [s1 + 400, b], [s1 + 480, S.rest]], now);
  }
  switch (a.puc) {
    case 'steal':
      if (a.phase === 'hold') return S.grip;
      if (a.phase === 'chop') return pick([[s1, S.grip], [s1 + TUNE.steal.chop * 0.5, S.chopUp], [s1 + TUNE.steal.chop - 70, S.chopUp], [s1 + TUNE.steal.chop, S.chopHit], [s1 + TUNE.steal.chop + 160, S.chopHit], [s3, S.rest]], now);
      if (a.phase === 'rip') return pick([[s1, S.grip], [s1 + 90, S.rip], [s1 + 200, S.rip], [s3, S.give]], now);
      return pick([[s0, S.rest], [s1 - 40, S.wsBack], [s1 + 60, S.grip], [s2, S.grip], [s3, S.rest]], now);
    case 'pierce':
      if (a.phase === 'hold' || a.phase === 'pull') return S.pHit;
      if (a.phase === 'out') return pick([[s1, S.pHit], [s1 + 160, S.pBack], [s3, S.rest]], now);
      return pick([[s0, S.rest], [s0 + 260, S.pWind], [s1, S.pWind], [s1 + 55, S.pHit], [s2 + 40, S.pHit], [s2 + 200, S.pBack], [s3, S.rest]], now);
    case 'gun': {
      const d = degOf(a.aim, a.dir) - 90;
      const turn = (q) => ({ ...q, near: q.near.map((v) => v + d), far: q.far.map((v) => v + d) });
      if (now >= s1 && a.shotAt) return pick([[a.shotAt, turn(S.gAim)], [a.shotAt + 40, turn(S.gKick)], [a.shotAt + 150, turn(S.gAim)], [s3 - 160, turn(S.gAim)], [s3, S.rest]], now);
      return pick([[s0, S.rest], [s0 + 160, S.gReady], [s1 - 30, turn(S.gAim)]], now);
    }
    case 'zero': return a.done ? pick([[s2, S.zero], [s2 + 60, S.zeroHit]], now) : pick([[s0, S.rest], [s0 + 130, S.zero], [s3 - 100, S.zero], [s3, S.rest]], now);
    case 'rocks': return pick([[s0, S.rest], [s1 - 90, S.up], [s1, S.slam], [s1 + 240, S.slam], [s1 + 360, S.after], [s3, S.rest]], now);
    default: return null;
  }
}
const NODES = ['head', 'neck', 'hip', 'kneeL', 'footL', 'kneeR', 'footR', 'elbowL', 'handL', 'elbowR', 'handR'];
// Fighter.standPose: thay cả dáng Stand, cổ vẫn ở (x, y)
export function posePucci(f, pose, x, y, side, now, elbowAt) {
  if (!isPucci(f)) return false;
  const q = f.puc.out;
  let d = f.attack?.flurry && now < f.attack.until + 140 ? null : standKeys(f, now);
  if (!d) {
    if (f.attack?.flurry && now < f.attack.until + 140) return false;
    if (!q && !posing(f) && !(now < f.standUntil) && !(f.standAlpha > 0.03)) return false; // đang mờ đi thì đứng yên, không giật sang dáng khác
    const v = q ? Clamp((q.vx * side) / TUNE.remote.speed, -1, 1) : 0;
    d = { ...S.rest, t: 4 + 22 * v, near: [-14 - 30 * v, 8 - 10 * v], far: [18 - 40 * v, 30], fore: [14 - 10 * v, 4 - 40 * Math.max(0, v)], rear: [-10 - 20 * v, -6 - 40 * Math.max(0, v)] };
    if (q && q.leg > 0.02) d = blend(d, walkPose(q, side), q.leg);
    if (posing(f)) d = S.zero;
  }
  const b = buildPose(d, x, y, side);
  const [dx, dy] = [x - b.neck.x, y - b.neck.y];
  // đang đứng, đi trên đất: nhấc hay hạ cả người cho bàn chân trụ chạm đúng mặt đất
  const hitting = !!standKeys(f, now);
  if (q && q.leg > 0.02 && !(hitting && (q.at || !q.land || f.attack.dig))) {
    const low = Math.max(b.footL.y, b.footR.y) - b.neck.y;
    const fix = (hitting ? Clamp(q.floor - y - 5 - low, -26, 26) : NECK - 5 - low) * q.leg;
    y += fix;
    for (const n of NODES) b[n].y += fix;
  }
  if (q) pose.floorY = q.floor;
  for (const n of NODES) pose[n] = { x: b[n].x + dx, y: b[n].y + dy };
  const near = side > 0 ? 'R' : 'L';
  const fist = f.standFist(now);
  const tilted = q && Math.abs(q.rot) > 0.02;
  if (tilted) onWall(pose, q, x, y);
  if (fist) {
    // nắm đấm nằm đúng chỗ đang xét trúng
    const [c, s] = tilted ? [Math.cos(q.rot), Math.sin(q.rot)] : [1, 0];
    const sh = { x: x + side * 4 * c - 8 * s, y: y + side * 4 * s + 8 * c };
    const l = Math.hypot(fist.x - sh.x, fist.y - sh.y) || 1;
    const k = Math.min(1, ARM / l);
    const hand = { x: sh.x + (fist.x - sh.x) * k, y: sh.y + (fist.y - sh.y) * k };
    pose['hand' + near] = hand;
    pose['elbow' + near] = elbowAt(sh, hand, ARM / 2 + 1, ARM / 2 + 1, side);
  }
  if (puc(f) === 'pierce' && gripping(f.attack)) {
    // cánh tay xuyên thẳng qua người (Fighter.standPose không thu ngắn lại)
    const a = f.attack;
    const len = a.phase === 'pull' ? LONG - 14 * seg(now, a.start, a.start + TUNE.pierce.pull) : ARM + (LONG - ARM) * out3(seg(now, a.start, a.start + 80));
    pose['elbow' + near] = { x: x + side * (4 + len * 0.5), y: y + 9 };
    pose['hand' + near] = { x: x + side * (4 + len), y: y + 9 };
  }
  if (puc(f) === 'steal' && f.attack.phase === 'chop' && now < f.attack.start + TUNE.steal.chop + 160) {
    // chỉ cánh tay chặt động đậy, thân đứng yên. Tay vươn dài hơn thường để giơ thẳng lên vẫn cao quá đầu
    const k = Math.min(1, seg(now, f.attack.start, f.attack.start + 120));
    const l = (ARM + 20 * k) / 2;
    const s = { x: x - side * 11, y: y + 7 };
    const go = (o, deg) => ({ x: o.x + side * Math.sin(deg * RAD) * l, y: o.y + Math.cos(deg * RAD) * l });
    pose['elbow' + near] = go(s, d.near[0]);
    pose['hand' + near] = go(pose['elbow' + near], d.near[1]);
    pose.longArm = true;
  }
  return true;
}
// Stand bị lái đi bộ: hai chân bước luân phiên, tay đánh ngược chân. Đứng lại thì về dáng đứng
function walkPose(q, side) {
  const u = q.go * side;
  const v = Clamp(Math.abs(u) / TUNE.remote.speed, 0, 1);
  const a = q.step * Math.PI * 2 * side;
  const leg = (r) => {
    const thigh = 5 * v + 38 * v * Math.sin(r);
    return [thigh, thigh - 8 * v - 58 * v * Math.max(0, Math.cos(r))]; // chân đưa ra trước thì co gối
  };
  const [near, far] = [leg(a), leg(a + Math.PI)];
  const still = 1 - v;
  const arm = (r) => [-34 * v * Math.sin(r) + 6 * still, -34 * v * Math.sin(r) + 34 * v + 16 * still];
  return { t: 2 + 12 * v * Math.sign(u || 1), hd: -4 * v, near: arm(a), far: arm(a + Math.PI), fore: [near[0] + 12 * still, near[1] + 4 * still], rear: [far[0] - 10 * still, far[1] - 8 * still] };
}
// C-MOON đứng trên tường, trần: cả người nghiêng theo mặt đang đứng
function onWall(pose, q, x, y) {
  const [c, s] = [Math.cos(q.rot), Math.sin(q.rot)];
  for (const n of NODES) {
    const [u, v] = [pose[n].x - x, pose[n].y - y];
    pose[n] = { x: x + u * c - v * s, y: y + u * s + v * c };
  }
  pose.floorY = 1e5;
}

// ===================== HÌNH =====================
export function drawPucciBack(g, f, now) {
  const p = f.puc;
  for (const s of p.soil) {
    // chưa lật thì không vẽ gì: đối thủ phải tự nhớ chỗ
    const left = TUNE.invert.soil - s.t;
    if (left > 0 || s.got) continue;
    const k = Math.sin(Math.min(1, -left / SPRUNG) * Math.PI);
    soilHole(g, s.x, s.y, k);
    slabs(g, s.x, s.y, k);
  }
  if (p.trap > 0) soilHole(g, p.trapX, f.floorY ?? f.torso.position.y + 105, Math.min(1, (TUNE.invert.jail - p.trap) / 110, p.trap / 160)); // f đang bị đất kẹp chân
  if (p.grav) drawRubble(g, p.grav);
  if (p.goo) drawGoo(g, p.goo);
  if (p.out && !p.out.home) {
    // vòng tròn giới hạn: chỉ hiện khúc gần Stand
    const T = f.torso.position;
    const a = Math.atan2(p.out.y - T.y, p.out.x - T.x);
    const k = Math.hypot(p.out.x - T.x, p.out.y - T.y) / TUNE.remote.radius;
    if (k > 0.55) {
      begin(g, T.x, 1, Clamp((k - 0.55) * 2.2, 0, 0.8));
      arc(T.x, T.y, TUNE.remote.radius + 34, a - 0.16, a + 0.16, 5, isMoon(f) ? '#9df2a2' : '#d9b8ff');
    }
  }
}
// Zero Gravity phản được: gạch đá quanh Pucci rời mặt đất bay lên, như trong anime
const RUBBLE = Array.from({ length: 16 }, (_, i) => {
  const r = (n) => Math.abs(Math.sin((i + 1) * n * 12.9898) * 43758.5453) % 1;
  return { x: (i / 15 - 0.5) * 460 + r(1) * 30, at: r(2), v: 0.06 + r(3) * 0.07, r: 4 + r(4) * 8, a: r(5) * 6, spin: (r(6) - 0.5) / 700, high: 190 + r(7) * 190 };
});
function drawRubble(g, q) {
  const fade = Clamp(q.left / 500, 0, 1);
  for (const c of RUBBLE) {
    const run = q.t * c.v - c.at * 70; // từng viên rời đất lệch nhau
    if (run < 0) continue;
    const up = run % c.high;
    const y = q.y - up;
    const show = fade * Math.min(1, up / 14, (c.high - up) / 50);
    if (show <= 0) continue;
    const a = c.a + q.t * c.spin;
    const at = (R, list) => list.map(([d, m]) => [q.x + c.x + Math.cos(a + d) * R * m, y + Math.sin(a + d) * R * m]);
    begin(g, q.x, 1, show);
    poly(at(c.r, [[0, 1], [1.1, 0.8], [2, 1], [3.2, 0.85], [4.3, 1], [5.3, 0.75]]), '#6f6a72');
    poly(at(c.r, [[2, 1], [3.2, 0.85], [4.3, 1], [5, 0.1]]), '#a8a2a6');
  }
}
// Nắm đấm bị chặn trước mặt Pucci: một lớp cong tím than trong suốt, viền loé hồng và xanh, rồi các vòng gợn lan ra
const WARD = 620;
function drawWard(g, q) {
  const k = q.t / WARD;
  if (k >= 1) return;
  const show = Clamp((1 - k) * 1.8, 0, 1);
  const a = Math.atan2(q.dy, q.dx);
  const R = WARD_R - 17 + 20 * out3(Math.min(1, k * 2.4));
  const lens = (r, half, thick) => {
    const out = [];
    for (let i = 0; i <= 14; i++) out.push([q.x + Math.cos(a - half + (2 * half * i) / 14) * r, q.y + Math.sin(a - half + (2 * half * i) / 14) * r]);
    for (let i = 14; i >= 0; i--) {
      const s = i / 14;
      const r2 = r - thick * Math.sin(Math.PI * s);
      out.push([q.x + Math.cos(a - half + 2 * half * s) * r2, q.y + Math.sin(a - half + 2 * half * s) * r2]);
    }
    return out;
  };
  begin(g, q.x, 1, 0.5 * show);
  poly(lens(R, 1.25, 30), '#3b1f9c');
  begin(g, q.x, 1, 0.5 * show);
  poly(lens(R - 3, 1.05, 16), '#7a4be0');
  begin(g, q.x, 1, 0.9 * show);
  arc(q.x, q.y, R + 2, a - 1.25, a + 1.25, 4, '#ff7ad8');
  arc(q.x, q.y, R - 1, a - 1.2, a + 1.2, 3, '#cdb8ff');
  arc(q.x, q.y, R - 4, a - 1.1, a + 1.1, 2.5, '#6fe3ff');
  const c = { x: q.x + Math.cos(a) * R, y: q.y + Math.sin(a) * R };
  for (let i = 0; i < 3; i++) {
    const w = k * 1.5 - i * 0.16;
    if (w <= 0 || w >= 1) continue;
    begin(g, c.x, 1, 0.55 * (1 - w) * show);
    arc(c.x, c.y, 14 + 80 * w, a - 1.1, a + 1.1, 4, i % 2 ? '#8f6bff' : '#c98bff');
    arc(c.x, c.y, 14 + 80 * w, a + Math.PI - 1.1, a + Math.PI + 1.1, 4, i % 2 ? '#8f6bff' : '#c98bff');
  }
}
// Ảo ảnh bị đánh trúng: cả hình chảy xuống thành vũng
function drawGoo(g, o) {
  const k = Math.min(1, o.t / 700);
  const fade = Clamp((1100 - o.t) / 300, 0, 1);
  const pose = { ...o.pose };
  for (const n of NODES) pose[n] = { x: o.x + (pose[n].x - o.x) * (1 + 0.35 * k), y: o.y - (o.y - pose[n].y) * (1 - 0.8 * k * k) };
  pose.floorY = 1e5;
  const look = STICK[o.look];
  if (look && k < 0.95) {
    begin(g, pose.hip.x, o.face, 0.75 * (1 - k * k));
    look.draw(rigOf(pose, look));
  }
  begin(g, o.x, 1, fade);
  const w = 20 + 30 * k;
  poly([[o.x - w, o.y], [o.x - w * 0.7, o.y - 9 * k], [o.x - w * 0.2, o.y - 6 * k], [o.x + w * 0.2, o.y - 13 * k], [o.x + w * 0.6, o.y - 5 * k], [o.x + w * 1.05, o.y]], '#dfe4f7');
  for (const [n, dx] of [['head', -8], ['neck', 6], ['handL', 0], ['handR', 0], ['hip', -5], ['kneeR', 4]]) {
    const q = pose[n];
    const y1 = Math.min(o.y, q.y + 18 + 50 * k);
    band([{ x: q.x + dx, y: q.y }, { x: q.x + dx + 2, y: y1 }], (t) => 5 + 3 * t, '#a9b2dc', 0);
    band([{ x: q.x + dx - 1, y: q.y }, { x: q.x + dx + 1, y: y1 - 5 }], (t) => 3 + 2 * t, '#eef1ff', 0);
  }
}

// Self Inversion: thân trên lõm hết, chỉ còn thân dưới. true: đã vẽ thay cho hình thường (Fighter.draw)
export function drawInverted(g, f, p, look) {
  const { self } = f.puc;
  const t = TUNE.self.ms - self;
  if (self <= 160 || t < 130 || !STICK[look.sn]) return false;
  const rig = STICK[look.sn];
  begin(g, p.hip.x, f.face);
  drawFold(rigOf(p, rig));
  const { x, y } = { x: p.hip.x, y: p.hip.y - 7 };
  begin(g, x, 1);
  poly([[x - 13, y + 2], [x - 16, y - 8], [x - 8, y - 14], [x - 1, y - 9], [x + 6, y - 16], [x + 14, y - 8], [x + 13, y + 2]], '#2b3033');
  poly([[x - 7, y + 1], [x - 5, y - 7], [x + 4, y - 9], [x + 8, y + 1]], '#7e482d');
  return true;
}

// Đĩa Pucci đang cầm. i = 0: tay gần, vẽ trước người; i = 1: tay xa, vẽ SAU người (Fighter.draw gọi trước khi vẽ người)
export function drawHeld(g, f, p, now, i) {
  if (!isPucci(f)) return;
  const a = f.attack;
  const k = held(f)[i]?.k;
  if (!k || f.puc.self > 0 || (a?.puc === 'words' && now < a.end)) return;
  if (a?.puc === 'steal' && a.phase === 'rip' && now < a.start + 190 && k === a.kind) return; // còn trong tay Whitesnake
  const s = (f.face > 0) === !i ? 'R' : 'L';
  gripDisc(g, k, p['elbow' + s], p['hand' + s], i ? '#7e482d' : '#a9643f');
}
const WHITE_HAND = '#dcdff2';
export function drawPucciFront(g, f, now) {
  if (!isPucci(f)) return;
  const a = f.attack;
  const p = f.pose();
  if (f.puc.ward) drawWard(g, f.puc.ward);
  if (a?.puc === 'words' && now < a.end) drawBaby(g, f, p, a, now);
  drawHeld(g, f, p, now, 0);
  const idle = !isMoon(f) && f.idleStand(now);
  if (idle && f.poseK > 0.5) { // Whitesnake tạo dáng: tay cầm một chiếc đĩa
    const s = f.face > 0 ? 'R' : 'L';
    gripDisc(g, 'stand', idle['elbow' + s], idle['hand' + s], WHITE_HAND);
  }
}
function drawBaby(g, f, p, a, now) {
  const d = f.face;
  const s = d > 0 ? 'R' : 'L';
  const [e, h] = [p['elbow' + s], p['hand' + s]];
  const merge = a.phase === 'merge' ? seg(now, a.start, a.start + TUNE.words.merge) : 0;
  const up = a.phase === 'read' ? out3(seg(now, a.start - TUNE.words.windup * 0.6, a.start)) : 1;
  if (!up) return;
  const at = mix({ x: e.x + d * 28, y: e.y - 19 }, { x: h.x + d * 4, y: h.y + 6 }, out3(Math.min(1, merge * 3)));
  const r = (26 - 12 * merge) * RAD;
  const [co, si, k] = [Math.cos(r), Math.sin(r), 1.12 * up * (1 - 0.6 * merge)];
  begin(g, at.x, 1, up * Clamp((1 - merge) * 1.6, 0, 1), null, 0, 0.8);
  ITEMS.pucci.greenBaby((u, v) => {
    const [q, w] = [-u * k, v * k];
    return { x: at.x + d * (q * co + w * si), y: at.y - (w * co - q * si) };
  });
  if (!merge) {
    begin(g, p.hip.x, d); // cẳng tay gần đè lên thân em bé
    nearArm(rigOf(p, STICK[f.look.sn] || STICK.pucci));
    return;
  }
  begin(g, h.x, 1, 1);
  for (const [q, w, c] of [[0, 6, '#557f41'], [1.6, 4, '#a9d07f'], [3.2, 5, '#7fb05c']]) {
    band([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => ({ x: e.x + (h.x - e.x) * t, y: e.y + (h.y - e.y) * t + Math.sin(t * 9 + q + now / 90) * 7 * merge })), () => w, c, 0);
  }
  for (const R of [34, 46]) arc(h.x, h.y - 4, R * (0.6 + 0.6 * merge), now / 200, now / 200 + 2, 3, '#7fb05c');
}
// Aura của Pucci (Fighter.drawAura). Melting Illusion: lúc chờ và lúc vừa phản đòn cũng có aura dù Stand không ra
export const pucciGlow = (f, now) => isPucci(f) && (f.puc.glow > 0 || (['lure', 'appear'].includes(puc(f)) && now < f.attack.until));
// Self Inversion: thân trên lõm mất rồi nên chỉ nửa dưới cháy
export function pucciAura(f, p, whole) {
  if (!isPucci(f) || !(f.puc.self > 0)) return whole;
  return { segs: whole.segs.filter(({ a }) => a !== p.neck && a !== p.elbowL && a !== p.elbowR), discs: [{ x: p.hip.x, y: p.hip.y - 4, r: 11 }] };
}
// Đồ Stand cầm: súng, chiếc đĩa vừa giật ra (Fighter.drawStand, sau hình Stand)
export function drawPucciHand(g, f, now, pose) {
  const a = f.attack;
  if (!a?.puc) return;
  const s = a.dir > 0 ? 'R' : 'L';
  const h = pose['hand' + s];
  if (a.puc === 'pierce' && (gripping(a) || a.phase === 'out')) {
    // bàn tay dính máu
    const e = pose['elbow' + s];
    const at = (k) => mix(e, h, k);
    begin(g, h.x, 1);
    band([at(0.62), at(0.8), at(1.06)], (t) => 5 + 2.4 * t, '#8f0d18', 0);
    band([at(0.8), at(1.04)], (t) => 3 + 2 * t, '#c4121f', 0);
  }
  if (a.puc === 'gun' && now > a.start - TUNE.pistol.windup + 90 && now < a.end - 60) {
    const e = pose['elbow' + s];
    const u = now < a.start - 60 ? unit(h.x - e.x, h.y - e.y) : a.aim;
    const kick = a.shotAt && now < a.shotAt + 120 ? 0.35 : 0;
    const t = Math.atan2(-u.y, u.x * a.dir) + kick;
    const m = px({ x: 0, y: 0 }, t);
    const pt = ([x, y]) => { const q = m(x, y); return [h.x + a.dir * q.x, h.y + q.y]; };
    begin(g, h.x, 1);
    poly([[-3, 5], [23, 5], [23, -1], [6, -1], [4, -10], [-3, -10]].map(pt), '#23222b');
    poly([[0, 4], [22, 4], [22, 2.4], [0, 2.4]].map(pt), '#6d6c7c');
    if (a.shotAt && now < a.shotAt + 50) poly([[24, 3], [42, 13], [38, 4], [54, 2], [38, -1], [42, -10]].map(pt), '#ffd24a');
  }
  if (a.puc === 'steal' && a.phase === 'rip' && a.kind && now < a.start + 190) gripDisc(g, a.kind, pose['elbow' + s], h, WHITE_HAND);
}
// Mảnh đất của Rock Launch (GameScene.drawProjectile)
export function drawRock(g, p, body) {
  if (p.kind !== 'rock') return false;
  const r = p.r;
  const turn = (p.seed || 0) * 2.4 + p.x * 0.018;
  const q = [0, 0.9, 1.9, 2.8, 3.9, 5.1].map((t, i) => [p.x + Math.cos(t + turn) * r * (i % 2 ? 0.82 : 1.08), p.y + Math.sin(t + turn) * r * (i % 2 ? 1 : 0.8)]);
  body(4, () => {
    poly(q, '#8b7562');
    poly([q[3], q[4], q[5], [p.x, p.y]], '#b09a83');
  });
  return true;
}

// ===================== MÁY CẦM PUCCI =====================
// Mưu mô, đánh úp: rình lúc họ hở mới vào, sát người thì giăng bẫy phản đòn, phản xong thì nối Disc Steal hay Heart Pierce từ sau lưng.
// Họ ở xa hay đang nằm thì đọc 14 từ. Đĩa đã lòi thì giật đĩa là việc số một (người dùng góp ý 2026-12-28): xem HUNT.
// Đọc từ: chỉ bắt đầu khi họ còn hơn free ms nữa mới đánh tới được; còn dưới quit ms thì thôi, kịp thu tay mà đỡ. reach: đứng gần bấy nhiêu là họ đánh tới
const READ = { free: 1500, quit: 420, reach: 230 };
// Săn đĩa đang lòi. Disc Steal lấy đà lâu: đo 62 lần thì họ đang choáng trúng 14/16, không choáng chỉ 9/46 mà còn bị đánh giữa chừng.
// Nên phải làm họ choáng trước (chờ phản đòn bằng Melting Illusion) rồi mới giật. stuck: họ còn kẹt hơn bấy nhiêu phần lúc lấy đà thì tung;
// reach: lúc tay vươn ra họ còn cách không quá bấy nhiêu; near, lure: có đĩa lòi mà họ vào gần hơn near thì chờ phản đòn với tỉ lệ này mỗi khung;
// from: họ ở xa hơn mức này thì thả Stand ra giật
const HUNT = { stuck: 0.55, reach: 135, near: 260, lure: 0.25, from: 420 };
const hunting = (me, foe, now) => !isMoon(me) && !!foe.puc.pop && me.specialReady(now, 1) >= 1;
// dx: từ người giật (Pucci hay Stand) tới họ
function canRip(foe, dx, now) {
  const stuck = Math.max(openFor(foe, now), foe.stunUntil - now, 0);
  const ahead = Math.abs(dx + (foe.torso.velocity.x * Math.max(0, TUNE.steal.windup - stuck)) / FRAME);
  return Math.abs(dx) < 220 && ahead < HUNT.reach + longer('steal') && stuck > TUNE.steal.windup * HUNT.stuck;
}
// Lái Whitesnake: thả ra lúc họ cách Pucci từ near tới far; họ vào gần Pucci hơn home thì gọi Stand về; back: đứng sau lưng họ bấy nhiêu; away: hết đòn hay họ đang chực đánh thì Stand lùi xa họ bấy nhiêu; dodge: đòn thường của họ còn hồi lâu hơn mức này (ms) thì dám vào; shoot: Stand cách họ hơn mức này thì ô 4 là bắn súng
const PILOT = { near: 600, far: 1500, home: 300, back: 90, away: 300, dodge: 300, shoot: 230, odds: 0.05, dare: 2 };
// Mốc: số của chiêu lúc bài đánh dưới đây được viết (2026-12-28). Máy so TUNE với mốc rồi tự đổi cách đánh (src/aitune.js).
// KHÔNG sửa bảng này khi chỉnh TUNE, sửa theo là máy hết biết số đã đổi. Chỉ sửa khi viết lại bài đánh.
// power: tổng sát thương (cộng điểm cho hiệu ứng riêng); time: lấy đà cộng thu về (ms)
const MARK = {
  basic: { power: 12, time: 600, reach: 122 },
  rush: { power: 37.5, time: 460, reach: 176, range: 135 },
  steal: { power: 35, time: 1200, reach: 165, range: 165 },
  chop: { power: 30, time: 1660 },
  lure: { power: 30, time: 440 },
  pierce: { power: 35, time: 1000, reach: 180, range: 170 },
  pistol: { power: 24, time: 1400 },
  invert: { power: 15, time: 600, reach: 122 },
  usha: { power: 45, time: 460, reach: 176, range: 135 },
  zero: { power: 20, time: 470 },
  rocks: { power: 32, time: 1070 },
};
const { worth, longer, closeIn } = gauge(TUNE, MARK, {
  basic: (B) => B.damage,
  rush: (B) => B.damage * B.hits,
  steal: (B) => B.damage + 25, // mất một chiếc đĩa đáng bằng 25 máu
  chop: () => TUNE.steal.weak, // Disc Steal lúc chưa có đĩa lòi
  lure: (B) => B.acid + B.stun / 100, // choáng, khoá một giây đáng bằng 10 máu
  pierce: (B) => (B.damage + B.back) / 2,
  pistol: (B) => B.damage * B.shots,
  invert: (B) => B.damage + B.bleed * 5, // coi như mất máu chừng 5 giây
  usha: (B) => B.damage * B.hits + B.holes,
  zero: (B) => B.lock / 100,
  rocks: (B) => B.damage * B.count,
}, { chop: () => TUNE.steal.windup + TUNE.steal.chop + TUNE.steal.lag, pistol: (B) => B.windup + B.gap * (B.shots - 1) + B.lag, rocks: (B) => B.windup + B.float + B.lag });
const fist = (me) => (isMoon(me) ? 'invert' : 'basic');
// Đang lộn ngược mà bị Inversion Punch đấm lại là khỏi: để họ mất máu, đừng đấm, trừ khi cú đó kết liễu
const spare = (me, foe = me.opponent) => isMoon(me) && foe?.puc.inv && foe.hp > TUNE.invert.damage;
const basicAt = (me) => (spare(me) ? 60 : Math.max(60, 190 + longer(fist(me)))); // vào gần bấy nhiêu thì đánh thường
const WHITE = [['rush'], ['steal', 'chop'], ['lure'], ['pierce', 'pistol']];
const MOON = [['usha'], ['zero'], [], ['rocks']];
const pucciPlan = (me, foe, gap, now, scene) => weigh((can) => pucciPick(me, foe, gap, now, scene, can), {
  worth, slots: isMoon(me) ? MOON : WHITE, jab: { ready: me.basicReady(now) >= 1 && gap < basicAt(me), key: fist(me) },
});
// Bao lâu nữa (ms) họ mới chạy tới mà đánh được Pucci: còn choáng, còn nằm, đang dở đòn thì cộng thêm
const freeFor = (me, foe, gap, now) => {
  const stuck = Math.max(openFor(foe, now), foe.stunUntil - now, foe.downUntil - now, 0);
  return stuck + (Math.max(0, gap - READ.reach) / R.move.run) * FRAME;
};
const shotAt = (me, foe) => foe.scene.projectiles.some((q) => q.owner !== me && !q.harmless && !q.pinned && Math.abs(q.x - me.x) < 420 && (me.x - q.x) * q.vx > 0); // có vật đang bay tới Pucci
const calm = (me, foe, gap, now) => me.isGrounded() && farThreat(foe, me, now) < 2 && freeFor(me, foe, gap, now) > READ.free; // rảnh để đọc từ
// Phản đòn xong đang ở sau lưng họ: có đĩa lòi thì giật, không thì đâm từ sau lưng, còn hồi thì chặt hay đấm liên hoàn
function followUp(me, foe, now) {
  const can = (i) => me.specialReady(now, i) >= 1;
  const left = foe.stunUntil - now;
  const grab = can(1) && (puc(me) === 'lure' || left > TUNE.steal.windup - 60); // Disc Steal lấy đà lâu: trễ quá thì thôi
  if (foe.puc.pop && grab) return 1;
  if (can(3)) return 3;
  return grab ? 1 : can(0) ? 0 : -1;
}
// can: ô nào được đưa ra (weigh hỏi lại khi có chiêu đáng hơn hẳn)
function pucciPick(me, foe, gap, now, scene, can) {
  const ready = (i) => can(i) && me.specialReady(now, i) >= 1;
  if (me.attack?.puc && now < me.attack.end) return null;
  const dy = Math.abs(foe.torso.position.y - me.torso.position.y);
  const open = openFor(foe, now);
  const coming = foe.attack && now < foe.attack.until && !foe.attack.puc && gap < 230; // đòn đang tới
  const soon = foe.basicReadyAt < now + 250 && gap < 190 && !open;
  const doom = !!foe.puc.doom; // họ mất cả hai đĩa: giữ khoảng cách, đừng để bị đánh rơi đĩa
  const float = foe.puc.float > 0;
  const key = isMoon(me) ? 'usha' : 'rush';
  const rush = TUNE[key];
  if (isMoon(me)) {
    if (ready(2) && (me.heldBy || jailed(me) || (me.isStunned(now) && me.hp < me.maxHp * 0.5) || (foe.attack?.flurry && foe.attack.caught))) return { slot: 2, must: true, odds: 0.3, now: true };
    if (ready(1) && !float && (coming || soon)) return { slot: 1, key: 'zero', odds: coming ? 0.2 : 0.02, now: true, duel: true };
    if (ready(3) && gap > 170 && gap < TUNE.rocks.range && dy < 130 && me.isGrounded()) return { slot: 3, key: 'rocks', odds: float ? 0.2 : 0.03, now: true };
  } else {
    const grab = foe.puc.pop ? 'steal' : 'chop';
    if (ready(1) && gap < closeIn('steal') && dy < 90 && open > TUNE.steal.windup * need(0.7, worth(grab))) return { slot: 1, key: grab, odds: 0.4, now: true };
    if (ready(1) && foe.puc.pop && dy < 90 && canRip(foe, foe.x - me.x, now)) return { slot: 1, must: true, odds: 0.4, now: true };
    if (held(me).length && !foe.puc.pop && ready(1) && gap > 300) return { slot: 1, must: true, odds: 0.03, now: true };
    if (ready(2) && calm(me, foe, gap, now)) return { slot: 2, must: true, odds: 0.15, now: true, slow: true };
    if (ready(2) && foe.puc.pop && ready(1) && gap < HUNT.near && dy < 110 && !open) return { slot: 2, must: true, odds: HUNT.lure, now: true };
    if (ready(2) && gap < 230 && (coming || soon)) return { slot: 2, key: 'lure', odds: coming ? 0.35 : 0.03, now: true, duel: true };
    if (ready(3) && gap < closeIn('pierce') && dy < 70 && open > TUNE.pierce.windup * need(0.7, worth('pierce'))) return { slot: 3, key: 'pierce', odds: 0.3, now: true };
    if (ready(3) && gap > 260 + longer('pierce') && gap < TUNE.pistol.range && dy < 220) return { slot: 3, key: 'pistol', odds: doom ? 0.06 : 0.02, now: true };
  }
  if (me.sharp && ready(0) && gap < 200 + longer(key)) {
    if (sureRush(me, foe, rush)) return { slot: 0, key, odds: 0.5, now: true };
  } else if (ready(0) && gap < 190 + longer(key) && dy < 80 && !doom) return { slot: 0, key, odds: open > 200 ? 0.2 : 0.05, close: true, range: closeIn(key) };
  return null;
}
// Lái C-MOON từ xa thì tung ô nào: q là Stand, d là từ Stand tới đối thủ. -1: đấm thường
function moonSlot(me, foe, now, q, d) {
  const ready = (i) => me.specialReady(now, i) >= 1;
  const float = foe.puc.float > 0;
  const swing = foe.attack && now < foe.attack.until && !foe.attack.puc;
  if (ready(1) && !float && swing && Math.min(d, Math.hypot(foe.x - me.x, foe.torso.position.y - me.torso.position.y)) < 230) return 1; // đánh vào Stand hay vào Pucci đều bị phản
  if (ready(0) && d < closeIn('usha')) return 0;
  return ready(3) && d > 170 && d < TUNE.rocks.range * 0.8 && !q.fly && soilUnder(me) ? 3 : -1;
}
// Đang lái Whitesnake: tung ô nào (-1: đấm thường, -2: chưa đánh). d: từ Stand tới họ. Stand vòng ra sau lưng họ nên đâm từ đó đau gần gấp đôi
function snakeSlot(me, foe, now, q, d) {
  const ready = (i) => me.specialReady(now, i) >= 1;
  const gap = Math.abs(foe.x - me.x);
  const swing = foe.attack && now < foe.attack.until && !foe.attack.puc;
  if (ready(2) && Math.min(gap, d) < 240 && swing) return 2; // họ vung đòn vào Pucci hay vào Stand: Melting Illusion, đằng nào cũng bị phản
  const stuck = Math.max(openFor(foe, now), swing ? foe.attack.until - now : 0);
  const dx = foe.x - q.x;
  const dy = Math.abs(foe.torso.position.y - 30 - q.y);
  const after = (ms) => Math.abs(dx + (foe.isStunned(now) ? 0 : foe.torso.velocity.x) * Math.max(0, ms - stuck) / FRAME); // họ cứ đi như vậy thì lúc đòn ra còn cách bấy nhiêu
  if (ready(3) && d > PILOT.shoot + 20 && d < TUNE.pistol.range && dy < 160) return 3; // đang đứng rình: bắn
  if (dy > 90) return -2;
  if (foe.puc.pop && ready(1) && canRip(foe, dx, now)) return 1;
  if (ready(3) && d < closeIn('pierce') && after(TUNE.pierce.windup) < closeIn('pierce') - 20 && (foe.face * dx > 0 || stuck > 300)) return 3;
  if (ready(0) && d < closeIn('rush') + 20 && after(TUNE.rush.windup) < closeIn('rush')) return 0;
  return after(TUNE.basic.windup) < 130 ? -1 : -2;
}
// Lái C-MOON mà đối thủ ở phía sau chính đồ vật nó đang bám (u: hướng tới họ, nhìn từ chân Stand): vòng qua góc, đi một chiều cho tới khi sang mặt khác
function seekRound(q, u, out) {
  if (q.fly || out.up || q.air > 150 || q.lay !== q.wayLay) q.way = 0; // vừa hụt chân ở mép thì vẫn đi tiếp, để bước qua góc
  if (out.up && !q.fly) out.move = 0; // đứng yên thì mới bay lên được, vừa đi vừa giữ lên là bước qua góc trước
  else if (!q.way && !q.fly && q.land && u.y > 170 && Math.abs(u.x) <= 60) {
    const rise = rotate({ x: 1, y: 0 }, TILT[q.lay]).y;
    Object.assign(q, { way: Math.abs(rise) > 0.5 ? -Math.sign(rise) : q.face || 1, wayLay: q.lay }); // đang ở mặt bên thì đi lên, đi xuống là lại về chỗ cũ
  }
  if (q.way) out.move = q.way;
}
// Đang giữ nút đọc từ, đang lái Stand, đang bị khoá: tự lái
function pucciSteer(me, foe, now, out, scene) {
  const luring = puc(me) === 'lure' && now < me.attack.end; // đòn cũ còn nằm trong me.attack sau khi xong, nên phải xét giờ
  const p = me.puc;
  const gap = Math.abs(foe.x - me.x);
  if (isMoon(me) && (me.heldBy || jailed(me) || (foe.attack?.flurry && foe.attack.caught)) && me.specialReady(now, 2) >= 1) {
    if (me.slot === 2) out.special = Math.random() < 0.06;
    else out.cycle = Math.random() < 0.15;
    return true;
  }
  if (puc(me) === 'words' && now < me.attack.until) {
    const near = freeFor(me, foe, gap, now) < READ.quit || scene.projectiles.some((q) => q.owner !== me && !q.harmless && Math.abs(q.x - me.x) < 330 && (me.x - q.x) * q.vx > 0);
    if (near && p.words < WORDS.length) out.hold = false; // thôi đọc, quay lại đánh
    return true;
  }
  // Chờ phản đòn thì chọn sẵn ô, hiện ra sau lưng rồi thì bấm ngay: họ chỉ choáng một lát
  const struck = foe.puc.acid > 0 && foe.stunUntil > now && gap < TUNE.pierce.reach;
  if (!isMoon(me) && !p.out && (luring || ((puc(me) === 'appear' || !me.attack || now >= me.attack.end) && struck))) {
    const slot = followUp(me, foe, now);
    if (slot < 0) return luring;
    if (me.slot !== slot) out.cycle = Math.random() < (me.sharp ? 0.2 : 0.12);
    else if (!luring) out.special = Math.random() < (me.sharp ? 0.6 : 0.2);
    return true;
  }
  if (p.out) {
    const q = p.out;
    if (q.home) return false;
    const [dx, dy] = [foe.x - q.x, foe.torso.position.y - 30 - q.y];
    const d = Math.hypot(dx, dy);
    const u = rotate({ x: dx, y: dy }, -TILT[q.at]); // nhìn từ chân Stand
    out.aim = { x: u.x / (d || 1), y: u.y / (d || 1) };
    out.move = Math.abs(u.x) > 60 ? Math.sign(u.x) : 0;
    out.up = (u.y < -170 && (!q.lock || q.fly)) || (q.at === 2 && q.thin && u.y > 170); // đối thủ ở cao: bay lên; đang bám mặt dưới bục mỏng mà họ ở phía trên bục: giữ lên để chui qua
    if (isMoon(me)) seekRound(q, u, out);
    if (!isMoon(me)) {
      if (gap < PILOT.home || shotAt(me, foe) || foe.hp <= 0 || gap > TUNE.remote.radius) {
        const counter = me.specialReady(now, 2) >= 1 && foe.hp > 0;
        if (!counter || me.slot !== 2) out.remote = Math.random() < 0.15;
      }
      // Họ ngã hay văng xa: gọi Stand về rồi đọc từ, đọc lúc Stand còn cạnh họ thì họ đánh Stand là đứt
      if (!hunting(me, foe, now) && me.specialReady(now, 2) >= 1 && calm(me, foe, gap, now) && !(me.attack && now < me.attack.end)) {
        out.remote = Math.random() < 0.3;
        return true;
      }
      const armed = me.basicReadyAt < now + 350 || [0, 3].some((i) => me.specialReady(now, i) >= 1) || (foe.puc.pop && me.specialReady(now, 1) >= 1);
      // Vào lúc họ hở, đòn thường còn hồi, hay đang quay lưng lại Stand: vòng ra sau lưng mà đánh. Không thì đứng ngoài tầm họ mà rình
      const chance = openFor(foe, now) > 200 || foe.basicReadyAt > now + PILOT.dodge || foe.face * dx > 0 || hunting(me, foe, now);
      const to = (armed && chance ? foe.x - foe.face * PILOT.back : foe.x + (Math.sign(q.x - foe.x) || 1) * PILOT.away) - q.x;
      out.move = Math.abs(to) > 24 ? Math.sign(to) : 0;
      if (me.attack && now < me.attack.end) return true;
      const slot = snakeSlot(me, foe, now, q, d);
      if (slot === -1) out.basic = me.basicReady(now) >= 1 && Math.random() < 0.25;
      else if (slot >= 0 && me.slot !== slot) out.cycle = Math.random() < (me.sharp ? 0.3 : 0.15);
      else if (slot >= 0) out.special = Math.random() < (me.sharp ? 0.5 : 0.2);
      if (out.basic || out.special) out.move = 0;
      return true;
    }
    const far = Math.hypot(foe.x - me.x, foe.torso.position.y - me.torso.position.y); // đối thủ rơi ra xa, lên trời: tính cả chiều cao
    const dig = isMoon(me) && !q.at && !q.lay && !foe.lay && foe.isGrounded() && !(foe.puc.trap > 0) && d < 200 && Math.abs(dx) > 40; // cùng đứng trên đất: đấm xuống chân họ, lát sau đất kẹp
    const slot = isMoon(me) && !(me.attack && now < me.attack.end) ? moonSlot(me, foe, now, q, d) : -1;
    // C-MOON đấm thường trúng một cái là đủ: họ lộn ngược, tự mất máu tới chết, đấm nữa là khỏi (người dùng nhắc 2026-12-28).
    // Nên họ chưa lộn thì đấm trước đã; lộn rồi thì giữ khoảng cách, họ hở mới vào tung chiêu, bị áp sát thì về với Pucci
    const inv = foe.puc.inv;
    const busy = me.attack && now < me.attack.end;
    const open = openFor(foe, now) > 200 || foe.puc.float > 0;
    if (!busy && !inv && d < 130 && me.basicReady(now) >= 1) {
      out.basic = Math.random() < (me.sharp ? 0.5 : 0.25);
      return true;
    }
    if (!busy && !open && d < PILOT.away && slot !== 1 && (inv || me.basicReadyAt > now + 350)) {
      out.move = -(Math.sign(u.x) || 1);
      out.remote = far > 420 && Math.random() < 0.08;
      if (slot < 0 || me.slot !== slot || slot === 0) return true;
    }
    if (slot >= 0 && me.slot !== slot) out.cycle = Math.random() < (me.sharp ? 0.2 : 0.12);
    else if (slot >= 0) out.special = Math.random() < (me.sharp ? 0.4 : 0.15);
    else if (spare(me, foe)) {
      if (dig && me.basicReady(now) >= 1 && Math.random() < 0.05) Object.assign(out, { basic: true, aim: unit(Math.sign(dx), 1) });
    } else if (d < 130) out.basic = me.basicReady(now) >= 1 && Math.random() < 0.15;
    if (far < 190 || far > TUNE.remote.radius + 120 || foe.hp <= 0) out.remote = Math.random() < 0.05;
    return true;
  }
  // Đối thủ bị trọng lực đẩy ra xa: thả C-MOON đi theo đánh
  // Xa hơn vòng lái thì đi bộ lại gần đã, thả ra cũng không với tới
  const away = Math.hypot(foe.x - me.x, foe.torso.position.y - me.torso.position.y);
  if (isMoon(me) && !me.isStunned(now) && me.isGrounded() && foe.lay && (foe.puc.inv ? me.specialReady(now, 0) >= 1 : me.basicReadyAt < now + 300) && away > 500 && away < TUNE.remote.radius - 100 && Math.random() < 0.02) {
    out.remote = true;
    return true;
  }
  if (isMoon(me) && me.lay % 2 && away >= TUNE.remote.radius - 100 && !me.isStunned(now) && !(me.attack && now < me.attack.end)) {
    // đang ở trên tường: họ ở phía sau bức tường (đồ vật) này thì trèo qua, không thì xuống đất rồi mới sang được bên kia
    const down = Math.sign(rotate({ x: 1, y: 0 }, TILT[me.lay]).y);
    out.move = foe.torso.position.y - me.torso.position.y > 300 ? -down : down;
    return true;
  }
  // Chưa đủ rảnh để đọc thì thả Whitesnake ra đánh, Pucci đứng xa
  if (!isMoon(me) && !standless(me) && gap > (hunting(me, foe, now) ? HUNT.from : PILOT.near) && gap < PILOT.far && !(me.attack && now < me.attack.end) && !me.isStunned(now) && me.isGrounded() && farThreat(foe, me, now) < PILOT.dare && !(me.specialReady(now, 2) >= 1 && calm(me, foe, gap, now)) && Math.random() < PILOT.odds) {
    out.remote = true;
    return true;
  }
  return false;
}
const ai = {
  // Stand đang lái từ xa: đánh trúng nó thì Pucci cũng mất máu
  decoy(f) {
    const q = f.puc.out;
    if (!q || q.home) return null;
    return { x: q.x, y: q.y + 36, vx: q.vx, vy: q.vy, face: q.face, lay: q.lay, floor: q.y + NECK, land: q.land };
  },
  plan: pucciPlan,
  basicAt,
  steer: pucciSteer,
  temper: (me) => ({ think: 0.9, wait: 1.25, dodge: 1.2, cast: me.hp < me.maxHp * 0.35 ? 1.3 : 1 }), // bình thản, chờ thời
  mayBasic: (me) => !spare(me),
  hold(me, foe, now) {
    const gap = Math.abs(foe.x - me.x);
    if (isMoon(me)) return false;
    if (me.slot === 3 && me.puc.out) return Math.abs(foe.x - me.puc.out.x) > PILOT.shoot; // đang lái Stand: sát họ thì đâm, đứng rình ở xa thì bắn
    if (me.slot === 2 && me.puc.out) return false; // đang lái: phản đòn, đọc từ thì gọi Stand về đã
    if (me.slot === 1) return (me.puc.away = !foe.puc.pop && held(me).length > 0 && gap > 260);
    if (me.slot === 2) return calm(me, foe, gap, now);
    return me.slot === 3 && gap > 230 + longer('pierce');
  },
  channeling: (me, now) => puc(me) === 'gun' && now < me.attack.until,
  muzzle(f, now) {
    const atk = f.attack;
    if (puc(f) !== 'gun') return null;
    const B = TUNE.pistol;
    const m = muzzle(f, now);
    return comingShots(f, now, atk.no, Array.from({ length: B.shots - atk.shot }, (_, i) => atk.start + (atk.shot + i) * B.gap), atk.aim, B, 5, m.x, m.y);
  },
  danger(f, now, me) {
    const a = f.attack;
    if (!a?.puc || now >= a.until) return null;
    // Đang chờ phản đòn: đừng đánh vào. Túm thì không bị phản
    if (a.puc === 'lure' || a.puc === 'zero') return me?.char.basic.kind === 'toss' ? null : { key: `w${a.no}`, still: true };
    if (a.puc === 'pierce' && a.phase === 'reach') return { key: `p${a.no}`, far: TUNE.pierce.reach + 60 };
    if (a.puc === 'rocks') return { key: `r${a.no}`, leap: a.start, wide: true };
    return null;
  },
  attack: (a) => (['lure', 'zero', 'words', 'throw', 'appear', 'gun', 'rocks'].includes(a.puc) ? { slip: false, touch: false, dodge: 0 } : null),
  shut: (f) => ['lure', 'zero'].includes(puc(f)) && f.scene.now < f.attack.until,
  holdLeft: (f, o) => (gripping(f.attack) && f.opponent.seat === o.seat ? 300 : o.puc.acid > 0 && o.stunUntil > f.scene.now ? o.stunUntil - f.scene.now : o.downUntil > f.scene.now ? o.downUntil - f.scene.now : o.puc.trap > 0 ? o.puc.trap : locked(o) ? TUNE.zero.lock - (TUNE.zero.ms - o.puc.float) : 0),
};

// ===================== KHAI BÁO NHÂN VẬT =====================
// Dáng đi, chạy (src/gait.js): thẳng lưng, bước dài thong thả như Pucci của map Cape Canaveral
const GAIT = {
  walk: { width: 98, duty: 0.5, glide: 1.35, lift: 7, low: 5, bob: 3, lean: -0.05, roll: 0.02, head: 0, main: [-0.06, 0.16, 0.12, 0.05], off: [-0.02, 0.16, 0.12, 0.05] },
  run: { width: 100, duty: 0.37, glide: 1, lift: 22, low: 9, bob: 4, lean: 0.15, roll: 0.03, head: 0, main: [0, 0.6, 0.24, 0.14], off: [0, 0.6, 0.24, 0.14] },
};
const rushMs = (B) => B.windup + B.ms + B.lag;
const both = {
  id: 'pucci',
  tune: TUNE, // số liệu ở đầu file; trang design/chinh-so.html đọc và ghi khối này
  ai,
  name: 'Enrico Pucci',
  gait: GAIT,
  standMelee: true,
  remote: true, // giữ nút đổi chiêu để lái Stand (pucciSwitch)
  habits: { space: 0.6, wait: 1.1, punish: 1, think: 130 }, // nết của máy base: rình phạt
};
const whitesnake = {
  ...both,
  stand: 'Whitesnake',
  standColor: 0xb7a6ee,
  strike: { word: 'UOSHAA!', voice: 'uosha', css: '#d9b8ff', tint: VIOLET },
  look: { sn: 'pucci' },
  standLook: { sn: 'whitesnake', aura: [0x7a5cd6, 0xf0eaff, 0xc8b6f5] },
  bare: { basic: 0, slots: [0, 'hold', 0, 0] }, // mất đĩa Stand (đấu với Pucci khác): còn ném đĩa bằng tay
  basic: TUNE.basic,
  // Đứng yên mà đánh thường thì trúng người cách bấy nhiêu: 210 đo lúc tầm bằng mốc, chỉnh reach thì tự dài ngắn theo
  get basicSpan() {
    return 210 + longer('basic');
  },
  specials: [
    tuned(TUNE.rush, {
      name: 'Uoshaa Rush',
      blocks: true, // loạt đấm chặn được vật bay: máy dùng để đỡ (src/comparry.js)
      get duration() { return rushMs(TUNE.rush); },
      run: (f, opp, now) => startFlurry(f, now, TUNE.rush, WS_FIST),
    }),
    tuned(TUNE.steal, {
      name: 'Disc Steal / Disc Throw', // bấm / giữ
      hold: { ms: () => TUNE.steal.hold, can: (f) => held(f).length > 0, bare: true },
      can: (f) => !standless(f) || held(f).length > 0,
      dry: (f) => f.scene.popText(f, 'NO DISC!', '#ffffff'),
      get duration() { return TUNE.steal.windup + TUNE.steal.active + TUNE.steal.lag; },
      run: (f, opp, now) => {
        if (!takeHold(f)) return startReach(f, now, 'steal', TUNE.steal);
        f.startCooldown(now, f.slot, TUNE.steal.throwCooldown);
        return startThrow(f, now);
      },
    }),
    tuned(TUNE.lure, {
      name: 'Melting Illusion / Fourteen Words',
      aimless: true, // bấm / giữ
      hold: { ms: () => TUNE.words.hold, can: (f) => f.isGrounded(), bare: true },
      get duration() { return TUNE.lure.windup + TUNE.lure.wait + TUNE.lure.lag; },
      run: (f, opp, now) => {
        if (!takeHold(f)) return startWait(f, now, 'lure', TUNE.lure);
        f.startCooldown(now, f.slot, TUNE.words.cooldown);
        return startWords(f, now);
      },
    }),
    tuned(TUNE.pierce, {
      name: 'Heart Pierce / Pistol', // bấm / giữ
      hold: { ms: () => TUNE.pistol.hold },
      get duration() { return TUNE.pierce.windup + TUNE.pierce.active + TUNE.pierce.lag; },
      run: (f, opp, now) => {
        if (!takeHold(f)) return startReach(f, now, 'pierce', TUNE.pierce);
        f.startCooldown(now, f.slot, TUNE.pistol.cooldown);
        return startGun(f, now);
      },
    }),
  ],
};
export const cMoon = {
  ...both,
  pose: 'pucciMoon', // dáng tạo dáng riêng (src/idlepose.js)
  stand: 'C-MOON',
  standColor: 0x7fd889,
  strike: { word: 'USHAA!', voice: 'usha', css: '#9df2a2', tint: GREEN },
  look: { sn: 'pucciMoon' },
  standLook: { sn: 'cMoon', aura: [0x35c95f, 0xe6ffdc, 0x9df2a2] },
  bare: { basic: 0, slots: [] },
  basic: TUNE.invert,
  // Đứng yên mà đánh thường thì trúng người cách bấy nhiêu: 210 đo lúc tầm bằng mốc, chỉnh reach thì tự dài ngắn theo
  get basicSpan() {
    return 210 + longer('invert');
  },
  specials: [
    tuned(TUNE.usha, {
      name: 'Ushaa Rush',
      blocks: true, // loạt đấm chặn được vật bay: máy dùng để đỡ (src/comparry.js)
      get duration() { return rushMs(TUNE.usha); },
      run: (f, opp, now) => startFlurry(f, now, TUNE.usha, CM_FIST),
    }),
    tuned(TUNE.zero, {
      name: 'Zero Gravity',
      aimless: true,
      get duration() { return TUNE.zero.windup + TUNE.zero.wait + TUNE.zero.lag; },
      run: (f, opp, now) => startWait(f, now, 'zero', TUNE.zero),
    }),
    tuned(TUNE.self, {
      name: 'Self Inversion',
      aimless: true,
      anytime: true, // bấm được cả lúc đang bị đánh, bị giữ (pucciInput lo)
      get duration() { return 0; },
      run: (f, opp, now) => invertSelf(f, now),
    }),
    tuned(TUNE.rocks, {
      name: 'Rock Launch',
      can: (f) => !!soilUnder(f),
      dry: (f) => f.scene.popText(f, 'NO GROUND!', '#ffffff'),
      get duration() { return TUNE.rocks.windup + 60 + TUNE.rocks.lag; },
      run: (f, opp, now) => startRocks(f, now),
    }),
  ],
};
// Hiệu ứng trúng của đòn thường (Fighter.useBasic đọc lúc đấm)
export const basicHit = (f) => (isPucci(f) ? (isMoon(f) ? onInvert(f) : onDisc(f)) : undefined);

export default whitesnake;
