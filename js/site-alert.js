// Loads the current Ocala weather notice from /api/weather-alert.
// Nothing is shown when the National Weather Service has no matching
// frost or severe-weather notice, and a failed request leaves the page alone.
(function () {
  function wasDismissed(storage, key) {
    try {
      return storage.getItem(key) === 'dismissed';
    } catch (error) {
      return false;
    }
  }

  function rememberDismissal(storage, key) {
    try {
      storage.setItem(key, 'dismissed');
    } catch (error) {
      // Private browsing can refuse storage. The notice still closes on this page.
    }
  }

  function safeKey(value) {
    if (typeof value !== 'string') return '';
    return value.replace(/[^a-zA-Z0-9:._|+-]/g, '').slice(0, 180);
  }

  function cleanText(value, max) {
    if (typeof value !== 'string') return '';
    const text = value.replace(/\s+/g, ' ').trim();
    if (!text) return '';
    return text.length > max ? text.slice(0, max).trim() : text;
  }

  function isSpanish(doc) {
    const lang = doc.documentElement && doc.documentElement.lang;
    return typeof lang === 'string' && lang.toLowerCase().startsWith('es');
  }

  function allowedDetailsUrl(value) {
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || url.username || url.password) return '';
      if (url.hostname !== 'forecast.weather.gov' && url.hostname !== 'www.weather.gov') return '';
      return url.href;
    } catch (error) {
      return '';
    }
  }

  function renderSiteAlert(doc, storage, notice) {
    try {
      if (!notice || notice.show !== true) return null;
      if (notice.level !== 'frost' && notice.level !== 'severe') return null;
      const dismissKey = safeKey(notice.dismissKey);
      if (!dismissKey) return null;
      const spanish = isSpanish(doc);
      const copy = (spanish ? notice.es : notice.en) || notice.en;
      const summaryText = cleanText(copy && copy.summary, 700);
      if (!summaryText) return null;
      const storageKey = `shaley-weather-alert:${dismissKey}`;
      if (wasDismissed(storage, storageKey)) return null;

      const parent = (doc.querySelector && doc.querySelector('.page')) || doc.body;
      if (!parent || (parent.querySelector && parent.querySelector('.site-alert'))) return null;

      const banner = doc.createElement('aside');
      banner.className = `site-alert site-alert-${notice.level}`;
      banner.setAttribute('role', notice.level === 'severe' ? 'alert' : 'status');

      const body = doc.createElement('div');
      body.className = 'site-alert-copy';

      const summary = doc.createElement('p');
      const label = doc.createElement('strong');
      label.textContent = `${cleanText(copy.label, 40) || (spanish ? 'Alerta' : 'Weather alert')}:`;
      summary.appendChild(label);
      summary.appendChild(doc.createTextNode(` ${summaryText}`));
      body.appendChild(summary);

      const tipText = cleanText(copy.tip, 400);
      if (tipText) {
        const tip = doc.createElement('p');
        tip.className = 'site-alert-tip';
        tip.textContent = tipText;
        body.appendChild(tip);
      }

      const detailsUrl = allowedDetailsUrl(notice.detailsUrl);
      const linkText = cleanText(copy.link, 80);
      if (detailsUrl && linkText) {
        const line = doc.createElement('p');
        line.className = 'site-alert-link';
        const link = doc.createElement('a');
        link.setAttribute('href', detailsUrl);
        link.setAttribute('target', '_blank');
        link.setAttribute('rel', 'noopener noreferrer');
        link.textContent = linkText;
        line.appendChild(link);
        body.appendChild(line);
      }

      const button = doc.createElement('button');
      button.type = 'button';
      button.className = 'site-alert-dismiss';
      button.setAttribute('aria-label', cleanText(copy.dismiss, 80) || (spanish ? 'Cerrar la alerta' : 'Dismiss weather alert'));
      button.textContent = '\u00d7';
      button.addEventListener('click', () => {
        rememberDismissal(storage, storageKey);
        banner.remove();
      });

      banner.appendChild(body);
      banner.appendChild(button);
      if (parent.firstChild) parent.insertBefore(banner, parent.firstChild);
      else parent.appendChild(banner);
      return banner;
    } catch (error) {
      return null;
    }
  }

  async function refreshSiteAlert(doc, storage, fetchImpl) {
    try {
      const fetchFn = fetchImpl || (typeof fetch === 'function' ? fetch : null);
      if (typeof fetchFn !== 'function') return null;
      const response = await fetchFn('/api/weather-alert', {
        headers: { Accept: 'application/json' },
        signal: typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined,
      });
      if (!response || response.ok !== true) return null;
      const notice = await response.json();
      return renderSiteAlert(doc, storage, notice);
    } catch (error) {
      return null;
    }
  }

  function safeStorage() {
    try {
      return window.localStorage;
    } catch (error) {
      return {
        getItem() { return null; },
        setItem() {},
      };
    }
  }

  function boot() {
    refreshSiteAlert(document, safeStorage(), window.fetch.bind(window));
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      renderSiteAlert,
      refreshSiteAlert,
    };
    return;
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
