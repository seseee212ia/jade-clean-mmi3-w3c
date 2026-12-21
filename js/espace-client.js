const DONNEES_DEFAUT = [
  {
    id: 1,
    client: "Hôtel Le Prestige",
    service: "Nettoyage quotidien",
    date: dateDans(0),
    slot: "Matin (7h - 12h)",
    rooms: "14 chambres, étage 3",
    status: "en_cours",
    agent: "Élodie T."
  },
  {
    id: 2,
    client: "Hôtel Le Prestige",
    service: "Remise à blanc",
    date: dateDans(2),
    slot: "Après-midi (12h - 18h)",
    rooms: "Suite Royale",
    status: "planifiee",
    agent: "Sarah M. (Gouvernante)"
  },
  {
    id: 3,
    client: "Hôtel Le Prestige",
    service: "Entretien des parties communes",
    date: dateDans(3),
    slot: "Matin (7h - 12h)",
    rooms: "Lobby, salons & escalier d'honneur",
    status: "planifiee",
    agent: "Karim B."
  },
  {
    id: 4,
    client: "Hôtel Le Prestige",
    service: "Nettoyage quotidien",
    date: dateDans(5),
    slot: "Matin (7h - 12h)",
    rooms: "20 chambres, étages 1 & 2",
    status: "planifiee",
    agent: "Élodie T."
  },
  {
    id: 5,
    client: "Hôtel Le Prestige",
    service: "Lustrage des marbres",
    date: dateDans(7),
    slot: "Après-midi (12h - 18h)",
    rooms: "Spa & réception",
    status: "planifiee",
    agent: "Lucas D."
  },
  {
    id: 6,
    client: "Hôtel Le Prestige",
    service: "Traitement des textiles",
    date: dateDans(9),
    slot: "Matin (7h - 12h)",
    rooms: "Linge de suite & rideaux",
    status: "demandee",
    agent: "Non assigné"
  },
  {
    id: 7,
    client: "Hôtel Le Prestige",
    service: "Nettoyage des vitres",
    date: dateDans(-5),
    slot: "Matin (7h - 12h)",
    rooms: "Baies vitrées Lobby & RDC",
    status: "terminee",
    agent: "Karim B."
  },
  {
    id: 8,
    client: "Hôtel Le Prestige",
    service: "Entretien sanitaire",
    date: dateDans(-10),
    slot: "Matin (7h - 12h)",
    rooms: "Sanitaires communs",
    status: "terminee",
    agent: "Lucas D."
  }
];

function dateDans(jours) {
  const d = new Date();
  d.setDate(d.getDate() + jours);
  return d.toISOString().split('T')[0];
}

