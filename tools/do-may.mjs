// Đo máy base (EXPERT; đổi bằng biến BASE) đấu với chính nó và 3 máy thử (design/may-thu.js). Cần `npm run dev` đang chạy.
// node tools/do-may.mjs [số trận mỗi cặp nhân vật, bội của 4] [đối thủ, cách nhau dấu phẩy] [JSON đè lên STYLES] [số trình duyệt] [giây tối đa]
// Bị cắt vì hết giờ thì mẫu lệch về vài cặp nhân vật (có in cảnh báo): tăng giây hoặc giảm số trận.
import { chromium } from 'playwright';

const [n = '4', foes = 'normal,neutral,passive,aggressive', over = '{}', jobs = '5', maxSec = '600'] = process.argv.slice(2);
const URL = process.env.GAME_URL || 'http://localhost:5173/design/chinh-so.html';
const CH = ['westwood', 'sale', 'ringo', 'jotaro', 'dio', 'josuke', 'giorno'];
const until = Date.now() + maxSec * 1000;
const began = Date.now();
const queue = [];
for (let r = 0; r < +n / 4; r++) for (const foe of foes.split(',')) for (const a of CH) for (const b of CH) queue.push({ a, b, foe });
const total = queue.length;
const res = {};
const pairs = {};
const stats = {};
const errors = new Set();

async function worker() {
  const browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge', headless: true, args: ['--disable-accelerated-2d-canvas', '--mute-audio', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
  try {
    const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
    page.on('pageerror', (e) => errors.add(e.message));
    // Nhiều trình duyệt cùng lúc thì kẹt ở card đồ hoạ: bỏ hết lệnh vẽ, chỉ còn tính trận
    await page.addInitScript(() => {
      const off = (P, names) => names.forEach((k) => (P.prototype[k] = () => {}));
      for (const G of [WebGLRenderingContext, WebGL2RenderingContext]) off(G, ['drawArrays', 'drawElements', 'bufferData', 'bufferSubData']);
      for (const G of [WebGLRenderingContext, WebGL2RenderingContext]) {
        const tex = G.prototype.texImage2D;
        G.prototype.texImage2D = function (...a) {
          if (a.length !== 6) tex.apply(this, a); // ảnh thì khỏi đẩy lên card; khung trống (framebuffer) thì vẫn phải tạo
        };
      }
      off(CanvasRenderingContext2D, ['fill', 'stroke', 'fillRect', 'strokeRect', 'clearRect', 'drawImage', 'fillText', 'strokeText']);
    });
    await page.goto(URL);
    await page.waitForFunction(() => window.winRate && window.game?.scene.isActive('GameScene'), null, { timeout: 60000 });
    await page.evaluate(async (o) => {
      for (const k in o) Object.assign(window.STYLES[k], o[k]);
      // Ghi lại cách đánh để biết 3 kiểu có khác nhau thật không
      const AI = Object.getPrototypeOf(window.game.scene.getScene('GameScene').ais[0]).constructor;
      // Không vẽ gì: nhanh gấp mấy lần (chỉ đúng với map không cần bước vẽ, CLASSIC thì được)
      Object.getPrototypeOf(window.game.scene.getScene('GameScene')).drawAll = () => {};
      const read = AI.prototype.read;
      window.stat = {};
      AI.prototype.read = function (me, foe, now, sc) {
        const out = read.call(this, me, foe, now, sc);
        const s = (window.stat[this.level] ||= { frames: 0, dist: 0, back: 0, basic: 0, special: 0 });
        s.frames++;
        s.dist += Math.abs(foe.x - me.x);
        if (out.move && Math.sign(out.move) !== Math.sign(foe.x - me.x)) s.back++;
        // Đếm đòn thật sự tung ra: mốc hồi vừa nhảy lên
        const at = [me.basicReadyAt, ...me.readyAts];
        if (this.sawAt) at.forEach((v, i) => v > this.sawAt[i] + 500 && (i ? s.special++ : s.basic++));
        this.sawAt = at;
        return out;
      };
    }, JSON.parse(over));
    while (queue.length && Date.now() < until) {
      const { a, b, foe } = queue.shift();
      const left = until - Date.now();
      const t0 = Date.now();
      const r = await Promise.race([
        page.evaluate(async ([x, y, f, base]) => {
          window.stat = {};
          const r = await window.winRate(x, y, { matches: 4, levels: [base, f] });
          return { ...r, stat: window.stat };
        }, [a, b, foe, process.env.BASE || 'expert']),
        new Promise((ok) => setTimeout(ok, left, null)),
      ]);
      if (process.env.LOG) console.error(a, b, foe, Date.now() - t0, r ? '' : 'chưa xong');
      if (!r) break;
      const t = (res[foe] ||= { base: 0, foe: 0, draw: 0, sec: 0 });
      t.base += r.winA;
      t.foe += r.winB;
      t.draw += r.draw;
      for (const k in r.stat) for (const m in r.stat[k]) ((stats[k] ||= {})[m] = (stats[k][m] || 0) + r.stat[k][m]);
      t.sec += r.seconds * 4;
      const p = ((pairs[foe] ||= {})[`${a}>${b}`] ||= [0, 0]);
      p[0] += r.winA;
      p[1] += r.winB;
    }
  } finally {
    await browser.close();
  }
}
const done = await Promise.allSettled(Array.from({ length: +jobs }, worker));
for (const d of done) if (d.reason) errors.add(d.reason.message);

const got = Object.values(res).reduce((k, t) => k + t.base + t.foe + t.draw, 0);
console.log(got === total * 4 ? `Đủ ${got} trận, ${((Date.now() - began) / 1000).toFixed(0)}s` : `CẢNH BÁO: mới đo ${got}/${total * 4} trận, mẫu bị lệch`);
for (const [foe, t] of Object.entries(res)) {
  const k = t.base + t.foe;
  const p = t.base / k;
  console.log(`base – ${foe}: ${t.base}–${t.foe}, hoà ${t.draw} | base thắng ${(p * 100).toFixed(1)}% ±${(196 * Math.sqrt((p * (1 - p)) / k)).toFixed(1)} | ${(t.sec / (k + t.draw)).toFixed(0)}s một trận`);
}
for (const [k, s] of Object.entries(stats)) console.log(`${k}: cách ${(s.dist / s.frames).toFixed(0)}px, lùi ${((100 * s.back) / s.frames).toFixed(0)}%, đánh thường ${((s.basic * 3600) / s.frames).toFixed(1)}/phút, chiêu ${((s.special * 3600) / s.frames).toFixed(1)}/phút`);
// Từng nhân vật khi máy base cầm (bỏ cặp cùng nhân vật)
for (const [foe, ps] of Object.entries(pairs)) {
  console.log(foe + ': ' + CH.map((c) => {
    let w = 0, l = 0;
    for (const [key, v] of Object.entries(ps)) {
      const [a, b] = key.split('>');
      if (a === b) continue;
      if (a === c) { w += v[0]; l += v[1]; }
      if (b === c) { w += v[1]; l += v[0]; }
    }
    return `${c} ${w}/${w + l}`;
  }).join(', '));
}
if (errors.size) console.log('LỖI:', [...errors].join('\n'));
process.exit(0); // khỏi đợi các hẹn giờ còn treo
