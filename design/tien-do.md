# Tiến độ

Việc lớn, ý tưởng và những thứ đã có trong game. File này là bản chính; hai bảng Trello được chép từ đây bằng `npm run trello`.
Việc nhỏ nằm ở file khác, cũng lên Trello: việc cần sửa ở design/can-sua.md, việc cần test ở design/can-test.md, tiếng còn thiếu ở design/tieng-can-them.md (máy tự viết).

- Mỗi việc một dòng: `- **Tên** [nhãn, nhãn]: mô tả`. Dòng con `  - [ ] ...` là ô tick trên thẻ.
- Đổi bước của một việc thì chuyển cả dòng sang mục khác, giữ nguyên tên. Làm xong thì xoá dòng (thẻ trên Trello tự được cất đi).
- Mục Xong chờ test: đã làm xong, đã lên web, còn chờ test hay chờ người dùng chơi thử.
- Mục Đã hoàn thiện: chỉ ghi thứ đã lên GitHub Pages và người dùng nói là xong. Chiêu tối thượng làm sau nên không tính là thiếu.
- Bộ chiêu trên thẻ nhân vật tự lấy từ design/bo-chieu.md của bản đang có trên web. Hình thẻ: design/trello/<tên thẻ viết thường, bỏ dấu, nối gạch>.png (nhân vật mới có hình: `node tools/quay-chieu.mjs nhap`).

## Đã hoàn thiện: Nhân vật
- **Viviano Westwood** [Phần 6]: Stand Planet Waves.
- **Sale** [Phần 5]: Stand Kraft Work.
- **Ringo Roadagain** [Phần 7]: Stand Mandom.
- **Jotaro Kujo** [Phần 3]: Stand Star Platinum.
- **DIO** [Phần 3]: Stand The World.
- **Josuke Higashikata** [Phần 4]: Stand Crazy Diamond.

## Đã hoàn thiện: Map
- **CLASSIC**: Sân phẳng, không có cơ chế.
- **CAPE CANAVERAL** [Phần 6]: Pucci và C-MOON đi vòng quanh map. Họ đứng ở mặt nào thì mặt đó thành sàn cho cả hai người chơi, map xoay theo. Không gây sát thương.
- **SUPER FLY** [Phần 4]: Cột điện giữa map. Có người trong cột thì Toyohiro trèo dần lên rồi thoát ra; từ lúc đó ai rời cột sau cùng thì hoá thép dần, kín người là chết. Đánh vào cột thì 2 giây sau đòn dội ngược lại.
- **COLOSSEUM** [Phần 5]: Mỗi trận Chariot Requiem hiện ra một lần: hai người ngủ gục rồi bị tráo xác. Máu đi theo cơ thể, Stand và chiêu đi theo người chơi, tới khi Requiem biến mất.
- **BOHEMIAN RHAPSODY** [Phần 6]: Ba nhóm nhân vật thay phiên chui ra từ cuốn sách. Chạm Van Gogh thì tự bắn mình, chạm Pinocchio thì bị mũi đâm, tới gần đàn dê thì hoá sói. Đánh hạ họ thì bùa tan.

## Đã hoàn thiện: Chế độ, hệ thống
- **2 người chung một máy**: Mỗi người một joystick, một nút chiêu, một nút đổi chiêu.
- **Đấu với máy**: Tự chọn nhân vật cho cả mình lẫn máy. Bốn mức khó: EASY, NORMAL, HARD, EXPERT.
- **COM VS COM**: Hai máy tự đấu, người chơi chọn nhân vật cho cả hai rồi xem, hoặc xem luôn kết quả.
- **Chỉnh nút và phím**: Tự đổi chỗ và cỡ joystick, nút bấm, phím bàn phím; lưu trong máy.
- **Tắt cơ chế map**: Nút GIMMICKS ON/OFF trong SETTINGS.
- **Menu tạm dừng**: Nút ⏸, phím P hoặc Esc.

## Ý tưởng
- **Jonathan Joestar** [Nhân vật]: Đã có hình (kiếm Luck & Pluck), chưa có chiêu. Để sau bản 1.0.
- **Dio Brando, Phần 1** [Nhân vật]: Đã có hình (mặt nạ đá, dao găm, đầu trong lọ), chưa có chiêu. Để sau bản 1.0.
- **Johngalli A.** [Nhân vật]: Stand Manhattan Transfer. Đã có hình, chưa có chiêu.
- **Enrico Pucci** [Nhân vật]: Stand Whitesnake, C-MOON, Made in Heaven. Đã có hình, chưa có chiêu. C-MOON đang đi trên map Cape Canaveral.
- **Death 13** [Nhân vật]: Hình cũ đã xoá, phải vẽ lại từ đầu.
- **Weather Report** [Nhân vật]: Hình cũ đã xoá, phải vẽ lại từ đầu.
- **Chơi offline trên web** [Hệ thống]: Để sau bản 1.0.

