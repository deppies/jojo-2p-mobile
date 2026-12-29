// Dừng thời gian (Star Platinum: The World của Jotaro, The World của DIO). Mẫu hình: design/ghi-chu/dung-thoi-gian.md. Luật: design/chi-tiet/jotaro.md.
//
// Nhân vật dừng được thời gian khai báo stopsTime: { ms, wave, windup } (số trong TUNE của họ) và chiêu có stopsTime: true; bấm chiêu thì đặt f.castAt.
// Map cũng tự dừng được (gimmick.stopsTime, đặt s.due = true; hiện chỉ CAIRO BRIDGE, src/stages/kniferain.js): không ai là người dừng, cả hai đứng yên.
// scene.stop = null | { until: [t1, t2], said: [t1, t2], wave, dirty, cold }
//   said[i]: người i hô xong câu lúc thời gian vừa dừng (Donut chờ tới lúc đó mới nói câu của mình);
//   until[i]: người i còn cử động được tới lúc này (0: không phải người dừng); wave: sóng đảo màu đang chạy { t, ms, x, y };
//   map: map dừng tới lúc này (0: không phải map dừng); rain: sóng chạy xong thì gọi gimmick.rain;
//   shots: phải vẽ lại vật bay đứng yên (vừa có vật bị đánh bật đi);
//   dirty: phải vẽ lại phần đứng yên; cold: các vật đang đổi sang màu lạnh.
// Đồng hồ trận (scene.now) vẫn chạy trong lúc dừng; ai hay thứ gì bị dừng thì mọi mốc giờ của họ lùi lại theo (Fighter.delay), nên với họ không có gì trôi qua.
// Người bị dừng: f.halted giữ vận tốc từng khúc, f.stash giữ các đòn đã trúng, tới lúc cử động lại thì nổ cùng lúc.
import { softHit } from './sides.js';
import { mends } from './moves/josuke.js';
import { viewBox } from './splitview.js';
import Phaser from 'phaser';
import { barrageHit, hash } from './barrage.js';
import { bleed } from './blood.js';
import { useMesh } from './gfxmesh.js';
import { castFlash } from './moves/jotaro.js';
import { drawJosukeBack, drawJosukeFront } from './moves/josuke.js';
import { drawGiornoBack, drawGiornoFront } from './moves/giorno.js';
import { drawVictim } from './discs.js';
import { drawPucciBack, drawPucciFront } from './moves/pucci.js';
import { donuting, drawHoles } from './moves/dio.js';
import { BANK } from './audio/bank.js';
import { isReal } from './audio/engine.js';
import { sfx } from './audio/sfx.js';
import { drawIn } from './gravity.js';
import { TUNE as RULES } from './rules.js';

const M = Phaser.Physics.Matter.Matter;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const seg = (t, a, b) => clamp01((t - a) / (b - a));
const CALL_AT = 1130; // câu hô thứ hai kêu sau khi dừng bấy lâu (ms, giờ thật)
const VIOLET = 0xb48cff;
const COLORS = { glow: VIOLET, light: 0xe6dcff };

// ===================== Luật =====================

