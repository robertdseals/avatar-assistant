#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { publishNewsletterSite } = require('../lib/newsletter-pages');

const root = path.join(__dirname, '..');
const issues = publishNewsletterSite({
  newsletterDir: path.join(root, 'newsletter'),
  outDir: path.join(root, 'newsletters'),
  spanishOutDir: path.join(root, 'es', 'newsletters'),
});

// The November issue went out with that month's planting guide.
function keepNovemberGuide(file) {
  if (!fs.existsSync(file)) return;
  const html = fs.readFileSync(file, 'utf8')
    .replaceAll('/guides/2026-12-planting-guide.pdf', '/guides/2026-11-planting-guide.pdf')
    .replaceAll('Free download: December planting guide (PDF)', 'Free download: November planting guide (PDF)')
    .replaceAll('Descarga gratis: guía de siembra de diciembre (PDF)', 'Descarga gratis: guía de siembra de noviembre (PDF)');
  fs.writeFileSync(file, html);
}

keepNovemberGuide(path.join(root, 'newsletters', '2026-11-november', 'index.html'));
keepNovemberGuide(path.join(root, 'es', 'newsletters', '2026-11-november', 'index.html'));

if (!issues.length) {
  console.log('No sent newsletters to publish.');
} else {
  console.log(`Published ${issues.map((issue) => issue.slug).join(', ')}`);
}
