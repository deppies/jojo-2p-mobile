# Map

Tách từ CLAUDE.md. Ghi chú wiki, ảnh gốc: design/ghi-chu/.

## Ý tưởng 5 map của bản 1.0 (người dùng chốt 2026-12-20)
  - Cape Canaveral: Pucci đi trên map; lúc C-MOON hiện ra thì mọi người rơi ngang ra xa Pucci (đổi 2026-12-28, trước đó là map xoay). Chỉ đổi trọng lực, không gây sát thương.
  - Colosseum: Chariot Requiem tráo xác, máu đi theo cơ thể, Stand và chiêu đi theo người chơi, tráo tới khi Requiem biến mất.
  - Cầu trên sông Nile (trận cuối Jotaro và DIO): có lúc dừng thời gian, cả hai đứng yên; dao ném ngẫu nhiên bay một chút rồi khựng, hết dừng thì bay tiếp. Không có xe lu.
  - Super Fly: cột điện giữa map nhốt một người tới khi người khác vào thay, đánh vào cột thì đòn dội lại, như truyện; cảnh xung quanh giống nguyên tác.
  - Bohemian Rhapsody (thị trấn Weather Report gặp Van Gogh): vào tầm chân dung Van Gogh thì tự nhặt súng dưới đất bắn mình 2 phát; chạm Pinocchio thì bị mũi dài ra đâm;
    gần đàn dê thì hoá sói và bị chúng đuổi đánh; nhân vật khác chỉ đi ở nền, không có tác dụng.

## Cape Canaveral (đã làm)
- Cape Canaveral: cảnh ở src/stages/canaveral.js, cơ chế ở src/stages/cmoon.js (số liệu TẠM ở đầu file, người dùng chơi thử rồi chỉnh).
  Pucci của map đi qua đi lại trên sân, 170 px/giây. Cứ 10 giây thì C-MOON hiện ra, giơ tay 0,9 giây (KHÔNG hiện chữ hay mũi tên báo trước), rồi 9 giây ai cũng rơi ra xa Pucci và đứng ngang trên mặt bên đồ vật, mép map. Map và camera không xoay. Có người chơi Pucci thì Pucci của map không ra.
  Dáng đi (chỉ để nhìn): `walkPose`, `legAt`, `moonPose` trong cmoon.js, ảnh gốc ghi ở design/ghi-chu/canaveral.md. Đổi độ dài bước thì đổi luôn STRIDE, không thì chân trượt trên sàn.
  Không gây sát thương, đánh vào Pucci không có tác dụng.
  Địa hình là ĐỒ VẬT trong cảnh (người dùng chọn, không dùng bục trơn): PROPS trong canaveral.js (quầy vé, bồn cây, tàu Explorer, dù, ban công, cục điều hoà, biển MOON CAFE, hộp chảo thu, xe thang, sàn ngắm cảnh trên cột, tên lửa, máy bay T-38, vệ tinh, bảng tên, biểu ngữ, giàn đèn; người dùng không thích thùng hàng).
  Mỗi đồ là hình chữ nhật [x, y, rộng, cao], mặt trên là bục; đồ dày hơn 60 thì đứng ngang được ở hai mặt bên lúc có C-MOON. Nhảy cao tối đa khoảng 230 (với mép thêm 70): đặt đồ mới thì hai bậc cách nhau không quá 220, tốt nhất dưới 190, theo hướng của mặt đang làm sàn.
  Chiêu mới nhớ toạ độ thì xem mục C-MOON ở dưới. Map hình hộp khai báo bằng def.box.

## Super Fly (đã làm)
- Cảnh ở src/stages/superfly.js. Cơ chế: src/stages/towerman.js (Toyohiro, hoá thép), towerecho.js (dội đòn), src/steel.js (hình hoá thép). Số liệu TẠM ở đầu mỗi file. Ghi chú đối chiếu: design/ghi-chu/superfly.md. Chỗ đứng: ba sàn trong cột (450, 265, 80), sáu tảng đá (`ROCKS`, đỉnh 514 tới 580), hai vách đất ở hai mép sân (505). Rộng 4800, cột ở x = 2400.
- Đầu cột 2 tầng nhánh ngắn, không có dây (người dùng chọn).
- Toyohiro (người dùng chọn luật): đứng chờ ở chân cột; có người chơi trong cột thì trèo dần lên (tổng khoảng 10 giây); cột trống thì đứng nguyên tại chỗ, có người vào lại trèo tiếp từ đó. Ra vào lúc này tự do.
  Tới sàn trên cùng thì bắn dây xuống tảng đá cách cột 890, đu ra, ngồi trên tảng đá đó (`PERCH` trong towerman.js), 15 giây sau đi bộ về và chu kỳ lặp lại. Đánh hắn không có tác dụng. Đứng im thì đứng thẳng, không ngồi xổm.
- Hoá thép: từ lúc hắn ra được tới lúc hắn về, ai rời cột SAU CÙNG thì hoá thép từng bộ phận từ chân lên đầu trong 5 giây, chậm dần, kín cả người thì chết.
  Có người vào cột (đối thủ vào thay, hoặc chính người đó quay lại) thì thép tan. KHÔNG có thanh thép mọc ra níu người. Toyohiro đang về mà có người hoá thép thì đứng lại xem, không cứu.
