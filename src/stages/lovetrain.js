// Cơ chế PHILADELPHIA SEASIDE: Gyro cưỡi Valkyrie chở Lucy chạy trên map, thỉnh thoảng dừng lại, vách sáng Love Train dựng thành một khoang kín quanh họ.
// Luật người dùng chốt: mục "Bờ biển Philadelphia" trong design/chi-tiet/map.md. Tóm tắt:
// - Vách dựng xong thì người ở ngoài bị chặn như tường; người ở trong bước ra được, ra rồi không vào lại được.
// - Người ở trong an toàn, trừ lúc đang ra đòn: vách nhấp nháy (s.open) và đòn từ ngoài lọt qua.
// - Đòn, đạn từ ngoài chạm vách thì chuyển sang ngẫu nhiên một trong: hai người chơi, sinh vật sống họ sinh ra (LIVING). Vết thương hiện thẳng, không né được.
// Mọi thứ trong s là dữ liệu thuần, đếm giờ bằng dt, để Mandom tua được. Số TẠM, người dùng chơi thử rồi chỉnh.
import { hitBy, midX, others } from '../sides.js';
import Phaser from 'phaser';
import { drawGyro } from '../figures/stick/gyro.js';
import { drawJohnny } from '../figures/stick/johnny.js';
import { STRIDE } from '../figures/stick/horse.js';
import { bleed } from '../blood.js';
import { flurryPath } from '../flurry.js';
import { showReach } from '../reach.js';
import { stashHit } from '../timestop.js';
import { sfx, tape } from '../audio/sfx.js';
import { TUNE as RULES } from '../rules.js';
import { TUNE as GIORNO, rootTip, stopRoot } from '../moves/giorno.js';
import { TUNE as JOSUKE, bikeHit, riding } from '../moves/josuke.js';
import { TUNE as JOTARO, judgeHand } from '../moves/jotaro.js';
import { endMeteor, isCalled, meteorBlow } from '../moves/westwood.js';

const M = Phaser.Physics.Matter.Matter;

// Số cân bằng của map, chỉnh trên design/chinh-so.html (nút "Thông số map"); mã đọc TUNE lúc chạy nên đổi là trận dùng ngay.
export const TUNE = {
  // Khoang ánh sáng: Gyro chở Lucy chạy, dừng ngựa thì vách dựng lên
  love: {
    runMin: 6000, // chạy ít nhất bấy lâu mới dừng (ms); sau đó đi ngang gần người chơi thì dừng luôn ở đó
    runMax: 10000, // chạy lâu nhất bấy lâu là dừng, dù không gần ai (ms)
    near: 420, // "gần người chơi": cách điểm giữa hai người dưới bấy nhiêu (px)
    rise: 600, // vách dựng lên, chưa chặn ai (ms)
    stay: 6000, // vách đứng (ms)
    fade: 350, // vách tắt (ms)
    half: 160, // nửa bề rộng khoang (px)
    speed: 420, // ngựa Gyro phi, px mỗi giây
    open: 200, // đánh xong bấy lâu vách mới hết nhấp nháy (ms)
    small: 5000, // vách sáng nhỏ dưới chân ngựa: hiện bấy lâu rồi mới mất (ms), chỉ là hình
  },
};
const LOVE = TUNE.love;
const FLOOR = 640;
const EDGE = 430; // tới sát mép map bấy nhiêu thì quay đầu (khoang dựng ở đó vẫn nằm trọn trong map)
const TURN = 900; // chồm lên quay đầu (ms)
const TOP = -1400; // vách cao quá màn hình
const BODY = 22; // người bị chặn cách vách bấy nhiêu
const BIKE = 100; // xe máy: mũi xe nhô ra trước
const CELL = 46; // dải vách nhỏ chia thành từng ô liền nhau rộng bấy nhiêu
const SMALL_UP = 220; // vách nhỏ mọc lên (ms)
const SMALL_OUT = 900; // vách nhỏ mờ dần ở cuối (ms)
const JOHNNY = { y: 530, scale: 0.6, speed: 210 };
const GOLD = 0xffe58a;
const PALE = 0xfffbe0;
const AMBER = 0xffa51f; // hai màu đậm của tia trong manga màu
const YELLOW = 0xffd93b;

