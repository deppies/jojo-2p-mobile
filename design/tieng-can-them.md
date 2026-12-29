# Tiếng cần thêm vào game

<!-- File này do tools/sound-list.js tự viết, đừng sửa tay: chạy lại là mất. -->

**Đã có tiếng: 291/385** (nhóm nên thêm trước: 7/13)

- ✅ **Đã có**: có file thật trong `src/audio/files/`, game đang dùng file đó.
- ♻️ **Dùng lại**: chưa có file riêng, đang mượn file của tiếng khác; bỏ file riêng vào là tự thay.
- ⬜ **Chưa có**: chỗ đó trong game đang im.

## Cách thêm một tiếng

1. Tải mp3 bằng trang tải (design/huong-dan.md, mục Tải mp3 từ YouTube). Ở ô Tên file gõ đúng tên trong bảng, bỏ đuôi, ví dụ `time_stop`.
2. Cắt cho gần bằng độ dài trong bảng, bỏ khoảng lặng ở đầu để tiếng không bị trễ. Game phát nguyên cả file, không tự cắt.
3. Chép file từ `tai-ve/` vào `src/audio/files/`. Tên phải đúng từng chữ, chữ thường; đuôi mp3, ogg, wav hay m4a đều được.
4. Nghe thử ở http://localhost:5173/design/nghe-tieng.html (ô mờ là chưa có tiếng). To nhỏ thì chỉnh `v` của tiếng đó trong `src/audio/bank.js`.
5. Trạng thái ở đây tự đổi khi `npm run dev` đang chạy, hoặc chạy `npm run tieng`.

Tiếng ghi "lặp" được phát nối đuôi liên tục, nên chọn đoạn đều, đầu và cuối giống nhau.

## Nên thêm trước (7/13)

Những tiếng đặc trưng của JoJo, thêm vào sẽ thấy khác nhất.

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng | Cần tìm |
|---|---|---|---|---|
| ✅ Đã có | `time_stop.mp3` | thời gian dừng | 5,5 giây | tiếng dừng thời gian gốc, dùng cho cả Jotaro và DIO |
| ✅ Đã có | `time_resume.mp3` | thời gian chạy lại | 2,6 giây | tiếng thời gian chạy lại |
| ✅ Đã có | `stop_tick.mp3` | kim đồng hồ lúc thời gian đang dừng | 0,7 giây | MỘT tiếng tích của kim đồng hồ |
| ⬜ Chưa có | `time_erase.mp3` | xoá thời gian, màn hình xoẹt | 2,6 giây | tiếng xoá thời gian của King Crimson |
| ✅ Đã có | `rewind.mp3` | Mandom tua ngược | 1,02 giây | tiếng Mandom tua ngược |
| ⬜ Chưa có | `ora.mp3` | ORA: mỗi cú trong Ora Ora Rush | 0,19 giây | MỘT tiếng ORA thật ngắn, mỗi cú đấm phát một lần |
| ⬜ Chưa có | `ora_big.mp3` | ORAAA!: cú đấm nặng, cú cuối của Ora Ora Rush | 0,9 giây | một tiếng ORAAA! kéo dài |
| ⬜ Chưa có | `muda.mp3` | MUDA: mỗi cú trong Muda Muda Rush | 0,19 giây | MỘT tiếng MUDA thật ngắn, mỗi cú đấm phát một lần |
| ✅ Đã có | `muda_big.mp3` | MUDAAA!: cú đấm nặng, cú cuối của Muda Muda Rush | 0,95 giây | một tiếng MUDAAA! kéo dài |
| ⬜ Chưa có | `dora.mp3` | DORA: mỗi cú trong Dorarara Rush | 0,19 giây | MỘT tiếng DORA thật ngắn, mỗi cú đấm phát một lần |
| ✅ Đã có | `dora_big.mp3` | DORAAA!: cú đấm nặng, cú cuối của Dorarara Rush | 0,43 giây | một tiếng DORAAA! kéo dài |
| ✅ Đã có | `stand_out.mp3` | Stand hiện ra | 0,9 giây | tiếng Stand hiện ra |
| ⬜ Chưa có | `menacing.mp3` | sắp hết máu (MENACING!) | 3,4 giây | tiếng ゴゴゴ (menacing) |

## Menu (6/6)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ✅ Đã có | `ui_move.mp3` | chuyển ô chọn | 0,16 giây |
| ✅ Đã có | `ui_ok.mp3` | bấm nút | 0,5 giây |
| ✅ Đã có | `ui_back.mp3` | quay lại | 0,4 giây |
| ✅ Đã có | `ui_lock.mp3` | chốt nhân vật (READY!) | 1,8 giây |
| ✅ Đã có | `ui_pause.mp3` | tạm dừng | 0,8 giây |
| ✅ Đã có | `ui_resume.mp3` | chơi tiếp | 0,7 giây |

## Di chuyển (0/8)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ⬜ Chưa có | `step.mp3` | bước chân | 0,2 giây |
| ⬜ Chưa có | `jump.mp3` | nhảy | 0,35 giây |
| ⬜ Chưa có | `land.mp3` | đáp đất | 0,45 giây |
| ⬜ Chưa có | `climb.mp3` | bám mép trèo lên | 0,45 giây |
| ⬜ Chưa có | `drop.mp3` | tụt khỏi bục | 0,35 giây |
| ⬜ Chưa có | `duck.mp3` | cúi xuống | 0,3 giây |
| ⬜ Chưa có | `falling.mp3` | rơi xuống vực | 1,3 giây |
| ⬜ Chưa có | `fall_out.mp3` | rớt khỏi map (OUT!) | 3 giây |

## Trúng đòn (10/15)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ♻️ Dùng lại hit_mid | `hit_light.mp3` | trúng đòn nhẹ | 0,3 giây |
| ✅ Đã có | `hit_mid.mp3` | trúng đòn vừa | 0,55 giây |
| ✅ Đã có | `hit_heavy.mp3` | trúng đòn mạnh | 1,5 giây |
| ✅ Đã có | `flurry_hit.mp3` | mỗi cú đấm liên hoàn trúng | 0,2 giây |
| ✅ Đã có | `stand_hit.mp3` | đòn trúng Stand | 1 giây |
| ♻️ Dùng lại hit_mid | `bullet_hit.mp3` | đạn, dao găm vào người | 0,4 giây |
| ⬜ Chưa có | `hit_stash.mp3` | đòn dồn vào người đang bị dừng thời gian | 0,8 giây |
| ⬜ Chưa có | `stash_burst.mp3` | mọi đòn dồn nổ cùng lúc | 3,2 giây |
| ✅ Đã có | `clash.mp3` | hai cú đấm chạm nhau (CLASH!) | 2,4 giây |
| ♻️ Dùng lại clash_rush | `deflect.mp3` | cú đấm đánh bật một vật bay | 0,3 giây |
| ✅ Đã có | `clash_rush.mp3` | hai loạt đấm liên hoàn chạm nhau, mỗi cú một tiếng | 0,3 giây |
| ⬜ Chưa có | `fly.mp3` | bị đánh bay, xé gió | 0,9 giây |
| ⬜ Chưa có | `thud.mp3` | rơi xuống đất sau khi bị đánh bay | 0,8 giây |
| ✅ Đã có | `slam.mp3` | đập vào tường, mặt đất, nứt (SLAM!) | 2,4 giây |
| ⬜ Chưa có | `ko.mp3` | cú hạ gục | 4,6 giây |

