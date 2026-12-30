'use strict';

document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', () => {
    /* ---------- 1. Barre de progression de lecture (identique à global.js) ---------- */
    if (!document.querySelector('.barre-lecture')) {
        const barre = document.createElement('div');
        barre.className = 'barre-lecture';
        barre.setAttribute('aria-hidden', 'true');
        document.body.prepend(barre);

        const majBarre = () => {
            const hauteur = document.documentElement.scrollHeight - window.innerHeight;
            barre.style.width = hauteur > 0
                ? `${Math.min(100, Math.max(0, (window.scrollY / hauteur) * 100))}%`
                : '0';
        };

        window.addEventListener('scroll', majBarre, { passive: true });
        window.addEventListener('resize', majBarre, { passive: true });
        majBarre();
    }

    /* ---------- 2. Animation du header au scroll (masquage vers le bas / apparition vers le haut) ---------- */
    const header = document.querySelector('.site-header');
    const mainNav = document.getElementById('main-nav');
    if (header && header.dataset.scrollAnimInit !== 'true') {
        header.dataset.scrollAnimInit = 'true';
        let lastScroll = window.scrollY || 0;
        const seuil = 10;

        window.addEventListener('scroll', () => {
            if (mainNav && mainNav.classList.contains('active')) return;

            const currentScroll = window.scrollY || document.documentElement.scrollTop;

            if (currentScroll <= 20) {
                header.classList.remove('nav-hidden');
                lastScroll = 0;
                return;
            }

            if (Math.abs(currentScroll - lastScroll) <= seuil) return;

            if (currentScroll > lastScroll) {
                header.classList.add('nav-hidden');
            } else {
                header.classList.remove('nav-hidden');
            }

            lastScroll = currentScroll;
        }, { passive: true });
    }

    /* ---------- 3. En-tête du menu mobile identique à la version Bootstrap ---------- */
    if (mainNav && !mainNav.querySelector('.w3c-mobile-menu-header')) {
        const menuBtn = document.getElementById('menu-btn');
        const fabBtn = document.getElementById('theme-fab');
        const headerLogo = header ? header.querySelector('.brand-logo') : null;
        const headerLogin = header ? header.querySelector('.btn-login') : null;

        const closeMobileMenu = () => {
            mainNav.classList.remove('active');
            if (menuBtn) {
                menuBtn.classList.remove('active');
                menuBtn.setAttribute('aria-expanded', 'false');
            }
            document.body.style.overflow = '';
            if (fabBtn) fabBtn.classList.remove('hidden-menu');
        };

        const mobileHeader = document.createElement('div');
        mobileHeader.className = 'w3c-mobile-menu-header';

        const logoLink = document.createElement('a');
        logoLink.className = 'w3c-menu-logo';
        logoLink.href = 'index.html';
        logoLink.setAttribute('aria-label', 'Jade Clean – accueil');
        if (headerLogo) {
            logoLink.appendChild(headerLogo.cloneNode(true));
        }

        const actions = document.createElement('div');
        actions.className = 'w3c-mobile-menu-actions';

        const loginLink = document.createElement('a');
        loginLink.className = 'w3c-mobile-menu-login';
        loginLink.href = headerLogin ? headerLogin.getAttribute('href') : 'connexion.html';
        loginLink.textContent = 'Se connecter';

        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'w3c-mobile-menu-close';
        closeBtn.setAttribute('aria-label', 'Fermer le menu');
        closeBtn.innerHTML = '&times;';
        closeBtn.addEventListener('click', closeMobileMenu);

        actions.appendChild(loginLink);
        actions.appendChild(closeBtn);
        mobileHeader.appendChild(logoLink);
        mobileHeader.appendChild(actions);

        const navLabel = document.createElement('p');
        navLabel.className = 'w3c-mobile-menu-label';
        navLabel.textContent = 'NAVIGATION';

        mainNav.insertBefore(navLabel, mainNav.firstChild);
        mainNav.insertBefore(mobileHeader, navLabel);
    }

    /* ---------- 4. Flèche de scroll animée : défilement fluide vers la grille ---------- */
    const scrollIndicator = document.querySelector('.scroll-indicator');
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

    /* ---------- 5. Animations d'apparition au défilement (.reveal) ---------- */
    const revealElements = document.querySelectorAll('.reveal');
    if (revealElements.length) {
        if (!('IntersectionObserver' in window)) {
            revealElements.forEach((el) => el.classList.add('visible'));
        } else {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

            revealElements.forEach((el) => observer.observe(el));
        }
    }

    /* ---------- 6. Filtres, accordéons et sélection de prestations ---------- */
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

    /* Pop-up de demande de devis */
    const modal = document.getElementById('devisModal');
    const devisForm = document.getElementById('devis-form');
    let lastTrigger = null;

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

        lastTrigger = document.activeElement;
        modal.showModal();
        document.body.classList.add('devis-modal-open');
        modal.querySelector('.devis-modal-panel').scrollTop = 0;
        document.getElementById('etablissement')?.focus();
    };

    const closeDevis = () => modal?.open && modal.close();

    modal?.addEventListener('close', () => {
        document.body.classList.remove('devis-modal-open');
        lastTrigger?.focus?.();
    });
    modal?.addEventListener('click', (e) => {
        if (e.target === modal) closeDevis();
    });
    modal?.querySelectorAll('[data-devis-close]').forEach((btn) => btn.addEventListener('click', closeDevis));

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

    /* Ouverture directe depuis l'accueil (prestations.html?devis=...) */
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
