# Jojo 2P

## Ý tưởng game
- Game đối kháng người que 2D, vật lý ragdoll, kiểu Supreme Duelist Stickman.
- Game làm để chơi riêng trên máy cá nhân, không công khai.
- Tất cả nhân vật là nhân vật JoJo, vẫn vẽ dạng người que.
- Mỗi nhân vật có "linh thể" là Stand của họ, dùng để tung chiêu đặc biệt.
- Toàn bộ chữ hiển thị trong game là TIẾNG ANH (tên chiêu, nút, thông báo). Trả lời người dùng vẫn bằng tiếng Việt.

## Nhân vật (ưu tiên nhân vật ít phổ biến trước)
Dữ liệu nằm trong src/characters.js, hình vẽ trong src/figures/ (core.js bộ vẽ chung, part*.js và veterans.js từng nhân vật, props.js vũ khí và đồ vật, index.js danh sách; sticknodes.js là cửa vào, render.js có tư thế đứng cho màn chọn). Chọn nhân vật ở màn đầu trước mỗi trận.
Trước khi đề xuất hay làm (hoặc làm lại) một nhân vật: đọc kỹ trang wiki của nhân vật đó VÀ trang wiki của Stand của họ
(JoJo Wiki jojowiki.com, thêm Fandom nếu cần): ngoại hình, tính cách, lối đánh trong truyện, năng lực Stand, các trận đấu đã có.
Chiêu và lối đánh phải bám theo những gì nhân vật và Stand thật sự làm trong truyện; khi đề xuất thì nói rõ chiêu nào lấy từ cảnh nào, chiêu nào là tự sáng tạo thêm.
Phải báo trước chiêu và ngoại hình định làm, chờ người dùng đồng ý rồi mới viết code.

Cách vẽ (phong cách mới, đang vẽ lại lần lượt từng nhân vật): kiểu JoJo Stick Nodes trên khung ragdoll. Màu phẳng hai tông sáng tối, KHÔNG viền đen, KHÔNG viền phát sáng;
dáng mảnh, không cơ bắp cuồn cuộn (người dùng chê bản cũ "buffed"); tay chân là ống tròn đều, đầu ống bo tròn, bàn tay là đầu ống trơn không ngón; đầu tròn trơn. KHÔNG vẽ mắt, mũi, miệng, nhưng tóc, mũ, quần áo phải chi tiết và đẹp.
Mẫu chuẩn để vẽ theo: Jotaro + Star Platinum, DIO + The World.
Tổ chức file: MỖI NHÂN VẬT MỘT FILE trong src/figures/stick/ (jotaro.js, dio.js, johngalli.js...), gồm cả người, Stand và vũ khí, đồ vật của họ (export default { user, stand, items }; nhiều Stand thì stand là mảng). Đồ nghề dùng chung ở stick/common.js.
Trang xem tự tìm file, không phải khai báo thêm: design/thu-phong-cach.html?who=<id người hoặc Stand>, design/thu-do-vat.html?who=<tên file>.
Đã nối vào game: Sale, Westwood, Ringo (người, Stand, đồ vật). Muốn nối thêm nhân vật: thêm vào GAME trong src/figures/stick/index.js, gọi đồ vật trong trận qua ITEMS, bọc lúc vẽ chân bằng around và thêm legs (để Kinetic Touch phủ xanh hai chân), rồi xoá hình cũ.
Jotaro, DIO, Johngalli mới có bản vẽ mới, CHƯA nối; nhân vật chưa nối vẫn dùng hình cũ trong src/figures/part*.js, veterans.js, props.js.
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
- Thanh Guard (số liệu đầu src/Fighter.js): Stand cận chiến 120, người tự đỡ 100. Mỗi cú bị đỡ trừ guard = sát thương gốc ×1,5 (chiêu thường) / ×2 (chiêu đặc biệt).
  Thôi đỡ và không bị đánh 1 giây thì hồi: Stand cận chiến 20/giây, người tự đỡ 30/giây. Thanh mảnh dưới chân nhân vật, chỉ hiện khi đang đỡ hoặc guard chưa đầy.
  Hết guard: GUARD BREAK. Người tự đỡ choáng 0,8 giây; Stand cận chiến bị đánh bật lùi, người dùng choáng 0,6 giây và không đỡ được 1 giây. Hết vỡ thế thì guard về 50%.
