import { defineConfig } from 'vite';

// GitHub Pages serves the game at https://deppies.github.io/jojo-2p-mobile/,
// so the production build (and `vite preview` of it) needs that base path.
// The dev server keeps "/".
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/jojo-2p-mobile/' : '/',
}));
