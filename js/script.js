'use strict';
/* script.js – JavaScript unique du site Jade Clean
1. Commun : menu burger, thème clair/sombre, validation (toutes les pages)
2. Comptes et session (JCAuth) : connexion, création de compte, données de l'espace client
3. Menu du compte dans l'en-tête (toutes les pages, si connecté)
4. Connexion     (actif seulement sur connexion.html)
5. Avis          (actif seulement sur avis.html)
6. Contact       (actif seulement sur contact.html)
7. Espace client (actif seulement sur espace_client.html) */

/* common.js – menu burger, thème clair/sombre, validation de formulaire (toutes les pages) */
(function () {
    var body = document.body;

    /* ---------- Thème ---------- */
    try { if (localStorage.getItem('theme') === 'light') body.classList.add('light-mode'); } catch (e) { /* stockage indisponible */ }
    var toggle = document.getElementById('theme-toggle');
    var fab = document.getElementById('theme-fab');
    var hasCustomFabIcons = Boolean(fab && fab.querySelector('.mini-toggle-track'));

    function syncTheme() {
        var light = body.classList.contains('light-mode');
        if (toggle) {
            toggle.checked = light;
            toggle.setAttribute('aria-label', light ? 'Activer le mode sombre' : 'Activer le mode clair');
        }
        if (fab) {
            if (!hasCustomFabIcons) fab.textContent = light ? '🌙' : '☀️';
            fab.setAttribute('aria-label', light ? 'Passer en mode sombre' : 'Passer en mode clair');
        }
    }
    function setTheme(light) {
        body.classList.toggle('light-mode', light);
        try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch (e) { /* ignore */ }
        syncTheme();
    }
    if (toggle) toggle.addEventListener('change', function () { setTheme(toggle.checked); });
    if (fab) {
        fab.addEventListener('click', function () { setTheme(!body.classList.contains('light-mode')); });
        if (!hasCustomFabIcons) {
            window.addEventListener('scroll', function () { fab.classList.toggle('visible', window.scrollY > 200); }, { passive: true });
        }
    }
    syncTheme();

    /* ---------- Menu burger ---------- */
    var btn = document.getElementById('menu-btn');
    var nav = document.getElementById('main-nav');
    function setMenu(open) {
        if (!btn || !nav) return;
        btn.classList.toggle('active', open);
        nav.classList.toggle('active', open);
        btn.setAttribute('aria-expanded', String(open));
        btn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
        body.style.overflow = open ? 'hidden' : '';
        if (fab && hasCustomFabIcons) fab.classList.toggle('hidden-menu', open);
    }
    if (btn && nav) {
        btn.addEventListener('click', function () { setMenu(!nav.classList.contains('active')); });
        nav.addEventListener('click', function (e) { if (e.target.closest('a')) setMenu(false); });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
        window.addEventListener('resize', function () { if (window.innerWidth >= 992) setMenu(false); });
    }

    /* ---------- Validation de formulaire (messages en français) ---------- */
    function clearErrors(form) {
        form.querySelectorAll('.field-error').forEach(function (n) { n.remove(); });
        form.querySelectorAll('[aria-invalid]').forEach(function (n) { n.removeAttribute('aria-invalid'); n.removeAttribute('aria-describedby'); });
    }
    function validate(form) {
        clearErrors(form);
        var first = null;
        form.querySelectorAll('input, select, textarea').forEach(function (el) {
            if (el.type === 'radio' && el.name && form.querySelector('input[name="' + el.name + '"][data-required]') !== el && !el.dataset.required) return;
            if (!el.willValidate || el.checkValidity()) return;
            var msg = el.validity.valueMissing ? (el.dataset.required || 'Ce champ est obligatoire.') : (el.title || el.validationMessage);
            var err = document.createElement('p');
            err.className = 'field-error';
            err.id = 'err-' + (el.id || el.name);
            err.textContent = msg;
            (el.closest('.form-group, .input-field') || el.parentNode).appendChild(err);
            el.setAttribute('aria-invalid', 'true');
            el.setAttribute('aria-describedby', err.id);
            if (!first) first = el;
        });
        if (first) first.focus();
        return !first;
    }
    function status(el, text, ok) {
        if (!el) return;
        el.textContent = text;
        el.className = 'form-status ' + (ok ? 'ok' : 'ko');
        el.focus();
    }

    /* ---------- En-tête du menu mobile (aligné sur Bootstrap) ---------- */
    if (nav && !nav.querySelector('.w3c-mobile-menu-header')) {
        var headerLogo = document.querySelector('.site-header .brand-logo');
        var headerLogin = document.querySelector('.site-header .btn-login');

        var topBar = document.createElement('div');
        topBar.className = 'w3c-mobile-menu-header';

        var logoLink = document.createElement('a');
        logoLink.className = 'w3c-menu-logo';
        logoLink.href = 'index.html';
        logoLink.setAttribute('aria-label', 'Jade Clean — accueil');
        if (headerLogo) {
            logoLink.appendChild(headerLogo.cloneNode(true));
        } else {
            logoLink.textContent = 'JADE clean';
        }

        var actionsWrap = document.createElement('div');
        actionsWrap.className = 'w3c-mobile-menu-actions';

        if (headerLogin) {
            var mobileLogin = headerLogin.cloneNode(true);
            mobileLogin.className = 'w3c-mobile-menu-login';
            mobileLogin.textContent = 'Se connecter';
            actionsWrap.appendChild(mobileLogin);
        }

        var closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'w3c-mobile-menu-close';
        closeBtn.setAttribute('aria-label', 'Fermer le menu');
        closeBtn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
        closeBtn.addEventListener('click', function () { setMenu(false); });
        actionsWrap.appendChild(closeBtn);

        topBar.appendChild(logoLink);
        topBar.appendChild(actionsWrap);

        var navLabel = document.createElement('p');
        navLabel.className = 'w3c-mobile-menu-label';
        navLabel.textContent = 'NAVIGATION';

        nav.insertBefore(navLabel, nav.firstChild);
        nav.insertBefore(topBar, nav.firstChild);
    }

  /* ---------- Navbar au scroll + Barre de lecture (aligné sur Bootstrap) ---------- */
    var siteHeader = document.querySelector('.site-header');
    var barreLecture = document.getElementById('barre-lecture') || document.querySelector('.barre-lecture');

    if (siteHeader && !barreLecture) {
        barreLecture = document.createElement('div');
        barreLecture.id = 'barre-lecture';
        barreLecture.className = 'barre-lecture';
        barreLecture.setAttribute('aria-hidden', 'true');
        body.insertBefore(barreLecture, body.firstChild);
    }

    function updateReadingBar() {
        if (!barreLecture) return;
        var docHeight = document.documentElement.scrollHeight - window.innerHeight;
        var pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
        barreLecture.style.width = pct + '%';
    }

    var lastScrollY = window.scrollY || 0;
    var scrollThreshold = 10;

    window.addEventListener('scroll', function () {
        updateReadingBar();

        if (!siteHeader || (nav && nav.classList.contains('active'))) return;

        var currentY = window.scrollY || document.documentElement.scrollTop;

        if (currentY <= 20) {
            siteHeader.classList.remove('nav-hidden');
            lastScrollY = 0;
            return;
        }

        if (Math.abs(currentY - lastScrollY) <= scrollThreshold) return;

        if (currentY > lastScrollY) {
            siteHeader.classList.add('nav-hidden');
        } else {
            siteHeader.classList.remove('nav-hidden');
        }
        lastScrollY = currentY;
    }, { passive: true });

    window.addEventListener('resize', updateReadingBar, { passive: true });
    updateReadingBar();

    /* ---------- Animations d'apparition (.reveal — identique à Bootstrap) ---------- */
    document.documentElement.classList.add('js');
    var reveals = document.querySelectorAll('.reveal');
    if (reveals.length && 'IntersectionObserver' in window) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        reveals.forEach(function (el) { observer.observe(el); });
    } else {
        reveals.forEach(function (el) { el.classList.add('visible'); });
    }

    /* ---------- Page Présentation : aucune carte active par défaut ---------- */
    if (body && body.classList.contains('page-presentation')) {
        var resetPourQuiItems = function () {
            document.querySelectorAll('.client-item, [data-pour-qui-item]').forEach(function (item) {
                item.classList.remove('mobile-open', 'active');
                if (!item.dataset.jcBound) {
                    item.dataset.jcBound = 'true';
                    item.addEventListener('click', function () {
                        item.classList.remove('mobile-open', 'active');
                        if (document.activeElement === item) {
                            item.blur();
                        }
                    });
                }
            });
        };
        resetPourQuiItems();
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', resetPourQuiItems);
        }
    }

    window.JC = { validate: validate, status: status, clearErrors: clearErrors };
})();

/* ===== Comptes, session et données =====
   Prototype sans serveur : comptes et données sont enregistrés dans le navigateur (localStorage).
   Pour la mise en production avec de vrais utilisateurs, remplacez les fonctions de JCAuth
   (login, signup, addUser, session, saveHotel) par des appels à votre API sécurisée. */
