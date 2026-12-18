// Máy đánh (COM) cho chế độ Player vs COM.
// Trả về đúng dạng điều khiển như Controls.read(): { move, jump, guard, basic, special, charge, aim }
// nên Fighter không cần biết người hay máy đang điều khiển.
//
// Lối đánh đơn giản, có độ trễ phản ứng để không quá khó:
// - Xa thì đi tới, gần thì đấm; thỉnh thoảng lùi lại, nhảy.
// - Thấy đối thủ ra đòn ở gần thì có lúc giơ tay đỡ.
// - Hồi chiêu xong thì tung chiêu đặc biệt (giả vờ giữ nút 1 giây cho thanh tích tụ chạy).

const REACT_MS = 260; // mất bao lâu mới phản ứng với đòn của đối thủ
const THINK_MS = 180; // bao lâu đổi ý một lần
const PERFECT_TRY = 0.2; // tỉ lệ máy canh nhịp đỡ Perfect

export default class ComAI {
  constructor() {
    this.nextThink = 0;
    this.move = 0;
    this.guardUntil = 0;
    this.nextAttack = 0;
    this.chargeStart = -1;
    this.retreatUntil = 0;
    this.seenAttack = null;
  }

  read(me, foe, now) {
    const out = { move: 0, jump: false, guard: false, basic: false, special: false, charge: 0, aim: null };
    if (!me || !foe || me.hp <= 0) return out;

    const dx = foe.x - me.x;
    const dist = Math.abs(dx);
    const toward = Math.sign(dx) || 1;
    const reach = me.char.basic.shot ? 420 : me.char.standMelee ? 190 : 125; // tay súng (Ringo) đứng xa mà bắn

    // Thấy đối thủ vừa ra đòn ở gần: sau một nhịp phản ứng, có lúc đỡ
    const atk = foe.attack;
    if (atk && now < atk.until && atk.no !== this.seenAttack) {
      this.seenAttack = atk.no;
      const near = dist < (atk.special ? 420 : 230);
      if (near && Math.random() < (atk.special ? 0.55 : 0.4)) {
        // Thỉnh thoảng canh đúng nhịp: bật thế đỡ sát lúc trúng đòn để ăn Perfect
        const react = !this.guardingNow && Math.random() < PERFECT_TRY ? 40 : REACT_MS;
        this.guardFrom = now + react;
        this.guardUntil = now + react + 520;
      }
    }
    // Guard sắp vỡ: thôi đỡ, lùi ra
    if (me.guardPts < me.guardMax * 0.3 && now < this.guardUntil) {
      this.guardUntil = 0;
      this.retreatUntil = now + 500;
    }
    this.guardingNow = now >= (this.guardFrom || 0) && now < this.guardUntil && this.chargeStart < 0;
    if (this.guardingNow) {
      out.guard = true;
      return out;
    }

    // Đang giữ nút cho chiêu đặc biệt: giữ đủ 1 giây rồi thả
    if (this.chargeStart >= 0) {
      const t = (now - this.chargeStart) / 1000;
      out.charge = Math.min(1, t);
      out.move = dist > 520 ? toward : 0;
      if (t >= 1.05) {
        out.special = true;
        out.charge = 0;
        this.chargeStart = -1;
        this.nextAttack = now + 500;
      }
      return out;
    }

    if (now >= this.nextThink) {
      this.nextThink = now + THINK_MS + Math.random() * 120;
      if (now < this.retreatUntil) this.move = -toward;
      else if (dist > reach * 0.85) this.move = toward;
      else if (dist < 60) this.move = -toward;
      else this.move = Math.random() < 0.25 ? toward : 0;
      // Thỉnh thoảng lùi lại một chút cho đỡ dí liên tục
      if (dist < reach && Math.random() < 0.06) this.retreatUntil = now + 450;
      this.wantJump = Math.random() < (dist > 400 ? 0.05 : 0.03);
    }
    out.move = this.move;
    if (this.wantJump) {
      out.jump = true;
      this.wantJump = false;
    }

    // Turn of the Watch: bị mất máu sau lúc vặn đồng hồ thì tua về (không thì để Mandom tự tua khi hết 6 giây)
    const mark = me.scene.markOf(me);
    if (mark && me.hp < mark.hp && now >= this.nextAttack) {
      this.chargeStart = now;
      return out;
    }
    const ready = me.special && me.specialReady(now) >= 1;
    if (ready && now >= this.nextAttack && Math.random() < 0.02) {
      this.chargeStart = now;
      return out;
    }
    if (dist < reach && now >= this.nextAttack) {
      out.basic = true;
      this.nextAttack = now + 380 + Math.random() * 420;
    }
    return out;
  }
}
