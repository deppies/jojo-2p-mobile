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
- [ ] Video giới hạn độ tuổi (thêm 2026-12-27): trang báo "thử lại bằng Firefox" rồi tải xong; bấm Huỷ lúc đang thử lại thì dừng hẳn; video thường vẫn tải như cũ.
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
- [ ] CLASH đấm liên hoàn lúc đứng sát nhau: cả hai bị đẩy ra êm, không giật, vẫn đấm chạm nhau tới hết loạt; đẩy joystick vào hay nhảy vào cũng không sát lại được; cú cuối cả hai bật lùi. Thử lúc một người dựa tường, sát mép vực, đang trên không, và mọi cặp Stand có đấm liên hoàn.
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

## Map CAIRO BRIDGE và luật vật đặc, 2026-12-26
- [ ] Meteor Call của Westwood xuyên bục mỏng, nổ ở vật đặc; Giant Meteor vẫn xuyên hết. Đạn Ringo, mảnh kính và sỏi của Josuke, vật Sale thả ra gặp xe hay tường đá thì dừng, không mất oan lúc bắn sát xe.
- [ ] Dao ném lúc dừng thời gian: xuyên bục mỏng, treo lại đúng khi gặp vật đặc.
- [ ] Vật bay chạm sàn trong cột Super Fly vẫn dội.
- [ ] Máy đấu máy trên CAIRO BRIDGE: hai máy tìm được nhau, không đứng ì ở hai đầu cầu.
- [ ] CAIRO BRIDGE: Ringo tua về trước lúc map dừng thì dao và đồng hồ map quay lại đúng.
- [ ] CAIRO BRIDGE: Sale đấm hay bị dao trúng thì ghim dao, thả ra bay về đối thủ; Star Platinum, The World đấm dao đang treo thì dao văng.
- [ ] CAIRO BRIDGE: map dừng đúng lúc đang nhảy, đang đấm liên hoàn, đang bị Westwood khoá, Josuke đang lái xe, linh hồn đang tách ra (Sensory Overload): hết dừng thì chạy tiếp bình thường.
- [ ] CAIRO BRIDGE: hai máy cùng có chiêu dừng (DIO, Jotaro) bấm chen vào, sắp hết giờ thì chạy khỏi cụm dao. GIMMICKS OFF thì không dừng, không có dao.
- [ ] Ringo do máy EXPERT cầm trên CAIRO BRIDGE: đo nhiều trận (24 trận đầu thắng 96%, CLASSIC 77%).
- [ ] 📱 Độ mượt lúc 150 con dao cùng rơi, và cỡ nhân vật trên CAIRO BRIDGE khi hai người ở hai đầu cầu.

## Hai lỗi trên Trello, sửa lại 2026-12-27
- [ ] Đang chạy rồi thả joystick: chân thu về một lần rồi đứng yên, không quẫy tiếp. Đã đo lúc chạy rồi dừng và vừa đánh xong; còn thử lúc vừa đáp đất, vừa hết dừng thời gian.
- [ ] Bohemian Rhapsody: chân dê mẹ, dê con thong thả lúc đi dạo lẫn lúc đuổi sói; dê mẹ vẫn cắt, dê con vẫn húc.
- [ ] DIO gặp Jotaro: đấm dao đang treo lúc dừng thời gian (dao DIO ném, dao đang bay thì bị dừng, dao của CAIRO BRIDGE): dao văng khoảng 100 điểm rồi treo lại, không biến mất; hết dừng thì văng tiếp. Thử cả bằng ORA!, MUDA!.

