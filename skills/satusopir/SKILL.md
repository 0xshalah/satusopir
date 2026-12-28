---
name: satusopir
description: "Design, build, redesign, audit or polish a frontend with one locked driver and three checkers: Hallmark floor and themes, taste-skill direction and copy, Impeccable audit. Use for websites, landing pages, dashboards, portfolios and generic AI-looking UI."
version: 0.13.0
argument-hint: "[landing|dashboard|portfolio|product|redesign|audit] [target]"
---

# SatuSopir

Satu sopir, dua pemeriksa, satu gerbang. Tiga skill anti AI slop terbaik
diatur satu konduktor supaya tidak bentrok: Hallmark, taste-skill, dan
Impeccable. Bukti bentrok dan alasan desain ini ada di PRD.md repo.

## Aturan yang tidak bisa ditawar

1. Satu sopir per proyek, dipilih di awal, dicatat di
   `.satusopir/config.json`, tidak diganti di tengah jalan. Sopir adalah
   satu satunya yang boleh mengundi arah visual.
2. Semua warna dan font lewat `tokens.css`. Sopir apa pun yang
   menghasilkan literal di luar token dianggap melanggar, termasuk
   scaffold taste-skill sendiri.
3. `DESIGN.md` hanya ditulis konduktor. Auditor boleh mengusulkan,
   tidak boleh mengganti sistem terkunci.
4. Fakta tidak dikarang. Angka, testimoni, dan logo yang tidak diberikan
   pengguna tidak muncul di halaman.
5. Selesai artinya gerbang lolos: `node scripts/selesai.mjs --dir <proyek>`
   memeriksa tujuh artefak, brief, arah, token, copy notes, audit tiga
   pemeriksa, screenshot lima lebar, verdict ship, dan log anti kembar.
   Audit 0 FAIL saja bukan garis finis. Waiver dicatat di
   .satusopir/waiver.json dengan aturan, alasan, dan oleh siapa, lalu
   dicetak gerbang apa adanya.
   FAIL yang menuntut fakta yang tidak ada di brief tidak diselesaikan
   dengan mengarang, tapi di-waive beralasan di DESIGN.md.
6. Hero wajib bisa dicoba. Bila brief punya aksi, form aksi atau
   kontrol utama yang berfungsi langsung ada di hero, bukan hanya
   tombol yang melompat ke section lain. Contoh: form daftar,
   pemilih jadwal, pencarian, atau demo mini material brief.
7. Signature berani. Satu elemen visual dominan dari material brief,
   cukup besar dan khas sampai terlihat dan teringat di screenshot
   lebar 390. Bukan kartu generik, bukan gradasi, bukan emoji.
8. Halaman tidak boleh tipis. Minimal hero plus tiga section berisi
   material brief, masing masing menjawab satu pertanyaan pengunjung
   dengan bukti atau isi nyata dari brief, bukan pengulangan janji.

## Sopir default per permukaan

- Landing dan dashboard baru: **Hallmark**. Katalog tema dan lantai
  aturannya paling galak, cocok untuk halaman yang harus terlihat
  dirancang.
- Portofolio dan product marketing: **taste-skill**. Mesin arah dan
  scaffold-nya paling konkret, pemeriksa copy-nya paling dalam.
- Redesign total dan audit saja: **Impeccable**. Dia yang paling siap
  menilai desain existing tanpa menolaknya.

Pengguna boleh memilih sopir lain di awal. Sesudah dikunci, tidak.

## Pipeline

1. **Fakta.** `node scripts/init.mjs --surface <jenis>` lalu isi
   brief.md: material nyata, audiens, satu aksi, tone, signature.
2. **Arah.** Sopir terpilih mengundi arahnya, satu kali. Hasilnya
   dicatat di DESIGN.md dan dikunci. Dua mesin lain dilarang mengundi.
3. **Token.** Arah diterjemahkan ke tokens.css sebelum halaman ditulis.
4. **Build.** Hero dulu, screenshot, catat checkpoint
   .satusopir/hero.json, baru section berikutnya. Satu ide per layar,
   bukti visual di 5 detik pertama. Harness screenshot SatuSopir adalah
   pengganti sah render tier sopir. Hero memuat form aksi
   atau kontrol utama yang bisa dicoba dan signature dominan yang
   terlihat di lebar 390. Lanjut minimal tiga section bermaterial
   brief. Satu file mandiri, CSS dan token tertanam, supaya halaman
   utuh di mana pun dibuka dan dinilai.
5. **Audit gabungan.** `node scripts/audit.mjs` menjalankan sloplint
   Hallmark, copy-lint taste-skill, pemeriksa literal warna di luar
   tokens.css, dan detect Impeccable. Impeccable wajib jalan, audit
   gagal keras tanpanya. Simpan hasilnya ke .satusopir/audit.json
   dengan --json. Perbaiki FAIL, jawab atau waive WARN.
6. **Review segar.** Reviewer yang tidak ikut membangun menilai
   screenshot di lebar 320, 390, 768, 1440, 1920. Verdict fix berarti
   wajib review segar kedua sesudah perbaikan. Selesai hanya dengan
   verdict ship, disimpan di .satusopir/review-hasil.md beserta baris
   hash halaman. Audit, screenshot, dan verdict terikat hash: halaman
   berubah sesudahnya, artefak kedaluwarsa dan wajib diulang. Waiver
   FAIL hanya boleh oleh pengguna, waiver WARN boleh oleh agent.