const JCAuth = (() => {
  const K_USERS = 'jc-users-v3', K_HOTELS = 'jc-hotels-v3', K_SESSION = 'jc-session', K_TRY = 'jc-attempts', K_EXPIRED = 'jc-session-expired';
  const TTL = 25 * 60 * 1000; /* déconnexion automatique après 25 min d'inactivité (possibilité de mettre 30 min ) */
  const TTL_MINUTES = Math.round(TTL / 60000);
  const read = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
  const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  const pad = n => String(n).padStart(2, '0');
  const toISO = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const iso = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return toISO(d); };
  const norm = e => String(e).trim().toLowerCase();
  /* Numéro du mois en cours dans l'engagement (1 à 12) */
  const moisEngagement = (debut, ref = iso(0)) => {
    const a = new Date(debut + 'T12:00:00'), b = new Date(ref + 'T12:00:00');
    return Math.max(1, Math.min(12, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + (b.getDate() >= a.getDate() ? 1 : 0)));
  };
  const finEngagement = debut => { const d = new Date(debut + 'T12:00:00'); d.setFullYear(d.getFullYear() + 1); d.setDate(d.getDate() - 1); return toISO(d); };
  const DEBUT_DEMO = iso(-62);
  /* Paiement à 30 jours fin de mois (CGV, article 4) */
  const echeanceCGV = emis => { const d = new Date(emis + 'T12:00:00'); d.setDate(d.getDate() + 30); return toISO(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12)); };
  const echeance = (mois) => `Abonnement Prestige annuel — échéance du mois (mois ${mois}/12)`;
  const emptyData = () => ({ seq: { id: 100, dev: 1, fac: 1 }, prestations: [], devis: [], rapports: [], factures: [], abonnement: null, demandes: [] });

  /* Données de démonstration (dates calculées par rapport à aujourd'hui) */
  const seedData = () => ({
    seq: { id: 200, dev: 19, fac: 42 },
    prestations: [
      { id: 1, t: 'Nettoyage quotidien', d: iso(3), h: 'Matin (7h - 12h)', z: 'Étages 1 à 4', s: 'Planifiée', qte: '24 heures', price: 0, hrs: 24 },
      { id: 2, t: 'Rangements', d: iso(4), h: 'Après-midi (12h - 18h)', z: 'Dressings, étage 5', s: 'Planifiée', qte: '6 heures', price: 0, hrs: 6 },
      { id: 3, t: 'Remise à blanc', d: iso(7), h: 'Matin (7h - 12h)', z: '24 chambres, étage 2', s: 'Planifiée', qte: '24 chambres', price: 0, hrs: 18 },
      { id: 4, t: 'Nettoyage des vitres', d: iso(11), h: 'Après-midi (12h - 18h)', z: 'Façade intérieure, patio', s: 'Planifiée', qte: '4 heures', price: 0, hrs: 4 },
      { id: 5, t: 'Nettoyage quotidien', d: iso(0), h: 'Matin (7h - 12h)', z: 'Étages 1 à 4', s: 'En cours', qte: '24 heures', price: 0, hrs: 24 },
      { id: 6, t: 'Traitement des textiles', d: iso(9), h: 'Matin (7h - 12h)', z: 'Rideaux et voilages', s: 'Planifiée', qte: '6 heures', price: 0, hrs: 6 },
      { id: 7, t: 'Remise à blanc', d: iso(-23), h: 'Matin (7h - 12h)', z: '20 chambres, étage 3', s: 'Terminée', qte: '20 chambres', price: 0, hrs: 15 },
      { id: 8, t: 'Nettoyage des vitres', d: iso(-19), h: 'Après-midi (12h - 18h)', z: 'Façade, patio', s: 'Terminée', qte: '3 heures', price: 0, hrs: 3 }
    ],
    devis: [
      { id: 11, r: 'DEV-2026-014', t: 'Remise en état après événement', z: 'salons de réception', p: 1240, e: iso(-19), x: iso(11), n: 'Prestation hors forfait. Proposition valable 30 jours, produits et matériel inclus.', s: 'À valider' },
      { id: 12, r: 'DEV-2026-018', t: 'Shampouinage des moquettes', z: 'couloirs des étages 1 à 3', p: 860, e: iso(-8), x: iso(22), n: 'Prestation hors forfait, réalisée de nuit pour ne pas gêner la clientèle.', s: 'À valider' }
    ],
    rapports: [
      { id: 21, t: 'Remise à blanc — étage 3', d: iso(-23), n: '20 chambres traitées. Deux matelas signalés à remplacer.', lu: false },
      { id: 22, t: 'Nettoyage des vitres — façade', d: iso(-19), n: 'Façade intérieure et patio. Aucune anomalie.', lu: true }
    ],
    factures: [
      { id: 31, r: 'FAC-2026-041', t: echeance(moisEngagement(DEBUT_DEMO)), m: 2690, x: echeanceCGV(iso(-3)), s: 'En attente' },
      { id: 32, r: 'FAC-2026-036', t: echeance(moisEngagement(DEBUT_DEMO) - 1), m: 2690, x: echeanceCGV(iso(-33)), s: 'Payée' },
      { id: 33, r: 'FAC-2026-033', t: 'Remise en état après événement — salle de bal', m: 1180, x: echeanceCGV(iso(-55)), s: 'En attente' }
    ],
    abonnement: { plan: 'prestige', mode: 'annuel', debut: DEBUT_DEMO, fin: finEngagement(DEBUT_DEMO), used: 186 },
    demandes: []
  });

  async function hash(pw, email) {
    const s = 'jade-clean:' + email + ':' + pw;
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 5381; for (const c of s) h = ((h << 5) + h + c.charCodeAt(0)) | 0;
    return 'x' + (h >>> 0).toString(16);
  }

  async function ensureSeed() {
    if (read(K_USERS, null)) return;
    const mk = async (email, nom, role) => ({ email, nom, role, hotel: 'h-prestige', hash: await hash('Jade2026!', email) });
    write(K_USERS, [
      await mk('directeur@hotel-prestige.fr', 'Marie Laurent', 'Directeur'),
      await mk('gouvernante@hotel-prestige.fr', 'Sophie Martin', 'Gouvernante'),
      await mk('comptabilite@hotel-prestige.fr', 'Paul Girard', 'Comptabilité')
    ]);
    write(K_HOTELS, { 'h-prestige': { id: 'h-prestige', nom: 'Hôtel Le Prestige', email: 'contact@hotel-prestige.fr', tel: '01 23 45 67 89', data: seedData() } });
  }

  const PW_MIN = 8, pwError = 'Le mot de passe doit contenir au moins 8 caractères.';

  async function login(email, pw) {
    email = norm(email);
    const a = read(K_TRY, { n: 0, until: 0 });
    if (a.until > Date.now()) return { ok: false, error: 'Trop de tentatives. Réessayez dans ' + Math.ceil((a.until - Date.now()) / 1000) + ' secondes.' };
    await ensureSeed();
    const u = read(K_USERS, []).find(x => x.email === email);
    if (!u || u.hash !== await hash(pw, email)) {
      const n = a.n + 1;
      write(K_TRY, n >= 5 ? { n: 0, until: Date.now() + 60000 } : { n, until: 0 });
      return { ok: false, error: 'E-mail ou mot de passe incorrect.' };
    }
    write(K_TRY, { n: 0, until: 0 });
    if (!write(K_SESSION, { email, exp: Date.now() + TTL })) return { ok: false, error: 'Connexion impossible : le stockage du navigateur est désactivé.' };
    return { ok: true };
  }

  async function signup(f) {
    if (String(f.pw).length < PW_MIN) return { ok: false, error: pwError };
    await ensureSeed();
    const email = norm(f.email), users = read(K_USERS, []);
    if (users.some(u => u.email === email)) return { ok: false, error: 'Un compte existe déjà avec cette adresse e-mail.' };
    const id = 'h-' + Date.now().toString(36);
    const hotels = read(K_HOTELS, {});
    hotels[id] = { id, nom: f.etab.trim(), email, tel: (f.tel || '').trim(), data: emptyData() };
    users.push({ email, nom: f.nom.trim(), role: 'Directeur', hotel: id, hash: await hash(f.pw, email) });
    if (!write(K_HOTELS, hotels) || !write(K_USERS, users)) return { ok: false, error: 'Création impossible : le stockage du navigateur est désactivé.' };
    write(K_SESSION, { email, exp: Date.now() + TTL });
    return { ok: true };
  }

  async function addUser(hotelId, f) {
    if (String(f.pw).length < PW_MIN) return { ok: false, error: pwError };
    const email = norm(f.email), users = read(K_USERS, []);
    if (users.some(u => u.email === email)) return { ok: false, error: 'Un compte existe déjà avec cette adresse e-mail.' };
    users.push({ email, nom: f.nom.trim(), role: f.role, hotel: hotelId, hash: await hash(f.pw, email) });
    return write(K_USERS, users) ? { ok: true } : { ok: false, error: 'Enregistrement impossible.' };
  }

  function markExpired() {
    try { localStorage.removeItem(K_SESSION); } catch { /* ignore */ }
    try { sessionStorage.setItem(K_EXPIRED, '1'); } catch { /* ignore */ }
  }

  function isExpiredPending() {
    try { return sessionStorage.getItem(K_EXPIRED) === '1'; } catch { return false; }
  }

  function consumeExpired() {
    let flag = false;
    try {
      if (sessionStorage.getItem(K_EXPIRED) === '1') {
        sessionStorage.removeItem(K_EXPIRED);
        flag = true;
      }
    } catch { /* ignore */ }
    const url = new URL(window.location.href);
    if (url.searchParams.get('expired') === '1' || url.searchParams.get('session') === 'expiree') {
      flag = true;
      url.searchParams.delete('expired');
      url.searchParams.delete('session');
      try { window.history.replaceState({}, '', url.toString()); } catch { /* file:// */ }
    }
    return flag;
  }

  function session() {
    const s = read(K_SESSION, null);
    if (!s) return null;
    if (s.exp < Date.now()) {
      markExpired();
      return null;
    }
    const user = read(K_USERS, []).find(u => u.email === s.email);
    const hotel = user && read(K_HOTELS, {})[user.hotel];
    if (!hotel) return null;
    const d = hotel.data = Object.assign(emptyData(), hotel.data || {});
    d.seq = Object.assign({ id: 100, dev: 1, fac: 1 }, d.seq);
    return { user, hotel };
  }

  const logout = () => {
    try { localStorage.removeItem(K_SESSION); } catch { /* ignore */ }
    try { sessionStorage.removeItem(K_EXPIRED); } catch { /* ignore */ }
  };
    
  const saveHotel = h => { const all = read(K_HOTELS, {}); all[h.id] = h; return write(K_HOTELS, all); };
  const usersOf = hotelId => read(K_USERS, []).filter(u => u.hotel === hotelId);

  /* Prolonge la session à chaque activité (au plus une écriture toutes les 15 s) */
  let lastTouch = 0;
  function touch() {
    const now = Date.now();
    if (now - lastTouch < 15000) return;
    lastTouch = now;
    const s = read(K_SESSION, null);
    if (s && s.exp > now) write(K_SESSION, { email: s.email, exp: now + TTL });
  }

  async function changePassword(oldPw, newPw) {
    const s = session();
    if (!s) return { ok: false, error: 'Votre session a expiré. Reconnectez-vous.' };
    const users = read(K_USERS, []), u = users.find(x => x.email === s.user.email);
    if (!u || u.hash !== await hash(oldPw, u.email)) return { ok: false, error: 'Le mot de passe actuel est incorrect.' };
    if (String(newPw).length < PW_MIN) return { ok: false, error: pwError };
    if (oldPw === newPw) return { ok: false, error: 'Le nouveau mot de passe doit être différent de l’ancien.' };
    u.hash = await hash(newPw, u.email);
    return write(K_USERS, users) ? { ok: true } : { ok: false, error: 'Enregistrement impossible : le stockage du navigateur est indisponible.' };
  }

  async function loginClient(email, pw) {
    email = norm(email);
    await ensureSeed();
    const users = read(K_USERS, []);
    let u = users.find(x => x.email === email);
    const h = await hash(pw, email);

    if (u) {
      if (u.hash !== h) return { ok: false, error: 'E-mail ou mot de passe incorrect.' };
    } else {
      const displayName = email.split('@')[0].replace(/[._-]+/g, ' ') || 'Client';
      users.push({ email, nom: displayName, role: 'Directeur', hotel: 'h-prestige', hash: h });
      write(K_USERS, users);
    }

    if (!write(K_SESSION, { email, exp: Date.now() + TTL })) {
      return { ok: false, error: 'Connexion impossible : le stockage du navigateur est désactivé.' };
    }
    return { ok: true };
  }

  return { echeanceCGV, moisEngagement, login, loginClient, signup, addUser, session, logout, saveHotel, usersOf, iso, toISO, touch, changePassword, consumeExpired, isExpiredPending, TTL_MINUTES };
})();

