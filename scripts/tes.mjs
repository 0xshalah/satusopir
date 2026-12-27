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
console.log(gagal ? `TES GAGAL: ${gagal}` : 'TES LOLOS semua');
process.exit(gagal ? 1 : 0);
