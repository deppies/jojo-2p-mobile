# Jojo 2P

## Ý tưởng game
- Game đối kháng người que 2D, vật lý ragdoll, kiểu Supreme Duelist Stickman.
- Game làm để chơi riêng trên máy cá nhân, không công khai.
- Tất cả nhân vật là nhân vật JoJo, vẫn vẽ dạng người que.
- Mỗi nhân vật có "linh thể" là Stand của họ, dùng để tung chiêu đặc biệt.
- Không chép hình ảnh hay âm thanh gốc: tự vẽ bằng hình đơn giản (nét, khối, màu sắc đặc trưng).
- Toàn bộ chữ hiển thị trong game là TIẾNG ANH (tên chiêu, nút, thông báo). Trả lời người dùng vẫn bằng tiếng Việt.

## Nhân vật (ưu tiên nhân vật ít phổ biến trước)
Dữ liệu nằm trong src/characters.js, cách vẽ trong src/sticknodes.js (render.js chỉ gọi sang và có tư thế đứng cho màn chọn). Chọn nhân vật ở màn đầu trước mỗi trận.
Trước khi đề xuất hay làm (hoặc làm lại) một nhân vật: đọc kỹ trang wiki của nhân vật đó VÀ trang wiki của Stand của họ
(JoJo Wiki jojowiki.com, thêm Fandom nếu cần): ngoại hình, tính cách, lối đánh trong truyện, năng lực Stand, các trận đấu đã có.
Chiêu và lối đánh phải bám theo những gì nhân vật và Stand thật sự làm trong truyện; khi đề xuất thì nói rõ chiêu nào lấy từ cảnh nào, chiêu nào là tự sáng tạo thêm.
Phải báo trước chiêu và ngoại hình định làm, chờ người dùng đồng ý rồi mới viết code.

Cách vẽ: kiểu Stick Nodes trên khung ragdoll: màu phẳng, không viền, tay chân thon dần, tay chân phía sau tô tối hơn, thân ngực nở eo thon. KHÔNG vẽ mắt mũi, nhưng quần áo và tóc phải đẹp.
Ngoại hình theo hình gốc (manga/anime, tìm nhiều ảnh chứ không chỉ wiki), tự vẽ lại bằng khối màu. Bản thiết kế: design/sticknodes.html.
Stand vẽ cùng phong cách, cỡ ngang người dùng (không to hơn nhiều). Dấu tam giác màu trên đầu cho biết người chơi XANH/ĐỎ.

Quy tắc Stand:
- Stand cận chiến (ví dụ Kraft Work, Star Platinum): Stand đứng chắn trước mặt và ra đánh, đỡ đòn thay người dùng. Lúc đỡ, Stand đứng sát người dùng.
- Stand tầm xa/đặc biệt (ví dụ Planet Waves): người dùng tự đánh, tự đỡ; Stand chỉ hiện sau lưng khi tung chiêu đặc biệt.
- Stand bám người (Mandom) vẽ đè lên người dùng; Stand mặc trên người (Oasis) vẽ chung với người dùng. Cả hai: người dùng tự đánh, tự đỡ.
- Đánh trúng Stand đang hiện ra thì người dùng mất máu như trúng người (Mandom, Oasis không có thân riêng).
- Đang đỡ (mọi nhân vật): đòn thường còn 30% sát thương, chiêu đặc biệt còn 50%. Đỡ chiêu thì bị đẩy lùi 60% lực (đòn thường 30%).
- Thanh Guard (số liệu đầu src/Fighter.js): Stand cận chiến 120, người tự đỡ 100. Mỗi cú bị đỡ trừ guard = sát thương gốc ×1,5 (đòn thường) / ×2 (chiêu).
  Thôi đỡ và không bị đánh 1 giây thì hồi: Stand cận chiến 20/giây, người tự đỡ 30/giây. Thanh mảnh dưới chân nhân vật, chỉ hiện khi đang đỡ hoặc guard chưa đầy.
  Hết guard: GUARD BREAK. Người tự đỡ choáng 0,8 giây; Stand cận chiến bị đánh bật lùi, người dùng choáng 0,6 giây và không đỡ được 1 giây. Hết vỡ thế thì guard về 50%.
- Perfect Guard: thế đỡ THỰC SỰ bật lên (sau thời gian giữ joystick xuống, không tính lúc bắt đầu đẩy) trong 150ms trước khi trúng đòn:
  0 sát thương, không trừ guard, không bị đẩy; đòn cận chiến thì kẻ đánh bị khựng 0,4 giây. Hiện chữ PERFECT!.
