# Nhân vật, chiêu, máy: luật chung

Tách từ CLAUDE.md 2026-12-27. Có luật mới thuộc loại việc này thì ghi vào đây.

## Trước khi làm
MỖI NHÂN VẬT MỘT FILE src/moves/<tên>.js: khối TUNE (số liệu cân bằng) ở đầu, mã chiêu ở giữa, khai báo nhân vật (tên, Stand, hình, chiêu) ở cuối; src/characters.js chỉ là danh sách. Cách viết TUNE và trang chỉnh số: xem design/chi-tiet/chinh-so.md. Hình vẽ trong src/figures/ (core.js bộ vẽ chung, stick/ từng nhân vật, props.js khung vẽ đồ vật, index.js danh sách; sticknodes.js là cửa vào, render.js có tư thế đứng cho màn chọn). Chọn nhân vật ở màn đầu trước mỗi trận.
Trước khi đề xuất hay làm (hoặc làm lại) một nhân vật: đọc kỹ trang wiki của nhân vật đó VÀ trang wiki của Stand của họ, xem cả trang Gallery của hai bên
(JoJo Wiki jojowiki.com, thêm Fandom nếu cần): ngoại hình, tính cách, lối đánh trong truyện, năng lực Stand, các trận đấu đã có.
Chiêu và lối đánh phải bám theo những gì nhân vật và Stand thật sự làm trong truyện; khi đề xuất thì nói rõ chiêu nào lấy từ cảnh nào, chiêu nào là tự sáng tạo thêm.
LÀM CHIÊU NÀO CŨNG PHẢI GỬI PHÁC THẢO TRƯỚC (người dùng chốt 2026-12-29): kể cả chiêu làm lại của nhân vật cũ. Vẽ từng bước của chiêu (lấy đà, ra đòn, thu về, mỗi lần bấm thêm) bằng đúng hình của người và Stand, mẫu: design/phac-thao-sale.js. Người dùng duyệt phác thảo rồi mới viết mã.
Phải báo trước chiêu, tư thế ra chiêu, ngoại hình và dáng tạo dáng (người và Stand) định làm, chờ người dùng đồng ý rồi mới viết code.

## Danh sách nhân vật và cách thêm người mới, viết máy
Chi tiết từng nhân vật (ngoại hình, lối chơi, chiêu, số liệu, điều người dùng đã chọn) nằm ở file riêng. BẮT BUỘC đọc file đó TRƯỚC khi vẽ, sửa chiêu, sửa máy (ComAI) hay cân bằng có dính tới nhân vật:
- Viviano Westwood (Stone Ocean), Stand Planet Waves, không cận chiến, lính gác vật lộn: túm quăng, khoá, đá hất vào đường bay thiên thạch: design/chi-tiet/westwood.md
- Sale (Vento Aureo), Stand Kraft Work, cận chiến, kẻ phản đòn: bắt vật bay, gõ nạp lực, búng tay thả đồng loạt, đặt bẫy: design/chi-tiet/sale.md
- Ringo Roadagain (Steel Ball Run), Stand Mandom, tay súng Colt 6 viên, dám liều rồi tua lại 6 giây: design/chi-tiet/ringo.md
- Jotaro Kujo (Phần 3), Stand Star Platinum, cận chiến, áp sát dồn đòn, dừng thời gian (src/timestop.js, dùng chung với DIO): design/chi-tiet/jotaro.md
- DIO (Phần 3), Stand The World, cận chiến, dịch chuyển, ném dao, dừng thời gian: design/chi-tiet/dio.md
- Josuke Higashikata (Phần 4), Stand Crazy Diamond, cận chiến, đặt bẫy: dựng tường nhốt đối thủ, vẩy máu rồi bắn tim kính, lái xe máy: design/chi-tiet/josuke.md
- Giorno Giovanna (Phần 5), Stand Gold Experience, cận chiến, sinh vật dội đòn, tách hồn (ô 4: bấm là Sensory Overload, giữ là Self Heal): design/chi-tiet/giorno.md
- Okuyasu Nijimura (Phần 4), Stand The Hand, cận chiến, ít đòn nhưng rất nặng: quẹt mất tay chân, đất, bục; kéo đối thủ lại hay tự dịch chuyển (ô 3: bấm là Space Pull, giữ là Teleport): design/chi-tiet/okuyasu.md
- Enrico Pucci (Phần 6), Stand Whitesnake rồi C-MOON (đổi hẳn giữa trận), cận chiến, giật đĩa làm đối thủ mất Stand hay mất chiêu, phản đòn, lái Stand từ xa: design/chi-tiet/pucci.md
  Nhân vật mới có chiêu không cần Stand phải thêm một dòng vào bảng `BARE` (src/discs.js), để lúc bị Whitesnake lấy đĩa Stand vẫn dùng được chiêu đó.
  Nhân vật mới phải thêm một dòng vào bảng `NEED` (src/limbs.js): chiêu nào cần tay, cần chân. Đòn chân thì đánh dấu `legs: true` khi gọi applyHit để không bị yếu đi lúc mất tay.
