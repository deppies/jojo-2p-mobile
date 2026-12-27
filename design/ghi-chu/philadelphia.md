# Ghi chú: bờ biển Philadelphia (Gyro đấu Funny Valentine)

## Đã xem (2026-12-26, jojowiki.com)
- Chữ: Ball Breaker (Story Arc), D4C (Story Arc), Break My Heart Break Your Heart (Story Arc), SBR Chapter 77, 81, 82, 83, 84, 85, D4C Love Train.
- Ảnh (jojowiki.com/File:<tên>): PhiladelphiaCoastlineASB.jpg (toàn cảnh map trong game All-Star Battle), Gyro_vs_valentine.png (manga màu, Gyro chở Lucy nhìn Valentine), D4C_Love_Train_Infobox_Manga.JPG,
  Johnny_vs_Valentine_Love_Train.png, ValentineUnhorsesJohnny.png, Valentine_love_train.png, LoveTrainProjection.png, D4C_Love_Train_powa.png, Valentine_kills_gyro.png, Bizarre_Valentine_86.jpg, D4c_changed_sbr86.png, Ballbreaker11.png, Ballbreakerchop.jpg.
- CHƯA có bản anime của cảnh này. CHƯA xem: trang truyện gốc.

## Địa điểm
- Bờ Đại Tây Dương gần Philadelphia, sau khi Gyro mang Lucy rời xa đoàn tàu. Game gọi là Philadelphia Coastline, bản ASBR đổi thành Philadelphia Seaside.

## Cảnh trong truyện
- Lucy (đã nhập với Thánh tích) hút mọi thứ về phía mình. Nước biển bị hút tới rồi khựng lại quanh cô, chừa một dải đất khô hẹp giữa hai người.
- Kế của Gyro: Valentine nấp trong khe không gian thì cũng không ở dưới nước mãi được vì sẽ chết đuối, nên chỉ có thể chui ra đánh ở dải đất khô.
- Sóng ập vào Valentine thì ông ta biến mất sang thế giới song song (kẹt giữa hai vật là sang được). Hai Valentine khác nhảy từ dưới nước lên làm mồi nhử, Valentine thật chui ra từ phía sau.
- Love Train: vách ánh sáng quanh Lucy. Đứng trong khe thì mọi điều xui bị đẩy đi nơi khác trên thế giới (người khác bị thương thay). Muốn đánh thì phải thò ra ngoài khe.
- Vết thương trúng phải trong vùng này tự chạy dần trên người về phía tim.
- Ball Breaker xuyên được vách sáng, làm nửa người Valentine già đi. Lần ném thứ hai không xuyên được; D4C chém Gyro, Gyro chết.
- Johnny đấu tiếp cũng ở đây: Valentine nấp trong sóng, cắt cổ Slow Dancer; Tusk ACT4 đấm D4C lún thành hố.

## Hình dáng cảnh theo từng nguồn
- Manga màu: trời cam; đất nâu vàng, cỏ khô thưa, cây trơ cành; nước xanh lam nhạt, bọt trắng, dựng thành ngọn xoắn đầu cuộn tròn như đông lại giữa chừng, đặc như thạch; vạch sáng vàng chạy trên đất, tia thẳng đứng dựng lên từ vạch.
- Vách sáng Love Train nhìn gần (xem 2026-12-27: Valentine_love_train.png, ValentineUnhorsesJohnny.png, Gyro_vs_valentine.png bản lớn): nhiều tia đứng sát nhau, vàng tươi, vàng cam và trắng xen kẽ, to nhỏ không đều, chụm ở chân, hơi xoè lên trên, sau tia là lớp vàng mờ liền mạch, có đốm lấp lánh.
- Game ASB: trời xanh lục ngọc, mây đen; đất đỏ hồng; nước xanh dương đậm, bóng, dựng thành vách có ngọn nhọn và cuộn xoắn hai bên; vệt sáng vàng cong chạy giữa dải đất, tia sáng xiên từ trên trời;
  cây trơ cành tím nhạt bên trái, bụi cây dại; đồi thấp phía xa; một người nằm giữa vách nước, một con ngựa nâu đứng bên phải.

