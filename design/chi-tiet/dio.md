# DIO (Phần 3), Stand The World

Bộ chiêu đã chốt và viết mã 2026-12-24 (src/moves/dio.js), đã thử bằng máy trên cả 5 map cùng ngày; người dùng CHƯA chơi thử. Tư liệu wiki: design/ghi-chu/dio.md.

Người dùng đã chốt (2026-12-24):
- Lối chơi: cận chiến.
- Điểm yếu: sợ kẻ đánh tầm xa.
- The World chỉ hiện khi ra đòn rồi biến mất (như Star Platinum).
- Chiêu thường: The World đấm một cú nặng "MUDA!".
- 4 chiêu đặc biệt: đấm liên hoàn MUDA MUDA, ném dao, dừng thời gian, và dịch chuyển.
- Dừng thời gian: cùng luật với Jotaro, khác số; hồi 30 giây.
- Dừng thời gian: dừng 5 giây.
- MUDA MUDA: giống hệt Ora Ora Rush của Jotaro, chỉ khác hình và tiếng hô.
- Ném dao: bay xa và đau, nhưng không bay quá nhanh. Ném 2 lượt, mỗi lượt một chùm xoè quạt.
- Ném dao lúc đang dừng thời gian: dao bay một đoạn rồi treo lại, hết giờ mới bay tiếp, ném lệch thì trượt.
- Dịch chuyển (thay cho ý "thoắt ra sau lưng"): thoắt theo hướng joystick một quãng cố định, không tự nhắm đối thủ, dùng để né cũng được. Không gây sát thương. Phải đang rảnh tay mới dùng được. Hình: màn hình chớp màu dừng thời gian khoảng 0,2 giây rồi DIO đã ở chỗ mới.
- Giữ điểm yếu sợ tầm xa bằng cách cho dịch chuyển và ném dao hồi lâu.
- Ném dao, số liệu: 5 con mỗi chùm, 5 sát thương mỗi con (trúng trọn hai chùm là 50); tốc độ khoảng 20. Mỗi con chỉ làm Khựng, đẩy lùi nhẹ, chảy máu. Đổi hướng được cho lượt thứ hai; đứng yên lúc ném.
- Trong lúc dừng thời gian, ném dao không phải chờ hồi: ném được nhiều loạt.
- Dao ném lúc dừng thời gian: ném thoải mái nhưng chỉ còn 2 sát thương mỗi con.
- Dịch chuyển: quãng khoảng 250, mọi hướng, dùng được trên không (cứu được khi rơi vực); xuyên qua người, bục, vách, miễn chỗ đến không nằm trong khối đặc. Hồi 5 giây.
- Ném dao hồi 12 giây.
- MUDA! (đấm thường): giống hệt ORA! của Jotaro (15 sát thương, hồi 2,5 giây, lấy đà 0,2 giây).
- Tên: dịch chuyển là Blink, ném dao là Checkmate.

Người dùng duyệt thêm (2026-12-24):
- Tên đấm liên hoàn Muda Muda Rush, dừng thời gian The World. Thứ tự ô: 1 Muda Muda Rush, 2 Checkmate, 3 Blink, 4 The World.
- Checkmate: The World hiện ra ném (theo ảnh WorldKnives). Lấy đà 0,25 giây, lượt hai cách lượt đầu 0,35 giây, thu tay 0,25 giây; quạt rộng khoảng 30 độ. Chỉ đòn mạnh cắt được. Dao gặp bục, vách thì cắm lại rồi mờ dần. Sale ghim được dao, cột Super Fly dội lại được.
- Checkmate lúc dừng: đang hồi dở vẫn ném được; hết dừng thì hồi 12 giây tính từ lần ném cuối. Dao bay khoảng 150 rồi treo. Không trúng DIO.
- Blink: KHÔNG có động tác tay, chỉ đứng yên rồi dịch chuyển (người dùng chốt 2026-12-26, trước đó khoanh hai tay trước ngực). Lấy đà 0,2 giây; không đẩy joystick thì đi theo hướng mặt. Chỗ đến nằm trong khối đặc thì lùi về chỗ trống gần nhất trên đường đi. Tới nơi thì vận tốc về 0, rảnh tay ngay. KHÔNG dùng được lúc đang dừng thời gian (của ai cũng vậy).
- The World: lấy đà 0,5 giây, sóng đảo màu 1 giây, không gì cắt được, đầu trận dùng được ngay, như Jotaro.

