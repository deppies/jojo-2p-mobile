# Enrico Pucci (Phần 6), Stand Whitesnake, C-MOON, Made in Heaven

Whitesnake và C-MOON: bộ chiêu, ngoại hình, tư thế đã duyệt 2026-12-27. Made in Heaven: chưa bàn. Đã viết mã Whitesnake và C-MOON 2026-12-27 (src/moves/pucci.js, src/discs.js), CHƯA test, chưa commit. Made in Heaven bàn sau. Tư liệu wiki: design/ghi-chu/pucci.md. Hình đã vẽ: src/figures/stick/pucci.js (sửa cho đồng bộ, người dùng duyệt 2026-12-27).

## Người dùng đã chọn (vòng 1, 2026-12-27)
- Một Pucci, đủ cả ba Stand, đổi Stand ngay trong trận.
- Lối chơi: mưu mô, đánh úp (ít đòn, rình lúc đối thủ hở) và quấy phá (làm đối thủ mất chiêu, rối điều khiển).
- Cape Canaveral: có người chơi Pucci thì Pucci, C-MOON của map không hiện ra (trọng lực: xem mục Trọng lực lấy Pucci làm tâm).
- Tính vào bản 1.0.
- Chiêu tối thượng: người dùng đưa ý tưởng, đừng đề xuất.

## Người dùng đã chọn (vòng 2, 2026-12-27)
- Tiến hoá một chiều: Whitesnake → C-MOON → Made in Heaven, lên rồi không quay lại tới hết trận.
- Lên C-MOON: người chơi tự bấm một chiêu, lúc đó đứng hở và có thể bị phá. Cách lên Made in Heaven và bộ chiêu của nó: bàn sau.
- (bỏ) Trọng lực xoay cả map theo Pucci: đã thay bằng mục Trọng lực lấy Pucci làm tâm, không phải vẽ thêm cảnh map.
- Mỗi Stand một bộ chiêu riêng hoàn toàn: một đòn thường và 4 ô.
- Whitesnake: rút đĩa Stand, rút đĩa ký ức, đâm xuyên từ sau lưng, bắn súng, đấm liên hoàn.
- C-MOON: đấm lộn ngược, tự lộn ngược thân để né đòn, đẩy mọi thứ rơi ra xa Pucci, đấm liên hoàn.

## Người dùng đã chọn (vòng 3, 2026-12-27)
- (bỏ) Xoay map ở Cape Canaveral trước: đã thay như trên.
- Có C-MOON thì Pucci đi tới tường là tự bước lên, mặt đó thành sàn. Pucci điều khiển được C-MOON từ xa để đánh; C-MOON cũng đi được trên tường.
- Đòn thường của Whitesnake là cú đấm, luân phiên giữa đĩa ký ức và đĩa Stand; một ô chiêu riêng dùng để rút chiếc đĩa đó ra.
- Tiến hoá chung ô với chiêu mới: tạo ảo ảnh để phản đòn.
- Mất đĩa Stand: mất hẳn Stand, chỉ còn chiêu không cần Stand. Mất đĩa ký ức: mất 2 chiêu ngẫu nhiên. Lấy lại bằng cách nhặt đĩa rơi trên đất.
- Đâm: hướng nào cũng trúng, từ sau lưng thì đau hơn nhiều.
- Súng: vài phát liên tiếp, mỗi phát yếu.

## Người dùng đã chọn (vòng 4, 2026-12-27)
- Đấm trúng thì một chiếc đĩa lòi ra khỏi đầu đối thủ, tự động luân phiên ký ức rồi Stand; vài giây không rút thì tụt vào lại.
- Rút được thì Pucci CẦM đĩa, ném đi được. Đang cầm mà bị đánh thì đĩa rơi xuống đất, đối thủ nhặt lại được. Bấm rút khi chưa có đĩa nào lòi: vẫn đánh trúng nhưng yếu.
- Mất đĩa Stand: ai cũng còn một cú đấm tay không, yếu (đòn mới dùng chung cho mọi nhân vật).
- Mất cả hai đĩa: 5 giây sau chết nếu không lấy lại được đĩa.
- Ảo ảnh phản đòn: Pucci đứng chờ, bị đánh trúng thì đó là ảo ảnh, tan chảy; Pucci hiện ở sau lưng đối thủ, không mất máu (ngoại lệ của luật không có miễn đòn); đối thủ dính acid, mất máu dần.
- Các ô của Whitesnake: rút đĩa; ảo ảnh (bấm) và tiến hoá (giữ); đâm (bấm) và bắn súng (giữ); đấm liên hoàn.
- Tiến hoá: giữ nút thì Pucci đọc 14 câu, mỗi từ 1 giây, thả ra thì dừng. Mọi đòn phá được, phần đã đọc được giữ. Dùng được ngay đầu trận.

