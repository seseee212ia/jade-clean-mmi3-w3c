/* Espace client : données de démonstration identiques à la version W3C, rendu via espace-client-vues.js */
const pad = n => String(n).padStart(2, '0');
const toISO = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
function dateDans(jours) {
  const d = new Date();
  d.setDate(d.getDate() + jours);
  return toISO(d);
}
function echeanceCGV(emis) {
  const d = new Date(emis + 'T12:00:00');
  d.setDate(d.getDate() + 30);
  return toISO(new Date(d.getFullYear(), d.getMonth() + 1, 0, 12));
}
function finEngagement(debut) {
  const d = new Date(debut + 'T12:00:00');
  d.setFullYear(d.getFullYear() + 1);
  d.setDate(d.getDate() - 1);
  return toISO(d);
}

const CLE_DONNEES = 'jadeClientDataV6';
const DEBUT_ABONNEMENT = dateDans(-62);
const echeanceAbonnement = mois => `Abonnement Prestige annuel — échéance du mois (mois ${mois}/12)`;

function donneesDemo() {
  const iso = dateDans;
  const mois = ECVues.moisEngagement(DEBUT_ABONNEMENT);
  return {
    seq: 200,
    prestations: [
      { id: 1, t: 'Nettoyage quotidien', d: iso(3), h: 'Matin (7h - 12h)', z: 'Étages 1 à 4', s: 'Planifiée', qte: '24 heures', price: 0, hrs: 24, a: 'Élodie T.' },
      { id: 2, t: 'Rangements', d: iso(4), h: 'Après-midi (12h - 18h)', z: 'Dressings, étage 5', s: 'Planifiée', qte: '6 heures', price: 0, hrs: 6, a: 'Karim B.' },
      { id: 3, t: 'Remise à blanc', d: iso(7), h: 'Matin (7h - 12h)', z: '24 chambres, étage 2', s: 'Planifiée', qte: '24 chambres', price: 0, hrs: 18, a: 'Sarah M. (gouvernante)' },
      { id: 4, t: 'Nettoyage des vitres', d: iso(11), h: 'Après-midi (12h - 18h)', z: 'Façade intérieure, patio', s: 'Planifiée', qte: '4 heures', price: 0, hrs: 4, a: 'Lucas D.' },
      { id: 5, t: 'Nettoyage quotidien', d: iso(0), h: 'Matin (7h - 12h)', z: 'Étages 1 à 4', s: 'En cours', qte: '24 heures', price: 0, hrs: 24, a: 'Élodie T.' },
      { id: 6, t: 'Traitement des textiles', d: iso(9), h: 'Matin (7h - 12h)', z: 'Rideaux et voilages', s: 'Planifiée', qte: '6 heures', price: 0, hrs: 6, a: 'Karim B.' },
      { id: 7, t: 'Remise à blanc', d: iso(-23), h: 'Matin (7h - 12h)', z: '20 chambres, étage 3', s: 'Terminée', qte: '20 chambres', price: 0, hrs: 15, a: 'Sarah M. (gouvernante)' },
      { id: 8, t: 'Nettoyage des vitres', d: iso(-19), h: 'Après-midi (12h - 18h)', z: 'Façade, patio', s: 'Terminée', qte: '3 heures', price: 0, hrs: 3, a: 'Lucas D.' },
      { id: 9, t: 'Lustrage des marbres', d: iso(-36), h: 'Nuit (22h - 6h)', z: 'Hall et spa', s: 'Terminée', qte: '180 m²', price: 640, a: 'Lucas D.' },
      { id: 10, t: 'Remise en état après événement', d: iso(-57), h: 'Nuit (22h - 6h)', z: 'Salle de bal', s: 'Terminée', price: 1180, a: 'Équipe de nuit (4 agents)' }
    ],
    devis: [
      { id: 11, r: 'DEV-2026-014', t: 'Remise en état après événement', z: 'salons de réception', p: 1240, e: iso(-19), x: iso(11), n: 'Prestation hors forfait. Proposition valable 30 jours, produits et matériel inclus.', s: 'À valider' },
      { id: 12, r: 'DEV-2026-018', t: 'Shampouinage des moquettes', z: 'couloirs des étages 1 à 3', p: 860, e: iso(-8), x: iso(22), n: 'Prestation hors forfait, réalisée de nuit pour ne pas gêner la clientèle.', s: 'À valider' },
      { id: 13, r: 'DEV-2026-009', t: 'Lustrage des marbres', z: 'hall et spa', p: 640, e: iso(-48), x: iso(-18), n: 'Cristallisation des sols en marbre sur 180 m², réalisée de nuit.', s: 'Accepté' },
      { id: 14, r: 'DEV-2026-006', t: 'Remise en état après événement', z: 'salle de bal', p: 1180, e: iso(-75), x: iso(-45), n: 'Nettoyage complet de la salle de bal et des vestiaires après la soirée de gala.', s: 'Accepté' }
    ],
    rapports: [
      { id: 21, r: 'RAP-2026-031', p: 7, t: 'Remise à blanc', z: '20 chambres, étage 3', d: iso(-23), a: 'Sarah M. (gouvernante)', sc: 97, n: '20 chambres traitées. Deux matelas signalés à remplacer.', lu: false },
      { id: 22, r: 'RAP-2026-034', p: 8, t: 'Nettoyage des vitres', z: 'Façade, patio', d: iso(-19), a: 'Lucas D.', sc: 99, n: 'Façade intérieure et patio. Aucune anomalie.', lu: true },
      { id: 23, r: 'RAP-2026-027', p: 9, t: 'Lustrage des marbres', z: 'Hall et spa', d: iso(-36), a: 'Lucas D.', sc: 98.5, n: 'Sols cristallisés sur 180 m². Brillance contrôlée et validée avec la gouvernante.', lu: true },
      { id: 24, r: 'RAP-2026-022', p: 10, t: 'Remise en état après événement', z: 'Salle de bal', d: iso(-57), a: 'Équipe de nuit (4 agents)', sc: 98, n: 'Salle de bal et vestiaires remis en état après la soirée. Une tache sur la moquette traitée, résultat validé.', lu: true }
    ],
    factures: [
      { id: 31, r: 'FAC-2026-041', t: echeanceAbonnement(mois), m: 2690, e: iso(-3), x: echeanceCGV(iso(-3)), s: 'En attente' },
      { id: 32, r: 'FAC-2026-036', t: echeanceAbonnement(mois - 1), m: 2690, e: iso(-33), x: echeanceCGV(iso(-33)), s: 'Payée' },
      { id: 33, r: 'FAC-2026-033', t: 'Remise en état après événement — salle de bal', m: 1180, e: iso(-55), x: echeanceCGV(iso(-55)), s: 'En attente' },
      { id: 34, r: 'FAC-2026-029', t: 'Lustrage des marbres — hall et spa', m: 640, e: iso(-34), x: echeanceCGV(iso(-34)), s: 'Payée' }
    ],
    abonnement: { ref: 'CTR-2026-008', plan: 'prestige', mode: 'annuel', debut: DEBUT_ABONNEMENT, fin: finEngagement(DEBUT_ABONNEMENT), used: 186 },
    demandes: []
  };
}

