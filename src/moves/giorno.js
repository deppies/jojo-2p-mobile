// Cơ chế riêng của Giorno (Gold Experience): sinh vật dội đòn (ếch, rễ, cá piranha, cây, rắn), tách hồn, chữa lành. Luật: design/chi-tiet/giorno.md.
// Dùng chung với Jotaro: USELESS! là ORA! (moves/jotaro.js), Useless Rush là đấm liên hoàn (src/flurry.js).
// Trạng thái là dữ liệu thuần nằm trong f.gio (mọi khoảng thời gian là số ms, không phải mốc giờ) nên Mandom tua lại được:
//   life: mọi sinh vật đang sống, bao nhiêu con cũng được. Con nào cũng có { kind, no, t đã bấy lâu, x, y, hit vừa dội đòn, key đòn vừa tính }, và:
//     'frog'  phase 'chest' (đang bám ngực) | 'loose' (đang nhảy lung tung), t tính lại ở mỗi phase, x, y tâm ếch, vx, vy, face, rest còn ngồi yên bấy lâu
//     'root'  dir, pts [{ x, y }] các điểm trên mặt đất, plat đứng trên bục nào, grow còn đang lao, left còn nằm bấy lâu, sent đã đánh trúng (không có x, y)
//     'fish'  phase 'loose' (giãy dưới đất) | 'bite' (đang gặm: who seat người bị gặm, u, v chỗ bám tính theo thân họ, done đã gặm mấy miếng). Lúc đang bay thì là vật bay kind 'piranha', alive: true
//     'tree'  x, y gốc, plat, left còn đứng bấy lâu, got: seat những người đã bị hất
//     'snake' x, y chỗ bụng chạm đất, vx, vy, air, face, left, wait bấy lâu nữa mới cắn được, act 'born' | 'crawl' | 'bite', b đã ở act này bấy lâu, tall chồm cao, sent đã cắn trúng
//   off: rễ, cây đang được cất đi vì đang tính trong khung trọng lực khác (hideLife)
//   husks: xác rễ đang héo, như root và dry đã héo bấy lâu, x héo lan từ chỗ nào
//   wait { fish, tree, snake }: ba chiêu giữ nút hồi riêng, còn bấy lâu; full: cả lượt hồi đó dài bấy lâu; pick: chiêu giữ nút máy muốn tung
//   soul { t, left, x, y, vx, vy, push hướng đối thủ đang lái, face }: linh hồn của ĐỐI THỦ, đang ở ngoài xác
//   press đang giữ nút ở ô 4 bấy lâu (ms), -1: không giữ; want 'sense' | 'heal': bấm hay giữ; healed: Self Heal đã hồi được bao nhiêu, healing: đang hồi dở, patient: seat của người được hồi (mình hay đồng đội); limbs: lúc bắt đầu hồi thiếu mấy tay chân
// Đòn đang ra nằm trong f.attack.gio: 'root' | 'frog' | 'fish' | 'tree' | 'snake' | 'heal'; cú đấm tách hồn là f.attack.sense.
import { neediest } from '../aimate.js';
import { isFoe, isMate, others, targets, who } from '../sides.js';
import Phaser from 'phaser';
import { tuned } from '../specials.js';
import { showReach } from '../reach.js';
import { hash } from '../barrage.js';
import { squash } from '../blood.js';
import { bodyShape, flames } from '../aura.js';
import { chance } from '../chance.js';
import { flurryZone, gapTo, mix, out3, seg, standLegs, startFlurry, unit } from '../flurry.js';
import { begin } from '../figures/core.js';
import { px } from '../figures/props.js';
import { ITEMS } from '../figures/stick/index.js';
import { F, flat, nP } from '../figures/stick/common.js';
import { TREE_TOP, TREE_WOOD, piranhaAt, snakeAt, treeAt } from '../figures/stick/giornolife.js';
import { takeHold } from '../holdkey.js';
import { TUNE as RULES } from '../rules.js';
import { drawFigure, standingPose } from '../render.js';
import { FALL_Y } from '../terrain.js';
import { stashHit } from '../timestop.js';
import { openFor } from '../aisense.js';
import { lead, sureRush } from '../comsharp.js';
import { gauge, need, weigh } from '../aitune.js';
import { sfx } from '../audio/sfx.js';
import { armsOf, canSpecial, growLimb } from '../limbs.js';
import { isCalled, meteorBlow } from './westwood.js';
import { TUNE as JOSUKE, riding, wallAhead, wallCatch } from './josuke.js';
import { stopping } from './sale.js';

const clamp = Phaser.Math.Clamp;
const ARM = 52; // tay Gold Experience dài bấy nhiêu (Fighter.js STAND_ARM)
const GOLD = 0xffd84a;

// ===================== SỐ LIỆU GIORNO (chỉnh ở đây) =====================
// Đơn vị: ms = mili giây (1000 = 1 giây). damage: máu bị trừ (máu gốc: life.hp trong src/rules.js). knock: lực hất văng.
// Bản dev: gõ TUNE.giorno trong Console để xem và đổi thử ngay trong trận.
export const TUNE = {
  // USELESS! (chiêu thường): Gold Experience co tay lấy đà rồi đấm một cú nặng, trúng thì đánh bay
  basic: {
    kind: 'punch', name: 'USELESS!', ora: true, // kiểu chiêu và tên: đừng đổi
    damage: 12, // trúng người hay Stand của họ
    knock: 18, // lực đánh bay, bay theo hướng đấm
    reach: 122, // cả Stand lao tới, nắm đấm với xa bấy nhiêu tính từ chỗ Stand đứng
    lunge: 12, // Giorno nhoài tới
    windup: 200, // lấy đà (ms)
    active: 200, // nắm đấm có hiệu lực bấy lâu (ms)
    lag: 400, // thu tay (ms)
    cooldown: 2500, // hồi chiêu (ms)
  },
  // Useless Rush: đấm liên hoàn, trúng thì đối thủ choáng tại chỗ, cú cuối đánh bay. Chỉ đòn mạnh cắt được
  rush: {
    cooldown: 8000, // hồi chiêu, tính từ lúc tung (ms)
    range: 135, // máy chỉ tung khi đối thủ trong tầm này
    windup: 200, // lấy đà (ms)
    ms: 2000, // đấm bấy lâu (ms)
    hits: 15, // số cú tính sát thương
    damage: 2.5, // sát thương mỗi cú (15 cú là 37,5)
    knock: 18, // lực hất văng của cú cuối
    reach: 176, // nắm đấm xa nhất với tới bấy nhiêu, tính từ người dùng Stand; bằng hình loạt đấm
    half: 58, // nửa bề rộng mảng nắm đấm ở trước mặt Stand; bằng hình loạt đấm
    walk: 0.3, // lúc đấm: tốc độ đi nhân với số này
    turn: 400, // đẩy joystick lúc đang đấm: loạt đấm xoay theo nhanh bấy nhiêu (độ mỗi giây); cú cuối thì chốt hướng
    lag: 260, // thu tay (ms)
  },
  // Piranha Toss (giữ nút ở ô 1): cài áo thành cá piranha, Giorno ném thẳng theo joystick. Trúng thì bám vào gặm dần, không gỡ được; trượt thì rơi xuống giãy, ai chạm vào thì bị cắn
  fish: {
    cooldown: 16000, // hồi chiêu, hồi riêng với Useless Rush, tính từ lúc tung (ms)
    hold: 260, // giữ nút bấy lâu mới là Piranha Toss, thả sớm hơn là Useless Rush (ms)
    range: 640, // máy chỉ tung khi đối thủ trong tầm này
    windup: 340, // lấy đà: biến cài áo thành cá, giơ tay (ms)
    speed: 24, // cá bay mỗi khung hình bấy nhiêu điểm
    far: 950, // bay xa bấy nhiêu mà chưa trúng ai thì rơi xuống
    size: 15, // bán kính vùng cắn trúng, và vùng bị đánh trúng của cá
    damage: 15, // tổng sát thương lúc gặm
    bites: 10, // chia thành mấy miếng
    ms: 5000, // gặm bấy lâu (ms)
    flop: 4000, // trượt thì giãy dưới đất bấy lâu rồi chết (ms)
    hop: 13, // lúc giãy quẫy mình bật lên mạnh nhất bấy nhiêu (nhảy thường là move.jump trong Luật chung); thấp quá thì đấm ngang không chạm tới, không dội được
    lag: 260, // thu tay (ms)
  },
  // Root Surge: Gold Experience chạm đất, rễ mọc ra rồi lao trên mặt đất sang trái hay phải. Nhảy là né được. Rễ nằm lại một lúc, đánh vào thì bị dội đòn
  root: {
    cooldown: 10000, // hồi chiêu, tính từ lúc tung (ms)
    range: 430, // máy chỉ tung khi đối thủ trong tầm này
    windup: 380, // lấy đà: cúi xuống chạm đất (ms)
    damage: 20, // sát thương
    knock: 19, // lực đánh bay
    speed: 13, // rễ lao mỗi khung hình bấy nhiêu điểm
    length: 450, // rễ mọc dài tối đa
    high: 44, // rễ cao bấy nhiêu so với mặt đất, nhảy cao hơn là né được
    ms: 10000, // rễ nằm trên đất bấy lâu, tính từ lúc mọc (ms)
    lag: 260, // thu tay (ms)
  },
  // Tree of Life (giữ nút ở ô 2): cây trồi lên dưới chân, hất Giorno lên cao, hất văng kẻ đứng sát. Cây đứng lại chặn và dội vật bay, người thì đi xuyên qua được
  tree: {
    cooldown: 12000, // hồi chiêu, hồi riêng với Root Surge, tính từ lúc tung (ms)
    hold: 260, // giữ nút bấy lâu mới là Tree of Life, thả sớm hơn là Root Surge (ms)
    range: 90, // máy chỉ tung để hất văng khi đối thủ trong tầm này
    windup: 380, // lấy đà: hai tay nện xuống đất (ms)
    damage: 20, // sát thương cho kẻ đứng sát
    knock: 19, // lực hất văng
    near: 48, // đứng cách thân cây bấy nhiêu là bị hất
    lift: 39, // lực hất Giorno lên (nhảy thường là move.jump trong Luật chung)
    ms: 10000, // cây đứng bấy lâu (ms)
    lag: 240, // thu tay (ms)
  },
  // Life Giver: ếch bám trước ngực, dội mọi đòn từ phía trước, rồi nhảy xuống đất nhảy lung tung. Ai đánh trúng nó thì tự chịu đòn đó
  frog: {
    cooldown: 12000, // hồi chiêu, tính từ lúc tung (ms)
    range: 2000, // máy chỉ tung khi đối thủ trong tầm này
    windup: 260, // lấy đà: Gold Experience chạm vào ngực áo (ms)
    cling: 2000, // bám trước ngực bấy lâu (ms)
    ms: 20000, // sống bấy lâu tính từ lúc nhảy xuống (ms)
    size: 22, // bán kính vùng bị đánh trúng của ếch
    hop: 18, // lực nhảy lên
    far: 6, // mỗi khung hình bay ngang tối đa bấy nhiêu điểm lúc nhảy
    lag: 160, // thu tay (ms)
  },
  // Cold Blood (giữ nút ở ô 3): viên gạch thành rắn, tự bò tới đối thủ rồi cắn, lát sau cắn lại. Nhảy qua thì né được, nhưng nó chồm lên cắn được người nhảy thấp
  snake: {
    cooldown: 22000, // hồi chiêu, hồi riêng với Life Giver, tính từ lúc tung (ms)
    hold: 260, // giữ nút bấy lâu mới là Cold Blood, thả sớm hơn là Life Giver (ms)
    range: 900, // máy chỉ tung khi đối thủ trong tầm này
    windup: 420, // lấy đà: úp viên gạch xuống đất (ms)
    born: 260, // gạch hoá thành rắn trong bấy lâu (ms)
    ms: 10000, // rắn sống bấy lâu (ms)
    speed: 4.6, // bò mỗi khung hình bấy nhiêu điểm (tốc độ chạy là move.run trong Luật chung)
    damage: 8, // sát thương mỗi lần cắn
    reach: 46, // cắn tới trước bấy nhiêu tính từ giữa thân
    high: 62, // chồm lên cắn cao bấy nhiêu so với mặt đất, nhảy cao hơn là né được
    rise: 220, // lấy đà cắn: rụt lại, ngóc đầu (ms)
    snap: 110, // cú cắn có hiệu lực bấy lâu (ms)
    back: 260, // cắn xong thu mình bấy lâu (ms)
    again: 2000, // cắn trúng rồi thì bấy lâu sau mới cắn lại (ms)
    miss: 500, // cắn trượt thì bấy lâu sau cắn tiếp (ms)
    lag: 240, // thu tay (ms)
  },
  // Sensory Overload (bấm rồi thả nút): cú đấm tách hồn. Xác đứng im cho tới lúc hồn về, đối thủ chỉ lái được linh hồn
  sense: {
    cooldown: 12000, // hồi chiêu của ô 4 sau khi tung Sensory Overload, tính từ lúc tung (ms)
    range: 170, // máy chỉ tung khi đối thủ trong tầm này
    windup: 500, // lấy đà (ms)
    damage: 8, // sát thương
    reach: 220, // nắm đấm với xa bấy nhiêu tính từ chỗ Stand đứng
    active: 200, // nắm đấm có hiệu lực bấy lâu (ms)
    lag: 340, // thu tay (ms)
    ms: 2000, // tách hồn bấy lâu (ms)
    speed: 15, // linh hồn bay mỗi khung hình bấy nhiêu điểm (tốc độ chạy là move.run trong Luật chung)
  },
  // Self Heal (giữ nút ở cùng ô): đứng yên chữa lành. Thả tay vẫn chữa tới hết, bị đánh thì dừng
  heal: {
    hold: 260, // giữ nút bấy lâu thì thành Self Heal, thả sớm hơn là Sensory Overload (ms)
    cooldown: 15000, // hồi chiêu của ô 4 sau khi tung Self Heal, tính từ lúc tung (ms)
    hp: 50, // hồi tổng cộng bấy nhiêu máu
    near: 130, // TEAM BATTLE: đồng đội đứng yên trong khoảng này thì chữa cho họ thay vì cho mình (px)
    windup: 200, // lấy đà (ms)
    ms: 2000, // đứng yên chữa bấy lâu (ms)
    lag: 160, // thu tay (ms)
  },
};
// ======================================================================

