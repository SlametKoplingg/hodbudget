// hodbudget — program penyerahan (Node 22, stdlib saja). Menyalin app/ dan
// screenshots/ dari repo ini ke /output (atau MAKEFUN_OUTPUT_DIR di luar
// grader), lalu menulis /output/dossier.json lewat buildDossier dari
// vendor/makefun-frontend.ts, yang dibiarkan apa adanya. Batas ikut aturan
// kompetisi: 4 tangkapan layar @ 256 KiB, app/ 993 berkas / 16 MiB.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'app'), join(outputDir, 'app'), { recursive: true });

const shotsDir = join(outputDir, 'screenshots');
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), shotsDir, { recursive: true });
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);
console.log(`hodbudget dossier written to ${join(outputDir, 'dossier.json')}`);
