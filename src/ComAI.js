// Máy đánh (COM) cho chế độ Player vs COM.
// Trả về đúng dạng điều khiển như Controls.read(): { move, jump, drop, basic, special, cycle, aim, dragging }
// nên Fighter không cần biết người hay máy đang điều khiển.
//
// Lối đánh đơn giản, có độ trễ phản ứng để không quá khó:
// - Xa thì đi tới, vào tầm thì dùng chiêu thường; chiêu thường đang hồi thì lượn lờ giữ khoảng cách.
// - Địa hình: gặp vách thì nhảy lên, gặp vực thì nhảy qua, đối thủ ở trên thì leo bục, ở dưới thì tụt xuống.
// - Cơ chế của màn: nghe lời khuyên của màn (stage.advise), nhưng có lúc lơ đễnh không tránh.
// - Thấy đối thủ ra đòn ở gần thì có lúc lùi ra hay nhảy né (không có đỡ đòn).
// - Thấy chiêu nguy hiểm thì lùi khỏi tầm, nhảy qua hay thôi đánh; thấy đối thủ đang hở thì vào đánh ngay (aisense.js).
// - Giữ khoảng cách (spacing): đứng ngoài tầm nhử đối thủ đánh hụt, thấy họ vừa đánh xong thì lao vào phạt. Mặc định chỉ HARD biết.
// - Mức khó (EASY, NORMAL, HARD): chỉ khác độ nhanh, độ tinh và độ ngắm chuẩn, số ở rules.js (comEasy, comNormal, comHard).
// - Chiêu đang chọn còn hồi mà chiêu khác đã xong thì bấm đổi chiêu; chọn xong thì ngắm một nhịp rồi tung.
//
// KHÔNG nhắc tên nhân vật hay chiêu riêng ở đây: cái gì riêng thì nằm trong khối `ai` của nhân vật (src/moves/<tên>.js, giải nghĩa từng mục ở đầu aisense.js).

import { holdReady } from './holdkey.js';
import { inFlurry } from './flurry.js';

import { aiOf, askBoth, atDecoy, dangerOf, kindOf, openFor, shotsBlocked } from './aisense.js';

import { holdFire, matesOf, teamwork } from './aimate.js';

import { slip, sureHit } from './comsharp.js';
import { parry } from './comparry.js';

import { chance, setFrames } from './chance.js';

import { TUNE as RULES } from './rules.js';

// Mức khó -> khối số trong TUNE của rules.js (đọc lúc chạy, trang chỉnh số đổi là có ngay)
const LEVEL_TUNE = { easy: 'comEasy', normal: 'comNormal', hard: 'comHard', expert: 'comExpert' };
// Máy chỉ để test: tên -> lớp, do design/may-thu.js thêm vào; game thật để trống
export const TEST_AIS = {};
const AIM_MS = 450; // bao lâu đổi độ ngắm lệch một lần

export default class ComAI {
  constructor(level = 'normal') {
    this.level = level;
    this.lastRead = 0;
    this.onDecoy = false; // đang nhắm thân đối thủ thả ra (Stand lái từ xa), không phải chính họ
    this.swapAt = 0; // muốn đổi mục tiêu thì lúc nào mới kịp đổi
    this.aimOff = 0; // đang ngắm lệch bao nhiêu: -1 tới 1
    this.aimOffAt = 0;
    this.seenSwing = 0; // đòn thường gần nhất của đối thủ (mốc hồi của nó), từ lúc nào thì vào phạt
    this.punishAt = Infinity;
    this.baitFrom = 0; // đang nhử từ lúc nào, lần này có nhử không
    this.baiting = false;
    this.nextThink = 0;
    this.move = 0;
    this.dodgeFrom = 0;
    this.nextAttack = 0;
    this.chargeStart = -1;
    this.retreatUntil = 0;
    this.seenAttack = null;
    this.adviceAt = 0;
    this.alert = true;
    this.nextJump = 0;
    this.nextCycle = 0;
    this.duckUntil = 0; // đang cúi né đạn
    this.seenMirror = ''; // vật dội đòn đang thấy trên đường đánh, có để ý không
    this.mindMirror = false;
    this.seenDanger = ''; // chiêu nguy hiểm đang thấy, có để ý không, từ lúc nào thì phản ứng
    this.heed = false;
    this.heedAt = 0;
    this.rewinds = 0; // chiêu tua thời gian: đã tua liền mấy lần, lần cuối lúc nào
    this.rewoundAt = -1e9;
    this.rewindSum = 0; // cả trận đã tua mấy lần
    this.job = null; // TEAM BATTLE: đang đi chữa đồng đội nào (src/aimate.js), nghỉ tới lúc nào, đang đánh vào ai để chữa
    this.jobOff = 0;
    this.nursed = null;
    this.shots = new Map(); // vật bay đã thấy: có đỡ không, thấy từ lúc nào (src/comparry.js)
    this.shotAt = -1e9;
    this.shotFrom = 0;
    this.shotYes = false;
    this.guard = null; // khung này phải đấm về hướng nào để đỡ
    this.knowUntil = 0; // vừa tua xong: đã biết trước chuyện sắp xảy ra
  }