- LÀM NHÂN VẬT THÌ LÀM LUÔN DÁNG (người dùng chốt 2026-12-27): dáng của người và Stand (hiện lúc đứng yên 3 giây và lúc thắng trận) làm cùng lượt với hình và chiêu, chưa có dáng thì chưa tính là xong nhân vật.
  Tìm ảnh dáng ngay lúc đọc wiki, báo dáng định làm (kèm ảnh gốc) cùng lúc báo chiêu và ngoại hình. Được duyệt rồi thì thêm một dòng vào bảng `POSES` (src/idlepose.js), ghi nguồn ảnh vào design/ghi-chu/tao-dang.md, xem hình ở design/thu-tao-dang.html?who=<id>, đặt cạnh ảnh gốc mà soát.
- ĐỂ Ý TƯ THẾ RA CHIÊU (người dùng chốt 2026-12-27): mỗi chiêu, kể cả đánh thường, phải có tư thế riêng cho CẢ người LẪN Stand, đúng kiểu của họ trong truyện (đứng ra sao, tay chân đặt đâu, ngả người thế nào, Stand ở đâu so với người), ở cả ba phần lấy đà, ra đòn, thu về. Không để người đứng đơ khi Stand đánh, không mượn dáng của nhân vật khác.
  Lúc đọc wiki thì tìm luôn ảnh ra đòn của người và Stand, ghi vào design/ghi-chu/<tên>.md; báo chiêu thì báo kèm tư thế ra chiêu, nói rõ theo ảnh nào, chiêu nào không có ảnh thì ghi là tự thêm. Làm xong đặt cạnh ảnh gốc mà soát.
- Thêm nhân vật mới thì tạo design/chi-tiet/<tên>.md và thêm một dòng vào danh sách trên, không viết chi tiết vào CLAUDE.md.
  Mã thì tạo src/moves/<tên>.js theo mẫu moves/ringo.js (TUNE, chiêu, khai báo có tune: TUNE, export default) rồi thêm một dòng vào src/characters.js.
  Máy (người dùng yêu cầu 2026-12-26): thêm nhân vật mới KHÔNG được sửa ComAI.js, aisense.js, comsharp.js hay máy của nhân vật cũ. Khai khối `ai` trong file của nhân vật mới: phần A máy cầm họ đánh thế nào, phần B người khác phải dè chừng họ ra sao, phần C đồ của họ trên map (nghĩa từng mục ở đầu src/aisense.js). Máy của một nhân vật cũng không hỏi tên hay chiêu riêng của nhân vật khác; thiếu mục thì thêm mục chung mới vào aisense.js.
  Máy phải tự đổi theo TUNE (người dùng yêu cầu 2026-12-28): khai `MARK`, `gauge`, bọc bài đánh bằng `weigh` theo mẫu moves/jotaro.js; mỗi lựa chọn có `key`, ô nào cũng qua `can`, đòn nối thì `must`. Luật tính: chinh-so.md.
  Chiêu bắn nhiều phát cách nhau: mỗi vật bay khai `castEnd` (giờ bắn phát cuối) để Dead Stop của Sale chặn trọn loạt.
  Đỡ vật bay (người dùng yêu cầu 2026-12-29, chung cho mọi máy): đấm liên hoàn đánh bật được vật bay thì khai `blocks: true` ở chiêu; có súng hay dao thì khai `ai.muzzle` để máy khác biết sắp bắn. Phần còn lại src/comparry.js tự lo.
  Trước khi viết hay sửa máy của một nhân vật (người dùng chốt 2026-12-26): BẮT BUỘC xem bộ chiêu (design/bo-chieu.md, TUNE), cách dùng từng chiêu (tầm, lấy đà, hồi, chiêu nào nối chiêu nào, lúc nào có lời lúc nào hở) và tính cách, lối đánh trong truyện (design/chi-tiet/<tên>.md, design/ghi-chu/<tên>.md), rồi xây máy dựa trên đó: `plan` theo cách dùng chiêu, `temper` (EASY, NORMAL, HARD) và `habits` (EXPERT) theo tính cách. Ghi lại vào design/chi-tiet/<tên>.md: bài đánh của máy và nét tính cách nào dẫn tới nó. Mỗi chiêu máy phải có lúc dùng tới.

## Chiêu và cân bằng
- Hai chiêu chung một nút (bấm / giữ): mỗi chiêu một số hồi khác nhau, nhưng hồi chung cả ô (người dùng chốt 2026-12-27; cách làm ở dieu-khien.md).
- Làm chiêu hay bất cứ hành động nào cũng phải có animation rõ ràng, đủ ba phần: lấy đà, ra đòn, thu về. Không để đòn hay đạn hiện ra tức thì.
  Ví dụ Ringo bắn: với tay xuống bao súng, rút súng lên, rồi mới bắn, súng giật, tra súng lại. Làm xong thì chụp từng khung hình để kiểm tra.
- Cân bằng: KHÔNG ép mọi cặp về 50–50, nhân vật được khắc chế nhau. Một cặp lệch là chấp nhận được nếu:
  có lý do từ bộ chiêu (ví dụ tầm xa khắc kẻ chậm áp sát), bên yếu vẫn có cửa thắng (khoảng 30–70),
  và không nhân vật nào thắng hết hay thua hết mọi đối thủ. Máy đấu máy chỉ để phát hiện chỗ quá lệch; cảm giác khi người chơi thật mới quyết định.
