# Kho tiếng cắt sẵn

Mỗi mp3 người dùng đưa thì cắt HẾT thành từng đoạn vào một thư mục ở đây, kể cả đoạn chưa dùng, để làm chiêu mới còn lấy ra dùng.
Mỗi thư mục có `chu-thich.json`: `source` (file gốc), `clips` gồm `file`, `from`, `to` (giây trong file gốc), `note` (nghe như gì), `used` (tiếng nào trong game đang dùng, trống là chưa dùng).

- Nghe và xem chú thích: http://localhost:5173/design/nghe-tieng.html, mục "Kho tiếng".
- Lấy ra dùng: cắt gọn, chỉnh độ to rồi lưu thành `src/audio/files/<tên tiếng>.mp3`, và ghi tên tiếng vào `used`.
- Kho không nằm trong bản game nên không làm game nặng thêm.
- Các thư mục `<tên>-voice` có thêm `loi.txt`: lời cả file do máy nghe (whisper.cpp), kèm giây. Tìm câu cho chiêu mới thì tìm ở đây trước.

## Cách làm

1. `node tools/soi-tieng.mjs "tai-ve/Ten.mp3" <thư mục ảnh>`: vẽ hình sóng, phổ cả file. Thêm giây bắt đầu và độ dài thì vẽ to riêng khúc đó.
2. Soi phổ, ghi chỗ nào là giọng ra một file chữ (`v 1-2.3;r 4-8.4;...`, cách ghi ở đầu tools/chia-tieng.mjs). Máy không tự phân biệt được giọng với nhạc.
3. `node tools/chia-tieng.mjs "tai-ve/Ten.mp3" design/kho-tieng/<thư mục> <tiền tố> <file giọng>`: máy chia phần còn lại, viết `chu-thich.json` phủ hết file.
4. `node tools/cat-tieng.mjs design/kho-tieng/<thư mục>`: cắt cả kho lẫn tiếng ghép vào game. Thêm chữ `game` ở cuối thì chỉ làm lại tiếng trong game.

Mục `game` ghép được nhiều lớp từ nhiều file, trừ nhạc nền (`noise`, `center`), bỏ nốt ngân (`untone`), nối vòng (`loop`); xem đầu tools/cat-tieng.mjs.
`ghep-chung/` chỉ có mục `game`: tiếng menu. Mục `bo` là công thức 69 tiếng chung người dùng bảo bỏ 2026-12-25 (một đoạn dùng lại cho nhiều chỗ nên nghe giống nhau, giống tiếng cũ): bỏ vì người dùng chê nghe như cũ, muốn dùng lại thì soát từng đoạn không có giọng.
Đã ghép vào game thì vẽ phổ file ra soát lại, không để lẫn giọng hay nhạc (người dùng đã phải báo lỗi này 2026-12-25).

KHÔNG lọc nhạc nền hay khử vang (`noise`, `center`, `untone`) cho tiếng trong game (người dùng chốt 2026-12-25): lọc làm tiếng bị vọng và lỗi. Cắt nguyên bản, còn nhạc cũng được; muốn sạch hơn thì chọn đoạn khác ít nhạc hơn.

Dùng lại tiếng (người dùng chốt 2026-12-25): đoạn nào hợp nhiều chỗ thì dùng lại cho nhiều chỗ, nhiều nhân vật, miễn là KHÔNG có giọng nói, giọng hô. KHÔNG phải tiếng nào cũng dùng lại (người dùng chốt 2026-12-25): từng chỗ phải xét có hợp không (chất liệu, độ nặng, động tác, độ dài). Không hợp thì cắt đoạn riêng từ mp3 của đúng Stand đó; không có đoạn hợp thì để im và báo người dùng, đừng gán đại. Câu nào chưa chắc lời thì ghi "đoán", đừng coi là chắc.

## Luật tiếng và nhạc trong game (tách từ CLAUDE.md)
- Tiếng trong game CHỈ lấy từ mp3 người dùng đưa (file src/audio/files/<tên tiếng>.mp3), danh sách tên ở src/audio/bank.js; chưa có file thì chỗ đó im. Người dùng bảo bỏ hết tiếng ghép từ mẫu CC0 và tiếng dựng bằng mã 2026-12-25: KHÔNG làm lại kiểu đó. Âm lượng: SOUND trong SETTINGS và menu tạm dừng.
- Nhạc nền (người dùng chốt 2026-12-26): src/audio/music/menu/ (nhạc chill, phát ở menu) và battle/ (nhạc sôi động, phát trong trận), bốc ngẫu nhiên, lấy hết bài người dùng tải ở tai-ve/music. Mã: src/audio/music.js; nén bài mới: tools/nen-nhac.mjs. Âm lượng: MUSIC trong SETTINGS và menu tạm dừng.
- Thêm nhân vật, chiêu, cơ chế map, nút bấm mới thì BẮT BUỘC thêm tên tiếng vào BANK và chỗ gọi (lấy đà, ra đòn, trúng), để có mp3 là kêu ngay; báo người dùng tiếng nào còn thiếu. Chỗ thêm: mục "Thêm hay sửa một chiêu" trong design/ban-do-ma.md. Nghe thử: design/nghe-tieng.html.
- Phong cách tiếng (người dùng chốt 2026-12-24): HOÀNH TRÁNG, UY LỰC, nghe là biết đòn nặng cỡ nào (nhẹ < vừa < mạnh < cực mạnh). KHÔNG kiểu arcade, KHÔNG nốt nhạc, kèn, giọng ca dựng bằng mã (người dùng đã chê). Tự quyết cách làm tiếng, không hỏi từng bước; tải thêm file thì vẫn hỏi.
- Cắt mp3 người dùng đưa (người dùng chốt 2026-12-25): cắt HẾT thành từng file nhỏ vào design/kho-tieng/<tên>/, kể cả đoạn chưa dùng, kèm chu-thich.json (nghe như gì, giây mấy trong file gốc, đang dùng ở đâu). Làm chiêu mới thì tìm trong kho này trước. KHÔNG lọc nhạc nền, khử vang (người dùng chốt 2026-12-25: lọc bị vọng, lỗi), cắt nguyên bản.
- Dùng lại tiếng (người dùng chốt 2026-12-25): tiếng nào hợp nhiều chỗ thì DÙNG LẠI cho nhiều chỗ, nhiều nhân vật, không cần mỗi chỗ một đoạn riêng. Tiếng dùng lại KHÔNG ĐƯỢC có giọng nói, giọng hô; giọng của ai chỉ dùng cho người đó. KHÔNG phải tiếng nào cũng dùng lại (người dùng chốt 2026-12-25): từng chỗ phải xét có hợp không (chất liệu, độ nặng, động tác, độ dài). Không hợp thì cắt đoạn riêng từ mp3 của đúng Stand đó; không có đoạn hợp thì để im và báo người dùng, đừng gán đại. Cách làm: design/kho-tieng/README.md.
- Bẫy của Kinetic Punch vô hình nên KHÔNG có tiếng riêng lúc đặt, để không lộ chỗ.