const SLOT = { rush: 0, root: 1, frog: 2, hand: 3 }; // thứ tự ô chiêu
// Chỉ để vẽ
const FISTS = { fist: 0xf0cf5a, dark: 0xa9791f, cuff: 0xc9792c, light: 0xfff2b8, glow: GOLD };
const AURA = [0xffc21e, 0xfffbd0, 0xffe57a]; // aura vàng của linh hồn
const FROG = 1.35; // ếch vẽ to bấy nhiêu lần
const STEP = 15; // các điểm của rễ cách nhau bấy nhiêu
const WITHER = 4200; // rễ chết rồi héo úa dần trong bấy lâu (ms), chỉ để nhìn
const HOME = 280; // linh hồn bay về xác trong bấy lâu cuối
const FRAME = 1000 / 60;

// ---------- Trạng thái ----------
export function newGiorno(f) {
  f.gio = f.char.id === 'giorno' ? { life: [], off: [], husks: [], wait: { fish: 0, tree: 0, snake: 0 }, full: { fish: 1, tree: 1, snake: 1 }, pick: '', soul: null, press: -1, want: '', healed: 0, healing: false, patient: -1, limbs: 0, no: 0 } : null;
}
export const saveGiorno = (f) => (f.gio ? structuredClone(f.gio) : null);
export function loadGiorno(f, s) {
  if (f.gio) f.gio = structuredClone(s);
}
// ---------- Danh sách sinh vật ----------
const born = (f, kind, more) => {
  const q = { kind, no: ++f.gio.no, t: 0, hit: 0, key: '', ...more };
  f.gio.life.push(q);
  return q;
};
const drop = (f, q) => { f.gio.life = f.gio.life.filter((o) => o !== q); };
const chestFrog = (f) => f.gio?.life.find((q) => q.phase === 'chest');
// Sinh vật đứng riêng trên map. Cá đang gặm thì dính vào người bị gặm, không tính (struck mới tính)
export const living = (f) => (f.gio ? f.gio.life.filter((q) => q.phase !== 'bite') : []);
// Con cá đang gặm cũng dội đòn của người khác (người dùng chốt 2026-12-29). Đòn của chính người bị gặm thì bỏ qua, không thì họ đấm ra là tự trúng con cá trên người mình
const struck = (g, by) => [...g.gio.life.filter((q) => q.phase !== 'bite' || q.who !== by?.seat), ...flying(g)];
const flying = (f) => f.scene.projectiles.filter((p) => p.alive && p.maker === f && !p.dead);
// Rễ, cây nằm theo mặt chủ nó đang đứng: chỉ có trong khung đó (src/gravity.js)
const ROOTED = { root: true, tree: true };
export function hideLife(f, mine) {
  const { gio } = f;
  if (!gio) return;
  if (mine) {
    gio.life = gio.life.concat(gio.off);
    gio.off = [];
  } else if (gio.life.some((q) => ROOTED[q.kind])) {
    gio.off = gio.off.concat(gio.life.filter((q) => ROOTED[q.kind]));
    gio.life = gio.life.filter((q) => !ROOTED[q.kind]);
  }
}
// Trọng lực đổi chiều: thứ cắm rễ mất hết, con vật thì rơi theo chiều mới
export function uproot(f) {
  if (!f.gio) return;
  Object.assign(f.gio, { life: f.gio.life.filter((q) => !ROOTED[q.kind]), off: [], husks: [] });
  for (const q of f.gio.life) Object.assign(q, { rest: 0, ...(q.kind === 'snake' && { air: true }) });
}
// Những thứ gravity.js phải xoay theo khung. Cá đang gặm thì không: chỗ của nó tính theo thân người bị gặm
export const loose = (f) => (f.gio ? f.gio.life.filter((q) => !ROOTED[q.kind]) : []);
// Hai người tráo xác (GameScene.soulSwap): con cá đang gặm đi theo cái xác
export function swapBites(scene, i, k) {
  for (const f of scene.fighters) for (const q of f.gio?.life || []) if (q.phase === 'bite') q.who = q.who === i ? k : q.who === k ? i : q.who;
}
// Ba chiêu giữ nút hồi riêng (người dùng chốt 2026-12-29): không đụng tới hồi của chiêu bấm cùng ô
const apart = (kind) => ({
  ms: () => TUNE[kind].hold,
  open: (f) => f.gio.wait[kind] <= 0,
  part: (f) => 1 - f.gio.wait[kind] / f.gio.full[kind],
  apart: (f) => {
    f.gio.wait[kind] = TUNE[kind].cooldown * (f.raging ? RULES.special.rageCooldown : 1);
    f.gio.full[kind] = Math.max(1, f.gio.wait[kind]); // đặt hồi chiêu 0 không bị chia cho 0
  },
});
const holdGate = (kind) => (f) => (f.heldWant ? f.gio.wait[kind] <= 0 : undefined);

// Hồn của f đang ở ngoài xác
const keeper = (f) => others(f).find((g) => g.gio?.soul?.who === f.seat); // Giorno nào đang giữ hồn của f
export const soulOut = (f) => !!keeper(f);

const aimOf = (f) => (f.aimInput ? unit(f.aimInput.x, f.aimInput.y) : { x: f.face, y: 0 });
const sideOf = (f, aim) => (Math.abs(aim.x) > 0.3 ? Math.sign(aim.x) : f.face);
const chestOf = (f) => {
  const p = f.pose();
  return mix(p.neck, p.hip, 0.36);
};

// ---------- Nút ở ô 4: bấm hay giữ ----------
// Fighter.update gọi trước khi xử lý phím. Bấm rồi thả: Sensory Overload, ra đòn lúc thả. Giữ: Self Heal. Máy không có nút để giữ (input.hold không có) thì tự chọn trước (gio.want)
export function giornoTick(f, input, now) {
  const { gio } = f;
  if (!gio || !input) return input;
  if (f.heldWant && !input.special && now >= f.specialBuf && f.slot !== SLOT.hand) f.heldWant = false; // giữ nút mà chưa ra được chiêu: thôi, để ô hiện lại đúng hồi của chiêu bấm
  if (f.slot !== SLOT.hand || f.isStunned(now)) {
    gio.press = -1;
    return input;
  }
  if (input.hold === undefined) {
    if (input.special && !gio.want) gio.want = 'sense';
    return input;
  }
  if (input.special && f.specialOpen(now)) Object.assign(gio, { press: 0, want: '' });
  if (gio.press < 0) return input;
  const choose = (want) => {
    gio.press = -1;
    gio.want = want;
    return { ...input, special: true };
  };
  gio.press += f.scene.game.loop.delta || FRAME;
  if (gio.press >= TUNE.heal.hold) return choose('heal');
  if (!input.hold) return choose('sense');
  f.standUntil = Math.max(f.standUntil, now + 90); // Gold Experience hiện ra chờ
  return { ...input, special: false };
}

// Bấm nút lúc cả trận đang khựng (Fighter.bufferInput): chưa biết là bấm hay giữ, đợi giornoTick
export function holdFirst(f, input) {
  if (!f.gio || f.slot !== SLOT.hand || input.hold === undefined || f.gio.want) return false;
  if (f.specialOpen(f.scene.now)) f.gio.press = 0;
  return true;
}

// Xác không còn hồn: đứng im, mọi phím bấm lái linh hồn
export function driveSoul(f, input) {
  const g = keeper(f);
  const s = g.gio.soul;
  if (!input) return input;
  if (f.scene.stop) {
    soulHome(g); // chính họ vừa dừng thời gian: hồn về xác
    return input;
  }
  s.push = input.aim ? { x: input.aim.x, y: input.aim.y } : { x: input.move || 0, y: 0 };
  return { ...input, move: 0, jump: false, drop: false, duck: false, basic: false, special: false, aim: null, dragging: false };
}

// ---------- Ra chiêu ----------
const SIDED = { root: true, fish: true, snake: true }; // ra theo hướng joystick, trái hay phải
function act(f, now, gio, B, root) {
  const aim = aimOf(f);
  const dir = SIDED[gio] ? sideOf(f, aim) : f.face;
  const start = now + B.windup;
  const until = start + (gio === 'heal' ? B.ms : 60);
  f.attack = { aim: gio === 'fish' ? aim : { x: dir, y: 0 }, dir, no: ++f.punchNo, arm: dir > 0 ? 'R' : 'L', start, until, end: until + B.lag, windup: B.windup, fist: null, melee: true, special: true, gio, damage: 0, knock: 0 };
  f.acting = true;
  if (root) f.rootUntil = gio === 'tree' ? start : until + B.lag; // cây đã hất lên thì lái được ngay
  return undefined;
}
// Ô có bản giữ nút: chọn chiêu nào
function either(f, now, tap, kind, root) {
  const held = takeHold(f);
  const key = held ? kind : tap;
  if (held) f.busyUntil = f.standUntil = now + TUNE[kind].windup + 60 + TUNE[kind].lag;
  return act(f, now, key, TUNE[key], held ? root : tap === 'root');
}

function startHand(f, now) {
  const heal = f.gio.want === 'heal';
  f.gio.want = '';
  if (heal) {
    f.gio.healed = 0;
    f.startCooldown(now, SLOT.hand, TUNE.heal.cooldown);
    return act(f, now, 'heal', TUNE.heal, true);
  }
  const B = TUNE.sense;
  const aim = aimOf(f);
  const start = now + B.windup;
  f.attack = {
    aim, dir: sideOf(f, aim), no: ++f.punchNo, arm: f.nextArm, start, until: start + B.active, end: start + B.active + B.lag, windup: B.windup, fist: null,
    melee: true, ora: true, sense: true, special: true, damage: B.damage, knock: 0, light: true, chain: true, reach: B.reach,
    onHit: (o, at) => pullSoul(f, o, at),
  };
  f.nextArm = f.nextArm === 'R' ? 'L' : 'R';
  f.acting = true;
  return undefined;
}

// ---------- Tách hồn ----------
function pullSoul(f, o, now) {
  if (o.hp <= 0 || o.wolf || o.mods.sleep || soulOut(o)) return;
  const { scene } = f;
  o.calm(true); // bỏ dở mọi việc đang làm
  o.basicBuf = o.specialBuf = o.jumpBuf = 0;
  const T = o.torso.position;
  const dir = Math.sign(o.x - f.x) || f.face;
  f.gio.soul = { who: o.seat, t: 0, left: TUNE.sense.ms, x: T.x, y: T.y, vx: dir * 13, vy: -3, push: { x: 0, y: 0 }, face: o.face };
  scene.popText(o, 'SOUL OUT!', '#ffe57a');
  sfx(scene, 'soul_out', o.x);
  scene.burst(T.x, T.y - 10, 34, GOLD);
}
// Hồn về xác. f: chủ của linh hồn (đối thủ của Giorno)
function soulHome(g) {
  const o = who(g.scene, g.gio.soul.who);
  g.gio.soul = null;
  if (!o || o.hp <= 0) return;
  sfx(g.scene, 'soul_back', o.x);
  g.scene.burst(o.x, o.torso.position.y - 10, 24, GOLD);
}
function stepSoul(f, dt) {
  const s = f.gio.soul;
  const o = who(f.scene, s.who);
  s.t += dt;
  s.left -= dt;
  if (s.left <= 0 || o.hp <= 0) return soulHome(f);
  const k = dt / FRAME;
  const T = o.torso.position;
  if (s.left < HOME) {
    // Bị kéo về xác, càng gần hết giờ càng nhanh
    const q = Math.min(1, (0.1 + 0.3 * (1 - s.left / HOME)) * k);
    s.x += (T.x - s.x) * q;
    s.y += (T.y - s.y) * q;
    s.vx *= 0.8;
    s.vy *= 0.8;
    return undefined;
  }
  const v = TUNE.sense.speed;
  s.vx += (s.push.x * v - s.vx) * Math.min(1, 0.16 * k);
  s.vy += (s.push.y * v - s.vy) * Math.min(1, 0.16 * k);
  if (s.push.x) s.face = Math.sign(s.push.x);
  s.x = clamp(s.x + s.vx * k, 30, f.scene.worldW - 30);
  s.y = clamp(s.y + s.vy * k, -300, Math.min(f.scene.terrain.h(s.x), FALL_Y) - 100);
  return undefined;
}

// ---------- Ếch ----------
function giveLife(f) {
  const c = chestOf(f);
  born(f, 'frog', { phase: 'chest', x: c.x + f.face * 16, y: c.y, vx: 0, vy: 0, face: f.face, rest: 0 });
  sfx(f.scene, 'frog_born', f.x);
  f.scene.burst(c.x + f.face * 16, c.y, 22, 0x9dff8a);
}
// aim: hướng cú đấm của chính Giorno làm nó nát; không có thì nó tan lại thành vật
function killFrog(f, q, aim) {
  drop(f, q);
  if (aim) {
    sfx(f.scene, 'frog_squash', q.x);
    squash(f.scene, q.x, q.y, aim.x, aim.y);
    f.scene.cameras?.main.shake(90, 0.005);
    return;
  }
  fade(f, q, 'frog_die');
}
// Hết giờ sống: trở lại thành vật
function fade(f, q, sound) {
  drop(f, q);
  sfx(f.scene, sound, q.x);
  f.scene.burst(q.x, q.y, 18, 0x9dff8a);
  f.scene.puff(q.x, q.y + 6, 2);
}
function stepFrog(f, q, dt) {
  const B = TUNE.frog;
  const t = f.scene.terrain;
  const k = dt / FRAME;
  q.t += dt;
  q.hit = Math.max(0, q.hit - dt);
  if (q.phase === 'chest') {
    const c = chestOf(f);
    Object.assign(q, { x: c.x + f.face * 16, y: c.y, face: f.face });
    if (f.hp <= 0) return killFrog(f, q);
    if (q.t < B.cling) return undefined;
    Object.assign(q, { phase: 'loose', t: 0, vx: f.face * 5, vy: -7 }); // nhảy khỏi ngực
    sfx(f.scene, 'frog_hop', q.x);
    return undefined;
  }
  if (q.t >= B.ms) return killFrog(f, q);
  showReach(f.scene, { c: [q.x, q.y, B.size], k: 'trap' });
  const low = 8 * FROG; // từ tâm ếch xuống tới chân
  if (q.rest > 0) {
    const p = t.platUnder(null, q.x, q.y + low - 4);
    if (p && Math.abs(p.y - q.y - low) < 14) {
      q.x += p.dx;
      q.y = p.y - low;
    } else if (t.solidTop(q.x, q.y) - q.y - low > 8) q.rest = 0; // bục dưới chân mất: rơi
    q.rest -= dt;
    if (q.rest > 0) return undefined;
    // Nhảy lung tung, không ai điều khiển
    q.vx = (Math.random() * 2 - 1) * B.far;
    q.vy = -B.hop * (0.55 + 0.45 * Math.random());
    q.face = Math.sign(q.vx) || 1;
    q.rest = 0;
    sfx(f.scene, 'frog_hop', q.x);
  }
  q.vy = Math.min(18, q.vy + 0.7 * k);
  q.x += q.vx * k;
  const from = q.y;
  q.y += q.vy * k;
  if (q.x < 24 || q.x > f.scene.worldW - 24 || wallAhead(f.scene, { x: q.x, torso: { position: { y: q.y } } }, Math.sign(q.vx) || 1, 34) || t.h(q.x) < from - 34) {
    // Gặp vách, tường: bật lại
    q.x = clamp(q.x - q.vx * k, 24, f.scene.worldW - 24);
    q.vx = -q.vx * 0.6;
    q.face = Math.sign(q.vx) || q.face;
  }
  if (q.y > FALL_Y + 40) return killFrog(f, q); // rơi xuống vực thì chết
  const top = q.vy >= 0 ? t.topUnder(null, q.x, from + low - 4, q.vy) : Infinity;
  if (q.y + low >= top) {
    Object.assign(q, { y: top - low, vx: 0, vy: 0, rest: 260 + 620 * Math.random() });
    sfx(f.scene, 'frog_land', q.x);
  }
  return undefined;
}

