// Danh sách mọi tiếng trong game. Tiếng thật là file src/audio/files/<tên>.mp3 (hoặc ogg, wav, m4a), cắt từ mp3 người dùng đưa; chưa có file thì im.
// KHÔNG ghép tiếng bằng mã hay mẫu CC0 nữa: người dùng bảo bỏ hết 2026-12-25.
// Nghe thử: design/nghe-tieng.html (npm run dev). Tiếng nào còn thiếu: design/tieng-can-them.md.
// Mỗi tiếng: vi (tả tiếng, chỉ để xem), d: nên dài khoảng bao nhiêu giây, v: độ to 0..1, loop: tiếng kéo dài, duck: lúc kêu thì đè tiếng khác nhỏ đi bao nhiêu phần,
//   gap: cùng tiếng này cách nhau ít nhất bấy nhiêu giây, lead: giọng hô vào trước cú đấm bao nhiêu giây.
export const GROUPS = { ui: 'Menu', move: 'Di chuyển', hit: 'Trúng đòn', blow: 'Ra đòn, Stand', voice: 'Tiếng hô', sale: 'Sale', ringo: 'Ringo', westwood: 'Westwood', jotaro: 'Jotaro', dio: 'DIO', josuke: 'Josuke', giorno: 'Giorno', okuyasu: 'Okuyasu', time: 'Thời gian', match: 'Trận', map: 'Map' };

const ui = {
  ui_move: { vi: 'chuyển ô chọn', d: 0.16, v: 0.16 },
  ui_ok: { vi: 'bấm nút', d: 0.5, v: 0.34 },
  ui_back: { vi: 'quay lại', d: 0.4, v: 0.26 },
  ui_lock: { vi: 'chốt nhân vật (READY!)', d: 1.8, v: 0.66, duck: 0.4 },
  ui_pause: { vi: 'tạm dừng', d: 0.8, v: 0.36 },
  ui_resume: { vi: 'chơi tiếp', d: 0.7, v: 0.36 },
};

const move = {
  step: { vi: 'bước chân', d: 0.2, v: 0.12 },
  jump: { vi: 'nhảy', d: 0.35, v: 0.24 },
  land: { vi: 'đáp đất', d: 0.45, v: 0.36 },
  climb: { vi: 'bám mép trèo lên', d: 0.45, v: 0.28 },
  drop: { vi: 'tụt khỏi bục', d: 0.35, v: 0.2 },
  duck: { vi: 'cúi xuống', d: 0.3, v: 0.1 },
  falling: { vi: 'rơi xuống vực', d: 1.3, v: 0.45 },
  fall_out: { vi: 'rớt khỏi map (OUT!)', d: 3, v: 0.85, duck: 0.6 },
};

const hit = {
  hit_light: { vi: 'trúng đòn nhẹ', d: 0.3, v: 0.5, use: 'hit_mid', rate: 1.25 },
  hit_mid: { vi: 'trúng đòn vừa', d: 0.55, v: 0.72 },
  hit_heavy: { vi: 'trúng đòn mạnh', d: 1.5, v: 1, duck: 0.6 },
  flurry_hit: { vi: 'mỗi cú đấm liên hoàn trúng', d: 0.2, v: 0.58, gap: 0.03 },
  stand_hit: { vi: 'đòn trúng Stand', d: 1, v: 0.5 },
  bullet_hit: { vi: 'đạn, dao găm vào người', d: 0.4, v: 0.62, use: 'hit_mid', rate: 1.4 },
  hit_stash: { vi: 'đòn dồn vào người đang bị dừng thời gian', d: 0.8, v: 0.55 },
  stash_burst: { vi: 'mọi đòn dồn nổ cùng lúc', d: 3.2, v: 1, duck: 0.85 },
  clash: { vi: 'hai cú đấm chạm nhau (CLASH!)', d: 2.4, v: 1, duck: 0.8 },
  deflect: { vi: 'cú đấm đánh bật một vật bay', d: 0.3, v: 0.6, gap: 0.05, use: 'clash_rush', rate: 1.25 },
  clash_rush: { vi: 'hai loạt đấm liên hoàn chạm nhau, mỗi cú một tiếng', d: 0.3, v: 0.7, gap: 0.05 },
  fly: { vi: 'bị đánh bay, xé gió', d: 0.9, v: 0.42 },
  thud: { vi: 'rơi xuống đất sau khi bị đánh bay', d: 0.8, v: 0.6 },
  slam: { vi: 'đập vào tường, mặt đất, nứt (SLAM!)', d: 2.4, v: 1, duck: 0.7 },
  ko: { vi: 'cú hạ gục', d: 4.6, v: 1, duck: 0.95 },
};