## Người dùng đã chọn (vòng 5, 2026-12-27)
- Ném đĩa: giữ ô rút đĩa; chỉ để vứt ra xa, không gây sát thương.
- Mất cả hai đĩa: lấy lại một chiếc bất kỳ là thoát chết. Pucci bị đánh thì rơi hết đĩa đang cầm.
- Đĩa rơi xuống vực, ra ngoài map thì hiện lại trên mặt đất gần đó.
- Tiến hoá lúc đang cầm đĩa: vẫn cầm, vẫn rơi khi bị đánh.
- Điều khiển Stand từ xa: cả Whitesnake lẫn C-MOON. Bật bằng cách giữ nút đổi chiêu; Pucci đứng yên; Stand đi trong một hình tròn quanh Pucci; dùng được mọi chiêu.
- C-MOON, đòn thường: đấm lộn ngược, đối thủ mất máu liên tục tới khi bị đấm lại. Đấm xuống mặt đất cũng làm đất lộn ngược, nhốt đối thủ (3 giây, chi tiết đang hỏi).
- C-MOON, thay chiêu đẩy ra xa bằng phản đòn: đứng chờ, đối thủ đánh trúng thì bị lơ lửng lên trời.
- C-MOON, tự lộn ngược thân: bấm được cả khi đang bị đánh, để thoát chuỗi đòn.

## Người dùng đã chọn (vòng 6, 2026-12-27)
- Điều khiển từ xa: giữ nút đổi chiêu một lần để bật, giữ lần nữa để tắt. Pucci bị đánh thì mất máu, Stand cũng bị đánh bay; đang choáng thì không bật, tắt, lái được, hết choáng lái tiếp (người dùng đổi 2026-12-28).
- Người bị lộn ngược mất 2 máu mỗi giây, tới chết nếu không bị đấm lại; chỉ đòn thường của C-MOON mới làm khỏi.
- Đấm một cú xuống đất, 3 giây sau chỗ đó mới lật lên, ai đang đứng đó thì bị nhốt.
- Phản đòn của C-MOON: Pucci không mất máu; đối thủ lơ lửng 5 giây, 2 giây đầu không làm được gì (ngoại lệ của luật trọng lực tác động mọi lúc).
- Tự lộn ngược: thoát được cả túm, khoá, nhốt; bất tử 1 giây và di chuyển được trong lúc đó (ngoại lệ của luật không có miễn đòn); cái giá là hồi chiêu lâu.
- Made in Heaven (cách lên, bộ chiêu): bàn lúc khác.

## Người dùng đã chọn (vòng 7, 2026-12-27)
- Duyệt bảng chiêu, đổi: đấm liên hoàn luôn ở ô 1. Ô còn lại của C-MOON là Rock Launch: đập xuống đất, các mảnh đất bay về phía trước.
- Đất lật chỉ giữ chân, 5 giây, vẫn đánh và tung chiêu được (người dùng đổi 2026-12-28; trước là khoá hết 2 giây). Tự thêm: bị đánh văng không bật ra. Lơ lửng: 3 giây sau thì đánh và tung chiêu được, không đi lại được.
- Hình đã vẽ phải sửa cho đồng bộ với các nhân vật hiện có, theo đúng quy trình ở cach-ve.md.
- Tạo dáng: Pucci lúc đầu theo Enrico_Pucci_Anime_Render.png; Whitesnake theo Whitesnake_ASBR_Render.png; Pucci trăng non theo Pucci_Final_ASBR_Render.png (người dùng gõ "s4", hiểu là P4); C-MOON theo C-MOON_ASBR_Render.png.
- Tư thế ra chiêu: người dùng muốn xem phác thảo trước khi duyệt.

## Người dùng đã chọn (vòng 9, tư thế, 2026-12-27)
- Disc Punch: đấm bằng nắm tay. Disc Steal: một tay giữ đối thủ trước, tay kia mới rút đĩa.
- Melting Illusion: Pucci dang một tay, lộ sơ hở để dụ.
- Fourteen Words: Pucci bế Green Baby đọc; đủ 14 từ thì Green Baby nhập vào một cánh tay của Pucci, rồi có C-MOON.
- Heart Pierce: đâm xuyên bằng tay, không dùng dao, giữ một nhịp rồi rút, đối thủ gục. Pistol: hai tay cầm súng.
- Inversion Punch: đấm như đấm thường, không lao từ trên xuống.
- Self Inversion: thân trên lõm hết vào trong, chỉ còn thân dưới, xong thì trở lại.
- Rock Launch: giáng hai nắm đấm, 4 mảnh bật lên bay cùng lúc.
- Ushaa Rush: Pucci không khuỵu, đứng một tay chỉ. Zero Gravity: Pucci đứng đúng dáng tạo dáng. Lái Stand từ xa: Pucci khoanh tay.
- Động tác tham khảo video Stand Sound Profiles của Whitesnake và C-MOON trên YouTube (ghi ở design/ghi-chu/pucci.md).