- Thả đỡ phải chờ 0,15 giây mới đánh được.
- Iframe chống stun lock: bị đánh văng (ngã ragdoll) thì tới lúc đứng dậy + 0,3 giây miễn hẳn mọi đòn: không mất máu, không bị văng, choáng
  hay túm (Meteor Grip). Không nhấp nháy hay hiện dấu hiệu gì (người dùng chọn).
- Kinetic Guard của Sale là thế thủ riêng của chiêu, KHÔNG phải đỡ thường: tính trước thanh Guard, không trừ guard, không có Perfect.
  Kẻ đang iframe mà đánh vào Kinetic Guard vẫn bị ghim (iframe chỉ chống bị đánh, không chống tự lao vào bẫy).
- Máy: guard dưới 30% thì thôi đỡ, lùi ra; khoảng 20% số lần đỡ thì canh nhịp để ăn Perfect.

- Viviano Westwood (Stone Ocean) — Stand Planet Waves (không cận chiến): kéo thiên thạch từ vũ trụ về phía chính Westwood (như truyện);
  thiên thạch lượn từ trời phía bên kia đối thủ, đi qua người đối thủ rồi lao về Westwood và tan biến trước khi chạm hắn (miễn nhiễm thiên thạch). Đối thủ đứng chắn giữa đường thì lãnh đòn, tránh khỏi đường bay thì né được.
  Ngoại hình: to vai, tóc húi cua, mặt vuông, áo sơ mi xanh nhạt tay ngắn có phù hiệu vai, ống tay xanh navy, thắt lưng khóa vàng, quần navy, bốt đen cao.
  Planet Waves: người cao cơ bắp đỏ cam lộ thớ cơ, đầu nhỏ có ống động mạch vàng, đệm vàng ở vai, khuỷu, gối, cổ chân; khi gọi thiên thạch thì một tay chỉ lên trời và ngửa đầu nhìn lên trời. Chỉ hiện khi gọi thiên thạch.
  Lối đánh: vật túm, khóa mục tiêu lại bằng tay.
  Chiêu đặc biệt: Meteor Shower (6 viên xòe hình quạt quanh đối thủ, đi qua đối thủ gần như cùng lúc rồi chụm về Westwood),
  Meteor Grip (hai tay khóa cổ, túm qua cả Stand và thế đỡ, Planet Waves gọi 1 thiên thạch to gấp đôi lao về Westwood, xuyên qua người bị khóa),
  Sky Kick (đá hất đối thủ bay thẳng lên trời).
- Sale (Vento Aureo) — Stand Kraft Work (cận chiến): điều khiển động năng, ghim vật/người đứng yên giữa không trung và tích năng lượng.
  Ngoại hình: gầy, tóc cam dựng nhọn hai bên, vết đạn đỏ trên mắt trái, áo trắng dài không tay cổ chữ V sâu, băng tay và quần xanh lá đậm có sao vàng, giày nâu.
  Kraft Work: màu xanh lá như anime (người dùng chọn), giáp chia đốt bằng vạch sẫm, mào sọc trên đầu, gai ở đầu, vai, lưng, miệng nhe răng, mắt vàng.
  Chiêu đặc biệt (lấy từ trận Sale đấu Mista trên xe tải ở Capri):
  Pebble Trap (ném thấp 4 viên sỏi dẹt, khựng giữa trời 20 giây, xếp thành hàng thẳng chéo lên làm bậc thang; như cảnh ghim sỏi để leo lại lên xe.
  Sale bước lên được, nhảy từ dưới thì xuyên qua; đối thủ va vào như vật rắn, không đi qua được; chạm vào không mất máu. Đánh thường 2 cú vào một viên thì nó bay vào đối thủ),
  Tap Shot (Kraft Work gõ 4 cú nạp lực vào viên đạn rồi bắn, 18; như cảnh bắn trúng bụng Mista; Sale bị đánh lúc đang gõ thì đạn rơi),
  Kinetic Guard (thủ thế 0,8 giây: đạn/thiên thạch chạm vào thì bị ghim 10 giây và thành của Sale, nạp sẵn 1 nấc; như cảnh đạn khựng ở hộp sọ, há miệng đón đạn.
  Đánh cận chiến, đá hay vồ vào thì Sale chỉ chịu 20%, kẻ đánh bị ghim 4 giây; như Mista dính vào tay nắm cửa xe tải).
  Cơ chế riêng: đòn thường trúng đạn/thiên thạch thì ghim nó lại 10 giây; mỗi cú đấm chỉ tác động một viên gần nắm đấm nhất;
  đánh thêm 3 cú nạp lực (mỗi cú +4 sát thương, tối đa 28) thì nó bay vào đối thủ.
  Mọi vật bị ghim hết thời gian thì mất hết động năng, rơi xuống (rơi trúng người: sát thương nhỏ). Người bị ghim: trúng đủ 3 phát thì văng theo hướng phát cuối.
  Thiên thạch đã nạp lực gây sát thương được cho cả Westwood (ngoại lệ của miễn nhiễm). Số liệu: pinShots, kineticGuard trong characters.js.
