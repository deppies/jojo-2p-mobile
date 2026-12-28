// Đồng bộ hai bảng Trello từ các file theo dõi trong design/. File là bản chính, Trello là bản để xem.
//   npm run trello                  đẩy thay đổi lên; thẻ nào người dùng đã sửa trên Trello thì liệt kê ra và CHƯA đụng tới
//   npm run trello -- --thu         chỉ in ra các thẻ sẽ có, không gọi Trello, không cần khoá
//   npm run trello -- --xem         chỉ xem người dùng đã đổi gì trên Trello
//   npm run trello -- --xong        đã ghi các thay đổi đó vào file rồi: thẻ đó lấy lại theo file
//   npm run trello -- --cat="tên thẻ" cất thẻ người dùng tự thêm (lỗi họ báo) khi đã sửa xong; tên phải đúng từng chữ
//   npm run trello -- --cong-khai   mở công khai cả hai bảng (người ngoài chỉ xem)
// Khoá nằm trong .env.trello (không lên GitHub, vite cũng không cho tải), hai dòng: TRELLO_KEY=... và TRELLO_TOKEN=...
// .trello/trang-thai.json nhớ thẻ nào ứng với việc nào. Mất file này thì lần chạy sau sẽ tạo bảng mới.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const at = (...p) => path.join(ROOT, ...p);
const API = process.env.TRELLO_API || 'https://api.trello.com/1'; // đổi được để thử với máy chủ giả
const KEY_FILE = process.env.TRELLO_ENV || at('.env.trello');
const STATE_DIR = process.env.TRELLO_STATE || at('.trello');
const STATE = path.join(STATE_DIR, 'trang-thai.json');
const WORKSPACE = 'mydedicatedjojo2p';
const WEB = 'https://deppies.github.io/jojo-2p-mobile/';

const BOARDS = {
  xong: { name: 'Jojo 2P: đã hoàn thiện', desc: `Những thứ đã xong và đang có trong game. Chơi thử: ${WEB}`, lists: ['Nhân vật', 'Map', 'Chế độ, hệ thống'] },
  viec: { name: 'Jojo 2P: chưa hoàn thiện', desc: `Ý tưởng, lỗi và việc đang làm. Chơi thử: ${WEB}`, lists: ['Important', 'Ý tưởng', 'Lỗi, cần sửa', 'Sẽ làm', 'Đang làm', 'Xong chờ test'] },
};
const COLORS = { 'Bản 1.0': 'red', 'Nhân vật': 'blue', Map: 'green', Tiếng: 'purple', Test: 'yellow', Máy: 'orange', 'Cân bằng': 'pink', 'Hệ thống': 'sky' };

