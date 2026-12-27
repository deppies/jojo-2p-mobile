// Vẽ người mất tay chân (luật: src/limbs.js): khung xương R của figures/core.js rigOf, phần đã mất (p.lost) thu lại thành mỏm cụt.
// Khúc dưới, bàn tay, bàn chân co hết vào một điểm nên không hiện ra; hình vẽ của từng nhân vật không phải sửa gì.
import { bone, rigOf } from './figures/core.js';

const STUMP = 0.45; // còn lại bấy nhiêu phần cánh tay trên, đùi

export function cutRig(p, look) {
  const rig = rigOf(p, look);
  if (!p.lost?.length) return rig;
  const front = p.face >= 0 ? 'R' : 'L';
  for (const k of p.lost) {
    const arm = k[0] === 'a';
    const key = (arm ? 'arm' : 'leg') + (k[1] === front ? 'F' : 'B');
    const a = rig[key];
    const root = arm ? a.sh : a.hp;
    const end = arm ? a.el : a.kn;
    const tip = { x: root.x + (end.x - root.x) * STUMP, y: root.y + (end.y - root.y) * STUMP };
    const dot = () => tip;
    const U = bone(root, tip, rig.w * 0.92);
    rig[key] = arm ? { ...a, el: tip, hd: tip, U, L: dot, W: dot } : { ...a, kn: tip, ft: tip, U, L: dot, F: dot };
  }
  return rig;
}
