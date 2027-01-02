# Bouncy Buddy

Quiz quotidien sur les jeux vidéo, les memes et la culture internet.
Réponds vite, vise les réponses rares et garde la jauge de hype bien haute.

- 6 questions de 40 secondes, autant de réponses que possible
- Une réponse rare rapporte plus et fait monter la hype (points ×2, puis ×3)
- Une partie du jour, la même pour tous les joueurs d'une même langue. Avec un compte : une seule par jour, sur tous les appareils et dans toutes les langues
- 4 langues avec leurs propres références : français, anglais, espagnol, portugais

## Jouer

Ouvre `index.html` dans un navigateur. Il n'y a rien à installer ni à compiler.

## Mettre en ligne avec GitHub Pages

Dans le dépôt : **Settings > Pages > Deploy from a branch**, branche `main`, dossier `/ (root)`, puis **Save**.

## Changer d'adresse

L'adresse du jeu est https://bouncybuddygame.com/. Le fichier `CNAME` la donne à GitHub Pages : ne le supprime pas.

1. Dans `index.html`, change les lignes `canonical`, `og:url` et `og:image` (garde `apercu.png` à la fin). L'image et le texte de partage prennent l'adresse dans `og:image`. Change aussi la ligne `canonical` de `aide.html` et de `confidentialite.html`.
2. Dans Supabase, **Authentication > URL Configuration**, ajoute la nouvelle adresse. Sinon, la connexion Google ne revient pas au jeu.

La sauvegarde du navigateur est liée à l'adresse : un joueur sans compte ne retrouve pas sa série ni son aura sur la nouvelle.

## Design

Le jeu a deux designs, l'ancien et le nouveau. Le nouveau a deux versions :

- **Ordinateur** (`bureau.css`) : une fenêtre d'au moins 1024 x 600, avec une souris.
- **Téléphone** (`telephone.css`) : tout le reste, donc les téléphones, les petites fenêtres et les tablettes, même couchées.

- **Réglage** : `DESIGN` dans `config.js`, à `'nouveau'`. Même jeu, mêmes comptes et même sauvegarde dans les deux designs. `'ancien'` redonne l'ancien design partout, sur téléphone et sur ordinateur. Ne retire pas les anciens styles : le nouveau design s'appuie dessus.
- **Comparer sans rien changer** : ajoute `?design=ancien` ou `?design=nouveau` à l'adresse du jeu. Le choix reste actif dans l'onglet, même après la connexion Google. L'autre paramètre l'annule, et fermer l'onglet aussi.

Pour revenir à l'ancien design :

1. Le plus simple : mets `const DESIGN='ancien';` dans `config.js`, et change le `?v=` de `config.js` dans `index.html`, `aide.html` et `confidentialite.html`.
2. Sinon, reprends le tag `ancien-design` : c'est `main` juste avant le nouveau design, donc sans aucun changement fait ensuite.

Le nouveau design couvre tous les écrans, les fenêtres (règles, compte, nom, mode dev, Stats) et les pages `aide.html` et `confidentialite.html`. Le calendrier y est un écran entier, posé par-dessus l'écran en cours. Les tailles viennent de deux maquettes, 1440 x 810 sur ordinateur et 390 x 720 sur téléphone : `--u` est un pixel de la maquette et grandit avec la fenêtre. Un texte trop long passe à la taille suivante (`palier` dans `bureau.js`).

**Calendrier** : il montre la semaine en cours et les semaines passées, jamais les suivantes. Un jour terminé devient un bouton « Revoir », qui ouvre son résultat sans rien changer au score, à l'aura, aux jetons, à la série, aux stats ni au classement. Avec un compte, la partie est lue dans la base au moment du clic ; `sv.jj` garde seulement la liste des jours qui ont une partie. Sans compte, le navigateur garde les 60 dernières parties de chaque langue dans `maxaura-parties`, rangées par sauvegarde pour ne jamais mélanger deux joueurs. L'ancien design garde son calendrier d'avant.

Sur téléphone, pendant une question, `telephone.js` mesure la place au-dessus du clavier (`visualViewport`) et range tout dedans. Les noms des objets de l'avatar (`NOMS`) suivent l'ordre de `LOCK` dans `avatar.js` : si tu ajoutes un objet, ajoute son nom dans les 4 langues.

