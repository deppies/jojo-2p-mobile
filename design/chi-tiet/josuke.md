# Josuke Higashikata (Phần 4)

Bộ chiêu bàn với người dùng 2026-12-25, người dùng bảo làm cùng ngày. Tư liệu wiki: design/ghi-chu/josuke.md. Hình: src/figures/stick/josuke.js.

Người dùng đã chốt:
- Lối chơi: đặt bẫy, đa năng. Khắc tinh: kẻ cơ động, khó nhốt.
- Không bao giờ tự hồi máu (đúng truyện). Nổi điên vì bị chê tóc: để dành cho chiêu tối thượng, người dùng ra ý.
- Chiêu thường: một cú đấm nặng, không để lại mảnh vỡ (đã bàn rồi bỏ). Đấm vào tường của mình: tường vỡ luôn, tung ra thành các mảnh to (người dùng đổi 2026-12-25).
- Đấm liên hoàn: vào tường của mình thì tường vỡ, mảnh văng theo hướng đang đấm. Tường vỡ ở cú đấm mạnh cuối loạt, không vỡ giữa chừng.
- Tường: ngay trước mặt, trái hoặc phải theo joystick, cao ngang người (nhảy qua, đứng lên được), chặn mọi thứ kể cả Josuke. Sập khi hết giờ hoặc hết máu riêng.
- Tường mọc đúng chỗ đối thủ đứng: đối thủ bị Nhốt khoảng 3 giây, không tự thoát, không làm được gì trừ đổi chiêu. Josuke vẫn đánh trúng; mỗi đòn cũng trừ máu tường, tường vỡ thì đối thủ được thả.
- Chiêu máu, hai lần bấm. Lần 1: Crazy Diamond vẩy máu Josuke thành lưỡi liềm bay thẳng, không xoay; Josuke mất máu nhưng luôn còn ít nhất 1. Trúng thì đối thủ dính Vết máu tới khi mảnh trái tim được bắn.
  Lần 2: có Vết máu thì bắn mảnh vỡ hình trái tim đuổi theo, không né được, chỉ vật cản chặn; lần 1 trượt thì búng sỏi. Hồi chiêu tính từ lần 2, chưa bấm thì lượt vẫn còn.
- Dorarara Rush trúng CẢ đối thủ lẫn tường: đối thủ bị Nhốt, cú cuối không đánh bay nữa. Chỉ khi họ đang tự do; đang bị Nhốt sẵn thì cú cuối đánh bay như thường.
- Chiêu thứ 4, xe máy (ô 4, không phải chiêu tối thượng): lái xe đâm đối thủ, lái được sang trái và phải. Bị đánh trúng lúc lái thì xe nổ.
  Nhảy: Crazy Diamond đấm liên hoàn xuống xe (SMASH: 0,46 giây, 9 cú, chỉ để nhìn; người dùng yêu cầu 2026-12-26), xe vỡ ngay từ cú đầu, Josuke bay lên, rơi xuống thì Crazy Diamond hồi lại xe và lái tiếp.
  Bấm lại chiêu: Josuke bỏ tay lái, xuống xe, xe tự lao vào đối thủ, 2 giây sau nổ.
  Lái không giới hạn thời gian. Đâm trúng: đối thủ bị đánh bay, Josuke lái tiếp, đâm lại được. Xe nổ làm đau mọi người đứng gần, kể cả Josuke.
  Xe không người lái chạy thẳng, đâm trúng thì đánh bay, đủ 2 giây mới nổ. Xe đâm vào tường, vách (kể cả tường của Josuke) là nổ.
  Đang lái không đánh được; thả joystick thì xe chậm lại rồi dừng.
- Luật chung đã đồng ý: Crazy Diamond chỉ hiện khi ra đòn; tường chỉ dựng khi đứng trên đất hay bục, mỗi lúc một tường; thiên thạch thường nổ và phá tường, thiên thạch khổng lồ phá rồi đi tiếp;
  Sale ghim và trả được sỏi, lưỡi máu, mảnh trái tim; Ringo tua thì trả lại vết máu, tường, lượt bấm 2; dừng thời gian thì mảnh trái tim và tường đứng yên.

Số tạm (người dùng giao Claude đặt, chơi thử rồi chỉnh):
| Ô | Tên | Sát thương | Hồi |
|---|---|---|---|
| thường | DORA! | 15 | 2,5 giây |
| 1 | Dorarara Rush | 45 trong 2 giây, mảnh tường văng 16 (8 mảnh, mỗi mảnh 2) | 8 giây |
| 2 | Concrete Wall | 0; đấm đất rồi ghép khoảng 1,2 giây, đứng 12 giây, 40 máu, nhốt 3 giây | 12 giây |
| 3 | Blood Cutter (lần 1) | 15, Josuke mất 8 | – |
| 3 | Glass Heart (lần 2, có Vết máu) | 25 | 8 giây |
| 3 | Pebble Shot (lần 2, lần 1 trượt) | 10 | 8 giây |
| 4 | Motorcycle Rush: đâm | 20 | 15 giây, tính từ lúc hết xe |
| 4 | Xe nổ | 30, Josuke đang lái mất 15 | – |
| – | Mảnh đá khi DORA! vào tường | 64 (8 mảnh, mỗi mảnh 8) | – |

Chiêu 3 (người dùng chốt 2026-12-26): từ lần bấm 1 phải ít nhất 2 giây mới bấm 2 được (TUNE.cutter.wait); 3 giây mà lưỡi máu chưa trúng thì bấm 2 chuyển hẳn sang Pebble Shot, trúng muộn cũng không dính Vết máu (TUNE.cutter.turn). Đã dính Vết máu thì vẫn giữ Glass Heart.

