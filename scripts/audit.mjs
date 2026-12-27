#!/usr/bin/env node
// SatuSopir audit: satu laporan dari tiga pemeriksa, temuan kembar dihitung satu.
// Hallmark sloplint + taste-skill copy-lint ter-vendor. Impeccable detect
// dipakai bila env SATU_IMPECCABLE menunjuk ke script impeccable-nya.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const jsonOut = args.includes('--json');
const kindIdx = args.indexOf('--kind');
const kind = kindIdx >= 0 ? args[kindIdx + 1] : 'software';
const files = args.filter((a, i) => !a.startsWith('--') && (kindIdx < 0 || i !== kindIdx + 1));
if (!files.length) {
  console.error('Pakai: node scripts/audit.mjs <file.html|file.css> [...] [--kind software] [--json]');
  process.exit(2);
}
const html = files.filter((f) => /\.html?$/i.test(f));

// Peta dedup: kode dari tiga pemeriksa yang menunjuk dosa yang sama.
const KATEGORI = [
  [/eyebrow|copy-eyebrows|hero-eyebrow/, 'eyebrow'],
  [/purple|ai-color|2a\b|gradient/, 'gradasi-ungu'],
  [/emoji|30a/, 'emoji-ikon'],
  [/transition-all|10a/, 'transition-all'],
  [/overused-font|font-family literal|48/, 'font'],
  [/low-contrast|kontras/, 'kontras'],
  [/focus-visible|26a/, 'focus-visible'],
  [/overflow|34/, 'overflow-x'],
  [/copy-/, 'copy'],
];
const kategori = (kode, teks) => {
  const s = `${kode} ${teks}`.toLowerCase();
  for (const [re, nama] of KATEGORI) if (re.test(s)) return nama;
  return kode;
};
const SEV = { FAIL: 3, REFLEX: 2, WARN: 1, warning: 2, advisory: 1 };

const temuan = new Map();
function catat(sumber, sev, kode, teks) {
  const kat = kategori(kode, teks);
  const kunci = `${kat}`;
  const lama = temuan.get(kunci);
  const baru = { kategori: kat, severity: sev, kode, teks: teks.trim(), sumber: [sumber] };
  if (!lama) return temuan.set(kunci, baru);
  if (!lama.sumber.includes(sumber)) lama.sumber.push(sumber);
  if ((SEV[sev] || 0) > (SEV[lama.severity] || 0)) {
    baru.sumber = lama.sumber;
    temuan.set(kunci, baru);
  }
}

function jalan(cmd, argv) {
  const r = spawnSync(cmd, argv, { encoding: 'utf8', timeout: 120000 });
  return { status: r.status, out: `${r.stdout || ''}${r.stderr || ''}` };
}

// 1. Hallmark sloplint
{
  const { out } = jalan(process.execPath, [join(root, 'vendor/hallmark/sloplint.mjs'), ...files]);
  for (const baris of out.split('\n')) {
    const m = baris.match(/^\s+(FAIL|REFLEX|WARN)\s+(\S+)\s*(.*)$/);
    if (m) catat('hallmark', m[1], m[2], m[3]);
  }
}
// 2. taste-skill copy-lint
if (html.length) {
  const { out } = jalan(process.execPath, [join(root, 'vendor/taste/copy-lint.mjs'), ...html, '--kind', kind]);
  for (const baris of out.split('\n')) {
    const m = baris.match(/^\s+(FAIL|WARN)\s+(\S+)\s+(.*)$/);
    if (m) catat('taste', m[1], m[2], m[3]);
  }
}
// 3. Impeccable detect (opsional, dari checkout upstream)
const imp = process.env.SATU_IMPECCABLE;
let impeccableJalan = false;
if (imp && existsSync(imp)) {
  const { out } = jalan('sh', [imp, 'detect', '--json', ...files]);
  try {
    for (const t of JSON.parse(out)) {
      catat('impeccable', t.severity === 'advisory' ? 'WARN' : 'REFLEX', t.antipattern, t.snippet || t.name);
    }
    impeccableJalan = true;
  } catch { /* output bukan JSON, abaikan */ }
}

const daftar = [...temuan.values()].sort((a, b) => (SEV[b.severity] || 0) - (SEV[a.severity] || 0));
const fail = daftar.filter((t) => t.severity === 'FAIL').length;
if (jsonOut) {
  console.log(JSON.stringify({ impeccable: impeccableJalan, fail, total: daftar.length, temuan: daftar }, null, 2));
} else {
  console.log(`SatuSopir audit: ${daftar.length} temuan unik, ${fail} FAIL${impeccableJalan ? ', tiga pemeriksa' : ', dua pemeriksa (set SATU_IMPECCABLE untuk yang ketiga)'}`);
  for (const t of daftar) {
    console.log(`  ${t.severity.padEnd(6)} ${t.kategori.padEnd(16)} [${t.sumber.join('+')}] ${t.teks.slice(0, 110)}`);
  }
}
process.exit(fail ? 1 : 0);
