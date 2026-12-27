#!/usr/bin/env node
// SatuSopir review: paket reviewer konteks segar. Yang membangun tidak
// menilai karyanya sendiri. Paket ini diberikan ke reviewer baru, manusia
// atau subagent, yang belum melihat proses build-nya.
import { existsSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const ambil = (nama, bawaan) => {
  const i = args.indexOf(`--${nama}`);
  return i >= 0 ? args[i + 1] : bawaan;
};
const dir = resolve(ambil('dir', '.'));
const shots = join(dir, '.satusopir', 'shots');
const metricsPath = join(shots, 'metrics.json');
const auditPath = join(dir, '.satusopir', 'audit.json');
const briefPath = join(dir, 'brief.md');

const baca = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : null);
const metrics = baca(metricsPath);
const audit = baca(auditPath);
const brief = baca(briefPath);

// Paket hanya fakta, audiens, aksi utama. Tone dan Signature pembangun
// dibuang, reviewer menemukan signature sendiri dari screenshot.
// Bagian tidak ditemukan berarti berhenti, jangan sertakan brief utuh.
if (!brief) { console.error('brief.md tidak ada, paket review tidak dibuat'); process.exit(1); }
const barisDiizinkan = [];
let dalamFakta = false;
for (const b of brief.split('\n')) {
  const bersih = b.trim();
  if (/^Fakta:/.test(bersih)) { dalamFakta = true; barisDiizinkan.push(b); continue; }
  if (/^(#|Surface:|Sopir:|Material:|Siapa:|Angka:|Audiens:|Aksi utama:|Tone|Signature)/.test(bersih)) {
    dalamFakta = false;
    if (!/^(Tone|Signature)/.test(bersih)) barisDiizinkan.push(b);
    continue;
  }
  if (dalamFakta && bersih) barisDiizinkan.push(b);
}
if (!barisDiizinkan.some((b) => /^Fakta:/.test(b.trim()))) {
  console.error('brief.md tanpa baris Fakta:, paket review tidak dibuat');
  process.exit(1);
}
const fakta = barisDiizinkan.join('\n');
mkdirSync(join(dir, '.satusopir'), { recursive: true });
const paket = `# Paket review SatuSopir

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
${fakta}

## Metrik screenshot
${metrics ? '```json\n' + metrics + '\n```' : '(belum ada, jalankan scripts/shoot.py dulu)'}
Screenshot ada di .satusopir/shots/ pada lebar 320, 390, 768, 1440, 1920.
Lihat gambarnya, jangan hanya membaca metrik.

## Audit gabungan
${audit ? '```json\n' + audit + '\n```' : '(belum ada, jalankan scripts/audit.mjs --json dan simpan ke .satusopir/audit.json)'}
`;
const out = join(dir, '.satusopir', 'review-packet.md');
writeFileSync(out, paket);
console.log(`paket review: ${out}`);
console.log('Berikan ke reviewer baru yang tidak ikut membangun. Verdict: ship, fix, atau rebuild.');
