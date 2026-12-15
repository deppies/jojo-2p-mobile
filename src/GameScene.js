import Phaser from 'phaser';

// Màn chơi mẫu: 2 quả bóng. Người 1 chạm nửa trái màn hình, người 2 chạm nửa phải.
// Mỗi lần chạm, quả bóng của mình nhảy về phía chỗ chạm.
export default class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  create() {
    this.buildWorld();

    this.p1 = this.makePlayer(0.25, 0x4aa3ff);
    this.p2 = this.makePlayer(0.75, 0xff5a5a);

    this.add
      .text(16, 16, 'Người 1: chạm bên TRÁI', { fontSize: '18px', color: '#4aa3ff' })
      .setScrollFactor(0);
    this.label2 = this.add
      .text(this.scale.width - 16, 16, 'Người 2: chạm bên PHẢI', { fontSize: '18px', color: '#ff5a5a' })
      .setOrigin(1, 0);

    this.input.on('pointerdown', (pointer) => {
      const player = pointer.x < this.scale.width / 2 ? this.p1 : this.p2;
      const dx = Phaser.Math.Clamp((pointer.x - player.x) / 200, -1, 1);
      player.setVelocity(dx * 8, -12);
    });

    this.scale.on('resize', () => {
      this.buildWorld();
      this.label2.setPosition(this.scale.width - 16, 16);
    });
  }

  buildWorld() {
    const { width, height } = this.scale;
    this.matter.world.setBounds(0, 0, width, height, 64, true, true, true, true);
  }

  makePlayer(xRatio, color) {
    const { width, height } = this.scale;
    const radius = 30;
    const circle = this.add.circle(width * xRatio, height / 2, radius, color);
    return this.matter.add.gameObject(circle, {
      shape: { type: 'circle', radius },
      restitution: 0.6,
      friction: 0.05,
    });
  }
}
