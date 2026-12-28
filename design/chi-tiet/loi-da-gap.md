# Lỗi đã gặp, đừng lặp lại

Người dùng yêu cầu 2026-12-28. Đọc trước khi vẽ hình, làm chiêu, làm hiệu ứng. Gặp lỗi nào (người dùng báo hay tự thấy) thì ghi ngay vào đây trong lần sửa đó:
lỗi trông thế nào, vì sao, cách tránh. Lỗi đã có trong sổ mà gặp lại thì thêm "(gặp lại, ngày)" và viết cách tránh rõ hơn. Trước khi báo xong, soát việc vừa làm theo mục "Soát nhanh".

## Soát nhanh trước khi báo xong
- [ ] Đồ vật, hiệu ứng mới có che mặt, bàn tay, cánh tay, thân người không? Chụp gần, đủ các dáng (đứng, đi, đánh, tạo dáng), cả hai hướng mặt, đủ nhân vật.
- [ ] Xem ở cỡ thật trong trận: thu nhỏ rồi còn nhận ra là vật gì không?
- [ ] Xem hình trong GAME, không chỉ ở trang phác thảo: hai nơi vẽ bằng hai cách khác nhau.

## Vật và hiệu ứng che người (gặp nhiều nhất)
- **Đĩa che hết bàn tay, che thân lúc Pucci cầm** (2026-12-28). Vì đĩa đặt đúng tâm bàn tay, vẽ sau cùng, quay nguyên mặt ra ngoài. Tránh: vật cầm tay thì cầm ở MÉP hay ở cán, chìa ra khỏi đầu ngón tay theo hướng cẳng tay, nhìn nghiêng cho dẹt, có ngón tay đè lên (`gripDisc` trong src/discs.js).
  (gặp lại, 2026-12-28) Đĩa ở tay SAU vẫn đè lên người lúc đi, vì cả hai đĩa đều vẽ sau khi đã vẽ xong người. Tránh: vật ở tay xa vẽ TRƯỚC khi vẽ người, vật ở tay gần vẽ sau (`drawHeld`, gọi hai lần).
- **Đĩa lòi che hết mặt** (2026-12-28, sửa ba lần). Vật cắm vào người thì chỉ vẽ phần ở ngoài, phần trong phải cắt hẳn (`cutPen`, stick/pucci.js).
- **Hiệu ứng thủng ngực, lộn ngược che mất tay** (Heart Pierce, Inversion). Hiệu ứng nằm trên thân thì vẽ sau thân, trước cánh tay (`sinkUnder`, `sinkOver`), hoặc chia lớp trước và lớp sau người.
- **Đầu, cổ Stand che cánh tay đang giơ** (Disc Steal, dáng đấm). Tay giơ lên cao hay vươn qua mặt thì vẽ sau đầu.
- **Hiệu ứng to tràn ra ngoài người** (Inversion). Hiệu ứng trên người thì phải nằm gọn trong dáng người.
- **Pucci che mất Stand đang tạo dáng.** Stand đứng sau thì lùi đủ xa để thấy cả người.

## Cách vẽ trong game
- **Bẻ cong khung toạ độ để giấu, bóp hình thì trang phác thảo đúng mà trong game không ăn** (2026-12-28). Bộ vẽ nhanh coi khung là phép biến đổi thẳng. Muốn cắt, bẻ thì tính ra điểm rồi vẽ bằng `free`.
- **Ghép số đổi theo khung hình vào chuỗi hình của F, P, L** (2026-12-28). Mỗi chuỗi được giữ lại mãi nên đầy bộ nhớ dần. Hình động thì vẽ bằng `free`, `band` (hay `live` trong stick/pucci.js).
- **Tự vẽ thêm một cánh tay cho chiêu** (Heart Pierce). Dùng đúng tay có sẵn của hình, chỉ đổi dáng.

## Soát hình
- **Báo đã soát mà lỗi vẫn còn** (đĩa ở tay sau, 2026-12-28). Kịch bản chụp chỉ đẩy hướng ngắm nên nhân vật đứng yên, không phải đang đi. Tránh: nhìn chân trong ảnh xem có bước thật không; tay chân vung thì chụp nhiều khung liên tiếp trong một bước.

