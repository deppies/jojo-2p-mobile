# Giáp và endlag từng chiêu (ĐÃ CHỐT, CHƯA VÀO MÃ)

Người dùng chốt qua buổi hỏi đáp 2026-12-30 (câu 1 tới 30), duyệt bảng số ("30a"). Người dùng bảo dừng trước khi viết mã (2027-01-02): **chưa file game nào trong src/ được sửa cho việc này.**
Nghĩa các từ: GLOSSARY.md (Super armor, Hyper armor, Đòn xuyên giáp, Chiêu phản đòn, Endlag). Đây là bản chính của luật và số; làm xong thì chép số sang design/bo-chieu.md.

## Luật đã chốt

### Ba mức giáp
- **Không giáp**, **super armor**, **hyper armor**. Có giáp vẫn mất máu như thường.
- **Super armor:** đòn khựng (đòn nhẹ) không cắt được, dù lực bao nhiêu; đòn hất có lực dưới 15 (`hit.strong` trong rules.js) cũng không cắt được. Cắt được: đòn mạnh (không phải đòn nhẹ, lực từ 15), túm, đòn xuyên giáp.
- **Hyper armor:** chỉ đòn xuyên giáp và hết máu cắt được. Không bị túm (Guard Toss, Deadlock).
- Giáp không bật ngay: mỗi chiêu bật sau một lúc riêng (cột "Bật từ"), để khỏi tung chiêu có giáp liên tục. Giáp tắt khi hết phần ra đòn. Endlag luôn hở, không có giáp.
- Inhale (Jotaro) và Space Pull (Okuyasu) vẫn kéo người đang có giáp đi, nhưng KHÔNG cắt chiêu họ đang ra (cả super lẫn hyper). Hiện nay hút, kéo làm đứt loạt đấm: người dùng không muốn thế.

### Đòn xuyên giáp (⚡ trong bảng)
Giant Meteor, Meteor Call, Boot Kick (Westwood); Tap Shot (Sale); Deadeye (Ringo); Judge, Star Finger (Jotaro); Muda Knife (DIO); Erase (Okuyasu).

### Endlag
- Endlag tính từ lúc hết phần ra đòn. Trong endlag người chơi không làm được gì: không đi, nhảy, cúi, ra đòn, và bấm sớm cũng không được nhớ. Chỉ hai việc được làm: đổi ô chiêu, và Release của Sale.
- Đòn tay (cận chiến): trúng thì endlag ngắn (số game đang dùng), trượt thì dài hơn.
- Chiêu bắn, ném: một số, trúng trượt như nhau ("ném xong là endlag"). Chiêu không đánh ai (dịch chuyển, hồi máu, dựng tường...): một số.

### Hồi chiêu
- Hồi chiêu chạy từ ĐẦU endlag (hết phần ra đòn là bắt đầu hồi), dù thứ chiêu để lại (đạn, bẫy, tường, sinh vật...) vẫn còn trên map.
- Bị cắt giữa chừng: hồi đủ, tính từ lúc bị cắt.
- Số giây hồi giữ nguyên như hiện nay.

### Bẫy map
- Bẫy map không cắt được giáp ở cả hai mức.
- Trừ bẫy đánh văng: cú cuối của đòn cột Super Fly dội về (src/stages/towerecho.js, cú `last`) và STABBED! của Pinocchio (src/stages/fables.js) cắt được super armor, không cắt được hyper armor.

### Chiêu phản đòn
- Dead Stop (Sale), True Man's World (Ringo), Melting Illusion, Zero Gravity (Pucci) không thuộc cơ chế giáp.
- Chúng phản MỌI đòn, kể cả đòn xuyên giáp và túm (Guard Toss, Deadlock).
- Vụ nổ, Inhale, Space Pull, bẫy map, đòn từ sau lưng (với Dead Stop) thì vẫn như hiện nay.