## Judge, Muda Knife, Donut nói trước, 2026-12-26
- [ ] Giữ nút và bấm nút: Jotaro ô 1, DIO ô 2, cả phím lẫn nút cảm ứng, một người và hai người. Bấm nhanh vẫn ra Ora Ora Rush, Checkmate (ra lúc thả nút); giữ lúc sắp hồi xong; đổi chiêu giữa lúc giữ; Giorno ô 4 vẫn như cũ.
- [ ] Judge: xem từng khung lấy đà, lao tới, một tay giữ cổ một tay đấm, kéo tay lấy đà, đấm mạnh, thu về; hướng trái và phải, chếch lên; tay có nắm đúng cổ không. Tầm đánh đúng hình. Đủ 55 sát thương.
- [ ] Judge không bị cắt: ăn đấm nặng, thiên thạch, đạn, bẫy map giữa chừng; Westwood túm; hết máu thì vẫn thua. Hụt thì hở, đánh được.
- [ ] Judge với: đối thủ đứng sát, đang bay, bị nhốt tường, đang ghim cứng, Ringo True Man's World, Josuke lái xe, linh hồn tách ra, đối thủ còn ít máu, sát mép vực, sát vách; tung lúc dừng thời gian; Ringo tua giữa chừng.
- [ ] Judge trên Super Fly (cột dội), Bohemian Rhapsody (đấm nhân vật truyện), Cape Canaveral (map xoay lúc đang giữ), CAIRO BRIDGE (map dừng lúc đang giữ).
- [ ] Muda Knife: DIO hô MUDA không ngắt tới đúng lúc dao rời tay; chính DIO cầm và ném, The World không hiện (cả lúc giữ nút), bấm nhanh Checkmate thì The World vẫn ném;
- [ ] Muda Knife: hô, ngắm lại, co tay, ném, thu về; 50 sát thương, đánh bay; đòn nhẹ không cắt, đòn mạnh cắt thì tiếng hô tắt; Sale ghim, cột Super Fly dội; lúc dừng thời gian dao treo, mỗi lần dừng một lần.
- [ ] Donut: lúc nói The World quay cùng hướng DIO, tới sau lưng đối thủ mới quay về lưng họ; thử cả đối thủ quay mặt về DIO lẫn quay lưng, DIO đứng hai bên.
- [ ] Donut: DIO nói xong The World mới bay; The World rụt tay về kịp trước khi hết dừng; bị phá thì tiếng nói tắt; hết dừng kêu tiếng nổ mới.
- [ ] Máy: Jotaro có dùng Judge, DIO có dùng Muda Knife và Donut; đo lại tỉ lệ thắng của hai người (Donut dài hơn, có thêm hai chiêu mạnh).
- [ ] Người dùng nghe: Giorno gọi Gold Experience ở Root Surge, Life Giver, Self Heal; USELESS!, Useless Rush, Sensory Overload vẫn chỉ hô MUDA.
- [ ] Người dùng nghe: Judge (đấm liên hoàn, câu nói, cú đấm mạnh), Muda Knife (hô, trúng), Donut (câu nói, đấm, nổ), Inhale; có đúng đoạn, đúng lúc không. Claude chọn đoạn bằng cách soi phổ, chưa nghe.

## Đá Rubble Lock không chặn vật bay, 2026-12-26
- [ ] Đạn, dao, thiên thạch (cả khổng lồ), mảnh kính bay xuyên qua đá đang treo và vẫn trúng Sale; đá không vỡ. Đá rơi vẫn trúng đối thủ, đủ 12.
- [ ] Máy cầm Sale vẫn dùng Rubble Lock; đo lại tỉ lệ thắng của Sale trước Ringo, Westwood, DIO (mất phần chặn đạn).

## Map DIO'S CASTLE, 2026-12-27
- [ ] DIO'S CASTLE: từng nhân vật đánh văng đối thủ ra ngoài bằng chiêu thật của họ; Donut, Judge, thiên thạch, xe máy, đòn lúc dừng thời gian; Josuke đang lái xe, người đang bị khoá hay ghim bị văng.
- [ ] DIO'S CASTLE: Ringo tua lúc đối thủ đang văng, vừa văng xong; GIMMICKS OFF thì không văng ra.
- [ ] DIO'S CASTLE: trang chỉnh số có nút Thông số map, đổi `hp`, `wide` thì trận đổi theo.
- [ ] DIO'S CASTLE: máy đấu máy nhiều trận (200 trận mỗi cặp trên GitHub) xem độ dài trận, tỉ lệ thắng; Sale đang thắng rất ít.
- [ ] 📱 DIO'S CASTLE: vào trận không bị chờ lâu, lửa cháy và lúc camera lùi xa không giật.
- [ ] 📱 Màn chọn map giờ xếp 5 ô một hàng: chạm đúng ô, chữ đọc được trên điện thoại.

