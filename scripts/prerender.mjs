/* global window, document */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT_DIR = path.resolve(path.dirname(__filename), '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

// Public routes to prerender at build time (strictly excludes auth/dashboard/admin routes)
const PUBLIC_ROUTES = [
  { route: '/', outFile: 'index.html', canonical: 'https://adventurerecords.web.app/' },
  { route: '/distribution', outFile: 'distribution.html', canonical: 'https://adventurerecords.web.app/distribution' },
  { route: '/features', outFile: 'features.html', canonical: 'https://adventurerecords.web.app/distribution' },
  { route: '/pricing', outFile: 'pricing.html', canonical: 'https://adventurerecords.web.app/pricing' },
  { route: '/artists', outFile: 'artists.html', canonical: 'https://adventurerecords.web.app/artists' },
  { route: '/labels', outFile: 'labels.html', canonical: 'https://adventurerecords.web.app/labels' },
  { route: '/resources', outFile: 'resources.html', canonical: 'https://adventurerecords.web.app/resources' },
  { route: '/about', outFile: 'about.html', canonical: 'https://adventurerecords.web.app/about' },
  { route: '/contact', outFile: 'contact.html', canonical: 'https://adventurerecords.web.app/contact' },
  { route: '/free-music-distribution', outFile: 'free-music-distribution.html', canonical: 'https://adventurerecords.web.app/free-music-distribution' },
  { route: '/music-distribution', outFile: 'music-distribution.html', canonical: 'https://adventurerecords.web.app/music-distribution' },
  { route: '/music-distribution-for-artists', outFile: 'music-distribution-for-artists.html', canonical: 'https://adventurerecords.web.app/music-distribution-for-artists' },
  { route: '/music-distribution-india', outFile: 'music-distribution-india.html', canonical: 'https://adventurerecords.web.app/music-distribution-india' },
  { route: '/single-distribution', outFile: 'single-distribution.html', canonical: 'https://adventurerecords.web.app/single-distribution' },
  { route: '/ep-distribution', outFile: 'ep-distribution.html', canonical: 'https://adventurerecords.web.app/ep-distribution' },
  { route: '/album-distribution', outFile: 'album-distribution.html', canonical: 'https://adventurerecords.web.app/album-distribution' },
  { route: '/isrc', outFile: 'isrc.html', canonical: 'https://adventurerecords.web.app/isrc' },
  { route: '/upc', outFile: 'upc.html', canonical: 'https://adventurerecords.web.app/upc' },
  { route: '/copyright', outFile: 'copyright.html', canonical: 'https://adventurerecords.web.app/copyright' },
  { route: '/terms-of-use', outFile: 'terms-of-use.html', canonical: 'https://adventurerecords.web.app/terms-of-use' },
  { route: '/terms', outFile: 'terms.html', canonical: 'https://adventurerecords.web.app/terms-of-use' },
  { route: '/privacy-policy', outFile: 'privacy-policy.html', canonical: 'https://adventurerecords.web.app/privacy-policy' },
  { route: '/privacy', outFile: 'privacy.html', canonical: 'https://adventurerecords.web.app/privacy-policy' },
  { route: '/refund-policy', outFile: 'refund-policy.html', canonical: 'https://adventurerecords.web.app/refund-policy' },
  { route: '/copyright-policy', outFile: 'copyright-policy.html', canonical: 'https://adventurerecords.web.app/copyright-policy' },
  { route: '/content-policy', outFile: 'content-policy.html', canonical: 'https://adventurerecords.web.app/content-policy' },
  { route: '/upc-isrc-rules', outFile: 'upc-isrc-rules.html', canonical: 'https://adventurerecords.web.app/upc-isrc-rules' },
  { route: '/isrc-rules', outFile: 'isrc-rules.html', canonical: 'https://adventurerecords.web.app/upc-isrc-rules' },
  { route: '/upc-rules', outFile: 'upc-rules.html', canonical: 'https://adventurerecords.web.app/upc-isrc-rules' },
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function findBrowserExecutable() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    path.join(process.env.LOCALAPPDATA || '', 'Google', 'Chrome', 'Application', 'chrome.exe'),
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error('Could not locate Chrome/Edge executable for build-time prerendering.');
}

async function loadPuppeteer() {
  const require = createRequire(path.join(ROOT_DIR, 'package.json'));
  const resolved = require.resolve('puppeteer-core');
  const mod = await import(pathToFileURL(resolved).href);
  return mod.default || mod;
}

function startStaticServer(baseHtml) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
      const pathname = decodeURIComponent(reqUrl.pathname);

      if (pathname !== '/' && !pathname.endsWith('.html')) {
        const assetPath = path.join(DIST_DIR, pathname.replace(/^\/+/, ''));
        if (assetPath.startsWith(DIST_DIR) && fs.existsSync(assetPath) && fs.statSync(assetPath).isFile()) {
          const ext = path.extname(assetPath).toLowerCase();
          res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
          fs.createReadStream(assetPath).pipe(res);
          return;
        }
      }

      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(baseHtml);
    });

    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

