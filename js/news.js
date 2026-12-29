// Ocala Gardening News.
// Posts live in /news/posts.json. To publish, append one object to "posts"
// and commit to main. Required fields: id, date (YYYY-MM-DD), category,
// title, summary, body, source ({ name, url }), and es ({ title, summary, body }).
// Optional es.source repeats the source in Spanish. The newest date is shown
// first. A new post does not need an HTML edit.
(function () {
  const CATEGORY_LABELS = {
    frost: { en: 'Frost', es: 'Helada' },
    freeze: { en: 'Freeze', es: 'Congelación' },
    wind: { en: 'Wind', es: 'Viento' },
    severe: { en: 'Severe weather', es: 'Tiempo severo' },
    weather: { en: 'Weather', es: 'Tiempo' },
    milestone: { en: 'Garden milestone', es: 'Hito del jardín' },
  };

  const MONTHS = {
    en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    es: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
  };

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function cleanText(value, max) {
    if (typeof value !== 'string') return '';
    const text = value.replace(/\r\n/g, '\n').trim();
    if (!text || text.length > max) return '';
    return text;
  }

  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parts = value.split('-').map(Number);
    const utc = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    return utc.getUTCFullYear() === parts[0]
      && utc.getUTCMonth() === parts[1] - 1
      && utc.getUTCDate() === parts[2];
  }

  function safeNewsUrl(value) {
    if (typeof value !== 'string') return '';
    const raw = value.trim();
    if (!raw || raw.length > 500) return '';
    if (raw.startsWith('/') && !raw.startsWith('//')) {
      return /^\/[A-Za-z0-9/?#&=._~%+-]*$/.test(raw) ? raw : '';
    }
    try {
      const url = new URL(raw);
      if (url.protocol !== 'https:' || url.username || url.password) return '';
      return url.href;
    } catch (error) {
      return '';
    }
  }

  function validateSource(source) {
    if (!source || typeof source !== 'object' || Array.isArray(source)) return 'source must be an object with name and url';
    if (!cleanText(source.name, 120)) return 'source.name is required';
    if (!safeNewsUrl(source.url)) return 'source.url must be an https URL or a site path';
    return '';
  }

  function validatePost(post, ids) {
    if (!post || typeof post !== 'object' || Array.isArray(post)) return 'must be an object';
    if (typeof post.id !== 'string' || !/^[a-z0-9][a-z0-9-]{1,80}$/.test(post.id)) return 'id must be a short lowercase slug';
    if (ids.has(post.id)) return `duplicate id ${post.id}`;
    if (!validDate(post.date)) return 'date must be YYYY-MM-DD';
    if (typeof post.category !== 'string' || !/^[a-z][a-z0-9-]{0,31}$/.test(post.category)) return 'category must be a lowercase slug';
    if (!cleanText(post.title, 180)) return 'title is required';
    if (!cleanText(post.summary, 500)) return 'summary is required';
    if (!cleanText(post.body, 8000)) return 'body is required';
    const sourceError = validateSource(post.source);
    if (sourceError) return sourceError;
    const es = post.es;
    if (!es || typeof es !== 'object' || Array.isArray(es)) return 'es translations are required';
    if (!cleanText(es.title, 180)) return 'es.title is required';
    if (!cleanText(es.summary, 500)) return 'es.summary is required';
    if (!cleanText(es.body, 8000)) return 'es.body is required';
    if (es.category && (typeof es.category !== 'string' || es.category.trim().length > 40)) return 'es.category is too long';
    if (es.source) {
      const esSourceError = validateSource(es.source);
      if (esSourceError) return `es.${esSourceError}`;
    }
    return '';
  }

  function parseNewsPosts(data) {
    const errors = [];
    const list = data && Array.isArray(data.posts) ? data.posts : null;
    if (!list) return { posts: [], errors: ['posts must be an array'] };
    const posts = [];
    const ids = new Set();
    list.forEach((post, index) => {
      const error = validatePost(post, ids);
      if (error) errors.push(`posts[${index}]: ${error}`);
      else {
        ids.add(post.id);
        posts.push(Object.assign({ _order: index }, post));
      }
    });
    posts.sort((left, right) => right.date.localeCompare(left.date) || (right._order - left._order) || right.id.localeCompare(left.id));
    posts.forEach((post) => { delete post._order; });
    return { posts, errors };
  }

  function formatNewsDate(value, lang) {
    if (!validDate(value)) return '';
    const parts = value.split('-').map(Number);
    const months = MONTHS[lang === 'es' ? 'es' : 'en'];
    if (lang === 'es') return `${parts[2]} de ${months[parts[1] - 1]} de ${parts[0]}`;
    return `${months[parts[1] - 1]} ${parts[2]}, ${parts[0]}`;
  }

  function localized(post, lang) {
    const spanish = lang === 'es';
    const es = post.es || {};
    const source = post.source || {};
    const esSource = es.source || {};
    const labels = CATEGORY_LABELS[post.category];
    let categoryLabel = post.category;
    if (spanish && cleanText(es.category, 40)) categoryLabel = es.category.trim();
    else if (labels) categoryLabel = labels[spanish ? 'es' : 'en'];
    return {
      id: post.id,
      date: post.date,
      categoryLabel,
      title: spanish && es.title ? es.title.trim() : post.title.trim(),
      summary: spanish && es.summary ? es.summary.trim() : post.summary.trim(),
      body: spanish && es.body ? es.body.trim() : post.body.trim(),
      sourceName: (spanish && esSource.name ? esSource.name : source.name).trim(),
      sourceUrl: safeNewsUrl((spanish && esSource.url) || source.url),
    };
  }

  function renderRichText(text) {
    const pattern = /\[([^\]\n]+)\]\(([^)\s]+)\)/g;
    let html = '';
    let last = 0;
    let match = pattern.exec(text);
    while (match) {
      html += escapeHtml(text.slice(last, match.index));
      const url = safeNewsUrl(match[2]);
      if (url) {
        const external = url.startsWith('https://') ? ' target="_blank" rel="noopener noreferrer"' : '';
        html += `<a href="${escapeHtml(url)}"${external}>${escapeHtml(match[1])}</a>`;
      } else {
        html += escapeHtml(match[1]);
      }
      last = match.index + match[0].length;
      match = pattern.exec(text);
    }
    html += escapeHtml(text.slice(last));
    return html;
  }

  function renderParagraphs(text) {
    return text.split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean)
      .map((paragraph) => `<p>${renderRichText(paragraph)}</p>`)
      .join('\n');
  }

  function newsPage(lang) {
    return lang === 'es' ? '/es/news.html' : '/news.html';
  }

  function renderLatestNewsHtml(posts, lang, limit) {
    const count = Math.min(Math.max(Number(limit) || 3, 1), 3);
    const items = posts.slice(0, count);
    if (!items.length) {
      const empty = lang === 'es' ? 'Todavía no hay noticias de jardinería.' : 'No gardening news yet.';
      return `<p class="news-status">${empty}</p>`;
    }
    const cards = items.map((post) => {
      const item = localized(post, lang);
      const href = `${newsPage(lang)}#${item.id}`;
      return `<li>
            <article class="news-card">
                <p class="news-meta"><span class="news-kicker">${escapeHtml(item.categoryLabel)}</span><time datetime="${escapeHtml(item.date)}">${escapeHtml(formatNewsDate(item.date, lang))}</time></p>
                <h3><a href="${escapeHtml(href)}">${escapeHtml(item.title)}</a></h3>
                <p>${escapeHtml(item.summary)}</p>
            </article>
        </li>`;
    }).join('\n');
    return `<ul class="news-list">\n${cards}\n</ul>`;
  }

  function renderNewsFeedHtml(posts, lang) {
    if (!posts.length) {
      const empty = lang === 'es' ? 'Todavía no hay noticias de jardinería.' : 'No gardening news yet.';
      return `<p class="news-status">${empty}</p>`;
    }
    const sourceLabel = lang === 'es' ? 'Fuente' : 'Source';
    return posts.map((post) => {
      const item = localized(post, lang);
      const source = item.sourceUrl
        ? `<p class="news-source">${sourceLabel}: <a href="${escapeHtml(item.sourceUrl)}" target="_blank" rel="noopener noreferrer">${escapeHtml(item.sourceName)}</a></p>`
        : `<p class="news-source">${sourceLabel}: ${escapeHtml(item.sourceName)}</p>`;
      return `<article class="news-article" id="${escapeHtml(item.id)}">
            <p class="news-meta"><span class="news-kicker">${escapeHtml(item.categoryLabel)}</span><time datetime="${escapeHtml(item.date)}">${escapeHtml(formatNewsDate(item.date, lang))}</time></p>
            <h3>${escapeHtml(item.title)}</h3>
            ${renderParagraphs(item.body)}
            ${source}
        </article>`;
    }).join('\n');
  }

  function renderNewsErrorHtml(lang, slot) {
    if (slot === 'latest') {
      return lang === 'es'
        ? '<p class="news-status">No se pudieron cargar las notas. <a href="/es/news.html">Abra la página de noticias</a>.</p>'
        : '<p class="news-status">The latest notes could not be loaded. <a href="/news.html">Open the news page</a>.</p>';
    }
    return lang === 'es'
      ? '<p class="news-status">No se pudo cargar la lista de noticias. Inténtelo de nuevo en un momento.</p>'
      : '<p class="news-status">The news list could not be loaded. Try again in a moment.</p>';
  }

  function fillNewsSlots(doc, posts, lang) {
    const slots = doc.querySelectorAll('[data-news-slot]');
    slots.forEach((slot) => {
      const kind = slot.getAttribute('data-news-slot');
      if (kind === 'latest') {
        const section = slot.closest('[data-news-limit]');
        const limit = section ? section.getAttribute('data-news-limit') : 3;
        slot.innerHTML = renderLatestNewsHtml(posts, lang, limit);
      } else {
        slot.innerHTML = renderNewsFeedHtml(posts, lang);
      }
    });
  }

  function boot() {
    const slots = document.querySelectorAll('[data-news-slot]');
    if (!slots.length || typeof fetch !== 'function') return;
    const lang = document.documentElement.lang && document.documentElement.lang.toLowerCase().startsWith('es') ? 'es' : 'en';
    const signal = typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined;
    fetch('/news/posts.json', {
      headers: { Accept: 'application/json' },
      cache: 'no-cache',
      signal,
    }).then((response) => {
      if (!response || response.ok !== true) throw new Error('news unavailable');
      return response.json();
    }).then((data) => {
      const parsed = parseNewsPosts(data);
      if (!parsed.posts.length) throw new Error('no news posts');
      fillNewsSlots(document, parsed.posts, lang);
      const hash = window.location.hash ? window.location.hash.slice(1) : '';
      if (!hash) return;
      const target = document.getElementById(decodeURIComponent(hash));
      if (target && target.scrollIntoView) target.scrollIntoView();
    }).catch(() => {
      slots.forEach((slot) => {
        slot.innerHTML = renderNewsErrorHtml(lang, slot.getAttribute('data-news-slot'));
      });
    });
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      CATEGORY_LABELS,
      parseNewsPosts,
      safeNewsUrl,
      formatNewsDate,
      renderLatestNewsHtml,
      renderNewsFeedHtml,
      renderNewsErrorHtml,
      fillNewsSlots,
    };
    return;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
