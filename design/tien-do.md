# Tiến độ

Việc lớn, ý tưởng và những thứ đã có trong game. File này là bản chính; hai bảng Trello được chép từ đây bằng `npm run trello`.
Việc nhỏ nằm ở file khác, cũng lên Trello: việc cần sửa ở design/can-sua.md, việc cần test ở design/can-test.md, tiếng còn thiếu ở design/tieng-can-them.md (máy tự viết).

- Mỗi việc một dòng: `- **Tên** [nhãn, nhãn]: mô tả`. Dòng con `  - [ ] ...` là ô tick trên thẻ.
- Đổi bước của một việc thì chuyển cả dòng sang mục khác, giữ nguyên tên. Làm xong thì xoá dòng (thẻ trên Trello tự được cất đi).
- Mục Important: các link hay dùng, mỗi link một dòng. Có trang mới hay đổi địa chỉ thì sửa ở đây.
- Mục Xong chờ test: làm xong là chuyển vào đây ngay, còn chờ test hay chờ người dùng chơi thử; ghi rõ đã lên web hay chưa.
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
- **CAPE CANAVERAL** [Phần 6]: Pucci đi lại trên map. Lúc C-MOON hiện ra, hai người chơi rơi ngang ra xa Pucci, đứng ngang trên tường và mặt bên đồ vật. Không gây sát thương.
- **SUPER FLY** [Phần 4]: Cột điện giữa map. Có người trong cột thì Toyohiro trèo dần lên rồi thoát ra; từ lúc đó ai rời cột sau cùng thì hoá thép dần, kín người là chết. Đánh vào cột thì 2 giây sau đòn dội ngược lại.
- **COLOSSEUM** [Phần 5]: Mỗi trận Chariot Requiem hiện ra một lần: hai người ngủ gục rồi bị tráo xác. Máu đi theo cơ thể, Stand và chiêu đi theo người chơi, tới khi Requiem biến mất.
- **BOHEMIAN RHAPSODY** [Phần 6]: Ba nhóm nhân vật thay phiên chui ra từ cuốn sách. Chạm Van Gogh thì tự bắn mình, chạm Pinocchio thì bị mũi đâm, tới gần đàn dê thì hoá sói. Đánh hạ họ thì bùa tan.
- **CAIRO BRIDGE** [Phần 3]: Cầu trên sông Nile, trận cuối của Jotaro và DIO. Có lúc thời gian tự dừng, cả hai đứng yên; dao hiện ra treo trên đầu ở nhiều chỗ, hết dừng thì rơi xuống.

## Đã hoàn thiện: Chế độ, hệ thống
- **2 người chung một máy**: Mỗi người một joystick, một nút chiêu, một nút đổi chiêu.
- **Đấu với máy**: Tự chọn nhân vật cho cả mình lẫn máy. Bốn mức khó: EASY, NORMAL, HARD, EXPERT.
- **COM VS COM**: Hai máy tự đấu, người chơi chọn nhân vật cho cả hai rồi xem, hoặc xem luôn kết quả.
- **Chỉnh nút và phím**: Tự đổi chỗ và cỡ joystick, nút bấm, phím bàn phím; lưu trong máy.
- **Tắt cơ chế map**: Nút GIMMICKS ON/OFF trong SETTINGS.
- **Menu tạm dừng**: Nút ⏸, phím P hoặc Esc.