const blow = {
  stand_out: { vi: 'Stand hiện ra', d: 0.9, v: 0.36, gap: 0.25 },
  punch_swing: { vi: 'Stand vung nắm đấm', d: 0.45, v: 0.5 },
  flurry_swing: { vi: 'mỗi cú đấm liên hoàn đấm gió', d: 0.2, v: 0.24, gap: 0.03, use: 'punch_swing', rate: 1.4 },
  punch_ground: { vi: 'nắm đấm Stand chạm đất, tường', d: 1.4, v: 0.85, duck: 0.4, use: 'hit_heavy', rate: 0.8 },
};

const sale = {
  pose_sale: { vi: 'Sale nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo', d: 5.5, v: 0.9 },
  kraft_call: { vi: 'Sale gọi "Kraft Work!": Kinetic Barrage, Release', d: 1.18, v: 0.9, duck: 0.2, gap: 1.2 },
  stand_out_sale: { vi: 'Kraft Work hiện ra', d: 1.2, v: 0.5, gap: 0.25 },
  pin: { vi: 'Kraft Work ghim vật bay (LOCK!)', d: 1, v: 0.62 },
  tap: { vi: 'Kraft Work gõ nạp lực (tiếng gốc)', d: 0.21, v: 0.7 },
  tap_full: { vi: 'vật đã nạp đầy lực', d: 0.98, v: 0.5 },
  item_drop: { vi: 'vật hết ghim, rơi xuống', d: 0.4, v: 0.24, use: 'casing', rate: 0.8 },
  snap: { vi: 'búng tay (Release)', d: 0.11, v: 0.85, duck: 0.6 },
  launch: { vi: 'vật bung ra với toàn bộ lực', d: 1.08, v: 0.95, duck: 0.6 },
  trap_catch: { vi: 'dính bẫy, bị ghim tay chân (LOCKED!)', d: 1.6, v: 0.8, duck: 0.4 },
  unpin: { vi: 'thoát khỏi chỗ bị ghim', d: 0.8, v: 0.45, use: 'trap_catch', rate: 1.3 },
  bullet_up: { vi: 'Tap Shot: đưa viên đạn lên', d: 0.5, v: 0.3, use: 'bullet_in' },
  slam_up: { vi: 'Rubble Lock: đấm bật đá khỏi mặt đất', d: 2.1, v: 1, duck: 0.75 },
  rubble_break: { vi: 'đá vỡ', d: 0.75, v: 0.68 },
  denied: { vi: 'không dùng được (NOTHING LOCKED)', d: 0.45, v: 0.32, use: 'dry', rate: 0.7 },
};

const ringo = {
  pose_ringo: { vi: 'Ringo nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo', d: 5, v: 0.9 },
  gun: { vi: 'súng Colt: Quick Draw', d: 1.2, v: 0.95, duck: 0.5 },
  gun_fan: { vi: 'súng Colt: Fan the Hammer', d: 0.8, v: 0.85, duck: 0.35 },
  gun_heavy: { vi: 'súng Colt: Deadeye, bắn trả', d: 3.2, v: 1, duck: 0.85 },
  gun_out: { vi: 'rút súng khỏi bao', d: 0.5, v: 0.34 },
  gun_in: { vi: 'tra súng vào bao', d: 0.5, v: 0.26 },
  cock: { vi: 'kéo búa', d: 0.45, v: 0.4 },
  dry: { vi: 'bóp cò lúc hết đạn (CLICK!)', d: 0.3, v: 0.5 },
  reload_open: { vi: 'mở ổ đạn', d: 0.45, v: 0.36 },
  casing: { vi: 'vỏ đạn rơi leng keng', d: 0.7, v: 0.2 },
  bullet_in: { vi: 'nhét đạn vào ổ', d: 0.25, v: 0.32 },
  reload_close: { vi: 'đóng ổ, nạp xong', d: 0.6, v: 0.5 },
  heartbeat: { vi: 'tim đập lúc ngắm Deadeye, chờ True Man\'s World', d: 0.7, v: 0.72 },
  duel: { vi: 'vào thế True Man\'s World', d: 3, v: 0.72, duck: 0.6 },
  rewind_call: { vi: 'Ringo gọi "Mandom" lúc vặn đồng hồ, bắt đầu tua', d: 0.41, v: 0.95, duck: 0.3 },
  watch: { vi: 'vặn đồng hồ', d: 0.7, v: 0.5 },
};