const GRILLE = [
  { id: 'quotidien', t: 'Nettoyage quotidien', m: 'grille', u: 'heure', p: 32 },
  { id: 'sanitaire', t: 'Entretien sanitaire', m: 'grille', u: 'heure', p: 34 },
  { id: 'blanc', t: 'Remise à blanc', m: 'grille', u: 'chambre', p: 38 },
  { id: 'rangements', t: 'Rangements', m: 'grille', u: 'heure', p: 30 },
  { id: 'vitres', t: 'Nettoyage des vitres', m: 'grille', u: 'heure', p: 42 },
  { id: 'textiles', t: 'Traitement des textiles', m: 'devis', u: 'heure' }
];
const INCLUS = {
  essentiel: ['quotidien', 'sanitaire'],
  signature: ['quotidien', 'sanitaire', 'blanc', 'rangements', 'textiles'],
  prestige: ['quotidien', 'sanitaire', 'blanc', 'rangements', 'textiles', 'vitres']
};
/* mois = tarif mensuel avec engagement 12 mois, mensuel = sans engagement, h = heures incluses par an */
const PLANS = {
  essentiel: { nom: 'Essentiel', mois: 890, mensuel: 990, h: 360, d: 'Parties communes, couloirs et sanitaires, contrôle qualité mensuel.' },
  signature: { nom: 'Signature', mois: 1700, mensuel: 1890, h: 720, d: 'Essentiel + remises à blanc après départ, textiles délicats et interlocuteur dédié.' },
  prestige: { nom: 'Prestige', mois: 2690, mensuel: 2990, h: 1080, d: 'Signature + vitrerie, astreinte urgence 24h/24 et reporting mensuel.' }
};
const ONGLETS = { 'Aperçu': 'apercu', 'Prestations': 'prestations', 'Devis': 'devis', 'Contrats': 'contrats', 'Factures': 'factures', 'Rapports': 'rapports' };

let donnees;
const filtres = { presta: 'a-venir', fact: 'a-regler', rap: 'tous' };
const nomUtilisateur = () => ((typeof lireDonneeSession === 'function') ? lireDonneeSession('jadeUserName') : localStorage.getItem('jadeUserName')) || 'Marie Laurent';

function charger() {
  try {
    const stock = JSON.parse(localStorage.getItem(CLE_DONNEES));
    if (stock && Array.isArray(stock.prestations)) return stock;
  } catch (e) { /* données illisibles : on repart de la démo */ }
  const demo = donneesDemo();
  enregistrer(demo);
  return demo;
}

function enregistrer(d = donnees) {
  try { localStorage.setItem(CLE_DONNEES, JSON.stringify(d)); } catch (e) { /* stockage indisponible */ }
}

const enAttente = () => ({
  Devis: donnees.devis.filter(q => ECVues.devStatus(q) === 'À valider').length,
  Rapports: donnees.rapports.filter(r => !r.lu).length,
  Factures: donnees.factures.filter(f => f.s !== 'Payée').length
});

