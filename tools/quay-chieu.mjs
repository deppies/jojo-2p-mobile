// Quay từng chiêu trong game thành GIF, và chụp hình bìa, cho thẻ Trello (tools/trello.mjs gắn vào thẻ).
// Cần `npm run dev` đang chạy. Địa chỉ khác thì đặt biến GAME_URL.
//   node tools/quay-chieu.mjs                 quay hết
//   node tools/quay-chieu.mjs sale            chỉ một nhân vật
//   node tools/quay-chieu.mjs sale/release    chỉ một chiêu
//   node tools/quay-chieu.mjs bia             chỉ chụp hình bìa (nhân vật, map)
//   node tools/quay-chieu.mjs nhap            chỉ chụp hình bìa cho thẻ chưa hoàn thiện (nhân vật mới có hình, thẻ Chiêu tối thượng)
// Chiêu mới: thêm một dòng vào CLIPS, tên phải trùng tên in đậm trong design/bo-chieu.md.
import { chromium } from 'playwright';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { slug } from './trello.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'design/trello');
const URL = (process.env.GAME_URL || 'http://localhost:5173').replace(/\/$/, '');
const NAMES = { westwood: 'Viviano Westwood', sale: 'Sale', ringo: 'Ringo Roadagain', jotaro: 'Jotaro Kujo', dio: 'DIO', josuke: 'Josuke Higashikata', giorno: 'Giorno Giovanna', okuyasu: 'Okuyasu Nijimura', pucci: 'Enrico Pucci' };
const MAPS = { classic: 'CLASSIC', canaveral: 'CAPE CANAVERAL', superfly: 'SUPER FLY', colosseum: 'COLOSSEUM', bohemian: 'BOHEMIAN RHAPSODY', cairo: 'CAIRO BRIDGE', philadelphia: 'PHILADELPHIA SEASIDE', castle: "DIO'S CASTLE", supplena: 'AIR SUPPLENA ISLAND' };

