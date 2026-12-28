// Cơ chế AIR SUPPLENA ISLAND: đứng hay nằm trên đầu chông thì mất máu dần, máu toé liên tục; rời khỏi chông là ngừng ngay. Hết máu vì chông là THUA.
// Trên không, trên vật đứng cao hơn đầu chông, đang lái xe máy: không sao. Đang dừng thời gian thì cơ chế map đứng yên nên không ai mất máu.
// Hố ở đâu: def.pit của map ({ x0, x1, tip: độ cao đầu chông, step, first: các cây chông hàng trước }).
// Số cân bằng của map, chỉnh trên design/chinh-so.html (nút "Thông số map"); mã đọc TUNE lúc chạy nên đổi là trận dùng ngay.
import { spurt } from '../blood.js';
import { drone, sfx } from '../audio/sfx.js';
import { riding } from '../moves/josuke.js';
import { showReach } from '../reach.js';

export const TUNE = {
  // Chông: đứng lên thì mất máu dần
  spikes: {
    hurt: 5, // máu mất mỗi giây
    spurt: 45, // cách nhau bao lâu thì toé thêm máu (ms)
    drops: 2, // số giọt mỗi lần toé
    stain: 4000, // máu dính trên đầu chông giữ bấy lâu (ms)
  },
  // Máy: biết sợ hố
  ai: {
    low: 25, // còn dưới bấy nhiêu máu và ít hơn đối thủ: đang ở trong hố thì lên bờ gần nhất, đứng trên bờ thì không xuống nữa
    edge: 130, // đối thủ ở trong hố: đứng đợi cách mép chừng này, không nhảy theo xuống (px)
    brawl: 200, // đối thủ gần hơn mức này thì cứ đánh, khỏi đợi (px)
  },
};
const S = TUNE.spikes;
const NEAR = 10; // bàn chân cách đầu chông trong khoảng này là đang giẫm lên
const LYING = 42; // nằm xuống: thân thấp hơn mức này so với đầu chông

const inside = (P, x) => x > P.x0 && x < P.x1;

// Đang chạm chông: trả về các chỗ chạm (x), không thì null
function touching(P, f) {
  if (riding(f)) return null;
  const T = f.torso.position;
  const feet = [f.foot(f.lLegL), f.foot(f.lLegR)].filter((q) => inside(P, q.x) && q.y > P.tip - NEAR);
  if (feet.length) return feet.map((q) => q.x);
  return inside(P, T.x) && T.y > P.tip - LYING ? [T.x - 24, T.x + 24] : null;
}

export const spikes = {
  tunes: { spikes: TUNE },

  // on: đang chạm chông; next: bao lâu nữa toé máu; wet: cây chông nào dính máu, còn bao lâu
  init: () => ({ on: [], next: [], wet: {} }),

  update(r, s, dt) {
    const { scene } = r;
    const P = r.def.pit;
    showReach(scene, { box: [P.x0, P.tip - NEAR, P.x1, P.tip + 6], k: 'trap' });
    for (const k of Object.keys(s.wet)) if ((s.wet[k] -= dt) <= 0) delete s.wet[k];
    r.fighters.forEach((f, i) => {
      // Bị nện xuống chông: không tính SLAM!, chỉ mất máu dần như thường
      if (inside(P, f.x) && f.flyY > 0.35 && f.torso.position.y > P.tip - 260) f.slamUntil = 0;
      const at = scene.over ? null : touching(P, f);
      if (at && !s.on[i]) sfx(scene, 'spike_stab', f.x);
      s.on[i] = !!at;
      if (!at) return;
      drone(scene, 'spike' + i, 'spike_bleed', f.x);
      s.next[i] = (s.next[i] || 0) - dt;
      if (s.next[i] <= 0) {
        s.next[i] = S.spurt;
        spurt(scene, at[Math.floor(Math.random() * at.length)], P.tip - 2, S.drops);
      }
      for (const x of at) {
        const n = Math.round((x - P.first) / P.step);
        for (const k of [n - 1, n, n + 1]) if (Math.abs(P.first + k * P.step - x) < 20) s.wet[k] = S.stain;
      }
      if (f.hp <= 0) return;
      f.hp = Math.max(0, f.hp - (S.hurt * scene.settings.dmgMul * dt) / 1000);
      if (f.hp > 0) return;
      f.stunUntil = Infinity;
      scene.fell(f);
    });
  },

  // Đầu chông dính máu, khô dần
  back(g, r, s) {
    const P = r.def.pit;
    for (const [k, left] of Object.entries(s.wet)) {
      const x = P.first + k * P.step;
      if (x < P.x0 || x > P.x1) continue;
      const a = Math.min(1, left / 900);
      const run = 74 + ((k * 37) % 5) * 11; // máu chảy dài ngắn khác nhau
      const y = P.tip - 2;
      const drip = (w, len, col) => { // nhọn ở đầu chông, phình ra rồi thon lại thành giọt chảy
        g.fillStyle(col, a);
        g.fillTriangle(x, y, x - w, y + len * 0.62, x + w, y + len * 0.62);
        g.fillTriangle(x - w, y + len * 0.62, x + w, y + len * 0.62, x - w * 0.3, y + len);
      };
      drip(3.6, run, 0x7d0912);
      drip(2.6, run * 0.8, 0xc4121f);
    }
  },

  // Trong hố: vừa nhảy vừa chạy ra (qua phía đối thủ nếu họ ở trên bờ, không thì lên bờ gần nhất), gần thì vẫn đấm; chỉ ở lại dồn đòn lúc đối thủ đang choáng.
  // Trên bờ: đối thủ còn trong hố thì đợi ở mép, để chông làm việc. Hai máy đứng hai bờ thì người khoẻ hơn qua trước, người kia đợi; đối thủ là người chơi thì tự qua.
  flingRisk: (r, s, f, dir) => Math.max(f.x, f.x + dir * 700) > r.def.pit.x0 && Math.min(f.x, f.x + dir * 700) < r.def.pit.x1,
  advise(r, s, f) {
    const { scene } = r;
    if (scene.stop || scene.over) return null;
    const P = r.def.pit;
    const A = TUNE.ai;
    const i = r.fighters.indexOf(f);
    const foe = f.opponent;
    const k = r.fighters.indexOf(foe);
    const gap = Math.abs(foe.x - f.x);
    const toward = Math.sign(foe.x - f.x) || 1;
    const foeIn = inside(P, foe.x);
    const weak = f.hp < A.low && f.hp < foe.hp;
    if (inside(P, f.x)) {
      if (foeIn && gap < A.brawl && f.hp >= A.low && foe.isStunned(scene.now)) return null;
      const near = f.x - P.x0 < P.x1 - f.x ? -1 : 1;
      return { move: foeIn || weak ? near : toward, jump: true };
    }
    if (gap < A.brawl) return null;
    const side = f.x <= P.x0 ? 1 : -1; // hố nằm bên nào
    const edge = side > 0 ? P.x0 - f.x : f.x - P.x1;
    if (side !== toward || edge > A.edge) return null;
    const waits = !foe.lay; // họ đang bị C-MOON kéo dính tường, trần thì không tự qua được, đừng đợi
    const theirs = waits && !!scene.ais[k] && (foe.hp > f.hp || (foe.hp === f.hp && i > k)); // tới lượt đối thủ qua
    const over = side > 0 ? foe.x >= P.x1 : foe.x <= P.x0; // đối thủ ở bờ bên kia
    return foeIn || (over && (theirs || (weak && waits))) ? { move: edge < 50 ? -side : 0 } : null;
  },
};
