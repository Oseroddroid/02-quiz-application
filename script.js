// Quiz Application — toute la logique du jeu, sans aucune dépendance externe.
// Règle de sécurité : tout texte variable est échappé avant d'entrer dans innerHTML.

const QUESTIONS = [
  { q: 'Quelle est la capitale de la France ?', opts: ['Lyon', 'Paris', 'Marseille', 'Nice'], a: 1, cat: 'Géographie' },
  { q: 'Combien de planètes dans le système solaire ?', opts: ['7', '8', '9', '10'], a: 1, cat: 'Science' },
  { q: 'Quel langage stylise les pages web ?', opts: ['HTML', 'CSS', 'JavaScript', 'Python'], a: 1, cat: 'Informatique' },
  { q: 'Qui a peint la Joconde ?', opts: ['Van Gogh', 'Picasso', 'Léonard de Vinci', 'Monet'], a: 2, cat: 'Art' },
  { q: 'Plus grand océan ?', opts: ['Atlantique', 'Indien', 'Arctique', 'Pacifique'], a: 3, cat: 'Géographie' },
  { q: 'Révolution française ?', opts: ['1776', '1789', '1815', '1848'], a: 1, cat: 'Histoire' },
  { q: 'Symbole chimique de l’or ?', opts: ['Ag', 'Au', 'Fe', 'Pb'], a: 1, cat: 'Science' },
  { q: 'Octets dans un kilooctet ?', opts: ['1000', '1024', '512', '2048'], a: 1, cat: 'Informatique' },
  { q: 'Vainqueur Coupe du Monde 2018 ?', opts: ['Brésil', 'Allemagne', 'France', 'Argentine'], a: 2, cat: 'Sport' },
  { q: 'Planète la plus proche du Soleil ?', opts: ['Vénus', 'Mercure', 'Mars', 'Terre'], a: 1, cat: 'Science' },
  { q: 'Auteur des Misérables ?', opts: ['Zola', 'Hugo', 'Balzac', 'Flaubert'], a: 1, cat: 'Littérature' },
  { q: 'Capitale du Japon ?', opts: ['Osaka', 'Kyoto', 'Tokyo', 'Yokohama'], a: 2, cat: 'Géographie' },
  { q: 'Racine carrée de 144 ?', opts: ['11', '12', '13', '14'], a: 1, cat: 'Maths' },
  { q: 'Langage créé par Guido van Rossum ?', opts: ['Java', 'C++', 'Python', 'Ruby'], a: 2, cat: 'Informatique' },
  { q: 'Plus haut sommet du monde ?', opts: ['K2', 'Everest', 'Mont Blanc', 'Kilimandjaro'], a: 1, cat: 'Géographie' }
];

// CATS : « Tous » puis chaque catégorie une seule fois grâce à Set.
const CATS = ['Tous', ...new Set(QUESTIONS.map(q => q.cat))];
// Durée impartie pour chaque question, en secondes.
const DUREE = 15;
// Nombre de réponses affichées : les touches 1 à 4 sont donc valides.
const TOUCHES = 4;

// L'état contient TOUTES les données du jeu : une seule source de vérité.
let state = {
  idx: 0,           // index de la question courante dans state.questions
  score: 0,         // nombre de bonnes réponses
  answered: false,  // passe à true dès qu'une réponse est donnée
  history: [],      // traces des réponses pour la revue finale
  questions: [],    // questions mélangées de la partie en cours
  timer: null,      // identifiant du setInterval du chronomètre
  timeLeft: DUREE,  // secondes restantes avant expiration
  cat: 'Tous',      // catégorie choisie sur l'accueil
  best: 0           // meilleur score de cette catégorie
};

// Le record est lu une seule fois au chargement ; les fonctions sont hoistées.
state.best = lireBest();

// Clé de stockage distincte par catégorie : on ne compare pas 2 questions à 15.
function cleBest() { return 'quizBest:' + state.cat; }

