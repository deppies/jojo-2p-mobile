// Chia đôi màn hình lúc C-MOON đổi trọng lực (src/gravity.js): đối thủ rơi ngang ra rất xa, một khung hình không ôm nổi hai người.
// Cảnh ở cả hai nửa luôn đứng thẳng, camera không xoay (người dùng chốt 2026-12-28).
// Nửa trái (camera chính) bám người 1, nửa phải (camera twin) bám người 2; lại gần nhau thì nhập lại.
// Lúc tách và nhập, hai nửa ghép lại đúng bằng một khung hình liền rồi mới trượt ra, nên không giật.
// Người 1 đang ở nửa phải hay người 2 ở nửa trái thì trượt sẽ cắt ngang người họ: chuyển thẳng.
import Phaser from 'phaser';

const FAR = 1500; // cách nhau quá bấy nhiêu thì tách
const NEAR = 1150; // gần hơn bấy nhiêu thì nhập lại
const MOVE_MS = 380; // tách hay nhập trong bao lâu
const VEIL_MS = 220; // chuyển thẳng thì màn hình tối nhẹ rồi sáng lại trong bao lâu
const FOLLOW = 60; // mỗi nửa bám người chơi sát cỡ nào (ms, nhỏ là sát hơn): người rơi rất nhanh
const { Clamp, Linear, Easing } = Phaser.Math;

export function newSplit(scene) {
  const line = scene.add.graphics().setDepth(1).setVisible(false);
  return { on: false, k: 0, veil: 0, eyes: null, line };
}

// Nửa màn hình của f nhìn vào đâu: chính f; đang lái Stand thì nhìn Stand, lệch về phía f cho thấy cả hai lúc còn gần nhau
const spot = (f) => {
  const [x, y] = [f.x, Math.min(f.torso.position.y, 800)];
  const q = f.puc.out;
  if (!q || q.home) return { x, y };
  return { x: q.x + Clamp((x - q.x) / 2, -280, 280), y: q.y + 40 + Clamp((y - q.y - 40) / 2, -140, 140) };
};
// Hai người (và Stand đang lái) trải ra rộng nhất bao nhiêu
function spread(scene) {
  const all = scene.fighters.flatMap((f) => [{ x: f.x, y: Math.min(f.torso.position.y, 800) }, ...(f.puc.out && !f.puc.out.home ? [{ x: f.puc.out.x, y: f.puc.out.y + 40 }] : [])]);
  return Math.max(...['x', 'y'].map((k) => Math.max(...all.map((p) => p[k])) - Math.min(...all.map((p) => p[k]))));
}

const SEE = 1000; // mỗi nửa thấy bề ngang bấy nhiêu px của map
// Khung hình mỗi nửa nhắm tới: người chơi ở giữa
function aim(scene, f, lim) {
  const { width, height } = scene.scale;
  const zoom = Clamp(width / 2 / SEE, 0.25, lim.zoom);
  const [hw, hh] = [width / 4 / zoom, height / 2 / zoom];
  const p = spot(f);
  return {
    x: hw * 2 >= scene.worldW ? scene.worldW / 2 : Clamp(p.x, hw, scene.worldW - hw),
    y: Clamp(p.y - 20, lim.top + hh, lim.bottom - hh),
    zoom,
  };
}

const EDGE = 75; // người chơi luôn cách mép khung hình ít nhất bấy nhiêu (px trên màn hình)

// Chỗ của người f trên màn hình, tính từ tâm khung hình
function onScreen(f, v, p = { x: f.x, y: Math.min(f.torso.position.y, 800) }) {
  return [(p.x - v.x) * v.zoom, (p.y - v.y) * v.zoom];
}

// Map hộp: rơi nhanh thì camera theo không kịp, lùi thêm cho cả hai còn trong khung hình
function fit(scene, one) {
  const { width, height } = scene.scale;
  let k = 1;
  for (const f of scene.fighters) {
    const [x, y] = onScreen(f, one);
    k = Math.min(k, (width / 2 - 25) / Math.abs(x || 1), (height / 2 - EDGE) / Math.abs(y || 1));
  }
  return k < 1 ? { ...one, zoom: Math.max(Math.min(0.25, one.zoom), one.zoom * k) } : one;
}