## Important
- **Link: chơi game**: https://deppies.github.io/jojo-2p-mobile/ (bản trên web, gửi bạn bè được; điện thoại thì xoay ngang máy)
- **Link: chơi bản đang làm**: http://localhost:5173/ (chỉ mở được trên máy tính đang chạy `npm run dev`)
- **Link: xem toàn bộ ngoại hình nhân vật, Stand, đồ vật**: http://localhost:5173/design/tat-ca.html (chỉ mở được trên máy tính đang chạy `npm run dev`)
- **Link: trang chỉnh số**: http://localhost:5173/design/chinh-so.html (chỉ mở được trên máy tính đang chạy `npm run dev`)
- **Link: xem dáng tạo dáng**: http://localhost:5173/design/thu-tao-dang.html (chỉ mở được trên máy tính đang chạy `npm run dev`)
- **Link: xem cảnh map**: http://localhost:5173/design/thu-map.html?map=canaveral (chỉ mở được trên máy tính đang chạy `npm run dev`). Đổi chữ sau `map=` để xem map khác.
- **Link: nghe tiếng**: http://localhost:5173/design/nghe-tieng.html (chỉ mở được trên máy tính đang chạy `npm run dev`)
- **Link: tải mp3 từ YouTube**: http://localhost:5173/design/tai-mp3.html (chỉ mở được trên máy tính đang chạy `npm run dev`)
- **Link: mã nguồn GitHub**: https://github.com/deppies/jojo-2p-mobile
- **Link: bảng Trello đã hoàn thiện**: https://trello.com/b/5OJjOuZb (công khai, gửi bạn bè xem được)

## Ý tưởng
- **Jonathan Joestar** [Nhân vật]: Đã có hình (kiếm Luck & Pluck), chưa có chiêu. Để sau bản 1.0.
- **Dio Brando, Phần 1** [Nhân vật]: Đã có hình (mặt nạ đá, dao găm, đầu trong lọ), chưa có chiêu. Để sau bản 1.0.
- **Johngalli A.** [Nhân vật]: Stand Manhattan Transfer. Đã có hình, chưa có chiêu.
- **Johnny Joestar** [Nhân vật]: Bị liệt chân nên có cách di chuyển riêng, khác hẳn người khác. Chưa bàn chi tiết.
- **Death 13** [Nhân vật]: Hình cũ đã xoá, phải vẽ lại từ đầu.
- **Weather Report** [Nhân vật]: Hình cũ đã xoá, phải vẽ lại từ đầu.
- **Chơi offline trên web** [Hệ thống]: Để sau bản 1.0.

## Sẽ làm
- **Giáp và endlag cho mọi chiêu** [Bản 1.0, Hệ thống]: Super armor, hyper armor, đòn xuyên giáp, endlag trúng và trượt, hồi chiêu chạy từ lúc hết chiêu, người và Stand nhấp nháy màu lúc có giáp. Luật và bảng số đã chốt 2026-12-30 ở design/giap-endlag.md; chưa viết mã.
- **Chiêu tối thượng** [Bản 1.0, Nhân vật]: Chỉ dùng được khi đạt điều kiện đặc biệt. Điều kiện và số lần dùng riêng từng nhân vật, người dùng đưa ý tưởng.
  - [ ] Viviano Westwood
  - [ ] Sale
  - [ ] Ringo Roadagain
  - [ ] Jotaro Kujo
  - [ ] DIO
  - [ ] Josuke Higashikata
- **TEAM BATTLE** [Bản 1.0, Hệ thống]: Đấu theo phe, 3 hoặc 4 người, mỗi người chọn TEAM 1 tới TEAM 4, người và máy ghép tuỳ ý, chơi trên mọi map. Đánh trúng đồng đội không mất máu; Giorno và Josuke hồi máu được cho đồng đội.
  - [x] Chốt luật (2026-12-28)
  - [x] Trang đo 4 nhân vật (2026-12-28)
  - [x] Phần nền: một trận chứa 2 tới 4 người, chia phe (2026-12-28)
  - [x] Luật phe: đồng đội không mất máu, Josuke và Giorno chữa đồng đội (2026-12-28)
  - [x] Màn chuẩn bị trận, thanh máu và ô chiêu nhỏ lại, dấu P1, P2, COM (2026-12-28)
  - [x] Đo độ mượt trên điện thoại: 4 người được 58–60 fps (2026-12-28)
  - [x] Máy tránh đánh đồng đội, đi chữa đồng đội (2026-12-28)
  - [x] Luật map cho 3, 4 người (2026-12-28)
  - [x] Đo lại độ mượt với luật thật, trên máy tính (2026-12-28)
  - [ ] Kiểm độ mượt bản này trên điện thoại
  - [x] Thu nhỏ thanh máu và ô chiêu của người chơi, cả ở Versus (2026-12-28)
  - [ ] Về sau: chỉnh camera cho dễ nhìn khi 4 người đứng xa nhau
