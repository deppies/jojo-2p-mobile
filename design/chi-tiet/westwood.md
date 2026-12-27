# Viviano Westwood

Tách từ CLAUDE.md. Đổi chiêu, số liệu hay ngoại hình thì sửa ở đây và ở design/bo-chieu.md. Ghi chú wiki, ảnh gốc: design/ghi-chu/.

- Viviano Westwood (Stone Ocean) — Stand Planet Waves (không cận chiến): kéo thiên thạch từ vũ trụ về phía chính Westwood, tan ngay trước khi chạm hắn (như truyện).
  Lối chơi (người dùng chốt 2026-12-23, làm lại từ đầu): lính gác vật lộn, tay giữ và đẩy đối thủ, sát thương chính là vài viên thiên thạch nặng. Sợ kẻ nhanh, khó giữ. KHÔNG dùng dùi cui (chỉ đeo ở hông). Hiệu ứng gọn và nặng, riêng thiên thạch phải "đã". Mã: src/moves/westwood.js.
  Ngoại hình: to vai, tóc húi cua, mặt vuông, áo sơ mi xanh nhạt tay ngắn có phù hiệu vai, băng cổ tay đen, thắt lưng đen khóa vàng, quần navy, bốt nâu buộc dây (như anime), dùi cui đeo hông, hai bao da đen sau lưng.
  Planet Waves: người cao cơ bắp đỏ cam lộ thớ cơ, đầu nhỏ có ống động mạch vàng, hai nắp tai vàng, đệm vàng ở khuỷu, gối, cổ chân, khớp ngón tay (không có đệm vai); khi gọi thiên thạch thì một tay chỉ lên trời và ngửa đầu nhìn lên trời. Chỉ hiện khi gọi thiên thạch.
  Chiêu thường Guard Toss (4, hồi 2,5 giây): túm theo hướng joystick, giữ 1 giây rồi quăng, trong lúc giữ đẩy joystick đổi được hướng ném, đổi hẳn sang hướng khác thì phải đẩy trước lúc ném khoảng 0,2 giây (người dùng chốt 2026-12-23; giật vào ngực, ghì, nhấc vòng qua đầu ra sau, vụt cả người theo); hụt thì hở lâu. Tự thêm.
  Ô 1 Deadlock (6, hồi 12 giây; đòn khoá trong truyện): không lao, phải đứng sát; khoá 6 giây rồi quật, đối thủ lắc joystick mạnh nhất thì còn 4 giây (struggle). Đang khoá chỉ gọi được thiên thạch, không đá được. Hụt thì hở ngắn.
  Người bị khoá trúng thiên thạch VẪN bị giữ tới hết giờ. Khoá + hai viên = 111 trên 150 máu (người dùng chấp nhận).
  Ô 2 Boot Kick (25, hồi 6 giây; cảnh đá Jolyne vào đường bay): luôn hất chéo lên trời.
  Ô 3 Meteor Call (45, hồi 5 giây): gặp vật đặc, vách thì nổ, đối thủ núp được; bục mỏng thì xuyên qua (người dùng yêu cầu 2026-12-26). Ô 4 Giant Meteor (60, hồi 8 giây; chương 65): to hơn vừa phải, xuyên vật cản.
  Cách gọi: bấm nút, giữ joystick xoay hướng thiên thạch TỚI TỪ đâu, buông ra là gọi (không thành đánh thường). Không đẩy thì từ thẳng trên đầu. Đứng yên lúc chọn (trên không thì trôi theo đà), giữ bao lâu cũng được. Chỉ CHẾT mới cản được. Hướng luôn chếch xuống ít nhất 15 độ.
  Bay: tới nơi sau 3 giây kể từ lúc buông, bám theo Westwood, khoá đường bay ở 0,5 giây cuối. Tới sát Westwood thì tan; đâm đất thì nổ nhỏ cho đẹp, không sát thương. Hai viên cùng lúc trên trời được. Đang khoá mà gọi từ sau lưng thì viên đá tan trước khi tới đối thủ.
  Dấu hiệu: Planet Waves LUÔN chỉ thẳng lên trời, không mũi tên, không để lộ hướng. Khoảng 1 giây trước khi tới có đốm sáng nhỏ mờ ở xa, rồi vụt tới thành vệt trắng cực nhanh; trúng người mới bùng thành lửa (người dùng muốn như gốc: thường trúng rồi mới nhận ra).
  Hai Westwood đấu nhau thì trúng thiên thạch của nhau. Sale ghim được, cột Super Fly dội được; từ lúc đó nó là vật bay thường, nhưng hình vẫn là vệt sáng (người dùng yêu cầu 2026-12-27): bị ghim thì đứng im đúng dáng đang bay, phủ xanh; thả ra thì bay bằng vệt đó và nổ lửa lớn như lúc Westwood gọi (người dùng yêu cầu 2026-12-27). Chưa gõ, hết giờ rơi xuống thì chỉ có vòng sóng nhỏ.

## Máy: tính cách (2026-12-26)
Trúng Survivor nên hung hăng, say đánh nhau, tự nhận mình mạnh nhất (wiki): lao vào túm liền tay, ít né, không đứng ngoài nhử. Bài đánh: gọi thiên thạch, áp vào khoá, đứng sao cho đối thủ nằm trên đường bay.
Số: `temper` trong khối `ai` (EASY, NORMAL, HARD), `habits` (EXPERT) ở src/moves/westwood.js.
