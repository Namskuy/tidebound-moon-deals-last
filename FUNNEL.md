# FUNNEL — best-card-game-20261218-0000

Bismillah.

## Status jujur run 2026-12-18 07:05 WIB
- Campaign terverifikasi API: gratis (entryFeeUsd null), open, accepting,
  pot $100 top 50, deadline 2026-12-19T00:00Z, Force_Last, max 10/hari.
- Antigravity: kuota habis (429) s.d. ~22 Des menurut catatan permanen;
  TIDAK ada verdict Antigravity di run ini, tidak dipanggil ulang.
- Repo `bot/` kena execution-risk notice sesudah init/anchor. Sesuai
  LESSONS §17 repo itu STOP untuk worker terjadwal ini: tidak bundle,
  tidak check, tidak submit, tidak retry/reword. Entry disiapkan lengkap
  di `draft/` (di luar bot/) agar main agent, sesudah go-ahead Dani yang
  menamai repo best-card-game-20261218-0000/bot, mengeksekusi final
  (author ke bot, grader-sim uid 65534, bundle, check, submit) sendiri
  secara sekuensial. Belum ada submission, belum ada biaya.

## Studi pemenang / pola
- Tidak ada campaign kartu sejenis yang sudah final di registry; pola
  game yang dipakai: cover = momen aksi terbaca thumbnail (bukan menu),
  mekanik inti + ancaman + skor terlihat 1 detik, screenshot lain
  menunjukkan variasi state (title/win/loss), source outline berlapis
  (engine/art/audio terpisah), kedalaman sistem nyata bukan demo.
- WINNER-PATTERNS untuk game: feature depth + craft visual adalah
  gerbang; satu twist orisinal yang mengubah keputusan tiap giliran.

## Konsep terpilih: TIDEBOUND — The Moon Deals Last
Trick-taking duel di dek feri malam melawan 3 ferryman AI berjenjang.
SATU twist: Roda Bulan di tengah meja memutar suit trump SETIAP trick
(urutan terlihat di roda), tiap trick ke-4 adalah Low Moon (kartu
terendah menang), dan kartu Eclipse liar membalik arah putaran roda.
Keputusan tiap kartu berubah karena trump masa depan diketahui —
menyimpan trump untuk trick berikutnya adalah intinya.
Sistem: follow-suit wajib, poin dari kartu wajah/As, streak 3 trick
= Lantern Streak +3, tangan 8 trick, match ke 40 poin, tangga 3 rival
(Pip si tikus, Madame Vesper si burung hantu, Captain Nocturne si
rubah) dengan AI berbeda, layar title/win/loss, suara synth, keyboard
+ mouse, bantuan H, pause P, mute M.

Dimensi mengalahkan versi kemarin (game kita sebelumnya): kartu sebagai
sprite hero berlapis + meja berdepth + karakter rival berlapis +
ambient hidup, bukan primitif berlabel (kritik Dani 17 Des).

## G1 Visual contract (sebelum build)
- Satu kalimat: meja feri malam hangat di bawah bulan raksasa, kartu
  perkamen besar menyala oleh lentera, roda bulan emas di tengah.
- Kata sifat terukur: siluet kartu chunky 118x168, palette 7 warna,
  cahaya lentera hangat dari kanan-atas, outline tinta indigo 3px,
  bayangan jatuh ke kiri-bawah, trump selalu berpendar emas.
- Palette: night #101736 (latar), river #0e4a5a (air/meja jauh),
  felt #14635c (meja), parchment #fff3d6 (kartu), lantern #ffb84d
  (cahaya/trump/reward), coral #ff6b5e (bahaya/rival), violet #8b7cf6
  (star/magic), reed #57c98a (suit reed).
- Cahaya: satu sumber lentera kanan-atas; highlight sisi kanan kartu,
  bayangan kontak kiri-bawah berwarna indigo (bukan hitam), vignette.
- Komposisi cover: focal point dua kartu yang dimainkan + roda bulan
  di tengah; tangan pemain fanned besar di bawah; tangan lawan (punggung
  kartu) + potret rival di atas; skor lentera kiri/kanan; trump terbaca
  dari ikon besar di roda dalam 1 detik di thumbnail 768x480.