const rand = ([a, b]) => a + Math.random() * (b - a);
const clamp = Phaser.Math.Clamp;
const ease = (k) => k * k * (3 - 2 * k);

// Sinh vật sống người chơi sinh ra cũng có thể chịu thay. Nhân vật mới có sinh vật thì thêm vào đây (tường, xe máy không tính)
const LIVING = (f) => [f.gio?.frog, f.gio?.root].filter(Boolean);

// ---------- Ngựa chạy ----------
const horse = (x, dir) => ({ x, dir, run: 0, gait: 1, rear: 0, turn: 0 });
// want: 1 là phi, 0 là dừng. Tới mép thì chồm lên, quay đầu lúc cao nhất
function gallop(q, dt, want, { speed, stride, lo, hi }) {
  if (q.turn > 0) {
    const was = q.turn;
    q.turn = Math.max(0, q.turn - dt);
    if (was > TURN / 2 && q.turn <= TURN / 2) q.dir = -q.dir;
    q.rear = Math.sin(Math.PI * (1 - q.turn / TURN));
    q.gait = Math.max(0, q.gait - dt / 250);
    return;
  }
  q.rear = 0;
  q.gait = clamp(q.gait + (want ? dt : -dt) / 500, 0, 1);
  const d = (q.gait * speed * dt) / 1000;
  q.x = clamp(q.x + q.dir * d, lo, hi);
  q.run += (d / stride) * Math.PI * 2;
  if ((q.x >= hi && q.dir > 0) || (q.x <= lo && q.dir < 0)) q.turn = TURN;
}

function ride(r, s, dt) {
  const g = s.gyro;
  const lane = { speed: LOVE.speed, stride: STRIDE, lo: EDGE, hi: r.w - EDGE };
  gallop(g, dt, !s.stop && !s.wall, lane);
  gallop(s.johnny, dt, true, { speed: JOHNNY.speed, stride: STRIDE * JOHNNY.scale, lo: 200, hi: r.w - 200 });
  // Vách sáng nhỏ mọc lên dưới chân lúc chạy
  for (const m of s.marks) m.t += dt;
  s.marks = s.marks.filter((m) => m.t < LOVE.small);
  // Mỗi ô ngựa vừa đi qua có một mẩu, các ô sát nhau nên thành một dải liền; đi qua lại ô cũ thì ô đó sáng lại từ đầu
  const c = Math.floor((g.x + 30 * g.dir) / CELL);
  if (g.gait > 0.4 && c !== s.cell) {
    s.cell = c;
    const old = s.marks.find((m) => m.c === c);
    if (old) old.t = Math.min(old.t, SMALL_UP);
    else s.marks.push({ c, t: 0 });
  }
}

// ---------- Vách ----------
const up = (s) => s.wall === 'stay';
const edges = (s) => [s.x - LOVE.half, s.x + LOVE.half];
const inside = (s, i) => s.side[i] === 0;

// Đang ra đòn: từ lấy đà tới lúc thu về
function striking(f, now) {
  if (f.hp <= 0) return false;
  const a = f.attack;
  return !!(a && (now < a.start || now < Math.max(a.until || 0, a.end || 0))) || !!f.drawAt || !!f.duelAt || now < f.castAt || (now < f.busyUntil && !f.isStunned(now)) || riding(f);
}

function wallUp(r, s) {
  const { scene } = r;
  s.wall = 'stay';
  s.t = 0;
  s.side = r.fighters.map((f) => (Math.abs(f.x - s.x) < LOVE.half ? 0 : Math.sign(f.x - s.x)));
  s.hot = r.fighters.map(() => 0);
  sfx(scene, 'love_wall', s.x);
  scene.cameras.main.shake(140, 0.005);
}

