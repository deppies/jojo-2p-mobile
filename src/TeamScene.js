import Phaser from 'phaser';
import { BASE_W, BASE_H, addFullscreenButton, menuBackground, menuLayout } from './screen.js';
import { fmtMul, loadSettings } from './settings.js';
import { play } from './audio/engine.js';
import { LABELS, TEAMS, TEAM_COLORS, isOutnumbered, isReady, levelOf, loadSetup, sizes, stepMul, stepSlot, stepSlotLevel, stepTeam } from './teamsetup.js';

const FONT = 'Impact, "Arial Black", "Arial Narrow Bold", sans-serif';
const GOLD = 0xffd84a;
const INK = 0x14081f;
const PINK = 0xd0347f;
const bold = (size, color = '#ffd84a', stroke = 8) => ({ fontFamily: FONT, fontSize: size + 'px', color, stroke: '#14081f', strokeThickness: stroke });
const COL = 298; // hai cột cách nhau
const SW = 262; // bề rộng một ô
const ROW = { kind: 205, team: 292, level: 358, hp: 432, dmg: 492 }; // từng hàng của một cột
const SUM_Y = 566; // dòng tóm tắt trận: 2 VS 1 VS 1

// Màn chuẩn bị TEAM BATTLE: bốn cột, mỗi cột là người 1, người 2, máy hay để trống, và tự chọn phe TEAM 1 tới TEAM 4; máy có mức khó riêng; ai một mình một phe mà phe khác đông hơn thì có hệ số máu, sát thương riêng.
// Chạm nửa trái, nửa phải của ô để đổi. Bàn phím: WASD hay mũi tên để đi giữa các ô, Enter/F/L để đổi, Esc quay lại.
export default class TeamScene extends Phaser.Scene {
  constructor() {
    super('TeamScene');
  }

  create() {
    this.setup = loadSetup(this.registry);
    this.settings = loadSettings();
    this.leaving = false;
    menuBackground(this);
    menuLayout(this, { right: addFullscreenButton(this, BASE_W - 48, 44).map((o) => [o, 48]) });
    this.add.text(BASE_W / 2, 70, 'TEAM BATTLE', bold(60, '#ffd84a', 12)).setOrigin(0.5).setRotation(-0.03).setShadow(7, 7, '#d0347f', 0, true, true);
    this.sum = this.add.text(BASE_W / 2, SUM_Y, '', bold(34, '#ffffff', 7)).setOrigin(0.5);
    this.add.text(BASE_W / 2, BASE_H - 28, 'WASD or arrows move · Enter change · Esc back · tap a box to change it', bold(17, '#d9c8ff', 4)).setOrigin(0.5);

    this.items = [];
    this.focus = 'next';
    this.build();

    this.lockUntil = this.time.now + 180;
    const kb = this.input.keyboard;
    const on = (keys, fn) => keys.forEach((k) => kb.on('keydown-' + k, (e) => !e.repeat && this.time.now > this.lockUntil && fn()));
    on(['A', 'LEFT'], () => this.walk(-1, 0));
    on(['D', 'RIGHT'], () => this.walk(1, 0));
    on(['W', 'UP'], () => this.walk(0, -1));
    on(['S', 'DOWN'], () => this.walk(0, 1));
    on(['ENTER', 'SPACE', 'F', 'L'], () => this.press(this.items.find((q) => q.id === this.focus), 1));
    on(['ESC'], () => this.back());
  }

  // Các ô lúc này: { id, x, y, w, h, text, step(d) hoặc go() }
  list() {
    const { setup, settings } = this;
    const out = [];
    setup.slots.forEach((kind, i) => {
      const x = BASE_W / 2 + (i - 1.5) * COL;
      const team = kind === 'empty' ? -1 : setup.teams[i];
      out.push({ id: 's' + i, x, y: ROW.kind, w: SW, h: 90, size: 36, text: LABELS[kind], team, step: (d) => stepSlot(setup, i, d) });
      if (team < 0) return;
      const row = (key, name, text, step) => out.push({ id: key + i, x, y: ROW[key], w: SW, h: 48, size: 25, name, text, step });
      out.push({ id: 'team' + i, x, y: ROW.team, w: SW, h: 52, size: 29, text: TEAMS[team], team, step: (d) => stepTeam(setup, i, d) });
      if (kind === 'com') row('level', 'LEVEL', levelOf(setup, i, settings).toUpperCase(), (d) => stepSlotLevel(setup, i, d, settings));
      if (!isOutnumbered(setup, i)) return;
      row('hp', 'HEALTH', fmtMul(setup.hp[i]), (d) => stepMul(setup, 'hp', i, d));
      row('dmg', 'DAMAGE', fmtMul(setup.dmg[i]), (d) => stepMul(setup, 'dmg', i, d));
    });
    out.push({ id: 'back', x: BASE_W / 2 - 130, y: 640, w: 180, h: 52, size: 26, text: 'BACK', go: () => this.back() });
    out.push({ id: 'next', x: BASE_W / 2 + 100, y: 640, w: 220, h: 52, size: 32, text: 'NEXT', go: () => this.next() });
    return out;
  }

