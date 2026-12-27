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

## Tiếng cắt nguyên bản, 2026-12-25
- [ ] Star Finger, DORA!, Dorarara Rush, cú dựng tường: bản cắt nguyên (không lọc) còn vọng không, có đủ to. Tiếng gõ của Kraft Work, tiếng tua của Mandom cũng vừa bỏ lọc.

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
- [ ] Người dùng xem: bị đánh văng vào Concrete Wall thì tường nứt ở chỗ bị đập (máy đã soát: có nứt).

## Xe Josuke đâm cột Super Fly, Self Heal bị ngắt, 2026-12-26
- [ ] Người dùng xem: lái xe qua chân cột, 2 giây sau xe thép lao ngược lại; Giorno đang Self Heal bị đánh thì hiện số máu đã hồi.

## Release lúc choáng, đấm người bị nhốt, 2026-12-26
- [ ] Người dùng chơi thử: Sale đang bị đánh thì bấm Release có ra đều không; Josuke đấm người bị nhốt thì tường sụp tại chỗ, người bay đi.

## Xe Josuke đâm rễ của Giorno, 2026-12-26
- [ ] Người dùng chơi thử: lái xe hay thả xe vào rễ, ếch của Giorno thì xe nổ, Josuke bị đánh bay ngược lại.

## Map CAIRO BRIDGE và luật vật đặc, 2026-12-26
- [ ] 📱 Độ mượt lúc 150 con dao cùng rơi, và cỡ nhân vật trên CAIRO BRIDGE khi hai người ở hai đầu cầu.

## Hai lỗi trên Trello, sửa lại 2026-12-27
- [ ] Bohemian Rhapsody: chân dê mẹ, dê con thong thả lúc đi dạo lẫn lúc đuổi sói; dê mẹ vẫn cắt, dê con vẫn húc.

## Judge, Muda Knife, Donut nói trước, 2026-12-26
- [ ] 📱 Nút cảm ứng: giữ và bấm nhanh ô 1 của Jotaro, ô 2 của DIO có bị nhầm không (bằng phím thì đã thử, đúng cả hai người).
- [ ] Người dùng nghe: Giorno gọi Gold Experience ở Root Surge, Life Giver, Self Heal; USELESS!, Useless Rush, Sensory Overload vẫn chỉ hô MUDA.
- [ ] Người dùng nghe: Judge (đấm liên hoàn, câu nói, cú đấm mạnh), Muda Knife (hô, trúng), Donut (câu nói, đấm, nổ), Inhale; có đúng đoạn, đúng lúc không. Claude chọn đoạn bằng cách soi phổ, chưa nghe.

## Map DIO'S CASTLE, 2026-12-27
- [ ] 📱 DIO'S CASTLE: vào trận không bị chờ lâu, lửa cháy và lúc camera lùi xa không giật.
- [ ] 📱 Màn chọn map giờ xếp 5 ô một hàng: chạm đúng ô, chữ đọc được trên điện thoại.

## Map PHILADELPHIA SEASIDE, 2026-12-26
Phần luật, máy và hình đã thử hết 2026-12-27. Còn lại cần điện thoại thật:
- [ ] 📱 PHILADELPHIA SEASIDE: hai người đứng ở hai góc map thì phần dưới là biển, không trống, không giật.
- [ ] 📱 PHILADELPHIA SEASIDE: nước vẽ mới hiện đủ, vào trận không bị chờ lâu.
- [ ] 📱 PHILADELPHIA SEASIDE: dải vách sáng dài sau chân ngựa không làm giật máy.
- [ ] 📱 Độ mượt lúc khoang đang dựng và Gyro đang chạy.

## Bốn map nới ra 4800, 2026-12-27
Phần luật, chỗ đứng, máy đã thử hết 2026-12-27. Còn phải chơi:
- [ ] CAPE CANAVERAL: người chơi thấy map xoay có quá thưa hay quá dày không (số `speed`; đo được: xoay ở giây 13, 23, 55, 65, 96, 107, 138, 148).
- [ ] CAPE CANAVERAL chia đôi màn hình: chơi thật xem có rối mắt không, tách nhập có nhiều quá không.
- [ ] 📱 Độ mượt lúc đang chia đôi màn hình (cảnh vẽ hai lần).
- [ ] Mọi map rộng 4800 và khoảng cách vào trận gấp đôi: chơi thật xem người đánh gần có quá khó áp sát Ringo, Westwood không (tỉ lệ thắng mới ở design/can-sua.md).
- [ ] 📱 Độ mượt và thời gian vào trận của bốn map trên điện thoại tầm trung.

