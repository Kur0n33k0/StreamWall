/**
 * ============================================================================
 * StreamWall — i18n.js
 * ----------------------------------------------------------------------------
 * Internationalisation (français / anglais) : TOUS les textes de l'interface
 * qui ne sont pas de la documentation longue vivent dans ce fichier, dans un
 * dictionnaire par langue (`MESSAGES`), et un petit moteur les applique à la
 * page. Le site reste 100 % statique : aucune requête, aucune bibliothèque.
 *
 * Trois façons d'utiliser un texte :
 *
 *  1. Texte STATIQUE (dans index.html) : un attribut `data-i18n="clé"` remplace
 *     le texte de l'élément ; `data-i18n-attr="attribut:clé;autre:clé2"`
 *     remplace des attributs (`aria-label`, `title`, `placeholder`, `content`
 *     des balises <meta>…). Le HTML contient déjà le texte FRANÇAIS : c'est ce
 *     que voient les robots d'indexation et les navigateurs sans JavaScript, et
 *     le français s'affiche sans aucun clignotement. Le dictionnaire français
 *     doit rester identique à ce texte (un test le vérifie).
 *  2. Texte DYNAMIQUE (construit par app.js) : `t("clé", { paramètres })`.
 *  3. Longue documentation (la fenêtre d'aide) : ce n'est PAS dans ce
 *     dictionnaire. index.html en contient deux versions côte à côte, une par
 *     langue (blocs `.help-lang[lang="fr"]` / `[lang="en"]`), dont le CSS
 *     n'affiche que celle de la langue courante (`<html lang>`).
 *
 * Choix de la langue, par ordre de priorité :
 *   1. `?lang=en` (ou `?lang=fr`) dans l'adresse : un lien partagé s'ouvre dans
 *      la langue de celui qui l'a partagé ;
 *   2. le choix mémorisé par le bouton de langue (localStorage) ;
 *   3. sinon le français (langue par défaut), OU celle du navigateur si
 *      `AUTO_DETECT_BROWSER_LANGUAGE` est activé (désactivé : voir cette
 *      constante).
 *
 * Ce script est chargé dans <head> (voir index.html), avant le CSS et app.js :
 * il pose `<html lang>` tout de suite (le CSS de l'aide en dépend), puis
 * applique les textes dès que le DOM est construit, AVANT que app.js ne
 * démarre. app.js s'en sert via `window.StreamWallI18n`.
 * ============================================================================
 */
