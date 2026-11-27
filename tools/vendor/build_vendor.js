// Rebuilds assets/vendor/three.game.min.js and copies the three.js license.
// Usage: npm install, then npm run build
const fs = require('fs');
const path = require('path');
const esbuild = require('esbuild');

const VENDOR = path.resolve(__dirname, '..', '..', 'assets', 'vendor');
esbuild.buildSync({
  entryPoints: [path.join(__dirname, 'three-entry.js')], bundle: true, minify: true,
  format: 'iife', target: ['es2019'], outfile: path.join(VENDOR, 'three.game.min.js')
});
fs.copyFileSync(path.join(__dirname, 'node_modules', 'three', 'LICENSE'), path.join(VENDOR, 'LICENSE-three.txt'));
console.log('three.js bundle written to', VENDOR);