// Gọi đầu mỗi khung (không khựng, không tua). Trả về true nếu thời gian đang dừng: map, vật bay, máu... đứng yên
export function stepStop(scene, now, dt) {
  const fs = scene.fighters;
  if (scene.over) {
    for (const f of fs) f.castAt = 0; // thắng giữa lúc lấy đà: thôi, không dừng nữa
    clearStop(scene);
    return false;
  }
  if (scene.stop) {
    for (const f of fs) if (f.halted) f.delay(dt);
    // Quãng dừng không tính vào 6 giây tua của Ringo (t giữ nguyên vì các mốc giờ trong bản lưu tính theo nó)
    for (const h of scene.history) h.v += dt;
    for (const p of scene.projectiles) for (const k of ['pinUntil', 'boomAt', 'castEnd']) if (p[k]) p[k] += dt;
    for (const w of scene.warnings) w.until += dt;
  }
  const { s, gimmick } = scene.stage;
  if (scene.stop?.rain) {
    scene.stop.rain = false;
    gimmick.rain(scene);
  }
  if (s.due) {
    s.due = false;
    beginMap(scene, gimmick.stopsTime, now);
  }
  fs.forEach((f, i) => {
    if (!f.castAt || now < f.castAt || f.mods.sleep) return; // đang trong cảnh Chariot Requiem (ngủ gục, xoá thời gian): tỉnh lại mới dừng
    f.castAt = 0;
    if (f.hp > 0) begin(scene, f, i, now);
  });
  const st = scene.stop;
  if (!st) return false;
  const free = fs.map((f, i) => now < st.until[i]);
  if (!free.some(Boolean) && now >= st.map) {
    clearStop(scene);
    for (const f of fs) burstStash(scene, f, now);
    return false;
  }
  fs.forEach((f, i) => {
    if (free[i] && f.halted) {
      // Người đang bị dừng vừa tự dừng thời gian: đòn dồn trên người nổ ngay
      release(f);
      st.dirty = true;
      burstStash(scene, f, now);
    } else if (!free[i] && !f.halted) {
      halt(f);
      st.dirty = true;
    }
  });
  if (!scene.stop) return false; // đòn vừa nổ giết luôn: hết trận
  // Map đứng yên: bục không trôi, người đang cử động không bị map điều khiển nữa (đang hoá sói thì vẫn là sói)
  for (const p of scene.terrain.plats) p.dx = p.dy = 0;
  for (const f of fs) if (!f.halted && !f.wolf) f.mods = { speed: 1, shield: false };
  return true;
}

function begin(scene, f, i, now) {
  const { ms, wave } = f.char.stopsTime;
  if (f.heldBy) f.heldBy.releaseGrip();
  const { x, y } = f.standBase(now);
  freeze(scene, wave, x, y).until[i] = now + ms;
  const line = 'stop_call_' + f.char.id;
  if (isReal(line)) scene.stop.said[i] = now + CALL_AT - wave + BANK[line].d * 1000; // sóng đảo màu: đồng hồ trận đứng, tiếng vẫn chạy
  sfx(scene, line, f.x, { delay: CALL_AT }); // câu hô thứ hai, nối sau tiếng hô lúc lấy đà (chỉ ai có file mới kêu)
}

// Map tự dừng: sóng bung ra từ giữa sân. Ai có chiêu dừng thời gian đã hồi vẫn bấm được (haltedInput), được trọn thời gian của chiêu
function beginMap(scene, { ms, wave }, now) {
  const x = scene.worldW / 2;
  const st = freeze(scene, wave, x, scene.terrain.h(x) - 150);
  st.map = now + ms;
  st.rain = true;
}

// Phần chung: sóng đảo màu, tiếng, rung màn hình
function freeze(scene, wave, x, y) {
  const st = (scene.stop ??= { until: scene.fighters.map(() => 0), said: scene.fighters.map(() => 0), map: 0, rain: false, wave: null, dirty: true, cold: null, k: 0 });
  st.wave = { t: 0, ms: Math.max(1, wave), x, y };
  scene.hold = Math.max(scene.hold, wave); // sóng đảo màu: cả hai đứng yên, đồng hồ trận đứng lại nên chưa tính vào 5 giây
  castFlash(scene, x, y);
  sfx(scene, 'time_stop');
  scene.cameras.main.shake(260, 0.006);
  if (!st.cold) paintAir(scene);
  return st;
}

function halt(f) {
  f.halted = f.parts.map((b) => ({ still: b.isStatic, vx: b.velocity.x, vy: b.velocity.y, w: b.angularVelocity }));
  for (const b of f.parts) if (!b.isStatic) M.Body.setStatic(b, true);
}
function release(f) {
  f.parts.forEach((b, i) => {
    const q = f.halted[i];
    if (q.still) return;
    M.Body.setStatic(b, false);
    M.Body.setVelocity(b, { x: q.vx, y: q.vy });
    M.Body.setAngularVelocity(b, q.w);
  });
  f.halted = null;
}