- Perfect Guard: thế đỡ THỰC SỰ bật lên (sau thời gian giữ joystick xuống, không tính lúc bắt đầu đẩy) trong 180ms trước khi trúng đòn:
  0 sát thương, không trừ guard, không bị đẩy; đòn cận chiến thì kẻ đánh bị khựng 0,5 giây, đạn thì dội ngược về kẻ bắn. Hiện chữ PERFECT!. Trong 1,2 giây sau đó đòn kế tiếp ×1,5 (COUNTER!).
- Thả đỡ phải chờ 0,09 giây mới đánh được.
- Iframe chống stun lock: bị đánh văng thì tới lúc hết choáng + 0,3 giây miễn hẳn mọi đòn: không mất máu, không bị văng, choáng
  hay túm (Cell Lock). Không nhấp nháy hay hiện dấu hiệu gì (người dùng chọn).
- Bẫy Kinetic Touch của Sale ghim được cả kẻ đang iframe (iframe chỉ chống bị đánh, không chống tự lao vào bẫy).
- Máy: guard dưới 30% thì thôi đỡ, lùi ra; khoảng 20% số lần đỡ thì canh nhịp để ăn Perfect.

- Viviano Westwood (Stone Ocean) — Stand Planet Waves (không cận chiến): kéo thiên thạch từ vũ trụ về phía chính Westwood (như truyện);
  thiên thạch rơi CHẬM, đi qua người đối thủ rồi lao về Westwood và tan biến trước khi chạm hắn. Chỉ miễn nhiễm thiên thạch của CHÍNH MÌNH: hai Westwood đấu nhau thì thiên thạch người này đánh trúng người kia.
  Lối chơi (người dùng chốt): gọi thiên thạch rơi chậm rồi tìm cách cho đối thủ trúng: giữ lại (Cell Lock), đẩy vào đường bay (Baton Strike). Mã chiêu ở src/moves/westwood.js.
  Ngoại hình: to vai, tóc húi cua, mặt vuông, áo sơ mi xanh nhạt tay ngắn có phù hiệu vai, băng cổ tay đen, thắt lưng đen khóa vàng, quần navy, bốt nâu buộc dây (như anime), dùi cui đeo hông, hai bao da đen sau lưng.
  Planet Waves: người cao cơ bắp đỏ cam lộ thớ cơ, đầu nhỏ có ống động mạch vàng, hai nắp tai vàng, đệm vàng ở khuỷu, gối, cổ chân, khớp ngón tay (không có đệm vai); khi gọi thiên thạch thì một tay chỉ lên trời và ngửa đầu nhìn lên trời. Chỉ hiện khi gọi thiên thạch.
  Chiêu thường Cell Lock (4 + 7, hồi 2,5 giây): nhún lấy đà 0,13 giây, lao một quãng ngắn (với tới khoảng 160) kẹp cổ đối thủ từ sau lưng, cúi người ghì sát ngực 0,7 giây như cảnh khóa Jolyne (LOCKED!) rồi quật ra; đỡ được và né được, hụt thì khựng.
  Đang khóa Cell Lock vẫn tung được chiêu đặc biệt (số liệu: lock trong characters.js): Meteor Shower ghì luôn tới khi thiên thạch tới; Giant Meteor chỉ ghì tới lúc gọi xong rồi quật ra; Baton Strike buông ra đánh ngay.
  Chiêu đặc biệt:
  Meteor Shower (Westwood đứng yên, chỉ Planet Waves chỉ tay lên trời 0,7 giây, thiên thạch tới sau khoảng 1,7 giây nữa: 5 viên x 5 xòe hình quạt quanh đối thủ làm khựng, viên thứ 6 nhắm giữa người 10 hất văng, rồi chụm về Westwood),
  Giant Meteor (40; gọi 1,1 giây, một viên r = 120, to gấp 10 viên của Meteor Shower, bay 3,2 giây theo đường THẲNG từ một điểm ngẫu nhiên trên trời về chỗ Westwood đứng lúc gọi xong; đường bay chốt từ đầu,
  KHÔNG hiện dấu báo trước nào (người dùng chọn); trúng rồi vẫn lao tiếp, mỗi viên trúng một lần; Westwood đi chỗ khác thì nó nổ xuống đất),
  Baton Strike (10; rút dùi cui ở hông vung ngang, đối thủ trượt lùi thẳng về sau khoảng 250, vẫn đứng và không có iframe nên thiên thạch vẫn đánh trúng được; đỡ được thì trượt gần nửa quãng).
  Gọi thiên thạch xong thì chiêu kế tiếp luôn là Baton Strike và chỉ hồi 1,6 giây (Meteor Shower) hoặc 2,2 giây (Giant Meteor) để kịp đẩy đối thủ vào thiên thạch (next trong characters.js); sau Baton Strike hồi 8 giây như thường.
  Lúc đang gọi: đòn nhẹ không cắt được, bị đánh văng, bị ghim cứng hay bị khóa cổ thì mất thiên thạch.
