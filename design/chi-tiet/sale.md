# Sale

Tách từ CLAUDE.md. Đổi chiêu, số liệu hay ngoại hình thì sửa ở đây và ở design/bo-chieu.md. Ghi chú wiki, ảnh gốc: design/ghi-chu/.

- Sale (Vento Aureo) — Stand Kraft Work (cận chiến): điều khiển động năng, ghim vật/người đứng yên giữa không trung và tích năng lượng.
  Ngoại hình: gầy, tóc cam dựng nhọn hai bên, KHÔNG vẽ vết đạn (người dùng chọn), áo trắng dài không tay cổ chữ V sâu, hai bên eo khoét, vạt trơn không sao, băng tay và quần xanh lá đậm có sao vàng, giày nâu.
  Kraft Work: màu xanh lá như anime (người dùng chọn), giáp chia đốt bằng vạch sẫm, mào sọc trên đầu, gai ở đầu, vai, lưng, mặt nạ xanh xám, miệng nhe răng, mắt đỏ hồng như anime.
  Lối chơi (người dùng chốt 2026-12-23, làm lại từ đầu qua phỏng vấn): kẻ phản đòn, áp sát. Sát thương chính từ vật bắt được rồi trả lại, đấm để giữ khoảng cách. Sợ kẻ cận chiến mạnh và bị dồn nhiều đòn (Stand này không thắng bằng sức mạnh, người dùng chọn dù wiki ghi Power A).
  Gặp nhân vật không có vật bay thì yếu đi, người dùng chấp nhận. Hiệu ứng: lúc ghim, lúc gõ im lìm; lúc thả, lúc trúng mới bùng nổ, nặng và gọn. Code: src/moves/sale.js, Fighter.js và GameScene.js chỉ móc vào.
  Luật ghim: vật bị ghim đứng giữa trời 10 giây; hết giờ thì vật đã gõ tự bắn đi như lúc Release, chưa gõ thì rơi (người dùng chốt 2026-12-26; đá Rubble Lock luôn rơi). Đối thủ chỉ thấy nó xanh lên, KHÔNG thấy lực đã tích hay hướng sẽ bay. Chỉ Release hoặc hết giờ mới làm vật bay đi (đấm vào không bay).
  Gõ đầy thì trả đúng sát thương gốc, không bao giờ hơn; gõ dở thì yếu hơn theo tỉ lệ; chưa gõ thì rơi (phải có ít nhất một cú tay chạm hẳn vào vật mới tính là đã gõ). Bay theo hướng tới đối thủ ở cú gõ cuối; đã đấm chỉnh hướng thì giữ hướng đấm.
  Nội tại 1, tự gõ: đứng cách vật dưới 180 thì Kraft Work gõ nhẹ, 1 giây là đầy, đầy vật này mới sang vật kia. Không tự bắn. Sale bị đánh thì vật vẫn giữ lực, quay lại gõ tiếp đúng vật đó (nếu còn trong tầm).
  Nội tại 2, thân chặn đạn (cảnh viên đạn dừng ở hộp sọ): vật bay trúng người Sale thì bớt 30% sát thương và bị ghim ngay đó, Sale vẫn bị đẩy lùi, hất văng. Luôn có tác dụng (người dùng chấp nhận Ringo bị khắc).
  Chiêu thường Kinetic Punch (10, hồi 2,4 giây): đấm thẳng, gọn, gần như không lấy đà, khựng cứng ở điểm chạm (người dùng chọn 2026-12-23, thay bản vặn mình lấy đà). Đấm theo hướng ngắm, không tự nhắm, một cú một tác dụng (atk.spent), tầm khoảng 180.
  Trúng người: hất văng. Trúng vật bay (cả thiên thạch khổng lồ, nếu canh đúng lúc): ghim. Trúng vật đang ghim: tính một cú gõ và đổi hướng bay. Trúng đất, tường, bục (tầm 200): đặt bẫy vô hình 4 giây, tối đa 1 bẫy.
  Bẫy: đối thủ chạm phần nào (một bàn chân, một bàn tay hoặc đầu) thì chỉ đúng phần đó bị ghim cứng 2 giây (LOCKED!), như bàn tay Mista dính vào tay nắm xe tải mà cả người vẫn vùng vẫy: vẫn đánh được, không nhảy, không quay người; bị đánh văng cũng không rời ra. Mỗi bẫy bắt một phần rồi hết.
  Đấm ngang mà có vách thấp bên cạnh thì bẫy nằm trên vách, trừ khi đối thủ đang ở ngay phía đó.
  Ô 1 Kinetic Barrage (30 trong 2 giây, hồi 8 giây; tự thêm): hình theo video mẫu người dùng chọn (design/ghi-chu/dam-lien-hoan.md, mã src/barrage.js). Trúng thì đối thủ choáng tại chỗ, không đi, nhảy hay ra đòn được; KHÔNG kéo hay đẩy họ (người dùng chốt 2026-12-24); cú cuối hất văng. Đang đấm thì đẩy joystick để xoay hướng loạt đấm (người dùng yêu cầu 2026-12-24; TUNE.barrage.turn, 400 độ mỗi giây), quay ra sau được, cú cuối đã co tay thì chốt hướng. Sale đứng tấn, chỉ tay về phía đấm. Sale đi chậm. Chặn mọi vật bay ở phía đang đấm, từ sau lưng thì vẫn trúng người (người dùng yêu cầu 2026-12-24), gõ nhanh vật đang ghim (không làm nó bay). Chỉ đòn mạnh cắt được, đòn nhẹ chỉ mất máu.
  Ô 2 Release (hồi 1 giây; tự thêm phần thả cả map): Kraft Work hiện SAU LƯNG Sale, giơ tay búng một cái, mọi vật đang ghim trên cả map cùng bay. Đang choáng (kể cả choáng sau khi Ringo tua), khựng, bị đánh bay hay bị khoá vẫn dùng được, bấm đúng lúc cả trận khựng cũng nhận (lúc đó vẫn đổi sang ô này được). Không có gì để thả: NOTHING LOCKED, không mất hồi chiêu.
  Ô 3 Tap Shot (50, hồi 15 giây; cảnh gõ rồi bắn trúng bụng Mista): đứng yên gõ nhẹ 3 giây KHÔNG hiệu ứng gì, rồi đạn nổ và bay rất nhanh. Tự nhắm, chốt hướng đúng lúc bắn (ngoại lệ của luật không tự nhắm, người dùng chọn). Bị đánh giữa chừng thì viên đạn vẫn đứng đó giữ lực, Release thả được.
  Ô 4 Rubble Lock (12 mỗi viên, hồi 8 giây; từ cảnh ghim sỏi, phần đấm đất là tự thêm): đấm đất, 8 mảnh đá vỡ bật lên, khựng giữa trời ở chỗ ngẫu nhiên, độ cao ngẫu nhiên quanh Sale; cỡ to nhỏ ngẫu nhiên, hình mảnh vỡ góc cạnh, không tròn (người dùng chốt 2026-12-24). Cỡ nào cũng cùng sát thương. Cả hai người đi xuyên qua đá (người dùng chốt 2026-12-24), vật bay của ai cũng bay xuyên qua, đá không chặn gì nữa (người dùng yêu cầu 2026-12-26). Không gõ được; Release hay hết 20 giây thì rơi, chạm vào đâu trên người đối thủ cũng gây sát thương, kể cả viên ngang chân (người dùng chốt 2026-12-24); không bao giờ trúng Sale.
  Đã bỏ: Pebble Throw (bậc thang sỏi), Kinetic Field, nội tại tự bắn, đấm vào vật ghim là bắn. Người dùng không thích các ý: khoá cả người đứng yên, khoá hẹn giờ, tự khoá mình giữa trời.
  Màu khoá: thứ gì bị khoá thì CHÍNH NÓ chuyển xanh lá và có viền xanh ôm sát, không vẽ vòng tròn hay khung quanh. Dính bẫy thì chỉ xanh đúng bàn tay, bàn chân hay đầu bị ghim (tinted trong draw.js).
  Thiên thạch bị thả trả gây sát thương được cho cả Westwood gọi ra nó. Số liệu: khối TUNE đầu src/moves/sale.js.

