# Ringo Roadagain

Tách từ CLAUDE.md. Đổi chiêu, số liệu hay ngoại hình thì sửa ở đây và ở design/bo-chieu.md. Ghi chú wiki, ảnh gốc: design/ghi-chu/.

- Ringo Roadagain (Steel Ball Run) — Stand Mandom: quay ngược thời gian đúng 6 giây.
  Ngoại hình: tóc bạc vuốt chéo có mái rủ và vài sợi vểnh, ria dài mảnh, râu cằm hình đầu lâu, áo trắng cổ dựng cao mở tới thắt lưng, tay áo bồng, găng xám hở ngón, đồng hồ vàng, đai đạn vàng khóa hồng, bao súng, vạt da nâu sau hông, gấu quần loe có một hàng đinh tán vòng ngang.
  Mandom: đầu bầu dục tím hồng gắn hạt vàng nối hình thoi, tấm ghép đốt ôm vai, nẹp vai nhỏ ghép tấm dưới đầu, chỉ 2 xúc tu ngắn mảnh (một mọc từ đầu, một từ nẹp vai) bám sát người; trong trận CHỈ hiện khi tua thời gian (Six Second Rewind).
  Làm lại cả bộ chiêu 2026-12-23 (người dùng chốt từng điểm qua buổi hỏi đáp). Đã bỏ: Second Chance, Self Defense, Deadeye tự khoá, Quick Draw phân biệt gần xa. Bản cũ ở commit d202546.
  Lối đánh: kẻ thao túng thời gian, dám liều vì sai thì tua lại; súng là nguồn sát thương chính (nghiêng về, chưa chốt hẳn); bị áp sát là điểm yếu. Hiệu ứng gọn và nặng: ít màu, dồn vào khựng, khói bụi, lực văng.
  Súng theo khẩu Colt thật: ổ 6 viên chung cho mọi chiêu súng, bắn đơn phải kéo búa sau mỗi phát. Hết đạn thì tự nạp cả ổ 2,5 giây (dựng nòng đẩy 6 vỏ ra, chúc nòng nhét 6 viên), vẫn đi chậm được, bị đánh vẫn nạp tiếp.
  Bấm chiêu súng lúc hết đạn: CLICK!, không mất hồi chiêu (có tiếng "cạch": `dry` trong src/audio/bank.js). Số đạn hiện bằng ổ quay 6 lỗ cạnh ô chiêu (drawCylinder).
  Chỉ đòn mạnh cắt được lúc rút súng hay đang ngắm.
  Quick Draw (thường, 20, hồi 2 giây): bắn một tay như trong truyện, đi chậm lại khi bắn, làm khựng. Súng giật mạnh, đẩy Ringo lùi (người dùng chốt 2026-12-24).
  Fan the Hammer (7 mỗi viên, hồi 8 giây; từ cách bắn "fanning" của Colt thật): bắn hết ổ, viên nào cũng hất văng. Đang đẩy joystick về hướng nào thì bắn đúng hướng đó, không đẩy thì nòng nảy nhẹ; người bị đẩy lùi ít (người dùng chê bản cũ giật quá mạnh, 2026-12-24).
  True Man's World (30, hồi 8 giây; từ trận Gaucho: bị sượt vai rồi bắn trúng ngực): đứng chờ 1,5 giây, tay lơ lửng bên bao súng run nhẹ; bị đối thủ gây sát thương kiểu gì cũng kích hoạt (kể cả đạn và bị túm), mất đủ máu nhưng đứng vững, bắn trả tự nhắm. Bẫy map thì không.
  Deadeye (16 tới 45, hồi 10 giây; tự sáng tạo): đứng yên ngắm bằng joystick, thả joystick là bắn (người dùng chốt 2026-12-24, bỏ cách bấm lần nữa; kéo về giữa rồi thả thì ngắm tiếp), đủ 1,5 giây mới đau hết mức, quá 4 giây tự bắn, trượt thì hở 1 giây. KHÔNG có dấu hiệu nào cho đối thủ, họ tự thấy ngắm lâu là biết.
  Six Second Rewind (hồi 6 giây tính từ lúc tua xong, MENACING không rút): luôn đúng 6 giây, tua cả trận kể cả đạn trong ổ, bị đánh vẫn tua, chỉ chết mới cản được. Hết máu là thua.
  Tua bao nhiêu lần cũng được, nhưng không lùi quá mốc vừa tua về (người dùng chốt 2026-12-24): tua xong thì GameScene.playRewind bỏ hết lịch sử trước mốc đó. Cứ hồi xong là tua thì trận gần như không tiến lên.
  Cảnh tua: màn ngả đỏ, mặt đồng hồ vàng thật to, mỗi giây lùi lại kim giật ngược một nấc, cuối cùng dừng cứng và cả trận khựng.
  Khi vặn đồng hồ: tay đeo đồng hồ gập ngang ngực, tay kia véo núm.
  Lúc bị hạ gục (người dùng yêu cầu 2026-12-28): mấy tia sáng vàng từ trên trời xiên xuống Ringo là chính, dưới người có vũng sáng, quanh người thêm hào quang dịu, giữ tới hết trận. Không làm mảnh gỗ, dáng ngã hay cảnh nào khác. Màu: `deathAura` trong src/moves/ringo.js, vẽ: Fighter.drawDeathAura, `skyRays` (src/aura.js).

