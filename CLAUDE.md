# Jojo 2P

## Ý tưởng game
- Game đối kháng người que 2D, vật lý ragdoll, kiểu Supreme Duelist Stickman.
- Game để link web công khai (GitHub Pages), ai biết thì vào chơi; có bản cài Android cho người dùng và bạn bè. Không đưa lên cửa hàng ứng dụng.
- Tất cả nhân vật là nhân vật JoJo, vẫn vẽ dạng người que.
- Nhân vật có Stand thì Stand là "linh thể", dùng để tung chiêu đặc biệt. Nhân vật không có Stand thì dùng sức mạnh của chính họ (ví dụ Hamon).
- Toàn bộ chữ hiển thị trong game là TIẾNG ANH (tên chiêu, nút, thông báo). Trả lời người dùng vẫn bằng tiếng Việt.

## Nhân vật (ưu tiên nhân vật ít phổ biến trước)
MỖI NHÂN VẬT MỘT FILE src/moves/<tên>.js: khối TUNE (số liệu cân bằng) ở đầu, mã chiêu ở giữa, khai báo nhân vật (tên, Stand, hình, chiêu) ở cuối; src/characters.js chỉ là danh sách. Cách viết TUNE và trang chỉnh số: xem Quy tắc làm việc. Hình vẽ trong src/figures/ (core.js bộ vẽ chung, part*.js từng nhân vật, props.js vũ khí và đồ vật, index.js danh sách; sticknodes.js là cửa vào, render.js có tư thế đứng cho màn chọn). Chọn nhân vật ở màn đầu trước mỗi trận.
Trước khi đề xuất hay làm (hoặc làm lại) một nhân vật: đọc kỹ trang wiki của nhân vật đó VÀ trang wiki của Stand của họ
(JoJo Wiki jojowiki.com, thêm Fandom nếu cần): ngoại hình, tính cách, lối đánh trong truyện, năng lực Stand, các trận đấu đã có.
Chiêu và lối đánh phải bám theo những gì nhân vật và Stand thật sự làm trong truyện; khi đề xuất thì nói rõ chiêu nào lấy từ cảnh nào, chiêu nào là tự sáng tạo thêm.
Phải báo trước chiêu và ngoại hình định làm, chờ người dùng đồng ý rồi mới viết code.

