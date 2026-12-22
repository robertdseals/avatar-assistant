(() => {
  'use strict';

  const STORAGE_KEY = 'seedbook_state_v1';
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const STAGES = [
    { key: 'planned', label: 'Planned' },
    { key: 'seeded', label: 'Seeded' },
    { key: 'sprouted', label: 'Sprouted' },
    { key: 'hardening', label: 'Hardening Off' },
    { key: 'outside', label: 'Planted Out' },
    { key: 'harvesting', label: 'Harvesting' },
    { key: 'done', label: 'Finished' }
  ];

  const ICONS = {
    today: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="M20 12h2"/><path d="m19.07 4.93-1.41 1.41"/><path d="M15.947 12.65a4 4 0 0 0-5.925-4.128"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="4" rx="2"/><line x1="16" x2="16" y1="2" y2="6"/><line x1="8" x2="8" y1="2" y2="6"/><line x1="3" x2="21" y1="10" y2="10"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></svg>',
    plants: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 20h10"/><path d="M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z"/><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/></svg>',
    seeds: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h12l2 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7z"/><path d="M4 7h16"/><path d="M12 11v6"/><path d="M9 14c1.2 0 2.4.6 3 1.8.6-1.2 1.8-1.8 3-1.8"/></svg>',
    journal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/><path d="M8 7h6"/><path d="M8 11h8"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>'
  };

  let deferredInstallPrompt = null;
  let activeTab = 'today';
  let filters = {
    plantSearch: '',
    plantCat: 'all',
    plantMethod: 'all',
    calMethod: 'all',
    calOnlyMine: false,
    seedSearch: '',
    seedCat: 'all',
    journalSearch: '',
    journalType: 'all'
  };

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayLocal() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }

  function toISODate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function parseISODate(str) {
    if (!str) return todayLocal();
    const [y, m, d] = str.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }

  function addDays(date, days) {
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    d.setDate(d.getDate() + days);
    return d;
  }

  function diffDays(a, b) {
    const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((utcA - utcB) / 86400000);
  }

  function formatShortDate(d) {
    return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
  }

  function parseMMDD(mmdd, year) {
    const [m, d] = (mmdd || '02-25').split('-').map(Number);
    return new Date(year, (m || 2) - 1, d || 25);
  }

  function daysInYear(year) {
    return (year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)) ? 366 : 365;
  }

  function dayOfYear(d) {
    const start = new Date(d.getFullYear(), 0, 1);
    return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 1)) / 86400000);
  }

  function fmtTemp(f) {
    if (state.settings.units === 'metric') return `${Math.round((f - 32) * 5 / 9)}°C`;
    return `${Math.round(f)}°F`;
  }

  function fmtTempRange(arr) {
    if (!arr || arr.length < 2) return '—';
    return `${fmtTemp(arr[0])}–${fmtTemp(arr[1])}`;
  }

  function fmtDepth(inches) {
    if (inches == null) return '—';
    if (state.settings.units === 'metric') return `${(inches * 2.54).toFixed(inches < 0.3 ? 1 : 0)} cm`;
    if (inches === 0.125) return '1/8 in';
    if (inches === 0.25) return '1/4 in';
    if (inches === 0.5) return '1/2 in';
    return `${inches} in`;
  }

  function fmtSpace(inches) {
    if (inches == null) return '—';
    if (state.settings.units === 'metric') return `${Math.round(inches * 2.54)} cm`;
    return `${inches} in`;
  }

  function createDefaultState() {
    const yr = todayLocal().getFullYear();
    return {
      settings: {
        locationName: 'Ocala, FL',
        zip: '34471',
        zone: '9a',
        lastFrost: '02-25',
        firstFrost: '12-12',
        frostFree: false,
        units: 'imperial',
        setupDismissed: false
      },
      customPlants: [],
      seedPackets: [
        { id: 'pkt_1', plantId: 'cherry-tomato', variety: 'Sungold F1', brand: 'Johnny’s', year: yr, qty: 2, germNote: '95% tested', notes: 'Ultra-sweet orange cherries; stake tall.' },
        { id: 'pkt_2', plantId: 'bell-pepper', variety: 'California Wonder', brand: 'Botanical Interests', year: yr - 1, qty: 1, germNote: 'Use heat mat', notes: 'Thick walls; needs 80°F to sprout.' },
        { id: 'pkt_3', plantId: 'snap-pea', variety: 'Sugar Ann', brand: 'High Mowing', year: yr, qty: 3, germNote: 'Direct sow early', notes: 'Dwarf vines, crisp sweet pods.' },
        { id: 'pkt_4', plantId: 'carrot', variety: 'Nantes Scarlet', brand: 'Baker Creek', year: yr - 1, qty: 2, germNote: 'Keep damp 14d', notes: 'Cover row with burlap until green shows.' },
        { id: 'pkt_5', plantId: 'basil', variety: 'Genovese Compact', brand: 'Territorial', year: yr, qty: 2, germNote: 'High vigor', notes: 'Pinch tips every week for bushy growth.' },
        { id: 'pkt_6', plantId: 'marigold', variety: 'French Disco', brand: 'Renee’s Garden', year: yr - 2, qty: 1, germNote: 'Good', notes: 'Tuck near tomatoes for pollinators.' }
      ],
      plantings: [
        {
          id: 'bat_1',
          plantId: 'onion',
          variety: 'Walla Walla (Long-Day)',
          method: 'indoor_start',
          stage: 'planned',
          location: 'Seed Tray A',
          qty: '18 cells',
          startedDate: toISODate(addDays(todayLocal(), 7)),
          germRate: '',
          notes: 'Check grow light timer (15 hrs/day).'
        },
        {
          id: 'bat_2',
          plantId: 'garlic',
          variety: 'Music Hardneck',
          method: 'direct_sow',
          stage: 'outside',
          location: 'Raised Bed 2',
          qty: '24 cloves',
          startedDate: `${yr}-10-20`,
          germRate: '100%',
          notes: 'Mulched with 4" shredded oak leaves.'
        }
      ],
      journal: [
        {
          id: 'j_1',
          type: 'success',
          title: 'Early Sungold tomatoes crushed it!',
          plantId: 'cherry-tomato',
          date: `${yr}-08-18`,
          severity: 'high',
          resolved: false,
          harvestQty: '',
          harvestUnit: '',
          body: 'Starting indoors 7 weeks ahead with a heat mat gave thick sturdy stems. First ripe orange cluster was 2 weeks earlier than store starts.',
          photo: ''
        },
        {
          id: 'j_2',
          type: 'problem',
          title: 'Squash vine borer hit zucchini stem',
          plantId: 'zucchini',
          date: `${yr}-07-09`,
          severity: 'medium',
          resolved: false,
          harvestQty: '',
          harvestUnit: '',
          body: 'Noticed yellowish frass near soil line and midday wilt. Next season: wrap base in foil or cover with mesh netting until blooms open.',
          photo: ''
        },
        {
          id: 'j_3',
          type: 'harvest',
          title: 'Crisp fall Sugar Snap Peas',
          plantId: 'snap-pea',
          date: `${yr}-10-04`,
          severity: 'low',
          resolved: false,
          harvestQty: '1.8',
          harvestUnit: 'lbs',
          body: 'Fall succession sowing 10 weeks before frost stayed tender and super sweet after cool nights.',
          photo: ''
        }
      ],
      tasks: [
        { id: 't_1', title: 'Sanitize seed-starting trays & domes', due: toISODate(addDays(todayLocal(), 3)), done: false },
        { id: 't_2', title: 'Ocala Zone 9a frost dates are set — change them in Settings if you garden elsewhere', due: toISODate(todayLocal()), done: false },
        { id: 't_3', title: 'Check garlic bed mulch after heavy wind', due: toISODate(addDays(todayLocal(), 5)), done: false }
      ]
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      return {
        ...createDefaultState(),
        ...parsed,
        settings: { ...createDefaultState().settings, ...(parsed.settings || {}) }
      };
    } catch {
      return createDefaultState();
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      showToast('Storage almost full — try removing large journal photos.');
    }
  }

  function allPlants() {
    return [...window.SEEDBOOK_PLANTS, ...(state.customPlants || [])];
  }

  function getPlant(id) {
    return allPlants().find((p) => p.id === id) || null;
  }

  function getZoneProfile() {
    const z = window.SEEDBOOK_ZONES[state.settings.zone] || window.SEEDBOOK_ZONES['9a'];
    return z;
  }

  function getClimateBand() {
    if (state.settings.frostFree) return 'frostfree';
    return getZoneProfile().band || 'moderate';
  }

  function getFrostDates(year = todayLocal().getFullYear()) {
    return {
      lastFrost: parseMMDD(state.settings.lastFrost, year),
      firstFrost: parseMMDD(state.settings.firstFrost, year),
      frostFree: !!state.settings.frostFree
    };
  }

  // Returns exact Date ranges for a plant in the given year
  function computeWindows(plant, year = todayLocal().getFullYear()) {
    const { lastFrost, firstFrost, frostFree } = getFrostDates(year);
    const out = {};

    if (frostFree) {
      // Frost-free gardens flip cool-season to winter/fall & warm-season to spring/fall
      const isCool = plant.hardiness === 'hardy' || plant.hardiness === 'very-hardy';
      if (plant.indoorStart) {
        out.indoor = isCool
          ? [new Date(year, 8, 1), new Date(year, 9, 15)]
          : [new Date(year, 0, 15), new Date(year, 2, 1)];
      }
      if (plant.transplant) {
        out.transplant = isCool
          ? [new Date(year, 9, 15), new Date(year, 11, 1)]
          : [new Date(year, 2, 1), new Date(year, 3, 15)];
      }
      if (plant.directSow) {
        out.direct = isCool
          ? [new Date(year, 9, 1), new Date(year, 11, 15)]
          : [new Date(year, 2, 1), new Date(year, 4, 1)];
      }
      if (plant.fallSowBeforeFrost) {
        out.fall = [new Date(year, 0, 1), new Date(year, 2, 15)];
      }
      return out;
    }

    if (plant.indoorStart) {
      out.indoor = [addDays(lastFrost, plant.indoorStart[0] * 7), addDays(lastFrost, plant.indoorStart[1] * 7)];
      if (plant.hardenOffDays) {
        const txStart = plant.transplant ? addDays(lastFrost, plant.transplant[0] * 7) : addDays(out.indoor[1], 35);
        out.hardenOff = [addDays(txStart, -plant.hardenOffDays), txStart];
      }
    }
    if (plant.transplant) {
      out.transplant = [addDays(lastFrost, plant.transplant[0] * 7), addDays(lastFrost, plant.transplant[1] * 7)];
    }
    if (plant.directSow) {
      out.direct = [addDays(lastFrost, plant.directSow[0] * 7), addDays(lastFrost, plant.directSow[1] * 7)];
    }
    if (plant.fallSowBeforeFrost) {
      const fEnd = addDays(firstFrost, -plant.fallSowBeforeFrost * 7);
      out.fall = [addDays(fEnd, -21), fEnd];
    }
    return out;
  }

  function packetViability(packet) {
    const plant = getPlant(packet.plantId);
    const maxYrs = plant?.viabilityYears || window.SEEDBOOK_LONGEVITY[packet.plantId] || window.SEEDBOOK_LONGEVITY.default;
    const age = Math.max(0, todayLocal().getFullYear() - Number(packet.year || todayLocal().getFullYear()));
    if (age <= Math.max(1, maxYrs - 2)) return { label: 'Fresh', cls: 'badge-success', age, maxYrs };
    if (age <= maxYrs) return { label: 'Good', cls: 'badge-direct', age, maxYrs };
    if (age === maxYrs + 1) return { label: 'Test Germ', cls: 'badge-either', age, maxYrs };
    return { label: 'Aging', cls: 'badge-problem', age, maxYrs };
  }

  function methodBadge(method) {
    if (method === 'indoor_start') return '<span class="badge badge-indoor">Start Indoors</span>';
    if (method === 'direct_sow') return '<span class="badge badge-direct">Direct Sow</span>';
    return '<span class="badge badge-either">Indoor or Direct</span>';
  }

  function openIssuesCount() {
    return state.journal.filter((j) => j.type === 'problem' && !j.resolved).length;
  }

  function showToast(msg) {
    const root = document.getElementById('toastRoot');
    root.innerHTML = `<div class="toast">${escapeHtml(msg)}</div>`;
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => { root.innerHTML = ''; }, 2800);
  }

  function renderNav() {
    const issues = openIssuesCount();
    const tabs = [
      { id: 'today', label: 'Today', icon: ICONS.today },
      { id: 'calendar', label: 'Calendar', icon: ICONS.calendar },
      { id: 'plants', label: 'Plants', icon: ICONS.plants },
      { id: 'seeds', label: 'Seeds', icon: ICONS.seeds },
      { id: 'journal', label: 'Journal', icon: ICONS.journal, badge: issues }
    ];

    document.getElementById('sidebarNav').innerHTML = tabs.map((t) => `
      <button type="button" class="side-link ${activeTab === t.id ? 'active' : ''}" data-tab="${t.id}">
        ${t.icon}
        <span>${t.label}</span>
        ${t.badge ? `<span class="side-badge">${t.badge}</span>` : ''}
      </button>
    `).join('');

    document.getElementById('bottomNav').innerHTML = tabs.map((t) => `
      <button type="button" class="nav-tab ${activeTab === t.id ? 'active' : ''}" data-tab="${t.id}">
        ${t.icon}
        <span>${t.label}</span>
        ${t.badge ? '<span class="nav-dot" aria-label="Open issues"></span>' : ''}
      </button>
    `).join('');

    const { lastFrost, frostFree } = getFrostDates();
    document.getElementById('sidebarZonePill').textContent = state.settings.zone;
    document.getElementById('sidebarLocName').textContent = state.settings.locationName || 'My Garden';
    document.getElementById('sidebarFrostLine').textContent = frostFree ? 'Frost-free climate' : `Last frost ${formatShortDate(lastFrost)}`;
    document.getElementById('mobileZoneLabel').textContent = `Zone ${state.settings.zone}`;

    document.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        renderApp();
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
    });
  }

  function renderApp() {
    renderNav();
    const view = document.getElementById('appView');
    if (activeTab === 'today') view.innerHTML = renderToday();
    else if (activeTab === 'calendar') view.innerHTML = renderCalendar();
    else if (activeTab === 'plants') view.innerHTML = renderPlants();
    else if (activeTab === 'seeds') view.innerHTML = renderSeeds();
    else if (activeTab === 'journal') view.innerHTML = renderJournal();
    bindViewEvents();
  }

  // Computes active & upcoming planting events across both current and next calendar year
  function gatherTimingEvents() {
    const today = todayLocal();
    const yr = today.getFullYear();
    const active = [];
    const upcoming = [];

    for (const plant of allPlants()) {
      const years = [yr, yr + 1];
      let foundUpcomingForPlant = false;

      for (const y of years) {
        const w = computeWindows(plant, y);
        const candidates = [
          { kind: 'Start Indoors', cls: 'badge-indoor', range: w.indoor },
          { kind: 'Harden Off', cls: 'badge-either', range: w.hardenOff },
          { kind: 'Transplant Out', cls: 'badge-harvest', range: w.transplant },
          { kind: 'Direct Sow', cls: 'badge-direct', range: w.direct },
          { kind: 'Fall Sow', cls: 'badge-either', range: w.fall }
        ];
        for (const c of candidates) {
          if (!c.range) continue;
          const [start, end] = c.range;
          if (today >= start && today <= end) {
            active.push({ plant, ...c, start, end });
          } else if (start > today && !foundUpcomingForPlant) {
            const daysAway = diffDays(start, today);
            if (daysAway <= 115) {
              upcoming.push({ plant, ...c, start, end, daysAway });
              foundUpcomingForPlant = true;
            }
          }
        }
      }
    }

    upcoming.sort((a, b) => a.daysAway - b.daysAway);
    return { active, upcoming: upcoming.slice(0, 8) };
  }

  function renderToday() {
    const today = todayLocal();
    const { lastFrost, firstFrost, frostFree } = getFrostDates(today.getFullYear());
    let nextLastFrost = lastFrost;
    if (!frostFree && lastFrost < today) nextLastFrost = getFrostDates(today.getFullYear() + 1).lastFrost;
    const daysToLastFrost = diffDays(nextLastFrost, today);

    const { active, upcoming } = gatherTimingEvents();
    const activeBatches = state.plantings.filter((p) => p.stage !== 'done');
    const openIssues = openIssuesCount();
    const openTasks = state.tasks.filter((t) => !t.done).length;
    const totalSeeds = state.seedPackets.reduce((sum, p) => sum + Number(p.qty || 0), 0);

    const seasonWord = [11, 0, 1].includes(today.getMonth()) ? 'Winter Prep'
      : [2, 3, 4].includes(today.getMonth()) ? 'Spring Season'
      : [5, 6, 7].includes(today.getMonth()) ? 'High Summer'
      : 'Fall Harvest';

    const heroSub = frostFree
      ? `Frost-free Zone ${escapeHtml(state.settings.zone)} — enjoy cool crops in winter and warm crops in spring/fall.`
      : daysToLastFrost > 0
        ? `Zone ${escapeHtml(state.settings.zone)} · Next last spring frost is around ${formatShortDate(nextLastFrost)} (${daysToLastFrost} days away).`
        : `Zone ${escapeHtml(state.settings.zone)} · First fall frost average is ${formatShortDate(firstFrost)}.`;

    return `
      <section class="hero-banner">
        <img class="hero-bg-img" src="./assets/hero-banner.jpg" alt="" />
        <div class="hero-overlay">
          <div>
            <div class="hero-eyebrow">${seasonWord} · ${MONTHS[today.getMonth()]} ${today.getDate()}, ${today.getFullYear()}</div>
            <h1 class="hero-heading">${escapeHtml(state.settings.locationName || 'My Garden')}</h1>
            <p class="hero-copy">${heroSub}</p>
          </div>
          <div class="hero-stats">
            <div class="hero-stat-pill">
              <span class="hero-stat-label">Last Frost</span>
              <span class="hero-stat-val">${frostFree ? 'Frost-free' : formatShortDate(lastFrost)}</span>
            </div>
            <div class="hero-stat-pill">
              <span class="hero-stat-label">First Frost</span>
              <span class="hero-stat-val">${frostFree ? 'None' : formatShortDate(firstFrost)}</span>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="heroSetupBtn">
              ${ICONS.settings} Adjust Area
            </button>
          </div>
        </div>
      </section>

      ${window.ShaleyPlanner ? window.ShaleyPlanner.timingGuidesHtml() : ''}

      <div class="kpi-strip">
        <div class="kpi-tile" data-jump="seeds">
          <div class="kpi-num">${totalSeeds}</div>
          <div class="kpi-label">Seed packets in stash</div>
        </div>
        <div class="kpi-tile" data-jump="calendar">
          <div class="kpi-num gold">${active.length || upcoming.length}</div>
          <div class="kpi-label">${active.length ? 'Open planting windows' : 'Upcoming windows'}</div>
        </div>
        <div class="kpi-tile" data-jump="today">
          <div class="kpi-num">${activeBatches.length}</div>
          <div class="kpi-label">Active plantings</div>
        </div>
        <div class="kpi-tile" data-jump="journal">
          <div class="kpi-num ${openIssues ? 'warn' : ''}">${openIssues}</div>
          <div class="kpi-label">Open garden issues</div>
        </div>
      </div>

      ${active.length ? `
        <section class="section-block">
          <div class="section-head">
            <h2 class="section-title">Open Right Now in Your Area</h2>
            <button type="button" class="btn btn-secondary btn-xs" data-jump="calendar">Full Calendar</button>
          </div>
          <div class="window-list">
            ${active.slice(0, 6).map((ev) => `
              <div class="window-item">
                <div class="plant-emoji-box">${ev.plant.emoji}</div>
                <div class="window-meta">
                  <div class="window-title">
                    <span>${escapeHtml(ev.plant.name)}</span>
                    <span class="badge ${ev.cls}">${ev.kind}</span>
                  </div>
                  <div class="window-sub">Window: ${formatShortDate(ev.start)} – ${formatShortDate(ev.end)} · Germ ${fmtTempRange(ev.plant.germTempF)}</div>
                </div>
                <button type="button" class="btn btn-secondary btn-xs" data-open-plant="${ev.plant.id}">Guide</button>
              </div>
            `).join('')}
          </div>
        </section>
      ` : ''}

      <section class="section-block">
        <div class="section-head">
          <h2 class="section-title">${active.length ? 'Coming Up Next' : 'Next Seed & Sowing Windows'}</h2>
          <button type="button" class="btn btn-secondary btn-xs" data-jump="calendar">See Year Plan</button>
        </div>
        <div class="window-list">
          ${upcoming.map((ev) => `
            <div class="window-item">
              <div class="plant-emoji-box">${ev.plant.emoji}</div>
              <div class="window-meta">
                <div class="window-title">
                  <span>${escapeHtml(ev.plant.name)}</span>
                  <span class="badge ${ev.cls}">${ev.kind}</span>
                </div>
                <div class="window-sub">Starts ${formatShortDate(ev.start)} (${ev.daysAway}d away) · ${ev.plant.method === 'indoor_start' ? 'Indoors' : ev.plant.method === 'direct_sow' ? 'Direct' : 'Indoor/Direct'}</div>
              </div>
              <button type="button" class="btn btn-secondary btn-xs" data-open-plant="${ev.plant.id}">Guide</button>
            </div>
          `).join('')}
        </div>
      </section>

      <section class="section-block">
        <div class="section-head">
          <h2 class="section-title">Active Seed Starts &amp; Plantings</h2>
          <button type="button" class="btn btn-primary btn-sm" id="addBatchBtn">${ICONS.plus} Track Planting</button>
        </div>
        ${activeBatches.length ? `
          <div class="surface-grid cols-2">
            ${activeBatches.map(renderBatchCard).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <div class="empty-state-emoji">🌱</div>
            <strong>No active plantings yet</strong>
            <p style="margin:6px 0 12px;font-size:13px;">Start a tray indoors or log a direct-sown bed to track germination and harvest progress.</p>
            <button type="button" class="btn btn-primary btn-sm" id="emptyBatchBtn">${ICONS.plus} Start First Batch</button>
          </div>
        `}
      </section>

      ${window.ShaleyPlanner ? window.ShaleyPlanner.localGuidesHtml() : ''}

      <section class="section-block">
        <div class="section-head">
          <h2 class="section-title">Care Checklist (${openTasks} left)</h2>
          <button type="button" class="btn btn-secondary btn-xs" id="addTaskBtn">${ICONS.plus} Add Task</button>
        </div>
        <div class="card">
          ${state.tasks.length ? state.tasks.map((t) => `
            <div class="task-row">
              <button type="button" class="task-check ${t.done ? 'checked' : ''}" data-toggle-task="${t.id}" aria-label="Toggle task">
                ${t.done ? ICONS.check : ''}
              </button>
              <div class="task-body">
                <div class="task-title ${t.done ? 'checked' : ''}">${escapeHtml(t.title)}</div>
                ${t.due ? `<div class="task-meta">Due ${formatShortDate(parseISODate(t.due))}</div>` : ''}
              </div>
              <button type="button" class="btn btn-secondary btn-xs" data-del-task="${t.id}" aria-label="Delete task">${ICONS.trash}</button>
            </div>
          `).join('') : '<div style="font-size:13px;color:var(--ink-soft);text-align:center;padding:8px 0;">All caught up! Add watering, feeding, or potting-up reminders here.</div>'}
        </div>
      </section>
    `;
  }

  function renderBatchCard(b) {
    const plant = getPlant(b.plantId);
    const stageIdx = Math.max(0, STAGES.findIndex((s) => s.key === b.stage));
    const nextStage = STAGES[stageIdx + 1];
    return `
      <article class="batch-card">
        <div class="batch-top">
          <div class="batch-id-row">
            <div class="plant-emoji-box">${plant ? plant.emoji : '🌿'}</div>
            <div style="min-width:0">
              <div class="batch-name">${escapeHtml(b.variety || (plant ? plant.name : 'Crop'))}</div>
              <div class="batch-detail">${escapeHtml(plant ? plant.name : '')}${b.location ? ` · ${escapeHtml(b.location)}` : ''}${b.qty ? ` · ${escapeHtml(b.qty)}` : ''}</div>
            </div>
          </div>
          <span class="badge ${b.method === 'indoor_start' ? 'badge-indoor' : 'badge-direct'}">${STAGES[stageIdx].label}</span>
        </div>
        <div class="stage-track" aria-label="Stage progress">
          ${STAGES.slice(0, 6).map((_, i) => `
            <span class="stage-seg ${i < stageIdx ? 'done' : i === stageIdx ? 'current' : ''}"></span>
          `).join('')}
        </div>
        ${b.notes ? `<div style="font-size:12.5px;color:var(--ink-muted);">${escapeHtml(b.notes)}</div>` : ''}
        <div class="batch-footer">
          <span style="font-size:11.5px;color:var(--ink-soft);">Start: ${b.startedDate ? formatShortDate(parseISODate(b.startedDate)) : '—'}${b.germRate ? ` · Germ ${escapeHtml(b.germRate)}` : ''}</span>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-secondary btn-xs" data-log-batch="${b.id}">+ Log</button>
            <button type="button" class="btn btn-secondary btn-xs" data-edit-batch="${b.id}">Edit</button>
            ${nextStage ? `<button type="button" class="btn btn-primary btn-xs" data-advance-batch="${b.id}">→ ${nextStage.label}</button>` : ''}
          </div>
        </div>
      </article>
    `;
  }

  function renderCalendar() {
    const yr = todayLocal().getFullYear();
    const totalDays = daysInYear(yr);
    const todayPct = (dayOfYear(todayLocal()) / totalDays) * 100;
    const { lastFrost, firstFrost, frostFree } = getFrostDates(yr);
    const lastPct = (dayOfYear(lastFrost) / totalDays) * 100;
    const firstPct = (dayOfYear(firstFrost) / totalDays) * 100;

    const mySeedPlantIds = new Set(state.seedPackets.map((p) => p.plantId));
    let plants = allPlants();
    if (filters.calMethod !== 'all') {
      plants = plants.filter((p) => p.method === filters.calMethod || (filters.calMethod !== 'either' && p.method === 'either'));
    }
    if (filters.calOnlyMine) {
      plants = plants.filter((p) => mySeedPlantIds.has(p.id));
    }

    function barStyle(range, year) {
      if (!range) return null;
      const [s, e] = range;
      const yearStart = new Date(year, 0, 1);
      const yearEnd = new Date(year, 11, 31);
      const cs = s < yearStart ? yearStart : s;
      const ce = e > yearEnd ? yearEnd : e;
      if (cs > ce) return null;
      const left = (dayOfYear(cs) / totalDays) * 100;
      const width = Math.max(2.2, ((dayOfYear(ce) - dayOfYear(cs) + 1) / totalDays) * 100);
      return `left:${left.toFixed(2)}%;width:${Math.min(width, 100 - left).toFixed(2)}%;`;
    }

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Planting Calendar</h1>
          <p class="page-subtitle">Calculated for Zone ${escapeHtml(state.settings.zone)}${frostFree ? ' (frost-free)' : ` · Last frost ${formatShortDate(lastFrost)} · First frost ${formatShortDate(firstFrost)}`}. Tap any row for guide.</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm" id="calSettingsBtn">${ICONS.settings} Edit Frost Dates</button>
      </div>
      ${window.ShaleyPlanner ? window.ShaleyPlanner.timingGuidesHtml() : ''}

      <div class="toolbar">
        <div class="chip-strip">
          <button type="button" class="filter-chip ${filters.calMethod === 'all' ? 'active' : ''}" data-cal-method="all">All Crops</button>
          <button type="button" class="filter-chip ${filters.calMethod === 'indoor_start' ? 'active' : ''}" data-cal-method="indoor_start">Start Indoors</button>
          <button type="button" class="filter-chip ${filters.calMethod === 'direct_sow' ? 'active' : ''}" data-cal-method="direct_sow">Direct Sow</button>
          <button type="button" class="filter-chip ${filters.calOnlyMine ? 'active' : ''}" id="calMineToggle">Only My Seeds (${mySeedPlantIds.size})</button>
        </div>
      </div>

      <div class="calendar-legend">
        <span><i class="legend-dot" style="background:#3f6378"></i>Start Indoors</span>
        <span><i class="legend-dot" style="background:#c05a3c"></i>Transplant Out</span>
        <span><i class="legend-dot" style="background:#2f6b47"></i>Direct Sow</span>
        <span><i class="legend-dot" style="background:#a87620"></i>Fall Sow</span>
        <span><i class="legend-line" style="background:#1f2a22"></i>Today</span>
        ${!frostFree ? `
          <span><i class="legend-line" style="background:#4b81a6"></i>Last Frost</span>
          <span><i class="legend-line" style="background:#c05a3c"></i>First Frost</span>
        ` : ''}
      </div>

      ${plants.length ? `
        <div class="cal-scroll">
          <div class="cal-table">
            <div class="cal-header-row">
              <div class="cal-crop-col-head">Crop</div>
              <div class="cal-months-grid">
                ${MONTHS.map((m) => `<div class="cal-month-cell">${m}</div>`).join('')}
              </div>
            </div>
            ${plants.map((p) => {
              const w = computeWindows(p, yr);
              const indoorS = barStyle(w.indoor, yr);
              const txS = barStyle(w.transplant, yr);
              const dirS = barStyle(w.direct, yr);
              const fallS = barStyle(w.fall, yr);
              return `
                <div class="cal-row" data-open-plant="${p.id}">
                  <div class="cal-crop-cell">
                    <span style="font-size:18px;flex-shrink:0">${p.emoji}</span>
                    <div style="min-width:0">
                      <div class="cal-crop-name">${escapeHtml(p.name)}</div>
                      <div class="cal-crop-method">${p.method === 'indoor_start' ? 'Indoor start' : p.method === 'direct_sow' ? 'Direct sow' : 'Indoor / Direct'}</div>
                    </div>
                  </div>
                  <div class="cal-track">
                    ${MONTHS.map(() => '<div class="cal-track-cell"></div>').join('')}
                    ${indoorS ? `<div class="cal-bar indoor" style="${indoorS}" title="Start indoors"></div>` : ''}
                    ${txS ? `<div class="cal-bar transplant" style="${txS}" title="Transplant outdoors"></div>` : ''}
                    ${dirS ? `<div class="cal-bar direct" style="${dirS}" title="Direct sow outdoors"></div>` : ''}
                    ${fallS ? `<div class="cal-bar fall" style="${fallS}" title="Fall sowing window"></div>` : ''}
                    <div class="cal-marker today" style="left:${todayPct.toFixed(2)}%"></div>
                    ${!frostFree ? `<div class="cal-marker last-frost" style="left:${lastPct.toFixed(2)}%"></div><div class="cal-marker first-frost" style="left:${firstPct.toFixed(2)}%"></div>` : ''}
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : `
        <div class="empty-state">
          <div class="empty-state-emoji">🗓️</div>
          <strong>No matching crops</strong>
          <p style="margin:6px 0 0;font-size:13px;">Try clearing the filter or add seed packets to your stash first.</p>
        </div>
      `}
    `;
  }

  function renderPlants() {
    const q = filters.plantSearch.trim().toLowerCase();
    const list = allPlants().filter((p) => {
      if (filters.plantCat !== 'all' && p.category !== filters.plantCat) return false;
      if (filters.plantMethod !== 'all' && p.method !== filters.plantMethod) return false;
      if (q && !(`${p.name} ${p.category} ${p.howToStart} ${(p.companions || []).join(' ')}`.toLowerCase().includes(q))) return false;
      return true;
    });

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Plant Guide</h1>
          <p class="page-subtitle">Seed-starting steps, local climate tips for Zone ${escapeHtml(state.settings.zone)}, spacing, and pest fixes.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="addCustomPlantBtn">${ICONS.plus} Custom Plant</button>
      </div>

      <div class="toolbar">
        <div class="toolbar-row">
          <div class="search-box">
            ${ICONS.search}
            <input type="search" class="search-input" id="plantSearchInput" value="${escapeHtml(filters.plantSearch)}" placeholder="Search tomatoes, herbs, companions..." />
          </div>
        </div>
        <div class="chip-strip">
          <button type="button" class="filter-chip ${filters.plantCat === 'all' ? 'active' : ''}" data-pcat="all">All (${allPlants().length})</button>
          <button type="button" class="filter-chip ${filters.plantCat === 'vegetable' ? 'active' : ''}" data-pcat="vegetable">Vegetables</button>
          <button type="button" class="filter-chip ${filters.plantCat === 'herb' ? 'active' : ''}" data-pcat="herb">Herbs</button>
          <button type="button" class="filter-chip ${filters.plantCat === 'flower' ? 'active' : ''}" data-pcat="flower">Flowers</button>
          <button type="button" class="filter-chip ${filters.plantMethod === 'indoor_start' ? 'active' : ''}" data-pmethod="indoor_start">Indoor Starts</button>
          <button type="button" class="filter-chip ${filters.plantMethod === 'direct_sow' ? 'active' : ''}" data-pmethod="direct_sow">Direct Sow</button>
        </div>
      </div>

      <div class="surface-grid cols-2">
        ${list.map((p) => `
          <article class="plant-card" data-open-plant="${p.id}">
            <div class="plant-card-head">
              <div class="plant-emoji-box">${p.emoji}</div>
              <div style="min-width:0;flex:1">
                <h2 class="plant-card-name">${escapeHtml(p.name)}</h2>
                <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:4px;">
                  ${methodBadge(p.method)}
                  <span class="badge ${p.hardiness === 'tender' ? 'badge-tender' : 'badge-hardy'}">${escapeHtml(p.hardiness || 'hardy')}</span>
                </div>
              </div>
            </div>
            <div style="font-size:12.5px;color:var(--ink-muted);">${escapeHtml(p.methodReason || '')}</div>
            <div class="plant-card-specs">
              <div><span class="spec-label">Germ Temp</span><span class="spec-val">${fmtTempRange(p.germTempF)}</span></div>
              <div><span class="spec-label">Depth / Space</span><span class="spec-val">${fmtDepth(p.depthIn)} · ${fmtSpace(p.spacingIn)}</span></div>
              <div><span class="spec-label">Days to Sprout</span><span class="spec-val">${p.germDays ? `${p.germDays[0]}–${p.germDays[1]} days` : '—'}</span></div>
              <div><span class="spec-label">Maturity</span><span class="spec-val">${escapeHtml((p.daysToMaturity || '').split('(')[0].trim())}</span></div>
            </div>
          </article>
        `).join('')}
      </div>
    `;
  }

  function renderSeeds() {
    const q = filters.seedSearch.trim().toLowerCase();
    const list = state.seedPackets.filter((s) => {
      const p = getPlant(s.plantId);
      if (filters.seedCat !== 'all' && (p?.category || 'vegetable') !== filters.seedCat) return false;
      if (q && !(`${s.variety} ${s.brand} ${p?.name || ''} ${s.notes || ''}`.toLowerCase().includes(q))) return false;
      return true;
    });

    const totalQty = state.seedPackets.reduce((sum, s) => sum + Number(s.qty || 0), 0);

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Seed Inventory</h1>
          <p class="page-subtitle">${state.seedPackets.length} varieties · ${totalQty} packets on hand · viability auto-tracked by crop type.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="addSeedBtn">${ICONS.plus} Add Packet</button>
      </div>

      <div class="toolbar">
        <div class="search-box">
          ${ICONS.search}
          <input type="search" class="search-input" id="seedSearchInput" value="${escapeHtml(filters.seedSearch)}" placeholder="Search variety, brand, or crop..." />
        </div>
        <div class="chip-strip">
          <button type="button" class="filter-chip ${filters.seedCat === 'all' ? 'active' : ''}" data-scat="all">All</button>
          <button type="button" class="filter-chip ${filters.seedCat === 'vegetable' ? 'active' : ''}" data-scat="vegetable">Vegetables</button>
          <button type="button" class="filter-chip ${filters.seedCat === 'herb' ? 'active' : ''}" data-scat="herb">Herbs</button>
          <button type="button" class="filter-chip ${filters.seedCat === 'flower' ? 'active' : ''}" data-scat="flower">Flowers</button>
        </div>
      </div>

      ${list.length ? `
        <div class="surface-grid cols-2">
          ${list.map((s) => {
            const p = getPlant(s.plantId);
            const v = packetViability(s);
            return `
              <article class="packet-card">
                <div class="packet-top">
                  <div class="batch-id-row">
                    <div class="plant-emoji-box">${p ? p.emoji : '🫘'}</div>
                    <div style="min-width:0">
                      <div class="batch-name">${escapeHtml(s.variety)}</div>
                      <div class="batch-detail">${escapeHtml(p ? p.name : 'Custom')}${s.brand ? ` · ${escapeHtml(s.brand)}` : ''} · ${s.year}</div>
                    </div>
                  </div>
                  <span class="badge ${v.cls}">${v.label}</span>
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:12px;color:var(--ink-muted);">
                  <span>Est. life: ${v.maxYrs} yrs${s.germNote ? ` · ${escapeHtml(s.germNote)}` : ''}</span>
                  <div class="qty-stepper" aria-label="Packet quantity">
                    <button type="button" class="qty-btn" data-qty-step="${s.id}" data-delta="-1" aria-label="Decrease">−</button>
                    <span class="qty-val">${s.qty}</span>
                    <button type="button" class="qty-btn" data-qty-step="${s.id}" data-delta="1" aria-label="Increase">+</button>
                  </div>
                </div>
                ${s.notes ? `<div style="font-size:12.5px;color:var(--ink-muted);">${escapeHtml(s.notes)}</div>` : ''}
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:2px;">
                  <button type="button" class="btn btn-primary btn-xs" data-start-from-seed="${s.id}">Start Seeds</button>
                  ${p ? `<button type="button" class="btn btn-secondary btn-xs" data-open-plant="${p.id}">Plant Guide</button>` : ''}
                  <button type="button" class="btn btn-secondary btn-xs" data-edit-seed="${s.id}">Edit</button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="empty-state">
          <div class="empty-state-emoji">📦</div>
          <strong>No seed packets found</strong>
          <p style="margin:6px 0 12px;font-size:13px;">Add your purchased or saved seed packets to track year, quantity, and germination notes.</p>
          <button type="button" class="btn btn-primary btn-sm" id="emptySeedBtn">${ICONS.plus} Add Seed Packet</button>
        </div>
      `}
    `;
  }

  function renderJournal() {
    const q = filters.journalSearch.trim().toLowerCase();
    const list = [...state.journal]
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
      .filter((j) => {
        if (filters.journalType !== 'all' && j.type !== filters.journalType) return false;
        const p = getPlant(j.plantId);
        if (q && !(`${j.title} ${j.body} ${p?.name || ''}`.toLowerCase().includes(q))) return false;
        return true;
      });

    const openCount = openIssuesCount();
    const successCount = state.journal.filter((j) => j.type === 'success').length;
    const harvestCount = state.journal.filter((j) => j.type === 'harvest').length;

    const typeMeta = {
      problem: { label: 'Problem / Pest', cls: 'badge-problem' },
      success: { label: 'Success', cls: 'badge-success' },
      harvest: { label: 'Harvest', cls: 'badge-harvest' },
      germination: { label: 'Germination', cls: 'badge-germ' },
      note: { label: 'Observation', cls: 'badge-note' }
    };

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Garden Journal</h1>
          <p class="page-subtitle">Track pests, diseases, germination notes, successes, and harvest yields.</p>
        </div>
        <button type="button" class="btn btn-accent btn-sm" id="addJournalBtn">${ICONS.plus} New Entry</button>
      </div>

      <div class="kpi-strip" style="grid-template-columns:repeat(3,minmax(0,1fr));">
        <div class="kpi-tile">
          <div class="kpi-num ${openCount ? 'warn' : ''}">${openCount}</div>
          <div class="kpi-label">Open issues</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-num">${successCount}</div>
          <div class="kpi-label">Successes</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-num gold">${harvestCount}</div>
          <div class="kpi-label">Harvest logs</div>
        </div>
      </div>

      <div class="toolbar">
        <div class="search-box">
          ${ICONS.search}
          <input type="search" class="search-input" id="journalSearchInput" value="${escapeHtml(filters.journalSearch)}" placeholder="Search pests, varieties, notes..." />
        </div>
        <div class="chip-strip">
          <button type="button" class="filter-chip ${filters.journalType === 'all' ? 'active' : ''}" data-jtype="all">All</button>
          <button type="button" class="filter-chip ${filters.journalType === 'problem' ? 'active' : ''}" data-jtype="problem">Problems</button>
          <button type="button" class="filter-chip ${filters.journalType === 'success' ? 'active' : ''}" data-jtype="success">Successes</button>
          <button type="button" class="filter-chip ${filters.journalType === 'harvest' ? 'active' : ''}" data-jtype="harvest">Harvests</button>
          <button type="button" class="filter-chip ${filters.journalType === 'germination' ? 'active' : ''}" data-jtype="germination">Germination</button>
          <button type="button" class="filter-chip ${filters.journalType === 'note' ? 'active' : ''}" data-jtype="note">Notes</button>
        </div>
      </div>

      ${list.length ? `
        <div class="surface-grid">
          ${list.map((j) => {
            const p = getPlant(j.plantId);
            const tm = typeMeta[j.type] || typeMeta.note;
            return `
              <article class="journal-card">
                <div class="journal-header">
                  <div style="min-width:0;flex:1">
                    <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:4px;">
                      <span class="badge ${tm.cls}">${tm.label}</span>
                      ${j.type === 'problem' ? (j.resolved ? '<span class="badge badge-success">Resolved</span>' : `<span class="badge badge-tender">${escapeHtml(j.severity || 'medium')}</span>`) : ''}
                      ${j.harvestQty ? `<span class="badge badge-either">${escapeHtml(j.harvestQty)} ${escapeHtml(j.harvestUnit || 'lbs')}</span>` : ''}
                      <span style="font-size:11.5px;color:var(--ink-soft);">${j.date ? formatShortDate(parseISODate(j.date)) + ', ' + parseISODate(j.date).getFullYear() : ''}</span>
                    </div>
                    <h3 style="margin:0;font-size:15px;font-weight:700;">${p ? p.emoji + ' ' : ''}${escapeHtml(j.title)}</h3>
                  </div>
                  <div style="display:flex;gap:6px;flex-shrink:0;">
                    ${j.type === 'problem' ? `<button type="button" class="btn btn-secondary btn-xs" data-resolve-journal="${j.id}">${j.resolved ? 'Reopen' : 'Resolve'}</button>` : ''}
                    <button type="button" class="btn btn-secondary btn-xs" data-del-journal="${j.id}" aria-label="Delete entry">${ICONS.trash}</button>
                  </div>
                </div>
                ${j.body ? `<p class="journal-body">${escapeHtml(j.body)}</p>` : ''}
                ${j.photo ? `<img src="${j.photo}" alt="Garden photo for ${escapeHtml(j.title)}" class="journal-photo" />` : ''}
              </article>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="empty-state">
          <div class="empty-state-emoji">📓</div>
          <strong>No journal entries match</strong>
          <p style="margin:6px 0 12px;font-size:13px;">Log what went great, what got chewed by pests, or your latest harvest weight.</p>
          <button type="button" class="btn btn-accent btn-sm" id="emptyJournalBtn">${ICONS.plus} Write Entry</button>
        </div>
      `}
    `;
  }

  function bindViewEvents() {
    document.querySelectorAll('[data-jump]').forEach((el) => {
      el.addEventListener('click', () => {
        activeTab = el.dataset.jump;
        renderApp();
        window.scrollTo({ top: 0, behavior: 'instant' });
      });
    });

    document.querySelectorAll('[data-open-plant]').forEach((el) => {
      el.addEventListener('click', () => openPlantSheet(el.dataset.openPlant));
    });

    document.getElementById('heroSetupBtn')?.addEventListener('click', openSettingsModal);
    document.getElementById('calSettingsBtn')?.addEventListener('click', openSettingsModal);
    document.getElementById('addBatchBtn')?.addEventListener('click', () => openBatchModal());
    document.getElementById('emptyBatchBtn')?.addEventListener('click', () => openBatchModal());
    document.getElementById('addTaskBtn')?.addEventListener('click', openTaskModal);
    document.getElementById('addCustomPlantBtn')?.addEventListener('click', openCustomPlantModal);
    document.getElementById('addSeedBtn')?.addEventListener('click', () => openSeedModal());
    document.getElementById('emptySeedBtn')?.addEventListener('click', () => openSeedModal());
    document.getElementById('addJournalBtn')?.addEventListener('click', () => openJournalModal());
    document.getElementById('emptyJournalBtn')?.addEventListener('click', () => openJournalModal());

    // Batch actions
    document.querySelectorAll('[data-advance-batch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = state.plantings.find((x) => x.id === btn.dataset.advanceBatch);
        if (!b) return;
        const idx = STAGES.findIndex((s) => s.key === b.stage);
        if (idx >= 0 && idx < STAGES.length - 1) {
          b.stage = STAGES[idx + 1].key;
          saveState();
          renderApp();
          showToast(`Moved to ${STAGES[idx + 1].label}`);
        }
      });
    });
    document.querySelectorAll('[data-edit-batch]').forEach((btn) => {
      btn.addEventListener('click', () => openBatchModal(btn.dataset.editBatch));
    });
    document.querySelectorAll('[data-log-batch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const b = state.plantings.find((x) => x.id === btn.dataset.logBatch);
        if (b) openJournalModal({ plantId: b.plantId, title: `${b.variety}: ` });
      });
    });

    // Task actions
    document.querySelectorAll('[data-toggle-task]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = state.tasks.find((x) => x.id === btn.dataset.toggleTask);
        if (!t) return;
        t.done = !t.done;
        saveState();
        renderApp();
      });
    });
    document.querySelectorAll('[data-del-task]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.tasks = state.tasks.filter((x) => x.id !== btn.dataset.delTask);
        saveState();
        renderApp();
      });
    });

    // Calendar filters
    document.querySelectorAll('[data-cal-method]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filters.calMethod = btn.dataset.calMethod;
        renderApp();
      });
    });
    document.getElementById('calMineToggle')?.addEventListener('click', () => {
      filters.calOnlyMine = !filters.calOnlyMine;
      renderApp();
    });

    // Plant filters
    const ps = document.getElementById('plantSearchInput');
    if (ps) {
      ps.addEventListener('input', (e) => {
        filters.plantSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderApp();
        const el = document.getElementById('plantSearchInput');
        if (el) { el.focus(); el.setSelectionRange(pos, pos); }
      });
    }
    document.querySelectorAll('[data-pcat]').forEach((btn) => {
      btn.addEventListener('click', () => { filters.plantCat = btn.dataset.pcat; renderApp(); });
    });
    document.querySelectorAll('[data-pmethod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        filters.plantMethod = filters.plantMethod === btn.dataset.pmethod ? 'all' : btn.dataset.pmethod;
        renderApp();
      });
    });

    // Seed filters & actions
    const ss = document.getElementById('seedSearchInput');
    if (ss) {
      ss.addEventListener('input', (e) => {
        filters.seedSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderApp();
        const el = document.getElementById('seedSearchInput');
        if (el) { el.focus(); el.setSelectionRange(pos, pos); }
      });
    }
    document.querySelectorAll('[data-scat]').forEach((btn) => {
      btn.addEventListener('click', () => { filters.seedCat = btn.dataset.scat; renderApp(); });
    });
    document.querySelectorAll('[data-qty-step]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = state.seedPackets.find((x) => x.id === btn.dataset.qtyStep);
        if (!s) return;
        s.qty = Math.max(0, Number(s.qty || 0) + Number(btn.dataset.delta));
        saveState();
        renderApp();
      });
    });
    document.querySelectorAll('[data-edit-seed]').forEach((btn) => {
      btn.addEventListener('click', () => openSeedModal(btn.dataset.editSeed));
    });
    document.querySelectorAll('[data-start-from-seed]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = state.seedPackets.find((x) => x.id === btn.dataset.startFromSeed);
        if (!s) return;
        const p = getPlant(s.plantId);
        openBatchModal(null, {
          plantId: s.plantId,
          variety: s.variety,
          method: p?.method === 'direct_sow' ? 'direct_sow' : 'indoor_start',
          fromSeedId: s.id
        });
      });
    });

    // Journal filters & actions
    const js = document.getElementById('journalSearchInput');
    if (js) {
      js.addEventListener('input', (e) => {
        filters.journalSearch = e.target.value;
        const pos = e.target.selectionStart;
        renderApp();
        const el = document.getElementById('journalSearchInput');
        if (el) { el.focus(); el.setSelectionRange(pos, pos); }
      });
    }
    document.querySelectorAll('[data-jtype]').forEach((btn) => {
      btn.addEventListener('click', () => { filters.journalType = btn.dataset.jtype; renderApp(); });
    });
    document.querySelectorAll('[data-resolve-journal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const j = state.journal.find((x) => x.id === btn.dataset.resolveJournal);
        if (!j) return;
        j.resolved = !j.resolved;
        saveState();
        renderApp();
        showToast(j.resolved ? 'Issue marked resolved!' : 'Issue reopened');
      });
    });
    document.querySelectorAll('[data-del-journal]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.journal = state.journal.filter((x) => x.id !== btn.dataset.delJournal);
        saveState();
        renderApp();
        showToast('Entry removed');
      });
    });
  }

  // Modal helper
  function openModal(titleHtml, bodyHtml, footHtml, onMount) {
    const root = document.getElementById('modalRoot');
    root.innerHTML = `
      <div class="modal-backdrop" id="activeBackdrop">
        <div class="modal-sheet" role="dialog" aria-modal="true">
          <div class="modal-head">
            <h2 class="modal-title">${titleHtml}</h2>
            <button type="button" class="icon-btn" id="closeModalBtn" aria-label="Close modal">${ICONS.close}</button>
          </div>
          <div class="modal-body">${bodyHtml}</div>
          ${footHtml ? `<div class="modal-foot">${footHtml}</div>` : ''}
        </div>
      </div>
    `;
    const close = () => {
      root.innerHTML = '';
      if (window.ShaleyPlanner) window.ShaleyPlanner.maybeShowPrompt();
    };
    document.getElementById('closeModalBtn').addEventListener('click', close);
    document.getElementById('activeBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'activeBackdrop') close();
    });
    if (onMount) onMount(close);
  }

  // Detailed Plant Guide Sheet
  function openPlantSheet(plantId) {
    const p = getPlant(plantId);
    if (!p) return;
    const yr = todayLocal().getFullYear();
    const w = computeWindows(p, yr);
    const band = getClimateBand();
    const areaTip = (p.tipsByBand && p.tipsByBand[band]) || 'Adjust watering and mulch to match your local humidity and summer peaks.';

    const body = `
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">
        ${methodBadge(p.method)}
        <span class="badge ${p.hardiness === 'tender' ? 'badge-tender' : 'badge-hardy'}">${escapeHtml(p.hardiness || 'hardy')}</span>
        <span class="badge badge-note">${escapeHtml(p.category)}</span>
      </div>
      <p style="margin:0 0 10px;font-size:13.5px;color:var(--ink-muted);">${escapeHtml(p.methodReason || '')}</p>

      <div class="date-timeline-box">
        ${w.indoor ? `<div class="date-pill-card"><div class="date-pill-label">Start Indoors</div><div class="date-pill-value">${formatShortDate(w.indoor[0])} – ${formatShortDate(w.indoor[1])}</div></div>` : ''}
        ${w.hardenOff ? `<div class="date-pill-card"><div class="date-pill-label">Harden Off</div><div class="date-pill-value">${formatShortDate(w.hardenOff[0])} (${p.hardenOffDays}d)</div></div>` : ''}
        ${w.transplant ? `<div class="date-pill-card"><div class="date-pill-label">Transplant Out</div><div class="date-pill-value">${formatShortDate(w.transplant[0])} – ${formatShortDate(w.transplant[1])}</div></div>` : ''}
        ${w.direct ? `<div class="date-pill-card"><div class="date-pill-label">Direct Sow</div><div class="date-pill-value">${formatShortDate(w.direct[0])} – ${formatShortDate(w.direct[1])}</div></div>` : ''}
        ${w.fall ? `<div class="date-pill-card"><div class="date-pill-label">Fall Window</div><div class="date-pill-value">${formatShortDate(w.fall[0])} – ${formatShortDate(w.fall[1])}</div></div>` : ''}
      </div>

      <div class="callout-tip">
        <strong>Zone ${escapeHtml(state.settings.zone)} Tip:</strong> ${escapeHtml(areaTip)}
      </div>
      ${window.ShaleyPlanner ? window.ShaleyPlanner.plantGuidesHtml(p) : ''}

      <h3 style="font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--ink-soft);margin:14px 0 8px;">Growing Requirements</h3>
      <div class="surface-grid cols-2" style="gap:8px;font-size:13px;">
        <div class="date-pill-card"><span class="spec-label">Germination Temp</span><span class="spec-val">${fmtTempRange(p.germTempF)}</span></div>
        <div class="date-pill-card"><span class="spec-label">Min Soil Temp</span><span class="spec-val">${fmtTemp(p.soilTempMinF || 50)}</span></div>
        <div class="date-pill-card"><span class="spec-label">Sprout Time</span><span class="spec-val">${p.germDays ? `${p.germDays[0]}–${p.germDays[1]} days` : '—'}</span></div>
        <div class="date-pill-card"><span class="spec-label">Seed Depth</span><span class="spec-val">${fmtDepth(p.depthIn)}</span></div>
        <div class="date-pill-card"><span class="spec-label">Spacing / Rows</span><span class="spec-val">${fmtSpace(p.spacingIn)} / ${fmtSpace(p.rowSpacingIn || p.spacingIn * 2)}</span></div>
        <div class="date-pill-card"><span class="spec-label">Soil pH</span><span class="spec-val">${escapeHtml(p.soilPh || '6.0–7.0')}</span></div>
        <div class="date-pill-card"><span class="spec-label">Sunlight</span><span class="spec-val">${escapeHtml(p.sun || 'Full sun')}</span></div>
        <div class="date-pill-card"><span class="spec-label">Watering</span><span class="spec-val">${escapeHtml(p.water || 'Even moisture')}</span></div>
      </div>

      <h3 style="font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--ink-soft);margin:14px 0 6px;">How to Start</h3>
      <p style="margin:0;font-size:13.5px;color:var(--ink);line-height:1.55;">${escapeHtml(p.howToStart || '')}</p>

      ${(p.companions?.length || p.avoid?.length) ? `
        <h3 style="font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--ink-soft);margin:14px 0 6px;">Companions &amp; Spacing Partners</h3>
        <div style="font-size:13px;display:flex;flex-direction:column;gap:4px;">
          ${p.companions?.length ? `<div><strong style="color:var(--success)">Good neighbors:</strong> ${escapeHtml(p.companions.join(', '))}</div>` : ''}
          ${p.avoid?.length ? `<div><strong style="color:var(--danger)">Keep apart from:</strong> ${escapeHtml(p.avoid.join(', '))}</div>` : ''}
        </div>
      ` : ''}

      ${p.commonProblems?.length ? `
        <h3 style="font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--ink-soft);margin:14px 0 8px;">Common Problems &amp; Fixes</h3>
        ${p.commonProblems.map((cp) => `<div class="problem-row"><strong>${escapeHtml(cp.issue)}</strong>${escapeHtml(cp.fix)}</div>`).join('')}
      ` : ''}
    `;

    const foot = `
      <button type="button" class="btn btn-secondary btn-sm" id="sheetAddSeed">+ Seed Packet</button>
      <button type="button" class="btn btn-primary btn-sm" id="sheetStartBatch">Start Batch</button>
    `;
    openModal(`${p.emoji} ${escapeHtml(p.name)}`, body, foot, (close) => {
      document.getElementById('sheetAddSeed').addEventListener('click', () => {
        close();
        openSeedModal(null, { plantId: p.id });
      });
      document.getElementById('sheetStartBatch').addEventListener('click', () => {
        close();
        openBatchModal(null, { plantId: p.id, method: p.method === 'direct_sow' ? 'direct_sow' : 'indoor_start' });
      });
    });
  }

  // Settings / Location / Frost Dates / Backup Modal
  function openSettingsModal() {
    const s = state.settings;
    const zoneOpts = Object.entries(window.SEEDBOOK_ZONES).map(([k, v]) =>
      `<option value="${k}" ${s.zone === k ? 'selected' : ''}>${escapeHtml(v.label)}</option>`
    ).join('');

    const body = `
      <div class="form-grid">
        <div class="field">
          <label for="setLocName">Garden / City Name</label>
          <input id="setLocName" class="input" value="${escapeHtml(s.locationName)}" placeholder="e.g. Ocala, FL" />
        </div>

        <div class="form-grid cols-2">
          <div class="field">
            <label for="setZip">US ZIP Code (auto-estimate)</label>
            <div style="display:flex;gap:6px;">
              <input id="setZip" class="input" value="${escapeHtml(s.zip)}" placeholder="e.g. 34471" inputmode="numeric" maxlength="10" />
              <button type="button" class="btn btn-secondary btn-sm" id="zipLookupBtn">Lookup</button>
            </div>
            <span class="field-hint" id="zipLookupHint">Offline regional estimate — refine frost dates below.</span>
          </div>
          <div class="field">
            <label for="setZone">Hardiness Zone</label>
            <select id="setZone" class="select">${zoneOpts}</select>
          </div>
        </div>

        <div class="form-grid cols-2">
          <div class="field">
            <label for="setLastFrost">Last Spring Frost (MM-DD)</label>
            <input id="setLastFrost" class="input" type="text" value="${escapeHtml(s.lastFrost)}" placeholder="02-25" pattern="\\d{2}-\\d{2}" />
          </div>
          <div class="field">
            <label for="setFirstFrost">First Fall Frost (MM-DD)</label>
            <input id="setFirstFrost" class="input" type="text" value="${escapeHtml(s.firstFrost)}" placeholder="12-12" pattern="\\d{2}-\\d{2}" />
          </div>
        </div>

        <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:600;cursor:pointer;">
          <input type="checkbox" id="setFrostFree" ${s.frostFree ? 'checked' : ''} style="width:17px;height:17px;accent-color:var(--forest);" />
          Frost-free / year-round mild climate
        </label>

        <div class="field">
          <label for="setUnits">Measurement Units</label>
          <select id="setUnits" class="select">
            <option value="imperial" ${s.units === 'imperial' ? 'selected' : ''}>Imperial (°F, inches)</option>
            <option value="metric" ${s.units === 'metric' ? 'selected' : ''}>Metric (°C, cm)</option>
          </select>
        </div>

        <div style="border-top:1px solid var(--border);padding-top:14px;margin-top:4px;">
          <div style="font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--ink-soft);margin-bottom:8px;">Offline Backup &amp; Install</div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <button type="button" class="btn btn-secondary btn-sm" id="exportJsonBtn">${ICONS.download} Export JSON</button>
            <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
              ${ICONS.upload} Import JSON
              <input type="file" id="importJsonInput" accept="application/json" class="hidden" />
            </label>
            <button type="button" class="btn btn-secondary btn-sm" id="resetDemoBtn">Reset Demo</button>
            <button type="button" class="btn btn-danger btn-sm" id="clearDataBtn">Clear All</button>
          </div>
          ${deferredInstallPrompt ? `<button type="button" class="btn btn-primary btn-sm" id="installPwaBtn" style="margin-top:10px;width:100%;">Install Shaley Gardens on Home Screen</button>` : ''}
          <p class="field-hint" style="margin-top:8px;">All data lives locally on this device. On iPhone Safari tap <strong>Share → Add to Home Screen</strong>; on Android Chrome tap <strong>Menu → Install app</strong>.</p>
        </div>

        ${window.ShaleyPlanner ? window.ShaleyPlanner.settingsSignupHtml() : ''}
        <p class="field-hint"><a href="/">Back to Shaley Gardens</a> · <a href="/ocala-frost-dates.html">Ocala frost dates</a> · <a href="/privacy.html">Privacy</a></p>
      </div>
    `;

    const foot = `
      <button type="button" class="btn btn-secondary btn-sm" id="cancelSetBtn">Cancel</button>
      <button type="button" class="btn btn-primary btn-sm" id="saveSetBtn">Save Area &amp; Dates</button>
    `;

    openModal('Garden Area &amp; Settings', body, foot, (close) => {
      if (window.ShaleyPlanner) window.ShaleyPlanner.bindSettingsSignup();
      document.getElementById('cancelSetBtn').addEventListener('click', close);
      document.getElementById('zipLookupBtn').addEventListener('click', () => {
        const res = window.estimateZoneFromZip(document.getElementById('setZip').value);
        const hint = document.getElementById('zipLookupHint');
        if (!res) {
          hint.textContent = 'Enter at least 3 digits of a US ZIP code.';
          return;
        }
        document.getElementById('setZone').value = res.zone;
        document.getElementById('setLastFrost').value = res.lastFrost;
        document.getElementById('setFirstFrost').value = res.firstFrost;
        document.getElementById('setFrostFree').checked = !!res.frostFree;
        if (!document.getElementById('setLocName').value || document.getElementById('setLocName').value.includes('Default')) {
          document.getElementById('setLocName').value = res.region;
        }
        hint.textContent = `Matched ${res.region} → Zone ${res.zone}. Adjust frost dates if needed.`;
      });

      document.getElementById('setZone').addEventListener('change', (e) => {
        const z = window.SEEDBOOK_ZONES[e.target.value];
        if (z) {
          document.getElementById('setLastFrost').value = z.lastFrost;
          document.getElementById('setFirstFrost').value = z.firstFrost;
          document.getElementById('setFrostFree').checked = !!z.frostFree;
        }
      });

      document.getElementById('saveSetBtn').addEventListener('click', () => {
        const lf = document.getElementById('setLastFrost').value.trim();
        const ff = document.getElementById('setFirstFrost').value.trim();
        if (!/^\d{2}-\d{2}$/.test(lf) || !/^\d{2}-\d{2}$/.test(ff)) {
          showToast('Use MM-DD format for frost dates (e.g. 04-15).');
          return;
        }
        state.settings = {
          ...state.settings,
          locationName: document.getElementById('setLocName').value.trim() || 'My Garden',
          zip: document.getElementById('setZip').value.trim(),
          zone: document.getElementById('setZone').value,
          lastFrost: lf,
          firstFrost: ff,
          frostFree: document.getElementById('setFrostFree').checked,
          units: document.getElementById('setUnits').value
        };
        saveState();
        close();
        renderApp();
        showToast(`Updated calendar for Zone ${state.settings.zone}`);
      });

      document.getElementById('exportJsonBtn').addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `shaley-gardens-backup-${toISODate(todayLocal())}.json`;
        a.click();
        URL.revokeObjectURL(url);
        showToast('Backup downloaded!');
      });

      document.getElementById('importJsonInput').addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const data = JSON.parse(reader.result);
            if (!data.settings || !Array.isArray(data.seedPackets)) throw new Error('Invalid');
            state = data;
            saveState();
            close();
            renderApp();
            showToast('Backup restored!');
          } catch {
            showToast('Could not read that backup file.');
          }
        };
        reader.readAsText(file);
      });

      document.getElementById('resetDemoBtn').addEventListener('click', () => {
        state = createDefaultState();
        saveState();
        close();
        renderApp();
        showToast('Demo garden restored.');
      });

      document.getElementById('clearDataBtn').addEventListener('click', () => {
        if (!confirm('Clear all seed packets, plantings, journal entries, and tasks?')) return;
        state = {
          settings: state.settings,
          customPlants: [],
          seedPackets: [],
          plantings: [],
          journal: [],
          tasks: []
        };
        saveState();
        close();
        renderApp();
        showToast('Garden cleared.');
      });

      document.getElementById('installPwaBtn')?.addEventListener('click', async () => {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        close();
      });
    });
  }

  // Track Active Planting Batch Modal
  function openBatchModal(editId = null, prefill = {}) {
    const existing = editId ? state.plantings.find((p) => p.id === editId) : null;
    const data = existing || {
      plantId: prefill.plantId || 'tomato',
      variety: prefill.variety || '',
      method: prefill.method || 'indoor_start',
      stage: 'seeded',
      location: '',
      qty: '',
      startedDate: toISODate(todayLocal()),
      germRate: '',
      notes: ''
    };

    const plantOpts = allPlants().map((p) => `<option value="${p.id}" ${data.plantId === p.id ? 'selected' : ''}>${p.emoji} ${escapeHtml(p.name)}</option>`).join('');
    const stageOpts = STAGES.map((s) => `<option value="${s.key}" ${data.stage === s.key ? 'selected' : ''}>${s.label}</option>`).join('');

    const body = `
      <div class="form-grid">
        <div class="form-grid cols-2">
          <div class="field">
            <label for="bPlant">Crop</label>
            <select id="bPlant" class="select">${plantOpts}</select>
          </div>
          <div class="field">
            <label for="bMethod">Method</label>
            <select id="bMethod" class="select">
              <option value="indoor_start" ${data.method === 'indoor_start' ? 'selected' : ''}>Indoor Seed Start</option>
              <option value="direct_sow" ${data.method === 'direct_sow' ? 'selected' : ''}>Direct Sow Outdoors</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label for="bVariety">Variety Name</label>
          <input id="bVariety" class="input" value="${escapeHtml(data.variety)}" placeholder="e.g. Sungold F1, Cherokee Purple" />
        </div>
        <div class="form-grid cols-2">
          <div class="field">
            <label for="bStage">Current Stage</label>
            <select id="bStage" class="select">${stageOpts}</select>
          </div>
          <div class="field">
            <label for="bDate">Start / Planned Date</label>
            <input id="bDate" type="date" class="input" value="${escapeHtml(data.startedDate)}" />
          </div>
        </div>
        <div class="form-grid cols-2">
          <div class="field">
            <label for="bLoc">Tray / Bed / Pot</label>
            <input id="bLoc" class="input" value="${escapeHtml(data.location)}" placeholder="e.g. Tray A, Raised Bed 1" />
          </div>
          <div class="field">
            <label for="bQty">Quantity</label>
            <input id="bQty" class="input" value="${escapeHtml(data.qty)}" placeholder="e.g. 12 cells, 1 row" />
          </div>
        </div>
        <div class="field">
          <label for="bGerm">Observed Germination Rate (optional)</label>
          <input id="bGerm" class="input" value="${escapeHtml(data.germRate)}" placeholder="e.g. 10/12 (83%)" />
        </div>
        <div class="field">
          <label for="bNotes">Notes</label>
          <textarea id="bNotes" class="textarea" placeholder="Heat mat temp, soil mix, watering notes...">${escapeHtml(data.notes)}</textarea>
        </div>
        ${prefill.fromSeedId ? `
          <label style="display:flex;align-items:center;gap:8px;font-size:13px;cursor:pointer;">
            <input type="checkbox" id="bDecrementSeed" checked style="width:16px;height:16px;accent-color:var(--forest);" />
            Subtract 1 packet from Seed Inventory
          </label>
        ` : ''}
      </div>
    `;

    const foot = `
      ${existing ? `<button type="button" class="btn btn-danger btn-sm" id="delBatchBtn" style="margin-right:auto;">Delete</button>` : ''}
      <button type="button" class="btn btn-secondary btn-sm" id="cancelBatchBtn">Cancel</button>
      <button type="button" class="btn btn-primary btn-sm" id="saveBatchBtn">${existing ? 'Save Changes' : 'Start Tracking'}</button>
    `;

    openModal(existing ? 'Edit Planting' : 'Track Planting Batch', body, foot, (close) => {
      document.getElementById('cancelBatchBtn').addEventListener('click', close);
      document.getElementById('delBatchBtn')?.addEventListener('click', () => {
        state.plantings = state.plantings.filter((x) => x.id !== existing.id);
        saveState();
        close();
        renderApp();
        showToast('Planting deleted');
      });
      document.getElementById('saveBatchBtn').addEventListener('click', () => {
        const plantId = document.getElementById('bPlant').value;
        const p = getPlant(plantId);
        const rec = {
          id: existing ? existing.id : uid('bat'),
          plantId,
          variety: document.getElementById('bVariety').value.trim() || (p?.name || 'Crop'),
          method: document.getElementById('bMethod').value,
          stage: document.getElementById('bStage').value,
          startedDate: document.getElementById('bDate').value,
          location: document.getElementById('bLoc').value.trim(),
          qty: document.getElementById('bQty').value.trim(),
          germRate: document.getElementById('bGerm').value.trim(),
          notes: document.getElementById('bNotes').value.trim()
        };
        if (existing) {
          const i = state.plantings.findIndex((x) => x.id === existing.id);
          state.plantings[i] = rec;
        } else {
          state.plantings.unshift(rec);
          if (prefill.fromSeedId && document.getElementById('bDecrementSeed')?.checked) {
            const sp = state.seedPackets.find((s) => s.id === prefill.fromSeedId);
            if (sp && sp.qty > 0) sp.qty -= 1;
          }
        }
        saveState();
        close();
        activeTab = 'today';
        renderApp();
        showToast(existing ? 'Planting updated' : 'Batch added to Today!');
      });
    });
  }

  // Seed Packet Modal
  function openSeedModal(editId = null, prefill = {}) {
    const existing = editId ? state.seedPackets.find((s) => s.id === editId) : null;
    const data = existing || {
      plantId: prefill.plantId || 'tomato',
      variety: '',
      brand: '',
      year: todayLocal().getFullYear(),
      qty: 1,
      germNote: '',
      notes: ''
    };
    const plantOpts = allPlants().map((p) => `<option value="${p.id}" ${data.plantId === p.id ? 'selected' : ''}>${p.emoji} ${escapeHtml(p.name)}</option>`).join('');

    const body = `
      <div class="form-grid">
        <div class="form-grid cols-2">
          <div class="field">
            <label for="sPlant">Crop Type</label>
            <select id="sPlant" class="select">${plantOpts}</select>
          </div>
          <div class="field">
            <label for="sYear">Purchase / Saved Year</label>
            <input id="sYear" type="number" min="2015" max="2035" class="input" value="${data.year}" />
          </div>
        </div>
        <div class="field">
          <label for="sVariety">Variety Name</label>
          <input id="sVariety" class="input" value="${escapeHtml(data.variety)}" placeholder="e.g. Black Krim, Detroit Dark Red" />
        </div>
        <div class="form-grid cols-2">
          <div class="field">
            <label for="sBrand">Brand / Source</label>
            <input id="sBrand" class="input" value="${escapeHtml(data.brand)}" placeholder="e.g. Johnny's, Saved seed" />
          </div>
          <div class="field">
            <label for="sQty">Packets Remaining</label>
            <input id="sQty" type="number" min="0" class="input" value="${data.qty}" />
          </div>
        </div>
        <div class="field">
          <label for="sGerm">Germination Test Note</label>
          <input id="sGerm" class="input" value="${escapeHtml(data.germNote)}" placeholder="e.g. 90% in paper towel test" />
        </div>
        <div class="field">
          <label for="sNotes">Notes</label>
          <textarea id="sNotes" class="textarea" placeholder="Favorite flavor, disease resistance, days to maturity...">${escapeHtml(data.notes)}</textarea>
        </div>
      </div>
    `;

    const foot = `
      ${existing ? `<button type="button" class="btn btn-danger btn-sm" id="delSeedBtn" style="margin-right:auto;">Delete</button>` : ''}
      <button type="button" class="btn btn-secondary btn-sm" id="cancelSeedBtn">Cancel</button>
      <button type="button" class="btn btn-primary btn-sm" id="saveSeedBtn">Save Packet</button>
    `;

    openModal(existing ? 'Edit Seed Packet' : 'Add Seed Packet', body, foot, (close) => {
      document.getElementById('cancelSeedBtn').addEventListener('click', close);
      document.getElementById('delSeedBtn')?.addEventListener('click', () => {
        state.seedPackets = state.seedPackets.filter((x) => x.id !== existing.id);
        saveState();
        close();
        renderApp();
        showToast('Packet removed');
      });
      document.getElementById('saveSeedBtn').addEventListener('click', () => {
        const plantId = document.getElementById('sPlant').value;
        const p = getPlant(plantId);
        const rec = {
          id: existing ? existing.id : uid('pkt'),
          plantId,
          variety: document.getElementById('sVariety').value.trim() || (p?.name || 'Seed'),
          brand: document.getElementById('sBrand').value.trim(),
          year: Number(document.getElementById('sYear').value) || todayLocal().getFullYear(),
          qty: Math.max(0, Number(document.getElementById('sQty').value) || 0),
          germNote: document.getElementById('sGerm').value.trim(),
          notes: document.getElementById('sNotes').value.trim()
        };
        if (existing) {
          const i = state.seedPackets.findIndex((x) => x.id === existing.id);
          state.seedPackets[i] = rec;
        } else {
          state.seedPackets.unshift(rec);
        }
        saveState();
        close();
        renderApp();
        showToast(existing ? 'Packet updated' : 'Seed packet added!');
      });
    });
  }

  // Journal Entry Modal with client-side image compression
  function openJournalModal(prefill = {}) {
    let pendingPhoto = '';
    const plantOpts = '<option value="">General / whole garden</option>' +
      allPlants().map((p) => `<option value="${p.id}" ${prefill.plantId === p.id ? 'selected' : ''}>${p.emoji} ${escapeHtml(p.name)}</option>`).join('');

    const body = `
      <div class="form-grid">
        <div class="form-grid cols-2">
          <div class="field">
            <label for="jType">Entry Type</label>
            <select id="jType" class="select">
              <option value="problem">Problem / Pest / Disease</option>
              <option value="success">Success / Win</option>
              <option value="harvest">Harvest Log</option>
              <option value="germination">Germination Result</option>
              <option value="note">Observation / Note</option>
            </select>
          </div>
          <div class="field">
            <label for="jDate">Date</label>
            <input id="jDate" type="date" class="input" value="${toISODate(todayLocal())}" />
          </div>
        </div>
        <div class="field">
          <label for="jTitle">Headline</label>
          <input id="jTitle" class="input" value="${escapeHtml(prefill.title || '')}" placeholder="e.g. Aphids spotted on kale tips" />
        </div>
        <div class="form-grid cols-2">
          <div class="field">
            <label for="jPlant">Related Plant</label>
            <select id="jPlant" class="select">${plantOpts}</select>
          </div>
          <div class="field" id="jSevWrap">
            <label for="jSeverity">Severity</label>
            <select id="jSeverity" class="select">
              <option value="low">Low</option>
              <option value="medium" selected>Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        </div>
        <div class="form-grid cols-2 hidden" id="jHarvestWrap">
          <div class="field">
            <label for="jHQty">Harvest Amount</label>
            <input id="jHQty" type="number" step="0.1" class="input" placeholder="e.g. 2.5" />
          </div>
          <div class="field">
            <label for="jHUnit">Unit</label>
            <select id="jHUnit" class="select">
              <option value="lbs">lbs</option>
              <option value="oz">oz</option>
              <option value="kg">kg</option>
              <option value="g">g</option>
              <option value="count">count / fruits</option>
              <option value="bunches">bunches</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label for="jBody">Details &amp; What Worked / Next Time</label>
          <textarea id="jBody" class="textarea" placeholder="Symptoms, weather, remedy tried, taste notes..."></textarea>
        </div>
        <div class="field">
          <label for="jPhoto">Optional Photo (stored offline, auto-resized)</label>
          <input id="jPhoto" type="file" accept="image/*" class="input" />
          <div id="jPhotoPreview" style="margin-top:6px;"></div>
        </div>
      </div>
    `;

    const foot = `
      <button type="button" class="btn btn-secondary btn-sm" id="cancelJournalBtn">Cancel</button>
      <button type="button" class="btn btn-primary btn-sm" id="saveJournalBtn">Save Entry</button>
    `;

    openModal('Log Garden Entry', body, foot, (close) => {
      const typeSel = document.getElementById('jType');
      const syncFields = () => {
        document.getElementById('jSevWrap').classList.toggle('hidden', typeSel.value !== 'problem');
        document.getElementById('jHarvestWrap').classList.toggle('hidden', typeSel.value !== 'harvest');
      };
      typeSel.addEventListener('change', syncFields);

      document.getElementById('jPhoto').addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const maxW = 720;
            const scale = Math.min(1, maxW / img.width);
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
            pendingPhoto = canvas.toDataURL('image/jpeg', 0.72);
            document.getElementById('jPhotoPreview').innerHTML = `<img src="${pendingPhoto}" style="max-height:140px;border-radius:10px;border:1px solid var(--border);" alt="Preview" />`;
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });

      document.getElementById('cancelJournalBtn').addEventListener('click', close);
      document.getElementById('saveJournalBtn').addEventListener('click', () => {
        const title = document.getElementById('jTitle').value.trim();
        if (!title) { showToast('Add a quick headline for this entry.'); return; }
        state.journal.unshift({
          id: uid('j'),
          type: typeSel.value,
          date: document.getElementById('jDate').value,
          title,
          plantId: document.getElementById('jPlant').value,
          severity: document.getElementById('jSeverity').value,
          resolved: false,
          harvestQty: document.getElementById('jHQty').value.trim(),
          harvestUnit: document.getElementById('jHUnit').value,
          body: document.getElementById('jBody').value.trim(),
          photo: pendingPhoto
        });
        saveState();
        close();
        activeTab = 'journal';
        renderApp();
        showToast('Journal entry saved!');
      });
    });
  }

  // Add Task Modal
  function openTaskModal() {
    const body = `
      <div class="form-grid">
        <div class="field">
          <label for="tTitle">Task</label>
          <input id="tTitle" class="input" placeholder="e.g. Harden off tomato trays (2 hrs shade)" />
        </div>
        <div class="field">
          <label for="tDue">Due Date (optional)</label>
          <input id="tDue" type="date" class="input" value="${toISODate(todayLocal())}" />
        </div>
      </div>
    `;
    const foot = `
      <button type="button" class="btn btn-secondary btn-sm" id="cancelTaskBtn">Cancel</button>
      <button type="button" class="btn btn-primary btn-sm" id="saveTaskBtn">Add Task</button>
    `;
    openModal('Add Care Task', body, foot, (close) => {
      document.getElementById('cancelTaskBtn').addEventListener('click', close);
      document.getElementById('saveTaskBtn').addEventListener('click', () => {
        const title = document.getElementById('tTitle').value.trim();
        if (!title) return;
        state.tasks.push({ id: uid('t'), title, due: document.getElementById('tDue').value, done: false });
        saveState();
        close();
        renderApp();
        showToast('Task added!');
      });
    });
  }

  // Add Custom Plant Modal
  function openCustomPlantModal() {
    const body = `
      <div class="form-grid">
        <div class="form-grid cols-2">
          <div class="field">
            <label for="cpName">Plant Name</label>
            <input id="cpName" class="input" placeholder="e.g. Okra or Nasturtium" />
          </div>
          <div class="field">
            <label for="cpEmoji">Icon Emoji</label>
            <input id="cpEmoji" class="input" value="🌿" maxlength="4" />
          </div>
        </div>
        <div class="form-grid cols-2">
          <div class="field">
            <label for="cpCat">Category</label>
            <select id="cpCat" class="select">
              <option value="vegetable">Vegetable</option>
              <option value="herb">Herb</option>
              <option value="flower">Flower</option>
              <option value="fruit">Fruit</option>
            </select>
          </div>
          <div class="field">
            <label for="cpMethod">Recommended Start</label>
            <select id="cpMethod" class="select">
              <option value="indoor_start">Start Indoors</option>
              <option value="direct_sow">Direct Sow</option>
              <option value="either">Either</option>
            </select>
          </div>
        </div>
        <div class="form-grid cols-2">
          <div class="field">
            <label for="cpOffset">Weeks vs Last Frost</label>
            <input id="cpOffset" type="number" class="input" value="-6" />
            <span class="field-hint">Negative = before last frost (e.g. -6)</span>
          </div>
          <div class="field">
            <label for="cpMaturity">Days to Maturity</label>
            <input id="cpMaturity" class="input" placeholder="e.g. 60 days" />
          </div>
        </div>
        <div class="field">
          <label for="cpGuide">How to Start &amp; Care Notes</label>
          <textarea id="cpGuide" class="textarea" placeholder="Sowing depth, germination temp, sun/water notes..."></textarea>
        </div>
      </div>
    `;
    const foot = `
      <button type="button" class="btn btn-secondary btn-sm" id="cancelCpBtn">Cancel</button>
      <button type="button" class="btn btn-primary btn-sm" id="saveCpBtn">Add to Guide</button>
    `;
    openModal('Add Custom Plant', body, foot, (close) => {
      document.getElementById('cancelCpBtn').addEventListener('click', close);
      document.getElementById('saveCpBtn').addEventListener('click', () => {
        const name = document.getElementById('cpName').value.trim();
        if (!name) { showToast('Enter a plant name.'); return; }
        const method = document.getElementById('cpMethod').value;
        const off = Number(document.getElementById('cpOffset').value) || 0;
        state.customPlants.push({
          id: uid('cust'),
          name,
          emoji: document.getElementById('cpEmoji').value.trim() || '🌿',
          category: document.getElementById('cpCat').value,
          method,
          methodReason: 'Custom plant added to your local garden guide.',
          hardiness: off <= -2 ? 'hardy' : 'tender',
          indoorStart: method !== 'direct_sow' ? [off - 1, off + 1] : null,
          hardenOffDays: method !== 'direct_sow' ? 7 : 0,
          transplant: method === 'indoor_start' ? [1, 2] : null,
          directSow: method !== 'indoor_start' ? [off, off + 3] : null,
          fallSowBeforeFrost: null,
          germTempF: [65, 75],
          soilTempMinF: 55,
          germDays: [7, 14],
          depthIn: 0.25,
          spacingIn: 12,
          rowSpacingIn: 24,
          sun: 'Full sun',
          water: 'Even moisture',
          soilPh: '6.0–7.0',
          daysToMaturity: document.getElementById('cpMaturity').value.trim() || '60 days',
          viabilityYears: 3,
          companions: [],
          avoid: [],
          howToStart: document.getElementById('cpGuide').value.trim() || 'Follow packet instructions for local sowing depth and moisture.',
          commonProblems: []
        });
        saveState();
        close();
        renderApp();
        showToast(`${name} added to Plant Guide!`);
      });
    });
  }

  // Global wiring
  document.getElementById('sidebarSettingsBtn').addEventListener('click', openSettingsModal);
  document.getElementById('mobileSettingsBtn').addEventListener('click', openSettingsModal);
  document.getElementById('mobileZoneBtn').addEventListener('click', openSettingsModal);

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      const hadController = !!navigator.serviceWorker.controller;
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || refreshing) return;
        refreshing = true;
        window.location.reload();
      });
      navigator.serviceWorker
        .register('/planner/sw.js', { scope: '/planner/', updateViaCache: 'none' })
        .then((reg) => reg.update().catch(() => {}))
        .catch(() => {});
    });
  }

  renderApp();
  if (window.ShaleyPlanner) {
    const used = (() => {
      try { return localStorage.getItem('shaley_planner_used_v1'); } catch { return ''; }
    })();
    if (used) window.ShaleyPlanner.maybeShowPrompt();
    else {
      const mark = () => window.ShaleyPlanner.onFirstUse();
      window.addEventListener('pointerdown', mark, { once: true });
      window.addEventListener('keydown', mark, { once: true });
    }
  }
})();