// ---------- Rễ ----------
// Mặt đất rễ bò tới được ở x, tính từ độ cao y; null: vực, vách, hết bục, hết sân, có tường
function soil(f, x, y, plat) {
  const { terrain: t, worldW } = f.scene;
  if (x < 6 || x > worldW - 6) return null;
  if (plat >= 0) {
    const p = t.plats[plat];
    return p.active && Math.abs(x - p.x) <= p.w / 2 ? p.y : null;
  }
  const h = t.h(x);
  return h > FALL_Y || Math.abs(h - y) > 26 ? null : h;
}
// Bục f đang đứng, -1: đứng trên mặt đất
function platOf(f) {
  const { terrain: t } = f.scene;
  const p = t.platUnder(f, f.x, f.floorY - 6);
  return p && Math.abs(p.y - f.floorY) < 12 ? t.plats.indexOf(p) : -1;
}
function sprout(f) {
  const { dir } = f.attack;
  const plat = platOf(f);
  const x = f.x + dir * 62;
  const y = soil(f, x, f.floorY, plat);
  f.scene.shock?.({ x, y: f.floorY - 4, from: { x: f.x, y: f.floorY - 60 } }, 0.8, 0x9dff8a);
  sfx(f.scene, 'root_grow', x);
  if (y === null) return; // chạm vào chỗ không có đất: không mọc được gì
  born(f, 'root', { dir, pts: [{ x, y }], plat, grow: true, left: TUNE.root.ms, sent: false });
  f.scene.puff(x, y - 2, 4);
}
// Rễ chết: hết dội đòn; xác rễ (gio.husks) chỉ để nhìn, héo úa dần. x: chỗ bị đấm, héo lan từ đó ra; không có thì héo từ ngọn về gốc
function killRoot(f, r, x) {
  drop(f, r);
  f.gio.husks.push({ ...r, grow: false, hit: 0, dry: 0, x: x ?? tipOfRoot(r).x });
}
const tipOfRoot = (r) => r.pts[r.pts.length - 1];
function ridePlat(scene, r) {
  const base = scene.terrain.plats[r.plat];
  if (!base) return true;
  for (const p of r.pts) {
    p.x += base.dx;
    p.y += base.dy;
  }
  return base.active;
}
function stepHusks(f, dt) {
  f.gio.husks = f.gio.husks.filter((r) => {
    r.t += dt;
    r.dry += dt;
    return ridePlat(f.scene, r) && r.dry < WITHER;
  });
}
function stepRoot(f, r, now, dt) {
  const { scene } = f;
  const B = TUNE.root;
  r.t += dt;
  r.hit = Math.max(0, r.hit - dt);
  r.left -= dt;
  if (!ridePlat(scene, r) || r.left <= 0) return killRoot(f, r);
  const [r0, r1] = [r.pts[0], tipOfRoot(r)];
  showReach(scene, { box: [Math.min(r0.x, r1.x), Math.min(r0.y, r1.y) - 34, Math.max(r0.x, r1.x), Math.max(r0.y, r1.y)], k: 'trap' });
  if (!r.grow) return rootHit(scene, f, r, now); // khúc ngọn còn đang trồi lên
  const far = Math.min(B.length, (r.t / FRAME) * B.speed);
  while ((r.pts.length - 1) * STEP < far) {
    const q = tipOfRoot(r);
    const x = q.x + r.dir * STEP;
    const y = wallAhead(scene, { x: q.x, torso: { position: { y: q.y - 60 } } }, r.dir, 30) ? null : soil(f, x, q.y, r.plat);
    if (y === null) {
      r.grow = false;
      break;
    }
    r.pts.push({ x, y });
    if (r.pts.length % 4 === 0) scene.puff(x, y - 2, 1);
  }
  if (far >= B.length) r.grow = false;
  return rootHit(scene, f, r, now);
}
// Rễ cao bao nhiêu so với mặt đất ở chỗ cách gốc d, theo đúng hình (drawRoot): vừa mọc thì còn dưới đất, trồi dần lên
function rootTop(r, d) {
  const long = (r.pts.length - 1) * STEP;
  const end = Math.min(1, d / 46) * Math.min(1, Math.max(0, long - d) / 62);
  const v = clamp((r.t - (d / TUNE.root.speed) * FRAME) / RISE, 0, 1) - 1;
  return Math.min(TUNE.root.high, 43 * Math.sin((end * Math.PI) / 2) - 4 - DEEP * -(2.4 * v * v * v + 1.4 * v * v));
}
// Chỉ khúc ngọn đang trồi lên mới đánh trúng; rễ đã nằm yên thì không
function rootHit(scene, f, r, now) {
  const B = TUNE.root;
  const list = targets(f).filter((o) => o.hp > 0);
  if (r.sent || scene.over || !list.length) return undefined;
  for (const [i, p] of r.pts.entries()) {
    const top = rootTop(r, i * STEP);
    if (top < 14 || r.t - ((i * STEP) / B.speed) * FRAME > RISE + 60) continue;
    showReach(scene, { seg: [p.x, p.y - top + 8, p.x, p.y, 8], k: 'hit' });
    const o = list.find((q) => (riding(q) && Math.abs(q.x - p.x) < 60 && Math.abs(q.jo.bike.y - p.y) < 30) || q.bodyTouch(p.x, p.y, 8, p.x, p.y - top + 8));
    if (!o) continue;
    r.sent = true;
    sfx(scene, 'root_hit', p.x);
    scene.burst(p.x, p.y - 30, 24, 0xb98a5c);
    scene.shards(p.x, p.y - 10, r.dir * 0.4, -1);
    scene.applyHit(f, o, { damage: B.damage, knock: B.knock, special: true, dir: r.dir, aim: unit(r.dir * 0.75, -0.66) }, now);
    return undefined;
  }
  return undefined;
}
// Cột Super Fly chặn rễ lại (stages/towerecho.js). Trả về đầu rễ đang lao tới
const growing = (f) => f.gio?.life.find((q) => q.kind === 'root' && q.grow);
export const rootTip = (f) => {
  const r = growing(f);
  return r ? { ...tipOfRoot(r), dir: r.dir, no: r.no } : null;
};
export const stopRoot = (f) => {
  const r = growing(f);
  if (r) r.grow = false;
};

// ---------- Cá piranha ----------
const SNAP = 0.18; // cá giãy: mỗi khung hình mất bấy nhiêu phần tốc độ ngang lúc chạm đất
const handAt = (f) => f.pose()[f.face > 0 ? 'handR' : 'handL'];
function throwFish(f) {
  const { aim, dir } = f.attack;
  const B = TUNE.fish;
  const sh = f.shoulder();
  sfx(f.scene, 'fish_throw', f.x);
  // alive: vật sống, đánh vào thì bị dội đòn, không ai đánh bật hay ghim được
  f.scene.spawnProjectile({ kind: 'piranha', alive: true, owner: f, maker: f, x: sh.x + aim.x * 34, y: sh.y + aim.y * 34, vx: aim.x * B.speed, vy: aim.y * B.speed, r: B.size, damage: B.damage, knock: 8, special: true, light: true, dir, flown: 0, key: '' });
}
// Đang bay mà trượt, bị chặn hay bị đánh: rơi xuống giãy. back: nảy ngược lại
function dropFish(scene, p, back = 0.18) {
  p.dead = true;
  if (scene.stop) scene.projectiles = scene.projectiles.filter((q) => q !== p); // đang dừng thời gian thì updateProjectiles không chạy để dọn
  born(p.maker, 'fish', { phase: 'loose', x: p.x, y: p.y, vx: -p.vx * back, vy: -5, face: Math.sign(p.vx) || 1, rest: 0, turn: 0 });
}
// GameScene.updateProjectiles gọi mỗi khung thay cho đường bay thường. false: không phải cá đang sống
export function stepFish(scene, p, now) {
  if (!p.alive) return false;
  const g = p.maker; // Space Pull của Okuyasu đổi chủ vật bay, cá thì vẫn là của Giorno
  const t = scene.terrain;
  p.x += p.vx;
  p.y += p.vy;
  p.flown += Math.hypot(p.vx, p.vy);
  const wall = t.solidHit(p.fromX, p.fromY, p.x, p.y);
  const land = p.y > t.h(p.x) - p.r;
  if (wall || land || p.x < 20 || p.x > scene.worldW - 20 || p.y < scene.stage.skyY || p.flown > TUNE.fish.far || wallCatch(scene, p) || lifeCatch(scene, p, now)) {
    if (land || wall) Object.assign(p, { x: p.fromX, y: Math.min(p.fromY, t.h(p.fromX) - p.r) });
    p.x = clamp(p.x, 24, scene.worldW - 24);
    if (!p.dead) dropFish(scene, p);
    return true;
  }
  showReach(scene, { seg: [p.fromX, p.fromY, p.x, p.y, p.r], k: 'hit' });
  if (scene.over) return true;
  const near = targets(g).filter((o) => o.hp > 0).sort((a, b) => Math.abs(a.x - p.fromX) - Math.abs(b.x - p.fromX));
  for (const o of near) {
    const touched = o.standTouch(p.x, p.y, p.r, now, p.fromX, p.fromY);
    if (!touched && !o.bodyTouch(p.x, p.y, p.r, p.fromX, p.fromY)) continue;
    if (touched) scene.hitStand(o, touched, now);
    if (latch(g, o, p, now)) p.dead = true;
    else dropFish(scene, p);
    break;
  }
  return true;
}
// gnaw: chỉ mất máu, không khựng, không cắt chiêu (Fighter.takeHit). inside: con vật đã bám trên người, không gì chặn hay dội lại được nữa
const gnaw = (f, o, damage, now, aim, inside) => f.scene.applyHit(f, o, { ...(inside && { noEcho: true, fated: true }), damage, knock: 4, special: true, light: true, gnaw: true, shot: true, dir: Math.sign(aim?.x || o.x - f.x) || 1, aim }, now);
// Cá bám vào o. false: bị chặn (Dead Stop, Zero Gravity, ếch bám ngực...)
function latch(f, o, p, now) {
  const B = TUNE.fish;
  if (stopping(o, f, now)) return false;
  const v = Math.hypot(p.vx, p.vy) || 1;
  const res = gnaw(f, o, B.damage / B.bites, now, { x: p.vx / v, y: p.vy / v });
  if (res.iframe || res.redirected) return false;
  sfx(f.scene, 'fish_bite', o.x);
  // Bám ở mặt ngoài thân, phía nó bay tới
  const T = o.torso.position;
  const side = Math.sign(p.x - p.vx * 2 - T.x) || 1;
  born(f, 'fish', { phase: 'bite', x: p.x, y: p.y, who: o.seat, u: side * 15, v: clamp(p.y - T.y, -26, 34), face: -side, done: 1 });
  return true;
}
function stepBite(f, q, now, dt) {
  const B = TUNE.fish;
  const o = who(f.scene, q.who);
  q.t += dt;
  q.hit = Math.max(0, q.hit - dt);
  if (!o) return drop(f, q);
  const T = o.torso.position;
  const [c, s] = [Math.cos(o.torso.angle), Math.sin(o.torso.angle)];
  q.x = T.x + q.u * c - q.v * s;
  q.y = T.y + q.u * s + q.v * c;
  if (o.hp <= 0 || f.scene.over) return void Object.assign(q, { phase: 'loose', t: 0, vx: 0, vy: -3, rest: 0, turn: 0 });
  const due = Math.min(B.bites, 1 + Math.floor((q.t / B.ms) * B.bites));
  while (q.done < due && o.hp > 0) {
    q.done += 1;
    gnaw(f, o, B.damage / B.bites, now, null, true);
    sfx(f.scene, 'fish_gnaw', o.x);
  }
  return q.t >= B.ms ? fade(f, q, 'fish_die') : undefined;
}
// Giãy dưới đất: nảy từng cái nhỏ, ai chạm vào thì bị cắn
function stepFlop(f, q, now, dt) {
  const { scene } = f;
  const B = TUNE.fish;
  const t = scene.terrain;
  const k = dt / FRAME;
  q.t += dt;
  q.hit = Math.max(0, q.hit - dt);
  if (q.t >= B.flop || q.y > FALL_Y + 40) return fade(f, q, 'fish_die');
  showReach(scene, { c: [q.x, q.y, B.size], k: 'trap' });
  const low = 13; // từ tâm cá xuống bụng
  const from = q.y;
  q.vy = Math.min(18, q.vy + 0.7 * k);
  q.x = clamp(q.x + q.vx * k, 24, scene.worldW - 24);
  if (t.h(q.x) < from - 34) {
    q.x -= q.vx * k; // gặp vách: bật lại
    q.vx = -q.vx * 0.5;
  }
  q.y += q.vy * k;
  const top = q.vy >= 0 ? t.topUnder(null, q.x, from + low - 4, q.vy) : Infinity;
  if (q.y + low >= top) {
    q.y = top - low;
    q.vx *= 1 - SNAP;
    q.vy = -B.hop * (0.65 + 0.35 * Math.random());
    q.turn = (Math.random() - 0.5) * 1.6;
    sfx(scene, 'fish_flop', q.x);
  }
  if (scene.over) return undefined;
  const o = targets(f).find((p) => p.hp > 0 && p.bodyTouch(q.x, q.y, B.size));
  if (o && latch(f, o, q, now)) drop(f, q);
  return undefined;
}