const westwood = {
  pose_westwood: { vi: 'Westwood nói rồi hét lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo', d: 4.7, v: 0.9 },
  stand_out_westwood: { vi: 'Planet Waves hiện ra', d: 0.78, v: 0.5, gap: 0.25 },
  grab_swing: { vi: 'lao tới chộp', d: 0.5, v: 0.45, use: 'punch_swing', rate: 0.85 },
  grab: { vi: 'túm được', d: 0.4, v: 0.62, use: 'hit_mid', rate: 1.1 },
  deadlock: { vi: 'khoá cổ (DEADLOCK!)', d: 0.47, v: 0.9, duck: 0.3 },
  westwood_shout: { vi: 'Guard Toss: Westwood hét', d: 1.32, v: 0.85 },
  westwood_kick: { vi: 'Boot Kick: Westwood hét', d: 0.71, v: 0.9 },
  lock_line: { vi: 'Westwood nói lúc khoá trúng, bị thoát thì tắt theo', d: 5.57, v: 0.95, duck: 0.2 },
  lock_out: { vi: 'Deadlock: Westwood hét, quật ra', d: 1.13, v: 0.95, duck: 0.2 },
  struggle: { vi: 'giãy giụa thoát khoá', d: 0.32, v: 0.3, gap: 0.15, use: 'gun_in', rate: 1.2 },
  throw: { vi: 'quăng đối thủ đi', d: 0.9, v: 0.75, use: 'punch_swing', rate: 0.7 },
  kick: { vi: 'Boot Kick quét chân', d: 0.55, v: 0.62, use: 'punch_swing', rate: 1.15 },
  call: { vi: 'Planet Waves chỉ tay lên trời', d: 0.67, v: 0.75, duck: 0.4 },
  star: { vi: 'đốm sáng thiên thạch hiện trên trời', d: 1.25, v: 0.4 },
  meteor_fall: { vi: 'thiên thạch xé gió lao xuống', d: 0.62, v: 0.9 },
  meteor_hit: { vi: 'thiên thạch nổ trúng người', d: 1.4, v: 1, duck: 0.95 },
  meteor_boom: { vi: 'thiên thạch đâm xuống đất', d: 1.29, v: 0.95, duck: 0.8 },
  meteor_melt: { vi: 'thiên thạch tan sát người gọi', d: 0.97, v: 0.6 },
};

const jotaro = {
  pose_jotaro: { vi: 'Jotaro nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo', d: 1.13, v: 0.9 },
  // <tên tiếng>_<id nhân vật>: thay tiếng chung cho riêng người đó, chỉ chạy khi có file (watch.js)
  stand_out_jotaro: { vi: 'Star Platinum hiện ra', d: 1.4, v: 0.8, gap: 0.25 },
  stop_cast_jotaro: { vi: 'hô Star Platinum! lúc lấy đà dừng thời gian', d: 1.2, v: 0.9, duck: 0.3 },
  judge_call: { vi: 'Judge: hô Star Platinum! lúc lấy đà', d: 1.2, v: 0.9, duck: 0.3, use: 'stop_cast_jotaro' },
  finger: { vi: 'Star Finger vươn ra', d: 0.98, v: 0.6 },
  finger_wind: { vi: 'Jotaro hô Star Finger!', d: 1.93, v: 1, duck: 0.3 },
  inhale: { vi: 'Inhale: tiếng hút gió, từ lúc lấy hơi', d: 2.38, v: 0.85 },
  judge_rush: { vi: 'Judge: một tay giữ cổ, một tay đấm liên hoàn', d: 2.39, v: 0.95 },
  judge_line: { vi: 'Judge: Jotaro nói "sabaku no wa... ore no Stand da"', d: 3.5, v: 1, duck: 0.4 },
  judge_punch: { vi: 'Judge: cú đấm mạnh cuối', d: 1.36, v: 1, duck: 0.6 },
};

