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