- **Bản cài Android** [Bản 1.0, Hệ thống]: Đóng gói bằng Capacitor, chạy mượt trên máy tầm trung.

## Đang làm
- **Làm lại Sale** [Phần 5, Nhân vật]: Bộ chiêu và số cân bằng, giữ nguyên hình. Người dùng chốt 2026-12-29: lối chơi chính là khoá người, đặt bẫy; giữ cả 4 chiêu, đòn thường và hai nội tại; sửa chỗ phụ thuộc đối thủ ném đồ và chỗ chậm, hay phải đứng yên. Viết mã xong 2026-12-29, đã test, người dùng duyệt 2026-12-29.
  - [x] Chốt bộ chiêu mới, phác thảo (duyệt 2026-12-29, ghi ở design/chi-tiet/sale.md)
  - [x] Viết mã, máy
  - [x] Test, đo tỉ lệ thắng (số ở design/can-sua.md)
  - [x] Người dùng duyệt
- **Làm lại Giorno** [Phần 5, Nhân vật]: Thêm ba chiêu giữ nút Piranha Toss, Tree of Life, Cold Blood, hồi riêng từng chiêu; Sensory Overload với xa hơn; Root Surge, Life Giver hồi tính từ lúc tung. Đã viết mã và test bằng máy 2026-12-29, người dùng đã duyệt; Piranha Toss còn 15 máu, hồi 16 giây; Cold Blood 8 máu, hồi 22 giây.
- **Enrico Pucci** [Bản 1.0, Phần 6, Nhân vật]: Đã viết xong mã Whitesnake và C-MOON 2026-12-27, đã test 2026-12-28, đã lên web 2026-12-29. Made in Heaven bàn sau; tiếng Whitesnake, C-MOON, 14 từ đã ghép. Người dùng duyệt, đã commit 2026-12-28.
  - [x] Chọn Stand: cả ba, đổi ngay trong trận
  - [x] Bộ chiêu Whitesnake, C-MOON
  - [ ] Bộ chiêu Made in Heaven, cách lên (bàn sau)
  - [x] Tư thế ra chiêu của Whitesnake, C-MOON (duyệt 2026-12-27)
  - [x] Hình Green Baby (duyệt 2026-12-27)
  - [x] Ngoại hình Pucci, Whitesnake, C-MOON (duyệt 2026-12-27)
  - [x] Dáng tạo dáng (duyệt 2026-12-27)
  - [x] Hiệu ứng lòi đĩa kiểu anime/manga (duyệt 2026-12-27)
  - [x] Mã chiêu, máy của Whitesnake và C-MOON (viết xong 2026-12-27)
  - [x] Sửa chiêu theo góp ý sau khi chơi thử, bốn lượt (2026-12-28, chờ duyệt)
  - [ ] Test, cân bằng Whitesnake và C-MOON
  - [x] Tiếng Whitesnake: cắt từ ba mp3 người dùng đưa, đã ghép (2026-12-28, chờ người dùng nghe)
  - [x] Tiếng C-MOON, 14 từ (ghép 2026-12-28, chờ người dùng nghe)
  - [ ] Tiếng Green Baby, rút tay Heart Pierce, đếm ngược mất hai đĩa (chưa có mp3)
  - [x] C-MOON: trọng lực lấy Pucci làm tâm, thay kiểu xoay map; đi được trên mặt bên đồ vật; chia đôi màn hình khi xa nhau (viết mã 2026-12-28, chờ người dùng chơi thử)
