#!/usr/bin/env node
// SatuSopir log anti kembar: setiap build dicatat, kombinasi yang sama
// dilarang terulang. Gabungan ide log rotasi Hallmark dan history taste.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

const args = process.argv.slice(2);
const perintah = args[0];
const ambil = (nama, bawaan = '') => {
  const i = args.indexOf(`--${nama}`);
  return i >= 0 ? args[i + 1] : bawaan;
};
const berkas = resolve(ambil('file', process.env.SATU_LOG || `${process.env.HOME}/.satusopir/log.json`));
const baca = () => (existsSync(berkas) ? JSON.parse(readFileSync(berkas, 'utf8')) : []);
const sidik = (e) => [e.sopir, e.tema, e.bentuk, e.signature].join('|').toLowerCase().replace(/\s+/g, '-');

if (perintah === 'tambah' || perintah === 'cek') {
  const entri = {
    tanggal: new Date().toISOString().slice(0, 10),
    proyek: ambil('proyek', 'tanpa-nama'),
    sopir: ambil('sopir'),
    surface: ambil('surface', 'landing'),
    tema: ambil('tema'),
    bentuk: ambil('bentuk'),
    signature: ambil('signature'),
  };
  if (!entri.sopir || !entri.tema || !entri.bentuk || !entri.signature) {
    console.error('Wajib: --sopir --tema --bentuk --signature');
    process.exit(2);
  }
  entri.sidik = sidik(entri);
  const riwayat = baca();
  const kembar = riwayat.filter((e) => e.sidik === entri.sidik);
  const mirip = riwayat.filter(
    (e) => e.sidik !== entri.sidik && e.tema === entri.tema && e.bentuk === entri.bentuk,
  );
  if (kembar.length) {
    console.error(`KEMBAR: kombinasi ini sudah dipakai ${kembar[0].proyek} pada ${kembar[0].tanggal}. Ganti tema, bentuk, atau signature.`);
    process.exit(1);
  }
  if (mirip.length) {
    console.log(`PERINGATAN: tema dan bentuk sama dengan ${mirip[0].proyek}, signature berbeda. Boleh, tapi sadar risikonya.`);
  }
  if (perintah === 'cek') {
    console.log(`aman: ${entri.sidik} belum pernah dipakai (${riwayat.length} build tercatat)`);
    process.exit(0);
  }
  mkdirSync(dirname(berkas), { recursive: true });
  riwayat.unshift(entri);
  writeFileSync(berkas, JSON.stringify(riwayat, null, 2) + '\n');
  console.log(`tercatat: ${entri.proyek} ${entri.sidik} (total ${riwayat.length} build)`);
} else if (perintah === 'daftar') {
  for (const e of baca()) console.log(`${e.tanggal} ${e.proyek} ${e.sidik}`);
} else {
  console.error('Pakai: node scripts/log.mjs tambah|cek|daftar --sopir .. --tema .. --bentuk .. --signature .. [--proyek ..] [--file ..]');
  process.exit(2);
}
