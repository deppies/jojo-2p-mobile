import { defineConfig } from 'vite';
import tuneServer from './tools/tune-server.js';

// GitHub Pages serves the game at https://deppies.github.io/jojo-2p-mobile/,
// so the production build (and `vite preview` of it) needs that base path.
// The dev server keeps "/".
// tuneServer: chỉ có trong `npm run dev`, cho trang design/chinh-so.html ghi số liệu nhân vật vào file.
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/jojo-2p-mobile/' : '/',
  plugins: [tuneServer()],
}));