- Sale (Vento Aureo) — Stand Kraft Work (cận chiến): điều khiển động năng, ghim vật/người đứng yên giữa không trung và tích năng lượng.
  Ngoại hình: gầy, tóc cam dựng nhọn hai bên, KHÔNG vẽ vết đạn (người dùng chọn), áo trắng dài không tay cổ chữ V sâu, hai bên eo khoét, vạt trơn không sao, băng tay và quần xanh lá đậm có sao vàng, giày nâu.
  Kraft Work: màu xanh lá như anime (người dùng chọn), giáp chia đốt bằng vạch sẫm, mào sọc trên đầu, gai ở đầu, vai, lưng, mặt nạ xanh xám, miệng nhe răng, mắt đỏ hồng như anime.
  Lối chơi: ghim vật bay giữa trời rồi gõ cho nó bay vào đối thủ. Code riêng ở src/moves/sale.js, Fighter.js và GameScene.js chỉ móc vào.
  Nội tại (Sale gõ nhẹ nhiều lần vào viên đạn bị ghim để nạp lực): đứng cách vật đang bị ghim dưới 180 thì Kraft Work tự bay tới gõ chậm 4 cú trong 1 giây rồi bắn nó vào đối thủ
  (+14 sát thương, tối đa 40); bỏ dở thì lần sau gõ tiếp. Không gõ sỏi Pebble Throw.
  Chiêu thường Kinetic Touch (hồi 2,4 giây): Kraft Work kéo tay lấy đà rồi chạm. KHÔNG đánh được người: chạm đối thủ hay Stand của họ thì không có tác dụng gì (không sát thương, không khóa, không đẩy, không trừ guard, không rút hồi chiêu).
  Không đẩy joystick thì với tới vật bay gần nhất, không nhắm người. Không có vật bay nào trong tầm (đẩy joystick mà hướng đó không có gì cũng vậy) thì tự đặt bẫy xuống mặt đất ngay dưới chân Sale, đang nhảy cũng được.
  Chạm đạn/thiên thạch thì ghim nó 10 giây; chạm vật đang bị ghim thì bắn đi ngay (mỗi cú chỉ tác động một viên gần nắm đấm nhất).
  Nhắm joystick vào mặt đất, tường hay bục (tầm 200) thì đặt bẫy ở đó 4 giây, KHÔNG có dấu hiệu gì. Đối thủ chạm phần nào vào bẫy (một bàn chân, một bàn tay hoặc đầu) thì chỉ đúng phần đó bị ghim cứng tại điểm chạm 2 giây (LOCKED!), không khóa cả chân, cả tay hay cả người;
  cẳng chân (cẳng tay) đó kẹt cứng; đẩy joystick thì cả người còn lại vẫn cố đi, giằng và lắc lắc quanh chỗ kẹt, chân kia vẫn bước; không nhảy, không quay người được; vẫn đánh và đỡ được; bị đánh văng cũng không rời ra; như bàn tay Mista dính vào tay nắm xe tải mà cả người vẫn vùng vẫy. Mỗi bẫy chỉ bắt một phần rồi hết; đang dính một chỗ thì không dính thêm chỗ khác. Có vách hay tường bên cạnh thì ưu tiên đặt theo hướng joystick, không rơi xuống chân.
  Chiêu đặc biệt:
  Pebble Throw (vung tay ném thấp 4 viên sỏi dẹt, khựng giữa trời 20 giây, xếp thành hàng thẳng chéo lên làm bậc thang; như cảnh ghim sỏi để leo lại lên xe.
  Sale bước lên được, nhảy từ dưới thì xuyên qua; đối thủ va vào như vật rắn; chạm vào không mất máu; không gõ bắn đi được),
  Tap Shot (Kraft Work đưa viên đạn lên ghim trước mặt, gõ 4 cú thấy rõ, mỗi cú toé vàng như anime, rồi bắn, 18; như cảnh bắn trúng bụng Mista;
  Sale bị đánh lúc đang gõ thì đạn VẪN bị ghim giữa trời, đứng gần thì nội tại gõ tiếp),
  Kinetic Field (tự sáng tạo, dựa trên việc Kraft Work ghim nhiều viên đạn lơ lửng quanh Sale: bắt chéo tay rồi bung ra, 1 giây các vòng sóng xanh lan to dần quanh Sale, bán kính 240; đạn/thiên thạch của đối thủ chạm sóng thì bị ghim 10 giây, thành của Sale).
  Hiệu ứng khóa của Sale: thứ gì bị khóa thì CHÍNH NÓ chuyển màu xanh lá và có viền xanh ôm sát hình, không vẽ vòng tròn hay khung quanh. Dính bẫy thì chỉ xanh đúng bàn tay, bàn chân hay đầu bị ghim;
  đạn, sỏi, thiên thạch bị ghim cũng xanh cả vật (tinted trong draw.js).
  Mọi vật bị ghim hết thời gian thì mất hết động năng, rơi xuống (rơi trúng người: sát thương nhỏ).
  Thiên thạch đã nạp lực gây sát thương được cho cả Westwood gọi ra nó (ngoại lệ của miễn nhiễm). Số liệu: pinShots trong characters.js, các hằng số đầu src/moves/sale.js.
