// Cơ chế của BOHEMIAN RHAPSODY. Cảnh: bohemian.js, hình và dáng: fabledraw.js, người đi ở nền: parade.js.
// Ba nhóm nhân vật truyện thay phiên nhau chui ra từ cuốn sách trên mặt đất, mỗi lúc một nhóm (người dùng chọn luật):
// - VAN GOGH đi quanh map, thỉnh thoảng dừng. Ai CHẠM vào ông thì tự cúi nhặt súng dưới đất, tự bắn vào đầu hai phát, phát thứ hai là chết (phát đầu mất nửa số máu đang có).
//   Bùa chạy chậm khoảng 9,5 giây, trong lúc đó vẫn đi và đánh bình thường bằng tay còn lại: hạ được Van Gogh thì thoát.
// - PINOCCHIO: ai chạm vào thì mũi gỗ bắn dài ra đâm, đẩy lùi, không đỡ được.
// - ĐÀN DÊ: ai tới gần trước thì hoá thành con sói (chỉ di chuyển và cắn), bị Dê mẹ cầm kéo và bảy dê con đuổi đánh. Mỗi lượt chỉ một người thành sói.
// Mỗi nhân vật có 50 máu; đánh hết máu thì nó chết và hiệu ứng của nó mất ngay (đàn dê: phải hạ Dê mẹ; dê con chết riêng từng con).
// Mọi thứ trong s là dữ liệu thuần, đếm giờ bằng dt để Mandom tua được.
import { midX, targets } from '../sides.js';
import { judgeHand } from '../moves/jotaro.js';
import { rootTip, TUNE as GIORNO } from '../moves/giorno.js';
import { TUNE as JOSUKE, riding } from '../moves/josuke.js';
import { bleed } from '../blood.js';
import { inFrame } from '../gravity.js';
import { tinted } from '../draw.js';
import { drawStickNodes } from '../sticknodes.js';
import { begin } from '../figures/core.js';
import { px } from '../figures/props.js';
import { ITEMS } from '../figures/stick/index.js';
import { drawGoat } from '../figures/stick/beasts.js';
import { sfx } from '../audio/sfx.js';
import { clamp01, cower, drawAlert, drawBook, drawScraps, drawSwirls, ease, puppet, stab, stand, walk } from './fabledraw.js';

const FLOOR = 640;
const WIDTH = 4800;
// Số cân bằng của map, chỉnh trên design/chinh-so.html (nút "Thông số map"); mã đọc TUNE lúc chạy nên đổi là trận dùng ngay.
export const TUNE = {
  // Cuốn sách: các nhóm nhân vật truyện thay nhau ra
  book: {
    gap: 5000, // nghỉ giữa hai nhóm (ms)
    open: 1100, // sách mở, nhân vật dựng lên (ms)
    close: 800, // sách đóng (ms)
  },
  // Nhân vật truyện: luật chung cho mọi nhóm
  folk: {
    hp: 50, // máu mỗi nhân vật truyện, kể cả từng dê con (từ lần ra sau)
    plain: 10, // đòn không có sát thương riêng hay chỉ túm (Guard Toss, Deadlock) thì tính bấy nhiêu
    daze: 320, // trúng đòn thì khựng lại (ms)
    touch: 38, // cách tâm người chưa tới bấy nhiêu px thì tính là chạm (nhỏ hơn tầm mọi đòn đánh)
  },
  // Van Gogh: ai chạm vào thì tự bắn mình hai phát
  vangogh: {
    stay: 20000, // ở lại bao lâu (ms)
    speed: 45, // đi dạo, px mỗi giây
    drop: 700, // súng chạm đất (các mốc dưới đây tính từ lúc chạm, ms)
    grab: 1400, // súng bay vào tay (ms)
    aim: 4000, // giơ tới đầu (ms)
    shot1: 5000, // phát thứ nhất, mất nửa số máu đang có (ms)
    aim2: 7500, // chĩa lại (ms)
    shot2: 9500, // phát thứ hai, chết (ms)
    end: 9900, // hết (ms)
  },
  // Pinocchio: mũi dài ra đâm
  pinocchio: {
    stay: 18000, // ở lại bao lâu (ms)
    speed: 60, // đi dạo, px mỗi giây
    damage: 16, // mũi đâm trúng
    push: 13, // lực đẩy ngang khi trúng
    nose: 190, // mũi dài tối đa (px)
    wind: 280, // lấy đà (ms)
    out: 90, // mũi bắn ra (ms)
    hold: 240, // giữ mũi dài (ms)
    back: 340, // thu mũi về (ms)
  },
  // Đàn dê: ai tới gần Dê mẹ thì hoá sói
  goats: {
    stay: 18000, // ở lại bao lâu (ms)
    speed: 35, // đi dạo, px mỗi giây
    near: 210, // tới gần Dê mẹ chừng này thì hoá sói (px)
  },
  // Dê mẹ: cầm kéo đuổi cắt sói
  mom: {
    damage: 14, // kéo cắt trúng
    run: 190, // đuổi, px mỗi giây
    wind: 520, // chồm lên mở kéo (ms)
    cut: 110, // cắt (ms)
    hold: 170, // giữ (ms)
    back: 420, // hạ xuống (ms)
    rest: 900, // nghỉ giữa hai lần cắt (ms)
    reach: 142, // tầm cắt (px)
  },
  // Dê con: nhảy húc sói
  kid: {
    damage: 4, // húc trúng
    run: 225, // đuổi, px mỗi giây (con chạy chậm hơn thì bớt 30 hoặc 60)
    wind: 260, // khuỵu xuống lấy đà (ms)
    leap: 340, // nhảy húc (ms)
    gap: 1100, // cách nhau giữa hai lần húc (ms)
  },
  // Sói: người chơi bị hoá sói, chỉ di chuyển và cắn
  wolf: {
    damage: 9, // cắn đối thủ hay dê
    knock: 7, // lực hất văng của cú cắn
    speed: 1.15, // nhân tốc độ chạy
    turn: 650, // mọc lông rồi thành sói (ms)
    human: 350, // trở lại thành người (ms)
    wind: 170, // há miệng ngả ra sau (ms)
    snap: 130, // chồm tới ngoạm (ms)
    back: 300, // thu về (ms)
  },
};
const { vangogh: V, pinocchio: P, mom: M, kid: K, wolf: B } = TUNE; // cùng object với TUNE nên đổi số vẫn thấy ngay
const GROUPS = [V, P, TUNE.goats]; // theo thứ tự s.who