// ---------- Cây ----------
const RISING = 420; // cây mọc hết trong bấy lâu
const SINK = 520; // hết giờ thì rút xuống đất trong bấy lâu, lúc này không chặn gì nữa
const growOf = (q) => (q.left > 0 ? out3(clamp(q.t / RISING, 0, 1)) : clamp(1 + q.left / SINK, 0, 1));
function plant(f) {
  const { scene } = f;
  const [x, y] = [f.x, f.floorY];
  born(f, 'tree', { x, y, plat: platOf(f), left: TUNE.tree.ms, got: [] });
  f.launch(0, -TUNE.tree.lift);
  f.jumpAt = scene.now;
  sfx(scene, 'tree_grow', x);
  scene.shock?.({ x, y: y - 4, from: { x, y: y - 60 } }, 1.3, 0x9dff8a);
  scene.puff(x, y - 2, 7);
  scene.shards(x, y - 8, 0, -1);
  scene.cameras?.main.shake(160, 0.008);
}
function stepTree(f, q, now, dt) {
  const { scene } = f;
  const B = TUNE.tree;
  q.t += dt;
  q.left -= dt;
  q.hit = Math.max(0, q.hit - dt);
  const base = scene.terrain.plats[q.plat];
  if (base) {
    q.x += base.dx;
    q.y += base.dy;
    if (!base.active) q.left = Math.min(q.left, 0); // bục mất thì cây cũng rút đi
  }
  if (q.left <= 0) {
    if (q.key !== 'gone') {
      q.key = 'gone';
      sfx(scene, 'tree_die', q.x);
      scene.puff(q.x, q.y - 2, 4);
    }
    return q.left < -SINK ? drop(f, q) : undefined;
  }
  if (q.t > 200 || scene.over) return undefined;
  // Lúc trồi lên: hất văng người đứng sát
  const top = q.y - Math.max(20, 150 * growOf(q));
  showReach(scene, { seg: [q.x, q.y - 8, q.x, top, B.near], k: 'hit' });
  for (const o of targets(f)) {
    if (o.hp <= 0 || q.got.includes(o.seat) || !o.bodyTouch(q.x, top, B.near, q.x, q.y - 8)) continue;
    q.got.push(o.seat);
    const dir = Math.sign(o.x - q.x) || f.face;
    sfx(scene, 'tree_hit', q.x);
    scene.burst(o.x, o.torso.position.y, 26, 0xb98a5c);
    scene.applyHit(f, o, { damage: B.damage, knock: B.knock, special: true, dir, aim: unit(dir * 0.62, -0.78) }, now);
  }
  return undefined;
}

// ---------- Rắn ----------
const BRICK = 74; // viên gạch, rồi con rắn, hiện ra trước mặt Gold Experience: cách Giorno bấy nhiêu cộng 50
function hatch(f) {
  const { dir } = f.attack;
  const { scene } = f;
  const x = clamp(f.x + dir * (BRICK + 50), 24, scene.worldW - 24);
  const ahead = scene.terrain.h(x) < f.floorY - 34 || wallAhead(scene, f, dir, BRICK + 60); // vách, tường ngay trước mặt: đặt sát người
  sfx(scene, 'snake_born', x);
  born(f, 'snake', { x: ahead ? f.x + dir * 20 : x, y: f.isGrounded() ? f.floorY : f.torso.position.y + 60, vx: 0, vy: 0, air: true, face: dir, left: TUNE.snake.ms, wait: 0, act: 'born', b: 0, tall: false, sent: false });
}
function stepSnake(f, q, now, dt) {
  const { scene } = f;
  const B = TUNE.snake;
  const t = scene.terrain;
  const k = dt / FRAME;
  q.t += dt;
  q.b += dt;
  q.left -= dt;
  q.wait = Math.max(0, q.wait - dt);
  q.hit = Math.max(0, q.hit - dt);
  if (q.left <= 0 || q.y > FALL_Y + 40) return fade(f, q, 'snake_die');
  if (q.air) {
    const from = q.y;
    q.vy = Math.min(18, q.vy + 0.7 * k);
    q.y += q.vy * k;
    const top = t.topUnder(null, q.x, from - 4, q.vy);
    if (q.y >= top) Object.assign(q, { y: top, vy: 0, air: false });
    return undefined;
  }
  // Đứng trên bục thì đi theo bục; hết chỗ đứng thì rơi
  const p = t.platUnder(null, q.x, q.y - 6);
  if (p && Math.abs(p.y - q.y) < 14) {
    q.x += p.dx;
    q.y = p.y;
  } else {
    const g = t.solidTop(q.x, q.y - 4);
    if (g - q.y > 14) {
      Object.assign(q, { air: true, vy: 0 });
      return undefined;
    }
    q.y = g;
  }
  if (q.act === 'born') {
    if (q.b >= B.born) Object.assign(q, { act: 'crawl', b: 0 });
    return undefined;
  }
  if (q.act === 'bite') return stepFang(f, q, now);
  // Bò tới đối thủ gần nhất
  const o = others(f).filter((e) => isFoe(f, e) && e.hp > 0).sort((a, b) => Math.abs(a.x - q.x) - Math.abs(b.x - q.x))[0];
  if (!o || scene.over) return undefined;
  const dx = o.x - q.x;
  if (Math.abs(dx) > 6) q.face = Math.sign(dx);
  if (q.wait <= 0 && Math.abs(dx) < B.reach + 24 && o.bodyTouch(q.x + q.face * B.reach, q.y - 14, 20, q.x + q.face * 20, q.y - B.high)) {
    Object.assign(q, { act: 'bite', b: 0, sent: false, tall: !o.isGrounded() });
    sfx(scene, 'snake_hiss', q.x);
    return undefined;
  }
  if (Math.abs(dx) < B.reach * 0.7) return undefined;
  const nx = q.x + q.face * B.speed * k;
  if (nx < 24 || nx > scene.worldW - 24 || wallAhead(scene, { x: q.x, torso: { position: { y: q.y - 60 } } }, q.face, 34)) return undefined;
  const next = t.topUnder(null, nx, q.y - 12);
  if (next > FALL_Y || next < q.y - 26 || (next > q.y + 26 && o.floorY < q.y + 26)) return undefined; // vực, vách: dừng lại. Mép bục thì chỉ bò xuống khi đối thủ ở dưới
  q.x = nx;
  return undefined;
}
// Lấy đà, cắn, thu mình. Cắn chân người đứng, hay chồm lên cắn người nhảy thấp
function stepFang(f, q, now) {
  const { scene } = f;
  const B = TUNE.snake;
  if (q.b >= B.rise + B.snap + B.back) return void Object.assign(q, { act: 'crawl', b: 0, wait: q.sent ? B.again : B.miss });
  if (q.sent || q.b < B.rise || q.b >= B.rise + B.snap || scene.over) return undefined;
  const [hx, hy] = q.tall ? [q.x + q.face * 26, q.y - B.high] : [q.x + q.face * B.reach, q.y - 16];
  const from = [q.x + q.face * 14, q.y - 14];
  showReach(scene, { seg: [...from, hx, hy, 11], k: 'hit' });
  const o = targets(f).find((e) => e.hp > 0 && isFoe(f, e) && e.bodyTouch(hx, hy, 11, ...from));
  if (!o) return undefined;
  q.sent = true;
  if (stopping(o, f, now)) return undefined;
  const res = gnaw(f, o, B.damage, now, { x: q.face, y: 0 });
  if (res.iframe || res.redirected) return undefined;
  sfx(scene, 'snake_bite', q.x);
  scene.burst(hx, hy, 12, 0xff6b5e);
  return undefined;
}

// ---------- Dội đòn ----------
// Người đánh (hay bắn) trúng sinh vật của g thì chịu đúng đòn đó, ngược hướng. at: chỗ sinh vật bị đánh
function payBack(scene, by, g, atk, at, now) {
  if (scene.over || by.hp <= 0) return;
  const u = atk.aim || { x: atk.dir ?? by.face, y: 0 };
  const back = { damage: atk.damage, knock: atk.knock || 0, special: atk.special ?? true, light: atk.light, chain: atk.chain, flurry: atk.flurry, dir: -(atk.dir ?? (Math.sign(u.x) || by.face)), aim: { x: -u.x, y: -u.y }, noEcho: true, erase: atk.erase, counter: by.seat };
  // Không vẽ chùm sáng, không hiện chữ (người dùng chốt 2026-12-29): chỉ có đòn dội lại.
  // Đang dừng thời gian: đòn dội dồn lại trong im lặng, hết dừng mới nổ đủ sát thương, chứ không thì trông như bị dội ngay
  if (scene.stop) return void stashHit(scene, g, by, { ...back, hush: true });
  sfx(scene, 'reflect', at.x);
  scene.applyHit(g, by, back, now);
}

// GameScene.applyHit hỏi trước khi trừ máu: ếch đang bám ngực thì đòn từ phía trước bị dội lại. Vụ nổ, quăng, đòn dội (noEcho) thì không
export function frogGuard(scene, by, g, atk, now) {
  const q = chestFrog(g);
  if (!q || atk.noEcho || by === g) return false;
  const u = atk.aim || { x: atk.dir ?? by.face, y: 0 };
  if (-u.x * g.face < 0.25) return false; // đánh từ sau lưng, từ trên xuống: trúng Giorno
  q.hit = 160;
  payBack(scene, by, g, atk, q, now);
  return true;
}

// Các đoạn đòn tay đang quét qua: { a, b, r: nửa bề dày, beat: cú thứ mấy }
function sweep(f, now) {
  const a = f.attack;
  if (!a || now < a.start || now >= a.until || a.rush || a.jo || a.gio || a.donut || a.knives || a.blink || a.inhale || a.meet || a.spent) return null;
  const T = f.torso.position;
  if (a.flurry) {
    const [p, q] = flurryZone(f)[0];
    return { a: p, b: q, r: 32, beat: Math.min(a.hits - 1, Math.floor(((now - a.start) / (a.until - a.start)) * a.hits)) };
  }
  if (a.kick) return { a: { x: f.x + f.face * 24, y: T.y + 20 }, b: { x: f.x + f.face * 84, y: T.y - 14 }, r: 20, beat: 0 };
  if (a.melee) {
    const q = f.standFist(now);
    return q && q.ext >= 0.5 ? { a: q.start || (a.finger ? q.shoulder : q.from), b: q, r: a.finger ? 12 : a.oku ? 26 : 14, beat: 0 } : null;
  }
  return a.arm ? { a: { x: f.x, y: T.y - 20 }, b: f.pose()['hand' + a.arm], r: 16, beat: 0 } : null;
}

// GameScene.checkStandHits gọi mỗi khung lúc f đang đánh, trước khi xét trúng người. Trả về true nếu đòn đã bị cắt (f tự chịu đòn của mình)
export function strikeLife(scene, f, now) {
  const w = sweep(f, now);
  if (!w) return false;
  const atk = f.attack;
  for (const g of scene.fighters) {
    if (!g.gio) continue; // đồng đội đánh trúng ếch, rễ cũng bị dội (người dùng chốt 2026-12-28)
    const key = `${scene.fighters.indexOf(f)}:${atk.no}:${w.beat}`;
    let paid = null; // một cú quét qua mấy con cũng chỉ bị dội một lần
    for (const q of struck(g, f)) {
      if (q.key === key) continue;
      const at = touchLife(q, w);
      if (!at) continue;
      if (g === f) {
        // Đòn của chính Gold Experience không bị dội: ếch chết, rễ héo. Cá, cây, rắn thì đòn xuyên qua
        if (q.kind === 'root') killRoot(g, q, at.x);
        else if (q.kind === 'frog') killFrog(g, q, atk.aim || { x: f.face, y: 0 });
        continue;
      }
      q.key = key;
      q.hit = 160;
      if (q.alive) dropFish(scene, q); // đang bay thì rơi xuống
      paid ||= at;
    }
    if (!paid) continue;
    const last = !atk.flurry || w.beat === atk.hits - 1;
    payBack(scene, f, g, last ? { ...atk, aim: atk.aim || { x: f.face, y: 0 }, flurry: false, light: atk.light, dir: atk.dir ?? f.face } : { damage: atk.damage, knock: 0, light: true, chain: true, flurry: true, dir: atk.dir, aim: atk.aim }, paid, now);
    if (f.attack !== atk || scene.over) return true;
  }
  return false;
}
// Đoạn đòn w có chạm sinh vật q không: chỗ chạm, hoặc null. Ếch đang bám ngực thì frogGuard lo
function touchLife(q, w) {
  const near = (x0, y0, x1, y1, r) => segGap(x0, y0, x1, y1, w.a, w.b) < w.r + r;
  if (q.kind === 'root') {
    for (const p of q.pts) if (gapTo({ x: p.x, y: p.y - 17 }, w.a, w.b) < w.r + 15) return { x: p.x, y: p.y - 12 };
    return null;
  }
  if (q.kind === 'tree') {
    if (q.left <= 0) return null;
    const k = growOf(q);
    for (const [x0, y0, x1, y1, r] of TREE_WOOD) if (y1 <= TREE_TOP * k && near(q.x + x0, q.y - y0, q.x + x1, q.y - y1, r)) return { x: q.x + x1, y: q.y - y1 };
    return null;
  }
  if (q.kind === 'snake') return near(q.x - q.face * 124, q.y - 9, q.x + q.face * 34, q.y - 11, 10) ? { x: q.x, y: q.y - 10 } : null;
  if (q.kind === 'frog') return q.phase === 'loose' && gapTo(q, w.a, w.b) < w.r + TUNE.frog.size ? { x: q.x, y: q.y } : null;
  return gapTo(q, w.a, w.b) < w.r + TUNE.fish.size ? { x: q.x, y: q.y } : null; // cá, cả lúc đang bay
}
// Khoảng cách giữa hai đoạn thẳng
function segGap(x0, y0, x1, y1, a, b) {
  const [p, q] = [{ x: x0, y: y0 }, { x: x1, y: y1 }];
  const side = (u, v, o) => (v.x - u.x) * (o.y - u.y) - (v.y - u.y) * (o.x - u.x);
  if (side(p, q, a) * side(p, q, b) < 0 && side(a, b, p) * side(a, b, q) < 0) return 0;
  return Math.min(gapTo(p, a, b), gapTo(q, a, b), gapTo(a, p, q), gapTo(b, p, q));
}

