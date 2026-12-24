# StreamWall — Documentation technique

> Cette page détaille le fonctionnement, le déploiement et la personnalisation
> de StreamWall. Pour une présentation du projet (aperçu, installation
> rapide), voir le [README](README.md).

Réimplémentation 100 % front-end (HTML / CSS / JavaScript, sans backend) du
projet [bhamrick/multitwitch](https://github.com/bhamrick/multitwitch), qui
permettait à l'origine de regarder plusieurs streams Twitch en simultané sur
une seule page.

Contrairement à l'original (application Python/Pyramid nécessitant un
serveur applicatif), cette version est un **site statique** : elle
fonctionne sur n'importe quel hébergeur de fichiers statiques, sans base de
données ni processus serveur.

## Sommaire

1. [Fonctionnalités](#fonctionnalités)
2. [Structure du projet](#structure-du-projet)
3. [Fonctionnement technique](#fonctionnement-technique)
4. [Lancer le projet en local](#lancer-le-projet-en-local)
5. [Déploiement](#déploiement)
6. [Le paramètre `parent` de Twitch (point critique)](#le-paramètre-parent-de-twitch-point-critique)
7. [Référencement (SEO)](#référencement-seo)
8. [Personnalisation](#personnalisation)
9. [Limitations connues](#limitations-connues)
10. [Licence](#licence)

## Fonctionnalités

- Affichage d'un nombre illimité de streams Twitch côte à côte, dans une
  disposition **calculée dynamiquement** pour occuper **100 % de l'espace
  disponible**, quel que soit le nombre de streams — **sans case vide et
  sans jamais de défilement (scroll)**, même avec un seul stream affiché.
- **Gestion des streams par cases à cocher** : une chaîne ajoutée reste
  connue de l'application. Elle apparaît dans la fenêtre "Changer les
  streams" avec une case à cocher : cochée, elle est affichée dans la
  grille ; décochée, elle est retirée de la grille mais reste dans la
  liste pour être recochée plus tard sans avoir à retaper son nom. Un
  bouton « × » à côté de chaque chaîne permet de l'oublier définitivement.
- **Bouton « + » du menu, toujours affiché** (à gauche de « Réorganiser »,
  que le mode Réorganiser soit actif ou non) : il ouvre la fenêtre
  "Changer les streams", pour ajouter une chaîne ou gérer celles qu'on a déjà,
  enregistrer ou appliquer une disposition, et transférer sa configuration
  vers un autre navigateur.
  **C'est, avec le bouton « Ajouter des streams » de l'état vide (quand aucun
  stream n'est affiché), le seul moyen d'ouvrir cette fenêtre** : il n'y a
  ni bouton "Changer les streams" séparé dans le menu, ni tuile « + » dans
  la zone des lecteurs.
- **Mode "Réorganiser"** (lien « Réorganiser le mur » de la fenêtre « + »,
  bouton « Terminer » du menu pour en sortir) : affiche/masque
  l'en-tête de chaque lecteur (poignée de glisser-déposer, nom de la
  chaîne, boutons « Recharger », couronne, ★ et « × » de retrait rapide) et les poignées de
  redimensionnement des tuiles. En dehors de ce mode, seules les vidéos sont
  visibles, pour un visionnage sans distraction. Ce mode ne change ni la
  place ni la taille des tuiles : la zone ne contient que les streams, sans
  tuile d'ajout. C'est dans ce mode, et seulement dans celui-ci, que les
  tuiles se redimensionnent (poignée d'angle) et qu'apparaît le bouton
  **« Réinitialiser la vue »**.
- **Réorganisation par glisser-déposer** (en mode Réorganiser) : on
  attrape n'importe quel point d'un lecteur (pas seulement son en-tête) et
  on le fait glisser sur un autre pour échanger leur position.
  **Alternative clavier** : une fois l'en-tête d'un lecteur focalisé (Tab),
  les **4 flèches** le déplacent dans l'ordre d'affichage — haut/gauche
  pour avancer d'un cran, bas/droite pour reculer d'un cran (la disposition
  n'ayant pas un nombre de colonnes fixe, il n'y a qu'un seul axe de
  réorganisation, pas une notion stable de "case du dessus").
- **Mise en avant de streams** (bouton étoile ☆/★ dans l'en-tête d'un
  lecteur, mode Réorganiser) : jusqu'à **deux streams** peuvent être mis
  en avant simultanément, chacun occupant par défaut **exactement un
  quart** de la zone vidéo, en haut. Un seul mis en avant : il occupe le
  **quart supérieur gauche**, pendant que tous les autres se redisposent
  automatiquement autour (à sa droite, puis en dessous), en remplissant
  toujours 100 % de l'espace. Deux mis en avant : **tous les deux en
  haut**, côte à côte (un quart chacun, la moitié supérieure au total),
  les autres streams remplissant la moitié inférieure — sans jamais
  nécessiter de scroll. Cliquer sur l'étoile d'un stream déjà mis en avant
  l'enlève ; en choisir un troisième au-delà de la limite est ignoré
  (avec un message explicite). C'est le premier stream mis en avant qui
  démarre avec le son. Cette mise en avant n'a d'effet que s'il reste au
  moins un autre stream visible en dehors des streams mis en avant :
  sans "autre" stream avec qui partager l'espace, la disposition utilise
  toute la place normalement. Ces tailles sont celles de DÉPART : elles
  restent ajustables à la main (voir ci-dessous), la mise en avant
  conservant sa place en haut.
- **Redimensionnement manuel de chaque tuile, par ses angles** (mode
  Réorganiser uniquement) : chaque tuile a une petite poignée triangulaire
  dans **chacun de ses quatre angles** ; en **glisser une à la souris ou
  au doigt** agrandit ou réduit la tuile en largeur ET en hauteur d'un
  seul geste, le coin opposé restant fixe. **Toutes les autres tuiles se
  réorganisent alors autour d'elle** en gardant des tailles à peu près
  égales entre elles, selon la place disponible, et **remplissent
  toujours 100 % de l'espace** — pas seulement les voisines, qui
  rétréciraient jusqu'à devenir illisibles. Aucune tuile ne peut d'ailleurs
  descendre sous 120 × 68 px : la tuile qu'on agrandit s'arrête avant. On
  peut redimensionner plusieurs tuiles, y compris **les deux favoris** :
  ils partagent alors un bord, comme de part et d'autre d'un séparateur —
  élargir l'un rétrécit l'autre, le réduire lui rend sa place. Au
  clavier, la poignée qui regarde vers le centre de la tuile se tabule
  (Tab) et les flèches déplacent son coin (Maj pour un pas cinq fois plus
  grand). Le bouton **« Réinitialiser la vue »** remet la taille de tous
  les streams à sa valeur par défaut. Les tailles sont mémorisées dans ce
  navigateur pour chaque combinaison « nombre de favoris + nombre de
  streams » (voir section 15).
- **Bascule thème sombre / clair**, via l'icône soleil / lune en haut de l'aide
  (thème sombre par défaut). Le **logo StreamWall** de l'en-tête (l'icône,
  suivie du nom écrit en texte) change avec le thème — une variante de
  l'icône à contour clair pour le sombre, une à contour foncé pour le
  clair — et le site a son **favicon** (voir "Logo et favicon" plus bas).
- Panneau de **chat Twitch** avec sélection de la chaîne à afficher, et
  bouton pour l'afficher/masquer — **masqué par défaut** au premier
  chargement (l'utilisateur choisit de l'ouvrir). Fermé, le chat est
  **déchargé** pour laisser la connexion aux vidéos, sauf ceux cochés
  « Garder chargé », qui restent connectés en arrière-plan (voir section 10). Pour pouvoir **écrire**
  dans les chats (pas seulement les lire), il suffit de se connecter à
  Twitch n'importe où dans ce navigateur — y compris via le lien "Se
  connecter" affiché directement dans le panneau de chat lui-même : aucun
  compte ni jeton n'est géré par StreamWall, le panneau étant une iframe
  Twitch à part entière qui partage automatiquement la session. Le bouton
  **« Synchroniser les chats »**, en haut du panneau et actif par défaut, affiche le chat du stream
  principal et le suit quand il change (voir section 10).
- **Validation à l'ajout** : un nom de chaîne vide, contenant des
  caractères invalides, ou de longueur incorrecte est refusé immédiatement
  dans la modale, avec un message explicite — sans attendre l'écran
  d'erreur générique du lecteur Twitch.
- **Auto-complétion à l'ajout** : le champ propose, au fil de la saisie,
  les chaînes déjà connues de ce navigateur qui commencent par ce qui est
  tapé (ex. "ze" propose "zerator" s'il a déjà été ajouté ici). Limité aux
  chaînes déjà utilisées dans ce navigateur, pas au catalogue Twitch
  complet (voir "Limitations connues").
- **Dispositions** (dans la fenêtre du bouton **« + »**, sous la liste des
  chaînes) : une disposition retient la **forme du
  mur** — nombre de tuiles, streams mis en avant, **taille de chaque tuile**
  ajustée à la main — et, si on le souhaite (case « Retenir les streams
  affichés »), **ses streams**, chacun à sa place. Un clic sur son nom la
  rétablit : avec ses streams, ou en **forme seule**, en répartissant les
  streams affichés sur ses tuiles (le stream principal dans la tuile
  principale, les streams en trop décochés, pas oubliés). La fenêtre signale la
  disposition **affichée**, ou **modifiée** depuis, avec « Mettre à jour » et
  « Rétablir » ; on y renomme, partage ou supprime une disposition, et il
  propose des **dispositions conseillées** (« Principal + 5 », « 2 × 2 »…). Ce
  système unique remplace les anciennes « dispositions favorites » et les
  anciens « modèles de disposition », repris automatiquement. Chaque
  disposition se **partage** par un lien (ses streams avec leurs étoiles et
  tailles, ou sa forme seule) — pas de bouton "Copier le lien" global dans le
  menu (voir section 13).
- **Transférer sa configuration** vers un autre navigateur ou appareil (bas de
  la fenêtre "Changer les streams") : par un **lien** `#config=…` (compressé,
  dans le hash, jamais envoyé au serveur) ou un **fichier** `.json`. À
  l'import, on choisit de **remplacer** sa configuration ou d'y **ajouter** ce
  qui manque (voir section 18).
- **Boutons de chaque tuile, dans son coin en haut à droite** (hors mode
  Réorganiser), **disposition appliquée ou non** : **« Recharger »** relance le
  lecteur de ce seul stream (figé, en retard sur le direct…) en gardant son
  son ; à partir de deux streams, une **couronne** pleine signale le stream
  principal, et sur les autres tuiles la couronne **« Mettre en principal »**
  **échange** ce stream avec le principal **sans changer la disposition** ni
  recharger les vidéos ; le stream promu **prend le son** et l'ancien principal
  est coupé — avec une mise en avant, l'étoile du principal passe au stream
  promu. Rien ne reste sur la vidéo : les boutons
  n'apparaissent que quand la souris va dans ce coin, et s'effacent quand elle en
  sort ou n'y bouge plus pendant 2 s, stream en direct ou hors ligne (au focus
  clavier aussi, et en permanence sur écran tactile, à côté de la vidéo). En mode Réorganiser, les mêmes boutons sont
  dans la barre de la tuile (voir section 19).
- **Lecture continue** : Twitch met en pause les lecteurs recouverts (fenêtre,
  message…) ou dont l'onglet passe en arrière-plan ; StreamWall les
  relance seul ensuite, sauf ceux que l'utilisateur a mis en pause (voir
  section 22).
- **Badge LIVE dans la liste des chaînes** (fenêtre "Changer les streams") :
  à gauche du bouton « Ajout automatique » et de la croix, « LIVE » en rouge si
  la chaîne est en direct, « HORS LIGNE » sinon — pour toutes les chaînes
  connues, affichées ou non. Vérifié à l'ouverture de la fenêtre puis chaque
  minute, sans clé ni backend. La liste est **triée** : chaînes en direct
  d'abord, puis les autres, par ordre alphabétique (voir section 21).
- **Le mur suit les lives** (même vérification, poursuivie fenêtre fermée pour
  les seules chaînes concernées ; voir section 23) :
  - **Ajout automatique** : le bouton aux deux flèches en rond de chaque
    chaîne, entre le badge et la croix (violet quand il est actif), l'ajoute au
    mur dès qu'elle **passe en direct** — y compris à l'ouverture du site si
    elle l'est déjà. Retirée du mur pendant un live, elle n'y revient qu'au
    suivant ;
  - **« Enlever les streams hors ligne »** : une case sous la liste des
    chaînes ; cochée, un stream du mur dont le lecteur Twitch annonce la fin du
    live (évènement `OFFLINE` du SDK, aucune requête) en est retiré 30 s plus
    tard — décoché, il reste dans la liste. Une chaîne que l'utilisateur coche
    ou ajoute hors ligne reste affichée jusqu'à la fin de son prochain live ;
  - chaque ajout ou retrait automatique est annoncé par un toast, en haut à
    gauche ; les deux réglages sont mémorisés et font partie de la
    configuration transférable.
- Menu **« + » / "Afficher-Masquer le chat" /
  masquage de la barre / aide « i » / logo GitHub**, positionné en haut à droite de la page (pas de
  bouton "Changer les streams" séparé dans le menu : voir le point sur le
  bouton « + » ci-dessus ; pas de bouton "Copier le lien" non plus : voir le
  point sur les dispositions). Le **logo GitHub**, tout à droite,
  ouvre le dépôt du projet dans un nouvel onglet (voir "Lien GitHub du menu"
  dans la Personnalisation). « Afficher/Masquer le chat » (bulle, **barrée**
  quand le chat est affiché, en CSS d'après `aria-pressed`) est une icône, dont
  le nom est dans `title` et `aria-label`. Le mode Réorganiser n'a pas de bouton
  permanent : on y entre par le lien « Réorganiser le mur » de la fenêtre « + »,
  et, dans ce mode, « Réinitialiser la vue » et « Terminer » (qui en sort)
  apparaissent **tout à gauche** du menu : les autres boutons ne bougent pas.
- **En-tête masqué automatiquement**, pour le plein écran (touche F11) : le
  bouton **flèche vers le haut** du menu, entre le chat et l'aide (violet tant
  qu'il est actif), fait remonter
  l'en-tête hors de l'écran et donne sa hauteur au mur de streams. L'en-tête
  redescend par-dessus les vidéos dès que la souris touche le haut de
  l'écran (ou au focus clavier), et remonte quand elle s'en va. Réservé aux
  appareils à souris. Le choix n'est pas mémorisé : à l'ouverture du site, la
  barre est toujours affichée (voir section 20).
- **Fenêtre d'aide** (bouton **« i »** du menu) : elle explique **toutes les
  options du site, avec des captures d'écran** numérotées et un sommaire
  cliquable — menu, ajout de streams, son, mode Réorganiser, mise en avant,
  redimensionnement, chat, dispositions, changement de navigateur,
  thème, clavier et écran tactile, données mémorisées. Elle se ferme avec « × », un clic à côté ou la
  touche Échap, et son focus clavier est géré (voir section 16).
- **Site bilingue, français et anglais** : le bouton **« EN » / « FR »**, en
  haut de l'aide, change la langue de TOUTE l'interface (menus, messages, fenêtre d'aide et
  ses captures d'écran) sans recharger les lecteurs. Le choix est mémorisé ;
  `?lang=en` dans l'adresse ouvre le site en anglais, et les liens de partage le
  conservent. Le français reste la langue par défaut (voir section 17).
- **Référencement soigné** : titre et description avec les bons mots-clés,
  adresse canonique, aperçus Open Graph / Twitter Card avec une image dédiée,
  données structurées JSON-LD, `robots.txt`, `sitemap.xml`, un `<h1>` unique et
  un accueil avec du vrai texte (voir "Référencement (SEO)").
- Interface reprenant le **code couleur officiel de Twitch.tv** (violet
  `#9147FF` dans les deux thèmes), sans logo ni favicon Twitch.
- Les chaînes actuellement **affichées** sont encodées dans **l'URL**
  (`#chaine1/chaine2/...`), ce qui permet de partager un lien direct vers
  une composition de streams précise.
- La disposition complète (chaînes connues et leur statut, mode
  Réorganiser, thème, langue, visibilité du chat, chaîne de chat sélectionnée,
  synchronisation des chats, dispositions, case « Enlever les streams hors
  ligne » et chaînes en ajout automatique) est sauvegardée en
  `localStorage` pour être restaurée à la prochaine visite.

## Structure du projet

```
streamwall/
├── index.html          Page unique de l'application (structure HTML, balises de référencement, texte de la fenêtre d'aide en français et en anglais)
├── style.css           Feuille de style (thèmes, zone vidéo, poignées, drag&drop, modale, fenêtre d'aide)
├── app.js              Toute la logique applicative, abondamment commentée
├── i18n.js             Langues : dictionnaires français / anglais et moteur de traduction (section 17)
├── robots.txt          Consignes aux robots d'indexation (référencement)
├── sitemap.xml         Plan du site pour les moteurs de recherche
├── CNAME               Domaine personnalisé de GitHub Pages : streamwall.fr (dépôt github.com/Kur0n33k0/Streamwall)
├── assets/
│   ├── logo_mode_sombre.webp  Icône du logo pour le thème sombre (contour clair), 110 x 120
│   ├── logo_mode_clair0.webp  Icône du logo pour le thème clair (contour foncé), 110 x 120
│   ├── logo_mode_*.png        Les originaux (415 x 453), utilisés par le README
│   ├── favicon.ico            Favicon (fichier ICO : 16, 32 et 48 px)
│   ├── og-image.jpg           Image d'aperçu pour les réseaux sociaux (1200 x 630)
│   └── help/                  Captures d'écran de la fenêtre d'aide : 10 PNG en français, 10 dans en/ en anglais (section 16)
├── documentation.md    Cette documentation technique (fonctionnement, déploiement, personnalisation)
└── README.md           Présentation du projet (page d'accueil GitHub)
```

Il n'y a **aucune étape de build** (pas de Webpack/Vite/npm install) : les
fichiers sont servis tels quels par n'importe quel serveur HTTP statique.
Le dépôt ne contient aucun outil de développement : rien à installer, ni pour servir
le site ni pour le modifier.

## Fonctionnement technique

### 1. Affichage des streams : le SDK officiel Twitch

Le fichier `index.html` charge le script officiel fourni par Twitch :

```html
<script src="https://embed.twitch.tv/embed/v1.js" defer></script>
```

Ce script expose un objet global `window.Twitch` avec le constructeur
utilisé dans `app.js` pour la vidéo :

- `Twitch.Player` : un lecteur vidéo autonome (utilisé pour chaque stream
  de la grille).

Comme le script est chargé avec l'attribut `defer`, `app.js` attend sa
disponibilité via la fonction utilitaire `whenTwitchReady()` avant de
créer le moindre lecteur.

**Optimisation : une seule scrutation, pas une par lecteur.** Au premier
chargement avec plusieurs streams déjà configurés, `renderPlayersGrid()`
appelle `mountPlayer()` — donc `whenTwitchReady()` — pour chacun d'entre
eux d'un coup, alors que le SDK n'est presque jamais encore prêt à cet
instant. Une implémentation naïve démarrerait un `setInterval` **par
appel**, chacun vérifiant indépendamment exactement la même condition
(`window.Twitch && window.Twitch.Player`) toutes les 50ms — N streams,
N minuteurs redondants. `whenTwitchReady()` mutualise plutôt tous les
callbacks en attente (`pendingTwitchReadyCallbacks`) derrière **une
seule** scrutation partagée, qui les déclenche tous d'un coup dès que le
SDK devient disponible. Elle abandonne aussi au bout de
`TWITCH_READY_MAX_ATTEMPTS` tentatives (~30s) avec un avertissement en
console, pour ne pas scruter indéfiniment si le script ne se charge
jamais (bloqueur de publicité, coupure réseau) — un futur appel (ex.
ajout d'une nouvelle chaîne) relance une scrutation normalement.

Deux `<link rel="preconnect">` dans `<head>` (vers `embed.twitch.tv` et
`www.twitch.tv`) établissent par ailleurs la connexion réseau (DNS +
TLS) vers ces domaines dès le tout début du chargement de la page,
avant même que le SDK ou la première iframe ne l'exigent réellement —
un gain de latence classique pour des domaines systématiquement
utilisés par la page.

> ⚠️ Le SDK `embed/v1.js` **ne fournit pas de constructeur JS pour un
> chat autonome** : il n'existe pas de `Twitch.Chat` dans l'API
> officielle (seuls `Twitch.Player` et `Twitch.Embed`, ce dernier
> combinant vidéo + chat dans une unique iframe, sont exposés). Une
> précédente version de ce projet appelait à tort `new Twitch.Chat(...)`,
> ce qui levait une exception dès la création et empêchait **tout**
> affichage du chat, quelle que soit la chaîne sélectionnée. Voir la
> section [Panneau de chat](#10-panneau-de-chat--iframe-directe-et-non-sdk-js)
> ci-dessous pour la méthode correcte.

### 2. Modèle de données : chaînes connues vs chaînes visibles

Tout l'état des streams repose sur un seul tableau, `state.entries`, où
chaque élément a la forme :

```js
{ name: "zerator", visible: true }
```

- **Ajouter** une chaîne (champ + bouton "Ajouter" de la modale) crée une
  nouvelle entrée avec `visible: true`, ou réaffiche une entrée existante qui
  avait été décochée.
- **Cocher / décocher** une case dans la modale (ou cliquer sur le « × »
  d'une carte en mode Réorganiser, qui décoche silencieusement) modifie
  le champ `visible` de l'entrée correspondante — l'entrée elle-même n'est
  jamais supprimée.
- Ajoutée ou recochée, une chaîne s'affiche **après les streams déjà affichés** :
  son entrée passe à la fin du tableau (`showChannelLast()`). Elle ne reprend donc
  pas son ancienne place, qui pouvait être celle du stream principal, ni son
  étoile (★), perdue quand elle a été décochée (section 5).
- **Oublier** une chaîne (bouton « × » à côté de son nom dans la modale)
  supprime définitivement son entrée du tableau.

La zone de lecteurs, le sélecteur de chat et le hash de l'URL sont tous
**dérivés** de ce tableau via la fonction `getVisibleChannels()`. Voir
`applyEntriesChange()` dans `app.js`, qui centralise la mise à jour de
toute l'interface après chaque modification.

### 3. Le mode "Réorganiser" et le bouton "+"

Chaque carte de lecteur contient toujours, dans le DOM, un en-tête avec sa
poignée de glisser-déposer, le nom de la chaîne et un groupe d'actions
(`.player-card-actions`) réunissant le bouton « Recharger », la couronne (une
simple icône sur la tuile du stream principal, le bouton « Mettre en principal »
sur les autres : section 19), le bouton "mettre en avant" (☆/★, voir
section 5) et le bouton « × », ainsi qu'un overlay `.player-card-dragzone`
couvrant toute la tuile (voir section 7 ci-dessous pour son rôle). Ces
deux éléments sont en `position: absolute` (`style.css`) et **masqués par
défaut**, pour une expérience de visionnage sans distraction et sans jamais
changer la taille de la tuile (voir aussi la section sur la disposition
dynamique ci-dessous). Dans ce mode, c'est la vidéo qui se resserre à
l'intérieur de la tuile : elle commence sous la barre et s'arrête avant les
poignées, sans quoi Twitch la mettrait en pause (section 22) ; l'overlay
`.player-card-dragzone`, lui, la couvre sans conséquence car il est en
`opacity: 0`. Hors de ce mode, « Recharger » et la
couronne sont dans le coin en haut à droite de la tuile (`.player-card-tools`,
section 19), et ce coin est masqué en mode Réorganiser : chaque commande
n'est visible qu'à un seul endroit à la fois.

Le mode est un booléen mémorisé, `state.reorderMode`, sans **bouton permanent**
dans le menu : on y entre par le lien **« Réorganiser le mur »** de la fenêtre
« + » (rubrique Dispositions, visible même repliée :
`enterReorderModeFromLayouts()`, section 13), qui ferme la fenêtre et donne le
focus au bouton **« Terminer »** (`#btn-finish-reorder`). Ce bouton, affiché
dans ce mode seulement (`updateReorderModeUI()`), en sort (`exitReorderMode()`)
et rend le focus au « + ». `updateReorderModeUI()` ajoute/retire aussi la
classe CSS `reorder-mode` sur la zone de lecteurs (`#players-grid`) :

```css
.players-grid.reorder-mode .player-card-header   { display: flex; }
.players-grid.reorder-mode .player-card-dragzone { display: block; }
.players-grid.reorder-mode .player-card-resize   { display: block; }
```

- La première règle affiche l'en-tête de chaque lecteur (et donc la
  poignée de drag et le bouton « × », utilisables uniquement dans ce
  mode).
- La deuxième affiche l'overlay de glisser-déposer par-dessus toute la
  tuile, pour pouvoir démarrer le drag depuis la vidéo elle-même (voir
  section 7).
- La troisième affiche les **poignées de redimensionnement** des tuiles
  (`.player-card-resize`, quatre par tuile, une dans chaque angle : voir
  section 15) : c'est ce qui fait du mode Réorganiser le seul mode où les
  tuiles se redimensionnent. Comme elles recouvrent les angles supérieurs de
  l'en-tête, la règle d'affichage de l'en-tête élargit aussi son padding
  latéral (22 px) pour que le titre et les boutons ★/× restent à l'écart de
  leur zone de saisie.

**Le bouton « + » du menu.** Ajouter et gérer des streams ne dépend pas de
ce mode : le bouton **« + »** (`#btn-add`, dans le menu) est **toujours
affiché** et ouvre la fenêtre "Changer les
streams" (`openModal()`), qui réunit la liste des chaînes, les dispositions
(section 13) et le transfert de la configuration (section 18). C'est, avec le
bouton "Ajouter des streams" de
l'état vide (`#btn-empty-add`, quand aucun stream n'est affiché), le seul
point d'entrée vers cette fenêtre : il n'y a pas de bouton "Changer les
streams" séparé dans le menu. Il n'y a **plus de tuile « + »** dans la zone
des lecteurs : elle partageait la place du dernier stream en mode
Réorganiser, ce qui obligeait à activer ce mode pour ajouter un stream et
faisait varier la taille de la dernière tuile selon le mode. La zone ne
contient désormais que les cartes des streams, donc les tuiles ont la même
place et la même taille avec et sans mode Réorganiser (voir section 15), et
remplissent toujours 100 % de la zone. Sans aucun stream, le message d'état
vide ("Aucun stream à afficher", avec son bouton) remplace la zone dans les
DEUX modes (`renderPlayersGrid()`) ; l'état du bouton "Réinitialiser la vue"
y est remis à zéro (inactif).

### 4. Disposition dynamique : 100 % de l'espace, jamais de scroll

C'est le cœur du correctif demandé pour que "les vignettes prennent
toujours le plus de place possible" et qu'"il n'y ait jamais de scroll",
y compris avec un seul stream affiché — et, depuis l'ajout du
redimensionnement manuel (section 15), pour que les tuiles restent
collées les unes aux autres sans jamais laisser le moindre vide, quelles
que soient leurs tailles.

**Le problème avec une grille CSS classique** (`grid-template-columns:
repeat(auto-fit, minmax(420px, 1fr))` avec `aspect-ratio: 16/9` sur les
cartes, utilisé dans une première version) : la largeur des colonnes est
déterminée par la largeur du conteneur, puis la hauteur de chaque carte en
découle via son ratio d'aspect. Rien ne garantit que cette hauteur calculée
tienne dans la hauteur du conteneur — avec un seul stream par exemple, la
carte pouvait être bien plus haute que l'écran, provoquant un défilement.

**Une solution intermédiaire : des pistes `fr` calculées en JS.** Une
version suivante calculait, pour le nombre de tuiles et l'espace réellement
disponible, le nombre de colonnes et de lignes se rapprochant le plus d'un
format 16:9 par tuile (`computeBestGrid()`), puis les appliquait en unités
`fr` (`repeat(cols, 1fr)`) : CSS Grid répartissait alors tout l'espace à
parts égales, sans marge résiduelle sur les côtés de la page. Elle avait
toutefois deux limites :

- **des cases vides** dès que le nombre de tuiles n'est pas un produit
  rond : 5 tuiles donnaient une grille 3×2 avec une case vide, soit
  environ un sixième de l'espace perdu ;
- **aucun redimensionnement individuel possible** : toutes les tuiles
  partageaient les mêmes colonnes et les mêmes lignes, donc élargir une
  tuile élargissait toute sa colonne.

**Une deuxième tentative : un arbre de découpe.** Une version suivante
découpait la zone récursivement en deux, chaque séparateur portant un
ratio, et permettait de déplacer un séparateur entre deux tuiles. Les 100 %
étaient garantis, mais le redimensionnement était trop LOCAL : déplacer un
séparateur ne changeait que les deux tuiles (ou rangées) de part et d'autre.
Agrandir une tuile de la première rangée faisait donc rétrécir SEULES les
autres tuiles de cette rangée — jusqu'à devenir illisibles — pendant que
celles des autres rangées ne bougeaient pas. Et il fallait tirer le côté,
puis le dessous, d'une tuile pour l'agrandir dans les deux sens. D'où le
modèle actuel.

**La solution retenue : un pavage de cellules, résolu par un solveur.** La
zone vidéo est PAVÉE en **cellules** : des rectangles qui se touchent, sans
trou ni chevauchement, et dont la réunion est exactement la zone entière.
Chaque tuile occupe une cellule — elle en est la version réduite d'un
demi-écart (`GRID_GAP / 2`) sur chaque côté qui touche une autre tuile, ce
qui crée l'écart de 4 px entre deux tuiles voisines. Comme les cellules
pavent toute la zone, les tuiles remplissent **TOUJOURS 100 % de l'espace**,
quel que soit leur nombre et quelles que soient leurs tailles : aucune
case vide. Avec 5 tuiles, par exemple, la dernière rangée (2 tuiles) se
répartit simplement sur toute la largeur.

**Emplacements et chaînes.** Les streams visibles occupent des
EMPLACEMENTS numérotés : d'abord les streams mis en avant (dans l'ordre de
`state.featuredChannels`), puis tous les autres dans l'ordre d'affichage.
Le stream n°i s'affiche dans l'emplacement n°i. Réordonner les streams
(section 7) échange donc des emplacements sans toucher aux tailles : elles
appartiennent aux EMPLACEMENTS, pas aux chaînes.

**Épingles et tuiles libres.** Un emplacement est soit ÉPINGLÉ, soit
LIBRE :

```js
{ x0: 0, y0: 0, x1: 0.6, y1: 0.6 }  // une ÉPINGLE : le rectangle voulu, en FRACTIONS de la zone
null                                 // un emplacement LIBRE : le solveur lui donne la place qui reste
```

- une **épingle** dit "cette tuile occupe ce rectangle". Ce sont des
  fractions (jamais des pixels) : elles survivent telles quelles à un
  redimensionnement de la fenêtre ou à l'ouverture du chat. Les streams mis
  en avant sont épinglés par défaut (`getDefaultPins()`, section 5), et tout
  emplacement que l'utilisateur redimensionne à la main le devient à son
  tour (section 15) ;
- un emplacement **libre** n'impose rien : sans mise en avant, tous les
  emplacements sont libres.

**Le solveur : `solveLayout()`.** Il calcule la cellule de chaque
emplacement en découpant récursivement la zone en deux (une "partition
guillotine") :

- **Une coupe passe toujours par le bord d'une épingle**, jamais à
  travers : les épingles sont donc respectées EXACTEMENT, tant qu'il reste
  assez de tuiles libres pour remplir l'espace autour. Les coupes
  candidates sont essayées d'abord à l'horizontale (de haut en bas), puis à
  la verticale — ce qui donne, pour une tuile dans le coin supérieur
  gauche, une région à sa droite puis une région en dessous.
- **Les tuiles libres sont réparties entre les deux côtés d'une coupe** en
  cherchant à ce que leurs surfaces soient les plus proches possible d'un
  côté à l'autre (`allocationOptions()`), en tenant compte du nombre de
  zones libres à remplir de chaque côté (`countFreeRegions()` : une épingle
  au milieu d'une bande laisse une zone à sa gauche ET une à sa droite, il
  faut deux tuiles, pas une). **C'est ce qui fait que, quand on agrandit une
  tuile, TOUTES les autres se réorganisent autour d'elle en gardant une
  taille comparable**, au lieu que seules les voisines rétrécissent.
- **Une région sans épingle** est remplie par une grille régulière
  (`evenGridCells()`) : `computeBestGrid()` (voir plus bas) en choisit le
  nombre de rangées, puis les tuiles sont réparties le plus également
  possible (5 tuiles sur 2 rangées : 2 + 3 ; 7 sur 3 : 2 + 2 + 3), chaque
  rangée occupant toute la largeur : les grandes vidéos sont en haut, où se trouve
  le stream principal. La **hauteur des rangées** suit le format
  vidéo (`getRowHeights()`) : une rangée ne prend que la hauteur qu'il faut à ses
  vidéos 16:9, et laisse le reste à celles qui en manquent. Avec 5 streams sur
  1440 × 810, les deux du haut gagnent ainsi environ 18 % de surface, sans que les
  trois du bas rétrécissent.
- **Une marge trop fine pour une tuile** (moins d'une cellule minimale,
  soit environ 124 × 72 px) entre une épingle et le bord de sa région est
  absorbée : l'épingle est "aimantée" au bord (`fitPinnedCell()`), plutôt
  que de laisser une bande inutilisable.
- **Retour en arrière.** Si une répartition des tuiles libres mène à une
  impasse plus bas, le solveur essaie la suivante. Le nombre d'appels est
  borné (`SOLVER_BUDGET`) pour qu'un cas pathologique ne puisse jamais
  figer la page. S'il n'existe vraiment aucune disposition qui respecte
  toutes les épingles, il abandonne les MOINS prioritaires une à une (par
  défaut celles des emplacements de numéro le plus élevé, donc les favoris
  en dernier ; pendant un redimensionnement, la tuile qu'on tire passe en
  premier : voir section 15) plutôt que de laisser un trou.
- **Comparaison de stratégies (dispositions ajustées à la main).** Le solveur
  ne se contente pas de la première disposition qui marche : il en compare
  plusieurs (`LAYOUT_STRATEGIES`) — l'ordre des coupes (horizontales d'abord,
  qui donnent des bandes pleine largeur au-dessus et en dessous d'une tuile,
  ou verticales d'abord, qui donnent des colonnes pleine hauteur) et
  l'absorption des marges fines — et garde celle dont la **plus petite
  vidéo** est la plus grande (`getFreeVideoQuality()`). On mesure la VIDÉO
  et non la surface de la tuile : la vidéo Twitch reste en 16:9 dans sa
  tuile, donc une tuile étroite ou aplatie a beau avoir une surface
  honnête, sa vidéo est minuscule. Sans cette comparaison, agrandir une
  tuile ailleurs qu'au bord laissait à côté d'elle une **lamelle** (par
  exemple 150 × 300 px, dont la vidéo ne fait que 150 × 84) pendant que les
  autres rangées gardaient de grandes tuiles : les rapports entre la plus
  grande et la plus petite surface de vidéo dépassaient couramment 10×. Avec
  la comparaison, la plus petite vidéo ne descend plus sous 220 px de large
  et ce rapport est de 1,7 en médiane, sous 4 dans 9 cas sur 10 (mesuré sur
  des milliers de tuiles agrandies à des positions aléatoires ; il n'était
  que de 1,3 pour une tuile agrandie depuis un coin, et le pire 1 % passe de
  plus de 24× à moins de 7×). Les dispositions par défaut
  (sans redimensionnement manuel) gardent toujours la première stratégie : le
  dessin d'un ou deux favoris ne change pas.

`computeBestGrid()` est conservée, mais uniquement pour CHOISIR le nombre
de rangées d'une grille régulière :

```js
function computeBestGrid(containerWidth, containerHeight, itemCount, gap, aspectRatio) {
  // Pour chaque nombre de colonnes possible (1 à itemCount), calcule le
  // nombre de lignes nécessaires et la taille qu'aurait une tuile 16:9
  // dans la cellule résultante, et retient la disposition (cols, rows)
  // donnant la plus grande tuile SIMULÉE — un bon indicateur de la
  // disposition la plus proche d'une vraie grille vidéo.
}
```

Tant que l'utilisateur n'a rien redimensionné, cette disposition est
recalculée à chaque fois d'après la taille de la zone : elle suit ainsi le
format de la fenêtre (paysage, portrait…).

**Trois streams.** Le principal est à gauche, sur toute la hauteur (deux tiers de
la largeur), et les deux autres l'un sous l'autre à droite (`getMainLeftPin()`).
Il cède de la largeur si les deux autres en ont besoin pour atteindre la taille
minimale de Twitch. Dans une zone presque carrée ou en portrait (moins de
`MAIN_LEFT_MIN_RATIO`, soit 4:3) ou trop petite, la grille habituelle s'applique :
le principal en haut. Un favori (★) parmi les trois ne change rien à ce dessin ;
deux favoris ont chacun leur quart (section 5).

**Garder le stream principal en lecture.** Twitch ne lit pas une vidéo de moins
de 300 × 150 px (section 22). Si la disposition par défaut donne au stream
principal une tuile plus petite (ou, sans mise en avant, à d'autres streams qu'on
pourrait garder en lecture), `getPlayableCells()` la remplace : les premiers
streams ont des rangées à cette taille ou plus, les derniers se partagent des
rangées plus serrées en dessous. Elle retient la répartition qui laisse le plus de
streams en lecture. Exemples : téléphone en paysage avec le chat et 3 streams,
2 en lecture (le principal sur toute la largeur) ; 20 streams sur 1440 × 810, 16 en
lecture au lieu d'aucun. Une disposition ajustée à la main (à la souris, ou en
appliquant une disposition enregistrée) est respectée telle quelle.

**Des cellules aux pixels.** `cellToTile()` réduit chaque cellule d'un
demi-écart sur les côtés qui touchent une autre tuile, puis
`applyGridLayout()` applique les rectangles aux cartes en pixels —
`left`/`top`/`width`/`height`, en `position: absolute` dans
`#players-grid` (qui est `position: relative`). On arrondit les BORDS et
non les tailles : comme le demi-écart est un nombre entier de pixels, deux
tuiles voisines restent séparées d'EXACTEMENT 4 px après arrondi, sans
chevauchement ni fente. Si un emplacement n'est pas exactement 16:9, ce
n'est pas la page qui affiche des bandes vides : c'est le lecteur Twitch
**lui-même**, à l'intérieur de sa propre iframe, qui applique un éventuel
lettrboxing — comportement standard de n'importe quel lecteur vidéo
embarqué, et un compromis largement préférable à de l'espace perdu sur
toute l'application.

Ce recalcul est déclenché :

- après chaque ajout/suppression/case cochée-décochée (le nombre de tuiles
  change) ;
- après chaque réorganisation (les chaînes échangent leurs emplacements) ;
- après chaque bascule du mode Réorganiser (les en-têtes et les poignées
  apparaissent ou disparaissent, sans changer la place des tuiles — voir
  section 3) ;
- après chaque bascule du panneau de chat (la largeur disponible change) ;
- après chaque mise en avant/retrait d'un stream (voir section 5 : les
  épingles par défaut changent) ;
- à chaque déplacement du coin d'une tuile en cours de redimensionnement
  (voir section 15) ;
- à chaque redimensionnement, détecté via un **`ResizeObserver`** posé sur
  `#players-grid` (plus fiable qu'un simple écouteur `resize` sur
  `window`, car il détecte aussi les changements de taille internes à la
  page, comme l'apparition du panneau de chat, sans dépendre d'un
  redimensionnement de la fenêtre elle-même).

`#players-grid` reste en `overflow: hidden` de façon définitive : les
cellules pavent exactement la zone disponible, aucun contenu ne devrait
jamais déborder.

**Optimisation : une seule liste de chaînes visibles par rendu.**
`getVisibleChannels()` refiltre `state.entries` à chaque appel. Or un
rendu complet (`renderPlayersGrid()`) a besoin de cette liste à plusieurs
endroits : pour placer les cartes, pour savoir si la mise en avant doit
s'appliquer (`isFeatureSplitActive()`), et pour positionner les tuiles
(`applyGridLayout()`). Plutôt que de laisser chaque fonction rappeler
`getVisibleChannels()` de son côté (jusqu'à 4 refiltrages du même tableau
pour un seul rendu), `isFeatureSplitActive(visibleChannels)` et
`applyGridLayout(visibleChannels)` acceptent toutes deux un paramètre
optionnel : `renderPlayersGrid()` calcule la liste UNE fois et la
propage aux deux. Le paramètre reste optionnel (repli sur
`getVisibleChannels()` si omis) car `applyGridLayout()` est aussi
appelée sans liste sous la main depuis `scheduleGridLayout()`
(redimensionnement, bascule du panneau de chat) — même principe déjà
appliqué à `startsUnmuted` dans `mountPlayer()` (calculé une fois par
`renderPlayersGrid()` et transmis, plutôt que recalculé à l'intérieur).

### 5. Mise en avant de streams (un quart chacun, en haut ; autres autour)

Un clic sur l'étoile (☆/★) de l'en-tête d'un lecteur, en mode
Réorganiser, le "met en avant" : jusqu'à **`MAX_FEATURED_CHANNELS`
(2) streams** peuvent l'être SIMULTANÉMENT, et chacun occupe alors, **par
défaut**, **exactement un quart** de la zone, ancré en haut :

- **un seul stream mis en avant, au moins deux autres streams** : il
  occupe le **quart supérieur gauche**, et tous les autres streams se
  redisposent automatiquement autour de lui (à sa droite, puis en dessous
  sur toute la largeur) ;
- **un seul stream mis en avant, deux autres streams**, dans une zone plus large
  que haute : il est à gauche sur toute la hauteur, les deux autres à droite
  (section 4) ;
- **un seul stream mis en avant, un seul autre stream** : les deux côte à
  côte, le stream mis en avant prenant 60 % de la largeur (voir plus bas
  pourquoi le quart n'y est pas applicable) ;
- **deux streams mis en avant** : ils sont TOUS LES DEUX EN HAUT, côte à
  côte, un quart chacun (ensemble, la moitié supérieure de la zone) : la
  première chaîne mise en avant (`state.featuredChannels[0]`) à gauche, la
  seconde à droite. Les autres streams remplissent alors la moitié
  inférieure.

Ces tailles sont celles de DÉPART : chaque tuile reste redimensionnable à
la main (section 15), sans perdre la mise en avant — les streams mis en
avant sont épinglés par défaut (`getDefaultPins()`), et gardent toujours
les premiers emplacements (section 4), donc leur place en haut.

**Pourquoi pas une simple colonne à 25% ?** Une première version de cette
fonctionnalité réservait 25% de la LARGEUR sur toute la hauteur à la
tuile mise en avant (une colonne de gauche, façon barre latérale). Ça
donnait bien 25% de l'aire, mais pas du tout la disposition demandée :
la tuile occupait tout un côté au lieu d'un unique coin, et les autres
tuiles restaient cantonnées dans les 75% de droite plutôt que d'entourer
la vedette des deux côtés (droite ET dessous). D'où la version actuelle,
en quadrants.

**Cliquer sur une étoile AJOUTE, ne remplace plus.** Contrairement à une
version précédente limitée à un seul stream à la fois (où en choisir un
nouveau remplaçait silencieusement l'ancien), cliquer sur l'étoile d'un
stream qui n'est pas encore mis en avant l'AJOUTE à `state.featuredChannels`
tant que la limite n'est pas atteinte. Au-delà de `MAX_FEATURED_CHANNELS`,
le clic est ignoré et un toast explique qu'il faut d'abord en retirer un
— un remplacement silencieux du premier choix aurait été surprenant
(perdre une mise en avant sans avertissement).

**Un seul conteneur, pas de zones séparées.** `#players-grid` contient
toutes les cartes (y compris les vedettes) — pas de conteneurs séparés.
Une vedette n'a rien de spécial dans le DOM : c'est le calcul de
disposition (`applyGridLayout()`) qui lui donne une épingle par défaut, et
donc sa place en haut.

**Le calcul : `getDefaultPins()` et le solveur.** Les favoris sont épinglés
et occupent les premiers emplacements ; le solveur (section 4) en déduit le
reste :

- **deux favoris** : deux épingles, les deux quarts supérieurs. Le solveur
  coupe à mi-hauteur : la bande du haut est remplie exactement par les deux
  épingles (**exactement 1/4 de la surface chacune**), la moitié inférieure
  reçoit les autres streams, disposés en grille régulière ;
- **un favori et au moins deux autres streams** : une épingle sur le quart
  supérieur gauche (la moitié de la largeur × la moitié de la hauteur,
  **exactement 1/4**). Le "L" qui l'entoure n'est pas un rectangle : le
  solveur le coupe en deux rectangles, entre lesquels les autres streams
  sont répartis pour que leurs surfaces restent comparables, **en
  commençant par celui de droite** :

  ```
  ┌───────────┬───────────┐
  │  favori   │  autres   │  ← à droite du favori : 1/4 de la surface
  │   (1/4)   │ (1re part)│
  ├───────────┴───────────┤
  │        autres         │  ← en dessous : 1/2 de la surface
  │       (2e part)       │
  └───────────────────────┘
  ```

  Le rectangle de droite vaut 1/4 de la surface, celui du dessous 1/2 : ils
  reçoivent donc environ 1/3 et 2/3 des autres streams. Par exemple, 2
  autres streams : 1 + 1 ; 3 autres : 1 + 2 ; 6 autres : 2 + 4 ; 9 autres :
  3 + 6. Chaque rectangle est rempli par une grille régulière ;
- **un favori et un seul autre stream** : le quart supérieur gauche
  laisserait du vide autour de l'unique autre tuile, alors que la zone doit
  être remplie à 100 %. L'épingle du favori prend donc `FEATURED_SOLO_RATIO`
  (60 %) de la largeur sur toute la hauteur, et l'autre stream le reste.

**Plus de cases vides.** L'ancienne grille CSS laissait des cases vides
avec peu d'"autres" streams (une conséquence du découpage en blocs fixes
sur une grille régulière). Ce n'est plus le cas : chaque rectangle est
rempli à 100 %, les tuiles s'étirant au besoin (le lecteur Twitch affichant
alors éventuellement des bandes noires en interne, voir section 4). La
contrepartie est le cas "un favori et un seul autre stream" ci-dessus, où
le quart exact ne peut pas s'appliquer.

**Jusqu'à deux à la fois, et seulement si ça a un sens.**
`state.featuredChannels` mémorise les chaînes mises en avant, dans
l'ordre (tableau vide si aucune). `getActiveFeaturedChannels()` filtre ce
tableau sur les chaînes encore VISIBLES, et `applyEntriesChange()` (comme
`init()`) enregistre le résultat : **une chaîne décochée perd son étoile**.
Recochée, elle revient comme une nouvelle chaîne, et elle ne compte plus dans
la limite de deux. `isFeatureSplitActive()`
détermine ensuite si le découpage en quarts doit réellement s'appliquer :

```js
function isFeatureSplitActive(visibleChannels) {
  const visible = visibleChannels || getVisibleChannels();
  const active = getActiveFeaturedChannels(visible);
  return active.length > 0 && visible.length > active.length;
}
```

La condition `visible.length > active.length` évite un cas dégénéré :
si TOUS les streams affichés sont mis en avant (rien d'"autre" avec quoi
partager l'espace), réserver des quarts n'aurait aucun sens — la disposition
utilise alors toute la surface disponible, comme en l'absence de mise en
avant (aucune épingle : une grille régulière).

**Le son.** Seul le PREMIER stream mis en avant
(`state.featuredChannels[0]`, pas n'importe lequel des deux) démarre
avec le son : avec deux streams mis en avant, laisser le son actif sur
les DEUX serait très perturbant (deux flux audio superposés). Sans mise
en avant, comme avant : le premier stream visible (`getMainChannel()`, lu par
`mountPlayer()`).

Quand les streams affichés changent, `renderPlayersGrid()` garde un stream avec
le son, et un seul :

- le stream **retiré** avait le son : le principal le prend, sauf si un autre
  stream affiché l'a déjà. Si tout était coupé, tout le reste ;
- le principal est un **nouveau** lecteur (disposition appliquée avec ses streams) : il démarre avec
  le son, les streams déjà affichés sont coupés.

Tant qu'un lecteur charge (avant `READY`), le SDK Twitch répond toujours « pas
coupé » à `getMuted()` et ignore `setMuted()`. `isPlayerMuted()` et
`setPlayerMuted()` passent donc par le son voulu, retenu dans `playerWatches` et
appliqué quand le lecteur est prêt.

**Interaction avec le glisser-déposer.** Les streams mis en avant
occupent toujours les premiers emplacements, quelle que soit leur position
dans l'ordre d'affichage : réordonner les chaînes par glisser-déposer ou
au clavier (section 7) n'a donc aucune incidence sur eux. Cela échange en
revanche les emplacements des streams NON mis en avant, comme sans mise en
avant ; les tailles, elles, restent celles des emplacements.

### 6. Routage par hash d'URL

Seules les chaînes **visibles** (cochées) sont encodées dans le **hash**
de l'URL (la partie après le `#`), au format :

```
https://votre-domaine.com/#zerator/gotaga/ninja
```

Ce choix (plutôt qu'un chemin d'URL classique) évite toute configuration
de réécriture d'URL côté hébergement : le hash n'est jamais envoyé au
serveur, donc le site fonctionne à l'identique sur un simple hébergement
statique. Voir `readChannelsFromHash()` et `writeChannelsToHash()` dans
`app.js`.

L'adresse peut aussi porter un paramètre de **langue**, `?lang=en`, placé AVANT
le hash (`https://votre-domaine.com/?lang=en#zerator/gotaga`) : il ne concerne
pas les chaînes, et `writeChannelsToHash()` le conserve puisqu'elle ne réécrit
que le hash (section 17).

Un lien de **partage** peut porter, de la même façon avant le hash, une
**disposition** (section 13) : `stars`, `sizes` et `name` pour une disposition
avec streams, `shape`, `sizes` et `name` pour une forme seule (et `template` /
`main` dans les liens des anciens modèles). Ces paramètres ne servent qu'une
fois : `importSharedLayoutFromUrl()` les lit au chargement, applique la
disposition, puis les retire de l'adresse.

Un hash qui commence par **`config=`** n'est pas une liste de chaînes : c'est un
lien de configuration (section 18). `readChannelsFromHash()` l'ignore, et le
hash est remplacé par la liste des streams affichés une fois l'import proposé.

### 7. Glisser-déposer (drag and drop)

Le réordonnancement utilise l'**API HTML5 Drag and Drop native du
navigateur**, sans dépendance externe (voir `attachDragEvents()` et
`reorderChannels()`). Seul l'ordre des chaînes (`state.entries`) change : les
cartes ne sont **jamais déplacées dans le DOM**, leur place à l'écran étant
posée par `applyGridLayout()`. Déplacer une `<iframe>` la recharge
(`insertBefore()`) ou, avec `moveBefore()`, la rend invisible un instant, ce qui
suffit à Twitch pour la mettre en pause (section 22). L'ordre de tabulation suit
celui des streams grâce aux propriétés CSS `reading-flow` / `reading-order`.
Le nombre de tuiles ne changeant pas, les
TAILLES (les épingles, section 4) ne changent pas non plus : seul
l'emplacement de chaque chaîne est recalculé par `applyGridLayout()`, les
deux chaînes échangeant leurs emplacements.

**Démarrer le drag depuis n'importe quel point de la tuile, pas
seulement l'en-tête.** L'API Drag and Drop natif n'active `dragstart` que
sur l'élément qui porte explicitement `draggable="true"` (ou l'un de ses
enfants directs sans conteneur intermédiaire non-draggable) : au départ,
seul l'en-tête (`.player-card-header`) portait cet attribut, donc on ne
pouvait attraper une carte que par sa fine barre du haut.

Un second problème s'ajoute sur la vidéo elle-même : `.player-card-video`
contient une **iframe** (le lecteur Twitch), c'est-à-dire un tout autre
contexte de navigation, qui capte ses propres évènements souris. Un clic
puis glisser démarré directement sur la vidéo ne remonte donc jamais
jusqu'au document parent, même si on rendait la vidéo elle-même
`draggable`.

La solution retenue est un overlay transparent, `.player-card-dragzone`
(voir `style.css`), positionné en `absolute; inset: 0` par-dessus
toute la tuile — y compris la vidéo — mais **sous** l'en-tête
(`z-index: 1` contre `2`), et **masqué en dehors du mode Réorganiser**
comme l'en-tête. Cet overlay appartient au document principal : il capte
donc normalement les évènements souris sur toute la surface de la tuile.
`createPlayerCard()` (dans `app.js`) pose `draggable = true` à la fois
sur l'en-tête et sur cet overlay, et `attachDragEvents(card, [header,
dragZone])` attache les écouteurs `dragstart`/`dragend` aux deux : le
glisser-déposer peut ainsi démarrer aussi bien depuis la barre
supérieure que depuis n'importe quel point du lecteur. Les évènements de
survol et de dépôt (`dragover`/`dragleave`/`drop`), eux, restent posés
sur la carte entière (`card`), donc inchangés par cet ajout. Les poignées de redimensionnement d'angle
(section 15) sont posées AU-DESSUS de cet overlay (`z-index: 3`, contre 1) :
elles restent attrapables en mode Réorganiser, et un glissement qui en part
ne déclenche jamais un glisser-déposer de la tuile.

**Alternative clavier (accessibilité).** Le glisser-déposer natif n'a pas
d'équivalent clavier standard. `.player-card-header` porte donc
`tabindex="0"` (toujours, pas seulement en mode Réorganiser : l'élément
est de toute façon `display: none` hors de ce mode, donc naturellement
exclu de l'ordre de tabulation par le navigateur) et écoute `keydown` sur
les **4 flèches**, via la table `ARROW_KEY_DIRECTIONS` :

```js
const ARROW_KEY_DIRECTIONS = {
  ArrowUp: -1,
  ArrowLeft: -1,
  ArrowDown: 1,
  ArrowRight: 1,
};
```

Haut et gauche avancent la chaîne d'un cran, bas et droite la reculent
d'un cran, via `moveChannelByKeyboard()`, qui réutilise
`reorderChannels()` avec la chaîne voisine correspondante (donc les
mêmes garde-fous en bout de liste). Toutes les 4 flèches partagent la
même sémantique à un seul axe plutôt que de tenter une navigation
spatiale (haut/bas = ligne, gauche/droite = colonne) : le nombre de
colonnes de la disposition change dynamiquement avec la taille de la fenêtre
(voir section 4), donc "la case du dessus" n'est pas une notion stable
d'un redimensionnement à l'autre — mieux vaut un seul ordre linéaire
prévisible, accessible par n'importe quelle flèche. Le focus reste sur
le même en-tête après le déplacement, pour pouvoir enchaîner plusieurs
flèches sans avoir à re-cliquer.

### 8. Thème sombre / clair

Le thème est piloté par un attribut `data-theme` ("dark" ou "light") posé
sur `<html>`, dont dépendent les variables CSS (`style.css`) :

```css
html[data-theme="light"] {
  --bg-app: #f7f7f8;
  --text-primary: #0e0e10;
  /* ... */
}
```

Pour éviter un "flash" de thème sombre au chargement si l'utilisateur a
choisi le thème clair lors d'une visite précédente, un **petit script
inline** est exécuté en tout début de `<head>` dans `index.html`, avant le
chargement de la feuille de style : il relit la préférence en
`localStorage` et positionne l'attribut `data-theme` immédiatement.
`app.js` (fonction `applyTheme()`) relit ensuite la même valeur pour
garder `state.theme` synchronisé et gérer le clic sur le bouton de bascule
(icône soleil/lune, en haut de l'aide).

L'**icône du logo de l'en-tête** suit le même attribut : deux images sont
dans le DOM et le CSS n'affiche que celle du thème courant (voir "Logo et favicon"
dans la section Personnalisation). Aucun JavaScript n'intervient : comme
`data-theme` est posé avant le premier rendu, la bonne variante du logo
s'affiche d'emblée, sans flash, et `applyTheme()` n'a rien à faire pour lui.

### 9. Persistance

En plus du hash d'URL (qui ne porte que les chaînes visibles), l'état
complet — chaînes connues et leur statut, mode Réorganiser, thème, langue
(clé `streamwall:lang`, écrite par i18n.js : section 17),
visibilité du chat, chaîne de chat sélectionnée, synchronisation des chats (clé
`streamwall:chatFollowsMain` : section 10), chaînes mises en avant
(section 5), tailles ajustées à la main (section 15), dispositions (clé
`streamwall:savedLayouts`) et disposition affichée (clé
`streamwall:activeLayout` : section 13), case « Enlever les streams hors
ligne » (clé `streamwall:removeOffline`) et chaînes en ajout automatique (clé
`streamwall:autoAddChannels`, seulement des chaînes encore dans la liste :
section 23) — est
sauvegardé dans
`localStorage` (voir `persistState()` et `loadInitialState()`). Les clés des
versions précédentes (`streamwall:presets`, `streamwall:templates`,
`streamwall:activeTemplate`) sont converties au premier chargement puis
effacées (`migrateLegacyLayouts()`, section 13). Au chargement, les chaînes
enregistrées sont elles aussi nettoyées (`sanitizeChannelName()`, sans
doublon). Pour emporter tout cet état dans un autre navigateur : section 18.

### 10. Panneau de chat : iframe directe (et non SDK JS)

Comme la vidéo de chaque stream est déjà affichée séparément via
`Twitch.Player` (voir section 1), le panneau de chat n'a besoin
d'afficher que le chat seul. Twitch documente cela comme un **widget de
chat autonome**, intégré via une simple `<iframe>` dont l'URL suit ce
format (voir https://dev.twitch.tv/docs/embed/chat/) :

```
https://www.twitch.tv/embed/<chaine>/chat?parent=<domaine>[&darkpopout]
```

- `parent` (obligatoire) : même règle que pour `Twitch.Player`, voir la
  section sur le [paramètre `parent`](#le-paramètre-parent-de-twitch-point-critique)
  plus bas — calculé dynamiquement via `getParentDomain()`.
- `darkpopout` (optionnel) : bascule le chat Twitch sur son thème sombre.
  Le code n'ajoute ce paramètre que lorsque `state.theme === "dark"`,
  pour rester visuellement cohérent avec le thème de l'application.

Cette URL est construite par `buildChatEmbedUrl()` dans `app.js`, puis
posée comme `src` d'un élément `<iframe data-channel="<chaine>">` inséré
dans `#chat-embed-container` par `renderChatOnly()`, qui est appelée :

- à chaque changement de chaîne sélectionnée dans le menu déroulant du
  chat ;
- à chaque ajout/suppression/case cochée-décochée d'une chaîne (le chat
  peut devoir basculer sur une autre chaîne si celle affichée est
  retirée) ;
- à chaque bascule de thème (pour ajouter/retirer `darkpopout`) ;
- à chaque ouverture ou fermeture du panneau (bouton "Afficher/Masquer le
  chat").

**Un chat masqué n'est pas chargé.** Par défaut, l'iframe du chat affiché
n'existe que lorsque le panneau est ouvert (`state.chatVisible`) : le fermer
la détruit, le rouvrir la recharge. Un chat Twitch est une application
complète (scripts, connexion permanente au serveur de discussion, émoticônes) :
le laisser tourner derrière un panneau fermé prenait de la connexion et de la
mémoire aux vidéos, et il était même chargé à l'ouverture du site alors que
le panneau est fermé par défaut. `updateChatPanelVisibility()` ne s'occupe que
de l'attribut `hidden` du panneau (voir `.chat-panel[hidden]` dans
`style.css`) ; le bouton appelle ensuite `renderChatOnly()`, qui monte ou
détruit les iframes.

Contrepartie : un chat non coché « Garder chargé » se recharge à chaque
réouverture. Sous Firefox, dont la protection contre le pistage isole les
cookies de Twitch dans l'iframe, il peut alors redemander la connexion.

**Case « Garder chargé » : garder certains chats en arrière-plan.** Par
défaut, changer de chaîne dans le menu déroulant du chat détruit l'iframe
de l'ancienne chaîne, et revenir à celle-ci la recharge entièrement. La
case « Garder chargé » (`#chat-keep-loaded`, à droite du menu) fait
exception, **chaîne par chaîne** :
cochée pour la chaîne affichée, celle-ci est ajoutée à `state.keptChats`
(mémorisé dans `localStorage`, clé `streamwall:keptChats`), et son chat
reste monté — masqué par l'attribut `hidden` — quand on passe à une autre
chaîne ou qu'on ferme le panneau. Y revenir le retrouve tel quel, fil de
discussion et connexion compris, sans rechargement. La case reflète toujours
la chaîne affichée.

`#chat-embed-container` contient donc au plus **une iframe par chaîne**
(repérée par `data-channel`), et `renderChatOnly()` y monte exactement :

- l'iframe de la chaîne affichée (`state.chatChannel`), visible, si le
  panneau est ouvert ;
- celles des chaînes de `state.keptChats` encore affichées sur le mur,
  masquées. Elles sont chargées dès qu'on coche la case et dès
  l'ouverture de la page, même si on ne les a pas encore affichées
  pendant cette visite : « gardé chargé » veut dire connecté en
  permanence.

Toute autre iframe est détruite. Un chat gardé dont la chaîne est retirée
ou décochée du mur est donc détruit, mais reste coché : il sera de nouveau
gardé si la chaîne revient. Oublier définitivement une chaîne (bouton
« × » de la fenêtre « Changer les streams ») la retire aussi de
`state.keptChats`.

`renderChatOnly()` est en outre **idempotente** : elle compare, pour
chaque iframe montée, son `src` à l'URL attendue (`buildChatEmbedUrl()`)
et ne touche à rien si tout correspond. Sans cette vérification, un appel
sans rapport avec le chat affiché (ex. ajouter une chaîne à la grille, ce
qui déclenche aussi `applyEntriesChange()` → `renderChatOnly()`)
détruirait et recréerait les iframes — donc leur session — pour rien.
Seule la bascule de thème recharge les chats montés, gardés compris :
Twitch fixe le thème dans l'URL (`darkpopout`), il n'y a pas d'autre
moyen de le changer.

Chaque chat gardé consomme de la mémoire et une connexion au chat Twitch :
c'est pourquoi ce n'est pas le comportement par défaut.

**Bouton « Synchroniser les chats » : le chat suit le stream principal.**
`#btn-chat-sync`, au-dessus du menu déroulant, bascule `state.chatSync`
(`setChatSync()`, mémorisé sous `streamwall:chatFollowsMain`). C'est **actif par
défaut** ; tant que ça l'est, le bouton est violet et indique « Désynchroniser les
chats » (`updateChatSyncButton()`). `applyGridLayout()` appelle alors `syncChatToMain()` avec le stream
de l'emplacement 0, donc à chaque changement de principal (couronne, étoile,
ordre, ajout, retrait, disposition appliquée) : le panneau affiche son chat. Avec deux streams
mis en avant, c'est le premier, celui qui a le son. La synchronisation ne va que
dans ce sens : choisir un chat dans la liste ne change pas le mur, mais
**l'arrête**. Un chat « Gardé chargé » est retrouvé sans rechargement, comme
lors d'un changement à la main.

**Se connecter pour écrire dans le chat.** Comme l'iframe pointe
directement vers `www.twitch.tv`, avec **ses propres cookies de
session**, totalement indépendants du site qui l'embarque : se connecter
à Twitch n'importe où dans ce même navigateur (via le lien "Se
connecter" affiché directement DANS le panneau de chat par Twitch
lui-même pour un visiteur non identifié, ou sur `twitch.tv` dans un
autre onglet) suffit à connecter automatiquement le chat, sans que
StreamWall n'ait rien à transmettre à cette iframe.

> ⚠️ **Un flux OAuth applicatif (Implicit Grant, etc.) a été
> volontairement écarté ici** : il aurait exigé d'enregistrer une
> application sur https://dev.twitch.tv/console/apps (un `Client-Id`
> propre à ce déploiement, à maintenir) pour, au final, ne RIEN changer à
> l'état de connexion de cette iframe — elle ne sait lire que le cookie
> de session twitch.tv, pas un jeton fourni par la page qui l'embarque.
> Un jeton OAuth applicatif ne serait utile que pour appeler l'API Twitch
> (Helix) **depuis StreamWall lui-même** (afficher un pseudo connecté
> dans son propre menu, chercher des chaînes...), un axe volontairement
> non poursuivi pour l'instant.

### 11. Auto-complétion des chaînes déjà connues

Le champ d'ajout (`#modal-add-input`) est relié à un `<datalist>` HTML
natif (`#modal-known-channels`, attribut `list` sur le champ) : taper
quelques lettres (ex. "ze") propose, dans un menu déroulant natif du
navigateur, les chaînes déjà connues de CE navigateur qui correspondent
— sans code de filtrage à écrire ni de composant de menu déroulant fait
main, le navigateur s'en charge entièrement (filtrage au fil de la
saisie, navigation au clavier, accessibilité).

`renderKnownChannelsDatalist()` (dans `app.js`) reconstruit la liste des
`<option>` à partir de `state.entries` (**toutes** les chaînes déjà
ajoutées un jour dans ce navigateur, visibles ou non — pas seulement
celles actuellement affichées), triées alphabétiquement. Elle est
appelée à chaque changement de cette liste (`applyEntriesChange()`),
à l'ouverture de la modale (`openModal()`), et une fois au chargement de
la page (`init()`) pour refléter immédiatement les chaînes restaurées
depuis `localStorage`.

> ⚠️ **Limite assumée, volontaire** : cette auto-complétion ne propose
> QUE des chaînes déjà tapées/ajoutées par le passé dans ce navigateur —
> pas n'importe quel streamer Twitch existant. Proposer l'intégralité du
> catalogue Twitch demanderait d'interroger son moteur de recherche en
> direct pendant la saisie ; l'API officielle documentée pour ça (Helix,
> endpoint "Search Channels") exige **toujours** un `Client-Id` ET un
> jeton OAuth, sans exception, ce qui imposerait soit un backend pour
> garder un `Client Secret` au chaud (contraire à l'architecture 100 %
> statique de ce projet), soit un vrai flux de connexion Twitch côté
> utilisateur — une portée bien plus large qu'un simple champ
> d'auto-complétion, écartée ici pour cette raison (voir aussi l'encadré
> de la section 10).

### 12. Validation du nom de chaîne à l'ajout

`validateChannelName()` (dans `app.js`) vérifie, **avant** tout appel à
`addChannelEntry()`, que la saisie correspond aux règles Twitch (lettres,
chiffres et underscore uniquement, 25 caractères au plus — voir
https://help.twitch.tv/s/article/username-faq ; un nouveau compte en demande au
moins 4, mais des chaînes plus courtes existent, comme « xqc » ou « ea » : le
minimum accepté est 2) et affiche un message
d'erreur précis sous le champ (`#modal-add-error`) sinon, sans jamais
tenter la création d'un lecteur pour un nom manifestement invalide.

Cette fonction fait volontairement double emploi avec
`sanitizeChannelName()` (section 2) : cette dernière reste utilisée telle
quelle pour les chaînes venant du **hash d'URL**, un contexte sans
retour utilisateur possible où corriger silencieusement (en retirant les
caractères invalides) est le seul choix raisonnable. `validateChannelName()`,
elle, ne corrige jamais silencieusement : elle REFUSE et explique,
puisqu'un humain est en train de regarder le formulaire.

> ⚠️ **Limite assumée** : cette validation ne vérifie que le **format**
> du nom, pas qu'un compte Twitch de ce nom existe réellement. Vérifier
> une existence réelle demanderait d'appeler l'API Helix de Twitch, qui
> exige un `Client-Id` (et un jeton applicatif, donc potentiellement un
> `Client Secret`) — impossible à faire proprement sans backend, ce qui
> contredirait l'architecture 100 % statique de ce projet. Un nom bien
> formé mais inexistant affichera donc toujours l'écran d'erreur standard
> du lecteur Twitch une fois ajouté (voir aussi "Limitations connues").

### 13. Dispositions : un seul système (forme, streams, partage)

Une **disposition** retient la **forme du mur** — le nombre de tuiles, les
streams mis en avant et la taille de chaque tuile ajustée à la main — et, si
l'utilisateur le souhaite, **ses streams**. Elle remplace deux systèmes des
versions précédentes, qui se recoupaient et se bloquaient l'un l'autre : les
« dispositions favorites » (des streams avec leurs tailles, dans un onglet de
la fenêtre « Changer les streams ») et les « modèles de disposition » (une
forme seule, créée en mode Réorganiser avec un panneau à part, et suspendue
par la moindre étoile). Tout se passe désormais au même endroit : la
**fenêtre du bouton « + »** (« Changer les streams »), sous la liste des
chaînes (section 11 d'`app.js`).

**Le modèle de données.** `state.layouts` (clé `streamwall:savedLayouts`) :

```json
{
  "id": "layout-mxhi6d04-t8o63b",
  "name": "Soirée ranked",
  "slots": 4,
  "featured": 1,
  "pins": { "0": { "x0": 0, "y0": 0, "x1": 0.6, "y1": 0.6 } },
  "channels": ["aaaa", "bbbb", "cccc", "dddd"]
}
```

- `slots` : le nombre de tuiles (1 à `MAX_LAYOUT_SLOTS`, 50) ;
- `featured` : le nombre de streams mis en avant (0 à `MAX_FEATURED_CHANNELS`,
  2). Il fait partie de la forme : il choisit la disposition par défaut
  (section 5) et la signature `étoiles:tuiles` sous laquelle les tailles sont
  mémorisées (section 15). Une étoile sans autre stream à côté ne compte pas
  (`getEffectiveFeatured()`, même règle qu'`isFeatureSplitActive()`) ;
- `pins` : les tailles ajustées à la main, au format de `manualLayouts`
  (numéro d'emplacement -> rectangle en fractions de la zone). `{}` veut dire
  « disposition automatique » : la disposition par défaut, qui s'adapte à la
  forme de l'écran — elle est enregistrée comme telle ;
- `channels` : les chaînes **dans l'ordre des emplacements** — les mises en
  avant d'abord, la première étant le stream principal, puis les autres dans
  l'ordre d'affichage (`getChannelsBySlot()`) —, ou `null` pour une **forme
  seule**.

Les tailles appartenant aux EMPLACEMENTS et non aux chaînes (section 15),
retenir l'ordre des emplacements suffit pour que chaque chaîne retombe sur sa
tuile d'origine ; les épingles étant des fractions, elles s'adaptent à une
fenêtre d'une autre taille.

La disposition appliquée en dernier est retenue dans `state.activeLayout`
(clé `streamwall:activeLayout`) : `{ "id": "…", "shapeOnly": false }`, où
`shapeOnly` dit si elle a été appliquée en forme seule.

**La section des dispositions** (`#modal-layouts`) est dans la fenêtre
« Changer les streams », entre la liste des chaînes et « Transférer ma
configuration » : choisir ses streams et la forme du mur se fait au même
endroit. Elle est remplie à l'ouverture de la fenêtre (`openModal()` : la
liste, la galerie au premier passage, la barre de la disposition affichée). La
fenêtre, plus large que les autres (480 px, `.modal--streams`, pour cinq
dispositions conseillées par rangée), défile si l'écran est peu haut ; son
pied — le message des dispositions et « Valider » — reste alors collé en bas
(`position: sticky`). Fermer la fenêtre abandonne un renommage en cours ; rien
d'autre n'est perdu. Échap dans le champ d'un renommage l'annule sans fermer la
fenêtre.

La rubrique est **repliée à chaque ouverture** de la fenêtre (`openModal()`
appelle `setLayoutsExpanded(false)` ; rien n'est mémorisé) : la fenêtre s'ouvre
sur la liste des chaînes. Son titre est un bouton (`#layouts-toggle`,
`aria-expanded`, `aria-controls="layouts-body"`) dont le chevron pivote d'un
quart de tour ; la déplier (`toggleLayoutsSection()`) l'amène en haut de la
fenêtre (`scrollIntoView`, sans animation si l'utilisateur réduit les
animations). Le lien du point 1 est dans l'en-tête de la rubrique, toujours
visible ; les autres points sont dans `#layouts-body`, masqué quand elle est
repliée. De haut en bas :

1. un lien **« Réorganiser le mur »** (`enterReorderModeFromLayouts()`), à
   droite du titre, **visible même rubrique repliée**, affiché hors du mode
   Réorganiser dès qu'un stream est affiché. C'est la seule entrée dans ce
   mode : il ferme la fenêtre et passe en mode Réorganiser (le focus va au
   bouton « Terminer » du menu, qui en sort), pour redimensionner les tuiles
   avant de rouvrir la fenêtre et d'enregistrer ;
2. la **barre de la disposition affichée** (`#layouts-status`, voir plus bas) ;
3. **le nom et « Enregistrer »** (bouton ou Entrée, `saveLayoutFromWall()`), avec
   la case **« Retenir les streams affichés »** (cochée par défaut) : le mur
   AFFICHÉ devient une disposition. `captureWall()` relève le nombre de tuiles,
   les étoiles qui comptent, une COPIE des épingles mémorisées pour la
   combinaison (un redimensionnement ultérieur ne doit pas la modifier en douce)
   et les streams dans l'ordre des emplacements, gardés seulement si la case est
   cochée. Un nom déjà pris (sans tenir compte de la casse) **met à jour** la
   disposition de ce nom. Elle devient la disposition affichée, sans que rien ne
   bouge, et le message dit ce qui a été retenu (`describeLayout()` : « 4
   streams, 1 mis en avant, tailles ajustées », ou « forme seule (…) ») ;
4. **« Mes dispositions »** (`renderLayoutsList()`) : par ligne, une vignette de
   la forme (`createLayoutThumbnail()`, d'après les cellules que le solveur
   calcule pour une zone aux proportions du mur, `getLayoutCells()` : la tuile
   principale en violet, celle du second stream mis en avant en violet clair),
   le nom — un clic applique la disposition —, les streams retenus ou « Forme
   seule · N tuiles », puis **« Appliquer à mes streams »** (forme seule ;
   seulement sur une disposition avec streams), **« Renommer »** (le nom devient
   un champ, à sa place : Entrée ou quitter le champ valide, Échap annule, un nom
   vide ou déjà pris est refusé — `startLayoutRename()`, `renameLayout()`),
   **partage** et **suppression** ;
5. **« Dispositions conseillées »** (`renderLayoutsGallery()`, construite à la
   première ouverture puis seulement mise à jour, pour ne pas faire perdre le
   focus au bouton cliqué) : `BUILTIN_LAYOUTS` — côte à côte, Principal + 2,
   Principal + 3 à droite, Principal + 3 en bas, 2 × 2, Principal + 5, 3 × 2,
   Principal + 7 et 3 × 3 —, des formes seules sous l'identifiant
   `builtin:<key>` (`toBuiltinLayout()`, `getLayoutById()`), dont le nom suit la
   langue ; celle qui est affichée est mise en valeur (`aria-pressed`) ;
6. le **message** (`#layouts-feedback`), dans le pied de la fenêtre, à gauche
   de « Valider » : disposition appliquée ou enregistrée, erreur. Il reste
   visible quand la fenêtre a défilé, et sa place est réservée pour que le pied
   ne change pas de hauteur.

**Appliquer une disposition** (`applyLayout()`, qui appelle
`applyLayoutToState()` puis redessine) :

- **avec ses streams** (`placeLayoutStreams()`) : ses chaînes deviennent
  visibles dans leur ordre (une chaîne jamais ajoutée ici est créée à la
  volée), les autres sont décochées SANS être oubliées, comme une case décochée
  (section 2), et ses étoiles deviennent exactement celles du mur
  (`state.featuredChannels`) ;
- **en forme seule** (disposition sans streams, disposition conseillée, ou
  « Appliquer à mes streams ») : `dispatchStreamsOnLayout()` —
  1. ordre de répartition : les streams affichés dans l'ordre de leurs
     emplacements (le principal d'abord) ; à la suite, si besoin, les chaînes
     connues mais masquées, dans leur ordre ;
  2. les N premiers (N = nombre de tuiles) deviennent les streams affichés,
     dans cet ordre, et **les autres sont décochés** (pas oubliés). S'il en
     manque même en réaffichant tous les masqués, **rien ne change** et un
     message dit combien en ajouter : une tuile vide laisserait un trou, ce que
     le mur ne fait jamais (section 4) ;
  3. les premiers d'entre eux prennent les étoiles de la disposition.

Dans les deux cas, la forme est écrite comme une **disposition ajustée à la
main** (`writeLayoutSizes()`) : ses épingles, copiées, sous sa signature dans
`manualLayouts` — ou rien si elle n'en a pas : on retrouve alors la disposition
automatique, ce qui efface les tailles que cette combinaison avait. Tout le
reste — calcul des cellules, 100 % de la zone, redimensionnement,
réorganisation — est la mécanique habituelle : une disposition n'est qu'une
façon de remplir l'ordre des chaînes, les étoiles et `manualLayouts`. Rien
n'est verrouillé, et les étoiles font partie de la forme au lieu de la
suspendre. Le message résume ce qui s'est passé (« 2 streams en trop ont été
décochés », « 1 stream masqué a été réaffiché pour la remplir »).

**La disposition affichée.** `getActiveLayout()` renvoie la disposition
appliquée en dernier tant que l'écran a sa FORME : même nombre de tuiles, même
nombre d'étoiles qui comptent. Ajouter ou retirer un stream, ou changer les
étoiles, la **suspend** ; revenir à sa forme la retrouve. Tant qu'elle
s'applique, sa ligne est en violet (`aria-current`, ou `aria-pressed` dans la
galerie) et la barre sous le titre de la section (`updateLayoutsState()`,
rappelée par `applyGridLayout()` à chaque calcul tant que la fenêtre est
ouverte : cocher un stream dans la liste juste au-dessus la met à jour) dit
« « … » est affichée. » — ou **« a été modifiée depuis »** dès que
`isLayoutModified()` voit des tailles différentes (`samePins()`, à 1e-4 près)
ou, pour une disposition appliquée avec ses streams, d'autres streams ou à
d'autres places. Deux boutons apparaissent alors :

- **« Mettre à jour »** (`updateActiveLayoutFromWall()`) : la disposition prend
  les tailles actuelles, et ses streams actuels si elle a été appliquée avec
  eux. Absent pour une disposition conseillée : la barre invite plutôt à
  l'enregistrer sous un nom ;
- **« Rétablir »** (`restoreActiveLayout()`) : la réapplique telle qu'elle a été
  enregistrée, de la même façon qu'elle avait été appliquée.

« Réinitialiser la vue » efface les tailles de la combinaison sans toucher à la
disposition enregistrée : si elle avait des tailles, elle apparaît alors comme
modifiée, et « Rétablir » les retrouve.

**Partager une disposition.** Le bouton de partage de sa ligne copie un lien
(`buildLayoutShareUrl()`, via `buildShareUrl()` : `location.origin` +
`location.pathname` + des paramètres + un hash éventuel — **et non**
`location.href`, pour ne refléter que la disposition) :

```
https://votre-domaine.com/?stars=0&sizes=0-0.0.600.600&name=Soir%C3%A9e#aaaa/bbbb/cccc/dddd
https://votre-domaine.com/?shape=6.0&sizes=0-0.0.667.667_1-667.0.1000.333_…&name=Principal+%2B+5
```

- **avec streams** : les chaînes dans le hash, dans l'ordre des emplacements ;
  `stars`, les **rangs** des streams mis en avant dans cette liste (`0`, ou
  `0.1` — ce sont toujours les premiers, mais un rang quelconque reste lu :
  c'est le format des anciennes dispositions favorites) ; `sizes`, les épingles
  `emplacement-x0.y0.x1.y1` séparées par `_`, les bords en **millièmes** de la
  zone (`encodeSizes()`, `encodePin()` ; le millième suffit — un pixel environ
  sur 1920 px — et deux tuiles qui partagent un bord l'arrondissent pareil).
  `stars` et `sizes` sont présents même vides : `?stars=&sizes=` veut dire
  « aucune étoile, disposition automatique », ce qui compte aussi ;
- **forme seule** : pas de hash, `shape=<tuiles>.<étoiles>` et `sizes` (si elle
  a des tailles) ;
- `name` : le nom, encodé par `URLSearchParams` ; `lang` en tête quand le site
  est en anglais (section 17).

À l'ouverture, `importSharedLayoutFromUrl()` (appelée par `init()` après le
chargement de l'état, avant le premier rendu) lit ces paramètres et les retire
aussitôt de l'adresse (`history.replaceState`, liste `SHARE_PARAMS`) : recharger
la page ne doit pas réappliquer la disposition par-dessus ce qui a été changé
depuis. Ensuite :

- **forme seule** (`shape`, ou les anciens `template` + `main` d'un modèle de
  disposition, décodés par `readSharedShape()` et vérifiés par
  `isValidShapeGeometry()`) : la disposition est ajoutée à celles du
  destinataire (`importLayout()`) et appliquée à ses streams ; s'il en manque,
  elle est seulement ajoutée, et le toast le dit ;
- **avec streams** (`stars` / `sizes`, seulement si le hash du lien est bien ce
  qui s'affiche) : la disposition est appliquée à ces chaînes et, si le lien a
  un nom (liens actuels), ajoutée aux dispositions du destinataire. Un ancien
  lien de disposition favorite, sans nom, est appliqué sans être enregistré.

`importLayout()` ne crée pas de doublon : une disposition déjà présente avec
les mêmes tuiles, étoiles, streams et tailles (à un millième et demi près,
l'arrondi du lien) est réutilisée ; un nom déjà pris par une AUTRE disposition
reçoit un numéro (« Soirée (2) », `getFreeLayoutName()`) plutôt que d'écraser
celle de l'utilisateur. Un paramètre illisible (lien abîmé ou modifié à la main)
est ignoré avec un message, et les streams du lien s'affichent quand même. Il
n'y a pas de bouton « Copier le lien » global dans le menu : partager « ce qui
est affiché maintenant » passe par l'enregistrer (même brièvement) puis copier
son lien. Pour emporter TOUTE la configuration, voir section 18.

**Formes en vignettes.** Les dispositions conseillées et les anciens modèles
sont décrits par des vignettes (rectangles en fractions de la zone, dans l'ordre
de lecture : `compareReadingOrder()`), nettoyées par `normalizeShapeCells()` —
les bords presque égaux deviennent exactement égaux, ceux qui frôlent le bord
de la zone y sont collés —, dont l'une est la vignette principale. Une telle
forme n'est acceptée (`isValidShapeGeometry()`) que si ses vignettes valides
**pavent** la zone — aucun chevauchement, surface totale égale à la zone à un
millième près — et qu'elle se découpe en deux de proche en proche sans
traverser de vignette (`isGuillotineTiling()`) : c'est la seule forme de pavage
que le solveur sait respecter exactement (section 4). Un « moulinet » de cinq
vignettes pave bien la zone, mais aucune coupe ne le sépare.
`getShapeSlotPins()` en fait des épingles : la principale à l'emplacement 0,
puis les autres dans l'ordre de lecture.

**Reprise des anciennes données.** Au chargement, `migrateLegacyLayouts()`
convertit une fois pour toutes les clés des versions précédentes, ajoute le
résultat aux dispositions, puis efface ces clés :

- `streamwall:presets` (dispositions favorites,
  `{ name, channels, layout?: { featured, pins } }`) -> dispositions avec
  streams (`convertLegacyPreset()`). Leurs chaînes étaient rangées dans l'ordre
  d'affichage et leurs étoiles à part : elles sont remises dans l'ordre des
  emplacements (favoris d'abord), ce qui garde chaque taille à sa place. Une
  disposition trop ancienne pour retenir les tailles, ou aux tailles
  illisibles, prend la disposition automatique ;
- `streamwall:templates` (modèles, `{ name, cells, main }`) -> formes seules,
  toutes tuiles épinglées, sans étoile (`convertLegacyTemplate()`) ;
- `streamwall:activeTemplate` -> la disposition affichée, en forme seule.

Un nom porté à la fois par une disposition favorite et par un modèle reçoit un
numéro.

**Robustesse et sécurité.** Au chargement comme à la réception d'un lien ou
d'une configuration (section 18), `sanitizeLayout()` écarte une disposition
inexploitable : nom vide (il est nettoyé et borné à 40 caractères,
`cleanLayoutName()`), nombre de tuiles ou d'étoiles hors bornes, épingle
invalide (`isValidPin()`, section 15) ou d'un emplacement qui n'existe pas,
chaînes invalides (`sanitizeChannelName()`), en double ou en nombre différent
des tuiles. `sanitizeLayouts()` rend ensuite identifiants et noms uniques, et
`sanitizeActiveLayout()` vérifie la disposition affichée. Le nom d'une
disposition est du **texte libre**, y compris reçu par un lien :
`renderLayoutsList()` ne l'insère jamais dans du HTML — le gabarit ne contient
que de la structure fixe et des icônes, et le nom, comme tous les libellés
traduits (section 17), est posé par `textContent` / `setAttribute`, qui
n'interprètent jamais de HTML. Les dispositions sont stockées dans
`localStorage`, donc propres à ce navigateur (voir section 18 pour les
emporter ailleurs).

### 14. Copier le lien et toast de confirmation

`copyShareLink(url)` (dans `app.js`) copie l'URL reçue en paramètre dans
le presse-papiers (`writeToClipboard()`, qui renvoie une promesse et passe par
`navigator.clipboard.writeText()`), puis affiche un toast de confirmation
(`showToast()`). C'est une fonction générique — c'est son appelant, le bouton
de partage de chaque disposition (section 13), qui décide QUELLE url partager.
« Copier le lien » de la configuration (section 18) utilise
`writeToClipboard()` directement et affiche son message dans la fenêtre. Le
même toast annonce aussi, à l'ouverture d'un lien, qu'une disposition partagée
a été appliquée (section 13).

`navigator.clipboard` exige un **contexte sécurisé** (HTTPS, ou
`http://localhost`/`http://127.0.0.1` en développement) et peut être
absent sur d'anciens navigateurs : `writeToClipboard()` retombe alors sur
`fallbackCopyToClipboard()`, qui utilise la technique classique
(`<textarea>` temporaire hors écran + `document.execCommand("copy")`,
dépréciée mais encore largement supportée en repli).

Le toast lui-même (`#toast` dans `index.html`) est un simple message
temporaire positionné en bas à droite — en haut à gauche, sous l'en-tête, pour
les streams ajoutés ou retirés tout seuls (`showToast(message, "top-left")`,
qui pose `data-position="top-left"`, section 23) : `showToast()` force un reflow
(`void el.toast.offsetWidth`) entre le retrait de l'attribut `hidden` et
l'ajout de la classe `is-visible` qui déclenche la transition CSS —
nécessaire car, sans ce reflow forcé, le navigateur peut fusionner les
deux changements de style dans un seul repaint et sauter l'animation
d'entrée si le toast était démasqué juste avant dans le même tick.

### 15. Redimensionnement manuel des tuiles (mode Réorganiser)

En mode Réorganiser — et **seulement** dans ce mode — chaque tuile peut
être redimensionnée à la main en tirant un de ses coins. Toutes les autres
tuiles se réorganisent alors autour d'elle en gardant des tailles à peu
près égales, et continuent de remplir 100 % de l'espace disponible.

**Pourquoi seulement en mode Réorganiser.** Hors de ce mode, seules les
vidéos sont visibles (visionnage sans distraction) : une poignée dans un
angle recouvrirait en plus les commandes du lecteur Twitch (le plein écran
est dans l'angle inférieur droit). Le mode Réorganiser est celui où l'on
arrange l'écran (en-têtes, glisser-déposer) ; son overlay de
glisser-déposer recouvre de toute façon déjà la vidéo. La règle est
appliquée deux fois : la poignée est `display: none` en CSS hors de ce
mode, ET `onGripPointerDown()`/`onGripKeyDown()` sortent immédiatement si
`state.reorderMode` est faux (un glissement ou une touche ne peut donc rien
redimensionner, même par un autre chemin). Le bouton « Réinitialiser la
vue » n'existe lui aussi que dans ce mode.

**Les poignées d'angle.** Chaque carte contient QUATRE poignées, une dans
chacun de ses angles : des `<div class="player-card-resize" role="button"
data-corner="…">` créés par `createPlayerCard()`, chacun un petit triangle.
`data-corner` dit quel coin la poignée tire : `tl` (haut gauche), `tr` (haut
droit), `bl` (bas gauche) ou `br` (bas droit). Tirer une poignée déplace
SON coin, le coin OPPOSÉ reste fixe : la tuile s'agrandit ou se réduit en
largeur ET en hauteur d'un seul geste (l'ancien modèle obligeait à tirer le
côté puis le dessous). Le CSS déduit de `data-corner` la position du
triangle et le curseur (`nwse-resize` pour `tl`/`br`, `nesw-resize` pour
`tr`/`bl`).

**Tous les angles, y compris ceux de la zone.** Une tuile ne peut pas sortir
de la zone : tirer VERS L'EXTÉRIEUR un angle qui touche déjà le bord ne
change rien (le coin tiré est borné à la zone). Tirer ce même angle vers
l'INTÉRIEUR réduit en revanche la tuile par ce coin, l'espace libéré étant
repris par les autres tuiles. Pour AGRANDIR une tuile, on tire donc un angle
qui n'est pas contre le bord, vers l'extérieur de la tuile — par exemple
l'angle bas droit d'une tuile en haut à gauche, ou l'angle haut gauche d'une
tuile en bas à droite. Une tuile du milieu s'agrandit dans n'importe quelle
direction, par n'importe lequel de ses quatre angles.

**Ce qui se passe quand on tire.** La tuile devient **épinglée** sur le
rectangle voulu (en fractions de la zone), et le solveur (section 4)
réorganise toutes les autres tuiles libres autour d'elle. Exemple avec 5
tuiles sur une zone de 1592 × 836 px, en agrandissant la première à 60 % ×
60 % :

```
avant  : 531×418  531×418  531×418  796×418  796×418   (rangées 3 + 2, inversées
                                                         depuis : 2 + 3)
après  : 953×500  635×249  635×247  794×332  794×332   (la 1re tuile agrandie ; les 4 autres
                                                         se répartissent autour, à surfaces
                                                         comparables)
```

Toutes les autres tuiles ont bougé et s'adaptent — pas seulement celles de
la première rangée.

**Plusieurs tuiles redimensionnées : les tuiles épinglées s'adaptent, elles
ne bloquent pas.** Quand on redimensionne une tuile, les AUTRES tuiles déjà
épinglées (un favori, ou une tuile redimensionnée plus tôt) ne sont pas des
obstacles infranchissables : `getTrialPins()` les adapte, dans cet ordre.

1. **Un bord partagé bouge pour les deux tuiles.** Si une tuile épinglée
   COLLE un bord de la tuile qu'on tire — elle le touche, et tout son côté en
   regard est contenu dans celui de la tuile (`glueNeighbor()`) — ce bord
   suit. C'est ce qui rend possible le cas de **deux favoris**, qui
   occupent ensemble toute la largeur de la bande du haut : les élargir
   l'un sans toucher l'autre est impossible, donc élargir l'un rétrécit
   l'autre du même côté (son bord opposé reste fixe), comme de part et
   d'autre d'un séparateur. Dans l'autre sens, réduire le premier **rend la
   place au second** au lieu de laisser un trou ou d'y glisser une autre
   tuile. Le voisin est repéré d'après sa cellule affichée, mais seul CE bord
   de son épingle change : les trois autres restent ceux qu'il avait (sa
   cellule affichée peut avoir été étirée par le solveur tant que la bande
   qui le sépare de la tuile est trop fine pour une tuile ; l'enregistrer
   figerait cet étirement, qui s'accumulerait au fil du geste).
2. **Ce qui est recouvert cède la place.** Une tuile épinglée que la tuile
   recouvrirait quand même — elle n'est pas voisine, ou son côté en regard
   dépasse celui de la tuile — est POUSSÉE : réduite à sa plus grande partie
   rectangulaire qui ne touche pas la tuile (`largestRectAvoiding()`).

Dans les deux cas, une tuile ainsi adaptée garde au moins une cellule
minimale ; sinon la disposition est refusée, et c'est la tuile qu'on tire
qui s'arrête (voir plus bas), pas les autres qui disparaissent. Les épingles
qui n'ont pas à bouger ne sont pas réécrites. (Une version antérieure
traitait au contraire toute tuile épinglée comme un obstacle : avec deux
favoris, qui remplissent toute la largeur, aucun des deux ne pouvait être
élargi, et un tirage en diagonale n'avançait pas du tout.)

**Une taille minimale garantie, pour que rien ne devienne illisible.**
`isValidSlotCell()` refuse toute disposition qui :

- oblige une autre tuile épinglée à descendre sous la taille minimale pour
  s'adapter (voir ci-dessus) ;
- oblige le solveur à abandonner l'épingle de la tuile qu'on tire (les
  épingles plus anciennes, elles, cèdent : voir plus bas) ;
- réduirait une tuile en dessous de `MIN_TILE_WIDTH` × `MIN_TILE_HEIGHT`
  (120 × 68 px) — sauf si la disposition de départ était déjà en dessous
  (beaucoup de streams sur un petit écran) : on n'empire alors pas la
  situation.

Quand le pointeur va plus loin que ce qui est permis, `resizeSlotTo()`
cherche par **dichotomie** la plus grande taille valable sur le chemin (dix
itérations sur l'interpolation des bords) : la tuile s'arrête au dernier
point possible, même si le pointeur a sauté bien au-delà, au lieu de
bloquer net.

**Aimantation aux bords.** `getCellForCorner()` "aimante" le coin tiré au
bord de la zone dès qu'il en est à moins de `RESIZE_SNAP_DISTANCE` (14 px),
pour atteindre facilement toute la largeur ou toute la hauteur ; il est
aussi gardé à au moins une cellule minimale du coin fixe.

**Pas de lamelles : les marges fines sont avalées.** Quand une tuile
redimensionnée laisserait entre elle et le bord de sa région une marge qui ne
donnerait à une tuile libre qu'une vidéo étroite (moins de 170 ou 220 px de
large selon le niveau : `getSnapForVideoWidth()`), le solveur compare, entre
autres, le cas où la tuile **avale** cette marge (elle s'étire jusqu'au bord)
et le cas où une tuile libre s'y loge, et garde celui qui donne les
plus grandes vidéos (voir section 4). Concrètement, c'est un "aimant" : une
tuile qu'on agrandit vers un bord s'y colle dès qu'elle en est à quelques
centaines de pixels au plus, plutôt que de laisser une tuile réduite à une
bande. Le seuil est volontairement modeste (au plus 14 % de la zone) : plus
fort, il donnerait l'impression qu'un glissement ne fait rien.

**La tuile qu'on tire est prioritaire ; les anciennes épingles cèdent.** Quand
plusieurs tuiles ont été redimensionnées, il arrive que leurs épingles ne
puissent plus toutes être respectées ensemble (elles forment par exemple un
"moulinet" qu'aucune coupe ne sépare). Une version antérieure abandonnait
alors les épingles par numéro d'emplacement décroissant — souvent celle de la
tuile qu'on venait de tirer — et refusait le geste : c'était le "blocage au
bout d'un moment". Désormais `solveLayout()` reçoit une **priorité** (la tuile
qu'on tire en tête) et `isValidSlotCell()` n'exige que le respect de CETTE
épingle : ce sont les plus anciennes qui cèdent, et `resizeSlotTo()` les
oublie (elles redeviennent des tuiles libres qui se réorganisent) au lieu de
bloquer l'action en cours. De même, une épingle que le solveur n'a pas pu
respecter à l'affichage (`keptSlots`) n'est plus qu'un fantôme : elle ne
compte plus dans les calculs suivants, sinon elle ferait croire qu'une tuile
est recouverte et bloquerait tout nouveau glissement, même d'un pixel. Il
reste des butées légitimes : une tuile ne peut pas s'agrandir vers un voisin
qui a déjà atteint sa taille minimale, ni au point de réduire une autre
tuile sous 120 × 68 px.

**Le geste : évènements du pointeur.** `onGripPointerDown()`,
`onGripPointerMove()` et `endGripDrag()` s'appuient sur les **Pointer
Events**, qui couvrent d'un seul jeu de gestionnaires la souris, le doigt et
le stylet (`touch-action: none` sur la poignée empêche le navigateur
tactile de prendre le geste pour un défilement). Les gestionnaires sont
posés une fois sur `#players-grid` (délégation), pas sur chaque poignée.
Points techniques importants :

- **La capture du pointeur** (`setPointerCapture()`). Chaque tuile contient
  une **iframe** Twitch, un autre contexte de navigation qui avale les
  évènements souris dès que le curseur la survole : sans précaution, le
  glissement se figerait dès que le curseur passerait au-dessus d'une
  vidéo. La capture redirige tous les évènements suivants vers la poignée,
  où qu'aille le curseur. En complément, `#players-grid` reçoit pendant le
  geste la classe `is-resizing`, qui désactive les évènements sur les vidéos
  et sur la zone de glisser-déposer et impose le curseur de
  redimensionnement partout (`style.css`).
- **Pas de saut sous le curseur.** À la saisie, on mémorise l'écart entre le
  pointeur et le coin de la tuile ; ensuite le coin suit le pointeur avec
  cet écart, il ne "saute" pas pour se centrer dessus.
- **Recalcul immédiat.** Chaque déplacement rappelle `applyGridLayout()`
  (plutôt que `scheduleGridLayout()`) : `currentLayout`, donc la base du
  déplacement suivant, reste toujours cohérent avec ce qui est affiché. Le
  coût est négligeable (quelques dizaines de tuiles au plus).
- **Écriture en fin de geste seulement** : `saveManualLayouts()` n'est
  appelé qu'au relâchement, pas à chaque déplacement.

**Accessibilité : au clavier.** Les poignées sont des `<div role="button">`
avec un `aria-label` ("Redimensionner <chaîne> par son coin bas droit :
glisser, ou flèches du clavier"). Pour ne pas multiplier les arrêts de
tabulation (quatre par tuile, soit une trentaine avec huit streams), **une
seule poignée par tuile est dans l'ordre de tabulation** (`tabindex="0"`) :
celle de l'angle qui regarde vers le CENTRE de la zone, choisie par
`getKeyboardGripCorner()` (`br` pour une tuile de la moitié supérieure
gauche, `bl` pour la supérieure droite, `tr` pour l'inférieure gauche, `tl`
pour l'inférieure droite) — l'angle vers lequel la tuile peut réellement
grandir. Les trois autres ont `tabindex="-1"` : elles restent pleinement
utilisables à la souris et au doigt (et au clavier si elles reçoivent le
focus par programme). Focalisée, la poignée réagit aux 4 flèches, qui
déplacent SON coin dans leur direction (droite = le coin va vers la droite)
de `RESIZE_KEYBOARD_STEP` (2 %) de la zone, 10 % avec Maj, avec les mêmes
garde-fous que la souris. C'est l'équivalent, pour le redimensionnement, de
l'alternative clavier du glisser-déposer (section 7).

**Le bouton « Réinitialiser la vue ».** `#btn-reset-layout` (tout à gauche du menu)
n'apparaît qu'en mode Réorganiser, et n'est actif que lorsque la
disposition affichée a été modifiée à la main (rien à réinitialiser
sinon). `resetManualLayout()` oublie les épingles de la combinaison
affichée et revient à la disposition par défaut, favoris compris (le quart
supérieur gauche, etc.). Les dispositions mémorisées pour d'AUTRES
combinaisons ne sont pas touchées.

**Disposition par défaut ou manuelle.** Tant que rien n'a été
redimensionné, les épingles sont celles par défaut, reconstruites à chaque
calcul. Au premier redimensionnement effectif, `freezeCurrentLayout()`
FIGE les épingles en vigueur (par défaut comprises : celles des favoris) :
ce sont elles, et elles seules, qui sont mémorisées et réutilisées ensuite.
On ne fige qu'au premier changement réel — un simple clic sur la poignée,
sans déplacement, ne fige donc rien.

**Mémorisation : une disposition par combinaison.** Les dispositions figées
sont conservées dans `manualLayouts` et écrites en `localStorage` (clé
`streamwall:layouts`). La clé de chacune est une **signature**
`"<favoris>:<emplacements>"` (`getLayoutSignature()`) : le nombre de
streams mis en avant actifs et le nombre de streams visibles. Exemples :
`0:5` (5 streams, aucun favori), `1:7` (7 streams dont 1 mis en avant). La
valeur est l'ensemble des épingles, par numéro d'emplacement :

```json
{ "0:5": { "0": { "x0": 0, "y0": 0, "x1": 0.6, "y1": 0.6 } } }
```

Deux configurations qui partagent ces deux nombres ont exactement les mêmes
emplacements possibles, donc les mêmes tailles s'y appliquent — quelles que
soient les chaînes concernées, puisque les tailles appartiennent aux
emplacements. Conséquences :

- ajouter ou retirer un stream, ou changer le nombre de favoris, change de
  combinaison : la disposition par défaut de la nouvelle combinaison
  s'applique, **sans effacer** celle de l'ancienne — elle est retrouvée si
  on revient à cette combinaison plus tard ;
- réordonner les streams, ouvrir le chat, redimensionner la fenêtre ou
  basculer le mode Réorganiser ne changent pas de combinaison : les
  tailles sont conservées (les épingles sont des fractions, voir section 4) ;
- au plus `MAX_STORED_LAYOUTS` (20) dispositions sont conservées, les plus
  anciennes étant évincées.

**Enregistrer des tailles : les dispositions.** Comme une taille appartient à
une COMBINAISON (nombre de streams et de favoris) et non à des chaînes,
retrouver un réglage précis passe par une disposition (section 13) : à
l'enregistrement elle copie les épingles de la combinaison affichée
(`captureWall()`), à l'application elle les réécrit dans `manualLayouts` sous
sa signature (`writeLayoutSizes()`) — en remplaçant celles qui y étaient — et
rétablit aussi ses étoiles, avec ses streams ou en y répartissant ceux qui sont
affichés (forme seule). On peut donc dessiner une forme ici, en
redimensionnant les tuiles, puis l'enregistrer dans la fenêtre du « + »
(rubrique « Dispositions »).

**Robustesse du stockage.** Au chargement, `loadManualLayouts()` valide
chaque entrée : signature bien formée, chaque épingle valide
(`isValidPin()` : quatre fractions finies, dans la zone, formant un
rectangle non vide), numéros d'emplacement cohérents avec la signature. Toute
entrée invalide — y compris l'ancien format à base d'arbre de découpe d'une
version précédente — est ignorée et on retombe sur la disposition par
défaut, sans jamais planter.

**Le mode Réorganiser ne change pas la disposition.** La zone ne contient
que les tuiles des streams : le bouton « + » qui ajoute un stream est dans le
menu (section 3), pas dans la zone, et aucune tuile d'ajout ne cède de place
ni n'occupe d'emplacement. Les tailles ajustées à la main — comme la
disposition par défaut — sont donc rigoureusement identiques avec et sans le
mode Réorganiser, et les tuiles remplissent 100 % de la zone dans les deux
cas.

### 16. Fenêtre d'aide (bouton « i »)

Le bouton **« i »** du menu (`#btn-help`, à gauche du logo GitHub)
ouvre une fenêtre qui explique **toutes les options du site, avec des
captures d'écran** : le menu, l'ajout de streams, le son, le mode
Réorganiser, la mise en avant, le redimensionnement par les coins, le chat,
les dispositions, le changement de navigateur, le thème, le clavier
et l'écran tactile, ce qui est mémorisé, et enfin l'historique des versions
(rubrique `#help-versions`, la plus récente en haut, actuellement la v1.5). Un sommaire à gauche permet d'aller directement à une
rubrique ; sur un écran étroit (≤ 720 px), il passe au-dessus du texte sous
forme d'une rangée de boutons qui défile horizontalement.

**Un contenu 100 % statique, en deux versions.** Le texte et les captures sont
du HTML écrit directement dans `index.html` (bloc `#help-overlay`) : aucun texte
n'est construit en JavaScript, aucune donnée n'est chargée ni calculée à
l'ouverture, et la fenêtre reste donc un simple fichier à éditer (voir
"Modifier la fenêtre d'aide" dans la section Personnalisation). Comme elle est
longue, elle n'est pas dans le dictionnaire de traduction (section 17) : chaque
rubrique (`<div class="help-section">`) contient **deux blocs**,
`<section class="help-lang" lang="fr">` et `lang="en"`, avec leurs propres
titres (`help-xxx-title` et `help-xxx-title-en`) et leurs propres captures
(`assets/help/` et `assets/help/en/`). Le CSS n'en affiche qu'un, celui de la
langue de la page (`html[lang="fr"] .help-lang[lang="fr"]`…) : l'autre est en
`display: none`, donc ignoré des lecteurs d'écran, et ses images
`loading="lazy"` ne sont jamais téléchargées. Le titre de la fenêtre, le
sommaire et les libellés passent, eux, par le dictionnaire (`data-i18n`).
Les rubriques et leurs identifiants (`help-intro`, `help-menu`…) sont
communs aux deux langues, donc le sommaire, le défilement et la rubrique
courante fonctionnent à l'identique. Elle
réutilise l'habillage de la modale "Changer les streams" (`.modal-overlay` et
`.modal`), en plus large (`.help-modal`, 980 px au plus) ; toutes ses
couleurs sont les variables de thème, donc elle suit le thème sombre/clair.
Les deux fenêtres sont indépendantes : chacune recouvre toute la page, une
seule peut donc être atteinte à la fois. Échap ferme l'une comme l'autre
(`onModalKeyDown()` pour la modale des streams).

**Le JavaScript ne gère que le confort d'une boîte de dialogue** (section
« Fenêtre d'aide » d'`app.js`) :

- `openHelp()` / `closeHelp()` affichent et masquent la fenêtre (attribut
  `hidden`, comme la modale des streams) ; on la ferme avec le bouton « × »,
  un clic sur le fond assombri, ou la touche **Échap** (`onHelpKeyDown()`).
  À l'ouverture, le contenu repart toujours du haut.
- **Langue et thème**, en haut de la fenêtre (`#help-lang`, `#help-toggle-theme`) :
  c'est le seul endroit où on les change. Changer de langue garde
  l'endroit du texte où l'on est (`toggleLanguage()`).
- **Focus clavier.** À l'ouverture, le focus va sur la boîte
  (`#help-dialog`, `role="dialog"`, `aria-modal="true"`,
  `aria-labelledby="help-title"`) : un lecteur d'écran annonce son titre, et le
  premier Tab tombe sur le bouton de langue. Tab et Maj+Tab **bouclent** à
  l'intérieur de la fenêtre (piège à focus : `aria-modal` seul n'empêche pas
  tous les navigateurs de tabuler dans la page cachée derrière), et à la
  fermeture le focus est **rendu** à l'élément qui l'avait avant l'ouverture
  (le bouton « i »). La zone de lecture (`#help-body`, `tabindex="0"`) se fait
  défiler aux flèches du clavier.
- **Sommaire par boutons, pas par liens.** Les rubriques (`.help-toc-link`) et
  les renvois du texte (`.help-link`, par exemple « voir Mettre en avant »)
  sont des `<button data-help-target="<id de la section>">`, traités par un
  seul écouteur (délégation) qui appelle `scrollToHelpSection()`
  (`scrollIntoView()` puis focus sur la section). Ce ne sont volontairement
  **pas des liens `#ancre`** : le hash de l'adresse contient la liste des
  streams (section 6), et un lien `#help-add` l'écraserait — les streams
  affichés changeraient. Aucun `<a href>` n'existe dans la fenêtre.
- **Rubrique courante.** Pendant le défilement, `updateHelpToc()` marque
  (`aria-current="true"`) la rubrique de la dernière section dont le haut a
  atteint le haut de la zone de lecture, à `HELP_TOC_OFFSET` (40 px) près ;
  tout en bas, c'est la dernière section (les dernières sont trop courtes
  pour jamais atteindre le haut). Le recalcul est limité à une fois par image
  affichée (`scheduleHelpTocUpdate()`, `requestAnimationFrame`) puisque
  l'évènement `scroll` part très souvent. Le défilement du sommaire est
  animé (`scroll-behavior: smooth`), sauf pour qui a demandé moins
  d'animations (`prefers-reduced-motion`).

**Les captures d'écran.** Il y en a **deux jeux de dix** : les françaises dans
`assets/help/`, les anglaises (mêmes noms) dans `assets/help/en/`, avec des
`<img loading="lazy">` : la fenêtre étant masquée tant qu'elle n'est pas
ouverte, **aucune capture n'est téléchargée avant que l'utilisateur ne fasse
défiler l'aide jusque-là**, et seul le jeu de la langue affichée l'est (elles
pèsent de 22 à 310 Ko chacune, environ 2,2 Mo par langue). Les attributs
`width`/`height` de chaque `<img>` sont les dimensions réelles du fichier :
ils réservent la place, pour que le texte ne "saute" pas quand une capture
arrive, et pour que les sauts du sommaire tombent au bon endroit.

| Fichier | Ce qu'il montre | Pastilles |
| --- | --- | --- |
| `help-header.png` | le menu du haut : « + », chat, masquage de la barre, aide, logo GitHub (2× pour rester net) | 5 |
| `help-add-streams.png` | le haut de la fenêtre "Changer les streams" : saisie, liste, badges LIVE / HORS LIGNE, boutons « Ajout automatique » (deux marqués), croix, case « Enlever les streams hors ligne » (2×) | 6 |
| `help-layouts.png` | la rubrique « Dispositions », dépliée, de la même fenêtre : titre qui la déplie ou la replie, « Réorganiser le mur », disposition affichée modifiée (« Mettre à jour », « Rétablir »), enregistrement, « Mes dispositions », dispositions conseillées (2×) | 8 |
| `help-wall.png` | le mur de streams, sans rien d'autre | — |
| `help-reorder.png` | le mode Réorganiser : barre d'outils et poignées des tuiles, couronne du stream principal, bouton « Recharger » d'une tuile, bouton « Terminer » du menu | 7 |
| `help-favorites.png` | deux streams mis en avant | 2 |
| `help-resize.png` | un stream agrandi par un coin, les autres réorganisés | 3 |
| `help-chat.png` | le panneau de chat ouvert : bouton « Désynchroniser les chats » (synchronisation active), case « Garder chargé » | 4 |
| `help-light-theme.png` | le thème clair | 2 |

**Captures de la v1.5.** Seule `help-add-streams.png` (les deux jeux) a été
refaite, le 24 décembre 2026 : boutons « Ajout automatique » et case « Enlever
les streams hors ligne », donc six pastilles au lieu de quatre, et une capture
plus haute (1056 × 828 en français, 1056 × 798 en anglais). Les autres
correspondent toujours à l'interface : `help-layouts.png` ne montre que la
rubrique Dispositions, qui n'a pas changé.

**Captures de la v1.4.** `help-header.png` (sans bouton Réorganiser),
`help-reorder.png` (avec « Terminer », sans l'ancien bouton « Modèles de
disposition »), `help-add-streams.png` (la fenêtre est plus large depuis
qu'elle contient les dispositions) et la nouvelle `help-layouts.png` (rubrique
dépliée) ont été prises le 10 décembre 2026 ; les autres datent de la v1.3.3 et
correspondent toujours à l'interface. La rubrique « Changer de navigateur » n'a
pas de capture : son texte suffit. Les captures des anciens systèmes
(`help-presets.png`, `help-templates.png`, `help-templates-panel.png`, dans les
deux jeux) ont été supprimées. `help-templates-wall.png` n'est plus dans l'aide
non plus, mais le README s'en sert (boutons du coin des tuiles) : elle montre
le menu actuel.

Les **pastilles violettes numérotées** dessinées sur les captures
correspondent à la **légende numérotée** juste dessous (`<ol class="help-legend">`) :
le numéro de chaque ligne est une pastille CSS identique, alimentée par un
compteur CSS (l'ordre des `<li>` fait foi, aucun numéro n'est écrit à la main).
Si vous ajoutez ou retirez une pastille sur une capture, la légende doit
suivre.

**Comment les captures ont été réalisées.** Ce sont des images FIXES : elles
ne se mettent pas à jour toutes seules. Chacune a été prise sur le VRAI site,
ouvert dans un Chrome sans fenêtre et mis dans l'état à illustrer en
remplissant le `localStorage` (mêmes clés que l'application : chaînes,
favoris, mode Réorganiser, tailles ajustées, thème, chat, dispositions), puis
annotée de ses pastilles numérotées. Deux choses sont simulées, faute de
pouvoir (ni vouloir) charger Twitch : les **lecteurs vidéo** sont remplacés par
des images factices (dégradé, "EN DIRECT", nom de chaîne fictif :
`exemple_un`, `exemple_deux`…) — on ne montre donc aucun vrai streamer — et le
**chat** par quelques messages fictifs. Le réseau externe était bloqué pendant
la prise de vue. Les captures anglaises sont prises de la même façon avec la
langue anglaise mémorisée (`streamwall:lang` = `en`), et des libellés adaptés :
"LIVE", `example_one`, `example_two`…, messages de chat en anglais, disposition
« Friends night ».

Le script qui automatisait tout cela (`tools/generate-help-screenshots.js`,
fondé sur `puppeteer-core`) **n'est plus dans le dépôt** : le site est resté
sans aucun outil de développement, et l'historique git a été repris à zéro
(commit « V1.0 »), si bien que le script n'y figure plus non plus. Pour
refaire les captures après un changement d'interface, on les prend à la main
(ou avec un script à réécrire sur le même principe), dans les mêmes états et
avec les mêmes noms de chaînes fictifs. Dans les deux
cas, si la taille d'une capture change, mettez à jour les attributs
`width`/`height` de son `<img>` dans `index.html`.

Les **vingt-quatre captures** (les deux jeux) ont été refaites le 8 décembre
2026, pour la v1.3.3 (icônes du menu, « Synchroniser les chats », barre du haut réduite, hauteur des rangées), par un script
réécrit sur ce principe et gardé hors du dépôt : un Chrome sans fenêtre piloté
directement par le protocole DevTools (aucune dépendance), tout domaine externe
bloqué, qui définit un faux `Twitch.Player` avant le chargement de la page et
remplace le contenu de l'iframe du chat. Le faux lecteur doit fournir `PAUSE` et
`PLAYING` (statiques), `addEventListener()` et `play()` : la « lecture continue »
s'en sert (section 22). Les tailles sont restées les mêmes. Ses
réglages, pour rester cohérent d'une capture à l'autre (ceux des captures de
la v1.4 sont les mêmes, sauf mention contraire) :

- **états** (thème sombre sauf `help-light-theme.png`, en-tête affiché,
  `streamwall:lang` = `fr` ou `en`) :
  - `help-header.png` : quatre streams, fenêtre de 760 px de large (menu
    compact du bloc ≤ 800 px), faux lecteurs masqués pour ne garder que le cadre
    des tuiles, rognée aux 96 px du haut, en 2× ;
  - `help-wall.png`, `help-light-theme.png` : quatre streams (1100 × 620) ;
  - `help-reorder.png` : quatre streams en mode Réorganiser ;
    `help-favorites.png` : six streams, les deux premiers mis en avant ;
    `help-resize.png` : cinq streams, le premier agrandi (épingle
    `{x0: 0, y0: 0, x1: 0.58, y1: 0.66}` sous la signature `0:5` de
    `streamwall:layouts`) ;
  - `help-chat.png` : trois streams, chat affiché sur la première chaîne,
    synchronisation active (par défaut) ;
  - fenêtre "Changer les streams" (2×, rognée à 24 px autour de la fenêtre) :
    `help-add-streams.png` dans une page de 1100 × 1400 (assez haute pour que la
    fenêtre, dispositions comprises, tienne sans défiler), rognée 24 px sous la
    case « Enlever les streams hors ligne » (décochée), avec trois chaînes
    cochées et une décochée (`exemple_trois` / `example_three`), les deux
    premières en direct (badge LIVE) et les deux autres hors ligne, liste triée
    (en direct d'abord), ajout automatique sur `exemple_un` / `example_one` (en
    direct) et sur la chaîne décochée (`streamwall:autoAddChannels`), champ de
    saisie sans focus, le script répondant lui-même aux requêtes du CDN de
    Twitch (section 21 : 200 pour une chaîne en direct, redirection vers
    `404_preview` sinon). Pastilles : 1 à gauche du champ, 2 à gauche de la
    case décochée, 3 à gauche du premier badge LIVE, 4 sous le bouton « Ajout
    automatique » de la dernière ligne (sous la liste), 5 à droite de la croix
    de la troisième ligne, 6 à gauche de la case « Enlever les streams hors
    ligne ». Refaite en v1.5 par un script réécrit sur le même principe, lui
    aussi gardé hors du dépôt ;
  - `help-layouts.png` : page de 1100 × 1000, trois streams affichés et un
    masqué, trois dispositions écrites dans `streamwall:savedLayouts` —
    « Soirée entre amis » / « Friends night » (trois streams, le premier
    élargi), « Grand écran » / « Big screen » (forme seule, six tuiles) et
    « Duo ranked » / « Ranked duo » (deux streams, une étoile) —, la première
    retenue comme affichée (`streamwall:activeLayout`) mais avec d'autres
    tailles dans `streamwall:layouts`, pour qu'elle apparaisse « modifiée ».
    La rubrique est dépliée (clic sur son titre), la fenêtre défilée jusqu'à
    elle et rognée à 12 px au-dessus et au-dessous d'elle ;
  - `help-templates-wall.png` (pour le README) : six streams, la disposition
    conseillée « Principal + 5 » / « Main + 5 » appliquée, mode Réorganiser
    quitté (1100 × 620), boutons du coin des tuiles forcés visibles (voir
    plus bas) ;
- **faux chat** : la page `twitch.tv/embed/…/chat` est remplacée par sept
  messages fictifs (pseudos colorés `alice`, `bob_42`, `chloe`…), en Segoe UI
  13 px, sur le fond du thème ;
- **faux lecteurs** (le SDK Twitch est remplacé avant le chargement de la page) :
  dégradé à 135° de `hsl(T 50% 30%)` à `hsl(T+45 55% 15%)`, avec la teinte T =
  210, 285, 150, 20, 330, 60 pour les six chaînes dans l'ordre ; deux disques
  blancs translucides (en bas à gauche et en haut à droite) ; nom de la chaîne
  centré en Segoe UI gras 25 px ; étiquette rouge « EN DIRECT » / « LIVE » à
  10 px du coin inférieur gauche ;
- **pastilles** : disques de 26 px, violet `#9147ff`, bord blanc de 2 px, chiffre
  blanc en Segoe UI gras 14 px, placés d'après la position réelle de l'élément
  (sous un bouton, sur l'angle d'une vignette de la galerie, en retrait d'une
  poignée de coin) ;
- **`help-templates-wall.png`** montre les boutons du coin de TOUTES les tuiles à
  la fois, ce que dit l'aide sous la capture : ils n'apparaissent que quand la souris
  va dans le coin de leur tuile, et un seul pointeur n'en survole qu'un. Le script
  force donc leur affichage (`opacity: 1` sur `.player-card-tools`).

**Le menu sur téléphone.** La barre du haut fait 44 px, ses boutons 32 px. Sur
écran tactile, et dans toute fenêtre de 600 px de large au plus, ils font 36 px et
leur **zone tactile 44 px** (un `::after` invisible qui déborde). Tous
les boutons tiennent dans la barre ; seul le masquage de la barre n'existe pas sur
écran tactile. Sous 520 px, le nom « StreamWall » est masqué et l'en-tête resserré.

**Le chat sur téléphone.** Jusqu'à 800 px de large, il passe sous les vidéos, sauf
en paysage (560 px de large au moins, 500 px de haut au plus) : il reste alors à
droite et cède au mur la largeur d'une tuile de 300 px.

**Les boutons du mode Réorganiser** (« Réinitialiser la vue » et « Terminer »)
sont les premiers du menu, qui est aligné à droite : ils apparaissent à gauche
des autres (à commencer par « + », toujours affiché), qui restent en place.
Pour que cela tienne, ils se réduisent à une icône jusqu'à 800 px (flèche qui
tourne, coche), et le logo s'efface dans ce mode jusqu'à 520 px. Tout tient
ainsi sur un téléphone de 320 px ; si la place manque malgré tout, le menu
défile, et `updateReorderModeUI()` garde sa distance à la fin pour que les
autres boutons ne bougent pas non plus.

### 17. Langues (français / anglais)

Le site existe en **français** (langue par défaut) et en **anglais**. Le
bouton de langue (`#help-lang`, en haut de la fenêtre d'aide)
montre **l'autre** langue — « EN » quand le site est en français, « FR »
quand il est en anglais — et la bascule au clic. Rien n'est rechargé : les
lecteurs vidéo et le chat gardent leur session. Tout passe par **`i18n.js`**
(dictionnaires et moteur de traduction, sans dépendance), chargé dans `<head>`
avant le CSS et `app.js`, et exposé par `window.StreamWallI18n`.

**Comment la langue est choisie**, par ordre de priorité
(`resolveInitialLanguage()`) :

1. le paramètre d'adresse **`?lang=en`** (ou `?lang=fr`) : un lien partagé
   s'ouvre dans la langue de celui qui l'a partagé (`readLanguageFromUrl()`) ;
2. le **choix mémorisé** par le bouton de langue, en `localStorage`, clé
   `streamwall:lang` (`readStoredLanguage()`) ;
3. sinon le **français**. La langue du navigateur n'est PAS consultée, sauf si la
   constante `AUTO_DETECT_BROWSER_LANGUAGE` est passée à `true` : elle est
   désactivée volontairement, car les robots d'indexation se présentent en
   anglais et verraient donc la version anglaise à la place de la française sur
   l'adresse principale (voir "Référencement (SEO)"). Un visiteur anglophone
   utilise le bouton « EN » de l'aide.

Une valeur inconnue (`?lang=de`, choix mémorisé corrompu) est ignorée. Un clic
sur le bouton (`setLanguage()`) pose `<html lang>`, traduit la page, mémorise le
choix et met à jour l'adresse (`syncUrlParameter()`) : `?lang=en` pour
l'anglais, rien pour le français ; le chemin et le **hash** (la liste des
streams) sont conservés, et `writeChannelsToHash()` ne perd jamais le
paramètre (son `replaceState` ne réécrit que le hash).

**Trois façons d'avoir un texte dans une langue :**

- **Texte statique** (`index.html`) : un attribut **`data-i18n="clé"`** remplace
  le texte de l'élément, **`data-i18n-attr="aria-label:clé;title:clé2"`**
  remplace des attributs (`aria-label`, `title`, `placeholder`, et même le
  `content` des balises `<meta>` et le `<title>`). Le HTML contient déjà le
  texte **français** : c'est ce que voient les robots et les navigateurs sans
  JavaScript, et le français ne demande aucun travail au chargement (aucun
  clignotement). Le dictionnaire français doit donc rester IDENTIQUE à ce texte
  (`applyTranslations()` n'est appelé au chargement que pour les autres
  langues) ; en anglais, les textes sont appliqués dès que le DOM est construit,
  avant le démarrage d'`app.js`.
- **Texte dynamique** (construit par `app.js`) : **`t("clé", { paramètres })`**.
  `{nom}` est remplacé par `params.nom` ; si `params.count` est un nombre, la
  clé est cherchée avec le suffixe du pluriel, `clé.one` ou `clé.other`, selon
  `Intl.PluralRules` (le français met 0 et 1 au singulier, l'anglais seulement
  1). Un texte absent de la langue courante retombe sur le français, puis sur la
  clé elle-même (visible à l'écran : un oubli se voit tout de suite). `t()`
  renvoie du TEXTE BRUT.
- **Longue documentation** (la fenêtre d'aide) : elle n'est pas dans le
  dictionnaire. `index.html` en contient **deux versions côte à côte** ; voir
  section 16.

**Le dictionnaire** (`MESSAGES`, une entrée par langue) regroupe les clés par
zone (`meta.*`, `menu.*`, `empty.*`, `card.*`, `modal.*`, `layouts.*` (la
section des dispositions de la fenêtre), `layout.*` (les dispositions, y compris `layout.builtin.*` pour les
dispositions conseillées), `share.*`, `config.*` et `import.*` (le transfert de
la configuration), `error.*`, `toast.*`, `help.*`). Les deux langues ont
exactement les mêmes clés et les mêmes paramètres.

**Au changement de langue**, i18n.js traduit les textes statiques puis rappelle
`onLanguageChange()` (`app.js`, section « Langue »), qui refait ce que le code a
construit lui-même : les libellés accessibles de chaque carte de stream
(`localizePlayerCard()` : barre d'en-tête, bouton de retrait, quatre poignées,
étoile, couronne du stream principal, et les deux exemplaires — barre et coin
de la tuile — des boutons « Mettre en principal » et « Recharger »), le titre de
l'iframe de chat (l'iframe elle-même n'est pas recréée), et les listes de la
fenêtre « Changer les streams » (reconstruites), y compris la liste et la
galerie des dispositions (le nom tapé est gardé). Un message
d'erreur ou de confirmation encore affiché, écrit dans l'ancienne langue, est
effacé plutôt que traduit. L'attribut `lang` du bouton de langue (posé par
`updateLanguageButton()`) est celui de la langue **cible** : son texte « EN » /
« FR » est dans l'autre langue que la page, et un lecteur d'écran le prononce
ainsi correctement. C'est aussi lui qui choisit le **drapeau** en fond du bouton
(`#help-lang[lang="…"]` dans `style.css`, sans fichier image) : une langue
ajoutée demande donc le sien.

**Les liens de partage** gardent la langue : `buildShareUrl()` (utilisée par
`buildLayoutShareUrl()`) ajoute `?lang=en` en tête quand le site est en
anglais, pour que le destinataire voie la même langue (il peut la changer
ensuite). Les autres paramètres d'un lien (la disposition : section 13) sont
retirés de l'adresse une fois lus ; `lang`, lui, y reste. Un lien de
configuration (section 18) n'a pas de `?lang=` : la langue fait partie de la
configuration importée.

**Sécurité, au passage.** Le nom d'une disposition est du texte libre.
`renderLayoutsList()` ne le passe pas par `escapeHtml()` dans un gabarit
`innerHTML` (qui n'échappe pas les guillemets, donc laisserait une porte ouverte
dans les attributs `aria-label`) : le gabarit ne contient que de la structure
fixe, et le nom comme tous les libellés sont posés par `textContent` et
`setAttribute`, qui n'interprètent jamais de HTML.

### 18. Transférer la configuration vers un autre navigateur

Tout ce que StreamWall retient est dans le `localStorage` de CE navigateur
(section 9). La rubrique **« Transférer ma configuration »**, en bas de la
fenêtre « Changer les streams » (section 12 d'`app.js`), permet de l'emporter
dans un autre navigateur ou sur un autre appareil, sans compte ni serveur.

**Ce qui est exporté** (`buildConfigPayload()`) :

```json
{
  "app": "streamwall",
  "format": 1,
  "exportedAt": "2026-12-10T11:58:12.063Z",
  "data": {
    "entries": [{ "name": "aaaa", "visible": true }],
    "featured": ["aaaa"],
    "sizes": { "1:4": { "0": { "x0": 0, "y0": 0, "x1": 0.6, "y1": 0.6 } } },
    "layouts": ["…"],
    "activeLayout": { "id": "…", "shapeOnly": false },
    "chatVisible": true,
    "chatChannel": "aaaa",
    "keptChats": [],
    "chatSync": true,
    "removeOffline": false,
    "autoAddChannels": ["aaaa"],
    "reorderMode": false,
    "theme": "dark",
    "lang": "fr"
  }
}
```

soit les chaînes et celles qui sont affichées, les streams mis en avant, les
tailles ajustées à la main (`manualLayouts`, section 15), les dispositions et
celle qui est affichée (section 13), les réglages du chat (section 10), le
suivi des lives (case « Enlever les streams hors ligne » et chaînes en ajout
automatique, section 23), le mode Réorganiser, le thème et la langue. `format`
(`CONFIG_FORMAT`) permettra de faire évoluer le format tout en relisant les
anciens fichiers. `removeOffline` et `autoAddChannels` sont arrivés en v1.5
sans changer de format : ce sont des champs facultatifs, qu'un fichier plus
ancien n'a pas (ils reprennent alors leur valeur par défaut) et qu'une version
plus ancienne ignore. `sanitizeConfigData()` ne garde dans `autoAddChannels`
que des chaînes de la liste importée.

**Trois boutons**, aux libellés courts pour tenir sur une ligne (le détail est
dans leur infobulle) :

- **« Copier le lien »** (`copyConfigLink()`) : un lien
  `https://votre-domaine.com/#config=<données>`. Les données sont le JSON
  compressé en `deflate-raw` par `CompressionStream` (préfixe `z`), ou le JSON
  brut si le navigateur ne sait pas compresser (préfixe `j`), en **base64url**
  — sans `+`, `/` ni `=`, sûr dans une adresse (`encodeConfigForUrl()`). Elles
  sont dans le **hash**, que le navigateur n'envoie jamais au serveur. La
  compression est asynchrone, et certains navigateurs n'autorisent l'écriture
  dans le presse-papiers que PENDANT le clic : le lien est donc calculé à
  l'avance (`prepareConfigLink()`, à l'ouverture de la fenêtre et après chaque
  changement fait dedans) et gardé dans `configLinkCache` avec la configuration
  qu'il porte. Au-delà de 8 000 caractères (`CONFIG_LINK_LONG`), le message de
  copie conseille le fichier, qu'une messagerie ne coupera pas ;
- **« Télécharger »** (`downloadConfigFile()`) : le même contenu, en JSON
  lisible, dans `streamwall-configuration-AAAA-MM-JJ.json` (un lien `blob:`
  cliqué par le code) ;
- **« Importer… »** : un `<input type="file">` masqué ; `onConfigFileChosen()`
  lit le fichier choisi.

**Ouvrir un lien de configuration.** `init()` lit le hash AVANT de charger
l'état (`readConfigFromHash()`). `readChannelsFromHash()` ignore un hash qui
commence par `config=` : le mur s'affiche normalement, avec les chaînes de CE
navigateur, et le hash est aussitôt remplacé par leur liste
(`writeChannelsToHash()`), si bien que recharger la page ne repropose pas
l'import. Un lien collé dans la barre d'adresse d'un onglet déjà ouvert est
traité de la même façon par l'écouteur `hashchange`. `handleConfigLink()`
décode ensuite les données (`decodeConfigFromUrl()`) et ouvre la fenêtre
d'import.

**La fenêtre d'import** (`#import-overlay`, `role="alertdialog"`,
`openImportDialog()`) résume ce que contient la configuration (« Elle contient
3 chaînes et 7 dispositions (exportée le 10 décembre 2026). ») et propose :

- **« Remplacer ma configuration »** (`replaceConfig()`, qui reçoit le focus) :
  chaque clé de `localStorage` prend la valeur importée, ou est effacée si la
  configuration ne la contient pas (elle reprend alors sa valeur par défaut) ;
  les anciennes clés des dispositions favorites et des modèles sont effacées
  aussi. La page est ensuite rechargée sur l'adresse nue — ni hash, puisque les
  streams affichés sont ceux de la configuration, ni `?lang=`, puisque sa
  langue s'applique ;
- **« Ajouter à la mienne »** (`mergeConfig()`) : ajoute les chaînes inconnues,
  **décochées** (le mur ne change pas), et les dispositions qui manquent
  (`importLayout()`, section 13 : pas de doublon, un nom pris reçoit un numéro).
  Une chaîne ajoutée garde son ajout automatique (section 23), réglage de la
  chaîne elle-même. Rien n'est retiré, aucun réglage général ne change (pas
  même « Enlever les streams hors ligne »), et un message dit ce qui a été
  ajouté ;
- **« Annuler »** (ou Échap) : rien ne change.

Comme les autres fenêtres, elle garde le focus clavier (Tab boucle sur ses
boutons, `onImportKeyDown()`) et le rend à l'élément d'où l'on venait ; tant
qu'elle est ouverte, Échap ne ferme pas la fenêtre « Changer les streams »
derrière elle.

**Une donnée extérieure.** Un fichier ou un lien peut avoir été modifié :
`sanitizeConfigData()` vérifie tout avant d'écrire quoi que ce soit, champ par
champ, et ignore un champ inexploitable plutôt que de refuser le reste — `app`
et `format` attendus, noms de chaînes passés par `sanitizeChannelName()` (ils
sont ensuite insérés dans des gabarits HTML) et sans doublon, au plus deux
mises en avant, signatures et épingles de tailles valides, dispositions passées
par `sanitizeLayouts()` (section 13), booléens, thème et langue connus. Ce qui
n'est pas une configuration StreamWall est refusé avec un message. Le lien et
le fichier ne contiennent aucun secret : ni mot de passe, ni connexion Twitch
(le chat officiel garde sa propre session, propre à chaque navigateur).

### 19. Boutons des tuiles (Recharger, Mettre en principal)

Chaque tuile a deux commandes à elle, **qu'une disposition soit appliquée ou
non** — une disposition n'est qu'une organisation enregistrée (section 13),
elle n'ouvre aucun mode à part :

- **« Recharger »** (flèche circulaire) relance le lecteur de **ce seul
  stream**, par exemple s'il est figé ou très en retard sur le direct ;
- **la couronne** : pleine et violette sur la tuile du **stream principal**
  (une simple icône, nommée « Stream principal »), et, sur les autres tuiles, le
  bouton **« Mettre en principal »**, qui échange ce stream avec le principal.

**Deux exemplaires, un seul visible.** `createPlayerCard()` construit chaque
commande deux fois, repérées par leur attribut `data-action` (`reload`,
`promote`) : c'est lui que lisent les écouteurs de clic et
`localizePlayerCard()` (libellés `card.reload`, `card.reload.title`,
`card.promote` et `card.promote.title` d'`i18n.js`). Les deux icônes SVG sont
communes (`CROWN_ICON_SVG`, `RELOAD_ICON_SVG`).

- Dans la **barre d'en-tête** (`.player-card-header-btn`), affichée en mode
  Réorganiser seulement (section 3), où elle porte toutes les commandes de la
  tuile : « Recharger », puis, à la place exacte de la couronne-icône du
  principal (`.player-card-main-icon`), un bouton couronne au trait sur les
  autres tuiles (`.player-card-header-promote`, masqué sur `.is-main`).
- Dans le **coin supérieur droit** de la tuile (`.player-card-tools`), hors
  mode Réorganiser (la rangée est masquée dans ce mode), loin des commandes du
  lecteur Twitch qui sont en bas : une rangée de pastilles rondes de 32 px —
  « Recharger » (`.player-card-reload`), puis, dans l'angle, la couronne pleine
  (`.player-card-main-floating`) ou « Mettre en principal »
  (`.player-card-promote`). Les deux boutons partagent la classe
  `.player-card-tool` : discrets (opacité 0,7) quand le coin est survolé,
  pleins au survol du bouton lui-même ou au focus clavier.

**Qui s'affiche où.** « Recharger » est sur toutes les tuiles. Les couronnes
n'apparaissent qu'à partir de **deux streams** : `applyGridLayout()` pose la
classe `has-several` sur `#players-grid` (avec un seul stream, il n'y a rien à
échanger), et `is-main` sur la tuile de l'emplacement 0. Jusqu'à la v1.2, les
couronnes du coin dépendaient d'une classe `has-template`, posée seulement
quand un modèle s'appliquait : elle n'existe plus.

**Au survol du coin seulement.** Les pastilles n'apparaissent que lorsque la
souris bouge dans la **rangée** elle-même (classe `is-active`), dont la
marge intérieure agrandit un peu la zone sensible ; au repos, la rangée est en
`opacity: 0`. Jusqu'à la v1.3.2, elles apparaissaient au survol de toute la
tuile : posées sur la vidéo, elles la faisaient mettre en pause par Twitch en
moins d'une demi-seconde (section 22), donc promener la souris sur un stream le
coupait. Aller dans le coin le coupe encore, mais il reprend dès que la souris en
sort. Revers : cette petite zone du coin ne transmet plus les clics au lecteur.

`attachToolsVisibility()` pose cette classe, et la retire quand la souris sort ou
n'a plus bougé depuis 2 s (`CARD_TOOLS_IDLE_DELAY`). `:hover` ne suffisait pas :
la souris sort du coin en entrant dans l'iframe de Twitch, qui capte ses
évènements, et la page pouvait croire le coin toujours survolé ; les boutons
restaient alors affichés. Tant qu'ils sont invisibles, ils ne se cliquent pas
(`pointer-events: none`) : toucher le coin ne fait que les afficher.

Deux exceptions gardent les pastilles visibles sans survol :

- au **clavier**, les boutons restent dans l'ordre de tabulation, et toute la
  rangée apparaît dès que l'un d'eux a le focus (`:focus-visible` dans la
  RANGÉE : sur la tuile, il resterait vrai après un clic dans la vidéo, dont
  l'iframe garde alors le focus, et la rangée resterait affichée) ;
- sur un écran **sans survol** (tactile, `@media (hover: none)`), elles restent
  affichées : sinon, on ne pourrait jamais les atteindre. Elles sont alors dans
  une bande noire **à côté** de la vidéo (côté choisi par `updateVideoInsets()`),
  faute de quoi Twitch ne la lancerait jamais. Si cette bande faisait passer la
  vidéo sous 300 × 150 px (`tools-none`), elles ne restent que dans le mode
  Réorganiser.

> **Pour tester.** Chrome piloté par un outil d'automatisation (Puppeteer,
> Playwright : protocole DevTools) envoie ses mouvements de souris
> directement à l'iframe d'un autre site, sans passer par la page : le coin
> n'y paraît alors survolé que si le pointeur est d'abord passé sur un
> élément de la page (bord de la tuile, écart entre deux tuiles), et reste
> survolé quand le pointeur passe dans l'iframe.

**« Recharger » : `reloadPlayer()`.** Le lecteur de la chaîne est détruit
(`unmountPlayer()`), son conteneur vidéo est remplacé par une copie **vide**
portant le même `id`, puis un nouveau lecteur y est créé (`mountPlayer()`).
Remplacer le conteneur plutôt que le vider garantit que l'ancienne iframe
disparaît : toutes les versions du SDK n'exposent pas `destroy()`, et le nouveau
lecteur s'ajouterait sinon à côté de l'ancien. Le **son est conservé** : l'état
coupé ou non du lecteur (`isPlayerMuted()`, section 5) est repris par le nouveau ;
sans lecteur (SDK jamais chargé), la règle du premier affichage s'applique —
seul le stream principal a le son. Rien d'autre ne bouge : ni la tuile, ni
l'ordre des streams, ni les autres lecteurs, et le bouton cliqué garde le focus
(il n'est pas recréé).

**« Mettre en principal » : `promoteToMain()`.** Le stream principal est celui
de l'emplacement 0 : le premier mis en avant, sinon le premier affiché. Un clic
**échange** le stream de la tuile avec lui (`swapChannels()`) : chacun prend
exactement la place de l'autre dans l'ordre d'affichage —
contrairement à `reorderChannels()` (section 7), qui insère et décale les
streams entre les deux. Les tailles appartenant aux emplacements (section 15),
**la disposition ne bouge pas** : seules les deux vidéos changent de tuile, les
autres restent en place. Les cartes ne bougent pas dans le DOM (section 7) :
**aucune vidéo n'est interrompue**. Le
**stream promu prend le son** : `givePromotedStreamAudio()` remet son lecteur
en son et coupe celui de l'ancien principal (`setPlayerMuted()`, section 5), même
si l'un des deux charge encore.
On n'écoute donc jamais deux streams à la fois après un clic sur la couronne,
et recliquer sur la couronne de l'ancien principal fait l'inverse. Jusqu'à la
v1.3.1, les deux lecteurs **échangeaient** leur état coupé/non coupé : si le
principal avait été coupé à la main, le stream promu restait muet.

**Avec une mise en avant.** Quand une étoile est active (section 5), ce sont les
étoiles qui donnent les premiers emplacements, dans l'ordre de
`state.featuredChannels` : l'étoile du principal **passe donc au stream
promu**. Deux favoris échangent leur rang ; un stream sans étoile prend celle du
principal, qui la perd et va dans la tuile que le stream promu vient de quitter
(l'échange dans l'ordre d'affichage le place exactement là, parmi les streams
sans étoile). Le nombre de favoris ne change pas, donc la disposition — et ses
tailles ajustées à la main, mémorisées par nombre de favoris (section 15) — non
plus. Les icônes ★/☆ des deux tuiles sont mises à jour aussitôt
(`updateFeatureButtonUI()`).

### 20. En-tête masqué automatiquement (plein écran F11)

Le bouton `#btn-toggle-header` du menu (flèche vers une barre, entre le chat
et l'aide) bascule `state.headerAutoHide`.
`applyHeaderAutoHide()` (section 9 d'`app.js`) ne fait que poser ou retirer
l'attribut `data-header-autohide` sur `<html>` et mettre à jour `aria-pressed` —
le bouton prend alors un **fond violet** (icône blanche), plus visible que la
simple bordure violette des autres boutons enfoncés, pour qu'on voie d'un coup
d'œil que la barre se masque.

**Le choix n'est pas mémorisé**, contrairement au thème ou au chat : aucune clé
`localStorage`, `persistState()` l'ignore. À chaque chargement, l'en-tête est
**affiché par défaut** (bouton non enfoncé) ; le masquage ne vaut que pour la
visite en cours. Un visiteur qui rouvre le site trouve donc toujours le menu,
sans avoir à deviner qu'il faut survoler le haut de l'écran.

Tout le reste est en CSS (bloc "EN-TÊTE MASQUÉ AUTOMATIQUEMENT" de `style.css`) :

- l'en-tête passe en `position: fixed` et sort du flux : `.app-main` récupère
  ses 44px, et le `ResizeObserver` de la zone des lecteurs (section 4)
  recalcule la disposition des tuiles, sans code spécifique ;
- il est remonté hors de l'écran (`transform: translateY(-100%)`) et redescend
  **par-dessus** les vidéos (ombre portée, `z-index: 50`, sous la modale) : les
  tuiles du haut sont alors en pause le temps qu'il est affiché (section 22) ;
- **détection du survol** : les iframes Twitch captent les évènements de la
  souris, la page ne voit donc jamais le curseur arriver en haut de l'écran.
  Le pseudo-élément `.app-header::after` est une bande transparente de 6px
  accrochée sous l'en-tête — donc tout en haut de l'écran quand il est remonté —
  posée au-dessus des iframes ; elle fait partie de l'en-tête, donc la survoler
  déclenche `.app-header:hover`. Elle est en `opacity: 0`, sans quoi Twitch
  mettrait en pause les tuiles du haut (section 22). Revers : ces 6px du haut des
  tuiles et du chat ne reçoivent plus les clics pendant que le mode est actif ;
- l'en-tête reste aussi affiché au **focus clavier** (`:has(:focus-visible)` —
  pas `:focus-within`, qui le garderait affiché après un simple clic sur l'un de
  ses boutons) ;
- il ne remonte qu'après **0,4s** (`transition-delay`), pour pardonner un écart
  de souris (animation coupée avec `prefers-reduced-motion`) ;
- **écran tactile** (`hover: none`) : rien ne permettrait de faire revenir
  l'en-tête, donc le mode n'y a aucun effet et le bouton est masqué.

### 21. Badge LIVE de la liste des chaînes

Dans la fenêtre "Changer les streams", chaque ligne de la liste des chaînes
porte, à gauche du bouton « Ajout automatique » (section 23) et de la croix, un
badge `.modal-channel-live` : **« LIVE »**
(fond rouge Twitch) si la chaîne est en direct, **« HORS LIGNE »** / « OFFLINE »
(texte secondaire, simple contour) sinon, et rien tant que le statut est
inconnu. Toutes les chaînes connues sont concernées, affichées sur le mur ou
non.

**Comment le statut est obtenu, sans backend.** L'API officielle (Helix, "Get
Streams") exige un `Client-Id` et un jeton OAuth, comme pour l'auto-complétion
(section 11) : impossible sans serveur. StreamWall s'appuie donc sur le CDN
public de Twitch, qui sert l'aperçu d'une chaîne en direct à une adresse fixe,
`https://static-cdn.jtvnw.net/previews-ttv/live_user_<chaîne>-80x45.jpg`. En
direct, l'image est servie telle quelle ; hors ligne (ou chaîne inexistante),
le CDN **redirige** vers une image générique `ttv-static/404_preview-80x45.jpg`.
Le CDN autorisant les requêtes d'une autre origine (CORS), `fetch()` voit
l'adresse finale (`response.url`) : `fetchChannelLiveStatus()` n'envoie qu'une
requête `HEAD` (aucune image téléchargée), sans cache navigateur
(`cache: "no-store"`). Aucune clé, aucun service tiers : la requête ne part que
chez Twitch, comme les lecteurs et le chat.

**Quand.** `syncLiveStatusPolling()` lance ou arrête les vérifications, selon
ce qui en a besoin ; `openModal()` et `closeModal()` l'appellent. Fenêtre
ouverte, `getWatchedChannels()` renvoie toutes les chaînes : vérification à
l'ouverture, puis chaque minute. Fenêtre fermée, les vérifications s'arrêtent —
sauf pour les chaînes en ajout automatique (section 23), seules vérifiées
alors. Sans chaîne marquée, fenêtre fermée : aucune requête. Chaque résultat est gardé `LIVE_STATUS_TTL` (60 s)
dans `liveStatuses` : rouvrir la fenêtre ne relance pas toutes les requêtes, et
une chaîne ajoutée est vérifiée aussitôt (`handleModalAddChannel()`). L'heure
retenue (`checkedAt`) est celle de la demande, et un statut est périmé
`LIVE_STATUS_MARGIN` (5 s) avant la fin de son délai : la minuterie revient
toutes les 60 s à quelques millisecondes près, et sans cette marge le statut
du tour précédent serait encore valide de justesse — chaque chaîne n'était
alors revérifiée qu'une minute sur deux (corrigé en v1.5). `applyLiveBadge()`
affiche le badge au rendu de la liste, et `scheduleLiveStatusDisplay()` le met à
jour quand la réponse arrive (voir le tri ci-dessous).

Chaque entrée de `liveStatuses` retient aussi, pour l'ajout automatique
(section 23), le dernier résultat exploitable (`lastKnown` : une vérification
qui échoue ne l'efface pas).

**Tri de la liste.** `getModalChannelsOrder()` range les chaînes en direct
d'abord, puis toutes les autres (hors ligne ou statut inconnu), chaque groupe
par ordre alphabétique (`Intl.Collator`, sans tenir compte de la casse,
`numeric` pour ranger « chaine2 » avant « chaine10 »). Ce n'est qu'un ordre
d'**affichage** : `state.entries`, qui donne l'ordre des tuiles sur le mur,
n'est pas modifié. À l'ouverture, avant les premières réponses, la liste est
donc simplement alphabétique ; quand les statuts arrivent,
`scheduleLiveStatusDisplay()` (une fois par image, pour regrouper les réponses)
met les badges à jour et, si une chaîne change de groupe, redessine la liste
avec `rerenderModalChannelsListKeepingFocus()` : même défilement, et le focus
clavier revient sur le même élément (case à cocher, bouton « Ajout
automatique » ou croix) de la même chaîne.

**Limites.** C'est un comportement du CDN, pas une API documentée : s'il change,
la réponse devient inexploitable et **aucun badge** ne s'affiche, sans autre
effet. Twitch ne rafraîchit l'aperçu que toutes les quelques minutes : un live
qui vient de commencer ou de s'arrêter peut mettre un peu de temps à être
signalé. Hors ligne et chaîne inexistante ne sont pas distingués.

### 22. Lecture continue : les pauses imposées par Twitch

Le lecteur Twitch **se met lui-même en pause**, ou refuse de démarrer, quand il
n'est pas bien visible. Constaté dans son code en décembre 2026, il suffit :

- qu'un élément de la page le **recouvre**, même en partie, même transparent
  (ombres portées comprises), ou qu'un parent soit semi-transparent. Seul un
  élément en `opacity: 0` est ignoré. Détecté par `IntersectionObserver`
  (`trackVisibility`), donc dans les navigateurs basés sur Chromium seulement ;
- qu'il mesure **moins de 300 × 150 px** ;
- que moins de la moitié en soit visible, ou que l'onglet passe en arrière-plan.

Un lecteur lancé par un **clic dans le lecteur** échappe à cette règle : pour
tester, il faut donc laisser les streams démarrer seuls.

**Ce qui ne recouvre jamais la vidéo.** Tout ce qui reste affiché pendant qu'on
regarde le mur doit s'en tenir à l'écart, ou être en `opacity: 0` :

- les éléments invisibles posés dessus (rangée de boutons du coin au repos, bande
  de 6px de l'en-tête masqué, overlay de glisser-déposer) sont en `opacity: 0`,
  pas seulement transparents ;
- en mode Réorganiser, la vidéo s'arrête sous la barre de la tuile et avant ses
  poignées (`updateVideoInsets()` choisit le côté des poignées : classe
  `grips-sides`) ; sur écran tactile, les boutons du coin ont leur bande
  (section 19) ;
- les cartes ne sont jamais déplacées dans le DOM (section 7).

**Ce qui la recouvre un moment.** Fenêtres, toast, en-tête
en plein écran et boutons du coin passent par-dessus : les streams recouverts
sont en pause pendant ce temps. Le filet de sécurité (`watchPlayer()`) les
relance ensuite : un lecteur mis en pause au moment où il cessait d'être visible
(ou qui n'avait pas pu démarrer) reçoit `play()` environ une seconde après être
redevenu bien visible (`RESUME_DELAY`), quelques fois si besoin. Une pause
demandée par l'utilisateur n'est pas touchée.

**À qui attribuer une pause (`isAutoPause()`).** Twitch envoie le même évènement
`PAUSE` pour une pause qu'il impose, une pause de l'utilisateur et une simple
attente de mémoire tampon (il reprend alors seul, avec `PLAY`). Une pause n'est
attribuée à Twitch que si :

- elle tombe dans les 1,8 s (`AUTO_PAUSE_WINDOW`) qui suivent le moment où le
  lecteur a cessé de remplir ses conditions, ou jusqu'à 0,5 s avant
  (`AUTO_PAUSE_LEAD`) : depuis son iframe, Twitch peut voir le lecteur masqué
  un peu avant la page ;
- le lecteur ne les remplissait pas encore de nouveau, à 0,5 s près
  (`AUTO_PAUSE_GRACE`) : Twitch ne met en pause qu'un lecteur qu'il voit masqué.
  Une pause faite juste après avoir survolé le coin d'une tuile reste donc
  celle de l'utilisateur ;
- elle n'est pas à moins de 2 s (`USER_PAUSE_DELAY`) d'un clic dans le lecteur.
  Ce clic se repère sans accès à l'iframe : le focus y passe, la page reçoit
  `blur` tout en gardant le focus de la fenêtre (`document.hasFocus()`).

**Nombre d'essais.** Une pause attribuée à Twitch a droit à
`RESUME_MAX_ATTEMPTS` (5) appels à `play()`, comptés sur le lecteur
(`attemptsLeft`) : un redimensionnement ou un changement de visibilité décale le
prochain essai sans en redonner. Sans succès (chaîne réservée à un public
averti, qui attend un clic), la reprise est abandonnée et la pause oubliée
jusqu'à la suivante.

### 23. Le mur suit les lives : ajout automatique, streams hors ligne retirés

Deux réglages de la fenêtre "Changer les streams" (v1.5) font suivre les lives
au mur : l'ajout automatique à partir du statut de la section 21, le retrait
des streams hors ligne à partir de ce qu'annoncent les lecteurs du mur. Le code
est dans la section 10 d'`app.js`, sous « Le mur suit les lives ».

**L'ajout automatique** (`state.autoAddChannels`, clé
`streamwall:autoAddChannels`). Chaque ligne de la liste a, entre le badge et la
croix, un bouton `.modal-channel-autoadd` : deux flèches qui tournent en rond
(`AUTO_ADD_ICON_SVG`, à ne pas confondre avec la flèche unique de
« Recharger »). De largeur fixe, il reste aligné d'une ligne à l'autre quelle
que soit la largeur du badge. C'est un bouton à bascule (`aria-pressed`,
`applyAutoAddButton()`) : discret au repos, violet sur fond teinté quand la
chaîne est marquée ; son infobulle dit ce qu'un clic fera. `toggleAutoAdd()`
marque ou démarque la chaîne ; marquée alors qu'elle est déjà en direct, elle
est ajoutée au mur tout de suite.

Une chaîne marquée est ajoutée au mur, après les streams affichés
(`showChannelLast()`), quand on la voit **passer en direct** : dans
`refreshLiveStatuses()`, un résultat « en direct » alors que `lastKnown` ne
l'était pas (hors ligne, ou aucun résultat depuis le chargement) la place dans
`channelsWentLive`. La première vérification après le chargement compte donc
comme un passage : ouvrir StreamWall affiche les chaînes marquées déjà en
direct. Seul le passage compte : une chaîne en direct que l'utilisateur retire
du mur (case décochée, « × » de la tuile, disposition appliquée…) n'y revient
pas avant son prochain live, sans qu'il faille surveiller chacun de ces
chemins. Une vérification qui échoue (`null`) ne change pas `lastKnown` : elle
ne fait pas croire à un nouveau passage en direct.

**« Enlever les streams hors ligne »** (`state.removeOffline`, clé
`streamwall:removeOffline`, inactive par défaut). Une case `.modal-option`
sous la liste des chaînes, juste avant la rubrique Dispositions
(`setRemoveOffline()`). Cochée, un stream du mur dont le lecteur annonce la
chaîne hors ligne en est retiré : décoché, il reste dans la liste. Aucune
requête n'est faite pour cela : le lecteur Twitch qui affiche le stream le sait
déjà. Le SDK émet `Twitch.Player.OFFLINE` juste après le chargement d'une
chaîne hors ligne, et quand son live se termine, et `Twitch.Player.ONLINE` pour
une chaîne en direct (constaté en décembre 2026 pour l'ouverture ; la fin d'un
live suit la documentation du SDK). `watchPlayer()` (section 6) les transmet à
`notePlayerLiveStatus()`, qui garde le dernier dans `playerLiveStatuses` avec
son heure ; un lecteur remplacé entre-temps (Recharger) est ignoré, et
`unwatchPlayer()` efface ce qu'il avait annoncé. Le retrait attend
`PLAYER_OFFLINE_GRACE` (30 s) puis regarde le **dernier** statut annoncé
(`isReportedOffline()`) : si le lecteur a annoncé la chaîne de nouveau en
direct entre-temps (coupure de quelques instants chez le streamer), le stream
reste. Un lecteur qui n'annonce rien (chargement raté) ne fait rien retirer.
Cocher la case retire aussitôt les streams déjà annoncés hors ligne
(`applyLiveRules(true)`) : c'est ce qu'on demande en la cochant.

Exception, pour ne pas faire disparaître une chaîne sous les yeux de
l'utilisateur : une chaîne qu'il coche ou ajoute lui-même alors qu'elle n'est
pas en direct (ou pas encore vérifiée) entre dans `keptWhileOffline`
(`noteShownByUser()`). Elle reste sur le mur jusqu'à ce qu'on la voie en
direct (son lecteur annonce `ONLINE`, ou son badge est LIVE) ; elle en sera
retirée à la fin de ce live. Elle perd l'exception si elle
quitte le mur (`applyEntriesChange()`), ou quand on coche la case.

**Le moteur.** `applyLiveRules()` applique les deux réglages aux statuts connus,
puis vide `channelsWentLive`. Elle est appelée par `scheduleLiveRules()` après
chaque réponse du CDN et à la fin de chaque délai `PLAYER_OFFLINE_GRACE`, avec
un `setTimeout` de 250 ms qui regroupe ce qui arrive ensemble (un seul passage,
un seul toast) : pas de `requestAnimationFrame`, qui ne tourne plus quand
l'onglet est en arrière-plan. S'il y a eu un changement : `applyEntriesChange()`
(mur, hash, chat, mémorisation), liste de la fenêtre redessinée si elle est
ouverte, et un toast **en haut à gauche**, sous l'en-tête
(`showToast(…, "top-left")`, voir `.toast[data-position="top-left"]` dans
`style.css`) — « zerator n'est plus en direct : stream retiré du mur. », « a, b
sont en direct : streams ajoutés au mur. » (clés `toast.offlineRemoved` et
`toast.autoAdded`, au pluriel selon `count`). Les autres toasts (« Lien
copié »…) restent en bas à droite.

**Les vérifications, fenêtre fermée.** `syncLiveStatusPolling()` garde la
minuterie tant que la fenêtre est ouverte ou qu'une chaîne est marquée ; il est
rappelé à chaque changement de l'un de ces points (et au chargement, par
`init()`). Fenêtre fermée, `getWatchedChannels()` ne renvoie que les chaînes
marquées, sur le mur ou non — il faut les avoir vues hors ligne pour savoir
qu'elles repassent en direct. Une requête `HEAD` par chaîne marquée et par
minute, chez Twitch seulement. La case « Enlever les streams hors ligne » n'en
ajoute aucune : fenêtre fermée et sans chaîne marquée, aucune requête.

**Limites.** L'ajout automatique a celles du badge (section 21) : le CDN ne
rafraîchit l'aperçu que toutes les quelques minutes, donc un stream peut
arriver avec quelques minutes de retard sur Twitch ; si le CDN change de
comportement, toutes les vérifications donnent `null` et rien n'est ajouté. Le
retrait dépend des évènements du SDK Twitch : si le lecteur cessait d'annoncer
`OFFLINE`, plus rien ne serait retiré, sans autre effet. Une chaîne hors ligne
qui démarre moins de 30 s après l'ouverture du mur reste affichée : son lecteur
annonce alors `ONLINE` (selon la documentation du SDK), et c'est ce dernier
statut qui compte. La fin d'un live n'a pas pu être observée pendant le
développement : seule l'annonce `OFFLINE` à l'ouverture l'a été.

## Lancer le projet en local

Comme il s'agit d'un site 100 % statique, il suffit de le servir avec
n'importe quel serveur HTTP local. **Ne pas ouvrir `index.html` directement
avec `file://`** : Twitch exige une origine HTTP valide pour le paramètre
`parent` (voir section suivante).

Quelques options, au choix :

```bash
# Avec Python (déjà installé sur la plupart des systèmes)
cd streamwall
python3 -m http.server 8080

# Avec Node.js, sans installation globale
cd streamwall
npx serve -l 8080

# Avec PHP
cd streamwall
php -S localhost:8080
```

Puis ouvrir `http://localhost:8080` dans le navigateur.

## Déploiement

Le site étant statique, il se déploie sur n'importe quel hébergeur de
fichiers statiques. Quelques options courantes :

### GitHub Pages

1. Poussez le contenu du dossier `streamwall/` sur une branche (par
   exemple `main`) d'un dépôt GitHub.
2. Dans les paramètres du dépôt (`Settings` → `Pages`), sélectionnez la
   branche et le dossier racine (`/`) comme source.
3. Le site sera disponible à une adresse du type
   `https://votre-utilisateur.github.io/votre-repo/`.
4. Pensez à adapter le paramètre `parent` si besoin (voir plus bas) : par
   défaut le code utilise `window.location.hostname`, donc cela fonctionne
   automatiquement sans modification.

### Netlify / Vercel

1. Connectez votre dépôt Git à Netlify ou Vercel.
2. Aucune commande de build n'est nécessaire : laissez le champ "build
   command" vide et indiquez `streamwall/` (ou la racine du projet) comme
   dossier de publication ("publish directory" / "output directory").
3. Déployez : la plateforme vous fournit une URL en `https://`.

### Hébergement traditionnel (Apache / Nginx / OVH, etc.)

Copiez simplement le contenu du dossier `streamwall/` (via FTP/SFTP/SCP)
dans le répertoire public de votre hébergement
(`/var/www/html`, `public_html/`, etc.). Aucune configuration serveur
particulière (pas de réécriture d'URL, pas de PHP, pas de base de données)
n'est nécessaire puisque le routage se fait par hash côté client.

Exemple avec `rsync` vers un serveur distant :

```bash
rsync -avz --delete ./streamwall/ utilisateur@votre-serveur:/var/www/html/
```

### Conteneur Docker (optionnel)

Pour un déploiement conteneurisé avec Nginx :

```dockerfile
FROM nginx:alpine
COPY . /usr/share/nginx/html
EXPOSE 80
```

```bash
docker build -t streamwall .
docker run -p 8080:80 streamwall
```

## Le paramètre `parent` de Twitch (point critique)

Twitch **exige** que chaque page intégrant un lecteur ou un chat déclare
explicitement le nom de domaine qui l'héberge, via le paramètre `parent`.
Sans cela, l'iframe reste blanche avec une erreur de type *"embedding is
disabled on this domain"*.

Dans ce projet, ce paramètre est calculé automatiquement à l'exécution :

```js
function getParentDomain() {
  return window.location.hostname || "localhost";
}
```

Cela signifie que **le site fonctionne sans configuration supplémentaire,
quel que soit le domaine sur lequel il est déployé** (localhost, domaine de
test Netlify, domaine final, etc.), puisque le nom d'hôte est lu
dynamiquement à chaque chargement.

Points d'attention :

- En local, servez le site via `http://localhost:PORT` (voir section
  précédente) : `window.location.hostname` vaudra alors `localhost`, ce qui
  est une valeur acceptée par Twitch.
- Si vous déployez derrière un domaine personnalisé avec plusieurs
  sous-domaines (ex. `www.exemple.com` et `exemple.com`), assurez-vous que
  les utilisateurs accèdent toujours via le même nom d'hôte, ou adaptez
  `getParentDomain()` pour renvoyer une valeur fixe si nécessaire.

## Référencement (SEO)

Le référencement d'un site comme StreamWall repose peu sur son texte (c'est un
outil) et beaucoup sur des **métadonnées correctes**, un **titre et une
description qui contiennent les mots que les gens cherchent**, et des **liens
venant d'ailleurs**. Ce qui est en place dans le dépôt :

| Élément | Où | Rôle |
| --- | --- | --- |
| `<title>` | `index.html` (`data-i18n="meta.title"`) | « StreamWall — Regardez plusieurs streams Twitch en même temps » : contient « Twitch », 60 caractères (limite à ne pas dépasser : au-delà, Google risque de le tronquer) |
| `<meta name="description">` | `index.html` (`meta.description`) | Texte affiché sous le titre dans les résultats : 100 à 160 caractères, avec « Twitch » |
| `<meta name="robots">` | `index.html` | `index, follow, max-image-preview:large` : page indexable, grands aperçus autorisés |
| `<link rel="canonical">` | `index.html` | Adresse **officielle** de la page (absolue) : `?lang=en` et `#chaine1/chaine2` n'en sont pas des pages distinctes |
| Open Graph et Twitter Card | `index.html` | Aperçu (titre, description, image) quand on colle l'adresse dans Discord, Slack, Facebook, X… |
| `assets/og-image.jpg` | image 1200 × 630 (~60 Ko) | Image de l'aperçu : un mur de faux lecteurs et le logo, **sans phrase** — valable pour les deux langues |
| JSON-LD `WebApplication` | `index.html` (`<script type="application/ld+json">`) | Données structurées : nom, catégorie, gratuit, langues `fr`/`en`, dépôt — peut donner un résultat enrichi |
| `robots.txt` | racine | Autorise tous les robots et annonce le sitemap |
| `sitemap.xml` | racine | Le plan du site : une seule adresse (l'application) |
| `<h1>` unique | `index.html` (`.brand`) | La marque est le `<h1>` de la page : « StreamWall » (visible) suivi d'une phrase de mots-clés masquée visuellement (`.sr-only`, lue par les moteurs et les lecteurs d'écran) |
| Accueil avec du contenu | `#empty-state` | Ce que voit un nouveau visiteur (et un robot) : un `<h2>`, une phrase et cinq atouts, plutôt qu'un simple « aucun stream » |

**Comment les robots voient la page.** Les robots qui n'exécutent pas de
JavaScript (la plupart des aperçus sociaux) lisent le HTML brut : titre,
description et balises Open Graph sont donc écrits en **français** dans
`index.html`, même si la langue est ensuite changée. Google, lui, exécute le
JavaScript, mais avec un navigateur en anglais : c'est la raison pour laquelle
la langue du navigateur n'est pas utilisée par défaut (section 17) — l'adresse
principale reste **en français pour tous les robots**.

**Le français et l'anglais.** La version anglaise est du contenu produit par
JavaScript sur la même adresse (`?lang=en`) : elle sert aux visiteurs, pas
(encore) au référencement en anglais. Comme `<link rel="canonical">` désigne
l'adresse principale, aucune balise `hreflang` n'est déclarée. Pour se
positionner aussi en anglais, il faudrait une page dédiée à une adresse
distincte (par exemple `/en/`), avec ses propres balises et des `hreflang`
réciproques : voir "Ce qui n'est pas fait".

**À adapter si le site est publié ailleurs** (un fork, un domaine à soi) :
l'adresse `https://streamwall.fr/` est écrite dans `index.html`
(`canonical`, `og:url`, `og:image`, `twitter:image`, JSON-LD : `url`, `image`),
dans `robots.txt` (ligne `Sitemap:`) et dans `sitemap.xml` (`<loc>`). Mettez
aussi à jour `<lastmod>` du sitemap quand le contenu change.

**Après chaque mise en ligne**, à faire une fois (aucun outil ne peut le faire
depuis le dépôt) :

1. **Google Search Console** : ajoutez le site, validez-le (par une balise
   `<meta name="google-site-verification" content="…">` à placer dans `<head>`,
   ou par un fichier fourni par Google à la racine), puis envoyez
   `https://streamwall.fr/sitemap.xml` et demandez l'indexation de la
   page d'accueil (« Inspection de l'URL »). **Bing Webmaster Tools** propose
   d'importer le site depuis la Search Console.
2. Vérifiez les données structurées avec le **Test des résultats enrichis** de
   Google, et l'aperçu social avec le **débogueur de partage** de Facebook ou
   l'inspecteur de posts de LinkedIn (ces outils gardent l'ancienne version en
   cache : ils permettent de la rafraîchir).
3. Mesurez les performances avec **PageSpeed Insights** (Core Web Vitals, qui
   comptent dans le classement).
4. Sur GitHub, renseignez la **description**, le **site web** et les **topics**
   du dépôt (`twitch`, `multitwitch`, `multistream`, `vanilla-js`) : c'est
   souvent la première source de liens vers le site. Les liens venant d'autres
   sites (forums, listes « awesome », réseaux) pèsent le plus pour un site aussi
   petit.

**Ce qui n'est pas fait** (pistes, par ordre d'intérêt) :

- **Une page dédiée en anglais** (`/en/`) et une **page de guide** au contenu
  riche : le seul moyen de viser des recherches longues comme « comment regarder
  plusieurs streams Twitch » ou « watch multiple Twitch streams ».
- `apple-touch-icon` et manifeste web (installation sur mobile), balise
  `theme-color`.
- Une **page par combinaison de streams** n'est volontairement pas prévue : le
  routage se fait par `#`, que les moteurs ignorent ; en faire de vraies pages
  demanderait des chemins réels et un pré-rendu, donc une étape de build.

## Personnalisation

### Couleurs et thèmes

Toutes les couleurs sont centralisées dans les variables CSS en haut de
`style.css`, déclinées en thème sombre (`:root, html[data-theme="dark"]`)
et thème clair (`html[data-theme="light"]`) :

```css
:root, html[data-theme="dark"] {
  --twitch-purple: #9147ff;
  --bg-app: #0e0e10;
  --bg-panel: #18181b;
  --text-primary: #efeff1;
  --text-secondary: #adadb8;
  /* ... */
}

html[data-theme="light"] {
  --bg-app: #f7f7f8;
  --bg-panel: #ffffff;
  --text-primary: #0e0e10;
  /* ... */
}
```

Il suffit de modifier ces valeurs pour adapter l'un ou l'autre thème.

### Réglages de la disposition dynamique

Quelques constantes en haut de `app.js` contrôlent le calcul de
disposition, le redimensionnement manuel et les boutons des tuiles :

```js
const GRID_GAP = 4;                 // écart entre tuiles (px)
const TILE_ASPECT_RATIO = 16 / 9;   // ratio cible : sert à choisir le nombre de rangées par défaut
const MAIN_LEFT_MIN_RATIO = 4 / 3;  // 3 streams : principal à gauche si la zone est au moins aussi large que ce rapport
const FEATURED_SOLO_RATIO = 0.6;    // part de largeur d'un favori qui n'a qu'UN autre stream à côté
const MIN_TILE_WIDTH = 120;         // taille minimale de toute tuile lors d'un redimensionnement (px)
const MIN_TILE_HEIGHT = 68;
const RESIZE_SNAP_DISTANCE = 14;    // aimantation du coin tiré au bord de la zone (px)
const RESIZE_KEYBOARD_STEP = 0.02;  // pas d'une flèche du clavier sur une poignée (fraction de la zone)
const MAX_STORED_LAYOUTS = 20;      // dispositions manuelles conservées en localStorage
const MAX_LAYOUT_SLOTS = 50;        // tuiles d'une disposition enregistrée, au plus (borne de sécurité)
const CARD_TOOLS_IDLE_DELAY = 2000; // boutons du coin d'une tuile : effacés après ce temps sans mouvement (ms)
```

(Le solveur a aussi deux bornes internes, `MAX_ALLOCATION_OPTIONS` et
`SOLVER_BUDGET`, qui limitent son retour en arrière ; il n'y a normalement
aucune raison d'y toucher.)

**Ajouter une disposition conseillée** (la fenêtre « Changer les streams », section 13) : ajoutez une
entrée à `BUILTIN_LAYOUTS` dans `app.js` — une `key`, les vignettes (`cells`,
des épingles en fractions de la zone, dans l'ordre de lecture, qui pavent toute
la zone et se découpent en deux de proche en proche) et la vignette principale
(`main`) —, puis son libellé `layout.builtin.<key>` dans les deux
dictionnaires d'`i18n.js`.

`GRID_GAP` n'a plus rien à voir avec une propriété CSS `gap` : la zone
vidéo n'est plus une grille CSS, l'écart est entièrement géré par le calcul
en JavaScript, il n'y a donc plus rien à garder en phase dans
`style.css`. Le `padding` de `.players-grid`, lui, est lu
automatiquement par le calcul (`getInnerSize()`) : le modifier ne demande
aucun autre changement.

### Logo et favicon

Le site affiche le **logo StreamWall** dans l'en-tête — l'icône, suivie du
nom "StreamWall" écrit en texte — et déclare un **favicon**. Tous les
fichiers sont dans `assets/` :

| Fichier | Rôle |
|---|---|
| `assets/logo_mode_sombre.webp` | icône du logo affichée avec le **thème sombre** (contour clair) |
| `assets/logo_mode_clair0.webp` | icône du logo affichée avec le **thème clair** (contour foncé) |
| `assets/logo_mode_sombre.png`, `assets/logo_mode_clair0.png` | les originaux (415 × 453 px), affichés plus grands dans le README |
| `assets/favicon.ico` | favicon : un fichier ICO qui embarque trois tailles (16, 32 et 48 px) |

**Une icône par thème.** Le contour de l'icône est clair pour le thème
sombre et foncé pour le clair (sinon il se fondrait dans le fond de l'un des
deux). `index.html` contient donc les deux images dans `.brand` :

```html
<img class="brand-logo brand-logo--dark"  src="assets/logo_mode_sombre.webp" alt="" ... />
<img class="brand-logo brand-logo--light" src="assets/logo_mode_clair0.webp" alt="" ... />
<span class="brand-name">StreamWall</span>
```

et le CSS n'affiche que celle du thème courant, selon l'attribut
`data-theme` de `<html>` — le même mécanisme que les icônes soleil/lune de
la bascule de thème :

```css
.brand-logo--light { display: none; }
html[data-theme="light"] .brand-logo--dark  { display: none; }
html[data-theme="light"] .brand-logo--light { display: block; }
```

La variante sombre est celle par défaut, comme le thème : sans JavaScript
(donc sans `data-theme`), c'est elle qui s'affiche. Les deux balises portent
`loading="lazy"` : un navigateur ne télécharge pas une image qui n'est pas
affichée, donc **seule la variante du thème en cours est chargée** ; l'autre
ne l'est qu'au premier passage à l'autre thème. Les attributs `width` et
`height` sont les dimensions des fichiers, qui servent uniquement
à réserver la bonne place avant le chargement (pas de décalage de la
page) ; la taille affichée est fixée en CSS.

**Le nom, en texte.** Les fichiers ne contiennent que l'icône : le nom
"StreamWall" est un vrai `<span class="brand-name">` à côté (gras, 18 px,
dans la couleur du texte du thème). Contrairement à un nom dessiné dans
l'image, il reste lisible à toute taille, change de couleur avec le thème et
est sélectionnable. Comme il donne déjà son nom à l'application, les images
sont décoratives (`alt=""`) : un lecteur d'écran ne l'annonce pas deux fois.

**Taille.** Chaque fichier est déjà **recadré au plus juste** : il n'a aucune
marge transparente autour du dessin. On ne fixe donc que la hauteur
(`--brand-logo-height`, 32 px dans l'en-tête de 44 px, soit 6 px de marge en
haut et en bas), la largeur suit ses proportions. Si vous remplacez une
icône, gardez cette absence de marge : des marges transparentes
rétréciraient le dessin visible à hauteur égale. Les fichiers WebP font 120 px de
haut (net jusqu'à trois pixels d'écran par pixel CSS) et environ 6 Ko, contre 220
à 270 Ko pour les originaux PNG dont ils sont tirés.

**Petit écran.** Jusqu'à 800 px de large, le nom passe à 16 px. Sous 520 px, le nom est masqué et il ne reste que l'icône (comme
avant l'ajout du logo, où le nom était déjà masqué sur petit écran pour
gagner de la place) : le nom et le menu ne tiendraient de toute façon pas
ensemble.

**Le menu de l'en-tête sur téléphone.** Pour que le logo ne fasse jamais
déborder la page, quand le menu a
plus de boutons que la largeur ne le permet, c'est le menu qui
**défile horizontalement** (au doigt, sans barre visible) au lieu de faire
déborder la page.

**Favicon.** `index.html` le déclare dans `<head>` :

```html
<link rel="icon" type="image/x-icon" sizes="16x16 32x32 48x48" href="assets/favicon.ico" />
```

La balise est nécessaire puisque le fichier n'est pas à la racine du site
(sans elle, les navigateurs iraient chercher `/favicon.ico` à la racine).
Son chemin est volontairement **relatif** (pas de `/` au début), pour que
ça fonctionne aussi quand le site est hébergé dans un sous-dossier, par
exemple avec GitHub Pages (voir la section Déploiement). Le fichier ICO
embarque trois tailles : le navigateur choisit celle qui convient à
l'endroit où il l'affiche (onglet, écran haute densité…).

**Remplacer le logo ou le favicon.** Remplacez simplement les fichiers de
`assets/` en gardant leurs noms — ou changez les `src`/`href` dans
`index.html` si vous préférez d'autres noms, en mettant à jour les attributs
`width`/`height` des `<img>` sur les dimensions réelles du nouveau fichier.
Si votre nouveau logo contient déjà le nom "StreamWall" dans l'image,
supprimez le `<span class="brand-name">` pour ne pas l'écrire deux fois (et
donnez alors un `alt="StreamWall"` aux images).

### Lien GitHub du menu

Tout à droite du menu, le **logo GitHub** (`#github-link`, dans `index.html`)
ouvre le dépôt du projet, `https://github.com/Kur0n33k0/Streamwall`,
dans un nouvel onglet. C'est un simple lien HTML (`<a>`), sans aucun
JavaScript :

- `target="_blank"` l'ouvre dans un **nouvel onglet**, pour ne pas quitter le
  mur de streams (les lecteurs seraient rechargés au retour) ;
  `rel="noopener noreferrer"` empêche la page ouverte d'accéder à celle-ci
  (`window.opener`) et de recevoir son adresse : le réflexe pour tout lien
  sortant en `_blank`.
- Il est habillé comme les autres boutons d'icône du menu
  (`.menu-btn .menu-btn--icon`). L'icône est la "mark" GitHub des Octicons
  (licence MIT), en SVG inline dessiné en `currentColor` : elle suit la couleur
  du thème sombre/clair, sans image ni requête de plus. `a.menu-btn` retire le
  soulignement que les liens ont par défaut.
- Accessibilité : l'icône est décorative (`aria-hidden`), c'est `aria-label`
  (« Code source de StreamWall sur GitHub (s'ouvre dans un nouvel onglet) »)
  qui nomme le lien, `title` fournit l'infobulle (les deux sont traduits :
  clés `menu.github.*` d'i18n.js), et il est atteignable au clavier (Tab, juste
  après l'aide).

**Pointer vers un autre dépôt** (un fork, par exemple) : changez l'attribut
`href` de `#github-link`. **Le retirer** : supprimez le `<a id="github-link">`
d'`index.html` ; rien d'autre dans le code n'y fait référence. L'aide le cite
dans la légende de la capture de l'en-tête (`help-header.png`) : retirez aussi
cet élément de la légende (et la pastille de la capture).

### Traduire un texte, ou ajouter une langue

Tous les textes de l'interface sont dans `i18n.js` (section 17) : pour changer
une formulation, modifiez la valeur de sa clé dans le dictionnaire de la langue
concernée. Pour un texte STATIQUE (celui d'`index.html`), le dictionnaire
français doit rester **identique** au texte français du HTML (c'est celui que
voient les robots et les navigateurs sans JavaScript) : modifiez-les ensemble.

**Ajouter un texte** : ajoutez la même clé dans les DEUX dictionnaires (mêmes
paramètres `{nom}`), puis soit un attribut `data-i18n="clé"` /
`data-i18n-attr="attribut:clé"` sur l'élément d'`index.html`, soit un appel
`t("clé", { … })` dans `app.js`. Une clé absente d'une langue s'affiche en
français, puis sous la forme de la clé : un oubli se voit tout de suite.

**Ajouter une langue** (par exemple l'espagnol, `es`) :

1. ajoutez `"es"` à `SUPPORTED_LANGUAGES` dans `i18n.js` et un dictionnaire
   `es: { … }` complet dans `MESSAGES` ;
2. ajoutez, dans chaque rubrique de l'aide, un troisième bloc
   `<section class="help-lang" lang="es">` (avec ses titres et ses captures,
   dans `assets/help/es/`) et la règle CSS correspondante
   (`html[lang="es"] .help-lang[lang="es"]`, à côté de celles du français et de
   l'anglais) ;
3. le bouton de langue ne fait basculer que **deux** langues
   (`getAlternateLanguage()` renvoie « l'autre ») : avec trois langues ou plus,
   remplacez-le par un menu de choix (`setLanguage("es")` fait déjà le travail) ;
4. mettez à jour les balises `<meta>` et le JSON-LD si vous voulez un aperçu
   social dans cette langue (les robots ne lisent que le HTML brut : voir
   "Référencement (SEO)").

### Modifier la fenêtre d'aide

Le texte de l'aide est du HTML dans `index.html`, bloc `#help-overlay`, **en
deux versions** (français et anglais, voir section 16) : **toute modification de
texte se fait donc deux fois**, dans le bloc `lang="fr"` et dans le bloc
`lang="en"` de la rubrique concernée. Les deux versions d'une rubrique doivent
garder la même structure (mêmes légendes numérotées, mêmes listes, mêmes
renvois) : c'est ce qui garantit que les captures et les pastilles concordent.
Pour **ajouter une rubrique** :

1. ajoutez dans `#help-body` un `<div id="help-xxx" class="help-section">`
   contenant deux blocs, `<section class="help-lang" lang="fr"
   aria-labelledby="help-xxx-title">` et `<section class="help-lang" lang="en"
   aria-labelledby="help-xxx-title-en">`, chacun avec son titre
   (`<h3 id="help-xxx-title">` et `<h3 id="help-xxx-title-en">` : les
   identifiants doivent être uniques) ;
2. ajoutez sa ligne dans le sommaire `.help-toc`, dans le MÊME ordre :
   `<button type="button" class="help-toc-link" data-help-target="help-xxx"
   data-i18n="help.toc.xxx">Titre</button>`, et la clé `help.toc.xxx` dans les
   DEUX dictionnaires d'`i18n.js` (l'ordre du sommaire doit suivre celui des
   sections : c'est lui que suit la mise en évidence de la rubrique courante) ;
3. pour un renvoi dans le texte, utilisez un
   `<button type="button" class="help-link" data-help-target="help-xxx">` —
   jamais un lien `#help-xxx` (il écraserait la liste des streams de
   l'adresse, voir section 16).

Aucun code JavaScript n'est à toucher : `app.js` repère les sections et les
rubriques d'après leurs classes (`.help-section`, `.help-toc-link`).

**Publier une nouvelle version** : dans la rubrique `#help-versions`, ajoutez
une entrée `<article class="help-version">` (titre `<h4>vX.Y</h4>`, date en
`<p class="help-note">`, liste des changements) **au-dessus** des autres, dans
les deux blocs de langue, et déplacez-y le badge
`<span class="help-version-badge">` (« version actuelle » / « current
version ») : une seule entrée doit le porter.

**Ajouter ou refaire une capture** : prenez-la dans l'état voulu (faux
lecteurs, pastilles numérotées : voir section 16), **une fois par langue**
(fichier PNG de même nom dans `assets/help/` et dans `assets/help/en/`, la
seconde avec l'interface en anglais), puis ajoutez dans chaque bloc de langue un
`<figure class="help-figure"><img …></figure>` suivi de sa légende
`<ol class="help-legend">` (une ligne par pastille, dans l'ordre) ; donnez à
l'`<img>` un `alt` descriptif, `loading="lazy"` et les `width`/`height`
réels du fichier.

**Après avoir refait une capture, changez le `?v=` de son adresse** (par exemple
`assets/help/help-header.png?v=1.3.3b` → `?v=1.4`, le numéro de la version
publiée) : sinon le navigateur, qui a déjà l'image en cache sous la même adresse,
continue d'afficher l'ancienne — un serveur sans consigne de cache (comme
`python -m http.server`) la garde même plusieurs jours sans la revérifier, et
l'hébergement GitHub Pages quelques minutes. Les captures portent actuellement
`?v=1.3.3b` (refaites une seconde fois pour la v1.3.3), sauf
`help-header.png`, `help-reorder.png` et `help-layouts.png`, en `?v=1.4`, et
`help-add-streams.png`, en `?v=1.5`.

## Limitations connues

- Les publicités et restrictions géographiques imposées par Twitch
  s'appliquent normalement à chaque lecteur intégré ; elles ne peuvent pas
  être contournées par cette application.
- Le chat n'est affiché que pour **une seule chaîne à la fois** (comme dans
  le projet d'origine), sélectionnable via le menu déroulant du panneau de
  chat.
- Les noms de chaînes ne sont validés côté client que sur leur **format**
  (2 à 25 caractères, alphanumériques et underscore — voir section 12) ;
  un nom bien formé mais correspondant à une chaîne inexistante ou hors
  ligne affichera tout de même l'écran d'erreur standard du lecteur
  Twitch, faute de pouvoir vérifier une existence réelle sans backend
  (voir l'encadré de la section 12).
- L'auto-complétion du champ d'ajout (voir section 11) ne propose que des
  chaînes déjà ajoutées par le passé dans ce navigateur, jamais
  n'importe quel streamer Twitch existant — voir l'encadré de la
  section 11 pour la raison technique (API Twitch nécessitant toujours
  un jeton OAuth).
- Le calcul dynamique de la disposition s'appuie sur l'API `ResizeObserver`,
  supportée par tous les navigateurs modernes (Chrome, Firefox, Safari,
  Edge) mais absente des très anciens navigateurs (Internet Explorer).
- Avec un très grand nombre de streams affichés simultanément sur un petit
  écran, les tuiles peuvent devenir très petites : aucune taille minimale
  n'est imposée à la disposition par défaut, afin de respecter la
  contrainte "jamais de scroll" (le minimum de 120 × 68 px ne s'applique
  qu'au redimensionnement manuel, section 15).
- Les tuiles remplissent toujours 100 % de la zone (voir section 4), mais
  ne sont pas garanties d'être exactement au format 16:9 — surtout une
  dernière rangée étirée sur toute la largeur, ou une tuile redimensionnée
  à la main : le lecteur Twitch affiche alors lui-même un lettrboxing
  (bandes noires) à l'intérieur de sa propre tuile plutôt que de laisser
  de l'espace vide autour de la page.
- Les **dispositions** sont un état local à ce navigateur, sauvegardé en
  `localStorage` : pas synchronisées entre appareils. On les emporte ailleurs
  par un lien ou un fichier de configuration (section 18), qui est une COPIE :
  les changements faits ensuite dans un navigateur n'apparaissent pas dans
  l'autre. Un lien de partage (section 13) voyage normalement puisque c'est une
  URL classique : il porte les chaînes, les étoiles et les tailles d'une
  disposition, ou sa forme seule, et l'ajoute aux dispositions du destinataire.
  Les tailles voyagent en millièmes de la zone : à un pixel près environ.
- Un **lien de configuration** peut être long (plusieurs milliers de
  caractères avec beaucoup de dispositions) : certaines messageries coupent
  les liens trop longs, d'où le fichier, qui n'a pas cette limite. La
  compression demande `CompressionStream` (navigateurs de 2023 et après) ;
  sans elle, le lien est plus long mais reste lisible partout.
- Une disposition en forme seule a un nombre fixe de tuiles : elle ne
  s'applique que s'il y a assez de streams (affichés, ou connus mais masqués)
  pour les remplir toutes — une tuile vide laisserait un trou, ce que la zone
  vidéo ne fait jamais. La fenêtre ne la signale comme affichée que tant que
  l'écran a sa forme : ajouter ou retirer un stream, ou changer les étoiles, la
  suspend (section 13).
- **Tuiles de moins de 300 × 150 px** : Twitch n'y lance pas la vidéo tout seul
  (section 22). Avec trop de streams pour l'écran, les derniers restent donc en
  pause ; le principal est préservé (section 4), sauf si la zone entière est trop
  petite ou si les tailles ont été choisies à la main.
- **Streams recouverts** : fenêtre "Changer les streams", aide, toast, en-tête
  en plein écran et boutons du coin passent par-dessus les
  vidéos ; dans les navigateurs basés sur Chromium, Twitch met en pause celles
  qu'ils recouvrent, jusqu'à ce qu'ils disparaissent (section 22).
- **Onglet en arrière-plan** : Twitch y met les streams en pause, son compris, sauf
  ceux lancés par un clic dans le lecteur. Ils reprennent au retour (section 22).
- **Le mur suit les lives avec un peu de retard** (section 23) : l'ajout
  automatique repose sur l'aperçu du CDN de Twitch, qui n'est rafraîchi que
  toutes les quelques minutes : un stream peut arriver quelques minutes après
  Twitch. Le retrait suit le lecteur, 30 s après qu'il a annoncé la fin du
  live. Si le CDN ou le SDK change de comportement, le mur cesse simplement de
  suivre les lives. Rien ne se passe si StreamWall est fermé.
- Hors des navigateurs qui connaissent `reading-flow` (Chrome et Edge 137+),
  l'ordre de tabulation des tuiles reste celui de leur ajout, même après les avoir
  déplacées.
- Appliquer une disposition **remplace** les tailles et les étoiles actuelles :
  les tailles mémorisées pour la combinaison obtenue (nombre de streams et de
  favoris) sont écrasées, ou effacées si la disposition avait été enregistrée
  sans redimensionnement. Ajuster les tailles APRÈS l'avoir appliquée ne la
  modifie pas tant qu'on ne clique pas sur « Mettre à jour » (la fenêtre la
  signale alors comme modifiée). Les étoiles enregistrées sont celles des
  streams affichés : les étoiles de streams masqués ne sont pas retenues.
- Le bouton de partage d'une disposition, et « Copier le lien » de la
  configuration, utilisent l'API Clipboard moderne
  (`navigator.clipboard`), qui exige un **contexte sécurisé** (HTTPS, ou
  `http://localhost` en développement) ; un repli existe pour les autres
  cas (voir section 14) mais reste moins fiable selon le navigateur.
- Le son suit une règle unique et automatique : le PREMIER stream mis en
  avant s'il y en a un (voir section 5 — jamais le second si deux sont
  mis en avant), sinon le premier stream visible ; il n'y a pas de
  contrôle individuel du son/volume dans l'interface pour l'ajuster
  ensuite sans passer par les commandes du lecteur Twitch lui-même. Seules
  exceptions : « Mettre en principal » donne le son au stream promu,
  « Recharger » garde celui du lecteur rechargé (section 19), et retirer le
  stream qui a le son le donne au principal (section 5).
- La mise en avant (section 5) est, comme les dispositions, un état local à ce
  navigateur (`localStorage`), non incluse dans le hash d'URL : copier
  l'adresse de la page ne la partage pas. Seuls le lien de partage d'une
  disposition (paramètre `stars`, section 13) et le transfert de configuration
  (section 18) la transmettent.
- Il n'y a pas de bouton "Connexion Twitch" dédié dans StreamWall (voir
  section 10) : se connecter passe par le lien "Se connecter" du panneau
  de chat lui-même (fourni par Twitch) ou par `twitch.tv` directement.
  Comme `renderChatOnly()` ne reconstruit l'iframe que lorsque la chaîne
  ou le thème changent réellement (voir section 10), une connexion
  effectuée SANS changer ni l'un ni l'autre (ex. dans un autre onglet,
  puis retour sans toucher au sélecteur de chaîne) peut ne devenir
  visible dans le chat qu'au prochain changement de chaîne ou de thème,
  faute d'un signal fiable indiquant qu'une connexion vient d'avoir lieu.
- Les tailles PAR DÉFAUT de la mise en avant (section 5) sont fixes
  (exactement 1/4 par stream mis en avant), pas un algorithme qui
  chercherait à minimiser l'espace perdu ; avec un seul autre stream, le
  quart exact ne peut pas s'appliquer (60 % / 40 %). Elles se modifient à
  la main (section 15).
- Au maximum deux streams peuvent être mis en avant simultanément
  (`MAX_FEATURED_CHANNELS`, voir section 5) : au-delà, cliquer sur une
  troisième étoile est ignoré (avec un message expliquant qu'il faut
  d'abord en retirer un), pas de file d'attente ni de remplacement
  automatique du plus ancien choix.
- Les tailles ajustées à la main (section 15) sont, comme les dispositions et
  la mise en avant, un état local à ce navigateur (`localStorage`) : non
  incluses dans le hash d'URL partagé, ni synchronisées entre appareils. Une
  disposition les retient, et son lien de partage les transmet (section 13),
  comme le transfert de configuration (section 18).
- Le redimensionnement des tuiles n'existe qu'en mode Réorganiser (voir
  section 15) : hors de ce mode, la disposition mémorisée s'applique mais
  ne peut pas être modifiée.
- Les tailles ajustées à la main sont mémorisées par COMBINAISON (nombre de
  favoris + nombre de streams), pas par chaîne : ajouter ou retirer un
  stream revient à la disposition par défaut de la nouvelle combinaison
  (celle de l'ancienne est retrouvée si on y revient). Les épingles étant
  des fractions de la zone, elles s'adaptent à un changement de taille de la
  fenêtre, mais si le FORMAT change beaucoup (paysage vers portrait), une
  disposition ajustée garde ses proportions ; le bouton « Réinitialiser la
  vue » permet de repartir de la disposition par défaut, qui, elle, s'adapte
  au format de la fenêtre.
- Quand on redimensionne une tuile, les autres se réorganisent autour
  d'elle : elles peuvent changer de place (leur ordre de lecture est
  conservé, pas leur position exacte). Une tuile peut aussi finir un peu plus
  grande que ce qu'on a tiré : quand la marge qui reste est trop fine pour
  une tuile (moins de 124 × 72 px environ), quand il n'y a pas assez de
  tuiles libres pour remplir l'espace autour, ou par aimantation au bord.
  Elle ne peut en revanche jamais réduire une autre tuile sous 120 × 68 px.
  Symétriquement, une tuile qu'on rapproche d'un bord s'y colle (aimant) dès
  que la marge qui resterait ne donnerait qu'une lamelle : la marge minimale
  laissée est de l'ordre de 170 à 220 px de vidéo, soit jusqu'à 14 % de la
  zone.
  Et une tuile déjà redimensionnée (ou un favori) qui se trouve sur son
  chemin s'adapte : elle rétrécit, ou suit le bord qu'elle partage avec la
  tuile ; ses dimensions ne sont donc pas "verrouillées" (voir section 15). Quand
  plusieurs tuiles ont été redimensionnées au point que leurs épingles ne
  peuvent plus toutes être respectées, ce sont les plus anciennes qui sont
  oubliées (elles redeviennent des tuiles libres) au profit de la tuile en
  cours de redimensionnement.
- Le favicon est un fichier `.ico` seul : aucune icône d'écran d'accueil
  mobile n'est déclarée (`apple-touch-icon`, manifeste web) — ajoutez-les
  dans `<head>` si vous voulez que le site s'installe avec une icône
  soignée sur iOS/Android.
- Sur très petit écran (moins de 520 px de large), le nom "StreamWall" est
  masqué et il ne reste que l'icône du logo, elle-même masquée en mode
  Réorganiser (section 16).
- **La fenêtre d'aide** (section 16) existe en **deux versions**, française et
  anglaise, écrites à la main : toute modification de texte est à faire DEUX
  fois, et les deux versions d'une rubrique doivent rester de même structure.
  Ses captures sont des images fixes, elles aussi en deux jeux : elles ne
  suivent pas l'interface d'elles-mêmes et doivent être **refaites** quand
  celle-ci change (voir section 16). Elles montrent de **faux** lecteurs (aucun
  vrai stream) et l'en-tête en thème sombre, même quand le site est affiché en
  thème clair. Elle n'a pas de moteur de recherche interne (le sommaire suffit
  pour quatorze rubriques).
- **Langues** (section 17) : seuls le français et l'anglais existent, et le bouton
  de langue ne bascule qu'entre deux langues. Les messages destinés aux
  développeurs (`console.warn`) restent en français, comme les commentaires du
  code, le README et la documentation. Les aperçus sociaux (Discord, X…) sont
  toujours en français : ces robots lisent le HTML brut, pas la langue choisie
  ensuite. Un lien `?lang=en` change la langue à l'ouverture, mais l'écran peut
  brièvement montrer le français avant que la traduction ne s'applique.
- **Référencement en anglais** : la version anglaise est du contenu produit par
  JavaScript sur la même adresse que la française (`?lang=en`, dont la balise
  canonique désigne l'adresse principale) : elle ne peut donc pas se positionner
  seule sur des recherches en anglais. Il faudrait pour cela une page dédiée à
  une adresse distincte (voir "Référencement (SEO)", « Ce qui n'est pas fait »).
- Seuls les COINS des tuiles se tirent (les quatre), pas les côtés : les
  bords extérieurs de la zone vidéo sont fixes, puisque les tuiles doivent
  toujours la remplir à 100 %. Une tuile ne grandit donc que vers
  l'intérieur : tirer vers l'extérieur un angle qui touche déjà le bord ne
  fait rien (on tire alors un autre angle, ou on tire cet angle vers
  l'intérieur pour réduire la tuile).

## Licence

Comme le projet d'origine, ce code est libre d'utilisation.
