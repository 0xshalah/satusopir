# Design

Sistem visual proyek ini. Hanya konduktor SatuSopir yang menulis file ini.
Sopir terpilih: hallmark (default landing). Auditor boleh mengusulkan,
tidak boleh mengganti.

## Arah

Run kedua pipeline baru. Tema kertas mint, tinta hijau tua, aksen hijau
dan kuning untuk status menunggu, merah untuk telat. Satu file mandiri,
token warna dan font lewat variabel :root di dalam index.html.

Signature berani: papan pembayaran besar berwarna tinta hijau di hero,
berisi daftar invoice contoh fiktif berstatus Lunas, Menunggu, dan
Telat, dengan tombol saring status yang berfungsi dan aksi siapkan
pengingat untuk baris telat. Terlihat di screenshot lebar 390 sebelum
form, karena urutan mobile menaruh papan sesudah lead.

Form aksi di hero: form daftar berisi nama usaha, email usaha, dan
jenis usaha. Submit menampilkan ringkasan dan tautan draf email
pendaftaran. Sesudah hero ada empat section material brief: cara lama
mengecek chat, arti tiga status, contoh kalimat pengingat sopan, dan
penutup kembali ke form.

Material brief saja: aplikasi invoice usaha kecil dan daftar invoice
status bayar. Tanpa angka, harga, testimoni, atau logo karangan. Nama
usaha pada daftar fiktif dan dilabeli contoh di papan dan footer.

## Waiver

Audit akhir run kedua: 0 FAIL, 2 WARN.

- WARN ask-outcome taste, daftar adalah preview karena alamat penerima
  form belum ada. Brief tidak memberi alamat email atau endpoint nyata,
  jadi form memakai halo@invoiceku.example dan endpoint dicatat di
  Client must supply pada catatan copy. Mengarang alamat nyata dilarang,
  jadi WARN ini di-waive.
- WARN copy taste, satu pasang heading berbagi frasa kunci. Frasa itu
  material brief sendiri, yaitu siapa sudah bayar dan invoice, jadi
  dipertahankan supaya janji halaman terbaca sekali lihat.