- Dội đòn: đánh vào hai chân cột hay ba mặt sàn trong cột (cả từ trên xuống lẫn từ dưới lên) thì như đánh vào vật cản; 2 giây sau cột tạo bản sao của đòn rồi phóng ngược theo đúng đường đòn đã tới, KHÔNG nhắm người đánh; ai đứng trên đường đó đều trúng. KHÔNG hiện dấu báo trước (người dùng chọn).
  Đạn, thiên thạch chạm cột thì vỡ, biến mất; bản sao cùng cỡ, cùng sát thương bay ra. Bản sao chạm cột nữa thì lại dội, tối đa 3 lần. Đòn tay đánh hụt đối thủ mà trúng chân cột: cánh tay thép thò ra đánh lại (Boot Kick thì là cẳng chân đi bốt, Guard Toss và Deadlock thì hai tay), ít nhất 6 sát thương.
  CHƯA LÀM (chưa nhân vật nào có): Stand đấm liên hoàn vào cột thì 2 giây sau hiện loạt cánh tay đấm liên hoàn theo hướng ngược lại. Làm nhân vật có đòn này thì phải làm luôn.
  Không dội: đá Rubble Lock, vật đang bị ghim hay đang rơi, cú túm của Ringo.
  Kinetic Punch của Sale dội như đòn tay (cánh tay thép đấm lại 10); đấm xuống mặt sàn trong cột thì vừa đặt bẫy vừa bị dội. Kinetic Barrage đánh vào cột: 2 giây sau năm cánh tay thép đấm liên hoàn lại 2 giây, cú cuối hất văng (kiểu barrage trong ARM).
- Thêm hay sửa chiêu thì phải soát phần dội đòn (người dùng yêu cầu), trong src/stages/towerecho.js:
  - Vật bay tạo bằng spawnProjectile thì tự dội. Vật có thuộc tính riêng cần giữ (loại mới, cỡ, hiệu ứng) thì thêm tên vào COPY; chỉ thêm dữ liệu thuần, không thêm hàm hay nhân vật.
  - Đòn tay hay đòn của Stand: tipOf phải trả về đúng đầu mút của đòn; thêm kiểu vào ARM, chọn kiểu trong catchBlows, vẽ bản sao bằng thép trong drawArm (đủ lấy đà, đánh, thu về). Đòn không đặt f.attack (như cú túm của Ringo) thì catchBlows không thấy, phải nối riêng.
  - Đấm liên hoàn: loạt cánh tay đấm liên hoàn theo hướng ngược lại.
  - Đòn kiểu khác (tia, sóng, vùng nổ, bẫy...) không đi qua hai đường trên thì phải viết thêm; đòn nào không nên dội thì hỏi người dùng.
  - Thử: đánh vào chân cột và mặt sàn, đợi 2 giây, bản sao ra đúng hướng và trúng được cả người đánh.
- def.gimmick.focusY: lúc Toyohiro bắn dây thì camera lùi ra cho thấy.

## Colosseum (đã làm)
- Cảnh ở src/stages/colosseum.js, ghi chú đối chiếu: design/ghi-chu/colosseum.md. Theo toàn cảnh lòng đấu trường ban đêm của anime tập 33.
- Chỗ đứng: hai bậc khán đài bên trái (430, 535), một bậc bên phải trước cổng song sắt (520), hai tường gạch (468, 455), dãy vòm hai tầng ở giữa (458, 276); thêm lúc nới ra 4800: tường chống xiên vỡ thành ba bậc (452, 520, 582), bệ tường thấp (548), khối nhà mái dốc (440, 290), phiến đá đổ (596, 566), cổng vòm bít gạch (300, hai vai 452). Requiem hiện cách chỗ giữa hai người chơi không quá `near`.
- Cơ chế ở src/stages/requiem.js, số liệu ở đầu file. Người dùng đã chọn: hiện sau 10 giây; ngủ gục 4 giây (cả hai miễn đòn); tráo MỘT lần, giữ tới khi nó biến mất; KHÔNG có cách đuổi sớm, đánh nó không tác dụng; từ lúc trồi lên tới lúc chìm hẳn khoảng 45 giây.
- Trận 3, 4 người: tráo ngẫu nhiên, không ai giữ xác mình (`shuffle`, `homeward` trong requiem.js; `GameScene.soulSwap`). Luật đầy đủ: design/chi-tiet/team-battle.md.
- Tự đặt TẠM, chờ người dùng chỉnh: trồi lên 1,3 giây, đi 24 px/giây (đi ngay từ lúc trồi lên, không chờ tráo xong: người dùng chọn), chìm 1,5 giây; lúc trả xác không phải ngủ lần nữa.
- Mỗi trận Requiem chỉ hiện MỘT lần (người dùng chọn). Cảnh kết 3,65 giây (src/stages/timeerase.js, người dùng chốt thứ tự): màn hình xoẹt hai cái trong 0,76 giây như lúc xoá thời gian trong anime (src/timeskip.js: hình bị xé dải lệch ngang, tách màu, vệt quét ngang qua); giữa cái thứ hai máy quay cắt thẳng tới gần, Diavolo đã đứng cạnh Requiem; King Crimson đập vỡ quả cầu ánh sáng sau lưng CHÍNH Diavolo (2,1 giây); vỡ rồi Requiem mới tan thành đốm sáng, hai linh hồn bay về. Xoẹt thêm một cái thì Diavolo biến mất. Chỉ xoẹt, KHÔNG có khoảng trống xoá thời gian. Trong cảnh hai người chơi đứng yên, miễn đòn; máy quay tiến sát (gimmick.camera). gimmick.skip trả về { k, step, front } là cả màn hình xoẹt.
- Đổi xác là Fighter.swapBody: theo cơ thể có hình dáng, máu, vị trí, đà, choáng, miễn đòn; theo linh hồn có Stand, bộ chiêu, hồi chiêu, guard, dấu tam giác. Fighter thêm trường gì thuộc về CƠ THỂ thì phải thêm vào đó.
- Hệ quả: đánh đối thủ lúc đang tráo là đánh vào xác của chính mình, trả xác thì nhận lại số máu đó; hạ được luôn thì vẫn thắng. Máy CHƯA tính tới điều này, vẫn đánh như thường.
- Ngủ: f.mods.sleep = 'limp' (oặt người) rồi 'wake' (gượng dậy, Fighter.getUp).