// Vật bay trúng sinh vật: vỡ tại chỗ, người bắn chịu ngay dù đứng xa. GameScene.updateProjectiles gọi; trả về true nếu đã trúng
export function lifeCatch(scene, p, now) {
  if (p.dead || p.harmless || p.pinned || p.falling || scene.over) return false;
  for (const g of scene.fighters) {
    if (!g.gio || p.owner === g) continue;
    const a = { x: p.fromX ?? p.x, y: p.fromY ?? p.y };
    const w = { a, b: p, r: p.r };
    const q = struck(g, p.owner).find((o) => touchLife(o, w));
    if (!q) continue;
    q.hit = 160;
    if (q.alive) dropFish(scene, q);
    const v = Math.hypot(p.vx, p.vy) || 1;
    const blow = isCalled(p) ? meteorBlow(p, g) : { damage: p.damage, knock: p.knock, special: p.special ?? true, light: p.light, chain: p.chain, dir: p.dir || Math.sign(p.vx) || 1, aim: { x: p.vx / v, y: p.vy / v } };
    scene.burst(p.x, p.y, Math.min(60, p.r + 10), 0xffffff);
    payBack(scene, p.owner, g, blow, p, now);
    return true;
  }
  return false;
}

// Xe máy của Josuke tông trúng sinh vật đang ở dưới đất: Josuke chịu cú tông, xe nổ
function bikeLife(f, now, o) {
  if (!riding(o) || Math.abs(o.jo.bike.v) < JOSUKE.bike.ram) return;
  const { y, v } = o.jo.bike;
  const x = o.x + o.face * 56; // bánh trước
  const low = (p) => Math.abs(p.x - x) <= 26 + Math.abs(v) / 2 && Math.abs(p.y - y) < 40;
  let q = null;
  for (const c of living(f)) {
    if (c.phase === 'chest' || (c.kind === 'tree' && c.left <= 0)) continue;
    q = c.pts ? c.pts.find(low) : c.kind === 'tree' ? low(c) && c : Math.abs(c.x - x) <= 48 && c.y >= y - 100 && c.y <= y + 10 && c;
    if (!q) continue;
    c.hit = 160;
    break;
  }
  if (!q) return;
  payBack(f.scene, o, f, { damage: JOSUKE.bike.damage, knock: JOSUKE.bike.knock, special: true, dir: o.face, aim: unit(o.face, 0.3) }, { x: q.x, y: q.y - 12 }, now);
}

const MAKE = { root: sprout, frog: giveLife, fish: throwFish, tree: plant, snake: hatch };
const STEPS = {
  frog: (f, q, now, dt) => stepFrog(f, q, dt),
  root: stepRoot,
  tree: stepTree,
  snake: stepSnake,
  fish: (f, q, now, dt) => (q.phase === 'bite' ? stepBite : stepFlop)(f, q, now, dt),
};
// ---------- Mỗi khung (GameScene.update gọi, lúc thời gian không bị dừng) ----------
export function stepGiorno(scene, now, dt, list = scene.fighters) {
  for (const f of list) {
    const { gio } = f;
    if (!gio) continue;
    const atk = f.attack;
    if (atk?.gio && now >= atk.start && now < atk.end) {
      if (atk.gio === 'heal') stepHeal(f, now, dt);
      else if (!atk.done) {
        atk.done = true;
        MAKE[atk.gio](f);
      }
    }
    if (gio.healing && !(atk?.gio === 'heal' && now < atk.until)) {
      // Bị ngắt giữa chừng: phần máu đã hồi vẫn giữ, hiện ra cho thấy
      gio.healing = false;
      if (f.hp > 0 && gio.healed >= 1) scene.popText(who(scene, gio.patient) || f, `+${Math.floor(gio.healed)} HP`, '#8aff9a');
    }
    for (const k in gio.wait) gio.wait[k] = Math.max(0, gio.wait[k] - dt);
    for (const q of [...gio.life]) STEPS[q.kind](f, q, now, dt);
    if (gio.husks.length) stepHusks(f, dt);
    if (gio.soul) stepSoul(f, dt);
    if (gio.life.length && !scene.over) for (const o of others(f)) bikeLife(f, now, o);
  }
}
// Đồng đội q đứng gần f và đứng yên: không đi, không nhảy, không ra đòn, không bị đánh
function calmNear(f, q, now) {
  const go = q.scene.inputs?.[q.scene.fighters.indexOf(q)]; // xét nút đang bấm chứ không xét tốc độ: chân vừa mọc lại thì người tự nhổm lên
  return q.hp > 0 && q.lay === f.lay && Math.abs(q.x - f.x) < TUNE.heal.near && Math.abs(q.torso.position.y - f.torso.position.y) < 90 && !q.halted && !q.heldBy
    && q.isGrounded() && !q.isStunned(now) && !(q.attack && now < q.attack.end) && !(go && (go.move || go.jump || go.drop || go.duck || go.basic || go.special));
}
function stepHeal(f, now, dt) {
  const B = TUNE.heal;
  const { gio, scene } = f;
  const n = Math.min(B.hp - gio.healed, (B.hp * dt) / B.ms);
  if (n <= 0 || scene.over || now >= f.attack.until) return;
  if (!gio.healing) {
    gio.patient = (others(f).find((q) => isMate(f, q) && calmNear(f, q, now) && (q.hp < q.maxHp || q.lost.length)) || f).seat;
  }
  const o = who(scene, gio.patient) || f;
  if (o !== f && !calmNear(f, o, now)) {
    f.attack.until = f.attack.end = now; // đồng đội cử động, bị đánh hay đi mất: thôi chữa, phần còn lại mất
    f.busyUntil = f.standUntil = now + B.lag;
    return;
  }
  if (!gio.healing) gio.limbs = o.lost.length;
  gio.healing = true;
  gio.healed += n;
  o.hp = Math.min(o.maxHp, o.hp + n);
  if (gio.healed >= B.hp - 0.01) {
    gio.healed = B.hp;
    gio.healing = false;
    scene.popText(o, `+${Math.round(B.hp)} HP`, '#8aff9a');
  }
  // Tay chân bị Erase của Okuyasu quẹt mất mọc lại lần lượt, chia đều cả lượt chữa; bị ngắt thì cái đã mọc vẫn giữ
  const due = Math.floor((gio.healed / B.hp) * gio.limbs + 1e-6);
  while (o.lost.length > gio.limbs - due && growLimb(o));
}

// Map cắt ngang mọi việc (Fighter.calm: Chariot Requiem ngủ gục, tráo xác...): hồn về xác ngay, thôi giữ nút. Ếch và rễ vẫn còn
export function calmGiorno(f) {
  if (f.gio) f.gio.press = -1;
  for (const g of [f, keeper(f)]) if (g?.gio?.soul) soulHome(g);
}
// ---------- Dáng ----------
export const giornoOut = (f, now) => !!f.attack?.gio && now < f.attack.end;
// Dáng người dùng đã duyệt trên trang phác thảo. t: thân ngả tới trước, hd: đầu ngả thêm, a: tay, l: chân, [đốt trên, đốt dưới], độ: 0 chỉ xuống, 90 ra trước, 180 lên trời; F là phía gần người xem.
// at: hông Gold Experience đứng cách Giorno bấy nhiêu về phía trước
const GOLD_POSE = {
  fish: { at: -92, t: 10, hd: 4, aF: [30, 60], aB: [96, 128], lF: [-10, -6], lB: [14, 4] }, // đứng sau lưng, chạm vào cài áo trong tay Giorno
  tree: { at: -96, t: 50, hd: -14, aF: [16, 4], aB: [26, 14], lF: [20, -70], lB: [58, -30] }, // hai tay cùng nện xuống dưới chân Giorno
  snake: { at: BRICK, t: 40, hd: -8, aF: [34, 24], aB: [-34, 20], lF: [-6, -84], lB: [82, -4] }, // quỳ một gối, úp viên gạch xuống đất
};
function goldPose(f, pose, atk, side, k) {
  const P = GOLD_POSE[atk.gio];
  const go = (o, deg, l) => ({ x: o.x + side * Math.sin((deg * Math.PI) / 180) * l, y: o.y + Math.cos((deg * Math.PI) / 180) * l });
  const legs = { F: go(go({ x: 0, y: 0 }, P.lF[0], 36), P.lF[1], 36), B: go(go({ x: 0, y: 0 }, P.lB[0], 36), P.lB[1], 36) };
  const hip = { x: f.x + side * P.at, y: f.floorY - 9 - Math.max(legs.F.y, legs.B.y) };
  if (!f.isGrounded()) hip.y = Math.min(hip.y, f.torso.position.y + 40); // đang trên không: lơ lửng cạnh Giorno
  const jolt = atk.gio === 'tree' && f.scene.now >= atk.start && f.scene.now < atk.until + 80 ? Math.sin(f.scene.now * 0.9) * 1.6 : 0;
  hip.x += jolt;
  const neck = go(hip, 180 - P.t, 56);
  const sh = go(hip, 180 - P.t, 48);
  const to = { hip, neck, head: go(neck, 180 - P.t - P.hd, 23) };
  for (const [n, s] of [['F', side > 0 ? 'R' : 'L'], ['B', side > 0 ? 'L' : 'R']]) {
    const o = { x: sh.x + side * (n === 'F' ? -8 : 8), y: sh.y };
    to['elbow' + s] = go(o, P['a' + n][0], 29);
    to['hand' + s] = go(to['elbow' + s], P['a' + n][1], 28);
    const h = { x: hip.x + side * (n === 'F' ? -4 : 4), y: hip.y };
    to['knee' + s] = go(h, P['l' + n][0], 36);
    to['foot' + s] = go(to['knee' + s], P['l' + n][1], 36);
  }
  for (const key in to) pose[key] = mix(pose[key], to[key], k);
}
// Gold Experience lúc ra chiêu riêng. Trả về true nếu đang làm (cú đấm tách hồn dùng dáng ORA!)
export function poseGiorno(f, pose, x, y, side, now, elbowAt) {
  const atk = f.attack;
  if (!giornoOut(f, now)) return false;
  const k = out3(clamp(1 + (now - atk.start) / Math.max(1, atk.windup), 0, 1)) * (1 - seg(now, atk.until, atk.end));
  if (GOLD_POSE[atk.gio]) {
    goldPose(f, pose, atk, side, k);
    return true;
  }
  const turn = atk.gio === 'root' ? side : -side; // chạm vào ngực Giorno thì quay mặt lại phía anh ta
  const near = turn > 0 ? 'R' : 'L';
  const far = near === 'R' ? 'L' : 'R';
  const put = (s, sh, h) => {
    pose['elbow' + s] = elbowAt(sh, h, ARM / 2 + 1, ARM / 2 + 1, turn);
    pose['hand' + s] = h;
  };
  const live = now >= atk.start ? 1 : 0;
  if (atk.gio === 'root') {
    // Quỳ thấp, chống bàn tay xuống đất
    const shake = live && now < atk.until + 80 ? Math.sin(now * 0.9) * 1.4 : 0;
    pose.neck = { x: x + side * 26 * k + shake, y: y + 82 * k };
    pose.head = { x: pose.neck.x + side * 13 * k, y: pose.neck.y - 24 + 9 * k };
    pose.hip = { x: x - side * (3 + 12 * k), y: y + 56 + 42 * k };
    standLegs(pose, side, k, [27, 4], [24, 36], [-8, 34], [-42, 38]);
    const sh = { x: pose.neck.x, y: pose.neck.y + 8 };
    put(near, sh, mix(pose['hand' + near], { x: sh.x + side * 12, y: f.floorY - 4 }, k));
    put(far, sh, mix(pose['hand' + far], { x: sh.x - side * 14, y: sh.y + 30 }, k));
    return true;
  }
  // Life Giver, Self Heal: đứng đối diện, đặt tay lên ngực Giorno
  pose.face = turn;
  const c = chestOf(f);
  pose.neck = { x: x + turn * 5 * k, y: y + 5 * k };
  pose.head = { x: pose.neck.x + turn * 6 * k, y: pose.neck.y - 22 };
  pose.hip = { x: x - turn * 5 * k, y: y + 59 };
  standLegs(pose, turn, k, [15, 24], [16, 52], [-13, 26], [-30, 52]);
  const sh = { x: pose.neck.x, y: pose.neck.y + 8 };
  const breath = atk.gio === 'heal' && live ? Math.sin(now / 130) * 2 : 0;
  put(near, sh, mix(pose['hand' + near], { x: c.x + side * 12, y: c.y + breath }, k));
  put(far, sh, mix(pose['hand' + far], atk.gio === 'heal' ? { x: c.x + side * 13, y: c.y + 20 - breath } : { x: sh.x - turn * 14, y: sh.y + 38 }, k));
  return true;
}
// Giorno: cúi chìa tay về phía đất lúc gọi rễ, đứng yên đặt tay lên ngực lúc chữa lành
export function giornoStance(f, now, moving) {
  if (!giornoOut(f, now) || moving) return null;
  const thrown = now >= f.attack.start;
  if (f.attack.gio === 'fish') return thrown ? { lean: 0.35, low: 12, legs: [-0.73, -0.03, 0.6, 0.84], k: 0.3 } : { lean: -0.17, low: 5, legs: [-0.52, -0.07, 0.35, 0.52], k: 0.22 };
  if (f.attack.gio === 'tree') return thrown ? null : { lean: 0.28, low: 28, legs: [-1.22, 0.63, -0.94, 0.9], k: 0.28 };
  if (f.attack.gio === 'snake') return { lean: -0.07, low: 4, legs: [-0.24, -0.07, 0.17, 0.1], k: 0.2 };
  return f.attack.gio === 'root' ? { lean: 0.3, low: 16, legs: [-0.6, 0.05, 0.42, 0.66], k: 0.26 } : { lean: f.attack.gio === 'heal' ? 0.1 : -0.04, low: 6, legs: [-0.3, -0.02, 0.26, 0.36], k: 0.2 };
}
// Vừa bị cây hất lên: co gối, hai tay chìa ra sau (Fighter hỏi cả lúc đang trên không)
export const giornoLeap = (f, now) => (f.attack?.gio === 'tree' && now >= f.attack.start && now < f.attack.end ? { lean: 0.24, low: 0, legs: [-1.46, 0.24, -0.8, 0.52], k: 0.24 } : null);
// Tay Giorno lúc lấy đà, lúc ra đòn: [tay gần, tay xa], tính từ vai, x về phía trước
const HANDS = {
  fish: [[[-18, -53], [48, 29]], [[57, -4], [-26, 48]]],
  tree: [[[-32, 45], [53, 4]], [[-32, 41], [-17, 52]]],
  snake: [[[52, 22], [-3, 54]], [[52, 22], [-3, 54]]],
};
export function giornoHand(f, s, now) {
  if (!giornoOut(f, now)) return null;
  const front = s === (f.face > 0 ? 'R' : 'L');
  const sh = f.shoulder();
  const two = HANDS[f.attack.gio];
  if (two) {
    const [x, y] = two[now >= f.attack.start ? 1 : 0][front ? 0 : 1];
    return { x: sh.x + f.face * x, y: sh.y + y };
  }
  if (f.attack.gio === 'root') return front ? { x: sh.x + f.face * 40, y: sh.y + 34 } : null;
  if (f.attack.gio === 'frog') return front ? { x: sh.x + f.face * 20, y: sh.y + 34 } : null; // chìa tay đỡ ếch
  return front ? { x: sh.x + f.face * 14, y: sh.y + 20 } : null;
}