## Điều khiển, hướng
- **Đang lái Stand mà ô 4 ra theo hướng Pucci** (2026-12-28, người dùng báo). Vì sao: hướng Stand chỉ gán ở khung bấm nút, mà ô có bản giữ thì chiêu ra lúc THẢ nút, khung đó không có hướng nên lấy hướng mặt Pucci. Tránh: thứ gì tính theo phím bấm thì thử cả ô bấm, ô giữ, và chiêu ra trễ vì chờ hồi.
- **Đang choáng vẫn bật, tắt, lái được Stand** (2026-12-28, người dùng báo). Vì sao: `pucciSwitch`, `pucciInput` chạy trước chỗ Fighter kiểm tra choáng. Tránh: thứ gì đọc phím riêng, trước luật chung, thì tự hỏi `dazed` (choáng, bị ghim cứng, `dazeUntil`).
- **Pucci hụt chân ở góc bồn cây, rơi xuống rồi mới lên lại** (2026-12-28). Chân nảy khỏi mặt một hai khung hình mà mã coi ngay là đang rơi. Tránh: chỉ coi là hụt chân sau một lúc ngắn (`SLIP` trong src/gravity.js), và nhớ mặt vừa đứng.
- **Pucci đi xuyên qua trước quầy vé, không bước lên** (2026-12-28). Đồ vật đứng ở hàng sau nên chân đồ cao hơn chân người khoảng 60 px, mã đòi hai chân bằng nhau. Tránh: so độ cao với đồ vật thì chừa khoảng này, đo ở map có đồ thật.
- **Tự đặt giới hạn rồi người dùng phải nhắc** (Pucci không đi được mặt dưới, trần, 2026-12-28). Luật người dùng nói chung chung ("đi được trên mặt") thì làm cho mọi trường hợp, đừng tự chừa ra.
- **Chân bị khựng khi đi trên trần** (2026-12-28). Chỗ chặn người ở trần thấp hơn mặt đứng 6 px nên chân cọ vào suốt. Tránh: chỗ chặn phải ở SAU mặt đứng vài px như dưới đất (`SINK`); đo nhật ký đứng/hụt chân, thấy nhấp nháy là lỗi chứ đừng bỏ qua.
- **Tự thêm thao tác người dùng không xin** (ấn xuống để buông khỏi tường, trần, 2026-12-28, bị bắt bỏ). Tránh: hỏi trước khi gán thêm việc cho nút.
- **Lái Stand đi xa mà màn hình chia đôi vẫn nhìn Pucci** (2026-12-28). Thêm vật người chơi điều khiển thì soát cả camera liền lẫn camera chia đôi.
- **Đi về bên trái thì hụt góc, đi bên phải thì không** (2026-12-28). Chân vừa rời mép, `groundY` trả về mặt đất ở xa. Tránh: dùng `footOf`, và luôn đo cả hai chiều đi.
- **Hiểu nhầm chiều joystick khi đứng trên tường** (2026-12-28). Joystick theo chân nhân vật, không theo màn hình.
- **Thả joystick rồi mà Stand vẫn đi.** `aim` còn giữ 0,6 giây sau khi thả để dành cho cú đấm. Muốn biết đang đẩy thật thì xem `input.dragging`.
- **Lái Stand mà người cũng quay theo.** Lúc lái, `f.face` là hướng Stand, hướng Pucci là `f._face`.
- **Đấm chéo 45 độ không đặt được bẫy** (Sale, C-MOON). Chiêu dùng góc ngắm thì đo thử cả góc chéo, không chỉ thẳng và xuống.
- **Stand nhảy chỗ khác lúc đang mờ đi sau chiêu.** Chỗ đứng lúc thu về phải tính theo `end` của đòn, không theo `until`.
- **The Hand đứng chắn trước mặt lúc Okuyasu tự đấm** (Stomp Rush, 2026-12-28, người dùng báo). Vì sao: Stand mặc định đứng phía trước, chiêu quên khai chỗ đứng cho đoạn người dùng tự đánh. Tránh: chiêu mà người dùng tự ra tay thì cho Stand đứng sau lưng, xem hình cả lúc lấy đà, đấm trúng, đấm hụt.

