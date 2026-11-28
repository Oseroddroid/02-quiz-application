# Guide ligne par ligne — Projet 02 : Quiz Application

> Objectif : après ce guide, refermer les fichiers et réécrire le quiz en expliquant chaque instruction à l'oral.
> Convention : `Code` = la ligne exacte du fichier, `Explication` = ce qu'elle fait et **pourquoi elle est là**.

---

## 0. Le flux complet avant de lire le code

```text
index.html  →  <main id="app"> vide
                    │
                    ▼ (script.js, ligne 256 : home())
              écran Accueil  →  catégorie + bouton Commencer
                    │ startQuiz()
                    ▼
              state.questions = shuffle(pool)
                    │ render()
                    ▼
              question + 4 boutons + timer (15 s)
                    │ clic / touche 1-4 / timeout
                    ▼
              answer(i) : score, history, couleurs, « Suivant »
                    │ idx++ → render()
                    ▼
              showResult() : score, record localStorage, revue
```

**Règle d'or :** `state` est la seule source de vérité. Le HTML est entièrement régénéré à chaque écran, donc on ne garde jamais d'information dans le DOM.

---

# `index.html` — 20 lignes

| Ligne | Code | Explication |
|---|---|---|
| 1 | `<!DOCTYPE html>` | Déclare un document HTML5 ; sans cette ligne, le navigateur passe en mode « quirks ». |
| 2 | `<html lang="fr">` | Langue française : utile aux lecteurs d'écran et aux traducteurs. |
| 3 | `<head>` | En-tête : métadonnées, titre et liens vers les ressources. |
| 4 | `<!-- Encodage UTF-8 ... -->` | Commentaire français : rappelle pourquoi l'encodage est indispensable. |
| 5 | `<meta charset="UTF-8">` | Déclare l'UTF-8 pour afficher « é », « à », « → » correctement. |
| 6 | `<!-- La page s'adapte ... -->` | Commentaire sur le rendu responsive. |
| 7 | `<meta name="viewport" content="width=device-width, initial-scale=1.0">` | Sur mobile, la largeur virtuelle égale la largeur réelle : pas de zoom bizarre. |
| 8 | `<!-- Description utilisée ... -->` | Commentaire sur le rôle SEO/accessibilité de la description. |
| 9 | `<meta name="description" content="Quiz de culture générale : 15 questions, chronomètre, catégories et record local.">` | Résumé du projet pour les moteurs de recherche. |
| 10 | `<title>Quiz Application — Culture générale</title>` | Titre de l'onglet du navigateur. |
| 11 | `<!-- Feuille de style locale ... -->` | Commentaire : rappel qu'il n'y a ni CDN ni framework. |
| 12 | `<link rel="stylesheet" href="style.css">` | Charge la feuille de style locale. |
| 13 | `</head>` | Fermeture de l'en-tête. |
| 14 | `<body>` | Début du corps visible de la page. |
| 15 | `<!-- JavaScript remplace ... -->` | Commentaire expliquant que ce conteneur est vide au départ. |
| 16 | `<main class="card" id="app"></main>` | Unique point d'ancrage : tous les écrans sont injectés ici par `innerHTML`. |
| 17 | `<!-- defer garantit ... -->` | Commentaire sur l'attribut `defer`. |
| 18 | `<script src="script.js" defer></script>` | `defer` exécute le script **après** l'analyse du HTML : `getElementById('app')` ne peut pas échouer. |
| 19 | `</body>` | Fermeture du corps. |
| 20 | `</html>` | Fermeture du document. |

> Pourquoi un seul `<main>` ? Parce que `render()`, `showResult()` et `home()` écrasent son contenu. On n'a pas besoin de cacher/montrer dix sections différentes.

---

# `style.css` — 76 lignes