- Ringo Roadagain (Steel Ball Run) — Stand Mandom: quay ngược thời gian đúng 6 giây.
  Ngoại hình: tóc bạc vuốt chéo có mái rủ và vài sợi vểnh, ria dài mảnh, râu cằm hình đầu lâu, áo trắng cổ dựng cao mở tới thắt lưng, tay áo bồng, găng xám hở ngón, đồng hồ vàng, đai đạn vàng khóa hồng, bao súng, vạt da nâu sau hông, gấu quần loe có một hàng đinh tán vòng ngang.
  Mandom: đầu bầu dục tím hồng gắn hạt vàng nối hình thoi, tấm ghép đốt ôm vai, nẹp vai nhỏ ghép tấm dưới đầu, chỉ 2 xúc tu ngắn mảnh (một mọc từ đầu, một từ nẹp vai) bám sát người; trong trận CHỈ hiện khi tua thời gian (Six Second Rewind, nội tại Second Chance).
  Lối đánh (người dùng chốt): tay súng (khẩu Colt), dùng súng giữ khoảng cách, dùng tua thời gian để sửa sai lầm. Code riêng ở src/moves/ringo.js.
  Chiêu thường Quick Draw (10, hồi 2 giây): với tay xuống bao súng, rút lên, ĐỨNG YÊN ngắm 0,5 giây rồi bắn, súng giật rồi tra lại; bị đánh trước khi bắn thì mất phát bắn. Ngắm theo joystick.
  Trúng thì CHỈ mất máu: không khựng, không ngã, không văng (noKnock; người dùng chọn).
  Nội tại Second Chance (1 lần mỗi trận): chết vì bất cứ gì thì cả trận tự tua về 6 giây trước, rồi miễn đòn 1 giây (như lúc Ringo tua ngay trước khi cả hắn và Gyro cùng chết).
  Chặn ở đầu endMatch (deathRewind). Việc đã dùng (deathRewound) KHÔNG lưu vào snapshot. history giữ 12 giây để vừa tua xong vẫn còn đủ 6 giây mà tua tiếp.
  Khi dùng Six Second Rewind, Ringo làm động tác vặn đồng hồ: tay đeo đồng hồ gập ngang ngực, tay kia véo núm, đồng hồ vàng nhỏ có kim quay.
  Chiêu đặc biệt: Six Second Rewind (vặn đồng hồ 0,4 giây rồi tua CẢ TRẬN về 6 giây trước, gồm máu, vị trí, đạn của cả hai; chỉ chiêu đang cầm của Ringo không bị tua để khỏi tua mãi),
  Self Defense (6 + 12, tự sáng tạo theo yêu cầu người dùng: túm áo, đá vào bụng cho gập người, rút súng nện báng vào gáy, đối thủ bất tỉnh 1 giây; túm qua cả thế đỡ; Ringo bị đánh giữa chừng thì tuột tay),
  Deadeye (32, tự sáng tạo theo yêu cầu người dùng: hai tay ghì súng; đối thủ vào tầm 480 thì bị khóa, ngắm vào đầu 1,2 giây rồi bắn, đã khóa thì chạy ra ngoài tầm vẫn trúng;
  không ai vào tầm trong 1,8 giây thì cất súng, không bắn, hồi chiêu còn 2 giây. Dấu hiệu DUY NHẤT là ống ngắm trên đầu đối thủ to dần, chỉ hiện khi đã khóa, KHÔNG vẽ vạch ngắm (người dùng chọn). Không ngắm bằng joystick; bị đánh lúc đang ngắm thì mất phát bắn).
