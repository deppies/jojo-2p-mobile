// Cơ chế riêng của Giorno (Gold Experience): sinh vật dội đòn (ếch, rễ), tách hồn, chữa lành. Luật: design/chi-tiet/giorno.md.
// Dùng chung với Jotaro: USELESS! là ORA! (moves/jotaro.js), Useless Rush là đấm liên hoàn (src/flurry.js).
// Trạng thái là dữ liệu thuần nằm trong f.gio (mọi khoảng thời gian là số ms, không phải mốc giờ) nên Mandom tua lại được:
//   frog { no, phase 'chest' (đang bám ngực) | 'loose' (đang nhảy lung tung), t đã bấy lâu ở phase này, x, y tâm ếch, vx, vy, face, rest còn ngồi yên bấy lâu, hit vừa dội đòn, key đòn vừa tính }
//   root { no, dir, pts [{ x, y }] các điểm trên mặt đất, plat đứng trên bục nào, grow còn đang lao, t, left còn nằm bấy lâu, sent đã đánh trúng, hit, key }
//   husk: xác rễ đang héo, như root và dry đã héo bấy lâu, x héo lan từ chỗ nào
//   soul { t, left, x, y, vx, vy, push hướng đối thủ đang lái, face }: linh hồn của ĐỐI THỦ, đang ở ngoài xác
//   press đang giữ nút ở ô 4 bấy lâu (ms), -1: không giữ; want 'sense' | 'heal': bấm hay giữ; healed: Self Heal đã hồi được bao nhiêu, healing: đang hồi dở, patient: seat của người được hồi (mình hay đồng đội); limbs: lúc bắt đầu hồi thiếu mấy tay chân
// Đòn đang ra nằm trong f.attack.gio: 'root' | 'frog' | 'heal'; cú đấm tách hồn là f.attack.sense.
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
import { drawFigure, standingPose } from '../render.js';
import { FALL_Y } from '../terrain.js';
import { stashHit } from '../timestop.js';
import { openFor } from '../aisense.js';
import { lead, sureRush } from '../comsharp.js';
import { gauge, need, weigh } from '../aitune.js';
import { sfx } from '../audio/sfx.js';
import { armsOf, growLimb } from '../limbs.js';
import { isCalled, meteorBlow } from './westwood.js';
import { TUNE as JOSUKE, riding, wallAhead } from './josuke.js';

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
  // Root Surge: Gold Experience chạm đất, rễ mọc ra rồi lao trên mặt đất sang trái hay phải. Nhảy là né được. Rễ nằm lại một lúc, đánh vào thì bị dội đòn
  root: {
    cooldown: 6000, // hồi chiêu, tính từ lúc rễ mất (ms)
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
  // Life Giver: ếch bám trước ngực, dội mọi đòn từ phía trước, rồi nhảy xuống đất nhảy lung tung. Ai đánh trúng nó thì tự chịu đòn đó
  frog: {
    cooldown: 5000, // hồi chiêu, tính từ lúc ếch chết (ms)
    range: 2000, // máy chỉ tung khi đối thủ trong tầm này
    windup: 260, // lấy đà: Gold Experience chạm vào ngực áo (ms)
    cling: 2000, // bám trước ngực bấy lâu (ms)
    ms: 20000, // sống bấy lâu tính từ lúc nhảy xuống (ms)
    size: 22, // bán kính vùng bị đánh trúng của ếch
    hop: 18, // lực nhảy lên
    far: 6, // mỗi khung hình bay ngang tối đa bấy nhiêu điểm lúc nhảy
    lag: 160, // thu tay (ms)
  },
  // Sensory Overload (bấm rồi thả nút): cú đấm tách hồn. Xác đứng im cho tới lúc hồn về, đối thủ chỉ lái được linh hồn
  sense: {
    cooldown: 12000, // hồi chiêu của ô 4 sau khi tung Sensory Overload, tính từ lúc tung (ms)
    range: 170, // máy chỉ tung khi đối thủ trong tầm này
    windup: 500, // lấy đà (ms)
    damage: 8, // sát thương
    reach: 122, // nắm đấm với xa bấy nhiêu tính từ chỗ Stand đứng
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
  f.gio = f.char.id === 'giorno' ? { frog: null, root: null, husk: null, soul: null, press: -1, want: '', healed: 0, healing: false, patient: -1, limbs: 0, no: 0 } : null;
}
export const saveGiorno = (f) => (f.gio ? structuredClone(f.gio) : null);
export function loadGiorno(f, s) {
  if (f.gio) f.gio = structuredClone(s);
}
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
function act(f, now, gio, B, root) {
  const aim = aimOf(f);
  const dir = gio === 'root' ? sideOf(f, aim) : f.face;
  const start = now + B.windup;
  const until = start + (gio === 'heal' ? B.ms : 60);
  f.attack = { aim: { x: dir, y: 0 }, dir, no: ++f.punchNo, arm: dir > 0 ? 'R' : 'L', start, until, end: until + B.lag, windup: B.windup, fist: null, melee: true, special: true, gio, damage: 0, knock: 0 };
  f.acting = true;
  if (root) f.rootUntil = until + B.lag;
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
  f.gio.frog = { no: ++f.gio.no, phase: 'chest', t: 0, x: c.x + f.face * 16, y: c.y, vx: 0, vy: 0, face: f.face, rest: 0, hit: 0, key: '' };
  sfx(f.scene, 'frog_born', f.x);
  f.scene.burst(c.x + f.face * 16, c.y, 22, 0x9dff8a);
}
// aim: hướng cú đấm của chính Giorno làm nó nát; không có thì nó tan lại thành vật
function killFrog(f, now, aim) {
  const q = f.gio.frog;
  if (!q) return;
  f.gio.frog = null;
  f.startCooldown(now, SLOT.frog);
  if (aim) {
    sfx(f.scene, 'frog_squash', q.x);
    squash(f.scene, q.x, q.y, aim.x, aim.y);
    f.scene.cameras?.main.shake(90, 0.005);
    return;
  }
  sfx(f.scene, 'frog_die', q.x);
  f.scene.burst(q.x, q.y, 18, 0x9dff8a);
  f.scene.puff(q.x, q.y + 6, 2);
}
function stepFrog(f, now, dt) {
  const q = f.gio.frog;
  const B = TUNE.frog;
  const t = f.scene.terrain;
  const k = dt / FRAME;
  q.t += dt;
  q.hit = Math.max(0, q.hit - dt);
  if (q.phase === 'chest') {
    const c = chestOf(f);
    Object.assign(q, { x: c.x + f.face * 16, y: c.y, face: f.face });
    if (f.hp <= 0) return killFrog(f, now);
    if (q.t < B.cling) return undefined;
    Object.assign(q, { phase: 'loose', t: 0, vx: f.face * 5, vy: -7 }); // nhảy khỏi ngực
    sfx(f.scene, 'frog_hop', q.x);
    return undefined;
  }
  if (q.t >= B.ms) return killFrog(f, now);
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
  if (q.y > FALL_Y + 40) return killFrog(f, now); // rơi xuống vực thì chết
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
function sprout(f, now) {
  const { terrain: t } = f.scene;
  const { dir } = f.attack;
  const p = t.platUnder(f, f.x, f.floorY - 6);
  const plat = p && Math.abs(p.y - f.floorY) < 12 ? t.plats.indexOf(p) : -1;
  const x = f.x + dir * 62;
  const y = soil(f, x, f.floorY, plat);
  f.scene.shock?.({ x, y: f.floorY - 4, from: { x: f.x, y: f.floorY - 60 } }, 0.8, 0x9dff8a);
  sfx(f.scene, 'root_grow', x);
  if (y === null) return void f.startCooldown(now, SLOT.root); // chạm vào chỗ không có đất: không mọc được gì
  f.gio.root = { no: ++f.gio.no, dir, pts: [{ x, y }], plat, grow: true, t: 0, left: TUNE.root.ms, sent: false, hit: 0, key: '' };
  f.scene.puff(x, y - 2, 4);
}
// Rễ chết: hết dội đòn, bắt đầu hồi chiêu; xác rễ (gio.husk) chỉ để nhìn, héo úa dần. x: chỗ bị đấm, héo lan từ đó ra; không có thì héo từ ngọn về gốc
export function killRoot(f, now, x) {
  const r = f.gio?.root;
  if (!r) return;
  f.gio.root = null;
  f.gio.husk = { ...r, grow: false, hit: 0, dry: 0, x: x ?? tipOfRoot(r).x };
  f.startCooldown(now, SLOT.root);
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
function stepHusk(f, dt) {
  const r = f.gio.husk;
  r.t += dt;
  r.dry += dt;
  if (!ridePlat(f.scene, r) || r.dry >= WITHER) f.gio.husk = null;
}
function stepRoot(f, now, dt) {
  const { scene } = f;
  const B = TUNE.root;
  const r = f.gio.root;
  r.t += dt;
  r.hit = Math.max(0, r.hit - dt);
  r.left -= dt;
  if (!ridePlat(scene, r) || r.left <= 0) return killRoot(f, now);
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
export const rootTip = (f) => (f.gio?.root?.grow ? { ...tipOfRoot(f.gio.root), dir: f.gio.root.dir, no: f.gio.root.no } : null);
export const stopRoot = (f) => {
  if (f.gio?.root) f.gio.root.grow = false;
};

// ---------- Dội đòn ----------
// Người đánh (hay bắn) trúng sinh vật của g thì chịu đúng đòn đó, ngược hướng. at: chỗ sinh vật bị đánh
function payBack(scene, by, g, atk, at, now) {
  if (scene.over || by.hp <= 0) return;
  const u = atk.aim || { x: atk.dir ?? by.face, y: 0 };
  const back = { damage: atk.damage, knock: atk.knock || 0, special: atk.special ?? true, light: atk.light, chain: atk.chain, flurry: atk.flurry, dir: -(atk.dir ?? (Math.sign(u.x) || by.face)), aim: { x: -u.x, y: -u.y }, noEcho: true, erase: atk.erase, counter: by.seat };
  sfx(scene, 'reflect', at.x);
  scene.burst(at.x, at.y, atk.light ? 16 : 34, 0x9dff8a);
  scene.burst(by.x, by.torso.position.y - 14, atk.light ? 14 : 30, GOLD);
  if (!atk.light) scene.popText(by, 'REFLECTED!', '#b8ff9a');
  // Đang dừng thời gian: đòn dội dồn lại, hết dừng mới trúng
  if (scene.stop && !by.halted) stashHit(scene, g, by, back);
  else scene.applyHit(g, by, back, now);
}

// GameScene.applyHit hỏi trước khi trừ máu: ếch đang bám ngực thì đòn từ phía trước bị dội lại. Vụ nổ, quăng, đòn dội (noEcho) thì không
export function frogGuard(scene, by, g, atk, now) {
  const q = g.gio?.frog;
  if (q?.phase !== 'chest' || atk.noEcho || by === g) return false;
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
    for (const q of [g.gio.frog, g.gio.root]) {
      if (!q || q.key === key) continue;
      const at = touchLife(q, w);
      if (!at) continue;
      q.key = key;
      if (g === f) {
        // Đòn của chính Gold Experience không bị dội: ếch chết, rễ héo
        if (q === g.gio.root) killRoot(g, now, at.x);
        else if (q.phase === 'loose') killFrog(g, now, atk.aim || { x: f.face, y: 0 });
        continue;
      }
      q.hit = 160;
      const last = !atk.flurry || w.beat === atk.hits - 1;
      payBack(scene, f, g, last ? { ...atk, aim: atk.aim || { x: f.face, y: 0 }, flurry: false, light: atk.light, dir: atk.dir ?? f.face } : { damage: atk.damage, knock: 0, light: true, chain: true, flurry: true, dir: atk.dir, aim: atk.aim }, at, now);
      if (f.attack !== atk || scene.over) return true;
    }
  }
  return false;
}
// Đoạn đòn w có chạm ếch đang ở dưới đất hay rễ không: chỗ chạm, hoặc null. Ếch đang bám ngực thì frogGuard lo
function touchLife(q, w) {
  if (q.phase) return q.phase === 'loose' && gapTo(q, w.a, w.b) < w.r + TUNE.frog.size ? { x: q.x, y: q.y } : null;
  for (const p of q.pts || []) if (gapTo({ x: p.x, y: p.y - 17 }, w.a, w.b) < w.r + 15) return { x: p.x, y: p.y - 12 };
  return null;
}

// Vật bay trúng ếch, rễ: vỡ tại chỗ, người bắn chịu ngay dù đứng xa. GameScene.updateProjectiles gọi; trả về true nếu đã trúng
export function lifeCatch(scene, p, now) {
  if (p.dead || p.harmless || p.pinned || p.falling || scene.over) return false;
  for (const g of scene.fighters) {
    if (!g.gio || p.owner === g) continue;
    const a = { x: p.fromX ?? p.x, y: p.fromY ?? p.y };
    const { frog, root } = g.gio;
    let q = null;
    if (frog?.phase === 'loose' && gapTo(frog, a, p) < p.r + TUNE.frog.size) q = frog;
    else if (root) for (const s of root.pts) if (gapTo({ x: s.x, y: s.y - 17 }, a, p) < p.r + 15) q = root;
    if (!q) continue;
    q.hit = 160;
    const v = Math.hypot(p.vx, p.vy) || 1;
    const blow = isCalled(p) ? meteorBlow(p, g) : { damage: p.damage, knock: p.knock, special: p.special ?? true, light: p.light, chain: p.chain, dir: p.dir || Math.sign(p.vx) || 1, aim: { x: p.vx / v, y: p.vy / v } };
    scene.burst(p.x, p.y, Math.min(60, p.r + 10), 0xffffff);
    payBack(scene, p.owner, g, blow, p, now);
    return true;
  }
  return false;
}

// Xe máy của Josuke tông trúng ếch đang ở dưới đất, hay rễ: Josuke chịu cú tông, xe nổ
function bikeLife(f, now, o) {
  if (!riding(o) || Math.abs(o.jo.bike.v) < JOSUKE.bike.ram) return;
  const { frog, root } = f.gio;
  const { y, v } = o.jo.bike;
  const x = o.x + o.face * 56; // bánh trước
  let q = null;
  if (frog?.phase === 'loose' && Math.abs(frog.x - x) <= 48 && frog.y >= y - 100 && frog.y <= y + 10) q = frog;
  else if (root) q = root.pts.find((p) => Math.abs(p.x - x) <= 26 + Math.abs(v) / 2 && Math.abs(p.y - y) < 40);
  if (!q) return;
  (q === frog ? frog : root).hit = 160;
  payBack(f.scene, o, f, { damage: JOSUKE.bike.damage, knock: JOSUKE.bike.knock, special: true, dir: o.face, aim: unit(o.face, 0.3) }, { x: q.x, y: q.y - 12 }, now);
}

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
        if (atk.gio === 'root') sprout(f, now);
        else giveLife(f);
      }
    }
    if (gio.healing && !(atk?.gio === 'heal' && now < atk.until)) {
      // Bị ngắt giữa chừng: phần máu đã hồi vẫn giữ, hiện ra cho thấy
      gio.healing = false;
      if (f.hp > 0 && gio.healed >= 1) scene.popText(who(scene, gio.patient) || f, `+${Math.floor(gio.healed)} HP`, '#8aff9a');
    }
    if (gio.frog) stepFrog(f, now, dt);
    if (gio.husk) stepHusk(f, dt);
    if (gio.root) stepRoot(f, now, dt);
    if (gio.soul) stepSoul(f, dt);
    if ((gio.frog || gio.root) && !scene.over) for (const o of others(f)) bikeLife(f, now, o);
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
// Gold Experience lúc ra chiêu riêng. Trả về true nếu đang làm (cú đấm tách hồn dùng dáng ORA!)
export function poseGiorno(f, pose, x, y, side, now, elbowAt) {
  const atk = f.attack;
  if (!giornoOut(f, now)) return false;
  const k = out3(clamp(1 + (now - atk.start) / Math.max(1, atk.windup), 0, 1)) * (1 - seg(now, atk.until, atk.end));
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
  return f.attack.gio === 'root' ? { lean: 0.3, low: 16, legs: [-0.6, 0.05, 0.42, 0.66], k: 0.26 } : { lean: f.attack.gio === 'heal' ? 0.1 : -0.04, low: 6, legs: [-0.3, -0.02, 0.26, 0.36], k: 0.2 };
}
export function giornoHand(f, s, now) {
  if (!giornoOut(f, now)) return null;
  const front = s === (f.face > 0 ? 'R' : 'L');
  const sh = f.shoulder();
  if (f.attack.gio === 'root') return front ? { x: sh.x + f.face * 40, y: sh.y + 34 } : null;
  if (f.attack.gio === 'frog') return front ? { x: sh.x + f.face * 20, y: sh.y + 34 } : null; // chìa tay đỡ ếch
  return front ? { x: sh.x + f.face * 14, y: sh.y + 20 } : null;
}

// ---------- Hình ----------
// Vẽ TRƯỚC người: rễ nằm trên đất
export function drawGiornoBack(g, f, now) {
  if (f.gio?.husk) drawRoot(g, f.gio.husk);
  if (f.gio?.root) drawRoot(g, f.gio.root);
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
  if (gio.frog) drawFrog(g, f, gio.frog, now);
  const atk = f.attack;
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
  heal: { power: 50, time: 2360 },
};
const { worth, longer, closeIn } = gauge(TUNE, MARK, {
  basic: (B) => B.damage,
  rush: (B) => B.damage * B.hits,
  root: (B) => B.damage,
  sense: (B) => B.damage + B.ms / 100, // tách hồn một giây đáng bằng 10 máu
  heal: (B) => B.hp,
}, { heal: (B) => B.windup + B.ms + B.lag });
const basicAt = () => Math.max(60, 190 + longer('basic')); // vào gần bấy nhiêu thì đánh thường
const giornoPlan = (me, foe, gap, now, scene) => weigh((can) => giornoPick(me, foe, gap, now, scene, can), {
  worth, slots: [['rush'], ['root'], [], ['sense']], jab: { ready: me.basicReady(now) >= 1 && gap < basicAt(), key: 'basic' },
});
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
  const guarded = gio.frog?.phase === 'chest' && TUNE.frog.cling - gio.frog.t > TUNE.heal.ms * 0.6 && gap > 110 && (foe.x - me.x) * me.face > 0;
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
  // Ếch: gọi đúng lúc họ sắp vào tầm đánh, hay lúc rảnh ở xa để có con nhảy sẵn quanh map
  const coming = -(foe.torso.velocity.x * Math.sign(foe.x - me.x)) > 2;
  if (use(SLOT.frog) && !gio.frog && calm) {
    if (shotComing(me, foe, scene)) return { slot: SLOT.frog, odds: 0.35, now: true };
    if (gap < 320 && (coming || gap < 220)) return { slot: SLOT.frog, odds: 0.12, now: true };
    if (gap > 500) return { slot: SLOT.frog, odds: 0.01, now: true };
  }
  if (use(SLOT.root) && !gio.root && me.isGrounded() && foe.isGrounded() && Math.abs(foe.floorY - me.floorY) < 30 && gap > 110 && gap < closeIn('root')) {
    const held = openFor(foe, now);
    if (!me.sharp || held > 250 || coming || chance(0.02)) return { slot: SLOT.root, key: 'root', odds: held > 250 ? 0.3 : 0.05, now: true };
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
  healing: (me) => me.slot === SLOT.hand && me.gio.want === 'heal',
  mayBasic: (me) => !me.gio.soul || me.specialReady(me.scene.now, SLOT.rush) < 1,
  // Người khác dè chừng Giorno
  danger(f, now, o) {
    const { gio } = f;
    if (!gio || !o) return null;
    const r = gio.root;
    if (r?.grow && !r.sent) {
      // Rễ đang lao tới chân: nhảy
      const far = (o.x - tipOfRoot(r).x) * r.dir;
      if (far > -20) return { key: `r${r.no}`, leap: now + ((far - 40) / TUNE.root.speed) * FRAME - 170 };
    }
    // Ếch đang che ngay trước mặt, hay nhảy vào giữa hai người: đánh vào là tự ăn đòn
    const q = gio.frog;
    if (!q) return null;
    if (o.char.basic.kind === 'toss') return null; // túm thì ếch không cản được
    if (q.phase === 'chest') return (o.x - f.x) * f.face > 0 ? { key: `q${q.no}`, still: true } : null;
    const side = Math.sign(f.x - o.x) || 1;
    const d = (q.x - o.x) * side;
    return d > 0 && d < 170 && Math.abs(q.y - o.torso.position.y) < 70 ? { key: `f${q.no}:${Math.floor(q.t / 1500)}`, still: true } : null;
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
      name: 'Useless Rush',
      blocks: true, // loạt đấm chặn được vật bay: máy dùng để đỡ (src/comparry.js)
      get duration() {
        const B = TUNE.rush;
        return B.windup + B.ms + B.lag;
      },
      run: (f, opp, now) => startFlurry(f, now, TUNE.rush, FISTS),
    }),
    tuned(TUNE.root, {
      name: 'Root Surge',
      get duration() {
        const B = TUNE.root;
        return B.windup + 60 + B.lag;
      },
      gate: (f) => (f.gio.root ? false : undefined), // rễ còn thì chưa hồi
      can: (f) => f.isGrounded(),
      dry: () => {},
      run: (f, opp, now) => act(f, now, 'root', TUNE.root, true),
    }),
    tuned(TUNE.frog, {
      name: 'Life Giver',
      aimless: true, // không nhắm theo đường thẳng: máy khỏi ngại đồng đội đứng chắn
      get duration() {
        const B = TUNE.frog;
        return B.windup + 60 + B.lag;
      },
      gate: (f) => (f.gio.frog ? false : undefined), // mỗi lúc một con
      run: (f, opp, now) => act(f, now, 'frog', TUNE.frog, false),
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
