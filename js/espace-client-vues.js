'use strict';
/* Vues de l'espace client et documents PDF (fichier identique dans les versions W3C et Bootstrap) */
(() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const euro = n => Number(n).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const iso = (n = 0) => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const dLong = v => v ? new Date(v + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ 1 /, ' 1er ') : 'Date à confirmer';
  const dFull = v => v ? new Date(v + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ') : '';
  const dShort = v => v ? new Date(v + 'T12:00:00').toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';

  const svg = p => `<svg class="ec-ico" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const ICO = {
    calendar: svg('<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>'),
    clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>'),
    pin: svg('<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    user: svg('<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>'),
    box: svg('<path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>'),
    file: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
    eye: svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
    down: svg('<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>'),
    check: svg('<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>'),
    star: svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>')
  };

  const TONE = { 'En retard': 'late', 'Expiré': 'late', 'En attente': 'wait', 'À valider': 'wait', 'Nouveau': 'wait', 'Demandée': 'wait', 'Payée': 'ok', 'Terminée': 'ok', 'Accepté': 'ok', 'Actif': 'ok', 'Consulté': 'off', 'Planifiée': 'plan', 'En cours': 'plan', 'Enregistrée': 'plan', 'Annulée': 'off', 'Refusé': 'off' };
  const RANK = { late: 0, wait: 1, plan: 2, ok: 3, off: 4 };
  const tone = s => TONE[s] || 'off';
  const byTone = get => (a, b) => RANK[tone(get(a))] - RANK[tone(get(b))];
  const byDate = (a, b) => (a.d || '9').localeCompare(b.d || '9');
  const devStatus = q => (q.s === 'À valider' && q.x < iso(0)) ? 'Expiré' : q.s;
  const facStatus = f => (f.s === 'En attente' && f.x < iso(0)) ? 'En retard' : f.s;

  const badge = s => `<span class="ec-badge st-${tone(s)}">${esc(s)}</span>`;
  const btn = (a, label, kind = '') => `<button type="button" class="ec-btn${kind ? ' ' + kind : ''}" data-a="${a}">${label}</button>`;
  const pdfBtns = (type, id, voir = 'Voir le PDF') => btn(`pdf:${type}:${id}:voir`, `${ICO.eye}${voir}`, 'ghost') + btn(`pdf:${type}:${id}:dl`, `${ICO.down}Télécharger`, 'ghost');
  const meta = items => {
    const list = items.filter(Boolean);
    return list.length ? `<ul class="ec-meta">${list.map(i => `<li>${i}</li>`).join('')}</ul>` : '';
  };
  const card = ({ tag = '', title, status = '', price = '', extra = '', details = [], note = '', foot = [], wide = false }) =>
    `<article class="ec-card ec-t-${status ? tone(status) : 'off'}${wide ? ' ec-wide' : ''}">
<div class="ec-card-head"><div class="ec-card-titles">${tag ? `<span class="ec-tag">${tag}</span>` : ''}<h3 class="ec-title">${title}</h3></div>${status ? badge(status) : ''}</div>
${price ? `<p class="ec-price">${price}</p>` : ''}${extra}${meta(details)}${note ? `<p class="ec-note">${note}</p>` : ''}${foot.filter(Boolean).length ? `<div class="ec-actions">${foot.filter(Boolean).join('')}</div>` : ''}
</article>`;
  const row = ({ title, details = [], note = '', side = '', status = '', actions = [] }) =>
    `<li class="ec-row ec-t-${status ? tone(status) : 'off'}">
<div class="ec-row-main"><strong class="ec-row-title">${title}</strong>${meta(details)}${note ? `<p class="ec-row-note">${note}</p>` : ''}</div>
<div class="ec-row-side">${side}${status ? badge(status) : ''}${actions.filter(Boolean).length ? `<div class="ec-actions">${actions.filter(Boolean).join('')}</div>` : ''}</div>
</li>`;
  const pills = (key, current, list) => `<div class="ec-pills" role="group">${list.map(([v, label]) => `<button type="button" class="ec-pill${v === current ? ' active' : ''}" aria-pressed="${v === current}" data-a="${key}:${v}">${label}</button>`).join('')}</div>`;
  const empty = t => `<p class="ec-empty">${t}</p>`;
  const h2 = (t, sub = '') => `<div class="ec-section-head"><h2 class="ec-h2">${t}</h2>${sub ? `<p class="ec-sub">${sub}</p>` : ''}</div>`;
  const progress = (a, pl) => `<div class="ec-progress" aria-hidden="true"><i style="width:${Math.min(100, Math.round(a.used / pl.h * 100))}%"></i></div>`;

  const moisEngagement = debut => {
    const a = new Date(debut + 'T12:00:00'), b = new Date(iso(0) + 'T12:00:00');
    return Math.max(1, Math.min(12, (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + (b.getDate() >= a.getDate() ? 1 : 0)));
  };

  const PRESTA_FILTERS = { 'a-venir': ['Planifiée', 'Demandée'], 'en-cours': ['En cours'], 'terminees': ['Terminée', 'Annulée'] };

  function prestaCard(p, c) {
    const rap = c.data.rapports.find(r => r.p === p.id);
    const prix = p.price === undefined || p.price === null ? '' : (p.price === 0 ? `${ICO.check}Inclus dans votre formule` : `${euro(p.price)} HT`);
    return card({
      title: esc(p.t),
      status: p.s,
      details: [`${ICO.calendar}${esc(dLong(p.d))}`, `${ICO.clock}${esc(p.h)}`, `${ICO.pin}${esc(p.z)}`, p.a ? `${ICO.user}${esc(p.a)}` : '', p.qte ? `${ICO.box}${esc(p.qte)}` : '', prix],
      note: p.n ? esc(p.n) : '',
      foot: [
        p.s === 'Terminée' && rap && c.can('Rapports') ? btn(`pdf:rapport:${rap.id}:voir`, `${ICO.eye}Voir le rapport`, 'ghost') : '',
        ['Planifiée', 'Demandée'].includes(p.s) && c.canOrder ? btn('cancel:' + p.id, 'Annuler', 'ghost') : ''
      ]
    });
  }

  function devisCard(q, c) {
    const s = devStatus(q);
    return card({
      tag: `${esc(q.r)}`,
      title: `${esc(q.t)} — ${esc(q.z)}`,
      status: s,
      price: `${euro(q.p)} <small>HT · prestation ponctuelle</small>`,
      details: [`${ICO.calendar}Émis le ${esc(dFull(q.e))}`, s === 'À valider' ? `${ICO.clock}Valable jusqu’au ${esc(dFull(q.x))}` : '', s === 'Accepté' ? `${ICO.check}Prestation commandée` : ''],
      note: esc(q.n),
      foot: [
        s === 'À valider' && c.isDir ? btn('ok:' + q.id, 'Accepter le devis') : '',
        s === 'À valider' && c.isDir ? btn('no:' + q.id, 'Refuser', 'ghost') : '',
        btn(`pdf:devis:${q.id}:voir`, `${ICO.eye}Voir le PDF`, 'ghost')
      ]
    });
  }

  const views = {
    apercu(c) {
      const d = c.data;
      const n = c.pending();
      const kpis = [
        [d.prestations.filter(p => ['Planifiée', 'En cours'].includes(p.s)).length, 'Interventions à venir', 'Prestations'],
        [n.Devis, 'Devis à valider', 'Devis'],
        [n.Factures, 'Factures à régler', 'Factures'],
        [n.Rapports, 'Rapports non lus', 'Rapports']
      ];
      const next = d.prestations.filter(p => ['Planifiée', 'En cours'].includes(p.s)).sort(byDate).slice(0, 4);
      const a = d.abonnement, pl = a && (c.plans[a.plan] || c.plans.signature), annuel = a && a.mode !== 'mensuel';
      const formule = a
        ? `<p class="ec-text">${annuel ? `Abonnement annuel, mois ${moisEngagement(a.debut)}/12 de l’engagement` : 'Abonnement mensuel, sans engagement'}.</p><p class="ec-price">${esc(pl.nom)} · ${euro(annuel ? pl.mois : pl.mensuel)} <small>HT / mois</small></p>${progress(a, pl)}<p class="ec-text">${Math.round(a.used)} h utilisées sur ${pl.h} h incluses par an.</p><div class="ec-actions">${btn('pdf:contrat:1:voir', `${ICO.eye}Voir le contrat`)}${btn('pdf:contrat:1:dl', `${ICO.down}Télécharger`, 'ghost')}</div>`
        : `<p class="ec-text">Un abonnement inclut des heures de prestation chaque mois et un tarif préférentiel.</p><div class="ec-actions">${btn('tab:Contrats', 'Voir les formules')}</div>`;
      return `<div class="ec-kpis">${kpis.map(([v, l, t]) => `<button type="button" class="ec-kpi"${c.can(t) ? ` data-a="tab:${t}"` : ' disabled'}><span class="ec-kpi-n">${v}</span><span class="ec-kpi-l">${l}</span></button>`).join('')}</div>
<div class="ec-overview">
<section class="ec-panel"><h2 class="ec-panel-title">Prochaines interventions</h2>${next.length ? `<ul class="ec-feed">${next.map(p => `<li><strong>${esc(p.t)} — ${esc(p.z)}</strong><span>${esc(dLong(p.d))}</span></li>`).join('')}</ul>` : empty('Aucune intervention planifiée.')}${c.can('Prestations') ? `<div class="ec-actions">${btn('tab:Prestations', 'Voir les prestations')}</div>` : ''}</section>
${c.can('Contrats') ? `<section class="ec-panel"><h2 class="ec-panel-title">Votre formule</h2>${formule}</section>` : ''}
</div>`;
    },

    prestations(c) {
      const f = c.filters.presta;
      const list = c.data.prestations.filter(p => PRESTA_FILTERS[f].includes(p.s)).sort((a, b) => f === 'terminees' ? byDate(b, a) : byDate(a, b));
      return `${pills('pf', f, [['a-venir', 'À venir'], ['en-cours', 'En cours'], ['terminees', 'Terminées']])}
<div class="ec-grid">${list.map(p => prestaCard(p, c)).join('') || empty('Aucune prestation dans cette catégorie.')}</div>`;
    },

    devis(c) {
      const list = [...c.data.devis].sort(byTone(devStatus));
      return `${h2('Vos devis', 'Les devis à valider apparaissent en premier. Une demande « sur devis » apparaît ici une fois chiffrée.')}
<div class="ec-grid">${list.map(q => devisCard(q, c)).join('') || empty('Aucun devis pour le moment.')}</div>`;
    },

    contrats(c) {
      const d = c.data, a = d.abonnement;
      let html = '';
      if (a) {
        const pl = c.plans[a.plan] || c.plans.signature, annuel = a.mode !== 'mensuel';
        html += h2('Votre abonnement') + card({
          wide: true,
          tag: `${esc(a.ref || 'CTR')} · ${annuel ? 'abonnement annuel' : 'abonnement mensuel'}`,
          title: `Forfait ${esc(pl.nom)}`,
          status: 'Actif',
          price: `${euro(annuel ? pl.mois : pl.mensuel)} <small>HT / mois${annuel ? ` · soit ${euro(pl.mois * 12)} HT / an` : ''}</small>`,
          extra: progress(a, pl),
          details: [
            annuel ? `${ICO.calendar}Mois ${moisEngagement(a.debut)}/12 de l’engagement` : `${ICO.calendar}Sans engagement, résiliable chaque mois`,
            `${ICO.clock}${Math.round(a.used)} h utilisées sur ${pl.h} h par an`,
            annuel ? `${ICO.file}Du ${esc(dFull(a.debut))} au ${esc(dFull(a.fin))}, reconduit automatiquement (préavis de 3 mois)` : `${ICO.file}Depuis le ${esc(dFull(a.debut))}`
          ],
          note: esc(pl.d),
          foot: [
            btn('pdf:contrat:1:voir', `${ICO.eye}Voir le contrat`),
            btn('pdf:contrat:1:dl', `${ICO.down}Télécharger`, 'ghost'),
            c.isDir ? btn('req:changement de formule', 'Changer de formule', 'ghost') : '',
            c.isDir && annuel ? btn('req:résiliation', 'Demander la résiliation', 'ghost') : '',
            c.isDir && !annuel ? btn('req:passage en annuel', 'Passer en annuel (-10 %)', 'ghost') : ''
          ]
        });
        html += h2('Ce que comprend votre formule', 'Prestations décomptées de vos heures incluses, et tarifs applicables au-delà.');
        html += `<ul class="ec-rows ec-compact">${c.grille.map(g => row({
          title: esc(g.t),
          details: [c.inclus(g.id) ? `${ICO.check}Décomptée de vos heures incluses` : (g.m === 'devis' ? `${ICO.file}Chiffrée sur devis` : `${ICO.file}Hors formule, au tarif de la grille`)],
          side: `<span class="ec-amount">${c.inclus(g.id) ? '<small>Inclus</small>' : (g.m === 'devis' ? '<small>Sur devis</small>' : `${euro(g.p)} <small>HT / ${esc(g.u)}</small>`)}</span>`
        })).join('')}</ul>`;
        const autres = Object.keys(c.plans).filter(k => k !== a.plan);
        html += h2('Changer de formule', 'Annuel avec engagement de 12 mois et 10 % de remise, ou mensuel sans engagement.');
        html += `<div class="ec-grid">${autres.map(k => {
          const p = c.plans[k];
          return card({ title: esc(p.nom), price: `${euro(p.mois)} <small>HT / mois en annuel</small>`, details: [`${ICO.calendar}ou ${euro(p.mensuel)} HT / mois sans engagement`, `${ICO.clock}${p.h / 12} h incluses par mois`], note: esc(p.d), foot: c.isDir ? [btn('formule:' + k, 'Demander ce changement', 'ghost')] : [] });
        }).join('')}</div>`;
      } else {
        html += h2('Choisir une formule', 'Mensuel sans engagement, ou annuel avec 10 % de remise.');
        html += `<div class="ec-grid">${Object.keys(c.plans).map(k => {
          const p = c.plans[k];
          return card({ title: esc(p.nom), price: `${euro(p.mois)} <small>HT / mois en annuel</small>`, details: [`${ICO.calendar}ou ${euro(p.mensuel)} HT / mois sans engagement`, `${ICO.clock}${p.h / 12} h incluses par mois`], note: esc(p.d), foot: c.isDir ? [btn(`sub:${k}:annuel`, 'Souscrire (annuel, -10 %)'), btn(`sub:${k}:mensuel`, 'Souscrire (mensuel)', 'ghost')] : [] });
        }).join('')}</div>`;
      }
      if (d.demandes.length) {
        html += h2('Vos demandes') + `<ul class="ec-rows">${d.demandes.map(r => row({ title: esc(r.type.charAt(0).toUpperCase() + r.type.slice(1)), details: [`${ICO.calendar}${esc(dFull(r.date))}`, `${ICO.user}Par ${esc(r.par)}`], status: 'Enregistrée' })).join('')}</ul>`;
      }
      return html;
    },

    factures(c) {
      const all = c.data.factures.map(f => ({ ...f, st: facStatus(f) }));
      const open = all.filter(f => f.st !== 'Payée');
      const due = open.reduce((s, f) => s + f.m, 0);
      const late = open.filter(f => f.st === 'En retard');
      const next = [...open].sort((a, b) => a.x.localeCompare(b.x))[0];
      const year = iso(0).slice(0, 4);
      const paid = all.filter(f => f.st === 'Payée' && (f.e || '').startsWith(year)).reduce((s, f) => s + f.m, 0);
      const ff = c.filters.fact;
      const list = all.filter(f => ff === 'toutes' || (ff === 'a-regler' ? f.st !== 'Payée' : f.st === 'Payée'))
        .sort((a, b) => ff === 'reglees' ? b.e.localeCompare(a.e) : (RANK[tone(a.st)] - RANK[tone(b.st)] || a.x.localeCompare(b.x)));
      return `<div class="ec-summary">
<div class="ec-sum ${late.length ? 'al-late' : (due ? 'al-wait' : 'al-ok')}"><span class="ec-sum-l">Reste à régler</span><strong>${due ? euro(due) + ' <small>HT</small>' : 'Tout est réglé'}</strong><span class="ec-sum-i">${late.length ? `${late.length} facture${late.length > 1 ? 's' : ''} en retard` : (open.length ? `${open.length} facture${open.length > 1 ? 's' : ''} en attente` : 'Aucune facture en attente')}</span></div>
<div class="ec-sum"><span class="ec-sum-l">Prochaine échéance</span><strong>${next ? esc(dShort(next.x)) : '—'}</strong><span class="ec-sum-i">${next ? `${esc(next.r)} · ${euro(next.m)} HT` : 'Rien à payer'}</span></div>
<div class="ec-sum"><span class="ec-sum-l">Réglé en ${year}</span><strong>${euro(paid)} <small>HT</small></strong><span class="ec-sum-i">Virement à 30 jours fin de mois</span></div>
</div>
${pills('ff', ff, [['a-regler', `À régler (${open.length})`], ['reglees', 'Réglées'], ['toutes', 'Toutes']])}
<ul class="ec-rows">${list.map(f => row({
        title: `${esc(f.t)}`,
        details: [`${ICO.file}${esc(f.r)}`, `${ICO.calendar}Émise le ${esc(dFull(f.e))}`, `${ICO.clock}${f.st === 'Payée' ? 'Échéance du' : 'À régler avant le'} ${esc(dFull(f.x))}`],
        side: `<span class="ec-amount${f.st === 'En retard' ? ' late' : ''}">${euro(f.m)} <small>HT</small></span>`,
        status: f.st,
        actions: [btn(`pdf:facture:${f.id}:voir`, `${ICO.eye}Voir`, 'ghost'), btn(`pdf:facture:${f.id}:dl`, `${ICO.down}PDF`, 'ghost')]
      })).join('') || `<li>${empty(ff === 'a-regler' ? 'Aucune facture à régler : tout est à jour.' : 'Aucune facture dans cette catégorie.')}</li>`}</ul>`;
    },

    rapports(c) {
      const rf = c.filters.rap;
      const all = [...c.data.rapports].sort((a, b) => b.d.localeCompare(a.d));
      const unread = all.filter(r => !r.lu).length;
      const list = all.filter(r => rf === 'tous' || !r.lu);
      const avg = all.length ? all.reduce((s, r) => s + (r.sc || 0), 0) / all.length : 0;
      return `${h2('Comptes rendus d’intervention', `Un rapport est publié après chaque intervention.${all.length ? ` Indice de conformité moyen : ${avg.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %.` : ''} Ouvrir un rapport le marque comme lu.`)}
${pills('rf', rf, [['tous', 'Tous'], ['non-lus', `Non lus (${unread})`]])}
<ul class="ec-rows">${list.map(r => row({
        title: `${esc(r.t)} — ${esc(r.z)}`,
        details: [`${ICO.calendar}${esc(dFull(r.d))}`, r.a ? `${ICO.user}${esc(r.a)}` : '', r.sc ? `${ICO.star}Conformité ${String(r.sc).replace('.', ',')} %` : '', `${ICO.file}${esc(r.r)}`],
        note: esc(r.n),
        status: r.lu ? 'Consulté' : 'Nouveau',
        actions: [btn(`pdf:rapport:${r.id}:voir`, `${ICO.eye}Ouvrir`, r.lu ? 'ghost' : ''), btn(`pdf:rapport:${r.id}:dl`, `${ICO.down}PDF`, 'ghost'), btn('req:signalement', 'Signaler un point', 'ghost')]
      })).join('') || `<li>${empty(rf === 'non-lus' ? 'Tous vos rapports ont été lus.' : 'Aucun rapport pour le moment.')}</li>`}</ul>`;
    }
  };

  /* ---------- Documents PDF (jsPDF) ---------- */
  const SOCIETE = ['JADE CLEAN SAS', 'La Tourelle - Bât A, 95 avenue Pierre Brossolette', '13400 Aubagne', 'SIRET 833 021 140 00029', 'info@jadeclean.net · +33 6 89 96 78 21'];
  const pdfEuro = n => Number(n).toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/[\u202f\u00a0]/g, ' ') + ' €';
  const clean = s => String(s ?? '').replace(/[\u202f\u00a0]/g, ' ');

  function pdfBase(title, ref) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF({ unit: 'mm', format: 'a4' });
    doc.setFillColor(28, 18, 25);
    doc.rect(0, 0, 210, 34, 'F');
    doc.setTextColor(245, 239, 230);
    doc.setFont('times', 'normal');
    doc.setFontSize(22);
    doc.text('JADE', 18, 17);
    doc.setTextColor(200, 113, 126);
    doc.setFont('times', 'italic');
    doc.text('clean', 18, 26);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(200, 190, 195);
    SOCIETE.forEach((l, i) => doc.text(clean(l), 192, 10 + i * 4.2, { align: 'right' }));
    doc.setTextColor(28, 18, 25);
    doc.setFont('times', 'normal');
    doc.setFontSize(20);
    doc.text(clean(title), 18, 50);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(107, 36, 51);
    doc.text(clean(ref), 18, 57);
    return doc;
  }

  function block(doc, y, label, lines) {
    doc.setFontSize(7.5);
    doc.setTextColor(158, 51, 70);
    doc.text(clean(label).toUpperCase(), 18, y);
    doc.setFontSize(10);
    doc.setTextColor(40, 30, 38);
    lines.forEach((l, i) => doc.text(clean(l), 18, y + 6 + i * 5.2));
    return y + 6 + lines.length * 5.2 + 4;
  }

  function table(doc, y, head, rows, widths) {
    const x0 = 18;
    doc.setFillColor(243, 236, 238);
    doc.rect(x0, y - 5, 174, 8, 'F');
    doc.setFontSize(8);
    doc.setTextColor(107, 36, 51);
    let x = x0 + 3;
    head.forEach((h, i) => { doc.text(clean(h), i === head.length - 1 ? x0 + 171 : x, y, i === head.length - 1 ? { align: 'right' } : undefined); x += widths[i]; });
    doc.setFontSize(9.5);
    doc.setTextColor(40, 30, 38);
    y += 9;
    rows.forEach(r => {
      x = x0 + 3;
      let h = 1;
      r.forEach((cell, i) => {
        if (i === r.length - 1) { doc.text(clean(cell), x0 + 171, y, { align: 'right' }); return; }
        const t = doc.splitTextToSize(clean(cell), widths[i] - 4);
        doc.text(t, x, y);
        h = Math.max(h, t.length);
        x += widths[i];
      });
      y += h * 5 + 2.5;
      doc.setDrawColor(228, 218, 222);
      doc.line(x0, y - 4, x0 + 174, y - 4);
    });
    return y + 2;
  }

  function footer(doc, text) {
    doc.setFontSize(7.5);
    doc.setTextColor(120, 110, 118);
    doc.splitTextToSize(clean(text), 174).forEach((l, i) => doc.text(l, 18, 276 + i * 3.8));
    doc.setDrawColor(200, 113, 126);
    doc.line(18, 270, 192, 270);
  }

  const CONTROLES = {
    'Remise à blanc': [['Chambres et salles de bain', 'Nettoyage complet réalisé'], ['Literie et linge', 'Changés et dressés'], ['Contrôle final', 'Validé par la gouvernante']],
    'Nettoyage des vitres': [['Vitres intérieures', 'Sans traces'], ['Vitres extérieures', 'Sans traces'], ['Cadres et joints', 'Nettoyés']],
    'Lustrage des marbres': [['Préparation des sols', 'Dépoussiérage et décapage'], ['Cristallisation', 'Réalisée'], ['Brillance finale', 'Contrôlée']],
    'Remise en état après événement': [['Sols et moquettes', 'Aspirés et détachés'], ['Mobilier et surfaces', 'Nettoyés et désinfectés'], ['Vestiaires et sanitaires', 'Remis en état']],
    autre: [['Propreté des surfaces', 'Conforme aux standards'], ['Sanitaires', 'Désinfection effectuée'], ['Contrôle final', 'Validé']]
  };

  const DOCS = {
    contrat(c) {
      const a = c.data.abonnement, pl = c.plans[a.plan], annuel = a.mode !== 'mensuel';
      const doc = pdfBase('Contrat d’abonnement', `${a.ref || 'CTR'} · Forfait ${pl.nom} ${annuel ? 'annuel' : 'mensuel'}`);
      let y = block(doc, 70, 'Client', [c.client.nom, c.client.adresse || '', c.client.email || ''].filter(Boolean));
      y = block(doc, y, 'Durée', annuel ? [`Du ${dFull(a.debut)} au ${dFull(a.fin)} (engagement de 12 mois).`, 'Reconduction tacite par périodes de 12 mois, résiliation avec un préavis de 3 mois.'] : [`Depuis le ${dFull(a.debut)}, sans engagement, résiliable chaque mois.`]);
      y = table(doc, y + 2, ['Désignation', 'Volume', 'Montant HT'], [
        [`Forfait ${pl.nom} — ${pl.d}`, `${pl.h / 12} h / mois`, `${pdfEuro(annuel ? pl.mois : pl.mensuel)} / mois`],
        ...c.grille.map(g => [g.t, c.inclus(g.id) ? 'Inclus' : (g.m === 'devis' ? 'Sur devis' : `${g.p} € HT / ${g.u}`), c.inclus(g.id) ? 'Inclus' : 'Hors forfait'])
      ], [110, 40, 24]);
      y = block(doc, y + 4, 'Conditions', [
        annuel ? `Montant annuel : ${pdfEuro(pl.mois * 12)} HT, facturé chaque mois (${pdfEuro(pl.mois)} HT).` : `Montant mensuel : ${pdfEuro(pl.mensuel)} HT.`,
        'Paiement par virement à 30 jours fin de mois à compter de la date de facture.',
        'Heures non consommées non reportables d’une année sur l’autre.'
      ]);
      doc.setFontSize(9);
      doc.setTextColor(40, 30, 38);
      doc.text('Pour Jade Clean', 18, y + 12);
      doc.text(clean(`Pour ${c.client.nom}`), 120, y + 12);
      doc.setDrawColor(190, 180, 186);
      doc.rect(18, y + 15, 70, 24);
      doc.rect(120, y + 15, 72, 24);
      footer(doc, 'Contrat soumis aux Conditions Générales de Vente de Jade Clean, disponibles sur le site. Document généré depuis l’espace client.');
      return { doc, name: `Contrat-${a.ref || 'abonnement'}.pdf` };
    },
    facture(c, id) {
      const f = c.data.factures.find(x => String(x.id) === String(id));
      if (!f) return null;
      const st = facStatus(f);
      const doc = pdfBase('Facture', `${f.r} · émise le ${dFull(f.e)}`);
      let y = block(doc, 70, 'Facturé à', [c.client.nom, c.client.adresse || '', c.client.email || ''].filter(Boolean));
      y = table(doc, y + 2, ['Désignation', 'Quantité', 'Montant HT'], [[f.t, '1', pdfEuro(f.m)]], [110, 40, 24]);
      const tva = f.m * 0.2;
      doc.setFontSize(10);
      [['Total HT', pdfEuro(f.m)], ['TVA 20 %', pdfEuro(tva)], ['Total TTC', pdfEuro(f.m + tva)]].forEach(([l, v], i) => {
        doc.setFont('helvetica', i === 2 ? 'bold' : 'normal');
        doc.text(l, 140, y + 4 + i * 6.5);
        doc.text(v, 192, y + 4 + i * 6.5, { align: 'right' });
      });
      doc.setFont('helvetica', 'normal');
      y = block(doc, y + 30, 'Règlement', [
        `Échéance : ${dFull(f.x)} (30 jours fin de mois).`,
        st === 'Payée' ? 'Statut : réglée. Merci pour votre paiement.' : `Statut : ${st.toLowerCase()}. Règlement par virement bancaire.`,
        'Pénalités de retard : 3 fois le taux d’intérêt légal, indemnité forfaitaire de 40 €.'
      ]);
      footer(doc, 'Jade Clean SAS · SIRET 833 021 140 00029 · Facture générée depuis l’espace client.');
      return { doc, name: `Facture-${f.r}.pdf` };
    },
    devis(c, id) {
      const q = c.data.devis.find(x => String(x.id) === String(id));
      if (!q) return null;
      const doc = pdfBase('Devis', `${q.r} · émis le ${dFull(q.e)}`);
      let y = block(doc, 70, 'Client', [c.client.nom, c.client.email || ''].filter(Boolean));
      y = table(doc, y + 2, ['Désignation', 'Lieu', 'Montant HT'], [[q.t, q.z, pdfEuro(q.p)]], [90, 60, 24]);
      y = block(doc, y + 4, 'Détail', doc.splitTextToSize(clean(q.n), 170));
      y = block(doc, y, 'Validité', [`Proposition valable jusqu’au ${dFull(q.x)}.`, `Statut : ${devStatus(q)}.`]);
      footer(doc, 'Devis gratuit. Prestation réalisée selon les Conditions Générales de Vente de Jade Clean.');
      return { doc, name: `Devis-${q.r}.pdf` };
    },
    rapport(c, id) {
      const r = c.data.rapports.find(x => String(x.id) === String(id));
      if (!r) return null;
      const doc = pdfBase('Rapport d’intervention', `${r.r} · ${dFull(r.d)}`);
      let y = block(doc, 70, 'Intervention', [`${r.t} — ${r.z}`, c.client.nom, r.a ? `Intervenant : ${r.a}` : ''].filter(Boolean));
      const points = CONTROLES[r.t] || CONTROLES.autre;
      y = table(doc, y + 2, ['Point de contrôle', 'Observation', 'Résultat'], points.map(([pt, obs]) => [pt, obs, 'OK']), [80, 70, 24]);
      y = block(doc, y + 4, 'Observations', doc.splitTextToSize(clean(r.n), 170));
      if (r.sc) y = block(doc, y, 'Indice de conformité', [`${String(r.sc).replace('.', ',')} %`]);
      footer(doc, 'Rapport établi par l’équipe Jade Clean après contrôle qualité. Pour signaler un point, utilisez votre espace client.');
      return { doc, name: `Rapport-${r.r}.pdf` };
    }
  };

  function openPdf(type, id, mode, c) {
    if (!window.jspdf) {
      c.toast('Le PDF ne peut pas être généré : le module PDF ne s’est pas chargé. Vérifiez votre connexion.');
      return false;
    }
    const out = DOCS[type] && DOCS[type](c, id);
    if (!out) return false;
    if (mode === 'dl') {
      out.doc.save(out.name);
    } else {
      const win = window.open(out.doc.output('bloburl'), '_blank');
      if (!win) out.doc.save(out.name);
    }
    return true;
  }

  window.ECVues = { views, openPdf, tone, devStatus, facStatus, moisEngagement, ICO };
})();
