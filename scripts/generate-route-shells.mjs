import fs from 'node:fs';
import path from 'node:path';

/**
 * Generates static HTML shells in dist/ for each indexable route so crawlers
 * receive route-specific <title>, <meta name="description">, Open Graph tags,
 * and self-referencing <link rel="canonical"> before client-side JS executes.
 */
const DIST_DIR = path.resolve(process.cwd(), 'dist');
const BASE_URL = 'https://studio.mxsourav.dev';
const INDEX_HTML_PATH = path.join(DIST_DIR, 'index.html');

const ROUTES = [
  {
    route: '/studio',
    outFile: 'studio.html',
    title: 'Shadow Lamp Studio — Custom 3D Printed Projection Lamps | STΔN studio.',
    description:
      'Design and preview custom dual-projection 3D printed shadow lamps directly in your browser. Upload any image to generate a printable lantern.',
  },
  {
    route: '/tools/forge',
    outFile: 'tools/forge.html',
    title: '3D Forge — Text & Image to Printable STL | STΔN studio.',
    description:
      'Generate custom 3D printable sculptures and models from prompts or images using the STΔN studio. cloud fabrication pipeline.',
  },
  {
    route: '/tools/stl-hub',
    outFile: 'tools/stl-hub.html',
    title: 'Custom STL Hub — Library & Print Commissioning | STΔN studio.',
    description:
      'Browse validated 3D printable models, upload custom STLs, and request precision fabrication from STΔN studio. in Kolkata.',
  },
  {
    route: '/tools/filament-calc',
    outFile: 'tools/filament-calc.html',
    title: 'Filament Calculator — Spool Length, Weight & Cost | STΔN studio.',
    description:
      'Convert meters, grams, and material costs across PLA, PETG, ABS, ASA, and TPU spools tuned for 1.75mm 3D printing filament.',
  },
  {
    route: '/tools/print-estimator',
    outFile: 'tools/print-estimator.html',
    title: '3D Print Estimator — STL Volume, Time & Cost | STΔN studio.',
    description:
      'Drop an STL file to calculate mesh volume, estimated print hours, filament weight, and transparent 3D printing pricing in your browser.',
  },
  {
    route: '/about',
    outFile: 'about.html',
    title: 'About STΔN studio. — 3D Printing & Optical Shadow Lamps in Kolkata',
    description:
      'Learn about STΔN studio., an independent additive fabrication workshop and custom shadow lamp maker based in Maniktala, Kolkata.',
  },
];

function escapeAttr(value) {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function buildRouteHtml(baseHtml, { route, title, description }) {
  const canonicalUrl = `${BASE_URL}${route}`;
  const safeTitle = escapeAttr(title);
  const safeDesc = escapeAttr(description);

  return baseHtml
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`)
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
      `<meta name="description" content="${safeDesc}" />`,
    )
    .replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${canonicalUrl}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:description" content="${safeDesc}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
      `<meta property="og:url" content="${canonicalUrl}" />`,
    )
    .replace(
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:title" content="${safeTitle}" />`,
    )
    .replace(
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
      `<meta name="twitter:description" content="${safeDesc}" />`,
    );
}

if (!fs.existsSync(INDEX_HTML_PATH)) {
  console.error(`Missing build output: ${INDEX_HTML_PATH}`);
  process.exit(1);
}

const baseHtml = fs.readFileSync(INDEX_HTML_PATH, 'utf8');

for (const entry of ROUTES) {
  const targetPath = path.join(DIST_DIR, entry.outFile);
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const html = buildRouteHtml(baseHtml, entry);
  fs.writeFileSync(targetPath, html, 'utf8');
  console.log(`[route-shells] generated ${entry.outFile} -> ${BASE_URL}${entry.route}`);
}
