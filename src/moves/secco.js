// Secco (Vento Aureo), Stand Oasis. Mới có hình dạng, CHƯA duyệt chiêu (design/chi-tiet/secco.md).
// Khi làm chiêu: thêm khối TUNE và mã chiêu vào file này như moves/ringo.js.
import { BASIC } from '../specials.js';

// ---------- Secco — Oasis ----------
const secco = {
  id: 'secco',
  name: 'Secco',
  stand: 'Oasis',
  standColor: 0xc9c27e,
  standMelee: false,
  standWorn: true, // Oasis là bộ đồ mặc trên người, vẽ chung với Secco
  lean: 0.2, // dáng khom
  look: { sn: 'secco' }, // hình vẽ trong src/sticknodes.js
  basic: { ...BASIC }, // tạm dùng cú đấm chung, chiêu riêng chưa duyệt
  specials: [],
};

export default secco;
