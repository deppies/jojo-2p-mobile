# Team Battle

Phỏng vấn xong 2026-12-28, bước 1 (đo độ mượt) xong, CHƯA viết mã chế độ. Nghĩa các từ: GLOSSARY.md.

## Người dùng đã chốt (2026-12-28)

### Trận
- Tên trong menu: TEAM BATTLE, nằm ở trang chính, ngang hàng VERSUS và SETTINGS. Thuộc bản 1.0.
- 2 đấu 2: người + người vs máy + máy; người + máy vs máy + máy; người + máy vs người + máy; máy + máy vs máy + máy (ngồi xem).
- 1 đấu 2: người vs máy + máy; người + người vs máy; người vs người + máy; người + máy vs máy.
- Chỉ 2 người thật trên một máy, không chơi qua mạng.
- Hết máu thì gục tới hết trận, xác nằm lại, đòn đi xuyên qua. Cả phe gục thì thua. Cách hồi sinh khác để dành cho nhân vật mới.
- Người gục rồi thì tường, ếch, bẫy, vật đang ghim của họ KHÔNG tan, vẫn theo hạn giờ riêng.
- Người thật gục hết thì vẫn xem tiếp, không có nút bỏ qua (muốn thôi thì thoát bằng menu tạm dừng).

### Đồng đội
- Đòn trúng đồng đội: đủ mọi tác dụng (khựng, đánh bay, xoá tay chân, rút đĩa, nhốt, tách hồn, khoá cổ, ghim...), chỉ không mất máu.
- Đòn do map dội lại (Super Fly) hay chuyển sang (Philadelphia Seaside) thì đồng đội mất máu như mọi người.
- Dừng thời gian: đồng đội cũng bị dừng. Tua: tua cả trận; ai gục trong quãng 6 giây đó thì sống lại, kể cả đối thủ.
- Self Heal của Giorno: đồng đội đứng gần và đứng yên thì chỉ đồng đội được hồi, Giorno không hồi. Đồng đội cử động giữa chừng thì ngừng hồi, phần còn lại mất.
- Crazy Diamond: DORA! và Dorarara Rush trúng đồng đội thì hồi máu cho họ, mỗi cú hồi đúng bằng sát thương của cú đó. Vẫn choáng, vẫn đánh bay, nhưng KHÔNG nhốt vào tường. Mỗi cú trúng mọc lại một tay hay chân đã bị xoá. Không chữa được Josuke, không làm người gục sống lại (theo truyện).

### Máy
- Mỗi máy chọn một mức khó riêng.
- Đánh đối thủ gần nhất; cố tránh ra đòn khi đồng đội đứng trên đường đòn.
- Biết hồi máu cho đồng đội: máy Josuke chủ động đấm đồng đội yếu máu, máy Giorno lại gần để chữa.

### Chuẩn bị trận
- Chọn cặp đấu trước, rồi lần lượt chọn từng nhân vật. Mỗi người chơi chọn được phe trái hay phe phải. Cùng phe chọn trùng nhân vật được.
- Phe một người có hệ số máu và hệ số sát thương riêng, chỉnh ngay ở màn chuẩn bị trận, nhân chồng lên hệ số chung trong SETTINGS, mặc định ×1.
- Xuất phát: mỗi phe một bên, hai đồng đội đứng cạnh nhau.

### Màn hình
- Camera luôn thấy cả 4 người, không chia đôi (trừ lúc C-MOON như cũ). VỀ SAU phải tìm cách chỉnh lại camera cho dễ nhìn hơn: khung 844×390, người cao 80 px lúc xuất phát, 44 px khi cách 2400, 27 px khi ở hai đầu map.
- Người chơi thật có bộ thanh máu và ô chiêu đầy đủ; máy chỉ có thanh máu nhỏ và tên.
- Thu nhỏ thanh máu và ô chiêu của người chơi vì đang to quá, áp dụng cho CẢ Versus.
- Tam giác trên đầu theo màu phe, kèm chữ P1, P2, COM.

### Map
- Chơi được trên mọi map, đủ cơ chế.
- Colosseum: tráo ngẫu nhiên, ai cũng bị tráo (không ai giữ cơ thể mình), hết giờ thì ai về cơ thể nấy. Gục lúc đang tráo: người đang dùng cơ thể đó gục luôn tới hết trận; chủ của cơ thể đã chết vẫn sống, giữ số máu đang có.
- Các map khác: luật áp dụng cho từng người như cũ.

