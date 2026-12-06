// Signale au CSS que le JavaScript fonctionne (active les animations .reveal sans flash)
document.documentElement.classList.add('js');

document.addEventListener('DOMContentLoaded', function() {
    // Forcer la lecture des états animations
    document.addEventListener("touchstart", function() {}, {passive: true});

    const header = document.querySelector('.site-header');
    const mobileThemeBtn = document.getElementById('mobileThemeBtn');
    const themeToggleLabel = document.getElementById('themeToggle');

    // Barre de progression de lecture
    let barreLecture = document.querySelector('.barre-lecture');
    if (!barreLecture) {
        barreLecture = document.createElement('div');
        barreLecture.className = 'barre-lecture';
        barreLecture.setAttribute('aria-hidden', 'true');
        document.body.prepend(barreLecture);
    }

    function updateProgress() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
        barreLecture.style.width = pct + '%';
    }

    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    updateProgress();

    // Garantit l'affichage des icônes icons-lune et icons-soleil dans les toggles
    if (themeToggleLabel) {
        const track = themeToggleLabel.querySelector('.switch-track');
        if (track && !track.querySelector('.theme-icon-img')) {
            track.innerHTML = `
                <span class="icon-moon">
                    <img src="images/icons-lune.png" alt="Mode sombre" class="theme-icon-img" onerror="this.onerror=null; this.src='images/icons-lune.svg';">
                </span>
                <span class="icon-sun">
                    <img src="images/icons-soleil.png" alt="Mode clair" class="theme-icon-img" onerror="this.onerror=null; this.src='images/icons-soleil.svg';">
                </span>
                <div class="switch-thumb"></div>
            `;
        }
    }

    if (mobileThemeBtn) {
        mobileThemeBtn.setAttribute('role', 'switch');
        mobileThemeBtn.classList.add('visible');
        if (!mobileThemeBtn.querySelector('.mini-icon-moon')) {
            mobileThemeBtn.innerHTML = `
                <span class="mini-toggle-track">
                    <span class="mini-icon-moon">
                        <img src="images/icons-lune.png" alt="Mode sombre" class="theme-icon-img" onerror="this.onerror=null; this.src='images/icons-lune.svg';">
                    </span>
                    <span class="mini-icon-sun">
                        <img src="images/icons-soleil.png" alt="Mode clair" class="theme-icon-img" onerror="this.onerror=null; this.src='images/icons-soleil.svg';">
                    </span>
                    <span class="mini-toggle-thumb"></span>
                </span>
            `;
        }
    }

    // Gestion du menu burger mobile (ouverture & fermeture sur croix / liens / Échap / redimensionnement)
    const burgerMenu = document.querySelector('.burger-menu');
    const mainNav = document.querySelector('.main-nav');
    const closeMobileMenuBtn = document.getElementById('closeMobileMenuBtn');
    const navLinks = document.querySelectorAll('.main-nav a');

    function closeMobileMenu() {
        if (burgerMenu) {
            burgerMenu.classList.remove('active');
            burgerMenu.setAttribute('aria-expanded', 'false');
        }
        if (mainNav) mainNav.classList.remove('active');
        document.body.style.overflow = '';
        if (mobileThemeBtn) {
            mobileThemeBtn.classList.remove('hidden-menu');
        }
    }

    if (burgerMenu && mainNav) {
        burgerMenu.addEventListener('click', function() {
            const isMenuOpen = mainNav.classList.toggle('active');
            burgerMenu.classList.toggle('active', isMenuOpen);
            burgerMenu.setAttribute('aria-expanded', String(isMenuOpen));
            document.body.style.overflow = isMenuOpen ? 'hidden' : '';
            if (mobileThemeBtn) {
                mobileThemeBtn.classList.toggle('hidden-menu', isMenuOpen);
            }
        });

        if (closeMobileMenuBtn) {
            closeMobileMenuBtn.addEventListener('click', function(e) {
                e.preventDefault();
                e.stopPropagation();
                closeMobileMenu();
            });
        }

        navLinks.forEach(link => {
            link.addEventListener('click', closeMobileMenu);
        });

        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape' && mainNav.classList.contains('active')) {
                closeMobileMenu();
            }
        });

        window.matchMedia('(min-width: 992px)').addEventListener('change', function(e) {
            if (e.matches && mainNav.classList.contains('active')) {
                closeMobileMenu();
            }
        });
    }

    // Animations d'apparition au défilement (.reveal)
    const revealTargets = document.querySelectorAll(
        '.intro-left, .intro-right, .feature-container, .clients-section .section-header, .client-item, [data-pour-qui-item], .values-section .section-header, .value-card'
    );

    revealTargets.forEach((el, idx) => {
        el.classList.add('reveal');
        if (el.classList.contains('value-card') || el.classList.contains('client-item') || el.hasAttribute('data-pour-qui-item')) {
            const delay = idx % 3;
            if (delay === 1) el.classList.add('reveal-d1');
            if (delay === 2) el.classList.add('reveal-d2');
        }
    });

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

        document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    } else {
        document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
    }

    // Header fixe avec animation d'affichage / masquage au scroll (identique à Bootstrap)
    let lastScroll = window.scrollY || 0;
    const scrollThreshold = 10;

    function handleScroll() {
        if (!header) return;
        if (mainNav && mainNav.classList.contains('active')) return;

        const currentScroll = window.scrollY || document.documentElement.scrollTop;

        if (currentScroll <= 20) {
            header.classList.remove('nav-hidden');
            lastScroll = 0;
            return;
        }

        if (Math.abs(currentScroll - lastScroll) <= scrollThreshold) return;

        if (currentScroll > lastScroll) {
            header.classList.add('nav-hidden');
        } else {
            header.classList.remove('nav-hidden');
        }

        lastScroll = currentScroll;
    }

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // Animations légères sur les cartes Valeurs (Interactions avancées au clic)
    const valueCards = document.querySelectorAll('.value-card');
    valueCards.forEach(card => {
        card.addEventListener('click', function() {
            const title = this.querySelector('h3').textContent;
            console.log(`Valeur consultée : ${title}`);
        });
    });

    // Section « Pour qui » : suppression de toute sélection par défaut & animation uniquement au survol / focus clavier
    const pourQuiItems = document.querySelectorAll('[data-pour-qui-item], .clients-list .client-item');
    pourQuiItems.forEach(item => {
        // Retire toute sélection active par défaut
        item.classList.remove('mobile-open', 'active');

        // Évite qu'un clic/tap ne verrouille une sélection persistante ou :focus-visible
        item.addEventListener('click', function() {
            this.classList.remove('mobile-open', 'active');
            if (document.activeElement === this) {
                this.blur();
            }
        });

        // Accessibilité clavier (Entrée / Espace) alignée sur global.js (Bootstrap)
        item.addEventListener('keydown', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                this.focus();
            }
        });
    });

    // Gestion du toggle mode sombre / clair (Desktop + Mobile)
    const themeCheckbox = document.getElementById('themeCheckbox');
    const body = document.body;

    function applySavedTheme() {
        const isLight = localStorage.getItem('theme') === 'light';
        
        if (isLight) {
            body.classList.add('light-mode');
        } else {
            body.classList.remove('light-mode');
        }

        if (themeCheckbox) {
            themeCheckbox.checked = isLight;
        }

        if (mobileThemeBtn) {
            mobileThemeBtn.setAttribute('aria-checked', isLight ? 'true' : 'false');
        }

        handleScroll();
    }

    applySavedTheme();
    window.addEventListener('pageshow', applySavedTheme);

    if (themeCheckbox) {
        themeCheckbox.addEventListener('change', function() {
            localStorage.setItem('theme', this.checked ? 'light' : 'dark');
            applySavedTheme();
        });
    }

    if (mobileThemeBtn) {
        mobileThemeBtn.addEventListener('click', function() {
            const nextTheme = body.classList.contains('light-mode') ? 'dark' : 'light';
            localStorage.setItem('theme', nextTheme);
            applySavedTheme();
        });
    }
});
