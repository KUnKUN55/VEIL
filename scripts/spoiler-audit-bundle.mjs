/**
 * VEIL — Production Build Spoiler & Client-Isolation Audit (Section 4 & 9)
 * Proves that the eagerly loaded Online browser bundle (index.html + main/vendor chunks)
 * contains ZERO Hidden Truth, ZERO culprit IDs, ZERO reconciliation notes,
 * ZERO unrevealed character secrets, and ZERO spoiler artwork filenames.
 */
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'apps/web/dist');
const indexHtmlPath = path.join(distDir, 'index.html');

if (!fs.existsSync(indexHtmlPath)) {
  console.error('dist/index.html not found — run `npm run build` first.');
  process.exit(1);
}

const html = fs.readFileSync(indexHtmlPath, 'utf8');
const findings = [];

// 1. Ensure offline local-vault chunk is NOT eagerly loaded or modulepreloaded in index.html
if (html.includes('local-offline-vault')) {
  findings.push('index.html eagerly loads or modulepreloads local-offline-vault chunk!');
}

// 2. Collect all eagerly referenced JS assets in index.html
const assetMatches = [...html.matchAll(/\/assets\/([A-Za-z0-9._-]+\.js)/g)].map(
  (m) => m[1]
);
const eagerFiles = ['index.html', ...assetMatches.map((a) => path.join('assets', a))];

const FORBIDDEN_ONLINE_BUNDLE_STRINGS = [
  'culpritCharacterId',
  'reconciliationNotes',
  'isUnconsciousCulprit',
  'fullExplanation',
  'er-archivist',
  'sm-accountant',
  'ln-tl-1',
  'VERIFIED_ACCIDENT_MECHANISM',
  'VERIFIED_UNCONSCIOUS_MECHANISM',
  'SHATTERED_WEKIN_ALIBI',
  'คุณคือฆาตกรตัวจริง',
  'นิรันดร์คือผู้ก่อเหตุที่ไม่รู้ตัว',
  'ไม่มีฆาตกร ไม่มีแผนลอบสังหาร',
  'scenario-last-night',
  'scenario-empty-room',
  'scenario-dont-answer',
  'scenario-house-remembers',
  'scenario-seven-minutes',
];

for (const rel of eagerFiles) {
  const full = path.join(distDir, rel);
  const text = fs.readFileSync(full, 'utf8');
  for (const term of FORBIDDEN_ONLINE_BUNDLE_STRINGS) {
    if (text.includes(term)) {
      findings.push(`Eager Online bundle "${rel}" leaked forbidden Hidden Truth string: "${term}"`);
    }
  }
}

// 3. Audit artwork filenames in dist/artwork/
const artworkDir = path.join(distDir, 'artwork');
if (fs.existsSync(artworkDir)) {
  const artFiles = fs.readdirSync(artworkDir);
  for (const f of artFiles) {
    if (/murder|killer|accident|supernatural|unconscious|scenario-|last-night|empty-room/i.test(f)) {
      findings.push(`Artwork filename "${f}" is not spoiler-neutral`);
    }
  }
}

if (findings.length > 0) {
  console.error('SPOILER AUDIT FAILED:');
  for (const f of findings) console.error('  ✗', f);
  process.exit(1);
}

console.log('✓ Production Bundle Spoiler Audit PASSED:');
console.log('  • Audited eager Online files:', eagerFiles.join(', '));
console.log('  • Hidden Truth / Culprits / Secrets in eager Online bundle: 0');
console.log('  • Offline local-offline-vault chunk strictly lazy-loaded (not in index.html)');
console.log('  • Artwork filenames neutral & spoiler-free');