## Ra đòn, Stand (3/3)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ✅ Đã có | `punch_swing.mp3` | Stand vung nắm đấm | 0,45 giây |
| ♻️ Dùng lại punch_swing | `flurry_swing.mp3` | mỗi cú đấm liên hoàn đấm gió | 0,2 giây |
| ♻️ Dùng lại hit_heavy | `punch_ground.mp3` | nắm đấm Stand chạm đất, tường | 1,4 giây |

## Tiếng hô (29/37)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ✅ Đã có | `ora_punch.mp3` | ORA!: giọng hô cả câu | 0,9 giây |
| ✅ Đã có | `ora_punch_hit.mp3` | ORA! trúng, cú cuối của Ora Ora Rush trúng | 1,62 giây |
| ✅ Đã có | `ora_rush.mp3` | Ora Ora Rush: giọng hô cả tràng | 2,55 giây |
| ✅ Đã có | `ora_rush_hit.mp3` | Ora Ora Rush: loạt đấm trúng | 2,25 giây |
| ✅ Đã có | `muda_punch.mp3` | MUDA!: giọng hô cả câu | 1,09 giây |
| ✅ Đã có | `muda_punch_hit.mp3` | MUDA! trúng, cú cuối của Muda Muda Rush trúng | 0,88 giây |
| ✅ Đã có | `muda_rush.mp3` | Muda Muda Rush: giọng hô cả tràng | 2,93 giây |
| ✅ Đã có | `muda_rush_hit.mp3` | Muda Muda Rush: loạt đấm trúng | 2,23 giây |
| ✅ Đã có | `useless_punch.mp3` | USELESS!: giọng hô cả câu | 0,72 giây |
| ✅ Đã có | `useless_punch_hit.mp3` | USELESS! trúng, cú cuối của Useless Rush trúng | 1,15 giây |
| ✅ Đã có | `useless_sense.mp3` | Sensory Overload: giọng hô cả câu | 1,1 giây |
| ✅ Đã có | `useless_rush.mp3` | Useless Rush: giọng hô cả tràng | 2,57 giây |
| ✅ Đã có | `useless_rush_hit.mp3` | Useless Rush: loạt đấm trúng | 2,3 giây |
| ⬜ Chưa có | `useless.mp3` | MUDA của Giorno: mỗi cú trong Useless Rush | 0,19 giây |
| ⬜ Chưa có | `useless_big.mp3` | MUDAAA! của Giorno: cú đấm nặng, cú cuối của Useless Rush | 0,95 giây |
| ✅ Đã có | `oku_punch.mp3` | Heavy Knuckle: Okuyasu hét "dabo ga!" | 1,14 giây |
| ⬜ Chưa có | `oku_punch_hit.mp3` | Heavy Knuckle trúng, cú cuối của Hand Rush trúng | 1,2 giây |
| ✅ Đã có | `oku_rush.mp3` | Hand Rush: Okuyasu hét cả tràng | 2,57 giây |
| ⬜ Chưa có | `oku_rush_hit.mp3` | Hand Rush: loạt đấm trúng | 2,2 giây |
| ⬜ Chưa có | `oku.mp3` | Okuyasu hét: mỗi cú trong Hand Rush | 0,19 giây |
| ⬜ Chưa có | `oku_big.mp3` | Okuyasu hét to: cú đấm nặng, cú cuối của Hand Rush | 0,9 giây |
| ✅ Đã có | `uosha_punch.mp3` | Disc Punch: Pucci hô lúc lấy đà | 0,82 giây |
| ✅ Đã có | `uosha_punch_hit.mp3` | Disc Punch trúng, cú cuối của Uoshaa Rush trúng | 1,22 giây |
| ✅ Đã có | `uosha_rush.mp3` | Uoshaa Rush: hô kèm loạt đấm | 1,73 giây |
| ✅ Đã có | `uosha_rush_hit.mp3` | Uoshaa Rush: loạt đấm trúng | 2 giây |
| ⬜ Chưa có | `usha.mp3` | USHA: mỗi cú trong Ushaa Rush | 0,19 giây |
| ⬜ Chưa có | `usha_big.mp3` | USHAAA!: cú cuối của Ushaa Rush | 0,9 giây |
| ✅ Đã có | `usha_punch.mp3` | Inversion Punch: C-MOON hô lúc lấy đà | 0,43 giây |
| ✅ Đã có | `usha_punch2.mp3` | Inversion Punch: C-MOON hô lúc lấy đà | 0,75 giây |
| ✅ Đã có | `usha_punch_hit.mp3` | Inversion Punch trúng, cú cuối của Ushaa Rush trúng | 0,37 giây |
| ✅ Đã có | `usha_punch_hit2.mp3` | Inversion Punch trúng | 0,76 giây |
| ✅ Đã có | `usha_punch_hit3.mp3` | Inversion Punch trúng | 0,72 giây |
| ✅ Đã có | `usha_punch_hit4.mp3` | Inversion Punch trúng | 0,42 giây |
| ✅ Đã có | `usha_rush.mp3` | Ushaa Rush: hô kèm loạt đấm | 1,12 giây |
| ✅ Đã có | `usha_rush_hit.mp3` | Ushaa Rush: loạt đấm trúng | 1,93 giây |
| ✅ Đã có | `usha_rush_hit2.mp3` | Ushaa Rush: loạt đấm trúng | 1,8 giây |
| ✅ Đã có | `usha_rush_hit3.mp3` | Ushaa Rush: loạt đấm trúng | 1,98 giây |