function phases(r, s, dt) {
  const { scene } = r;
  s.t += dt;
  if (!s.wall) {
    s.wait -= dt;
    s.late -= dt;
    if (!s.stop && s.wait <= 0 && !s.gyro.turn) {
      const mid = midX(r.scene);
      s.stop = s.late <= 0 || Math.abs(s.gyro.x - mid) < LOVE.near;
    }
    if (!s.stop || s.gyro.gait > 0 || s.gyro.turn) return;
    Object.assign(s, { wall: 'rise', t: 0, x: s.gyro.x });
  } else if (s.wall === 'rise' && s.t >= LOVE.rise) wallUp(r, s);
  else if (s.wall === 'stay' && s.t >= LOVE.stay) {
    Object.assign(s, { wall: 'fade', t: 0, open: false });
    sfx(scene, 'love_fade', s.x);
  } else if (s.wall === 'fade' && s.t >= LOVE.fade) Object.assign(s, { wall: '', stop: false, wait: LOVE.runMin, late: rand([LOVE.runMin, LOVE.runMax]) });
}

// Tiếng rền của vách to: từ lúc vách bắt đầu mọc, chạy theo vách, vách tắt thì nhỏ dần
function rumble(r, s) {
  if (!s.wall) return;
  const t = s.wall === 'rise' ? s.t : LOVE.rise + (s.wall === 'stay' ? 0 : LOVE.stay) + s.t;
  tape(r.scene, 'lovetrain', 'love_rise', s.x, { at: t / 1000, vol: s.wall === 'fade' ? Math.max(0, 1 - s.t / LOVE.fade) : 1 });
}

// Chặn người ngoài. Chạy sau mỗi bước vật lý, kể cả lúc thời gian đang dừng (người dừng thời gian cũng không vào được)
function hold(scene) {
  const { s, gimmick } = scene.stage || {};
  if (gimmick !== lovetrain || !up(s) || scene.rewind || !scene.fighters) return;
  const [x0, x1] = edges(s);
  scene.fighters.forEach((f, i) => {
    const x = f.torso.position.x;
    if (inside(s, i)) {
      // Bước hẳn ra ngoài: từ giờ vách chặn cả người này
      if (Math.abs(x - s.x) > LOVE.half + BODY) s.side[i] = Math.sign(x - s.x);
      return;
    }
    if (f.halted || f.torso.isStatic || f.frozenUntil) return;
    const side = s.side[i];
    const bike = riding(f);
    const wall = side < 0 ? x0 : x1;
    const stop = wall + side * (bike && f.face === -side ? BIKE : BODY);
    const over = (stop - x) * side;
    if (over <= 0) return;
    const v = f.torso.velocity.x;
    const now = scene.now;
    if (bike) {
      if (ramWall(scene, s, f, wall, now)) return;
      f.jo.bike.v = 0;
    } else if (now >= f.slamFrom && now <= f.slamUntil && v * side < 0) scene.smash(f, wall, f.torso.position.y, -side, Math.max(Math.abs(v), Math.abs(f.flyVx)));
    f.shift(side * over, 0);
    for (const p of f.parts) if (!p.isStatic && p.velocity.x * side < 0) M.Body.setVelocity(p, { x: 0, y: p.velocity.y });
    if (s.glint <= 0) s.glint = 160;
  });
}

// Josuke lái xe tông vào vách: cú tông bị chuyển đi, xe nổ
function ramWall(scene, s, f, x, now) {
  const { v } = f.jo.bike;
  if (Math.abs(v) < JOSUKE.bike.crash || scene.over) return false;
  const dir = Math.sign(v);
  if (!s.open) shift(scene, s, f, { damage: JOSUKE.bike.damage, knock: JOSUKE.bike.knock, special: true, dir, aim: { x: dir * 0.95, y: -0.3 } }, { x, y: f.torso.position.y }, now);
  if (f.jo.bike) bikeHit(f, now);
  return true;
}

