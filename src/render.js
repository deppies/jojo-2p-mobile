// Vẽ người dùng Stand và Stand. Dùng chung cho trận đấu (tư thế lấy từ vật lý) và màn chọn nhân vật (tư thế cố định).
// Hình vẽ từng nhân vật nằm trong src/figures/ (gọi qua sticknodes.js); look.sn / standLook.sn là tên hình vẽ.
//
// pose = { face, head, neck, hip, elbowL, handL, elbowR, handR, kneeL, footL, kneeR, footR, floorY }
// (mỗi điểm là { x, y })

import { drawStickNodes } from './sticknodes.js';

export function drawFigure(g, p, look, alpha = 1, lock = null) {
  drawStickNodes(g, p, look.sn, alpha, !!look.flash, lock);
}

export function drawStandFigure(g, p, st, alpha = 1) {
  drawStickNodes(g, p, st.sn, alpha, !!st.flash);
}

// Tư thế đứng cố định (dùng cho màn chọn nhân vật): tay trước buông thõng, tay sau đưa nhẹ ra trước. armUp: tay trước chỉ lên trời
export function standingPose(x, y, face = 1, armUp = false, lean = 0) {
  const l = face * lean * 58; // dáng khom: cổ và đầu nhô ra trước
  const at = (dx, dy) => ({ x: x + face * dx, y: y + dy });
  const arm = (dx, dy) => ({ x: x + l + face * dx, y: y + dy });
  const [F, B] = face >= 0 ? ['R', 'L'] : ['L', 'R']; // tay chân trước, sau
  return {
    face,
    floorY: y + 78,
    head: { x: x + l * 1.4, y: y - 78 },
    neck: { x: x + l, y: y - 56 },
    hip: { x, y },
    ['elbow' + F]: armUp ? arm(4, -72) : arm(-15, -20),
    ['hand' + F]: armUp ? arm(10, -98) : arm(-9, 7),
    ['elbow' + B]: arm(17, -22),
    ['hand' + B]: arm(34, 0),
    ['knee' + F]: at(-10, 35),
    ['foot' + F]: at(-13, 71),
    ['knee' + B]: at(13, 35),
    ['foot' + B]: at(16, 71),
  };
}