## Máy
- **Dạy máy đánh Stand xong thì máy C-MOON thua gần hết** (2026-12-28, tự thấy khi đo riêng lúc có sẵn 14 từ: 9 trong 64 trận, trước là 30). Vì sao: đối thủ trước đây mặc cho Stand đấm, giờ đánh lại thì C-MOON đứng trao đòn. Đo trận thường không thấy vì hiếm khi ra C-MOON. Tránh: sửa máy chung thì đo riêng từng trạng thái hiếm gặp (biến hình, đang lái, đang cưỡi xe), đừng chỉ nhìn tỉ lệ thắng chung.
- **Tin số đo từ một loạt trận** (2026-12-28, tự thấy: máy Pucci tưởng từ 14% lên 32%, gộp thêm loạt khác chỉ là 21% lên 31%). Tránh: đo ít nhất ba loạt hạt giống khác nhau rồi gộp; tạo bản so sánh bằng thay chuỗi thì đếm số chỗ bị đổi, phải đúng một.
- **Cộng trùng hai số cùng nghĩa** (2026-12-28, tự thấy lúc soát mã, chưa ra bản nào): khoảng tung chiêu cộng cả `range` lẫn phần `reach` dài thêm, chỉnh cả hai thì máy tung từ ngoài tầm. Tránh: hai số cùng nói về một thứ thì chỉ lấy một, số người dùng chỉnh tay được ưu tiên.
- **Máy tự chữa cho đối thủ** (2026-12-28, tự thấy lúc đếm chiêu): Inversion Punch đấm lại là họ hết lộn ngược, mà máy cứ đấm thường liên tục. Tránh: trước khi viết máy thì liệt kê hết tác dụng của từng chiêu, cả tác dụng lúc dùng lần hai.
- **Báo sai tỉ lệ trúng của chiêu tung lúc dừng thời gian** (2026-12-28, tự thấy: Star Finger báo trúng 21–35%, thật ra ngoài lúc dừng là 34–56%). Vì sao: sát thương dồn tới hết giờ dừng nên bộ đếm tính cho chiêu tung sau cùng. Tránh: đếm riêng đòn tung lúc dừng thời gian; trước khi sửa máy theo một con số thì xem con số đó đo cái gì.
- **Máy dè chừng phản đòn cả khi đòn của mình không bị phản** (2026-12-28, tự thấy: Westwood không chịu túm Giorno có ếch, Pucci đang chờ phản). Tránh: khai `danger` thì xét cả loại đòn của người đang nhìn.
- **Bỏ dè chừng cho cả nhân vật trong khi chỉ một đòn của họ được miễn** (2026-12-28, tự soát: Westwood túm xuyên ếch và phản đòn, nhưng máy đá Boot Kick vào cũng bị dội). Tránh: xét từng đòn, chiêu nào không được miễn thì chặn ngay trong bài đánh của nhân vật đó.
- **Thêm hàm xuất ra ở src/audio/watch.js hay engine.js mà công cụ đo không gói được** (2026-12-28, tự soát: `dying`). Vì sao: tools/mo-phong/goi.mjs thay hai file đó bằng danh sách hàm rỗng. Tránh: thêm hàm mới thì thêm tên vào MUTE ở đó.

- **Công cụ đo thắng thua không gói được mã** (2026-12-28, tự thấy: "pinch is not exported by gfxmesh.js", hỏng từ lúc thêm Pucci). Vì sao: tools/mo-phong/goi.mjs thay file chỉ có hình bằng hàm rỗng, file đó thêm hàm mới thì bảng `MUTE` thiếu tên. Tránh: thêm `export` vào file có trong `MUTE` thì thêm luôn tên đó vào bảng.

## Làm theo anime
- **Đoán hiệu ứng rồi bị trả lại nhiều lần** (Inversion, đĩa lòi). Xem đúng cảnh trong anime trước khi vẽ, ghi lại cảnh nào, giây nào, thấy gì.

## Đặt tên, dữ liệu map
- **Đối thủ bị ném xuống vực liên tục ở vài map lúc rơi lên trời** (2026-12-28). Thêm `sky` (độ cao trần) vào khai báo map mà map đã có `sky` là màu trời, nên màu bị đọc thành độ cao. Tránh: thêm khoá vào def, TUNE thì tìm cả thư mục xem tên đó đã dùng chưa; đo đủ mọi map chứ không chỉ map vừa sửa; đếm cả số lần đổi trạng thái, vì chỉ xem có lỗi mã hay không thì sót.

## Trạng thái, tua thời gian
- **Trận văng lỗi khi Ringo gặp Pucci đang lái C-MOON đứng trên bục** (2026-12-28, tự thấy lúc đo máy: "DataCloneError: draw() could not be cloned"). Vì sao: `puc.out` giữ thẳng bục của map (`ride`, `dropPlat`), mà bục có hàm vẽ nên `structuredClone` không chép được. Tránh: trạng thái nhân vật được chép để tua thì đừng giữ đồ của map trong đó; buộc phải giữ thì tách ra, chỉ nhớ là cái nào (xem `copyPuc` trong discs.js).