// ---------- Chuyển đòn ----------
// Đòn blow của by vừa chạm vách ở at: bốc một người hay sinh vật chịu thay. Người đang ở trong khoang không bao giờ bị bốc trúng
function shift(scene, s, by, blow, at, now) {
  if (scene.over) return;
  const small = blow.light && !blow.knock;
  s.glint = 200;
  sfx(scene, 'love_shift', at.x);
  scene.burst(at.x, at.y, small ? 12 : 26, GOLD);
  const pool = scene.fighters.flatMap((f, i) => (f.hp > 0 ? [...(inside(s, i) ? [] : [{ f }]), ...LIVING(f).map((q) => ({ f, q }))] : []));
  const pick = pool[Math.floor(Math.random() * pool.length)];
  if (!pick) return;
  let o = pick.f;
  let hit = { ...blow, noEcho: true, fated: true };
  if (pick.q) {
    // Trúng sinh vật: vẫn là luật Dội đòn, người vừa đánh vào vách phải chịu
    pick.q.hit = 160;
    const p = pick.q.pts ? pick.q.pts[Math.floor(pick.q.pts.length / 2)] : pick.q;
    scene.burst(p.x, p.y, 24, 0x9dff8a);
    o = by;
    hit = { ...hit, dir: -blow.dir, aim: blow.aim && { x: -blow.aim.x, y: blow.aim.y } };
  }
  const T = o.torso.position;
  scene.burst(T.x, T.y - 10, small ? 14 : 32, PALE);
  if (!small) scene.popText(o, pick.q ? 'REFLECTED!' : 'MISFORTUNE!', pick.q ? '#b8ff9a' : '#ffe58a');
  // Đang dừng thời gian: dồn lại, hết dừng mới trúng, như đòn dội của Giorno
  const res = scene.stop ? stashHit(scene, hitBy(o, by), o, hit) : scene.applyHit(hitBy(o, by), o, hit, now); // người thắng luôn là đối thủ của người trúng, kể cả khi tự mình chịu đòn của mình
  if (!res.iframe && !res.stored && !small) bleed(scene, T.x, T.y - 8, hit.aim?.x ?? hit.dir, hit.aim?.y ?? 0, blow.damage);
}

// Đoạn a → b (từ ngoài khoang) chạm vách ở đâu, null là không chạm
function cross(s, a, b) {
  for (const x of edges(s).sort((p, q) => Math.abs(p - a.x) - Math.abs(q - a.x))) {
    if (a.x > x === b.x > x || a.x === b.x) continue;
    return { x, y: a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x) };
  }
  return null;
}

// Người khác (cả đồng đội) ở cùng phía ngoài và đứng chắn trước vách: đòn trúng họ trước
const shielded = (r, s, i, at) => {
  const f = r.fighters[i];
  return others(f).some((o) => s.side[r.fighters.indexOf(o)] === s.side[i] && o.hp > 0 && (o.x - f.x) * (at.x - o.x) > 0 && Math.abs(o.torso.position.y - at.y) < 80);
};

const blowOf = (a, f) => ({ damage: a.damage, knock: a.knock || 0, special: a.special, light: a.light, chain: a.chain, dir: a.dir ?? f.face, aim: a.aim, blood: a.blood, erase: a.erase });

