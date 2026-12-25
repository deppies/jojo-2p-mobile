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

import { dodgeMeteor, grabNow, guardStand, shakeFree, westwoodPlan, westwoodSteer } from './moves/westwood.js';

import { saleAdvice, salePlan } from './moves/sale.js';

import { inhaling, jotaroPlan, stopSteer } from './moves/jotaro.js';

import { dioPlan, dioRescue, dioStop } from './moves/dio.js';

import { josukePlan, josukeSteer, josukeTrap, wallAhead } from './moves/josuke.js';
import { inFlurry } from './flurry.js';

import { barrageBlocks, dangerOf, openFor, underRocks } from './aisense.js';

import { leadShot, slip, sureHit } from './comsharp.js';

import { chance, setFrames } from './chance.js';

import { TUNE as RULES } from './rules.js';

import { deadeyeSoon, ringoMove, ringoPlan, ringoSteer } from './moves/ringo.js';

// Mức khó -> khối số trong TUNE của rules.js (đọc lúc chạy, trang chỉnh số đổi là có ngay)
const LEVEL_TUNE = { easy: 'comEasy', normal: 'comNormal', hard: 'comHard', expert: 'comExpert' };
// Máy chỉ để test: tên -> lớp, do design/may-thu.js thêm vào; game thật để trống
export const TEST_AIS = {};
const AIM_MS = 450; // bao lâu đổi độ ngắm lệch một lần

export default class ComAI {
  constructor(level = 'normal') {
    this.level = level;
    this.lastRead = 0;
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
    this.seenDanger = ''; // chiêu nguy hiểm đang thấy, có để ý không, từ lúc nào thì phản ứng
    this.heed = false;
    this.heedAt = 0;
    this.rewinds = 0; // Ringo: đã tua liền mấy lần, lần cuối lúc nào
    this.rewoundAt = -1e9;
    this.knowUntil = 0; // vừa tua xong: đã biết trước chuyện sắp xảy ra
  }

