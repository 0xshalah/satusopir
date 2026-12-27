#!/usr/bin/env node
// Tes regresi: fixture hijau harus lolos gerbang penuh.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const log = join(mkdtempSync(join(tmpdir(), 'satu-tes-')), 'log.json');
copyFileSync(join(root, 'log-global.json'), log);
const tambah = spawnSync(process.execPath, [join(root, 'scripts/log.mjs'), 'tambah',
  '--proyek', 'fixture-hijau', '--sopir', 'hallmark', '--surface', 'landing',
  '--tema', 'kertas-kelas', '--bentuk', 'jadwal-besar', '--signature', 'papan-jadwal'],
  { env: { ...process.env, SATU_LOG: log }, encoding: 'utf8' });
const gerbang = spawnSync(process.execPath, [join(root, 'scripts/selesai.mjs'), '--dir', join(root, 'fixtures/hijau')],
  { env: { ...process.env, SATU_LOG: log }, encoding: 'utf8' });
process.stdout.write(gerbang.stdout);
if (gerbang.status !== 0) { console.error('TES GAGAL: fixture hijau tidak lolos gerbang'); process.exit(1); }
console.log('TES LOLOS: fixture hijau hijau penuh');
