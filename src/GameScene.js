import Phaser from 'phaser';
import { BASE_H, MAX_W, addFullscreenButton, onLayout, safePad } from './screen.js';
import { timeSkip } from './timeskip.js';
import Fighter, { STEP_CAT, segDist } from './Fighter.js';
import Controls from './Controls.js';
import { getCharacter } from './characters.js';
import ComAI from './ComAI.js';
import { loadSettings } from './settings.js';
import { StageRunner, getStage, pickStage } from './stages/index.js';
import { tinted } from './draw.js';
import { begin } from './figures/core.js';
import { useMesh } from './gfxmesh.js';
import { px } from './figures/props.js';
import { ITEMS } from './figures/stick/index.js';
import { PIT, FALL_Y } from './terrain.js';
import { giantCracks, hitBaton, meltNear, stepGiant } from './moves/westwood.js';
import { stepSale, placeTrap, drawField, drawTap, tapCharge, tapPulse } from './moves/sale.js';
import { drawCylinder } from './moves/ringo.js';
import { showReach } from './reach.js';
import { TUNE as RULES } from './rules.js';

const STEP_W = 36; // bậc sỏi Pebble Throw: rộng, dày
const STEP_H = 12;
const REWIND_MS = 6000; // Mandom quay lại bao xa
const HISTORY_MS = 12000; // lưu gấp đôi, để vừa tua xong vẫn còn đủ 6 giây mà tua tiếp
const REWIND_PLAY_MS = 1000; // cảnh tua ngược chiếu trong bao lâu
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
// Camera đi theo hai người, xa nhau thì lùi ra
const ZOOM_MAX = 0.95;
const CAM_BOTTOM = 860;
const CAM_TOP = -1000;
// Cảm giác trúng đòn: cả trận khựng lại một nhịp
const HITSTOP_LIGHT = 45;
const HITSTOP_HEAVY = 85;
const HITSTOP_PERFECT = 130;
const CLASH_CD_MS = 4000; // vừa CLASH xong thì bấy lâu sau mới CLASH lại được
const CLASH_MS = 80; // hai cú đấm ra gần như cùng lúc mà chạm nhau: CLASH
const EDGE = 24; // đạn và thiên thạch xuất hiện, khựng lại cách rìa map ít nhất bấy nhiêu (ngoài rìa thì camera không thấy)
const METEOR_TURN = 0.35; // thiên thạch đổi hướng tối đa mỗi khung hình (rad)
const CAM_TURN_MS = 850; // map xoay vì trọng lực đổi chiều trong bao lâu