const dio = {
  pose_dio: { vi: 'DIO nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo', d: 3.81, v: 0.9 },
  stand_out_dio: { vi: 'The World hiện ra', d: 1.07, v: 0.5, gap: 0.25 },
  stop_call_dio: { vi: 'DIO hô câu thứ hai, lúc thời gian vừa dừng', d: 1.67, v: 0.9, duck: 0.3 },
  stop_cast_dio: { vi: 'DIO hô The World lúc lấy đà dừng thời gian', d: 1.5, v: 0.9, duck: 0.3 },
  donut_fly: { vi: 'Donut: The World bay ra sau lưng', d: 0.5, v: 0.7 },
  donut_call: { vi: 'Donut: DIO nói "kore ga The World da"', d: 2.18, v: 1, duck: 0.3 },
  donut_hit: { vi: 'Donut: đấm thủng bụng rồi rụt tay ra', d: 1.31, v: 1, duck: 0.5 },
  donut_burst: { vi: 'Donut: hết dừng thời gian, đòn phát huy tác dụng', d: 1.03, v: 1, duck: 0.6 },
  donut_break: { vi: 'Donut bị phá, The World tan biến', d: 0.8, v: 0.7, use: 'stand_hit', rate: 0.75 },
  knife_ready: { vi: 'rút dao', d: 0.8, v: 0.6 },
  knife_throw: { vi: 'ném một lượt dao', d: 0.7, v: 0.6 },
  muda_knife: { vi: 'Muda Knife: DIO hô MUDA liền một mạch tới lúc ném', d: 3.72, v: 1, lead: 2.55, duck: 0.3 }, // lead: từ đầu file tới lúc dao rời tay (giây)
  muda_knife_hit: { vi: 'Muda Knife trúng', d: 1.28, v: 1, duck: 0.5 },
  knife_stick: { vi: 'dao cắm vào đất, tường', d: 0.6, v: 0.45 },
  blink: { vi: 'Blink: thoắt biến mất', d: 1.2, v: 0.75, duck: 0.4 },
};

const josuke = {
  pose_josuke: { vi: 'Josuke nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo', d: 1.8, v: 0.9 },
  stand_out_josuke: { vi: 'Crazy Diamond hiện ra', d: 0.62, v: 0.5, gap: 0.25 },
  restore: { vi: 'Crazy Diamond chữa lành: mảnh tường, mảnh xe bay về ghép lại', d: 1.75, v: 0.85 },
  restore_quick: { vi: 'Crazy Diamond chữa lành, bản ngắn: ghép xe lúc chạm đất, tim kính bị kéo về vết máu', d: 0.92, v: 0.75 },
  crazy_call: { vi: 'Josuke gọi "Crazy Diamond!": Concrete Wall', d: 1.18, v: 0.9, duck: 0.2 },
  wall_wind: { vi: 'Crazy Diamond co tay lấy đà đấm xuống đất', d: 0.4, v: 0.5, use: 'punch_swing', rate: 0.75 },
  wall_up: { vi: 'cú đấm cuối xuống đất, các mảnh bê tông bắn lên', d: 2.2, v: 0.95, duck: 0.6 },
  wall_join: { vi: 'các mảnh bê tông ghép lại thành tường', d: 1.4, v: 0.85, duck: 0.4, use: 'rubble_break', rate: 0.8 },
  wall_break: { vi: 'tường bê tông vỡ tung thành các mảnh lớn', d: 2, v: 1, duck: 0.6 },
  jail: { vi: 'đối thủ bị nhốt vào tường (SEALED!)', d: 1.9, v: 0.9, duck: 0.5, use: 'trap_catch', rate: 0.65 },
  wall_hit: { vi: 'đòn đập vào tường bê tông', d: 0.55, v: 0.55, gap: 0.05, use: 'rubble_break', rate: 1.2 },
  blood_cut: { vi: 'Blood Cutter: vẩy máu thành lưỡi liềm', d: 0.8, v: 0.75, use: 'knife_throw', rate: 0.85 },
  glass_shot: { vi: 'Glass Heart: bắn mảnh kính hình trái tim', d: 1.1, v: 0.8, duck: 0.3, use: 'knife_throw', rate: 1.2 },
  flick: { vi: 'Pebble Shot: búng viên sỏi', d: 0.5, v: 0.6, use: 'snap', rate: 1.2 },
  bike_build: { vi: 'ghép xe máy, đề máy', d: 1, v: 0.55 },
  bike_start: { vi: 'xe máy nổ máy rồ ga', d: 1.63, v: 0.8, duck: 0.3 },
  bike_engine: { vi: 'tiếng máy xe ga nhỏ, chạy chậm', d: 2.1, v: 0.5, loop: true },
  bike_fast: { vi: 'tiếng máy xe ga lớn, chạy nhanh', d: 2, v: 0.5, loop: true },
  bike_brake: { vi: 'phanh gấp, lốp rít', d: 1.3, v: 0.6 },
  bike_ram: { vi: 'xe máy đâm trúng người', d: 0.47, v: 1, duck: 0.6 },
  bike_boom: { vi: 'xe máy nổ', d: 3.27, v: 1, duck: 0.8 },
  bike_smash: { vi: 'Crazy Diamond đập vỡ xe để nhảy lên', d: 0.72, v: 0.85, duck: 0.4 },
  bike_join: { vi: 'ghép xe lại lúc chạm đất, rồ ga', d: 0.69, v: 0.7 },
  bike_bail: { vi: 'Josuke bỏ xe cho nó tự lao đi', d: 2, v: 0.75 },
};

