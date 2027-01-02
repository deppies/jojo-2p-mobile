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
- **Tưởng ếch, rễ của Giorno dội đòn của đồng đội là lỗi nên tự tắt đi** (2026-12-28, người dùng sửa lại: dội cả đồng đội là đúng). Vì sao: tự suy luật mà không hỏi. Tránh: chỗ nào design/chi-tiet/team-battle.md chưa ghi thì hỏi. Khi viết mã duyệt mọi người thì chọn rõ `targets`, `others`, `isFoe`, `isMate` (src/sides.js), nhớ người bằng `seat`, đừng viết cho đúng 2 người.
- **Self Heal chữa đồng đội bị ngắt giữa chừng khi chân vừa mọc lại** (2026-12-28, tự thấy lúc thử). Vì sao: xét "đứng yên" bằng tốc độ, chân mọc thì người nhổm lên. Tránh: hỏi người chơi có cử động không thì xét nút đang bấm.
- **Đo bằng bộ mô phỏng thấy tiếng hết dừng thời gian sai** (2027-01-02, tự thấy lúc test). Vì sao: `st.wave` chỉ được xoá trong `drawWave` (timestop.js), mà bộ mô phỏng tắt hàm vẽ nên nó không bao giờ xoá; `resumeCall`, `stop_tick` đọc nó nên kết quả đo sai, dù trong game vẫn đúng. Tránh: đừng đổi trạng thái luật trong hàm vẽ; khi đo bằng bộ mô phỏng thì soát xem có trạng thái nào chỉ hàm vẽ mới đổi, có thì bù.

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
- **Tự miễn phản đòn cho đồng đội** (2026-12-28, người dùng sửa: ếch dội lại vẫn mất máu, True Man's World vẫn bắn trả). Vì sao: suy rộng luật "đồng đội không mất máu" ra cả phản đòn. Tránh: phản đòn mới thì kích hoạt với mọi người. Rồi lại suy rộng tiếp sang chiều kia: thấy ếch dội làm mất máu nên cho cả đạn Ringo, acid làm mất máu, cũng sai. Người dùng chốt cho chiêu nào thì chỉ áp dụng chiêu đó, chiêu khác thì hỏi.
- **Người thứ ba xuất phát trên bãi chông AIR SUPPLENA** (2026-12-28, tự thấy). Vì sao: chia đều chỗ đứng giữa hai chỗ xuất phát mà quên hố ở giữa. Tránh: đặt người, đặt đồ ở chỗ mới thì thử trên cả 9 map (`spawnSpots`).
- **Người chết làm kẹt cơ chế map khi trận còn chạy** (2026-12-28, tự thấy: Super Fly giữ mãi người đã hoá thép, Requiem bắt xác nhổm dậy, Bohemian Rhapsody tính cả xác). Vì sao: cơ chế viết lúc có người chết là hết trận. Tránh: cơ chế map duyệt `r.fighters` thì hỏi "người này gục rồi thì sao".
- **Biết trúng đòn bằng cách xem tổng máu phe kia có giảm không** (2026-12-28, tự thấy ở Super Fly). Vì sao: đông người thì máu giảm có thể do người khác. Tránh: đọc `attack.landed`.
- **Câu "Toki wa ugokidasu" bị mất sau Muda Knife, Donut, hoặc khi hai người cùng dừng thời gian** (2026-12-28, người dùng nghi, đúng là lỗi). Vì sao: `f.attack` vẫn giữ đòn cũ đã xong nên tưởng còn đang hô; và cả lần dừng chỉ nhớ một dấu "đã nói" cho mọi người. Tránh: hỏi "đang ra đòn không" thì so `now < a.end`; dấu ghi theo người thì lưu riêng từng người.
- **Máy Pucci đứng đơ tới hết trận sau Melting Illusion** (2026-12-28, tự thấy). Vì sao: `f.attack` không tự xoá khi đòn xong, mã chỉ hỏi loại đòn mà không xét giờ. Tránh: hỏi "đang ra đòn gì" thì luôn kèm `now < f.attack.end`.
- **C-MOON bám dưới bục mỏng không chui qua được** (2026-12-28, tự thấy). Vì sao: máy thả nút lên ngay khung vừa bay. Tránh: thao tác phải giữ nút thì giữ tới khi xong hẳn.
- **Hai máy đứng nhìn nhau mãi ở DIO'S CASTLE** (2026-12-28, tự thấy). Vì sao: cả hai yếu máu, cùng lùi khi tới gần 300 px. Tránh: luật lùi, luật đợi thì phải có một bên được miễn.
- **Toạ độ thành NaN lúc dừng thời gian** (2026-12-28, tự thấy, có sẵn cả ở VERSUS). Vì sao: lời khuyên của map không có `move`, máy gán thẳng thành undefined. Tránh: đọc `advise` thì dùng `hop ?? move` và có giá trị thay.
- **Đoán sai nguyên nhân rồi ghi vào sổ** (2026-12-28: ghi là do nhử đòn, thật ra là ba lỗi trên). Tránh: in máy đang nghĩ gì ở trận kẹt rồi mới ghi nguyên nhân.
- **Zero Gravity chỉ chặn dao đầu của Checkmate** (2026-12-28, tự thấy lúc test). Vì sao: năm dao chạm cùng một khung, chặn dao đầu xong thì đòn chờ đã hết. Tránh: đòn phản phải nhớ kẻ vừa bị phản và chặn mọi thứ của họ trong cùng khung (`foiled` trong pucci.js); thử với đòn nhiều viên.
- **Người dính Van Gogh bị văng lên quá trời lúc có C-MOON** (2026-12-28, tự thấy). Vì sao: điểm giữ tay `mods.hand` tính theo mặt đất, không xoay theo người đang đứng ngang. Tránh: thứ gì đặt toạ độ lên người thì chạy trong `inFrame(scene, f.lay, …)`, và `turnMan` phải xoay nó.
- **Hai máy đứng nhìn nhau hàng phút khi có C-MOON** (2026-12-28, tự thấy). Vì sao: bốn thứ cộng lại: Stand kẹt sau đồ vật, vừa đi vừa giữ lên nên không bay được, đang đi vòng góc thì quên hướng lúc hụt chân, Pucci ở trên tường không xuống. Tránh: máy đã chọn một hướng vòng thì giữ tới khi sang mặt khác; đo đoạn dài nhất không ai mất máu chứ không chỉ đếm lỗi mã.
- **Judge kêu hai lần tiếng Stand hiện ra** (2026-12-28). Vì sao: Stand hiện ra ngay lúc còn đang giữ nút, chưa biết là chiêu nào. Tránh: ô có bản bấm và bản giữ thì đợi rõ bản nào rồi mới kêu.
- **Trang thử nạp hai bản của cùng một file** (2026-12-28, lỗi lúc test). Vite thêm `?t=` vào file vừa sửa, `import('/src/…')` trong trang thì ra bản khác nên C-MOON giả không có trọng lực. Tránh: lấy đúng địa chỉ từ `performance.getEntriesByType('resource')`.
- **Giữ ô 4 không bao giờ ra Rubble Lock** (2026-12-29, tự thấy lúc test bằng phím thật). Vì sao: khối `rubble` trong TUNE có hai mục cùng tên `hold` (giữ nút 200 ms, đá treo 20.000 ms), mục sau đè mục trước mà không báo gì; ảnh chụp và máy không lộ ra vì ép thẳng bản giữ (`held: true`). Tránh: thêm số vào TUNE thì tìm xem tên đó đã có trong khối chưa; chiêu có bấm và giữ thì phải thử bằng phím thật.
- **Trận sập khi Boot Kick chạm Dead Stop hay thế phản đòn của Pucci** (2026-12-29, tự thấy; phần Pucci có từ trước). Vì sao: `Fighter.standFist` đọc `plan.fist` của cú đấm mà Westwood không có Stand nên không có `plan`. Tránh: hỏi nắm đấm của người đang đánh thì nhớ có người không có Stand.
- **Máy không bao giờ đỡ kịp đạn** (2026-12-29, tự thấy). Vì sao: giờ phản ứng tính lại từ đầu lúc đạn rời nòng, và bấm trễ hai khung. Tránh: vật bay cùng một loạt thì nhớ giờ thấy lần đầu; đo bằng số lần đỡ được, đừng chỉ đọc mã.
- **Máy Sale đã được dạy bắn Tap Shot sớm mà hầu như không bắn** (2026-12-29, người dùng nhắc). Vì sao: trong lúc gõ, máy chọn sẵn chiêu khác nên đổi khỏi ô 3, bấm không ra. Tránh: máy đang làm việc cần bấm lại đúng ô thì `steer` phải giữ ô đó tới khi xong; dạy xong thì đếm số lần nó làm thật.
- **Đánh ếch của Giorno lúc dừng thời gian trông như bị dội ngay** (2026-12-29, người dùng báo). Vì sao: máu thì dồn đúng, nhưng chùm sáng, chữ, tiếng và cú khựng nổ ngay lúc đánh; đọc mã thấy có dồn đòn nên trả lời là đúng rồi. Tránh: việc hoãn lại thì hoãn cả hình, tiếng, rung; người dùng nói về cái họ thấy thì chạy thử mà nhìn, đừng trả lời theo mã.
- **Đặt nhầm luật game khi người dùng chỉ muốn dạy máy** (2026-12-29, người dùng sửa: "Đặt giới hạn tua 10 lần" là cho máy cầm Ringo). Tránh: đang nói chuyện máy thì yêu cầu tiếp theo cũng là về máy; không rõ thì hỏi.
- **Máy ngại vào gần khi Sale đang có vật ghim, để Sale đứng xa bắn mãi** (2026-12-29, người dùng thấy). Vì sao: thấy sắp búng vật thì máy nhảy lùi, và vẫn đứng ngoài tầm tay mà nhử. Tránh: đối thủ có vật treo sẵn (`loaded`) thì áp sát, né bằng cách nhảy tới; chỉ tay súng mới lùi.
- **Dạy máy né vật dội đòn làm Sale thua nhiều hơn** (2026-12-29, đo thấy). Vì sao: vòng qua thì bỏ mất thế đứng chờ ghim đạn; đòn tay quét qua sinh vật mà vẫn tới đối thủ thì đánh còn lời. Tránh: dạy máy chung xong phải đo từng cặp, so mã cũ với mã mới; nhân vật không hợp thì khai `waits`.
- **Trang chỉnh số không có mục reach của Kinetic Punch** (2026-12-29, người dùng thấy). Vì sao: tầm với viết thẳng trong Fighter.js, không nằm trong TUNE. Tránh: chiêu nào có tầm với thì khai `reach` trong TUNE, máy tính khoảng cách theo `longer`.

## Quầng sáng
- **Quầng sáng lộ từng vòng tròn, mép ngoài cứng** (2026-12-28, tự thấy lúc chụp hào quang Ringo). Vì sao: chồng 9 vòng cùng độ đậm. Tránh: dùng `halo` trong src/aura.js (22 vòng, vòng ngoài mờ nhất), xem trên nền tối.
- Loạt đấm bị Dead Stop chặn mà tia trúng đòn vẫn nháy trên đầu Sale (2026-12-29): stepFlurry vẽ `barrageHit` trước khi gọi `applyHit`. Chiêu chặn đòn mới thì phải hỏi trước lúc vẽ, cả ở checkStandHits lẫn stepFlurry (`stopping`).

## Sinh vật của Giorno
- **Cá giãy dưới đất gần như không dội đòn** (2026-12-29, máy thử thấy): nó nằm sát đất mà nắm đấm ngang cao hơn 100 điểm nên không chạm tới. Tránh: sinh vật có luật "đánh vào thì dội" phải thử với đấm ngang thật; cá giờ quẫy bật tới ngang ngực (`fish.hop`). Rắn, rễ nằm sát đất: phải đấm chúc xuống mới trúng.

## Super armor, hyper armor
- **Judge vẫn bị Guard Toss, Deadlock túm được** (2026-12-30, đọc mã thấy, chưa thử trong trận, CHƯA SỬA): bo-chieu.md ghi không gì cắt được, nhưng chỗ túm trong moves/westwood.js chỉ hỏi `standsFirm` và `erasing`, quên `judging`. Tránh: mức giáp hỏi ở một hàm chung, đừng kể tên từng chiêu ở từng chỗ.
