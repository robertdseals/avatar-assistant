// Ocala / Marion County weather notice.
// The banner shows for an active National Weather Service alert on the
// Marion County zone, or when the Ocala point forecast for the next 48
// hours has an overnight low of 36°F or below, or mentions frost or freeze.
// Coordinates 29.19,-82.14 resolve to forecast zone FLZ240 and county FLC083.

const OCALA_LAT = 29.19;
const OCALA_LON = -82.14;
const POINT_URL = `https://api.weather.gov/points/${OCALA_LAT},${OCALA_LON}`;
const DETAILS_URL = `https://forecast.weather.gov/MapClick.php?lat=${OCALA_LAT}&lon=${OCALA_LON}`;
const USER_AGENT = 'ShaleyGardens.com (hello@shaleygardens.com)';
const FROST_LOW_F = 36;
const FORECAST_WINDOW_MS = 48 * 60 * 60 * 1000;

const SEVERE_EVENT = /^(tornado|severe thunderstorm|flash flood|areal flood|coastal flood|lakeshore flood|river flood|flood|tropical storm|hurricane|storm surge|extreme wind|high wind|winter storm|ice storm|blizzard|typhoon)\b/i;
const COLD_EVENT = /^(frost advisory|frost warning|freeze warning|freeze watch|hard freeze warning|hard freeze watch|wind chill advisory|wind chill warning|wind chill watch|extreme cold warning|extreme cold watch|extreme cold advisory|cold weather advisory)\b/i;

const PRIORITY = [
  'Tornado Warning',
  'Extreme Wind Warning',
  'Hurricane Warning',
  'Storm Surge Warning',
  'Severe Thunderstorm Warning',
  'Flash Flood Warning',
  'Tornado Watch',
  'Hurricane Watch',
  'Storm Surge Watch',
  'Tropical Storm Warning',
  'Blizzard Warning',
  'Ice Storm Warning',
  'Winter Storm Warning',
  'Severe Thunderstorm Watch',
  'Flash Flood Watch',
  'Tropical Storm Watch',
  'Flood Warning',
  'High Wind Warning',
  'Flood Watch',
  'High Wind Watch',
  'Winter Storm Watch',
  'Coastal Flood Warning',
  'Coastal Flood Watch',
  'Flood Advisory',
  'Coastal Flood Advisory',
  'Hard Freeze Warning',
  'Freeze Warning',
  'Extreme Cold Warning',
  'Wind Chill Warning',
  'Hard Freeze Watch',
  'Freeze Watch',
  'Extreme Cold Watch',
  'Wind Chill Watch',
  'Frost Advisory',
  'Cold Weather Advisory',
  'Wind Chill Advisory',
];

const EVENT_ES = {
  'Frost Advisory': 'un aviso de helada',
  'Frost Warning': 'una advertencia de helada',
  'Freeze Warning': 'una advertencia de congelación',
  'Freeze Watch': 'una vigilancia de congelación',
  'Hard Freeze Warning': 'una advertencia de helada fuerte',
  'Hard Freeze Watch': 'una vigilancia de helada fuerte',
  'Wind Chill Advisory': 'un aviso de sensación térmica',
  'Wind Chill Warning': 'una advertencia de sensación térmica',
  'Wind Chill Watch': 'una vigilancia de sensación térmica',
  'Extreme Cold Warning': 'una advertencia de frío extremo',
  'Extreme Cold Watch': 'una vigilancia de frío extremo',
  'Extreme Cold Advisory': 'un aviso de frío extremo',
  'Cold Weather Advisory': 'un aviso de frío',
  'Tornado Warning': 'una advertencia de tornado',
  'Tornado Watch': 'una vigilancia de tornado',
  'Severe Thunderstorm Warning': 'una advertencia de tormenta severa',
  'Severe Thunderstorm Watch': 'una vigilancia de tormenta severa',
  'Flash Flood Warning': 'una advertencia de inundación repentina',
  'Flash Flood Watch': 'una vigilancia de inundación repentina',
  'Flood Warning': 'una advertencia de inundación',
  'Flood Watch': 'una vigilancia de inundación',
  'Flood Advisory': 'un aviso de inundación',
  'Coastal Flood Warning': 'una advertencia de inundación costera',
  'Coastal Flood Watch': 'una vigilancia de inundación costera',
  'Coastal Flood Advisory': 'un aviso de inundación costera',
  'Tropical Storm Warning': 'una advertencia de tormenta tropical',
  'Tropical Storm Watch': 'una vigilancia de tormenta tropical',
  'Hurricane Warning': 'una advertencia de huracán',
  'Hurricane Watch': 'una vigilancia de huracán',
  'Storm Surge Warning': 'una advertencia de marejada ciclónica',
  'Storm Surge Watch': 'una vigilancia de marejada ciclónica',
  'High Wind Warning': 'una advertencia de viento fuerte',
  'High Wind Watch': 'una vigilancia de viento fuerte',
  'Extreme Wind Warning': 'una advertencia de viento extremo',
  'Winter Storm Warning': 'una advertencia de tormenta invernal',
  'Winter Storm Watch': 'una vigilancia de tormenta invernal',
  'Ice Storm Warning': 'una advertencia de tormenta de hielo',
  'Blizzard Warning': 'una advertencia de ventisca',
};