// Đòn trúng người đang bị dừng: chưa mất máu, dồn lại (GameScene.applyHit gọi)
export function stashHit(scene, attacker, target, atk) {
  const { damage, knock = 0, light, dir, aim, blood, sound, erase } = atk;
  target.stash.push({ by: attacker, damage, knock, light: !!light, dir: dir ?? attacker.face, aim, blood: !!blood, sound, erase: !!erase, soft: softHit(attacker, target, atk), mend: mends(attacker, target, atk) ? damage * scene.powerOf(attacker) : 0 }); // erase: Erase của Okuyasu, mất tay chân
  if (atk.hush) return { damage: 0, stored: true }; // đòn dội của Giorno: chưa lộ gì cho tới lúc nổ
  if (!light) {
    scene.cameras.main.shake(90, 0.006);
    scene.hitstop(70);
  }
  sfx(scene, 'hit_stash', target.x, { vol: light ? 0.6 : 1 });
  return { damage: 0, stored: true };
}

// Mọi đòn đã dồn nổ cùng lúc: cộng hết sát thương và cộng hết lực văng, tối đa hit.stashMax (người dùng chốt 2026-12-26), bay theo hướng chung của các lực
function burstStash(scene, f, now) {
  const list = f.stash;
  f.stash = [];
  if (!list.length || f.hp <= 0 || scene.over) return;
  const main = [...list].reverse().find((h) => !h.light) || list[list.length - 1];
  const sum = { x: 0, y: 0 };
  for (const h of list) {
    const u = h.aim || { x: h.dir, y: 0 };
    sum.x += u.x * h.knock;
    sum.y += u.y * h.knock;
  }
  const len = Math.hypot(sum.x, sum.y);
  // Các lực ngược chiều triệt tiêu nhau (đấm trước mặt rồi đấm sau lưng): vẫn văng đủ tổng lực, theo hướng đòn nặng cuối cùng
  const aim = len > 1 ? { x: sum.x / len, y: sum.y / len } : main.aim || { x: main.dir, y: 0 };
  const T = f.torso.position;
  list.slice(-14).forEach((h, i) => {
    const at = { x: T.x + (hash(i * 3 + now) - 0.5) * 60, y: T.y - 20 + (hash(i * 7 + now) - 0.5) * 120 };
    const u = h.aim || { x: h.dir, y: 0 };
    barrageHit(scene, at, u, COLORS, h.light ? 0.8 : 1.6);
    if (h.blood) bleed(scene, at.x, at.y, u.x, u.y, h.damage);
  });
  const sound = list.find((h) => h.sound)?.sound; // Donut, Muda Knife có tiếng nổ riêng
  if (!sound) sfx(scene, 'stash_burst', T.x);
  // Đòn của đồng đội không cộng vào sát thương; dồn lẫn cả hai phe thì tính là đòn của đối thủ
  const real = list.filter((h) => !h.soft);
  const by = main.soft && real.length ? real[real.length - 1].by : main.by;
  scene.applyHit(by, f, {
    soft: !real.length, map: real.length > 0, mend: list.reduce((n, h) => n + h.mend, 0),
    damage: (real.length ? real : list).reduce((n, h) => n + h.damage, 0), knock: Math.min(RULES.hit.stashMax, list.reduce((n, h) => n + h.knock, 0)), special: true, dir: Math.sign(aim.x) || main.dir, aim, blood: list.some((h) => h.blood), noEcho: true, sound, erase: list.some((h) => h.erase),
  }, now);
  scene.hitstop(150);
}

// Người đang bị dừng chỉ làm được hai việc: đổi chiêu, và tự dừng thời gian nếu có chiêu đó
export function haltedInput(f, input, now) {
  if (!input) return;
  f.switchInput(input);
  const sp = f.special;
  if (!input.special || !sp?.stopsTime || f.castAt || f.hp <= 0 || f.mods.sleep || now < f.specialReadyAt) return;
  f.startCooldown(now, f.slot);
  f.castFrom = now - f.char.stopsTime.windup; // không cử động được nên không có động tác lấy đà, sóng đảo màu báo thay
  f.castAt = now;
}

// Thời gian chạy lại (hết giờ, hay hết trận): màu thật về ngay, vệt khí biến mất
export function clearStop(scene) {
  const st = scene.stop;
  if (!st) return;
  scene.stop = null;
  if (!scene.over) sfx(scene, 'time_resume');
  for (const p of scene.projectiles) p.hung = false; // dao ném trong lúc dừng bay tiếp
  for (const p of scene.scraps) p.hung = p.live = false; // vật bị đánh bật cũng văng tiếp
  for (const f of scene.fighters) if (f.halted) release(f);
  warm(st);
  const { art } = scene;
  for (const g of [art.behind, art.still, art.live, art.airBack, art.airFront, art.wave, art.edge]) g.clear();
}

