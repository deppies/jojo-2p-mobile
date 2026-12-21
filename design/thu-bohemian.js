// Xem các nhân vật phụ của map Bohemian Rhapsody: ?row=0 (Van Gogh, Pinocchio), 1 (dê, sói), 2 (đi ở nền), 3 (bay ngang trời)
import { setSmooth, begin } from '../src/figures/core.js';
import { ITEMS } from '../src/figures/stick/index.js';
import { drawGoat, drawWolf } from '../src/figures/stick/beasts.js';
import { px } from '../src/figures/props.js';
import { figure, move, stand, walk } from '../src/stages/towerman.js';
import { drawStickNodes } from '../src/sticknodes.js';
import * as fables from '../src/stages/fabledraw.js';
import { Pen } from './nhan-vat.js';

setSmooth(7);
const row = +(new URLSearchParams(location.search).get('row') || 0);
const [W, H, K] = [1000, 330, 1.7];
const cv = document.getElementById('cv');
[cv.width, cv.height] = [W * K, H * K];
const c = cv.getContext('2d');
c.scale(K, K);
c.fillStyle = row === 3 ? '#1f6fe0' : '#c9b89a';
c.fillRect(0, 0, W, H);
c.fillStyle = '#a9707f';
if (row !== 3) c.fillRect(0, 270, W, 60);
const pen = new Pen(c);
const Y = 270;
if (row === 0) {
  fables.drawSwirls(pen, 90, Y - 142, 700);
  drawStickNodes(pen, move(stand(1, 0), 90, Y), 'vangogh');
  drawStickNodes(pen, move(walk(1, 0.9), 230, Y), 'vangogh');
  drawStickNodes(pen, move(stand(-1, 0), 360, Y), 'vangogh');
  drawStickNodes(pen, move(fables.cower(1, 0), 480, Y), 'vangogh');
  const s = 0.66;
  drawStickNodes(pen, fables.puppet(stand(1, 0), 600, Y, s), 'pinocchio');
  drawStickNodes(pen, fables.puppet(walk(1, 0.9), 690, Y, s), 'pinocchio');
  drawStickNodes(pen, { ...fables.puppet(fables.stab(1, 1), 790, Y, s), nose: 150 }, 'pinocchio');
  begin(pen, 90, 1);
  ITEMS.vangogh.revolver(px({ x: 60, y: 310 }, 0, 1.4));
  ITEMS.vangogh.razor(px({ x: 180, y: 306 }, 0, 1.4));
} else if (row === 1) {
  drawGoat(pen, 90, Y, { dir: 1 });
  drawGoat(pen, 250, Y, { dir: 1, run: 1, gait: 1 });
  drawGoat(pen, 390, Y, { dir: 1, rear: 1, open: 0.5, jaw: 0.4 });
  drawGoat(pen, 540, Y, { dir: 1, kid: true, scale: 0.5 });
  drawGoat(pen, 600, Y, { dir: 1, kid: true, scale: 0.5, run: 2, gait: 1 });
  drawWolf(pen, 720, Y, { dir: 1, now: 0 });
  drawWolf(pen, 900, Y, { dir: 1, now: 0, run: 1, gait: 1, jaw: 1, lunge: 14 });
} else if (row === 2) {
  [['redhood', 0.62], ['snowwhite', 0.72], ['prince', 0.76], ['signman', 0.68], ['dwarf', 0.4], ['dwarf', 0.4], ['dwarf', 0.4], ['dwarf', 0.4]].forEach(([id, s], i) => {
    drawStickNodes(pen, { ...fables.puppet(i % 2 ? stand(1, 0) : walk(1, 0.9), 80 + (i < 4 ? i * 150 : 440 + (i - 4) * 80 + 100), Y, s), no: i }, id);
  });
} else {
  fables.drawFlight(pen, 'robots', 520, 90, 1, 300);
  fables.drawFlight(pen, 'peter', 250, 230, 1, 300);
  fables.drawFlight(pen, 'carpet', 700, 240, 1, 300);
}
document.title = 'ready';