  get skill() {
    const t = RULES[LEVEL_TUNE[this.level] || 'comNormal'];
    if (t.sharp) return this.habits ? { ...t, ...this.habits } : t; // máy base: mỗi nhân vật một nết (char.habits trong src/moves/<tên>.js)
    if (!this.temper) return t;
    const own = { ...t }; // các mức dưới: tính cách nhân lên số của mức khó (ai.temper)
    for (const k in this.temper) own[k] *= this.temper[k];
    return own;
  }

  // Tay không chuẩn tuyệt đối: hướng ngắm lệch vài độ tuỳ mức khó, đối thủ chạy hay nhảy nhanh thì lệch thêm
  blur(aim, foe, now) {
    if (now >= this.aimOffAt) {
      this.aimOffAt = now + AIM_MS;
      this.aimOff = Math.random() * 2 - 1;
    }
    const v = foe.torso.velocity;
    const fast = foe.halted ? 0 : Math.min(1, Math.hypot(v.x, v.y) / RULES.move.sprint);
    const a = (this.aimOff * (this.skill.aim + this.skill.aimMove * fast) * Math.PI) / 180;
    return { x: aim.x * Math.cos(a) - aim.y * Math.sin(a), y: aim.x * Math.sin(a) + aim.y * Math.cos(a) };
  }

  // Đánh ai: chính đối thủ, hay cái thân họ thả ra đánh từ xa (ai.decoy). Đối thủ ở gần thì đánh đối thủ (đang đứng yên mà lái),
  // không thì đánh cái nào gần hơn hẳn. Đổi mục tiêu chậm một nhịp phản ứng của mức khó
  target(me, foe, now) {
    const d = me && foe && aiOf(foe).decoy?.(foe);
    if (!d) {
      this.onDecoy = false;
      this.swapAt = 0;
      return foe;
    }
    const P = me.torso.position;
    const F = foe.torso.position;
    const body = Math.hypot(F.x - P.x, F.y - P.y);
    const it = Math.hypot(d.x - P.x, d.y - P.y);
    const want = this.onDecoy ? body > 240 && it < body + 40 && it < 620 : body > 280 && it < body - 60 && it < 480;
    if (want === this.onDecoy) this.swapAt = 0;
    else if (!this.swapAt) this.swapAt = now + this.skill.react;
    else if (now >= this.swapAt) {
      this.onDecoy = want;
      this.swapAt = 0;
    }
    return this.onDecoy ? atDecoy(foe, d) : foe;
  }

