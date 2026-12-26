# Việc cần test

Lỗi và thay đổi người dùng muốn nhưng chưa làm: design/can-sua.md.
Làm xong mỗi việc thì ghi vào đây những gì cần test, KHÔNG tự test; hỏi người dùng muốn test luôn hay giao việc khác. Test xong mục nào thì xoá mục đó.
Khi người dùng bảo test thì test hết mọi mục, TRỪ mục có dấu 📱: cần điện thoại thật, người dùng tự thử, đừng test và đừng xoá.

## Tay Stand đúng chiều dài, 2026-12-26
- [ ] Tay Kraft Work không còn bị kéo dãn: Rubble Lock (cả khi đang trên không, trên bục, sát vực), gõ vật ở xa, kẹp đạn Tap Shot rồi chạy đi. Đấm thường, chiêu của Stand cận chiến khác vẫn đúng dáng.

## Trello, 2026-12-26
Đã thử với Trello giả: tạo bảng, chạy lại, người dùng sửa trên bảng, khớp lại. Chưa thử với Trello thật.
- [ ] Tạo bảng thật: GIF có tự chạy ngay trong mô tả thẻ không, hình bìa, nhãn màu, ô tick.
- [ ] Mở công khai: người ngoài (chưa đăng nhập) có xem được GIF trong mô tả không.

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
- [ ] HARD đấu NORMAL cùng nhân vật, 24 trận (2026-12-26): Jotaro 12 – 12, Westwood 12 – 12 chưa hơn; DIO 13 – 11; Sale, Ringo, Josuke 16 – 8. Sửa số comHard rồi đo lại (xem design/can-sua.md).
- [ ] Chơi thử với máy HARD: nhấp nhử trông tự nhiên, không giật qua lại; đánh hụt thì nó lao vào; dồn nó vào góc, trên bục, cạnh vực (map có địa hình) không đứng ngớ ra hay tự rơi vực.

## Trang tải mp3 từ YouTube, 2026-12-25
- [ ] Tải thật nhiều link cùng lúc (hơn 4): phần trăm từng file, xếp hàng, huỷ một cái, thử lại cái lỗi, hai link trùng tên.
- [ ] 📱 Mở link của `npm run tai-mp3` trên điện thoại thật bằng mạng 4G: tải, nghe, Lưu về máy.

## Mức EXPERT và ba máy thử, 2026-12-25
- [ ] Trang chỉnh số, COM VS COM, mức EXPERT: xem từng nhân vật đánh có đúng nết không (Jotaro phạt đòn hụt, DIO ung dung, Westwood lao vào túm, Sale đặt bẫy, Ringo đứng nhận đòn rồi bắn trả).
- [ ] Người chơi thật đấu với máy EXPERT: có quá khó, phản xạ có lộ là máy không.

## Mức EXPERT trong menu, xem luôn kết quả COM VS COM, 2026-12-25
- [ ] Đang SIMULATING mà tạm dừng, chuyển tab, về menu, RESTART: không kẹt, không mất tiếng.
- [ ] Tỉ lệ thắng của Instant result giống xem trận thường (cùng luật).

