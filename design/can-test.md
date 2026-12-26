# Việc cần test

Lỗi và thay đổi người dùng muốn nhưng chưa làm: design/can-sua.md.
Làm xong mỗi việc thì ghi vào đây những gì cần test, KHÔNG tự test; hỏi người dùng muốn test luôn hay giao việc khác. Test xong mục nào thì xoá mục đó.
Khi người dùng bảo test thì test hết mọi mục, TRỪ mục có dấu 📱: cần điện thoại thật, người dùng tự thử, đừng test và đừng xoá.

## Đấm liên hoàn (Kinetic Barrage), 2026-12-24
- [ ] 📱 Độ mượt lúc đấm liên hoàn trên điện thoại tầm trung.

## Chỉnh bố cục nút và phím, 2026-12-24
- [ ] 📱 Điện thoại thật: joystick to / nhỏ vẫn đẩy đủ lực, hai nút sát nhau chạm đúng nút gần hơn, hai người bấm cùng lúc, máy có tai thỏ, xoay máy.

## Jotaro, 2026-12-24
- [ ] 📱 Độ mượt lúc dừng thời gian (sóng đảo màu, vệt khí) trên điện thoại tầm trung.

## Deadeye bắn khi thả joystick, 2026-12-24
- [ ] 📱 Deadeye bằng joystick thật: thả tay có bị lệch hướng không.

## DIO, 2026-12-24
- [ ] 📱 Độ mượt khi có nhiều dao treo lúc dừng thời gian trên điện thoại tầm trung.

## Tiếng Star Platinum tự làm (cắt từ tai-ve/Sp.mp3), 2026-12-25
- [ ] ORA! trúng: tiếng nặng kêu đúng lúc chạm; giọng hô ORA thật chồng lên, chữ RA rơi đúng lúc nắm đấm ra; trượt thì chỉ có giọng hô và tiếng vung tay.
- [ ] Ora Ora Rush: giọng hô đều suốt 2 giây, ORAAA cuối đúng cú hất văng; trúng thì nghe thêm loạt đấm, tắt êm vào cú cuối, cú cuối có tiếng nặng; đang trượt mà trúng (và ngược lại) thì chuyển êm; bị cắt ngang thì im ngay; trúng Stand cũng như trúng người.
- [ ] Star Platinum hiện ra: đúng tiếng, không quá to khi ra liên tục.
- [ ] Độ to so với các tiếng khác (chỉnh `v` trong bank.js); DIO, Sale vẫn nghe như cũ.

## Tiếng Kraft Work, Mandom, Planet Waves, The World, 2026-12-25
Máy đã soát: đúng lúc, trượt không kêu tiếng trúng, không lỗi. Còn phải nghe bằng tai:
- [ ] DIO: MUDA! và Muda Muda Rush khớp nắm đấm, cú cuối "MUDAAA" đúng lúc hất văng; hô gọi The World rõ chữ; time_resume đúng là tiếng thời gian chạy lại; stop_tick đủ to, không xì.
- [ ] Ringo: gọi "Mandom" lúc vặn đồng hồ, cú trầm lúc tua xong.
- [ ] Westwood: meteor_fall không lẫn giọng; meteor_hit (ngắn hơn bản cũ) đủ nặng; 📱 meteor_boom nghe được trên loa điện thoại.
- [ ] Sale: launch hợp lúc vật bung ra; tap đúng là tiếng gõ.

## Bỏ hết tiếng cũ, chỉ còn tiếng từ mp3, 2026-12-25
- [ ] Vào trận: độ to của các tiếng còn hợp không khi xung quanh im (tiếng nào thiếu file thì im).
- [ ] 📱 Điện thoại thật: có tiếng sau cú chạm đầu, tiếng không trễ; có cuộc gọi hay khoá màn hình rồi quay lại vẫn có tiếng.

## Mức khó của máy, 2026-12-24
- [ ] Chơi thử với máy HARD: nhấp nhử trông tự nhiên, không giật qua lại; đánh hụt thì nó lao vào; dồn nó vào góc, trên bục, cạnh vực (map có địa hình) không đứng ngớ ra hay tự rơi vực.

## Trang tải mp3 từ YouTube, 2026-12-25
- [ ] Tải thật nhiều link cùng lúc (hơn 4): phần trăm từng file, xếp hàng, huỷ một cái, thử lại cái lỗi, hai link trùng tên.
- [ ] 📱 Mở link của `npm run tai-mp3` trên điện thoại thật bằng mạng 4G: tải, nghe, Lưu về máy.