  // Game không tự nhắm hộ, nên máy ra đòn thì tự đưa hướng joystick về phía đối thủ như người chơi
  read(me, foe, now, scene) {
    setFrames(now - this.lastRead);
    this.lastRead = now;
    this.habits = me?.char.habits;
    this.temper = me && foe ? aiOf(me).temper?.(me, foe) : null;
    foe = this.target(me, foe, now);
    if (me) me.sharp = !!this.skill.sharp; // hàm chọn chiêu trong moves/*.js đọc: máy base dùng chiêu khôn hơn
    const next = this.nextAttack;
    const mates = me && foe && me.hp > 0 ? matesOf(me) : [];
    const help = mates.length ? teamwork(this, me, foe, mates, now, scene) : null;
    if (help) return help;
    this.guard = null;
    const out = this.think(me, foe, now, scene);
    if (mates.length) holdFire(this, out, me, foe, mates, now, next);
    if (this.nursed && !(me?.attack && now < (me.attack.end || me.attack.until))) this.nursed = null;
    if (this.nursed && inFlurry(me, now)) {
      foe = this.nursed; // loạt đấm chữa đồng đội: đấm trọn vào họ
      out.aim = me.aimAt(foe);
    }
    if (me && foe && inFlurry(me, now) && (me.attack.caught || me.attack.versus)) this.stick(out, me, foe, scene);
    if (me && now < me.hushUntil && !me.gunMode) {
      // Đang bị Inhale hút: bấm cũng không ra đòn, đợi hút xong
      out.basic = out.special = false;
      this.nextAttack = next;
      this.chargeStart = -1;
    }
    const care = me && foe && me.hp > 0 && !scene.stop ? this.wary(foe, now, me) : null;
    // Tua liền hai lần thì phải để trận trôi thêm vài giây, không thì cứ quay về đúng một chỗ mãi
    if (out.special && me.special?.rewindsTime && me.specialReady(now) >= 1 && now - this.rewoundAt > 1000) {
      this.rewinds = now - this.rewoundAt < 10000 ? this.rewinds + 1 : 1;
      this.rewoundAt = now;
      this.rewindSum += 1;
    }
    if (care?.still && !me.callAt && (me.char.basic.damage || 0) < foe.hp) {
      out.basic = out.special = false; // đánh vào là bị phản, đợi hết giờ chờ rồi mới vào
      this.chargeStart = -1;
    }
    if (care?.far && !me.gunMode && !me.callAt) {
      // Đừng tự bước vào tầm chiêu nguy hiểm
      const side = Math.sign(foe.x - me.x) || 1;
      if (out.move === side && Math.abs(foe.x - me.x) < care.far + 40) out.move = 0;
    }
    if (me?.sharp && foe && !me.halted) out.aim = aiOf(me).aim?.(me, foe, now, out) || out.aim;
    if (!out.aim && me && foe && (out.special || out.basic || inFlurry(me, now) || aiOf(me).channeling?.(me, now))) out.aim = this.blur(me.aimAt(foe), foe, now); // đang đấm liên hoàn hay giữ chiêu kéo dài thì xoay theo đối thủ
    else if (out.aim && aiOf(me).shaky?.(me)) out.aim = this.blur(out.aim, foe, now); // đang ngắm súng
    if (this.guard) out.aim = this.blur(this.guard, foe, now); // đang đỡ vật bay
    else if ((out.basic || out.special) && out.aim && foe) this.around(out, me, foe, now, scene);
    return out;
  }

  // Đường đòn sắp ra có vật dội đòn (ai.mirror): khoan đánh, bước hay nhảy qua phía bên kia nó rồi mới đánh
  around(out, me, foe, now, scene) {
    if (aiOf(me).waits || inFlurry(me, now) || me.gripTarget || aiOf(me).rescue?.(me, now, scene)) return;
    const gap = Math.abs(foe.x - me.x);
    if (me.gunMode) {
      if (out.dragging && this.skill.heed > Math.random() && askBoth(scene, 'mirror', me, out.aim, gap, gap)) out.basic = false; // đang ngắm: giữ súng, chờ đường bắn trống
      return;
    }
    const { kind } = me.char.basic;
    const sp = me.special;
    const range = out.basic ? (kind === 'toss' ? 0 : kind === 'shot' ? gap : me.char.basicSpan || 150) : sp && !sp.aimless && !sp.noBounce ? sp.range || 0 : 0;
    if (!range || (out.special && range > 1500)) return; // túm thì không dội; chiêu cho bản thân, chiêu cả sân không có đường đánh
    const m = askBoth(scene, 'mirror', me, out.aim, range > 200 ? gap : Math.max(range, 176), gap);
    if (!m) return;
    if (!m.stops && range <= 230 && gap < range && me.hp >= foe.hp) return; // đòn tay quét qua nó mà vẫn tới đối thủ: hai bên cùng mất máu, đang hơn máu thì cứ đánh
    if (m.key !== this.seenMirror) {
      this.seenMirror = m.key;
      this.mindMirror = now < this.knowUntil || Math.random() < this.skill.heed; // mức thấp có lúc không để ý
    }
    if (!this.mindMirror) return;
    out.basic = out.special = false;
    this.chargeStart = -1;
    if (range > 200 && gap > 230) return; // đòn tầm xa: thôi bắn, cứ đi lại như thường chờ đường trống, đừng lao vào
    out.move = Math.sign(foe.x - me.x) || 1;
    if (m.jump && gap < 230) this.tryJump(out, me, now);
    this.travel(out, me, now, scene);
  }

  // Đấm liên hoàn đang trúng (hay đang đấm chạm nhau): đứng lại, đối thủ sắp tuột khỏi tầm thì bước theo. Không bao giờ lùi
  stick(out, me, foe, scene) {
    const gap = Math.abs(foe.x - me.x);
    const side = Math.sign(foe.x - me.x) || 1;
    const trap = aiOf(me).pushing?.(me) && out.move === side; // đang ép đối thủ vào tường
    if (!trap) out.move = gap > me.attack.B.reach - 45 && !this.gapAhead(scene, me, side, 45) ? side : 0;
    out.jump = out.drop = out.duck = false;
  }

