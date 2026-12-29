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
- [ ] Tải thật nhiều link cùng lúc: phần trăm từng file, hai link trùng tên (đã thử bằng máy chủ giả: mỗi lúc 4 file, xếp hàng, huỷ một cái, thử lại cái lỗi đều đúng).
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
- [ ] Sale đấm chéo xuống 30 tới 45 độ: đặt được bẫy, kể cả trên bục; máy Sale không đổi nết.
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
- [ ] CAPE CANAVERAL: Pucci của map bật C-MOON 9 giây, nghỉ 10 giây có vừa không (số `on`, `off`).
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

## Dáng đi của Pucci và C-MOON, 2026-12-27
- [ ] Người dùng xem trên Cape Canaveral: Pucci bước có giống anime không, chân có trượt trên sàn không, lúc dừng và lúc bước qua góc có giật không.

## Aura của Pucci, 2026-12-27
- [ ] 📱 CAPE CANAVERAL: thêm aura có giật máy không, nhất là lúc chia đôi màn hình.

## Tiếng đổi trọng lực ở Cape Canaveral, 2026-12-27
- [ ] Người dùng nghe: Pucci gọi "C-MOON!" lúc C-MOON hiện ra, tiếng nổ rền trúng lúc trọng lực đổi; to nhỏ vừa không.

## Tiếng Love Train ở Philadelphia Seaside, 2026-12-27
- [ ] Người dùng nghe: vách sáng to bắt đầu mọc thì tiếng rền bùng lên, kéo tới lúc vách tắt, không có giọng gọi (người dùng bảo bỏ); to nhỏ vừa không, có lấn tiếng đánh nhau không.

## Love Train: dừng thời gian và người trong khoang, 2026-12-27
- [ ] Người dùng xem: dừng thời gian rồi đánh vào vách, chữ MISFORTUNE! và đòn dồn lại nhìn có rõ không (máy đã thử: chạy đúng).

## Okuyasu Nijimura, 2026-12-27
Máy đã test hết phần luật: từng chiêu, mất tay chân với cả 8 người, tua, dừng thời gian, 9 map, 4 mức khó, trang chỉnh số. Chỗ chờ người dùng quyết: design/can-sua.md. Còn phải nghe, chơi thử:
- [ ] Người dùng chơi thử: Erase Rush có thoát được không, đạn bay thấp ngang chân vẫn trúng có thấy hợp lý không.
- [ ] Người dùng nghe: Erase Rush khớp loạt quẹt, bị cắt thì tắt; Stomp Rush (tiếng hét, cú đấm, loạt giẫm, cú đá) khớp hình, đấm hụt không kêu tiếng giẫm.
- [ ] Người dùng xem: Okuyasu ghì hai tay ngang hông lúc vừa đi vừa lấy đà (lúc đứng, quay trái và phải: đã soát).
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

## Hình Pucci sửa cho đồng bộ, 2026-12-27
- [ ] Cape Canaveral: Pucci và C-MOON của map đi, bước lên tường vẫn đúng dáng với hình mới, tà áo xẻ không vỡ hình, không giật.

