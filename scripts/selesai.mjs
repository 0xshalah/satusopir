#!/usr/bin/env node
// SatuSopir gerbang selesai: selesai artinya perintah ini lolos, bukan
// audit 0 FAIL. Tujuh artefak diperiksa mesin, waiver dicetak apa adanya.
// Pakai: node scripts/selesai.mjs --dir proyek [--halaman index.html]
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2);
const ambil = (nama, bawaan) => {
  const i = args.indexOf(`--${nama}`);
  return i >= 0 ? args[i + 1] : bawaan;
};
const dir = resolve(ambil('dir', '.'));
const halaman = ambil('halaman', 'index.html');
const hasil = [];
const cek = (nama, lolos, pesan) => hasil.push({ nama, lolos, pesan });
const baca = (rel) => {
  const p = join(dir, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : null;
};
const json = (rel) => {
  try { return JSON.parse(baca(rel)); } catch { return null; }
};

// Waiver: catatan, bukan jalan pintas. Tanpa alasan ditolak.
const waiver = json('.satusopir/waiver.json') || [];
const waiverSah = new Set();
for (const w of waiver) {
  if (w.aturan && w.alasan && w.oleh) waiverSah.add(w.aturan);
  else cek('waiver', false, `waiver tanpa aturan, alasan, atau oleh: ${JSON.stringify(w)}`);
}
const diwaive = (aturan) => waiverSah.has(aturan);

// 1. Brief terisi, bukan template.
{
  const brief = baca('brief.md');
  const placeholder = brief && /(ISI_|Material yang benar benar ada|Siapa yang memakai, apa yang mereka pedulikan)/.test(brief);
  cek('brief', !!brief && !placeholder, brief ? (placeholder ? 'brief.md masih template' : 'brief terisi') : 'brief.md tidak ada');
}
// 2. Undian arah atau waiver tercatat.
{
  const arah = json('.satusopir/arah.json');
  const terisi = arah && ['tema', 'bentuk', 'signature'].every((k) => arah[k] && arah[k] !== 'ISI');
  const waiverArah = arah && arah.waiver && arah.waiver.alasan;
  cek('arah', !!(terisi || waiverArah || diwaive('arah')),
    arah ? (terisi ? `${arah.sopir} ${arah.tema} ${arah.bentuk}` : waiverArah ? `diwaive: ${arah.waiver.alasan}` : 'arah.json belum terisi dan tanpa waiver') : '.satusopir/arah.json tidak ada, undian bentuk dilewati diam diam?');
}
// 3. Token ada. Literal di luar token diperiksa audit.
cek('token', existsSync(join(dir, 'tokens.css')) || diwaive('token'), 'tokens.css');
// 4. Copy notes terisi.
{
  const copy = baca('.taste-skill/copy.md');
  const placeholder = copy && /\bISI\b|ISI_NAMA/.test(copy);
  cek('copy-notes', !!copy && !placeholder, copy ? (placeholder ? 'copy.md masih ada field ISI' : 'copy notes terisi') : '.taste-skill/copy.md tidak ada');
}
// 5. Audit tiga pemeriksa 0 FAIL, disimpan sebagai artefak.
{
  const audit = json('.satusopir/audit.json');
  const lolos = audit && audit.impeccable === true && audit.fail === 0;
  cek('audit', !!lolos || diwaive('audit'),
    audit ? `impeccable=${audit.impeccable} fail=${audit.fail}` : '.satusopir/audit.json tidak ada, jalankan audit --json');
}
// 6. Screenshot lima lebar, aman, lebih baru dari halaman.
{
  const metrics = json('.satusopir/shots/metrics.json');
  let pesan = 'metrics.json tidak ada, jalankan shoot.py';
  let lolos = false;
  if (metrics && Array.isArray(metrics.lebar)) {
    const lebar = metrics.lebar.map((l) => l.lebar);
    const lengkap = [320, 390, 768, 1440, 1920].every((w) => lebar.includes(w));
    const aman = metrics.lebar.every((l) => !l.overflow && !(l.errorConsole || []).length);
    const halamanPath = join(dir, halaman);
    const metricsPath = join(dir, '.satusopir/shots/metrics.json');
    const segar = existsSync(halamanPath) && statSync(metricsPath).mtimeMs >= statSync(halamanPath).mtimeMs;
    lolos = lengkap && aman && segar;
    pesan = `lengkap=${lengkap} aman=${aman} segar=${segar}`;
  }
  cek('screenshot', lolos || diwaive('screenshot'), pesan);
}
// 7. Verdict ship dari reviewer segar, plus entri log anti kembar.
{
  const review = baca('.satusopir/review-hasil.md') || '';
  const ship = /^\s*ship\b/im.test(review);
  const skor = ['hook', 'hierarki', 'signature', 'copy', 'craft', 'responsif']
    .filter((k) => new RegExp(k, 'i').test(review)).length;
  cek('review', (ship && skor >= 4) || diwaive('review'),
    review ? (ship ? `ship, ${skor} kriteria disebut` : 'verdict bukan ship, wajib review ulang sesudah perbaikan') : 'review-hasil.md tidak ada');
  const log = json('.satusopir/log.json');
  const arah = json('.satusopir/arah.json');
  const adaEntri = Array.isArray(log) && log.length > 0;
  cek('log-anti-kembar', adaEntri || diwaive('log-anti-kembar'),
    adaEntri ? `${log.length} entri, terakhir ${log[0].sidik || log[0].proyek}` : 'belum ada entri log anti kembar');
}

let gagal = 0;
for (const h of hasil) {
  console.log(`${h.lolos ? 'LOLOS' : 'GAGAL'} ${h.nama.padEnd(16)} ${h.pesan}`);
  if (!h.lolos) gagal++;
}
if (waiver.length) {
  console.log('Waiver tercatat:');
  for (const w of waiver) console.log(`  ${w.aturan}: ${w.alasan} (oleh ${w.oleh || '?'})`);
}
console.log(gagal ? `GERBANG GAGAL: ${gagal} artefak kurang. Belum selesai.` : 'GERBANG LOLOS: selesai.');
process.exit(gagal ? 1 : 0);
