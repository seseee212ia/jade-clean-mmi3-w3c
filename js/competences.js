'use strict';

document.addEventListener('DOMContentLoaded', () => {
  const PREFILL_STORAGE_KEY = 'jadeCleanDevisPrefill';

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

  /* ---------- 5. Pré-remplissage vers contact.html ---------- */
  const sendPrefillToContact = ({ besoin, projet, forfait = '', mode = '' }) => {
    try {
      sessionStorage.setItem(
        PREFILL_STORAGE_KEY,
        JSON.stringify({ besoin, projet, forfait, mode }),
      );
    } catch {
      /* ignore */
    }
    const params = new URLSearchParams({ besoin, projet });
    if (forfait) params.set('forfait', forfait);
    if (mode) params.set('mode', mode);
    window.location.href = `contact.html?${params.toString()}`;
  };

  btnDevisSelection?.addEventListener('click', () => {
    const selected = Array.from(checkboxes)
      .filter((cb) => cb.checked)
      .map((cb) => `- ${cb.dataset.service}`);

    if (selected.length === 0) return;

    const besoin = 'ponctuel';
    const projet = `Demande de devis pour les prestations suivantes :\n${selected.join('\n')}`;
    sendPrefillToContact({ besoin, projet });
  });

  document.querySelectorAll('[data-formule]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const forfait = (link.getAttribute('data-formule') || 'Forfait Signature').replace('Forfait ', '');
      const mode = link.closest('.is-mensuel') ? 'mensuel' : 'annuel';
      const projet = `Bonjour, je souhaite obtenir un devis pour le forfait ${forfait} en abonnement ${mode}.`;
      sendPrefillToContact({ besoin: 'abonnement', projet, forfait, mode });
    });
  });

  updateSelectionBar();
});
