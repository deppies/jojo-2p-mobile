# Jojo 2P

## Ý tưởng game
- Game đối kháng người que 2D, vật lý ragdoll, kiểu Supreme Duelist Stickman.
- Game để link web công khai (GitHub Pages), ai biết thì vào chơi; có bản cài Android cho người dùng và bạn bè. Không đưa lên cửa hàng ứng dụng.
- Tất cả nhân vật là nhân vật JoJo, vẫn vẽ dạng người que.
- Nhân vật có Stand thì Stand là "linh thể", dùng để tung chiêu đặc biệt. Nhân vật không có Stand thì dùng sức mạnh của chính họ (ví dụ Hamon).
- Toàn bộ chữ hiển thị trong game là TIẾNG ANH (tên chiêu, nút, thông báo). Trả lời người dùng vẫn bằng tiếng Việt.

## Nhân vật (ưu tiên nhân vật ít phổ biến trước)
MỖI NHÂN VẬT MỘT FILE src/moves/<tên>.js: khối TUNE (số liệu cân bằng) ở đầu, mã chiêu ở giữa, khai báo nhân vật (tên, Stand, hình, chiêu) ở cuối; src/characters.js chỉ là danh sách. Cách viết TUNE và trang chỉnh số: xem Quy tắc làm việc. Hình vẽ trong src/figures/ (core.js bộ vẽ chung, stick/ từng nhân vật, props.js khung vẽ đồ vật, index.js danh sách; sticknodes.js là cửa vào, render.js có tư thế đứng cho màn chọn). Chọn nhân vật ở màn đầu trước mỗi trận.
Trước khi đề xuất hay làm (hoặc làm lại) một nhân vật: đọc kỹ trang wiki của nhân vật đó VÀ trang wiki của Stand của họ, xem cả trang Gallery của hai bên
(JoJo Wiki jojowiki.com, thêm Fandom nếu cần): ngoại hình, tính cách, lối đánh trong truyện, năng lực Stand, các trận đấu đã có.
Chiêu và lối đánh phải bám theo những gì nhân vật và Stand thật sự làm trong truyện; khi đề xuất thì nói rõ chiêu nào lấy từ cảnh nào, chiêu nào là tự sáng tạo thêm.
Phải báo trước chiêu và ngoại hình định làm, chờ người dùng đồng ý rồi mới viết code.

Cách vẽ (phong cách mới, đang vẽ lại lần lượt từng nhân vật): kiểu JoJo Stick Nodes trên khung ragdoll. Màu phẳng hai tông sáng tối, KHÔNG viền đen, KHÔNG viền phát sáng;
dáng mảnh, không cơ bắp cuồn cuộn (người dùng chê bản cũ "buffed"); tay chân là ống tròn đều, đầu ống bo tròn, bàn tay là đầu ống trơn không ngón; đầu tròn trơn. KHÔNG vẽ mắt, mũi, miệng, nhưng tóc, mũ, quần áo phải chi tiết và đẹp.
  Stand cũng vậy: chỉ làm những điểm đặc trưng, chỉ vẽ mặt khi đó KHÔNG phải mặt người (King Crimson mặt trống, chỉ Epitaph trên trán có mặt; Star Platinum, The World mặt trống).
Mẫu chuẩn để vẽ theo: Jotaro + Star Platinum, DIO + The World.
Thiết kế nhân vật mới (hay vẽ lại): TRƯỚC KHI vẽ phải xem hình các nhân vật hiện có (design/tat-ca.html) và mã của vài người gần kiểu nhất để tham khảo tỉ lệ, độ dày, cách tô bóng, nếp vải, mức chi tiết; vẽ xong đặt đứng cạnh họ để soát cho đồng bộ.
Tổ chức file: MỖI NHÂN VẬT MỘT FILE trong src/figures/stick/ (jotaro.js, dio.js, johngalli.js...), gồm cả người, Stand và vũ khí, đồ vật của họ (export default { user, stand, items }; nhiều Stand thì stand là mảng). Đồ nghề dùng chung ở stick/common.js.
Xem tất cả hình một lượt: design/tat-ca.html. Trang xem tự tìm file, không phải khai báo thêm: design/thu-phong-cach.html?who=<id người hoặc Stand>, design/thu-do-vat.html?who=<tên file>.
Đã nối vào game: Sale, Westwood, Ringo, Jotaro, DIO, Josuke Phần 4, Giorno (người, Stand, đồ vật); Pucci trăng non + C-MOON (stick/pucci.js, chỉ đi trên map Cape Canaveral; cùng file đã vẽ mới Pucci lúc đầu, Whitesnake, Made in Heaven, đĩa, thánh giá, xương, CHƯA dùng trong trận). Muốn nối thêm nhân vật: thêm vào GAME trong src/figures/stick/index.js, gọi đồ vật trong trận qua ITEMS, bọc lúc vẽ chân bằng around và thêm legs (để bẫy Kinetic Punch phủ xanh hai chân).
Chariot Requiem (stick/requiem.js, chỉ đi trên map Colosseum, luôn cầm Mũi tên).
Diavolo + King Crimson (stick/diavolo.js, nhân vật phụ trên map Colosseum, cảnh kết ở src/stages/timeerase.js).
Van Gogh, Pinocchio, đàn dê và sói, dàn nhân vật truyện (stick/vangogh.js, pinocchio.js, beasts.js, fablecast.js; chỉ trên map Bohemian Rhapsody).
Gyro chở Lucy trên Valkyrie, Johnny trên Slow Dancer (stick/gyro.js, johnny.js, khung ngựa chung horse.js; nhân vật phụ, chỉ trên map Philadelphia Seaside).
  Hình của Gyro, Lucy, Johnny và hai con ngựa chỉ là TẠM THỜI (người dùng chốt 2026-12-27): đừng tự vẽ lại; khi người dùng bảo làm ngoại hình cho họ thì vẽ mới rồi thay vào map này.