// ===================== Màu lạnh =====================
// Mọi vật đứng yên vẽ bằng một shader rút gần hết màu, ngả xanh xám. Vật của người còn cử động (lớp art.live, scene.gfx, hiệu ứng mới) giữ màu thật.
const COLD = 'ColdStop';
const NEG = 'negBlend';

function coldPipe(scene) {
  const { renderer } = scene.sys;
  const list = renderer.pipelines;
  if (!list) return null; // máy không có WebGL: bỏ phần đổi màu
  if (list.has(COLD)) return list.get(COLD);
  const base = list.default; // điện thoại dùng bộ vẽ rút gọn, máy tính dùng bộ vẽ nhiều ảnh
  const frag = base.shaders[0].fragSrc
    .replace(/void\s+main/, 'uniform float uCold;\nvoid main')
    .replace(/gl_FragColor\s*=\s*color;/, 'float lum = dot(color.rgb, vec3(0.3, 0.59, 0.11));\n    vec3 cold = lum * vec3(0.72, 0.87, 1.0) + color.a * vec3(0.03, 0.05, 0.08);\n    gl_FragColor = vec4(mix(color.rgb, mix(cold, color.rgb, 0.1), uCold), color.a);');
  class Cold extends base.constructor {
    onBind(obj) {
      super.onBind(obj);
      this.set1f('uCold', this.cold || 0);
    }
  }
  return list.add(COLD, new Cold({ game: scene.game, name: COLD, fragShader: frag }));
}

function chill(scene, st) {
  st.cold = [];
  const { main } = scene.cameras;
  const { bgCam, art } = scene;
  const pipe = coldPipe(scene);
  if (!pipe) return;
  pipe.cold = st.k;
  const keep = [scene.gfx, art.behind, art.live, art.wave, art.edge, art.airBack, art.airFront];
  for (const o of scene.children.list) {
    const ui = o.cameraFilter & main.id && o.cameraFilter & bgCam.id; // thanh máu, nút bấm giữ nguyên màu
    if (ui || !o.setPipeline || keep.includes(o) || o.depth >= 30) continue;
    o.setPipeline(COLD);
    st.cold.push(o);
  }
}
function warm(st) {
  for (const o of st.cold || []) if (o.active) o.resetPipeline();
  st.cold = null;
}

// ===================== Hình =====================
// Các lớp vẽ riêng, chỉ tạo khi trong trận có người hay map dừng được thời gian
export function newStopArt(scene) {
  if (!scene.fighters.some((f) => f.char.stopsTime) && !scene.stage.gimmick?.stopsTime) return;
  const layer = (depth) => scene.add.graphics().setDepth(depth);
  scene.art = {
    behind: useMesh(layer(-0.2)), // The World ở sau lưng người bị dừng (Donut): thân họ che cánh tay đang xuyên qua
    still: useMesh(layer(-0.1), scene.fighters.length), // người bị dừng: vẽ một lần rồi để yên
    live: layer(4.1), // mũi tên ngắm, dấu MENACING của người còn cử động
    airBack: layer(-4), airFront: layer(3.6), // vệt khí đông cứng, sau và trước nhân vật
    wave: layer(30), edge: layer(31),
  };
  const { renderer } = scene.sys;
  if (renderer.pipelines) {
    const { gl } = renderer;
    renderer[NEG] ??= renderer.addBlendMode([gl.ONE_MINUS_DST_COLOR, gl.ZERO, gl.ZERO, gl.ONE], gl.FUNC_ADD); // tô trắng lên đâu thì màu ở đó đảo ngược
    scene.art.wave.setBlendMode(renderer[NEG]);
  } else scene.art.wave.setVisible(false);
}