// Kịch bản: [nhân vật, tên chiêu, đối thủ, khoảng cách, số giây quay, việc người dùng làm, việc đối thủ làm, bắt đầu quay từ giây, số khung đứng yên trước đó]
// Mỗi việc: [ms bắt đầu, làm gì, ms giữ (bỏ trống: một khung), hướng joystick]. Số 1–4: tung ô chiêu đó; 'hit': đánh thường.
const R = { x: 1, y: 0 };
const L = { x: -1, y: 0 };
const UP = { x: 0.7, y: -0.71 };
const LOW = { x: 0.97, y: -0.25 };
export const CLIPS = [
  ['westwood', 'Guard Toss', 'jotaro', 75, 3, [[300, 'hit', 0, R], [700, 'aim', 1200, UP]]],
  ['westwood', 'Deadlock', 'jotaro', 65, 7.5, [[300, 1]]],
  ['westwood', 'Boot Kick', 'jotaro', 85, 2.6, [[300, 2]]],
  ['westwood', 'Meteor Call', 'jotaro', 200, 5.6, [[300, 3], [400, 'aim', 500, LOW]]],
  ['westwood', 'Giant Meteor', 'jotaro', 200, 5.6, [[300, 4], [400, 'aim', 500, LOW]]],
  ['sale', 'Kinetic Punch', 'jotaro', 120, 2.6, [[300, 'hit', 0, R]]],
  ['sale', 'Kinetic Barrage', 'jotaro', 125, 3.8, [[300, 1]]],
  ['sale', 'Dead Stop', 'jotaro', 120, 4.6, [[300, 2]], [[700, 'hit', 0, L]]],
  ['sale', 'Release', 'ringo', 420, 7, [[300, 1], [5400, 'hold2']], [[600, 1]]],
  ['sale', 'Tap Shot', 'ringo', 420, 7, [[300, 'hit', 0, R], [1500, 3], [5000, 3]], [[180, 'hit', 0, L]]],
  ['sale', 'Loose Stones', 'jotaro', 430, 7.4, [[300, 4], [650, 4], [1000, 'right', 500], [6000, 'hold2']]],
  ['sale', 'Rubble Lock', 'jotaro', 300, 4, [[300, 'hold4'], [2700, 'hold2']], [[1200, 'left', 900]]],
  ['ringo', 'Quick Draw', 'jotaro', 330, 2.4, [[300, 'hit', 0, R]]],
  ['ringo', 'Fan the Hammer', 'jotaro', 260, 3, [[300, 1]]],
  ['ringo', "True Man's World", 'jotaro', 120, 3, [[300, 2]], [[600, 'hit', 0, L]]],
  ['ringo', 'Deadeye', 'jotaro', 480, 4, [[300, 3], [400, 'aim', 1900, R], [2310, 'hit', 0, R]]],
  ['ringo', 'Six Second Rewind', 'jotaro', 330, 6, [[600, 'hit', 0, R], [3200, 4]], [[1300, 'left', 900], [2250, 'hit', 0, L]], 0, 400],
  ['jotaro', 'ORA!', 'dio', 120, 2.4, [[300, 'hit', 0, R]]],
  ['jotaro', 'Ora Ora Rush', 'dio', 125, 3.8, [[300, 1]]],
  ['jotaro', 'Judge', 'dio', 230, 9, [[300, 'hold1']]],
  ['jotaro', 'Star Finger', 'dio', 380, 2.8, [[300, 2]]],
  ['jotaro', 'Inhale', 'dio', 380, 2.8, [[300, 3]]],
  ['jotaro', 'Star Platinum: The World', 'dio', 260, 9, [[300, 4], [2300, 'right', 450], [3000, 'hit', 0, R], [4000, 1]]],
  ['dio', 'MUDA!', 'jotaro', 120, 2.4, [[300, 'hit', 0, R]]],
  ['dio', 'Muda Muda Rush', 'jotaro', 125, 3.8, [[300, 1]]],
  ['dio', 'Checkmate', 'jotaro', 420, 3.2, [[300, 2]]],
  ['dio', 'Muda Knife', 'jotaro', 420, 4.6, [[300, 'hold2']]],
  ['dio', 'Blink', 'jotaro', 180, 2, [[400, 3]]],
  ['dio', 'The World', 'jotaro', 420, 9, [[300, 4], [2300, 2], [4300, 2]]],
  ['dio', 'Donut', 'jotaro', 300, 8.5, [[300, 4], [2600, 3]], [], 1.4],
  ['josuke', 'DORA!', 'jotaro', 120, 2.4, [[300, 'hit', 0, R]]],
  ['josuke', 'Dorarara Rush', 'jotaro', 125, 3.8, [[300, 1]]],
  ['josuke', 'Concrete Wall', 'jotaro', 110, 5.5, [[300, 2]]],
  ['josuke', 'Blood Cutter', 'jotaro', 380, 2.6, [[300, 3]]],
  ['josuke', 'Glass Heart', 'jotaro', 380, 4.8, [[300, 3], [2450, 3]]],
  ['josuke', 'Pebble Shot', 'jotaro', 380, 4.2, [[300, 3, 0, L], [2450, 3, 200, R]]],
  ['josuke', 'Motorcycle Rush', 'jotaro', 620, 5, [[300, 4], [1400, 'right', 3000]]],
  ['giorno', 'USELESS!', 'jotaro', 120, 2.4, [[300, 'hit', 0, R]]],
  ['giorno', 'Useless Rush', 'jotaro', 125, 3.8, [[300, 1]]],
  ['giorno', 'Root Surge', 'jotaro', 330, 3.2, [[300, 2, 0, R]]],
  ['giorno', 'Life Giver', 'jotaro', 170, 5, [[300, 3]], [[900, 'hit', 0, L]]],
  ['giorno', 'Piranha Toss', 'jotaro', 420, 7, [[300, 'hold1', 0, R]]],
  ['giorno', 'Tree of Life', 'jotaro', 60, 5, [[300, 'hold2']]],
  ['giorno', 'Cold Blood', 'jotaro', 420, 7, [[300, 'hold3', 0, R]]],
  ['giorno', 'Sensory Overload', 'jotaro', 130, 4.5, [[300, 4], [1300, 1]], [[1000, 'right', 1200]]],
  ['giorno', 'Self Heal', 'jotaro', 420, 3.2, [[300, 'heal']]],
  ['okuyasu', 'Heavy Knuckle', 'jotaro', 120, 2.4, [[300, 'hit', 0, R]]],
  ['okuyasu', 'Hand Rush', 'jotaro', 125, 3.8, [[300, 1]]],
  ['okuyasu', 'Erase Rush', 'jotaro', 120, 5.2, [[300, 'hold1', 0, R]]],
  ['okuyasu', 'Erase', 'jotaro', 130, 4, [[300, 2]]],
  ['okuyasu', 'Space Pull', 'jotaro', 480, 3, [[300, 3], [1150, 'hit', 0, R]]],
  ['okuyasu', 'Teleport', 'jotaro', 480, 2.4, [[300, 'hold3']]],
  ['okuyasu', 'Stomp Rush', 'jotaro', 85, 5.5, [[300, 4]]],
];

