import { build } from 'esbuild';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';

const root = fileURLToPath(new URL('.', import.meta.url));
const dest = resolve(root, 'starfall-express/assets');
const check = process.argv.includes('--check');

function emit(name, data) {
  const path = resolve(dest, name);
  if (check) {
    if (!readFileSync(path).equals(Buffer.from(data))) {
      throw new Error(name + ' differs from the source. Run npm run build to update it.');
    }
  } else {
    writeFileSync(path, data);
  }
  console.log(check ? 'Verified' : 'Built', name);
}

async function bundle(name, entry, config) {
  const result = await build({
    absWorkingDir: root, entryPoints: [entry], bundle: true, target: 'es2020',
    format: 'iife', platform: 'browser', charset: 'utf8', legalComments: 'none',
    write: false, ...config
  });
  emit(name, result.outputFiles[0].contents);
}

await bundle('engine.js', 'src/engine.js', {
  globalName: 'Rail3D', minify: true,
  banner: { js: '/*! Three.js contributors | MIT License, see three-LICENSE.txt */' }
});
emit('three-LICENSE.txt', readFileSync(resolve(root, 'node_modules/three/LICENSE')));
await bundle('ride.js', 'src/boot.js', {
  define: { DEVELOPMENT: 'false' }, dropLabels: ['DEBUG'],
  loader: { '.bin': 'base64', '.webp': 'dataurl', '.jpg': 'dataurl', '.png': 'dataurl', '.glsl': 'text' },
  banner: { js: '/* Starfall Express | Procedural railway, scenery, and score */' }
});
