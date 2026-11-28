# Script d'explication orale — Projet 02 : Quiz Application

> Durée cible : **5 à 7 minutes**. Récite sans regarder le code. Garde ce document sous les yeux uniquement les deux premières fois.
> Débit conseillé : ~130 mots/minute. Le texte ci-dessous fait environ 800 mots.

---

## 1. Introduction — 45 secondes

« Je vous présente le projet 02, *Quiz Application*. C'est un quiz de culture générale entièrement écrit en HTML, CSS et JavaScript, **sans dépendance** : pas de framework, pas de `npm install`, pas de serveur. On ouvre simplement `index.html` dans le navigateur et le jeu démarre.

Le projet tient en trois fichiers de code. `index.html` est volontairement très court : il ne contient qu'un seul élément `<main class="card" id="app"></main>`. C'est le point d'ancrage unique. Tout le reste — accueil, questions, résultat — est généré par JavaScript dans ce conteneur. Le script est chargé avec l'attribut `defer`, ce qui garantit que le HTML est déjà analysé quand `getElementById('app')` est appelé. Sinon, on risquerait de récupérer `null`. »

---

## 2. Les données et l'état — 1 minute

« Dans `script.js`, je commence par un tableau `QUESTIONS` de 15 objets. Chaque objet a quatre propriétés : `q` l'énoncé, `opts` les quatre réponses, `a` l'index de la bonne réponse — attention, index **0-based** — et `cat` la catégorie.

Ensuite, je construis `CATS` avec `['Tous', ...new Set(QUESTIONS.map(q => q.cat))]`. Le `map` extrait les catégories, le `Set` supprime les doublons, et le spread insère le tout dans un tableau avec « Tous » en premier. Deux constantes suivent : `DUREE = 15` secondes et `TOUCHES = 4` pour les raccourcis clavier.

Le cœur du projet, c'est l'objet `state`. Il contient neuf propriétés : `idx`, `score`, `answered`, `history`, `questions`, `timer`, `timeLeft`, `cat` et `best`. **C'est la seule source de vérité.** Je ne lis jamais une information dans le DOM pour décider : je lis toujours `state`. Quand je clique, je modifie `state`, puis je redessine. Cette discipline évite les incohérences entre l'affichage et la logique. »

---

## 3. Le mélange équitable — 45 secondes

« Au démarrage, `startQuiz()` sélectionne le bassin de questions selon la catégorie, puis appelle `shuffle(pool)`.

J'ai volontairement remplacé l'ancien `sort(() => Math.random() - 0.5)` par un vrai **Fisher-Yates**. Pourquoi ? Le comparateur de `sort()` doit être cohérent ; avec `Math.random()`, le même couple peut être comparé plusieurs fois avec des résultats contradictoires. Le tri produit alors un biais : certaines permutations sont plus probables que d'autres.

Fisher-Yates, lui, parcourt le tableau de la fin vers l'indice 1. À chaque étape `i`, je tire `j = Math.floor(Math.random() * (i + 1))`, donc un entier uniforme entre 0 et `i` inclus, puis j'échange `copie[i]` et `copie[j]` avec une affectation destructurante. Je commence par `tableau.slice()` pour ne pas modifier `QUESTIONS`. Résultat : chaque permutation a exactement la même probabilité. »

---

## 4. Le rendu et le chronomètre — 1 minute 15

« `render()` est la fonction centrale. Elle commence **toujours** par `clearInterval(state.timer)` : c'est indispensable, car on l'appelle à chaque question et à chaque nouvelle partie. Sans ça, plusieurs chronomètres tourneraient en parallèle et feraient décrémenter `timeLeft` plusieurs fois par seconde.

Ensuite, elle vérifie si `state.idx >= state.questions.length` : dans ce cas, on passe à `showResult()`. Sinon, elle calcule le pourcentage de progression avec `toFixed(0)` et injecte un template littéral dans `innerHTML`.

Deux points importants dans ce template. Premièrement, **tout texte variable passe par `echapper()`** — l'énoncé, la catégorie, chaque réponse. `innerHTML` interprète le texte comme du HTML ; sans échappement, une question contenant `<img onerror=...>` serait exécutée : c'est une faille XSS. La fonction remplace `&`, `<`, `>`, `"` et `'` par leurs entités, en commençant par `&` pour ne pas rééchapper les entités créées.

Deuxièmement, les réponses sont de vrais `<button type="button">`, pas des `<div>`. Elles portent un `data-i` qui mémorise leur index et un `aria-label`. Le CSS ajoute `:focus-visible` pour un contour clavier bien visible. Après l'injection, j'attache un écouteur `click` sur chaque bouton, puis je déplace le focus sur la première réponse et je lance `startTimer()`.

Le chronomètre utilise `setInterval` avec une période de 1000 ms. Il décrémente `timeLeft`, met à jour le texte, ajoute la classe `danger` — donc le rouge — à partir de 5 secondes. À zéro, il arrête l'intervalle et appelle `answer(-1)`. Je passe `-1` parce qu'aucun index valide n'est négatif : les réponses vont de 0 à 3. C'est donc forcément une mauvaise réponse, et `i < 0` me permet d'écrire « temps écoulé » dans l'historique. »