/* Abonnement commencé il y a deux mois : on est au mois 3/12 de l'engagement */
const DEBUT_ABONNEMENT = dateDans(-62);
function moisEngagement(debut) {
  const a = new Date(debut + 'T12:00:00'), b = new Date();
  const n = (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth() + (b.getDate() >= a.getDate() ? 1 : 0);
  return Math.max(1, Math.min(12, n));
}

/* Paiement à 30 jours fin de mois (CGV, article 4) */
function echeanceCGV(emis) {
  const d = new Date(emis + 'T12:00:00');
  d.setDate(d.getDate() + 30);
  const fin = new Date(d.getFullYear(), d.getMonth() + 1, 0, 12);
  return fin.toISOString().split('T')[0];
}

const DEVIS_DEFAUT = [
  {
    id: "DEV-2026-042",
    titre: "Passage à l'abonnement annuel Prestige",
    montant: 2690,
    periode: "HT / mois · engagement 12 mois",
    emis: dateDans(-6),
    echeance: dateDans(24),
    resume: "Signature + vitrerie, astreinte urgence 24h/24 et reporting mensuel. 90 h d'intervention incluses par mois.",
    statut: "a_valider"
  },
  {
    id: "DEV-2026-045",
    titre: "Remise en état après événement — salons de réception",
    montant: 1240,
    periode: "HT · prestation ponctuelle",
    emis: dateDans(-2),
    echeance: dateDans(28),
    resume: "Prestation hors forfait : nettoyage complet des salons après une soirée privée, lustrage des marbres et contrôle qualité.",
    statut: "a_valider"
  },
  {
    id: "DEV-2026-031",
    titre: "Traitement des textiles — rideaux du lobby",
    montant: 640,
    periode: "HT · prestation ponctuelle",
    emis: dateDans(-40),
    echeance: dateDans(-10),
    resume: "Nettoyage vapeur et défroissage sur place.",
    statut: "valide"
  }
];

const FACTURES_DEFAUT = [
  {
    id: "FAC-2026-104",
    titre: `Abonnement Signature annuel — échéance du mois (mois ${moisEngagement(DEBUT_ABONNEMENT)}/12)`,
    montant: 1700,
    emis: dateDans(-3),
    echeance: echeanceCGV(dateDans(-3)),
    statut: "a_regler"
  },
  {
    id: "FAC-2026-102",
    titre: `Abonnement Signature annuel — échéance du mois (mois ${moisEngagement(DEBUT_ABONNEMENT) - 1}/12)`,
    montant: 1700,
    emis: dateDans(-33),
    echeance: echeanceCGV(dateDans(-33)),
    statut: "reglee"
  },
  {
    id: "FAC-2026-097",
    titre: "Remise en état après événement — salle de bal",
    montant: 1180,
    emis: dateDans(-60),
    echeance: echeanceCGV(dateDans(-60)),
    statut: "a_regler"
  }
];

const RAPPORTS_DEFAUT = [
  {
    id: "RAP-2026-089",
    titre: "Audit qualité mensuel — chambres & suites",
    score: "98,5 %",
    emis: dateDans(-6),
    resume: "Contrôle effectué sur 24 chambres et 3 suites. Dressage du linge, désinfection des sanitaires et dépoussiérage conformes aux standards.",
    statut: "non_lu"
  },
  {
    id: "RAP-2026-074",
    titre: "Rapport de remise à blanc — Suite Royale",
    score: "99,2 %",
    emis: dateDans(-30),
    resume: "Intervention complète après départ : lustrage des marbres, traitement vapeur des rideaux et contrôle qualité certifié.",
    statut: "lu"
  }
];

/* Abonnement du client : mois = annuel (engagement 12 mois), mensuel = sans engagement */
const FORMULES = {
  Essentiel: { mois: 890, mensuel: 990, heures: 30, resume: "Parties communes, couloirs et sanitaires, contrôle qualité mensuel." },
  Signature: { mois: 1700, mensuel: 1890, heures: 60, resume: "Essentiel + remises à blanc après départ, textiles délicats, interlocuteur dédié." },
  Prestige: { mois: 2690, mensuel: 2990, heures: 90, resume: "Signature + vitrerie, astreinte urgence 24h/24 et reporting mensuel." }
};
const ABONNEMENT = { ref: "CTR-2026-008", formule: "Signature", mode: "annuel", debut: DEBUT_ABONNEMENT, fin: dateDans(302), heuresUtilisees: 130 };

/* Couleur par statut : rouge = en retard, orange = en attente, vert = terminé/payé, bleu-gris = planifié/en cours */
const STATUTS = {
  en_retard: { label: 'En retard', ton: 'late' },
  a_regler: { label: 'En attente', ton: 'wait' },
  a_valider: { label: 'À valider', ton: 'wait' },
  demandee: { label: 'En attente', ton: 'wait' },
  non_lu: { label: 'Nouveau', ton: 'wait' },
  planifiee: { label: 'Planifiée', ton: 'plan' },
  en_cours: { label: 'En cours', ton: 'plan' },
  reglee: { label: 'Payée', ton: 'ok' },
  valide: { label: 'Accepté', ton: 'ok' },
  terminee: { label: 'Terminée', ton: 'ok' },
  lu: { label: 'Consulté', ton: 'off' },
  expire: { label: 'Expiré', ton: 'off' },
  annulee: { label: 'Annulée', ton: 'off' }
};
const ORDRE = { late: 0, wait: 1, plan: 2, ok: 3, off: 4 };

const euro = n => Number(n).toLocaleString('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const dateLongue = iso => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).replace(/^1 /, '1er ');
const ton = statut => (STATUTS[statut] || { ton: 'off' }).ton;
const parUrgence = (a, b) => ORDRE[ton(a.statut)] - ORDRE[ton(b.statut)];
const badge = statut => {
  const info = STATUTS[statut] || { label: statut, ton: 'off' };
  return `<span class="statut st-${info.ton}">${info.label}</span>`;
};
const vide = texte => `<p class="vide">${texte}</p>`;
const grille = cartes => `<div class="row row-cols-1 row-cols-md-2 g-3">${cartes.map(c => `<div class="col">${c}</div>`).join('')}</div>`;

function chargerListe(cle, defaut) {
  const stock = localStorage.getItem(cle);
  if (stock) {
    try {
      const donnees = JSON.parse(stock);
      if (Array.isArray(donnees) && donnees.length > 0) {
        return donnees;
      }
    } catch (e) {}
  }
  localStorage.setItem(cle, JSON.stringify(defaut));
  return JSON.parse(JSON.stringify(defaut));
}

function enregistrerListe(cle, liste) {
  localStorage.setItem(cle, JSON.stringify(liste));
}

const chargerPrestations = () => chargerListe('jadeInterventionsV3', DONNEES_DEFAUT);
const enregistrerPrestations = liste => enregistrerListe('jadeInterventionsV3', liste);

/* Statut calculé : une facture non réglée après l'échéance passe en retard, un devis non validé expire */
const chargerFactures = () => chargerListe('jadeClientFacturesV5', FACTURES_DEFAUT)
  .map(f => ({ ...f, statut: f.statut === 'a_regler' && f.echeance < dateDans(0) ? 'en_retard' : f.statut }));
const chargerDevis = () => chargerListe('jadeClientDevisV4', DEVIS_DEFAUT)
  .map(d => ({ ...d, statut: d.statut === 'a_valider' && d.echeance < dateDans(0) ? 'expire' : d.statut }));
const chargerRapports = () => chargerListe('jadeClientRapportsV3', RAPPORTS_DEFAUT);

function majStatut(cle, defaut, id, statut) {
  enregistrerListe(cle, chargerListe(cle, defaut).map(x => x.id === id ? { ...x, statut } : x));
}

document.addEventListener('DOMContentLoaded', () => {
  verifierConnexion();
  initialiserFiltres();
  initialiserActions();
  toutAfficher();
  initialiserFormulaireDemande();
});

function verifierConnexion() {
  const nom = (typeof lireDonneeSession === 'function') ? lireDonneeSession('jadeUserName') : localStorage.getItem('jadeUserName');
  const infoEl = document.getElementById('infoUtilisateur');
  if (infoEl) infoEl.textContent = `Connecté · ${nom || 'Hôtel Le Prestige'} (Directeur)`;
}

function ouvrirOnglet(nom) {
  const bouton = document.getElementById(`btn-${nom}`);
  if (bouton) bootstrap.Tab.getOrCreateInstance(bouton).show();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* Un seul écouteur pour les boutons générés (ouvrir un onglet, valider, régler, lire) */
function initialiserActions() {
  document.querySelector('.page-client').addEventListener('click', e => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const [action, id] = el.dataset.action.split(':');
    if (action === 'onglet') return ouvrirOnglet(id);
    if (action === 'valider') {
      majStatut('jadeClientDevisV4', DEVIS_DEFAUT, id, 'valide');
      afficherNotification(`Le devis ${id} a été accepté.`);
    } else if (action === 'regler') {
      majStatut('jadeClientFacturesV5', FACTURES_DEFAUT, id, 'reglee');
      afficherNotification(`La facture ${id} a été marquée comme réglée.`);
    } else if (action === 'lire') {
      majStatut('jadeClientRapportsV3', RAPPORTS_DEFAUT, id, 'lu');
      afficherNotification(`Le rapport ${id} a été marqué comme consulté.`);
    } else if (action === 'formule') {
      afficherNotification(`Votre demande de changement vers la formule ${id} a été transmise.`);
      return;
    }
    toutAfficher();
  });
}

function toutAfficher() {
  afficherApercu();
  afficherPrestations();
  afficherDevis();
  afficherContrats();
  afficherFactures();
  afficherRapports();
}

function carte({ ton: t = 'off', tag = '', titre, statut = '', prix = '', details = [], extra = '', note = '', actions = '' }) {
  return `
    <article class="carte-espace carte-client ton-${t}">
      <div class="d-flex justify-content-between align-items-start gap-3 entete-carte">
        <div class="flex-grow-1">
          ${tag ? `<span class="client-nom">${tag}</span>` : ''}
          <h3 class="titre-carte">${titre}</h3>
        </div>
        ${statut ? `<div class="flex-shrink-0">${badge(statut)}</div>` : ''}
      </div>
      ${prix ? `<p class="prix-client">${prix}</p>` : ''}
      ${extra}
      ${details.length ? `<div class="infos">${details.map(d => `<span>${d}</span>`).join('')}</div>` : ''}
      ${note ? `<div class="note">${note}</div>` : ''}
      ${actions ? `<div class="actions justify-content-end flex-wrap mt-3">${actions}</div>` : ''}
    </article>`;
}

function carteIntervention(i) {
  return carte({
    ton: ton(i.status),
    tag: dateLongue(i.date),
    titre: i.service,
    statut: i.status,
    details: [
      i.slot ? `<i class="bi bi-clock"></i> ${i.slot}` : '',
      i.rooms ? `<i class="bi bi-door-open"></i> ${i.rooms}` : '',
      i.agent ? `<i class="bi bi-person-check"></i> ${i.agent}` : ''
    ].filter(Boolean)
  });
}

function afficherApercu() {
  const prestations = chargerPrestations();
  const devis = chargerDevis(), factures = chargerFactures(), rapports = chargerRapports();
  const nb = {
    venir: prestations.filter(i => ['planifiee', 'en_cours'].includes(i.status)).length,
    devis: devis.filter(d => d.statut === 'a_valider').length,
    retard: factures.filter(f => f.statut === 'en_retard').length,
    regler: factures.filter(f => f.statut === 'a_regler').length,
    rapports: rapports.filter(r => r.statut === 'non_lu').length
  };
  const factOuvertes = nb.retard + nb.regler;

  const kpi = [
    [nb.venir, 'Interventions à venir', 'prestations'],
    [nb.devis, 'Devis à valider', 'devis'],
    [factOuvertes, 'Factures à régler', 'factures'],
    [nb.rapports, 'Rapports non lus', 'rapports']
  ];
  document.getElementById('indicateurs').innerHTML = kpi.map(([n, libelle, onglet]) => `
    <div class="col-6 col-lg-3">
      <button type="button" class="carte-espace indicateur" data-action="onglet:${onglet}">
        <div class="chiffre">${n}</div>
        <div class="libelle">${libelle}</div>
      </button>
    </div>`).join('');

  const f = FORMULES[ABONNEMENT.formule], annuel = ABONNEMENT.mode === 'annuel';
  document.getElementById('resumeFormule').innerHTML = `
    <h2 class="titre-carte">Votre formule</h2>
    <p class="texte-carte">${annuel ? `Abonnement annuel, mois ${moisEngagement(ABONNEMENT.debut)}/12 de l'engagement` : 'Abonnement mensuel, sans engagement'}.</p>
    <p class="prix-client">${ABONNEMENT.formule} · ${euro(annuel ? f.mois : f.mensuel)} <small>HT / mois</small></p>
    <div class="barre mb-2"><span style="width:${Math.min(100, Math.round(ABONNEMENT.heuresUtilisees / (f.heures * 12) * 100))}%"></span></div>
    <p class="texte-carte">${ABONNEMENT.heuresUtilisees} h utilisées sur ${f.heures * 12} h incluses par an.</p>
    <button type="button" class="bouton-principal mt-2" data-action="onglet:contrats">Voir le contrat</button>`;

  const prochaines = prestations.filter(i => ['en_cours', 'planifiee'].includes(i.status))
    .sort((a, b) => a.date.localeCompare(b.date)).slice(0, 4);
  const jourCourt = iso => new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ 1 /, ' 1er ');
  document.getElementById('listeProchaines').innerHTML = prochaines.length
    ? `<ul class="fil-interventions">${prochaines.map(i => `<li><strong>${i.service} — ${i.rooms}</strong><span>${jourCourt(i.date)}</span></li>`).join('')}</ul>`
    : vide('Aucune intervention programmée pour le moment.');

  const majBadge = (id, n, t) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = n;
    el.className = `badge-onglet${n ? '' : ' d-none'}`;
  };
  majBadge('badgeDevis', nb.devis, 'wait');
  majBadge('badgeFactures', factOuvertes, nb.retard ? 'late' : 'wait');
  majBadge('badgeRapports', nb.rapports, 'wait');
}

let filtrePrestations = 'a_venir';
function initialiserFiltres() {
  document.getElementById('filtresPrestations').addEventListener('click', e => {
    const btn = e.target.closest('[data-filtre]');
    if (!btn) return;
    filtrePrestations = btn.dataset.filtre;
    btn.parentElement.querySelectorAll('.toggle-btn').forEach(b => b.classList.toggle('active', b === btn));
    afficherPrestations();
  });
}

function afficherPrestations() {
  const groupes = { a_venir: ['demandee', 'planifiee'], en_cours: ['en_cours'], passees: ['terminee', 'annulee'] };
  const liste = chargerPrestations().filter(i => groupes[filtrePrestations].includes(i.status))
    .sort((a, b) => filtrePrestations === 'passees' ? b.date.localeCompare(a.date) : a.date.localeCompare(b.date));
  document.getElementById('listeHistorique').innerHTML = liste.length
    ? grille(liste.map(carteIntervention))
    : vide('Aucune prestation dans cette catégorie.');
}

function afficherDevis() {
  const liste = chargerDevis().sort(parUrgence);
  document.getElementById('listeDevis').innerHTML = liste.length ? grille(liste.map(d => carte({
    ton: ton(d.statut),
    tag: `${d.id} · émis le ${dateLongue(d.emis)}`,
    titre: d.titre,
    statut: d.statut,
    prix: `${euro(d.montant)} <small>${d.periode}</small>`,
    details: [`<i class="bi bi-calendar3"></i> Valable jusqu'au ${dateLongue(d.echeance)}`],
    note: d.resume,
    actions: d.statut === 'a_valider' ? `<button type="button" class="bouton-principal" data-action="valider:${d.id}">Accepter le devis</button>` : ''
  }))) : vide('Aucun devis pour le moment.');
}

