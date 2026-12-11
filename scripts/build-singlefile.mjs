import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { build } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const tmpOutDir = path.join(rootDir, '.tmp-singlefile');
const publicDir = path.join(rootDir, 'public');
const outputHtmlPath = path.join(publicDir, 'boundless-swordsman-offline.html');

async function main() {
  fs.rmSync(tmpOutDir, { recursive: true, force: true });

  await build({
    root: rootDir,
    mode: 'production',
    base: './',
    publicDir: false,
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': rootDir,
      },
    },
    build: {
      outDir: tmpOutDir,
      emptyOutDir: true,
      assetsInlineLimit: 10000000,
      cssCodeSplit: false,
      rollupOptions: {
        output: {
          format: 'iife',
          inlineDynamicImports: true,
        },
      },
    },
  });

  const assetsDir = path.join(tmpOutDir, 'assets');
  const assetFiles = fs.existsSync(assetsDir) ? fs.readdirSync(assetsDir) : [];

  let cssContent = '';
  let jsContent = '';

  for (const file of assetFiles) {
    const fullPath = path.join(assetsDir, file);
    if (file.endsWith('.css')) {
      cssContent += fs.readFileSync(fullPath, 'utf8') + '\n';
    } else if (file.endsWith('.js')) {
      jsContent += fs.readFileSync(fullPath, 'utf8') + '\n';
    }
  }

  // Prevent accidental closing </script> tags inside bundled JS
  const safeJsContent = jsContent.replace(/<\/script>/gi, '<\\/script>');
  const safeCssContent = cssContent.replace(/<\/style>/gi, '<\\/style>');

  const standaloneHtml = `<!doctype html>
<html lang="fa" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
    <meta name="theme-color" content="#121814" />
    <title>تفنگدار بی‌کران (نسخه آفلاین)</title>
    <style>${safeCssContent}</style>
  </head>
  <body class="bg-[#121814] text-stone-100 antialiased overflow-hidden select-none">
    <div id="root">
      <div style="min-height:100dvh;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:Tahoma,sans-serif;background:#121814;color:#f5f5f4;line-height:1.8;">
        <div style="max-width:440px;border:1px solid #44403c;background:#1c1917;border-radius:12px;padding:20px;">
          <h2 style="margin:0 0 10px 0;color:#fbbf24;font-size:18px;">در حال آماده‌سازی تفنگدار بی‌کران...</h2>
          <p style="margin:0;font-size:13px;color:#d6d3d1;">
            اگر پس از چند ثانیه بازی باز نشد، فایل با «نمایشگر ساده فایل‌ها» (HTML Viewer) باز شده که جاوااسکریپت را مسدود می‌کند.<br/>
            لطفاً فایل را از بخش دانلودها با مرورگر <strong>Google Chrome</strong> یا <strong>Firefox</strong> باز کنید.
          </p>
        </div>
      </div>
    </div>
    <script>${safeJsContent}</script>
  </body>
</html>
`;

  fs.mkdirSync(publicDir, { recursive: true });
  fs.writeFileSync(outputHtmlPath, standaloneHtml, 'utf8');
  fs.rmSync(tmpOutDir, { recursive: true, force: true });

  const sizeKb = (Buffer.byteLength(standaloneHtml, 'utf8') / 1024).toFixed(1);
  console.log(`Generated standalone offline HTML: ${outputHtmlPath} (${sizeKb} KB)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