Jonathan, Dio Phần 1 (dio1.js), Johngalli A. + Manhattan Transfer đã vẽ, CHƯA nối. Hình cũ (part*.js, đồ vật trong props.js) đã xoá 2026-12-22, còn trong lịch sử git.
Nhiều session vẽ cùng lúc: mỗi session một nhân vật, chỉ sửa file của nhân vật đó, KHÔNG sửa stick/common.js, core.js hay trang xem; cần thêm đồ nghề thì viết ngay trong file của mình.
Lúc vẽ: mở trang ảnh gốc và trang xem bản vẽ ở khung bên phải cho người dùng theo dõi; vẽ xong đặt cạnh ảnh gốc soát ít nhất một lần rồi mới gửi.
Trên mặt vẫn phải vẽ đủ những nét riêng khác cho đúng nguyên tác: râu, sẹo, vết bớt, hình xăm, hoa văn, trang sức, mặt nạ, lông mày đặc trưng...
Thiết kế nhân vật thì vẽ LUÔN vũ khí và vật dụng liên quan tới họ (súng, dao, đĩa, mũi tên...) để lúc làm bộ chiêu không phải thiết kế lại.
Vẽ xong phải đối chiếu lại từng điểm với ảnh gốc, thiếu điểm nào thì bổ sung tới khi đủ.
Ngoại hình theo hình gốc (manga/anime, xem nhiều ảnh nhiều góc trong Gallery trên wiki), tự vẽ lại bằng khối màu. Xem hình: design/tat-ca.html (mở bằng npm run dev; dùng đúng mã vẽ của game).
Trong trận, hình được chia tam giác sẵn và đẩy thẳng vào card đồ hoạ (mesh trong core.js, src/gfxmesh.js): khung toạ độ phải là phép biến đổi thẳng, và không ghép số thay đổi theo khung hình vào chuỗi hình.
Stand vẽ cùng phong cách, cỡ ngang người dùng (không to hơn nhiều). Dấu tam giác màu trên đầu cho biết người chơi XANH/ĐỎ.

Quy tắc Stand:
- Stand cận chiến (ví dụ Kraft Work, Star Platinum): Stand đứng chắn trước mặt và ra đánh thay người dùng. Ngoại lệ: Release của Sale thì Kraft Work đứng sau lưng búng tay.
- Stand tầm xa/đặc biệt (ví dụ Planet Waves): người dùng tự đánh; Stand chỉ hiện sau lưng khi tung chiêu đặc biệt.
- Stand bám người (Mandom) vẽ đè lên người dùng; Stand mặc trên người (Oasis) vẽ chung với người dùng. Cả hai: người dùng tự đánh.
- Đánh trúng Stand đang hiện ra thì người dùng mất máu như trúng người (Mandom, Oasis không có thân riêng).
- KHÔNG có đỡ đòn (người dùng bỏ cơ chế guard 2026-12-22): không thanh Guard, GUARD BREAK, PERFECT, COUNTER!. Muốn né thì lùi, nhảy.
- KHÔNG có iframe (người dùng bỏ 2026-12-22): bị đánh văng, choáng, trúng bẫy map, rơi vực hay vừa tua thời gian vẫn trúng đòn tiếp được. Đòn thường hồi lâu nên không khoá choáng.
  Bẫy map chạm liên tục thì tự nhớ đã trúng, một đòn chỉ trừ máu một lần. Ngoại lệ duy nhất: cảnh Chariot Requiem (ngủ gục, tráo xác, xoá thời gian).
- Máy: thấy đối thủ ra đòn ở gần thì có lúc lùi ra hay nhảy né.