const contexte = () => ({
  data: donnees,
  plans: PLANS,
  grille: GRILLE,
  inclus: id => !!(donnees.abonnement && (INCLUS[donnees.abonnement.plan] || []).includes(id)),
  can: () => true,
  canOrder: true,
  isDir: true,
  toast: afficherNotification,
  filters: filtres,
  pending: enAttente,
  client: { nom: 'Hôtel Le Prestige', email: 'contact@hotel-prestige.fr', adresse: '12 rue de la Paix, 75002 Paris' }
});

document.addEventListener('DOMContentLoaded', () => {
  donnees = charger();
  const infoEl = document.getElementById('infoUtilisateur');
  if (infoEl) infoEl.textContent = `Connecté · ${nomUtilisateur()} (Directeur)`;
  document.querySelector('.page-client').addEventListener('click', agir);
  initialiserFormulaireDemande();
  toutAfficher();
});

function toutAfficher() {
  const c = contexte();
  Object.values(ONGLETS).forEach(id => {
    const vue = document.getElementById(`onglet-${id}`);
    if (vue) vue.innerHTML = ECVues.views[id](c);
  });
  const n = enAttente();
  [['badgeDevis', n.Devis], ['badgeFactures', n.Factures], ['badgeRapports', n.Rapports]].forEach(([id, v]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = v;
    el.className = `badge-onglet${v ? '' : ' d-none'}`;
  });
}

function ouvrirOnglet(nom) {
  const bouton = document.getElementById(`btn-${ONGLETS[nom] || nom}`);
  if (bouton) bootstrap.Tab.getOrCreateInstance(bouton).show();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function demande(type) {
  donnees.demandes.unshift({ id: ++donnees.seq, type, date: dateDans(0), par: nomUtilisateur() });
  enregistrer();
  afficherNotification(`Votre demande de ${type} a été enregistrée.`);
  toutAfficher();
}

function agir(e) {
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const [k, ...reste] = el.dataset.a.split(':');
  const v = reste.join(':');
  if (k === 'tab') return ouvrirOnglet(v);
  if (k === 'pf') filtres.presta = v;
  else if (k === 'ff') filtres.fact = v;
  else if (k === 'rf') filtres.rap = v;
  else if (k === 'pdf') {
    const [type, id, mode] = v.split(':');
    if (!ECVues.openPdf(type, id, mode, contexte()) || type !== 'rapport') return;
    const r = donnees.rapports.find(x => String(x.id) === id);
    if (!r || r.lu) return;
    r.lu = true;
    enregistrer();
  } else if (k === 'ok' || k === 'no') {
    const q = donnees.devis.find(x => String(x.id) === v);
    if (!q || ECVues.devStatus(q) !== 'À valider') return;
    if (k === 'ok' && !window.confirm(`Accepter le devis ${q.r} de ${q.p.toLocaleString('fr-FR')} € HT ?`)) return;
    q.s = k === 'ok' ? 'Accepté' : 'Refusé';
    if (k === 'ok') donnees.prestations.push({ id: ++donnees.seq, t: q.t, d: '', h: 'À confirmer', z: q.z, s: 'Demandée', price: q.p, a: 'À affecter' });
    enregistrer();
    afficherNotification(k === 'ok' ? 'Devis accepté : la prestation est ajoutée au planning.' : 'Devis refusé.');
  } else if (k === 'cancel') {
    const p = donnees.prestations.find(x => String(x.id) === v);
    if (!p || !['Planifiée', 'Demandée'].includes(p.s)) return;
    if (!window.confirm(`Annuler cette prestation (${p.t}) ?`)) return;
    p.s = 'Annulée';
    if (p.hrs && donnees.abonnement) donnees.abonnement.used = Math.max(0, donnees.abonnement.used - p.hrs);
    enregistrer();
    afficherNotification('Prestation annulée.');
  } else if (k === 'req') return demande(v);
  else if (k === 'formule') return demande('changement vers la formule ' + PLANS[v].nom);
  else return;
  toutAfficher();
}

function initialiserFormulaireDemande() {
  const formulaire = document.getElementById('formDemande');
  if (!formulaire) return;

  const dateInput = document.getElementById('demandeDate');
  if (dateInput) {
    dateInput.value = dateDans(0);
    dateInput.min = dateDans(0);
  }

  formulaire.addEventListener('submit', (e) => {
    e.preventDefault();
    donnees.prestations.push({
      id: ++donnees.seq,
      t: document.getElementById('demandePrestation').value,
      d: document.getElementById('demandeDate').value,
      h: document.getElementById('demandeCreneau').value,
      z: document.getElementById('demandeZones').value.trim(),
      n: document.getElementById('demandeNotes')?.value.trim() || '',
      s: 'Demandée',
      a: 'À affecter'
    });
    enregistrer();

    const modal = bootstrap.Modal.getInstance(document.getElementById('modalDemande'));
    if (modal) modal.hide();

    filtres.presta = 'a-venir';
    toutAfficher();
    ouvrirOnglet('Prestations');
    formulaire.reset();
    if (dateInput) dateInput.value = dateDans(0);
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