### Chiêu đặc biệt về giáp
- Six Second Rewind (Ringo), The World của Jotaro và DIO: bị đánh giữa lúc lấy đà vẫn tua, vẫn dừng thời gian như hiện nay. Endlag 0.
- Self Inversion (Pucci): giữ 1 giây bất tử như hiện nay. Endlag 0.
- Checkmate (DIO): BỎ giáp (hiện đang chịu được đòn nhẹ lúc ném dao). Muda Knife giữ super armor.
- Star Finger (Jotaro): THÊM super armor.
- Stomp Rush (Okuyasu): super armor bật từ lúc cú đấm đầu trúng.
- Donut (DIO) chỉ có lúc dừng thời gian nên không đổi.

### Dấu hiệu trong trận
- Suốt lúc giáp đang bật, cả người lẫn Stand ngả màu: super vàng, hyper đỏ.
- Màu NHẠT (pha nửa màu gốc, nửa màu phủ) và NHẤP NHÁY giữa màu thường và màu phủ, để không trông như nhân vật hoá vàng, hoá đỏ.
- Phác thảo màu: design/phac-thao-giap.html (vàng 0xffc21a, đỏ 0xff3524, pha 0,5).

### Hiện ở đâu
- Trang chỉnh số (số nằm trong khối TUNE, chỉnh được), design/bo-chieu.md, và dấu màu trong trận.
- KHÔNG làm bảng thông tin chiêu trong game.

### Cân bằng
- Ringo vốn đã mạnh nhất (thắng khoảng 82 – 86%); Deadeye endlag một số 0,6 làm trượt đỡ bị phạt hơn hiện nay. Người dùng vẫn duyệt, cần đo lại sau khi làm.

## Lỗi đã biết liên quan
- Judge của Jotaro hiện vẫn bị túm được (hitGrab ở westwood.js không hỏi `judging`). Theo luật mới hyper armor không bị túm: sửa cùng lúc làm giáp. Đã ghi ở design/chi-tiet/loi-da-gap.md (CHƯA SỬA).

## Cách đọc
- Đơn vị là giây. Endlag tính từ lúc ra đòn xong.
- **Số đậm** là số mới (đã duyệt). Số thường là số game đang dùng.
- Một số ở cả hai cột Trúng, Trượt (ghi "như nhau"): chiêu chỉ có một endlag.
- ⚡ là chiêu xuyên giáp.

## Westwood
| Chiêu | Giáp | Bật từ | Trúng | Trượt |
|---|---|---|---|---|
| Guard Toss | – | – | 0,26 | 0,62 |
| Deadlock | – | – | 0,26 | 0,32 |
| Boot Kick ⚡ | – | – | 0,33 | **0,6** |
| Meteor Call ⚡ | – | – | **0,2** | như nhau |
| Giant Meteor ⚡ | – | – | **0,3** | như nhau |

## Sale
| Chiêu | Giáp | Bật từ | Trúng | Trượt |
|---|---|---|---|---|
| Kinetic Punch | – | – | 0,2 | **0,4** |
| Kinetic Barrage | Super | **0,1** | 0,26 | **0,5** |
| Dead Stop (chặn đòn) | – | – | 0,16 | 0,32 |
| Release | – | – | 0,12 | như nhau |
| Tap Shot ⚡ | – | – | **0,2** | như nhau |
| Loose Stones | – | – | 0,22 | như nhau |
| Rubble Lock | – | – | 0,29 | như nhau |

## Ringo
| Chiêu | Giáp | Bật từ | Trúng | Trượt |
|---|---|---|---|---|
| Quick Draw | Super | **0,1** | 0,52 | như nhau |
| Fan the Hammer | Super | **0,1** | 0,38 | như nhau |
| True Man's World (đòn phản) | riêng | – | 0,26 | 0,45 |
| Deadeye ⚡ | Super | **0,1** | **0,6** | như nhau |
| Six Second Rewind | bị đánh vẫn tua | – | 0 | như nhau |

## Jotaro
| Chiêu | Giáp | Bật từ | Trúng | Trượt |
|---|---|---|---|---|
| ORA! | – | – | 0,2 | **0,4** |
| Ora Ora Rush | Super | **0,1** | 0,26 | **0,5** |
| Judge ⚡ | Hyper | **0,2** | 0,35 | 0,7 |
| Star Finger ⚡ | **Super** | **0,2** | 0,24 | **0,6** |
| Inhale | Super | **0,1** | 0,09 | **0,3** |
| Star Platinum: The World | bị đánh vẫn ra | – | 0 | như nhau |