// Lecture du record avec try/catch : localStorage peut être indisponible en file://.
function lireBest() {
  try {
    return Math.max(0, Number(localStorage.getItem('quizBest:' + state.cat)) || 0);
  } catch (erreur) {
    return 0;
  }
}

// Écriture du record ; si le stockage est bloqué, le jeu continue sans record.
function ecrireBest(valeur) {
  try {
    localStorage.setItem(cleBest(), String(valeur));
  } catch (erreur) {
    // Aucune action : le score affiché reste valable pour la session en cours.
  }
}

// Échappement HTML : transforme les caractères dangereux avant innerHTML.
function echapper(texte) {
  return String(texte)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// Mélange de Fisher-Yates : chaque permutation est également probable.
function shuffle(tableau) {
  const copie = tableau.slice();
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

// Nombre de questions disponibles dans la catégorie sélectionnée.
function totalCategorie() {
  return state.cat === 'Tous' ? QUESTIONS.length : QUESTIONS.filter(q => q.cat === state.cat).length;
}

// Démarre une nouvelle partie : on reconstruit la pile de questions.
function startQuiz() {
  const pool = state.cat === 'Tous' ? QUESTIONS : QUESTIONS.filter(q => q.cat === state.cat);
  state.questions = shuffle(pool);
  state.idx = 0;
  state.score = 0;
  state.answered = false;
  state.history = [];
  render();
}

// Affiche l'écran courant (question, résultat) et relance le chronomètre.
function render() {
  clearInterval(state.timer);
  const app = document.getElementById('app');
  if (state.idx >= state.questions.length) { showResult(); return; }
  const q = state.questions[state.idx];
  const pct = (state.idx / state.questions.length * 100).toFixed(0);
  app.innerHTML = `
    <div class="stats">
      <span>Question ${state.idx + 1}/${state.questions.length}</span>
      <span>Score : ${state.score}</span>
      <span class="timer" id="timer">${DUREE}s</span>
      <span>${echapper(q.cat)}</span>
    </div>
    <div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div>
    <p class="sr-only" id="annonce" role="status" aria-live="polite"></p>
    <h2 style="margin:16px 0">${echapper(q.q)}</h2>
    <div class="options" id="opts">
      ${q.opts.map((o, i) => `
        <button type="button" class="opt" data-i="${i}" aria-label="Réponse ${i + 1} : ${echapper(o)}">
          <span class="key" aria-hidden="true">${i + 1}</span>${echapper(o)}
        </button>`).join('')}
    </div>
    <button type="button" class="btn hidden" id="next">Suivant →</button>
  `;
  document.querySelectorAll('.opt').forEach(el => el.addEventListener('click', () => answer(Number(el.dataset.i))));
  document.getElementById('next').addEventListener('click', () => {
    state.idx++;
    state.answered = false;
    render();
  });
  document.querySelector('.opt').focus();
  startTimer();
}

// Chronomètre : une seconde par tick, expiration automatique de la question.
function startTimer() {
  state.timeLeft = DUREE;
  const el = document.getElementById('timer');
  state.timer = setInterval(() => {
    state.timeLeft--;
    if (el) {
      el.textContent = state.timeLeft + 's';
      if (state.timeLeft <= 5) el.classList.add('danger');
    }
    if (state.timeLeft <= 0) {
      clearInterval(state.timer);
      if (!state.answered) answer(-1);
    }
  }, 1000);
}

// Enregistre la réponse, colore les options et révèle le bouton « Suivant ».
function answer(i) {
  if (state.answered) return;
  state.answered = true;
  clearInterval(state.timer);
  const q = state.questions[state.idx];
  const correct = i === q.a;
  if (correct) state.score++;
  state.history.push({ q: q.q, chosen: i < 0 ? 'temps écoulé' : q.opts[i], correct, answer: q.opts[q.a] });
  document.querySelectorAll('.opt').forEach((el, idx) => {
    el.disabled = true;
    if (idx === q.a) el.classList.add('correct');
    else if (idx === i) el.classList.add('wrong');
  });
  const annonce = document.getElementById('annonce');
  annonce.textContent = correct ? 'Bonne réponse.' : 'Mauvaise réponse.';
  const next = document.getElementById('next');
  next.classList.remove('hidden');
  next.focus();
}

// Écran final : score, record, boutons et revue détaillée des réponses.
function showResult() {
  const total = state.questions.length;
  const pct = (state.score / total * 100).toFixed(0);
  const isNew = state.score > state.best;
  if (isNew) {
    state.best = state.score;
    ecrireBest(state.best);
  }
  document.getElementById('app').innerHTML = `
    <div class="center">
      <h1>Quiz terminé !</h1>
      <div class="score-big">${state.score}/${total}</div>
      <p class="muted">${pct} % de bonnes réponses</p>
      ${isNew ? '<p class="record">Nouveau record !</p>' : ''}
      <p class="muted" style="margin-top:8px">Record ${echapper(state.cat)} : ${state.best}/${total}</p>
      <div style="margin-top:24px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap">
        <button type="button" class="btn" id="retry">Rejouer</button>
        <button type="button" class="btn secondary" id="review" aria-expanded="false" aria-controls="reviewBox">Voir les réponses</button>
        <button type="button" class="btn secondary" id="home">Accueil</button>
      </div>
      <div id="reviewBox" class="hidden" style="margin-top:24px;text-align:left">
        ${state.history.map(h => `
          <div class="review-item">
            <b>${echapper(h.q)}</b>
            <span style="color:${h.correct ? 'var(--ok)' : 'var(--bad)'}">${echapper(h.chosen)}${h.correct ? '' : ' — ' + echapper(h.answer)}</span>
          </div>`).join('')}
      </div>
    </div>`;
  document.getElementById('retry').addEventListener('click', startQuiz);
  document.getElementById('review').addEventListener('click', (e) => {
    const boite = document.getElementById('reviewBox');
    boite.classList.toggle('hidden');
    e.currentTarget.setAttribute('aria-expanded', String(!boite.classList.contains('hidden')));
  });
  document.getElementById('home').addEventListener('click', home);
}

// Écran d'accueil : choix de la catégorie, record et bouton de lancement.
function home() {
  clearInterval(state.timer);
  const total = totalCategorie();
  document.getElementById('app').innerHTML = `
    <div class="center">
      <h1>Quiz Application</h1>
      <p class="muted">Testez vos connaissances • ${QUESTIONS.length} questions au total</p>
      <p class="muted" style="margin:16px 0">Record ${echapper(state.cat)} : ${Math.min(state.best, total)}/${total}</p>
      <div class="chips" id="cats"></div>
      <button type="button" class="btn" id="start" style="margin-top:12px">Commencer</button>
    </div>`;
  const cats = document.getElementById('cats');
  CATS.forEach(cat => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'chip' + (cat === state.cat ? ' active' : '');
    el.textContent = cat;
    el.setAttribute('aria-pressed', String(cat === state.cat));
    el.addEventListener('click', () => {
      state.cat = cat;
      state.best = lireBest();
      home();
    });
    cats.appendChild(el);
  });
  document.getElementById('start').addEventListener('click', startQuiz);
}

// Raccourcis clavier : les touches 1 à 4 cliquent la réponse correspondante.
document.addEventListener('keydown', e => {
  if (state.answered || e.altKey || e.ctrlKey || e.metaKey) return;
  const n = Number(e.key);
  if (Number.isInteger(n) && n >= 1 && n <= TOUCHES) {
    const bouton = document.querySelector('.opt[data-i="' + (n - 1) + '"]');
    if (bouton) {
      e.preventDefault();
      bouton.click();
    }
  }
});

// Point d'entrée : on affiche l'accueil dès que le script est chargé.
home();