## Bản vẽ hiện tại (người dùng duyệt 2026-12-26): src/stages/philadelphia.js, xem ở design/thu-philadelphia.html
- Theo manga màu: trời cam, đất nâu vàng, mảng cỏ bạc, nước xanh nhạt liền khối, ngọn cao đầu phình móc xuống, hốc xanh thẫm, vũng nước mép nhọn, đồi trọc. Nhìn thêm ảnh toàn cảnh ở File:Gyro_vs_valentine.png bản lớn.
- Theo All-Star Battle: sóng cuộn tròn, biển báo gấu, cây trơ cành cao.
- Hoạ tiết nước vẽ lại 2026-12-27, cả phía sau lẫn sát người xem, theo ảnh map All-Star Battle người dùng gửi (PhiladelphiaCoastlineASB.jpg, 2000x563): nước đặc, bóng, xanh dương đậm vừa; vách nước có gờ trũng như vải căng giữa các ngọn; hang tối dưới gờ, nước rủ thành sợi và cột trong hang; ngọn mảnh loe chân, có ngọn cúi đầu cong, có ngọn chẻ khe tối; sóng cuộn xoắn ốc, rãnh thẫm mở ở cằm; chân nước chia thuỳ, có ngón nhọn. Sát người xem: gò nước sẫm hơn, cuộn to nhỏ chồng nhau, giữa các gò là đất cỏ.
  Trời, đất vẫn theo manga màu (người dùng chọn). Mã: src/stages/seawater.js (`surge` phía sau, `shoal` phía trước, `swirl` sóng cuộn, `cave`, `spire`, `apron`); chỗ đặt: `SURGES`, `SHOALS` trong philadelphia.js.
- Phần dưới cùng (thêm 2026-12-27, chỉ thấy lúc hai người ở hai góc map): biển trải về phía người xem, ba hàng sóng cuộn càng gần càng to và sẫm. Phần này TỰ THÊM, ảnh gốc không chụp tới. Mã: `below` trong philadelphia.js, `sea` trong seawater.js.
- Không có giọt nước lơ lửng (người dùng bỏ 2026-12-26).
- Tự thêm: dải biển ở chân trời, mây bị xé, tảng đá, đất nứt.

## Gyro, Lucy, Johnny, Valkyrie, Slow Dancer (màu manga; người dùng duyệt hình 2026-12-26)
- HÌNH TẠM THỜI (người dùng chốt 2026-12-27): khi người dùng bảo làm ngoại hình mới thì thay vào `drawGyro` (stick/gyro.js), `drawJohnny` (stick/johnny.js), `drawHorse` (stick/horse.js). Giữ nguyên tên hàm và tham số (dir, scale, run, gait, rear, now, glow, haze) thì src/stages/lovetrain.js không phải sửa.
- Chữ: trang wiki của cả năm (mục Appearance, Color Schemes). Ảnh: Gyro Zeppeli Infobox Manga, Gyro Anime Render, Jojo asbr gyro normal a, Valkyrie Infobox Manga và Anime, Gyro & Valkyrie Anime Render, Valkyrie ASB, GyroValkyrieEoH,
  GoddessLucy, LucyCorpseTransform, Lucy Corpse Form ASBR Front và Back, Johnny Joestar Infobox Manga, Johnny & Slow Dancer Anime Render, Johnny Slow Dancer ASB, Slow Dancer Infobox Manga và Anime, Johnny Valentine Fight (đúng cảnh ở bờ biển này).
- Gyro (manga màu, lúc ở bờ biển, theo Gyro_vs_valentine và Valentine_kills_gyro): mũ rộng vành nâu nhạt, kính bảo hộ khe ngang trên mũ; tóc vàng dài tới giữa lưng; râu vuông từng ô dọc hàm (mỗi bên bốn ô);
  áo đen gắn bi tròn xanh lục; khăn tím; áo choàng nâu nhạt tách ba vạt bay; cẳng tay quấn vải đen; quần nâu nhạt; thắt lưng to khoá hai mảnh, bao đựng hai Bi Thép; ủng có đinh thúc ngựa.
  Anime: áo tím bi đồng, áo choàng xanh ô liu, găng xanh dương, quần nâu, thắt lưng vàng khoá bạc.