- N'Doul (Stardust Crusaders) — Stand Geb: đã duyệt hình dạng, CHƯA duyệt chiêu.
  Ngoại hình: tóc đen dài vuốt ra sau, băng trán và băng tay vàng, khuyên tròn, râu cằm, khăn choàng xám, gi lê sọc đỏ đen, quần nâu nhạt, bốt quấn, gậy gỗ đầu cong.
  Geb: xúc tu nước mọc từ vũng nước, đầu là bàn tay 4 ngón vuốt sẫm.
- Secco (Vento Aureo) — Stand Oasis: đã duyệt hình dạng, CHƯA duyệt chiêu.
  Ngoại hình: dáng khom, bộ đồ kaki kín người, chỉ khâu đỏ, chỉ xanh lục trên mặt, chỉ hở khe mắt và khe ngực.
- Đã thiết kế ngoại hình và đồ vật (src/figures/), CHƯA có chiêu nên chưa vào màn chọn: Jonathan (kiếm Luck & Pluck), Dio Phần 1 (mặt nạ đá),
  DIO có áo và không áo + The World (dao, xe lu), Jotaro + Star Platinum (thuốc lá), Death 13 (lưỡi hái, Mannish Boy, bọ cạp), Chariot Requiem (Mũi tên),
  Johngalli A. + Manhattan Transfer (súng bắn tỉa), Pucci + Whitesnake, C-MOON, Made in Heaven (đĩa, thánh giá, xương DIO),
  Weather Report + Stand (mây, sét, ếch độc, cầu vồng, ốc sên). Chữ hay mắt răng chỉ giữ ở mặt nạ, mặt Stand và mặt hề của Death 13.
- Chiêu tối thượng của từng nhân vật: chưa làm.

## Chế độ chơi
- 2 người cùng một điện thoại.
- Đấu với máy.
- COM VS COM: hai máy tự đấu, người chơi chọn nhân vật cho cả hai rồi xem.
- Menu tạm dừng (src/PauseScene.js): nút ⏸, phím P / Esc.

## Màn đấu (stage)
- Mỗi map một file trong src/stages/, danh sách và bộ chạy ở src/stages/index.js; chọn map ở StageScene sau khi chọn nhân vật. Settings có GIMMICKS ON/OFF.
- Map phải rộng hơn màn hình (2000-2300), có địa hình (dốc, vách, bục, vực), và có cơ chế riêng bám sát anime/manga. Chỉ CLASSIC là phẳng, không cơ chế.
- Địa hình ở src/terrain.js: mặt đất là đường gấp khúc (ground), bục một chiều (plats) không có thân vật lý, Fighter tự đứng lên.
- Cơ chế: mọi trạng thái nằm trong s (dữ liệu thuần, đếm bằng dt) để Mandom tua được. s.clock là đồng hồ của StageRunner, cơ chế không được ghi vào; đếm giờ riêng thì dùng tên khác.
  Đòn của map phải báo trước và né được; có advise() để máy biết tránh.
