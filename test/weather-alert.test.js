const { describe, test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const {
  FROST_LOW_F,
  USER_AGENT,
  DETAILS_URL,
  POINT_URL,
  classifyEvent,
  buildNotice,
  loadWeatherNotice,
} = require('../lib/weather-alert');
const handler = require('../api/weather-alert');

const NOW = new Date('2026-12-11T12:25:00Z');
const TIP = 'Cover tender plants before sunset. Drape covers to the ground, water the soil the day before, keep plastic off the leaves, and uncover them in the morning.';

function period(overrides) {
  return Object.assign({
    name: 'Tonight',
    isDaytime: false,
    temperature: 37,
    temperatureUnit: 'F',
    startTime: '2026-12-11T18:00:00-05:00',
    endTime: '2026-12-12T06:00:00-05:00',
    shortForecast: 'Mostly Clear',
    detailedForecast: 'Mostly clear. Low around 37, with temperatures rising to around 38 overnight. North wind 1 to 5 mph.',
  }, overrides);
}

function alertFeature(event, overrides) {
  const props = Object.assign({
    event,
    headline: `${event} issued December 11 at 7:22AM EST until December 12 at 9:00AM EST by NWS Jacksonville FL`,
    severity: 'Moderate',
    urgency: 'Expected',
    status: 'Actual',
    messageType: 'Alert',
    ends: '2026-12-12T14:00:00Z',
  }, overrides);
  return {
    id: props.id || `https://api.weather.gov/alerts/${event.replace(/\s+/g, '-')}`,
    properties: props,
  };
}

function pointsBody(forecastUrl) {
  return {
    properties: {
      forecast: forecastUrl || 'https://api.weather.gov/gridpoints/JAX/52,13/forecast',
      county: 'https://api.weather.gov/zones/county/FLC083',
      forecastZone: 'https://api.weather.gov/zones/forecast/FLZ240',
    },
  };
}

function jsonResponse(url, body, ok = true) {
  return {
    ok,
    url,
    status: ok ? 200 : 500,
    json: async () => body,
  };
}

function mockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: undefined,
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = String(value);
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
    end(payload) {
      this.ended = payload;
      return this;
    },
  };
}

test('cold and severe event names are classified, and other advisories are not', () => {
  assert.equal(FROST_LOW_F, 36);
  assert.equal(classifyEvent('Frost Advisory'), 'frost');
  assert.equal(classifyEvent('Hard Freeze Warning'), 'frost');
  assert.equal(classifyEvent('Wind Chill Advisory'), 'frost');
  assert.equal(classifyEvent('Tornado Warning'), 'severe');
  assert.equal(classifyEvent('Severe Thunderstorm Watch'), 'severe');
  assert.equal(classifyEvent('Flash Flood Warning'), 'severe');
  assert.equal(classifyEvent('Hurricane Warning'), 'severe');
  assert.equal(classifyEvent('Tropical Storm Watch'), 'severe');
  assert.equal(classifyEvent('High Wind Warning'), 'severe');
  assert.equal(classifyEvent('Dense Fog Advisory'), null);
  assert.equal(classifyEvent('Wind Advisory'), null);
  assert.equal(classifyEvent('Test Tornado Warning'), null);
});

test('the December 11 2026 Ocala point forecast stays quiet at 37°F with no frost', () => {
  const notice = buildNotice({
    now: NOW,
    features: [],
    periods: [
      period({
        name: 'Today',
        isDaytime: true,
        temperature: 60,
        startTime: '2026-12-11T07:00:00-05:00',
        endTime: '2026-12-11T18:00:00-05:00',
        shortForecast: 'Sunny',
        detailedForecast: 'Sunny. High near 60, with temperatures falling to around 56 in the afternoon.',
      }),
      period(),
      period({
        name: 'Saturday Night',
        temperature: 57,
        startTime: '2026-12-12T18:00:00-05:00',
        endTime: '2026-12-13T06:00:00-05:00',
        shortForecast: 'Mostly Cloudy',
        detailedForecast: 'Mostly cloudy. Low around 57.',
      }),
    ],
  });
  assert.deepEqual(notice, { show: false });
});

