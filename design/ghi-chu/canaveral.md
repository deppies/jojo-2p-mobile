# Cape Canaveral (map): ghi chú từ wiki và ảnh gốc

Xem ngày 2026-12-20. Dùng để soát cảnh `src/stages/canaveral.js`. [x] = đã soát với bản vẽ.

## Nguồn
- https://jojowiki.com/Kennedy_Space_Center (chữ, ảnh manga tô màu, 24 ảnh anime tập 33-36, ảnh game All-Star Battle và Eyes of Heaven)
- https://jojowiki.com/C-MOON (năng lực trọng lực), https://jojowiki.com/SO_Episode_34
- Wikimedia Commons: ảnh thật trung tâm đón khách Kennedy (tàu Explorer, sân rocket)
- Fandom chặn trình duyệt tự động, không xem được.

## Chọn theo bản nào
Anime, ban ngày (tập 33-35: trận C-MOON ở khu đón khách). Manga cùng bố cục, cỏ xanh, trời nhạt hơn. Game Eyes of Heaven và All-Star Battle vẽ cảnh bị lật ngang, trời hồng: chỉ tham khảo ý "sân dựng đứng".

## Cảnh xa
- [ ] Trời xanh đậm ở trên, nhạt dần xuống chân trời; mây trắng bồng có mép dưới xanh xám, dải mây mỏng ngang.
- [ ] Nhà lắp ráp (VAB): khối hộp trắng xám khổng lồ, mặt trái có các rãnh dọc sẫm, mặt phải trắng có đĩa xanh NASA, cửa cao, cờ Mỹ treo dọc, khối nhà thấp dính bên phải.
- [ ] Tàu con thoi trên bệ: thùng nhiên liệu cam đầu nhọn, hai tên lửa đẩy trắng, tàu trắng.
- [ ] Rừng thấp xanh hai tông, cọ cao vượt lên, cột điện.

## Khu đón khách (chỗ đánh nhau)
- [ ] Nhà trắng ốp ô vuông, mái tôn xanh xám; giữa là vòm kính lớn chia ô xanh nhạt; cửa kính vỡ đen, biển số 7, đèn vàng vuông.
- [ ] Sân lát gạch be, vạch tím xám rộng kẻ ô, ô giao nhau màu đỏ gạch.
- [ ] Quầy vé xám trắng có số (10, 13...), biển đỏ, trên nóc có chảo ăng ten trắng.
- [ ] Mái che: giàn thép xanh sẫm nan chéo, cột bê tông tròn xám to.
- [ ] Lan can ống nâu vàng và xám xếp hàng.
- [ ] Tàu Explorer trưng bày: thân trắng xám, bụng đen, cánh đuôi, chúi mũi trên giá.
- [ ] Cọ lùn tán dày, bồn cây vuông. Bàn tròn đỏ. Nhà hàng biển xanh đậm viền xanh lá.

## C-MOON và trọng lực (cho phần cơ chế)
- Pucci là tâm: trong 3 km mọi thứ rơi ra XA Pucci, như mặt đất thành vách núi; Pucci bám được mọi mặt dưới chân mình. C-MOON không bị ảnh hưởng.
- Người dùng chọn khác truyện: Pucci đứng ở mặt nào thì mặt đó là sàn cho cả hai người, cả map xoay theo.

## Pucci và C-MOON (src/figures/stick/pucci.js, theo ảnh anime trên wiki)
Ảnh: static.jojowiki.com, Pucci_New_Moon_Infobox_Anime.png, C-MOON_Front_and_Back_Render_Anime.png, C-MOON_Portrait_Render_Anime.png
- [x] Pucci: da nâu, tóc trắng ngắn có vạch cạo, hoạ tiết trắng trên trán, lọn tóc buộc bay sau gáy.
- [x] Áo chùng đen, sọc vàng cam viền nâu chạy dọc, thánh giá lớn ngang ngực, cổ trắng, đinh đỏ ở cổ áo.
- [x] Thắt lưng xanh ngọc có mảng vàng, khoá bạc; cổ tay áo xanh ngọc.
- [x] C-MOON: đầu xanh lá có mào nhọn và hai chỏm tím than, mắt đỏ, vạch vàng quanh mắt, răng nhe.
- [x] Vai và tay xanh lá có mũi tên nhô ra, ngực bụng trắng xám chia múi, thắt lưng xanh, váy vàng chanh, chân trắng xám, giày xanh trắng.
- Dáng đi (người dùng yêu cầu giống anime 2026-12-27; wiki chỉ có ảnh tĩnh, không có đoạn phim đi):
  - [x] Pucci, theo Pucci_walkaway_anime.png và SO_Ch_84_Pucci_Walk_Ref.jpg (manga): thẳng lưng, ưỡn ngực, đầu ngẩng, bước dài, tay gần duỗi thẳng để thấp cạnh hông, chỉ đưa nhẹ. Tự suy ra: nhịp bước, lúc nhấc gót, co gối.
  - [x] C-MOON, theo C-MOON_Infobox_Anime.png (đang lướt: một tay giơ xoè, một tay để thấp, hai chân thõng ra sau) và C-MOON_Appearance_Anime.png (đứng: hai tay dang thấp). Tự suy ra: Pucci đi thì lướt chúi tới, Pucci dừng thì đứng thẳng lơ lửng.
- Trong trận: Pucci đi bộ, C-MOON lơ lửng phía sau. Cả hai luôn có aura xanh lá (người dùng bảo thêm aura cho Pucci 2026-12-27; màu tự chọn, xem aura.md).

## Tự thêm cho game
- Sân được khép kín bốn phía (nền, hai mặt nhà, mái giàn thép) để mặt nào cũng đứng được khi map xoay.
- Đồ vật để đứng: quầy vé, bồn cây, tàu Explorer, bàn dù đỏ, biển quán lấy ý từ cảnh anime. Tự thêm: xe thang, sàn ngắm cảnh trên cột, tên lửa USA, máy bay T-38, vệ tinh, biểu ngữ, giàn đèn, bảng SPACE CENTER, cục điều hoà, hộp chảo thu, ban công.
- Tàu Explorer trong anime nằm chúi mũi; trong game đặt nằm ngang để đứng lên lưng được.
