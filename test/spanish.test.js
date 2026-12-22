const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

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

test('every public page has a language switch, lang, and hreflang', () => {
  const files = walk(root);
  assert.ok(files.length >= 16);
  for (const file of files) {
    const html = fs.readFileSync(file, 'utf8');
    const rel = path.relative(root, file);
    const spanish = rel === 'es' || rel.startsWith(`es${path.sep}`);
    assert.match(html, spanish ? /<html lang="es">/ : /<html lang="en">/, rel);
    assert.match(html, /class="lang-switch"/, rel);
    assert.match(html, /rel="alternate" hreflang="en"/, rel);
    assert.match(html, /rel="alternate" hreflang="es"/, rel);
    assert.match(html, /rel="alternate" hreflang="x-default"/, rel);
    assert.match(html, /property="og:locale"/, rel);
    assert.match(html, /property="og:locale:alternate"/, rel);
    if (spanish) {
      assert.match(html, /hreflang="es" lang="es" aria-current="true">ES</, rel);
      assert.match(html, /Calendario de siembra/, rel);
    } else {
      assert.match(html, /hreflang="en" lang="en" aria-current="true">EN</, rel);
      assert.match(html, /Planting calendar/, rel);
    }
  }
});

test('the Spanish home is translated and the English home stays English', () => {
  const home = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const spanish = fs.readFileSync(path.join(root, 'es/index.html'), 'utf8');
  const chat = fs.readFileSync(path.join(root, 'js/chat.js'), 'utf8');
  assert.match(home, /Your friendly garden helper for Ocala and Central Florida/);
  assert.match(home, /What can I plant in December\?/);
  assert.match(spanish, /Su ayudante amable de jardinería para Ocala y el centro de Florida/);
  assert.match(spanish, /¿Qué puedo sembrar en diciembre\?/);
  assert.match(spanish, /Suscribirme/);
  assert.match(spanish, /La guía en PDF está en inglés/);
  assert.match(spanish, /href="\/guides\/2026-12-planting-guide\.pdf"/);
  assert.match(chat, /lang === 'es' \? 'es' : 'en'/);
  assert.match(chat, /JSON\.stringify\(\{ message, history, lang \}\)/);
  assert.match(fs.readFileSync(path.join(root, 'api/chat.js'), 'utf8'), /Reply only in natural Latin American Spanish/);
});

test('Spanish guide pages are translated and newsletter issues stay English inside a Spanish shell', () => {
  const calendar = fs.readFileSync(path.join(root, 'es/calendar.html'), 'utf8');
  const freeze = fs.readFileSync(path.join(root, 'es/freeze.html'), 'utf8');
  const lawns = fs.readFileSync(path.join(root, 'es/lawns.html'), 'utf8');
  const fall = fs.readFileSync(path.join(root, 'es/fall-vegetables.html'), 'utf8');
  const guides = fs.readFileSync(path.join(root, 'es/guides/index.html'), 'utf8');
  assert.match(calendar, /id="january"/);
  assert.match(calendar, /id="december"/);
  assert.match(calendar, /Fáciles de trasplantar/);
  assert.match(calendar, /hierba de San Agustín|guisantes ingleses/);
  assert.match(freeze, /Pregúntele a Shaley sobre esto/);
  assert.match(freeze, /href="\/es\/\?ask=freeze"/);
  assert.match(lawns, /pasto bahía/);
  assert.match(lawns, /0\.7 libras de nitrógeno de disponibilidad rápida/);
  assert.match(fall, /Los sweet peas son una ornamental, no una hortaliza/);
  assert.match(guides, /Las guías en PDF están en inglés/);
  assert.match(guides, /href="\/es\/guides" aria-current="page"/);

  const archive = fs.readFileSync(path.join(root, 'es/newsletters/index.html'), 'utf8');
  const issue = fs.readFileSync(path.join(root, 'es/newsletters/2026-12-december/index.html'), 'utf8');
  assert.match(archive, /Los números del boletín están en inglés/);
  assert.match(archive, /December in your Central Florida garden/);
  assert.match(issue, /Este número del boletín está en inglés/);
  assert.match(issue, /Hello from Shaley Gardens/);
  assert.match(issue, /Todos los boletines/);
});