test('an overnight low of 36°F with patchy frost shows a bilingual frost notice', () => {
  const notice = buildNotice({
    now: NOW,
    features: [],
    periods: [
      period({
        temperature: 36,
        shortForecast: 'Clear',
        detailedForecast: 'Clear. Low around 36. Patchy frost after midnight.',
      }),
    ],
  });
  assert.equal(notice.show, true);
  assert.equal(notice.level, 'frost');
  assert.equal(notice.detailsUrl, DETAILS_URL);
  assert.equal(
    notice.en.summary,
    'Tonight in the Ocala area, the National Weather Service forecasts a low around 36°F under clear skies. The forecast mentions patchy frost.'
  );
  assert.equal(notice.en.tip, TIP);
  assert.equal(notice.en.label, 'Frost alert');
  assert.equal(notice.en.link, 'National Weather Service details');
  assert.equal(
    notice.es.summary,
    'Esta noche, en la zona de Ocala, el Servicio Meteorológico Nacional prevé una mínima de unos 36 °F, con cielo despejado. El pronóstico menciona helada dispersa.'
  );
  assert.match(notice.es.tip, /Cubra las plantas tiernas antes del anochecer/);
  assert.match(notice.es.tip, /no ponga plástico sobre las hojas/);
  assert.equal(notice.es.label, 'Alerta de helada');
  assert.equal(notice.dismissKey.startsWith('f:2026-12-12T06:00:00-05:00'), true);
});

test('frost mentioned later in the window still shows when the low is above 36°F', () => {
  const notice = buildNotice({
    now: NOW,
    features: [],
    periods: [
      period({ temperature: 40, detailedForecast: 'Mostly clear. Low around 40.' }),
      period({
        name: 'Saturday',
        isDaytime: true,
        temperature: 69,
        startTime: '2026-12-12T06:00:00-05:00',
        endTime: '2026-12-12T18:00:00-05:00',
        shortForecast: 'Patchy Frost',
        detailedForecast: 'Patchy frost in the morning. Mostly sunny.',
      }),
    ],
  });
  assert.equal(notice.show, true);
  assert.equal(notice.level, 'frost');
  assert.match(notice.en.summary, /patchy frost during Saturday/);
  assert.doesNotMatch(notice.en.summary, /40°F/);
  assert.match(notice.es.summary, /helada dispersa durante el sábado/);
});

test('a daytime high does not count as an overnight low, and a cold night beyond 48 hours stays hidden', () => {
  const daytime = buildNotice({
    now: NOW,
    features: [],
    periods: [period({
      name: 'Today',
      isDaytime: true,
      temperature: 30,
      startTime: '2026-12-11T07:00:00-05:00',
      endTime: '2026-12-11T18:00:00-05:00',
      shortForecast: 'Sunny',
      detailedForecast: 'Sunny. High near 30.',
    })],
  });
  assert.equal(daytime.show, false);

  const later = buildNotice({
    now: NOW,
    features: [],
    periods: [period({
      name: 'Tuesday Night',
      temperature: 28,
      startTime: '2026-12-15T18:00:00-05:00',
      endTime: '2026-12-16T06:00:00-05:00',
      detailedForecast: 'Clear. Low around 28.',
    })],
  });
  assert.equal(later.show, false);
});

test('a Celsius overnight low at the threshold is converted before the check', () => {
  const notice = buildNotice({
    now: NOW,
    features: [],
    periods: [period({ temperature: 2, temperatureUnit: 'C', shortForecast: 'Clear', detailedForecast: 'Clear.' })],
  });
  assert.equal(notice.show, true);
  assert.match(notice.en.summary, /36°F/);
});

