# Jojo 2P

## Ý tưởng game
- Game đối kháng người que 2D, vật lý ragdoll, kiểu Supreme Duelist Stickman.
- Game làm để chơi riêng trên máy cá nhân, không công khai.
- Tất cả nhân vật là nhân vật JoJo, vẫn vẽ dạng người que.
- Mỗi nhân vật có "linh thể" là Stand của họ, dùng để tung chiêu đặc biệt.
- Không chép hình ảnh hay âm thanh gốc: tự vẽ bằng hình đơn giản (nét, khối, màu sắc đặc trưng).
- Toàn bộ chữ hiển thị trong game là TIẾNG ANH (tên chiêu, nút, thông báo). Trả lời người dùng vẫn bằng tiếng Việt.

## Nhân vật (ưu tiên nhân vật ít phổ biến trước)
Dữ liệu nằm trong src/characters.js, cách vẽ trong src/render.js (nhân vật vẽ riêng: src/looks.js, hàm vẽ cơ bản: src/draw.js). Chọn nhân vật ở màn đầu trước mỗi trận.
Phải báo trước chiêu và ngoại hình định làm, chờ người dùng đồng ý rồi mới viết code.

Cách vẽ: người que ragdoll, KHÔNG vẽ mắt mũi, nhưng quần áo và tóc phải đẹp (khối màu bo tròn, viền tối, vệt sáng nhẹ).
Stand vẽ cùng phong cách: hình người màu riêng, hoa văn riêng. Dấu tam giác màu trên đầu cho biết người chơi XANH/ĐỎ.

Quy tắc Stand:
- Stand cận chiến (ví dụ Kraft Work, Star Platinum): Stand đứng chắn trước mặt và ra đánh, đỡ đòn thay người dùng. Lúc đỡ, Stand đứng sát người dùng.
- Stand tầm xa/đặc biệt (ví dụ Planet Waves): người dùng tự đánh, tự đỡ; Stand chỉ hiện sau lưng khi tung chiêu đặc biệt.
- Stand bám người (Mandom) vẽ đè lên người dùng; Stand mặc trên người (Oasis) vẽ chung với người dùng. Cả hai: người dùng tự đánh, tự đỡ.
- Đánh trúng Stand đang hiện ra thì người dùng mất máu như trúng người (Mandom, Oasis không có thân riêng).
- Đang đỡ (mọi nhân vật): đòn thường còn 30% sát thương, chiêu đặc biệt còn 50%.

- Viviano Westwood (Stone Ocean) — Stand Planet Waves (không cận chiến): kéo thiên thạch từ vũ trụ rơi xuống đối thủ;
  thiên thạch nhắm vào chính người dùng Planet Waves tan biến trước khi chạm (miễn nhiễm thiên thạch).
  Ngoại hình (tự đề xuất, không có mô tả gốc chi tiết): to vai, đồng phục quản ngục (áo xanh xám xắn tay, cà vạt, thắt lưng, quần sẫm, bốt), mũ quản ngục huy hiệu vàng.
  Planet Waves: hình người xanh tím sẫm, đốm sao, vòng quỹ đạo quanh đầu, giơ tay lên trời.
  Chiêu đặc biệt: Meteor Shower, Giant Meteor (có bóng báo trước), Warden Punch.
- Sale (Vento Aureo) — Stand Kraft Work (cận chiến): điều khiển động năng, ghim vật/người đứng yên giữa không trung và tích năng lượng.
  Ngoại hình: gầy, tóc cam dựng nhọn hai bên, sẹo nhỏ trên mắt trái, áo trắng, quần xanh lá đậm, cổ tay sao vàng, giày nâu.
  Kraft Work: màu xanh (người dùng chọn), khớp vuông, vạch như mảnh ghép.
  Chiêu đặc biệt: Kinetic Lock (ghim đối thủ 1,6 giây, các cú đánh trong lúc ghim được tích lại rồi thả ra một lần),
  Charged Bullets (3 viên đạn lơ lửng rồi bắn), Kinetic Punch.
  Cơ chế riêng: đòn thường trúng đạn/thiên thạch của đối thủ thì ghim nó lại; đánh thêm 3 cú nạp lực (mỗi cú +4 sát thương, tối đa 28) thì nó bay vào đối thủ.
  Thiên thạch đã nạp lực gây sát thương được cho cả Westwood (ngoại lệ của miễn nhiễm). Số liệu: pinShots trong characters.js.
