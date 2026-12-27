# SatuSopir untuk AI coding agent

Baca file ini dulu. Ini satu-satunya pintu masuk yang kamu butuhkan.
Aturan lengkap ada di `skills/satusopir/SKILL.md`.

## Apa ini

Konduktor tiga skill anti AI slop: Hallmark, taste-skill, Impeccable.
Satu sopir dikunci per proyek, ketiganya memeriksa, satu gerbang
menentukan selesai. Selesai artinya `selesai.mjs` lolos, bukan audit
0 FAIL, bukan pengakuanmu.

## Syarat

- Node 18 atau lebih baru. Python 3 dan Playwright untuk screenshot.
- Pemeriksa ketiga wajib: clone `pbakaus/impeccable`, lalu set
  `SATU_IMPECCABLE` ke `plugin/skills/impeccable/scripts/impeccable`
  di checkout itu. Audit gagal keras tanpanya, itu disengaja.

## Alur wajib, urut

1. Kunci sopir dan isi brief.

       node scripts/init.mjs --surface landing --dir proyekku

   Surface: landing, dashboard, portfolio, product, redesign, audit.
   Sopir default dipilihkan. Isi `brief.md` dan `.taste-skill/copy.md`
   sampai tidak ada placeholder ISI.

2. Undi arah dengan mesin sopir, catat di `.satusopir/arah.json`
   termasuk seed aslinya. PRD mengunci bentuk? Catat waiver pengguna,
   jangan karang seed.

3. Bangun hero dulu. Screenshot, catat `.satusopir/hero.json`, baru
   section lain. Hero wajib form aksi berfungsi dan signature visual.

4. Audit tiga pemeriksa, simpan hasilnya.

       node scripts/audit.mjs proyekku/index.html --json > proyekku/.satusopir/audit.json

5. Screenshot lima lebar.

       python3 scripts/shoot.py proyekku/index.html --out proyekku/.satusopir/shots

6. Review oleh agent atau sesi yang tidak ikut membangun. Verdict
   ship, fix, atau rebuild, disimpan di `.satusopir/review-hasil.md`
   beserta baris `hash: <hash dari metrics.json>`. Fix berarti review
   ulang sesudah perbaikan.

7. Catat log global, lalu gerbang.

       node scripts/log.mjs tambah --proyek namaproyek --sopir hallmark --surface landing --tema T --bentuk B --signature S
       node scripts/selesai.mjs --dir proyekku

## Aturan yang tidak bisa ditawar

- Warna dan font lewat token. Token tertanam di `:root` satu file sah.
  Literal warna di luar `:root` adalah FAIL.
- Waiver FAIL hanya boleh oleh pengguna. Waiver WARN boleh oleh agent
  dengan alasan. Waiver per aturan di `.satusopir/waiver.json`:
  `[{"aturan":"kode","kelas":"FAIL","alasan":"...","oleh":"pengguna Nama"}]`
- Audit, screenshot, dan verdict terikat hash halaman. Halaman berubah
  sesudahnya, artefak kedaluwarsa dan wajib diulang. Perubahan sekecil
  apa pun, termasuk judul tab.
- Jangan mengarang angka, metrik, atau testimoni. Fact sheet menyatakan
  `Numbers: tidak ada` adalah jalan sah untuk outcome tanpa angka.
- Jangan membuat hero.json, review, atau log belakangan hanya supaya
  gerbang hijau. Artefak palsu lebih buruk daripada gerbang merah.
- Laporkan penyimpanganmu apa adanya ke pengguna. Gerbang merah yang
  jujur diterima, klaim lolos palsu tidak.

## Kode keluar

- 0: lolos. 1: ada FAIL atau artefak kurang, baca baris GAGAL-nya.
  2: cara pakai salah.

## Kalau macet

- `impeccable-tidak-jalan`: set SATU_IMPECCABLE seperti di atas.
- `literal-warna`: pindahkan warna ke token `:root` atau tokens.css.
- `ask-outcome`: tombol harus menuju tujuan nyata, form, mailto yang
  disebut di teks tombol, atau endpoint sungguhan.
- `hash KEDALUWARSA`: ulangi audit, screenshot, dan review.
- Contoh proyek yang lolos penuh: `fixtures/hijau`.
  Tes regresi: `node scripts/tes.mjs`.
