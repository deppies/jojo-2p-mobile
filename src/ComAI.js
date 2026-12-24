// Máy đánh (COM) cho chế độ Player vs COM.
// Trả về đúng dạng điều khiển như Controls.read(): { move, jump, drop, basic, special, cycle, aim, dragging }
// nên Fighter không cần biết người hay máy đang điều khiển.
//
// Lối đánh đơn giản, có độ trễ phản ứng để không quá khó:
// - Xa thì đi tới, vào tầm thì dùng chiêu thường; chiêu thường đang hồi thì lượn lờ giữ khoảng cách.
// - Địa hình: gặp vách thì nhảy lên, gặp vực thì nhảy qua, đối thủ ở trên thì leo bục, ở dưới thì tụt xuống.
// - Cơ chế của màn: nghe lời khuyên của màn (stage.advise), nhưng có lúc lơ đễnh không tránh.
// - Thấy đối thủ ra đòn ở gần thì có lúc lùi ra hay nhảy né (không có đỡ đòn).
// - Chiêu đang chọn còn hồi mà chiêu khác đã xong thì bấm đổi chiêu; chọn xong thì ngắm một nhịp rồi tung.

import { dodgeMeteor, shakeFree, westwoodPlan, westwoodSteer } from './moves/westwood.js';

import { saleAdvice, salePlan } from './moves/sale.js';

import { deadeyeSoon, ringoMove, ringoPlan, ringoSteer } from './moves/ringo.js';

const REACT_MS = 260; // mất bao lâu mới phản ứng với đòn của đối thủ
const THINK_MS = 180; // bao lâu đổi ý một lần
const ALERT = 0.8; // tỉ lệ máy để ý tới cơ chế của màn (mỗi lần xảy ra)
const DUCK_ALERT = 0.4; // tỉ lệ máy kịp cúi khi có viên đạn bay ngang tầm đầu, ngực
const METEOR_ALERT = 0.35; // tỉ lệ máy kịp chạy khỏi thiên thạch của đối thủ (chỉ thấy nó trong nửa giây)

export default class ComAI {
  constructor() {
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
  }

  // Game không tự nhắm hộ, nên máy ra đòn thì tự đưa hướng joystick về phía đối thủ như người chơi
  read(me, foe, now, scene) {
    const out = this.think(me, foe, now, scene);
    if (!out.aim && me && foe && (out.special || out.basic)) out.aim = me.aimAt(foe);
    return out;
  }

