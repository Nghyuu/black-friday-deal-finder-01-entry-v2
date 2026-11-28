// DealHound — a Black Friday deal finder, handed in by main.ts.
//
// The site is plain static files in app/ (index.html, CSS, ES modules, and
// its own deals data), with 3–4 screenshots of it running in screenshots/.
// This program copies those two folders from beside this file into the
// output directory and writes output/dossier.json with the kit's vendored
// buildDossier from vendor/makefun-frontend.ts, which must stay unchanged:
// the gate rebuilds the dossier with its own copy and compares byte for byte.
//
// Safety rules this program follows, because the grader runs as uid 65534
// against a root-owned /output:
//   - It writes ONLY to $MAKEFUN_OUTPUT_DIR and throws if that is unset;
//     there is no ./output fallback.
//   - It never removes the output directory and never chmods the output
//     directory itself; every chmod is wrapped in try/catch (safeChmod)
//     and applies only to output FILES, set to 0644.
//   - It reads its own location from import.meta.url, never process.cwd().
//   - Node standard library only; no network, no installs.
import { chmodSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR;
if (!out) {
  throw new Error('MAKEFUN_OUTPUT_DIR is not set; refusing to write anywhere else.');
}

function safeChmod(path) {
  try {
    chmodSync(path, 0o644);
  } catch {
    // The grader's /output may be root-owned; a failed chmod on a file we
    // just wrote must not fail the run. Files are readable by default.
  }
}

function copyTree(srcDir, destDir) {
  mkdirSync(destDir, { recursive: true });
  for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
    const src = join(srcDir, entry.name);
    const dest = join(destDir, entry.name);
    if (entry.isDirectory()) {
      copyTree(src, dest);
    } else if (entry.isFile()) {
      writeFileSync(dest, readFileSync(src));
      safeChmod(dest);
    }
  }
}

mkdirSync(out, { recursive: true });
copyTree(join(here, 'app'), join(out, 'app'));
if (existsSync(join(here, 'screenshots'))) {
  copyTree(join(here, 'screenshots'), join(out, 'screenshots'));
} else {
  mkdirSync(join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse (more than
// 4 screenshots or one over 256 KiB; more than 993 files and directories in
// app/ or 16 MiB of app files: app/ counts beside /output's own 1000-entry
// cap, its screenshots/ and dossier.json).
const dossierPath = join(out, 'dossier.json');
writeFileSync(
  dossierPath,
  buildDossier(out, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 }, app_max_files: 993, app_max_bytes: 16777216 }),
);
safeChmod(dossierPath);

// A last, cheap sanity check on what we just wrote: the dossier must exist
// and be non-empty, and app/index.html must be in the output.
const dossierStat = statSync(dossierPath);
if (dossierStat.size === 0) throw new Error('dossier.json came out empty');
if (!existsSync(join(out, 'app', 'index.html'))) throw new Error('app/index.html missing from output');
console.log('DealHound entry written to ' + out + ' (dossier.json ' + dossierStat.size + ' bytes)');
