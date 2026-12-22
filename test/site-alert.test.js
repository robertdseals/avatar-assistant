const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { buildNotice } = require('../lib/weather-alert');
const { renderSiteAlert, refreshSiteAlert } = require('../js/site-alert');

function memoryStorage(seed) {
  const data = Object.assign({}, seed);
  return {
    getItem(key) {
      return Object.prototype.hasOwnProperty.call(data, key) ? data[key] : null;
    },
    setItem(key, value) {
      data[key] = String(value);
    },
  };
}

function classList(node) {
  return String(node.className || '').split(/\s+/).filter(Boolean);
}

function element(tag) {
  const node = {
    tagName: tag,
    className: '',
    children: [],
    attrs: {},
    textContent: '',
    parent: null,
    type: '',
    listeners: {},
    setAttribute(name, value) { this.attrs[name] = String(value); },
    appendChild(child) {
      child.parent = this;
      this.children.push(child);
      return child;
    },
    addEventListener(type, fn) { this.listeners[type] = fn; },
    remove() {
      if (!this.parent) return;
      this.parent.children = this.parent.children.filter((child) => child !== this);
      this.parent = null;
    },
    querySelector(selector) {
      const className = selector.startsWith('.') ? selector.slice(1) : '';
      const walk = (nodes) => {
        for (const child of nodes) {
          if (className && classList(child).includes(className)) return child;
          const found = walk(child.children || []);
          if (found) return found;
        }
        return null;
      };
      return walk(this.children);
    },
  };
  Object.defineProperty(node, 'firstChild', {
    get() { return this.children[0] || null; },
  });
  node.insertBefore = (child, before) => {
    child.parent = node;
    const index = node.children.indexOf(before);
    if (index < 0) node.children.push(child);
    else node.children.splice(index, 0, child);
    return child;
  };
  return node;
}

function textOf(node) {
  if (!node) return '';
  if (!node.children || !node.children.length) return node.textContent || '';
  return node.children.map(textOf).join('');
}

function fakeDocument(lang) {
  const page = element('div');
  page.className = 'page';
  const header = element('header');
  header.className = 'site-header';
  page.appendChild(header);
  return {
    page,
    doc: {
      documentElement: { lang },
      body: page,
      createElement: element,
      createTextNode(text) {
        return { textContent: String(text), children: [], parent: null };
      },
      querySelector(selector) {
        if (selector === '.page') return page;
        return null;
      },
    },
  };
}

function frostNotice() {
  return buildNotice({
    now: new Date('2026-12-11T12:25:00Z'),
    features: [],
    periods: [{
      name: 'Tonight',
      isDaytime: false,
      temperature: 36,
      temperatureUnit: 'F',
      startTime: '2026-12-11T18:00:00-05:00',
      endTime: '2026-12-12T06:00:00-05:00',
      shortForecast: 'Clear',
      detailedForecast: 'Clear. Low around 36. Patchy frost after midnight.',
    }],
  });
}

test('the frost notice mounts at the top in English and dismisses without coming back', () => {
  const storage = memoryStorage();
  const { doc, page } = fakeDocument('en');
  const notice = frostNotice();
  const banner = renderSiteAlert(doc, storage, notice);
  assert.equal(page.children[0], banner);
  assert.equal(page.children[1].className, 'site-header');
  assert.equal(banner.attrs.role, 'status');
  assert.equal(classList(banner).includes('site-alert-frost'), true);
  assert.match(textOf(banner), /Frost alert:/);
  assert.match(textOf(banner), /low around 36°F under clear skies/);
  assert.match(textOf(banner), /Cover tender plants before sunset/);
  assert.match(textOf(banner), /National Weather Service details/);
  const link = banner.children[0].children[2].children[0];
  assert.equal(link.attrs.href, notice.detailsUrl);
  assert.equal(link.attrs.target, '_blank');
  assert.equal(link.attrs.rel, 'noopener noreferrer');
  assert.equal(banner.children[1].attrs['aria-label'], 'Dismiss frost alert');
  assert.equal(banner.children[1].type, 'button');

  banner.children[1].listeners.click();
  assert.equal(page.querySelector('.site-alert'), null);
  assert.equal(storage.getItem(`shaley-weather-alert:${notice.dismissKey}`), 'dismissed');
  assert.equal(renderSiteAlert(doc, storage, notice), null);
});

test('Spanish pages use the Spanish notice', () => {
  const { doc } = fakeDocument('es');
  const banner = renderSiteAlert(doc, memoryStorage(), frostNotice());
  const text = textOf(banner);
  assert.match(text, /Alerta de helada:/);
  assert.match(text, /helada dispersa/);
  assert.match(text, /Cubra las plantas tiernas/);
  assert.doesNotMatch(text, /Cover tender plants/);
  assert.equal(banner.children[1].attrs['aria-label'], 'Cerrar la alerta de helada');
});

