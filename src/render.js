// Vẽ người dùng Stand và Stand. Dùng chung cho trận đấu (tư thế lấy từ vật lý) và màn chọn nhân vật (tư thế cố định).
// Cách vẽ kiểu Stick Nodes nằm trong sticknodes.js; look.sn / standLook.sn là tên hình vẽ.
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

// Tư thế đứng cố định (dùng cho màn chọn nhân vật)
export function standingPose(x, y, face = 1, armUp = false, lean = 0) {
  const l = face * lean * 58; // dáng khom: cổ và đầu nhô ra trước
  return {
    face,
    floorY: y + 78,
    head: { x: x + l * 1.4, y: y - 78 },
    neck: { x: x + l, y: y - 58 },
    hip: { x, y: y },
    elbowL: { x: x - 14, y: y - 30 },
    handL: armUp ? { x: x - 4, y: y - 100 } : { x: x + face * 14, y: y - 40 },
    elbowR: { x: x + face * 20, y: y - 36 },
    handR: armUp ? { x: x + face * 26, y: y - 104 } : { x: x + face * 34, y: y - 52 },
    kneeL: { x: x - 10, y: y + 36 },
    footL: { x: x - 14, y: y + 72 },
    kneeR: { x: x + 10, y: y + 36 },
    footR: { x: x + 16, y: y + 72 },
  };
}