## Bohemian Rhapsody (đã làm, chờ người dùng duyệt)
- Cảnh ở src/stages/bohemian.js, ghi chú đối chiếu: design/ghi-chu/bohemian.md. Theo phố trong anime tập 26, ban ngày.
- Chỗ đứng: mái hiên và nóc tiệm sô cô la (465, 270), thùng rác (566), thang thoát hiểm trong ngõ (392), nóc tiệm sách (300), nóc xe cảnh sát (562), cần đèn giao thông (412), gờ xanh và nóc tiệm TV (452, 258), hiên và ban công tiệm bên phải (500, 318). Khu này nằm giữa map, trong mã giữ toạ độ riêng rồi dịch sang phải `OLD` = 1200.
  Hai dãy phố hai đầu tự nghĩ thêm: mái đèn và nóc rạp CINEMA (440, 230), thùng rác (566), hiên và nóc tiệm RECORDS (470, 290), ghế dưới cây cọ (590), nóc taxi (562), nóc quán DINER (420), hiên và ban công HOTEL (480, 290).
- Cơ chế ở src/stages/fables.js (mọi số liệu TẠM ở đầu file). Ba nhóm THAY PHIÊN nhau chui ra từ cuốn sách mở trên đất, mỗi nhóm ở lại 18–20 giây, nghỉ 5 giây. Người dùng đã chọn luật:
  - Van Gogh đi quanh map, thỉnh thoảng dừng. Ai CHẠM vào thì nhặt súng dưới đất tự bắn 2 phát vào đầu là CHẾT, bất kể còn bao nhiêu máu (phát đầu mất nửa số máu đang có, phát hai chết; Ringo chỉ thoát được nếu tua trước phát hai).
    Bùa chạy chậm: phát đầu ở giây 5, phát hai ở giây 9,5. Trong lúc đó VẪN đi, nhảy, ra chiêu bình thường (người dùng chọn): chỉ một tay bị giữ để cầm súng, tay kia đánh; hạ Van Gogh kịp thì thoát.
  - Chạm Pinocchio thì mũi bắn dài ra đâm (16), đẩy lùi, KHÔNG đỡ được.
  - Tới gần Dê mẹ (210 px) thì hoá cả con sói, chỉ di chuyển (vẫn nhảy được) và cắn (9). Dê mẹ đuổi cắt kéo (14), dê con húc (4).
  - Mỗi nhân vật có 50 máu (kể cả từng dê con), thanh máu nhỏ trên đầu; đánh HẾT MÁU thì nó chết và bùa tan ngay. Một đòn trừ máu một lần, theo sát thương của đòn (đòn không có sát thương tính 10); trúng đòn thì khựng 0,32 giây, đang lấy đà thì hỏng đòn.
  - Đi chậm (người dùng chê bản đầu quá nhanh): Van Gogh 45, Pinocchio 60, đàn dê 35 px/giây; đuổi sói 190 và 225. Nhịp chân phải khớp quãng đường.
  - Các nhân vật khác chỉ đi ở nền, không tác dụng: src/stages/parade.js, vẫn đi cả khi tắt cơ chế.
- Tự đặt, chờ người dùng xem: sách mở, dấu ! đỏ trên đầu; mỗi lượt chỉ một người hoá sói (ai tới gần trước); phải hạ Dê mẹ thì sói mới trở lại thành người, dê con chết riêng từng con; người dính bùa vẫn bị đối thủ đánh; Van Gogh đứng co rúm tại chỗ lúc có người dính.
- Hình: src/figures/stick/vangogh.js, pinocchio.js, beasts.js (dê, sói: vẽ bốn chân, không dùng ragdoll), fablecast.js (nhân vật nền); động tác ở src/stages/fabledraw.js. Xem ở design/thu-bohemian.html?row=0 tới 3.
- Móc nối trong trận: f.mods.wolf (bỏ chiêu), f.wolf (vẽ thành sói), f.mods.lean / low / hand { x, y, arm } / face (cúi, khuỵu gối, giữ một tay, giữ hướng mặt; tay bị giữ thì gunArm và cú đấm tự đổi sang tay kia); Kinetic Punch trúng nhân vật của map thì không đặt bẫy (struck); advise trả về must (máy phải tránh), hit (hướng để máy đánh nhân vật của map).
- Chiêu mới: đạn tạo bằng spawnProjectile tự giết được nhân vật của map; đòn tay hay đòn Stand kiểu mới phải thêm vào strikes() trong fables.js.

