# Bộ chiêu các nhân vật

Bản tóm tắt để tra nhanh. Số liệu gốc nằm trong khối `TUNE` đầu mỗi file `src/moves/<tên>.js`; đổi chiêu thì sửa cả file này.
Cập nhật lần cuối: 2026-12-27.

| Nhân vật | Stand | Lối đánh | Tình trạng |
|---|---|---|---|
| Viviano Westwood | Planet Waves | Lính gác vật lộn: túm, khoá, đá đối thủ vào đường bay của thiên thạch | Xong |
| Sale | Kraft Work | Phản đòn, áp sát: bắt vật bay, gõ nạp lực, thả trả đồng loạt; đặt bẫy | Xong |
| Ringo Roadagain | Mandom | Tay súng dám liều, sai thì tua lại | Xong |
| Jotaro Kujo (Phần 3) | Star Platinum | Áp sát rồi dồn đòn, dừng thời gian; sợ kẻ đánh xa | Chờ chơi thử |
| DIO (Phần 3) | The World | Áp sát, dịch chuyển, ném dao, dừng thời gian; sợ kẻ đánh xa | Chờ chơi thử |
| Josuke Higashikata (Phần 4) | Crazy Diamond | Đặt bẫy, đa năng: nhốt vào tường, đánh dấu bằng máu, lái xe đâm; sợ kẻ cơ động | Chờ chơi thử |
| Giorno Giovanna (Phần 5) | Gold Experience | Gài sinh vật cho đối thủ đánh nhầm, tách hồn rồi dồn đòn; sợ kẻ túm quăng, đánh từ sau lưng | Chờ chơi thử |
| Okuyasu Nijimura (Phần 4) | The Hand | Ít đòn nhưng rất nặng: quẹt trúng thì đối thủ mất tay, chân tới hết trận; kéo đối thủ lại hay tự dịch chuyển tới; sợ kẻ nhanh, cắt được lúc lấy đà | Chờ test |
| Enrico Pucci (Phần 6) | Whitesnake, rồi C-MOON | Mưu mô, đánh úp: đấm lòi đĩa rồi giật lấy, đối thủ mất Stand hay mất 2 chiêu; giăng bẫy phản đòn; đọc đủ 14 từ thì đổi hẳn sang C-MOON; sợ kẻ áp sát không cho đọc, đánh rơi đĩa đang cầm | Chờ test |

Chiêu tối thượng: chưa nhân vật nào có.

## Cách dùng chung
- **Chiêu thường:** kéo joystick rồi thả, đánh về hướng vừa kéo.
- **Chiêu đặc biệt:** bấm nút chiêu là tung chiêu đang chọn (ô 1 2 3 dưới tên). Nút ⇄ trên joystick đổi sang chiêu kế tiếp 1 → 2 → 3 → 1.
- **Không tự nhắm:** không đẩy joystick thì đòn ra thẳng theo hướng mặt; đang ngắm súng cũng không tự xoay theo đối thủ. Thiên thạch luôn bay về Westwood (người chơi chọn hướng nó tới). Chỉ phát bắn trả True Man's World của Ringo, Tap Shot và nội tại gõ của Sale tự nhắm.
- **Không có đỡ đòn, không có miễn đòn (iframe):** đang bị đánh văng hay choáng vẫn trúng đòn tiếp.
- **Bị đánh bay:** mất điều khiển tối đa 0,5 giây; sau đó đang trên không vẫn lái, đánh, tung chiêu được. Càng ít máu càng bay xa. Áp dụng cho mọi đòn không ghi là đòn nhẹ.
  - Đòn mạnh (lực từ 15): văng thành vòng cung như ngoài đời (đánh ngang thì chếch lên khoảng 35 độ), càng mạnh thì vòng cung càng cao và xa. Đập vào tường hay bị nện xuống đất đủ nhanh thì dính lại một nhịp, chỗ đó nứt ra (mờ dần), mất thêm 5 máu. Đạn và thiên thạch đủ mạnh thì kéo theo vài dải máu.
  - Đòn yếu hơn: bay vòng cung ngắn.
  - Kết liễu: đòn mạnh thì bay tới khi dính tường rồi mới gục; đòn yếu thì gục tại chỗ.
- **Cúi:** giữ joystick xuống khi đứng trên đất. Người ngồi thấp, ngả hẳn tới trước, chỉ còn cao khoảng một nửa lúc đứng, nên đòn ngang tầm ngực, đầu bay qua, không phải miễn đòn; vẫn đi chậm được. Thả ra vẫn đánh thường xuống đất; bấm chiêu thì đứng dậy tung chiêu.
- **Bị đẩy lùi, khựng (đòn nhẹ):** không đi, nhảy hay ra đòn được (vẫn đổi chiêu được) cho tới khi hết khựng (đòn nhẹ 0,29 giây).
- **CLASH, đấm thường:** hai Stand đấm thẳng vào nhau, ra tay cách nhau không quá 0,08 giây: hai nắm đấm chạm nhau ở giữa, cả hai bật lùi, không ai mất máu.
- **CLASH, đấm liên hoàn:** hai loạt đấm hướng vào nhau và đủ gần: đấm chạm nhau liên tục, không ai mất máu. Đứng gần quá thì cả hai bị đẩy ra (tới cách nhau khoảng 240) và không tiến sát lại được, chỉ lùi hay nhảy tại chỗ được; cú cuối cả hai bật lùi như CLASH đấm thường. Hai loạt cùng kết thúc theo loạt ra trước. Quay đi hướng khác hay ra xa thì hết CLASH.
- **Hai chiêu chung một ô (bấm / giữ):** mỗi chiêu một số hồi khác nhau, nhưng hồi chung: tung chiêu nào thì cả ô hồi theo số của chiêu đó. Ora Ora Rush 8, Judge 14; Checkmate 12, Muda Knife 14; Sensory Overload 12, Self Heal 15; Hand Rush 8, Erase Rush 14; Space Pull 8, Teleport 6 giây. Hồi riêng từng chiêu, không khoá nhau: Dead Stop và Release của Sale; ô 1, 2, 3 của Giorno.
- **Hồi chiêu:** mỗi chiêu có số hồi riêng (cooldown trong TUNE, đa số là 8 giây; Okuyasu 8, 8, 8, 12 giây; Giorno 8 (Piranha Toss 16, riêng), 10 (Tree of Life 12, riêng), 12 (Cold Blood 22, riêng), 12 (Self Heal 15) giây; Westwood 12, 6, 5, 8 giây; Sale 8, 12 (Release 1, riêng), 15, 6 (Rubble Lock 8) giây; Deadeye 10 giây; Six Second Rewind 6 giây tính từ lúc tua xong), tính từ lúc tung, chỉ theo thời gian.

