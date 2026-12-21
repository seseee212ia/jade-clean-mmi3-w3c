document.addEventListener('DOMContentLoaded', () => {
  initContactPage();
});

function initContactPage() {
  const ENDPOINT = '';
  const PHONE = '+33 6 89 96 78 21';

  const form = document.getElementById('devis-form');
  const status = document.getElementById('form-status');
  if (!form || !status) return;

  const submitBtn = form.querySelector('.submit_btn');
  const fields = [...form.querySelectorAll('input, select, textarea')].filter(f => f.id !== 'website');

  function errorBox(field) {
    const id = 'err-' + field.id;
    let box = document.getElementById(id);
    if (!box) {
      box = document.createElement('span');
      box.id = id;
      box.className = 'field-error';
      field.closest('.form_group').append(box);
      field.setAttribute('aria-describedby', id);
    }
    return box;
  }

  function check(field) {
    if (field.type === 'radio') return true;
    const group = field.closest('.form_group');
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
      // Ignore les erreurs de stockage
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
      badge.classList.remove('d-none');
    }
    const hidden = document.createElement('input');
    hidden.type = 'hidden'; hidden.name = 'forfait'; hidden.value = `${forfait} (${mode})`;
    form.append(hidden);
  }

  const needField = document.getElementById('besoin');
  const projectField = document.getElementById('message');

  if (needField && besoin) {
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
}
