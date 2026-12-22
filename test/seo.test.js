const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const ORIGIN = 'https://www.shaleygardens.com';

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    if (name === 'newsletter' || name === 'node_modules' || name === 'test' || name === 'planner') continue;
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, files);
    else if (name.endsWith('.html')) files.push(full);
  }
  return files;
}

function headOf(html) {
  return html.slice(0, html.indexOf('</head>'));
}

function words(text) {
  return text
    .replace(/<[^>]+>/g, ' ')
    .replace(/&[a-z#0-9]+;/gi, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

const ARTICLES = [
  'freeze.html',
  'lawns.html',
  'fall-vegetables.html',
  'news.html',
  'guides/index.html',
  'ocala-frost-dates.html',
  'ocala-january-planting-guide.html',
  'es/freeze.html',
  'es/lawns.html',
  'es/fall-vegetables.html',
  'es/news.html',
  'es/guides/index.html',
  'es/ocala-frost-dates.html',
  'es/ocala-january-planting-guide.html',
  'newsletters/2026-11-november/index.html',
  'newsletters/2026-12-december/index.html',
  'es/newsletters/2026-11-november/index.html',
  'es/newsletters/2026-12-december/index.html',
];

test('canonical, social, and twitter tags use the www host', () => {
  const files = walk(root);
  assert.ok(files.length >= 20);
  const robots = fs.readFileSync(path.join(root, 'robots.txt'), 'utf8');
  const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');
  assert.match(robots, /Sitemap: https:\/\/www\.shaleygardens\.com\/sitemap\.xml/);
  assert.equal(robots.includes('https://shaleygardens.com'), false);
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.ok(locs.length >= 20);
  for (const loc of locs) {
    assert.match(loc, /^https:\/\/www\.shaleygardens\.com\//, loc);
  }
  for (const loc of [
    '/planner/',
    '/ocala-frost-dates.html',
    '/ocala-january-planting-guide.html',
    '/es/ocala-frost-dates.html',
    '/es/ocala-january-planting-guide.html',
  ]) {
    assert.ok(locs.includes(`${ORIGIN}${loc}`), loc);
  }

  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    const rel = path.relative(root, file);
    const head = headOf(html);
    assert.equal(head.includes('https://shaleygardens.com'), false, rel);
    const canonical = (head.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
    const ogUrl = (head.match(/<meta property="og:url" content="([^"]+)"/) || [])[1];
    assert.equal(canonical, ogUrl, rel);
    assert.match(canonical, /^https:\/\/www\.shaleygardens\.com\//, rel);
    for (const lang of ['en', 'es', 'x-default']) {
      assert.match(head, new RegExp(`rel="alternate" hreflang="${lang}" href="https://www\\.shaleygardens\\.com/`), rel);
    }
    assert.match(head, /name="twitter:card" content="summary_large_image"/, rel);
    assert.match(head, /name="twitter:title"/, rel);
    assert.match(head, /name="twitter:description"/, rel);
    assert.match(head, /name="twitter:image" content="https:\/\/www\.shaleygardens\.com\/assets\/shaley\.jpg"/, rel);
    assert.equal((html.match(/id="signupForm"/g) || []).length, 1, rel);
    const signupAt = html.indexOf('id="signupForm"');
    const contentAt = html.search(/<(article|main)\b/);
    assert.ok(signupAt > 0 && contentAt > signupAt, rel);
    if (rel === 'es' || rel.startsWith(`es${path.sep}`)) {
      assert.match(html, /alertas de heladas/, rel);
    } else {
      assert.match(html, /freeze alerts/, rel);
    }
  }
});

test('homepages publish organization data and guides publish articles', () => {
  for (const file of ['index.html', 'es/index.html']) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const types = data['@graph'].map((node) => node['@type']);
    assert.deepEqual(types, ['Organization', 'WebSite']);
    assert.equal(data['@graph'][0].name, 'Shaley Gardens');
    assert.match(data['@graph'][0].url, /^https:\/\/www\.shaleygardens\.com\/$/);
    assert.match(data['@graph'][1].url, /^https:\/\/www\.shaleygardens\.com\//);
  }

  for (const file of ARTICLES) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    const types = data['@graph'].map((node) => node['@type']);
    assert.deepEqual(types, ['Article', 'BreadcrumbList'], file);
    assert.match(data['@graph'][0].mainEntityOfPage, /^https:\/\/www\.shaleygardens\.com\//, file);
    assert.equal(data['@graph'][1].itemListElement[0].item.startsWith(ORIGIN), true, file);
  }

  const archive = JSON.parse(
    fs.readFileSync(path.join(root, 'newsletters/index.html'), 'utf8')
      .match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1],
  );
  assert.deepEqual(archive['@graph'].map((node) => node['@type']), ['BreadcrumbList']);
});

test('the new Ocala guides are linked in both languages', () => {
  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const spanishHome = fs.readFileSync(path.join(root, 'es/index.html'), 'utf8');
  const guides = fs.readFileSync(path.join(root, 'guides/index.html'), 'utf8');
  const spanishGuides = fs.readFileSync(path.join(root, 'es/guides/index.html'), 'utf8');
  const calendar = fs.readFileSync(path.join(root, 'calendar.html'), 'utf8');
  assert.match(home, /href="\/ocala-frost-dates\.html"/);
  assert.match(home, /href="\/ocala-january-planting-guide\.html"/);
  assert.match(spanishHome, /href="\/es\/ocala-frost-dates\.html"/);
  assert.match(spanishHome, /href="\/es\/ocala-january-planting-guide\.html"/);
  assert.match(guides, /href="\/ocala-frost-dates\.html"/);
  assert.match(guides, /href="\/ocala-january-planting-guide\.html"/);
  assert.match(spanishGuides, /href="\/es\/ocala-frost-dates\.html"/);
  assert.match(spanishGuides, /href="\/es\/ocala-january-planting-guide\.html"/);
  assert.match(calendar, /href="\/ocala-january-planting-guide\.html"/);

  const pairs = [
    ['ocala-frost-dates.html', 'Ocala and Marion County frost dates', '/?ask=frost-dates', 'December 12', 'February 25'],
    ['es/ocala-frost-dates.html', 'Fechas de helada en Ocala y el condado de Marion', '/es/?ask=frost-dates', '12 de diciembre', '25 de febrero'],
    ['ocala-january-planting-guide.html', 'What to plant in Ocala in January', '/?ask=january', 'English peas', 'Do not fertilize the lawn in January'],
    ['es/ocala-january-planting-guide.html', 'Qué sembrar en Ocala en enero', '/es/?ask=january', 'guisantes ingleses', 'No abone el césped en enero'],
  ];
  for (const [file, title, ask, first, second] of pairs) {
    const html = fs.readFileSync(path.join(root, file), 'utf8');
    const article = html.match(/<article[\s\S]*?<\/article>/)[0];
    const count = words(article.replace(/<section class="sources"[\s\S]*<\/section>/, '')).length;
    assert.ok(count >= 600, `${file} has ${count} words`);
    assert.match(html, new RegExp(`<title>${title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\| Shaley Gardens</title>`));
    assert.match(html, new RegExp(`href="${ask.replace('?', '\\?')}"`));
    assert.match(html, /class="sources"/);
    assert.match(html, /ask\.ifas\.ufl\.edu|gardeningsolutions\.ifas\.ufl\.edu/);
    assert.match(article, new RegExp(first.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.match(article, new RegExp(second.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.equal(/\b(seafood|shrimp|oyster|lobster|scallop|tuna|salmon)\b/i.test(html), false);
  }

  const signup = fs.readFileSync(path.join(root, 'js/signup.js'), 'utf8');
  assert.match(signup, /utm_source/);
  assert.match(signup, /utm_medium/);
  assert.match(signup, /utm_campaign/);
  assert.match(signup, /pathname/);
});
