#!/usr/bin/env node
// SatuSopir benchmark: siapkan folder run 10 brief x 4 peserta,
// agregasi skor reviewer buta.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const briefs = JSON.parse(readFileSync(join(root, 'benchmark/briefs.json'), 'utf8'));
const PESERTA = ['satusopir', 'hallmark', 'taste', 'impeccable'];
const KRITERIA = ['hook', 'hierarki', 'signature', 'copy', 'craft', 'responsif'];
const perintah = process.argv[2];

if (perintah === 'siap') {
  let dibuat = 0;
  for (const b of briefs) {
    for (const p of PESERTA) {
      const dir = join(root, 'benchmark/runs', b.id, p);
      mkdirSync(dir, { recursive: true });
      const skor = join(dir, 'skor.json');
      if (!existsSync(skor)) {
        writeFileSync(skor, JSON.stringify({ brief: b.id, peserta: p, verdict: null, skor: Object.fromEntries(KRITERIA.map((k) => [k, null])) }, null, 2) + '\n');
        dibuat++;
      }
      writeFileSync(join(dir, 'brief.md'), `# ${b.id}\n\nPermukaan: ${b.surface}\nBrief: ${b.brief}\nMaterial: ${b.material}\nPeserta: ${p}\n`);
    }
  }
  console.log(`benchmark siap: ${briefs.length} brief x ${PESERTA.length} peserta, ${dibuat} lembar skor baru`);
} else if (perintah === 'nilai') {
  const total = Object.fromEntries(PESERTA.map((p) => [p, { jumlah: 0, n: 0 }]));
  for (const b of briefs) {
    for (const p of PESERTA) {
      const skorPath = join(root, 'benchmark/runs', b.id, p, 'skor.json');
      if (!existsSync(skorPath)) continue;
      const s = JSON.parse(readFileSync(skorPath, 'utf8'));
      const nilai = KRITERIA.map((k) => s.skor[k]).filter((v) => typeof v === 'number');
      if (nilai.length === KRITERIA.length) {
        total[p].jumlah += nilai.reduce((a, c) => a + c, 0) / nilai.length;
        total[p].n++;
      }
    }
  }
  for (const p of PESERTA) {
    const t = total[p];
    console.log(`${p.padEnd(12)} ${t.n ? (t.jumlah / t.n).toFixed(2) : '-'} dari ${t.n} brief dinilai`);
  }
  const satu = total.satusopir;
  if (satu.n) {
    const lawan = PESERTA.slice(1).filter((p) => total[p].n === satu.n);
    const menang = lawan.every((p) => satu.jumlah / satu.n > total[p].jumlah / total[p].n);
    console.log(menang && lawan.length === 3 ? 'MENANG melawan tiga peserta tunggal' : 'belum terbukti menang, data belum lengkap atau skor belum di atas semua lawan');
  }
} else {
  console.error('Pakai: node scripts/benchmark.mjs siap|nilai');
  process.exit(2);
}
