// Các nhân vật phong cách mới đã nối vào game. Vẽ xong một nhân vật (stick/<tên>.js) thì thêm vào GAME là trận đấu dùng hình mới.
import sale from './sale.js';
import westwood from './westwood.js';
import ringo from './ringo.js';
import jotaro from './jotaro.js';
import dio from './dio.js';
import josuke from './josuke.js';
import giorno from './giorno.js';
import okuyasu from './okuyasu.js';
import pucci from './pucci.js';
import toyohiro from './toyohiro.js';
import requiem from './requiem.js';
import diavolo from './diavolo.js';
import vangogh from './vangogh.js';
import pinocchio from './pinocchio.js';
import beasts from './beasts.js';
import fablecast from './fablecast.js';

const GAME = { sale, westwood, ringo, jotaro, dio, josuke, giorno, okuyasu, pucci, toyohiro, requiem, diavolo, vangogh, pinocchio, beasts, fablecast };

export const STICK = {}; // tên hình (look.sn, standLook.sn) -> { draw, legs, build, chest... }
export const ITEMS = {}; // tên nhân vật -> { tên đồ vật: hàm vẽ }
for (const [name, { user, stand, items }] of Object.entries(GAME)) {
  for (const { id, draw, legs, rig } of [user, stand].flat().filter(Boolean)) STICK[id] = { headGap: 22, ...rig, draw, legs };
  ITEMS[name] = Object.fromEntries((items || []).map((it) => [it.id, it.draw]));
}