## DIO
| Chiêu | Giáp | Bật từ | Trúng | Trượt |
|---|---|---|---|---|
| MUDA! | – | – | 0,2 | **0,4** |
| Muda Muda Rush | Super | **0,1** | 0,26 | **0,5** |
| Checkmate | **bỏ giáp** | – | 0,25 | như nhau |
| Muda Knife ⚡ | Super | **0,3** | 0,4 | như nhau |
| Blink | – | – | **0,15** | như nhau |
| The World | bị đánh vẫn ra | – | 0 | như nhau |

Donut chỉ có lúc dừng thời gian nên không đổi.

## Josuke
| Chiêu | Giáp | Bật từ | Trúng | Trượt |
|---|---|---|---|---|
| DORA! | – | – | 0,2 | **0,4** |
| Dorarara Rush | Super | **0,1** | 0,26 | **0,5** |
| Concrete Wall | – | – | **0,2** | như nhau |
| Blood Cutter | – | – | 0,22 | như nhau |
| Glass Heart, Pebble Shot | – | – | 0,2 | như nhau |
| Motorcycle Rush (lúc bỏ xe) | – | – | **0,2** | như nhau |

## Giorno
| Chiêu | Giáp | Bật từ | Trúng | Trượt |
|---|---|---|---|---|
| USELESS! | – | – | 0,2 | **0,4** |
| Useless Rush | Super | **0,1** | 0,26 | **0,5** |
| Piranha Toss | – | – | 0,26 | như nhau |
| Root Surge | – | – | 0,26 | như nhau |
| Tree of Life | – | – | 0,24 | như nhau |
| Life Giver | – | – | 0,16 | như nhau |
| Cold Blood | – | – | 0,24 | như nhau |
| Sensory Overload | – | – | 0,34 | **0,6** |
| Self Heal | – | – | 0,16 | như nhau |

## Okuyasu
| Chiêu | Giáp | Bật từ | Trúng | Trượt |
|---|---|---|---|---|
| Heavy Knuckle | – | – | 0,2 | **0,4** |
| Hand Rush | Super | **0,1** | 0,26 | **0,5** |
| Erase Rush | Super | **0,3** | 0,6 | **0,9** |
| Erase ⚡ | Hyper | **0,3** | 0,6 | **0,9** |
| Space Pull | – | – | 0,18 | **0,4** |
| Teleport | – | – | 0,18 | như nhau |
| Stomp Rush | Super | từ lúc đấm trúng | 0,38 | **0,6** |

## Pucci
| Chiêu | Giáp | Bật từ | Trúng | Trượt |
|---|---|---|---|---|
| Disc Punch | – | – | 0,18 | **0,4** |
| Đấm tay không (mất Stand) | – | – | 0,15 | **0,35** |
| Uoshaa Rush | Super | **0,1** | 0,26 | **0,5** |
| Disc Steal | – | – | 0,36 | **0,6** |
| Disc Throw | – | – | 0,24 | như nhau |
| Melting Illusion (phản đòn) | – | – | 0,16 | 0,32 |
| Fourteen Words | – | – | 0,25 | như nhau |
| Heart Pierce | – | – | 0,5 | **0,7** |
| Pistol | – | – | 0,3 | như nhau |
| Inversion Punch | – | – | 0,18 | **0,4** |
| Ushaa Rush | Super | **0,1** | 0,26 | **0,5** |
| Zero Gravity (phản đòn) | – | – | 0,16 | 0,32 |
| Self Inversion | bất tử 1 giây | – | 0 | như nhau |
| Rock Launch | – | – | 0,42 | như nhau |

