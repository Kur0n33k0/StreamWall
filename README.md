<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/logo_mode_sombre.png">
  <source media="(prefers-color-scheme: light)" srcset="assets/logo_mode_clair0.png">
  <img src="assets/logo_mode_clair0.png" alt="Logo de StreamWall" width="150">
</picture>

# StreamWall

**Regardez plusieurs streams Twitch en même temps, sur une seule page.**

Un mur de streams qui remplit toujours 100 % de l'écran, que vous réorganisez et redimensionnez à la souris.
100 % front-end : sans compte, sans serveur, sans étape de build.

[![HTML5](https://img.shields.io/badge/HTML-5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS-3-1572B6?style=for-the-badge&logo=css&logoColor=white)](https://developer.mozilla.org/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6%2B-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/docs/Web/JavaScript)
[![Twitch Embed](https://img.shields.io/badge/Twitch-Embed%20v1-9146FF?style=for-the-badge&logo=twitch&logoColor=white)](https://dev.twitch.tv/docs/embed/)

![Aucun backend](https://img.shields.io/badge/backend-aucun-2ea44f)
![Aucun build](https://img.shields.io/badge/build-aucun-2ea44f)
![Aucune dépendance npm](https://img.shields.io/badge/d%C3%A9pendances%20npm-aucune-2ea44f)
![Langues : français et anglais](https://img.shields.io/badge/langues-FR%20%7C%20EN-blue)
[![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-en%20ligne-222222?logo=githubpages&logoColor=white)](https://streamwall.fr/)

[**🌐 Voir le site en ligne**](https://streamwall.fr/) ·
[**🚀 Installation rapide**](#-installation-rapide) ·
[**📖 Documentation technique**](documentation.md)

</div>

---

## ✨ Présentation

**StreamWall** regroupe autant de streams Twitch que vous voulez sur une seule page, pour suivre un tournoi,
une soirée entre amis ou plusieurs points de vue d'un même événement.

- **Toute la place est utilisée** : les tuiles se partagent 100 % de la fenêtre, sans case vide et sans jamais de
  défilement, quel que soit leur nombre — même avec un seul stream.
- **Vous gardez la main** : glissez les tuiles pour les changer de place, mettez-en deux en avant, agrandissez
  n'importe laquelle par un coin — les autres se réorganisent autour d'elle pour continuer à tout remplir.
- **Vos réglages vous suivent** : enregistrez une *disposition favorite* (streams, ordre, favoris et taille des
  tuiles) et retrouvez-la en un clic, ou partagez-la par un lien.
- **Des modèles de disposition** : arrangez votre mur (ou partez d'une disposition conseillée comme « Principal + 5 ») et
  enregistrez sa forme ; vos streams s'y répartissent ensuite.
- **Des boutons dans le coin de chaque tuile** : ⟳ recharge ce seul stream s'il est figé, et un clic sur la couronne bascule
  son stream en principal, qui prend le son, sans rien déranger — avec ou sans modèle.
- **Rien à installer, rien à créer** : c'est un simple site statique. Aucun compte, aucun serveur — vos réglages
  restent dans votre navigateur.

StreamWall est une réimplémentation moderne, en JavaScript pur, du projet
[bhamrick/multitwitch](https://github.com/bhamrick/multitwitch), qui nécessitait à l'origine un serveur applicatif
Python.

## 🖼️ Aperçu

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/help/help-wall.png" alt="Quatre streams qui se partagent tout l'écran">
      <br><sub><b>Le mur</b> : les tuiles remplissent tout l'écran</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/help/help-reorder.png" alt="Le mode Réorganiser : barre d'outils et poignées sur chaque tuile">
      <br><sub><b>Mode Réorganiser</b> : déplacer, mettre en avant, retirer, agrandir, recharger</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/help/help-favorites.png" alt="Deux streams mis en avant en haut, les autres en dessous">
      <br><sub><b>Mise en avant</b> : jusqu'à deux streams à l'honneur</sub>
    </td>
    <td align="center">
      <img src="assets/help/help-resize.png" alt="Un stream agrandi par son coin, les autres tuiles réorganisées autour">
      <br><sub><b>Redimensionnement par les coins</b> : les autres tuiles s'adaptent</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/help/help-chat.png" alt="Le panneau de chat Twitch ouvert à droite du mur">
      <br><sub><b>Chat</b> : celui de la chaîne de votre choix</sub>
    </td>
    <td align="center">
      <img src="assets/help/help-light-theme.png" alt="Le site en thème clair, avec le logo à contour foncé">
      <br><sub><b>Thème clair et sombre</b>, logo compris</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="assets/help/help-templates-wall.png" alt="Six streams disposés selon le modèle Principal + 5, chaque tuile montrant ses boutons Recharger et couronne">
      <br><sub><b>Boutons des tuiles</b> (souris dans leur coin) : ⟳ recharge, la couronne bascule un stream en principal</sub>
    </td>
    <td align="center">
      <img src="assets/help/help-templates-panel.png" alt="Le panneau des modèles ouvert en mode Réorganiser : dispositions conseillées et enregistrement">
      <br><sub><b>Panneau des modèles</b> : dispositions conseillées, enregistrement</sub>
    </td>
  </tr>
</table>


## 🎛️ Fonctionnalités

**Le mur de streams**
- Nombre de streams illimité, disposition calculée en JavaScript pour occuper toute la zone, s'adaptant à la
  fenêtre (ordinateur comme téléphone). La hauteur des rangées suit le format 16:9, pour limiter les bandes noires.
- Avec 3 streams, le principal est en grand à gauche et les deux autres à droite.
- Quand la place manque, le stream principal (et le plus d'autres possible) garde la taille minimale qu'exige Twitch
  pour lire une vidéo.
- Un seul stream démarre avec le son (le premier stream mis en avant, sinon le premier affiché) : pas de cacophonie.
  Si on retire le stream qui a le son, le principal le prend.
- Lecteurs officiels Twitch : pause, volume, qualité et plein écran comme d'habitude.
- **Dans le coin en haut à droite de chaque tuile**, deux boutons, sans rien à activer (modèle de disposition ou non) :
  - **⟳ Recharger** relance le lecteur de ce seul stream (figé, en retard sur le direct…) ; les autres continuent, et il
    garde son son ;
  - **la couronne** : pleine sur le stream principal ; sur les autres tuiles, **« Mettre en principal »** échange ce
    stream avec le principal, **sans changer la disposition** ni recharger les vidéos ; le stream promu **prend le son**
    et l'ancien principal est coupé (avec une mise en avant, l'étoile du principal passe au stream promu).
- Rien ne reste sur la vidéo : ces boutons n'apparaissent que quand la souris va dans ce coin, et s'effacent si elle en
  sort ou n'y bouge plus pendant 2 secondes (au focus clavier aussi, et en permanence sur écran tactile, à côté de la
  vidéo).
- **Lecture continue** : Twitch met en pause un lecteur dès que quelque chose le recouvre (fenêtre, panneau…) ou que
  l'onglet passe en arrière-plan. StreamWall le relance tout seul ensuite, sauf si c'est vous qui l'avez mis en pause.

**Ajouter et gérer ses streams**
- Bouton **＋** toujours visible dans le menu : saisissez un nom de chaîne ou collez son adresse `twitch.tv/…`.
- Validation immédiate du nom, auto-complétion des chaînes déjà utilisées, cases à cocher pour masquer une chaîne
  sans l'oublier.
- Badge **LIVE** (ou **HORS LIGNE**) à côté de chaque chaîne de la liste : vous voyez qui est en direct, même parmi
  les chaînes que vous n'affichez pas. La liste est triée : les chaînes en direct d'abord, puis par ordre alphabétique.

**Mode Réorganiser** (bouton aux quatre flèches)
- Ses deux boutons, « Réinitialiser la vue » et « Modèles de disposition », apparaissent à gauche du menu : les autres
  ne bougent pas.
- **Glisser-déposer** de n'importe quel point d'une tuile, ou **flèches du clavier**.
- **Mise en avant** (★) de deux streams au maximum, qui occupent chacun un quart de l'écran, en haut.
- **Redimensionnement par les quatre coins** de chaque tuile, avec aimantation aux bords et bouton
  « Réinitialiser la vue ». Les tailles sont mémorisées.
- **⟳ Recharger** et la **couronne « Mettre en principal »** sont dans la barre de chaque tuile.

**Dispositions favorites**
- Enregistrez la combinaison de streams affichée **avec son ordre, ses favoris et la taille de chaque tuile**.
- Un clic la rétablit ; un bouton copie un lien de partage vers ses streams, **avec ses favoris et la taille de ses
  tuiles**.

**Modèles de disposition** (un onglet à côté des dispositions favorites)
- Une **forme de tuiles sans streams**, créée sur le mur lui-même, en mode Réorganiser : le bouton **« Modèles de
  disposition »** du menu ouvre un panneau déroulant avec les **dispositions conseillées** (« Principal + 5 », « 2 × 2 »…,
  un clic en applique une) et **« Enregistrer le modèle »**, qui fait de la disposition affichée un modèle.
- Sa **vignette principale** est la tuile du **stream principal** (le premier mis en avant ★, sinon le premier stream),
  signalé par une **couronne** à côté de son étoile.
- On peut aussi partir d'une disposition favorite déjà enregistrée, et un modèle enregistré se **modifie** de la même
  façon.
- Appliqué, le modèle **répartit vos streams** sur ses vignettes — le principal dans la ★ — et **désactive ceux en
  trop** (sans les oublier).
- Un modèle n'est qu'une **organisation enregistrée** : une fois appliqué, le mur s'utilise exactement comme d'habitude
  (la couronne « Mettre en principal » et ⟳ Recharger marchent avec ou sans modèle).
- Chaque modèle se **partage** par un lien : le destinataire le retrouve dans ses modèles, appliqué à ses streams.

**Confort**
- Panneau de **chat Twitch** (masqué par défaut ; bouton bulle du menu, barrée quand il est affiché) avec choix de la
  chaîne. Fermé, il est déchargé pour laisser la connexion aux vidéos ; la case
  **« Garder chargé »** garde les chats de votre choix connectés en arrière-plan, panneau fermé ou quand vous passez à
  un autre.
- Bouton **« Synchroniser / Désynchroniser les chats »**, en haut de ce panneau, actif par défaut : le chat affiché suit le stream
  principal (couronne).
- **Site bilingue, français et anglais** : le bouton **EN / FR**, en haut de l'aide (ⓘ), traduit toute l'interface, aide et captures
  comprises. Le choix est mémorisé, et `?lang=en` dans l'adresse ouvre le site en anglais.
- **Thème sombre ou clair** (bouton soleil / lune, en haut de l'aide), avec un logo adapté à chacun.
- **Barre du haut masquée pour le plein écran (F11)** : un bouton du menu (entre le chat et l'aide, violet quand il
  est actif) la fait disparaître ; elle revient dès que la souris touche le haut de l'écran.
- Lien vers le **code source** (logo GitHub, tout à droite du menu).
- **Sur téléphone**, des boutons faciles à toucher.
- **Fenêtre d'aide intégrée** (bouton ⓘ) avec captures d'écran : toutes les options du site y sont expliquées, ainsi
  que l'historique des versions (version actuelle : **v1.3.3a**).
- Utilisable **au clavier**, avec gestion du focus dans les fenêtres.

## 🚀 Installation rapide

StreamWall est un site statique : il suffit de le servir avec n'importe quel serveur HTTP local.

```bash
git clone https://github.com/Kur0n33k0/Streamwall.git
cd Streamwall

# Au choix :
python -m http.server 8080      # Python (python3 sous macOS / Linux)
npx serve -l 8080               # Node.js, sans installation globale
php -S localhost:8080           # PHP
```

Ouvrez ensuite **http://localhost:8080**.

> [!IMPORTANT]
> N'ouvrez pas `index.html` directement (`file://`) : Twitch exige une origine HTTP valide pour intégrer ses
> lecteurs (paramètre `parent`, [détails](documentation.md#le-paramètre-parent-de-twitch-point-critique)).

## 🧭 Prise en main

| Je veux… | Je fais… |
| --- | --- |
| **Ajouter un stream** | Bouton **＋** du menu, puis le nom de la chaîne et *Entrée* |
| **Retirer un stream** | Mode **Réorganiser**, puis **×** sur la tuile (ou décocher la chaîne dans la fenêtre ＋) |
| **Changer des tuiles de place** | Mode **Réorganiser** (bouton aux **quatre flèches**), puis glisser une tuile sur une autre (ou les flèches du clavier sur sa barre) |
| **Mettre un stream en avant** | Mode **Réorganiser**, puis l'étoile **☆** de la tuile (deux au maximum) |
| **Agrandir une tuile** | Mode **Réorganiser**, puis tirer un de ses **quatre coins** |
| **Revenir aux tailles par défaut** | Mode **Réorganiser**, puis **Réinitialiser la vue** |
| **Retrouver une composition** | Enregistrez une *disposition favorite* dans la fenêtre ＋, puis cliquez sur son nom |
| **Réutiliser une forme de mur** | Mode **Réorganiser** → **Modèles de disposition** : une disposition conseillée ou vos réglages, un nom, **Enregistrer le modèle** |
| **Passer un stream en principal** | Souris dans le coin en haut à droite de sa tuile, puis la **couronne** (avec ou sans modèle) |
| **Relancer un stream figé** | Souris dans le coin en haut à droite de sa tuile, puis **⟳** : seul ce lecteur est rechargé |
| **Voir le chat du stream principal** | Ouvrez le chat (**bulle** du menu) : la synchronisation des chats est active par défaut |
| **Partager mes streams** | Copiez l'adresse de la page (`…#chaine1/chaine2`) ou le lien d'une disposition favorite (tailles et favoris compris) |
| **Partager une forme de mur** | Le bouton de partage d'un *modèle de disposition* |
| **Profiter du plein écran (F11)** | Le bouton **flèche vers le haut** du menu masque la barre ; survolez le haut de l'écran pour la retrouver |
| **Tout comprendre** | Bouton **ⓘ** du menu : l'aide intégrée |

## 🛠️ Technologies

| | Technologie | Rôle |
| --- | --- | --- |
| ![HTML5](https://img.shields.io/badge/-HTML5-E34F26?logo=html5&logoColor=white) | **HTML5** | Page unique, fenêtres accessibles (`role="dialog"`) |
| ![CSS3](https://img.shields.io/badge/-CSS3-1572B6?logo=css&logoColor=white) | **CSS3** | Thèmes par variables CSS, mise en page Flexbox, adaptation mobile |
| ![JavaScript](https://img.shields.io/badge/-JavaScript%20ES6%2B-F7DF1E?logo=javascript&logoColor=black) | **JavaScript ES6+** (vanilla) | Toute la logique, en un seul fichier, sans framework ni bibliothèque tierce (hors SDK Twitch) |
| ![Twitch](https://img.shields.io/badge/-Twitch%20Embed%20v1-9146FF?logo=twitch&logoColor=white) | **Twitch Embed** | Lecteurs vidéo (SDK officiel) et chat (iframe officielle) |

**API du navigateur utilisées** : `localStorage` (mémorisation des réglages), `ResizeObserver` (recalcul de la
disposition), Pointer Events (redimensionnement souris, doigt et stylet), Drag and Drop HTML5, Clipboard.

**Traductions** : deux dictionnaires en JavaScript pur (`i18n.js`), sans bibliothèque ; l'aide existe en deux versions.
Voir [la documentation, section 17](documentation.md#17-langues-français--anglais).

**Sous le capot** : un petit solveur de découpage récursif (« guillotine ») pave la zone en rectangles pour garantir
100 % de remplissage, quelles que soient les tailles ajustées à la main.
Voir [le détail dans la documentation](documentation.md#fonctionnement-technique).

## 🌍 Déploiement

Le site n'a besoin d'aucune configuration : il se déploie tel quel sur n'importe quel hébergement de fichiers
statiques. Exemple avec **GitHub Pages** :

1. poussez le projet sur une branche (par exemple `main`) d'un dépôt GitHub ;
2. dans **Settings → Pages**, choisissez cette branche et le dossier racine `/` ;
3. le site est en ligne en quelques instants.

Le paramètre `parent` exigé par Twitch est calculé automatiquement d'après le nom de domaine de la page : rien à
modifier. Autres hébergeurs (Netlify, Vercel, Nginx, Docker…) :
[documentation, section Déploiement](documentation.md#déploiement).

## 🔒 Vie privée

StreamWall ne possède ni serveur ni base de données : **aucune donnée n'est envoyée à StreamWall**. Vos chaînes, vos
favoris, vos tailles de tuiles, vos dispositions favorites et vos modèles de disposition sont enregistrés dans le
`localStorage` de *votre* navigateur. Seuls les lecteurs et le chat, fournis par Twitch, communiquent avec Twitch et suivent ses propres
règles — ainsi que le badge LIVE de la liste des chaînes, qui demande au serveur d'images de Twitch si chaque chaîne
est en direct (rien n'est envoyé ailleurs).

## 📁 Structure du projet

```
├── index.html              Page unique (structure HTML, référencement, texte de l'aide en français et en anglais)
├── style.css               Feuille de style (thèmes, mur de streams, fenêtres)
├── app.js                  Toute la logique de l'application, commentée en français
├── i18n.js                 Langues : dictionnaires français / anglais et moteur de traduction
├── robots.txt, sitemap.xml Référencement (moteurs de recherche)
├── assets/                 Logo (thème sombre / clair), favicon, image d'aperçu et captures de l'aide (FR / EN)
├── documentation.md        Documentation technique détaillée
└── README.md               Cette présentation
```

## 📖 Documentation

La **[documentation technique](documentation.md)** détaille le fonctionnement interne (21 sections : affichage des
streams, modèle de données, disposition dynamique, mise en avant, redimensionnement manuel, dispositions favorites,
fenêtre d'aide, modèles de disposition, boutons des tuiles…), ainsi que :

- [Lancer le projet en local](documentation.md#lancer-le-projet-en-local)
- [Déploiement](documentation.md#déploiement)
- [Langues (français / anglais)](documentation.md#17-langues-français--anglais)
- [Modèles de disposition](documentation.md#18-modèles-de-disposition-vignette-principale-application-partage)
- [Boutons des tuiles (Recharger, Mettre en principal)](documentation.md#19-boutons-des-tuiles-recharger-mettre-en-principal)
- [Référencement (SEO)](documentation.md#référencement-seo)
- [Personnalisation](documentation.md#personnalisation) (couleurs, logo, réglages de la disposition, fenêtre d'aide, traductions)
- [Limitations connues](documentation.md#limitations-connues)

Le code est intégralement commenté en français.

## 🙏 Crédits et licence

- Idée originale : [**multitwitch**](https://github.com/bhamrick/multitwitch) de *bhamrick*.
- Comme le projet d'origine, ce code est libre d'utilisation.

<sub>StreamWall n'est ni affilié à Twitch, ni approuvé par Twitch. Twitch est une marque de Twitch Interactive, Inc.
Le violet du site reprend seulement le code couleur de Twitch, sans son logo.</sub>
