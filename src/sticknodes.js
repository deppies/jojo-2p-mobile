// Cửa vào để vẽ một nhân vật hay Stand trong game. Hình vẽ từng người nằm trong src/figures/ (bộ vẽ chung: core.js, danh sách: index.js).
import { begin, drawBody } from './figures/core.js';
import { cutRig } from './cutrig.js';
import { LOOKS } from './figures/index.js';
import { tinted } from './draw.js';

const RIM = 5; // viền khoá của Kraft Work dày bấy nhiêu px

// under: gọi ngay trước lúc vẽ tay trước, để chèn thứ gì đó nằm trên thân mà dưới cánh tay (vết lộn ngược của C-MOON, discs.js)
function figure(p, look, part, around, under) {
  const R = cutRig(p, look);
  if (under) {
    const { armF } = R;
    let done = false;
    Object.defineProperty(R, 'armF', { get() {
      if (!done) {
        done = true;
        under();
      }
      return armF;
    } });
  }
  if (part === 'legs' && look.legs) look.legs(R);
  else if (look.draw) look.draw(R, around); // hình tự vẽ trọn: phong cách mới (stick/), hoặc không theo dáng người (Manhattan Transfer)
  else drawBody(R, look, part, around);
}

// p: tư thế (xem render.js); name: tên trong LOOKS; flash: true là nháy trắng, số màu là tô cả hình màu đó
// lock: { color, rim, legs } bị Kraft Work ghim: viền màu rim ôm sát dáng người và phủ màu color lên cả người (legs: chỉ hai chân)
export function drawStickNodes(g, p, name, alpha = 1, flash = false, lock = null) {
  const look = LOOKS[name];
  if (!look) return;
  const legs = lock?.legs;
  if (lock) {
    begin(g, p.hip.x, p.face, 1, lock.rim || lock.color, RIM);
    figure(p, look, legs ? 'legs' : null);
  }
  // Gần như đặc thì vẽ đặc hẳn: các khối chồng nhau nửa trong suốt sẽ lộ vết nối
  const start = () => begin(g, p.hip.x, p.face, alpha > 0.8 ? 1 : alpha, flash === false ? null : flash === true ? 0xffffff : flash);
  const under = p.onArm && (() => {
    p.onArm();
    start(); // hình chèn vào đã đổi trạng thái bộ vẽ
  });
  start();
  if (!lock || flash !== false) figure(p, look, null, undefined, under);
  else if (legs) figure(p, look, null, (fn) => tinted(g, lock.color, fn), under);
  else tinted(g, lock.color, () => figure(p, look, null, undefined, under));
}