function afficherContrats() {
  const f = FORMULES[ABONNEMENT.formule];
  const annuel = ABONNEMENT.mode === 'annuel';
  const heuresAn = f.heures * 12;
  const pct = Math.min(100, Math.round(ABONNEMENT.heuresUtilisees / heuresAn * 100));
  document.getElementById('listeContrats').innerHTML = carte({
    ton: 'ok',
    tag: `${ABONNEMENT.ref} · ${annuel ? `abonnement annuel, mois ${moisEngagement(ABONNEMENT.debut)}/12 de l'engagement` : 'abonnement mensuel, sans engagement'}`,
    titre: `Forfait ${ABONNEMENT.formule}`,
    statut: 'valide',
    prix: `${euro(annuel ? f.mois : f.mensuel)} <small>HT / mois${annuel ? ` · soit ${euro(f.mois * 12)} HT / an` : ''}</small>`,
    extra: `<div class="barre mb-2"><span style="width:${pct}%"></span></div>`,
    details: [
      `${ABONNEMENT.heuresUtilisees} h utilisées sur ${heuresAn} h incluses par an`,
      `<i class="bi bi-calendar3"></i> Du ${dateLongue(ABONNEMENT.debut)} au ${dateLongue(ABONNEMENT.fin)}, reconduit automatiquement (préavis de 3 mois)`
    ],
    note: f.resume
  }).replace('>Accepté<', '>Actif<');

  document.getElementById('listeFormules').innerHTML = Object.entries(FORMULES).map(([nom, x]) => `
    <div class="col-md-4">
      <div class="carte-espace h-100 formule${nom === ABONNEMENT.formule ? ' actuelle' : ''}">
        <span class="client-nom">${nom === ABONNEMENT.formule ? 'Votre formule' : `${x.heures} h incluses / mois`}</span>
        <h3 class="titre-carte">${nom}</h3>
        <p class="prix-client mb-0">${euro(x.mois)} <small>HT / mois en annuel</small></p>
        <p class="texte-carte mt-1">ou ${euro(x.mensuel)} HT / mois sans engagement</p>
        <p class="texte-carte">${x.resume}</p>
        ${nom === ABONNEMENT.formule ? '' : `<button type="button" class="bouton-secondaire mt-2" data-action="formule:${nom}">Demander ce changement</button>`}
      </div>
    </div>`).join('');
}

