import { defineConfig } from 'vite';
import tuneServer from './tools/tune-server.js';
import mp3Server from './tools/mp3-server.js';
import soundList from './tools/sound-list.js';

// GitHub Pages serves the game at https://deppies.github.io/jojo-2p-mobile/,
// so the production build (and `vite preview` of it) needs that base path.
// The dev server keeps "/".
// tuneServer: chỉ có trong `npm run dev`, cho trang design/chinh-so.html ghi số liệu nhân vật vào file.
// soundList: tự viết lại design/tieng-can-them.md khi thêm bớt file tiếng.
// mp3Server: cũng chỉ có trong `npm run dev`, cho trang design/tai-mp3.html tải mp3 từ link YouTube.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/jojo-2p-mobile/' : '/',
  plugins: [tuneServer(), mp3Server(), soundList()],
}));