(function () {
  "use strict";

  /** Langues disponibles. Ajouter une langue = ajouter son dictionnaire
   *  dans `MESSAGES`, son code ici, et une version de l'aide dans index.html. */
  const SUPPORTED_LANGUAGES = ["fr", "en"];

  /** Langue du site sans choix explicite : celle du HTML statique. */
  const DEFAULT_LANGUAGE = "fr";

  /** Clé localStorage du choix de langue (comme les autres : préfixe
   *  "streamwall:", voir STORAGE_KEY_* dans app.js). */
  const STORAGE_KEY_LANG = "streamwall:lang";

  /** Nom du paramètre d'adresse (`?lang=en`). */
  const URL_PARAM_LANG = "lang";

  /**
   * À la première visite (aucun `?lang=` ni choix mémorisé), faut-il prendre
   * la langue du NAVIGATEUR ? Désactivé volontairement : les robots
   * d'indexation se présentent en anglais, ils verraient donc la version
   * anglaise à la place de la française sur l'adresse principale, et tout le
   * travail de référencement en français (titre, description…) serait perdu.
   * Un visiteur anglophone choisit sa langue avec le bouton "FR / EN" de l'aide.
   * Passer à `true` pour détecter la langue du navigateur (français si elle
   * commence par "fr", anglais sinon).
   */
  const AUTO_DETECT_BROWSER_LANGUAGE = false;

  /* ==========================================================================
   * DICTIONNAIRES
   * --------------------------------------------------------------------------
   * Convention des clés : "zone.élément" (ex. "menu.add.label"). Les valeurs
   * peuvent contenir des paramètres `{nom}` (remplacés par t()) ; une clé au
   * pluriel a deux variantes, `clé.one` et `clé.other` (voir t()).
   * Les deux dictionnaires DOIVENT avoir exactement les mêmes clés, avec les
   * mêmes paramètres (un test le vérifie).
   * ========================================================================== */
  const MESSAGES = {
    fr: {
      /* ---- Métadonnées de la page ---- */
      "meta.title": "StreamWall — Regardez plusieurs streams Twitch en même temps",
      "meta.description":
        "StreamWall affiche plusieurs streams Twitch en même temps sur une seule page : mur redimensionnable, chat intégré, thèmes clair et sombre, sans compte.",
      "meta.ogLocale": "fr_FR",
      "meta.ogLocaleAlt": "en_US",
      "meta.imageAlt": "Aperçu de StreamWall : plusieurs streams Twitch côte à côte",

      /* ---- En-tête ---- */
      "brand.tagline": "— Regardez plusieurs streams Twitch en même temps",
      "menu.aria": "Menu principal",
      "menu.add.label": "Ajouter un stream ou changer de disposition (ouvre la fenêtre Changer les streams)",
      "menu.add.title": "Ajouter un stream ou changer de disposition",
      "menu.finish": "Terminer",
      "menu.finish.label": "Terminer : quitter le mode Réorganiser",
      "menu.finish.title": "Quitter le mode Réorganiser",
      "menu.reset": "Réinitialiser la vue",
      "menu.reset.title": "Remet la taille de tous les streams à sa valeur par défaut",
      "menu.chat.label": "Afficher/Masquer le chat",
      "menu.autohide.label": "Masquer automatiquement la barre du haut (elle réapparaît au survol)",
      "menu.autohide.title": "Masquer la barre (réapparaît au survol du haut de l'écran)",
      "menu.help.label": "Aide : découvrir les options de StreamWall",
      "menu.help.title": "Aide",
      // Le bouton de langue montre l'AUTRE langue (celle vers laquelle il bascule).
      "menu.lang.text": "EN",
      "menu.lang.title": "English",
      "menu.lang.label": "Passer le site en anglais (English)",
      "menu.theme.label": "Basculer entre le thème sombre et le thème clair",
      "menu.github.label": "Code source de StreamWall sur GitHub (s'ouvre dans un nouvel onglet)",
      "menu.github.title": "Code source sur GitHub",

      /* ---- Zone des streams, état vide (page d'accueil) ---- */
      "grid.aria": "Streams en cours",
      "empty.title": "Regardez plusieurs streams Twitch en même temps",
      "empty.text":
        "Aucun stream n'est affiché pour l'instant. Ajoutez des chaînes Twitch pour commencer à les regarder en simultané.",
      "empty.f1": "Toutes les tuiles se partagent 100 % de l'écran, sans case vide ni défilement.",
      "empty.f2": "Réorganisez, mettez en avant et redimensionnez chaque stream à la souris.",
      "empty.f3": "Enregistrez vos dispositions, partagez-les par un lien, emportez votre configuration sur un autre navigateur.",
      "empty.f4": "Chat Twitch intégré, thèmes clair et sombre, aide en ligne.",
      "empty.f5": "Sans compte, sans serveur : tout reste dans votre navigateur.",
      "empty.button": "Ajouter des streams",

      /* ---- Chat ---- */
      "chat.sync.label": "Synchroniser les chats",
      "chat.unsync.label": "Désynchroniser les chats",
      "chat.unsync.title": "Le chat affiché suit le stream principal (couronne). Cliquez pour qu'il ne le suive plus.",
      "chat.sync.title": "Affiche le chat du stream principal (couronne), et le suit quand vous en changez.",
      "chat.label": "Chat de :",
      "chat.iframeTitle": "Chat Twitch de {channel}",
      "chat.keep.label": "Garder chargé",
      "chat.keep.title": "Garde ce chat connecté en arrière-plan quand vous fermez le panneau ou passez à un autre chat : il ne sera pas rechargé en y revenant.",

      /* ---- Cartes des streams ---- */
      "card.header": "{channel} — glisser-déposer, ou flèches du clavier, pour réorganiser",
      "card.remove": "Retirer {channel} de la grille",
      "card.feature.on": "Ne plus mettre {channel} en avant",
      "card.feature.off": "Mettre {channel} en avant",
      "card.resize.tl": "Redimensionner {channel} par son coin haut gauche : glisser, ou flèches du clavier",
      "card.resize.tr": "Redimensionner {channel} par son coin haut droit : glisser, ou flèches du clavier",
      "card.resize.bl": "Redimensionner {channel} par son coin bas gauche : glisser, ou flèches du clavier",
      "card.resize.br": "Redimensionner {channel} par son coin bas droit : glisser, ou flèches du clavier",
      "card.main": "Stream principal",
      "card.promote": "Mettre {channel} en principal (l'échanger de place avec le stream principal ; il prend le son)",
      "card.promote.title": "Mettre en principal",
      "card.reload": "Recharger le lecteur de {channel}",
      "card.reload.title": "Recharger",

      /* ---- Fenêtre « Changer les streams » ---- */
      "modal.title": "Changer les streams",
      "modal.help":
        "Cochez une chaîne pour l'afficher, décochez-la pour la retirer de la grille (elle reste dans la liste pour la recocher plus tard). Le bouton aux deux flèches l'ajoute au mur dès qu'elle passe en direct ; « × » l'oublie définitivement.",
      "modal.add.placeholder": "Nom de la chaîne (ex. zerator)",
      "modal.add.button": "Ajouter",
      "modal.channels.empty": "Aucune chaîne pour le moment. Ajoutez-en une ci-dessus.",
      "modal.channel.forget": "Oublier {channel}",
      "modal.channel.live": "LIVE",
      "modal.channel.live.title": "{channel} est en direct",
      "modal.channel.offline": "HORS LIGNE",
      "modal.channel.offline.title": "{channel} est hors ligne",
      // Bouton aux deux flèches de chaque ligne (enfoncé = ajout automatique
      // actif) et case sous la liste : le mur suit les lives (app.js, section 10).
      "modal.channel.autoAdd": "Ajout automatique de {channel} au mur dès son passage en direct",
      "modal.channel.autoAdd.off.title": "Ajouter {channel} au mur automatiquement, dès son passage en direct",
      "modal.channel.autoAdd.on.title":
        "Ajout automatique activé : {channel} rejoint le mur dès son passage en direct. Cliquez pour l'arrêter.",
      "modal.removeOffline": "Enlever les streams hors ligne",
      "modal.removeOffline.title":
        "Retire du mur un stream dès que son lecteur annonce la fin du live : il reste dans la liste, pour le recocher plus tard.",
      "modal.confirm": "Valider",

      /* ---- Dispositions (fenêtre « Changer les streams », bouton « + ») ---- */
      "layouts.title": "Dispositions",
      "layouts.help":
        "Une disposition retient la forme du mur — la taille des tuiles et les streams mis en avant (★) — et, si vous le souhaitez, ses streams. Un clic sur son nom la rétablit.",
      "layouts.reorder": "Réorganiser le mur",
      "layouts.reorder.title": "Ferme cette fenêtre et passe en mode Réorganiser, pour redimensionner les tuiles avant d'enregistrer",
      "layouts.update": "Mettre à jour",
      "layouts.update.title": "Enregistrer la disposition telle qu'elle est affichée maintenant",
      "layouts.restore": "Rétablir",
      "layouts.restore.title": "Revenir à la disposition telle qu'elle a été enregistrée",
      "layouts.placeholder": "Nom de la disposition (ex. Soirée ranked)",
      "layouts.save": "Enregistrer",
      "layouts.keepStreams": "Retenir les streams affichés",
      "layouts.keepStreams.title":
        "Décochée, seule la forme des tuiles est retenue : elle s'appliquera à n'importe quels streams.",
      "layouts.mine": "Mes dispositions",
      "layouts.gallery": "Dispositions conseillées",
      "layout.empty": "Aucune disposition enregistrée.",
      "layout.meta.shape.one": "Forme seule · {count} tuile",
      "layout.meta.shape.other": "Forme seule · {count} tuiles",
      "layout.apply.streams": "Appliquer : afficher {channels}, avec la disposition de leurs tuiles",
      "layout.apply.shape.one": "Appliquer : afficher votre stream principal sur cette tuile",
      "layout.apply.shape.other": "Appliquer : répartir vos streams affichés sur ces {count} tuiles",
      "layout.applyShape": "Appliquer seulement la forme de {name} à vos streams affichés",
      "layout.applyShape.title": "Appliquer à mes streams (forme seule)",
      "layout.rename": "Renommer la disposition {name}",
      "layout.rename.title": "Renommer",
      "layout.rename.input": "Nouveau nom de la disposition {name}",
      "layout.share": "Copier le lien de la disposition {name}",
      "layout.share.title": "Copier le lien",
      "layout.delete": "Supprimer la disposition {name}",
      "layout.delete.title": "Supprimer",
      "layout.status.shown": "« {name} » est affichée.",
      "layout.status.modified": "« {name} » a été modifiée depuis.",
      "layout.status.modifiedBuiltin": "« {name} » a été modifiée : enregistrez-la sous un nom pour la garder.",
      "layout.builtin.duo": "Côte à côte",
      "layout.builtin.main2": "Principal + 2",
      "layout.builtin.main3right": "Principal + 3 à droite",
      "layout.builtin.main3bottom": "Principal + 3 en bas",
      "layout.builtin.grid4": "2 × 2",
      "layout.builtin.main5": "Principal + 5",
      "layout.builtin.grid6": "3 × 2",
      "layout.builtin.main7": "Principal + 7",
      "layout.builtin.grid9": "3 × 3",
      "layout.shared.defaultName": "Disposition partagée",
      "layout.gallery.item.one": "{label} ({count} tuile)",
      "layout.gallery.item.other": "{label} ({count} tuiles)",
      "layout.error.name": "Entrez un nom pour cette disposition.",
      "layout.error.noStream": "Aucun stream affiché à enregistrer.",
      "layout.error.duplicate": "Une autre disposition s'appelle déjà « {name} ».",
      "layout.error.notEnough.one":
        "« {name} » compte {slots} tuiles : ajoutez encore {count} stream pour l'appliquer.",
      "layout.error.notEnough.other":
        "« {name} » compte {slots} tuiles : ajoutez encore {count} streams pour l'appliquer.",
      "layout.detail.streams.one": "{count} stream",
      "layout.detail.streams.other": "{count} streams",
      "layout.detail.tiles.one": "{count} tuile",
      "layout.detail.tiles.other": "{count} tuiles",
      "layout.detail.featured.one": "{count} mis en avant",
      "layout.detail.featured.other": "{count} mis en avant",
      "layout.detail.sizes": "tailles ajustées",
      "layout.detail.shapeOnly": "forme seule ({details})",
      "layout.saved": "« {name} » enregistrée : {details}.",
      "layout.updated.with": "« {name} » mise à jour : {details}.",
      "layout.updated": "« {name} » mise à jour.",
      "layout.renamed": "Disposition renommée « {name} ».",
      "layout.deleted": "« {name} » supprimée.",
      "layout.applied": "« {name} » appliquée.",
      "layout.applied.shape": "« {name} » appliquée à vos streams.",
      "layout.applied.disabled.one": "{count} stream en trop a été décoché.",
      "layout.applied.disabled.other": "{count} streams en trop ont été décochés.",
      "layout.applied.revived.one": "{count} stream masqué a été réaffiché pour la remplir.",
      "layout.applied.revived.other": "{count} streams masqués ont été réaffichés pour la remplir.",

      /* ---- Ouverture d'un lien de partage qui porte une disposition ---- */
      "share.shape.applied": "Disposition « {name} » reçue et appliquée : elle est dans vos dispositions.",
      "share.shape.saved.one":
        "Disposition « {name} » reçue et ajoutée à vos dispositions : il manque {count} stream pour l'appliquer.",
      "share.shape.saved.other":
        "Disposition « {name} » reçue et ajoutée à vos dispositions : il manque {count} streams pour l'appliquer.",
      "share.layout.saved": "Disposition « {name} » reçue et appliquée : elle est dans vos dispositions.",
      "share.layout.applied": "Disposition partagée appliquée, avec ses streams mis en avant et la taille de ses tuiles.",
      "share.invalid": "Ce lien contient une disposition illisible : elle a été ignorée.",

      /* ---- Transférer la configuration (fenêtre « Changer les streams ») ---- */
      "config.title": "Transférer ma configuration",
      "config.help": "Retrouvez vos chaînes, vos dispositions et vos réglages dans un autre navigateur ou sur un autre appareil.",
      "config.copyLink": "Copier le lien",
      "config.copyLink.title": "Copie un lien qui contient toute votre configuration : ouvrez-le dans l'autre navigateur.",
      "config.download": "Télécharger",
      "config.download.title": "Enregistre votre configuration dans un fichier, à importer dans l'autre navigateur.",
      "config.import": "Importer…",
      "config.import.title": "Importe un fichier de configuration téléchargé depuis un autre navigateur.",
      "config.link.copied": "Lien copié : ouvrez-le dans l'autre navigateur pour y importer votre configuration.",
      "config.link.copiedLong": "Lien copié. Il est long : si une messagerie le coupe, passez plutôt par le fichier.",
      "config.file.downloaded": "Fichier téléchargé : importez-le dans l'autre navigateur avec le bouton « Importer… » de cette fenêtre.",
      "config.error.unreadable": "Ce fichier ou ce lien ne contient pas de configuration StreamWall lisible.",
      "config.error.storage": "Impossible d'enregistrer dans ce navigateur : le stockage local est indisponible.",
      "config.import.summary": "Elle contient {summary}.",
      "config.import.summary.dated": "Elle contient {summary} (exportée le {date}).",
      "config.import.channels.one": "{count} chaîne",
      "config.import.channels.other": "{count} chaînes",
      "config.import.layouts.one": "{count} disposition",
      "config.import.layouts.other": "{count} dispositions",
      "config.import.and": " et ",
      "config.merged": "Ajouté : {summary}.",
      "config.merged.nothing": "Rien à ajouter : vous aviez déjà tout.",
      "import.title": "Importer une configuration",
      "import.replace": "Remplacer ma configuration",
      "import.replace.help": "Vos chaînes, dispositions et réglages actuels, dans ce navigateur, sont remplacés par ceux importés.",
      "import.merge": "Ajouter à la mienne",
      "import.merge.help": "Ajoute les chaînes et les dispositions qui vous manquent, sans rien retirer ni changer vos réglages.",
      "import.cancel": "Annuler",

      /* ---- Validation d'un nom de chaîne ---- */
      "error.channel.empty": "Entrez un nom de chaîne.",
      "error.channel.chars": "Nom invalide : uniquement lettres, chiffres et underscore.",
      "error.channel.length": "Nom invalide : les noms Twitch font entre 2 et 25 caractères.",

      /* ---- Messages passagers (toast) ---- */
      "toast.featuredMax":
        "{max} streams peuvent être mis en avant au maximum — désélectionnez-en un d'abord.",
      "toast.linkCopied": "Lien copié dans le presse-papiers.",
      // Le mur suit les lives (app.js, applyLiveRules()) : {channels} est la
      // liste des chaînes, séparées par des virgules.
      "toast.offlineRemoved.one": "{channels} n'est plus en direct : stream retiré du mur.",
      "toast.offlineRemoved.other": "{channels} ne sont plus en direct : streams retirés du mur.",
      "toast.autoAdded.one": "{channels} est en direct : stream ajouté au mur.",
      "toast.autoAdded.other": "{channels} sont en direct : streams ajoutés au mur.",

      /* ---- Fenêtre d'aide (le contenu long est dans index.html) ---- */
      "help.title": "Aide — les options de StreamWall",
      "help.close": "Fermer l'aide",
      "help.toc.aria": "Sommaire de l'aide",
      "help.toc.intro": "Pour commencer",
      "help.toc.menu": "Le menu du haut",
      "help.toc.add": "Ajouter des streams",
      "help.toc.wall": "Le mur et le son",
      "help.toc.reorder": "Mode Réorganiser",
      "help.toc.favorites": "Mettre en avant",
      "help.toc.resize": "Redimensionner",
      "help.toc.chat": "Le chat",
      "help.toc.layouts": "Dispositions",
      "help.toc.transfer": "Changer de navigateur",
      "help.toc.theme": "Thème clair / sombre",
      "help.toc.keyboard": "Clavier et écran tactile",
      "help.toc.data": "Vos données",
      "help.toc.versions": "Historique des versions",
    },

    en: {
      /* ---- Page metadata ---- */
      "meta.title": "StreamWall — Watch multiple Twitch streams at once",
      "meta.description":
        "StreamWall shows several Twitch streams at once on a single page: resizable wall, built-in chat, light and dark themes, no account needed.",
      "meta.ogLocale": "en_US",
      "meta.ogLocaleAlt": "fr_FR",
      "meta.imageAlt": "StreamWall preview: several Twitch streams side by side",

      /* ---- Header ---- */
      "brand.tagline": "— Watch multiple Twitch streams at once",
      "menu.aria": "Main menu",
      "menu.add.label": "Add a stream or change layout (opens the Change streams window)",
      "menu.add.title": "Add a stream or change layout",
      "menu.finish": "Finish",
      "menu.finish.label": "Finish: leave Rearrange mode",
      "menu.finish.title": "Leave Rearrange mode",
      "menu.reset": "Reset view",
      "menu.reset.title": "Resets every stream to its default size",
      "menu.chat.label": "Show/Hide chat",
      "menu.autohide.label": "Auto-hide the top bar (it reappears on hover)",
      "menu.autohide.title": "Hide the bar (reappears when hovering the top of the screen)",
      "menu.help.label": "Help: discover StreamWall's options",
      "menu.help.title": "Help",
      "menu.lang.text": "FR",
      "menu.lang.title": "Français",
      "menu.lang.label": "Switch the site to French (Français)",
      "menu.theme.label": "Switch between the dark and light themes",
      "menu.github.label": "StreamWall source code on GitHub (opens in a new tab)",
      "menu.github.title": "Source code on GitHub",

      /* ---- Streams area, empty state (home page) ---- */
      "grid.aria": "Streams being watched",
      "empty.title": "Watch multiple Twitch streams at once",
      "empty.text":
        "No stream is displayed yet. Add Twitch channels to start watching them at the same time.",
      "empty.f1": "Tiles share 100% of the screen, with no empty space and no scrolling.",
      "empty.f2": "Rearrange, feature and resize each stream with your mouse.",
      "empty.f3": "Save your layouts, share them with a link, take your setup to another browser.",
      "empty.f4": "Built-in Twitch chat, light and dark themes, online help.",
      "empty.f5": "No account, no server: everything stays in your browser.",
      "empty.button": "Add streams",

      /* ---- Chat ---- */
      "chat.sync.label": "Sync chats",
      "chat.unsync.label": "Unsync chats",
      "chat.unsync.title": "The displayed chat follows the main stream (crown). Click to stop following it.",
      "chat.sync.title": "Shows the chat of the main stream (crown), and follows it when you change it.",
      "chat.label": "Chat for:",
      "chat.iframeTitle": "Twitch chat of {channel}",
      "chat.keep.label": "Keep loaded",
      "chat.keep.title": "Keeps this chat connected in the background when you close the panel or switch to another chat: it will not reload when you come back.",

      /* ---- Stream cards ---- */
      "card.header": "{channel} — drag and drop, or use the arrow keys, to rearrange",
      "card.remove": "Remove {channel} from the grid",
      "card.feature.on": "Stop featuring {channel}",
      "card.feature.off": "Feature {channel}",
      "card.resize.tl": "Resize {channel} from its top-left corner: drag, or use the arrow keys",
      "card.resize.tr": "Resize {channel} from its top-right corner: drag, or use the arrow keys",
      "card.resize.bl": "Resize {channel} from its bottom-left corner: drag, or use the arrow keys",
      "card.resize.br": "Resize {channel} from its bottom-right corner: drag, or use the arrow keys",
      "card.main": "Main stream",
      "card.promote": "Make {channel} the main stream (swap places with the main stream; it gets the sound)",
      "card.promote.title": "Make main",
      "card.reload": "Reload {channel}'s player",
      "card.reload.title": "Reload",

      /* ---- "Change streams" window ---- */
      "modal.title": "Change streams",
      "modal.help":
        "Tick a channel to show it, untick it to remove it from the grid (it stays in the list so you can tick it again later). The two-arrow button adds it to the wall as soon as it goes live; “×” forgets it for good.",
      "modal.add.placeholder": "Channel name (e.g. zerator)",
      "modal.add.button": "Add",
      "modal.channels.empty": "No channels yet. Add one above.",
      "modal.channel.forget": "Forget {channel}",
      "modal.channel.live": "LIVE",
      "modal.channel.live.title": "{channel} is live",
      "modal.channel.offline": "OFFLINE",
      "modal.channel.offline.title": "{channel} is offline",
      "modal.channel.autoAdd": "Auto-add {channel} to the wall as soon as it goes live",
      "modal.channel.autoAdd.off.title": "Add {channel} to the wall automatically, as soon as it goes live",
      "modal.channel.autoAdd.on.title": "Auto-add on: {channel} joins the wall as soon as it goes live. Click to stop.",
      "modal.removeOffline": "Remove offline streams",
      "modal.removeOffline.title":
        "Removes a stream from the wall as soon as its player reports the end of the live: it stays in the list so you can tick it again later.",
      "modal.confirm": "Done",

      /* ---- Layouts ("Change streams" window, "+" button) ---- */
      "layouts.title": "Layouts",
      "layouts.help":
        "A layout remembers the wall's shape — the tile sizes and the featured streams (★) — and, if you like, its streams. Click its name to restore it.",
      "layouts.reorder": "Rearrange the wall",
      "layouts.reorder.title": "Closes this window and switches to Rearrange mode, to resize the tiles before saving",
      "layouts.update": "Update",
      "layouts.update.title": "Save the layout as it is displayed now",
      "layouts.restore": "Restore",
      "layouts.restore.title": "Go back to the layout as it was saved",
      "layouts.placeholder": "Layout name (e.g. Ranked night)",
      "layouts.save": "Save",
      "layouts.keepStreams": "Remember the displayed streams",
      "layouts.keepStreams.title": "Unticked, only the shape of the tiles is kept: it will apply to any streams.",
      "layouts.mine": "My layouts",
      "layouts.gallery": "Suggested layouts",
      "layout.empty": "No saved layout yet.",
      "layout.meta.shape.one": "Shape only · {count} tile",
      "layout.meta.shape.other": "Shape only · {count} tiles",
      "layout.apply.streams": "Apply: show {channels}, with the layout of their tiles",
      "layout.apply.shape.one": "Apply: show your main stream on this tile",
      "layout.apply.shape.other": "Apply: spread your displayed streams over these {count} tiles",
      "layout.applyShape": "Apply only the shape of {name} to your displayed streams",
      "layout.applyShape.title": "Apply to my streams (shape only)",
      "layout.rename": "Rename the layout {name}",
      "layout.rename.title": "Rename",
      "layout.rename.input": "New name for the layout {name}",
      "layout.share": "Copy the link to the layout {name}",
      "layout.share.title": "Copy link",
      "layout.delete": "Delete the layout {name}",
      "layout.delete.title": "Delete",
      "layout.status.shown": "“{name}” is displayed.",
      "layout.status.modified": "“{name}” has been changed since.",
      "layout.status.modifiedBuiltin": "“{name}” has been changed: save it under a name to keep it.",
      "layout.builtin.duo": "Side by side",
      "layout.builtin.main2": "Main + 2",
      "layout.builtin.main3right": "Main + 3 on the right",
      "layout.builtin.main3bottom": "Main + 3 below",
      "layout.builtin.grid4": "2 × 2",
      "layout.builtin.main5": "Main + 5",
      "layout.builtin.grid6": "3 × 2",
      "layout.builtin.main7": "Main + 7",
      "layout.builtin.grid9": "3 × 3",
      "layout.shared.defaultName": "Shared layout",
      "layout.gallery.item.one": "{label} ({count} tile)",
      "layout.gallery.item.other": "{label} ({count} tiles)",
      "layout.error.name": "Enter a name for this layout.",
      "layout.error.noStream": "No displayed stream to save.",
      "layout.error.duplicate": "Another layout is already called “{name}”.",
      "layout.error.notEnough.one": "“{name}” has {slots} tiles: add {count} more stream to apply it.",
      "layout.error.notEnough.other": "“{name}” has {slots} tiles: add {count} more streams to apply it.",
      "layout.detail.streams.one": "{count} stream",
      "layout.detail.streams.other": "{count} streams",
      "layout.detail.tiles.one": "{count} tile",
      "layout.detail.tiles.other": "{count} tiles",
      "layout.detail.featured.one": "{count} featured",
      "layout.detail.featured.other": "{count} featured",
      "layout.detail.sizes": "custom sizes",
      "layout.detail.shapeOnly": "shape only ({details})",
      "layout.saved": "“{name}” saved: {details}.",
      "layout.updated.with": "“{name}” updated: {details}.",
      "layout.updated": "“{name}” updated.",
      "layout.renamed": "Layout renamed “{name}”.",
      "layout.deleted": "“{name}” deleted.",
      "layout.applied": "“{name}” applied.",
      "layout.applied.shape": "“{name}” applied to your streams.",
      "layout.applied.disabled.one": "{count} extra stream was unticked.",
      "layout.applied.disabled.other": "{count} extra streams were unticked.",
      "layout.applied.revived.one": "{count} hidden stream was shown again to fill it.",
      "layout.applied.revived.other": "{count} hidden streams were shown again to fill it.",

      /* ---- Opening a share link that carries a layout ---- */
      "share.shape.applied": "Layout “{name}” received and applied: it is in your layouts.",
      "share.shape.saved.one":
        "Layout “{name}” received and added to your layouts: {count} more stream is needed to apply it.",
      "share.shape.saved.other":
        "Layout “{name}” received and added to your layouts: {count} more streams are needed to apply it.",
      "share.layout.saved": "Layout “{name}” received and applied: it is in your layouts.",
      "share.layout.applied": "Shared layout applied, with its featured streams and its tile sizes.",
      "share.invalid": "This link carries an unreadable layout: it was ignored.",

      /* ---- Transferring the configuration ("Change streams" window) ---- */
      "config.title": "Transfer my configuration",
      "config.help": "Get your channels, your layouts and your settings in another browser or on another device.",
      "config.copyLink": "Copy link",
      "config.copyLink.title": "Copies a link that holds your whole configuration: open it in the other browser.",
      "config.download": "Download",
      "config.download.title": "Saves your configuration to a file, to import in the other browser.",
      "config.import": "Import…",
      "config.import.title": "Imports a configuration file downloaded from another browser.",
      "config.link.copied": "Link copied: open it in the other browser to import your configuration there.",
      "config.link.copiedLong": "Link copied. It is long: if a messaging app cuts it, use the file instead.",
      "config.file.downloaded": "File downloaded: import it in the other browser with the “Import…” button of this window.",
      "config.error.unreadable": "This file or link does not hold a readable StreamWall configuration.",
      "config.error.storage": "Cannot save in this browser: local storage is unavailable.",
      "config.import.summary": "It holds {summary}.",
      "config.import.summary.dated": "It holds {summary} (exported on {date}).",
      "config.import.channels.one": "{count} channel",
      "config.import.channels.other": "{count} channels",
      "config.import.layouts.one": "{count} layout",
      "config.import.layouts.other": "{count} layouts",
      "config.import.and": " and ",
      "config.merged": "Added: {summary}.",
      "config.merged.nothing": "Nothing to add: you already had everything.",
      "import.title": "Import a configuration",
      "import.replace": "Replace my configuration",
      "import.replace.help": "Your current channels, layouts and settings in this browser are replaced by the imported ones.",
      "import.merge": "Add to mine",
      "import.merge.help": "Adds the channels and layouts you are missing, without removing anything or changing your settings.",
      "import.cancel": "Cancel",

      /* ---- Channel name validation ---- */
      "error.channel.empty": "Enter a channel name.",
      "error.channel.chars": "Invalid name: letters, digits and underscores only.",
      "error.channel.length": "Invalid name: Twitch names are 2 to 25 characters long.",

      /* ---- Transient messages (toast) ---- */
      "toast.featuredMax": "At most {max} streams can be featured — unfeature one first.",
      "toast.linkCopied": "Link copied to the clipboard.",
      "toast.offlineRemoved.one": "{channels} is no longer live: stream removed from the wall.",
      "toast.offlineRemoved.other": "{channels} are no longer live: streams removed from the wall.",
      "toast.autoAdded.one": "{channels} is live: stream added to the wall.",
      "toast.autoAdded.other": "{channels} are live: streams added to the wall.",

      /* ---- Help window (the long content is in index.html) ---- */
      "help.title": "Help — StreamWall's options",
      "help.close": "Close help",
      "help.toc.aria": "Help contents",
      "help.toc.intro": "Getting started",
      "help.toc.menu": "The top menu",
      "help.toc.add": "Adding streams",
      "help.toc.wall": "The wall and sound",
      "help.toc.reorder": "Rearrange mode",
      "help.toc.favorites": "Featuring streams",
      "help.toc.resize": "Resizing",
      "help.toc.chat": "The chat",
      "help.toc.layouts": "Layouts",
      "help.toc.transfer": "Changing browsers",
      "help.toc.theme": "Light / dark theme",
      "help.toc.keyboard": "Keyboard and touch",
      "help.toc.data": "Your data",
      "help.toc.versions": "Version history",
    },
  };

  /* ==========================================================================
   * ÉTAT ET OUTILS
   * ========================================================================== */

  /** Langue courante ("fr" ou "en"). */
  let currentLanguage = DEFAULT_LANGUAGE;

  /** Règles de pluriel de la langue courante (`Intl.PluralRules`) : le
   *  français traite 0 et 1 au singulier, l'anglais seulement 1. */
  let pluralRules = new Intl.PluralRules(DEFAULT_LANGUAGE);

  /** Fonctions à rappeler après un changement de langue (voir onChange()). */
  const changeListeners = [];

  /**
   * @param {unknown} language
   * @returns {boolean} vrai si `language` est une langue disponible
   */
  function isSupported(language) {
    return typeof language === "string" && SUPPORTED_LANGUAGES.includes(language);
  }

  /**
   * Lit `?lang=` dans l'adresse.
   * @returns {string|null} la langue demandée, ou null si absente/inconnue
   */
  function readLanguageFromUrl() {
    try {
      const value = new URLSearchParams(window.location.search).get(URL_PARAM_LANG);
      return isSupported(value) ? value : null;
    } catch (err) {
      return null;
    }
  }

  /**
   * Lit le choix mémorisé (localStorage peut être indisponible : navigation
   * privée stricte, données bloquées…).
   * @returns {string|null}
   */
  function readStoredLanguage() {
    try {
      const value = localStorage.getItem(STORAGE_KEY_LANG);
      return isSupported(value) ? value : null;
    } catch (err) {
      return null;
    }
  }

  /**
   * Langue du navigateur ramenée à l'une des nôtres : français si elle
   * commence par "fr", anglais sinon.
   * @returns {string}
   */
  function detectBrowserLanguage() {
    const preferred = (navigator.languages && navigator.languages[0]) || navigator.language || "";
    return preferred.toLowerCase().startsWith("fr") ? "fr" : "en";
  }

  /**
   * Détermine la langue au chargement (voir l'en-tête du fichier pour l'ordre
   * de priorité).
   * @returns {string}
   */
  function resolveInitialLanguage() {
    return (
      readLanguageFromUrl() ||
      readStoredLanguage() ||
      (AUTO_DETECT_BROWSER_LANGUAGE ? detectBrowserLanguage() : DEFAULT_LANGUAGE)
    );
  }

  /**
   * Traduit une clé dans la langue courante. Un texte manquant dans la langue
   * courante retombe sur le français, puis sur la clé elle-même (visible à
   * l'écran : un oubli se voit tout de suite).
   *
   * - `{nom}` est remplacé par `params.nom` ;
   * - si `params.count` est un nombre, la clé est cherchée avec le suffixe du
   *   pluriel (`clé.one` ou `clé.other`, selon les règles de la langue).
   *
   * Le résultat est du TEXTE BRUT : un appelant qui l'insère dans du HTML
   * (`innerHTML`) doit échapper les paramètres qu'il fournit.
   * @param {string} key
   * @param {Record<string, string|number>} [params]
   * @returns {string}
   */
  function t(key, params) {
    const dictionary = MESSAGES[currentLanguage] || MESSAGES[DEFAULT_LANGUAGE];
    let entryKey = key;
    if (params && typeof params.count === "number") {
      const pluralKey = `${key}.${pluralRules.select(params.count)}`;
      entryKey = pluralKey in dictionary ? pluralKey : `${key}.other`;
    }
    let text = dictionary[entryKey];
    if (text === undefined) text = MESSAGES[DEFAULT_LANGUAGE][entryKey];
    if (text === undefined) return key;
    if (!params) return text;
    return text.replace(/\{(\w+)\}/g, (match, name) => (name in params ? String(params[name]) : match));
  }

  /**
   * Applique les textes de la langue courante aux éléments marqués
   * `data-i18n` (texte) et `data-i18n-attr` (attributs) sous `root`. Les
   * balises de <head> (<title>, <meta>) sont incluses quand `root` est le
   * document.
   * @param {ParentNode} [root]
   */
  function applyTranslations(root) {
    const scope = root || document;
    scope.querySelectorAll("[data-i18n]").forEach((node) => {
      node.textContent = t(node.dataset.i18n);
    });
    scope.querySelectorAll("[data-i18n-attr]").forEach((node) => {
      node.dataset.i18nAttr.split(";").forEach((pair) => {
        const separator = pair.indexOf(":");
        if (separator === -1) return;
        node.setAttribute(pair.slice(0, separator).trim(), t(pair.slice(separator + 1).trim()));
      });
    });
  }

  /**
   * Reporte la langue courante dans l'adresse : `?lang=en` pour l'anglais,
   * rien pour le français (langue par défaut). Le hash (liste des streams) et
   * le chemin sont conservés. `replaceState` : pas d'entrée d'historique en
   * plus.
   */
  function syncUrlParameter() {
    try {
      const url = new URL(window.location.href);
      if (currentLanguage === DEFAULT_LANGUAGE) {
        url.searchParams.delete(URL_PARAM_LANG);
      } else {
        url.searchParams.set(URL_PARAM_LANG, currentLanguage);
      }
      history.replaceState(history.state, "", url.pathname + url.search + url.hash);
    } catch (err) {
      // Adresse non modifiable (aperçu, iframe sandboxée…) : sans importance.
    }
  }

  /**
   * Change de langue : met à jour `<html lang>`, les règles de pluriel, les
   * textes statiques, la mémoire (localStorage) et l'adresse, puis prévient
   * ceux qui se sont abonnés avec onChange() (app.js y refait ses textes
   * dynamiques).
   * @param {string} language
   * @returns {boolean} faux si la langue n'existe pas
   */
  function setLanguage(language) {
    if (!isSupported(language)) return false;

    currentLanguage = language;
    pluralRules = new Intl.PluralRules(language);
    document.documentElement.lang = language;
    applyTranslations();

    try {
      localStorage.setItem(STORAGE_KEY_LANG, language);
    } catch (err) {
      console.warn("StreamWall: impossible d'écrire dans localStorage.", err);
    }
    syncUrlParameter();

    changeListeners.forEach((listener) => listener(language));
    return true;
  }

  /**
   * S'abonne aux changements de langue.
   * @param {(language: string) => void} listener
   */
  function onChange(listener) {
    changeListeners.push(listener);
  }

  /**
   * @returns {string} l'autre langue (celle vers laquelle bascule le bouton
   *   de langue) ; avec deux langues, il n'y en a qu'une.
   */
  function getAlternateLanguage() {
    return SUPPORTED_LANGUAGES.find((language) => language !== currentLanguage) || DEFAULT_LANGUAGE;
  }

  /* ==========================================================================
   * INITIALISATION
   * ========================================================================== */

  currentLanguage = resolveInitialLanguage();
  pluralRules = new Intl.PluralRules(currentLanguage);
  document.documentElement.lang = currentLanguage;

  // Une langue demandée par l'adresse devient le choix mémorisé (le lien
  // partagé "?lang=en" est un choix explicite).
  if (readLanguageFromUrl()) {
    try {
      localStorage.setItem(STORAGE_KEY_LANG, currentLanguage);
    } catch (err) {
      // localStorage indisponible : la langue de l'adresse vaut pour cette visite.
    }
  }

  // Les textes statiques sont appliqués dès que le DOM est construit (ce script
  // est dans <head> : à cet instant, la page n'existe pas encore). Le français
  // est déjà dans le HTML : rien à faire pour lui, ce qui évite tout travail
  // (et tout clignotement) pour la langue par défaut.
  function applyInitialTranslations() {
    if (currentLanguage !== DEFAULT_LANGUAGE) applyTranslations();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyInitialTranslations);
  } else {
    applyInitialTranslations();
  }

  window.StreamWallI18n = {
    t,
    setLanguage,
    onChange,
    applyTranslations,
    getAlternateLanguage,
    getLanguage: () => currentLanguage,
    DEFAULT_LANGUAGE,
    SUPPORTED_LANGUAGES,
    // Clé du choix de langue : app.js l'exporte et l'importe avec le reste de
    // la configuration (transfert vers un autre navigateur).
    STORAGE_KEY_LANG,
    MESSAGES,
  };
})();
