import { createWriteStream, existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import JSZip from 'jszip';

const rootDir = resolve(import.meta.dirname, '..');
const distDir = join(rootDir, 'dist');
const releaseDir = join(rootDir, 'release');

if (!existsSync(distDir) || !existsSync(join(distDir, 'manifest.json'))) {
  console.error('Missing dist/manifest.json. Run "npm run build" before packaging.');
  process.exit(1);
}

const manifest = JSON.parse(readFileSync(join(distDir, 'manifest.json'), 'utf8')) as {
  version?: string;
};
const version = manifest.version ?? '1.0.0';
mkdirSync(releaseDir, { recursive: true });

const zip = new JSZip();

function addDirectory(dirPath: string) {
  for (const entry of readdirSync(dirPath)) {
    const fullPath = join(dirPath, entry);
    const relPath = relative(distDir, fullPath).replace(/\\/g, '/');
    if (statSync(fullPath).isDirectory()) {
      addDirectory(fullPath);
    } else {
      zip.file(relPath, readFileSync(fullPath));
    }
  }
}

addDirectory(distDir);

const outFile = join(releaseDir, `smarty-group-contact-manager-v${version}.zip`);
await new Promise<void>((resolvePromise, rejectPromise) => {
  zip
    .generateNodeStream({ type: 'nodebuffer', streamFiles: true, compression: 'DEFLATE' })
    .pipe(createWriteStream(outFile))
    .on('finish', resolvePromise)
    .on('error', rejectPromise);
});

console.log(`Packaged extension archive: ${outFile}`);