## Sale (19/20)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ✅ Đã có | `pose_sale.mp3` | Sale nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo | 5,5 giây |
| ✅ Đã có | `die_sale.mp3` | Sale hét "are o!" lúc bị hạ gục | 0,82 giây |
| ✅ Đã có | `kraft_call.mp3` | Sale gọi "Kraft Work!": Kinetic Barrage, Release | 1,18 giây |
| ⬜ Chưa có | `stand_out_sale.mp3` | Kraft Work hiện ra | 1,2 giây |
| ✅ Đã có | `pin.mp3` | Kraft Work ghim vật bay (LOCK!) | 1 giây |
| ✅ Đã có | `tap.mp3` | Kraft Work gõ nạp lực (tiếng gốc) | 0,21 giây |
| ✅ Đã có | `tap_full.mp3` | vật đã nạp đầy lực | 0,98 giây |
| ♻️ Dùng lại casing | `item_drop.mp3` | vật hết ghim, rơi xuống | 0,4 giây |
| ✅ Đã có | `snap.mp3` | búng tay (Release) | 0,11 giây |
| ✅ Đã có | `launch.mp3` | vật bung ra với toàn bộ lực | 1,08 giây |
| ✅ Đã có | `trap_catch.mp3` | dính bẫy, bị ghim tay chân (LOCKED!) | 1,6 giây |
| ♻️ Dùng lại trap_catch | `unpin.mp3` | thoát khỏi chỗ bị ghim | 0,8 giây |
| ♻️ Dùng lại bullet_in | `bullet_up.mp3` | Tap Shot: đưa viên đạn lên | 0,5 giây |
| ♻️ Dùng lại punch_swing | `dead_stop.mp3` | Dead Stop: Kraft Work ra đứng chắn, chụm tay chờ | 0,6 giây |
| ♻️ Dùng lại pin | `stop_catch.mp3` | Dead Stop: bàn tay chặn đứng đòn | 0,8 giây |
| ♻️ Dùng lại knife_throw | `stone_throw.mp3` | Loose Stones: Sale ném ba viên đá | 0,6 giây |
| ♻️ Dùng lại pin | `stone_pin.mp3` | Loose Stones: ba viên đá khựng lại giữa trời | 0,8 giây |
| ✅ Đã có | `slam_up.mp3` | Rubble Lock: đấm bật đá khỏi mặt đất | 2,1 giây |
| ✅ Đã có | `rubble_break.mp3` | đá vỡ | 0,75 giây |
| ♻️ Dùng lại dry | `denied.mp3` | không dùng được (NOTHING LOCKED) | 0,45 giây |

## Ringo (16/19)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ✅ Đã có | `pose_ringo.mp3` | Ringo nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo | 6,3 giây |
| ✅ Đã có | `die_ringo.mp3` | Ringo nói "youkoso... otoko no sekai e" lúc bị hạ gục | 4,4 giây |
| ✅ Đã có | `duel_line.mp3` | True Man's World: Ringo nói "seitou naru bouei de wa" lúc vào thế | 2,25 giây |
| ✅ Đã có | `eye_line.mp3` | Deadeye: Ringo nói "hikari no michi o miro" lúc ngắm | 1,9 giây |
| ✅ Đã có | `gun.mp3` | súng Colt: Quick Draw | 1,2 giây |
| ✅ Đã có | `gun_fan.mp3` | súng Colt: Fan the Hammer | 0,8 giây |
| ✅ Đã có | `gun_heavy.mp3` | súng Colt: Deadeye, bắn trả | 3,2 giây |
| ✅ Đã có | `gun_out.mp3` | rút súng khỏi bao | 0,5 giây |
| ✅ Đã có | `gun_in.mp3` | tra súng vào bao | 0,5 giây |
| ✅ Đã có | `cock.mp3` | kéo búa | 0,45 giây |
| ✅ Đã có | `dry.mp3` | bóp cò lúc hết đạn (CLICK!) | 0,3 giây |
| ✅ Đã có | `reload_open.mp3` | mở ổ đạn | 0,45 giây |
| ✅ Đã có | `casing.mp3` | vỏ đạn rơi leng keng | 0,7 giây |
| ✅ Đã có | `bullet_in.mp3` | nhét đạn vào ổ | 0,25 giây |
| ✅ Đã có | `reload_close.mp3` | đóng ổ, nạp xong | 0,6 giây |
| ⬜ Chưa có | `heartbeat.mp3` | tim đập lúc ngắm Deadeye, chờ True Man's World | 0,7 giây |
| ⬜ Chưa có | `duel.mp3` | vào thế True Man's World | 3 giây |
| ✅ Đã có | `rewind_call.mp3` | Ringo gọi "Mandom" lúc vặn đồng hồ, bắt đầu tua | 0,82 giây |
| ⬜ Chưa có | `watch.mp3` | vặn đồng hồ | 0,7 giây |

## Westwood (19/19)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ✅ Đã có | `pose_westwood.mp3` | Westwood nói rồi hét lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo | 4,7 giây |
| ♻️ Dùng lại westwood_shout | `die_westwood.mp3` | Westwood hét lúc bị hạ gục | 1,32 giây |
| ✅ Đã có | `stand_out_westwood.mp3` | Planet Waves hiện ra | 0,78 giây |
| ♻️ Dùng lại punch_swing | `grab_swing.mp3` | lao tới chộp | 0,5 giây |
| ♻️ Dùng lại hit_mid | `grab.mp3` | túm được | 0,4 giây |
| ✅ Đã có | `deadlock.mp3` | khoá cổ (DEADLOCK!) | 0,47 giây |
| ✅ Đã có | `westwood_shout.mp3` | Guard Toss: Westwood hét | 1,32 giây |
| ✅ Đã có | `westwood_kick.mp3` | Boot Kick: Westwood hét | 0,71 giây |
| ✅ Đã có | `lock_line.mp3` | Westwood nói lúc khoá trúng, bị thoát thì tắt theo | 5,57 giây |
| ✅ Đã có | `lock_out.mp3` | Deadlock: Westwood hét, quật ra | 1,13 giây |
| ♻️ Dùng lại gun_in | `struggle.mp3` | giãy giụa thoát khoá | 0,32 giây |
| ♻️ Dùng lại punch_swing | `throw.mp3` | quăng đối thủ đi | 0,9 giây |
| ♻️ Dùng lại punch_swing | `kick.mp3` | Boot Kick quét chân | 0,55 giây |
| ✅ Đã có | `call.mp3` | Planet Waves chỉ tay lên trời | 0,67 giây |
| ✅ Đã có | `star.mp3` | đốm sáng thiên thạch hiện trên trời | 1,25 giây |
| ✅ Đã có | `meteor_fall.mp3` | thiên thạch xé gió lao xuống | 0,62 giây |
| ✅ Đã có | `meteor_hit.mp3` | thiên thạch nổ trúng người | 1,4 giây |
| ✅ Đã có | `meteor_boom.mp3` | thiên thạch đâm xuống đất | 1,29 giây |
| ✅ Đã có | `meteor_melt.mp3` | thiên thạch tan sát người gọi | 0,97 giây |