## Cầu trên sông Nile (đã làm, chờ người dùng chơi thử)
- Cảnh ở src/stages/cairo.js. Rộng 4800 (mọi map, kể cả CLASSIC, đều rộng 4800 từ 2026-12-27). Người dùng bỏ hết xe 2026-12-26, "làm giống gốc": cầu phẳng, chỉ có mặt đường, lan can, đèn lồng sáu cạnh, trụ tháp đá ở hai đầu; KHÔNG có chỗ đứng cao.
- Map dài quá 4096 (cỡ ảnh nhiều điện thoại nhận được) thì khai báo cuts: [x], cảnh gần cắt làm hai ảnh; chọn x ở chỗ trống, không có quầng sáng. Hai người ở hai đầu cầu thì máy quay lùi tới khi thấy cả cầu.
- Ghi chú đối chiếu: design/ghi-chu/cau-nile.md. Người dùng đã chốt 2026-12-26:
  - Cảnh theo ANIME tập 48 (đổi 2026-12-26, trước đó theo All-Star Battle R): trời nâu xám, trăng trắng xanh, mây rách tím và ô liu, đèn lồng sáu cạnh, chỉ vài đèn có bướm đêm (người dùng yêu cầu), không có đám cháy.
  - Mặt cầu phẳng, không có chỗ đứng cao. Không rơi xuống sông được.
  - Thời gian tự dừng, dao tự hiện ra rơi từ trên trời; không thấy DIO hay ai ném. Không báo trước lúc sắp dừng.
  - Lúc map dừng thời gian, ai có chiêu dừng thời gian đã hồi thì bấm được để cử động, tốn lượt hồi như thường. Được đủ thời gian của chiêu: map hết dừng thì đối thủ vẫn bị dừng tiếp, dao vẫn treo.
  - Tên trong game: CAIRO BRIDGE. Map dừng 2 giây, cách nhau ngẫu nhiên 15–35 giây. Hình như chiêu của người chơi: sóng đảo màu, cảnh xanh xám, vệt khí.
  - Mỗi cụm khoảng 30 dao, mỗi con 3–5 sát thương, ở chỗ bất kỳ trên cầu (không nhắm người chơi), treo ngay trên đầu, hết dừng là rơi trúng gần như lập tức. Dao cắm xuống mặt cầu.
  - Thả NHIỀU cụm một lần (người dùng chọn 2026-12-26 vì cầu dài gấp đôi): 5 cụm, mỗi cụm 30 dao rộng 200 (số 5 đặt tạm). Độ cao treo tính từ MẶT CẦU. Sóng đảo màu bung ra từ giữa cầu.
- Tự đặt theo luật sẵn có, đã báo người dùng: dao đang treo không gây sát thương, ai còn cử động thì đấm văng được; người chơi tự dừng thời gian thì đồng hồ map đứng; Ringo tua được cả dao và đồng hồ map; máy có chiêu dừng thời gian biết bấm lúc map dừng, máy nào cũng biết chạy khỏi cụm dao; tắt GIMMICKS thì chỉ còn cảnh; dùng lại tiếng sẵn có, không giọng hô.

- Mã: src/stages/kniferain.js (số ở khối TUNE đầu file). Tới giờ thì đặt s.due, stepStop trong src/timestop.js dừng thời gian (scene.stop.map), sóng xong gọi gimmick.rain thả dao.
  Dao là vật bay thường có rain: true, nên đấm văng, ghim, tua dùng luật sẵn có; Sale ghim được thì dao thành của Sale. Dao trúng ai cũng được: chủ trên giấy tờ là người đứng xa dao hơn (rainOwner).

