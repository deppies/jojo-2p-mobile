import Phaser from 'phaser';
import './lightarc.js';
import MenuScene from './MenuScene.js';
import SelectScene from './SelectScene.js';
import TeamScene from './TeamScene.js';
import TeamPickScene from './TeamPickScene.js';
import StageScene from './StageScene.js';
import GameScene from './GameScene.js';
import PauseScene from './PauseScene.js';
import LayoutScene from './LayoutScene.js';
import KeysScene from './KeysScene.js';
import { BASE_H, gameWidth, watchScreenSize } from './screen.js';
import { TUNE as RULES } from './rules.js';
import { CHARACTERS } from './characters.js';
import { initAudio } from './audio/engine.js';
import { initMusic, musicState, nextSong, stepMusic } from './audio/music.js';
import { loadSettings } from './settings.js';

// Cấu hình game: cao 720, rộng 1280-2000 theo tỉ lệ màn hình để phủ kín, không hở hai bên (xem screen.js).
// Vật lý dùng Matter.js có sẵn trong Phaser 3.
const config = {
  type: Phaser.AUTO,
  parent: 'game',
  width: gameWidth(window.innerWidth, window.innerHeight),
  height: BASE_H,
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
  scene: [MenuScene, SelectScene, TeamScene, TeamPickScene, StageScene, GameScene, PauseScene, LayoutScene, KeysScene],
};

const game = new Phaser.Game(config);
watchScreenSize(game);
initAudio(loadSettings().volume);
initMusic(loadSettings().music);
// Nhạc nền: trong trận thì nhạc trận, còn lại nhạc menu; ngưng lúc tạm dừng và lúc dừng thời gian
game.events.once('ready', () => {
  const g = game.scene.getScene('GameScene');
  g.events.on('create', nextSong);
  game.events.on('step', () => {
    const paused = game.scene.isPaused('GameScene');
    const fight = paused || game.scene.isActive('GameScene');
    stepMusic(fight ? 'battle' : 'menu', fight && (paused || !!g.stop));
  });
});
if (import.meta.env.DEV) {
  // Chỉ để kiểm tra khi phát triển (không có trong bản game): skill web-game-playtest đọc trạng thái trận ở đây
  window.game = game;
  window.musicState = musicState;
  // Số liệu từng nhân vật (khối TUNE đầu src/moves/<tên>.js, nhân vật mới có tune là tự vào đây): đổi trong Console là có tác dụng ngay, tải lại trang thì về như cũ
  window.TUNE = Object.fromEntries(CHARACTERS.filter((c) => c.tune).map((c) => [c.id, c.tune]));
  window.TUNE.rules = RULES; // luật chung (src/rules.js)
  window.render_game_to_text = () => {
    const active = game.scene.getScenes(true).map((q) => q.scene.key);
    const g = game.scene.getScene('GameScene');
    const out = { scene: active.includes('PauseScene') ? 'PauseScene' : active[0] || '' };
    if (!g || !g.p1 || !(active.includes('GameScene') || active.includes('PauseScene'))) return JSON.stringify(out);
    const now = g.now;
    const one = (f, k) => ({
      [k + 'Char']: f.char.id, [k + 'Hurt']: f.hp < f.maxHp, [k + 'Air']: !f.isGrounded(),
      [k + 'BasicReady']: f.basicReady(now) >= 1, [k + 'SpecialReady']: f.specialReady(now) >= 1, [k + 'Held']: !!f.heldBy, [k + 'Stuck']: now < f.stuckUntil,
      [k + 'Sprint']: Math.abs(f.torso.velocity.x) > 7.2,
    });
    return JSON.stringify({ ...out, mode: g.mode, stage: g.stage.def.id, over: g.over, ...one(g.p1, 'p1'), ...one(g.p2, 'p2') });
  };
}
