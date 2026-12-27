# Design

Sistem visual proyek ini. Hanya konduktor SatuSopir yang menulis file ini.
Sopir terpilih: Hallmark, karena permukaan landing. Auditor boleh
mengusulkan, tidak boleh mengganti.

## Arah run kedua

Poster festival di lapangan gelap. Latar hijau hitam, poster lineup
lime miring dengan bayangan keras oranye sebagai signature dominan di
hero, stiker label contoh, dan form beli tiket berfungsi langsung di
hero: pilihan hari, stepper jumlah tiket dengan status disabled di
batas, ringkasan pilihan hidup, lalu status sesudah submit. Section
berikutnya jadwal panggung dua hari dengan tab, cara beli dan masuk,
info pengunjung dengan FAQ, dan penutup ajakan beli. Semua nama
penampil, nama acara, dan urutan tampil berlabel contoh. Tanggal, jam,
lokasi, dan harga tidak ditulis karena brief tidak memberikannya.

## Token

Satu file mandiri. Semua warna dan font lewat variabel :root tertanam
di index.html, tanpa aset eksternal.

## Audit dan waiver

Audit gabungan tiga pemeriksa run kedua: 0 FAIL. Sisa WARN dijawab di
sini. Tombol stepper jumlah tiket adalah kontrol form, bukan dua CTA
utama bersaing, jadi temuan dua tombol terisi di hero di-waive.
Bayangan keras tanpa blur adalah bahasa poster cetak yang disengaja
pada poster dan tombol, jadi temuan hard offset shadow di-waive.
Tidak ada FAIL yang menuntut fakta di luar brief pada hasil akhir.