## Bờ biển Philadelphia (đã duyệt cảnh và hình 2026-12-26; cơ chế đã làm, chờ chơi thử)
- Trận Gyro đấu Funny Valentine. Ghi chú đối chiếu: design/ghi-chu/philadelphia.md. Người dùng đã chốt 2026-12-26:
  - Màu theo manga: trời cam, đất nâu vàng, nước xanh nhạt bọt trắng.
  - Cơ chế chính: vách sáng Love Train (luật ở dưới).
  - Nước chỉ là cảnh, không tác dụng lên người chơi. Mặt đất phẳng, không có chỗ đứng cao.
  - Thêm vào bản 1.0, thành map thứ 6 ngoài CLASSIC.
  - Tên trong game: PHILADELPHIA SEASIDE. Rộng 4800 như CAIRO BRIDGE.
  - Gyro cưỡi Valkyrie chở Lucy chạy ngang map. KHÔNG có Valentine.
    Lúc chạy: chỉ có những vách sáng nhỏ hiện dưới chân, đứng lại khoảng 5 giây rồi mờ dần, thành một dải tia vàng cam liền nhau như manga màu (người dùng yêu cầu 2026-12-27; số `small`, vẽ ở `trail`). Cứ một lúc thì ngựa dừng, vách to dựng lên tại chỗ đang đứng, một lúc sau tắt rồi chạy tiếp.
  - Vách to dựng thành MỘT khoang kín quanh Gyro (gồm bao nhiêu vách sáng cũng được, người dùng chốt), cao kín màn hình, không nhảy qua được, đứng yên một chỗ. Người ngoài chạm vào thì chỉ bị chặn như tường.
    Ai đang đứng đúng chỗ vách dựng lên thì ở trong khoang: bước ra được, ra rồi thì không vào lại được.
    Trong khoang thì an toàn tới khi vách tắt, vì đòn từ ngoài chạm vách đều bị chuyển đi. Nhưng lúc người trong khoang ra đòn thì vách nhấp nháy, lúc đó đòn từ ngoài đánh trúng được họ (như Valentine phải thò ra ngoài khe mới đánh được).
  - Đòn, đạn từ ngoài đánh vào vách thì chuyển sang trúng ngẫu nhiên một trong: hai người chơi (kể cả người đánh, TRỪ người đang ở trong khoang: người dùng chốt 2026-12-27) và những thực thể người chơi sinh ra (ví dụ ếch của Giorno; nhân vật mới có thì thêm vào). Gyro, Lucy, ngựa không tính.
    Vết thương hiện thẳng trên người, KHÔNG né được: người dùng chọn cho giống truyện, là ngoại lệ của quy tắc "đòn của map phải báo trước và né được".
    Trong thực thể người chơi sinh ra chỉ tính SINH VẬT SỐNG (hiện có ếch, rễ, cá, cây, rắn của Giorno), không tính tường, xe máy của Josuke. Trúng ếch hay rễ thì giữ luật Dội đòn: người đã đánh vào vách phải chịu.
    Người chơi trúng thì bị đủ như trúng thật (máu, khựng, đánh bay). Đấm liên hoàn, bắn nhiều viên: mỗi cú, mỗi viên bốc riêng.
  - Người ngoài bị đánh bay đập vào vách thì như đập vào tường (dính lại, mất 5 máu). Túm của Westwood bị vách chặn, túm hụt.
  - Ở nền có Johnny cưỡi Slow Dancer đuổi theo ở xa, chỉ làm cảnh. Chạy ở lớp cuối, sau sóng và cây (người dùng chốt 2026-12-27), vẽ vào `r.under`.
  - TỰ ĐẶT, đã báo người dùng, người dùng không sửa gì: vách nhấp nháy từ lúc lấy đà tới lúc thu đòn về; đòn của người trong khoang ra ngoài bình thường; bị đánh bay ra khỏi khoang được; tắt GIMMICKS thì Gyro vẫn chạy nhưng không dựng vách; Ringo tua được cả Gyro và vách.
    Số tạm: chạy 6–10 giây thì dừng, vách đứng 6 giây, khoang rộng 500, dựng lên trong 0,6 giây.
  - Gyro chạy tới mép map thì quay đầu, có mặt suốt trận. Ngựa lướt qua người chơi, không va; vách nhỏ dưới chân chỉ là hình.
- Mã: src/stages/lovetrain.js (số ở khối TUNE đầu file). `hold` chặn người sau mỗi bước vật lý, `catchBlows` bắt đòn tay, `catchShots` bắt vật bay, `shift` bốc người chịu thay, `ward` (GameScene.applyHit hỏi) chuyển mọi đòn khác nhắm vào người trong khoang, `LIVING` là sinh vật sống có thể chịu thay, `justRiding` chạy khi tắt GIMMICKS.
  - Tự đặt lúc làm, chưa hỏi người dùng: trong quãng 6–10 giây, Gyro đi ngang gần người chơi thì dừng luôn ở đó, để khoang hay dựng trong tầm nhìn; đối thủ đứng chắn trước vách thì đòn trúng họ trước; Josuke lái xe tông vách thì cú tông chuyển đi và xe nổ;
    túm vào vách luôn hụt, kể cả lúc nhấp nháy; người dừng thời gian cũng không vào được khoang.
  - Đánh vào vách lúc đang dừng thời gian vẫn bị chuyển đòn (người dùng yêu cầu 2026-12-27): mỗi cú bốc riêng, dồn lên người chịu như đòn dội của Giorno, hết dừng mới nổ. Mã: `still` (StageRunner gọi thay `update` lúc thời gian dừng).

