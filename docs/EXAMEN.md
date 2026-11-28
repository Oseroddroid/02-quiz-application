# Examen — Projet 02 : Quiz Application

**Règle :** ferme tous les fichiers de code. Tu as le droit de regarder `FICHES.md` uniquement pour la question 1.
Corrigé dans `CORRIGE.md`, à n'ouvrir **qu'à la fin**.

Durée cible : 30–35 min. Barème : **/40**.

| Partie | Thème | Points |
|---|---|---|
| A | Compréhension | 10 |
| B | Prédiction de comportement | 8 |
| C | Écriture de mémoire | 14 |
| D | Débogage | 5 |
| E | Explication orale | 3 |
| | **Total** | **40** |

---

## Partie A — Compréhension (10 pts)

Réponds en une ou deux phrases maximum.

1. Pourquoi le `<script>` de `index.html` porte-t-il l'attribut `defer` ? **(1)**
2. Que contient l'objet `state` et pourquoi n'utiliser qu'un seul objet pour tout le jeu ? **(1)**
3. Pourquoi `sort(() => Math.random() - 0.5)` donne-t-il un mélange biaisé ? **(1)**
4. À quoi sert exactement `state.answered` ? Cite les deux endroits qui le testent. **(1)**
5. Pourquoi passer `-1` à `answer()` quand le temps est écoulé ? **(1)**
6. Pourquoi faut-il appeler `echapper()` avant chaque interpolation dans `innerHTML` ? **(1)**
7. Pourquoi le record est-il stocké sous `quizBest:Science` et non sous une clé unique ? **(1)**
8. Pourquoi `render()` commence-t-il par `clearInterval(state.timer)` ? **(1)**
9. Que protège l'expression `Math.min(state.best, total)` dans `home()` ? **(1)**
10. Pourquoi déplacer le focus vers la première réponse, puis vers « Suivant » ? **(1)**

---

## Partie B — Prédiction de comportement (8 pts)

Pour chaque situation, dis ce qui se passe **et pourquoi**.

11. Une question est affichée. L'utilisateur clique sur la réponse 2, puis appuie sur la touche `4`. Que se passe-t-il ? **(2)**
12. Le chronomètre atteint 0 sans réponse. Décris précisément les quatre actions qui suivent. **(2)**
13. On supprime `echapper()` et on injecte directement une question contenant `<img src=x onerror=alert(1)>`. Que se passe-t-il ? **(2)**
14. Le joueur a obtenu 15/15 sur « Tous », puis choisit la catégorie « Art » (1 question). Quel record est affiché, et pourquoi ? **(2)**

---

## Partie C — Écriture de mémoire (14 pts)

**Interdiction de copier.** Écris le code requis de mémoire.

15. Écris la fonction `shuffle(tableau)` complète avec un vrai Fisher-Yates : copie du tableau, boucle de la fin vers 1, tirage de `j`, échange destructurant, retour. **(4)**

16. Écris la fonction `echapper(texte)` complète avec les cinq remplacements dans le bon ordre. **(3)**

17. Écris la fonction `startTimer()` complète : remise à `DUREE`, récupération de l'élément, `setInterval`, décrément, texte, classe `danger` à 5, arrêt et `answer(-1)` à 0, période 1000 ms. **(4)**

18. Écris l'écouteur `keydown` complet : garde sur `answered` et Alt/Ctrl/Meta, conversion de `e.key`, validation entier 1-4, sélection de `.opt[data-i="..."]`, `preventDefault()` et `click()`. **(3)**

---

## Partie D — Débogage (5 pts)

19. Le chronomètre continue de tourner après la réponse et affiche des valeurs négatives. Quelle ligne manque dans `answer()` ? **(1)**
20. Un double-clic sur la même réponse augmente le score deux fois. Quelle garde manque ? **(1)**
21. Les catégories sont des `<div>` : on ne peut pas les atteindre avec Tab. Quelle correction ? **(1)**
22. L'accueil affiche « Record : 15/1 » pour la catégorie « Art ». Quelles deux précautions du code ont été oubliées ? **(1)**
23. Le bouton « Voir les réponses » affiche bien la revue, mais `aria-expanded` reste à `false`. Quelle ligne manque ? **(1)**

---

## Partie E — Explication orale (3 pts)

24. En 60 secondes, explique le trajet complet d'une touche `3` jusqu'à l'affichage du score. Cite au moins **cinq** éléments parmi : `index.html`, `script.js`, `document.addEventListener('keydown')`, `bouton.click()`, `answer()`, `state`, `render()`, `style.css`. **(3)**

---

## Barème détaillé pour les questions de code

| Question | Points répartis |
|---|---|
| 15 | copie `slice()` 1 · boucle `i > 0` 1 · `j = Math.floor(Math.random()*(i+1))` 1 · échange destructurant + retour 1 |
| 16 | `String()` 0,5 · `&` en premier 0,5 · `<` et `>` 1 · `"` et `'` 1 |
| 17 | `timeLeft = DUREE` 0,5 · `setInterval` + stockage 1 · décrément + texte + `danger` 1 · expiration + `clearInterval` + `answer(-1)` 1 · période 1000 0,5 |
| 18 | garde `answered` + modificateurs 1 · conversion + `Number.isInteger` et bornes 1 · sélecteur `data-i` + `preventDefault` + `click` 1 |

---

## Comment auto-évaluer sans tricher

- Note ta réponse avant d'ouvrir `CORRIGE.md`.
- Pour le code : compare **l'intention**, pas les mots exacts. Une variable nommée différemment mais qui fait la même chose = réussi.
- Si tu as < 30/40 : relis uniquement les lignes du `GUIDE.md` correspondant aux questions ratées, puis refais l'examen le lendemain.
- Si tu as ≥ 35/40 : tu peux passer au projet 04.
