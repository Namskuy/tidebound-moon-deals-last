# FUNNEL — best-card-game-20261218-0000 v2 PRISMFALL

Bismillah.

## Status
- v1 TIDEBOUND submit 01a28789, R1 rank 2956/9960 score 565455
  (terverifikasi `makefun rounds` 15:28 WIB 18 Des), di luar reward
  top 50 — boleh ditimpa. R2 cutoff 19:00 WIB 18 Des, R3 01:00 WIB
  19 Des, final/deadline 07:00 WIB 19 Des. Gratis, pot $100 top 50.
- Dani 15:24 WIB 18 Des: rekomendasi card game v2 — original
  tactical card-duel, tema vivid bukan felt hijau, 4-suit counter
  color+shape, mana/combo/lane, AI intent terbaca, kartu legible
  thumbnail, animasi slide/flip/hover, keyboard+mouse, Web Audio,
  static game/ 8-12 modul, 4 screenshot PNG.
- Antigravity 429 (kuota habis s.d. ~22 Des): tidak dipanggil, nol
  billing, tidak ada verdict Antigravity — dicatat jujur.

## Konsep v2: PRISMFALL — Duel of the Shattered Sky
Duel taktis 3 lane di arena langit pecah melawan 3 Warden berjenjang
(20/24/28 HP). SATU twist: intent Warden telegraphed terbuka —
kartu + lane, dari turn 3 dua kartu sekaligus — jadi tiap hand
adalah keputusan counter/block/race. 4 suit counter cycle
Ember▲ > Thorn◆ > Bolt★ > Tide● > Ember (+2 dmg, warna+bentuk),
mana tumbuh tiap turn, Resonance combo chain satu suit = +2/+2,
keyword Rush/Mend/Pierce/Aegis, clash semua lane simultan, lane
kosong = damage ke hero. Dimensi mengalahkan v1: kedalaman
keputusan terbaca dari cover (lane+counter+intent+mana+combo),
tema vivid magenta/prisma vs felt hijau, 12 modul single-job vs 5.

## G1 Visual contract
- Satu kalimat: arena langit pecah ungu-magenta, prisma raksasa
  membiaskan cahaya ke 3 lane, kartu makhluk jenuh besar terbaca.
- Palette: sky #1b0f3d→#c73e7e, gold #ffcf5c, ember #ff5a36,
  thorn #22c55e, bolt #f5c518, tide #14b8e6, parchment #fff6e3.
- Cahaya: satu sumber prisma tengah-atas; rim emas, bayangan
  kontak indigo, vignette.
- Cover: momen mid-clash turn 6 — 2 lane counter +2, intent
  Skybreaker→CENTER + Venom Bloom→LEFT, kartu terpilih terangkat,
  mana 5/8, HP kedua hero, hand 5 kartu. Terbaca 1 detik.

## Bukti build + iterasi (dilihat mata sendiri)
- Engine test Node: simulasi greedy 60 match/warden — menang
  48/55/49 dari 60, rata-rata 7.7–10.4 turn (setelah intent kedua
  turn 3+; sebelumnya 57/60 terlalu mudah, diperbaiki).
- Iterasi 1: kartu kepotong bawah, nama tertutup gem, mana/HP
  tertutup hand, panel log overflow, tombol title overflow.
- Iterasi 2: unit/hand dikecilkan, badge masuk frame, HUD digeser;
  nama masih tertutup gem, keyword tertutup badge.
- Iterasi 3: header kartu redesain (nama full-width bawah gem,
  suit shape+warna), keyword tag di atas badge, label COUNTER +2
  jadi pill tengah lane, info kartu terpilih masuk panel kiri.
  Cover 768x480 thumbnail dibuka: lane/counter/intent/mana/HP/
  cost-atk-hp terbaca.
- Screenshot 4 PNG 1024x640, 121–175 KiB (<256 KiB): cover, title,
  win, loss — render Chrome headless dari state game asli
  (?shot= staging), quantize PNG saja, tanpa edit isi.
- Ambient ≥3: aurora bergerak, shard melayang, bintang berkelip,
  prisma berdenyut + beam, crown shard Warden mengorbit, scarf
  knight berkibar, partikel clash.
- Verifier visual independen: SHIP — v2 jelas lebih baik dari v1
  (side-by-side), thumbnail terbaca; cacat tersisa: cover padat,
  sprite makhluk sederhana, background pita warna. Dicatat jujur.