// ---------- Hình ----------
// Vẽ TRƯỚC người: rễ nằm trên đất
export function drawGiornoBack(g, f, now) {
  if (!f.gio) return;
  for (const r of f.gio.husks) drawRoot(g, r);
  for (const q of f.gio.life) {
    if (q.kind === 'root') drawRoot(g, q);
    if (q.kind === 'tree') drawTree(g, q);
  }
}
const WHITE = (q) => (q.hit > 90 ? 0xffffff : null); // vừa dội đòn: chớp trắng
function drawTree(g, q) {
  const shake = q.hit > 0 ? Math.sin(q.hit * 0.9) * 3 : 0;
  begin(g, q.x, 1, 1, WHITE(q));
  treeAt(px({ x: q.x + shake, y: q.y }), q.t / 1000, growOf(q));
}
const SIZE = { fish: 1.15, snake: 1.35 }; // vẽ to bấy nhiêu lần, như trang phác thảo
const BRICKS = [flat('#a5553a'), '#74351f'];
function drawBrick(g, x, y, face, k) {
  begin(g, x, face);
  const m = px({ x, y }, 0, k);
  nP(m, '-10,-5! 10,-5! 10,5! -10,5!', BRICKS[0]);
  F(m, '-10,-5! 10,-5! 10,-1.6! -10,-1.6!', BRICKS[1]);
}
function drawSnake(g, q) {
  const B = TUNE.snake;
  const end = q.left < 1200 && Math.floor(q.left / 90) % 2 ? 0.6 : 1; // sắp hết giờ: chớp mờ
  if (q.act === 'born' && !q.air && q.b < B.born) {
    const k = q.b / B.born;
    if (k < 0.55) return drawBrick(g, q.x, q.y - 6.5, q.face, SIZE.snake * (1 - 0.5 * k));
    begin(g, q.x, q.face, 1, 0xfff6c0);
    return snakeAt(px(q, 0, SIZE.snake * (0.35 + 0.65 * seg(k, 0.55, 1))), 0);
  }
  if (q.act === 'born') return drawBrick(g, q.x, q.y - 6.5, q.face, SIZE.snake);
  begin(g, q.x, q.face, end, WHITE(q));
  let [rear, bite, dx] = [0, 0, 0];
  if (q.act === 'bite') {
    const [up, snap] = [out3(seg(q.b, 0, B.rise)), seg(q.b, B.rise, B.rise + 50)];
    const back = seg(q.b, B.rise + B.snap, B.rise + B.snap + B.back);
    rear = (q.tall ? up : 0.45 * up * (1 - snap)) * (1 - back);
    bite = (0.3 * up + 0.7 * snap) * (1 - back);
    dx = (-7 * up + 15 * snap) * (1 - back); // rụt lại rồi lao tới
  }
  return snakeAt(px({ x: q.x + dx, y: q.y }, 0, SIZE.snake), q.t / 1000, rear, bite);
}
function drawFlop(g, q) {
  const end = q.phase === 'loose' && TUNE.fish.flop - q.t < 1000 && Math.floor(q.t / 90) % 2 ? 0.6 : 1;
  begin(g, q.x, q.face, end, WHITE(q));
  const chew = q.phase === 'bite' ? 0.5 + 0.5 * Math.sin(q.t / 45) : 0.5 + 0.5 * Math.sin(q.t / 110);
  piranhaAt(px(q, q.phase === 'bite' ? 0.15 + Math.sin(q.t / 60) * 0.08 : q.turn, SIZE.fish), q.t / 1000, chew);
}
// GameScene.drawProjectile hỏi: cá đang bay, hay bản sao cột Super Fly dội lại
export function drawFish(g, p) {
  if (p.kind !== 'piranha') return false;
  const face = Math.sign(p.vx) || 1;
  begin(g, p.x, face);
  piranhaAt(px(p, Math.atan2(-p.vy, Math.abs(p.vx) || 0.01), SIZE.fish), (p.flown || p.x) / 900, 1);
  return true;
}
// Cài áo trong tay Giorno lúc lấy đà ném, thành cá ở nửa sau
function drawPinch(g, f, now) {
  const atk = f.attack;
  if (now >= atk.end) return;
  const k = 1 + (now - atk.start) / atk.windup;
  if (atk.gio === 'fish' && k < 1) {
    const h = handAt(f);
    const at = { x: h.x, y: h.y - 14 }; // cầm ở mép dưới, không che bàn tay
    begin(g, at.x, f.face, 1, k > 0.5 && k < 0.62 ? 0xfff6c0 : null);
    if (k < 0.5) ITEMS.giorno.brooch(px(at, 0, 1.2));
    else piranhaAt(px(at, 0.2, SIZE.fish * (0.4 + 0.6 * seg(k, 0.5, 0.8))), now / 1000, 0.5 + 0.5 * Math.sin(now / 50));
  }
  if (atk.gio === 'snake' && k > 0.25 && k < 1) drawBrick(g, f.x + atk.dir * (BRICK + 50), f.floorY - 6.5, atk.dir, SIZE.snake);
}
// Ba thân rễ to cuốn quanh nhau như dây thừng: [dày bấy nhiêu, màu, mép tối, vệt sáng, thớ vỏ]
const BRAID = [
  [13, 0x8a5e3b, 0x4d301c, 0xb58a5c, 0x6a4529],
  [11.5, 0x7a5031, 0x432917, 0xa67a50, 0x5b3a22],
  [10, 0x996d48, 0x573822, 0xc49a6c, 0x77502f],
];
const [SOIL, SOIL_D, SOIL_H] = [0x5d4431, 0x3a291d, 0x7d6047];
const TURN = (Math.PI * 2) / 150; // cuốn hết một vòng trong 150 điểm
const LAYERS = 6; // khúc nào ở phía sau thì vẽ trước
const RISE = 130; // mỗi khúc trồi từ dưới đất lên trong bấy lâu
const DEEP = 70; // lúc chưa trồi thì nằm sâu bấy nhiêu

// Màu héo: xanh nâu tươi → vàng úa → xám khô. q: 0 tươi, 1 khô hẳn; nhớ sẵn 16 nấc
const TINTS = new Map();
const blend = (a, b, k) => [16, 8, 0].reduce((c, s) => c | (Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * k) << s), 0);
function faded(color, q) {
  if (q <= 0) return color;
  const n = Math.round(q * 16);
  const key = color * 32 + n;
  if (!TINTS.has(key)) {
    const light = (((color >> 16) & 255) + ((color >> 8) & 255) + (color & 255)) / 765;
    const [sere, ash] = [blend(0x3b2a10, 0xe0bd62, light * 1.25), blend(0x2b2823, 0xc9c2b4, light * 1.15)];
    const v = n / 16;
    TINTS.set(key, v < 0.45 ? blend(color, sere, v / 0.45) : blend(sere, ash, (v - 0.45) / 0.55));
  }
  return TINTS.get(key);
}

function drawRoot(g, r) {
  const n = r.pts.length - 1;
  if (n < 1) return;
  const old = clamp((r.dry || 0) / WITHER, 0, 1);
  const sink = seg(old, 0.74, 1) ** 2; // héo khô rồi mới mục, lún xuống đất
  const shake = r.hit > 0 ? Math.sin(r.hit * 0.9) * 3 : 0;
  const flash = r.hit > 90;
  const long = n * STEP;
  const rnd = (i) => hash(i + r.no * 17);
  // Khúc cách gốc d đã héo tới đâu: lan dần từ chỗ r.x
  const heart = Math.abs((r.x ?? 0) - r.pts[0].x);
  const dry = (d) => (old ? clamp((old - (0.34 * Math.abs(d - heart)) / Math.max(heart, long - heart, 1)) / 0.42, 0, 1) : 0);
  const age = (d) => r.t - (d / TUNE.root.speed) * FRAME; // khúc này trồi lên được bấy lâu
  // Trồi quá đà một chút rồi lún lại
  const up = (d) => {
    const v = clamp(age(d) / RISE, 0, 1) - 1;
    return (1 + 2.4 * v * v * v + 1.4 * v * v) * (1 - sink);
  };
  // Mặt đất ở chỗ cách gốc d
  const land = (d) => {
    const i = clamp(d / STEP, 0, n);
    const j = Math.min(n - 1, Math.floor(i));
    const [p, q] = [r.pts[j], r.pts[j + 1]];
    return { x: p.x + (q.x - p.x) * (i - j), y: p.y + (q.y - p.y) * (i - j) };
  };
  // Hai đầu cắm xuống đất, ở giữa uốn lên uốn xuống
  const bed = (d) => {
    const end = Math.min(1, d / 46) * Math.min(1, (long - d) / 62);
    return -18 + 43 * Math.sin((end * Math.PI) / 2) + Math.sin(d * 0.036 + r.no * 1.7) * 9 * end;
  };
  const N = n * 2;
  const roots = BRAID.map(([w0], k) => {
    const line = [];
    for (let i = 0; i <= N; i++) {
      const d = (i / N) * long;
      const p = land(d);
      const thin = Math.min(1, 0.6 + d / 90) * Math.min(1, 0.4 + (long - d) / 130); // thuôn dần về ngọn
      const q = dry(d);
      const w = w0 * thin * (1 - 0.5 * q - 0.14 * q * Math.sin(d * 0.31 + k * 2)) * (0.88 + 0.16 * Math.sin(d * 0.09 + k * 2.3 + r.no) + 0.1 * rnd(k * 31 + (i >> 2)));
      const t = d * TURN * (1 + 0.07 * k) + (k * Math.PI * 2) / 3 + r.no;
      line.push({ x: p.x + shake, y: p.y - bed(d) * (1 - 0.42 * q) - Math.sin(t) * 14 * thin * (1 - 0.3 * q) + (1 - up(d)) * DEEP, z: Math.cos(t), w, q, floor: p.y + 1 });
    }
    return bend(line, r.dir);
  });
  // Khúc từ p tới q, chiếm phần từ a tới b của bề dày (1: mép trên, -1: mép dưới). Phần dưới mặt đất thì không vẽ
  const band = (p, q, a, b) => {
    const at = (o, v) => Math.min(o.floor, o.y + o.ny * o.w * v);
    const [x0, y0, x1, y1] = [p.x + p.nx * p.w * a, at(p, a), q.x + q.nx * q.w * a, at(q, a)];
    const [x2, y2, x3, y3] = [q.x + q.nx * q.w * b, at(q, b), p.x + p.nx * p.w * b, at(p, b)];
    if (y0 >= p.floor && y1 >= q.floor && y2 >= q.floor && y3 >= p.floor) return;
    g.fillTriangle(x0, y0, x1, y1, x2, y2);
    g.fillTriangle(x0, y0, x2, y2, x3, y3);
  };
  const rope = (line, colors) => {
    colors.forEach(([color, a, b]) => {
      g.fillStyle(flash ? 0xffffff : color, 1);
      for (let i = 1; i < line.length; i++) band(line[i - 1], line[i], a, b);
    });
  };
  // Rễ con: tách khỏi thân, uốn vòng qua rồi cắm xuống đất
  const twig = (i, front) => {
    const d = i * STEP;
    const h = rnd(i * 5 + 2);
    const side = rnd(i * 7 + 1) < 0.5 ? -1 : 1;
    const span = 26 + 26 * h;
    const d2 = d + side * span;
    if (d < 40 || d2 < 8 || d2 > long - 14) return;
    const [p, q] = [land(d), land(d2)];
    const dead = dry(d);
    const drop = (1 - up(Math.max(d, d2))) * DEEP + dead * 9;
    const top = bed(d) * (1 - 0.42 * dry(d)) + (front ? 2 : 13) * (1 - 0.8 * dry(d));
    const line = [];
    for (let j = 0; j <= 7; j++) {
      const u = j / 7;
      const v = 1 - u;
      line.push({
        x: p.x + (q.x - p.x) * (1 - v * v) + shake,
        y: v * v * (p.y - top) + 2 * u * v * (p.y - top - (13 + 9 * h) * (1 - 0.6 * dead)) + u * u * (q.y + 9) + drop + Math.sin(u * 9 + i) * 1.2,
        w: (4.6 - 2.4 * u) * (1 - 0.55 * dead), floor: p.y + (q.y - p.y) * u + 1,
      });
    }
    const [, bark, dark, light] = BRAID[i % 3].map((c, j) => (j ? faded(c, dead) : c));
    rope(bend(line, r.dir * side), [[dark, 1, -1], [bark, 0.7, -0.4], [light, 0.55, 0.15]]);
  };

  // Đất nứt ra dưới chân rễ
  const cut = r.plat >= 0 ? 6 : 15; // bục mỏng: vết nứt ngắn
  for (let i = 0; i <= n; i++) {
    const v = clamp(age(i * STEP) / 160, 0, 1) * (1 - sink);
    if (v <= 0 || rnd(i * 3) < 0.35) continue;
    const p = r.pts[i];
    const x = (rnd(i + 40) - 0.5) * 22;
    const l = cut * (0.5 + rnd(i + 9)) * v;
    g.lineStyle(2.2, SOIL_D, 0.75);
    g.lineBetween(p.x, p.y, p.x + x * 0.3, p.y + l * 0.45);
    g.lineStyle(1.3, SOIL_D, 0.75);
    g.lineBetween(p.x + x * 0.3, p.y + l * 0.45, p.x + x, p.y + l);
  }
  for (let i = 4; i < n; i += 7) twig(i, false);
  for (let layer = 0; layer < LAYERS; layer++) {
    roots.forEach((line, k) => {
      let [, bark, dark, light, grain] = BRAID[k];
      for (let i = 0; i < N; i++) {
        const [p, q] = [line[i], line[i + 1]];
        if (old) [, bark, dark, light, grain] = BRAID[k].map((c, j) => (j ? faded(c, p.q) : c));
        const z = (p.z + q.z) / 2;
        if (Math.min(LAYERS - 1, Math.floor(((z + 1) / 2) * LAYERS)) !== layer) continue;
        g.fillStyle(flash ? 0xffffff : dark, 1);
        band(p, q, 1, -1);
        if (flash) continue;
        g.fillStyle(z > -0.5 ? bark : grain, 1); // khúc nằm sau thì tối hơn
        band(p, q, 0.84, -0.5);
        if (z < -0.35) continue;
        g.fillStyle(light, 1);
        band(p, q, 0.68, 0.44);
        // Thớ vỏ: những đường rãnh đứt quãng dọc thân
        g.fillStyle(grain, 1);
        if ((i + k * 3) % 7 < 5) band(p, q, 0.2, 0.05);
        if ((i + k * 5) % 9 < 5) band(p, q, -0.18, -0.32);
        // Mắt gỗ
        if ((i + k * 9 + r.no) % 23 === 0 && z > 0.2 && p.y < p.floor - 7) {
          const lean = Math.atan2(q.y - p.y, q.x - p.x);
          knot(g, p.x, p.y, p.w * 0.62, p.w * 0.42, lean, dark);
          knot(g, p.x, p.y, p.w * 0.42, p.w * 0.25, lean, light);
          knot(g, p.x, p.y, p.w * 0.2, p.w * 0.12, lean, dark);
        }
      }
    });
  }
  for (let i = 5; i < n; i += 6) twig(i, true);
  // Vỏ khô bong ra, rơi lả tả
  if (old > 0.12) {
    for (let i = 1; i < n; i++) {
      for (let j = 0; j < 2; j++) {
        const v = (old * 3.2 + rnd(i * 7 + j * 3)) % 1;
        const q = dry(i * STEP);
        if (q < 0.35 || rnd(i * 5 + j + Math.floor(old * 3.2 + rnd(i * 7 + j * 3))) < 0.45) continue;
        const p = r.pts[i];
        const x = p.x + (rnd(i + j * 9) - 0.5) * 16 + Math.sin(v * 7 + i) * 7;
        const y = p.y - bed(i * STEP) * (1 - v);
        const w = 2.2 + 2.2 * rnd(i * 3 + j);
        const c = Math.cos(v * 9 + i);
        g.fillStyle(faded(j ? BRAID[0][1] : BRAID[1][3], q), 1 - v * v);
        g.fillPoints([{ x: x - w, y: y - w * 0.5 * c }, { x, y: y - w * 0.7 }, { x: x + w, y: y + w * 0.5 * c }, { x, y: y + w * 0.5 }], true);
      }
    }
  }
  // Đất bị đội lên hai bên chân rễ, và những cục đất bắn lên lúc rễ trồi
  for (let i = 0; i <= n; i++) {
    const d = i * STEP;
    const t = age(d);
    if (t <= 0) continue;
    const p = r.pts[i];
    const heap = clamp(t / 140, 0, 1) * (1 - sink) * (i < 3 || i > n - 3 ? 1.5 : 1);
    const h = rnd(i * 11);
    if (h > 0.4 || i < 3 || i > n - 3) {
      const w = (11 + 9 * h) * heap;
      const y = (4 + 5 * rnd(i * 13)) * heap;
      const x = p.x + (h - 0.5) * 12;
      const hill = (k, up, color) => {
        const pts = [];
        for (let j = 0; j <= 8; j++) {
          const c = (j * Math.PI) / 8;
          pts.push({ x: x - Math.cos(c) * w * k, y: p.y + 1 - Math.sin(c) * y * up * (0.86 + 0.28 * rnd(i * 3 + j)) });
        }
        g.fillStyle(color, 1);
        g.fillPoints(pts, true);
      };
      hill(1, 1, SOIL_D);
      hill(0.8, 0.72, SOIL);
      g.fillStyle(SOIL_H, 1);
      g.fillEllipse(x - w * 0.2, p.y - y * 0.42, w * 0.5, y * 0.22);
    }
    if (t > 620) continue;
    for (let j = 0; j < 2; j++) {
      const v = t / FRAME;
      const h = rnd(i * 19 + j * 3);
      const y = p.y - (4.5 + 5 * h) * v + 0.24 * v * v;
      if (y > p.y) continue;
      const x = p.x + (rnd(i * 23 + j) - 0.35) * 4.4 * r.dir * v;
      const w = 2 + 3.4 * rnd(i * 29 + j);
      const c = Math.cos(v * 0.3 + i) * w;
      const e = Math.sin(v * 0.3 + i) * w;
      g.fillStyle(j ? SOIL : SOIL_H, 1);
      g.fillPoints([{ x: x + c, y: y + e }, { x: x - e, y: y + c }, { x: x - c * 0.8, y: y - e * 0.8 }, { x: x + e, y: y - c }], true);
    }
  }
}
// Tính pháp tuyến (luôn hướng lên trên) cho từng điểm của đường line đi về phía dir
function bend(line, dir) {
  line.forEach((p, i) => {
    const [c, e] = [line[Math.max(0, i - 1)], line[Math.min(line.length - 1, i + 1)]];
    const l = Math.hypot(e.x - c.x, e.y - c.y) || 1;
    p.nx = ((e.y - c.y) / l) * dir;
    p.ny = (-(e.x - c.x) / l) * dir;
  });
  return line;
}
function knot(g, x, y, a, b, lean, color) {
  const [c, s] = [Math.cos(lean), Math.sin(lean)];
  const pts = [];
  for (let i = 0; i < 8; i++) {
    const [u, v] = [Math.cos((i * Math.PI) / 4) * a, Math.sin((i * Math.PI) / 4) * b];
    pts.push({ x: x + u * c - v * s, y: y + u * s + v * c });
  }
  g.fillStyle(color, 1);
  g.fillPoints(pts, true);
}

