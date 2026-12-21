'use strict';
/* Bascule Annuel / Mensuel des tarifs d'abonnement (accueil et compétences) */
document.querySelectorAll('[data-billing]').forEach(btn => {
  btn.addEventListener('click', () => {
    const groupe = btn.parentElement;
    const zone = groupe.closest('section');
    zone.classList.toggle('is-mensuel', btn.dataset.billing === 'mensuel');
    zone.querySelectorAll('a[href*="forfait="]').forEach(a => {
      a.href = a.getAttribute('href').replace(/mode=\w+/, 'mode=' + btn.dataset.billing);
    });
    groupe.querySelectorAll('[data-billing]').forEach(b => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-pressed', b === btn);
    });
  });
});