const giorno = {
  pose_giorno: { vi: 'Giorno nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo', d: 2.48, v: 0.9 },
  stand_out_giorno: { vi: 'Gold Experience hiện ra', d: 0.8, v: 0.5, gap: 0.25 },
  gold_call: { vi: 'Giorno gọi "Gold Experience!": Root Surge, Life Giver, Self Heal', d: 1.77, v: 0.9, duck: 0.2 },
  root_wind: { vi: 'Root Surge: Gold Experience cúi xuống chạm đất', d: 0.4, v: 0.5, use: 'punch_swing', rate: 0.75 },
  root_grow: { vi: 'Root Surge: rễ cây trồi lên, lao trên mặt đất', d: 1.72, v: 0.9, duck: 0.3 },
  root_hit: { vi: 'Root Surge: rễ quật trúng người', d: 0.8, v: 0.9, duck: 0.3 },
  frog_born: { vi: 'Life Giver: chạm vào áo, ếch sinh ra', d: 1.15, v: 0.8 },
  frog_hop: { vi: 'ếch nhảy', d: 0.3, v: 0.25, gap: 0.1 },
  frog_land: { vi: 'ếch đáp đất', d: 0.2, v: 0.15 },
  frog_squash: { vi: 'Giorno đấm nát ếch của mình', d: 0.9, v: 0.75, use: 'donut_hit', rate: 1.25 },
  frog_die: { vi: 'ếch chết, trở lại thành vật', d: 0.6, v: 0.45 },
  reflect: { vi: 'đánh trúng sinh vật, đòn dội lại người đánh', d: 0.9, v: 0.8, gap: 0.12, use: 'launch', rate: 1.25 },
  soul_out: { vi: 'Sensory Overload: hồn bị đấm bật khỏi xác', d: 1.44, v: 0.95, duck: 0.5 },
  soul_back: { vi: 'hồn nhập lại vào xác', d: 0.6, v: 0.6 },
  self_heal: { vi: 'Self Heal: đứng yên chữa lành', d: 2.1, v: 0.8 },
};

// Tên phải là <strike.voice của nhân vật> và <strike.voice>_big (watch.js gọi)
const voice = {
  ora: { vi: 'ORA: mỗi cú trong Ora Ora Rush', d: 0.19, v: 0.42 },
  ora_big: { vi: 'ORAAA!: cú đấm nặng, cú cuối của Ora Ora Rush', d: 0.9, v: 0.62 },
  // Tiếng thật theo đòn, chỉ chạy khi có file; có một trong hai thì thôi hô ora, ora_big. Nhân vật khác muốn có thì thêm <voice>_punch, <voice>_rush như vầy
  //   không đuôi: giọng hô cả câu, lead là từ đầu file tới lúc nắm đấm ra (giây). _hit: tiếng va chạm không giọng, chỉ nghe khi trúng
  ora_punch: { vi: 'ORA!: giọng hô cả câu', d: 0.9, v: 0.9, lead: 0.2 },
  ora_punch_hit: { vi: 'ORA! trúng, cú cuối của Ora Ora Rush trúng', d: 1.62, v: 0.85, duck: 0.3 },
  ora_rush: { vi: 'Ora Ora Rush: giọng hô cả tràng', d: 2.55, v: 0.85, lead: 0.2 },
  ora_rush_hit: { vi: 'Ora Ora Rush: loạt đấm trúng', d: 2.25, v: 0.95 },
  muda_punch: { vi: 'MUDA!: giọng hô cả câu', d: 1.09, v: 0.9, lead: 0.2 },
  muda_punch_hit: { vi: 'MUDA! trúng, cú cuối của Muda Muda Rush trúng', d: 0.88, v: 0.85, duck: 0.3 },
  muda_rush: { vi: 'Muda Muda Rush: giọng hô cả tràng', d: 2.93, v: 0.85, lead: 0.2 },
  muda_rush_hit: { vi: 'Muda Muda Rush: loạt đấm trúng', d: 2.23, v: 0.95 },
  useless_punch: { vi: 'USELESS!: giọng hô cả câu', d: 0.72, v: 0.9, lead: 0.2 },
  useless_punch_hit: { vi: 'USELESS! trúng, cú cuối của Useless Rush trúng', d: 1.15, v: 0.85, duck: 0.3 },
  useless_sense: { vi: 'Sensory Overload: giọng hô cả câu', d: 1.1, v: 0.9, lead: 0.2 },
  useless_rush: { vi: 'Useless Rush: giọng hô cả tràng', d: 2.57, v: 0.85, lead: 0.2 },
  useless_rush_hit: { vi: 'Useless Rush: loạt đấm trúng', d: 2.3, v: 0.95 },
  useless: { vi: 'MUDA của Giorno: mỗi cú trong Useless Rush', d: 0.19, v: 0.42 },
  useless_big: { vi: 'MUDAAA! của Giorno: cú đấm nặng, cú cuối của Useless Rush', d: 0.95, v: 0.62 },
  oku_punch: { vi: 'Heavy Knuckle: Okuyasu hét cả câu', d: 0.9, v: 0.9, lead: 0.2 },
  oku_punch_hit: { vi: 'Heavy Knuckle trúng, cú cuối của Hand Rush trúng', d: 1.2, v: 0.85, duck: 0.3 },
  oku_rush: { vi: 'Hand Rush: Okuyasu hét cả tràng', d: 2.5, v: 0.85, lead: 0.2 },
  oku_rush_hit: { vi: 'Hand Rush: loạt đấm trúng', d: 2.2, v: 0.95 },
  oku: { vi: 'Okuyasu hét: mỗi cú trong Hand Rush', d: 0.19, v: 0.42 },
  oku_big: { vi: 'Okuyasu hét to: cú đấm nặng, cú cuối của Hand Rush', d: 0.9, v: 0.62 },
  muda: { vi: 'MUDA: mỗi cú trong Muda Muda Rush', d: 0.19, v: 0.42 },
  muda_big: { vi: 'MUDAAA!: cú đấm nặng, cú cuối của Muda Muda Rush', d: 0.95, v: 0.62 },
};