// Đòn tay của người ngoài chạm vách
function catchBlows(r, s) {
  const { scene } = r;
  const { now } = scene;
  r.fighters.forEach((f, i) => {
    if (inside(s, i) || f.halted || scene.over) return;
    const T = f.torso.position;
    const from = { x: T.x, y: T.y - 20 };
    // Rễ của Giorno mọc tới vách
    const tip = rootTip(f);
    const root = tip && !s.open && cross(s, { x: tip.x - tip.dir * 40, y: tip.y - 14 }, { x: tip.x + tip.dir * 12, y: tip.y - 14 });
    if (root) {
      stopRoot(f);
      const B = GIORNO.root;
      shift(scene, s, f, { damage: B.damage, knock: B.knock, special: true, dir: tip.dir, aim: { x: tip.dir * 0.75, y: -0.66 } }, root, now);
    }
    const a = f.attack;
    if (!a || now < a.start || now >= a.until || a.jo || a.gio || a.donut || a.knives || a.blink || a.inhale || a.meet || a.spent || a.versus || a.caught && a.judge) return;
    if (a.rush) {
      // Túm (Guard Toss, Deadlock): vách chắn, túm hụt, kể cả lúc nhấp nháy
      const at = cross(s, from, { x: T.x + a.vec.x * 80, y: from.y + a.vec.y * 80 });
      if (at && !shielded(r, s, i, at)) {
        a.until = now;
        s.glint = 200;
        scene.burst(at.x, at.y, 14, GOLD);
      }
      return;
    }
    if (s.open) return;
    if (a.flurry) {
      const [p, q] = flurryPath(f);
      const at = cross(s, p, q);
      if (!at || shielded(r, s, i, at)) return;
      const beat = Math.min(a.hits - 1, Math.floor(((now - a.start) / (a.until - a.start)) * a.hits));
      a.caught = false;
      if (beat <= a.beat) return;
      a.beat = beat; // cú này đã đập vào vách: stepFlurry không xét nữa
      const last = beat === a.hits - 1;
      shift(scene, s, f, { damage: a.damage, knock: last ? a.knock : 0, special: true, light: !last, chain: !last, flurry: !last, dir: a.dir, aim: { ...a.aim } }, at, now);
      return;
    }
    if (a.oku === 'scrub') {
      // Erase Rush của Okuyasu: từng cú quẹt vào vách, như đấm liên hoàn
      const q = f.standFist(now);
      const at = q && q.beat > a.beat && cross(s, from, q);
      if (!at || shielded(r, s, i, at)) return;
      a.beat = q.beat;
      const last = q.beat === a.hits - 1;
      shift(scene, s, f, { damage: a.damage, knock: last ? a.knock : 0, special: true, light: !last, chain: !last, flurry: !last, dir: a.dir, aim: { ...a.aim } }, at, now);
      return;
    }
    if (a.done) return;
    let to = null;
    if (a.judge) to = judgeHand(f, now);
    else if (a.kick) to = { x: T.x + f.face * 84, y: T.y - 8 };
    else if (a.melee) {
      const q = f.standFist(now);
      if (q && q.ext >= 0.5) to = { x: q.x, y: q.y };
    } else if (a.arm && a.damage) to = f.pose()['hand' + a.arm];
    const at = to && cross(s, from, to);
    if (!at || shielded(r, s, i, at)) return;
    if (a.judge) {
      // Star Platinum chộp phải vách: thu tay về như lúc chộp hụt
      const end = now + JOTARO.judge.recover;
      f.attack = { ...a, until: now, end };
      f.rootUntil = f.busyUntil = f.standUntil = end;
    } else if (a.kick || a.finger) a.done = true;
    else {
      a.until = 0; // một cú đấm một tác dụng
      if (a.kinetic) a.spent = true;
    }
    shift(scene, s, f, blowOf(a, f), at, now);
  });
}

