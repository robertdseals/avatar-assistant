const fs = require('fs');
const path = require('path');
const {
  formatInline,
  isPublishedIssue,
  parseNewsletter,
} = require('./newsletter');

const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const SIGNUP = `        <section class="signup" aria-labelledby="signupTitle">
            <h2 id="signupTitle">Monthly notes for Ocala and Zone 9a</h2>
            <p>Local planting notes, freeze alerts, and seasonal checklists for Ocala, Marion County, and The Villages. About once a month, free, and every note has an unsubscribe link.</p>
            <p class="download"><a href="/guides/2026-12-planting-guide.pdf">Free download: December planting guide (PDF)</a></p>
            <form id="signupForm">
                <label class="sr-only" for="email">Email address</label>
                <input id="email" name="email" type="email" autocomplete="email" maxlength="254" placeholder="Email address" required>
                <div class="hp" aria-hidden="true">
                    <label for="website">Leave this blank</label>
                    <input id="website" name="website" type="text" tabindex="-1" autocomplete="off">
                </div>
                <button class="send" type="submit">Sign up</button>
            </form>
            <p id="signupNote" role="status"></p>
        </section>`;

const SIGNUP_ES = `        <section class="signup" aria-labelledby="signupTitle">
            <h2 id="signupTitle">Notas mensuales para Ocala y la zona 9a</h2>
            <p>Notas locales de siembra, alertas de heladas y listas de temporada para Ocala, el condado de Marion y The Villages. Una vez al mes, gratis, y cada nota trae un enlace para cancelar la suscripción.</p>
            <p class="download"><a href="/guides/2026-12-planting-guide.pdf">Descarga gratis: guía de siembra de diciembre (PDF)</a></p>
            <p class="lang-note">La guía en PDF está en inglés.</p>
            <form id="signupForm">
                <label class="sr-only" for="email">Correo electrónico</label>
                <input id="email" name="email" type="email" autocomplete="email" maxlength="254" placeholder="Correo electrónico" required>
                <div class="hp" aria-hidden="true">
                    <label for="website">Deje esto en blanco</label>
                    <input id="website" name="website" type="text" tabindex="-1" autocomplete="off">
                </div>
                <button class="send" type="submit">Suscribirme</button>
            </form>
            <p id="signupNote" role="status"></p>
        </section>`;

const SOCIAL = `            <nav class="social-links" aria-label="Shaley Gardens on social media">
                <a href="https://x.com/ShaleyGardens" target="_blank" rel="noopener" aria-label="Shaley Gardens on X"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.727-8.835L1.254 2.25H8.08l4.253 5.622L18.244 2.25zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg></a>
                <a href="https://www.youtube.com/@ShaleyGardens" target="_blank" rel="noopener" aria-label="Shaley Gardens on YouTube"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.54 3.5 12 3.5 12 3.5s-7.54 0-9.38.55A3.02 3.02 0 0 0 .5 6.19 31.6 31.6 0 0 0 0 12a31.6 31.6 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.12 2.14C4.46 20.5 12 20.5 12 20.5s7.54 0 9.38-.55a3.02 3.02 0 0 0 2.12-2.14A31.6 31.6 0 0 0 24 12a31.6 31.6 0 0 0-.5-5.81zM9.75 15.02V8.98L15.5 12l-5.75 3.02z"/></svg></a>
            </nav>`;

function siteNav(lang) {
  const items = lang === 'es'
    ? [
      ['/es/', 'Charla'],
      ['/es/calendar.html', 'Calendario de siembra'],
      ['/planner/', 'Planificador'],
      ['/es/magazine.html', 'Revista'],
      ['/es/guides', 'Guías'],
      ['/es/newsletters', 'Boletines', true],
      ['/es/news.html', 'Noticias'],
      ['/es/freeze.html', 'Protección contra heladas'],
      ['/es/lawns.html', 'Céspedes en suelo arenoso'],
      ['/es/fall-vegetables.html', 'Hortalizas de otoño'],
      ['/es/calendar.html#weather', 'Consejos para huracanes'],
      ['/es/privacy.html', 'Privacidad'],
    ]
    : [
      ['/', 'Chat'],
      ['/calendar.html', 'Planting calendar'],
      ['/planner/', 'Garden planner'],
      ['/magazine.html', 'Magazine'],
      ['/guides', 'Guides'],
      ['/newsletters', 'Newsletters', true],
      ['/news.html', 'News'],
      ['/freeze.html', 'Freeze protection'],
      ['/lawns.html', 'Sandy soil lawns'],
      ['/fall-vegetables.html', 'Fall vegetables'],
      ['/calendar.html#weather', 'Hurricane tips'],
      ['/privacy.html', 'Privacy'],
    ];
  const links = items.map(([href, label, current]) => {
    const mark = current ? ' aria-current="page"' : '';
    return `                <a href="${href}"${mark}>${label}</a>`;
  }).join('\n');
  const label = lang === 'es' ? 'Sitio' : 'Site';
  return `            <nav class="nav" aria-label="${label}">
${links}
            </nav>`;
}