function afficherFactures() {
  const liste = chargerFactures().sort(parUrgence);
  const ouvertes = liste.filter(f => f.statut !== 'reglee');
  const retard = ouvertes.filter(f => f.statut === 'en_retard');
  const total = ouvertes.reduce((s, f) => s + f.montant, 0);
  const t = retard.length ? 'late' : (ouvertes.length ? 'wait' : 'ok');
  document.getElementById('resteARegler').innerHTML = `
    <div class="reste-a-regler al-${t}">
      <div>
        <span class="label-reste">${total ? 'Montant restant à régler' : 'Situation'}</span>
        <strong>${total ? euro(total) + ' HT' : 'Tout est réglé'}</strong>
      </div>
      ${total ? `<span class="info-reste">${retard.length ? `${retard.length} facture${retard.length > 1 ? 's' : ''} en retard` : `${ouvertes.length} facture${ouvertes.length > 1 ? 's' : ''} en attente`}</span>` : ''}
    </div>`;
  document.getElementById('listeFactures').innerHTML = liste.length ? grille(liste.map(f => carte({
    ton: ton(f.statut),
    tag: f.id,
    titre: f.titre,
    statut: f.statut,
    prix: `${euro(f.montant)} <small>HT</small>`,
    details: [`<i class="bi bi-calendar3"></i> Émise le ${dateLongue(f.emis)} · échéance le ${dateLongue(f.echeance)}`],
    actions: f.statut === 'reglee' ? '' : `<button type="button" class="bouton-principal" data-action="regler:${f.id}">Régler la facture</button>`
  }))) : vide('Aucune facture pour le moment.');
}

