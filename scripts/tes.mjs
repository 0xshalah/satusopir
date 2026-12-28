#!/usr/bin/env node
// Tes regresi v0.5: pemeriksa dijalankan ulang, bukan artefak lama.
// 1. Audit segar fixture hijau 0 FAIL (butuh SATU_IMPECCABLE).
// 2. Screenshot segar fixture hijau aman lima lebar.
// 3. Gerbang fixture hijau lolos penuh. 4. Gerbang fixture slop gagal.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const jalan = (cmd, argv, env = {}) =>
  spawnSync(cmd, argv, { env: { ...process.env, ...env }, encoding: 'utf8', timeout: 180000 });
let gagal = 0;
const lapor = (nama, ok, detail = '') => {
  console.log(`${ok ? 'LOLOS' : 'GAGAL'} ${nama}${detail ? ` ${detail}` : ''}`);
  if (!ok) gagal++;
};
if (process.env.SATU_IMPECCABLE) {
  const a = jalan(process.execPath, [join(root, 'scripts/audit.mjs'), join(root, 'fixtures/hijau/index.html'), '--json']);
  try {
    const d = JSON.parse(a.stdout);
    lapor('audit-segar', d.impeccable && d.fail === 0, `fail=${d.fail}`);
  } catch { lapor('audit-segar', false, 'output bukan JSON'); }
} else lapor('audit-segar', false, 'SATU_IMPECCABLE belum diset, tes tidak lengkap');
{
  const out = mkdtempSync(join(tmpdir(), 'satu-shots-'));
  const s = jalan(process.env.SATU_PYTHON || 'python3',
    [join(root, 'scripts/shoot.py'), join(root, 'fixtures/hijau/index.html'), '--out', out]);
  lapor('screenshot-segar', s.status === 0, s.status === 0 ? 'lima lebar aman' : (s.stdout || s.stderr || '').slice(-200));
}
const log = join(mkdtempSync(join(tmpdir(), 'satu-tes-')), 'log.json');
copyFileSync(join(root, 'log-global.json'), log);
jalan(process.execPath, [join(root, 'scripts/log.mjs'), 'tambah',
  '--proyek', 'fixture-hijau', '--sopir', 'hallmark', '--surface', 'landing',
  '--tema', 'kertas-kelas', '--bentuk', 'jadwal-besar', '--signature', 'papan-jadwal'],
  { SATU_LOG: log });