Chi tiết từng nhân vật (ngoại hình, lối chơi, chiêu, số liệu, điều người dùng đã chọn) nằm ở file riêng. BẮT BUỘC đọc file đó TRƯỚC khi vẽ, sửa chiêu, sửa máy (ComAI) hay cân bằng có dính tới nhân vật:
- Viviano Westwood (Stone Ocean), Stand Planet Waves, không cận chiến, lính gác vật lộn: túm quăng, khoá, đá hất vào đường bay thiên thạch: design/chi-tiet/westwood.md
- Sale (Vento Aureo), Stand Kraft Work, cận chiến, kẻ phản đòn: bắt vật bay, gõ nạp lực, búng tay thả đồng loạt, đặt bẫy: design/chi-tiet/sale.md
- Ringo Roadagain (Steel Ball Run), Stand Mandom, tay súng Colt 6 viên, dám liều rồi tua lại 6 giây: design/chi-tiet/ringo.md
- Jotaro Kujo (Phần 3), Stand Star Platinum, cận chiến, áp sát dồn đòn, dừng thời gian (src/timestop.js, dùng chung với DIO): design/chi-tiet/jotaro.md
- DIO (Phần 3), Stand The World, cận chiến, dịch chuyển, ném dao, dừng thời gian: design/chi-tiet/dio.md
- Josuke Higashikata (Phần 4), Stand Crazy Diamond, cận chiến, đặt bẫy: dựng tường nhốt đối thủ, vẩy máu rồi bắn tim kính, lái xe máy: design/chi-tiet/josuke.md
- Giorno Giovanna (Phần 5), Stand Gold Experience, cận chiến, sinh vật dội đòn, tách hồn (ô 4: bấm là Sensory Overload, giữ là Self Heal): design/chi-tiet/giorno.md
- Thêm nhân vật mới thì tạo design/chi-tiet/<tên>.md và thêm một dòng ở đây, không viết chi tiết vào CLAUDE.md.
  Mã thì tạo src/moves/<tên>.js theo mẫu moves/ringo.js (TUNE, chiêu, khai báo có tune: TUNE, export default) rồi thêm một dòng vào src/characters.js.
  Máy (người dùng yêu cầu 2026-12-26): thêm nhân vật mới KHÔNG được sửa ComAI.js, aisense.js, comsharp.js hay máy của nhân vật cũ. Khai khối `ai` trong file của nhân vật mới: phần A máy cầm họ đánh thế nào, phần B người khác phải dè chừng họ ra sao, phần C đồ của họ trên map (nghĩa từng mục ở đầu src/aisense.js). Máy của một nhân vật cũng không hỏi tên hay chiêu riêng của nhân vật khác; thiếu mục thì thêm mục chung mới vào aisense.js.
  Trước khi viết hay sửa máy của một nhân vật (người dùng chốt 2026-12-26): BẮT BUỘC xem bộ chiêu (design/bo-chieu.md, TUNE), cách dùng từng chiêu (tầm, lấy đà, hồi, chiêu nào nối chiêu nào, lúc nào có lời lúc nào hở) và tính cách, lối đánh trong truyện (design/chi-tiet/<tên>.md, design/ghi-chu/<tên>.md), rồi xây máy dựa trên đó: `plan` theo cách dùng chiêu, `temper` (EASY, NORMAL, HARD) và `habits` (EXPERT) theo tính cách. Ghi lại vào design/chi-tiet/<tên>.md: bài đánh của máy và nét tính cách nào dẫn tới nó. Mỗi chiêu máy phải có lúc dùng tới.
- Đã có hình (src/figures/stick/), CHƯA có chiêu nên chưa vào màn chọn: Pucci + Whitesnake, C-MOON, Made in Heaven (đĩa, thánh giá, xương DIO), Jonathan (kiếm Luck & Pluck),
  Dio Phần 1 (mặt nạ đá, mặt nạ bật gai, dao găm, đầu trong lọ), Johngalli A. + Manhattan Transfer (súng giấu trong gậy, súng lục giảm thanh, đầu đạn, vỏ đạn).
  Hình cũ đã xoá, phải vẽ mới từ đầu: Death 13 (lưỡi hái, Mannish Boy, bọ cạp), Weather Report + Stand (mây, sét, ếch độc, cầu vồng, ốc sên),
  DIO không áo, dao, xe lu. Chữ hay mắt răng chỉ giữ ở mặt nạ, mặt Stand không phải mặt người và mặt hề của Death 13.
- Chiêu tối thượng của từng nhân vật: chưa làm.

## Bản 1.0 (người dùng chốt 2026-12-20)
- 6 nhân vật (người dùng chốt 2026-12-26): Westwood, Sale, Ringo, Jotaro, DIO, Josuke Phần 4. Jonathan, Dio Phần 1 để sau 1.0 (Secco đã bỏ 2026-12-22). Nghĩa các từ: GLOSSARY.md.
- CLASSIC + 7 map, làm map TRƯỚC, bắt đầu từ Cape Canaveral. Map cũ bị bỏ vì hình xấu (nền đơn giản, không giống cảnh trong truyện): vẽ cảnh cho duyệt rồi mới làm cơ chế.
  Người chơi tự chọn map, có ô RANDOM; Settings có nút tắt cơ chế; KHÔNG có Mũi tên Stand. Số liệu map đặt tạm, người dùng chơi thử rồi chỉnh.
  - Cape Canaveral (đã làm), Super Fly (đã làm), Colosseum (đã làm), Bohemian Rhapsody (đã làm), Cairo Bridge, cầu trên sông Nile (đã làm, chờ chơi thử), Philadelphia Seaside (đã làm, chờ chơi thử), Dio's Castle (đã làm, chờ chơi thử): ý tưởng từng map ở design/chi-tiet/map.md.