- **PHILADELPHIA SEASIDE** [Bản 1.0, Map]: Bờ biển nơi Gyro đấu Funny Valentine. Gyro cưỡi ngựa chở Lucy chạy trên map, thỉnh thoảng dừng thì khoang sáng Love Train dựng lên; đòn đánh vào vách sáng trúng ngẫu nhiên một người chơi hoặc sinh vật.
  - [x] Cảnh
  - [x] Hình tạm của Gyro, Lucy, Johnny và hai con ngựa
  - [ ] Johnny chạy ở lớp cuối, sau sóng (đã làm, đã lên web, chờ chơi thử)
  - [ ] Hình chính thức của Gyro, Lucy, Johnny và hai con ngựa (làm sau)
  - [ ] Cơ chế Love Train (đã làm, chờ duyệt)
  - [ ] Sửa lỗi: dừng thời gian đánh vào vách không bị chuyển đòn, người trong khoang bị đòn chuyển trúng (đã sửa, đã lên web, chờ chơi thử)
- **Tiếng gọi Star Platinum** [Tiếng]: Jotaro hô "Star Platinum!" ở Judge và Star Platinum: The World. Đã làm, đã lên web 2026-12-27, chờ chơi thử.
- **Dáng đi của Pucci và C-MOON** [Map]: Cape Canaveral: Pucci bước dài, thẳng lưng, tay để thấp; C-MOON lướt theo sau, một tay giơ xoè, chân thõng, theo ảnh anime. Làm xong 2026-12-27, người dùng xem GIF, tạm duyệt, chờ chơi thử, đã lên web 2026-12-27.
- **Aura của Pucci** [Map]: Pucci và C-MOON trên Cape Canaveral có lửa aura xanh lá. Đã làm, đã lên web 2026-12-27, chờ chơi thử.
- **Tiếng đổi trọng lực** [Tiếng]: Cape Canaveral: Pucci gọi C-MOON, tiếng nổ rền trúng lúc map xoay. Đã làm, đã lên web 2026-12-27, chờ chơi thử.
- **Tiếng Love Train** [Tiếng]: Philadelphia Seaside: tiếng rền từ lúc vách sáng to hiện ra tới lúc tắt, không có giọng gọi. Đã làm, đã lên web 2026-12-27, chờ chơi thử.
- **Đập vào mép màn hình** [Hệ thống]: Bị đánh văng đủ nhanh thì mép trái, mép phải màn hình cũng đập vào được như tường: dính lại, nứt, mất 5 máu. Đã làm, đã lên web 2026-12-27, chờ chơi thử.

## Xong chờ test
- **Ô RANDOM ở màn chọn nhân vật** [Hệ thống]: Dấu hỏi chấm, có ở VERSUS và TEAM BATTLE; mỗi trận, kể cả chơi lại, bốc một nhân vật mới. Làm xong 2026-12-29, đã lên web cùng ngày.
- **Máy tự đổi cách đánh theo thông số** [Máy]: Chỉnh sát thương, tầm, lấy đà của chiêu thì máy tự dùng chiêu nhiều hay ít hơn, đứng xa hay gần hơn. Đủ 9 nhân vật, viết xong 2026-12-28. Okuyasu đã test, 8 người còn lại test 2026-12-28, đã lên web 2026-12-29.
  - [x] Okuyasu
  - [ ] Người dùng chơi thử, duyệt
  - [x] Viết cho 8 nhân vật còn lại
  - [ ] Test 8 nhân vật còn lại