Donut (người dùng yêu cầu 2026-12-25, thay Breaker): là chiêu 3 trong lúc DIO đang dừng thời gian (Blink vốn không dùng được lúc đó). Đối thủ trong tầm thì The World bay ra sau lưng họ, đấm thủng bụng rồi rụt tay lại. Lúc dừng thời gian đấm thường là MUDA! như mọi khi.
Claude tự chọn: tầm 380, 50 sát thương (bằng Breaker cũ), mỗi lần dừng một lần, DIO đứng yên suốt chiêu (khoảng 1,5 giây); ngoài tầm, đã dùng rồi hay không còn đủ khoảng 1,1 giây thì ô 3 tối, bấm không ra và không mất gì. "Sau lưng" tính theo hướng mặt đối thủ, nên hết dừng họ văng về phía trước mặt họ. Tung Donut thì Blink tính hồi 5 giây.
Phá Donut (người dùng yêu cầu 2026-12-26): đánh trúng DIO hay The World trước khi cú đấm ra thì chiêu mất, The World tan tại chỗ, hiện DONUT BROKEN!, DIO không bị khoá thêm; lượt Donut của lần dừng đó coi như đã dùng. Đòn nhẹ cũng phá được. Vì Donut chỉ tung lên người đang bị dừng nên chỉ ai tự dừng thời gian được (Jotaro, DIO) mới có cửa phá. Mã: `breakDonut`.
Hình: lỗ thủng và giọt máu treo giữa không trung tới lúc thời gian chạy lại. Cảnh gốc là The World đấm xuyên bụng Kakyoin trong lúc dừng; đấm từ sau lưng là ý người dùng.

Chi tiết lúc viết mã (Claude tự chọn, đổi được):
- Con dao là mẫu tự thiết kế, không theo dao trong truyện: lưỡi cong một cạnh, sống xanh đen, chắn tay trăng khuyết vàng, chuôi tím than đuôi én (vẽ lại 2026-12-24 theo yêu cầu người dùng). Tay cầm xoè đủ 5 con.
- Dao không tính vào giới hạn "quá 2 đòn nhẹ thì hất văng", nên con nào cũng chỉ làm khựng.
- Dao ném lúc dừng thời gian bay 112 đến 187 (quanh mức 150) để không chồng lên nhau; sát người hay sát mặt phẳng thì treo sớm.
- Dao cắm trên bục trôi thì đi theo bục. Map xoay (Cape Canaveral) thì dao đã cắm biến mất.
- Blink bị đánh trúng lúc lấy đà thì mất chiêu, vẫn mất hồi. Tới nơi thì 0,25 giây chưa va vào người đối thủ. Cả trận khựng 0,1 giây lúc màn hình đảo màu.
- Đẩy joystick chéo xuống khi đang đứng trên đất thì Blink gần như đứng yên, vì đường đi vướng đất.
- Máy: rơi vực thì Blink lên bờ; lúc dừng thời gian xem mục Máy lúc dừng thời gian ở cuối.
- Máy ném Checkmate khi đối thủ ở ngoài tầm đấm, kể cả đứng bục trên hay dưới sát bên.

Máy đấu máy trên CLASSIC 2026-12-24 (thắng – thua – hoà, mỗi cặp 40 trận): DIO – Sale 31 – 9, DIO – Westwood 25 – 15, DIO – Ringo 25 – 14 – 1, DIO – Jotaro 24 – 15 – 1. Cặp Sale lệch quá mức 30 – 70. Chưa chỉnh số, chờ người dùng quyết.

