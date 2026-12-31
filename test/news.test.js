const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  parseNewsPosts,
  safeNewsUrl,
  renderLatestNewsHtml,
  renderNewsFeedHtml,
} = require('../js/news');

const root = path.join(__dirname, '..');

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    if (name === 'newsletter' || name === 'node_modules' || name === 'test' || name === 'planner') continue;
    const full = path.join(dir, name);
    if (fs.statSync(full).isDirectory()) walk(full, files);
    else if (name.endsWith('.html')) files.push(full);
  }
  return files;
}

test('news posts parse and include the required fields', () => {
  const raw = fs.readFileSync(path.join(root, 'news/posts.json'), 'utf8');
  const parsed = parseNewsPosts(JSON.parse(raw));
  assert.deepEqual(parsed.errors, []);
  assert.ok(parsed.posts.length >= 1);
  const ids = new Set();
  for (const post of parsed.posts) {
    assert.equal(ids.has(post.id), false);
    ids.add(post.id);
    for (const field of ['id', 'date', 'category', 'title', 'summary', 'body']) {
      assert.equal(typeof post[field], 'string');
      assert.ok(post[field].trim(), field);
    }
    assert.match(post.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.equal(typeof post.source.name, 'string');
    assert.ok(post.source.name.trim());
    assert.equal(safeNewsUrl(post.source.url), post.source.url);
    assert.equal(typeof post.es.title, 'string');
    assert.equal(typeof post.es.summary, 'string');
    assert.equal(typeof post.es.body, 'string');
    assert.ok(post.es.title.trim());
    assert.ok(post.es.summary.trim());
    assert.ok(post.es.body.trim());
  }

  const seed = parsed.posts.find((post) => post.id === '2026-12-17-frost-advisory');
  assert.ok(seed);
  assert.equal(seed.date, '2026-12-17');
  assert.equal(seed.category, 'frost');
  for (const phrase of [
    'Temperatures as low as 34 will result in frost formation.',
    'Frost Advisory issued December 16 at 1:21PM EST until December 17 at 9:00AM EST by NWS Jacksonville FL',
    'Patchy frost before 8am, then a chance of rain showers between 11am and 2pm. Mostly cloudy, with a high near 61.',
    'Low around 41',
    'low around 39',
    'FLZ240',
    'FLC083',
    '/freeze.html',
  ]) {
    assert.ok(seed.body.includes(phrase), phrase);
  }
  for (const phrase of ['34', '61', '41', '39', 'FLZ240', 'FLC083', '/es/freeze.html']) {
    assert.ok(seed.es.body.includes(phrase), phrase);
  }

  const freezeNight = parsed.posts.find((post) => post.id === '2026-12-24-ocala-christmas-night-freeze-32');
  assert.ok(freezeNight);
  assert.equal(freezeNight.date, '2026-12-24');
  assert.equal(freezeNight.title, 'Christmas night freeze: Ocala low near 32°F Friday');
  for (const phrase of [
    'Low around 35',
    'Chance of precipitation is 100%',
    'Low around 32',
    'Wind chill values as low as 29',
    '/freeze.html',
  ]) {
    assert.ok(freezeNight.body.includes(phrase), phrase);
  }
  for (const phrase of ['32', '35', '29', '/es/freeze.html']) {
    assert.ok(freezeNight.es.body.includes(phrase), phrase);
  }

  const patchyFrost = parsed.posts.find((post) => post.id === '2026-12-29-ocala-patchy-frost-35');
  assert.ok(patchyFrost);
  assert.equal(patchyFrost.date, '2026-12-29');
  assert.equal(patchyFrost.title, 'Ocala forecast: patchy frost and a low around 35°F Tuesday night');
  for (const phrase of [
    'Mostly Clear then Patchy Frost',
    'Patchy frost after 5am. Mostly clear. Low around 35, with temperatures rising to around 37 overnight. Northwest wind around 3 mph.',
    '35°F at 6:00 a.m. and 7:00 a.m. ET on Wednesday, December 30',
    'Patchy Frost',
    '/freeze.html',
  ]) {
    assert.ok(patchyFrost.body.includes(phrase), phrase);
  }
  for (const phrase of ['35', '37', '6:00', '7:00', '/es/freeze.html']) {
    assert.ok(patchyFrost.es.body.includes(phrase), phrase);
  }

  const frostAdvisory = parsed.posts.find((post) => post.id === '2026-12-29-frost-advisory-33');
  assert.ok(frostAdvisory);
  assert.equal(frostAdvisory.date, '2026-12-29');
  assert.equal(frostAdvisory.category, 'frost');
  assert.equal(frostAdvisory.title, 'NWS Frost Advisory for Marion County: Ocala low around 34°F Tuesday night');
  for (const phrase of [
    'Frost Advisory on December 29, 2026 at 12:51 AM EST',
    '1:00 AM to 8:00 AM EST Wednesday, December 30',
    'Eastern Marion, Central Marion, and Western Marion',
    'Temperatures as low as 33 will result in frost formation.',
    'Frost Advisory issued December 29 at 12:51AM EST until December 30 at 8:00AM EST by NWS Jacksonville FL',
    'Areas of frost after 1am. Mostly clear, with a low around 34. Northwest wind around 3 mph.',
    'Areas of frost after 10pm. Mostly clear. Low around 34, with temperatures rising to around 35 overnight. North wind around 5 mph.',
    'earlier December 29 note said no frost advisory was active',
    '/freeze.html',
  ]) {
    assert.ok(frostAdvisory.body.includes(phrase), phrase);
  }
  for (const phrase of ['33', '34', '12:51', '/es/freeze.html']) {
    assert.ok(frostAdvisory.es.body.includes(phrase), phrase);
  }

  const thursdayFrost = parsed.posts.find((post) => post.id === '2026-12-30-frost-advisory-33');
  assert.ok(thursdayFrost);
  assert.equal(thursdayFrost.date, '2026-12-30');
  assert.equal(thursdayFrost.category, 'frost');
  assert.equal(thursdayFrost.title, 'NWS Frost Advisory for Marion County: Ocala low around 33°F Wednesday night');
  for (const phrase of [
    'Frost Advisory on December 30, 2026 at 12:54 AM EST',
    '1:00 AM to 8:00 AM EST Thursday, December 31',
    'Western Putnam, Central Marion, and Western Marion',
    'Temperatures as low as 33 will result in frost formation.',
    'Frost could harm sensitive outdoor vegetation. Sensitive outdoor plants may be killed if left uncovered.',
    'Take steps now to protect tender plants from the cold.',
    'areas of frost after 10 PM, partly cloudy, a low around 33, with temperatures rising to around 35 overnight, and a north wind of 0 to 3 mph',
    'second frost night in a row',
    '/freeze.html',
  ]) {
    assert.ok(thursdayFrost.body.includes(phrase), phrase);
  }
  for (const phrase of ['33', '35', '12:54', '/es/freeze.html']) {
    assert.ok(thursdayFrost.es.body.includes(phrase), phrase);
  }

  const saturdayFrost = parsed.posts.find((post) => post.id === '2026-12-31-ocala-patchy-frost-35');
  assert.ok(saturdayFrost);
  assert.equal(saturdayFrost.date, '2026-12-31');
  assert.equal(saturdayFrost.category, 'weather');
  assert.equal(saturdayFrost.title, 'Patchy frost possible in Ocala early Saturday, low around 35°F');
  for (const phrase of [
    'Clear then Patchy Frost',
    'Patchy frost after 5am. Clear. Low around 35, with temperatures rising to around 36 overnight. North wind around 2 mph.',
    '36°F at 5 a.m., 35°F at 6 a.m., and 36°F at 7 a.m. ET on Saturday, January 2',
    'Patchy Frost',
    'no NWS frost advisory',
    'tropicals, young citrus, and lettuce',
    'Do not let plastic touch the leaves',
    '/freeze.html',
  ]) {
    assert.ok(saturdayFrost.body.includes(phrase), phrase);
  }
  assert.equal(/frost advisory for/i.test(saturdayFrost.title), false);
  for (const phrase of ['35', '36', '5 a.m.', '6 a.m.', '7 a.m.', '/es/freeze.html']) {
    assert.ok(saturdayFrost.es.body.includes(phrase), phrase);
  }

  const freezeWarning = parsed.posts.find((post) => post.id === '2026-12-25-freeze-warning');
  assert.ok(freezeWarning);
  assert.equal(freezeWarning.date, '2026-12-25');
  assert.equal(freezeWarning.category, 'freeze');
  assert.equal(freezeWarning.title, 'NWS Freeze Warning for Marion County tonight: Ocala low near 32°F');
  for (const phrase of [
    'Freeze Warning on December 25, 2026 at 11:54 AM EST',
    '10:00 PM EST December 25 until 9:00 AM EST December 26',
    'Eastern Marion, Central Marion, and Western Marion',
    'sub-freezing temperatures as low as 25',
    'Take steps now to protect tender plants from the cold.',
    'widespread frost after 11pm',
    'low around 32',
    'temperatures rising to around 33 overnight',
    'wind chill as low as 29',
    'north wind 1 to 5 mph',
    'December 24 note said no active alerts were listed',
    '/freeze.html',
  ]) {
    assert.ok(freezeWarning.body.includes(phrase), phrase);
  }
  assert.equal(freezeWarning.body.includes('Ocala') && /Ocala.{0,40}25/.test(freezeWarning.body), false);
  for (const phrase of ['32', '25', '29', '11:54', '/es/freeze.html']) {
    assert.ok(freezeWarning.es.body.includes(phrase), phrase);
  }

  const latest = renderLatestNewsHtml(parsed.posts, 'en', 3);
  const feed = renderNewsFeedHtml(parsed.posts, 'es');
  const feedEn = renderNewsFeedHtml(parsed.posts, 'en');
  assert.match(latest, /Patchy frost possible in Ocala early Saturday, low around 35°F/);
  assert.match(latest, /href="\/news\.html#2026-12-31-ocala-patchy-frost-35"/);
  assert.match(latest, /NWS Frost Advisory for Marion County: Ocala low around 33°F Wednesday night/);
  assert.match(latest, /href="\/news\.html#2026-12-30-frost-advisory-33"/);
  assert.match(latest, /NWS Frost Advisory for Marion County: Ocala low around 34°F Tuesday night/);
  assert.match(latest, /href="\/news\.html#2026-12-29-frost-advisory-33"/);
  assert.equal(parsed.posts[0].id, '2026-12-31-ocala-patchy-frost-35');
  assert.match(feedEn, /Patchy frost possible in Ocala early Saturday, low around 35°F/);
  assert.match(feedEn, /id="2026-12-31-ocala-patchy-frost-35"/);
  assert.match(feedEn, /NWS Frost Advisory for Marion County: Ocala low around 33°F Wednesday night/);
  assert.match(feedEn, /id="2026-12-30-frost-advisory-33"/);
  assert.match(feed, /Posible escarcha dispersa en Ocala el sábado temprano/);
  assert.match(feedEn, /NWS Frost Advisory for Marion County: Ocala low around 34°F Tuesday night/);
  assert.match(feedEn, /id="2026-12-29-frost-advisory-33"/);
  assert.match(feed, /Aviso de helada del NWS para el condado de Marion: mínima en Ocala alrededor de 33 °F/);
  assert.match(feed, /Aviso de helada del NWS para el condado de Marion/);
  assert.match(feedEn, /Frost advisory for Ocala and Marion County until 9 a\.m\. Thursday/);
  assert.match(feedEn, /id="2026-12-17-frost-advisory"/);
  assert.match(feed, /Aviso de helada para Ocala/);
  assert.match(feed, /href="\/es\/freeze\.html"/);
  assert.match(feed, /Congelación la noche de Navidad/);
  assert.equal((latest.match(/<li>/g) || []).length <= 3, true);
});

test('news rendering keeps untrusted text and links out of the page', () => {
  const hostile = {
    id: '2026-12-18-note',
    date: '2026-12-18',
    category: 'weather',
    title: '<script>alert(1)</script>',
    summary: 'A <b>note</b>',
    body: 'See [ok](/freeze.html) and [bad](javascript:alert(1)).',
    source: { name: '<img>', url: 'https://forecast.weather.gov/MapClick.php?lat=29.1872&lon=-82.1401' },
    es: {
      title: 'Nota',
      summary: 'Resumen',
      body: 'Cuerpo',
    },
  };
  const { posts, errors } = parseNewsPosts({ posts: [hostile] });
  assert.deepEqual(errors, []);
  const html = `${renderLatestNewsHtml(posts, 'en', 3)}\n${renderNewsFeedHtml(posts, 'en')}`;
  assert.equal(html.includes('<script>'), false);
  assert.equal(html.includes('<b>'), false);
  assert.equal(html.includes('javascript:'), false);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /href="\/freeze\.html"/);
  assert.equal(safeNewsUrl('javascript:alert(1)'), '');
  assert.equal(safeNewsUrl('https://user:pass@example.com/'), '');
  assert.equal(safeNewsUrl('//example.com'), '');
});

