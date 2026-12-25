// 3 kiểu máy CHỈ ĐỂ TEST (không có trong game thật): neutral, passive, aggressive.
// Cùng mã ComAI với máy base, khác số và cách đi đứng.
// Dùng ở design/chinh-so.html (ô chọn mức máy, winRate) và tools/do-may.mjs.
import ComAI, { TEST_AIS } from '../src/ComAI.js';

// Bản chép số của comNormal ngày 2026-12-25: cố ý KHÔNG đọc rules.js, để nâng máy base thì 3 máy này vẫn giữ nguyên sức.
const START = { react: 210, think: 180, dodge: 1, heed: 0.85, duck: 0.55, meteor: 0.5, alert: 0.8, open: 250, wait: 1, cast: 1, aim: 2, aimMove: 3, space: 0, bait: 1500, punish: 0 };

// Số nào không ghi thì lấy của START. Riêng của máy thử:
// near, far: khoảng cách muốn giữ (px); will: tỉ lệ mỗi lần đổi ý thì đi theo kiểu của mình, còn lại đi như START (0 tới 1)
export const STYLES = {
  // Giữ khoảng cách vừa phải, nhử và phạt có chừng mực
  neutral: { space: 0.35, punish: 0.35, near: 140, far: 260, will: 0.35 },
  // Lùi, né nhiều, chờ đối thủ đánh hụt rồi phạt
  passive: { wait: 1.05, cast: 1.15, dodge: 1.5, space: 0.6, punish: 0.95, near: 230, far: 360, will: 0.33 },
  // Áp sát liên tục, đánh dày, ít né
  aggressive: { wait: 0.65, cast: 1.25, dodge: 0.5, heed: 0.65, open: 150, near: 0, far: 100, will: 0.7 },
};

class TestAI extends ComAI {
  get skill() {
    return { ...START, ...STYLES[this.level] };
  }

  // Chỉ sửa hướng đi lúc base vừa đổi ý; né chiêu, tránh bẫy map, chọn chiêu vẫn theo base
  think(me, foe, now, scene) {
    const old = this.nextThink;
    const out = super.think(me, foe, now, scene);
    if (this.nextThink === old || !me || !foe) return out;
    const { near, far, will } = STYLES[this.level];
    if (Math.random() >= will) return out;
    const toward = Math.sign(foe.x - me.x) || 1;
    const dist = Math.abs(foe.x - me.x);
    const wall = toward > 0 ? me.x < 170 : me.x > scene.worldW - 170;
    if (dist > far) this.move = toward;
    else if (dist < near) this.move = wall ? 0 : -toward;
    else if (this.level !== 'aggressive') this.move = 0;
    return out;
  }
}

for (const k of Object.keys(STYLES)) TEST_AIS[k] = TestAI;
window.STYLES = STYLES; // tools/do-may.mjs thử số khác mà không sửa file