| Ligne | Code | Explication |
|---|---|---|
| 1 | `/* Variables de couleur ... */` | Commentaire : une seule définition des couleurs. |
| 2 | `:root { --bg:#f6f5f2; --card:#ffffff; --ink:#1a1a1a; --muted:#6b6b6b; --accent:#1f3a5f; --ok:#2d6a4f; --bad:#9b2226; --line:#e3e1dc; --radius:12px; }` | Variables CSS globales : fond, carte, texte, texte secondaire, accent, vert, rouge, bordure, rayon. |
| 3 | `/* Reset minimal ... */` | Commentaire sur `border-box`. |
| 4 | `* { box-sizing:border-box; margin:0; padding:0; }` | `border-box` inclut padding et bordure dans la largeur ; on annule les marges du navigateur. |
| 5 | `/* La carte est centrée ... */` | Commentaire sur le centrage. |
| 6 | `body { font-family:"Inter",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif; background:var(--bg); color:var(--ink); min-height:100vh; display:flex; align-items:center; justify-content:center; padding:24px; }` | Police de secours, couleurs du thème, hauteur minimale plein écran et centrage flex horizontal + vertical. |
| 7 | `/* Conteneur principal ... */` | Commentaire sur la carte. |
| 8 | `.card { background:var(--card); border:1px solid var(--line); border-radius:var(--radius); padding:32px; width:100%; max-width:640px; box-shadow:0 10px 30px rgba(0,0,0,.05); }` | Carte blanche, bordure fine, coins arrondis, largeur maxi 640 px et ombre discrète. |
| 9 | `/* Titre principal ... */` | Commentaire sur `h1`. |
| 10 | `h1 { font-size:1.5rem; font-weight:600; letter-spacing:-.01em; margin-bottom:4px; }` | Titre des écrans accueil/résultat, légèrement compact. |
| 11 | `/* Titre de la question ... */` | Commentaire sur `h2`. |
| 12 | `h2 { font-size:1.15rem; font-weight:600; line-height:1.4; }` | Énoncé de la question, Interligne aéré. |
| 13 | `/* Texte secondaire ... */` | Commentaire sur `.muted`. |
| 14 | `.muted { color:var(--muted); font-size:.9rem; }` | Informations secondaires en gris. |
| 15 | `/* Bouton principal ... */` | Commentaire sur `.btn`. |
| 16 | `.btn { background:var(--accent); color:#fff; border:none; padding:11px 22px; border-radius:8px; font:inherit; font-weight:600; cursor:pointer; font-size:.95rem; transition:background .15s; }` | Bouton principal : fond bleu, texte blanc, `font:inherit` pour garder la police du corps. |
| 17 | `/* Retour visuel ... */` | Commentaire sur le survol. |
| 18 | `.btn:hover { background:#162a45; }` | Fonce le bouton au survol. |
| 19 | `/* Contour visible au clavier ... */` | Commentaire sur l'accessibilité. |
| 20 | `.btn:focus-visible, .opt:focus-visible, .chip:focus-visible { outline:3px solid var(--accent); outline-offset:2px; }` | Contour visible **uniquement au clavier** (`focus-visible`), pas au clic souris. |
| 21 | `/* Bouton secondaire ... */` | Commentaire sur `.btn.secondary`. |
| 22 | `.btn.secondary { background:#fff; color:var(--ink); border:1px solid var(--line); }` | Variante contour pour « Voir les réponses » et « Accueil ». |
| 23 | `/* Survol du bouton secondaire. */` | Commentaire sur le survol. |
| 24 | `.btn.secondary:hover { background:#f0eee9; }` | Fond gris clair au survol de la variante. |
| 25 | `/* Variante rouge ... */` | Commentaire sur `.btn.danger`. |
| 26 | `.btn.danger { background:var(--bad); }` | Classe rouge disponible pour une action sensible. |
| 27 | `/* Message « Nouveau record ! » ... */` | Commentaire sur `.record`. |
| 28 | `.record { color:var(--ok); font-weight:600; margin-top:8px; }` | Met le nouveau record en vert. |
| 29 | `/* Les quatre réponses ... */` | Commentaire sur la grille d'options. |
| 30 | `.options { display:grid; gap:8px; margin:20px 0; }` | Une colonne, 8 px entre les réponses. |
| 31 | `/* Une réponse est un vrai <button> ... */` | Commentaire sur l'accessibilité des réponses. |
| 32 | `.opt { background:#fff; padding:12px 14px; border-radius:8px; cursor:pointer; border:1px solid var(--line); transition:border-color .15s, background .15s; display:flex; align-items:center; gap:10px; font:inherit; text-align:left; width:100%; color:var(--ink); }` | Style d'une réponse : `font:inherit`, `text-align:left` et `width:100%` annulent le comportement par défaut d'un bouton. |
| 33 | `/* Survol : on ne modifie pas ... */` | Commentaire sur `:not(:disabled)`. |
| 34 | `.opt:hover:not(:disabled) { border-color:var(--accent); background:#fafaf7; }` | Survol uniquement si la réponse est encore active. |
| 35 | `/* Après une réponse ... */` | Commentaire sur le curseur. |
| 36 | `.opt:disabled { cursor:default; }` | Plus de main « cliquable » après validation. |
| 37 | `/* La bonne réponse ... */` | Commentaire sur le vert. |
| 38 | `.opt.correct { background:#eaf3ee; border-color:var(--ok); color:var(--ok); }` | Classe ajoutée par `answer()` à la bonne réponse. |
| 39 | `/* La mauvaise réponse ... */` | Commentaire sur le rouge. |
| 40 | `.opt.wrong { background:#fbe9ea; border-color:var(--bad); color:var(--bad); }` | Classe ajoutée au choix erroné. |
| 41 | `/* Sécurité supplémentaire ... */` | Commentaire sur `pointer-events`. |
| 42 | `.opt.disabled { pointer-events:none; opacity:.7; }` | Double protection : même un clic programmatique ne rouvre la question. |
| 43 | `/* Petite pastille numérotée ... */` | Commentaire sur `.key`. |
| 44 | `.opt .key { background:var(--bg); color:var(--ink); width:24px; height:24px; border-radius:6px; display:grid; place-items:center; font-weight:600; font-size:.8rem; border:1px solid var(--line); }` | Pastille carrée 24×24 affichant 1, 2, 3 ou 4 ; `place-items:center` centre le chiffre. |
| 45 | `/* Barre de progression : rail gris. */` | Commentaire sur le rail. |
| 46 | `.progress { height:4px; background:var(--line); border-radius:2px; margin:16px 0; overflow:hidden; }` | Rail fin ; `overflow:hidden` empêche la partie colorée de dépasser. |
| 47 | `/* Partie colorée ... */` | Commentaire sur la largeur pilotée par JS. |
| 48 | `.progress-bar { height:100%; background:var(--accent); transition:width .3s; }` | Largeur en % calculée dans `render()`, animée en 0,3 s. |
| 49 | `/* Ligne de statistiques ... */` | Commentaire sur `.stats`. |
| 50 | `.stats { display:flex; justify-content:space-between; margin-bottom:12px; color:var(--muted); font-size:.85rem; flex-wrap:wrap; gap:6px; }` | Quatre infos réparties ; `flex-wrap` évite le débordement sur mobile. |
| 51 | `/* Alignement centre ... */` | Commentaire sur `.center`. |
| 52 | `.center { text-align:center; }` | Centre accueil et résultat. |
| 53 | `/* Score en très gros ... */` | Commentaire sur `.score-big`. |
| 54 | `.score-big { font-size:3.5rem; color:var(--accent); font-weight:700; line-height:1; }` | Score final très visible. |
| 55 | `/* Chronomètre ... */` | Commentaire sur `.timer`. |
| 56 | `.timer { font-weight:600; color:var(--ink); }` | Chronomètre en gras. |
| 57 | `/* Chronomètre en rouge ... */` | Commentaire sur l'alerte. |
| 58 | `.timer.danger { color:var(--bad); }` | Classe ajoutée quand `timeLeft <= 5`. |
| 59 | `/* Conteneur des puces ... */` | Commentaire sur `.chips`. |
| 60 | `.chips { display:flex; flex-wrap:wrap; gap:6px; margin:16px 0; justify-content:center; }` | Puces de catégories centrées, passent à la ligne si besoin. |
| 61 | `/* Puce de catégorie ... */` | Commentaire sur le bouton réel. |
| 62 | `.chip { padding:7px 14px; border-radius:20px; background:#fff; cursor:pointer; border:1px solid var(--line); font:inherit; font-size:.85rem; transition:.15s; }` | Forme « pilule », `font:inherit` pour éviter la police par défaut du bouton. |
| 63 | `/* Survol d'une puce ... */` | Commentaire sur le survol. |
| 64 | `.chip:hover { border-color:var(--accent); }` | Bordure bleue au survol. |
| 65 | `/* Puce sélectionnée ... */` | Commentaire sur `.active`. |
| 66 | `.chip.active { background:var(--accent); color:#fff; border-color:var(--accent); }` | Catégorie courante en bleu plein. |
| 67 | `/* Une ligne de la revue ... */` | Commentaire sur la revue. |
| 68 | `.review-item { padding:12px 0; border-bottom:1px solid var(--line); }` | Chaque ligne séparée par un trait fin. |
| 69 | `/* Intitulé de la question ... */` | Commentaire sur le `b`. |
| 70 | `.review-item b { display:block; margin-bottom:2px; font-weight:600; }` | Question en gras au-dessus de la réponse. |
| 71 | `/* Classe générique ... */` | Commentaire sur `.hidden`. |
| 72 | `.hidden { display:none; }` | Cache le bouton « Suivant » puis la boîte de revue, sans les supprimer. |
| 73 | `/* Texte invisible ... */` | Commentaire sur l'annonce aux lecteurs d'écran. |
| 74 | `.sr-only { position:absolute; width:1px; height:1px; padding:0; margin:-1px; overflow:hidden; clip:rect(0,0,0,0); white-space:nowrap; border:0; }` | Technique standard « screen-reader only » : présent pour `role="status"`, invisible à l'écran. |
| 75 | `/* Sur les petits écrans ... */` | Commentaire sur le media query. |
| 76 | `@media(max-width:480px){ .card{padding:20px} .score-big{font-size:2.8rem} }` | Moins de marge et score réduit sous 480 px. |

