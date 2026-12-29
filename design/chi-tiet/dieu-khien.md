# Điều khiển, Stand, chuyển động, màn hình

Tách từ CLAUDE.md 2026-12-27. Có luật mới thuộc loại việc này thì ghi vào đây.

## Quy tắc Stand
- Nhân vật có Stand thì Stand là "linh thể", dùng để tung chiêu đặc biệt. Nhân vật không có Stand thì dùng sức mạnh của chính họ (ví dụ Hamon).
- Stand cận chiến (ví dụ Kraft Work, Star Platinum): Stand đứng chắn trước mặt và ra đánh thay người dùng. Ngoại lệ: Release, bắn Tap Shot và ghim Loose Stones của Sale thì Kraft Work đứng sau lưng.
- Stand cận chiến đấm thường gần thẳng lên hay thẳng xuống (chếch quá khoảng 53 độ thì bắt đầu, quá 72 độ thì vào hẳn): lúc lấy đà Stand lướt vào ngay chỗ người dùng rồi đấm, xong lại lướt về trước mặt, để trúng người đang đứng chồng lên đầu (2026-12-27; `standOver` ở Fighter.js). Đứng trên đầu đối thủ mà đấm xuống thì Stand còn hạ thấp thêm (`STAND_DIP`).
- Stand tầm xa/đặc biệt (ví dụ Planet Waves): người dùng tự đánh; Stand chỉ hiện sau lưng khi tung chiêu đặc biệt.
- Stand bám người (Mandom) vẽ đè lên người dùng; Stand mặc trên người (Oasis) vẽ chung với người dùng. Cả hai: người dùng tự đánh.
- Đánh trúng Stand đang hiện ra thì người dùng mất máu như trúng người (Mandom, Oasis không có thân riêng).
- Máy: thấy đối thủ ra đòn ở gần thì có lúc lùi ra hay nhảy né.

## Chế độ chơi
- 2 người cùng một điện thoại.
- Đấu với máy: người chơi chọn nhân vật cho cả mình lẫn máy.
- COM VS COM: hai máy tự đấu, người chơi chọn nhân vật cho cả hai rồi xem.
- Mức khó của máy: EASY / NORMAL / HARD / EXPERT (COM LEVEL ở trang VERSUS), số ở comEasy, comNormal, comHard, comExpert trong src/rules.js; KHÔNG tăng máu hay sát thương. Nhân vật đánh gần BẮT BUỘC khai báo basicSpan (tầm đánh thường, đo trong trận) để máy HARD, EXPERT biết nhử và phạt đòn hụt.
- TEAM BATTLE (chưa làm): design/chi-tiet/team-battle.md.
- Menu tạm dừng (src/PauseScene.js): nút ⏸, phím P / Esc.

