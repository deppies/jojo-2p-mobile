// Viết design/tieng-can-them.md: mọi tiếng trong game, tiếng nào đã có file thật trong src/audio/files/, tiếng nào chưa.
// Chạy tay: `npm run tieng`. Khi `npm run dev` đang chạy thì tự viết lại mỗi lần thêm hay bớt file tiếng (soundList bên dưới).
import fs from 'node:fs';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILES = path.join(ROOT, 'src/audio/files');
const OUT = path.join(ROOT, 'design/tieng-can-them.md');
const IS_SOUND = /\.(mp3|ogg|wav|m4a)$/; // như engine.js

// Tiếng nên có bản gốc trước, kèm điều cần để ý lúc tìm; còn lại lấy thẳng từ bank.js
const FIRST = {
  time_stop: 'tiếng dừng thời gian gốc, dùng cho cả Jotaro và DIO',
  time_resume: 'tiếng thời gian chạy lại',
  stop_tick: 'MỘT tiếng tích của kim đồng hồ',
  time_erase: 'tiếng xoá thời gian của King Crimson',
  rewind: 'tiếng Mandom tua ngược',
  ora: 'MỘT tiếng ORA thật ngắn, mỗi cú đấm phát một lần',
  ora_big: 'một tiếng ORAAA! kéo dài',
  muda: 'MỘT tiếng MUDA thật ngắn, mỗi cú đấm phát một lần',
  muda_big: 'một tiếng MUDAAA! kéo dài',
  dora: 'MỘT tiếng DORA thật ngắn, mỗi cú đấm phát một lần',
  dora_big: 'một tiếng DORAAA! kéo dài',
  stand_out: 'tiếng Stand hiện ra',
  menacing: 'tiếng ゴゴゴ (menacing)',
};

async function write() {
  const { BANK, GROUPS } = await import('../src/audio/bank.js');
  const files = fs.existsSync(FILES) ? fs.readdirSync(FILES).filter((f) => IS_SOUND.test(f)) : [];
  const fileOf = (name) => files.find((f) => f.replace(/\.\w+$/, '') === name);
  const names = Object.keys(BANK);
  const has = (n) => fileOf(n) || fileOf(BANK[n].use); // có file riêng, hay dùng lại file của tiếng khác
  const have = names.filter(has);
  const lost = files.filter((f) => !(f.replace(/\.\w+$/, '') in BANK));
  const gone = Object.keys(FIRST).filter((n) => !(n in BANK));
  if (gone.length) console.warn('FIRST trong tools/sound-list.js có tên không còn trong bank.js:', gone.join(', '));

  const status = (n) => (fileOf(n) ? '✅ Đã có' : has(n) ? '♻️ Dùng lại ' + BANK[n].use : '⬜ Chưa có');
  const long = (n) => String(BANK[n].d).replace('.', ',') + ' giây' + (BANK[n].loop ? ', lặp' : '');
  const table = (list, note) => [
    '| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |' + (note ? ' Cần tìm |' : ''),
    '|---|---|---|---|' + (note ? '---|' : ''),
    ...list.map((n) => `| ${status(n)} | \`${fileOf(n) || n + '.mp3'}\` | ${BANK[n].vi} | ${long(n)} |` + (note ? ` ${FIRST[n]} |` : '')),
  ];
  const first = Object.keys(FIRST).filter((n) => n in BANK);
  const count = (list) => `${list.filter(has).length}/${list.length}`;

  const out = [
    '# Tiếng cần thêm vào game',
    '',
    '<!-- File này do tools/sound-list.js tự viết, đừng sửa tay: chạy lại là mất. -->',
    '',
    `**Đã có tiếng: ${have.length}/${names.length}** (nhóm nên thêm trước: ${count(first)})`,
    '',
    '- ✅ **Đã có**: có file thật trong `src/audio/files/`, game đang dùng file đó.',
    '- ♻️ **Dùng lại**: chưa có file riêng, đang mượn file của tiếng khác; bỏ file riêng vào là tự thay.',
    '- ⬜ **Chưa có**: chỗ đó trong game đang im.',
    '',
    '## Cách thêm một tiếng',
    '',
    '1. Tải mp3 bằng trang tải (README, mục Tải mp3 từ YouTube). Ở ô Tên file gõ đúng tên trong bảng, bỏ đuôi, ví dụ `time_stop`.',
    '2. Cắt cho gần bằng độ dài trong bảng, bỏ khoảng lặng ở đầu để tiếng không bị trễ. Game phát nguyên cả file, không tự cắt.',
    '3. Chép file từ `tai-ve/` vào `src/audio/files/`. Tên phải đúng từng chữ, chữ thường; đuôi mp3, ogg, wav hay m4a đều được.',
    '4. Nghe thử ở http://localhost:5173/design/nghe-tieng.html (ô mờ là chưa có tiếng). To nhỏ thì chỉnh `v` của tiếng đó trong `src/audio/bank.js`.',
    '5. Trạng thái ở đây tự đổi khi `npm run dev` đang chạy, hoặc chạy `npm run tieng`.',
    '',
    'Tiếng ghi "lặp" được phát nối đuôi liên tục, nên chọn đoạn đều, đầu và cuối giống nhau.',
    'File trong `src/audio/files/` sẽ lên web công khai cùng game, nhớ để ý bản quyền.',
    '',
    ...(lost.length ? ['## ⚠️ File sai tên, game không dùng', '', ...lost.map((f) => `- \`${f}\`: không trùng tên tiếng nào, xem lại chính tả.`), ''] : []),
    `## Nên thêm trước (${count(first)})`,
    '',
    'Những tiếng đặc trưng của JoJo, thêm vào sẽ thấy khác nhất.',
    '',
    ...table(first, true),
    '',
  ];
  for (const [id, title] of Object.entries(GROUPS)) {
    const list = names.filter((n) => BANK[n].group === id && !(n in FIRST));
    if (list.length) out.push(`## ${title} (${count(list)})`, '', ...table(list), '');
  }
  const text = out.join('\n');
  const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replaceAll('\r\n', '\n') : '';
  if (text !== old) fs.writeFileSync(OUT, text);
  return `Đã có tiếng: ${have.length}/${names.length}. Xem design/tieng-can-them.md`;
}

// Cho vite.config.js. Chạy ở tiến trình riêng để lần nào cũng đọc bank.js mới nhất
export default function soundList() {
  const run = () => execFile(process.execPath, [fileURLToPath(import.meta.url)], (e) => e && console.warn('Không viết được design/tieng-can-them.md:', e.message));
  return {
    name: 'jojo-sound-list',
    apply: 'serve',
    configureServer(server) {
      run();
      const look = (file) => {
        const f = path.resolve(file);
        if ((path.dirname(f) === FILES && IS_SOUND.test(f)) || f === path.join(ROOT, 'src/audio/bank.js')) run();
      };
      for (const e of ['add', 'unlink', 'change']) server.watcher.on(e, look);
    },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log(await write());
