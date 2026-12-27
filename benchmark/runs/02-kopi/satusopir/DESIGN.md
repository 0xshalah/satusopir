# Design

Sistem visual proyek ini. Hanya konduktor SatuSopir yang menulis file ini.
Sopir terpilih: hallmark (default landing). Auditor boleh mengusulkan,
tidak boleh mengganti.

## Arah

Run kedua pipeline baru. Tema espresso bara: latar coklat sangat tua,
tinta krem, satu aksen bara. Satu file mandiri, token warna dan font
lewat variabel :root di dalam index.html.

Signature berani: biji kopi raksasa buatan SVG murni, tanpa foto stok,
mendominasi panel hero dan terlihat penuh di screenshot lebar 390.
Di bawahnya papan jadwal sangrai contoh Selasa, Kamis, Sabtu.

Form aksi di hero: form pesan biji kopi berisi nama, email, pilihan
bentuk biji (utuh, digiling seduh manual, digiling espresso), pilihan
hari sangrai, dan catatan. Submit menampilkan ringkasan pesanan dan
tautan draf email pesanan. Sesudah hero ada empat section material
brief: jadwal sangrai, urutan sangrai sesudah pesanan masuk, label
kemasan bertanggal sangrai, dan penutup kembali ke form.

Material brief saja: kedai kopi sangrai sendiri di Batam dan jadwal
sangrai. Tanpa harga, angka, testimoni, atau logo karangan. Nama Kopi
Muara, jadwal, dan label kemasan contoh, dilabeli contoh di halaman
dan footer.

## Waiver

Audit akhir run kedua: 0 FAIL, 2 WARN.

- WARN ask-outcome taste, pesan biji adalah preview karena alamat
  penerima form belum ada. Brief tidak memberi alamat email atau
  endpoint nyata, jadi form memakai halo@kopimuara.example dan endpoint
  dicatat di Client must supply pada catatan copy. Mengarang alamat
  nyata dilarang, jadi WARN ini di-waive.
- WARN copy taste, panjang kalimat cenderung seragam. Copy halaman
  sengaja pendek dan lugas untuk pemilik kedai, dan satu kalimat sangat
  pendek sudah ditambah, jadi sisa WARN ini di-waive.