const time = {
  stop_cast: { vi: 'lấy đà dừng thời gian', d: 0.52, v: 0.8, duck: 0.4 }, // khớp windup 500 ms
  time_stop: { vi: 'thời gian dừng', d: 5.5, v: 1, duck: 0.95 },
  stop_tick: { vi: 'kim đồng hồ lúc thời gian đang dừng', d: 0.7, v: 0.42 },
  time_resume: { vi: 'thời gian chạy lại', d: 2.6, v: 0.95, duck: 0.6 },
  rewind: { vi: 'Mandom tua ngược', d: 1.02, v: 0.8, duck: 0.6 }, // khớp REWIND_PLAY_MS
  rewind_tick: { vi: 'kim giật lùi một giây', d: 0.6, v: 0.8 },
  rewind_end: { vi: 'tua xong, kim khựng lại', d: 0.52, v: 1, duck: 0.8 },
};

const match = {
  match_start: { vi: 'vào trận', d: 4, v: 0.95, duck: 0.6 },
  swap: { vi: 'đổi chiêu', d: 0.3, v: 0.3 },
  ready: { vi: 'chiêu đã hồi', d: 0.7, v: 0.2 },
  pose: { vi: 'tạo dáng, cho nhân vật chưa có câu nói riêng pose_<id>', d: 1.5, v: 0.5, gap: 1 },
  menacing: { vi: 'sắp hết máu (MENACING!)', d: 3.4, v: 0.9, duck: 0.4 },
  heal: { vi: 'hồi máu', d: 1.3, v: 0.42 },
  win: { vi: 'chữ WINS! hiện ra', d: 5, v: 0.95, duck: 0.6 },
  banner: { vi: 'chữ báo cơ chế của map', d: 2.6, v: 0.72, duck: 0.4 },
};