## Cách làm trong mã (Claude đã định, chưa viết)
Ghi lại để lần sau làm tiếp khỏi phải đọc lại hết mã.
- File mới `src/armor.js`. Mỗi người có `f.move` (chiêu đang ra): khối TUNE của chiêu, lúc bắt đầu, lúc bật giáp, lúc hết ra đòn, số cú đấm (`attack.no`), ô chiêu, đã trúng chưa. Thêm vào STATE, chép `{...}` khi lưu cho Mandom, dời giờ trong `delay` và `restore`.
- Mỗi khung (cạnh `stepActing` trong GameScene): còn `f.move` thì giữ hồi chiêu đứng yên (đẩy `readyAts[ô]` = now + hồi, đánh thường thì `basicReadyAt`; cả các hồi riêng như `gio.wait`, `kw.relReady`), nên hồi tự chạy đủ từ lúc hết chiêu hay bị cắt. Bị cắt (hết máu, choáng, khựng, bị khoá, bị ghim, `attack.no` đổi) thì bỏ `f.move`. Hết ra đòn thì vào endlag: số trúng nếu đã trúng, không thì số trượt.
- Endlag: `lagUntil` (thêm vào TIMERS) đặt luôn `busyUntil`, `rootUntil`, `cooldownUntil`; xoá nút đã nhớ (basicBuf, specialBuf, jumpBuf); chặn phím trong Fighter.update giống `dazeUntil` (chừa đổi ô và Release). Bị đánh thì hết endlag. Máy tự thấy người đang hở qua `busyUntil`, `rootUntil` (aisense openFor).
- Đang có `f.move` thì không tung chiêu khác, không đánh thường chen vào (để không bỏ qua được endlag).
- Túm (Guard Toss, Deadlock): chiêu hết lúc túm được; quăng xong thì endlag trúng (bỏ số viết cứng FOLLOW 420, 260 ở westwood.js).
- `armorOf(f, now)` trả 0, 1, 2. Trong `takeHit`: đòn có cờ xuyên giáp thì coi như 0; đòn mạnh = không phải đòn nhẹ và lực ≥ `hit.strong`; giữ được thì chỉ mất máu, trả `firm: true`, không buông túm, không rơi Tap Shot. `hurt()` (bẫy map): có giáp thì giữ, trừ bẫy đánh văng chỉ giữ với hyper. Thay các chỗ đang hỏi riêng `judging`, `erasing`, `okuFirm`, `inFlurry`, `inhaling`, `throwing` bằng giáp.
- Đấm liên hoàn (flurry.js): người trúng đang có giáp thì không đặt `staggerUntil` mỗi khung. clash.js: endlag của bên thua đổi theo số mới.
- Khoá TUNE mới cho từng chiêu: `armor` (0, 1, 2), `armorFrom` (ms), `breaks` (1 = xuyên giáp), `lagHit`, `lagMiss` cho đòn hai số, `lag` cho một số; chú thích tiếng Việt có đơn vị. Sửa mọi chỗ đang dùng `lag`, `recover`, `miss` cũ (cả `duration`, aitune.js dùng `lagMiss ?? lag`, nhãn ở design/chinh-so.js). Không đổi `MARK`.
- Vật bay, đòn xuyên giáp mang cờ `breaks` (thiên thạch, dao Muda Knife, đạn Tap Shot, đạn Deadeye, Star Finger, Judge, Erase, Boot Kick).
- `counters(o, now)`: Dead Stop đang giơ tay và đòn tới từ trước mặt, Melting Illusion, Zero Gravity đang chờ, True Man's World. hitGrab hỏi cái này để túm cũng bị phản.
- Inhale (`dazeFoe`), Space Pull (`pull`): người có giáp thì không cắt chiêu.
- Vẽ: Fighter.draw và drawStand phủ màu nhạt, nhấp nháy, theo mẫu trong phac-thao-giap.js (`tintOf` ở src/draw.js).
- Cập nhật: design/bo-chieu.md (và sửa chỗ lệch đang có: Erase lấy đà, hồi Quick Draw, số Deadeye), design/ban-do-ma.md, dieu-khien.md, nhan-vat-moi.md (chiêu mới phải khai giáp, endlag), tools/mo-phong/goi.mjs nếu thêm tên xuất ở file chỉ vẽ.
