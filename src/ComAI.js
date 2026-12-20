// Máy đánh (COM) cho chế độ Player vs COM.
// Trả về đúng dạng điều khiển như Controls.read(): { move, jump, guard, drop, basic, special, charge, aim }
// nên Fighter không cần biết người hay máy đang điều khiển.
//
// Lối đánh đơn giản, có độ trễ phản ứng để không quá khó:
// - Xa thì đi tới, vào tầm thì dùng chiêu thường; chiêu thường đang hồi thì lượn lờ giữ khoảng cách, chờ đỡ.
// - Địa hình: gặp vách thì nhảy lên, gặp vực thì nhảy qua, đối thủ ở trên thì leo bục, ở dưới thì tụt xuống.
// - Cơ chế của màn: nghe lời khuyên của màn (stage.advise), nhưng có lúc lơ đễnh không tránh.
// - Thấy đối thủ ra đòn ở gần thì có lúc giơ tay đỡ; Perfect được thì đánh trả ngay.
// - Hồi chiêu xong thì tung chiêu đặc biệt (giả vờ giữ nút 0,25 giây cho thanh tích tụ chạy).

import { dodgeGiant, meteorComing } from './moves/westwood.js';

import { saleAdvice } from './moves/sale.js';

import { deadeyeSoon, ringoDrop, ringoMove, ringoWants } from './moves/ringo.js';

const REACT_MS = 260; // mất bao lâu mới phản ứng với đòn của đối thủ
const THINK_MS = 180; // bao lâu đổi ý một lần
const PERFECT_TRY = 0.2; // tỉ lệ máy canh nhịp đỡ Perfect
const ALERT = 0.8; // tỉ lệ máy để ý tới cơ chế của màn (mỗi lần xảy ra)
const GIANT_ALERT = 0.65; // tỉ lệ máy kịp chạy khỏi Giant Meteor của đối thủ

export default class ComAI {
  constructor() {
    this.nextThink = 0;
    this.move = 0;
    this.guardUntil = 0;
    this.nextAttack = 0;
    this.chargeStart = -1;
    this.retreatUntil = 0;
    this.seenAttack = null;
    this.adviceAt = 0;
    this.alert = true;
    this.nextJump = 0;
  }