## Đập vào mép màn hình, 2026-12-27
- [ ] Đập tường hay mép màn hình: dính nửa giây rồi rơi; xem đối thủ đánh tiếp người đang dính có quá dễ không (số stickWall ở Luật chung).
- [ ] Sau cú đập: lúc rơi xuống camera chạy lại có êm mắt không (số CAM_SLOW, CAM_SLOW_MS trong GameScene.js).
- [ ] Xem có đập mép màn hình quá nhiều hay quá ít không (số edgeSpeed ở Luật chung, 99 là tắt).

## Tiếng Kraft Work, Giorno, DIO chiêu 4 rồi 3, 2026-12-27
Máy đã soi phổ, chưa ai nghe bằng tai.
- [ ] Giorno, Useless Rush trúng: loạt đấm nghe nặng, đã tai, không còn như gió; cú cuối trầm và to; trượt thì chỉ có giọng hô. USELESS! trúng cũng kêu tiếng nặng đó.
- [ ] Sale: tiếng gọi đúng là "Kraft Work!", không cụt đầu cuối; kêu lúc bắt đầu Kinetic Barrage và Release, không lấn tiếng búng tay.
- [ ] DIO: dừng thời gian rồi bấm chiêu 3 ngay: hô hết "Toki yo tomare" mới nói câu Donut, The World bay ra đúng lúc, đấm kịp trước khi hết dừng. Bấm muộn (sau khi hô xong) thì như cũ.

## Map AIR SUPPLENA ISLAND, 2026-12-27
Phần luật, chỗ đứng, tỉ lệ thắng đã thử hết 2026-12-27.
- [ ] Tự chơi với máy: máy đợi ở mép có hợp lý không, có đứng lì quá lâu không.
- [ ] 📱 Độ mượt và độ nét trên điện thoại tầm trung.

## Jotaro hô Star Platinum!, 2026-12-27
- [ ] Người dùng nghe: giữ nút 1 (Judge) và chiêu 4 (Star Platinum: The World) thì Jotaro hô "Star Platinum!" lúc lấy đà; đúng câu không (Claude chọn đoạn bằng cách soi phổ), to nhỏ vừa không, có bị tiếng dừng thời gian hay loạt đấm Judge lấn không.
- [ ] Judge: đang nghe HAI tiếng Stand hiện ra (lỗi, ghi ở design/can-sua.md), sửa xong thì thử lại. Chiêu 4 đã đúng một tiếng.

## Dáng đi của Pucci và C-MOON, 2026-12-27
- [ ] Người dùng xem trên Cape Canaveral: Pucci bước có giống anime không, chân có trượt trên sàn không, lúc dừng và lúc bước qua góc có giật không.

## Aura của Pucci, 2026-12-27
- [ ] 📱 CAPE CANAVERAL: thêm aura có giật máy không, nhất là lúc chia đôi màn hình.

## Tiếng đổi trọng lực ở Cape Canaveral, 2026-12-27
- [ ] Người dùng nghe: Pucci gọi "C-MOON!" lúc sắp bước lên mặt kế, tiếng nổ rền trúng lúc map xoay; to nhỏ vừa không.

## Tiếng Love Train ở Philadelphia Seaside, 2026-12-27
- [ ] Người dùng nghe: vách sáng to bắt đầu mọc thì tiếng rền bùng lên, kéo tới lúc vách tắt, không có giọng gọi (người dùng bảo bỏ); to nhỏ vừa không, có lấn tiếng đánh nhau không.

## Love Train: dừng thời gian và người trong khoang, 2026-12-27
- [ ] Người dùng xem: dừng thời gian rồi đánh vào vách, chữ MISFORTUNE! và đòn dồn lại nhìn có rõ không (máy đã thử: chạy đúng).