---

# `script.js` — 256 lignes

## Données et constantes (lignes 1 à 27)

| Ligne | Code | Explication |
|---|---|---|
| 1 | `// Quiz Application — toute la logique du jeu, sans aucune dépendance externe.` | Commentaire d'en-tête : rappel qu'aucun paquet n'est nécessaire. |
| 2 | `// Règle de sécurité : tout texte variable est échappé avant d'entrer dans innerHTML.` | Commentaire sur la règle de sécurité. |
| 3 | *(ligne vide)* | Sépare l'en-tête des données. |
| 4 | `const QUESTIONS = [` | Tableau constant de 15 objets question. |
| 5 | `{ q: 'Quelle est la capitale de la France ?', opts: ['Lyon', 'Paris', 'Marseille', 'Nice'], a: 1, cat: 'Géographie' },` | Question 1 : `q` = énoncé, `opts` = 4 réponses, `a` = index de la bonne (1 = Paris), `cat` = catégorie. |
| 6 | `{ q: 'Combien de planètes dans le système solaire ?', opts: ['7', '8', '9', '10'], a: 1, cat: 'Science' },` | Question 2 : bonne réponse index 1 = `8`. |
| 7 | `{ q: 'Quel langage stylise les pages web ?', opts: ['HTML', 'CSS', 'JavaScript', 'Python'], a: 1, cat: 'Informatique' },` | Question 3 : bonne réponse `CSS`. |
| 8 | `{ q: 'Qui a peint la Joconde ?', opts: ['Van Gogh', 'Picasso', 'Léonard de Vinci', 'Monet'], a: 2, cat: 'Art' },` | Question 4 : index 2 = Léonard de Vinci. |
| 9 | `{ q: 'Plus grand océan ?', opts: ['Atlantique', 'Indien', 'Arctique', 'Pacifique'], a: 3, cat: 'Géographie' },` | Question 5 : index 3 = Pacifique. |
| 10 | `{ q: 'Révolution française ?', opts: ['1776', '1789', '1815', '1848'], a: 1, cat: 'Histoire' },` | Question 6 : index 1 = 1789. |
| 11 | `{ q: 'Symbole chimique de l’or ?', opts: ['Ag', 'Au', 'Fe', 'Pb'], a: 1, cat: 'Science' },` | Question 7 : index 1 = `Au`. |
| 12 | `{ q: 'Octets dans un kilooctet ?', opts: ['1000', '1024', '512', '2048'], a: 1, cat: 'Informatique' },` | Question 8 : index 1 = 1024. |
| 13 | `{ q: 'Vainqueur Coupe du Monde 2018 ?', opts: ['Brésil', 'Allemagne', 'France', 'Argentine'], a: 2, cat: 'Sport' },` | Question 9 : index 2 = France. |
| 14 | `{ q: 'Planète la plus proche du Soleil ?', opts: ['Vénus', 'Mercure', 'Mars', 'Terre'], a: 1, cat: 'Science' },` | Question 10 : index 1 = Mercure. |
| 15 | `{ q: 'Auteur des Misérables ?', opts: ['Zola', 'Hugo', 'Balzac', 'Flaubert'], a: 1, cat: 'Littérature' },` | Question 11 : index 1 = Hugo. |
| 16 | `{ q: 'Capitale du Japon ?', opts: ['Osaka', 'Kyoto', 'Tokyo', 'Yokohama'], a: 2, cat: 'Géographie' },` | Question 12 : index 2 = Tokyo. |
| 17 | `{ q: 'Racine carrée de 144 ?', opts: ['11', '12', '13', '14'], a: 1, cat: 'Maths' },` | Question 13 : index 1 = 12. |
| 18 | `{ q: 'Langage créé par Guido van Rossum ?', opts: ['Java', 'C++', 'Python', 'Ruby'], a: 2, cat: 'Informatique' },` | Question 14 : index 2 = Python. |
| 19 | `{ q: 'Plus haut sommet du monde ?', opts: ['K2', 'Everest', 'Mont Blanc', 'Kilimandjaro'], a: 1, cat: 'Géographie' },` | Question 15 : index 1 = Everest. |
| 20 | `];` | Ferme le tableau des questions. |
| 21 | *(ligne vide)* | Respiration. |
| 22 | `// CATS : « Tous » puis chaque catégorie une seule fois grâce à Set.` | Commentaire sur la déduplication. |
| 23 | `const CATS = ['Tous', ...new Set(QUESTIONS.map(q => q.cat))];` | `map` extrait les catégories, `Set` supprime les doublons, le spread les insère dans un tableau avec « Tous » en premier. |
| 24 | `// Durée impartie pour chaque question, en secondes.` | Commentaire sur `DUREE`. |
| 25 | `const DUREE = 15;` | Durée unique : modifier cette ligne change le chronomètre partout. |
| 26 | `// Nombre de réponses affichées : les touches 1 à 4 sont donc valides.` | Commentaire sur `TOUCHES`. |
| 27 | `const TOUCHES = 4;` | Borne haute des raccourcis clavier. |

