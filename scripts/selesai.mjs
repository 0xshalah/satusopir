#!/usr/bin/env node
// SatuSopir gerbang selesai: selesai artinya perintah ini lolos, bukan
// audit 0 FAIL. Tujuh artefak diperiksa mesin, waiver dicetak apa adanya.
// Pakai: node scripts/selesai.mjs --dir proyek [--halaman index.html]
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { homedir } from 'node:os';
import { hashHalaman, hashBerkas } from './hash.mjs';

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
  const kelasFail = (w.kelas || 'FAIL') === 'FAIL';
  const olehPengguna = /^pengguna\b/i.test(w.oleh || '');
  if (!w.aturan || !w.alasan || !w.oleh) {
    cek('waiver', false, `waiver tanpa aturan, alasan, atau oleh: ${JSON.stringify(w)}`);
  } else if (kelasFail && !olehPengguna) {
    cek('waiver', false, `waiver FAIL ${w.aturan} atas nama ${w.oleh} ditolak, FAIL hanya boleh di-waive pengguna`);
  } else waiverSah.add(w.aturan);
}
const hashKini = hashHalaman(dir);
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
  const terisi = arah && ['tema', 'bentuk', 'signature'].every((k) => arah[k] && arah[k] !== 'ISI')
    && (!['hallmark', 'taste'].includes(arah.sopir) || (arah.seed && arah.seed !== 'ISI'
      && arah.sumber_seed === 'upstream'
      && arah.commit_sopir && arah.commit_sopir !== 'ISI'));
  const waiverArah = arah && arah.waiver && arah.waiver.alasan;
  cek('arah', !!(terisi || waiverArah || diwaive('arah')),
    arah ? (terisi ? `${arah.sopir} ${arah.tema} ${arah.bentuk}` : waiverArah ? `diwaive: ${arah.waiver.alasan}` : 'arah.json belum terisi, wajib seed undian asli dengan sumber_seed upstream dan commit_sopir, atau waiver pengguna') : '.satusopir/arah.json tidak ada, undian bentuk dilewati diam diam?');
}
// 3. Token ada. Literal di luar token diperiksa audit.
{
  const adaFile = existsSync(join(dir, 'tokens.css'));
  const tertanam = !adaFile && /:root\s*\{[^}]*--/.test(baca(halaman) || '');
  cek('token', adaFile || tertanam || diwaive('token'),
    adaFile ? 'tokens.css' : tertanam ? 'token tertanam di halaman' : 'tidak ada tokens.css maupun token tertanam');
}
// 4. Copy notes terisi.
{
  const copy = baca('.taste-skill/copy.md');
  const placeholder = copy && /\bISI\b|ISI_NAMA/.test(copy);
  cek('copy-notes', !!copy && !placeholder, copy ? (placeholder ? 'copy.md masih ada field ISI' : 'copy notes terisi') : '.taste-skill/copy.md tidak ada');
}
// 5. Audit tiga pemeriksa 0 FAIL, disimpan sebagai artefak.
{
  const audit = json('.satusopir/audit.json');
  const hashCocok = audit && audit.hash && audit.berkas
    && audit.hash === hashBerkas(audit.berkas.map((f) => join(dir, f)));
  const lolos = audit && audit.impeccable === true && audit.fail === 0 && hashCocok;
  cek('audit', !!lolos,
    audit ? `impeccable=${audit.impeccable} fail=${audit.fail} hash=${hashCocok ? 'cocok' : 'KEDALUWARSA, halaman berubah sesudah audit'}` : '.satusopir/audit.json tidak ada, jalankan audit --json');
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
    const segar = metrics.hash ? metrics.hash === hashKini : existsSync(halamanPath) && statSync(metricsPath).mtimeMs >= statSync(halamanPath).mtimeMs;
    lolos = lengkap && aman && segar;
    pesan = `lengkap=${lengkap} aman=${aman} segar=${segar}`;
  }
  cek('screenshot', lolos || diwaive('screenshot'), pesan);
}
// 7. Checkpoint hero, verdict ship terikat hash, log global.
{
  const hero = json('.satusopir/hero.json');
  const auditPath = join(dir, '.satusopir/audit.json');
  const urut = hero && existsSync(auditPath)
    && statSync(join(dir, '.satusopir/hero.json')).mtimeMs <= statSync(auditPath).mtimeMs;
  const shotAda = hero && Array.isArray(hero.screenshot) && hero.screenshot.length >= 2
    && hero.screenshot.every((s) => existsSync(join(dir, s)));
  cek('checkpoint-hero', !!(hero && urut && shotAda) || diwaive('checkpoint-hero'),
    hero ? `urut=${!!urut} screenshot=${!!shotAda}` : '.satusopir/hero.json tidak ada, hero tidak dicek duluan');
  const review = baca('.satusopir/review-hasil.md') || '';
  const ship = /^\s*ship\b/im.test(review);
  const skor = ['hook', 'hierarki', 'signature', 'copy', 'craft', 'responsif']
    .filter((k) => new RegExp(k, 'i').test(review)).length;
  const hashReview = (review.match(/hash:\s*([0-9a-f]{16})/i) || [])[1];
  const hashCocok = hashReview === hashKini;
  cek('review', (ship && skor >= 4 && hashCocok) || diwaive('review'),
    review ? (ship ? `ship, ${skor} kriteria, hash=${hashCocok ? 'cocok' : 'KEDALUWARSA, halaman berubah sesudah ship'}` : 'verdict bukan ship, wajib review ulang sesudah perbaikan') : 'review-hasil.md tidak ada');
  const logGlobalPath = process.env.SATU_LOG || join(homedir(), '.satusopir', 'log.json');
  let logGlobal = [];
  try { logGlobal = JSON.parse(readFileSync(logGlobalPath, 'utf8')); } catch { /* belum ada */ }
  const arah = json('.satusopir/arah.json');
  const sidik = arah ? [arah.sopir, arah.tema, arah.bentuk, arah.signature].join('|').toLowerCase().replace(/\s+/g, '-') : '';
  const entriIni = logGlobal.filter((e) => e.sidik === sidik);
  const kembarLain = entriIni.length > 1;
  cek('log-anti-kembar', entriIni.length === 1 || diwaive('log-anti-kembar'),
    `log global ${logGlobal.length} entri di ${logGlobalPath}, entri proyek ini ${entriIni.length}${kembarLain ? ', KEMBAR dengan build lain' : ''}`);
}

let gagal = 0;
for (const h of hasil) {
  console.log(`${h.lolos ? 'LOLOS' : 'GAGAL'} ${h.nama.padEnd(16)} ${h.pesan}`);
  if (!h.lolos) gagal++;
}
if (waiver.length) {
  console.log('Waiver tercatat:');
  for (const w of waiver) console.log(`  ${w.aturan} [${w.kelas || 'FAIL'}]: ${w.alasan} (oleh ${w.oleh || '?'})`);
}
console.log(gagal ? `GERBANG GAGAL: ${gagal} artefak kurang. Belum selesai.` : 'GERBANG LOLOS: selesai.');
process.exit(gagal ? 1 : 0);