const [VG, PINO, GOATS] = [0, 1, 2];
const NAMES = ['VAN GOGH IS HERE!', 'PINOCCHIO IS HERE!', 'THE GOATS ARE HERE!'];
const CSS = ['#ffb35a', '#ffe14a', '#f0f2fc'];
const PUPPET = 0.66; // cỡ của Pinocchio

const sign = (v) => (v < 0 ? -1 : 1);
const clampX = (x) => Math.max(110, Math.min(WIDTH - 110, x));
const feetOf = (f) => f.torso.position.y + 105;

// ---------- Đòn đánh của người chơi chạm vào đâu ----------
// Các điểm trên cánh tay, nắm đấm Stand, dùi cui... đang ra đòn (gồm cả Kinetic Punch của Sale)
function strikes(f, now) {
  const a = f.attack;
  if (!a || now < a.start || now >= a.until) return [];
  const y = f.torso.position.y - 20;
  const row = (x0, x1, y0, y1) => [0, 0.34, 0.67, 1].map((t) => ({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t }));
  if (a.kick) return row(f.x + f.face * 24, f.x + f.face * 84, y + 40, y);
  if (a.rush) return row(f.x + a.vec.x * 14, f.x + a.vec.x * 56, y + a.vec.y * 14, y + a.vec.y * 56 + 14);
  if (a.judge) {
    const h = judgeHand(f, now); // Judge: chỉ lúc Star Platinum đang lao tới
    return h ? row(f.x, h.x, y, h.y) : [];
  }
  if (a.melee) {
    const q = f.standFist(now);
    if (a.finger) return q && q.ext > 0.4 ? [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => ({ x: f.x + ((q.x - f.x) * i) / 8, y: q.from.y + ((q.y - q.from.y) * i) / 8 })) : []; // Star Finger dài: xét dày hơn
    return q && q.ext > 0.4 ? row(q.shoulder.x, q.x, q.shoulder.y, q.y) : [];
  }
  if (!a.arm) return [];
  const h = f.pose()['hand' + a.arm];
  return row(f.x, h.x, y, h.y);
}

// Thân của các nhân vật truyện: vài hình tròn { x, y, r }
const bodies = {
  [VG]: (q) => [{ x: q.x, y: FLOOR - 138, r: 26 }, { x: q.x, y: FLOOR - 92, r: 26 }, { x: q.x, y: FLOOR - 40, r: 24 }],
  [PINO]: (q) => [{ x: q.x, y: FLOOR - 114, r: 24 }, { x: q.x, y: FLOOR - 80, r: 26 }, { x: q.x, y: FLOOR - 42, r: 24 }],
  [GOATS]: (q) => [{ x: q.x - q.dir * 16, y: q.y - 52, r: 28 }, { x: q.x + q.dir * 18, y: q.y - 54, r: 28 }, { x: q.x + q.dir * 48, y: q.y - 82, r: 24 }, { x: q.x + q.dir * 38, y: q.y - 106, r: 28 }],
  kid: (q) => [{ x: q.x, y: q.y - 30, r: 26 }],
};

// Có ai đánh trúng thân này không: đòn tay, đạn, thiên thạch, cú cắn của sói. Trả về { dir, damage }, hoặc null.
// q.hits nhớ các đòn đã tính để một đòn chỉ trừ máu một lần
function struck(r, s, q, circles) {
  const { scene } = r;
  const fresh = (key) => !q.hits.includes(key) && (q.hits = [...q.hits.slice(-7), key]);
  const blow = (dir, damage) => ({ dir, damage: Math.max(1, Math.round(damage * scene.settings.dmgMul)) });
  for (const [i, f] of r.fighters.entries()) {
    if (!strikes(f, scene.now).some((p) => circles.some((c) => Math.hypot(p.x - c.x, p.y - c.y) < c.r + 14))) continue;
    const a = f.attack;
    if (a.finger) a.done = true; // Star Finger đâm một mục tiêu thôi
    if (a.kinetic) a.spent = true; // Kinetic Punch trúng nhân vật truyện thì thôi, không đặt bẫy phía sau
    if (fresh(`a${i}:${a.start}:${a.flurry || a.oku === 'scrub' ? a.beat : ''}`)) // đấm liên hoàn: mỗi cú tính một lần
       return blow(f.face, a.rush ? TUNE.folk.plain : a.damage || TUNE.folk.plain);
  }
  // Xe máy của Josuke đâm: mỗi giây tính một lần
  for (const [i, f] of r.fighters.entries()) {
    const b = riding(f) && f.jo.bike;
    if (!b || Math.abs(b.v) < JOSUKE.bike.ram || !circles.some((c) => Math.hypot(f.x + f.face * 65 - c.x, b.y - 50 - c.y) < c.r + 38)) continue;
    if (fresh(`m${i}:${Math.floor(scene.now / JOSUKE.bike.again)}`)) return blow(f.face, JOSUKE.bike.damage);
  }
  // Rễ của Giorno đang lao tới
  for (const [i, f] of r.fighters.entries()) {
    const q = rootTip(f);
    if (q && circles.some((c) => Math.hypot(q.x - c.x, q.y - 14 - c.y) < c.r + 16) && fresh(`g${i}:${q.no}`)) return blow(q.dir, GIORNO.root.damage);
  }
  for (const p of scene.projectiles) {
    if (p.dead || p.pinned || p.harmless) continue;
    // Bắn sát người: đạn sinh ra ở đầu nòng, đã qua khỏi thân, nên xét cả đoạn từ người bắn tới viên đạn
    const o = p.owner;
    const near = o && Math.hypot(p.x - o.x, p.y - o.torso.position.y) < 110 && (p.x - o.x) * p.vx > 0;
    const path = near ? [0, 0.35, 0.7].map((k) => ({ x: o.x + (p.x - o.x) * k, y: o.torso.position.y - 20 + (p.y - o.torso.position.y + 20) * k })) : [];
    if (![p, ...path].some((q) => circles.some((c) => Math.hypot(q.x - c.x, q.y - c.y) < c.r + p.r))) continue;
    if (!fresh('p' + p.id)) continue;
    p.dead = true;
    return blow(sign(p.vx), p.damage || 5);
  }
  const w = s.wolf;
  if (w?.bite && w.bite.t >= B.wind && w.bite.t < B.wind + B.snap) {
    const f = r.fighters[w.i];
    const m = jaws(f);
    if (circles.some((c) => Math.hypot(m.x - c.x, m.y - c.y) < c.r + 44) && fresh('b' + w.no)) return blow(f.face, B.damage);
  }
  return null;
}