const FPS = 20;
const [W, H] = [480, 270];
const only = process.argv.slice(2);
const wants = (...keys) => !only.length || keys.some((k) => only.includes(k));

async function record(page, clip) {
  const [me, name, foe, gap, secs, mine, his = [], from = 0, rest = 1] = clip;
  const frames = await page.evaluate(async ({ me, foe, gap, secs, mine, his, from, rest, FPS, W, H }) => {
    const game = window.game;
    game.loop.stop(); // tự đếm khung, không theo đồng hồ của trình duyệt
    let t = (window.clipT ||= 10000);
    const tick = () => { t = window.clipT += 1000 / 60; game.loop.time = t; game.loop.callback(t, 1000 / 60); };
    for (const s of game.scene.getScenes(true)) game.scene.stop(s.scene.key);
    game.scene.start('GameScene', { chars: [me, foe], mode: 'cvc', stage: 'classic', levels: ['easy', 'easy'] });
    tick();
    const g = game.scene.getScene('GameScene');
    let start = Infinity;
    const actor = (list) => {
      const done = new Set();
      return {
        read(f) {
          const out = { move: 0, jump: false, drop: false, duck: false, basic: false, special: false, cycle: false, aim: null, dragging: false };
          const ms = g.realMs - start;
          list.forEach(([at, act, hold = 0, aim], i) => {
            if (ms < at || (done.has(i) && ms > at + hold)) return;
            const first = !done.has(i);
            done.add(i);
            if (aim) Object.assign(out, { aim, dragging: act !== 'hit' });
            if (act === 'left' || act === 'right') out.move = act === 'left' ? -1 : 1;
            if (!first) return;
            if (act === 'hit') out.basic = true;
            if (act === 'heal') { f.slot = 3; f.gio.want = 'heal'; out.special = true; } // Giorno giữ nút ở ô 4
            if (/^hold\d$/.test(act)) { f.slot = act[4] - 1; out.special = out.held = true; } // giữ nút ở ô đó (src/holdkey.js)
            if (typeof act === 'number') { f.slot = act - 1; out.special = true; }
          });
          if (out.move) out.aim ||= { x: out.move, y: 0 };
          return out;
        },
      };
    };
    g.realMs = 0;
    g.ais = [actor(mine), actor(his)];
    const [a, b] = g.fighters;
    const mid = g.worldW / 2;
    a.shift(mid - gap / 2 - a.x, 0, true);
    b.shift(mid + gap / 2 - b.x, 0, true);
    g.uiCam.setVisible(false);
    for (let i = 0; i < 50; i++) tick(); // đứng yên cho người hết lắc
    a.shift(mid - gap / 2 - a.x, 0, true);
    b.shift(mid + gap / 2 - b.x, 0, true);
    for (let i = 0; i < rest; i++) tick(); // Ringo tua về 6 giây trước: phải có sẵn chừng đó thời gian đứng yên
    for (const f of [a, b]) f.hp = f.maxHp;
    start = 0;
    const cv = Object.assign(document.createElement('canvas'), { width: W, height: H });
    const c = cv.getContext('2d');
    c.imageSmoothingQuality = 'high';
    const out = [];
    const every = 60 / FPS;
    const hp = [a.hp, b.hp];
    for (let i = 0; i < secs * 60; i++) {
      g.realMs += 1000 / 60;
      tick();
      if (i % every || i < from * 60) continue;
      c.drawImage(game.canvas, (game.canvas.width - 900) / 2, 60, 900, 506, 0, 0, W, H); // đọc ngay sau khi vẽ, trong cùng một nhịp
      out.push(cv.toDataURL('image/jpeg', 0.95).slice(23));
    }
    return { out, lost: [hp[0] - a.hp, hp[1] - b.hp] };
  }, { me, foe, gap, secs, mine, his, from, rest, FPS, W, H });

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'chieu-'));
  frames.out.forEach((f, i) => fs.writeFileSync(path.join(tmp, `${String(i).padStart(4, '0')}.jpg`), Buffer.from(f, 'base64')));
  const dir = path.join(OUT, 'gif', slug(NAMES[me]));
  fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `${slug(name)}.gif`);
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(FPS), '-i', path.join(tmp, '%04d.jpg'), '-vf', 'split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle', '-loop', '0', file], { encoding: 'utf8' });
  fs.rmSync(tmp, { recursive: true, force: true });
  if (r.status !== 0) throw new Error(`ffmpeg: ${r.stderr || r.error?.message}`);
  console.log(`${me}/${slug(name)}: ${(fs.statSync(file).size / 1e6).toFixed(2)} MB, mất máu ${frames.lost.map(Math.round).join(' / ')}`);
}