function afficherRapports() {
  const liste = chargerRapports().sort(parUrgence);
  document.getElementById('listeRapports').innerHTML = liste.length ? grille(liste.map(r => carte({
    ton: ton(r.statut),
    tag: `${r.id} · ${dateLongue(r.emis)}`,
    titre: r.titre,
    statut: r.statut,
    prix: `${r.score} <small>indice de conformité</small>`,
    note: r.resume,
    actions: r.statut === 'non_lu' ? `<button type="button" class="bouton-secondaire" data-action="lire:${r.id}">Marquer comme consulté</button>` : ''
  }))) : vide('Aucun rapport pour le moment.');
}

function initialiserFormulaireDemande() {
  const formulaire = document.getElementById('formDemande');
  if (!formulaire) return;

  const dateInput = document.getElementById('demandeDate');
  if (dateInput) {
    const aujourdhui = dateDans(0);
    dateInput.value = aujourdhui;
    dateInput.min = aujourdhui;
  }

  formulaire.addEventListener('submit', (e) => {
    e.preventDefault();
    const service = document.getElementById('demandePrestation').value;
    const date = document.getElementById('demandeDate').value;
    const slot = document.getElementById('demandeCreneau').value;
    const rooms = document.getElementById('demandeZones').value;
    const notes = document.getElementById('demandeNotes')?.value || '';

    const nouvelleIntervention = {
      id: Date.now(),
      client: "Hôtel Le Prestige",
      service,
      date,
      slot,
      rooms,
      notes,
      agent: "Non assigné",
      status: "demandee"
    };

    const liste = chargerPrestations();
    liste.unshift(nouvelleIntervention);
    enregistrerPrestations(liste);

    const modalEl = document.getElementById('modalDemande');
    const modal = bootstrap.Modal.getInstance(modalEl);
    if (modal) modal.hide();

    toutAfficher();

    formulaire.reset();
    afficherNotification("Votre demande d'intervention a été transmise.");
  });
}

function afficherNotification(message) {
  let toast = document.getElementById('toastNotification');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toastNotification';
    toast.className = 'notification-toast';
    document.body.appendChild(toast);
  }

  toast.innerHTML = `<i class="bi bi-check2 text-jade-rose fs-5"></i> <span>${message}</span>`;
  toast.style.display = 'flex';
  toast.style.opacity = '1';

  setTimeout(() => {
    toast.style.opacity = '0';
    setTimeout(() => { toast.style.display = 'none'; }, 300);
  }, 3500);
}