## Điều khiển và hiệu năng
- Điện thoại: mỗi người có 1 joystick, 1 nút chiêu và 1 nút đổi chiêu, đặt ở góc dưới bên mình.
  - Joystick (to, bán kính 112): kéo trái/phải để đi; chạy liền một hướng 0,4 giây thì tự tăng tốc; giữ hướng lên 0,16 giây để nhảy (chỉ một lần, không nhảy trên không). Không có lướt. Rơi sát mép vực hay bục thì tự trèo lên. Gạt xuống rồi thả ngay: tụt khỏi bục.
  - Đánh thường (basic): KÉO JOYSTICK RỒI THẢ, đánh về hướng vừa kéo (người dùng chọn, chấp nhận thôi đi cũng ra đòn). Kéo về giữa rồi thả: huỷ. Gạt xuống rồi thả ngay (dưới 0,2 giây) là tụt bục, không đánh.
    Hướng vừa thả giữ cho đòn đó input.aimKeep ms (src/rules.js). Mỗi nhân vật một chiêu riêng, hồi khoảng 2–3 giây (TUNE.basic trong src/moves/<tên>.js); vòng vàng quanh joystick là đang hồi. Không có chuỗi đòn.
  - Nút chiêu (nút ✊, KHÔNG hiện số chiêu; chiêu đang chọn xem ở ô dưới tên): bấm là tung chiêu đặc biệt đang chọn, theo hướng đang đẩy joystick; không đẩy thì ra thẳng theo hướng mặt. KHÔNG có tự nhắm (aim assist, người dùng bỏ 2026-12-22) cho đánh thường lẫn chiêu đặc biệt: đang ngắm súng không tự xoay theo đối thủ; máy tự đưa hướng joystick như người chơi (ComAI.read). Đang bận thì nhớ 0,18 giây (input.buffer).
    Ngoại lệ (bản chất chiêu): thiên thạch chỉ chọn được hướng nó tới, luôn bay về Westwood; phát bắn trả True Man's World của Ringo tự nhắm; Tap Shot của Sale tự nhắm; nội tại của Sale tự gõ vật bị ghim về hướng đối thủ.
    Một ô có thể có hai chiêu, bấm hay GIỮ nút (src/holdkey.js; ô có bản giữ thì chiêu bấm ra lúc thả): ô 1 của Jotaro giữ là Judge, ô 2 của DIO giữ là Muda Knife, ô 1, 2, 3, 4 của Giorno giữ là Piranha Toss, Tree of Life, Cold Blood, Self Heal, ô 1 của Okuyasu giữ là Erase Rush, ô 3 giữ là Teleport, ô 2, 3, 4 của Whitesnake giữ là Disc Throw, Fourteen Words (đọc tới khi thả nút), Pistol.
  - Nút đổi chiêu ⇄ (trên joystick): bấm là đổi sang chiêu kế tiếp theo thứ tự 1 → 2 → 3 → ... → 1. Đổi được cả lúc đang choáng, khựng, bị đánh bay, bị khoá (người dùng chốt 2026-12-24). Mỗi nhân vật số chiêu khác nhau (thứ tự = thứ tự specials trong src/moves/<tên>.js).
    Riêng Pucci: bấm rồi thả mới đổi chiêu, GIỮ 0,35 giây là bật hay tắt lái Stand từ xa (`remote: true` trong khai báo, `pucciSwitch`). Lúc đang lái, joystick điều khiển Stand như điều khiển người: trái phải đi, lên nhảy, giữ lên 0,5 giây thì bay (người dùng chốt 2026-12-28).
  - Ô chiêu 1 2 3... dưới tên (drawSlots trong GameScene.js): viền trắng là chiêu đang chọn, vàng là dùng được, tối là đang hồi. Ô có hai chiêu hồi RIÊNG (ô 1, 2, 3 của Giorno, ô 2 của Sale) cắt chéo: nửa trên trái là chiêu bấm (vàng), nửa dưới phải là chiêu giữ (xanh ngọc); khai `hold.part` (người dùng chọn 2026-12-29). KHÔNG còn chữ "Special:" hay thanh tích tụ, KHÔNG bốc chiêu ngẫu nhiên.
  - HAI CHIÊU CHUNG MỘT NÚT (bấm / giữ; người dùng chốt 2026-12-27): mỗi chiêu phải có số hồi RIÊNG và KHÁC nhau, nhưng vẫn hồi CHUNG cả ô: tung chiêu nào thì cả ô khoá theo số của chiêu đó. Bản bấm lấy `cooldown` của ô, bản giữ gọi `f.startCooldown(now, ô, số riêng)` ngay lúc tung. Ngoại lệ (người dùng chốt 2026-12-29), hai chiêu hồi tách nhau: ô 2 của Sale, Dead Stop và Release (`hold.open`, `kw.relReady`); ô 1, 2, 3 của Giorno (`hold.open`, `hold.apart`, `gio.wait`).
  - Hồi chiêu: mỗi chiêu có số hồi riêng, là cooldown trong TUNE của chiêu đó (đa số 8 giây; Okuyasu 8, 8, 8, 12 giây; Westwood 12, 6, 5, 8 giây; Sale 8, 12 (Release 1), 15, 6 (Rubble Lock 8) giây; Jotaro 8 (Judge 14), 8, 8, 45 giây; DIO 8, 12, 5, 45 giây; Josuke 8, 12, 8 (tính từ lần bấm 2), 15 giây (tính từ lúc hết xe); Giorno 8 (Piranha Toss 10, riêng), 10 (Tree of Life 12, riêng), 12 (Cold Blood 15, riêng), 12 (Self Heal 15) giây; Deadeye 10 giây; Six Second Rewind 6 giây tính từ lúc tua xong), tính từ lúc tung; chiêu mới BẮT BUỘC có cooldown (thiếu thì dùng special.cooldown trong src/rules.js), chỉ theo thời gian, đánh thường trúng KHÔNG rút hồi. Fighter: slot, readyAts[], special là getter của chiêu đang chọn.
  - Chiêu tối thượng (ultimate): chỉ dùng được khi đạt điều kiện đặc biệt. Điều kiện và cách hiện trong ô chiêu chưa chốt.
  - Không có nút nhảy riêng. Nút to, trong suốt, hai người bấm cùng lúc không bị kẹt.
