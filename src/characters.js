// Danh sách nhân vật (thứ tự ở màn chọn).
// MỖI NHÂN VẬT MỘT FILE src/moves/<tên>.js: khối TUNE (số liệu cân bằng) ở đầu, mã chiêu ở giữa, khai báo nhân vật ở cuối.
// Thêm nhân vật mới: tạo file theo mẫu moves/ringo.js, rồi thêm một dòng import và tên vào CHARACTERS.

import westwood from './moves/westwood.js';
import sale from './moves/sale.js';
import ringo from './moves/ringo.js';
import jotaro from './moves/jotaro.js';
import dio from './moves/dio.js';
import josuke from './moves/josuke.js';
import giorno from './moves/giorno.js';
import okuyasu from './moves/okuyasu.js';
import pucci from './moves/pucci.js';

export const CHARACTERS = [westwood, sale, ringo, jotaro, dio, josuke, giorno, okuyasu, pucci];
export const getCharacter = (id) => CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