## Jotaro (13/13)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ✅ Đã có | `pose_jotaro.mp3` | Jotaro nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo | 1,13 giây |
| ✅ Đã có | `die_jotaro.mp3` | Jotaro hét lúc bị hạ gục | 1,97 giây |
| ✅ Đã có | `inhale_line.mp3` | Inhale: Jotaro nói "hito-kokyuu suru uchi da" lúc lấy đà | 1,5 giây |
| ✅ Đã có | `stand_out_jotaro.mp3` | Star Platinum hiện ra | 1,4 giây |
| ✅ Đã có | `stop_cast_jotaro.mp3` | hô Star Platinum! lúc lấy đà dừng thời gian | 1,2 giây |
| ✅ Đã có | `resume_call_jotaro.mp3` | Jotaro nói "toki wa ugokidasu", nói xong đúng lúc thời gian chạy lại | 1,41 giây |
| ♻️ Dùng lại stop_cast_jotaro | `judge_call.mp3` | Judge: hô Star Platinum! lúc lấy đà | 1,2 giây |
| ✅ Đã có | `finger.mp3` | Star Finger vươn ra | 0,98 giây |
| ✅ Đã có | `finger_wind.mp3` | Jotaro hô Star Finger! | 1,93 giây |
| ✅ Đã có | `inhale.mp3` | Inhale: tiếng hút gió, từ lúc lấy hơi | 2,38 giây |
| ✅ Đã có | `judge_rush.mp3` | Judge: một tay giữ cổ, một tay đấm liên hoàn | 2,39 giây |
| ✅ Đã có | `judge_line.mp3` | Judge: Jotaro nói "sabaku no wa... ore no Stand da" | 3,5 giây |
| ✅ Đã có | `judge_punch.mp3` | Judge: cú đấm mạnh cuối | 1,36 giây |

## DIO (19/19)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ✅ Đã có | `pose_dio.mp3` | DIO nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo | 3,81 giây |
| ✅ Đã có | `die_dio.mp3` | DIO hét "kono DIO ga!" lúc bị hạ gục | 3,83 giây |
| ✅ Đã có | `checkmate_line.mp3` | Checkmate: DIO nói "checkmate da!" lúc rút dao | 1,22 giây |
| ✅ Đã có | `blink_line.mp3` | Blink: DIO nói "noroi noroi!" | 1,41 giây |
| ✅ Đã có | `stand_out_dio.mp3` | The World hiện ra | 1,07 giây |
| ✅ Đã có | `resume_call_dio.mp3` | DIO nói "toki wa ugokidasu", nói xong đúng lúc thời gian chạy lại | 1,66 giây |
| ✅ Đã có | `stop_call_dio.mp3` | DIO hô câu thứ hai, lúc thời gian vừa dừng | 1,67 giây |
| ✅ Đã có | `stop_cast_dio.mp3` | DIO hô The World lúc lấy đà dừng thời gian | 1,5 giây |
| ✅ Đã có | `donut_fly.mp3` | Donut: The World bay ra sau lưng | 0,5 giây |
| ✅ Đã có | `donut_call.mp3` | Donut: DIO nói "kore ga The World da" | 2,18 giây |
| ✅ Đã có | `donut_hit.mp3` | Donut: đấm thủng bụng rồi rụt tay ra | 1,31 giây |
| ✅ Đã có | `donut_burst.mp3` | Donut: hết dừng thời gian, đòn phát huy tác dụng | 1,03 giây |
| ♻️ Dùng lại stand_hit | `donut_break.mp3` | Donut bị phá, The World tan biến | 0,8 giây |
| ✅ Đã có | `knife_ready.mp3` | rút dao | 0,8 giây |
| ✅ Đã có | `knife_throw.mp3` | ném một lượt dao | 0,7 giây |
| ✅ Đã có | `muda_knife.mp3` | Muda Knife: DIO hô MUDA liền một mạch tới lúc ném | 3,72 giây |
| ✅ Đã có | `muda_knife_hit.mp3` | Muda Knife trúng | 1,28 giây |
| ✅ Đã có | `knife_stick.mp3` | dao cắm vào đất, tường | 0,6 giây |
| ✅ Đã có | `blink.mp3` | Blink: thoắt biến mất | 1,2 giây |

## Josuke (29/29)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ✅ Đã có | `pose_josuke.mp3` | Josuke nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo | 1,8 giây |
| ✅ Đã có | `die_josuke.mp3` | Josuke hét lúc bị hạ gục | 2,3 giây |
| ✅ Đã có | `heart_line.mp3` | Glass Heart: Josuke nói "ore no jidou tsuibi-dan da ze" | 1,94 giây |
| ✅ Đã có | `pebble_line.mp3` | Pebble Shot: Josuke hô "bearing-dan!" | 1,01 giây |
| ✅ Đã có | `bike_line.mp3` | Motorcycle Rush: Josuke hô "tsukkitte buchinomesu" | 1,59 giây |
| ✅ Đã có | `cut_line.mp3` | Blood Cutter: Josuke hô "kurae!" | 0,58 giây |
| ✅ Đã có | `stand_out_josuke.mp3` | Crazy Diamond hiện ra | 0,62 giây |
| ✅ Đã có | `restore.mp3` | Crazy Diamond chữa lành: mảnh tường, mảnh xe bay về ghép lại | 1,75 giây |
| ✅ Đã có | `restore_quick.mp3` | Crazy Diamond chữa lành, bản ngắn: ghép xe lúc chạm đất, tim kính bị kéo về vết máu | 0,92 giây |
| ✅ Đã có | `crazy_call.mp3` | Josuke gọi "Crazy Diamond!": Concrete Wall | 1,18 giây |
| ♻️ Dùng lại punch_swing | `wall_wind.mp3` | Crazy Diamond co tay lấy đà đấm xuống đất | 0,4 giây |
| ✅ Đã có | `wall_up.mp3` | cú đấm cuối xuống đất, các mảnh bê tông bắn lên | 2,2 giây |
| ♻️ Dùng lại rubble_break | `wall_join.mp3` | các mảnh bê tông ghép lại thành tường | 1,4 giây |
| ✅ Đã có | `wall_break.mp3` | tường bê tông vỡ tung thành các mảnh lớn | 2 giây |
| ♻️ Dùng lại trap_catch | `jail.mp3` | đối thủ bị nhốt vào tường (SEALED!) | 1,9 giây |
| ♻️ Dùng lại rubble_break | `wall_hit.mp3` | đòn đập vào tường bê tông | 0,55 giây |
| ♻️ Dùng lại knife_throw | `blood_cut.mp3` | Blood Cutter: vẩy máu thành lưỡi liềm | 0,8 giây |
| ♻️ Dùng lại knife_throw | `glass_shot.mp3` | Glass Heart: bắn mảnh kính hình trái tim | 1,1 giây |
| ♻️ Dùng lại snap | `flick.mp3` | Pebble Shot: búng viên sỏi | 0,5 giây |
| ✅ Đã có | `bike_build.mp3` | ghép xe máy, đề máy | 1 giây |
| ✅ Đã có | `bike_start.mp3` | xe máy nổ máy rồ ga | 1,63 giây |
| ✅ Đã có | `bike_engine.mp3` | tiếng máy xe ga nhỏ, chạy chậm | 2,1 giây, lặp |
| ✅ Đã có | `bike_fast.mp3` | tiếng máy xe ga lớn, chạy nhanh | 2 giây, lặp |
| ✅ Đã có | `bike_brake.mp3` | phanh gấp, lốp rít | 1,3 giây |
| ✅ Đã có | `bike_ram.mp3` | xe máy đâm trúng người | 0,47 giây |
| ✅ Đã có | `bike_boom.mp3` | xe máy nổ | 3,27 giây |
| ✅ Đã có | `bike_smash.mp3` | Crazy Diamond đập vỡ xe để nhảy lên | 0,72 giây |
| ✅ Đã có | `bike_join.mp3` | ghép xe lại lúc chạm đất, rồ ga | 0,69 giây |
| ✅ Đã có | `bike_bail.mp3` | Josuke bỏ xe cho nó tự lao đi | 2 giây |

