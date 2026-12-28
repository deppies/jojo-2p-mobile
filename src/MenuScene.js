import Phaser from 'phaser';
import { BASE_W, BASE_H, addFullscreenButton, menuBackground, menuLayout } from './screen.js';
import { loadSettings, saveSettings, stepLevel, stepMultiplier, stepVolume, fmtMul, fmtVolume, DEFAULTS } from './settings.js';
import { play } from './audio/engine.js';
import { LEVELS as SOUNDS, askVolume } from './volumebox.js';

// Cùng phong cách màn chọn nhân vật: nền tím, chữ vàng viền mực, bóng hồng, khung nghiêng
const FONT = 'Impact, "Arial Black", "Arial Narrow Bold", sans-serif';
const GOLD = 0xffd84a;
const INK = 0x14081f;
const PINK = 0xd0347f;
const bold = (size, color = '#ffd84a', stroke = 8) => ({ fontFamily: FONT, fontSize: size + 'px', color, stroke: '#14081f', strokeThickness: stroke });
const BTN_W = 460;
const BTN_H = 76;
const GAP = 98;

// Màn Start: VERSUS (PvP / Player vs COM / COM vs COM, mức khó của máy), TEAM BATTLE (TeamScene) và SETTINGS (hệ số máu, sát thương, cơ chế map, âm lượng, CONTROLS: LayoutScene và KeysScene).
// Chạm vào nút; hoặc bàn phím: W/S hay mũi tên lên/xuống để chọn, Enter/F/L để bấm,
// A/D hay mũi tên trái/phải để đổi giá trị, Esc để quay lại.
export default class MenuScene extends Phaser.Scene {
  constructor() {
    super('MenuScene');
  }

  init(data) {
    this.page = (data && data.page) || 'main';
  }