## État du jeu et stockage (lignes 29 à 64)

| Ligne | Code | Explication |
|---|---|---|
| 28 | *(ligne vide)* | Respiration. |
| 29 | `// L'état contient TOUTES les données du jeu : une seule source de vérité.` | Commentaire sur `state`. |
| 30 | `let state = {` | Objet mutable unique : on réassigne ses propriétés, jamais le DOM. |
| 31 | `idx: 0,           // index de la question courante dans state.questions` | `idx` = position courante ; 0 = première question. |
| 32 | `score: 0,         // nombre de bonnes réponses` | Score de la partie en cours. |
| 33 | `answered: false,  // passe à true dès qu'une réponse est donnée` | Verrou anti-double-réponse ; le timer et le clavier le testent. |
| 34 | `history: [],      // traces des réponses pour la revue finale` | Tableau d'objets `{q, chosen, correct, answer}`. |
| 35 | `questions: [],    // questions mélangées de la partie en cours` | La pile de questions après `shuffle()`. |
| 36 | `timer: null,      // identifiant du setInterval du chronomètre` | On stocke l'identifiant pour pouvoir `clearInterval()`. |
| 37 | `timeLeft: DUREE,  // secondes restantes avant expiration` | Compte à rebours, réinitialisé à 15 par `startTimer()`. |
| 38 | `cat: 'Tous',      // catégorie choisie sur l'accueil` | Filtre sélectionné par l'utilisateur. |
| 39 | `best: 0           // meilleur score de cette catégorie` | Record chargé depuis `localStorage`. |
| 40 | `};` | Ferme l'état. |
| 41 | *(ligne vide)* | Respiration. |
| 42 | `// Le record est lu une seule fois au chargement ; les fonctions sont hoistées.` | Rappel : les déclarations de fonctions sont disponibles avant leur ligne. |
| 43 | `state.best = lireBest();` | Remplace le 0 provisoire par le record de la catégorie « Tous ». |
| 44 | *(ligne vide)* | Respiration. |
| 45 | `// Clé de stockage distincte par catégorie : on ne compare pas 2 questions à 15.` | Explication du choix de conception. |
| 46 | `function cleBest() { return 'quizBest:' + state.cat; }` | Construit une clé du type `quizBest:Science` : un record par catégorie. |
| 47 | *(ligne vide)* | Respiration. |
| 48 | `// Lecture du record avec try/catch : localStorage peut être indisponible en file://.` | Pourquoi protéger l'accès au stockage. |
| 49 | `function lireBest() {` | Début de la lecture sécurisée. |
| 50 | `try {` | On tente l'accès au stockage. |
| 51 | `return Math.max(0, Number(localStorage.getItem('quizBest:' + state.cat)) \|\| 0);` | `getItem` renvoie une chaîne ou `null` ; `Number()` convertit, `\|\| 0` gère `NaN`, `Math.max` exclut un record négatif. |
| 52 | `} catch (erreur) {` | Si le navigateur interdit `localStorage`, on attrape l'exception. |
| 53 | `return 0;` | Repli propre : partie sans record. |
| 54 | `}` | Ferme le `catch`. |
| 55 | `}` | Ferme `lireBest`. |
| 56 | *(ligne vide)* | Respiration. |
| 57 | `// Écriture du record ; si le stockage est bloqué, le jeu continue sans record.` | Commentaire sur l'écriture. |
| 58 | `function ecrireBest(valeur) {` | Début de l'écriture sécurisée. |
| 59 | `try {` | Tentative d'écriture. |
| 60 | `localStorage.setItem(cleBest(), String(valeur));` | Clé par catégorie, valeur convertie en chaîne (localStorage ne stocke que du texte). |
| 61 | `} catch (erreur) {` | Attrape une éventuelle erreur de quota ou d'accès. |
| 62 | `// Aucune action : le score affiché reste valable pour la session en cours.` | Commentaire : on dégrade proprement. |
| 63 | `}` | Ferme le `catch`. |
| 64 | `}` | Ferme `ecrireBest`. |

## Sécurité et mélange (lignes 66 à 89)