// Thẻ chưa hoàn thiện: tên thẻ trong design/tien-do.md → các mục trong design/tat-ca.html (đầu tên). Một mục: đủ người, Stand, đồ vật; nhiều mục: mỗi người một hình
const DRAFTS = {
  'Jonathan Joestar': ['Jonathan'],
  'Dio Brando, Phần 1': ['Dio '],
  'Johngalli A.': ['Johngalli'],
  'Giorno Giovanna': ['Giorno'],
  'Enrico Pucci': ['Enrico', 'Pucci'],
  'Chiêu tối thượng': Object.values(NAMES).map((n) => n.split(' ')[0]),
};
async function drafts(browser) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  await page.goto(`${URL}/design/tat-ca.html`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 60000 });
  for (const [name, heads] of Object.entries(DRAFTS)) {
    const data = await page.evaluate(([heads, crowd]) => {
      const all = [...document.querySelectorAll('section')];
      const secs = heads.map((h) => all.find((s) => s.querySelector('h3').textContent.startsWith(h))).filter(Boolean);
      const pics = secs.flatMap((s) => [...s.querySelectorAll('canvas')].slice(0, crowd ? 1 : undefined));
      if (!pics.length) return null;
      // Người, Stand (hình to) hàng trên, đồ vật (hình nhỏ) hàng dưới; mỗi hàng nhiều nhất 3 hình to hay 4 hình nhỏ
      const W = 1360;
      const big = pics.filter((p) => p.width === pics[0].width);
      const small = pics.filter((p) => !big.includes(p));
      const rows = [];
      for (const [list, n] of [[big, big.length === 4 ? 2 : 3], [small, 4]]) for (let i = 0; i < list.length; i += n) rows.push([list.slice(i, i + n), W / Math.max(2, Math.min(n, list.length))]);
      const cv = Object.assign(document.createElement('canvas'), { width: W, height: Math.round(rows.reduce((h, [l, w]) => h + (w * l[0].height) / l[0].width, 0)) });
      const c = cv.getContext('2d');
      c.fillStyle = '#2b3350';
      c.fillRect(0, 0, cv.width, cv.height);
      let y = 0;
      for (const [list, w] of rows) {
        const h = (w * list[0].height) / list[0].width;
        list.forEach((p, i) => c.drawImage(p, (W - w * list.length) / 2 + i * w, y, w, h));
        y += h;
      }
      return cv.toDataURL('image/png').slice(22);
    }, [heads, heads.length > 2]);
    if (!data) { console.log(`Không thấy hình ${name} trong design/tat-ca.html`); continue; }
    fs.writeFileSync(path.join(OUT, `${slug(name)}.png`), Buffer.from(data, 'base64'));
    console.log(`bìa: ${name}`);
  }
  await page.close();
}