/* ===== Menu du compte dans l'en-tête (toutes les pages, quand le client est connecté) ===== */
(() => {
  const sess = JCAuth.session();
  if (!sess) return;

  const { user, hotel } = sess;
  const onEspace = Boolean(document.getElementById('view'));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Prolonge immédiatement la session à chaque changement de page
  JCAuth.touch();

  function jcToast(msg) {
    const el = document.createElement('div');
    el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
    document.body.append(el);
    setTimeout(() => el.remove(), 3500);
  }

  /* 1. Ajoute systématiquement le lien « Espace client » dans la navigation principale */
  const nav = document.querySelector('.main-nav');
  if (nav && !nav.querySelector('a[href$="espace_client.html"]')) {
    const a = document.createElement('a');
    a.href = 'espace_client.html';
    a.textContent = 'Espace client';
    if (onEspace) {
      a.className = 'active';
      a.setAttribute('aria-current', 'page');
    }
    nav.append(a);
  }

  /* 2. Met à jour le bouton du menu mobile */
  const mobileLoginLink = document.querySelector('.w3c-mobile-menu-login');
  if (mobileLoginLink) {
    mobileLoginLink.href = 'espace_client.html';
    mobileLoginLink.textContent = 'Espace client';
  }

  /* 3. Remplace « SE CONNECTER » par l'icône de profil et son menu */
  const actions = document.querySelector('.header-right-actions');
  const login = actions && actions.querySelector('a.btn-login');
  if (!login) return;

  const wrap = document.createElement('div');
  wrap.className = 'account';
  wrap.innerHTML = `<button type="button" class="account-btn" id="account-btn" aria-expanded="false" aria-controls="account-panel" aria-label="Mon compte : ${esc(user.nom)}">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>
    </button>
    <div class="account-panel" id="account-panel" hidden>
      <p class="account-who"><strong>${esc(user.nom)}</strong><span>${esc(hotel.nom)} · ${esc(user.role)}</span></p>
      <a href="espace_client.html"${onEspace ? ' class="active" aria-current="page"' : ''}>Mon espace client</a>
      <a href="espace_client.html#profil" id="account-profile">Mon profil</a>
      <button type="button" id="pw-open">Changer le mot de passe</button>
      <button type="button" id="logout-btn" class="danger">Se déconnecter</button>
    </div>`;
  login.replaceWith(wrap);

  /* Ouverture / fermeture */
  const btn = wrap.querySelector('#account-btn'), panel = wrap.querySelector('#account-panel');
  function setOpen(open, focusBtn) {
    panel.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    if (!open && focusBtn) btn.focus();
  }
  btn.addEventListener('click', () => setOpen(panel.hidden));
  document.addEventListener('click', e => { if (!wrap.contains(e.target)) setOpen(false); });
  wrap.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); setOpen(false, true); } });
  wrap.addEventListener('focusout', e => { if (e.relatedTarget && !wrap.contains(e.relatedTarget)) setOpen(false); });

  wrap.querySelector('#account-profile').addEventListener('click', e => {
    if (!onEspace) return;
    e.preventDefault(); setOpen(false);
    document.dispatchEvent(new Event('jc-profile'));
  });

  /* Déconnexion avec popin de confirmation */
  function logoutDialog() {
    let d = document.getElementById('logout-dlg');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'logout-dlg';
    d.setAttribute('aria-labelledby', 'logout-title');
    d.setAttribute('aria-describedby', 'logout-desc');
    d.innerHTML = `<h2 id="logout-title">Confirmer la déconnexion</h2>
      <p class="lead" id="logout-desc">Souhaitez-vous vraiment vous déconnecter de votre espace client ?</p>
      <div class="actions">
        <button type="button" class="btn-pill ghost" id="logout-cancel">Annuler</button>
        <button type="button" class="btn-pill" id="logout-confirm">Se déconnecter</button>
      </div>`;
    document.body.append(d);

    d.querySelector('#logout-cancel').addEventListener('click', () => d.close());
    d.addEventListener('click', e => {
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    });
    d.querySelector('#logout-confirm').addEventListener('click', () => {
      d.close();
      JCAuth.logout();
      if (onEspace) window.location.href = 'connexion.html'; else window.location.reload();
    });
    return d;
  }

  wrap.querySelector('#logout-btn').addEventListener('click', () => {
    setOpen(false);
    const d = logoutDialog();
    d.showModal();
    d.querySelector('#logout-cancel').focus();
  });

  /* Changement de mot de passe */
  function pwDialog() {
    let d = document.getElementById('pw-dlg');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'pw-dlg';
    d.setAttribute('aria-labelledby', 'pw-title');
    d.innerHTML = `<form id="pw-form" novalidate>
      <h2 id="pw-title">Changer le mot de passe</h2>
      <div class="form-group"><label for="pw-old">Mot de passe actuel *</label><input type="password" id="pw-old" autocomplete="current-password" required data-required="Saisissez votre mot de passe actuel."></div>
      <div class="form-group"><label for="pw-new">Nouveau mot de passe * (8 caractères minimum)</label><input type="password" id="pw-new" autocomplete="new-password" minlength="8" required data-required="Choisissez un nouveau mot de passe." title="Le mot de passe doit contenir au moins 8 caractères."></div>
      <div class="form-group"><label for="pw-new2">Confirmer le nouveau mot de passe *</label><input type="password" id="pw-new2" autocomplete="new-password" required data-required="Confirmez le nouveau mot de passe."></div>
      <p class="form-status" id="pw-status" role="status" aria-live="polite" tabindex="-1"></p>
      <div class="actions"><button type="button" class="btn-pill ghost" id="pw-cancel">Annuler</button><button type="submit" class="btn-pill">Enregistrer</button></div>
    </form>`;
    document.body.append(d);
    const form = d.querySelector('form'), st = d.querySelector('#pw-status');
    d.querySelector('#pw-cancel').addEventListener('click', () => d.close());
    d.addEventListener('click', e => { const r = d.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close(); });
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const n1 = d.querySelector('#pw-new'), n2 = d.querySelector('#pw-new2');
      n1.setCustomValidity(n1.value.length < 8 ? 'Le mot de passe doit contenir au moins 8 caractères.' : '');
      n2.setCustomValidity(n1.value !== n2.value ? 'Les mots de passe ne correspondent pas.' : '');
      if (!JC.validate(form)) { JC.status(st, 'Merci de corriger les champs signalés.', false); return; }
      const r = await JCAuth.changePassword(d.querySelector('#pw-old').value, n1.value);
      if (!r.ok) { JC.status(st, r.error, false); return; }
      form.reset(); JC.clearErrors(form); st.textContent = ''; st.className = 'form-status';
      d.close(); jcToast('Votre mot de passe a été modifié.');
    });
    return d;
  }
  wrap.querySelector('#pw-open').addEventListener('click', () => { setOpen(false); pwDialog().showModal(); });

  /* Déconnexion automatique après inactivité */
  ['click', 'keydown', 'pointerdown', 'touchstart', 'scroll'].forEach(ev => document.addEventListener(ev, JCAuth.touch, { passive: true }));
  function checkSessionExpiry() {
    if (JCAuth.session()) return;
    if (onEspace) window.location.replace('connexion.html?expired=1');
    else window.location.reload();
  }
  setInterval(checkSessionExpiry, 15000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) checkSessionExpiry(); });
})();

