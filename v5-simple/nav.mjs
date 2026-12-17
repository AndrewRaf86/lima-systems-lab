// Accessible mobile navigation drawer + live Lima (PET) clock for v5-simple.
import { language } from './src/demos.mjs';

const c = language((document.documentElement.lang || 'es').split('-')[0]);
const toggle = document.getElementById('toggle');
const menu = document.getElementById('vs-nav');

if (toggle && menu) {
  const setOpen = (open) => {
    menu.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? c.nav.close : c.nav.menu);
  };
  toggle.addEventListener('click', () => {
    const next = !menu.classList.contains('is-open');
    setOpen(next);
    if (next) menu.querySelector('summary, a')?.focus();
  });
  menu.addEventListener('click', (e) => {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (menu.classList.contains('is-open') && !menu.contains(e.target) && !toggle.contains(e.target)) {
      setOpen(false);
    }
  });
}

// Services dropdown: closes on Escape (focus returns to the trigger), outside click, or when focus leaves it.
const svc = document.querySelector('.vs-svc-menu');
if (svc) {
  const trigger = svc.querySelector('summary');
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && svc.open) {
      svc.open = false;
      trigger.focus();
    }
  });
  document.addEventListener('click', (e) => {
    if (svc.open && !svc.contains(e.target)) svc.open = false;
  });
  svc.addEventListener('focusout', (e) => {
    if (svc.open && e.relatedTarget && !svc.contains(e.relatedTarget)) svc.open = false;
  });
}

document.querySelectorAll('[data-lima-clock]').forEach((el) => {
  const update = () => {
    try {
      const now = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'America/Lima',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(new Date());
      el.textContent = `${now} PET`;
    } catch {
      el.textContent = 'UTC-5';
    }
  };
  update();
  setInterval(update, 30000);
});