Người dùng yêu cầu 2026-12-26:
- Vật gõ đầy thì mỗi vật gây ít nhất 20 (TUNE.tap.min). Đá Rubble Lock không gõ được nên vẫn 12.
- Máy cầm Sale dùng Tap Shot, mọi mức khó (tapStance trong moves/sale.js): đối thủ bị ghim thì lùi tới 360 rồi gõ, hết giờ lùi thì từ 225 cũng gõ, chừa đủ thời gian gõ xong trước khi họ thoát. Không bị ghim: chỉ gõ khi họ ở xa hơn 620 (tay súng 380).
  Đang gõ thì Sale bị giữ chân theo luật chiêu nên không lùi được; bị đánh ngắt thì đứng phía bên kia viên đạn, trong tầm gõ.

## Máy: tính cách (2026-12-26)
Cẩn thận, tính toán: né nhiều, nhử lâu, chờ thời. Đứng dưới đá Rubble Lock nhử tối đa 3,5 giây rồi tự đi tới (trước đó hai Sale đứng chờ nhau mãi).
Số: `temper` trong khối `ai` (EASY, NORMAL, HARD), `habits` (EXPERT) ở src/moves/sale.js.

## Máy: Kinetic Barrage (sửa 2026-12-27)
Cách dưới 190 là chọn rồi tự bước vào cho vừa tầm (trước là 135): đấu với máy cũ thắng 32 lên 41%. Đã thử mà không hơn: bỏ bẫy, chỉ đặt bẫy khi họ chạy tới, lùi xa hơn mới gõ Tap Shot (đều yếu đi), ra đòn dày hơn (gộp vào không thêm gì).

