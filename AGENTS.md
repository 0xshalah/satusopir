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
   ship, fix, atau rebuild, disimpan di `.satusopir/review-1.md sampai review-3.md`
   beserta baris `hash: <hash dari metrics.json>`. Fix berarti review
   ulang sesudah perbaikan.

7. Catat log global, lalu gerbang.

       node scripts/log.mjs tambah --proyek namaproyek --sopir hallmark --surface landing --tema T --bentuk B --signature S
       node scripts/selesai.mjs --dir proyekku

## Deteksi peran review

Sebelum membangun, nyatakan kemampuanmu: punya subagent, multi
agent, atau tidak ada. Ada subagent atau agent lain yang tidak ikut
membangun, wajib dipakai sebagai reviewer konteks segar, hanya
menerima paket review dan screenshot. Tidak ada, berhenti di gerbang
review, serahkan paket dan prompt siap tempel ke pengguna, dilarang
menilai sendiri. Halaman yang menggantung selalu disertai paket dan
prompt siap tempel.

Reviewer menulis review-N.md sendiri bila bisa, prompt yang dikirim
disimpan di .satusopir/review-prompt.md. Baris reviewer dan pembangun
wajib berbeda, itu pengakuan yang mencegah kelalaian, bukan bukti
kemerdekaan. Subagent model sama titik butanya mirip, untuk halaman
penting seperti submission hackathon tetap sarankan mata manusia.

## Mode satu agent

Tidak ada subagent dan tidak ada agent lain: self-review terstruktur
boleh, hanya membuka paket review dan screenshot, dilarang membuka
kode dan riwayat pembangunan selama menilai. Baris reviewer diisi
self-review, wajib tiga baris lemah: berisi kelemahan halaman.
Hasilnya LOLOS SEMENTARA kode keluar 3, bukan ship penuh. Reviewer
terpisah menaikkan status selama hash halaman sama. Mode ini bukan
jalan pintas bila subagent sebenarnya tersedia.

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

Bandingkan screenshot sebelum dan sesudah perubahan dengan
`python3 scripts/diff.py sebelum.png sesudah.png`. Beda di atas
ambang persen berarti regresi visual yang harus dijelaskan.

## Kode keluar

- 0: lolos penuh. 3: lolos sementara self-review. 1: ada FAIL atau artefak kurang, baca baris GAGAL-nya.
  2: cara pakai salah.

## Kalau macet

- `impeccable-tidak-jalan`: set SATU_IMPECCABLE seperti di atas.
- `literal-warna`: pindahkan warna ke token `:root` atau tokens.css.
- `ask-outcome`: tombol harus menuju tujuan nyata, form, mailto yang
  disebut di teks tombol, atau endpoint sungguhan.
- `hash KEDALUWARSA`: ulangi audit, screenshot, dan review.
- Contoh proyek yang lolos penuh: `fixtures/hijau`.
  Tes regresi: `node scripts/tes.mjs`.
