// Bundles the piece into one CommonJS file, the shape Activepieces installs.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { build } from 'esbuild';

rmSync('dist', { recursive: true, force: true });
mkdirSync('dist/src', { recursive: true });
await build({
  entryPoints: ['src/index.ts'],
  outfile: 'dist/src/index.js',
  bundle: true,
  platform: 'node',
  target: 'node18',
  format: 'cjs',
  legalComments: 'eof',
});
const { devDependencies, scripts, private: _, ...manifest } = JSON.parse(readFileSync('package.json'));
manifest.publishConfig = { access: 'public' };
writeFileSync('dist/package.json', JSON.stringify(manifest, null, 2) + '\n');
for (const file of ['README.md', 'LICENSE']) copyFileSync(file, 'dist/' + file);