## Pucci: Whitesnake và C-MOON, 2026-12-27
Máy đã test hết phần luật 2026-12-28. Còn phải nghe, chơi thử:
- [ ] Người dùng nghe tiếng Whitesnake (đã đo bằng máy: tiếng nào phát lúc nào; CHƯA nghe bằng tai): câu nói có đúng chiêu, có lẫn giọng người khác, to nhỏ, có quá dày không; giọng hô Disc Punch khớp nắm đấm; ba bản đĩa lòi, đĩa trở lại đầu.
- [ ] Người dùng nghe tiếng C-MOON, bản cắt lại từ cmoon 3 (máy đã đo: tiếng nào phát lúc nào; CHƯA nghe bằng tai): `float_air`, `pose_cmoon`, `zero_line`, `usha_rush_hit` (ba bản), `self_back` có lẫn giọng người khác không; `cmoon_walk` có đủ to; `soil_warp` (kim loại) có hợp lúc chờ bẫy không; lúc tiến hoá evolve, moon_call, moon_out chồng nhau có đục không.
- [ ] Người dùng nghe 14 từ: đúng từ với chữ hiện, không cụt đầu cuối, từ cuối dừng ở "kotei"; thả nút giữa chừng rồi đọc lại thì nói tiếp.
- [ ] Whitesnake, C-MOON cầm đĩa: đĩa không che bàn tay (Pucci cầm hai đĩa lúc đứng, đi, nhảy, đấm, tạo dáng, hai hướng: đã soát).
- [ ] Self Inversion: hình thân dưới, aura chỉ nửa dưới, C-MOON tạo dáng sau lưng (phần luật, cả thoát tường của Josuke: đã thử, đúng).
- [ ] 📱 Người dùng chơi thử lái Stand từ xa: giữ lên 0,5 giây thì bay, đẩy xuống là đáp, thả joystick là dừng, bấm nhanh vẫn đổi chiêu (phần luật máy đã thử, đúng).
- [ ] Người dùng chơi thử trọng lực C-MOON: joystick, nhắm, nhảy khi đứng ngang có dễ hiểu không (máy đã thử: 81 trận, 9 map, mọi chiêu của 9 nhân vật ở cả ba mặt, không lỗi).
- [ ] Người dùng chơi thử: Pucci đi vòng tường, trần, tên lửa, joystick qua góc có thuận tay không (máy đã thử: đi vòng được ở 9 map).
- [ ] Rơi lên trời: nhảy qua đầu Pucci đang có C-MOON, đứng ngược đầu ở trần, dưới đồ vật; joystick lúc đứng ngược có thuận tay không; cách quay lại đất có dễ không; mọi map.
- [ ] Chia đôi màn hình lúc C-MOON làm hai người xa nhau: tách và nhập có giật không, màn điện thoại dài, tốc độ khung hình trên điện thoại.
- [ ] Rơi ngang tới tận mép map có làm trận bị dài, khó áp sát không (số `gravity` trong pucci.js).
- [ ] Tạo dáng hai bản, dáng ra chiêu so với design/phac-thao-pucci.html.
- [ ] 📱 Độ mượt khi có Pucci; giữ nút đổi chiêu trên điện thoại.

## Máy Pucci sửa lại, Disc Steal chặt 30 máu, 2026-12-28
- [ ] Người dùng chơi thử: đánh trúng Melting Illusion thì máy có nối Disc Steal hay Heart Pierce ngay không, có quá khó chịu không.
- [ ] Cú chặt 30 máu lúc chưa có đĩa lòi: có mạnh quá so với giật được đĩa (10 máu) không.

## Máy biết đánh Stand, Pucci lái Stand khôn hơn, sửa hướng chiêu khi lái, 2026-12-28
- [ ] Người dùng chơi thử: lái Stand, thả joystick rồi bấm từng ô (nhất là ô 4: bấm Heart Pierce, giữ Pistol), chiêu ra đúng hướng Stand quay mặt.
- [ ] Người dùng lái Stand đấu với máy: máy quay sang đánh Stand khi Stand ở gần, quay lại đánh Pucci khi Pucci ở gần, không đứng phân vân.
- [ ] Đấu với máy cầm Pucci: bớt bị đánh lúc đọc từ chưa; máy C-MOON đấm lộn ngược một lần rồi giữ khoảng cách, có bị quá nhát không.
- [ ] Người dùng chơi thử: bị choáng giữa lúc lái Stand, và giữ nút đổi chiêu lúc choáng (hết choáng mới bật), có thuận tay không.
- [ ] Máy cầm Pucci: đĩa lòi thì chờ phản đòn rồi giật đĩa, có dễ đoán quá không.

## Máy các nhân vật sửa lại, 2026-12-28
- [ ] Người dùng chơi thử: DIO ném Muda Knife lúc mình ở xa, Jotaro chộp Judge lúc mình đang ra đòn, Josuke dựng tường chắn khi mình cầm Ringo hay Westwood.
- [ ] Giorno chữa sau con ếch; Westwood túm được Giorno đang có ếch và Pucci đang chờ phản đòn.