## Tiếng
- **Hai file cắt chồng cùng một đoạn gốc, phát cùng lúc** (2026-12-28, tự thấy: tiếng Stand hiện ra nằm cả trong câu gọi Whitesnake). Nghe to gấp đôi, đục. Tránh: cắt xong thì đo xem lúc ra chiêu những tiếng nào phát cùng lúc, đoạn gốc không được trùng nhau.
- **Script đo không tìm thấy module để import** (2026-12-28, tự thấy khi thêm file tiếng): trình duyệt chỉ nhớ 250 tài nguyên, thêm mp3 thì danh sách bị cắt. Tránh: gọi `performance.setResourceTimingBufferSize(3000)` trước khi mở trang.
- **DIO hô Checkmate liên tục lúc dừng thời gian** (2026-12-28, người dùng báo). Vì sao: gắn câu nói vào mỗi lần ra chiêu mà quên lúc dừng thời gian chiêu không cần hồi. Tránh: thêm câu nói cho chiêu nào thì xem chiêu đó có lúc nào ra liên tiếp không (dừng thời gian, chiêu không hồi), có thì chặn lặp.
- **Câu hô Muda Knife của trận trước kêu lại ở trận sau, kể cả khi người đó không phải DIO** (2026-12-28, tự thấy lúc test). Vì sao: `scene.chants` không xoá khi vào trận mới (Phaser dùng lại cùng một scene). Tránh: trạng thái của tiếng để trong `scene.heard`, thứ này được xoá đầu trận.
- **Hai câu của cùng một người chồng nhau** (2026-12-28, tự thấy lúc test: câu tạo dáng với câu hết dừng thời gian, câu nói với tiếng hô đòn sau). Tránh: thêm đường phát giọng mới thì xem nó cắt hay nhường các đường khác (`line`, `cry`, câu tạo dáng, Muda Knife, Donut).
- **Lệnh thử của Claude mở hàng loạt tiến trình, máy hết bộ nhớ, người dùng bị treo máy phải khởi động lại** (2026-12-28, người dùng báo). Vì sao: trong lệnh bash, Claude đặt tên hàm là `tr` rồi bên trong lại gọi lệnh `tr`, nên hàm tự gọi lại chính nó không dừng; mỗi vòng mở thêm một whisper-cli (khoảng 0,5 GB), lúc xem đã có hơn 200 bash và 14 whisper-cli. Lệnh quá giờ thì chuyển sang chạy nền chứ không tắt, nên càng lúc càng nhiều. Tránh: không đặt tên hàm trùng tên lệnh (`tr`, `cat`, `sort`, `test`...); chạy whisper, trình duyệt ẩn thì viết bằng node, gọi lần lượt từng cái, có `timeout`; lệnh bị chuyển sang nền hay báo thiếu bộ nhớ thì dừng ngay, đếm tiến trình và tắt cái của mình trước khi làm tiếp.
- **Chữ "Mandom" bị cắt đôi, nửa sau bị dùng làm tiếng đồng hồ** (2026-12-28, người dùng nghe ra tiếng "hoe"). Vì sao: cắt theo hình phổ, tưởng phụ âm "d" là tiếng tách. Tránh: cắt câu nói xong thì cho máy nghe lại (whisper), đủ chữ mới ghép; đoạn sát ngay sau giọng nói thì đừng lấy làm tiếng động.
- **mp3 bị cụt, phần đầu file ghi dài hơn thật** (2026-12-28, tự thấy: `kraft work call.mp3` ghi 1671 giây mà chỉ có 1136, mất đúng khúc Sale thua). Tránh: file dài thì giải mã thử tới cuối, đừng tin số ffprobe; cụt thì xem bản .webm cùng tên.
- **Cắt tiếng từ nhầm file** (2026-12-28, người dùng báo: mốc giây là của cmoon 3, đã cắt từ cmoon). Dấu hiệu bỏ qua: nhiều mốc không khớp phổ (1:55 không có cú đấm, 5:37 không có loạt đấm) mà vẫn tự đoán lại mốc. Tránh: từ hai mốc trở lên không khớp thì dừng, so các file khác trong tai-ve hay hỏi người dùng, không tự sửa mốc.
- **Lọt tiếng hét của người khác vào tiếng chiêu** (2026-12-28, người dùng báo: tiếng đặt bẫy C-MOON có Jolyne hét). Vì sao: soi phổ cả dải thì vệt giọng ngân lẫn vào nền, tưởng là nhạc. Tránh: đoạn nào dài hơn nửa giây thì soi thêm phổ 0–4500 Hz; thấy vệt sáng lượn ở 600–1500 Hz thì coi là giọng, cắt bỏ cả đoạn.
- **Stand lái từ xa nhảy cao gấp rưỡi người, vừa đấm liên hoàn vừa nhảy, bay được** (2026-12-28, người dùng báo). Vì sao: tự viết lại cách đi mà chỉ chép lực nhảy, quên sức cản không khí (`frictionAir`) và quên điều kiện `busy` của người. Tránh: viết lại cách di chuyển của người cho thứ khác thì chép đủ mọi điều kiện trong Fighter.update, rồi đo hai bên cạnh nhau.

## Quầng sáng
- **Quầng sáng lộ từng vòng tròn, mép ngoài cứng** (2026-12-28, tự thấy lúc chụp hào quang Ringo). Vì sao: chồng 9 vòng cùng độ đậm. Tránh: dùng `halo` trong src/aura.js (22 vòng, vòng ngoài mờ nhất), xem trên nền tối.
