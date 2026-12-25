// Nút Instant result và Skip to result của trang chỉnh số (chinh-so.js; game chính không có): COM VS COM tính thẳng tới kết quả, không chiếu trận. Mọi luật chạy y như trận thật, chỉ bỏ bước vẽ và tiếng.
import { BASE_H } from '../src/screen.js';
import { setQuiet } from '../src/audio/engine.js';

const FRAME = 1000 / 60;
const BUDGET = 28; // mỗi khung hình thật tính tối đa bấy lâu (ms), để màn hình vẫn vẽ được và nút vẫn bấm được
const LIMIT = 300000; // trận kéo quá bấy lâu (ms trong trận): ai còn nhiều máu hơn thì thắng
const FONT = 'Impact, "Arial Black", "Arial Narrow Bold", sans-serif';

export function startSkip(scene) {
  if (scene.skipping || scene.over || scene.mode !== 'cvc') return;
  scene.skipping = true;
  setQuiet(true);
  const { game, cameras } = scene;
  const shown = [scene.bgCam, cameras.main];
  for (const c of shown) c.setVisible(false);
  let label;
  scene.asLayer('ui', () => {
    label = scene.add.text(0, BASE_H / 2, 'SIMULATING...', { fontFamily: FONT, fontSize: '54px', color: '#ffd84a', stroke: '#14081f', strokeThickness: 10 }).setOrigin(0.5).setDepth(40);
    scene.pin(label, 0.5, 0);
  });
  const { tweens } = scene;
  const { runner } = scene.matter.world;
  const own = tweens.getDelta; // trang chỉnh số đã thay hàm này để tự giữ đồng hồ: xong phải trả lại đúng nó
  const from = scene.now;
  let n = 0;

  const run = () => {
    if (scene.scene.isPaused()) return;
    const time = game.loop.time;
    const stop = performance.now() + BUDGET;
    tweens.getDelta = () => FRAME; // tween vốn chạy theo giờ thật
    try {
      while (!scene.over && performance.now() < stop) {
        runner.timeLastTick = time - FRAME;
        runner.frameDeltaHistory.length = 0;
        // Dựng hình tốn gấp mấy lần tính trận: chỉ dựng 1 trong 6 khung (không bỏ hẳn, vì map Bohemian Rhapsody đặt f.wolf lúc vẽ)
        if (++n % 6) scene.drawAll = () => {};
        try {
          scene.sys.step(time, FRAME);
        } finally {
          delete scene.drawAll;
        }
        const [a, b] = scene.fighters;
        if (!scene.over && scene.now - from > LIMIT && a.hp !== b.hp) scene.endMatch(a.hp > b.hp ? a : b);
      }
    } finally {
      tweens.getDelta = own;
      runner.timeLastTick = time;
    }
    if (scene.over) end();
  };
  const end = () => {
    game.events.off('poststep', run);
    scene.events.off('shutdown', end);
    scene.skipping = false;
    setQuiet(false);
    if (!label.active) return; // đã rời trận
    label.destroy();
    for (const c of shown) c.setVisible(true);
  };
  game.events.on('poststep', run);
  scene.events.once('shutdown', end);
}