// Đạn, dao, thiên thạch, mảnh tường... của người ngoài chạm vách
function catchShots(r, s) {
  const { scene } = r;
  for (const p of scene.projectiles) {
    if (p.dead || (scene.stop && !p.hung)) continue; // đang dừng thời gian: chỉ dao vừa ném còn bay thêm một quãng
    const i = r.fighters.indexOf(p.owner);
    p.free ??= !up(s) ? undefined : inside(s, i); // người trong khoang bắn ra thì bay bình thường
    const called = isCalled(p);
    const gun = !called && !p.echoed && !p.rain && p.kind !== 'bike' && Math.hypot(p.x - p.owner.x, p.y - p.owner.torso.position.y) < 130;
    const a = p.loveX !== undefined ? { x: p.loveX, y: p.loveY } : gun ? { x: p.owner.x, y: p.y } : { x: p.x, y: p.y }; // sát vách: đạn sinh ra đã ở bên kia nên xét từ người bắn
    p.loveX = p.x;
    p.loveY = p.y;
    if (!up(s) || s.open || p.free || p.harmless || p.pinned || p.falling || scene.over) continue;
    const k = scene.stop ? clamp((p.fly || 0) / (Math.hypot(p.vx, p.vy) || 1), 0, 1) : 1;
    const at = cross(s, a, { x: p.x + p.vx * k, y: p.y + p.vy * k });
    if (!at || (i >= 0 && !called && shielded(r, s, i, at))) continue;
    p.dead = true;
    const v = Math.hypot(p.vx, p.vy) || 1;
    const blow = called
      ? meteorBlow(p, p.owner)
      : { damage: p.damage, knock: p.knock, special: p.special ?? true, light: p.light, chain: p.chain, basic: p.basic, sound: p.sound, dir: p.dir || Math.sign(p.vx) || 1, aim: { x: p.vx / v, y: p.vy / v } };
    if (called) {
      Object.assign(p, at, { end: 'boom' });
      endMeteor(scene, p);
    }
    shift(scene, s, p.owner, { ...blow, blood: p.kind !== 'bike' }, at, scene.now);
  }
  if (scene.stop) scene.projectiles = scene.projectiles.filter((p) => !(p.dead && p.hung)); // lúc này không ai dọn vật đã vỡ
}

// ---------- Vẽ ----------
// Độ sáng của vách: dựng dần, tắt dần, nhấp nháy lúc người trong khoang ra đòn
function shine(s, now) {
  if (s.wall === 'fade') return 1 - s.t / LOVE.fade;
  if (s.open) return Math.floor(now / 55) % 2 ? 0.95 : 0.22;
  return 0.85 + 0.15 * Math.sin(now / 130) + (s.glint > 0 ? 0.4 : 0);
}
const topOf = (s) => (s.wall === 'rise' ? FLOOR + (TOP - FLOOR) * ease(clamp(s.t / LOVE.rise, 0, 1)) ** 2 : TOP);

// Một vách: lõi trắng, hai lớp vàng nhạt dần, chân toả rộng
function pane(g, x, w, top, a) {
  for (const [k, c, al] of [[1, GOLD, 0.2], [0.55, GOLD, 0.34], [0.2, PALE, 0.9]]) {
    g.fillStyle(c, Math.min(1, al * a));
    g.fillRect(x - (w * k) / 2, top, w * k, FLOOR + 8 - top);
  }
  g.fillStyle(PALE, Math.min(1, 0.5 * a));
  g.fillEllipse(x, FLOOR + 6, w * 1.7, 12);
}