// Trừ máu; true nếu hết máu
function wound(r, q, { dir, damage }, y) {
  const { scene } = r;
  q.hp = Math.max(0, q.hp - damage);
  q.flash = 110;
  q.daze = TUNE.folk.daze;
  q.dazeDir = dir;
  scene.burst(q.x, y, 12, 0xffffff);
  sfx(scene, 'hit_mid', q.x);
  scene.hitstop(40);
  return q.hp <= 0;
}
function recover(r, q, dt) {
  q.flash = Math.max(0, q.flash - dt);
  if (q.daze <= 0) return;
  q.x = clampX(q.x + (q.dazeDir * q.daze * dt) / 3200); // bị đẩy lùi một chút
  q.daze -= dt;
}

// ---------- Vòng đời của một nhóm ----------
function go(s, phase) {
  s.phase = phase;
  s.t = 0;
}

const alive = (r) => { const l = r.fighters.filter((f) => f.hp > 0); return l.length ? l : r.fighters; };
// Chỗ mở sách: trên mặt đất, không sát người chơi nào
function openAt(r, s) {
  const far = (x) => Math.min(...alive(r).map((f) => Math.abs(f.x - x)));
  const list = Array.from({ length: Math.floor((WIDTH - 320) / 260) }, (_, i) => 260 * (i + 1)).filter((x) => far(x) > (s.who === PINO ? 300 : 230)); // sắp tới lượt đàn dê thì xa hơn, khỏi hoá sói ngay
  const mid = midX(r.scene);
  list.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid)); // ưu tiên chỗ còn nhìn thấy được
  return list.length ? list[Math.floor(Math.random() * Math.min(3, list.length))] : WIDTH / 2;
}

function enter(r, s) {
  const x = openAt(r, s);
  s.who = (s.who + 1) % 3;
  Object.assign(s, { x, y: FLOOR, dir: sign(alive(r)[0].x - x), run: 0, goal: x, rest: 600, moving: false, stab: null, cool: [], book: x, kids: [], snip: null, snipCd: 0, kidCd: 800, hp: TUNE.folk.hp, hits: [], flash: 0, daze: 0 });
  if (s.who === GOATS) for (let i = 0; i < 7; i++) s.kids.push({ x, y: FLOOR, dir: i % 2 ? 1 : -1, run: i, off: (i - 3) * 46 + (i > 2 ? 40 : -40), dead: 0, ram: null, hop: null, hp: TUNE.folk.hp, hits: [], flash: 0, daze: 0 });
  r.scene.banner(NAMES[s.who], CSS[s.who]);
  sfx(r.scene, 'book_open', x);
  go(s, 'open');
}

// Hết máu: chết, hiệu ứng mất
function kill(r, s, dir) {
  const { scene } = r;
  const y = s.y - (s.who === PINO ? 60 : 85);
  s.hurtDir = dir;
  s.book = s.x;
  s.stab = s.snip = null;
  scene.burst(s.x, y, 30, 0xffffff);
  sfx(scene, 'fable_die', s.x);
  if (s.victims.some(Boolean)) sfx(scene, 'freed');
  scene.cameras.main.shake(90, 0.005);
  scene.hitstop(60);
  s.scraps.push({ x: s.x, y, t: 0 });
  s.victims.forEach((v, i) => v && scene.popText(r.fighters[i], 'FREED!', '#8aff9a'));
  s.victims = [];
  unwolf(r, s);
  go(s, 'dead');
}

function unwolf(r, s) {
  if (!s.wolf || s.wolf.form === 'back') return;
  s.wolf.form = 'back';
  s.wolf.t = 0;
  s.wolf.bite = null;
  sfx(r.scene, 'freed');
  const f = r.fighters[s.wolf.i];
  if (f.hp > 0) r.scene.popText(f, 'HUMAN AGAIN!', '#8aff9a');
  r.scene.puff(f.x, f.floorY - 10);
}

// Đi dạo quanh map: tới một chỗ rồi dừng, quanh khu vực hai người đang đánh nhau
function wander(r, s, dt) {
  if (s.rest > 0) {
    s.rest -= dt;
    s.moving = false;
    if (s.rest <= 0) {
      const xs = alive(r).map((f) => f.x);
      const [a, b] = [clampX(Math.min(...xs) - 380), clampX(Math.max(...xs) + 380)];
      s.goal = a + Math.random() * (b - a);
      if (Math.abs(s.goal - s.x) < 200) s.goal = clampX(s.x + (Math.random() < 0.5 ? -1 : 1) * 420);
    }
    return;
  }
  s.moving = true;
  s.dir = sign(s.goal - s.x);
  s.x += (s.dir * GROUPS[s.who].speed * dt) / 1000;
  s.run += (dt * GROUPS[s.who].speed) / 1000 / (s.who === PINO ? 18 : 27); // bước chân khớp quãng đường, khỏi quạt chân
  if (Math.abs(s.goal - s.x) < 6) s.rest = 1100 + Math.random() * 1500;
}

const canCatch = (s, f, i, now) => f.hp > 0 && !s.victims[i] && !(s.cool[i] > 0) && now >= f.iframeUntil && !f.heldBy && !f.gripTarget && !f.isFrozen(now);
const touching = (s, f, h) => Math.abs(f.x - s.x) < TUNE.folk.touch && feetOf(f) > FLOOR - h;

// ---------- Van Gogh ----------
function vanGogh(r, s, dt) {
  const { scene } = r;
  if (!s.victims.some(Boolean)) wander(r, s, dt);
  else {
    // co rúm sợ khẩu súng, đứng yên tại chỗ
    s.moving = false;
    const f = r.fighters[s.victims.findIndex(Boolean)];
    s.dir = sign(f.x - s.x);
  }
  r.fighters.forEach((f, i) => {
    if (!canCatch(s, f, i, scene.now) || !touching(s, f, 130)) return;
    const near = f.gunArm;
    s.victims[i] = { t: 0, arm: near === 'R' ? 'L' : 'R', flash: 0, gx: clampX(f.x + sign(s.x - f.x) * 20), gy: f.floorY - 6 }; // súng vào tay sau, tay trước để đánh
    scene.popText(f, 'THE GUN...', '#ffb35a');
    sfx(scene, 'gun_curse', f.x);
  });
}