const SKY_EN = {
  Clear: 'under clear skies',
  Sunny: 'under sunny skies',
  'Mostly Clear': 'under mostly clear skies',
  'Mostly Sunny': 'under mostly sunny skies',
  'Partly Cloudy': 'under partly cloudy skies',
  'Mostly Cloudy': 'under mostly cloudy skies',
  Cloudy: 'under cloudy skies',
};

const SKY_ES = {
  Clear: 'cielo despejado',
  Sunny: 'cielo soleado',
  'Mostly Clear': 'cielo mayormente despejado',
  'Mostly Sunny': 'cielo mayormente soleado',
  'Partly Cloudy': 'cielo parcialmente nublado',
  'Mostly Cloudy': 'cielo mayormente nublado',
  Cloudy: 'cielo nublado',
};

const FROST_ES = {
  'patchy frost': 'helada dispersa',
  'areas of frost': 'zonas con helada',
  'widespread frost': 'helada generalizada',
  'light frost': 'helada ligera',
  'hard frost': 'helada fuerte',
  frost: 'helada',
};

const DAY_ES = {
  Monday: 'lunes',
  Tuesday: 'martes',
  Wednesday: 'miércoles',
  Thursday: 'jueves',
  Friday: 'viernes',
  Saturday: 'sábado',
  Sunday: 'domingo',
};

const NAMED_PERIOD_ES = {
  Today: 'Hoy',
  Tonight: 'Esta noche',
  Overnight: 'Esta madrugada',
  'This Afternoon': 'Esta tarde',
  'This Morning': 'Esta mañana',
  'This Evening': 'Esta noche',
};

const TIP = {
  en: 'Cover tender plants before sunset. Drape covers to the ground, water the soil the day before, keep plastic off the leaves, and uncover them in the morning.',
  es: 'Cubra las plantas tiernas antes del anochecer. Extienda las cubiertas hasta el suelo, riegue la tierra el día anterior, no ponga plástico sobre las hojas y destápelas por la mañana.',
};

function classifyEvent(event) {
  const name = String(event || '').trim();
  if (!name || /\btest\b/i.test(name)) return null;
  if (SEVERE_EVENT.test(name)) return 'severe';
  if (COLD_EVENT.test(name)) return 'frost';
  return null;
}

function isNwsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.hostname === 'api.weather.gov' && !url.username && !url.password;
  } catch {
    return false;
  }
}

function zoneCode(value) {
  if (typeof value !== 'string' || !isNwsUrl(value)) return '';
  const match = /\/([A-Z]{2}[CZ]\d{3})$/i.exec(value.trim());
  return match ? match[1].toUpperCase() : '';
}

function plain(text, max) {
  const cleaned = String(text || '').replace(/[\u0000-\u001F]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleaned) return '';
  if (cleaned.length <= max) return cleaned;
  const cut = cleaned.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  const short = (space > max * 0.6 ? cut.slice(0, space) : cut).trimEnd();
  return `${short}…`;
}

function tempF(period) {
  const value = Number(period && period.temperature);
  if (!Number.isFinite(value)) return null;
  const unit = String((period && period.temperatureUnit) || 'F').replace('°', '').trim().toUpperCase();
  if (unit === 'C') return Math.round((value * 9) / 5 + 32);
  if (unit !== 'F') return null;
  return value;
}

function inWindow(period, now) {
  const start = Date.parse(period && period.startTime);
  const end = Date.parse(period && period.endTime);
  if (!Number.isFinite(start) || !Number.isFinite(end)) return false;
  return end > now.getTime() && start < now.getTime() + FORECAST_WINDOW_MS;
}