  create() {
    const width = BASE_W;
    this.settings = loadSettings();
    this.drawBackground();
    menuLayout(this, { right: addFullscreenButton(this, width - 48, 44).map((o) => [o, 48]) });

    const title = this.add.text(width / 2, 120, 'JOJO 2P', bold(118, '#ffd84a', 16)).setOrigin(0.5).setRotation(-0.04);
    title.setShadow(9, 9, '#d0347f', 0, true, true);
    this.tweens.add({ targets: title, scale: 1.04, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.subtitle = this.add.text(width / 2, 218, '', bold(30, '#ffffff', 7)).setOrigin(0.5).setRotation(-0.02);

    this.items = [];
    this.sel = 0;
    this.showPage(this.page);

    // Bỏ qua phím lặp khi giữ, và phím bấm ngay sau khi vừa đổi trang (tránh một lần bấm xuyên qua 2 trang)
    const kb = this.input.keyboard;
    const on = (keys, fn) => {
      for (const k of keys) {
        kb.on('keydown-' + k, (e) => {
          if (e.repeat || this.time.now < this.lockUntil) return;
          fn();
        });
      }
    };
    on(['W', 'UP'], () => (play('ui_move'), this.select(this.sel - 1)));
    on(['S', 'DOWN'], () => (play('ui_move'), this.select(this.sel + 1)));
    on(['A', 'LEFT'], () => this.change(-1));
    on(['D', 'RIGHT'], () => this.change(1));
    on(['ENTER', 'SPACE', 'F', 'L'], () => this.press(this.sel));
    on(['ESC'], () => this.back());
  }

  // ---------- Các trang ----------
  pages() {
    const s = this.settings;
    return {
      main: {
        sub: '',
        items: [
          { label: 'VERSUS', go: () => this.showPage('versus') },
          { label: 'TEAM BATTLE', go: () => this.open('TeamScene') },
          { label: 'SETTINGS', go: () => this.showPage('settings') },
        ],
      },
      versus: {
        sub: 'VERSUS',
        back: 'main',
        compact: true,
        items: [
          { label: 'PLAYER VS PLAYER', go: () => this.startSelect('pvp') },
          { label: 'PLAYER VS COM', go: () => this.startSelect('com') },
          { label: 'COM VS COM', go: () => this.startSelect('cvc') },
          { label: 'COM LEVEL', key: 'level', value: () => s.level.toUpperCase(), step: stepLevel, size: 28 },
          { label: 'BACK', go: () => this.back(), small: true },
        ],
      },
      settings: {
        sub: 'SETTINGS',
        back: 'main',
        compact: true, // nhiều dòng: nút thấp hơn, xếp sát hơn
        tight: true, // tám dòng: nút thấp hơn nữa, sát hơn nữa
        items: [
          { label: 'HEALTH', key: 'hpMul', value: () => fmtMul(s.hpMul) },
          { label: 'DAMAGE', key: 'dmgMul', value: () => fmtMul(s.dmgMul) },
          { label: 'GIMMICKS', key: 'gimmicks', value: () => (s.gimmicks ? 'ON' : 'OFF'), step: (v) => !v },
          { label: 'SOUND', key: 'volume', value: () => fmtVolume(s.volume), step: stepVolume, type: () => this.typeVolume() },
          { label: 'MUSIC', key: 'music', value: () => fmtVolume(s.music), step: stepVolume, type: () => this.typeVolume() },
          { label: 'CONTROLS', go: () => this.showPage('controls') },
          { label: 'RESET', go: () => this.resetSettings(), small: true },
          { label: 'BACK', go: () => this.back(), small: true },
        ],
      },
      controls: {
        sub: 'CONTROLS',
        back: 'settings',
        compact: true,
        items: [
          { label: 'TOUCH LAYOUT', go: () => this.open('LayoutScene') },
          { label: 'KEYBOARD', go: () => this.open('KeysScene') },
          { label: 'BACK', go: () => this.back(), small: true },
        ],
      },
    };
  }

  showPage(name) {
    const width = BASE_W;
    const page = this.pages()[name];
    this.page = name;
    this.lockUntil = this.time.now + 180;
    for (const it of this.items) it.c.destroy();
    this.subtitle.setText(page.sub);

    const top = name === 'main' ? 360 : name === 'versus' ? 318 : page.tight ? 266 : page.compact ? 292 : 330;
    let cy = top;
    this.items = page.items.map((def, i) => {
      let y = top + i * (def.small ? GAP * 0.9 : GAP);
      if (page.compact) {
        // cộng dồn: mỗi dòng cách dòng trước theo chiều cao của cả hai
        const step = (d) => (d.small ? 0.84 : 1) * GAP * (page.tight ? 0.57 : 0.82);
        if (i > 0) cy += (step(page.items[i - 1]) + step(def)) / 2;
        y = cy;
      }
      const c = this.add.container(width / 2, y);
      const w = def.small ? BTN_W * 0.6 : BTN_W;
      const h = BTN_H * (page.tight ? (def.small ? 0.5 : 0.57) : def.small ? (page.compact ? 0.72 : 0.78) : page.compact ? 0.84 : 1);
      const g = this.add.graphics();
      const label = this.add.text(def.key ? -w / 2 + 40 : 0, 0, def.label, bold(page.tight ? (def.small ? 27 : 32) : def.small ? 30 : 38, '#ffd84a', 0)).setOrigin(def.key ? 0 : 0.5, 0.5);
      c.add([g, label]);
      const it = { def, c, g, w, h, label };
      if (def.key) {
        // Dòng chỉnh giá trị: ◀ ×1 ▶ ở bên phải
        const vx = w / 2 - 110;
        it.value = this.add.text(vx, 0, def.value(), bold(def.size || (page.tight ? 31 : 36), '#ffffff', 0)).setOrigin(0.5);
        it.arrows = [-1, 1].map((d) => {
          const pts = d > 0 ? [0, 0, 0, 30, 22, 15] : [22, 0, 22, 30, 0, 15];
          return this.add.triangle(vx + d * 78, 0, ...pts, GOLD, 1).setStrokeStyle(3, INK);
        });
        c.add([it.value, ...it.arrows]);
      }
      // Vùng chạm: cả nút; dòng giá trị thì chạm nửa trái giảm, nửa phải tăng. Dòng gõ số được (def.type): chạm vào số hay tên dòng thì mở ô gõ, chạm mũi tên thì tăng giảm
      const zone = this.add.zone(0, 0, w + 30, h + (page.tight ? 10 : 14)).setInteractive({ useHandCursor: true });
      c.add(zone);
      zone.on('pointerdown', (ptr, lx) => {
        this.select(i);
        if (def.key) {
          const vx = w / 2 - 110;
          const local = lx - (w + 30) / 2;
          if (def.type && (local < vx - 110 || Math.abs(local - vx) < 48)) def.type();
          else if (local > vx - 110) this.change(local < vx ? -1 : 1);
          else this.change(1);
        } else this.press(i);
      });
      return it;
    });
    this.select(0, false);
  }

  // Vẽ khung nút nghiêng: bóng hồng, viền mực, nền tím; nút đang chọn nền vàng chữ mực
  paint(it, on) {
    const { g, w, h } = it;
    const sl = 16;
    const box = (dx, dy, ww, hh, color, alpha = 1) => {
      g.fillStyle(color, alpha);
      g.fillPoints(
        [{ x: -ww / 2 + dx, y: hh / 2 + dy }, { x: ww / 2 + dx, y: hh / 2 + dy }, { x: ww / 2 + sl + dx, y: -hh / 2 + dy }, { x: -ww / 2 + sl + dx, y: -hh / 2 + dy }],
        true,
      );
    };
    g.clear();
    box(-sl / 2 + 8, 8, w, h, PINK);
    box(-sl / 2, 0, w + 12, h + 12, INK);
    box(-sl / 2, 0, w, h, on ? GOLD : 0x2a1640);
    if (!on) box(-sl / 2, -h / 2 + 6, w - 6, 4, GOLD, 0.35);
    it.label.setColor(on ? '#14081f' : '#ffd84a');
    if (it.value) {
      it.value.setColor(on ? '#14081f' : '#ffffff');
      for (const a of it.arrows) a.setFillStyle(on ? INK : GOLD).setStrokeStyle(3, on ? GOLD : INK);
    }
  }

  select(i, animate = true) {
    const n = this.items.length;
    this.sel = (i + n) % n;
    this.items.forEach((it, k) => {
      const on = k === this.sel;
      this.paint(it, on);
      this.tweens.killTweensOf(it.c);
      if (animate && on) {
        it.c.setScale(1.08);
        this.tweens.add({ targets: it.c, scale: 1, duration: 160, ease: 'Back.easeOut' });
      } else it.c.setScale(1);
    });
  }

  press(i) {
    const it = this.items[i];
    if (!it) return;
    if (it.def.type) return it.def.type();
    if (it.def.key) return this.change(1);
    if (it.def.label !== 'BACK') play('ui_ok'); // BACK có tiếng riêng (back)
    this.cameras.main.flash(120, 255, 216, 74, true);
    it.def.go();
  }

  change(d) {
    const it = this.items[this.sel];
    if (!it || !it.def.key) return;
    const k = it.def.key;
    this.put(it, (it.def.step || stepMultiplier)(this.settings[k], d));
  }

  typeVolume() {
    const it = this.items[this.sel];
    askVolume(it.def.key, this.settings[it.def.key], (v) => this.put(it, v));
  }

  // Đổi giá trị của một dòng, lưu luôn
  put(it, v) {
    this.settings[it.def.key] = v;
    saveSettings(this.settings);
    this.applySound();
    play('ui_move');
    it.value.setText(it.def.value());
    it.value.setScale(1.3);
    this.tweens.add({ targets: it.value, scale: 1, duration: 160, ease: 'Back.easeOut' });
  }

  applySound() {
    for (const k in SOUNDS) SOUNDS[k].set(this.settings[k]);
  }

  resetSettings() {
    this.settings = { ...this.settings, ...DEFAULTS }; // chỗ đặt nút và phím có nút RESET riêng ở màn của chúng
    saveSettings(this.settings);
    this.applySound();
    const sel = this.sel;
    this.showPage('settings');
    this.select(sel, false);
  }

  back() {
    const to = this.pages()[this.page].back;
    if (!to) return;
    play('ui_back');
    this.showPage(to);
  }

  open(key) {
    this.time.delayedCall(120, () => this.scene.start(key));
  }

  startSelect(mode) {
    this.time.delayedCall(120, () => this.scene.start('SelectScene', { mode }));
  }

  // ---------- Nền ----------
  drawBackground() {
    const width = BASE_W;
    const height = BASE_H;
    menuBackground(this);
    this.add
      .text(width / 2, height - 34, 'W/S or ↑/↓ choose · Enter select · A/D change · Esc back', { fontFamily: FONT, fontSize: '17px', color: '#d9c8ff', stroke: '#14081f', strokeThickness: 4 })
      .setOrigin(0.5);
  }
}