// Người dính bùa Van Gogh: súng rơi xuống đất rồi bay vào MỘT tay, tay đó từ từ tự giơ lên đầu, bắn, chĩa lại, bắn phát nữa.
// Vẫn đi, nhảy, đỡ, ra chiêu bằng tay kia được (người dùng chọn): hạ Van Gogh kịp thì thoát
const sideOf = (v) => (v.arm === 'R' ? 1 : -1);
function victimStep(r, s, i, dt) {
  const v = s.victims[i];
  if (!v) return;
  const { scene } = r;
  const f = r.fighters[i];
  v.flash = Math.max(0, v.flash - dt);
  if (f.hp <= 0) return void (s.victims[i] = null);
  if (f.isFrozen(scene.now) || f.heldBy) return;
  v.t += dt;
  const d = sideOf(v);
  const h = f.head.position;
  if (v.t > V.drop) {
    const reach = ease((v.t - V.drop) / 350);
    const up = v.n ? 1 : ease((v.t - V.grab) / (V.aim - V.grab));
    const kick = v.n === 1 ? Math.max(0, 1 - (v.t - V.shot1) / (V.aim2 - V.shot1)) : 0; // súng giật văng tay ra, rồi lại từ từ chĩa về
    const shake = up * Math.sin(v.t / 26) * 2; // tay run, cưỡng không được
    const low = { x: f.torso.position.x + d * (20 + 22 * reach), y: f.torso.position.y + 34 };
    const top = { x: h.x + d * (36 + 26 * kick), y: h.y - 3 + 34 * kick };
    f.mods.hand = { arm: v.arm, x: low.x + (top.x - low.x) * up + d * Math.sin(up * Math.PI) * 14 + shake, y: low.y + (top.y - low.y) * up };
  }
  for (const [n, at] of [[1, V.shot1], [2, V.shot2]]) {
    if (v.t < at || (v.n || 0) >= n) continue;
    v.n = n;
    v.flash = 110;
    scene.puff(h.x + d * 30, h.y);
    // phát đầu mất nửa số máu, phát hai chết hẳn (chia hệ số sát thương ra vì hazard nhân vào)
    const damage = (n === 1 ? Math.floor(f.hp / 2) : f.maxHp + 1) / scene.settings.dmgMul;
    scene.hazard(f, { damage, vx: -d * (n === 1 ? 2.5 : 9), vy: n === 1 ? -2 : -8, stun: n === 1 ? 260 : 520, force: true, big: n === 2, text: 'BANG!', sfx: 'gun_heavy', color: '#ffb35a' });
    bleed(scene, h.x, h.y, -d, -0.15, n === 1 ? 16 : 40);
    if (scene.over) return;
  }
  if (v.t >= V.end) {
    s.victims[i] = null;
    s.cool[i] = 3500;
    s.gone = { x: f.x + d * 30, y: f.floorY - 6, t: 0 }; // súng rơi xuống đất rồi tan
  }
}

// ---------- Pinocchio ----------
const noseRoot = (s) => ({ x: s.x + s.stab.dir * 27, y: FLOOR - 90 });
const noseLen = (t) => (t < P.wind ? 0.08 * ease(t / P.wind) : t < P.wind + P.out ? 0.08 + 0.92 * clamp01((t - P.wind) / P.out) : t < P.wind + P.out + P.hold ? 1 : 1 - 0.92 * ease((t - P.wind - P.out - P.hold) / P.back));

function pinocchio(r, s, dt) {
  const { scene } = r;
  const q = s.stab;
  if (!q) {
    wander(r, s, dt);
    const i = r.fighters.findIndex((f, n) => canCatch(s, f, n, scene.now) && touching(s, f, 95));
    if (i >= 0) {
      s.stab = { t: 0, dir: sign(r.fighters[i].x - s.x), a: 0, at: i, hit: [] };
      sfx(scene, 'nose_wind', s.x);
      sfx(scene, 'nose', s.x, { delay: P.wind });
      s.moving = false;
    }
    return;
  }
  q.t += dt;
  if (q.t < P.wind) {
    const f = r.fighters[q.at];
    q.dir = sign(f.x - s.x);
    s.dir = q.dir;
    const o = noseRoot(s);
    q.a = Math.max(-1, Math.min(0.6, Math.atan2(f.torso.position.y - 6 - o.y, Math.max(85, Math.abs(f.x - o.x)))));
  } else if (q.t < P.wind + P.out + P.hold) {
    const o = noseRoot(s);
    const len = P.nose * noseLen(q.t);
    r.fighters.forEach((f, i) => {
      if (q.hit[i]) return;
      const on = [f.head, f.torso, f.uLegL, f.uLegR].some(({ position: p }) => {
        const [dx, dy] = [(p.x - o.x) * q.dir, p.y - o.y];
        const d = dx * Math.cos(q.a) + dy * Math.sin(q.a);
        return d > -34 && d < len + 12 && Math.abs(dy * Math.cos(q.a) - dx * Math.sin(q.a)) < 26;
      });
      if (on) q.hit[i] = scene.hazard(f, { damage: P.damage, vx: q.dir * P.push, vy: -7, text: 'STABBED!', color: '#ffe14a' });
    });
  }
  if (q.t >= P.wind + P.out + P.hold + P.back) {
    s.stab = null;
    s.cool = r.fighters.map(() => 1200);
    s.rest = 500;
  }
}

// ---------- Đàn dê và Sói ----------
const jaws = (f) => ({ x: f.x + f.face * 92, y: f.floorY - 74 - Math.max(0, f.floorY - feetOf(f) - 50) });

