# Jojo 2P

Game Ä‘á»‘i khÃ¡ng ngÆ°á»i que 2D, váº­t lÃ½ ragdoll, 2 ngÆ°á»i chÆ¡i trÃªn cÃ¹ng má»™t Ä‘iá»‡n thoáº¡i.
LÃ m báº±ng Phaser 3 + Matter.js + Vite.

## CÃ¡ch cháº¡y

1. Má»Ÿ PowerShell trong thÆ° má»¥c nÃ y.
2. Láº§n Ä‘áº§u tiÃªn: `npm install`
3. Cháº¡y game: `npm run dev`
4. Má»Ÿ Ä‘á»‹a chá»‰ hiá»‡n ra (vÃ­ dá»¥ http://localhost:5173) báº±ng trÃ¬nh duyá»‡t.
   Muá»‘n chÆ¡i trÃªn Ä‘iá»‡n thoáº¡i: Ä‘iá»‡n thoáº¡i vÃ  mÃ¡y tÃ­nh dÃ¹ng chung Wi-Fi, má»Ÿ Ä‘á»‹a chá»‰ "Network" hiá»‡n ra, rá»“i xoay ngang Ä‘iá»‡n thoáº¡i.
5. Táº¯t game: báº¥m Ctrl + C trong PowerShell.

## CÃ¡ch chÆ¡i

TrÆ°á»›c má»—i tráº­n, má»—i ngÆ°á»i chá»n má»™t nhÃ¢n váº­t (cháº¡m vÃ o tháº», hoáº·c dÃ¹ng phÃ­m: ngÆ°á»i 1 A/D Ä‘á»•i, F chá»n; ngÆ°á»i 2 mÅ©i tÃªn Ä‘á»•i, L chá»n).
Hai ngÆ°á»i que má»m oáº·t kiá»ƒu ragdoll Ä‘Ã¡nh nhau. Háº¿t mÃ¡u (100) lÃ  thua. Háº¿t tráº­n báº¥m "ChÆ¡i láº¡i" (Enter) hoáº·c "Äá»•i nhÃ¢n váº­t" (Esc).

### NhÃ¢n váº­t

| NhÃ¢n váº­t | Stand | ChiÃªu Ä‘áº·c biá»‡t |
|---|---|---|
| Viviano Westwood (Ä‘á»™i mÅ© quáº£n ngá»¥c) | Planet Waves | MÆ°a thiÃªn tháº¡ch (6 viÃªn x 5), ThiÃªn tháº¡ch lá»›n (22, cÃ³ bÃ³ng Ä‘á» bÃ¡o trÆ°á»›c), Äáº¥m quáº£n ngá»¥c (20). Miá»…n nhiá»…m thiÃªn tháº¡ch. |
| Sale (tÃ³c dá»±ng) | Kraft Work | Ghim cháº·t (8, ghim cá»©ng Ä‘á»‘i thá»§ 1,6 giÃ¢y, lá»±c Ä‘Ã¡nh trong lÃºc ghim tÃ­ch láº¡i rá»“i háº¥t vÄƒng), Äáº¡n tÃ­ch nÄƒng (3 viÃªn x 7), Äáº¥m Ä‘á»™ng nÄƒng (18). |

TÃªn chiÃªu Ä‘áº·c biá»‡t Ä‘ang cÃ³ hiá»‡n dÆ°á»›i thanh mÃ¡u. DÃ¹ng xong sáº½ bá»‘c ngáº«u nhiÃªn chiÃªu khÃ¡c cá»§a nhÃ¢n váº­t Ä‘Ã³.
### TrÃªn Ä‘iá»‡n thoáº¡i

Má»—i ngÆ°á»i cÃ³ **1 joystick** (phÃ­a ngoÃ i) vÃ  **1 nÃºt chiÃªu âœŠ** (phÃ­a trong), á»Ÿ gÃ³c dÆ°á»›i bÃªn mÃ¬nh.

- Joystick: kÃ©o trÃ¡i/pháº£i Ä‘á»ƒ Ä‘i; giá»¯ lÃªn khoáº£ng 0,25 giÃ¢y Ä‘á»ƒ nháº£y; giá»¯ xuá»‘ng khoáº£ng 0,25 giÃ¢y Ä‘á»ƒ Ä‘á»¡ Ä‘Ã²n, tháº£ ra lÃ  háº¿t Ä‘á»¡.
- NÃºt chiÃªu: cháº¡m nhanh lÃ  Ä‘Ã²n thÆ°á»ng; giá»¯ tá»« 1 giÃ¢y trá»Ÿ lÃªn (vÃ²ng quanh nÃºt chuyá»ƒn vÃ ng) rá»“i tháº£ lÃ  chiÃªu Ä‘áº·c biá»‡t.

### TrÃªn mÃ¡y tÃ­nh

| | NgÆ°á»i 1 (XANH) | NgÆ°á»i 2 (Äá»Ž) |
|---|---|---|
| Äi trÃ¡i / pháº£i | A / D | MÅ©i tÃªn trÃ¡i / pháº£i |
| Nháº£y (giá»¯ 0,25 giÃ¢y) | W | MÅ©i tÃªn lÃªn |
| Äá»¡ Ä‘Ã²n (giá»¯) | S | MÅ©i tÃªn xuá»‘ng |
| NÃºt chiÃªu | F | L |

### SÃ¡t thÆ°Æ¡ng

- ÄÃ²n thÆ°á»ng: 10 mÃ¡u.
- ChiÃªu Ä‘áº·c biá»‡t: xem báº£ng nhÃ¢n váº­t á»Ÿ trÃªn.
- Äang Ä‘á»¡ Ä‘Ã²n (quay máº·t vá» phÃ­a Ä‘á»‘i thá»§): Ä‘Ã²n thÆ°á»ng khÃ´ng máº¥t mÃ¡u, chiÃªu Ä‘áº·c biá»‡t máº¥t má»™t ná»­a.
- ChiÃªu tá»‘i thÆ°á»£ng: chÆ°a lÃ m (Ä‘iá»u kiá»‡n má»Ÿ chÆ°a chá»‘t).

Sá»‘ "fps" á»Ÿ giá»¯a trÃªn cÃ¹ng cho biáº¿t game cháº¡y mÆ°á»£t Ä‘áº¿n Ä‘Ã¢u (60 lÃ  mÆ°á»£t nháº¥t).

## CÃ¡c giai Ä‘oáº¡n

- [x] Giai Ä‘oáº¡n 1: hai ngÆ°á»i que Ä‘Ã¡nh nhau Ä‘Æ°á»£c, thanh mÃ¡u, tháº¯ng thua.
- [x] Äiá»u khiá»ƒn má»›i: joystick + nÃºt chiÃªu, Ä‘á»¡ Ä‘Ã²n, chiÃªu Ä‘áº·c biá»‡t ngáº«u nhiÃªn (táº¡m thá»i).
- [x] 2 nhÃ¢n váº­t JoJo Ä‘áº§u tiÃªn: Viviano Westwood (Planet Waves), Sale (Kraft Work), mÃ n chá»n nhÃ¢n váº­t.
- [ ] ThÃªm nhÃ¢n váº­t JoJo, chiÃªu tá»‘i thÆ°á»£ng
- [ ] Äáº¥u vá»›i mÃ¡y
- [ ] ChÆ¡i offline (PWA), Ä‘Æ°a lÃªn GitHub Pages
- [ ] ÄÃ³ng gÃ³i Android báº±ng Capacitor