// Dời khung hình của một nửa vừa đủ để người chơi không lọt ra ngoài
function hold(f, v, hw, hh) {
  const [x, y] = onScreen(f, v, spot(f));
  const [ox, oy] = [x - Clamp(x, -hw, hw), y - Clamp(y, -hh, hh)];
  return { zoom: v.zoom, x: v.x + ox / v.zoom, y: v.y + oy / v.zoom };
}

// one: khung hình liền { x, y, zoom }; lim: { top, bottom, zoom }
export function placeCameras(scene, dt, one, lim) {
  const sp = scene.split;
  const { main } = scene.cameras;
  const { twin } = scene;
  const { width, height } = scene.scale;
  if (scene.fighters.some((f) => f.lay)) one = fit(scene, one);
  const [a, b] = scene.fighters;
  const gap = spread(scene);
  // Chỉ tách khi có người đang rơi ngang; đã tách rồi thì lại gần nhau mới nhập
  sp.on = scene.fighters.length === 2 && !scene.rewind && !scene.stage.camera && (sp.on ? gap > NEAR : gap > FAR && scene.fighters.some((f) => f.lay));
  sp.veil = Math.max(0, sp.veil - dt / VEIL_MS);
  if (dt && sp.k === (sp.on ? 0 : 1)) {
    const crossed = onScreen(a, one)[0] > -20 || onScreen(b, one)[0] < 20;
    if (crossed) Object.assign(sp, { k: sp.on ? 1 : 0, veil: 1 });
  }
  sp.k = Clamp(sp.k + (sp.on ? dt : -dt) / MOVE_MS, 0, 1);
  const show = (cam, v) => cam.setZoom(v.zoom).centerOn(v.x, v.y);
  twin.setVisible(sp.k > 0 && main.visible);
  sp.line.setVisible(sp.k > 0 || sp.veil > 0).clear().fillStyle(0x14081f, 0.6 * sp.veil).fillRect(0, 0, width, height);
  if (!sp.k) {
    sp.eyes = null;
    if (main.width !== width || main.height !== height) main.setViewport(0, 0, width, height);
    show(main, one);
    return;
  }
  const want = scene.fighters.map((f) => aim(scene, f, lim));
  sp.eyes ||= want.map((v) => ({ ...v }));
  const near = 1 - Math.exp(-dt / FOLLOW);
  const e = Easing.Cubic.InOut(sp.k);
  const half = Math.round(width / 2);
  [main, twin].forEach((cam, i) => {
    const eye = sp.eyes[i];
    for (const q of ['x', 'y', 'zoom']) eye[q] += (want[i][q] - eye[q]) * near;
    const off = ((i ? 1 : -1) * width) / 4 / one.zoom; // tâm nửa này trong khung hình liền
    cam.setViewport(i ? half : 0, 0, i ? width - half : half, height);
    show(cam, hold(scene.fighters[i], {
      x: Linear(one.x + off, eye.x, e),
      y: Linear(one.y, eye.y, e),
      zoom: Linear(one.zoom, eye.zoom, e),
    }, width / 4 - 25 * e, height / 2 - EDGE * e));
  });
  sp.line.fillStyle(0x14081f, e).fillRect(half - 5, 0, 10, height).fillStyle(0xffd84a, e).fillRect(half - 1.5, 0, 3, height);
}

// Phần map đang hiện trên màn hình (đang tách thì gộp cả hai nửa)
export function viewBox(scene) {
  const v = scene.cameras.main.worldView;
  if (!scene.split?.k) return v;
  const w = scene.twin.worldView;
  const [x, y, right, bottom] = [Math.min(v.x, w.x), Math.min(v.y, w.y), Math.max(v.right, w.right), Math.max(v.bottom, w.bottom)];
  return { x, y, right, bottom, width: right - x, height: bottom - y, centerX: (x + right) / 2, centerY: (y + bottom) / 2 };
}

// Khung hình đang theo người chơi f: tâm, nửa bề rộng, nửa bề cao, zoom
export function eyeOn(scene, f) {
  const { width, height } = scene.scale;
  const sp = scene.split;
  const { zoom } = scene.cameras.main;
  if (!sp?.k) return { ...scene.camView, zoom, hw: width / 2 / zoom, hh: height / 2 / zoom };
  const e = sp.eyes[scene.fighters.indexOf(f)];
  return { x: e.x, y: e.y, zoom: e.zoom, hw: width / 4 / e.zoom, hh: height / 2 / e.zoom };
}