// Vẽ trong lúc dừng (GameScene.drawAll gọi thay cho phần vẽ thường). real: ms thật vừa trôi qua
export function drawStop(scene, now, real) {
  const st = scene.stop;
  const { art, fighters } = scene;
  if (!st.cold) {
    // Map giữ nguyên hình của khung cuối; vật bay, máu vẽ lại một lần cho mất mũi tên ngắm
    chill(scene, st);
    st.shots = true;
  }
  if (st.shots) {
    st.shots = false;
    scene.drawProjectiles(now);
  }
  if (st.dirty) {
    st.dirty = false;
    art.still.clear();
    drawPeople(scene, art.still, now, (f) => f.halted);
  }
  scene.gfx.clear();
  art.behind.clear();
  drawPeople(scene, scene.gfx, now, (f) => !f.halted);
  art.live.clear();
  drawHoles(art.live, scene, now);
  scene.drawMenace(art.live, now, fighters.filter((f) => !f.halted));
  scene.drawAim(art.live);
  const v = viewBox(scene);
  for (const p of scene.projectiles) if (p.hung && p.x > v.x - 60 && p.x < v.right + 60) scene.drawProjectile(art.live, p, now, 0); // dao ném trong lúc dừng: giữ màu thật
  for (const p of scene.scraps) if (p.live && p.x > v.x - 60 && p.x < v.right + 60) scene.drawProjectile(art.live, p, now, 0); // vật vừa bị đánh bật: văng một đoạn rồi treo lại
  drawWave(scene, st, real);
  const pipe = coldPipe(scene);
  if (pipe) pipe.cold = st.k;
}

function drawPeople(scene, g, now, pick) {
  const list = scene.fighters.filter(pick);
  if (g !== scene.gfx) scene.drawMarks(g);
  // Aura dưới cùng như lúc thường: người bị dừng thì aura đứng yên, ngả màu lạnh theo họ; người còn cử động thì aura vẫn cháy
  const each = (fn) => { for (const f of list) drawIn(f, g, () => fn(f)); };
  for (const f of list) {
    const to = g === scene.gfx ? scene.art.behind : g;
    drawIn(f, to, () => f.drawAura(to, now));
  }
  each((f) => drawJosukeBack(g, f, now));
  each((f) => drawGiornoBack(g, f, now));
  each((f) => drawPucciBack(g, f, now));
  each((f) => f.drawIdleStand(g, now, false));
  each((f) => !f.standInFront && f.drawStand(g, now));
  each((f) => f.draw(g, now));
  each((f) => f.drawIdleStand(g, now, true));
  each((f) => drawJosukeFront(g, f));
  each((f) => drawGiornoFront(g, f, now));
  each((f) => drawVictim(g, f, now));
  each((f) => drawPucciFront(g, f, now));
  each((f) => scene.drawTrail(g, f, now));
  for (const f of list) {
    if (!f.standInFront) continue;
    const to = donuting(f, now) ? scene.art.behind : g;
    drawIn(f, to, () => f.drawStand(to, now));
  }
}

// Chớp đảo màu cả màn hình trong ms (Blink của DIO)
export function negFlash(scene, ms) {
  const mode = scene.sys.renderer[NEG];
  if (mode === undefined) return;
  const v = viewBox(scene);
  const r = scene.add.rectangle(v.centerX, v.centerY, v.width * 1.5, v.height * 1.5, 0xffffff).setDepth(30).setBlendMode(mode);
  scene.time.delayedCall(ms, () => r.destroy());
}

// Vành khăn từ bán kính r0 tới r1, các mảnh không chồng lên nhau (chồng thì màu bị đảo hai lần)
function annulus(g, x, y, r0, r1) {
  if (r1 <= r0) return;
  const N = 72;
  for (let i = 0; i < N; i++) {
    const [a, b] = [(i / N) * Math.PI * 2, ((i + 1) / N) * Math.PI * 2];
    const p = (t, r) => [x + Math.cos(t) * r, y + Math.sin(t) * r];
    const [ax, ay] = p(a, r1);
    const [bx, by] = p(b, r1);
    const [cx, cy] = p(a, r0);
    if (r0 > 0) {
      const [dx, dy] = p(b, r0);
      g.fillTriangle(ax, ay, bx, by, cx, cy);
      g.fillTriangle(bx, by, dx, dy, cx, cy);
    } else g.fillTriangle(ax, ay, bx, by, x, y);
  }
}

