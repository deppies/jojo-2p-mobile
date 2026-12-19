import Phaser from 'phaser';
import { addFullscreenButton } from './screen.js';
import { loadSettings, saveSettings, stepMultiplier, fmtMul, DEFAULTS } from './settings.js';

// Cùng phong cách màn chọn nhân vật: nền tím, chữ vàng viền mực, bóng hồng, khung nghiêng
const FONT = 'Impact, "Arial Black", "Arial Narrow Bold", sans-serif';
const GOLD = 0xffd84a;
const INK = 0x14081f;
const PINK = 0xd0347f;
const bold = (size, color = '#ffd84a', stroke = 8) => ({ fontFamily: FONT, fontSize: size + 'px', color, stroke: '#14081f', strokeThickness: stroke });
const BTN_W = 460;
const BTN_H = 76;
const GAP = 98;

// Màn Start: VERSUS (PvP / Player vs COM / COM vs COM) và SETTINGS (hệ số máu, hệ số sát thương).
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
    const { width } = this.scale;
    this.settings = loadSettings();
    this.drawBackground();
    addFullscreenButton(this, width - 48, 44);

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
    on(['W', 'UP'], () => this.select(this.sel - 1));
    on(['S', 'DOWN'], () => this.select(this.sel + 1));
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
          { label: 'BACK', go: () => this.back(), small: true },
        ],
      },
      settings: {
        sub: 'SETTINGS',
        back: 'main',
        compact: true, // nhiều dòng: nút thấp hơn, xếp sát hơn
        items: [
          { label: 'HEALTH', key: 'hpMul', value: () => fmtMul(s.hpMul) },
          { label: 'DAMAGE', key: 'dmgMul', value: () => fmtMul(s.dmgMul) },
          { label: 'GIMMICKS', key: 'gimmicks', value: () => (s.gimmicks ? 'ON' : 'OFF'), step: (v) => !v },
          { label: 'RESET', go: () => this.resetSettings(), small: true },
          { label: 'BACK', go: () => this.back(), small: true },
        ],
      },
    };
  }

  showPage(name) {
    const { width } = this.scale;
    const page = this.pages()[name];
    this.page = name;
    this.lockUntil = this.time.now + 180;
    for (const it of this.items) it.c.destroy();
    this.subtitle.setText(page.sub);

    const top = name === 'main' ? 360 : name === 'versus' ? 318 : page.compact ? 292 : 330;
    let cy = top;
    this.items = page.items.map((def, i) => {
      let y = top + i * (def.small ? GAP * 0.9 : GAP);
      if (page.compact) {
        // cộng dồn: mỗi dòng cách dòng trước theo chiều cao của cả hai
        const step = (d) => (d.small ? 0.84 : 1) * GAP * 0.82;
        if (i > 0) cy += (step(page.items[i - 1]) + step(def)) / 2;
        y = cy;
      }
      const c = this.add.container(width / 2, y);
      const w = def.small ? BTN_W * 0.6 : BTN_W;
      const h = BTN_H * (def.small ? (page.compact ? 0.72 : 0.78) : page.compact ? 0.84 : 1);
      const g = this.add.graphics();
      const label = this.add.text(def.key ? -w / 2 + 40 : 0, 0, def.label, bold(def.small ? 30 : 38, '#ffd84a', 0)).setOrigin(def.key ? 0 : 0.5, 0.5);
      c.add([g, label]);
      const it = { def, c, g, w, h, label };
      if (def.key) {
        // Dòng chỉnh giá trị: ◀ ×1 ▶ ở bên phải
        const vx = w / 2 - 110;
        it.value = this.add.text(vx, 0, def.value(), bold(def.size || 36, '#ffffff', 0)).setOrigin(0.5);
        it.arrows = [-1, 1].map((d) => {
          const pts = d > 0 ? [0, 0, 0, 30, 22, 15] : [22, 0, 22, 30, 0, 15];
          return this.add.triangle(vx + d * 78, 0, ...pts, GOLD, 1).setStrokeStyle(3, INK);
        });
        c.add([it.value, ...it.arrows]);
      }
      // Vùng chạm: cả nút; dòng giá trị thì chạm nửa trái giảm, nửa phải tăng
      const zone = this.add.zone(0, 0, w + 30, h + 14).setInteractive({ useHandCursor: true });
      c.add(zone);
      zone.on('pointerdown', (ptr, lx) => {
        this.select(i);
        if (def.key) {
          const vx = w / 2 - 110;
          const local = lx - (w + 30) / 2;
          if (local > vx - 40) this.change(local < vx ? -1 : 1);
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
    if (it.def.key) return this.change(1);
    this.cameras.main.flash(120, 255, 216, 74, true);
    it.def.go();
  }

  change(d) {
    const it = this.items[this.sel];
    if (!it || !it.def.key) return;
    const k = it.def.key;
    this.settings[k] = (it.def.step || stepMultiplier)(this.settings[k], d);
    saveSettings(this.settings);
    it.value.setText(it.def.value());
    it.value.setScale(1.3);
    this.tweens.add({ targets: it.value, scale: 1, duration: 160, ease: 'Back.easeOut' });
  }

  resetSettings() {
    this.settings = { ...DEFAULTS };
    saveSettings(this.settings);
    const sel = this.sel;
    this.showPage('settings');
    this.select(sel, false);
  }

  back() {
    const to = this.pages()[this.page].back;
    if (to) this.showPage(to);
  }

  startSelect(mode) {
    this.time.delayedCall(120, () => this.scene.start('SelectScene', { mode }));
  }

  // ---------- Nền ----------
  drawBackground() {
    const { width, height } = this.scale;
    if (!this.textures.exists('menu-bg')) {
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillGradientStyle(0x4a1670, 0x1b0c33, 0x1b0c33, 0x6a1d4f, 1);
      g.fillRect(0, 0, width, height);
      // Tia sáng tỏa từ giữa
      g.fillStyle(0xffd84a, 0.05);
      const cx = width / 2;
      const cy = 380;
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        const w = 0.04;
        g.fillTriangle(cx, cy, cx + Math.cos(a - w) * 900, cy + Math.sin(a - w) * 900, cx + Math.cos(a + w) * 900, cy + Math.sin(a + w) * 900);
      }
      // Chấm lưới to dần về hai góc
      for (let y = 0; y <= height; y += 22) {
        for (let x = (y / 22) % 2 ? 11 : 0; x <= width; x += 22) {
          const t = Math.max(1 - Math.hypot(x, y) / 700, 1 - Math.hypot(width - x, height - y) / 700, 0);
          if (t > 0.02) {
            g.fillStyle(0xffffff, 0.07);
            g.fillCircle(x, y, 1 + t * 5);
          }
        }
      }
      const t = this.textures.addDynamicTexture('menu-bg', width, height);
      t.draw(g);
      g.destroy();
    }
    this.add.image(0, 0, 'menu-bg').setOrigin(0).setDepth(-10);
    this.add
      .text(width / 2, height - 34, 'W/S or ↑/↓ choose · Enter select · A/D change · Esc back', { fontFamily: FONT, fontSize: '17px', color: '#d9c8ff', stroke: '#14081f', strokeThickness: 4 })
      .setOrigin(0.5);
  }
}
