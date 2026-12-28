import Phaser from 'phaser';
import { STAGES, stageThumb } from './stages/index.js';
import { loadSettings, saveSettings } from './settings.js';
import { BASE_W, addFullscreenButton, menuBackground, menuLayout } from './screen.js';
import { play } from './audio/engine.js';
import { pickScene } from './teamsetup.js';

const FONT = 'Impact, "Arial Black", "Arial Narrow Bold", sans-serif';
const GOLD = 0xffd84a;
const INK = 0x14081f;
const bold = (size, color, stroke = 5) => ({ fontFamily: FONT, fontSize: size + 'px', color, stroke: '#14081f', strokeThickness: stroke });
const COLS = 5;
const CW = 226;
const CH = 142;
const GX = 246;
const GY = 232;
const RANDOM = { id: 'random', name: 'RANDOM', part: '', tip: 'A different stage every match.' };

// Màn chọn map, sau khi chọn nhân vật. Chạm một lần để xem, chạm lần nữa (hoặc nút FIGHT) để vào trận.
// Bàn phím: WASD hoặc mũi tên để chọn, Enter/F/L để vào trận, R: RANDOM, I: xem luôn kết quả (COM VS COM), Esc quay lại.
export default class StageScene extends Phaser.Scene {
  constructor() {
    super('StageScene');
  }

  init(data) {
    this.match = data; // { chars, mode }, TEAM BATTLE thêm team, levels (teamsetup.js toMatch)
  }

  create() {
    const width = BASE_W;
    this.done = false;
    this.settings = loadSettings();
    menuBackground(this);
    this.add.text(width / 2, 40, 'SELECT STAGE', bold(46, '#ffd84a', 9)).setOrigin(0.5).setRotation(-0.02).setShadow(5, 5, '#d0347f', 0, true, true);
    menuLayout(this, { right: addFullscreenButton(this, width - 48, 44).map((o) => [o, 48]) });

    const x0 = width / 2 - ((COLS - 1) * GX) / 2;
    const list = [...STAGES, RANDOM];
    const rows = Math.ceil(list.length / COLS);
    this.cards = list.map((def, i) => {
      const x = x0 + (i % COLS) * GX;
      const y = 340 - ((rows - 1) * GY) / 2 + Math.floor(i / COLS) * GY;
      const frame = this.add.graphics({ x, y });
      const ph = this.add.rectangle(x, y, CW, CH, 0x2a1640);
      this.add.text(x - CW / 2 + 8, y - CH / 2 + 5, def.part, bold(14, '#ffffff', 4)).setDepth(3);
      if (def === RANDOM) this.add.text(x, y, '?', bold(120, '#ffd84a', 12)).setOrigin(0.5).setDepth(3);
      const name = this.add.text(x, y + CH / 2 + 14, def.name, bold(22, '#ffd84a', 4)).setOrigin(0.5).setDepth(3);
      const zone = this.add.zone(x, y + 6, CW + 16, CH + 30).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', () => (this.sel === i ? this.go(def.id) : this.pick(i)));
      return { def, x, y, frame, ph, name };
    });
    this.tip = this.add.text(width / 2, 625, '', bold(21, '#ffffff')).setOrigin(0.5);

    this.button(width / 2 - 170, 'BACK', 180, () => this.back());
    this.button(width / 2 + 110, 'FIGHT!', 260, () => this.go(this.cards[this.sel].def.id), true);

    const last = list.findIndex((d) => d.id === this.settings.stage);
    this.select(last < 0 ? 0 : last);

    // Ảnh nhỏ vẽ dần mỗi khung một cái, để màn hiện lên ngay
    this.queue = this.cards.filter((c) => c.def !== RANDOM);

    this.lockUntil = this.time.now + 250;
    const kb = this.input.keyboard;
    const on = (keys, fn) => keys.forEach((k) => kb.on('keydown-' + k, (e) => !e.repeat && this.time.now > this.lockUntil && fn()));
    on(['A', 'LEFT'], () => this.pick(this.sel - 1));
    on(['D', 'RIGHT'], () => this.pick(this.sel + 1));
    on(['W', 'UP'], () => this.pick(this.sel - COLS));
    on(['S', 'DOWN'], () => this.pick(this.sel + COLS));
    on(['ENTER', 'SPACE', 'F', 'L'], () => this.go(this.cards[this.sel].def.id));
    on(['R'], () => this.go('random'));
    on(['ESC'], () => this.back());
  }

  button(x, label, w, fn, main = false) {
    const y = 674;
    const g = this.add.graphics({ x, y });
    g.fillStyle(0xd0347f, 1);
    g.fillRect(-w / 2 + 6, -20, w, 50);
    g.fillStyle(INK, 1);
    g.fillRect(-w / 2 - 5, -29, w + 10, 56);
    g.fillStyle(main ? GOLD : 0x2a1640, 1);
    g.fillRect(-w / 2, -24, w, 46);
    this.add.text(x, y - 1, label, bold(main ? 32 : 25, main ? '#14081f' : '#ffd84a', 0)).setOrigin(0.5);
    this.add.zone(x, y, w + 20, 62).setInteractive({ useHandCursor: true }).on('pointerdown', fn);
  }

  // Người chơi đổi ô (select còn được gọi lúc mở màn, khi đó không kêu)
  pick(i) {
    play('ui_move');
    this.select(i);
  }

  select(i) {
    const n = this.cards.length;
    this.sel = (i + n) % n;
    this.cards.forEach((c, k) => {
      const on = k === this.sel;
      c.frame.clear();
      c.frame.fillStyle(on ? GOLD : INK, 1);
      const m = on ? 7 : 4;
      c.frame.fillRect(-CW / 2 - m, -CH / 2 - m, CW + m * 2, CH + m * 2);
      c.name.setColor(on ? '#ffffff' : '#ffd84a');
    });
    const { def } = this.cards[this.sel];
    this.tip.setText(def.gimmick && !this.settings.gimmicks ? 'Gimmicks are OFF in Settings.' : def.tip);
  }

  go(id) {
    if (this.done) return;
    this.done = true;
    play('ui_ok');
    this.settings.stage = id;
    saveSettings(this.settings);
    this.cameras.main.flash(140, 255, 216, 74);
    this.time.delayedCall(150, () => this.scene.start('GameScene', { ...this.match, stage: id }));
  }

  back() {
    play('ui_back');
    this.scene.start(pickScene(this.match.mode), { mode: this.match.mode });
  }

  update() {
    const c = this.queue.shift();
    if (!c) return;
    this.add.image(c.x, c.y, stageThumb(this, c.def, CW, CH)).setDepth(1);
    c.ph.setVisible(false);
  }
}