  // Đối thủ đang ra chiêu phải dè chừng và máy đã kịp nhận ra (mỗi chiêu chỉ nghĩ một lần)
  wary(foe, now, me) {
    const d = dangerOf(foe, now, me);
    if (!d) return null;
    if (d.key !== this.seenDanger) {
      this.seenDanger = d.key;
      const knows = now < this.knowUntil;
      this.heed = knows || Math.random() < this.skill.heed;
      this.heedAt = now + (knows ? 60 : this.skill.react);
    }
    return this.heed && now >= this.heedAt ? d : null;
  }

  // Giữ khoảng cách khi hai bên đều đánh gần. Trả về { move, strike: đánh thường ngay, rush: đang vào phạt }, null: đi đứng như thường
  spacing(me, foe, dist, toward, now, scene) {
    const mine = me.char.basicSpan;
    const theirs = foe.char.basicSpan;
    if (!mine || !theirs) return null;
    const { space, bait, punish, react } = this.skill;
    const left = foe.basicReadyAt - now; // đòn thường của đối thủ còn hồi bấy lâu
    if (left > 500 && foe.basicReadyAt !== this.seenSwing) {
      this.seenSwing = foe.basicReadyAt;
      this.punishAt = Math.random() < punish ? now + Math.max(react, 250) : Infinity; // đợi nắm đấm vung hết đà đã
    }
    const ready = me.basicReady(now) >= 1;
    if (ready && left > 300 && now >= this.punishAt) return { move: dist > mine * 0.6 ? toward : 0, strike: dist < mine * 0.95, rush: true };

    const threat = left < 250 && !foe.isStunned(now) && now >= foe.staggerUntil && now >= foe.busyUntil;
    if (!threat || dist > theirs + 220) {
      this.baitFrom = 0;
      return null;
    }
    if (!this.baitFrom) {
      this.baitFrom = now;
      this.baiting = !me.char.neverBaits && Math.random() < space;
    }
    if (!this.baiting || (ready && now - this.baitFrom > bait)) return null; // nhử mãi không mắc: vào đánh
    if (toward > 0 ? me.x < 170 : me.x > scene.worldW - 170) return null; // lưng sát mép sân, hết chỗ lùi
    if (ready && mine > theirs + 20 && dist < mine * 0.95) return { move: 0, strike: true }; // tay mình dài hơn: đánh từ ngoài tầm họ
    const keep = theirs + 45;
    if (dist < keep) return { move: -toward };
    if (dist > keep + 60) return { move: toward };
    return { move: Math.floor(now / 350) % 2 ? toward : -toward }; // nhấp nhử ra vào
  }

  // Chạy ra xa đối thủ; lưng sát mép sân thì nhảy qua đầu họ sang bên kia
  flee(out, me, foe, now, scene) {
    const side = Math.sign(foe.x - me.x) || 1;
    const wall = side > 0 ? me.x < 130 : me.x > scene.worldW - 130;
    out.move = wall ? side : -side;
    if (wall) this.tryJump(out, me, now);
    this.travel(out, me, now, scene);
  }

