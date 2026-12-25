import Phaser from 'phaser';
import { BASE_W, BASE_H, menuBackground, menuLayout } from './screen.js';
import { ACTIONS, bindKey, canBind, defaultKeys, keyName, loadSettings, saveSettings } from './settings.js';
import { FONT, bold, slantButton } from './menuui.js';
import { play } from './audio/engine.js';

const LABELS = { left: 'MOVE LEFT', right: 'MOVE RIGHT', up: 'JUMP / AIM UP', down: 'DUCK / DROP', action: 'USE SKILL', cycle: 'SWITCH SKILL' };
const COLS = [650, 910];
const TOP = 206;
const STEP = 62;

// Đổi phím cho hai người. Chạm (hay chọn bằng mũi tên rồi Enter) vào ô, bấm phím mới. Phím đang dùng ở ô khác thì hai ô đổi cho nhau. Tự lưu.
// Phím ở các màn menu không đổi theo.
export default class KeysScene extends Phaser.Scene {
  constructor() {
    super('KeysScene');
  }

  create() {
    const cx = BASE_W / 2;
    this.settings = loadSettings();
    this.wait = null; // ô đang chờ phím mới { p, action }
    this.sel = { p: 0, row: 0 };
    menuBackground(this);
    menuLayout(this);
    this.add.text(cx, 62, 'KEYBOARD', bold(56, '#ffd84a', 11)).setOrigin(0.5).setRotation(-0.03).setShadow(5, 5, '#d0347f', 0, true, true);
    ['PLAYER 1', 'PLAYER 2'].forEach((s, p) => this.add.text(COLS[p], 146, s, bold(28, p ? '#ff7a7a' : '#6db6ff')).setOrigin(0.5));
    this.cells = ACTIONS.map((action, row) => {
      const y = TOP + row * STEP;
      this.add.text(500, y, LABELS[action], bold(26, '#ffffff', 5)).setOrigin(1, 0.5);
      return [0, 1].map((p) => slantButton(this, COLS[p], y, 220, 42, '', 24, () => this.listen(p, row)));
    });
    this.note = this.add.text(cx, 588, '', bold(20, '#ffffff', 4)).setOrigin(0.5);
    this.foot = [slantButton(this, cx - 130, 640, 220, 44, 'RESET', 26, () => this.reset()), slantButton(this, cx + 130, 640, 220, 44, 'BACK', 26, () => this.leave())];
    this.add.text(cx, BASE_H - 24, 'Arrows choose · Enter change · Esc back', { fontFamily: FONT, fontSize: '16px', color: '#d9c8ff', stroke: '#14081f', strokeThickness: 4 }).setOrigin(0.5);

    // Một chỗ nghe phím duy nhất, để phím vừa đặt không bị hiểu thành phím chọn ô
    const kb = this.input.keyboard;
    kb.addCapture('TAB,SPACE,UP,DOWN,LEFT,RIGHT,BACKSPACE');
    this.lockUntil = this.time.now + 180;
    kb.on('keydown', (e) => {
      if (e.repeat || this.time.now < this.lockUntil) return;
      if (this.wait) this.take(e.keyCode);
      else this.navigate(e.keyCode);
    });
    this.say();
    this.refresh();
  }

  say(text = 'Normal attack: release the direction keys', color = '#ffffff') {
    this.note.setText(text).setColor(color);
  }

  listen(p, row) {
    this.sel = { p, row };
    this.wait = { p, action: ACTIONS[row] };
    this.say(`Press a key for P${p + 1} ${LABELS[ACTIONS[row]]} (Esc: cancel)`, '#ffd84a');
    this.refresh();
  }

  take(code) {
    const { p, action } = this.wait;
    if (code !== 27 && !canBind(code)) return this.say('This key cannot be used. Press another one.', '#ff9a9a');
    this.wait = null;
    if (code === 27) this.say();
    else {
      const other = bindKey(this.settings.keys, p, action, code);
      saveSettings(this.settings);
      play('ui_ok');
      if (other) this.say(`Swapped with P${other.p + 1} ${LABELS[other.action]}: ${keyName(this.settings.keys[other.p][other.action])}`, '#ffd84a');
      else this.say();
    }
    this.refresh();
  }

  // Hàng cuối (row = số việc) là RESET, BACK
  navigate(code) {
    const { p, row } = this.sel;
    const n = ACTIONS.length + 1;
    if (code === 27) {
      play('ui_back');
      return this.leave();
    }
    if (code === 37 || code === 39) this.sel.p = 1 - p;
    else if (code === 38) this.sel.row = (row + n - 1) % n;
    else if (code === 40) this.sel.row = (row + 1) % n;
    else if (code === 13 || code === 32) {
      if (row < ACTIONS.length) return this.listen(p, row);
      return p ? this.leave() : this.reset();
    } else return;
    play('ui_move');
    this.refresh();
  }

  refresh() {
    this.cells.forEach((pair, row) => pair.forEach((b, p) => {
      const waiting = this.wait && this.wait.p === p && this.wait.action === ACTIONS[row];
      b.on(this.sel.p === p && this.sel.row === row).label(waiting ? '...' : keyName(this.settings.keys[p][ACTIONS[row]]));
    }));
    this.foot.forEach((b, p) => b.on(this.sel.row === ACTIONS.length && this.sel.p === p));
  }

  reset() {
    this.wait = null;
    this.settings.keys = defaultKeys();
    saveSettings(this.settings);
    this.say('Default keys restored');
    this.refresh();
  }

  leave() {
    this.scene.start('MenuScene', { page: 'controls' });
  }
}
