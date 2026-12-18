(function () {
  const form = document.getElementById('signupForm');
  const note = document.getElementById('signupNote');
  if (!form || !note) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const emailInput = form.querySelector('input[name="email"]');
    const trap = form.querySelector('input[name="website"]');
    const button = form.querySelector('button');
    const email = emailInput ? emailInput.value.trim() : '';
    const website = trap ? trap.value : '';
    const lang = document.documentElement.lang === 'es' ? 'es' : 'en';
    const page = window.location && typeof window.location.pathname === 'string'
      ? window.location.pathname
      : '';
    const params = new URLSearchParams(window.location.search);
    const utm = (name) => {
      const value = params.get(name);
      return typeof value === 'string' ? value : '';
    };
    const waiting = lang === 'es' ? 'Un momento.' : 'One moment.';
    const later = lang === 'es'
      ? 'Inténtelo de nuevo en un momento.'
      : 'Please try again in a moment.';
    if (button) button.disabled = true;
    note.textContent = waiting;
    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          website,
          lang,
          page,
          utm_source: utm('utm_source'),
          utm_medium: utm('utm_medium'),
          utm_campaign: utm('utm_campaign'),
        }),
      });
      let data = {};
      try { data = await response.json(); } catch (error) { data = {}; }
      const message = typeof data.message === 'string' ? data.message : data.error;
      note.textContent = typeof message === 'string' && message.length < 240
        ? message
        : later;
      if (response.ok && data.status === 'ok' && emailInput) emailInput.value = '';
    } catch (error) {
      note.textContent = later;
    } finally {
      if (button) button.disabled = false;
    }
  });
})();