test('a tornado warning is severe, and an expired or unrelated alert is not', () => {
  const tornado = buildNotice({
    now: NOW,
    features: [alertFeature('Tornado Warning', { headline: 'Tornado Warning until 7:30 PM EST for Marion County.' })],
    periods: [period()],
  });
  assert.equal(tornado.show, true);
  assert.equal(tornado.level, 'severe');
  assert.equal(tornado.en.label, 'Severe weather');
  assert.equal(tornado.en.tip, '');
  assert.match(tornado.en.summary, /Tornado Warning until 7:30 PM EST/);
  assert.match(tornado.es.summary, /una advertencia de tornado/);
  assert.doesNotMatch(tornado.es.summary, /Tornado Warning until/);
  assert.equal(tornado.es.label, 'Tiempo severo');

  const expired = buildNotice({
    now: NOW,
    features: [alertFeature('Tornado Warning', { ends: '2026-12-11T12:00:00Z' })],
    periods: [],
  });
  assert.equal(expired.show, false);

  const fog = buildNotice({
    now: NOW,
    features: [alertFeature('Dense Fog Advisory')],
    periods: [period()],
  });
  assert.equal(fog.show, false);
});

test('a severe alert keeps the plant tip when frost is also in the forecast', () => {
  const notice = buildNotice({
    now: NOW,
    features: [
      alertFeature('Frost Advisory'),
      alertFeature('Severe Thunderstorm Warning', { headline: 'Severe Thunderstorm Warning until 6:15 PM EST.' }),
    ],
    periods: [period({
      temperature: 36,
      shortForecast: 'Clear',
      detailedForecast: 'Clear. Low around 36. Patchy frost after midnight.',
    })],
  });
  assert.equal(notice.level, 'severe');
  assert.match(notice.en.summary, /^Severe Thunderstorm Warning/);
  assert.match(notice.en.summary, /Frost Advisory is also in effect/);
  assert.match(notice.en.summary, /36°F/);
  assert.equal(notice.en.tip, TIP);
  assert.match(notice.es.summary, /También hay un aviso de helada/);
  assert.match(notice.es.tip, /destápelas por la mañana/);
});

test('a freeze warning uses the freeze label and stays on the frost styling', () => {
  const notice = buildNotice({
    now: NOW,
    features: [alertFeature('Freeze Warning', { headline: '' })],
    periods: [],
  });
  assert.equal(notice.level, 'frost');
  assert.equal(notice.en.label, 'Freeze alert');
  assert.equal(notice.es.label, 'Alerta de congelación');
  assert.match(notice.en.summary, /Freeze Warning in effect for the Ocala area/);
  assert.match(notice.es.summary, /una advertencia de congelación/);
  assert.equal(notice.en.tip, TIP);
});