// Mặt đứng dưới chân dê ở (x, y): bục hoặc mặt đất
function floorAt(r, x, y) {
  let best = FLOOR;
  for (const p of r.terrain.plats) if (p.active && Math.abs(x - p.x) < p.w / 2 && p.y >= y - 6 && p.y < best) best = p.y;
  return best;
}
const BEAT = 2; // nhịp chân dê nhanh nhất (radian mỗi giây, khoảng ba giây một vòng): đuổi sói cũng không quạt chân
// Đi trên mặt đất, hết bục thì rơi; sói ở cao hay thấp hơn thì nhảy theo
// top: bước dài bao nhiêu (1 là hết cỡ). loose: đã tới nơi thì chỗ cần tới xê đi bấy nhiêu mới bước tiếp, khỏi đi rồi dừng từng khung làm chân giật liên tục
function travel(r, q, to, v, dt, hopTo, top = 1, loose = 16) {
  if (q.hop) {
    const h = q.hop;
    h.t += dt;
    const k = clamp01(h.t / 480);
    q.x = h.x0 + (h.x1 - h.x0) * k;
    q.y = h.y0 + (h.y1 - h.y0) * k - Math.sin(k * Math.PI) * (50 + Math.max(0, h.y0 - h.y1) * 0.35);
    if (k >= 1) q.hop = null;
    return;
  }
  const d = to - q.x;
  q.going = Math.abs(d) > (q.going ? 5 : loose);
  q.gait = (q.gait || 0) + ((q.going ? top : 0) - (q.gait || 0)) * Math.min(1, dt / 110);
  if (!q.going && q.gait < 0.03) q.gait = 0;
  if (q.going) {
    const step = Math.min(Math.abs(d), (v * dt) / 1000);
    q.dir = sign(d);
    q.x += q.dir * step;
    q.run += Math.min(step / 42, (BEAT * dt) / 1000); // chân dê bước thong thả (người dùng chê quạt chân nhanh)
  }
  const floor = floorAt(r, q.x, q.y);
  if (q.y < floor) q.y = Math.min(floor, q.y + dt * 0.75);
  else if (hopTo !== undefined && Math.abs(hopTo - q.y) > 40 && Math.abs(d) < 160 && floorAt(r, to, hopTo) === hopTo) q.hop = { t: 0, x0: q.x, y0: q.y, x1: to, y1: hopTo };
}

function goats(r, s, dt) {
  const { scene } = r;
  s.snipCd = Math.max(0, s.snipCd - dt);
  s.kidCd = Math.max(0, s.kidCd - dt);
  if (!s.wolf) {
    // Chưa có Sói: thong thả đi quanh, chờ ai lại gần
    const v = TUNE.goats.speed;
    if (s.rest > 0) s.rest -= dt;
    else if (Math.abs(s.goal - s.x) < 8) {
      s.goal = clampX(s.x + (Math.random() - 0.5) * 420);
      s.rest = 900;
    }
    travel(r, s, s.rest > 0 || s.daze > 0 ? s.x : s.goal, v, dt, undefined, 0.45, 5);
    for (const k of s.kids) if (!k.dead) {
      travel(r, k, clampX(s.x + k.off), v * 1.6, dt, undefined, 0.6);
    }
    const near = r.fighters.map((f, i) => ({ f, i, d: Math.hypot(f.x - s.x, (feetOf(f) - s.y) * 0.8) })).filter(({ f, i, d }) => d < TUNE.goats.near && canCatch(s, f, i, scene.now) && !f.isStunned(scene.now));
    if (!near.length) return;
    const { f, i } = near.sort((a, b) => a.d - b.d)[0];
    f.calm();
    f.standUntil = 0;
    s.wolf = { i, form: 'turn', t: 0, bite: null, run: 0, gait: 0 };
    sfx(scene, 'wolf_turn', f.x);
    scene.popText(f, 'THE BIG BAD WOLF!', '#c8c2d2');
    return;
  }
  const w = r.fighters[s.wolf.i];
  const base = Math.min(FLOOR, w.floorY);
  // Dê mẹ: đuổi tới tầm kéo thì chồm lên cắt
  const m = s.snip;
  if (m) {
    m.t += dt;
    if (m.t < M.wind * 0.7) s.dir = sign(w.x - s.x);
    if (m.t >= M.wind && m.t < M.wind + M.cut + M.hold && !m.hit) {
      const d = (w.x - s.x) * s.dir;
      if (d > -30 && d < M.reach && Math.abs(feetOf(w) - s.y) < 110) m.hit = scene.hazard(w, { damage: M.damage, vx: s.dir * 10, vy: -7, text: 'SNIP!', color: '#f0f2fc' });
    }
    if (m.t >= M.wind + M.cut + M.hold + M.back) {
      s.snip = null;
      s.snipCd = M.rest;
    }
  } else {
    const side = sign(s.x - w.x);
    travel(r, s, s.daze > 0 ? s.x : clampX(w.x + side * 116), M.run, dt, base, 1, 7);
    if (s.daze <= 0 && s.wolf.form === 'wolf' && !s.hop && s.snipCd <= 0 && Math.abs(w.x - s.x) < M.reach - 18 && Math.abs(base - s.y) < 40) {
      s.snip = { t: 0, hit: false };
      sfx(scene, 'snip', s.x, { delay: M.wind });
    }
    if (!s.snip && s.gait === 0) s.dir = -side;
  }
  // Dê con: vây quanh, lần lượt từng con nhảy húc
  s.kids.forEach((k, n) => {
    if (k.dead) return;
    const g = k.ram;
    if (g) {
      g.t += dt;
      if (g.t < K.wind) k.dir = sign(w.x - k.x);
      else {
        const u = clamp01((g.t - K.wind) / K.leap);
        k.x = clampX(g.x0 + g.dir * 130 * u);
        k.y = g.y0 - Math.sin(u * Math.PI) * 62;
        if (!g.hit && Math.abs(k.x - w.x) < 44 && Math.abs(k.y - feetOf(w)) < 100) g.hit = scene.hazard(w, { damage: K.damage, vx: g.dir * 5, vy: -4, stun: 240, text: 'BAA!', color: '#f0f2fc' });
        if (u >= 1) {
          k.ram = null;
          k.y = g.y0;
        }
      }
      if (g.t < K.wind) Object.assign(g, { x0: k.x, y0: k.y, dir: k.dir });
      return;
    }
    travel(r, k, k.daze > 0 ? k.x : clampX(w.x + k.off * 1.5), K.run - (n % 3) * 30, dt, base);
    if (k.gait === 0) k.dir = sign(w.x - k.x);
    if (k.daze <= 0 && s.wolf.form === 'wolf' && s.kidCd <= 0 && !k.hop && Math.abs(k.x - w.x) < 130 && Math.abs(k.y - base) < 30) {
      k.ram = { t: 0, x0: k.x, y0: k.y, dir: k.dir, hit: false };
      sfx(scene, 'bleat', k.x);
      s.kidCd = K.gap;
    }
  });
}