async function covers(browser) {
  fs.mkdirSync(OUT, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
  await page.goto(`${URL}/design/tat-ca.html`);
  await page.waitForFunction(() => document.title === 'ready', null, { timeout: 60000 });
  for (const id of Object.keys(NAMES)) {
    const data = await page.evaluate((name) => { // người và Stand đứng cạnh nhau
      const sec = [...document.querySelectorAll('section')].find((s) => s.querySelector('h3').textContent.startsWith(name));
      if (!sec) return null;
      const pics = [...sec.querySelectorAll('canvas')].slice(0, 2);
      const cv = Object.assign(document.createElement('canvas'), { width: pics.reduce((n, p) => n + p.width, 0), height: pics[0].height });
      const c = cv.getContext('2d');
      c.fillStyle = '#2b3350';
      c.fillRect(0, 0, cv.width, cv.height);
      let x = 0;
      for (const p of pics) { c.drawImage(p, x, 0); x += p.width; }
      return cv.toDataURL('image/png').slice(22);
    }, NAMES[id].split(' ')[0]);
    if (!data) { console.log(`Không thấy hình ${NAMES[id]} trong design/tat-ca.html`); continue; }
    fs.writeFileSync(path.join(OUT, `${slug(NAMES[id])}.png`), Buffer.from(data, 'base64'));
  }
  for (const [id, name] of Object.entries(MAPS)) {
    await page.goto(`${URL}/design/thu-map.html?map=${id}`);
    await page.waitForFunction(() => document.title === 'ready', null, { timeout: 60000 });
    const data = await page.evaluate(() => {
      const src = document.getElementById('cv');
      const w = 1200;
      const cv = Object.assign(document.createElement('canvas'), { width: w, height: Math.round((w * src.height) / src.width) });
      cv.getContext('2d').drawImage(src, 0, 0, w, cv.height);
      return cv.toDataURL('image/png').slice(22);
    });
    fs.writeFileSync(path.join(OUT, `${slug(name)}.png`), Buffer.from(data, 'base64'));
  }
  await page.close();
  console.log('Đã chụp hình bìa');
}

const browser = await chromium.launch({ channel: process.env.CHANNEL || 'msedge', headless: true, args: ['--mute-audio'] });
try {
  if (wants('bia')) await covers(browser);
  if (wants('nhap')) await drafts(browser);
  const todo = CLIPS.filter(([me, name]) => wants(me, `${me}/${slug(name)}`));
  if (todo.length) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    page.on('pageerror', (e) => console.log('Lỗi trong game:', e.message));
    await page.goto(`${URL}/`);
    await page.waitForFunction(() => window.game?.scene.isActive('MenuScene'), null, { timeout: 60000 });
    for (const clip of todo) await record(page, clip);
  }
} finally {
  await browser.close();
}