- **Sửa máy Pucci** [Máy]: Phản đòn xong nối ngay Disc Steal hay Heart Pierce, chịu đọc 14 từ hơn, cầm C-MOON thì dùng đủ chiêu và không đấm chữa cho đối thủ. Disc Steal chưa có đĩa lòi: chặt 30 máu. Sửa lỗi văng trận khi Ringo gặp Pucci lái C-MOON. Làm xong 2026-12-28, chờ người dùng chơi thử.
- **Máy biết đánh Stand đang lái từ xa** [Máy]: Mọi nhân vật nhắm Stand hay Pucci tuỳ bên nào gần hơn. Máy Pucci: chỉ đọc từ lúc còn đủ thời gian, lái Whitesnake vòng ra sau lưng, C-MOON đấm lộn ngược một lần rồi giữ khoảng cách. Sửa lỗi ô 4 ra theo hướng Pucci lúc đang lái Stand. Làm xong 2026-12-28, chờ người dùng chơi thử.
  - Đo: máy Pucci thắng 43 trong 192 trận (22%), trước khi sửa 54 trong 192 (28%, lúc đối thủ chưa biết đánh Stand). Có sẵn C-MOON: 23 trong 64, trước là 30 trong 64.
- **Pucci choáng thì không lái được Stand; máy Pucci săn đĩa** [Máy]: Sửa lỗi đang choáng vẫn bật, tắt, lái Stand. Máy làm họ choáng rồi mới Disc Steal (trúng 23 trong 30 lần, trước 23 trong 62), thả Stand xa hơn. Làm xong 2026-12-28, chờ người dùng chơi thử. Tỉ lệ thắng gần như chưa đổi.
- **The Hand đứng sau lưng lúc Okuyasu tự đấm** [Okuyasu]: Stomp Rush, xong 2026-12-28, chờ người dùng duyệt.
- **Sửa máy các nhân vật còn lại** [Máy]: DIO chịu ném Muda Knife, Jotaro dùng Judge khi họ kẹt trong một đòn và hít ngắt chiêu dài, Okuyasu chỉ quẹt Erase Rush lúc họ khó chạy, Josuke dựng tường chắn người bắn xa, Giorno chữa lúc ếch che ngực, Westwood túm xuyên ếch và phản đòn. Xong 2026-12-28, chờ người dùng chơi thử.
  - Đo 576 trận mỗi bản (NORMAL và EXPERT), tỉ lệ thắng trước → sau: Jotaro 66 → 64, DIO 56 → 70, Giorno 45 → 38, Josuke 45 → 50, Sale 45 → 43, Westwood 48 → 41, Ringo 87 → 86, Okuyasu 47 → 41, Pucci 11 → 19. Lệch dưới khoảng 12 điểm có thể chỉ là may rủi.
- **Tạo dáng lúc đứng yên** [Hệ thống]: Đứng yên 3 giây không làm gì, hoặc thắng trận, thì nhân vật tạo dáng theo ảnh gốc, Stand hiện ra tạo dáng cùng. Làm xong 2026-12-27, chờ người dùng duyệt hình, đã test, đã lên web 2026-12-27. Tiếng: xem việc "Câu nói lúc tạo dáng".
- **Tia sáng lúc Ringo chết** [Ringo]: Bị hạ gục thì mấy tia sáng từ trên trời chiếu xuống Ringo, quanh người có hào quang dịu. Xong 2026-12-28, chờ người dùng duyệt.
- **Sửa lỗi sau đợt test 2026-12-28** [Máy, Tiếng]: Zero Gravity chặn đủ cả loạt dao Checkmate; người dính Van Gogh lúc đang đứng ngang không còn bị văng lên trời; máy cầm C-MOON trèo qua đồ vật để đuổi, bớt đứng nhìn; Judge chỉ còn một tiếng Stand hiện ra. Người dùng duyệt, đã lên web 2026-12-29.
  - Đo 81 trận có C-MOON từ đầu: không lỗi mã; số trận 3 phút chưa xong ở COLOSSEUM 8 → 2 trong 9, CAPE CANAVERAL 3 → 0, AIR SUPPLENA ISLAND 4 → 2, PHILADELPHIA SEASIDE 1 → 3. 27 trận không có Pucci giống hệt trước khi sửa từng khung hình.