  think(me, foe, now, scene) {
    const out = { move: 0, jump: false, drop: false, basic: false, special: false, cycle: false, aim: null, dragging: false };
    if (!me || !foe || me.hp <= 0) return out;
    if (scene.stop && (me.halted || foe.halted)) return this.inStop(me, foe, now, out, scene);
    this.stopSeen = null;

    // Vừa tua thời gian xong: nhớ đòn vừa ăn nên lùi ra ngay, mấy giây đầu né gần như chắc chắn
    if (scene.history.length === 1 && now - this.rewoundAt < 4000) {
      this.knowUntil = now + 3500;
      this.retreatUntil = now + 600;
      this.seenAttack = this.seenDanger = null;
      this.chargeStart = -1;
      this.nextThink = 0;
    }
    const knows = now < this.knowUntil;
    const ai = aiOf(me); // lối đánh riêng của nhân vật mình cầm
    const his = aiOf(foe); // phải dè chừng đối thủ này ra sao
    const gun = !!me.char.gun; // tay súng: giữ khoảng cách mà bắn
    if (ai.steer?.(me, foe, now, out, scene) || this.shakeFree(me, now, out)) return out; // đang tự lái (súng, xe, chọn hướng); bị khoá thì lắc
    const save = ai.rescue?.(me, now, scene); // đang rơi vực: tự cứu
    if (save) {
      if (me.slot === save.slot) Object.assign(out, { special: true, aim: save.aim });
      else if (now >= this.nextCycle) {
        out.cycle = true;
        this.nextCycle = now + 90;
      }
      this.travel(out, me, now, scene);
      return out;
    }
    if (parry(this, me, now, scene, out)) return out; // vật bay sắp trúng mình: đấm nó ra
    const planned = !!ai.plan; // nhân vật có hàm tự chọn chiêu
    const gap = Math.abs(foe.x - me.x);
    const open = openFor(foe, now); // đối thủ còn hở bao lâu
    let plan = ai.plan?.(me, foe, gap, now, scene, this) || null;
    const trap = ai.trap?.(me, foe, now); // đang có tường, bẫy, hay đang nhốt được đối thủ
    if (trap) plan = null;
    if (plan?.slow && scene.stage.unsteady()) plan = null; // map sắp xoay, sắp ngủ gục: đừng bắt đầu chiêu phải đứng yên lâu
    if (plan && plan.slot !== me.slot && now >= this.nextCycle) {
      out.cycle = true;
      this.chargeStart = -1;
      this.nextCycle = now + (me.sharp ? 120 : 130 + Math.random() * 120);
    }
    // Chiêu đang chọn còn hồi mà có chiêu khác đã xong: bấm đổi chiêu (mỗi lần bấm sang một ô, như người chơi)
    const n = me.char.specials.length;
    if (!planned && n > 1 && this.chargeStart < 0 && now >= this.nextCycle && me.specialReady(now) < 1) {
      for (let k = 0; k < n; k++) {
        if (k !== me.slot && me.specialReady(now, k) >= 1) {
          out.cycle = true;
          this.nextCycle = now + 250 + Math.random() * 400;
          break;
        }
      }
    }

    const dx = foe.x - me.x;
    const dist = Math.abs(dx);
    const dy = foe.torso.position.y - me.torso.position.y; // âm: đối thủ ở trên
    const toward = Math.sign(dx) || 1;
    const kind = me.char.basic.kind;
    const reach = ai.basicAt ? ai.basicAt(me) : kind === 'shot' ? 460 : kind === 'toss' ? 95 : me.char.standMelee ? 190 : 125; // tay súng đứng xa mà bắn
    const ready1 = me.basicReady(now) >= 1;

    // Cơ chế của màn đang đe dọa: tránh trước đã
    const tip = scene.stage.advise(me);
    if (tip) {
      if (now - this.adviceAt > 1500) this.alert = Math.random() < this.skill.alert;
      this.adviceAt = now;
    }
    if (tip && (this.alert || tip.must)) {
      this.chargeStart = -1;
      out.move = tip.hop ?? tip.move ?? 0;
      if (tip.hop || tip.jump) this.tryJump(out, me, now);
      this.travel(out, me, now, scene);
      if (tip.hit) {
        // Nhân vật của map ở trong tầm: đánh nó (đang là sói thì cắn)
        out.aim = tip.hit;
        out.basic = (ready1 && now >= this.nextAttack) || !!tip.must;
        if (out.basic) this.nextAttack = now + 300;
        return out;
      }
      if (!tip.hold && dist < reach && now >= this.nextAttack && Math.abs(dy) < 90) this.attack(out, me, foe, now, dy, true);
      return out;
    }

    // Vật lớn đang vụt qua chỗ mình: chạy khỏi đường bay (thường không kịp thấy)
    const rock = askBoth(scene, 'incoming', me);
    if (rock && rock.id !== this.seenRock) {
      this.seenRock = rock.id;
      this.sawRock = Math.random() < this.skill.meteor;
    }
    if (rock && this.sawRock) {
      this.chargeStart = -1;
      out.move = rock.dir;
      this.travel(out, me, now, scene);
      return out;
    }
    if (trap) return this.playTrap(out, trap, me, now, scene);
    // Đạn bay ngang tầm đầu, ngực: có lúc kịp cúi (mỗi viên chỉ nghĩ một lần)
    const T = me.torso.position;
    const shot = !ai.noDuck && scene.projectiles.find((p) => p.owner !== me && !p.pinned && !p.falling && !p.harmless && p.kind !== 'meteor' && Math.sign(p.vx) === Math.sign(me.x - p.x) && Math.abs(p.vx) > 3 && Math.abs(me.x - p.x) < 420 && Math.abs(p.vy) < Math.abs(p.vx) * 0.3 && p.y < T.y - 5 && p.y > T.y - 80);
    if (shot && shot.id !== this.seenShot) {
      this.seenShot = shot.id;
      if (Math.random() < this.skill.duck) this.duckUntil = now + 380;
    }
    if (now < this.duckUntil) {
      out.duck = true;
      return out;
    }
    // Đang bị đánh mà có chiêu bấm được cả lúc đó: tung luôn
    if (me.special?.anytime && plan?.now && plan.slot === me.slot && (me.isStunned(now) || now < me.staggerUntil) && chance(0.05)) {
      out.special = true;
      return out;
    }
    // Chiêu nguy hiểm của đối thủ: chạy khỏi tầm, hay nhảy qua
    const care = this.wary(foe, now, me);
    if (care && !me.isStunned(now) && !me.gripTarget && !me.gunMode && !inFlurry(me, now) && !ai.channeling?.(me, now)) {
      if (care.leap && (dist < 480 || care.wide) && now >= care.leap) this.tryJump(out, me, now);
      if (care.far && dist < care.far) {
        this.chargeStart = -1;
        this.flee(out, me, foe, now, scene);
        if (care.far > 400) this.tryJump(out, me, now); // chạy khỏi luồng hút, khỏi người sắp dừng thời gian: nhảy cho xa
        return out;
      }
    }

    // Lời khuyên riêng của nhân vật: đấm đón vật bay, đặt bẫy, đứng lại chỗ nào
    const tip2 = ai.advice?.(me, foe, now, scene);
    if (tip2?.basic && this.chargeStart < 0) {
      out.basic = true;
      out.aim = tip2.aim || null;
      this.nextAttack = now + 300;
      return out;
    }

    // Máy base: thấy đối thủ lấy đà là nhảy ra khỏi tầm tay
    const stand = plan?.duel && plan.slot === me.slot; // sắp nhận đòn để phản: đứng lại
    const away = me.sharp && !stand && slip(this, me, foe, now, scene);
    if (away) {
      this.chargeStart = -1;
      out.move = away.move;
      out.jump = away.jump;
      return out;
    }

    // Thấy đối thủ vừa ra đòn ở gần (hay sắp ăn phát bắn mạnh): sau một nhịp phản ứng, có lúc lùi ra né
    const atk = foe.attack;
    if (atk && now < atk.until && atk.no !== this.seenAttack) {
      this.seenAttack = atk.no;
      const near = dist < (atk.special ? 420 : 230);
      const kind = kindOf(foe);
      const odds = kind.dodge ?? (atk.flurry ? 0 : atk.special ? 0.6 : ai.dodge ?? 0.42);
      if (near && Math.random() < (knows ? kind.known ?? 0.95 : odds * this.skill.dodge)) this.dodgeFrom = now + (knows ? 60 : this.skill.react);
    }
    const boom = his.shotSoon?.(foe, now);
    if (boom && boom !== this.seenDraw) {
      this.seenDraw = boom;
      if (Math.random() < 0.55 * this.skill.dodge) this.dodgeFrom = now + this.skill.react;
    }
    if (this.dodgeFrom && now >= this.dodgeFrom) {
      this.dodgeFrom = 0;
      this.retreatUntil = now + 450;
      if (Math.random() < 0.3) this.tryJump(out, me, now);
    }

    // Đã quyết dùng chiêu đặc biệt: áp sát cho vừa tầm rồi bấm
    if (this.chargeStart >= 0) {
      const t = (now - this.chargeStart) / 1000;
      const range = plan?.range || (me.special && me.special.range) || 520;
      if (planned && (!plan || plan.slot !== me.slot)) {
        this.chargeStart = -1;
        return out;
      }
      out.move = dist > range * 0.85 ? toward : 0;
      this.travel(out, me, now, scene);
      // Chiêu tầm gần thì áp sát rồi mới tung (chờ lâu quá thì tung luôn)
      if (t >= (planned ? 0.05 : 0.3) && (plan?.now || (dist < range && Math.abs(dy) < 110) || (t > 2.1 && !plan?.close))) {
        out.special = true;
        this.chargeStart = -1;
        this.nextAttack = now + 500;
      }
      return out;
    }

    if (now >= this.nextThink) {
      this.nextThink = now + this.skill.think + Math.random() * 120;
      const hot = his.loaded?.(foe, scene); // đối thủ có vật treo sẵn, sắp thả tới: áp sát, đứng xa chỉ tổ ăn đạn
      const shove = foe.isStunned(now) && dist > reach * 0.85; // vừa đánh văng được: đuổi theo
      if (now < this.retreatUntil) this.move = -toward;
      else if (ai.move) this.move = ai.move(dist, toward, me, scene);
      else if ((open > this.skill.open && ready1) || shove) this.move = dist > reach * 0.7 ? toward : 0;
      else if ((gun || !ready1) && askBoth(scene, 'overhead', me)) this.move = -toward; // đồ của đối thủ treo trên đầu: ra chỗ khác mà chờ
      else if (hot && !gun && dist > reach * 0.7) this.move = toward;
      else if (!ready1 && kind !== 'shot' && me.basicReadyAt - now > 500 && dist < 260) this.move = Math.random() < 0.6 ? -toward : 0;
      else if (dist > reach * 0.85) this.move = toward;
      else if (dist < 60) this.move = -toward;
      else this.move = Math.random() < 0.25 ? toward : 0;
      // Thỉnh thoảng lùi lại một chút cho đỡ dí liên tục
      if (dist < reach && Math.random() < 0.06) this.retreatUntil = now + 450;
      // Đối thủ ở trên cao: leo lên; ở dưới: tụt xuống
      this.wantJump = (dy < -95 && dist < 330) || Math.random() < (dist > 400 ? 0.05 : 0.04);
      if (gun && this.move === toward && dist < 220) this.wantJump = true; // bị dồn sát mép: nhảy qua đầu đối thủ
      // Vật ghim bay theo hướng đã chốt ở cú gõ cuối: đừng đứng yên một chỗ mà ăn
      if (hot && !this.move) this.move = Math.floor(now / 650) % 2 ? 1 : -1;
      if (hot && dist > 150 && Math.random() < 0.15) this.wantJump = true;
      this.wantDrop = dy > 95 && dist < 300;
    }
    const spot = ai.stand?.(me, foe, now); // chỗ nên đứng
    out.move = tip2?.stay ? tip2.move : spot ? spot.move : this.move;
    const seen = gun || tip2?.stay || spot ? null : this.spacing(me, foe, dist, toward, now, scene);
    const lane = seen && !seen.rush && !seen.strike && his.loaded?.(foe, scene) ? null : seen; // đối thủ có vật treo sẵn: đừng đứng ngoài mà nhử
    if (lane && (lane.rush || now >= this.retreatUntil)) out.move = lane.move;
    if (spot?.jump) this.tryJump(out, me, now);
    if (tip2?.stay) this.wantJump = this.wantDrop = false;
    if (this.wantDrop) out.drop = true;
    if (this.wantJump) {
      this.tryJump(out, me, now);
      this.wantJump = false;
    }
    this.travel(out, me, now, scene);

    // Đối thủ đang được ánh sáng Love Train che: đừng đánh
    if (foe.mods.shield) return out;
    if (lane?.strike && Math.abs(dy) < 110) {
      this.attack(out, me, foe, now, dy, false);
      if (out.basic) return out;
    }

    const ready = me.special && (me.specialReady(now) >= 1 || holdReady(me, foe, now));
    const odds = planned ? (plan && plan.slot === me.slot ? plan.odds * (open > this.skill.open ? 3 : 1) : 0) : 0.02; // đang hở thì tung ngay
    if (ready && (now >= this.nextAttack || me.gripTarget) && chance(odds * this.skill.cast)) {
      this.chargeStart = now;
      return out;
    }
    if (gun && shotsBlocked(foe, me, now)) return out; // đối thủ đang chặn hết đạn: đừng cho không
    if ((dist < reach || (me.sharp && dist < 260)) && (now >= this.nextAttack || (open > this.skill.open && now >= this.nextAttack - 250)) && (!plan?.close || chance(0.02))) this.attack(out, me, foe, now, dy, false);
    return out;
  }