// Màn đấu: 2 người que trên cùng một màn hình
export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.charIds = (data && data.chars) || ['westwood', 'sale'];
    this.mode = (data && data.mode) || 'pvp';
    this.stageId = data && data.stage;
  }

  // Mọi vật thể tạo trong fn thuộc lớp 'world' (camera trận đấu), 'ui' (đứng yên trên màn hình) hoặc 'bg' (nền xa)
  asLayer(name, fn) {
    const old = this.layer;
    this.layer = name;
    fn();
    this.layer = old;
  }

  setupCameras() {
    const { width, height } = this.scale;
    const cams = this.cameras;
    cams.main.setBackgroundColor('rgba(0,0,0,0)');
    this.uiCam = cams.add(0, 0, width, height);
    this.bgCam = cams.add(0, 0, width, height);
    cams.cameras.splice(cams.cameras.indexOf(this.bgCam), 1);
    cams.cameras.unshift(this.bgCam); // vẽ trước tiên
    const ids = { world: cams.main.id, ui: this.uiCam.id, bg: this.bgCam.id };
    const all = ids.world | ids.ui | ids.bg;
    this.layer = 'world';
    const assign = (obj) => (obj.cameraFilter = all & ~ids[this.layer]);
    this.events.on('addedtoscene', assign);
    this.events.once('shutdown', () => this.events.off('addedtoscene', assign));
  }

  create() {
    this.skipOn = false;
    this.setupCameras();
    this.pins = []; // chữ và nút bám mép màn hình, xem pin()
    this.now = 1000; // đồng hồ của trận: đứng lại khi tạm dừng, khựng vì trúng đòn hay thời gian ngưng đọng
    this.hold = 0; // còn khựng bao lâu (ms thật)
    this.stopped = null; // { text } khi thời gian ngưng đọng
    this.clashAt = 0;
    this.over = false;
    this.projectiles = [];
    this.warnings = [];
    this.steps = new Map(); // id viên sỏi -> thân vật lý bậc đứng
    this.projectileNo = 0;
    this.history = [];
    this.rewind = null;

    // Cài đặt: hệ số máu, sát thương, bật tắt cơ chế của map
    this.settings = loadSettings();

    // Sàn đấu và tường hai bên; nền vẽ theo màn đấu
    const def = getStage(pickStage(this.stageId));
    this.worldW = def.w;
    this.matter.world.setBounds(0, -1600, def.w, 1600 + PIT + 300, 100);
    this.matter.world.setGravity(0, 1.2);
    this.stage = new StageRunner(this, def, this.settings.gimmicks);
    this.terrain = this.stage.terrain;

    const chars = this.charIds.map(getCharacter);
    const [x1, x2] = def.spawns;
    this.p1 = new Fighter(this, x1, this.terrain.h(x1), P_COLORS[0], -1, 1, chars[0]);
    this.p2 = new Fighter(this, x2, this.terrain.h(x2), P_COLORS[1], -2, -1, chars[1]);
    this.fighters = [this.p1, this.p2];
    for (const f of this.fighters) {
      f.maxHp = Math.round(RULES.life.hp * this.settings.hpMul);
      f.hp = f.maxHp;
    }
    // Ai do máy điều khiển: PvP không ai, đấu máy thì người 2, COM VS COM thì cả hai
    this.ais = [this.mode === 'cvc' ? new ComAI() : null, this.mode !== 'pvp' ? new ComAI() : null];
    this.keepHistory = chars.some((c) => c.rewinds); // chỉ lưu khi có Mandom trong trận

    this.gfx = useMesh(this.add.graphics());
    this.fx = this.add.graphics().setDepth(4);
    this.layer = 'ui'; // từ đây tới hết create: nút bấm, thanh máu, chữ
    this.ui = this.add.graphics().setDepth(5);
    this.uiFx = this.add.graphics().setDepth(4);
    this.controls = new Controls(this, { touchPlayers: [0, 1].filter((i) => !this.ais[i]) });

    // Băng tên nghiêng dưới thanh máu: tên nhân vật vàng, tên Stand theo màu Stand
    this.hpTrail = [100, 100]; // vệt hồng chạy chậm phía sau, cho thấy vừa mất bao nhiêu máu
    chars.forEach((ch, i) => {
      const right = i === 1;
      const name = this.add
        .text(0, HP_Y + HP_H + 20, ch.name.toUpperCase(), { fontFamily: FONT, fontSize: '22px', color: '#ffd84a', stroke: '#14081f', strokeThickness: 6 })
        .setOrigin(right ? 1 : 0, 0.5).setRotation(right ? 0.03 : -0.03).setDepth(6)
        .setShadow(3, 3, '#d0347f', 0, true, true);
      const stand = this.add
        .text(0, HP_Y + HP_H + 22, ch.stand, { fontFamily: FONT, fontSize: '15px', color: '#' + ch.standColor.toString(16).padStart(6, '0'), stroke: '#14081f', strokeThickness: 4 })
        .setOrigin(right ? 1 : 0, 0.5).setDepth(6);
      this.pin(name, i, 52);
      this.pin(stand, i, 52 + name.width + 12);
    });
    this.spText = [
      this.add.text(0, 108, '', { fontFamily: FONT, fontSize: '15px', color: '#e8dcff', stroke: '#14081f', strokeThickness: 4 }).setDepth(5),
      this.add.text(0, 108, '', { fontFamily: FONT, fontSize: '15px', color: '#e8dcff', stroke: '#14081f', strokeThickness: 4 }).setOrigin(1, 0).setDepth(5),
    ];
    this.spText.forEach((t, i) => this.pin(t, i, 40));
    // Số trên ô chiêu (drawSlots xếp chỗ mỗi khung)
    this.slotText = chars.map((ch) =>
      ch.specials.map((_, k) => this.add.text(0, 0, String(k + 1), { fontFamily: FONT, fontSize: '20px', color: '#14081f' }).setOrigin(0.5).setDepth(6)),
    );
    this.fpsText = this.add.text(0, 24, '', { fontSize: '16px', color: '#9aa4b8' }).setOrigin(0.5, 0).setDepth(5);
    this.pin(this.fpsText, 0.5, 0);
    for (const o of addFullscreenButton(this, 0, 72)) this.pin(o, 0.5, 44);
    for (const o of this.addPauseButton(0, 72)) this.pin(o, 0.5, this.scale.fullscreen.available ? -44 : 0);
    onLayout(this, () => this.layoutUi());
    this.showStageName(def);
    this.layer = 'world';
    this.cam = null;
    this.camTurn = null;
    this.updateCamera(0);

    // Phát hiện cú đấm trúng
    // (cả lúc mới chạm và lúc đang chạm, để đấm liên tiếp vẫn tính từng cú)
    const onCollide = (event) => {
      for (const pair of event.pairs) {
        this.checkHit(pair.bodyA, pair.bodyB);
        this.checkHit(pair.bodyB, pair.bodyA);
        this.checkSlam(pair.bodyA, pair.bodyB, pair.collision.normal);
        this.checkSlam(pair.bodyB, pair.bodyA, pair.collision.normal);
      }
    };
    this.matter.world.on('collisionstart', onCollide);
    this.matter.world.on('collisionactive', onCollide);
  }

  // ---------- Xếp chỗ theo bề rộng màn hình ----------
  // side: 0 mép trái, 1 mép phải (d = cách mép), 0.5 giữa màn hình (d = lệch)
  pin(obj, side, d) {
    this.pins = this.pins.filter((p) => p.obj.active); // bỏ chữ đã tắt
    this.pins.push({ obj, side, d });
    if (this.uiL !== undefined) this.placePin(this.pins[this.pins.length - 1]);
    return obj;
  }

  placePin({ obj, side, d }) {
    obj.x = side === 0 ? this.uiL + d : side === 1 ? this.uiR - d : this.scale.width / 2 + d;
  }

  layoutUi() {
    const pad = safePad(this.scale);
    this.uiL = pad.left;
    this.uiR = this.scale.width - pad.right;
    for (const p of this.pins) this.placePin(p);
    this.controls.layout();
    // Đang tạm dừng thì update không chạy: tự vẽ lại một lần cho khớp cỡ mới
    if (this.scene.isPaused()) {
      this.updateCamera(0);
      this.drawAll(this.now);
    }
  }

  // ---------- Tạm dừng ----------
  addPauseButton(x, y) {
    const g = this.add.graphics({ x, y }).setDepth(30);
    g.fillStyle(INK, 1);
    g.fillRoundedRect(-17, -19, 14, 38, 4);
    g.fillRoundedRect(3, -19, 14, 38, 4);
    g.fillStyle(GOLD, 1);
    g.fillRoundedRect(-14, -16, 8, 32, 2);
    g.fillRoundedRect(6, -16, 8, 32, 2);
    const zone = this.add.zone(x, y, 72, 64).setDepth(30).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', (ptr, lx, ly, ev) => {
      ev.stopPropagation();
      this.pauseGame();
    });
    this.input.keyboard.on('keydown-P', () => this.pauseGame());
    this.input.keyboard.on('keydown-ESC', () => this.pauseGame());
    // Chuyển sang app khác, tắt màn hình: tự tạm dừng
    const hidden = () => this.pauseGame();
    this.game.events.on('hidden', hidden);
    this.events.once('shutdown', () => this.game.events.off('hidden', hidden));
    // Phím nhả ra lúc đang dừng thì game không biết: xóa hết trạng thái phím khi chơi tiếp
    this.events.on('resume', this.onResume, this);
    this.events.once('shutdown', () => this.events.off('resume', this.onResume, this));
    return [g, zone];
  }

  onResume() {
    this.input.keyboard.resetKeys();
    this.controls.reset();
  }

  pauseGame() {
    if (this.over || this.scene.isPaused()) return;
    this.scene.pause();
    this.scene.launch('PauseScene', { chars: this.charIds, mode: this.mode, stage: this.stageId, stageName: this.stage.def.name, tip: this.stage.gimmick ? this.stage.def.tip : '' });
  }

  // ---------- Khựng, ngưng đọng thời gian ----------
  hitstop(ms) {
    if (!this.stopped) this.hold = Math.max(this.hold, ms);
  }

  // DIO: thời gian ngưng đọng, không ai cử động được
  timeStop(ms, text) {
    if (this.over || this.rewind) return;
    this.stopped = { total: ms };
    this.hold = ms;
    this.banner(text, '#fff0a0');
  }

  syncWorld() {
    const run = this.hold <= 0 && !this.rewind;
    if (run === this.matter.world.enabled) return;
    if (run) this.matter.world.resume();
    else this.matter.world.pause();
  }

  // ---------- Camera ----------
  // Trọng lực đổi chiều: cả trận vừa xoay theo phép T (stages/cmoon.js). Camera xoay bù để hình trên màn chưa đổi,
  // rồi updateCamera trả dần về thẳng, nên người xem thấy cả map xoay.
  turnCamera(T) {
    if (!this.cam) return;
    const from = T.p(this.camView.x, this.camView.y);
    this.camTurn = { t: 0, ...from, rot: this.cameras.main.rotation - T.a };
    Object.assign(this.cam, T.p(this.cam.x, this.cam.y));
  }

  updateCamera(dt) {
    const { width, height } = this.scale;
    const [a, b] = this.fighters.map((f) => ({ x: f.x, y: Math.min(f.torso.position.y, 800) }));
    const dx = Math.abs(a.x - b.x) + 560;
    const eye = this.stage.focusY; // map có chuyện cần thấy ở trên cao (Toyohiro bắn dây): lùi camera cho lọt vào khung
    const top = Math.min(a.y, b.y, eye ?? Infinity);
    const dy = Math.max(a.y, b.y) - top + 430;
    const { viewW = this.worldW, camTop = CAM_TOP } = this.stage;
    const min = Phaser.Math.Clamp(width / viewW, 0.5, ZOOM_MAX); // map hẹp hơn màn hình thì lộ phần ngoài sân (stages/index.js)
    const zoom = Phaser.Math.Clamp(Math.min(width / dx, height / dy), min, ZOOM_MAX);
    const want = this.stage.camera ?? { x: (a.x + b.x) / 2, y: (Math.max(a.y, b.y) + top) / 2 - 20, zoom };
    if (!this.cam || want.cut) this.cam = { x: want.x, y: want.y, zoom: want.zoom };
    const k = 1 - Math.exp(-dt / 130);
    for (const q of ['x', 'y', 'zoom']) this.cam[q] += (want[q] - this.cam[q]) * k;
    const c = this.cam;
    const hw = width / 2 / c.zoom;
    const hh = height / 2 / c.zoom;
    let x = hw * 2 >= this.worldW ? this.worldW / 2 : Phaser.Math.Clamp(c.x, hw, this.worldW - hw);
    let y = Phaser.Math.Clamp(c.y, camTop + hh, CAM_BOTTOM - hh);
    const cam = this.cameras.main;
    let rot = 0;
    const turn = this.camTurn;
    if (turn) {
      turn.t += dt;
      const e = Phaser.Math.Easing.Cubic.InOut(Math.min(1, turn.t / CAM_TURN_MS));
      x = turn.x + (x - turn.x) * e;
      y = turn.y + (y - turn.y) * e;
      rot = turn.rot * (1 - e);
      if (turn.t >= CAM_TURN_MS) this.camTurn = null;
    }
    this.camView = { x, y };
    cam.setRotation(rot);
    cam.setZoom(c.zoom);
    cam.centerOn(x, y);
    if (this.stage.def.box) this.stage.placeBox(x, y);
    else this.stage.parallax(x / this.worldW, Phaser.Math.Clamp((y + 100) / 600, 0, 1));
  }

  // ---------- Chữ và hiệu ứng ----------
  showStageName(def) {
    const { width, height } = this.scale;
    const t1 = this.add.text(width / 2, height / 2 - 120, def.name, { fontFamily: FONT, fontSize: '52px', color: '#ffd84a', stroke: '#14081f', strokeThickness: 10 }).setOrigin(0.5).setRotation(-0.03).setDepth(14).setShadow(5, 5, '#d0347f', 0, true, true);
    const t2 = this.add.text(width / 2, height / 2 - 70, this.stage.gimmick ? def.tip : def.part, { fontFamily: FONT, fontSize: '21px', color: '#ffffff', stroke: '#14081f', strokeThickness: 5 }).setOrigin(0.5).setDepth(14);
    this.pin(t1, 0.5, 0);
    this.pin(t2, 0.5, 0);
    this.tweens.add({ targets: [t1, t2], alpha: 0, delay: 2600, duration: 500, onComplete: () => (t1.destroy(), t2.destroy()) });
  }

  // Dòng chữ lớn báo cơ chế của màn sắp xảy ra
  banner(text, color) {
    if (this._banner) this._banner.destroy();
    this.asLayer('ui', () => {
      const t = this.add.text(this.scale.width / 2, 168, text, { fontFamily: FONT, fontSize: '38px', color, stroke: '#14081f', strokeThickness: 9 }).setOrigin(0.5).setRotation(-0.03).setDepth(14).setScale(1.5);
      this._banner = t;
      this.pin(t, 0.5, 0);
      this.tweens.add({ targets: t, scale: 1, duration: 180, ease: 'Back.easeOut' });
      this.tweens.add({ targets: t, alpha: 0, delay: 1500, duration: 300, onComplete: () => {
        t.destroy();
        if (this._banner === t) this._banner = null;
      } });
    });
  }

  // Làn bụi nhỏ khi lao tới, trèo mép
  puff(x, y) {
    for (let i = 0; i < 4; i++) {
      const c = this.add.ellipse(x + (i - 1.5) * 13, y, 18, 10, 0xffffff, 0.5).setDepth(2);
      this.tweens.add({ targets: c, scale: 2, alpha: 0, y: y + 8, duration: 260, onComplete: () => c.destroy() });
    }
  }

  // Sóng xung kích của đòn nặng (Kinetic Punch, Baton Strike). fist: { x, y, from } chỗ chạm và hướng đánh. Hai vòng dẹt vuông góc hướng đấm toả ra, tia sáng bắn tới trước
  shock(fist, size, tint = 0x4dff7a) {
    const a = Math.atan2(fist.y - fist.from.y, fist.x - fist.from.x);
    const { x, y } = fist;
    for (const [i, color] of [0xffffff, tint].entries()) {
      const c = this.add.ellipse(x + Math.cos(a) * i * 16, y + Math.sin(a) * i * 16, 18, 52).setStrokeStyle(5 - i * 2, color, 0.9).setRotation(a).setScale(0.4 * size).setDepth(7);
      this.tweens.add({ targets: c, scaleX: 1.5 * size, scaleY: 2 * size, x: c.x + Math.cos(a) * 26 * size, y: c.y + Math.sin(a) * 26 * size, alpha: 0, duration: 230 + i * 70, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
    }
    for (let i = 0; i < 7; i++) {
      const b = a + (i / 6 - 0.5) * 1.7;
      const c = this.add.rectangle(x + Math.cos(b) * 14, y + Math.sin(b) * 14, 24 * size, 4, i % 2 ? tint : 0xffffff, 0.95).setRotation(b).setDepth(7);
      const d = (46 + Math.random() * 34) * size;
      this.tweens.add({ targets: c, x: x + Math.cos(b) * d, y: y + Math.sin(b) * d, scaleX: 0.2, alpha: 0, duration: 190 + Math.random() * 90, ease: 'Quad.easeOut', onComplete: () => c.destroy() });
    }
  }

  // Vệt gió phía sau người đang bị đánh bay
  streak(x, y, v) {
    const a = Math.atan2(v.y, v.x);
    const off = (Math.random() - 0.5) * 90;
    const c = this.add.rectangle(x - Math.cos(a) * 40 - Math.sin(a) * off, y - Math.sin(a) * 40 + Math.cos(a) * off, 46, 3, 0xffffff, 0.55).setRotation(a).setDepth(2);
    this.tweens.add({ targets: c, scaleX: 0.2, alpha: 0, x: c.x - Math.cos(a) * 26, y: c.y - Math.sin(a) * 26, duration: 220, onComplete: () => c.destroy() });
  }

  // ---------- Cơ chế của màn đấu tác động lên người ----------
  // o: { damage, vx, vy, text, color, dir, force, big, stun }. Trả về true nếu trúng.
  hazard(f, o) {
    if (this.over || f.hp <= 0) return false;
    const now = this.now;
    if (now < f.iframeUntil && !o.force) return false;
    let damage = Math.max(1, Math.round(o.damage * this.settings.dmgMul));
    f.hurt(damage, o.vx, o.vy, now, o);
    if (o.text) this.popText(f, o.text, o.color || '#ffffff');
    this.burst(f.x, f.torso.position.y, o.big ? 30 : 18, 0xffffff);
    this.cameras.main.shake(o.big ? 160 : 90, o.big ? 0.01 : 0.005);
    this.hitstop(o.big ? HITSTOP_HEAVY : HITSTOP_LIGHT);
    if (f.hp <= 0) this.endMatch(f === this.p1 ? this.p2 : this.p1);
    return true;
  }

  // Mất máu từ từ (già đi), không đánh gục được ai
  drain(f, n) {
    if (!this.over) f.hp = Math.max(1, f.hp - n);
  }

  heal(f, n) {
    if (this.over) return;
    f.hp = Math.min(f.maxHp, f.hp + n);
    this.popText(f, '+' + n + ' HP', '#8aff9a');
    this.burst(f.x, f.torso.position.y, 20, 0x8aff9a);
  }

  // Chariot Requiem: hai linh hồn đổi xác (stages/requiem.js). Máu ở lại với cơ thể; Stand và bộ chiêu đi theo người chơi
  soulSwap(text) {
    if (this.over || this.rewind) return;
    const [a, b] = this.fighters;
    for (const f of this.fighters) f.calm();
    a.swapBody(b);
    this.hpTrail.reverse();
    for (const f of this.fighters) {
      f.iframeUntil = Math.max(f.iframeUntil, this.now + 400);
      this.popText(f, text, '#c8a0ff');
      this.burst(f.x, f.torso.position.y, 30, 0xa86aff);
    }
    this.uiFlash(0xc8a0ff);
  }

  uiFlash(color) {
    this.asLayer('ui', () => {
      const r = this.add.rectangle(0, 0, MAX_W, BASE_H, color, 0.5).setOrigin(0).setDepth(3);
      this.tweens.add({ targets: r, alpha: 0, duration: 260, onComplete: () => r.destroy() });
    });
  }

  // Đang bay văng mà đập mạnh vào tường, vách hay mặt đất: mất thêm chút máu và nảy lại
  checkSlam(part, wall, normal) {
    const f = part.fighter;
    if (!f || !wall.isStatic || wall.fighter || this.over || (part !== f.torso && part !== f.head)) return;
    if (this.now < f.slamFrom || this.now > f.slamUntil || !f.isStunned(this.now)) return;
    const v = f.torso.velocity;
    if (Math.abs(v.x * normal.x + v.y * normal.y) < RULES.life.slamSpeed) return;
    f.slamUntil = 0;
    const side = Math.abs(normal.x) > 0.7;
    f.hp = Math.max(0, f.hp - Math.round(RULES.life.slamDamage * this.settings.dmgMul));
    f.flashUntil = this.now + 120;
    this.slamFx = { f, vx: side ? -v.x * 0.45 : v.x * 0.7, vy: side ? Math.min(v.y, -5) : -Math.abs(v.y) * 0.45 }; // nảy lại ở khung sau (đang giữa bước vật lý)
    this.popText(f, 'SLAM!', '#ffb04a');
    this.burst(part.position.x, part.position.y, 24, 0xffe0a0);
    this.cameras.main.shake(150, 0.011);
    this.hitstop(HITSTOP_HEAVY);
    if (f.hp <= 0) this.endMatch(f === this.p1 ? this.p2 : this.p1);
  }

  get fallDamage() {
    return Math.round(RULES.life.fallDamage * this.settings.dmgMul);
  }

  // Rớt xuống vực: mất máu, rơi lại từ trên trời xuống chỗ an toàn
  checkFalls() {
    for (const f of this.fighters) {
      if (f.torso.position.y < FALL_Y + 60) continue;
      f.releaseGrip();
      if (f.heldBy) f.heldBy.releaseGrip();
      if (f.frozenUntil) f.unfreeze(this.now);
      const x = this.terrain.safeX(Phaser.Math.Clamp(f.x, 120, this.worldW - 120));
      f.shift(x - f.x, this.terrain.h(x) - 430 - f.torso.position.y, true);
      f.launch(0, 2);
      if (this.over) continue;
      f.hp = Math.max(0, f.hp - this.fallDamage);
      f.flashUntil = this.now + 200;
      f.stunUntil = this.now + 350;
      f.slamUntil = 0;
      this.popText(f, 'OUT!', '#ff7a5a');
      this.cameras.main.shake(160, 0.01);
      if (f.hp <= 0) {
        f.stunUntil = Infinity;
        this.endMatch(f === this.p1 ? this.p2 : this.p1);
      }
    }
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
    const now = this.now;
    const atk = attacker.attack;
    if (!atk || a !== atk.fist || now < atk.start || now >= atk.until) return;

    atk.until = 0; // mỗi cú đấm chỉ trúng một lần
    this.applyHit(attacker, target, atk, now);
  }

  // Hai cú đấm ra gần như cùng lúc, mặt đối mặt: CLASH, cả hai bật ra không ai mất máu
  clash(attacker, target, atk, now) {
    const o = target.attack;
    if (now < this.clashAt || !atk.basic || atk.no === undefined || !o || !o.basic || o.until <= now) return false;
    if (Math.abs((atk.start ?? 0) - o.start) > CLASH_MS || attacker.face !== -target.face) return false;
    this.clashAt = now + CLASH_CD_MS;
    for (const f of [attacker, target]) {
      f.attack = null;
      f.staggerUntil = now + 160;
      f.cooldownUntil = now + 160;
      f.launch(-f.face * 9, -2);
    }
    const x = (attacker.x + target.x) / 2;
    const y = (attacker.torso.position.y + target.torso.position.y) / 2 - 20;
    this.burst(x, y, 34, 0xffffff);
    this.burst(x, y, 20, GOLD);
    this.popText(attacker, 'CLASH!', '#ffffff');
    this.cameras.main.shake(140, 0.008);
    this.hitstop(HITSTOP_PERFECT);
    return true;
  }

  // Trả về kết quả của takeHit
  applyHit(attacker, target, atk, now) {
    if (this.clash(attacker, target, atk, now)) return {};
    if (target.mods.shield && attacker !== target && now >= target.iframeUntil) {
      // Đứng trong ánh sáng Love Train: tai ương bị đẩy ngược về phía kẻ đánh
      if (atk.onHit) atk.onHit(target, now);
      this.popText(target, 'REDIRECTED!', '#fff6b0');
      this.hazard(attacker, { damage: Math.max(3, atk.damage / 2), vx: (Math.sign(attacker.x - target.x) || 1) * 10, vy: -8, text: 'MISFORTUNE!', color: '#ff9ad0' });
      return { redirected: true };
    }
    // Hệ số sát thương trong Settings (bản sao để không đổi số liệu gốc của chiêu)
    const mul = this.settings.dmgMul;
    if (mul !== 1) atk = { ...atk, damage: Math.max(1, Math.round(atk.damage * mul)) };
    const res = target.takeHit(attacker, atk, now);
    if (res.iframe) return res; // đang trong cảnh Chariot Requiem: miễn đòn
    {
      this.cameras.main.shake(atk.light ? 50 : atk.special ? 160 : 110, atk.light ? 0.003 : atk.special ? 0.01 : 0.007);
      this.hitstop(atk.light ? HITSTOP_LIGHT : HITSTOP_HEAVY);
      if (!atk.light) this.impactLines(target, atk);
      if (atk.onHit && !res.firm) atk.onHit(target, now); // Ringo đang chịu đòn (True Man's World): không bị túm, không bị khóa
    }
    if (target.hp <= 0 && !this.over) this.endMatch(attacker);
    return res;
  }

  // Vạch tỏa ra kiểu truyện tranh ở chỗ trúng đòn mạnh
  impactLines(target, atk) {
    const g = this.add.graphics().setDepth(7);
    const { x, y } = target.torso.position;
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + Math.random() * 0.4;
      const r0 = 26 + Math.random() * 14;
      const r1 = r0 + 34 + Math.random() * (atk.special ? 70 : 38);
      const px = -Math.sin(a) * 5;
      const py = Math.cos(a) * 5;
      g.fillStyle(i % 3 ? 0xffffff : GOLD, 0.95);
      g.fillTriangle(x + Math.cos(a) * r0 + px, y - 20 + Math.sin(a) * r0 + py, x + Math.cos(a) * r0 - px, y - 20 + Math.sin(a) * r0 - py, x + Math.cos(a) * r1, y - 20 + Math.sin(a) * r1);
    }
    this.tweens.add({ targets: g, alpha: 0, duration: 200, onComplete: () => g.destroy() });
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
      if (now < atk.start || atk.call) continue; // còn đang lấy đà, hay đang gọi thiên thạch
      if (atk.baton) {
        hitBaton(this, f, now);
        continue;
      }
      if (atk.rush) {
        // Cell Lock: thân hoặc tay chạm đối thủ (hay Stand của họ) là khóa được
        const target = f.opponent;
        const T = f.torso.position;
        const pts = [[26, -22], [52, -22], [26, 14]].map(([x, y]) => ({ x: T.x + f.face * x, y: T.y + y }));
        for (const a of pts) showReach(this, { c: [a.x, a.y, 30], k: 'hit' });
        const touched = pts.map((a) => target.standTouch(a.x, a.y, 14, now)).find(Boolean);
        const body = [target.head, target.torso, target.uLegL, target.uLegR].map((b) => b.position);
        if (!touched && !body.some((b) => pts.some((a) => Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y) < 30))) continue;
        if (now < target.iframeUntil) continue;
        if (touched) this.hitStand(target, touched, now);
        f.attack = null;
        f.busyUntil = now;
        f.cooldownUntil = now + 250;
        this.applyHit(f, target, atk, now);
        continue;
      }
      if (!atk.melee) {
        if (atk.fist) showReach(this, { body: atk.fist, k: 'hit' }); // tự đấm: cẳng tay chạm khối người đối thủ là trúng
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
      if (atk.spent) continue; // Kinetic Punch: đã chặn vật bay hay đặt bẫy rồi, một cú một tác dụng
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
      // Cả đoạn Stand vừa lao qua, để cú đấm xa không vọt qua người đứng gần
      for (const t of [0, 0.5]) arm.push({ x: fist.from.x + (fist.shoulder.x - fist.from.x) * t, y: fist.from.y + (fist.shoulder.y - fist.from.y) * t });
      for (const a of arm) showReach(this, { c: [a.x, a.y, 28], k: 'hit' });
      if (atk.kinetic && this.punchShots(f, arm, atk, now)) {
        this.shock(fist, 1.15);
        continue;
      }
      const touched = arm.map((a) => target.standTouch(a.x, a.y, 10, now)).find(Boolean);
      const body = [target.head, target.torso, target.uArmL, target.uArmR, target.uLegL, target.uLegR].map((b) => b.position);
      body.push(target.pose().neck);
      const hit = touched || body.some(
        (b) => arm.some((a) => Phaser.Math.Distance.Between(a.x, a.y, b.x, b.y) < 28),
      );
      if (atk.kinetic && !atk.boom && (hit || fist.ext >= 0.95)) {
        // Sóng xung kích ở nắm đấm: đấm trượt thì nhỏ, trúng người hay mặt phẳng thì to
        atk.boom = true;
        this.shock(fist, hit ? 1.5 : atk.spot ? 1.15 : 0.7);
        if (atk.spot && !hit) {
          this.puff(fist.x, fist.y - 2);
          this.cameras.main.shake(70, 0.004);
        }
      }
      if (!hit) {
        if (atk.kinetic) placeTrap(f, fist, atk, now);
        continue;
      }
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

  // Cú đầu ghim đạn lại, các cú sau nạp lực, đủ lực thì đạn bay vào đối thủ
  // arm: các điểm dọc cánh tay đang đấm; xét cả đoạn vật vừa bay trong khung này. Trả về true nếu cú đấm trúng một vật
  punchShots(f, arm, atk, now) {
    const k = f.char.pinShots;
    let p = null;
    let best = Infinity;
    for (const q of this.projectiles) {
      if (q.dead || q.kind === 'pebble' || this.ownLoose(f, q)) continue;
      const d = Math.min(...arm.map((a) => segDist(q.fromX ?? q.x, q.fromY ?? q.y, q.x, q.y, a.x, a.y, a.x, a.y))) - q.r;
      if (d <= 22 && d < best) {
        best = d;
        p = q;
      }
    }
    if (!p) return false;
    atk.spent = true;
    if (!p.pinned) {
      this.pinProjectile(p, f, now, k.hold, 0);
      this.burst(p.x, p.y, Math.min(p.r, 60) + 8, 0x4dff7a);
      this.popText(f, 'LOCK!', '#4dff7a');
      return true;
    }
    p.pinUntil = Math.max(p.pinUntil, now + k.hold);
    p.energy += 1;
    if (p.energy >= (p.need ?? k.hits)) this.firePinned(p, f);
    return true;
  }

  // Thả vật đang bị ghim: bay thẳng vào đối thủ với lực đã nạp (Kinetic Punch đấm vào, hoặc nội tại gõ đủ 1 giây)
  firePinned(p, f) {
    const k = f.char.pinShots;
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
    if (p.owner?.kw?.shot === p.id) p.owner.kw.shot = 0;
    p.owner = f;
    p.pinned = true;
    p.falling = false;
    p.energy = energy;
    p.tapMs = 0;
    p.fade = 1;
    p.struck = false; // Giant Meteor đã quét trúng một lần: bắn lại thì trúng được lần nữa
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
    if (h.length && now - h[h.length - 1].v < SNAP_MS) return;
    h.push({
      t: now,
      v: now, // thời điểm trên dòng thời gian của trận, dời đi sau mỗi lần tua (t giữ nguyên vì các mốc giờ trong bản lưu tính theo nó)
      fighters: this.fighters.map((f) => f.snapshot()),
      projectiles: this.projectiles.map((p) => ({ ...p })),
      warnings: this.warnings.map((w) => ({ ...w })),
      stage: this.stage.save(),
    });
    while (h.length > 1 && h[1].v <= now - HISTORY_MS) h.shift();
  }

  restore(snap, now) {
    const shift = now - snap.t;
    this.fighters.forEach((f, i) => f.restore(snap.fighters[i], shift));
    this.projectiles = snap.projectiles.map((p) => ({ ...p, holdUntil: p.holdUntil ? p.holdUntil + shift : 0, pinUntil: (p.pinUntil || 0) + shift, tapAt: p.tapAt ? p.tapAt + shift : 0 }));
    this.warnings = snap.warnings.map((w) => ({ ...w, until: w.until + shift }));
    this.stage.load(snap.stage); // cơ chế của màn cũng quay lại 6 giây trước
  }

  // Bản lưu đúng 6 giây trước (chưa đủ 6 giây thì bản sớm nhất)
  rewindFrom(now) {
    let i = this.history.length - 1;
    while (i > 0 && this.history[i].v > now - REWIND_MS) i -= 1;
    return Math.max(0, i);
  }

  // Tua về đúng 6 giây trước
  startRewind(owner, now) {
    if (this.over || this.rewind || !this.history.length) return;
    const from = this.rewindFrom(now);
    this.rewind = { owner, start: now, special: owner.special, from, snaps: this.history.slice(from), tick: 0 };
    this.syncWorld();
  }

  playRewind(now) {
    const { owner, start, special, from } = this.rewind;
    const h = this.rewind.snaps;
    const t = Math.min(1, (now - start) / REWIND_PLAY_MS);
    this.restore(h[Math.round((h.length - 1) * (1 - t))], now);
    // Người dùng Mandom giữ chiêu tua lại đang chọn và phải hồi chiêu lại, nếu không sẽ tua lại mãi
    owner.special = special;
    owner.startCooldown(now);
    owner.standUntil = Math.max(owner.standUntil, now + 400);
    const tick = Math.floor(t * 6);
    if (tick !== this.rewind.tick && t < 1) {
      this.rewind.tick = tick;
      this.cameras.main.shake(60, 0.004); // mỗi giây lùi lại, kim giật một nấc
    }
    if (t < 1) return;
    this.rewind = null;
    // Đồng hồ dừng cứng: khựng cả trận một nhịp
    this.uiFlash(0xd0202c);
    this.cameras.main.shake(200, 0.012);
    this.hitstop(HITSTOP_PERFECT);
    // Giữ phần lịch sử trước chỗ vừa tua về, dời cho liền với hiện tại: tua lần nữa vẫn đủ 6 giây
    this.history.length = from + 1;
    const gap = now - h[0].v;
    for (const snap of this.history) snap.v += gap;
    this.syncWorld();
  }

  // Màn hình ngả đỏ, đồng hồ của Ringo hiện thật to: mỗi giây lùi lại kim giật ngược một nấc rồi khựng
  drawRewind(now) {
    const g = this.uiFx;
    const { width, height } = this.scale;
    const t = Math.min(1, (now - this.rewind.start) / REWIND_PLAY_MS);
    const n = Math.floor(t * 6);
    const k = Math.min(1, (t * 6 - n) / 0.4); // nấc này đi được bao nhiêu
    const jerk = t >= 1 ? 0 : 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2; // vọt quá một chút rồi về
    const hit = t >= 1 ? 1 : 1 - k; // vừa giật: cả màn đỏ gắt lên
    const show = Math.min(1, t / 0.08);
    g.fillStyle(0xb00a18, (0.5 + 0.2 * hit) * show);
    g.fillRect(0, 0, width, height);
    // Bốn mép tối lại, dồn mắt vào đồng hồ
    for (let i = 0; i < 5; i++) {
      const s = 34 * (5 - i);
      g.fillStyle(0x1a0206, 0.13 * show);
      g.fillRect(0, 0, width, s);
      g.fillRect(0, height - s, width, s);
      g.fillRect(0, 0, s * 1.4, height);
      g.fillRect(width - s * 1.4, 0, s * 1.4, height);
    }
    const x = width / 2;
    const y = height * 0.46;
    // Vạch nêm quanh đồng hồ, giật ngược theo kim
    const turn = (-(n + jerk) * Math.PI) / 6;
    for (let i = 0; i < 24; i++) {
      const a = turn + (i * Math.PI) / 12;
      const r0 = 190 + 12 * hit;
      const r1 = r0 + (i % 2 ? 40 : 110);
      const w = i % 2 ? 0.018 : 0.034;
      g.fillStyle(i % 2 ? 0xff6a5a : 0xffe0d4, 0.85 * show);
      g.fillTriangle(x + Math.cos(a - w) * r1, y + Math.sin(a - w) * r1, x + Math.cos(a + w) * r1, y + Math.sin(a + w) * r1, x + Math.cos(a) * r0, y + Math.sin(a) * r0);
    }
    g.fillStyle(0x1a0206, 0.7 * show);
    g.fillCircle(x + 8, y + 10, 178);
    const scale = (40 + 2.4 * hit) * (1.5 - 0.5 * show); // mặt đồng hồ bán kính 4
    begin(g, x, 1);
    ITEMS.ringo.wristWatch(px({ x, y }, 0, scale), turn, false);
  }

  // ---------- Đạn và thiên thạch ----------
  spawnProjectile(p) {
    const proj = { gravity: 0, ...p, id: ++this.projectileNo, dead: false };
    proj.x = this.insideX(proj.x);
    if (proj.stopAt && proj.stopAt.x !== this.insideX(proj.stopAt.x)) {
      // Chỗ khựng nằm ngoài rìa map: kéo vào trong, bay thẳng tới đó
      proj.stopAt = { ...proj.stopAt, x: this.insideX(proj.stopAt.x) };
      const dx = proj.stopAt.x - proj.x;
      const dy = proj.stopAt.y - proj.y;
      const k = Math.hypot(proj.vx, proj.vy) / (Math.hypot(dx, dy) || 1);
      proj.vx = dx * k;
      proj.vy = dy * k;
    }
    this.projectiles.push(proj);
    return proj;
  }

  insideX(x) {
    return Phaser.Math.Clamp(x, EDGE, this.worldW - EDGE);
  }

  // Thiên thạch Planet Waves (giống truyện): Westwood hút thiên thạch về chính mình, đối thủ đứng chắn giữa đường
  // thì lãnh đòn. Đường bay: từ trời phía bên kia đối thủ lượn xuống, đúng `frames` khung hình thì đi qua điểm
  // (ax, ay) trên người đối thủ, rồi lao thẳng về Westwood và tan biến sát người hắn (miễn nhiễm thiên thạch).
  // Đối thủ đứng gần rìa map: đường bay gập vào trong map, thiên thạch lao từ trên cao xuống nên vẫn thấy được.
  pullMeteor(owner, ax, ay, frames, opts) {
    const speed = opts.speed ?? 11;
    ax = this.insideX(ax);
    const top = Math.min(0, ay - 560); // người đứng trên cao thì thiên thạch xuất phát cao hơn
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
    const cx = this.insideX(ax - ux * k);
    const far = ax + side * (opts.spread ?? 220);
    const x0 = this.insideX(2 * this.insideX(far) - far); // vượt rìa bao nhiêu thì gập vào bấy nhiêu
    this.spawnProjectile({
      kind: 'meteor',
      owner,
      pull: true,
      frame: 0,
      frames,
      speed,
      // Điểm xuất phát trên trời phía bên kia đối thủ, điểm điều khiển nằm trước điểm nhắm (không thấp hơn nó)
      x0,
      cx,
      cy: Math.min(ay - uy * k, ay - Math.sqrt(Math.max(0, k * k - (ax - cx) ** 2 - (uy * k) ** 2))),
      ax,
      ay,
      x: x0,
      vx: 0,
      vy: 0,
      seed: Math.random() * 1000,
      ...opts,
      y0: (opts.y0 ?? -80) + top,
      y: (opts.y0 ?? -80) + top,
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
    if (p.frame > p.frames + 300) return true; // bình thường thì đã tan từ trước (meltNear)
    const s = Math.min(p.speed, d);
    // Vòng dần về phía Westwood chứ không bẻ góc đột ngột
    const from = Math.atan2(p.vy, p.vx);
    const turn = Phaser.Math.Angle.Wrap(Math.atan2(dy, dx) - from);
    const a = from + Phaser.Math.Clamp(turn, -METEOR_TURN, METEOR_TURN);
    p.vx = Math.cos(a) * s;
    p.vy = Math.sin(a) * s;
    p.x += p.vx;
    p.y += p.vy;
    return false;
  }

  // Thiên thạch đập xuống đất: vòng sóng dẹt trên mặt đất và đá vụn văng lên
  impact(x, r, floor = this.terrain.h(x)) {
    if (floor > FALL_Y) return;
    const ring = this.add.ellipse(x, floor, r * 2.2, r * 0.7).setStrokeStyle(4, 0xffb060, 0.9).setDepth(6);
    this.tweens.add({ targets: ring, scaleX: 2.6, scaleY: 1.6, alpha: 0, duration: 380, onComplete: () => ring.destroy() });
    const flash = this.add.circle(x, floor - r * 0.4, r * 1.1, 0xffe2a0, 0.8).setDepth(6);
    this.tweens.add({ targets: flash, scale: 1.7, alpha: 0, duration: 220, onComplete: () => flash.destroy() });
    const n = 4 + Math.round(r / 6);
    for (let i = 0; i < n; i++) {
      const a = -Math.PI * (0.15 + (0.7 * i) / (n - 1)) + (Math.random() - 0.5) * 0.3;
      const d = r * (1.6 + Math.random() * 1.8);
      const rock = this.add.circle(x, floor - 4, 2 + Math.random() * (r / 6), i % 2 ? 0x6b4a36 : 0xff8a3a, 1).setDepth(6);
      this.tweens.add({
        targets: rock,
        x: x + Math.cos(a) * d,
        y: floor - 4 + Math.sin(a) * d,
        alpha: 0,
        duration: 340 + Math.random() * 160,
        ease: 'Quad.easeOut',
        onComplete: () => rock.destroy(),
      });
    }
  }

  burst(x, y, r, color) {
    const c = this.add.circle(x, y, r, color, 0.6).setDepth(6);
    this.tweens.add({ targets: c, scale: 1.8, alpha: 0, duration: 300, onComplete: () => c.destroy() });
  }

  updateProjectiles(now) {
    for (const p of this.projectiles) {
      if (p.dead) continue;
      const target = p.owner === this.p1 ? this.p2 : this.p1;
      // Chỗ vật đứng đầu khung này: lúc xét trúng sẽ xét cả đoạn đường từ đây tới chỗ mới
      p.fromX = p.x;
      p.fromY = p.y;

      if (p.stopAt && Phaser.Math.Distance.Between(p.x, p.y, p.stopAt.x, p.stopAt.y) <= Math.hypot(p.vx, p.vy)) {
        // Sỏi Pebble Throw: bay tới chỗ định sẵn thì khựng lại giữa trời
        p.x = p.stopAt.x;
        p.y = p.stopAt.y;
        p.stopAt = null;
        this.pinProjectile(p, p.owner, now, p.pinHold, 0);
      }

      if (p.pinned) {
        // Đang bị Kraft Work ghim giữa không trung; hết giờ thì mất hết động năng, rơi xuống
        if (now >= p.pinUntil) this.dropProjectile(p);
        else continue;
      }

      if (p.holdUntil) {
        // Đạn bị Kraft Work ghim lơ lửng, tới giờ thì bắn theo hướng joystick, không đẩy thì thẳng về phía Sale quay mặt
        if (now < p.holdUntil) continue;
        const aim = p.owner.aimInput;
        const dx = aim ? aim.x : p.owner.face;
        const dy = aim ? aim.y : 0;
        const len = Math.hypot(dx, dy) || 1;
        p.vx = (dx / len) * p.speed;
        p.vy = (dy / len) * p.speed;
        p.holdUntil = 0;
        p.owner.kw.shot = 0;
      }

      if (p.pull && !p.energy && !p.falling) {
        // Thiên thạch Planet Waves bay về Westwood (đã bị Kraft Work nạp lực thì bay thẳng như đạn thường)
        if (this.stepPull(p)) {
          p.dead = true;
          continue;
        }
      } else if (p.giant && !p.energy && !p.falling) {
        if (stepGiant(this, p)) {
          p.dead = true;
          continue;
        }
      } else {
        p.vy += p.gravity;
        p.x += p.vx;
        p.y += p.vy;
      }

      if (meltNear(this, p)) {
        // Tới gần Westwood thì chậm dần, nhỏ dần rồi tan thành khói bụi
        p.dead = true;
        continue;
      }

      if (p.pull && !p.energy && !p.falling && p.frame <= p.frames) {
        // còn đang lượn từ ngoài màn hình vào: chưa xét chạm đất, ra khỏi màn hình
      } else if (p.giant && !p.energy && !p.falling) {
        // Giant Meteor tự xét chạm đất (stepGiant)
      } else if (p.y > this.terrain.h(p.x) - p.r * 0.5 + (p.pull || (p.giant && p.energy) ? p.r : 0) || p.x < -50 || p.x > this.worldW + 50) {
        p.dead = true;
        if (p.kind === 'meteor') this.impact(p.x, p.falling ? p.r * 0.6 : p.r * (p.fade ?? 1));
        continue;
      }

      if (this.over || p.harmless || p.struck) continue; // sỏi Pebble Throw: ai chạm vào cũng không sao
      const shield = p.kind === 'meteor' && target.heldBy === p.owner ? 18 : 0; // đang bị Westwood khoá sát người: hứng trọn thiên thạch trước khi nó kịp tan
      const hitR = p.giant ? p.r * 1.25 : p.r + (p.echoed ? 14 : 0) + shield; // Giant Meteor: quầng lửa quanh đá cũng trúng, đúng như hình vẽ
      // (echoed: đạn cột Super Fly dội về bay ngang nòng súng, lọt giữa đầu và thân, nên nới ra cho trúng)
      showReach(this, { c: [p.x, p.y, hitR + 18], k: 'hit' });
      const touched = target.standTouch(p.x, p.y, hitR, now, p.fromX, p.fromY);
      const hit = touched || target.bodyTouch(p.x, p.y, hitR, p.fromX, p.fromY);
      if (!hit) continue;
      // Thiên thạch chỉ tha cho chính người gọi (target luôn là đối thủ của chủ nó), nên hai Westwood vẫn đánh trúng nhau.
      // Giant Meteor quá nặng: đánh trúng rồi vẫn lao tiếp, mỗi viên chỉ trúng một lần
      if (p.giant && !p.energy && !p.falling) p.struck = true;
      else p.dead = true;
      if (touched) this.hitStand(target, touched, now);
      this.burst(p.x, p.y, p.r * (p.giant ? 0.6 : 1), p.kind === 'meteor' ? 0xffa24a : p.owner.char.standColor);
      const dir = p.dir || Math.sign(target.x - p.x) || p.owner.face;
      if (p.falling) {
        // Rơi trúng (hết động năng): sát thương nhỏ
        const damage = p.kind === 'meteor' ? (p.r >= 20 ? 8 : 5) : 3;
        this.applyHit(p.owner, target, { damage, knock: 3, special: false, dir: Math.sign(target.x - p.x) || dir, onHit: p.onHit }, now);
        continue;
      }
      this.applyHit(p.owner, target, { damage: p.damage, knock: p.knock, special: p.special ?? true, light: p.light, chain: p.chain, basic: p.basic, echoed: p.echoed, dir, onHit: p.onHit }, now);
    }
    this.projectiles = this.projectiles.filter((p) => !p.dead);
    this.warnings = this.warnings.filter((w) => now < w.until);
  }

  // Mũi tên chỉ hướng đánh thường: hiện khi đang kéo joystick và đánh thường đã hồi (thả ra là đánh hướng đó)
  drawAim() {
    if (this.over || this.rewind) return;
    this.fighters.forEach((f, i) => {
      const { aim, dragging } = this.inputs[i];
      if (!aim || !dragging || f.basicReady(this.now) < 1 || f.wolf) return;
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
      g.fillEllipse(w.x, Math.min(this.terrain.h(w.x), 900), 110, 18);
    }
    for (const p of this.projectiles) {
      // Vật bị Kraft Work khóa: viền xanh ôm sát và cả vật chuyển màu xanh
      const color = p.pinned || p.holdUntil ? p.owner.char.standColor : 0;
      if (color) tinted(g, color, () => this.drawProjectile(g, p, now, color));
      else this.drawProjectile(g, p, now, 0);
      if (color) drawTap(g, p, now);
    }
    drawField(g, this, now);
  }

  drawProjectile(g, p, now, lock) {
    // shape vẽ vật quanh tâm p; bị khóa thì lót thêm bóng trắng phình ra rim px làm viền
    const body = (rim, shape) => {
      if (lock) {
        begin(g, p.x, 1, 1, 0xffffff, rim);
        shape();
      }
      begin(g, p.x, 1);
      shape();
    };
    // Hướng bay của viên đạn (đang bị ghim thì giữ hướng cũ)
    const aim = () => {
      const s = Math.hypot(p.vx, p.vy);
      if (s > 0.5) p.ang = Math.atan2(-p.vy, p.vx);
      return px(p, p.ang ?? (p.owner.face > 0 ? 0 : Math.PI), p.r / 3.2);
    };
    if (p.kind === 'meteor') {
      this.drawMeteor(g, p, now, body);
    } else if (p.kind === 'shot') {
      g.lineStyle(5, 0xffd84a, 0.5);
      g.lineBetween(p.x, p.y, p.x - p.vx * 2, p.y - p.vy * 2);
      const m = aim();
      body(3, () => ITEMS.ringo.bullet(m));
    } else if (p.kind === 'pebble') {
      // Hòn sỏi dẹt (đứng lên được), mỗi viên nghiêng khác nhau một chút, có viên lật ngược hai đầu
      const seed = p.seed || 0;
      const q = px(p, Math.sin(seed * 7) * 0.09);
      const kx = (STEP_W / 32) * (Math.floor(seed * 10) % 2 ? -1 : 1); // hình gốc rộng 32, cao 10
      const ky = (STEP_H + 3) / 10;
      body(4, () => ITEMS.sale.pebble((x, y) => q(x * kx, y * ky)));
    } else {
      // Tap Shot: mỗi cú gõ của Kraft Work làm viền xanh quanh viên đạn dày thêm
      const m = aim();
      body(3 + (lock ? tapCharge(p) * 6 : 0), () => ITEMS.sale[lock && tapPulse(p, now) ? 'bulletCharged' : 'bullet'](m));
    }
  }

  // Vết nứt nóng đỏ lan từ giữa viên Giant Meteor ra mép, loé sáng ngay trước lúc vỡ tung. m: khung xoay theo đá (đá bán kính 10)
  drawCracks(g, p, m, hash) {
    const c = giantCracks(p);
    if (!c) return;
    const line = (w, color, alpha) => {
      g.lineStyle(w, color, alpha);
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + hash(i + 40) * 0.7;
        let q = m(Math.cos(a), Math.sin(a));
        for (let j = 1; j <= 3; j++) {
          const d = 1 + (7.6 * c.k * j) / 3;
          const b = a + (hash(i * 3 + j + 50) - 0.5) * 0.7;
          const next = m(Math.cos(b) * d, Math.sin(b) * d);
          g.lineBetween(q.x, q.y, next.x, next.y);
          q = next;
        }
      }
    };
    line(p.r * (p.fade ?? 1) * (0.07 + 0.05 * c.hot), 0xff7a2a, 0.9);
    line(p.r * (p.fade ?? 1) * (0.03 + 0.04 * c.hot), c.hot > 0.5 ? 0xffffff : 0xffd06a, 1);
  }

  // Thiên thạch: hòn đá lởm chởm xoay tròn, mép phía trước nóng đỏ, đuôi lửa ba lớp thon dần và tàn lửa bay sau
  drawMeteor(g, p, now, body) {
    const r = p.r * (p.fade ?? 1);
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

    // Lửa bọc quanh đá, đuôi kéo về sau: bay nhanh thì dài ra, ngọn lắc nhẹ như lửa cháy
    const k = r / 10;
    const L = r * (3.2 + Math.min(s, 30) * 0.16);
    const long = Phaser.Math.Clamp(L / (42 * k), 0.8, 1.6); // hình gốc đuôi dài 42
    const wob = (Math.sin(now / 45 + seed) * 2.5) / 42;
    begin(g, p.x, 1);
    ITEMS.westwood.fire((x, y) => at((x * long + 12.6 * (1 - long)) * k, (y + x * wob) * k)); // đầu lửa giữ nguyên chỗ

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
    const m = px(p, -rot, k);
    const hot = px(p, Math.atan2(-u.y, u.x), k);
    body(4, () => ITEMS.westwood.meteor(m, hot));
    if (p.giant && !p.echoed) this.drawCracks(g, p, m, hash);
  }

  // ---------- Kết thúc trận ----------
  endMatch(winner) {
    if (this.over || this.rewind) return;
    this.over = true;
    this.stopped = null;
    // Cú hạ gục: khựng một nhịp rồi quay chậm
    this.hold = 160;
    this.matter.world.engine.timing.timeScale = 0.35;
    this.time.delayedCall(1100, () => (this.matter.world.engine.timing.timeScale = 1));
    this.uiFlash(0xffffff);
    this.time.delayedCall(750, () => this.asLayer('ui', () => this.showResult(winner)));
  }

  showResult(winner) {
    const { width, height } = this.scale;
    const i = winner === this.p1 ? 0 : 1;
    const title = this.add
      .text(width / 2, height / 2 - 100, `${winner.char.name.toUpperCase()} WINS!`, { fontFamily: FONT, fontSize: '64px', color: '#ffd84a', stroke: '#14081f', strokeThickness: 12 })
      .setOrigin(0.5)
      .setRotation(-0.04)
      .setShadow(6, 6, '#d0347f', 0, true, true)
      .setDepth(20);
    const who = this.add
      .text(width / 2, height / 2 - 45, this.mode === 'cvc' ? 'COM ' + (i + 1) : i === 0 ? 'PLAYER 1' : this.ais[1] ? 'COM' : 'PLAYER 2', { fontFamily: FONT, fontSize: '24px', color: P_CSS[i], stroke: '#14081f', strokeThickness: 5 })
      .setOrigin(0.5)
      .setDepth(20);
    this.pin(title, 0.5, 0);
    this.pin(who, 0.5, 0);
    const button = (y, text, onClick) => {
      const btn = this.add
        .rectangle(width / 2, y, 300, 60, 0x14081f, 0.65)
        .setStrokeStyle(3, 0xffffff, 0.8)
        .setDepth(20)
        .setInteractive({ useHandCursor: true });
      const label = this.add.text(width / 2, y, text, { fontSize: '28px', color: '#ffffff' }).setOrigin(0.5).setDepth(21);
      this.pin(btn, 0.5, 0);
      this.pin(label, 0.5, 0);
      btn.on('pointerdown', onClick);
    };
    const again = () => this.scene.restart({ chars: this.charIds, mode: this.mode, stage: this.stageId });
    const map = () => this.scene.start('StageScene', { chars: this.charIds, mode: this.mode });
    const change = () => this.scene.start('SelectScene', { mode: this.mode });
    const menu = () => this.scene.start('MenuScene');
    button(height / 2 + 20, 'Play again', again);
    button(height / 2 + 90, 'Change stage', map);
    button(height / 2 + 160, 'Change characters', change);
    button(height / 2 + 230, 'Main menu', menu);
    const hint = this.add
      .text(width / 2, height / 2 + 276, '(Enter: play again · T: stage · Esc: characters · M: main menu)', { fontSize: '16px', color: '#ffffff', stroke: '#14081f', strokeThickness: 4 })
      .setOrigin(0.5)
      .setDepth(21);
    this.pin(hint, 0.5, 0);
    this.input.keyboard.once('keydown-ENTER', again);
    this.input.keyboard.once('keydown-T', map);
    this.input.keyboard.once('keydown-ESC', change);
    this.input.keyboard.once('keydown-M', menu);
  }

  update(_, delta) {
    const real = Math.min(50, delta);
    if (this.hold > 0) {
      this.hold -= real;
      if (this.hold <= 0) this.stopped = null;
    }
    const held = this.hold > 0;
    const dt = held ? 0 : real;
    this.now += dt;
    const now = this.now;
    this.syncWorld();

    const inputs = this.controls.read(now);
    this.ais.forEach((ai, i) => {
      if (ai) inputs[i] = ai.read(this.fighters[i], this.fighters[1 - i], now, this);
    });
    this.inputs = inputs;
    const active = !this.over;
    if (held) {
      // Đang khựng: chỉ nhớ nút vừa bấm
      if (active) this.fighters.forEach((f, i) => f.bufferInput(inputs[i], now));
    } else {
      if (this.slamFx) {
        const { f, vx, vy } = this.slamFx;
        this.slamFx = null;
        f.launch(vx, vy);
      }
      if (!this.rewind) {
        this.stage.update(dt);
        this.p1.update(active ? inputs[0] : null, this.p2, now);
        this.p2.update(active ? inputs[1] : null, this.p1, now);
      }
      if (this.rewind) this.playRewind(now);
      else {
        this.updateProjectiles(now);
        this.syncSteps();
        this.checkStandHits(now);
        stepSale(this, now, dt);
        this.checkFalls();
        this.record(now);
      }
      this.checkRage();
    }
    this.updateCamera(real);
    timeSkip(this, this.stage.skip);
    this.drawAll(now);
  }

  // Máu xuống dưới 25%: hiện chữ MENACING một lần
  checkRage() {
    for (const f of this.fighters) {
      if (f.raging && !f._raged) this.popText(f, 'MENACING!', '#d08aff');
      f._raged = f.raging;
    }
  }

  drawAll(now) {
    this.stage.draw(now);
    // Stand tầm xa vẽ sau lưng, Stand cận chiến vẽ phía trước người dùng
    this.gfx.clear();
    for (const f of this.fighters) f.drawAura(this.gfx, now); // aura vẽ dưới cùng, chỉ lộ viền quanh người
    for (const f of this.fighters) if (!f.standInFront) f.drawStand(this.gfx, now);
    for (const f of this.fighters) f.draw(this.gfx, now);
    for (const f of this.fighters) if (f.standInFront) f.drawStand(this.gfx, now);
    this.drawProjectiles(now);
    this.drawMenace(this.fx, now);
    this.drawAim();
    this.uiFx.clear();
    if (this.stopped) {
      // Thời gian ngưng đọng: cả màn ngả xanh tím
      const k = Math.min(1, (this.stopped.total - this.hold) / 140, this.hold / 140);
      this.uiFx.fillStyle(0x2a3a9a, 0.42 * k);
      this.uiFx.fillRect(0, 0, this.scale.width, this.scale.height);
    }
    if (this.rewind) this.drawRewind(now);

    this.drawHealth(now);
    this.fighters.forEach((f, i) => {
      const str = f.wolf ? 'WOLF\nMove and bite!' : ''; // map Bohemian Rhapsody
      if (this.spText[i].text !== str) this.spText[i].setText(str);
      const n = f.char.specials.length;
      this.controls.showCycle(i, n > 1 && !f.wolf);
      this.controls.drawState(i, this.rewind ? 1 : f.specialReady(now), this.rewind ? 1 : f.basicReady(now));
    });
    this.fpsText.setText(`${Math.round(this.game.loop.actualFps)} fps`);
  }

  // Dấu hiệu MENACING: các vạch tím bốc lên quanh người sắp hết máu
  drawMenace(g, now) {
    for (const f of this.fighters) {
      if (!f.raging) continue;
      const h = f.head.position;
      for (let i = 0; i < 4; i++) {
        const t = (now / 1300 + i / 4) % 1;
        const x = h.x + (i % 2 ? 1 : -1) * (36 + i * 7) + Math.sin(now / 90 + i) * 2;
        const y = h.y + 20 - t * 70;
        const s = 8 + i;
        // Hình chữ ゴ đơn giản: hai vạch và hai chấm
        for (const [w, c] of [[7, INK], [3.5, 0xc07aff]]) {
          g.lineStyle(w, c, Math.sin(t * Math.PI));
          g.lineBetween(x - s, y - s, x + s * 0.6, y - s);
          g.lineBetween(x + s * 0.6, y - s, x + s * 0.6, y + s);
          g.lineBetween(x - s, y + s, x + s * 0.9, y + s);
          g.lineBetween(x + s, y - s * 1.7, x + s * 1.2, y - s * 1.2);
          g.lineBetween(x + s * 1.5, y - s * 1.9, x + s * 1.7, y - s * 1.4);
        }
      }
    }
  }

  drawHealth(now) {
    const { uiL, uiR } = this;
    const g = this.ui;
    g.clear();
    // Thanh máu khung nghiêng: viền mực, nền tím, vệt hồng chạy chậm phía sau, máu vàng (dưới 30% thì đỏ cam nhấp nháy).
    // Máu cạn dần từ giữa màn hình ra mép, mép ngoài là gốc.
    const bar = (hp, i) => {
      const right = i === 1;
      const X = (lx) => (right ? uiR - 40 - lx : uiL + 40 + lx); // lx: khoảng cách từ mép ngoài vào trong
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

    this.drawSlots(g, now);
  }

  // Ô chiêu dưới tên: 1 2 3 ... (viền trắng là chiêu đang chọn). Đang hồi thì ô tối, phần sáng dâng từ dưới lên theo tiến độ.
  drawSlots(g, now) {
    const S = 34;
    const GAP = 8;
    const Y = 92;
    this.fighters.forEach((f, i) => {
      const n = f.char.specials.length;
      const texts = this.slotText[i];
      texts.forEach((t, k) => t.setVisible(k < n && !f.wolf));
      if (!n || f.wolf) return;
      const total = n * S + (n - 1) * GAP;
      const x0 = i === 0 ? this.uiL + 52 : this.uiR - 52 - total;
      if (f.char.gun) drawCylinder(g, f, i === 0 ? x0 + total + 34 : x0 - 34, Y + S / 2, now); // ổ đạn 6 lỗ
      for (let k = 0; k < n; k++) {
        const x = x0 + k * (S + GAP);
        const r = this.rewind ? 1 : f.specialReady(now, k);
        const sel = k === f.slot;
        g.fillStyle(INK, 0.85);
        g.fillRect(x - 3, Y - 3, S + 6, S + 6);
        g.fillStyle(0x3a2a5a, 1);
        g.fillRect(x, Y, S, S);
        g.fillStyle(r >= 1 ? GOLD : 0x7f95b8, r >= 1 ? 1 : 0.85);
        g.fillRect(x, Y + S * (1 - r), S, S * r);
        if (sel) {
          g.lineStyle(3, 0xffffff, 1);
          g.strokeRect(x - 3, Y - 3, S + 6, S + 6);
        }
        const t = texts[k];
        t.setPosition(x + S / 2, Y + S / 2 + 1);
        t.setColor(r >= 1 ? '#14081f' : '#e8dcff');
        t.setAlpha(sel || r >= 1 ? 1 : 0.7);
      }
    });
  }

  popText(target, msg, color) {
    // Nhiều phát trúng cùng lúc (Meteor Shower) thì chỉ hiện một chữ
    const now = this.now;
    if (target._pop === msg && now < target._popUntil) return;
    target._pop = msg;
    target._popUntil = now + 250;
    const p = target.head.position;
    const t = this.add.text(p.x, p.y - 40, msg, { fontFamily: FONT, fontSize: '27px', color, stroke: '#14081f', strokeThickness: 6 }).setOrigin(0.5).setDepth(15).setScale(0.9 / this.cameras.main.zoom);
    this.tweens.add({ targets: t, y: t.y - 40, alpha: 0, duration: 600, onComplete: () => t.destroy() });
  }
}