// Vách nhỏ sau chân ngựa, theo manga màu (File:Valentine_love_train.png, ValentineUnhorsesJohnny.png): nhiều tia vàng cam và trắng
// đứng sát nhau, tia to tia nhỏ, chụm ở chân và xoè lên trên, sau lưng là một lớp sáng mờ liền mạch, có đốm lấp lánh bay lên.
const hash = (n) => { const v = Math.sin(n * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); }; // số ngẫu nhiên cố định theo ô
const RAYS = 5; // số tia mỗi ô
function trail(g, s, now) {
  const y = FLOOR + 5;
  for (const m of s.marks) {
    const x = m.c * CELL;
    const up = ease(clamp(m.t / SMALL_UP, 0, 1));
    const a = clamp((LOVE.small - m.t) / SMALL_OUT, 0, 1);
    const fresh = clamp(1 - m.t / 500, 0, 1); // vừa mọc thì loé trắng
    const wave = 0.5 + 0.5 * Math.sin(now / 170 - m.c * 0.55); // đợt sáng chạy dọc cả dải
    // Lớp sáng mờ liền mạch
    g.fillGradientStyle(YELLOW, YELLOW, YELLOW, YELLOW, 0, 0, (0.62 + 0.2 * wave) * a, (0.62 + 0.2 * wave) * a);
    g.fillRect(x, y - 104 * up, CELL, 104 * up);
    // Các tia
    for (let i = 0; i < RAYS; i++) {
      const n = m.c * RAYS + i;
      const p = hash(n);
      const q = hash(n + 0.37);
      const h = (66 + 70 * p + 34 * fresh) * up * (0.86 + 0.14 * Math.sin(now / (150 + 130 * q) + n * 1.9));
      const w = 2.5 + 5.5 * q; // nửa bề rộng ở đầu trên, ở chân còn một nửa
      const bx = x + ((i + 0.5) * CELL) / RAYS;
      const tx = bx + h * (0.22 * (q - 0.5) + 0.05 * Math.sin(now / 420 + m.c * 0.3));
      const col = fresh > 0.5 || p > 0.66 ? PALE : p > 0.33 ? YELLOW : AMBER;
      const al = a * (0.7 + 0.3 * Math.sin(now / (110 + 90 * p) + n * 2.3) ** 2);
      // Tô chuyển màu theo thứ tự đỉnh 1, 2, 3 của tam giác: đầu trên mờ, chân đậm
      g.fillGradientStyle(col, col, col, col, 0.3 * al, 0.3 * al, al, al);
      g.fillTriangle(tx - w, y - h, tx + w, y - h, bx - w / 2, y);
      g.fillGradientStyle(col, col, col, col, al, al, 0.3 * al, al);
      g.fillTriangle(bx - w / 2, y, bx + w / 2, y, tx + w, y - h);
    }
    // Đốm lấp lánh bay lên
    const f = (now / (900 + 500 * hash(m.c)) + hash(m.c + 0.5)) % 1;
    const r = 6 * Math.sin(Math.PI * f) * up;
    const sx = x + CELL * hash(m.c + 0.8);
    const sy = y - 20 - 120 * f;
    g.fillStyle(0xffffff, 0.95 * a);
    g.fillTriangle(sx - r * 0.45, sy, sx + r * 0.45, sy, sx, sy - r * 1.6);
    g.fillTriangle(sx - r * 0.45, sy, sx + r * 0.45, sy, sx, sy + r * 1.6);
    // Vạch sáng trên đất
    g.fillStyle(PALE, (0.45 + 0.4 * wave) * a);
    g.fillRect(x, y - 2, CELL, 4);
  }
}

// Johnny vẽ ở lớp sau cảnh gần (r.under): chạy trên mép xa của dải đất, sóng và cây che phía trước
function drawFar(g, s, now) {
  const j = s.johnny;
  drawJohnny(g, j.x, JOHNNY.y, { dir: j.dir, scale: JOHNNY.scale, gait: j.gait, run: j.run, rear: j.rear, now, haze: true });
}

function drawBack(g, r, s, now) {
  drawFar(r.under, s, now);
  trail(g, s, now);
  if (s.wall) {
    // Các vách phía sau khoang
    const a = shine(s, now);
    const top = topOf(s);
    const [x0, x1] = edges(s);
    g.fillStyle(GOLD, 0.13 * a);
    g.fillRect(x0, top, x1 - x0, FLOOR + 6 - top);
    for (let i = 1; i < 6; i++) pane(g, x0 + ((x1 - x0) * i) / 6 + 6 * Math.sin(now / 700 + i * 2), 15 + 7 * Math.sin(i * 2.4), top, a * (0.3 + 0.16 * Math.sin(now / 260 + i * 1.7)));
  }
  const q = s.gyro;
  drawGyro(g, q.x, FLOOR - 4, { dir: q.dir, gait: q.gait, run: q.run, rear: q.rear, now, glow: 1 });
}

function drawFront(g, s, now) {
  if (!s.wall) return;
  const a = shine(s, now);
  const top = topOf(s);
  const [x0, x1] = edges(s);
  g.fillStyle(PALE, 0.07 * a);
  g.fillRect(x0, top, x1 - x0, FLOOR + 8 - top);
  for (const x of [x0, x1]) pane(g, x, 40, top, a);
  // Hạt sáng bay lên dọc hai vách
  for (let i = 0; i < 14; i++) {
    const k = (now / (1500 + (i % 5) * 260) + i * 0.137) % 1;
    const y = FLOOR - k * 720;
    if (y < top) continue;
    g.fillStyle(PALE, a * 0.9 * (1 - k));
    g.fillCircle((i % 2 ? x0 : x1) + 26 * Math.sin(i * 5 + now / 500), y, 1.6 + (i % 3));
  }
}