## Giorno (20/35)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ✅ Đã có | `pose_giorno.mp3` | Giorno nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo | 2,48 giây |
| ✅ Đã có | `die_giorno.mp3` | Giorno hét lúc bị hạ gục | 1,71 giây |
| ✅ Đã có | `root_line.mp3` | Root Surge: Giorno nói "umarero, seimei yo", thay gold_call | 1,92 giây |
| ✅ Đã có | `frog_line.mp3` | Life Giver: Giorno nói "umarero, atarashii inochi yo", thay gold_call | 2,35 giây |
| ✅ Đã có | `heal_line.mp3` | Self Heal: Giorno nói "jibun no buhin o tsukutta", thay gold_call | 1,26 giây |
| ⬜ Chưa có | `stand_out_giorno.mp3` | Gold Experience hiện ra | 0,8 giây |
| ✅ Đã có | `gold_call.mp3` | Giorno gọi "Gold Experience!": Root Surge, Life Giver, Self Heal | 1,77 giây |
| ♻️ Dùng lại punch_swing | `root_wind.mp3` | Root Surge: Gold Experience cúi xuống chạm đất | 0,4 giây |
| ✅ Đã có | `root_grow.mp3` | Root Surge: rễ cây trồi lên, lao trên mặt đất | 1,72 giây |
| ⬜ Chưa có | `root_hit.mp3` | Root Surge: rễ quật trúng người | 0,8 giây |
| ✅ Đã có | `frog_born.mp3` | Life Giver: chạm vào áo, ếch sinh ra | 1,15 giây |
| ⬜ Chưa có | `frog_hop.mp3` | ếch nhảy | 0,3 giây |
| ⬜ Chưa có | `frog_land.mp3` | ếch đáp đất | 0,2 giây |
| ♻️ Dùng lại donut_hit | `frog_squash.mp3` | Giorno đấm nát ếch của mình | 0,9 giây |
| ⬜ Chưa có | `frog_die.mp3` | ếch chết, trở lại thành vật | 0,6 giây |
| ♻️ Dùng lại gold_call | `fish_line.mp3` | Piranha Toss: câu nói riêng của Giorno, chưa có thì nói gold_call | 1,5 giây |
| ♻️ Dùng lại gold_call | `tree_line.mp3` | Tree of Life: câu nói riêng của Giorno, chưa có thì nói gold_call | 1,5 giây |
| ♻️ Dùng lại gold_call | `snake_line.mp3` | Cold Blood: câu nói riêng của Giorno, chưa có thì nói gold_call | 1,5 giây |
| ♻️ Dùng lại frog_born | `fish_born.mp3` | Piranha Toss: cài áo biến thành cá trong tay | 0,4 giây |
| ♻️ Dùng lại punch_swing | `fish_throw.mp3` | Piranha Toss: ném cá đi | 0,4 giây |
| ⬜ Chưa có | `fish_bite.mp3` | Piranha Toss: cá cắn phập vào người | 0,5 giây |
| ⬜ Chưa có | `fish_gnaw.mp3` | cá gặm, mỗi nửa giây một miếng | 0,2 giây |
| ⬜ Chưa có | `fish_flop.mp3` | cá giãy dưới đất, mỗi lần nảy | 0,2 giây |
| ⬜ Chưa có | `fish_die.mp3` | cá chết, trở lại thành cài áo | 0,6 giây |
| ♻️ Dùng lại root_grow | `tree_grow.mp3` | Tree of Life: cây trồi lên, hất Giorno lên cao | 1,4 giây |
| ⬜ Chưa có | `tree_hit.mp3` | Tree of Life: cây hất văng người đứng sát | 0,8 giây |
| ⬜ Chưa có | `tree_die.mp3` | cây rút xuống đất | 0,6 giây |
| ♻️ Dùng lại frog_born | `snake_born.mp3` | Cold Blood: viên gạch hoá thành rắn | 0,6 giây |
| ⬜ Chưa có | `snake_hiss.mp3` | rắn rít lên, ngóc đầu sắp cắn (tiếng báo để nhảy né) | 0,3 giây |
| ⬜ Chưa có | `snake_bite.mp3` | rắn cắn trúng | 0,4 giây |
| ⬜ Chưa có | `snake_die.mp3` | rắn chết, trở lại thành gạch | 0,6 giây |
| ♻️ Dùng lại launch | `reflect.mp3` | đánh trúng sinh vật, đòn dội lại người đánh | 0,9 giây |
| ✅ Đã có | `soul_out.mp3` | Sensory Overload: hồn bị đấm bật khỏi xác | 1,44 giây |
| ⬜ Chưa có | `soul_back.mp3` | hồn nhập lại vào xác | 0,6 giây |
| ✅ Đã có | `self_heal.mp3` | Self Heal: đứng yên chữa lành | 2,1 giây |