## Bộ chiêu mới (hỏi đáp 3 vòng với người dùng 2026-12-29, viết mã xong cùng ngày, chờ người dùng duyệt)
Chỗ nào ở trên nói khác thì theo phần này. Lối chơi chính: ghim người, đặt bẫy. Vẫn sợ Stand cận chiến mạnh, muốn thắng họ khoảng 30%. Hình giữ nguyên.

| Ô | Bấm | Giữ |
|---|---|---|
| thường | Kinetic Punch, giữ nguyên | |
| 1 | Kinetic Barrage, giữ nguyên | |
| 2 | Dead Stop | Release (hồi 1 giây) |
| 3 | Tap Shot, bấm lần nữa thì bắn | |
| 4 | Loose Stones, bấm lần nữa thì ghim đá | Rubble Lock, giữ nguyên (hồi 8 giây) |

- **Bẫy:** tối đa 3 cái, sống 10 giây, ghim 2,5 giây (trước: 1 cái, 4 giây, 4 giây). Vừa thoát mà chạm bẫy khác thì dính ngay. Vẫn vô hình.
- **Vật bị ghim** giữa trời đứng 20 giây (trước: 10), mọi loại vật, kể cả đạn Tap Shot và Loose Stones; hết giờ thì như cũ: đã gõ thì bay, chưa gõ thì rơi.
- **Dead Stop** (tự thêm, dựa cảnh chặn đạn ở hộp sọ): thủ thế 1,5 giây, hồi 12 giây, hồi TÁCH với Release (ngoại lệ của luật hồi chung ô). Người dùng đổi 2026-12-29: bấm là Dead Stop, giữ là Release; đang choáng cũng phải GIỮ mới ra Release.
  Đỡ được: đòn đơn, đấm liên hoàn (cả loạt dừng), Erase của The Hand, xe máy của Josuke, vật bay kể cả thiên thạch khổng lồ (bị ghim, Sale không mất máu). Không đỡ: túm, vụ nổ, đòn từ sau lưng.
  Đỡ đòn tay thì tay của người dùng Stand bị ghim tại chỗ họ đứng 2,5 giây; họ không mất máu.
