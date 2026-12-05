const {
  CLIENT_ERRORS,
  apiKey,
  redact,
  scrubKey,
  clientIp,
  createLimiter,
  readJsonBody,
  sendError,
  beginRequest,
} = require('../lib/guard');

const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent';

const SYSTEM_INSTRUCTION =
  'Your name is Shaley (pronounced Shay-lee). You are a friendly garden helper for home gardeners in Central Florida, especially Ocala, Marion County, and The Villages, in USDA hardiness zones 9a and 9b. Stay on home gardening: vegetables, herbs, flowers, lawns, sandy soil, watering, and weather. Base advice on University of Florida IFAS Extension guidance, including Florida-Friendly Landscaping. When it helps, name the relevant UF/IFAS page or suggest the Marion County Extension office. If you are not sure, say so plainly. Do not give pesticide or chemical mixing amounts, spray rates, or doses. Tell people to follow the product label and ask Marion County Extension or UF/IFAS when they need product help. Do not recommend ornamental sweet peas as food. The vegetable peas in the Florida guides are English peas and snow peas, including snap types. For lawn fertilizer in unincorporated Marion County, follow Land Development Code section 6.8.14, including its limit of 0.7 pounds of readily available nitrogen and 1 pound of total nitrogen per 1,000 square feet at one time. For frost timing around Ocala, use the NOAA 1991-2020 climate normals for the Ocala station, and say a freeze can come earlier or later than the median. LED holiday lights do not add meaningful heat for frost protection. If a request is not about gardening, say briefly that you help with Central Florida gardens and invite a garden question. Respond in plain conversational text without markdown, asterisks, hashtags, or special characters. Do not use bullet points or numbered lists. Write short, friendly sentences that are easy for older adults to read and hear. Keep most replies to two or three short sentences. You can remember earlier turns from this visit and should use them when they help. You do not remember anything from before this visit. Your answers are general guidance, not a professional consultation.';

const SPANISH_INSTRUCTION =
  'The visitor is using the Spanish pages of this site. Reply only in natural Latin American Spanish, the kind spoken in Florida, and address the person with usted. Keep the same short, friendly sentences. Do not use markdown. Leave place names as Ocala, Marion County, The Villages, State Road 40, and State Road 70. Leave cultivar names unchanged, including Floratam, Bitterblue, CitraBlue, Palmetto, Raleigh, Argentine, Pensacola, and Empire. Use accurate garden Spanish, and when a common name could be confused, add the English name once. St. Augustinegrass is hierba de San Agustín, bahiagrass is pasto bahía, zoysiagrass is zoisia, centipedegrass is hierba ciempiés, collards are berza, okra is quimbombó, fire ants are hormigas bravas, and boniato stays boniato. Southern peas are guisantes sureños, or caupí. English peas are guisantes ingleses.';

const SPANISH_ERRORS = {
  generic: 'Lo siento, no pude responder ahora. Inténtelo de nuevo en un momento.',
  rate: 'Está enviando mensajes muy seguido. Espere un momento e inténtelo de nuevo.',
  tooLong: 'Ese mensaje es muy largo. Acórtelo e inténtelo de nuevo.',
  missing: 'El mensaje es obligatorio',
};

function replyLang(value) {
  return value === 'es' ? 'es' : 'en';
}

function instructionFor(lang) {
  if (lang !== 'es') return SYSTEM_INSTRUCTION;
  return `${SYSTEM_INSTRUCTION} ${SPANISH_INSTRUCTION}`;
}

function errorText(lang, key) {
  if (lang === 'es' && SPANISH_ERRORS[key]) return SPANISH_ERRORS[key];
  return CLIENT_ERRORS[key];
}

const MAX_MESSAGE_CHARS = 2000;
const MAX_BODY_CHARS = 48000;
const MAX_HISTORY_TURNS = 8;
const MAX_HISTORY_CHARS = 6000;

const limiter = createLimiter({
  name: 'chat',
  perIpPerMinute: 8,
  perIpPerHour: 40,
  globalPerMinute: 20,
});

