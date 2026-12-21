document.addEventListener('DOMContentLoaded', () => {
  initAvisClients();
});

/* =========================================================
   Avis d'exemple : rédigés pour la démonstration du projet,
   affichés avec l'étiquette « Exemple ». À remplacer par de
   vrais avis clients (ou par ceux d'une base de données).
   ========================================================= */
const AVIS_EXEMPLES = [
  { id: 'ex1', note: 5, fonction: 'Gouvernante générale', etablissement: 'Palace parisien', prestation: 'Remise à blanc', date: '2026-09-18',
    commentaire: 'Des équipes ponctuelles et discrètes. Vingt-quatre chambres remises à blanc en une journée, sans aucune remarque de nos clients.' },
  { id: 'ex2', note: 5, fonction: 'Directeur d’exploitation', etablissement: 'Hôtel 5 étoiles, Côte d’Azur', prestation: 'Abonnement annuel', date: '2026-09-02',
    commentaire: 'Le suivi depuis l’espace client nous fait gagner un temps précieux. Les rapports après chaque intervention sont clairs et précis.' },
  { id: 'ex3', note: 4, fonction: 'Gouvernante', etablissement: 'Hôtel de luxe, Lyon', prestation: 'Nettoyage quotidien', date: '2026-08-21',
    commentaire: 'Un travail soigné au quotidien. Nous avons simplement ajusté les créneaux au début, et l’équipe s’est adaptée très rapidement.' },
  { id: 'ex4', note: 5, fonction: 'Directeur', etablissement: 'Boutique-hôtel, Bordeaux', prestation: 'Vitrerie', date: '2026-08-05',
    commentaire: 'Façade et patio impeccables. Les devis sont détaillés et les délais annoncés ont toujours été tenus.' },
  { id: 'ex5', note: 5, fonction: 'Responsable des achats', etablissement: 'Groupe hôtelier', prestation: 'Abonnement annuel', date: '2026-07-19',
    commentaire: 'La grille de prestations et la facturation sont lisibles. Un partenaire fiable pour plusieurs de nos établissements.' },
  { id: 'ex6', note: 4, fonction: 'Gouvernant général', etablissement: 'Hôtel 4 étoiles, Strasbourg', prestation: 'Traitement des textiles', date: '2026-07-03',
    commentaire: 'Rideaux et voilages traités avec beaucoup de soin. Prestation en deux jours, sans gêne pour la clientèle.' },
  { id: 'ex7', note: 5, fonction: 'Gouvernante générale', etablissement: 'Palace, Paris', prestation: 'Nettoyage quotidien', date: '2026-06-14',
    commentaire: 'Réactivité exemplaire lors d’une demande urgente un week-end. L’équipe est intervenue en moins de deux heures.' },
  { id: 'ex8', note: 5, fonction: 'Directeur', etablissement: 'Hôtel de charme, Annecy', prestation: 'Remise à blanc', date: '2026-05-28',
    commentaire: 'Une remise à blanc avant la haute saison réalisée avec rigueur. Nous renouvelons notre abonnement.' }
];

/* 6 avis affichés sur grand écran, 4 sur mobile, puis « Voir plus d'avis » */
const TAILLE_PAGE = window.matchMedia('(min-width: 1100px)').matches ? 6 : 4;
let nbAffiches = TAILLE_PAGE;

const CLE_AVIS = 'jadeclean-avis';

function lireAvisPublies() {
  try {
    return JSON.parse(localStorage.getItem(CLE_AVIS)) || [];
  } catch (e) {
    return [];
  }
}

function enregistrerAvis(liste) {
  try {
    localStorage.setItem(CLE_AVIS, JSON.stringify(liste));
  } catch (e) {
    // localStorage indisponible : l'avis reste affiché jusqu'au rechargement
  }
}

