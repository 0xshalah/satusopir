#!/usr/bin/env node
// SatuSopir gerbang selesai: selesai artinya perintah ini lolos, bukan
// audit 0 FAIL. Tujuh artefak diperiksa mesin, waiver dicetak apa adanya.
// Pakai: node scripts/selesai.mjs --dir proyek [--halaman index.html]
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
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
  } else if (!olehPengguna) {
    cek('waiver', false, `waiver gerbang ${w.aturan} atas nama ${w.oleh} ditolak, waiver gerbang wajib oleh pengguna apa pun label kelasnya`);
  } else waiverSah.add(w.aturan);
}
const hashKini = hashHalaman(dir);
const diwaive = (aturan) => waiverSah.has(aturan);

// 1. Brief terisi, bukan template.
{
  const brief = baca('brief.md');
  const placeholder = brief && /(ISI_|material yang benar benar ada|siapa yang memakai, apa yang mereka pedulikan|satu hal yang halaman ini harus membuat)/i.test(brief);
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
  const auditIsi = json('.satusopir/audit.json');
  const urut = hero && existsSync(auditPath) && (
    hero.waktu && auditIsi?.waktu
      ? Date.parse(hero.waktu) <= Date.parse(auditIsi.waktu)
      : statSync(join(dir, '.satusopir/hero.json')).mtimeMs <= statSync(auditPath).mtimeMs);
  const shotAda = hero && Array.isArray(hero.screenshot) && hero.screenshot.length >= 2
    && hero.screenshot.every((s) => existsSync(join(dir, s)));
  cek('checkpoint-hero', !!(hero && urut && shotAda) || diwaive('checkpoint-hero'),
    hero ? `urut=${!!urut} screenshot=${!!shotAda}` : '.satusopir/hero.json tidak ada, hero tidak dicek duluan');
  // Review bernomor review-1..3. Ada review-4 gagal, nomor loncat gagal.
  // Baris pertama persis verdict, enam skor angka, minimum 6 untuk ship.
  // Hash putaran sama dengan putaran bukan ship sebelumnya ditolak.
  const putaran = [];
  let nomorTerlarang = null;
  try {
    for (const nama of readdirSync(join(dir, '.satusopir'))) {
      const m = nama.match(/^review-(\d+)\.md$/);
      if (!m) continue;
      const n = Number(m[1]);
      if (n < 1 || n > 3) nomorTerlarang = n;
      else putaran.push({ n, isi: baca(`.satusopir/${nama}`) });
    }
  } catch { /* folder belum ada */ }
  putaran.sort((a, b) => a.n - b.n);
  let reviewOk = false;
  let reviewSementara = false;
  let reviewPesan = 'review-1.md tidak ada';
  if (nomorTerlarang !== null) {
    reviewPesan = `review-${nomorTerlarang}.md ada, hanya putaran 1 sampai 3 yang sah`;
  } else if (putaran.length && putaran.some((p, i) => p.n !== i + 1)) {
    reviewPesan = 'nomor putaran review loncat';
  } else if (putaran.length) {
    const parse = (isi) => {
      const baris = isi.replace(/\r\n/g, '\n').split('\n');
      const verdict = (baris[0] || '').trim().toLowerCase();
      const skor = {};
      for (const k of ['hook', 'hierarki', 'signature', 'copy', 'craft', 'responsif']) {
        const cocok = [...isi.matchAll(new RegExp(`^${k}:\\s*(\\d{1,2})\\s*$`, 'gim'))];
        skor[k] = cocok.length === 1 ? Number(cocok[0][1]) : null;
      }
      const hash = (isi.match(/^hash:\s*([0-9a-f]{16})\s*$/im) || [])[1];
      const reviewer = (isi.match(/^reviewer:[ \t]*(\S.*)$/im) || [])[1]?.trim();
      const pembangun = (isi.match(/^pembangun:[ \t]*(\S.*)$/im) || [])[1]?.trim();
      return { verdict, skor, hash, reviewer, pembangun };
    };
    const hasilPutaran = putaran.map((p) => ({ ...p, ...parse(p.isi) }));
    const terakhir = hasilPutaran[hasilPutaran.length - 1];
    const skorSah = Object.values(terakhir.skor).every((v) => v !== null && v >= 1 && v <= 10);
    const skorMin = skorSah && Math.min(...Object.values(terakhir.skor)) >= 6;
    const selfReview = /^self-review\b/i.test(terakhir.reviewer || '');
    const kelemahan = [...terakhir.isi.matchAll(/^lemah:[ \t]*\S.*$/gim)].length;
    const peranSah = terakhir.reviewer && terakhir.pembangun && (selfReview
      ? kelemahan >= 3
      : terakhir.reviewer.toLowerCase() !== terakhir.pembangun.toLowerCase());
    const semuaHash = hasilPutaran.every((p) => p.hash);
    const hashDiulang = hasilPutaran.slice(0, -1)
      .some((p) => p.verdict !== 'ship' && p.hash && p.hash === terakhir.hash);
    reviewOk = terakhir.verdict === 'ship' && skorSah && skorMin && semuaHash
      && terakhir.hash === hashKini && peranSah && !hashDiulang;
    reviewSementara = reviewOk && selfReview;
    reviewPesan = `putaran ${terakhir.n} verdict=${terakhir.verdict} skor=${skorSah ? Math.min(...Object.values(terakhir.skor)) + '..' + Math.max(...Object.values(terakhir.skor)) : 'tidak sah'} hash=${terakhir.hash === hashKini ? 'cocok' : 'KEDALUWARSA'} peran=${selfReview ? `self-review, ${kelemahan} kelemahan` : peranSah ? 'berbeda' : 'SAMA ATAU KOSONG'}${hashDiulang ? ' hash sama dengan putaran bukan ship, ganti reviewer tanpa memperbaiki' : ''}`;
  }
  cek('review', reviewOk || diwaive('review'), reviewPesan);
  globalThis.__satuSementara = reviewSementara;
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
if (gagal) {
  console.log(`GERBANG GAGAL: ${gagal} artefak kurang. Belum selesai.`);
  process.exit(1);
}
if (globalThis.__satuSementara) {
  console.log('GERBANG LOLOS SEMENTARA: self-review, belum ship penuh. Reviewer terpisah menaikkan status selama hash sama.');
  process.exit(3);
}
console.log('GERBANG LOLOS: selesai.');
process.exit(0);