const map = {
  amb_canaveral: { vi: 'nền Cape Canaveral: gió, sóng biển xa', d: 7, v: 0.13, loop: true },
  amb_superfly: { vi: 'nền Super Fly: gió rít qua khung thép', d: 6, v: 0.13, loop: true },
  amb_colosseum: { vi: 'nền Colosseum: gió trầm trong hầm đá', d: 6, v: 0.14, loop: true },
  amb_cairo: { vi: 'nền CAIRO BRIDGE: gió đêm, nước sông, thành phố xa', d: 6, v: 0.1, loop: true },
  amb_philadelphia: { vi: 'nền PHILADELPHIA SEASIDE: gió biển, sóng xa', d: 6, v: 0.1, loop: true },
  amb_supplena: { vi: 'nền AIR SUPPLENA ISLAND: gió đêm, sóng vỗ chân đảo', d: 6, v: 0.1, loop: true },
  spike_stab: { vi: 'giẫm lên chông, chông đâm xuyên chân (bước chẵn, lúc rơi xuống)', d: 0.22, v: 0.5, gap: 0.12 },
  spike_stab2: { vi: 'giẫm lên chông, bước lẻ', d: 0.3, v: 0.5, gap: 0.12 },
  spike_bleed: { vi: 'đang đứng trên chông: máu phun liên tục', d: 1.5, v: 0.4, loop: true },
  love_rise: { vi: 'vách sáng to Love Train hiện ra: tiếng rền kéo tới khi vách tắt', d: 9.6, v: 0.8 },
  love_wall: { vi: 'khoang sáng đóng kín', d: 0.8, v: 0.7 },
  love_shift: { vi: 'đòn chạm vách sáng, chuyển sang người khác', d: 0.9, v: 0.8, gap: 0.08 },
  love_fade: { vi: 'vách sáng tắt', d: 0.8, v: 0.6 },
  amb_bohemian: { vi: 'nền Bohemian Rhapsody: phố xá xa xa', d: 6, v: 0.1, loop: true },
  gravity_warn: { vi: 'C-MOON giơ tay, sắp đổi trọng lực', d: 2, v: 0.8 },
  gravity_turn: { vi: 'Pucci gọi C-MOON!, rồi tiếng nổ rền đúng lúc trọng lực đổi chiều, cả map xoay', d: 3.1, v: 1, lead: 1.32 },
  steel_hit: { vi: 'đòn, đạn đập vào cột thép', d: 2, v: 0.78, duck: 0.3 },
  steel_echo: { vi: 'cột phóng đòn trả lại', d: 1.8, v: 0.9, duck: 0.4 },
  steel_warn: { vi: 'bắt đầu hoá thép', d: 2.4, v: 0.75 },
  steel_grow: { vi: 'thép lan dần trên người', d: 1.8, v: 0.6, loop: true },
  steel_turn: { vi: 'thành tượng thép', d: 4.4, v: 1, duck: 0.8 },
  cable_shoot: { vi: 'Toyohiro bắn dây', d: 1, v: 0.62 },
  cable_slide: { vi: 'Toyohiro đu dây ra ngoài', d: 1.4, v: 0.5 },
  requiem_rise: { vi: 'Chariot Requiem trồi lên', d: 6, v: 1, duck: 0.7 },
  sleep: { vi: 'cả hai ngủ gục', d: 3.4, v: 0.65 },
  soul_swap: { vi: 'hai linh hồn đổi xác', d: 3, v: 0.95, duck: 0.6 },
  time_erase: { vi: 'xoá thời gian, màn hình xoẹt', d: 2.6, v: 1, duck: 0.8 },
  glass: { vi: 'quả cầu ánh sáng vỡ', d: 4, v: 1, duck: 0.8 },
  soul_fade: { vi: 'Requiem tan dần', d: 3, v: 0.6 },
  book_open: { vi: 'sách mở, nhân vật truyện chui ra', d: 1.8, v: 0.68 },
  book_close: { vi: 'sách đóng lại', d: 0.9, v: 0.65 },
  fable_die: { vi: 'nhân vật truyện tan thành giấy vụn', d: 1.5, v: 0.72 },
  gun_curse: { vi: 'khẩu súng của Van Gogh bay vào tay', d: 1.8, v: 0.7 },
  freed: { vi: 'thoát bùa', d: 1.4, v: 0.6 },
  nose: { vi: 'mũi Pinocchio đâm ra', d: 0.8, v: 0.82 },
  nose_wind: { vi: 'Pinocchio lấy đà', d: 0.6, v: 0.4 },
  snip: { vi: 'kéo của dê mẹ cắt', d: 0.9, v: 0.75 },
  dora: { vi: 'DORA: mỗi cú trong Dorarara Rush', d: 0.19, v: 0.42 },
  dora_big: { vi: 'DORAAA!: cú đấm nặng, cú cuối của Dorarara Rush', d: 0.43, v: 0.62 },
  dora_punch: { vi: 'DORA!: giọng hô cả câu', d: 0.57, v: 0.9, lead: 0.2 },
  dora_punch_hit: { vi: 'DORA! trúng, cú cuối của Dorarara Rush trúng', d: 1.6, v: 0.85, duck: 0.3 },
  dora_rush: { vi: 'Dorarara Rush: giọng hô cả tràng', d: 2.55, v: 0.85, lead: 0.2 },
  dora_rush_hit: { vi: 'Dorarara Rush: loạt đấm trúng', d: 2.25, v: 0.95 },

  bleat: { vi: 'dê con kêu, nhảy húc', d: 0.5, v: 0.26 },
  wolf_turn: { vi: 'hoá sói', d: 2.6, v: 0.92, duck: 0.5 },
  howl: { vi: 'sói tru', d: 2.8, v: 0.5 },
  bite: { vi: 'sói đớp', d: 0.6, v: 0.78 },
};

