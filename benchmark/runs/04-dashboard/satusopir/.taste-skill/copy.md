# Copy notes: PantauServer (simulasi)

## Fact sheet
What it is: Dashboard pemantauan server contoh untuk tim kecil.
Category: dashboard pemantauan server
For whom: tim kecil yang menjaga layanan. Not for: yang mencari metrik server nyata.
Instead today: memeriksa layanan satu per satu.
True difference: satu papan status menunjukkan layanan, status, dan insiden contoh.
Numbers: enam layanan contoh, dihitung dari baris tabel contoh.
People: petugas contoh.
Odd true details: papan status seperti papan keberangkatan, tema wayfind.
Offer: lihat insiden.
Products: tabel layanan, status, daftar insiden, semuanya simulasi.
Assumed: nama layanan, status, dan insiden contoh, diberi label simulasi di halaman.

Asks:
- Lihat insiden -> #insiden : show

## Story
Shape: problem-turn, satu layanan terganggu lalu ditangani.
Thread: basis data contoh yang terganggu.
Turn: #insiden | insiden | status berubah jadi tindakan petugas | axis: terganggu → ditangani
Bookend: penutup mengembalikan label simulasi dari kepala halaman.
Spine:
- H1: Papan status tim kecil | beat: pain | section: #layanan
- Layanan dan status contoh | beat: old-way | section: #layanan | joins the previous by: then
- Insiden contoh | beat: turn | section: #insiden | joins the previous by: so
- Insiden contoh sebelumnya | beat: outcome | section: #insiden | joins the previous by: then
- Close: Insiden contoh | beat: close | section: #insiden

## Voice card
Register: plainspoken, kata status yang jelas.
Hero form: papan status di atas bidang tinta.
Admission: semua data simulasi, bukan server nyata.
Enemy: status yang hanya dibedakan warna.
Customer words: mana yang terganggu, apa tindakan berikutnya.
Pairs: tegas, bukan ramai; jelas, bukan kaku.
Person: tim untuk pembaca, petugas contoh untuk tindakan.
Humour: tidak ada, alat kerja.
House words: layanan contoh, status, insiden contoh, simulasi.
Never: metrik karangan, uptime karangan, latensi karangan.
Five seconds: papan status enam layanan contoh, satu terganggu, ada daftar insiden.

## Draft
H1: Papan status tim kecil
Lead: Enam layanan contoh, satu terganggu.
Button: Lihat insiden
H2: Layanan dan status contoh
Body: Tabel layanan contoh dan statusnya.
H2: Insiden contoh
Button: Lihat insiden
Footer: Semua data simulasi.

## Client must supply
- [NEED: layanan, status, dan insiden nyata bila dashboard ini dipakai sungguhan]