## Viviano Westwood (Planet Waves)
Tự đánh. Stand chỉ hiện khi gọi thiên thạch. Tay để giữ, quăng, đá đối thủ; sát thương chính là vài viên thiên thạch nặng. Khắc tinh: kẻ nhanh, khó giữ.

| Ô | Chiêu | Sát thương | Hồi | Cách hoạt động |
|---|---|---|---|---|
| – | **Guard Toss** (thường) | 4 | 2,5 giây | Vươn tay túm theo hướng joystick, túm được thì ghì 1 giây, nhấc vòng qua đầu lấy đà rồi quăng. Đang giữ thì đẩy joystick để đổi hướng ném (có mũi tên chỉ); không đẩy thì ném theo hướng đã túm. Hụt thì hở lâu (khoảng 0,6 giây). |
| 1 | **Deadlock** | 6 | 12 giây | Không lao, phải đứng sát. Khoá cổ từ sau lưng 6 giây rồi quật ra; đối thủ lắc joystick liên tục thì còn 4 giây. Đang khoá chỉ gọi được thiên thạch. Hụt thì hở ngắn. |
| 2 | **Boot Kick** | 25 | 6 giây | Đá, luôn hất đối thủ chéo lên trời. |
| 3 | **Meteor Call** | 45 | 5 giây | Gọi một viên thiên thạch. Gặp vật đặc (xe, tường đá...) hay vách thì nổ, nên đối thủ núp được; bục mỏng thì xuyên qua. |
| 4 | **Giant Meteor** | 60 | 8 giây | Viên to hơn, xuyên qua bục và vách. |

Gọi thiên thạch: bấm nút rồi giữ joystick xoay hướng nó sẽ tới, buông ra là gọi (không tính là đánh thường). Không đẩy joystick thì nó tới từ thẳng trên đầu. Đứng yên lúc chọn, giữ bao lâu cũng được; bị đánh văng hay bị giữ vẫn chọn tiếp, chỉ chết mới mất.
- 3 giây sau khi buông thì tới nơi. Nó bám theo Westwood, nửa giây cuối mới khoá đường bay.
- Không có mũi tên chỉ hướng, Planet Waves luôn chỉ thẳng lên trời. Khoảng 1 giây trước khi tới có một đốm sáng nhỏ ở xa, rồi nó vụt tới thành vệt trắng, trúng người mới bùng lửa.
- Tới sát Westwood thì tan. Đâm xuống đất thì nổ nhỏ, không gây sát thương. Có thể có hai viên cùng lúc trên trời.
- Hai Westwood đấu nhau thì trúng thiên thạch của nhau.

Kết hợp: đang khoá Deadlock, gọi thiên thạch từ phía đối thủ (trước mặt); từ sau lưng thì nó tan trước khi tới. Người bị khoá trúng thiên thạch vẫn bị giữ tới hết giờ. Khoá rồi trúng cả hai viên: 60 + 45 + 6 = 111.

## Sale (Kraft Work)
Stand cận chiến: Kraft Work đứng trước đánh thay Sale. Kẻ phản đòn, áp sát: bắt vật bay, gõ nạp lực, rồi thả trả. Khắc tinh: kẻ cận chiến mạnh, và bị dồn nhiều đòn một lúc.