## Câu nói lúc ra chiêu, tiếng kêu lúc bị hạ gục, 2026-12-28
Máy đã test 2026-12-28 (ghi tiếng nào phát lúc nào): từng câu đúng chiêu, Checkmate một lần mỗi lượt dừng, "Toki wa ugokidasu" xong đúng lúc chạy lại, bị choáng thì tắt, bị dừng thì nói tiếp, 9 nhân vật và C-MOON chết kêu một tiếng ở mọi kiểu thua. Còn phải nghe bằng tai:
- [ ] Người dùng nghe từng câu: to nhỏ vừa, đúng giọng. Jotaro (Inhale), DIO (Checkmate, Blink), Josuke (Blood Cutter, Glass Heart, Pebble Shot, Motorcycle Rush), Giorno (Root Surge, Life Giver, Self Heal), Ringo (True Man's World, Deadeye), Okuyasu (Heavy Knuckle, Hand Rush, The Hand!), C-MOON (Self Inversion); DIO và Jotaro lúc hết dừng thời gian.
- [ ] Six Second Rewind: Ringo nói đủ chữ "Mandom", hết tiếng "hoe"; tiếng kim giật lùi giờ mượn `stop_tick`, có hợp không; vặn đồng hồ thì im (chưa có tiếng).
- [ ] Ringo tạo dáng bằng câu mới "Shin no shouri e no michi ni wa... otoko no kachi ga hitsuyou da": giữa câu nghỉ 1,5 giây có thấy bị hụt không.
- [ ] Inhale: tiếng hút gió có át câu nói không.
- [ ] Thắng trận: tạo dáng ngay, người thua kêu hết rồi người thắng mới nói (máy đã đo: không chồng); Ringo thua thì đợi khoảng 4 giây, có thấy lâu không.
- [ ] Tiếng chết của Sale (đoán, lẫn nhạc) và Westwood (dùng lại tiếng hét Guard Toss) có ổn không.

## Tia sáng chiếu xuống lúc Ringo chết, 2026-12-28
Đã chụp trên CLASSIC, CAPE CANAVERAL, BOHEMIAN RHAPSODY: tia sáng hiện đúng khi Ringo gục, kể cả bị đánh văng; người khác gục thì không có. Trên máy tính vẫn đủ 60 khung hình.
- [ ] Người dùng xem: độ sáng, màu, số tia có vừa ý không (hố chông, dừng thời gian, đứng ngang trên tường, chia đôi màn hình: đã soát, đúng chỗ).
- [ ] 📱 Lúc tia sáng hiện, điện thoại tầm trung có tụt khung hình không.

## Phần nền TEAM BATTLE (trận 2 tới 4 người), 2026-12-28
Máy đã soát: 135 trận Versus giống hệt trước khi sửa, 126 trận 3, 4 người không lỗi; đã xem ảnh trên 6 map. Vào từ nút TEAM BATTLE ở menu.
- [ ] Độ mượt 4 người trên điện thoại (`node tools/do-4-nguoi.mjs`): chú ý PHILADELPHIA SEASIDE và COLOSSEUM, hai map nặng nhất khi đo trên máy tính.
- [ ] TEAM BATTLE ở COLOSSEUM, 4 người: lúc tráo xác có kịp nhận ra mình đang ở xác nào không (chữ P1, P2 trên đầu).
- [ ] TEAM BATTLE, chơi cùng máy Josuke hay Giorno: máy tới chữa cho mình có khó chịu không (đã đo: chữa trong 0,7 – 2,4 giây ở cả 4 mức khó).
- [ ] VERSUS với máy Pucci ở COLOSSEUM, PHILADELPHIA SEASIDE: lúc có C-MOON máy còn đứng lâu không (xem design/can-sua.md).
- [ ] Đánh trúng đồng đội khi có người điều khiển: có trúng nhầm nhiều quá không, chữa bằng DORA!, Dorarara Rush, Self Heal có dễ nhằm không.
- [ ] Thanh máu, ô chiêu nhỏ lại (cả VERSUS): còn dễ đọc không, WOLF ở BOHEMIAN RHAPSODY, C-MOON đổi tên Stand, tráo xác ở COLOSSEUM.
- [ ] Chữ P1, P2, COM trên đầu: lúc tua, hai đồng đội đứng chồng nhau (dừng thời gian, C-MOON: đã soát).
- [ ] 📱 Màn chuẩn bị trận và thanh máu nhỏ trên điện thoại.
- [ ] 📱 Độ mượt trận 2 đấu 2 thật trên điện thoại, nhất là CAPE CANAVERAL.

## Hai người cùng dừng thời gian, 2026-12-28
Người dùng chốt: hết giờ của ai thì người đó nói "Toki wa ugokidasu", cả hai đều nói. Đã sửa, máy đã soát lúc nào ai nói (4 cảnh, DIO và Jotaro đủ cặp); CHƯA nghe bằng tai.
- [ ] Người dùng nghe: hai người cùng dừng thời gian (DIO và Jotaro, DIO và DIO, Jotaro và Jotaro), cả hai đều nói; người dừng trước nói xong đúng lúc mình đứng yên. Người thứ hai dừng ngay lúc người thứ nhất đang nói thì câu đó có bị lẫn vào câu hô của người thứ hai không.

## Sửa lỗi sau đợt test 2026-12-28
Máy đã thử lại hết. Còn chơi thử:
- [ ] Người dùng nghe: giữ nút Judge chỉ còn một tiếng Stand hiện ra; bấm nhanh Ora Ora Rush vẫn có tiếng đó.
- [ ] Đấu với máy cầm C-MOON: máy trèo qua đồ vật, xuống tường để đuổi theo mình, không đứng nhìn.

## Ô RANDOM ở màn chọn nhân vật, 2026-12-29
Máy đã thử hết ở VERSUS và TEAM BATTLE: phím, chơi lại, RESTART, CHANGE STAGE; chạm, vuốt bằng cảm ứng giả lập (VERSUS). Không lỗi.
- [ ] 📱 Chạm, vuốt tới ô RANDOM trên điện thoại.

## Bộ chiêu mới của Sale, 2026-12-29
Máy đã test 2026-12-29: Dead Stop với mọi chiêu của 9 nhân vật; đá ở các map; dừng và tua thời gian; phím thật; TEAM BATTLE; máy ở 4 mức khó; trang chỉnh số. Còn:
- [ ] Người dùng chơi thử bộ chiêu mới: nhất là giữ ô 4 ra Rubble Lock (vừa sửa lỗi), Release lúc choáng.
- [ ] Người dùng chơi thử: Dead Stop chặn trọn Checkmate, Fan the Hammer, Pistol; máy Sale bắn Tap Shot sớm lúc mình áp sát. (Máy đã test.)
- [ ] Người dùng nghe: bốn tiếng đang dùng lại (dead_stop, stop_catch, stone_throw, stone_pin).
- [ ] 📱 Bấm và giữ ô 2, ô 4 trên điện thoại.

## Dạy máy đỡ đạn, Sale Release lúc choáng, Ringo tua khi bắn trượt, 2026-12-29
Máy đã test: đỡ được đạn Ringo ở NORMAL, HARD, EXPERT; máy Ringo dừng tua đúng giới hạn; không lỗi.
- [ ] Người dùng chơi thử: cầm Ringo bắn máy, máy đấm đỡ đạn có tự nhiên không; máy cầm Ringo tua lúc bắn trượt có hợp lý không.

## Dội đòn của Giorno, 2026-12-29
Máy đã thử với DIO, Jotaro: trong lúc dừng không mất máu, hết dừng mới trúng đủ.
- [ ] Người dùng xem: đánh vào ếch, rễ không còn chùm sáng xanh, chữ REFLECTED!; lúc dừng thời gian thì không có gì xảy ra tới khi chạy lại.

## Giorno làm lại: Piranha Toss, Tree of Life, Cold Blood, 2026-12-29
Máy đã thử trên CLASSIC: cá trúng gặm đủ 25 máu; cá đang bay, đang giãy, đang bám đều dội đòn (nạn nhân tự đấm ra và đòn của Giorno thì không); cây hất người đứng sát 20 máu, hất Giorno lên khoảng 510; rắn bò tới, cắn lại mỗi 2 giây (đứng yên thì mất 60 máu trong 11 giây); hồi riêng ở ô 1. Đã chụp ảnh trong trận.
- [x] Máy đã thử: cá ném trượt; cây chặn đạn Ringo, dao DIO; rắn bị nhảy né.
- [ ] Rắn tới mép vực: chưa thử riêng.
- [x] Hồi riêng ở ô 2, ô 3, và chiều ngược lại (bấm xong rồi giữ).
- [x] Máy đấu máy 81 trận trên mọi map, cả đấu đội: không lỗi. Dừng thời gian, Ringo tua, trọng lực C-MOON: thử riêng, đúng.
- [ ] Người dùng xem bằng mắt ở Super Fly, Bohemian Rhapsody, Philadelphia Seaside, Cape Canaveral.
- [ ] Chụp dáng Giorno, Gold Experience và ba con vật trong trận, so với phác thảo đã duyệt.
- [ ] Đo tỉ lệ thắng: đích khoảng 40% với Jotaro, DIO. Lo nhất: rắn cắn được tới 5 lần là 75 máu.
- [ ] 📱 Độ mượt trên điện thoại khi có nhiều sinh vật cùng lúc.
- [ ] Người dùng nghe: các tiếng mới đang mượn tiếng cũ.

## Ô chiêu cắt chéo, 2026-12-29
Đã chụp trong game trên máy tính: ô 1, 2, 3 của Giorno, ô 2 của Sale hiện đúng hai mức hồi.
- [ ] 📱 Người dùng xem trên điện thoại: nửa ô có đủ to để nhìn ra lúc đang đánh không.