describe('weather alert API', { concurrency: 1 }, () => {
  let originalFetch;

  beforeEach(() => {
    handler._resetForTests();
    originalFetch = global.fetch;
  });

  afterEach(() => {
    global.fetch = originalFetch;
    handler._resetForTests();
  });

  test('reads Marion County zones with a User-Agent and caches a quiet forecast', async () => {
    const seen = [];
    global.fetch = async (url, options) => {
      seen.push({ url: String(url), agent: options.headers['User-Agent'] });
      if (String(url).includes('/points/')) return jsonResponse(url, pointsBody());
      if (String(url).includes('/forecast')) {
        return jsonResponse(url, { properties: { periods: [period()] } });
      }
      if (String(url) === 'https://api.weather.gov/alerts/active?zone=FLC083,FLZ240') {
        return jsonResponse(url, { features: [] });
      }
      throw new Error(`unexpected ${url}`);
    };
    handler._setNowForTests(() => NOW.getTime());

    const first = mockRes();
    await handler({ method: 'GET' }, first);
    assert.deepEqual(first.body, { show: false });
    assert.match(first.headers['cache-control'], /s-maxage=900/);
    assert.deepEqual(seen.map((item) => item.url), [
      POINT_URL,
      'https://api.weather.gov/gridpoints/JAX/52,13/forecast',
      'https://api.weather.gov/alerts/active?zone=FLC083,FLZ240',
    ]);
    assert.ok(seen.every((item) => item.agent === USER_AGENT));

    const second = mockRes();
    await handler({ method: 'GET' }, second);
    assert.equal(seen.length, 3);
    assert.deepEqual(second.body, { show: false });
  });

  test('a severe notice uses a shorter cache and does not call a non-weather host', async () => {
    const urls = [];
    global.fetch = async (url) => {
      urls.push(String(url));
      if (String(url).includes('/points/')) {
        return jsonResponse(url, pointsBody('https://evil.example/forecast'));
      }
      if (String(url).includes('/alerts/')) {
        return jsonResponse(url, {
          features: [alertFeature('Tornado Warning', { headline: 'Tornado Warning until 7:30 PM EST.' })],
        });
      }
      throw new Error(`unexpected ${url}`);
    };
    handler._setNowForTests(() => NOW.getTime());
    const res = mockRes();
    await handler({ method: 'GET' }, res);
    assert.equal(res.body.level, 'severe');
    assert.match(res.headers['cache-control'], /s-maxage=180/);
    assert.equal(urls.some((url) => url.includes('evil.example')), false);
  });

  test('an unreachable forecast hides the banner and is not cached as a success', async () => {
    let calls = 0;
    global.fetch = async () => {
      calls += 1;
      throw new Error('offline');
    };
    const first = mockRes();
    await handler({ method: 'GET' }, first);
    const second = mockRes();
    await handler({ method: 'GET' }, second);
    assert.deepEqual(first.body, { show: false });
    assert.equal(first.headers['cache-control'], 'no-store');
    assert.deepEqual(second.body, { show: false });
    assert.equal(calls, 2);
    assert.equal(JSON.stringify(first.body).includes('offline'), false);
  });

  test('a stale success is served when a later check fails, then dropped', async () => {
    let fail = false;
    global.fetch = async (url) => {
      if (fail) throw new Error('offline');
      if (String(url).includes('/points/')) return jsonResponse(url, pointsBody());
      if (String(url).includes('/forecast')) return jsonResponse(url, { properties: { periods: [] } });
      return jsonResponse(url, {
        features: [alertFeature('Flood Warning', { headline: 'Flood Warning for Marion County until midnight.' })],
      });
    };
    const start = NOW.getTime();
    handler._setNowForTests(() => start);
    const cached = mockRes();
    await handler({ method: 'GET' }, cached);
    assert.equal(cached.body.level, 'severe');

    fail = true;
    handler._setNowForTests(() => start + (4 * 60 * 1000));
    const stale = mockRes();
    await handler({ method: 'GET' }, stale);
    assert.equal(stale.body.level, 'severe');
    assert.equal(stale.headers['cache-control'], 'public, max-age=60, s-maxage=60');

    handler._setNowForTests(() => start + (3 * 60 * 60 * 1000));
    const dropped = mockRes();
    await handler({ method: 'GET' }, dropped);
    assert.deepEqual(dropped.body, { show: false });
    assert.equal(dropped.headers['cache-control'], 'no-store');
  });

  test('only GET and HEAD are accepted', async () => {
    global.fetch = async () => {
      throw new Error('should not fetch');
    };
    const res = mockRes();
    await handler({ method: 'POST' }, res);
    assert.equal(res.statusCode, 405);
    assert.equal(res.headers.allow, 'GET, HEAD');
    assert.equal(res.headers['cache-control'], 'no-store');
  });

  test('loadWeatherNotice follows a redirect only when it stays on api.weather.gov', async () => {
    global.fetch = async (url) => jsonResponse('https://evil.example/moved', { properties: {} });
    await assert.rejects(loadWeatherNotice({ fetch: global.fetch, now: NOW }));
  });
});