| Ô | Chiêu | Sát thương | Hồi | Cách hoạt động |
|---|---|---|---|---|
| – | **Kinetic Punch** (thường) | 10 | 2,4 giây | Đấm thẳng, gọn, tầm khoảng 180, một cú một tác dụng. Trúng người: hất văng. Trúng vật bay: ghim lại, kể cả thiên thạch khổng lồ. Trúng vật đang ghim: tính một cú gõ và đổi hướng bay theo hướng đấm. Trúng đất, tường, bục: đặt bẫy vô hình 10 giây, tối đa 3 bẫy. |
| 1 | **Kinetic Barrage** | 30 | 8 giây | Đấm liên hoàn 2 giây (15 cú, mỗi cú 2), đi chậm, đẩy joystick thì loạt đấm xoay theo (cú cuối thì chốt hướng). Trúng thì đối thủ choáng tại chỗ (không bị kéo theo), cú cuối hất văng. Chặn mọi vật bay ở phía đang đấm (từ sau lưng thì vẫn trúng Sale) và gõ nhanh vật đang ghim. Chỉ đòn mạnh cắt được. |
| 2 | **Dead Stop** | – | 12 giây | Kraft Work đứng chắn trước mặt 1,5 giây. Đòn từ phía trước bị chặn, Sale không mất máu: đòn tay (cả loạt đấm, Erase, xe máy của Josuke) thì tay họ bị ghim tại chỗ họ đứng 2,5 giây; vật bay, kể cả thiên thạch, thì bị ghim giữa trời. Chiêu bắn nhiều phát (Checkmate, Fan the Hammer, Pistol) thì chặn hết các phát, tay giơ tới phát cuối. Không chặn được túm, vụ nổ, đòn từ sau lưng. Không chặn được gì thì đứng hở 0,32 giây. |
| 2 (giữ nút 0,18 giây) | **Release** | theo vật | 1 giây, riêng với Dead Stop | Kraft Work đứng sau lưng búng tay: mọi vật đang ghim trên cả map cùng bay đi, chưa gõ thì rơi xuống. Đang choáng, bị đánh hay bị khoá vẫn giữ nút để ra được, lúc đó vẫn đổi sang ô này được. Không có gì để thả thì không mất hồi chiêu. |
| 3 | **Tap Shot** | 50 | 15 giây, tính từ lúc bắt đầu gõ | Đứng yên gõ nhẹ 2,5 giây, xong thì viên đạn treo tại chỗ, Sale đi lại được. Bấm lần nữa (hay Release): búng tay, đạn bay rất nhanh về chỗ đối thủ đứng ở cú gõ cuối. Bấm lúc đang gõ thì bắn sớm, yếu hơn theo tỉ lệ. Để 20 giây thì tự bắn. Bị đánh giữa chừng thì viên đạn vẫn đứng đó, giữ lực đã gõ. |
| 4 | **Loose Stones** | 20 cả ba viên | 6 giây | Sale tự ném ba viên đá nhỏ xoè ra. Bấm lần nữa lúc đá còn bay: cả ba bị ghim giữa trời, gõ đầy thì mỗi viên 20. Đối thủ đi xuyên qua đá đang treo. |
| 4 (giữ nút 0,2 giây) | **Rubble Lock** | 12 mỗi viên | 8 giây, chung ô 4 | Đấm đất, 8 mảnh đá to nhỏ khác nhau bật lên, đứng ở chỗ và độ cao ngẫu nhiên quanh Sale 20 giây. Người và vật bay đều đi xuyên qua đá, đá không chặn gì. Release hay hết giờ thì rơi xuống, chạm vào đâu trên người đối thủ cũng gây sát thương. Không trúng Sale. |

Nội tại:
- **Tự gõ:** đứng cách vật đang ghim dưới 180 thì Kraft Work gõ, 1 giây là đầy, đầy vật này mới sang vật kia; bị ngắt thì quay lại gõ tiếp đúng vật đang dở.
- **Thân chặn đạn:** vật bay trúng người Sale thì bớt 30% sát thương và bị ghim ngay tại đó. Sale vẫn bị đẩy lùi.

Luật ghim:
- Release hoặc hết giờ ghim thì vật đã gõ bay đi. Gõ đầy thì trả đúng sát thương gốc nhưng ít nhất 20 mỗi vật (TUNE.tap.min), gõ dở thì yếu hơn theo tỉ lệ, tay chưa chạm vào lần nào thì rơi xuống.
- Bay về phía đối thủ đứng lúc gõ cú cuối, nên đối thủ chạy đi thì có thể trượt. Đã đấm chỉnh hướng thì giữ hướng đấm.
- Đối thủ chỉ thấy vật xanh lên, không thấy lực hay hướng.
- Hết 20 giây: vật đã gõ tự bắn đi như lúc Release, vật chưa gõ thì rơi. Đá Rubble Lock hết 20 giây thì luôn rơi. Rơi trúng người đau nhẹ (đá thì đủ 12).
- Thiên thạch bị trả gây sát thương được cho cả Westwood, nổ lửa lớn khi trúng người, chạm đất hay vật cản. Chưa gõ mà hết giờ thì rơi xuống, không nổ lớn.

Bẫy Kinetic Punch:
- Không có dấu hiệu gì. Đối thủ chạm phần nào vào bẫy (một bàn chân, một bàn tay, hoặc đầu) thì chỉ đúng phần đó bị ghim 2 giây (LOCKED!) và chuyển xanh.
- Người còn lại vẫn giằng, lắc quanh chỗ kẹt. Không nhảy, không trèo, không quay người; vẫn đánh được. Bị đánh văng cũng không kéo ra được.
- Đấm chéo xuống (từ khoảng 30 độ) thì với tới mặt đất, bục cách 270, nên góc nào cũng đặt được bẫy. Trúng người trước thì không đặt.
- Đấm ngang mà có vách thấp bên cạnh thì bẫy nằm trên vách (trừ khi đối thủ đang ở ngay phía đó).
- Mỗi bẫy bắt một phần rồi hết; đang dính một chỗ thì không dính thêm. Bẫy trên bục di chuyển thì đi theo bục.

## Jotaro Kujo (Star Platinum)
Stand cận chiến: Star Platinum hiện ra đánh thay Jotaro rồi biến mất. Áp sát, dồn đòn liên tục. Khắc tinh: kẻ đánh xa, giữ khoảng cách.