## Tự đặt, đã báo người dùng, người dùng không sửa
- Mức khó từng máy chọn ở màn chuẩn bị trận, mặc định theo COM LEVEL trong SETTINGS.
- Self Heal chữa đồng đội vẫn tổng 50 máu, vẫn mọc lại tay chân cho người được chữa.
- Người đã gục từ trước thì không bị Requiem tráo xác.
- Người gục đang giữ đĩa của ai thì đĩa rơi ra, nhặt lại được.
- Đánh trúng đồng đội không hiện số sát thương, không tính vào điều kiện chiêu tối thượng.

## Tự đặt lúc ghi file, chờ người dùng xem
- Joystick và nút của P1, P2 giữ chỗ như Versus, dù chọn phe nào.
- Đang được máy Giorno chữa thì máy đồng đội biết đứng yên, trừ khi sắp trúng đòn.

## Thứ tự làm
1. Dựng thử 4 nhân vật trên một map, người dùng chạy trên điện thoại xem có giữ được 60fps không. Đạt mới làm tiếp.
   Trang đo đã xong 2026-12-28: design/thu-4-nguoi.html, chạy `node tools/do-4-nguoi.mjs <địa chỉ Wi-Fi của máy tính>`. 4 người là hai cặp đánh riêng (Josuke và Giorno, Okuyasu và Sale), chưa có luật phe.
   Trên máy tính (card Intel Iris Xe, khung 844×390, mỗi lượt 15 giây, đo một lần nên chỉ để tham khảo): CAIRO BRIDGE 2 người 60 fps, 4 người 60 fps; CAPE CANAVERAL 2 người 59 fps, 4 người 44 fps. (Máy tính đang chạy nhiều thứ khác.)
   Điện thoại Samsung của người dùng (chip đồ hoạ Xclipse 550), 2026-12-28, một lần đo, mỗi lượt 15 giây:
   | Map | Người | FPS | 1% khung chậm nhất | Khung quá 20 ms | Tính và vẽ mỗi khung |
   |---|---|---|---|---|---|
   | CAIRO BRIDGE | 2 | 61 | 45 | 7% (lượt đầu, có thể do mới nạp) | 7,7 ms |
   | CAIRO BRIDGE | 4 | 60 | 53 | 0,1% | 8,6 ms |
   | CAPE CANAVERAL | 2 | 60 | 57 | 0,2% | 9,2 ms |
   | CAPE CANAVERAL | 4 | 58 | 33 | 3,5% | 12,1 ms |
   Kết luận: làm được. Map nặng còn ít chỗ dư nên phải đo lại khi có luật thật, và đo trận dài (máy nóng), dừng thời gian, C-MOON.
2. (Đề nghị, chờ người dùng duyệt) Phần nền: một trận chứa được 2 tới 4 người, mỗi người thuộc một phe, chiêu và máy tìm đúng mục tiêu. Versus phải chạy y như cũ.
3. Luật phe: đồng đội không mất máu, gục, thắng thua, hồi máu cho đồng đội.
4. Màn chuẩn bị trận, thanh máu, ô chiêu, dấu trên đầu.
5. Máy: chọn mục tiêu, tránh đồng đội, chữa đồng đội.
6. Luật map cho 3, 4 người.
7. Đo lại trên điện thoại.

## Điều cần biết về mã
- 4 người vẽ tới khoảng 52.000 đỉnh mỗi khung, 2 người khoảng 32.000. Chỗ chứa của `useMesh` (src/gfxmesh.js) là 65.536 đỉnh, nên phải nới khi làm thật; đầy thì hình vẫn vẽ nhưng theo đường chậm.
- Trận đang viết cứng đúng 2 người: `scene.p1`, `scene.p2`, `fighters[1 - i]`, `f.opponent`, chỗ xuất phát, thanh máu, camera, `endMatch`. Chiêu, máy, map đều dựa vào một đối thủ duy nhất, nên phải sửa phần nền này trước.
- Việc này phải sửa máy chung và chiêu, máy của nhân vật cũ. Luật "nhân vật mới không được sửa máy chung" là cho việc thêm nhân vật, không phải việc này.