- Chiêu tối thượng cho cả 6 người, làm sau cùng: điều kiện và số lần dùng riêng từng nhân vật, NGƯỜI DÙNG đưa ý tưởng, đừng đề xuất. Ringo tua thời gian không trả lại lượt đã dùng.
- Một trận một hiệp. Chiêu đặc biệt chọn bằng nút đổi chiêu (không còn bốc ngẫu nhiên).
- Âm thanh: mọi tiếng cắt từ file người dùng đưa (đổi 2026-12-25, không tự tạo bằng mã nữa), dùng cả web lẫn Android.
- Có bản cài Android, chạy mượt trên máy tầm trung. Chơi offline trên web: để sau 1.0.

## Chế độ chơi
- 2 người cùng một điện thoại.
- Đấu với máy: người chơi chọn nhân vật cho cả mình lẫn máy.
- COM VS COM: hai máy tự đấu, người chơi chọn nhân vật cho cả hai rồi xem.
- Mức khó của máy: EASY / NORMAL / HARD / EXPERT (COM LEVEL ở trang VERSUS), số ở comEasy, comNormal, comHard, comExpert trong src/rules.js; KHÔNG tăng máu hay sát thương. Nhân vật đánh gần BẮT BUỘC khai báo basicSpan (tầm đánh thường, đo trong trận) để máy HARD, EXPERT biết nhử và phạt đòn hụt.
- Menu tạm dừng (src/PauseScene.js): nút ⏸, phím P / Esc.

## Âm thanh
- Tiếng trong game CHỈ lấy từ mp3 người dùng đưa (file src/audio/files/<tên tiếng>.mp3), danh sách tên ở src/audio/bank.js; chưa có file thì chỗ đó im. Người dùng bảo bỏ hết tiếng ghép từ mẫu CC0 và tiếng dựng bằng mã 2026-12-25: KHÔNG làm lại kiểu đó. Âm lượng: SOUND trong SETTINGS và menu tạm dừng.
- Nhạc nền (người dùng chốt 2026-12-26): src/audio/music/menu/ (nhạc chill, phát ở menu) và battle/ (nhạc sôi động, phát trong trận), bốc ngẫu nhiên, lấy hết bài người dùng tải ở tai-ve/music. Mã: src/audio/music.js; nén bài mới: tools/nen-nhac.mjs. Âm lượng: MUSIC trong SETTINGS và menu tạm dừng.
- Thêm nhân vật, chiêu, cơ chế map, nút bấm mới thì BẮT BUỘC thêm tên tiếng vào BANK và chỗ gọi (lấy đà, ra đòn, trúng), để có mp3 là kêu ngay; báo người dùng tiếng nào còn thiếu. Chỗ thêm: mục "Thêm hay sửa một chiêu" trong design/ban-do-ma.md. Nghe thử: design/nghe-tieng.html.
- Phong cách tiếng (người dùng chốt 2026-12-24): HOÀNH TRÁNG, UY LỰC, nghe là biết đòn nặng cỡ nào (nhẹ < vừa < mạnh < cực mạnh). KHÔNG kiểu arcade, KHÔNG nốt nhạc, kèn, giọng ca dựng bằng mã (người dùng đã chê). Tự quyết cách làm tiếng, không hỏi từng bước; tải thêm file thì vẫn hỏi.
- Cắt mp3 người dùng đưa (người dùng chốt 2026-12-25): cắt HẾT thành từng file nhỏ vào design/kho-tieng/<tên>/, kể cả đoạn chưa dùng, kèm chu-thich.json (nghe như gì, giây mấy trong file gốc, đang dùng ở đâu). Làm chiêu mới thì tìm trong kho này trước. KHÔNG lọc nhạc nền, khử vang (người dùng chốt 2026-12-25: lọc bị vọng, lỗi), cắt nguyên bản.
- Dùng lại tiếng (người dùng chốt 2026-12-25): tiếng nào hợp nhiều chỗ thì DÙNG LẠI cho nhiều chỗ, nhiều nhân vật, không cần mỗi chỗ một đoạn riêng. Tiếng dùng lại KHÔNG ĐƯỢC có giọng nói, giọng hô; giọng của ai chỉ dùng cho người đó. KHÔNG phải tiếng nào cũng dùng lại (người dùng chốt 2026-12-25): từng chỗ phải xét có hợp không (chất liệu, độ nặng, động tác, độ dài). Không hợp thì cắt đoạn riêng từ mp3 của đúng Stand đó; không có đoạn hợp thì để im và báo người dùng, đừng gán đại. Cách làm: design/kho-tieng/README.md.
- Bẫy của Kinetic Punch vô hình nên KHÔNG có tiếng riêng lúc đặt, để không lộ chỗ.