## Josuke, 2026-12-25
Mới dựng thử và nạp trang không lỗi, CHƯA chạy trận nào.
- [ ] Từng chiêu trên trang chỉnh số, chạy từng khung: đủ lấy đà, ra đòn, thu về; tầm đánh khớp hình; đổi TUNE thì trận đổi theo.
- [ ] Concrete Wall: mọc trên đất, bục, sát vực, sát mép sân; đứng lên, nhảy qua được; chặn đạn, đòn tay, người; bị đánh bay đập vào tường thì nứt.
- [ ] Dorarara Rush: tường trống và tường đang nhốt đều vỡ đúng cú cuối; trúng cả người lẫn tường thì nhốt; DORA! làm vỡ luôn cả tường trống lẫn tường đang nhốt.
- [ ] Nhốt lúc đối thủ đang ngắm súng, đang giữ người. (Đủ 3 giây, trừ máu tường, thả khi vỡ, DIO bị nhốt không dừng được thời gian: đã đạt.)
- [ ] Motorcycle Rush: dáng ngồi khớp yên và tay lái, dốc, bục, bậc; đâm, đâm lại sau 1 giây; nổ khi bị đánh, khi đâm vách; nhảy rồi ghép lại; bỏ xe, 3 giây nổ; rơi vực mất xe; hồi tính từ lúc hết xe.
- [ ] Với Ringo: tua trả lại tường, người bị nhốt, Vết máu, lượt bấm 2, xe (cả xe không người lái). Với Jotaro, DIO: dừng thời gian lúc có tường, đang lái, tim đang bay, xe không người lái. Với Sale: ghim và trả sỏi, máu, tim, xe. Với Westwood: thiên thạch thường và khổng lồ vào tường; túm lúc đang lái. Josuke đấu Josuke.
- [ ] 5 map: Cape Canaveral xoay lúc có tường, có xe; Super Fly dội DORA!, rush, máu, tim, sỏi, mảnh đá, xe; Colosseum ngủ gục, tráo xác lúc đang nhốt, đang lái; Bohemian Rhapsody đánh và đâm nhân vật truyện, hoá sói lúc đang bị nhốt.
- [ ] Máy cầm Josuke dùng đủ 4 chiêu, lái xe không tự rơi vực; máy khác biết nhảy qua tường, qua xe. Đo basicSpan (đang lấy theo MUDA!), tỉ lệ thắng với từng nhân vật (xe không giới hạn có thể quá mạnh với Westwood).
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
- [ ] Máy cầm DIO dùng Donut mỗi lần dừng thời gian.
- [ ] Donut lúc đối thủ đang bị nhốt trong tường của Josuke; Jotaro hay DIO khác tự dừng thời gian đúng lúc đang bị đấm. (Quay lưng, sát tường, trên không, trên bục, đang lái xe, Ringo tua sau đó: đã đạt.)
- [ ] Phá Donut: Jotaro (rồi DIO) tự dừng thời gian lúc The World đang bay hay co tay, đánh DIO, rồi thử đánh The World sau lưng mình: hiện DONUT BROKEN!, không mất 50 máu, DIO cử động lại được ngay sau khi hết choáng. Thử cả đòn nhẹ (cú đầu của đấm liên hoàn), và đánh lúc tay đã xuyên qua (vẫn mất máu, không hiện chữ).
- [ ] 5 map, nhất là Super Fly (cột có cần dội lại không) và Cape Canaveral.
- [ ] 📱 Độ mượt lúc dừng thời gian (thêm một lớp vẽ).

## Aura lúc dừng thời gian, nút mới trên trang chỉnh số, 2026-12-25
Đã xem: DIO dừng thời gian với Sale trên CLASSIC; Tắt knockback với MUDA!; Freeze projectile với dao của DIO.
- [ ] Aura lúc Jotaro dừng thời gian, lúc hai người cùng cử động trong thời gian dừng, và lúc vòng sóng đang lan.
- [ ] Tắt knockback với đấm liên hoàn, túm quăng của Westwood, bẫy map, xe máy của Josuke.
- [ ] Freeze projectile với thiên thạch, đá ghim của Sale, tim kính, xe không người lái, đạn Colt.
- [ ] Star Finger, DORA!, Dorarara Rush, cú dựng tường: bản cắt nguyên (không lọc) còn vọng không, có đủ to. Tiếng gõ của Kraft Work, tiếng tua của Mandom cũng vừa bỏ lọc.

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

## Nhạc nền, 2026-12-26
- [ ] Người dùng nghe: nhạc có lấn tiếng đòn không (LOUD trong src/audio/music.js), bài nào nằm sai nhóm menu / battle.
- [ ] 📱 iPhone, Android: nhạc phát sau cú chạm đầu tiên, chỉnh MUSIC có tác dụng, chuyển sang ứng dụng khác thì ngưng, quay lại thì phát tiếp.

