import Phaser from 'phaser';
import { addFullscreenButton } from './screen.js';
import Fighter, { SPECIAL_COOLDOWN_MS, STEP_CAT } from './Fighter.js';
import Controls from './Controls.js';
import { getCharacter } from './characters.js';
import ComAI from './ComAI.js';
import { loadSettings } from './settings.js';
import { createStage, pickStage } from './stages.js';

const FLOOR_Y = 640;
const STEP_W = 36; // bậc sỏi Pebble Trap: rộng, dày
const STEP_H = 12;
const REWIND_MS = 6000; // Mandom quay lại bao xa
const REWIND_PLAY_MS = 800; // cảnh tua ngược chiếu trong bao lâu
const SNAP_MS = 50; // cách bao lâu lưu trạng thái một lần
const P_COLORS = [0x4aa3ff, 0xff5a5a];
const P_CSS = ['#4aa3ff', '#ff5a5a'];
// Phong cách giống màn chọn nhân vật: chữ vàng viền mực, bóng hồng, khung nghiêng
const FONT = 'Impact, "Arial Black", "Arial Narrow Bold", sans-serif';
const GOLD = 0xffd84a;
const INK = 0x14081f;
const PINK = 0xd0347f;
const HP_W = 430; // dài thanh máu
const HP_Y = 22;
const HP_H = 30;
const SLANT = 16; // độ nghiêng khung