Cách vẽ (phong cách mới, đang vẽ lại lần lượt từng nhân vật): kiểu JoJo Stick Nodes trên khung ragdoll. Màu phẳng hai tông sáng tối, KHÔNG viền đen, KHÔNG viền phát sáng;
dáng mảnh, không cơ bắp cuồn cuộn (người dùng chê bản cũ "buffed"); tay chân là ống tròn đều, đầu ống bo tròn, bàn tay là đầu ống trơn không ngón; đầu tròn trơn. KHÔNG vẽ mắt, mũi, miệng, nhưng tóc, mũ, quần áo phải chi tiết và đẹp.
Mẫu chuẩn để vẽ theo: Jotaro + Star Platinum, DIO + The World.
Tổ chức file: MỖI NHÂN VẬT MỘT FILE trong src/figures/stick/ (jotaro.js, dio.js, johngalli.js...), gồm cả người, Stand và vũ khí, đồ vật của họ (export default { user, stand, items }; nhiều Stand thì stand là mảng). Đồ nghề dùng chung ở stick/common.js.
Xem tất cả hình một lượt: design/tat-ca.html. Trang xem tự tìm file, không phải khai báo thêm: design/thu-phong-cach.html?who=<id người hoặc Stand>, design/thu-do-vat.html?who=<tên file>.
Đã nối vào game: Sale, Westwood, Ringo (người, Stand, đồ vật); Pucci trăng non + C-MOON (stick/pucci.js, chỉ đi trên map Cape Canaveral; cùng file đã vẽ mới Pucci lúc đầu, Whitesnake, Made in Heaven, đĩa, thánh giá, xương, CHƯA dùng trong trận). Muốn nối thêm nhân vật: thêm vào GAME trong src/figures/stick/index.js, gọi đồ vật trong trận qua ITEMS, bọc lúc vẽ chân bằng around và thêm legs (để Kinetic Touch phủ xanh hai chân), rồi xoá hình cũ.
Chariot Requiem (stick/requiem.js, chỉ đi trên map Colosseum, luôn cầm Mũi tên).
Diavolo + King Crimson (stick/diavolo.js, nhân vật phụ trên map Colosseum, cảnh kết ở src/stages/timeerase.js).
Van Gogh, Pinocchio, đàn dê và sói, dàn nhân vật truyện (stick/vangogh.js, pinocchio.js, beasts.js, fablecast.js; chỉ trên map Bohemian Rhapsody).
Jotaro, DIO, Johngalli mới có bản vẽ mới, CHƯA nối; nhân vật chưa nối vẫn dùng hình cũ trong src/figures/part*.js, props.js.
Nhiều session vẽ cùng lúc: mỗi session một nhân vật, chỉ sửa file của nhân vật đó, KHÔNG sửa stick/common.js, core.js hay trang xem; cần thêm đồ nghề thì viết ngay trong file của mình.
Lúc vẽ: mở trang ảnh gốc và trang xem bản vẽ ở khung bên phải cho người dùng theo dõi; vẽ xong đặt cạnh ảnh gốc soát ít nhất một lần rồi mới gửi.
Trên mặt vẫn phải vẽ đủ những nét riêng khác cho đúng nguyên tác: râu, sẹo, vết bớt, hình xăm, hoa văn, trang sức, mặt nạ, lông mày đặc trưng...
Thiết kế nhân vật thì vẽ LUÔN vũ khí và vật dụng liên quan tới họ (súng, dao, đĩa, mũi tên...) để lúc làm bộ chiêu không phải thiết kế lại.
Vẽ xong phải đối chiếu lại từng điểm với ảnh gốc, thiếu điểm nào thì bổ sung tới khi đủ.
Ngoại hình theo hình gốc (manga/anime, tìm nhiều ảnh chứ không chỉ wiki), tự vẽ lại bằng khối màu. Bản thiết kế: design/nhan-vat.html (mở bằng npm run dev; dùng đúng mã vẽ của game).
Trong trận, hình được chia tam giác sẵn và đẩy thẳng vào card đồ hoạ (mesh trong core.js, src/gfxmesh.js): khung toạ độ phải là phép biến đổi thẳng, và không ghép số thay đổi theo khung hình vào chuỗi hình.
Stand vẽ cùng phong cách, cỡ ngang người dùng (không to hơn nhiều). Dấu tam giác màu trên đầu cho biết người chơi XANH/ĐỎ.

Quy tắc Stand:
- Stand cận chiến (ví dụ Kraft Work, Star Platinum): Stand đứng chắn trước mặt và ra đánh, đỡ đòn thay người dùng. Lúc đỡ, Stand đứng sát người dùng.
- Stand tầm xa/đặc biệt (ví dụ Planet Waves): người dùng tự đánh, tự đỡ; Stand chỉ hiện sau lưng khi tung chiêu đặc biệt.
- Stand bám người (Mandom) vẽ đè lên người dùng; Stand mặc trên người (Oasis) vẽ chung với người dùng. Cả hai: người dùng tự đánh, tự đỡ.
- Đánh trúng Stand đang hiện ra thì người dùng mất máu như trúng người (Mandom, Oasis không có thân riêng).
- Đang đỡ (mọi nhân vật): chiêu thường còn 30% sát thương, chiêu đặc biệt còn 40%. Đỡ chiêu đặc biệt thì bị đẩy lùi 60% lực (chiêu thường 30%).
- Thanh Guard (số liệu ở src/rules.js, nhóm guard): Stand cận chiến 120, người tự đỡ 100. Mỗi cú bị đỡ trừ guard = sát thương gốc ×1,5 (chiêu thường) / ×2 (chiêu đặc biệt).
  Thôi đỡ và không bị đánh 1 giây thì hồi: Stand cận chiến 20/giây, người tự đỡ 30/giây. Thanh mảnh dưới chân nhân vật, chỉ hiện khi đang đỡ hoặc guard chưa đầy.
  Hết guard: GUARD BREAK. Người tự đỡ choáng 0,8 giây; Stand cận chiến bị đánh bật lùi, người dùng choáng 0,6 giây và không đỡ được 1 giây. Hết vỡ thế thì guard về 50%.
- Perfect Guard: thế đỡ THỰC SỰ bật lên (sau thời gian giữ joystick xuống, không tính lúc bắt đầu đẩy) trong 180ms trước khi trúng đòn:
  0 sát thương, không trừ guard, không bị đẩy; đòn cận chiến thì kẻ đánh bị khựng 0,5 giây, đạn thì dội ngược về kẻ bắn. Hiện chữ PERFECT!. Trong 1,2 giây sau đó đòn kế tiếp ×1,5 (COUNTER!).
