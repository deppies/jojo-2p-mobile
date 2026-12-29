// Okuyasu Nijimura (Phần 4), Stand The Hand. Luật và những gì người dùng đã chốt: design/chi-tiet/okuyasu.md.
// Dùng chung: Heavy Knuckle là ORA! của Jotaro, Hand Rush là đấm liên hoàn (src/flurry.js), mất tay chân ở src/limbs.js, đất và bục bị xoá ở src/terrain.js.
// Trạng thái là dữ liệu thuần trong f.attack (oku: 'erase' | 'scrub' | 'pull' | 'warp' | 'stomp'), nên Mandom tua lại được:
//   erase, pull, warp: một cú quẹt tay phải (swipeOf). done: đã quẹt trúng chỗ có tác dụng
//   scrub (Erase Rush): quẹt liên tục, beat: đã quẹt tới cú thứ mấy (từ 0), got: đã trúng người mấy cú, limb: trúng tới cú này thì mất một tay hay chân
//   stomp: phase 'punch' (Okuyasu đấm) → 'chase' (đối thủ đang bay, đang rơi) → 'go' (The Hand lao tới) → 'stomp' (giẫm) → 'kick' (đá bay)
import { tuned } from '../specials.js';
import { showReach, strike } from '../reach.js';
import { takeHold } from '../holdkey.js';
import { gapTo, mix, out3, punchImpact, seg, standLegs, startFlurry, turnAim, unit } from '../flurry.js';
import { drawGel, drawRift, playPop, playRift } from '../rift.js';
import { begin } from '../figures/core.js';
import { px } from '../figures/props.js';
import { ITEMS } from '../figures/stick/index.js';
import { FALL_Y } from '../terrain.js';
import { armLeft, armsOf, hasLimb } from '../limbs.js';
import { openFor } from '../aisense.js';
import { leadShot, sureRush } from '../comsharp.js';
import { gain, lean, need, pick } from '../aitune.js';
import { sfx } from '../audio/sfx.js';
import { isReal } from '../audio/engine.js';
import { claim } from './sale.js';
import { dropBike, eraseWall, isInmate, jailed, wallHitBy, strikeWalls } from './josuke.js';
import { strikeLife } from './giorno.js';
import { standsFirm } from './ringo.js';
import { blockedAt } from '../deflect.js';

const ARM = 52; // tay The Hand dài bấy nhiêu (Fighter.js STAND_ARM)
const FEET = 105; // từ giữa thân tới bàn chân lúc đứng
const NECK = 116; // từ cổ The Hand tới bàn chân
const FRAME = 1000 / 60;

// ===================== SỐ LIỆU OKUYASU (chỉnh ở đây) =====================
// Đơn vị: ms = mili giây (1000 = 1 giây). damage: máu bị trừ (máu gốc: life.hp trong src/rules.js). knock: lực hất văng.
// Mất tay chân làm yếu đi bao nhiêu: khối limbs trong src/rules.js.
// Bản dev: gõ TUNE.okuyasu trong Console để xem và đổi thử ngay trong trận.
export const TUNE = {
  // Heavy Knuckle (chiêu thường): The Hand co tay lấy đà rồi đấm một cú nặng, trúng thì đánh bay. Giống ORA! của Jotaro
  basic: {
    kind: 'punch', name: 'Heavy Knuckle', ora: true, // kiểu chiêu và tên: đừng đổi
    damage: 15, // trúng người hay Stand của họ
    knock: 18, // lực đánh bay, bay theo hướng đấm
    reach: 122, // cả Stand lao tới, nắm đấm với xa bấy nhiêu tính từ chỗ Stand đứng
    lunge: 12, // Okuyasu nhoài tới
    windup: 200, // lấy đà (ms)
    active: 200, // nắm đấm có hiệu lực bấy lâu (ms)
    lag: 400, // thu tay (ms)
    cooldown: 2500, // hồi chiêu (ms)
  },
  // Hand Rush: đấm liên hoàn, trúng thì đối thủ choáng tại chỗ, cú cuối đánh bay. Chỉ đòn mạnh cắt được
  rush: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    range: 135, // máy chỉ tung khi đối thủ trong tầm này
    windup: 200, // lấy đà (ms)
    ms: 2000, // đấm liên tục bấy lâu (ms)
    hits: 15, // số cú đấm
    damage: 3, // mỗi cú
    knock: 18, // lực hất của cú cuối
    reach: 176, // nắm đấm xa nhất với tới bấy nhiêu, tính từ người dùng Stand; bằng hình loạt đấm
    half: 58, // nửa bề rộng mảng nắm đấm ở trước mặt Stand; bằng hình loạt đấm
    walk: 0.3, // đang đấm: đi bằng bấy nhiêu phần tốc độ thường
    turn: 400, // xoay hướng đấm theo joystick: độ mỗi giây
    lag: 260, // thu tay (ms)
  },
  // Erase: tay phải The Hand quẹt mất một khoảng không gian. Trúng người: mất nhiều máu và mất một tay hay một chân. Xoá luôn vật bay, đất, bục, đồ vật, tường, xe
  erase: {
    cooldown: 8000, // hồi chiêu (ms)
    range: 190, // máy chỉ tung khi đối thủ trong tầm này
    windup: 1000, // lấy đà (ms), bị đánh trúng thì vẫn mất máu nhưng không gì cắt được
    swing: 170, // tay quẹt từ trên xuống hết bấy lâu (ms)
    lag: 600, // quẹt xong đứng hở bấy lâu (ms)
    damage: 50, // trúng người
    knock: 5, // lực đánh bay
    reach: 190, // quẹt xa bấy nhiêu, tính từ người Okuyasu
    half: 48, // nửa bề rộng vùng quẹt
    walk: 0.35, // lúc lấy đà: đi bằng bấy nhiêu phần tốc độ thường
    turn: 260, // lúc lấy đà: xoay hướng theo joystick, độ mỗi giây
    lock: 120, // chốt hướng trước lúc quẹt bấy lâu (ms)
    pit: 160, // quẹt xuống đất: hố rộng bấy nhiêu
    deep: 70, // hố sâu bấy nhiêu; quẹt lại chỗ cũ không sâu thêm
    plat: 120, // bục, đồ vật mất một đoạn dài bấy nhiêu
  },
  // Erase Rush (giữ nút ở ô 1): tay phải The Hand quẹt xoá liên tục. Xoá đồ vật như Erase nhưng mỗi cú một mẩu nhỏ; cả chiêu chỉ làm mất nhiều nhất một tay hay một chân. Chỉ đòn mạnh cắt được
  scrub: {
    cooldown: 14000, // hồi chiêu, chung ô với Hand Rush (ms)
    hold: 260, // giữ nút bấy lâu là Erase Rush (ms)
    range: 150, // máy chỉ tung khi đối thủ trong tầm này
    windup: 1000, // lấy đà (ms)
    ms: 1200, // quẹt liên tục bấy lâu (ms)
    hits: 10, // số cú quẹt
    damage: 4, // mỗi cú
    limb: 5, // trúng người tới cú thứ mấy thì mất một tay hay một chân (chỉ một lần mỗi chiêu)
    knock: 16, // lực hất của cú cuối
    lag: 600, // quẹt xong đứng hở bấy lâu (ms)
    reach: 160, // quẹt xa bấy nhiêu, tính từ người Okuyasu
    half: 44, // nửa bề rộng vùng quẹt
    walk: 0.35, // đang quẹt: đi bằng bấy nhiêu phần tốc độ thường
    turn: 260, // xoay hướng quẹt theo joystick: độ mỗi giây
    pit: 80, // quẹt xuống đất: mỗi cú khoét hố rộng bấy nhiêu
    deep: 35, // hố sâu bấy nhiêu
    plat: 60, // bục, đồ vật mất một đoạn dài bấy nhiêu mỗi cú
  },
  // Space Pull (bấm) và Teleport (giữ): quẹt mất khoảng trống ở giữa, kéo đối thủ tới hay tự tới trước. Vật bay nằm trên đường quẹt lao vào Okuyasu
  space: {
    cooldown: 8000, // hồi chiêu của ô 3 sau khi tung Space Pull, tính từ lúc tung (ms)
    warpCooldown: 6000, // hồi chiêu của ô 3 sau khi tung Teleport, tính từ lúc tung (ms)
    hold: 200, // giữ nút bấy lâu là Teleport (ms)
    range: 600, // tầm quẹt của cả hai
    windup: 400, // lấy đà (ms)
    swing: 130, // tay quẹt hết bấy lâu (ms)
    lag: 180, // thu tay (ms)
    walk: 0.35, // lúc lấy đà: đi bằng bấy nhiêu phần tốc độ thường
    turn: 360, // lúc lấy đà: xoay hướng theo joystick, độ mỗi giây
    lock: 60, // chốt hướng trước lúc quẹt bấy lâu (ms)
    half: 50, // nửa bề rộng đường quẹt
    land: 110, // kéo trúng: đối thủ hiện ra cách Okuyasu bấy nhiêu
    stagger: 500, // kéo trúng: đối thủ khựng bấy lâu (ms)
    shot: 24, // vật bay bị kéo lao vào Okuyasu nhanh ít nhất bấy nhiêu (px mỗi khung hình)
    hurt: 1.5, // sát thương của vật bay bị kéo nhân với số này
  },
  // Stomp Rush: Okuyasu tự đấm đối thủ bay ra; họ ngã nằm xuống đất thì The Hand lao tới giẫm liên hồi rồi đá bay
  stomp: {
    cooldown: 12000, // hồi chiêu (ms)
    range: 95, // máy chỉ tung khi đối thủ trong tầm này
    windup: 460, // Okuyasu co tay (ms)
    active: 150, // cú đấm có hiệu lực bấy lâu (ms)
    lag: 380, // đấm hụt, hay đá xong: đứng hở bấy lâu (ms)
    reach: 92, // Okuyasu đấm xa bấy nhiêu
    half: 14, // nửa bề rộng cú đấm
    lunge: 40, // nhoài tới lúc đấm
    punch: 10, // sát thương cú đấm mở đầu
    push: 16, // lực đấm bay
    wait: 2600, // đối thủ bay lâu hơn mức này mà chưa nằm xuống thì thôi (ms)
    speed: 30, // The Hand lao tới chỗ họ (px mỗi khung hình)
    hits: 10, // số cú giẫm
    damage: 2, // mỗi cú giẫm
    ms: 1500, // giẫm hết bấy lâu (ms)
    kickWind: 240, // co chân lấy đà đá (ms)
    kick: 10, // sát thương cú đá
    knock: 21, // lực đá bay
  },
};

