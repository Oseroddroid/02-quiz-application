# Fiches de synthèse — Projet 02 : Quiz Application

## 1. Vue d'ensemble

```mermaid
flowchart TD
    H[Accueil : catégorie + record] -->|Commencer| S[startQuiz]
    S --> M[shuffle : Fisher-Yates]
    M --> R[render]
    R --> Q[Question + 4 boutons]
    Q --> T[startTimer : 15 s]
    Q --> A[answer : clic ou touche 1-4]
    T -->|timeout| A
    A --> N[Suivant]
    N -->|idx++| R
    R -->|idx >= total| F[showResult]
    F --> L[localStorage : record par catégorie]
    F --> V[Revue des réponses]
    F --> H
```

**Les 3 écrans et la fonction qui les produit :**

| Écran | Fonction | Ce qui est affiché |
|---|---|---|
| Accueil | `home()` | Titre, record de la catégorie, puces, bouton Commencer |
| Question | `render()` | Stats, barre de progression, énoncé, 4 boutons, timer |
| Résultat | `showResult()` | Score, pourcentage, record, Rejouer / Revue / Accueil |

---

## 2. Diagramme d'états du jeu

```mermaid
stateDiagram-v2
    [*] --> Accueil
    Accueil --> Question : Commencer
    Question --> Repondu : clic / touche 1-4 / timeout
    Repondu --> Question : Suivant (idx++)
    Question --> Resultat : idx >= total
    Resultat --> Question : Rejouer
    Resultat --> Accueil : Accueil
    Accueil --> Accueil : changer de catégorie
```

---

## 3. Séquence d'une réponse

```mermaid
sequenceDiagram
    participant U as Utilisateur
    participant D as document (keydown/click)
    participant A as answer()
    participant S as state
    participant DOM as #app

    U->>D: touche « 3 »
    D->>D: n = 3, bouton data-i="2"
    D->>A: bouton.click()
    A->>S: answered = true, clearInterval(timer)
    A->>S: score++ si i === q.a
    A->>S: history.push(...)
    A->>DOM: disable + classes correct/wrong
    A->>DOM: annonce.textContent + next.focus()
    U->>DOM: clic « Suivant »
    DOM->>S: idx++, answered = false
    DOM->>DOM: render() → nouveau timer
```

---

## 4. La variable `state` — les 9 propriétés

| Propriété | Type | Rôle | Réinitialisée par |
|---|---|---|---|
| `idx` | nombre | Index de la question courante (0-based) | `startQuiz()` |
| `score` | nombre | Bonnes réponses de la partie | `startQuiz()` |
| `answered` | booléen | Verrou anti-double-réponse | `startQuiz()` / bouton Suivant |
| `history` | tableau | Traces pour la revue finale | `startQuiz()` |
| `questions` | tableau | Questions mélangées de la partie | `startQuiz()` |
| `timer` | identifiant | Handle du `setInterval` | `clearInterval()` partout |
| `timeLeft` | nombre | Secondes restantes | `startTimer()` |
| `cat` | chaîne | Catégorie choisie | clic sur une puce |
| `best` | nombre | Record de la catégorie | `lireBest()` |

---

## 5. Les catégories

```text
CATS = ['Tous', ...new Set(QUESTIONS.map(q => q.cat))]
```

| Catégorie | Nombre de questions | Clé localStorage |
|---|---|---|
| Tous | 15 | `quizBest:Tous` |
| Géographie | 4 | `quizBest:Géographie` |
| Science | 3 | `quizBest:Science` |
| Informatique | 3 | `quizBest:Informatique` |
| Art | 1 | `quizBest:Art` |
| Histoire | 1 | `quizBest:Histoire` |
| Sport | 1 | `quizBest:Sport` |
| Littérature | 1 | `quizBest:Littérature` |
| Maths | 1 | `quizBest:Maths` |

> Pourquoi une clé par catégorie ? Un record de 15/15 obtenu sur « Tous » n'aurait aucun sens affiché comme « 15/1 » sur « Art ».

---

## 6. Correspondance touches / réponses

| Touche clavier | `data-i` | `q.opts[i]` | Action |
|---|---|---|---|
| `1` | 0 | première réponse | `bouton.click()` |
| `2` | 1 | deuxième réponse | `bouton.click()` |
| `3` | 2 | troisième réponse | `bouton.click()` |
| `4` | 3 | quatrième réponse | `bouton.click()` |