- Thả đỡ phải chờ 0,09 giây mới đánh được.
- Iframe chống stun lock: bị đánh văng thì tới lúc hết choáng + 0,3 giây miễn hẳn mọi đòn: không mất máu, không bị văng, choáng
  hay túm (Cell Lock). Không nhấp nháy hay hiện dấu hiệu gì (người dùng chọn).
- Bẫy Kinetic Touch của Sale ghim được cả kẻ đang iframe (iframe chỉ chống bị đánh, không chống tự lao vào bẫy).
- Máy: guard dưới 30% thì thôi đỡ, lùi ra; khoảng 20% số lần đỡ thì canh nhịp để ăn Perfect.

Chi tiết từng nhân vật (ngoại hình, lối chơi, chiêu, số liệu, điều người dùng đã chọn) nằm ở file riêng. BẮT BUỘC đọc file đó TRƯỚC khi vẽ, sửa chiêu, sửa máy (ComAI) hay cân bằng có dính tới nhân vật:
- Viviano Westwood (Stone Ocean), Stand Planet Waves, không cận chiến, gọi thiên thạch: design/chi-tiet/westwood.md
- Sale (Vento Aureo), Stand Kraft Work, cận chiến, ghim vật bay và đặt bẫy: design/chi-tiet/sale.md
- Ringo Roadagain (Steel Ball Run), Stand Mandom, tay súng, tua lại 6 giây: design/chi-tiet/ringo.md
- Secco (Vento Aureo), Stand Oasis, đã duyệt hình dạng, CHƯA duyệt chiêu: design/chi-tiet/secco.md
- Thêm nhân vật mới thì tạo design/chi-tiet/<tên>.md và thêm một dòng ở đây, không viết chi tiết vào CLAUDE.md.
  Mã thì tạo src/moves/<tên>.js theo mẫu moves/ringo.js (TUNE, chiêu, khai báo có tune: TUNE, export default) rồi thêm một dòng vào src/characters.js.
- Đã thiết kế ngoại hình và đồ vật (src/figures/), CHƯA có chiêu nên chưa vào màn chọn: Jonathan (kiếm Luck & Pluck), Dio Phần 1 (mặt nạ đá),
  DIO có áo và không áo + The World (dao, xe lu), Jotaro + Star Platinum (thuốc lá), Death 13 (lưỡi hái, Mannish Boy, bọ cạp),
  Johngalli A. + Manhattan Transfer (súng bắn tỉa), Pucci + Whitesnake, C-MOON, Made in Heaven (đĩa, thánh giá, xương DIO),
  Weather Report + Stand (mây, sét, ếch độc, cầu vồng, ốc sên). Chữ hay mắt răng chỉ giữ ở mặt nạ, mặt Stand và mặt hề của Death 13.
- Chiêu tối thượng của từng nhân vật: chưa làm.

## Bản 1.0 (người dùng chốt 2026-12-20)
- 6 nhân vật: Westwood, Sale, Ringo, Secco (vẽ lại, làm chiêu), Jonathan, Dio Phần 1. Nghĩa các từ: GLOSSARY.md.
- CLASSIC + 5 map, làm map TRƯỚC, bắt đầu từ Cape Canaveral. Map cũ bị bỏ vì hình xấu (nền đơn giản, không giống cảnh trong truyện): vẽ cảnh cho duyệt rồi mới làm cơ chế.
  Người chơi tự chọn map, có ô RANDOM; Settings có nút tắt cơ chế; KHÔNG có Mũi tên Stand. Số liệu map đặt tạm, người dùng chơi thử rồi chỉnh.
  - Cape Canaveral (đã làm), Super Fly (đã làm), Colosseum (đã làm), Bohemian Rhapsody (đã làm), cầu trên sông Nile: ý tưởng từng map ở design/chi-tiet/map.md.
- Chiêu tối thượng cho cả 6 người: điều kiện và số lần dùng riêng từng nhân vật, NGƯỜI DÙNG đưa ý tưởng, đừng đề xuất. Ringo tua thời gian không trả lại lượt đã dùng.
- Một trận một hiệp. Chiêu đặc biệt vẫn bốc ngẫu nhiên.
- Âm thanh: nhạc và tiếng thường tự tạo bằng mã; vài tiếng gốc nổi tiếng (dừng thời gian, xoá thời gian...) do người dùng đưa file, dùng cả web lẫn Android.
- Có bản cài Android, chạy mượt trên máy tầm trung. Chơi offline trên web: để sau 1.0.