/* ===== connexion (uniquement sur connexion.html) ===== */
if (document.getElementById('login-form')) {
(() => {
  const $ = id => document.getElementById(id);
  const NEXT = 'espace_client.html';
  if (JCAuth.session()) { window.location.replace(NEXT); return; }

  if (new URLSearchParams(window.location.search).get('expired') || JCAuth.isExpiredPending()) {
    const st = $('login-form').querySelector('.form-status');
    st.textContent = 'Votre session a expiré après ' + JCAuth.TTL_MINUTES + ' minutes d’inactivité. Reconnectez-vous.';
    st.className = 'form-status ko';
  }

  const forms = { login: $('login-form'), signup: $('signup-form') };
  const subs = { login: 'Connectez-vous pour suivre vos prestations.', signup: 'Créez le compte de votre établissement.' };

  document.querySelectorAll('.role-btn').forEach(b => b.addEventListener('click', () => {
    const mode = b.dataset.mode;
    document.querySelectorAll('.role-btn').forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    forms.login.hidden = mode !== 'login';
    forms.signup.hidden = mode !== 'signup';
    $('login-sub').textContent = subs[mode];
  }));

  document.querySelectorAll('.toggle-password').forEach(b => b.addEventListener('click', () => {
    const input = b.parentNode.querySelector('input');
    const show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    b.setAttribute('aria-label', show ? 'Masquer le mot de passe' : 'Afficher le mot de passe');
  }));

  async function run(form, btn, action, okText) {
    const st = form.querySelector('.form-status');
    if (!JC.validate(form)) { JC.status(st, 'Merci de corriger les champs signalés.', false); return; }
    const label = btn.textContent;
    btn.disabled = true; btn.textContent = 'PATIENTEZ…';
    try {
      const r = await action();
      if (r.ok) { JC.status(st, okText, true); window.location.replace(NEXT); return; }
      JC.status(st, r.error, false);
    } catch { JC.status(st, 'Une erreur est survenue. Réessayez dans un instant.', false); }
    btn.disabled = false; btn.textContent = label;
  }

  forms.login.addEventListener('submit', e => {
    e.preventDefault();
    run(forms.login, forms.login.querySelector('.btn-submit'), () => JCAuth.login($('l-email').value, $('l-pw').value), 'Connexion réussie…');
  });

  forms.signup.addEventListener('submit', e => {
    e.preventDefault();
    const pw = $('s-pw'), pw2 = $('s-pw2');
    pw.setCustomValidity(pw.value.length < 8 ? 'Le mot de passe doit contenir au moins 8 caractères.' : '');
    pw2.setCustomValidity(pw.value !== pw2.value ? 'Les mots de passe ne correspondent pas.' : '');
    run(forms.signup, forms.signup.querySelector('.btn-submit'), () => JCAuth.signup({
      etab: $('s-etab').value, nom: $('s-nom').value, email: $('s-email').value, tel: $('s-tel').value, pw: pw.value
    }), 'Compte créé, bienvenue…');
  });
})();
}

/* ===== avis (uniquement sur sa page) ===== */
if (document.getElementById('avis-form')) {
(() => {
  const ENDPOINT = '';
  const STORAGE_KEY = 'jadeclean-avis-w3c';
  const PAGE_SIZE = window.matchMedia('(min-width: 1100px)').matches ? 6 : 4;
  const AVIS_EXEMPLES = [
    { n: 'Claire M.', r: 'Gouvernante générale', h: 'Palace parisien', d: '2026-09-18', note: 5, type: 'Remise à blanc', t: 'Des équipes ponctuelles et discrètes. Vingt-quatre chambres remises à blanc en une journée, sans aucune remarque de nos clients.' },
    { n: 'Thomas B.', r: 'Directeur d’exploitation', h: 'Hôtel 5 étoiles, Côte d’Azur', d: '2026-09-02', note: 5, type: 'Abonnement annuel', t: 'Le suivi depuis l’espace client nous fait gagner un temps précieux. Les rapports après chaque intervention sont clairs et précis.' },
    { n: 'Sophie L.', r: 'Gouvernante', h: 'Hôtel de luxe, Lyon', d: '2026-08-21', note: 4, type: 'Nettoyage quotidien', t: 'Un travail soigné au quotidien. Nous avons simplement ajusté les créneaux au début, et l’équipe s’est adaptée très rapidement.' },
    { n: 'Marc D.', r: 'Directeur', h: 'Boutique-hôtel, Bordeaux', d: '2026-08-05', note: 5, type: 'Vitrerie', t: 'Façade et patio impeccables. Les devis sont détaillés et les délais annoncés ont toujours été tenus.' },
    { n: 'Isabelle R.', r: 'Responsable des achats', h: 'Groupe hôtelier', d: '2026-07-19', note: 5, type: 'Abonnement annuel', t: 'La grille de prestations et la facturation sont lisibles. Un partenaire fiable pour plusieurs de nos établissements.' },
    { n: 'Julien P.', r: 'Gouvernant général', h: 'Hôtel 4 étoiles, Strasbourg', d: '2026-07-03', note: 4, type: 'Traitement des textiles', t: 'Rideaux et voilages traités avec beaucoup de soin. Prestation en deux jours, sans gêne pour la clientèle.' },
    { n: 'Nadia K.', r: 'Gouvernante générale', h: 'Palace, Paris', d: '2026-06-14', note: 5, type: 'Nettoyage quotidien', t: 'Réactivité exemplaire lors d’une demande urgente un week-end. L’équipe est intervenue en moins de deux heures.' },
    { n: 'Paul V.', r: 'Directeur', h: 'Hôtel de charme, Annecy', d: '2026-05-28', note: 5, type: 'Remise à blanc', t: 'Une remise à blanc avant la haute saison réalisée avec rigueur. Nous renouvelons notre abonnement.' }
  ];

  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmtDate = iso => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const fmtNum = n => n.toFixed(1).replace('.', ',');
  const todayISO = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };
  const starSvg = (filled, size = 15, cls = '') => filled
    ? `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/></svg>`
    : `<svg class="off ${cls}" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M3.612 15.443c-.386.198-.824-.149-.746-.592l.83-4.73L.173 6.765c-.329-.314-.158-.888.283-.95l4.898-.696L7.538.792c.197-.39.73-.39.927 0l2.184 4.327 4.898.696c.441.062.612.636.282.95l-3.522 3.356.83 4.73c.078.443-.36.79-.746.592L8 13.187l-4.389 2.256z"/></svg>`;
  const stars = n => `<span class="stars" role="img" aria-label="Note : ${n} sur 5">${Array.from({ length: 5 }, (_, i) => starSvg(i < n)).join('')}</span>`;

  function loadSaved() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; } catch { return []; }
  }
  function saveList(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch { /* stockage indisponible */ }
  }

  let avisAjoutes = loadSaved();
  const allAvis = () => avisAjoutes.concat(AVIS_EXEMPLES);

  /* ---------- Note moyenne et répartition ---------- */
  function renderSummary() {
    const list = allAvis();
    const total = list.length;
    const average = total ? list.reduce((s, a) => s + a.note, 0) / total : 0;
    $('score').textContent = fmtNum(average);
    $('score-stars').innerHTML = stars(Math.round(average));
    $('score-count').textContent = total + ' avis';
    $('bars').innerHTML = [5, 4, 3, 2, 1].map(n => {
      const c = list.filter(a => a.note === n).length;
      const pct = total ? Math.round((c / total) * 100) : 0;
      return `<li><span>${n} ${starSvg(true, 11, 'bar-star')}</span><span class="bar"><i style="width:${pct}%"></i></span><span>${c}</span></li>`;
    }).join('');
  }

  /* ---------- Liste filtrable ---------- */
  const NOTE_FILTERS = [
    { id: 'toutes', label: 'Tous', test: () => true },
    { id: '5', label: '5 étoiles', test: a => a.note === 5 },
    { id: '4', label: '4 étoiles', test: a => a.note === 4 },
    { id: '3', label: '3 et moins', test: a => a.note <= 3 }
  ];
  let filter = 'toutes', shown = PAGE_SIZE;

  const card = a => `<article class="avis-card">
    <div class="avis-card-body">
      <div class="avis-top">
        ${stars(a.note)}
        <span class="avis-badge${a.nouveau ? ' nouveau' : ''}">${a.nouveau ? 'Nouveau' : 'Exemple'}</span>
      </div>
      <blockquote><p>« ${esc(a.t)} »</p></blockquote>
    </div>
    <footer class="avis-card-footer">
      <strong>${esc(a.r)}</strong>
      <span>${esc(a.h)} · ${esc(a.type)} · <time datetime="${a.d}">${fmtDate(a.d)}</time></span>
    </footer>
  </article>`;

  function renderList() {
    const active = NOTE_FILTERS.find(f => f.id === filter) || NOTE_FILTERS[0];
    const list = allAvis().filter(active.test);
    $('avis-list').innerHTML = list.length
      ? list.slice(0, shown).map(card).join('')
      : '<p class="aucun-avis">Aucun avis pour cette note.</p>';
    $('avis-count').textContent = list.length + ' avis' + (filter === 'toutes' ? '' : ' · ' + active.label);
    $('more').hidden = shown >= list.length;
  }

  function renderFilters() {
    $('filters').innerHTML = NOTE_FILTERS.map(f =>
      `<button type="button" class="chip" aria-pressed="${f.id === filter}" data-f="${f.id}">${esc(f.label)}</button>`
    ).join('');
  }

  $('filters').addEventListener('click', e => {
    const b = e.target.closest('[data-f]');
    if (!b) return;
    filter = b.dataset.f;
    shown = PAGE_SIZE;
    renderFilters();
    renderList();
  });

  $('more').addEventListener('click', () => {
    const previous = $('avis-list').children.length;
    shown += PAGE_SIZE;
    renderList();
    const next = $('avis-list').children[previous];
    if (next) {
      const bq = next.querySelector('blockquote');
      bq.setAttribute('tabindex', '-1');
      bq.focus();
    }
  });

  renderSummary();
  renderFilters();
  renderList();

  /* ---------- Formulaire d'avis ---------- */
  const form = $('avis-form');
  const status = $('form-status');
  const succes = $('avis-succes');
  const requiredNote = $('avis-required-note');
  const nouvelAvisBtn = $('nouvel-avis');
  const commentaire = $('avis-commentaire');
  const compteur = $('compteur-avis');
  const submitBtn = form.querySelector('.avis-btn-submit, .btn-submit');
  const fields = [...form.querySelectorAll('input, select, textarea')].filter(f => f.id !== 'website');

  if (commentaire && compteur) {
    commentaire.addEventListener('input', () => {
      compteur.textContent = commentaire.value.length;
    });
  }

  function errorBox(field) {
    const id = 'err-' + (field.type === 'radio' ? 'note' : field.id);
    let box = $(id);
    if (!box) {
      box = document.createElement('span');
      box.id = id;
      box.className = 'field-error';
      field.closest('.form-group').append(box);
    }
    if (field.type !== 'radio') field.setAttribute('aria-describedby', id);
    return box;
  }

  function check(field, liveTyping = false) {
    const group = field.closest('.form-group');
    const isRadio = field.type === 'radio';
    const target = isRadio ? form.querySelector('input[name="note"]') : field;
    const checkedNote = isRadio ? form.querySelector('input[name="note"]:checked') : null;
    const trimmed = isRadio ? '' : field.value.trim();
    const meetsMin = !(field.minLength > 0 && trimmed.length < field.minLength);
    const valid = isRadio ? Boolean(checkedNote) : (target.validity.valid && (liveTyping ? true : meetsMin));
    const box = errorBox(target);
    const hasValue = isRadio ? Boolean(checkedNote) : (field.type === 'checkbox' ? field.checked : trimmed !== '');

    group.classList.toggle('has-error', !valid);
    group.classList.toggle('is-valid', valid && meetsMin && hasValue && !isRadio && field.type !== 'checkbox');

    if (valid) {
      box.textContent = '';
      if (isRadio) form.querySelectorAll('input[name="note"]').forEach(r => r.removeAttribute('aria-invalid'));
      else field.removeAttribute('aria-invalid');
    } else {
      box.textContent = (isRadio || target.validity.valueMissing)
        ? (target.dataset.required || 'Veuillez remplir ce champ obligatoire.')
        : (target.title || 'Format invalide.');
      if (isRadio) form.querySelectorAll('input[name="note"]').forEach(r => r.setAttribute('aria-invalid', 'true'));
      else field.setAttribute('aria-invalid', 'true');
    }
    return valid && meetsMin;
  }

  function setStatus(message, type) {
    status.textContent = message;
    status.className = 'form-status' + (type ? ' ' + type : '');
  }

  form.addEventListener('focusout', e => {
    if (fields.includes(e.target) && e.target.type !== 'radio' && (e.target.required || e.target.value !== '' || e.target.closest('.has-error'))) {
      check(e.target, false);
    }
  });

  form.addEventListener('input', e => {
    if (fields.includes(e.target) && e.target.type !== 'radio' && (e.target.value.trim() !== '' || e.target.closest('.has-error, .is-valid'))) {
      check(e.target, !e.target.closest('.has-error'));
    }
  });

  form.addEventListener('change', e => {
    if (fields.includes(e.target) && (e.target.type === 'checkbox' || e.target.type === 'radio' || e.target.tagName === 'SELECT')) {
      check(e.target, false);
    }
  });

  async function send(data) {
    if (!ENDPOINT) { await new Promise(resolve => setTimeout(resolve, 600)); return; }
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    setStatus('', '');

    const results = fields.filter(f => f.type !== 'radio' || f.id === 'note5').map(f => [f, check(f, false)]);
    const invalid = results.filter(r => !r[1]).map(r => r[0]);
    if (invalid.length) {
      setStatus(
        'Envoi impossible : veuillez remplir ou corriger les ' + invalid.length + ' champ' + (invalid.length > 1 ? 's' : '') + ' obligatoire' + (invalid.length > 1 ? 's' : '') + ' signalé' + (invalid.length > 1 ? 's' : '') + '.',
        'ko'
      );
      invalid[0].focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    const isBot = data.website !== '';
    delete data.website;

    const label = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'ENVOI EN COURS…';
    form.setAttribute('aria-busy', 'true');
    try {
      if (!isBot) {
        await send(data);
        avisAjoutes.unshift({
          n: data.nom.trim(),
          r: data.fonction.trim(),
          h: data.etablissement.trim(),
          d: todayISO(),
          note: Number(data.note),
          type: data.prestation,
          t: data.commentaire.trim(),
          nouveau: true
        });
        saveList(avisAjoutes);
        filter = 'toutes';
        shown = Math.max(shown, PAGE_SIZE);
        renderSummary();
        renderFilters();
        renderList();
      }
      form.reset();
      if (compteur) compteur.textContent = '0';
      form.querySelectorAll('.has-error, .is-valid').forEach(g => g.classList.remove('has-error', 'is-valid'));
      form.querySelectorAll('.field-error').forEach(b => { b.textContent = ''; });
      form.hidden = true;
      if (requiredNote) requiredNote.hidden = true;
      if (succes) {
        succes.hidden = false;
        succes.focus();
        succes.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    } catch {
      setStatus('L’envoi a échoué. Réessayez dans un instant ou contactez-nous depuis la page Contact.', 'ko');
      status.focus();
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = label;
      form.removeAttribute('aria-busy');
    }
  });

  if (nouvelAvisBtn) {
    nouvelAvisBtn.addEventListener('click', () => {
      if (succes) succes.hidden = true;
      if (requiredNote) requiredNote.hidden = false;
      form.hidden = false;
      setStatus('', '');
      const firstInput = $('avis-nom');
      if (firstInput) firstInput.focus();
    });
  }
})();
}