## Sẽ làm
- **Chiêu tối thượng** [Bản 1.0, Nhân vật]: Chỉ dùng được khi đạt điều kiện đặc biệt. Điều kiện và số lần dùng riêng từng nhân vật, người dùng đưa ý tưởng.
  - [ ] Viviano Westwood
  - [ ] Sale
  - [ ] Ringo Roadagain
  - [ ] Jotaro Kujo
  - [ ] DIO
  - [ ] Josuke Higashikata
- **Bản cài Android** [Bản 1.0, Hệ thống]: Đóng gói bằng Capacitor, chạy mượt trên máy tầm trung.

## Đang làm
- **PHILADELPHIA SEASIDE** [Bản 1.0, Map]: Bờ biển nơi Gyro đấu Funny Valentine. Gyro cưỡi ngựa chở Lucy chạy trên map, thỉnh thoảng dừng thì khoang sáng Love Train dựng lên; đòn đánh vào vách sáng trúng ngẫu nhiên một người chơi hoặc sinh vật.
  - [x] Cảnh
  - [x] Hình tạm của Gyro, Lucy, Johnny và hai con ngựa
  - [ ] Hình chính thức của Gyro, Lucy, Johnny và hai con ngựa (làm sau)
  - [ ] Cơ chế Love Train (đã làm, chờ duyệt)
- **Map cầu trên sông Nile** [Bản 1.0, Map]: Trận cuối của Jotaro và DIO. Có lúc thời gian tự dừng, cả hai đứng yên; dao hiện ra treo trên đầu ở nhiều chỗ, hết dừng thì rơi xuống.
  - [x] Cảnh
  - [ ] Cơ chế dừng thời gian và dao (đã làm, chờ duyệt)
- **Judge** [Nhân vật]: Chiêu giữ nút ở ô 1 của Jotaro: Star Platinum tóm cổ, đấm liên hoàn, rồi đấm mạnh. Đã làm, chờ duyệt.
- **Muda Knife** [Nhân vật]: Chiêu giữ nút ở ô 2 của DIO: hô MUDA liên tục rồi tự tay ném một con dao 50 sát thương. Đã làm, chờ duyệt.
- **Tiếng mới cho Donut và Inhale** [Tiếng]: DIO nói trước khi The World ra sau lưng đấm; Inhale có tiếng hút mới. Đã làm, chờ duyệt.
- **Tiếng gọi Gold Experience** [Tiếng]: Giorno gọi tên Stand ở Root Surge, Life Giver, Self Heal. Đã làm, chờ duyệt.

## Xong chờ test
- **AIR SUPPLENA ISLAND** [Bản 1.0, Map]: Đảo hố chông nơi Joseph đấu Esidisi (Phần 2). Đứng trên chông mất 5 máu mỗi giây, máu toé liên tục, hết máu là thua; mỗi bước có tiếng đâm xuyên. Làm xong 2026-12-27, người dùng đã duyệt, CHƯA lên web. Còn thiếu tiếng máu phun và tiếng gió biển.
- **Nới bốn map ra rộng 4800** [Bản 1.0, Map]: Cả CLASSIC cũng rộng 4800, hai người vào trận đứng xa nhau gấp đôi ở mọi map. Cape Canaveral, Super Fly, Colosseum, Bohemian Rhapsody rộng bằng các map mới, có thêm cảnh và chỗ đứng. Super Fly và Colosseum vẽ lại sát truyện hơn.
  - [x] Bản phác thảo
  - [x] Cảnh
  - [ ] Chơi thử
- **ĐÃ SỬA, đã lên web: chân còn chạy lúc đứng im** [Nhân vật]: Sửa xong 2026-12-27. Dừng lúc chân nào ở bên nào thì đứng luôn bên đó, hai chân không còn bắt chéo đổi chỗ.
- **ĐÃ SỬA, đã lên web: chân cừu mẹ, cừu con quá nhanh** [Map]: Sửa xong 2026-12-27. Nhịp chân lúc đuổi sói chậm còn khoảng ba giây một vòng bước.
- **DIO'S CASTLE** [Bản 1.0, Map]: Lâu đài nơi Jonathan đấu Dio. Còn dưới 50 máu mà trúng đòn mạnh ở hai bên ban công thì văng ra ngoài, thua ngay.
  - [x] Bản phác thảo
  - [x] Cảnh
  - [x] Cơ chế văng khỏi lâu đài
- **Giorno Giovanna** [Nhân vật]: Stand Gold Experience. Đã làm xong bộ chiêu (USELESS!, Useless Rush, Root Surge, Life Giver, Sensory Overload, Self Heal), đã lên web, chờ test xong.
- **Nhạc nền** [Tiếng]: Nhạc riêng cho menu và trận đấu. Mã và các bài nhạc đã lên web, chờ test xong.
- **CLASH** [Nhân vật]: Hai Stand đấm vào nhau thì nắm đấm chạm nhau ở giữa, không ai mất máu. Đã lên web, chờ test xong.
- **Máy đánh theo tính cách** [Máy]: Mỗi nhân vật do máy cầm có lối đánh riêng. Đã lên web, chờ test xong.
