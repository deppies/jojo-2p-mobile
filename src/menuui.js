// Nút nghiêng và kiểu chữ dùng chung cho các màn chỉnh điều khiển (LayoutScene, KeysScene), cùng phong cách với MenuScene.
export const FONT = 'Impact, "Arial Black", "Arial Narrow Bold", sans-serif';
export const GOLD = 0xffd84a;
export const INK = 0x14081f;
export const PINK = 0xd0347f;
export const bold = (size, color = '#ffd84a', stroke = 6) => ({ fontFamily: FONT, fontSize: size + 'px', color, stroke: '#14081f', strokeThickness: stroke });

import { play } from './audio/engine.js';

// Trả về { on(true/false): tô vàng, label(chữ), show(true/false) }
export function slantButton(scene, x, y, w, h, label, size, fn) {
  const g = scene.add.graphics({ x, y }).setDepth(20);
  const text = scene.add.text(x, y, label, bold(size, '#ffd84a', 0)).setOrigin(0.5).setDepth(21);
  const zone = scene.add.zone(x, y, w + 14, h + 8).setDepth(22).setInteractive({ useHandCursor: true });
  zone.on('pointerdown', (ptr, lx, ly, ev) => {
    ev.stopPropagation(); // không lọt xuống thứ nằm dưới
    play('ui_ok');
    fn();
  });
  const box = (dx, dy, ww, hh, c) => {
    g.fillStyle(c, 1);
    g.fillPoints([{ x: -ww / 2 - 6 + dx, y: hh / 2 + dy }, { x: ww / 2 - 6 + dx, y: hh / 2 + dy }, { x: ww / 2 + 6 + dx, y: -hh / 2 + dy }, { x: -ww / 2 + 6 + dx, y: -hh / 2 + dy }], true);
  };
  const b = {
    on(v) {
      g.clear();
      box(5, 5, w, h, PINK);
      box(0, 0, w + 8, h + 8, INK);
      box(0, 0, w, h, v ? GOLD : 0x2a1640);
      text.setColor(v ? '#14081f' : '#ffd84a');
      return b;
    },
    label(s) {
      text.setText(s);
      return b;
    },
    show(v) {
      for (const o of [g, text]) o.setVisible(v);
      zone.input.enabled = v;
      return b;
    },
    at(nx) {
      for (const o of [g, text, zone]) o.setX(nx);
      return b;
    },
  };
  return b.on(false);
}