test('a severe notice is marked urgent and omits the plant tip', () => {
  const notice = buildNotice({
    now: new Date('2026-12-11T12:25:00Z'),
    features: [{
      id: 'https://api.weather.gov/alerts/tornado-1',
      properties: {
        event: 'Tornado Warning',
        headline: 'Tornado Warning until 7:30 PM EST for Marion County.',
        status: 'Actual',
        messageType: 'Alert',
        ends: '2026-12-12T00:30:00Z',
      },
    }],
    periods: [],
  });
  const { doc } = fakeDocument('en');
  const banner = renderSiteAlert(doc, memoryStorage(), notice);
  assert.equal(banner.attrs.role, 'alert');
  assert.equal(classList(banner).includes('site-alert-severe'), true);
  assert.match(textOf(banner), /Severe weather:/);
  assert.match(textOf(banner), /Tornado Warning until 7:30 PM EST/);
  assert.doesNotMatch(textOf(banner), /Cover tender plants/);
});

test('a quiet notice and a bad link do not add a banner', () => {
  const { doc, page } = fakeDocument('en');
  assert.equal(renderSiteAlert(doc, memoryStorage(), { show: false }), null);
  const notice = frostNotice();
  notice.detailsUrl = 'javascript:alert(1)';
  const banner = renderSiteAlert(doc, memoryStorage(), notice);
  assert.equal(page.querySelector('.site-alert'), banner);
  assert.equal(textOf(banner).includes('National Weather Service details'), false);
});

test('a second mount does not stack another banner', () => {
  const { doc, page } = fakeDocument('en');
  const storage = memoryStorage();
  const notice = frostNotice();
  assert.ok(renderSiteAlert(doc, storage, notice));
  assert.equal(renderSiteAlert(doc, storage, notice), null);
  assert.equal(page.children.filter((child) => classList(child).includes('site-alert')).length, 1);
});

test('dismiss still closes the notice when storage is blocked', () => {
  const storage = {
    getItem() { throw new Error('blocked'); },
    setItem() { throw new Error('blocked'); },
  };
  const { doc, page } = fakeDocument('en');
  const banner = renderSiteAlert(doc, storage, frostNotice());
  assert.ok(banner);
  banner.children[1].listeners.click();
  assert.equal(page.querySelector('.site-alert'), null);
});

test('a failed weather request leaves the page alone', async () => {
  const { doc, page } = fakeDocument('en');
  assert.equal(await refreshSiteAlert(doc, memoryStorage(), async () => {
    throw new Error('offline');
  }), null);
  assert.equal(await refreshSiteAlert(doc, memoryStorage(), async () => ({ ok: false })), null);
  assert.equal(await refreshSiteAlert(doc, memoryStorage(), async () => ({
    ok: true,
    json: async () => { throw new Error('bad json'); },
  })), null);
  assert.equal(page.querySelector('.site-alert'), null);

  const banner = await refreshSiteAlert(doc, memoryStorage(), async () => ({
    ok: true,
    json: async () => frostNotice(),
  }));
  assert.equal(page.children[0], banner);
});

test('every public page loads the notice once, and the print guide does not', () => {
  const root = path.join(__dirname, '..');
  const pages = [];
  function walk(dir) {
    for (const name of fs.readdirSync(dir)) {
      if (name === 'newsletter' || name === 'node_modules' || name === 'test' || name === 'planner') continue;
      const full = path.join(dir, name);
      const stat = fs.statSync(full);
      if (stat.isDirectory()) walk(full);
      else if (name.endsWith('.html')) pages.push(full);
    }
  }
  walk(root);
  assert.ok(pages.length >= 8);
  for (const file of pages) {
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, /class="site-header"/, file);
    assert.equal((html.match(/\/js\/site-alert\.js/g) || []).length, 1, file);
  }
  const guide = fs.readFileSync(path.join(root, 'newsletter/guides/2026-11-planting-guide.html'), 'utf8');
  assert.equal(guide.includes('site-alert'), false);
  const css = fs.readFileSync(path.join(root, 'css/garden.css'), 'utf8');
  assert.match(css, /\.site-alert \{/);
  assert.match(css, /\.site-alert-dismiss \{/);
  assert.match(css, /\.site-alert-frost \{/);
  assert.match(css, /\.site-alert-severe \{/);
  const source = fs.readFileSync(path.join(root, 'js/site-alert.js'), 'utf8');
  assert.equal(source.includes('shaley-alert-frost-2026-11'), false);
  assert.equal(source.includes('showThrough'), false);
});
