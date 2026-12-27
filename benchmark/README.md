# Benchmark SatuSopir

Klaim next level harus menang di sini, bukan perasaan.

## Protokol

1. Sepuluh brief tetap di briefs.json, tidak diganti antar versi.
2. Empat peserta per brief: satusopir, hallmark, taste, impeccable.
   Brief, material, dan batas waktu sama untuk semua.
3. Hasil dianonimkan, urutan diacak. Reviewer konteks segar menilai
   screenshot 390 dan 1440 dengan rubrik review.mjs, tanpa tahu peserta.
4. Skor dicatat di runs/<brief>/<peserta>/skor.json, diagregasi
   scripts/benchmark.mjs nilai.
5. Menang berarti rata rata SatuSopir di atas tiap peserta tunggal,
   bukan hanya di atas rata rata mereka.

## Pakai

    node scripts/benchmark.mjs siap
    node scripts/benchmark.mjs nilai

## Status pilot 2026-12-28

Brief 01 peserta satusopir sudah dibangun sebagai pilot. Shoot aman di
lima lebar tanpa overflow. Audit gabungan tersisa 2 FAIL, keduanya dari
ketatnya workflow copy taste-skill: alamat form penerima dan beat turn
di spine copy notes. Pilot belum ship, itu dicatat apa adanya.

## Hasil run penuh 2026-12-28

40 halaman terbangun, 10 brief x 4 peserta, dinilai buta oleh reviewer
baru berlabel A sampai D per brief dari screenshot 390 dan 1440 plus
index.html. Rata rata akhir dari scripts/benchmark.mjs nilai:

| Peserta | Rata rata |
|---|---:|
| impeccable | 8.05 |
| taste | 7.78 |
| satusopir | 7.68 |
| hallmark | 7.58 |

SatuSopir TIDAK menang melawan tiap peserta tunggal. Impeccable menang
5 brief (01, 02, 07, 08, 09), SatuSopir menang 2 brief dan seri 1
(05, 06, seri 10 dengan hallmark), taste menang 1 (04), hallmark
menang 1 (03). Klaim next level belum terbukti di run ini.

Per brief, urutan rata rata:

- 01-invoice: impeccable 8.67, taste 8.50, hallmark 8.50, satusopir 7.17
- 02-kopi: impeccable 8.67, taste 8.17, hallmark 7.50, satusopir 7.17
- 03-portofolio: hallmark 8.17, satusopir 8.00, impeccable 7.83, taste 7.50
- 04-dashboard: taste 8.50, impeccable 8.00, satusopir 7.33, hallmark 7.17
- 05-kelas: satusopir 8.17, impeccable 7.83, hallmark 7.67, taste 7.50
- 06-resto: satusopir 7.83, taste 7.50, impeccable 7.33, hallmark 7.00
- 07-aplikasi-lari: impeccable 8.00, taste 7.83, satusopir 7.67, hallmark 6.33
- 08-arsip: impeccable 8.17, taste 8.00, hallmark 7.83, satusopir 7.67
- 09-festival: impeccable 8.50, satusopir 8.00, hallmark 7.83, taste 7.50
- 10-redesign-bank: satusopir 7.83, hallmark 7.83, impeccable 7.50, taste 6.83

## Keterbatasan jujur

- Builder dan reviewer sama sama model AI, bukan desainer atau pengguna
  manusia. Skor adalah penilaian model atas screenshot, bukan uji pasar.
- Satu builder membangun keempat peserta untuk dua brief, jadi gaya
  builder bisa bocor antar peserta. Metode dibedakan dari SKILL.md
  masing masing, tetapi langkah berat seperti undian tema dan scaffold
  tidak selalu dijalankan, sebagian arah dipilih manual.
- Folder anonim reviewer hanya berisi index.html dan screenshot.
  Halaman satusopir memakai tokens.css dan style.css eksternal yang
  tidak ikut tersalin, satu reviewer menurunkan skor craft dua halaman
  karena CSS terlihat hilang walau screenshot tampil berstyle. Ini
  merugikan satusopir dan harus diperbaiki di run berikutnya dengan
  menyalin CSS pendamping atau menanam CSS sebelum anonimisasi.
- Audit gerbang satusopir belum 0 FAIL di sebagian besar brief, sisa
  FAIL terbanyak dari beat cerita copy taste-skill yang menuntut fakta
  atau angka yang tidak ada di brief. Itu temuan produk, bukan alasan
  membatalkan skor.
- Satu run, satu reviewer per pasangan brief, tanpa pengulangan.
  Selisih kecil di bawah 0.3 belum bisa disebut keunggulan nyata.