## Hiệu ứng lòi đĩa (người dùng yêu cầu làm lại cho giống anime/manga, 2026-12-27, DUYỆT)
- Khe sáng tím nứt ở thái dương, ôm sát theo đường cong của đầu (người dùng yêu cầu; lúc viết mã phải khớp mép đầu, tóc, mũ của từng nhân vật), tia sáng loé ra; đĩa trượt ra theo mặt phẳng của nó nên nhìn dẹt, nửa còn nằm trong đầu; chất nhầy trắng bạc kéo sợi. Hết giờ thì trượt vào lại.
- Theo: đĩa lòi nửa, chếch, in hình và chữ: Whitesnake_dragging_away_Jotaro's_DISCs.png; khe tím, đĩa nhìn dẹt: Mcqueen_knocked_out.png; chất nhầy: FF_DISC_removal.png; tia sáng: Whitesnake_taking_Jotaro's_DISCs_anime.png. Tự thêm: thứ tự nứt khe, bật ra, trượt vào lại; bỏ vệt máu của bản manga.
- Vẽ lại 2026-12-28 (người dùng: đĩa che hết mặt, muốn mặt có khe và đĩa lòi ra từ đó). Theo anime Phần 6, cảnh Jotaro bị rút đĩa: khe mảnh cong vắt ngang mặt ở tầm mắt, trong khe đen ánh tím đỏ có đốm sáng, đĩa nằm gần ngang nên nhìn rất dẹt, trượt ra từ khe; rút đĩa xong khe trống khép lại dần (`puc.cut`, 1,1 giây). Chỉ thấy phần đĩa đã trượt ra (khoảng một nửa; người dùng bảo giấu bớt và thu nhỏ khe, 2026-12-28), phần còn lại nằm trong khe, không vẽ (`cutPen` cắt hình thật ở miệng khe; bẻ cong khung vẽ thì bộ vẽ nhanh trong game bỏ qua). Tự thêm: anime lòi hai đĩa một lúc, game mỗi lần một đĩa; cỡ đĩa to hơn thật cho dễ thấy.
- Đĩa cầm trong tay (Pucci cầm, Whitesnake tạo dáng, lúc vừa rút): cầm ở mép, đĩa chìa ra khỏi đầu ngón tay, ngón cái đè lên, không che tay (`gripDisc`, src/discs.js; 2026-12-28). Đĩa ở tay sau vẽ sau người (`drawHeld`, gọi từ Fighter.draw).
- Mã hình: `popDisc` trong src/figures/stick/pucci.js. Xem: design/phac-thao-pucci.html.

## Bảng chiêu (người dùng duyệt 2026-12-27 sau khi sửa thứ tự và thêm Rock Launch; tên và số còn tạm)
Hồi tính bằng giây. Hai chiêu chung ô thì hồi chung cả ô.

| Stand | Nút | Tên | Sát thương | Hồi | Làm gì |
|---|---|---|---|---|---|
| Whitesnake | thường | Disc Punch | 12 | 2,5 | đĩa lòi ra 4 giây |
| Whitesnake | 1 | Uoshaa Rush | 37,5 trong 2 giây | 8 | đấm liên hoàn dùng chung |
| Whitesnake | 2 bấm | Disc Steal | 10, chưa có đĩa lòi: 30 | 6 | rút đĩa, Pucci cầm |
| Whitesnake | 2 giữ | Disc Throw | 0 | 2 | ném hết đĩa đang cầm theo joystick |
| Whitesnake | 3 bấm | Melting Illusion | acid 20 trong 5 giây | 12 | chờ 1,5 giây |
| Whitesnake | 3 giữ | Fourteen Words | 0 | 2 | đọc 14 từ, trung bình mỗi từ 1 giây (theo bản thu), tổng 14 giây |
| Whitesnake | 4 bấm | Heart Pierce | 25, từ sau lưng 45 | 8 | lấy đà 0,5 giây, tầm khoảng 180 |
| Whitesnake | 4 giữ | Pistol | 6 mỗi phát, 4 phát | 10 | bắn theo joystick |
| C-MOON | thường | Inversion Punch | 8, rồi 2 mỗi giây | 2,5 | đấm xuống đất thì 3 giây sau đất lật, kẹp chân 5 giây |
| C-MOON | 1 | Ushaa Rush | 30 trong 2 giây | 8 | đấm liên hoàn dùng chung |
| C-MOON | 2 | Zero Gravity | 0 | 14 | chờ 1,5 giây, đối thủ lơ lửng 5 giây |
| C-MOON | 3 | Self Inversion | 0 | 25 | thoát mọi thế giữ, bất tử 1 giây |
| C-MOON | 4 | Rock Launch | 4 mảnh, mỗi mảnh 8 | 8 | đập đất, 4 mảnh bay thẳng theo joystick, trúng thì đánh bay (người dùng chọn 2026-12-27) |
| mọi người | thường, lúc mất đĩa Stand | Bare Fist | 5 | 2,5 | đấm tay không |