- Ringo Roadagain (Steel Ball Run) — Stand Mandom: quay ngược thời gian đúng 6 giây.
  Ngoại hình: tóc bạc vuốt ngược, ria dài mảnh, râu cằm hình đầu lâu, áo trắng cổ dựng cao mở tới thắt lưng, tay áo bồng, găng xám hở ngón, đồng hồ vàng, đai đạn vàng khóa hồng, bao súng, gấu quần loe có đinh tán.
  Mandom: đầu bầu dục tím hồng gắn hạt vàng nối hình thoi, tấm ghép đốt ôm vai, nẹp vai nhỏ ghép tấm dưới đầu, chỉ 2 xúc tu ngắn mảnh (một mọc từ đầu, một từ nẹp vai) bám sát người; trong trận CHỈ hiện khi tua thời gian (Six Second Rewind, Turn of the Watch).
  Lối đánh: tay súng (khẩu Colt). Đòn thường Quick Draw: bắn một phát nhanh (7), ngắm theo joystick.
  Mỗi lần tua thời gian Ringo làm động tác vặn đồng hồ: tay đeo đồng hồ gập ngang ngực, tay kia véo núm, đồng hồ vàng nhỏ có kim quay.
  Chiêu đặc biệt: Six Second Rewind (vặn đồng hồ 0,4 giây rồi tua CẢ TRẬN về 6 giây trước, gồm máu, vị trí, đạn của cả hai; chỉ chiêu đang cầm của Ringo không bị tua để khỏi tua mãi),
  Fair Duel (như cảnh đấu Gaucho: cúi chào, nhảy lùi 5 bước, rồi bắn liền 3 phát 9 sát thương; bị đánh trúng trước khi bắn xong thì mất các phát còn lại),
  Turn of the Watch (vặn đồng hồ đánh dấu thời điểm; trong 6 giây sau, giữ nút chiêu đủ 1 giây là vặn đồng hồ 0,25 giây rồi cả trận tua về lúc đánh dấu, không cần hồi chiêu;
  hết 6 giây chưa dùng thì Mandom tự tua. KHÔNG hiện dấu hiệu gì (như đồng hồ đếm ngược) để đối thủ khỏi biết).
- N'Doul (Stardust Crusaders) — Stand Geb: đã duyệt hình dạng, CHƯA duyệt chiêu.
  Ngoại hình: tóc đen dài vuốt ra sau, băng trán và băng tay vàng, khuyên tròn, râu cằm, khăn choàng xám, gi lê sọc đỏ đen, quần nâu nhạt, bốt quấn, gậy gỗ đầu cong.
  Geb: xúc tu nước mọc từ vũng nước, đầu là bàn tay 4 ngón vuốt sẫm.
- Secco (Vento Aureo) — Stand Oasis: đã duyệt hình dạng, CHƯA duyệt chiêu.
  Ngoại hình: dáng khom, bộ đồ kaki kín người, chỉ khâu đỏ, chỉ xanh lục trên mặt, chỉ hở khe mắt và khe ngực.
  Bản thiết kế: design/sticknodes.html (bản cũ có viền: design/nhan-vat-moi.html).
- Chiêu tối thượng của từng nhân vật: chưa làm.

## Chế độ chơi
- 2 người cùng một điện thoại.
- Đấu với máy.

## Màn đấu (stage)
- Vẽ trong src/stages.js; chọn trong Settings → STAGE (ARIZONA / CLASSIC / RANDOM), lưu ở settings.js.
- Màn chỉ là nền trang trí, sàn phẳng ở FLOOR_Y, không có bục (để không lệch chiêu và AI).
- Nền tĩnh vẽ một lần thành texture; chuyển động chỉ vài vật nhỏ (mây, bụi) cho nhẹ.
- Arizona: sa mạc lúc hoàng hôn kiểu phần 7, tự thiết kế (không chép khung truyện nào).