// ===================== MÃ CHIÊU =====================
const FISTS = { fist: 0x4f74c9, dark: 0x2c4585, cuff: 0xe9eef6, light: 0xa9c4f5, glow: 0x9fd0ff }; // màu nắm đấm The Hand
const PALE = 0xbfe6ff;
const aimOf = (f) => (f.aimInput ? unit(f.aimInput.x, f.aimInput.y) : { x: f.face, y: 0 });
const sideOf = (f, u) => (Math.abs(u.x) > 0.3 ? Math.sign(u.x) : f.face);
const oku = (f) => f.attack?.oku;
const swiping = (f) => !!f.attack?.oku && f.attack.oku !== 'stomp';
const stomping = (f) => f.attack?.oku === 'stomp';

// ---------- Cú quẹt ----------
const HIT_AT = 0.35; // Erase: tay quẹt được bấy nhiêu phần đường thì vệt đã phủ qua người
const ARC = 26; // nửa bề dày vệt quẹt
const EDGE = 22; // mép ngoài vệt quẹt vượt quá bàn tay bấy nhiêu
const CUT_AT = 0.9; // Space Pull, Teleport: tay quẹt gần hết, vết rách mở xong thì hai bên mới khép lại
const [FROM, TO] = [118, -78]; // góc tay so với hướng quẹt (độ, dương là phía trên): giơ lên sau vai, quẹt xuống
const WARP_TO = -160; // Teleport: quẹt vòng xuống dưới rồi ra sau, để lại vết lòng máng

const tuneOf = (kind) => (kind === 'erase' ? TUNE.erase : kind === 'scrub' ? TUNE.scrub : TUNE.space);

function startSwipe(f, now, kind) {
  const B = tuneOf(kind);
  const aim = aimOf(f);
  const start = now + B.windup;
  const until = start + B.swing;
  f.attack = {
    oku: kind, erase: kind === 'erase', aim, dir: sideOf(f, aim), no: ++f.punchNo, start, until, end: until + B.lag, windup: B.windup, fist: null,
    melee: true, special: true, damage: kind === 'erase' ? TUNE.erase.damage : 0, knock: kind === 'erase' ? TUNE.erase.knock : 0, done: false, turnAt: now,
  };
  f.face = f.attack.dir;
  f.acting = true;
  f.cooldownUntil = f.busyUntil = f.standUntil = f.attack.end;
}

// Erase Rush: cũng là cú quẹt, lặp lại hits lần
function startScrub(f, now) {
  const B = TUNE.scrub;
  startSwipe(f, now, 'scrub');
  const until = f.attack.start + B.ms;
  Object.assign(f.attack, { until, end: until + B.lag, damage: B.damage, knock: B.knock, hits: B.hits, limb: B.limb, beat: -1, got: 0 });
  f.cooldownUntil = f.busyUntil = f.standUntil = f.attack.end;
  f.startCooldown(now, 0, B.cooldown);
}
// Đang ở cú quẹt nào của Erase Rush: n (từ 0), k: tay quẹt xuống được bao nhiêu phần đường (0..1), up: đang vung ngược lên lấy đà cho cú sau (0..1).
// Chỉ lúc quẹt xuống mới xoá, mới có vệt (người dùng chốt 2026-12-27)
const [DOWN, BACK] = [0.52, 0.6]; // phần của một cú: quẹt xuống xong ở đâu, bắt đầu vung lên từ đâu
function strokeOf(atk, now) {
  const at = Math.max(0, Math.min(atk.hits - 0.001, ((now - atk.start) / (atk.until - atk.start)) * atk.hits));
  const n = Math.floor(at);
  if (now < atk.start) return { n, k: 0, up: 0 };
  return { n, k: seg(at - n, 0, DOWN), up: now >= atk.until || n === atk.hits - 1 ? 0 : seg(at - n, BACK, 1) }; // cú cuối: quẹt xong giữ tay ở dưới
}
const skewOf = (n) => (n % 2 ? 14 : -14); // các cú chéo nhau (độ)
// Nhịp của cú quẹt: wind (co tay 0..1), go (tay đã quẹt được bao nhiêu 0..1), rest (1 → 0 lúc thu tay), deg: góc tay
// Erase Rush: go giữ ở 1 suốt loạt quẹt, sway: -1 tay ở trên, 1 tay ở dưới (thân lắc theo)
function swipeOf(atk, now) {
  const B = tuneOf(atk.oku);
  const wind = out3(seg(now, atk.start - atk.windup, atk.start - atk.windup + Math.min(320, atk.windup * 0.8)));
  if (atk.oku === 'scrub') {
    const { n, k, up } = strokeOf(atk, now);
    const down = k - up;
    return { wind, go: out3(seg(now, atk.start, atk.start + 180)), rest: 1 - seg(now, atk.end - B.lag * 0.55, atk.end), deg: FROM + (TO - FROM) * down + skewOf(n) * Math.sin(Math.PI * k), sway: down * 2 - 1 };
  }
  const p = seg(now, atk.start, atk.start + B.swing);
  const go = p * p * (3 - 2 * p);
  const back = seg(now, atk.end - B.lag * 0.55, atk.end);
  return { wind, go, rest: 1 - back, deg: FROM + ((atk.oku === 'warp' ? WARP_TO : TO) - FROM) * go };
}

// Lúc lấy đà thì xoay hướng theo joystick (Fighter.update gọi mỗi khung)
export function steerOku(f, now) {
  if (!swiping(f)) return;
  if (['erase', 'scrub'].includes(oku(f)) && !f.attack.done && now < f.attack.until && !hasLimb(f, 'aR')) {
    f.attack = null; // vừa bị quẹt mất tay phải: hết quẹt được
    f.busyUntil = f.standUntil = now;
    return;
  }
  const B = tuneOf(oku(f));
  const atk = f.attack;
  if (oku(f) === 'scrub') {
    if (now < atk.until) turnAim(f, now, B.turn);
  } else if (now < atk.start) turnAim(f, now, B.turn, now < atk.start - B.lock);
}
// Đi được chậm chậm lúc lấy đà; đang quẹt, đang thu tay thì đứng yên
export function okuWalk(f, now) {
  if (!f.attack?.oku || now >= f.attack.end) return 1;
  return swiping(f) && now < (oku(f) === 'scrub' ? f.attack.until : f.attack.start) ? tuneOf(oku(f)).walk : 0;
}

