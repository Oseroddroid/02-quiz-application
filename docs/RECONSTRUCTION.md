# Reconstruction à trous — Projet 02 : Quiz Application

Exercice : recopie chaque fichier dans un dossier `reconstruction/` **sans regarder le code original**.
Les trous `[...]` sont des indices. Si tu bloques, lis la ligne correspondante dans `GUIDE.md`, puis réécris tout le bloc de mémoire.

> Ne pas créer de `package.json`, ne pas installer quoi que ce soit : tout se joue dans le navigateur.

---

## 1. `index.html` — la coquille

```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="[...]">
  <meta name="viewport" content="width=device-width, initial-scale=[...]">
  <meta name="description" content="Quiz de culture générale : 15 questions, chronomètre, catégories et record local.">
  <title>Quiz Application — Culture générale</title>
  <link rel="stylesheet" href="[...]">
</head>
<body>
  <main class="card" id="[...]"></main>
  <script src="script.js" [...]></script>
</body>
</html>
```

Indices : UTF-8 · 1.0 · style.css · app · defer.

---

## 2. `style.css` — les règles essentielles

```css
:root { --bg:#f6f5f2; --card:#fff; --ink:#1a1a1a; --muted:#6b6b6b; --accent:#[...]; --ok:#2d6a4f; --bad:#9b2226; --line:#e3e1dc; --radius:12px; }
* { box-sizing:[...]; margin:0; padding:0; }
body { min-height:100vh; display:flex; align-items:[...]; justify-content:center; padding:24px; }
.card { background:var(--card); max-width:[...]px; border-radius:var(--radius); padding:32px; }
.btn:focus-visible, .opt:focus-visible, .chip:focus-visible { outline:3px solid var(--accent); outline-offset:[...]; }
.opt { padding:12px 14px; cursor:[...]; border:1px solid var(--line); display:flex; align-items:center; gap:10px; font:inherit; text-align:left; width:100%; }
.opt.correct { background:#eaf3ee; border-color:var(--[...]); }
.opt.wrong { background:#fbe9ea; border-color:var(--[...]); }
.progress-bar { height:100%; background:var(--accent); transition:width .[...]s; }
.hidden { display:[...]; }
.sr-only { position:absolute; width:1px; height:1px; overflow:hidden; clip:rect(0,0,0,0); }
@media(max-width:480px){ .card{padding:[...]px} }
```

Indices : 1f3a5f · border-box · center · 640 · 2 · pointer · ok · bad · 3 · none · 20.

---

## 3. `script.js` — données, catégories, constantes

```js
const QUESTIONS = [
  { q: 'Quelle est la capitale de la France ?', opts: ['Lyon','Paris','Marseille','Nice'], a: [...], cat: 'Géographie' },
  // ... recopie les 15 questions en respectant : a = index de la bonne réponse (0-based)
];

const CATS = ['Tous', ...new Set(QUESTIONS.map(q => q.[...]))];
const DUREE = [...];
const TOUCHES = [...];
```

Indices : 1 · cat · 15 · 4.

---

## 4. `script.js` — l'état et le stockage

```js
let state = {
  idx: 0,
  score: [...],
  answered: false,
  history: [...],
  questions: [],
  timer: [...],
  timeLeft: DUREE,
  cat: 'Tous',
  best: 0
};

state.best = [... ]();

function cleBest() { return 'quizBest:' + state.[...]; }

function lireBest() {
  try {
    return Math.max(0, Number(localStorage.getItem('quizBest:' + state.cat)) [...] 0);
  } catch (erreur) {
    return [...];
  }
}

function ecrireBest(valeur) {
  try {
    localStorage.setItem(cleBest(), [...](valeur));
  } catch (erreur) {
    // ne rien faire : le jeu continue sans record
  }
}
```

Indices : 0 · [] · null · lireBest · cat · || · 0 · String.

---

## 5. `script.js` — échappement et Fisher-Yates

```js
function echapper(texte) {
  return String(texte)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function shuffle(tableau) {
  const copie = tableau.[...]();
  for (let i = copie.length - 1; i > [...]; i--) {
    const j = Math.floor(Math.random() * (i + [...]));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return [...];
}

function totalCategorie() {
  return state.cat === 'Tous'
    ? QUESTIONS.length
    : QUESTIONS.filter(q => q.cat === state.cat).[...];
}
```

Indices : slice · 0 · 1 · copie · length.

⚠️ **Ne pas réécrire** `a.slice().sort(() => Math.random() - 0.5)` : c'est le bug corrigé.

---

## 6. `script.js` — `startQuiz()` et `render()`

```js
function startQuiz() {
  const pool = state.cat === 'Tous' ? QUESTIONS : QUESTIONS.filter(q => q.cat === state.cat);
  state.questions = [...](pool);
  state.idx = 0;
  state.score = 0;
  state.answered = false;
  state.history = [];
  [... ]();
}

function render() {
  clearInterval(state.[...]);
  const app = document.getElementById('app');
  if (state.idx >= state.questions.length) { showResult(); return; }
  const q = state.questions[state.idx];
  const pct = (state.idx / state.questions.length * 100).[...](0);
  app.innerHTML = `
    <div class="stats">
      <span>Question ${state.idx + 1}/${state.questions.length}</span>
      <span>Score : ${state.score}</span>
      <span class="timer" id="timer">${DUREE}s</span>
      <span>${echapper(q.cat)}</span>
    </div>
    <div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div>
    <p class="sr-only" id="annonce" role="status" aria-live="polite"></p>
    <h2 style="margin:16px 0">${[...](q.q)}</h2>
    <div class="options" id="opts">
      ${q.opts.map((o, i) => `
        <button type="button" class="opt" data-i="${i}" aria-label="Réponse ${i + 1} : ${echapper(o)}">
          <span class="key" aria-hidden="true">${i + 1}</span>${echapper(o)}
        </button>`).join('')}
    </div>
    <button type="button" class="btn hidden" id="next">Suivant →</button>
  `;
  document.querySelectorAll('.opt').forEach(el => el.addEventListener('click', () => answer([...](el.dataset.i))));
  document.getElementById('next').addEventListener('click', () => {
    state.idx++;
    state.answered = false;
    render();
  });
  document.querySelector('.opt').[... ]();
  startTimer();
}
```