function languageSwitch(lang, enPath, esPath) {
  const enCurrent = lang === 'en' ? ' aria-current="true"' : '';
  const esCurrent = lang === 'es' ? ' aria-current="true"' : '';
  const eyebrow = lang === 'es'
    ? 'Ocala, el condado de Marion y The Villages'
    : 'Ocala, Marion County, and The Villages';
  const label = lang === 'es' ? 'Idioma' : 'Language';
  return `            <div class="header-tools">
                <p class="eyebrow">${eyebrow}</p>
                <nav class="lang-switch" aria-label="${label}">
                    <a href="${enPath}" hreflang="en" lang="en"${enCurrent}>EN</a>
                    <span class="lang-sep" aria-hidden="true">|</span>
                    <a href="${esPath}" hreflang="es" lang="es"${esCurrent}>ES</a>
                </nav>
            </div>`;
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const MONTHS_ES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];

function issueDate(value, lang = 'en') {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(value || '').trim());
  if (!match) return '';
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utc = new Date(Date.UTC(year, month - 1, day));
  if (utc.getUTCFullYear() !== year || utc.getUTCMonth() !== month - 1 || utc.getUTCDate() !== day) return '';
  if (lang === 'es') return `${MONTHS_ES[month - 1]} de ${year}`;
  return `${MONTHS[month - 1]} ${year}`;
}

function sortKey(issue) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(issue.date) && issueDate(issue.date)) return issue.date;
  const match = /^(\d{4})-(\d{2})/.exec(issue.slug);
  return match ? `${match[1]}-${match[2]}-01` : '0000-00-00';
}

function safeSlug(slug) {
  return /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(slug) && !slug.includes('..');
}

function describeIssue(blocks) {
  const first = blocks.find((block) => block.type === 'p');
  const text = first ? formatInline(first.text, true).replace(/\s+/g, ' ').trim() : '';
  if (!text) return 'A note from Shaley Gardens for Ocala, Marion County, and The Villages.';
  if (text.length <= 155) return text;
  const cut = text.slice(0, 152);
  const space = cut.lastIndexOf(' ');
  return `${(space > 80 ? cut.slice(0, space) : cut).trim()}...`;
}

function renderSiteBody(blocks) {
  let skippedTitle = false;
  const parts = [];
  for (const block of blocks) {
    if (block.type === 'h1' && !skippedTitle) {
      skippedTitle = true;
      continue;
    }
    if (block.type === 'ul') {
      const items = block.items.map((item) => `<li>${formatInline(item, false, { site: true })}</li>`).join('');
      parts.push(`            <ul>${items}</ul>`);
      continue;
    }
    const tag = block.type === 'h1' || block.type === 'h2' ? 'h3' : block.type === 'h3' ? 'h4' : 'p';
    parts.push(`            <${tag}>${formatInline(block.text, false, { site: true })}</${tag}>`);
  }
  return parts.join('\n');
}

function listPublishedNewsletters(directory) {
  const base = path.resolve(directory);
  let names = [];
  try {
    names = fs.readdirSync(base);
  } catch {
    return [];
  }
  const issues = [];
  for (const name of names) {
    if (!/^[A-Za-z0-9][A-Za-z0-9._-]*\.md$/.test(name)) continue;
    const slug = name.slice(0, -3);
    if (!safeSlug(slug)) continue;
    const full = path.join(base, name);
    if (path.resolve(full) !== full && path.resolve(full) !== path.join(base, name)) continue;
    let stat;
    try {
      stat = fs.lstatSync(full);
    } catch {
      continue;
    }
    if (!stat.isFile()) continue;
    const parsed = parseNewsletter(fs.readFileSync(full, 'utf8'));
    if (!isPublishedIssue(parsed.meta)) continue;
    if (!parsed.blocks.length) continue;
    const date = String(parsed.meta.date || '').trim();
    issues.push({
      slug,
      title: parsed.subject,
      date: issueDate(date) ? date : '',
      label: issueDate(date),
      description: describeIssue(parsed.blocks),
      blocks: parsed.blocks,
    });
  }
  issues.sort((left, right) => {
    const byDate = sortKey(right).localeCompare(sortKey(left));
    if (byDate) return byDate;
    return right.slug.localeCompare(left.slug);
  });
  return issues;
}