## Mức EXPERT và ba máy thử, 2026-12-25
- [ ] Trang chỉnh số, COM VS COM, mức EXPERT: xem từng nhân vật đánh có đúng nết không (Jotaro phạt đòn hụt, DIO ung dung, Westwood lao vào túm, Sale đặt bẫy, Ringo đứng nhận đòn rồi bắn trả).
- [ ] Người chơi thật đấu với máy EXPERT: có quá khó, phản xạ có lộ là máy không.

## Josuke, 2026-12-25
- [ ] Nghe bằng tai: tiếng tường, nhốt, máu, tim, xe, tiếng hô DORA (chờ có file mp3).
- [ ] 📱 Độ mượt lúc lái xe, xe nổ trên điện thoại tầm trung.
- [ ] 📱 Độ mượt khi cả hai bên cùng có aura.

## Tiếng cắt lại từ tai-ve, 2026-12-25
Chọn theo hình sóng và phổ, chưa ai nghe bằng tai.
- [ ] Nghe trên design/nghe-tieng.html: Ringo tua chỉ có "Mandom" và tiếng tua; thiên thạch hết tiếng hét; Kraft Work gõ đúng tiếng ở giây 24.
- [ ] Trong trận: DORA!, Dorarara Rush khớp cú đấm (lead 0,2 giây), loạt đấm khớp giọng; súng Colt, kéo búa, nạp đạn đúng nhịp động tác.
- [ ] Star Finger: giọng hô khớp lúc ngón tay vươn. Checkmate, Blink, Donut: tiếng khớp động tác.
- [ ] Tiếng kéo dài nối vòng không vấp: tiếng gõ, tiếng tua (Inhale, máy xe đang im).
- [ ] 📱 Nghe trên loa điện thoại: tiếng trầm (tim đập, nổ) có còn nghe được không.

## Donut của DIO, 2026-12-25
- [ ] 📱 Độ mượt lúc dừng thời gian (thêm một lớp vẽ).

## Tiếng cắt nguyên bản, 2026-12-25
- [ ] Star Finger, DORA!, Dorarara Rush, cú dựng tường: bản cắt nguyên (không lọc) còn vọng không, có đủ to. Tiếng gõ của Kraft Work, tiếng tua của Mandom cũng vừa bỏ lọc.

## Tiếng Westwood, Sale ghép lại, tiếng dùng lại (`use` trong bank.js), 2026-12-25
- [ ] Từng chiêu của Westwood và Sale: tiếng khớp động tác, độ to cân nhau, không nghe thấy giọng nói.
- [ ] Đấm thường Josuke hô đúng DORA; tràng Dorarara Rush cũng đúng lời.
- [ ] Tiếng vung, trúng đòn, đập tường dùng chung cho mọi nhân vật: không đè giọng hô, Kinetic Barrage không rè.
- [ ] Chiêu 3, 4 của Westwood (tiếng cắt từ Planet waves.mp3): tiếng lao xuống khớp lúc chạm; trúng người, đâm đất, tan đều nghe rõ, không có giọng.
- [ ] Tiếng gõ của Kraft Work (tiếng gốc, giây 48,39): đúng tiếng, đủ to, gõ 4 cú liền không rối.
- [ ] Tiếng xe máy của Josuke (4 mp3 motorbike): đề máy, rồ ga, máy lên cao theo tốc độ không nghe vấp chỗ nối, phanh rít lúc đẩy ngược joystick, đâm, nổ, đập xe, ghép lại, bỏ xe.
- [ ] Người dùng chơi thử với máy cầm Josuke, bốn mức: dựng tường có đúng lúc không, nhốt được rồi có biết dồn chiêu không.
- [ ] Âm lượng chung đã giảm còn 20% (LOUD trong src/audio/engine.js): vừa tai chưa, tiếng nhỏ (gõ, vỏ đạn, đề máy xe) còn nghe rõ không.
- [ ] 📱 SOUND trong Settings và menu tạm dừng: chạm vào số thì bàn phím số hiện ra, ô gõ không bị che, cả lúc toàn màn hình.

## Nhạc nền, 2026-12-26
- [ ] Người dùng nghe: nhạc có lấn tiếng đòn không (LOUD trong src/audio/music.js), bài nào nằm sai nhóm menu / battle.
- [ ] 📱 iPhone, Android: nhạc phát sau cú chạm đầu tiên, chỉnh MUSIC có tác dụng, chuyển sang ứng dụng khác thì ngưng, quay lại thì phát tiếp.

## CLASH, 2026-12-26
- [ ] 📱 Độ mượt lúc hai loạt đấm chạm nhau.
- [ ] Nghe bằng tai tiếng CLASH: `clash` (đấm thường chạm nhau, cú cuối hai loạt đấm) và `clash_rush` (từng cú trong loạt) khớp lúc chạm, không có giọng, không bị rè khi kêu dồn, không át tiếng hô.
- [ ] Người dùng chơi thử với máy Sale: bẫy được thì lùi xa rồi gõ, không lùi mãi. (Đã đo: khoảng 3 trong 4 lần bẫy thì kịp gõ, hơn một nửa số lần đối thủ ăn đòn lúc còn bị ghim.)