Indices : shuffle · render · timer · toFixed · echapper · Number · focus.

---

## 7. `script.js` — timer et réponse

```js
function startTimer() {
  state.timeLeft = DUREE;
  const el = document.getElementById('timer');
  state.timer = setInterval(() => {
    state.timeLeft[...];
    if (el) {
      el.textContent = state.timeLeft + 's';
      if (state.timeLeft <= 5) el.classList.add('danger');
    }
    if (state.timeLeft <= 0) {
      clearInterval(state.timer);
      if (!state.answered) answer([...]);
    }
  }, [...]);
}

function answer(i) {
  if (state.answered) return;
  state.answered = true;
  clearInterval(state.timer);
  const q = state.questions[state.idx];
  const correct = i === q.[...];
  if (correct) state.score++;
  state.history.push({ q: q.q, chosen: i < 0 ? 'temps écoulé' : q.opts[i], correct, answer: q.opts[q.a] });
  document.querySelectorAll('.opt').forEach((el, idx) => {
    el.disabled = true;
    if (idx === q.a) el.classList.add('correct');
    else if (idx === i) el.classList.add('wrong');
  });
  document.getElementById('annonce').textContent = correct ? 'Bonne réponse.' : 'Mauvaise réponse.';
  const next = document.getElementById('next');
  next.classList.remove('hidden');
  next.[... ]();
}
```

Indices : -- · -1 · 1000 · a · focus.

---

## 8. `script.js` — résultat, accueil, clavier

```js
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
      <p class="muted">Record ${echapper(state.cat)} : ${state.best}/${total}</p>
      <button type="button" class="btn" id="retry">Rejouer</button>
      <button type="button" class="btn secondary" id="review" aria-expanded="false" aria-controls="reviewBox">Voir les réponses</button>
      <button type="button" class="btn secondary" id="home">Accueil</button>
      <div id="reviewBox" class="hidden">
        ${state.history.map(h => `<div class="review-item"><b>${echapper(h.q)}</b><span>${echapper(h.chosen)}${h.correct ? '' : ' — ' + echapper(h.answer)}</span></div>`).join('')}
      </div>
    </div>`;
  document.getElementById('retry').addEventListener('click', startQuiz);
  document.getElementById('review').addEventListener('click', e => {
    const boite = document.getElementById('reviewBox');
    boite.classList[... ]('hidden');
    e.currentTarget.setAttribute('aria-expanded', String(!boite.classList.contains('hidden')));
  });
  document.getElementById('home').addEventListener('click', home);
}

function home() {
  clearInterval(state.timer);
  const total = totalCategorie();
  document.getElementById('app').innerHTML = `
    <div class="center">
      <h1>Quiz Application</h1>
      <p class="muted">Testez vos connaissances • ${QUESTIONS.length} questions au total</p>
      <p class="muted">Record ${echapper(state.cat)} : ${Math.min(state.best, total)}/${total}</p>
      <div class="chips" id="cats"></div>
      <button type="button" class="btn" id="start">Commencer</button>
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

document.addEventListener('keydown', e => {
  if (state.answered || e.altKey || e.ctrlKey || e.metaKey) return;
  const n = [...](e.key);
  if (Number.isInteger(n) && n >= 1 && n <= TOUCHES) {
    const bouton = document.querySelector('.opt[data-i="' + (n - [...]) + '"]');
    if (bouton) { e.preventDefault(); bouton.click(); }
  }
});

[... ]();
```

Indices : toggle · Number · 1 · home.

---

## 9. `start.ps1` et `status.ps1`

```powershell
# start.ps1
$fichier = Join-Path $PSScriptRoot 'index.html'
if (-not (Test-Path -LiteralPath $fichier)) { exit [...] }
Start-Process -FilePath [...]
```

```powershell
# status.ps1
$root = $PSScriptRoot
$requis = @('index.html','style.css','script.js','README.md','start.ps1','status.ps1',
            'docs\GUIDE.md','docs\FICHES.md','docs\RECONSTRUCTION.md','docs\EXAMEN.md','docs\CORRIGE.md','docs\ORAL.md')
foreach ($fichier in $requis) {
  if (Test-Path -LiteralPath (Join-Path $root $fichier)) { Write-Host "OK $fichier" }
  else { Write-Host "[...] $fichier" }
}
```

Indices : 1 · $fichier · MANQUANT.

---

## Check-list de validation

- [ ] Ouvrir `index.html` : l'accueil s'affiche sans erreur dans la console.
- [ ] Jouer une partie « Tous » : 15 questions, barre de progression, timer à 15 s.
- [ ] Presser `1` puis `2` rapidement : seul le premier choix est pris en compte.
- [ ] Laisser le timer s'écouler : la revue indique « temps écoulé ».
- [ ] Choisir « Science » : 3 questions, record affiché sur 3, clé `quizBest:Science`.
- [ ] Tabuler au clavier : contour visible sur les puces, les réponses et les boutons.
- [ ] Relancer la page : le record est conservé.
- [ ] `.\status.ps1` affiche 6 fichiers dans `docs/`.
