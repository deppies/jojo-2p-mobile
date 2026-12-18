import Phaser from 'phaser';
import MenuScene from './MenuScene.js';
import SelectScene from './SelectScene.js';
import GameScene from './GameScene.js';
import { watchScreenSize } from './screen.js';

// Cấu hình game: màn hình ngang 1280x720, tự co giãn vừa màn hình.
// Vật lý dùng Matter.js có sẵn trong Phaser 3.
const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: 1280,
  height: 720,
  backgroundColor: '#1d2330',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    fullscreenTarget: document.documentElement, // cả trang, để lời nhắc xoay máy vẫn hiện được
  },
  input: { activePointers: 6 }, // nhiều ngón tay chạm cùng lúc cho 2 người chơi
  fps: { target: 60 },
  physics: {
    default: 'matter',
    matter: {
      gravity: { y: 1.2 },
      positionIterations: 8,
      velocityIterations: 6,
      constraintIterations: 4,
      debug: false,
    },
  },
  scene: [MenuScene, SelectScene, GameScene],
};

const game = new Phaser.Game(config);
watchScreenSize(game);
if (import.meta.env.DEV) window.game = game; // chỉ để kiểm tra khi phát triển