- Nền vẽ một lần thành texture (src/art.js); phần động vẽ ít hình. src/lightarc.js giảm số đoạn của hình tròn cho nhẹ.
- Trong trận dùng scene.now (đứng yên khi tạm dừng, khựng, ngưng đọng thời gian), không dùng this.time.now.

| Map | Phần | Cơ chế riêng |
|---|---|---|
| JOESTAR MANSION | 1 | Sảnh dinh thự cháy: từng mảng sàn bốc lửa (có báo trước). Đánh đối thủ văng vào bức tượng: IMPALED (12) |
| VOLCANO ISLAND | 2 | Núi lửa phun: tảng đá giữa map bị hất lên trời, dung nham dâng ngập chỗ thấp, đá rơi |
| CAIRO ROOFTOPS | 3 | ZA WARUDO: thời gian ngưng 1 giây, rồi ROAD ROLLER rơi xuống chỗ một người; xe nằm lại làm bục rồi nổ |
| NIGHTMARE CARNIVAL | 3 | Death Thirteen chém lưỡi hái qua vùng báo đỏ (dọc thì tránh sang bên, ngang thì nhảy); đu quay và tách trà là bục |
| GHOST GIRL'S ALLEY | 4 | DON'T LOOK BACK: quay mặt ngược hướng mũi tên thì bị bàn tay lôi đi |
| FLORENCE EXPRESS | 5 | Nóc tàu đang chạy, có khe hở. Sương The Grateful Dead làm già đi (chậm, mất máu), càng chạy càng già; nhặt đá lạnh để khỏi |
| ROMAN COLOSSEUM | 5 | Chariot Requiem tráo linh hồn: đổi xác và vị trí, giữ nguyên Stand và máu |
| CAPE CANAVERAL | 6 | C-MOON đổi trọng lực: kéo sang trái, sang phải hoặc nhẹ bẫng lên trời |
| ARIZONA DESERT | 7 | Xương rồng cholla đâm gai khi chạm; côn trùng bu vào thì nó bắn gai tỏa ra |
| LOVE TRAIN | 7 | Đứng trong bức tường ánh sáng thì đòn đánh vào mình bị đẩy ngược về kẻ đánh |
| SHAKEDOWN ROAD | 8 | Lá bạch quả Les Feuilles trôi như băng chuyền, có lúc ào đi mang theo xe đạp; túi tiền hồi 6 máu |
| CLASSIC | – | Sàn phẳng, không cơ chế, để tập |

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
    - Chạm nhanh: chiêu thường (basic), mỗi nhân vật một chiêu riêng, hồi khoảng 2–3 giây (char.basic trong characters.js). Không có chuỗi đòn. N'Doul và Secco tạm dùng cú đấm chung (BASIC trong specials.js) vì chưa duyệt chiêu.
    - Giữ đủ 0,25 giây (SPECIAL_HOLD_MS trong src/Controls.js): chiêu đặc biệt (special) tự tung ngay lúc thanh tích tụ đầy, không cần thả.
      Đã tung rồi mà vẫn giữ thì không ra thêm gì, phải thả ra bấm lại. Đang hồi chiêu thì giữ không tích tụ, giữ quá 0,25 giây rồi thả cũng không ra chiêu thường.
      Đầy thanh mà đang choáng/bận/đỡ thì chiêu chờ, hết là tự tung nếu vẫn giữ nút. Mỗi lần dùng xong, một chiêu đặc biệt mới được chọn ngẫu nhiên trong bộ chiêu của nhân vật.
      Hồi chiêu 8 giây tính từ lúc tung chiêu (SPECIAL_COOLDOWN_MS trong src/Fighter.js), mỗi chiêu thường trúng rút 1 giây (bị đỡ: 0,35); trong lúc hồi vẫn dùng chiêu thường được.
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
- Bộ chiêu các nhân vật lưu ở design/bo-chieu.md (bảng tóm tắt cho người dùng tra). Thêm, sửa hay bỏ chiêu, đổi số liệu trong characters.js thì cập nhật file này ngay trong cùng lần làm.