## Map PHILADELPHIA SEASIDE, 2026-12-26
Đã thử nhanh trong trận thật: vách dựng, chặn người đi vào, ORA!, Ora Ora Rush, Star Finger, Kinetic Punch, Kinetic Barrage, DORA!, Dorarara Rush, xe Josuke, Checkmate, súng Ringo, Boot Kick, Guard Toss, Deadlock, Root Surge đánh vào vách. Còn lại:
- [ ] PHILADELPHIA SEASIDE: màn chọn map đủ 8 ô, ảnh nhỏ đúng, chữ không tràn.
- [ ] PHILADELPHIA SEASIDE: Gyro chạy tới mép thì chồm lên quay đầu; dừng, dựng vách, tắt vách, chạy tiếp; hai bên mép map đều được. Johnny chạy ở lớp cuối, sau sóng và cây, chân sát mép đất xa; tới mép map quay đầu vẫn đúng lớp.
- [ ] PHILADELPHIA SEASIDE: vách sáng nhỏ dưới chân ngựa đứng lại khoảng 5 giây rồi mờ dần, liền nhau không hở, cả lúc ngựa quay đầu chạy lại; Ringo tua thì vách cũng tua theo.
- [ ] 📱 PHILADELPHIA SEASIDE: hai người đứng ở hai góc map thì phần dưới là biển, không trống, không giật.
- [ ] 📱 PHILADELPHIA SEASIDE: nước vẽ mới hiện đủ, vào trận không bị chờ lâu.
- [ ] 📱 PHILADELPHIA SEASIDE: dải vách sáng dài sau chân ngựa không làm giật máy.
- [ ] PHILADELPHIA SEASIDE: người trong khoang bước ra được, không vào lại được; nhảy, Blink của DIO, đi trong lúc dừng thời gian cũng không vào được; bị đánh bay ra khỏi khoang được.
- [ ] PHILADELPHIA SEASIDE: bị đánh bay từ ngoài đập vào vách thì dính lại, mất 5 máu.
- [ ] PHILADELPHIA SEASIDE: người trong khoang ra đòn (từng nhân vật, cả bắn súng, gọi thiên thạch) thì vách nhấp nháy tới lúc thu đòn, lúc đó đòn từ ngoài trúng được; đòn từ trong ra ngoài bình thường.
- [ ] PHILADELPHIA SEASIDE: Meteor Call, Giant Meteor, Judge, dao và đá đã ghim rồi thả, mảnh tường, tim kính, xe không người lái chạm vách; Donut và đòn đánh lúc dừng thời gian nhắm vào người trong khoang.
- [ ] PHILADELPHIA SEASIDE: chuyển trúng ếch (đang bám ngực, đang ở dưới đất) và rễ của Giorno thì người đánh chịu. Đòn kết liễu tự chuyển trúng mình thì đối thủ thắng.
- [ ] PHILADELPHIA SEASIDE: hai người đứng hai bên khoang, cả hai cùng ở trong khoang (đánh nhau bình thường), đang khoá cổ lúc vách dựng, đang bị nhốt tường lúc vách dựng.
- [ ] PHILADELPHIA SEASIDE: Ringo tua lúc vách đang đứng, đang dựng, vừa tắt. GIMMICKS OFF thì Gyro vẫn chạy, không có vách.
- [ ] PHILADELPHIA SEASIDE: máy đứng ngoài không đánh vào vách, lùi ra chờ, đánh lúc nhấp nháy; máy đấu máy nhiều trận xem có lỗi và tỉ lệ thắng.
- [ ] Các map khác: ward trong applyHit không đổi gì; tắt GIMMICKS ở mọi map vẫn như cũ.
- [ ] 📱 Độ mượt lúc khoang đang dựng và Gyro đang chạy.

## Trang chỉnh số: bảng nổi, 2026-12-27

- [ ] Trang chỉnh số: đổi số trong Thông số map ở từng map thì trận đổi theo ngay; Lưu vào file ghi đúng file map, chú thích giữ nguyên, trang không tự tải lại.
- [ ] Trang chỉnh số: Luật chung và Thông số map mở cùng lúc, kéo dời, đóng; đang gõ số trong bảng thì phím không điều khiển nhân vật.
- [ ] Cơ chế của cả 6 map cũ và mới chạy như trước sau khi gom số (Pucci, cột thép và dội đòn, Chariot Requiem, nhân vật truyện, mưa dao, khoang ánh sáng).