// Vẽ SAU người: ếch, linh hồn của đối thủ, đốm sáng lúc chữa lành
export function drawGiornoFront(g, f, now) {
  const { gio } = f;
  if (!gio) return;
  for (const q of gio.life) {
    if (q.kind === 'frog') drawFrog(g, f, q, now);
    else if (q.kind === 'snake') drawSnake(g, q);
    else if (q.kind === 'fish') drawFlop(g, q);
  }
  const atk = f.attack;
  if (atk?.gio) drawPinch(g, f, now);
  if (atk?.gio === 'heal' && now >= atk.start && now < atk.until) {
    for (let i = 0; i < 12; i++) {
      const v = (now / (900 + 300 * hash(i)) + hash(i * 7)) % 1;
      const q = (gio.healing && who(f.scene, gio.patient)) || f; // đốm sáng bay quanh người đang được chữa
      const x = q.x + (hash(i * 3) - 0.5) * 76 + Math.sin(now / 260 + i) * 5;
      const y = q.floorY - 10 - v * 170;
      const s = (3 + 3 * hash(i + 5)) * Math.sin(Math.PI * v);
      g.fillStyle(i % 3 ? GOLD : 0x9dff8a, 0.9);
      g.fillPoints([{ x, y: y - s * 1.6 }, { x: x + s, y }, { x, y: y + s * 1.6 }, { x: x - s, y }], true);
    }
  }
  const s = gio.soul;
  if (!s) return;
  const o = who(f.scene, s.who);
  const show = Math.min(1, s.t / 160) * (s.left < 90 ? s.left / 90 : 1);
  // Lơ lửng: người ngả theo hướng bay, chân kéo lại phía sau
  const p = standingPose(s.x, s.y + 28 + Math.sin(now / 210) * 4, s.face, false, clamp(s.vx * s.face * 0.03, -0.35, 0.45));
  for (const side of ['L', 'R']) {
    const w = Math.sin(now / 240 + (side === 'L' ? 0 : 1.7)) * 4;
    p['foot' + side].x -= s.vx * 1.6 + w;
    p['foot' + side].y -= Math.abs(s.vx) * 0.5 + 4;
    p['knee' + side].x -= s.vx * 0.5;
    p['hand' + side].x -= s.vx * 0.9 - w;
    p['elbow' + side].x -= s.vx * 0.4;
  }
  flames(g, bodyShape(p), now, AURA, 0.85 * show);
  drawFigure(g, p, o.look, 0.62 * show);
}
function drawFrog(g, f, q, now) {
  const white = q.hit > 90 ? 0xffffff : null;
  begin(g, q.x, q.face, 1, white);
  if (q.phase === 'chest') {
    // Bám ngực: bụng áp vào áo, đầu ngóc lên
    const k = FROG * out3(clamp(q.t / 160, 0, 1));
    const wob = Math.sin(now / 150) * 0.8;
    ITEMS.giorno.frog((x, y) => ({ x: q.x + (y + 2) * k, y: q.y - x * k + wob }));
    return;
  }
  const air = q.rest <= 0;
  const tilt = air ? clamp(-q.vy * 0.05, -0.6, 0.6) : 0;
  const puff = air ? 1 : 1 + 0.04 * Math.sin(now / 120); // ngồi thở
  const end = TUNE.frog.ms - q.t;
  if (end < 1500 && Math.floor(now / 90) % 2) begin(g, q.x, q.face, 0.6, white); // sắp chết: chớp mờ
  ITEMS.giorno.frog(px(q, tilt, FROG * puff));
}