| Ligne | Code | Explication |
|---|---|---|
| 65 | *(ligne vide)* | Respiration. |
| 66 | `// Échappement HTML : transforme les caractères dangereux avant innerHTML.` | Commentaire sur la protection XSS. |
| 67 | `function echapper(texte) {` | Fonction d'échappement, utilisée pour **tout** texte variable. |
| 68 | `return String(texte)` | Force la conversion en chaîne pour éviter les erreurs sur `null`/`undefined`. |
| 69 | `.replace(/&/g, '&amp;')` | `&` d'abord, sinon on casserait les entités créées ensuite. |
| 70 | `.replace(/</g, '&lt;')` | `<` devient `&lt;` : plus d'ouverture de balise possible. |
| 71 | `.replace(/>/g, '&gt;')` | `>` devient `&gt;`. |
| 72 | `.replace(/"/g, '&quot;')` | Guillemet double protégé dans les attributs. |
| 73 | `.replace(/'/g, '&#39;');` | Apostrophe protégée, puis on renvoie la chaîne. |
| 74 | `}` | Ferme `echapper`. |
| 75 | *(ligne vide)* | Respiration. |
| 76 | `// Mélange de Fisher-Yates : chaque permutation est également probable.` | Explication de l'amélioration par rapport à `sort(()=>Math.random()-0.5)`. |
| 77 | `function shuffle(tableau) {` | Prend un tableau et renvoie une copie mélangée. |
| 78 | `const copie = tableau.slice();` | `slice()` copie : les questions d'origine restent dans l'ordre. |
| 79 | `for (let i = copie.length - 1; i > 0; i--) {` | Parcourt de la fin vers l'indice 1. |
| 80 | `const j = Math.floor(Math.random() * (i + 1));` | Tire un entier uniforme entre 0 et `i` inclus. |
| 81 | `[copie[i], copie[j]] = [copie[j], copie[i]];` | Échange destructurant : pas de variable temporaire. |
| 82 | `}` | Ferme la boucle. |
| 83 | `return copie;` | Renvoie le tableau mélangé. |
| 84 | `}` | Ferme `shuffle`. |
| 85 | *(ligne vide)* | Respiration. |
| 86 | `// Nombre de questions disponibles dans la catégorie sélectionnée.` | Commentaire sur `totalCategorie`. |
| 87 | `function totalCategorie() {` | Calcule le dénominateur du record affiché. |
| 88 | `return state.cat === 'Tous' ? QUESTIONS.length : QUESTIONS.filter(q => q.cat === state.cat).length;` | « Tous » → 15 ; sinon on filtre puis on compte (ex. Science → 3). |
| 89 | `}` | Ferme la fonction. |

## Démarrage et rendu (lignes 91 à 135)

| Ligne | Code | Explication |
|---|---|---|
| 90 | *(ligne vide)* | Respiration. |
| 91 | `// Démarre une nouvelle partie : on reconstruit la pile de questions.` | Commentaire sur `startQuiz`. |
| 92 | `function startQuiz() {` | Début du démarrage d'une partie. |
| 93 | `const pool = state.cat === 'Tous' ? QUESTIONS : QUESTIONS.filter(q => q.cat === state.cat);` | Sélection du bassin de questions selon la catégorie. |
| 94 | `state.questions = shuffle(pool);` | Mélange avec Fisher-Yates. |
| 95 | `state.idx = 0;` | On reprend à la première question. |
| 96 | `state.score = 0;` | Score remis à zéro. |
| 97 | `state.answered = false;` | Verrou de réponse réinitialisé. |
| 98 | `state.history = [];` | Ancienne revue effacée. |
| 99 | `render();` | Premier affichage. |
| 100 | `}` | Ferme `startQuiz`. |
| 101 | *(ligne vide)* | Respiration. |
| 102 | `// Affiche l'écran courant (question, résultat) et relance le chronomètre.` | Commentaire sur `render`. |
| 103 | `function render() {` | Fonction centrale de rendu. |
| 104 | `clearInterval(state.timer);` | **Toujours** arrêter l'ancien timer avant de reconstruire le DOM. |
| 105 | `const app = document.getElementById('app');` | Récupère le conteneur `<main>`. |
| 106 | `if (state.idx >= state.questions.length) { showResult(); return; }` | Si toutes les questions sont passées, on affiche le résultat et on sort. |
| 107 | `const q = state.questions[state.idx];` | Question courante. |
| 108 | `const pct = (state.idx / state.questions.length * 100).toFixed(0);` | Pourcentage de progression arrondi à 0 décimale. |
| 109 | <code>app.innerHTML = `</code> | Début du template littéral injecté dans le `<main>`. |
| 110 | `<div class="stats">` | Ligne de statistiques. |
| 111 | `<span>Question ${state.idx + 1}/${state.questions.length}</span>` | Numéro lisible (1-based) et total ; `+1` compense l'index 0-based. |
| 112 | `<span>Score : ${state.score}</span>` | Score en direct. |
| 113 | `<span class="timer" id="timer">${DUREE}s</span>` | Chronomètre initialisé à 15 s. |
| 114 | `<span>${echapper(q.cat)}</span>` | Catégorie échappée. |
| 115 | `</div>` | Ferme la ligne de statistiques. |
| 116 | `<div class="progress"><div class="progress-bar" style="width:${pct}%"></div></div>` | Barre de progression dont la largeur vient de `pct`. |
| 117 | `<p class="sr-only" id="annonce" role="status" aria-live="polite"></p>` | Région invisible annonçant « bonne/mauvaise réponse » aux lecteurs d'écran. |
| 118 | `<h2 style="margin:16px 0">${echapper(q.q)}</h2>` | Énoncé échappé : un texte injecté ne peut pas devenir du HTML. |
| 119 | `<div class="options" id="opts">` | Conteneur des quatre réponses. |
| 120 | <code>${q.opts.map((o, i) =&gt; `</code> | Début du `map` qui transforme chaque option en bouton. |
| 121 | `<button type="button" class="opt" data-i="${i}" aria-label="Réponse ${i + 1} : ${echapper(o)}">` | Vrai bouton ; `data-i` mémorise l'index, `aria-label` donne un libellé explicite. |
| 122 | `<span class="key" aria-hidden="true">${i + 1}</span>${echapper(o)}` | Pastille numérique (cachée aux lecteurs d'écran car déjà dans `aria-label`) + texte échappé. |
| 123 | `</button>`).join('')}` | Ferme le bouton, puis `join('')` fusionne les quatre chaînes en une seule. |
| 124 | `</div>` | Ferme le conteneur d'options. |
| 125 | `<button type="button" class="btn hidden" id="next">Suivant →</button>` | Bouton masqué tant que la question n'est pas répondue. |
| 126 | <code>`;</code> | Fin du template et affectation à `innerHTML`. |
| 127 | `document.querySelectorAll('.opt').forEach(el => el.addEventListener('click', () => answer(Number(el.dataset.i))));` | Attache un écouteur à chaque bouton ; `Number()` convertit `data-i` en nombre. |
| 128 | `document.getElementById('next').addEventListener('click', () => {` | Écouteur du bouton « Suivant ». |
| 129 | `state.idx++;` | Incrémente l'index de question. |
| 130 | `state.answered = false;` | Autorise une nouvelle réponse. |
| 131 | `render();` | Redessine l'écran (et relance le timer). |
| 132 | `});` | Ferme l'écouteur. |
| 133 | `document.querySelector('.opt').focus();` | **Accessibilité** : le focus arrive directement sur la première réponse. |
| 134 | `startTimer();` | Lance le compte à rebours. |
| 135 | `}` | Ferme `render`. |