## Bốn map nới ra 4800, 2026-12-27
Hình đã soát trong trận (hai góc xa nhất, sát hai mép, giữa, trên cao, màn dài, ảnh nhỏ, bốn mặt Cape Canaveral). Còn phải chơi:
- [ ] CAPE CANAVERAL: Pucci đi hết mặt dài mất khoảng 25 giây, xem map xoay có quá thưa không (số `speed`); lúc xoay không hở, người rơi từ đầu này sang đầu kia không quá lâu; đòn, bẫy xoay theo đúng chỗ.
- [ ] CAPE CANAVERAL chia đôi màn hình (mặt nhà làm sàn, cách nhau hơn 1300 theo chiều dọc; người 1 bên trái, người 2 bên phải): chơi thật xem có rối mắt không, tách nhập có nhiều quá không; tạm dừng, hết trận, Ringo tua lúc đang tách.
- [ ] 📱 Độ mượt lúc đang chia đôi màn hình (cảnh vẽ hai lần).
- [ ] SUPER FLY: Toyohiro đu dây tới tảng đá hai bên, ngồi, xuống đi bộ về không xuyên đá; đứng lên, trèo sáu tảng đá và hai vách đất; đá chặn vật bay; đòn dội lại từ cột vẫn đúng.
- [ ] COLOSSEUM: Chariot Requiem hiện gần hai người; đi hết các bậc, tường, mái mới không kẹt; cảnh xoá thời gian phủ kín màn hình ở sát mép map.
- [ ] BOHEMIAN RHAPSODY: ba nhóm truyện mở sách gần người chơi ở cả hai đầu map; đứng lên hiên, nóc, ban công mới; người nền đi hết map không biến mất giữa chừng.
- [ ] CLASSIC rộng 4800 và khoảng cách vào trận gấp đôi ở mọi map: người đánh gần có quá khó áp sát tay tầm xa (Ringo, Westwood) không; đo lại tỉ lệ thắng, số cũ đo trên sân 1600 không còn đúng.
- [ ] Máy ở cả bốn map: tìm được nhau khi ở hai đầu, không kẹt trước tảng đá hay tường mới.
- [ ] 📱 Độ mượt và thời gian vào trận của bốn map trên điện thoại tầm trung.