## Okuyasu Nijimura, 2026-12-27
Máy đã test hết phần luật: từng chiêu, mất tay chân với cả 8 người, tua, dừng thời gian, 9 map, 4 mức khó, trang chỉnh số. Chỗ chờ người dùng quyết: design/can-sua.md. Còn phải nghe, chơi thử:
- [ ] Người dùng chơi thử: Erase Rush có thoát được không, đạn bay thấp ngang chân vẫn trúng có thấy hợp lý không.
- [ ] Người dùng nghe: Erase Rush khớp loạt quẹt, bị cắt thì tắt; Stomp Rush (tiếng hét, cú đấm, loạt giẫm, cú đá) khớp hình, đấm hụt không kêu tiếng giẫm.
- [ ] Người dùng xem: Erase, Erase Rush, Space Pull, Teleport giờ Okuyasu ghì hai tay ngang hông, không giơ tay theo The Hand (đã soát hình lúc quay phải); xem thêm lúc quay trái, lúc vừa đi vừa lấy đà.
- [ ] Người dùng nghe: tiếng mượn tạm (quẹt, giẫm, mất tay, mọc lại) có hợp không.
- [ ] 📱 60 hình mỗi giây lúc quẹt, lúc Space Pull, Teleport, lúc map có nhiều hố, lúc cả hai có aura.
- [ ] 📱 Ô 1, ô 3 trên điện thoại: bấm và giữ có bị nhầm không.

## Vùng trúng khớp với hình, 2026-12-27
- [ ] Người dùng chơi thử: đạn bay thấp ngang chân giờ lọt qua loạt đấm dễ hơn, có thấy hợp lý không.

## Inhale làm choáng, 2026-12-27
Máy đã đo: đối thủ đứng im thì Ora Ora Rush, Star Finger, Judge nối đều trúng; họ chạy và nhảy ra thì chỉ Star Finger trúng.
- [ ] Người dùng chơi thử: có quá mạnh không.

## Thiên thạch giữ hình vệt sáng, 2026-12-27
- [ ] 📱 Release nhiều viên trúng cùng lúc có giật không (5 viên cùng trúng: cả trận khựng nửa giây).

## Hồi chiêu của hai chiêu chung nút, 2026-12-27
- [ ] Số hồi người dùng đã duyệt 2026-12-27: Muda Knife 14 giây, Self Heal 15 giây, Teleport 6 giây. Máy cầm DIO, Giorno, Okuyasu chưa đo lại tỉ lệ thắng.

## Tạo dáng, 2026-12-27
- [ ] Người dùng xem: thắng lúc đang lái xe máy thì xe dừng hẳn, tháo rời, Josuke xuống đất rồi tạo dáng (Claude tự chọn cách này).
- [ ] 📱 60 hình mỗi giây lúc cả hai cùng tạo dáng có aura.
- [ ] Câu nói lúc tạo dáng: cả 8 nhân vật đứng yên 3 giây thì nói đúng câu của mình, độ to vừa; bấm phím hay bị đánh giữa câu thì tắt ngay; đứng yên lại 3 giây thì nói lại từ đầu.
- [ ] Câu nói lúc thắng trận: có nghe rõ, không bị cắt; chọn trận mới hay về menu giữa câu thì tắt. Ringo chỉ có câu nói, không lẫn đoạn nhạc phía sau.

## Sửa máy, 2026-12-27
Đã đo bằng máy đấu máy (hơn 4.200 trận, 9 map, không lỗi). Còn phải xem bằng mắt:
- [ ] Chơi với máy DIO, chạy thật xa lúc nó dừng thời gian: nó phải chạy lại rồi Donut, đấm hay ném dao, không đứng im. Bản thật có thêm câu hô nên Donut ra muộn hơn bản đo.
- [ ] Máy DIO hô Muda Knife: chỉ khi ở xa hay lúc mình đang hở.
- [ ] Máy Sale, DIO, Josuke bước vào rồi mới đấm liên hoàn: trông tự nhiên, không đấm vào khoảng không.
