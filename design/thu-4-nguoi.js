// Trang ĐO độ mượt khi có 4 nhân vật cùng một trận (TEAM BATTLE, design/chi-tiet/team-battle.md): đúng trận 2 đấu 2 của game, bốn máy tự đánh.
// Khác game một chỗ: không ai gục (hết máu thì đầy lại), để cả lượt đo luôn đủ người.
// Chạy trên điện thoại: node tools/do-4-nguoi.mjs. Mỗi map đo 2 người rồi 4 người.
// Địa chỉ nhận ?map=cairo,castle&giay=15 (số giây mỗi lượt)&ai=josuke,okuyasu,giorno,sale (hai người đầu phe trái)&that=1 (cho gục thật, xem luật chứ không đo).
import Phaser from 'phaser';
import '../src/lightarc.js';
import GameScene from '../src/GameScene.js';
import { BASE_H, gameWidth, watchScreenSize } from '../src/screen.js';
import { initAudio } from '../src/audio/engine.js';

const qs = new URLSearchParams(location.search);
const MAPS = (qs.get('map') || 'cairo,canaveral').split(','); // cairo nhẹ, canaveral nặng nhất khi đo trên máy tính
const SECONDS = Math.max(4, +qs.get('giay') || 15);
const WARM = 3; // mấy giây đầu mỗi lượt không tính (đang nạp hình)
const WHO = (qs.get('ai') || 'josuke,okuyasu,giorno,sale').split(',');
const REAL = qs.has('that');

class FourScene extends GameScene {
  init(data) {
    const four = data?.people === 4;
    const chars = four ? WHO : [WHO[0], WHO[2]];
    super.init({ chars, mode: four ? 'team' : 'cvc', team: four ? { sides: [0, 0, 1, 1], coms: chars.map(() => true) } : null, stage: data?.map || MAPS[0], levels: chars.map(() => 'expert') });
  }

  addPauseButton() {
    return [];
  }

  pauseGame() {}

  showResult() {}

  create() {
    super.create();
    this.settings = { ...this.settings, dmgMul: 1, hpMul: 1 };
  }

  fell(f, by) {
    if (REAL) return super.fell(f, by);
    if (f.stunUntil === Infinity) f.stunUntil = this.now + 300;
    f.hp = f.maxHp;
    f.flyKo = false;
    f.lost = [];
  }

  drawAll(now, real) {
    super.drawAll(now, real);
    stats.verts = Math.max(stats.verts, this.gfx.mesh?.n || 0);
  }
}

// ---------- Đo ----------
const stats = { on: false, frames: [], work: [], verts: 0 };
const bang = document.getElementById('bang');
const dong = document.getElementById('dong');
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: gameWidth(window.innerWidth, window.innerHeight),
  height: BASE_H,
  backgroundColor: '#1d2330',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH, fullscreenTarget: document.documentElement },
  fps: { target: 60 },
  physics: { default: 'matter', matter: { gravity: { y: 1.2 }, positionIterations: 8, velocityIterations: 6, constraintIterations: 4 } },
  scene: [],
});
game.scene.add('GameScene', FourScene, false);
watchScreenSize(game);
initAudio(0.4);
let last = 0;
let began = 0;
game.events.on('prestep', () => {
  const t = performance.now();
  if (stats.on && last) stats.frames.push(t - last);
  last = began = t;
});
game.events.on('postrender', () => stats.on && stats.work.push(performance.now() - began));

const wait = (s) => new Promise((ok) => setTimeout(ok, s * 1000));
const mean = (a) => a.reduce((s, v) => s + v, 0) / (a.length || 1);
const at = (a, k) => [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * k))] || 0;
const r1 = (v) => Math.round(v * 10) / 10;

async function round(map, people, seconds) {
  const name = `${map}, ${people} nhân vật`;
  game.scene.stop('GameScene');
  game.scene.start('GameScene', { people, map });
  dong.textContent = `${name}: đang nạp...`;
  await wait(WARM);
  Object.assign(stats, { on: true, frames: [], work: [], verts: 0 });
  last = 0;
  for (let s = seconds; s > 0; s--) {
    dong.textContent = `${name}: còn ${s} giây, đừng chạm màn hình`;
    await wait(1);
  }
  stats.on = false;
  const { frames, work, verts } = stats;
  return {
    name, people, seconds, fps: r1(1000 / mean(frames)), low: r1(1000 / at(frames, 0.99)), slow: r1((100 * frames.filter((f) => f > 20).length) / (frames.length || 1)),
    work: r1(mean(work)), work95: r1(at(work, 0.95)), verts,
  };
}

async function run() {
  if (matchMedia('(pointer: coarse)').matches) await document.documentElement.requestFullscreen?.().then(() => screen.orientation.lock?.('landscape')).catch(() => {});
  const lock = await navigator.wakeLock?.request('screen').catch(() => null);
  let hidden = false;
  const seen = () => (hidden ||= document.hidden);
  document.addEventListener('visibilitychange', seen);
  bang.style.display = 'none';
  await wait(0.5);
  const rows = [];
  for (const map of MAPS) for (const people of [2, 4]) rows.push(await round(map, people, SECONDS));
  game.scene.stop('GameScene');
  document.removeEventListener('visibilitychange', seen);
  lock?.release();
  dong.textContent = '';
  const gl = game.renderer.gl;
  const info = gl?.getExtension('WEBGL_debug_renderer_info');
  const out = { rows, hidden, agent: navigator.userAgent, gpu: info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '', screen: [innerWidth, innerHeight, devicePixelRatio], canvas: [game.scale.width, game.scale.height] };
  window.ketQua = out;
  const sent = await fetch('/ket-qua', { method: 'POST', body: JSON.stringify(out) }).then((r) => r.ok, () => false);
  bang.style.display = 'flex';
  bang.innerHTML = `<h1>Kết quả</h1>
    <table><tr><th></th><th>FPS trung bình</th><th>FPS lúc chậm nhất (1%)</th><th>Khung bị chậm</th><th>Máy tính mỗi khung</th></tr>
    ${rows.map((q) => `<tr><td>${q.name}</td><td>${q.fps}</td><td>${q.low}</td><td>${q.slow}%</td><td>${q.work} ms</td></tr>`).join('')}</table>
    <p>${hidden ? 'Màn hình bị tắt hay chuyển app giữa chừng: đo lại cho đúng. ' : ''}${sent ? 'Đã gửi kết quả về máy tính.' : 'Chưa gửi được về máy tính: chụp lại màn hình này.'}</p>
    <button>Đo lại</button>`;
  bang.querySelector('button').onclick = run;
}

bang.innerHTML = `<h1>Đo độ mượt: 2 rồi 4 nhân vật</h1>
  <p>Xoay ngang điện thoại, tắt chế độ tiết kiệm pin. Bấm nút rồi để yên khoảng ${Math.round((SECONDS + WARM) * 2 * MAPS.length)} giây, máy tự đánh.</p>
  <button>Bắt đầu đo</button>`;
bang.querySelector('button').onclick = run;
window.game = game;