/* ===== contact (uniquement sur sa page) ===== */
if (document.getElementById('devis-form')) {
(() => {
  const ENDPOINT = '';
  const PHONE = '+33 6 89 96 78 21';

  const form = document.getElementById('devis-form');
  const status = document.getElementById('form-status');
  const submitBtn = form.querySelector('.submit_btn, .btn-submit');
  const fields = [...form.querySelectorAll('input, select, textarea')].filter(f => f.id !== 'website');

  function errorBox(field) {
    const id = 'err-' + field.id;
    let box = document.getElementById(id);
    if (!box) {
      box = document.createElement('span');
      box.id = id;
      box.className = 'field-error';
      field.closest('.form_group, .form-group').append(box);
      field.setAttribute('aria-describedby', id);
    }
    return box;
  }

  function check(field) {
    if (field.type === 'radio') return true;
    const group = field.closest('.form_group, .form-group');
    const valid = field.validity.valid;
    const box = errorBox(field);
    const hasValue = field.type === 'checkbox' ? field.checked : field.value.trim() !== '';

    group.classList.toggle('has-error', !valid);
    group.classList.toggle('is-valid', valid && hasValue);

    if (valid) {
      box.textContent = '';
      field.removeAttribute('aria-invalid');
    } else {
      box.textContent = field.validity.valueMissing
        ? (field.dataset.required || 'Veuillez remplir ce champ obligatoire.')
        : (field.title || 'Format invalide.');
      field.setAttribute('aria-invalid', 'true');
    }
    return valid;
  }

  function setStatus(message, type) {
    status.textContent = message;
    status.className = 'form_status' + (type ? ' ' + type : '');
  }

  /* ---------- Pré-remplissage depuis l'URL ou sessionStorage ---------- */
  const PREFILL_STORAGE_KEY = 'jadeCleanDevisPrefill';
  const params = new URLSearchParams(window.location.search);

  let besoin = params.get('besoin') || '';
  let projet = params.get('projet') || '';
  let forfait = params.get('forfait') || '';
  let mode = params.get('mode') || '';

  if (!besoin && !projet && !forfait) {
    try {
      const raw = sessionStorage.getItem(PREFILL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        besoin = parsed.besoin || '';
        projet = parsed.projet || '';
        forfait = parsed.forfait || '';
        mode = parsed.mode || '';
        sessionStorage.removeItem(PREFILL_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }

  /* Forfait choisi sur l'accueil ou la page Prestations */
  if (forfait) {
    forfait = forfait.replace(/^Forfait\s+/i, '');
    mode = mode === 'mensuel' ? 'mensuel' : 'annuel';
    besoin = besoin || 'abonnement';
    if (!projet) projet = `Bonjour, je souhaite obtenir un devis pour le forfait ${forfait} en abonnement ${mode}.`;
    const badge = document.getElementById('forfaitBadge');
    if (badge) {
      document.getElementById('forfaitBadgeText').textContent = `${forfait} · abonnement ${mode}`;
      badge.hidden = false;
    }
    const hidden = document.createElement('input');
    hidden.type = 'hidden'; hidden.name = 'forfait'; hidden.value = `${forfait} (${mode})`;
    form.append(hidden);
  }

  const needField = document.getElementById('besoin') || document.querySelector('[name="besoin"]');
  const projectField = document.getElementById('message') || document.querySelector('[name="message"]');

  if (needField && besoin) {
    if (needField.tagName === 'SELECT') {
      const matchingOption = Array.from(needField.options).find(
        (opt) => opt.value.toLowerCase() === besoin.toLowerCase() || opt.text.toLowerCase().includes(besoin.toLowerCase())
      );
      if (matchingOption) {
        needField.value = matchingOption.value;
      } else {
        const customOpt = document.createElement('option');
        customOpt.value = besoin;
        customOpt.textContent = besoin;
        customOpt.selected = true;
        needField.appendChild(customOpt);
      }
    } else {
      needField.value = besoin;
    }
    check(needField);
  }

  if (projectField && projet && !projectField.value.trim()) {
    projectField.value = projet;
    check(projectField);
  }

  /* ---------- Contrôle en temps réel lors de la saisie et à la sortie du champ ---------- */
  form.addEventListener('focusout', e => {
    if (fields.includes(e.target) && (e.target.required || e.target.value !== '' || e.target.closest('.has-error'))) {
      check(e.target);
    }
  });

  form.addEventListener('input', e => {
    if (fields.includes(e.target) && (e.target.value.trim() !== '' || e.target.closest('.has-error, .is-valid'))) {
      check(e.target);
    }
  });

  form.addEventListener('change', e => {
    if (fields.includes(e.target) && (e.target.type === 'checkbox' || e.target.tagName === 'SELECT')) {
      check(e.target);
    }
  });

  async function send(data) {
    if (!ENDPOINT) {
      await new Promise(resolve => setTimeout(resolve, 800));
      return;
    }
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    setStatus('', '');

    const invalid = fields.filter(f => !check(f));
    if (invalid.length) {
      setStatus(
        'Envoi impossible : veuillez remplir ou corriger les ' + invalid.length + ' champ' + (invalid.length > 1 ? 's' : '') + ' obligatoire' + (invalid.length > 1 ? 's' : '') + ' signalé' + (invalid.length > 1 ? 's' : '') + '.',
        'ko'
      );
      invalid[0].focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    const isBot = data.website !== '';
    delete data.website;

    const label = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'ENVOI EN COURS…';
    form.setAttribute('aria-busy', 'true');

    try {
      if (!isBot) await send(data);
      form.reset();
      form.querySelectorAll('.has-error, .is-valid').forEach(g => g.classList.remove('has-error', 'is-valid'));
      form.querySelectorAll('.field-error').forEach(b => { b.textContent = ''; });
      setStatus('Merci, votre demande a bien été envoyée. Nous vous répondons sous 24 h ouvrées.', 'ok');
    } catch {
      setStatus('L’envoi a échoué. Réessayez dans un instant ou appelez-nous au ' + PHONE + '.', 'ko');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = label;
      form.removeAttribute('aria-busy');
      status.focus();
      status.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
})();
}

/* ===== espace_client (uniquement sur espace_client.html) ===== */
if (document.getElementById('view')) {
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  /* Icônes : fichiers dans images/ (calendar, clock, group) */
  const ico = name => `<img class="ico" src="images/${name}.svg" alt="" width="16" height="16">`;

  /* ---------- Configuration ----------
     ENDPOINT : adresse de votre API qui reçoit chaque action du client (commande, devis accepté,
     demande, souscription…). Vide = les actions sont uniquement enregistrées dans le navigateur. */
  const ENDPOINT = '';
  const LOGIN_URL = 'connexion.html';

  /* ---------- Session (voir JCAuth) ---------- */
  const sess = JCAuth.session();
  if (!sess) {
    window.location.replace(LOGIN_URL + (JCAuth.isExpiredPending() ? '?expired=1' : '?next=espace_client.html'));
    return;
  }
  const { user, hotel } = sess;
  const data = hotel.data;

  /* ---------- Catalogue : grille de prestations, forfaits, abonnements mensuels ou annuels (tarifs HT) ---------- */
  const ROLES = {
    Directeur: ['Aperçu', 'Prestations', 'Devis', 'Contrats', 'Factures', 'Rapports'],
    Gouvernante: ['Aperçu', 'Prestations', 'Devis', 'Rapports'],
    Comptabilité: ['Devis', 'Contrats', 'Factures']
  };
  if (!ROLES[user.role]) { JCAuth.logout(); window.location.replace(LOGIN_URL); return; }
  const GRILLE = [
    { id: 'quotidien', t: 'Nettoyage quotidien', m: 'grille', u: 'heure', p: 32, hpu: 1 },
    { id: 'sanitaire', t: 'Entretien sanitaire', m: 'grille', u: 'heure', p: 34, hpu: 1 },
    { id: 'blanc', t: 'Remise à blanc', m: 'grille', u: 'chambre', p: 38, hpu: 0.75 },
    { id: 'rangements', t: 'Rangements', m: 'grille', u: 'heure', p: 30, hpu: 1 },
    { id: 'vitres', t: 'Nettoyage des vitres', m: 'grille', u: 'heure', p: 42, hpu: 1 },
    { id: 'textiles', t: 'Traitement des textiles', m: 'devis', u: 'heure', hpu: 1 }
  ];
  /* Prestations comprises dans chaque formule (mêmes listes que la page Prestations) */
  const INCLUS = {
    essentiel: ['quotidien', 'sanitaire'],
    signature: ['quotidien', 'sanitaire', 'blanc', 'rangements', 'textiles'],
    prestige: ['quotidien', 'sanitaire', 'blanc', 'rangements', 'textiles', 'vitres']
  };
  const inclus = id => !!(data.abonnement && (INCLUS[data.abonnement.plan] || []).includes(id));
  const FORFAITS = [
    { id: 'blanc10', t: 'Forfait remise à blanc — 10 chambres', p: 380 },
    { id: 'blanc24', t: 'Forfait remise à blanc — 24 chambres', p: 910 },
    { id: 'vitrerie', t: 'Forfait vitrerie — façade et patio', p: 520 },
    { id: 'saison', t: 'Forfait remise en état avant saison', p: 2200 }
  ];
  /* mois = tarif mensuel avec engagement 12 mois (-10 %), mensuel = sans engagement ; h = heures incluses par an */
  const PLANS = {
    essentiel: { nom: 'Essentiel', mois: 890, mensuel: 990, h: 360, d: 'Parties communes, couloirs et sanitaires, contrôle qualité mensuel.' },
    signature: { nom: 'Signature', mois: 1700, mensuel: 1890, h: 720, d: 'Essentiel + remises à blanc après départ, textiles délicats et interlocuteur dédié.' },
    prestige: { nom: 'Prestige', mois: 2690, mensuel: 2990, h: 1080, d: 'Signature + vitrerie, astreinte urgence 24h/24 et reporting mensuel.' }
  };
  const FILTERS = { 'À venir': ['Planifiée', 'Demandée'], 'En cours': ['En cours'], 'Terminées': ['Terminée', 'Annulée'] };
  const UNITS = { chambre: 'Nombre de chambres', 'm²': 'Surface (m²)', heure: 'Nombre d’heures' };

  const state = { tab: ROLES[user.role][0], filter: 'À venir' };
  const can = tab => ROLES[user.role].includes(tab);
  const canOrder = user.role !== 'Comptabilité';
  const isDir = user.role === 'Directeur';

  /* ---------- Utilitaires ---------- */
  const today = () => JCAuth.iso(0);
  const uid = () => (data.seq.id += 1);
  const euro = n => Number(n).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const dLong = iso => iso ? new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ 1 /, ' 1er ') : 'À planifier';
  const dFull = iso => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ');
  const byDate = (a, b) => (a.d || '9').localeCompare(b.d || '9');
  const devStatus = q => (q.s === 'À valider' && q.x < today()) ? 'Expiré' : q.s;
  const facStatus = f => (f.s === 'En attente' && f.x < today()) ? 'En retard' : f.s;
  const count = s => data.prestations.filter(p => p.s === s).length;
  const pending = () => ({
    Devis: data.devis.filter(q => devStatus(q) === 'À valider').length,
    Rapports: data.rapports.filter(r => !r.lu).length,
    Factures: data.factures.filter(f => f.s !== 'Payée').length
  });

  function toast(msg) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.setAttribute('role', 'status');
    el.textContent = msg;
    document.body.append(el);
    setTimeout(() => el.remove(), 3500);
  }
  function persist() { if (!JCAuth.saveHotel(hotel)) toast('Enregistrement impossible : le stockage du navigateur est indisponible.'); }
  function notify(type, payload) {
    if (!ENDPOINT) return;
    fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, hotel: hotel.id, user: user.email, payload, at: new Date().toISOString() }) })
      .catch(() => toast('Le serveur est injoignable : votre action est enregistrée sur cet appareil.'));
  }
  function demande(type, ref) {
    const r = { id: uid(), type, ref: ref || '', date: today(), par: user.nom };
    data.demandes.unshift(r);
    persist(); notify('demande', r);
    toast('Votre demande de ' + type + ' a été enregistrée.');
    render();
  }

  /* ---------- Cartes ---------- */
  const TONE = { 'En retard': 'late', 'Expiré': 'late', 'En attente': 'wait', 'À valider': 'wait', 'Nouveau': 'wait', 'Demandée': 'wait', 'Payée': 'ok', 'Terminée': 'ok', 'Accepté': 'ok', 'Actif': 'ok', 'Planifiée': 'plan', 'En cours': 'plan', 'Enregistrée': 'plan', 'Annulée': 'off', 'Refusé': 'off' };
  const RANK = { late: 0, wait: 1, plan: 2, ok: 3, off: 4 };
  const tone = s => TONE[s] || 'off';
  const byTone = get => (a, b) => RANK[tone(get(a))] - RANK[tone(get(b))];
  const badge = s => `<span class="admin-badge st st-${tone(s)}">${esc(s)}</span>`;
  const btn = (a, label, ghost) => `<button type="button" class="${ghost ? 'btn-admin-secondary' : 'btn-admin-primary'}" data-a="${a}">${label}</button>`;
  const cardHTML = ({ tag = '', title, status = '', price = '', details = [], extra = '', note = '', foot = [] }) =>
    `<article class="admin-item-card tone-${status ? tone(status) : 'off'}"><div class="admin-item-top"><div>${tag ? `<span class="admin-item-meta-tag">${tag}</span>` : ''}<h3 class="admin-item-title">${title}</h3></div>${status ? badge(status) : ''}</div>${price ? `<p class="client-price">${price}</p>` : ''}${extra}${details.length ? `<div class="admin-item-details">${details.map(d => `<span>${d}</span>`).join('')}</div>` : ''}${note ? `<p class="admin-item-note">${note}</p>` : ''}${foot.length ? `<div class="admin-item-footer"><div class="admin-actions-row compact">${foot.join('')}</div></div>` : ''}</article>`;
  const empty = t => `<p class="admin-empty-card">${t}</p>`;
  const title2 = t => `<h2 class="client-section-title">${t}</h2>`;
  const priceLine = p => (p.price === undefined || p.price === null) ? '' : (p.price === 0 ? 'Inclus à l’abonnement' : euro(p.price) + ' HT');
  function prestaCard(p) {
    const foot = [];
    if (p.s === 'Terminée' && can('Rapports')) foot.push(btn('tab:Rapports', 'Voir le rapport'));
    if (['Planifiée', 'Demandée'].includes(p.s) && canOrder) foot.push(btn('cancel:' + p.id, 'Annuler', true));
    return cardHTML({ tag: esc(dLong(p.d)), title: esc(p.t), status: p.s, details: [`${ico('clock')} ${esc(p.h)}`, `${ico('group')} ${esc(p.z)}`, p.qte ? esc(p.qte) : '', priceLine(p)].filter(Boolean), note: p.n ? esc(p.n) : '', foot });
  }
  function devisCard(q) {
    const s = devStatus(q);
    return cardHTML({ tag: `${esc(q.r)} · émis le ${esc(dFull(q.e))}`, title: `${esc(q.t)} — ${esc(q.z)}`, status: s, price: euro(q.p) + ' HT', details: [`${ico('calendar')} Échéance : ${esc(dFull(q.x))}`], note: esc(q.n), foot: s === 'À valider' ? [btn('ok:' + q.id, 'Accepter le devis'), btn('no:' + q.id, 'Refuser', true)] : [] });
  }
  function aboCard(full) {
    const a = data.abonnement, pl = PLANS[a.plan] || PLANS.signature;
    const annuel = a.mode !== 'mensuel';
    const pct = Math.min(100, Math.round(a.used / pl.h * 100));
    const foot = full && isDir ? (annuel
      ? [btn('req:changement de formule', 'Changer de formule'), btn('req:résiliation', 'Demander la résiliation', true)]
      : [btn('req:passage en annuel', 'Passer en annuel (-10 %)'), btn('req:changement de formule', 'Changer de formule', true)]) : [];
    return cardHTML({ tag: annuel ? 'Abonnement annuel · engagement 12 mois' : 'Abonnement mensuel · sans engagement', title: esc(pl.nom), status: 'Actif', price: `${euro(annuel ? pl.mois : pl.mensuel)} HT / mois`, extra: `<div class="client-progress" aria-hidden="true"><i style="width:${pct}%"></i></div>`, details: [annuel ? `Mois ${JCAuth.moisEngagement(a.debut)}/12 de l’engagement` : 'Sans engagement', `${Math.round(a.used)} h utilisées sur ${pl.h} h incluses par an`, `${ico('calendar')} ${annuel ? `Du ${esc(dFull(a.debut))} au ${esc(dFull(a.fin))}, reconduit automatiquement (préavis de 3 mois)` : `Depuis le ${esc(dFull(a.debut))}, résiliable chaque mois`}`], foot });
  }
  const planCard = id => {
    const p = PLANS[id];
    return cardHTML({ tag: 'Formule', title: esc(p.nom), price: `${euro(p.mois)} HT / mois en annuel`, details: [`ou ${euro(p.mensuel)} HT / mois sans engagement`, `${p.h / 12} h de prestations incluses par mois`], note: esc(p.d), foot: isDir ? [btn(`sub:${id}:annuel`, 'Souscrire (annuel, -10 %)'), btn(`sub:${id}:mensuel`, 'Souscrire (mensuel)', true)] : [] });
  };

  /* ---------- Vues ---------- */
  const views = {
    'Aperçu'() {
      const n = pending();
      const kpis = [
        [count('Planifiée') + count('En cours'), 'Interventions à venir', 'Prestations'],
        [n.Devis, 'Devis à valider', 'Devis'],
        [n.Factures, 'Factures à régler', 'Factures'],
        [n.Rapports, 'Rapports non lus', 'Rapports']
      ];
      const next = data.prestations.filter(p => ['Planifiée', 'En cours'].includes(p.s)).sort(byDate).slice(0, 4);
      const a = data.abonnement, pl = a && (PLANS[a.plan] || PLANS.signature), annuel = a && a.mode !== 'mensuel';
      const formule = a
        ? `<p class="admin-subtitle">${annuel ? `Abonnement annuel, mois ${JCAuth.moisEngagement(a.debut)}/12 de l’engagement` : 'Abonnement mensuel, sans engagement'}.</p><p class="client-price">${esc(pl.nom)} · ${euro(annuel ? pl.mois : pl.mensuel)} <small>HT / mois</small></p><div class="client-progress" aria-hidden="true"><i style="width:${Math.min(100, Math.round(a.used / pl.h * 100))}%"></i></div><p class="admin-toolbar-text">${Math.round(a.used)} h utilisées sur ${pl.h} h incluses par an.</p>`
        : '<p class="admin-subtitle">Un abonnement inclut des heures de prestation chaque mois et un tarif préférentiel.</p>';
      return `<div class="kpi-grid">${kpis.map(([v, l, t]) => `<button type="button" class="kpi-card"${can(t) ? ` data-a="tab:${t}"` : ' disabled'}><span class="kpi-number">${v}</span><span class="kpi-label">${l}</span></button>`).join('')}</div>
<div class="admin-overview-grid">
<div class="admin-card"><h2>Prochaines interventions</h2><ul class="admin-feed-list">${next.map(p => `<li class="admin-feed-item"><strong>${esc(p.t)} — ${esc(p.z)}</strong><span>${esc(dLong(p.d))}</span></li>`).join('') || '<li class="admin-feed-item">Aucune intervention planifiée.</li>'}</ul>${can('Prestations') ? `<div class="admin-actions-row">${btn('tab:Prestations', 'Voir les prestations')}</div>` : ''}</div>
${can('Contrats') ? `<div class="admin-card"><h2>Votre formule</h2>${formule}<div class="admin-actions-row">${btn('tab:Contrats', a ? 'Voir le contrat' : 'Voir les formules')}</div></div>` : ''}
</div>`;
    },
    'Prestations'() {
      const list = data.prestations.filter(p => FILTERS[state.filter].includes(p.s)).sort((a, b) => state.filter === 'Terminées' ? byDate(b, a) : byDate(a, b));
      return `<div class="admin-subfilters">${Object.keys(FILTERS).map(k => `<button type="button" class="subfilter-btn${k === state.filter ? ' active' : ''}" aria-pressed="${k === state.filter}" data-a="filt:${k}">${k}</button>`).join('')}</div><div class="admin-cards-grid">${list.map(prestaCard).join('') || empty('Aucune prestation dans cette catégorie.')}</div>`;
    },
    'Devis'() { return `<p class="admin-toolbar-text">Vos demandes de chiffrage et propositions tarifaires, les plus urgentes en premier.</p><div class="admin-cards-grid">${[...data.devis].sort(byTone(devStatus)).map(devisCard).join('') || empty('Aucun devis pour le moment. Une demande de prestation « sur devis » apparaîtra ici une fois chiffrée.')}</div>`; },
    'Contrats'() {
      const tag = g => inclus(g.id) ? 'Inclus dans votre formule' : (g.m === 'devis' ? 'Sur devis' : 'Grille');
      const gl = g => inclus(g.id) ? 'Décompté de vos heures incluses' : (g.m === 'devis' ? 'Sur devis' : euro(g.p) + ' HT / ' + g.u);
      return `${title2('Votre abonnement')}${data.abonnement ? aboCard(true) : `<p class="admin-toolbar-text">Vous n’avez pas encore d’abonnement. Mensuel sans engagement, ou annuel avec 10 % de remise :</p><div class="admin-cards-grid">${Object.keys(PLANS).map(planCard).join('')}</div>`}
${title2('Grille de prestations')}<div class="admin-cards-grid">${GRILLE.map(g => cardHTML({ tag: tag(g), title: esc(g.t), details: [gl(g)] })).join('')}</div>
${title2('Forfaits')}<div class="admin-cards-grid">${FORFAITS.map(f => cardHTML({ tag: 'Prix ferme', title: esc(f.t), price: euro(f.p) + ' HT', foot: canOrder ? [btn('order:f:' + f.id, 'Commander')] : [] })).join('')}</div>
${data.demandes.length ? `${title2('Vos demandes')}<div class="admin-cards-grid">${data.demandes.map(r => cardHTML({ tag: esc(dFull(r.date)), title: esc(r.type), status: 'Enregistrée', details: ['Par ' + esc(r.par)] })).join('')}</div>` : ''}`;
    },
    'Factures'() {
      const open = data.factures.filter(f => f.s !== 'Payée');
      const due = open.reduce((s, f) => s + f.m, 0);
      const late = open.filter(f => facStatus(f) === 'En retard');
      const list = [...data.factures].sort(byTone(facStatus));
      return `${due ? `<div class="client-due ${late.length ? 'al-late' : 'al-wait'}"><div><span class="client-due-label">Montant restant à régler</span><strong>${euro(due)} HT</strong></div><span class="client-due-info">${late.length ? late.length + ' facture' + (late.length > 1 ? 's' : '') + ' en retard' : open.length + ' facture' + (open.length > 1 ? 's' : '') + ' en attente'}</span></div>` : `<div class="client-due al-ok"><div><span class="client-due-label">Situation</span><strong>Tout est réglé</strong></div></div>`}
<div class="admin-cards-grid">${list.map(f => { const s = facStatus(f); return cardHTML({ tag: esc(f.r), title: esc(f.t), status: s, price: euro(f.m) + ' HT', details: [`${ico('calendar')} Échéance : ${esc(dFull(f.x))}`] }); }).join('') || empty('Aucune facture pour le moment.')}</div>`;
    },
    'Rapports'() {
      const list = [...data.rapports].sort((a, b) => (a.lu === b.lu ? 0 : a.lu ? 1 : -1));
      return `<p class="admin-toolbar-text">Un rapport est publié après chaque intervention.</p><div class="admin-cards-grid">${list.map(r => cardHTML({ tag: esc(dFull(r.d)), title: esc(r.t), status: r.lu ? '' : 'Nouveau', note: esc(r.n), foot: [r.lu ? '' : btn('lu:' + r.id, 'Marquer comme lu'), btn('req:signalement', 'Signaler un point', true)].filter(Boolean) })).join('') || empty('Aucun rapport pour le moment : ils apparaissent ici après chaque intervention.')}</div>`;
    },
    'Profil'() {
      const team = JCAuth.usersOf(hotel.id);
      return `${title2('Mon profil')}<div class="admin-card"><dl class="prof flush"><dt>Établissement</dt><dd>${esc(hotel.nom)}</dd><dt>Nom</dt><dd>${esc(user.nom)}</dd><dt>Rôle</dt><dd>${esc(user.role)}</dd><dt>E-mail</dt><dd>${esc(user.email)}</dd>${hotel.tel ? `<dt>Téléphone</dt><dd>${esc(hotel.tel)}</dd>` : ''}</dl></div>
${title2('Équipe')}<div class="admin-cards-grid">${team.map(u => cardHTML({ tag: esc(u.role), title: esc(u.nom), details: [esc(u.email)] })).join('')}</div>
${isDir ? `${title2('Ajouter un collaborateur')}<form class="admin-form-card" id="collab-form" novalidate>
<div class="form-group"><label for="c-nom">Nom et prénom *</label><input type="text" id="c-nom" autocomplete="off" required data-required="Indiquez le nom."></div>
<div class="form-group"><label for="c-email">E-mail *</label><input type="email" pattern="[^@\\s]+@[^@\\s]+\\.[A-Za-z]{2,}" id="c-email" autocomplete="off" required data-required="Indiquez l’adresse e-mail." title="Entrez une adresse e-mail valide."></div>
<div class="form-group"><label for="c-role">Rôle</label><select id="c-role"><option>Gouvernante</option><option>Comptabilité</option><option>Directeur</option></select></div>
<div class="form-group"><label for="c-pw">Mot de passe provisoire * (8 caractères minimum)</label><input type="password" id="c-pw" minlength="8" autocomplete="new-password" required data-required="Choisissez un mot de passe." title="8 caractères minimum."></div>
<button type="submit" class="btn-admin-primary">Ajouter</button></form>` : ''}`;
    }
  };

  /* ---------- Rendu ---------- */
  function render() {
    const allowed = ROLES[user.role];
    if (!allowed.includes(state.tab) && state.tab !== 'Profil') state.tab = allowed[0];
    const n = pending();
    $('tabs').innerHTML = allowed.map(t => `<button type="button" class="admin-tab${t === state.tab ? ' active' : ''}" data-tab="${t}"${t === state.tab ? ' aria-current="true"' : ''}>${t}${n[t] ? `<span class="cnt" aria-label="${n[t]} en attente">${n[t]}</span>` : ''}</button>`).join('');
    $('view').innerHTML = views[state.tab]();
    $('ask').style.display = canOrder ? 'flex' : 'none';
    $('client-name').textContent = hotel.nom;
    $('live').textContent = 'Connecté · ' + user.nom + ' (' + user.role + ')';
  }
  function goTab(t) { state.tab = t; render(); window.scrollTo(0, 0); }

  /* ---------- Actions ---------- */
  function subscribe(v) {
    const [id, mode] = v.split(':'), pl = PLANS[id], annuel = mode !== 'mensuel';
    if (!isDir || data.abonnement || !pl) return;
    const prix = annuel ? pl.mois : pl.mensuel;
    if (!window.confirm('Souscrire à la formule ' + pl.nom + ' ?\n' + (annuel ? 'Engagement 12 mois : ' + euro(prix) + ' HT par mois (soit ' + euro(prix * 12) + ' HT par an).' : 'Sans engagement : ' + euro(prix) + ' HT par mois, résiliable chaque mois.') + '\n' + pl.h / 12 + ' h de prestations incluses par mois.')) return;
    const fin = new Date(today() + 'T12:00:00'); fin.setFullYear(fin.getFullYear() + 1); fin.setDate(fin.getDate() - 1);
    data.abonnement = { plan: id, mode: annuel ? 'annuel' : 'mensuel', debut: today(), fin: JCAuth.toISO(fin), used: 0 };
    data.factures.unshift({ id: uid(), r: 'FAC-' + new Date().getFullYear() + '-' + String(data.seq.fac++).padStart(3, '0'), t: 'Abonnement ' + pl.nom + (annuel ? ' annuel — échéance du mois (mois 1/12)' : ' mensuel — échéance du mois'), m: prix, x: JCAuth.echeanceCGV(today()), s: 'En attente' });
    persist(); notify('abonnement', data.abonnement);
    toast('Abonnement ' + pl.nom + ' souscrit. Votre première facture est disponible.');
    render();
  }
  function setDevis(id, accept) {
    const q = data.devis.find(x => x.id === +id);
    if (!q || devStatus(q) !== 'À valider') return;
    if (accept && !window.confirm('Accepter le devis ' + q.r + ' de ' + euro(q.p) + ' HT ?')) return;
    q.s = accept ? 'Accepté' : 'Refusé';
    if (accept) data.prestations.push({ id: uid(), t: q.t, d: '', h: 'À confirmer', z: q.z, s: 'Demandée', price: q.p });
    persist(); notify(accept ? 'devis-accepte' : 'devis-refuse', { ref: q.r });
    toast(accept ? 'Devis accepté : la prestation est ajoutée au planning.' : 'Devis refusé.');
    render();
  }
  function cancel(id) {
    const p = data.prestations.find(x => x.id === +id);
    if (!p || !['Planifiée', 'Demandée'].includes(p.s)) return;
    if (!window.confirm('Annuler cette prestation (' + p.t + ') ?')) return;
    p.s = 'Annulée';
    if (p.hrs && data.abonnement) data.abonnement.used = Math.max(0, data.abonnement.used - p.hrs);
    persist(); notify('prestation-annulee', { id: p.id });
    toast('Prestation annulée.');
    render();
  }

  /* ---------- Événements ---------- */
  $('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) goTab(b.dataset.tab); });
  $('view').addEventListener('click', e => {
    const a = e.target.closest('[data-a]');
    if (!a) return;
    const [k, ...rest] = a.dataset.a.split(':'), v = rest.join(':');
    if (k === 'tab') goTab(v);
    else if (k === 'filt') { state.filter = v; render(); }
    else if (k === 'lu') { const r = data.rapports.find(x => x.id === +v); if (r) { r.lu = true; persist(); render(); } }
    else if (k === 'req') demande(v);
    else if (k === 'sub') subscribe(v);
    else if (k === 'ok') setDevis(v, true);
    else if (k === 'no') setDevis(v, false);
    else if (k === 'cancel') cancel(v);
    else if (k === 'order') openOrder(v);
  });
  $('view').addEventListener('submit', async e => {
    if (e.target.id !== 'collab-form') return;
    e.preventDefault();
    if (!isDir) return;
    $('c-pw').setCustomValidity($('c-pw').value.length < 8 ? 'Le mot de passe doit contenir au moins 8 caractères.' : '');
    if (!JC.validate(e.target)) return;
    const r = await JCAuth.addUser(hotel.id, { nom: $('c-nom').value, email: $('c-email').value, role: $('c-role').value, pw: $('c-pw').value });
    toast(r.ok ? 'Collaborateur ajouté.' : r.error);
    if (r.ok) render();
  });

  /* ---------- Demande de prestation ---------- */
  const dlg = $('dlg'), sel = $('o-t'), qty = $('o-q');
  sel.innerHTML = '<optgroup label="Grille de prestations">' + GRILLE.map(g => `<option value="g:${g.id}">${esc(g.t)}</option>`).join('') + '</optgroup><optgroup label="Forfaits">' + FORFAITS.map(f => `<option value="f:${f.id}">${esc(f.t)}</option>`).join('') + '</optgroup>';
  const item = () => { const [k, id] = sel.value.split(':'); return k === 'f' ? Object.assign({ kind: 'f' }, FORFAITS.find(x => x.id === id)) : Object.assign({ kind: 'g' }, GRILLE.find(x => x.id === id)); };
  function quote(it, q) {
    if (it.kind === 'f') return { price: it.p, note: 'Forfait à prix ferme : ' + euro(it.p) + ' HT.' };
    if (inclus(it.id)) return { price: 0, note: 'Inclus dans votre formule (décompté de vos heures).' };
    if (it.m === 'devis') return { price: undefined, note: 'Sur devis : vous recevrez une proposition à valider.' };
    const total = it.p * q;
    return { price: total, note: 'Tarif de la grille : ' + euro(it.p) + ' HT / ' + it.u + '. Estimation : ' + euro(total) + ' HT.' };
  }
  function updateForm() {
    const it = item(), noQty = it.kind === 'f' || (it.m === 'devis' && !inclus(it.id));
    $('o-qg').hidden = noQty; qty.disabled = noQty;
    if (!noQty) $('o-ql').textContent = UNITS[it.u] || 'Quantité';
    $('o-h').textContent = quote(it, Math.max(1, parseInt(qty.value, 10) || 1)).note;
  }
  function openOrder(pre) {
    if (!canOrder) return;
    if (pre) sel.value = pre;
    $('o-d').min = today();
    updateForm();
    dlg.showModal();
  }
  sel.addEventListener('change', updateForm);
  qty.addEventListener('input', updateForm);
  $('ask').addEventListener('click', () => openOrder());
  $('o-x').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); });
  $('form').addEventListener('submit', e => {
    e.preventDefault();
    if (!canOrder) return;
    const f = e.target;
    if (!f.checkValidity()) { f.reportValidity(); return; }
    const it = item(), q = Math.max(1, parseInt(qty.value, 10) || 1), qt = quote(it, q);
    const surDevis = it.kind === 'g' && it.m === 'devis' && !inclus(it.id);
    const counted = it.kind === 'g' && !surDevis;
    const p = { id: uid(), t: it.t, d: $('o-d').value, h: $('o-c').value, z: $('o-z').value.trim(), s: surDevis ? 'Demandée' : 'Planifiée', n: $('o-m').value.trim(), par: user.nom };
    if (counted) p.qte = q + ' ' + (it.u === 'm²' ? 'm²' : it.u + (q > 1 ? 's' : ''));
    if (qt.price !== undefined) p.price = qt.price;
    if (it.kind === 'g' && inclus(it.id)) { p.hrs = q * it.hpu; data.abonnement.used += p.hrs; }
    data.prestations.push(p);
    persist(); notify('prestation', p);
    toast(p.s === 'Demandée' ? 'Demande de chiffrage enregistrée : un devis vous sera transmis.' : 'Prestation ajoutée au planning.');
    f.reset(); dlg.close();
    state.filter = 'À venir';
    if (can('Prestations')) goTab('Prestations'); else render();
  });

  document.addEventListener('jc-profile', () => goTab('Profil'));
  if (window.location.hash === '#profil') state.tab = 'Profil';
  window.addEventListener('pageshow', () => { if (!JCAuth.session()) window.location.replace(LOGIN_URL + '?next=espace_client.html'); });
  render();
})();
}

    /* ===== Pop-up de session expirée (toutes les pages) ===== */