// Đường quẹt: từ giữa thân người dùng ra hết tầm
function lineOf(f, reach) {
  const T = f.torso.position;
  const { aim } = f.attack;
  const a = { x: T.x, y: T.y - 10 };
  return [a, { x: a.x + aim.x * reach, y: a.y + aim.y * reach }];
}
// Vùng quẹt trúng người và vật bay (Erase, Erase Rush): cánh tay lao từ vai The Hand ra, và vệt quẹt ở đầu tay. Không tính khoảng giữa Okuyasu và The Hand
// reach là chỗ bàn tay với tới (mép vệt xa hơn EDGE), half là nửa chiều cao vệt. Trả về [đầu, cuối, bán kính] của từng ống tròn
function swipeZone(f, B) {
  const T = f.torso.position;
  const { aim: u, dir } = f.attack;
  const at = (d, o) => ({ x: T.x + dir * 4 + u.x * d - u.y * o, y: T.y - 28 + u.y * d + u.x * o });
  const more = f.attack.oku === 'erase' ? 12 : 0; // vệt Erase to hơn vệt Erase Rush
  const mid = B.reach + EDGE + more - 4 - ARC;
  const wide = Math.max(1, B.half + more - ARC);
  return [[at(44, 0), at(mid, 0), 14], [at(mid, -wide), at(mid, wide), ARC]];
}
// Chạm người hay Stand của họ: { touched, body }
const zoneHit = (scene, o, zone, now) => zone.map(([a, b, r]) => strike(scene, o, a, b, r, now)).reduce((x, y) => ({ touched: x.touched || y.touched, body: x.body || y.body }));
// Đường nuốt khoảng trống (Space Pull, Teleport): bắt đầu ngay trước mặt, không phủ lên người Okuyasu
const spaceFrom = (a, aim, B) => ({ x: a.x + aim.x * B.half, y: a.y + aim.y * B.half });

// GameScene.checkStandHits gọi mỗi khung lúc chiêu đang có hiệu lực
export function stepOku(scene, f, now) {
  const atk = f.attack;
  if (atk.oku === 'stomp') return stepStomp(scene, f, now);
  if (atk.oku === 'scrub') {
    wipeShots(scene, f);
    const { n, k } = strokeOf(atk, now);
    if (n <= atk.beat || k < HIT_AT) return;
    atk.beat = n;
    return eraseHere(scene, f, now);
  }
  if (atk.done || swipeOf(atk, now).go < (atk.oku === 'erase' ? HIT_AT : CUT_AT)) return;
  if (atk.oku === 'erase') {
    atk.done = true; // trước khi quẹt: ếch, rễ dội lại thì vẫn hất được Okuyasu
    eraseHere(scene, f, now);
    return;
  }
  atk.done = true;
  if (atk.oku === 'pull') pull(scene, f, now);
  else warp(scene, f, now);
}

// Erase Rush: xoá vật bay ở MỌI khung suốt loạt quẹt, kể cả lúc tay vung lên, xét cả đoạn sắp bay tới (đạn nhanh, chỉ xét từng cú quẹt thì lọt qua). Bay tới từ sau lưng thì vẫn trúng
function wipeShots(scene, f) {
  const zone = swipeZone(f, TUNE.scrub);
  for (const p of scene.projectiles) {
    const at = !p.dead && blockedAt(f, p, zone);
    if (!at) continue;
    p.dead = true;
    scene.burst(at.x, at.y, p.r + 8, PALE);
  }
}

// Erase, một cú của Erase Rush: xoá mọi thứ trong vùng quẹt
function eraseHere(scene, f, now) {
  const atk = f.attack;
  const rush = atk.oku === 'scrub';
  const B = tuneOf(atk.oku);
  const o = f.opponent;
  const [a, b] = lineOf(f, B.reach);
  const zone = swipeZone(f, B);
  if (!rush || !isReal('erase_rush')) sfx(scene, 'erase', f.x); // Erase Rush: tiếng cả loạt chạy theo chiêu (audio/watch.js)
  // Tường của Josuke: mất cả bức. Người đang bị nhốt trong đó cũng dính đủ
  let caged = false;
  for (const g of scene.fighters) {
    if (!wallHitBy(g, a, b, B.half)) continue;
    if (isInmate(g, o)) caged = true;
    eraseWall(g);
  }
  // Vật bay, kể cả đang bị ghim
  for (const p of scene.projectiles) {
    if (p.dead || !zone.some(([s, e, r]) => gapTo(p, s, e) < r + p.r)) continue;
    p.dead = true;
    scene.burst(p.x, p.y, p.r + 8, PALE);
  }
  const cut = scene.terrain.erase(a, b, B);
  if (cut) {
    scene.stage.showHoles();
    scene.blood = scene.blood.filter((q) => gapTo(q, a, b) > B.pit * 0.6);
    for (const g of scene.fighters) if (g.kw?.traps.length) g.kw.traps = g.kw.traps.filter((t) => gapTo(t, a, b) > B.half + 20);
    sfx(scene, 'erase_ground', cut.x);
    scene.puff(cut.x, cut.y - 4, 7);
  }
  scene.cameras.main.shake(rush ? 60 : 140, rush ? 0.004 : 0.008);
  // Ếch, rễ của Giorno: dội lại nguyên cú quẹt, sinh vật không sao
  if (strikeLife(scene, f, now) && f.attack !== atk) return;
  const { touched, body } = zoneHit(scene, o, zone, now);
  if (!caged && !touched && !body) return;
  if (touched && !body) scene.hitStand(o, touched, now);
  dropBike(o); // xe máy biến mất, không nổ
  if (rush) {
    // Cú giữa loạt: đòn nhẹ, họ khựng lại; trúng đủ limb cú thì mất một tay hay chân; cú cuối hất văng
    const last = atk.beat >= atk.hits - 1;
    atk.got += 1;
    const cut = atk.got === atk.limb;
    punchImpact(scene, { x: o.x, y: o.torso.position.y - 10, from: a }, last || cut ? 1.4 : 0.7, PALE);
    scene.applyHit(f, o, { damage: atk.damage, knock: last ? atk.knock : 0, special: true, light: !last, chain: !last, flurry: !last, quiet: !last, erase: cut, dir: atk.dir, aim: { ...atk.aim }, ...(last && { sound: 'erase_hit' }) }, now);
    if (cut) scene.uiFlash(PALE);
    return;
  }
  punchImpact(scene, { x: o.x, y: o.torso.position.y - 10, from: a }, 1.7, PALE);
  scene.applyHit(f, o, { damage: atk.damage, knock: atk.knock, special: true, erase: true, dir: atk.dir, aim: { ...atk.aim }, sound: 'erase_hit' }, now);
  scene.hitstop(170);
  scene.uiFlash(PALE);
  scene.popText(f, 'ERASED!', '#9fd8ff');
}

// Đi từ chỗ from theo hướng u, xa nhất far, dừng ngay trước vật đặc (đồ vật, tường, vách đất, mép map). Trả về độ dời { dx, dy }, chân luôn ở trên mặt đất
export function clearRun(scene, from, u, far) {
  const t = scene.terrain;
  const { left, right, top } = scene.matter.world.walls;
  const [lo, hi, roof] = [(left?.bounds.max.x ?? 0) + 30, (right?.bounds.min.x ?? scene.worldW) - 30, (top?.bounds.max.y ?? -1e9) + 70];
  const inside = (p, x, y) => Math.abs(x - p.x) < p.w / 2 + 14 && y + 40 > p.y && y - 46 < p.y + (p.solid ? 158 : p.thick);
  const solid = t.plats.filter((p) => (t.isSolid(p) || (p.active && p.solid)) && !inside(p, from.x, from.y)); // đang đứng trước đồ vật nào thì vật đó không chặn
  const sinkAt = (x, y) => y + FEET - Math.min(t.h(x - 16), t.h(x), t.h(x + 16));
  let at = { x: from.x, y: from.y };
  for (let d = 10; d <= far; d += 10) {
    const [x, y] = [from.x + u.x * d, from.y + u.y * d];
    if (x < lo || x > hi || y < roof || sinkAt(x, y) > 60 || solid.some((p) => inside(p, x, y))) break;
    at = { x, y };
  }
  return { dx: at.x - from.x, dy: at.y - from.y - Math.max(0, sinkAt(at.x, at.y)) };
}