## Lâu đài của Dio (đã làm cảnh và cơ chế, chờ chơi thử)
- Trận Jonathan đấu Dio ở Windknight's Lot. Ghi chú đối chiếu: design/ghi-chu/lau-dai-dio.md. Người dùng đã chốt 2026-12-27:
  - Một map gồm cả phòng lớn và ban công, một bên là phòng, một bên mở ra ban công.
  - Cơ chế chính: rơi khỏi ban công xuống vực như Dio là THUA NGAY, dù còn nhiều máu.
  - Chỉ đòn mạnh hất văng mới bay ra ngoài (đang ở trong vùng hay bay ngang qua vùng đều tính). Đi, TỰ NHẢY, đòn nhẹ thì không rơi (người dùng đổi 2026-12-27). Chậu lửa chỉ là cảnh.
  - Không có nhân vật nào của truyện trên map.
  - Sân phẳng, không có chỗ đứng cao; đồ vật trong phòng chỉ để trang trí.
  - Rộng 4800, ban công nằm giữa map. Tên trong game: DIO'S CASTLE.
  - Cả map ở BÊN TRONG lâu đài; khoang giữa mở ra ban công, nhìn được cảnh bên ngoài.
  - Không có mép để bám trèo. Chiêu tự cứu vẫn dùng được (DIO dịch chuyển lên bờ, Ringo tua lại).
  - Tắt GIMMICKS thì không rơi được.
  - KHÔNG có vực trong sân: sàn lâu đài liền suốt. Bị đánh bay ra hai phía thì rơi ra ngoài, khỏi màn hình, không thấy gì nữa.
    "Hai phía" là hai bên của phòng giữa (người dùng khoanh trên ảnh 2026-12-27): từ cột lớn qua chậu hoa tới nửa ngoài của vòm ngoài cùng, khoảng x 1500 – 1910 và 2890 – 3300. KHÔNG phải hai đầu map.
  - Phác thảo (đã duyệt 2026-12-27): design/phac-thao-lau-dai.html.
  - Cảnh: src/stages/castle.js. Mái và tháp là `above`, chân tường và vách đá là `below` (chỉ thấy lúc camera lùi xa); lửa cháy động ở `ambient`; hai đầu map là tường đá kín (`endWall`), tường và chậu hoa trong vùng rơi giữ nguyên (người dùng chốt 2026-12-27).
  - Cơ chế: src/stages/castleout.js. Người bị văng được vẽ nhỏ dần qua vòm ngoài cùng, rơi khuất sau tường ban công rồi mới thua; từ 0,35 giây sau khi văng thì bấm được Blink, Six Second Rewind để cứu (chiêu khai `escapes: true`).
    Chỉ người còn DƯỚI 50 MÁU (tính sau khi trừ máu của đòn đó) mới bị văng ra (người dùng chốt 2026-12-27): `TUNE.out.hp`. Đòn vẫn phải là đòn mạnh (lực từ hit.strong).
  - Hình theo anime: trời tím, mây tím hồng, tháp xanh lục lam, lửa cam.
  - Thuộc bản 1.0, là map thứ 7 ngoài CLASSIC.

## Air Supplena Island (đã duyệt 2026-12-27)
- Map thứ 8 của bản 1.0. Cảnh là đảo hố chông nơi Joseph đấu Esidisi, KHÔNG phải đảo chính. Ghi chú đối chiếu: design/ghi-chu/air-supplena.md.
- Người dùng chốt 2026-12-27:
  - Một hố chông lớn, nông, ở giữa map, hai bờ lát đá, giống trong truyện.
  - Ở trong hố thì mất máu dần, ra khỏi hố là ngừng ngay. Hết máu vì chông là THUA (spikes.js tự trừ máu, không dùng scene.drain vì nó chừa lại 1 máu).
  - Trong hố đi, nhảy, đánh như thường, không chậm, không bị ghim.
  - Bị đánh bay rơi xuống chông cũng chỉ mất máu dần, không mất thêm lúc rơi trúng.
  - Trời đêm xanh đậm theo anime.
  - Hố rộng 1100. Không có gì bắc qua hay nhô lên trong hố; chỗ đứng cao chỉ có ở hai bờ (bậc đá, tường gãy, cổng vòm).
  - Chân đứng TRÊN đầu chông (không ngập người); đang đứng trên chông thì máu toé liên tục. Mất 5 máu mỗi giây.
  - Phải thấy lối sang đảo chính (người dùng nhắc 2026-12-27): cầu gỗ gấp khúc từ cổng vòm ra bờ đảo chính phía sau. Chỉ là cảnh. Cầu và đảo chính vẽ cùng một lớp, nếu không thì camera trôi là cầu rời khỏi đảo.
- Cảnh: src/stages/supplena.js (`PIT`: chỗ và độ cao hố chông; biển, đảo chính, cầu nằm ở cảnh gần; `below` là chân đảo và biển phía dưới). Ảnh trong trận: design/anh/air-supplena/.
- Phác thảo (đã duyệt 2026-12-27): design/phac-thao-air-supplena.html, vẽ bằng tools/phac-thao-air-supplena.mjs.
- Cơ chế: src/stages/spikes.js. Số trong TUNE (nút "Thông số map"): `spikes.hurt` 5 máu mỗi giây, `spurt`, `drops`, `stain`; `ai` cho máy. Bị nện xuống chông thì bỏ SLAM! (không mất 5 máu, không nứt đất).
- Máy: trong hố thì vừa nhảy vừa chạy ra; đối thủ trong hố thì đứng đợi ở mép; hai máy đứng hai bờ thì người nhiều máu hơn qua trước (bằng nhau thì P1), không thì cả hai cùng nhảy xuống rồi cùng quay lại mãi.
- Tiếng (người dùng đưa file spike walk, 2026-12-27): mỗi bước trên chông kêu `spike_stab`, `spike_stab2` thay phiên, thay cho tiếng bước chân (src/audio/watch.js); rơi xuống chông kêu `spike_stab`.
- Tôi tự định thêm: chông dính máu 4 giây; đang lái xe máy của Josuke thì chông không đâm.
- Tôi tự định, đã báo người dùng: nhảy lên khỏi đầu chông thì không mất máu; đang dừng thời gian thì chông không trừ máu; hai mép map là tường đá cao; máy biết tránh hố; tắt GIMMICKS thì còn hố nhưng không mất máu.

