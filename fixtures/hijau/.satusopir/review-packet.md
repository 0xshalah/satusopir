# Paket review SatuSopir

Kamu reviewer konteks segar. Kamu tidak ikut membangun halaman ini.
Nilai dari bukti di paket ini saja, bukan dari niat pembuatnya.
Jawaban pertama harus satu kata: ship, fix, atau rebuild.
Lalu skor format persis hook: 8 untuk hook, hierarki, signature,
copy, craft, responsif. Baris hash dari metrics, baris reviewer dan
pembangun wajib berbeda. Tulis hasilmu sendiri ke review-N.md
berikutnya, jangan timpa putaran lama.

## Rubrik

1. Hook 5 detik: pengunjung baru paham ini apa dan harus ngapain?
2. Hierarki: satu ide dominan per layar, bukan semua berteriak?
3. Signature: satu hal yang diingat, benar benar terlihat?
4. Copy: bahasa manusia, tanpa eyebrow, tanpa klaim karangan?
5. Craft: token konsisten, focus terlihat, gerak sopan, kontras lolos?
6. Responsif: aman di 320 sampai 1920, tanpa overflow?

## Fakta untuk reviewer
# Brief: KelasKecil
Surface: landing
Sopir: hallmark
Material: jadwal kelas, daftar tunggu, catatan guru
Siapa: orang tua murid sekolah dasar
Fakta: kelas kecil maksimal dua belas anak, guru tetap, laporan mingguan
Angka: tidak ada angka terukur, jangan karang

## Metrik screenshot
```json
{
  "target": "fixtures/hijau/index.html",
  "chrome": "/home/hatch/workspace/cinetic/browsers/chrome-headless-shell-linux64/chrome-headless-shell",
  "hash": "1aa99898fe808690",
  "lebar": [
    {
      "lebar": 320,
      "screenshot": "fixtures/hijau/.satusopir/shots/320.png",
      "overflow": false,
      "scrollWidth": 320,
      "errorConsole": [],
      "errorTersaring": []
    },
    {
      "lebar": 390,
      "screenshot": "fixtures/hijau/.satusopir/shots/390.png",
      "overflow": false,
      "scrollWidth": 390,
      "errorConsole": [],
      "errorTersaring": []
    },
    {
      "lebar": 768,
      "screenshot": "fixtures/hijau/.satusopir/shots/768.png",
      "overflow": false,
      "scrollWidth": 768,
      "errorConsole": [],
      "errorTersaring": []
    },
    {
      "lebar": 1440,
      "screenshot": "fixtures/hijau/.satusopir/shots/1440.png",
      "overflow": false,
      "scrollWidth": 1440,
      "errorConsole": [],
      "errorTersaring": []
    },
    {
      "lebar": 1920,
      "screenshot": "fixtures/hijau/.satusopir/shots/1920.png",
      "overflow": false,
      "scrollWidth": 1920,
      "errorConsole": [],
      "errorTersaring": []
    }
  ]
}
```
Screenshot ada di .satusopir/shots/ pada lebar 320, 390, 768, 1440, 1920.
Lihat gambarnya, jangan hanya membaca metrik.

## Audit gabungan
```json
{
  "impeccable": true,
  "fail": 0,
  "total": 5,
  "hash": "73d72fe5b0380922",
  "diwaive": [],
  "berkas": [
    "index.html"
  ],
  "temuan": [
    {
      "kategori": "26b",
      "severity": "REFLEX",
      "kode": "26b",
      "teks": ":1 no :disabled styling anywhere | fix: All eight states; guard: not a form control, no aria-disabled anywhere",
      "sumber": [
        "hallmark"
      ]
    },
    {
      "kategori": "cream-palette",
      "severity": "REFLEX",
      "kode": "cream-palette",
      "teks": "cream/beige page background rgb(246, 241, 231)",
      "sumber": [
        "impeccable"
      ]
    },
    {
      "kategori": "58",
      "severity": "WARN",
      "kode": "58",
      "teks": ":30 h1 runs 8 words (\"Dua belas anak. Satu guru yang mengenal…\") | fix: Seven words or fewer, 50 characters or fewer",
      "sumber": [
        "hallmark"
      ]
    },
    {
      "kategori": "copy",
      "severity": "WARN",
      "kode": "copy-heading-label",
      "teks": "a short line directly above a heading reads as a label",
      "sumber": [
        "taste"
      ]
    },
    {
      "kategori": "ask-outcome",
      "severity": "WARN",
      "kode": "ask-outcome",
      "teks": "\"daftar\" is a preview: needs the receiving form address.",
      "sumber": [
        "taste"
      ]
    }
  ]
}

```