const ORIGIN = 'https://www.shaleygardens.com';

function linkedDataScript(graph) {
  const payload = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
  return `    <script type="application/ld+json">${payload}</script>`;
}

function breadcrumbList(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

function pageShell({ title, description, canonicalPath, main, lang = 'en', structured = 'article' }) {
  const isEs = lang === 'es';
  const enPath = canonicalPath;
  const esPath = `/es${canonicalPath}`;
  const canonical = `${ORIGIN}${isEs ? esPath : enPath}`;
  const enUrl = `${ORIGIN}${enPath}`;
  const esUrl = `${ORIGIN}${esPath}`;
  const image = `${ORIGIN}/assets/shaley.jpg`;
  const safeTitle = escapeHtml(title);
  const safeDescription = escapeHtml(description);
  const homeUrl = `${ORIGIN}${isEs ? '/es/' : '/'}`;
  const trail = [{ name: 'Shaley Gardens', url: homeUrl }];
  if (canonicalPath === '/newsletters' || canonicalPath.startsWith('/newsletters/')) {
    trail.push({
      name: isEs ? 'Boletines' : 'Newsletters',
      url: `${ORIGIN}${isEs ? '/es' : ''}/newsletters`,
    });
  }
  if (canonicalPath !== '/newsletters') trail.push({ name: title, url: canonical });
  const graph = [];
  if (structured === 'article') {
    graph.push({
      '@type': 'Article',
      headline: title,
      description,
      image,
      inLanguage: isEs ? 'es' : 'en',
      mainEntityOfPage: canonical,
      author: { '@type': 'Organization', name: 'Shaley Gardens', url: `${ORIGIN}/` },
      publisher: {
        '@type': 'Organization',
        name: 'Shaley Gardens',
        logo: { '@type': 'ImageObject', url: `${ORIGIN}/assets/logo-web.png` },
      },
    });
  }
  graph.push(breadcrumbList(trail));
  const linkedData = linkedDataScript(graph);
  const tagline = isEs
    ? 'Su ayudante amable de jardinería para Ocala y el centro de Florida.'
    : 'Your friendly garden helper for Ocala and Central Florida.';
  const contact = isEs ? 'Contacto' : 'Contact';
  const back = isEs
    ? '<a href="/es/">Volver a la charla</a>'
    : '<a href="/">Back to chat</a>';
  const signup = isEs ? SIGNUP_ES : SIGNUP;
  return `<!DOCTYPE html>
<html lang="${isEs ? 'es' : 'en'}">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
    <title>${safeTitle} | Shaley Gardens</title>
    <meta name="description" content="${safeDescription}">
    <meta name="theme-color" content="#1f4a38">
    <meta property="og:title" content="${safeTitle} | Shaley Gardens">
    <meta property="og:description" content="${safeDescription}">
    <meta property="og:image" content="${image}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${safeTitle} | Shaley Gardens">
    <meta name="twitter:description" content="${safeDescription}">
    <meta name="twitter:image" content="${image}">
    <meta property="og:url" content="${canonical}">
    <meta property="og:type" content="website">
    <meta property="og:locale" content="${isEs ? 'es_US' : 'en_US'}">
    <meta property="og:locale:alternate" content="${isEs ? 'en_US' : 'es_US'}">
    <link rel="icon" href="/assets/logo-mark-web.png" type="image/png" sizes="192x192">
    <link rel="apple-touch-icon" href="/assets/logo-mark-web.png">
    <link rel="canonical" href="${canonical}">
    <link rel="alternate" hreflang="en" href="${enUrl}">
    <link rel="alternate" hreflang="es" href="${esUrl}">
    <link rel="alternate" hreflang="x-default" href="${enUrl}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,560;9..144,650&family=Nunito+Sans:ital,opsz,wght@0,6..12,400;0,6..12,650;0,6..12,750&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="/css/garden.css">
${linkedData}
</head>
<body>
    <div class="page">
        <header class="site-header">
${languageSwitch(isEs ? 'es' : 'en', enPath, esPath)}
            <h1><img class="site-logo" src="/assets/logo-web.png" width="512" height="501" alt="Shaley Gardens"></h1>
            <p class="tagline">${tagline}</p>
${SOCIAL}
${siteNav(isEs ? 'es' : 'en')}
        </header>
${signup}
${main}
        <footer class="site-footer">
            <p>${contact}: <a href="mailto:hello@shaleygardens.com">hello@shaleygardens.com</a></p>
${SOCIAL}
            <p>${back}</p>
        </footer>
    </div>
    <script src="/js/site-alert.js"></script>
    <script src="/js/signup.js"></script>
    <script>
        window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    </script>
    <script defer src="/_vercel/insights/script.js"></script>
</body>
</html>
`;
}

function renderArchivePage(issues, lang = 'en') {
  const isEs = lang === 'es';
  const prefix = isEs ? '/es' : '';
  const items = issues.map((issue) => {
    const label = issueDate(issue.date, lang);
    const small = label ? `\n                        <small>${escapeHtml(label)}</small>` : '';
    return `                <li>
                    <a href="${prefix}/newsletters/${escapeHtml(issue.slug)}">
                        ${escapeHtml(issue.title)}${small}
                    </a>
                </li>`;
  });
  const empty = isEs
    ? 'Todavía no se ha enviado ningún número. Cuando salga una nota, aparecerá aquí.'
    : 'No issues have been sent yet. When a note goes out, it will be listed here.';
  const list = items.length
    ? `            <ul class="download-list">\n${items.join('\n')}\n            </ul>`
    : `            <p>${empty}</p>`;
  const note = isEs
    ? '\n            <p class="lang-note">Los números del boletín están en inglés.</p>'
    : '';
  const heading = isEs ? 'Boletines' : 'Newsletters';
  const intro = isEs
    ? 'Notas que ya se enviaron para quienes cultivan en Ocala, el condado de Marion y The Villages. El número más reciente va primero.'
    : 'Notes that have already been sent for gardeners in Ocala, Marion County, and The Villages. The newest issue is first.';
  const main = `        <article class="guide">
            <h2>${heading}</h2>
            <p>${intro}</p>${note}
${list}
        </article>`;
  return pageShell({
    title: heading,
    description: isEs
      ? 'Números del boletín que Shaley Gardens ya envió para Ocala, el condado de Marion y The Villages.'
      : 'Newsletter issues already sent by Shaley Gardens for Ocala, Marion County, and The Villages.',
    canonicalPath: '/newsletters',
    main,
    lang,
    structured: 'crumbs',
  });
}

function renderIssuePage(issue, lang = 'en') {
  const isEs = lang === 'es';
  const label = issueDate(issue.date, lang);
  const date = label ? `            <p class="eyebrow">${escapeHtml(label)}</p>\n` : '';
  const note = isEs ? '            <p class="lang-note">Este número del boletín está en inglés.</p>\n' : '';
  const back = isEs
    ? '<a href="/es/newsletters">Todos los boletines</a>'
    : '<a href="/newsletters">All newsletters</a>';
  const main = `        <article class="guide newsletter-issue">
${date}${note}            <h2>${escapeHtml(issue.title)}</h2>
${renderSiteBody(issue.blocks)}
            <p>${back}</p>
        </article>`;
  return pageShell({
    title: issue.title,
    description: issue.description,
    canonicalPath: `/newsletters/${issue.slug}`,
    main,
    lang,
  });
}

function writeIssues(dest, issues, lang) {
  fs.mkdirSync(dest, { recursive: true });
  const keep = new Set(issues.map((issue) => issue.slug));
  for (const entry of fs.readdirSync(dest)) {
    if (entry === 'index.html') continue;
    const full = path.join(dest, entry);
    let stat;
    try {
      stat = fs.lstatSync(full);
    } catch {
      continue;
    }
    if (!stat.isDirectory() || keep.has(entry)) continue;
    fs.rmSync(full, { recursive: true, force: true });
  }
  fs.writeFileSync(path.join(dest, 'index.html'), renderArchivePage(issues, lang));
  for (const issue of issues) {
    if (!safeSlug(issue.slug)) continue;
    const dir = path.resolve(dest, issue.slug);
    if (!dir.startsWith(`${dest}${path.sep}`)) continue;
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), renderIssuePage(issue, lang));
  }
}

function publishNewsletterSite({ newsletterDir, outDir, spanishOutDir }) {
  const issues = listPublishedNewsletters(newsletterDir);
  writeIssues(path.resolve(outDir), issues, 'en');
  if (spanishOutDir) writeIssues(path.resolve(spanishOutDir), issues, 'es');
  return issues;
}

module.exports = {
  SIGNUP,
  SIGNUP_ES,
  listPublishedNewsletters,
  renderArchivePage,
  renderIssuePage,
  publishNewsletterSite,
};
