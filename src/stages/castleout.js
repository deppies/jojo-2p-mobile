// Cơ chế DIO'S CASTLE: hai bên phòng giữa (từ cột lớn tới nửa ngoài của vòm ngoài cùng) là chỗ nguy hiểm.
// Còn dưới TUNE.out.hp máu mà trúng đòn mạnh, bay người trong đó, hay bay ngang qua đó, thì văng qua vòm gần nhất, qua lan can rồi rơi khuất: THUA NGAY dù còn máu.
// Đi, nhảy, trúng đòn nhẹ hay bị nện thẳng xuống đất thì không sao. Lúc đã qua lan can, chiêu có `escapes` (Blink, Six Second Rewind) vẫn cứu được.
// Số cân bằng của map, chỉnh trên design/chinh-so.html (nút "Thông số map"); mã đọc TUNE lúc chạy nên đổi là trận dùng ngay.
import { useMesh } from '../gfxmesh.js';
import { sfx } from '../audio/sfx.js';
import { dropBike } from '../moves/josuke.js';
import { showReach } from '../reach.js';

export const TUNE = {
  // Văng khỏi ban công: trúng đòn mạnh ở hai bên phòng giữa
  out: {
    wide: 410, // mỗi vùng rộng bao nhiêu, tính từ cột lớn vào giữa (px)
    hp: 50, // trúng đòn xong còn dưới bấy nhiêu máu thì mới bị văng ra ngoài
    fly: 620, // bay qua vòm tới lan can (ms)
    fall: 620, // rơi khuất sau lan can rồi mới thua (ms)
    save: 350, // từ lúc văng đi, sau bấy lâu thì bấm chiêu tự cứu được (ms)
  },
  // Máy: né khỏi vùng nguy hiểm
  ai: {
    care: 30, // còn hơn mức văng bấy nhiêu máu là đã bắt đầu tránh
    fear: 300, // đối thủ ở gần chừng này mà mình đang trong vùng thì tránh ra (px)
  },
};
const O = TUNE.out;
const [LEFT, RIGHT] = [1500, 3300]; // hai cột lớn của phòng giữa (ML, MR trong castle.js)
const GATES = [1930, 2870]; // vòm ngoài cùng mỗi bên
const RAIL = 500; // mặt trên tường ban công; người rơi quá đây thì khuất sau tường
const BASE = 604;
const HOLD = 330; // thân thật treo ở độ cao này trong lúc hình nhỏ bay ra ngoài
const SMALL = 0.42; // ra tới lan can thì còn nhỏ bấy nhiêu

const sideOf = (x) => (x > LEFT && x < LEFT + O.wide ? 0 : x > RIGHT - O.wide && x < RIGHT ? 1 : -1);
// Đang bay vì đòn mạnh (nện thẳng xuống đất thì không tính)
const blown = (f, now) => f.flyFrom > 0 && f.flyStrong && f.hp < O.hp && f.flyY <= 0.35 && !f.landAt && !f.stickFrom && now - f.flyFrom > 50;

function throwOut(r, s, i, side) {
  const { scene } = r;
  const f = r.fighters[i];
  const T = f.torso.position;
  const me = scene.ais[i];
  const at = f.char.specials.findIndex((sp) => sp.escapes);
  s.out[i] = {
    t: 0, side, x: T.x, y: T.y, spin: f.flyDir, saving: false, done: false,
    // máy: để ý kịp thì tự cứu, bấm lúc này (ms)
    press: me && at >= 0 && Math.random() < me.skill.alert ? O.save + 60 + Math.random() * 350 : 0,
  };
  f.releaseGrip();
  if (f.heldBy) f.heldBy.releaseGrip();
  dropBike(f);
  f.flyFrom = f.stickFrom = f.slamUntil = 0;
  f.flyGo = f.flyArc = false;
  sfx(scene, 'falling', GATES[side]);
}

// Giữ người thật đứng im ở vòm, không ai đánh tới; hình thì vẽ riêng ở back()
function holdBody(r, f, o) {
  const T = f.torso.position;
  f.shift(GATES[o.side] - T.x, HOLD - T.y, true);
  f.launch(0, 0);
  f.iframeUntil = Math.max(f.iframeUntil, r.scene.now + 60);
  f.mods.sleep = 'out';
  f.mods.out = r.flyer || true;
}

// Bấm chiêu tự cứu. Blink: hiện lại ngay trong phòng; tua thời gian: chờ đồng hồ vặn xong thì cả trận lùi lại
function tryEscape(r, s, i, now) {
  const f = r.fighters[i];
  const o = s.out[i];
  if (o.press && o.t >= o.press) {
    o.press = 0;
    f.slot = f.char.specials.findIndex((sp) => sp.escapes);
  } else if (!r.scene.inputs?.[i]?.special || r.scene.ais[i]) return;
  if (o.t < O.save || !f.special?.escapes || !f.specialOpen(now)) return;
  if (f.special.rewindsTime) o.saving = true;
  else {
    s.out[i] = null;
    f.mods.sleep = undefined;
    f.mods.out = undefined;
    f.stunUntil = f.staggerUntil = f.iframeUntil = f.busyUntil = now;
    f.launch(0, 0);
  }
  f.useSpecial(f.opponent, now);
}