| Ô | Chiêu | Sát thương | Hồi | Cách hoạt động |
|---|---|---|---|---|
| – | **ORA!** (thường) | 15 | 2,5 giây | Co tay lấy đà 0,2 giây rồi đấm một cú nặng, trúng thì đánh bay. Vật bay của đối thủ chạm cú đấm thì bị đánh bật đi hướng ngẫu nhiên, không gây sát thương; cú đấm vẫn đi tiếp. Đấm được cả vật đang treo lúc dừng thời gian. |
| 1 | **Ora Ora Rush** | 45 | 8 giây | Đấm liên hoàn 2 giây (15 cú, mỗi cú 3), đi chậm, đẩy joystick thì loạt đấm xoay theo. Trúng thì đối thủ choáng tại chỗ, cú cuối đánh bay. Đánh bật mọi vật bay của đối thủ ở phía đang đấm (kể cả thiên thạch, xe không người lái): chúng bay đi hướng ngẫu nhiên về phía đang đấm, với đúng hình, vệt và tốc độ lúc mới bắn ra, không gây sát thương cho ai; từ sau lưng thì vẫn trúng. Chỉ đòn mạnh cắt được. |
| 1 (giữ nút 0,26 giây) | **Judge** | 55 | 14 giây, chung ô 1 | Lấy đà 0,55 giây rồi Star Platinum lao tới (tầm 330) tóm cổ. Trúng thì một tay giữ cổ, tay kia đấm 14 cú trong 2,3 giây (mỗi cú 2, không kết liễu), Jotaro nói một câu, rồi đấm mạnh 25, đánh bay. Từ lúc lấy đà tới cú đấm cuối vẫn mất máu nhưng không gì cắt được, trừ khi hết máu. Chộp hụt thì đứng hở 0,7 giây. |
| 2 | **Star Finger** | 35 | 8 giây | Lấy đà 0,5 giây rồi hai ngón tay vươn dài đâm thẳng, tầm 450, chảy máu, đánh bay. Một mục tiêu, trúng rồi ngón tay vẫn vươn hết chiều dài. Xuyên qua bục mỏng (dưới 60); đất, vách, đồ dày thì chặn. Hụt thì đứng hở 0,6 giây. |
| 3 | **Inhale** | 0 | 8 giây | Đứng yên hít tối đa 1 giây (đối thủ tới sát là tự dừng, đánh tiếp được ngay), kéo đối thủ ở hướng đang hít (tầm 400) lại gần; đẩy joystick thì xoay hướng, chéo hay ra sau đều được. Từ lúc lấy đà tới lúc hít xong Jotaro được giảm 30% sát thương. Chỉ đòn mạnh cắt được. Chạy ngược lại thì bị kéo chậm hơn, có thể thoát. Ai đang bị hút thì chỉ đi, nhảy, đổi chiêu được, không ra đòn được; hút xong mà họ còn trong luồng gió thì họ choáng 0,5 giây (không đi, nhảy, ra đòn được; bỏ dở đòn đang ra), trừ lúc đang True Man's World, Judge, Erase. Không kéo vật bay. |
| 4 | **Star Platinum: The World** | – | 45 giây | Lấy đà 0,5 giây (bị đánh cũng không mất), sóng đảo màu 1 giây, rồi thời gian dừng 5 giây. Jotaro đi lại và tung mọi chiêu theo hồi chiêu bình thường. |

Luật dừng thời gian:
- Đòn trúng người đang bị dừng thì dồn lại, chưa mất máu. Hết giờ mọi đòn nổ cùng lúc: cộng hết sát thương, cộng hết lực văng (tối đa 80) rồi đánh bay. Sát thương không có mức trần.
- Hồi chiêu của Jotaro vẫn chạy, của người bị dừng thì đứng. Vật bay, bẫy, map đứng yên, chạm vào không sao.
- Hai Jotaro: đang bị dừng vẫn bấm được chiêu này để cử động; đòn đang dồn trên người nổ ngay lúc đó. Ai hết 5 giây của mình trước thì đứng yên tới khi người kia hết giờ.
- 6 giây tua của Ringo không tính quãng dừng; tua lại thì trả cả máu lẫn lượt dừng thời gian của Jotaro.
- Bấm ngay trước cảnh Chariot Requiem (ngủ gục, xoá thời gian ở Colosseum) thì hết cảnh mới dừng.

## Ringo Roadagain (Mandom)
Tự bắn. Mandom chỉ hiện khi tua thời gian. Lối chơi: tay súng dám liều, vì sai thì tua lại. Bị áp sát là điểm yếu.

Khẩu Colt có 6 viên, mọi chiêu súng dùng chung (ổ đạn hiện cạnh ô chiêu). Hết đạn thì tự nạp cả ổ trong 2,5 giây, vẫn đi chậm được. Bấm chiêu súng lúc đó chỉ hiện CLICK!, không mất hồi chiêu.
Đang rút súng hay đang ngắm: đòn nhẹ không cắt được, đòn mạnh, bị ghim cứng hay bị khóa cổ thì mất phát bắn.

| Ô | Chiêu | Sát thương | Hồi | Cách hoạt động |
|---|---|---|---|---|
| – | **Quick Draw** (thường) | 20 | 2 giây | Rút súng, duỗi một tay bắn một phát (nổ sau 0,35 giây), rồi kéo búa. Lúc bắn đi chậm lại. Làm khựng và đẩy lùi đối thủ. Súng giật mạnh, đẩy Ringo lùi khoảng nửa bước. |
| 1 | **Fan the Hammer** | 7 mỗi viên | 8 giây | Bắn hết đạn còn trong ổ, cách nhau 0,11 giây, viên nào cũng hất văng. Đang đẩy joystick về hướng nào thì mọi viên bay đúng hướng đó, vẫn xoay được giữa chừng. Không đẩy thì mỗi viên nòng nảy nhẹ lên 4 độ (tối đa 16). Mỗi viên đẩy Ringo lùi một chút. |
| 2 | **True Man's World** | 40 | 8 giây | Đứng chờ 1,5 giây. Bị đối thủ gây sát thương (kể cả đạn, thiên thạch, bị túm) thì mất đủ máu nhưng đứng vững, bắn trả ngay một phát tự nhắm. Bẫy map và đòn cột Super Fly dội về không tính. Hết máu thì thua, không bắn trả. Không ai đánh thì đứng hở 0,45 giây. |
| 3 | **Deadeye** | 16 tới 45 | 10 giây | Đứng yên ngắm bằng joystick, thả joystick là bắn (kéo về giữa rồi thả thì ngắm tiếp). Ngắm đủ 1,5 giây thì đau hết mức, quá 4 giây thì tự bắn. Trượt thì đứng hở 1 giây. Không có dấu hiệu báo trước. |
| 4 | **Six Second Rewind** | – | 6 giây, tính từ lúc tua xong | Vặn đồng hồ 0,4 giây rồi cả trận (máu, vị trí, đạn, hồi chiêu, đạn trong ổ) quay về đúng 6 giây trước. Tua bao nhiêu lần cũng được nhưng không bao giờ lùi quá mốc vừa tua về; MENACING không rút hồi chiêu này. Bị đánh giữa chừng vẫn tua, chỉ chết mới cản được. Tua xong đối thủ không làm được gì trong 0,2 giây, Ringo thì làm được ngay. |