  // Đang bị khoá thì lắc joystick, không đều tay bằng người lắc giỏi
  shakeFree(me, now, out) {
    if (!me.heldBy) return false;
    out.aim = { x: Math.floor(now / 190) % 2 ? 1 : -1, y: 0 };
    out.dragging = Math.floor(now / 700) % 7 !== 0;
    return true;
  }

  // Còn nên tua thời gian không: tua liền hai lần thì để trận trôi thêm đã (plan của nhân vật hỏi)
  // most: cả trận tua tối đa bấy nhiêu lần
  mayRewind(now, most = Infinity) {
    return this.rewindSum < most && !(this.rewinds >= 2 && now - this.rewoundAt < 10000);
  }

  // Làm theo ai.trap; đổi việc thì phải qua một nhịp phản ứng, mức khó thấp thì bấm chậm hơn
  playTrap(out, trap, me, now, scene) {
    this.chargeStart = -1;
    const key = `${trap.slot ?? '-'}${!!trap.basic}`;
    if (key !== this.trapKey) {
      this.trapKey = key;
      this.trapAt = now + this.skill.react;
    }
    out.move = trap.move;
    if (!trap.stay) this.travel(out, me, now, scene); // stay: đứng nấp sau tường, đừng nhảy qua
    const want = trap.slot ?? trap.prep;
    if (want !== undefined && want !== me.slot && now >= this.nextCycle) {
      out.cycle = true;
      this.nextCycle = now + (me.sharp ? 120 : 130 + Math.random() * 120);
    }
    if (now < this.trapAt) return out;
    if (trap.basic) {
      out.basic = chance(trap.odds ?? 1);
      out.aim = trap.aim || null;
    } else if (trap.slot === me.slot) out.special = chance(0.3 * this.skill.cast);
    return out;
  }