## Màn đấu (stage)
- Hiện có: CLASSIC (phẳng, không cơ chế), CAPE CANAVERAL, SUPER FLY, COLOSSEUM, BOHEMIAN RHAPSODY, CAIRO BRIDGE, PHILADELPHIA SEASIDE và DIO'S CASTLE. Chọn nhân vật xong thì sang màn chọn map (src/StageScene.js), có ô RANDOM; Settings có GIMMICKS ON/OFF để tắt cơ chế. 11 map cũ đã bỏ, còn trong lịch sử git.
- Chi tiết map (ý tưởng 5 map của bản 1.0, Cape Canaveral, địa hình, cơ chế, cách vẽ nền): design/chi-tiet/map.md. BẮT BUỘC đọc TRƯỚC khi làm hay sửa map, cơ chế map, địa hình.
- Thêm map mới hay sửa map cũ (người dùng chốt 2026-12-27): phác thảo bằng một nét, không tô màu, gửi người dùng TRƯỚC; duyệt rồi mới vẽ và viết mã. Mẫu: tools/phac-thao-4800.mjs.
- Làm hay sửa hình map nào cũng phải kiểm tra kĩ (người dùng chốt 2026-12-27, sau khi thấy map Philadelphia trống phần dưới): TRƯỚC KHI báo xong, tự xem ảnh chụp trong trận ở đủ các vị trí trong mục "Soát map trước khi báo xong" của design/chi-tiet/map.md, không chỉ chỗ hai người đứng lúc vào trận. Việc này KHÔNG đợi người dùng bảo test.
- Làm nhân vật mới, thêm hay sửa chiêu: BẮT BUỘC làm cho cột Super Fly phản lại được đòn đó (src/stages/towerecho.js) và thử trong trận. Cách làm: mục Super Fly trong design/chi-tiet/map.md. Đòn tay kiểu mới còn phải thêm vào strikes() trong src/stages/fables.js (map Bohemian Rhapsody), và catchBlows, catchShots trong src/stages/lovetrain.js (map Philadelphia Seaside); chiêu sinh ra sinh vật sống thì thêm vào LIVING ở file đó.
- Chiêu mới có thứ gì nằm trên map hay nhớ toạ độ thì phải thêm vào phần xoay trong cmoon.js. Map hình hộp khai báo bằng def.box.
- Không có Mũi tên Stand (đã bỏ khỏi mã).
- Trong trận dùng scene.now (đứng yên khi tạm dừng, khựng, ngưng đọng thời gian), không dùng this.time.now.

## Công nghệ
- Phaser 3 + Matter.js, JavaScript, Vite.
- PWA chơi offline, deploy lên GitHub Pages.
- Đóng gói Android bằng Capacitor.

## Điều khiển và hiệu năng
- Điện thoại: mỗi người có 1 joystick, 1 nút chiêu và 1 nút đổi chiêu, đặt ở góc dưới bên mình.
  - Joystick (to, bán kính 112): kéo trái/phải để đi; chạy liền một hướng 0,4 giây thì tự tăng tốc; giữ hướng lên 0,16 giây để nhảy (chỉ một lần, không nhảy trên không). Không có đỡ đòn, không có lướt. Rơi sát mép vực hay bục thì tự trèo lên. Gạt xuống rồi thả ngay: tụt khỏi bục.
  - Đánh thường (basic): KÉO JOYSTICK RỒI THẢ, đánh về hướng vừa kéo (người dùng chọn, chấp nhận thôi đi cũng ra đòn). Kéo về giữa rồi thả: huỷ. Gạt xuống rồi thả ngay (dưới 0,2 giây) là tụt bục, không đánh.
    Hướng vừa thả giữ cho đòn đó input.aimKeep ms (src/rules.js). Mỗi nhân vật một chiêu riêng, hồi khoảng 2–3 giây (TUNE.basic trong src/moves/<tên>.js); vòng vàng quanh joystick là đang hồi. Không có chuỗi đòn.
  - Nút chiêu (nút ✊, KHÔNG hiện số chiêu; chiêu đang chọn xem ở ô dưới tên): bấm là tung chiêu đặc biệt đang chọn, theo hướng đang đẩy joystick; không đẩy thì ra thẳng theo hướng mặt. KHÔNG có tự nhắm (aim assist, người dùng bỏ 2026-12-22) cho đánh thường lẫn chiêu đặc biệt: đang ngắm súng không tự xoay theo đối thủ; máy tự đưa hướng joystick như người chơi (ComAI.read). Đang bận thì nhớ 0,18 giây (input.buffer).
    Ngoại lệ (bản chất chiêu): thiên thạch chỉ chọn được hướng nó tới, luôn bay về Westwood; phát bắn trả True Man's World của Ringo tự nhắm; Tap Shot của Sale tự nhắm; nội tại của Sale tự gõ vật bị ghim về hướng đối thủ.
    Một ô có thể có hai chiêu, bấm hay GIỮ nút (src/holdkey.js; ô có bản giữ thì chiêu bấm ra lúc thả): ô 1 của Jotaro giữ là Judge, ô 2 của DIO giữ là Muda Knife, ô 4 của Giorno giữ là Self Heal.
  - Nút đổi chiêu ⇄ (trên joystick): bấm là đổi sang chiêu kế tiếp theo thứ tự 1 → 2 → 3 → ... → 1. Đổi được cả lúc đang choáng, khựng, bị đánh bay, bị khoá (người dùng chốt 2026-12-24). Mỗi nhân vật số chiêu khác nhau (thứ tự = thứ tự specials trong src/moves/<tên>.js).
  - Ô chiêu 1 2 3... dưới tên (drawSlots trong GameScene.js): viền trắng là chiêu đang chọn, vàng là dùng được, tối là đang hồi. KHÔNG còn chữ "Special:" hay thanh tích tụ, KHÔNG bốc chiêu ngẫu nhiên.
  - Hồi chiêu: mỗi chiêu có số hồi riêng, là cooldown trong TUNE của chiêu đó (đa số 8 giây; Westwood 12, 6, 5, 8 giây; Sale 8, 1, 15, 8 giây; Jotaro 8 (Judge 14), 8, 8, 45 giây; DIO 8, 12, 5, 45 giây; Josuke 8, 12, 8 (tính từ lần bấm 2), 15 giây (tính từ lúc hết xe); Giorno 8, 6 (tính từ lúc rễ mất), 5 (tính từ lúc ếch chết), 12 giây; Deadeye 10 giây; Six Second Rewind 6 giây tính từ lúc tua xong), tính từ lúc tung; chiêu mới BẮT BUỘC có cooldown (thiếu thì dùng special.cooldown trong src/rules.js), chỉ theo thời gian, đánh thường trúng KHÔNG rút hồi. Fighter: slot, readyAts[], special là getter của chiêu đang chọn.
  - Chiêu tối thượng (ultimate): chỉ dùng được khi đạt điều kiện đặc biệt. Điều kiện và cách hiện trong ô chiêu chưa chốt.
  - Không có nút nhảy riêng. Nút to, trong suốt, hai người bấm cùng lúc không bị kẹt.