## Okuyasu (19/20)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ✅ Đã có | `pose_okuyasu.mp3` | Okuyasu nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo | 4,57 giây |
| ✅ Đã có | `die_okuyasu.mp3` | Okuyasu hét lúc bị hạ gục | 2,16 giây |
| ⬜ Chưa có | `stand_out_okuyasu.mp3` | The Hand hiện ra | 0,8 giây |
| ✅ Đã có | `hand_call.mp3` | Okuyasu gọi "The Hand!": Erase, Erase Rush, Space Pull, Teleport | 1,15 giây |
| ♻️ Dùng lại punch_swing | `erase_wind.mp3` | Erase: The Hand giơ tay phải lên lấy đà | 1,4 giây |
| ✅ Đã có | `erase.mp3` | Erase: tay phải quẹt mất một khoảng không gian | 0,9 giây |
| ✅ Đã có | `erase_rush.mp3` | Erase Rush: tay phải quẹt xoá liên tục, chỉ tiếng xoẹt, cả loạt | 1,5 giây |
| ♻️ Dùng lại hit_heavy | `erase_hit.mp3` | Erase quẹt trúng người | 1,5 giây |
| ♻️ Dùng lại rubble_break | `erase_ground.mp3` | Erase: đất, bục, đồ vật bị khoét mất | 0,9 giây |
| ♻️ Dùng lại punch_swing | `space_wind.mp3` | Space Pull, Teleport: giơ tay lấy đà | 0,4 giây |
| ✅ Đã có | `space_swipe.mp3` | Space Pull, Teleport: quẹt mất khoảng trống, hai đầu khép lại | 0,7 giây |
| ♻️ Dùng lại punch_swing | `stomp_wind.mp3` | Stomp Rush: Okuyasu co tay sắp đấm | 0,35 giây |
| ✅ Đã có | `stomp_shout.mp3` | Stomp Rush: Okuyasu hét lúc đấm, chạy theo chiêu | 1,63 giây |
| ✅ Đã có | `stomp_punch_hit.mp3` | Stomp Rush: cú đấm mở đầu trúng | 1,4 giây |
| ✅ Đã có | `stomp_rush.mp3` | Stomp Rush: cả loạt giẫm kèm tiếng hét, chạy theo chiêu; có file này thì từng cú giẫm không kêu riêng | 2 giây |
| ✅ Đã có | `stomp_kick_hit.mp3` | Stomp Rush: cú đá cuối trúng | 1,16 giây |
| ♻️ Dùng lại hit_mid | `stomp.mp3` | Stomp Rush: mỗi cú giẫm | 0,4 giây |
| ✅ Đã có | `hand_kick.mp3` | Stomp Rush: The Hand vung chân đá | 0,5 giây |
| ♻️ Dùng lại donut_hit | `limb_lost.mp3` | bị xoá mất một tay hay một chân | 0,9 giây |
| ♻️ Dùng lại restore_quick | `limb_back.mp3` | tay, chân mọc lại (Self Heal) | 0,9 giây |