  get skill() {
    const t = RULES[LEVEL_TUNE[this.level] || 'comNormal'];
    return t.sharp && this.habits ? { ...t, ...this.habits } : t; // máy base: mỗi nhân vật một nết (char.habits trong src/moves/<tên>.js)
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

  // Game không tự nhắm hộ, nên máy ra đòn thì tự đưa hướng joystick về phía đối thủ như người chơi
  read(me, foe, now, scene) {
    setFrames(now - this.lastRead);
    this.lastRead = now;
    this.habits = me?.char.habits;
    if (me) me.sharp = !!this.skill.sharp; // hàm chọn chiêu trong moves/*.js đọc: máy base dùng chiêu khôn hơn
    const out = this.think(me, foe, now, scene);
    const care = me && foe && me.hp > 0 && !scene.stop ? this.wary(foe, now) : null;
    // Tua liền hai lần thì phải để trận trôi thêm vài giây, không thì cứ quay về đúng một chỗ mãi
    if (out.special && me.special?.name === 'Six Second Rewind' && me.specialReady(now) >= 1 && now - this.rewoundAt > 1000) {
      this.rewinds = now - this.rewoundAt < 10000 ? this.rewinds + 1 : 1;
      this.rewoundAt = now;
    }
    if (care?.still && !me.callAt && (me.char.basic.damage || 0) < foe.hp) {
      out.basic = out.special = false; // True Man's World: đánh vào là ăn đạn, đợi hết giờ chờ rồi mới vào
      this.chargeStart = -1;
    }
    if (care?.far && !me.gunMode && !me.callAt) {
      // Đừng tự bước vào tầm đấm liên hoàn, luồng hút
      const side = Math.sign(foe.x - me.x) || 1;
      if (out.move === side && Math.abs(foe.x - me.x) < care.far + 40) out.move = 0;
    }
    if (me?.sharp && foe && !me.halted) this.track(out, me, foe, now);
    if (!out.aim && me && foe && (out.special || out.basic || inFlurry(me, now) || inhaling(me, now))) out.aim = this.blur(me.aimAt(foe), foe, now); // đang đấm liên hoàn hay đang hít thì xoay theo đối thủ
    else if (out.aim && (me.gunMode === 'eye' || me.gunMode === 'fan')) out.aim = this.blur(out.aim, foe, now); // Ringo đang ngắm súng
    return out;
  }

  // Máy base: súng đang giơ, dao đang cầm thì cứ xoay đón đầu tới lúc rời tay; chiêu có đà dài thì nhắm chỗ đối thủ sắp tới
  track(out, me, foe, now) {
    const gun = me.char.gun && me.char.tune;
    if (gun && (me.gunMode === 'quick' || (out.basic && !me.gunMode))) {
      const wait = me.gunMode ? Math.max(0, me.drawAt + me.drawUp + me.drawAim - now) : 350;
      out.aim = leadShot(me, foe, gun.basic.speed, wait);
    } else if (gun && me.gunMode === 'eye') out.aim = leadShot(me, foe, gun.deadeye.speed, 0);
    else if (gun && me.gunMode === 'fan') out.aim = leadShot(me, foe, gun.fan.speed, 0);
    else if ((me.attack?.knives && now < me.attack.end) || (out.special && me.special?.name === 'Checkmate')) out.aim = leadShot(me, foe, 20, out.special ? 250 : 0);
    else if (out.special && me.special?.name === 'Blood Cutter' && !me.jo.marked) out.aim = me.jo.cut ? leadShot(me, foe, me.char.tune.pebble.speed, me.char.tune.pebble.windup) : leadShot(me, foe, me.char.tune.cutter.speed, me.char.tune.cutter.windup);
    else if (out.special && me.special?.name === 'Star Finger') out.aim = leadShot(me, foe, 200, 500);
  }

  // Đối thủ đang ra chiêu phải dè chừng và máy đã kịp nhận ra (mỗi chiêu chỉ nghĩ một lần)
  wary(foe, now) {
    const d = dangerOf(foe, now);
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

    // Ringo vừa tua xong: nhớ đòn vừa ăn nên lùi ra ngay, mấy giây đầu né gần như chắc chắn
    if (scene.history.length === 1 && now - this.rewoundAt < 4000) {
      this.knowUntil = now + 3500;
      this.retreatUntil = now + 600;
      this.seenAttack = this.seenDanger = null;
      this.chargeStart = -1;
      this.nextThink = 0;
    }
    const knows = now < this.knowUntil;
    const gun = !!me.char.gun; // máy cầm Ringo: giữ khoảng cách mà bắn
    if (gun && ringoSteer(me, foe, now, out)) return out; // đang gạt búa hay đang ngắm Deadeye
    if (shakeFree(me, now, out) || westwoodSteer(me, foe, now, out)) return out; // bị khoá thì lắc; đang chọn hướng gọi thiên thạch
    if (josukeSteer(me, foe, now, out, scene)) return out; // đang lái xe máy
    const guard = me.char.id === 'westwood';
    const jo = me.char.id === 'jotaro';
    const dio = me.char.id === 'dio';
    const jk = me.char.id === 'josuke';
    const save = dio && dioRescue(me, now, scene); // đang rơi vực: thoắt lên bờ
    if (save) {
      if (me.slot === 2) Object.assign(out, { special: true, aim: save });
      else if (now >= this.nextCycle) {
        out.cycle = true;
        this.nextCycle = now + 90;
      }
      this.travel(out, me, now, scene);
      return out;
    }
    const planned = gun || guard || jo || dio || jk || !!me.kw; // nhân vật có hàm tự chọn chiêu
    const gap = Math.abs(foe.x - me.x);
    const open = openFor(foe, now); // đối thủ còn hở bao lâu
    let plan = gun ? ringoPlan(me, foe, gap, scene, !(this.rewinds >= 2 && now - this.rewoundAt < 10000)) : guard ? westwoodPlan(me, foe, gap, now) : jo ? jotaroPlan(me, foe, gap, now) : dio ? dioPlan(me, foe, gap, now) : jk ? josukePlan(me, foe, gap, now) : me.kw ? salePlan(me, foe, gap, now, scene) : null;
    const trap = jk ? josukeTrap(me, foe, now) : null; // Josuke đang có tường, hay đang nhốt được đối thủ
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
    const reach = kind === 'shot' ? 460 : kind === 'toss' ? 95 : me.char.standMelee ? 190 : 125; // tay súng (Ringo) đứng xa mà bắn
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

    // Thiên thạch của đối thủ đang vụt qua chỗ mình: chạy khỏi đường bay (thường không kịp thấy)
    const rock = dodgeMeteor(scene, me);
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
    // (Sale thì không cúi: thân tự ghim đạn, đấm đón còn lời hơn)
    const shot = !me.kw && scene.projectiles.find((p) => p.owner !== me && !p.pinned && !p.falling && !p.harmless && p.kind !== 'meteor' && Math.sign(p.vx) === Math.sign(me.x - p.x) && Math.abs(p.vx) > 3 && Math.abs(me.x - p.x) < 420 && Math.abs(p.vy) < Math.abs(p.vx) * 0.3 && p.y < T.y - 5 && p.y > T.y - 80);
    if (shot && shot.id !== this.seenShot) {
      this.seenShot = shot.id;
      if (Math.random() < this.skill.duck) this.duckUntil = now + 380;
    }
    if (now < this.duckUntil) {
      out.duck = true;
      return out;
    }
    // Đang bị đánh mà đã có sẵn vật để thả: máy cầm Sale bấm Release luôn
    if (me.kw && plan?.now && plan.slot === 1 && me.slot === 1 && (me.isStunned(now) || now < me.staggerUntil) && chance(0.05)) {
      out.special = true;
      return out;
    }
    // Chiêu nguy hiểm của đối thủ: chạy khỏi tầm, hay nhảy qua
    const care = this.wary(foe, now);
    if (care && !me.isStunned(now) && !me.gripTarget && !me.gunMode && !inFlurry(me, now) && !inhaling(me, now)) {
      if (care.leap && (dist < 480 || care.wide) && now >= care.leap) this.tryJump(out, me, now);
      if (care.far && dist < care.far) {
        this.chargeStart = -1;
        this.flee(out, me, foe, now, scene);
        if (care.far > 400) this.tryJump(out, me, now); // chạy khỏi luồng hút, khỏi người sắp dừng thời gian: nhảy cho xa
        return out;
      }
    }

    // Sale: ghim đạn đang lao tới, đặt bẫy, đứng lại bên vật đang bị ghim cho Kraft Work gõ
    const sale = saleAdvice(me, foe, now, scene);
    if (sale && sale.basic && this.chargeStart < 0) {
      out.basic = true;
      out.aim = sale.aim || null;
      this.nextAttack = now + 300;
      return out;
    }

    // Máy base: thấy đối thủ lấy đà là nhảy ra khỏi tầm tay
    const stand = gun && plan?.duel && plan.slot === me.slot; // Ringo sắp nhận đòn để bắn trả: đứng lại
    const away = me.sharp && !stand && slip(this, me, foe, now, scene);
    if (away) {
      this.chargeStart = -1;
      out.move = away.move;
      out.jump = away.jump;
      return out;
    }

    // Thấy đối thủ vừa ra đòn ở gần (hay sắp ăn Deadeye): sau một nhịp phản ứng, có lúc lùi ra né
    const atk = foe.attack;
    if (atk && now < atk.until && atk.no !== this.seenAttack) {
      this.seenAttack = atk.no;
      const near = dist < (atk.special ? 420 : 230);
      if (near && Math.random() < (knows && !atk.finger ? 0.95 : atk.finger || atk.flurry || atk.inhale || atk.blink ? 0 : (atk.special ? 0.6 : me.kw ? 0.55 : 0.42) * this.skill.dodge)) this.dodgeFrom = now + (knows ? 60 : this.skill.react);
    }
    if (deadeyeSoon(foe, now) && foe.drawAt !== this.seenDraw) {
      this.seenDraw = foe.drawAt;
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
      const range = (me.special && me.special.range) || 520;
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
      const hot = foe.kw && scene.projectiles.some((p) => p.pinned && !p.dead && p.owner === foe && p.kind !== 'rubble'); // Sale đang ghim vật, sắp thả trả
      const shove = foe.isStunned(now) && dist > reach * 0.85; // vừa đánh văng được: đuổi theo
      if (now < this.retreatUntil) this.move = -toward;
      else if (gun) this.move = ringoMove(dist, toward, me, scene);
      else if ((open > this.skill.open && ready1) || shove) this.move = dist > reach * 0.7 ? toward : 0;
      else if ((gun || !ready1) && underRocks(scene, me)) this.move = -toward; // đá của Sale treo trên đầu: ra chỗ khác mà chờ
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
    const spot = guard ? guardStand(me, foe, now) : null; // Westwood: đứng sao cho đối thủ nằm trên đường thiên thạch
    out.move = sale?.stay ? sale.move : spot ? spot.move : this.move;
    const lane = gun || sale?.stay || spot ? null : this.spacing(me, foe, dist, toward, now, scene);
    if (lane && (lane.rush || now >= this.retreatUntil)) out.move = lane.move;
    if (spot?.jump) this.tryJump(out, me, now);
    if (sale?.stay) this.wantJump = this.wantDrop = false;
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

    const ready = me.special && me.specialReady(now) >= 1;
    const odds = planned ? (plan && plan.slot === me.slot ? plan.odds * (open > this.skill.open ? 3 : 1) : 0) : 0.02; // đang hở thì tung ngay
    if (ready && (now >= this.nextAttack || me.gripTarget) && chance(odds * this.skill.cast)) {
      this.chargeStart = now;
      return out;
    }
    if (gun && barrageBlocks(foe, me, now)) return out; // đấm liên hoàn của Sale ghim hết đạn từ phía trước: đừng cho không
    if ((dist < reach || (me.sharp && dist < 260)) && (now >= this.nextAttack || (open > this.skill.open && now >= this.nextAttack - 250)) && (!plan?.close || chance(0.02))) this.attack(out, me, foe, now, dy, false);
    return out;
  }

  // Làm theo josukeTrap; đổi việc thì phải qua một nhịp phản ứng, mức khó thấp thì bấm chậm hơn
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
      cycleTo(me.char.id === 'dio' ? dioStop(me, foe, now, out, scene) : stopSteer(me, foe, now, out));
      this.travel(out, me, now, scene);
      return out;
    }
    if (this.stopSeen !== scene.stop) {
      this.stopSeen = scene.stop;
      this.answerAt = now + 500 + Math.random() * 1500;
    }
    const slot = me.char.specials.findIndex((sp) => sp.stopsTime);
    if (slot < 0 || me.specialReady(now, slot) < 1) return out;
    if (slot !== me.slot) cycleTo(slot);
    else if (now >= this.answerAt) out.special = true;
    return out;
  }

  // Dùng chiêu thường (tự nhắm đối thủ), hồi chiêu chưa xong thì thôi
  attack(out, me, foe, now, dy, rush) {
    if (me.basicReady(now) < 1) return;
    if (me.sharp && me.char.basicSpan) {
      const aim = sureHit(me, foe, now); // chưa chắc trúng thì đợi
      if (!aim || (me.char.id === 'westwood' && !grabNow(me, now))) return;
      out.aim = aim;
    } else if (Math.abs(dy) > 130 && me.char.basic.kind !== 'shot') return;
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
    if (wallAhead(scene, me, out.move)) this.tryJump(out, me, now); // tường của Josuke: nhảy qua
  }
}