## Chế độ chơi
- 2 người cùng một điện thoại.
- Đấu với máy.
- COM VS COM: hai máy tự đấu, người chơi chọn nhân vật cho cả hai rồi xem.
- Menu tạm dừng (src/PauseScene.js): nút ⏸, phím P / Esc.

## Màn đấu (stage)
- Hiện có: CLASSIC (phẳng, không cơ chế), CAPE CANAVERAL, SUPER FLY, COLOSSEUM và BOHEMIAN RHAPSODY. Chọn nhân vật xong thì sang màn chọn map (src/StageScene.js), có ô RANDOM; Settings có GIMMICKS ON/OFF để tắt cơ chế. 11 map cũ đã bỏ, còn trong lịch sử git.
- Chi tiết map (ý tưởng 5 map của bản 1.0, Cape Canaveral, địa hình, cơ chế, cách vẽ nền): design/chi-tiet/map.md. BẮT BUỘC đọc TRƯỚC khi làm hay sửa map, cơ chế map, địa hình.
- Làm nhân vật mới, thêm hay sửa chiêu: BẮT BUỘC làm cho cột Super Fly phản lại được đòn đó (src/stages/towerecho.js) và thử trong trận. Cách làm: mục Super Fly trong design/chi-tiet/map.md. Đòn tay kiểu mới còn phải thêm vào strikes() trong src/stages/fables.js (map Bohemian Rhapsody).
- Chiêu mới có thứ gì nằm trên map hay nhớ toạ độ thì phải thêm vào phần xoay trong cmoon.js. Map hình hộp khai báo bằng def.box.
- Không có Mũi tên Stand (đã bỏ khỏi mã).
- Trong trận dùng scene.now (đứng yên khi tạm dừng, khựng, ngưng đọng thời gian), không dùng this.time.now.

## Công nghệ
- Phaser 3 + Matter.js, JavaScript, Vite.
- PWA chơi offline, deploy lên GitHub Pages.
- Đóng gói Android bằng Capacitor.

## Điều khiển và hiệu năng
- Điện thoại: mỗi người chỉ có 1 joystick và 1 nút chiêu, đặt ở góc dưới bên mình.
  - Joystick: kéo trái/phải để đi; chạy liền một hướng 0,4 giây thì tự tăng tốc; giữ hướng lên 0,16 giây để nhảy (chỉ một lần, không nhảy trên không); giữ hướng xuống 0,15 giây để đỡ đòn (guard), thả ra là hết guard. Không có lướt. Rơi sát mép vực hay bục thì tự trèo lên. Gạt xuống rồi thả ngay: tụt khỏi bục.
  - Joystick cũng định hướng đòn đánh (đòn thường, chiêu đấm, phát bắn của Ringo): đẩy hướng nào lúc ra đòn (thả nút với đòn thường, lúc chiêu tự tung với chiêu đặc biệt) thì đánh hướng đó; không đẩy thì tự nhắm đối thủ. Thiên thạch không ngắm được: luôn bay về Westwood. Deadeye của Ringo cũng không: tự ngắm vào đầu.
    Nhấn nút chiêu trước rồi mới đẩy lên/xuống thì chỉ là ngắm (có mũi tên chỉ hướng), không nhảy hay đỡ.
  - Nút chiêu:
    - Chạm nhanh: chiêu thường (basic), mỗi nhân vật một chiêu riêng, hồi khoảng 2–3 giây (TUNE.basic trong src/moves/<tên>.js). Không có chuỗi đòn. Secco tạm dùng cú đấm chung (BASIC trong specials.js) vì chưa duyệt chiêu.
    - Giữ đủ 0,25 giây (input.specialHold trong src/rules.js): chiêu đặc biệt (special) tự tung ngay lúc thanh tích tụ đầy, không cần thả.
      Đã tung rồi mà vẫn giữ thì không ra thêm gì, phải thả ra bấm lại. Đang hồi chiêu thì giữ không tích tụ, giữ quá 0,25 giây rồi thả cũng không ra chiêu thường.
      Đầy thanh mà đang choáng/bận/đỡ thì chiêu chờ, hết là tự tung nếu vẫn giữ nút. Mỗi lần dùng xong, một chiêu đặc biệt mới được chọn ngẫu nhiên trong bộ chiêu của nhân vật.
      Hồi chiêu 8 giây tính từ lúc tung chiêu (special.cooldown trong src/rules.js), mỗi chiêu thường trúng rút 1 giây (bị đỡ: 0,35); trong lúc hồi vẫn dùng chiêu thường được.
    - Chiêu tối thượng (ultimate): cũng giữ nút cho đầy thanh, nhưng chỉ dùng được khi đạt điều kiện đặc biệt để cân bằng (ví dụ gây đủ sát thương hoặc nhặt đủ vật phẩm). Điều kiện cụ thể chưa chốt.
      Khi đã đủ điều kiện, chiêu tối thượng xuất hiện sau khi dùng xong chiêu đặc biệt hiện tại (thay cho lần bốc chiêu ngẫu nhiên kế tiếp).
  - Không có nút đấm hay nút nhảy riêng. Nút to, trong suốt, hai người bấm cùng lúc không bị kẹt.