export const castleout = {
  tunes: { castleout: TUNE },

  init: () => ({ out: [] }),

  update(r, s, dt) {
    const { scene } = r;
    const { now } = scene;
    for (const x of [LEFT, RIGHT - O.wide]) showReach(scene, { box: [x, 0, x + O.wide, 640], k: 'trap' });
    r.fighters.forEach((f, i) => {
      let o = s.out[i];
      if (!o) {
        const side = sideOf(f.x);
        if (scene.over || f.hp <= 0 || side < 0 || !blown(f, now) || now < f.iframeUntil) return;
        throwOut(r, s, i, side);
        o = s.out[i];
      }
      o.t += dt;
      if (!scene.over && !o.done && !o.saving) {
        tryEscape(r, s, i, now);
        if (!s.out[i]) return;
      }
      holdBody(r, f, o);
      if (scene.over || o.done || o.t < O.fly + O.fall + (o.saving ? 2500 : 0)) return;
      o.done = true;
      f.hp = 0;
      f.stunUntil = Infinity;
      scene.popText(f, 'OUT!', '#ff7a5a');
      sfx(scene, 'fall_out', f.x);
      scene.cameras.main.shake(160, 0.01);
      scene.fell(f);
    });
  },

  // Giữa người đang bay và mép màn hình có cửa ban công thì để bay tiếp ra đó, đừng đập vào mép màn hình (flight.js)
  opens: (s, f, wall) => f.hp > 0 && f.hp < O.hp && GATES.some((x) => (x - f.x) * (wall - x) > 0 || Math.abs(x - f.x) < O.wide),

  // Hình người bay ra: cùng hình trong trận, thu nhỏ dần; tường ban công vẽ đè lên để rơi khuất phía sau
  back(g, r, s, now) {
    if (!r.flyer) {
      const { scene } = r;
      r.flyer = useMesh(scene.add.graphics().setDepth(-4.9));
      r.rails = GATES.map((x, i) => {
        const [key, x0] = i ? ['near2-', r.def.cuts[0]] : ['near-', -r.def.pad.x];
        const tex = scene.textures.get(key + r.def.id);
        tex.add('rail', 0, x - 165 - x0, RAIL - r.def.pad.top, 330, BASE - RAIL);
        return scene.add.image(x - 165, RAIL, key + r.def.id, 'rail').setOrigin(0).setDepth(-4.8).setVisible(false);
      });
    }
    r.flyer.clear();
    r.rails.forEach((q, i) => q.setVisible(s.out.some((o) => o && o.side === i)));
    s.out.forEach((o, i) => {
      if (!o) return;
      const f = r.fighters[i];
      f.mods.out = r.flyer;
      const u = Math.min(1, o.t / O.fly);
      const v = Math.max(0, o.t - O.fly) / 1000;
      const k = 1 - (1 - SMALL) * (1 - (1 - u) ** 1.7) - Math.min(0.12, v * 0.2);
      const x = o.x + (GATES[o.side] - o.x) * (1 - (1 - u) ** 1.5);
      const y = o.y + (RAIL - 60 - o.y) * u - Math.sin(u * Math.PI) * 120 + v * 120 + 900 * v * v;
      if (y - 80 * k > RAIL) return; // đã khuất hẳn sau mép tường ban công: không vẽ nữa, khỏi ló ra trên sàn
      const a = o.spin * (u * 1.9 + v * 2.2);
      const T = f.torso.position;
      const [c, n] = [Math.cos(a) * k, Math.sin(a) * k];
      r.flyer.setScale(k).setRotation(a).setPosition(x - T.x * c + T.y * n, y - T.x * n - T.y * c);
      f.draw(r.flyer, now);
    });
  },

  // Đứng trong vùng mà đối thủ ở gần: lùi về phía an toàn gần nhất không phải đi ngang qua đối thủ
  flingRisk: (r, s, f, dir) => f.hp < O.hp + TUNE.ai.care && (dir > 0 ? f.x < RIGHT && f.x > RIGHT - O.wide - 700 : f.x > LEFT && f.x < LEFT + O.wide + 700),
  advise(r, s, f) {
    const side = sideOf(f.x);
    if (side < 0 || f.hp >= O.hp + TUNE.ai.care) return null;
    const foe = f.opponent;
    if (Math.abs(foe.x - f.x) > TUNE.ai.fear) return null;
    // Đối thủ cũng yếu máu, cũng đang trong vùng này: chỉ người yếu hơn tránh, không thì hai bên sợ nhau đứng mãi
    const by = side ? foe.x > RIGHT - O.wide - 150 : foe.x < LEFT + O.wide + 150; // tính rộng hơn vùng một chút, để họ lùi ra mép rồi quay lại thì không đổi ý liên tục
    if (by && foe.hp < O.hp + TUNE.ai.care && (foe.hp < f.hp || (foe.hp === f.hp && foe.seat < f.seat))) return null;
    const [lo, hi] = side ? [RIGHT - O.wide, RIGHT] : [LEFT, LEFT + O.wide];
    const away = Math.sign(f.x - foe.x) || 1;
    const near = f.x - lo < hi - f.x ? -1 : 1;
    const gap = away > 0 ? hi - f.x : f.x - lo;
    return { move: near === away || gap < 260 ? away : near };
  },
};