Máy cầm Ringo (2026-12-24, người dùng yêu cầu dùng rewind đúng cách; mã: worthRewind, ringoPlan trong src/moves/ringo.js):
- Tua: chấm thế trận lúc này (máu hơn kém, đạn trong ổ, đối thủ có sẵn dừng thời gian không, mình có đang bị đánh không) rồi so với mốc sẽ tua về; chỉ tua khi lời rõ (32 điểm, dưới 33% máu thì 15).
  Mốc tốt hơn sắp tới lượt thì đợi; mốc mà nửa giây sau lại ăn đòn thì tính luôn đòn đó; đối thủ chỉ còn hai phát là chết thì không tua. Vừa tua xong: lùi ra ngay, 3,5 giây né gần như chắc chắn.
- Bắn trượt (người dùng yêu cầu 2026-12-29): trượt phát nào cũng làm máy muốn tua hơn (20 điểm một phát, tối đa 60: `MISS`, `MISS_MAX`). Cả trận máy không tua quá 10 lần (`REWIND_MAX`); đây chỉ là cách đánh của máy, người chơi không bị giới hạn.
- Fan the Hammer chỉ để giết nốt hay hất kẻ áp sát (Sale thì chỉ lúc choáng). Tap Shot của Sale: nhảy né ngay trước lúc bắn (mọi nhân vật do máy cầm).
- Deadeye (người dùng yêu cầu 2026-12-26): đối thủ đang tung chiêu tầm xa thì bắn ngay, mới sẵn chiêu tầm xa thì ngắm 0,6 giây là bắn dần, không đợi họ lại gần; họ đang tung thì không bắt đầu ngắm (farThreat trong src/aisense.js).
- Quick Draw 16 lên 20 (người dùng bảo tăng sức). Nạp đạn giữ 3 giây: thử 2 và 2,5 giây thì gặp Sale lại thua nhiều hơn (nhiều đạn hơn cho hắn trả lại).
- Máy đấu máy trên CLASSIC, 40 trận mỗi cặp: Jotaro 16 – 23 – 1, Sale 11 – 29, Westwood 29 – 11 (lượt đo trước cùng số: 10 – 20, 16 – 14).

## Máy: tính cách (2026-12-26)
Điềm tĩnh, trọng đấu tay đôi công bằng: ít đổi ý, ít chạy né, súng sẵn là bắn, dám đứng nhận đòn để bắn trả (True Man's World tung nhiều hơn trước).
Số: `temper` trong khối `ai` (EASY, NORMAL, HARD), `habits` (EXPERT) ở src/moves/ringo.js.