  think(me, foe, now, scene) {
    const out = { move: 0, jump: false, drop: false, basic: false, special: false, cycle: false, aim: null, dragging: false };
    if (!me || !foe || me.hp <= 0) return out;

    const gun = !!me.char.gun; // máy cầm Ringo: giữ khoảng cách mà bắn
    if (gun && ringoSteer(me, foe, now, out)) return out; // đang gạt búa hay đang ngắm Deadeye
    if (shakeFree(me, now, out) || westwoodSteer(me, foe, now, out)) return out; // bị khoá thì lắc; đang chọn hướng gọi thiên thạch
    const guard = me.char.id === 'westwood';
    const planned = gun || guard || !!me.kw; // nhân vật có hàm tự chọn chiêu
    const gap = Math.abs(foe.x - me.x);
    const plan = gun ? ringoPlan(me, foe, gap, scene) : guard ? westwoodPlan(me, foe, gap, now) : me.kw ? salePlan(me, foe, gap, now, scene) : null;
    if (plan && plan.slot !== me.slot && now >= this.nextCycle) {
      out.cycle = true;
      this.chargeStart = -1;
      this.nextCycle = now + 130 + Math.random() * 120;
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
      if (now - this.adviceAt > 1500) this.alert = Math.random() < ALERT;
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
      this.sawRock = Math.random() < METEOR_ALERT;
    }
    if (rock && this.sawRock) {
      this.chargeStart = -1;
      out.move = rock.dir;
      this.travel(out, me, now, scene);
      return out;
    }
    // Đạn bay ngang tầm đầu, ngực: có lúc kịp cúi (mỗi viên chỉ nghĩ một lần)
    const T = me.torso.position;
    const shot = scene.projectiles.find((p) => p.owner !== me && !p.pinned && !p.falling && !p.harmless && p.kind !== 'meteor' && Math.sign(p.vx) === Math.sign(me.x - p.x) && Math.abs(p.vx) > 3 && Math.abs(me.x - p.x) < 420 && Math.abs(p.vy) < Math.abs(p.vx) * 0.3 && p.y < T.y - 5 && p.y > T.y - 80);
    if (shot && shot.id !== this.seenShot) {
      this.seenShot = shot.id;
      if (Math.random() < DUCK_ALERT) this.duckUntil = now + 380;
    }
    if (now < this.duckUntil) {
      out.duck = true;
      return out;
    }
    // Đang bị đánh mà đã có sẵn vật để thả: máy cầm Sale bấm Release luôn
    if (me.kw && plan?.now && plan.slot === 1 && me.slot === 1 && (me.isStunned(now) || now < me.staggerUntil) && Math.random() < 0.05) {
      out.special = true;
      return out;
    }
    // Sale: ghim đạn đang lao tới, đặt bẫy, đứng lại bên vật đang bị ghim cho Kraft Work gõ
    const sale = saleAdvice(me, foe, now, scene);
    if (sale && sale.basic && this.chargeStart < 0) {
      out.basic = true;
      out.aim = sale.aim || null;
      this.nextAttack = now + 300;
      return out;
    }

    // Thấy đối thủ vừa ra đòn ở gần (hay sắp ăn Deadeye): sau một nhịp phản ứng, có lúc lùi ra né
    const atk = foe.attack;
    if (atk && now < atk.until && atk.no !== this.seenAttack) {
      this.seenAttack = atk.no;
      const near = dist < (atk.special ? 420 : 230);
      if (near && Math.random() < (atk.special ? 0.45 : me.kw ? 0.5 : 0.25)) this.dodgeFrom = now + REACT_MS;
    }
    if (deadeyeSoon(foe, now) && foe.drawAt !== this.seenDraw) {
      this.seenDraw = foe.drawAt;
      if (Math.random() < 0.35) this.dodgeFrom = now + REACT_MS;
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
      this.nextThink = now + THINK_MS + Math.random() * 120;
      if (now < this.retreatUntil) this.move = -toward;
      else if (gun) this.move = ringoMove(dist, toward, me, scene);
      else if (!ready1 && kind !== 'shot' && me.basicReadyAt - now > 500 && dist < 260) this.move = Math.random() < 0.6 ? -toward : 0;
      else if (dist > reach * 0.85) this.move = toward;
      else if (dist < 60) this.move = -toward;
      else this.move = Math.random() < 0.25 ? toward : 0;
      // Thỉnh thoảng lùi lại một chút cho đỡ dí liên tục
      if (dist < reach && Math.random() < 0.06) this.retreatUntil = now + 450;
      // Đối thủ ở trên cao: leo lên; ở dưới: tụt xuống
      this.wantJump = (dy < -95 && dist < 330) || Math.random() < (dist > 400 ? 0.05 : 0.04);
      this.wantDrop = dy > 95 && dist < 300;
    }
    out.move = sale?.stay ? sale.move : this.move;
    if (sale?.stay) this.wantJump = this.wantDrop = false;
    if (this.wantDrop) out.drop = true;
    if (this.wantJump) {
      this.tryJump(out, me, now);
      this.wantJump = false;
    }
    this.travel(out, me, now, scene);

    // Đối thủ đang được ánh sáng Love Train che: đừng đánh
    if (foe.mods.shield) return out;

    const ready = me.special && me.specialReady(now) >= 1;
    const odds = planned ? (plan && plan.slot === me.slot ? plan.odds : 0) : 0.02;
    if (ready && (now >= this.nextAttack || me.gripTarget) && Math.random() < odds) {
      this.chargeStart = now;
      return out;
    }
    if (dist < reach && now >= this.nextAttack && (!plan?.close || Math.random() < 0.02)) this.attack(out, me, foe, now, dy, false);
    return out;
  }

  // Dùng chiêu thường (tự nhắm đối thủ), hồi chiêu chưa xong thì thôi
  attack(out, me, foe, now, dy, rush) {
    if (me.basicReady(now) < 1 || now < foe.iframeUntil) return;
    if (Math.abs(dy) > 130 && me.char.basic.kind !== 'shot') return;
    out.basic = true;
    this.nextAttack = now + 250 + Math.random() * 450 + (rush ? 200 : 0);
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
  }
}
