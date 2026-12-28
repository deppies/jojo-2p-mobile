// Trang ĐO độ mượt khi có 4 nhân vật cùng một trận (TEAM BATTLE bước 1, design/chi-tiet/team-battle.md). Không phải chế độ chơi, game chính không dùng.
// Mã trận viết cứng cho 2 người, nên ở đây 4 người là HAI CẶP đánh nhau trên cùng một map, chung vật lý, camera, khung hình:
// mỗi khung chạy đủ luật cho cặp 1 rồi cặp 2 (`use` đổi qua lại phần trạng thái riêng của từng cặp). Hai cặp không đánh trúng nhau.
// Chạy trên điện thoại: node tools/do-4-nguoi.mjs. Mỗi map đo 2 người rồi 4 người. Địa chỉ nhận ?map=cairo,castle&giay=15 (số giây mỗi lượt).
import Phaser from 'phaser';
import '../src/lightarc.js';
import GameScene from '../src/GameScene.js';
import Fighter from '../src/Fighter.js';
import ComAI from '../src/ComAI.js';
import { BASE_H, gameWidth, watchScreenSize } from '../src/screen.js';
import { getCharacter } from '../src/characters.js';
import { initAudio } from '../src/audio/engine.js';
import { TUNE as RULES } from '../src/rules.js';
import { drawIn, eachFrame, inOwn, newGravity, noteGround, stepGravity } from '../src/gravity.js';
import { stepBlood } from '../src/blood.js';
import { drawCracks, drawRibbons, stepCracks, stickTo } from '../src/flight.js';
import { stepSale } from '../src/moves/sale.js';
import { drawJosukeBack, drawJosukeFront, stepJosuke } from '../src/moves/josuke.js';
import { drawGiornoBack, drawGiornoFront, stepGiorno } from '../src/moves/giorno.js';
import { drawPucciBack, drawPucciFront, stepPucci } from '../src/moves/pucci.js';
import { drawVictim, stepDiscs } from '../src/discs.js';
import { stepActing } from '../src/flurry.js';
import { stepSounds } from '../src/audio/watch.js';

const qs = new URLSearchParams(location.search);
const MAPS = (qs.get('map') || 'cairo,canaveral').split(','); // cairo nhẹ, canaveral nặng nhất khi đo trên máy tính
const SECONDS = Math.max(4, +qs.get('giay') || 15);
const WARM = 3; // mấy giây đầu mỗi lượt không tính (đang nạp hình)
// Không dùng Jotaro, DIO, Ringo, Pucci: dừng thời gian, tua, đổi trọng lực đụng cả trận nên hai cặp không chạy riêng được
const PAIRS = [['josuke', 'giorno'], ['okuyasu', 'sale']];
const COLORS = [0x4aa3ff, 0xff5a5a];
// Phần trạng thái của trận mà mỗi cặp có riêng
const OWN = ['p1', 'p2', 'fighters', 'ais', 'inputs', 'projectiles', 'warnings', 'scraps', 'blood', 'cracks', 'heard', 'slamFx', 'fx', 'clashAt', 'reachShapes'];

class FourScene extends GameScene {
  init(data) {
    super.init({ chars: PAIRS[0], mode: 'cvc', stage: data?.map || MAPS[0], levels: ['expert', 'expert'] });
    this.people = data?.people || 2;
  }

  addPauseButton() {
    return [];
  }

  pauseGame() {}

  showResult() {}

  create() {
    this.pairs = null;
    this.reachShapes = null;
    super.create();
    this.settings = { ...this.settings, dmgMul: 1, hpMul: 1 };
    this.gfx.mesh = { ...this.gfx.mesh, xy: new Float32Array(1 << 18), tint: new Uint32Array(1 << 17) }; // 4 người thì gấp đôi chỗ chứa
    this.pairs = [{}];
    this.cur = 0;
    if (this.people < 4) return;
    this.pairs.push({});
    for (const k of OWN) this.pairs[0][k] = this[k];
    const [x1, x2] = this.stage.def.spawns;
    const make = (i, x) => new Fighter(this, x, this.terrain.h(x), COLORS[i], -3 - i, i ? -1 : 1, getCharacter(PAIRS[1][i]));
    this.p1 = make(0, x1 - 160);
    this.p2 = make(1, x2 + 160);
    this.fighters = [this.p1, this.p2];
    newGravity(this);
    this.ais = [new ComAI('expert'), new ComAI('expert')];
    for (const f of this.fighters) f.hp = f.maxHp = RULES.life.hp;
    Object.assign(this, { inputs: null, projectiles: [], warnings: [], scraps: [], blood: [], cracks: [], heard: null, slamFx: null, clashAt: 0, reachShapes: null });
    this.fx = this.add.graphics().setDepth(4);
    this.cur = 1;
    this.use(0);
  }

  // Đổi sang trạng thái của cặp k
  use(k) {
    if (k === this.cur) return;
    for (const q of OWN) this.pairs[this.cur][q] = this[q];
    for (const q of OWN) this[q] = this.pairs[k][q];
    this.cur = k;
  }

  each(fn) {
    for (let k = 0; k < this.pairs.length; k++) {
      this.use(k);
      fn(k);
    }
    this.use(0);
  }

  get everyone() {
    if (!this.pairs || this.pairs.length < 2) return this.fighters;
    return this.pairs.flatMap((p, k) => (k === this.cur ? this.fighters : p.fighters));
  }

