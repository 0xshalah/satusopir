# PRD SatuSopir

## Masalah

Tiga skill anti AI slop terpopuler, taste-skill 134 ribu star,
Impeccable 131 ribu, Hallmark 73 ribu, masing masing kuat tapi bentrok
dipakai barengan. Terbukti uji jalan 2026-12-28: brief sama menghasilkan
undian arah berbeda, output sah taste-skill di-FAIL Hallmark 12 kali,
DESIGN.md diperebutkan, tiga hook bertumpuk, gerbang render beda
browser dan dua duanya gagal tanpa setup.

## Solusi

Konduktor tipis, bukan gabungan tumpukan. Satu sopir dikunci per
proyek, tiga pemeriksa tetap jalan, satu gerbang, satu laporan
deduplikasi. Kontrak token tunggal dan DESIGN.md satu penulis
menghilangkan bentrok teknis. Brief fakta tunggal menghilangkan
bentrok workflow.

## Keputusan hasil inferensi

- Nama SatuSopir: jujur soal ide intinya, unik, mudah diingat.
- Sopir default per permukaan: landing dan dashboard Hallmark,
  portofolio dan product taste-skill, redesign dan audit Impeccable.
- Vendor hanya script pemeriksa yang dipakai, versi terpaku per
  commit, atribusi di NOTICE.md. Aset berat taste-skill tidak disalin.
- Impeccable tidak ter-vendor karena script-nya launcher ke engine
  upstream, dipakai lewat SATU_IMPECCABLE.

## Tahapan

1. MVP: router, init pengunci, audit deduplikasi, fixture uji. Selesai.
2. Harness screenshot bersama 320 sampai 1920, reviewer konteks segar. Selesai.
3. Log anti kembar antar build, benchmark 10 brief tetap dibandingkan
   buta melawan tiap skill sendirian. Infra dan pilot selesai, run penuh berikutnya.
4. Sinkronisasi upstream terjadwal, rilis publik.

## Ukuran berhasil

Audit 0 FAIL, menang benchmark buta melawan tiga skill sendirian,
waktu build tidak lebih lama dari sopir tunggal, dan tidak ada proyek
yang arahnya diganti di tengah jalan.