- Ringo Roadagain (Steel Ball Run) — Stand Mandom: quay ngược thời gian đúng 6 giây.
  Ngoại hình: tóc bạc, ria dài mảnh, áo trắng cổ cao hở ngực, găng xám, đồng hồ vàng, đai đạn vàng khóa hồng, gấu quần xếp nếp.
  Mandom: đầu gai gắn hạt vàng, tấm vai ghép đốt, chỉ 2 xúc tu ngắn bám sát người; trong trận CHỈ hiện khi dùng chiêu tua thời gian (Six Second Rewind).
  Chiêu đặc biệt: Six Second Rewind (tua CẢ TRẬN về 6 giây trước, gồm máu, vị trí, đạn của cả hai; chỉ chiêu đang cầm của Ringo không bị tua để khỏi tua mãi),
  Duel Shot (ngắm 0,6 giây rồi bắn, 20), True Man's Counter (thủ thế 0,8 giây, giảm 80% sát thương chứ không chặn hết, bắn trả 24).
- N'Doul (Stardust Crusaders) — Stand Geb: đã duyệt hình dạng, CHƯA duyệt chiêu.
  Ngoại hình: tóc đen xòe tua tủa, băng trán và băng tay vàng, khuyên tròn, râu cằm, khăn choàng xanh lục xám, gi lê sọc, gậy kim loại chia đốt.
- Secco (Vento Aureo) — Stand Oasis: đã duyệt hình dạng, CHƯA duyệt chiêu.
  Ngoại hình: dáng khom, bộ đồ kaki kín người, chỉ khâu đỏ, chỉ xanh lục trên mặt, chỉ hở khe mắt và khe ngực.
  Bản thiết kế cả ba: design/nhan-vat-moi.html.
- Chiêu tối thượng của từng nhân vật: chưa làm.

## Chế độ chơi
- 2 người cùng một điện thoại.
- Đấu với máy.

## Công nghệ
- Phaser 3 + Matter.js, JavaScript, Vite.
- PWA chơi offline, deploy lên GitHub Pages.
- Đóng gói Android bằng Capacitor.

## Điều khiển và hiệu năng
- Điện thoại: mỗi người chỉ có 1 joystick và 1 nút chiêu, đặt ở góc dưới bên mình.
  - Joystick: kéo trái/phải để đi; giữ hướng lên khoảng 0,2-0,3 giây để nhảy; giữ hướng xuống khoảng 0,2-0,3 giây để đỡ đòn (guard), thả ra là hết guard.
  - Joystick cũng định hướng đòn đánh (đòn thường, chiêu đấm, Duel Shot, Charged Bullets): đẩy hướng nào lúc thả nút thì đánh hướng đó; không đẩy thì tự nhắm đối thủ. Thiên thạch luôn nhắm đối thủ.
    Nhấn nút chiêu trước rồi mới đẩy lên/xuống thì chỉ là ngắm (có mũi tên chỉ hướng), không nhảy hay đỡ.
  - Nút chiêu:
    - Chạm nhanh: đòn thường (basic attack).
    - Giữ 1-2 giây rồi thả: chiêu đặc biệt (special). Mỗi lần dùng xong, một chiêu đặc biệt mới được chọn ngẫu nhiên trong bộ chiêu của nhân vật.
      Hồi chiêu 3,5 giây tính từ lúc tung chiêu (SPECIAL_COOLDOWN_MS trong src/Fighter.js); trong lúc hồi vẫn đánh thường được.
    - Chiêu tối thượng (ultimate): cũng giữ 1-2 giây rồi thả, nhưng chỉ dùng được khi đạt điều kiện đặc biệt để cân bằng (ví dụ gây đủ sát thương hoặc nhặt đủ vật phẩm). Điều kiện cụ thể chưa chốt.
      Khi đã đủ điều kiện, chiêu tối thượng xuất hiện sau khi dùng xong chiêu đặc biệt hiện tại (thay cho lần bốc chiêu ngẫu nhiên kế tiếp).
  - Không có nút đấm hay nút nhảy riêng. Nút to, trong suốt, hai người bấm cùng lúc không bị kẹt.
- Máy tính (bàn phím, tương ứng): người 1 A/D đi, W nhảy, S đỡ, F chiêu; người 2 mũi tên trái/phải đi, lên nhảy, xuống đỡ, L chiêu.
- Ragdoll mềm kiểu Supreme Duelist: lắc lư khi đi, trúng đòn thì lộn văng oặt người, đứng dậy thì cứng lại dần.
- Tay: đứng yên thì buông thõng thả lỏng; đang đi thì hai tay vươn về phía đi; chỉ giơ lên khi đánh hoặc tự đỡ.
- Chạy mượt 60fps trên điện thoại tầm trung.
- Màn hình ngang.

## Quy tắc làm việc
- Làm từng giai đoạn.
- Hỏi trước khi thêm thư viện mới.
- Commit sau mỗi giai đoạn.
- Cập nhật README.
