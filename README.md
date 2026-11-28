# Projet 02 — Quiz Application (HTML + CSS + JavaScript)

Quiz de culture générale **sans aucune dépendance** : 15 questions, 4 réponses par question, chronomètre de 15 secondes, catégories, score, record local et revue des réponses.

## Démarrage

Aucune installation, aucun serveur, aucun `npm install` :

1. Ouvre simplement `index.html` dans ton navigateur (double-clic), **ou**
2. Lance le script Windows :

```powershell
.\start.ps1
```

Le script ouvre le fichier dans le navigateur par défaut. Le jeu fonctionne même en `file://` : toutes les données sont dans le fichier `script.js`.

```powershell
.\status.ps1   # vérifie la présence des 12 fichiers attendus et l'absence de dépendances
```

## Commandes utiles

| Action | Résultat |
|---|---|
| Cliquer une réponse (ou toucher `1`, `2`, `3`, `4`) | Valide la réponse, colore la bonne et la mauvaise |
| `Entrée` ou `Espace` sur une réponse focusée | Valide aussi la réponse (vrai bouton HTML) |
| Bouton « Suivant » | Passe à la question suivante |
| Bouton « Voir les réponses » | Affiche la revue complète en fin de partie |

## Fonctionnalités

- **Catégories** : « Tous » + 9 catégories construites automatiquement avec `Set`.
- **Mélange équitable** : Fisher-Yates, chaque permutation a la même probabilité.
- **Chronomètre** : 15 s par question, rouge à partir de 5 s, réponse automatique « temps écoulé » à 0.
- **Score et record** : record mémorisé **par catégorie** dans `localStorage` (`quizBest:Tous`, `quizBest:Science`, …), avec `try/catch` si le stockage est indisponible.
- **Sécurité** : tout texte variable passe par `echapper()` avant `innerHTML`.
- **Accessibilité** : vrais boutons, focus déplacé vers la première réponse puis vers « Suivant », `aria-label`, `aria-pressed`, `aria-expanded`, annonce `role="status"`.

## Structure

```text
02-quiz-application/
├── index.html     ← unique conteneur <main id="app">
├── style.css      ← thème, cartes, boutons, focus clavier
├── script.js      ← données, état, timer, score, rendu, clavier
├── README.md
├── start.ps1
├── status.ps1
└── docs/          ← exactement 6 documents de révision
```

## Les 6 documents

| Fichier | Contenu |
|---|---|
| `docs/GUIDE.md` | Explication **ligne par ligne** des 5 fichiers de code |
| `docs/FICHES.md` | Schémas Mermaid, tables d'états et vocabulaire |
| `docs/RECONSTRUCTION.md` | Exercices à trous à recopier de mémoire |
| `docs/EXAMEN.md` | Examen noté sur **40**, à faire sans regarder le code |
| `docs/CORRIGE.md` | Corrigé détaillé, à ouvrir **après** l'examen |
| `docs/ORAL.md` | Script d'explication orale de 5 à 7 minutes |

## Parcours recommandé

1. Lire `docs/FICHES.md` (10 min).
2. Lire `docs/GUIDE.md` en suivant l'ordre des fichiers.
3. Jouer une partie complète dans le navigateur.
4. Recopier les fichiers à partir de `docs/RECONSTRUCTION.md`.
5. Passer `docs/EXAMEN.md` puis comparer avec `docs/CORRIGE.md`.
6. Réciter `docs/ORAL.md` sans regarder le code.

> Ce projet n'utilise **ni MongoDB, ni serveur, ni paquet npm**. Rien à installer.