## Công nghệ
- Phaser 3 + Matter.js, JavaScript, Vite.
- PWA chơi offline, deploy lên GitHub Pages.
- Đóng gói Android bằng Capacitor.

## Điều khiển và hiệu năng
- Điện thoại: mỗi người chỉ có 1 joystick và 1 nút chiêu, đặt ở góc dưới bên mình.
  - Joystick: kéo trái/phải để đi; giữ hướng lên khoảng 0,2-0,3 giây để nhảy; giữ hướng xuống khoảng 0,2-0,3 giây để đỡ đòn (guard), thả ra là hết guard.
  - Joystick cũng định hướng đòn đánh (đòn thường, chiêu đấm, phát bắn của Ringo): đẩy hướng nào lúc ra đòn (thả nút với đòn thường, lúc chiêu tự tung với chiêu đặc biệt) thì đánh hướng đó; không đẩy thì tự nhắm đối thủ. Thiên thạch không ngắm được: luôn bay về Westwood qua người đối thủ.
    Nhấn nút chiêu trước rồi mới đẩy lên/xuống thì chỉ là ngắm (có mũi tên chỉ hướng), không nhảy hay đỡ.
  - Nút chiêu:
    - Chạm nhanh: đòn thường (basic attack).
    - Giữ đủ 1 giây (SPECIAL_HOLD_MS trong src/Controls.js): chiêu đặc biệt (special) tự tung ngay lúc thanh tích tụ đầy, không cần thả.
      Đã tung rồi mà vẫn giữ thì không ra thêm gì, phải thả ra bấm lại. Đang hồi chiêu thì giữ không tích tụ, giữ quá 1 giây rồi thả cũng không ra đòn thường.
      Đầy thanh mà đang choáng/bận/đỡ thì chiêu chờ, hết là tự tung nếu vẫn giữ nút. Mỗi lần dùng xong, một chiêu đặc biệt mới được chọn ngẫu nhiên trong bộ chiêu của nhân vật.
      Hồi chiêu 3,5 giây tính từ lúc tung chiêu (SPECIAL_COOLDOWN_MS trong src/Fighter.js); trong lúc hồi vẫn đánh thường được.
    - Chiêu tối thượng (ultimate): cũng giữ nút cho đầy thanh, nhưng chỉ dùng được khi đạt điều kiện đặc biệt để cân bằng (ví dụ gây đủ sát thương hoặc nhặt đủ vật phẩm). Điều kiện cụ thể chưa chốt.
      Khi đã đủ điều kiện, chiêu tối thượng xuất hiện sau khi dùng xong chiêu đặc biệt hiện tại (thay cho lần bốc chiêu ngẫu nhiên kế tiếp).
  - Không có nút đấm hay nút nhảy riêng. Nút to, trong suốt, hai người bấm cùng lúc không bị kẹt.
- Máy tính (bàn phím, tương ứng): người 1 A/D đi, W nhảy, S đỡ, F chiêu; người 2 mũi tên trái/phải đi, lên nhảy, xuống đỡ, L chiêu.
- Ragdoll mềm kiểu Supreme Duelist: lắc lư khi đi, trúng đòn thì lộn văng oặt người, đứng dậy thì cứng lại dần.
- Tay: đứng yên thì buông thõng thả lỏng; đang đi thì hai tay vươn về phía đi; chỉ giơ lên khi đánh hoặc tự đỡ. Người tự đánh thì mỗi cú chỉ một tay (luân phiên), tay kia buông thả.
- Hướng mặt: đang đi thì quay theo hướng đi (dừng đi 0,25 giây rồi mới quay lại); đứng yên/đỡ/tung chiêu thì quay về đối thủ; lúc đánh thì quay theo hướng đánh; đang ngắm súng thì theo hướng ngắm; đang nhảy hoặc bị đánh văng thì giữ hướng cũ. Máy cũng theo quy tắc này.
- Chạy mượt 60fps trên điện thoại tầm trung.
- Màn hình ngang.

## Quy tắc làm việc
- Làm từng giai đoạn.
- Hỏi trước khi thêm thư viện mới.
- Làm gì xong cũng phải cho người dùng xem kết quả trước (ảnh chụp trong game, mở bản chạy thử, hoặc bản thiết kế),
  chờ người dùng duyệt rồi mới chốt và commit. Người dùng chưa duyệt thì chưa commit; người dùng muốn sửa thì sửa rồi cho xem lại.
- Commit sau mỗi giai đoạn (sau khi người dùng đã duyệt).
- Cập nhật README.