## Tính cách của máy ở mọi mức khó, 2026-12-26
Đã đo: không lỗi trên 5 map, tỉ lệ thắng ở design/can-sua.md. Còn phải xem bằng mắt:
- [ ] Chơi thử với từng máy: Westwood lao vào liên tục, Sale né và nhử, Ringo bình tĩnh đứng nhận đòn, Jotaro chờ phạt, DIO ung dung rồi dồn chiêu khi còn dưới 35% máu, Josuke nhử vào tường.

## Cú đấm đánh bật vật bay, 2026-12-26
- [ ] Nghe tiếng đánh bật (đang mượn clash_rush): có rè khi bật nhiều dao một lúc không.

## Tiếng chữa lành của Crazy Diamond, 2026-12-26
- [ ] Người dùng nghe: `restore`, `restore_quick` trên design/nghe-tieng.html có đúng là tiếng chữa lành không, chỗ ghép có vấp không.
- [ ] Trong trận: Concrete Wall lúc mảnh bay về, ghép xe máy, xe ghép lại lúc chạm đất, Glass Heart; có bị tiếng đập đất, tiếng máy xe đè mất không.

## Tiếng đất đá vỡ, vật đã gõ tự bắn khi hết giờ, 2026-12-26
- [ ] Người dùng nghe `slam_up`, `rubble_break` (Rubble Lock), `wall_up`, `wall_break` (Concrete Wall) trên design/nghe-tieng.html: có đúng tiếng đất đá không, có lẫn giọng không.
- [ ] Trong trận: Rubble Lock lúc đấm đất và lúc đá rơi vỡ; Concrete Wall lúc dựng, ghép xong, bị đánh, vỡ.

## Chiêu 3 của Josuke, 2026-12-26
- [ ] Người dùng chơi thử trang chỉnh số lâu một lúc xem còn bị đứng không.

## Josuke: đấm liên hoàn vào xe, mảnh tường văng xa, 2026-12-26
- [ ] Người dùng xem: đấm xe lúc nhảy, mảnh đất văng ra rồi bay về; tường ghép lâu hơn trước (0,6 giây thay vì 0,38) có dễ nhốt không (số form trong Concrete Wall).

## Giorno Giovanna, 2026-12-26
Đã test hết phần luật, máy, trang chỉnh số. Còn lại cần người chơi và nghe:
- [ ] Người dùng chơi thử cả bộ chiêu, xem hình và nhịp từng chiêu.
- [ ] 📱 Ô 4 trên điện thoại: bấm nhanh ra Sensory Overload, giữ ra Self Heal, có bị nhầm không (số giữ: TUNE.heal.hold 260 ms).
- [ ] Nghe `useless_punch`, `useless_sense`, `useless_rush`: có đúng giọng MUDA của Giorno không, có lẫn nhạc quá không; `frog_born`, `root_grow` (tạo sinh vật), `self_heal` (hồi máu), `soul_out` (tách hồn): có đúng đoạn người dùng muốn không, `soul_out` có bị chồng với tiếng MUDA không; tiếng mượn ở dội đòn có hợp không. `frog_squash` (đang mượn donut_hit) có hợp không.
- [ ] 📱 Root Surge trên điện thoại: hai Giorno cùng thả rễ có còn mượt 60 hình mỗi giây không (rễ mới khoảng 1.700 mảnh vẽ).

## Vết nứt trên tường của Josuke, 2026-12-26
- [ ] Người dùng xem: bị đánh văng vào Concrete Wall thì tường nứt ở chỗ bị đập, tường mất thì vết nứt mất theo.

## Xe Josuke đâm cột Super Fly, Self Heal bị ngắt, 2026-12-26
- [ ] Người dùng xem: lái xe qua chân cột, 2 giây sau xe thép lao ngược lại; Giorno đang Self Heal bị đánh thì hiện số máu đã hồi.

## Release lúc choáng, đấm người bị nhốt, 2026-12-26
- [ ] Người dùng chơi thử: Sale đang bị đánh thì bấm Release có ra đều không; Josuke đấm người bị nhốt thì tường sụp tại chỗ, người bay đi.

## Xe Josuke đâm rễ của Giorno, 2026-12-26
- [ ] Người dùng chơi thử: lái xe hay thả xe vào rễ, ếch của Giorno thì xe nổ, Josuke bị đánh bay ngược lại.
