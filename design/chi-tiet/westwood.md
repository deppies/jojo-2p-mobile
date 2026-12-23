# Viviano Westwood

Tách từ CLAUDE.md. Đổi chiêu, số liệu hay ngoại hình thì sửa ở đây và ở design/bo-chieu.md. Ghi chú wiki, ảnh gốc: design/ghi-chu/.

- Viviano Westwood (Stone Ocean) — Stand Planet Waves (không cận chiến): kéo thiên thạch từ vũ trụ về phía chính Westwood (như truyện);
  thiên thạch rơi CHẬM, đi qua người đối thủ rồi lao về Westwood và tan biến trước khi chạm hắn. Chỉ miễn nhiễm thiên thạch của CHÍNH MÌNH: hai Westwood đấu nhau thì thiên thạch người này đánh trúng người kia.
  Lối chơi (người dùng chốt): gọi thiên thạch rơi chậm rồi tìm cách cho đối thủ trúng: giữ lại (Cell Lock), đẩy vào đường bay (Baton Strike). Mã chiêu ở src/moves/westwood.js.
  Ngoại hình: to vai, tóc húi cua, mặt vuông, áo sơ mi xanh nhạt tay ngắn có phù hiệu vai, băng cổ tay đen, thắt lưng đen khóa vàng, quần navy, bốt nâu buộc dây (như anime), dùi cui đeo hông, hai bao da đen sau lưng.
  Planet Waves: người cao cơ bắp đỏ cam lộ thớ cơ, đầu nhỏ có ống động mạch vàng, hai nắp tai vàng, đệm vàng ở khuỷu, gối, cổ chân, khớp ngón tay (không có đệm vai); khi gọi thiên thạch thì một tay chỉ lên trời và ngửa đầu nhìn lên trời. Chỉ hiện khi gọi thiên thạch.
  Chiêu thường Baton Strike (10, hồi 2,5 giây; người dùng chuyển từ chiêu đặc biệt sang 2026-12-23): rút dùi cui ở hông vung lên tận sau lưng, dồn cả người quật ra (chân trước giậm tới khuỵu xuống, chân sau đạp duỗi, vệt lưỡi liềm, sóng xung kích; batonPose, batonStance), đánh bay đối thủ về sau khoảng 250 (trước là trượt lùi đứng thẳng, người dùng đổi 2026-12-23), không có iframe nên đang bay thiên thạch vẫn đánh trúng được.
  Chiêu đặc biệt 3 Cell Lock (4 + 7, hồi 6 giây; trước là chiêu thường): nhún lấy đà 0,39 giây, lao một quãng ngắn (với tới khoảng 160) kẹp cổ đối thủ từ sau lưng, cúi người ghì sát ngực 3 giây như cảnh khóa Jolyne (LOCKED!) rồi quật ra; né được, hụt thì khựng.
  Đang khóa Cell Lock vẫn đổi chiêu và tung được chiêu đặc biệt khác; đánh thường thì bị bỏ qua, để thả joystick không làm tuột tay (số liệu: lock trong khối TUNE đầu src/moves/westwood.js): Meteor Shower ghì 3,2 giây rồi quật ra (lúc đó thiên thạch chưa hiện, người chơi phải tự tìm cách cho trúng); Giant Meteor chỉ ghì tới lúc gọi xong rồi quật ra.
  Thiên thạch chắc chắn sẽ đâm vào hắn (viên bị hút về hắn, mảnh vỡ có đường rơi trúng người) thì khi tới gần bay chậm dần, nhỏ dần rồi tan thành khói bụi, KHÔNG được trông như chạm vào người (người dùng chốt 2026-12-23; meltNear). Mảnh vỡ chỉ bay ngang hay rơi bên cạnh thì KHÔNG tan, bay tiếp nguyên cỡ (willHit).
  Hai chiêu gọi thiên thạch:
  Meteor Shower (Westwood đứng yên, chỉ Planet Waves chỉ tay lên trời 0,7 giây, 4 giây sau khi tung chiêu thiên thạch mới hiện ra và nhắm chỗ đối thủ đang đứng lúc đó, rơi khoảng 1,7 giây: 5 viên x 5 xòe hình quạt quanh đối thủ làm khựng, viên thứ 6 nhắm giữa người 10 hất văng, rồi chụm về Westwood),
  Giant Meteor (40; gọi 1,1 giây, 6 giây sau khi tung chiêu mới hiện ra một viên r = 120, to gấp 10 viên của Meteor Shower, bay 3,2 giây theo đường THẲNG từ một điểm ngẫu nhiên trên trời về chỗ Westwood đứng lúc viên đá hiện ra; đường bay chốt từ lúc đó,
  KHÔNG hiện dấu báo trước nào (người dùng chọn); trúng rồi vẫn lao tiếp, mỗi viên trúng một lần; Westwood đi chỗ khác thì nó nổ xuống đất.
  Vỡ tung một phát (người dùng chốt 2026-12-23, KHÔNG vỡ dần): bay được 7 phần 10 đường thì mặt đá nứt đỏ, loé sáng rồi cả viên vỡ hết, 6 mảnh r khoảng 42 bắn ra mọi phía cùng lúc rồi rơi xuống, mỗi mảnh 15 và chỉ làm khựng. 40 là khi trúng viên to trước lúc vỡ.
  Mảnh là đạn thường không hút về Westwood, miễn nhiễm với chính hắn; Sale ghim được, cột Super Fly dội được).
  Thứ tự ô: 1 Meteor Shower, 2 Giant Meteor, 3 Cell Lock; hai chiêu đầu hồi 8 giây, Cell Lock hồi 6 giây.
  Lúc đang gọi: đòn nhẹ không cắt được, bị đánh văng, bị ghim cứng hay bị khóa cổ thì mất thiên thạch.
