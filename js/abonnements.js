'use strict';
/* Bascule Annuel / Mensuel des tarifs d'abonnement (accueil et prestations) */
document.querySelectorAll('.billing-toggle').forEach(toggle => {
  const zone = toggle.closest('section');
  toggle.addEventListener('click', e => {
    const btn = e.target.closest('[data-billing]');
    if (!btn) return;
    zone.classList.toggle('is-mensuel', btn.dataset.billing === 'mensuel');
    zone.querySelectorAll('a[href*="forfait="]').forEach(a => {
      a.href = a.getAttribute('href').replace(/mode=\w+/, 'mode=' + btn.dataset.billing);
    });
    toggle.querySelectorAll('[data-billing]').forEach(b => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-pressed', b === btn);
    });
  });
});
