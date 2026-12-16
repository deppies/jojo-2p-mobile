import Phaser from 'phaser';
import Fighter from './Fighter.js';
import Controls from './Controls.js';

const FLOOR_Y = 640;
const DAMAGE = 10;

// Màn đấu: 2 người que trên cùng một màn hình
export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    const { width, height } = this.scale;
    this.over = false;

    // Sàn đấu và tường hai bên
    this.matter.world.setBounds(0, -600, width, FLOOR_Y + 600, 100);
    this.add.rectangle(width / 2, (FLOOR_Y + height) / 2, width, height - FLOOR_Y, 0x2c3446);
    this.add.rectangle(width / 2, FLOOR_Y + 2, width, 4, 0x55607a);

    this.p1 = new Fighter(this, width * 0.3, FLOOR_Y, 0x4aa3ff, -1, 1);
    this.p2 = new Fighter(this, width * 0.7, FLOOR_Y, 0xff5a5a, -2, -1);
    this.fighters = [this.p1, this.p2];

    this.gfx = this.add.graphics();
    this.ui = this.add.graphics().setDepth(5);
    this.controls = new Controls(this);

    this.add.text(40, 58, 'XANH', { fontSize: '20px', color: '#4aa3ff', fontStyle: 'bold' }).setDepth(5);
    this.add
      .text(width - 40, 58, 'ĐỎ', { fontSize: '20px', color: '#ff5a5a', fontStyle: 'bold' })
      .setOrigin(1, 0)
      .setDepth(5);
    this.fpsText = this.add.text(width / 2, 24, '', { fontSize: '16px', color: '#9aa4b8' }).setOrigin(0.5, 0).setDepth(5);

    // Phát hiện cú đấm trúng
    this.matter.world.on('collisionstart', (event) => {
      for (const pair of event.pairs) {
        this.checkHit(pair.bodyA, pair.bodyB);
        this.checkHit(pair.bodyB, pair.bodyA);
      }
    });
  }

  checkHit(a, b) {
    const attacker = a.fighter;
    const target = b.fighter;
    if (!attacker || !target || attacker === target || this.over) return;
    const now = this.time.now;
    if (a !== attacker.activeFist || now >= attacker.attackUntil) return;

    attacker.attackUntil = 0; // mỗi cú đấm chỉ trúng một lần
    target.takeHit(attacker.face, DAMAGE, now);
    this.cameras.main.shake(80, 0.004);
    if (target.hp <= 0) this.endMatch(attacker);
  }

  endMatch(winner) {
    this.over = true;
    const { width, height } = this.scale;
    const name = winner === this.p1 ? 'XANH' : 'ĐỎ';
    const color = winner === this.p1 ? '#4aa3ff' : '#ff5a5a';
    this.add
      .text(width / 2, height / 2 - 80, `${name} THẮNG!`, { fontSize: '64px', color, fontStyle: 'bold' })
      .setOrigin(0.5)
      .setDepth(20);
    const btn = this.add
      .rectangle(width / 2, height / 2 + 10, 260, 70, 0xffffff, 0.15)
      .setStrokeStyle(3, 0xffffff, 0.8)
      .setDepth(20)
      .setInteractive({ useHandCursor: true });
    this.add
      .text(width / 2, height / 2 + 10, 'Chơi lại', { fontSize: '32px', color: '#ffffff' })
      .setOrigin(0.5)
      .setDepth(21);
    this.add
      .text(width / 2, height / 2 + 70, '(hoặc nhấn Enter)', { fontSize: '16px', color: '#9aa4b8' })
      .setOrigin(0.5)
      .setDepth(21);
    btn.on('pointerdown', () => this.scene.restart());
    this.input.keyboard.once('keydown-ENTER', () => this.scene.restart());
  }

  update(time) {
    const inputs = this.controls.read();
    const active = !this.over;
    this.p1.update(active ? inputs[0] : null, this.p2, time);
    this.p2.update(active ? inputs[1] : null, this.p1, time);

    this.gfx.clear();
    for (const f of this.fighters) f.draw(this.gfx, time);

    this.drawHealth();
    this.fpsText.setText(`${Math.round(this.game.loop.actualFps)} fps`);
  }

  drawHealth() {
    const { width } = this.scale;
    const w = 420;
    const g = this.ui;
    g.clear();
    const bar = (x, hp, color, fromRight) => {
      g.fillStyle(0x000000, 0.4);
      g.fillRect(x, 24, w, 26);
      g.fillStyle(color, 1);
      const fill = (w * hp) / 100;
      g.fillRect(fromRight ? x + w - fill : x, 24, fill, 26);
      g.lineStyle(2, 0xffffff, 0.6);
      g.strokeRect(x, 24, w, 26);
    };
    bar(40, this.p1.hp, 0x4aa3ff, false);
    bar(width - 40 - w, this.p2.hp, 0xff5a5a, true);
  }
}