Vòng tròn điều khiển từ xa: bán kính 1200 (trước là 600, người dùng bảo tăng gấp đôi 2026-12-28).

## Tư thế ra chiêu (sửa theo vòng 9, 2026-12-27, người dùng đã DUYỆT, Heart Pierce sửa thành đâm bằng tay không)
Phác thảo ba khung mỗi chiêu: design/phac-thao-pucci.html. Tên ảnh là tên file trên jojowiki.com. Thu về: cả hai trở lại dáng đứng, Stand tan đi.

| Chiêu | Pucci | Stand | Nguồn |
|---|---|---|---|
| Disc Punch | đứng thẳng, một tay sau lưng | kéo nắm tay xa ra sau, quăng cả thân tới, đấm vào trán, đĩa lòi ra | video Whitesnake phần 2, 0:46; đĩa lòi sau khi chạm: chữ trên wiki |
| Uoshaa Rush | chúi người, một tay chỉ | khom thật thấp, đầu chúi, nắm đấm toả ra trước | video Whitesnake phần 2, 1:22; Whitesnake_UOSHA.png |
| Disc Steal | chìa tay nhận đĩa | một tay giữ đối thủ, tay kia giật đĩa, đưa cho Pucci | giữ người bằng một tay: video phần 2, 2:08; đưa đĩa cho Pucci: video kreiz, 2:49 |
| Disc Throw | vung tay ném đĩa ngang | không ra | tự thêm |
| Melting Illusion | dang một tay lộ sơ hở; trúng đòn thì chảy thành chất nhầy trắng xanh | hiện sau lưng đối thủ cùng Pucci | chất nhầy: video phần 1; dùng để phản đòn là tự thêm |
| Fourteen Words | quay lưng về phía đối thủ, ngả người, cúi đầu, hai tay ôm Green Baby áp ngực, đầu em bé gác ngoài tay; đủ 14 từ thì em bé nhập vào một cánh tay | không ra; đủ 14 từ thì C-MOON hiện ra | ôm: video ASBR trên wiki, Pucci_(Final)_ASBR_22H.mp4; cảnh nhập vào tay là tự chế (người dùng chốt) |
| Heart Pierce | đứng sát sau Stand, chúi tới | đâm tay xuyên qua người, bàn tay ló ra phía bên kia; bàn tay để như hình Whitesnake sẵn có, không vẽ thêm tay hay mũi nhọn, giữ một nhịp rồi rút | Weather_Report_death_anime.png; bàn tay duỗi: video phần 2, 0:55 |
| Pistol | đứng nghiêng sau Stand | hai tay cầm súng, chân dạng, giật sau mỗi phát | súng: video kreiz, 3:53; hai tay là ý người dùng |
| Inversion Punch | đứng thẳng, một tay sau lưng | khom thấp, hai tay dang, vọt tới đấm thẳng | dáng khom: video C-MOON, 1:24 |
| Ushaa Rush | đứng, một tay chỉ | chúi người đấm liên hoàn | C-MOON_USHAA_Punch_Rush.png, Pucci đứng là ý người dùng |
| Zero Gravity | dáng tạo dáng (tay đặt thắt lưng) | dáng tạo dáng (hai tay giơ ngang đầu) | phản đòn là tự thêm |
| Self Inversion | thân trên lõm hết vào trong, còn thân dưới, rồi bật lại | chạm tay vào Pucci | trong truyện chỉ lộn cái đầu (video C-MOON, 4:33); cả thân trên là ý người dùng |
| Rock Launch | khuỵu gối, tay hất tới trước | hai nắm đấm giáng xuống, 4 mảnh bật lên rồi bay cùng lúc | lật gạch lát sàn: chữ trên wiki; động tác tự thêm |
| Điều khiển từ xa | đứng yên, khoanh tay | đi, đánh như thường | tự thêm |

