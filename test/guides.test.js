const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');

function words(text) {
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function guideProse(file) {
  const html = fs.readFileSync(file, 'utf8');
  const article = html.match(/<article[\s\S]*?<\/article>/)[0];
  return words(article.replace(/<section class="sources"[\s\S]*<\/section>/, ''));
}

test('local guides are linked, sourced, and in the requested length', () => {
  const guides = [
    ['freeze.html', 'Protecting your plants from a Central Florida freeze', '/?ask=freeze', 600, 900],
    ['lawns.html', 'Best lawn grasses for sandy Ocala soil', '/?ask=lawn', 600, 1100],
    ['fall-vegetables.html', 'Fall and winter vegetables for Marion County', '/?ask=fall-vegetables', 600, 900],
  ];
  const sitemap = fs.readFileSync('sitemap.xml', 'utf8');
  const home = fs.readFileSync('index.html', 'utf8');
  const banned = /\b(seafood|shrimp|oyster|lobster|scallop|tuna|salmon)\b/i;

  for (const [file, title, ask, minWords, maxWords] of guides) {
    const html = fs.readFileSync(file, 'utf8');
    const count = guideProse(file).length;
    assert.ok(count >= minWords && count <= maxWords, `${file} has ${count} words`);
    assert.match(html, new RegExp(`<title>${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\| Shaley Gardens</title>`));
    assert.match(html, /name="description"/);
    assert.match(html, /Ask Shaley about this/);
    assert.match(html, new RegExp(ask.replace('?', '\\?')));
    assert.match(html, /ask\.ifas\.ufl\.edu|gardeningsolutions\.ifas\.ufl\.edu/);
    assert.match(html, /class="sources"/);
    assert.match(home, new RegExp(file.replace('.', '\\.')));
    assert.match(sitemap, new RegExp(`https://www.shaleygardens.com/${file}`));
    assert.equal(banned.test(html), false);
  }

  assert.match(fs.readFileSync('lawns.html', 'utf8'), /6\.8\.14/);
  assert.match(fs.readFileSync('lawns.html', 'utf8'), /0\.7 pounds of readily available nitrogen/);
  const fall = fs.readFileSync('fall-vegetables.html', 'utf8');
  assert.match(fall, /Sweet peas are an ornamental, not a vegetable/);
  assert.equal(/and sweet peas/.test(fall), false);

  const chat = fs.readFileSync('js/chat.js', 'utf8');
  assert.match(chat, /linkedQuestions/);
  assert.match(chat, /ask=freeze|freeze:/);
  assert.match(fs.readFileSync('calendar.html', 'utf8'), /freeze\.html/);
  assert.match(fs.readFileSync('privacy.html', 'utf8'), /fall-vegetables\.html/);
});

test('the November newsletter is marked sent and raw drafts stay off the site', () => {
  const { splitFrontmatter } = require('../lib/newsletter');
  const draft = fs.readFileSync('newsletter/2026-11-november.md', 'utf8');
  const { meta, body } = splitFrontmatter(draft);
  const prose = body.trim().replace(/^#.*\n+/, '').replace(/^Draft only\..*\n+/, '');
  const count = words(prose).length;
  assert.equal(meta.sent, 'true');
  assert.match(body, /# November in your Central Florida garden/);
  assert.ok(count >= 400 && count <= 600, `newsletter has ${count} words`);
  assert.match(draft, /freeze\.html/);
  assert.match(draft, /lawns\.html/);
  assert.match(draft, /fall-vegetables\.html/);
  assert.match(draft, /calendar\.html/);
  assert.equal(/do not send/i.test(draft), false);
  assert.equal(/nothing in this draft has been sent/i.test(draft), false);
  assert.equal(/\b(seafood|shrimp|oyster|lobster|scallop|tuna|salmon)\b/i.test(draft), false);
  const pages = ['index.html', 'calendar.html', 'privacy.html', 'freeze.html', 'lawns.html', 'fall-vegetables.html', 'guides/index.html', 'sitemap.xml', 'robots.txt']
    .map((file) => fs.readFileSync(file, 'utf8'))
    .join('\n');
  assert.equal(pages.includes('newsletter/'), false);
  assert.match(fs.readFileSync('.vercelignore', 'utf8'), /^newsletter\s*$/m);
});

test('the November planting guide is a one-page PDF and stays listed', () => {
  const guides = fs.readFileSync('guides/index.html', 'utf8');
  const pdf = fs.readFileSync('guides/2026-11-planting-guide.pdf');
  const pdfText = pdf.toString('latin1');
  assert.equal(fs.existsSync('public'), false);
  assert.match(guides, /href="\/guides" aria-current="page"/);
  assert.match(guides, /href="\/guides\/2026-11-planting-guide\.pdf"/);
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.equal((pdfText.match(/\/Type\s*\/Page(?!s)/g) || []).length, 1);
  assert.match(pdfText, /\/MediaBox\s*\[\s*0\s+0\s+612\s+792\s*\]/);
  assert.equal(/\b(seafood|shrimp|oyster|lobster|scallop|tuna|salmon)\b/i.test(guides), false);
});

test('the December planting guide is a one-page PDF and is listed newest first', () => {
  const home = fs.readFileSync('index.html', 'utf8');
  const guides = fs.readFileSync('guides/index.html', 'utf8');
  const pages = fs.readFileSync('lib/newsletter-pages.js', 'utf8');
  const archive = fs.readFileSync('newsletters/index.html', 'utf8');
  const welcome = fs.readFileSync('lib/newsletter.js', 'utf8');
  const historical = fs.readFileSync('newsletters/2026-11-november/index.html', 'utf8');
  const pdf = fs.readFileSync('guides/2026-12-planting-guide.pdf');
  const pdfText = pdf.toString('latin1');
  assert.equal(fs.existsSync('public'), false);
  assert.match(home, /Free download: December planting guide \(PDF\)/);
  assert.match(home, /href="\/guides\/2026-12-planting-guide\.pdf"/);
  assert.equal(/2026-11-planting-guide\.pdf/.test(home), false);
  assert.match(guides, /href="\/guides" aria-current="page"/);
  assert.match(guides, /href="\/guides\/2026-12-planting-guide\.pdf"/);
  assert.ok(
    guides.indexOf('/guides/2026-12-planting-guide.pdf') < guides.indexOf('/guides/2026-11-planting-guide.pdf'),
    'December is listed above November',
  );
  assert.match(pages, /Free download: December planting guide \(PDF\)/);
  assert.match(pages, /href="\/guides\/2026-12-planting-guide\.pdf"/);
  assert.match(archive, /Free download: December planting guide \(PDF\)/);
  assert.match(archive, /href="\/guides\/2026-12-planting-guide\.pdf"/);
  assert.match(welcome, /December planting guide \(PDF\)/);
  assert.match(welcome, /https:\/\/shaleygardens\.com\/guides\/2026-12-planting-guide\.pdf/);
  assert.equal(/2026-11-planting-guide\.pdf/.test(welcome), false);
  assert.match(historical, /Free download: November planting guide \(PDF\)/);
  assert.match(historical, /href="\/guides\/2026-11-planting-guide\.pdf"/);
  assert.equal(/2026-12-planting-guide\.pdf/.test(historical), false);
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.equal((pdfText.match(/\/Type\s*\/Page(?!s)/g) || []).length, 1);
  assert.match(pdfText, /\/MediaBox\s*\[\s*0\s+0\s+612\s+792\s*\]/);
  assert.equal(/\b(seafood|shrimp|oyster|lobster|scallop|tuna|salmon)\b/i.test(guides), false);
});