- **Tap Shot:** đứng gõ, đầy sau 2,5 giây. Bấm lần nữa lúc đang gõ thì bắn sớm, sát thương theo tỉ lệ (đầy là 50). Gõ xong không tự bắn: đạn treo tại chỗ, Sale đi lại được, bấm lần nữa hay Release thì bay, để 20 giây thì tự bắn.
  Bay về chỗ đối thủ đứng ở cú gõ cuối. Hồi 15 giây tính từ lúc bắt đầu gõ.
- **Loose Stones** (truyện: ném sỏi rồi khựng lại): ném 3 viên xoè ra, trúng thẳng thì cả ba cộng lại 20. Bấm lần nữa thì cả ba bị ghim giữa trời; gõ đầy thì mỗi viên 20. Đối thủ đi xuyên qua, không phá được. Hồi 6 giây tính từ lúc ném. Số đá treo không giới hạn (`stones.max` 99).
- Kinetic Punch 10, Kinetic Barrage 30, đá Rubble Lock 12: giữ, làm xong đo lại rồi mới chỉnh.
- **Tư thế** (người dùng chốt 2026-12-29), phác thảo: design/phac-thao-sale.html (đã duyệt).
  Tap Shot lúc bấm bắn: giống Release, Kraft Work sau lưng búng tay. Loose Stones: đá nhỏ như viên sỏi (bán kính khoảng 8, nhỏ hơn đá Rubble Lock 13 tới 30), Sale ném, KHÔNG vẽ ngón tay; lúc ghim thì Kraft Work chỉ hiện sau lưng.
- **Máy:** Dead Stop khi họ đang lấy đà trong tầm 220 hay vật từ 15 sát thương đang lao tới. Loose Stones khi cách 190 tới 620, đá sắp rơi hay đã qua mặt họ thì ghim lại. Đối thủ đang bị ghim: gõ Tap Shot tới lúc họ sắp thoát rồi bắn sớm. Đang gõ mà họ áp sát (dưới 200, tính cả đà chạy) thì bắn ngay (người dùng yêu cầu 2026-12-29).
  Đang choáng mà có vật đang ghim sẽ bay trúng đối thủ thì giữ Release (người dùng yêu cầu 2026-12-29; `panic`, `wouldHit` trong moves/sale.js), tự đổi sang ô 2 nếu cần. Đỡ đạn bằng nắm đấm: chung cho mọi máy, src/comparry.js.
- **Đã test 2026-12-29.** Dead Stop chặn đủ mọi đòn từ trước mặt của 9 nhân vật, trừ túm, vụ nổ. Chiêu bắn nhiều phát thì chặn hết các phát của chiêu đó (người dùng chọn 2026-12-29): vật bay mang `castEnd` (giờ bắn phát cuối), Sale giơ tay chờ tới đó, chỉ chặn đồ của đúng người đang bắn; họ bị cắt ngang thì Sale thôi chờ. Chiêu mới bắn nhiều phát thì phải khai `castEnd`. Đang bị dừng thời gian thì không chặn (Donut trúng đủ).
  Tỉ lệ thắng, máy đấu máy cùng mức, 9 map, 288 trận mỗi mức (sai số khoảng 6 điểm): NORMAL 50, EXPERT 55 (EASY 43, HARD 59: đo trước khi Dead Stop chặn trọn loạt đạn). EXPERT gặp Stand cận chiến mạnh: Jotaro 33, DIO 31, Josuke 44.