## Sửa theo danh sách cần sửa, Star Finger, 2026-12-26
Mới dựng thử, CHƯA chạy trận nào.
- [ ] Star Finger: đã đạt 450 lúc trúng người, trúng Stand, trên 4 map. Còn thử: lúc Cape Canaveral đang xoay. Lưu ý: tấm bục dày 66 giữa Cape Canaveral vẫn chặn (luật là dưới 60 mới xuyên).
- [ ] CLASH đấm liên hoàn, 80 ca đã đạt (kể cả ra lệch nhau 0,1 giây). Còn thử: Stand có giật chỗ lúc bắt đầu, lúc hết; giọng hô khi loạt sau bị dời giờ; Sale vẫn ghim vật bay; Josuke có tường.
- [ ] CLASH lúc dừng thời gian (hai người cùng cử động), lúc map Cape Canaveral xoay. 📱 Độ mượt lúc hai loạt đấm chạm nhau.
- [ ] Nghe bằng tai tiếng CLASH: `clash` (đấm thường chạm nhau, cú cuối hai loạt đấm) và `clash_rush` (từng cú trong loạt) khớp lúc chạm, không có giọng, không bị rè khi kêu dồn, không át tiếng hô.
- [ ] Máy Ringo: Deadeye bắn sớm khi đối thủ có hay đang tung chiêu tầm xa; không bắn non quá nhiều. Đo lại tỉ lệ thắng.
- [ ] Máy Sale: bẫy được thì lùi xa rồi gõ kịp trước khi đối thủ thoát; không bị ghim thì chỉ gõ lúc ở thật xa, không lùi mãi; bị ngắt thì đứng sau viên đạn. Đủ mức khó; đo lại tỉ lệ thắng.

## Máy tách theo khối ai của từng nhân vật, 2026-12-26

- [ ] Đối thủ vẫn né xe máy, thiên thạch, đá treo; không đánh vào True Man's World. (Star Finger, Inhale, đấm liên hoàn, Tap Shot: đã đạt.)

## Tính cách của máy ở mọi mức khó, 2026-12-26
Đã đo: không lỗi trên 5 map, tỉ lệ thắng ở design/can-sua.md. Còn phải xem bằng mắt:
- [ ] Chơi thử với từng máy: Westwood lao vào liên tục, Sale né và nhử, Ringo bình tĩnh đứng nhận đòn, Jotaro chờ phạt, DIO ung dung rồi dồn chiêu khi còn dưới 35% máu, Josuke nhử vào tường.
- [ ] Sale đấu Sale: không còn đứng chờ nhau dưới đá (nhử tối đa 3,5 giây).

## Cú đấm đánh bật vật bay, 2026-12-26
- [ ] Ora Ora Rush, Muda Muda Rush, Dorarara Rush với từng loại: đạn Colt (cả Fan the Hammer, Deadeye), dao, thiên thạch thường và Giant Meteor, đá và Tap Shot của Sale, lưỡi máu, sỏi, tim kính, xe không người lái (không nổ), mảnh tường. Vật bay đi về phía đang đấm (không văng ngược ra sau) với đúng hình, vệt, tốc độ lúc mới bắn (thiên thạch là vệt trắng, tim kính còn lửa, đá Sale thả còn đuôi xanh), chạm đất thì dao cắm, đá vỡ, thiên thạch nổ nhỏ; không ai mất máu.
- [ ] Vật bay từ sau lưng vẫn trúng. Kinetic Barrage của Sale vẫn ghim như cũ.
- [ ] Đang dừng thời gian: đấm vào đạn, dao treo (của đối thủ) thì bật ra một đoạn rồi treo lại, thời gian chạy lại mới văng tiếp; vật còn ở xa nắm đấm thì không bị bật. Dao, đạn của chính mình thì không bị đánh bật. Thử cả lúc cả hai cùng cử động (Jotaro đấm dao DIO vừa ném).
- [ ] ORA!, MUDA!, DORA! đánh bật từng loại vật bay, đấm mọi hướng, nhiều dao một lúc; cú đấm vẫn trúng người đứng sau. Kinetic Punch của Sale vẫn ghim.
- [ ] Ringo tua về lúc vật chưa bị đánh bật: vật bay lại như cũ. Cape Canaveral xoay map, cột Super Fly: không lỗi.
- [ ] Máy: Ringo không bắn vào mặt người đang đấm liên hoàn.
- [ ] Đo lại tỉ lệ thắng các cặp có Ringo, Westwood, DIO, Josuke (kẻ đánh xa yếu đi).
- [ ] Nghe tiếng đánh bật (đang mượn clash_rush): có rè khi bật nhiều dao một lúc không.

## Tiếng chữa lành của Crazy Diamond, 2026-12-26
- [ ] Người dùng nghe: `restore`, `restore_quick` trên design/nghe-tieng.html có đúng là tiếng chữa lành không, chỗ ghép có vấp không.
- [ ] Trong trận: Concrete Wall lúc mảnh bay về, ghép xe máy, xe ghép lại lúc chạm đất, Glass Heart; có bị tiếng đập đất, tiếng máy xe đè mất không.