  // Thời gian đang dừng. Mình đứng yên: có chiêu dừng thời gian thì một lúc sau bấm theo. Đối thủ đứng yên: lao vào dồn đòn
  inStop(me, foe, now, out, scene) {
    this.chargeStart = -1;
    const cycleTo = (want) => {
      if (want < 0 || want === me.slot || now < this.nextCycle) return;
      out.cycle = true;
      this.nextCycle = now + 120 + Math.random() * 100;
    };
    if (!me.halted) {
      const run = scene.stage.advise(me); // sắp hết giờ mà đang đứng dưới dao treo
      const flee = run && (run.hop ?? run.move); // lời khuyên không bảo đi đâu (có nhân vật của map ở gần) thì cứ dồn đòn
      if (flee) {
        out.move = flee;
        this.travel(out, me, now, scene);
        return out;
      }
      cycleTo((aiOf(me).stop || this.stopPlain)(me, foe, now, out, scene));
      this.travel(out, me, now, scene);
      return out;
    }
    if (this.stopSeen !== scene.stop) {
      this.stopSeen = scene.stop;
      this.answerAt = now + (scene.stop.map ? 300 + Math.random() * 900 : 500 + Math.random() * 1500); // map dừng ngắn hơn: bấm sớm hơn
    }
    const slot = me.char.specials.findIndex((sp) => sp.stopsTime);
    if (slot < 0 || me.specialReady(now, slot) < 1) return out;
    if (slot !== me.slot) cycleTo(slot);
    else if (now >= this.answerAt) out.special = true;
    return out;
  }