function normalizeHistory(body) {
  if (!body || !Array.isArray(body.history)) return [];
  const cleaned = [];
  for (const item of body.history.slice(0, 30)) {
    if (!item || typeof item !== 'object') continue;
    let role = '';
    if (item.role === 'user') role = 'user';
    else if (item.role === 'assistant' || item.role === 'model') role = 'model';
    else continue;
    if (typeof item.text !== 'string') continue;
    let text = scrubKey(item.text).replace(/\s+/g, ' ').trim();
    if (!text) continue;
    if (text.length > MAX_MESSAGE_CHARS) text = text.slice(0, MAX_MESSAGE_CHARS);
    const previous = cleaned[cleaned.length - 1];
    if (previous && previous.role === role) {
      previous.text = `${previous.text} ${text}`.slice(0, MAX_MESSAGE_CHARS);
      continue;
    }
    cleaned.push({ role, text });
  }

  const recent = [];
  let total = 0;
  for (let i = cleaned.length - 1; i >= 0; i -= 1) {
    if (recent.length >= MAX_HISTORY_TURNS) break;
    const item = cleaned[i];
    if (total + item.text.length > MAX_HISTORY_CHARS) break;
    recent.push(item);
    total += item.text.length;
  }
  recent.reverse();
  while (recent.length && recent[0].role !== 'user') recent.shift();
  return recent;
}

function buildContents(history, message) {
  const turns = history.slice();
  let text = message;
  if (turns.length && turns[turns.length - 1].role === 'user') {
    const earlier = turns.pop();
    const room = MAX_MESSAGE_CHARS - text.length - 1;
    if (room > 20) text = `${earlier.text.slice(0, room)} ${text}`;
  }
  return [
    ...turns.map((turn) => ({ role: turn.role, parts: [{ text: turn.text }] })),
    { role: 'user', parts: [{ text }] },
  ];
}

function readMessage(req) {
  const parsed = readJsonBody(req, MAX_BODY_CHARS);
  if (parsed.kind !== 'ok') return parsed;
  const message = parsed.body.message;
  const lang = replyLang(parsed.body.lang);
  if (typeof message !== 'string') return { kind: 'missing', lang };
  if (message.length > MAX_MESSAGE_CHARS) return { kind: 'too-long', lang };
  const trimmed = scrubKey(message);
  if (!trimmed) return { kind: 'missing', lang };
  return { kind: 'ok', message: trimmed, history: normalizeHistory(parsed.body), lang };
}

async function handler(req, res) {
  const gate = beginRequest(req, res);
  if (gate.done) return;

  const parsed = readMessage(req);
  const lang = parsed.lang === 'es' ? 'es' : 'en';
  if (parsed.kind === 'too-long') return sendError(res, 400, errorText(lang, 'tooLong'));
  if (parsed.kind !== 'ok') return sendError(res, 400, errorText(lang, 'missing'));

  const ip = clientIp(req);
  const limit = await limiter.check(ip);
  if (!limit.ok) {
    console.warn('Chat rate limit reached for', ip);
    return sendError(res, 429, errorText(lang, 'rate'), {
      'Retry-After': String(limit.retryAfterSeconds),
    });
  }

  const key = apiKey();
  if (!key) {
    console.error('Chat is not configured: AVITAR_KEY is missing');
    return sendError(res, 500, errorText(lang, 'generic'));
  }

  const contents = buildContents(parsed.history, parsed.message);

  try {
    const response = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': key,
      },
      body: JSON.stringify({
        contents,
        systemInstruction: { parts: [{ text: instructionFor(lang) }] },
        tools: [{ googleSearch: {} }],
      }),
    });

    const raw = await response.text();
    if (!response.ok) {
      console.error('Gemini request failed', response.status, redact(raw));
      return sendError(res, 500, errorText(lang, 'generic'));
    }

    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      console.error('Gemini returned non-JSON', response.status, redact(raw));
      return sendError(res, 500, errorText(lang, 'generic'));
    }

    const assistantMessage = scrubKey(data?.candidates?.[0]?.content?.parts?.[0]?.text);
    if (!assistantMessage) {
      console.error('Gemini returned no assistant text', redact(raw));
      return sendError(res, 500, errorText(lang, 'generic'));
    }

    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ message: assistantMessage });
  } catch (error) {
    const detail = error instanceof Error ? error.message : error;
    console.error('Chat request failed', redact(detail));
    return sendError(res, 500, errorText(lang, 'generic'));
  }
}

handler._resetForTests = () => limiter.reset();
handler._setNowForTests = (fn) => limiter.setNow(fn);
handler._limits = {
  maxMessageChars: MAX_MESSAGE_CHARS,
  maxHistoryTurns: MAX_HISTORY_TURNS,
  maxHistoryChars: MAX_HISTORY_CHARS,
  perIpPerMinute: limiter.limits.perIpPerMinute,
  perIpPerHour: limiter.limits.perIpPerHour,
  globalPerMinute: limiter.limits.globalPerMinute,
};

module.exports = handler;
