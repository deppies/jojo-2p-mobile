# Okuyasu Nijimura (Phần 4), Stand The Hand

Bộ chiêu và ngoại hình bàn với người dùng 2026-12-27 (4 vòng hỏi), đã duyệt. Hình đã duyệt 2026-12-27: src/figures/stick/okuyasu.js, ảnh xem design/anh/okuyasu.png, design/anh/okuyasu-erase.png. Mã chiêu viết xong 2026-12-27 (src/moves/okuyasu.js, src/limbs.js, src/cutrig.js, src/erased.js, phần Erase trong src/terrain.js), đã test 2026-12-27. Tư liệu wiki: design/ghi-chu/okuyasu.md.

## Người dùng đã chọn (vòng 1, 2026-12-27)
- Lối chơi: ít đòn nhưng rất nặng; quẹt trúng thì đau lớn, hụt thì hở lâu.
- Quẹt khoảng trống: có cả kéo đối thủ về phía mình lẫn tự dịch chuyển tới trước, chung một ô, một bên bấm một bên giữ nút.
- Quẹt trúng thẳng người: mất nhiều máu một lần, và mất tay hoặc chân.
- Xoá được: vật bay, mặt đất, bề mặt và đồ vật trên map.
- Đánh thường: một cú đấm nặng như ORA! của Jotaro (15 máu, hồi 2,5 giây).
- Điểm yếu: lấy đà lâu, thấy trước được (ban đầu bị đánh lúc đang vung thì mất chiêu, 2026-12-27 người dùng đổi: Erase KHÔNG phá được); và có thể tự hại mình vì kéo cả đồ về phía mình.
- Màu ngoại hình: theo anime.
- Chiêu tối thượng: người dùng đưa ý tưởng, đừng đề xuất.

## Người dùng đã chọn (vòng 2, 2026-12-27)
- Hai chiêu tách ô: một ô quẹt xoá nặng ở sát người; một ô kéo đối thủ (bấm) hoặc tự dịch chuyển (giữ), không gây sát thương.
- Quẹt trúng người: mất ngẫu nhiên một tay hoặc một chân, mất tới HẾT TRẬN.
- Mất tay: đòn yếu đi hoặc ra chậm hơn, Stand cũng mất tay theo chủ. Mất chân: chỉ lết hoặc nhảy lò cò, không chạy được.
- Quẹt xuống đất: để lại hố nông, phải trèo hoặc nhảy lên. Bục, đồ vật bị xoá và hố đều giữ tới hết trận.
- Xoá được cả đồ do đối thủ tạo ra (tường, xe của Josuke, ếch, rễ của Giorno). Xoá ếch, rễ thì vẫn bị dội đòn.
- Kéo nhầm: vật đang bay nằm trên đường quẹt lao vào Okuyasu, gây thêm 50% sát thương so với bình thường.
- Hai ô còn lại: đấm liên hoàn như các Stand cận chiến khác; giẫm liên hồi.

## Người dùng đã chọn (vòng 3, 2026-12-27)
- Mất tay chân không giới hạn, có thể mất cả bốn. Mất hai tay: không ra đòn được nữa. Mất hai chân: chỉ bò.
- Lấy lại được bằng Self Heal của Giorno, hoặc Ringo tua về trước lúc bị quẹt.
- Quẹt trúng ếch, rễ: Okuyasu bị dội đủ, mất máu và mất luôn tay hoặc chân; ếch, rễ còn nguyên.
- Super Fly: chỉ xoá được phần đất dưới cột; thân cột và các sàn trong cột không xoá được.
- Bục, đồ vật: chỉ mất đúng phần bàn tay quẹt qua, phần còn lại vẫn đứng được.
- Tầm kéo và dịch chuyển: khoảng 600.
- Kéo trúng: đối thủ khựng một nhịp ngắn, Okuyasu đánh tiếp được ngay.
- Chiêu giẫm: đấm đối thủ văng ra, họ ngã và nằm xuống đất, The Hand giẫm liên hồi rồi đá bay.

