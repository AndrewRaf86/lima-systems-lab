// Cookieless Vercel Web Analytics plus custom events for contact clicks.
// Only shipped when the site is built with LIMA_ANALYTICS=1 (Web Analytics must be enabled in the Vercel dashboard).
// No cookies, no personal data: events carry only the page path.
window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
const script = document.createElement('script');
script.defer = true;
script.src = '/_vercel/insights/script.js';
document.head.append(script);

const track = (name) => {
  try {
    window.va('event', { name, data: { page: location.pathname } });
  } catch {
    // Analytics must never break the page.
  }
};

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-send]')) track('assessment_sent');
  else if (e.target.closest('[data-copy]')) track('assessment_copied');
  const a = e.target.closest('a[href]');
  if (!a) return;
  const href = a.getAttribute('href');
  if (href.startsWith('https://wa.me/')) track('whatsapp_click');
  else if (href.startsWith('mailto:')) track('email_click');
  else if (href.startsWith('tel:')) track('phone_click');
});