function coldMention(period) {
  const text = `${(period && period.shortForecast) || ''} ${(period && period.detailedForecast) || ''}`;
  const frost = text.match(/\b((?:patchy|areas of|widespread|light|hard)\s+frost|frost)\b/i);
  if (frost) return { kind: 'frost', phrase: frost[1].toLowerCase().replace(/\s+/g, ' ') };
  if (/\bfreez(?:e|ing)\b/i.test(text)) return { kind: 'freeze', phrase: 'freezing temperatures' };
  return null;
}

function evaluateForecast(periods, now) {
  const windowed = (Array.isArray(periods) ? periods : []).filter((period) => inWindow(period, now));
  const byStart = (left, right) => Date.parse(left.period.startTime) - Date.parse(right.period.startTime);
  const nights = windowed
    .filter((period) => period.isDaytime === false)
    .map((period) => ({ period, temp: tempF(period) }))
    .filter((item) => item.temp != null && item.temp <= FROST_LOW_F)
    .sort(byStart);
  const mentions = windowed
    .map((period) => ({ period, mention: coldMention(period) }))
    .filter((item) => item.mention)
    .sort(byStart);
  if (!nights.length && !mentions.length) return null;
  const night = nights[0] || null;
  const mention = mentions[0] || null;
  const primary = (night && night.period) || mention.period;
  return {
    name: primary.name || '',
    startTime: primary.startTime || '',
    endTime: primary.endTime || '',
    temperature: night ? night.temp : null,
    shortForecast: String((night ? night.period.shortForecast : primary.shortForecast) || ''),
    coldMention: mention ? mention.mention : null,
    coldPeriodName: mention ? (mention.period.name || '') : '',
  };
}

function periodNameEn(name) {
  const text = String(name || '').trim();
  return text || 'The next cold period';
}

function periodNameEs(name) {
  const text = String(name || '').trim();
  if (NAMED_PERIOD_ES[text]) return NAMED_PERIOD_ES[text];
  const parts = text.split(' ');
  const day = DAY_ES[parts[0]];
  if (!day) return 'En las próximas horas';
  if (parts.length === 1) return `El ${day}`;
  if (parts[1] === 'Night') return `El ${day} por la noche`;
  if (parts[1] === 'Morning') return `El ${day} por la mañana`;
  if (parts[1] === 'Afternoon') return `El ${day} por la tarde`;
  return 'En las próximas horas';
}

function enForecastSummary(hit) {
  const sentences = [];
  const namedLow = hit.temperature != null && hit.temperature <= FROST_LOW_F;
  if (namedLow) {
    const sky = SKY_EN[hit.shortForecast];
    const when = periodNameEn(hit.name);
    sentences.push(
      sky
        ? `${when} in the Ocala area, the National Weather Service forecasts a low around ${hit.temperature}°F ${sky}.`
        : `${when} in the Ocala area, the National Weather Service forecasts a low around ${hit.temperature}°F.`
    );
  }
  if (hit.coldMention) {
    const needsWhen = !namedLow || (hit.coldPeriodName && hit.coldPeriodName !== hit.name);
    const during = needsWhen && hit.coldPeriodName ? ` during ${periodNameEn(hit.coldPeriodName)}` : '';
    if (hit.coldMention.kind === 'frost') {
      sentences.push(`The forecast mentions ${hit.coldMention.phrase}${during}.`);
    } else {
      sentences.push(`The forecast mentions freezing temperatures${during}.`);
    }
  }
  return sentences.join(' ');
}

function esForecastSummary(hit) {
  const sentences = [];
  const namedLow = hit.temperature != null && hit.temperature <= FROST_LOW_F;
  if (namedLow) {
    const sky = SKY_ES[hit.shortForecast];
    const when = periodNameEs(hit.name);
    sentences.push(
      sky
        ? `${when}, en la zona de Ocala, el Servicio Meteorológico Nacional prevé una mínima de unos ${hit.temperature} °F, con ${sky}.`
        : `${when}, en la zona de Ocala, el Servicio Meteorológico Nacional prevé una mínima de unos ${hit.temperature} °F.`
    );
  }
  if (hit.coldMention) {
    const needsWhen = !namedLow || (hit.coldPeriodName && hit.coldPeriodName !== hit.name);
    const during = needsWhen && hit.coldPeriodName
      ? ` durante ${periodNameEs(hit.coldPeriodName).toLocaleLowerCase('es')}`
      : '';
    if (hit.coldMention.kind === 'frost') {
      const phrase = FROST_ES[hit.coldMention.phrase] || 'helada';
      sentences.push(`El pronóstico menciona ${phrase}${during}.`);
    } else {
      sentences.push(`El pronóstico menciona temperaturas de congelación${during}.`);
    }
  }
  return sentences.join(' ');
}