Tương tác:
- Trúng đạn thì tóe máu (cả Tap Shot của Sale và súng của Van Gogh), chỉ để nhìn.
- Sale ghim được mọi viên đạn của Ringo; cột Super Fly dội lại được.
- Không còn tự cứu khi chết (Second Chance đã bỏ 2026-12-23): muốn sống thì phải tua trước khi hết máu.

## DIO (The World)
Stand cận chiến: The World hiện ra đánh thay DIO rồi biến mất. Khắc tinh: kẻ đánh xa, giữ khoảng cách.

| Ô | Chiêu | Sát thương | Hồi | Cách hoạt động |
|---|---|---|---|---|
| – | **MUDA!** (thường) | 15 | 2,5 giây | Giống hệt ORA! của Jotaro, cũng đánh bật vật bay. |
| 3 (lúc DIO đang dừng thời gian) | **Donut** | 50 | mỗi lần dừng một lần | Thay Blink. Đối thủ cách tối đa 380: DIO nói một câu (0,7 giây; bấm lúc chưa hô xong "Toki yo tomare" thì hô hết câu đó đã, tối đa 1,8 giây), The World bay ra sau lưng họ, đấm thủng bụng, giữ 0,8 giây rồi rụt tay về. Sát thương dồn tới lúc hết dừng. Phá được: ai tự dừng thời gian để cử động lại (Jotaro, DIO) mà đánh trúng DIO hay The World trước cú đấm thì Donut mất, không trả lại lượt. Ô 3 tối là ngoài tầm, đã dùng, hoặc không còn đủ 2,75 giây. |
| 1 | **Muda Muda Rush** | 45 | 8 giây | Giống hệt Ora Ora Rush của Jotaro, cũng đánh bật vật bay. |
| 2 | **Checkmate** | 5 mỗi con, tối đa 50 | 12 giây | Đứng yên, The World ném 2 lượt, mỗi lượt 5 con dao xoè quạt 30 độ; giữa hai lượt đẩy joystick thì đổi hướng. Mỗi con chỉ làm khựng, đẩy lùi nhẹ, chảy máu. Dao cắm vào đất, vật đặc, vách rồi mờ dần; bục mỏng thì xuyên qua. Chỉ đòn mạnh cắt được. Sale ghim được, cột Super Fly dội lại được. |
| 2 (giữ nút 0,26 giây) | **Muda Knife** | 50 | 14 giây, chung ô 2 | DIO hô MUDA liên tục 2,55 giây rồi tự tay ném một con dao thật mạnh (The World không hiện ra), chảy máu, đánh bay. Đang hô thì đẩy joystick để ngắm lại. Chỉ đòn mạnh cắt được. Sale ghim được, cột Super Fly dội lại được. Lúc dừng thời gian: mỗi lần dừng một lần. |
| 3 | **Blink** | – | 5 giây | Lấy đà 0,2 giây rồi dịch chuyển khoảng 250 theo joystick (không đẩy thì theo hướng mặt), xuyên người, bục, vách; dùng được trên không. Bị đánh lúc lấy đà thì mất chiêu. Không dùng được lúc đang dừng thời gian. |
| 4 | **The World** | – | 45 giây | Dừng thời gian 5 giây, cùng luật với Jotaro (xem Luật dừng thời gian ở trên). |

Checkmate trong lúc dừng thời gian: không phải chờ hồi, ném bao nhiêu lượt cũng được, nhưng mỗi con chỉ còn 2 sát thương. Dao bay khoảng 150 rồi treo lại, thời gian chạy lại mới bay tiếp, nên có thể trượt. Hồi 12 giây tính từ lần ném cuối.

## Josuke Higashikata, Phần 4 (Crazy Diamond)
Stand cận chiến: Crazy Diamond hiện ra đánh thay Josuke rồi biến mất. Đặt bẫy, đa năng, không bao giờ tự hồi máu. Khắc tinh: kẻ cơ động, khó nhốt.

| Ô | Chiêu | Sát thương | Hồi | Cách hoạt động |
|---|---|---|---|---|
| – | **DORA!** (thường) | 15 | 2,5 giây | Giống ORA! của Jotaro, cũng đánh bật vật bay. TEAM BATTLE: DORA! và Dorarara Rush trúng đồng đội thì chữa đúng bằng sát thương mỗi cú, mọc lại tay chân, không nhốt. Đấm vào tường của mình: tường vỡ tung thành 8 mảnh văng theo hướng đấm, mỗi mảnh 8. |
| 1 | **Dorarara Rush** | 45 | 8 giây | Đấm liên hoàn 2 giây, đánh bật vật bay như Ora Ora Rush. Trúng tường: tường vỡ ở cú cuối, 8 mảnh văng theo hướng đấm, mỗi mảnh 2. Trúng cả đối thủ lẫn tường: cú cuối nhốt đối thủ vào tường thay vì đánh bay. |
| 2 | **Concrete Wall** | 0 | 12 giây | Đấm liên hoàn xuống đất, các mảnh văng xa ra bốn phía rồi bay về ghép thành tường ngay trước mặt (khoảng 1,2 giây). Đứng 12 giây, 40 máu, chặn mọi thứ kể cả Josuke, nhảy qua hay đứng lên được. Ghép trúng đối thủ thì nhốt 3 giây. |
| 3 | **Blood Cutter** (bấm 1) | 15 | – | Josuke mất 8 máu (luôn còn ít nhất 1), lưỡi liềm máu bay thẳng. Trúng thì đối thủ dính Vết máu. Ít nhất 2 giây sau lần bấm 1 mới bấm 2 được; 3 giây mà chưa trúng thì bấm 2 chuyển hẳn sang Pebble Shot. |
| 3 | **Glass Heart** (bấm 2, có Vết máu) | 25 | 8 giây | Mảnh kính hình trái tim đuổi theo, chỉ vật cản mới chặn được. |
| 3 | **Pebble Shot** (bấm 2, lần 1 trượt) | 10 | 8 giây | Búng viên sỏi bay thẳng, rất nhanh. |
| 4 | **Motorcycle Rush** | đâm 20, nổ 30 | 15 giây, tính từ lúc hết xe | Ghép xe 1 giây rồi lái không giới hạn. Bị đánh trúng hay đâm vách thì nổ, Josuke mất 15. Nhảy: Crazy Diamond đấm liên hoàn vỡ xe, rơi xuống thì ghép lại. Bấm lại chiêu: bỏ xe, xe tự lao thẳng, 2 giây sau nổ. |