## Pucci (72/75)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ✅ Đã có | `pose_pucci.mp3` | Whitesnake hiện ra, Pucci nói lúc tạo dáng (đứng yên 3 giây, hoặc thắng trận); thôi tạo dáng thì tắt theo | 3,86 giây |
| ✅ Đã có | `die_pucci.mp3` | Pucci hét lúc bị hạ gục | 2,27 giây |
| ✅ Đã có | `die_cmoon.mp3` | Pucci hét, dạng C-MOON lúc bị hạ gục | 1,85 giây |
| ✅ Đã có | `self_line.mp3` | Self Inversion: Pucci nói "sude ni uragaette iru!" | 2,54 giây |
| ✅ Đã có | `stand_out_pucci.mp3` | Whitesnake hiện ra (C-MOON: stand_out_cmoon) | 0,66 giây |
| ✅ Đã có | `ws_call.mp3` | gọi Whitesnake: lúc bật lái Stand từ xa | 0,97 giây |
| ✅ Đã có | `disc_pop.mp3` | đĩa lòi ra khỏi đầu | 2,15 giây |
| ✅ Đã có | `disc_pop2.mp3` | đĩa lòi ra khỏi đầu | 0,87 giây |
| ✅ Đã có | `disc_pop3.mp3` | đĩa lòi ra khỏi đầu | 1,35 giây |
| ✅ Đã có | `disc_back.mp3` | đĩa trở lại đầu, tiếng rè: tự trượt vào hay nhặt lại | 2,08 giây |
| ✅ Đã có | `disc_back2.mp3` | đĩa trở lại đầu, tiếng rè: tự trượt vào hay nhặt lại | 3,15 giây |
| ✅ Đã có | `disc_back3.mp3` | đĩa trở lại đầu, tiếng rè: tự trượt vào hay nhặt lại | 1,55 giây |
| ✅ Đã có | `steal_line.mp3` | Disc Steal: nói lúc lấy đà | 1,24 giây |
| ✅ Đã có | `disc_grab.mp3` | Disc Steal: tay vừa tóm được đối thủ | 0,42 giây |
| ✅ Đã có | `disc_take.mp3` | Disc Steal: giật đĩa ra | 1,4 giây |
| ✅ Đã có | `ws_chop.mp3` | Disc Steal lúc chưa có đĩa: Whitesnake chặt xuống | 0,8 giây |
| ✅ Đã có | `ws_chop2.mp3` | Disc Steal lúc chưa có đĩa: Whitesnake chặt xuống | 0,58 giây |
| ✅ Đã có | `ws_chop3.mp3` | Disc Steal lúc chưa có đĩa: Whitesnake chặt xuống | 1,15 giây |
| ✅ Đã có | `ws_chop4.mp3` | Disc Steal lúc chưa có đĩa: Whitesnake chặt xuống | 0,62 giây |
| ✅ Đã có | `throw_line.mp3` | Disc Throw: nói lúc ném | 1,46 giây |
| ✅ Đã có | `disc_throw.mp3` | Disc Throw: đĩa bay | 1,37 giây |
| ✅ Đã có | `disc_drop.mp3` | đĩa rơi xuống đất | 0,82 giây |
| ⬜ Chưa có | `disc_doom.mp3` | mất cả hai đĩa: mỗi giây đếm ngược | 0,5 giây |
| ✅ Đã có | `illusion.mp3` | Melting Illusion: dang tay chờ, chạy theo chiêu | 2,87 giây |
| ✅ Đã có | `melt.mp3` | Melting Illusion bị đánh trúng, ảo ảnh tan | 1,25 giây |
| ✅ Đã có | `illusion_line.mp3` | Whitesnake nói lúc ảo ảnh tan, hiện ra sau lưng | 2,37 giây |
| ✅ Đã có | `pierce_line.mp3` | Heart Pierce: nói lúc lấy đà | 0,9 giây |
| ✅ Đã có | `pierce_hit.mp3` | Heart Pierce: tay xuyên qua người | 1,1 giây |
| ✅ Đã có | `pierce_hit2.mp3` | Heart Pierce: tay xuyên qua người | 1,4 giây |
| ⬜ Chưa có | `pierce_out.mp3` | Heart Pierce: từ từ rút tay ra | 0,75 giây |
| ✅ Đã có | `pistol_line.mp3` | Pistol: nói lúc giơ súng | 2,2 giây |
| ♻️ Dùng lại gun_fan | `pistol_shot.mp3` | Pistol: mỗi phát súng | 0,8 giây |
| ⬜ Chưa có | `baby.mp3` | Fourteen Words: ôm Green Baby lên | 1 giây |
| ✅ Đã có | `word_1.mp3` | Fourteen Words: Pucci đọc từ thứ 1, thôi đọc thì tắt theo | 1,13 giây |
| ✅ Đã có | `word_2.mp3` | Fourteen Words: Pucci đọc từ thứ 2, thôi đọc thì tắt theo | 0,89 giây |
| ✅ Đã có | `word_3.mp3` | Fourteen Words: Pucci đọc từ thứ 3, thôi đọc thì tắt theo | 1,15 giây |
| ✅ Đã có | `word_4.mp3` | Fourteen Words: Pucci đọc từ thứ 4, thôi đọc thì tắt theo | 1,29 giây |
| ✅ Đã có | `word_5.mp3` | Fourteen Words: Pucci đọc từ thứ 5, thôi đọc thì tắt theo | 0,84 giây |
| ✅ Đã có | `word_6.mp3` | Fourteen Words: Pucci đọc từ thứ 6, thôi đọc thì tắt theo | 1,4 giây |
| ✅ Đã có | `word_7.mp3` | Fourteen Words: Pucci đọc từ thứ 7, thôi đọc thì tắt theo | 0,89 giây |
| ✅ Đã có | `word_8.mp3` | Fourteen Words: Pucci đọc từ thứ 8, thôi đọc thì tắt theo | 0,77 giây |
| ✅ Đã có | `word_9.mp3` | Fourteen Words: Pucci đọc từ thứ 9, thôi đọc thì tắt theo | 0,68 giây |
| ✅ Đã có | `word_10.mp3` | Fourteen Words: Pucci đọc từ thứ 10, thôi đọc thì tắt theo | 0,62 giây |
| ✅ Đã có | `word_11.mp3` | Fourteen Words: Pucci đọc từ thứ 11, thôi đọc thì tắt theo | 0,76 giây |
| ✅ Đã có | `word_12.mp3` | Fourteen Words: Pucci đọc từ thứ 12, thôi đọc thì tắt theo | 0,89 giây |
| ✅ Đã có | `word_13.mp3` | Fourteen Words: Pucci đọc từ thứ 13, thôi đọc thì tắt theo | 0,76 giây |
| ✅ Đã có | `word_14.mp3` | Fourteen Words: Pucci đọc từ thứ 14, thôi đọc thì tắt theo | 1,53 giây |
| ✅ Đã có | `merge.mp3` | Green Baby nhập vào tay Pucci | 1,76 giây |
| ✅ Đã có | `evolve.mp3` | tiến hoá xong, C-MOON hiện ra | 4,37 giây |
| ✅ Đã có | `remote_on.mp3` | C-MOON: bật lái Stand từ xa | 0,61 giây |
| ✅ Đã có | `moon_call.mp3` | gọi C-MOON!: lúc tiến hoá xong, lúc bật lái từ xa | 0,9 giây |
| ✅ Đã có | `moon_out.mp3` | C-MOON hiện ra lần đầu, sau tiếng gọi | 2,8 giây |
| ✅ Đã có | `stand_out_cmoon.mp3` | C-MOON hiện ra mỗi khi ra đòn | 0,67 giây |
| ✅ Đã có | `pose_cmoon.mp3` | C-MOON nói lúc tạo dáng; thôi tạo dáng thì tắt theo | 4,11 giây |
| ✅ Đã có | `cmoon_walk.mp3` | C-MOON đi, chạy lúc đang bị lái (lặp) | 2,24 giây |
| ✅ Đã có | `usha_swing.mp3` | Inversion Punch: vung tay | 1,06 giây |
| ✅ Đã có | `zero_line.mp3` | Zero Gravity: C-MOON kêu lúc vào dáng chờ | 0,49 giây |
| ✅ Đã có | `rock_line.mp3` | Rock Launch: C-MOON kêu lúc giơ hai tay | 1,26 giây |
| ✅ Đã có | `invert.mp3` | C-MOON: chỗ trúng lộn từ trong ra ngoài | 2,15 giây |
| ✅ Đã có | `invert2.mp3` | C-MOON: chỗ trúng lộn từ trong ra ngoài | 2,59 giây |
| ✅ Đã có | `invert3.mp3` | Ushaa Rush: lát sau các chỗ trúng lộn từ trong ra ngoài | 0,65 giây |
| ✅ Đã có | `invert_back.mp3` | C-MOON: chỗ lộn ngược trở lại như cũ | 0,83 giây |
| ✅ Đã có | `invert_back2.mp3` | C-MOON: chỗ lộn ngược trở lại như cũ | 0,38 giây |
| ♻️ Dùng lại usha_punch_hit3 | `soil_punch.mp3` | C-MOON đấm xuống đất, đặt bẫy | 0,72 giây |
| ✅ Đã có | `soil_warp.mp3` | mặt đất đang bị lộn ngược, tới lúc lật thì hết | 2,81 giây |
| ✅ Đã có | `soil_flip.mp3` | mặt đất lật lên | 0,72 giây |
| ✅ Đã có | `trap_close.mp3` | đất kẹp chặt chân đối thủ | 0,9 giây |
| ✅ Đã có | `zero_hit.mp3` | Zero Gravity: đòn bị chặn | 0,76 giây |
| ✅ Đã có | `zero_hit2.mp3` | Zero Gravity: đòn bị chặn | 0,9 giây |
| ✅ Đã có | `float_air.mp3` | người bị lơ lửng (lặp) | 6,25 giây |
| ✅ Đã có | `self_invert.mp3` | Self Inversion: thân lõm vào trong | 1,05 giây |
| ✅ Đã có | `self_back.mp3` | Self Inversion: thân trở lại như cũ | 0,9 giây |
| ✅ Đã có | `rock_slam.mp3` | Rock Launch: hai nắm đấm giáng xuống đất | 1,58 giây |
| ✅ Đã có | `rock_fly.mp3` | Rock Launch: các mảnh đất bay đi | 1,15 giây |
| ✅ Đã có | `rock_fly2.mp3` | Rock Launch: các mảnh đất bay đi | 0,62 giây |