Đo lại sau khi có Breaker và ba mức khó, NORMAL đấu NORMAL trên CLASSIC 2026-12-24 (40 trận mỗi cặp): DIO – Sale 33 – 7, DIO – Westwood 25 – 15, DIO – Ringo 20 – 20, DIO – Jotaro 27 – 13. Máy dùng Breaker 6 lần trong 7 lần dừng thời gian. Cặp Sale vẫn lệch quá mức 30 – 70, chờ người dùng quyết.

## Muda Knife, Donut nói trước (người dùng yêu cầu trên Trello 2026-12-26)
Muda Knife: giữ nút ở ô 2. Người dùng nêu: hô muda muda muda rồi ném một con dao 50 sát thương. Ném một con dao có trong truyện (vào cổ Joseph); vừa ném vừa hô MUDA là ý người dùng.
Claude tự chọn: tên Muda Knife, hô 2,55 giây (bằng tiếng), hồi 14 giây (đổi từ 12 ngày 2026-12-27, để khác Checkmate) chung ô 2, đẩy joystick thì ngắm lại được tới sát lúc ném, đòn nhẹ không cắt được. Đang dừng thời gian thì vẫn 50 nhưng mỗi lần dừng một lần (Checkmate lúc dừng thì mỗi con còn 2).
Người dùng sửa 2026-12-26: DIO phải hô muda liền một mạch tới lúc ném (bỏ quãng nghỉ trong bản thu), và chính DIO ném chứ không phải The World. The World không hiện suốt chiêu.
Máy (sửa 2026-12-27): chỉ hô khi đối thủ ở xa hơn 900, ở xa hơn 600 mà không chạy lại, hay còn đứng hở gần hết quãng hô; họ đang tung chiêu tầm xa thì không. Trước đó hô từ 330: đối thủ chạy tới cắt ngang, lần nào cũng mất chiêu. Người khác thấy sắp ném thì nhảy qua.
Donut: DIO nói "kore ga The World da", 0,7 giây sau, The World mới bay ra sau lưng. Lúc nói The World quay cùng hướng DIO, tới sau lưng đối thủ mới quay về phía lưng họ (người dùng yêu cầu 2026-12-26); cả chiêu 2,75 giây trong 5 giây dừng nên phải tung sớm. (Người dùng rút từ 1,7 xuống 0,7 giây, 2026-12-27.) Tiếng đấm lúc xuyên bụng, tiếng nổ riêng lúc hết dừng.

## Máy: tính cách (2026-12-26)
Ung dung, coi thường đối thủ khi đang hơn: ra đòn thong thả, ít né. Còn dưới 35% máu thì dùng mọi thủ đoạn: dồn chiêu, né nhiều.
Số: `temper` trong khối `ai` (EASY, NORMAL, HARD), `habits` (EXPERT) ở src/moves/dio.js.

## Máy lúc dừng thời gian (viết lại 2026-12-27, người dùng báo máy đứng im khi đối thủ ở xa)
Đang lấy đà thì chọn sẵn ô Donut. Dừng xong: Donut nếu trong tầm, còn kịp thì chạy lại cho vào tầm; rồi Muda Muda Rush nếu đủ giờ; MUDA! khi đứng sát; hết thì chạy tới còn 260 rồi ném dao liên tục. Không có gì để tung thì vẫn chạy lại gần.
Đo trên CLASSIC: số lần đứng im hơn 1 giây từ khoảng 30% xuống 0%, lần dừng không gây được máu nào từ 11% xuống 2%, máu trung bình mỗi lần dừng 50 lên 58.
Muda Muda Rush: cách dưới 190 là chọn rồi tự bước vào (trước là 130).
Trọn loạt Muda Muda Rush (2,46 giây) rồi Donut (2,75 giây) KHÔNG vừa 5 giây dừng: người dùng chốt giữ nguyên 2026-12-27 vì thấy cân bằng. Đừng rút Donut hay tăng giờ dừng để nối được.