Bị nhốt trong tường: chỉ đổi chiêu được, không tự thoát. Mỗi đòn trúng người bị nhốt cũng trừ máu tường, tường vỡ thì được thả. Trúng DORA! hay cú cuối Dorarara Rush của Josuke thì tường vỡ luôn (không bắn mảnh, không ăn thêm máu) và bị đánh bay.

## Giorno Giovanna, Phần 5 (Gold Experience)
Stand cận chiến: Gold Experience hiện ra đánh thay Giorno rồi biến mất. Đòn tay yếu hơn Jotaro, DIO. Khắc tinh: kẻ túm quăng, đánh từ sau lưng.

| Ô | Chiêu | Sát thương | Hồi | Cách hoạt động |
|---|---|---|---|---|
| – | **USELESS!** (thường) | 12 | 2,5 giây | Giống ORA! của Jotaro nhưng yếu hơn, cũng đánh bật vật bay. |
| 1 | **Useless Rush** | 37,5 | 8 giây | Đấm liên hoàn 2 giây (15 cú, mỗi cú 2,5), đánh bật vật bay như Ora Ora Rush. |
| 1, giữ | **Piranha Toss** | 15 | 16 giây, riêng | Lấy đà 0,34 giây, cài áo thành cá piranha, ném thẳng theo joystick, bay xa 950. Trúng thì bám vào gặm 5 giây, không gỡ được, chỉ mất máu. Trượt thì giãy dưới đất 4 giây, ai chạm vào thì bị cắn. |
| 2 | **Root Surge** | 20 | 10 giây | Lấy đà 0,4 giây, chạm đất, rễ lao trên mặt đất sang trái hoặc phải, dài 450, trúng thì đánh bay. Nhảy là né được, gặp vực thì dừng. Rễ nằm lại tới hết 10 giây, chạm vào không sao, đánh vào thì bị dội. |
| 2, giữ | **Tree of Life** | 20 | 12 giây, riêng | Phải đứng trên đất. Lấy đà 0,38 giây, cây trồi lên hất Giorno lên cao, hất văng người đứng sát. Cây đứng 10 giây, chặn và dội vật bay; người đi xuyên qua. |
| 3 | **Life Giver** | dội đủ đòn | 12 giây | Ếch bám trước ngực 2 giây, che mọi đòn từ phía trước, rồi nhảy xuống đất nhảy lung tung 20 giây. |
| 3, giữ | **Cold Blood** | 8 mỗi lần cắn | 22 giây, riêng | Lấy đà 0,42 giây, gạch hoá thành rắn, tự bò tới đối thủ, chậm hơn người chạy, sống 10 giây. Cắn chỉ mất máu, 2 giây sau cắn tiếp. Nhảy qua né được, nhảy thấp thì nó chồm lên cắn trúng. |
| 4 | **Sensory Overload** (bấm rồi thả) | 8 | 12 giây | Đấm tách hồn 2 giây: xác đứng im cho đánh, đối thủ chỉ lái được linh hồn (nhanh hơn người, không ra đòn được). Hết giờ hồn về xác. |
| 4 | **Self Heal** (giữ nút 0,26 giây) | hồi 50 máu | 15 giây, chung ô 4 | Đứng yên 2 giây. TEAM BATTLE: có đồng đội cần chữa đứng yên trong 130 px thì chữa họ thay vì mình; họ cử động thì dừng. Thả tay vẫn chữa tiếp, bị đánh thì dừng, giữ phần đã hồi (hiện số máu đã hồi). |

Dội đòn: ai đánh vào sinh vật (ếch, rễ, cá, cây, rắn) thì tự chịu đủ sát thương và bị đánh bay; vật bay trúng thì vỡ, người bắn chịu; xe máy của Josuke tông vào thì nổ, Josuke chịu. Giorno đánh trúng ếch của mình thì ếch nát bét, trúng rễ thì rễ héo úa dần (đang héo thì không còn dội đòn); đánh trúng cá, cây, rắn của mình thì không sao. Không cản được: túm của Westwood, vụ nổ, bẫy map.

## Okuyasu Nijimura, Phần 4 (The Hand)
Stand cận chiến: The Hand hiện ra đánh thay Okuyasu rồi biến mất. Ít đòn nhưng rất nặng: quẹt trúng thì đau lớn, hụt thì hở lâu. Khắc tinh: kẻ nhanh, kẻ cắt được đòn lúc đang lấy đà.