// Sóng đảo màu: loé sao → vòng sóng trắng tím bung ra, quét tới đâu màu đảo ngược tới đó → màu đảo rút đi từ giữa ra, để lại cảnh lạnh
function drawWave(scene, st, real) {
  const { art } = scene;
  art.wave.clear();
  art.edge.clear();
  const w = st.wave;
  if (!w) return;
  w.t += real;
  const t = w.t / w.ms;
  st.k = Math.max(st.k, seg(t, 0.4, 0.55)); // đổi sang màu lạnh lúc cả màn đang đảo màu
  const air = seg(t, 0.6, 0.95);
  if (art.airBack.alpha < 1) for (const g of [art.airBack, art.airFront]) g.setAlpha(Math.max(g.alpha, air));
  if (t >= 1) {
    st.wave = null;
    st.k = 1;
    return;
  }
  // Đủ xa để phủ tới góc màn hình xa nhất
  const v = viewBox(scene);
  const far = Math.max(...[[v.x, v.y], [v.right, v.y], [v.x, v.bottom], [v.right, v.bottom]].map(([x, y]) => Math.hypot(x - w.x, y - w.y))) + 60;
  const out = far * seg(t, 0.06, 0.5) ** 1.6;
  const hole = far * seg(t, 0.55, 0.98) ** 1.5;
  art.wave.fillStyle(0xffffff, 1);
  annulus(art.wave, w.x, w.y, hole, out);
  const rim = (r, size) => {
    if (r <= 0 || r >= far) return;
    for (const [a, b, c, al] of [[0, 46, VIOLET, 0.35], [10, 30, 0xe6dcff, 0.7], [16, 24, 0xffffff, 1]]) {
      art.edge.fillStyle(c, al);
      annulus(art.edge, w.x, w.y, Math.max(0, r - b * size), Math.max(0, r - a * size));
    }
  };
  rim(out, 1);
  rim(hole, 0.6);
}

// Vệt khí: gió cũng đứng lại. Nhiều dải trắng mờ dài mảnh uốn sóng nhẹ, to nhỏ đậm nhạt khác nhau, vắt ngang cả cảnh, có dải trước và sau nhân vật.
// Vẽ một lần theo toạ độ map rồi để yên, camera đi qua thì chúng đứng im giữa không trung
function paintAir(scene) {
  const { airBack, airFront } = scene.art;
  const seed = Math.random() * 1000;
  const W = scene.worldW;
  for (const [g, n, low] of [[airBack, Math.round(W / 38), 0.1], [airFront, Math.round(W / 85), 0.08]]) {
    g.clear();
    g.setAlpha(0);
    for (let i = 0; i < n; i++) {
      const id = seed + i * 13 + (g === airFront ? 500 : 0);
      const len = 320 + 900 * hash(id) ** 1.5;
      const x0 = -200 + (W + 400) * hash(id + 1) - len / 2;
      const y0 = 620 - 1050 * hash(id + 2) ** 1.4;
      const size = 1.2 + 9 * hash(id + 3) ** 3;
      const tilt = (hash(id + 4) - 0.5) * 0.16;
      const [a1, a2] = [10 + 30 * hash(id + 5), 5 + 12 * hash(id + 6)];
      const [f1, f2] = [2 + 2.5 * hash(id + 7), 6 + 5 * hash(id + 8)];
      const ph = hash(id + 9) * 6;
      const N = 26;
      const at = (k) => ({ x: x0 + len * k, y: y0 + len * k * tilt + Math.sin(k * f1 + ph) * a1 + Math.sin(k * f2 + ph * 2) * a2, w: size * Math.sin(k * Math.PI) ** 0.8 * (0.7 + 0.3 * Math.sin(k * 9 + ph)) });
      g.fillStyle(i % 5 ? 0xffffff : 0xd4e6ff, low + 0.42 * hash(id + 10) ** 1.6);
      let p = at(0);
      for (let j = 1; j <= N; j++) {
        const q = at(j / N);
        g.fillTriangle(p.x, p.y - p.w, q.x, q.y - q.w, p.x, p.y + p.w);
        g.fillTriangle(q.x, q.y - q.w, q.x, q.y + q.w, p.x, p.y + p.w);
        p = q;
      }
    }
  }
}
