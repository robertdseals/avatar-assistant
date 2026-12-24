const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { signupMeta } = require('../lib/newsletter');

const root = path.join(__dirname, '..');

function read(rel) {
  return fs.readFileSync(path.join(root, rel), 'utf8');
}

test('planner is hosted under /planner with scoped PWA files', () => {
  const html = read('planner/index.html');
  const manifest = JSON.parse(read('planner/manifest.webmanifest'));
  const sw = read('planner/sw.js');
  const app = read('planner/app.js');
  const sitemap = read('sitemap.xml');
  const vercel = JSON.parse(read('vercel.json'));

  assert.match(html, /<title>Free Ocala garden planner \| Florida planting calendar app \| Shaley Gardens<\/title>/);
  assert.match(html, /name="description" content="Free Ocala garden planner and Florida planting calendar app/);
  assert.match(html, /rel="canonical" href="https:\/\/www\.shaleygardens\.com\/planner\/"/);
  assert.match(html, /property="og:url" content="https:\/\/www\.shaleygardens\.com\/planner\/"/);
  assert.match(html, /property="og:title"/);
  assert.match(html, /src="\/_vercel\/insights\/script\.js"/);
  assert.match(html, /href="\/">by Shaley Gardens</);
  assert.match(html, /rel="manifest" href="\.\/manifest\.webmanifest"/);

  assert.equal(manifest.start_url, '/planner/');
  assert.equal(manifest.scope, '/planner/');
  assert.equal(manifest.display, 'standalone');

  assert.match(sw, /PLANNER_PREFIX = '\/planner\/'/);
  assert.match(sw, /url\.pathname\.startsWith\(PLANNER_PREFIX\)/);
  assert.match(sw, /shaley-planner-v1/);
  assert.equal(sw.includes("cache.addAll"), true);
  assert.match(app, /register\('\/planner\/sw\.js', \{ scope: '\/planner\/'/);

  assert.match(sitemap, /https:\/\/www\.shaleygardens\.com\/planner\//);
  assert.equal(vercel.redirects[0].source, '/planner');
  assert.equal(vercel.redirects[0].destination, '/planner/');
  assert.equal(vercel.headers[0].headers[1].value, '/planner/');
});

test('first-time planner defaults match the Ocala frost-dates guide', () => {
  const app = read('planner/app.js');
  const frost = read('ocala-frost-dates.html');
  const zones = read('planner/data/zones.js');
  assert.match(frost, /Ocala is USDA Zone 9a/);
  assert.match(frost, /December 12/);
  assert.match(frost, /February 25/);
  assert.match(app, /locationName: 'Ocala, FL'/);
  assert.match(app, /zone: '9a'/);
  assert.match(app, /lastFrost: '02-25'/);
  assert.match(app, /firstFrost: '12-12'/);
  assert.match(app, /zip: '34471'/);
  assert.match(app, /parsed\.settings \|\| \{\}/);
  assert.match(zones, /lastFrost: '02-25'/);
  assert.match(zones, /firstFrost: '12-12'/);
  assert.match(zones, /34470/);
});

test('planner guide links point only at pages that exist', () => {
  const shaley = read('planner/shaley.js');
  const hrefs = [...shaley.matchAll(/href: '(\/[^']+)'/g)].map((match) => match[1]);
  assert.ok(hrefs.length >= 6);
  for (const href of hrefs) {
    const rel = href === '/' ? 'index.html' : href.replace(/^\//, '').replace(/\/$/, '/index.html');
    const file = href.endsWith('.html') || href === '/'
      ? path.join(root, href === '/' ? 'index.html' : href.slice(1))
      : path.join(root, href.slice(1), 'index.html');
    assert.equal(fs.existsSync(file), true, href);
    assert.equal(rel.length > 0, true);
  }
  assert.equal(shaley.includes('fig'), false);
  assert.equal(shaley.includes('nematode'), false);
  assert.match(shaley, /\/calendar\.html/);
  assert.match(shaley, /\/ocala-frost-dates\.html/);
  assert.match(shaley, /\/freeze\.html/);
  assert.match(shaley, /\/lawns\.html/);
  assert.match(shaley, /\/fall-vegetables\.html/);
  assert.match(shaley, /\/ocala-january-planting-guide\.html/);
});

test('homepage and guides navigation link to the planner in both languages', () => {
  assert.match(read('index.html'), /href="\/planner\/">Garden planner</);
  assert.match(read('guides/index.html'), /href="\/planner\/">Garden planner</);
  assert.match(read('es/index.html'), /href="\/planner\/">Planificador</);
  assert.match(read('es/guides/index.html'), /href="\/planner\/">Planificador</);
});

test('every site nav links to the planner and magazine in both languages', () => {
  const files = [];
  function walk(dir) {
    for (const name of fs.readdirSync(dir)) {
      if (name === 'newsletter' || name === 'node_modules' || name === 'test' || name === 'planner') continue;
      const full = path.join(dir, name);
      if (fs.statSync(full).isDirectory()) walk(full);
      else if (name.endsWith('.html')) files.push(full);
    }
  }
  walk(root);
  assert.ok(files.length >= 20);
  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    const rel = path.relative(root, file);
    const nav = html.match(/<nav class="nav"[\s\S]*?<\/nav>/);
    assert.ok(nav, rel);
    const spanish = rel === 'es' || rel.startsWith(`es${path.sep}`);
    if (spanish) {
      assert.match(nav[0], /href="\/planner\/">Planificador</, rel);
      assert.match(nav[0], /href="\/es\/magazine\.html"/, rel);
    } else {
      assert.match(nav[0], /href="\/planner\/">Garden planner</, rel);
      assert.match(nav[0], /href="\/magazine\.html"/, rel);
    }
  }
  assert.match(read('lib/newsletter-pages.js'), /\['\/planner\/', 'Garden planner'\]/);
  assert.match(read('lib/newsletter-pages.js'), /\['\/magazine\.html', 'Magazine'\]/);
  assert.match(read('lib/newsletter-pages.js'), /\['\/planner\/', 'Planificador'\]/);
  assert.match(read('lib/newsletter-pages.js'), /\['\/es\/magazine\.html', 'Revista'\]/);
});

test('homepages feature the seed planner and winter magazine above the signup', () => {
  const home = read('index.html');
  const spanish = read('es/index.html');
  assert.match(home, /class="home-features"/);
  assert.match(home, /Free Seed Planner app/);
  assert.match(home, /href="\/planner\/"/);
  assert.match(home, /Growing in Central Florida, Winter 2026-27 magazine/);
  assert.match(home, /href="\/magazine\.html"/);
  assert.match(home, /src="\/magazine\/winter-2026-27-cover\.jpg"/);
  assert.match(home, /href="\/magazine\/growing-in-central-florida-winter-2026-27\.pdf"/);
  assert.match(home, /Download PDF/);
  assert.ok(home.indexOf('class="home-features"') < home.indexOf('id="signupForm"'));
  assert.ok(home.indexOf('class="home-features"') < home.indexOf('class="nav"'));
  assert.match(spanish, /class="home-features"/);
  assert.match(spanish, /App gratuita del planificador de semillas/);
  assert.match(spanish, /href="\/planner\/"/);
  assert.match(spanish, /href="\/es\/magazine\.html"/);
  assert.match(spanish, /src="\/magazine\/winter-2026-27-cover\.jpg"/);
  assert.match(spanish, /href="\/magazine\/growing-in-central-florida-winter-2026-27\.pdf"/);
  assert.match(spanish, /Descargar PDF/);
  assert.ok(spanish.indexOf('class="home-features"') < spanish.indexOf('id="signupForm"'));
  assert.ok(spanish.indexOf('class="home-features"') < spanish.indexOf('class="nav"'));
  assert.equal(fs.existsSync(path.join(root, 'magazine/winter-2026-27-cover.jpg')), true);
  assert.match(home, /<body class="page-home">/);
  assert.match(spanish, /<body class="page-home">/);
  assert.match(read('css/garden.css'), /\.home-features \{/);
  assert.match(read('css/garden.css'), /\.home-feature-grid \{/);
  assert.match(read('css/garden.css'), /\.page-home \.site-logo \{/);
});

test('planner signup uses the existing subscribe payload and stays dismissible', () => {
  const shaley = read('planner/shaley.js');
  assert.match(shaley, /Get monthly Ocala planting reminders/);
  assert.match(shaley, /fetch\('\/api\/subscribe'/);
  assert.match(shaley, /page: '\/planner\/'/);
  assert.match(shaley, /utm_campaign: utmValue\('utm_campaign'\)/);
  assert.match(shaley, /shaley_planner_signup_v1/);
  assert.match(shaley, /You are offline/);
  const meta = signupMeta({
    page: '/planner/',
    utm_source: 'planner',
    utm_medium: 'app',
    utm_campaign: 'growth90',
  });
  assert.equal(meta.page, '/planner/');
  assert.equal(meta.utm_source, 'planner');
  assert.equal(meta.utm_medium, 'app');
  assert.equal(meta.utm_campaign, 'growth90');
});

test('Ocala ZIP lookup returns Zone 9a frost dates from the guide', () => {
  const context = { window: {} };
  vm.createContext(context);
  vm.runInContext(read('planner/data/zones.js'), context);
  const ocala = context.window.estimateZoneFromZip('34471');
  assert.equal(ocala.zone, '9a');
  assert.equal(ocala.region, 'Ocala, FL');
  assert.equal(ocala.lastFrost, '02-25');
  assert.equal(ocala.firstFrost, '12-12');
  const portland = context.window.estimateZoneFromZip('97205');
  assert.equal(portland.zone, '8b');
});
