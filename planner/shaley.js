// Shaley Gardens site links, Ocala guide matches, and planner newsletter signup.
(function () {
  'use strict';

  const SIGNUP_KEY = 'shaley_planner_signup_v1';
  const USED_KEY = 'shaley_planner_used_v1';

  const GUIDES = {
    frost: { href: '/ocala-frost-dates.html', label: 'Ocala and Marion County frost dates' },
    january: { href: '/ocala-january-planting-guide.html', label: 'What to plant in Ocala in January' },
    calendar: { href: '/calendar.html', label: 'Central Florida planting calendar' },
    freeze: { href: '/freeze.html', label: 'Freeze protection' },
    lawns: { href: '/lawns.html', label: 'Sandy soil lawns' },
    fall: { href: '/fall-vegetables.html', label: 'Fall and winter vegetables' },
    guides: { href: '/guides', label: 'Monthly planting guides' }
  };

  const FALL_PLANTS = new Set([
    'carrot', 'radish', 'beet', 'lettuce', 'spinach', 'kale', 'swiss-chard',
    'broccoli', 'cabbage', 'onion', 'garlic', 'potato', 'snap-pea'
  ]);
  const TENDER_PLANTS = new Set([
    'tomato', 'cherry-tomato', 'bell-pepper', 'jalapeno', 'cucumber',
    'zucchini', 'butternut', 'basil'
  ]);
  const JANUARY_PLANTS = new Set([
    'tomato', 'cherry-tomato', 'bell-pepper', 'jalapeno', 'carrot', 'lettuce',
    'kale', 'spinach', 'broccoli', 'cabbage', 'onion', 'snap-pea', 'cilantro',
    'dill', 'beet', 'radish'
  ]);

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function uniqueGuides(list) {
    const seen = new Set();
    return list.filter((item) => {
      if (!item || seen.has(item.href)) return false;
      seen.add(item.href);
      return true;
    });
  }

  function guidesForPlant(plant) {
    if (!plant || !plant.id) return [];
    const links = [GUIDES.calendar];
    if (TENDER_PLANTS.has(plant.id)) {
      links.push(GUIDES.frost, GUIDES.freeze);
    }
    if (FALL_PLANTS.has(plant.id)) links.push(GUIDES.fall);
    if (JANUARY_PLANTS.has(plant.id)) links.push(GUIDES.january);
    return uniqueGuides(links);
  }

  function renderGuideLinks(guides, heading) {
    if (!guides.length) return '';
    return `
      <div class="shaley-guides">
        <div class="shaley-guides-title">${escapeHtml(heading)}</div>
        <ul>
          ${guides.map((guide) => `<li><a href="${escapeHtml(guide.href)}">${escapeHtml(guide.label)}</a></li>`).join('')}
        </ul>
      </div>
    `;
  }

  function localGuidesHtml() {
    return renderGuideLinks(
      [GUIDES.frost, GUIDES.january, GUIDES.calendar, GUIDES.freeze, GUIDES.fall, GUIDES.lawns, GUIDES.guides],
      'Shaley Gardens guides for Ocala'
    );
  }

  function plantGuidesHtml(plant) {
    return renderGuideLinks(guidesForPlant(plant), 'Related Shaley Gardens guides');
  }

  function timingGuidesHtml() {
    return renderGuideLinks(
      [GUIDES.frost, GUIDES.calendar, GUIDES.january, GUIDES.freeze],
      'Ocala timing from Shaley Gardens'
    );
  }

  function readFlag(key) {
    try {
      return localStorage.getItem(key) || '';
    } catch {
      return '';
    }
  }

  function writeFlag(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Private browsing can refuse storage.
    }
  }

  function signupState() {
    return readFlag(SIGNUP_KEY);
  }

  function markUsed() {
    if (!readFlag(USED_KEY)) writeFlag(USED_KEY, String(Date.now()));
  }

  function utmValue(name) {
    try {
      const value = new URLSearchParams(window.location.search).get(name);
      return typeof value === 'string' ? value : '';
    } catch {
      return '';
    }
  }

  function signupFormHtml(formId, noteId) {
    return `
      <form id="${formId}" class="shaley-signup-form">
        <label class="sr-only" for="${formId}-email">Email address</label>
        <input id="${formId}-email" name="email" type="email" autocomplete="email" maxlength="254" placeholder="Email address" required />
        <div class="hp" aria-hidden="true">
          <label for="${formId}-website">Leave this blank</label>
          <input id="${formId}-website" name="website" type="text" tabindex="-1" autocomplete="off" />
        </div>
        <button class="btn btn-primary btn-sm" type="submit">Sign up</button>
      </form>
      <p id="${noteId}" class="shaley-signup-note" role="status"></p>
    `;
  }

  async function submitSignup(form, note) {
    const emailInput = form.querySelector('input[name="email"]');
    const trap = form.querySelector('input[name="website"]');
    const button = form.querySelector('button');
    const email = emailInput ? emailInput.value.trim() : '';
    const website = trap ? trap.value : '';
    if (!navigator.onLine) {
      note.textContent = 'You are offline. Connect to the internet to get monthly Ocala planting reminders.';
      return false;
    }
    if (button) button.disabled = true;
    note.textContent = 'One moment.';
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          website,
          lang: 'en',
          page: '/planner/',
          utm_source: utmValue('utm_source') || 'planner',
          utm_medium: utmValue('utm_medium') || 'app',
          utm_campaign: utmValue('utm_campaign')
        })
      });
      let data = {};
      try { data = await response.json(); } catch { data = {}; }
      const message = typeof data.message === 'string' ? data.message : data.error;
      note.textContent = typeof message === 'string' && message.length < 240
        ? message
        : 'Please try again in a moment.';
      if (response.ok && data.status === 'ok') {
        writeFlag(SIGNUP_KEY, 'subscribed');
        if (emailInput) emailInput.value = '';
        return true;
      }
      return false;
    } catch {
      note.textContent = 'Could not reach the newsletter just now. Try again when you are online.';
      return false;
    } finally {
      if (button) button.disabled = false;
    }
  }

  function bindSignupForm(form, note, onSuccess) {
    if (!form || !note) return;
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      const ok = await submitSignup(form, note);
      if (ok && typeof onSuccess === 'function') onSuccess();
    });
  }

  function hidePrompt() {
    const root = document.getElementById('shaleySignupRoot');
    if (root) root.innerHTML = '';
  }

  function dismissPrompt() {
    writeFlag(SIGNUP_KEY, 'dismissed');
    hidePrompt();
  }

  function modalOpen() {
    const modal = document.getElementById('modalRoot');
    return !!(modal && modal.children.length);
  }

  function maybeShowPrompt() {
    if (signupState() === 'dismissed' || signupState() === 'subscribed') return;
    if (!readFlag(USED_KEY)) return;
    if (modalOpen()) return;
    const root = document.getElementById('shaleySignupRoot');
    if (!root || root.querySelector('.shaley-signup-card')) return;
    root.innerHTML = `
      <aside class="shaley-signup-card" role="dialog" aria-labelledby="shaleySignupTitle">
        <button type="button" class="shaley-signup-dismiss" id="shaleySignupDismiss" aria-label="Dismiss planting reminders">×</button>
        <h2 id="shaleySignupTitle">Get monthly Ocala planting reminders</h2>
        <p>Free notes for Zone 9a gardens. About once a month, with an unsubscribe link in every issue.</p>
        ${signupFormHtml('shaleyPlannerSignup', 'shaleyPlannerSignupNote')}
      </aside>
    `;
    document.getElementById('shaleySignupDismiss').addEventListener('click', dismissPrompt);
    bindSignupForm(
      document.getElementById('shaleyPlannerSignup'),
      document.getElementById('shaleyPlannerSignupNote'),
      () => {
        const card = root.querySelector('.shaley-signup-card');
        if (card) {
          card.querySelector('p').textContent = 'You are signed up. Watch your inbox for a welcome note.';
          const form = card.querySelector('form');
          if (form) form.remove();
        }
      }
    );
  }

  function settingsSignupHtml() {
    if (signupState() === 'subscribed') {
      return `
        <div class="shaley-settings-signup">
          <div class="shaley-guides-title">Monthly Ocala planting reminders</div>
          <p class="field-hint">You are signed up for the Shaley Gardens newsletter.</p>
        </div>
      `;
    }
    return `
      <div class="shaley-settings-signup">
        <div class="shaley-guides-title">Get monthly Ocala planting reminders</div>
        <p class="field-hint">Free Zone 9a notes from Shaley Gardens. Dismiss the reminder card any time; this form stays in Settings.</p>
        ${signupFormHtml('shaleySettingsSignup', 'shaleySettingsSignupNote')}
      </div>
    `;
  }

  function bindSettingsSignup() {
    bindSignupForm(
      document.getElementById('shaleySettingsSignup'),
      document.getElementById('shaleySettingsSignupNote')
    );
  }

  function onFirstUse() {
    markUsed();
    maybeShowPrompt();
  }

  window.ShaleyPlanner = {
    GUIDES,
    guidesForPlant,
    localGuidesHtml,
    plantGuidesHtml,
    timingGuidesHtml,
    settingsSignupHtml,
    bindSettingsSignup,
    onFirstUse,
    maybeShowPrompt,
    signupPayloadPreview() {
      return {
        page: '/planner/',
        utm_source: utmValue('utm_source') || 'planner',
        utm_medium: utmValue('utm_medium') || 'app',
        utm_campaign: utmValue('utm_campaign')
      };
    }
  };
})();
