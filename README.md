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

## Sopir default

Landing dan dashboard Hallmark, portofolio dan product taste-skill,
redesign dan audit Impeccable. Alasan dan buktinya di PRD.md.

## Status

MVP 0.1.0: router skill, init pengunci sopir, audit gabungan
deduplikasi, fixture slop untuk uji. Berikutnya harness screenshot
bersama, reviewer konteks segar, benchmark 10 brief.
