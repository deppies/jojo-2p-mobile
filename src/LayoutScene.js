import Phaser from 'phaser';
import { BASE_H, onLayout, safePad } from './screen.js';
import { COLORS, KNOB, RADIUS, placeTouch, wideShift } from './Controls.js';
import { SIZE_MAX, SIZE_MIN, TOUCH, defaultLayout, loadSettings, saveSettings } from './settings.js';
import { FONT, bold, slantButton } from './menuui.js';
import { play } from './audio/engine.js';

const TOP = 236; // tâm nút không lên cao hơn mức này: phía trên là bảng chỉnh, thanh máu và nút dừng
const NAMES = { stick: 'JOYSTICK', skill: 'SKILL BUTTON', swap: 'SWITCH BUTTON' };
const ICONS = { stick: '', skill: '✊', swap: '⇄' };

// Chỉnh chỗ và cỡ joystick, nút chiêu, nút đổi chiêu trên điện thoại. Kéo để dời, chạm để chọn rồi bấm − / + đổi cỡ. Tự lưu.
// Hai bố cục riêng: 1 PLAYER (đấu với máy, đặt đâu trên màn cũng được) và 2 PLAYERS (mỗi người trong nửa màn của mình).
// Toạ độ ở đây giống hệt trong trận, nên thấy sao thì lúc chơi đúng vậy. Trên máy tính chỉnh bằng chuột cũng được.
export default class LayoutScene extends Phaser.Scene {
  constructor() {
    super('LayoutScene');
  }

  create() {
    this.settings = loadSettings();
    this.mode = 'solo';
    this.pick = { p: 0, name: 'stick' };
    this.drag = null;
    this.back0 = this.add.graphics();
    this.g = this.add.graphics().setDepth(5);
    this.icons = [];

    this.title = this.add.text(0, 32, 'TOUCH LAYOUT', bold(36)).setOrigin(0.5).setDepth(20);
    this.name = this.add.text(0, 134, '', bold(24, '#ffffff', 5)).setOrigin(1, 0.5).setDepth(20);
    this.size = this.add.text(0, 134, '', bold(26, '#ffffff', 5)).setOrigin(0.5).setDepth(20);
    this.hint = this.add.text(0, 214, 'Drag to move · Tap to select, then − / + to resize', { fontFamily: FONT, fontSize: '16px', color: '#d9c8ff', stroke: '#14081f', strokeThickness: 4 }).setOrigin(0.5).setDepth(20);
    const btn = (dx, y, w, label, fn, size = 22) => ({ dx, b: slantButton(this, 0, y, w, 38, label, size, fn) });
    this.tabs = { solo: btn(-105, 84, 190, '1 PLAYER', () => this.show('solo')), duo: btn(105, 84, 190, '2 PLAYERS', () => this.show('duo')) };
    this.mirror = btn(-170, 174, 150, 'COPY TO P2', () => this.copySide());
    this.btns = [this.tabs.solo, this.tabs.duo, btn(70, 134, 50, '−', () => this.resize(-0.1), 30), btn(210, 134, 50, '+', () => this.resize(0.1), 30), this.mirror, btn(0, 174, 150, 'RESET', () => this.reset()), btn(170, 174, 150, 'BACK', () => this.leave())];

    this.input.on('pointerdown', (ptr) => this.grab(ptr));
    this.input.on('pointermove', (ptr) => this.move(ptr));
    this.input.on('pointerup', (ptr) => this.drop(ptr));
    this.input.on('pointerupoutside', (ptr) => this.drop(ptr));
    const kb = this.input.keyboard;
    kb.on('keydown-ESC', (e) => !e.repeat && (play('ui_back'), this.leave()));
    for (const k of ['MINUS', 'NUMPAD_SUBTRACT']) kb.on('keydown-' + k, () => this.resize(-0.1));
    for (const k of ['PLUS', 'NUMPAD_ADD']) kb.on('keydown-' + k, () => this.resize(0.1));

    onLayout(this, () => {
      const cx = this.scale.width / 2;
      this.title.x = this.hint.x = cx;
      this.name.x = cx + 25;
      this.size.x = cx + 140;
      for (const { dx, b } of this.btns) b.at(cx + dx);
      this.backdrop();
      this.draw();
    });
    this.show('solo');
  }

  get sides() {
    return this.settings.layout[this.mode];
  }

  show(mode) {
    this.mode = mode;
    this.drag = null;
    if (!this.sides[this.pick.p]) this.pick.p = 0;
    this.tabs.solo.b.on(mode === 'solo');
    this.tabs.duo.b.on(mode === 'duo');
    this.mirror.b.show(mode === 'duo');
    this.draw();
  }

  // Mọi thứ trên màn: { p, name, x, y, r }
  spots() {
    return this.sides.flatMap((s, p) => TOUCH.map((name) => ({ p, name, ...placeTouch(name, p, s[name], this.scale) })));
  }