- Người chơi tự chỉnh được (SETTINGS → CONTROLS, lưu trong máy, src/settings.js): chỗ và cỡ joystick, nút (src/LayoutScene.js, bố cục riêng cho 1 người và 2 người), phím bàn phím (src/KeysScene.js). Thêm nút hay phím mới thì phải thêm vào TOUCH / ACTIONS trong settings.js và hai màn này; đừng viết cứng tên phím trong chữ hiển thị (dùng keyName).
- Máy tính (bàn phím): phím hướng là joystick (người 1 WASD, người 2 bốn mũi tên): nhả hết phím hướng là đánh thường về hướng vừa giữ, KHÔNG có phím đánh thường riêng (người dùng chốt). F / L tung chiêu, R / O đổi chiêu.
- Ragdoll mềm kiểu Supreme Duelist: lắc lư khi đi.
  Bị đánh bay (người dùng chốt 2026-12-24, mẫu là cảnh Kakyoin bị The World đấm, design/ghi-chu/bi-danh-bay.md; mã ở src/flight.js, số ở rules.js hit): lưng và bụng bị kéo đi trước, đầu gục, tay chân duỗi lại về phía kẻ đánh, không lộn vòng; mọi đòn chung một dáng.
  Mất điều khiển tối đa 0,5 giây, sau đó đang trên không vẫn lái, đánh, tung chiêu được. Đường bay như ngoài đời (người dùng chốt 2026-12-24): đòn chỉ cho tốc độ ban đầu (knock nhân hit.power), sau đó chỉ còn trọng lực, luôn thành vòng cung, KHÔNG bay thẳng rồi mới rơi. Đòn mạnh (knock từ hit.strong) đánh ngang thì văng chếch lên khoảng 35 độ (hit.rise); đòn yếu hơn bay vòng cung ngắn. Đòn nhẹ trúng người trên không không làm nảy lên.
  Đập đủ mạnh vào tường, mặt đất: dính lại một nhịp, vết nứt mờ dần, mất 5 máu. Vết nứt chỉ nằm trên đúng bề mặt bị đập, không lan ra không trung (người dùng chốt 2026-12-24). Dải máu từ bụng chỉ vài vệt, chỉ đòn vừa gây chảy máu vừa đủ lực (atk.blood).
  Kết liễu: đòn mạnh thì bay rồi dính tường mới gục, đòn yếu thì gục tại chỗ.
- Đấm liên hoàn của mọi Stand dùng chung src/barrage.js (hình) và src/flurry.js (luật), mẫu ở design/ghi-chu/dam-lien-hoan.md (người dùng chốt 2026-12-24): trúng thì đối thủ choáng tại chỗ, không kéo theo; cú cuối hất văng. Đang đấm thì đẩy joystick để xoay hướng (người dùng yêu cầu 2026-12-24).
- Trọng lực (move.gravity trong rules.js) tác động MỌI LÚC lên mọi người, kể cả đang bị đánh bay (người dùng chốt 2026-12-24): KHÔNG tắt trọng lực cho đòn nào, đòn đủ lực thì tự bay xa. Lên xuống phải nhanh, không lơ lửng. Đổi gravity thì chỉnh move.jump để nhảy vẫn cao khoảng 230 (đủ tới mọi bục).
- Cúi: giữ joystick xuống khi đứng trên đất, người ngồi thấp và ngả hẳn tới trước (move.duckLow, duckLean), chỉ hạ vùng trúng đòn chứ không phải iframe, đi chậm được; thả ra vẫn đánh thường xuống đất.
  Đòn nhẹ làm khựng, đẩy lùi cũng không điều khiển được: đang khựng (staggerUntil) thì không đi, nhảy hay ra đòn được (người dùng chốt 2026-12-23). Chỉ lúc hết máu mới oặt người.
