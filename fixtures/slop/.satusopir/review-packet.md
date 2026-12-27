# Paket review SatuSopir

Kamu reviewer konteks segar. Kamu tidak ikut membangun halaman ini.
Nilai dari bukti di paket ini saja, bukan dari niat pembuatnya.
Jawaban pertama harus satu kata: ship, fix, atau rebuild.
Lalu skor 1 sampai 10 per kriteria dan tiga perbaikan terpenting.

## Rubrik

1. Hook 5 detik: pengunjung baru paham ini apa dan harus ngapain?
2. Hierarki: satu ide dominan per layar, bukan semua berteriak?
3. Signature: satu hal yang diingat, benar benar terlihat?
4. Copy: bahasa manusia, tanpa eyebrow, tanpa klaim karangan?
5. Craft: token konsisten, focus terlihat, gerak sopan, kontras lolos?
6. Responsif: aman di 320 sampai 1920, tanpa overflow?

## Brief
(brief.md tidak ada, itu sendiri temuan)

## Metrik screenshot
```json
{
  "target": "fixtures/slop/index.html",
  "chrome": "/home/hatch/workspace/cinetic/browsers/chrome-headless-shell-linux64/chrome-headless-shell",
  "lebar": [
    {
      "lebar": 320,
      "screenshot": "fixtures/slop/.satusopir/shots/320.png",
      "overflow": true,
      "scrollWidth": 455,
      "errorConsole": []
    },
    {
      "lebar": 390,
      "screenshot": "fixtures/slop/.satusopir/shots/390.png",
      "overflow": true,
      "scrollWidth": 455,
      "errorConsole": []
    },
    {
      "lebar": 768,
      "screenshot": "fixtures/slop/.satusopir/shots/768.png",
      "overflow": false,
      "scrollWidth": 768,
      "errorConsole": []
    },
    {
      "lebar": 1440,
      "screenshot": "fixtures/slop/.satusopir/shots/1440.png",
      "overflow": false,
      "scrollWidth": 1440,
      "errorConsole": []
    },
    {
      "lebar": 1920,
      "screenshot": "fixtures/slop/.satusopir/shots/1920.png",
      "overflow": false,
      "scrollWidth": 1920,
      "errorConsole": []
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
  "fail": 12,
  "total": 16,
  "temuan": [
    {
      "kategori": "gradasi-ungu",
      "severity": "FAIL",
      "kode": "2a",
      "teks": ":2 purple-to-blue gradient on body | fix: One anchor hue; drop the gradient",
      "sumber": [
        "hallmark",
        "impeccable"
      ]
    },
    {
      "kategori": "7a",
      "severity": "FAIL",
      "kode": "7a",
      "teks": ":2 pure #fff: color: #fff (body) | fix: Tint the base toward the anchor hue",
      "sumber": [
        "hallmark"
      ]
    },
    {
      "kategori": "transition-all",
      "severity": "FAIL",
      "kode": "10a",
      "teks": ":1 transition: all on * | fix: List the transitioned properties explicitly",
      "sumber": [
        "hallmark"
      ]
    },
    {
      "kategori": "20",
      "severity": "FAIL",
      "kode": "20",
      "teks": ":1 no Hallmark stamp on the first non-empty line of any CSS | fix: The stamp comment is line 1 of the CSS; only @charset may precede it",
      "sumber": [
        "hallmark"
      ]
    },
    {
      "kategori": "focus-visible",
      "severity": "FAIL",
      "kode": "26a",
      "teks": ":1 no :focus-visible styling anywhere | fix: A focus ring at 3:1 or better, instant",
      "sumber": [
        "hallmark"
      ]
    },
    {
      "kategori": "overflow-x",
      "severity": "FAIL",
      "kode": "34",
      "teks": ":1 no overflow-x: clip on html and body | fix: overflow-x: clip on both html and body",
      "sumber": [
        "hallmark"
      ]
    },
    {
      "kategori": "font",
      "severity": "FAIL",
      "kode": "48",
      "teks": ":2 font-family literal \"Inter, sans-serif\" on body | fix: Lift the value into the token block",
      "sumber": [
        "hallmark",
        "impeccable"
      ]
    },
    {
      "kategori": "eyebrow",
      "severity": "FAIL",
      "kode": "67",
      "teks": ":4 .eyebrow: uppercase tracked 0.3em at 12px in a label role | fix: Labels, captions, table heads, nav links and meta are the body face (or the theme's label face), a step smaller, sentence case, untracked",
      "sumber": [
        "hallmark",
        "taste",
        "impeccable"
      ]
    },
    {
      "kategori": "emoji-ikon",
      "severity": "FAIL",
      "kode": "30a",
      "teks": ":10 emoji in <h2> \"🚀 Cepat\" | fix: One icon library, a custom SVG, or the word alone",
      "sumber": [
        "hallmark",
        "taste"
      ]
    },
    {
      "kategori": "38i",
      "severity": "FAIL",
      "kode": "38i",
      "teks": ":6 <em>/<i> inside <h1> | fix: Roman headers; emphasis via weight or accent",
      "sumber": [
        "hallmark"
      ]
    },
    {
      "kategori": "copy",
      "severity": "FAIL",
      "kode": "copy-notes",
      "teks": "no copy notes: .taste-skill/copy.md is missing beside the page (or one or two folders up)",
      "sumber": [
        "taste"
      ]
    },
    {
      "kategori": "brief-ask",
      "severity": "FAIL",
      "kode": "brief-ask",
      "teks": "the copy notes need an Asks: block with a mapping",
      "sumber": [
        "taste"
      ]
    },
    {
      "kategori": "24b",
      "severity": "REFLEX",
      "kode": "24b",
      "teks": ":6 padding: 14px 28px (off the 4px scale) on .btn | fix: Use the 4px spacing scale",
      "sumber": [
        "hallmark"
      ]
    },
    {
      "kategori": "26b",
      "severity": "REFLEX",
      "kode": "26b",
      "teks": ":1 no :active styling anywhere | fix: All eight states; guard: not a form control, no aria-disabled anywhere",
      "sumber": [
        "hallmark"
      ]
    },
    {
      "kategori": "F3",
      "severity": "WARN",
      "kode": "F3",
      "teks": ":5 no text-wrap: balance on any display head (1 head rule(s), e.g. h1) | fix: Add text-wrap: balance to h1/h2-level heads",
      "sumber": [
        "hallmark"
      ]
    },
    {
      "kategori": "F23",
      "severity": "WARN",
      "kode": "F23",
      "teks": ":1 the document lacks a meta description | fix: Name the language, title the page in its own words, and describe it in one sentence for link previews",
      "sumber": [
        "hallmark"
      ]
    }
  ]
}

```
