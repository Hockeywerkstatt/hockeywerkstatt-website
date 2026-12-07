const header = document.querySelector('.site-header');
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');

/* Header beim Scrollen */
const syncHeader = () => header?.classList.toggle('scrolled', window.scrollY > 20);
syncHeader();
window.addEventListener('scroll', syncHeader, { passive: true });

/* Mobile-Menü */
const setMenu = (open) => {
  if (!toggle || !nav) return;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Menü schliessen' : 'Menü öffnen');
  nav.classList.toggle('open', open);
};

toggle?.addEventListener('click', () => {
  setMenu(toggle.getAttribute('aria-expanded') !== 'true');
});

nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav?.classList.contains('open')) {
    setMenu(false);
    toggle?.focus();
  }
});

/* Einblend-Animationen (mit Fallback für ältere Browser) */
const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach(element => observer.observe(element));
} else {
  revealElements.forEach(element => element.classList.add('visible'));
}

/* Jahr im Footer */
const yearEl = document.querySelector('#year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* Interessenformular über Web3Forms, ohne Seitenwechsel */
const form = document.querySelector('#interest-form');
const statusEl = document.querySelector('#form-status');

form?.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button[type="submit"]');
  const setStatus = (text, state) => {
    if (!statusEl) return;
    statusEl.textContent = text;
    statusEl.dataset.state = state;
  };

  button.disabled = true;
  setStatus('Wird gesendet …', 'pending');

  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: new FormData(form)
    });
    const result = await response.json();

    if (response.ok && result.success) {
      form.reset();
      setStatus('Danke! Deine Anfrage ist bei uns angekommen. Wir melden uns bald.', 'success');
    } else {
      throw new Error(result.message || 'Fehler beim Senden');
    }
  } catch (error) {
    setStatus('Das hat leider nicht geklappt. Bitte schreib uns direkt an info@hockeywerkstatt.hockey.', 'error');
  } finally {
    button.disabled = false;
  }
});