## Quy tắc làm map
- Bộ chạy map vẫn giữ ở src/stages/index.js để sau này thêm map; mỗi map một file trong src/stages/. Các quy tắc dưới đây dùng khi làm map mới.
- Địa hình ở src/terrain.js: mặt đất là đường gấp khúc (ground), bục một chiều (plats) không có thân vật lý, Fighter tự đứng lên. Bục là mặt trên của đồ dày (xe, thùng, nhà) thì khai báo thick (bề dày): dày hơn 60 là VẬT ĐẶC, chặn mọi vật bay và Star Finger. Không khai báo hay mỏng hơn (đỉnh cột đèn, mái hiên, gờ tường, mái nhà vẽ ở nền) thì vật bay xuyên qua, chỉ là chỗ đứng (người dùng yêu cầu 2026-12-26, mọi map).
  Mã: terrain.isSolid, terrain.solidHit; vật bay mới tạo bằng spawnProjectile tự theo luật này. Ba mặt sàn trong cột Super Fly vẫn dội đòn như cũ (cơ chế của map).
- Cơ chế: mọi trạng thái nằm trong s (dữ liệu thuần, đếm bằng dt) để Mandom tua được. s.clock là đồng hồ của StageRunner, cơ chế không được ghi vào; đếm giờ riêng thì dùng tên khác.
  Đòn của map phải báo trước và né được; có advise() để máy biết tránh.
- Nền vẽ một lần thành texture (src/art.js); phần động vẽ ít hình. src/lightarc.js giảm số đoạn của hình tròn cho nhẹ.

## Trọng lực C-MOON, chạy ở mọi map (src/gravity.js, 2026-12-28)
Mỗi người có `f.lay`: 0 đứng trên đất, 1 rơi về bên phải, 2 rơi lên trời (đứng ngược đầu), 3 rơi về bên trái. Map trong nhà khai `ceil` (độ cao của trần) trong def để người rơi lên trời đứng ở trần. Toạ độ thật của trận không đổi; mã của một người (update, máy, xét đòn, vẽ) chạy trong khung của người đó nhờ `inOwn(f, fn)`, `drawIn(f, g, fn)`: khung nào cũng có đất ở dưới chân, nên chiêu không cần biết mình đang nằm ngang.
Chiêu mới phải làm:
- Hàm chạy mỗi khung hình cho từng người (`stepXxx`) nhận thêm danh sách `list = scene.fighters` và gọi qua `eachFrame` trong GameScene; hàm vẽ gọi qua `each` trong drawAll và drawPeople (timestop.js).
- Người, vật nhớ toạ độ (x, y, vx, vy) thì thêm vào `turnMan`; vật bay có trường toạ độ, hướng tên lạ thì thêm vào `POINTS`, `ARROWS`.
- Vật bám đất của riêng một người (tường, rễ) thì thêm vào `hideThings`.
- Bục, đất thì đọc `scene.terrain`, bề ngang thì đọc `scene.worldW`, đừng đọc `scene.stage.terrain`.

## Chia đôi màn hình (mọi map, người dùng chọn 2026-12-27, đổi 2026-12-28)
Rơi trúng đồ vật thì bám, đứng lên đó là CƠ CHẾ, đừng bỏ. LUÔN phải thấy cả hai người.
Chỉ tách khi đang có người rơi ngang vì C-MOON và hai người cách nhau hơn 1500 (trái: người 1, phải: người 2), gần hơn 1150 thì nhập lại. Cảnh ở hai nửa luôn đứng thẳng. Mã và số: src/splitview.js. Hiệu ứng cần biết đang nhìn thấy tới đâu thì gọi viewBox(scene) hay eyeOn(scene, f), đừng đọc cameras.main.worldView; vật tạo ở lớp 'world' tự hiện ở cả hai nửa.

## Chỗ đứng lúc vào trận
Hai người cách nhau 1000 tới 1280 px ở mọi map (`spawns` trong từng map; người dùng cho dài gấp đôi 2026-12-27). Map mới cũng theo khoảng này, đừng đặt sau lưng đồ vật che người.