  // Mình đang dừng thời gian mà nhân vật không khai ai.stop: chạy lại sát người, chiêu nào sẵn và vừa tầm thì tung, không thì đánh thường
  stopPlain(me, foe, now, out) {
    const gap = Math.abs(foe.x - me.x);
    const d = Math.hypot(gap, foe.torso.position.y - me.torso.position.y);
    out.move = gap > 96 ? Math.sign(foe.x - me.x) || 1 : 0;
    if (now < me.busyUntil || inFlurry(me, now)) return -1;
    const want = me.char.specials.findIndex((sp, i) => !sp.stopsTime && d < (sp.range || 0) * 0.85 && me.specialReady(now, i) >= 1);
    if (want >= 0 && want === me.slot) out.special = true;
    else if (want < 0 && d < 145 && me.basicReady(now) >= 1) out.basic = true;
    if (out.special || out.basic) out.aim = me.aimAt(foe);
    return want;
  }

  // Dùng chiêu thường (tự nhắm đối thủ), hồi chiêu chưa xong thì thôi
  attack(out, me, foe, now, dy, rush) {
    if (me.basicReady(now) < 1) return;
    if (me.sharp && me.char.basicSpan) {
      const aim = sureHit(me, foe, now); // chưa chắc trúng thì đợi
      if (!aim || aiOf(me).mayBasic?.(me, now) === false) return;
      out.aim = aim;
    } else if (Math.abs(dy) > 130 && !foe.perch && me.char.basic.kind !== 'shot') return;
    out.basic = true;
    this.nextAttack = now + (250 + Math.random() * 450) * this.skill.wait + (rush ? 200 : 0);
  }

  tryJump(out, me, now) {
    if (now < this.nextJump) return;
    out.jump = true;
    this.nextJump = now + 380;
  }

  gapAhead(scene, me, dir, far) {
    for (let d = 40; d <= far; d += 35) {
      const x = me.x + dir * d;
      if (scene.terrain.isPit(x) && !scene.terrain.platUnder(me, x, me.torso.position.y)) return true;
    }
    return false;
  }

  // Đi trên địa hình: vách thì nhảy lên, vực thì nhảy qua, đang rơi xuống vực thì bám về phía mép (Fighter tự trèo)
  travel(out, me, now, scene) {
    const t = scene.terrain;
    const feet = me.torso.position.y + 105;
    const v = me.torso.velocity;
    if (!me.isGrounded()) {
      const over = t.isPit(me.x) && !t.platUnder(me, me.x, feet);
      if (v.y > 1.5 && over && feet > 560) out.move = Math.sign(t.safeX(me.x) - me.x) || 1;
      return;
    }
    if (!out.move) return;
    if (t.h(me.x + out.move * 48) < feet - 34) this.tryJump(out, me, now);
    if (this.gapAhead(scene, me, out.move, 80)) this.tryJump(out, me, now);
    if (askBoth(scene, 'obstacle', me, out.move)) this.tryJump(out, me, now); // tường do chiêu dựng lên: nhảy qua
  }
}