## Chronomètre et validation (lignes 137 à 173)

| Ligne | Code | Explication |
|---|---|---|
| 136 | *(ligne vide)* | Respiration. |
| 137 | `// Chronomètre : une seconde par tick, expiration automatique de la question.` | Commentaire sur le timer. |
| 138 | `function startTimer() {` | Début du chronomètre. |
| 139 | `state.timeLeft = DUREE;` | Remet 15 secondes à chaque question. |
| 140 | `const el = document.getElementById('timer');` | Capture l'élément une seule fois (le DOM ne change pas pendant le tick). |
| 141 | `state.timer = setInterval(() => {` | Planifie une fonction toutes les 1000 ms ; l'identifiant est stocké dans `state`. |
| 142 | `state.timeLeft--;` | Décrémente d'une seconde. |
| 143 | `if (el) {` | Garde-fou si l'élément a disparu. |
| 144 | `el.textContent = state.timeLeft + 's';` | Met à jour l'affichage, par exemple `9s`. |
| 145 | `if (state.timeLeft <= 5) el.classList.add('danger');` | Passe en rouge durant les 5 dernières secondes. |
| 146 | `}` | Ferme le `if (el)`. |
| 147 | `if (state.timeLeft <= 0) {` | Détecte l'expiration. |
| 148 | `clearInterval(state.timer);` | Arrête le timer pour ne pas appeler `answer()` en boucle. |
| 149 | `if (!state.answered) answer(-1);` | `-1` = « temps écoulé », une valeur qui ne peut pas égaler un index de réponse. |
| 150 | `}` | Ferme le `if` d'expiration. |
| 151 | `}, 1000);` | Période de 1000 ms et fermeture du `setInterval`. |
| 152 | `}` | Ferme `startTimer`. |
| 153 | *(ligne vide)* | Respiration. |
| 154 | `// Enregistre la réponse, colore les options et révèle le bouton « Suivant ».` | Commentaire sur `answer`. |
| 155 | `function answer(i) {` | `i` = index choisi, ou `-1` en cas d'expiration. |
| 156 | `if (state.answered) return;` | Verrou : un deuxième clic ou une touche ne peut pas modifier le score. |
| 157 | `state.answered = true;` | Verrouille immédiatement. |
| 158 | `clearInterval(state.timer);` | Stoppe le chronomètre dès la réponse. |
| 159 | `const q = state.questions[state.idx];` | Récupère la question pour connaître la bonne réponse. |
| 160 | `const correct = i === q.a;` | Comparaison stricte entre index choisi et index attendu. |
| 161 | `if (correct) state.score++;` | Incrémente le score uniquement si correct. |
| 162 | `state.history.push({ q: q.q, chosen: i < 0 ? 'temps écoulé' : q.opts[i], correct, answer: q.opts[q.a] });` | Ajoute une trace complète à la revue finale. |
| 163 | `document.querySelectorAll('.opt').forEach((el, idx) => {` | Parcourt les quatre boutons avec leur index. |
| 164 | `el.disabled = true;` | Désactive le bouton (plus de clic, focus conservé). |
| 165 | `if (idx === q.a) el.classList.add('correct');` | Bonne réponse en vert, même si l'utilisateur s'est trompé. |
| 166 | `else if (idx === i) el.classList.add('wrong');` | Le choix erroné est le seul marqué en rouge. |
| 167 | `});` | Ferme le `forEach`. |
| 168 | `const annonce = document.getElementById('annonce');` | Récupère la région `aria-live`. |
| 169 | `annonce.textContent = correct ? 'Bonne réponse.' : 'Mauvaise réponse.';` | Annonce audible du résultat, sans modifier le visuel. |
| 170 | `const next = document.getElementById('next');` | Récupère le bouton « Suivant ». |
| 171 | `next.classList.remove('hidden');` | Le rend visible. |
| 172 | `next.focus();` | Déplace le focus pour enchaîner au clavier. |
| 173 | `}` | Ferme `answer`. |

## Résultat et accueil (lignes 175 à 240)