// Dời hẳn một người sang chỗ khác: hết đà, hết đang bay
export function carry(o, dx, dy) {
  o.shift(dx, dy);
  o.launch(0, 0);
  Object.assign(o, { flyFrom: 0, flyGo: false, stickFrom: 0, flyArc: false, flyWall: 0, climbUntil: 0, slamUntil: 0 });
}

// Vật bay nằm trên đường quẹt a → b lao vào Okuyasu, đau thêm
function yankShots(scene, f, a, b) {
  const B = TUNE.space;
  const T = f.torso.position;
  let n = 0;
  for (const p of scene.projectiles) {
    if (p.dead || gapTo(p, a, b) > B.half + p.r) continue;
    const u = unit(T.x - p.x, T.y - 10 - p.y);
    const v = Math.max(B.shot, Math.hypot(p.vx, p.vy));
    n += 1;
    if (p.kind === 'bike') {
      Object.assign(p, { dir: Math.sign(u.x) || 1, vx: (Math.sign(u.x) || 1) * v, damage: Math.round(p.damage * B.hurt) });
      continue;
    }
    claim(p); // hết là vật Kraft Work đang gõ
    Object.assign(p, {
      owner: f.opponent, pinned: false, falling: false, rain: false, call: false, end: '', harmless: false, stopAt: null, gravity: 0,
      vx: u.x * v, vy: u.y * v, dir: Math.sign(u.x) || 1, damage: Math.round(p.damage * B.hurt),
    });
  }
  if (n) scene.popText(f, 'OH NO!', '#ff9a7a');
}

// Khoảng trống bị nuốt mất: vết rách treo trước tay The Hand rồi khép lại, vệt lục lao từ from tới to (src/rift.js)
function closeGap(scene, f, from, to) {
  playRift(scene, riftOf(f), from, to, 56);
}
// Vết rách nằm ở đâu lúc này: ngay trên đường tay The Hand vừa quẹt
function riftOf(f, pose = f.standPose(f.scene.now)) {
  const side = pose.face;
  return { kind: f.attack.oku === 'warp' ? 'bowl' : 'claw', at: { x: pose.neck.x + side * 4, y: pose.neck.y + 8 }, side, tilt: tiltOf(f.attack.aim, side) };
}

function pull(scene, f, now) {
  const B = TUNE.space;
  const o = f.opponent;
  const [a, b] = lineOf(f, B.range);
  sfx(scene, 'space_swipe', f.x);
  yankShots(scene, f, a, b);
  const O = o.torso.position;
  if (scene.over || now < o.iframeUntil || jailed(o) || o.frozenUntil || !strike(scene, o, spaceFrom(a, f.attack.aim, B), b, B.half, now, 'range').body) return closeGap(scene, f, b, a);
  const { aim } = f.attack;
  const goal = { x: a.x + aim.x * B.land, y: a.y + 10 + aim.y * B.land };
  const far = Math.hypot(goal.x - O.x, goal.y - O.y);
  const from = { x: O.x, y: O.y };
  const near = Math.hypot(O.x - a.x, O.y - a.y) <= B.land; // đã ở sát rồi
  const { dx, dy } = near ? { dx: 0, dy: 0 } : clearRun(scene, from, unit(goal.x - O.x, goal.y - O.y), far);
  o.releaseGrip();
  if (o.heldBy) o.heldBy.releaseGrip();
  dropBike(o);
  carry(o, dx, dy);
  if (!standsFirm(o, { damage: 1 }) && !erasing(o, now)) {
    o.dropTapShot();
    o.cancelDraw();
    o.attack = null;
    o.stunUntil = Math.min(o.stunUntil, now);
    o.staggerUntil = now + B.stagger;
  }
  closeGap(scene, f, from, { x: from.x + dx, y: from.y + dy });
  scene.cameras.main.shake(110, 0.007);
  scene.hitstop(60);
  scene.popText(o, 'PULLED!', '#9fd8ff');
}

function warp(scene, f, now) {
  const B = TUNE.space;
  const [a, b] = lineOf(f, B.range);
  const near = spaceFrom(a, f.attack.aim, B);
  showReach(scene, { seg: [near.x, near.y, b.x, b.y, B.half], k: 'range' });
  sfx(scene, 'space_swipe', f.x);
  const T = f.torso.position;
  const from = { x: T.x, y: T.y };
  const { dx, dy } = clearRun(scene, from, f.attack.aim, B.range);
  const cut = riftOf(f); // vết rách ở chỗ cũ, trước khi rời đi
  carry(f, dx, dy);
  f.looseUntil = now + 250; // vừa tới nơi: chưa va vào người đối thủ
  yankShots(scene, f, a, b);
  // Như lúc đuổi Red Hot Chili Pepper: vết rách khép lại ở chỗ cũ, người hiện ra cái phụt ở chỗ mới
  playRift(scene, cut);
  playPop(scene, () => f.torso.position);
  scene.puff(from.x, f.floorY - dy, 4);
  scene.hitstop(50);
}

// ---------- Stomp Rush ----------
const FADE = 180; // The Hand mờ hẳn trong bấy lâu (ms): hết đòn mới mờ thì nó nhảy ra trước mặt
function startStomp(f, now) {
  const B = TUNE.stomp;
  const aim = aimOf(f);
  const dir = sideOf(f, aim);
  const start = now + B.windup;
  f.face = dir;
  f.attack = {
    oku: 'stomp', phase: 'punch', aim, vec: aim, dir, no: ++f.punchNo, start, until: start + B.active, end: start + B.active + B.lag, windup: B.windup, fist: null,
    arm: armLeft(f, dir > 0 ? 'R' : 'L'), special: true, armless: armsOf(f) === 0, damage: B.punch, knock: B.push, t0: 0, beat: 0, last: now, hx: 0, hy: 0, spin: 0,
  };
  f.acting = true;
  f.cooldownUntil = f.busyUntil = f.rootUntil = f.attack.end;
  f.standUntil = f.attack.end - FADE;
}

// Okuyasu tự đấm nên The Hand đứng sau lưng, không che cú đấm (người dùng chốt 2026-12-28)
const backOf = (f) => ({ x: f.torso.position.x - f.attack.dir * 68, y: f.torso.position.y - 36 });

function finishStomp(f, now) {
  const { lag } = TUNE.stomp;
  Object.assign(f.attack, { until: now, end: now + lag, phase: 'back', t0: now - f.attack.start });
  f.busyUntil = f.rootUntil = f.cooldownUntil = now + lag;
  f.standUntil = now + lag * 0.6;
}

