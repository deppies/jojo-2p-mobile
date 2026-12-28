// Cơ chế CAIRO BRIDGE: map tự dừng thời gian, dao hiện ra treo trên đầu nhiều chỗ trên cầu, thời gian chạy lại thì rơi.
// Không thấy ai ném, không báo trước. Luật dừng dùng chung với chiêu của người chơi: src/timestop.js (đọc s.due, gọi rain).
// Dao là vật bay thường (scene.projectiles, rain: true): đấm văng được, Sale ghim được, Ringo tua được.
// Số cân bằng của map, chỉnh trên design/chinh-so.html (nút "Thông số map"); mã đọc TUNE lúc chạy nên đổi là trận dùng ngay.
export const TUNE = {
  // Mưa dao: map tự dừng thời gian rồi thả dao
  rain: {
    everyMin: 15000, // cách nhau ngắn nhất (ms); đang dừng thời gian thì đồng hồ này cũng đứng
    everyMax: 35000, // cách nhau dài nhất (ms)
    ms: 2000, // map dừng thời gian bấy lâu (ms)
    wave: 1000, // sóng đảo màu (ms), chưa tính vào quãng dừng
    groups: 5, // số cụm dao mỗi đợt, rải ngẫu nhiên khắp cầu
    apart: 420, // tâm hai cụm cách nhau ít nhất bấy nhiêu (px)
    count: 30, // số dao mỗi cụm
    width: 200, // bề rộng một cụm (px)
    highMin: 205, // treo cao ít nhất bấy nhiêu tính từ mặt cầu (px)
    highMax: 300, // treo cao nhiều nhất (px)
    damageMin: 3, // máu mất mỗi con dao: ít nhất
    damageMax: 5, // máu mất mỗi con dao: nhiều nhất
    speed: 42, // tốc độ rơi (px mỗi khung hình)
    knock: 2, // lực hất văng mỗi con
    size: 9, // cỡ dao để tính trúng (bán kính)
  },
};
import { foes, nearest } from '../sides.js';
const RAIN = TUNE.rain;
const FLEE = 1300; // máy: còn cử động được dưới bấy lâu (ms) thì bỏ hết mà chạy khỏi cụm dao
const rand = ([a, b]) => a + Math.random() * (b - a);

// Chỗ các cụm dao: cách đều nhau tối thiểu, không nhắm ai
function spots(w) {
  const out = [];
  for (let i = 0; i < 200 && out.length < RAIN.groups; i++) {
    const x = rand([RAIN.width, w - RAIN.width]);
    if (out.every((q) => Math.abs(q - x) >= RAIN.apart)) out.push(x);
  }
  return out;
}

// Gần ai hơn thì nhằm người đó; chủ của dao trên giấy tờ là một người phe kia
export function rainOwner(scene, p) {
  const o = nearest(scene.fighters.filter((f) => f.hp > 0), p.x) || scene.fighters[0];
  return foes(o)[0];
}

export const kniferain = {
  tunes: { kniferain: TUNE },
  stopsTime: RAIN, // timestop.js lấy ms và wave ở đây

  init: () => ({ next: rand([RAIN.everyMin, RAIN.everyMax]), due: false }),

  // Không được gọi lúc thời gian đang dừng, nên đồng hồ tự đứng
  update(r, s, dt) {
    s.next -= dt;
    if (s.next > 0) return;
    s.next = rand([RAIN.everyMin, RAIN.everyMax]);
    s.due = true;
  },

  // Sóng đảo màu vừa xong: dao lao từ trên trời xuống rồi khựng lại trên đầu (moves/dio.js stepHung)
  rain(scene) {
    for (const cx of spots(scene.worldW)) {
      for (let i = 0; i < RAIN.count; i++) {
        const x = cx + ((i + Math.random()) / RAIN.count - 0.5) * RAIN.width;
        const drop = 380 + Math.random() * 420;
        const p = scene.spawnProjectile({
          kind: 'knife', rain: true, quiet: i % 10 > 0, owner: scene.fighters[0], x, y: scene.terrain.h(x) - rand([RAIN.highMin, RAIN.highMax]) - drop,
          vx: 0, vy: RAIN.speed * (0.9 + 0.2 * Math.random()), ang: -Math.PI / 2, r: RAIN.size, damage: Math.round(rand([RAIN.damageMin, RAIN.damageMax])), knock: RAIN.knock,
          special: true, light: true, chain: true, hung: true, fly: drop,
        });
        p.owner = rainOwner(scene, p);
      }
    }
  },

  // Máy còn cử động được lúc dừng thời gian, sắp hết giờ mà đang đứng dưới cụm dao: chạy ra phía gần hơn
  advise(r, s, f) {
    const { scene } = r;
    const left = scene.stop && !f.halted ? scene.stop.until[scene.fighters.indexOf(f)] - scene.now : 0;
    if (left <= 0 || left > FLEE) return null;
    const over = scene.projectiles.filter((p) => p.rain && p.hung && !p.dead && Math.abs(p.x - f.x) < RAIN.width + 40).map((p) => p.x);
    const [lo, hi] = [Math.min(...over) - 45, Math.max(...over) + 45];
    if (!over.length || f.x < lo || f.x > hi) return null;
    const right = lo < 40 || (hi < r.w - 40 && hi - f.x < f.x - lo);
    return { must: true, hold: true, move: right ? 1 : -1 };
  },
};