test('news pages, home teasers, navigation, and the sitemap stay in both languages', () => {
  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const spanishHome = fs.readFileSync(path.join(root, 'es/index.html'), 'utf8');
  const news = fs.readFileSync(path.join(root, 'news.html'), 'utf8');
  const spanishNews = fs.readFileSync(path.join(root, 'es/news.html'), 'utf8');
  const sitemap = fs.readFileSync(path.join(root, 'sitemap.xml'), 'utf8');

  assert.match(home, /id="latestNewsTitle">Latest Ocala Gardening News</);
  assert.match(home, /data-news-slot="latest"/);
  assert.match(home, /src="\/js\/news\.js"/);
  assert.match(home, /href="\/news\.html">News</);
  assert.match(spanishHome, /id="latestNewsTitle">Últimas noticias de jardinería en Ocala</);
  assert.match(spanishHome, /data-news-slot="latest"/);
  assert.match(spanishHome, /src="\/js\/news\.js"/);
  assert.match(spanishHome, /href="\/es\/news\.html">Noticias</);

  assert.match(news, /<html lang="en">/);
  assert.match(news, /href="\/news\.html" hreflang="en" lang="en" aria-current="true"/);
  assert.match(news, /href="\/es\/news\.html" hreflang="es"/);
  assert.match(news, /href="\/news\.html" aria-current="page">News</);
  assert.match(news, /id="news-feed"/);
  assert.match(news, /Ocala Gardening News/);
  assert.match(spanishNews, /<html lang="es">/);
  assert.match(spanishNews, /href="\/es\/news\.html" hreflang="es" lang="es" aria-current="true"/);
  assert.match(spanishNews, /href="\/news\.html" hreflang="en"/);
  assert.match(spanishNews, /href="\/es\/news\.html" aria-current="page">Noticias</);
  assert.match(spanishNews, /Noticias de jardinería en Ocala/);

  assert.match(sitemap, /https:\/\/www\.shaleygardens\.com\/news\.html</);
  assert.match(sitemap, /https:\/\/www\.shaleygardens\.com\/es\/news\.html</);

  for (const file of walk(root)) {
    const html = fs.readFileSync(file, 'utf8');
    const rel = path.relative(root, file);
    const spanish = rel === 'es' || rel.startsWith(`es${path.sep}`);
    assert.match(html, spanish ? /href="\/es\/news\.html"/ : /href="\/news\.html"/, rel);
  }
});