## Tiếng đất đá vỡ, vật đã gõ tự bắn khi hết giờ, 2026-12-26
- [ ] Người dùng nghe `slam_up`, `rubble_break` (Rubble Lock), `wall_up`, `wall_break` (Concrete Wall) trên design/nghe-tieng.html: có đúng tiếng đất đá không, có lẫn giọng không.
- [ ] Trong trận: Rubble Lock lúc đấm đất và lúc đá rơi vỡ; Concrete Wall lúc dựng, ghép xong, bị đánh, vỡ.
- [ ] Đang gõ dở đúng lúc hết giờ; hết giờ trong lúc dừng thời gian; Ringo tua lại lúc vật sắp hết giờ.

## Chiêu 3 của Josuke, 2026-12-26
- [ ] Người dùng chơi thử trang chỉnh số lâu một lúc xem còn bị đứng không.
- [ ] Sale ghim lưỡi máu của Josuke: sau 3 giây Josuke bắn được sỏi. Ringo tua lại, dừng thời gian giữa hai lần bấm.

## Josuke: đấm liên hoàn vào xe, mảnh tường văng xa, 2026-12-26
- [ ] Người dùng xem: đấm xe lúc nhảy, mảnh đất văng ra rồi bay về; tường ghép lâu hơn trước (0,8 giây thay vì 0,38) có dễ nhốt không (số form trong Concrete Wall).
- [ ] Dựng tường cạnh vực, trên bục, sát mép map; nhảy xe dưới bục thấp; Ringo tua, dừng thời gian lúc mảnh đang bay.

## Giorno Giovanna, 2026-12-26
Đã chạy thử không lỗi (CLASSIC, trình duyệt ẩn): cả 6 chiêu, bấm và giữ nút ở ô 4 bằng phím, dội đòn lúc dừng thời gian, Ringo tua, xe Josuke đâm ếch, xoay map, rễ quật cột Super Fly.
- [ ] Người dùng chơi thử cả bộ chiêu, xem hình và nhịp từng chiêu.
- [ ] 📱 Ô 4 trên điện thoại: bấm nhanh ra Sensory Overload, giữ ra Self Heal, có bị nhầm không (số giữ: TUNE.heal.hold 260 ms).
- [ ] Nghe `useless_punch`, `useless_sense`, `useless_rush`: có đúng giọng MUDA của Giorno không, có lẫn nhạc quá không; `frog_born`, `root_grow` (tạo sinh vật), `self_heal` (hồi máu), `soul_out` (tách hồn): có đúng đoạn người dùng muốn không, `soul_out` có bị chồng với tiếng MUDA không; tiếng mượn ở dội đòn có hợp không.
- [ ] 📱 Root Surge trên điện thoại: hai Giorno cùng thả rễ có còn mượt 60 hình mỗi giây không (rễ mới khoảng 1.700 mảnh vẽ).
- [ ] Tráo xác ở Colosseum lúc có ếch, rễ, linh hồn; ếch rơi vực; rễ trên bục, dốc.
- [ ] Đánh ếch bằng từng đòn: đạn Colt, Deadeye, dao, thiên thạch, Star Finger, Tap Shot, đấm liên hoàn trọn loạt; Sale không ghim được ếch, rễ; Westwood túm qua ếch được.
- [ ] Hai Giorno đấu nhau: ếch của người này dội đòn người kia, không lặp vô tận.
- [ ] Giorno đấm nát ếch bằng USELESS!, Useless Rush, Sensory Overload, trên bục và sát vực; nghe `frog_squash` (đang mượn donut_hit). Rễ héo trên bục di động, lúc Ringo tua, lúc dừng thời gian.
- [ ] Trang chỉnh số: đủ ô của Giorno, đổi số có tác dụng, nút Tầm đánh vẽ đúng.
- [ ] Đo basicSpan (đang để 210 theo ORA!).
- [ ] Đo tỉ lệ thắng nhiều trận hơn: hiện thắng Sale 90–95%, chỉ thắng Westwood 15–18%.
- [ ] Quay GIF 6 chiêu sau khi lên web (tools/quay-chieu.mjs giorno).
