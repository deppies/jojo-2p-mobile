# Việc cần test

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
- [ ] Vào trận cả 5 nhân vật, 5 map: tiếng còn lại (Jotaro, DIO, thiên thạch, launch, tap, tua) vẫn kêu đúng chỗ, chỗ chưa có file thì im, không lỗi; độ to còn hợp khi xung quanh im.
- [ ] 📱 Điện thoại thật: có tiếng sau cú chạm đầu, tiếng không trễ; có cuộc gọi hay khoá màn hình rồi quay lại vẫn có tiếng.

## Mức khó của máy, 2026-12-24
- [ ] Jotaro HARD chưa hơn NORMAL: 39 – 41 sau 80 trận (2026-12-25), trước khi có nhử và phạt là 37 – 23. Sửa rồi đo lại. Westwood 51 – 29, Sale 50 – 30, DIO 50 – 30: đạt.
- [ ] Chơi thử với máy HARD: nhấp nhử trông tự nhiên, không giật qua lại; đánh hụt thì nó lao vào; dồn nó vào góc, trên bục, cạnh vực (map có địa hình) không đứng ngớ ra hay tự rơi vực.

## Trang tải mp3 từ YouTube, 2026-12-25
- [ ] Tải thật nhiều link cùng lúc (hơn 4): phần trăm từng file, xếp hàng, huỷ một cái, thử lại cái lỗi, hai link trùng tên.
- [ ] 📱 Mở link của `npm run tai-mp3` trên điện thoại thật bằng mạng 4G: tải, nghe, Lưu về máy.

## Mức EXPERT và ba máy thử, 2026-12-25
- [ ] Trang chỉnh số, COM VS COM, mức EXPERT: xem từng nhân vật đánh có đúng nết không (Jotaro phạt đòn hụt, DIO ung dung, Westwood lao vào túm, Sale đặt bẫy, Ringo đứng nhận đòn rồi bắn trả).
- [ ] Người chơi thật đấu với máy EXPERT: có quá khó, phản xạ có lộ là máy không.
- [ ] Đo tỉ lệ thắng của EXPERT trên các map khác CLASSIC.

## Mức EXPERT trong menu, xem luôn kết quả COM VS COM, 2026-12-25
- [ ] VERSUS → COM LEVEL: đi hết bốn mức, chữ EXPERT nằm gọn trong nút, tắt mở lại game vẫn nhớ.
- [ ] Trang chỉnh số, nút Instant result trên cả 5 map: hiện SIMULATING... rồi ra người thắng, hình và tiếng trở lại bình thường. Game chính không còn nút này (màn chọn map, menu tạm dừng, phím I); hàng nút màn chọn map nằm giữa.
- [ ] Nút Skip to result giữa trận, cả lúc đang Dừng, đang dừng thời gian, đang tua của Ringo, đang bật Khoá máu; chế độ khác COM VS COM thì hai nút mờ đi.
- [ ] Đang SIMULATING mà tạm dừng, chuyển tab, về menu, RESTART: không kẹt, không mất tiếng.
- [ ] Tỉ lệ thắng của Instant result giống xem trận thường (cùng luật).