## Lúc viết mã (2026-12-27): những chỗ tự quyết, người dùng chơi thử rồi chỉnh
- Lơ lửng 5 giây: 2 giây đầu khoá hết, 3 giây còn lại đánh và tung chiêu được mà không đi, nhảy được.
- Đĩa bị giật: Pucci cầm trên tay; ném ra hay rơi xuống thì chỉ chủ của đĩa nhặt được, sau 0,45 giây.
- Đang lộn ngược thân thì không ra đòn được.
- Túm (Guard Toss, Deadlock) không tính là "đánh trúng" nên không kích hoạt Melting Illusion, Zero Gravity.
- C-MOON lái từ xa đi được trên mọi bề mặt (xem mục Trọng lực lấy Pucci làm tâm).
- (bỏ kiểu map xoay khi Pucci đi sát mép, xem mục Trọng lực lấy Pucci làm tâm)
- Bị giật đĩa hay lộn ngược khi tráo xác ở COLOSSEUM: đĩa theo linh hồn, acid và vết lộn ngược theo cơ thể.
- Máy cầm Whitesnake (sửa 2026-12-28): họ ở xa hay còn hở lâu thì đọc từ, sát người thì phản đòn. Phản đòn xong thì nối đòn ngay trong 1 giây họ choáng (người dùng góp ý): có đĩa lòi thì Disc Steal, không thì Heart Pierce từ sau lưng, còn hồi thì chặt hay đấm liên hoàn. Ô được chọn sẵn từ lúc đang chờ phản đòn. Ngoài ra Disc Steal, Heart Pierce chỉ tung lúc họ còn hở đủ lâu.
- Máy cầm C-MOON: đấm thường trúng MỘT cái là họ lộn ngược, tự mất máu tới chết; đấm thường nữa là khỏi (người dùng nhắc 2026-12-28). Nên họ chưa lộn thì đấm trước đã; lộn rồi thì không đấm thường vào người nữa, giữ khoảng cách, chỉ vào tung chiêu lúc họ hở, bị áp sát thì C-MOON về với Pucci; vẫn đấm xuống chân họ để đất kẹp. Lái từ xa cũng theo luật này.
- Máy lái Whitesnake từ xa (2026-12-28): họ ở xa Pucci thì thả ra, vòng ra sau lưng họ lúc họ hở, hết đòn thì lùi ra ngoài tầm, đứng xa thì bắn súng, sát thì Heart Pierce; họ vào gần Pucci, hay họ ngã, văng xa (tranh thủ đọc từ) thì gọi Stand về. Chỉ đọc từ khi họ còn hơn 1,5 giây mới đánh tới. Số: `PILOT`, `READ` trong pucci.js.
- Máy đối thủ khi gặp Stand đang lái (2026-12-28): Pucci ở gần thì đánh Pucci, Stand gần hơn hẳn thì đánh Stand; đổi mục tiêu chậm một nhịp theo mức khó. Mã: `ai.decoy` (pucci.js), `ComAI.target`, `atDecoy` (aisense.js).
- Máy săn đĩa (2026-12-28, người dùng góp ý): đĩa đã lòi thì làm họ choáng trước (vào gần 260 là chờ phản đòn bằng Melting Illusion) rồi mới Disc Steal; họ ở xa thì lái Stand tới giật. Không liều giật lúc họ rảnh tay: đo 62 lần, họ choáng trúng 14/16, không choáng 9/46. Lúc cầm đĩa Pucci gây 6,3 máu mỗi giây, chỉ mất 2,6. Không có đĩa lòi thì chỉ thả Stand khi họ cách trên 600, họ vào gần 300 thì gọi về. Số: `HUNT`, `PILOT`.
- Đang lái mà không đẩy joystick thì mọi chiêu ra theo hướng Stand quay mặt, không theo Pucci (người dùng báo 2026-12-28: trước đây ô 4 của Whitesnake bị sai).
- Ai mất đĩa thì máy của họ tự đi nhặt.

## Người dùng góp ý sau khi chơi thử (2026-12-28), đã sửa, chờ duyệt
- Melting Illusion: người đánh trúng ảo ảnh choáng thêm 1 giây; Pucci có aura (cả lúc đứng chờ lẫn lúc phản đòn).
- Disc Steal lúc chưa có đĩa lòi: vẫn cầm đối thủ rồi chặt một phát, tóe máu. Tổng 30 máu (người dùng chốt 2026-12-28, trước là 5).
- Heart Pierce: tóe máu, rút tay ra từ từ, đối thủ ngã 1 giây.
- Self Inversion: aura chỉ ở nửa thân dưới, C-MOON đứng sau lưng tạo dáng.
- Whitesnake tạo dáng: lùi xa ra sau để Pucci không che.
- Rock Launch: C-MOON đập hẳn xuống đất.
- Inversion Punch: chỗ trúng lộn ngược thấy rõ, máu tóe liên tục.
- Ushaa Rush: lúc đấm chỉ 15; 2 giây sau khi đấm xong thì người lộn ngược lỗ chỗ, mất 30 máu trong 2 giây. Tự thêm: trúng ít cú thì 30 này ít đi theo phần; trong lúc chờ vải ở những chỗ sắp lật hơi bị hút vào; Inversion Punch không chữa các lỗ này.