function formatWhen(iso, lang) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(lang === 'es' ? 'es-US' : 'en-US', {
    timeZone: 'America/New_York',
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  }).format(date);
}

function eventPhraseEs(event) {
  if (EVENT_ES[event]) return EVENT_ES[event];
  if (/flood/i.test(event || '')) {
    if (/watch/i.test(event)) return 'una vigilancia de inundación';
    if (/advisory/i.test(event)) return 'un aviso de inundación';
    return 'una advertencia de inundación';
  }
  return 'una alerta meteorológica';
}

function composedEn(alert) {
  const until = formatWhen(alert.ends, 'en');
  const event = alert.event || 'Weather alert';
  if (until) return `The National Weather Service has a ${event} in effect for the Ocala area until ${until}.`;
  return `The National Weather Service has a ${event} in effect for the Ocala area.`;
}

function composedEs(alert) {
  const until = formatWhen(alert.ends, 'es');
  const phrase = eventPhraseEs(alert.event);
  if (until) return `El Servicio Meteorológico Nacional tiene ${phrase} para la zona de Ocala, vigente hasta ${until}.`;
  return `El Servicio Meteorológico Nacional tiene ${phrase} para la zona de Ocala.`;
}

function priorityOf(alert) {
  const index = PRIORITY.indexOf(alert.event);
  if (index >= 0) return index;
  return alert.level === 'severe' ? 400 : 500;
}

function normalizeAlert(feature, now) {
  const props = feature && feature.properties;
  if (!props || typeof props.event !== 'string') return null;
  const level = classifyEvent(props.event);
  if (!level) return null;
  if (String(props.status || 'Actual') !== 'Actual') return null;
  if (/cancel|error/i.test(String(props.messageType || ''))) return null;
  if (/^past$/i.test(String(props.urgency || ''))) return null;
  const ends = Date.parse(props.ends || props.expires || '');
  if (Number.isFinite(ends) && ends <= now.getTime()) return null;
  return {
    id: String(feature.id || ''),
    event: props.event.trim(),
    headline: typeof props.headline === 'string' ? props.headline : '',
    ends: props.ends || props.expires || '',
    level,
  };
}

function dismissKeyFor(top, forecastHit) {
  const parts = [];
  if (top) {
    const raw = top.id || `${top.event}-${top.ends}`;
    parts.push(`a:${raw.replace(/[^a-zA-Z0-9:._-]/g, '').slice(-96) || 'alert'}`);
  }
  if (forecastHit) {
    const raw = String(forecastHit.endTime || forecastHit.startTime || '');
    parts.push(`f:${raw.replace(/[^0-9T:+-]/g, '').slice(0, 40) || 'cold'}`);
  }
  return parts.join('|').slice(0, 180);
}

function labelFor(level, event, mentionKind) {
  if (level === 'severe') return { en: 'Severe weather', es: 'Tiempo severo' };
  if (/\bfreeze\b/i.test(event || '') || (!event && mentionKind === 'freeze')) {
    return { en: 'Freeze alert', es: 'Alerta de congelación' };
  }
  if (/\b(wind chill|extreme cold|cold weather)\b/i.test(event || '')) {
    return { en: 'Cold alert', es: 'Alerta de frío' };
  }
  return { en: 'Frost alert', es: 'Alerta de helada' };
}

function dismissFor(level, lang) {
  if (lang === 'es') return level === 'severe' ? 'Cerrar la alerta de tiempo severo' : 'Cerrar la alerta de helada';
  return level === 'severe' ? 'Dismiss severe weather alert' : 'Dismiss frost alert';
}

function copyFor(lang, label, summary, tip, level) {
  return {
    label,
    summary,
    tip: tip || '',
    link: lang === 'es' ? 'Detalles del Servicio Meteorológico Nacional' : 'National Weather Service details',
    dismiss: dismissFor(level, lang),
  };
}

