import Phaser from 'phaser';
import { BASE_W, BASE_H, MAX_W, menuLayout } from './screen.js';
import { fmtVolume, keyName, loadSettings, saveSettings } from './settings.js';
import { play } from './audio/engine.js';
import { LEVELS, askVolume } from './volumebox.js';
import { pickScene } from './teamsetup.js';

const FONT = 'Impact, "Arial Black", "Arial Narrow Bold", sans-serif';
const GOLD = 0xffd84a;
const INK = 0x14081f;
const PINK = 0xd0347f;
const bold = (size, color, stroke = 6) => ({ fontFamily: FONT, fontSize: size + 'px', color, stroke: '#14081f', strokeThickness: stroke });

// Menu tạm dừng, mở đè lên trận đấu (GameScene đang dừng hẳn: hồi chiêu, cơ chế của màn, vật lý đều đứng yên).
// Chạm nút; hoặc W/S hay mũi tên lên/xuống để chọn, Enter để bấm, P hay Esc để chơi tiếp.
export default class PauseScene extends Phaser.Scene {
  constructor() {
    super('PauseScene');
  }

  init(data) {
    this.info = data;
  }

  create() {
    const width = BASE_W;
    const height = BASE_H;
    menuLayout(this);
    const { chars, mode, team, levels, stage, stageName, tip } = this.info;
    // Nền mờ, đồng thời chặn mọi cú chạm lọt xuống trận đấu
    this.add.rectangle(width / 2, height / 2, MAX_W, height, 0x14081f, 0.72).setInteractive();
    this.add.text(width / 2, 96, 'PAUSED', bold(78, '#ffd84a', 13)).setOrigin(0.5).setRotation(-0.04).setShadow(6, 6, '#d0347f', 0, true, true);
    this.add.text(width / 2, 162, stageName, bold(26, '#ffffff')).setOrigin(0.5);
    if (tip) this.add.text(width / 2, 194, tip, bold(18, '#d9c8ff', 4)).setOrigin(0.5);

    const leave = (key, data) => {
      play('ui_ok');
      this.scene.stop('GameScene');
      this.scene.start(key, data);
    };
    const defs = [
      ['RESUME', () => this.resume()],
      ['RESTART', () => leave('GameScene', { chars, mode, stage, team, levels })],
      ...Object.keys(LEVELS).map((k) => [`${LEVELS[k].label}: ${fmtVolume(loadSettings()[k])}`, () => this.turn(k)]),
      ['CHANGE STAGE', () => leave('StageScene', { chars, mode, team, levels })],
      ['CHANGE CHARACTERS', () => leave(pickScene(mode), { mode })],
      ['MAIN MENU', () => leave('MenuScene')],
    ];
    this.items = defs.map(([label, go], i) => {
      const y = 240 + i * 56;
      const g = this.add.graphics({ x: width / 2, y });
      const text = this.add.text(width / 2, y, label, bold(28, '#ffd84a', 0)).setOrigin(0.5);
      const zone = this.add.zone(width / 2, y, 430, 54).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => i !== this.sel && this.pick(i));
      zone.on('pointerdown', () => {
        this.select(i);
        go();
      });
      return { g, text, go };
    });
    this.select(0);

    const [k1, k2] = loadSettings().keys.map((m) => Object.fromEntries(Object.entries(m).map(([a, c]) => [a, keyName(c)])));
    const line = (k) => `${k.up} ${k.left} ${k.down} ${k.right} · ${k.action} skill · ${k.cycle} switch`;
    const people = team ? team.coms.filter((c) => !c).length : { cvc: 0, com: 1 }[mode] ?? 2;
    const help = !people ? '' : people === 1
      ? `P1: ${k1.left} / ${k1.right} move · ${k1.up} jump · tap ${k1.down}: drop · release keys: attack · ${k1.action} skill · ${k1.cycle} switch skill`
      : `P1: ${line(k1)}      P2: ${line(k2)}\nRelease the stick / keys: attack that way   ·   Tap down: drop through   ·   ⇄: next skill`;
    this.add.text(width / 2, height - 62, help, { ...bold(17, '#d9c8ff', 4), align: 'center', lineSpacing: 5 }).setOrigin(0.5);

    const kb = this.input.keyboard;
    const on = (keys, fn) => keys.forEach((k) => kb.on('keydown-' + k, (e) => !e.repeat && fn()));
    on(['W', 'UP'], () => this.pick(this.sel - 1));
    on(['S', 'DOWN'], () => this.pick(this.sel + 1));
    on(['ENTER', 'SPACE'], () => this.items[this.sel].go());
    // Đợi một nhịp để phím vừa dùng để dừng không mở lại trận ngay
    this.time.delayedCall(120, () => on(['P', 'ESC'], () => this.resume()));
  }

  // Bấm dòng SOUND hay MUSIC: mở ô gõ âm lượng, xong thì lưu luôn
  turn(k) {
    const { text } = this.items[this.sel];
    const s = loadSettings();
    askVolume(k, s[k], (v) => {
      saveSettings({ ...s, [k]: v });
      play('ui_move');
      text.setText(`${LEVELS[k].label}: ${fmtVolume(v)}`);
    });
  }

  pick(i) {
    play('ui_move');
    this.select(i);
  }

  resume() {
    play('ui_resume');
    this.scene.resume('GameScene');
    this.scene.stop();
  }

  select(i) {
    const n = this.items.length;
    this.sel = (i + n) % n;
    this.items.forEach((it, k) => {
      const on = k === this.sel;
      const box = (dx, dy, w, h, c) => {
        it.g.fillStyle(c, 1);
        it.g.fillPoints([{ x: -w / 2 - 8 + dx, y: h / 2 + dy }, { x: w / 2 - 8 + dx, y: h / 2 + dy }, { x: w / 2 + 8 + dx, y: -h / 2 + dy }, { x: -w / 2 + 8 + dx, y: -h / 2 + dy }], true);
      };
      it.g.clear();
      box(6, 6, 400, 46, PINK);
      box(0, 0, 410, 54, INK);
      box(0, 0, 400, 46, on ? GOLD : 0x2a1640);
      it.text.setColor(on ? '#14081f' : '#ffd84a');
    });
  }
}