| Ligne | Code | Explication |
|---|---|---|
| 174 | *(ligne vide)* | Respiration. |
| 175 | `// Écran final : score, record, boutons et revue détaillée des réponses.` | Commentaire sur `showResult`. |
| 176 | `function showResult() {` | Début de l'écran final. |
| 177 | `const total = state.questions.length;` | Nombre de questions de la partie (utile pour une catégorie courte). |
| 178 | `const pct = (state.score / total * 100).toFixed(0);` | Pourcentage de réussite arrondi. |
| 179 | `const isNew = state.score > state.best;` | Vrai uniquement si le record est battu. |
| 180 | `if (isNew) {` | Bloc de mise à jour du record. |
| 181 | `state.best = state.score;` | Nouveau record en mémoire. |
| 182 | `ecrireBest(state.best);` | Persistance dans `localStorage` (clé de la catégorie). |
| 183 | `}` | Ferme le `if`. |
| 184 | <code>document.getElementById('app').innerHTML = `</code> | Injection du HTML du résultat. |
| 185 | `<div class="center">` | Conteneur centré. |
| 186 | `<h1>Quiz terminé !</h1>` | Titre de fin. |
| 187 | `<div class="score-big">${state.score}/${total}</div>` | Score brut, très visible. |
| 188 | `<p class="muted">${pct} % de bonnes réponses</p>` | Pourcentage. |
| 189 | `${isNew ? '<p class="record">Nouveau record !</p>' : ''}` | Insertion conditionnelle du message de record. |
| 190 | `<p class="muted" style="margin-top:8px">Record ${echapper(state.cat)} : ${state.best}/${total}</p>` | Record de la catégorie, texte échappé. |
| 191 | `<div style="margin-top:24px;display:flex;gap:12px;justify-content:center;flex-wrap:wrap">` | Ligne de trois boutons qui se replie sur mobile. |
| 192 | `<button type="button" class="btn" id="retry">Rejouer</button>` | Relance une partie. |
| 193 | `<button type="button" class="btn secondary" id="review" aria-expanded="false" aria-controls="reviewBox">Voir les réponses</button>` | Bouton de revue avec état accessible. |
| 194 | `<button type="button" class="btn secondary" id="home">Accueil</button>` | Retour à la sélection de catégorie. |
| 195 | `</div>` | Ferme la ligne de boutons. |
| 196 | `<div id="reviewBox" class="hidden" style="margin-top:24px;text-align:left">` | Boîte de revue cachée initialement. |
| 197 | <code>${state.history.map(h =&gt; `</code> | Parcourt l'historique pour construire une ligne par question. |
| 198 | `<div class="review-item">` | Début d'une ligne de revue. |
| 199 | `<b>${echapper(h.q)}</b>` | Intitulé échappé de la question. |
| 200 | `<span style="color:${h.correct ? 'var(--ok)' : 'var(--bad)'}">${echapper(h.chosen)}${h.correct ? '' : ' — ' + echapper(h.answer)}</span>` | Couleur selon réussite ; affiche le choix et, si erreur, la bonne réponse — tout est échappé. |
| 201 | `</div>`).join('')}` | Ferme la ligne et fusionne toutes les lignes. |
| 202 | `</div>` | Ferme la boîte de revue. |
| 203 | `</div>`;` | Ferme le conteneur centré et termine l'affectation. |
| 204 | `document.getElementById('retry').addEventListener('click', startQuiz);` | « Rejouer » garde la catégorie courante. |
| 205 | `document.getElementById('review').addEventListener('click', (e) => {` | Écouteur de la revue. |
| 206 | `const boite = document.getElementById('reviewBox');` | Récupère la boîte. |
| 207 | `boite.classList.toggle('hidden');` | Affiche/masque la revue. |
| 208 | `e.currentTarget.setAttribute('aria-expanded', String(!boite.classList.contains('hidden')));` | Synchronise `aria-expanded` avec l'état réel (true si visible). |
| 209 | `});` | Ferme l'écouteur. |
| 210 | `document.getElementById('home').addEventListener('click', home);` | Retour à l'accueil. |
| 211 | `}` | Ferme `showResult`. |
| 212 | *(ligne vide)* | Respiration. |
| 213 | `// Écran d'accueil : choix de la catégorie, record et bouton de lancement.` | Commentaire sur `home`. |
| 214 | `function home() {` | Début de l'écran d'accueil. |
| 215 | `clearInterval(state.timer);` | Sécurité : si on revient depuis une question, on coupe le timer. |
| 216 | `const total = totalCategorie();` | Total de questions de la catégorie courante. |
| 217 | <code>document.getElementById('app').innerHTML = `</code> | Injection du HTML d'accueil. |
| 218 | `<div class="center">` | Conteneur centré. |
| 219 | `<h1>Quiz Application</h1>` | Titre du jeu. |
| 220 | `<p class="muted">Testez vos connaissances • ${QUESTIONS.length} questions au total</p>` | Nombre total de questions (15), indépendant de la catégorie. |
| 221 | `<p class="muted" style="margin:16px 0">Record ${echapper(state.cat)} : ${Math.min(state.best, total)}/${total}</p>` | `Math.min` évite d'afficher un ancien record de 15 sur une catégorie de 2 questions. |
| 222 | `<div class="chips" id="cats"></div>` | Emplacement des puces de catégories. |
| 223 | `<button type="button" class="btn" id="start" style="margin-top:12px">Commencer</button>` | Bouton de lancement. |
| 224 | `</div>`;` | Ferme le template et l'affectation. |
| 225 | `const cats = document.getElementById('cats');` | Récupère le conteneur des puces. |
| 226 | `CATS.forEach(cat => {` | Une puce par catégorie. |
| 227 | `const el = document.createElement('button');` | Vrai bouton (focusable au clavier). |
| 228 | `el.type = 'button';` | Empêche un comportement de soumission de formulaire. |
| 229 | `el.className = 'chip' + (cat === state.cat ? ' active' : '');` | Classe `active` sur la catégorie choisie. |
| 230 | `el.textContent = cat;` | Libellé ; `textContent` ne parse pas le HTML (donc sûr). |
| 231 | `el.setAttribute('aria-pressed', String(cat === state.cat));` | État de bouton bascule pour les lecteurs d'écran. |
| 232 | `el.addEventListener('click', () => {` | Clic sur une catégorie. |
| 233 | `state.cat = cat;` | Met à jour la catégorie dans l'état. |
| 234 | `state.best = lireBest();` | Recharge le record **de cette catégorie**. |
| 235 | `home();` | Redessine l'accueil avec la nouvelle sélection. |
| 236 | `});` | Ferme l'écouteur de la puce. |
| 237 | `cats.appendChild(el);` | Ajoute la puce au DOM. |
| 238 | `});` | Ferme le `forEach`. |
| 239 | `document.getElementById('start').addEventListener('click', startQuiz);` | « Commencer » lance la partie. |
| 240 | `}` | Ferme `home`. |

## Clavier et point d'entrée (lignes 242 à 256)