// Échappe le texte saisi avant de l'insérer dans la page
function echapper(texte) {
  return String(texte ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function etoiles(note) {
  let html = '';
  for (let i = 1; i <= 5; i++) {
    html += i <= Math.round(note)
      ? '<i class="bi bi-star-fill"></i>'
      : '<i class="bi bi-star vide"></i>';
  }
  return html;
}

// Date du jour au format AAAA-MM-JJ, en heure locale
function dateDuJour() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function dateCourte(date) {
  return new Date(date + 'T00:00:00').toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
}

/* =========================================================
   Page
   ========================================================= */
let avisAjoutes = [];

function initAvisClients() {
  const form = document.getElementById('avisForm');
  if (!form) return;

  avisAjoutes = lireAvisPublies();

  // Filtres par note
  document.getElementById('filtreNotes').addEventListener('click', (e) => {
    const bouton = e.target.closest('.toggle-btn');
    if (!bouton) return;
    document.querySelectorAll('#filtreNotes .toggle-btn').forEach(b => b.classList.remove('active'));
    bouton.classList.add('active');
    nbAffiches = TAILLE_PAGE;
    afficherAvis();
  });

  document.getElementById('plusAvis').addEventListener('click', () => {
    nbAffiches += TAILLE_PAGE;
    afficherAvis();
  });

  // Compteur de caractères
  const commentaire = document.getElementById('avis_commentaire');
  commentaire.addEventListener('input', () => {
    document.getElementById('compteurAvis').textContent = commentaire.value.length;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    const erreur = document.getElementById('avisErreur');
    const noteChoisie = form.querySelector('input[name="note"]:checked');
    const nom = document.getElementById('avis_nom').value.trim();
    const etablissement = document.getElementById('avis_etablissement').value.trim();
    const fonction = document.getElementById('avis_fonction').value.trim();
    const email = document.getElementById('avis_email');
    const texte = commentaire.value.trim();

    if (!nom || !etablissement || !fonction || !noteChoisie) {
      erreur.textContent = 'Champs manquants : indiquez votre nom, votre fonction, votre établissement et une note.';
      erreur.style.display = 'block';
      return;
    }

    if (!email.value.trim() || !email.checkValidity()) {
      erreur.textContent = 'Saisissez une adresse e-mail valide, par exemple nom@hotel.com.';
      erreur.style.display = 'block';
      return;
    }

    if (!document.getElementById('avis_consent').checked) {
      erreur.textContent = 'Veuillez accepter la publication de votre avis.';
      erreur.style.display = 'block';
      return;
    }

    if (texte.length < 20) {
      erreur.textContent = 'Votre avis doit contenir au moins 20 caractères.';
      erreur.style.display = 'block';
      return;
    }

    erreur.style.display = 'none';

    avisAjoutes.unshift({
      id: Date.now(),
      note: Number(noteChoisie.value),
      fonction,
      etablissement,
      prestation: document.getElementById('avis_prestation').value,
      date: dateDuJour(),
      commentaire: texte,
      nouveau: true
    });
    enregistrerAvis(avisAjoutes);

    form.reset();
    document.getElementById('compteurAvis').textContent = '0';
    form.classList.add('d-none');
    document.getElementById('avisSucces').classList.remove('d-none');
    afficherTout();
  });

  document.getElementById('nouvelAvis').addEventListener('click', () => {
    document.getElementById('avisSucces').classList.add('d-none');
    form.classList.remove('d-none');
  });

  afficherTout();
}

function tousLesAvis() {
  return avisAjoutes.concat(AVIS_EXEMPLES);
}

function afficherTout() {
  afficherSynthese();
  afficherAvis();
}

/* ---------- Note moyenne et répartition ---------- */
function afficherSynthese() {
  const avis = tousLesAvis();
  const total = avis.length;
  const moyenne = total ? avis.reduce((somme, a) => somme + a.note, 0) / total : 0;

  document.getElementById('noteMoyenne').textContent = moyenne.toFixed(1).replace('.', ',');
  document.getElementById('etoilesMoyenne').innerHTML = etoiles(moyenne);
  document.getElementById('nombreAvis').textContent = `${total} avis`;

  for (let note = 1; note <= 5; note++) {
    const nombre = avis.filter(a => a.note === note).length;
    document.getElementById(`nombre${note}`).textContent = nombre;
    document.getElementById(`barre${note}`).style.width = total ? `${(nombre / total) * 100}%` : '0%';
  }
}

/* ---------- Liste des avis (cards) ---------- */
function afficherAvis() {
  const filtre = document.querySelector('#filtreNotes .toggle-btn.active').dataset.note;

  const liste = tousLesAvis().filter(a => {
    if (filtre === 'toutes') return true;
    if (filtre === '3') return a.note <= 3;
    return a.note === Number(filtre);
  });

  const conteneur = document.getElementById('listeAvis');

  if (!liste.length) {
    document.getElementById('plusAvis').hidden = true;
    conteneur.innerHTML = '<div class="col-12"><p class="aucun-avis">Aucun avis pour cette note.</p></div>';
    return;
  }

  const plus = document.getElementById('plusAvis');
  plus.hidden = liste.length <= nbAffiches;
  conteneur.innerHTML = liste.slice(0, nbAffiches).map(a => {
    const etiquette = a.nouveau
      ? '<span class="etiquette nouveau">Nouveau</span>'
      : (String(a.id).startsWith('ex') ? '<span class="etiquette">Exemple</span>' : '');

    return `
      <div class="col">
        <article class="card h-100 carte-avis">
          <div class="card-body">
            <div class="d-flex justify-content-between align-items-center gap-2">
              <div class="etoiles" aria-label="${a.note} sur 5">${etoiles(a.note)}</div>
              ${etiquette}
            </div>
            <p class="citation">« ${echapper(a.commentaire)} »</p>
          </div>
          <div class="card-footer">
            <span class="auteur">${echapper(a.fonction)}</span>
            <span class="etablissement">${echapper(a.etablissement)} · ${echapper(a.prestation)} · ${dateCourte(a.date)}</span>
          </div>
        </article>
      </div>`;
  }).join('');
}