## Người dùng đã chọn (vòng 4, 2026-12-27)
- Mất hai tay: chiêu không cần tay vẫn dùng được (Boot Kick, dừng thời gian, Blink, phần giẫm của Okuyasu).
- Okuyasu mất tay PHẢI thì mất cả chiêu quẹt xoá lẫn chiêu kéo và dịch chuyển.
- Self Heal của Giorno mọc lại hết; bị ngắt giữa chừng thì cái nào mọc xong được giữ.
- Quẹt xoá: 50 máu, hồi 8 giây.
- Kéo và dịch chuyển bị vật đặc chặn lại, dừng ngay trước nó.
- Tự dịch chuyển: vật đang bay trên đường quẹt cũng lao vào mình, đau thêm 50%.
- Chiêu giẫm: đòn mạnh ngắt được.
- Các số còn lại: giao Claude đặt tạm, chơi thử rồi chỉnh.

## Bảng chiêu (người dùng duyệt 2026-12-27 sau khi sửa; tên và số còn tạm, chơi thử rồi chỉnh)
| Ô | Tên | Sát thương | Hồi | Làm gì |
|---|---|---|---|---|
| thường | Heavy Knuckle | 15 | 2,5 giây | như ORA! của Jotaro |
| 1 | Hand Rush | 45 trong 2 giây | 8 giây | đấm liên hoàn dùng chung |
| 1, giữ | Erase Rush | 10 cú mỗi cú 4: tổng 40, mất nhiều nhất một tay hoặc chân | 14 giây, chung ô 1 | tay phải quẹt xoá liên tục 1,2 giây |
| 2 | Erase | 50 + mất ngẫu nhiên một tay hoặc chân | 8 giây | lấy đà 1,5 giây (người dùng chốt), tầm khoảng 190, theo joystick; hụt thì hở 0,6 giây |
| 3, bấm | Space Pull | 0 | 8 giây | lấy đà 0,4 giây, tầm 600; đối thủ hiện ra cách khoảng 110, khựng 0,5 giây (người dùng chốt) |
| 3, giữ | Teleport | 0 | 6 giây, chung ô 3 | lấy đà 0,4 giây, đi tới 600 |
| 4 | Stomp Rush | đấm 10, giẫm 10 cú mỗi cú 2, đá 15: tổng 45 | 12 giây | Okuyasu đấm đối thủ bay ra, họ rơi xuống nằm đất, The Hand lao tới chỗ họ rồi giẫm khoảng 1,5 giây, đá bay |

- Mất một tay: sát thương đòn dùng tay giảm 30%. Mất một chân: nhảy lò cò, tốc độ còn khoảng một nửa, vẫn nhảy được. Mất hai chân: bò, khoảng một phần tư tốc độ, không nhảy, không dùng được đòn chân.
- Hố rộng khoảng 160, sâu khoảng 70; quẹt lại chỗ cũ không sâu thêm, không thành vực.
- Bục mất một đoạn khoảng 120.
- Hiệu ứng Erase đi theo tay (người dùng chốt): tay quẹt đến đâu, vệt mới hiện đến đấy, không hiện sẵn cả vệt. Lúc lấy đà chưa có vệt. Mã hình: `scrape(m, to)` với `to` là góc cánh tay lúc đó, tâm vệt đặt ở vai The Hand. Áp dụng cho mọi chiêu quẹt (Erase, Space Pull, Teleport).
- Tường Josuke bị quẹt thì mất cả bức, người đang bị nhốt bên trong vẫn dính đủ Erase (50 máu, mất tay hoặc chân; người dùng chốt) rồi được thả. Xe bị quẹt thì biến mất, không nổ, Josuke rơi xuống.
- Kéo rồi quẹt xoá KHÔNG chắc trúng: lấy đà 1,5 giây dài hơn khựng 0,5 giây.