  read(me, foe, now, scene) {
    const out = { move: 0, jump: false, guard: false, drop: false, basic: false, special: false, charge: 0, aim: null };
    if (!me || !foe || me.hp <= 0) return out;

    const dx = foe.x - me.x;
    const dist = Math.abs(dx);
    const dy = foe.torso.position.y - me.torso.position.y; // âm: đối thủ ở trên
    const toward = Math.sign(dx) || 1;
    const kind = me.char.basic.kind;
    const reach = kind === 'shot' ? 460 : kind === 'rush' ? 165 : me.kw ? 300 : me.char.standMelee ? 190 : 125; // tay súng (Ringo) đứng xa mà bắn; Sale giữ khoảng cách để đặt bẫy, ghim đạn
    const gun = !!me.char.deathRewind; // máy cầm Ringo: giữ khoảng cách mà bắn
    const ready1 = me.basicReady(now) >= 1;

    // Cơ chế của màn đang đe dọa: tránh trước đã
    const tip = scene.stage.advise(me);
    if (tip) {
      if (now - this.adviceAt > 1500) this.alert = Math.random() < ALERT;
      this.adviceAt = now;
    }
    if (tip && this.alert) {
      this.chargeStart = -1;
      out.move = tip.hop ?? tip.move ?? 0;
      if (tip.hop || tip.jump) this.tryJump(out, me, now);
      this.travel(out, me, now, scene);
      if (!tip.hold && dist < reach && now >= this.nextAttack && Math.abs(dy) < 90) this.attack(out, me, foe, now, dy, true);
      return out;
    }

    // Giant Meteor của đối thủ sắp quét qua chỗ mình: chạy khỏi đường bay (có lúc lơ đễnh không thấy)
    const giant = dodgeGiant(scene, me);
    if (giant && giant.id !== this.seenGiant) {
      this.seenGiant = giant.id;
      this.sawGiant = Math.random() < GIANT_ALERT;
    }
    if (giant && this.sawGiant) {
      this.chargeStart = -1;
      out.move = giant.dir;
      this.travel(out, me, now, scene);
      return out;
    }
    // Thiên thạch của mình sắp bay qua chỗ đối thủ: tranh thủ giữ lại (Cell Lock) hoặc đẩy vào (Baton Strike)
    const coming = me.char.id === 'westwood' && meteorComing(scene, me, foe, false);
    // Sale: ghim đạn đang lao tới, đặt bẫy, đứng lại bên vật đang bị ghim cho Kraft Work gõ
    const sale = saleAdvice(me, foe, now, scene);
    if (sale && sale.basic && this.chargeStart < 0) {
      out.basic = true;
      out.aim = sale.aim || null;
      this.nextAttack = now + 300;
      return out;
    }

    // Thấy đối thủ vừa ra đòn ở gần: sau một nhịp phản ứng, có lúc đỡ
    const atk = foe.attack;
    if (atk && !atk.touch && now < atk.until && atk.no !== this.seenAttack) {
      this.seenAttack = atk.no;
      const near = dist < (atk.special ? 420 : 230);
      if (near && Math.random() < (atk.special ? 0.55 : me.kw ? 0.6 : 0.35)) {
        // Thỉnh thoảng canh đúng nhịp: bật thế đỡ sát lúc trúng đòn để ăn Perfect
        const react = !this.guardingNow && Math.random() < PERFECT_TRY ? 40 : REACT_MS;
        this.guardFrom = now + react;
        this.guardUntil = now + react + 520;
      }
    }
    if (sale?.guard && now >= this.guardUntil) {
      this.guardFrom = now;
      this.guardUntil = now + 380;
    }
    // Sắp ăn phát Deadeye của Ringo: có lúc kịp giơ tay đỡ
    if (deadeyeSoon(foe, now) && foe.drawAt !== this.seenDraw) {
      this.seenDraw = foe.drawAt;
      if (Math.random() < 0.45) {
        this.guardFrom = now;
        this.guardUntil = now + 560;
      }
    }
    // Guard sắp vỡ: thôi đỡ, lùi ra. Vừa Perfect: thôi đỡ để đánh trả
    if (me.guardPts < me.guardMax * 0.3 && now < this.guardUntil) {
      this.guardUntil = 0;
      this.retreatUntil = now + 500;
    }
    if (now < me.counterUntil) this.guardUntil = 0;
    this.guardingNow = now >= (this.guardFrom || 0) && now < this.guardUntil && this.chargeStart < 0;
    if (this.guardingNow) {
      out.guard = true;
      return out;
    }

    // Đang giữ nút cho chiêu đặc biệt: giữ đủ 0,25 giây rồi thả
    if (this.chargeStart >= 0) {
      const t = (now - this.chargeStart) / 1000;
      out.charge = Math.min(1, t * 4);
      const range = (me.special && me.special.range) || 520;
      if (gun && ringoDrop(me, dist)) {
        this.chargeStart = -1;
        return out;
      }
      out.move = dist > range * 0.85 ? toward : 0;
      this.travel(out, me, now, scene);
      // Chiêu tầm gần thì áp sát rồi mới tung (chờ lâu quá thì tung luôn)
      if (t >= 0.3 && ((dist < range && Math.abs(dy) < 110) || t > 2.1)) {
        out.special = true;
        out.charge = 0;
        this.chargeStart = -1;
        this.nextAttack = now + 500;
      }
      return out;
    }

    if (now >= this.nextThink) {
      this.nextThink = now + THINK_MS + Math.random() * 120;
      const arrow = scene.arrow;
      const wantArrow = arrow && Math.abs(arrow.x - me.x) < Math.abs(arrow.x - foe.x) + 200;
      if (now < this.retreatUntil) this.move = -toward;
      else if (wantArrow) this.move = Math.abs(arrow.x - me.x) > 25 ? Math.sign(arrow.x - me.x) : 0;
      else if (gun) this.move = ringoMove(dist, toward, me, scene);
      else if (!ready1 && kind !== 'shot' && me.basicReadyAt - now > 500 && dist < 260) this.move = Math.random() < 0.6 ? -toward : 0;
      else if (dist > reach * 0.85) this.move = toward;
      else if (dist < (me.kw ? 170 : 60)) this.move = -toward;
      else this.move = Math.random() < 0.25 ? toward : 0;
      // Thỉnh thoảng lùi lại một chút cho đỡ dí liên tục
      if (dist < reach && Math.random() < 0.06) this.retreatUntil = now + 450;
      // Đối thủ (hay Mũi tên) ở trên cao: leo lên; ở dưới: tụt xuống
      const goalY = wantArrow ? arrow.y - me.torso.position.y : dy;
      const goalX = wantArrow ? Math.abs(arrow.x - me.x) : dist;
      this.wantJump = (goalY < -95 && goalX < 330) || Math.random() < (dist > 400 ? 0.05 : 0.04);
      this.wantDrop = goalY > 95 && goalX < 300;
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
    const push = me.special && me.special.name === 'Baton Strike';
    if (ready && me.gripTarget && me.clinchUntil - now > 560 && (!push || meteorComing(scene, me, foe, true)) && Math.random() < 0.15) {
      this.chargeStart = now; // đang khóa được đối thủ: gọi chiêu đặc biệt luôn
      return out;
    }
    const pushNow = push && dist < 200 && meteorComing(scene, me, foe, true); // đẩy đối thủ vào thiên thạch đang tới
    const odds = gun ? (ringoWants(me, dist, scene) ? 0.08 : 0) : pushNow ? 0.5 : sale?.hold ? 0.3 : sale?.wait ? 0.003 : 0.02;
    if (ready && now >= this.nextAttack && Math.random() < odds) {
      this.chargeStart = now;
      return out;
    }
    if (dist < reach && (now >= this.nextAttack || coming)) this.attack(out, me, foe, now, dy, false);
    return out;
  }

  // Dùng chiêu thường (tự nhắm đối thủ), hồi chiêu chưa xong thì thôi
  attack(out, me, foe, now, dy, rush) {
    if (me.kw) return; // Kinetic Touch không đánh được người, lúc nào dùng do saleAdvice quyết định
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