7. **Log dan gerbang.** Catat tema, bentuk, dan signature ke log
   global lintas proyek, bawaan ~/.satusopir/log.json atau SATU_LOG,
   lalu jalankan `node scripts/selesai.mjs`.
   Build berikutnya dilarang mengulang kombinasi yang sama.

## Penengah konflik

Urutan menang: perintah pengguna, DESIGN.md terkunci, lantai
aksesibilitas dan keamanan, arah sopir, saran auditor. Detail dan
matriks bentrok ada di references/konflik.md.

## Catatan v0.13

- Pemeriksa ketujuh SEO meta ter-vendor WARN: title, meta
  description, Open Graph, canonical. README diperbarui, sebelumnya
  masih menyebut dua pemeriksa.

## Catatan v0.12

- Pemeriksa keenam unslop-preflight opsional lewat SATU_PREFLIGHT,
  semua temuan WARN karena positif palsu terbukti. Ditemukan lewat
  Agent Reach pencarian banyak repo sekaligus.

## Catatan v0.11

- scripts/diff.py membandingkan dua screenshot, persen piksel beda,
  terinspirasi snapdiff yang ditemukan lewat Agent Reach. Pakai untuk
  membuktikan hero tidak berubah diam diam atau regresi visual.

## Catatan v0.10

- Pemeriksa kelima unslop opsional lewat SATU_UNSLOP: Design Craft
  Score di audit.json, kelengkapan state hover active disabled, copy
  kabur. Ditemukan lewat Agent Reach, dijalankan ke fixture dulu.

## Catatan v0.9

- Pemeriksa keempat AntiSlopUI P0 ban filter ter-vendor: hover-scale,
  backdrop-blur, unsafe-html, fake-button, lorem-ipsum, over-motion,
  empty-src, text-transparent-gradient. Ditemukan lewat Agent Reach,
  dijalankan ke fixture sebelum diadopsi.

## Catatan v0.8

- Mode satu agent: self-review terstruktur menghasilkan LOLOS
  SEMENTARA kode keluar 3, wajib tiga baris lemah, bukan ship penuh.
  Reviewer terpisah menaikkan status selama hash sama.

## Catatan v0.7.2

- Brief template belum diisi ditolak gerbang, pola placeholder tidak peka huruf besar kecil.
- Paket review mengambil Fakta multibaris sampai label atau judul berikutnya.

## Catatan v0.7.1

- Waiver gerbang wajib oleh pengguna apa pun label kelasnya.
- Tiap putaran review wajib hash, nomor selain 1 sampai 3 ditolak,
  baris reviewer kosong ditolak.
- Urutan hero dibaca dari cap waktu di hero.json dan audit.json,
  bukan mtime file, supaya clone dan ekstrak zip tidak mengubah hasil.
- Riwayat review hanya file lokal, menghapus putaran lama tidak bisa
  ditutup penuh oleh gerbang. Itu batasan yang diketahui.

## Catatan v0.7

- Verdict baris pertama persis, enam skor angka format hook: 8,
  minimum 6 untuk ship, review bernomor 1 sampai 3, review-4 gagal,
  nomor loncat gagal, hash sama dengan putaran bukan ship ditolak.
- Paket review hanya fakta, audiens, aksi utama, tanpa Tone dan
  Signature pembangun. Brief tanpa Fakta membuat review.mjs berhenti.
- Deteksi peran di AGENTS.md: subagent wajib jadi reviewer, tanpa
  subagent berhenti dan serahkan paket, dilarang menilai sendiri.
- Verdict yang ambigu ditolak gerbang, pemalsuan sengaja tetap
  bergantung pada kejujuran agent.

## Catatan v0.6

- arah.json wajib sumber_seed upstream dan commit_sopir, tanpa itu gerbang arah gagal.
- tes.mjs gagal bila SATU_IMPECCABLE belum diset, dan audit segar fixture slop wajib FAIL dengan temuan eyebrow.

## Catatan v0.5

- Filter outcome hanya membuang temuan copy-story bila outcome satu-satunya beat yang hilang.
- Seed lokal ditolak gerbang, arah.json wajib sumber_seed upstream atau waiver pengguna.
- tes.mjs menjalankan ulang audit dan screenshot segar, plus fixture slop yang harus gagal.

## Catatan v0.4

- Token tertanam di blok :root satu file adalah sah. Literal warna di
  luar :root tetap FAIL.
- Waiver per aturan dibaca audit dari .satusopir/waiver.json. Waiver
  bernama audit yang meloloskan semuanya tidak ada lagi.
- Outcome cerita tanpa angka sah bila fact sheet copy notes menyatakan
  Numbers: tidak ada. Jangan mengarang angka demi beat cerita.
- Kolom copy.md yang wajib: fact sheet lengkap, Asks dengan pemetaan
  tujuan, enam pertanyaan, story dengan spine, voice card, draft.
- Repo ini hanya menyertakan pemeriksa Hallmark, bukan katalog
  temanya. Katalog dan undian asli ada di checkout upstream
  Nutlope/hallmark. Seed lokal bukan undian asli, arah tanpa katalog
  dicatat waiver pengguna.
- Fixture fixtures/hijau harus selalu lolos gerbang penuh.
  Jalankan node scripts/tes.mjs sesudah mengubah pemeriksa.