// ---------- Khai báo ----------
const start = (r) => ({
  gyro: horse(EDGE + 60, 1), johnny: horse(200 + Math.random() * 600, 1), marks: [], cell: null,
  wall: '', t: 0, x: 0, stop: false, wait: LOVE.runMin, late: rand([LOVE.runMin, LOVE.runMax]), side: [0, 0], hot: [0, 0], open: false, glint: 0,
});

// Ai trong khoang đang an toàn, vách có đang nhấp nháy không; rồi bắt đòn tay chạm vách
function guard(r, s, dt) {
  const { scene } = r;
  s.open = false;
  r.fighters.forEach((f, i) => {
    s.hot[i] = striking(f, scene.now) ? LOVE.open : f.halted ? s.hot[i] : Math.max(0, s.hot[i] - dt);
    if (inside(s, i) && s.hot[i] > 0) s.open = true;
  });
  r.fighters.forEach((f, i) => {
    f.mods.shield = inside(s, i) && !s.open;
    if (f.gripTarget && inside(s, i) !== inside(s, r.fighters.indexOf(f.gripTarget))) f.releaseGrip();
  });
  const [x0, x1] = edges(s);
  for (const x of [x0, x1]) showReach(scene, { box: [x - 4, 0, x + 4, FLOOR], k: 'trap' });
  catchBlows(r, s);
}

export const lovetrain = {
  tunes: { lovetrain: TUNE },
  init(r) {
    r.scene.matter.world.on('afterupdate', () => hold(r.scene));
    return start(r);
  },

  update(r, s, dt) {
    s.glint = Math.max(0, s.glint - dt);
    phases(r, s, dt);
    ride(r, s, dt);
    rumble(r, s);
    if (up(s)) guard(r, s, dt);
    catchShots(r, s);
  },

  // Thời gian đang dừng: Gyro và vách đứng yên, nhưng vách vẫn chuyển đòn của người còn cử động
  still(r, s, dt) {
    if (up(s)) guard(r, s, dt);
    catchShots(r, s);
  },

  // GameScene.applyHit hỏi trước khi trừ máu: đòn nhắm vào người đang an toàn trong khoang (kể cả Donut lúc dừng thời gian) thì chuyển đi. Trả về true nếu đã chuyển
  ward(r, s, by, o, atk, now) {
    const i = r.fighters.indexOf(o);
    const k = r.fighters.indexOf(by === o ? o.foe : by); // người đánh đứng ở đâu
    if (atk.fated || !up(s) || s.open || !inside(s, i) || inside(s, k)) return false;
    shift(r.scene, s, by, { ...atk, onHit: undefined, dir: atk.dir ?? by.face }, { x: edges(s)[s.side[k] < 0 ? 0 : 1], y: o.torso.position.y - 20 }, now);
    return true;
  },

  back: (g, r, s, now) => drawBack(g, r, s, now),
  front: (g, r, s, now) => drawFront(g, s, now),

  // Máy: đối thủ ở bên kia vách thì đừng đánh vào vách, lùi ra chờ; vách nhấp nháy là lúc đánh được
  advise(r, s, f) {
    const i = r.fighters.indexOf(f);
    if (!up(s) || s.open || inside(s, i) || s.side[i] === s.side[r.fighters.indexOf(f.opponent)]) return null;
    const gap = Math.abs(f.x - s.x) - LOVE.half;
    if (gap > 260) return null;
    const room = s.side[i] < 0 ? f.x : r.w - f.x;
    return { hold: true, must: true, move: gap < 150 && room > 80 ? s.side[i] : 0 };
  },
};

// Tắt GIMMICKS: Gyro và Johnny vẫn chạy, không dừng, không dựng vách
export const justRiding = {
  init: start,
  update: (r, s, dt) => ride(r, s, dt),
  back: (g, r, s, now) => drawBack(g, r, s, now),
};