Lượt hai, cùng ngày, chờ duyệt:
- Heart Pierce: lỗ thủng ở cả trước lẫn sau người, hẹp để thấy tay ở hai phía. Đối thủ chỉ bắt đầu ngã khi tay đã ra hẳn: khuỵu gối, quỳ, rồi đổ sấp từ từ. Tự thêm: lúc xuyên người tay Whitesnake vươn dài hơn thường một chút, không thì thân đối thủ che hết.
- Disc Steal chưa có đĩa: giơ tay thẳng lên trời lấy đà rồi mới chặt.
- Lộn ngược (Inversion Punch, Ushaa Rush) theo cảnh trên YouTube: một điểm trên người, mọi thứ xoáy và thọt vào điểm đó; bỏ thịt và xương bung ra. Ushaa Rush: nhiều điểm nhỏ rải trên người.
- Bẫy của C-MOON (người dùng yêu cầu 2026-12-28): mặt đất lộn ngược, hai mảng đất uốn cong lên giữ đối thủ. Bỏ dấu hiệu màu xanh; trong 3 giây chờ không vẽ gì.
- Zero Gravity theo cảnh Jolyne đấm Pucci (tập 34): nắm đấm bị chặn bởi lớp cong tím than viền loé hồng và xanh, rồi người đánh bay lên trời, lộn ngược, tay với xuống; gạch đá quanh Pucci cũng bay lên. Tự thêm: C-MOON đứng sau lưng Pucci lúc chờ để thấy rõ lớp chắn; bay cao 230 (trước là 150).
- Lái Stand từ xa: dưới đất, trên bục và trên tường thì đi bằng chân; thả joystick là dừng (lỗi cũ: hướng vừa thả còn giữ 0,6 giây cho cú đấm nên Stand đi tiếp). Tốc độ giảm từ 10 xuống 7, nhịp bước chậm lại (người dùng bảo hơi nhanh, 2026-12-28).
- Lái Stand từ xa: Stand quay thì Pucci giữ nguyên hướng (`puc.out.face`; Disc Throw và lúc tạo dáng phản đòn xong thì Pucci tự quay vì chính Pucci làm). Melting Illusion lúc đang lái: đánh trúng Stand hay trúng Pucci đều phản đòn; trúng Stand thì Stand tan, trúng Pucci thì Pucci tan; cả hai đều hiện ra sau lưng đối thủ và tắt lái.
- Self Inversion: bỏ các vòng xoay.

Lượt ba, cùng ngày, chờ duyệt:
- Disc Steal: tay chặt giơ thẳng đứng qua đầu, CHỈ cánh tay động đậy, thân Whitesnake đứng yên. Tự thêm: tay dài hơn thường một chút lúc giơ, không thì khuất sau mũ.
- Lộn ngược: KHÔNG xoáy. Áo quanh đó bị hút về một điểm lõm, nếp gấp tối thẳng chụm vào điểm đó, không được tràn ra ngoài người (thay cho kiểu xoáy ở lượt hai).

Lượt bốn, cùng ngày, chờ duyệt:
- Lộn ngược phải sinh động: cái lỗ đang hút thịt xung quanh vào. Lỗ nuốt theo nhịp 0,62 giây, thớ thịt trôi vào càng gần càng nhanh, áo gợn sóng dồn về lỗ.
- Vết trên thân không được che cánh tay: vẽ dưới tay trước. Tự thêm: vết lệch về phía ngực một chút để tay buông không che hết.
- Disc Steal: lúc giơ và chặt, tay Whitesnake nằm trước đầu.
- Sửa lỗi: đấm chéo xuống đất không đặt được bẫy vì tay với không tới (chỉ góc từ 60 độ mới chạm). Giờ C-MOON lao thấp tới khi nắm đấm chạm đất (`digTo`, `invert.dig`).
- Số ở bảng chiêu bên trên là lúc duyệt ban đầu; số đang dùng: design/bo-chieu.md.