## Josuke, 2026-12-25
Mới dựng thử và nạp trang không lỗi, CHƯA chạy trận nào.
- [ ] Từng chiêu trên trang chỉnh số, chạy từng khung: đủ lấy đà, ra đòn, thu về; tầm đánh khớp hình; đổi TUNE thì trận đổi theo.
- [ ] Concrete Wall: mọc trên đất, bục, sát vực, sát mép sân; đứng lên, nhảy qua được; chặn đạn, đòn tay, người; bị đánh bay đập vào tường thì nứt.
- [ ] Nhốt: đủ 3 giây, chỉ đổi chiêu được; đòn trúng trừ cả máu người lẫn máu tường; tường vỡ thì thả, không kẹt cứng. Nhốt lúc đối thủ đang ngắm súng, đang giữ người, đang chờ dừng thời gian.
- [ ] Dorarara Rush: tường trống và tường đang nhốt đều vỡ đúng cú cuối; trúng cả người lẫn tường thì nhốt; DORA! làm vỡ luôn cả tường trống lẫn tường đang nhốt.
- [ ] Blood Cutter: mất 8 máu, không tự chết; bấm 2 ra tim hay sỏi đúng lúc; hồi tính từ bấm 2; tim đuổi trúng cả khi đối thủ nhảy, tường và đá Rubble Lock chặn được.
- [ ] Motorcycle Rush: dáng ngồi khớp yên và tay lái, dốc, bục, bậc; đâm, đâm lại sau 1 giây; nổ khi bị đánh, khi đâm vách; nhảy rồi ghép lại; bỏ xe, 3 giây nổ; rơi vực mất xe; hồi tính từ lúc hết xe.
- [ ] Với Ringo: tua trả lại tường, người bị nhốt, Vết máu, lượt bấm 2, xe (cả xe không người lái). Với Jotaro, DIO: dừng thời gian lúc có tường, đang lái, tim đang bay, xe không người lái. Với Sale: ghim và trả sỏi, máu, tim, xe. Với Westwood: thiên thạch thường và khổng lồ vào tường; túm lúc đang lái. Josuke đấu Josuke.
- [ ] 5 map: Cape Canaveral xoay lúc có tường, có xe; Super Fly dội DORA!, rush, máu, tim, sỏi, mảnh đá, xe; Colosseum ngủ gục, tráo xác lúc đang nhốt, đang lái; Bohemian Rhapsody đánh và đâm nhân vật truyện, hoá sói lúc đang bị nhốt.
- [ ] Máy cầm Josuke dùng đủ 4 chiêu, lái xe không tự rơi vực; máy khác biết nhảy qua tường, qua xe. Đo basicSpan (đang lấy theo MUDA!), tỉ lệ thắng với từng nhân vật (xe không giới hạn có thể quá mạnh với Westwood).
- [ ] Màn chọn có 6 nhân vật: thẻ, tên, hình Josuke không tràn.
- [ ] Nghe bằng tai: tiếng tường, nhốt, máu, tim, xe, tiếng hô DORA (chờ có file mp3).
- [ ] 📱 Độ mượt lúc lái xe, xe nổ trên điện thoại tầm trung.
- [ ] Concrete Wall bản đấm đất: bị đánh giữa chừng thì mất chiêu; lúc các mảnh đang ghép mà tua, dừng thời gian, map xoay, bục biến mất thì không kẹt; đối thủ kịp chạy ra hay không (0,95 giây có quá chậm không).
- [ ] Xe to hơn: đâm trúng khớp hình, leo dốc, bục, không kẹt vách; máy vẫn nhảy kịp qua tường và vực.
- [ ] Aura mới ở cả 5 map, lúc Stand đấm liên hoàn, lúc nhiều vật bay. 📱 Độ mượt khi cả hai bên cùng có aura.

## Tiếng cắt lại từ tai-ve, 2026-12-25
Chọn theo hình sóng và phổ, chưa ai nghe bằng tai.
- [ ] Nghe trên design/nghe-tieng.html: Ringo tua chỉ có "Mandom" và tiếng tua; thiên thạch hết tiếng hét; Kraft Work gõ đúng tiếng ở giây 24.
- [ ] Trong trận: DORA!, Dorarara Rush khớp cú đấm (lead 0,2 giây), loạt đấm khớp giọng; súng Colt, kéo búa, nạp đạn đúng nhịp động tác.
- [ ] Star Finger: giọng hô khớp lúc ngón tay vươn. Checkmate, Blink, Donut: tiếng khớp động tác.
- [ ] Tiếng kéo dài nối vòng không vấp: tiếng gõ, tiếng tua (Inhale, máy xe đang im).
- [ ] 📱 Nghe trên loa điện thoại: tiếng trầm (tim đập, nổ) có còn nghe được không.