function stepStomp(scene, f, now) {
  const B = TUNE.stomp;
  const atk = f.attack;
  const o = f.opponent;
  const dt = Math.max(0, Math.min(50, now - atk.last));
  atk.last = now;
  const enter = (phase) => Object.assign(atk, { phase, t0: now - atk.start });
  const t = now - atk.start - atk.t0;

  if (atk.phase === 'punch') {
    // Okuyasu tự đấm (mất cả hai tay thì húc vai)
    const [a, b] = lineOf(f, B.reach);
    if (!atk.gone) {
      atk.gone = true;
      f.push(atk.aim.x * B.lunge * 0.5, 0);
      sfx(scene, 'punch_swing', f.x);
    }
    if (strikeWalls(scene, f, now) || strikeLife(scene, f, now)) {
      if (f.attack === atk) atk.until = now;
      return;
    }
    // Từ vai Okuyasu tới nắm đấm; bán kính half
    const sh = f.shoulder();
    const { touched, body } = strike(scene, o, { x: sh.x + atk.aim.x * B.half, y: sh.y + atk.aim.y * B.half }, { x: b.x - atk.aim.x * B.half, y: b.y - atk.aim.y * B.half }, B.half, now);
    if (!touched && !body) return;
    if (touched) scene.hitStand(o, touched, now);
    punchImpact(scene, { ...b, from: a }, 1.3, PALE);
    const res = scene.applyHit(f, o, { damage: atk.damage, knock: atk.knock, special: true, armless: atk.armless, dir: atk.dir, aim: unit(atk.aim.x || atk.dir * 0.3, Math.min(atk.aim.y, 0) - 0.55), sound: 'stomp_punch_hit' }, now);
    if (f.attack !== atk) return;
    const at = backOf(f);
    Object.assign(atk, { hx: at.x, hy: at.y });
    atk.arm = null; // từ đây Okuyasu không đánh nữa: map, tường không tính cánh tay này
    atk.damage = 0;
    if (res.iframe || res.redirected || res.stored || res.firm || o.hp <= 0 || jailed(o)) return finishStomp(f, now);
    scene.hitstop(90);
    hold(f, now);
    enter('chase');
    return;
  }

  if (scene.over || o.hp <= 0 || jailed(o) || o.heldBy) return finishStomp(f, now);
  hold(f, now);
  const floor = o.floorY;
  const flat = o.isGrounded() && Math.abs(o.torso.velocity.y) < 3 && !o.stickFrom && floor < FALL_Y;
  if (atk.phase === 'chase') {
    // Còn đang bay, đang dính tường: chưa cử động được tới khi nằm xuống đất
    if (t > B.wait) return finishStomp(f, now);
    o.stunUntil = Math.max(o.stunUntil, now + 90);
    if (t > 140 && flat) {
      sfx(scene, 'thud', o.x);
      scene.puff(o.x, floor - 2, 5);
      enter('go');
    }
  } else if (now >= o.downUntil) return finishStomp(f, now); // có đòn khác hất họ đi mất
  if (atk.phase !== 'chase') {
    o.downUntil = now + 170;
    o.stunUntil = Math.max(o.stunUntil, now + 170);
  }
  // The Hand lao tới đứng trên người họ
  const to = { x: o.x - atk.dir * 16, y: (atk.phase === 'chase' ? Math.min(o.torso.position.y - 60, floor - NECK) : floor - NECK) };
  const d = Math.hypot(to.x - atk.hx, to.y - atk.hy);
  const step = atk.phase === 'chase' ? B.speed * 0.45 : B.speed;
  const k = Math.min(1, ((step * dt) / FRAME) / (d || 1));
  atk.hx += (to.x - atk.hx) * k;
  atk.hy += (to.y - atk.hy) * k;

  if (atk.phase === 'go') {
    if (d < 24 || t > 900) enter('stomp');
  } else if (atk.phase === 'stomp') {
    const gap = B.ms / B.hits;
    if (t < (atk.beat + 0.55) * gap) return;
    atk.beat += 1;
    showReach(scene, { c: [o.x, floor - 14, 34], k: 'hit' });
    scene.applyHit(f, o, { damage: B.damage, knock: 0, special: true, light: true, chain: true, legs: true, dir: atk.dir, aim: { x: 0, y: 1 }, ...(isReal('stomp_rush') ? { quiet: true } : { sound: 'stomp' }) }, now); // đã có tiếng cả loạt giẫm (audio/watch.js) thì từng cú im
    scene.puff(o.x - atk.dir * 6, floor - 2, 3);
    if (f.attack === atk && atk.beat >= B.hits) enter('kick');
  } else if (atk.phase === 'kick' && t >= B.kickWind) {
    o.downUntil = 0;
    showReach(scene, { c: [o.x, floor - 20, 40], k: 'hit' });
    punchImpact(scene, { x: o.x, y: floor - 26, from: { x: atk.hx, y: atk.hy + 60 } }, 1.7, PALE);
    scene.applyHit(f, o, { damage: B.kick, knock: B.knock, special: true, legs: true, dir: atk.dir, aim: unit(atk.dir * 0.82, -0.57), sound: 'stomp_kick_hit' }, now);
    scene.hitstop(130);
    scene.popText(f, 'GET LOST!', '#9fd8ff');
    if (f.attack === atk) finishStomp(f, now);
  }
}
// Còn đang làm chiêu: giữ cho chiêu chưa hết giờ
function hold(f, now) {
  const { attack: atk } = f;
  atk.until = atk.end = now + 400;
  f.busyUntil = f.rootUntil = f.cooldownUntil = f.standUntil = now + 400;
}

// Erase từ lúc lấy đà tới lúc quẹt xong: vẫn mất máu nhưng không gì cắt được, không bị túm, như Judge của Jotaro (người dùng chốt 2026-12-27)
export const erasing = (f, now) => oku(f) === 'erase' && !f.attack.done && now < f.attack.until;

// Đang giẫm: đòn nhẹ không cắt được chiêu giẫm (Fighter.takeHit)
export const okuFirm = (f, now) => (oku(f) === 'scrub' && now < f.attack.until) || (stomping(f) && now >= f.attack.start && f.attack.phase !== 'punch' && now < f.attack.end); // Erase Rush: từ lúc lấy đà tới cú quẹt cuối

// ---------- Dáng và hình ----------
export const okuOut = (f, now) => swiping(f) ? now < f.attack.end : stomping(f) && f.attack.phase !== 'punch' && now < f.attack.end - FADE;

// Chỗ The Hand đứng (cổ); null: như thường
export function okuBase(f, now) {
  const atk = f.attack;
  if (stomping(f)) return now >= atk.end ? null : atk.phase === 'punch' ? backOf(f) : { x: atk.hx, y: atk.hy };
  if (!okuOut(f, now)) return null;
  const T = f.torso.position;
  const { wind, go, rest } = swipeOf(atk, now);
  const home = { x: T.x + atk.dir * Math.abs(f.standGap) - atk.dir * 12 * wind * (1 - go), y: T.y - 36 };
  const far = atk.oku === 'erase' || atk.oku === 'scrub' ? tuneOf(atk.oku).reach - ARM - 14 : atk.oku === 'pull' ? 22 : 34;
  return mix(home, { x: T.x + atk.aim.x * far, y: T.y - 36 + atk.aim.y * far * 0.6 }, go * rest);
}

// Cú Erase coi như một cú đấm dài từ thân ra hết tầm: các map (cột Super Fly, Love Train, nhân vật truyện) hỏi ở đây
export function okuFist(f, now) {
  const atk = f.attack;
  if (atk.oku === 'scrub') {
    if (now < atk.start || now >= atk.until) return null;
    const { n, k } = strokeOf(atk, now);
    if (k < HIT_AT) return null;
    const [p, q] = lineOf(f, TUNE.scrub.reach);
    return { ...q, from: p, shoulder: p, start: swipeZone(f, TUNE.scrub)[0][0], ext: 1, beat: n };
  }
  if (atk.oku !== 'erase' || now >= atk.until || swipeOf(atk, now).go < HIT_AT) return null;
  const [a, b] = lineOf(f, TUNE.erase.reach);
  return { ...b, from: a, shoulder: a, start: swipeZone(f, TUNE.erase)[0][0], ext: 1 };
}

const RAD = Math.PI / 180;
// Hướng quẹt đổi ra góc (radian, dương là lên) nhìn từ phía side
const tiltOf = (aim, side) => Math.atan2(-aim.y, aim.x * side);
const reachTo = (sh, side, a, len) => ({ x: sh.x + side * Math.cos(a) * len, y: sh.y - Math.sin(a) * len });