## Trọng lực lấy Pucci làm tâm (người dùng chốt 2026-12-28, đã viết mã, chờ người dùng chơi thử)
Thay hẳn kiểu xoay cả map ở trên. Theo truyện: mọi thứ rơi RA XA Pucci, đất thành như vách đứng (ghi-chu/pucci.md).
- Luôn chạy suốt lúc Pucci đang ở dạng C-MOON (59a), trong toàn map (60a), ở mọi map (63a).
- Đối thủ rơi ngang thật: rơi ra xa Pucci tới khi đụng mặt bên đồ vật hay mép map, rồi đứng ngang trên đó, đi, nhảy, đánh như thường (61a). Rơi kiểu này không mất máu.
- Chỉ tác động lên người, không tác động lên đạn và vật bay (62b).
- Cape Canaveral lúc không ai chọn Pucci: Pucci của map cũng dùng kiểu này, map không xoay nữa (64b).
- Pucci đi lên được mặt bên của đồ vật (quầy vé, bồn cây) và mép map; đang ở trên nóc mà đi tiếp thì vòng qua góc xuống mặt bên.
- Camera KHÔNG xoay, cảnh luôn đứng thẳng. Xa nhau quá thì chia đôi màn hình (map.md).
- Joystick theo chân nhân vật, y như lúc đứng dưới đất: trái phải là đi dọc mặt đang đứng, lên là nhảy khỏi mặt đó, hướng nhắm cũng vậy. Đứng ở tường phải thì đẩy phải là đi lên.
- Ở trên đầu Pucci thì rơi thẳng LÊN TRỜI, ở dưới Pucci thì bị đẩy xuống, đứng dưới đất (người dùng chốt 2026-12-28).
- Pucci và C-MOON đi được trên MỌI bề mặt: tường, trần, mặt bên và mặt dưới đồ vật (người dùng chốt 2026-12-28). Pucci cứ đẩy tới là tự bước qua góc; bục mỏng thì vòng thẳng sang mặt kia. Ấn xuống lúc đang trên tường, trần KHÔNG làm rơi về đất (người dùng chốt 2026-12-28).
- Stand lái từ xa đi đứng như người chơi (người dùng chốt 2026-12-28): đi bộ, rơi theo trọng lực, đẩy lên là nhảy, gạt xuống là tụt qua bục, GIỮ lên 0,5 giây (`remote.hold2fly`) mới bay. Nhảy cao bằng người (cùng lực nhảy, cùng sức cản không khí). Đang ra đòn hay đang khựng thì không nhảy, không tụt bục, không cất cánh, như người chơi (người dùng báo 2026-12-28). Lúc bay thì đẩy hướng nào bay hướng đó, thả ra là đứng lại giữa trời; đẩy vào đất là đáp xuống. C-MOON tự bước qua góc và đi trên mọi bề mặt y như Pucci, joystick tính theo chân C-MOON; đang bay mà đẩy vào tường, trần, mặt dưới đồ vật thì bám vào; mặt dưới bục mỏng vẫn giữ lên thêm 0,4 giây thì chui qua. Mã: `walkOut`, `flyOut`, `roundOut`; mặt đang đứng là `puc.out.lay`.
Tôi tự đặt, người dùng chưa chốt: giữ joystick mà bước qua góc thì giữ nguyên chiều đi tới khi thả ra (`flipInput`); khe dưới đồ vật thấp hơn 215 thì Pucci không chui vào; máy cầm Pucci thả C-MOON đuổi theo đối thủ bị đẩy ra xa; rơi lên trời thì đụng mặt dưới đồ vật, trần map (`def.ceil`) hay tới độ cao -700 thì đứng ngược đầu ở đó; đứng ngược thì đẩy phải vẫn đi sang phải màn hình (`flipInput`); lệch quá khoảng 50 độ so với phương đứng thì tính là rơi ngang; C-MOON không bị kéo; Pucci của map bật C-MOON 9 giây, nghỉ 10 giây (để hai người không bị tách mãi).
Chưa làm được: Erase không khoét được đất, đồ vật lúc đang đứng ngang; tường của Josuke, rễ của Giorno, bẫy đất của Pucci chỉ tác dụng với người đứng cùng chiều; ếch, đĩa rơi theo chiều của chủ nó.
Mã: src/gravity.js. Số: `gravity` trong TUNE của src/moves/pucci.js, `pucci` trong TUNE của src/stages/cmoon.js.