- Tay: đứng yên thì buông thõng thả lỏng; đang đi thì vung tự nhiên ngược với chân, mỗi nhân vật một dáng; chỉ giơ lên khi đánh. Người tự đánh thì mỗi cú chỉ một tay (luân phiên), tay kia buông thả.
- Dáng đi, chạy (mã ở src/gait.js, số từng người ở khối GAIT trong src/moves/<tên>.js; nhân vật mới BẮT BUỘC có gait: GAIT): phải giống người thật, bước dài, nhịp chậm, chân gần duỗi thẳng lúc chạm đất và lúc đạp, tay vung ngược chân.
  Khác nhau ở nhịp, độ ngả người, độ vung tay (vung ÍT, người dùng chốt); KHÔNG làm tư thế tay kiểu cách lúc đi, KHÔNG gập gối khuỵu xuống, KHÔNG quạt chân nhanh (người dùng chê 2026-12-24).
- Hướng mặt: KHÔNG tự quay về đối thủ (người dùng chốt 2026-12-22). Đang đi thì quay theo hướng đi; dừng lại vẫn giữ hướng đó; lúc đánh hay tung chiêu thì quay theo hướng joystick (không đẩy thì giữ hướng cũ); đang ngắm súng thì theo hướng ngắm; đang khoá cổ (Deadlock) thì nhìn người bị khoá; đang nhảy hoặc bị đánh văng thì giữ hướng cũ. Máy cũng theo quy tắc này.
- Chạy mượt 60fps trên điện thoại tầm trung.
- Màn hình ngang, luôn phủ kín: khung game cao 720, rộng 1280–2000 theo tỉ lệ máy (src/screen.js). Không viết cứng 1280: trong trận dùng this.scale.width và pin() (GameScene.js) cho vật bám mép;
  màn menu xếp trong khung 1280x720 nằm giữa (menuLayout). Tai thỏ: safePad.

## Quy tắc làm việc
- KHÔNG tự test sau mỗi lần người dùng giao việc (người dùng chốt 2026-12-24). Làm xong thì ghi những gì cần test vào design/can-test.md, rồi hỏi người dùng muốn test luôn hay giao việc khác.
  Chỉ test khi người dùng bảo; đã bảo test thì test HẾT mọi mục trong design/can-test.md, không chỉ phần vừa làm (người dùng chốt 2026-12-24); trừ mục đánh dấu 📱 (cần điện thoại thật): bỏ qua, để người dùng tự thử. Ghi mục mới mà cần điện thoại thật thì đánh dấu 📱 luôn.
  Test chạy ở đâu (người dùng chốt 2026-12-26):
  - Máy đấu máy không cần hình (tỉ lệ thắng, cân bằng, thử số mới, so mức khó, chạy nhiều trận tìm lỗi, máy có dùng đủ chiêu không): từ khoảng 200 trận thì chạy trên GitHub cho đỡ tốn CPU máy người dùng: `node tools/do-nhanh.mjs 1000 --github`. Ít trận hơn thì chạy trên máy (bỏ `--github`).
  - Từng chiêu, hình vẽ, menu, nút bấm, trang chỉnh số: trình duyệt ẩn trên máy, không mở nhiều cái cùng lúc.
  - Nghe tiếng, cảm giác chơi, điện thoại thật: để người dùng tự thử.
  - Chạy trên GitHub là đưa mã trận mới nhất, kể cả phần chưa commit, lên kho công khai. Người dùng nói "test trên máy thôi" thì KHÔNG gửi lên.
  - Công cụ đo chỉ có trên máy này, không commit vào kho game (tools/mo-phong/README.md).
  Test xong mục nào thì xoá mục đó khỏi file. Các dòng bên dưới bảo thử trong trận, chụp từng khung hình, thử trên trang chỉnh số... đều theo luật này: ghi vào danh sách, đợi người dùng bảo mới làm.
