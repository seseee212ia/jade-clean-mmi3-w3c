'use strict';
/* Bascule Annuel / Mensuel des tarifs d'abonnement (accueil et compétences) */
document.querySelectorAll('[data-billing]').forEach(btn => {
  btn.addEventListener('click', () => {
    const groupe = btn.parentElement;
    groupe.closest('section').classList.toggle('is-mensuel', btn.dataset.billing === 'mensuel');
    groupe.querySelectorAll('[data-billing]').forEach(b => {
      b.classList.toggle('active', b === btn);
      b.setAttribute('aria-pressed', b === btn);
    });
  });
});