| Ô | Chiêu | Sát thương | Hồi | Cách hoạt động |
|---|---|---|---|---|
| – | **Heavy Knuckle** (thường) | 15 | 2,5 giây | Giống ORA! của Jotaro, cũng đánh bật vật bay. |
| 1 | **Hand Rush** | 45 | 8 giây | Đấm liên hoàn 2 giây (15 cú, mỗi cú 3), đánh bật vật bay như Ora Ora Rush. |
| 1 (giữ nút 0,26 giây) | **Erase Rush** | 40, mất nhiều nhất một tay hay một chân | 14 giây, chung ô 1 | Lấy đà 1 giây rồi tay phải The Hand quẹt xoá liên tục 10 cú trong 1,2 giây (người và đồ vật chỉ bị xoá lúc quẹt xuống; vật bay từ phía trước bị xoá suốt 1,2 giây), mỗi cú 4, tầm 160; đi chậm và xoay hướng được. Trúng người tới cú thứ 5 thì mất ngẫu nhiên một tay hay một chân (một lần mỗi chiêu), cú cuối hất văng. Xoá đồ vật như Erase, mỗi cú một mẩu nhỏ (hố rộng 80 sâu 35, bục mất 60). Chỉ đòn mạnh cắt được. Quẹt xong đứng hở 0,6 giây. Mất tay phải thì giữ nút vẫn ra Hand Rush. |
| 2 | **Erase** | 50, mất ngẫu nhiên một tay hay một chân | 8 giây | Lấy đà 1,5 giây (đi chậm được, đẩy joystick thì xoay hướng, chốt hướng 0,12 giây trước lúc quẹt), rồi tay phải The Hand quẹt một cú, tầm 190. Trúng thì đánh bay. Không phá được: bị đánh từ lúc lấy đà tới lúc quẹt vẫn mất máu nhưng không gì cắt được, không bị túm (hết máu thì vẫn thua). Quẹt xong đứng hở 0,6 giây. |
| 3 (bấm) | **Space Pull** | 0 | 8 giây | Lấy đà 0,4 giây, quẹt mất khoảng trống trước mặt, tầm 600: đối thủ hiện ra cách khoảng 110, khựng 0,5 giây. |
| 3 (giữ nút 0,2 giây) | **Teleport** | 0 | 6 giây, chung ô 3 | Lấy đà 0,4 giây rồi tự hiện ra phía trước, xa tối đa 600, theo joystick. |
| 4 | **Stomp Rush** | 10 + 20 + 15 = 45 | 12 giây | Okuyasu tự đấm (tầm 92) cho đối thủ bay ra. Họ rơi xuống nằm đất thì The Hand lao tới giẫm 10 cú trong 1,5 giây (mỗi cú 2) rồi đá bay. Đấm trúng rồi thì đòn nhẹ không cắt được, đòn mạnh thì cắt được. Họ bay quá 2,6 giây chưa nằm xuống thì thôi. |

Erase xoá những gì nằm trong đường quẹt:
- **Người:** 50 máu và mất một tay hay một chân. Chạm vào Stand của họ cũng tính.
- **Vật bay:** biến mất, kể cả vật đang bị Sale ghim.
- **Mặt đất:** để lại hố nông rộng 160, sâu 70, quẹt lại chỗ cũ không sâu thêm. Vết máu và bẫy của Sale ở đó mất theo.
- **Bục, đồ vật trên map:** mất đúng đoạn 120, phần còn lại vẫn đứng được. Hố và đoạn mất giữ tới hết trận.
- **Tường của Josuke:** mất cả bức; người đang bị nhốt dính đủ Erase rồi được thả. Xe máy đang lái: Josuke bị quẹt trúng thì xe biến mất, không nổ.
- **Ếch, rễ của Giorno:** Okuyasu bị dội đủ, mất máu và mất luôn tay hay chân; ếch, rễ còn nguyên.
- Không xoá được: sàn trong cột Super Fly, đất sát mép map, vực, hố chông của AIR SUPPLENA ISLAND.

Space Pull và Teleport:
- Dừng ngay trước vật đặc (đồ vật, tường, vách, mép map).
- Vật đang bay trên đường quẹt lao vào chính Okuyasu, đau thêm 50% (OH NO!). Xe máy không người lái cũng quay đầu lăn về phía Okuyasu.
- Không kéo được người đang bị nhốt hay đang bị ghim cứng. Ringo đang chờ True Man's World thì bị kéo nhưng không khựng.

Mất tay chân (tới hết trận, có thể mất cả bốn; số ở Luật chung, nhóm limbs):
- **Một tay:** đòn dùng tay còn 70% sát thương (làm tròn).
- **Hai tay:** chỉ còn chiêu không cần tay: Boot Kick, Meteor Call, Giant Meteor của Westwood; Inhale, Star Platinum: The World của Jotaro; Blink, The World của DIO; Self Heal của Giorno (ô 4 luôn ra Self Heal); Stomp Rush của Okuyasu (mở đầu bằng cú húc vai). Sale, Ringo, Josuke không ra đòn được nữa; Ringo cũng không tua được.
- **Một chân:** nhảy lò cò, tốc độ còn một nửa, vẫn nhảy được, không tăng tốc.
- **Hai chân:** bò, tốc độ còn một phần tư, không nhảy, không cúi; mất Boot Kick và Stomp Rush.
- **Okuyasu mất tay phải:** mất cả Erase, Erase Rush, Space Pull và Teleport.
- **Lấy lại:** Self Heal của Giorno mọc lại lần lượt, chia đều cả lượt chữa, bị ngắt thì cái đã mọc vẫn giữ; hay Ringo tua về trước lúc bị quẹt.
- Tráo xác ở COLOSSEUM: tay chân mất đi theo cơ thể.

## Enrico Pucci, Phần 6 (Whitesnake, C-MOON)
Stand cận chiến. Vào trận với Whitesnake; đọc đủ 14 từ thì thành C-MOON tới hết trận (Ringo tua thì quay lại). Hai Stand hai bộ chiêu. Luật đầy đủ: design/chi-tiet/pucci.md.