const hijau = jalan(process.execPath, [join(root, 'scripts/selesai.mjs'), '--dir', join(root, 'fixtures/hijau')], { SATU_LOG: log });
lapor('gerbang-hijau', hijau.status === 0);
const slop = jalan(process.execPath, [join(root, 'scripts/selesai.mjs'), '--dir', join(root, 'fixtures/slop')], { SATU_LOG: log });
lapor('gerbang-slop-gagal', slop.status !== 0);
if (process.env.SATU_IMPECCABLE) {
  const a = jalan(process.execPath, [join(root, 'scripts/audit.mjs'),
    join(root, 'fixtures/slop/index.html'), join(root, 'fixtures/slop/style.css'), '--json']);
  try {
    const d = JSON.parse(a.stdout);
    const kode = d.temuan.map((t) => t.kategori);
    lapor('audit-slop-gagal', d.fail > 0 && kode.includes('eyebrow'),
      `fail=${d.fail} kategori=${kode.slice(0, 5).join(',')}`);
  } catch { lapor('audit-slop-gagal', false, 'output bukan JSON'); }
} else lapor('audit-slop-gagal', false, 'SATU_IMPECCABLE belum diset');
// Review jahat harus ditolak gerbang.
import { cpSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
const requireFs = () => ({ rmSync });
const jahat = (nama, ubah) => {
  const dir = mkdtempSync(join(tmpdir(), 'satu-jahat-'));
  cpSync(join(root, 'fixtures/hijau'), dir, { recursive: true });
  ubah(dir);
  const r = jalan(process.execPath, [join(root, 'scripts/selesai.mjs'), '--dir', dir], { SATU_LOG: log });
  const barisReview = (r.stdout || '').split('\n').find((b) => b.includes('review')) || '';
  lapor(nama, barisReview.startsWith('GAGAL'), barisReview.trim().slice(0, 90));
};
jahat('review-fix-nyempil-ship', (dir) => {
  const p = join(dir, '.satusopir/review-1.md');
  writeFileSync(p, readFileSync(p, 'utf8').replace(/^ship/, 'fix\nship'));
});
jahat('review-skor-rendah', (dir) => {
  const p = join(dir, '.satusopir/review-1.md');
  writeFileSync(p, readFileSync(p, 'utf8').replace('hook: 8', 'hook: 5'));
});
jahat('review-putaran-empat', (dir) => {
  const isi = readFileSync(join(dir, '.satusopir/review-1.md'), 'utf8');
  writeFileSync(join(dir, '.satusopir/review-2.md'), isi.replace(/^ship/, 'fix'));
  writeFileSync(join(dir, '.satusopir/review-3.md'), isi.replace(/^ship/, 'fix'));
  writeFileSync(join(dir, '.satusopir/review-4.md'), isi);
});
jahat('review-nama-sama', (dir) => {
  const p = join(dir, '.satusopir/review-1.md');
  writeFileSync(p, readFileSync(p, 'utf8').replace(/reviewer:.*/, 'reviewer: agent pembangun-fixture'));
});
jahat('review-ganti-tanpa-perbaiki', (dir) => {
  const isi = readFileSync(join(dir, '.satusopir/review-1.md'), 'utf8');
  writeFileSync(join(dir, '.satusopir/review-1.md'), isi.replace(/^ship/, 'fix'));
  writeFileSync(join(dir, '.satusopir/review-2.md'), isi);
});
jahat('waiver-review-warn-agent', (dir) => {
  const { rmSync } = requireFs();
  rmSync(join(dir, '.satusopir/review-1.md'));
  writeFileSync(join(dir, '.satusopir/waiver.json'),
    JSON.stringify([{ aturan: 'review', kelas: 'WARN', alasan: 'uji', oleh: 'agent' }]));
});
jahat('reviewer-kosong', (dir) => {
  const p = join(dir, '.satusopir/review-1.md');
  writeFileSync(p, readFileSync(p, 'utf8').replace(/reviewer:.*/, 'reviewer:'));
});
jahat('putaran-fix-tanpa-hash', (dir) => {
  const isi = readFileSync(join(dir, '.satusopir/review-1.md'), 'utf8');
  writeFileSync(join(dir, '.satusopir/review-1.md'),
    isi.replace(/^ship/, 'fix').replace(/^hash:.*$/m, ''));
  writeFileSync(join(dir, '.satusopir/review-2.md'), isi);
});
jahat('review-lima', (dir) => {
  const isi = readFileSync(join(dir, '.satusopir/review-1.md'), 'utf8');
  writeFileSync(join(dir, '.satusopir/review-5.md'), isi.replace(/^ship/, 'rebuild'));
});
{
  const dir = mkdtempSync(join(tmpdir(), 'satu-paket-'));
  cpSync(join(root, 'fixtures/hijau'), dir, { recursive: true });
  const brief = readFileSync(join(dir, 'brief.md'), 'utf8')
    + '\n## Signature\nKATAUNIKXYZ papan jadwal\n## Tone\nKATAUNIKXYZ\n';
  writeFileSync(join(dir, 'brief.md'), brief);
  const r = jalan(process.execPath, [join(root, 'scripts/review.mjs'), '--dir', dir]);
  const paket = readFileSync(join(dir, '.satusopir/review-packet.md'), 'utf8');
  lapor('paket-tanpa-signature', r.status === 0 && !paket.includes('KATAUNIKXYZ'));
}
{
  const dir = mkdtempSync(join(tmpdir(), 'satu-init-'));
  jalan(process.execPath, [join(root, 'scripts/init.mjs'), '--surface', 'landing', '--dir', dir]);
  const r = jalan(process.execPath, [join(root, 'scripts/selesai.mjs'), '--dir', dir], { SATU_LOG: log });
  const barisBrief = (r.stdout || '').split('\n').find((b) => b.includes('brief')) || '';
  lapor('brief-template-ditolak', barisBrief.startsWith('GAGAL'), barisBrief.trim().slice(0, 80));
}
{
  const dir = mkdtempSync(join(tmpdir(), 'satu-fakta-'));
  cpSync(join(root, 'fixtures/hijau'), dir, { recursive: true });
  const brief = readFileSync(join(dir, 'brief.md'), 'utf8')
    .replace(/^Fakta:.*$/m, 'Fakta: baris pertama\n- rincian kedua KATAFAKTA\n- rincian ketiga');
  writeFileSync(join(dir, 'brief.md'), brief);
  const r = jalan(process.execPath, [join(root, 'scripts/review.mjs'), '--dir', dir]);
  const paket = readFileSync(join(dir, '.satusopir/review-packet.md'), 'utf8');
  lapor('paket-fakta-multibaris', r.status === 0 && paket.includes('KATAFAKTA'));
}
{
  const buatSelf = (kelemahan) => {
    const dir = mkdtempSync(join(tmpdir(), 'satu-self-'));
    cpSync(join(root, 'fixtures/hijau'), dir, { recursive: true });
    const p = join(dir, '.satusopir/review-1.md');
    let isi = readFileSync(p, 'utf8').replace(/reviewer:.*/, 'reviewer: self-review agent pembangun-fixture');
    for (let i = 0; i < kelemahan; i++) isi += `lemah: kelemahan nomor ${i + 1}\n`;
    writeFileSync(p, isi);
    return jalan(process.execPath, [join(root, 'scripts/selesai.mjs'), '--dir', dir], { SATU_LOG: log });
  };
  const sementara = buatSelf(3);
  lapor('self-review-sementara', sementara.status === 3 && sementara.stdout.includes('LOLOS SEMENTARA'));
  const tanpaLemah = buatSelf(0);
  lapor('self-review-tanpa-kelemahan-ditolak', tanpaLemah.status === 1);
}
console.log(gagal ? `TES GAGAL: ${gagal}` : 'TES LOLOS semua');
process.exit(gagal ? 1 : 0);