  grab(ptr) {
    if (this.drag) return;
    let best = null;
    let gap = 24;
    for (const s of this.spots()) {
      const d = Math.hypot(ptr.x - s.x, ptr.y - s.y) - s.r;
      if (d < gap) {
        best = s;
        gap = d;
      }
    }
    if (!best) return;
    this.pick = { p: best.p, name: best.name };
    play('ui_move');
    this.drag = { id: ptr.id, dx: best.x - ptr.x, dy: best.y - ptr.y };
    this.draw();
  }

  move(ptr) {
    if (!this.drag || ptr.id !== this.drag.id || !ptr.isDown) return;
    this.put(ptr.x + this.drag.dx, ptr.y + this.drag.dy);
    this.draw();
  }

  drop(ptr) {
    if (!this.drag || ptr.id !== this.drag.id) return;
    this.drag = null;
    this.save();
  }

  // Đặt tâm của thứ đang chọn vào (x, y), giữ trong phần màn được phép
  put(x, y) {
    const { p, name } = this.pick;
    const o = this.sides[p][name];
    const { width, height } = this.scale;
    const r = RADIUS[name] * o.k;
    const mid = width / 2;
    const [lo, hi] = this.mode === 'solo' ? [r, width - r] : p === 0 ? [r, mid - r] : [mid + r, width - r];
    const cx = Phaser.Math.Clamp(x, lo, hi);
    const cy = Phaser.Math.Clamp(y, Math.max(TOP, r), height - r);
    // Đổi ngược lại thành khoảng cách tới mép ngoài (ngược với placeTouch)
    const pad = safePad(this.scale);
    o.x = Math.round((p === 0 ? cx - pad.left : width - pad.right - cx) - wideShift(name, this.scale));
    o.y = Math.round(height - cy);
  }

  resize(d) {
    const { p, name } = this.pick;
    const o = this.sides[p][name];
    const at = placeTouch(name, p, o, this.scale);
    o.k = Phaser.Math.Clamp(Math.round((o.k + d) * 10) / 10, SIZE_MIN, SIZE_MAX);
    this.put(at.x, at.y); // to ra thì có thể phải nhích vào trong
    this.save();
    this.draw();
  }

  // 2 PLAYERS: bên kia giống hệt bên đang chọn, đối xứng qua giữa màn
  copySide() {
    const { p } = this.pick;
    this.sides[1 - p] = Object.fromEntries(TOUCH.map((n) => [n, { ...this.sides[p][n] }]));
    this.save();
    this.draw();
  }

  reset() {
    this.settings.layout[this.mode] = defaultLayout(this.mode);
    this.save();
    this.draw();
  }

  save() {
    saveSettings(this.settings);
  }

  leave() {
    this.save();
    this.scene.start('MenuScene', { page: 'controls' });
  }

  // ---------- Vẽ ----------
  backdrop() {
    const { width } = this.scale;
    const g = this.back0.clear();
    g.fillGradientStyle(0x1d2330, 0x1d2330, 0x2a3346, 0x2a3346, 1);
    g.fillRect(0, 0, width, BASE_H);
    g.fillStyle(0x2c3446, 1);
    g.fillRect(0, 640, width, BASE_H - 640);
    g.fillStyle(0x55607a, 1);
    g.fillRect(0, 640, width, 4);
    g.fillStyle(0x14081f, 0.6);
    g.fillRect(width / 2 - 300, 0, 600, 228);
  }

  draw() {
    const g = this.g.clear();
    const { width } = this.scale;
    if (this.mode === 'duo') {
      g.lineStyle(3, 0xffffff, 0.25);
      g.lineBetween(width / 2, 232, width / 2, BASE_H);
    }
    const spots = this.spots();
    while (this.icons.length < spots.length) this.icons.push(this.add.text(0, 0, '', { fontSize: '44px', color: '#ffffff' }).setOrigin(0.5).setDepth(6));
    this.icons.forEach((t) => t.setVisible(false));
    spots.forEach((s, i) => {
      const on = s.p === this.pick.p && s.name === this.pick.name;
      const hits = spots.some((q) => q !== s && Math.hypot(q.x - s.x, q.y - s.y) < q.r + s.r - 2); // đè lên cái khác: viền trắng đứt
      g.fillStyle(COLORS[s.p], on ? 0.4 : 0.2);
      g.fillCircle(s.x, s.y, s.r);
      g.lineStyle(on ? 6 : 3, on ? 0xffd84a : hits ? 0xffffff : COLORS[s.p], on ? 1 : 0.8);
      g.strokeCircle(s.x, s.y, s.r);
      if (s.name === 'stick') {
        g.fillStyle(COLORS[s.p], 0.6);
        g.fillCircle(s.x, s.y, s.r * KNOB);
      } else this.icons[i].setText(ICONS[s.name]).setPosition(s.x, s.y).setScale((this.sides[s.p][s.name].k * (s.name === 'swap' ? 34 : 44)) / 44).setVisible(true);
    });
    const { p, name } = this.pick;
    this.name.setText((this.mode === 'duo' ? `P${p + 1} ` : '') + NAMES[name]).setColor(p ? '#ff9a9a' : '#9accff');
    this.size.setText(Math.round(this.sides[p][name].k * 100) + '%');
    this.mirror.b.label(p ? 'COPY TO P1' : 'COPY TO P2');
  }
}