## Đập vào mép màn hình, 2026-12-27
- [ ] Đập tường hay mép màn hình: dính nửa giây rồi mới rơi (số stickWall ở Luật chung), camera đứng yên hẳn trong lúc dính; đập đất vẫn như cũ. Xem đối thủ đánh tiếp người đang dính có quá dễ không.
- [ ] Sau cú đập vào tường hay mép màn hình: lúc rơi xuống camera trôi chậm, nhanh dần về như thường, không kéo vọt ra; đối thủ chạy đi xa thì vẫn thấy cả hai (số CAM_SLOW, CAM_SLOW_MS trong GameScene.js).
- [ ] Bị đòn mạnh đánh văng nhanh (ít máu, Judge, True Man's World, Westwood quăng) ở giữa map: camera đứng yên ngang, người đập vào mép trái hay phải, dính lại, nứt, mất 5 máu, rồi camera chạy tiếp êm, không giật.
- [ ] Đòn yếu hơn hay bay không tới mép: camera chạy như cũ, không đập. Xem có đập quá nhiều hay quá ít không (số edgeSpeed ở Luật chung, 99 là tắt).
- [ ] Đòn kết liễu: dính ở mép màn hình rồi mới gục; mất 5 máu vì đập mép mà hết máu thì thua đúng người.
- [ ] Vết nứt nằm sát mép màn hình, camera đi hay lùi xa thì vẫn ở mép.
- [ ] Hết dừng thời gian rồi văng, Ringo tua lúc đang bay tới mép, Kraft Work ghim giữa đường, map Cape Canaveral xoay và chia đôi màn hình: camera không bị đứng luôn.
- [ ] DIO'S CASTLE: dưới 50 máu bay về phía ban công thì vẫn văng ra ngoài. PHILADELPHIA SEASIDE: gặp vách sáng trước thì đập vào vách.
- [ ] Đập mép màn hình ở mọi map, máy đấu máy nhiều trận xem có lỗi và tỉ lệ thắng có lệch không.

## Đi ngang trước bục thấp không còn khom, tõa chân (src/gait.js), 2026-12-27
Đã sửa, CHƯA lên web. Trước đây mã bước chân dò mặt đất từ giữa thân nên lấy nhầm mặt bục.
- [ ] Colosseum: đi, chạy, dừng ngang trước hai bệ tường thấp, phiến đá đổ, bậc thấp nhất của trụ bậc thang: dáng như trên đất trống.
- [ ] Nhảy lên các bục đó rồi đi, dừng, đi ra mép, tụt xuống: chân vẫn đặt đúng mặt bục, không với xuống dưới.
- [ ] Super Fly (đá), Bohemian Rhapsody (thùng rác, xe), Cape Canaveral lúc xoay: dáng đi bình thường.

## Tiếng Kraft Work, Giorno, DIO chiêu 4 rồi 3, 2026-12-27
Làm xong, CHƯA lên web. Máy đã soi phổ, chưa ai nghe bằng tai.
- [ ] Giorno, Useless Rush trúng: loạt đấm nghe nặng, đã tai, không còn như gió; cú cuối trầm và to; trượt thì chỉ có giọng hô. USELESS! trúng cũng kêu tiếng nặng đó.
- [ ] Sale: tiếng gọi đúng là "Kraft Work!", không cụt đầu cuối; kêu lúc bắt đầu Kinetic Barrage và Release, không lấn tiếng búng tay.
- [ ] DIO: dừng thời gian rồi bấm chiêu 3 ngay: hô hết "Toki yo tomare" mới nói câu Donut, The World bay ra đúng lúc, đấm kịp trước khi hết dừng. Bấm muộn (sau khi hô xong) thì như cũ.

## Map AIR SUPPLENA ISLAND, 2026-12-27
Hình đã tự soát trong trận. Đã chạy thử bằng máy: đứng chông 2 giây mất 10 máu, nhảy lên hay lên bờ thì ngừng, hết máu thì thua, bị nện xuống chông không mất thêm; 9 trận máy đấu máy đều xong, đều qua được hố.
- [ ] Nhảy lên từng chỗ đứng: hai tường gãy, bệ đá, hai vai và đỉnh cổng vòm, ban công và gờ tầng hai của tháp, bậc tường bên phải.
- [ ] Xuống hố, đi qua, trèo hay nhảy lên lại ở cả hai mép hố; bị đánh bay xuống hố, đập vào mép hố.
- [ ] Tự chơi với máy: máy đợi ở mép có hợp lý không, có đứng lì quá lâu không.
- [ ] Chông với từng chiêu: xe máy, hoá sói, tách hồn, bị khoá, tua thời gian (máu và vết máu lùi lại), dừng thời gian (không mất máu).
- [x] 👂 Tiếng đi trên chông (`spike_stab`, `spike_stab2`): đúng hai tiếng sau tiếng Hamon (1:38,0 và 1:39,0 của file spike walk): người dùng nghe, đã duyệt 2026-12-27.
- [ ] GIMMICKS OFF: đứng trên chông không mất máu.
- [ ] Tỉ lệ thắng các cặp trên map này (chưa đo).
- [ ] 📱 Độ mượt và độ nét trên điện thoại tầm trung.

## Jotaro hô Star Platinum!, 2026-12-27
- [ ] Người dùng nghe: giữ nút 1 (Judge) và chiêu 4 (Star Platinum: The World) thì Jotaro hô "Star Platinum!" lúc lấy đà; đúng câu không (Claude chọn đoạn bằng cách soi phổ), to nhỏ vừa không, có bị tiếng dừng thời gian hay loạt đấm Judge lấn không.
- [ ] Judge và chiêu 4: chỉ nghe một tiếng Stand hiện ra (nằm sẵn trong tiếng hô), chiêu khác vẫn kêu tiếng Stand hiện ra như cũ.
- [ ] CAIRO BRIDGE: người bay trên trời vẫn hiện đúng (đổi cách vẽ lớp `under`).

## Aura của Pucci, 2026-12-27
- [ ] CAPE CANAVERAL: aura xanh lá quanh Pucci và C-MOON lúc đi, đứng, quay đầu, bước lên mặt kế, map đang xoay; lúc dừng thời gian thì lửa đứng yên.
- [ ] 📱 CAPE CANAVERAL: thêm aura có giật máy không, nhất là lúc chia đôi màn hình.

## Tiếng đổi trọng lực ở Cape Canaveral, 2026-12-27
- [ ] Người dùng nghe: Pucci gọi "C-MOON!" lúc sắp bước lên mặt kế, tiếng nổ rền trúng lúc map xoay; to nhỏ vừa không.
- [ ] Dừng thời gian giữa tiếng thì im, chạy lại thì kêu tiếp; Ringo tua lại lúc map sắp xoay hay vừa xoay thì tiếng vẫn khớp; trận kết thúc trước khi map xoay thì tiếng tắt.

## Tiếng Love Train ở Philadelphia Seaside, 2026-12-27
- [ ] Người dùng nghe: vách sáng to bắt đầu mọc thì tiếng rền bùng lên, kéo tới lúc vách tắt, không có giọng gọi (người dùng bảo bỏ); to nhỏ vừa không, có lấn tiếng đánh nhau không.
- [ ] Dừng thời gian lúc vách đang đứng thì tiếng im rồi kêu tiếp đúng chỗ; Ringo tua thì tiếng khớp lại; GIMMICKS OFF thì không có tiếng.

## Love Train: dừng thời gian và người trong khoang, 2026-12-27
- [ ] Dừng thời gian rồi đánh vào vách (đấm, liên hoàn, dao, Donut, Star Finger, Judge): hiện MISFORTUNE!, đòn dồn lại, hết dừng thì nổ; nhìn có rõ không. Đã chạy mô phỏng cho DIO: đúng.
- [ ] Donut vào người trong khoang: bụng họ không hiện lỗ thủng.
- [ ] Người trong khoang không ra đòn thì không mất máu trong mọi trường hợp; cả hai ở ngoài thì vẫn bốc ngẫu nhiên.
