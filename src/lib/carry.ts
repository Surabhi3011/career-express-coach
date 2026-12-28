import { site } from '../data/site';
import { cart } from '../stores/cart';
import { parsePitchName, pitchQuery } from './pitch';

const name = parsePitchName(location.search);

if (name) {
  // Set just before a link is used, so links drawn later by React are covered too.
  const carry = (event: Event) => {
    const link = event.target instanceof Element ? event.target.closest('a') : null;
    if (!link || link.origin !== location.origin || link.pathname.endsWith('.pdf')) return;
    // A jump within this page must keep the current query, or the browser would reload.
    const samePage = link.hash !== '' && link.pathname === location.pathname;
    link.search = samePage ? location.search : pitchQuery(name);
  };
  document.addEventListener('pointerdown', carry, true);
  document.addEventListener('click', carry, true);

  const swap = (selector: string, text: string) =>
    document.querySelectorAll(selector).forEach((el) => {
      el.textContent = text;
    });
  swap('[data-brand]', name);
  swap('[data-coach]', site.pitch.coach);
  swap('[data-ribbon]', site.pitch.ribbon.replace('{name}', () => name));
  document.querySelector('[data-ask]')?.remove();
  document.title = document.title.replace(site.name, () => name);
}
document.documentElement.classList.remove('swapping');

cart.subscribe((ids) => {
  document.querySelectorAll('[data-cart]').forEach((el) => {
    el.textContent = ids.length > 0 ? `Cart (${ids.length})` : 'Cart';
  });
});