- Máy tính (bàn phím, tương ứng): người 1 A/D đi, W nhảy, S đỡ, F chiêu; người 2 mũi tên trái/phải đi, lên nhảy, xuống đỡ, L chiêu.
- Ragdoll mềm kiểu Supreme Duelist: lắc lư khi đi. Bị đánh văng hay choáng mà còn máu thì KHÔNG oặt người: giữ nguyên dáng, chỉ không điều khiển hay ra đòn được,
  vẫn bị đẩy lùi, hất lên, rơi xuống, đập tường như thường (holdShape trong src/Fighter.js); hết choáng là cử động được ngay. Chỉ lúc hết máu mới lộn văng oặt người.
- Tay: đứng yên thì buông thõng thả lỏng; đang đi thì hai tay vươn về phía đi; chỉ giơ lên khi đánh hoặc tự đỡ. Người tự đánh thì mỗi cú chỉ một tay (luân phiên), tay kia buông thả.
- Hướng mặt: đang đi thì quay theo hướng đi (dừng đi 0,25 giây rồi mới quay lại); đứng yên/đỡ/tung chiêu thì quay về đối thủ; lúc đánh thì quay theo hướng đánh; đang ngắm súng thì theo hướng ngắm; đang nhảy hoặc bị đánh văng thì giữ hướng cũ. Máy cũng theo quy tắc này.
- Chạy mượt 60fps trên điện thoại tầm trung.
- Màn hình ngang, luôn phủ kín: khung game cao 720, rộng 1280–2000 theo tỉ lệ máy (src/screen.js). Không viết cứng 1280: trong trận dùng this.scale.width và pin() (GameScene.js) cho vật bám mép;
  màn menu xếp trong khung 1280x720 nằm giữa (menuLayout). Tai thỏ: safePad.

## Quy tắc làm việc
- Làm bất cứ thứ gì lấy từ JoJo (nhân vật, Stand, chiêu, animation, map, cơ chế map, hiệu ứng) thì TRƯỚC KHI làm phải:
  1. đọc wiki (jojowiki.com, thêm Fandom nếu cần) về nhân vật, Stand, địa điểm hay cảnh liên quan. Đọc wiki là đọc CẢ CHỮ LẪN ẢNH trên trang: mở ảnh ra xem thật, không chỉ lấy phần chữ;
  2. xem thêm ảnh ở nơi khác trên mạng (manga, anime) để biết hình dáng, tư thế, động tác thật.
  3. ngay lần đầu xem wiki và ảnh, lưu những điểm đáng chú ý vào design/ghi-chu/<tên file nhân vật>.md (map thì theo tên map) để sau này đối chiếu:
     ngoại hình từng phần (tóc, mặt, áo, quần, giày, phụ kiện, màu), Stand, đồ vật, tư thế và động tác đặc trưng, năng lực và cảnh đáng nhớ; kèm link trang và link ảnh đã xem,
     chỗ các nguồn khác nhau (manga, anime, màu) và đã chọn theo bản nào. Đã có file thì đọc trước, xem thêm được gì thì bổ sung. Vẽ xong soát theo từng dòng của file này.
     Bớt ảnh cho đỡ tốn token: đã có file ghi chú thì dùng ghi chú, KHÔNG mở lại wiki và ảnh đã xem; chỉ mở thêm ảnh cho phần ghi chú thiếu hoặc chưa rõ, và ảnh cần để soát lúc vẽ xong.
     Ảnh chụp kiểm tra thì thu nhỏ, chỉ chụp phần cần xem; kiểm tra được bằng chữ (trạng thái trận, lỗi console) thì không chụp.
  Khi báo lại cho người dùng thì nói đã xem gì, phần nào bám theo truyện, phần nào tự thêm.