- Sửa mã: đọc design/ban-do-ma.md trước (chiêu nào ở hàm nào, file nào, đổi chiêu phải sửa theo ở đâu), rồi chỉ mở đúng hàm cần sửa. Đổi cấu trúc mã thì cập nhật bản đồ trong cùng lần làm.
- Làm bất cứ thứ gì lấy từ JoJo (nhân vật, Stand, chiêu, animation, map, cơ chế map, hiệu ứng) thì TRƯỚC KHI làm phải:
  1. đọc wiki (jojowiki.com, thêm Fandom nếu cần) về nhân vật, Stand, địa điểm hay cảnh liên quan. Đọc wiki là đọc CẢ CHỮ LẪN ẢNH trên trang: mở ảnh ra xem thật, không chỉ lấy phần chữ;
  2. xem các ảnh trên wiki, NHẤT LÀ trang Gallery (jojowiki.com/<tên trang>/Gallery): bản thiết kế anime, ảnh nhiều góc (chính diện, 3/4, nghiêng, lưng), cận mặt, cảnh manga và anime, để biết hình dáng, tư thế, động tác thật.
     Wiki là đủ (người dùng chốt 2026-12-22), KHÔNG cần tìm ảnh ở nơi khác trên mạng.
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
    kind và name của chiêu thường ghi chú "đừng đổi". Khai báo nhân vật có tune: TUNE; chiêu đặc biệt BẮT BUỘC bọc bằng tuned(TUNE.<chiêu>, {...}) để lock, duration, range, cooldown lấy thẳng từ TUNE và trang chỉnh số biết ô nào là chiêu nào.
  - Chỗ nào đo trúng hay trượt (đòn tay, vũ khí, đạn, vùng túm, tầm khoá, bẫy, sóng...) thì gọi showReach (src/reach.js) đúng hình đo đó, để nút Tầm đánh vẽ ra. Game thật không bật nên không tốn gì.
  - Làm xong chiêu thì thử trên design/chinh-so.html: tự cầm nhân vật tung chiêu đó (bật No cooldown để thử liền), bật Tầm đánh, dừng và chạy từng khung để soát ba phần lấy đà, ra đòn, thu về và tầm trúng; đổi thử vài số trong TUNE xem trận có đổi theo không.
  - Đổi cách chạy trận (vòng lặp, scene, camera, phím) thì thử lại trang chỉnh số: Dừng, +1 khung, tốc độ, Hộp va chạm, Tầm đánh, Lưu vào file (có bảng xác nhận).
  - Luật chung cho mọi nhân vật (máu, va đập, chạy nhảy, giữ joystick/nút, hồi chiêu đặc biệt, trúng đòn) nằm trong khối TUNE của src/rules.js, cùng cách viết như trên;
    trang chỉnh số mở bằng nút "Luật chung" ở thanh dưới. Thêm luật chung mới có số thì đặt vào đây, đọc qua TUNE lúc chạy, không viết hằng số trong Fighter.js.
  - Số cân bằng của cơ chế map (người dùng yêu cầu 2026-12-27) nằm trong khối TUNE đầu file cơ chế (src/stages/<tên>.js), cùng cách viết như trên: số luôn nằm trong một nhóm, không dùng mảng (tách thành ...Min, ...Max).
    Khai `tunes: { <tên file>: TUNE }` trong gimmick thì nút "Thông số map" trên trang chỉnh số tự hiện; map mới BẮT BUỘC có.
- Theo dõi tiến độ (người dùng chốt 2026-12-26): file là bản chính, hai bảng Trello được chép từ file bằng `npm run trello` (tools/trello.mjs). KHÔNG sửa Trello bằng kết nối Trello (tốn token, lệch với file).
  - Việc lớn, ý tưởng, thứ đã xong: design/tien-do.md. Việc cần sửa: design/can-sua.md. Cần test: design/can-test.md. Bắt đầu, làm xong hay có ý tưởng mới thì sửa file ngay trong lần làm đó.
  - Thấy có gì cần thêm hay sửa trên Trello (việc mới, lỗi, ý tưởng, mục test, ảnh thẻ) thì cứ ghi vào file rồi tự chạy `npm run trello`, không phải hỏi (người dùng đổi lại 2026-12-26). Gộp chạy một lần cuối việc; không có gì đáng thêm thì thôi. Báo người dùng đã thêm gì. Script in ra những gì người dùng đã sửa trên Trello thì báo người dùng, họ đồng ý mới ghi vào file, ghi xong chạy `npm run trello -- --xong`. RIÊNG lỗi người dùng thêm trên Trello thì sửa luôn, không phải hỏi (người dùng chốt 2026-12-26); sửa xong ghi cái cần thử vào design/can-test.md.
  - Sửa xong lỗi nào thì đánh dấu ngay trong file và trên Trello là đã sửa, ghi rõ đã lên web hay chưa (người dùng chốt 2026-12-27).
  - Mục "Xong chờ test" trong design/tien-do.md (cột cùng tên trên Trello, người dùng thêm 2026-12-26): việc đã làm xong, đã lên web, còn chờ test thì chuyển vào đây. Lỗi người dùng thêm trên Trello, sửa và đẩy lên web xong thì cất thẻ: `npm run trello -- --cat="tên thẻ"`.
  - Bảng "đã hoàn thiện" chỉ có thứ đã lên GitHub Pages và người dùng nói là xong, đừng tự chuyển vào. Chữ trên bảng là tiếng Việt, tên chiêu giữ tiếng Anh. Bảng cho người ngoài xem: đừng ghi chuyện riêng vào các file này.
  - Thêm chiêu hay đổi hình một chiêu: thêm kịch bản vào CLIPS trong tools/quay-chieu.mjs rồi quay lại GIF chiêu đó (`node tools/quay-chieu.mjs <id>/<tên-chiêu>`), sau khi đã lên web.
- Bộ chiêu các nhân vật lưu ở design/bo-chieu.md (bảng tóm tắt cho người dùng tra). Thêm, sửa hay bỏ chiêu, đổi số liệu trong khối TUNE thì cập nhật file này ngay trong cùng lần làm.