async function main() {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error(`Missing build output at ${indexHtmlPath}. Run vite build first.`);
  }

  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  const executablePath = findBrowserExecutable();
  const puppeteer = await loadPuppeteer();
  const { server, baseUrl } = await startStaticServer(baseHtml);

  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--enable-webgl',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--ignore-gpu-blocklist',
    ],
  });

  const results = [];

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 800 });

    // Prevent cookie banner boilerplate in static SEO snapshots without affecting real visitors
    await page.evaluateOnNewDocument(() => {
      try {
        window.localStorage.setItem(
          'adventure_records_cookie_consent_v3',
          JSON.stringify({ version: 'v3', necessary: true, analytics: true, functional: true })
        );
      } catch {
        // Ignore storage restrictions
      }
    });

    // Deterministic offline rendering: abort external third-party calls immediately
    await page.setRequestInterception(true);
    page.on('request', (req) => {
      const url = req.url();
      if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) {
        req.continue();
      } else {
        req.abort();
      }
    });

    for (const item of PUBLIC_ROUTES) {
      const targetUrl = `${baseUrl}${item.route}`;
      await page.goto(targetUrl, { waitUntil: 'domcontentloaded', timeout: 30000 });

      // Wait until React finishes rendering lazy chunks, main headings, and SeoHead updates
      await page.waitForFunction(
        (expectedCanonical) => {
          const main = document.querySelector('main#main-content');
          if (!main) return false;
          const h1 = main.querySelector('h1');
          const textLen = (main.innerText || '').trim().length;
          const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href');
          return Boolean(h1) && textLen > 120 && canonical === expectedCanonical;
        },
        { timeout: 15000 },
        item.canonical
      );

      // Give SeoHead useEffect one frame to settle
      await new Promise((r) => setTimeout(r, 80));

      const snapshot = await page.evaluate(() => {
        const main = document.querySelector('main#main-content');
        const h1 = main?.querySelector('h1')?.textContent?.trim() || '';
        const textLen = (main?.innerText || '').trim().length;
        const canonical = document.querySelector('link[rel="canonical"]')?.getAttribute('href') || '';
        const description = document.querySelector('meta[name="description"]')?.getAttribute('content') || '';
        const jsonLdCount = document.querySelectorAll('script[type="application/ld+json"]').length;
        return {
          title: document.title,
          h1,
          textLen,
          canonical,
          description,
          jsonLdCount,
        };
      });

      if (!snapshot.h1 || snapshot.textLen < 120) {
        throw new Error(`Prerender validation failed for ${item.route}: empty main content.`);
      }

      const renderedHtml = await page.content();
      const outPath = path.join(DIST_DIR, item.outFile);
      fs.writeFileSync(outPath, renderedHtml, 'utf8');

      results.push({
        route: item.route,
        outFile: item.outFile,
        title: snapshot.title,
        h1: snapshot.h1,
        textLen: snapshot.textLen,
        jsonLdCount: snapshot.jsonLdCount,
      });
    }
  } finally {
    await browser.close();
    server.close();
  }

  console.log(`\nPrerendered ${results.length} public routes successfully:`);
  for (const r of results) {
    console.log(`  ${r.route.padEnd(32)} -> dist/${r.outFile.padEnd(38)} | h1="${r.h1}" (${r.textLen} chars, jsonLd=${r.jsonLdCount})`);
  }
}

main().catch((err) => {
  console.error('Prerender error:', err);
  process.exit(1);
});