// Người đang là sói: khoá Stand và chiêu (Fighter đọc f.mods.wolf), chỉ còn di chuyển và cắn
function wolfStep(r, s, dt) {
  const w = s.wolf;
  if (!w) return;
  const { scene } = r;
  const { now } = scene;
  const f = r.fighters[w.i];
  w.t += dt;
  if (f.hp <= 0) return void (s.wolf = null);
  if (w.form === 'back') {
    if (w.t >= B.human) s.wolf = null;
    return;
  }
  f.mods.wolf = w.form;
  if (w.form === 'turn') {
    f.rootUntil = Math.max(f.rootUntil, now + 60);
    f.busyUntil = Math.max(f.busyUntil, now + 60);
    f.mods.face = f.face;
    f.mods.lean = 0.85 * ease(w.t / B.turn);
    f.mods.low = 30 * ease(w.t / B.turn);
    if (w.t >= B.turn) {
      w.form = 'wolf';
      sfx(scene, 'howl', f.x);
      w.t = 0;
      scene.puff(f.x, f.floorY - 20);
      scene.burst(f.x, f.floorY - 60, 40, 0x8d8794);
      scene.cameras.main.shake(100, 0.005);
    }
    return;
  }
  f.mods.speed *= B.speed;
  f.mods.lean = 0.2; // thân vật lý vẫn gần thẳng đứng, chỉ hạ thấp cho vừa con sói
  f.mods.low = 32;
  const vx = f.torso.velocity.x;
  w.run += (Math.abs(vx) * dt) / 1300;
  w.gait += (Math.min(1, Math.abs(vx) / 5) - w.gait) * 0.2;
  const free = !f.isStunned(now) && !f.heldBy && !f.isFrozen(now) && now >= f.staggerUntil;
  const input = scene.inputs?.[w.i];
  if (!free) w.bite = null;
  else if (!w.bite && (input?.basic || input?.special)) {
    w.no = (w.no || 0) + 1;
    w.bite = { t: 0, hit: false, go: false };
  }
  const b = w.bite;
  if (!b) return;
  b.t += dt;
  if (b.t >= B.wind && !b.go) {
    b.go = true;
    sfx(scene, 'bite', f.x);
    f.push(f.face * 7);
  }
  if (b.t >= B.wind && b.t < B.wind + B.snap && !b.hit) {
    const j = jaws(f);
    // Ai ở ngay hàm thì trúng, kể cả đồng đội; gần nhất trước
    for (const o of targets(f).sort((p, q) => Math.abs(p.x - f.x) - Math.abs(q.x - f.x))) {
      const body = [o.head, o.torso, o.uLegL, o.uLegR].map((q) => q.position);
      const stood = [0, 40].map((d) => o.standTouch(j.x - f.face * d, j.y, 34, now)).find(Boolean);
      if (!stood && !body.some((p) => Math.hypot(p.x - j.x, p.y - j.y) < 52 || Math.hypot(p.x - j.x + f.face * 46, p.y - j.y) < 46)) continue;
      b.hit = true;
      if (stood) scene.hitStand(o, stood, now);
      scene.applyHit(f, o, { damage: B.damage, knock: B.knock, special: false, light: true, melee: true, dir: f.face }, now);
      break;
    }
  }
  if (b.t >= B.wind + B.snap + B.back) w.bite = null;
}

// ---------- Hình ----------
function drawGun(g, s, v, f) {
  const hand = f.pose()['hand' + v.arm];
  const h = f.head.position;
  let at = hand;
  let a = 0; // góc nòng: 0 là chĩa về phía mặt, tính ngược chiều kim đồng hồ
  const face = -sideOf(v); // nòng hướng về phía đầu
  if (v.t < V.grab) {
    // rơi từ tay Van Gogh xuống đất, xoay một vòng
    const k = clamp01(v.t / V.drop);
    const from = { x: s.x + s.dir * 20, y: FLOOR - 78 };
    at = { x: from.x + (v.gx - from.x) * k, y: from.y + (v.gy - from.y) * k * k };
    a = (1 - k) * 5;
    // nằm trên đất một chút rồi tự bay vào tay
    const u = ease((v.t - V.drop - 150) / (V.grab - V.drop - 150));
    if (u > 0) [at, a] = [{ x: at.x + (hand.x - at.x) * u, y: at.y + (hand.y - at.y) * u - Math.sin(u * Math.PI) * 26 }, u * Math.PI * 2];
  } else a = Math.atan2(-(h.y - hand.y), (h.x - hand.x) * face);
  begin(g, at.x, face);
  ITEMS.vangogh.revolver(px(at, a, 1.05));
  if (v.flash > 0) {
    const u = { x: h.x - at.x, y: h.y - at.y };
    const n = Math.hypot(u.x, u.y) || 1;
    const tip = { x: at.x + (u.x / n) * 24, y: at.y + (u.y / n) * 24 };
    g.fillStyle(0xffd84a, 0.95);
    g.fillCircle(tip.x, tip.y, 15);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(tip.x, tip.y, 8);
  }
}

// Độ nằm bẹp: 1 nằm trong sách, 0 đứng hẳn
function layOf(s) {
  if (s.phase === 'open') return 1 - ease((s.t - 420) / (TUNE.book.open - 420));
  if (s.phase === 'close') return ease(s.t / 420);
  if (s.phase === 'dead') return ease(s.t / 260);
  return 0;
}
const bookOf = (s) => (s.phase === 'open' ? s.t / 380 : s.phase === 'on' ? 1 - (s.on || 0) / 500 : s.phase === 'close' ? Math.min(s.t / 200, (TUNE.book.close - s.t) / 250) : s.phase === 'dead' ? Math.min(s.t / 120, (TUNE.book.close - s.t) / 300) : 0);