Garde-fous : `state.answered` (déjà répondu), `Alt`/`Ctrl`/`Meta` (raccourcis système), `Number.isInteger` (lettres ignorées).

---

## 7. Le chronomètre en chiffres

| Instant | `timeLeft` | Affichage | Classe CSS |
|---|---|---|---|
| Démarrage | 15 | `15s` | `timer` |
| 10 s écoulées | 5 | `5s` | `timer danger` (rouge) |
| 14 s écoulées | 1 | `1s` | `timer danger` |
| 15 s écoulées | 0 | `0s` puis `answer(-1)` | timer arrêté |

`answer(-1)` enregistre `chosen: 'temps écoulé'` : `-1` ne peut jamais être égal à un index de réponse valide (0 à 3).

---

## 8. Tableau des fonctions

| Fonction | Paramètre | Retourne | Effet de bord principal |
|---|---|---|---|
| `cleBest()` | aucun | chaîne | aucun |
| `lireBest()` | aucun | nombre | aucun (lecture localStorage protégée) |
| `ecrireBest(valeur)` | nombre | rien | écrit dans `localStorage` |
| `echapper(texte)` | valeur | chaîne sûre | aucun |
| `shuffle(tableau)` | tableau | copie mélangée | aucun (tableau d'origine intact) |
| `totalCategorie()` | aucun | nombre | aucun |
| `startQuiz()` | aucun | rien | réinitialise `state`, appelle `render()` |
| `render()` | aucun | rien | réécrit `#app`, pose les écouteurs, lance le timer |
| `startTimer()` | aucun | rien | crée `setInterval` |
| `answer(i)` | index ou -1 | rien | score, `history`, couleurs, focus |
| `showResult()` | aucun | rien | écrit le résultat, met à jour le record |
| `home()` | aucun | rien | écrit l'accueil, crée les puces |

---

## 9. Vocabulaire à connaître

| Terme | Définition dans ce projet |
|---|---|
| **État** | Objet `state` unique qui contient toutes les données du jeu. |
| **Rendu** | Reconstruction complète du HTML d'un écran avec `innerHTML`. |
| **`setInterval`** | Fonction qui répète une callback toutes les N millisecondes ; renvoie un identifiant à annuler avec `clearInterval`. |
| **Fisher-Yates** | Algorithme de mélange équitable : pour `i` de la fin vers 1, échanger avec un `j` pris au hasard dans `[0, i]`. |
| **Biais de `sort(random)`** | Le comparateur n'est pas cohérent : certaines permutations sont plus probables que d'autres. |
| **Échappement** | Remplacer `& < > " '` par leurs entités HTML avant injection dans le DOM. |
| **XSS** | Injection de code exécutable via du texte non échappé. |
| **`aria-live`** | Région que le lecteur d'écran annonce quand son texte change. |
| **`aria-pressed`** | Indique si un bouton bascule est actif (`true`/`false`). |
| **`localStorage`** | Stockage clé/valeur texte du navigateur, persistant après fermeture. |
| **`focus()`** | Déplace le curseur clavier vers un élément (ici la première réponse). |
| **`hoisting`** | Les fonctions déclarées avec `function` sont disponibles avant leur ligne d'écriture. |
| **`slice()`** | Copie superficielle d'un tableau ; évite de modifier `QUESTIONS`. |
| **`toFixed(0)`** | Formate un nombre avec 0 décimale et renvoie une chaîne. |

---

## 10. Arbre des fichiers

```text
02-quiz-application/
├── index.html          ← <main id="app"> vide, script en defer
├── style.css           ← variables, carte, boutons, focus-visible
├── script.js           ← 15 questions, state, fonctions, clavier
├── README.md
├── start.ps1           ← ouvre index.html
├── status.ps1          ← vérifie 12 fichiers et l'absence de dépendances
└── docs/               ← exactement 6 fichiers
    ├── GUIDE.md
    ├── FICHES.md
    ├── RECONSTRUCTION.md
    ├── EXAMEN.md
    ├── CORRIGE.md
    └── ORAL.md
```

---

## 11. Règles d'or à réciter

1. **Un seul état** : on ne lit jamais une information dans le DOM pour décider, on lit `state`.
2. **Toujours `clearInterval`** avant de redessiner l'écran.
3. **Toujours `echapper`** avant `innerHTML`.
4. **Une seule logique de réponse** : le clavier appelle `bouton.click()`, il ne duplique pas `answer()`.
5. **Record par catégorie** : clé `quizBest:<cat>`, lue avec `Number(...) || 0` et protégée par `try/catch`.