// Màn đấu: 2 người que trên cùng một màn hình
export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.charIds = (data && data.chars) || ['westwood', 'sale'];
    this.mode = (data && data.mode) || 'pvp';
  }

  create() {
    const { width, height } = this.scale;
    this.over = false;
    this.projectiles = [];
    this.warnings = [];
    this.steps = new Map(); // id viên sỏi -> thân vật lý bậc đứng
    this.projectileNo = 0;
    this.history = [];
    this.rewind = null;
    this.watchMark = null; // Turn of the Watch đang đánh dấu

    // Cài đặt: hệ số máu, sát thương, màn đấu
    this.settings = loadSettings();

    // Sàn đấu và tường hai bên; nền vẽ theo màn đấu chọn trong Settings
    this.matter.world.setBounds(0, -600, width, FLOOR_Y + 600, 100);
    this.stage = createStage(this, pickStage(this.settings.stage), FLOOR_Y);

    const chars = this.charIds.map(getCharacter);
    this.p1 = new Fighter(this, width * 0.3, FLOOR_Y, P_COLORS[0], -1, 1, chars[0]);
    this.p2 = new Fighter(this, width * 0.7, FLOOR_Y, P_COLORS[1], -2, -1, chars[1]);
    this.fighters = [this.p1, this.p2];
    for (const f of this.fighters) {
      f.maxHp = Math.round(100 * this.settings.hpMul);
      f.hp = f.maxHp;
    }
    this.ai = this.mode === 'com' ? new ComAI() : null;
    this.keepHistory = chars.some((c) => c.rewinds); // chỉ lưu khi có Mandom trong trận

    this.gfx = this.add.graphics();
    this.fx = this.add.graphics().setDepth(4);
    this.ui = this.add.graphics().setDepth(5);
    this.controls = new Controls(this, { touchPlayers: this.ai ? [0] : [0, 1] });

    // Băng tên nghiêng dưới thanh máu: tên nhân vật vàng, tên Stand theo màu Stand
    this.hpTrail = [100, 100]; // vệt hồng chạy chậm phía sau, cho thấy vừa mất bao nhiêu máu
    chars.forEach((ch, i) => {
      const right = i === 1;
      const x = right ? width - 52 : 52;
      const name = this.add
        .text(x, HP_Y + HP_H + 20, ch.name.toUpperCase(), { fontFamily: FONT, fontSize: '22px', color: '#ffd84a', stroke: '#14081f', strokeThickness: 6 })
        .setOrigin(right ? 1 : 0, 0.5).setRotation(right ? 0.03 : -0.03).setDepth(6)
        .setShadow(3, 3, '#d0347f', 0, true, true);
      const sx = right ? x - name.width - 12 : x + name.width + 12;
      this.add
        .text(sx, HP_Y + HP_H + 22, ch.stand, { fontFamily: FONT, fontSize: '15px', color: '#' + ch.standColor.toString(16).padStart(6, '0'), stroke: '#14081f', strokeThickness: 4 })
        .setOrigin(right ? 1 : 0, 0.5).setDepth(6);
    });
    this.spText = [
      this.add.text(40, 108, '', { fontFamily: FONT, fontSize: '15px', color: '#e8dcff', stroke: '#14081f', strokeThickness: 4 }).setDepth(5),
      this.add.text(width - 40, 108, '', { fontFamily: FONT, fontSize: '15px', color: '#e8dcff', stroke: '#14081f', strokeThickness: 4 }).setOrigin(1, 0).setDepth(5),
    ];
    this.fpsText = this.add.text(width / 2, 24, '', { fontSize: '16px', color: '#9aa4b8' }).setOrigin(0.5, 0).setDepth(5);
    addFullscreenButton(this, width / 2, 72);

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

  // Mặt trên bậc sỏi ngay dưới bàn chân ở (x, y), hoặc null. own: chỉ xét sỏi của chính f.
  // Sale (chủ viên sỏi): chân thấp hơn mặt bậc một chút (đang bước lên) vẫn tính, để đi lên được từng bậc.
  stepTopUnder(f, x, y, own = false) {
    let best = null;
    for (const p of this.projectiles) {
      if (p.kind !== 'pebble' || !p.pinned || (own && p.owner !== f)) continue;
      const top = p.y - STEP_H / 2;
      const below = p.owner === f ? 30 : 4;
      if (Math.abs(x - p.x) > STEP_W / 2 + 4 || y < top - 12 || y > top + below) continue;
      if (best === null || top < best) best = top;
    }
    return best;
  }

  // Thân vật lý cho các bậc sỏi đang ghim (thêm/bớt theo danh sách đạn, nên tua thời gian cũng khớp).
  // Đối thủ va vào như vật cản rắn, không đi xuyên qua được; Sale thì không va (Fighter.standOnSteps tự đỡ chân Sale),
  // nên Sale bước lên được từng bậc và nhảy từ dưới lên xuyên qua.
  syncSteps() {
    const want = new Set();
    for (const p of this.projectiles) {
      if (p.kind !== 'pebble' || !p.pinned || p.dead) continue;
      want.add(p.id);
      if (this.steps.has(p.id)) continue;
      const b = this.matter.add.rectangle(p.x, p.y, STEP_W, STEP_H, {
        isStatic: true,
        chamfer: { radius: 4 },
        friction: 0.9,
        collisionFilter: { group: 0, category: STEP_CAT, mask: this.fighters.filter((f) => f !== p.owner).reduce((m, f) => m | f.category, 0) },
      });
      b.step = true;
      b.owner = p.owner;
      this.steps.set(p.id, b);
    }
    for (const [id, b] of this.steps) {
      if (want.has(id)) continue;
      this.matter.world.remove(b);
      this.steps.delete(id);
    }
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
    // Hệ số sát thương trong Settings (bản sao để không đổi số liệu gốc của chiêu)
    const mul = this.settings.dmgMul;
    if (mul !== 1) atk = { ...atk, damage: Math.max(1, Math.round(atk.damage * mul)) };
    const { blocked, perfect, broke, iframe, locked } = target.takeHit(attacker, atk, now);
    if (iframe) return; // vừa bị đánh văng: miễn đòn
    if (locked) {
      // Kinetic Guard đã ghim kẻ đánh (chữ LOCK! hiện trên đầu kẻ đó)
    } else if (perfect) {
      this.popText(target, 'PERFECT!', '#ffe14a');
      this.burst(target.x + target.face * 30, target.torso.position.y - 20, 16, 0xffe14a);
    } else if (broke) {
      this.popText(target, 'GUARD BREAK!', '#ff7a2a');
      this.cameras.main.shake(180, 0.01);
    } else if (blocked) this.popText(target, 'BLOCK!', '#ffffff');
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
      if (atk.kick) {
        // Cú đá: xét cả ống chân, trúng người hoặc Stand đều tính
        if (now < atk.start + 60) continue;
        const p = f.pose();
        const target = f.opponent;
        const pts = [0.5, 1].map((t) => ({ x: p['knee' + atk.leg].x + (p['foot' + atk.leg].x - p['knee' + atk.leg].x) * t, y: p['knee' + atk.leg].y + (p['foot' + atk.leg].y - p['knee' + atk.leg].y) * t }));
        const touched = pts.map((a) => target.standTouch(a.x, a.y, 10, now)).find(Boolean);
        const body = [target.head, target.torso, target.uArmL, target.uArmR, target.uLegL, target.uLegR].map((b) => b.position);
        const hit = touched || body.some((b) => pts.some((a) => Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y) < 26));
        if (!hit) continue;
        atk.until = 0;
        if (touched) this.hitStand(target, touched, now);
        this.burst(pts[1].x, pts[1].y, 12, 0xffffff);
        this.applyHit(f, target, atk, now);
        continue;
      }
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

  // Vật đang bay của chính mình thì không đấm được; đang ghim hay đang rơi (hết động năng) thì được
  ownLoose(f, p) {
    return p.owner === f && !p.pinned && !p.falling;
  }

  // Viên đạn gần nhất mà người này đấm được: đạn của đối thủ, hoặc đạn chính mình đang ghim/đang rơi
  // (cả viên đạn Kraft Work đang gõ nạp trong Tap Shot). aim: hướng joystick, nếu có thì chỉ lấy đạn nằm về phía đó
  nearestPinnable(f, from, range, aim) {
    let best = null;
    for (const p of this.projectiles) {
      if (p.dead || (this.ownLoose(f, p) && !p.holdUntil)) continue;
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
    if (this.projectiles.some((p) => p.hitNo === atk.no && p.owner === f)) return; // cú này đã trúng một viên rồi
    let p = null;
    let best = Infinity;
    for (const q of this.projectiles) {
      if (q.dead || this.ownLoose(f, q)) continue;
      const d = Phaser.Math.Distance.Between(fist.x, fist.y, q.x, q.y) - q.r;
      if (d <= 22 && d < best) {
        best = d;
        p = q;
      }
    }
    if (!p) return;
    p.hitNo = atk.no;
    this.burst(p.x, p.y, p.r + 6, f.char.standColor);
    if (!p.pinned) {
      this.pinProjectile(p, f, now, k.hold, 0);
      return;
    }
    p.pinUntil = Math.max(p.pinUntil, now + k.hold);
    p.energy += 1;
    if (p.energy < (p.need ?? k.hits)) return;
    const o = f.opponent;
    const dx = o.x - p.x;
    const dy = o.torso.position.y - 15 - p.y;
    const len = Math.hypot(dx, dy) || 1;
    p.pinned = false;
    p.harmless = false;
    p.vx = (dx / len) * k.speed;
    p.vy = (dy / len) * k.speed;
    p.dir = Math.sign(dx) || f.face;
    p.damage = Math.max(p.damage, Math.min(k.maxDamage, p.damage + p.energy * k.power));
    p.knock += p.energy * 2;
  }

  // Kraft Work ghim một vật đang bay: hút hết động năng, đứng im giữa không trung bấy lâu (ms), đã nạp sẵn energy nấc
  pinProjectile(p, f, now, ms, energy) {
    if (p.holdUntil && p.owner && p.owner.tapShot === p) p.owner.tapShot = null;
    p.owner = f;
    p.pinned = true;
    p.falling = false;
    p.energy = energy;
    p.holdUntil = 0;
    p.pinUntil = now + ms;
    p.vx = p.vy = p.gravity = 0;
  }

  // Vật mất hết động năng: rơi thẳng xuống, rơi trúng người thì gây sát thương nhỏ
  dropProjectile(p) {
    p.pinned = false;
    p.falling = true;
    p.energy = 0;
    p.vx = 0;
    p.vy = 0;
    p.gravity = 0.45;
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
    this.projectiles = snap.projectiles.map((p) => ({ ...p, holdUntil: p.holdUntil ? p.holdUntil + shift : 0, pinUntil: (p.pinUntil || 0) + shift, tapStart: (p.tapStart || 0) + shift }));
    this.warnings = snap.warnings.map((w) => ({ ...w, until: w.until + shift }));
  }

  // snaps: các bản lưu sẽ tua qua, từ cũ tới mới, tua về bản đầu tiên (mặc định: cả 6 giây đã lưu)
  startRewind(owner, now, snaps = this.history) {
    if (this.over || this.rewind || !snaps.length) return;
    this.watchMark = null;
    this.rewind = { owner, start: now, special: owner.special, snaps };
    this.matter.world.pause();
  }

  // ---------- Turn of the Watch: đánh dấu một khoảnh khắc, tua về đó lúc nào cũng được trong 6 giây ----------
  markTime(owner, now) {
    if (this.over || this.rewind) return;
    const snap = {
      t: now,
      fighters: this.fighters.map((f) => f.snapshot()),
      projectiles: this.projectiles.map((p) => ({ ...p })),
      warnings: this.warnings.map((w) => ({ ...w })),
    };
    this.watchMark = { owner, snap, until: now + REWIND_MS, hp: owner.hp };
  }

  // Nút chiêu tự tung chiêu đặc biệt khi đầy: ready = hết hồi chiêu (hoặc có dấu Turn of the Watch), canAct = tung được ngay
  specialGate(f, now) {
    return {
      ready: !!this.markOf(f) || now >= f.specialReadyAt,
      canAct: !this.rewind && !this.over && now >= f.busyUntil && !f.isStunned(now) && !f.guarding,
    };
  }

  // Dấu đang còn hiệu lực của người này (không hiện gì cho đối thủ thấy)
  markOf(f) {
    const m = this.watchMark;
    return m && m.owner === f ? m : null;
  }

  // Tua cả trận về lúc vặn đồng hồ, đi ngược qua các bản lưu từ lúc đó tới giờ
  rewindToMark(now) {
    const m = this.watchMark;
    if (!m) return;
    this.startRewind(m.owner, now, [m.snap, ...this.history.filter((s) => s.t > m.snap.t)]);
  }

  playRewind(now) {
    const { owner, start, special } = this.rewind;
    const h = this.rewind.snaps;
    const t = Math.min(1, (now - start) / REWIND_PLAY_MS);
    this.restore(h[Math.round((h.length - 1) * (1 - t))], now);
    // Người dùng Mandom giữ chiêu mới bốc và phải hồi chiêu lại, nếu không sẽ tua lại mãi
    owner.special = special;
    owner.specialReadyAt = now + SPECIAL_COOLDOWN_MS;
    owner.standUntil = Math.max(owner.standUntil, now + 400);
    if (t < 1) return;
    this.rewind = null;
    this.history = [];
    this.watchMark = null;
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
    const proj = { gravity: 0, ...p, id: ++this.projectileNo, dead: false };
    this.projectiles.push(proj);
    return proj;
  }

  // Thiên thạch Planet Waves (giống truyện): Westwood hút thiên thạch về chính mình, đối thủ đứng chắn giữa đường
  // thì lãnh đòn. Đường bay: từ trời phía bên kia đối thủ lượn xuống, đúng `frames` khung hình thì đi qua điểm
  // (ax, ay) trên người đối thủ, rồi lao thẳng về Westwood và tan biến sát người hắn (miễn nhiễm thiên thạch).
  pullMeteor(owner, ax, ay, frames, opts) {
    const speed = opts.speed ?? 11;
    const wx = owner.x;
    const wy = owner.torso.position.y;
    const side = Math.sign(ax - wx) || owner.face || 1;
    // Hướng từ điểm nhắm về Westwood: đoạn cong cuối cùng đi vào điểm nhắm theo đúng hướng này
    let ux = wx - ax;
    let uy = wy - ay;
    const len = Math.hypot(ux, uy) || 1;
    ux /= len;
    uy /= len;
    const k = (speed * frames) / 2; // để tốc độ lúc qua điểm nhắm bằng `speed`
    this.spawnProjectile({
      kind: 'meteor',
      owner,
      pull: true,
      frame: 0,
      frames,
      speed,
      // Điểm xuất phát trên trời phía bên kia đối thủ, điểm điều khiển nằm trước điểm nhắm (không thấp hơn nó)
      x0: ax + side * (opts.spread ?? 220),
      y0: opts.y0 ?? -80,
      cx: ax - ux * k,
      cy: Math.min(ay - uy * k, ay),
      ax,
      ay,
      x: ax + side * (opts.spread ?? 220),
      y: opts.y0 ?? -80,
      vx: 0,
      vy: 0,
      seed: Math.random() * 1000,
      ...opts,
    });
  }

  // Một khung hình bay của thiên thạch Planet Waves. Trả về true khi nó đã tới Westwood và tan biến.
  stepPull(p) {
    p.frame += 1;
    if (p.frame <= p.frames) {
      // Đoạn 1: đường cong bậc hai từ trời tới điểm nhắm
      const t = p.frame / p.frames;
      const a = (1 - t) * (1 - t);
      const b = 2 * t * (1 - t);
      const c = t * t;
      const nx = a * p.x0 + b * p.cx + c * p.ax;
      const ny = a * p.y0 + b * p.cy + c * p.ay;
      p.vx = nx - p.x;
      p.vy = ny - p.y;
      p.x = nx;
      p.y = ny;
      return false;
    }
    // Đoạn 2: lao thẳng về Westwood (bám theo cả khi hắn di chuyển)
    const o = p.owner;
    const dx = o.x - p.x;
    const dy = o.torso.position.y - p.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < p.r + 26 || p.frame > p.frames + 150) {
      this.burst(p.x, p.y, p.r, 0xffffff);
      return true;
    }
    const s = Math.min(p.speed, d);
    p.vx = (dx / d) * s;
    p.vy = (dy / d) * s;
    p.x += p.vx;
    p.y += p.vy;
    return false;
  }

  // Thiên thạch đập xuống đất: vòng sóng dẹt trên mặt đất và đá vụn văng lên
  impact(x, r) {
    const ring = this.add.ellipse(x, FLOOR_Y, r * 2.2, r * 0.7).setStrokeStyle(4, 0xffb060, 0.9).setDepth(6);
    this.tweens.add({ targets: ring, scaleX: 2.6, scaleY: 1.6, alpha: 0, duration: 380, onComplete: () => ring.destroy() });
    const flash = this.add.circle(x, FLOOR_Y - r * 0.4, r * 1.1, 0xffe2a0, 0.8).setDepth(6);
    this.tweens.add({ targets: flash, scale: 1.7, alpha: 0, duration: 220, onComplete: () => flash.destroy() });
    const n = 4 + Math.round(r / 6);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (0.15 + (0.7 * i) / (n - 1)) + (Math.random() - 0.5) * 0.3;
      const d = r * (1.6 + Math.random() * 1.8);
      const rock = this.add.circle(x, FLOOR_Y - 4, 2 + Math.random() * (r / 6), i % 2 ? 0x6b4a36 : 0xff8a3a, 1).setDepth(6);
      this.tweens.add({
        targets: rock,
        x: x + Math.cos(a) * d,
        y: FLOOR_Y - 4 + Math.sin(a) * d,
        alpha: 0,
        duration: 340 + Math.random() * 160,
        ease: 'Quad.easeOut',
        onComplete: () => rock.destroy(),
      });
    }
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

      if (p.stopAt && Phaser.Math.Distance.Between(p.x, p.y, p.stopAt.x, p.stopAt.y) <= Math.hypot(p.vx, p.vy)) {
        // Sỏi Pebble Trap: bay tới chỗ định sẵn thì khựng lại giữa trời
        p.x = p.stopAt.x;
        p.y = p.stopAt.y;
        p.stopAt = null;
        this.pinProjectile(p, p.owner, now, p.pinHold, 0);
        this.burst(p.x, p.y, p.r + 4, p.owner.char.standColor);
      }

      if (p.pinned) {
        // Đang bị Kraft Work ghim giữa không trung; hết giờ thì mất hết động năng, rơi xuống
        if (now >= p.pinUntil) this.dropProjectile(p);
        else continue;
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
        if (p.owner.tapShot === p) p.owner.tapShot = null;
      }

      if (p.pull && !p.energy && !p.falling) {
        // Thiên thạch Planet Waves bay về Westwood (đã bị Kraft Work nạp lực thì bay thẳng như đạn thường)
        if (this.stepPull(p)) {
          p.dead = true;
          if (p.onEnd) p.onEnd();
          continue;
        }
      } else {
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
      }

      if (p.pull && !p.energy && !p.falling && p.frame <= p.frames) {
        // còn đang lượn từ ngoài màn hình vào: chưa xét chạm đất, ra khỏi màn hình
      } else if (p.y > FLOOR_Y - p.r * 0.5 || p.x < -50 || p.x > this.scale.width + 50) {
        p.dead = true;
        if (p.kind === 'meteor') this.impact(p.x, p.falling ? p.r * 0.6 : p.r);
        if (p.onEnd) p.onEnd();
        continue;
      }

      if (this.over || p.harmless) continue; // sỏi Pebble Trap chưa nạp lực: ai chạm vào cũng không sao
      const touched = target.standTouch(p.x, p.y, p.r, now);
      const hit = touched || [target.head, target.torso, target.uLegL, target.uLegR].some(
        (b) => Phaser.Math.Distance.Between(p.x, p.y, b.position.x, b.position.y) < p.r + 18,
      );
      if (!hit) continue;
      if (now < target.kineticGuardUntil) {
        // Kinetic Guard: vật chạm vào Sale hay Kraft Work thì bị ghim lại, thành của Sale, nạp sẵn 1 nấc
        this.pinProjectile(p, target, now, target.char.kineticGuard.pinMs, 1);
        this.burst(p.x, p.y, p.r + 8, target.char.standColor);
        this.popText(target, 'LOCK!', '#4dff7a');
        continue;
      }
      p.dead = true;
      if (p.kind === 'meteor' && target.char.meteorImmune && !p.energy && !p.falling) {
        // (thiên thạch đã bị Kraft Work nạp lực thì không còn nghe lời Planet Waves)
        // Thiên thạch nhắm vào người dùng Planet Waves tan biến trước khi chạm
        this.burst(p.x, p.y, p.r, 0xffffff);
        continue;
      }
      if (touched) this.hitStand(target, touched, now);
      this.burst(p.x, p.y, p.r, p.kind === 'meteor' ? 0xffa24a : p.owner.char.standColor);
      const dir = p.dir || Math.sign(target.x - p.x) || p.owner.face;
      if (p.falling) {
        // Rơi trúng (hết động năng): sát thương nhỏ
        const damage = p.kind === 'meteor' ? (p.r >= 20 ? 8 : 5) : 3;
        this.applyHit(p.owner, target, { damage, knock: 3, special: false, dir: Math.sign(target.x - p.x) || dir, onHit: p.onHit }, now);
        continue;
      }
      this.applyHit(p.owner, target, { damage: p.damage, knock: p.knock, special: p.special ?? true, dir, onHit: p.onHit }, now);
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
        this.drawMeteor(g, p, now);
      } else if (p.kind === 'shot') {
        g.lineStyle(5, 0xffd84a, 0.5);
        g.lineBetween(p.x, p.y, p.x - p.vx * 2, p.y - p.vy * 2);
        g.fillStyle(0xfff1c4, 1);
        g.fillCircle(p.x, p.y, p.r);
      } else if (p.kind === 'pebble') {
        // Hòn sỏi dẹt lởm chởm màu xám nâu (đứng lên được), mặt trên sáng hơn
        const seed = p.seed || 0;
        const pts = [];
        for (let i = 0; i < 9; i++) {
          const a = (i / 9) * Math.PI * 2 + seed;
          const rr = 0.8 + 0.25 * Math.abs(Math.sin(seed * 3 + i * 1.9));
          pts.push({ x: p.x + Math.cos(a) * (STEP_W / 2) * rr, y: p.y + Math.sin(a) * (STEP_H / 2 + 1) * rr });
        }
        g.fillStyle(0x7d7368, 1);
        g.fillPoints(pts, true);
        g.fillStyle(0xb3a99c, 1);
        g.fillEllipse(p.x - 2, p.y - STEP_H * 0.22, STEP_W * 0.7, STEP_H * 0.4);
      } else {
        g.fillStyle(0xe0e0e0, 1);
        g.fillCircle(p.x, p.y, p.r);
        if (p.holdUntil && p.taps) {
          // Tap Shot: mỗi cú gõ của Kraft Work sáng thêm một đoạn
          const done = Phaser.Math.Clamp(Math.floor((now - p.tapStart - 90) / p.tapGap) + 1, 0, p.taps);
          for (let i = 0; i < p.taps; i++) {
            const a = -Math.PI / 2 + (i * Math.PI * 2) / p.taps;
            g.lineStyle(i < done ? 4 : 2, i < done ? 0xffd84a : p.owner.char.standColor, 1);
            g.beginPath();
            g.arc(p.x, p.y, p.r + 8, a + 0.2, a + (Math.PI * 2) / p.taps - 0.2);
            g.strokePath();
          }
        } else if (p.holdUntil) {
          g.lineStyle(2, p.owner.char.standColor, 0.9);
          g.strokeCircle(p.x, p.y, p.r + 5);
        }
      }
      if (p.pinned) {
        // Vòng ghim; mỗi cú nạp lực sáng thêm một đoạn
        const hits = p.need ?? p.owner.char.pinShots.hits;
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

  // Thiên thạch: hòn đá lởm chởm xoay tròn, mép phía trước nóng đỏ, đuôi lửa ba lớp thon dần và tàn lửa bay sau
  drawMeteor(g, p, now) {
    const { r } = p;
    const seed = p.seed || 0;
    const hash = (i) => {
      const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453;
      return v - Math.floor(v);
    };
    const s = Math.hypot(p.vx, p.vy);
    if (s > 0.5) {
      p.ux = p.vx / s;
      p.uy = p.vy / s;
    }
    const u = { x: p.ux ?? 0, y: p.uy ?? 1 }; // hướng bay (đang bị ghim thì giữ hướng cũ)
    const n = { x: -u.y, y: u.x };
    const at = (f, k) => ({ x: p.x + u.x * f + n.x * k, y: p.y + u.y * f + n.y * k });

    // Quầng sáng quanh hòn đá
    g.fillStyle(0xff6a2a, 0.16);
    g.fillCircle(p.x, p.y, r * 1.8);
    g.fillStyle(0xff8a3a, 0.22);
    g.fillCircle(p.x, p.y, r * 1.35);

    // Đuôi lửa: ba lớp, ngoài đỏ cam, giữa cam, trong vàng nhạt; đầu đuôi lắc nhẹ như lửa cháy
    const L = r * (3.2 + Math.min(s, 30) * 0.16);
    const wob = Math.sin(now / 45 + seed) * r * 0.25;
    for (const [w, len, c, a] of [[1.1, 1, 0xff4a1a, 0.45], [0.82, 0.74, 0xff9a3a, 0.65], [0.5, 0.48, 0xffe7a0, 0.9]]) {
      g.fillStyle(c, a);
      g.fillPoints([
        at(r * w * 0.55, 0),
        at(0, r * w),
        at(-L * len * 0.45, r * w * 0.6 + wob * 0.3),
        at(-L * len, wob),
        at(-L * len * 0.45, -r * w * 0.6 + wob * 0.3),
        at(0, -r * w),
      ], true);
    }

    // Tàn lửa bay lại phía sau
    for (let i = 0; i < 5; i++) {
      const life = (now / 260 + i * 0.37 + seed) % 1;
      const side = (hash(i + 20) - 0.5) * r * 1.6 + Math.sin(now / 70 + i) * 3;
      const q = at(-r - life * L * 1.1, side);
      g.fillStyle(i % 2 ? 0xffd06a : 0xff7a3a, 1 - life);
      g.fillCircle(q.x, q.y, Math.max(1, (r / 6) * (1 - life * 0.7)));
    }

    // Hòn đá lởm chởm, xoay chậm
    const rot = seed + (now / 260) * (hash(9) < 0.5 ? -1 : 1);
    const rock = (scale, ox, oy) => {
      const pts = [];
      for (let i = 0; i < 9; i++) {
        const a = rot + (i / 9) * Math.PI * 2;
        const rr = r * scale * (0.82 + hash(i) * 0.26);
        pts.push({ x: p.x + ox + Math.cos(a) * rr, y: p.y + oy + Math.sin(a) * rr });
      }
      return pts;
    };
    g.fillStyle(0xff7a2a, 1); // mép nóng đỏ: lộ ra ở phía trước
    g.fillPoints(rock(1, 0, 0), true);
    g.fillStyle(0x5b3f2e, 1);
    g.fillPoints(rock(0.86, -u.x * r * 0.2, -u.y * r * 0.2), true);
    g.fillStyle(0x7d5a42, 1); // mặt đá sáng hơn
    g.fillPoints(rock(0.5, -u.x * r * 0.3 - n.x * r * 0.15, -u.y * r * 0.3 - n.y * r * 0.15), true);
    // Hố trên mặt đá
    for (let i = 0; i < 3; i++) {
      const a = rot * 1.0 + i * 2.1 + hash(i + 10);
      const d = r * (0.2 + hash(i + 13) * 0.3);
      g.fillStyle(0x3d2a1f, 1);
      g.fillCircle(p.x - u.x * r * 0.2 + Math.cos(a) * d, p.y - u.y * r * 0.2 + Math.sin(a) * d, r * (0.1 + hash(i + 16) * 0.08));
    }
  }

  // ---------- Kết thúc trận ----------
  endMatch(winner) {
    this.over = true;
    const { width, height } = this.scale;
    const i = winner === this.p1 ? 0 : 1;
    this.add
      .text(width / 2, height / 2 - 100, `${winner.char.name.toUpperCase()} WINS!`, { fontFamily: FONT, fontSize: '64px', color: '#ffd84a', stroke: '#14081f', strokeThickness: 12 })
      .setOrigin(0.5)
      .setRotation(-0.04)
      .setShadow(6, 6, '#d0347f', 0, true, true)
      .setDepth(20);
    this.add
      .text(width / 2, height / 2 - 45, i === 0 ? 'PLAYER 1' : this.ai ? 'COM' : 'PLAYER 2', { fontFamily: FONT, fontSize: '24px', color: P_CSS[i], stroke: '#14081f', strokeThickness: 5 })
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
    const again = () => this.scene.restart({ chars: this.charIds, mode: this.mode });
    const change = () => this.scene.start('SelectScene', { mode: this.mode });
    const menu = () => this.scene.start('MenuScene');
    button(height / 2 + 30, 'Play again', again);
    button(height / 2 + 105, 'Change characters', change);
    button(height / 2 + 180, 'Main menu', menu);
    this.add
      .text(width / 2, height / 2 + 232, '(Enter: play again · Esc: change characters · M: main menu)', { fontSize: '16px', color: '#9aa4b8' })
      .setOrigin(0.5)
      .setDepth(21);
    this.input.keyboard.once('keydown-ENTER', again);
    this.input.keyboard.once('keydown-ESC', change);
    this.input.keyboard.once('keydown-M', menu);
  }

  update(time) {
    this.stage.update(time);
    const inputs = this.controls.read(time, this.fighters.map((f) => this.specialGate(f, time)));
    if (this.ai) inputs[1] = this.ai.read(this.p2, this.p1, time);
    this.inputs = inputs;
    const active = !this.over;
    if (!this.rewind) {
      this.p1.update(active ? inputs[0] : null, this.p2, time);
      this.p2.update(active ? inputs[1] : null, this.p1, time);
    }
    // Hết 6 giây mà chưa tua về chỗ đánh dấu thì Mandom tự tua
    if (!this.rewind && this.watchMark && time >= this.watchMark.until) this.rewindToMark(time);
    if (this.rewind) this.playRewind(time);
    else {
      this.updateProjectiles(time);
      this.syncSteps();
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
    const g = this.ui;
    g.clear();
    // Thanh máu khung nghiêng: viền mực, nền tím, vệt hồng chạy chậm phía sau, máu vàng (dưới 30% thì đỏ cam nhấp nháy).
    // Máu cạn dần từ giữa màn hình ra mép, mép ngoài là gốc.
    const bar = (hp, i) => {
      const right = i === 1;
      const X = (lx) => (right ? width - 40 - lx : 40 + lx); // lx: khoảng cách từ mép ngoài vào trong
      const quad = (a, b, y0, y1, color, alpha = 1) => {
        if (b <= a) return;
        const k = (y1 - y0) / HP_H; // giữ đúng độ nghiêng cho dải mỏng
        g.fillStyle(color, alpha);
        g.fillPoints(
          [{ x: X(a), y: y1 }, { x: X(b), y: y1 }, { x: X(b + SLANT * k), y: y0 }, { x: X(a + SLANT * k), y: y0 }],
          true,
        );
      };
      const y0 = HP_Y;
      const y1 = HP_Y + HP_H;
      // Bóng hồng lệch xuống, rồi khung mực
      g.fillStyle(PINK, 1);
      g.fillPoints([{ x: X(-6 + 6), y: y1 + 11 }, { x: X(HP_W + 6), y: y1 + 11 }, { x: X(HP_W + 6 + SLANT), y: y0 + 1 }, { x: X(-6 + SLANT + 6), y: y0 + 1 }], true);
      quad(-6, HP_W + 6, y0 - 6, y1 + 6, INK);
      quad(0, HP_W, y0, y1, 0x2a1640);
      const inner = HP_W - 4;
      // Vệt hồng: đuổi theo máu thật chậm lại; tua thời gian làm máu tăng thì vệt nhảy theo luôn
      let t = this.hpTrail[i];
      t = hp >= t ? hp : t - Math.max((t - hp) * 0.04, 0.15);
      this.hpTrail[i] = t;
      quad(2, 2 + (inner * t) / 100, y0 + 3, y1 - 3, 0xff6fb0, 0.9);
      const low = hp < 30;
      const col = low ? (Math.floor(now / 160) % 2 ? 0xff4a2a : 0xff8a3a) : GOLD;
      quad(2, 2 + (inner * hp) / 100, y0 + 3, y1 - 3, col);
      quad(2, 2 + (inner * hp) / 100, y0 + 3, y0 + 9, 0xffffff, 0.45); // vệt sáng trên
      quad(2, 2 + (inner * hp) / 100, y1 - 8, y1 - 3, low ? 0xb02a10 : 0xd89a1a, 0.9); // bóng dưới
      // Vạch chia mỗi 25% máu
      for (let q = 1; q < 4; q++) quad(2 + (inner * q) / 4 - 1.5, 2 + (inner * q) / 4 + 1.5, y0 + 3, y1 - 3, INK, 0.5);
      // Dấu tam giác màu người chơi ở mép ngoài (giống dấu trên đầu nhân vật)
      g.fillStyle(INK, 1);
      g.fillTriangle(X(-14), y0 - 4, X(14), y0 - 4, X(0), y0 + 18);
      g.fillStyle(P_COLORS[i], 1);
      g.fillTriangle(X(-9), y0 - 1, X(9), y0 - 1, X(0), y0 + 12);
    };
    // Thanh máu tính theo phần trăm máu tối đa (máu tối đa đổi theo Settings)
    bar((this.p1.hp / this.p1.maxHp) * 100, 0);
    bar((this.p2.hp / this.p2.maxHp) * 100, 1);

    // Thanh guard mảnh dưới chân nhân vật: chỉ hiện khi đang đỡ hoặc guard chưa đầy
    for (const f of this.fighters) {
      const broken = now < f.guardBrokenUntil;
      if (!f.guarding && !broken && f.guardPts >= f.guardMax) continue;
      const w = 70;
      const x = f.x - w / 2;
      const y = f.floorY + 10;
      const r = f.guardPts / f.guardMax;
      g.fillStyle(INK, 0.75);
      g.fillRect(x - 2, y - 2, w + 4, 9);
      if (broken) {
        g.fillStyle(0xff4a2a, Math.floor(now / 120) % 2 ? 0.9 : 0.4);
        g.fillRect(x, y, w, 5);
        continue;
      }
      const low = r < 0.3;
      g.fillStyle(low && Math.floor(now / 140) % 2 ? 0xff8a3a : 0x7fd8ff, 1);
      g.fillRect(x, y, w * r, 5);
    }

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
    // Nhiều phát trúng cùng lúc (Meteor Shower) thì chỉ hiện một chữ
    const now = this.time.now;
    if (target._pop === msg && now < target._popUntil) return;
    target._pop = msg;
    target._popUntil = now + 250;
    const p = target.head.position;
    const t = this.add.text(p.x, p.y - 40, msg, { fontSize: '26px', color, fontStyle: 'bold' }).setOrigin(0.5).setDepth(15);
    this.tweens.add({ targets: t, y: t.y - 40, alpha: 0, duration: 600, onComplete: () => t.destroy() });
  }
}