function drawHero(g, r, s, now) {
  const lay = layOf(s);
  if (lay >= 0.995) return;
  const scared = s.victims.some(Boolean);
  const pose = scared ? cower(s.dir, now) : s.moving ? walk(s.dir, s.run) : stand(s.dir, now);
  if (s.who === VG) {
    if (!lay) drawSwirls(g, s.x, FLOOR - 146, now);
    drawStickNodes(g, puppet(pose, s.x, FLOOR, 1, lay), 'vangogh');
    if (!scared && !lay) { // dao cạo dính máu trên tay
      const p = puppet(pose, s.x, FLOOR);
      const h = p['hand' + (s.dir > 0 ? 'L' : 'R')];
      begin(g, h.x, s.dir);
      ITEMS.vangogh.razor(px({ x: h.x + s.dir * 4, y: h.y + 4 }, 0.7, 0.9));
    }
    return;
  }
  const q = s.stab;
  if (!q) return void drawStickNodes(g, puppet(pose, s.x, FLOOR, PUPPET, lay), 'pinocchio');
  const k = q.t < P.wind ? 0 : q.t < P.wind + P.out + P.hold ? clamp01((q.t - P.wind) / P.out) : 1 - ease((q.t - P.wind - P.out - P.hold) / P.back);
  const back = q.t < P.wind ? ease(q.t / P.wind) : 1; // ngả ra sau lấy đà từ thế đứng
  const p = stab(q.dir, q.t < P.wind ? 0.45 * (1 - back) : k);
  const lean = ((-22 + 40 * (q.t < P.wind ? 0.45 * (1 - back) : k)) * Math.PI) / 180;
  drawStickNodes(g, { ...puppet(p, s.x, FLOOR, PUPPET), nose: Math.max(14, P.nose * noseLen(q.t)), noseA: q.a - lean }, 'pinocchio');
}

const flashed = (g, q, fn) => (q.flash > 0 ? tinted(g, 0xffffff, fn) : fn());

// Thanh máu nhỏ trên đầu
function drawHp(g, x, y, hp, w) {
  g.fillStyle(0x241c38, 0.85);
  g.fillRect(x - w / 2 - 2, y - 2, w + 4, 9);
  g.fillStyle(0xff5a5a, 1);
  g.fillRect(x - w / 2, y, (w * hp) / TUNE.folk.hp, 5);
}

function drawGoats(g, r, s, now) {
  const lay = layOf(s);
  const out = s.phase === 'open' || s.phase === 'close' || s.phase === 'dead'; // dê con nhảy ra khỏi sách, nhảy vào sách
  s.kids.forEach((k, i) => {
    if (k.dead) return;
    let [x, y, scale] = [k.x, k.y, 0.5];
    if (out) {
      const u = s.phase === 'open' ? ease((s.t - 380 - i * 60) / 340) : 1 - ease((s.t - i * 30) / 360);
      if (u <= 0.02) return;
      x = s.book + (k.x - s.book + (s.phase === 'open' ? k.off : 0)) * u;
      y -= Math.sin(u * Math.PI) * 60;
      scale *= 0.3 + 0.7 * u;
    }
    const crouch = k.ram && k.ram.t < K.wind ? ease(k.ram.t / K.wind) : 0;
    const air = k.hop || (k.ram && k.ram.t >= K.wind);
    flashed(g, k, () => drawGoat(g, x, y, { dir: k.dir, kid: true, scale, run: air ? 1.2 : k.run + (k.gait ? 0 : Math.sin(now / 500 + i) * 0.1), gait: air ? 1.2 : k.gait || 0, nod: -0.5 * crouch, rear: air ? 0.3 : 0 }));
    if (k.hp < TUNE.folk.hp && !out) drawHp(g, x, y - 78, k.hp, 34);
  });
  if (lay >= 0.995) return;
  const m = s.snip;
  const rear = !m ? 0 : m.t < M.wind ? ease(m.t / (M.wind * 0.7)) : 1 - ease((m.t - M.wind - M.cut - M.hold) / M.back);
  const open = !m ? 0.1 : m.t < M.wind ? 0.1 + 0.5 * ease(m.t / M.wind) : 0.6 - 0.56 * clamp01((m.t - M.wind) / M.cut);
  flashed(g, s, () => drawGoat(g, s.x, s.y, { dir: s.dir, run: s.run, gait: s.hop ? 1.2 : s.gait || 0, rear, open, jaw: 0.5 * rear, lay, nod: s.gait ? 0 : Math.sin(now / 600) * 0.06 }));
}

// ---------- Máy ----------
// Đánh trúng được mục tiêu ở (x, y) từ chỗ đang đứng không: trả về hướng nhắm
function aimHit(f, x, y, now) {
  const { kind } = f.char.basic;
  const reach = kind === 'shot' ? 430 : kind === 'toss' ? 85 : f.char.standMelee ? 135 : 95;
  const [dx, dy] = [x - f.x, y - (f.torso.position.y - 20)];
  const d = Math.hypot(dx, dy) || 1;
  return d < reach && (f.basicReady(now) >= 1 || f.drawAt) ? { x: dx / d, y: dy / d } : null;
}