- Người chơi tự chỉnh được (SETTINGS → CONTROLS, lưu trong máy, src/settings.js): chỗ và cỡ joystick, nút (src/LayoutScene.js, bố cục riêng cho 1 người và 2 người), phím bàn phím (src/KeysScene.js). Thêm nút hay phím mới thì phải thêm vào TOUCH / ACTIONS trong settings.js và hai màn này; đừng viết cứng tên phím trong chữ hiển thị (dùng keyName).
- Máy tính (bàn phím): phím hướng là joystick (người 1 WASD, người 2 bốn mũi tên): nhả hết phím hướng là đánh thường về hướng vừa giữ, KHÔNG có phím đánh thường riêng (người dùng chốt). F / L tung chiêu, R / O đổi chiêu.
- Đáp lên đầu người khác thì ĐỨNG VỮNG trên đó (người dùng chốt 2026-12-27): đi, nhảy, ra đòn được; người dưới đi, cúi, nhảy thì người trên đi theo; gạt xuống thì tụt sang bên cạnh. Người dưới đang nằm, bò, bị đánh bay thì không đứng lên được, đi xuyên qua.
- Ở mép đất, mép bục: thân còn trên mép thì đứng vững, chân hụt không thõng xuống; thân đã ra ngoài thì trượt hẳn xuống (dưới là vực thì kéo vào lại). Mã: src/footing.js, số: khối footing trong src/rules.js.
- Ragdoll mềm kiểu Supreme Duelist: lắc lư khi đi.
  Bị đánh bay (người dùng chốt 2026-12-24, mẫu là cảnh Kakyoin bị The World đấm, design/ghi-chu/bi-danh-bay.md; mã ở src/flight.js, số ở rules.js hit): lưng và bụng bị kéo đi trước, đầu gục, tay chân duỗi lại về phía kẻ đánh, không lộn vòng; mọi đòn chung một dáng.
  Mất điều khiển tối đa 0,5 giây, sau đó đang trên không vẫn lái, đánh, tung chiêu được. Đường bay như ngoài đời (người dùng chốt 2026-12-24): đòn chỉ cho tốc độ ban đầu (knock nhân hit.power), sau đó chỉ còn trọng lực, luôn thành vòng cung, KHÔNG bay thẳng rồi mới rơi. Đòn mạnh (knock từ hit.strong) đánh ngang thì văng chếch lên khoảng 35 độ (hit.rise); đòn yếu hơn bay vòng cung ngắn. Đòn nhẹ trúng người trên không không làm nảy lên.
  Đập đủ mạnh vào tường, mặt đất: dính lại một nhịp, vết nứt mờ dần, mất 5 máu. Vết nứt chỉ nằm trên đúng bề mặt bị đập, không lan ra không trung (người dùng chốt 2026-12-24). Dải máu từ bụng chỉ vài vệt, chỉ đòn vừa gây chảy máu vừa đủ lực (atk.blood).
  Đang đứng ngang vì C-MOON: joystick theo chân nhân vật như lúc đứng dưới đất (trái phải đi dọc mặt đang đứng, lên là nhảy khỏi mặt đó, nhắm cũng vậy), camera không xoay (người dùng chốt 2026-12-28). Đứng ngược đầu trên trời thì đẩy phải vẫn đi sang phải màn hình, đẩy lên là nhảy khỏi trần.
  Mép màn hình trái, phải cũng là tường khi bị đánh văng đủ nhanh (hit.edgeSpeed, người dùng yêu cầu 2026-12-27): camera đứng yên ngang trong lúc bay tới, đập như đập tường, vết nứt bám theo mép màn hình. Đập vào tường (cả tường thật) thì dính hit.stickWall ms, lúc đó chưa điều khiển được dù quá 0,5 giây và camera đứng yên hẳn; bắt đầu rơi thì camera mới trôi chậm theo, không kéo vọt ra (người dùng chốt).
  Kết liễu: đòn mạnh thì bay rồi dính tường mới gục, đòn yếu thì gục tại chỗ.
- Đấm liên hoàn của mọi Stand dùng chung src/barrage.js (hình) và src/flurry.js (luật), mẫu ở design/ghi-chu/dam-lien-hoan.md (người dùng chốt 2026-12-24): trúng thì đối thủ choáng tại chỗ, không kéo theo; cú cuối hất văng. Đang đấm thì đẩy joystick để xoay hướng (người dùng yêu cầu 2026-12-24).
- Trọng lực (move.gravity trong rules.js) tác động MỌI LÚC lên mọi người, kể cả đang bị đánh bay (người dùng chốt 2026-12-24): KHÔNG tắt trọng lực cho đòn nào, đòn đủ lực thì tự bay xa. Lên xuống phải nhanh, không lơ lửng. Đổi gravity thì chỉnh move.jump để nhảy vẫn cao khoảng 230 (đủ tới mọi bục).
- Cúi: giữ joystick xuống khi đứng trên đất, người ngồi thấp và ngả hẳn tới trước (move.duckLow, duckLean), chỉ hạ vùng trúng đòn chứ không phải iframe, đi chậm được; thả ra vẫn đánh thường xuống đất.
  Đòn nhẹ làm khựng, đẩy lùi cũng không điều khiển được: đang khựng (staggerUntil) thì không đi, nhảy hay ra đòn được (người dùng chốt 2026-12-23). Chỉ lúc hết máu mới oặt người.
