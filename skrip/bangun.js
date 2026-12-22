import { build } from 'esbuild';
import fs from 'node:fs';
await build({ entryPoints: ['src/aplikasi.js'], bundle: true, minify: true, format: 'esm', target: 'es2022', outdir: 'public/js' });
fs.mkdirSync('public/huruf', { recursive: true });
fs.copyFileSync('node_modules/@fontsource/ranchers/files/ranchers-latin-400-normal.woff2', 'public/huruf/ranchers.woff2');
fs.copyFileSync('node_modules/@fontsource-variable/jost/files/jost-latin-wght-normal.woff2', 'public/huruf/jost.woff2');