| Whitesnake | Chiêu | Sát thương | Hồi | Làm gì |
|---|---|---|---|---|
| – | **Disc Punch** (thường) | 12 | 2,5 giây | Một chiếc đĩa lòi khỏi đầu đối thủ 8 giây rồi trượt vào lại; luân phiên đĩa ký ức, đĩa Stand. |
| 1 | **Uoshaa Rush** | 37,5 | 8 giây | Đấm liên hoàn 2 giây (15 cú, mỗi cú 2,5). |
| 2 (bấm) | **Disc Steal** | 10; chưa có đĩa lòi: 30 | 10 giây | Lấy đà 0,7 giây, tầm 165: một tay giữ đối thủ, tay kia giật đĩa, Pucci cầm. Chưa có đĩa nào lòi ra thì tay kia giơ thẳng lên trời 0,46 giây (thân đứng yên, tay nằm trước đầu) rồi chặt một phát, tóe máu. |
| 2 (giữ nút 0,2 giây) | **Disc Throw** | 0 | 2 giây, chung ô 2 | Ném hết đĩa đang cầm theo joystick. Không cầm đĩa nào thì giữ hay bấm đều là Disc Steal. |
| 3 (bấm) | **Melting Illusion** | acid 20 trong 5 giây | 12 giây | Đứng chờ 1,5 giây. Bị đánh trúng thì đó là ảo ảnh: không mất máu, hiện ra sau lưng người đánh, họ choáng 1 giây. Đang lái Stand mà Stand bị đánh trúng thì Stand tan ra, Pucci hiện ra sau lưng người đánh và thôi lái. |
| 3 (giữ nút 0,26 giây) | **Fourteen Words** | 0 | 2 giây, chung ô 3 | Trung bình mỗi từ 1 giây (từ dài từ ngắn theo bản thu, cả 14 từ là 14 giây), đủ 14 từ thì thành C-MOON. Thả nút hay bị đánh thì dừng, phần đã đọc còn nguyên. Phải đứng trên đất. |
| 4 (bấm) | **Heart Pierce** | 25, từ sau lưng 45 | 8 giây | Lấy đà 0,5 giây, tầm 180, đâm tay xuyên qua người 0,5 giây, rút ra từ từ trong 0,75 giây; tay ra hẳn rồi đối thủ mới khuỵu gối, trượt xuống trong 1 giây rồi nằm 1 giây. |
| 4 (giữ nút 0,22 giây) | **Pistol** | 4 × 6 | 10 giây, chung ô 4 | Bắn 4 phát, xoay hướng theo joystick. |

| C-MOON | Chiêu | Sát thương | Hồi | Làm gì |
|---|---|---|---|---|
| – | **Trọng lực** (tự chạy) | 0 | – | Suốt lúc có C-MOON, ở mọi map: đối thủ rơi ngang ra xa Pucci, đụng mặt bên đồ vật hay mép map thì đứng ngang trên đó. Ở trên đầu Pucci thì rơi thẳng lên trời, đứng ngược đầu; ở dưới thì bị đẩy xuống đất. Pucci và C-MOON lái từ xa đi được trên mọi bề mặt: tường, trần, mặt bên, mặt dưới đồ vật. Đạn không bị ảnh hưởng. |
| – | **Inversion Punch** (thường) | 5, rồi 2 mỗi giây | 2,5 giây | Mất máu tới chết, chỉ khỏi khi bị chính đòn này đấm lại. Đấm xuống đất, bục (chéo từ khoảng 35 độ trở xuống là C-MOON lao tới chạm đất, xa nhất 240): 3 giây sau hai mảng đất uốn cong lên, kẹp chân ai đứng đó 5 giây (cả Pucci): không đi, không nhảy, bị đánh văng cũng không bật ra, nhưng vẫn đánh và tung chiêu được. Bị túm đi hay tự lướt, dịch chuyển xa bằng chiêu thì thoát. Trong lúc chờ không có dấu hiệu gì. |
| 1 | **Ushaa Rush** | 15, lát sau thêm 30 | 8 giây | Đấm liên hoàn 2 giây (15 cú, mỗi cú 1). Cú trúng cuối cùng xong 2 giây thì người đối thủ lộn ngược lỗ chỗ, mất thêm 30 máu trong 2 giây (trúng ít cú thì ít đi theo phần). |
| 2 | **Zero Gravity** | 0 | 14 giây | Đứng chờ 1,5 giây. Ai đánh trúng thì nắm đấm bị lớp chắn tím chặn lại, rồi bay lên trời (cao 230), lơ lửng 5 giây: 2 giây đầu không làm được gì, 3 giây sau đánh và tung chiêu được mà không đi lại được. |
| 3 | **Self Inversion** | 0 | 25 giây | Bấm được cả lúc đang bị đánh, giữ, nhốt, ghim: thoát ra, 1 giây không gì đánh trúng, vẫn đi lại được, không ra đòn được. |
| 4 | **Rock Launch** | 4 × 8 | 8 giây | Lấy đà 0,48 giây, 4 mảnh đất bật lên rồi bay thẳng theo joystick. Dưới Stand phải có đất hay bục. |

Đĩa:
- **Mất đĩa Stand:** không gọi được Stand. Còn: Deadlock, Boot Kick, Guard Toss của Westwood; ba chiêu súng và đòn thường của Ringo; Muda Knife, Blink của DIO; Disc Throw của Whitesnake. Ai đánh thường bằng Stand thì chỉ còn **Bare Fist** (tự đấm, 5 máu, hồi 2,5 giây). Nội tại bắt vật bay của Sale cũng tắt.
- **Mất đĩa ký ức:** quên 2 ô chiêu ngẫu nhiên.
- **Mất cả hai:** 5 giây không nhặt lại được chiếc nào thì chết.
- Pucci trúng đòn thì mọi đĩa đang cầm rơi xuống đất; chủ của đĩa chạm vào là lấy lại.

Lái Stand từ xa: giữ nút đổi chiêu 0,35 giây để bật, giữ lần nữa để tắt. Pucci đứng yên, giữ nguyên hướng mặt (chỉ Stand quay), joystick lái Stand trong vòng bán kính 2400, dùng được mọi chiêu. Pucci đang choáng thì không bật, tắt, lái Stand được. Stand đi, nhảy, rơi như người chơi; giữ lên 0,5 giây thì bay, đẩy xuống chạm đất thì thôi bay. Tốc độ 7 px mỗi khung hình.
