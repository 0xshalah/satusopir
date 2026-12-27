#!/usr/bin/env node
// SatuSopir init: kunci satu sopir per proyek, tulis brief, kontrak token,
// dan DESIGN.md. Sopir tidak bisa diganti di tengah jalan.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const ambil = (nama, bawaan) => {
  const i = args.indexOf(`--${nama}`);
  return i >= 0 ? args[i + 1] : bawaan;
};
const target = resolve(ambil('dir', '.'));
const surface = ambil('surface', 'landing');
// Sopir default hasil inferensi: landing baru Hallmark, portofolio dan
// product marketing taste, redesign total Impeccable, dashboard Hallmark.
const DEFAULT_SOPIR = { landing: 'hallmark', dashboard: 'hallmark', portfolio: 'taste', product: 'taste', redesign: 'impeccable', audit: 'impeccable' };
const sopir = ambil('driver', DEFAULT_SOPIR[surface] || 'hallmark');
if (!['hallmark', 'taste', 'impeccable'].includes(sopir)) {
  console.error('Sopir harus hallmark, taste, atau impeccable.');
  process.exit(2);
}
const cfgPath = join(target, '.satusopir', 'config.json');
if (existsSync(cfgPath)) {
  console.error(`Proyek ini sudah dikunci di ${cfgPath}. Satu sopir per proyek, tidak diganti di tengah jalan.`);
  process.exit(1);
}
mkdirSync(join(target, '.satusopir'), { recursive: true });
writeFileSync(cfgPath, JSON.stringify({ sopir, surface, dibuat: new Date().toISOString(), versi: '0.1.0' }, null, 2) + '\n');

const tulis = (nama, isi) => {
  const p = join(target, nama);
  if (existsSync(p)) return console.log(`lewati ${nama}, sudah ada`);
  writeFileSync(p, isi);
  console.log(`tulis ${nama}`);
};
tulis('brief.md', `# Brief

Sopir: ${sopir} · Permukaan: ${surface}

## Fakta nyata
Material yang benar benar ada: nama, angka, foto, screenshot, kutipan.
Yang tidak ada ditulis tidak ada. Dilarang mengarang metrik, testimoni, logo.

## Audiens
Siapa yang memakai, apa yang mereka pedulikan.

## Satu aksi utama
Satu hal yang halaman ini harus membuat pengunjung lakukan.

## Tone
Satu kata ekstrem, bukan clean and modern.

## Signature
Satu hal yang pengunjung ingat dari halaman ini, dan cara membuatnya.
`);
tulis('tokens.css', `/* Kontrak token SatuSopir. Semua warna dan font lewat sini.
   Sopir apa pun wajib membaca file ini, dilarang literal di luar token. */
:root {
  --paper: oklch(97% 0.01 90);
  --ink: oklch(22% 0.02 90);
  --accent: oklch(55% 0.16 35);
  --font-display: "Figtree", system-ui, sans-serif;
  --font-body: "Figtree", system-ui, sans-serif;
  --radius: 14px;
  --space: 8px;
}
`);
tulis('DESIGN.md', `# Design

Sistem visual proyek ini. Hanya konduktor SatuSopir yang menulis file ini.
Sopir terpilih: ${sopir}. Auditor boleh mengusulkan, tidak boleh mengganti.

## Arah
Diisi sesudah sopir mengundi arahnya. Satu arah, dicatat di sini, dikunci.

## Waiver
Setiap WARN yang dipertahankan dicatat di sini dengan alasannya.
`);
console.log(`SatuSopir siap. Sopir ${sopir} untuk ${surface}. Berikutnya: isi brief.md, lalu sopir mengundi arah.`);