(() => {
  function showSessionExpiredToast(
    title = 'Session expirée',
    message = `Votre session a expiré après ${JCAuth.TTL_MINUTES} minutes d'inactivité.`
  ) {
    if (!document.body) return;

    document.querySelectorAll('dialog[open]').forEach(dlg => {
      if (typeof dlg.close === 'function') dlg.close();
    });

    const existing = document.querySelector('.jc-session-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'jc-session-toast';
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');

    const icon = document.createElement('span');
    icon.className = 'jc-session-toast-icon';
    icon.setAttribute('aria-hidden', 'true');
    icon.innerHTML =
      '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';

    const body = document.createElement('div');
    body.className = 'jc-session-toast-body';

    const titleEl = document.createElement('strong');
    titleEl.className = 'jc-session-toast-title';
    titleEl.textContent = title;

    const textEl = document.createElement('span');
    textEl.className = 'jc-session-toast-text';
    textEl.textContent = message;

    body.append(titleEl, textEl);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'jc-session-toast-close';
    closeBtn.setAttribute('aria-label', 'Fermer la notification');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 300);
    });

    toast.append(icon, body, closeBtn);
    document.body.append(toast);

    requestAnimationFrame(() => toast.classList.add('visible'));
  }

  window.jcShowSessionExpired = showSessionExpiredToast;

  // Sur espace_client.html sans session valide, la redirection est en cours : ne pas consommer le drapeau ici
  if (document.getElementById('view') && !JCAuth.session()) return;

  if (JCAuth.consumeExpired()) {
    showSessionExpiredToast();
  }
})();
