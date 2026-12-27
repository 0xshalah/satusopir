# Copy notes: PantauServer (simulasi)

## Fact sheet
What it is: Dashboard pemantauan server simulasi untuk tim kecil.
Category: dashboard pemantauan server
For whom: tim kecil yang menjaga layanan. Not for: yang mencari metrik server nyata.
Instead today: memeriksa layanan satu per satu.
True difference: satu papan status menunjukkan layanan, status, dan insiden contoh, bisa disaring di hero.
Numbers: enam layanan contoh dan satu terganggu, dihitung dari baris tabel contoh.
People: petugas contoh.
Odd true details: papan status seperti papan keberangkatan di atas bidang tinta hijau.
Offer: lihat insiden.
Products: tabel layanan, status, daftar insiden, semuanya simulasi.
Assumed: nama layanan, status, dan insiden contoh, diberi label simulasi di halaman.

Asks:
- Lihat insiden -> #insiden : show

## Story
Shape: problem-turn, satu layanan contoh terganggu lalu ditangani.
Thread: basis data contoh yang terganggu.
Turn: #insiden | insiden contoh | status berubah jadi tindakan petugas | axis: terganggu (Assumed) → ditangani (Assumed)
Bookend: penutup mengembalikan label simulasi dari kepala halaman.
Spine:
- H1: Satu layanan terganggu, sisanya terlihat. | beat: pain | section: #hero
- Enam baris status dalam satu papan | beat: first-step | section: #layanan | joins the previous by: then
- Dulu diperiksa bergantian, satu satu | beat: old-way | section: #cara-lama | joins the previous by: then
- Insiden basis data contoh sedang ditangani | beat: turn | section: #insiden | joins the previous by: so
- Sesudah ini, antrean email yang diawasi | beat: outcome | section: #tindakan | joins the previous by: then
- Close: Simulasi ini bukan server nyata | beat: close | section: #penutup

## Voice card
Register: plainspoken, kata status yang jelas.
Hero form: kontrol saring dan papan status di atas bidang tinta.
Admission: semua data simulasi, bukan server nyata.
Enemy: status yang hanya dibedakan warna.
Customer words: mana yang terganggu, apa tindakan berikutnya.
Pairs: tegas, bukan ramai; jelas, bukan kaku.
Person: tim untuk pembaca, petugas contoh untuk tindakan.
Humour: tidak ada, alat kerja.
House words: layanan contoh, status, insiden contoh, simulasi.
Never: metrik karangan, uptime karangan, latensi karangan.
Five seconds: papan status enam layanan contoh, satu terganggu, bisa disaring, ada insiden.

## Draft
H1: Satu layanan terganggu, sisanya terlihat.
Lead: Papan status contoh untuk tim kecil yang menjaga layanan.
Button: Lihat insiden
H2: Enam baris status dalam satu papan
Body: Tabel enam layanan contoh, satu terganggu, bisa disaring.
H2: Dulu diperiksa bergantian, satu satu
Body: Cara lama contoh dibandingkan dengan papan bersama.
H2: Insiden basis data contoh sedang ditangani
Body: Yang diketahui, yang belum diketahui, tindakan berikutnya.
H2: Sesudah ini, antrean email yang diawasi
Body: Daftar tindakan contoh yang bisa dicentang.
H2: Simulasi ini bukan server nyata
Button: Lihat insiden
Footer: Semua data simulasi.

## Client must supply
- [NEED: layanan, status, dan insiden nyata bila dashboard ini dipakai sungguhan]
