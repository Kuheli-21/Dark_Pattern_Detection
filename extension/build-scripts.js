import esbuild from 'esbuild';
import fs from 'fs';

async function buildExtension() {
  console.log('📦 Bundling extension background.js and content-script.js...');

  if (!fs.existsSync('dist')) {
    fs.mkdirSync('dist');
  }

  // Chromium bundle (Chrome / Brave / Edge / Opera)
  await esbuild.build({
    entryPoints: ['src/background.js'],
    bundle: true,
    outfile: 'dist/background.js',
    format: 'esm',
    target: ['chrome100'],
    minify: false,
  });

  await esbuild.build({
    entryPoints: ['src/content-script.js'],
    bundle: true,
    outfile: 'dist/content-script.js',
    format: 'iife',
    target: ['chrome100'],
    loader: { '.js': 'jsx', '.jsx': 'jsx' },
    jsx: 'automatic',
    minify: false,
    define: { 'process.env.NODE_ENV': '"production"' },
  });

  fs.copyFileSync('manifest.json', 'dist/manifest.json');
  if (fs.existsSync('icons')) {
    fs.cpSync('icons', 'dist/icons', { recursive: true });
  }

  // Firefox MV3 bundle (dist-firefox) using classic background.scripts
  fs.rmSync('dist-firefox', { recursive: true, force: true });
  fs.cpSync('dist', 'dist-firefox', { recursive: true });

  await esbuild.build({
    entryPoints: ['src/background.js'],
    bundle: true,
    outfile: 'dist-firefox/background.js',
    format: 'iife',
    target: ['firefox109'],
    minify: false,
  });

  fs.copyFileSync('manifest.firefox.json', 'dist-firefox/manifest.json');

  console.log('✅ Extension build complete! Chromium (dist/) and Firefox (dist-firefox/) ready.');
}

buildExtension().catch((err) => {
  console.error('❌ Build failed:', err);
  process.exit(1);
});
