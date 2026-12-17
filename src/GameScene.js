import Phaser from 'phaser';
import Fighter, { SPECIAL_COOLDOWN_MS } from './Fighter.js';
import Controls from './Controls.js';
import { getCharacter } from './characters.js';

const FLOOR_Y = 640;
const REWIND_MS = 6000; // Mandom quay lại bao xa
const REWIND_PLAY_MS = 800; // cảnh tua ngược chiếu trong bao lâu
const SNAP_MS = 50; // cách bao lâu lưu trạng thái một lần
const P_COLORS = [0x4aa3ff, 0xff5a5a];
const P_CSS = ['#4aa3ff', '#ff5a5a'];
const P_LABEL = ['BLUE', 'RED'];

// Màn đấu: 2 người que trên cùng một màn hình
export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.charIds = (data && data.chars) || ['westwood', 'sale'];
  }

  create() {
    const { width, height } = this.scale;
    this.over = false;
    this.projectiles = [];
    this.warnings = [];
    this.history = [];
    this.rewind = null;

    // Sàn đấu và tường hai bên
    this.matter.world.setBounds(0, -600, width, FLOOR_Y + 600, 100);
    this.add.rectangle(width / 2, (FLOOR_Y + height) / 2, width, height - FLOOR_Y, 0x2c3446);
    this.add.rectangle(width / 2, FLOOR_Y + 2, width, 4, 0x55607a);

    const chars = this.charIds.map(getCharacter);
    this.p1 = new Fighter(this, width * 0.3, FLOOR_Y, P_COLORS[0], -1, 1, chars[0]);
    this.p2 = new Fighter(this, width * 0.7, FLOOR_Y, P_COLORS[1], -2, -1, chars[1]);
    this.fighters = [this.p1, this.p2];
    this.keepHistory = chars.some((c) => c.rewinds); // chỉ lưu khi có Mandom trong trận

    this.gfx = this.add.graphics();
    this.fx = this.add.graphics().setDepth(4);
    this.ui = this.add.graphics().setDepth(5);
    this.controls = new Controls(this);

    const label = (i) => `${P_LABEL[i]} · ${chars[i].name} (${chars[i].stand})`;
    this.add.text(40, 58, label(0), { fontSize: '18px', color: P_CSS[0], fontStyle: 'bold' }).setDepth(5);
    this.add
      .text(width - 40, 58, label(1), { fontSize: '18px', color: P_CSS[1], fontStyle: 'bold' })
      .setOrigin(1, 0)
      .setDepth(5);
    this.spText = [
      this.add.text(40, 104, '', { fontSize: '16px', color: '#cfd6e4' }).setDepth(5),
      this.add.text(width - 40, 104, '', { fontSize: '16px', color: '#cfd6e4' }).setOrigin(1, 0).setDepth(5),
    ];
    this.fpsText = this.add.text(width / 2, 24, '', { fontSize: '16px', color: '#9aa4b8' }).setOrigin(0.5, 0).setDepth(5);

    // Phát hiện cú đấm trúng
    // (cả lúc mới chạm và lúc đang chạm, để đấm liên tiếp vẫn tính từng cú)
    const onCollide = (event) => {
      for (const pair of event.pairs) {
        this.checkHit(pair.bodyA, pair.bodyB);
        this.checkHit(pair.bodyB, pair.bodyA);
      }
    };
    this.matter.world.on('collisionstart', onCollide);
    this.matter.world.on('collisionactive', onCollide);
  }

  checkHit(a, b) {
    const attacker = a.fighter;
    const target = b.fighter;
    if (!attacker || !target || attacker === target || this.over) return;
    const now = this.time.now;
    const atk = attacker.attack;
    if (!atk || a !== atk.fist || now >= atk.until) return;

    atk.until = 0; // mỗi cú đấm chỉ trúng một lần
    this.applyHit(attacker, target, atk, now);
  }

  applyHit(attacker, target, atk, now) {
    const { blocked, countered } = target.takeHit(attacker, atk, now);
    if (blocked) this.popText(target, 'BLOCK!', '#ffffff');
    else if (countered) this.popText(target, 'COUNTER!', '#ffd84a');
    else {
      this.cameras.main.shake(atk.special ? 140 : 80, atk.special ? 0.008 : 0.004);
      if (atk.onHit) atk.onHit(target, now);
    }
    if (target.hp <= 0 && !this.over) this.endMatch(attacker);
  }

  // Đòn chạm vào Stand của target: Stand chớp sáng, người dùng mất máu (xem applyHit)
  hitStand(target, at, now) {
    target.standFlashUntil = now + 120;
    this.burst(at.x, at.y, 12, target.char.standColor);
  }

  // Cú đấm của Stand cận chiến: kiểm tra nắm đấm Stand chạm người hoặc Stand của đối thủ.
  // Người tự đấm: chạm người đã có checkHit lo, ở đây chỉ kiểm tra chạm Stand.
  checkStandHits(now) {
    for (const f of this.fighters) {
      if (this.over) return;
      const atk = f.attack;
      if (!atk || now >= atk.until) continue;
      if (!atk.melee) {
        const { x, y } = f.pose()['hand' + atk.arm];
        const touched = f.opponent.standTouch(x, y, 8, now);
        if (!touched) continue;
        atk.until = 0;
        this.hitStand(f.opponent, touched, now);
        this.applyHit(f, f.opponent, atk, now);
        continue;
      }
      const fist = f.standFist(now);
      if (!fist || fist.ext < 0.5) continue;
      if (f.char.pinShots && !atk.special) this.punchShots(f, fist, atk, now);
      const target = f.opponent;
      // Xét cả cánh tay từ vai tới nắm đấm: đứng quá gần thì nắm đấm vươn qua khỏi người vẫn tính trúng
      const arm = [0.4, 0.6, 0.8, 1].map((t) => ({
        x: fist.shoulder.x + (fist.x - fist.shoulder.x) * t,
        y: fist.shoulder.y + (fist.y - fist.shoulder.y) * t,
      }));
      // Đánh ngang thì tính cả khoảng giữa người dùng và Stand, để đối thủ áp sát không lọt vào đó
      if (!atk.aim || Math.abs(atk.aim.x) > 0.5) {
        for (const t of [0.5, 1]) arm.push({ x: f.x + (fist.shoulder.x - f.x) * t, y: fist.shoulder.y });
      }
      const touched = arm.map((a) => target.standTouch(a.x, a.y, 10, now)).find(Boolean);
      const body = [target.head, target.torso, target.uArmL, target.uArmR, target.uLegL, target.uLegR].map((b) => b.position);
      body.push(target.pose().neck);
      const hit = touched || body.some(
        (b) => arm.some((a) => Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y) < 28),
      );
      if (!hit) continue;
      atk.until = 0;
      if (touched) this.hitStand(target, touched, now);
      this.burst(fist.x, fist.y, 10, f.char.standColor);
      this.applyHit(f, target, atk, now);
    }
  }

  // ---------- Kraft Work ghim đạn ----------

  // Viên đạn gần nhất mà người này đấm được: đạn của đối thủ, hoặc đạn chính mình đang ghim
  // aim: hướng joystick, nếu có thì chỉ lấy đạn nằm về phía đó
  nearestPinnable(f, from, range, aim) {
    let best = null;
    for (const p of this.projectiles) {
      if (p.dead || (p.owner === f && !p.pinned)) continue;
      const d = Phaser.Math.Distance.Between(from.x, from.y, p.x, p.y) - p.r;
      if (aim && (p.x - from.x) * aim.x + (p.y - from.y) * aim.y < 0.4 * (d + p.r)) continue;
      if (d < range) {
        range = d;
        best = p;
      }
    }
    return best;
  }

  // Cú đầu ghim đạn lại, các cú sau nạp lực, đủ lực thì đạn bay vào đối thủ
  punchShots(f, fist, atk, now) {
    const k = f.char.pinShots;
    for (const p of this.projectiles) {
      if (p.dead || (p.owner === f && !p.pinned) || (p.hitNo === atk.no && p.owner === f)) continue;
      if (Phaser.Math.Distance.Between(fist.x, fist.y, p.x, p.y) > p.r + 22) continue;
      p.hitNo = atk.no;
      p.owner = f;
      p.pinUntil = now + k.hold;
      this.burst(p.x, p.y, p.r + 6, f.char.standColor);
      if (!p.pinned) {
        p.pinned = true;
        p.energy = 0;
        p.holdUntil = 0;
        p.vx = p.vy = p.gravity = 0;
        continue;
      }
      p.energy += 1;
      if (p.energy < k.hits) continue;
      const o = f.opponent;
      const dx = o.x - p.x;
      const dy = o.torso.position.y - 15 - p.y;
      const len = Math.hypot(dx, dy) || 1;
      p.pinned = false;
      p.vx = (dx / len) * k.speed;
      p.vy = (dy / len) * k.speed;
      p.dir = Math.sign(dx) || f.face;
      p.damage = Math.max(p.damage, Math.min(k.maxDamage, p.damage + p.energy * k.power));
      p.knock += p.energy * 2;
    }
  }

  // ---------- Six Second Rewind: tua ngược cả trận ----------
  record(now) {
    const h = this.history;
    if (!this.keepHistory || this.over) return;
    if (h.length && now - h[h.length - 1].t < SNAP_MS) return;
    h.push({
      t: now,
      fighters: this.fighters.map((f) => f.snapshot()),
      projectiles: this.projectiles.map((p) => ({ ...p })),
      warnings: this.warnings.map((w) => ({ ...w })),
    });
    while (h.length > 1 && h[1].t <= now - REWIND_MS) h.shift();
  }

  restore(snap, now) {
    const shift = now - snap.t;
    this.fighters.forEach((f, i) => f.restore(snap.fighters[i], shift));
    this.projectiles = snap.projectiles.map((p) => ({ ...p, holdUntil: p.holdUntil ? p.holdUntil + shift : 0, pinUntil: (p.pinUntil || 0) + shift }));
    this.warnings = snap.warnings.map((w) => ({ ...w, until: w.until + shift }));
  }

  startRewind(owner, now) {
    if (this.over || this.rewind || !this.history.length) return;
    this.rewind = { owner, start: now, special: owner.special };
    this.matter.world.pause();
  }

  playRewind(now) {
    const { owner, start, special } = this.rewind;
    const h = this.history;
    const t = Math.min(1, (now - start) / REWIND_PLAY_MS);
    this.restore(h[Math.round((h.length - 1) * (1 - t))], now);
    // Người dùng Mandom giữ chiêu mới bốc và phải hồi chiêu lại, nếu không sẽ tua lại mãi
    owner.special = special;
    owner.specialReadyAt = now + SPECIAL_COOLDOWN_MS;
    owner.standUntil = Math.max(owner.standUntil, now + 400);
    if (t < 1) return;
    this.rewind = null;
    this.history = [];
    this.matter.world.resume();
  }

  // Màn hình ngả màu vàng cũ, đồng hồ quay ngược
  drawRewind(now) {
    const g = this.fx;
    const { width } = this.scale;
    const t = Math.min(1, (now - this.rewind.start) / REWIND_PLAY_MS);
    const x = width / 2;
    const y = 270;
    g.fillStyle(0xc98a3a, 0.22);
    g.fillRect(0, 0, width, this.scale.height);
    g.fillStyle(0x2a1d14, 0.75);
    g.fillCircle(x, y, 78);
    g.lineStyle(7, 0xffd84a, 1);
    g.strokeCircle(x, y, 78);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      g.lineStyle(i % 3 ? 2 : 5, 0xfff1c4, 1);
      g.lineBetween(x + Math.cos(a) * 60, y + Math.sin(a) * 60, x + Math.cos(a) * 69, y + Math.sin(a) * 69);
    }
    const a = -Math.PI / 2 - t * Math.PI * 4;
    g.lineStyle(5, 0xffffff, 1);
    g.lineBetween(x, y, x + Math.cos(a) * 54, y + Math.sin(a) * 54);
    g.lineStyle(7, 0xe07a9a, 1);
    g.lineBetween(x, y, x + Math.cos(a / 6) * 34, y + Math.sin(a / 6) * 34);
    g.fillStyle(0xffd84a, 1);
    g.fillCircle(x, y, 7);
  }

  // ---------- Đạn và thiên thạch ----------
  spawnProjectile(p) {
    this.projectiles.push({ gravity: 0, ...p, dead: false });
  }

  // Bóng đỏ báo trước chỗ thiên thạch lớn sắp rơi
  spawnWarning(x, until, color) {
    this.warnings.push({ x, until, color });
  }

  burst(x, y, r, color) {
    const c = this.add.circle(x, y, r, color, 0.6).setDepth(6);
    this.tweens.add({ targets: c, scale: 1.8, alpha: 0, duration: 300, onComplete: () => c.destroy() });
  }

  updateProjectiles(now) {
    for (const p of this.projectiles) {
      if (p.dead) continue;
      const target = p.owner === this.p1 ? this.p2 : this.p1;

      if (p.pinned) {
        // Đang bị Kraft Work ghim giữa không trung
        if (now >= p.pinUntil) {
          p.dead = true;
          this.burst(p.x, p.y, p.r, 0xffffff);
        }
        continue;
      }

      if (p.holdUntil) {
        // Đạn bị Kraft Work ghim lơ lửng, tới giờ thì bắn theo hướng joystick, không đẩy thì về phía đối thủ
        if (now < p.holdUntil) continue;
        const aim = p.owner.aimInput;
        const dx = aim ? aim.x : p.target.head.position.x - p.x;
        const dy = aim ? aim.y : p.target.torso.position.y - 20 - p.y;
        const len = Math.hypot(dx, dy) || 1;
        p.vx = (dx / len) * p.speed;
        p.vy = (dy / len) * p.speed;
        p.holdUntil = 0;
      }

      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;

      if (p.y > FLOOR_Y - p.r * 0.5 || p.x < -50 || p.x > this.scale.width + 50) {
        p.dead = true;
        if (p.kind === 'meteor') this.burst(p.x, FLOOR_Y - 4, p.r, 0xffa24a);
        continue;
      }

      if (this.over) continue;
      const touched = target.standTouch(p.x, p.y, p.r, now);
      const hit = touched || [target.head, target.torso, target.uLegL, target.uLegR].some(
        (b) => Phaser.Math.Distance.Between(p.x, p.y, b.position.x, b.position.y) < p.r + 18,
      );
      if (!hit) continue;
      p.dead = true;
      if (p.kind === 'meteor' && target.char.meteorImmune && !p.energy) {
        // (thiên thạch đã bị Kraft Work nạp lực thì không còn nghe lời Planet Waves)
        // Thiên thạch nhắm vào người dùng Planet Waves tan biến trước khi chạm
        this.burst(p.x, p.y, p.r, 0xffffff);
        continue;
      }
      if (touched) this.hitStand(target, touched, now);
      this.burst(p.x, p.y, p.r, p.kind === 'meteor' ? 0xffa24a : p.owner.char.standColor);
      const dir = p.dir || Math.sign(target.x - p.x) || p.owner.face;
      this.applyHit(p.owner, target, { damage: p.damage, knock: p.knock, special: true, dir }, now);
    }
    this.projectiles = this.projectiles.filter((p) => !p.dead);
    this.warnings = this.warnings.filter((w) => now < w.until);
  }

  // Mũi tên chỉ hướng đánh, hiện khi vừa giữ nút chiêu vừa đẩy joystick
  drawAim() {
    if (this.over || this.rewind) return;
    this.fighters.forEach((f, i) => {
      const { aim, charge } = this.inputs[i];
      if (!aim || !charge) return;
      const x = f.x + aim.x * 85;
      const y = f.torso.position.y - 15 + aim.y * 85;
      this.fx.fillStyle(f.color, 0.9);
      this.fx.fillTriangle(x + aim.x * 18, y + aim.y * 18, x - aim.y * 10, y + aim.x * 10, x + aim.y * 10, y - aim.x * 10);
    });
  }

  drawProjectiles(now) {
    const g = this.fx;
    g.clear();
    for (const w of this.warnings) {
      const a = 0.3 + 0.3 * Math.sin(now / 60);
      g.fillStyle(w.color, a);
      g.fillEllipse(w.x, FLOOR_Y, 110, 18);
    }
    for (const p of this.projectiles) {
      if (p.kind === 'meteor') {
        g.lineStyle(p.r, 0xffd84a, 0.35);
        g.lineBetween(p.x, p.y, p.x - p.vx * 3, p.y - p.vy * 3); // đuôi lửa
        g.fillStyle(0x8a5a3a, 1);
        g.fillCircle(p.x, p.y, p.r);
        g.fillStyle(0xff7a3a, 0.8);
        g.fillCircle(p.x, p.y, p.r * 0.6);
      } else if (p.kind === 'shot') {
        g.lineStyle(5, 0xffd84a, 0.5);
        g.lineBetween(p.x, p.y, p.x - p.vx * 2, p.y - p.vy * 2);
        g.fillStyle(0xfff1c4, 1);
        g.fillCircle(p.x, p.y, p.r);
      } else {
        g.fillStyle(0xe0e0e0, 1);
        g.fillCircle(p.x, p.y, p.r);
        if (p.holdUntil) {
          g.lineStyle(2, p.owner.char.standColor, 0.9);
          g.strokeCircle(p.x, p.y, p.r + 5);
        }
      }
      if (p.pinned) {
        // Vòng ghim; mỗi cú nạp lực sáng thêm một đoạn
        const { hits } = p.owner.char.pinShots;
        for (let i = 0; i < hits; i++) {
          const a = -Math.PI / 2 + (i * Math.PI * 2) / hits;
          g.lineStyle(i < p.energy ? 5 : 3, i < p.energy ? 0xffd84a : p.owner.char.standColor, 1);
          g.beginPath();
          g.arc(p.x, p.y, p.r + 9, a + 0.15, a + (Math.PI * 2) / hits - 0.15);
          g.strokePath();
        }
      }
    }
  }

  // ---------- Kết thúc trận ----------
  endMatch(winner) {
    this.over = true;
    const { width, height } = this.scale;
    const i = winner === this.p1 ? 0 : 1;
    this.add
      .text(width / 2, height / 2 - 100, `${P_LABEL[i]} WINS!`, { fontSize: '64px', color: P_CSS[i], fontStyle: 'bold' })
      .setOrigin(0.5)
      .setDepth(20);
    this.add
      .text(width / 2, height / 2 - 45, winner.char.name, { fontSize: '24px', color: '#ffffff' })
      .setOrigin(0.5)
      .setDepth(20);
    const button = (y, text, onClick) => {
      const btn = this.add
        .rectangle(width / 2, y, 300, 64, 0xffffff, 0.15)
        .setStrokeStyle(3, 0xffffff, 0.8)
        .setDepth(20)
        .setInteractive({ useHandCursor: true });
      this.add.text(width / 2, y, text, { fontSize: '28px', color: '#ffffff' }).setOrigin(0.5).setDepth(21);
      btn.on('pointerdown', onClick);
    };
    const again = () => this.scene.restart({ chars: this.charIds });
    const change = () => this.scene.start('SelectScene');
    button(height / 2 + 30, 'Play again', again);
    button(height / 2 + 110, 'Change characters', change);
    this.add
      .text(width / 2, height / 2 + 165, '(Enter: play again · Esc: change characters)', { fontSize: '16px', color: '#9aa4b8' })
      .setOrigin(0.5)
      .setDepth(21);
    this.input.keyboard.once('keydown-ENTER', again);
    this.input.keyboard.once('keydown-ESC', change);
  }

  update(time) {
    const inputs = this.controls.read(time);
    this.inputs = inputs;
    const active = !this.over;
    if (!this.rewind) {
      this.p1.update(active ? inputs[0] : null, this.p2, time);
      this.p2.update(active ? inputs[1] : null, this.p1, time);
    }
    if (this.rewind) this.playRewind(time);
    else {
      this.updateProjectiles(time);
      this.checkStandHits(time);
      this.record(time);
    }

    // Stand tầm xa vẽ sau lưng, Stand cận chiến vẽ phía trước người dùng
    this.gfx.clear();
    for (const f of this.fighters) f.drawAura(this.gfx, time); // aura vẽ dưới cùng, chỉ lộ viền quanh người
    for (const f of this.fighters) if (!f.standInFront) f.drawStand(this.gfx, time);
    for (const f of this.fighters) f.draw(this.gfx, time);
    for (const f of this.fighters) if (f.standInFront) f.drawStand(this.gfx, time);
    this.drawProjectiles(time);
    this.drawAim();
    if (this.rewind) this.drawRewind(time);

    this.drawHealth(time);
    this.fighters.forEach((f, i) => {
      const wait = this.rewind ? 0 : f.specialReadyAt - time;
      const name = f.special ? f.special.name : 'coming soon';
      this.spText[i].setText('Special: ' + name + (wait > 0 ? ` (${(wait / 1000).toFixed(1)}s)` : ''));
      this.spText[i].setAlpha(wait > 0 ? 0.55 : 1);
      this.controls.drawCharge(i, inputs[i].charge, f.specialReady(time));
    });
    this.fpsText.setText(`${Math.round(this.game.loop.actualFps)} fps`);
  }

  drawHealth(now) {
    const { width } = this.scale;
    const w = 420;
    const g = this.ui;
    g.clear();
    const bar = (x, hp, color, fromRight) => {
      g.fillStyle(0x000000, 0.4);
      g.fillRect(x, 24, w, 26);
      g.fillStyle(color, 1);
      const fill = (w * hp) / 100;
      g.fillRect(fromRight ? x + w - fill : x, 24, fill, 26);
      g.lineStyle(2, 0xffffff, 0.6);
      g.strokeRect(x, 24, w, 26);
    };
    bar(40, this.p1.hp, P_COLORS[0], false);
    bar(width - 40 - w, this.p2.hp, P_COLORS[1], true);

    // Thanh chiêu đặc biệt: xanh xám là đang hồi chiêu, trắng là đang tích tụ, vàng là thả ra được
    const cw = 200;
    const charge = (x, c, ready) => {
      g.fillStyle(0x000000, 0.4);
      g.fillRect(x, 90, cw, 8);
      if (ready < 1) {
        g.fillStyle(0x7f95b8, 0.9);
        g.fillRect(x, 90, cw * ready, 8);
        return;
      }
      g.fillStyle(c >= 1 ? 0xffd84a : 0xffffff, c >= 1 ? 1 : 0.7);
      g.fillRect(x, 90, cw * c, 8);
    };
    const inputs = this.inputs || [{ charge: 0 }, { charge: 0 }];
    charge(40, inputs[0].charge, this.p1.specialReady(now));
    charge(width - 40 - cw, inputs[1].charge, this.p2.specialReady(now));
  }

  popText(target, msg, color) {
    const p = target.head.position;
    const t = this.add.text(p.x, p.y - 40, msg, { fontSize: '26px', color, fontStyle: 'bold' }).setOrigin(0.5).setDepth(15);
    this.tweens.add({ targets: t, y: t.y - 40, alpha: 0, duration: 600, onComplete: () => t.destroy() });
  }
}