- Làm chiêu hay bất cứ hành động nào cũng phải có animation rõ ràng, đủ ba phần: lấy đà, ra đòn, thu về. Không để đòn hay đạn hiện ra tức thì.
  Ví dụ Ringo bắn: với tay xuống bao súng, rút súng lên, rồi mới bắn, súng giật, tra súng lại. Làm xong thì chụp từng khung hình để kiểm tra.
- Cân bằng: KHÔNG ép mọi cặp về 50–50, nhân vật được khắc chế nhau. Một cặp lệch là chấp nhận được nếu:
  có lý do từ bộ chiêu (ví dụ tầm xa khắc kẻ chậm áp sát), bên yếu vẫn có cửa thắng (khoảng 30–70),
  và không nhân vật nào thắng hết hay thua hết mọi đối thủ. Máy đấu máy chỉ để phát hiện chỗ quá lệch; cảm giác khi người chơi thật mới quyết định.
- Làm từng giai đoạn.
- Hỏi trước khi thêm thư viện mới.
- Làm gì xong cũng phải cho người dùng xem kết quả trước (ảnh chụp trong game, mở bản chạy thử, hoặc bản thiết kế),
  chờ người dùng duyệt rồi mới chốt và commit. Người dùng chưa duyệt thì chưa commit; người dùng muốn sửa thì sửa rồi cho xem lại.
- Commit sau mỗi giai đoạn (sau khi người dùng đã duyệt).
- Cập nhật README.
- Số liệu và trang chỉnh số (người dùng tự chỉnh số bằng trang này, nên phải giữ cho nó luôn dùng được):
  - Mọi số cân bằng của nhân vật (sát thương, lực văng, hồi chiêu, thời gian, tầm, tốc độ, số lượng...) đặt trong khối TUNE đầu src/moves/<tên>.js, KHÔNG viết số thẳng trong mã chiêu.
    Mã chiêu đọc TUNE lúc chạy (không chép số ra biến lúc tải file), để đổi trên trang là trận dùng ngay. Số chỉ để vẽ, nhịp động tác thì để ngoài TUNE.
  - Viết TUNE: mỗi số một khoá; chú thích tiếng Việt ở cuối dòng (trang chỉnh số hiện chú thích này), nói rõ đơn vị (ms, khung hình...); dòng chú thích ngay trên một nhóm là mô tả nhóm (tên chiêu, làm gì).
    kind và name của chiêu thường ghi chú "đừng đổi". Khai báo nhân vật có tune: TUNE; chiêu đặc biệt bọc bằng tuned(TUNE.<chiêu>, {...}) để lock, duration, range lấy thẳng từ TUNE.
  - Chỗ nào đo trúng hay trượt (đòn tay, vũ khí, đạn, vùng túm, tầm khoá, bẫy, sóng...) thì gọi showReach (src/reach.js) đúng hình đo đó, để nút Tầm đánh vẽ ra. Game thật không bật nên không tốn gì.
  - Làm xong chiêu thì thử trên design/chinh-so.html: "Luôn ra" chiêu đó, bật Tầm đánh, dừng và chạy từng khung để soát ba phần lấy đà, ra đòn, thu về và tầm trúng; đổi thử vài số trong TUNE xem trận có đổi theo không.
  - Đổi cách chạy trận (vòng lặp, scene, camera, phím) thì thử lại trang chỉnh số: Dừng, +1 khung, tốc độ, Hộp va chạm, Tầm đánh, Lưu vào file (có bảng xác nhận).
  - Luật chung cho mọi nhân vật (máu, va đập, chạy nhảy, giữ joystick/nút, hồi chiêu đặc biệt, trúng đòn, guard, perfect) nằm trong khối TUNE của src/rules.js, cùng cách viết như trên;
    trang chỉnh số có thẻ "Luật chung" ở mỗi bên. Thêm luật chung mới có số thì đặt vào đây, đọc qua TUNE lúc chạy, không viết hằng số trong Fighter.js.
- Bộ chiêu các nhân vật lưu ở design/bo-chieu.md (bảng tóm tắt cho người dùng tra). Thêm, sửa hay bỏ chiêu, đổi số liệu trong khối TUNE thì cập nhật file này ngay trong cùng lần làm.