export function poseOku(f, pose, x, y, side, now, elbowAt) {
  const atk = f.attack;
  if (stomping(f) ? atk.phase === 'punch' || now >= atk.end : !okuOut(f, now)) return false;
  const put = (s, sh, h) => {
    pose['elbow' + s] = elbowAt(sh, h, ARM / 2 + 1, ARM / 2 + 1, side);
    pose['hand' + s] = h;
  };
  if (atk.oku === 'stomp') {
    poseStomp(f, pose, x, y, side, now, put);
    return true;
  }
  const { wind, go, rest, deg, sway = 0 } = swipeOf(atk, now);
  const coil = wind * (1 - go);
  const shake = atk.oku === 'erase' && now < atk.start ? Math.sin(now / 22) * 1.6 * seg(now, atk.start - 900, atk.start) : 0; // gồng tay
  pose.neck = { x: x + side * (-14 * coil + 20 * go) * rest, y: y + (4 * coil + 9 * go + 5 * sway * go) * rest };
  pose.neck.x += side * 6 * sway * go * rest;
  pose.head = { x: pose.neck.x + side * (4 * go - 3 * coil) * rest, y: pose.neck.y - 23 };
  pose.hip = { x: x - side * (4 * go) * rest, y: y + 58 };
  standLegs(pose, side, Math.max(wind, go) * rest, [24, 22], [30, 52], [-16, 26], [-42, 50]);
  const sh = { x: pose.neck.x + side * 4, y: pose.neck.y + 8 };
  const a = tiltOf(atk.aim, side);
  const hand = reachTo(sh, side, a + deg * RAD, ARM);
  hand.y += shake;
  put('R', sh, mix(pose.handR, hand, wind * rest));
  // Tay trái: chìa ra trước ngắm lúc co tay, quẹt xong thì vung ra sau giữ thăng bằng
  const back = atk.oku === 'scrub' ? { x: sh.x + side * (12 - 5 * sway), y: sh.y + 32 } : { x: sh.x - side * 32, y: sh.y + 26 }; // Erase Rush: tay trái thu sát người
  put('L', sh, mix(pose.handL, mix({ x: sh.x + side * 34, y: sh.y + 14 }, back, go), wind * rest));
  pose.palm = wind > 0.5 && rest > 0.3;
  return true;
}

function poseStomp(f, pose, x, y, side, now, put) {
  const B = TUNE.stomp;
  const { phase, start, t0 } = f.attack;
  const t = now - start - t0;
  const front = side > 0 ? 'R' : 'L';
  const back = front === 'R' ? 'L' : 'R';
  const leg = (s, kx, ky, fx, fy) => {
    pose['knee' + s] = { x: pose.hip.x + side * kx, y: pose.hip.y + ky };
    pose['foot' + s] = { x: pose.hip.x + side * fx, y: pose.hip.y + fy };
  };
  const arms = (hx, hy, bx, by) => {
    const sh = { x: pose.neck.x + side * 4, y: pose.neck.y + 8 };
    put(front, sh, { x: sh.x + side * hx, y: sh.y + hy });
    put(back, sh, { x: sh.x + side * bx, y: sh.y + by });
  };
  const lean = (n, h) => {
    pose.neck = { x: x + side * n, y: y + 3 };
    pose.head = { x: pose.neck.x + side * h, y: pose.neck.y - 22 };
    pose.hip = { x: x - side * 3, y: y + 57 };
  };
  if (phase === 'stomp') {
    // Nhấc gối cao rồi giẫm thẳng xuống, thân nảy theo nhịp
    const p = (t / (B.ms / B.hits)) % 1;
    const up = p < 0.42 ? out3(p / 0.42) : p < 0.55 ? 1 - (p - 0.42) / 0.13 : 0;
    lean(10 + 4 * (1 - up), 6);
    pose.hip.y += 3 * (1 - up);
    leg(front, 22 + 6 * up, 26 - 26 * up, 16 + 10 * up, 52 - 34 * up);
    leg(back, -6, 30, -20, 59);
    arms(24, 24 - 14 * up, -26, 20 + 8 * up);
    return;
  }
  if (phase === 'kick' || phase === 'back') {
    const wind = phase === 'kick' ? out3(seg(t, 0, B.kickWind * 0.7)) : 0;
    const go = phase === 'back' ? 1 - seg(t, B.lag * 0.35, B.lag * 0.7) : out3(seg(t, B.kickWind - 50, B.kickWind));
    lean(8 * wind * (1 - go) - 20 * go, 2 - 4 * go);
    const m = (rest, w, g) => rest + (w - rest) * wind * (1 - go) + (g - rest) * go;
    leg(front, m(6, -20, 30), m(30, 26, 4), m(4, -50, 62), m(59, 34, -8));
    leg(back, 2, 30, -8, 59);
    arms(m(20, 30, -20), m(24, 8, 20), m(-18, -30, 32), m(26, 18, 6));
    return;
  }
  // Đang lao tới: người ngả tới, chân kéo phía sau
  lean(22, 8);
  leg(front, 6, 28, -20, 48);
  leg(back, -14, 26, -44, 38);
  arms(16, 22, -24, 24);
}

// Vệt không gian bị quẹt mất: tay quẹt tới đâu mới hiện tới đó (người dùng chốt), quẹt xong thì tan dần
export function drawScrape(g, f, now, pose) {
  if (!swiping(f) || now >= f.attack.end || !hasLimb(f, 'aR')) return;
  const atk = f.attack;
  if (atk.oku === 'scrub') return drawScrub(g, atk, now, pose);
  if (atk.oku !== 'erase') {
    // Space Pull, Teleport: gel phủ tay phải lúc lấy đà, rồi vết rách mở theo tay. Quẹt xong thì playRift lo phần còn lại
    const { wind, go, rest, deg } = swipeOf(atk, now);
    drawGel(g, pose.handR, wind * rest * (1 - 0.5 * go), now, atk.oku === 'warp' ? 'bowl' : 'claw');
    if (now >= atk.start && !atk.done) drawRift(g, riftOf(f, pose), { to: deg, time: now });
    return;
  }
  if (now < atk.start) return;
  const { deg } = swipeOf(atk, now);
  const alpha = 1 - seg(now, atk.start + TUNE.erase.swing + 60, atk.start + 460);
  if (deg > 57 || alpha <= 0.03) return;
  const side = pose.face;
  const sh = { x: pose.neck.x + side * 4, y: pose.neck.y + 8 };
  const a = tiltOf(atk.aim, side);
  const k = (ARM + 6) / 80;
  begin(g, sh.x, side, alpha);
  ITEMS.okuyasu.scrape(px({ x: sh.x + 46 * k * Math.cos(a), y: sh.y - 46 * k * Math.sin(a) }, a, k), deg);
}

// Erase Rush: mỗi cú quẹt xuống để lại một vệt nhỏ hơn vệt Erase, cũng chỉ hiện tới chỗ tay đã quẹt rồi tan nhanh. Tay vung lên thì không có vệt
function drawScrub(g, atk, now, pose) {
  if (now < atk.start) return;
  const side = pose.face;
  const sh = { x: pose.neck.x + side * 4, y: pose.neck.y + 8 };
  const a = tiltOf(atk.aim, side);
  const k = (ARM - 1) / 80;
  const gap = (atk.until - atk.start) / atk.hits;
  const { n, k: go } = strokeOf(atk, now);
  for (const i of [n - 1, n]) {
    if (i < 0) continue;
    const done = atk.start + (i + DOWN) * gap;
    const alpha = 1 - seg(now, done, done + (i === atk.hits - 1 ? 160 : 32)); // tan hết trước khi tay vung lên; cú cuối tan chậm
    const deg = FROM + (TO - FROM) * (i < n ? 1 : go);
    if (deg > 57 || alpha <= 0.03) continue;
    const tilt = a + skewOf(i) * RAD;
    begin(g, sh.x, side, alpha);
    ITEMS.okuyasu.scrape(px({ x: sh.x + 46 * k * Math.cos(tilt), y: sh.y - 46 * k * Math.sin(tilt) }, tilt, k), deg);
  }
}

// Thế thân Okuyasu: { lean, low, legs, k } như bodyStance (moves/westwood.js)
export function okuStance(f, now) {
  const atk = f.attack;
  if (!atk?.oku || now >= atk.end) return null;
  if (atk.oku === 'stomp') {
    if (atk.phase !== 'punch') return { lean: 0.12, low: 6, legs: [-0.35, 0, 0.3, 0.45], k: 0.25 };
    const wind = seg(now, atk.start - atk.windup, atk.start - 60);
    const out = seg(now, atk.start - 10, atk.start + 60);
    const rest = 1 - seg(now, atk.until + 80, atk.end);
    const m = (w, o) => (w * wind * (1 - out) + o * out) * rest;
    return { lean: m(-0.34, 0.6), low: m(12, 18), legs: [m(-0.45, -0.95), m(-0.05, 0.1), m(0.45, 0.85), m(0.75, 1.1)], k: out > 0 ? 0.7 : 0.35 };
  }
  const { wind, go, rest, sway = 0 } = swipeOf(atk, now);
  if (atk.oku === 'scrub' && f.runDir && now >= atk.start && now < atk.until) return { lean: 0.22 + 0.07 * sway, low: 6, legs: [-0.3, 0.1, 0.35, 0.5], k: 0.08 }; // vừa đi vừa quẹt
  if (now < atk.start && f.runDir) return { lean: -0.18 * wind, low: 4, legs: [-0.2, 0.1, 0.25, 0.4], k: 0.08 }; // vừa đi vừa co tay
  const m = (w, o) => (w * wind * (1 - go) + o * go) * rest;
  return { lean: m(-0.3, atk.oku === 'scrub' ? 0.3 + 0.1 * sway : 0.42), low: m(10, 15), legs: [m(-0.45, -0.8), m(0, 0.1), m(0.42, 0.72), m(0.7, 1)], k: go > 0 ? 0.6 : 0.3 };
}