- Lucy (lúc nhập Thánh tích): 14 tuổi; tóc vàng ngang vai, lọn nhọn; váy hồng hai dây có nơ, gấu xếp nếp, rách; da có đường nứt chia mảnh như tượng, lỗ tròn ở khớp vai, khuỷu, gối; chân trần; ngất, được Gyro ôm trước ngực; tia sáng vàng toả quanh người.
- Valkyrie (manga và anime): ngựa nâu sẫm, chân mảnh; bờm và đuôi xám bạc, bờm buộc thành bốn búi đầu phẳng trên gáy; mũ trùm tím ôm đầu hở mắt, mõm, tai; dải vải cùng màu quấn quanh cổ; bốn cẳng chân quấn băng tím nhạt; móng xám;
  yên vàng nâu, túi yên, cuộn chăn, tấm vải xanh ngọc ghi số B-636; dây cương nâu (anime: xanh nhạt).
- Johnny (manga màu): mũ len xanh nhạt nhiều sao hồng, móng ngựa vàng và bóng đầu ngựa đen trước trán, hai lọn tóc chĩa lên như sừng nhỏ (có bản là lông vũ nhọn vàng nâu); tóc vàng ngang vai;
  áo xanh nhạt có vạch đen chữ U trước ngực, áo trong tím, băng cổ tay, quần xanh nhạt nhiều sao; hai chân gập ép vào sườn ngựa, không dùng bàn đạp. Anime: áo trắng vạch chàm, quần xanh đậm.
- Slow Dancer: ngựa Appaloosa già, lông xám trắng, đốm sẫm ở mông và lưng; bờm vàng nhạt dài; dây cương, đai ngực nâu có đĩa tròn; tấm vải ghi số 939.
- All-Star Battle: bờ biển này cũng có Lucy nằm giữa vách nước, thân lơ lửng gập người.
- Xem thêm lúc vẽ (đúng cảnh này): Lucy_Gyro.JPG (Lucy ngả trên tay Gyro, đầu ngửa ra sau), Gyro_vs_valentine (tia sáng toả từ đầu Lucy), Valentine_kills_gyro (áo đen bi xanh, gấu tay tím, vòng đen trên khuỷu, đệm gối sẫm).
- Bản vẽ: src/figures/stick/gyro.js (drawGyro: Gyro, Lucy, Valkyrie), johnny.js (drawJohnny), horse.js (khung ngựa, nhịp phi, STRIDE: một vòng chân đi bấy nhiêu px). Xem: design/thu-gyro.html?view=big | run | scene.
- Tự thêm: ngựa chồm lên lúc quay đầu (tham số rear), Lucy đứng nhỏ hơn Gyro 0,86 lần, Johnny ngả màu trời.
- Johnny chạy ở lớp cuối, trên mép xa của dải đất, sau sóng và cây (người dùng chốt 2026-12-27: chạy trước sóng trông như đi trên nước).
- Người dùng yêu cầu 2026-12-26: Lucy phát sáng CẢ NGƯỜI (quầng vàng ôm theo dáng, tia toả từ đầu, thân, chân). Trên mình Slow Dancer KHÔNG có ngôi sao (người dùng nhớ nhầm sang ngựa của Diego).
  Ngôi sao của Slow Dancer (Infobox Manga, Anime): sao hồng trên tấm phủ xanh vắt trên cuộn da nâu trước yên, không nằm trên lông ngựa.
- Trên mũ Johnny (Infobox Manga, ASB): chiếc lông vũ vàng viền đen có đốm, cắm sau mũ, cao hơn đầu; truyện có hai lọn tóc chĩa ra hai bên đỉnh mũ như sừng nhỏ, bản vẽ KHÔNG có (người dùng bỏ 2026-12-26).