// ---------- đọc file ----------
const read = (f) => fs.readFileSync(at(f), 'utf8').replace(/\r\n/g, '\n');
export const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const sections = (text) => text.split(/^## /m).slice(1).map((s) => [s.slice(0, s.indexOf('\n')).trim(), s.slice(s.indexOf('\n') + 1)]);
const TICK = /^\s*- \[[ x]\] (.*)$/;
const checks = (body) => [...new Set(body.split('\n').map((l) => l.match(TICK)?.[1].trim()).filter(Boolean))];

// Bộ chiêu lấy theo bản đang có trên web; Trello không vẽ bảng nên đổi bảng thành từng dòng
function movesOnWeb() {
  const text = execFileSync('git', ['show', 'origin/main:design/bo-chieu.md'], { cwd: ROOT, encoding: 'utf8' }).replace(/\r\n/g, '\n');
  return sections(text).map(([title, body]) => {
    const rows = body.split('\n').map((l) => {
      if (/^\|\s*(Ô\s*\||-)/.test(l)) return null;
      if (!l.startsWith('|')) return l;
      const [slot, name, damage, cooldown, ...how] = l.split('|').slice(1, -1).map((c) => c.trim());
      const facts = [damage !== '–' && `sát thương ${damage}`, cooldown !== '–' && `hồi ${cooldown}`].filter(Boolean).join(', ');
      const move = name.match(/\*\*(.+?)\*\*/)?.[1] || name;
      return `\n### ${slot === '–' ? 'Đánh thường' : `Ô ${slot}`}: ${name.replace(/\*\*/g, '')}\n${facts ? `**${facts[0].toUpperCase()}${facts.slice(1)}.** ` : ''}${how.join(' ')}\n\n{{gif:${slug(move)}}}\n`;
    });
    return [title, rows.filter((l) => l !== null).join('\n').trim()];
  });
}

function wanted() {
  const cards = [];
  const add = (key, board, list, name, desc = '', labels = [], lists = []) => {
    if (cards.some((c) => c.key === key)) throw new Error(`Hai việc trùng tên: ${key}`);
    cards.push({ key, board, list, name, desc: desc.trim().slice(0, 16000), labels, checklists: lists.filter((c) => c.items.length) });
  };

  const moves = movesOnWeb();
  for (const [title, body] of sections(read('design/tien-do.md'))) {
    const done = title.match(/^Đã hoàn thiện: (.+)$/);
    const [board, list] = done ? ['xong', done[1]] : ['viec', title];
    if (!BOARDS[board].lists.includes(list)) throw new Error(`design/tien-do.md: không có cột "${title}"`);
    for (const part of body.split(/^(?=- )/m).filter((p) => p.startsWith('- '))) {
      const m = part.match(/^- \*\*(.+?)\*\*(?: \[(.+?)\])?:? ?(.*)/);
      if (!m) throw new Error(`design/tien-do.md, viết sai kiểu: ${part.split('\n')[0]}`);
      const [, name, labels, desc] = m;
      const kit = done && list === 'Nhân vật' && moves.find(([t]) => t.startsWith(name));
      if (done && list === 'Nhân vật' && !kit) throw new Error(`${name} chưa có trong design/bo-chieu.md của bản trên web`);
      add(`tien-do/${name}`, board, list, name, kit ? `${desc}\n\n${kit[1]}` : desc, labels ? labels.split(/,\s*/) : [], [{ name: 'Phần việc', items: checks(part) }]);
      if (kit) {
        const gifs = {}; // GIF từng chiêu (tools/quay-chieu.mjs); chưa quay thì bỏ chỗ đó
        cards.at(-1).desc = cards.at(-1).desc.replace(/\{\{gif:(.+?)\}\}/g, (mark, id) => {
          const file = at('design/trello/gif', slug(name), `${id}.gif`);
          if (fs.existsSync(file)) gifs[id] = file;
          return gifs[id] ? mark : '';
        });
        cards.at(-1).gifs = gifs;
      }
      const pic = at('design/trello', `${slug(name)}.png`);
      if (fs.existsSync(pic)) cards.at(-1).pic = pic;
    }
  }

  for (const [title, body] of [['', read('design/can-sua.md').split(/^## /m)[0]], ...sections(read('design/can-sua.md'))]) {
    for (const item of checks(body)) {
      const m = item.match(/^\*\*(.+?)\*\*:?\s*(.*)$/);
      const name = (m ? m[1] : item).replace(/[:.]$/, '').slice(0, 200);
      add(`can-sua/${name}`, 'viec', 'Lỗi, cần sửa', name, m ? m[2] : item, title.startsWith('Cân bằng') ? ['Cân bằng'] : []);
    }
  }
  for (const [title, body] of sections(read('design/can-test.md'))) {
    const name = `Test: ${title.replace(/, \d{4}-\d\d-\d\d$/, '')}`;
    const items = checks(body);
    if (items.length) add(`can-test/${name}`, 'viec', 'Sẽ làm', name, body.split('\n').filter((l) => !TICK.test(l)).join('\n'), ['Test'], [{ name: 'Cần test (📱: cần điện thoại thật)', items }]);
  }
  const sounds = sections(read('design/tieng-can-them.md')).map(([title, body]) => ({
    name: title.replace(/ \(\d+\/\d+\)$/, ''),
    items: body.split('\n').filter((l) => l.startsWith('| ⬜')).map((l) => l.split('|').map((c) => c.trim())).map((c) => `${c[2].replace(/`/g, '')}: ${c[3]}`),
  }));
  add('tieng', 'viec', 'Sẽ làm', 'Tiếng còn thiếu', 'Những chỗ trong game đang im vì chưa có file mp3.', ['Tiếng'], sounds);
  return cards;
}

// ---------- gọi Trello ----------
let auth = '';
let next = 0; // sớm nhất được gọi lần kế: nhiều thẻ gửi cùng lúc vẫn xếp hàng chung
async function call(method, url, body) {
  for (let tries = 0; ; tries++) {
    const at = Math.max(next, Date.now());
    next = at + (process.env.TRELLO_API ? 0 : 120);
    const wait = at - Date.now(); // Trello cho 100 lần gọi mỗi 10 giây
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    const form = body instanceof FormData;
    const res = await fetch(API + url, { method, headers: { Authorization: auth, Accept: 'application/json', ...(body && !form ? { 'Content-Type': 'application/json' } : {}) }, body: form ? body : body && JSON.stringify(body) });
    if (res.ok) return res.json();
    if (res.status === 429 && tries < 5) { await new Promise((r) => setTimeout(r, 10000)); continue; }
    if (res.status === 401) throw new Error('Trello không nhận khoá. Xem lại TRELLO_KEY và TRELLO_TOKEN trong .env.trello');
    throw new Error(`Trello báo lỗi ${res.status} ở ${method} ${url}: ${(await res.text()).slice(0, 200)}`);
  }
}
function login() {
  const env = fs.existsSync(KEY_FILE) ? fs.readFileSync(KEY_FILE, 'utf8') : '';
  const get = (n) => env.match(new RegExp(`^\\s*${n}\\s*=\\s*["']?([^\\s"']+)`, 'm'))?.[1];
  const [key, token] = [get('TRELLO_KEY'), get('TRELLO_TOKEN')];
  if (!key || !token) throw new Error('Chưa có khoá: điền TRELLO_KEY và TRELLO_TOKEN vào file .env.trello (cách lấy: design/huong-dan.md, mục Trello)');
  auth = `OAuth oauth_consumer_key="${key}", oauth_token="${token}"`;
}

function load() {
  for (const f of [STATE + '.tmp', STATE]) { // còn file .tmp là lần trước đổi tên không được: nó mới hơn
    try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { if (f === STATE && e.code !== 'ENOENT') throw e; }
  }
  return { boards: {}, cards: {}, skip: [] };
}
const state = load();
function save() {
  fs.mkdirSync(STATE_DIR, { recursive: true });
  fs.writeFileSync(STATE + '.tmp', JSON.stringify(state, null, 1));
  for (let tries = 0; ; tries++) {
    try { return fs.renameSync(STATE + '.tmp', STATE); } catch (e) { // OneDrive hay giữ file một lúc
      if (tries > 40) throw e;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 100);
    }
  }
}

async function makeBoards(cards) {
  for (const [id, def] of Object.entries(BOARDS)) {
    let b = state.boards[id];
    const there = b && def.lists.some((n) => !b.lists[n]) ? await call('GET', `/boards/${b.id}/lists?filter=open&fields=name`) : []; // cột người dùng đã tự tạo thì dùng luôn
    if (!b) {
      const made = await call('POST', '/boards', { name: def.name, desc: def.desc, idOrganization: WORKSPACE, defaultLists: false, defaultLabels: false, prefs_permissionLevel: 'private', prefs_comments: 'members', prefs_voting: 'disabled', prefs_invitations: 'admins', prefs_selfJoin: false, prefs_cardCovers: true });
      b = state.boards[id] = { id: made.id, url: made.url, lists: {}, labels: {} };
      save();
    }
    for (const name of def.lists) {
      if (b.lists[name]) continue;
      b.lists[name] = (there.find((l) => l.name === name) || (await call('POST', '/lists', { name, idBoard: b.id, pos: 'bottom' }))).id;
      save();
    }
    for (const name of new Set(cards.filter((c) => c.board === id).flatMap((c) => c.labels))) {
      if (b.labels[name]) continue;
      b.labels[name] = (await call('POST', '/labels', { name, color: COLORS[name] || 'black', idBoard: b.id })).id;
      save();
    }
  }
}

// Người dùng đã đổi gì trên Trello so với lần gửi trước. Trả về các dòng để in và những thẻ phải chừa ra.
async function changes() {
  const lines = [];
  const held = new Set();
  const strangers = [];
  const known = new Map(Object.entries(state.cards).map(([key, c]) => [c.id, [key, c]]));
  const listName = {};
  for (const b of Object.values(state.boards)) for (const [n, id] of Object.entries(b.lists)) listName[id] = n;
  const remote = new Map();
  for (const [id, b] of Object.entries(state.boards)) {
    for (const l of await call('GET', `/boards/${b.id}/lists?filter=open&fields=name`)) listName[l.id] = l.name;
    for (const c of await call('GET', `/boards/${b.id}/cards/all?fields=name,desc,idList,closed&checklists=all`)) remote.set(c.id, { ...c, board: id });
  }
  for (const [id, c] of remote) {
    const mine = known.get(id);
    if (!mine) {
      if (!c.closed && !state.skip.includes(id)) {
        strangers.push(c);
        lines.push(`Thẻ mới ở cột "${listName[c.idList]}": ${c.name}${c.desc ? `\n    ${c.desc}` : ''}`);
        for (const l of c.checklists || []) for (const i of l.checkItems) lines.push(`    [${i.state === 'complete' ? 'x' : ' '}] ${i.name}`);
      }
      continue;
    }
    const [key, was] = mine;
    const say = (t) => { held.add(key); lines.push(`"${was.name}": ${t}`); };
    if (c.closed) { say('đã cất thẻ đi'); continue; }
    if (c.name !== was.name) say(`đổi tên thành "${c.name}"`);
    if (c.idList !== was.idList) say(`chuyển sang cột "${listName[c.idList] || '?'}"`);
    if (c.desc !== was.desc) say(`sửa mô tả thành: ${c.desc}`);
    const boxes = Object.values(was.checklists);
    for (const l of c.checklists || []) {
      const box = boxes.find((x) => x.id === l.id);
      const names = new Map(Object.entries(box?.items || {}).map(([n, i]) => [i, n]));
      for (const i of l.checkItems) {
        const old = names.get(i.id);
        names.delete(i.id);
        if (old === undefined) say(`thêm ô${i.state === 'complete' ? ' (đã tick)' : ''}: ${i.name}`);
        else {
          if (i.state === 'complete') say(`đã tick: ${old}`);
          if (i.name !== old && i.name !== box.shown?.[old]) say(`sửa ô "${old}" thành "${i.name}"`);
        }
      }
      for (const n of names.values()) say(`xoá ô: ${n}`);
    }
    for (const [n, x] of Object.entries(was.checklists)) if (!(c.checklists || []).some((l) => l.id === x.id)) say(`xoá danh sách "${n}"`);
  }
  for (const [key, c] of Object.entries(state.cards)) if (!remote.has(c.id)) { held.add(key); lines.push(`"${c.name}": đã xoá hẳn thẻ`); }
  return { lines, held, strangers, remote };
}

function attach(idCard, file, type, cover) {
  const form = new FormData();
  form.set('name', path.basename(file));
  form.set('mimeType', type);
  form.set('setCover', String(cover));
  form.set('file', new Blob([fs.readFileSync(file)], { type }), path.basename(file));
  return call('POST', `/cards/${idCard}/attachments`, form);
}

async function push(card, { again, remote, pos }) {
  const b = state.boards[card.board];
  const idList = b.lists[card.list];
  const idLabels = card.labels.map((n) => b.labels[n]);
  const plain = { name: card.name, desc: card.desc, gifs: Object.values(card.gifs || {}).map((f) => hash(fs.readFileSync(f))), idList, labels: idLabels.join() };
  let s = state.cards[card.key];
  if (s && again && !remote.has(s.id)) s = null; // thẻ đã bị xoá hẳn: tạo lại
  let did = '';
  const fill = () => card.desc.replace(/\{\{gif:(.+?)\}\}/g, (_, id) => (s?.gifs?.[id] ? `![${id}](${s.gifs[id].url})` : ''));
  if (!s) {
    const c = await call('POST', '/cards', { name: card.name, desc: fill(), idList, idLabels, pos });
    s = state.cards[card.key] = { id: c.id, checklists: {} };
    Object.assign(s, { name: c.name, desc: c.desc, idList, sent: card.gifs ? '' : hash(plain) }); // có GIF thì gửi lại mô tả lần nữa khi đã có link
    save();
    did = 'tạo';
  }
  for (const [id, file] of Object.entries(card.gifs || {})) {
    const sum = hash(fs.readFileSync(file));
    const old = s.gifs?.[id];
    if (old?.sum === sum && !(again && did !== 'tạo')) continue;
    const made = await attach(s.id, file, 'image/gif', false);
    (s.gifs ||= {})[id] = { id: made.id, url: made.url, sum };
    save();
    if (old) await call('DELETE', `/cards/${s.id}/attachments/${old.id}`).catch(() => {});
  }
  if (again || s.sent !== hash(plain)) {
    const c = await call('PUT', `/cards/${s.id}`, { name: card.name, desc: fill(), idBoard: b.id, idList, idLabels, closed: false });
    Object.assign(s, { name: c.name, desc: c.desc, idList, sent: hash(plain) });
    save();
    did ||= 'sửa';
  }
  if (again && did === 'sửa') { // bỏ hết danh sách ô tick trên thẻ rồi dựng lại theo file
    for (const l of remote.get(s.id)?.checklists || []) await call('DELETE', `/checklists/${l.id}`);
    s.checklists = {};
    save();
  }

  for (const n of Object.keys(s.checklists)) {
    if (card.checklists.some((c) => c.name === n)) continue;
    await call('DELETE', `/checklists/${s.checklists[n].id}`);
    delete s.checklists[n];
    save();
    did ||= 'sửa';
  }
  for (const { name, items } of card.checklists) {
    const box = (s.checklists[name] ||= { id: (await call('POST', '/checklists', { idCard: s.id, name, pos: 'bottom' })).id, items: {}, shown: {} });
    save();
    for (const n of Object.keys(box.items)) {
      if (items.includes(n)) continue;
      await call('DELETE', `/checklists/${box.id}/checkItems/${box.items[n]}`);
      delete box.items[n];
      delete box.shown[n];
      save();
      did ||= 'sửa';
    }
    for (const n of items) {
      if (box.items[n]) continue;
      const i = await call('POST', `/checklists/${box.id}/checkItems`, { name: n, pos: 'bottom' });
      box.items[n] = i.id;
      if (i.name !== n) box.shown[n] = i.name; // Trello tự sửa chữ (khoảng trắng...): nhớ để không tưởng là người dùng sửa
      save();
      did ||= 'sửa';
    }
  }

  if (card.pic) {
    const data = fs.readFileSync(card.pic);
    const sum = hash(data);
    if (s.pic !== sum || did === 'tạo') {
      const made = await attach(s.id, card.pic, 'image/png', true);
      const old = s.picId;
      Object.assign(s, { pic: sum, picId: made.id });
      save();
      if (old) await call('DELETE', `/cards/${s.id}/attachments/${old}`).catch(() => {}); // người dùng xoá trước rồi thì thôi
      did ||= 'đổi hình';
    }
  }
  return did;
}
const hash = (x) => crypto.createHash('sha1').update(Buffer.isBuffer(x) ? x : JSON.stringify(x)).digest('hex');

// ---------- chạy ----------
async function main() {
  const args = process.argv.slice(2);
  const flag = (n) => args.includes(`--${n}`);
  const done = args.filter((a) => a.startsWith('--cat=')).map((a) => a.slice(6).trim());
  const wrong = args.filter((a) => !a.startsWith('--cat=') && !['--thu', '--xem', '--xong', '--cong-khai'].includes(a));
  if (wrong.length) throw new Error(`Không hiểu ${wrong.join(' ')}`);

  const cards = wanted();
  if (flag('thu')) {
    for (const [id, def] of Object.entries(BOARDS)) {
      console.log(`\n${def.name}`);
      for (const l of def.lists) {
        const mine = cards.filter((c) => c.board === id && c.list === l);
        console.log(`  ${l} (${mine.length})`);
        for (const c of mine) console.log(`    ${c.name}${c.labels.length ? ` [${c.labels.join(', ')}]` : ''}${c.checklists.length ? `, ${c.checklists.reduce((n, x) => n + x.items.length, 0)} ô` : ''}${c.pic ? ', có hình' : ''}`);
      }
    }
    return;
  }

  login();
  let seen = await changes();
  if (done.length) {
    for (const name of done) {
      const mine = seen.strangers.filter((c) => c.name.trim() === name);
      if (mine.length !== 1) throw new Error(`Có ${mine.length} thẻ người dùng tự thêm tên "${name}", chưa cất gì`);
      await call('PUT', `/cards/${mine[0].id}`, { closed: true });
      console.log(`cất đi: ${name}`);
    }
    seen = await changes();
  }
  if (seen.lines.length && !flag('xong')) console.log(`NGƯỜI DÙNG ĐÃ ĐỔI TRÊN TRELLO (chưa ghi vào file, các thẻ này chưa đụng tới):\n- ${seen.lines.join('\n- ')}\n`);
  if (flag('xem')) return seen.lines.length || console.log('Trên Trello không có gì đổi.');

  await makeBoards(cards);
  if (flag('xong')) {
    for (const c of seen.strangers) {
      const same = cards.find((w) => w.name === c.name && !state.cards[w.key]);
      if (same) { // thẻ người dùng tự tạo, giờ đã có trong file: dùng luôn thẻ đó
        state.cards[same.key] = { id: c.id, name: c.name, desc: c.desc, idList: c.idList, checklists: {} };
        seen.held.add(same.key);
      } else state.skip.push(c.id); // người dùng muốn để riêng: lần sau không nhắc nữa
    }
    save();
  }

  const count = {};
  const tell = (did, name) => { if (did) { count[did] = (count[did] || 0) + 1; console.log(`${did}: ${name}`); } };
  const queue = cards.map((card, i) => ({ card, pos: (i + 1) * 1024 })); // thẻ gửi cùng lúc nên phải tự ghi thứ tự
  await Promise.all([1, 2, 3, 4, 5].map(async () => {
    for (let job; (job = queue.shift()); ) {
      const held = seen.held.has(job.card.key);
      if (held && !flag('xong')) continue;
      tell(await push(job.card, { again: held, remote: seen.remote, pos: job.pos }), job.card.name);
    }
  }));
  for (const [key, s] of Object.entries(state.cards)) {
    if (cards.some((c) => c.key === key) || (seen.held.has(key) && !flag('xong'))) continue;
    if (seen.remote.has(s.id)) await call('PUT', `/cards/${s.id}`, { closed: true });
    state.skip.push(s.id);
    delete state.cards[key];
    save();
    tell('cất đi', s.name);
  }
  if (flag('cong-khai')) for (const b of Object.values(state.boards)) await call('PUT', `/boards/${b.id}`, { 'prefs/permissionLevel': 'public' });
  console.log(Object.keys(count).length ? Object.entries(count).map(([k, n]) => `${n} thẻ ${k}`).join(', ') : 'Trello đã khớp với file.');
  for (const [id, b] of Object.entries(state.boards)) console.log(`${BOARDS[id].name}: ${b.url}`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e.message); process.exitCode = 1; });
