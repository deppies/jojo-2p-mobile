# Jojo 2P

Game đối kháng người que 2D, vật lý ragdoll, 2 người chơi trên cùng một điện thoại.
Làm bằng Phaser 3 + Matter.js + Vite.

## Cách chạy

1. Mở PowerShell trong thư mục này.
2. Lần đầu tiên: `npm install`
3. Chạy game: `npm run dev`
4. Mở địa chỉ hiện ra (ví dụ http://localhost:5173) bằng trình duyệt.
   Muốn chơi trên điện thoại: điện thoại và máy tính dùng chung Wi-Fi, mở địa chỉ "Network" hiện ra, rồi xoay ngang điện thoại.
5. Tắt game: bấm Ctrl + C trong PowerShell.

## Chơi trên mạng (GitHub Pages)

Link chơi: https://deppies.github.io/jojo-2p-mobile/ (xoay ngang điện thoại).

Mỗi lần `git push` lên nhánh `main`, GitHub tự build và cập nhật trang sau khoảng 1–2 phút (xem tiến độ ở tab **Actions** của repo).
Cách làm: `.github/workflows/deploy.yml` build bằng `npm run build`; `vite.config.js` đặt đường dẫn gốc `/jojo-2p-mobile/` cho bản build.
Muốn xem thử bản build trên máy: `npm run build` rồi `npm run preview`, mở http://localhost:4173/jojo-2p-mobile/.
Lần đầu cần bật một lần: repo → **Settings → Pages** → *Source* chọn **GitHub Actions** (tài khoản miễn phí thì repo phải để Public).

## Cách chơi

Mở game là vào **màn Start**:
- **VERSUS**: **PLAYER VS PLAYER** (2 người một máy) **PLAYER VS COM** (đấu với máy; người 1 điều khiển, máy tự chọn nhân vật sau khi bạn chọn xong) hoặc **COM VS COM** (hai máy tự đấu, bạn chọn nhân vật cho cả hai rồi ngồi xem).
- **SETTINGS**: **HEALTH** (hệ số máu tối đa) và **DAMAGE** (hệ số sát thương), mỗi cái chọn ×0.5, ×0.75, ×1, ×1.5, ×2, ×3. **GIMMICKS** ON/OFF bật tắt cơ chế riêng của các map. Cài đặt được lưu lại cho lần sau. **RESET** đưa về mặc định.
- Điện thoại: chạm vào nút; ở dòng HEALTH/DAMAGE/GIMMICKS chạm mũi tên trái/phải để đổi. Bàn phím: W/S hoặc ↑/↓ chọn, Enter chọn, A/D hoặc ←/→ đổi giá trị, Esc quay lại.
- Màn chọn nhân vật có nút **◀ BACK** (Esc) để về menu. Hết trận có nút chơi lại, đổi map (T), đổi nhân vật (Esc), **Main menu** (M).
- Chọn nhân vật xong thì **chọn map** (chạm ảnh rồi FIGHT!, hoặc RANDOM; bàn phím: WASD/mũi tên, Enter, R).
- **Tạm dừng**: nút ⏸ giữa phía trên, hoặc phím P / Esc. Có RESUME, RESTART, CHANGE STAGE, CHANGE CHARACTERS, MAIN MENU. Chuyển sang ứng dụng khác thì tự tạm dừng.

Máy (COM): đi tới dùng chiêu thường, leo bục, nhảy qua vực, né cơ chế của map (có lúc lơ đễnh), thỉnh thoảng lùi, có lúc đỡ khi thấy bạn ra đòn (guard sắp vỡ thì thôi đỡ), hồi chiêu xong thì tung chiêu đặc biệt.

Trước mỗi trận, mỗi người chọn một nhân vật (chạm vào thẻ, hoặc dùng phím: người 1 A/D đổi, F chọn; người 2 mũi tên đổi, L chọn).
Hai người que ragdoll đánh nhau: bị đánh văng thì vẫn giữ dáng người, chỉ không điều khiển được; hết máu mới ngã oặt. Hết máu (150) là thua. Chữ trong game là tiếng Anh.

### Map

Map rộng gần gấp đôi màn hình (2000–2300), máy quay tự đi theo và thu phóng theo hai người. Có dốc, vách, bục (nhảy xuyên từ dưới lên, gạt xuống để tụt), vài chỗ có vực: rơi xuống mất 12 máu rồi được thả lại.

| Map | Phần | Cơ chế riêng |
|---|---|---|
| JOESTAR MANSION | 1 | Sảnh dinh thự cháy: từng mảng sàn bốc lửa (có báo trước). Đánh đối thủ văng vào bức tượng: IMPALED (12) |
| VOLCANO ISLAND | 2 | Núi lửa phun: tảng đá giữa map bị hất lên trời, dung nham dâng ngập chỗ thấp, đá rơi |
| CAIRO ROOFTOPS | 3 | ZA WARUDO: thời gian ngưng 1 giây, rồi ROAD ROLLER rơi xuống chỗ một người; xe nằm lại làm bục rồi nổ |
| NIGHTMARE CARNIVAL | 3 | Death Thirteen chém lưỡi hái qua vùng báo đỏ (dọc thì tránh sang bên, ngang thì nhảy); đu quay và tách trà là bục |
| GHOST GIRL'S ALLEY | 4 | DON'T LOOK BACK: quay mặt ngược hướng mũi tên thì bị bàn tay lôi đi |
| FLORENCE EXPRESS | 5 | Nóc tàu đang chạy, có khe hở. Sương The Grateful Dead làm già đi (chậm, mất máu), càng chạy càng già; nhặt đá lạnh để khỏi |
| ROMAN COLOSSEUM | 5 | Chariot Requiem tráo linh hồn: đổi xác và vị trí, giữ nguyên Stand và máu |
| CAPE CANAVERAL | 6 | C-MOON đổi trọng lực: kéo sang trái, sang phải hoặc nhẹ bẫng lên trời |
| ARIZONA DESERT | 7 | Xương rồng cholla đâm gai khi chạm; côn trùng bu vào thì nó bắn gai tỏa ra |
| LOVE TRAIN | 7 | Đứng trong bức tường ánh sáng thì đòn đánh vào mình bị đẩy ngược về kẻ đánh |
| SHAKEDOWN ROAD | 8 | Lá bạch quả Les Feuilles trôi như băng chuyền, có lúc ào đi mang theo xe đạp; túi tiền hồi 6 máu |
| CLASSIC | – | Sàn phẳng, không cơ chế, để tập |

Mỗi ~17 giây có một **Mũi tên Stand** hiện ra: ai nhặt thì 7 giây mạnh hơn 25% và hồi chiêu nhanh gấp đôi.

### Nhân vật

| Nhân vật | Stand | Chiêu đặc biệt |
|---|---|---|
| Viviano Westwood (tóc húi cua, áo xanh nhạt tay ngắn, tự đánh và đỡ) | Planet Waves (người cơ bắp đỏ cam, chỉ hiện khi gọi thiên thạch: một tay chỉ lên trời, ngửa đầu nhìn lên) | Gọi thiên thạch rơi chậm rồi giữ hoặc đẩy đối thủ vào. Chiêu thường **Cell Lock** (hồi 2,5 giây): lao một quãng ngắn tới khóa đối thủ 0,7 giây rồi quật ra, 4 + 7; đỡ được. Đang khóa vẫn tung chiêu đặc biệt được. Meteor Shower (gọi 0,7 giây, 5 viên x 5 làm khựng rồi viên cuối 10 hất văng), Giant Meteor (40; gọi 1,1 giây, một viên to gấp 10 lần bay thẳng từ điểm ngẫu nhiên trên trời về chỗ Westwood đứng, không có dấu báo trước), Baton Strike (10; dùi cui đánh đối thủ trượt lùi thẳng về sau). Gọi thiên thạch xong thì Baton Strike tới ngay và hồi nhanh. Thiên thạch tan biến sát người gọi; hai Westwood đấu nhau thì trúng thiên thạch của nhau. |
| Sale (tóc cam dựng, áo trắng dài không tay) | Kraft Work (giáp xanh lá; Stand cận chiến: ra đánh và đỡ thay Sale) | Lối chơi: ghim vật bay rồi gõ bắn trả. **Nội tại**: đứng gần vật đang bị ghim thì Kraft Work tự gõ chậm 1 giây rồi bắn nó vào đối thủ (sát thương gốc + 14, tối đa 40). Chiêu thường **Kinetic Touch** (hồi 2,4 giây, không đánh được người): chạm đạn hay thiên thạch thì ghim nó 10 giây, chạm vật đang bị ghim thì bắn đi ngay; nhắm joystick vào đất, tường, bục thì đặt bẫy vô hình 4 giây (không có vật bay nào trong tầm thì tự đặt ngay dưới chân Sale), đối thủ chạm bàn chân hay bàn tay nào vào thì đúng phần đó bị ghim tại chỗ 2 giây, cả người chỉ giằng và lắc quanh chỗ đó được. Pebble Throw (4 viên sỏi ghim giữa trời 20 giây thành bậc thang: Sale leo được, đối thủ bị chặn, không gõ bắn được), Tap Shot (gõ 4 cú vào viên đạn rồi bắn, 18; bị đánh giữa chừng thì đạn vẫn bị ghim), Kinetic Field (1 giây sóng xanh lan ra quanh Sale, vật bay chạm sóng thì bị ghim). Thứ gì bị Sale khóa đều chuyển màu xanh. Vật hết thời gian ghim thì rơi xuống (rơi trúng: 3, thiên thạch 5-8). |
| Ringo Roadagain (tóc bạc, áo trắng cổ cao, đai đạn vàng) | Mandom (bám trên vai Ringo, chỉ hiện khi tua thời gian) | Nội tại **Second Chance** (1 lần mỗi trận): chết thì cả trận tự tua về 6 giây trước. Chiêu thường **Quick Draw** (10, hồi 2 giây): rút súng, đứng ngắm 0,5 giây rồi bắn; trúng chỉ mất máu, không ngã. Six Second Rewind (vặn đồng hồ rồi cả trận quay về 6 giây trước: máu, vị trí, đạn của cả hai), Self Defense (6 + 12: túm áo, đá vào bụng, nện báng súng vào gáy, đối thủ bất tỉnh 1 giây), Deadeye (32: đối thủ vào tầm 480 thì bị khóa, ống ngắm trên đầu to dần 1,2 giây rồi bắn, đã khóa thì chạy ra xa vẫn trúng; bị đánh lúc đang ngắm thì mất phát bắn) |
| N'Doul (tóc xòe, băng trán vàng, khăn choàng, gậy) | Geb (xúc tu nước có bàn tay vuốt) | Chưa có. |
| Secco (dáng khom, luôn mặc Oasis) | Oasis (bộ đồ kaki khâu chỉ đỏ) | Chưa có. |

Hai nhân vật chưa có chiêu đặc biệt vẫn đi, nhảy, đỡ và đấm được (12, hồi 1,6 giây); giữ nút chiêu thì chỉ gọi Stand hiện ra (Oasis đã mặc sẵn trên người).
Nhân vật vẽ trên khung người que: khối màu hai tông sáng tối, mép mảnh cùng tông, nếp vải, tóc nhiều lớp; không vẽ mắt, mũi, miệng nhưng có đủ râu, sẹo, hình xăm, trang sức.
Bảng tóm tắt bộ chiêu từng nhân vật: `design/bo-chieu.md`.

Mã vẽ: `src/figures/` (`core.js` bộ vẽ chung, `part*.js` và `veterans.js` từng nhân vật, `props.js` vũ khí và đồ vật). Bản thiết kế xem bằng `npm run dev` rồi mở `/design/nhan-vat.html`.
Đang vẽ lại theo phong cách mới (JoJo Stick Nodes, không viền, dáng mảnh): `src/figures/stick/`, mỗi nhân vật một file gồm người, Stand và đồ vật. Đã vào game: Sale, Westwood, Ringo (nối ở `stick/index.js`). Vẽ xong, chưa vào game: Jotaro, DIO (kèm Stand). Ghi chú đối chiếu với ảnh gốc: `design/ghi-chu/`. Xem ở `/design/thu-phong-cach.html?who=dio` và `/design/thu-do-vat.html?who=johngalli`.

Đã thiết kế ngoại hình, chưa có bộ chiêu nên chưa vào màn chọn: Jonathan, Dio (Phần 1), DIO + The World, Jotaro + Star Platinum, Death 13, Chariot Requiem, Johngalli A. + Manhattan Transfer, Pucci + Whitesnake / C-MOON / Made in Heaven, Weather Report + Stand.

Tên chiêu đặc biệt đang có hiện dưới thanh máu. Dùng xong sẽ bốc ngẫu nhiên chiêu khác của nhân vật đó.

### Trên điện thoại

Nút **bốn góc vuông** (góc trên phải ở menu và màn chọn nhân vật, giữa phía trên khi đang đấu) bật/tắt **toàn màn hình**; trên Android còn giữ màn hình nằm ngang. Safari trên iPhone không hỗ trợ nên không hiện nút này.

Game tự phủ kín màn hình ngang của điện thoại, không cần bật toàn màn hình (cao cố định, màn càng dài thì nhìn được càng rộng); joystick và thanh máu tự chừa tai thỏ.

Mỗi người có **1 joystick** (sát mép ngoài) và **1 nút chiêu ✊** (phía trong), ở góc dưới bên mình.

- Joystick: kéo trái/phải để đi; giữ lên khoảng 0,16 giây để nhảy (một lần); giữ xuống khoảng 0,15 giây để đỡ đòn, thả ra là hết đỡ.
- Chạy liền một hướng 0,4 giây thì tự tăng tốc. Rơi sát mép vực hay bục thì tự trèo lên. Gạt xuống rồi thả ngay: tụt khỏi bục.
- Hướng đánh: đẩy joystick hướng nào lúc ra đòn (thả nút với chiêu thường, lúc chiêu tự tung với chiêu đặc biệt) thì đánh hướng đó (lên, xuống, chéo, ra sau); không đẩy thì tự nhắm đối thủ. Đánh lên hất đối thủ cao hơn. Trên máy tính dùng phím đi/nhảy/đỡ để chọn 8 hướng.
- Muốn ngắm lên/xuống mà không nhảy hay đỡ: nhấn nút chiêu trước, rồi mới đẩy joystick (mũi tên chỉ hướng hiện quanh người). Thiên thạch không cần ngắm: luôn bay về Westwood.
- Nút chiêu: chạm nhanh là chiêu thường (vòng vàng mảnh trong nút là đang hồi); giữ đủ 0,25 giây thì chiêu đặc biệt tự tung ngay lúc vòng quanh nút đầy, không cần thả. Đã tung rồi mà vẫn giữ thì không ra thêm gì, thả ra bấm lại mới đánh tiếp. Đang hồi chiêu thì giữ nút không làm gì (chạm nhanh vẫn là chiêu thường). Đầy thanh lúc đang bị choáng, đang bận hay đang đỡ thì chiêu chờ, hết là tự tung nếu vẫn giữ nút.
- Dùng chiêu đặc biệt xong phải chờ hồi chiêu 8 giây (chiêu thường trúng thì hồi nhanh hơn 1 giây) (vòng quanh nút màu xanh xám đầy dần, số giây hiện cạnh tên chiêu). Chiêu thường không bị ảnh hưởng.

### Trên máy tính

| | Người 1 (XANH) | Người 2 (ĐỎ) |
|---|---|---|
| Đi trái / phải | A / D | Mũi tên trái / phải |
| Nhảy | W | Mũi tên lên |
| Đỡ đòn (giữ); chạm nhanh: tụt khỏi bục | S | Mũi tên xuống |
| Nút chiêu | F | L |

Đang đi thì người quay mặt theo hướng đi, kể cả khi đối thủ ở sau lưng (dừng đi khoảng 0,25 giây rồi mới quay lại); đứng yên, đỡ đòn hay tung chiêu thì quay về phía đối thủ; lúc đánh thì quay theo hướng đánh, lúc ngắm súng thì theo hướng ngắm; đang nhảy hoặc bị đánh văng thì giữ hướng cũ. Người tự đánh (không có Stand cận chiến) đấm luân phiên từng tay một, tay kia buông thả. Khi tự đỡ đòn, người vào thế thủ từ từ: hơi khom, chùng gối, hai nắm tay che mặt và cằm.

Lúc gọi Stand (tung chiêu đặc biệt), người dùng có aura màu Stand của mình (Planet Waves cam đỏ, Kraft Work xanh lá, Mandom tím, Geb xanh nước, Oasis vàng kaki): viền sáng ôm dáng người và lưỡi lửa uốn lượn bốc lên.

### Sát thương

- Mỗi nhân vật có một **chiêu thường** riêng, hồi khoảng 2–3 giây (xem bảng nhân vật).
- Hai người đấm cùng lúc vào nhau: **CLASH**, cả hai bật ra, không ai mất máu.
- Bị đánh văng đập mạnh vào tường hay đất: **SLAM**, mất thêm 5. Càng ít máu càng bay xa.
- Máu dưới 25%: **MENACING**, hồi chiêu nhanh hơn 30%.
- Chiêu đặc biệt: xem bảng nhân vật ở trên.
- Đang đỡ đòn (quay mặt về phía đối thủ): chiêu thường còn 30%, chiêu đặc biệt còn 40%. Kraft Work đỡ thay Sale và đứng sát người.
- Thanh Guard (thanh mảnh dưới chân, chỉ hiện khi đang đỡ hoặc chưa đầy): Stand cận chiến 120, người tự đỡ 100. Mỗi cú bị đỡ trừ guard (chiêu thường ×1,5, chiêu đặc biệt ×2 sát thương gốc); thôi đỡ 1 giây thì hồi (20/giây hoặc 30/giây).
- GUARD BREAK: hết guard thì vỡ thế. Người tự đỡ choáng 0,8 giây; Stand cận chiến bị đánh bật lùi, người dùng choáng 0,6 giây và không đỡ được 1 giây.
- PERFECT: thế đỡ vừa bật lên trong 180ms trước khi trúng đòn thì không mất gì, kẻ đánh cận chiến bị khựng 0,5 giây, đạn bị dội ngược lại. Trong 1,2 giây sau đó đòn kế tiếp mạnh gấp rưỡi (COUNTER!).
- Đỡ có giá: thả đỡ phải chờ 0,09 giây mới đánh được; đỡ chiêu đặc biệt bị đẩy lùi xa hơn.
- Bị đánh văng thì tới lúc hết choáng + 0,3 giây miễn mọi đòn (không mất máu, không bị văng hay túm lại).
- Bẫy Kinetic Touch của Sale ghim được cả người đang miễn đòn (tự rơi vào bẫy).
- Đánh trúng Stand đang hiện ra thì người dùng cũng mất máu.
- Chiêu tối thượng: chưa làm (điều kiện mở chưa chốt).

Số "fps" ở giữa trên cùng cho biết game chạy mượt đến đâu (60 là mượt nhất).

## Các giai đoạn

- [x] Giai đoạn 1: hai người que đánh nhau được, thanh máu, thắng thua.
- [x] Điều khiển mới: joystick + nút chiêu, đỡ đòn, chiêu đặc biệt ngẫu nhiên (tạm thời).
- [x] 2 nhân vật JoJo đầu tiên: Viviano Westwood (Planet Waves), Sale (Kraft Work), màn chọn nhân vật.
- [x] Hình dạng 3 nhân vật mới: Ringo Roadagain (Mandom), N'Doul (Geb), Secco (Oasis).
- [x] Chiêu đặc biệt của Ringo Roadagain (Mandom)
- [x] Sửa cơ chế chính: ragdoll mềm hơn, Stand đỡ sát người, trúng Stand mất máu, hồi chiêu 3,5 giây
- [x] Joystick điều khiển hướng đòn đánh
- [x] Làm lại Westwood (vật túm: Meteor Shower, Meteor Grip, Sky Kick), aura cho Stand cận chiến
- [x] Đổi bộ chiêu Westwood: thiên thạch rơi chậm, Giant Meteor, Baton Strike; bỏ Meteor Grip, Sky Kick
- [x] Màn chọn nhân vật dạng cuộn: mỗi bên hiện 3 nhân vật, vuốt/chạm thẻ bên cạnh để cuộn, chạm thẻ giữa để chọn (bàn phím: A/D, F và ←/→, L)
- [x] Menu chọn nhân vật kiểu JoJo: nền tím chấm lưới, chữ vàng viền đen, vạch sét chia đôi; thẻ hai bên là bóng đen có dấu hỏi trắng trên ngực
- [x] Màn chọn nhân vật chạy nhẹ: nền và hình nhân vật vẽ một lần rồi lưu thành ảnh (trước ~147 ms/khung, giờ ~1,5 ms); thêm chữ ゴゴゴ rung rinh, chữ VS, chớp sáng khi chốt nhân vật
- [x] Thanh máu kiểu truyện tranh: khung nghiêng vàng viền mực, vệt hồng cho thấy máu vừa mất, dưới 30% thì đỏ nhấp nháy; băng tên nhân vật và Stand; bỏ chữ BLUE/RED (màn thắng hiện tên nhân vật)
- [x] Hệ thống đỡ đòn: thanh Guard, GUARD BREAK, PERFECT, chống stun lock; máy biết thả đỡ khi guard sắp vỡ
- [ ] Chiêu đặc biệt của N'Doul (Geb) và Secco (Oasis)
- [ ] Thêm nhân vật JoJo, chiêu tối thượng
- [x] Màn Start: Versus (PvP, Player vs COM), Settings (hệ số máu, hệ số sát thương); máy đánh cơ bản
- [x] Màn đấu sa mạc Arizona lúc hoàng hôn (không khí Steel Ball Run): trời chuyển tím-hồng-cam, mặt trời lặn sau dãy mesa, xương rồng saguaro, đá, mây trôi và bụi cát bay; nền vẽ một lần thành ảnh nên nhẹ. (nay nằm trong src/stages/)
- [x] 11 map JoJo rộng có địa hình và cơ chế riêng, màn chọn map, chiêu thường riêng từng nhân vật, làm lại đỡ và di chuyển, menu tạm dừng, COM VS COM
- [x] Đưa lên GitHub Pages: tự build và cập nhật mỗi lần push
- [ ] Chơi offline (PWA)
- [ ] Đóng gói Android bằng Capacitor