function enSummary(top, also, forecastHit) {
  const parts = [];
  if (top) parts.push(plain(top.headline, 320) || composedEn(top));
  if (also) parts.push(`A ${also.event} is also in effect.`);
  if (forecastHit && (!top || top.level === 'severe')) parts.push(enForecastSummary(forecastHit));
  return parts.filter(Boolean).join(' ');
}

function esSummary(top, also, forecastHit) {
  const parts = [];
  if (top) parts.push(composedEs(top));
  if (also) parts.push(`También hay ${eventPhraseEs(also.event)}.`);
  if (forecastHit && (!top || top.level === 'severe')) parts.push(esForecastSummary(forecastHit));
  return parts.filter(Boolean).join(' ');
}

function buildNotice({ periods, features, now } = {}) {
  const moment = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const forecastHit = evaluateForecast(periods, moment);
  const alerts = (Array.isArray(features) ? features : [])
    .map((feature) => normalizeAlert(feature, moment))
    .filter(Boolean)
    .sort((left, right) => priorityOf(left) - priorityOf(right) || left.event.localeCompare(right.event));
  const top = alerts[0] || null;
  if (!top && !forecastHit) return { show: false };

  const level = top ? top.level : 'frost';
  const also = top && top.level === 'severe' ? alerts.find((item) => item.level === 'frost') : null;
  const enText = enSummary(top, also, forecastHit);
  const esText = esSummary(top, also, forecastHit);
  if (!enText || !esText) return { show: false };

  const mentionKind = forecastHit && forecastHit.coldMention ? forecastHit.coldMention.kind : '';
  const labels = labelFor(level, top ? top.event : '', mentionKind);
  // The plant tip belongs with frost, freeze, and any cold forecast.
  // A tornado or flood alert on its own stays focused on that warning.
  const coldToo = level === 'frost' || Boolean(also) || Boolean(forecastHit);
  return {
    show: true,
    level,
    dismissKey: dismissKeyFor(top, forecastHit),
    detailsUrl: DETAILS_URL,
    en: copyFor('en', labels.en, enText, coldToo ? TIP.en : '', level),
    es: copyFor('es', labels.es, esText, coldToo ? TIP.es : '', level),
  };
}

async function readNws(url, fetchImpl) {
  if (!isNwsUrl(url)) throw new Error('weather url');
  const response = await fetchImpl(url, {
    headers: {
      'User-Agent': USER_AGENT,
      Accept: 'application/geo+json',
    },
    redirect: 'follow',
    signal: AbortSignal.timeout(4000),
  });
  if (!response || response.ok !== true) throw new Error('weather status');
  if (typeof response.url === 'string' && response.url && !isNwsUrl(response.url)) throw new Error('weather redirect');
  const data = await response.json();
  if (!data || typeof data !== 'object') throw new Error('weather json');
  return data;
}

async function loadWeatherNotice({ fetch: fetchImpl, now } = {}) {
  const fetchFn = fetchImpl || globalThis.fetch;
  if (typeof fetchFn !== 'function') throw new Error('weather fetch');
  const moment = now instanceof Date && !Number.isNaN(now.getTime()) ? now : new Date();
  const points = await readNws(POINT_URL, fetchFn);
  const props = points && points.properties ? points.properties : {};
  const forecastUrl = isNwsUrl(props.forecast) ? props.forecast : '';
  const zones = [zoneCode(props.county), zoneCode(props.forecastZone)].filter(Boolean);
  const alertsUrl = zones.length
    ? `https://api.weather.gov/alerts/active?zone=${zones.join(',')}`
    : `https://api.weather.gov/alerts/active?point=${OCALA_LAT},${OCALA_LON}`;

  const [forecastResult, alertsResult] = await Promise.allSettled([
    forecastUrl ? readNws(forecastUrl, fetchFn) : Promise.reject(new Error('no forecast')),
    readNws(alertsUrl, fetchFn),
  ]);
  if (forecastResult.status === 'rejected' && alertsResult.status === 'rejected') {
    throw new Error('weather unavailable');
  }

  const periods = forecastResult.status === 'fulfilled'
    ? (((forecastResult.value || {}).properties || {}).periods || [])
    : [];
  const features = alertsResult.status === 'fulfilled'
    ? ((alertsResult.value || {}).features || [])
    : [];
  return buildNotice({ periods, features, now: moment });
}

module.exports = {
  FROST_LOW_F,
  FORECAST_WINDOW_MS,
  USER_AGENT,
  DETAILS_URL,
  POINT_URL,
  classifyEvent,
  buildNotice,
  loadWeatherNotice,
};
