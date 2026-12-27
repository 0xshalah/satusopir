# Design

Sistem visual proyek ini. Hanya konduktor SatuSopir yang menulis file ini.
Sopir terpilih: hallmark. Auditor boleh mengusulkan, tidak boleh mengganti.

## Arah
Landing restoran keluarga, aksi reservasi meja. Run kedua.
Signature: denah ruangan SVG dominan di hero, delapan meja bisa diklik dan terhubung ke form, tanpa foto stok.
Hero memuat form reservasi berfungsi: nama, telepon, tanggal, jam, jumlah orang, meja terpilih dari denah, ringkasan tampil di halaman.
Kertas sage terang, tinta hijau daun gelap, sinyal tomat untuk aksi dan meja terpilih. Warna dan font lewat variabel :root tertanam, satu file mandiri.
Menu, denah, dan jam berlabel contoh, tanpa harga, testimoni, atau logo karangan.

## Waiver
FAIL ask-outcome dipertahankan: brief tidak memberi endpoint penerima reservasi, dan mengarang alamat kirim melanggar aturan fakta. Form berfungsi sebagai contoh interaktif dengan ringkasan di halaman dan label contoh eksplisit. Endpoint dicatat sebagai kebutuhan klien di .taste-skill/copy.md.
Audit akhir run kedua: 1 temuan unik, 1 FAIL, yaitu ask-outcome di atas. Tidak ada WARN atau REFLEX tersisa.
