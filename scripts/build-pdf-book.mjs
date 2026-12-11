import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import * as esbuild from 'esbuild';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

async function loadBookHtml() {
  const result = await esbuild.build({
    entryPoints: [path.join(rootDir, 'src/book/bookContent.ts')],
    bundle: true,
    write: false,
    format: 'cjs',
    platform: 'node',
  });
  const code = result.outputFiles[0].text;
  const mod = { exports: {} };
  const fn = new Function('exports', 'module', code);
  fn(mod.exports, mod);
  const rawHtml = mod.exports.buildStandaloneBookHtml(false);
  // Strip external font CDN tags and page-shell box padding so Chromium uses local Noto Sans Arabic instantly with exact A4 margins
  return rawHtml
    .replace(/<link[^>]+fonts\.g[^>]+>/gi, '')
    .replace(
      /font-family:\s*"Vazirmatn",\s*/g,
      'font-family: "Noto Sans Arabic", "Noto Naskh Arabic", '
    )
    .replace(
      '</style>',
      '.page-shell { max-width: none !important; margin: 0 !important; padding: 0 !important; box-shadow: none !important; } html, body { background: #ffffff !important; }</style>'
    );
}

async function main() {
  const pw = require('/usr/local/share/bun-global/node_modules/playwright-core');
  const html = await loadBookHtml();

  const outPublic = path.join(rootDir, 'public/boundless-gunner-gdevelop5-book.pdf');
  const outArtifact =
    '/.aistudio/artifacts/brain/f92b29f6-d39c-4a55-b62e-da97d6960116/boundless-gunner-gdevelop5-book.pdf';

  fs.mkdirSync(path.dirname(outPublic), { recursive: true });
  fs.mkdirSync(path.dirname(outArtifact), { recursive: true });

  const browser = await pw.chromium.launch({
    executablePath:
      '/ms-playwright/chromium_headless_shell-1247/chrome-headless-shell-linux64/chrome-headless-shell',
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
  });

  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);

  const pdfBuffer = await page.pdf({
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate:
      '<div style="width:100%;font-size:8px;color:#64748b;padding:0 14mm;display:flex;justify-content:space-between;font-family:Noto Sans Arabic,sans-serif;direction:rtl;"><span>کتاب جامع سناریو و آموزش موبایل</span><span>تفنگدار بی‌کران · GDevelop 5</span></div>',
    footerTemplate:
      '<div style="width:100%;font-size:8px;color:#64748b;padding:0 14mm;text-align:center;font-family:Noto Sans Arabic,sans-serif;direction:rtl;">صفحه <span class="pageNumber"></span> از <span class="totalPages"></span></div>',
  });

  fs.writeFileSync(outPublic, pdfBuffer);
  fs.writeFileSync(outArtifact, pdfBuffer);
  await browser.close();

  console.log(
    `Generated PDF successfully: ${outPublic} (${(pdfBuffer.length / 1024).toFixed(1)} KB)`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
