# Corrigé détaillé — Projet 02 : Quiz Application

> À n'ouvrir qu'après avoir passé `EXAMEN.md`. Pour les questions de code, une solution équivalente est acceptée.

## Partie A — Compréhension (10 pts)

**1. (1)** `defer` exécute le script **après** l'analyse complète du HTML. Sans lui, `document.getElementById('app')` pourrait tomber sur `null` car le `<main>` n'existerait pas encore.

**2. (1)** `state` contient `idx`, `score`, `answered`, `history`, `questions`, `timer`, `timeLeft`, `cat` et `best`. Un objet unique évite les incohérences : `render()`, `answer()` et `showResult()` lisent et écrivent toujours la même source de vérité.

**3. (1)** Le comparateur `() => Math.random() - 0.5` n'est pas cohérent : le même couple d'éléments peut être comparé plusieurs fois avec des résultats différents. Le tri en déduit un ordre qui n'est pas uniforme : certaines permutations sont plus probables. Fisher-Yates tire chaque échange dans un intervalle qui rétrécit, ce qui garantit une probabilité égale.

**4. (1)** `answered` est le verrou anti-double-réponse. Il est testé dans `answer()` (ligne 156 : `if (state.answered) return;`) et dans l'écouteur clavier (ligne 244) pour ignorer les touches après validation.

**5. (1)** Parce qu'aucun index de réponse valide n'est négatif : les index vont de 0 à 3. Ainsi `i === q.a` est forcément faux, le score n'augmente pas, et `i < 0` permet d'afficher « temps écoulé » dans l'historique.

**6. (1)** `innerHTML` interprète le texte comme du HTML. Sans échappement, un texte contenant `<script>` ou `<img onerror=...>` serait exécuté (XSS). `echapper()` transforme `& < > " '` en entités inoffensives.

**7. (1)** Une catégorie courte ne peut pas atteindre 15 : avec une clé unique, le record 15/15 de « Tous » serait affiché comme 15/1 sur « Art ». Une clé par catégorie (`quizBest:Art`, `quizBest:Science`) rend le record comparable.

**8. (1)** `render()` est appelé à chaque question et à chaque nouvelle partie. Sans `clearInterval`, l'ancien `setInterval` continuerait à tourner et plusieurs timers décrémenteraient `timeLeft` en parallèle.

**9. (1)** `Math.min(state.best, total)` évite d'afficher un record plus grand que le nombre de questions de la catégorie, par exemple « 15/1 » si un record obsolète reste dans le stockage.

**10. (1)** Le focus sur la première réponse permet de jouer immédiatement au clavier (Entrée/Espace, ou touches 1-4). Le focus sur « Suivant » après la réponse permet d'enchaîner sans chercher le bouton.

---

## Partie B — Prédiction de comportement (8 pts)

**11. (2)** Rien ne change. La touche `4` est bien convertie en `n = 4` et le bouton `data-i="3"` est trouvé, mais `answer()` commence par `if (state.answered) return` : le verrou empêche toute seconde réponse. Le score, les couleurs et le bouton « Suivant » restent inchangés.

**12. (2)** Quatre actions : (1) `state.timeLeft--` rend 0 et le texte passe à `0s` avec la classe `danger` ; (2) `clearInterval(state.timer)` arrête le tic ; (3) `answer(-1)` est appelé car `state.answered` est encore `false` ; (4) `answer()` verrouille, n'incrémente pas le score, ajoute `chosen: 'temps écoulé'` à l'historique, colore la bonne réponse en vert et révèle « Suivant ».

**13. (2)** Le navigateur interprète `<img ...>` comme une vraie balise. L'attribut `onerror` est exécuté : c'est une faille XSS. Avec `echapper()`, le texte devient `&lt;img src=x onerror=alert(1)&gt;`, affiché littéralement et jamais exécuté.