- **Câu nói lúc ra chiêu, tiếng kêu lúc bị hạ gục** [Tiếng]: Jotaro, DIO, Josuke, Giorno, Ringo, Okuyasu, Pucci nói thêm câu riêng ở nhiều chiêu; nhân vật nào thua cũng có một tiếng kêu. DIO, Jotaro nói "Toki wa ugokidasu" lúc hết dừng thời gian. Làm xong 2026-12-28, máy đã test, chờ người dùng nghe, đã lên web 2026-12-29.
- **Câu nói lúc tạo dáng** [Tiếng]: Cả 8 nhân vật nói một câu lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận), bấm phím thì câu nói tắt theo. Làm xong 2026-12-27, chưa test, chờ người dùng nghe, đã lên web 2026-12-27.
- **Okuyasu Nijimura** [Phần 4, Nhân vật]: Stand The Hand. Đã duyệt hình và bộ chiêu (Heavy Knuckle, Hand Rush, Erase Rush, Erase, Space Pull, Teleport, Stomp Rush), viết mã xong 2026-12-27, đã test (máy cầm thắng khoảng 35%: xem can-sua.md), đã lên web 2026-12-27. Còn thiếu tiếng hô: xem design/tieng-can-them.md.
  - [x] Bộ chiêu
  - [x] Hình
  - [x] Mã chiêu, máy, mất tay chân, xoá đất và bục
  - [x] Tiếng hô của Okuyasu (2026-12-28, chờ người dùng nghe)
  - [ ] Tiếng The Hand hiện ra
  - [ ] Test
- **AIR SUPPLENA ISLAND** [Bản 1.0, Map]: Đảo hố chông nơi Joseph đấu Esidisi (Phần 2). Đứng trên chông mất 5 máu mỗi giây, máu toé liên tục, hết máu là thua; mỗi bước có tiếng đâm xuyên. Làm xong 2026-12-27, người dùng đã duyệt, đã lên web. Còn thiếu tiếng máu phun và tiếng gió biển.
- **Tiếng của Westwood làm lại** [Tiếng]: Westwood hét khi đánh thường và đá, nói khi khoá, hét khi quật ra; tiếng chỉ lên trời và tiếng thiên thạch cắt lại theo mốc người dùng đưa. Làm xong 2026-12-27, người dùng đã duyệt, đã lên web.
- **Josuke gọi Crazy Diamond ở chiêu 2** [Tiếng]: Josuke gọi "Crazy Diamond!" lúc bắt đầu Concrete Wall. Làm xong 2026-12-27, người dùng đã duyệt, đã lên web.
- **Tiếng gọi Kraft Work** [Tiếng]: Sale gọi "Kraft Work!" khi tung Kinetic Barrage và Release. Làm xong 2026-12-27, đã lên web.
- **DIO: tiếng chiêu 4 và chiêu 3 không còn lồng nhau** [Tiếng]: Bấm Donut lúc DIO chưa hô xong "Toki yo tomare" thì DIO hô hết câu rồi mới nói câu của Donut. Làm xong 2026-12-27, đã lên web.
- **Tiếng trúng chiêu 1 của Giorno** [Tiếng]: Useless Rush trúng thì nghe loạt đấm nặng, cú cuối có tiếng nổ trầm. Làm xong 2026-12-27, đã lên web.
- **ĐÃ SỬA: khom người, tõa chân khi đi ngang bục thấp** [Nhân vật]: Chân giờ bám đúng mặt đất dưới bàn chân. Sửa xong 2026-12-27, đã lên web.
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
- **Sửa máy đánh dở** [Máy]: DIO dừng thời gian thì chạy lại gần mà đánh, không đứng im; Muda Knife, Star Finger, Sensory Overload, Stomp Rush, đấm liên hoàn chọn lúc hợp lý hơn; máy biết nhảy qua lưỡi máu của Josuke. Làm xong 2026-12-27, chờ người dùng duyệt, đã lên web 2026-12-27.