## Luật trong mã (2026-12-27, đã test)
- Lúc lấy đà mọi cú quẹt đều đi chậm được (0,35 tốc độ), đang quẹt và đang thu tay thì đứng yên.
- Mọi chiêu quẹt (Erase, Erase Rush, Space Pull, Teleport): chỉ The Hand vung tay, Okuyasu KHÔNG giơ tay theo (người dùng chốt 2026-12-27); hai nắm đấm ghì ngang hông, thân vẫn ngả ra lấy đà rồi chúi tới (`okuHand`, `okuStance`). Dáng ghì tay là Claude tự thêm.
- Thứ tự Erase xét: tường của Josuke, vật bay, đất và bục, ếch và rễ của Giorno (dội lại thì dừng ở đây), rồi mới tới đối thủ.
- Erase không phá được (người dùng chốt 2026-12-27; hàm `erasing`): từ lúc lấy đà tới lúc quẹt vẫn mất máu nhưng không gì cắt được, không bị túm, bị Space Pull kéo đi vẫn quẹt tiếp, tường Josuke mọc đúng chỗ cũng không nhốt được. Hết máu, mất tay phải, bị Kraft Work ghim thì vẫn hỏng chiêu. Ếch, rễ dội lại thì vẫn trúng Okuyasu. Stomp Rush: cú đấm mở đầu trúng rồi thì chỉ đòn mạnh cắt được.
- Đang đứng sẵn trước một vật đặc thì vật đó không chặn Space Pull, Teleport.
- Đòn bị dội lại, đòn chân (Stomp Rush), thiên thạch không bị yếu đi khi mất tay.
- Stomp Rush: lúc Okuyasu tự đấm thì The Hand đứng SAU lưng (người dùng chốt 2026-12-28; `backOf`), đấm trúng rồi mới từ sau lưng lao tới đối thủ. Đấm hụt thì mờ dần tại chỗ, không nhảy ra trước mặt.
- Mất tay chân theo cơ thể: Chariot Requiem tráo xác thì ở lại với xác. Đang hoá sói (BOHEMIAN RHAPSODY) thì chạy như sói.
- Chữ hiện ra: ERASED!, PULLED!, OH NO!, GET LOST!, ARM ERASED!, LEG ERASED!, ARM RESTORED!, LEG RESTORED!.

## Erase Rush (người dùng yêu cầu và duyệt bảng số 2026-12-27)
- Người dùng nêu: giữ ô 1, dùng tay phải xoá liên tục, vẫn xoá được đồ vật, tối đa mất 1 bộ phận cơ thể, tiếng lấy ở "the hand.mp3" mốc 1:18 (erase_rush).
- Người dùng duyệt: lấy đà 0,5 giây, 10 cú trong 3 giây (sau đổi còn 1,2 giây), mỗi cú 4, trúng tới cú thứ 5 thì mất một phần, tầm 160, hồi 14 giây chung với Hand Rush, hở 0,6 giây, chỉ đòn mạnh cắt được, hố và chỗ khuyết nhỏ bằng nửa Erase, tay trái thu sát người, vệt nhỏ hơn và chỉ hiện tới chỗ tay đã quẹt.
- Người dùng đổi 2026-12-27: cả loạt chỉ 1,2 giây (bằng loạt quẹt trong anime, mốc 1:18), quẹt nhanh hơn; đã thử vẽ bóng tay bọc lửa theo anime nhưng người dùng BỎ, quay về vệt quẹt như Erase; vệt chỉ có lúc quẹt XUỐNG, lúc tay vung lên không có hiệu ứng. Vẫn 10 cú, 40 máu. Tiếng erase_rush cắt 78,32–79,85 giây: bỏ giọng ở đầu, chỉ còn tiếng xoẹt (người dùng yêu cầu 2026-12-27), chạy cùng loạt quẹt.
- Vật bay từ phía trước bị xoá ở mọi khung suốt loạt quẹt, kể cả lúc tay vung lên (người dùng báo đạn vẫn trúng 2026-12-27; `wipeShots`). Lúc lấy đà, lúc thu tay, từ sau lưng, bay thấp ngang chân dưới vệt quẹt thì vẫn trúng.
- Claude tự thêm: cú cuối hất văng (lực 16); quẹt trúng ếch, rễ thì bị dội ngay cú đầu và hỏng chiêu, không mất tay chân; cột Super Fly dội lại như đấm liên hoàn, trúng tới cú thứ 5 cũng mất một phần.

