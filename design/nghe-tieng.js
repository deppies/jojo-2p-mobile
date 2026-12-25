// Trang nghe thử mọi tiếng trong game (npm run dev). Tiếng mới thêm vào src/audio/bank.js thì tự hiện ở đây.
import { BANK, GROUPS } from '../src/audio/bank.js';
import { hold, initAudio, isReal, play } from '../src/audio/engine.js';

initAudio(1);
const LOOP_MS = 2500; // tiếng kéo dài thì phát bấy lâu
let timer = 0;

function listen(name) {
  clearInterval(timer);
  if (!BANK[name].loop) return play(name);
  const end = performance.now() + LOOP_MS;
  timer = setInterval(() => {
    if (performance.now() > end) clearInterval(timer);
    // tiếng nền trong trận rất nhỏ: ở đây phát to lên cho nghe rõ
    else hold('thu', name, { vol: name.startsWith('amb_') ? 5 : 1 });
  }, 40);
}

const all = document.querySelector('#all');
for (const [id, title] of Object.entries(GROUPS)) {
  const h = document.createElement('h2');
  h.textContent = title;
  const list = document.createElement('div');
  list.className = 'list';
  for (const [name, def] of Object.entries(BANK)) {
    if (def.group !== id) continue;
    const b = document.createElement('button');
    const small = document.createElement('small');
    small.textContent = name + (def.loop ? ' · kéo dài' : '') + (!isReal(name) ? ' · chưa có tiếng' : def.use ? ' · dùng lại ' + def.use : '');
    b.append(def.vi, small);
    b.disabled = !isReal(name);
    b.onclick = () => listen(name);
    list.append(b);
  }
  all.append(h, list);
}

// Kho tiếng cắt sẵn (design/kho-tieng/): nghe từng đoạn kèm chú thích, để chọn cho chiêu mới
const notes = import.meta.glob('./kho-tieng/*/chu-thich.json', { eager: true, import: 'default' });
const clips = import.meta.glob('./kho-tieng/*/*.mp3', { eager: true, query: '?url', import: 'default' });
const tape = new Audio();
// Ô lọc: gõ một phần chú thích, ví dụ giọng, va chạm, chưa dùng
const find = document.createElement('input');
find.placeholder = 'Lọc kho tiếng: giọng, va chạm, chưa dùng...';
find.style.cssText = 'display:block;width:100%;max-width:420px;margin:24px 0 8px;padding:8px;font:inherit';
find.oninput = () => {
  const q = find.value.trim().toLowerCase();
  for (const box of all.querySelectorAll('details')) {
    let n = 0;
    for (const b of box.querySelectorAll('button')) if (!(b.hidden = !b.textContent.toLowerCase().includes(q))) n++;
    box.hidden = !n;
    box.open = !!q;
  }
};
all.append(find);
for (const [path, info] of Object.entries(notes)) {
  const dir = path.replace('chu-thich.json', '');
  if (!info.clips.length) continue; // chỉ có mục game (ghep-chung)
  const box = document.createElement('details'); // kho dài: bấm tên mới mở ra
  const h = document.createElement('summary');
  h.textContent = `Kho tiếng: ${dir.split('/').at(-2)} (${info.clips.length} khúc)`;
  const list = document.createElement('div');
  list.className = 'list';
  for (const c of info.clips) {
    const b = document.createElement('button');
    const small = document.createElement('small');
    small.textContent = `${c.file} · ${(c.to - c.from).toFixed(1)} giây · ${c.used ? 'đang dùng: ' + c.used : 'chưa dùng'}`;
    b.append(c.note, small);
    b.onclick = () => {
      tape.src = clips[dir + c.file];
      tape.play();
    };
    list.append(b);
  }
  box.append(h, list);
  all.append(box);
}