// Tay Okuyasu: lúc The Hand quẹt thì Okuyasu cũng vung tay phải y hệt; lúc giẫm thì tự đấm rồi chỉ tay
export function okuHand(f, s, now) {
  const atk = f.attack;
  if (!atk?.oku || now >= atk.end) return null;
  const sh = f.shoulder();
  const rest = { x: sh.x + f.face * 8, y: sh.y + 52 };
  if (atk.oku === 'stomp') {
    if (atk.phase !== 'punch') return s === (f.face > 0 ? 'R' : 'L') ? { x: sh.x + f.face * 46, y: sh.y + 14 } : null;
    if (s !== atk.arm) return { x: sh.x + f.face * 16, y: sh.y + 22 };
    const wind = seg(now, atk.start - atk.windup, atk.start - 60);
    const out = seg(now, atk.start - 10, atk.start + 50) * (1 - seg(now, atk.until + 60, atk.end - 60));
    return mix(mix(rest, { x: sh.x - f.face * 32, y: sh.y - 4 }, wind), { x: sh.x + atk.aim.x * 62, y: sh.y + atk.aim.y * 62 }, out);
  }
  // Mọi chiêu quẹt: chỉ The Hand quẹt, Okuyasu không giơ tay theo (người dùng chốt 2026-12-27): hai nắm đấm ghì ngang hông, người chúi tới thì tay kéo ra sau
  const { wind, go, rest: k } = swipeOf(atk, now);
  return mix(rest, { x: sh.x + f.face * ((s === (f.face > 0 ? 'R' : 'L') ? -4 : 16) - 14 * go), y: sh.y + 42 }, wind * k);
}

// ===================== MÁY CẦM OKUYASU =====================
// Mốc: số của chiêu lúc bài đánh dưới đây được viết (2026-12-28). Máy so TUNE với mốc rồi tự đổi cách đánh (src/aitune.js).
// KHÔNG sửa bảng này khi chỉnh TUNE, sửa theo là máy hết biết số đã đổi. Chỉ sửa khi viết lại bài đánh.
// power: tổng sát thương, chiêu làm mất tay chân cộng thêm LIMB
const LIMB = 25; // làm mất một tay hay một chân đáng bằng bấy nhiêu máu
const MARK = {
  basic: { power: 15, windup: 200, lag: 400, reach: 122 },
  rush: { power: 45, windup: 200, lag: 260, reach: 176, range: 135 },
  scrub: { power: 40 + LIMB, windup: 1000, lag: 600 },
  erase: { power: 50 + LIMB, windup: 1000, lag: 600 },
  stomp: { power: 40, windup: 460, lag: 380, reach: 92, range: 95 },
};
const POWER = {
  basic: (B) => B.damage,
  rush: (B) => B.damage * B.hits,
  scrub: (B) => B.damage * B.hits + (B.limb <= B.hits ? LIMB : 0),
  erase: (B) => B.damage + LIMB,
  stomp: (B) => B.punch + B.damage * B.hits + B.kick,
};
const worth = (key) => gain(TUNE[key], POWER[key](TUNE[key]), MARK[key]); // 1: đáng dùng như lúc viết bài đánh
const longer = (key) => TUNE[key].reach - MARK[key].reach; // tay với xa hơn mốc bấy nhiêu
const closeIn = (key) => (TUNE[key].range === MARK[key].range ? Math.max(60, TUNE[key].range + longer(key)) : TUNE[key].range); // vào gần bấy nhiêu thì tung: đi theo reach, trừ khi range đã được chỉnh tay

// Đối thủ còn kẹt tại chỗ bấy lâu (ms): đang hở, hay đang dở một đòn dài
const stuckFor = (foe, now) => Math.max(openFor(foe, now), foe.attack && now < foe.attack.until ? foe.attack.until - now : 0);
// Erase Rush lấy đà cả giây: chỉ quẹt lúc họ còn kẹt đủ lâu, hay đã què nên khó chạy khỏi tầm
const lame = (foe) => foe.lost.some((l) => l === 'lL' || l === 'lR');
const scrubTime = (me, foe, now) => hasLimb(me, 'aR') && (lame(foe) || stuckFor(foe, now) > TUNE.scrub.windup * need(0.4, worth('scrub')));

function okuPlan(me, foe, gap, now) {
  const ready = (i) => me.specialReady(now, i) >= 1;
  const dy = Math.abs(foe.torso.position.y - me.torso.position.y);
  const open = openFor(foe, now);
  const [rush, erase, stomp] = [worth('rush'), worth('erase'), worth('stomp')];
  const slow = TUNE.stomp.windup / MARK.stomp.windup; // co tay lâu hơn thì phải đợi họ hở lâu hơn
  const stompOk = me.sharp ? open > TUNE.stomp.windup * 0.45 : open > 150 * slow || foe.basicReadyAt > now + 700 * slow; // máy base gặp người né giỏi: chỉ đấm mở đầu khi họ còn hở gần đủ lúc co tay
  // Kéo tới rồi đánh tiếp bằng gì: chiêu nào lấy đà kịp lúc họ còn khựng, đáng nhất. Erase lấy đà ngắn lại đủ mức thì cũng thành đòn nối
  const fits = (key) => TUNE[key].windup <= TUNE.space.stagger;
  const next = pick([
    ready(0) && fits('rush') && { slot: 0, gain: rush },
    ready(3) && fits('stomp') && { slot: 3, gain: stomp },
    ready(1) && fits('erase') && { slot: 1, gain: erase },
  ]);
  // Đang quẹt Space Pull, Teleport: bấm sẵn sang chiêu đánh tiếp, tới nơi là đánh ngay lúc họ còn khựng
  const kind = oku(me);
  const near = kind === 'pull' || kind === 'warp';
  if (near && now < me.attack.end) return next && { slot: next.slot, odds: 0, close: true };
  if (near && next && now < me.attack.end + 500 && gap < TUNE.space.land + 50 && dy < 90) {
    if (next.slot !== 3) return { slot: next.slot, odds: 0.6, now: true };
    if (!me.sharp || stompOk) return { slot: 3, odds: 0.6, close: true, range: closeIn('stomp') };
  }
  // Các chiêu dùng được lúc này, xếp theo ưu tiên của bài đánh; pick đổi thứ tự khi thông số làm một chiêu đáng hơn hẳn
  const list = [];
  // Erase lấy đà rất lâu nhưng không gì cắt được: lúc họ còn hở đủ lâu, đang mắc kẹt trong một chiêu dài, hay liều lúc giáp mặt
  if (ready(1) && gap < TUNE.erase.reach + 40 && dy < 130) {
    const stuck = foe.attack && now < foe.attack.until ? foe.attack.until - now : 0;
    const need = Math.min(0.9, 0.55 / Math.sqrt(erase)); // càng đáng thì càng dám liều lúc họ hở ngắn
    if (Math.max(open, stuck) > TUNE.erase.windup * need) list.push({ slot: 1, odds: 0.35, gain: erase, now: true, slow: true });
    else if (gap < TUNE.erase.reach - 20 && !foe.attack) list.push({ slot: 1, odds: me.sharp ? 0.006 : 0.012, gain: erase, now: true, slow: true });
  }
  // Ô 1: Hand Rush hay Erase Rush (ai.hold chọn), tính theo cái đáng hơn
  if (ready(0)) {
    const first = hasLimb(me, 'aR') ? Math.max(rush, worth('scrub')) : rush;
    if (gap < TUNE.scrub.reach + 30 && dy < 100 && scrubTime(me, foe, now)) list.push({ slot: 0, odds: 0.3, gain: first, now: true });
    else if (me.sharp && gap < 200 + longer('rush')) {
      if (sureRush(me, foe, TUNE.rush)) list.push({ slot: 0, odds: 0.5, gain: first, now: true });
    } else if (gap < 190 + longer('rush') && dy < 80) list.push({ slot: 0, odds: 0.1, gain: first, close: true, range: closeIn('rush') }); // chọn xong thì tự bước vào cho vừa tầm
  }
  // Stomp Rush phải sát người: xông vào lúc họ hở hay vừa đánh xong
  if (ready(3) && gap < 190 + longer('stomp') && dy < 60 && foe.isGrounded() && stompOk) list.push({ slot: 3, odds: 0.1, gain: stomp, close: true, range: closeIn('stomp') });
  // Kéo họ tới rồi đánh ngay lúc còn khựng: phải có đòn để đánh tiếp
  const jab = me.basicReadyAt < now + 500;
  if (ready(2) && gap > TUNE.space.land + 60 && gap < TUNE.space.range - 30 && dy < 220 && (ready(0) || ready(3) || jab)) {
    const pull = next ? next.gain : jab && fits('basic') ? worth('basic') : 0.2; // không đòn nào kịp lúc họ khựng: ít kéo
    list.push({ slot: 2, odds: 0.05, gain: pull, now: true });
  }
  const best = pick(list);
  if (!best) return null;
  if (me.basicReady(now) >= 1 && gap < basicAt() && worth('basic') > best.gain * 1.25) return null; // đấm thường giờ đáng hơn hẳn: để đấm trước
  return { ...best, odds: best.odds * best.gain };
}