// ---------- Máy điều khiển Giorno ----------
// Mốc: số của chiêu lúc bài đánh dưới đây được viết (2026-12-28). Máy so TUNE với mốc rồi tự đổi cách đánh (src/aitune.js).
// KHÔNG sửa bảng này khi chỉnh TUNE, sửa theo là máy hết biết số đã đổi. Chỉ sửa khi viết lại bài đánh.
// power: tổng sát thương (cộng điểm cho hiệu ứng riêng); time: lấy đà cộng thu về (ms)
const MARK = {
  basic: { power: 12, time: 600, reach: 122 },
  rush: { power: 37.5, time: 460, reach: 176, range: 135 },
  root: { power: 20, time: 640, reach: 450, range: 430 },
  sense: { power: 28, time: 840, reach: 122 },
  fish: { power: 25, time: 600 },
  tree: { power: 20, time: 620 },
  snake: { power: 30, time: 660 },
  heal: { power: 50, time: 2360 },
};
const { worth, longer, closeIn } = gauge(TUNE, MARK, {
  basic: (B) => B.damage,
  rush: (B) => B.damage * B.hits,
  root: (B) => B.damage,
  fish: (B) => B.damage,
  tree: (B) => B.damage,
  snake: (B) => B.damage * 2, // một con cắn được khoảng hai lần
  sense: (B) => B.damage + B.ms / 100, // tách hồn một giây đáng bằng 10 máu
  heal: (B) => B.hp,
}, { heal: (B) => B.windup + B.ms + B.lag });
const basicAt = () => Math.max(60, 190 + longer('basic')); // vào gần bấy nhiêu thì đánh thường
const HELD = { fish: SLOT.rush, tree: SLOT.root, snake: SLOT.frog }; // chiêu giữ nút ở ô nào
function giornoPlan(me, foe, gap, now, scene) {
  const plan = weigh((can) => giornoPick(me, foe, gap, now, scene, can), {
    worth, slots: [['rush', 'fish'], ['root', 'tree'], ['snake'], ['sense']], jab: { ready: me.basicReady(now) >= 1 && gap < basicAt(), key: 'basic' },
  });
  me.gio.pick = plan && plan.key in HELD ? plan.key : '';
  return plan;
}
// Cây (hay thân cây sắp mọc) che được đường từ foe tới me không
const sheltered = (me, foe) => living(me).some((q) => q.kind === 'tree' && q.left > 600 && (q.x - me.x) * (foe.x - q.x) > 0);
// Bài đánh (bình tĩnh, quan sát, gài bẫy): đối thủ áp sát thì gọi ếch lên ngực chờ họ đánh vào; họ đứng vừa tầm trên đất thì cho rễ lao tới;
// sát người thì đấm tách hồn rồi dồn trọn Useless Rush và USELESS! vào cái xác đứng im; được yên thì đứng chữa lành.
// Có vật của đối thủ sắp bay tới từ phía trước, hay họ đang giơ súng: kịp gọi ếch ra hứng
function shotComing(me, foe, scene) {
  const T = me.torso.position;
  const wait = (TUNE.frog.windup + 80) / FRAME;
  if (foe.gunMode && foe.gunMode !== 'duel') return true;
  return scene.projectiles.some((p) => {
    if (!isFoe(p.owner, me) || p.pinned || p.falling || p.harmless || p.dead) return false;
    const [dx, dy] = [T.x - p.x, T.y - p.y];
    const v = Math.hypot(p.vx, p.vy);
    if (v < 2 || Math.sign(p.vx) !== Math.sign(foe.x < me.x ? 1 : -1) || Math.abs(p.vx) < v * 0.3) return false;
    const n = (dx * p.vx + dy * p.vy) / (v * v); // còn mấy khung nữa thì tới gần nhất
    return n > wait * 0.7 && n < wait + 80 && Math.hypot(dx - p.vx * n, dy - p.vy * n) < 90 + p.r;
  });
}
// can: ô nào được đưa ra (weigh hỏi lại khi có chiêu đáng hơn hẳn)
function giornoPick(me, foe, gap, now, scene, can) {
  const ready = (i) => me.specialReady(now, i) >= 1;
  const use = (i) => can(i) && ready(i);
  const { gio } = me;
  const held = (kind) => can(HELD[kind]) && gio.wait[kind] <= 0 && canSpecial(me, HELD[kind]);
  const go = (kind, odds, more) => ({ slot: HELD[kind], key: kind, odds, now: true, ...more });
  const dy = Math.abs(me.torso.position.y - foe.torso.position.y);
  const calm = !foe.isStunned(now);
  gio.want = '';
  if (gio.soul) {
    // Đối thủ đang đứng im: dồn đòn
    const near = closeIn('rush');
    if (ready(SLOT.rush) && gio.soul.left > TUNE.rush.windup + 150) return { slot: SLOT.rush, must: true, odds: gap < near && dy < 90 ? 0.6 : 0, close: gap > near, now: gap < near, range: near };
    return null;
  }
  const hurt = me.hp < me.maxHp * 0.7 && me.maxHp - me.hp >= TUNE.heal.hp;
  // Ếch bám trước ngực che mọi đòn phía trước gần hai giây, vừa đủ một lần chữa
  const chest = chestFrog(me);
  const guarded = !!chest && TUNE.frog.cling - chest.t > TUNE.heal.ms * 0.6 && gap > 110 && (foe.x - me.x) * me.face > 0;
  const safe = guarded || gap > 430 || (!calm && gap > 260) || (dy > 260 && gap > 200);
  if (ready(SLOT.hand) && hurt && safe && me.isGrounded() && (guarded || !(foe.attack && now < foe.attack.until))) {
    if (me.slot === SLOT.hand) gio.want = 'heal';
    return { slot: SLOT.hand, key: 'heal', must: true, odds: guarded ? 0.3 : me.hp < me.maxHp * 0.4 ? 0.1 : 0.04, now: true };
  }
  const rush = ready(SLOT.rush);
  const far = longer('rush');
  const arm = longer('sense');
  if (use(SLOT.hand) && gap < 200 + arm && dy < 90 && (rush || me.basicReadyAt < now + 700)) {
    // Lấy đà nửa giây: đấm lúc họ còn hở, hay ít nhất là lúc họ vừa đánh xong, chưa cắt ngang được
    const at = lead(me, foe, TUNE.sense.windup + 60);
    if (openFor(foe, now) > TUNE.sense.windup * need(0.6, worth('sense')) && at.d < 185 + arm) return { slot: SLOT.hand, key: 'sense', odds: me.sharp ? 0.6 : 0.3, now: true };
    if (foe.basicReadyAt > now + TUNE.sense.windup && (me.sharp ? at.d < 150 + arm && Math.abs(at.dy) < 90 : gap < 160 + arm)) return { slot: SLOT.hand, key: 'sense', odds: me.sharp ? 0.12 : 0.07, now: true };
  }
  if (use(SLOT.rush) && gap < 200 + far && (me.sharp || !use(SLOT.hand))) {
    if (me.sharp ? sureRush(me, foe, TUNE.rush) : gap < 130 + far && dy < 80) return { slot: SLOT.rush, key: 'rush', odds: me.sharp ? 0.5 : 0.08, now: me.sharp, close: !me.sharp, range: closeIn('rush') };
  }
  // Cây: họ dính sát mà mình không còn đòn nào hồi, hay đang yếu thế thì hất ra rồi thoát lên cao; có vật sắp bay tới từ xa thì dựng lên che
  if (held('tree') && me.isGrounded() && calm) {
    if (gap < TUNE.tree.range && dy < 70 && (!rush || me.hp < foe.hp)) return go('tree', me.sharp ? 0.3 : 0.12);
    if (gap > 260 && !sheltered(me, foe) && shotComing(me, foe, scene)) return go('tree', 0.2);
  }
  // Rắn: cứ hồi xong là thả, miễn là họ không ở sát để cắt ngang; nó tự bò tới trong lúc mình áp sát
  if (held('snake') && me.isGrounded() && gap > 170 && gap < TUNE.snake.range && dy < 160) return go('snake', gap > 260 || !calm ? 0.2 : 0.06);
  // Cá: ném khi họ ở xa vừa phải, đang đứng đất hay đang hở; họ mà vung tay đánh con cá thì tự chịu đòn
  if (held('fish') && gap > 150 && gap < TUNE.fish.range && dy < 200 && !(foe.attack?.flurry && now < foe.attack.until)) return go('fish', openFor(foe, now) > 200 || !calm ? 0.35 : foe.isGrounded() ? 0.12 : 0.04);
  // Ếch: gọi đúng lúc họ sắp vào tầm đánh, hay lúc rảnh ở xa để có con nhảy sẵn quanh map
  const coming = -(foe.torso.velocity.x * Math.sign(foe.x - me.x)) > 2;
  if (use(SLOT.frog) && !chest && calm) {
    if (shotComing(me, foe, scene)) return { slot: SLOT.frog, odds: 0.35, now: true };
    if (gap < 320 && (coming || gap < 220)) return { slot: SLOT.frog, odds: 0.12, now: true };
    if (gap > 500) return { slot: SLOT.frog, odds: 0.01, now: true };
  }
  if (use(SLOT.root) && me.isGrounded() && foe.isGrounded() && Math.abs(foe.floorY - me.floorY) < 30 && gap > 110 && gap < closeIn('root')) {
    const open = openFor(foe, now);
    if (!me.sharp || open > 250 || coming || chance(0.02)) return { slot: SLOT.root, key: 'root', odds: open > 250 ? 0.3 : 0.05, now: true };
  }
  if (use(SLOT.rush) && gap < 130 + far && dy < 80 && !me.sharp) return { slot: SLOT.rush, key: 'rush', odds: 0.05, close: true, range: closeIn('rush') };
  return null;
}
// Hồn đối thủ đang ở ngoài: chạy tới xác mà đấm, Rush còn thì để Rush đánh trước
function giornoAdvice(me, foe, now) {
  const s = me.gio.soul;
  if (!s) return null;
  const gap = Math.abs(foe.x - me.x);
  const dy = Math.abs(me.torso.position.y - foe.torso.position.y);
  const rush = me.specialReady(now, SLOT.rush) >= 1 && s.left > TUNE.rush.windup + 150;
  if (!rush && me.basicReady(now) >= 1 && gap < basicAt() - 20 && dy < 100) return { basic: true, aim: me.aimAt(foe) };
  return { move: gap > 100 ? Math.sign(foe.x - me.x) || 1 : 0, stay: gap < 260 };
}

// TEAM BATTLE: chạy tới đồng đội yếu máu mà chữa (Self Heal), lúc đối thủ ở xa cả hai. Mình yếu hơn thì để tự chữa mình
function giornoHelp(me, foe, now) {
  if (me.gio.soul || me.specialReady(now, SLOT.hand) < 1) return null;
  const to = neediest(me, foe, now, (q) => Math.abs(foe.x - q.x) > 330 && (q.lost.length > 0 || q.maxHp - q.hp >= TUNE.heal.hp) && q.hp / q.maxHp <= me.hp / me.maxHp);
  return to && { to, near: TUNE.heal.near - 40, slot: SLOT.hand, odds: 0.3, ready: () => (me.gio.want = 'heal') };
}

// Khối máy: ComAI, aisense, comsharp hỏi ở đây, không biết tên nhân vật. Nghĩa từng mục: đầu src/aisense.js
const ai = {
  plan: giornoPlan,
  basicAt,
  temper: () => ({ think: 1.1, space: 1.2, punish: 1.2, dodge: 1.1 }), // bình tĩnh, quan sát rồi mới đánh, dụ đối thủ ra đòn trước
  advice: giornoAdvice,
  help: giornoHelp,
  nursing: (f, q, now) => f.attack?.gio === 'heal' && now < f.attack.until && Math.abs(q.x - f.x) < TUNE.heal.near && (f.gio.healing ? f.gio.patient === q.seat : q.hp < q.maxHp || q.lost.length > 0),
  hold: (me, foe) => HELD[me.gio.pick] === me.slot && me.gio.wait[me.gio.pick] <= 0 && !(me.gio.pick === 'fish' && foe && shotComing(me, foe, me.scene)), // đang có đạn tới thì ô 1 là Useless Rush để đỡ
  healing: (me) => me.slot === SLOT.hand && me.gio.want === 'heal',
  mayBasic: (me) => !me.gio.soul || me.specialReady(me.scene.now, SLOT.rush) < 1,
  // Người khác dè chừng Giorno
  danger(f, now, o) {
    const { gio } = f;
    if (!gio || !o) return null;
    const r = growing(f);
    if (r && !r.sent) {
      // Rễ đang lao tới chân: nhảy
      const far = (o.x - tipOfRoot(r).x) * r.dir;
      if (far > -20) return { key: `r${r.no}`, leap: now + ((far - 40) / TUNE.root.speed) * FRAME - 170 };
    }
    // Rắn vừa ngóc đầu sắp cắn, hay đã bò tới sát chân: nhảy cho cao
    const s = gio.life.find((q) => q.kind === 'snake' && q.act !== 'born' && q.wait <= 0 && Math.abs(q.x - o.x) < TUNE.snake.reach + 70 && Math.abs(q.y - o.floorY) < 60);
    if (s) return { key: `s${s.no}:${Math.floor(s.t / 1200)}`, leap: now };
    if (!o.char.ai?.waits) return null; // người khác thì xem mirror
    // Ếch đang che ngay trước mặt, hay có sinh vật nằm giữa hai người ngang tầm tay: đứng chờ
    const side = Math.sign(f.x - o.x) || 1;
    const chest = chestFrog(f);
    if (chest) return (o.x - f.x) * f.face > 0 ? { key: `q${chest.no}`, still: true } : null;
    const q = living(f).find((c) => {
      if (c.kind === 'root' || c.kind === 'snake' || (c.kind === 'tree' && c.left <= 0)) return false; // nằm sát đất, tay không quét tới
      const d = (c.x - o.x) * side;
      return d > 0 && d < Math.min(170, Math.abs(f.x - o.x)) && Math.abs((c.kind === 'tree' ? c.y - 60 : c.y) - o.torso.position.y) < 70;
    });
    return q ? { key: `f${q.no}:${Math.floor(q.t / 1500)}`, still: true } : null;
  },
  // Đòn sắp ra có quét vào sinh vật nào không: đánh vào là tự ăn đòn. Sinh vật của chính mình thì không tính
  mirror(scene, o, aim, far, gap) {
    const T = o.torso.position;
    const a = { x: o.x, y: T.y - 20 };
    const w = { a, b: { x: a.x + aim.x * far, y: a.y + aim.y * far }, r: 22 };
    for (const g of scene.fighters) {
      if (!g.gio || g === o) continue;
      const chest = isFoe(g, o) && chestFrog(g);
      if (chest && -aim.x * g.face >= 0.25 && (g.x - o.x) * aim.x > 0 && Math.abs(g.x - o.x) < Math.max(far, gap) + 40) return { key: `q${chest.no}`, jump: true, stops: true };
      const q = struck(g, o).find((c) => touchLife(c, w));
      if (q) return { key: `m${q.no ?? q.id}:${Math.floor((q.t || 0) / 1500)}`, jump: q.kind !== 'tree' };
    }
    return null;
  },
  attack: (atk) => (atk.gio === 'root' ? { slip: false, dodge: 0 } : atk.gio ? { slip: false, touch: false, dodge: 0 } : null),
};

// ===================== KHAI BÁO NHÂN VẬT =====================
// ---------- Giorno Giovanna (Phần 5), Gold Experience ----------
// Stand cận chiến, đòn tay yếu hơn Jotaro, DIO. Lối chơi: gài sinh vật cho đối thủ đánh nhầm, tách hồn rồi dồn đòn. Khắc tinh: kẻ túm quăng, kẻ đánh từ sau lưng.
// Dáng đi, chạy (src/gait.js): thong thả, lưng thẳng, đầu ngẩng; chạy thì gọn người, tay vung ít
const GAIT = {
  walk: { width: 88, duty: 0.48, glide: 1.3, lift: 8, low: 6, bob: 3, lean: 0, roll: 0.03, head: 0, main: [0.02, 0.18, 0.11, 0.06], off: [0.02, 0.18, 0.11, 0.06] },
  run: { width: 97, duty: 0.37, glide: 1, lift: 23, low: 9, bob: 4, lean: 0.18, roll: 0.03, head: -0.02, main: [0, 0.6, 0.21, 0.12], off: [0, 0.6, 0.21, 0.12] },
};

const giorno = {
  id: 'giorno',
  tune: TUNE, // số liệu ở đầu file; trang design/chinh-so.html đọc và ghi khối này
  ai,
  name: 'Giorno Giovanna',
  stand: 'Gold Experience',
  standColor: GOLD,
  gait: GAIT,
  standMelee: true, // Gold Experience là Stand cận chiến: ra đánh thay Giorno, đánh xong biến mất
  strike: { word: 'USELESS!', voice: 'useless', css: '#ffe57a', tint: GOLD }, // tiếng hô và màu cú đấm nặng (oraImpact)
  look: { sn: 'giorno' }, // hình vẽ trong src/figures/stick/giorno.js
  standLook: { sn: 'ge', aura: [0xffb81e, 0xfff6c0, 0xffe05a] },
  basic: TUNE.basic,
  // Đứng yên mà đánh thường thì trúng người cách bấy nhiêu: 210 đo lúc tầm bằng mốc, chỉnh reach thì tự dài ngắn theo
  get basicSpan() {
    return 210 + longer('basic');
  },
  habits: { space: 1, bait: 1900, punish: 1, dodge: 1.5 }, // nết của máy base: đứng ngoài dụ đối thủ ra đòn trước rồi phạt
  specials: [
    tuned(TUNE.rush, {
      name: 'Useless Rush / Piranha Toss', // bấm / giữ
      hold: apart('fish'),
      gate: holdGate('fish'),
      blocks: true, // loạt đấm chặn được vật bay: máy dùng để đỡ (src/comparry.js)
      get duration() {
        const B = TUNE.rush;
        return B.windup + B.ms + B.lag;
      },
      run: (f, opp, now) => (f.heldWant ? either(f, now, 'rush', 'fish', false) : startFlurry(f, now, TUNE.rush, FISTS)),
    }),
    tuned(TUNE.root, {
      name: 'Root Surge / Tree of Life', // bấm / giữ
      hold: apart('tree'),
      get duration() {
        const B = TUNE.root;
        return B.windup + 60 + B.lag;
      },
      gate: holdGate('tree'),
      can: (f) => f.isGrounded(),
      dry: () => {},
      run: (f, opp, now) => either(f, now, 'root', 'tree', true),
    }),
    tuned(TUNE.frog, {
      name: 'Life Giver / Cold Blood', // bấm / giữ
      hold: apart('snake'),
      aimless: true, // không nhắm theo đường thẳng: máy khỏi ngại đồng đội đứng chắn
      get duration() {
        const B = TUNE.frog;
        return B.windup + 60 + B.lag;
      },
      gate: holdGate('snake'),
      run: (f, opp, now) => either(f, now, 'frog', 'snake', true),
    }),
    tuned(TUNE.sense, {
      name: 'Sensory Overload / Self Heal', // bấm / giữ
      get duration() {
        return TUNE.sense.windup + TUNE.sense.active + TUNE.sense.lag;
      },
      run(f, opp, now) {
        const B = TUNE.heal;
        if (armsOf(f) === 0) f.gio.want = 'heal'; // mất cả hai tay: chỉ còn chữa lành được
        if (f.gio.want === 'heal') f.busyUntil = f.standUntil = now + B.windup + B.ms + B.lag;
        startHand(f, now);
      },
    }),
  ],
};

export default giorno;
