# DESIGN.md, dashboard SatuSopir

Ditulis konduktor SatuSopir, satu penulis. Auditor boleh mengusulkan, tidak mengganti sistem terkunci.

- Permukaan: dashboard. Sopir terkunci: Hallmark (default dashboard).
- Run kedua, pipeline baru: hero bisa dicoba, signature berani, hero plus empat blok kerja.
- Kontrol hero: saring status layanan contoh (Semua, Berjalan, Perlu perhatian, Terganggu) yang benar benar menyaring baris tabel dan memperbarui ringkasan, plus tombol Lihat insiden menuju panel insiden.
- Signature: tabel status enam layanan contoh yang hidup dan dominan di atas bidang tinta hijau, status ditulis kata dan bentuk, terlihat di screenshot lebar 390.
- Blok: hero papan status, cara lama, insiden basis data contoh, daftar tindakan yang bisa dicentang, penutup label simulasi.
- Satu file mandiri: CSS dan token warna serta font tertanam di index.html lewat variabel :root, tanpa file eksternal.
- Material: tabel layanan dan status simulasi, insiden contoh. Angka hanya hitungan baris tabel contoh. Tanpa metrik server nyata, uptime, dan latensi karangan.
- Bahasa Indonesia, tanpa em dash, tanpa eyebrow kapital, gradasi ungu biru, dan emoji ikon. Focus-visible, overflow-x clip, responsif 320 sampai 1920.
- Audit gabungan tiga pemeriksa run kedua: 0 temuan unik, 0 FAIL. Tidak ada waiver yang dibutuhkan.
- Shoot 320, 390, 768, 1440, 1920: semua aman, tanpa overflow, tanpa error console.
