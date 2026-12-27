# SatuSopir

Satu sopir, dua pemeriksa, satu gerbang.

Tiga skill anti AI slop paling populer di GitHub, Hallmark, taste-skill,
dan Impeccable, bentrok kalau dipakai barengan sebagai builder: tiga
mesin mengundi arah yang berbeda, DESIGN.md diperebutkan, hook
bertumpuk. SatuSopir adalah konduktornya. Satu sopir dikunci per
proyek, ketiganya tetap memeriksa, hasilnya satu laporan tanpa temuan
kembar.

## Pakai

    node scripts/init.mjs --surface landing --dir proyekku
    node scripts/audit.mjs proyekku/index.html proyekku/style.css

Audit menjalankan sloplint Hallmark dan copy-lint taste-skill yang
ter-vendor. Untuk pemeriksa ketiga, arahkan SATU_IMPECCABLE ke script
impeccable dari checkout upstream-nya.

    python3 scripts/shoot.py proyekku/index.html
    node scripts/review.mjs --dir proyekku
    node scripts/selesai.mjs --dir proyekku

Selesai artinya gerbang lolos, bukan audit 0 FAIL.

Shoot mengambil screenshot 320 sampai 1920 dan mengukur overflow.
Review menyusun paket untuk reviewer baru yang tidak ikut membangun.

## Sopir default

Landing dan dashboard Hallmark, portofolio dan product taste-skill,
redesign dan audit Impeccable. Alasan dan buktinya di PRD.md.

## Status

v0.4 pemeriksa jujur: router skill, init pengunci sopir, audit gabungan
deduplikasi, harness screenshot bersama lima lebar, paket reviewer
konteks segar, log anti kembar, benchmark 10 brief dimenangkan run
kedua 8,30, terpublikasi di github.com/0xshalah/satusopir. v0.2
menambah gerbang selesai tujuh artefak, audit gagal keras tanpa
Impeccable, literal warna FAIL. v0.3 menambah hash pengikat audit,
screenshot, dan verdict, waiver FAIL hanya oleh pengguna, checkpoint
hero, seed undian wajib, dan log global lintas proyek.