## Soát map trước khi báo xong (người dùng chốt 2026-12-27)
Làm mới hay sửa hình map nào cũng phải chụp trong trận và nhìn từng chỗ sau, không để chỗ nào trống, hở, cắt ngang hay lặp lộ liễu:
1. Hai người ở HAI GÓC map: camera lùi xa nhất (zoom = bề rộng màn / bề rộng map). Nhìn cả bốn cạnh khung hình, nhất là phần DƯỚI và phần trên trời.
2. Hai người cùng ở góc trái, rồi cùng ở góc phải, rồi giữa map: camera gần nhất, xem mép map và chi tiết.
3. Đứng cách nhau vừa phải, một người nhảy cao hay bị đánh bay lên cao.
4. Màn 16:9 (1280x720) và màn điện thoại dài (2000x720).
5. Chỗ nối hai ảnh (cuts), chỗ nối cảnh gần với phần `below`, ảnh nhỏ ở màn chọn map.
6. Cơ chế map đang chạy ở sát hai mép.

Camera nhìn sâu tới đâu: map rộng tới khoảng 3300 thì không quá y = 860, cảnh gần vẽ tới 900 là đủ. Map rộng hơn thì thấy xuống tới -1000 + 720 x bề rộng map / 1280 (map 4800: y = 1700), phải có gì ở đó:
- map hình hộp (Cape Canaveral): mọi mảnh ảnh (near, cuts, above, below) cùng xoay; `box.sideW` là bề rộng nhìn thấy nhiều nhất lúc mặt nhà làm sàn, phải soát cả bốn mặt.
- map trong nhà: khai `above` cùng cách cho mái nhà, tháp phía trên cảnh gần (xem castle.js).
- khai `below: { top, bottom, paint(a, w) }` trong def (xem philadelphia.js; ảnh nửa cỡ, chỉ hiện lúc camera lùi xa), hoặc để nền xa lấp như mặt sông của Cairo Bridge.

## Luật chung khi làm map
- Hiện có: CLASSIC (phẳng, không cơ chế), CAPE CANAVERAL, SUPER FLY, COLOSSEUM, BOHEMIAN RHAPSODY, CAIRO BRIDGE, PHILADELPHIA SEASIDE, DIO'S CASTLE và AIR SUPPLENA ISLAND. Chọn nhân vật xong thì sang màn chọn map (src/StageScene.js), có ô RANDOM; Settings có GIMMICKS ON/OFF để tắt cơ chế. 11 map cũ đã bỏ, còn trong lịch sử git.
- Thêm map mới hay sửa map cũ (người dùng chốt 2026-12-27): phác thảo bằng một nét, không tô màu, gửi người dùng TRƯỚC; duyệt rồi mới vẽ và viết mã. Mẫu: tools/phac-thao-4800.mjs.
- Làm hay sửa hình map nào cũng phải kiểm tra kĩ (người dùng chốt 2026-12-27, sau khi thấy map Philadelphia trống phần dưới): TRƯỚC KHI báo xong, tự xem ảnh chụp trong trận ở đủ các vị trí trong mục "Soát map trước khi báo xong" của design/chi-tiet/map.md, không chỉ chỗ hai người đứng lúc vào trận. Việc này KHÔNG đợi người dùng bảo test.
- Làm nhân vật mới, thêm hay sửa chiêu: BẮT BUỘC làm cho cột Super Fly phản lại được đòn đó (src/stages/towerecho.js) và thử trong trận. Cách làm: mục Super Fly trong design/chi-tiet/map.md. Đòn tay kiểu mới còn phải thêm vào strikes() trong src/stages/fables.js (map Bohemian Rhapsody), và catchBlows, catchShots trong src/stages/lovetrain.js (map Philadelphia Seaside); chiêu sinh ra sinh vật sống thì thêm vào LIVING ở file đó.
- Chiêu mới có thứ gì nằm trên map hay nhớ toạ độ thì phải làm theo mục Trọng lực C-MOON. Map hình hộp khai báo bằng def.box.
- Bẫy map chạm liên tục thì tự nhớ đã trúng, một đòn chỉ trừ máu một lần.

## Chỗ bị Erase của Okuyasu quẹt mất (viết mã 2026-12-27, đã test)
Mã: src/terrain.js (`erase`, `canDig`, `setMarks`), src/erased.js (hình hố, cắt bục), `showHoles` trong src/stages/index.js (khoét hình cảnh gần).
- Mặc định mọi bục và mặt đất đều xoá được, giữ tới hết trận; Ringo tua thì trở lại. Map mới không phải làm gì thêm.
- Bục không cho xoá thì khai `hard: true` trong plats (sàn trong cột Super Fly: người dùng chốt chỉ xoá được đất dưới cột).
- Hố đặc biệt (như hố chông của Air Supplena Island) khai `def.pit: { x0, x1 }` để không bị khoét ở trong và sát đó. Vực (đất thấp hơn 900) và sát mép map tự không khoét được.
- Đang đứng ngang (C-MOON) thì Erase không khoét được gì.
- Cơ chế map nhớ mặt đất hay bục thì đọc `terrain.h`, `terrain.plats` lúc chạy, đừng chép ra từ đầu trận.
- Cơ chế map chuyển hay dội đòn thì phải mang theo `erase` để người trúng cũng mất tay chân (đã làm: towerecho.js, lovetrain.js, timestop.js).
- Bục tự di chuyển bị cắt thì đoạn mất trôi theo bục, nhưng hình chưa được khoét (`showHoles` bỏ qua bục có `move`, `want`).