---

## 5. La validation d'une réponse — 1 minute

« `answer(i)` est courte mais très protégée. Sa première ligne est `if (state.answered) return;` : c'est le verrou anti-double-réponse. Un double-clic, ou une touche pressée après un clic, ne peut donc pas compter deux fois.

Je pose `answered = true`, j'arrête le timer, je récupère la question courante et je calcule `correct = i === q.a`. Si c'est vrai, `state.score++`. Dans tous les cas, je pousse dans `state.history` un objet avec la question, le choix, le booléen et la bonne réponse : c'est ce qui servira à la revue finale.

Ensuite, je parcours les quatre boutons : je les désactive tous, j'ajoute `correct` sur le bon index — même quand le joueur s'est trompé, pour qu'il apprenne — et `wrong` uniquement sur son choix erroné. J'écris « Bonne réponse » ou « Mauvaise réponse » dans un paragraphe `sr-only` avec `role="status"` et `aria-live="polite"` : les lecteurs d'écran annoncent le résultat sans modifier le visuel. Enfin, je révèle le bouton « Suivant » et je lui donne le focus pour enchaîner au clavier. »

---

## 6. Le clavier — 30 secondes

« L'écouteur global `keydown` convertit `e.key` en nombre avec `Number()`. Si la touche est un entier entre 1 et `TOUCHES`, je sélectionne `.opt[data-i="${n - 1}"]` et j'appelle `bouton.click()`.

Le point clé : **je ne duplique pas la logique**. La touche 3 déclenche exactement le même chemin qu'un clic sur la troisième réponse. Il n'y a qu'une seule fonction `answer()`. Je filtre aussi `Alt`, `Ctrl` et `Meta` pour ne pas interférer avec les raccourcis du système d'exploitation, et je vérifie `state.answered`. »

---

## 7. Le résultat, le record et l'accueil — 1 minute

« Quand toutes les questions sont passées, `showResult()` calcule le score et le pourcentage. Je compare `state.score` à `state.best` : si le record est battu, je met à jour `state.best` et j'écris dans `localStorage` avec `ecrireBest()`.

La clé est **par catégorie** : `'quizBest:' + state.cat`, par exemple `quizBest:Science`. C'est important : un record de 15 sur 15 obtenu sur « Tous » n'aurait aucun sens affiché comme 15 sur 1 sur « Art ». La lecture comme l'écriture sont enveloppées dans un `try/catch`, parce que `localStorage` peut être indisponible — notamment selon la configuration du navigateur en `file://`. Si ça échoue, le jeu continue simplement sans record persistant.

L'écran final propose « Rejouer », « Voir les réponses » et « Accueil ». La revue est cachée avec la classe `.hidden` ; le bouton bascule cette classe et synchronise `aria-expanded` avec l'état réel via `setAttribute`.

`home()` reconstruit l'accueil et crée les puces de catégories. Ce sont elles aussi des boutons, avec `aria-pressed`. Quand on clique sur une catégorie, je change `state.cat`, je recharge le record correspondant avec `lireBest()`, puis je redessine l'accueil. J'affiche le record avec `Math.min(state.best, total)` pour éviter un ancien record de 15 resté affiché sur une catégorie d'une seule question. Le point d'entrée est simple : la dernière ligne du script appelle `home()`. »

---

## 8. Les scripts PowerShell et la conclusion — 45 secondes

« Deux scripts Windows accompagnent le projet. `start.ps1` construit le chemin de `index.html` avec `Join-Path $PSScriptRoot`, vérifie que le fichier existe avec `Test-Path -LiteralPath`, puis l'ouvre avec `Start-Process`. Il n'y a rien à installer.

`status.ps1` vérifie la présence des **12 fichiers attendus** — six à la racine et six dans `docs/` — et signale la présence inutile de `package.json` ou `node_modules`. C'est un contrôle rapide avant de rendre le projet.

Pour finir, les trois points à retenir sont : **un seul état**, **toujours échapper avant `innerHTML`**, et **toujours arrêter le timer avant de redessiner**. Si je dois résumer le projet en une phrase : c'est une petite machine à états, où chaque action modifie `state` puis régénère un écran entier dans le `<main>`, avec le clavier et les lecteurs d'écran traités comme des utilisateurs de première classe. »

---

## Fin de récitation — reprise rapide en 20 secondes

```
index.html  →  <main id="app">  →  script.js en defer
QUESTIONS (15) → CATS (Set) → state (9 propriétés)
shuffle = Fisher-Yates → render → 4 boutons + timer 15 s
clic ou touche 1-4 → bouton.click() → answer() → score + history
idx++ → render() → showResult() → record par catégorie dans localStorage
try/catch partout · echapper() avant innerHTML · focus déplacé · aria-live
```

**Si l'examinateur demande « Qu'as-tu corrigé ? »**, réponds :
« Le mélange biaisé par `sort(random)`, remplacé par Fisher-Yates ; l'injection HTML non échappée ; les réponses non focusables, passées en `<button>` ; le record global incohérent, remplacé par un record par catégorie ; et l'absence de raccourcis clavier et d'annonce ARIA. »