## Donut của DIO, 2026-12-25
Đã xem một lượt trên CLASSIC với Sale (hình, 50 máu, văng ra). Còn lại:
- [ ] Đối thủ quay lưng lại DIO, đứng sát tường, trên bục cao, trên không, đang bị nhốt trong tường của Josuke, đang lái xe.
- [ ] DIO gặp Jotaro hay DIO khác: người kia tự dừng thời gian giữa lúc đang bị đấm. Ringo tua sau đó.
- [ ] Máy cầm DIO dùng Donut mỗi lần dừng; tỉ lệ thắng so với lúc còn Breaker.
- [ ] 5 map, nhất là Super Fly (cột có cần dội lại không) và Cape Canaveral.
- [ ] 📱 Độ mượt lúc dừng thời gian (thêm một lớp vẽ).

## Aura lúc dừng thời gian, nút mới trên trang chỉnh số, 2026-12-25
Đã xem: DIO dừng thời gian với Sale trên CLASSIC; Tắt knockback với MUDA!; Freeze projectile với dao của DIO.
- [ ] Aura lúc Jotaro dừng thời gian, lúc hai người cùng cử động trong thời gian dừng, và lúc vòng sóng đang lan.
- [ ] Tắt knockback với đấm liên hoàn, túm quăng của Westwood, bẫy map, xe máy của Josuke.
- [ ] Freeze projectile với thiên thạch, đá ghim của Sale, tim kính, xe không người lái, đạn Colt.
- [ ] Star Finger, DORA!, Dorarara Rush, cú dựng tường: bản cắt nguyên (không lọc) còn vọng không, có đủ to. Tiếng gõ của Kraft Work, tiếng tua của Mandom cũng vừa bỏ lọc.
- [ ] No cooldown: Six Second Rewind, True Man's World, Deadeye, thiên thạch bấm liền nhiều lần.

## Tiếng Westwood, Sale ghép lại, tiếng dùng lại (`use` trong bank.js), 2026-12-25
- [ ] Từng chiêu của Westwood và Sale: tiếng khớp động tác, độ to cân nhau, không nghe thấy giọng nói.
- [ ] Đấm thường Josuke hô đúng DORA; tràng Dorarara Rush cũng đúng lời.
- [ ] Tiếng vung, trúng đòn, đập tường dùng chung cho mọi nhân vật: không đè giọng hô, Kinetic Barrage không rè.
- [ ] Chiêu 3, 4 của Westwood (tiếng cắt từ Planet waves.mp3): tiếng lao xuống khớp lúc chạm; trúng người, đâm đất, tan đều nghe rõ, không có giọng.
- [ ] Tiếng gõ của Kraft Work (tiếng gốc, giây 48,39): đúng tiếng, đủ to, gõ 4 cú liền không rối.
- [ ] Tiếng xe máy của Josuke (4 mp3 motorbike): đề máy, rồ ga, máy lên cao theo tốc độ không nghe vấp chỗ nối, phanh rít lúc đẩy ngược joystick, đâm, nổ, đập xe, ghép lại, bỏ xe.
- [ ] Máy cầm Josuke, bốn mức: dựng tường lúc bạn đang chạy tới; nhốt được thì vẩy máu, Rush, DORA! rồi mới bắn tim, không đấm vỡ tường sớm; Rush trúng thì ép bạn vào tường để nhốt; bỏ xe sau khi đâm trúng. Thử cả trên map có bục, vực.
- [ ] Máy cầm Josuke mức EXPERT thua DIO nhiều (15/72): xem có cần chỉnh không.
- [ ] Âm lượng chung đã giảm còn 20% (LOUD trong src/audio/engine.js): vừa tai chưa, tiếng nhỏ (gõ, vỏ đạn, đề máy xe) còn nghe rõ không.
- [ ] 📱 SOUND trong Settings và menu tạm dừng: chạm vào số thì bàn phím số hiện ra, ô gõ không bị che, cả lúc toàn màn hình.