## Thời gian (2/3)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ⬜ Chưa có | `stop_cast.mp3` | lấy đà dừng thời gian | 0,52 giây |
| ♻️ Dùng lại stop_tick | `rewind_tick.mp3` | kim giật lùi một giây | 0,6 giây |
| ✅ Đã có | `rewind_end.mp3` | tua xong, kim khựng lại | 0,52 giây |

## Trận (0/7)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ⬜ Chưa có | `match_start.mp3` | vào trận | 4 giây |
| ⬜ Chưa có | `swap.mp3` | đổi chiêu | 0,3 giây |
| ⬜ Chưa có | `ready.mp3` | chiêu đã hồi | 0,7 giây |
| ⬜ Chưa có | `pose.mp3` | tạo dáng, cho nhân vật chưa có câu nói riêng pose_<id> | 1,5 giây |
| ⬜ Chưa có | `heal.mp3` | hồi máu | 1,3 giây |
| ⬜ Chưa có | `win.mp3` | chữ WINS! hiện ra | 5 giây |
| ⬜ Chưa có | `banner.mp3` | chữ báo cơ chế của map | 2,6 giây |

## Map (8/44)

| Trạng thái | Tên file | Dùng lúc nào | Dài khoảng |
|---|---|---|---|
| ⬜ Chưa có | `amb_canaveral.mp3` | nền Cape Canaveral: gió, sóng biển xa | 7 giây, lặp |
| ⬜ Chưa có | `amb_superfly.mp3` | nền Super Fly: gió rít qua khung thép | 6 giây, lặp |
| ⬜ Chưa có | `amb_colosseum.mp3` | nền Colosseum: gió trầm trong hầm đá | 6 giây, lặp |
| ⬜ Chưa có | `amb_cairo.mp3` | nền CAIRO BRIDGE: gió đêm, nước sông, thành phố xa | 6 giây, lặp |
| ⬜ Chưa có | `amb_philadelphia.mp3` | nền PHILADELPHIA SEASIDE: gió biển, sóng xa | 6 giây, lặp |
| ⬜ Chưa có | `amb_supplena.mp3` | nền AIR SUPPLENA ISLAND: gió đêm, sóng vỗ chân đảo | 6 giây, lặp |
| ✅ Đã có | `spike_stab.mp3` | giẫm lên chông, chông đâm xuyên chân (bước chẵn, lúc rơi xuống) | 0,22 giây |
| ✅ Đã có | `spike_stab2.mp3` | giẫm lên chông, bước lẻ | 0,3 giây |
| ⬜ Chưa có | `spike_bleed.mp3` | đang đứng trên chông: máu phun liên tục | 1,5 giây, lặp |
| ✅ Đã có | `love_rise.mp3` | vách sáng to Love Train hiện ra: tiếng rền kéo tới khi vách tắt | 9,6 giây |
| ⬜ Chưa có | `love_wall.mp3` | khoang sáng đóng kín | 0,8 giây |
| ⬜ Chưa có | `love_shift.mp3` | đòn chạm vách sáng, chuyển sang người khác | 0,9 giây |
| ⬜ Chưa có | `love_fade.mp3` | vách sáng tắt | 0,8 giây |
| ⬜ Chưa có | `amb_bohemian.mp3` | nền Bohemian Rhapsody: phố xá xa xa | 6 giây, lặp |
| ⬜ Chưa có | `gravity_warn.mp3` | C-MOON giơ tay, sắp đổi trọng lực | 2 giây |
| ✅ Đã có | `gravity_turn.mp3` | Pucci gọi C-MOON!, rồi tiếng nổ rền đúng lúc trọng lực đổi chiều, cả map xoay | 3,1 giây |
| ⬜ Chưa có | `steel_hit.mp3` | đòn, đạn đập vào cột thép | 2 giây |
| ⬜ Chưa có | `steel_echo.mp3` | cột phóng đòn trả lại | 1,8 giây |
| ⬜ Chưa có | `steel_warn.mp3` | bắt đầu hoá thép | 2,4 giây |
| ⬜ Chưa có | `steel_grow.mp3` | thép lan dần trên người | 1,8 giây, lặp |
| ⬜ Chưa có | `steel_turn.mp3` | thành tượng thép | 4,4 giây |
| ⬜ Chưa có | `cable_shoot.mp3` | Toyohiro bắn dây | 1 giây |
| ⬜ Chưa có | `cable_slide.mp3` | Toyohiro đu dây ra ngoài | 1,4 giây |
| ⬜ Chưa có | `requiem_rise.mp3` | Chariot Requiem trồi lên | 6 giây |
| ⬜ Chưa có | `sleep.mp3` | cả hai ngủ gục | 3,4 giây |
| ⬜ Chưa có | `soul_swap.mp3` | hai linh hồn đổi xác | 3 giây |
| ⬜ Chưa có | `glass.mp3` | quả cầu ánh sáng vỡ | 4 giây |
| ⬜ Chưa có | `soul_fade.mp3` | Requiem tan dần | 3 giây |
| ⬜ Chưa có | `book_open.mp3` | sách mở, nhân vật truyện chui ra | 1,8 giây |
| ⬜ Chưa có | `book_close.mp3` | sách đóng lại | 0,9 giây |
| ⬜ Chưa có | `fable_die.mp3` | nhân vật truyện tan thành giấy vụn | 1,5 giây |
| ⬜ Chưa có | `gun_curse.mp3` | khẩu súng của Van Gogh bay vào tay | 1,8 giây |
| ⬜ Chưa có | `freed.mp3` | thoát bùa | 1,4 giây |
| ⬜ Chưa có | `nose.mp3` | mũi Pinocchio đâm ra | 0,8 giây |
| ⬜ Chưa có | `nose_wind.mp3` | Pinocchio lấy đà | 0,6 giây |
| ⬜ Chưa có | `snip.mp3` | kéo của dê mẹ cắt | 0,9 giây |
| ✅ Đã có | `dora_punch.mp3` | DORA!: giọng hô cả câu | 0,57 giây |
| ✅ Đã có | `dora_punch_hit.mp3` | DORA! trúng, cú cuối của Dorarara Rush trúng | 1,6 giây |
| ✅ Đã có | `dora_rush.mp3` | Dorarara Rush: giọng hô cả tràng | 2,55 giây |
| ✅ Đã có | `dora_rush_hit.mp3` | Dorarara Rush: loạt đấm trúng | 2,25 giây |
| ⬜ Chưa có | `bleat.mp3` | dê con kêu, nhảy húc | 0,5 giây |
| ⬜ Chưa có | `wolf_turn.mp3` | hoá sói | 2,6 giây |
| ⬜ Chưa có | `howl.mp3` | sói tru | 2,8 giây |
| ⬜ Chưa có | `bite.mp3` | sói đớp | 0,6 giây |
