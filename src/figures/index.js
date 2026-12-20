// Danh sách hình vẽ: tên dùng trong characters.js (look.sn, standLook.sn)
import * as part1 from './part1.js';
import * as part3 from './part3.js';
import * as part5 from './part5.js';
import * as part6 from './part6.js';
import * as veterans from './veterans.js';
import { STICK } from './stick/index.js';

const { cloud, ...p6 } = part6;
export const LOOKS = { ...part1, ...part3, ...part5, ...p6, ...veterans, ...STICK };