  build() {
    for (const it of this.items) it.c.destroy();
    this.items = this.list().map((it) => {
      const c = this.add.container(it.x, it.y);
      const g = this.add.graphics();
      const mid = it.name ? it.w * 0.2 : 0; // có tên dòng thì giá trị nằm bên phải
      const text = this.add.text(mid, 0, it.text, bold(it.size, '#ffd84a', 0)).setOrigin(0.5);
      c.add([g, text]);
      const name = it.name && this.add.text(-it.w / 2 + 16, 0, it.name, bold(it.size - 4, '#ffd84a', 0)).setOrigin(0, 0.5);
      if (name) c.add(name);
      const reach = it.name ? it.w * 0.3 - 16 : it.w / 2 - 18; // mũi tên cách giá trị bấy nhiêu
      const arrows = it.step ? [-1, 1].map((d) => this.add.triangle(mid + d * reach, 0, ...(d > 0 ? [0, 0, 0, 22, 16, 11] : [16, 0, 16, 22, 0, 11]), GOLD, 1)) : [];
      c.add(arrows);
      const zone = this.add.zone(0, 0, it.w + 12, it.h + 12).setInteractive({ useHandCursor: true });
      zone.on('pointerdown', (ptr, lx) => this.press(it, lx - (it.w + 12) / 2 < mid ? -1 : 1));
      c.add(zone);
      return Object.assign(it, { c, g, label: text, sub: name, arrows });
    });
    const ok = isReady(this.setup);
    this.sum.setText(ok ? sizes(this.setup).join(' VS ') : 'PICK AT LEAST 2 TEAMS').setColor(ok ? '#ffffff' : '#ff8a8a');
    if (!this.items.some((q) => q.id === this.focus)) this.focus = 'next';
    this.paint();
  }

  paint() {
    for (const it of this.items) {
      const on = it.id === this.focus;
      const main = it.id === 'next' && isReady(this.setup);
      const box = (m, dx, dy, color) => {
        it.g.fillStyle(color, 1);
        const [a, b] = [it.w / 2 + m, it.h / 2 + m];
        it.g.fillPoints([{ x: -a - 5 + dx, y: b + dy }, { x: a - 5 + dx, y: b + dy }, { x: a + 5 + dx, y: -b + dy }, { x: -a + 5 + dx, y: -b + dy }], true);
      };
      it.g.clear();
      box(0, 6, 7, PINK);
      box(on ? 7 : 4, 0, 0, on ? 0xffffff : INK);
      box(0, 0, 0, main ? GOLD : it.team === undefined ? 0x2a1640 : it.team < 0 ? 0x1b1026 : TEAM_COLORS[it.team]);
      const color = main ? '#14081f' : it.team === undefined ? '#ffd84a' : it.team < 0 ? '#8f7fae' : '#14081f';
      it.label.setColor(it.name ? '#ffffff' : color);
      for (const a of it.arrows) a.setFillStyle(it.team >= 0 ? INK : GOLD);
    }
  }

  // Sang ô gần nhất theo hướng vừa bấm
  walk(dx, dy) {
    const from = this.items.find((q) => q.id === this.focus);
    let best = null;
    let low = Infinity;
    for (const q of this.items) {
      if (q === from) continue;
      const along = (q.x - from.x) * dx + (q.y - from.y) * dy;
      const off = Math.abs((q.x - from.x) * dy) + Math.abs((q.y - from.y) * dx);
      if (along < 10 || (dx && off > 60)) continue;
      const score = along + off * (dx ? 3 : 0.8);
      if (score < low) [best, low] = [q, score];
    }
    if (!best) return;
    play('ui_move');
    this.focus = best.id;
    this.paint();
  }

  press(it, d) {
    if (!it || this.leaving) return;
    this.focus = it.id;
    if (it.go) return it.go();
    play('ui_move');
    it.step(d);
    this.build();
    const now = this.items.find((q) => q.id === it.id);
    if (!now) return;
    now.label.setScale(1.25);
    this.tweens.add({ targets: now.label, scale: 1, duration: 160, ease: 'Back.easeOut' });
  }

  next() {
    if (!isReady(this.setup)) return void play('ui_back'); // cả bọn cùng một phe
    this.leaving = true;
    play('ui_ok');
    this.cameras.main.flash(120, 255, 216, 74, true);
    this.time.delayedCall(120, () => this.scene.start('TeamPickScene'));
  }

  back() {
    if (this.leaving) return;
    this.leaving = true;
    play('ui_back');
    this.scene.start('MenuScene');
  }
}