  // Va chạm giữa hai khúc người thuộc cặp nào thì xét trong trạng thái của cặp đó; khác cặp thì chỉ đẩy nhau, không trúng đòn
  inPairOf(f, fn) {
    const k = this.pairs?.length > 1 ? this.pairs.findIndex((p, i) => (i === this.cur ? this.fighters : p.fighters).includes(f)) : this.cur;
    const old = this.cur;
    this.use(k);
    fn();
    this.use(old);
  }

  checkHit(a, b) {
    if (!a.fighter || !b.fighter || a.fighter.opponent !== b.fighter) return;
    this.inPairOf(a.fighter, () => super.checkHit(a, b));
  }

  checkSlam(part, wall, normal) {
    if (!part.fighter) return;
    this.inPairOf(part.fighter, () => super.checkSlam(part, wall, normal));
  }

  // Không ai gục: máu thấp thì đầy lại, tay chân mọc lại, để cả lượt đo luôn có đủ người đánh nhau
  endMatch() {
    this.refill();
  }

  refill() {
    for (const f of this.fighters) {
      if (f.hp > f.maxHp / 2) continue;
      if (f.stunUntil === Infinity) f.stunUntil = this.now + 300;
      f.hp = f.maxHp;
      f.flyKo = false;
      f.lost = [];
    }
  }

  // Camera thấy cả 4 người: đưa cho mã gốc hai người ở ngoài cùng
  updateCamera(dt) {
    if (!this.pairs || this.pairs.length < 2) return super.updateCamera(dt);
    const all = [...this.everyone].sort((a, b) => a.x - b.x);
    const keep = this.fighters;
    this.fighters = [all[0], all[all.length - 1]];
    super.updateCamera(dt);
    this.fighters = keep;
  }

  // Theo đúng thứ tự của GameScene.update, bỏ dừng thời gian và tua
  update(_, delta) {
    const real = Math.min(50, delta);
    if (this.hold > 0) this.hold -= real;
    const held = this.hold > 0;
    const dt = held ? 0 : real;
    this.now += dt;
    const { now } = this;
    this.syncWorld();
    this.setGravity();
    this.each((k) => {
      this.inputs = this.fighters.map((f, i) => inOwn(f, () => this.ais[i].read(f, this.fighters[1 - i], now, this)));
      const { inputs } = this;
      if (held) {
        this.fighters.forEach((f, i) => (f.switchInput(inputs[i]), f.bufferInput(inputs[i], now)));
        return;
      }
      for (const { f, side } of this.slamFx || []) inOwn(f, () => stickTo(f, side, now));
      this.slamFx = null;
      if (k === 0) this.stage.update(dt); // cơ chế map chỉ tính với cặp 1
      stepGravity(this, now, dt);
      this.fighters.forEach((f, i) => inOwn(f, () => f.update(inputs[i], this.fighters[1 - i], now)));
      stepBlood(this, dt);
      stepCracks(this, dt);
      this.updateProjectiles(now, dt);
      eachFrame(this, (list) => stepJosuke(this, now, dt, list));
      eachFrame(this, (list) => stepGiorno(this, now, dt, list));
      eachFrame(this, (list) => stepDiscs(this, dt, list));
      eachFrame(this, (list) => stepPucci(this, now, dt, list));
      this.checkStandHits(now);
      eachFrame(this, (list) => stepSale(this, now, dt, list));
      for (const f of this.fighters) stepActing(f, now);
      this.checkFalls();
      noteGround(this);
      this.checkRage();
      this.refill();
    });
    this.updateCamera(real);
    this.each(() => stepSounds(this, now));
    this.drawAll(now);
  }

  drawAll(now) {
    if (!this.pairs) return;
    const { gfx } = this;
    this.stage.draw(now);
    gfx.clear();
    this.each(() => drawCracks(gfx, this));
    const list = this.everyone;
    const each = (fn) => { for (const f of list) drawIn(f, gfx, () => fn(f)); };
    each((f) => f.drawAura(gfx, now));
    each((f) => drawJosukeBack(gfx, f, now));
    each((f) => drawGiornoBack(gfx, f, now));
    each((f) => drawPucciBack(gfx, f, now));
    each((f) => f.drawIdleStand(gfx, now, false));
    each((f) => !f.standInFront && f.drawStand(gfx, now));
    each((f) => f.draw(gfx, now));
    each((f) => f.drawIdleStand(gfx, now, true));
    each((f) => drawJosukeFront(gfx, f));
    each((f) => drawGiornoFront(gfx, f, now));
    each((f) => drawVictim(gfx, f, now));
    each((f) => drawPucciFront(gfx, f, now));
    each((f) => drawRibbons(gfx, f, now));
    each((f) => f.standInFront && f.drawStand(gfx, now));
    this.each(() => {
      this.drawProjectiles(now);
      this.drawMenace(this.fx, now);
    });
    this.uiFx.clear();
    this.drawHealth(now);
    if (list.length > 2) {
      // Hai thanh máu nhỏ của cặp 2
      list.slice(2).forEach((f, i) => {
        const x = i ? this.uiR - 40 - 200 : this.uiL + 40;
        this.ui.fillStyle(0x14081f, 1).fillRect(x - 4, 140, 208, 18).fillStyle(0xffd84a, 1).fillRect(x, 144, (200 * f.hp) / f.maxHp, 10);
      });
    }
    stats.verts = Math.max(stats.verts, gfx.mesh?.n || 0);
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
