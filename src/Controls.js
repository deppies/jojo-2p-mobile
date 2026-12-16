import Phaser from 'phaser';

// Điều khiển cho 2 người: bàn phím trên máy tính, nút ảo trên màn hình cảm ứng.
// Người 1: A D (đi), W (nhảy), F (đánh). Người 2: mũi tên trái/phải (đi), mũi tên lên (nhảy), L (đánh).
const KEYS = [
  { left: 'A', right: 'D', jump: 'W', attack: 'F' },
  { left: 'LEFT', right: 'RIGHT', jump: 'UP', attack: 'L' },
];

const R = 52; // bán kính nút ảo

export default class Controls {
  constructor(scene) {
    this.scene = scene;
    this.keys = KEYS.map((map) => {
      const o = {};
      for (const [action, code] of Object.entries(map)) {
        o[action] = scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes[code]);
      }
      return o;
    });

    this.touch = scene.sys.game.device.input.touch;
    this.prevTouch = [{}, {}];
    this.buttons = [];
    if (this.touch) this.createButtons();
  }

  createButtons() {
    const { width, height } = this.scene.scale;
    const y = height - 70;
    const defs = [
      // Người 1 (góc trái dưới)
      { p: 0, action: 'left', x: 70, y, label: '◀' },
      { p: 0, action: 'right', x: 190, y, label: '▶' },
      { p: 0, action: 'jump', x: 330, y: y - 40, label: '▲' },
      { p: 0, action: 'attack', x: 450, y, label: '✊' },
      // Người 2 (góc phải dưới, đối xứng)
      { p: 1, action: 'attack', x: width - 450, y, label: '✊' },
      { p: 1, action: 'jump', x: width - 330, y: y - 40, label: '▲' },
      { p: 1, action: 'left', x: width - 190, y, label: '◀' },
      { p: 1, action: 'right', x: width - 70, y, label: '▶' },
    ];
    for (const d of defs) {
      const color = d.p === 0 ? 0x4aa3ff : 0xff5a5a;
      const circle = this.scene.add.circle(d.x, d.y, R, color, 0.22).setStrokeStyle(3, color, 0.7).setDepth(10);
      const text = this.scene.add
        .text(d.x, d.y, d.label, { fontSize: '36px', color: '#ffffff' })
        .setOrigin(0.5)
        .setAlpha(0.8)
        .setDepth(11);
      this.buttons.push({ ...d, circle, text });
    }
  }

  // Trạng thái nút ảo đang được giữ (nhiều ngón cùng lúc)
  touchHeld() {
    const held = [{}, {}];
    if (!this.touch) return held;
    const pointers = this.scene.input.manager.pointers.filter((p) => p.isDown);
    for (const b of this.buttons) {
      const on = pointers.some((p) => Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y) < R + 10);
      b.circle.setFillStyle(b.circle.fillColor, on ? 0.55 : 0.22);
      if (on) held[b.p][b.action] = true;
    }
    return held;
  }

  // Đọc điều khiển của cả 2 người. Nhảy và đánh chỉ tính lúc vừa bấm.
  read() {
    const held = this.touchHeld();
    const result = [0, 1].map((i) => {
      const k = this.keys[i];
      const h = held[i];
      const prev = this.prevTouch[i];
      return {
        left: k.left.isDown || !!h.left,
        right: k.right.isDown || !!h.right,
        jump: Phaser.Input.Keyboard.JustDown(k.jump) || (!!h.jump && !prev.jump),
        attack: Phaser.Input.Keyboard.JustDown(k.attack) || (!!h.attack && !prev.attack),
      };
    });
    this.prevTouch = held;
    return result;
  }
}
