// Xem dáng của từng người và Stand lúc đứng yên 3 giây (src/idlepose.js). ?who=<id nhân vật>,<id>... chỉ xem vài người, &face=-1 quay trái.
import { CHARACTERS } from '../src/characters.js';
import { begin, rigOf, setSmooth } from '../src/figures/core.js';
import { STICK } from '../src/figures/stick/index.js';
import { POSES, buildPose, idleSpot } from '../src/idlepose.js';
import { Pen } from './nhan-vat.js';

setSmooth(7);
const qs = new URLSearchParams(location.search);
const face = +(qs.get('face') || 1);
const list = CHARACTERS.filter((c) => !qs.get('who') || qs.get('who').split(',').includes(c.id));
const [W, H, K] = [300, 260, 2];
const cols = Math.min(4, list.length);
const cv = document.getElementById('cv');
[cv.width, cv.height] = [W * cols * K, H * Math.ceil(list.length / cols) * K];
const c = cv.getContext('2d');
c.scale(K, K);
const pen = new Pen(c);
const draw = (sn, p) => {
  begin(pen, p.hip.x, face);
  STICK[sn].draw(rigOf(p, STICK[sn]));
};
const BODY = { torso: 60, head: 16, upper: 34, lower: 32, thigh: 38, shin: 36 }; // cỡ thân vật lý trong trận (Fighter.js)
list.forEach((ch, i) => {
  const x = (i % cols) * W + 150 + 30 * face;
  const floor = Math.floor(i / cols) * H + 238;
  c.fillStyle = '#6f6a78';
  c.fillRect((i % cols) * W, floor, W, H - 238);
  const d = POSES[ch.id];
  let p = buildPose(d.user, x, 0, face, BODY);
  const y = floor - Math.max(p.footL.y, p.footR.y) - 8;
  p = buildPose(d.user, x, y, face, BODY);
  p.floorY = floor;
  const stand = () => {
    const at = idleSpot(d.stand);
    draw(ch.standLook.sn, { ...buildPose(d.stand, x + face * at.x, y + at.y, face), floorY: floor });
  };
  if (d.stand && !d.stand.front) stand();
  draw(ch.look.sn, p);
  if (d.stand?.front) stand();
  if (!d.stand) draw(ch.standLook.sn, p);
});
document.title = 'ready';