| Ligne | Code | Explication |
|---|---|---|
| 241 | *(ligne vide)* | Respiration. |
| 242 | `// Raccourcis clavier : les touches 1 à 4 cliquent la réponse correspondante.` | Commentaire sur les touches 1-4. |
| 243 | `document.addEventListener('keydown', e => {` | Écoute globale des touches. |
| 244 | `if (state.answered || e.altKey || e.ctrlKey || e.metaKey) return;` | Ignore les touches si la question est déjà répondue ou si une combinaison système (Alt/Ctrl/Cmd) est pressée. |
| 245 | `const n = Number(e.key);` | Convertit la touche en nombre ; `Number('a')` donne `NaN`. |
| 246 | `if (Number.isInteger(n) && n >= 1 && n <= TOUCHES) {` | N'accepte que les entiers 1, 2, 3, 4. |
| 247 | `const bouton = document.querySelector('.opt[data-i="' + (n - 1) + '"]');` | La touche 1 cible `data-i="0"`, la touche 4 cible `data-i="3"`. |
| 248 | `if (bouton) {` | Vérifie que la question est bien affichée (pas d'accueil ni de résultat). |
| 249 | `e.preventDefault();` | Évite tout comportement par défaut du navigateur. |
| 250 | `bouton.click();` | Déclenche le **même** chemin qu'un clic souris : une seule source de logique. |
| 251 | `}` | Ferme le `if (bouton)`. |
| 252 | `}` | Ferme le `if` de validation de la touche. |
| 253 | `});` | Ferme l'écouteur `keydown`. |
| 254 | *(ligne vide)* | Respiration. |
| 255 | `// Point d'entrée : on affiche l'accueil dès que le script est chargé.` | Commentaire final. |
| 256 | `home();` | Première exécution : l'accueil s'affiche dès l'ouverture du fichier. |

---

# `start.ps1` — 10 lignes

| Ligne | Code | Explication |
|---|---|---|
| 1 | `# Ouvre le quiz dans le navigateur par defaut : aucun serveur, aucune installation.` | Commentaire French : rappel qu'il n'y a rien à installer. |
| 2 | `# Usage : .\start.ps1` | Commentaire d'utilisation. |
| 3 | `$fichier = Join-Path $PSScriptRoot 'index.html'` | `$PSScriptRoot` = dossier du script ; `Join-Path` construit le chemin absolu vers `index.html`. |
| 4 | `if (-not (Test-Path -LiteralPath $fichier)) {` | Vérifie que le fichier existe avant de l'ouvrir. |
| 5 | `Write-Host "Fichier introuvable : $fichier" -ForegroundColor Red` | Message d'erreur lisible en rouge. |
| 6 | `exit 1` | Code de sortie nonzero : le script signale un échec. |
| 7 | `}` | Ferme le `if`. |
| 8 | `Start-Process -FilePath $fichier` | Windows ouvre le fichier avec l'application associée (le navigateur). |
| 9 | `Write-Host "Quiz ouvert dans le navigateur." -ForegroundColor Green` | Confirmation verte. |
| 10 | `Write-Host "Lance .\status.ps1 pour verifier les fichiers." -ForegroundColor Gray` | Conseille la commande de vérification. |

# `status.ps1` — 18 lignes

| Ligne | Code | Explication |
|---|---|---|
| 1 | `# Verifie la presence des fichiers attendus et l'absence de dependances inutiles.` | Commentaire sur le rôle du script. |
| 2 | `# Usage : .\status.ps1` | Commentaire d'utilisation. |
| 3 | `$root = $PSScriptRoot` | Mémorise le dossier du script pour construire tous les chemins. |
| 4 | ``Write-Host "`n=== FICHIERS DU PROJET ===" -ForegroundColor Cyan`` | Titre de la première section ; `` `n `` est un retour à la ligne. |
| 5 | `$requis = @('index.html', 'style.css', 'script.js', 'README.md', 'start.ps1', 'status.ps1', 'docs\GUIDE.md', 'docs\FICHES.md', 'docs\RECONSTRUCTION.md', 'docs\EXAMEN.md', 'docs\CORRIGE.md', 'docs\ORAL.md')` | Liste des **12 fichiers attendus** : 6 à la racine et 6 dans `docs/`. |
| 6 | `foreach ($fichier in $requis) {` | Parcourt chaque chemin relatif. |
| 7 | `$chemin = Join-Path $root $fichier` | Transforme le chemin relatif en chemin absolu. |
| 8 | `if (Test-Path -LiteralPath $chemin) { Write-Host ("OK   {0}" -f $fichier) -ForegroundColor Green }` | Présent → ligne verte `OK`. |
| 9 | `else { Write-Host ("MANQUANT {0}" -f $fichier) -ForegroundColor Yellow }` | Absent → ligne jaune `MANQUANT`. |
| 10 | `}` | Ferme le `foreach`. |
| 11 | ``Write-Host "`n=== DEPENDANCES ===" -ForegroundColor Cyan`` | Titre de la section dépendances. |
| 12 | `foreach ($elem in @('package.json', 'node_modules')) {` | Liste des éléments qui **ne devraient pas** exister ici. |
| 13 | `if (Test-Path -LiteralPath (Join-Path $root $elem)) { Write-Host ("PRESENT : {0} (inutile ici)" -f $elem) -ForegroundColor Yellow }` | S'ils existent, on le signale : ce projet n'en a pas besoin. |
| 14 | `else { Write-Host ("ABSENT  : {0} (correct)" -f $elem) -ForegroundColor Green }` | Sinon, confirmation verte. |
| 15 | `}` | Ferme le `foreach`. |
| 16 | ``Write-Host "`n=== DOCUMENTATION ===" -ForegroundColor Cyan`` | Titre de la section documentation. |
| 17 | `$docs = Get-ChildItem -LiteralPath (Join-Path $root 'docs') -File -ErrorAction SilentlyContinue` | Liste les fichiers du dossier `docs/` sans erreur s'il manque. |
| 18 | `Write-Host ("Fichiers dans docs/ : {0} (attendu : 6)" -f $docs.Count) -ForegroundColor Gray` | Affiche le nombre trouvé, à comparer à 6. |

---

## Auto-vérification finale

- [ ] `index.html` contient un seul `<main id="app">` et le script en `defer`.
- [ ] `shuffle()` utilise bien un échange destructurant dans une boucle (Fisher-Yates), pas `sort(random)`.
- [ ] Aucune interpolation de texte utilisateur sans `echapper()`.
- [ ] Les réponses et les puces sont des `<button>` ; le focus est déplacé après chaque action.
- [ ] Les touches 1-4 appellent `bouton.click()` et sont ignorées avec Alt/Ctrl/Cmd.
- [ ] Le record est stocké sous `quizBest:<catégorie>` et protégé par `try/catch`.
- [ ] `docs/` contient **exactement** 6 fichiers.
