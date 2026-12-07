# Warung Kopi Ingatan

[![Best Point-and-click Game](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/IfanAlva2/point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/IfanAlva2/point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

Game point-and-click satu scene untuk bounty [Best Point-and-click Game](https://make.fun/bounty/best-point-and-click-game-20261206-2000) di make.fun.

## Cerita

Seorang cucu pulang kampung dan hendak menjual rumah mendiang neneknya, Lastri. Rumah itu terkunci — kuncinya dipegang Mbok Sri, pemilik warung kopi tua yang mengingat semua kenakalan masa kecilnya. Untuk membuka pintu, ia harus membuktikan siapa dirinya, menjawab pertanyaan tentang teko yang pecah dulu, dan berani jujur.

## Cara main

- **Klik hotspot** — Mbok Sri (Bicara), Rumah Nenek (Buka), Pohon Mangga (Periksa). Karakter berjalan ke sana, lalu aksinya berjalan.
- **Dialog** — klik pilihan jawaban, atau tekan `1` / `2` / `3`. `Esc` menutup dialog.
- **Inventory** — klik benda di tas untuk memilihnya, lalu klik hotspot untuk memakainya. Klik benda juga menampilkan deskripsinya.
- **Mbok Sri mengingat** — foto yang kautunjukkan, kejujuranmu soal teko yang pecah, dan permintaan maafmu mengubah dialognya dan menentukan apakah ia memberimu kunci rumah.
- **Suara** — synth WebAudio sederhana (klik, petik, chime). Tekan `M` atau tombol di pojok kanan atas untuk mute.

## Jalan cerita (puzzle)

1. Tunjukkan **Foto Lama** ke Mbok Sri — ia mengenalimu sebagai cucu Lastri.
2. Ia menanyakan teko yang pecah waktu kecil: **jujur** (minta maaf) atau **bohong**. Bohong membuatnya menolak — tapi permintaan maaf yang sungguh-sungguh memperbaikinya, dan ia mengingat itu juga.
3. Periksa **Pohon Mangga** — ukiran masa kecilmu memberi petunjuk bahwa kunci ada di Mbok Sri.
4. Serahkan **Surat Wasiat** ke Mbok Sri — ia menyimpan surat itu dan memberimu **Kunci Rumah**.
5. Pakai **Kunci Rumah** pada rumah — pintu terbuka, epilog, dan log memori Mbok Sri.

## Teknologi

- Canvas 2D prosedural — semua gambar dilukis dengan kode, tanpa aset eksternal, tanpa network request, tanpa font eksternal.
- ES modules murni, tanpa library. `main.ts` (Node 22, stdlib saja) menyerahkan game lewat `buildDossier` dari `vendor/makefun-game.ts`.
- Screenshot deterministik: `?shot=cover`, `?shot=dialog`, `?shot=ending` menempatkan game langsung pada state itu.

## Menjalankan lokal

```sh
node serve.ts
# buka http://localhost:8080
```

## Screenshot

`1-warung.png` (cover), `2-dialog.png` (dialog jujur), `3-akhir.png` (pintu terbuka) — render asli kode game di browser, diambil dari `?shot=...` sesuai `shots.json`.

## Lisensi

MIT — lihat `LICENSE`.
