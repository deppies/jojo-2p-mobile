// Đấm liên hoàn và cú đấm thường ORA!, MUDA!, DORA! đánh bật vật bay (Jotaro, DIO, Josuke; Sale thì ghim lại: moves/sale.js stepBarrage, GameScene.punchShots).
// Vật bị đánh bật rời khỏi scene.projectiles ngay, nên không trúng ai, không nổ, không ghim hay dội lại được nữa.
// Phần bay đi chỉ để nhìn, giữ nguyên hình, vệt và tốc độ lúc mới bắn ra (người dùng chốt 2026-12-26), chỉ đổi hướng: scene.scraps, dữ liệu thuần nên Mandom tua được. Đang dừng thời gian thì vật treo cũng đánh bật được: văng ra một đoạn rồi treo lại, chạy lại mới văng tiếp.
import { barrageHit } from './barrage.js';
import { flurryZone, gapTo } from './flurry.js';
import { sfx } from './audio/sfx.js';

const LIFE = 4000; // bay tối đa bấy lâu (thường đã ra khỏi map hay chạm đất từ trước)
const SLOW = 12; // vật đang bay chậm thì văng đi ít nhất nhanh bấy nhiêu (điểm mỗi khung)
const SPREAD = Math.PI / 2; // văng lệch khỏi hướng đấm tối đa 90 độ mỗi bên (cả thảy 180 độ, người dùng chốt 2026-12-26)
const WHEEL = 48; // từ tâm xe máy tới bánh (BIKE_MID trong moves/josuke.js)
const FIST = 22; // cú đấm thường: vật bay cách đường tay đấm bấy nhiêu là bị đánh bật (bằng tầm ghim của Kinetic Punch)
const DRIFT = 16; // đánh bật lúc dừng thời gian: khung đầu văng bấy nhiêu điểm, chậm dần rồi treo lại (khoảng 100 điểm)
const PAD = 8; // vùng đấm nới thêm bấy nhiêu cho vật bay

// Vật bay sắp lọt vào loạt đấm của f (xét tới khung kế tiếp, vì đạn rất nhanh): trả về chỗ nó chạm loạt đấm, hoặc null.
// Chỉ chặn phía đang đấm: vật bay tới từ sau lưng thì trúng người như thường (người dùng yêu cầu 2026-12-24)
// Đang dừng thời gian thì vật đứng yên: chỉ xét đúng chỗ nó đang treo
export const punchedAt = (f, p) => blockedAt(f, p, flurryZone(f));
// Như trên với vùng đòn bất kỳ (danh sách ống tròn [đầu, cuối, bán kính], ống đầu bắt đầu từ vai Stand): Erase Rush của Okuyasu cũng dùng
export function blockedAt(f, p, zone) {
  for (const [a, b, r] of zone) {
    const at = onLine(f, p, a, b, r + PAD, zone[0][0]);
    if (at) return at;
  }
  return null;
}
// from: vật ở sau chỗ này (so với hướng đấm) thì không chặn
function onLine(f, p, a, b, half, from = a) {
  const { aim } = f.attack;
  if ((p.x - from.x) * aim.x + (p.y - from.y) * aim.y < 0) return null;
  for (const k of f.scene.stop ? [0] : [0, 0.25, 0.5, 0.75, 1]) {
    const q = { x: p.x + p.vx * k, y: p.y + p.vy * k };
    if (gapTo(q, a, b) <= half + p.r) return q;
  }
  return null;
}

// alive: vật sống (cá của Giorno), đấm vào thì bị dội đòn (strikeLife) chứ không bật ra.
// GameScene.checkStandHits gọi mỗi khung lúc đang đấm. fist: nắm đấm của cú đấm thường (Fighter.standFist); không có: đấm liên hoàn
export function deflectShots(scene, f, fist = null) {
  const { aim } = f.attack;
  const colors = f.attack.colors || { glow: f.char.strike.tint, light: 0xffffff };
  const from = fist && fist.from;
  let any = false;
  for (const p of scene.projectiles) {
    if (p.dead || p.alive || (p.owner === f && !p.rain) || p.pinned || p.harmless) continue;
    const at = fist ? onLine(f, p, from, fist, FIST) : punchedAt(f, p);
    if (!at) continue;
    any = true;
    p.dead = p.boomed = true; // boomed: xe máy không người lái không nổ
    // Hướng ngẫu nhiên nhưng luôn về phía đang đấm, lệch tối đa SPREAD mỗi bên; chúc xuống đất cũng kệ (người dùng chốt 2026-12-26)
    const a = Math.atan2(aim.y, aim.x) + (Math.random() * 2 - 1) * SPREAD;
    const v = Math.max(SLOW, Math.hypot(p.vx, p.vy));
    const bike = p.kind === 'bike';
    scene.scraps.push({
      ...p, ...at, r: p.rFull || p.r, vx: Math.cos(a) * v, vy: bike ? -10 : Math.sin(a) * v,
      gravity: bike ? 0.8 : p.gravity, age: 0, dead: false, hung: false, boomAt: 0, drift: scene.stop ? 1 : 0,
      live: !!scene.stop, // đánh bật lúc đang dừng: drawStop vẽ mỗi khung, giữ màu thật
    });
    if (scene.stop) scene.stop.shots = true; // hình cũ của nó còn nằm trong lớp đứng yên: vẽ lại lớp đó
    barrageHit(scene, at, aim, colors, p.r > 30 ? 1.4 : 0.8);
    sfx(scene, 'deflect', at.x);
  }
  if (any) scene.projectiles = scene.projectiles.filter((p) => !p.dead); // lọc ngay: đang dừng thời gian thì updateProjectiles không chạy
}

// GameScene.updateProjectiles gọi mỗi khung: bay tiếp đúng kiểu của nó, tới khi chạm đất hay ra khỏi map. land(p): vừa bay xong một khung, trả về true nếu đã chạm đất, bục (GameScene.landScrap)
export function stepScraps(scene, dt, land) {
  if (!scene.scraps.length) return;
  scene.scraps = scene.scraps.filter((p) => {
    p.age += dt;
    p.fromX = p.x;
    p.fromY = p.y;
    p.vy += p.gravity;
    p.x += p.vx;
    p.y += p.vy;
    if (p.kind === 'bike') {
      // Xe máy: rơi xuống rồi lăn đi luôn
      const top = scene.terrain.topUnder(null, p.x, p.y + WHEEL - 6, Math.max(0, p.vy)) - WHEEL;
      if (p.vy > 0 && p.y > top) {
        p.y = top;
        p.vy = 0;
      }
      p.spin += Math.abs(p.vx) / 34;
    } else if (land(p)) return false;
    return p.age < LIFE && p.x > -150 && p.x < scene.worldW + 150 && p.y > -1500 && p.y < 1400;
  });
}

// GameScene.update gọi lúc thời gian đang dừng: chỉ vật vừa bị đánh bật trong lúc dừng mới nhích ra một đoạn rồi treo lại
export function driftScraps(scene) {
  for (const p of scene.scraps) {
    if (!(p.drift > 0.02)) continue;
    const v = Math.hypot(p.vx, p.vy) || 1;
    p.x += (p.vx / v) * DRIFT * p.drift;
    p.y = Math.min(p.y + (p.vy / v) * DRIFT * p.drift, scene.terrain.h(p.x) - p.r);
    p.drift *= 0.85;
    p.hung = p.drift < 0.3; // sắp đứng hẳn: hết vệt bay
  }
}