const okuyasu = {
  pose_okuyasu: { vi: 'Okuyasu nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo', d: 4.57, v: 0.9 },
  stand_out_okuyasu: { vi: 'The Hand hiện ra', d: 0.8, v: 0.5, gap: 0.25 },
  hand_call: { vi: 'Okuyasu gọi "The Hand!": Erase, Space Pull, Teleport', d: 1, v: 0.9, duck: 0.2, gap: 1.2 },
  erase_wind: { vi: 'Erase: The Hand giơ tay phải lên lấy đà', d: 1.4, v: 0.55, use: 'punch_swing', rate: 0.6 },
  erase: { vi: 'Erase: tay phải quẹt mất một khoảng không gian', d: 0.9, v: 1, duck: 0.5, use: 'launch', rate: 0.75 },
  erase_rush: { vi: 'Erase Rush: tay phải quẹt xoá liên tục, chỉ tiếng xoẹt, cả loạt', d: 1.5, v: 0.95, duck: 0.4 },
  erase_hit: { vi: 'Erase quẹt trúng người', d: 1.5, v: 1, duck: 0.7, use: 'hit_heavy', rate: 0.8 },
  erase_ground: { vi: 'Erase: đất, bục, đồ vật bị khoét mất', d: 0.9, v: 0.8, use: 'rubble_break', rate: 0.75 },
  space_wind: { vi: 'Space Pull, Teleport: giơ tay lấy đà', d: 0.4, v: 0.45, use: 'punch_swing', rate: 0.8 },
  space_swipe: { vi: 'Space Pull, Teleport: quẹt mất khoảng trống, hai đầu khép lại', d: 0.7, v: 0.9, duck: 0.4, use: 'blink' },
  stomp_wind: { vi: 'Stomp Rush: Okuyasu co tay sắp đấm', d: 0.35, v: 0.4, use: 'punch_swing', rate: 0.9 },
  stomp_shout: { vi: 'Stomp Rush: Okuyasu hét lúc đấm, chạy theo chiêu', d: 1.63, v: 0.9 },
  stomp_punch_hit: { vi: 'Stomp Rush: cú đấm mở đầu trúng', d: 1.4, v: 0.95, duck: 0.4, use: 'hit_heavy' },
  stomp_rush: { vi: 'Stomp Rush: cả loạt giẫm kèm tiếng hét, chạy theo chiêu; có file này thì từng cú giẫm không kêu riêng', d: 2, v: 0.95 },
  stomp_kick_hit: { vi: 'Stomp Rush: cú đá cuối trúng', d: 1.16, v: 1, duck: 0.6, use: 'hit_heavy', rate: 0.85 },
  stomp: { vi: 'Stomp Rush: mỗi cú giẫm', d: 0.4, v: 0.8, gap: 0.05, use: 'hit_mid', rate: 0.8 },
  hand_kick: { vi: 'Stomp Rush: The Hand vung chân đá', d: 0.5, v: 0.7, use: 'punch_swing', rate: 0.75 },
  limb_lost: { vi: 'bị xoá mất một tay hay một chân', d: 0.9, v: 0.7, use: 'donut_hit', rate: 1.15 },
  limb_back: { vi: 'tay, chân mọc lại (Self Heal)', d: 0.9, v: 0.7, use: 'restore_quick', rate: 1.1 },
};

const tag = (group, list) => Object.fromEntries(Object.entries(list).map(([name, def]) => [name, { group, ...def }]));
export const BANK = {
  ...tag('ui', ui), ...tag('move', move), ...tag('hit', hit), ...tag('blow', blow), ...tag('voice', voice), ...tag('sale', sale), ...tag('ringo', ringo), ...tag('westwood', westwood),
  ...tag('jotaro', jotaro), ...tag('dio', dio), ...tag('josuke', josuke), ...tag('giorno', giorno), ...tag('okuyasu', okuyasu), ...tag('time', time), ...tag('match', match), ...tag('map', map),
};