- Tay: đứng yên thì buông thõng thả lỏng; đang đi thì vung tự nhiên ngược với chân, mỗi nhân vật một dáng; chỉ giơ lên khi đánh. Người tự đánh thì mỗi cú chỉ một tay (luân phiên), tay kia buông thả.
- Dáng đi, chạy (mã ở src/gait.js, số từng người ở khối GAIT trong src/moves/<tên>.js; nhân vật mới BẮT BUỘC có gait: GAIT): phải giống người thật, bước dài, nhịp chậm, chân gần duỗi thẳng lúc chạm đất và lúc đạp, tay vung ngược chân.
  Khác nhau ở nhịp, độ ngả người, độ vung tay (vung ÍT, người dùng chốt); KHÔNG làm tư thế tay kiểu cách lúc đi, KHÔNG gập gối khuỵu xuống, KHÔNG quạt chân nhanh (người dùng chê 2026-12-24).
- Hướng mặt: KHÔNG tự quay về đối thủ (người dùng chốt 2026-12-22). Đang đi thì quay theo hướng đi; dừng lại vẫn giữ hướng đó; lúc đánh hay tung chiêu thì quay theo hướng joystick (không đẩy thì giữ hướng cũ); đang ngắm súng thì theo hướng ngắm; đang khoá cổ (Deadlock) thì nhìn người bị khoá; đang nhảy hoặc bị đánh văng thì giữ hướng cũ. Máy cũng theo quy tắc này.
- Chạy mượt 60fps trên điện thoại tầm trung.
- Màn hình ngang, luôn phủ kín: khung game cao 720, rộng 1280–2000 theo tỉ lệ máy (src/screen.js). Không viết cứng 1280: trong trận dùng this.scale.width và pin() (GameScene.js) cho vật bám mép;
  màn menu xếp trong khung 1280x720 nằm giữa (menuLayout). Tai thỏ: safePad.

## Mất tay chân, nằm đất (Okuyasu, 2026-12-27, đã test)
Mã: src/limbs.js, hình mỏm cụt src/cutrig.js, số ở khối limbs trong src/rules.js. Luật đầy đủ: design/chi-tiet/okuyasu.md.
- Mất một chân: nhảy lò cò, tốc độ x0,5, vẫn nhảy được, không tự tăng tốc. Mất hai chân: bò, tốc độ x0,25, không nhảy, không cúi.
- Mất một tay: đánh bằng tay còn lại, đòn dùng tay x0,7 sát thương. Mất hai tay: chiêu cần tay không ra được (bảng `NEED`), vẫn đổi ô được. Stand mất theo chủ.
- Nằm đất (`f.downUntil`): chỉ do Stomp Rush, đang nằm thì không điều khiển được; trúng đòn khác thì hết nằm.

## Tạo dáng lúc đứng yên (người dùng yêu cầu 2026-12-27, đã test)
Mã: src/idlepose.js, số ở khối pose trong src/rules.js, dáng gốc của từng người: design/ghi-chu/tao-dang.md, xem hình: design/thu-tao-dang.html.
- Đứng yên trên đất 3 giây không bấm gì (cả nút đổi chiêu) và không bị đánh, không bị map điều khiển: người vào dáng, Stand hiện ra tạo dáng cùng, có aura. Máy đứng yên cũng vậy.
- Bấm gì, mất máu, hay rơi khỏi đất thì thôi ngay, đếm lại từ đầu; dáng không làm chậm phím nào.
- Thắng trận (người dùng yêu cầu 2026-12-27): người thắng làm nốt đòn đang dở, đứng trên đất, 0,6 giây sau thì tạo dáng cùng Stand như trên (đang lái xe máy thì xe dừng hẳn, tháo rời rồi mới tạo dáng; `pose.win`; `wonAt` ghi ở GameScene.endMatch). Camera lướt lại gần, đặt người thắng cạnh bảng nút, dưới dòng chữ WINS (các số WIN_ ở đầu GameScene.js).
- Stand đứng sau lưng, trừ Gold Experience đứng TRƯỚC MẶT Giorno (người dùng chốt) và Kraft Work trước mặt Sale (theo ảnh anime); Mandom bám trên người Ringo.
- Stand lúc này chỉ để nhìn: không đánh, không cản, đánh vào nó không trúng. Người thì vùng trúng theo đúng dáng.
- Tiếng: vào dáng thì nói câu riêng `pose_<id>` (watch.js, chạy theo dáng nên thôi dáng là tắt). Đủ cả 8 nhân vật; nhân vật mới chưa có file thì im.
- Mất chân thì không tạo dáng; mất tay vẫn tạo dáng, Stand mất theo.