**14. (2)** L'accueil affiche « Record : 0/1 ». En cliquant sur « Art », `state.cat` devient `'Art'` puis `state.best = lireBest()` lit la clé `quizBest:Art`. Comme seule la clé `quizBest:Tous` contenait 15, la valeur lue est 0. `totalCategorie()` renvoie 1 et `Math.min(0, 1)` reste 0 : aucune incohérence.

---

## Partie C — Écriture de mémoire (14 pts)

**15. (4) — Fisher-Yates**

```js
function shuffle(tableau) {
  const copie = tableau.slice();
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}
```

Points clés : `slice()` ne modifie pas `QUESTIONS` ; `i` descend jusqu'à 1 ; `j` est uniforme dans `[0, i]` ; l'échange destructurant évite une variable temporaire.

**16. (3) — Échappement**

```js
function echapper(texte) {
  return String(texte)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}
```

L'ordre est essentiel : `&` doit être remplacé **en premier**, sinon les entités créées ensuite (`&lt;`) verraient leur `&` rééchappé.

**17. (4) — Chronomètre**

```js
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
```

**18. (3) — Touches 1 à 4**

```js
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
```

Le clavier ne duplique pas la logique : il déclenche le même écouteur `click` que la souris.

---

## Partie D — Débogage (5 pts)

**19. (1)** Il manque `clearInterval(state.timer);` dans `answer()` (juste après `state.answered = true`). Sans cela, le timer continue et appelle encore `answer(-1)` alors que la question est figée.

**20. (1)** Il manque la garde `if (state.answered) return;` en première ligne de `answer()`. Elle rend la fonction idempotente.

**21. (1)** Il faut créer des boutons : `document.createElement('button')` avec `el.type = 'button'` (ou écrire `<button type="button" class="chip">` dans le template). Un `<div>` n'est pas focusable au clavier.

**22. (1)** Deux précautions oubliées : (a) la clé de stockage doit dépendre de la catégorie (`'quizBest:' + state.cat`) ; (b) l'affichage doit plafonner le record avec `Math.min(state.best, total)`.

**23. (1)** Il manque la synchronisation dans l'écouteur :

```js
e.currentTarget.setAttribute('aria-expanded', String(!boite.classList.contains('hidden')));
```

`aria-expanded` doit refléter l'état **après** le `classList.toggle`.

---

## Partie E — Explication orale (3 pts)

**24. (3)** Réponse attendue (les cinq éléments cités suffisent) :

> « Le fichier `index.html` charge `script.js` avec `defer` et fournit le `<main id="app">`. Quand l'utilisateur presse `3`, l'écouteur global `document.addEventListener('keydown')` convertit `e.key` en nombre, vérifie qu'il est entre 1 et `TOUCHES` et qu'aucune touche système n'est pressée. Il calcule `n - 1 = 2`, sélectionne le bouton `.opt[data-i="2"]` et appelle `bouton.click()`. Cet appel déclenche exactement le même écouteur que la souris, donc `answer(2)` est exécuté une seule fois. `answer()` vérifie `state.answered`, arrête le timer avec `clearInterval`, compare `2` à `q.a`, incrémente éventuellement `state.score`, pousse une trace dans `state.history`, ajoute les classes `correct`/`wrong` définies dans `style.css`, annonce le résultat via `aria-live` et donne le focus au bouton « Suivant ». Le prochain `render()` reconstruit l'écran à partir de `state`. »

Barème : 1 pt pour la chaîne clavier → `click()`, 1 pt pour le rôle de `state` et d'`answer()`, 1 pt pour les effets DOM/CSS/accessibilité.

---

## Grille de rattrapage

| Score obtenu | Action |
|---|---|
| < 20/40 | Relire `GUIDE.md` dans l'ordre, puis refaire la reconstruction complète. |
| 20–29/40 | Relire uniquement les sections du guide correspondant aux questions ratées. |
| 30–34/40 | Refaire les questions C de mémoire le lendemain. |
| ≥ 35/40 | Passer au projet 04 — Portfolio Builder. |
