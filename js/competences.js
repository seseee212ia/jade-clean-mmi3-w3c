'use strict';

document.addEventListener('DOMContentLoaded', () => {

  /* ---------- 1. Défilement fluide sur la flèche du hero ---------- */
  const scrollIndicator = document.querySelector('.banniere-competences .scroll-indicator');
  if (scrollIndicator) {
    scrollIndicator.addEventListener('click', (e) => {
      const targetId = scrollIndicator.getAttribute('href');
      if (targetId && targetId.startsWith('#')) {
        const target = document.querySelector(targetId);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
        }
      }
    });
  }

  /* ---------- 2. Filtres par fréquence ---------- */
  const filterButtons = document.querySelectorAll('[data-freq-filter]');
  const mainRows = document.querySelectorAll('#prestationsTableBody .prestation-main-row');
  const detailRows = document.querySelectorAll('#prestationsTableBody .prestation-detail-row');

  const closeAllDetails = () => {
    mainRows.forEach((row) => {
      row.classList.remove('is-open');
      row.setAttribute('aria-expanded', 'false');
    });
    detailRows.forEach((detail) => {
      detail.hidden = true;
    });
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.freqFilter;
      filterButtons.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      closeAllDetails();

      mainRows.forEach((row) => {
        const match = filter === 'all' || row.dataset.freq === filter;
        row.hidden = !match;
      });
    });
  });

  /* ---------- 3. Accordéons des lignes de prestations ---------- */
  const toggleRowDetail = (row) => {
    const detailId = row.getAttribute('aria-controls');
    const detailRow = detailId ? document.getElementById(detailId) : null;
    if (!detailRow) return;

    const willOpen = detailRow.hidden;
    closeAllDetails();

    if (willOpen) {
      row.classList.add('is-open');
      row.setAttribute('aria-expanded', 'true');
      detailRow.hidden = false;
    }
  };

  mainRows.forEach((row) => {
    row.addEventListener('click', (e) => {
      if (e.target.closest('.prestation-checkbox') || e.target.closest('.col-select')) {
        return;
      }
      toggleRowDetail(row);
    });

    row.addEventListener('keydown', (e) => {
      if (e.target.closest('.prestation-checkbox')) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleRowDetail(row);
      }
    });
  });

  /* ---------- 4. Sélection multi-prestations & barre de devis ---------- */
  const checkboxes = document.querySelectorAll('.prestation-checkbox');
  const countText = document.getElementById('selectionCountText');
  const previewList = document.getElementById('selectionPreviewList');
  const btnDevisSelection = document.getElementById('btnDevisSelection');

  const updateSelectionBar = () => {
    const selected = Array.from(checkboxes)
      .filter((cb) => cb.checked)
      .map((cb) => cb.dataset.service);

    if (!countText || !previewList || !btnDevisSelection) return;

    if (selected.length === 0) {
      countText.textContent = '0 prestation sélectionnée';
      previewList.textContent =
        'Cochez une ou plusieurs lignes ci-dessus pour demander un devis groupé.';
      btnDevisSelection.disabled = true;
    } else {
      countText.textContent = `${selected.length} prestation${selected.length > 1 ? 's' : ''} sélectionnée${selected.length > 1 ? 's' : ''}`;
      previewList.textContent = selected.join(' • ');
      btnDevisSelection.disabled = false;
    }
  };

  checkboxes.forEach((cb) => cb.addEventListener('change', updateSelectionBar));

  /* ---------- 5. Pop-up de demande de devis ---------- */
  const modalEl = document.getElementById('devisModal');
  const devisForm = document.getElementById('devis-form');
  const modal = modalEl ? bootstrap.Modal.getOrCreateInstance(modalEl) : null;

  const openDevis = ({ besoin = '', projet = '', forfait = '', mode = '', label = 'Forfait sélectionné', badge = '' } = {}) => {
    if (!modal || !devisForm) return;
    devisForm.jcReset?.();
    devisForm.querySelectorAll('input[type=hidden][name=forfait]').forEach((h) => h.remove());

    const besoinField = document.getElementById('besoin');
    if (besoin && besoinField) besoinField.value = besoin;
    const message = document.getElementById('message');
    if (message) message.value = projet;

    const badgeBox = document.getElementById('forfaitBadge');
    if (forfait) {
      forfait = forfait.replace(/^Forfait\s+/i, '');
      mode = mode === 'mensuel' ? 'mensuel' : 'annuel';
      badge = `${forfait} · abonnement ${mode}`;
      const hidden = document.createElement('input');
      hidden.type = 'hidden';
      hidden.name = 'forfait';
      hidden.value = `${forfait} (${mode})`;
      devisForm.append(hidden);
    }
    if (badgeBox) {
      badgeBox.hidden = !badge;
      document.getElementById('forfaitBadgeLabel').textContent = label;
      document.getElementById('forfaitBadgeText').textContent = badge;
    }

    modalEl.querySelector('.devis-modal-panel').scrollTop = 0;
    modal.show();
  };

  modalEl?.addEventListener('shown.bs.modal', () => document.getElementById('etablissement')?.focus());

  btnDevisSelection?.addEventListener('click', () => {
    const selected = Array.from(checkboxes)
      .filter((cb) => cb.checked)
      .map((cb) => `- ${cb.dataset.service}`);

    if (selected.length === 0) return;

    openDevis({
      besoin: 'ponctuel',
      projet: `Demande de devis pour les prestations suivantes :\n${selected.join('\n')}`,
      label: selected.length > 1 ? 'Prestations sélectionnées' : 'Prestation sélectionnée',
      badge: `${selected.length} à la carte`,
    });
  });

  document.querySelectorAll('[data-formule]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const forfait = (link.getAttribute('data-formule') || 'Forfait Signature').replace('Forfait ', '');
      const mode = link.closest('.is-mensuel') ? 'mensuel' : 'annuel';
      const projet = `Bonjour, je souhaite obtenir un devis pour le forfait ${forfait} en abonnement ${mode}.`;
      openDevis({ besoin: 'abonnement', projet, forfait, mode });
    });
  });

  /* Ouverture directe depuis l'accueil (competences.html?devis=...) */
  const params = new URLSearchParams(window.location.search);
  if (params.has('devis')) {
    const forfait = params.get('forfait') || '';
    const mode = params.get('mode') || 'annuel';
    const besoin = ['abonnement', 'forfait', 'ponctuel', 'urgence'].includes(params.get('devis')) ? params.get('devis') : '';
    openDevis({
      besoin,
      forfait,
      mode,
      projet: forfait ? `Bonjour, je souhaite obtenir un devis pour le forfait ${forfait} en abonnement ${mode === 'mensuel' ? 'mensuel' : 'annuel'}.` : '',
    });
    history.replaceState(null, '', window.location.pathname);
  }

  updateSelectionBar();
});
