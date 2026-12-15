import Phaser from 'phaser';
import GameScene from './GameScene.js';

// Cấu hình game: dùng vật lý Matter.js có sẵn trong Phaser 3
const config = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#1d2330',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  input: { activePointers: 4 }, // cho phép nhiều ngón tay chạm cùng lúc (2 người chơi)
  physics: {
    default: 'matter',
    matter: { gravity: { y: 1 }, debug: false },
  },
  scene: [GameScene],
};

new Phaser.Game(config);