## Máy cầm Okuyasu
Nóng nảy, nghĩ chậm, thích lao vào đánh; còn dưới 40% máu thì tung chiêu dày hơn.
- Đòn chính (2026-12-27): Space Pull kéo họ tới rồi đánh ngay lúc họ còn khựng. Đang quẹt đã bấm sẵn sang Hand Rush; Hand Rush còn hồi thì nối Stomp Rush, cả hai còn hồi thì đấm thường. Lúc họ còn khựng thì luôn bấm Hand Rush, không giữ (Erase Rush lấy đà lâu, không kịp).
- Erase: khi đối thủ còn hở, hay còn mắc trong một chiêu dài, hơn 55% thời gian lấy đà (Erase không gì cắt được); thỉnh thoảng liều lúc đang giáp mặt.
- Hand Rush: cách dưới 190 là chọn rồi tự bước vào cho vừa tầm. Erase Rush chỉ quẹt lúc họ còn kẹt đủ lâu (đang hở, đang dở một đòn dài) hay đã què (2026-12-28, `scrubTime`).
- Stomp Rush: cách dưới 190 thì xông vào, lúc họ đang hở hay vừa đánh xong. EXPERT chỉ dùng khi họ còn hở gần đủ lúc co tay, cả lúc nối sau Space Pull (2026-12-27: trước đó hụt 18 trong 18 lần).
- Space Pull: đối thủ cách 170 tới 570 và có sẵn Hand Rush, Stomp Rush hay đấm thường để đánh tiếp.
- Teleport: rơi vực thì tự cứu; đối thủ xa hơn 420 thì một nửa số lần dùng Teleport thay cho Space Pull.
- Máy tự đổi theo TUNE (người dùng yêu cầu thử 2026-12-28; src/aitune.js, bảng `MARK`). Số trong TUNE bằng mốc thì đánh đúng như các dòng trên. Lệch khỏi mốc thì:
  - Sát thương tăng, lấy đà và thu về ngắn lại: tung chiêu đó dày hơn (0,2 tới 4 lần); đáng hơn chiêu khác trên 25% thì được chọn trước. Mất tay chân tính như thêm 25 máu.
  - `reach` đổi thì khoảng cách áp sát, tung chiêu, đánh thường đổi theo. `range` chỉnh tay thì theo đúng số đó.
  - Đòn nối sau Space Pull: chiêu đáng nhất mà lấy đà không lâu hơn `space.stagger` (Erase lấy đà ngắn từ 500 ms trở xuống thì cũng thành đòn nối). Không chiêu nào kịp thì ít kéo.
  - Erase càng đáng thì càng dám đánh lúc họ hở ngắn. Hand Rush, Erase Rush: bên nào đáng hơn thì dùng nhiều hơn.
  - Chưa tính: lực văng, số giây choáng (trừ khựng của Space Pull); hồi chiêu thì chỉ theo lúc nào hồi xong.
  - KHÔNG sửa `MARK` khi chỉnh TUNE.
  - Đo 2026-12-28: chưa đổi số thì 72 trận (9 đối thủ, 4 mức khó, 9 map) giống hệt máy cũ từng khung hình. NORMAL, 42 trận mỗi dòng: Erase 0,9 lần mỗi phút, sát thương 100 thì 1,6, sát thương 10 thì 0,2; khựng còn 100 ms thì Space Pull từ 5,3 xuống 3,8.
- Máy của người khác: thấy The Hand giơ tay Erase thì chạy khỏi tầm, thấy Space Pull thì nhảy khỏi đường quẹt.

## Claude tự thêm, người dùng chưa chốt
- Mất cả hai tay: Stomp Rush mở đầu bằng cú húc vai.
- Xe máy không người lái bị kéo: lăn ngược về phía Okuyasu, đau thêm 50% như vật bay khác.
- Vách hố gần như dựng đứng: phải nhảy (vừa nhảy mà sát mép thì tự đu lên), đi bộ không ra được. Người mất hai chân không nhảy được nên bò tới mép là tự đu lên.
- Ringo mất hai tay thì không vặn được đồng hồ, không tua được.
- Giorno mất hai tay thì ô 4 luôn là Self Heal.
- Westwood mất hai tay vẫn gọi được thiên thạch.
- Không khoét hố được ở sát mép map, trên vực, trong và sát hố chông của AIR SUPPLENA ISLAND.
- Mẩu bục còn lại ngắn hơn 26 thì mất luôn.
- Super Fly: đánh Erase vào cột thì 2 giây sau dội lại, trúng ai người đó cũng mất tay hay chân. Love Train chuyển đòn cũng vậy.
- Trọng lực C-MOON đổi chiều thì Stomp Rush bị ngắt; đang đứng ngang thì Erase không khoét được đất, đồ vật.

## Hiệu ứng Space Pull, Teleport (người dùng yêu cầu giống anime, 2026-12-27)
- Vẽ ở src/rift.js, hai kiểu: `claw` (Space Pull, theo cảnh đấu Josuke, lục bảo) và `bowl` (Teleport, theo cảnh đấu Red Hot Chili Pepper, xanh lam). Vết rách mở theo góc tay (swipeOf), quẹt gần hết (CUT_AT) mới kéo người.
- Teleport: tay quẹt vòng xuống dưới ra sau (WARP_TO), không có vệt lao; hiện ra bằng playPop.
- Erase giữ hiệu ứng cũ đã duyệt.
