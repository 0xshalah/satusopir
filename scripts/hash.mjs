// Sidik jari halaman: hash gabungan HTML, CSS, JS di folder proyek.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function hashHalaman(dir) {
  const berkas = readdirSync(dir)
    .filter((f) => /\.(html?|css|js)$/i.test(f))
    .sort();
  const h = createHash('sha256');
  for (const f of berkas) {
    h.update(f);
    h.update(readFileSync(join(dir, f)));
  }
  return h.digest('hex').slice(0, 16);
}
export function hashBerkas(berkas) {
  const h = createHash('sha256');
  for (const f of [...berkas].sort()) {
    if (!existsSync(f)) continue;
    h.update(f.split('/').pop());
    h.update(readFileSync(f));
  }
  return h.digest('hex').slice(0, 16);
}
