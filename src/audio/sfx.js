// Tiếng trong trận: như engine.js nhưng tự nghiêng trái phải theo chỗ xảy ra trên màn hình.
import { hold, play, track } from './engine.js';

// x: toạ độ map; không có thì phát ở giữa
function panOf(scene, x) {
  if (x === undefined || !scene.camView) return 0;
  const half = scene.scale.width / 2 / (scene.cameras.main.zoom || 1);
  return Math.max(-0.7, Math.min(0.7, ((x - scene.camView.x) / half) * 0.7));
}

// Một tiếng ngắn. o: { vol, rate, delay } như play
export const sfx = (scene, name, x, o) => play(name, { ...o, pan: panOf(scene, x) });
// Tiếng kéo dài, gọi mỗi khung lúc còn cần. key: mỗi nguồn tiếng một khoá riêng
export const drone = (scene, key, name, x, o) => hold(key, name, { ...o, pan: panOf(scene, x) });
// Bản thu dài chạy theo chiêu, gọi mỗi khung. o: { at, vol } như track
export const tape = (scene, key, name, x, o) => track(key, name, { ...o, pan: panOf(scene, x) });