Si tu changes un de ces fichiers, change son `?v=` dans `index.html`, `aide.html` et `confidentialite.html`.

## Fichiers

| Fichier | Contenu |
|---|---|
| `index.html` | Page et styles |
| `ui.js` | Textes de l'interface dans chaque langue |
| `data.js` | Questions et réponses |
| `more.js` | Réponses de niche ajoutées à chaque question |
| `cult.js` | Thèmes de culture pop et wikis consultés en direct |
| `themes.js`, `themes2.js`, `themes3.js` | Thèmes simples |
| `genz.js` | Thèmes gen Z et vannes sous les questions |
| `semaine.js` | Thèmes sport, internet, musique et marques, et calendrier de la semaine du 28 décembre 2026 (`SEMAINE`) |
| `semaines/` | Un fichier par semaine depuis le 4 janvier 2027, la semaine de secours, l'historique et les sources |
| `outils/semaine.mjs` | Prépare et teste les semaines (il faut Node 20 ou plus, rien d'autre à installer) |
| `.claude/skills/semaine/` | La commande `/semaine` pour Claude Code |
| `avatar.js` | Dessin de l'avatar, éléments à débloquer et textes du classement |
| `son.js` | Bruitages doux, synthétisés par le navigateur |
| `partage.js` | Bouton « Partager » : image du score dessinée par le navigateur, textes et copie |
| `apercu.png` | Image fixe de l'aperçu, quand on colle le lien du jeu dans une conversation |
| `aide.html` | Page d'aide dans les 4 langues, avec le courriel |
| `config.js` | Adresses du suivi mondial et des comptes, et choix du design (`DESIGN`) |
| `bureau.css`, `bureau.js` | Nouveau design : styles sur ordinateur, puis menu, textes et tailles des deux versions. Sans effet dans l'ancien design |
| `telephone.css`, `telephone.js` | Nouveau design sur téléphone et tablette : styles, menu du bas, réglages, clavier et noms des objets |
| `comptes.js` | Comptes facultatifs, chargé seulement hors du mode développeur |
| `comptes.sql` | Tables et règles d'accès des comptes, à lancer une fois dans Supabase |
| `partie-unique.sql` | Une seule partie par jour et par compte, à lancer après `comptes.sql` |
| `pseudos.sql` | Noms d'utilisateur : règles, insultes et noms réservés, à lancer après `comptes.sql` |
| `developpeurs.sql` | Comptes qui ont droit à la page Stats, au mode développeur, au badge DEV et à la liasse de billets, à lancer après `comptes.sql` et avant `suivi.sql` |
| `supabase.js` | Bibliothèque officielle supabase-js 2.121.0 (licence MIT), chargée seulement si un compte est utilisé |
| `confidentialite.html` | Page de confidentialité dans les 4 langues |
| `google8fc4210cfe02143a.html` | Preuve pour Google que le site est à nous. Ne pas supprimer ni modifier |
| `suivi.sql` | Base du suivi, des trois classements et des jetons, à lancer une fois dans Supabase |
| `classements.sql` | Passage de l'ancien classement aux trois classements, seulement si `suivi.sql` a été lancé avant le 1er janvier 2027 |
| `badge-dev.sql` | Badge DEV et liasse de billets, seulement si `suivi.sql` a été lancé avant le badge. À relancer si `classements.sql` est relancé |
| `numeros.sql` | Questions au-delà du numéro 99, seulement si `suivi.sql` a été lancé avant les semaines |
| `securite.sql` | Protections contre les faux scores, les envois en masse et les tricheurs masqués. À lancer après tous les autres, sauf `badge-og.sql` et `stats.sql`, et à relancer chaque fois que l'un d'eux est relancé, toujours suivi de `badge-og.sql` |
| `badge-og.sql` | Badge OG et tuque OG des 100 premiers joueurs, à lancer juste après `securite.sql`, et à relancer chaque fois que `securite.sql` est relancé |
| `stats.sql` | Totaux anonymes de la page Stats et leur lecture réservée aux développeurs, à lancer après `securite.sql`. Rien à refaire si un autre fichier est relancé |
| `tableau.js` | Page Stats, chargée seulement quand un développeur l'ouvre |
| `game.js` | Règles, jauge, scores, animation de la foule et compteurs anonymes (`mesure`) |
| `dev.js` | Panneau du mode développeur, chargé seulement quand il est actif |

## Les semaines

- **Lundi à samedi** : un thème par jour, 6 questions, les mêmes dans les 4 langues. **Dimanche** : le récap, avec une question de chaque jour.
- Un thème ou une question ne revient jamais. `semaines/historique.md` garde la liste, et le test bloque les répétitions.
- Chaque semaine a son fichier, nommé avec la date du lundi : `semaines/2027-01-04.js`. Le jeu change de thème tout seul chaque jour, et le calendrier garde les anciennes semaines.
- Si une semaine n'a pas été préparée, le jeu prend `semaines/secours.js`. Il faut toujours 2 semaines d'avance et un secours.
- Chaque réponse a sa source dans `semaines/sources/`. Sans source, elle est retirée.
- Une semaine doit être en ligne avant le dimanche qui la précède, 10 h UTC (5 h au Québec l'hiver) : le lundi commence d'abord à l'autre bout du monde.
- Ne change pas une semaine déjà commencée, sauf pour corriger une erreur.

### Préparer une semaine

Ouvre le projet dans Claude Code et tape `/semaine`, avec les mots refusés si tu en as (Supabase, **Table Editor > misses**). Claude propose les thèmes et les questions, attend ton choix, vérifie les réponses, teste les 7 jours et ne publie rien sans ton OK.

Les mêmes outils, à la main :

```
node outils/semaine.mjs etat                  semaines prêtes et prochaine à préparer
node outils/semaine.mjs banque                questions déjà dans le jeu et jamais sorties
node outils/semaine.mjs sources 2027-01-04    vérifie chaque réponse sur Wikipédia
node outils/semaine.mjs liste                 met à jour le calendrier et l'historique
node outils/semaine.mjs teste 2027-01-04      teste les 7 jours dans les 4 langues
```

## Activer le suivi mondial

1. Crée un projet gratuit sur supabase.com.
2. Dans **SQL Editor**, colle le contenu de `suivi.sql`, puis **Run**.
3. Fais pareil avec `securite.sql`, puis `badge-og.sql`, puis `stats.sql` pour la page Stats. La requête à la fin de chaque fichier vérifie que tout est en place.
4. Dans `config.js`, `SUIVI` reprend l'adresse et la clé publique de `COMPTES`. Ne mets jamais la clé `service_role` ou secrète.

Ce suivi des réponses n'enregistre que des compteurs anonymes par question et par réponse, et les mots refusés. Seuls les joueurs connectés le font avancer : chaque question compte une fois par jour et par compte. Pour cela, la table `envois` garde une ligne par compte, avec les questions déjà comptées dans la journée.
Le même fichier crée les classements mondiaux : nom d'utilisateur, avatar et scores, seulement pour les joueurs connectés qui choisissent d'y entrer. Il faut donc le même projet Supabase dans `SUIVI` et `COMPTES`, avec `comptes.sql`, `pseudos.sql` et `developpeurs.sql` déjà lancés.

**Ordre pour une nouvelle installation** : `comptes.sql`, `partie-unique.sql`, `pseudos.sql`, `developpeurs.sql`, `suivi.sql`, `securite.sql`, `badge-og.sql`, `stats.sql`.
**Si tu relances un fichier plus tard** : relance ensuite `securite.sql`, puis `badge-og.sql`. Seuls `stats.sql` et `badge-og.sql` se relancent seuls. Sans `badge-og.sql` à la fin, le badge OG disparaît et un OG qui ouvre le jeu perd sa tuque. Son numéro reste gardé, mais il devra remettre sa tuque.

### Classements et jetons

- **Aujourd'hui** : score de la partie du jour, avec la veille. **Semaine** : somme du lundi au dimanche. **Tout le temps** : aura totale. Chacun montre le top 99 et la place du joueur.
- **Jetons** : la place finale du jour en donne à chaque inscrit qui a plus de 0 aura, sans limite de place. À égalité, même place et même gain (1, 1, 3).
- **Fermeture** : une journée ferme le lendemain à 12 h UTC, quand elle est finie partout. La première visite qui suit paie toutes les journées fermées, une seule fois chacune. Il n'y a rien à programmer.
- **Retards** : un score ou une inscription arrivés après la fermeture ne donnent pas de jetons et ne changent pas les places payées. Le score compte pour la semaine et tout le temps.
- **Valeurs** : les gains (`jetons`) et les prix (`prix`) sont dans `suivi.sql`, avec les mêmes valeurs dans `avatar.js` (`GAIN`, `COST`). Change toujours les deux.
- **Scores** : la base refuse une partie impossible (points qui n'existent pas, total faux, plus de 40 réponses à une question). L'aura totale vient seulement des parties enregistrées avec un compte. Une fausse partie inventée avec soin peut encore passer, car les réponses sont vérifiées par le navigateur.
- **Règles à garder pareilles** : si tu changes le nombre de questions, les points ou la hype dans `game.js`, change aussi `partie_ok` dans `securite.sql`, sinon la base refusera les vraies parties. Si tu changes l'aura demandée par un élément (`LOCK` dans `avatar.js`), change aussi `aura_min`.
- **Tricheur** : mets `masque` à `true` dans la table `joueurs`. S'il est masqué avant la fermeture, il n'est pas payé et ne prend la place de personne. Il reste masqué s'il quitte le classement puis revient. Pour lui pardonner, remets `masque` à `false` ou, s'il a quitté le classement, efface sa ligne dans la table `masques`.

## Activer les comptes

1. Dans Supabase, ouvre **SQL Editor**, colle le contenu de `comptes.sql`, puis **Run**. Fais pareil avec `partie-unique.sql` et `pseudos.sql`.
2. Active la connexion Google dans **Authentication** et coupe la connexion par courriel.
3. Mets l'adresse du projet et sa clé « publishable » dans `COMPTES`, dans `config.js`. Jamais la clé secrète.

Le jeu reste jouable sans compte. L'avatar, l'aura totale et la place au classement suivent le compte. Chaque compte a un seul nom d'utilisateur, modifiable une fois tous les 30 jours et utilisé par le classement. Pour retirer un nom déplacé, efface sa ligne dans la table `pseudos` : le joueur devra en choisir un autre. Le suivi mondial (`SUIVI`) peut être coupé à part : ses statistiques anonymes et les mots refusés sont décrits dans `confidentialite.html`.

## Les 100 premiers joueurs (OG)

Les 100 premiers joueurs qui ont un compte et un nom gardent pour toujours un badge OG doré au classement et la **tuque OG** (chapeau `2-16`, jamais en vente). Tout est dans `badge-og.sql`.

- **Qui** : au premier lancement, les comptes qui ont déjà un nom, du plus ancien au plus récent. Ensuite, chaque compte qui choisit son premier nom, tant qu'il reste une place. Changer de nom ou le perdre ne change rien.
- **Numéro** : de 1 à 100, jamais redonné, même si le compte est supprimé. Seul le joueur voit le sien, dans le menu **Compte**. Le classement dit seulement vrai ou faux pour chaque ligne.
- **Développeurs** : ils ne prennent pas de place et gardent le badge DEV, mais ils peuvent porter la tuque.
- **Triche** : la base décide seule qui est OG. Elle retire la tuque de l'avatar des autres et refuse son achat.
- **Une panne OG ne bloque jamais un nom** : le nom est gardé, mais le compte n'a pas de place. La vérification à la fin du fichier compte ces oublis (`oublies`), et la dernière ligne du fichier explique comment en réparer un.
- **Un objet réservé de plus** : ajoute-le à `permis` dans `avatar.js`, à `avatar_permis` et à `acheter` dans la base.

## Page Stats

Dans le jeu, **Compte > Stats**, seulement pour les comptes de la table `developpeurs`. Elle montre 7 ou 30 jours : joueurs, retours, parties, abandons, scores, partages, questions passées et mots refusés.

1. Lance `stats.sql` dans **SQL Editor**, après `developpeurs.sql`, `suivi.sql` et `securite.sql`. La requête à la fin du fichier vérifie que tout est en place.
2. Mets le site à jour. Avant le SQL, le jeu marche comme d'habitude, mais rien n'est compté.

**Ce que veulent dire les chiffres**

- **Joueur** : quelqu'un qui commence une partie. Chaque navigateur compte une fois par jour. La base ne connaît pas le nombre de personnes différentes sur 7 ou 30 jours.
- **Retour** : une partie commencée exactement 1 ou 7 jours après la première. Aujourd'hui n'est pas compté, et les joueurs d'avant les stats non plus.
- **Abandon** : la question a été atteinte, mais pas terminée. Pour la sixième, il faut aller jusqu'au résultat final.
- **Question passée** : « Passer » sans aucune bonne réponse. **Partage** : un clic par partie. **Score médian** : à 500 points près.
- **Mots refusés** : joueurs avec compte seulement, pendant 30 jours, et au moins 2 fois.
- Sous 20 joueurs ou 20 parties, la page écrit « Pas encore assez de données » au lieu d'un pourcentage.

**Vie privée** : le navigateur retient le jour de la première partie dans `maxaura-stats` et envoie seulement des mots comme `nouveau`, `retour1` ou `q3`, sans la connexion du joueur. La base garde des totaux par jour et par langue.

**Ne comptent pas** : le mode dev, les comptes développeurs, `localhost`, et tout navigateur où un développeur s'est connecté, même déconnecté ensuite. Pour le compter de nouveau, efface les données du site dans ce navigateur (la série d'un joueur sans compte part aussi).

**Sécurité** : `stats_lire()` vérifie `est_dev()` avant de répondre. `compteur()` refuse toute valeur hors de sa liste et s'arrête à 20 000 par total, par jour et par langue. Comme les envois sont anonymes, quelqu'un peut encore gonfler ces totaux, ou bloquer un total pour la journée en atteignant la limite. La page affiche « Chiffres à vérifier » quand ils se contredisent, mais pas si le tricheur envoie des chiffres cohérents. Le classement, l'aura et les jetons n'utilisent jamais ces totaux.

**À garder pareil** : si tu changes le nombre de questions dans `game.js`, change aussi `compteur` dans `stats.sql` et `tableau.js`. Les seuils des résultats (`RANK`) doivent rester des multiples de 500.

## Mode développeur

Le badge « DEV » ouvre un panneau pour rejouer, choisir une date ou un thème et effacer les données de test.
Les parties de test ont leur propre sauvegarde. Elles ne touchent ni au vrai progrès, ni au classement, ni au suivi mondial.

**Sur ton ordinateur** (`index.html` ouvert directement ou `localhost`), sans compte : ajoute `?dev=1` à l'adresse du jeu pour l'activer, et `?dev=0` pour le couper. Sur le site public, `?dev=1` ne fait rien.

**Sur le site**, seulement pour les comptes choisis :

1. Lance `developpeurs.sql` dans **SQL Editor**, après `comptes.sql`.
2. Dans **Table Editor > developpeurs**, ajoute une ligne avec le compte du développeur, qui doit s'être déjà connecté au jeu. Pour retirer son accès, efface sa ligne.
3. Dans le jeu, le bouton « Mode dev » apparaît dans son menu **Compte**.

Les comptes de cette table ont aussi, dans le vrai jeu :

- **Le badge DEV** à côté de leur nom, dans les trois classements. La base envoie seulement vrai ou faux pour chaque ligne.
- **La liasse de billets** (tenue `5-7`), gratuite dans leur boutique. Les autres ne la voient pas et ne peuvent pas l'acheter. La base la retire de l'avatar de tout autre compte.
- **La tuque OG** (chapeau `2-16`), sans prendre une des 100 places.

Ils ont aussi la page Stats. Effacer une ligne de la table retire le mode, le badge, la liasse et la page Stats.

Le mode vaut pour un seul onglet. La base le confirme à chaque chargement, et il se coupe à la déconnexion ou au changement de compte. N'écris jamais de courriel ni d'identifiant de compte dans le projet.
Le code du site est public : ce réglage cache le panneau aux joueurs, mais les prochaines questions restent lisibles dans les fichiers. À part le badge, la liasse et la lecture des stats, il ne donne aucun droit de plus dans la base.

## Ajouter des réponses

Pour une semaine depuis le 4 janvier 2027, tout est dans son fichier (`semaines/`), et le format est expliqué en haut du fichier.

Dans `data.js`, chaque question a cinq paliers séparés par `|`, du plus évident au plus rare.
Les réponses sont séparées par des virgules et les variantes d'une même réponse par `/`.
Le signe `~` marque le nom affiché en français.

Les scores et la série de jours sont gardés dans le navigateur du joueur, et dans son compte s'il en a un.

Projet non officiel, sans lien avec les jeux, marques ou créateurs cités.