// Vào gần bấy nhiêu thì đánh thường
const basicAt = () => Math.max(60, 190 + longer('basic'));

// Đang rơi vực: dịch chuyển về chỗ có đất
function okuRescue(me, now, scene) {
  const t = scene.terrain;
  const { x, y } = me.torso.position;
  if (scene.stop || me.torso.velocity.y < 2 || y < 380 || !t.isPit(x) || t.platUnder(me, x, y + FEET) || me.isStunned(now) || me.specialReady(now, 2) < 1) return null;
  return { slot: 2, aim: unit(t.safeX(x) - x, -220) };
}

const ai = {
  plan: okuPlan,
  basicAt,
  temper: (me) => ({ think: 1.4, wait: 0.8, dodge: 0.8, cast: me.hp < me.maxHp * 0.4 ? 1.5 : 1.1 }), // nóng nảy, nghĩ chậm, thích lao vào đánh
  rescue: okuRescue,
  aim: (me, foe, now, out) => (out.special && me.slot === 2 && !me.scene.terrain.isPit(me.x) ? leadShot(me, foe, 200, TUNE.space.windup) : undefined),
  blocksShots: (me, foe, now) => oku(me) === 'scrub' && now >= me.attack.start && now < me.attack.until && (foe.x - me.x) * me.attack.aim.x + (foe.torso.position.y - me.torso.position.y) * me.attack.aim.y > 0, // Erase Rush xoá hết đạn phía trước: đừng bắn vào
  channeling: (me, now) => swiping(me) && now < (oku(me) === 'scrub' ? me.attack.until : me.attack.start), // lấy đà: xoay theo đối thủ
  // Giữ nút là Teleport: đang rơi vực, hay đối thủ ở tít xa thì hiện ra sau lưng họ
  // Ô 1 giữ nút là Erase Rush: đối thủ còn đủ tay chân thì hay dùng, để làm họ què
  hold: (me, foe, now) => (me.slot === 0 ? scrubTime(me, foe, now) && Math.random() < lean(foe.lost.length ? 0.5 : 0.8, worth('scrub') / worth('rush')) : me.slot === 2 && (me.scene.terrain.isPit(me.x) || (Math.abs(foe.x - me.x) > TUNE.space.range * 0.7 && Math.random() < 0.5))),
  // Người khác dè chừng Okuyasu
  danger(f, now) {
    const atk = f.attack;
    if (!atk?.oku || now >= atk.until) return null;
    if (atk.oku === 'erase' || atk.oku === 'scrub') return { key: `e${atk.no}`, far: tuneOf(atk.oku).reach + 90 }; // giơ tay phải: chạy khỏi tầm
    return atk.oku === 'pull' && now < atk.start ? { key: `p${atk.no}`, leap: atk.start - 150 } : null; // nhảy khỏi đường quẹt
  },
  attack: (atk) => (atk.oku === 'pull' || atk.oku === 'warp' ? { slip: false, touch: false, dodge: 0 } : atk.oku === 'stomp' && atk.phase !== 'punch' ? { touch: false, dodge: 0 } : null),
  holdLeft: (f, o) => (stomping(f) && f.opponent.seat === o.seat && !['punch', 'back'].includes(f.attack.phase) ? 400 : 0),
};

// ===================== KHAI BÁO NHÂN VẬT =====================
// Stand cận chiến, ít đòn nhưng rất nặng; quẹt trúng thì đối thủ què cả trận, hụt thì hở lâu.
// Dáng đi, chạy (src/gait.js): bước rộng nghênh ngang, vai lắc; chạy thì cúi đầu cắm cổ
const GAIT = {
  walk: { width: 100, duty: 0.5, glide: 1.3, lift: 9, low: 8, bob: 4, lean: -0.03, roll: 0.07, head: 0.04, main: [0, 0.3, 0.18, 0.1], off: [0, 0.3, 0.18, 0.1] },
  run: { width: 98, duty: 0.37, glide: 1, lift: 24, low: 10, bob: 5, lean: 0.24, roll: 0.05, head: 0.08, main: [0, 0.7, 0.26, 0.16], off: [0, 0.7, 0.26, 0.16] },
};
const lasts = (B) => B.windup + B.swing + B.lag;

const okuyasu = {
  id: 'okuyasu',
  tune: TUNE, // số liệu ở đầu file; trang design/chinh-so.html đọc và ghi khối này
  ai,
  name: 'Okuyasu Nijimura',
  stand: 'The Hand',
  standColor: 0x7fb4ff,
  gait: GAIT,
  standMelee: true,
  strike: { word: 'ORAA!', voice: 'oku', css: '#bfe0ff', tint: PALE }, // tiếng hô và màu cú đấm nặng (oraImpact)
  look: { sn: 'okuyasu' }, // hình vẽ trong src/figures/stick/okuyasu.js
  standLook: { sn: 'hand', aura: [0x3f7bff, 0xe4f1ff, 0x9cc4ff] },
  basic: TUNE.basic,
  // Đứng yên mà đánh thường thì trúng người cách bấy nhiêu: 210 đo lúc tầm bằng mốc, chỉnh basic.reach thì tự dài ngắn theo
  get basicSpan() {
    return 210 + longer('basic');
  },
  habits: { space: 0.2, wait: 0.5, punish: 1, think: 170 }, // nết của máy base: cứ lao vào
  specials: [
    tuned(TUNE.rush, {
      name: 'Hand Rush / Erase Rush', // bấm / giữ
      blocks: true, // loạt đấm chặn được vật bay: máy dùng để đỡ (src/comparry.js)
      hold: { ms: () => TUNE.scrub.hold, can: (f) => hasLimb(f, 'aR') }, // mất tay phải: giữ vẫn ra Hand Rush
      get duration() {
        const B = TUNE.rush;
        return B.windup + B.ms + B.lag;
      },
      run: (f, opp, now) => (takeHold(f) ? startScrub(f, now) : startFlurry(f, now, TUNE.rush, FISTS)),
    }),
    tuned(TUNE.erase, {
      name: 'Erase',
      get duration() {
        return lasts(TUNE.erase);
      },
      run: (f, opp, now) => startSwipe(f, now, 'erase'),
    }),
    tuned(TUNE.space, {
      name: 'Space Pull / Teleport', // bấm / giữ
      hold: { ms: () => TUNE.space.hold },
      get duration() {
        return lasts(TUNE.space);
      },
      run: (f, opp, now) => {
        const warp = takeHold(f);
        startSwipe(f, now, warp ? 'warp' : 'pull');
        if (warp) f.startCooldown(now, f.slot, TUNE.space.warpCooldown);
      },
    }),
    tuned(TUNE.stomp, {
      name: 'Stomp Rush',
      get duration() {
        const B = TUNE.stomp;
        return B.windup + B.active + B.lag;
      },
      run: (f, opp, now) => startStomp(f, now),
    }),
  ],
};

export default okuyasu;
