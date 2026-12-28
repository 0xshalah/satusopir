#!/usr/bin/env node
// SatuSopir audit: satu laporan dari tiga pemeriksa, temuan kembar dihitung satu.
// Hallmark sloplint + taste-skill copy-lint ter-vendor. Impeccable detect
// dipakai bila env SATU_IMPECCABLE menunjuk ke script impeccable-nya.
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashBerkas } from './hash.mjs';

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
  const kunci = kode === 'literal-warna' ? `${kat}:${teks.split(' ')[0]}` : `${kat}`;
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
// 3. Literal warna di luar tokens.css. Warna baru boleh, asal masuk token
// dulu. Menyelundupkan literal di CSS halaman adalah FAIL.
{
  const NAMA_WARNA = 'yellow|gold|crimson|tomato|orange|coral|salmon|khaki|beige|ivory|lavender|violet|indigo|magenta|fuchsia|pink|brown|maroon|olive|lime|teal|aqua|cyan|navy|silver|gray|grey|black|white|red|green|blue|purple';
  const pola = new RegExp(`#[0-9a-f]{3,8}\\b|\\b(?:rgb|rgba|hsl|hsla|oklch|oklab|lab|lch|color-mix)\\s*\\(|:\\s*(?:${NAMA_WARNA})\\b`, 'i');
  for (const f of files) {
    if (basename(f) === 'tokens.css' || !existsSync(f)) continue;
    const baris = readFileSync(f, 'utf8')
      .replace(/:root\b[^{}]*\{[^{}]*\}/g, (blok) => blok.replace(/--[\w-]+\s*:[^;}]*/g, ''))
      .split('\n');
    baris.forEach((isi, i) => {
      if (pola.test(isi) && !/var\(--/.test(isi.replace(pola, ''))) {
        catat('satusopir', 'FAIL', 'literal-warna', `${f}:${i + 1} ${isi.trim().slice(0, 90)}`);
      }
    });
  }
}
// 4. AntiSlopUI P0 ban filter ter-vendor (MIT, Vanszs/AntiSlopUI
// 3972e17): hover-scale, backdrop-blur, unsafe-html, fake-button,
// lorem-ipsum, over-motion, empty-src, dan kawan-kawannya.
{
  const { out } = jalan(process.env.SATU_PYTHON || 'python3',
    [join(root, 'vendor/antislop/audit.py'), '--json', ...files]);
  try {
    for (const v of JSON.parse(out).violations) {
      catat('antislop', 'FAIL', v.rule, `${v.path}:${v.line} ${v.snippet}`);
    }
  } catch { /* python tidak ada, pemeriksa ini dilewati */ }
}
// 5. unslop opsional lewat SATU_UNSLOP ke dist/bin/unslop.js checkout
// avivgerz-hue/unslop (MIT): Design Craft Score, kelengkapan state
// hover, active, disabled, dan copy kabur. ERROR jadi FAIL.
let skorCraft = null;
if (process.env.SATU_UNSLOP && existsSync(process.env.SATU_UNSLOP)) {
  const folder = [...new Set(files.map((f) => dirname(resolve(f))))];
  for (const dir of folder) {
    const { out } = jalan(process.execPath, [process.env.SATU_UNSLOP, 'audit', dir]);
    for (const m of out.matchAll(/^\S+:\d+:\d+\s+(ERROR|WARNING)\s+(\S+)\n\s+(.+)$/gm)) {
      catat('unslop', m[1] === 'ERROR' ? 'FAIL' : 'WARN', m[2], m[3]);
    }
    const skor = out.match(/Design Craft Score:\s*(\d+)\/100/);
    if (skor) skorCraft = Number(skor[1]);
  }
}
// 6. unslop-preflight opsional lewat SATU_PREFLIGHT ke bin/cli.js
// checkout imMamdouhaboammar/unslop-preflight (MIT): z-index ekstrem,
// fixed di dalam transform, dir RTL. Semua jadi WARN karena ada
// positif palsu terbukti di fixture hijau.
if (process.env.SATU_PREFLIGHT && existsSync(process.env.SATU_PREFLIGHT)) {
  const folder = [...new Set(files.map((f) => dirname(resolve(f))))];
  for (const dir of folder) {
    const { out } = jalan(process.execPath, [process.env.SATU_PREFLIGHT, 'scan', dir]);
    const bersih = out.replace(/\x1b\[[0-9;]*m/g, '');
    for (const m of bersih.matchAll(/\[(ERROR|WARNING)\]\s+([^:\n]+):?\s*(.*)/g)) {
      catat('preflight', 'WARN', m[2].trim().slice(0, 40), m[3].slice(0, 100));
    }
  }
}
// 7. SEO meta checker ter-vendor (MIT, serkangkk/seo-meta-checker
// 1d3688e): title, meta description, Open Graph, canonical. WARN saja,
// halaman internal tidak wajib SEO.
{
  for (const f of files.filter((x) => x.endsWith('.html'))) {
    const { out } = jalan(process.env.SATU_PYTHON || 'python3',
      [join(root, 'vendor/seo/seo_checker.py'), resolve(f), '--json']);
    try {
      const d = JSON.parse(out);
      for (const c of d.checks) {
        if (c.status === 'FAIL') catat('seo', 'WARN', `seo-${c.name}`, c.detail);
      }
    } catch { /* dilewati */ }
  }
}
// 8. Impeccable detect. Wajib jalan: audit gagal keras kalau pemeriksa
// ketiga tidak ada, bukan diam diam turun jadi dua pemeriksa.
const imp = process.env.SATU_IMPECCABLE;
let impeccableJalan = false;
if (imp && existsSync(imp)) {
  const { out } = jalan('sh', [imp, 'detect', '--json', ...files]);
  try {
    for (const t of JSON.parse(out)) {
      catat('impeccable', t.severity === 'advisory' ? 'WARN' : 'REFLEX', t.antipattern, t.snippet || t.name);
    }
    impeccableJalan = true;
  } catch { /* output bukan JSON, dianggap tidak jalan */ }
}
if (!impeccableJalan) {
  catat('satusopir', 'FAIL', 'impeccable-tidak-jalan',
    'pemeriksa ketiga wajib. Set SATU_IMPECCABLE ke script impeccable dari checkout upstream, atau catat waiver beralasan di .satusopir/waiver.json');
}

// Waiver per aturan dari .satusopir/waiver.json di folder halaman.
// FAIL hanya sah di-waive pengguna. Outcome tanpa angka sah bila fact
// sheet menyatakan tidak ada angka, larangan mengarang menang.
let daftar = [...temuan.values()];
const folderHalaman = html.length ? dirname(resolve(html[0])) : process.cwd();
let waiverAudit = [];
try { waiverAudit = JSON.parse(readFileSync(join(folderHalaman, '.satusopir/waiver.json'), 'utf8')); } catch { /* tidak ada */ }
const diwaiveAudit = [];
daftar = daftar.filter((t) => {
  const w = waiverAudit.find((x) => x.aturan === t.kode || x.aturan === t.kategori);
  if (!w) return true;
  const sah = t.severity !== 'FAIL' || /^pengguna\b/i.test(w.oleh || '');
  if (sah && w.alasan) { diwaiveAudit.push({ ...t, waiver: w }); return false; }
  return true;
});
try {
  const copy = readFileSync(join(folderHalaman, '.taste-skill/copy.md'), 'utf8');
  if (/Numbers:\s*(tidak ada|belum terukur|none)/i.test(copy)) {
    daftar = daftar.filter((t) => !(t.kode === 'copy-story' && /^Missing story beats for [\w-]+: outcome\b(?!.*;\s*[\w-]+ —)/.test(t.teks)));
  }
} catch { /* copy notes tidak ada, temuan copy tetap */ }
daftar = daftar.sort((a, b) => (SEV[b.severity] || 0) - (SEV[a.severity] || 0));
const fail = daftar.filter((t) => t.severity === 'FAIL').length;
if (jsonOut) {
  console.log(JSON.stringify({ impeccable: impeccableJalan, fail, total: daftar.length, hash: hashBerkas(files), waktu: new Date().toISOString(), diwaive: diwaiveAudit.map((t) => t.kode), skorCraft, berkas: files.map((f) => f.split('/').pop()), temuan: daftar }, null, 2));
} else {
  console.log(`SatuSopir audit: ${daftar.length} temuan unik, ${fail} FAIL${impeccableJalan ? ', tiga pemeriksa' : ', dua pemeriksa (set SATU_IMPECCABLE untuk yang ketiga)'}`);
  for (const t of daftar) {
    console.log(`  ${t.severity.padEnd(6)} ${t.kategori.padEnd(16)} [${t.sumber.join('+')}] ${t.teks.slice(0, 110)}`);
  }
}
process.exit(fail ? 1 : 0);