## Gate G2-G8 (bukti diisi sesudah screenshot)
- G2 sprite berlapis: kartu (frame, jendela art, emblem suit vektor,
  rank sudut, strip nama, gem poin, glow trump), rival berlapis
  (badan, jubah, wajah, aksesori spesies), punggung kartu berpola.
- G3 cahaya satu arah + grayscale check sesudah render.
- G4 depth: langit/bulan/bukit jauh, sungai+tonggak tengah, dek+meja
  dekat, lentera gantung foreground.
- G5 animasi/ambient: deal/flip easing, kartu hover lift+squash,
  kunang-kunang, lentera bergoyang, kilau air, alang-alang, ekor kucing,
  uap teko, bendera feri (>=3 ambient).
- G6 cover poster momen trick + streak, bukan grid diam.
- G7 iterasi visual >=3 putaran tercatat di bawah.
- G8 Verifier visual independen sebelum submit (oleh main agent/verifier
  sesudah go-ahead; run ini: self-check jujur + screenshot dibuka mata).

## Bukti build + iterasi visual (G7, 3 putaran, dilihat mata sendiri)
- Engine test Node: deck 53, trump/Low Moon/Eclipse/follow-suit benar;
  simulasi 60 match per rival vs pemain acak: Pip menang 21/60 untuk
  pemain acak, Vesper 11/60, Nocturne 1/60 — gradasi AI nyata.
- Putaran 1 (cover/title/win/loss 1280x800): cacat terburuk — teko &
  kucing ambient tertutup panel samping; Madame Vesper tertutup tombol
  di title; speech bubble menutup wajah rubah + judul champion terpotong
  di layar menang; beam mercusuar terlalu pekat/geometris.
- Putaran 2: props dipindah ke dek terlihat, rival title diperkecil/
  diturunkan, speech dipindah ke atas kepala, judul champion dikecilkan,
  beam dilembutkan, jendela art kartu digelapkan agar emblem suit
  menonjol, tumpukan deck + tricks-won di felt, spacing tangan dilebarkan.
  Hasil: cover focal point roda bulan + dua kartu trump terbaca,
  champion bersih.
- Putaran 3: thumbnail cover 768x480 dan versi grayscale dibuka —
  kartu, roda, trump Tides, skor tetap terbaca hanya dari nilai
  terang-gelap (G3/G6 lolos). Poles: ikon rank sudut dikecilkan,
  kucing diterangkan. Screenshot final JPG 117-192 KiB (<256 KiB),
  1280x800, di draft/screenshots/ (cover momen trick, title,
  champion, loss).
- Ambient >=3 terlihat di cover: kunang-kunang, lentera gantung
  bergoyang, kilau bulan di sungai, alang-alang, uap teko, kucing
  tidur berekor bergerak, bendera feri, beam mercusuar.
- BELUM dilakukan (karena notice di bot/): grader-sim uid 65534,
  bundle, kit check, submit, repo GitHub, dossier test. vendor/
  makefun-game.ts belum disalin ke draft — main agent menyalin dari
  kit/ unchanged saat authoring bot. Verifier visual independen
  diminta menilai draft ini (statis) di run yang sama.
- Langkah main agent sesudah go-ahead Dani menamai
  best-card-game-20261218-0000/bot: salin draft ke bot (game/,
  screenshots/, main.ts, README, FUNNEL, shots.json, vendor dari kit,
  .makefun/owner.json), commit, grader-sim 2x byte-identical,
  bundle dengan sesi run ini, kit check, submit, poll, publish GitHub
  Namskuy/tidebound-moon-deals-last + About/badge, update REGISTRY.
  R1 cutoff 13:00 WIB 18 Des — submit sebelum itu bila go-ahead datang.
- Verifier visual independen (statis, run sama): PASS untuk draft,
  cover layak etalase judge. Cacatnya: cover ramai di pinggir, rank
  bawah menimpa strip nama, layar win/loss lebih datar + skor dobel.
  Dua yang terakhir diperbaiki sesudah verdict (strip nama digeser,
  label skor dobel dihapus) dan screenshot dirender ulang final.