export const fables = {
  tunes: { fables: TUNE },
  init() {
    return { who: Math.floor(Math.random() * 3), phase: 'gap', t: TUNE.book.gap - 3500, x: 0, y: FLOOR, dir: 1, victims: [], cool: [], kids: [], wolf: null, stab: null, snip: null, scraps: [], gone: null, gait: 0 };
  },

  update(r, s, dt) {
    const { scene } = r;
    for (const q of s.scraps) q.t += dt;
    s.scraps = s.scraps.filter((q) => q.t < 700);
    if (s.gone && (s.gone.t += dt) > 900) s.gone = null;
    if (scene.over || scene.rewind) return;
    s.t += dt;
    s.cool = s.cool.map((c) => Math.max(0, c - dt));
    if (s.phase === 'gap') {
      if (s.t >= TUNE.book.gap) enter(r, s);
    } else if (s.phase === 'open') {
      if (s.t >= TUNE.book.open) {
        for (const k of s.kids) k.x = clampX(s.book + k.off);
        s.on = 0;
        go(s, 'on');
      }
    } else if (s.phase === 'on') {
      s.on += dt;
      const hit = struck(r, s, s, bodies[s.who](s));
      if (hit && wound(r, s, hit, s.y - (s.who === PINO ? 60 : 85))) kill(r, s, hit.dir);
      else {
        if (hit) {
          // trúng đòn lúc đang lấy đà thì đòn của nó hỏng
          if (s.stab?.t < P.wind) s.stab = null;
          if (s.snip?.t < M.wind) [s.snip, s.snipCd] = [null, M.rest];
        }
        recover(r, s, dt);
        for (const k of s.kids) {
          if (k.dead) continue;
          recover(r, k, dt);
          const h = struck(r, s, k, bodies.kid(k));
          if (!h || !wound(r, k, h, k.y - 30)) {
            if (h && k.ram?.t < K.wind) k.ram = null;
            continue;
          }
          k.dead = 1;
          sfx(scene, 'fable_die', k.x, { rate: 1.3 });
          s.scraps.push({ x: k.x, y: k.y - 30, t: 0 });
          scene.burst(k.x, k.y - 30, 16, 0xffffff);
        }
        if (s.who === GOATS || s.stab || s.daze <= 0 || s.victims.some(Boolean)) [vanGogh, pinocchio, goats][s.who](r, s, dt);
        else s.moving = false;
        if (scene.over) return;
        const busy = s.victims.some(Boolean) || s.stab || s.snip || s.hop || s.wolf?.form === 'turn' || s.kids.some((k) => k.hop || k.ram);
        if (s.t >= GROUPS[s.who].stay && !busy) {
          s.book = s.x;
          unwolf(r, s);
          go(s, 'close');
          sfx(scene, 'book_close', s.x);
        }
      }
    } else if (s.t >= TUNE.book.close) go(s, 'gap');
    if (scene.over) return;
    r.fighters.forEach((f, i) => inFrame(r.scene, f.lay, () => victimStep(r, s, i, dt))); // người đang đứng ngang thì tay giơ, đạn hất theo chiều của họ
    if (!scene.over) wolfStep(r, s, dt);
  },

  back(g, r, s, now) {
    // Hình sói vẽ thay cho người (Fighter.draw đọc f.wolf)
    r.fighters.forEach((f, i) => {
      const w = s.wolf;
      if (!w || w.i !== i || f.hp <= 0) return void (f.wolf = null);
      const b = w.bite;
      const wind = b ? (b.t < B.wind ? ease(b.t / B.wind) : 0) : 0;
      const snap = b && b.t >= B.wind ? 1 - ease((b.t - B.wind - B.snap) / B.back) : 0;
      f.wolf = {
        form: w.form, k: w.form === 'turn' ? clamp01(w.t / B.turn) : w.form === 'back' ? 1 - clamp01(w.t / B.human) : 1,
        run: w.run, gait: w.gait, jaw: b ? (b.t < B.wind ? wind : b.t < B.wind + B.snap * 0.6 ? 1 : 0.08) : 0, lunge: -12 * wind + 24 * snap, crouch: wind,
      };
    });
    if (s.phase === 'gap') return;
    drawBook(g, s.book, FLOOR, clamp01(bookOf(s)), s.who === GOATS ? 84 : 62);
    if (s.who === GOATS) drawGoats(g, r, s, now);
    else flashed(g, s, () => drawHero(g, r, s, now));
  },

  front(g, r, s, now) {
    s.victims.forEach((v, i) => v && drawGun(g, s, v, r.fighters[i]));
    if (s.gone) {
      const k = clamp01(s.gone.t / 900);
      begin(g, s.gone.x, 1, 1 - k * 0.9);
      if (k < 0.8) ITEMS.vangogh.revolver(px(s.gone, 0, 1.05 * (1 - Math.max(0, k - 0.5) * 2)));
    }
    if (s.phase === 'on') {
      const top = s.y - (s.who === VG ? 184 : s.who === PINO ? 134 : 142 + (s.snip ? 40 : 0));
      drawHp(g, s.x, top, s.hp, 60);
      drawAlert(g, s.x, top - 24, now);
    }
    for (const q of s.scraps) drawScraps(g, q.x, q.y, q.t / 700);
  },

  // Máy: tránh chạm, gặp dịp thì đánh cho nhân vật chết; đang là sói thì chạy và cắn
  advise(r, s, f) {
    const { now } = r.scene;
    const me = r.fighters.indexOf(f);
    const foe = r.fighters.indexOf(f.opponent);
    if (s.wolf?.i === me && s.wolf.form !== 'back') {
      if (s.phase !== 'on') return null;
      const dx = s.x - f.x;
      const up = s.y < f.floorY - 60;
      if (Math.abs(dx) < 135 && Math.abs(s.y - f.floorY) < 60) return { must: true, move: sign(dx), hit: { x: sign(dx), y: 0 } };
      return { must: true, move: sign(dx), jump: up && Math.abs(dx) < 200, hold: true };
    }
    if (s.phase !== 'on' && !(s.phase === 'open' && s.t > TUNE.book.open * 0.6)) return null;
    if (s.victims[me]) {
      // dính bùa: phải hạ Van Gogh trước phát thứ hai
      const dx = s.x - f.x;
      const hit = aimHit(f, s.x, s.y - 74, now);
      if (hit) return { must: true, move: f.char.basic.kind === 'shot' && Math.abs(dx) < 140 ? -sign(dx) : 0, hit, hold: true }; // tay súng thì lùi ra mà bắn
      return { must: true, move: Math.abs(dx) > (f.char.basic.kind === 'shot' ? 260 : 80) ? sign(dx) : 0, hold: true };
    }
    if (s.victims[foe] && Math.abs(s.x - f.x) < TUNE.folk.touch + 60) return { must: true, move: -sign(s.x - f.x) || 1 }; // đánh đối thủ nhưng đừng chạm ông ta
    if (s.victims[foe] || s.wolf) return null; // đối thủ đang dính: cứ đánh đối thủ
    const dx = s.x - f.x;
    const d = Math.abs(dx);
    const high = feetOf(f) < s.y - 150;
    const safe = s.who === GOATS ? TUNE.goats.near + 60 : TUNE.folk.touch + (s.who === VG ? 110 : 75); // chạm Van Gogh là chết: tránh xa hơn
    if (high) return null;
    const aim = s.phase === 'on' && aimHit(f, s.x, s.y - (s.who === PINO ? 62 : 74), now);
    if (aim && (d < safe + 40 || Math.random() < 0.02)) return { move: 0, hit: aim, hold: true };
    if (d > safe) return null;
    const away = -sign(dx);
    const wall = f.x + away * 130 < 60 || f.x + away * 130 > WIDTH - 60;
    return wall ? { move: -away, jump: true, hold: true } : { move: away };
  },
};