## Tiếng
Whitesnake ghép 2026-12-28 từ ba mp3 người dùng đưa kèm mốc giây; kho ở design/kho-tieng/whitesnake-1, -2, -3, mốc ghi trong chu-thich.json. C-MOON, 14 từ: bảng ở dưới.
| Lúc nào | Tiếng (file, mốc gốc) |
|---|---|
| Disc Punch: lấy đà, trúng, đĩa lòi ra | uosha_punch (2, 1:59), uosha_punch_hit (1, 2:33), disc_pop, 2, 3 (1, 2:35; 1, 3:51; 2, 0:22) |
| Đĩa tự trượt vào, nhặt lại đĩa | disc_back, 2, 3 (1, 3:46; 1, 4:01; 2, 0:25) |
| Uoshaa Rush | uosha_rush (2, 1:23), trúng: uosha_rush_hit (1, 4:12) |
| Disc Steal: lấy đà, tóm, giật; chưa có đĩa thì chặt | steal_line, disc_grab (1, 2:42), disc_take (2, 1:46); ws_chop tới ws_chop4 (2, 0:47, 0:56, 1:51, 1:57) |
| Disc Throw, đĩa chạm đất | throw_line, disc_throw (1, 4:20), disc_drop (1, 4:10) |
| Melting Illusion: đứng chờ, bị đánh trúng | illusion; melt (3, 0:20), illusion_line (1, câu trước "kestenai") |
| Heart Pierce | pierce_line "kurose" (1, 4:27), pierce_hit, 2 (2, 1:10, 1:19) |
| Pistol | pistol_line "omina koto" (1, 4:27); tiếng súng dùng lại gun_fan của Ringo |
| Fourteen Words đủ 14 từ | merge (2, 1:34), evolve (3, tiếng ngân 1:53 chồng lên tiếng rền 1:54) |
| Stand hiện ra, tạo dáng, bật lái từ xa | stand_out_pucci (1, 4:12), pose_pucci (2, 0:44), ws_call (1, 4:12) |

Tôi tự xếp, người dùng chưa chốt: ba câu của Whitesnake ("omina koto" cho Pistol, "kurose" cho Heart Pierce, câu trước "kestenai" cho lúc ảo ảnh tan); câu ở 0:44 dành cho tạo dáng, vì Stand hiện ra mỗi cú đấm mà nói cả câu thì quá nhiều.
Nhiều bản thay phiên: `sfxTurn` (src/audio/sfx.js). Câu nói lúc ra chiêu: `PUCCI_LINES` (src/audio/watch.js).
### Tiếng C-MOON và 14 từ (ghép 2026-12-28)
Kho: design/kho-tieng/cmoon-3 (tai-ve/cmoon 3.mp3, mốc giây người dùng đưa là của file này), cmoon-2 (cmoon 2.mp3), fourteen-words (14 words.mp3). cmoon-1 (cmoon.mp3): không dùng trong game.
| Lúc nào | Tiếng (mốc gốc trong cmoon 3.mp3) |
|---|---|
| Đọc 14 từ | word_1 tới word_14, dừng ở "himitsu no kotei"; mỗi từ dài đúng bản thu (`PACE`), cả 14 từ vẫn 14 giây; thôi đọc thì tắt, đọc lại thì nói tiếp |
| Tiến hoá xong | evolve, rồi moon_call (gọi C-MOON), moon_out (Stand xuất hiện), cả hai từ cmoon 2, 0:05 |
| Bật lái từ xa | remote_on (5:37, tiếng Stand trước loạt đấm), moon_call |
| Stand hiện ra mỗi khi ra đòn, tạo dáng, đi lúc bị lái | stand_out_cmoon (5:25), pose_cmoon (0:42), cmoon_walk (0:07, lặp) |
| Inversion Punch: hô, vung, trúng | usha_punch, 2 (4:53, 5:05), usha_swing (0:18), usha_punch_hit, 2, 3, 4 (4:53, 2:02, 0:18, 1:55) |
| Chỗ trúng lộn ra, lộn lại | invert, 2 (0:33, 2:04), invert_back, 2 (2:10) |
| Ushaa Rush | usha_rush (5:13), trúng: usha_rush_hit, 2, 3 (5:05, 5:16, 5:37), lát sau: invert3 (5:01) |
| Bẫy đất: đấm, chờ, lật, kẹp chân | usha_punch_hit3, soil_warp (cú ầm 0:29,8 rồi tiếng sàn rung 1:53; đã bỏ đoạn 0:30,8–0:32,9 vì có Jolyne hét), soil_flip rồi trap_close (1:53) |
| Zero Gravity: chờ, chặn, lơ lửng | zero_line "sheeee" (1:18), zero_hit, 2 (4:22), float_air (4:29, lặp) |
| Self Inversion: lõm vào, trở lại | self_invert (5:08), self_back (5:11, sau đoạn tiếng nói) |
| Rock Launch: kêu, giáng, đá bay | rock_line (3:15), rock_slam (3:56), rock_fly, 2 (3:59, 3:16) |

Tôi tự xếp, chưa ai nghe bằng tai: câu 0:42 cho tạo dáng, "sheeee" cho Zero Gravity, cú ầm 0:29 và tiếng sàn rung 1:53 cho 3 giây chờ bẫy, tiếng đấm xuống đất mượn cú trúng 0:18.
Còn im (đã có tên trong BANK): baby, pierce_out, disc_doom.
