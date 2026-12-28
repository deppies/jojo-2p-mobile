// Tiếng trong trận: như engine.js nhưng tự nghiêng trái phải theo chỗ xảy ra trên màn hình.
import { hold, play, track } from './engine.js';

// x: toạ độ map; không có thì phát ở giữa
function panOf(scene, x) {
  if (x === undefined || !scene.camView) return 0;
  // Đang chạy trong khung của người đứng ngang (src/gravity.js): lấy chỗ đứng thật của họ
  const me = scene.lay && scene.fighters.find((f) => f.lay === scene.lay);
  if (me) x = scene.lay === 2 ? scene.stage.w - me.torso.position.x : scene.lay === 1 ? me.torso.position.y + scene.stage.w - 640 : 640 - me.torso.position.y;
  const half = scene.scale.width / 2 / (scene.cameras.main.zoom || 1);
  return Math.max(-0.7, Math.min(0.7, ((x - scene.camView.x) / half) * 0.7));
}

// Một tiếng ngắn. o: { vol, rate, delay } như play
export const sfx = (scene, name, x, o) => play(name, { ...o, pan: panOf(scene, x) });
// Một việc có n bản tiếng (name, name2, name3...): mỗi lần kêu một bản, lần lượt
const turns = {};
export function sfxTurn(scene, name, n, x, o) {
  const k = (turns[name] = ((turns[name] ?? -1) + 1) % n);
  sfx(scene, k ? name + (k + 1) : name, x, o);
}
// Tiếng kéo dài, gọi mỗi khung lúc còn cần. key: mỗi nguồn tiếng một khoá riêng
export const drone = (scene, key, name, x, o) => hold(key, name, { ...o, pan: panOf(scene, x) });
// Bản thu dài chạy theo chiêu, gọi mỗi khung. o: { at, vol } như track
export const tape = (scene, key, name, x, o) => track(key, name, { ...o, pan: panOf(scene, x) });
