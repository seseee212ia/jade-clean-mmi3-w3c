'use strict';
(() => {
  const K_ADMIN_SESSION = 'jc-admin-session';
  const K_CLIENT_SESSION = 'jc-session';
  const K_ADMIN_TOAST = 'jc-admin-toast';
  const TTL = 30 * 60 * 1000; /* 30 min d'inactivité */
  const onInterne = document.body.classList.contains('page-admin');
  const currentFile = window.location.pathname.split('/').pop() || 'index.html';
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

  const readRaw = (k) => {
    try {
      const v = localStorage.getItem(k);
      if (v !== null) return v;
    } catch { /* ignore */ }
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  };

  const writeRaw = (k, v) => {
    let ok = false;
    try { localStorage.setItem(k, v); ok = true; } catch { /* ignore */ }
    try { sessionStorage.setItem(k, v); ok = true; } catch { /* ignore */ }
    return ok;
  };

  const remove = (k) => {
    try { localStorage.removeItem(k); } catch { /* ignore */ }
    try { sessionStorage.removeItem(k); } catch { /* ignore */ }
  };

  const read = (k) => {
    try {
      const raw = readRaw(k);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  };

  const write = (k, v) => {
    try {
      return writeRaw(k, JSON.stringify(v));
    } catch {
      return false;
    }
  };

  const esc = (s) =>
    String(s ?? '').replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));

  function showToast(msg, title = '') {
    document.querySelectorAll('.jc-admin-toast').forEach((el) => el.remove());
    const toast = document.createElement('div');
    toast.className = 'jc-admin-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.innerHTML = title
      ? `<strong>${esc(title)}</strong><span>${esc(msg)}</span>`
      : `<span>${esc(msg)}</span>`;
    document.body.append(toast);
    requestAnimationFrame(() => toast.classList.add('visible'));
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => toast.remove(), 300);
    }, 3800);
  }

  /* Notification différée après redirection (ex. déconnexion vers index.html) */
  try {
    const rawToast = sessionStorage.getItem(K_ADMIN_TOAST);
    if (rawToast) {
      sessionStorage.removeItem(K_ADMIN_TOAST);
      const data = JSON.parse(rawToast);
      if (data && data.message) {
        showToast(data.message, data.title || '');
      }
    }
  } catch { /* ignore */ }

  function getSession() {
    const s = read(K_ADMIN_SESSION);
    if (!s || s.exp < Date.now()) {
      if (s) remove(K_ADMIN_SESSION);
      return null;
    }
    return s;
  }

  let lastTouch = 0;
  function touch() {
    const now = Date.now();
    if (now - lastTouch < 15000) return;
    lastTouch = now;
    const s = read(K_ADMIN_SESSION);
    if (s && s.exp > now) write(K_ADMIN_SESSION, { ...s, exp: now + TTL });
  }

  /* Interception de la connexion INTERNE sur connexion.html */
  const loginForm = document.getElementById('loginForm');
  const btnInterne = document.getElementById('btnInterne');
  if (loginForm && btnInterne) {
    loginForm.addEventListener('submit', () => {
      if (!btnInterne.classList.contains('active')) {
        remove(K_ADMIN_SESSION);
        return;
      }
      const email = (document.getElementById('email')?.value || '').trim().toLowerCase();
      const password = document.getElementById('password')?.value || '';
      const savedPassword = readRaw('user_custom_password');

      if (!email || (!(savedPassword && password === savedPassword) && !passwordRegex.test(password))) {
        return;
      }

      const nom = email
        .split('@')[0]
        .replace(/[._-]+/g, ' ')
        .replace(/\b\w/g, (l) => l.toUpperCase()) || 'Administrateur';
      remove(K_CLIENT_SESSION);
      write(K_ADMIN_SESSION, { email, nom, role: 'Administration', exp: Date.now() + TTL });
    });
  }

  /* Protection de la page espace-interne.html */
  const sess = getSession();
  if (onInterne && !sess) {
    window.location.replace('connexion.html?next=espace-interne.html');
    return;
  }
  if (!sess) return;

  /* Ligne rose "Connecté · <nom> (Administration)" comme en Bootstrap */
  function updateAdminStatusLine(currentSess) {
    if (!onInterne) return;
    let statusEl = document.getElementById('infoUtilisateurInterne');
    if (!statusEl) {
      const subtitle = document.querySelector('.admin-header .admin-subtitle');
      if (subtitle) {
        statusEl = document.createElement('p');
        statusEl.id = 'infoUtilisateurInterne';
        statusEl.className = 'admin-session-status';
        subtitle.after(statusEl);
      }
    }
    if (statusEl) {
      statusEl.textContent = `Connecté · ${currentSess.nom} (${currentSess.role || 'Administration'})`;
    }
  }
  updateAdminStatusLine(sess);

  /* Fenêtres de dialogue : Mon profil, Mot de passe, Déconnexion */
  function attachBackdropClose(dialog) {
    dialog.addEventListener('click', (e) => {
      const r = dialog.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        dialog.close();
      }
    });
  }

  function openProfileDialog() {
    let d = document.getElementById('admin-profile-dlg');
    if (!d) {
      d = document.createElement('dialog');
      d.id = 'admin-profile-dlg';
      d.className = 'jc-admin-dialog';
      d.setAttribute('aria-labelledby', 'admin-profile-title');
      d.innerHTML = `<form id="admin-profile-form" novalidate>
        <h2 id="admin-profile-title">Mon profil</h2>
        <div class="form-group">
          <label for="admin-profil-nom">Identifiant *</label>
          <input type="text" id="admin-profil-nom" required autocomplete="name">
        </div>
        <div class="form-group">
          <label for="admin-profil-fonction">Établissement / Fonction</label>
          <input type="text" id="admin-profil-fonction" value="Jade Clean · Administration" readonly>
        </div>
        <div class="form-group">
          <label for="admin-profil-email">Email *</label>
          <input type="email" pattern="[^@\\s]+@[^@\\s]+\\.[A-Za-z]{2,}" id="admin-profil-email" required autocomplete="email">
        </div>
        <p class="form-status" id="admin-profile-status" role="status" aria-live="polite"></p>
        <div class="actions">
          <button type="button" class="btn-pill ghost" id="admin-profile-cancel">Fermer</button>
          <button type="submit" class="btn-pill">Enregistrer</button>
        </div>
      </form>`;
      document.body.append(d);
      attachBackdropClose(d);

      d.querySelector('#admin-profile-cancel').addEventListener('click', () => d.close());
      d.querySelector('#admin-profile-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const st = d.querySelector('#admin-profile-status');
        const newName = d.querySelector('#admin-profil-nom').value.trim();
        const newEmail = d.querySelector('#admin-profil-email').value.trim();
        if (!newName || !newEmail || !d.querySelector('#admin-profil-email').checkValidity()) {
          st.textContent = 'Merci de renseigner un identifiant et un e-mail valide.';
          st.className = 'form-status ko';
          return;
        }
        const current = getSession() || sess;
        const updated = { ...current, nom: newName, email: newEmail, exp: Date.now() + TTL };
        if (!write(K_ADMIN_SESSION, updated)) {
          st.textContent = 'Impossible d’enregistrer : le stockage du navigateur est bloqué.';
          st.className = 'form-status ko';
          return;
        }
        const nameEl = document.querySelector('#account-panel .account-who strong');
        if (nameEl) nameEl.textContent = newName;
        const btnEl = document.getElementById('account-btn');
        if (btnEl) btnEl.setAttribute('aria-label', `Mon compte interne : ${newName}`);
        updateAdminStatusLine(updated);
        st.textContent = '';
        st.className = 'form-status';
        d.close();
        showToast('Vos informations de profil ont été mises à jour.', 'Profil enregistré');
      });
    }

    const activeSess = getSession() || sess;
    d.querySelector('#admin-profil-nom').value = activeSess.nom || '';
    d.querySelector('#admin-profil-fonction').value = `Jade Clean · ${activeSess.role || 'Administration'}`;
    d.querySelector('#admin-profil-email').value = activeSess.email || '';
    const st = d.querySelector('#admin-profile-status');
    st.textContent = '';
    st.className = 'form-status';
    d.showModal();
  }

  function openPasswordDialog() {
    let d = document.getElementById('admin-pw-dlg');
    if (!d) {
      d = document.createElement('dialog');
      d.id = 'admin-pw-dlg';
      d.className = 'jc-admin-dialog';
      d.setAttribute('aria-labelledby', 'admin-pw-title');
      d.innerHTML = `<form id="admin-pw-form" novalidate>
        <h2 id="admin-pw-title">Changer le mot de passe</h2>
        <div class="form-group">
          <label for="admin-pw-old">Mot de passe actuel *</label>
          <input type="password" id="admin-pw-old" autocomplete="current-password" required>
        </div>
        <div class="form-group">
          <label for="admin-pw-new">Nouveau mot de passe * (8 car. min., maj., min., chiffre)</label>
          <input type="password" id="admin-pw-new" autocomplete="new-password" required>
        </div>
        <div class="form-group">
          <label for="admin-pw-new2">Confirmer le nouveau mot de passe *</label>
          <input type="password" id="admin-pw-new2" autocomplete="new-password" required>
        </div>
        <p class="form-status" id="admin-pw-status" role="status" aria-live="polite"></p>
        <div class="actions">
          <button type="button" class="btn-pill ghost" id="admin-pw-cancel">Annuler</button>
          <button type="submit" class="btn-pill">Enregistrer</button>
        </div>
      </form>`;
      document.body.append(d);
      attachBackdropClose(d);

      d.querySelector('#admin-pw-cancel').addEventListener('click', () => d.close());
      d.querySelector('#admin-pw-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const st = d.querySelector('#admin-pw-status');
        const oldPw = d.querySelector('#admin-pw-old').value;
        const newPw = d.querySelector('#admin-pw-new').value;
        const newPw2 = d.querySelector('#admin-pw-new2').value;
        const savedPassword = readRaw('user_custom_password');

        if (!oldPw || !newPw || !newPw2) {
          st.textContent = 'Merci de remplir tous les champs.';
          st.className = 'form-status ko';
          return;
        }
        if (savedPassword ? oldPw !== savedPassword : !passwordRegex.test(oldPw)) {
          st.textContent = 'Le mot de passe actuel est incorrect.';
          st.className = 'form-status ko';
          return;
        }
        if (!passwordRegex.test(newPw)) {
          st.textContent = 'Le nouveau mot de passe doit contenir au moins 8 caractères, une majuscule, une minuscule et un chiffre.';
          st.className = 'form-status ko';
          return;
        }
        if (newPw !== newPw2) {
          st.textContent = 'Les mots de passe ne correspondent pas.';
          st.className = 'form-status ko';
          return;
        }
        if (oldPw === newPw) {
          st.textContent = 'Le nouveau mot de passe doit être différent de l’ancien.';
          st.className = 'form-status ko';
          return;
        }
        if (!writeRaw('user_custom_password', newPw)) {
          st.textContent = 'Impossible d’enregistrer : le stockage du navigateur est bloqué.';
          st.className = 'form-status ko';
          return;
        }
        d.querySelector('#admin-pw-form').reset();
        st.textContent = '';
        st.className = 'form-status';
        d.close();
        showToast('Votre mot de passe a été modifié.', 'Sécurité');
      });
    }

    d.querySelector('#admin-pw-form').reset();
    const st = d.querySelector('#admin-pw-status');
    st.textContent = '';
    st.className = 'form-status';
    d.showModal();
  }

  function logoutDialog() {
    let d = document.getElementById('admin-logout-dlg');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'admin-logout-dlg';
    d.className = 'jc-admin-dialog';
    d.setAttribute('aria-labelledby', 'admin-logout-title');
    d.setAttribute('aria-describedby', 'admin-logout-desc');
    d.innerHTML = `<h2 id="admin-logout-title">Confirmer la déconnexion</h2>
      <p class="lead" id="admin-logout-desc">Souhaitez-vous vraiment vous déconnecter de votre espace interne ?</p>
      <div class="actions">
        <button type="button" class="btn-pill ghost" id="admin-logout-cancel">Annuler</button>
        <button type="button" class="btn-pill" id="admin-logout-confirm">Se déconnecter</button>
      </div>`;
    document.body.append(d);
    attachBackdropClose(d);

    d.querySelector('#admin-logout-cancel').addEventListener('click', () => d.close());
    d.querySelector('#admin-logout-confirm').addEventListener('click', () => {
      d.close();
      remove(K_ADMIN_SESSION);
      try {
        sessionStorage.setItem(K_ADMIN_TOAST, JSON.stringify({
          title: 'Déconnexion confirmée',
          message: 'Vous avez bien été déconnecté de votre espace interne.'
        }));
      } catch { /* ignore */ }
      window.location.href = 'index.html';
    });
    return d;
  }

  /* Icône profil et menu identiques à Bootstrap */
  const actions = document.querySelector('.header-right-actions');
  const loginBtn = actions && actions.querySelector('a.btn-login');
  if (loginBtn && !document.getElementById('account-btn')) {
    const wrap = document.createElement('div');
    wrap.className = 'account';
    wrap.innerHTML = `<button type="button" class="account-btn" id="account-btn" aria-expanded="false" aria-controls="account-panel" aria-label="Mon compte interne : ${esc(sess.nom)}">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/></svg>
      </button>
      <div class="account-panel" id="account-panel" hidden>
        <p class="account-who"><strong>${esc(sess.nom)}</strong><span>Jade Clean · ${esc(sess.role || 'Administration')}</span></p>
        <a href="espace-interne.html"${onInterne ? ' class="active" aria-current="page"' : ''}>Mon espace interne</a>
        <button type="button" id="admin-profile-btn">Mon profil</button>
        <button type="button" id="admin-pw-btn">Changer le mot de passe</button>
        <button type="button" id="admin-logout-btn" class="danger">Se déconnecter</button>
      </div>`;
    loginBtn.replaceWith(wrap);

    const btn = wrap.querySelector('#account-btn');
    const panel = wrap.querySelector('#account-panel');
    const setOpen = (open, focusBtn) => {
      panel.hidden = !open;
      btn.setAttribute('aria-expanded', String(open));
      if (!open && focusBtn) btn.focus();
    };

    btn.addEventListener('click', () => setOpen(panel.hidden));
    document.addEventListener('click', (e) => { if (!wrap.contains(e.target)) setOpen(false); });
    wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); setOpen(false, true); } });
    wrap.addEventListener('focusout', (e) => { if (e.relatedTarget && !wrap.contains(e.relatedTarget)) setOpen(false); });

    wrap.querySelector('#admin-profile-btn').addEventListener('click', () => {
      setOpen(false);
      openProfileDialog();
    });
    wrap.querySelector('#admin-pw-btn').addEventListener('click', () => {
      setOpen(false);
      openPasswordDialog();
    });
    wrap.querySelector('#admin-logout-btn').addEventListener('click', () => {
      setOpen(false);
      const d = logoutDialog();
      d.showModal();
      d.querySelector('#admin-logout-cancel').focus();
    });
  }

  /* Ajout du lien « Espace interne » dans le header sur toutes les pages */
  const nav = document.querySelector('.main-nav');
  if (nav) {
    let internalLink = nav.querySelector('a[href="espace-interne.html"]');
    if (!internalLink) {
      internalLink = document.createElement('a');
      internalLink.href = 'espace-interne.html';
      internalLink.textContent = 'Espace interne';
      nav.append(internalLink);
    }
    if (onInterne || currentFile === 'espace-interne.html') {
      internalLink.classList.add('active');
      internalLink.setAttribute('aria-current', 'page');
    }
  }

  /* 7. Synchronisation du menu mobile (Mon espace + Se déconnecter) */
  function syncMobileMenuAdmin() {
    document.querySelectorAll('a[href$="connexion.html"]').forEach((link) => {
      if (link.closest('.header-right-actions') || link.closest('main') || link.closest('footer')) return;
      link.href = 'espace-interne.html';
      link.textContent = 'Mon espace';
    });

    if (nav && !nav.querySelector('.mobile-logout-link')) {
      const logoutLink = document.createElement('a');
      logoutLink.href = '#';
      logoutLink.className = 'mobile-logout-link';
      logoutLink.textContent = 'Se déconnecter';
      logoutLink.addEventListener('click', (e) => {
        e.preventDefault();
        const menuBtn = document.getElementById('menu-btn');
        if (menuBtn && menuBtn.getAttribute('aria-expanded') === 'true') {
          menuBtn.click();
        }
        const d = logoutDialog();
        d.showModal();
        d.querySelector('#admin-logout-cancel').focus();
      });
      nav.append(logoutLink);
    }
  }

  syncMobileMenuAdmin();
  setTimeout(syncMobileMenuAdmin, 0);
  const menuBtn = document.getElementById('menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => setTimeout(syncMobileMenuAdmin, 0));
  }

  /* Expiration automatique après 30 minutes d'inactivité */
  ['click', 'keydown', 'pointerdown', 'touchstart', 'scroll'].forEach((ev) =>
    document.addEventListener(ev, touch, { passive: true })
  );
  setInterval(() => {
    if (getSession()) return;
    if (onInterne) window.location.replace('connexion.html?expired=1');
    else window.location.reload();
  }, 15000);
})();