Claude đặt, chờ người dùng xác nhận:
- Xe: gọi được khi đứng trên đất hay bục, lấy đà khoảng 0,5 giây (đánh trúng lúc này thì mất chiêu). Đâm lại cùng một người phải cách ít nhất 1 giây.
- Đòn nhẹ cũng làm nổ xe. Lúc xe đang vỡ (Josuke trên không) mà bị đánh trúng thì xe không ghép lại, hết chiêu, không nổ.
- Rơi xuống vực thì mất xe. Dừng thời gian: xe đứng yên, đòn dồn vào Josuke làm xe nổ lúc hết giờ. Ringo tua: xe trở về trạng thái 6 giây trước.
- Sale ghim được xe không người lái như vật bay, trả lại thì trúng Josuke; xe có người lái thì cú đấm làm nổ.

## Đã làm (2026-12-25), chờ chơi thử
Mã: src/moves/josuke.js (đầu file có giải thích trạng thái). Bản đồ hàm: design/ban-do-ma.md.
Những chỗ Claude tự quyết lúc viết mã, người dùng chưa xác nhận:
- Tường vỡ thành đúng 8 mảnh ghép nên nó, mỗi mảnh 8 với DORA!, 2 với cú cuối Dorarara Rush (người dùng tự chỉnh). Người đang bị nhốt mà trúng cú đấm mạnh: tường chỉ vỡ và sụp xuống tại chỗ, không bắn mảnh, không ăn thêm máu, người bị đánh bay (người dùng chốt 2026-12-26).
- Bị đánh lúc đang vẩy máu (lần 1) thì mất chiêu và phải hồi như thường. Bị đánh lúc bắn tim thì Vết máu vẫn còn.
- Trái tim bị Sale ghim rồi trả, hay cột Super Fly dội lại, thì chỉ bay thẳng, không đuổi nữa.
- Không đủ chỗ dựng tường (vực, vách, sát mép sân): hiện NO ROOM, không mất hồi chiêu.
- Cape Canaveral xoay trọng lực: tường vỡ, xe đang lái khựng lại rồi rơi theo Josuke. Colosseum ngủ gục, tráo xác: mất tường và xe.
- Super Fly: xe chạy qua được chân cột, 2 giây sau cột phóng ngược một chiếc xe thép về phía xe đã tới, húc 20, trúng ai (kể cả Josuke) thì vỡ, không nổ (người dùng yêu cầu 2026-12-26; trước đó chỉ là cú đấm thép ngắn, không tới ai). Xe không người lái đâm cột thì nổ, cột cũng phóng ngược xe thép. Bohemian Rhapsody: xe đâm được nhân vật truyện.
- Máy (viết lại 2026-12-25, người dùng yêu cầu dùng tường và bộ chiêu cho đúng):
  - Tường: dựng khi đối thủ đang chạy tới, sao cho ghép xong thì họ vừa tới nơi, hoặc khi họ còn đứng hở lâu đúng chỗ tường mọc. Họ đứng sát bên kia thì Rush xuyên qua để nhốt; hết Rush thì DORA! cho mảnh văng (chỉ khi gần, từ xa mảnh trượt gần hết).
  - Đang Rush trúng mà tường ở sau lưng họ: vừa đấm vừa bước ép tới để cú cuối nhốt họ.
  - Nhốt được rồi: Blood Cutter, Dorarara Rush (chưa có thì DORA!), rồi Glass Heart. Không đấm thường khi còn Rush, vì tường vỡ sớm.
  - Không dựng tường chỉ để che: đo 360 trận thì thắng 36% thay vì 42%.
  - Xe: gọi khi đối thủ ở xa; đâm trúng rồi, sắp bị đánh hay gần chết thì bỏ xe cho nó lao đi. Lưỡi máu và sỏi: EXPERT ngắm đón đầu.

## Người dùng yêu cầu thêm 2026-12-25 (đã làm)
- Concrete Wall: Crazy Diamond đấm liên hoàn xuống đất (0,48 giây, 8 cú), cú cuối làm các mảnh văng xa ra bốn phía (190 tới 320), khựng lại, bén lửa vàng rồi bay về ghép thành tường (0,8 giây, người dùng yêu cầu 2026-12-26). Mảnh đang bay chỉ để nhìn, không trúng ai. Ghép xong tường mới chắn và mới nhốt; bị đánh trúng trước cú cuối thì mất chiêu.
- Cú đấm mạnh (DORA! hay cú cuối Dorarara Rush) làm tường vỡ hết ra thành các mảnh to. Tường tự hết giờ hay bị người khác phá: các mảnh đổ xuống, không làm đau ai.
- Đồ được hồi phục (mảnh tường, xe máy lúc ghép, tim kính) có aura vàng, ghép xong thì tắt dần trong khoảng 1 giây (theo anime, design/ghi-chu/aura.md).
- Xe máy to gấp 1,4 lần (BIG trong josuke.js), dài hơn chiều cao Josuke như ảnh gốc; tầm đâm tăng theo.

## Máy: tính cách (2026-12-26)
Vào trận thì bình tĩnh, quan sát, nhiều mưu (wiki: dựng khiên bê tông, đặt bẫy bằng mảnh vỡ): thấy đối thủ chạy vào thì chọn sẵn ô tường, dựng đúng lúc họ tới. Tường 0,5 → 0,8 lần mỗi trận, tỉ lệ thắng không đổi.
Số: `temper` trong khối `ai` (EASY, NORMAL, HARD), `habits` (EXPERT) ở src/moves/josuke.js.

## Máy (sửa 2026-12-27)
Dorarara Rush: cách dưới 190 là chọn rồi tự bước vào (trước là 130). Máy của người khác thấy lưỡi máu bay tới thì nhảy qua (`cutterDanger`).
