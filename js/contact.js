/* Formulaires de contact (page Contact) et de devis (pop-up de la page Prestations) */
document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('#infos-form, #devis-form').forEach(initJadeForm);
});

function initJadeForm(form) {
  const ENDPOINT = '';
  const PHONE = '+33 6 89 96 78 21';

  const status = form.querySelector('.form_status');
  const submitBtn = form.querySelector('.submit_btn');
  const fields = () => [...form.querySelectorAll('input, select, textarea')].filter(f => f.id !== 'website' && f.type !== 'hidden');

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

  form.jcCheck = check;
  form.jcReset = () => {
    form.reset();
    form.querySelectorAll('.has-error, .is-valid').forEach(g => g.classList.remove('has-error', 'is-valid'));
    form.querySelectorAll('.field-error').forEach(b => { b.textContent = ''; });
    setStatus('', '');
  };

  form.addEventListener('focusout', e => {
    if (fields().includes(e.target) && (e.target.required || e.target.value !== '' || e.target.closest('.has-error'))) {
      check(e.target);
    }
  });

  form.addEventListener('input', e => {
    if (fields().includes(e.target) && (e.target.value.trim() !== '' || e.target.closest('.has-error, .is-valid'))) {
      check(e.target);
    }
  });

  form.addEventListener('change', e => {
    if (fields().includes(e.target) && (e.target.type === 'checkbox' || e.target.tagName === 'SELECT')) {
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

    const invalid = fields().filter(f => !check(f));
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
      form.jcReset();
      form.querySelectorAll('input[type=hidden][name=forfait]').forEach(h => h.remove());
      setStatus(form.id === 'devis-form'
        ? 'Merci, votre demande de devis a bien été envoyée. Nous vous répondons sous 24 h ouvrées.'
        : 'Merci, votre message a bien été envoyé. Nous vous répondons sous 24 h ouvrées.', 'ok');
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
